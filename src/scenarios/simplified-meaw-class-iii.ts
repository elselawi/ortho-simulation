/**
 * "Simplified MEAW" — mild-to-moderate Angle Class III camouflage WITHOUT TADs.
 *
 * Teaching case:
 *  - Angle Class III with an anterior crossbite (≈−2.5 mm overjet), a 2.2 mm forward mandible, and
 *    the Class III signature occlusal plane: the whole lower posterior segment is mesially tipped
 *    (molars +8°, premolars +4°), so the plane runs flat, and the lower incisors are
 *    compensation-proclined while the uppers sit slightly retroclined.
 *  - The two tools of the simplified MEAW setup:
 *      1. A mandibular reverse-curve rectangular wire (0.016x0.022" TMA, reverse Curve of Spee)
 *         delivers a distal tip-back moment and an intrusive vector to the lower molars —
 *         uprighting the mesially tipped posterior segment — while its anterior curvature flares
 *         and intrudes the lower incisors.
 *      2. Short Class III elastics (3/16", 3.5–4.5 oz ≈ 110 g) from Kobayashi ligature hooks on
 *         the UPPER FIRST PREMOLARS to the LOWER CANINES. The shortened span turns the line of
 *         pull steep (≈55–60° above the occlusal plane): distal-upward on the lower canines and
 *         mesial-downward on the upper first premolars.
 *  - The pairing is the point. Alone, the reverse-curve wire trades the crossbite for flared,
 *    protrusive lower incisors. The steep elastic's distal component, delivered at the canines and
 *    transferred through the archwire, neutralizes the flaring and uprights the lower anteriors;
 *    its dominant vertical component extrudes teeth to steepen the flat occlusal plane.
 *  - Temporary glass ionomer molar bite stops unlock the anterior crossbite: the occlusion is held
 *    open on the first-molar stops so the locked incisors can disclude, jump, and upright.
 *  - The combined vectors upright the posterior dentition into Class I and induce a clockwise
 *    mandibular rotation (chin down and back) — stable overjet correction without a single
 *    mini-implant.
 *
 * Treatment pathway:
 *  1. Initial presentation            — Class III crossbite, flat plane, tipped lower posteriors
 *  2. Leveling & alignment            — 0.016" NiTi, rotations resolved, crossbite unchanged
 *  3. Unlock + reverse-curve wire     — GIC molar stops + lower RCS TMA: molars tip back/intrude,
 *                                       incisors flare (the wire's own artifact)
 *  4. Short steep Class III elastics  — Kobayashi U4 hooks → L3 canines: flare neutralized,
 *                                       occlusal plane steepens, arch rotates back (clockwise)
 *  5. Finishing & torque detailing    — stops off, 60 g settling elastics, incisor torque under a
 *                                       free crown
 *  6. Ideal Class I finish & retention— passive wires, bonded canine-to-canine retainer
 */

import type {
  AuxSpec,
  ElasticSpec,
  ForceVectorSpec,
  LigatureWireSpec,
  Scenario
} from '../ortho/core/scenarioTypes.ts';

/* ------------------------------------------------------------------ */
/* Glass ionomer molar bite stops — the bite unlock                     */
/* ------------------------------------------------------------------ */

/**
 * Temporary glass ionomer occlusal stops bonded on the mandibular first molars. They carry the
 * occlusion on two isolated contacts, hold the bite open ≈1.2 mm, and unlock the anterior
 * crossbite so the locked incisors can disclude and upright. Removed once the crossbite corrects.
 */
const GIC_STOPS: AuxSpec[] = [
  {
    type: 'biteTurbo',
    tooth: '36',
    site: 'occlusalSurface',
    offset: [0, 2.2, 0],
    width: 5.5,
    height: 3.4,
    depth: 3.8,
    color: '#a8d4e8'
  },
  {
    type: 'biteTurbo',
    tooth: '46',
    site: 'occlusalSurface',
    offset: [0, 2.2, 0],
    width: 5.5,
    height: 3.4,
    depth: 3.8,
    color: '#a8d4e8'
  }
];

/* ------------------------------------------------------------------ */
/* Kobayashi hooks on the upper first premolars — the elastic anchors   */
/* ------------------------------------------------------------------ */

