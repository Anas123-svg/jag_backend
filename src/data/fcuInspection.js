// Digitized from the supplied FCU_Inspection.docx (all 13 sections).
export const FCU_LAYOUT = "fcu-inspection-gosh-v1";
export const FCU_KIND = "FCU_INSPECTION";
export const isFcuInspection = config => config?.layout === FCU_LAYOUT;
export const fcuSections = [
  {
    "id": "fcu-section-asset",
    "title": "Asset information",
    "blocks": [
      {
        "id": "fcu-building",
        "label": "Building / department",
        "type": "text",
        "required": false
      },
      {
        "id": "fcu-location",
        "label": "Room / location",
        "type": "text",
        "required": false
      },
      {
        "id": "fcu-asset",
        "label": "Asset reference / Compass job no.",
        "type": "text",
        "required": false
      },
      {
        "id": "fcu-date",
        "label": "Inspection date",
        "type": "date",
        "required": false
      },
      {
        "id": "fcu-engineer",
        "label": "Engineer",
        "type": "text",
        "required": false
      },
      {
        "id": "fcu-model",
        "label": "Manufacturer / model",
        "type": "text",
        "required": false
      },
      {
        "id": "fcu-serial",
        "label": "Serial number",
        "type": "text",
        "required": false
      },
      {
        "id": "fcu-type",
        "label": "FCU type",
        "type": "radio",
        "required": false,
        "options": [
          "2-pipe",
          "4-pipe"
        ]
      },
      {
        "id": "fcu-frequency",
        "label": "PPM frequency",
        "type": "text",
        "required": false
      }
    ],
    "description": "Key: S = Satisfactory / U = Unsatisfactory / N/A = Not applicable. Record untested items and reasons in comments. Follow RAMS, safe isolation and GOSH infection control requirements."
  },
  {
    "id": "fcu-section-general",
    "title": "General condition and access",
    "blocks": [
      {
        "id": "fcu-general-1",
        "label": "Confirm asset identification and safe access",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-general-2",
        "label": "Inspect casing, supports, access panels and fixings",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-general-3",
        "label": "Check for excessive noise and vibration",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-general-4",
        "label": "Confirm local access and infection control arrangements",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-general-comments",
        "label": "Comments / untested items and reasons",
        "type": "textarea",
        "required": false,
        "sectionComment": true
      }
    ],
    "description": "",
    "tableKind": "checks"
  },
  {
    "id": "fcu-section-filters",
    "title": "Filters and air distribution",
    "blocks": [
      {
        "id": "fcu-filters-1",
        "label": "Inspect air filters; clean or replace as required",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-filters-2",
        "label": "Clean internal surfaces and remove debris safely",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-filters-3",
        "label": "Inspect supply and return grilles",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-filters-4",
        "label": "Check airflow restrictions, ductwork and flexible connections",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-filters-comments",
        "label": "Comments / untested items and reasons",
        "type": "textarea",
        "required": false,
        "sectionComment": true
      }
    ],
    "description": "",
    "tableKind": "checks"
  },
  {
    "id": "fcu-section-fan",
    "title": "Fan and motor assembly",
    "blocks": [
      {
        "id": "fcu-fan-1",
        "label": "Inspect and clean fan impeller as required",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-fan-2",
        "label": "Check motor, bearings, mountings and fixings",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-fan-3",
        "label": "Check fan speed settings and operation",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-fan-comments",
        "label": "Comments / untested items and reasons",
        "type": "textarea",
        "required": false,
        "sectionComment": true
      }
    ],
    "description": "",
    "tableKind": "checks"
  },
  {
    "id": "fcu-section-coils",
    "title": "Heating and cooling coils",
    "blocks": [
      {
        "id": "fcu-coils-1",
        "label": "Inspect coils for dirt, damage and corrosion; clean as required",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-coils-2",
        "label": "Check pipework and connections for leaks",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-coils-3",
        "label": "Inspect pipework insulation",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-coils-4",
        "label": "Check control and isolation valves",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-coils-5",
        "label": "Inspect and clean strainers where required",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-coils-6",
        "label": "Check heating and cooling performance",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-coils-comments",
        "label": "Comments / untested items and reasons",
        "type": "textarea",
        "required": false,
        "sectionComment": true
      }
    ],
    "description": "",
    "tableKind": "checks"
  },
  {
    "id": "fcu-section-drainage",
    "title": "Condensate drainage",
    "blocks": [
      {
        "id": "fcu-drainage-1",
        "label": "Inspect and clean condensate tray; remove deposits",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-drainage-2",
        "label": "Check for standing water and microbial growth",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-drainage-3",
        "label": "Inspect drain, connections and trap; prime as required",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-drainage-4",
        "label": "Flush and confirm free-flowing drainage",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-drainage-5",
        "label": "Test condensate pump where fitted",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-drainage-6",
        "label": "Test high-level alarm / overflow protection",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-drainage-comments",
        "label": "Comments / untested items and reasons",
        "type": "textarea",
        "required": false,
        "sectionComment": true
      }
    ],
    "description": "",
    "tableKind": "checks"
  },
  {
    "id": "fcu-section-electrical",
    "title": "Electrical and controls",
    "blocks": [
      {
        "id": "fcu-electrical-1",
        "label": "Inspect cables, connections and local isolator safely",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-electrical-2",
        "label": "Check for signs of overheating",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-electrical-3",
        "label": "Check thermostat and temperature sensors",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-electrical-4",
        "label": "Check valve actuator operation",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-electrical-5",
        "label": "Check BMS communication and alarms where applicable",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-electrical-comments",
        "label": "Comments / untested items and reasons",
        "type": "textarea",
        "required": false,
        "sectionComment": true
      }
    ],
    "description": "",
    "tableKind": "checks"
  },
  {
    "id": "fcu-section-completion",
    "title": "Completion checks",
    "blocks": [
      {
        "id": "fcu-completion-1",
        "label": "Reinstate access panels, guards and ceiling tiles",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-completion-2",
        "label": "Confirm correct operation and absence of leaks",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-completion-3",
        "label": "Leave work area clean; arrange room cleaning if required",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-completion-4",
        "label": "Update Compass asset and maintenance records",
        "type": "radio",
        "required": false,
        "options": [
          "S",
          "U",
          "N/A"
        ],
        "fcuCheck": true
      },
      {
        "id": "fcu-completion-comments",
        "label": "Comments / untested items and reasons",
        "type": "textarea",
        "required": false,
        "sectionComment": true
      }
    ],
    "description": "",
    "tableKind": "checks"
  },
  {
    "id": "fcu-section-readings",
    "title": "Operational readings",
    "blocks": [
      {
        "id": "fcu-readings-1-1",
        "label": "Before",
        "type": "text",
        "required": false,
        "rowLabel": "Room temperature (°C)",
        "rowIndex": 1,
        "column": "Before"
      },
      {
        "id": "fcu-readings-1-2",
        "label": "After",
        "type": "text",
        "required": false,
        "rowLabel": "Room temperature (°C)",
        "rowIndex": 1,
        "column": "After"
      },
      {
        "id": "fcu-readings-2-1",
        "label": "Before",
        "type": "text",
        "required": false,
        "rowLabel": "Return air temperature (°C)",
        "rowIndex": 2,
        "column": "Before"
      },
      {
        "id": "fcu-readings-2-2",
        "label": "After",
        "type": "text",
        "required": false,
        "rowLabel": "Return air temperature (°C)",
        "rowIndex": 2,
        "column": "After"
      },
      {
        "id": "fcu-readings-3-1",
        "label": "Before",
        "type": "text",
        "required": false,
        "rowLabel": "Supply air temperature (°C)",
        "rowIndex": 3,
        "column": "Before"
      },
      {
        "id": "fcu-readings-3-2",
        "label": "After",
        "type": "text",
        "required": false,
        "rowLabel": "Supply air temperature (°C)",
        "rowIndex": 3,
        "column": "After"
      },
      {
        "id": "fcu-readings-4-1",
        "label": "Before",
        "type": "text",
        "required": false,
        "rowLabel": "Heating water flow / return (°C)",
        "rowIndex": 4,
        "column": "Before"
      },
      {
        "id": "fcu-readings-4-2",
        "label": "After",
        "type": "text",
        "required": false,
        "rowLabel": "Heating water flow / return (°C)",
        "rowIndex": 4,
        "column": "After"
      },
      {
        "id": "fcu-readings-5-1",
        "label": "Before",
        "type": "text",
        "required": false,
        "rowLabel": "Chilled water flow / return (°C)",
        "rowIndex": 5,
        "column": "Before"
      },
      {
        "id": "fcu-readings-5-2",
        "label": "After",
        "type": "text",
        "required": false,
        "rowLabel": "Chilled water flow / return (°C)",
        "rowIndex": 5,
        "column": "After"
      },
      {
        "id": "fcu-readings-6-1",
        "label": "Before",
        "type": "text",
        "required": false,
        "rowLabel": "Motor running current (A)",
        "rowIndex": 6,
        "column": "Before"
      },
      {
        "id": "fcu-readings-6-2",
        "label": "After",
        "type": "text",
        "required": false,
        "rowLabel": "Motor running current (A)",
        "rowIndex": 6,
        "column": "After"
      },
      {
        "id": "fcu-readings-7-1",
        "label": "Before",
        "type": "text",
        "required": false,
        "rowLabel": "Thermostat set point (°C)",
        "rowIndex": 7,
        "column": "Before"
      },
      {
        "id": "fcu-readings-7-2",
        "label": "After",
        "type": "text",
        "required": false,
        "rowLabel": "Thermostat set point (°C)",
        "rowIndex": 7,
        "column": "After"
      },
      {
        "id": "fcu-readings-8-1",
        "label": "Before",
        "type": "text",
        "required": false,
        "rowLabel": "Fan speed setting",
        "rowIndex": 8,
        "column": "Before"
      },
      {
        "id": "fcu-readings-8-2",
        "label": "After",
        "type": "text",
        "required": false,
        "rowLabel": "Fan speed setting",
        "rowIndex": 8,
        "column": "After"
      },
      {
        "id": "fcu-readings-9-1",
        "label": "Before",
        "type": "text",
        "required": false,
        "rowLabel": "Filter differential pressure (Pa), if applicable",
        "rowIndex": 9,
        "column": "Before"
      },
      {
        "id": "fcu-readings-9-2",
        "label": "After",
        "type": "text",
        "required": false,
        "rowLabel": "Filter differential pressure (Pa), if applicable",
        "rowIndex": 9,
        "column": "After"
      }
    ],
    "description": "",
    "tableKind": "grid",
    "columns": [
      "Before",
      "After"
    ]
  },
  {
    "id": "fcu-section-materials",
    "title": "Materials and consumables",
    "blocks": [
      {
        "id": "fcu-materials-1-1",
        "label": "Quantity",
        "type": "text",
        "required": false,
        "rowLabel": "Air filters",
        "rowIndex": 1,
        "column": "Quantity"
      },
      {
        "id": "fcu-materials-1-2",
        "label": "Used / replaced",
        "type": "text",
        "required": false,
        "rowLabel": "Air filters",
        "rowIndex": 1,
        "column": "Used / replaced"
      },
      {
        "id": "fcu-materials-2-1",
        "label": "Quantity",
        "type": "text",
        "required": false,
        "rowLabel": "Cleaning products",
        "rowIndex": 2,
        "column": "Quantity"
      },
      {
        "id": "fcu-materials-2-2",
        "label": "Used / replaced",
        "type": "text",
        "required": false,
        "rowLabel": "Cleaning products",
        "rowIndex": 2,
        "column": "Used / replaced"
      },
      {
        "id": "fcu-materials-3-1",
        "label": "Quantity",
        "type": "text",
        "required": false,
        "rowLabel": "Other components",
        "rowIndex": 3,
        "column": "Quantity"
      },
      {
        "id": "fcu-materials-3-2",
        "label": "Used / replaced",
        "type": "text",
        "required": false,
        "rowLabel": "Other components",
        "rowIndex": 3,
        "column": "Used / replaced"
      }
    ],
    "description": "",
    "tableKind": "grid",
    "columns": [
      "Quantity",
      "Used / replaced"
    ]
  },
  {
    "id": "fcu-section-defects",
    "title": "Defects and remedial actions",
    "blocks": [
      {
        "id": "fcu-defects-1-1",
        "label": "Defect / action required",
        "type": "textarea",
        "required": false,
        "rowLabel": "Defect 1",
        "rowIndex": 1,
        "column": "Defect / action required"
      },
      {
        "id": "fcu-defects-1-2",
        "label": "Priority",
        "type": "select",
        "required": false,
        "options": [
          "P1",
          "P2",
          "P3",
          "P4"
        ],
        "rowLabel": "Defect 1",
        "rowIndex": 1,
        "column": "Priority"
      },
      {
        "id": "fcu-defects-1-3",
        "label": "Job reference",
        "type": "text",
        "required": false,
        "rowLabel": "Defect 1",
        "rowIndex": 1,
        "column": "Job reference"
      },
      {
        "id": "fcu-defects-2-1",
        "label": "Defect / action required",
        "type": "textarea",
        "required": false,
        "rowLabel": "Defect 2",
        "rowIndex": 2,
        "column": "Defect / action required"
      },
      {
        "id": "fcu-defects-2-2",
        "label": "Priority",
        "type": "select",
        "required": false,
        "options": [
          "P1",
          "P2",
          "P3",
          "P4"
        ],
        "rowLabel": "Defect 2",
        "rowIndex": 2,
        "column": "Priority"
      },
      {
        "id": "fcu-defects-2-3",
        "label": "Job reference",
        "type": "text",
        "required": false,
        "rowLabel": "Defect 2",
        "rowIndex": 2,
        "column": "Job reference"
      }
    ],
    "description": "P1 Critical – immediate risk; P2 Urgent – performance / reliability; P3 Routine; P4 Advisory. Report unsafe defects immediately to the responsible person.",
    "tableKind": "grid",
    "columns": [
      "Defect / action required",
      "Priority",
      "Job reference"
    ]
  },
  {
    "id": "fcu-section-status",
    "title": "Completion status",
    "blocks": [
      {
        "id": "fcu-status",
        "label": "Completion status",
        "type": "radio",
        "required": false,
        "options": [
          "Completed – operational",
          "Completed – remedials required",
          "Partially completed",
          "Isolated – unsafe",
          "Further attendance required",
          "Access unavailable – occupied / operational / infection control restrictions"
        ]
      },
      {
        "id": "fcu-comments",
        "label": "Engineer comments / reason for incomplete work",
        "type": "textarea",
        "required": false
      }
    ],
    "description": ""
  },
  {
    "id": "fcu-section-signoff",
    "title": "Sign-off",
    "blocks": [
      {
        "id": "fcu-signer",
        "label": "Engineer name",
        "type": "text",
        "required": false
      },
      {
        "id": "fcu-signature",
        "label": "Engineer signature",
        "type": "signature",
        "required": false
      },
      {
        "id": "fcu-completed-at",
        "label": "Date / time completed",
        "type": "datetime-local",
        "required": false
      },
      {
        "id": "fcu-client",
        "label": "Client / responsible person",
        "type": "text",
        "required": false
      },
      {
        "id": "fcu-next",
        "label": "Next PPM / follow-up job reference",
        "type": "text",
        "required": false
      }
    ],
    "description": "Apply manufacturer instructions, applicable SFG20 schedules and site requirements. Confirm readings and frequencies against the asset specification."
  }
];
export const fcuTemplate = {
 id:'jag-fcu-inspection',_id:'jag-fcu-inspection',name:'FCU Inspection',inspectionKind:FCU_KIND,type:'HXC_AUDIT',
 description:'Fan Coil Unit Inspection & Maintenance Record — GOSH planned preventative maintenance.',
 sections:fcuSections,version:1,isActive:true,canEdit:false,allowWorkspaceEdit:false,
 reportConfig:{layout:FCU_LAYOUT,title:'Fan Coil Unit Inspection & Maintenance Record',subtitle:'Great Ormond Street Hospital (GOSH) | Planned preventative maintenance',footerText:'JAG',showMethod:false,showRatingBands:false,showSummary:false,showActionTracker:false,showDeclaration:false,showAppendix:false},
};
export const fcuCheckCount = sections => sections.flatMap(s=>s.blocks||[]).filter(b=>b.fcuCheck).length;
export const fcuSignature = v => typeof v==='string' && /^data:image\/(jpeg|png|webp|gif);base64,[a-z0-9+/=]+$/i.test(v);
// Optional comments, consumables and remedials do not prevent checklist progress.
export function fcuProgress(sections,answers={}) {
 const fields=sections.flatMap(s=>s.blocks||[]).filter(b=>!b.sectionComment && (!b.rowLabel || b.id.startsWith('fcu-readings-')) && b.id!=='fcu-comments');
 const filled=b=>b.type==='signature'?fcuSignature(answers[b.id]):b.options?b.options.includes(answers[b.id]):String(answers[b.id]??'').trim()!=='';
 return {total:fields.length,completed:fields.filter(filled).length,firstMissing:fields.find(b=>!filled(b))?.id||''};
}
export function fcuGridRows(section){
 const rows=new Map();
 for(const b of section.blocks||[]){if(!rows.has(b.rowIndex))rows.set(b.rowIndex,{label:b.rowLabel,blocks:[]});rows.get(b.rowIndex).blocks.push(b);}
 return [...rows.values()];
}
export function fcuReportHtml(r,esc){
 const a=r.answers||{}, sections=r.templateSnapshot||[];
 const value=b=>b.type==='signature'&&fcuSignature(a[b.id])?`<img class="signature" alt="Engineer signature" src="${esc(a[b.id])}">`:esc(a[b.id]||'—');
 const rows=sections.map((s,i)=>{
  let body;
  if(s.tableKind==='checks'){
   const checks=s.blocks.filter(b=>b.fcuCheck),comments=s.blocks.filter(b=>!b.fcuCheck);
   body=`<table><thead><tr><th>Inspection / maintenance requirement</th>${['S','U','N/A'].map(o=>`<th class="choice">${o}</th>`).join('')}</tr></thead><tbody>${checks.map(b=>`<tr><td>${esc(b.label)}</td>${['S','U','N/A'].map(o=>`<td class="choice">${a[b.id]===o?'✓':''}</td>`).join('')}</tr>`).join('')}${comments.map(b=>`<tr><th>${esc(b.label)}</th><td colspan="3">${value(b)}</td></tr>`).join('')}</tbody></table>`;
  }else if(s.tableKind==='grid'){
   body=`<table><thead><tr><th>${s.id==='fcu-section-readings'?'Parameter':s.id==='fcu-section-materials'?'Description':'Record'}</th>${s.columns.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${fcuGridRows(s).map(row=>`<tr><td>${esc(row.label)}</td>${row.blocks.map(b=>`<td>${value(b)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }else body=`<table><tbody>${s.blocks.map(b=>`<tr><th>${esc(b.label)}</th><td>${value(b)}</td></tr>`).join('')}</tbody></table>`;
  return `<section><h2>${i+1}. ${esc(s.title)}</h2>${s.description?`<p class="guidance">${esc(s.description)}</p>`:''}${body}</section>`;
 }).join('');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>FCU Inspection</title><style>@page{size:A4;margin:13mm}*{box-sizing:border-box}body{font:10pt Arial,sans-serif;color:#25343d;margin:0}h1{font-size:20pt;margin:8px 0;color:#14738f}h2{font-size:12pt;background:#e5eef2;padding:7px;break-after:avoid;margin:14px 0 4px}table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{border:1px solid #aebdc5;text-align:left;padding:6px;vertical-align:top;overflow-wrap:anywhere;white-space:pre-wrap}th{background:#f2f6f7}thead{display:table-header-group}tr{break-inside:avoid}.choice{text-align:center;width:10%}.signature{max-width:100%;max-height:28mm}.guidance{font-size:9pt;line-height:1.4}.logo{width:150px}header p{margin:4px 0} @media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body><header><img class="logo" alt="JAG" src="${typeof location!=='undefined'?esc(location.origin):''}/jag-logo.png"><h1>Fan Coil Unit Inspection &amp; Maintenance Record</h1><p>Great Ormond Street Hospital (GOSH) | Planned preventative maintenance</p><p>Project: ${esc(r.projectId?.name||'—')} · Building: ${esc(r.building?.name||'—')} · Record: ${esc(r._id||'')}</p></header>${rows}${r.notes?`<h2>Additional inspection notes</h2><p class="guidance">${esc(r.notes)}</p>`:''}</body></html>`;
}
