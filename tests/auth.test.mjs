import test from 'node:test';import assert from 'node:assert/strict';import {once} from 'node:events';
import {createJagServer} from '../src/http.mjs';import {createAuth} from '../src/auth.mjs';import {makeLocalSeed} from '../src/api/workspaceService.js';
function memoryStore(){let s=makeLocalSeed(),queue=Promise.resolve();return {read:async fn=>structuredClone(fn(s)),mutate:fn=>{const task=queue.catch(()=>{}).then(()=>{const next=structuredClone(s);const result=fn(next);s=next;return structuredClone(result);});queue=task;return task;},ping:async()=>({ok:1})};}
test('admin invite, invitation link sign-in, password change, permissions, signout and suspension over HTTP',async t=>{
 const store=memoryStore(),mail=[];let failMail=true;const auth=createAuth({store,sendInvite:async m=>{if(failMail)throw Object.assign(Error('SMTP test'),{code:'TEST'});mail.push(m);},logger:{error(){}}});await auth.bootstrap({email:'admin@jag.example',password:'48376925'});await auth.bootstrap({});
 const server=createJagServer({store,auth});server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(r=>server.close(r)));const base=`http://127.0.0.1:${server.address().port}/api`;
 const call=async(path,data,token)=>{const r=await fetch(base+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(data===undefined?{}:{body:JSON.stringify(data)})});return {status:r.status,data:await r.json()};};const rpc=(name,args,token)=>call('/v1/workspace/'+name,{args},token);const login=(email,password)=>call('/auth/login',{email,password});
 assert.equal((await rpc('members',['jag'])).status,401);const adm=(await login('ADMIN@jag.example','48376925')).data.token;assert.ok(adm);
 const added=await rpc('inviteClientTeammate',['jag',{name:'Engineer',email:'Engineer@jag.example',role:'inspector'}],adm);assert.equal(added.status,200);assert.equal(added.data.emailSent,false);const id=added.data.data.userId.id;assert.equal((await rpc('inviteClientTeammate',['jag',{name:'duplicate',email:'engineer@jag.example'}],adm)).status,409);
 failMail=false;
 assert.equal((await rpc('resendInvitation',['jag',id],adm)).data.emailSent,true);
 assert.equal(mail[0].password,'11223344');
 assert.equal(mail[0].email,'engineer@jag.example');
 assert.equal(mail[0].code,undefined);
 const invitationToken=new URL(mail[0].loginUrl).hash.split('/').at(-1);
 assert.match(invitationToken,/^[a-f0-9]{64}$/);
 assert.equal((await login(mail[0].email,mail[0].password)).status,401);
 const credentials={email:mail[0].email,password:mail[0].password,invitationToken};
 assert.equal((await call('/auth/login',{...credentials,password:'wrong'})).status,401);
 const invited=await call('/auth/login',credentials);
 assert.equal(invited.status,200);
 assert.equal((await call('/auth/login',credentials)).status,401);
 assert.equal(invited.data.profile.user.mustChangePassword,true);
 const temp=invited.data.token;
 assert.equal((await rpc('projects',['jag'],temp)).status,403);
 for(const newPassword of ['',null,1234]){
  assert.equal((await call('/auth/change-password',{currentPassword:mail[0].password,newPassword},temp)).status,400);
 }
 assert.equal((await call('/auth/change-password',{currentPassword:mail[0].password,newPassword:'testword'},temp)).status,200);assert.equal((await call('/auth/me',undefined,temp)).status,401);assert.equal((await login(mail[0].email,mail[0].password)).status,401);const engineer=(await login(mail[0].email,'testword')).data.token;assert.ok(engineer);assert.equal((await rpc('projects',['jag'],engineer)).status,200);assert.equal((await rpc('inviteClientTeammate',['jag',{name:'x',email:'x@jag.example'}],engineer)).status,403);assert.equal((await rpc('createProject',['jag',{name:'x'}],engineer)).status,403);
 const p=(await rpc('projects',['jag'],engineer)).data.data[0];assert.equal((await rpc('setBuildingArchived',['jag',p._id,p.buildings[0]._id,true],engineer)).status,403);const created=await rpc('createInspection',['jag',{projectId:p._id,buildingId:p.buildings[0]._id,templateId:'jag-ahu-ppm'}],engineer);assert.equal(created.status,200);assert.equal(created.data.data.createdBy,id);
 const backup=await rpc('exportLocalData',[],adm);assert.equal(backup.data.authAccounts,undefined);const members=await rpc('members',['jag'],adm);assert.ok(!JSON.stringify(members).includes('passwordHash'));assert.equal((await rpc('resendInvitation',['jag',id],adm)).status,409);assert.equal((await call('/auth/logout',{},engineer)).status,200);assert.equal((await call('/auth/me',undefined,engineer)).status,401);const token=(await login(mail[0].email,'testword')).data.token;assert.equal((await rpc('updateClientTeammate',['jag',id,false],adm)).status,200);assert.equal((await call('/auth/me',undefined,token)).status,401);assert.equal((await rpc('updateClientTeammate',['jag',id,true],adm)).status,200);assert.equal((await login(mail[0].email,'testword')).status,200);assert.equal((await rpc('deleteClientTeammate',['jag',id],adm)).status,200);assert.equal((await login(mail[0].email,'testword')).status,401);assert.equal((await rpc('members',['jag'],adm)).data.data.length,1);
});

