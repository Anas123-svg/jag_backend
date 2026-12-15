import {checklistNotice,templateWording} from './templateWording.js';
import {fcuTemplate, FCU_KIND} from './fcuInspection.js';
import { ahuChecklistTemplate } from './ahuChecklist.js';
import { ahuPpmTemplate, ahuPpmV2Sections } from './ahuPpm.js';
import { sampleSections } from './jagDemoSections.js';
import { TMV_TYPE, isTmvDemo, templateMatches, templateGroups } from './tmvPpm.js';

export const INSPECTION_TYPES = { TMV: 'TMV_PPM', AHU: 'AHU', FCU: FCU_KIND };
export const AHU_SUBTYPES = { PPM: 'AHU_PPM', CHECKLIST: 'AHU_CHECKLIST' };
export const INSPECTION_LABELS = { TMV_PPM: 'TMV PPM', AHU: 'AHU', AHU_PPM: 'AHU PPM', AHU_CHECKLIST: 'AHU checklist', [FCU_KIND]: 'FCU Inspection' };
const template = (id, kind, sections) => ({ id, _id:id, name:INSPECTION_LABELS[kind], inspectionKind:kind, type:'HXC_AUDIT', description:checklistNotice, sections, version:1, isActive:true, canEdit:true, allowWorkspaceEdit:true, reportConfig:{title:INSPECTION_LABELS[kind],subtitle:'',footerText:'JAG'} });
export const inspectionTypeTemplates = [
  template('jag-tmv-ppm', INSPECTION_TYPES.TMV, [structuredClone(sampleSections[0])]),
  ahuPpmTemplate,
  ahuChecklistTemplate,
  fcuTemplate,
];
export function inspectionKind(t) { return t?.type === TMV_TYPE ? INSPECTION_TYPES.TMV : t?.inspectionKind || ''; }
export function installInspectionTypes(s) {
  s.templates=s.templates.map(templateWording);
  for (const t of inspectionTypeTemplates) {
    const index=s.templates.findIndex(x=>x._id===t._id);
    if(index<0) s.templates.push(structuredClone(t));
    else if(t._id==='jag-ahu-checklist' && s.templates[index].version===1 && JSON.stringify(s.templates[index].sections)===JSON.stringify([sampleSections[2]])) {
      // Only upgrade the unmodified bundled checklist; never rewrite inspection snapshots.
      s.templates[index]={...s.templates[index],...structuredClone(t)};
    }
    else if(t._id==='jag-ahu-ppm' && s.templates[index].version===2 && JSON.stringify(s.templates[index].sections)===JSON.stringify(ahuPpmV2Sections)) {
      // Upgrade the stock v2 template, retaining all historic snapshots.
      s.templates[index]={...s.templates[index],...structuredClone(t)};
    }
    else if(t._id==='jag-ahu-ppm' && s.templates[index].version===1 && s.templates[index].sections?.length===1 && s.templates[index].sections[0]?.id==='ahu-ppm' && s.templates[index].sections[0]?.blocks?.length===8) {
      // Upgrade the bundled v1 demo only. Historic inspection snapshots stay intact.
      s.templates[index]={...s.templates[index],...structuredClone(t)};
    }
  }
  return s;
}
export function templatesForInspection(templates, projectId, buildingId, kind) {
  if (!projectId || !buildingId || !kind) return { specific:[], other:[], preferred:'' };
  const groups=templateGroups(templates.filter(t=>templateMatches(t)&&inspectionKind(t)===kind),projectId,buildingId);
  const preferred=groups.specific.length===1?groups.specific[0]._id:groups.specific.length?'' : groups.other.find(t=>!t.projectId&&!t.buildingId)?._id || (groups.other.length===1?groups.other[0]._id:'');
  return {...groups,preferred};
}

// Virtual folders keep assigned template IDs, versions and saved inspections intact.
export const TEMPLATE_FOLDERS = [
  { id: INSPECTION_TYPES.TMV, name: 'Monthly TMV PPM Record', description: 'Preventive Planned Maintenance (PPM)' },
  { id: AHU_SUBTYPES.PPM, name: 'AHU PPM', description: 'Air handling unit planned preventive maintenance' },
  { id: AHU_SUBTYPES.CHECKLIST, name: 'AHU checklist', description: 'Air handling unit inspection checklists' },
  { id: FCU_KIND, name: 'FCU', description: 'Fan coil unit inspection and maintenance' },
  { id: 'other', name: 'Other templates', description: 'General and existing inspection templates' },
];
export function templateFolders(templates, query='') {
  const search=query.trim().toLowerCase();
  return TEMPLATE_FOLDERS.map(folder=>{
    const all=templates.filter(t=>{
      if(t.type===TMV_TYPE && !templateMatches(t))return false;
      const kind=isTmvDemo(t)?'other':inspectionKind(t);
      return (TEMPLATE_FOLDERS.some(f=>f.id!=='other'&&f.id===kind)?kind:'other')===folder.id;
    });
    const matches=all.filter(t=>!search||[t.name,t.description,t.tmv?.name,t.tmv?.sheet,folder.name].some(value=>String(value||'').toLowerCase().includes(search)));
    return {...folder,total:all.length,templates:matches};
  }).filter(folder=>(folder.id!=='other'||folder.total>0)&&(!search||folder.templates.length>0));
}
