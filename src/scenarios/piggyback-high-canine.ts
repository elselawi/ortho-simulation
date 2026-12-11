import type { AuxSpec, Scenario, WireSpec } from '../ortho/core/scenarioTypes.ts';

// Independent strategy comparison, not relapse followed by instant correction.
// Poses and arrows are prescribed teaching geometry, not a biological solver.
const lowerSteel = { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' } satisfies WireSpec;
const bypassTeeth = ['17', '16', '15', '14', '12', '11', '21', '22', '23', '24', '25', '26', '27'];
const baseSteel = {
  id: 'rigid-base-bypass-canine', alloy: 'ss', size: '0.019x0.025"',
  profile: 'rectangular', teeth: bypassTeeth,
} satisfies WireSpec;
const clearanceSteel = {
  ...baseSteel,
  // A real two-offset clearance step, not a T-loop. Added only AFTER space opening.
  clearanceBends: [{ between: ['14', '12'], depth: 3.0, buccalClearance: 2.0 }],
} satisfies WireSpec;
const overlay = {
  id: 'light-piggyback-overlay', arch: 'upper', alloy: 'niti', size: '0.012"', profile: 'round',
  teeth: ['16', '15', '14', '13', '12', '11', '21', '22', '23', '24', '25', '26'],
} satisfies WireSpec;
const coil = {
  type: 'openingCoil', id: 'canine-space-opening', arch: 'upper',
  between: ['12', '14'], alloy: 'niti', turns: 12, coilRadius: 0.55, wireRadius: 0.12,
} satisfies AuxSpec;
const ties = [
  { type: 'ligatureWire', tooth: '12', style: 'short', placement: 'over', replaceElastomeric: true, wireRadius: 0.10, twists: 2 },
  { type: 'ligatureWire', tooth: '13', style: 'short', placement: 'over', replaceElastomeric: true, wireRadius: 0.10, twists: 2 },
  { type: 'ligatureWire', tooth: '14', style: 'short', placement: 'over', replaceElastomeric: true, wireRadius: 0.10, twists: 2 },
] satisfies AuxSpec[];
const canineForces = [
  { origin: '13', direction: 'extrusion', length: 5.5, color: '#22d3ee', showCR: true },
  { origin: '13', direction: 'palatal', length: 4.5, color: '#22d3ee' },
  { origin: '16', direction: 'intrusion', length: 3.4, color: '#f59e0b' },
  { origin: '26', direction: 'intrusion', length: 3.4, color: '#f59e0b' },
];
export default {
  meta: {
    id: 'piggyback-high-canine',
    title: 'High Canine — Space, Clearance Step, Piggyback',
    subtitle: 'Open space first · rigid steel clearance step · ultra-light overlay',
    classification: 'Angle Class I with high labial upper right canine and localized space deficiency',
    category: 'Teaching comparison — double-wire mechanics', defaultCamera: 'frontal',
    summary: 'Independent direct-wire and piggyback examples. Open the deficient canine space on a rigid bypass base first; then remove the coil and add an occlusal/labial clearance step before engaging the light overlay. Prescribed poses, qualitative forces and schematic shared-slot wire packing, not a biomechanical prediction.',
  },
  setup: {
    brackets: { slotSize: '0.022', placement: 'mid' },
    teeth: {
      '12': { distal: 1.2 }, '14': { mesial: 1.2 },
      '13': { intrusion: 4.5, buccal: 3.5, bracket: true, centerOfRotation: 'cr' },
    },
    wires: { upper: false, lower: lowerSteel }, auxiliaries: [],
  },
  stages: [
    {
      id: 'initial-static', name: 'Initial high labial canine — insufficient space', duration: 2.2,
      timeframe: 'Initial presentation', cameraHint: 'frontal',
      description: 'The upper right canine is high and labial. The lateral incisor and first premolar encroach on its space.',
      mechanicsNote: 'Two independent illustrative strategies follow. Not a patient-specific force or biological-response simulation.',
      wires: { upper: false, lower: lowerSteel }, auxiliaries: [],
    },
    {
      id: 'continuous-niti-trap', name: 'Direct continuous NiTi — unwanted reactions', duration: 5.5,
      timeframe: 'Example A — schematic adverse response', cameraHint: 'frontal',
      description: 'Direct .014 NiTi engagement improves the canine position but intrudes and tips its neighbors in this deliberately adverse teaching comparison.',
      teeth: {
        '12': { intrusion: 1.1, tip: -7, centerOfRotation: 'cr' },
        '13': { intrusion: 2.5, buccal: 2.0, centerOfRotation: 'cr' },
        '14': { intrusion: 0.9, tip: 7, centerOfRotation: 'cr' },
      },
      wires: { upper: { alloy: 'niti', size: '0.014"', profile: 'round' }, lower: lowerSteel },
      auxiliaries: [],
      forceVectors: [
        { origin: '12', direction: 'intrusion', length: 4.5, color: '#ef4444' },
        { origin: '14', direction: 'intrusion', length: 4.5, color: '#ef4444' },
        { origin: '13', direction: 'extrusion', length: 5.5, color: '#22d3ee', showCR: true },
        { origin: '13', direction: 'palatal', length: 4.5, color: '#22d3ee' },
      ],
    },
    {
      id: 'independent-reset', name: 'Separate comparison — original deficient space', duration: 2.2,
      timeframe: 'Example B — original starting geometry', resetToIdeal: true, cameraHint: 'frontal',
      description: 'Independent reset, NOT relapse or biological recovery. A rigid .019x.025 SS wire bypasses the canine. The open coil is fitted before any clearance step or overlay.',
      teeth: {
        '12': { distal: 1.2 }, '14': { mesial: 1.2 },
        '13': { intrusion: 4.5, buccal: 3.5, bracket: true, centerOfRotation: 'cr' },
      },
      wires: { upper: baseSteel, lower: lowerSteel }, auxiliaries: [coil],
    },
    {
      id: 'open-full-canine-space', name: 'Open coil — establish full canine space first', duration: 5.0,
      timeframe: 'Space preparation before canine engagement', cameraHint: 'upperOcclusal',
      description: 'The coil opens the localized 2.4 mm deficiency on the rigid straight bypass base. The high canine is not engaged and does not move. Full ideal canine space is available at the endpoint.',
      mechanicsNote: 'Local tooth displacements are prescribed; posterior anchorage and periodontal limits must be assessed clinically. No clearance bend is present yet.',
      teeth: { '12': { distal: 0, intrusion: 0, tip: 0 }, '14': { mesial: 0, intrusion: 0, tip: 0 } },
      wires: { upper: baseSteel, lower: lowerSteel }, auxiliaries: [coil],
      forceVectors: [
        { origin: '12', direction: 'mesial', length: 4, color: '#22d3ee' },
        { origin: '14', direction: 'distal', length: 4, color: '#22d3ee' },
      ],
    },
    {
      id: 'steel-clearance-step', name: 'Full space achieved — add steel clearance step', duration: 2.2,
      timeframe: 'After adequate space, before overlay engagement', cameraHint: 'threeQuarterRight',
      description: 'Remove the open coil after adequate space is obtained. The rigid steel base now has a local occlusally directed clearance step, with labial clearance, between the lateral and premolar. The canine is still high and unengaged.',
      mechanicsNote: 'The step is a true offset plateau with rounded transitions, not a T-loop. It is not engaged in the canine bracket. Space and anchorage require monitoring; the bend is not a force-free device.',
      wires: { upper: clearanceSteel, lower: lowerSteel }, auxiliaries: [],
    },
    {
      id: 'piggyback-engagement', name: 'Engage ultra-light overlay over the clearance base', duration: 2.2,
      timeframe: 'Static appliance demonstration', cameraHint: 'frontal',
      description: 'A .012 superelastic NiTi overlay engages the displaced canine while the stepped steel base remains clear of its path. Representative steel ties illustrate engagement.',
      mechanicsNote: 'Shared-slot packing and ligatures are schematic. Reactions remain and are distributed by the steel base; arrows are qualitative, not calibrated force values.',
      wires: { upper: clearanceSteel, lower: lowerSteel, extra: [overlay] }, auxiliaries: ties,
      forceVectors: canineForces,
    },
    {
      id: 'guided-alignment', name: 'Gentle extrusion and lingual guidance — stable neighbors', duration: 6.0,
      timeframe: 'Prescribed alignment, not elapsed clinical time', cameraHint: 'frontal',
      description: 'The canine extrudes and moves lingually into the fully opened space, clear of the stepped steel base. The ideal adjacent tooth poses are held fixed for comparison.',
      mechanicsNote: 'Rigid anchorage limits, but does not eliminate, intrusive reactions and tipping moments. Stable neighboring roots are a prescribed illustration, not a guaranteed clinical outcome.',
      teeth: {
        '12': { distal: 0, intrusion: 0, tip: 0 }, '14': { mesial: 0, intrusion: 0, tip: 0 },
        '13': { intrusion: 0, buccal: 0, tip: 0, torque: 0, rotation: 0, centerOfRotation: 'cr' },
      },
      wires: { upper: clearanceSteel, lower: lowerSteel, extra: [overlay] }, auxiliaries: ties,
      forceVectors: canineForces,
    },
    {
      id: 'final-consolidation', name: 'Aligned canine — full-arch steel consolidation', duration: 2.2,
      timeframe: 'Passive final teaching endpoint', resetToIdeal: true, cameraHint: 'frontal',
      description: 'Once the canine is ready for the working wire, replace the stepped bypass base and overlay with a passive full-arch .019x.025 SS wire including the canine.',
      mechanicsNote: 'Clinical root positioning and safe transition to rectangular steel require review; the model is illustrative.',
      wires: { upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' }, lower: lowerSteel, extra: [] },
      auxiliaries: [], forceVectors: [],
    },
  ],
} satisfies Scenario;
