import {setTimeout as sleep} from 'node:timers/promises';
// Inspect nested driver errors without printing raw messages or the connection URI.
export function classifyMongoError(error){
 const seen=new Set(),parts=[];function visit(e){if(!e||seen.has(e))return;seen.add(e);parts.push(String(e.name||''),String(e.code||''),String(e.message||''));visit(e.cause);visit(e.reason);if(e.servers instanceof Map)for(const s of e.servers.values())visit(s.error);}
 visit(error);const t=parts.join(' ');
 if(/authentication failed|bad auth|MongoServerError 18\b|MongoServerError 13\b|not authorized/i.test(t))return {kind:'AUTH',retry:false,hint:'Check Atlas database user, password, URI percent-encoding and database permissions.'};
 if(/MongoParseError|MongoInvalidArgumentError/i.test(t))return {kind:'CONFIG',retry:false,hint:'Copy the connection string from Atlas Connect > Drivers and check URI options.'};
 if(/certificate|ERR_SSL|TLSV1|TLS handshake|SSL routines|alert number 80/i.test(t))return {kind:'TLS',retry:true,hint:'Check Atlas IP access list and cluster status first; then test TCP 27017 and VPN/firewall/TLS interception. Keep TLS verification enabled.'};
 if(/querySrv|queryTxt|ENOTFOUND|EAI_AGAIN|DNS/i.test(t))return {kind:'DNS',retry:true,hint:'Check SRV/TXT DNS resolution; set MONGODB_DNS_SERVERS if needed or use Atlas standard non-SRV URI.'};
 if(/MongoServerSelectionError|MongoNetwork|ECONNREFUSED|ECONNRESET|ETIMEDOUT|EHOSTUNREACH/i.test(t))return {kind:'NETWORK',retry:true,hint:'Check Atlas IP access list, cluster availability and outbound TCP port 27017.'};
 return {kind:'DATABASE',retry:false,hint:'Check MongoDB configuration and database permissions.'};
}
export async function openMongoClient({createClient,attempts=3,logger=console,delay=sleep,stopOnDns=false}){
 for(let i=1;i<=attempts;i++){
  let client;try{client=createClient();await client.connect();return client;}catch(error){
   if(client)try{await client.close();}catch{}
   const info=classifyMongoError(error);
   logger.error?.(`[MongoDB] ${info.kind}: attempt ${i}/${attempts}. ${info.hint}`);
   if(!info.retry||i===attempts||(stopOnDns&&info.kind==='DNS'))throw Object.assign(Error(`[MongoDB ${info.kind}] ${info.hint}`),{kind:info.kind});
   await delay(Math.min(1000*2**(i-1),8000));
  }
 }
}
