// Stable workbook IDs must never change: existing inspections and TMV templates reference them.
export const GOSH_ID = 'jag-project-1';
const navigation='https://www.gosh.nhs.uk/patients-and-families/your-hospital-visit/finding-your-way-around-gosh/';
const travel='https://www.gosh.nhs.uk/patients-and-families/your-hospital-visit/travelling-to-gosh/';
const map='https://media.gosh.nhs.uk/documents/GOSH_Main_Map_December_2020_2Pages.pdf';
const oldMap='https://media.gosh.nhs.uk/documents/GOSH_Main_Map_June_18_2Pages_0.pdf';
const redevelopment='https://www.gosh.nhs.uk/about-us/redevelopment/completed-improvements-to-gosh/';
const cancer='https://www.gosh.nhs.uk/about-us/redevelopment/childrens-cancer-centre/childrens-cancer-centre-building-work/';
const contact='https://www.gosh.nhs.uk/about-us/contact-us/';
export const GOSH_BUILDINGS = [
 ['Morgan Stanley Clinical Building','MSCB','Clinical','Publicly listed','Main clinical building, part of the Mittal Children’s Medical Centre.','Guilford Street, London WC1N 1EH, United Kingdom',navigation],
 ['Octav Botnar Wing','OBW','Clinical','Publicly listed','Clinical wing.','',navigation],
 ['Main Nurses Home','Main Nurses Home','Support','Publicly listed','Hospital support building.','',map],
 ['Long Yard Nursery','Long Yard Nursery','Support','Verify with JAG','Recorded in the existing maintenance workbook. Current scope and details require confirmation.','',''],
 ['Southwood Building','Southwood Building','Clinical','Publicly listed','Clinical building listed by GOSH.','',navigation],
 ['Italian Building','Italian Building','Clinical','Publicly listed','Historic Italian Hospital building, now housing the Sight and Sound Centre. Retains the original workbook ID.','',redevelopment],
 ['Barclay House','Barclay House','Support','Verify with JAG','Named on the 2020 GOSH site map; confirm current use and contract scope.','',map],
 ['Premier Inn Clinical Building (PICB)','PICB','Clinical','Publicly listed','Clinical building within the Mittal Children’s Medical Centre.','',map],
 ['Variety Club Building','VCB','Clinical','Publicly listed','Clinical building listed by GOSH.','',map],
 ['Weston House','Weston House','Support','Verify with JAG','Named on the 2020 GOSH site map; confirm current use and contract scope.','',map],
 ['West Link','West Link','Support','Verify with JAG','Existing maintenance workbook location; confirm whether JAG treats this as a separate building.','',''],
 ['Zayed Centre for Research into Rare Disease in Children (ZCR)','ZCR','Research / clinical','Publicly listed','Research and outpatient facility opened in 2019.','Guilford Street, London, United Kingdom',redevelopment],
 ['Royal London Hospital for Integrated Medicine','RLHIM','Clinical','Publicly listed','Publicly listed GOSH outpatient location. Confirm JAG maintenance responsibility.','',navigation],
 ['Paul O’Gorman Building','POG','Support','Verify with JAG','Named on the 2020 GOSH map; current use and contract scope unverified.','',map],
 ['Camelia Botnar Laboratories','CBL','Laboratory','Verify with JAG','Named on the 2020 GOSH map; current use and contract scope unverified.','',map],
 ['Frontage Building','FRONTAGE','Historical','Historical / closed','Former building closed for the Children’s Cancer Centre redevelopment. Retained for historical reference.','', 'https://www.gosh.nhs.uk/news/creating-new-homes-for-gosh-services-based-in-the-frontage-building/',true],
 ['Children’s Cancer Centre','CCC','Development','Under construction','Redevelopment project; not assumed to be a commissioned maintenance location.','',cancer,true],
 ['Ormond House','ORMOND','Support','Verify with JAG','Listed on the 2018 hospital map; current use and contract scope unverified.','',oldMap,true],
].map(([name,reference,category,estateStatus,description,address,sourceUrl,isArchived=false],i)=>Object.freeze({_id:`gosh-building-${i+1}`,id:`gosh-building-${i+1}`,projectId:GOSH_ID,name,reference,category,estateStatus,description,address,sourceUrl,isArchived,...(isArchived?{registerCleared:true}:{})}));
// The TMV worksheet references identify buildings independently of tab order.
// Further estate and AHU locations have no TMV sheet.
const tmvReferences = new Set([
 'MSCB', 'OBW', 'Main Nurses Home', 'Long Yard Nursery', 'Southwood Building',
 'Italian Building', 'Barclay House', 'PICB', 'VCB', 'Weston House', 'West Link', 'ZCR',
]);
export const GOSH_TMV_BUILDINGS = GOSH_BUILDINGS.filter(b=>tmvReferences.has(b.reference));
const normalise = value=>String(value||'').trim().toLowerCase().replace(/\s+/g,' ');

