import {isDisplayableImage} from '../utils/mediaUrls.js';
import {goshTmvSheets} from './goshTmvWorkbook.js';
import {GOSH_ID,GOSH_TMV_BUILDINGS,goshBuildingFor,archiveEmptyTmvDuplicates,installGoshBuildings} from './goshBuildings.js';
export {GOSH_ID};
export const TMV_TYPE='TMV_PPM';
export const tmvTemplates = goshTmvSheets.map(sheet=>{
 const building = GOSH_TMV_BUILDINGS.find(b=>b.reference===sheet.sheet.trim());
 if(!building || building.name!==sheet.name) throw Error(`Unmatched TMV worksheet: ${sheet.sheet}`);
 const key = building._id.replace('gosh-building-', 'gosh-tmv-');
 return {
  id:key, _id:key, name:sheet.title, description:sheet.subtitle, type:TMV_TYPE,
  projectId:GOSH_ID, buildingId:building._id, version:2, isActive:true,
  canEdit:false, allowWorkspaceEdit:false, sections:[], reportConfig:{}, tmv:sheet,
 };
});

export function installGoshTmv(s){
 installGoshBuildings(s);
 const correctLabel = value=>typeof value==='string'?value.replace(/\bTMV\s+PPV\b/gi,'TMV PPM'):value;
 const ids = new Set(tmvTemplates.map(t=>t._id));
 for(const t of s.templates){
  if(t.type!==TMV_TYPE&&!ids.has(t._id))continue;
  for(const key of ['name','description'])if(typeof t[key]==='string')t[key]=correctLabel(t[key]);
 }
 for(const r of [...(s.inspections||[]),...(s.schedules||[])]){
  if((r.tmvSnapshot||ids.has(r.templateId))&&typeof r.title==='string')r.title=correctLabel(r.title);
 }
 // Reconcile by stable ID even when the original one-time import flag is set.
 // Leave user templates, disabled records and historical inspection snapshots intact.
 for(const stock of tmvTemplates){
  const source = GOSH_TMV_BUILDINGS.find(b=>b._id===stock.buildingId);
  const buildingId = goshBuildingFor(s.buildings,source)._id;
  const existing = s.templates.find(t=>t._id===stock._id);
  if(!existing){
   s.templates.push({...structuredClone(stock),buildingId});
  }else if(existing.type===TMV_TYPE && !existing.canEdit && !existing.allowWorkspaceEdit && !existing.deletedAt && existing.version<=stock.version){
   if(existing.version<stock.version || !existing.tmv?.rows){
    Object.assign(existing, structuredClone(stock), {isActive:existing.isActive!==false});
   }
   existing.buildingId=buildingId;
  }
 }
 if(s.goshTmvImported!==2)archiveEmptyTmvDuplicates(s);
 s.goshTmvImported=2;
 return s;
}
export const isBuildingTemplate=(t,p,b)=>Boolean(p&&b&&t.projectId===p&&t.buildingId===b);
export const isTmvDemo=t=>t?._id==='jag-tmv-ppm' && t.version===1;
export function templateMatches(t,projectId,buildingId){
 if(!t || t.isActive===false || t.deletedAt)return false;
 if(!projectId)return true;
 if(isTmvDemo(t))return projectId!==GOSH_ID;
 if(t.type===TMV_TYPE && t.projectId===GOSH_ID){
  return projectId===GOSH_ID && (!buildingId || t.buildingId===buildingId);
 }
 return true;
}
export function templateGroups(templates,p,b){
 const active=templates.filter(t=>templateMatches(t,p,b));
 return {specific:active.filter(t=>isBuildingTemplate(t,p,b)),other:active.filter(t=>!isBuildingTemplate(t,p,b))};
}
export const templateSourceDiffers=(t,p,b)=>Boolean(t?.type===TMV_TYPE&&p&&b&&!isBuildingTemplate(t,p,b));
// Zero-based columns M:R are maintenance checks. S is the fail-safe result.
export const TMV_CHECKS=[12,13,14,15,16,17,18];
export const tmvCheckOptions=index=>index===18?['Pass','Fail','✓']:['☐ Yes','☐ No','✓'];
export function localCheckDate(date=new Date()){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
export function tmvCheckMark(value){const v=String(value??'').trim().toLowerCase();if(['✓','✔','☑','yes','☐ yes','pass','passed','true','tick'].includes(v))return '✓';if(['x','✗','✘','✕','×','no','☐ no','fail','failed','false','cross'].includes(v))return 'X';return '';}
export function setTmvCheck(draft,index,value,date=localCheckDate()){
 if(!TMV_CHECKS.includes(index)||!['','X',...tmvCheckOptions(index)].includes(value))return draft;
 const dates={...draft.dates};
 if(!value)delete dates[index];
 else dates[index]=dates[index]||date;
 return {...draft,[index]:value,dates};
}
export function tmvPhotoList(draft){return Array.isArray(draft?.photos)?draft.photos.filter(v=>isDisplayableImage(v)):[];}
// Source values are shown only in the workbook preview. Keep the underlying
// imported cells and all monthly entries (including legacy marks) unchanged.
export function sourceMetaValue(sheet,label){
 const entries=Object.entries(sheet.sourceMeta||{});
 const i=entries.findIndex(([,v])=>v===label);
 const next=entries[i+1]?.[1];
 if(i<0||!next||sheet.meta.includes(next))return '';
 if(label==='Month / Year' && /^\d{5}$/.test(next)){
  const date=new Date(Date.UTC(1899,11,30+Number(next)));
  return date.toLocaleDateString('en-US',{month:'short',timeZone:'UTC'})+'-'+String(date.getUTCFullYear()).slice(-2);
 }
 return next;
}
export function tmvCells(sheet,row,values={},source=false){
 const entry=values[row.row]||{};
 return row.cells.map((v,c)=>{
  if(c<8)return v;
  if(source)return c<=11 && /^\d+\.\d+$/.test(v)?String(Number(v)):v;
  const val=entry[c]??'';
  return TMV_CHECKS.includes(c)&&val&&entry.dates?.[c]?`${val} · ${entry.dates[c]}`:val;
 });
}
export function tmvEntryStarted(entry={}){return Array.from({length:13},(_,i)=>i+8).some(c=>String(entry[c]??'').trim()!=='')||tmvPhotoList(entry).length>0;}
export function tmvStarted(sheet,values={}){return sheet.rows.filter(r=>tmvEntryStarted(values[r.row])).length;}
export function filterTmvRows(sheet,values={},query='',floor='',state='all'){
 const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 return sheet.rows.filter(r=>{const text=[r.row,...r.cells.slice(0,8)].join(' ').toLowerCase();const started=tmvEntryStarted(values[r.row]);return (!floor||r.cells[2]===floor)&&terms.every(t=>text.includes(t))&&(state==='all'||(state==='recorded'?started:!started));});
}
export function tmvReportHtml(r,esc){const t=r.tmvSnapshot;const meta=r.tmvMeta||{};const values=r.tmvValues||{};const photos=t.rows.flatMap(row=>tmvPhotoList(values[row.row]).map((src,index)=>({src,row,index})));return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(t.title)}</title><style>@page{size:A3 landscape;margin:10mm}body{font:9px Arial;color:#222}h1{font-size:16px}table{border-collapse:collapse;width:100%;table-layout:fixed}th,td{border:1px solid #aab8bd;padding:4px;overflow-wrap:anywhere;vertical-align:top}th{background:#dceef4}thead{display:table-header-group}tr{break-inside:avoid}.meta{display:flex;gap:16px;flex-wrap:wrap;margin:12px 0}img.logo{width:160px}.photo-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.photo-grid figure{margin:0;break-inside:avoid}.photo-grid img{width:100%;height:160px;object-fit:contain}.photo-grid figcaption{font-size:11px;margin:4px 0 10px}</style></head><body><img class="logo" src="${typeof location!=='undefined'?location.origin:''}/jag-logo.png" alt="JAG"><h1>${esc(t.title)}</h1><p>${esc(t.subtitle)}</p><p><b>Inspection project:</b> ${esc(r.projectId?.name||r.projectName||r.projectId||'')} · <b>Inspection building:</b> ${esc(r.building?.name||r.buildingName||r.buildingId||'')}</p>${r.building?.name&&r.building.name!==t.name?`<p><b>Source workbook building:</b> ${esc(t.name)} — verify source location/task records against the selected building before use.</p>`:''}<div class="meta">${t.meta.map((m,i)=>`<span><b>${esc(m)}:</b> ${esc(meta[i]||'')}</span>`).join('')}</div><table><thead><tr>${t.headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(row=>`<tr>${tmvCells(t,row,values).map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>${photos.length?`<h2>TMV photo evidence</h2><div class="photo-grid">${photos.map(({src,row,index})=>`<figure><img src="${src}" alt="TMV evidence"><figcaption>Excel row ${row.row} · Photo ${index+1} · ${esc(row.cells[3])} · ${esc(row.cells[5])} · ${esc(row.cells[7])}</figcaption></figure>`).join('')}</div>`:''}</body></html>`;}
