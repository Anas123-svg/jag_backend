import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createAuth} from '../src/auth.mjs';
import {createJagServer} from '../src/http.mjs';
import {makeLocalSeed} from '../src/api/workspaceService.js';

test('each user can edit only their own profile and revoke sessions by changing password',async t=>{
 const state=makeLocalSeed();
 const store={read:async fn=>structuredClone(fn(state)),mutate:async fn=>structuredClone(fn(state))};
 let invitation;
 const auth=createAuth({store,sendInvite:async data=>{invitation=data;}});
 const admin={email:'admin@example.test',name:'Team Admin',password:'Admin-test-password'};
 await auth.bootstrap(admin);
 const adminLogin=await auth.login(admin);
 const actor=await auth.authenticate('Bearer '+adminLogin.token);
 await auth.invitation(actor,{email:'member@example.test',name:'Viewer',role:'viewer'});
 const pending=await auth.login({...invitation,invitationToken:new URL(invitation.loginUrl).hash.split('/').at(-1)});
 const server=createJagServer({store,auth});
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 async function call(path,token,body) {
  const response=await fetch('http://127.0.0.1:'+server.address().port+'/api/auth/'+path,{
   method:body?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
   body:JSON.stringify(body),
  });
  return {status:response.status,data:await response.json()};
 }
 const changes={name:'  Robin   Stone  ',jobTitle:'  Site engineer  '};
 assert.equal((await call('profile',null,changes)).status,401);
 assert.equal((await call('profile',pending.token,changes)).status,403);
 const credentials={email:invitation.email,password:'First-test-password'};
 assert.equal((await call('change-password',pending.token,{currentPassword:invitation.password,newPassword:credentials.password})).status,200);
 const first=await auth.login(credentials),second=await auth.login(credentials);
 for(const extra of [{name:'   '},{jobTitle:83},{name:'x'.repeat(121)},{jobTitle:'x'.repeat(81)},
   {email:'new@example.test'},{role:'admin'},{id:actor.id},{userId:actor.id},{passwordHash:'bad'}]){
  assert.equal((await call('profile',first.token,{...changes,...extra})).status,400);
 }
 const result=await call('profile',first.token,changes);
 assert.equal(result.status,200);
 assert.equal(result.data.user.name,'Robin Stone');
 assert.equal(result.data.user.jobTitle,'Site engineer');
 assert.equal(result.data.user.email,credentials.email);
 assert.equal(result.data.workspaces[0].role,'viewer');
 assert.doesNotMatch(JSON.stringify(result.data),/passwordHash|sessions|tokenHash/);
 assert.deepEqual((await call('me',second.token)).data,result.data);
 assert.deepEqual((await call('me',adminLogin.token)).data,adminLogin.profile);
 const next='Second-test-password';
 const change=(currentPassword,newPassword)=>call('change-password',first.token,{currentPassword,newPassword});
 assert.equal((await change('wrong',next)).status,400);
 assert.equal((await change(credentials.password,credentials.password)).status,400);
 assert.equal((await change(credentials.password,'short')).status,400);
 const oldActor=await auth.authenticate('Bearer '+first.token);
 assert.equal((await change(credentials.password,next)).status,200);
 for(const session of [first,second])assert.equal((await call('me',session.token)).status,401);
 await assert.rejects(auth.updateProfile(oldActor,changes),e=>e.httpStatus===401);
 await assert.rejects(auth.login(credentials),e=>e.httpStatus===401);
 const fresh=await auth.login({...credentials,password:next});
 assert.deepEqual(fresh.profile,result.data);
 assert.equal((await call('profile',fresh.token,{name:'Robin Stone',jobTitle:''})).data.user.jobTitle,'');
});
