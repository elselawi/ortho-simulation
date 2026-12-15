/**
 * Anterior Open Bite — One-Piece TMA Overlay Extrusion Arch + Bonded Lingual Spurs.
 *
 * The case is a vertical one: a tongue-thrust open bite with mesially inclined posterior
 * teeth and divergent occlusal planes. The appliance is a single 0.017" × 0.025"
 * beta-titanium (TMA) overlay arch that:
 *
 *  1. seats its two terminal ends in the first-molar auxiliary tubes (16 / 26);
 *  2. bypasses the buccal segments in the vestibule, standing occlusal and buccal to the
 *     premolar and canine brackets instead of engaging them;
 *  3. carries a 30°–45° occlusal tip-back bend just mesial to each molar tube;
 *  4. is lashed to the rigid base archwire at one point, so the anterior load path is a
 *     single, statically determinate tie rather than six independent bracket engagements.
 *
 * Tying the anterior arm down to the base wire stores a continuous vertical extrusive force
 * of roughly 40–60 g per side. The upper anterior segment is extruded, the molar receives a
 * reciprocal intrusive vector plus a distal tip-back moment, and the bite closes. The
 * reactive molar moment uprights the mesially inclined posterior teeth and levels the
 * divergent occlusal planes. Four small bonded lingual spurs on the lower incisors take the
 * tongue out of the anterior space, so no removable appliance or patient cooperation is
 * needed.
 *
 * Visualization note: the 3D overlay is a continuous wire through the four live wire nodes
 * 16–11–21–26. The wire node at 16/26 is the molar bracket slot, roughly 1 mm occlusal to the
 * clinical auxiliary tube. The two bypass spans carry the clearance/tip-back bends; the
 * anterior segment shares the anterior slots schematically, and the single steel tie is drawn
 * on the upper right central incisor. The molar force arrows are drawn on the buccal crown
 * instead of the auxiliary-tube head so they are not buried in the gingiva; the clinical load
 * is applied at the tube. This is a prescribed-geometry teaching model, not a wire-deflection
 * or tissue-response solver. The lingual spurs are drawn as small tooth-coloured composite
 * pads because the engine has no separate "spur" primitive.
 */

import type { AuxSpec, Scenario, WireSpec } from '../ortho/core/scenarioTypes.ts';

/** Working base archwire: rigid enough to distribute the single-point extrusion load. */
const baseSteel: WireSpec = {
  alloy: 'ss',
  size: '0.019x0.025"',
  profile: 'rectangular',
  visible: true
};

/**
 * One-piece beta-titanium overlay.
 *
 * The terminal nodes are the two first-molar wire nodes; the only anterior nodes are the two
 * central incisors, so the buccal segment is bypassed. `transitionFraction: 0.10` on a
 * ~28 mm molar-to-central span gives a 30°–35° transition once the buccal offset is included;
 * with `depth: 3.0` the plateau is the occlusal tip-back arm, and the same bend at the central
 * is the tie-down deflection.
 */
const overlayArch: WireSpec = {
  id: 'tma-overlay-extrusion-arch',
  arch: 'upper',
  alloy: 'tma',
  size: '0.017x0.025"',
  profile: 'rectangular',
  visible: true,
  teeth: ['16', '11', '21', '26'],
  clearanceBends: [
    { between: ['16', '11'], depth: 3.0, buccalClearance: 3.8, transitionFraction: 0.10 },
    { between: ['21', '26'], depth: 3.0, buccalClearance: 3.8, transitionFraction: 0.10 }
  ]
};

/** Small tooth-coloured composite spur bonded to the lingual surface of a lower incisor. */
const lingualSpur = (tooth: string): AuxSpec => ({
  type: 'biteTurbo',
  tooth,
  surface: 'lingual',
  vRatio: 0.62,
  width: 2.4,
  height: 1.8,
  depth: 1.4,
  color: '#e8d2ad'
});

const lingualSpurs: AuxSpec[] = [lingualSpur('41'), lingualSpur('42'), lingualSpur('31'), lingualSpur('32')];

/** One steel ligature lashing the overlay to the base wire at the upper right central. */
const singlePointTie: AuxSpec = {
  type: 'ligatureWire',
  tooth: '11',
  style: 'short',
  placement: 'over',
  replaceElastomeric: true,
  wireRadius: 0.10,
  twists: 2
};

