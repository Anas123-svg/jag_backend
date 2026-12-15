import test from 'node:test';
import assert from 'node:assert/strict';
import {makeLocalSeed,migrateWorkspace,createWorkspaceService} from '../src/api/workspaceService.js';
import {GOSH_ID,TMV_TYPE,tmvTemplates,tmvCells} from '../src/data/tmvPpm.js';

const service=s=>createWorkspaceService({read:async f=>f(s),mutate:async f=>f(s)}).workspaceAPI;
const projectId=GOSH_ID;
const location=t=>({projectId,buildingId:t.buildingId,templateId:t._id});

test('each workbook is assigned once, including through catalog and monthly save/reopen',async()=>{
 const s=makeLocalSeed(),api=service(s);
 const catalog=(await api.templateCatalog('jag')).data.filter(t=>t.type===TMV_TYPE);
 assert.equal(catalog.length,12);
 assert.equal(new Set(catalog.map(t=>t.buildingId)).size,12);
 assert.equal(catalog.reduce((n,t)=>n+t.tmvRowCount,0),4297);
 for(const meta of catalog){
  const t=(await api.getTemplate('jag',meta._id)).data;
  const b=s.buildings.find(b=>b._id===meta.buildingId);
  assert.equal(b.reference,t.tmv.sheet.trim());
  assert.equal(b.name,t.tmv.name);
  assert.equal(meta.name,t.tmv.title);
  assert.equal(meta.description,t.tmv.subtitle);
  assert.equal(meta.tmv.sheet,t.tmv.sheet);
  const i=(await api.createInspection('jag',{...location(t),tmvSnapshot:{rows:[]}})).data;
  assert.deepEqual(i.tmvSnapshot,t.tmv);
  assert.deepEqual(i.tmvValues,{});
  assert.deepEqual(i.tmvMeta,{});
  assert.equal(i.score,null);
  const row=t.tmv.rows[0];
  const values={[row.row]:{8:'0',12:'☐ Yes',18:'Fail',19:'Work',20:'Notes',dates:{18:'2026-12-01'},photos:['https://res.cloudinary.com/test/image/upload/v1/evidence.png']}};
  await api.updateInspection('jag',i._id,{expectedVersion:i.version,tmvValues:values,tmvMeta:{0:'Dec 2026'},status:'in_progress'});
  const saved=(await api.getInspection('jag',i._id)).data;
  assert.deepEqual(saved.tmvValues,values);
  assert.equal(saved.tmvStarted,1);
  assert.equal(tmvCells(t.tmv,row,values)[18],'Fail · 2026-12-01');
 }
});

test('new direct and scheduled GOSH inspections cannot use another building’s rows or the demo',async()=>{
 const s=makeLocalSeed(),api=service(s);
 const t=tmvTemplates[0],args=location(t);
 for(const templateId of [tmvTemplates[1]._id,'jag-tmv-ppm']){
  await assert.rejects(api.createInspection('jag',{...args,templateId}),/template for this building/);
 }
 const appointment=(await api.scheduleCreate('jag',{projectId,buildingId:t.buildingId,title:'Visit',plannedAt:'2026-12-15T10:00:00Z'})).data;
 await assert.rejects(api.startScheduledInspection('jag',appointment._id,tmvTemplates[1]._id),/template for this building/);
 const saved=(await api.startScheduledInspection('jag',appointment._id,t._id)).data;
 assert.equal(saved.tmvSnapshot.name,t.tmv.name);
 assert.equal(saved.buildingId,t.buildingId);
 assert.equal(s.inspections.length,1);
 const fcu=(await api.createInspection('jag',{projectId,buildingId:'gosh-building-15',templateId:'jag-fcu-inspection'})).data;
 assert.equal(fcu.buildingId,'gosh-building-15');
});

test('startup repairs v1, missing templates and manual building IDs without overwriting history',()=>{
 const s=makeLocalSeed();
 s.goshTmvImported=1;
 const t=s.templates.find(t=>t._id==='gosh-tmv-4');
 t.version=1;
 t.name='Long Yard Nursery TMV PPM';
 t.tmv.headers[19]='Short label';
 const manual=s.buildings.find(b=>b._id===t.buildingId);
 manual._id=manual.id='manual-nursery';
 const history={_id:'previous',templateId:t._id,projectId,buildingId:manual._id,tmvSnapshot:structuredClone(t.tmv),tmvValues:{7:{18:'X'}}};
 s.inspections.push(history);
 s.templates=s.templates.filter(t=>t._id!=='gosh-tmv-6');
 s.buildings=s.buildings.filter(b=>b._id!=='gosh-building-6');
 s.buildings.push({_id:'alias',projectId,name:'  mscb '},{_id:'custom',projectId,name:'OBW',photos:['keep']},{_id:'used',projectId,name:'PICB'});
 s.assets.push({_id:'custom-unit',projectId,buildingId:'used'});
 const next=migrateWorkspace(s);
 const updated=next.templates.find(x=>x._id===t._id);
 assert.equal(updated.name,t.tmv.title);
 assert.equal(updated.tmv.headers[19],'Works carried out at location (not on Compass)');
 assert.equal(updated.buildingId,manual._id);
 assert.equal(next.buildings.some(b=>b._id==='gosh-building-4'),false);
 assert.equal(next.buildings.find(b=>b._id==='alias').isArchived,true);
 for(const id of ['used','custom'])assert.ok(!next.buildings.find(b=>b._id===id).isArchived);
 assert.deepEqual(next.assets,s.assets);
 assert.deepEqual(next.inspections,[history]);
 assert.equal(next.templates.filter(t=>t.type===TMV_TYPE).length,12);
 assert.deepEqual(migrateWorkspace(next),next);
});
