/**
 * Class II Division 2 — First-Appointment Bite-Turbo Unlock (Div 2 → Div 1).
 *
 * Presenting problem (~5.5 mm deep overbite, mandible trapped posteriorly):
 *  - Maxillary central incisors retroclined (torque -17°), palatal 1.6 mm and overerupted
 *    1.8 mm — the Division 2 lock. Laterals escape the lock (buccal 1.2 mm, torque +10°).
 *  - Mandibular incisors overerupted 2.0 mm; deep Curve of Spee with premolars 1.4 mm
 *    short of the occlusal plane.
 *  - Lower arch seated 2.8 mm distal (half-cusp Class II): the coupled posterior occlusion
 *    traps the mandible behind the deep bite, and the lower arch cannot be bonded because
 *    every lower bracket would occlude against the upper incisors.
 *  - Upper premolars 0.9 mm short of the plane — the upper leveling targets.
 *
 * The protocol demonstrated (day-one rapid unlock):
 *  1. FIRST APPOINTMENT — prefabricated metal or composite bite turbos are bonded to the
 *     palatal surfaces of the retroclined central incisors (11, 21) while the upper arch is
 *     bracketed and a sweeping (reverse-curve / rocking-chair) 0.016x0.022" NiTi is engaged.
 *  2. The lower incisors now occlude against the INCLINED palatal ramps. Each functional
 *     masticatory load resolves into an intrusive vertical vector plus an outward labial
 *     vector on the upper centrals (cyan / amber arrows) — intruding the overerupted
 *     centrals while tipping their crowns labially out of the retroclination.
 *  3. The ramp contact simultaneously DISOCCLUDES every posterior tooth: no intercuspal
 *     interference, no bracket shear, and the posteriorly trapped mandible is released to
 *     slide forward as the bite unlocks.
 *  4. The rocking-chair NiTi delivers a continuous intrusive force and a labial
 *     crown-tipping moment to the anterior segment, paired with a vertical extrusive
 *     reaction on the premolars (violet arrows). The deep overbite levels from both ends,
 *     and as each retroclined crown tips labially its root apex is driven palatally —
 *     expressing Division 1 torque. A 0.019x0.025" SS wire finishes the root movement.
 *  5. Bilateral Class II elastics (upper canine hook → lower first molar hook) run as soon as
 *     the lower arch is bonded, guiding the released jaw into the Division 1 relationship
 *     while their vertical component keeps helping the bite open. With the Division 2
 *     converted to a straightforward Division 1, the whole lower arch is bonded immediately
 *     (light 0.014" NiTi, then a lower reverse-curve NiTi to finish the Curve of Spee) and
 *     the case settles into an ideal Angle Class I / Division 1 occlusion once the ramps
 *     come off.
 *
 * Wire sequence — light round NiTi carries the unlock (a heavy wire fights the ramps and
 * stalls it), and a full-size rectangular wire is reserved for finishing, where the bracket
 * slot must be filled to express third-order torque: (untreated) → 0.014" round NiTi upper
 * reverse curve 2.2 → 0.016" round NiTi upper reverse curve 2.4 → 0.016x0.022" NiTi upper
 * + 0.014" NiTi lower → 0.019x0.025" full-size SS upper (finishing torque) + 0.016x0.022"
 * NiTi lower reverse curve 1.8 → passive 0.019x0.025" SS both arches.
 */

import type { Scenario } from '../ortho/core/scenarioTypes.ts';

