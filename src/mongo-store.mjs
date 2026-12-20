import {MongoClient, BSON} from 'mongodb';
import {mongoSettings} from './config.mjs';
import {connectWithDnsFallback} from './mongo-dns.mjs';
import {isDeepStrictEqual} from 'node:util';
import {makeLocalSeed,migrateWorkspace} from './api/workspaceService.js';
import {removedMemberChanges} from './team-members.mjs';

export const collections=['projects','buildings','assets','templates','inspections','schedules','members'];
const META='workspace_meta', KEY='jag';
const txOptions={readConcern:{level:'snapshot'},writeConcern:{w:'majority'},readPreference:'primary'};
const jsonCopy=value=>JSON.parse(JSON.stringify(value));
function split(s){const meta={...s};for(const name of collections)delete meta[name];return meta;}
function doc(row,position){
 if(!row||typeof row._id!=='string'||!row._id||row._id.length>200)throw Error('Every record must have a valid string ID.');
 const d={_id:row._id,position,value:jsonCopy(row)};
 if(BSON.calculateObjectSize(d)>15*1024*1024)throw Object.assign(Error('A record exceeds the 15 MiB evidence limit. Reduce photo sizes or the number of photos and retry.'),{httpStatus:413});
 return d;
}
export async function connectMongo({uri,dbName,env=process.env,logger=console,existingOnly=false}={}){
 const settings=mongoSettings({...env,...(uri?{MONGODB_URI:uri}:{}),...(dbName?{MONGODB_DB:dbName}:{})});
 const client=await connectWithDnsFallback({settings,env,logger,createClient:(uri,options)=>new MongoClient(uri,options)});
 try{
  const db=client.db(settings.dbName);const hello=await db.admin().command({hello:1});
  if(!hello.setName&&hello.msg!=='isdbgrid')throw Error('MongoDB transactions require a replica set or Atlas. Use the supplied compose.yaml.');
  const meta=db.collection(META);const receipts=db.collection('offline_mutation_receipts');
  if(existingOnly){
   // Local development can use an initialized workspace without changing it at startup.
   if(!await meta.findOne({_id:KEY},{projection:{_id:1}}))throw Error('The configured JAG workspace has not been initialized.');
  }else{
   for(const name of [META,'offline_mutation_receipts',...collections])try{await db.createCollection(name);}catch(e){if(e.code!==48)throw e;}
   // These indexes match the scoped queries and stable register order. Creation is idempotent.
   await Promise.all(collections.map(name=>db.collection(name).createIndex({position:1,_id:1},{name:'register_order'})));
   await Promise.all([
    db.collection('buildings').createIndex({'value.projectId':1,position:1,_id:1},{name:'project_buildings'}),
    db.collection('assets').createIndex({'value.projectId':1,'value.buildingId':1,position:1,_id:1},{name:'building_assets'}),
    db.collection('members').createIndex({'value.userId._id':1,position:1,_id:1},{name:'member_user'}),
    db.collection('schedules').createIndex({'value.inspectionId':1,position:1,_id:1},{name:'schedule_inspection'}),
    db.collection('schedules').createIndex({'value.projectId':1,'value.buildingId':1,'value.plannedAt':1},{name:'schedule_location_date'}),
    db.collection('schedules').createIndex({'value.assignedTo':1,'value.plannedAt':1},{name:'schedule_assignee_date'})
   ]);
   await receipts.createIndex({createdAt:1},{expireAfterSeconds:90*24*60*60,name:'offline_receipt_expiry'});
  }
  async function transaction(fn){return client.withSession(session=>session.withTransaction(()=>fn(session),txOptions));}
  // A scope is an internal map of collection -> query options. Missing collections
  // are never read, nor written back. Full reads remain available for backups/migrations.
  const allScope=Object.fromEntries(collections.map(name=>[name,{}]));
  async function load(session,header,scope=allScope){
   const head=header||await meta.findOne({_id:KEY},{session});if(!head)throw Error('Workspace has not been initialized.');
   const state={...head.value},positions={},appendAt={};
   for(const [name,options] of Object.entries(scope)){
    const {filter:filterSpec={},projection,aggregate}=options;
    const filter=typeof filterSpec==='function'?filterSpec(state):filterSpec;
    const collection=db.collection(name);
    if(options.appendOnly){
     const last=await collection.find({},{session,projection:{position:1}}).sort({position:-1,_id:-1}).limit(1).next();
     appendAt[name]=(last?.position??-1)+1;state[name]=[];continue;
    }
    const rows=aggregate?await collection.aggregate([{$match:filter},{$sort:{position:1,_id:1}},{$project:aggregate}],{session}).toArray():await collection.find(filter,{session,...(projection?{projection}:{})}).sort({position:1,_id:1}).toArray();
    if(options.allowInsert){const last=await collection.find({},{session,projection:{position:1}}).sort({position:-1,_id:-1}).limit(1).next();appendAt[name]=(last?.position??-1)+1;}
    state[name]=rows.map(x=>x.value);positions[name]=new Map(rows.map(x=>[x._id,x.position]));
   }
   return {head,state,positions,appendAt};
  }
  async function persist(session,previous,next,scope=allScope,positions={},appendAt={}){
   if(!next?.workspace||next.workspace.id!==KEY)throw Error('Backup must belong to the JAG workspace.');
   for(const [name,options] of Object.entries(scope)){
    if(options.projection||options.aggregate)throw Error('Projected collections cannot be mutated.');
    const selected=Boolean(typeof options.filter==='function'||(options.filter&&Object.keys(options.filter).length));
    const before=new Map((previous?.[name]||[]).map((row,i)=>[row._id,{row,i}]));const ops=[],ids=new Set();
    if(!Array.isArray(next[name]))throw Error(`Invalid ${name} collection.`);
    for(const [i,row] of next[name].entries()){
     if(ids.has(row._id))throw Error(`Duplicate ID in ${name}: ${row._id}`);ids.add(row._id);
     const old=before.get(row._id);
     if(selected&&!old){if(!options.allowInsert)throw Error('Cannot insert into a filtered mutation.');ops.push({insertOne:{document:doc(row,appendAt[name]++)}});continue;}
     const position=options.appendOnly?appendAt[name]+i:selected?positions[name].get(row._id):i;
     if(options.appendOnly){ops.push({insertOne:{document:doc(row,position)}});continue;}
     if(!old||(!selected&&(positions[name]?.get(row._id)??old.i)!==position)||!isDeepStrictEqual(old.row,row))ops.push({replaceOne:{filter:{_id:row._id},replacement:doc(row,position),upsert:!selected&&!options.appendOnly}});
     before.delete(row._id);
    }
    if(selected&&before.size&&!options.allowDelete)throw Error('Cannot delete from a filtered mutation.');
    // Member operations load only membership and authentication records. Avoid
    // pulling photos and inspection documents into memory just to detach a user.
    if(name==='members')for(const {row} of before.values()){
     for(const [collection,key,patch] of removedMemberChanges(row)){
      if(scope[collection])continue;
      const fields=Object.fromEntries(Object.entries(patch).map(([field,value])=>['value.'+field,value]));
      await db.collection(collection).updateMany({['value.'+key]:row.userId._id},{$set:fields},{session});
     }
    }
    for(const key of before.keys())ops.push({deleteOne:{filter:{_id:key}}});
    if(ops.length)await db.collection(name).bulkWrite(ops,{session,ordered:true});
   }
   return split(next);
  }
  async function initialize(backup){
   if(existingOnly)throw Error('Workspace initialization is disabled on this connection.');
   // All initialization and imports are atomic. An import never overwrites an existing database.
   for(let attempt=0;attempt<3;attempt++){
    try{return await transaction(async session=>{
     const head=await meta.findOne({_id:KEY},{session});
     if(head){if(backup)throw Error('Database already initialized. Import into a new MONGODB_DB to avoid overwriting records.');const {state}=await load(session,head);const migrated=migrateWorkspace(state);if(!isDeepStrictEqual(state,migrated)){await meta.updateOne({_id:KEY},{$inc:{revision:1}},{session});const value=await persist(session,state,migrated);await meta.updateOne({_id:KEY},{$set:{value}},{session});}return;}
     const state=backup?migrateWorkspace(backup):makeLocalSeed();
     if(backup)delete state.authAccounts; // Browser exports must never bootstrap authentication.
     for(const name of collections)if(await db.collection(name).findOne({},{session}))throw Error('Database contains records but no workspace metadata; refusing to overwrite.');
     await meta.insertOne({_id:KEY,revision:1,value:{}},{session});const value=await persist(session,null,state);await meta.updateOne({_id:KEY},{$set:{value}},{session});
    });}catch(e){if(e.code===11000&&!backup&&attempt<2)continue;throw e;}
   }
  }
  // Idempotency receipt and domain write commit in the SAME transaction. A
  // lost HTTP response can be retried after a server restart without duplicates.
  const read=(fn,scope)=>transaction(async session=>{const {state}=await load(session,undefined,scope);return fn(state);});
  const mutate=(fn,scope,receipt)=>transaction(async session=>{
   if(receipt){const prior=await receipts.findOne({_id:receipt.key},{session});if(prior){if(prior.fingerprint!==receipt.fingerprint)throw Object.assign(Error('Mutation ID was already used with different data.'),{httpStatus:409});return prior.result;}}
   const {state,positions,appendAt}=await load(session,undefined,scope);const next=structuredClone(state);const result=fn(next);
   await meta.updateOne({_id:KEY},{$inc:{revision:1},$set:{value:split(next)}},{session});await persist(session,state,next,scope,positions,appendAt);
   if(receipt){const row={_id:receipt.key,fingerprint:receipt.fingerprint,result,createdAt:new Date()};if(BSON.calculateObjectSize(row)>15*1024*1024)throw Object.assign(Error('Sync confirmation exceeds the record size limit.'),{httpStatus:413});await receipts.insertOne(row,{session});}return result;
  });
  return {initialize,read,mutate,withMutationReceipt:receipt=>({read,mutate:(fn,scope)=>mutate(fn,scope,receipt)}),ping:()=>db.command({ping:1},{timeoutMS:3000}),close:()=>client.close()};
 }catch(e){await client.close();throw e;}
}