test('password setup and sign-in preserve any nonempty choice and still revoke old sessions',async()=>{
 const auth=createAuth({store:memoryStore(),production:true});
 const email='choices@example.test';
 let password='initial-private-password';
 await auth.bootstrap({email,password});
 for(const choice of ['7','7','11223344','  漢字🪐  ','x'.repeat(128)+'a','x'.repeat(128)+'b']){
  const {token}=await auth.login({email,password});
  const actor=await auth.authenticate('Bearer '+token);
  await assert.rejects(auth.changePassword(actor,{currentPassword:'incorrect',newPassword:choice}),/Current password is incorrect/);
  await auth.changePassword(actor,{currentPassword:password,newPassword:choice});
  await assert.rejects(auth.authenticate('Bearer '+token),{httpStatus:401});
  if(choice!==password)await assert.rejects(auth.login({email,password}),{httpStatus:401});
  password=choice;
 }
 assert.equal((await auth.login({email,password})).profile.user.mustChangePassword,false);
});

test('bootstrap accepts any nonempty administrator password up to 128 characters',async()=>{
 for(const password of ['1','1234567','11223344','48376925','testword','Abc12345','a # b','x'.repeat(128),'replace-with-a-unique-strong-password']){const auth=createAuth({store:memoryStore(),logger:{warn(){}}});await auth.bootstrap({email:'admin@example.com',password});assert.ok((await auth.login({email:'admin@example.com',password})).token);}
});
test('bootstrap reports missing email or password separately and rejects excessive length',async()=>{
 for(const [email,password,expected] of [['','test',/JAG_ADMIN_EMAIL/],['admin@jag.example',undefined,/non-empty JAG_ADMIN_PASSWORD/],['admin@jag.example','',/non-empty JAG_ADMIN_PASSWORD/],['admin@jag.example','x'.repeat(129),/128 characters/]]){const auth=createAuth({store:memoryStore()});await assert.rejects(auth.bootstrap({email,password}),expected);}
});

test('permanent removal frees an email without transferring credentials, sessions or assignments',async()=>{
 const store=memoryStore(),mail=[];
 const auth=createAuth({store,sendInvite:async message=>mail.push(message)});
 const adminLogin={email:'admin@example.test',password:'admin-password'};
 await auth.bootstrap(adminLogin);
 const authenticate=async credentials=>auth.authenticate('Bearer '+(await auth.login(credentials)).token);
 const admin=await authenticate(adminLogin);
 const email='engineer@example.test';
 const details={name:'Previous Engineer',email,role:'manager'};
 const credentials=i=>({email,password:mail[i].password,invitationToken:new URL(mail[i].loginUrl).hash.split('/').at(-1)});
 const original=await auth.invitation(admin,details);
 const id=original.data.userId.id;
 const first=await authenticate(credentials(0));
 await auth.changePassword(first,{currentPassword:mail[0].password,newPassword:'previous-private-password'});
 const previousLogin={email,password:'previous-private-password'};
 const previous=await authenticate(previousLogin);
 await assert.rejects(auth.updateMember(previous,admin.id,false,true),{httpStatus:403});
 await assert.rejects(auth.updateMember(admin,admin.id,false,true),{httpStatus:403});
 await auth.updateMember(admin,id,false);
 await assert.rejects(auth.invitation(admin,{...details,email:email.toUpperCase()}),{httpStatus:409});
 await auth.updateMember(admin,id,true);
 const oldSession=await auth.login(previousLogin);
 await store.mutate(s=>{
  s.projects[0].managerId=id;
  s.schedules.push({_id:'visit',assignedTo:id,status:'planned'});
  s.inspections.push({_id:'past',assignedTo:id,createdBy:id,status:'completed',notes:'Original evidence',version:2});
 });
 await auth.updateMember(admin,id,false,true);
 const state=await store.read(s=>s);
 assert.ok(!state.members.some(m=>m.userId._id===id));
 assert.ok(!state.authAccounts.some(a=>a.userId===id));
 assert.equal(state.projects[0].managerId,null);
 assert.equal(state.schedules.find(r=>r._id==='visit').assignedTo,null);
 const record=state.inspections.find(r=>r._id==='past');
 assert.equal(record.notes,'Original evidence');
 assert.equal(record.version,2);
 assert.deepEqual(record.assigneeSnapshot,{_id:id,name:details.name});
 await assert.rejects(auth.authenticate('Bearer '+oldSession.token),{httpStatus:401});
 await assert.rejects(auth.updateMember(admin,id,true),{httpStatus:404});
 const again=await auth.invitation(admin,{name:'Fresh account',email:'  '+email.toUpperCase()+'  ',role:'viewer'});
 assert.notEqual(again.data.userId.id,id);
 await assert.rejects(auth.login(previousLogin),{httpStatus:401});
 await assert.rejects(auth.login(credentials(0)),{httpStatus:401});
 await assert.rejects(auth.invitation(admin,details),{httpStatus:409});
 const fresh=await authenticate(credentials(1));
 assert.equal(fresh.pending,true);
 assert.equal(fresh.role,'viewer');
});