export default {
  meta: {
    id: 'div2-bite-turbo-unlock',
    title: 'Class II Div 2 — Bite-Turbo Unlock',
    subtitle: 'Palatal Bite Turbos on 11/21 · Reverse-Curve NiTi Rocking Chair · Div 2 → Div 1 · Immediate Lower Bonding',
    classification: 'Angle Class II Division 2 — Deep Overbite (~5.5 mm), Trapped Mandible',
    category: 'Deep Bite & Vertical Control',
    defaultCamera: 'frontal',
    summary:
      'Class II Division 2 with a ~5.5 mm deep overbite: retroclined, overerupted upper central incisors locked over overerupted lower incisors, deep Curve of Spee, and a mandible trapped posteriorly by the fully coupled posterior occlusion. At the first appointment, prefabricated metal or composite bite turbos are bonded to the palatal surfaces of the centrals and a light sweeping round NiTi (0.014" → 0.016", reverse curve) is engaged. Lower incisors occluding on the inclined ramps resolve masticatory loads into intrusive + labial vectors on the centrals while disoccluding the posteriors — eliminating bracket shear and releasing the trapped mandible. The rocking-chair wire adds continuous anterior intrusion with a labial crown-tipping moment and premolar extrusion, driving the central roots palatally; bilateral Class II elastics (upper canine → lower first molar) guide the released jaw into the Division 1 relationship that allows immediate lower-arch bonding on light wires.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // ——— Upper anterior: the Division 2 lock ———
      // Retroclined, palatal, overerupted centrals (the case is shown untreated first,
      // so both arches start unbracketed).
      '11': { palatal: 1.6, torque: -17, extrusion: 1.8, bracket: false },
      '21': { palatal: 1.6, torque: -17, extrusion: 1.8, bracket: false },
      // Laterals escape the lock: slightly labial and proclined relative to the centrals
      '12': { buccal: 1.2, torque: 10, bracket: false },
      '22': { buccal: 1.2, torque: 10, bracket: false },
      '13': { tip: 3, bracket: false },
      '23': { tip: 3, bracket: false },

      // Upper premolars slightly short of the occlusal plane — leveled by the rocking chair
      '14': { intrusion: 0.9, bracket: false },
      '15': { intrusion: 0.9, bracket: false },
      '24': { intrusion: 0.9, bracket: false },
      '25': { intrusion: 0.9, bracket: false },
      '16': { bracket: false },
      '17': { bracket: false },
      '26': { bracket: false },
      '27': { bracket: false },

      // ——— Lower arch: overerupted incisors + deep Curve of Spee ———
      '31': { extrusion: 2.0, bracket: false },
      '32': { extrusion: 2.0, bracket: false },
      '41': { extrusion: 2.0, bracket: false },
      '42': { extrusion: 2.0, bracket: false },
      '33': { bracket: false },
      '43': { bracket: false },
      '34': { intrusion: 1.4, bracket: false },
      '35': { intrusion: 1.4, bracket: false },
      '44': { intrusion: 1.4, bracket: false },
      '45': { intrusion: 1.4, bracket: false },
      '36': { bracket: false },
      '37': { bracket: false },
      '46': { bracket: false },
      '47': { bracket: false }
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      // Mandible trapped posteriorly — half-cusp Class II
      lower: { sagittal: -2.8, vertical: 0, transverse: 0 }
    },

    // Untreated presentation: no brackets anywhere, no wires yet.
    wires: {
      upper: false,
      lower: false
    },

    auxiliaries: []
  },

  stages: [
    {
      id: 'presenting',
      name: 'Presenting Division 2 Lock',
      timeframe: 'Month 0',
      duration: 2.4,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Untreated Class II Division 2: the retroclined upper central incisors lock over the overerupted lower incisors in a ~5.5 mm deep overbite. The posterior segments are fully coupled, so the mandible is trapped 2.8 mm behind its neutral position, the premolars sit short of the plane on deep Curves of Spee, and no lower bracket could survive the occlusion.',
      mechanicsNote:
        'Diagnosis only — both arches unbracketed. Centrals palatal 1.6 mm / torque -17° / extruded 1.8 mm; lower incisors extruded 2.0 mm; premolars intruded 1.4 mm (lower) and 0.9 mm (upper); lower arch 2.8 mm distal.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'first-appointment',
      name: 'First Appointment — Turbos + Sweeping NiTi',
      timeframe: 'Month 0 · Day 1',
      duration: 5.0,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The unlock begins at the very first appointment: the upper arch is bracketed and a light sweeping (reverse-curve, rocking-chair) 0.014" round NiTi is engaged, while prefabricated metal or composite bite turbos are bonded to the palatal surfaces of the retroclined centrals. The lower incisors immediately occlude against the inclined ramps and the whole lower arch drops ~2 mm onto them — every posterior tooth is disoccluded in a single visit. A heavy wire would fight the ramps; the light one levels while the ramps carry the vertical dimension.',
      mechanicsNote:
        'Upper 0.014" round NiTi with 2.2 mm reverse Curve of Spee (light sweeping wire) · biteTurbo prefabricated ramps palatal to 11/21 (3.6 × 2.8 × 2.2 mm) · lower arch held open ~2.0 mm on the ramp contacts; all posterior segments discluded, mandible begins to release.',
      teeth: {
        // Upper arch bonded 7-to-7; the lower arch stays unbonded until the bite unlocks.
        '11': { bracket: true },
        '12': { bracket: true },
        '13': { bracket: true },
        '14': { bracket: true },
        '15': { bracket: true },
        '16': { bracket: true },
        '17': { bracket: true },
        '21': { bracket: true },
        '22': { bracket: true },
        '23': { bracket: true },
        '24': { bracket: true },
        '25': { bracket: true },
        '26': { bracket: true },
        '27': { bracket: true }
      },
      archShifts: {
        lower: { sagittal: -2.5, vertical: -2.0 }
      },
      wires: {
        upper: {
          alloy: 'niti',
          size: '0.014"',
          profile: 'round',
          reverseCurveOfSpee: 2.2,
          visible: true
        },
        lower: false
      },
      auxiliaries: [
        // Prefabricated metal or composite lingual bite turbos on the palatal surfaces
        // of the retroclined central incisors — the inclined planes the lower incisors bite on.
        { type: 'biteTurbo', tooth: '11', surface: 'palatal', width: 3.6, height: 2.8, depth: 2.2 },
        { type: 'biteTurbo', tooth: '21', surface: 'palatal', width: 3.6, height: 2.8, depth: 2.2 }
      ],
      forceVectors: [
        // Masticatory load resolved on the inclined ramp: intrusive vertical vector…
        { origin: { tooth: '11', site: 'slot' }, direction: 'intrusion', grams: 45, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '21', site: 'slot' }, direction: 'intrusion', grams: 45, showCR: false, color: '#22d3ee' },
        // …and the outward labial vector that proclines the locked centrals.
        { origin: { tooth: '21', site: 'slot' }, direction: 'labial', grams: 35, showCR: false, color: '#f59e0b' }
      ]
    },
    {
      id: 'unlock-rocking-chair',
      name: 'Ramp Contact + Rocking-Chair Leveling',
      timeframe: 'Months 0–2',
      duration: 6.5,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The ramp contact resolves every functional load into an intrusive vertical vector and an outward labial vector on the upper centrals: the overerupted centrals intrude while their crowns tip labially out of the retroclination. The rocking-chair round NiTi (now 0.016") adds a continuous intrusive force and labial crown-tipping moment to the anterior segment with a vertical extrusive reaction on the premolars, so the deep overbite levels from both ends. With the posteriors disoccluded there is no bracket shear, and the trapped mandible slides forward as the bite unlocks.',
      mechanicsNote:
        'Upper 0.016" round NiTi with 2.4 mm reverse Curve of Spee (still light — the ramps carry the vertical) · turbos carrying all anterior contact · bite still held open ~1.3 mm · centrals procline 0.9 mm / intrude 0.8 mm / torque -17° → -8° · upper premolars erupt 0.55 mm, lower premolars erupt 0.55 mm, lower incisors level 0.5 mm · lower arch releases 0.8 mm forward.',
      teeth: {
        // Upper arch stays bonded 7-to-7 — bracket flags must be re-declared every stage.
        '11': { palatal: 0.7, torque: -8, extrusion: 1.0, bracket: true },
        '21': { palatal: 0.7, torque: -8, extrusion: 1.0, bracket: true },
        '12': { buccal: 0.8, torque: 6, bracket: true },
        '22': { buccal: 0.8, torque: 6, bracket: true },
        '13': { bracket: true },
        '23': { bracket: true },
        // Upper premolars erupting under the rocking-chair extrusive reaction
        '14': { intrusion: 0.35, bracket: true },
        '15': { intrusion: 0.35, bracket: true },
        '24': { intrusion: 0.35, bracket: true },
        '25': { intrusion: 0.35, bracket: true },
        '16': { bracket: true },
        '17': { bracket: true },
        '26': { bracket: true },
        '27': { bracket: true },
        // Lower arch still unbonded — the deep-bite clearance is not there yet
        '31': { extrusion: 1.5 },
        '32': { extrusion: 1.5 },
        '41': { extrusion: 1.5 },
        '42': { extrusion: 1.5 },
        // Lower premolars erupting freely into the disclusion space
        '34': { intrusion: 0.85 },
        '35': { intrusion: 0.85 },
        '44': { intrusion: 0.85 },
        '45': { intrusion: 0.85 }
      },
      archShifts: {
        lower: { sagittal: -1.7, vertical: -1.3 }
      },
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', reverseCurveOfSpee: 2.4, visible: true },
        lower: false
      },
      forceVectors: [
        // Rocking-chair system: anterior intrusion with labial crown tip…
        { origin: { tooth: '11', site: 'slot' }, direction: 'intrusion', grams: 45, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '21', site: 'slot' }, direction: 'labial', grams: 30, showCR: false, color: '#f59e0b' },
        // …paired with the vertical extrusive reaction on the premolars.
        { origin: { tooth: '14', site: 'slot' }, direction: 'extrusion', grams: 35, showCR: true, color: '#a78bfa' },
        { origin: { tooth: '24', site: 'slot' }, direction: 'extrusion', grams: 35, showCR: false, color: '#a78bfa' }
      ]
    },
    {
      id: 'div1-conversion-lower-bonding',
      name: 'Division 1 Conversion + Immediate Lower Bonding',
      timeframe: 'Months 2–4',
      duration: 6.0,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The Division 2 lock is broken: the centrals reach a Division 1 inclination (torque to 0°) as each crown tips labially and its root is driven palatally, the overbite is nearly leveled, and the posteriors close toward contact. The bite now behaves like a straightforward Division 1 — so the entire lower arch is bonded immediately, and bilateral Class II elastics (upper canine hook → lower first molar hook) guide the released jaw the rest of the way while a 0.016x0.022" NiTi upper wire continues leveling and a light 0.014" NiTi starts lower alignment.',
      mechanicsNote:
        '0.016x0.022" NiTi upper (the full-size 0.019x0.025" SS is reserved for finishing torque once the ramps come off) + 0.014" NiTi lower on freshly bonded lower arch · turbos retained · bilateral Class II elastics (13 → 46, 23 → 36, ~4.5 oz pull on the freshly released bite) · centrals to torque 0° / buccal 0.6 mm, overbite residual ~0.9 mm · premolars level to the plane · lower arch releases to 1.0 mm distal, bite held open only ~0.5 mm.',
      teeth: {
        // The conversion: crowns labial out of the lock, roots driven palatally (torque → 0).
        // Upper arch stays bonded — bracket flags re-declared every stage.
        '11': { palatal: 0, buccal: 0.6, torque: 0, extrusion: 0.2, bracket: true },
        '21': { palatal: 0, buccal: 0.6, torque: 0, extrusion: 0.2, bracket: true },
        '12': { buccal: 0.4, torque: 2, bracket: true },
        '22': { buccal: 0.4, torque: 2, bracket: true },
        '13': { bracket: true },
        '23': { bracket: true },
        // Upper premolars fully leveled by the rocking-chair reaction
        '14': { intrusion: 0, bracket: true },
        '15': { intrusion: 0, bracket: true },
        '24': { intrusion: 0, bracket: true },
        '25': { intrusion: 0, bracket: true },
        '16': { bracket: true },
        '17': { bracket: true },
        '26': { bracket: true },
        '27': { bracket: true },
        // Immediate lower-arch bonding — the Division 1 bite clears every lower bracket
        '31': { extrusion: 0.9, bracket: true },
        '32': { extrusion: 0.9, bracket: true },
        '41': { extrusion: 0.9, bracket: true },
        '42': { extrusion: 0.9, bracket: true },
        '33': { bracket: true },
        '43': { bracket: true },
        '34': { intrusion: 0.45, bracket: true },
        '35': { intrusion: 0.45, bracket: true },
        '44': { intrusion: 0.45, bracket: true },
        '45': { intrusion: 0.45, bracket: true },
        '36': { bracket: true },
        '37': { bracket: true },
        '46': { bracket: true },
        '47': { bracket: true }
      },
      archShifts: {
        lower: { sagittal: -1.0, vertical: -0.5 }
      },
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true },
        lower: { alloy: 'niti', size: '0.014"', profile: 'round', visible: true }
      },
      auxiliaries: [
        // Turbos retained while the vertical settles…
        { type: 'biteTurbo', tooth: '11', surface: 'palatal', width: 3.6, height: 2.8, depth: 2.2 },
        { type: 'biteTurbo', tooth: '21', surface: 'palatal', width: 3.6, height: 2.8, depth: 2.2 },
        // …and bilateral Class II elastics guiding the released jaw into Division 1.
        {
          type: 'elastic',
          style: 'classII',
          color: '#f0c97a',
          thickness: 0.36,
          anchors: [
            { tooth: '13', site: 'bracketHook' },
            { tooth: '46', site: 'bracketHook' }
          ]
        },
        {
          type: 'elastic',
          style: 'classII',
          color: '#f0c97a',
          thickness: 0.36,
          anchors: [
            { tooth: '23', site: 'bracketHook' },
            { tooth: '36', site: 'bracketHook' }
          ]
        }
      ],
      forceVectors: [
        // Finishing torque: the SS wire drives the central incisor roots palatally
        // (arrows at the root apices; CR markers show the rotation centers).
        { origin: { tooth: '11', site: 'apex' }, direction: 'palatal', grams: 40, showCR: true, color: '#38bdf8' },
        { origin: { tooth: '21', site: 'apex' }, direction: 'palatal', grams: 40, showCR: true, color: '#38bdf8' }
      ]
    },
    {
      id: 'settle-turbos-off',
      name: 'Turbos Off — Lower Leveling & Settling',
      timeframe: 'Months 4–7',
      duration: 5.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'With the posterior occlusion re-established and the vertical dimension stable, the bite turbos are removed. The Class II elastics continue through settling, the lower arch advances to a 0.016x0.022" NiTi with a reverse Curve of Spee to finish leveling, and a full-size 0.019x0.025" SS upper wire is placed to carry the last of the root torque while the mandible settles into its released position.',
      mechanicsNote:
        '0.019x0.025" full-size SS upper placed at turbo removal · 0.016x0.022" NiTi lower with 1.8 mm reverse Curve of Spee · bite turbos removed · bilateral Class II elastics continued through settling · residual lower extrusion 0.3 mm and premolar intrusion 0.15 mm close out; lower arch within 0.3 mm of Class I.',
      teeth: {
        // Both arches stay bonded — bracket flags re-declared every stage.
        '11': { buccal: 0.5, torque: 0, extrusion: 0, bracket: true },
        '21': { buccal: 0.5, torque: 0, extrusion: 0, bracket: true },
        '12': { buccal: 0.2, torque: 0, bracket: true },
        '22': { buccal: 0.2, torque: 0, bracket: true },
        '13': { bracket: true },
        '23': { bracket: true },
        '14': { bracket: true },
        '15': { bracket: true },
        '24': { bracket: true },
        '25': { bracket: true },
        '16': { bracket: true },
        '17': { bracket: true },
        '26': { bracket: true },
        '27': { bracket: true },
        '31': { extrusion: 0.3, bracket: true },
        '32': { extrusion: 0.3, bracket: true },
        '41': { extrusion: 0.3, bracket: true },
        '42': { extrusion: 0.3, bracket: true },
        '33': { bracket: true },
        '43': { bracket: true },
        '34': { intrusion: 0.15, bracket: true },
        '35': { intrusion: 0.15, bracket: true },
        '44': { intrusion: 0.15, bracket: true },
        '45': { intrusion: 0.15, bracket: true },
        '36': { bracket: true },
        '37': { bracket: true },
        '46': { bracket: true },
        '47': { bracket: true }
      },
      archShifts: {
        lower: { sagittal: -0.3, vertical: 0 }
      },
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: {
          alloy: 'niti',
          size: '0.016x0.022"',
          profile: 'rectangular',
          reverseCurveOfSpee: 1.8,
          visible: true
        }
      },
      auxiliaries: [
        // Turbos come off; the Class II elastics continue through settling.
        {
          type: 'elastic',
          style: 'classII',
          color: '#f0c97a',
          thickness: 0.36,
          anchors: [
            { tooth: '13', site: 'bracketHook' },
            { tooth: '46', site: 'bracketHook' }
          ]
        },
        {
          type: 'elastic',
          style: 'classII',
          color: '#f0c97a',
          thickness: 0.36,
          anchors: [
            { tooth: '23', site: 'bracketHook' },
            { tooth: '36', site: 'bracketHook' }
          ]
        }
      ]
    },
    {
      id: 'final',
      name: 'Ideal Division 1 Finish',
      timeframe: 'Months 7–10',
      duration: 3.0,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'Ideal Angle Class I / Division 1 finish: ~2 mm overbite, normal overjet, leveled arches with the premolars fully erupted, coincident midlines, and the mandible seated in its released position. Two bonded ramps, one light rocking-chair wire, and a short phase of Class II elastics converted the Division 2 from the first appointment — and the lower arch was bonded the moment the bite cleared.',
      mechanicsNote:
        'Passive 0.019x0.025" SS upper & lower · elastics and ramps discontinued · final overbite ~2 mm, mandible Class I.',
      teeth: {
        // Both arches remain bracketed through the finish — flags re-declared for the reset stage.
        '11': { bracket: true },
        '12': { bracket: true },
        '13': { bracket: true },
        '14': { bracket: true },
        '15': { bracket: true },
        '16': { bracket: true },
        '17': { bracket: true },
        '21': { bracket: true },
        '22': { bracket: true },
        '23': { bracket: true },
        '24': { bracket: true },
        '25': { bracket: true },
        '26': { bracket: true },
        '27': { bracket: true },
        '31': { bracket: true },
        '32': { bracket: true },
        '33': { bracket: true },
        '34': { bracket: true },
        '35': { bracket: true },
        '36': { bracket: true },
        '37': { bracket: true },
        '41': { bracket: true },
        '42': { bracket: true },
        '43': { bracket: true },
        '44': { bracket: true },
        '45': { bracket: true },
        '46': { bracket: true },
        '47': { bracket: true }
      },
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      auxiliaries: []
    }
  ]
} satisfies Scenario;
