import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createJagServer} from '../src/http.mjs';
import {makeLocalSeed,migrateWorkspace} from '../src/api/workspaceService.js';
import {fcuTemplate,fcuReportHtml} from '../src/data/fcuInspection.js';
import {ahuPpmSections,ahuPpmV2Sections} from '../src/data/ahuPpm.js';
import {ahuSectionComment,ahuPhotoSections} from '../src/data/ahuPhotoLayout.js';
function memoryStore(){let state=makeLocalSeed();let queue=Promise.resolve();return {read:async fn=>structuredClone(fn(state)),mutate:fn=>{const run=queue.catch(()=>{}).then(()=>{const draft=structuredClone(state);const result=fn(draft);state=draft;return structuredClone(result);});queue=run;return run;},ping:async()=>({ok:1})};}
async function start(t,options={}){const server=createJagServer({store:memoryStore(),...options});server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}/api`;const rpc=async(name,args,headers={})=>{const r=await fetch(`${base}/v1/workspace/${name}`,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify({args})});return {status:r.status,data:await r.json()};};return {base,rpc};}
test('installed clients receive current AHU sections when reading saved inspections without changing the archive',async t=>{
 const state=makeLocalSeed();
 const template=state.templates.find(t=>t._id==='jag-ahu-ppm');
 const building=state.buildings.find(b=>!b.isArchived);
 const old=structuredClone(ahuPpmV2Sections);
 for(const s of old){
   const signature=s.blocks.findIndex(b=>b.type==='signature');
   s.blocks.splice(signature<0?s.blocks.length:signature,0,ahuSectionComment(s.id));
 }
 const restart=old.find(s=>s.id==='ahu-section-restart');
 const paired=ahuPhotoSections(old.filter(s=>s!==restart));
 paired.splice(-1,0,restart);
 template.sections=old;
 const photo='https://res.cloudinary.com/jag-qa/image/upload/v1/inspection.jpg';
 const answers={'ahu-primary-restart':'82 Pa','ahu-primary-restart-gauge':[photo],
   'ahu-secondary-restart':'62 Pa','ahu-secondary-restart:color':'orange',
   'ahu-section-restart-comments':'Gauge checked','ahu-section-after-comments:question:photos':[photo],
   'ahu-section-assessment-comments':'Signed off'};
 state.inspections=[old,paired,ahuPpmSections].map((sections,i)=>({
   _id:'saved-'+i,templateId:template._id,templateVersion:3,version:7,
   templateReportSnapshot:template.reportConfig,templateSnapshot:sections,answers,
   projectId:building.projectId,buildingId:building._id,status:['completed','in_progress','draft'][i]
 }));
 const original=structuredClone(state);
 const {base,rpc}=await start(t,{store:{read:async fn=>fn(state)}});
 assert.equal((await (await fetch(base+'/live')).json()).features.ahuPpmFilterLayout,true);
 const read=async(name,...args)=>{
   const response=await rpc(name,['jag',...args]);
   assert.equal(response.status,200,name);
   return response.data.data;
 };
 const headings=ahuPpmSections.map(s=>s.title);
 assert.deepEqual((await read('getTemplate',template._id)).sections,ahuPpmSections);
 assert.deepEqual((await read('assignedTemplates')).find(s=>s._id===template._id).sections,ahuPpmSections);
 const list=await read('inspections');
 for(const row of state.inspections){
   const result=await read('getInspection',row._id);
   assert.deepEqual(result,list.find(x=>x._id===row._id));
   assert.deepEqual(result.templateId.sections,ahuPpmSections);
   assert.deepEqual(result.templateSnapshot.map(s=>s.title),headings);
   for(const id of ['ahu-section-prefilters','ahu-section-secondary']){
     assert.deepEqual(result.templateSnapshot.find(s=>s.id===id),ahuPpmSections.find(s=>s.id===id));
   }
   const ids=result.templateSnapshot.at(-1).blocks.map(b=>b.id);
   for(const id of ['ahu-section-restart-comments','ahu-section-after-comments','ahu-section-assessment-comments'])
     assert.equal(ids.filter(key=>key===id).length,1,id);
   assert.deepEqual(result.answers,answers);
   assert.equal(result.version,7);
   assert.equal(result.status,row.status);
 }
 assert.deepEqual(state,original);
});

test('API serves original templates and persists FCU answers with conflict protection',async t=>{
 const {base,rpc}=await start(t);assert.equal((await fetch(`${base}/health`)).status,200);
 const projects=(await rpc('projects',['jag'])).data.data;assert.ok(projects.length);
 const project=projects[0];const b=project.buildings[0];const templates=(await rpc('assignedTemplates',['jag'])).data.data;
 for(const id of [fcuTemplate._id,'jag-ahu-ppm','jag-ahu-checklist','gosh-tmv-1'])assert.ok(templates.some(x=>x._id===id));
 const created=(await rpc('createInspection',['jag',{projectId:project._id,buildingId:b._id,templateId:fcuTemplate._id,status:'draft',_id:'forged',version:999}])).data.data;
 assert.equal(created.version,1);assert.notEqual(created._id,'forged');assert.equal(created.answers['fcu-building'],b.name);
 const answers={...created.answers,'fcu-general-1':'U','fcu-signature':'https://res.cloudinary.com/jag-qa/image/upload/v1/sign.jpg','fcu-defects-1-1':'Replace filter'};
 assert.equal((await rpc('updateInspection',['jag',created._id,{expectedVersion:1,answers:{signature:'data:image/png;base64,AAAA'}}])).status,422);
 const [a,c]=await Promise.all([rpc('updateInspection',['jag',created._id,{expectedVersion:1,answers,status:'completed',templateSnapshot:[]}]),rpc('updateInspection',['jag',created._id,{expectedVersion:1,answers,status:'completed'}])]);
 assert.deepEqual([a.status,c.status].sort(),[200,409]);const reopened=(await rpc('getInspection',['jag',created._id])).data.data;assert.equal(reopened.version,2);assert.equal(reopened.templateSnapshot.length,13);assert.deepEqual(reopened.answers,answers);assert.ok(fcuReportHtml(reopened,value=>String(value??'')).includes('Replace filter'));
 assert.equal((await rpc('updateTemplate',['jag',fcuTemplate._id,{expectedVersion:1,sections:[],reportConfig:{}}])).status,400);
 const bad=await rpc('createInspection',['jag',{projectId:project._id,buildingId:'missing',templateId:fcuTemplate._id}]);assert.equal(bad.status,400);
 const exported=(await rpc('exportLocalData',[])).data;assert.equal(exported.inspections.length,1);
 assert.equal((await rpc('deleteInspection',['jag',created._id,1])).status,409);assert.equal((await rpc('deleteInspection',['jag',created._id,2])).status,200);
});
test('project hierarchy, schedule linking, settings, and team register',async t=>{
 const {rpc}=await start(t);const p=(await rpc('createProject',['jag',{name:'Test site',code:'TEST'}])).data.data;assert.equal(p.name,'Test site');
 const b=(await rpc('createBuilding',['jag',p._id,{name:'Test building',photos:[]}])).data.data;
 const a=(await rpc('saveAsset',['jag',p._id,b._id,{tag:'FCU-001',room:'1'}])).data.data;assert.equal(a.buildingId,b._id);
 const schedule=(await rpc('scheduleCreate',['jag',{title:'FCU visit',projectId:p._id,buildingId:b._id,plannedAt:'2026-12-08T10:00:00Z'}])).data.data;
 const created=(await rpc('startScheduledInspection',['jag',schedule._id,fcuTemplate._id])).data.data;assert.equal(created.status,'in_progress');
 const again=(await rpc('startScheduledInspection',['jag',schedule._id,fcuTemplate._id])).data.data;assert.equal(again._id,created._id);
 assert.equal((await rpc('updateLocalSettings',[{contactEmail:'test@example.com'}])).status,200);assert.equal((await rpc('localProfile',[])).data.workspaces[0].settings.contactEmail,'test@example.com');
 assert.equal((await rpc('inviteClientTeammate',['jag',{name:'Engineer',email:'engineer@test.com'}])).status,200);assert.equal((await rpc('members',['jag'])).data.data.length,2);
});
test('HTTP auth, unrestricted origins, operation allowlist and malformed requests',async t=>{
 const {base,rpc}=await start(t,{username:'jag',password:'long-test-password'});const auth={Authorization:'Basic '+Buffer.from('jag:long-test-password').toString('base64')};
 assert.equal((await rpc('projects',['jag'])).status,401);assert.equal((await rpc('projects',['jag'],auth)).status,200);assert.equal((await rpc('projects',['jag'],{...auth,Origin:'https://untrusted.invalid'})).status,200);
 assert.equal((await rpc('projects',['other'],auth)).status,400);assert.equal((await rpc('constructor',[],auth)).status,404);assert.equal((await rpc('updateInspection',['jag','id',{answers:{}}],auth)).status,400);
 const r=await fetch(`${base}/v1/workspace/projects`,{method:'POST',headers:{...auth,'Content-Type':'application/json'},body:'{"args":["jag"],"__proto__":{}}'});assert.equal(r.status,400);
});
test('standalone API serves no frontend and permits all origins',async t=>{
 const origin='https://jag.example.test';const {base,rpc}=await start(t);
 const root=await fetch(base.replace(/\/api$/,''));assert.equal(root.status,404);assert.match((await root.json()).error,/API-only/);
 const preflight=await fetch(`${base}/v1/workspace/projects`,{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'}});
 assert.equal(preflight.status,204);assert.equal(preflight.headers.get('access-control-allow-origin'),'*');assert.equal(preflight.headers.get('access-control-allow-credentials'),null);
 assert.equal((await rpc('projects',['jag'],{Origin:origin})).status,200);assert.equal((await rpc('projects',['jag'],{Origin:'https://other.example.test'})).status,200);
});

test('all-origin CORS works with bearer requests without cookies, preflight and auth failures',async t=>{
 const {base}=await start(t,{username:'jag',password:'long-test-password'});
 for(const origin of ['http://localhost:3017','https://jag.example.test','https://any-other.example.test','null']){
  const preflight=await fetch(`${base}/v1/workspace/projects`,{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type, authorization'}});
  assert.equal(preflight.status,204);assert.equal(preflight.headers.get('access-control-allow-origin'),'*');assert.equal(preflight.headers.get('access-control-allow-credentials'),null);assert.match(preflight.headers.get('access-control-allow-headers'),/Authorization/i);assert.match(preflight.headers.get('vary'),/Access-Control-Request-Headers/i);
  const denied=await fetch(`${base}/health`,{headers:{Origin:origin}});assert.equal(denied.status,401);assert.equal(denied.headers.get('access-control-allow-origin'),'*');
  const allowed=await fetch(`${base}/health`,{headers:{Origin:origin,Authorization:'Basic '+Buffer.from('jag:long-test-password').toString('base64')}});assert.equal(allowed.status,200);assert.equal(allowed.headers.get('access-control-allow-origin'),'*');
 }
});

test('GOSH project detail, duplicate prevention, archive and restore retain inspection history',async t=>{
 const {rpc}=await start(t);const p=(await rpc('projects',['jag'])).data.data[0];assert.equal(p.buildings.length,18);assert.deepEqual(p.archivedBuildings,[]);
 assert.equal(p.historicalBuildings.length,3);
 assert.ok(p.historicalBuildings.every(b=>b.isArchived));
 const tmv=(await rpc('templateCatalog',['jag'])).data.data.filter(t=>t.type==='TMV_PPM');
 assert.equal(tmv.length,12);
 assert.equal(new Set(tmv.map(t=>t.buildingId)).size,12);
 for(const t of tmv)assert.equal(p.buildings.find(b=>b._id===t.buildingId)?.reference,t.tmv.sheet.trim());
 assert.match(p.address,/WC1N 3JH/);assert.ok(p.sourceUrls.length>=5);
 const updated=await rpc('updateProject',['jag',p._id,{name:p.name,siteContact:'Estates team',contractor:'JAG',city:'London',website:'https://www.gosh.nhs.uk/',expectedUpdatedAt:p.updatedAt}]);assert.equal(updated.status,200);assert.equal(updated.data.data.siteContact,'Estates team');assert.equal(updated.data.data.city,'London');
 assert.equal((await rpc('updateProject',['jag',p._id,{startDate:'2027-02-01',endDate:'2027-01-01'}])).status,400);
 const b=(await rpc('createBuilding',['jag',p._id,{name:'Annex test',reference:'ANNEX',category:'Support',estateStatus:'Verify with JAG',floors:'2'}])).data.data;assert.equal(b.category,'Support');assert.equal((await rpc('createBuilding',['jag',p._id,{name:'annex test'}])).status,400);
 const inspection=(await rpc('createInspection',['jag',{projectId:p._id,buildingId:b._id,templateId:fcuTemplate._id}])).data.data;
 const sched=(await rpc('scheduleCreate',['jag',{projectId:p._id,buildingId:b._id,title:'Visit',plannedAt:'2027-01-01T12:00:00Z'}])).data.data;
 assert.equal((await rpc('setBuildingArchived',['jag',p._id,b._id,true,b.updatedAt])).status,400);assert.equal((await rpc('scheduleDelete',['jag',sched._id])).status,200);
 const archived=await rpc('setBuildingArchived',['jag',p._id,b._id,true,b.updatedAt]);assert.equal(archived.status,200);assert.equal(archived.data.data.isArchived,true);
 assert.deepEqual((await rpc('projects',['jag'])).data.data[0].archivedBuildings.map(item=>item._id),[b._id]);
 assert.equal((await rpc('buildings',['jag',p._id])).data.data.some(x=>x._id===b._id),false);
 assert.equal((await rpc('createInspection',['jag',{projectId:p._id,buildingId:b._id,templateId:fcuTemplate._id}])).status,400);
 assert.equal((await rpc('getInspection',['jag',inspection._id])).data.data.building._id,b._id);
 assert.equal((await rpc('setBuildingArchived',['jag',p._id,b._id,false,archived.data.data.updatedAt])).status,200);
 assert.equal((await rpc('buildings',['jag',p._id])).data.data.some(x=>x._id===b._id),true);
});

test('scheduled template, rescheduling, cancellation and completion lifecycle',async t=>{
 const {rpc}=await start(t);const p=(await rpc('projects',['jag'])).data.data[0], b=p.buildings[0];
 const d={title:'FCU planned maintenance',projectId:p._id,buildingId:b._id,templateId:fcuTemplate._id,plannedAt:'2027-07-01T09:00:00Z',notes:'Bring filters'};
 const a=(await rpc('scheduleCreate',['jag',d])).data.data;assert.equal(a.templateId._id,fcuTemplate._id);assert.equal(a.notes,d.notes);
 const edit=await rpc('scheduleUpdate',['jag',a._id,{plannedAt:'2027-07-02T09:00:00Z',expectedUpdatedAt:a.updatedAt}]);assert.equal(edit.status,200);assert.equal(edit.data.data.plannedAt,'2027-07-02T09:00:00.000Z');
 assert.equal((await rpc('scheduleUpdate',['jag',a._id,{expectedUpdatedAt:'stale',notes:'wrong'}])).status,409);
 assert.equal((await rpc('startScheduledInspection',['jag',a._id,'jag-ahu-ppm'])).status,400);
 const started=(await rpc('startScheduledInspection',['jag',a._id])).data.data;assert.equal(started.status,'in_progress');
 assert.equal((await rpc('scheduleDelete',['jag',a._id])).status,400);
 assert.equal((await rpc('updateInspection',['jag',started._id,{expectedVersion:started.version,status:'completed'}])).status,200);
 const rows=(await rpc('schedules',['jag'])).data.data;assert.equal(rows.find(x=>x._id===a._id).status,'completed');
 const c=(await rpc('scheduleCreate',['jag',d])).data.data;assert.equal((await rpc('scheduleUpdate',['jag',c._id,{status:'cancelled'}])).status,200);assert.equal((await rpc('startScheduledInspection',['jag',c._id])).status,400);
});

test('project-only and unassigned visits choose location and template at start',async t=>{
 const {rpc}=await start(t);const p=(await rpc('projects',['jag'])).data.data[0], b=p.buildings[0];
 const d={title:'Visit without equipment',plannedAt:'2027-07-01T09:00:00Z'};
 const a=(await rpc('scheduleCreate',['jag',d])).data.data;assert.equal(a.projectId,null);assert.equal(a.buildingId,null);assert.equal(a.templateId,null);
 const projectVisit=(await rpc('scheduleCreate',['jag',{...d,projectId:p._id}])).data.data;assert.equal(projectVisit.projectId._id,p._id);assert.equal(projectVisit.buildingId,null);
 const seed=makeLocalSeed();seed.schedules.push({...a,projectId:null},{...projectVisit,projectId:p._id});const migrated=migrateWorkspace(seed);assert.equal(migrated.schedules[0].projectId,null);assert.equal(migrated.schedules[1].buildingId,null);assert.equal(migrated.buildings.length,seed.buildings.length);
 assert.equal((await rpc('startScheduledInspection',['jag',a._id,fcuTemplate._id])).status,400);
 assert.equal((await rpc('startScheduledInspection',['jag',projectVisit._id,fcuTemplate._id,{projectId:'wrong',buildingId:b._id}])).status,400);
 const edited=(await rpc('scheduleUpdate',['jag',projectVisit._id,{projectId:null,buildingId:null,templateId:null}])).data.data;assert.equal(edited.projectId,null);
 const started=await rpc('startScheduledInspection',['jag',a._id,fcuTemplate._id,{projectId:p._id,buildingId:b._id}]);assert.equal(started.status,200);assert.equal(started.data.data.buildingId,b._id);assert.equal(started.data.data.answers['fcu-building'],b.name);
 const rows=(await rpc('schedules',['jag'])).data.data;assert.equal(rows.find(x=>x._id===a._id).projectId._id,p._id);assert.equal(rows.find(x=>x._id===a._id).inspectionId,started.data.data._id);
 const repeat=await rpc('startScheduledInspection',['jag',a._id]);assert.equal(repeat.data.data._id,started.data.data._id);
});

test('project clients are name and email contacts only, with independent partial updates',async t=>{
 const {rpc}=await start(t);
 const existingMembers=(await rpc('members',['jag'])).data.data;
 const clients=[{name:' Lee Park ',email:' LEE@example.test ',role:'admin',phone:'123'},
   {name:'Sam McKay',email:'sam+sites@example.test'}];
 const result=await rpc('createProject',['jag',{name:'QA client list',clientName:'Example Trust',siteContact:'Facilities',clients}]);
 assert.equal(result.status,200);
 const p=result.data.data;
 assert.deepEqual(p.clients,[{name:'Lee Park',email:'lee@example.test'},clients[1]]);
 const update=values=>rpc('updateProject',['jag',p._id,values]);
 const find=async()=> (await rpc('projects',['jag'])).data.data.find(row=>row._id===p._id);
 for(const invalid of [null,'invalid',[null],[{name:'Missing email'}],[{name:' ',email:'r@example.test'}],
  [{name:'Malformed',email:'one,two@example.test'}],
  [{name:'Test',email:'bad@address'}],[...clients,{name:'Duplicate',email:'lee@example.test'}]]){
  assert.equal((await update({clients:invalid})).status,400);
 }
 assert.deepEqual((await find()).clients,p.clients);
 assert.deepEqual((await update({status:'active'})).data.data.clients,p.clients);
 const before=await find();
 const saved=await update({clients:[clients[1]],expectedUpdatedAt:before.updatedAt});
 assert.deepEqual(saved.data.data.clients,[clients[1]]);
 assert.equal(saved.data.data.siteContact,'Facilities');
 assert.equal(saved.data.data.clientName,'Example Trust');
 assert.notEqual((await update({clients:[],expectedUpdatedAt:'old'})).status,200);
 assert.deepEqual((await find()).clients,[clients[1]]);
 assert.equal((await update({clients:[]})).status,200);
 assert.deepEqual((await find()).clients,[]);
 assert.deepEqual((await rpc('members',['jag'])).data.data,existingMembers);
});
