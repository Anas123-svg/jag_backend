import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createVercelHandler,publicPath} from '../src/vercel-handler.mjs';
import {createAuth} from '../src/auth.mjs';
import {makeLocalSeed} from '../src/api/workspaceService.js';
const env={JAG_FRONTEND_URL:'https://jag.example.com'};
const quiet={error(){}};
test('Vercel saves the project client list and returns it on an independent read',async()=>{
 const db=makeLocalSeed();
 const project=db.projects[0];
 const store={read:async fn=>structuredClone(fn(db)),mutate:async fn=>structuredClone(fn(db))};
 const actor={id:'local-admin',role:'admin',profile:{user:{id:'local-admin'}}};
 const initialize=async()=>({store,auth:{authenticate:async()=>actor}});
 await withServer(createVercelHandler({env,logger:quiet,initialize}),async base=>{
   const rpc=async(name,args)=>{
     const response=await fetch(base+'/api/jag?__jag_route=v1/workspace/'+name,{
       method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({args}),
     });
     assert.equal(response.status,200);
     return (await response.json()).data;
   };
   const clients=[{name:'Lee Grant',email:'lee@example.test'}];
   const saved=await rpc('updateProject',['jag',project._id,{clients,expectedUpdatedAt:project.updatedAt}]);
   assert.deepEqual(saved.clients,clients);
   const reloaded=(await rpc('projects',['jag'])).find(p=>p._id===project._id);
   assert.deepEqual(reloaded.clients,clients);
   for(const url of ['/api/live','/api/jag?__jag_route=live']){
     const status=await (await fetch(base+url)).json();
     assert.equal(status.features.projectClients,true);
   }
 });
});
async function withServer(handler,run){const server=createServer(handler);await new Promise(r=>server.listen(0,'127.0.0.1',r));try{await run('http://127.0.0.1:'+server.address().port);}finally{await new Promise(r=>server.close(r));}}
test('rewritten and original paths route identically',()=>{assert.equal(publicPath('/api/jag?__jag_route=v1/workspace/projects'),'/api/v1/workspace/projects');assert.equal(publicPath('/api/auth/login?foo=bar'),'/api/auth/login');assert.equal(publicPath('/api/jag'),'/');assert.equal(publicPath('/api/jag?__jag_route=../x'),'/api/invalid');});
test('root, liveness and preflight do not initialize MongoDB',async()=>{let calls=0;await withServer(createVercelHandler({env,logger:quiet,initialize:async()=>{calls++;throw Error('unavailable');}}),async base=>{assert.equal((await fetch(base+'/')).status,200);assert.equal((await fetch(base+'/api/jag?__jag_route=live')).status,200);const pre=await fetch(base+'/api/auth/login',{method:'OPTIONS',headers:{Origin:env.JAG_FRONTEND_URL}});assert.equal(pre.status,204);assert.equal(pre.headers.get('access-control-allow-origin'),'*');assert.equal((await fetch(base+'/api/live',{headers:{Origin:'https://other.example'}})).headers.get('access-control-allow-origin'),'*');assert.equal(calls,0);});});
test('concurrent requests share initialization and warm requests reuse it',async()=>{let calls=0;await withServer(createVercelHandler({env,logger:quiet,initialize:async(e)=>{calls++;assert.equal(e.NODE_ENV,'production');assert.equal(e.MONGODB_CONNECT_ATTEMPTS,'1');await new Promise(r=>setTimeout(r,25));return {store:{ping:async()=>{}},auth:{}};}}),async base=>{const responses=await Promise.all(Array.from({length:5},()=>fetch(base+'/api/health')));assert.ok(responses.every(r=>r.status===200));assert.equal((await fetch(base+'/api/jag?__jag_route=health')).status,200);assert.equal(calls,1);});});
test('startup failure returns safe JSON and subsequent request retries',async()=>{let calls=0;const logs=[];await withServer(createVercelHandler({env,logger:{error:x=>logs.push(x)},initialize:async()=>{if(++calls===1)throw Object.assign(Error('mongodb://user:secret@host'),{kind:'TLS'});return {store:{ping:async()=>{}},auth:{}};}}),async base=>{const r=await fetch(base+'/api/health',{headers:{Origin:env.JAG_FRONTEND_URL}});assert.equal(r.status,503);assert.equal(r.headers.get('access-control-allow-origin'),'*');assert.equal((await r.json()).code,'TLS');assert.equal((await fetch(base+'/api/health')).status,200);assert.equal(calls,2);assert.ok(logs.every(x=>!x.includes('secret')));});});
test('invalid frontend URL returns configuration error without connecting',async()=>{await withServer(createVercelHandler({env:{JAG_FRONTEND_URL:'invalid'},logger:quiet,initialize:async()=>{throw Error('unexpected');}}),async base=>{const r=await fetch(base+'/api/health');assert.equal(r.status,503);assert.equal((await r.json()).code,'CONFIG');});});
test('rewritten auth routes accept both raw and pre-parsed JSON and enforce authentication',async()=>{const state={workspace:{id:'jag'},members:[],authAccounts:[]};const store={read:async fn=>fn(state),mutate:async fn=>fn(state),ping:async()=>{}};const auth=createAuth({store,production:true});await auth.bootstrap({email:'admin@example.com',password:'secure-password-long'});const handler=createVercelHandler({env,logger:quiet,initialize:async()=>({store,auth})});await withServer(async(req,res)=>{if(req.headers['x-test-parsed']){let data='';for await(const c of req)data+=c;req.body=JSON.parse(data);}await handler(req,res);},async base=>{const data={email:'admin@example.com',password:'secure-password-long'};for(const parsed of [false,true]){const r=await fetch(base+'/api/jag?__jag_route=auth/login',{method:'POST',headers:{'Content-Type':'application/json',...(parsed?{'x-test-parsed':'1'}:{})},body:JSON.stringify(data)});assert.equal(r.status,200);const {token}=await r.json();assert.ok(token);assert.equal((await fetch(base+'/api/auth/me',{headers:{Authorization:'Bearer '+token}})).status,200);}assert.equal((await fetch(base+'/api/auth/me')).status,401);});});

