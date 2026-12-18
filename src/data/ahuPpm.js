import {ahuAccessLabel,ahuReportTitle} from './ahuPpmWording.js';
import {ahuDescription,sectionWording} from './templateWording.js';
import {ahuPhotoSections,ahuSectionComment,hasAfterPhotoNotes,hasRestartNotes,strainerPhotos} from './ahuPhotoLayout.js';
import {isDisplayableImage} from '../utils/mediaUrls.js';
// Transcribed from scan0003.pdf (odd pages) and scan0004.pdf (even pages,
// reverse order). Page 34 was not supplied. Do not invent its questions.
export const AHU_PPM_LAYOUT = 'ahu-ppm-htm03-01-v1';
const yesNo = ['Yes', 'No', 'Not applicable'];
const field = (id, label, type='text', extra={}) => ({id:`ahu-${id}`,label,type,required:false,...extra});
const text = (id,label) => field(id,label);
const notes = (id,label='Notes') => field(id,label,'textarea');
const check = (id,label,extra={}) => field(id,label,'radio',{options:yesNo,...extra});
const photo = (id,label) => field(id,label,'photo',{multiple:true});
const date = (id,label) => field(id,label,'datetime-local');
const section = (id,title,sourcePages,blocks,description='') => ({id:`ahu-section-${id}`,title,sourcePages,description,blocks});
// The v2 stock upgrade compares this transcription exactly. Current labels come from ahuPpmWording.
export const ahuPpmV2Sections = [
 section('details','Inspection details','2–3',[
  text('site','Site'),text('unit','Air Handling Unit'),text('age','Air handling unit age'),text('served','Area served'),text('plant-room','Plant room/area'),date('ppm-date','Date of PPM'),text('engineer','Engineers Name'),date('start','Engineer Start Date and Time'),photo('label','AHU Label')]),
 section('location','Plant location','3',[photo('location','Photo of AHU and surrounding area'),check('lighting','Is there adequate lighting in plant area?'),check('secure','Is plant area secure from unauthorized access?'),check('debris','Is plant area free from debris?'),notes('location-notes')]),
 section('readings','Readings before switch off','4–5',[notes('inverter-reading','Inverter reading'),photo('inverter-photo','Inverter reading'),text('prefilter-reading','Prefilter readings'),photo('prefilter-gauge','Prefilter gauge'),text('secondary-reading','Secondary filter readings'),photo('secondary-gauge','Secondary Filter Gauge'),text('return-reading','Return filter reading')],'Take readings before switching off and isolating AHU.'),
 section('isolation','Isolation','5',[field('locked','Unit Locked off','radio',{options:['Yes','No']})],'Now switch off unit and begin inspection and clean.'),
 section('intake','Intake','5–6',[check('louvre-clear','Louvre and Vermin Guard Clear of any contamination?'),photo('louvres-before','Louvres Before Clean'),check('intake-duct','Intake Duct Work in Good Condition?')]),
 section('return-duct','Return duct','6',[check('return-duct','Return duct in good condition?'),photo('return-before','Return duct work')]),
 section('dampers','Isolation Dampers','6–7',[check('damper-operation','Do the Dampers operate correctly?'),photo('damper-before','Damper before clean')]),
 section('viewing','Viewing Ports, doors and access panels — Viewing ports','8–9',[check('seals','Are seals in good condition?'),check('windows','Are windows clean?'),...Array.from({length:4},(_,i)=>photo(`window-${i+1}`,`Photo of window ${i+1}`)),check('doors','Are doors secure, in good condition and all locks operating?')]),
 section('internal-light','Internal Lighting','9',[check('internal-lights','Do all internal lights operate?'),notes('lighting-issue','Internal lighting - what is the issue?'),notes('lamps-replaced','Have lamps been replaced, how many, and are they operational?'),notes('lamp-issue','Lamp replacement - what is the issue?')]),
 section('attenuators','Attenuators','10',[check('attenuators','Attenuators in good condition')]),
 section('prefilters','Filters — Pre Filters','10–11',[check('primary-housing','Filter housing/frame in good condition?'),text('primary-condition','Primary filter condition'),photo('old-primary','Photo Of Old Primary Filters')]),
 section('secondary','Secondary Filters','11–13',[check('secondary-housing','Filter housing/frame in good condition?'),text('secondary-condition','Secondary filter condition'),photo('old-secondary','Photo Of Old Secondary Filters')]),
 section('return-filters','Return Filters','13',[check('return-housing','Filter housing/frame in good condition?')]),
 section('fans','Fan and Motors','13–16',[check('fan-condition','Is the Fan in good condition?'),photo('fan-before','Fan before clean'),photo('blades-before','Fan blades before clean'),check('fan-mount-condition','Are all fan connections and mounts in good condition?'),photo('fan-mounts','Fan mounts'),notes('fan-notes')]),
 section('belts','Belts','16–18',[text('belts','Belts'),text('bearings','Bearings'),notes('belt-notes','notes'),check('motors','Motors in good condition?'),photo('motor-before','Motor before clean'),check('electrical','Check electrical connections are good and tight.'),check('motor-fixings','Motor fixings in good condition and tight?'),notes('motor-notes'),field('pulleys','Are pulleys aligned correctly?','radio',{options:[...yesNo,'Direct drive']})]),
 section('coils','Frost, heating and cooling coils.','18–22',[text('frost-coil','Frost coil'),text('recovery-coil','Energy Recovery coil'),text('cooling-coil','Cooling coil'),photo('cooling-down-before','Cooling Coil down stream before clean.'),photo('cooling-up-before','Cooling Coil Up Stream Before Clean'),text('drip-tray','Cooling coil drip tray.'),photo('drip-before','Cooling coil drip tray before clean.'),text('trap-condition','Glass trap condition before clean.'),photo('trap-before','Trap before clean'),text('heater-battery','Heater Battery'),photo('heater-down-before','Heater Battery down stream before clean.'),photo('heater-up-before','Heater Battery Up Stream Before Clean'),notes('coil-notes','Any Additional Notes on Coils')]),
 section('humidifier','Humidifier (if installed)','22',[check('humidifier','Is There A Humidifier Installed?')]),
 section('after','After Photos','22–33',[photo('louvres-after','Louvres After Clean'),photo('damper-after','Damper after clean'),photo('return-after','Return duct work after clean'),photo('new-primary','New Primary Filters'),photo('fan-after','Fan after clean'),photo('blades-after','Fan Blades After Clean'),photo('motor-after','Motor after clean'),photo('cooling-down-after','Cooling Coil down stream after clean.'),photo('cooling-up-after','Cooling Coil up stream after clean.'),photo('trap-after','Cooling Coil glass trap after clean.'),photo('heater-down-after','Heater Battery down stream after clean.'),photo('heater-up-after','Heater Battery up stream after clean.'),photo('new-secondary','New Secondary Filters')]),
 section('restart','Readings after restart','33',[text('primary-restart','Primary filter reading after restart'),photo('primary-restart-gauge','Primary filter gauge reading after change'),text('secondary-restart','Secondary filter reading after restart')]),
 section('assessment','Final assessment','35–37',[text('general-condition','General Condition'),text('minimum-standard','Compliance with minimum standard.'),text('maintenance-quality','Maintenance Quality.'),notes('final-notes'),photo('notes-pictures','Notes Pictures'),field('signature','Signature','signature'),date('completion','Engineer Completion Date and Time - signed off')]),
];
// Stable per-section IDs also allow existing v2 inspections to record comments
// without overwriting their saved template snapshots or original Notes fields.
export function withAhuSectionComments(sections=[],keepAfterNotes=false,keepRestartNotes=false) {
 return ahuPhotoSections(sections,keepAfterNotes,keepRestartNotes).map(section=>{
  const s=sectionWording(section);
  const blocks=s.blocks||[], comment=ahuSectionComment(s.id);
  if(blocks.some(b=>b.id===comment.id)) return s;
  const signOff=blocks.findIndex(b=>b.type==='signature');
  return {...s,blocks:signOff<0?[...blocks,comment]:[...blocks.slice(0,signOff),comment,...blocks.slice(signOff)]};
 });
}
export const ahuPpmSections = withAhuSectionComments(ahuPpmV2Sections);
export const ahuPpmTemplate = {
 id:'jag-ahu-ppm',_id:'jag-ahu-ppm',name:'AHU PPM',inspectionKind:'AHU_PPM',type:'HXC_AUDIT',
 description:ahuDescription,
 sections:ahuPpmSections,version:3,isActive:true,canEdit:false,allowWorkspaceEdit:false,
 reportConfig:{layout:AHU_PPM_LAYOUT,title:'AHU PPM',subtitle:'',footerText:'JAG',showMethod:false,showRatingBands:false,showSummary:false,showActionTracker:false,showDeclaration:false,showAppendix:false},
};
export const localDateTime = (date=new Date()) => new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
// Keep access status separate from any photos documenting the obstruction.
const accessPhotos = new Set(['ahu-heater-down-before','ahu-heater-up-before','ahu-heater-down-after','ahu-heater-up-after',
 ...strainerPhotos.map(b=>b.id)]);
