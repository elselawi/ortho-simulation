import type { AuxSpec, ForceVectorSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

/**
 * A planning checklist shown as a teaching gallery, not as one patient's treatment journey.
 * Case A is a longitudinal wire-sequence example. The other malocclusions and appliance
 * setups are independent examples; each resetToIdeal stage is a separate comparison.
 */

/** Case A — Class I upper spacing/protrusion with rotated lateral incisors. */
const CASE_A_TEETH = {
  '11': { distal: 0.8, buccal: 2.4, torque: 9 },
  '21': { distal: 0.8, buccal: 2.4, torque: 9 },
  '12': { distal: 0.5, buccal: 2.1, torque: 7, rotation: -14 },
  '22': { distal: 0.5, buccal: 2.1, torque: 7, rotation: 14 },
  '13': { distal: 0.4, buccal: 1.5 },
  '23': { distal: 0.4, buccal: 1.5 }
};

/** A separate protrusion/spacing example used for the anchorage and force-system demonstration. */
const TAD_BASE_TEETH = {
  '11': { distal: 0.8, buccal: 2.4, torque: 9 },
  '21': { distal: 0.8, buccal: 2.4, torque: 9 },
  '12': { distal: 0.5, buccal: 2.1, torque: 7 },
  '22': { distal: 0.5, buccal: 2.1, torque: 7 },
  '13': { distal: 0.4, buccal: 1.5 },
  '23': { distal: 0.4, buccal: 1.5 }
};

/** Anterior open-bite example used first for etiology, later as a box-elastic option. */
const OPEN_BITE_TEETH = {
  '11': { intrusion: 2.8 },
  '21': { intrusion: 2.8 },
  '12': { intrusion: 2.4 },
  '22': { intrusion: 2.4 },
  '13': { intrusion: 1.0 },
  '23': { intrusion: 1.0 },
  '41': { intrusion: 1.0 },
  '31': { intrusion: 1.0 },
  '42': { intrusion: 0.8 },
  '32': { intrusion: 0.8 },
  '16': { extrusion: 0.8 },
  '26': { extrusion: 0.8 },
  '15': { extrusion: 0.5 },
  '25': { extrusion: 0.5 },
  '14': { extrusion: 0.3 },
  '24': { extrusion: 0.3 }
};

const ANCHORAGE_AUX: AuxSpec[] = [
  { type: 'tad', id: 'plan-right-screw', betweenTeeth: ['15', '16'], side: 'buccal', apicalOffset: 6.5, buccalOffset: 1.5, length: 8, diameter: 1.6, insertionAngle: 25 },
  { type: 'tad', id: 'plan-left-screw', betweenTeeth: ['25', '26'], side: 'buccal', apicalOffset: 6.5, buccalOffset: 1.5, length: 8, diameter: 1.6, insertionAngle: 25 },
  { type: 'hook', id: 'plan-right-arm', wireBetween: ['12', '13'], style: 'powerArm', length: 6, direction: 'gingival', bend: 'distal', buccalClearance: 4.5 },
  { type: 'hook', id: 'plan-left-arm', wireBetween: ['22', '23'], style: 'powerArm', length: 6, direction: 'gingival', bend: 'distal', buccalClearance: 4.5 },
  { type: 'closingCoil', from: { tad: 'plan-right-screw' }, to: { aux: 'plan-right-arm' }, alloy: 'niti', turns: 18, coilRadius: 0.4, color: '#94c7dd' },
  { type: 'closingCoil', from: { tad: 'plan-left-screw' }, to: { aux: 'plan-left-arm' }, alloy: 'niti', turns: 18, coilRadius: 0.4, color: '#94c7dd' }
];

const ANCHORAGE_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  { origin: { aux: 'plan-right-arm' }, to: { tad: 'plan-right-screw' }, grams: 120, color: '#38bdf8' },
  { origin: { aux: 'plan-left-arm' }, to: { tad: 'plan-left-screw' }, grams: 120, color: '#38bdf8' },
  { origin: { aux: 'plan-right-arm' }, direction: 'distal', grams: 160, length: 8, color: '#f43f5e' },
  { origin: { aux: 'plan-left-arm' }, direction: 'distal', grams: 160, length: 8, color: '#f43f5e' }
];

