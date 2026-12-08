import {goshTmvSheets} from './goshTmvWorkbook.js';
import {GOSH_ID,installGoshBuildings} from './goshBuildings.js';
export {GOSH_ID};
export const TMV_TYPE='TMV_PPM';
export const tmvTemplates=goshTmvSheets.map((sheet,i)=>{const key=`gosh-tmv-${i+1}`;return {id:key,_id:key,name:`${sheet.name} TMV PPM`,type:TMV_TYPE,projectId:GOSH_ID,buildingId:`gosh-building-${i+1}`,description:`Workbook sheet: ${sheet.sheet.trim()} · ${sheet.rows.length} asset/task records`,version:1,isActive:true,canEdit:false,allowWorkspaceEdit:false,sections:[],reportConfig:{},tmv:sheet};});
export function installGoshTmv(s){
 // Update previously persisted template and record labels without touching answers,
 // workbook values, photos, IDs or versions. Only known TMV records are affected.
 const correctLabel=value=>typeof value==='string'?value.replace(/\bTMV\s+P[P]V\b/gi,'TMV PPM'):value;
 const tmvIds=new Set(tmvTemplates.map(t=>t._id));
 for(const t of s.templates||[])if(t.type===TMV_TYPE||tmvIds.has(t._id)){for(const key of ['name','description'])if(typeof t[key]==='string')t[key]=correctLabel(t[key]);}
 for(const r of s.inspections||[])if(r.tmvSnapshot||tmvIds.has(r.templateId)){if(typeof r.title==='string')r.title=correctLabel(r.title);}
 for(const r of s.schedules||[])if(tmvIds.has(r.templateId)){if(typeof r.title==='string')r.title=correctLabel(r.title);}
 // Compatibility for callers of the original import function. The independent
 // project register is also restored before legacy migration at startup.
 installGoshBuildings(s);
 if(s.goshTmvImported===1)return s;
 for(const t of tmvTemplates)if(!s.templates.some(x=>x._id===t._id))s.templates.push(structuredClone(t));
 s.goshTmvImported=1;return s;
}
// Templates are reusable; their original building is a recommendation, not an access restriction.
export const templateMatches=(t)=>Boolean(t&&t.isActive!==false&&!t.deletedAt);
export const isBuildingTemplate=(t,p,b)=>Boolean(p&&b&&t.projectId===p&&t.buildingId===b);
export function templateGroups(templates,p,b){const active=templates.filter(templateMatches);return {specific:active.filter(t=>isBuildingTemplate(t,p,b)),other:active.filter(t=>!isBuildingTemplate(t,p,b))};}
export const templateSourceDiffers=(t,p,b)=>Boolean(t?.type===TMV_TYPE&&p&&b&&!isBuildingTemplate(t,p,b));
// Retain the original 21 Excel columns. Check dates and photos are additional per-row data.
export const TMV_CHECKS=[12,13,14,15,16,17,18];
export const TMV_FIELD_LABELS={8:'Hot water inlet temp',9:'Hot water outlet temp',10:'Cold water temp',11:'Return temp',12:'TMV serviced',13:'Solenoid checked',14:'Cartridge checked',15:'Nozzle checked',16:'Descaled',17:'Disinfected',18:'Fail-safe test',19:'Works carried at location',20:'Notes'};
export function localCheckDate(date=new Date()){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
export function tmvCheckMark(value){const v=String(value??'').trim().toLowerCase();if(['✓','✔','☑','yes','☐ yes','pass','passed','true','tick'].includes(v))return '✓';if(['x','✗','✘','✕','×','no','☐ no','fail','failed','false','cross'].includes(v))return 'X';return '';}
export function setTmvCheck(draft,index,mark,date=localCheckDate()){if(!TMV_CHECKS.includes(index)||!['✓','X',''].includes(mark))return draft;const dates={...draft.dates};if(!mark)delete dates[index];else dates[index]=dates[index]||date;return {...draft,[index]:mark,dates};}
export function tmvPhotoList(draft){return Array.isArray(draft?.photos)?draft.photos.filter(v=>typeof v==='string'&&/^data:image\/(?:jpeg|png|webp|gif);base64,[a-z0-9+/=]+$/i.test(v)):[];}
export function tmvCells(sheet,row,values={},source=false){return source?row.cells:row.cells.map((v,c)=>{if(c<8)return v;const entry=values[row.row]||{};const val=entry[c]??'';return TMV_CHECKS.includes(c)&&val&&entry.dates?.[c]?`${val} · ${entry.dates[c]}`:val;});}
export function tmvEntryStarted(entry={}){return Array.from({length:13},(_,i)=>i+8).some(c=>String(entry[c]??'').trim()!=='')||tmvPhotoList(entry).length>0;}
export function tmvStarted(sheet,values={}){return sheet.rows.filter(r=>tmvEntryStarted(values[r.row])).length;}
export function filterTmvRows(sheet,values={},query='',floor='',state='all'){
 const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 return sheet.rows.filter(r=>{const text=[r.row,...r.cells.slice(0,8)].join(' ').toLowerCase();const started=tmvEntryStarted(values[r.row]);return (!floor||r.cells[2]===floor)&&terms.every(t=>text.includes(t))&&(state==='all'||(state==='recorded'?started:!started));});
}
export function tmvReportHtml(r,esc){const t=r.tmvSnapshot;const meta=r.tmvMeta||{};const values=r.tmvValues||{};const photos=t.rows.flatMap(row=>tmvPhotoList(values[row.row]).map((src,index)=>({src,row,index})));return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(r.title)}</title><style>@page{size:A3 landscape;margin:10mm}body{font:9px Arial;color:#222}h1{font-size:16px}table{border-collapse:collapse;width:100%;table-layout:fixed}th,td{border:1px solid #aab8bd;padding:4px;overflow-wrap:anywhere;vertical-align:top}th{background:#dceef4}thead{display:table-header-group}tr{break-inside:avoid}.meta{display:flex;gap:16px;flex-wrap:wrap;margin:12px 0}img.logo{width:160px}.photo-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.photo-grid figure{margin:0;break-inside:avoid}.photo-grid img{width:100%;height:160px;object-fit:contain}.photo-grid figcaption{font-size:11px;margin:4px 0 10px}</style></head><body><img class="logo" src="${typeof location!=='undefined'?location.origin:''}/jag-logo.png" alt="JAG"><h1>${esc(t.title)}</h1><p>${esc(t.subtitle)}</p><p><b>Inspection project:</b> ${esc(r.projectId?.name||r.projectName||r.projectId||'')} · <b>Inspection building:</b> ${esc(r.building?.name||r.buildingName||r.buildingId||'')}</p><p><b>Source workbook building:</b> ${esc(t.name)}${r.building?.name&&r.building.name!==t.name?' — verify source location/task records against the selected building before use.':''}</p><div class="meta">${t.meta.map((m,i)=>`<span><b>${esc(m)}:</b> ${esc(meta[i]||'')}</span>`).join('')}</div><table><thead><tr>${t.headers.map(h=>`<th>${esc(h)}</th>`).join('')}<th>Photos</th></tr></thead><tbody>${t.rows.map(row=>`<tr>${tmvCells(t,row,values).map(v=>`<td>${esc(v)}</td>`).join('')}<td>${tmvPhotoList(values[row.row]).length?`Row ${row.row} · ${tmvPhotoList(values[row.row]).length}`:''}</td></tr>`).join('')}</tbody></table>${photos.length?`<h2>TMV photo evidence</h2><div class="photo-grid">${photos.map(({src,row,index})=>`<figure><img src="${src}" alt="TMV evidence"><figcaption>Excel row ${row.row} · Photo ${index+1} · ${esc(row.cells[3])} · ${esc(row.cells[5])} · ${esc(row.cells[7])}</figcaption></figure>`).join('')}</div>`:''}</body></html>`;}
