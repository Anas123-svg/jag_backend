import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorkspaceService,makeLocalSeed} from '../src/api/workspaceService.js';

test('project assets return complete per-building results with one scoped read',async()=>{
 const state=makeLocalSeed();
 const p='jag-project-1';
 const expected=state.assets.filter(a=>a.projectId===p);
 const buildings=state.buildings.filter(b=>b.projectId===p);
 state.assets.push({...expected[0],_id:'other',projectId:'different'}, {...expected[0],_id:'orphan',buildingId:'missing'});
 let reads=0;
 const api=createWorkspaceService({read:async(fn,scope)=>{
  reads++;
  assert.deepEqual(scope.assets.filter,{'value.projectId':p});
  assert.deepEqual(scope.buildings.filter,{'value.projectId':p});
  assert.deepEqual(scope.projects.filter,{_id:p});
  return fn(state);
 }}).workspaceAPI;
 const response=await api.projectAssets('jag',p);
 assert.equal(reads,1);
 assert.deepEqual(response.data,expected);
 assert.deepEqual(response.buildingIds,buildings.map(b=>b._id));
});
