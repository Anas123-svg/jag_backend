import {createHash} from 'node:crypto';
import {DEFAULT_HELP_DESK_TO,validateHelpDeskRecipient,smtpFailure} from './smtp-settings.mjs';

// The browser never controls the destination, From address, or Reply-To identity.
export const HELP_DESK_RECIPIENT=DEFAULT_HELP_DESK_TO;
const TYPES={'query':'General query','problem':'Report a problem','suggestion':'Feature suggestion'};
const AREAS={'general':'General / other','projects':'Projects & buildings','inspections':'Inspections & photographs','reports':'Reports & PDFs','offline':'Offline / synchronization','account':'Account & access','templates':'Templates','schedule':'Inspection schedule'};
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL=/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/;
const fault=(message,httpStatus=400)=>Object.assign(new Error(message),{httpStatus});
const clean=(value,max,label,{required=false,singleLine=false}={})=>{
 if(typeof value!=='string')throw fault(`Enter a valid ${label}.`);
 const text=value.trim();
 if((required&&!text)||text.length>max||/\0/.test(text)||(singleLine&&/[\r\n\u2028\u2029]/.test(text)))throw fault(`Enter a valid ${label} (up to ${max} characters).`);
 return text;
};
export function validateHelpDeskSubmission(body){
 if(!body||typeof body!=='object'||Array.isArray(body))throw fault('Invalid support request.');
 const {requestId,type,area,subject,description,reference=''}=body;
 if(Object.keys(body).some(key=>!['requestId','type','area','subject','description','reference'].includes(key)))throw fault('Unsupported support request field.');
 if(typeof requestId!=='string'||!UUID.test(requestId))throw fault('Invalid support request reference.');
 if(typeof type!=='string'||!Object.hasOwn(TYPES,type))throw fault('Select a request type.');
 if(typeof area!=='string'||!Object.hasOwn(AREAS,area))throw fault('Select an affected area.');
 return {requestId:requestId.toLowerCase(),type,area,subject:clean(subject,120,'subject',{required:true,singleLine:true}),description:clean(description,5000,'description',{required:true}),reference:clean(reference,200,'record reference',{singleLine:true})};
}
export function buildHelpDeskMessage(actor,submission,receivedAt,recipient=HELP_DESK_RECIPIENT){
 const user=actor.profile?.user;
 const email=typeof user?.email==='string'?user.email.trim():'';
 if(email.length>254||!EMAIL.test(email))throw fault('Your account does not have a valid email address. Contact your administrator.',422);
 const name=String(user.name||'JAG user').replace(/[\r\n\u2028\u2029]/g,' ').slice(0,160);
 const reference=`JAG-${submission.requestId.toUpperCase()}`;
 return {reference,message:{
  to:validateHelpDeskRecipient(recipient),replyTo:{address:email},
  subject:`[JAG Help Desk] ${TYPES[submission.type]} — ${submission.subject}`,
  text:[`Support reference: ${reference}`,`Submitted: ${receivedAt}`,`Type: ${TYPES[submission.type]}`,`Area: ${AREAS[submission.area]}`,`From: ${name} (${email})`,`Account role: ${actor.role||'member'}`,'Workspace: JAG',`Project / inspection reference: ${submission.reference||'Not provided'}`,'',`Subject: ${submission.subject}`,'','Description:',submission.description,'','Reply to this email to contact the person who submitted the request.'].join('\n')
 }};
}
/** Authenticated SMTP submission. Receipts and throttling are per runtime;
 * SMTP is not an exactly-once transport. No automatic email retries are made. */
export function createHelpDeskService({sendMail,recipient=HELP_DESK_RECIPIENT,logger=console,clock=Date.now}={}){
 const receipts=new Map(),attempts=new Map();
 const WINDOW=10*60*1000,RECEIPT_TTL=60*60*1000;
 return async function submit(actor,body){
  if(!actor?.id||!actor.profile?.user)throw fault('Sign in to submit a support request.',401);
  if(actor.pending)throw fault('Change your temporary password before accessing JAG.',403);
  const submission=validateHelpDeskSubmission(body);
  const now=clock(),key=`${actor.id}:${submission.requestId}`;
  const fingerprint=createHash('sha256').update(JSON.stringify(submission)).digest('hex');
  for(const [k,v] of receipts)if(!v.pending&&v.expires<=now)receipts.delete(k);
  for(const [k,v] of attempts)if(v.expires<=now)attempts.delete(k);
  const previous=receipts.get(key);
  if(previous){if(previous.fingerprint!==fingerprint)throw fault('This support reference was already used for different content. Edit the request to generate a new reference.',409);return previous.promise;}
  if(typeof sendMail!=='function')throw fault('Help Desk email is not configured. Your request has not been sent. Contact your administrator.',424);
  let reference,message;
  try{({reference,message}=buildHelpDeskMessage(actor,submission,new Date(now).toISOString(),recipient));}catch(error){
   if(error?.httpStatus)throw error;
   const failure=smtpFailure(error);logger.error?.('JAG Help Desk configuration failed:',failure.kind);
   throw Object.assign(fault(failure.hint,424),{code:failure.kind});
  }
  const rate=attempts.get(actor.id)||{count:0,expires:now+WINDOW};
  if(rate.count>=5)throw fault('Too many support requests. Please try again in 10 minutes.',429);
  if(receipts.size>=5000||(!attempts.has(actor.id)&&attempts.size>=5000))throw fault('Help Desk is busy. Please try again shortly.',429);
  attempts.set(actor.id,{...rate,count:rate.count+1});
  const entry={fingerprint,pending:true,expires:now+RECEIPT_TTL};
  entry.promise=Promise.resolve().then(()=>sendMail(message)).then(()=>{
   entry.pending=false;entry.expires=clock()+RECEIPT_TTL;
   logger.info?.('JAG Help Desk SMTP accepted:',reference);
   return {ok:true,reference,status:'smtp_accepted',message:'The email server accepted your request. Inbox delivery is not yet confirmed.'};
  }).catch(error=>{
   receipts.delete(key);
   const failure=smtpFailure(error);
   logger.error?.('JAG Help Desk email failed:',reference,failure.kind,failure.responseCode||'');
   throw Object.assign(fault(failure.hint,424),{code:failure.kind});
  });
  receipts.set(key,entry);
  return entry.promise;
 };
}
