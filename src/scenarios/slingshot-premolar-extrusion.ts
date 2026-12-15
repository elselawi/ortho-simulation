/**
 * Slingshot Extrusion of a Lingually Blocked-Out Premolar.
 *
 * Teaching layout:
 *  - The upper right first premolar (14) starts 2.4 mm infraoccluded and 2.0 mm lingual,
 *    with no bracket; the neighboring teeth carry the initial flexible wire.
 *  - A separate, static comparison seats a light NiTi wire into the low premolar bracket.
 *    The wire path and apical arrows are qualitative warnings only: no wire stress, force
 *    magnitude, tooth response, or marginal-ridge collapse is computed.
 *  - The actual pathway resets to the original displaced premolar, leaves it unengaged, and
 *    places a rigid 0.019" x 0.025" stainless-steel base wire across the arch. An optional
 *    open-coil shape is shown separately; its loading/passive state is not modeled.
 *  - Buccal and lingual buttons anchor the clinical 3.5 oz nominal elastic. The elastic mesh
 *    is intentionally omitted: the current renderer makes straight two-point bands or closed
 *    polygons, not a single pulley-routed sling, so drawing one would risk a false path.
 *  - Qualitative arrows and the prescribed endpoint explain extrusion plus buccal guidance;
 *    adjacent tooth poses stay unchanged. This is not a biological or force solver.
 */

import type { AuxSpec, Scenario } from '../ortho/core/scenarioTypes.ts';

const BUTTONS = [
  {
    type: 'button',
    id: 'btn-14-buccal',
    tooth: '14',
    surface: 'buccal',
    style: 'button',
    vRatio: 0.56
  },
  {
    type: 'button',
    id: 'btn-14-lingual',
    tooth: '14',
    surface: 'lingual',
    style: 'button',
    vRatio: 0.56
  }
] satisfies AuxSpec[];

const OPTIONAL_PASSIVE_SPACE_COIL: AuxSpec = {
  type: 'openingCoil',
  between: ['13', '15'],
  arch: 'upper',
  alloy: 'niti',
  turns: 10,
  visible: true
};

