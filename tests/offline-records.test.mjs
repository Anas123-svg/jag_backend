import test from 'node:test';import assert from 'node:assert/strict';import {makeLocalSeed,createWorkspaceService} from '../src/api/workspaceService.js';
const id=n=>`jag-device-00000000-0000-4000-8000-00000000000${n}`;
test('device IDs survive project and inspection creation; duplicate IDs and stale versions are rejected',async()=>{
 const s=makeLocalSeed();const {workspaceAPI}=createWorkspaceService({read:async f=>f(s),mutate:async f=>f(s)});
 const p=(await workspaceAPI.createProject('jag',{name:'Offline test',clientRecordId:id(1)})).data;assert.equal(p._id,id(1));
 await assert.rejects(()=>workspaceAPI.createProject('jag',{name:'Offline test',clientRecordId:id(1)}),e=>e.httpStatus===409);
 const b=s.buildings.find(b=>!b.isArchived),t=s.templates.find(t=>t._id==='jag-ahu-ppm');
 const payload={projectId:b.projectId,buildingId:b._id,templateId:t._id,title:'Offline test',clientRecordId:id(2),expectedTemplateVersion:t.version};
 const i=(await workspaceAPI.createInspection('jag',payload)).data;assert.equal(i._id,id(2));
 await assert.rejects(()=>workspaceAPI.createInspection('jag',payload),e=>e.httpStatus===409);
 await assert.rejects(()=>workspaceAPI.createInspection('jag',{...payload,clientRecordId:id(3),expectedTemplateVersion:t.version+1}),e=>e.httpStatus===409);
});
