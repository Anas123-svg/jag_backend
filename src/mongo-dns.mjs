import {Resolver} from 'node:dns/promises';
import dns from 'node:dns';
import {mongoSettings,configureDns} from './config.mjs';
import {openMongoClient} from './mongo-connection.mjs';

const clean=name=>String(name).toLowerCase().replace(/\.$/,'');
const safeCode=e=>/^[A-Z0-9_]{2,50}$/.test(e?.code||'')?e.code:'LOOKUP_FAILED';
function parseAtlas(uri){
 const m=/^mongodb\+srv:\/\/([^/?]+)(\/[^?]*)?(?:\?(.*))?$/i.exec(uri);
 if(!m)return null;
 const at=m[1].lastIndexOf('@'),host=clean(m[1].slice(at+1));
 // Public Atlas replica-set endpoint only; do not export private DNS names.
 if(!/^[a-z0-9-]+\.[a-z0-9-]+\.mongodb\.net$/.test(host)||/-pl-|-pri(?:\.|-)|private/i.test(host))return null;
 const query=new URLSearchParams(m[3]||'');
 for(const [k,v] of query){const key=k.toLowerCase();if((key==='srvmaxhosts'&&v!=='0')||(key==='srvservicename'&&v!=='mongodb')||key==='srvallowedhostssuffix'||(key==='loadbalanced'&&v.toLowerCase()==='true'))return null;}
 return {host,userinfo:at<0?'':m[1].slice(0,at+1),path:m[2]||'/',query};
}
export function makeStandardAtlasUri(uri,srv,txt){
 const info=parseAtlas(uri);if(!info)throw Error('Unsupported Atlas SRV configuration; use the Atlas standard URI.');
 const suffix=info.host.slice(info.host.indexOf('.'));
 const hosts=[...new Set(srv.map(({name,port})=>{
  const h=clean(name);if(!/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(h)||!h.endsWith(suffix)||!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid Atlas SRV target.');return `${h}:${port}`;
 }))];
 if(!hosts.length)throw Error('No Atlas SRV records returned.');
 if(txt.length>1)throw Error('Multiple Atlas TXT records.');
 const q=info.query;const existing=new Set([...q.keys()].map(k=>k.toLowerCase()));
 const seen=new Set();for(const [k,v] of new URLSearchParams(txt[0]?.join('')||'')){
  const lower=k.toLowerCase();if(!['authsource','replicaset','loadbalanced'].includes(lower)||seen.has(lower)||!v||(lower==='loadbalanced'&&v.toLowerCase()!=='false'))throw Error('Unsupported Atlas TXT options.');seen.add(lower);if(!existing.has(lower))q.set(k,v);
 }
 for(const k of [...q.keys()])if(['srvmaxhosts','srvservicename'].includes(k.toLowerCase()))q.delete(k);
 if(!existing.has('tls')&&!existing.has('ssl'))q.set('tls','true');
 return `mongodb://${info.userinfo}${hosts.join(',')}${info.path}?${q}`;
}
async function resolverRecords(host,servers){
 const r=new Resolver({timeout:1800,tries:1});if(servers?.length)r.setServers(servers);
 const [srv,txt]=await Promise.all([r.resolveSrv('_mongodb._tcp.'+host),r.resolveTxt(host).catch(e=>{if(e.code==='ENODATA')return [];throw e;})]);return {srv,txt};
}
async function dohRecords(host,fetcher=fetch){
 const query=async(name,type)=>{
  const u=new URL('https://dns.google/resolve');u.searchParams.set('name',name);u.searchParams.set('type',String(type));
  const response=await fetcher(u,{redirect:'error',signal:AbortSignal.timeout(5000),headers:{accept:'application/dns-json'}});
  if(!response.ok)throw Error('DoH HTTP failure');const body=await response.json();if(body.Status!==0||body.TC)throw Error('DoH DNS failure');
  return (body.Answer||[]).filter(a=>a.type===type&&clean(a.name)===clean(name)).map(a=>a.data);
 };
 const [srv,txt]=await Promise.all([query('_mongodb._tcp.'+host,33),query(host,16)]);
 return {srv:srv.map(s=>{const m=/^\d+\s+\d+\s+(\d+)\s+([^\s]+)$/.exec(s);if(!m)throw Error('Invalid SRV response');return {port:Number(m[1]),name:m[2]};}),txt:txt.map(s=>{if(!/^"[^"\\]*"(?:\s+"[^"\\]*")*$/.test(s))throw Error('Unsupported TXT response');return [...s.matchAll(/"([^"\\]*)"/g)].map(m=>m[1]);})};
}
export async function resolveFallbackUri(settings,{env=process.env,logger=console,resolveRecords=resolverRecords,resolveDoh=dohRecords}={}){
 if(env.MONGODB_STANDARD_URI?.trim()){
  const uri=env.MONGODB_STANDARD_URI.trim();if(!/^mongodb:\/\//i.test(uri))throw Error('MONGODB_STANDARD_URI must be a standard mongodb:// URI.');
  // Prevent accidental plaintext or invalid-cert fallback when connecting to Atlas.
  const query=new URLSearchParams(uri.split('?')[1]);if(![...query].some(([k,v])=>['tls','ssl'].includes(k.toLowerCase())&&v.toLowerCase()==='true'))throw Error('MONGODB_STANDARD_URI must explicitly enable TLS (tls=true).');
  mongoSettings({...env,MONGODB_URI:uri});logger.info?.('[MongoDB] Using configured standard connection string.');return uri;
 }
 const info=parseAtlas(settings.uri);if(!info)return null;
 const routes=[['configured DNS',()=>resolveRecords(info.host,dns.getServers())],['Cloudflare DNS',()=>resolveRecords(info.host,['1.1.1.1','1.0.0.1'])],['Google DNS',()=>resolveRecords(info.host,['8.8.8.8','8.8.4.4'])]];
 // Disable public resolver fallback for restricted-network deployments.
 if(env.MONGODB_PUBLIC_DNS_FALLBACK==='false')routes.splice(1);
 else if(env.MONGODB_DOH_FALLBACK!=='false')routes.push(['Google DNS over HTTPS',()=>resolveDoh(info.host)]);
 for(const [label,resolve] of routes){try{const {srv,txt}=await resolve();const uri=makeStandardAtlasUri(settings.uri,srv,txt);mongoSettings({...env,MONGODB_URI:uri});logger.info?.(`[MongoDB] ${label} succeeded; using TLS standard seed list (${srv.length} records).`);return uri;}catch(e){logger.warn?.(`[MongoDB] ${label}: ${safeCode(e)}.`);}}
 return null;
}
export async function connectWithDnsFallback({settings,env=process.env,logger=console,createClient,resolveFallback=resolveFallbackUri,delay}={}){
 configureDns(env);
 const open=(uri,stopOnDns=false)=>openMongoClient({createClient:()=>createClient(uri,settings.options),attempts:settings.attempts,logger,stopOnDns,...(delay?{delay}:{})});
 if(!/^mongodb\+srv:/i.test(settings.uri))return open(settings.uri);
 // Explicit Atlas standard URI takes priority: no failing SRV lookup needed.
 if(env.MONGODB_STANDARD_URI?.trim())return open(await resolveFallback(settings,{env,logger}));
 try{return await open(settings.uri,true);}catch(e){if(e.kind!=='DNS')throw e;}
 const uri=await resolveFallback(settings,{env,logger});
 if(!uri)throw Object.assign(Error('[MongoDB DNS] All configured discovery routes failed. Copy the standard (non-SRV) URI from Atlas Connect > Drivers into MONGODB_URI. Check that the cluster is active.'),{kind:'DNS'});
 return open(uri);
}
