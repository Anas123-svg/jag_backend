import test from 'node:test';
import assert from 'node:assert/strict';
import { validateMediaWrite } from '../src/cloudinary.mjs';
import { makeLocalSeed,createWorkspaceService } from '../src/api/workspaceService.js';
const key='ahu-lighting:question:photos';
const photo=n=>`https://res.cloudinary.com/demo/image/upload/v1/p${n}.jpg`;

test('question photo arrays accept valid Cloudinary URLs and empty arrays',()=>{
 for(const operation of ['createInspection','updateInspection'])for(const value of [[],[photo(1)],Array.from({length:10},(_,i)=>photo(i))]){
  assert.doesNotThrow(()=>validateMediaWrite(operation,['jag','inspection',{answers:{[key]:value,'ahu-lighting':'Yes'}}]));
 }
});

test('AHU date fields reject new photos but keep earlier evidence and question colours on edit',async()=>{
 const state=makeLocalSeed();
 const {workspaceAPI}=createWorkspaceService({read:async fn=>fn(state),mutate:async fn=>fn(state)});
 const building=state.buildings.find(b=>!b.isArchived);
 const details={projectId:building.projectId,buildingId:building._id,templateId:'jag-ahu-ppm'};
 const saved=(await workspaceAPI.createInspection('jag',details)).data;
 for(const id of ['ahu-ppm-date','ahu-start','ahu-completion']){
  const answers={[id+':question:photos']:[photo(1)]};
  await assert.rejects(async()=>workspaceAPI.createInspection('jag',{...details,answers}),{httpStatus:422});
  await assert.rejects(async()=>workspaceAPI.updateInspection('jag',saved._id,{answers,expectedVersion:saved.version}),{httpStatus:422});
 }
 const old=state.inspections.find(row=>row._id===saved._id);
 old.answers['ahu-start:question:photos']=[photo(2)];
 const answers={...old.answers,'ahu-lighting':'Yes','ahu-lighting:color':'orange','ahu-secure':'No','ahu-secure:color':'red','ahu-start':'2026-12-15T13:00'};
 await workspaceAPI.updateInspection('jag',saved._id,{answers,expectedVersion:saved.version});
 assert.deepEqual((await workspaceAPI.getInspection('jag',saved._id)).data.answers,answers);
});
test('invalid, oversized and embedded question photo payloads are rejected',()=>{
 for(const value of [photo(1),null,{},[42],['https://example.com/image.jpg'],['javascript:alert(1)'],['data:image/png;base64,YWJj'],Array.from({length:11},(_,i)=>photo(i))]){
  assert.throws(()=>validateMediaWrite('updateInspection',['jag','inspection',{answers:{[key]:value}}]),e=>e.httpStatus===422);
 }
 // This new validation does not modify existing dedicated photo conventions.
 assert.doesNotThrow(()=>validateMediaWrite('updateInspection',['jag','inspection',{answers:{'ahu-location':[photo(2)],'ahu-lighting':'Yes'}}]));
});
test('saved inspection can reopen with all question images and the original answer; overview identifies AHU without transmitting evidence',async()=>{
 const state=makeLocalSeed();
 const store={read:async fn=>fn(state),mutate:async fn=>fn(state)};
 const {workspaceAPI}=createWorkspaceService(store);
 const building=state.buildings.find(b=>!b.isArchived);assert.ok(building);
 const created=(await workspaceAPI.createInspection('jag',{projectId:building.projectId,buildingId:building._id,templateId:'jag-ahu-ppm',title:'AHU question evidence'})).data;
 const answers={...created.answers,'ahu-lighting':'Yes',[key]:[photo(1),photo(2)],'ahu-location':[photo(3)]};
 const update={expectedVersion:created.version,answers,status:'completed'};
 validateMediaWrite('updateInspection',['jag',created._id,update]);
 const saved=(await workspaceAPI.updateInspection('jag',created._id,update)).data;
 const reopened=(await workspaceAPI.getInspection('jag',created._id)).data;
 assert.deepEqual(reopened.answers,answers);assert.equal(reopened.version,created.version+1);
 assert.deepEqual(reopened.templateSnapshot,created.templateSnapshot);
 assert.equal(saved.score,null);
 const overview=(await workspaceAPI.inspectionOverview()).data.find(r=>r._id===created._id);
 assert.equal(overview.supportsAhuCustomReport,true);assert.equal(overview.answers[key],undefined);assert.equal(overview.templateSnapshot,undefined);
 const checklist=(await workspaceAPI.createInspection('jag',{projectId:building.projectId,buildingId:building._id,templateId:'jag-ahu-checklist',title:'Other report'})).data;
 assert.equal((await workspaceAPI.inspectionOverview()).data.find(r=>r._id===checklist._id).supportsAhuCustomReport,false);
 const nextAnswers={...answers,[key]:[]};
 await workspaceAPI.updateInspection('jag',created._id,{expectedVersion:saved.version,answers:nextAnswers});
 assert.deepEqual((await workspaceAPI.getInspection('jag',created._id)).data.answers,nextAnswers);
});
