import test from 'node:test';
import assert from 'node:assert/strict';
import {mongoSettings} from '../src/config.mjs';
import {makeStandardAtlasUri,resolveFallbackUri,connectWithDnsFallback} from '../src/mongo-dns.mjs';
const uri='mongodb+srv://a:p%40ss@cluster0.example.mongodb.net/jag?retryWrites=true&authSource=custom';
const settings=mongoSettings({MONGODB_URI:uri,MONGODB_CONNECT_ATTEMPTS:'1'});
const srv=[{name:'node-00.example.mongodb.net.',port:27017},{name:'node-01.example.mongodb.net',port:27017}];
const txt=[['authSource=admin&','replicaSet=atlas-rs']];
const logger={info(){},warn(){},error(){}};
test('standard URI keeps percent-encoded credentials, DB path, TXT replica set, explicit URI options and TLS',()=>{
 const result=makeStandardAtlasUri(uri,srv,txt);assert.ok(result.startsWith('mongodb://a:p%40ss@node-00.example.mongodb.net:27017,node-01.example.mongodb.net:27017/jag?'));
 const q=new URLSearchParams(result.split('?')[1]);assert.equal(q.get('authSource'),'custom');assert.equal(q.get('replicaSet'),'atlas-rs');assert.equal(q.get('tls'),'true');assert.equal(q.get('retryWrites'),'true');
});
test('rejects wrong domain, multiple TXT, unsupported options and invalid ports',()=>{
 assert.throws(()=>makeStandardAtlasUri(uri,[{name:'bad.attacker.mongodb.net',port:27017}],txt));assert.throws(()=>makeStandardAtlasUri(uri,srv,[['authSource=admin'],['replicaSet=x']]));assert.throws(()=>makeStandardAtlasUri(uri,srv,[['tls=false']]));assert.throws(()=>makeStandardAtlasUri(uri,[{name:srv[0].name,port:99999}],txt));
});
test('falls through UDP DNS to HTTPS; credentials never passed to resolvers or logger',async()=>{
 const logs=[],calls=[];const result=await resolveFallbackUri(settings,{env:{},logger:{info:s=>logs.push(s),warn:s=>logs.push(s)},resolveRecords:async(host,servers)=>{calls.push(host);throw Object.assign(Error(uri),{code:'ECONNREFUSED'});},resolveDoh:async(host)=>{calls.push(host);return {srv,txt};}});
 assert.equal(calls.length,4);assert.ok(calls.every(h=>h==='cluster0.example.mongodb.net'));assert.ok(logs.every(l=>!l.includes('p%40ss')));assert.equal(result,makeStandardAtlasUri(uri,srv,txt));
});
test('public DNS opt-out prevents public queries; private endpoints do not get external fallback',async()=>{
 let count=0;const opts={env:{MONGODB_PUBLIC_DNS_FALLBACK:'false'},logger,resolveRecords:async()=>{count++;throw Error('fail');},resolveDoh:async()=>{throw Error('unexpected');}};
 assert.equal(await resolveFallbackUri(settings,opts),null);assert.equal(count,1);assert.equal(await resolveFallbackUri({...settings,uri:uri.replace('cluster0.','cluster0-pl-0.')},opts),null);assert.equal(count,1);
});
test('driver switches after the first DNS error, even with only one configured attempt',async()=>{
 const seen=[];let closed=0;const fallback=makeStandardAtlasUri(uri,srv,txt);
 const client=await connectWithDnsFallback({settings,env:{},logger,resolveFallback:async()=>fallback,createClient:u=>({async connect(){seen.push(u);if(u===uri)throw Error('querySrv ECONNREFUSED');},async close(){closed++;}})});
 assert.ok(client);assert.deepEqual(seen,[uri,fallback]);assert.equal(closed,1);
});
test('explicit standard URI bypasses SRV; TLS failure does not trigger DNS fallback',async()=>{
 const fallback=makeStandardAtlasUri(uri,srv,txt);const seen=[];await connectWithDnsFallback({settings,env:{MONGODB_STANDARD_URI:fallback},logger,createClient:u=>({async connect(){seen.push(u);}})});assert.deepEqual(seen,[fallback]);
 await assert.rejects(connectWithDnsFallback({settings,env:{},logger,resolveFallback:async()=>{assert.fail('must not fallback on TLS');},createClient:()=>({async connect(){throw Error('ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR');},async close(){}})}),/TLS/);
 await assert.rejects(resolveFallbackUri(settings,{env:{MONGODB_STANDARD_URI:'mongodb://localhost:27017/'},logger}),/explicitly enable TLS/);
});
