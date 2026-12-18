// Run explicitly against a real replica set: npm run test:mongo.
import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {MongoClient} from 'mongodb';
import {connectMongo} from '../src/mongo-store.mjs';
import {createWorkspaceService} from '../src/api/workspaceService.js';
import {fcuTemplate} from '../src/data/fcuInspection.js';
test('real MongoDB seed, restart, transaction, conflict and backup import',async t=>{
 const uri=process.env.MONGODB_URI;assert.ok(uri,'Set MONGODB_URI to a replica set');const dbName='jag_test_'+randomUUID().replaceAll('-','');const importName=dbName+'_import';
 const cleanup=new MongoClient(uri);await cleanup.connect();t.after(async()=>{await cleanup.db(dbName).dropDatabase();await cleanup.db(importName).dropDatabase();await cleanup.close();});
 await assert.rejects(connectMongo({uri,dbName,existingOnly:true}),/has not been initialized/);
 assert.deepEqual(await cleanup.db(dbName).listCollections().toArray(),[]);
 let store=await connectMongo({uri,dbName});try{
 await store.initialize();let svc=createWorkspaceService(store);const p=(await svc.workspaceAPI.projects('jag')).data[0];const r=(await svc.workspaceAPI.createInspection('jag',{projectId:p._id,buildingId:p.buildings[0]._id,templateId:fcuTemplate._id})).data;
 const answers={...r.answers,'fcu-general-1':'S'};await svc.workspaceAPI.updateInspection('jag',r._id,{expectedVersion:1,answers,status:'completed'});
 await store.close();store=await connectMongo({uri,dbName,existingOnly:true});
 await assert.rejects(store.initialize(),/disabled/);
 assert.deepEqual((await createWorkspaceService(store).workspaceAPI.getInspection('jag',r._id)).data.answers,answers);
 await store.close();store=await connectMongo({uri,dbName});await store.initialize();
 svc=createWorkspaceService(store);
 assert.deepEqual((await svc.workspaceAPI.getInspection('jag',r._id)).data.answers,answers);const outcomes=await Promise.allSettled([svc.workspaceAPI.updateInspection('jag',r._id,{expectedVersion:2,title:'A'}),svc.workspaceAPI.updateInspection('jag',r._id,{expectedVersion:2,title:'B'})]);assert.equal(outcomes.filter(o=>o.status==='fulfilled').length,1);
 const second=(await svc.workspaceAPI.createInspection('jag',{projectId:p._id,buildingId:p.buildings[0]._id,templateId:fcuTemplate._id})).data;const photo='data:image/png;base64,AAAA';await svc.workspaceAPI.updateInspection('jag',second._id,{expectedVersion:1,answers:{'photo':photo,'action:1:finding':'Check filter'}});const overview=await svc.workspaceAPI.inspectionOverview('jag');assert.equal(overview.data.length,2);assert.equal(overview.data.find(x=>x._id===second._id).answers.photo,undefined);assert.equal(overview.actions[0].finding,'Check filter');assert.equal((await svc.workspaceAPI.getInspection('jag',second._id)).data.answers.photo,photo);assert.equal((await svc.workspaceAPI.templateCatalog('jag')).data.find(x=>x._id===fcuTemplate._id).checkCount,32);await svc.workspaceAPI.deleteInspection('jag',second._id,2);assert.equal((await svc.workspaceAPI.getInspection('jag',r._id)).data.version,3);
 const backup=await svc.exportLocalData();await assert.rejects(store.initialize(backup));const imported=await connectMongo({uri,dbName:importName});try{await imported.initialize(backup);assert.equal((await createWorkspaceService(imported).workspaceAPI.getInspection('jag',r._id)).data.version,3);}finally{await imported.close();}
 }finally{await store.close();}
});
