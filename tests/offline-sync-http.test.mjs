import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createJagHandler} from '../src/http.mjs';
import {makeLocalSeed} from '../src/api/workspaceService.js';

// Exercise the actual HTTP validation, permissions, mutation receipt dispatch,
// service writes and dashboard overview. The store is an in-memory test double;
// production MongoDB atomic transactions remain in mongo-store.mjs.
test('authenticated phone can replay queued create and completed photo update; another dashboard sees one completed inspection',async()=>{
 let state=makeLocalSeed();const receipts=new Map();const users={phone:{id:'jag-demo-person',role:'inspector',profile:{user:{id:'jag-demo-person',name:'Engineer'}}},desktop:{id:'dashboard-admin',role:'admin',profile:{user:{id:'dashboard-admin',name:'Administrator'}}}};
 const store={ping:async()=>{},read:async fn=>fn(structuredClone(state)),mutate:async fn=>{const next=structuredClone(state);const result=fn(next);state=next;return result;},withMutationReceipt:receipt=>({read:async fn=>fn(structuredClone(state)),mutate:async fn=>{const old=receipts.get(receipt.key);if(old){if(old.fingerprint!==receipt.fingerprint)throw Object.assign(Error('Mutation ID reused with different data'),{httpStatus:409});return structuredClone(old.result);}const next=structuredClone(state),result=fn(next);state=next;receipts.set(receipt.key,{fingerprint:receipt.fingerprint,result:structuredClone(result)});return result;}})};
 const handler=createJagHandler({store,auth:{authenticate:async header=>{const actor=users[header?.replace('Bearer ','')];if(!actor)throw Object.assign(Error('Sign in required'),{httpStatus:401});return actor;}}});
 const server=createServer(handler);await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const base=`http://127.0.0.1:${server.address().port}/api/v1/workspace`;
 const post=async(op,args,mutationId,user='phone')=>{const r=await fetch(`${base}/${op}`,{method:'POST',headers:{Authorization:`Bearer ${user}`,'Content-Type':'application/json'},body:JSON.stringify({args,...(mutationId?{mutationId}:{})})});return {status:r.status,body:await r.json()};};
 try{
  const asset=state.assets.find(x=>x.type==='AHU'&&state.buildings.some(b=>b._id===x.buildingId&&!b.isArchived));assert.ok(asset);
  const t=state.templates.find(t=>t._id==='jag-ahu-ppm');const recordId='jag-device-00000000-0000-4000-8000-000000000099',createId='00000000-0000-4000-8000-000000000099',saveId='00000000-0000-4000-8000-000000000100';
  const args=['jag',{clientRecordId:recordId,projectId:asset.projectId,buildingId:asset.buildingId,assetId:asset._id,inspectionKind:'AHU_PPM',templateId:t._id,expectedTemplateVersion:t.version,status:'draft'}];
  const create=await post('createInspection',args,createId);assert.equal(create.status,200,JSON.stringify(create.body));assert.equal(create.body.data._id,recordId);assert.deepEqual(await post('createInspection',args,createId),create);
  const photo='https://res.cloudinary.com/test/image/upload/v1/evidence.png',saveArgs=['jag',recordId,{expectedVersion:1,status:'completed',inspectionDate:'2026-12-12T12:00:00',answers:{'ahu-lighting':'Yes','ahu-lighting:question:photos':[photo]}}];
  const save=await post('updateInspection',saveArgs,saveId);assert.equal(save.status,200,JSON.stringify(save.body));assert.equal(save.body.data.version,2);assert.deepEqual(await post('updateInspection',saveArgs,saveId),save);
  const dashboard=await post('inspectionOverview',['jag'],undefined,'desktop');assert.equal(dashboard.status,200);assert.equal(dashboard.body.data.filter(r=>r._id===recordId).length,1);const row=dashboard.body.data.find(r=>r._id===recordId);assert.equal(row.status,'completed');assert.equal(row.assetId,asset._id);assert.equal(row.version,2);
  const detail=await post('getInspection',['jag',recordId],undefined,'desktop');assert.deepEqual(detail.body.data.answers['ahu-lighting:question:photos'],[photo]);
  const conflict=await post('updateInspection',['jag',recordId,{expectedVersion:1,status:'draft',answers:{}}],'00000000-0000-4000-8000-000000000101');assert.equal(conflict.status,409);
  assert.equal((await post('getInspection',['jag',recordId],undefined,'desktop')).body.data.status,'completed');
 }finally{await new Promise(resolve=>server.close(resolve));}
});
