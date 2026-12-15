import type { Scenario, AuxSpec, WiresSpec } from '../ortho/core/scenarioTypes.ts';

const bypass: WiresSpec = {
  upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
  lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular',
    teeth: ['47','46','45','44','43','42','41','32','33','34','35','36','37'] },
};
const eyelet: AuxSpec = {
  type: 'button', id: 'micro-eyelet', tooth: '31', surface: 'labial', style: 'eyelet',
  vRatio: 0.55, offset: [0.65, 0, 0],
};
const active: AuxSpec[] = [eyelet, {
  type: 'elastic', id: 'light-thread', from: { aux: 'micro-eyelet' },
  to: { wireBetween: ['41','32'], arch: 'lower', t: 0.18 },
  grams: 20, thickness: 0.16, color: '#f4c66a', lift: 0,
}];

export default {
  meta: {
    id: 'micro-eyelet-incisor-derotation', title: 'Micro-eyelet — Bypass a Severely Rotated Lower Incisor',
    classification: 'Angle Class I with isolated mandibular incisor rotation', category: 'Targeted derotation',
    defaultCamera: 'lowerOcclusal',
    summary: 'A 55° lower left central incisor rotation with limited attachment clearance. A compact labial eyelet and light tangential traction spare the continuous stabilizing archwire. Prescribed motion, not a strain or biological-response solver; treatment speed is not predicted. Single-force traction has a net force as well as a moment, unlike a true rotational couple.',
  },
  setup: {
    teeth: { '31': { rotation: 55, bracket: false, centerOfRotation: 'cr' } },
    brackets: { slotSize: '0.022', placement: 'mid' }, wires: bypass,
  },
  stages: [
    { id: 'problem', name: 'Narrow crown, severe rotation', duration: 2,
      description: 'Limited clearance for a twin bracket; forcing a short NiTi span risks excessive curvature and unwanted adjacent-tooth forces.',
      mechanicsNote: 'No numerical strain threshold is inferred from the rotation angle. Recoverable strain depends on wire product, gauge, temperature and activation.', auxiliaries: [] },
    { id: 'eyelet', name: 'Bond the accessible labial line angle', duration: 2,
      description: 'Compact circular eyelet pad on accessible enamel; inspect isolation and occlusal clearance. The main wire bypasses the incisor.', auxiliaries: [eyelet] },
    { id: 'traction', name: 'Light tangential thread to the bypass wire', duration: 2,
      description: 'A light elastic thread delivers a horizontal tangential component and a derotating moment. Consolidated neighboring teeth and a stiff continuous base wire share the reaction.', auxiliaries: active,
      forceVectors: [{ from: { aux: 'micro-eyelet' }, to: { wireBetween: ['41','32'], arch: 'lower', t: 0.18 }, grams: 20, showCR: true }] },
    { id: 'derotation', name: 'Derotate without engaging the main wire', duration: 6,
      teeth: { '31': { rotation: 0, centerOfRotation: 'cr' } }, auxiliaries: active,
      description: 'Prescribed long-axis derotation with stable adjacent poses. Monitor translation, anchorage reaction and soft tissues; adjust the traction direction as the tooth turns.',
      mechanicsNote: 'A single force is not a pure couple. An alternative uses equal opposite non-collinear buccal and lingual forces; that alternative is explained, not installed here.',
      forceVectors: [{ from: { aux: 'micro-eyelet' }, to: { wireBetween: ['41','32'], arch: 'lower', t: 0.18 }, grams: 20, showCR: true }] },
    { id: 'passive-bracket', name: 'Reassess and bond a conventional bracket passively', duration: 2,
      teeth: { '31': { rotation: 0, bracket: true } }, auxiliaries: [],
      wires: { upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' }, lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' } },
      description: 'At review, bond and engage only once adequate clearance and passive seating are achieved. No fixed visit count or rate of biological correction is promised.' },
  ],
} satisfies Scenario;
