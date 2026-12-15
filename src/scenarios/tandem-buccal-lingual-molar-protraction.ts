import type {
  AuxSpec,
  ButtonSpec,
  ForceVectorSpec,
  PowerChainSpec,
  Scenario
} from '../ortho/core/scenarioTypes.ts';

/**
 * Tandem mechanics for mandibular molar protraction into a second-premolar extraction space.
 *
 * Teaching sequence:
 * 0. Present a missing lower-right second premolar and an aligned lower arch.
 * 1. Seat a rigid rectangular stainless-steel working wire.
 * 2. Show the rotational side effect of a buccal-only protraction chain.
 * 3. Bond matched lingual buttons on the first premolar anchor and first molar mover.
 * 4. Show the lingual chain's opposing moment, with the buccal chain temporarily off.
 * 5. Apply both parallel chains and prescribe mesial translation with reduced yaw and roll.
 * 6. Remove the chains and buttons after closure.
 *
 * Prescribed poses and force arrows explain the geometry; they do not simulate wire binding,
 * tissue response, treatment speed, or a numerical resultant. Comparable buccal and lingual
 * forces can reduce yaw by opposing their buccolingual moment arms, while their mesial forces add.
 * Because both attachments are crown-level, sagittal tipping may remain; the premolar also takes
 * the reciprocal load, so the arch must provide anchorage and the wire is not a guarantee of bodily movement.
 */

const LINGUAL_BUTTONS: ButtonSpec[] = [
  {
    type: 'button',
    id: 'btn-44-lingual',
    tooth: '44',
    surface: 'lingual',
    style: 'button',
    vRatio: 0.54,
    color: '#d4dbe2'
  },
  {
    type: 'button',
    id: 'btn-46-lingual',
    tooth: '46',
    surface: 'lingual',
    style: 'button',
    vRatio: 0.54,
    color: '#d4dbe2'
  }
];

/** The initial, buccal-only pull from the lower first-premolar bracket to the molar tube. */
const BUCCAL_CHAIN: PowerChainSpec = {
  type: 'powerChain',
  id: 'buccal-protraction-chain',
  anchors: [
    { tooth: '44', site: 'bracketHook' },
    { tooth: '46', site: 'auxTube' }
  ],
  color: '#e4ad55'
};

/** Matched lingual chain connecting the two bonded buttons on the same mandibular arch. */
const LINGUAL_CHAIN: PowerChainSpec = {
  type: 'powerChain',
  id: 'lingual-protraction-chain',
  anchors: [{ aux: 'btn-44-lingual' }, { aux: 'btn-46-lingual' }],
  color: '#55b8a7'
};

const LINGUAL_ONLY_AUX: AuxSpec[] = [...LINGUAL_BUTTONS, LINGUAL_CHAIN];
const TANDEM_AUX: AuxSpec[] = [...LINGUAL_BUTTONS, BUCCAL_CHAIN, LINGUAL_CHAIN];

const BUCCAL_FORCE: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '46', site: 'auxTube' },
    direction: 'mesial',
    grams: 70,
    showCR: true,
    color: '#22d3ee'
  },
  {
    origin: { tooth: '44', site: 'bracketHook' },
    direction: 'distal',
    grams: 70,
    showCR: true,
    color: '#f97316'
  }
];

const LINGUAL_FORCE: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '46', site: 'lingual', vRatio: 0.54 },
    direction: 'mesial',
    grams: 70,
    showCR: true,
    color: '#34d399'
  }
];

const TANDEM_FORCES: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '46', site: 'auxTube' },
    direction: 'mesial',
    grams: 70,
    showCR: true,
    color: '#22d3ee'
  },
  {
    origin: { tooth: '46', site: 'lingual', vRatio: 0.54 },
    direction: 'mesial',
    grams: 70,
    showCR: true,
    color: '#34d399'
  },
  {
    origin: { tooth: '44', site: 'bracketHook' },
    direction: 'distal',
    grams: 140,
    showCR: true,
    color: '#f97316'
  }
];