export default {
  meta: {
    id: 'slingshot-premolar-extrusion',
    title: 'Slingshot Extrusion — Lingually Blocked-Out Premolar',
    subtitle:
      'Rigid 0.019" × 0.025" stainless base wire · paired buccal and lingual buttons · one 3.5 oz elastic',
    classification: 'Angle Class I — Infraoccluded, Lingually Blocked-Out Upper Premolar',
    category: 'Vertical Eruption & Anchorage Control',
    defaultCamera: 'upperOcclusal',
    summary:
      'A teaching case for an infraoccluded, lingually displaced upper right first premolar. The first wire-engagement image is a separate static warning comparison, not a treatment step: a low flexible NiTi wire may create a steep deflection and reciprocal loading, but the scenario does not calculate wire stress or biological response. The treatment setup bypasses the premolar with a rigid 0.019" × 0.025" stainless-steel archwire, optionally uses a passive open coil when space needs protection, and bonds buccal and lingual buttons. The elastic factory cannot faithfully route a single pulley sling, so the 3.5 oz clinical route is explained in narration instead of drawn. Qualitative arrows and the prescribed endpoint show extrusion plus gentle buccal guidance while neighboring tooth poses remain unchanged.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },
    teeth: {
      '14': {
        lingual: 2.0,
        intrusion: 2.4,
        bracket: false
      }
    },
    wires: {
      upper: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true },
      lower: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true }
    },
    auxiliaries: []
  },

  stages: [
    {
      id: 'presentation',
      name: 'Presentation — Low and Lingual Premolar',
      timeframe: 'Initial assessment',
      duration: 2.4,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The upper right first premolar is 2.4 mm infraoccluded and 2.0 mm lingual to the arch line. It is left unbracketed; the surrounding teeth carry a light 0.014" NiTi wire. This is the clinical problem to solve, not a diagnosis of ankylosis.',
      mechanicsNote:
        'FDI 14: bracket off · 0.014" round NiTi upper and lower · adjacent teeth remain at their baseline positions.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'niti-engagement-comparison',
      name: 'Separate Comparison — Direct NiTi Engagement Risk',
      timeframe: 'Static warning comparison · not a treatment visit',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'A separate static comparison shows the flexible 0.014" NiTi wire engaged in a bracket on the submerged premolar. The resulting wire path is a qualitative illustration of the steep deflection; red apical arrows on the adjacent teeth are qualitative reciprocal-force warnings. No tooth is moved, no force magnitude is solved, and no marginal-ridge collapse is simulated.',
      mechanicsNote:
        'Independent endpoint still only: bracket 14 on · 0.014" round NiTi · qualitative apical arrows at 13 and 15 · no prescribed movement or wire-stress calculation.',
      teeth: {
        '14': { bracket: true }
      },
      forceVectors: [
        {
          origin: { tooth: '13', site: 'slot' },
          direction: 'intrusion',
          length: 4.8,
          showCR: true,
          color: '#ef4444'
        },
        {
          origin: { tooth: '15', site: 'slot' },
          direction: 'intrusion',
          length: 4.8,
          showCR: true,
          color: '#ef4444'
        }
      ]
    },
    {
      id: 'rigid-base-and-space-option',
      name: 'Reset Comparison — Rigid Base and Optional Space Holder',
      timeframe: 'Correct setup · optional space-maintenance insert',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      resetToIdeal: true,
      description:
        'Reset to the displaced, unbracketed premolar as a separate correct-setup image. A rigid 0.019" × 0.025" stainless-steel wire bypasses 14. If the mesiodistal site needs guarding, a passive open-coil spring may be used clinically. The coil shape shown here is only an optional visual reference: its preload/passive state and force are not modeled, and it is omitted from the ample-space sling sequence.',
      mechanicsNote:
        'Independent setup still: 0.019" × 0.025" rectangular SS base wire · 14 unbracketed · optional open-coil shape between 13 and 15; no state/load model.',
      teeth: {
        '14': { lingual: 2.0, intrusion: 2.4, bracket: false }
      },
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      auxiliaries: [OPTIONAL_PASSIVE_SPACE_COIL]
    },
    {
      id: 'bond-buttons',
      name: 'Bond Buccal and Lingual Buttons',
      timeframe: 'Attachment placement',
      duration: 2.6,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The optional coil is omitted in this example because the site already has adequate mesiodistal space. Clinically low-profile bondable buttons are placed on the buccal and lingual surfaces of 14 while the rigid rectangular base wire remains in place. The elastic is still off so both attachments can be checked; the fixed-size button meshes are a schematic, not a scale drawing.',
      mechanicsNote:
        '0.019" × 0.025" rectangular SS upper and lower · 14 unbracketed · buttons on both surfaces · bands-off inspection before sling placement.',
      teeth: {},
      auxiliaries: BUTTONS
    },
    {
      id: 'slingshot-extrusion',
      name: 'Slingshot — Controlled Extrusion and Buccal Guidance',
      timeframe: 'Active eruption phase',
      duration: 5.2,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'Clinically, one 1/8" or 3/16" elastic, nominally rated at 3.5 oz, runs from the lingual button, over the rigid wire, and down to the buccal button. The wire acts as an occlusal pulley: both strands contribute to a unified extrusive vector, while the lingual leg adds gentle buccal guidance. The elastic is intentionally not drawn because this renderer supports straight two-point bands or closed polygons, not a collision-safe pulley route; the arrows are qualitative only.',
      mechanicsNote:
        'Clinical sling path described but mesh omitted · nominal 3.5 oz rating is not a solved tooth force · qualitative extrusion and buccal-guidance arrows · only 14 moves by prescription.',
      teeth: {
        '14': {
          lingual: 0,
          buccal: 0,
          intrusion: 0,
          extrusion: 0,
          tip: 0,
          torque: 0,
          rotation: 0
        }
      },
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      auxiliaries: BUTTONS,
      forceVectors: [
        {
          origin: { aux: 'btn-14-buccal' },
          direction: 'occlusal',
          length: 8.0,
          color: '#f59e0b'
        },
        {
          origin: { tooth: '14', site: 'buccal' },
          direction: 'buccal',
          length: 4.8,
          color: '#34d399'
        }
      ]
    },
    {
      id: 'engage-and-finish',
      name: 'Premolar in the Arch — Engage and Finish',
      timeframe: 'After eruption into the arch',
      duration: 2.8,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'Once the premolar has erupted into the arch, remove the sling buttons and bond a bracket in the planned position. Engage it into the rectangular working wire only when the wire can seat without a steep deflection. Check marginal-ridge levels, root position, and occlusal contacts as treatment continues.',
      mechanicsNote:
        '14 returned to ideal pose · bracket rebonded · 0.019" × 0.025" rectangular SS wires · buttons and elastic removed.',
      teeth: {
        '14': { bracket: true }
      },
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      auxiliaries: []
    }
  ]
} satisfies Scenario;
