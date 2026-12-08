// AIR HANDLING UNIT PPM CHECKS, transcribed in logical order from
// scan0001 p1, scan0002 p2, scan0001 p2, scan0002 p1.
export const AHU_CHECKLIST_LAYOUT = 'ahu-checklist-gosh-v1';
export const isAhuChecklist = config => config?.layout === AHU_CHECKLIST_LAYOUT;
export const checklistColumns = [
 {id:'observation',label:'Observations/Readings'},
 {id:'notes',label:'Engineering Notes'},
 {id:'remedial',label:'Remedials Job Reference - Number'},
];
export const checklistHeader = [
 {id:'meta:date',label:'Date',type:'date'},
 {id:'ahu-checklist-unit',label:'AHU Name and Location',type:'text'},
 {id:'ahu-checklist-engineer',label:'PPM Carried out by',type:'text'},
];
const section=(id,title,labels)=>({id:`ahu-cl-${id}`,title,blocks:labels.map((label,i)=>({id:`ahu-cl-${id}-${i+1}`,ref:String(i+1),label,type:'checklist-row',required:false}))});
const fanChecks=[
 'Check the fan motors is direct drive or Belt driven',
 'Check fan balance and condition',
 'Check fan and motor bearings (Note any units that have noisy or unbalanced fans)',
 'Check the belts and shaft conditions (If applicable)',
 'Check any fan guards if fitted to ensure secure and no damage',
 'Check the pulley (If applicable)',
 'Record fan and motor details',
 'Check condition of fan casing, fan flexibles (Note any damage, corrosion as required)',
 'Clean any debris from the fan blades',
];
export const ahuChecklistSections=[
 section('general','General Conditions checks',[
  'Check the Plant room adequate Light',
  'Visual Check-up of Equipment operations',
  'Check & replace the inside lights/Lamps/bulbs',
  'Check Fresh-air inlet/Louvre and intake area',
  'Check Internal AHU surfaces (Clean or not)',
  'Check Access doors, seals and viewing panels for any damages',
  'Check Internal insulation for damage or deterioration',
 ]),
 section('filters','Check for Filters',[
  'Check prefilter gauges Readings',
  'Check Secondary filter gauges Readings',
  'Check Return filter gauges Readings (If Applicable)',
  'Check HEPA gauges Readings (If Applicable)',
  'Filter Conditions (Dirty or Not) (If Applicable)',
  'Filter changed or not',
  'If filters changed which all filters are changed',
  'Types of Filters Used (Panel, pleated or bag)',
  'Filter sizes (Prefilters, Secondary filter and return filters)',
  'Check to ensure the filter frames do not have bypass',
 ]),
 section('coils','Check For Coils, Humidifiers, Energy recovery and Drift Eliminator',[
  'Check the conditions of Frost coils (If applicable) (Coil fins for dirt, corrosion or damage)',
  'Check the conditions of Cooling coils (Coil fins for dirt, corrosion or damage)',
  'Check the drip tray condition (if clean or not, or blocked)',
  'Check the Glass trap of Cooling coils (1) Colour of Water in trap before cleaning (2) Cleaned or not',
  'Check the Heating coils (Coil fins for dirt, corrosion or damage)',
  'Check the drip tray condition (if clean or not, or blocked)',
  'Check the Glass trap - (1) Colour of Water in trap before cleaning (2) Cleaned or not',
  'Check the Energy recovery (If applicable)',
  'Check the drip tray condition (if clean or not, or blocked) (If applicable)',
  'Check the Glass trap (If applicable) (1) Colour of Water in trap before cleaning (2) Cleaned or not',
  'Check the drift eliminator (If applicable)',
  'Check the drip tray condition (if clean or not, or blocked)',
  'Check the Drain Line for Free Flow',
  'Check the Glass trap (If applicable) (1) Colour of Water in trap before cleaning (2) Cleaned or not',
  'Check the Humidifier (If applicable)',
  'Check the drip tray condition (if clean or not, or blocked) (If applicable)',
  'Check the Glass trap (If applicable) (1) Colour of Water in trap before cleaning (2) Cleaned or not',
 ]),
 section('dampers','Dampers and valves',[
  'Check Fresh-air damper condition (closed on shutdown, damage and clean)',
  'Check Recirculation damper, where applicable',
  'Check Extract damper',
  'Check Motorised dampers',
  'Check Damper actuator operation',
  'Check Heating valve',
  'Check Cooling valve',
  'Check Valve actuator',
  'Check Pipework and connections (any damages, insulation and leaks)',
 ]),
 section('inverter','Inverter Readings',[
  'Inverter Readings for Supply Motors Before shutdown and After restart',
  'Inverter Readings for Extract Motors Before shutdown and After restart',
  'VSD for supply and Extract is Working on Auto or Not',
 ]),
 section('supply','Fan Motors — For Supply',fanChecks),
 section('extract','Fan Motors — For Extract',fanChecks),
 section('electrical','Inspect electrical connections.',[
  'Check control panels for visible defects.',
  'Check isolators.',
  'Check motor/VSD condition.',
  'Check for overheating, loose connections or damaged cables.',
  'Check any electrical faults or alarms.',
 ]),
 section('bms','BMS',[
  'Check alarms.',
  'Record supply/return temperatures.',
  'Record relevant pressures in supply and extract',
  'Record supply and Extract air volume from BMS',
  'Confirm the served area returns to the required operating condition after PPM',
 ]),
];
export const ahuChecklistTemplate={
 id:'jag-ahu-checklist',_id:'jag-ahu-checklist',name:'AHU checklist',inspectionKind:'AHU_CHECKLIST',type:'HXC_AUDIT',
 description:'Air Handling Unit PPM Checks · 74 checks across 9 groups',sections:ahuChecklistSections,version:2,isActive:true,canEdit:false,allowWorkspaceEdit:false,
 reportConfig:{layout:AHU_CHECKLIST_LAYOUT,title:'AIR HANDLING UNIT PPM CHECKS',subtitle:'AHU checklist',footerText:'JAG',showMethod:false,showRatingBands:false,showSummary:false,showActionTracker:false,showDeclaration:false},
};
export const checklistKey=(row,column)=>`${row.id}:${column}`;
export const checklistValue=(answers,key)=>typeof answers?.[key]==='string'?answers[key]:'';
// An observation (including N/A) completes a check; notes/references are optional.
export function checklistProgress(sections,answers={}){
 const rows=sections.flatMap(s=>s.blocks||[]).filter(b=>b.type==='checklist-row');
 const done=b=>Boolean(checklistValue(answers,checklistKey(b,'observation')).trim());
 return {total:rows.length,completed:rows.filter(done).length,firstMissing:rows.find(b=>!done(b))?.id||''};
}
export function checklistAnswerChange(answers,key,value){return {...answers,[key]:value};}
export function checklistReportHtml(r,esc){
 const a=r.answers||{};
 const sections=r.templateSnapshot||[];
 const val=k=>esc(checklistValue(a,k));
 const rows=sections.map(s=>`<tbody><tr class="group"><th colspan="5">${esc(s.title)}</th></tr>${(s.blocks||[]).map(b=>`<tr><td class="num">${esc(b.ref)}</td><td>${esc(b.label)}</td>${checklistColumns.map(c=>`<td>${val(checklistKey(b,c.id))}</td>`).join('')}</tr>`).join('')}</tbody>`).join('');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AHU checklist</title><style>@page{size:A4 landscape;margin:10mm}*{box-sizing:border-box}body{font:10pt Arial,sans-serif;color:#192b34;margin:0}header{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}h1{font-size:17pt;margin:0}header small{color:#42565d}table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:1px solid #829298;padding:6px;vertical-align:top;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere}.meta{margin-bottom:12px}.meta th{background:#edf4f7;width:18%}.num{text-align:center}.group th{background:#dcecf2;color:#183a4a;text-align:center;font-weight:bold;break-after:avoid}thead{display:table-header-group}thead th{background:#edf4f7}tr{break-inside:avoid;page-break-inside:avoid}.group{break-after:avoid;page-break-after:avoid}h2{font-size:12pt;break-after:avoid}.notes{white-space:pre-wrap;overflow-wrap:anywhere}footer{font-size:9pt;color:#42565d;margin-top:10px}@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body><header><div><h1>AIR HANDLING UNIT PPM CHECKS</h1><small>AHU checklist</small></div><strong>JAG</strong></header><table class="meta"><tbody><tr><th>Date</th><td>${esc(checklistValue(a,'meta:date')||String(r.inspectionDate||'').slice(0,10))}</td><th>PPM Carried out by</th><td>${val('ahu-checklist-engineer')}</td></tr><tr><th>AHU Name and Location</th><td colspan="3">${val('ahu-checklist-unit')}</td></tr></tbody></table><table><colgroup><col style="width:5%"><col style="width:35%"><col style="width:27%"><col style="width:24%"><col style="width:9%"></colgroup><thead><tr><th>SL NO:</th><th>Details of Checks</th>${checklistColumns.map(c=>`<th>${esc(c.label)}</th>`).join('')}</tr></thead>${rows}</table>${r.notes?`<h2>Additional inspection notes</h2><div class="notes">${esc(r.notes)}</div>`:''}<footer>JAG Mechanical Building Services Ltd</footer></body></html>`;
}