export default {
  meta: {
    id: 'tma-overlay-open-bite-closure',
    title: 'Anterior Open Bite — TMA Overlay Extrusion Arch',
    subtitle: 'One-piece 0.017×0.025 TMA overlay · molar aux tubes · single-point tie · lingual spurs',
    classification: 'Angle Class I — Anterior Open Bite with Tongue Thrust',
    category: 'Open Bite Closure & Vertical Control',
    defaultCamera: 'frontal',
    summary:
      'An Angle Class I tongue-thrust anterior open bite with mesially inclined posterior teeth and divergent occlusal planes. A one-piece 0.017" × 0.025" beta-titanium overlay is seated in the first-molar auxiliary tubes, bypasses the buccal segments in the vestibule, and carries a 30°–45° occlusal tip-back bend just mesial to each tube. A single steel tie lashes the overlay to the rigid base archwire, converting the bend into a continuous vertical extrusive vector of roughly 40–60 g per side. The upper anterior segment extrudes without retroclination, the molars receive an intrusive vector and a distal tip-back moment that uprights them and levels the occlusal planes, and four bonded lingual spurs on the lower incisors remove the tongue thrust. No removable appliance or patient cooperation is required.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // The vertical deficiency sits in the anterior segments: the upper incisors are
      // intruded relative to the plane and the lower incisors are slightly submerged.
      '11': { intrusion: 3.4 },
      '21': { intrusion: 3.4 },
      '12': { intrusion: 2.9 },
      '22': { intrusion: 2.9 },
      '13': { intrusion: 1.2 },
      '23': { intrusion: 1.2 },
      '41': { intrusion: 1.5 },
      '31': { intrusion: 1.5 },
      '42': { intrusion: 1.3 },
      '32': { intrusion: 1.3 },

      // Mesially inclined posterior segments with overeruption: the occlusal planes diverge
      // instead of meeting in a level line.
      '17': { extrusion: 0.8, tip: 6, torque: 2 },
      '27': { extrusion: 0.8, tip: 6, torque: 2 },
      '16': { extrusion: 1.3, tip: 8, torque: 3 },
      '26': { extrusion: 1.3, tip: 8, torque: 3 },
      '15': { extrusion: 0.7, tip: 5 },
      '25': { extrusion: 0.7, tip: 5 },
      '14': { extrusion: 0.4, tip: 3 },
      '24': { extrusion: 0.4, tip: 3 },
      '47': { extrusion: 0.4, tip: 4 },
      '37': { extrusion: 0.4, tip: 4 },
      '46': { extrusion: 0.5, tip: 5 },
      '36': { extrusion: 0.5, tip: 5 },
      '45': { extrusion: 0.3, tip: 3 },
      '35': { extrusion: 0.3, tip: 3 },
      '44': { extrusion: 0.2, tip: 2 },
      '34': { extrusion: 0.2, tip: 2 }
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: 0, vertical: 0, transverse: 0 }
    },

    wires: {
      upper: baseSteel,
      lower: baseSteel
    },

    auxiliaries: []
  },

  stages: [
    {
      id: 'presenting',
      name: 'Presenting — Tongue-Thrust Open Bite',
      timeframe: 'Month 0',
      duration: 2.6,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The upper and lower incisors do not meet. The deficit is vertical: the upper incisors are intruded, the lower incisors are slightly submerged, and the tongue rests between the incisal edges. The posterior teeth are mesially inclined and overerupted, so the occlusal planes diverge rather than meeting in a level line. The rigid 0.019" × 0.025" stainless base wires are already in place.',
      mechanicsNote:
        'Diagnosis only — 0.022" edgewise appliances · 0.019" × 0.025" SS upper and lower base wires · no overlay, no spurs, no elastics.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'lingual-spurs',
      name: 'Bonded Lingual Spurs — Taking the Tongue Out',
      timeframe: 'Month 1',
      duration: 3.0,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'Four small composite spurs are bonded to the lingual surfaces of the lower incisors. They sit just above the incisal third, where the tongue rests during swallowing. The spurs are a reflex reminder, not an active force: they make tongue thrust uncomfortable without a removable crib the patient has to wear.',
      mechanicsNote:
        'Lingual composite spurs on 41, 42, 31 and 32 · no tooth movement prescribed · no active overlay yet.',
      teeth: {},
      auxiliaries: lingualSpurs
    },
    {
      id: 'overlay-seated',
      name: 'Seat the One-Piece TMA Overlay',
      timeframe: 'Month 1',
      duration: 3.4,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The one-piece 0.017" × 0.025" beta-titanium overlay is threaded into the auxiliary tubes of the upper first molars. Its arms bypass the buccal segments in the vestibule, standing clear of the premolar and canine brackets, and meet the anterior segment. A 30°–45° occlusal tip-back bend sits just mesial to each molar tube, and a single steel tie lashes the overlay to the rigid base wire at the upper right central incisor.',
      mechanicsNote:
        '0.017" × 0.025" TMA overlay in 16/26 auxiliary tubes · two vestibule bypass spans · 30°–45° occlusal tip-back bend mesial to each tube · one short steel tie at 11 · rigid 0.019" × 0.025" SS base wires retained · lingual spurs retained.',
      wires: {
        upper: baseSteel,
        lower: baseSteel,
        extra: [overlayArch]
      },
      auxiliaries: [...lingualSpurs, singlePointTie]
    },
    {
      id: 'closure',
      name: 'Continuous Extrusive Closure + Molar Uprighting',
      timeframe: 'Months 2–6',
      duration: 6.2,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The tie deflects the tip-back arm apically, and the wire answers with a continuous vertical extrusive vector of roughly 40–60 g per side. The upper anterior segment is extruded ~3.4 mm without a retroclining couple: the load travels through the rigid base wire, not through six separately ligated incisor brackets. At the molars the same deflection produces an intrusive vector and a distal tip-back moment. The mesially inclined posterior teeth upright, the divergent occlusal planes level, and the open bite closes while the lingual spurs keep the tongue out of the anterior space.',
      mechanicsNote:
        '40–60 g per side extrusive load through the single-point tie · upper incisors extrude ~3.4 mm · upper first molars intrude ~1.5 mm net and reduce mesial tip by 8° · premolars and second molars intrude/upright to level the planes · no anterior torque change, so the crowns are not retroclined.',
      wires: {
        upper: baseSteel,
        lower: baseSteel,
        extra: [overlayArch]
      },
      teeth: {
        '11': { intrusion: 0, extrusion: 0 },
        '21': { intrusion: 0, extrusion: 0 },
        '12': { intrusion: 0, extrusion: 0 },
        '22': { intrusion: 0, extrusion: 0 },
        '13': { intrusion: 0.2 },
        '23': { intrusion: 0.2 },
        '41': { intrusion: 0.2 },
        '31': { intrusion: 0.2 },
        '42': { intrusion: 0.2 },
        '32': { intrusion: 0.2 },
        '17': { extrusion: 0, tip: 0, torque: 0 },
        '27': { extrusion: 0, tip: 0, torque: 0 },
        '16': { extrusion: 0, intrusion: 0.2, tip: 0, torque: 0 },
        '26': { extrusion: 0, intrusion: 0.2, tip: 0, torque: 0 },
        '15': { extrusion: 0, tip: 0 },
        '25': { extrusion: 0, tip: 0 },
        '14': { extrusion: 0, tip: 0 },
        '24': { extrusion: 0, tip: 0 },
        '47': { extrusion: 0, tip: 0 },
        '37': { extrusion: 0, tip: 0 },
        '46': { extrusion: 0, tip: 0 },
        '36': { extrusion: 0, tip: 0 },
        '45': { extrusion: 0, tip: 0 },
        '35': { extrusion: 0, tip: 0 },
        '44': { extrusion: 0, tip: 0 },
        '34': { extrusion: 0, tip: 0 }
      },
      auxiliaries: [...lingualSpurs, singlePointTie],
      forceVectors: [
        {
          origin: { tooth: '11', site: 'slot' },
          direction: 'extrusion',
          grams: 50,
          length: 6,
          color: '#22d3ee'
        },
        {
          origin: { tooth: '21', site: 'slot' },
          direction: 'extrusion',
          grams: 50,
          length: 6,
          color: '#22d3ee'
        },
        {
          origin: { tooth: '16', site: 'buccal', vRatio: 0.4 },
          direction: 'intrusion',
          grams: 50,
          length: 6,
          color: '#f59e0b'
        },
        {
          origin: { tooth: '26', site: 'buccal', vRatio: 0.4 },
          direction: 'intrusion',
          grams: 50,
          length: 6,
          color: '#f59e0b'
        }
      ]
    },
    {
      id: 'final',
      name: 'Final Occlusion & Retention',
      timeframe: 'Months 7–9',
      duration: 3.2,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'The open bite is closed, the occlusal planes are level, and the posterior teeth are upright. The overlay and the lingual spurs are removed; a bonded lingual retainer holds the lower anterior segment while the upper arch settles on a passive rectangular wire.',
      mechanicsNote:
        'Passive 0.019" × 0.025" SS upper and lower · TMA overlay removed · lingual spurs removed · lower 43–33 braided fixed retainer · ideal overbite and overjet.',
      wires: {
        upper: baseSteel,
        lower: baseSteel,
        extra: []
      },
      auxiliaries: [
        {
          type: 'fixedRetainer',
          arch: 'lower',
          teeth: ['43', '42', '41', '31', '32', '33'],
          style: 'braided',
          vRatio: 0.56
        }
      ]
    }
  ]
} satisfies Scenario;
