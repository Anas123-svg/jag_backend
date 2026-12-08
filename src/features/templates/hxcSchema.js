import { hxcTemplate } from '../hxc/hxcTemplate.js';

export const createBlockId = () => 'block-' + (globalThis.crypto?.randomUUID?.() || (Date.now().toString(36) + Math.random().toString(36).slice(2)));
export const INPUT_TYPES = [
  ['radio','Radio choice'], ['checkbox','Checkbox list'], ['select','Dropdown'], ['text','Short text'],
  ['textarea','Long text'], ['number','Number'], ['date','Date'], ['time','Time'], ['email','Email'],
  ['signature','Digital signature'], ['photo','Photo upload'], ['divider','Divider'],
  ['table','Table'], ['richtext','Formatted document text'], ['row','Row'], ['columns','Columns'], ['heading','Heading'], ['paragraph','Description'], ['list','Bullet list']
];
export const HXC_COMPLIANCE_OPTIONS = ['C', 'MI', 'MA', 'N/A'];
export const DEFAULT_HXC_SCHEMA = hxcTemplate.map(section => ({
  id: 'section-' + section.id,
  title: section.title,
  description: '',
  blocks: section.items.map(item => ({
    id: 'hxc-' + item.id,
    ref: item.ref?.startsWith('Additional') ? '' : (item.ref || ''),
    type: 'radio',
    label: item.requirement,
    help: item.evidenceHint || '',
    evidenceHint: item.evidenceHint || '',
    required: true,
    options: [...HXC_COMPLIANCE_OPTIONS],
  })),
}));
export const cloneSchema = schema => JSON.parse(JSON.stringify(schema));
const originalItems = new Map(DEFAULT_HXC_SCHEMA.flatMap(s => s.blocks.map(b => [b.id, b])));
/** Keep all user-edited questions while adding report-specific metadata to older saved templates. */
export const getHxcSchema = template => {
  if (!Array.isArray(template?.schema) || !template.schema.length) return cloneSchema(DEFAULT_HXC_SCHEMA);
  return cloneSchema(template.schema).filter(section => section && typeof section === 'object').map(section => ({
    ...section,
    blocks: (Array.isArray(section.blocks) ? section.blocks : []).filter(block => block && typeof block === 'object').map(block => {
      const original = originalItems.get(block.id);
      return original ? { ...block, ref: block.ref ?? original.ref, evidenceHint: block.evidenceHint ?? block.help ?? original.evidenceHint } : block;
    }),
  }));
};
export const newBlock = (type = 'radio') => ({
  id: createBlockId(), type,
  label: type === 'richtext' ? 'Document content' : type === 'heading' ? 'Section heading' : type === 'paragraph' ? 'Description text' : type === 'signature' ? 'Signature' : type === 'photo' ? 'Photo evidence' : type === 'divider' ? 'Section divider' : 'New question',
  help: '', ref: '', evidenceHint: '', required: false,
  ...(type === 'richtext' ? { html: '<p>Type your formatted document content here.</p>' } : {}),
  ...(type === 'radio' ? { options: [...HXC_COMPLIANCE_OPTIONS] } : {}),
  ...(['checkbox','select'].includes(type) ? { options: ['Option 1', 'Option 2'] } : {}),
  ...(type === 'list' ? { options: ['First item', 'Second item'] } : {}),
  ...(type === 'table' ? { columns: ['Item', 'Details'], rows: 1 } : {}),
  ...(['row','columns'].includes(type) ? { children: [newBlock('text'), newBlock('text')] } : {}),
});
export const formBlocks = blocks => (Array.isArray(blocks) ? blocks : []).flatMap(block => block && typeof block === 'object' ? [block, ...formBlocks(block.children)] : []);
export const countQuestions = schema => (schema || []).reduce((n, s) => n + formBlocks(s.blocks).filter(b => !['heading','paragraph','list','row','columns','divider','richtext'].includes(b.type)).length, 0);
export const editableTypes = new Set(INPUT_TYPES.map(([type]) => type));
export function validateSchema(schema, { allowEmpty = false } = {}) {
  if (!Array.isArray(schema) || (!allowEmpty && !schema.length)) return 'Add at least one section.';
  const ids = new Set();
  for (const s of schema) {
    if (!s.id || ids.has(s.id)) return 'Section identifiers must be unique.';
    ids.add(s.id);
    if (!s.title?.trim()) return 'Each section needs a title.';
    for (const b of formBlocks(s.blocks)) {
      if (!b.id || ids.has(b.id)) return 'Question identifiers must be unique.';
      ids.add(b.id);
      if (!editableTypes.has(b.type)) return 'A question has an unsupported type.';
      if (!b.label?.trim()) return 'Every question and layout block needs a label.';
      if (['radio','checkbox','select'].includes(b.type) && !(b.options || []).some(x => x.trim())) return 'Choice questions need options.';
      if (b.type === 'table' && !(b.columns || []).some(x => x.trim())) return 'Tables need a column.';
    }
  }
  return '';
}
export const isComplianceBlock = b => b?.type === 'radio' && (
  ['C','MI','MA'].every(v => (b.options || []).includes(v)) ||
  ['Compliant','Minor issue','Major issue'].every(v => (b.options || []).includes(v))
);
export const normalizeCompliance = value => ({'Compliant':'C','Minor issue':'MI','Major issue':'MA'}[value] || value);
export function completionStats(schema, answers) {
  const questions = (Array.isArray(schema) ? schema : []).filter(Boolean).flatMap(s => formBlocks(s.blocks)).filter(b => !['heading','paragraph','list','row','columns','divider','richtext'].includes(b.type));
  return { total: questions.length, answered: questions.filter(b => {
    const a = answers?.[b.id];
    return Array.isArray(a) ? a.length > 0 : a !== '' && a !== null && a !== undefined;
  }).length };
}
/** HXC automatic scoring, intentionally replacing the original auditor-entered
 * section score. This transparent rubric is a product choice, not a requirement
 * of the source Word document: C=10, MI=5, MA=0, N/A excluded. Unanswered items
 * are never presumed compliant. Until every item is answered, scores are provisional.
 */
