import {createHash} from 'node:crypto';
import {isMailbox,smtpFailure} from './smtp-settings.mjs';

const fault=(message,httpStatus=400)=>Object.assign(Error(message),{httpStatus});
const clean=value=>String(value||'').replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,150);
const kinds={AHU_PPM:'AHU PPM',AHU_CHECKLIST:'AHU checklist',FCU_INSPECTION:'FCU',FCU:'FCU',TMV_PPM:'TMV PPM'};

function attachment(encoded){
 if(typeof encoded!=='string'||!encoded.startsWith('JVBERi0'))throw fault('A PDF report is required.');
 const bytes=Buffer.from(encoded,'base64');
 if(bytes.length>17*1024*1024)throw fault('The PDF is too large to email. Select fewer sections or photos.',413);
 if(bytes.toString('base64')!==encoded||!bytes.includes('/Creator (JAG)')||
    !bytes.subarray(-16).toString('latin1').trimEnd().endsWith('%%EOF'))
   throw fault('The attachment is not a complete JAG PDF.');
 return bytes;
}

// Every selected address must still belong to this project, even with a typed recipient.
async function resolveReport(store,{inspectionId,projectId,version,recipients,oneTimeClient}){
 const manual=oneTimeClient!==undefined;
 if(typeof inspectionId!=='string'||!inspectionId||typeof projectId!=='string'||!projectId||
    !Array.isArray(recipients)||!recipients.every(isMailbox)||(!manual&&!recipients.length))
   throw fault('Select a project client or enter a name and email.');
 const scope={inspections:{filter:{_id:inspectionId}},projects:{filter:{_id:projectId}}};
 const {record,project}=await store.read(s=>({
   record:s.inspections.find(r=>r._id===inspectionId),
   project:s.projects.find(p=>p._id===projectId),
 }),scope);
 if(!record||!project||record.projectId!==projectId||record.deletedAt)
   throw fault('The report is no longer available for this project.',404);
 if((record.version??null)!==version)throw fault('The inspection has changed. Reopen the report before sending.',409);
 const contacts=new Map((project.clients||[]).filter(c=>isMailbox(c.email)).map(c=>[c.email.toLowerCase(),c]));
 const selected=new Set(recipients.map(email=>email.toLowerCase()));
 const clients=[...selected].map(email=>contacts.get(email));
 if(clients.some(c=>!c))throw fault('The client list has changed. Reopen the report and select clients again.',409);
 if(manual){
   const {name,email}=oneTimeClient||{};
   if(typeof name!=='string'||!name.trim()||name.trim().length>120||/[\x00-\x1f\x7f]/.test(name))
     throw fault('Enter the client’s name.');
   if(typeof email!=='string'||/[\x00-\x1f\x7f]/.test(email)||!isMailbox(email.trim()))
     throw fault('Enter a valid email address.');
   const address=email.trim().toLowerCase();
   if(selected.has(address))throw fault('This email is already selected.');
   clients.push({name:name.trim(),email:address});
 }
 return {record,project,clients};
}

export function createReportEmailService({store,sendReport,logger=console}){
 // Protect fast double submissions and retries on this running server, without retaining PDF data.
 const receipts=new Map();
 return async function emailReport(actor,body){
  if(!actor?.id)throw fault('Sign in to email a report.',401);
  if(!['admin','manager','inspector'].includes(actor.role))throw fault('You do not have permission to send reports.',403);
  if(!sendReport)throw fault('Report email is not configured. Contact your administrator.',424);
  if(!/^[0-9a-f-]{36}$/i.test(body?.requestId)||!['full','selected'].includes(body.mode))
    throw fault('Choose the PDF to send.');
  const key=actor.id+':'+body.requestId;
  const fingerprint=createHash('sha256').update(JSON.stringify(body)).digest('hex');
  for(const [id,r] of receipts)if(r.expires<Date.now())receipts.delete(id);
  const previous=receipts.get(key);
  if(previous){
   if(previous.fingerprint!==fingerprint)throw fault('This email request has changed. Reopen the report.',409);
   return previous.promise;
  }
  const {record,project,clients}=await resolveReport(store,body);
  const content=attachment(body.pdf);
  const kind=kinds[record.inspectionKind]||'Inspection';
  const date=/^\d{4}-\d\d-\d\d/.exec(record.inspectionDate||'')?.[0];
  const selected=body.mode==='selected';
  const title=[kind+' report',clean(project.name),date].filter(Boolean).join(' · ');
  const status=clean(record.status).replaceAll('_',' ');
  const filename=[kind,date,selected?'Selected sections':'Full report'].filter(Boolean).join(' - ')+'.pdf';
  const deliver=async()=>{
   const accepted=[],failed=[];
   // Separate envelopes keep the other project contacts private.
   const queue=[...clients];
   async function worker(){
    while(queue.length){
     const {name,email}=queue.shift();
     try{
      await sendReport({
       to:email,subject:title+(selected?' (selected sections)':''),
       text:[`Hello ${clean(name)},`,'',`Please find attached the ${kind} report for ${clean(project.name)}.`,
         ...(date?['Inspection date: '+date]:[]),...(status?['Status: '+status]:[]),
         ...(selected?['This PDF contains selected sections only.']:[]),'','JAG Mechanical Building Services Ltd'].join('\n'),
       attachments:[{filename,content,contentType:'application/pdf'}],
       disableFileAccess:true,disableUrlAccess:true,
      });
      accepted.push(email);
     }catch(error){
      logger.error?.('JAG report email failed',smtpFailure(error).kind);
      failed.push(email);
     }
    }
   }
   await Promise.all(Array.from({length:Math.min(queue.length,3)},worker));
   return {accepted,failed};
  };
  // Another call may have started while the database read was pending.
  const pending=receipts.get(key);
  if(pending){
   if(pending.fingerprint!==fingerprint)throw fault('This email request has changed.',409);
   return pending.promise;
  }
  const promise=deliver();
  receipts.set(key,{promise,fingerprint,expires:Date.now()+15*60*1000});
  return promise;
 };
}
