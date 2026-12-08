/** Keep HXC Rev 01 Section 12 in sync with actions raised against MI/MA items.
 *
 * Rows are stored as ordinary inspection answers, so Easy Fill, Document view,
 * offline sync, and existing PDF exports all use the same persisted values.
 * A hidden source ID owns each auto-created row; manually entered rows are
 * never overwritten or recycled. A linked row is removed when its source is
 * explicitly marked C or N/A; unrelated manual actions are retained.
 */
export const CORRECTIVE_PRIORITIES = Object.freeze(['High', 'Medium', 'Low']);
const TRACKER_ROW = /^action:(\d+):([a-zA-Z]+)$/;
const DEFAULT_ROWS = 11;
const MAX_ROWS = 200;
const raised = status => status === 'MI' || status === 'MA';
const clean = value => String(value ?? '').trim();
const statusOf = value => ({'minor issue':'MI','minor':'MI','major issue':'MA','major':'MA','compliant':'C','compliance':'C','not applicable':'N/A','na':'N/A'}[clean(value).toLowerCase()] || clean(value).toUpperCase());
const resolved = status => status === 'C' || status === 'N/A';

function collectIssues(sections, answers) {
  const candidates = [];
  const visit = block => {
    if (!block || !block.id) return;
    if (block.type === 'radio' && Array.isArray(block.options) && ((block.options.includes('MI') && block.options.includes('MA')) || (block.options.includes('Minor issue') && block.options.includes('Major issue')))) {
      candidates.push({ id: block.id, ref: clean(block.ref) || clean(block.id),
        label: clean(block.label), severity: statusOf(answers[block.id]), action: clean(answers[`${block.id}:action`]) });
    }
    (block.children || []).forEach(visit);
  };
  (sections || []).forEach(section => (section?.blocks || []).forEach(visit));
  return candidates;
}

function rowNumbers(answers) {
  return new Set(Object.keys(answers || {}).flatMap(key => {
    const match = TRACKER_ROW.exec(key);
    return match && Number(match[1]) >= 1 && Number(match[1]) <= MAX_ROWS ? [Number(match[1])] : [];
  }));
}

function autoFinding(issue) {
  const finding = `${issue.ref} · ${issue.label || 'Inspection finding'}`;
  // Do not invent an action while the inspector has only marked MI/MA.
  return issue.action ? `${finding}\nRequired action: ${issue.action}` : finding;
}

/** Remove only linked rows whose source is explicitly compliant or N/A.
 * Apply on read/export too, so older saved records do not show stale actions.
 * Remove the whole row, including metadata, and keep other row IDs stable.
 */
export function pruneResolvedCorrectiveActions(answers = {}) {
  const next = { ...answers };
  const removed = new Set();
  for (const index of rowNumbers(next)) {
    const sourceId = clean(next[`action:${index}:sourceId`]);
    if (sourceId && resolved(statusOf(next[sourceId]))) removed.add(index);
  }
  for (const key of Object.keys(next)) {
    const match = /^action:(\d+):/.exec(key);
    if (match && removed.has(Number(match[1]))) delete next[key];
  }
  return next;
}