test('all origins including preview domains are allowed even with legacy restrictions and missing invite URL',async()=>{let calls=0;await withServer(createVercelHandler({env:{JAG_CORS_ORIGINS:'https://old.example'},logger:quiet,initialize:async(e,settings)=>{calls++;assert.equal(settings.loginUrl,'');return {store:{ping:async()=>{}},auth:{authenticate:async()=>{throw Object.assign(Error('Sign in required'),{httpStatus:401});}}};}}),async base=>{for(const origin of ['https://new.example','http://localhost:3017','null']){const p=await fetch(base+'/api/auth/login',{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'authorization,content-type,x-custom'}});assert.equal(p.status,204);assert.equal(p.headers.get('access-control-allow-origin'),'*');assert.match(p.headers.get('access-control-allow-headers'),/x-custom/);}assert.equal(calls,0);const h=await fetch(base+'/api/health',{headers:{Origin:'https://new.example'}});assert.equal(h.status,200);assert.equal(h.headers.get('access-control-allow-origin'),'*');const u=await fetch(base+'/api/auth/me',{headers:{Origin:'https://new.example'}});assert.equal(u.status,401);assert.equal(u.headers.get('access-control-allow-origin'),'*');assert.equal(calls,1);});});
test('preflight and configuration errors keep CORS headers even before initialization',async()=>{await withServer(createVercelHandler({env:{JAG_FRONTEND_URL:'invalid'},logger:quiet,initialize:async()=>{throw Error('unexpected');}}),async base=>{const p=await fetch(base+'/api/auth/login',{method:'OPTIONS',headers:{Origin:'https://any.example'}});assert.equal(p.status,204);const r=await fetch(base+'/api/health',{headers:{Origin:'https://any.example'}});assert.equal(r.status,503);assert.equal(r.headers.get('access-control-allow-origin'),'*');});});
