import dns from 'node:dns';
import net from 'node:net';
export function numberSetting(env,key,fallback,min,max){
 const raw=env[key];const n=raw==null||raw===''?fallback:Number(raw);
 if(!Number.isInteger(n)||n<min||n>max)throw Error(`${key} must be an integer between ${min} and ${max}.`);return n;
}
export function mongoSettings(env=process.env){
 const uri=env.MONGODB_URI?.trim();if(!uri||!/^mongodb(?:\+srv)?:\/\//i.test(uri))throw Error('Set MONGODB_URI to a valid MongoDB connection string.');
 const dbName=env.MONGODB_DB?.trim()||'jag';
 // Reject insecure URI switches without ever logging credentials.
 const query=new URLSearchParams(uri.split('?').slice(1).join('?'));
 const opts=Object.fromEntries([...query].map(([k,v])=>[k.toLowerCase(),v.toLowerCase()]));
 if(['tlsinsecure','tlsallowinvalidcertificates','tlsallowinvalidhostnames','tlsdisablecertificaterevocationcheck','tlsdisableocspendpointcheck'].some(k=>opts[k]==='true'))throw Error('Remove insecure TLS options from MONGODB_URI.');
 if((/^mongodb\+srv:/i.test(uri)||/\.mongodb\.net(?=[:/,?]|$)/i.test(uri))&&(opts.tls==='false'||opts.ssl==='false'))throw Error('Atlas requires TLS; remove tls=false or ssl=false.');
 if(env.NODE_TLS_REJECT_UNAUTHORIZED==='0')throw Error('Remove NODE_TLS_REJECT_UNAUTHORIZED=0; secure certificate verification is required.');
 const family=numberSetting(env,'MONGODB_IP_FAMILY',0,0,6);if(![0,4,6].includes(family))throw Error('MONGODB_IP_FAMILY must be 0, 4 or 6.');
 return {uri,dbName,attempts:numberSetting(env,'MONGODB_CONNECT_ATTEMPTS',3,1,10),options:{serverSelectionTimeoutMS:numberSetting(env,'MONGODB_SELECTION_TIMEOUT_MS',15000,1000,120000),connectTimeoutMS:numberSetting(env,'MONGODB_CONNECT_TIMEOUT_MS',10000,1000,120000),appName:'jag-backend',maxPoolSize:numberSetting(env,'MONGODB_MAX_POOL_SIZE',30,1,200),minPoolSize:0,maxIdleTimeMS:60000,...(family?{family}:{}),...(env.MONGODB_TLS_CA_FILE?{tlsCAFile:env.MONGODB_TLS_CA_FILE}:{})}};
}
export function configureDns(env=process.env){
 const servers=(env.MONGODB_DNS_SERVERS||'').split(',').map(s=>s.trim()).filter(Boolean);
 if(servers.length){if(servers.some(s=>!net.isIP(s)))throw Error('MONGODB_DNS_SERVERS must be comma-separated IP addresses.');dns.setServers(servers);}
}
export function serverSettings(env=process.env){
 const production=env.NODE_ENV==='production';const host=env.HOST||(production?'0.0.0.0':'127.0.0.1');
 const loginUrl=env.JAG_FRONTEND_URL||(production?'':'http://localhost:3017');
 let url;try{url=new URL(loginUrl);}catch{throw Error('Set JAG_FRONTEND_URL to the deployed frontend URL.');}
 if(!['http:','https:'].includes(url.protocol)||(production&&url.protocol!=='https:')||url.username||url.password)throw Error('JAG_FRONTEND_URL must be a valid HTTP(S) URL (HTTPS in production).');
 const origins=(env.JAG_CORS_ORIGINS??(production?url.origin:'*')).split(',').map(s=>s.trim()).filter(Boolean);
 if(!origins.length||origins.some(s=>s!=='*'&&(!/^https?:\/\//.test(s)||(()=>{try{return new URL(s).origin!==s;}catch{return true;}})())))throw Error('JAG_CORS_ORIGINS must contain exact origins or *.');
 return {host,port:numberSetting(env,'PORT',4000,1,65535),production,loginUrl,origins};
}
