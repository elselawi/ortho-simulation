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
 *  3. TAD — a self-drilling titanium mini-implant (1.6 mm × 8 mm) is placed
 *     interradicularly between the lower right canine and first premolar.
 *  4. Indirect splint — a rigid stainless-steel ligature splint ties the TAD head to the
 *     first premolar and canine, a short steel tie holds the canine, and the arch is
 *     upgraded to a 0.019" × 0.025" stainless-steel working wire.
 *  5. Anchored chain — a 150 g power chain runs from the canine bracket hook to a
 *     button on the second molar. Only the molar moves.
 *  6. Third-molar chain — the chain is tightened on the third molar; the second molar is
 *     carried along. The buccal-only pull is eccentric to the centre of resistance, so
 *     some rotation and tip remain.
 *  7. Tandem setup — the chain is lifted and lingual buttons are bonded to the first
 *     premolar and both molars.
 *  8. Tandem mechanics — buccal and lingual chains pull in parallel from opposite sides.
 *     Their opposing moment arms cancel the rotation while their mesial vectors add, and
 *     the molars finish with bodily translation into the first-molar site.
 *  9. Bone-borne finish — appliances removed, space closed, midline coincident.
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

/** Lingual buttons for the tandem step: first premolar anchor and both molars. */
const LINGUAL_BUTTONS: ButtonSpec[] = [
  {
    type: 'button',
    id: 'btn-r44-lingual',
    tooth: '44',
    surface: 'lingual',
    style: 'button',
    diameter: 2.4,
    vRatio: 0.54,
    color: '#c7d2da'
  },
  {
    type: 'button',
    id: 'btn-r47-lingual',
    tooth: '47',
    surface: 'lingual',
    style: 'button',
    diameter: 2.4,
    vRatio: 0.54,
    color: '#c7d2da'
  },
  {
    type: 'button',
    id: 'btn-r48-lingual',
    tooth: '48',
    surface: 'lingual',
    style: 'button',
    diameter: 2.4,
    vRatio: 0.54,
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

/** Short steel ligature over the canine bracket — stops the canine from rotating. */
const CANINE_STEEL_TIE: LigatureWireSpec = {
  type: 'ligatureWire',
  id: 'steel-tie-r43',
  tooth: '43',
  style: 'short',
  placement: 'over',
  alloy: 'ss',
  replaceElastomeric: false
};

/**
 * The active protraction chain: splinted canine → second molar.
 * It deliberately does NOT start on the TAD — the TAD stabilises the canine-premolar
 * unit through the rigid splint, so the reaction reaches bone through that unit.
 * Starting the chain on the screw would be direct anchorage and would also drop the
 * chain through the alveolar mucosa.
 */
const SECOND_MOLAR_CHAIN: PowerChainSpec = {
  type: 'powerChain',
  id: 'buccal-chain',
  anchors: [
    { tooth: '43', site: 'bracketHook' },
    { aux: 'btn-r47' }
  ],
  color: '#7ca7c9',
  force: 150,
  grams: 150
};

/** The same chain tightened on the third molar — the second molar is carried along. */
const THIRD_MOLAR_CHAIN: PowerChainSpec = {
  type: 'powerChain',
  id: 'buccal-chain-third-molar',
  anchors: [
    { tooth: '43', site: 'bracketHook' },
    { aux: 'btn-r47' },
    { aux: 'btn-r48' }
  ],
  color: '#7ca7c9',
  force: 150,
  grams: 150
};

/** Lingual half of the tandem: first premolar button → second molar → third molar. */
const TANDEM_LINGUAL_CHAIN: PowerChainSpec = {
  type: 'powerChain',
  id: 'lingual-chain',
  anchors: [
    { aux: 'btn-r44-lingual' },
    { aux: 'btn-r47-lingual' },
    { aux: 'btn-r48-lingual' }
  ],
  color: '#55b8a7',
  force: 150,
  grams: 150
};

/** The indirect-anchorage unit: TAD + ligature-wire splint + canine steel tie. */
const INDIRECT_ANCHOR_AUX: AuxSpec[] = [TAD_R43_44, RIGID_SPLINT, CANINE_STEEL_TIE];
const INDIRECT_CHAIN_AUX: AuxSpec[] = [...INDIRECT_ANCHOR_AUX, ...MOLAR_BUTTONS, SECOND_MOLAR_CHAIN];
const THIRD_MOLAR_CHAIN_AUX: AuxSpec[] = [...INDIRECT_ANCHOR_AUX, ...MOLAR_BUTTONS, THIRD_MOLAR_CHAIN];
const TANDEM_BUTTON_AUX: AuxSpec[] = [...INDIRECT_ANCHOR_AUX, ...MOLAR_BUTTONS, ...LINGUAL_BUTTONS];
const TANDEM_AUX: AuxSpec[] = [...TANDEM_BUTTON_AUX, THIRD_MOLAR_CHAIN, TANDEM_LINGUAL_CHAIN];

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

/** Same vectors once the chain is tightened on the third molar as well. */
const THIRD_MOLAR_FORCES: Omit<ForceVectorSpec, 'type'>[] = [
  ...INDIRECT_FORCES,
  {
    origin: { aux: 'btn-r48' },
    to: { tooth: '43', site: 'bracketHook' },
    grams: 150,
    length: 6.2,
    showCR: true,
    color: '#22d3ee'
  }
];

/**
 * Tandem mechanics: matched buccal (cyan) and lingual (green) mesial vectors on the
 * molars add, while their opposite buccolingual moment arms cancel the yaw moment.
 * The distal reaction (orange) is shared by the splinted canine and first premolar.
 */
const TANDEM_FORCES: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { aux: 'btn-r47' },
    to: { tooth: '43', site: 'bracketHook' },
    grams: 75,
    length: 5.4,
    showCR: true,
    color: '#22d3ee'
  },
  {
    origin: { aux: 'btn-r48' },
    to: { tooth: '43', site: 'bracketHook' },
    grams: 75,
    length: 5.4,
    showCR: true,
    color: '#22d3ee'
  },
  {
    origin: { tooth: '47', site: 'lingual', vRatio: 0.54 },
    direction: 'mesial',
    grams: 75,
    showCR: true,
    color: '#34d399'
  },
  {
    origin: { tooth: '48', site: 'lingual', vRatio: 0.54 },
    direction: 'mesial',
    grams: 75,
    showCR: true,
    color: '#34d399'
  },
  {
    origin: { tooth: '44', site: 'lingual', vRatio: 0.54 },
    direction: 'distal',
    grams: 150,
    showCR: true,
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
      'Mandibular right first molar loss · TAD between canine and first premolar · ligature-wire splint · chain from the second molar · tandem lingual buttons for rotation-free bodily protraction',
    classification: 'Mandibular Right First Molar Loss with Asymmetric Posterior Space Closure',
    category: 'Anchorage & Space Closure',
    defaultCamera: 'lowerOcclusal',
    summary:
      'A unilateral mandibular first-molar space closed by protracting the second and third molars. The direct attempt pulls the molars against the anterior arch: the molar gains little and tips further, while the equal and opposite reaction drags the right canine and premolars distally, shifts the lower midline and tips the incisors lingually. After an editorial reset back to the presenting state, a small self-drilling titanium mini-implant is placed between the lower right canine and first premolar; a rigid stainless-steel ligature splint ties the TAD head to the first premolar and canine, a short steel tie holds the canine, and the arch is upgraded to a 0.019" x 0.025" stainless-steel working wire. The protraction chain runs from the splinted canine to a button on the second molar; extending it to the third molar brings the second molar along. The anterior segment never moves — the midline and incisor inclination stay exactly where they were. Buccal-only pull is eccentric to the molar centre of resistance and leaves some rotation, so lingual buttons are bonded to the first premolar and both molars. A matching lingual chain, pulling in parallel with the buccal chain, cancels that rotation; the molars then translate bodily into the first-molar site.'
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
      id: 'tad-placed',
      name: 'Mini-Implant — Between the Canine and First Premolar',
      timeframe: 'Month 4',
      duration: 2.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'A self-drilling titanium mini-implant (1.6 mm × 8 mm) is placed interradicularly between the lower right canine and first premolar, 6.2 mm apical to the CEJ and 1.4 mm buccal so its head sits clear of the mucosa. This interradicular site is safe: the screw sits between the roots. No force is applied yet — the screw is the bone anchor that turns the anchorage absolute.',
      mechanicsNote:
        '1.6 × 8 mm self-drilling TAD between 43/44 · 6.2 mm apical, 1.4 mm buccal, 25° insertion · 0.016x0.022" NiTi working wires · no chain yet.',
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true },
        lower: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true }
      },
      teeth: {},
      auxiliaries: [TAD_R43_44]
    },
    {
      id: 'indirect-splint',
      name: 'Indirect Splint — Ligature Wire to Canine and First Premolar',
      timeframe: 'Month 4',
      duration: 2.8,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'A rigid stainless-steel ligature splint is tied from the TAD head to the labial brackets of the first premolar and the canine, and a short steel ligature holds the canine bracket so the tooth cannot rotate. The arch is upgraded to a 0.019" x 0.025" stainless-steel working wire — the minimum rectangular wire for this control. The canine-premolar unit is now held by bone; no chain is active yet.',
      mechanicsNote:
        '0.019x0.025" SS upper and lower · ligature-wire splint TAD → 44 → 43 · short steel tie on 43 · no active chain yet.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {},
      auxiliaries: [TAD_R43_44, RIGID_SPLINT, CANINE_STEEL_TIE]
    },
    {
      id: 'anchored-chain',
      name: 'Anchored Chain — Second Molar to Canine, the Molar Moves',
      timeframe: 'Months 4–7',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'A 150 g power chain is stretched from the canine bracket hook to a buccal button on the second molar. Its reactive distal load is carried by the splinted canine-first-premolar unit into the TAD; the anterior teeth, canine and premolars stay exactly where they were while the second molar begins to translate. The buccal pull is eccentric to the molar centre of resistance, so a small rotation is left behind.',
      mechanicsNote:
        '0.019x0.025" SS · ligature splint TAD → 44 → 43 · steel tie on 43 · 150 g chain 43 hook → 47 button · no anterior displacement · midline unchanged · 47 mesial 5.5 mm.',
      teeth: {
        '47': { mesial: 5.5, tip: 4, rotation: 3, torque: -1 }
      },
      auxiliaries: INDIRECT_CHAIN_AUX,
      forceVectors: INDIRECT_FORCES
    },
    {
      id: 'third-molar-chain',
      name: 'Third-Molar Chain — the Second Molar Follows',
      timeframe: 'Months 7–10',
      duration: 5.4,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'The same chain is tightened on the third molar as well: the third molar advances and the second molar is carried along with it into the first-molar site. The anterior segment still does not move and the midline is unchanged. Because the pull remains buccal only, the molar picks up rotation and a little tip: the movement is not yet truly bodily.',
      mechanicsNote:
        '0.019x0.025" SS · chain 43 hook → 47 button → 48 button · 47 mesial 8.8 mm, 48 8.1 mm · residual rotation 6°/4° and tip 3°/2° · anterior unchanged.',
      teeth: {
        '47': { mesial: 8.8, tip: 3, rotation: 6, torque: -2 },
        '48': { mesial: 8.1, tip: 2, rotation: 4, torque: -1 }
      },
      auxiliaries: THIRD_MOLAR_CHAIN_AUX,
      forceVectors: THIRD_MOLAR_FORCES
    },
    {
      id: 'tandem-buttons',
      name: 'Tandem Setup — Lingual Buttons on First Premolar and Molars',
      timeframe: 'Months 10–11',
      duration: 2.4,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'The buccal chain is lifted for this clear setup view and lingual buttons are bonded to the first premolar and to the second and third molars. The TAD, splint, steel tie and buccal buttons stay in place. These bonded buttons are the anchors for the lingual half of the tandem.',
      mechanicsNote:
        'Lingual buttons bonded to 44, 47 and 48 · buccal chain temporarily off for the setup view · TAD + splint + steel tie retained · pose held.',
      teeth: {},
      auxiliaries: TANDEM_BUTTON_AUX
    },
    {
      id: 'tandem-protraction',
      name: 'Tandem Mechanics — Buccal and Lingual Pull, No Rotation',
      timeframe: 'Months 10–13',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'Both chains now pull in parallel: the buccal chain from the splinted canine to the buccal buttons, and a lingual chain from the first-premolar lingual button to the lingual buttons on both molars. The buccal and lingual mesial vectors add, while their opposite buccolingual moment arms cancel the rotational moment. The molars finish translating bodily into the first-molar site — 47 to 9.8 mm, 48 to 8.8 mm mesial, tip and rotation back to zero — and the anterior segment, canine, premolars and midline have not moved at all.',
      mechanicsNote:
        '0.019x0.025" SS · buccal chain 43 → 45 → 47 → 48 + lingual chain 44 button → 47 button → 48 button · matched buccal and lingual vectors · rotation cancelled → bodily translation.',
      teeth: {
        '47': { mesial: 9.8, tip: 0, rotation: 0, torque: 0 },
        '48': { mesial: 8.8, tip: 0, rotation: 0, torque: 0 }
      },
      auxiliaries: TANDEM_AUX,
      forceVectors: TANDEM_FORCES
    },
    {
      id: 'bone-borne-finish',
      name: 'Bone-Borne Finish — Space Closed, Midline Preserved',
      timeframe: 'Months 13–15',
      duration: 3.6,
      easing: 'easeOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'The mini-implant, splint, buttons and both chains are removed. The lower right second and third molars sit upright in the first-molar site with the space closed, the anterior segment is on the ideal arch, and the lower midline is coincident. The final wires are passive 0.019x0.025" stainless steel: asymmetric posterior closure without the midline shift and lingual incisor tipping produced by the direct attempt.',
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
