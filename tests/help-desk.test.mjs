import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createHelpDeskService,validateHelpDeskSubmission,HELP_DESK_RECIPIENT} from '../src/help-desk.mjs';
import {createJagServer} from '../src/http.mjs';
const actor={id:'staff-1',role:'inspector',pending:false,profile:{user:{id:'staff-1',name:'Test Engineer',email:'engineer@example.test'}}};
const payload=(changes={})=>({requestId:randomUUID(),type:'problem',area:'inspections',subject:'  AHU photo issue  ',description:'First line\nSecond line',reference:'GOSH / AHU 12',...changes});
const silent={error(){}};
test('support email has a fixed recipient, verified session reply-to, readable plain text, and reference',async()=>{
 const messages=[];const submit=createHelpDeskService({sendMail:async m=>{messages.push(m);},logger:silent,clock:()=>1000});
 const data=payload();const result=await submit(actor,data);assert.equal(result.ok,true);assert.equal(result.reference,'JAG-'+data.requestId.toUpperCase());
 assert.equal(messages.length,1);const m=messages[0];assert.equal(m.to,'xoftics@gmail.com');assert.equal(m.to,HELP_DESK_RECIPIENT);assert.deepEqual(m.replyTo,{address:'engineer@example.test'});assert.match(m.subject,/\[JAG Help Desk\] Report a problem — AHU photo issue/);assert.ok(m.text.includes('Test Engineer (engineer@example.test)'));assert.ok(m.text.includes('First line\nSecond line'));assert.ok(m.text.includes('GOSH / AHU 12'));assert.ok(m.text.includes(result.reference));assert.equal(m.html,undefined);
});
test('rejects unauthorized, pending, forged-recipient, forged-identity, blank and invalid submissions',async()=>{
 let calls=0;const submit=createHelpDeskService({sendMail:async()=>{calls++;},logger:silent});
 await assert.rejects(()=>submit(null,payload()),e=>e.httpStatus===401);
 await assert.rejects(()=>submit({...actor,pending:true},payload()),e=>e.httpStatus===403);
 for(const invalid of [{to:'other@example.com'},{email:'other@example.com'},{replyTo:'other@example.com'},{type:'unknown'},{area:'unknown'},{subject:' '},{subject:'a\r\nBcc:x@y.z'},{description:' '},{description:'x'.repeat(5001)},{reference:'x\ny'},{requestId:'invalid'}]){
  await assert.rejects(()=>submit(actor,payload(invalid)),e=>e.httpStatus===400);
 }
 assert.equal(calls,0);assert.equal(validateHelpDeskSubmission(payload()).subject,'AHU photo issue');
});
test('same-runtime duplicate submissions coalesce; changed content with same ID rejected',async()=>{
 let calls=0,release;const gate=new Promise(r=>release=r);const submit=createHelpDeskService({sendMail:async()=>{calls++;await gate;},logger:silent});
 const data=payload();const a=submit(actor,data),b=submit(actor,data);release();assert.deepEqual(await a,await b);assert.equal(calls,1);assert.deepEqual(await submit(actor,data),await a);assert.equal(calls,1);
 await assert.rejects(()=>submit(actor,{...data,description:'changed'}),e=>e.httpStatus===409);
});
test('failed or missing SMTP produces no success receipt; retry and rate limiting work',async()=>{
 await assert.rejects(()=>createHelpDeskService({logger:silent})(actor,payload()),e=>e.httpStatus===424);
 let calls=0,now=0;const submit=createHelpDeskService({sendMail:async()=>{if(++calls===1)throw Object.assign(Error('private failure details'),{code:'ETIMEDOUT'});},logger:silent,clock:()=>now});
 const data=payload();await assert.rejects(()=>submit(actor,data),e=>e.httpStatus===424&&!e.message.includes('private failure details'));assert.equal((await submit(actor,data)).ok,true);
 for(let i=0;i<3;i++)await submit(actor,payload());await assert.rejects(()=>submit(actor,payload()),e=>e.httpStatus===429);assert.equal(calls,5);
 now=600001;assert.equal((await submit(actor,payload())).ok,true);assert.equal(calls,6);
});
test('authenticated HTTP endpoint sends email for ordinary users; no unauthenticated or oversized request is delivered',async t=>{
 const emails=[];const auth={authenticate:async header=>{if(header==='Bearer test')return actor;throw Object.assign(Error('Sign in required.'),{httpStatus:401});}};
 const server=createJagServer({store:{},auth,sendHelpDesk:async message=>{emails.push(message);},logger:silent});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});t.after(()=>new Promise(r=>server.close(r)));
 const endpoint=`http://127.0.0.1:${server.address().port}/api/help-desk`;
 const post=(data,authorized=true)=>fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',...(authorized?{Authorization:'Bearer test'}:{})},body:JSON.stringify(data)});
 assert.equal((await post(payload(),false)).status,401);assert.equal((await post(payload({description:'x'.repeat(33000)}))).status,413);assert.equal((await fetch(endpoint,{headers:{Authorization:'Bearer test'}})).status,405);
 const response=await post(payload());assert.equal(response.status,200);assert.equal((await response.json()).ok,true);assert.equal(emails.length,1);assert.equal(emails[0].to,'xoftics@gmail.com');
});
