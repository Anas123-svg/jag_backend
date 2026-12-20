import {installGoshAhuRegister} from '../data/goshAhuRegister.js';
import {isMailbox} from '../smtp-settings.mjs';
import {prepareTeamEmail,removeTeamMember} from '../team-members.mjs';
import {ahuAssetDefaults,validateAhuTarget} from '../data/ahuAssets.js';
import {isFcuInspection,fcuCheckCount} from '../data/fcuInspection.js';
import {isAhuChecklist,checklistProgress} from '../data/ahuChecklist.js';
import {isAhuPpm,AHU_PPM_LAYOUT,ahuSectionsForClient} from '../data/ahuPpm.js';
import {buildingsFor,migrateBuildings,requireBuilding} from '../data/buildings.js';
import {GOSH_ID,installGoshBuildings} from '../data/goshBuildings.js';
import {installGoshTmv,TMV_TYPE,templateMatches,tmvStarted} from '../data/tmvPpm.js';
import {installInspectionTypes,inspectionKind} from '../data/inspectionTypes.js';
import {checklistNotice} from '../data/templateWording.js';
import {sampleSections} from '../data/jagDemoSections.js';
import {complianceScore,formBlocks,isComplianceBlock} from '../features/templates/hxcSchema.js';
import {syncCorrectiveActions} from '../features/templates/correctiveActionSync.js';
import {reportTrackerNumbers} from '../features/templates/reportPhotoFilter.js';
const copy=x=>structuredClone(x), now=()=>new Date().toISOString();
const id=()=>globalThis.crypto?.randomUUID?.()||`jag-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const demoPerson={id:'jag-demo-person',_id:'jag-demo-person',name:'JAG engineer',email:'engineer@example.invalid',isActive:true,accountType:'staff'};
const workspace={id:'jag',_id:'jag',slug:'jag',name:'JAG',role:'admin',isActive:true,theme:{primaryColor:'#616667'},settings:{clientName:'JAG Mechanical Building Services Ltd'}};
const template={id:'jag-ppm',_id:'jag-ppm',name:'JAG PPM inspection',description:checklistNotice,type:'HXC_AUDIT',sections:sampleSections,version:1,isActive:true,canEdit:true,allowWorkspaceEdit:true,reportConfig:{title:'JAG PPM INSPECTION',subtitle:'',footerText:'JAG'}};
const stamp=(x)=>({...x,updatedAt:now()});
function calculate(r){if(isFcuInspection(r.templateReportSnapshot))return {...r,score:null,answeredCompliance:0,totalCompliance:0,provisional:r.status!=='completed',effectiveInspectionDate:r.inspectionDate||r.answers?.['fcu-date']||''};if(isAhuChecklist(r.templateReportSnapshot))return {...r,score:null,answeredCompliance:0,totalCompliance:0,provisional:r.status!=='completed',effectiveInspectionDate:r.inspectionDate||r.answers?.['meta:date']||''};if(isAhuPpm(r.templateReportSnapshot))return {...r,score:null,answeredCompliance:0,totalCompliance:0,provisional:r.status!=='completed',effectiveInspectionDate:r.inspectionDate||r.answers?.['ahu-ppm-date']||''};if(r.tmvSnapshot)return {...r,score:null,answeredCompliance:0,totalCompliance:0,tmvStarted:tmvStarted(r.tmvSnapshot,r.tmvValues),provisional:r.status!=='completed',effectiveInspectionDate:r.inspectionDate||''};const sections=r.templateSnapshot||[];const answers=syncCorrectiveActions(sections,r.answers||{});const blocks=sections.flatMap(s=>formBlocks(s.blocks)).filter(isComplianceBlock);return {...r,answers,score:complianceScore(sections,answers),answeredCompliance:blocks.filter(b=>['C','MI','MA','N/A'].includes(answers[b.id])).length,totalCompliance:blocks.length,provisional:r.status!=='completed',effectiveInspectionDate:r.inspectionDate||answers['meta:date']||''};}
// Date/time answers are text only. Allow an old inspection to round-trip
// its original evidence, but do not accept new photos on these fields.
function validateAhuDatePhotos(config,sections,answers,previous={}) {
 if(!isAhuPpm(config)||!answers)return;
 for(const section of sections||[])for(const block of section?.blocks||[]){
  if(!['date','datetime-local','datetime','time'].includes(block?.type))continue;
  const key=block.id+':question:photos';
  const photos=answers[key];
  if(photos?.length&&JSON.stringify(photos)!==JSON.stringify(previous?.[key]))
   throw Object.assign(Error('Photos cannot be attached to AHU date or time fields.'),{httpStatus:422});
 }
}
function newInspection(s,body,person=demoPerson){requireBuilding(s,body.projectId,body.buildingId);if(body.assetId&&!s.assets.some(a=>a._id===body.assetId&&a.projectId===body.projectId&&a.buildingId===body.buildingId))throw Error("Choose an asset in this building.");const t=s.templates.find(t=>t._id===body.templateId);if(!templateMatches(t,body.projectId,body.buildingId))throw new Error('Choose an available inspection template for this building.');if(body.expectedTemplateVersion!=null&&body.expectedTemplateVersion!==t.version)throw Object.assign(Error('The inspection template changed after download. Your offline inspection is retained for review.'),{httpStatus:409});if(body.inspectionKind&&body.inspectionKind!==inspectionKind(t))throw new Error('Choose a template matching the inspection type.');validateAhuDatePhotos(t.reportConfig,t.sections,body.answers);const linkedAsset=s.assets.find(a=>a._id===body.assetId);if(body.inspectionKind)validateAhuTarget(body.inspectionKind,linkedAsset,body.assetId);const ahuDefaults=ahuAssetDefaults(inspectionKind(t),linkedAsset,s.buildings.find(b=>b._id===body.buildingId),s.projects.find(p=>p._id===body.projectId));const uid=body.clientRecordId||id();if(s.inspections.some(row=>row._id===uid))throw Object.assign(Error('Device inspection already exists.'),{httpStatus:409});const {clientRecordId,expectedTemplateVersion,...inspectionBody}=body;return calculate(stamp({_id:uid,id:uid,workspaceId:'jag',templateId:t._id,templateSnapshot:copy(t.sections),templateReportSnapshot:copy(t.reportConfig),templateVersion:t.version,projectId:body.projectId||null,title:body.title||t.name,createdBy:person.id,assignedTo:body.assignedTo||person.id,createdAt:now(),version:1,status:'draft',notes:'',answers:{},...inspectionBody,...(t.type===TMV_TYPE?{tmvSnapshot:copy(t.tmv),tmvValues:{},tmvMeta:{}}:{}),_id:uid,id:uid,workspaceId:'jag',templateId:t._id,templateSnapshot:copy(t.sections),templateReportSnapshot:copy(t.reportConfig),templateVersion:t.version,createdBy:person.id,version:1,...(isAhuChecklist(t.reportConfig)?{answers:{'meta:date':String(body.inspectionDate||'').slice(0,10),...ahuDefaults,...(body.answers||{})}}:{}),...(isAhuPpm(t.reportConfig)?{answers:{...ahuDefaults,...(body.answers||{})}}:{}),...(isFcuInspection(t.reportConfig)?{answers:{'fcu-building':s.buildings.find(b=>b._id===body.buildingId)?.name||'','fcu-location':[s.assets.find(a=>a._id===body.assetId)?.floor,s.assets.find(a=>a._id===body.assetId)?.room].filter(Boolean).join(' / '),'fcu-asset':s.assets.find(a=>a._id===body.assetId)?.tag||'','fcu-date':String(body.inspectionDate||'').slice(0,10),...(body.answers||{})}}:{}),inspectionKind:inspectionKind(t)||null}));}
export function makeLocalSeed(){
 const s={workspace:copy(workspace),members:[{_id:'membership-1',userId:demoPerson,role:'admin',isActive:true}],projects:[{_id:GOSH_ID,id:GOSH_ID,workspaceId:'jag',name:'Great Ormond Street Hospital',code:'GOSH',description:'Hospital building maintenance project.',type:'Maintenance',address:'London',clientName:'Great Ormond Street Hospital',managerId:demoPerson.id,status:'active',updatedAt:now()}],buildings:[],assets:[],templates:[copy(template)],inspections:[],schedules:[]};
 return installGoshAhuRegister(installInspectionTypes(installGoshTmv(s)));
}
export const initialLocalProfile=()=>copy({user:demoPerson,workspaces:[workspace],defaultWorkspaceSlug:'jag'});
export function migrateWorkspace(saved){
 if(!saved || !['projects','inspections','templates','members','schedules'].every(k=>Array.isArray(saved[k]))) throw Error('Invalid JAG workspace backup.');
 const state=installGoshAhuRegister(installInspectionTypes(installGoshTmv(migrateBuildings(installGoshBuildings({...copy(saved),workspace:{...workspace,settings:{...workspace.settings,...saved.workspace?.settings}}})))));
 for(const row of state.schedules){const linked=state.inspections.find(i=>i._id===row.inspectionId);if(linked)row.status=scheduleState(linked.status,true);else {row.inspectionId=null;row.status=scheduleState(row.status,false);}}return state;
}
const wrap=data=>({data});
const find=(arr,key)=>{const row=arr.find(x=>x._id===String(key));if(!row)throw new Error('This record is no longer available.');return row;};
const who=(s,key)=>s.members.find(m=>m.userId._id===key)?.userId||null;
const pastAssignee=r=>r.assignedTo && r.assigneeSnapshot?._id===r.assignedTo ? r.assigneeSnapshot : null;
function project(s,p){
 const archived=s.buildings.filter(b=>b.projectId===p._id&&b.isArchived);
 // Cleared locations still identify historic inspections and AHU assets.
 const historicalBuildings=archived.filter(b=>b.registerCleared).map(({_id,name,projectId})=>({_id,name,projectId,isArchived:true}));
 return {...p,buildings:buildingsFor(s,p._id),archivedBuildings:archived.filter(b=>!b.registerCleared),historicalBuildings,managerId:who(s,p.managerId)||p.managerId};
}
// Leave the project address book out of inspection and visit records.
function projectReference(s,key){
 const project=s.projects.find(p=>p._id===key);
 if(!project)return null;
 const {clients,...reference}=project;
 return reference;
}
function clientTemplate(template){
 if(!isAhuPpm(template?.reportConfig))return template;
 const sections=ahuSectionsForClient(template.sections);
 return sections===template.sections?template:{...template,sections};
}
function inspection(s,r){
 // Only project the response. Never write the display layout over an audit snapshot.
 const templateSnapshot=isAhuPpm(r.templateReportSnapshot)
   ?ahuSectionsForClient(r.templateSnapshot,r.answers):r.templateSnapshot;
 const template=clientTemplate(s.templates.find(t=>t._id===r.templateId));
 return {...r,templateSnapshot,building:s.buildings.find(b=>b._id===r.buildingId)||null,
  asset:s.assets.find(a=>a._id===r.assetId)||null,templateId:template||{name:r.title,sections:templateSnapshot},
  projectId:projectReference(s,r.projectId),assignedTo:who(s,r.assignedTo)||pastAssignee(r)};
}
const schedule=(s,r)=>({...r,building:s.buildings.find(b=>b._id===r.buildingId)||null,projectId:projectReference(s,r.projectId),templateId:s.templates.find(t=>t._id===r.templateId)?(({_id,name,type,inspectionKind})=>({_id,name,type,inspectionKind}))(s.templates.find(t=>t._id===r.templateId)):null,assignedTo:who(s,r.assignedTo),inspectionId:r.inspectionId||null});
const londonDay=value=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
const scheduleState=(status,linked)=>linked?(status==='completed'||status==='recorded'?'completed':'in_progress'):status==='cancelled'||status==='canceled'?'cancelled':status==='completed'?'completed':'planned';
function scheduleFields(s,d,old={}){
 const row={...old,...d};const title=typeof row.title==='string'?row.title.trim():'';
 if(!title||title.length>200)throw Error('Enter an inspection title (1–200 characters).');
 if(row.projectId){const project=find(s.projects,row.projectId);if(['archived','completed'].includes(project.status))throw Error('Choose an open project.');}
 if(row.buildingId)requireBuilding(s,row.projectId,row.buildingId);
 if(typeof row.plannedAt!=='string'||!/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(row.plannedAt)||!Number.isFinite(Date.parse(row.plannedAt)))throw Error('Choose a valid inspection date and time.');
 if(row.templateId&&!templateMatches(s.templates.find(t=>t._id===row.templateId),row.projectId,row.buildingId))throw Error('Choose an available inspection template.');
 if(row.assignedTo&&!s.members.some(m=>m.userId._id===row.assignedTo&&m.isActive&&m.userId.isActive!==false&&!m.removedAt&&['admin','manager','inspector','engineer'].includes(m.role)))throw Error('Choose an active engineer or manager.');
 if(!['planned','scheduled','cancelled'].includes(row.status))throw Error('Unsupported schedule status.');
 if(row.notes!=null&&(typeof row.notes!=='string'||row.notes.length>5000))throw Error('Planning notes must be at most 5000 characters.');
 return {title,projectId:row.projectId||null,buildingId:row.buildingId||null,plannedAt:new Date(row.plannedAt).toISOString(),templateId:row.templateId||null,assignedTo:row.assignedTo||null,status:scheduleState(row.status,false),notes:row.notes||''};
}
function syncSchedule(row,inspection){row.status=scheduleState(inspection.status,true);row.updatedAt=now();}

function patch(arr,key,data){const row=find(arr,key);const {expectedVersion,expectedUpdatedAt,_id,id,workspaceId,createdAt,createdBy,version,...values}=data;if(expectedVersion!=null&&row.version!==expectedVersion)throw new Error('This record changed. Reopen it before saving.');if(expectedUpdatedAt!=null&&row.updatedAt!==expectedUpdatedAt)throw new Error('This record changed. Reopen it before saving.');Object.assign(row,stamp(values));if(row.version!=null)row.version++;return row;}
function add(arr,data){const {clientRecordId,...values}=data;const uid=clientRecordId||id();if(arr.some(row=>row._id===uid))throw Object.assign(Error('Device record already exists.'),{httpStatus:409});const row=stamp({...values,_id:uid,id:uid,workspaceId:'jag'});arr.push(row);return row;}
function remove(arr,key){const row=find(arr,key);arr.splice(arr.indexOf(row),1);return row;}

const scope=(...names)=>Object.fromEntries(names.map(name=>[name,{}]));
const one=id=>({filter:{_id:id}});
const linkedSchedule=key=>({filter:s=>({_id:s.schedules[0]?.[key]||''})});
const byProject=p=>({filter:{'value.projectId':p}});
const linked=(key,field='_id')=>({filter:s=>({[field]:s.inspections[0]?.[key]||{$in:[]}})});
const inspectionScope=(k,extraAssignee)=>({inspections:one(k),buildings:linked('buildingId'),assets:linked('assetId'),templates:linked('templateId'),projects:linked('projectId'),members:{filter:s=>({'value.userId._id':{$in:[s.inspections[0]?.assignedTo,extraAssignee].filter(Boolean)}})}});
function catalogTemplate(t){
 const {sections,reportConfig,tmv,...metadata}=t;
 return {...metadata,sectionCount:sections?.length||0,checkCount:isFcuInspection(reportConfig)?fcuCheckCount(sections||[]):isAhuChecklist(reportConfig)?checklistProgress(sections||[]).total:null,tmvRowCount:tmv?.rows?.length||0,...(tmv?{tmv:{name:tmv.name,sheet:tmv.sheet}}:{})};
}
// No full template snapshots, photos, signatures or TMV cell data in the register.
const overviewFields=['_id','id','projectId','buildingId','assetId','templateId','title','inspectionKind','assignedTo','assigneeSnapshot','createdBy','createdAt','updatedAt','inspectionDate','effectiveInspectionDate','status','state','score','provisional','answeredCompliance','totalCompliance','scoredSections','notes','version','offlinePending'];
const actionKey=/^action:\d+:(finding|priority|responsible|target|closeout|verified|review|sourceId)$/;
const dateKeys=['meta:date','meta:assessmentDate','ahu-ppm-date','fcu-date'];
const summaryProjection={position:1,...Object.fromEntries(overviewFields.map(k=>['value.'+k,1])),
 'value.isTmv':{$ne:[{$ifNull:['$value.tmvSnapshot',null]},null]},
 'value.supportsAhuCustomReport':{$eq:[{$ifNull:['$value.templateReportSnapshot.layout','']},AHU_PPM_LAYOUT]},
 'value.answers':{$arrayToObject:{$filter:{input:{$objectToArray:{$ifNull:['$value.answers',{}]}},as:'entry',cond:{$or:[{$regexMatch:{input:'$$entry.k',regex:actionKey.source}},{$in:['$$entry.k',dateKeys]}]}}}}};
const fields=(...keys)=>({projection:{position:1,...Object.fromEntries(keys.map(k=>['value.'+k,1]))}});
const slimRelated={buildings:fields('_id','name'),assets:fields('_id','tag'),templates:fields('_id','id','name','type','inspectionKind'),projects:fields('_id','id','name'),members:{}};
const indexRows=rows=>new Map(rows.map(r=>[r._id,r]));
function overviewRecords(s){
 const buildings=indexRows(s.buildings),assets=indexRows(s.assets),templates=indexRows(s.templates),projects=indexRows(s.projects),members=new Map(s.members.map(m=>[m.userId._id,m.userId]));
 return s.inspections.map(r=>{
  const answers=Object.fromEntries(Object.entries(r.answers||{}).filter(([k])=>actionKey.test(k)||dateKeys.includes(k)));
  const summary=Object.fromEntries(overviewFields.filter(k=>k in r).map(k=>[k,r[k]]));
  const t=templates.get(r.templateId),b=buildings.get(r.buildingId),a=assets.get(r.assetId),p=projects.get(r.projectId);
  return {...summary,isTmv:Boolean(r.isTmv||r.tmvSnapshot),supportsAhuCustomReport:typeof r.supportsAhuCustomReport==='boolean'?r.supportsAhuCustomReport:isAhuPpm(r.templateReportSnapshot),answers,building:b?{name:b.name}:null,asset:a?{tag:a.tag}:null,templateId:t?{_id:t._id,id:t.id,name:t.name,inspectionKind:t.inspectionKind,type:t.type}:{name:r.title},projectId:p?{_id:p._id,name:p.name}:null,assignedTo:members.get(r.assignedTo)||pastAssignee(r)};
 });
}
function correctiveActions(s){return s.inspections.flatMap(r=>reportTrackerNumbers(r.answers).map(n=>{const a=r.answers,k=`action:${n}:`;return {id:`${r._id}-action-${n}`,inspectionId:r._id,workspaceId:'jag',projectId:r.projectId,buildingId:r.buildingId,title:a[k+'finding']||'Corrective action',finding:a[k+'finding']||'',priority:a[k+'priority']||'Medium',assigned:a[k+'responsible']||'',due:a[k+'target']||'',status:a[k+'closeout']?'Closed':'Open',evidence:a[k+'verified']||'',source:'local'};}));}
export function createWorkspaceService({read,mutate},person=demoPerson){
function buildingFields(s,p,d,k){
 const name=String(d.name||'').trim(),reference=String(d.reference||'').trim();
 if(!name)throw Error('Building name is required.');
 const norm=x=>String(x||'').trim().toLowerCase();
 if(s.buildings.some(b=>b.projectId===p&&b._id!==k&&(norm(b.name)===norm(name)||(reference&&norm(b.reference)===norm(reference)))))throw Error('A building with this name or reference already exists in this project.');
 if(d.floors!==undefined&&d.floors!==''&&(!Number.isSafeInteger(Number(d.floors))||Number(d.floors)<0))throw Error('Floors must be a non-negative whole number.');
 return {...d,name,reference};
}
function projectClients(clients){
 if(!Array.isArray(clients))throw Error('Provide a list of project clients.');
 const seen=new Set();
 return clients.map(client=>{
  const name=typeof client?.name==='string'?client.name.trim():'';
  const email=typeof client?.email==='string'?client.email.trim().toLowerCase():'';
  if(!name)throw Error('Enter the client’s name.');
  if(!isMailbox(email))throw Error('Enter a valid email address.');
  if(seen.has(email))throw Error('This email is already on the project.');
  seen.add(email);
  // A client is a project contact only. Never persist membership or invitation fields.
  return {name,email};
 });
}
function projectFields(s,d,k){
 const existing=k?find(s.projects,k):{};const values={...d};
 if('clients' in d)values.clients=projectClients(d.clients);
 if('name' in d||!k){values.name=String(d.name||'').trim();if(!values.name)throw Error('Project name is required.');}
 if('code' in d){values.code=String(d.code||'').trim();if(values.code&&s.projects.some(p=>p._id!==k&&String(p.code||'').trim().toLowerCase()===values.code.toLowerCase()))throw Error('Project reference already exists.');}
 if('status' in d&&!['planning','active','on_hold','completed','archived'].includes(d.status))throw Error('Invalid project status.');
 const start=d.startDate??existing.startDate,end=d.endDate??existing.endDate;
 if(start&&end&&end<start)throw Error('End date cannot be before the start date.');
 if('location' in d&&d.location!==null&&(!Number.isFinite(d.location?.lat)||!Number.isFinite(d.location?.lng)||Math.abs(d.location.lat)>90||Math.abs(d.location.lng)>180))throw Error('Invalid project coordinates.');
 if(d.managerId&&d.managerId!==existing.managerId&&!s.members.some(m=>m.isActive&&['admin','manager'].includes(m.role)&&m.userId._id===d.managerId))throw Error('Choose an active administrator or manager.');
 return values;
}
const workspaceAPI={
 // One project read for the unit directory. Include empty buildings so the
 // client can distinguish an empty register from a missing building.
 projectAssets:(w,p)=>read(s=>{
  find(s.projects,p);
  const buildingIds=s.buildings.filter(b=>b.projectId===p).map(b=>b._id);
  const allowed=new Set(buildingIds);
  return {buildingIds,data:s.assets.filter(a=>a.projectId===p&&allowed.has(a.buildingId))};
 },{projects:{...one(p),...fields('_id')},buildings:{...byProject(p),...fields('_id','projectId')},assets:byProject(p)}),
 buildings:(w,p)=>read(s=>wrap(buildingsFor(s,p)),{buildings:byProject(p)}),
 createBuilding:(w,p,d)=>mutate(s=>{find(s.projects,p);if(!String(d.name||'').trim())throw Error('Building name is required.');return wrap(add(s.buildings,{...buildingFields(s,p,d),projectId:p,photos:d.photos||[],isArchived:false}));},scope('projects','buildings')),
 updateBuilding:(w,p,k,d)=>mutate(s=>{requireBuilding(s,p,k);if(!String(d.name||'').trim())throw Error('Building name is required.');const {_id,id,projectId,...values}=d;return wrap(patch(s.buildings,k,buildingFields(s,p,values,k)));},scope('projects','buildings')),
 setBuildingArchived:(w,p,k,archived,expectedUpdatedAt)=>mutate(s=>{find(s.projects,p);const b=find(s.buildings,k);if(b.projectId!==p)throw Error('Building does not belong to this project.');if(archived&&s.schedules.some(r=>r.projectId===p&&r.buildingId===k&&!r.inspectionId&&!['completed','cancelled','canceled'].includes(r.status)))throw Error('Reschedule or remove outstanding planned inspections before removing this building.');return wrap(patch(s.buildings,k,{isArchived:archived,registerCleared:false,expectedUpdatedAt}));},scope('projects','buildings','schedules')),
 assets:(w,p,b)=>read(s=>{find(s.projects,p);if(!s.buildings.some(x=>x._id===b&&x.projectId===p))throw Error('Choose a building belonging to this project.');return wrap(s.assets.filter(a=>a.projectId===p&&a.buildingId===b));},{projects:one(p),buildings:one(b),assets:{filter:{'value.projectId':p,'value.buildingId':b}}}),
 saveAsset:(w,p,b,d,k)=>mutate(s=>{requireBuilding(s,p,b);if(!String(d.tag||'').trim())throw Error('Asset reference is required.');if(k){const a=find(s.assets,k);if(a.projectId!==p||a.buildingId!==b)throw Error('Invalid asset.');}return wrap(k?patch(s.assets,k,{...d,projectId:p,buildingId:b}):add(s.assets,{...d,projectId:p,buildingId:b}));},scope('projects','buildings','assets')),
 projects:()=>read(s=>wrap(s.projects.map(p=>project(s,p))),scope('projects','buildings','members')),projectManagers:()=>read(s=>wrap(s.members.filter(m=>m.isActive&&['admin','manager'].includes(m.role)).map(m=>({...m.userId,role:m.role}))),scope('members')),
 createProject:(w,d)=>mutate(s=>wrap(project(s,add(s.projects,projectFields(s,d)))),scope('projects','buildings','members')),updateProject:(w,k,d)=>mutate(s=>wrap(project(s,patch(s.projects,k,projectFields(s,d,k)))),scope('projects','buildings','members')),
 members:()=>read(s=>wrap(s.members.filter(m=>!m.removedAt).map(m=>({...m,invitationStatus:m.invitationStatus||((s.authAccounts||[]).some(a=>a.userId===m.userId._id)?'activated':'not_invited')}))),scope('members')),
 inviteClientTeammate:(w,d)=>mutate(s=>{
  prepareTeamEmail(s,d.email);
  const uid=id();
  s.members.push({_id:id(),role:'client_member',teamOwnerId:person.id,isActive:true,userId:{_id:uid,id:uid,name:d.name,email:d.email,isActive:true,accountType:'client'}});
  return {name:d.name,email:d.email};
 }),
 updateClientTeammate:(w,k,active)=>mutate(s=>{
  const m=s.members.find(m=>m.userId._id===k&&!m.removedAt);
  if(!m)throw new Error('Member not found.');
  m.isActive=active;
  return wrap(m);
 }),
 deleteClientTeammate:(w,k)=>mutate(s=>{
  removeTeamMember(s,s.members.find(m=>m.userId._id===k));
  return wrap(null);
 }),
 templateCatalog:()=>read(s=>wrap(s.templates.map(catalogTemplate)),scope('templates')),
 assignedTemplates:()=>read(s=>wrap(s.templates.map(clientTemplate)),scope('templates')),getTemplate:(w,k)=>read(s=>wrap(clientTemplate(find(s.templates,k))),{templates:one(k)}),updateTemplate:(w,k,d)=>mutate(s=>{const t=find(s.templates,k);if(!t.canEdit)throw Error('This template is read-only.');return wrap(patch(s.templates,k,d));},{templates:one(k)}),
 inspectionOverview:()=>read(s=>({data:overviewRecords(s),actions:correctiveActions(s)}),{...slimRelated,inspections:{aggregate:summaryProjection}}),
 inspections:()=>read(s=>wrap(s.inspections.map(r=>inspection(s,r))),scope('inspections','buildings','assets','templates','projects','members')),getInspection:(w,k)=>read(s=>wrap(inspection(s,find(s.inspections,k))),inspectionScope(k)),createInspection:(w,d)=>mutate(s=>{const r=newInspection(s,d,person);s.inspections.push(r);return wrap(inspection(s,r));},{inspections:{appendOnly:true},projects:one(d.projectId),buildings:one(d.buildingId),assets:one(d.assetId||''),templates:one(d.templateId),members:{filter:{'value.userId._id':d.assignedTo||person.id}}}),updateInspection:(w,k,d)=>mutate(s=>{const existing=find(s.inspections,k);validateAhuDatePhotos(existing.templateReportSnapshot,existing.templateSnapshot,d.answers,existing.answers);const {projectId,buildingId,assetId,templateId,templateSnapshot,templateReportSnapshot,templateVersion,tmvSnapshot,inspectionKind,...changes}=d;const r=patch(s.inspections,k,changes);Object.assign(r,calculate(r));for(const a of s.schedules)syncSchedule(a,r);return wrap(inspection(s,r));},{...inspectionScope(k,d.assignedTo),schedules:{filter:{'value.inspectionId':k}}}),deleteInspection:(w,k,v)=>mutate(s=>{const r=find(s.inspections,k);if(v!=null&&r.version!==v)throw new Error('This inspection changed. Reopen before deleting.');remove(s.inspections,k);for(const a of s.schedules)if(a.inspectionId===k){a.inspectionId=null;a.status='planned';a.updatedAt=now();}return wrap(null);},{inspections:{...one(k),allowDelete:true},schedules:{filter:{'value.inspectionId':k}}}),
 schedules:()=>read(s=>wrap(s.schedules.map(r=>schedule(s,r)).sort((a,b)=>String(a.plannedAt).localeCompare(String(b.plannedAt)))),{schedules:{},buildings:fields('_id','name'),projects:fields('_id','name'),templates:fields('_id','name','type','inspectionKind'),members:{}}),
 scheduleCreate:(w,d)=>mutate(s=>wrap(schedule(s,add(s.schedules,{...scheduleFields(s,{status:'planned',...d}),clientRecordId:d.clientRecordId,createdAt:now(),createdBy:person.id}))),{projects:one(d.projectId||''),buildings:one(d.buildingId||''),templates:one(d.templateId||''),members:{filter:{'value.userId._id':d.assignedTo||''}},schedules:{appendOnly:true}}),
 scheduleUpdate:(w,k,d)=>mutate(s=>{const a=find(s.schedules,k);if(a.inspectionId)throw Error('A started inspection cannot be rescheduled.');if(a.status==='completed')throw Error('Completed appointments cannot be edited.');return wrap(schedule(s,patch(s.schedules,k,{...scheduleFields(s,d,a),expectedUpdatedAt:d.expectedUpdatedAt})));},{schedules:one(k),projects:{filter:s=>({_id:('projectId'in d?d.projectId:s.schedules[0]?.projectId)||''})},buildings:{filter:s=>({_id:('buildingId'in d?d.buildingId:s.schedules[0]?.buildingId)||''})},templates:{filter:s=>({_id:('templateId'in d?d.templateId:s.schedules[0]?.templateId)||''})},members:{filter:s=>({'value.userId._id':('assignedTo'in d?d.assignedTo:s.schedules[0]?.assignedTo)||''})}}),
 scheduleDelete:(w,k,updatedAt)=>mutate(s=>{const row=find(s.schedules,k);if(row.inspectionId||row.status==='completed')throw Error('An appointment with a completed or linked inspection cannot be deleted.');if(updatedAt&&row.updatedAt!==updatedAt)throw Error('This record changed. Reopen it before saving.');return wrap(remove(s.schedules,k));},{schedules:{...one(k),allowDelete:true}}),
 startScheduledInspection:(w,k,t,location={})=>mutate(s=>{const a=find(s.schedules,k);if(person.role==='inspector'&&a.assignedTo&&a.assignedTo!==person.id)throw Object.assign(Error('This inspection is assigned to another engineer.'),{httpStatus:403});if(a.status==='cancelled'||a.status==='canceled')throw Error('Cancelled appointments cannot be started.');if(a.inspectionId){if(location?.clientRecordId&&a.inspectionId!==location.clientRecordId)throw Object.assign(Error('This appointment already has a different inspection. Your device copy is retained.'),{httpStatus:409});return wrap(inspection(s,find(s.inspections,a.inspectionId)));}if(a.status==='completed')throw Error('This appointment is already completed.');if(a.templateId&&t&&a.templateId!==t)throw Error('Use the template selected for this appointment.');if(a.projectId&&location?.projectId&&a.projectId!==location?.projectId)throw Error('Use the project selected for this appointment.');if(a.buildingId&&location?.buildingId&&a.buildingId!==location?.buildingId)throw Error('Use the building selected for this appointment.');const projectId=a.projectId||location?.projectId,buildingId=a.buildingId||location?.buildingId;const p=find(s.projects,projectId);if(['archived','completed'].includes(p.status))throw Error('Choose an open project.');const r=newInspection(s,{clientRecordId:location?.clientRecordId,expectedTemplateVersion:location?.expectedTemplateVersion,templateId:a.templateId||t,projectId,buildingId,assignedTo:a.assignedTo||person.id,title:a.title,inspectionDate:londonDay(a.plannedAt),notes:a.notes||'',status:'in_progress'},person);s.inspections.push(r);a.inspectionId=r._id;a.projectId=r.projectId;a.buildingId=r.buildingId;a.templateId=r.templateId;a.assignedTo=r.assignedTo;syncSchedule(a,r);return wrap(inspection(s,r));},{schedules:one(k),projects:{filter:s=>({_id:s.schedules[0]?.projectId||location?.projectId||''})},buildings:{filter:s=>({_id:s.schedules[0]?.buildingId||location?.buildingId||''})},templates:{filter:s=>({_id:s.schedules[0]?.templateId||t||''})},assets:{filter:{_id:''}},members:{filter:s=>({'value.userId._id':s.schedules[0]?.assignedTo||person.id})},inspections:{filter:s=>({_id:s.schedules[0]?.inspectionId||''}),allowInsert:true}})

};
const localCorrectiveActions=()=>read(correctiveActions,{inspections:{aggregate:summaryProjection}});
const localProfile=()=>read(s=>({user:person,workspaces:[s.workspace],defaultWorkspaceSlug:'jag'}),{});
const exportLocalData=()=>read(s=>{const {authAccounts,...publicState}=s;return publicState;});
const updateLocalSettings=values=>mutate(s=>{s.workspace={...s.workspace,settings:{...s.workspace.settings,...values}};return s.workspace;},{});

return {workspaceAPI,localCorrectiveActions,localProfile,exportLocalData,updateLocalSettings};
}
