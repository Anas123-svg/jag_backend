// The v2 source and existing v3 snapshots keep their original field IDs.
// Pair each saved photo with its own before-clean or old-filter photo.
const photoPairs = new Map([
  ...['louvres','return','damper','fan','blades','motor','cooling-down',
      'cooling-up','trap','heater-down','heater-up'].map(name => [`ahu-${name}-before`,`ahu-${name}-after`]),
  ['ahu-old-primary','ahu-new-primary'],
  ['ahu-old-secondary','ahu-new-secondary'],
]);

export const strainerPhotos = [
  ['chilled-water-before','Chilled water strainer before cleaning'],
  ['chilled-water-after','Chilled water strainer after cleaning'],
  ['heat-before','Heat strainer before cleaning'],
  ['heat-after','Heat strainer after cleaning'],
].map(([name,label]) => ({id:`ahu-strainer-${name}`,label,type:'photo',required:false,multiple:true}));

export const ahuSectionComment = id => ({id:`${id}-comments`,label:'Section comments',type:'textarea',required:false,sectionComment:true});

const afterId='ahu-section-after';
const restartId='ahu-section-restart';
const oldComment=afterId+'-comments';
const restartComment=restartId+'-comments';
function hasSavedNote(answers,key) {
  return Boolean(answers?.[key]?.trim?.() || answers?.[key+':question:photos']?.length);
}
export const hasAfterPhotoNotes = answers => hasSavedNote(answers,oldComment);
export const hasRestartNotes = answers => hasSavedNote(answers,restartComment);

// Move the original blocks, keeping the answer, colour and evidence keys used
// by stored inspections. Never discard an unfamiliar or incomplete section.
function placeRestartReadings(sections) {
  const restart=sections.find(s=>s?.id===restartId);
  if(!restart)return sections;
  const primary=sections.find(s=>s?.id==='ahu-section-prefilters');
  const secondary=sections.find(s=>s?.id==='ahu-section-secondary');
  const blocks=restart.blocks;
  if(!Array.isArray(blocks)||!primary?.blocks?.some(b=>b.id==='ahu-primary-condition')||
     !secondary?.blocks?.some(b=>b.id==='ahu-secondary-condition'))return sections;
  const fields=new Map(blocks.map(b=>[b?.id,b]));
  const readings=['ahu-primary-restart','ahu-primary-restart-gauge','ahu-secondary-restart'];
  if(blocks.length!==readings.length+Number(fields.has(restartComment))||
     readings.some(id=>!fields.has(id))||
     sections.some(s=>s!==restart&&s?.blocks?.some(b=>readings.includes(b?.id))))return sections;
  const [reading,gauge,secondaryReading]=readings.map(id=>fields.get(id));
  return sections.filter(s=>s!==restart).map(s=>{
    if(s!==primary&&s!==secondary)return s;
    const anchor=s===primary?'ahu-primary-condition':'ahu-secondary-condition';
    const index=s.blocks.findIndex(b=>b.id===anchor)+1;
    const updated=s.blocks.slice();
    updated.splice(index,0,...(s===primary?[reading,gauge]:[secondaryReading]));
    return {...s,blocks:updated};
  });
}

export function ahuPhotoSections(sections,keepAfterNotes=false,keepRestartNotes=false) {
  const hasAssessment=sections.some(s=>s?.id==='ahu-section-assessment'&&Array.isArray(s.blocks));
  // Keep the source section if a custom snapshot has no home for its notes.
  const paired=keepAfterNotes&&!hasAssessment ? sections : pairPhotos(sections);
  const layout=keepRestartNotes&&!hasAssessment ? paired : placeRestartReadings(paired);
  if(!hasAssessment||(!keepAfterNotes&&!keepRestartNotes))return layout;
  const assessment=layout.find(s=>s?.id==='ahu-section-assessment');

  // These observations can cover multiple questions. Keep their original answer
  // and photo keys together under Final assessment, even after an offline sync.
  const notes=[];
  function addNote(sectionId,label) {
    const note=ahuSectionComment(sectionId);
    if(layout.some(s=>s?.id===sectionId||s?.blocks?.some(b=>b.id===note.id)))return;
    notes.push({...note,label});
  }
  if(keepAfterNotes)addNote(afterId,'Notes on photos after cleaning');
  if(keepRestartNotes)addNote(restartId,'Comments after restart');
  if(!notes.length)return layout;
  const blocks=assessment.blocks.slice();
  blocks.splice(blocks.findIndex(b=>b.id==='ahu-final-notes')+1,0,...notes);
  return layout.map(s=>s===assessment?{...s,blocks}:s);
}

function pairPhotos(sections) {
  const after = sections.find(s => s?.id === afterId);
  const id = 'ahu-section-strainers';
  if (!['After Photos','Photos after cleaning'].includes(after?.title) || !Array.isArray(after.blocks) || sections.some(s => s?.id === id)) return sections;

  const photos = after.blocks.filter(b => b?.id !== oldComment);
  const remaining = new Map(photos.map(b => [b?.id,b]));
  if (remaining.size !== photos.length || photos.some(b => !b?.id || b.type !== 'photo')) return sections;

  const paired = sections.map(s => {
    if (s === after || !Array.isArray(s?.blocks)) return s;
    const blocks = s.blocks.flatMap(b => {
      const match = b?.type === 'photo' && remaining.get(photoPairs.get(b.id));
      if (!match) return [b];
      remaining.delete(match.id);
      return [b,match];
    });
    return blocks.length === s.blocks.length ? s : {...s,blocks};
  });
  // Leave custom or incomplete snapshots intact if any field could be lost.
  if (remaining.size) return sections;
  const strainers = {id,title:'Strainers',description:'',sourcePages:'',
    blocks:[...strainerPhotos.map(b => ({...b})),ahuSectionComment(id)]};
  return paired.map(s => s === after ? strainers : s);
}
