import {createReportEmailService} from './report-email.mjs';
import {createServer} from 'node:http';
import {applyCors} from './cors.mjs';
import {gzip} from 'node:zlib';
import {promisify} from 'node:util';
const compress=promisify(gzip);
import {timingSafeEqual,createHash} from 'node:crypto';
import {validateMediaWrite} from './cloudinary.mjs';
import {createHelpDeskService} from './help-desk.mjs';
import {createWorkspaceService} from './api/workspaceService.js';

const MAX_BODY=24*1024*1024;
const rules={
 projectAssets:['w','id'],
 buildings:['w','id'],createBuilding:['w','id','obj'],updateBuilding:['w','id','id','obj'],setBuildingArchived:['w','id','id','bool','id?'],assets:['w','id','id'],saveAsset:['w','id','id','obj','id?'],
 projects:['w'],projectManagers:['w'],createProject:['w','obj'],updateProject:['w','id','obj'],members:['w'],inviteClientTeammate:['w','obj'],updateClientTeammate:['w','id','bool'],deleteClientTeammate:['w','id'],resendInvitation:['w','id'],
 templateCatalog:['w'],assignedTemplates:['w'],getTemplate:['w','id'],updateTemplate:['w','id','obj'],inspectionOverview:['w'],inspections:['w'],getInspection:['w','id'],createInspection:['w','obj'],updateInspection:['w','id','obj'],deleteInspection:['w','id','num?'],
 schedules:['w'],scheduleCreate:['w','obj'],scheduleUpdate:['w','id','obj'],scheduleDelete:['w','id','id?'],startScheduledInspection:['w','id','id?','obj?'],
 localCorrectiveActions:[],localProfile:[],exportLocalData:[],updateLocalSettings:['obj']
};
const fault=(message,httpStatus=400)=>Object.assign(Error(message),{httpStatus});
async function json(res,status,value){
 const data=JSON.stringify(value);const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'};
 const req=res.req;const eligible=status===200&&req?.url?.startsWith('/api/v1/workspace/')&&Buffer.byteLength(data)>4096;
 if(eligible){res.setHeader('Vary',[res.getHeader('Vary'),'Accept-Encoding'].filter(Boolean).join(', '));
 const accepts=(req.headers['accept-encoding']||'').split(',').some(part=>{const [name,...params]=part.trim().split(';');return name.trim().toLowerCase()==='gzip'&&!params.some(p=>/^\s*q\s*=\s*0(?:\.0*)?\s*$/i.test(p));});
 if(accepts){try{const zipped=await compress(data,{level:3});if(zipped.length<Buffer.byteLength(data)){res.writeHead(status,{...headers,'Content-Encoding':'gzip','Content-Length':zipped.length});return res.end(zipped);}}catch{/* Uncompressed response remains valid. */}}
 }
 res.writeHead(status,headers);res.end(data);
}
function equal(a,b){return timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest());}
function checkArgs(name,args){
 const schema=rules[name];if(!Array.isArray(args)||args.length>schema.length)throw fault('Invalid operation arguments.');
 for(const [i,type] of schema.entries()){
  const v=args[i];if(type.endsWith('?')&&(v==null||v===''))continue;
  const t=type.replace('?','');const valid=t==='w'?v==='jag':t==='id'?typeof v==='string'&&v.length>0&&v.length<=200:t==='obj'?v!==null&&typeof v==='object'&&!Array.isArray(v):t==='bool'?typeof v==='boolean':t==='num'?Number.isSafeInteger(v):false;
  if(!valid)throw fault(`Invalid argument ${i+1} for ${name}.`);
 }
}
// Only the public form fields are writable; identity, snapshots and computed values
// are owned by the service, never trusted from an HTTP payload.
const fields={
 createBuilding:[2,'clientRecordId name reference address floors description photos category estateStatus'],updateBuilding:[3,'name reference address floors description photos category estateStatus expectedUpdatedAt'],
 saveAsset:[3,'clientRecordId tag name type category floor room description status notes serialNumber manufacturer model photos expectedUpdatedAt'],
 createProject:[1,'clientRecordId name code type address clientName clients description managerId status startDate endDate imageUrl location city region postalCode country contractor siteContact sitePhone siteEmail website accessInstructions safetyNotes'],updateProject:[2,'name code type address clientName clients description managerId status startDate endDate imageUrl location city region postalCode country contractor siteContact sitePhone siteEmail website accessInstructions safetyNotes expectedUpdatedAt'],
 inviteClientTeammate:[1,'name email role createWithTemporaryPassword'],updateTemplate:[2,'sections reportConfig expectedVersion name description'],
 createInspection:[1,'clientRecordId expectedTemplateVersion templateId projectId buildingId assetId inspectionKind status title assignedTo inspectionDate notes answers'],updateInspection:[2,'expectedVersion title notes inspectionDate answers status tmvValues tmvMeta assignedTo'],
 startScheduledInspection:[3,'clientRecordId expectedTemplateVersion projectId buildingId'],
 scheduleCreate:[1,'clientRecordId title projectId buildingId templateId assignedTo plannedAt status notes'],scheduleUpdate:[2,'title projectId buildingId templateId assignedTo plannedAt status notes expectedUpdatedAt'],
 updateLocalSettings:[0,'clientName contactEmail phone notifications']
};
// Verify deployed API capabilities without a login or a project write.
export const liveStatus={ok:true,features:{
 accountProfile:true,
 ahuPpmFilterLayout:true,
 projectClients:['createProject','updateProject'].every(name=>fields[name][1].split(' ').includes('clients')),
}};
function sanitize(name,args){
 const spec=fields[name];if(!spec)return args;
 const [index,keys]=spec;const input=args[index];if(input==null)return args;const allowed=new Set(keys.split(' '));const output=Object.fromEntries(Object.entries(input).filter(([k])=>allowed.has(k)));
 if(['startScheduledInspection','scheduleCreate','scheduleUpdate'].includes(name)){for(const key of ['projectId','buildingId','templateId','assignedTo'])if(output[key]!=null&&(typeof output[key]!=='string'||output[key].length>200))throw fault(`Invalid ${key}.`);}
 if('clientRecordId' in output&&!/^jag-device-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(output.clientRecordId))throw fault('Invalid device record ID.');
 if('expectedTemplateVersion' in output&&!Number.isSafeInteger(output.expectedTemplateVersion))throw fault('Invalid template version.');
 const status=output.status;if(['createInspection','updateInspection'].includes(name)&&status!=null&&!['draft','in_progress','recorded','completed'].includes(status))throw fault('Unsupported inspection status.');
 if(name==='updateInspection'||name==='updateTemplate'){if(!Number.isSafeInteger(output.expectedVersion))throw fault('Expected record version is required.');}
 if(name==='updateTemplate'&&(!Array.isArray(output.sections)||!output.reportConfig||typeof output.reportConfig!=='object'))throw fault('Template sections and report configuration are required.');
 for(const key of ['answers','tmvValues','tmvMeta'])if(key in output&&(!output[key]||typeof output[key]!=='object'||Array.isArray(output[key])))throw fault(`Invalid ${key}.`);
 if(name==='inviteClientTeammate'&&(!String(output.name||'').trim()||!/^\S+@\S+\.\S+$/.test(String(output.email||''))))throw fault('A name and valid email are required.');
 if(name==='createProject'&&!String(output.name||'').trim())throw fault('Project name is required.');
 return args.map((v,i)=>i===index?output:v);
}
async function body(req,maxBytes=MAX_BODY){
 const sizeMessage=maxBytes===MAX_BODY?'Request exceeds 24 MiB.':'Support request is too large.';
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))throw fault('Content-Type must be application/json.',415);
 const size=Number(req.headers['content-length']);if(size>maxBytes)throw fault(sizeMessage,413);
 let total=0;const parts=[];
 // Vercel's Node helpers can expose an already parsed JSON body. Revalidate
 // through the same JSON parser so prototype keys and size checks still apply.
 if(req.body!==undefined){const raw=Buffer.isBuffer(req.body)?req.body:Buffer.from(typeof req.body==='string'?req.body:JSON.stringify(req.body));total=raw.length;parts.push(raw);}
 else for await(const chunk of req){const raw=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);total+=raw.length;if(total>maxBytes)throw fault(sizeMessage,413);parts.push(raw);}
 if(total>maxBytes)throw fault(sizeMessage,413);
 try{return JSON.parse(Buffer.concat(parts).toString('utf8'),(k,v)=>{if(['__proto__','prototype','constructor'].includes(k))throw Error('Disallowed key');return v;});}catch{throw fault('Invalid JSON payload.');}
}
export function createJagHandler({store,username,password,auth,sendHelpDesk,sendReport,helpDeskTo,logger=console}){
 if(Boolean(username)!==Boolean(password))throw Error('Set both JAG_HTTP_USER and JAG_HTTP_PASSWORD.');
 const expected=username?`Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`:null;
 const submitReport=createReportEmailService({store,sendReport,logger});
 const submitHelpDesk=createHelpDeskService({sendMail:sendHelpDesk,recipient:helpDeskTo,logger});
 const service=createWorkspaceService(store);const legacyOperations={...service.workspaceAPI,localCorrectiveActions:service.localCorrectiveActions,localProfile:service.localProfile,exportLocalData:service.exportLocalData,updateLocalSettings:service.updateLocalSettings};
 return async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');res.setHeader('X-Frame-Options','SAMEORIGIN');
  try{
   if(applyCors(req,res))return;
   const url=new URL(req.url,'http://localhost');const path=url.pathname;const isApi=path==='/api'||path.startsWith('/api/');
   if(!auth&&expected&&!equal(req.headers.authorization||'',expected)){res.setHeader('WWW-Authenticate','Basic realm="JAG workspace", charset="UTF-8"');return json(res,401,{error:'JAG workspace authentication required.'});}
   if(path==='/api/live'&&req.method==='GET')return json(res,200,liveStatus);
   if(path==='/api/health'&&req.method==='GET'){try{await store.ping();return json(res,200,{ok:true,database:'mongodb'});}catch{return json(res,503,{ok:false,error:'MongoDB unavailable.'});}}
   let actor=null;
   if(auth&&path.startsWith('/api/')&&path!='/api/health'){
    if(path==='/api/auth/login'&&req.method==='POST')return json(res,200,await auth.login(await body(req),req.socket?.remoteAddress));
    actor=await auth.authenticate(req.headers.authorization);
    if(path==='/api/auth/me'&&req.method==='GET')return json(res,200,actor.profile);
    if(path==='/api/auth/change-password'&&req.method==='POST')return json(res,200,await auth.changePassword(actor,await body(req)));
    if(path==='/api/auth/logout'&&req.method==='POST')return json(res,200,await auth.logout(actor));
    if(actor.pending)throw fault('Change your temporary password before accessing JAG.',403);
    if(path==='/api/auth/profile'&&req.method==='POST')return json(res,200,await auth.updateProfile(actor,await body(req,4096)));
   }
   if(path==='/api/report-email'){
    if(!actor)throw fault('Sign in to email a report.',401);
    if(req.method!=='POST'){res.setHeader('Allow','POST');return json(res,405,{error:'Use POST.'});}
    return json(res,200,await submitReport(actor,await body(req)));
   }
   if(path==='/api/help-desk'){
    if(!actor)throw fault('Sign in to submit a support request.',401);
    if(req.method!=='POST'){res.setHeader('Allow','POST');return json(res,405,{error:'Use POST.'});}
    return json(res,200,await submitHelpDesk(actor,await body(req,32*1024)));
   }
   const operations=actor?(()=>{const svc=createWorkspaceService(store,{...actor.profile.user,role:actor.role});return {...svc.workspaceAPI,localCorrectiveActions:svc.localCorrectiveActions,localProfile:()=>actor.profile,exportLocalData:svc.exportLocalData,updateLocalSettings:svc.updateLocalSettings,resendInvitation:(w,id)=>auth.invitation(actor,null,id),inviteClientTeammate:(w,data)=>auth.invitation(actor,data),updateClientTeammate:(w,id,active)=>auth.updateMember(actor,id,active),deleteClientTeammate:(w,id)=>auth.updateMember(actor,id,false,true)};})():legacyOperations;
   const match=/^\/api\/v1\/workspace\/([a-zA-Z]+)$/.exec(path);
   if(match){const name=match[1];if(!Object.hasOwn(rules,name)||!Object.hasOwn(operations,name))return json(res,404,{error:'Unknown operation.'});if(req.method!=='POST'){res.setHeader('Allow','POST');return json(res,405,{error:'Use POST.'});}
    if(actor){const adminOnly=['inviteClientTeammate','resendInvitation','updateClientTeammate','deleteClientTeammate','updateTemplate','updateLocalSettings','exportLocalData'];const managerOnly=['createBuilding','updateBuilding','setBuildingArchived','saveAsset','createProject','updateProject','scheduleCreate','scheduleUpdate','scheduleDelete','deleteInspection'];const inspectionWrites=['createInspection','updateInspection','startScheduledInspection'];if((adminOnly.includes(name)&&actor.role!=='admin')||(managerOnly.includes(name)&&!['admin','manager'].includes(actor.role))||(inspectionWrites.includes(name)&&!['admin','manager','inspector'].includes(actor.role)))throw fault('You do not have permission for this action.',403);}
    const payload=await body(req);const args=payload?.args;checkArgs(name,args);
    const clean=sanitize(name,args);if(fields[name])validateMediaWrite(name,clean);
    try{
     const mutationId=payload.mutationId;
     let operation=operations[name];
     if(mutationId!==undefined){
      if(!actor||!['createProject','updateProject','createBuilding','updateBuilding','setBuildingArchived','saveAsset','createInspection','updateInspection','deleteInspection','scheduleCreate','scheduleUpdate','scheduleDelete','startScheduledInspection'].includes(name)||typeof mutationId!=='string'||!(/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(mutationId)))throw fault('Invalid offline mutation.');
      if(!store.withMutationReceipt)throw fault('Offline synchronization requires the updated MongoDB backend.',503);
      const fingerprint=createHash('sha256').update(JSON.stringify([name,clean])).digest('hex');
      const scoped=store.withMutationReceipt({key:`${actor.id||actor.profile.user.id}:${mutationId}`,fingerprint});
      operation=createWorkspaceService(scoped,{...actor.profile.user,role:actor.role}).workspaceAPI[name];
     }
     return json(res,200,await operation(...clean));
    }catch(e){if(e.httpStatus)throw e;if(e.code===11000)throw fault('Device record already exists; review the pending work before retrying.',409);if(/changed\. Reopen|changed\. Reopen before/i.test(e.message))throw fault(e.message,409);if(e.name?.startsWith('Mongo')||e.name==='BSONError'){logger.error('Database operation failed:',e.name,e.code||'');throw fault('Database operation failed. No save was confirmed.',503);}if(e instanceof TypeError||e instanceof RangeError){throw fault('Invalid record data.');}throw fault(e.message||'Operation failed.');}
   }
   return json(res,404,{error:isApi?'API route not found.':'API-only server. Use the separate JAG frontend.'});
  }catch(e){if(!res.headersSent)return json(res,e.httpStatus||500,{error:e.httpStatus?e.message:'Unexpected server error.',...(e.httpStatus===424&&typeof e.code==='string'&&/^SMTP_[A-Z_]+$/.test(e.code)?{code:e.code}:{})});res.end();}
 };
}
export function createJagServer(options){return createServer(createJagHandler(options));}
