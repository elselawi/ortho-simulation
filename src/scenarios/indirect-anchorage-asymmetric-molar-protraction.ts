/**
 * Indirect Anchorage for Asymmetric Molar Protraction — clean teaching build.
 *
 * Narrative arc (each beat is its own stage so the reel can film it):
 *  0. Presentation — lower right first molar missing, second molar drifted mesially and
 *     tipped into the space, third molar following. Anterior segment intact.
 *  1. The direct trap — a heavy power chain from the second molar to the first premolar
 *     moves the molar only slightly and tips it further, while the equal and opposite
 *     reaction drags the right premolars, canine and incisors distally and lingually:
 *     the lower midline shifts to the right on screen. The reaction decays smoothly from
 *     the chain toward the midline (45 > 44 > 43 > 42 > 41) so the segment drifts as a
 *     unit instead of one premolar driving through its neighbor.
 *  2. Reset (editorial cut, never filmed) — the failed attempt is abandoned and the
 *     situation returns to the presenting state: anterior segment centered, space reopened,
 *     molar back at its presenting drift. This exists so the reel can cut from the verdict
 *     straight to the correction; the reset is a production device, not a claim that
 *     anything repaired the damage.
 *  3. Indirect anchorage — a self-drilling titanium mini-implant (1.5–2.0 mm × 8 mm class)
 *     is placed interradicularly between the canine and first premolar. A rigid stainless
 *     steel stabilizing wire (the clinical 0.019" × 0.025" / 0.021" × 0.025" SS bar) is
 *     bonded from the TAD head to the labial surface of both teeth. The protraction chain
 *     starts on the splinted canine — never on the screw — and runs to buttons on the
 *     second and third molars. From the clean presenting state the molars begin to move
 *     while the anterior segment simply stays put: the side effects never appear.
 *  4. Bodily protraction — the molars upright and translate bodily into the first-molar
 *     site while the anterior segment and midline stay put.
 *  5. Bone-borne finish — TAD removed, space closed, midline coincident.
 *
 * Representations (the engine has no rectangular sectional-wire primitive, so the scenario
 * stays declarative): the rigid splint is a passive high-stiffness SS laceback from the TAD
 * head to the first-premolar and canine brackets; the active element is an elastomeric
 * power chain (the brief allows a NiTi closed coil or a power chain — a coil drawn as a
 * single straight span would cut through the premolar crowns, so the arch-following chain
 * is the faithful rendering).
 */

import type {
  AuxSpec,
  ButtonSpec,
  ForceVectorSpec,
  LigatureWireSpec,
  PowerChainSpec,
  Scenario,
  TadSpec
} from '../ortho/core/scenarioTypes.ts';

/** Interradicular mini-implant between the lower right canine and first premolar. */
const TAD_R43_44: TadSpec = {
  type: 'tad',
  id: 'tad-r43-44',
  betweenTeeth: ['43', '44'],
  side: 'buccal',
  // Head at the mucogingival junction, standing buccal to the alveolar mucosa so the
  // rigid splint and the chain stay on the labial surface instead of sinking into gum.
  apicalOffset: 6.2,
  buccalOffset: 1.4,
  length: 8.0,
  diameter: 1.6,
  insertionAngle: 25,
  style: 'interradicular',
  color: '#b8c4d0'
};

/** Bondable buttons on the second and third molars — the chain attachments. */
const MOLAR_BUTTONS: ButtonSpec[] = [
  {
    type: 'button',
    id: 'btn-r47',
    tooth: '47',
    surface: 'buccal',
    style: 'button',
    diameter: 2.4,
    vRatio: 0.55,
    color: '#c7d2da'
  },
  {
    type: 'button',
    id: 'btn-r48',
    tooth: '48',
    surface: 'buccal',
    style: 'button',
    diameter: 2.4,
    vRatio: 0.55,
    color: '#c7d2da'
  }
];

/**
 * Rigid stabilizing bar. The clinical bar is rectangular 0.019×0.025 / 0.021×0.025 SS;
 * this passive, high-stiffness SS laceback from the TAD head to the first premolar and
 * canine brackets is the closest declarative 3D analogue.
 */
const RIGID_SPLINT: LigatureWireSpec = {
  type: 'ligatureWire',
  id: 'splint-r43-44',
  style: 'laceback',
  anchors: [{ tad: 'tad-r43-44' }, '44', '43'],
  alloy: 'ss',
  wireRadius: 0.27,
  replaceElastomeric: false
};

/**
 * The active protraction chain: splinted canine → second molar → third molar.
 * It deliberately does NOT start on the TAD — the TAD stabilises the canine-premolar
 * unit through the rigid splint, so the reaction reaches bone through that unit.
 * Starting the chain on the screw would be direct anchorage and would also drop the
 * chain through the alveolar mucosa.
 */
const INDIRECT_CHAIN: PowerChainSpec = {
  type: 'powerChain',
  anchors: [{ tooth: '43', site: 'bracketHook' }, { aux: 'btn-r47' }, { aux: 'btn-r48' }],
  color: '#7ca7c9',
  force: 150,
  grams: 150
};