export const ahuAccessKey = block => block?.type==='photo' && accessPhotos.has(block.id) ? `${block.id}:notAccessible` : null;
export function isAhuNotAccessible(block,answers) {
 const key=ahuAccessKey(block);
 return key!==null && answers[key]===true;
}
// The photo array stays under its original ID. Keep notes when access changes.
export const ahuPhotoNoteKey = block => ahuAccessKey(block) ? `${block.id}:notes` : null;
export function ahuPhotoResponse(block,answers={}) {
 if(isAhuNotAccessible(block,answers))return ahuAccessLabel;
 const key=ahuPhotoNoteKey(block);
 return key && typeof answers[key]==='string' ? answers[key] : '';
}
export function ahuAnswerChange(answers,key,value) {
 const next={...answers,[key]:value};
 if(key.endsWith(':notAccessible')&&!value)delete next[key];
 if(key.endsWith(':notes')&&value==='')delete next[key];
 if(key==='ahu-signature' && isAhuImage(value)) next['ahu-completion']=localDateTime();
 return next;
}
export const isAhuPpm = config => config?.layout === AHU_PPM_LAYOUT;
// Older installed apps render the snapshot received from the API verbatim.
// Comments are virtual on v2 templates. On v3, an offline save can carry
// observations from a section retired before the inspection reached the API.
export function ahuSectionsForClient(sections,answers) {
 if(!Array.isArray(sections))return sections;
 const after=hasAfterPhotoNotes(answers),restart=hasRestartNotes(answers);
 if(!after&&!restart&&!sections.some(s=>s?.id==='ahu-section-restart'||s?.id==='ahu-section-after'))return sections;
 // An invalid historic entry must not prevent the rest of the register from loading.
 if(sections.some(s=>!Array.isArray(s?.blocks)||s.blocks.some(b=>!b?.id)))return sections;
 const comments=sections.some(s=>s.blocks.some(b=>b.id===s.id+'-comments'));
 return ahuPhotoSections(sections,comments&&after,comments&&restart).map(sectionWording);
}
export const isAhuImage = v => isDisplayableImage(v);
// Older records may have a single URL. Photo fields and question evidence
// have distinct answer keys, including for comments from retired sections.
function ahuQuestionPhotos(block,answers) {
 if(['signature','date','datetime-local','datetime','time'].includes(block.type))return [];
 const value=answers[block.type==='photo'?block.id:block.id+':question:photos'];
 return (Array.isArray(value)?value:[value]).filter(isAhuImage);
}
export function ahuProgress(sections,answers={}) {
 const fields=ahuPhotoSections(sections||[]).flatMap(s=>s.blocks||[]).filter(b=>!b.sectionComment);
 const filled=b=>{
  if(b.type==='photo')return ahuPhotoResponse(b,answers).trim()!==''||ahuQuestionPhotos(b,answers).length>0;
  return b.type==='signature'?isAhuImage(answers[b.id]):String(answers[b.id]??'').trim()!=='';
 };
 return {total:fields.length,completed:fields.filter(filled).length,firstMissing:fields.find(b=>!filled(b))?.id||''};
}
// Match the inspection form by keeping evidence in its response cell.
export function ahuReportHtml(r,esc) {
 const a=r.answers||{}, sections=withAhuSectionComments(r.templateSnapshot||[],hasAfterPhotoNotes(a),hasRestartNotes(a));
 const image=(src,cls='')=>`<img class="${cls}" src="${esc(src)}" alt="Inspection evidence">`;
 const rows=sections.map(s=>`<section><h2>${esc(s.title)}</h2>${s.description?`<p class="guidance">${esc(s.description)}</p>`:''}<table><tbody>${(s.blocks||[]).map(b=>{
 const v=a[b.id];
 const photos=ahuQuestionPhotos(b,a).map(src=>image(src,'photo')).join('');
 const answer=b.type==='photo'?ahuPhotoResponse(b,a).trim():v;
 const response=b.type==='signature'&&isAhuImage(v)?image(v,'signature'):esc(answer??'');
 return `<tr><th>${esc(b.label)}</th><td>${response||photos?response+photos:'—'}</td></tr>`;
 }).join('')}</tbody></table></section>`).join('');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(r.title||'AHU PPM')}</title><style>@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:11pt Arial,sans-serif;color:#27343a;margin:0}.cover{height:250mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;break-after:page}.logo{width:190px;max-width:70%;margin-bottom:30px}h1{font-size:24pt;margin:0 0 12px;color:#14738f}.cover p{margin:5px 0}h2{font-size:12pt;background:#34454d;color:white;padding:8px 10px;margin:15px 0 0;break-after:avoid;print-color-adjust:exact;-webkit-print-color-adjust:exact}table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{text-align:left;vertical-align:top;padding:7px;border:1px solid #dce2e5;overflow-wrap:anywhere;white-space:pre-wrap}th{font-weight:normal;width:43%;background:#f5f7f8}tr{break-inside:avoid}.photo{display:block;max-width:100%;max-height:112mm;object-fit:contain;break-inside:avoid}.signature{max-width:100%;max-height:30mm}.guidance{font-style:italic;font-size:10pt;margin:6px 0} </style></head><body><div class="cover"><img class="logo" src="${typeof location!=='undefined'?esc(location.origin):''}/jag-logo.png" alt="JAG"><h1>${esc(ahuReportTitle)}</h1><p>${esc(a['ahu-unit']||'—')}</p><p>${esc(a['ahu-site']||r.projectId?.name||'—')}</p><p>${esc(r.building?.name||'')}</p><p>${esc(a['ahu-ppm-date']||r.inspectionDate||'—')}</p></div>${rows}${r.notes?`<h2>Additional inspection notes</h2><p>${esc(r.notes)}</p>`:''}</body></html>`;
}
