import {ahuSectionWording} from './ahuPpmWording.js';
import {ahuPhotoSections} from './ahuPhotoLayout.js';

// Only replace the old built-in labels. Keep custom copy and saved answers intact.
const builtIns = new Set(['jag-ppm','jag-tmv-ppm','jag-ahu-ppm','jag-ahu-checklist','jag-fcu-inspection']);
const oldAhuTitle = /^HTM 03-01(?: ·)? Twelve[ -]month inspection$/i;
const oldAhuDescription = /^HTM 03-01 Twelve Month Inspection — reconstructed from supplied inspection report \(page 34 unavailable\)\.$/i;
const oldFcuKey = /^Key: (?:S = )?Satisfactory \/ (?:U = )?Unsatisfactory \/ N\/A = Not applicable\. Record untested items and reasons in comments\. Follow RAMS, safe isolation and GOSH infection control requirements\.$/;
const oldChecklist = /^Illustrative demo checks? — verify against approved JAG procedures\.$/;
export const ahuDescription = 'Planned preventive maintenance for air handling units';
export const checklistNotice = 'Verify against approved JAG procedures.';

export function sectionWording(section) {
  const original = legacySectionWording(section);
  return typeof original?.id === 'string' && original.id.startsWith('ahu-section-') ? ahuSectionWording(original) : original;
}

// Keep the v2 stock comparison in installInspectionTypes stable. The form
// and report apply the latest wording to saved sections at display time.
function legacySectionWording(section) {
  if (section?.id === 'ahu-section-coils' && Array.isArray(section.blocks)) {
    const old = section.blocks.find(b => b?.id === 'ahu-heater-down-before' && b.label === 'Heater Battery down steam before clean.');
    if (old) return {...section, blocks:section.blocks.map(b => b === old ? {...b, label:'Heater Battery down stream before clean.'} : b)};
  }
  if (section?.id === 'ahu-section-details' && oldAhuTitle.test(section.title))
    return {...section, title:'Inspection details'};
  if (section?.id === 'fcu-section-asset' && oldFcuKey.test(String(section.description || '').replace(/\s+/g,' ').trim()))
    return {...section, description:''};
  if (/^section-[123]$/.test(section?.id) && oldChecklist.test(section.description))
    return {...section, description:checklistNotice};
  return section;
}

export function reportWording(config) {
  if (!config) return config;
  const updated = {...config};
  if (oldAhuTitle.test(config.subtitle) || config.subtitle === 'Illustrative demo checklist') updated.subtitle = '';
  if (config.footerText === 'JAG · DEMO') updated.footerText = 'JAG';
  return updated;
}

export function templateWording(template) {
  if (!builtIns.has(template?._id || template?.id)) return template;
  const updated = {...template};
  if (template.name === 'JAG PPM demo inspection') updated.name = 'JAG PPM inspection';
  if (oldAhuDescription.test(template.description) || template.description === 'Air handling unit planned preventive maintenance.') updated.description = ahuDescription;
  if (template.description === 'Illustrative demo checklist — verify against approved JAG procedures.'
      || template.description === 'Illustrative maintenance checklist — not an approved JAG procedure.')
    updated.description = checklistNotice;
  if (template.reportConfig) updated.reportConfig = reportWording(template.reportConfig);
  if (Array.isArray(template.sections)) {
    const legacyAhu = (template._id || template.id) === 'jag-ahu-ppm' && template.version === 2;
    updated.sections = template.sections.map(legacyAhu ? legacySectionWording : sectionWording);
    if ((template._id || template.id) === 'jag-ahu-ppm' && template.version === 3)
      updated.sections = ahuPhotoSections(updated.sections);
  }
  return updated;
}
