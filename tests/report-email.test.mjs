import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createReportEmailService} from '../src/report-email.mjs';
import {createReportMailer} from '../src/mail.mjs';

const actor={id:'admin',role:'admin'};
const a='one@example.test', b='two@example.test';
const state={
 projects:[{_id:'p1',name:'Site 1',clients:[{name:'One',email:a},{name:'Two',email:b}]},
           {_id:'p2',name:'Site 2',clients:[{name:'Other',email:'other@example.test'}]}],
 inspections:[{_id:'r1',projectId:'p1',version:3,inspectionKind:'AHU_PPM',inspectionDate:'2026-12-18',status:'completed'}],
};
const store={read:async fn=>fn(state)};
const pdf=Buffer.from('%PDF-1.3\n/Creator (JAG)\n%%EOF').toString('base64');
const request=()=>({inspectionId:'r1',projectId:'p1',version:3,requestId:randomUUID(),pdf,recipients:[a,b],mode:'full'});
const smtp={SMTP_HOST:'smtp.example.test',SMTP_USER:'office@example.test',SMTP_PASSWORD:'test'};

test('consolidated mail verifies every version, project, completion, kind, date and saved recipient',async()=>{
 const items=[...state.inspections,{...state.inspections[0],_id:'r2',version:2,inspectionDate:'2026-12-31'}];
 const sent=[];
 const submit=createReportEmailService({store:{read:async fn=>fn({...state,inspections:items})},sendReport:async m=>sent.push(m)});
 const body={mode:'consolidated',kind:'AHU_PPM',projectId:'p1',recipients:[a,b],complete:true,pdf,requestId:randomUUID(),
   start:'2026-12-01',end:'2026-12-31',inspections:items.map(({_id:id,version})=>({id,version}))};
 for(const edit of [{start:'2026-12-32'},{end:'2026-12-30'},{recipients:['other@example.test']},{kind:'FCU_INSPECTION'},
   {oneTimeClient:{name:'Other',email:'other@example.test'}},{inspections:[]},{inspections:[body.inspections[0],body.inspections[0]]}]){
   await assert.rejects(submit(actor,{...body,...edit,requestId:randomUUID()}));
 }
 const original=items[1];
 for(const change of [{version:3},{projectId:'p2'},{inspectionKind:'TMV_PPM'},{status:'draft'},{deletedAt:'now'},{inspectionDate:''}]){
   items[1]={...original,...change};
   await assert.rejects(submit(actor,{...body,requestId:randomUUID()}));
 }
 assert.equal(sent.length,0);
 items[1]=original;
 await submit(actor,body);
 await submit(actor,body);
 assert.deepEqual(sent.map(m=>m.to),[a,b]);
 assert.match(sent[0].subject,/Consolidated AHU PPM report/);
});

test('report mail uses private envelopes, fixed headers, a binary attachment and one send per client',async()=>{
 const sent=[];
 const sendReport=createReportMailer(smtp,{transportFactory:async()=>({sendMail:async message=>{
   sent.push(message);return {accepted:[message.to.address]};
 }})});
 const submit=createReportEmailService({store,sendReport});
 const body={...request(),mode:'selected',subject:'unused',to:'ignored@example.test',recipients:[a,a.toUpperCase(),b]};
 const [first,repeat]=await Promise.all([submit(actor,body),submit(actor,body)]);
 assert.deepEqual(first,repeat);
 assert.equal(sent.length,2);
 assert.deepEqual(sent.map(m=>m.to.address).sort(),[a,b]);
 for(const m of sent){
  assert.equal(m.from.address,smtp.SMTP_USER);
  assert.equal(m.cc,undefined);assert.equal(m.bcc,undefined);
  assert.match(m.subject,/AHU PPM report.*Site 1.*selected sections/);
  assert.equal(m.attachments.length,1);
  assert.equal(m.attachments[0].content.toString('base64'),pdf);
  assert.equal(m.attachments[0].contentType,'application/pdf');
  assert.equal(m.disableUrlAccess,true);assert.equal(m.disableFileAccess,true);
 }
 await assert.rejects(submit(actor,{...body,mode:'full'}),{httpStatus:409});
});