export default {
  meta: {
    id: 'plan-beyond-alignment',
    title: 'Plan Beyond Alignment — A Planning Checklist in Cases',
    subtitle: 'One wire-sequence example plus independent examples of side effects, engagement, residual problems, next steps and anchorage',
    classification: 'Teaching gallery — multiple independent malocclusions',
    category: 'Diagnosis & Treatment Planning',
    defaultCamera: 'threeQuarterRight',
    summary: 'A case-based planning checklist, not a single patient treatment sequence. Case A follows a Class I spacing/protrusion example through .012, .014 and .016 NiTi rehearsals. Independent examples then show a roller-coaster occlusal plane, steel ligature and laceback engagement, residual spacing, a Class Three relationship, an anterior open bite, extraction spaces, lower crowding for IPR consideration, box elastics, and a mini-implant anchorage/force-system example. Each resetToIdeal stage is a separate comparison; prescribed poses and arrows are schematic teaching objectives, not predictions of a biological response.'
  },
  setup: {
    brackets: { slotSize: '0.022', placement: 'mid' },
    teeth: CASE_A_TEETH,
    wires: { upper: false, lower: false },
    auxiliaries: []
  },
  stages: [
    {
      id: 'case-a-diagnosis',
      name: 'Case A — Class I Spacing and Prominence',
      timeframe: 'Planning example',
      duration: 2.4,
      cameraHint: 'threeQuarterRight',
      description: 'A Class I example with upper anterior spacing, prominence and rotated lateral incisors. Start here to rehearse the wire sequence. This is not the only patient type in the lesson; the other stages are independent examples.',
      mechanicsNote: 'Diagnostic stage — brackets are shown without active wires.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'case-a-wire-12',
      name: 'Case A — 0.012-inch NiTi Rehearsal',
      timeframe: 'Initial alignment',
      duration: 5.4,
      cameraHint: 'upperOcclusal',
      description: 'The first round wire begins to untwist the lateral incisors. The planned endpoint includes slightly more prominence, illustrating the flaring/protrusion side-effect question.',
      mechanicsNote: '0.012-inch round NiTi upper; the slight prominence is a prescribed rehearsal, not an inevitable response.',
      wires: { upper: { alloy: 'niti', size: '0.012"', profile: 'round' }, lower: false },
      teeth: {
        '11': { buccal: 2.55, torque: 9.5 },
        '21': { buccal: 2.55, torque: 9.5 },
        '12': { rotation: -5, buccal: 2.25, torque: 7.5 },
        '22': { rotation: 5, buccal: 2.25, torque: 7.5 }
      },
      auxiliaries: []
    },
    {
      id: 'case-a-wire-14',
      name: 'Case A — 0.014-inch NiTi Rehearsal',
      timeframe: 'Early alignment',
      duration: 5.0,
      cameraHint: 'upperOcclusal',
      description: 'The sequence advances to 0.014-inch NiTi. The lateral rotations refine; residual spacing and prominence remain. This is the middle step that is easy to skip when planning only from the final result.',
      mechanicsNote: '0.014-inch round NiTi upper. Round wires primarily address first-order alignment.',
      wires: { upper: { alloy: 'niti', size: '0.014"', profile: 'round' }, lower: false },
      teeth: { '12': { rotation: 0 }, '22': { rotation: 0 } },
      auxiliaries: []
    },
    {
      id: 'case-a-wire-16',
      name: 'Case A — 0.016-inch NiTi Endpoint',
      timeframe: 'End of round-wire rehearsal',
      duration: 5.0,
      cameraHint: 'upperOcclusal',
      description: 'The 0.016-inch wire finishes the round sequence. The crowns are more aligned, but spacing and prominence are still present. Ask what this wire solves and what it leaves.',
      mechanicsNote: '0.016-inch round NiTi upper; no space-closure mechanics are active.',
      wires: { upper: { alloy: 'niti', size: '0.016"', profile: 'round' }, lower: false },
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'roller-coaster',
      name: 'Independent Example — Roller-Coaster Occlusal Plane',
      timeframe: 'Side-effect example',
      duration: 2.4,
      cameraHint: 'threeQuarterRight',
      resetToIdeal: true,
      description: 'An independent, schematic example of uneven vertical tooth positions after alignment: incisors, premolars and molars do not meet on one smooth occlusal plane. It is a side-effect to anticipate, not a conclusion that every alignment produces it.',
      mechanicsNote: 'Independent comparison. No active wires; the vertical steps are prescribed to make the concept visible.',
      teeth: {
        '11': { intrusion: 1.4 }, '21': { intrusion: 1.1 },
        '12': { extrusion: 0.9 }, '22': { extrusion: 1.0 },
        '13': { intrusion: 0.4 }, '23': { intrusion: 0.6 },
        '14': { extrusion: 0.8 }, '24': { extrusion: 0.8 },
        '15': { extrusion: 1.4 }, '25': { extrusion: 1.4 },
        '16': { intrusion: 0.6 }, '26': { intrusion: 0.6 }
      },
      auxiliaries: []
    },
    {
      id: 'steel-ligature',
      name: 'Independent Example — Steel Figure-Eight Ligature',
      timeframe: 'Engagement example',
      duration: 2.4,
      cameraHint: 'upperOcclusal',
      resetToIdeal: true,
      description: 'An independent example of engagement: a figure-eight steel ligature ties the anterior segment over the 0.016-inch wire. The purpose is to show the choice, not to prescribe it for every arch.',
      mechanicsNote: '0.016-inch NiTi upper; figure-eight steel ligature over the anterior segment; replaceElastomeric is on so the steel is visible.',
      wires: { upper: { alloy: 'niti', size: '0.016"', profile: 'round' }, lower: false },
      teeth: { '11': { buccal: 0.4 }, '21': { buccal: 0.4 }, '12': { rotation: -12, buccal: 0.3 }, '22': { rotation: 12, buccal: 0.3 } },
      auxiliaries: [
        { type: 'ligatureWire', id: 'example-figure8', teeth: ['13', '12', '11', '21', '22', '23'], style: 'figure8', placement: 'over', replaceElastomeric: true, alloy: 'ss' }
      ]
    },
    {
      id: 'laceback',
      name: 'Independent Example — Molar-to-Canine Lacebacks',
      timeframe: 'Engagement example',
      duration: 2.4,
      cameraHint: 'threeQuarterRight',
      resetToIdeal: true,
      description: 'A separate spaced-arch example with molar-to-canine lacebacks on a 0.019x0.025-inch steel working wire. Lacebacks are another engagement/space-control choice; they are not a universal addition.',
      mechanicsNote: '0.019x0.025-inch SS upper; bilateral 0.010-inch SS lacebacks from the first-molar hooks to the canines; no active force vectors are prescribed.',
      wires: { upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' }, lower: false },
      teeth: { '11': { distal: 0.8 }, '21': { distal: 0.8 }, '12': { distal: 0.5 }, '22': { distal: 0.5 } },
      auxiliaries: [
        { type: 'ligatureWire', id: 'example-laceback-right', style: 'laceback', anchors: [{ tooth: '16', site: 'bracketHook' }, '13'], alloy: 'ss' },
        { type: 'ligatureWire', id: 'example-laceback-left', style: 'laceback', anchors: [{ tooth: '26', site: 'bracketHook' }, '23'], alloy: 'ss' }
      ]
    },
    {
      id: 'residual-spacing',
      name: 'Independent Example — Residual Spacing',
      timeframe: 'Unresolved-problem example',
      duration: 2.4,
      cameraHint: 'upperOcclusal',
      resetToIdeal: true,
      description: 'An independent spaced-arch example after the round-wire sequence. The crowns can look aligned while spaces remain; the wire sequence has not made the extraction/IPR decision for you.',
      mechanicsNote: '0.016-inch NiTi upper; no space-closing auxiliaries.',
      wires: { upper: { alloy: 'niti', size: '0.016"', profile: 'round' }, lower: false },
      teeth: { '11': { distal: 1.2 }, '21': { distal: 1.2 }, '12': { distal: 0.8 }, '22': { distal: 0.8 }, '13': { distal: 0.4 }, '23': { distal: 0.4 } },
      auxiliaries: []
    },
    {
      id: 'class-three',
      name: 'Independent Example — Class Three Relationship',
      timeframe: 'Unresolved-problem example',
      duration: 2.4,
      cameraHint: 'overjet',
      resetToIdeal: true,
      description: 'An independent Class Three example: the lower arch sits forward and the anterior teeth meet in an edge-to-edge/crossbite relationship. Alignment alone does not necessarily correct the anteroposterior relationship; this example is not a treatment sequence.',
      mechanicsNote: '0.014-inch NiTi upper and lower; the malocclusion is intentionally left in place for comparison.',
      archShifts: { lower: { sagittal: 2.2 } },
      wires: {
        upper: { alloy: 'niti', size: '0.014"', profile: 'round' },
        lower: { alloy: 'niti', size: '0.014"', profile: 'round' }
      },
      teeth: {
        '11': { palatal: 0.6, torque: -5 }, '21': { palatal: 0.6, torque: -5 },
        '12': { palatal: 0.4, torque: -3, rotation: -5 }, '22': { palatal: 0.4, torque: -3, rotation: 5 },
        '13': { palatal: 0.2, rotation: -3 }, '23': { palatal: 0.2, rotation: 3 },
        '14': { rotation: 3 }, '24': { rotation: -3 },
        '41': { buccal: 1.0, torque: 7 }, '31': { buccal: 1.0, torque: 7 },
        '42': { buccal: 0.8, torque: 5, rotation: -4 }, '32': { buccal: 0.8, torque: 5, rotation: 4 }
      },
      auxiliaries: []
    },
    {
      id: 'open-bite',
      name: 'Independent Example — Anterior Open Bite',
      timeframe: 'Cause / worsening example',
      duration: 2.4,
      cameraHint: 'frontal',
      resetToIdeal: true,
      description: 'An independent anterior open-bite example, shown as a habit-related or vertical-control problem. Wire alignment alone does not guarantee closure, and losing vertical control can make the open bite worse.',
      mechanicsNote: 'No active wires. The vertical positions are prescribed for the teaching example.',
      teeth: OPEN_BITE_TEETH,
      auxiliaries: []
    },
    {
      id: 'extraction-option',
      name: 'Independent Example — Extraction Option',
      timeframe: 'Next-step example',
      duration: 2.4,
      cameraHint: 'threeQuarterRight',
      resetToIdeal: true,
      description: 'A separate Class Two treatment decision example with upper first-premolar extraction spaces on a steel working wire. It shows the extraction option; it does not prescribe extraction for the other examples.',
      mechanicsNote: '0.019x0.025-inch SS upper and lower; both upper first premolars marked missing. No auxiliaries.',
      archShifts: { upper: { sagittal: 2.3 }, lower: { sagittal: -2.3 } },
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' }
      },
      teeth: { '14': { missing: true }, '24': { missing: true } },
      auxiliaries: []
    },
    {
      id: 'ipr-option',
      name: 'Independent Example — IPR Option',
      timeframe: 'Next-step example',
      duration: 2.4,
      cameraHint: 'lowerOcclusal',
      resetToIdeal: true,
      description: 'A separate lower-anterior crowding example where interproximal reduction is one possible way to gain space. The model shows the crowded indication; it does not simulate enamel reduction.',
      mechanicsNote: 'No active wires. The missing-tooth flags from the extraction example are cleared before this independent case.',
      teeth: {
        '14': { missing: false }, '24': { missing: false },
        '41': { rotation: 8 }, '31': { rotation: -8 },
        '42': { rotation: -14 }, '32': { rotation: 14 },
        '43': { rotation: 4 }, '33': { rotation: -4 }
      },
      wires: { upper: false, lower: false },
      auxiliaries: []
    },
    {
      id: 'box-elastic-option',
      name: 'Independent Example — Box Elastic Option',
      timeframe: 'Next-step example',
      duration: 2.4,
      cameraHint: 'threeQuarterRight',
      resetToIdeal: true,
      description: 'The open-bite example returns as a separate box-elastic option. Anterior box elastics are shown on steel working wires; the model does not predict the amount of extrusion.',
      mechanicsNote: '0.019x0.025-inch SS upper and lower; bilateral anterior box elastics between upper and lower lateral/canine brackets. The cases remain independent comparisons.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' }
      },
      teeth: OPEN_BITE_TEETH,
      auxiliaries: [
        { type: 'elastic', style: 'box', anchors: [{ tooth: '12', site: 'slot' }, { tooth: '13', site: 'slot' }, { tooth: '43', site: 'slot' }, { tooth: '42', site: 'slot' }], grams: 80, thickness: 0.38, color: '#e9c46a' },
        { type: 'elastic', style: 'box', anchors: [{ tooth: '22', site: 'slot' }, { tooth: '23', site: 'slot' }, { tooth: '33', site: 'slot' }, { tooth: '32', site: 'slot' }], grams: 80, thickness: 0.38, color: '#e9c46a' }
      ]
    },
    {
      id: 'anchorage-setup',
      name: 'Independent Example — Mini-Implant Anchorage',
      timeframe: 'Force-system example',
      duration: 2.4,
      cameraHint: 'threeQuarterRight',
      resetToIdeal: true,
      description: 'A separate protrusion/spacing example with bilateral mini-implants between the upper second premolars and first molars. Power arms carry the force line; closed coils are shown unloaded only in the sense that the endpoint is the start of this example.',
      mechanicsNote: '0.019x0.025-inch SS upper; mini-implants, power arms and bilateral NiTi closed coils. The prescribed tooth positions are the starting point for the next stage.',
      wires: { upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' }, lower: false },
      teeth: TAD_BASE_TEETH,
      auxiliaries: ANCHORAGE_AUX,
      forceVectors: ANCHORAGE_VECTORS
    },
    {
      id: 'anchorage-closure',
      name: 'Mini-Implant Case — Closure Endpoint',
      timeframe: 'Force response',
      duration: 5.8,
      cameraHint: 'threeQuarterRight',
      description: 'The protrusion/spacing example is retracted toward ideal with the same anchor/arm/coil setup. The force line and root positions remain visible for the direction and root-parallelism discussion.',
      mechanicsNote: 'Same TAD/arm/coil setup; anterior teeth move toward ideal while the force vectors remain active. The endpoint is a prescribed teaching result, not a computed patient response.',
      wires: { upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' }, lower: false },
      teeth: {
        '11': { distal: 0, buccal: 0.25, torque: 2, centerOfRotation: 'cr' },
        '21': { distal: 0, buccal: 0.25, torque: 2, centerOfRotation: 'cr' },
        '12': { distal: 0, buccal: 0.25, torque: 2, centerOfRotation: 'cr' },
        '22': { distal: 0, buccal: 0.25, torque: 2, centerOfRotation: 'cr' },
        '13': { distal: 0, buccal: 0.1, centerOfRotation: 'cr' },
        '23': { distal: 0, buccal: 0.1, centerOfRotation: 'cr' }
      },
      auxiliaries: ANCHORAGE_AUX,
      forceVectors: ANCHORAGE_VECTORS
    }
  ]
} satisfies Scenario;
