/** Report evidence is included only for a current MI/MA finding with a real
 * corrective tracker row. References are shared by checklist and appendix. */
const clean = value => String(value ?? '').trim();
export const findingSeverity = value => ({ 'minor issue':'MI', minor:'MI', 'major issue':'MA', major:'MA' }[clean(value).toLowerCase()] || clean(value).toUpperCase());
const trackerField = /^action:(\d+):(finding|priority|responsible|target|closeout|verified|review)$/;
export const APPENDIX_PHOTO_LIMIT = 40;
export const actionPdfRef = index => `CA-${String(index).padStart(2, '0')}`;
export const photoPdfRef = ordinal => `A${String(ordinal).padStart(2, '0')}`;
export function reportTrackerNumbers(answers = {}) {
  return [...new Set(Object.keys(answers).flatMap(key => {
    const match = trackerField.exec(key);
    return match && Number(match[1]) >= 1 && Number(match[1]) <= 200 && clean(answers[key]) ? [Number(match[1])] : [];
  }))].sort((a,b) => a-b);
}
export function buildHxcPdfIndexes(sections = [], answers = {}, isAllowedPhoto = () => false, document = null) {
  const blocks = new Map();
  const visit = block => {
    if (!block?.id) return;
    if (!blocks.has(block.id)) blocks.set(block.id, block);
    (block.children || []).forEach(visit);
  };
  (sections || []).forEach(section => (section?.blocks || []).forEach(visit));
  const visitDocument = node => {
    if (node?.attrs?.fieldId) visit({ ...node.attrs.definition, id:node.attrs.fieldId, ...(node.type === 'hxcSignatureField' ? {type:'signature'} : {}) });
    (node?.content || []).forEach(visitDocument);
  };
  visitDocument(document);
  const bySourceId = new Map(), bySourceRef = new Map(), byRef = new Map();
  for (const block of blocks.values()) {
    const ref = clean(block.ref);
    if (ref) byRef.set(ref, [...(byRef.get(ref) || []), block.id]);
  }
  for (const number of reportTrackerNumbers(answers)) {
    const id = clean(answers[`action:${number}:sourceId`]);
    const ref = clean(answers[`action:${number}:sourceRef`]);
    if (id) { if (!bySourceId.has(id)) bySourceId.set(id, number); }
    else if (ref && byRef.get(ref)?.length === 1 && !bySourceRef.has(ref)) bySourceRef.set(ref, number);
  }
  const actionFor = block => {
    const n = bySourceId.get(block?.id) || (block?.ref && byRef.get(clean(block.ref))?.length === 1 ? bySourceRef.get(clean(block.ref)) : undefined);
    return n ? { number:n, ref:actionPdfRef(n), priority:clean(answers[`action:${n}:priority`]), severity:clean(answers[`action:${n}:severity`]) } : null;
  };
  const eligible = block => block?.type !== 'signature' && ['MI','MA'].includes(findingSeverity(answers[block?.id])) && !!actionFor(block);
  const appendixPhotos = [], byBlock = new Map();
  let omittedCount = 0;
  const seen = new Map();
  const addPhotos = (block, urls) => {
    if (!eligible(block) || !Array.isArray(urls)) return;
    const key = block.id, action = actionFor(block);
    const seenUrls = seen.get(key) || new Set(); seen.set(key, seenUrls);
    for (const [index,url] of urls.entries()) {
      if (!isAllowedPhoto(url) || seenUrls.has(url)) continue;
      seenUrls.add(url);
      if (appendixPhotos.length >= APPENDIX_PHOTO_LIMIT) { omittedCount += 1; continue; }
      const photo = { key,url,index,ref:photoPdfRef(appendixPhotos.length+1),actionRef:action.ref,itemRef:clean(block.ref)||key,label:clean(block.label||block.title),severity:findingSeverity(answers[key]) };
      appendixPhotos.push(photo);
      if (!byBlock.has(key)) byBlock.set(key, []);
      byBlock.get(key).push(photo);
    }
  };
  // Preserve original inspection order; allow older fields only with an explicit source ID.
  for (const key of Object.keys(answers)) {
    if (key.endsWith(':evidence:photos')) {
      const id = key.slice(0,-':evidence:photos'.length);
      if (!blocks.has(id) && bySourceId.has(id)) blocks.set(id,{id});
    }
  }
  for (const block of blocks.values()) {
    addPhotos(block, answers[`${block.id}:evidence:photos`]);
    if (typeof answers[`${block.id}:photo`] === 'string') addPhotos(block,[answers[`${block.id}:photo`]]);
  }
  // Legacy appendix uploads need an explicit item ID or unique checklist ref.
  // Unlinked images, signatures, and ambiguous references never qualify.
  for (const [key,value] of Object.entries(answers)) {
    const match = /^(appendix:A\d+):photo$/i.exec(key);
    if (!match) continue;
    const item = clean(answers[`${match[1]}:item`]);
    const id = blocks.has(item) ? item : byRef.get(item)?.length === 1 ? byRef.get(item)[0] : null;
    if (id) addPhotos(blocks.get(id),[value]);
  }
  return { byBlock, appendixPhotos, omittedCount, actionFor };
}
