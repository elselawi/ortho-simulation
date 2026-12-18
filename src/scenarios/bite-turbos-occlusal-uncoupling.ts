/**
 * Bite Turbos to Uncouple the Occlusion Early — Angle Class II Division 2 with a Class II tendency.
 *
 * Presenting problem (~5.5 mm deep overbite):
 *  - Lower arch 1.2 mm distal (Class II tendency) with a Class II division 2 incisor pattern
 *  - Maxillary central incisors overerupted 2.2 mm and retroclined (torque -10°)
 *  - Mandibular incisors overerupted 2.0 mm and hidden behind the upper arch
 *  - Deep Curve of Spee: premolars 1.4 mm below the occlusal plane and locked out of eruption
 *  - Every posterior segment is coupled in full intercuspal occlusion: masticatory shear
 *    passes through the intercuspal contacts onto the opposing brackets, and the intruded
 *    premolars cannot erupt because the bite is locked shut.
 *
 * The protocol demonstrated (early occlusal uncoupling + simultaneous Class II correction):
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
 *     eliminating intercuspal interferences and shear forces on opposing brackets. The ramp
 *     contact also has a small labial component that tends to procline the upper incisors.
 *  3. The mechanical disocclusion (lower arch held open ~2 mm on the turbos) unlocks the
 *     dentition: the premolar segment, freed from any contact, erupts continuously while the
 *     ramp contact intrudes the overerupted incisors and tends to procline the upper arch.
 *  4. Early Class II box elastics are added immediately. On each side the band spans the
 *     upper canine and premolars (U3–U5) and the lower premolars and first molar (L4–L6).
 *     It retracts the upper anterior segment (controlling the protrusion tendency), advances
 *     the lower posterior segment, and adds an extrusive vertical component to the unlocked
 *     premolars. This corrects the Class II tendency at the same time as the deep bite.
 *  5. Once the upper premolars meet the lower premolars the turbos come off. The elastics
 *     continue through settling on rectangular wires, giving normal overjet and overbite and
 *     an ideal ~2 mm overbite. The identical protocol applied to an anterior crossbite leaves
 *     the maxillary anterior segment free for unobstructed sagittal protraction.
 *
 * Wire sequence: 0.014" NiTi → 0.016" NiTi → 0.016x0.022" NiTi (lower with reverse Curve of
 * Spee) → 0.019x0.025" SS upper / 0.017x0.025" TMA lower finishing → passive SS.
 */

import type {
  AnchorRef,
  ElasticSpec,
  ForceVectorSpec,
  Scenario
} from '../ortho/core/scenarioTypes.ts';

const ELASTIC_COLOR = '#f0c97a';

/** A bracket-hook anchor; the class II elastics hook to the buccal bracket hooks. */
const hook = (tooth: string): AnchorRef => ({ tooth, site: 'bracketHook' });

/**
 * Six-point Class II box elastic, one per side:
 *   upper canine + upper premolars  →  lower first molar + lower premolars.
 * The loop runs 13–14–15–46–45–44 on the right and 23–24–25–36–35–34 on the left.
 * The two diagonal edges (U3–L4 and U5–L6) set the Class II line of pull.
 */
function classIIBoxElastics(grams: number): ElasticSpec[] {
  return [
    {
      type: 'elastic',
      style: 'box',
      color: ELASTIC_COLOR,
      grams,
      thickness: 0.46,
      anchors: ['13', '14', '15', '46', '45', '44'].map(hook)
    },
    {
      type: 'elastic',
      style: 'box',
      color: ELASTIC_COLOR,
      grams,
      thickness: 0.46,
      anchors: ['23', '24', '25', '36', '35', '34'].map(hook)
    }
  ];
}

/**
 * Representative right-side force decomposition of the six-point Class II elastic:
 * cyan = distal/mesial (Class II) component, amber = extrusive component on the premolars.
 */
function classIIForceVectors(apGrams: number, extrusionGrams: number): Omit<ForceVectorSpec, 'type'>[] {
  return [
    { origin: hook('13'), direction: 'distal', grams: apGrams, showCR: true, color: '#22d3ee' },
    { origin: hook('46'), direction: 'mesial', grams: apGrams, showCR: true, color: '#22d3ee' },
    { origin: hook('14'), direction: 'occlusal', grams: extrusionGrams, color: '#f59e0b' },
    { origin: hook('44'), direction: 'occlusal', grams: extrusionGrams, color: '#f59e0b' }
  ];
}