test('an old hidden member is removed only when that email is invited again',async()=>{
 const store=memoryStore(),mail=[];
 const auth=createAuth({store,sendInvite:async message=>mail.push(message)});
 const root={email:'admin@example.test',password:'admin-password'};
 await auth.bootstrap(root);
 const admin=await auth.authenticate('Bearer '+(await auth.login(root)).token);
 const person={name:'Former user',email:'former@example.test'};
 const id=(await auth.invitation(admin,person)).data.userId.id;
 await store.mutate(s=>{
  const old=s.members.find(m=>m.userId._id===id);
  old.removedAt=new Date().toISOString();
  old.isActive=false;
  old.userId.email='  FORMER@EXAMPLE.TEST  ';
 });
 await assert.rejects(auth.updateMember(admin,id,true),{httpStatus:404});
 const attempts=await Promise.allSettled([auth.invitation(admin,person),auth.invitation(admin,person)]);
 assert.equal(attempts.filter(r=>r.status==='fulfilled').length,1);
 assert.equal(attempts.find(r=>r.status==='rejected').reason.httpStatus,409);
 const state=await store.read(s=>s);
 assert.equal(state.members.length,2);
 assert.equal(state.authAccounts.length,2);
 assert.ok(!state.authAccounts.some(a=>a.userId===id));
 assert.ok(!state.members.some(m=>m.userId._id===id));
 const credentials=i=>({email:person.email,password:mail[i].password,invitationToken:new URL(mail[i].loginUrl).hash.split('/').at(-1)});
 await assert.rejects(auth.login(credentials(0)),{httpStatus:401});
 assert.ok((await auth.login(credentials(1))).profile.user.mustChangePassword);
});

test('legacy pending accounts sign in without a code, expired invitations require resend',async()=>{
 const store=memoryStore(),mail=[];
 const auth=createAuth({store,sendInvite:async m=>mail.push(m)});
 const oldPassword='old-individual-password';
 await auth.bootstrap({email:'admin@jag.example',password:oldPassword});
 const adminLogin=await auth.login({email:'admin@jag.example',password:oldPassword});
 const actor=await auth.authenticate('Bearer '+adminLogin.token);
 const email='legacy@jag.example';
 const result=await auth.invitation(actor,{name:'Legacy',email});
 const id=result.data.userId.id;
 await store.mutate(s=>{
  const a=s.authAccounts.find(a=>a.userId===id);
  a.passwordHash=s.authAccounts.find(a=>a.userId===actor.id).passwordHash;
  a.activationHash='old-hash';a.activationExpires=Date.now()+86400000;
  delete a.temporaryPasswordExpires;delete a.invitationTokenHash;
 });
 const login=await auth.login({email,password:oldPassword});
 assert.ok(login.profile.user.mustChangePassword);
 assert.equal(await store.read(s=>s.authAccounts.find(a=>a.userId===id).activationHash),undefined);
 await store.mutate(s=>{s.authAccounts.find(a=>a.userId===id).temporaryPasswordExpires=Date.now()-1;});
 await assert.rejects(auth.login({email,password:oldPassword}),/expired/);
 await auth.invitation(actor,{},id);
 assert.notEqual(mail[0].loginUrl,mail[1].loginUrl);
 const latest={email,password:mail[1].password,invitationToken:new URL(mail[1].loginUrl).hash.split('/').at(-1)};
 assert.ok((await auth.login(latest)).token);
 });