const INDIRECT_AUX: AuxSpec[] = [TAD_R43_44, ...MOLAR_BUTTONS, RIGID_SPLINT, INDIRECT_CHAIN];

/** The failed direct attempt: a heavy chain from the second molar to the first premolar. */
const DIRECT_CHAIN: PowerChainSpec = {
  type: 'powerChain',
  anchors: ['47', '45', '44'],
  color: '#d7a46a',
  force: 180,
  grams: 180
};

/** Trap mechanics: the mesial molar pull and its equal/opposite anterior reaction. */
const DIRECT_FORCES: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '47', site: 'bracketHook' },
    direction: 'mesial',
    grams: 180,
    showCR: true,
    color: '#22d3ee'
  },
  {
    origin: { tooth: '44', site: 'bracketHook' },
    direction: 'distal',
    grams: 180,
    showCR: true,
    color: '#f97316'
  }
];

/**
 * Indirect mechanics: the active mesial pull (cyan) starts on the splinted canine and runs
 * to the molars; the equal/opposite distal load (orange) enters the rigid splint at the
 * canine and is handed to the TAD and cortical bone — not to the incisors.
 */
const INDIRECT_FORCES: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { aux: 'btn-r47' },
    to: { tooth: '43', site: 'bracketHook' },
    grams: 150,
    length: 6.2,
    showCR: true,
    color: '#22d3ee'
  },
  {
    origin: { tooth: '43', site: 'bracketHook' },
    to: { aux: 'btn-r47' },
    grams: 150,
    length: 6.2,
    color: '#f97316'
  }
];

/** The presenting drift of the posterior segment, restated for the reset stage. */
const PRESENTING_DRIFT = {
  '46': { missing: true },
  '47': { mesial: 3.2, tip: 9, rotation: 5, torque: -2 },
  '48': { mesial: 1.8, tip: 5, rotation: 3 }
};

