// Local project hierarchy. Stable IDs prevent accidental reassignment on rename.
export const buildingSection=(id,tab='overview')=>`building~${id}~${tab}`;
export function parseBuildingSection(value){const m=/^building~([^~]+)~(overview|assets|inspections|insights|reports)$/.exec(value||'');return m?{id:m[1],tab:m[2]==='assets'?'overview':m[2]}:null;}
export const buildingsFor=(state,projectId)=>(state.buildings||[]).filter(b=>b.projectId===projectId&&!b.isArchived);
export function migrateBuildings(s){
 if(!Array.isArray(s.buildings))s.buildings=[];
 if(!Array.isArray(s.assets))s.assets=[];
 for(const r of [...s.inspections,...s.schedules]){
  // Unstarted appointments may deliberately have no project or building.
  if(s.schedules.includes(r)&&!r.inspectionId&&(r.projectId===null||r.buildingId===null)){r.projectId=r.projectId||null;r.buildingId=r.buildingId||null;continue;}
  if(!s.projects.some(p=>p._id===r.projectId)){
   const key='jag-legacy-unassigned';if(!s.projects.some(p=>p._id===key))s.projects.push({_id:key,id:key,workspaceId:'jag',name:'Unassigned legacy inspections',status:'active',type:'Maintenance',description:'Existing records without a project; review and organise as needed.'});r.projectId=key;
  }
  if(!s.buildings.some(b=>b._id===r.buildingId&&b.projectId===r.projectId)){
   const key=`legacy-building-${r.projectId}`;if(!s.buildings.some(b=>b._id===key))s.buildings.push({_id:key,id:key,projectId:r.projectId,name:'Existing inspections — building not specified',reference:'LEGACY',address:'',floors:'',description:'Existing records preserved without assuming a building location.',photos:[]});r.buildingId=key;
  }
 }
 return s;
}
export function requireBuilding(s,projectId,buildingId){if(!s.projects.some(p=>p._id===projectId))throw Error('Choose an existing project.');const b=buildingsFor(s,projectId).find(b=>b._id===buildingId);if(!b)throw Error('Choose a building belonging to this project.');return b;}

// The inspection picker lists all saved buildings in the selected project,
// including buildings without an assigned template or previous inspection.
export function buildingPickerOptions(rows,projectId){
 return (rows||[]).filter(b=>b.projectId===projectId&&!b.isArchived).slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),undefined,{numeric:true,sensitivity:'base'})||String(a._id).localeCompare(String(b._id)));
}

// Use the already-loaded project register immediately, then replace it with the
// authoritative local repository result. Never reuse another project's results.
export function resolveBuildingPicker(register,projectId,workspaceApiId,projectRows=[]){
 const current=register.projectId===projectId&&register.workspaceApiId===workspaceApiId;
 const ready=current&&register.status==='ready';
 const options=buildingPickerOptions(ready?register.rows:projectRows,projectId);
 return {options,ready,loading:Boolean(projectId&&workspaceApiId&&(!current||register.status==='idle'||register.status==='loading')),error:current?register.error:''};
}
