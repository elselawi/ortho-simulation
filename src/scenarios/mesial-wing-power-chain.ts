import type { Scenario } from '../ortho/core/scenarioTypes.ts';

/**
 * Wing selection follows the space and the direction of pull.
 * Anterior closure: the space is mesial to the terminal laterals, so the
 * mesial wing is engaged. Canine retraction: the space is distal, so the
 * distal wing is engaged and a rigid stainless-steel O-tie resists rotation;
 * engaging the mesial wing instead creates a rotational moment.
 */
export default {
  meta: {
    id: 'mesial-wing-power-chain',
    title: 'Power chain: engage the wing closest to the space',
    subtitle: 'Anterior closure and canine retraction wing-selection comparisons',
    classification: 'Angle Class I teaching setup with anterior spacing; separate UR4 extraction example',
    category: 'Power-chain biomechanics',
    defaultCamera: 'upperOcclusal',
    summary: 'Engage the tie-wing closest to the space and the direction of pull. Anterior closure uses the mesial wing; canine retraction uses the distal wing with a rigid stainless-steel O-tie. Engaging the far wing produces first-order rotation.'
  },
  setup: {
    brackets: { slotSize: '0.022', placement: 'mid' },
    wires: { upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' }, lower: false },
    auxiliaries: [],
    teeth: {
      '11': { missing: false, mesial: 0, distal: 0.5, rotation: 0 },
      '21': { missing: false, mesial: 0, distal: 0.5, rotation: 0 },
      '12': { missing: false, mesial: 0, distal: 1, rotation: 0 },
      '22': { missing: false, mesial: 0, distal: 1, rotation: 0 },
      '13': { missing: false, mesial: 0, distal: 1.5, rotation: 0, bracket: { hook: false } },
      '23': { missing: false, mesial: 0, distal: 1.5, rotation: 0 },
      '14': { missing: false, mesial: 0, distal: 0, rotation: 0 }
    }
  },
  stages: [
    {
      id: 'anterior-spaced-hold', name: '0 · Anterior spaced setup', duration: 3,
      cameraHint: 'upperOcclusal',
      description: 'Hold: spaced upper anterior segment on a working rectangular stainless-steel wire. No active chain.',
      mechanicsNote: 'Independent teaching examples; the later reset is not clinical relapse. Poses are prescribed, not mechanically predicted.',
      auxiliaries: [], forceVectors: []
    },
    {
      id: 'anterior-distal-only', name: '1 · Attachment away from the space: rotation', duration: 5,
      cameraHint: 'upperOcclusal',
      description: 'Mesial closure of the anterior spaces with lateral-incisor rotation (−16° prescribed). Orange routing terminates on the distal wings, away from the spaces.',
      mechanicsNote: 'The spaces lie mesial to the terminal laterals. Terminating on the distal wing pulls around the curved arch corner and rotates the laterals.',
      teeth: {
        '11': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '21': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '12': { missing: false, mesial: 0, distal: 0, rotation: -16, centerOfRotation: 'cr' },
        '22': { missing: false, mesial: 0, distal: 0, rotation: -16, centerOfRotation: 'cr' },
        '13': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '23': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '14': { missing: false }
      },
      auxiliaries: [{ type: 'powerChain', id: 'anterior-distal-chain', color: '#ed9952', anchors: [
        { tooth: '12', site: 'distalWing' },
        { tooth: '11', site: 'bothWings' },
        { tooth: '21', site: 'bothWings' },
        { tooth: '22', site: 'distalWing' }
      ] }],
      forceVectors: [
        { origin: { tooth: '12', site: 'distalWing' }, direction: 'mesial', length: 5, showCR: true, color: '#ed9952' },
        { origin: { tooth: '22', site: 'distalWing' }, direction: 'mesial', length: 5, showCR: true, color: '#ed9952' }
      ]
    },
    {
      id: 'anterior-independent-reset', name: '2 · Independent anterior reset', duration: 2,
      resetToIdeal: true, cameraHint: 'upperOcclusal',
      description: 'Independent comparison reset: restore the same spacing and zero rotation. This transition is not a biological reversal.',
      teeth: {
        '11': { missing: false, mesial: 0, distal: 0.5, rotation: 0 },
        '21': { missing: false, mesial: 0, distal: 0.5, rotation: 0 },
        '12': { missing: false, mesial: 0, distal: 1, rotation: 0 },
        '22': { missing: false, mesial: 0, distal: 1, rotation: 0 },
        '13': { missing: false, mesial: 0, distal: 1.5, rotation: 0 },
        '23': { missing: false, mesial: 0, distal: 1.5, rotation: 0 },
        '14': { missing: false, mesial: 0, distal: 0, rotation: 0 }
      },
      auxiliaries: [], forceVectors: []
    },
    {
      id: 'anterior-mesial-corrected', name: '3 · Mesial-wing corrected closure', duration: 5,
      cameraHint: 'upperOcclusal',
      description: 'Blue chain routing shifts to the mesial wings. Spaces close with lateral rotation held at zero in this prescribed comparison.',
      mechanicsNote: 'Here the mesial wing faces the anterior space and intended pull. Better line-of-pull alignment reduces rotational tendency; bodily translation still requires adequate wire engagement and force control.',
      teeth: {
        '11': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '21': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '12': { missing: false, mesial: 0, distal: 0, rotation: 0, centerOfRotation: 'cr' },
        '22': { missing: false, mesial: 0, distal: 0, rotation: 0, centerOfRotation: 'cr' },
        '13': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '23': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '14': { missing: false }
      },
      auxiliaries: [{ type: 'powerChain', id: 'anterior-mesial-chain', color: '#49b9da', anchors: [
        { tooth: '12', site: 'mesialWing' },
        { tooth: '11', site: 'bothWings' },
        { tooth: '21', site: 'bothWings' },
        { tooth: '22', site: 'mesialWing' }
      ] }],
      forceVectors: [
        { origin: { tooth: '12', site: 'mesialWing' }, direction: 'mesial', length: 5, showCR: true, color: '#49b9da' },
        { origin: { tooth: '22', site: 'mesialWing' }, direction: 'mesial', length: 5, showCR: true, color: '#49b9da' }
      ]
    },
    {
      id: 'canine-independent-setup', name: '4 · Independent UR canine setup', duration: 2,
      resetToIdeal: true, cameraHint: 'rightBuccal',
      description: 'Separate extraction-space example: upper right first premolar (14) absent; canine (13) starts 1.5 mm mesial, rotation zero. Incisors and contralateral canine return to ideal.',
      teeth: {
        '11': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '21': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '12': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '22': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '23': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '13': { missing: false, mesial: 1.5, distal: 0, rotation: 0, centerOfRotation: 'cr' },
        '14': { missing: true, mesial: 0, distal: 0, rotation: 0 }
      },
      auxiliaries: [], forceVectors: []
    },
    {
      id: 'canine-distal-engaged', name: '5 · Distal wing engaged: retraction without rotation', duration: 5,
      cameraHint: 'rightBuccal',
      description: 'The distal wing faces the extraction space and the distal direction of pull. A rigid stainless-steel O-tie seats the bracket against the archwire; the canine retracts 1.5 mm with rotation held at zero.',
      mechanicsNote: 'The space-facing distal wing keeps the pull close to the intended path, and the rigid O-tie resists first-order rotation.',
      teeth: { '13': { missing: false, mesial: 0, distal: 1.5, rotation: 0, centerOfRotation: 'cr' }, '14': { missing: true } },
      auxiliaries: [
        { type: 'powerChain', id: 'canine-distal-chain', color: '#49b9da', anchors: [
          { tooth: '13', site: 'distalWing' },
          { tooth: '15', site: 'slot' }, { tooth: '16', site: 'slot' }
        ] },
        { type: 'ligatureWire', id: 'otie-13', tooth: '13', style: 'short', placement: 'over', replaceElastomeric: true, alloy: 'ss', wireRadius: 0.17 }
      ],
      forceVectors: [{ origin: { tooth: '13', site: 'distalWing' }, direction: 'distal', length: 6, showCR: true, color: '#49b9da' }]
    },
    {
      id: 'canine-independent-reset', name: '6 · Independent canine reset', duration: 2,
      resetToIdeal: true, cameraHint: 'rightBuccal',
      description: 'Independent comparison reset: canine returns to 1.5 mm mesial, distal zero, rotation zero. Tooth 14 explicitly remains missing; no chain or active arrows.',
      teeth: {
        '13': { missing: false, mesial: 1.5, distal: 0, rotation: 0, centerOfRotation: 'cr' },
        '14': { missing: true, mesial: 0, distal: 0, rotation: 0 },
        '11': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '12': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '21': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '22': { missing: false, mesial: 0, distal: 0, rotation: 0 },
        '23': { missing: false, mesial: 0, distal: 0, rotation: 0 }
      },
      auxiliaries: [], forceVectors: []
    },
    {
      id: 'canine-mesial-engaged', name: '7 · Mesial wing engaged: rotational force', duration: 5,
      cameraHint: 'rightBuccal',
      description: 'The chain is attached on the mesial wing, farther from the extraction space and the distal pull. The off-centre line of pull rotates the canine +18° as it retracts.',
      mechanicsNote: 'Attaching away from the space lengthens the effective lever arm and creates a first-order rotational moment.',
      teeth: { '13': { missing: false, mesial: 0, distal: 1.5, rotation: 18, centerOfRotation: 'cr' }, '14': { missing: true } },
      auxiliaries: [
        { type: 'powerChain', id: 'canine-mesial-chain', color: '#ed9952', anchors: [
          { tooth: '13', site: 'mesialWing' },
          { tooth: '15', site: 'slot' }, { tooth: '16', site: 'slot' }
        ] },
        { type: 'ligatureWire', id: 'otie-13', tooth: '13', style: 'short', placement: 'over', replaceElastomeric: true, alloy: 'ss', wireRadius: 0.17 }
      ],
      forceVectors: [{ origin: { tooth: '13', site: 'mesialWing' }, direction: 'distal', length: 6, showCR: true, color: '#ed9952' }]
    }
  ]
} satisfies Scenario;