export default {
  meta: {
    id: 'indirect-anchorage-asymmetric-molar-protraction',
    title: 'Indirect Anchorage — Asymmetric Molar Protraction',
    subtitle:
      'Mandibular right first molar loss · TAD between the canine and first premolar · rigid SS splint · protraction chain to the second and third molars',
    classification: 'Mandibular Right First Molar Loss with Asymmetric Posterior Space Closure',
    category: 'Anchorage & Space Closure',
    defaultCamera: 'lowerOcclusal',
    summary:
      'A unilateral mandibular first-molar space closed by protracting the second and third molars. The direct attempt pulls the molars against the anterior arch: the molar gains little and tips further, while the equal and opposite reaction drags the right canine and premolars distally, shifts the lower midline and tips the incisors lingually. After an editorial reset back to the presenting state, a small self-drilling titanium mini-implant is placed between the lower right canine and first premolar and a rigid stainless steel stabilizing bar is bonded from the TAD head to the labial surface of both teeth. The canine-premolar unit is splinted to cortical bone, so the reactive distal and transverse vectors are absorbed by the TAD before they ever reach the anterior segment. The protraction chain starts on the splinted canine — not on the TAD — and runs to buttons on the second and third molars, isolating the mesial vector to the posterior segment for bodily protraction with the midline and incisor torque simply never moving.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Clean presentation: missing lower right first molar, the second molar drifted
      // mesially and tipped into the space, the third following. Anterior segment intact —
      // the direct-trap stage produces the drift on screen.
      ...PRESENTING_DRIFT
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: 0, vertical: 0, transverse: 0 }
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
      name: 'Initial Presentation',
      timeframe: 'Month 0',
      duration: 2.6,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'The lower right first molar is missing. The second molar has drifted mesially about 3 mm and tipped into the space, and the third molar has followed. The anterior segment, midline and incisor torque are intact: this is a pure posterior space-closure problem on one side only.',
      mechanicsNote:
        'Diagnosis · 0.022" edgewise · 0.014" NiTi upper and lower · no active auxiliaries yet. The left side is the untouched control.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'direct-trap',
      name: 'The Direct Trap — the Anterior Segment Pays',
      timeframe: 'Months 1–4',
      duration: 5.2,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'A heavy 180 g power chain runs directly from the second molar through the second premolar to the first premolar on a light round NiTi wire. The molar gains about 1.4 mm and tips further mesially instead of uprighting. The equal and opposite reaction is delivered to the anterior segment, decaying from the chain toward the midline: the second premolar drifts 2.6 mm distally, the first premolar 2.3 mm, the canine 2 mm, the lateral 1.7 mm and the central 1.4 mm — each tooth retreating faster than its mesial neighbor so the segment drifts as a unit — while the incisors tip lingually and the lower midline shifts to the right. Direct unilateral protraction against the dental arch cannot work.',
      mechanicsNote:
        'Direct anchorage only · 0.014"/0.016" NiTi · 180 g chain 47 → 45 → 44 · the reactive distal and transverse vectors load the anterior segment as a unit (45 > 44 > 43 > 42 > 41, no tooth driving through its neighbor): midline shift plus lingual incisor tipping. No TAD.',
      wires: {
        upper: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '47': { mesial: 4.6, tip: 12, rotation: 7, torque: -2 },
        '48': { mesial: 2.6, tip: 7, rotation: 4 },
        '45': { distal: 2.6, torque: -2 },
        '44': { distal: 2.3, lingual: 0.4, torque: -4, rotation: -3 },
        '43': { distal: 2.0, lingual: 0.5, torque: -4, rotation: -4 },
        '42': { distal: 1.7, lingual: 0.9, torque: -5, rotation: -3 },
        '41': { distal: 1.4, lingual: 0.8, torque: -4, rotation: -2 }
      },
      auxiliaries: [DIRECT_CHAIN],
      forceVectors: DIRECT_FORCES
    },
    {
      id: 'reset',
      name: 'Editorial Reset — Back to the Presenting Situation',
      timeframe: 'Cut',
      duration: 0.8,
      easing: 'easeOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'Production device, never filmed: the failed attempt is abandoned and the situation returns exactly to the presenting state — anterior segment centered, extraction space reopened, second molar back at its presenting drift. The reel cuts over this stage so the correction is demonstrated from a clean slate; nothing in the story claims the side effects were repaired.',
      mechanicsNote:
        'Editorial reset only · direct chain removed · poses return to the presentation values (anterior segment centered, 47 back at 3.2 mm mesial with its presenting tip).',
      teeth: { ...PRESENTING_DRIFT },
      resetToIdeal: true,
      auxiliaries: []
    },
    {
      id: 'indirect-anchorage',
      name: 'Indirect Anchorage — Splint the Anterior Unit to Bone',
      timeframe: 'Months 4–6',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'From the presenting situation, a self-drilling titanium mini-implant (1.6 mm × 8 mm) is placed interradicularly between the lower right canine and first premolar, 6.2 mm apical to the CEJ and 1.4 mm buccal so its head sits clear of the alveolar mucosa. A rigid stainless steel stabilizing bar is bonded from the TAD head to the labial surface of the first premolar and canine, splinting the canine-premolar unit to cortical bone before any force is applied. A 150 g protraction chain starts on the canine bracket hook — not on the screw — and runs along the buccal arch to buttons on the second and third molars. The reactive distal and transverse vectors are absorbed by the TAD before they ever reach the anterior segment, so the side effects from the direct attempt simply never appear.',
      mechanicsNote:
        '0.019x0.025" SS lower working wire · 1.6 × 8 mm self-drilling TAD between 43/44 (6.2 mm apical, 1.4 mm buccal, 25° insertion) · rigid SS splint TAD → 44 → 43 · 150 g chain from the splinted canine to 47 and 48 · the anterior segment is never loaded: no recentering to do.',
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '47': { mesial: 5.5, tip: 4, rotation: 3, torque: -1 },
        '48': { mesial: 3.6, tip: 2, rotation: 2 }
      },
      auxiliaries: INDIRECT_AUX,
      forceVectors: INDIRECT_FORCES
    },
    {
      id: 'bodily-protraction',
      name: 'Bone-Borne Protraction — Bodily Translation',
      timeframe: 'Months 6–10',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'With the anterior unit locked to bone, the second molar uprights from its mesial tip and translates about 4 mm further mesially into the first-molar site; the third molar follows. The canine-premolar splint holds the anterior segment exactly where it was: the midline stays coincident and the incisor torque is unchanged, because the reactive vector is going into the TAD, not into the teeth.',
      mechanicsNote:
        '0.019x0.025" SS upper and lower · TAD + rigid splint + 150 g chain retained · 47 translates to 9.6 mm mesial and 48 to 8.6 mm with tip and rotation resolved · no anterior displacement, no added incisor torque.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '47': { mesial: 9.6, tip: 0, rotation: 0, torque: 0 },
        '48': { mesial: 8.6, tip: 0, rotation: 0 }
      },
      auxiliaries: INDIRECT_AUX,
      forceVectors: INDIRECT_FORCES
    },
    {
      id: 'bone-borne-finish',
      name: 'Bone-Borne Finish — Space Closed, Midline Preserved',
      timeframe: 'Months 10–12',
      duration: 3.6,
      easing: 'easeOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'The mini-implant, splint and chain are removed. The lower right second and third molars sit upright in the first-molar site with the space closed, the anterior segment is on the ideal arch, and the lower midline is coincident. The final wires are passive 0.019x0.025" stainless steel: asymmetric posterior closure without the midline shift and lingual incisor tipping produced by the direct attempt.',
      mechanicsNote:
        'Case complete · TAD and all active auxiliaries removed · passive 0.019x0.025" SS upper and lower · 47 upright at 9.8 mm and 48 at 8.8 mm mesial, lower midline coincident.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '46': { missing: true },
        '47': { mesial: 9.8, tip: 0, rotation: 0, torque: 0 },
        '48': { mesial: 8.8, tip: 0, rotation: 0 }
      },
      resetToIdeal: true,
      auxiliaries: []
    }
  ]
} satisfies Scenario;
