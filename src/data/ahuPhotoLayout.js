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

const oldComment = 'ahu-section-after-comments';
export function hasAfterPhotoNotes(answers = {}) {
  return Boolean(answers?.[oldComment] || answers?.[`${oldComment}:question:photos`]?.length);
}

export function ahuPhotoSections(sections, keepAfterNotes = false) {
  const after = sections.find(s => s?.id === 'ahu-section-after');
  const id = 'ahu-section-strainers';
  // An offline creation can sync after the server has adopted the new template.
  if (!after && keepAfterNotes) {
    const notes = {id:'ahu-section-after',title:'Notes on photos after cleaning',blocks:[ahuSectionComment('ahu-section-after')]};
    return sections.flatMap(s => s?.id === id ? [notes,s] : [s]);
  }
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
  const notes = {...after,title:'Notes on photos after cleaning',blocks:after.blocks.filter(b => b.id === oldComment)};
  return paired.flatMap(s => s === after ? (keepAfterNotes ? [notes,strainers] : [strainers]) : [s]);
}