export default {
  meta: {
    id: 'bite-turbos-occlusal-uncoupling',
    title: 'Bite Turbos — Early Occlusal Uncoupling',
    subtitle:
      'Composite Palatal Ramps on 11/21 · GIC Occlusal Stops on 36/46 · Class II Box Elastics U3–U5 → L4–L6 · Light NiTi',
    classification: 'Angle Class II Division 2 — Severe Deep Overbite (~5.5 mm) with Class II Tendency',
    category: 'Deep Bite & Vertical Control',
    defaultCamera: 'frontal',
    summary:
      'Angle Class II division 2 with a severe deep overbite (~5.5 mm) and a Class II tendency: the lower arch sits 1.2 mm distal, the retroclined upper centrals hide the lower incisors, and the premolars sit 1.4 mm short of the occlusal plane. Bite turbos are bonded at the start: composite palatal ramps on the upper central incisors and glass ionomer occlusal stops on the lower first molars. The isolated contacts redirect masticatory loads along the long axes of the supported teeth, with no intercuspal interferences or bracket shear. Early Class II box elastics span the upper canine and premolars and the lower premolars and first molar on each side; they retract the upper arch (controlling the protrusion tendency), advance the lower arch, and let the unlocked premolars extrude. The turbos come off once the premolars meet, and the elastics finish the Class II correction and the overbite. (In anterior crossbite cases the same uncoupling frees unobstructed sagittal protraction of the maxillary anteriors.)'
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
      // Class II tendency: the lower arch is 1.2 mm distal to Class I.
      lower: { sagittal: -1.2, vertical: 0, transverse: 0 }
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
        'Angle Class II division 2 with a ~5.5 mm deep overbite on initial 0.014" NiTi leveling wires. The lower arch is 1.2 mm distal (Class II tendency); the upper centrals are overerupted 2.2 mm and retroclined, the lower incisors 2.0 mm and hidden behind the upper arch, and the premolars sit 1.4 mm short of the plane on a deep Curve of Spee. Every posterior segment is coupled in full intercuspal occlusion, so functional loads pass through the contacts as shear onto the opposing brackets and nothing posterior can erupt.',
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
        'Bite turbos are bonded on the day of banding: composite palatal ramps (light-cured composite build-ups, or prefabricated lingual metal/acrylic ramps) on the palatal surfaces of the upper central incisors, and glass ionomer cement occlusal stops on the lower first molars. Each turbo now carries an isolated occlusal contact: chewing loads redirect along the long axes of the supported teeth, generating a gentle intrusive vertical vector on 11/21 and 36/46 while every other tooth loses its contact. The ramp contact also has a small labial component (pink arrows) that tends to procline the upper arch. The lower arch, still 1.2 mm distal to Class I, is held open about 2 mm on the turbos — the mechanical disocclusion that unlocks the dentition.',
      mechanicsNote:
        '0.014" NiTi retained · biteTurbo composite ramps palatal to 11/21 (3.6 × 2.8 × 2.2 mm) · biteTurbo GIC occlusal stops on 36/46 occlusal tables (6.5 × 4.0 × 4.2 mm) · lower arch 1.2 mm distal, held open ~2 mm on the isolated ramp/stop contacts; all other segments discluded. No Class II elastics yet.',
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
        { origin: { tooth: '36', site: 'slot' }, direction: 'intrusion', grams: 60, showCR: true, color: '#a78bfa' },
        // Small labial component of the palatal ramp contact: the upper anterior protrusion tendency
        { origin: { tooth: '11', site: 'slot' }, direction: 'labial', grams: 20, color: '#fb7185' },
        { origin: { tooth: '21', site: 'slot' }, direction: 'labial', grams: 20, color: '#fb7185' }
      ]
    },
    {
      id: 'unlocked-eruption',
      name: 'Unlocked Eruption + Early Class II Box Elastics',
      timeframe: 'Months 1–4',
      duration: 5.5,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'With the interferences eliminated, the freed posterior segments begin to erupt into the disclusion space. Early Class II box elastics are added immediately. On each side the six-point band spans the upper canine and premolars (U3–U5) and the lower premolars and first molar (L4–L6): it retracts the upper anterior segment, controlling the protrusion tendency from the ramps, advances the lower posterior segment, and adds a continuous extrusive pull (~80 g per side) to the uncoupled premolars. The lower arch advances from 1.2 to 0.9 mm distal and the leveling wires advance to 0.016" round NiTi — still light and round while the turbos carry the vertical dimension.',
      mechanicsNote:
        '0.016" NiTi round upper & lower · turbos retained · bilateral six-point Class II box elastics U3–U5 → L4–L6 at 80 g (upper canine + premolars, lower premolars + first molar) · upper canine/premolars distal 0.1 mm, lower premolars/molars mesial 0.1 mm · premolars erupt ~0.7 mm, incisors begin intruding, bite held open ~1.6 mm.',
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
        '13': { distal: 0.1 },
        '14': { distal: 0.1 },
        '15': { distal: 0.1 },
        '23': { distal: 0.1 },
        '24': { distal: 0.1 },
        '25': { distal: 0.1 },
        '44': { intrusion: 0.7, mesial: 0.1 },
        '45': { intrusion: 0.7, mesial: 0.1 },
        '34': { intrusion: 0.7, mesial: 0.1 },
        '35': { intrusion: 0.7, mesial: 0.1 },
        '36': { mesial: 0.1 },
        '46': { mesial: 0.1 }
      },
      archShifts: {
        lower: { sagittal: -0.9, vertical: -1.6 }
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
        // Early six-point Class II box elastics: U3–U5 to L4–L6, both sides
        ...classIIBoxElastics(80)
      ],
      forceVectors: classIIForceVectors(30, 30)
    },
    {
      id: 'leveling-discluded',
      name: 'Leveling the Discluded Arch',
      timeframe: 'Months 4–8',
      duration: 5.5,
      easing: 'easeInOutCubic',
      cameraHint: 'lowerOcclusal',
      description:
        'The premolars finish erupting to the leveled plane while a reverse Curve-of-Spee lower NiTi intrudes/uprights the overerupted lower incisors against the ramp contact — the deep bite opens from both ends: posteriors extrude, anteriors intrude. The six-point Class II elastics continue at 100 g: they retract the upper canine/premolar segment and advance the lower premolars and first molars, so the lower arch moves from 0.9 to 0.4 mm distal and the Class II tendency continues to resolve alongside the vertical correction. The turbos keep the anterior segment discluded so no intercuspal interference can block the vertical vectors; the upper centrals gain torque as the rectangular wire engages.',
      mechanicsNote:
        '0.016x0.022" NiTi upper & lower · lower reverse Curve of Spee 2.2 mm · turbos retained · six-point Class II box elastics U3–U5 → L4–L6 at 100 g · upper canine/premolars distal 0.2 mm, lower premolars/molars mesial 0.2 mm · lower arch 0.4 mm distal · premolars level to ~0.15 mm, lower incisors intruded to ~1.1 mm extrusion, bite opening ~1.0 mm.',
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
        '13': { distal: 0.2 },
        '14': { distal: 0.2 },
        '15': { distal: 0.2 },
        '23': { distal: 0.2 },
        '24': { distal: 0.2 },
        '25': { distal: 0.2 },
        '44': { intrusion: 0.15, mesial: 0.2 },
        '45': { intrusion: 0.15, mesial: 0.2 },
        '34': { intrusion: 0.15, mesial: 0.2 },
        '35': { intrusion: 0.15, mesial: 0.2 },
        '36': { mesial: 0.2 },
        '46': { mesial: 0.2 }
      },
      archShifts: {
        lower: { sagittal: -0.4, vertical: -1.0 }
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
        ...classIIBoxElastics(100)
      ],
      forceVectors: [
        ...classIIForceVectors(45, 45),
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
        'The upper premolars now meet the lower premolars on the leveled plane, so the bite turbos come off but the elastics stay on at a lighter 60 g. The lower arch closes the residual ~1 mm of disclusion and completes the Class II correction: the lower arch reaches 0 mm (Class I), the upper canine/premolars are 0.3 mm distal and the lower premolars/molars 0.3 mm mesial. A 0.019x0.025" SS upper wire and a 0.017x0.025" TMA lower with a finishing reverse Curve of Spee express the remaining torque and leveling. Overbite is now ~2.5 mm and closing to ideal.',
      mechanicsNote:
        '0.019x0.025" SS upper · 0.017x0.025" TMA lower with 1.6 mm reverse Curve of Spee · turbos removed · six-point Class II box elastics U3–U5 → L4–L6 retained at 60 g · lower arch 0 mm (Class II corrected) · upper canine/premolars distal 0.3 mm, lower premolars/molars mesial 0.3 mm · overbite ~2.5 mm.',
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
        '13': { distal: 0.3 },
        '14': { distal: 0.3 },
        '15': { distal: 0.3 },
        '23': { distal: 0.3 },
        '24': { distal: 0.3 },
        '25': { distal: 0.3 },
        '44': { intrusion: 0, mesial: 0.3 },
        '45': { intrusion: 0, mesial: 0.3 },
        '34': { intrusion: 0, mesial: 0.3 },
        '35': { intrusion: 0, mesial: 0.3 },
        '36': { mesial: 0.3 },
        '46': { mesial: 0.3 }
      },
      archShifts: {
        lower: { sagittal: 0, vertical: 0 }
      },
      auxiliaries: classIIBoxElastics(60),
      forceVectors: classIIForceVectors(25, 20)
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
        'Ideal Angle Class I finish: the Class II tendency is corrected, with a normal overjet and ~2 mm overbite, leveled arches with the premolars fully erupted, coincident midlines and no residual interferences. The same early-uncoupling protocol, applied to an anterior crossbite, would instead leave the maxillary anterior segment free for unobstructed sagittal protraction.',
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
