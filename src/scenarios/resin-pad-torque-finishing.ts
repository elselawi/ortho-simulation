import type { Scenario } from '../ortho/core/scenarioTypes.ts';

/**
 * Independent finishing examples, not consecutive corrections of one patient.
 * Differential resin and slot inclination are rendered with bracket.resinPad;
 * enlarged reel schematics clarify the same geometry at phone scale.
 * Poses and qualitative arrows illustrate the expected direction, not a force or
 * biological-response calculation. No auxiliary is disguised as bonding resin.
 */
export default {
  meta: {
    id: 'resin-pad-torque-finishing',
    title: 'Resin-Pad Torque — Finishing Without Wire Bends',
    subtitle: 'Two independent incisor finishing examples: change the pad angle, reverse the torque.',
    classification: 'Angle Class I finishing — isolated incisor inclination discrepancy',
    category: 'Finishing / bracket rebonding',
    defaultCamera: 'threeQuarterRight',
    summary: 'Differential packable resin beneath a rebonded bracket changes slot inclination. The 3D bracket renders the resin wedge and tilted slot; tooth movement remains illustrative, not a force prediction.',
  },
  setup: {
    brackets: { slotSize: '0.022', placement: 'mid' },
    teeth: { '11': { torque: -8, centerOfRotation: 'cr' } },
    wires: {
      upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
      lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
    },
    auxiliaries: [],
  },
  stages: [
    {
      id: 'upright-incisor', name: 'A — Upright incisor / prominent labial root', duration: 3,
      timeframe: 'Finishing example A', cameraHint: 'overjet',
      description: 'The upper right central incisor is relatively upright with a labially prominent root. The remaining dentition supplies finishing context.',
      mechanicsNote: 'An educational prescribed pose, not a periodontal diagnosis. Assess root position and the alveolar envelope before changing torque.',
    },
    {
      id: 'apical-resin', name: 'A — Raise the apical half of the pad', duration: 4,
      timeframe: 'Rebonding — wire removed', cameraHint: 'threeQuarterRight',
      teeth: { '11': { bracket: { resinPad: { raisedHalf: 'apical', thicknessMm: 0.45, color: '#e3ae55' } } } },
      wires: { upper: false, lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' } },
      auxiliaries: [],
      description: 'Load extra packable resin under the apical half of the bracket pad. Press the coronal edge firmly flush to enamel, establish the angle, remove excess and cure according to the adhesive instructions.',
      mechanicsNote: 'The slot tilts coronally. An amber resin wedge and rigid bracket tilt show the geometry directly, with an enlarged schematic in the reel. The 0.45 mm raised-edge thickness is illustrative, not a dosing prescription. No wire bend is introduced.',
    },
    {
      id: 'lingual-root-torque', name: 'A — Root lingual / crown labial', duration: 5.5,
      timeframe: 'Illustrative torque expression', cameraHint: 'overjet',
      teeth: { '11': { torque: 0, centerOfRotation: 'cr' } },
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
      },
      auxiliaries: [],
      forceVectors: [
        { origin: { tooth: '11', site: 'buccal', vRatio: 0.65, offset: [0, 0, 3] }, direction: 'labial', length: 2, color: '#35d5ed' },
        { origin: { tooth: '11', site: 'buccal', vRatio: 0.35, offset: [0, 0, 3] }, direction: 'palatal', length: 2, color: '#ffc567' },
      ],
      description: 'Engaging an appropriately sized rectangular TMA or stainless-steel wire expresses a torque couple: the root moves lingually and the crown tips labially.',
      mechanicsNote: 'Shown: 0.019 × 0.025 inch SS in a 0.022 slot (near-full-size, not literally slot filling). A 0.017 × 0.025 inch wire is a common near-full-size option in a 0.018 slot. Expression depends on clearance, ligation, stiffness, prescription and periodontal support; angles are illustrative.',
    },
    {
      id: 'apical-result', name: 'A — Hold the corrected inclination', duration: 3,
      timeframe: 'Example A result', cameraHint: 'upperOcclusal', auxiliaries: [],
      description: 'Hold the result of the apical-resin example. Monitor root position and bracket prominence rather than assuming complete torque expression.',
      mechanicsNote: 'At a fixed wire path, added pad thickness tends to seat the tooth slightly more lingually: reassess in-out. This secondary translation is discussed, not quantitatively simulated.',
    },
    {
      id: 'independent-coronal-example', name: 'B — Independent opposite-torque example', duration: 3,
      timeframe: 'Separate comparison — not relapse', resetToIdeal: true,
      teeth: { '11': { torque: 8, centerOfRotation: 'cr', bracket: { resinPad: { raisedHalf: 'coronal', thicknessMm: 0.45, color: '#e3ae55' } } } },
      wires: { upper: false, lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' } },
      auxiliaries: [], cameraHint: 'frontal',
      description: 'Separate example B begins with a relatively labially inclined upper right central incisor. Raise the coronal pad half with extra resin and seat the apical edge firmly flush before curing.',
      mechanicsNote: 'This reverses the slot tilt: it points apically. The transition into B is a comparison reset, not treatment reversal; the reel cuts directly to its endpoint.',
    },
    {
      id: 'labial-root-torque', name: 'B — Root labial / crown lingual', duration: 5.5,
      timeframe: 'Illustrative opposite torque expression', cameraHint: 'overjet',
      teeth: { '11': { torque: 0, centerOfRotation: 'cr' } },
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
      },
      auxiliaries: [],
      forceVectors: [
        { origin: { tooth: '11', site: 'buccal', vRatio: 0.65, offset: [0, 0, 3] }, direction: 'palatal', length: 2, color: '#ffc567' },
        { origin: { tooth: '11', site: 'buccal', vRatio: 0.35, offset: [0, 0, 3] }, direction: 'labial', length: 2, color: '#35d5ed' },
      ],
      description: 'With the rectangular finishing wire engaged, the reversed couple moves the root labially and tips the crown lingually.',
      mechanicsNote: 'Root movement remains constrained by alveolar anatomy and periodontal support. The animation prescribes direction and is not a clinical force-dose recommendation.',
    },
    {
      id: 'finishing-review', name: 'Review torque and in-out', duration: 3,
      timeframe: 'Finishing check', auxiliaries: [], cameraHint: 'upperOcclusal',
      description: 'Recheck torque, root position, contacts, bonding integrity and the slight lingual in-out shift from increased resin thickness. Choose the raised pad half to match the required root direction.',
      mechanicsNote: 'The bracket pad angle changes; the archwire remains unbent. Full-size is shorthand: use a slot-compatible rectangular wire and account for real wire-slot play.',
    },
  ],
} satisfies Scenario;