/**
 * Steel Kobayashi ligature ties on the upper first premolars: a full four-wing tie terminating in
 * a gingival J-hook. Premolar brackets carry no long integral hook, so the tie registers the live
 * anchor (`{ aux: 'kobi-...' }`) that the short Class III elastics hang from.
 */
const KOBI_14: LigatureWireSpec = {
  type: 'ligatureWire',
  id: 'kobi-14',
  style: 'kobayashi',
  tooth: '14',
  alloy: 'ss',
  wireRadius: 0.15
};

const KOBI_24: LigatureWireSpec = { ...KOBI_14, id: 'kobi-24', tooth: '24' };

/* ------------------------------------------------------------------ */
/* Class III elastics — short span (U4 Kobayashi hook → L3 canine)      */
/* ------------------------------------------------------------------ */

/**
 * 3/16" elastics at ≈4 oz (≈110 g): upper first premolar Kobayashi hook → lower canine hook. The
 * short span + interarch vertical drop set a steep line of pull (≈55–60°), so the vertical
 * component dominates and the distal/mesial components stay light.
 */
const WORKING_ELASTICS: ElasticSpec[] = [
  {
    type: 'elastic',
    style: 'classIII',
    anchors: [{ aux: 'kobi-14' }, { tooth: '43', site: 'bracketHook' }],
    grams: 110,
    thickness: 0.5,
    color: '#f0c97a'
  },
  {
    type: 'elastic',
    style: 'classIII',
    anchors: [{ aux: 'kobi-24' }, { tooth: '33', site: 'bracketHook' }],
    grams: 110,
    thickness: 0.5,
    color: '#f0c97a'
  }
];

/** Light 60 g settling elastics once the overjet is positive and the plane is steep. */
const SETTLING_ELASTICS: ElasticSpec[] = WORKING_ELASTICS.map((elastic) => ({
  ...elastic,
  grams: 60,
  thickness: 0.46
}));

/* ------------------------------------------------------------------ */
/* Force-vector overlays                                                */
/* ------------------------------------------------------------------ */

/** Left-side decomposition, drawn for clarity (the right side carries the mirror pair). */
const HORIZONTAL_COLOR = '#22d3ee';
const VERTICAL_COLOR = '#f59e0b';
const ARTIFACT_COLOR = '#fb7185';
const UPRIGHT_COLOR = '#4ade80';

/**
 * Stage 3 — the reverse-curve wire alone: molar tip-back + intrusion (drawn on both first molars
 * so either buccal view shows the pair), and the incisor flare artifact on the lower right incisor.
 */
const WIRE_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  {
    origin: { tooth: '36', site: 'slot' },
    direction: 'distal',
    grams: 90,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '36', site: 'slot' },
    direction: 'intrusion',
    grams: 60,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '46', site: 'slot' },
    direction: 'distal',
    grams: 90,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '46', site: 'slot' },
    direction: 'intrusion',
    grams: 60,
    color: VERTICAL_COLOR
  },
  {
    origin: { tooth: '41', site: 'slot' },
    direction: 'labial',
    grams: 55,
    color: ARTIFACT_COLOR
  }
];

/** Stage 4 — the steep elastic split: ≈55 g horizontal + ≈95 g vertical at each end of the band. */
const ELASTIC_VECTORS: Omit<ForceVectorSpec, 'type'>[] = [
  // Lower left canine: pulled distal-upward toward the upper premolar hook.
  {
    origin: { tooth: '33', site: 'bracketHook' },
    direction: 'distal',
    grams: 55,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '33', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 95,
    color: VERTICAL_COLOR
  },
  // Upper left first premolar: pulled mesial-downward toward the lower canine hook.
  {
    origin: { tooth: '24', site: 'bracketHook' },
    direction: 'mesial',
    grams: 55,
    showCR: true,
    color: HORIZONTAL_COLOR
  },
  {
    origin: { tooth: '24', site: 'bracketHook' },
    direction: 'occlusal',
    grams: 95,
    color: VERTICAL_COLOR
  },
  // The distal elastic component transferred through the wire neutralizes the incisor flare.
  {
    origin: { tooth: '31', site: 'slot' },
    direction: 'lingual',
    grams: 45,
    color: UPRIGHT_COLOR
  }
];

/* ------------------------------------------------------------------ */
/* Scenario                                                             */
/* ------------------------------------------------------------------ */

