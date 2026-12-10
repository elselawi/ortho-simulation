/**
 * Bite Turbos to Uncouple the Occlusion Early — Angle Class I Severe Deep Overbite.
 *
 * Presenting problem (~5.5 mm deep overbite):
 *  - Maxillary central incisors overerupted 2.2 mm and retroclined (torque -10°)
 *  - Mandibular incisors overerupted 2.0 mm
 *  - Deep Curve of Spee: premolars 1.4 mm below the occlusal plane
 *  - Every posterior segment is coupled in full intercuspal occlusion: masticatory shear
 *    passes through the intercuspal contacts onto the opposing brackets, and the intruded
 *    premolars cannot erupt because the bite is locked shut.
 *
 * The protocol demonstrated (early occlusal uncoupling):
 *  1. Bite turbos are bonded at the very start, paired with the initial light round NiTi
 *     leveling wires:
 *       A. Composite palatal bite ramps — light-cured composite resin build-ups (or
 *          prefabricated lingual metal/acrylic ramps) bonded to the palatal surfaces of the
 *          maxillary central incisors (11, 21). The lower incisors land on the ramps.
 *       B. Glass ionomer cement occlusal stops on the mandibular first molars (36, 46).
 *          The upper first molars land on the stops.
 *  2. Each turbo now carries an ISOLATED occlusal contact. Functional masticatory loads are
 *     redirected strictly along the long axis of the supported teeth, generating a gentle
 *     intrusive vertical vector on 11/21 (ramp teeth) and 36/46 (stop teeth) while
 *     eliminating intercuspal interferences and shear forces on opposing brackets.
 *  3. The mechanical disocclusion (lower arch held open ~2 mm on the turbos) unlocks the
 *     dentition: the premolar segment, freed from any contact, erupts continuously (helped
 *     by early intermaxillary box elastics on the uncoupled premolar segments) while the
 *     ramp contact intrudes the overerupted incisors. In anterior crossbite cases the same
 *     uncoupling leaves the maxillary anterior segment free to protract unimpeded.
 *  4. Once the posterior occlusion is re-established the turbos come off and the case
 *     settles on rectangular wires into an ideal ~2 mm overbite.
 *
 * Wire sequence: 0.014" NiTi → 0.016" NiTi → 0.016x0.022" NiTi (lower with reverse Curve of
 * Spee) → 0.019x0.025" SS upper / 0.017x0.025" TMA lower finishing → passive SS.
 */

import type { Scenario } from '../ortho/core/scenarioTypes.ts';

