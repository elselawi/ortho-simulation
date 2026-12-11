/**
 * Anterior Open Bite — Overerupted Maxillary Molars · Single Midpalatal TAD + Rigid TPA
 * for True Vertical Intrusion.
 *
 * Presenting problem (~2 mm anterior open bite from posterior vertical excess):
 *  - Maxillary first & second molars overerupted 2.0 / 1.8 mm — the vertical excess sits
 *    at the back of the mouth; premolars ride 0.5–0.8 mm above the plane (graded step)
 *  - Mandible rotated down and back (clockwise, hyperdivergent presentation), so the
 *    incisors stand ~2 mm apart while the molars still occlude
 *
 * The mechanics argument this case demonstrates:
 *  - THE TRAP: bilateral buccal interradicular mini-implants with chains straight up to the
 *    molar auxiliary tubes. The force line passes lateral (buccal) to each molar's center of
 *    resistance, so every gram also carries a buccal crown-flaring moment: the crowns lean
 *    out, the palatal cusps hang below the intruding buccal cusps, and the bite barely opens.
 *  - THE FIX: ONE titanium mini-implant (2.0 mm diameter × 8 mm length) in the anterior
 *    paramedian / midpalatal suture region. Its head connects via bilateral elastomeric
 *    power chains to palatal cleats beside each first molar, next to a rigid 0.036"
 *    (0.9 mm) stainless steel transpalatal arch with a midline omega loop, stepped 3–4 mm
 *    off the palatal mucosa. Delivered from the palate, the vertical intrusive vectors land
 *    near the bilateral molar centers of resistance. The pull toward a midline screw is never
 *    purely vertical: it carries a medial (arch-constricting) component as well — and that is
 *    the second reason the rigid cross-arch bar exists. The 0.036" TPA ties both molars
 *    together, absorbs the medial squeeze and the transverse moments, and holds the arch
 *    width while the vertical vectors intrude the molars bodily — no buccal roll, no
 *    constriction.
 *  - As the posterior vertical excess disappears, the mandible autorotates counterclockwise
 *    (up and forward): the anterior open bite closes and the overbite returns without a
 *    single incisor being retracted. Elastomeric chains are exchanged for NiTi closed-coil
 *    springs to keep the force continuous through the autorotation phase.
 *
 * Wire sequence: 0.014" NiTi → 0.016" NiTi → 0.016x0.022" NiTi → 0.019x0.025" SS working
 * under the TPA → passive SS finishing.
 */

import type { Scenario } from '../ortho/core/scenarioTypes.ts';