export default {
  meta: {
    id: 'simplified-meaw-class-iii',
    title: 'Simplified MEAW — Reverse-Curve Wire + Short Class III Elastics',
    subtitle:
      'Lower reverse-curve rectangular TMA + short 3/16" elastics on Kobayashi U4 hooks → L3 canines · glass ionomer molar bite stops unlock the crossbite · Class I and clockwise rotation without TADs',
    classification: 'Angle Class III, Mild-to-Moderate, Anterior Crossbite',
    category: 'Class III Camouflage Without TADs',
    defaultCamera: 'frontal',
    summary:
      'A mild-to-moderate Angle Class III with an anterior crossbite of about two and a half millimetres, a two-millimetre forward mandible, and the Class III occlusal-plane signature: the whole lower posterior segment tips mesially (molars eight degrees, premolars four degrees) so the occlusal plane runs flat, the lower incisors are compensation-proclined and the upper incisors slightly retroclined. The simplified MEAW setup pairs two tools. A mandibular reverse-curve rectangular TMA wire delivers a distal tip-back moment and an intrusive vector to the lower molars — uprighting the posterior segment — while its anterior curvature flares and intrudes the lower incisors. Short Class III elastics (3/16 inch, about four ounces) run from Kobayashi ligature hooks on the upper first premolars to the lower canines; the shortened span turns the line of pull steep, pulling the lower canines distal-upward and the upper premolars mesial-downward. The steep elastic neutralizes the wire-induced incisor flaring, uprights the lower anteriors, and its dominant vertical component extrudes the teeth to steepen the flat occlusal plane. Temporary glass ionomer stops on the lower first molars hold the bite open to unlock the anterior crossbite. Together these vectors upright the posterior dentition into Class I and induce clockwise mandibular rotation for stable overjet correction — no mini-implants required.'
  },

  // t = 0: presenting Class III. Lower arch forward, lower posteriors mesially tipped onto a flat
  // occlusal plane, lower incisors compensation-proclined, upper incisors slightly retroclined.
  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Upper incisors: mild retroclination behind the trapped bite.
      '11': { palatal: 0.6, torque: -5 },
      '21': { palatal: 0.6, torque: -5 },
      '12': { palatal: 0.4, torque: -3, rotation: -5 },
      '22': { palatal: 0.4, torque: -3, rotation: 5 },
      '13': { palatal: 0.2, rotation: -3 },
      '23': { palatal: 0.2, rotation: 3 },
      '14': { rotation: 3 },
      '24': { rotation: -3 },

      // Lower incisors: dental compensation — proclined in front of the upper edges.
      '41': { buccal: 1.0, torque: 7 },
      '31': { buccal: 1.0, torque: 7 },
      '42': { buccal: 0.8, torque: 5, rotation: -4 },
      '32': { buccal: 0.8, torque: 5, rotation: 4 },

      // Lower posterior segment: mesially tipped onto a flat occlusal plane.
      '43': { tip: 2, rotation: 2 },
      '33': { tip: 2, rotation: -2 },
      '44': { tip: 4 },
      '45': { tip: 4 },
      '34': { tip: 4 },
      '35': { tip: 4 },
      '46': { tip: 8 },
      '36': { tip: 8 }
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: 2.2, vertical: 0, transverse: 0 }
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
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Angle Class III with an anterior crossbite: the lower arch sits 2.2 mm forward and the lower incisors are compensation-proclined, so the lower edges bite in front of the uppers. The Class III signature is in the posterior segment — molars tipped eight degrees mesially and premolars four degrees — which drops the whole occlusal plane flat. No skeletal discrepancy large enough to demand surgery or TADs: a camouflage case for the simplified MEAW setup.',
      mechanicsNote:
        'Diagnosis: 0.022" edgewise appliances, 0.014" NiTi initial wires · overjet ≈ −2.5 mm · lower molars +8° mesial tip, premolars +4° · lower incisors proclined (+7° torque) as dental compensation.',
      teeth: {},
      auxiliaries: []
    },

    {
      id: 'leveling',
      name: 'Leveling & Alignment',
      timeframe: 'Months 1–3',
      duration: 4.0,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        '0.016" NiTi upper and lower archwires level and align both arches and resolve the minor rotations. The crossbite and the tipped, flat posterior segment are untouched: leveling alone never changes the intermaxillary relationship or the occlusal-plane inclination.',
      mechanicsNote:
        '0.016" NiTi upper & lower · rotations resolved · crossbite, mesial posterior tip and flat occlusal plane unchanged.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '12': { rotation: 0 },
        '22': { rotation: 0 },
        '13': { rotation: 0 },
        '23': { rotation: 0 },
        '14': { rotation: 0 },
        '24': { rotation: 0 },
        '42': { rotation: 0 },
        '32': { rotation: 0 },
        '43': { rotation: 0 },
        '33': { rotation: 0 }
      },
      auxiliaries: []
    },

    {
      id: 'unlock-reverse-curve',
      name: 'Unlock the Bite + Reverse-Curve Wire',
      timeframe: 'Months 3–5',
      duration: 5.8,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'Two moves at once. Temporary glass ionomer stops bonded on the lower first molars carry the occlusion and hold the bite open ≈1.2 mm, unlocking the anterior crossbite so the locked incisors disclude. Simultaneously a 0.016x0.022" TMA wire with a reverse Curve of Spee engages the lower arch: its posterior segment delivers a distal tip-back moment and an intrusive vector to the mesially tipped molars, uprighting them toward Class I, while its anterior curvature flares and intrudes the lower incisors. That flare is the wire\'s own artifact — the reciprocal of the tip-back — and it is why the wire is never left alone.',
      mechanicsNote:
        'Glass ionomer occlusal stops on 36/46 hold the bite open ≈1.2 mm · lower 0.016x0.022" TMA, reverse Curve of Spee 2.6 · molar distal tip-back (8°→4°) + intrusion 0.5 mm · lower incisors flare (+3° torque, 0.4 mm labial) and intrude 0.3 mm · upper 0.016x0.022" NiTi passive.',
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true },
        lower: {
          alloy: 'tma',
          size: '0.016x0.022"',
          profile: 'rectangular',
          reverseCurveOfSpee: 2.6,
          visible: true
        }
      },
      teeth: {
        '46': { tip: 4, intrusion: 0.5 },
        '36': { tip: 4, intrusion: 0.5 },
        '44': { tip: 2 },
        '45': { tip: 2 },
        '34': { tip: 2 },
        '35': { tip: 2 },
        '41': { buccal: 1.4, torque: 10, intrusion: 0.3 },
        '31': { buccal: 1.4, torque: 10, intrusion: 0.3 },
        '42': { buccal: 1.2, torque: 8, intrusion: 0.3 },
        '32': { buccal: 1.2, torque: 8, intrusion: 0.3 }
      },
      archShifts: {
        lower: { vertical: -1.2 }
      },
      auxiliaries: GIC_STOPS,
      forceVectors: WIRE_VECTORS
    },

    {
      id: 'short-steep-elastics',
      name: 'Short Steep Class III Elastics — Simplified MEAW',
      timeframe: 'Months 5–10',
      duration: 5.8,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterLeft',
      description:
        'The second half of the pair: Kobayashi ligature hooks are tied to the upper first premolars and 3/16" elastics (≈4 oz) run from each hook down to the lower canine. The shortened span turns the line of pull steep — about fifty-five degrees above the occlusal plane — so 110 g splits into ≈55 g horizontal and ≈95 g vertical at each end. The lower canines are pulled distal-upward and the upper first premolars mesial-downward. The distal component, transferred through the archwire, neutralizes the wire-induced incisor flaring and uprights the lower anteriors; the dominant vertical component extrudes both anterior segments, steepening the flat occlusal plane. With the molars uprighted behind and the anteriors extruded in front, the mandible rotates clockwise — chin down and back — and the crossbite corrects into a positive overjet.',
      mechanicsNote:
        'Kobayashi ties on 14/24 register live hook anchors · 3/16" Class III elastics, ≈110 g (3.5–4.5 oz), U4 hook → L3 canine · steep span ≈55°: ≈55 g horizontal + ≈95 g vertical at each end · lower canines distal 0.8 mm + extrusion 1.2 mm · upper premolars mesial 0.7 mm + extrusion 1.0 mm · lower incisor flare neutralized (torque 10°→2°) · molars uprighted to ≈0.5° residual tip · clockwise mandibular rotation.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: {
          alloy: 'tma',
          size: '0.016x0.022"',
          profile: 'rectangular',
          reverseCurveOfSpee: 2.6,
          visible: true
        }
      },
      teeth: {
        '46': { tip: 0.5, intrusion: 0.5 },
        '36': { tip: 0.5, intrusion: 0.5 },
        '44': { tip: 0.5 },
        '45': { tip: 0.5 },
        '34': { tip: 0.5 },
        '35': { tip: 0.5 },
        '43': { distal: 0.8, extrusion: 1.2, tip: 0 },
        '33': { distal: 0.8, extrusion: 1.2, tip: 0 },
        '41': { buccal: 0.6, torque: 2, intrusion: 0.3 },
        '31': { buccal: 0.6, torque: 2, intrusion: 0.3 },
        '42': { buccal: 0.5, torque: 1, intrusion: 0.3 },
        '32': { buccal: 0.5, torque: 1, intrusion: 0.3 },
        '14': { mesial: 0.7, extrusion: 1.0 },
        '24': { mesial: 0.7, extrusion: 1.0 },
        '13': { extrusion: 0.4 },
        '23': { extrusion: 0.4 },
        '11': { palatal: 0.2, torque: -1 },
        '21': { palatal: 0.2, torque: -1 }
      },
      archShifts: {
        lower: { sagittal: 0.9, vertical: -1.2 }
      },
      auxiliaries: [...GIC_STOPS, KOBI_14, KOBI_24, ...WORKING_ELASTICS],
      forceVectors: ELASTIC_VECTORS
    },

    {
      id: 'finishing',
      name: 'Finishing & Torque Detailing',
      timeframe: 'Months 10–14',
      duration: 4.6,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterLeft',
      description:
        'With the overjet positive and the occlusal plane steepened, the glass ionomer stops come off and the mandible closes back up on the corrected dentition. The elastics are stepped down to 60 g for settling while the lower incisor roots are torqued into the alveolus under a free crown, and the uprighted posterior segment settles into a solid Class I interdigitation.',
      mechanicsNote:
        'Glass ionomer stops removed · settling elastics 60 g · lower 0.017x0.025" TMA holds the expressed curve · incisor root torque detailed (CoR = crown) · arch completes the clockwise settle to near Class I.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: {
          alloy: 'tma',
          size: '0.017x0.025"',
          profile: 'rectangular',
          reverseCurveOfSpee: 1.0,
          visible: true
        }
      },
      teeth: {
        '43': { distal: 0.6, extrusion: 1.0, tip: 0 },
        '33': { distal: 0.6, extrusion: 1.0, tip: 0 },
        '41': { buccal: 0.4, torque: 0, intrusion: 0.3, centerOfRotation: 'crown' },
        '31': { buccal: 0.4, torque: 0, intrusion: 0.3, centerOfRotation: 'crown' },
        '42': { buccal: 0.3, torque: 0, intrusion: 0.3, centerOfRotation: 'crown' },
        '32': { buccal: 0.3, torque: 0, intrusion: 0.3, centerOfRotation: 'crown' },
        '46': { tip: 0.5, intrusion: 0.5 },
        '36': { tip: 0.5, intrusion: 0.5 },
        '44': { tip: 0.5 },
        '45': { tip: 0.5 },
        '34': { tip: 0.5 },
        '35': { tip: 0.5 },
        '14': { mesial: 0.7, extrusion: 1.0 },
        '24': { mesial: 0.7, extrusion: 1.0 },
        '11': { palatal: 0.2, torque: -1 },
        '21': { palatal: 0.2, torque: -1 }
      },
      archShifts: {
        lower: { sagittal: 0.2, vertical: -0.4 }
      },
      auxiliaries: [KOBI_14, KOBI_24, ...SETTLING_ELASTICS]
    },

    {
      id: 'final-occlusion',
      name: 'Ideal Class I Finish & Retention',
      timeframe: 'Month 15',
      duration: 3.4,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'Full Angle Class I finish: positive overjet and overbite, Class I canines and molars, uprighted posterior segments and a normally curved occlusal plane. The whole correction was delivered by one reverse-curve wire, two short steep elastics and two glass ionomer stops — no mini-implants, no surgery. A bonded braided canine-to-canine retainer protects the uprighted lower anteriors.',
      mechanicsNote:
        'Case complete · passive 0.019x0.025" SS · bonded braided Twistflex retainer, lower canine to canine.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      auxiliaries: [
        {
          type: 'fixedRetainer',
          arch: 'lower',
          teeth: ['43', '42', '41', '31', '32', '33'],
          style: 'braided',
          vRatio: 0.58
        }
      ]
    }
  ]
} satisfies Scenario;