/** Pure, deterministic, and idempotent: safe to use in every answer update. */
export function syncCorrectiveActions(sections, answers = {}) {
  const next = pruneResolvedCorrectiveActions(answers);
  delete next['actions:overflow'];
  const issues = collectIssues(sections, next);
  const byId = new Map(issues.map(issue => [issue.id, issue]));
  const tracked = new Map();
  for (const index of [...rowNumbers(next)].sort((a,b) => a - b)) {
    const sourceId = clean(next[`action:${index}:sourceId`]);
    if (sourceId && !tracked.has(sourceId)) tracked.set(sourceId, index);
  }
  const occupied = index => ['finding','priority','responsible','target','closeout','verified','sourceId','sourceRef'].some(field =>
    clean(next[`action:${index}:${field}`]));
  const set = (key, value) => { if (next[key] !== value) next[key] = value; };
  for (const issue of issues) {
    const existing = tracked.get(issue.id);
    const active = raised(issue.severity);
    if (!active && existing) {
      const note = 'The source item is no longer marked MI/MA. Review or close out this action; it has been retained for audit history.';
      set(`action:${existing}:review`, note);
      continue;
    }
    if (!active) continue;
    let index = existing;
    if (!index) {
      for (let candidate = 1; candidate <= MAX_ROWS; candidate++) {
        if (!occupied(candidate)) { index = candidate; break; }
      }
      if (!index) { set('actions:overflow', true); continue; }
      tracked.set(issue.id, index);
      set(`action:${index}:sourceId`, issue.id);
    }
    // Source reference stays separate so a manually edited finding still links
    // back to the original checklist item in the UI and exported report.
    set(`action:${index}:sourceRef`, issue.ref);
    const text = autoFinding(issue);
    const findingKey = `action:${index}:finding`;
    const previousAuto = clean(next[`action:${index}:autoText`]);
    const current = clean(next[findingKey]);
    // Clearing an action must not erase an earlier issued instruction from
    // the auditable tracker. Keep it for review until a replacement is entered.
    if (!issue.action && existing && previousAuto.includes('\nRequired action:')) {
      set(`action:${index}:review`, 'The source corrective action was cleared. Review the previously recorded action before closing it.');
      set(`action:${index}:severity`, issue.severity);
      continue;
    }
    // Preserve a custom edit in Section 12 instead of replacing the auditor's text.
    if (!current || current === previousAuto || !previousAuto && !existing) {
      set(findingKey, text);
      set(`action:${index}:review`, '');
    } else if (current === text) {
      set(`action:${index}:review`, '');
    } else {
      set(`action:${index}:review`, 'The source finding changed. Custom tracker text was preserved; review it for accuracy.');
    }
    set(`action:${index}:autoText`, text);
    set(`action:${index}:severity`, issue.severity);
    if (!issue.action && (!current || current === previousAuto || current === text)) {
      set(`action:${index}:review`, 'Corrective action details still need to be entered for this MI/MA finding.');
    }
  }
  // Existing automatically generated rows from deleted template items are retained.
  for (const [sourceId, index] of tracked) if (!byId.has(sourceId)) {
    set(`action:${index}:review`, 'The original inspection question is no longer in this template. Review this action.');
  }
  return next;
}

export function correctiveTrackerRows(answers = {}, startingRows = DEFAULT_ROWS) {
  const highest = Math.max(0, ...rowNumbers(answers));
  const extraRows = Number(answers?.['actions:extraRows'] || 0);
  const minimum = Math.max(DEFAULT_ROWS, Number(startingRows) || DEFAULT_ROWS);
  return Math.min(MAX_ROWS, Math.max(minimum, Number.isFinite(extraRows) ? DEFAULT_ROWS + Math.max(0, extraRows) : minimum, highest));
}

/** 11 action editors initially visible in Easy Fill. Manual extensions and
 * linked MI/MA findings increase that count, without changing saved row IDs.
 * A legacy snapshot that has 12 prepared rows can still render 12 in Document
 * mode until the inspector explicitly shows or adds row 12 in Easy Fill. */
export function correctiveEasyFillRows(answers = {}) {
  const explicit = Number(answers?.['actions:extraRows']);
  const requested = Number.isFinite(explicit) ? DEFAULT_ROWS + Math.max(0, Math.floor(explicit)) : DEFAULT_ROWS;
  const occupied = Math.max(0, ...rowNumbers(answers));
  return Math.min(MAX_ROWS, Math.max(DEFAULT_ROWS, requested, occupied));
}

export function correctiveTrackerStats(answers = {}) {
  const numbers = [...rowNumbers(answers)];
  return {
    linked: numbers.filter(n => clean(answers[`action:${n}:sourceId`])).length,
    needsReview: numbers.filter(n => clean(answers[`action:${n}:review`])).length,
    overflow: Boolean(answers['actions:overflow']),
  };
}

export function correctivePriorityOptions(value) {
  const current = clean(value);
  return current && !CORRECTIVE_PRIORITIES.includes(current) ? [...CORRECTIVE_PRIORITIES, current] : CORRECTIVE_PRIORITIES;
}
