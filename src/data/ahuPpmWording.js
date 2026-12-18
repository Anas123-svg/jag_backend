// Match both the ID and the exact original wording. Never apply case
// changes to a site's custom labels or to an engineer's answers.
export const ahuReportTitle = 'Air handling unit (AHU) PPM';
export const ahuAccessLabel = 'Not accessible';

const titles = new Map([
  ['ahu-section-readings', ["Readings before switch off", "Readings before shutdown"]],
  ['ahu-section-dampers', ["Isolation Dampers", "Isolation dampers"]],
  ['ahu-section-viewing', ["Viewing Ports, doors and access panels — Viewing ports", "Viewing ports, doors and access panels"]],
  ['ahu-section-internal-light', ["Internal Lighting", "Internal lighting"]],
  ['ahu-section-prefilters', ["Filters — Pre Filters", "Prefilters"]],
  ['ahu-section-secondary', ["Secondary Filters", "Secondary filters"]],
  ['ahu-section-return-filters', ["Return Filters", "Return filters"]],
  ['ahu-section-fans', ["Fan and Motors", "Fan and motors"]],
  ['ahu-section-coils', ["Frost, heating and cooling coils.", "Frost, heating and cooling coils"]],
  ['ahu-section-after', ["After Photos", "Photos after cleaning"]],
]);
const instructions = new Map([
  ['ahu-section-readings', ["Take readings before switching off and isolating AHU.", "Take the readings before switching off and isolating the AHU."]],
  ['ahu-section-isolation', ["Now switch off unit and begin inspection and clean.", "Switch off the unit, then inspect and clean it."]],
]);
const labels = new Map([
  ['ahu-unit', ["Air Handling Unit", "Air handling unit"]],
  ['ahu-plant-room', ["Plant room/area", "Plant room or area"]],
  ['ahu-engineer', ["Engineers Name", "Engineer's name"]],
  ['ahu-start', ["Engineer Start Date and Time", "Engineer's start date and time"]],
  ['ahu-label', ["AHU Label", "AHU label"]],
  ['ahu-location', ["Photo of AHU and surrounding area", "Photo of the AHU and surrounding area"]],
  ['ahu-lighting', ["Is there adequate lighting in plant area?", "Is there adequate lighting in the plant area?"]],
  ['ahu-secure', ["Is plant area secure from unauthorized access?", "Is the plant area secure against unauthorised access?"]],
  ['ahu-debris', ["Is plant area free from debris?", "Is the plant area free of debris?"]],
  ['ahu-inverter-photo', ["Inverter reading", "Photo of the inverter reading"]],
  ['ahu-secondary-gauge', ["Secondary Filter Gauge", "Secondary filter gauge"]],
  ['ahu-locked', ["Unit Locked off", "Is the unit locked off?"]],
  ['ahu-louvre-clear', ["Louvre and Vermin Guard Clear of any contamination?", "Are the louvre and vermin guard free of contamination?"]],
  ['ahu-louvres-before', ["Louvres Before Clean", "Louvres before cleaning"]],
  ['ahu-intake-duct', ["Intake Duct Work in Good Condition?", "Is the intake ductwork in good condition?"]],
  ['ahu-return-duct', ["Return duct in good condition?", "Is the return duct in good condition?"]],
  ['ahu-return-before', ["Return duct work", "Return ductwork before cleaning"]],
  ['ahu-damper-operation', ["Do the Dampers operate correctly?", "Do the dampers operate correctly?"]],
  ['ahu-damper-before', ["Damper before clean", "Damper before cleaning"]],
  ['ahu-seals', ["Are seals in good condition?", "Are the seals in good condition?"]],
  ['ahu-windows', ["Are windows clean?", "Are the windows clean?"]],
  ['ahu-doors', ["Are doors secure, in good condition and all locks operating?", "Are the doors secure and in good condition, and do all the locks work?"]],
  ['ahu-lighting-issue', ["Internal lighting - what is the issue?", "What is the issue with the internal lighting?"]],
  ['ahu-lamps-replaced', ["Have lamps been replaced, how many, and are they operational?", "Have any lamps been replaced? If so, how many were replaced and do they work?"]],
  ['ahu-lamp-issue', ["Lamp replacement - what is the issue?", "What is the issue with the lamp replacement?"]],
  ['ahu-attenuators', ["Attenuators in good condition", "Are the attenuators in good condition?"]],
  ['ahu-primary-housing', ["Filter housing/frame in good condition?", "Are the filter housing and frame in good condition?"]],
  ['ahu-old-primary', ["Photo Of Old Primary Filters", "Photo of the old primary filters"]],
  ['ahu-secondary-housing', ["Filter housing/frame in good condition?", "Are the filter housing and frame in good condition?"]],
  ['ahu-old-secondary', ["Photo Of Old Secondary Filters", "Photo of the old secondary filters"]],
  ['ahu-return-housing', ["Filter housing/frame in good condition?", "Are the filter housing and frame in good condition?"]],
  ['ahu-fan-condition', ["Is the Fan in good condition?", "Is the fan in good condition?"]],
  ['ahu-fan-before', ["Fan before clean", "Fan before cleaning"]],
  ['ahu-blades-before', ["Fan blades before clean", "Fan blades before cleaning"]],
  ['ahu-belt-notes', ["notes", "Notes"]],
  ['ahu-motors', ["Motors in good condition?", "Are the motors in good condition?"]],
  ['ahu-motor-before', ["Motor before clean", "Motor before cleaning"]],
  ['ahu-electrical', ["Check electrical connections are good and tight.", "Are the electrical connections in good condition and tight?"]],
  ['ahu-motor-fixings', ["Motor fixings in good condition and tight?", "Are the motor fixings in good condition and tight?"]],
  ['ahu-pulleys', ["Are pulleys aligned correctly?", "Are the pulleys aligned correctly?"]],
  ['ahu-recovery-coil', ["Energy Recovery coil", "Energy recovery coil"]],
  ['ahu-cooling-down-before', ["Cooling Coil down stream before clean.", "Cooling coil downstream before cleaning"]],
  ['ahu-cooling-up-before', ["Cooling Coil Up Stream Before Clean", "Cooling coil upstream before cleaning"]],
  ['ahu-drip-tray', ["Cooling coil drip tray.", "Cooling coil drip tray"]],
  ['ahu-drip-before', ["Cooling coil drip tray before clean.", "Cooling coil drip tray before cleaning"]],
  ['ahu-trap-condition', ["Glass trap condition before clean.", "Glass trap condition before cleaning"]],
  ['ahu-trap-before', ["Trap before clean", "Cooling coil glass trap before cleaning"]],
  ['ahu-heater-battery', ["Heater Battery", "Heater battery"]],
  ['ahu-heater-down-before', ["Heater Battery down stream before clean.", "Heater battery downstream before cleaning"]],
  ['ahu-heater-up-before', ["Heater Battery Up Stream Before Clean", "Heater battery upstream before cleaning"]],
  ['ahu-coil-notes', ["Any Additional Notes on Coils", "Additional notes on the coils"]],
  ['ahu-humidifier', ["Is There A Humidifier Installed?", "Is a humidifier installed?"]],
  ['ahu-louvres-after', ["Louvres After Clean", "Louvres after cleaning"]],
  ['ahu-damper-after', ["Damper after clean", "Damper after cleaning"]],
  ['ahu-return-after', ["Return duct work after clean", "Return ductwork after cleaning"]],
  ['ahu-new-primary', ["New Primary Filters", "Photo of the new primary filters"]],
  ['ahu-fan-after', ["Fan after clean", "Fan after cleaning"]],
  ['ahu-blades-after', ["Fan Blades After Clean", "Fan blades after cleaning"]],
  ['ahu-motor-after', ["Motor after clean", "Motor after cleaning"]],
  ['ahu-cooling-down-after', ["Cooling Coil down stream after clean.", "Cooling coil downstream after cleaning"]],
  ['ahu-cooling-up-after', ["Cooling Coil up stream after clean.", "Cooling coil upstream after cleaning"]],
  ['ahu-trap-after', ["Cooling Coil glass trap after clean.", "Cooling coil glass trap after cleaning"]],
  ['ahu-heater-down-after', ["Heater Battery down stream after clean.", "Heater battery downstream after cleaning"]],
  ['ahu-heater-up-after', ["Heater Battery up stream after clean.", "Heater battery upstream after cleaning"]],
  ['ahu-new-secondary', ["New Secondary Filters", "Photo of the new secondary filters"]],
  ['ahu-primary-restart-gauge', ["Primary filter gauge reading after change", "Primary filter gauge reading after the filter change"]],
  ['ahu-general-condition', ["General Condition", "General condition"]],
  ['ahu-minimum-standard', ["Compliance with minimum standard.", "Compliance with the minimum standard"]],
  ['ahu-maintenance-quality', ["Maintenance Quality.", "Maintenance quality"]],
  ['ahu-notes-pictures', ["Notes Pictures", "Supporting photos"]],
  ['ahu-completion', ["Engineer Completion Date and Time - signed off", "Engineer's sign-off date and time"]],
  ['ahu-strainer-chilled-water-before', ["Chilled water strainer before clean", "Chilled water strainer before cleaning"]],
  ['ahu-strainer-chilled-water-after', ["Chilled water strainer after clean", "Chilled water strainer after cleaning"]],
  ['ahu-strainer-heat-before', ["Heat strainer before clean", "Heat strainer before cleaning"]],
  ['ahu-strainer-heat-after', ["Heat strainer after clean", "Heat strainer after cleaning"]],
]);

function revised(rules, id, value) {
  const rule = rules.get(id);
  return rule && value === rule[0] ? rule[1] : value;
}

export function ahuSectionWording(section) {
  const title = revised(titles, section.id, section.title);
  const description = revised(instructions, section.id, section.description);
  let blocks = section.blocks;
  if (Array.isArray(blocks)) {
    section.blocks.forEach((block, index) => {
      if (!block) return;
      const label = revised(labels, block.id, block.label);
      if (label === block.label) return;
      if (blocks === section.blocks) blocks = blocks.slice();
      blocks[index] = {...block, label};
    });
  }
  if (title === section.title && description === section.description && blocks === section.blocks) return section;
  return {...section, title, description, blocks};
}