export function goshBuildingFor(buildings, source) {
 const rows = buildings.filter(b=>b.projectId===GOSH_ID);
 const linked = rows.find(b=>b._id===source._id || b.id===source.id);
 if (linked) return linked;
 // An earlier import may have kept an existing manual ID. Never borrow
 // another registered building just because its display name was edited.
 const aliases = [source.name, source.reference].map(normalise);
 const candidates = rows.filter(b=>!GOSH_BUILDINGS.some(item=>item._id===b._id ||
  (item!==source && [item.reference,item.name].map(normalise).includes(normalise(b.reference)))));
 return candidates.find(b=>aliases.includes(normalise(b.reference)))
     || candidates.find(b=>aliases.includes(normalise(b.name)));
}

// Archive only empty duplicate aliases. Keep every original ID and never
// remove a building with linked records, photos or its own site details.
export function archiveEmptyTmvDuplicates(s) {
 const linked = new Set([...(s.inspections||[]),...(s.schedules||[]),...(s.assets||[]),...s.templates].map(row=>row.buildingId));
 for(const source of GOSH_TMV_BUILDINGS){
  const primary=goshBuildingFor(s.buildings,source);
  if(!primary || primary.isArchived)continue;
  const aliases=[source.name,source.reference].map(normalise);
  for(const b of s.buildings){
   if(b===primary || b.projectId!==GOSH_ID || b.isArchived || linked.has(b._id))continue;
   if(GOSH_BUILDINGS.some(item=>item._id===b._id))continue;
   if(!aliases.includes(normalise(b.name)) || (b.reference&&!aliases.includes(normalise(b.reference))))continue;
   if(b.photos?.length || b.address || b.floors || b.description || b.category || b.sourceUrl)continue;
   b.isArchived=true;
  }
 }
}

export function hasTmvWorkbook(projectId, buildings, buildingId) {
 return projectId!==GOSH_ID || GOSH_TMV_BUILDINGS.some(source=>
   goshBuildingFor(buildings,source)?._id===buildingId);
}

const defaults={clientName:'Great Ormond Street Hospital for Children NHS Foundation Trust',address:'Great Ormond Street, London WC1N 3JH, United Kingdom',description:'Specialist children’s hospital in London, established in 1852. JAG project register for planned and reactive mechanical maintenance; actual contract scope and asset inventory require JAG confirmation.',type:'Maintenance',code:'GOSH',city:'London',region:'Greater London',postalCode:'WC1N 3JH',country:'United Kingdom',website:'https://www.gosh.nhs.uk/',sitePhone:'+44 20 7405 9200',accessInstructions:'Confirm contractor access and appointment arrangements with the hospital estates team before attending.',safetyNotes:'Follow hospital-approved permits, infection prevention procedures and site induction. Confirm requirements with JAG and the estates team.',sourceUrls:[navigation,travel,contact,redevelopment,cancer,map],contractor:'JAG Mechanical Building Services Ltd'};
export function installGoshBuildings(s){
 if(!Array.isArray(s.buildings))s.buildings=[];
 let project=s.projects.find(p=>p._id===GOSH_ID);
 if(!project){project={_id:GOSH_ID,id:GOSH_ID,workspaceId:'jag',status:'active',name:'Great Ormond Street Hospital'};s.projects.push(project);}
 // Versioned one-time enrichment: subsequent user edits/archives survive restarts.
 if(s.goshEstateSeedVersion===1){
  // Restore missing workbook buildings before legacy records are reassigned.
  for(const building of GOSH_TMV_BUILDINGS){
   if(!goshBuildingFor(s.buildings,building))s.buildings.push({...building,floors:'',photos:[]});
  }
  return s;
 }
 if(!project.name||project.name==='Great Ormond Street Hospital (Demo)')project.name='Great Ormond Street Hospital';
 if(['London','London — illustrative site'].includes(project.address))project.address='';
 if(['Hospital building maintenance project.','Monthly TMV PPM — building records imported from the supplied workbook.'].includes(project.description))project.description='';
 if(project.clientName==='Great Ormond Street Hospital')project.clientName='';
 for(const [key,value] of Object.entries(defaults))if(project[key]==null||project[key]==='')project[key]=structuredClone(value);
 for(const building of GOSH_BUILDINGS){
  const existing=s.buildings.find(b=>b._id===building._id||b.id===building.id);
  if(existing){existing._id=building._id;existing.id=building.id;existing.projectId=GOSH_ID;
   if(/^\d+ workbook asset\/task records$/.test(existing.description||''))existing.description='';
   for(const [key,value] of Object.entries(building))if(existing[key]==null||existing[key]==='')existing[key]=value;
  }else{
   // A manually added matching name/reference must not create a duplicate; preserve its ID.
   const match=goshBuildingFor(s.buildings,building);
   if(match){for(const key of ['category','estateStatus','sourceUrl','description','address'])if(!match[key])match[key]=building[key];}
   else s.buildings.push({...building,floors:'',photos:[]});
  }
 }
 s.goshEstateSeedVersion=1;
 return s;
}