test('unauthorised, outdated, cross-project and invalid email requests fail before SMTP',async()=>{
 let count=0;
 const submit=createReportEmailService({store,sendReport:async()=>count++});
 await assert.rejects(submit(null,request()),{httpStatus:401});
 await assert.rejects(submit({...actor,role:'viewer'},request()),{httpStatus:403});
 await assert.rejects(createReportEmailService({store})(actor,request()),{httpStatus:424});
 for(const override of [{version:2},{projectId:'p2'},{inspectionId:'missing'},{recipients:[]},
   {recipients:[a,'other@example.test']},{recipients:[a+'\r\ncc:outside@example.test']},
   {pdf:'garbage'},{pdf:Buffer.from('%PDF-1.3\n/Creator (JAG)').toString('base64')}]){
    await assert.rejects(submit(actor,{...request(),...override}));
 }
 assert.equal(count,0);
});

test('unaccepted SMTP recipients are reported separately without exposing provider details',async()=>{
 const sendReport=createReportMailer(smtp,{transportFactory:async()=>({sendMail:async m=>({accepted:m.to.address===a?[a]:[]})})});
 const submit=createReportEmailService({store,sendReport,logger:{error(){}}});
 assert.deepEqual(await submit({...actor,role:'manager'},request()),{accepted:[a],failed:[b]});
});

test('an inspector can send to one typed contact without saving them to the project',async()=>{
 const noContacts=structuredClone(state);
 noContacts.projects[0].clients=[];
 const before=structuredClone(noContacts);
 const sent=[];
 const submit=createReportEmailService({store:{read:async fn=>fn(noContacts)},sendReport:async message=>sent.push(message)});
 const oneTimeClient={name:'  Jo Grant ',email:' Jo@Example.test '};
 const body={...request(),recipients:[],oneTimeClient};
 assert.deepEqual(await submit({...actor,role:'inspector'},body),{accepted:['jo@example.test'],failed:[]});
 assert.equal(sent.length,1);
 assert.equal(sent[0].to,'jo@example.test');
 assert.match(sent[0].text,/^Hello Jo Grant,\n/);
 assert.deepEqual(noContacts,before);
});

test('selected project clients and one manual recipient receive separate emails',async()=>{
 const messages=[];
 const submit=createReportEmailService({store,sendReport:async message=>messages.push(message)});
 const before=structuredClone(state);
 const oneTimeClient={name:'Jo',email:'JO@example.test'};
 const result=await submit(actor,{...request(),oneTimeClient,recipients:[a,a,b]});
 assert.deepEqual(result.accepted.sort(),[a,b,'jo@example.test'].sort());
 assert.equal(messages.length,3);
 assert.match(messages.find(m=>m.to===a).text,/^Hello One,/);
 assert.match(messages.find(m=>m.to==='jo@example.test').text,/^Hello Jo,/);
 assert.deepEqual(state,before);
});

test('one-time delivery rejects duplicate addresses, other project selections, invalid contacts and stale inspections',async()=>{
 let count=0;
 const submit=createReportEmailService({store,sendReport:async()=>count++});
 const contact={name:'Jo',email:'jo@example.test'};
 for(const oneTimeClient of [null,[contact],{...contact,name:''},{...contact,name:' \nJo'},
    {...contact,name:'X'.repeat(121)},{...contact,email:[a,b]},{...contact,email:'invalid'},
    {...contact,email:'a,b@example.test'},{...contact,email:a+'\r\nCc:'+b}]){
   await assert.rejects(submit(actor,{...request(),recipients:[],oneTimeClient}),{httpStatus:400});
 }
 const body={...request(),recipients:[],oneTimeClient:contact};
 await assert.rejects(submit(actor,{...body,recipients:[a],oneTimeClient:{name:'One',email:a.toUpperCase()}}),{httpStatus:400});
 await assert.rejects(submit(actor,{...body,recipients:[a,'other@example.test']}),{httpStatus:409});
 await assert.rejects(submit(actor,{...body,projectId:'p2'}),{httpStatus:404});
 await assert.rejects(submit(actor,{...body,version:2}),{httpStatus:409});
 await assert.rejects(submit({...actor,role:'viewer'},body),{httpStatus:403});
 assert.equal(count,0);
});
