import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createHelpDeskMailer,createInviteMailer} from '../src/mail.mjs';
import {smtpSettings,helpDeskRecipient,validateHelpDeskRecipient,smtpFailure} from '../src/smtp-settings.mjs';
import {createJagServer} from '../src/http.mjs';
import {createVercelHandler} from '../src/vercel-handler.mjs';
const env={SMTP_HOST:'mail.privateemail.com',SMTP_USER:'jag@example.test',SMTP_PASSWORD:'test-secret',HELP_DESK_TO:'support@example.test'};
const message={to:'support@example.test',replyTo:{address:'engineer@example.test'},subject:'Help',text:'Test message'};
const actor={id:'staff',role:'inspector',profile:{user:{id:'staff',name:'Test Engineer',email:'engineer@example.test'}}};
const payload=()=>({requestId:randomUUID(),type:'problem',area:'general',subject:'Test',description:'Issue'});
const logger={info(){},error(){}};
const authenticate=async()=>actor;
test('private email settings default From to authenticated mailbox and validate TLS / STARTTLS',()=>{
 const s=smtpSettings(env);assert.equal(s.from.address,env.SMTP_USER);assert.equal(s.options.port,465);assert.equal(s.options.secure,true);assert.equal(s.options.requireTLS,false);assert.equal(s.options.tls.rejectUnauthorized,true);
 const t=smtpSettings({...env,SMTP_PORT:'587'});assert.equal(t.options.secure,false);assert.equal(t.options.requireTLS,true);
 assert.equal(smtpSettings({...env,SMTP_USER:'api-user',SMTP_FROM:'sender@example.test'}).from.address,'sender@example.test');
 for(const settings of [{SMTP_PASSWORD:''},{SMTP_HOST:'https://mail.privateemail.com'},{SMTP_PORT:'587',SMTP_SECURE:'true'},{SMTP_PORT:'465',SMTP_SECURE:'false'},{SMTP_SECURE:'maybe'},{NODE_TLS_REJECT_UNAUTHORIZED:'0'},{SMTP_USER:'api-user'},{SMTP_FROM:'example.test'}])assert.throws(()=>smtpSettings({...env,...settings}),e=>e.code==='SMTP_CONFIG'&&!e.message.includes(env.SMTP_PASSWORD));
 assert.equal(helpDeskRecipient(env),'support@example.test');assert.equal(helpDeskRecipient({}),'xoftics@gmail.com');assert.throws(()=>validateHelpDeskRecipient('xoftics.com'),e=>e.code==='SMTP_CONFIG');
});
test('help desk SMTP transport authenticates, uses authorized From and preserves Reply-To',async()=>{
 let calls=0,verify=0;const mailer=createHelpDeskMailer(env,{transportFactory:options=>{calls++;assert.equal(options.auth.pass,env.SMTP_PASSWORD);return {verify:async()=>{verify++;return true;},sendMail:async m=>{assert.equal(m.to,message.to);assert.deepEqual(m.replyTo,message.replyTo);assert.equal(m.from.address,env.SMTP_USER);assert.equal(m.from.name,'JAG.Xoftics');return {accepted:['SUPPORT@example.test']};}};}});
 assert.equal(await mailer.verify(),true);await mailer({...message,from:'forged@example.test'});assert.equal(calls,1);assert.equal(verify,1);
});
test('SMTP acceptance must include exact configured destination; malformed or missing settings cannot send',async()=>{
 for(const accepted of [undefined,[],['other@example.test']]){
  const mailer=createHelpDeskMailer(env,{transportFactory:()=>({sendMail:async()=>({accepted})})});await assert.rejects(()=>mailer(message),e=>e.code==='SMTP_RECIPIENT');
 }
 let called=false;const missing=createHelpDeskMailer({...env,SMTP_PASSWORD:''},{transportFactory:()=>{called=true;}});await assert.rejects(()=>missing(message),e=>e.code==='SMTP_CONFIG');assert.equal(called,false);
});
test('invitation emails still use existing transport and recipient, and missing config disables invitations',async()=>{
 const loginUrl='https://example.test/#/invite/'+'a'.repeat(64);
 const send=createInviteMailer(env,{transportFactory:()=>({sendMail:async m=>{
  assert.deepEqual(m.to,{name:'Engineer',address:'engineer@example.test'});
  assert.equal(m.from.address,env.SMTP_USER);
  assert.match(m.text,/^Temporary password: 11223344$/m);
  assert.ok(m.text.includes(loginUrl));
  assert.match(m.text,/within 7 days/);
  return {accepted:['engineer@example.test']};
 }})});
 await send({name:'Engineer',email:'engineer@example.test',password:'11223344',loginUrl});assert.equal(createInviteMailer({}),null);
});
test('SMTP error classification is useful and never repeats raw replies or credentials',()=>{
 for(const [error,kind] of [[{code:'EAUTH',responseCode:535},'SMTP_AUTH'],[{code:'ETIMEDOUT'},'SMTP_NETWORK'],[{code:'ETLS'},'SMTP_TLS'],[{code:'EENVELOPE',command:'MAIL FROM',responseCode:550},'SMTP_SENDER'],[{code:'EENVELOPE',command:'RCPT TO',responseCode:550},'SMTP_RECIPIENT'],[{code:'EMESSAGE',responseCode:554},'SMTP_REJECTED'],[{code:'SMTP_CONFIG'},'SMTP_CONFIG'],[{},'SMTP_UNKNOWN']]){
  const result=smtpFailure({...error,message:'secret password',response:'private account info'});assert.equal(result.kind,kind);assert.doesNotMatch(JSON.stringify(result),/secret password|private account info/);
 }
});
async function request(t,options){
 const server=createJagServer({store:{},auth:{authenticate},logger,...options});await new Promise((r,j)=>{server.once('error',j);server.listen(0,'127.0.0.1',r);});t.after(()=>new Promise(r=>server.close(r)));
 return fetch(`http://127.0.0.1:${server.address().port}/api/help-desk`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer test'},body:JSON.stringify(payload())});
}
test('HTTP endpoint honors backend recipient and confirms SMTP acceptance only',async t=>{
 const mailer=createHelpDeskMailer(env,{transportFactory:()=>({sendMail:async m=>{assert.equal(m.to,env.HELP_DESK_TO);return {accepted:[m.to]};}})});
 const response=await request(t,{sendHelpDesk:mailer,helpDeskTo:helpDeskRecipient(env)});assert.equal(response.status,200);const data=await response.json();assert.equal(data.status,'smtp_accepted');assert.match(data.message,/Inbox delivery is not yet confirmed/);
});
test('HTTP endpoint returns sanitized actionable SMTP errors with 424 and fails closed for domain-only recipient',async t=>{
 const authError=createHelpDeskMailer(env,{transportFactory:()=>({sendMail:async()=>{throw Object.assign(Error('secret password'),{code:'EAUTH',responseCode:535});}})});
 const response=await request(t,{sendHelpDesk:authError,helpDeskTo:helpDeskRecipient(env)});assert.equal(response.status,424);const data=await response.json();assert.equal(data.code,'SMTP_AUTH');assert.doesNotMatch(data.error,/secret password/);
 let called=false;const invalid=await request(t,{helpDeskTo:'xoftics.com',sendHelpDesk:async()=>{called=true;}});assert.equal(invalid.status,424);assert.equal((await invalid.json()).code,'SMTP_CONFIG');assert.equal(called,false);
});
test('Vercel handler also forwards configured recipient',async t=>{
 const {createServer}=await import('node:http');const handler=createVercelHandler({env:{},logger,initialize:async()=>({store:{},auth:{authenticate},helpDeskTo:env.HELP_DESK_TO,sendHelpDesk:async m=>assert.equal(m.to,env.HELP_DESK_TO)})});
 const server=createServer(handler);await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const response=await fetch(`http://127.0.0.1:${server.address().port}/api/jag?__jag_route=help-desk`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer test'},body:JSON.stringify(payload())});assert.equal(response.status,200);assert.equal((await response.json()).status,'smtp_accepted');
});