export const HXC_ITEM_SCORE_WEIGHTS = Object.freeze({ C: 10, MI: 5, MA: 0 });
export const HXC_AUTOMATIC_SCORING_DESCRIPTION =
  'Section scores calculate automatically: C = 10, MI = 5, MA = 0; N/A is excluded. Unanswered checks are not counted and results remain provisional until every check is assessed.';
const roundSectionScore = score => Math.round((score + Number.EPSILON) * 10) / 10;
export function sectionAutoScore(section, answers = {}) {
  const blocks = formBlocks(section?.blocks || []).filter(isComplianceBlock);
  if (!blocks.length) return null; // Non-HXC sections keep their existing scoring behavior.
  const statuses = blocks.map(b => normalizeCompliance(answers?.[b.id] ?? ''));
  const assessed = statuses.filter(value => value === 'N/A' || Object.hasOwn(HXC_ITEM_SCORE_WEIGHTS, value));
  const values = assessed.filter(value => value !== 'N/A');
  const complete = assessed.length === blocks.length;
  const score = values.length ? roundSectionScore(values.reduce((sum, status) => sum + HXC_ITEM_SCORE_WEIGHTS[status], 0) / values.length) : null;
  return {
    score, total: blocks.length, answered: assessed.length, applicable: values.length,
    complete, provisional: !complete, notApplicable: complete && !values.length,
    // Never reuse a stale manually entered section score when there are no answers.
    value: score == null ? (complete ? 'N/A' : '') : score.toFixed(1),
  };
}

/** Derive values for display, PDF and persistence from the *same* selections.
 * Do not mutate the saved template or the caller's answers object. */
export function withAutomaticHxcScores(schema = [], answers = {}) {
  const derived = { ...answers };
  schema.forEach(section => {
    const calculated = sectionAutoScore(section, answers);
    if (calculated) derived[`section:${section.id}:score`] = calculated.value;
  });
  const score = complianceScore(schema, derived);
  derived['computed:score'] = score == null ? '' : `${score}%`;
  derived['computed:rating'] = overallRating(score);
  return derived;
}

/** Overall score is the arithmetic mean of applicable section scores, as a
 * percentage. An all-N/A section is omitted. A partly completed section is
 * provisional and contributes only its assessed, applicable items. */
export function complianceScore(schema = [], answers = {}) {
  const scores = schema.map(section => {
    const automatic = sectionAutoScore(section, answers);
    const value = automatic ? automatic.value : answers?.[`section:${section.id}:score`];
    return value !== '' && value !== 'N/A' && value != null && Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 10 ? Number(value) : null;
  }).filter(value => value != null);
  return scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length * 10) : null;
}
export function overallRating(score) {
  if (score == null) return 'Not scored';
  if (score >= 90) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Improvement required';
  if (score >= 30) return 'Unsatisfactory';
  return 'Immediate intervention';
}
export function validateCompletedHxc(schema, answers) {
  for (const section of schema) {
    const automatic = sectionAutoScore(section, answers);
    if (automatic && !automatic.complete) return `Complete all compliance selections in ${section.title} before submitting.`;
    if (!automatic) {
      const score = answers?.[`section:${section.id}:score`];
      if (score === '' || score == null || (score !== 'N/A' && (Number.isNaN(Number(score)) || Number(score) < 0 || Number(score) > 10))) {
        return `Enter the 0–10 score (or N/A) for ${section.title}.`;
      }
    }
    for (const block of formBlocks(section.blocks)) {
      if (!block.required || ['heading','paragraph','list','row','columns','divider'].includes(block.type)) continue;
      const v = answers?.[block.id];
      if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return `Complete the required check: ${block.label}.`;
      if (isComplianceBlock(block) && ['MI','MA'].includes(normalizeCompliance(v)) && !String(answers?.[`${block.id}:action`] || '').trim()) return `Add a corrective-action reference for ${block.ref || block.label}.`;
    }
  }
  if (complianceScore(schema, answers) == null) return 'At least one applicable compliance selection is needed to calculate overall compliance.';
  return '';
}