export default {
  meta: {
    id: 'bite-turbos-occlusal-uncoupling',
    title: 'Bite Turbos — Early Occlusal Uncoupling',
    subtitle: 'Composite Palatal Ramps on 11/21 · GIC Occlusal Stops on 36/46 · Light NiTi · Early Intermaxillary Elastics',
    classification: 'Angle Class I — Severe Deep Overbite (~5.5 mm) with Deep Curve of Spee',
    category: 'Deep Bite & Vertical Control',
    defaultCamera: 'frontal',
    summary:
      'Severe deep overbite (~5.5 mm) with retroclined overerupted upper centrals, overerupted lower incisors and premolars 1.4 mm short of the occlusal plane. Bite turbos are bonded at the start: composite palatal ramps on the upper central incisors and glass ionomer occlusal stops on the lower first molars. The isolated contacts redirect masticatory loads along the long axes of the supported teeth — a gentle intrusive vector on 11/21 and 36/46 with no intercuspal interferences or bracket shear — while the disocclusion unlocks the dentition so the premolar segments erupt unimpeded, aided by early intermaxillary box elastics. (In anterior crossbite cases the same uncoupling frees unobstructed sagittal protraction of the maxillary anteriors.)'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Retroclined, overerupted maxillary central incisors — the deep-bite driver
      '11': { extrusion: 2.2, torque: -10 },
      '21': { extrusion: 2.2, torque: -10 },

      // Overerupted mandibular incisors
      '41': { extrusion: 2.0 },
      '31': { extrusion: 2.0 },
      '42': { extrusion: 2.0 },
      '32': { extrusion: 2.0 },

      // Deep Curve of Spee — premolars short of the occlusal plane
      '44': { intrusion: 1.4 },
      '45': { intrusion: 1.4 },
      '34': { intrusion: 1.4 },
      '35': { intrusion: 1.4 }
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
      id: 'presenting',
      name: 'Presenting Deep Bite',
      timeframe: 'Month 0',
      duration: 2.4,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Presenting ~5.5 mm deep overbite on initial 0.014" NiTi leveling wires. The upper centrals are overerupted 2.2 mm and retroclined, the lower incisors 2.0 mm, and the premolars sit 1.4 mm short of the plane on a deep Curve of Spee. Every posterior segment is coupled in full intercuspal occlusion, so functional loads pass through the contacts as shear onto the opposing brackets and nothing posterior can erupt.',
      mechanicsNote:
        'Diagnosis only — 0.022" edgewise, initial light round 0.014" NiTi upper & lower; no auxiliaries yet.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'turbos-on',
      name: 'Bite Turbos — Occlusal Uncoupling',
      timeframe: 'Month 0–1',
      duration: 4.5,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'Bite turbos are bonded on the day of banding: composite palatal ramps (light-cured composite build-ups, or prefabricated lingual metal/acrylic ramps) on the palatal surfaces of the upper central incisors, and glass ionomer cement occlusal stops on the lower first molars. Each turbo now carries an isolated occlusal contact: chewing loads redirect strictly along the long axes of the supported teeth, generating a gentle intrusive vertical vector on 11/21 and 36/46 (cyan/violet arrows toward the centers of resistance) while every other tooth loses its contact. The lower arch is held open about 2 mm on the turbos — the mechanical disocclusion that unlocks the dentition.',
      mechanicsNote:
        '0.014" NiTi retained · biteTurbo composite ramps palatal to 11/21 (3.6 × 2.8 × 2.2 mm) · biteTurbo GIC occlusal stops on 36/46 occlusal tables (6.5 × 4.0 × 4.2 mm) · lower arch held open ~2 mm on the isolated ramp/stop contacts; all other segments discluded.',
      teeth: {},
      archShifts: {
        lower: { vertical: -2.0 }
      },
      auxiliaries: [
        // Anterior palatal bite ramps — light-cured composite build-ups on the upper centrals
        { type: 'biteTurbo', tooth: '11', surface: 'palatal', width: 3.6, height: 2.8, depth: 2.2 },
        { type: 'biteTurbo', tooth: '21', surface: 'palatal', width: 3.6, height: 2.8, depth: 2.2 },
        // Glass ionomer cement occlusal stops on the mandibular first molars
        // (occlusal offset seats the composite build-up proud of the central fossa)
        {
          type: 'biteTurbo',
          tooth: '36',
          site: 'occlusalSurface',
          offset: [0, 2.4, 0],
          width: 6.5,
          height: 4.0,
          depth: 4.2,
          color: '#a8d4e8'
        },
        {
          type: 'biteTurbo',
          tooth: '46',
          site: 'occlusalSurface',
          offset: [0, 2.4, 0],
          width: 6.5,
          height: 4.0,
          depth: 4.2,
          color: '#a8d4e8'
        }
      ],
      forceVectors: [
        // Gentle intrusive axial loads along the long axes of the turbo-supported teeth
        // (origins on the labial/buccal slots so the arrows render proud of the crowns)
        { origin: { tooth: '11', site: 'slot' }, direction: 'intrusion', grams: 40, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '21', site: 'slot' }, direction: 'intrusion', grams: 40, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '46', site: 'slot' }, direction: 'intrusion', grams: 60, showCR: true, color: '#a78bfa' },
        { origin: { tooth: '36', site: 'slot' }, direction: 'intrusion', grams: 60, showCR: true, color: '#a78bfa' }
      ]
    },
    {
      id: 'unlocked-eruption',
      name: 'Unlocked Eruption + Early Intermaxillary Elastics',
      timeframe: 'Months 1–4',
      duration: 5.5,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'With the interferences eliminated, the freed posterior segments begin to erupt into the disclusion space. Early intermaxillary box elastics on the premolar segments add a continuous vertical extrusive pull (~60 g per side) to the uncoupled teeth, while the ramp contact keeps a gentle intrusive load on the overerupted incisors. The leveling wires advance to 0.016" round NiTi — still light and round while the turbos carry the vertical dimension.',
      mechanicsNote:
        '0.016" NiTi round upper & lower · turbos retained · bilateral premolar box elastics (U4–L4–L5–U5) on the discluded segments · premolars erupt ~0.7 mm, incisors begin intruding, bite held open ~1.6 mm.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '11': { extrusion: 1.85, torque: -9 },
        '21': { extrusion: 1.85, torque: -9 },
        '41': { extrusion: 1.9 },
        '31': { extrusion: 1.9 },
        '42': { extrusion: 1.9 },
        '32': { extrusion: 1.9 },
        '44': { intrusion: 0.7 },
        '45': { intrusion: 0.7 },
        '34': { intrusion: 0.7 },
        '35': { intrusion: 0.7 }
      },
      archShifts: {
        lower: { vertical: -1.6 }
      },
      auxiliaries: [
        { type: 'biteTurbo', tooth: '11', surface: 'palatal', width: 3.6, height: 2.8, depth: 2.2 },
        { type: 'biteTurbo', tooth: '21', surface: 'palatal', width: 3.6, height: 2.8, depth: 2.2 },
        {
          type: 'biteTurbo',
          tooth: '36',
          site: 'occlusalSurface',
          offset: [0, 2.4, 0],
          width: 6.5,
          height: 4.0,
          depth: 4.2,
          color: '#a8d4e8'
        },
        {
          type: 'biteTurbo',
          tooth: '46',
          site: 'occlusalSurface',
          offset: [0, 2.4, 0],
          width: 6.5,
          height: 4.0,
          depth: 4.2,
          color: '#a8d4e8'
        },
        // Early intermaxillary elastics on the uncoupled premolar segments (right & left boxes)
        {
          type: 'elastic',
          style: 'box',
          color: '#f0c97a',
          anchors: [
            { tooth: '14', site: 'bracketHook' },
            { tooth: '44', site: 'bracketHook' },
            { tooth: '45', site: 'bracketHook' },
            { tooth: '15', site: 'bracketHook' }
          ]
        },
        {
          type: 'elastic',
          style: 'box',
          color: '#f0c97a',
          anchors: [
            { tooth: '24', site: 'bracketHook' },
            { tooth: '34', site: 'bracketHook' },
            { tooth: '35', site: 'bracketHook' },
            { tooth: '25', site: 'bracketHook' }
          ]
        }
      ],
      forceVectors: [
        // Continuous extrusive pull from the box elastics on the freed lower premolars
        { origin: { tooth: '44', site: 'bracketHook' }, direction: 'extrusion', grams: 60, showCR: true, color: '#f59e0b' },
        { origin: { tooth: '34', site: 'bracketHook' }, direction: 'extrusion', grams: 60, showCR: true, color: '#f59e0b' }
      ]
    },
    {
      id: 'leveling-discluded',
      name: 'Leveling the Discluded Arch',
      timeframe: 'Months 4–8',
      duration: 5.5,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'The premolars finish erupting to the leveled plane while a reverse Curve-of-Spee lower NiTi intrudes/uprights the overerupted lower incisors against the ramp contact — the deep bite opens from both ends: posteriors extrude, anteriors intrude. The turbos keep the anterior segment discluded so no intercuspal interference can block the vertical vectors; the upper centrals gain torque as the rectangular wire engages.',
      mechanicsNote:
        '0.016x0.022" NiTi upper & lower · lower reverse Curve of Spee 2.2 mm · turbos + box elastics retained · premolars level to ~0.15 mm, lower incisors intruded to ~1.1 mm extrusion, bite opening ~1.0 mm.',
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true },
        lower: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', reverseCurveOfSpee: 2.2, visible: true }
      },
      teeth: {
        '11': { extrusion: 1.2, torque: -6 },
        '21': { extrusion: 1.2, torque: -6 },
        '41': { extrusion: 1.1 },
        '31': { extrusion: 1.1 },
        '42': { extrusion: 1.1 },
        '32': { extrusion: 1.1 },
        '44': { intrusion: 0.15 },
        '45': { intrusion: 0.15 },
        '34': { intrusion: 0.15 },
        '35': { intrusion: 0.15 }
      },
      archShifts: {
        lower: { vertical: -1.0 }
      },
      auxiliaries: [
        { type: 'biteTurbo', tooth: '11', surface: 'palatal', width: 3.6, height: 2.8, depth: 2.2 },
        { type: 'biteTurbo', tooth: '21', surface: 'palatal', width: 3.6, height: 2.8, depth: 2.2 },
        {
          type: 'biteTurbo',
          tooth: '36',
          site: 'occlusalSurface',
          offset: [0, 2.4, 0],
          width: 6.5,
          height: 4.0,
          depth: 4.2,
          color: '#a8d4e8'
        },
        {
          type: 'biteTurbo',
          tooth: '46',
          site: 'occlusalSurface',
          offset: [0, 2.4, 0],
          width: 6.5,
          height: 4.0,
          depth: 4.2,
          color: '#a8d4e8'
        },
        {
          type: 'elastic',
          style: 'box',
          color: '#f0c97a',
          anchors: [
            { tooth: '14', site: 'bracketHook' },
            { tooth: '44', site: 'bracketHook' },
            { tooth: '45', site: 'bracketHook' },
            { tooth: '15', site: 'bracketHook' }
          ]
        },
        {
          type: 'elastic',
          style: 'box',
          color: '#f0c97a',
          anchors: [
            { tooth: '24', site: 'bracketHook' },
            { tooth: '34', site: 'bracketHook' },
            { tooth: '35', site: 'bracketHook' },
            { tooth: '25', site: 'bracketHook' }
          ]
        }
      ],
      forceVectors: [
        // The ramp reaction: gentle intrusive load on the overerupted lower incisors
        // (slot origins keep the arrows proud of the labial enamel)
        { origin: { tooth: '41', site: 'slot' }, direction: 'intrusion', grams: 40, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '31', site: 'slot' }, direction: 'intrusion', grams: 40, showCR: true, color: '#22d3ee' }
      ]
    },
    {
      id: 'turbos-off',
      name: 'Turbo Removal & Settling',
      timeframe: 'Months 8–12',
      duration: 4.6,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Posterior occlusion is re-established with the premolars on the plane, so the bite turbos and elastics come off. The lower arch closes the residual ~1 mm of disclusion as the segments settle; a 0.019x0.025" SS upper wire and a 0.017x0.025" TMA lower with a finishing reverse Curve of Spee express the remaining torque and leveling. Overbite is now ~2.5 mm and closing to ideal.',
      mechanicsNote:
        '0.019x0.025" SS upper · 0.017x0.025" TMA lower with 1.6 mm reverse Curve of Spee · all turbos and elastics removed · overbite ~2.5 mm.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'tma', size: '0.017x0.025"', profile: 'rectangular', reverseCurveOfSpee: 1.6, visible: true }
      },
      teeth: {
        '11': { extrusion: 0.2, torque: -2 },
        '21': { extrusion: 0.2, torque: -2 },
        '41': { extrusion: 0.2 },
        '31': { extrusion: 0.2 },
        '42': { extrusion: 0.2 },
        '32': { extrusion: 0.2 },
        '44': { intrusion: 0 },
        '45': { intrusion: 0 },
        '34': { intrusion: 0 },
        '35': { intrusion: 0 }
      },
      archShifts: {
        lower: { vertical: 0 }
      },
      auxiliaries: []
    },
    {
      id: 'final',
      name: 'Final Occlusion',
      timeframe: 'Months 12–15',
      duration: 3.0,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'Ideal Angle Class I finish: ~2 mm overbite, normal overjet, leveled arches with the premolars fully erupted, coincident midlines and no residual interferences. The same early-uncoupling protocol, applied to an anterior crossbite, would instead leave the maxillary anterior segment free for unobstructed sagittal protraction.',
      mechanicsNote:
        'Passive 0.019x0.025" SS upper & lower · no auxiliaries · final overbite ~2 mm.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      auxiliaries: []
    }
  ]
} satisfies Scenario;
