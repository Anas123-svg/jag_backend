import test from 'node:test';
import assert from 'node:assert/strict';
import {makeLocalSeed,migrateWorkspace} from '../src/api/workspaceService.js';
import {ahuReportHtml,ahuPpmV2Sections,ahuProgress,ahuAnswerChange,ahuAccessKey} from '../src/data/ahuPpm.js';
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

test('AHU PPM puts both louvre photos in Intake for new and existing workspaces',()=>{
  const state=makeLocalSeed();
  const template=s=>s.templates.find(t=>t._id==='jag-ahu-ppm');
  const intake=t=>t.sections.find(s=>s.id==='ahu-section-intake').blocks;
  const pair=['ahu-louvres-before','ahu-louvres-after'];
  const ahu=template(state);
  assert.deepEqual(intake(ahu).slice(1,3).map(b=>b.id),pair);
  ahu.sections=structuredClone(ahuPpmV2Sections);
  const restored=template(migrateWorkspace(state));
  assert.deepEqual(intake(restored).slice(1,3).map(b=>b.id),pair);
  assert.equal(restored.sections.flatMap(s=>s.blocks).filter(b=>b.id===pair[1]).length,1);
  assert.equal(restored.version,ahu.version);
});

test('a v3 template with the earlier louvre move upgrades once and keeps saved inspection evidence',()=>{
  const state=makeLocalSeed();
  const template=s=>s.templates.find(t=>t._id==='jag-ahu-ppm');
  const current=structuredClone(template(state));
  const old=template(state);
  old.sections=structuredClone(ahuPpmV2Sections);
  const after=old.sections.find(s=>s.id==='ahu-section-after');
  old.sections.find(s=>s.id==='ahu-section-intake').blocks.splice(2,0,after.blocks.shift());
  for(const section of old.sections){
    const comment={id:section.id+'-comments',type:'textarea',label:'Section comments',sectionComment:true,required:false};
    const index=section.blocks.findIndex(b=>b.type==='signature');
    section.blocks.splice(index<0?section.blocks.length:index,0,comment);
  }
  const building=state.buildings.find(b=>!b.isArchived);
  state.inspections=[{_id:'saved',templateId:old._id,templateSnapshot:structuredClone(old.sections),
    projectId:building.projectId,buildingId:building._id,answers:{'ahu-section-after-comments':'Existing photo notes'}}];
  const migrated=migrateWorkspace(state);
  assert.deepEqual(template(migrated),current);
  assert.deepEqual(template(migrateWorkspace(migrated)),current);
  assert.deepEqual(migrated.inspections,state.inspections);
  const html=ahuReportHtml(migrated.inspections[0],String);
  assert.deepEqual([...html.matchAll(/<h2>(.*?)<\/h2>/g)].map(m=>m[1]),current.sections.map(s=>s.title));
  assert.match(html,/Strainers[\s\S]*Final assessment[\s\S]*Notes on photos after cleaning[\s\S]*Existing photo notes/);
  const strainers=current.sections.find(s=>s.id==='ahu-section-strainers');
  const photos=strainers.blocks.filter(b=>b.type==='photo');
  assert.equal(photos.length,4);
  const answers=Object.fromEntries(photos.map(b=>[ahuAccessKey(b),true]));
  assert.equal(ahuProgress([strainers],answers).completed,4);
});

test('historical AHU evidence follows the moved readings and comments in the report',()=>{
  const photo=n=>'https://res.cloudinary.com/jag/image/upload/v1/test-'+n+'.jpg';
  const record={_id:'internal-id',templateSnapshot:ahuPpmV2Sections,answers:{
    'ahu-primary-restart':'69 Pa','ahu-primary-restart-gauge':photo(1),
    'ahu-secondary-restart':'51 Pa','ahu-secondary-restart:question:photos':[photo(2)],
    'ahu-section-after-comments:question:photos':[photo(3)],
    'ahu-section-restart-comments':'Checked','ahu-section-restart-comments:question:photos':[photo(4)],
    'ahu-ppm-date:question:photos':[photo(5)],
  }};
  const html=ahuReportHtml(record,String);
  assert.doesNotMatch(html,/Readings after restart|After photos|internal-id|test-5/);
  assert.match(html,/Prefilters.*69 Pa.*test-1.*Secondary filters.*51 Pa<img.*test-2/s);
  assert.match(html,/Final assessment.*Notes on photos after cleaning<\/th><td><img.*test-3.*Comments after restart<\/th><td>Checked<img.*test-4/s);
  assert.equal((html.match(/class="photo"/g)||[]).length,4);
  assert.equal(ahuProgress(record.templateSnapshot,record.answers).completed,3);
});

test('heater photo wording is corrected without changing the saved inspection or custom labels',()=>{
  const state=makeLocalSeed();
  const template=s=>s.templates.find(t=>t._id==='jag-ahu-ppm');
  const heater=sections=>sections.flatMap(s=>s.blocks).find(b=>b.id==='ahu-heater-down-before');
  const sections=template(state).sections;
  const row=heater(sections);
  assert.equal(row.label,'Heater battery downstream before cleaning');
  row.label='Heater Battery down steam before clean.';
  assert.equal(heater(template(migrateWorkspace(state)).sections).label,'Heater battery downstream before cleaning');
  const answers=ahuAnswerChange({},ahuAccessKey(row),true);
  assert.equal(ahuProgress(sections,answers).completed,1);
  assert.match(ahuReportHtml({templateSnapshot:sections,answers},String),/Heater battery downstream before cleaning<\/th><td>Not accessible/);
  assert.equal(row.label,'Heater Battery down steam before clean.');
  row.label='Site specific heater access';
  assert.equal(heater(template(migrateWorkspace(state)).sections).label,row.label);
});

test('heater and strainer notes count without photos and stay private while inaccessible',()=>{
  const answers={'ahu-heater-down-before:notes':'Fins checked','ahu-strainer-heat-after:notes':'Mesh clear'};
  assert.equal(ahuProgress(ahuPpmV2Sections,answers).completed,2);
  const render=answers=>ahuReportHtml({templateSnapshot:ahuPpmV2Sections,answers},String);
  assert.match(render(answers),/Fins checked[\s\S]*Mesh clear/);
  const blocked=ahuAnswerChange(answers,'ahu-strainer-heat-after:notAccessible',true);
  assert.doesNotMatch(render(blocked),/Mesh clear/);
  assert.equal(ahuProgress(ahuPpmV2Sections,blocked).completed,2);
  assert.equal(blocked['ahu-strainer-heat-after:notes'],'Mesh clear');
});

test('legacy stock v2 still upgrades while customized AHU PPM sections keep their titles',()=>{
  const s=makeLocalSeed(),old=s.templates.find(t=>t._id==='jag-ahu-ppm');
  old.version=2;old.sections=structuredClone(ahuPpmV2Sections);old.sections[0].title=oldTitle;
  const migrated=()=>migrateWorkspace(s).templates.find(t=>t._id===old._id);
  assert.equal(migrated().version,3);
  old.sections[0].title='Site specific details';
  assert.deepEqual(migrated(),old);
});
