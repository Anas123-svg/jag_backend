import test from 'node:test';import assert from 'node:assert/strict';
import {makeLocalSeed,migrateWorkspace} from '../src/api/workspaceService.js';
import {GOSH_BUILDINGS} from '../src/data/goshBuildings.js';
test('estate enrichment is idempotent, preserves edited data and archival across restart',()=>{
 const legacy=makeLocalSeed();delete legacy.goshEstateSeedVersion;legacy.buildings=legacy.buildings.slice(0,12);legacy.projects[0].address='London';legacy.projects[0].description='Custom scope';legacy.buildings[0].name='Custom building name';legacy.buildings[0].isArchived=true;legacy.buildings[0].photos=['photo'];
 const updated=migrateWorkspace(legacy);assert.equal(updated.buildings.length,18);assert.equal(GOSH_BUILDINGS.length,18);assert.equal(updated.buildings[0].name,'Custom building name');assert.deepEqual(updated.buildings[0].photos,['photo']);assert.equal(updated.buildings[0].isArchived,true);assert.equal(updated.projects[0].description,'Custom scope');assert.match(updated.projects[0].address,/WC1N/);assert.deepEqual(migrateWorkspace(updated),updated);
 updated.projects[0].address='';updated.buildings[0].description='';assert.deepEqual(migrateWorkspace(updated),updated);
});
