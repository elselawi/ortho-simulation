import type { Scenario } from '../ortho/core/scenarioTypes.ts';

/** Two independent teaching examples; prescribed root motion, not a spring-force solver. */
export default {
  meta: {
    id: 'warren-spring-root-control',
    title: 'Warren Spring — Independent Labial and Palatal Root Control',
    subtitle: 'Incisal versus gingival paddle on round 0.018-inch stainless steel',
    classification: 'Angle Class I — isolated upper lateral incisor root inclination',
    category: 'Finishing / individual root torque',
    defaultCamera: 'threeQuarterRight',
    summary: 'Independent examples, not a treatment reversal. A twin-coil Warren spring braces neighboring brackets and applies pressure through an incisal or gingival labial paddle. Tooth motion and arrows are qualitative prescribed illustrations, not computed loads or biological predictions.',
  },
  setup: {
    brackets: { slotSize: '0.022', placement: 'mid' },
    teeth: { '12': { torque: 12, centerOfRotation: 'crown' } },
    wires: {
      upper: { alloy: 'ss', size: '0.018"', profile: 'round' },
      lower: { alloy: 'ss', size: '0.018"', profile: 'round' },
    },
    auxiliaries: [],
  },
  stages: [
    {
      id: 'a-initial-palatal-root', name: 'A — Initial palatal root', duration: 3,
      timeframe: 'Independent example A — initial', cameraHint: 'overjet',
      description: 'The upper right lateral incisor has positive crown torque and a palatally displaced root. The crown reference is held while the root correction is illustrated.',
      mechanicsNote: 'Round 0.018-inch SS does not itself supply rectangular-wire third-order torque. A separate Warren spring supplies the illustrated couple; assess alveolar limits and periodontal support clinically.',
      auxiliaries: [],
    },
    {
      id: 'a-incisal-labial-root', name: 'A — Incisal paddle / root labial', duration: 6,
      timeframe: 'Example A — prescribed correction', cameraHint: 'overjet',
      teeth: { '12': { torque: 0, centerOfRotation: 'crown' } },
      auxiliaries: [
        { type: 'torquingSpring', id: 'warren-a', tooth: '12', style: 'warren', direction: 'labialRoot', adjacentTeeth: ['11', '13'], alloy: 'ss', wireRadius: 0.2286 },
      ],
      forceVectors: [
        { origin: { tooth: '12', site: 'buccal', vRatio: 0.76, offset: [0, 0, 2] }, direction: 'palatal', length: 2.4, color: '#ffc567' },
        { origin: { tooth: '12', site: 'slot', offset: [0, 0, 2] }, direction: 'labial', length: 2.4, color: '#35d5ed' },
      ],
      description: 'The incisal U-paddle contacts the labial crown above the bracket. Two helical coils flank the target bracket and two lateral tails brace the adjacent central incisor and canine brackets. The root moves labially toward ideal while the crown reference stays fixed.',
      mechanicsNote: 'Gold: palatal pressure at the incisal paddle. Cyan: opposing labial bracket-wire reaction. The vertical separation supplies a couple; arrows are qualitative forces, not root displacement or calibrated force values. Spring radius 0.2286 mm depicts 0.018-inch wire.',
    },
    {
      id: 'b-independent-labial-root', name: 'B — Separate initial labial root', duration: 3,
      timeframe: 'Independent example B — NOT relapse', cameraHint: 'overjet', resetToIdeal: true,
      teeth: { '12': { torque: -12, centerOfRotation: 'crown' } },
      auxiliaries: [],
      description: 'A separate comparison starts with negative crown torque and a labially prominent root. This is an independent initial condition, not relapse or reversal of example A. No active spring is present in this diagnostic stage.',
      mechanicsNote: 'Use the endpoint of this reset for a comparison cut: the incoming interpolation is not clinical tooth movement. The same round 0.018-inch SS base archwire remains in the 0.022-inch slots.',
    },
    {
      id: 'b-gingival-palatal-root', name: 'B — Gingival paddle / root palatal + cinch-back', duration: 6,
      timeframe: 'Example B — prescribed correction', cameraHint: 'overjet',
      teeth: { '12': { torque: 0, centerOfRotation: 'crown' } },
      auxiliaries: [
        { type: 'torquingSpring', id: 'warren-b', tooth: '12', style: 'warren', direction: 'palatalRoot', adjacentTeeth: ['11', '13'], cinchBack: ['17', '27'], alloy: 'ss', wireRadius: 0.2286 },
      ],
      forceVectors: [
        { origin: { tooth: '12', site: 'buccal', vRatio: 0.25, offset: [0, 0, 2] }, direction: 'palatal', length: 2.4, color: '#ffc567' },
        { origin: { tooth: '12', site: 'slot', offset: [0, 0, 2] }, direction: 'labial', length: 2.4, color: '#35d5ed' },
      ],
      description: 'Reverse the paddle to the gingival labial crown. The palatal paddle pressure now lies gingival to the opposing bracket reaction, reversing the couple: the root corrects palatally around the crown reference. Both lateral tails continue to brace neighboring brackets.',
      mechanicsNote: 'Distal terminal bends behind the upper second-molar tubes depict cinch-backs to restrain forward archwire sliding and unwanted incisor flaring. These bends are schematic restraint geometry, not a solved mechanical boundary condition. Monitor reciprocal neighbor loads, anchorage, root position and tissue clearance; do not infer a clinical activation dose.',
    },
  ],
} satisfies Scenario;
