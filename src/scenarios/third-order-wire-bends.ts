import type { Scenario, WiresSpec } from '../ortho/core/scenarioTypes.ts';

/**
 * Independent direction demonstrations, NOT one patient's treatment sequence.
 * The supported wire DSL has no torsion-angle, plier or terminal-cinch geometry.
 * Rectangular segments provide context only: the reel's labeled schematic must
 * depict the two Tweed pliers, isolated twist and terminal cinches honestly.
 * Root poses are prescribed illustrations, not a wire/periodontal solver.
 */
const tmaWires = {
  upper: false,
  lower: false,
  extra: [
    { id: 'right-passive-tma', arch: 'upper', alloy: 'tma', size: '0.019x0.025"', profile: 'rectangular', teeth: ['17', '16', '15', '14', '13', '12'] },
    { id: 'isolated-anterior-tma', arch: 'upper', alloy: 'tma', size: '0.019x0.025"', profile: 'rectangular', teeth: ['12', '11', '21', '22'] },
    { id: 'left-passive-tma', arch: 'upper', alloy: 'tma', size: '0.019x0.025"', profile: 'rectangular', teeth: ['22', '23', '24', '25', '26', '27'] },
  ],
} satisfies WiresSpec;

const ssWires = {
  upper: false,
  lower: false,
  extra: [
    { id: 'right-passive-ss', arch: 'upper', alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', teeth: ['17', '16', '15', '14', '13', '12'] },
    { id: 'isolated-anterior-ss', arch: 'upper', alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', teeth: ['12', '11', '21', '22'] },
    { id: 'left-passive-ss', arch: 'upper', alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', teeth: ['22', '23', '24', '25', '26', '27'] },
  ],
} satisfies WiresSpec;

export default {
  meta: {
    id: 'third-order-wire-bends',
    title: 'Third-Order Wire Bends — Two Tweed Pliers',
    subtitle: 'Independent rectangular-wire comparisons: incisal edge lingual → root lingual; edge labial → root labial.',
    classification: 'Angle Class I finishing — educational torque direction comparison',
    category: 'Finishing / third-order bends',
    defaultCamera: 'overjet',
    summary: 'Two Tweed pliers isolate a rectangular TMA or stainless-steel span while adjacent segments remain passive. The twist and cinched ends are conceptual schematic instructions, not native wire geometry. Prescribed crown-pivot root movement illustrates direction only; the examples reset independently.',
  },
  setup: {
    brackets: { slotSize: '0.022', placement: 'mid' },
    teeth: { '11': { torque: 0, centerOfRotation: 'crown' } },
    wires: tmaWires,
    auxiliaries: [],
  },
  stages: [
    {
      id: 'passive-tma-baseline', name: 'A — Passive rectangular TMA baseline', duration: 3,
      timeframe: 'Independent example A', cameraHint: 'overjet',
      description: 'Begin with a passive rectangular TMA wire. Two Tweed torque pliers control the limits of the selected anterior span; preserve the adjacent wire segments without unintended bends.',
      mechanicsNote: 'Shown as three contiguous drawing segments, not three separately cut clinical wires. Use root-visible imaging (gingiva 0–15) and a lateral close-up. No native plier, twist or cinch geometry is claimed.',
    },
    {
      id: 'incisal-edge-lingual', name: 'A — Twist the incisal edge lingually', duration: 4,
      timeframe: 'Extraoral bend instruction', cameraHint: 'threeQuarterRight',
      description: 'With two Tweed pliers isolating the rectangular span, turn its incisal edge lingually. Keep the neighboring segments passive, then re-engage and ligate the wire. Cinch the distal ends to help limit sliding and unwanted crown flare.',
      mechanicsNote: 'This is a third-order twist about the wire long axis, not an in-out step or vertical bend. The reel schematic supplies the twist and cinches; native wire geometry remains untwisted. Cinching limits, but does not eliminate, crown effects.',
    },
    {
      id: 'lingual-root-response', name: 'A — Root lingual, crown restrained', duration: 6,
      timeframe: 'Illustrative torque expression', cameraHint: 'overjet',
      teeth: { '11': { torque: 12, centerOfRotation: 'crown' } },
      forceVectors: [
        { origin: { tooth: '11', site: 'apex' }, direction: 'palatal', length: 3, color: '#37cee8', showCR: false },
      ],
      description: 'The lingually turned incisal edge produces lingual-root torque when the rectangular wire is engaged. The upper right central root moves palatally; adjacent teeth remain at their passive baseline.',
      mechanicsNote: 'Positive torque is crown-labial/root-lingual in this DSL. A crown pivot emphasizes root movement while restraining crown displacement; it is not proof that cinches alone create a fixed pivot. The +12° endpoint is an illustrative pose, not the plier twist angle or a prescribed clinical dose.',
    },
    {
      id: 'independent-ss-reset', name: 'B — RESET: independent passive SS example', duration: 0.1,
      timeframe: 'Editorial cut — not treatment reversal', cameraHint: 'overjet',
      resetToIdeal: true,
      teeth: { '11': { torque: 0, centerOfRotation: 'crown' } },
      wires: ssWires, auxiliaries: [],
      description: 'Reset completely to a passive starting pose for a separate opposite-direction example on rectangular stainless steel. This is not relapse, reversal or a TMA-to-SS treatment progression.',
      mechanicsNote: 'The reel must cut to this stage endpoint; do not present the interpolated reset as biological movement. Alloy choice is illustrative, not a controlled comparison of torque magnitude.',
    },
    {
      id: 'incisal-edge-labial', name: 'B — Twist the incisal edge labially', duration: 4,
      timeframe: 'Independent opposite bend instruction', cameraHint: 'threeQuarterRight',
      description: 'In this independent example, reverse the two-Tweed-plier twist: turn the incisal edge of the isolated rectangular span labially. Preserve passive neighboring segments and cinch the distal ends to help limit unintended crown flare.',
      mechanicsNote: 'The same directional principles apply to rectangular TMA and stainless steel, but stiffness, springback and required activation differ. Twist and terminal cinches are shown only in the labeled reel schematic.',
    },
    {
      id: 'labial-root-response', name: 'B — Root labial, crown restrained', duration: 6,
      timeframe: 'Illustrative opposite torque expression', cameraHint: 'overjet',
      teeth: { '11': { torque: -12, centerOfRotation: 'crown' } },
      forceVectors: [
        { origin: { tooth: '11', site: 'apex' }, direction: 'labial', length: 3, color: '#ffbe62', showCR: false },
      ],
      description: 'The labially turned incisal edge produces labial-root torque. The root moves labially while the crown is restrained and adjacent segments remain passive.',
      mechanicsNote: 'Negative torque is crown-lingual/root-labial in this DSL. The −12° crown-pivot endpoint illustrates direction, not a force calculation. Wire-slot play, ligation, alloy, bracket prescription and periodontal support affect actual expression.',
    },
    {
      id: 'root-position-review', name: 'Review — root direction and biological limits', duration: 3,
      timeframe: 'Independent example B endpoint', cameraHint: 'overjet', auxiliaries: [],
      description: 'Hold the labial-root endpoint with roots visible. Compare the independent examples: incisal edge lingual → root lingual; incisal edge labial → root labial. Maintain passive neighboring segments and terminal retention.',
      mechanicsNote: 'Assess alveolar boundaries, root proximity and periodontal support clinically. Crown restraint is an illustrative assumption; terminal cinches are not a guarantee against flare. Do not infer numerical moments or biological response from this animation.',
    },
  ],
} satisfies Scenario;