export default {
  meta: {
    id: 'midpalatal-tad-tpa-molar-intrusion',
    title: 'Midpalatal TAD + TPA — True Molar Intrusion',
    subtitle:
      'Open Bite · 1 × 2.0 × 8 mm Midpalatal Mini-Implant · 0.036" SS TPA with Central Loop · Palatal Force at the Molar CRs',
    classification: 'Angle Class I — Anterior Open Bite from Maxillary Posterior Overeruption (hyperdivergent)',
    category: 'Open Bite & Vertical Control',
    defaultCamera: 'frontal',
    summary:
      'Anterior open bite (~2 mm) driven by maxillary first and second molars overerupted 2.0/1.8 mm with the mandible rotated down and back. A first attempt with bilateral buccal mini-implants and chains to the molar tubes flares the crowns buccally because the force line passes lateral to the centers of resistance — the palatal cusps hang and the bite barely opens. The correction replaces both screws with one 2.0 × 8 mm midpalatal mini-implant whose bilateral chains pull palatal cleats beside each first molar against a rigid 0.036" stainless transpalatal arch with a midline omega loop stepped off the mucosa: vertical vectors land near the bilateral molar centers of resistance while the cross-arch bar resists the medial, arch-constricting component of the midline pull and holds the transverse width — the molars intrude bodily and the open bite closes by counterclockwise mandibular autorotation.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Overerupted maxillary posterior segment — the vertical excess, graded toward the molars
      '16': { extrusion: 2.0 },
      '26': { extrusion: 2.0 },
      '17': { extrusion: 1.8 },
      '27': { extrusion: 1.8 },
      '15': { extrusion: 0.8 },
      '25': { extrusion: 0.8 },
      '14': { extrusion: 0.5 },
      '24': { extrusion: 0.5 },
      '13': { extrusion: 0.25 },
      '23': { extrusion: 0.25 }
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      // Mandible rotated down and back (clockwise) on the posterior vertical excess:
      // molars stay in contact, the incisal gap opens to ~2 mm
      lower: { sagittal: -0.5, vertical: -2.0, transverse: 0 }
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
      name: 'Presenting Anterior Open Bite',
      timeframe: 'Month 0',
      duration: 2.4,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Presenting anterior open bite of ~2 mm: the maxillary molars are overerupted 2.0/1.8 mm and the premolars 0.5–0.8 mm, so the vertical excess sits at the back of the mouth and the mandible rests rotated down and back. The molars still occlude; the incisors stand apart.',
      mechanicsNote:
        'Diagnosis only — 0.022" edgewise with initial 0.014" NiTi leveling wires; no auxiliaries. The overbite deficit is posterior, not anterior.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'leveling',
      name: 'Leveling & Alignment',
      timeframe: 'Months 1–3',
      duration: 3.4,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'Superelastic NiTi levels both arches and aligns the upper posterior segment, but leveling alone cannot remove overeruption: the open bite and the clockwise mandibular position are unchanged, because the problem is not crowding — it is vertical.',
      mechanicsNote:
        '0.016" NiTi upper & lower · vertical excess and open bite unchanged · intruding mechanics are deliberately not started on a flexible wire.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'buccal-trap',
      name: 'First Attempt — Buccal Chains to the Molar Tubes',
      timeframe: 'Months 3–5',
      duration: 4.6,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The tempting shortcut: two interradicular mini-implants on the buccal side with chains running straight up to each first molar auxiliary tube. The pull is genuinely intrusive, but it passes lateral to each molar center of resistance, so every gram also applies a buccal crown-flaring moment. The crowns lean out, the palatal cusps hang while the buccal cusps intrude, and the bite opens only ~0.1 mm — the vertical excess was never addressed, it was rolled.',
      mechanicsNote:
        '0.016x0.022" NiTi · 2 × interradicular TAD (15/16 & 25/26, 6.5 mm apical, 25° insertion) · 120 g chain per side to the molar auxTube · force lateral to the CR = tipping moment, not bodily intrusion.',
      wires: {
        upper: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true },
        lower: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '16': { extrusion: 1.7, buccal: 0.8, torque: 7 },
        '26': { extrusion: 1.7, buccal: 0.8, torque: 7 },
        '17': { extrusion: 1.55, buccal: 0.6, torque: 6 },
        '27': { extrusion: 1.55, buccal: 0.6, torque: 6 }
      },
      archShifts: {
        lower: { vertical: -1.9 }
      },
      auxiliaries: [
        {
          type: 'tad',
          id: 'tad-ur56',
          betweenTeeth: ['15', '16'],
          side: 'buccal',
          apicalOffset: 6.5,
          buccalOffset: 1.1,
          length: 8.0,
          diameter: 1.6,
          insertionAngle: 25
        },
        {
          type: 'tad',
          id: 'tad-ul56',
          betweenTeeth: ['25', '26'],
          side: 'buccal',
          apicalOffset: 6.5,
          buccalOffset: 1.1,
          length: 8.0,
          diameter: 1.6,
          insertionAngle: 25
        },
        {
          type: 'powerChain',
          anchors: [{ tad: 'tad-ur56' }, { tooth: '16', site: 'auxTube' }],
          color: '#6ba3be'
        },
        {
          type: 'powerChain',
          anchors: [{ tad: 'tad-ul56' }, { tooth: '26', site: 'auxTube' }],
          color: '#6ba3be'
        }
      ],
      forceVectors: [
        // The chain pull: up from the buccal tube toward the TAD — intruding, but applied
        // buccal (lateral) to the center of resistance
        { origin: { tooth: '16', site: 'auxTube' }, to: { tad: 'tad-ur56' }, grams: 120, color: '#f43f5e' },
        { origin: { tooth: '26', site: 'auxTube' }, to: { tad: 'tad-ul56' }, grams: 120, color: '#f43f5e' },
        // Intrusive component shown against the center of resistance: the line of force
        // stands beside the CR, which is exactly the buccal-flaring moment
        { origin: { tooth: '16', site: 'slot' }, direction: 'intrusion', grams: 100, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '26', site: 'slot' }, direction: 'intrusion', grams: 100, showCR: true, color: '#22d3ee' }
      ]
    },
    {
      id: 'midpalatal-tpa',
      name: 'The Fix — Midpalatal TAD + Rigid TPA (Elastomeric Chains)',
      timeframe: 'Months 5–8',
      duration: 5.6,
      easing: 'easeInOutCubic',
      cameraHint: 'upperOcclusal',
      description:
        'The buccal screws come out and a single 2.0 × 8 mm mini-implant is placed in the anterior paramedian midpalatal region. Bilateral elastomeric chains run from its head to palatal cleats beside each first molar, working against a rigid 0.036" stainless transpalatal arch with a midline omega loop, stepped 3–4 mm off the palatal mucosa. Delivered from the palate, the vertical vectors now meet the molars near their bilateral centers of resistance — and because the anchor sits at the midline, every chain also carries a medial component that would squeeze the arch inwards. That is precisely why the system needs the bar: the rigid cross-arch steel resists the constricting squeeze, holds the transverse molar width, and lets the vertical vectors do the work — the flared molars upright and the whole occlusal table rises in true bodily intrusion.',
      mechanicsNote:
        '0.019x0.025" SS upper working wire couples the segment · 1 × midpalatal TAD (2.0 × 8 mm, anterior paramedian) · rigid 0.036" SS TPA with midline omega, vault standoff — resists the medial constrictive component of the chain pull and holds arch width · 150 g chain per side to palatal cleats at vRatio 0.34 (force near the palatal CR) · cyan vectors = intrusive component through the CR, amber vectors = medial constrictive component carried by the TPA · molars upright and intrude ~0.8 mm, bite autorotates closed ~0.9 mm.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'niti', size: '0.016x0.022"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '16': { extrusion: 0.9, buccal: 0, torque: 0 },
        '26': { extrusion: 0.9, buccal: 0, torque: 0 },
        '17': { extrusion: 0.95, buccal: 0, torque: 0 },
        '27': { extrusion: 0.95, buccal: 0, torque: 0 },
        // The premolars settle as the mandible rises and occlusal contact returns
        '15': { extrusion: 0.5 },
        '25': { extrusion: 0.5 },
        '14': { extrusion: 0.3 },
        '24': { extrusion: 0.3 }
      },
      archShifts: {
        lower: { vertical: -1.0, sagittal: -0.3 }
      },
      auxiliaries: [
        {
          type: 'tad',
          id: 'tad-midpalatal',
          betweenTeeth: ['13', '23'],
          arch: 'upper',
          side: 'palatal',
          apicalOffset: 2.6,
          buccalOffset: 0.4,
          length: 8.0,
          diameter: 2.0,
          insertionAngle: 20,
          style: 'palatal'
        },
        // Rigid 0.036" SS transpalatal arch with the classic midline omega loop
        { type: 'palatalArch', style: 'tpa', teeth: ['16', '26'], omegaDirection: 'posterior' },
        // Palatal cleats beside each molar sheath, bonded gingival-third so the chain
        // delivers force near the palatal center of resistance
        { type: 'button', id: 'btn-16-pal', tooth: '16', surface: 'palatal', style: 'eyelet', vRatio: 0.34 },
        { type: 'button', id: 'btn-26-pal', tooth: '26', surface: 'palatal', style: 'eyelet', vRatio: 0.34 },
        {
          type: 'powerChain',
          anchors: [{ tad: 'tad-midpalatal' }, { aux: 'btn-16-pal' }],
          color: '#6ba3be'
        },
        {
          type: 'powerChain',
          anchors: [{ tad: 'tad-midpalatal' }, { aux: 'btn-26-pal' }],
          color: '#6ba3be'
        }
      ],
      forceVectors: [
        // The chain pull from each palatal cleat up to the midpalatal screw head
        { origin: { aux: 'btn-16-pal' }, to: { tad: 'tad-midpalatal' }, grams: 150, color: '#f43f5e' },
        { origin: { aux: 'btn-26-pal' }, to: { tad: 'tad-midpalatal' }, grams: 150, color: '#f43f5e' },
        // Pure vertical intrusion through the center of resistance — no transverse moment
        { origin: { tooth: '16', site: 'slot' }, direction: 'intrusion', grams: 150, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '26', site: 'slot' }, direction: 'intrusion', grams: 150, showCR: true, color: '#22d3ee' },
        // The medial component of the midline pull — the arch-constricting squeeze that the
        // rigid TPA exists to resist; without the bar the molars would be drawn palatally.
        // Explicit world vectors: patient's right is -X, so the palatal (medial) direction
        // is +X for 16 and -X for 26.
        { origin: { tooth: '16', site: 'palatal' }, direction: [1, 0, 0], grams: 40, color: '#f59e0b' },
        { origin: { tooth: '26', site: 'palatal' }, direction: [-1, 0, 0], grams: 40, color: '#f59e0b' }
      ]
    },
    {
      id: 'autorotation',
      name: 'True Intrusion Completes — Counterclockwise Autorotation (NiTi Coils)',
      timeframe: 'Months 8–11',
      duration: 5.4,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The chains are exchanged for NiTi closed-coil springs so the force stays continuous between visits, and the last of the vertical excess is removed. The rigid TPA stays in place the whole time, still carrying the medial component of the pull so the arch cannot constrict as the molars intrude. With the vertical excess gone, the mandible autorotates counterclockwise — up and forward: the incisal gap closes, the premolars settle back onto the plane under returning occlusal contact, and a normal overbite is rebuilt without retracting a single incisor.',
      mechanicsNote:
        '0.019x0.025" SS upper & lower · midpalatal TAD + rigid TPA retained (TPA continues to resist the medial squeeze and hold arch width) · 150 g NiTi closed-coil per side replacing elastomeric chains · molars intrude the final ~0.9 mm, lower arch autorotates to vertical 0 / sagittal 0, overbite restored to ~2 mm.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '16': { extrusion: 0.05 },
        '26': { extrusion: 0.05 },
        '17': { extrusion: 0.05 },
        '27': { extrusion: 0.05 },
        '15': { extrusion: 0.15 },
        '25': { extrusion: 0.15 },
        '14': { extrusion: 0.1 },
        '24': { extrusion: 0.1 },
        '13': { extrusion: 0.05 },
        '23': { extrusion: 0.05 }
      },
      archShifts: {
        lower: { vertical: 0, sagittal: 0 }
      },
      auxiliaries: [
        {
          type: 'tad',
          id: 'tad-midpalatal',
          betweenTeeth: ['13', '23'],
          arch: 'upper',
          side: 'palatal',
          apicalOffset: 2.6,
          buccalOffset: 0.4,
          length: 8.0,
          diameter: 2.0,
          insertionAngle: 20,
          style: 'palatal'
        },
        { type: 'palatalArch', style: 'tpa', teeth: ['16', '26'], omegaDirection: 'posterior' },
        { type: 'button', id: 'btn-16-pal', tooth: '16', surface: 'palatal', style: 'eyelet', vRatio: 0.34 },
        { type: 'button', id: 'btn-26-pal', tooth: '26', surface: 'palatal', style: 'eyelet', vRatio: 0.34 },
        {
          type: 'closingCoil',
          from: { tad: 'tad-midpalatal' },
          to: { aux: 'btn-16-pal' },
          alloy: 'niti',
          turns: 14
        },
        {
          type: 'closingCoil',
          from: { tad: 'tad-midpalatal' },
          to: { aux: 'btn-26-pal' },
          alloy: 'niti',
          turns: 14
        }
      ],
      forceVectors: [
        { origin: { aux: 'btn-16-pal' }, to: { tad: 'tad-midpalatal' }, grams: 150, color: '#f43f5e' },
        { origin: { aux: 'btn-26-pal' }, to: { tad: 'tad-midpalatal' }, grams: 150, color: '#f43f5e' },
        { origin: { tooth: '16', site: 'slot' }, direction: 'intrusion', grams: 150, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '26', site: 'slot' }, direction: 'intrusion', grams: 150, showCR: true, color: '#22d3ee' },
        // Medial component still carried by the TPA while the NiTi coils deliver the force
        { origin: { tooth: '16', site: 'palatal' }, direction: [1, 0, 0], grams: 40, color: '#f59e0b' },
        { origin: { tooth: '26', site: 'palatal' }, direction: [-1, 0, 0], grams: 40, color: '#f59e0b' }
      ]
    },
    {
      id: 'final',
      name: 'TAD Removal & Final Occlusion',
      timeframe: 'Months 11–14',
      duration: 3.2,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'The mini-implant, TPA and coils are removed: ~2 mm positive overbite, normal overjet, leveled arches and coincident midlines. The whole occlusal table of the posterior segment moved — that is the difference between true intrusion and a rolled crown.',
      mechanicsNote:
        'Passive 0.019x0.025" SS upper & lower finishing wires · all auxiliaries removed · final overbite ~2 mm after autorotation.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      auxiliaries: []
    }
  ]
} satisfies Scenario;
