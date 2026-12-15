import test from 'node:test';
import assert from 'node:assert/strict';
import {makeLocalSeed,migrateWorkspace} from '../src/api/workspaceService.js';
import {ahuReportHtml,ahuPpmV2Sections} from '../src/data/ahuPpm.js';
import {fcuReportHtml} from '../src/data/fcuInspection.js';

const oldTitle='HTM 03-01 Twelve Month Inspection';
const obsolete=/illustrative|demonstration|\bdemo\b|page 34|HTM 03-01|Record untested items|Follow RAMS/i;
const labels=t=>[t.name,t.description,t.reportConfig?.subtitle,t.reportConfig?.footerText,...t.sections.flatMap(s=>[s.title,s.description])].join(' ');

test('JAG defaults and upgrades clean bundled wording while preserving saved inspection snapshots',()=>{
  const state=makeLocalSeed();
  for(const t of state.templates.filter(t=>t._id.startsWith('jag-'))) assert.doesNotMatch(labels(t),obsolete);
  const [ahu,fcu,ppm]=['jag-ahu-ppm','jag-fcu-inspection','jag-ppm'].map(id=>state.templates.find(t=>t._id===id));
  ahu.description=oldTitle+' — reconstructed from supplied inspection report (page 34 unavailable).';
  ahu.reportConfig.subtitle=oldTitle;
  ahu.sections[0].title=oldTitle;
  fcu.sections[0].description='Key: S = Satisfactory / U = Unsatisfactory / N/A = Not applicable. Record untested items and reasons in comments. Follow RAMS, safe isolation and GOSH infection control requirements.';
  ppm.name='JAG PPM demo inspection';
  ppm.description='Illustrative maintenance checklist — not an approved JAG procedure.';
  ppm.reportConfig.subtitle='Illustrative demo checklist';
  ppm.reportConfig.footerText='JAG · DEMO';
  ppm.sections[0].description='Illustrative demo checks — verify against approved JAG procedures.';
  ppm.sections[1].description='Keep this custom guidance.';
  const building=state.buildings.find(b=>!b.isArchived);
  state.inspections=[ahu,fcu].map(t=>({_id:t._id+'-history',templateId:t._id,projectId:building.projectId,
    buildingId:building._id,templateSnapshot:structuredClone(t.sections),answers:{}}));
  const upgraded=migrateWorkspace(state);
  assert.deepEqual(upgraded.inspections,state.inspections);
  assert.deepEqual(migrateWorkspace(upgraded).templates,upgraded.templates);
  for (const old of [ahu,fcu,ppm]){
    const t=upgraded.templates.find(t=>t._id===old._id);
    assert.doesNotMatch(labels(t),obsolete);
    assert.equal(t.version,old.version);
    assert.deepEqual(t.sections.map(s=>s.blocks),old.sections.map(s=>s.blocks));
  }
  assert.match(labels(upgraded.templates.find(t=>t._id===ppm._id)),/Keep this custom guidance/);
  assert.doesNotMatch(ahuReportHtml(upgraded.inspections[0],String),obsolete);
  assert.doesNotMatch(fcuReportHtml(upgraded.inspections[1],String),obsolete);
  assert.deepEqual(upgraded.inspections,state.inspections);
});

test('legacy stock v2 still upgrades while customized AHU PPM sections keep their titles',()=>{
  const s=makeLocalSeed(),old=s.templates.find(t=>t._id==='jag-ahu-ppm');
  old.version=2;old.sections=structuredClone(ahuPpmV2Sections);old.sections[0].title=oldTitle;
  const migrated=()=>migrateWorkspace(s).templates.find(t=>t._id===old._id);
  assert.equal(migrated().version,3);
  old.sections[0].title='Site specific details';
  assert.deepEqual(migrated(),old);
});