export default {
  meta: {
    id: 'tandem-buccal-lingual-molar-protraction',
    title: 'Tandem Mechanics — Mandibular Molar Protraction',
    subtitle:
      'Parallel buccal and lingual power chains · lingual buttons on the lower first premolar and first molar · rectangular stainless-steel working wire',
    classification: 'Angle Class I with a Mandibular Second-Premolar Extraction Space',
    category: 'Extraction-Space Closure & Rotational Control',
    defaultCamera: 'lowerOcclusal',
    summary:
      'The lower right second premolar is absent, leaving an extraction space for the first molar to protract into. A buccal-only chain from the first-premolar bracket to the first-molar tube applies its mesial force buccal to the molar center of resistance, encouraging mesiolingual yaw and lingual crown roll; tube-wire binding and crossbite tendency can increase, especially when arch widths are mismatched. Bonded lingual buttons on the first premolar and molar let a second, parallel chain apply a mesial force on the opposite side. If forces and geometry are comparable, the buccolingual moment arms can reduce yaw while the mesial components add. Because both attachments are crown-level, sagittal tipping may remain; the rectangular stainless-steel wire and any other counter-moment mechanics still matter. The premolar also receives the reciprocal distal load. Prescribed movements are teaching poses, not predictions of binding, anchorage response, biological movement, or treatment rate; tandem mechanics may improve rotational control but does not guarantee faster closure.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },
    teeth: {
      // The lower right second-premolar extraction site is the space the first molar will enter.
      '45': { missing: true }
    },
    wires: {
      upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
      lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
    },
    auxiliaries: []
  },

  stages: [
    {
      id: 'presentation',
      name: 'Presentation — Second-Premolar Extraction Space',
      timeframe: 'Month 0',
      duration: 2.8,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'The aligned mandibular arch has a missing lower right second premolar. The lower right first molar is the target for mesial protraction into this space; the first premolar is the dental anchor. This is a focused mechanics example, not a complete treatment plan.',
      mechanicsNote:
        'Lower right second premolar absent · initial 0.016" NiTi · first premolar 44 is the dental anchor · first molar 46 is the protraction target.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'rectangular-working-wire',
      name: 'Rigid Rectangular Working Wire',
      timeframe: 'Working phase',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'Advance to a 0.019x0.025" rectangular stainless-steel working wire before space closure. The larger rectangular wire helps resist rotation and maintain the arch form, although it cannot cancel an eccentric force moment on its own.',
      mechanicsNote:
        '0.019x0.025" rectangular SS upper and lower working wires · no active chains yet · the wire supports control but is not a biological or wire-binding solver.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'buccal-only-pull',
      name: 'Buccal-Only Pull — Mesiolingual Rotation',
      timeframe: 'Initial space-closure attempt',
      duration: 5.4,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'A buccal power chain runs from the lower right first-premolar bracket hook to the first-molar auxiliary tube. Its mesial pull is offset buccal to the molar center of resistance, creating a yaw moment about the vertical axis. Because the chain is also attached at crown height, a sagittal tipping moment may remain; a narrow or mismatched arch can make lingual roll more problematic. The prescribed teaching pose advances the molar 1.8 mm with 12 degrees of mesiolingual yaw and mild lingual crown torque; the first-premolar anchor shows a small distal reaction. These are illustrative endpoint deltas, not calculated tooth responses.',
      mechanicsNote:
        '0.019x0.025" SS · buccal chain 44 bracket hook → 46 auxiliary tube · mesial pull buccal to CR · prescribed 46 rotation −12° and lingual crown torque · qualitative arrows only.',
      teeth: {
        '46': { mesial: 1.8, rotation: -12, torque: -4, centerOfRotation: 'cr' },
        '44': { distal: 0.25 }
      },
      auxiliaries: [BUCCAL_CHAIN],
      forceVectors: BUCCAL_FORCE
    },
    {
      id: 'bond-lingual-buttons',
      name: 'Bond Matched Lingual Buttons',
      timeframe: 'Reconfigure mechanics',
      duration: 2.0,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'Remove the buccal chain temporarily and bond stainless-steel buttons to the lingual surfaces of the lower right first premolar and first molar. Showing the buttons with the chains off makes both attachment sites clear before the lingual chain is added.',
      mechanicsNote:
        'Buttons only · bonded to lingual enamel on 44 and 46 · no chain in this step · the existing molar pose is held.',
      teeth: {},
      auxiliaries: LINGUAL_BUTTONS
    },
    {
      id: 'lingual-counter-moment',
      name: 'Lingual Chain — Opposing Yaw Moment',
      timeframe: 'Reconfigure mechanics',
      duration: 2.6,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'A matched lingual power chain now connects the two bonded buttons, applying a mesial force lingual to the molar center of resistance. Its buccolingual offset creates an opposing yaw moment about the vertical axis. The crown-level pull does not by itself cancel sagittal tipping; this stage isolates the rotational counter-moment without implying a solved biological response.',
      mechanicsNote:
        'Lingual buttons 44/46 + lingual chain only · buccal chain off for this explanatory view · opposite yaw moment shown; crown-level sagittal tipping is not canceled.',
      teeth: {},
      auxiliaries: LINGUAL_ONLY_AUX,
      forceVectors: LINGUAL_FORCE
    },
    {
      id: 'tandem-protraction',
      name: 'Tandem Protraction — Reduced Yaw, More Control',
      timeframe: 'Active space closure',
      duration: 5.4,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'Reapply the buccal chain and retain the lingual chain so both act in parallel. If their mesial forces are comparable, the opposite buccolingual offsets reduce yaw about the vertical axis while the mesial components add. Since both chain attachments sit at crown level, this pairing alone does not eliminate sagittal tipping; the rectangular wire and any other counter-moment still matter. The teaching endpoint advances 46 to 6.6 mm mesial and reduces its prescribed yaw from 12 to 2 degrees and lingual crown torque from 4 to 1 degree. A small distal displacement remains on the first-premolar anchor to acknowledge reciprocal loading. The arrows and poses do not calculate the resultant, force decay, wire binding, crossbite, anchorage response, or treatment rate.',
      mechanicsNote:
        '0.019x0.025" rectangular SS · buccal chain 44 hook → 46 tube + lingual chain 44 button → 46 button · qualitative mesial vectors · sagittal tipping may remain · distal reaction at anchor 44.',
      teeth: {
        '46': { mesial: 6.6, rotation: -2, torque: -1, centerOfRotation: 'cr' },
        '44': { distal: 0.45 }
      },
      auxiliaries: TANDEM_AUX,
      forceVectors: TANDEM_FORCES
    },
    {
      id: 'finish',
      name: 'Space Closure — Active Chains Removed',
      timeframe: 'Finishing',
      duration: 2.4,
      easing: 'easeOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The active power chains and lingual buttons are removed after the molar reaches the extraction space. The rectangular archwire remains passive to hold the endpoint. Clinical force levels, anchorage management, periodontal limits, and biological timing remain case-specific.',
      mechanicsNote:
        'Active chains and buttons removed · passive 0.019x0.025" SS wires remain · target molar held in the space-closure endpoint.',
      teeth: {},
      auxiliaries: []
    }
  ]
} satisfies Scenario;
