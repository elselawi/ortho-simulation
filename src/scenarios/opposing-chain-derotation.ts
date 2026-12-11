import type { AuxSpec, Scenario, WiresSpec } from '../ortho/core/scenarioTypes.ts';

// Idealized, prescribed kinematics: no tissue-response or force-equilibrium solver.
// Space and stable anchorage are assumed established before this focused lesson.
const bypass: WiresSpec = {
  upper: { alloy: 'ss', size: '0.019x0.025', teeth: ['17','16','15','13','12','11','21','22','23','24','25','26','27'] },
  lower: { alloy: 'ss', size: '0.019x0.025' }
};
const buttons: AuxSpec[] = [
  { type: 'button', id: 'premolar-buccal', tooth: '14', surface: 'buccal', vRatio: 0.76, offset: [1.4, 0, -0.35], diameter: 1.6 },
  { type: 'button', id: 'premolar-lingual', tooth: '14', surface: 'lingual', vRatio: 0.55, diameter: 1.6, thickness: 0.5 },
  { type: 'button', id: 'canine-buccal', tooth: '13', surface: 'buccal', vRatio: 0.55 },
  { type: 'button', id: 'molar-lingual', tooth: '16', surface: 'lingual', vRatio: 0.55 }
];
const active: AuxSpec[] = [
  ...buttons,
  { type: 'powerChain', anchors: [{ aux: 'premolar-buccal' }, { aux: 'canine-buccal' }], color: '#66c9f0' },
  { type: 'powerChain', anchors: [{ aux: 'premolar-lingual' }, { aux: 'molar-lingual' }], color: '#efba66' }
];
export default {
  meta: {
    id: 'opposing-chain-derotation', title: 'Opposing Chains — Premolar Derotation',
    classification: 'Angle Class I', category: 'Couple mechanics', defaultCamera: 'upperOcclusal',
    summary: 'Bypass a severely rotated premolar; opposing buccal and lingual chains create a rotational moment before main-wire engagement. Ideal equal parallel forces form a pure couple; clinical force balance and anchorage require monitoring.'
  },
  setup: { brackets: { slotSize: '0.022' }, teeth: { '14': { rotation: 75, centerOfRotation: 'cr', bracket: false } }, wires: bypass },
  stages: [
    { id: 'presentation', name: 'Severe rotation — bypass main wire', duration: 2.2, auxiliaries: [], description: '75 degree rotation. Do not force continuous NiTi engagement: substantial deflection, binding and neighboring tipping are risks, not a simulated failed experiment.' },
    { id: 'attachments', name: 'Buccal and low-profile lingual buttons', duration: 2, auxiliaries: buttons },
    { id: 'activate', name: 'Opposing light chains', duration: 2, auxiliaries: active,
      mechanicsNote: 'Anchorage is stabilized by the working archwire. Anchor positions are a clinical schematic, not a computed exact couple; equal parallel opposite vectors describe the ideal limit.',
      forceVectors: [
        { origin: { aux: 'premolar-buccal' }, to: { aux: 'canine-buccal' }, grams: 30, color: '#66c9f0' },
        { origin: { aux: 'premolar-lingual' }, to: { aux: 'molar-lingual' }, grams: 30, color: '#efba66' }
      ] },
    { id: 'derotate', name: 'Partial derotation — stop before attachment impingement', duration: 7, teeth: { '14': { rotation: 30, centerOfRotation: 'cr' } }, auxiliaries: active,
      mechanicsNote: 'Prescribed pure long-axis movement for teaching, not a prediction of force balance or treatment speed. Reassess chain directions and activation as the tooth turns.' },
    { id: 'engage', name: 'Remove buttons and chains — bond true premolar bracket', duration: 2.2,
      teeth: { '14': { bracket: true } }, auxiliaries: [],
      wires: { upper: { alloy: 'niti', size: '0.014' }, lower: { alloy: 'ss', size: '0.019x0.025' } },
      description: 'At 30 degrees residual rotation, remove temporary attachments before they approach adjacent enamel. Bond a correctly positioned premolar bracket and engage light 0.014-inch NiTi. Residual angle is illustrative, not a clinical threshold.' },
    { id: 'wire-finish', name: 'Light NiTi completes residual derotation', duration: 5,
      teeth: { '14': { rotation: 0, centerOfRotation: 'cr', bracket: true } }, auxiliaries: [],
      description: 'Complete the smaller remaining rotation on the light main archwire; retain and monitor correction.' }
  ]
} satisfies Scenario;
