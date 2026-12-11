/**
 * Second-Molar Tube Extrusion Trap — posterior wedge / clockwise mandibular autorotation.
 *
 * The teaching point is a *vertical* one that hides at the very back of the arch:
 *
 *  1. The second molars are the last teeth to erupt. They commonly present infraoccluded,
 *     mesially tipped and buccally flared, with a low-hanging palatal cusp. In this hyperdivergent
 *     Class II case both upper second molars sit 0.6 mm short of the plane, tipped 8° mesially and
 *     flared 12° buccally.
 *  2. The tempting move is to bond tubes on them and run the continuous leveling wire all the way
 *     back. The terminal end of a continuous wire has to step to the malpositioned tube, and the
 *     restoring force is a pure extrusive vector at the distal terminus.
 *  3. The second molar extrudes ~2 mm and the buccal crown-tipping moment drops its palatal cusp
 *     below the plane — a premature occlusal contact at the tooth closest to the TMJ hinge axis.
 *     That contact is a posterior wedge: the mandible cannot seat, and it autorotates clockwise
 *     (down and back). The lower arch drops ~3.5 mm anteriorly, the overbite is lost into an
 *     anterior open bite, lower anterior face height increases, and the Class II worsens.
 *  4. The correction is sequencing, not force: keep the second molars off the leveling wire,
 *     finish the arch six-to-six, and bond/engage the second molars only when the wire can sit
 *     passively. The tubes stay on; the wire simply ends at the first molar.
 *
 * Wire sequence: 0.014" NiTi → 0.016" NiTi → (6-to-6) 0.016" NiTi → 0.019x0.025" SS passive.
 */

import type { Scenario } from '../ortho/core/scenarioTypes.ts';

/** Upper arch order from first molar to first molar — the 6-to-6 leveling segment. */
const UPPER_6_TO_6 = ['16', '15', '14', '13', '12', '11', '21', '22', '23', '24', '25', '26'];
const LOWER_6_TO_6 = ['46', '45', '44', '43', '42', '41', '31', '32', '33', '34', '35', '36'];

export default {
  meta: {
    id: 'second-molar-tube-extrusion-trap',
    title: 'Second-Molar Tubes — The Posterior Wedge Trap',
    subtitle: 'Infraoccluded 7s · Continuous Leveling Wire · 2 mm Extrusion · Clockwise Autorotation',
    classification: 'Angle Class II Division 1 — Hyperdivergent, Infraoccluded Second Molars',
    category: 'Vertical Control & Iatrogenic Mechanics',
    defaultCamera: 'threeQuarterRight',
    summary:
      'A hyperdivergent Class II division 1 case in which the upper second molars present infraoccluded, mesially tipped and buccally flared with low palatal cusps. Bonding tubes on them and running the continuous leveling wire to the distal terminus converts the leveling step into an extrusive force: the second molars extrude about two millimetres and buccal crown tipping drops the palatal cusps into premature contact. Because the second molars sit close to the TMJ hinge axis, that contact acts as a posterior wedge and fulcrums the occlusion open — the mandible autorotates clockwise, the overbite is lost to an anterior open bite, lower anterior face height increases and the Class II worsens. The correction is to keep the second molars off the leveling wire until the arch is leveled, then engage them passively.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // Upper second molars: unbonded, infraoccluded, mesially tipped and buccally flared.
      // Their palatal cusps already hang toward the occlusal plane (buccal crown torque).
      '17': { bracket: false, intrusion: 0.6, tip: 8, torque: 12, rotation: -3 },
      '27': { bracket: false, intrusion: 0.6, tip: 8, torque: 12, rotation: -3 },

      // Lower second molars are unbonded too; they sit at the plane but share the mesial tip
      '37': { bracket: false, tip: 6, torque: 2, rotation: -2 },
      '47': { bracket: false, tip: 6, torque: 2, rotation: -2 },

      // Mild Class II division 1: flared upper incisors, half-cusp Class II base
      '11': { buccal: 1.2, torque: 7, tip: -2 },
      '21': { buccal: 1.2, torque: 7, tip: -2 },
      '12': { buccal: 0.8, torque: 5 },
      '22': { buccal: 0.8, torque: 5 }
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: -3.0, vertical: 0, transverse: 0 }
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
      name: 'Presenting — the Infraoccluded Second Molars',
      timeframe: 'Month 0',
      duration: 2.4,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'A hyperdivergent Class II division 1 case on light 0.014" NiTi. The upper second molars are still unbonded and sit 0.6 mm short of the plane, tipped 8° mesially and flared 12° buccally, so their palatal cusps already hang low. The first molars are in a half-cusp Class II. Nothing about this looks like a vertical problem — yet the teeth that will decide the vertical dimension are the two at the very back.',
      mechanicsNote:
        'Diagnosis only — 0.022" edgewise, 0.014" NiTi upper & lower; second molars unbonded; no auxiliaries.',
      teeth: {},
      auxiliaries: []
    },
    {
      id: 'bond-and-engage',
      name: 'The Tempting Move — Bond the 7s and Engage the Wire',
      timeframe: 'Month 1',
      duration: 4.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The tempting move: bond molar tubes on the second molars and replace the levelling wire with a continuous 0.016" NiTi that runs all the way from second molar to second molar. The arch now looks complete — but the wire has to step down into each second-molar tube.',
      mechanicsNote:
        '0.016" NiTi continuous 7-to-7 upper & lower · molar tubes bonded on 17/27/37/47 · no vertical auxiliary.',
      teeth: {
        '17': { bracket: true },
        '27': { bracket: true },
        '37': { bracket: true },
        '47': { bracket: true }
      },
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      auxiliaries: []
    },
    {
      id: 'extrusion',
      name: 'The Terminal Extrusive Vector',
      timeframe: 'Months 2–4',
      duration: 5.5,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The step to the malpositioned tube is stored in the wire, and its restoring force is vertical. Both upper second molars extrude about two millimetres while the buccal crown-tipping moment increases, dropping the palatal cusp below the occlusal plane. The force arrows at the distal terminus are almost pure extrusion — the arch is being levelled at the expense of the posterior vertical dimension.',
      mechanicsNote:
        '0.016" NiTi continuous · upper second molars extrude ~2 mm · buccal crown torque increases from 12° to 17° · palatal cusp drops toward/through the plane.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        '17': { bracket: true, extrusion: 2.2, intrusion: 0, tip: 4, torque: 17, rotation: -1 },
        '27': { bracket: true, extrusion: 2.2, intrusion: 0, tip: 4, torque: 17, rotation: -1 },
        '37': { bracket: true },
        '47': { bracket: true }
      },
      auxiliaries: [],
      forceVectors: [
        { origin: { tooth: '17', site: 'slot' }, direction: 'extrusion', grams: 60, showCR: true, color: '#f59e0b' },
        { origin: { tooth: '27', site: 'slot' }, direction: 'extrusion', grams: 60, showCR: true, color: '#f59e0b' }
      ]
    },
    {
      id: 'wedge-autorotation',
      name: 'The Posterior Wedge — Clockwise Autorotation',
      timeframe: 'Months 4–8',
      duration: 6.0,
      easing: 'easeInOutCubic',
      cameraHint: 'frontal',
      description:
        'The extruded second molar is the first tooth to contact the lower arch, and it sits closest to the TMJ hinge axis. That premature contact is a posterior wedge: the mandible cannot seat, so it autorotates clockwise — down and back. The lower arch drops about three and a half millimetres at the incisors while the second molars stay in contact, the overbite is lost to an anterior open bite, lower anterior face height increases, the chin drops and retrudes, and the Class II base worsens. By the end of the stage the overbite has gone from a normal overlap to an edge-to-edge open bite.',
      mechanicsNote:
        'Wedge contact at 17/27 · mandibular autorotation (clockwise) · lower arch vertical −3.6 mm, sagittal −1.6 mm · overbite lost to an anterior open bite · overjet increases · lower anterior face height increases.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true }
      },
      teeth: {
        // Second molars stay in contact with the wedge: they drop the least of the lower arch.
        '17': { bracket: true, extrusion: 2.2, intrusion: 0, tip: 3, torque: 17, rotation: -1 },
        '27': { bracket: true, extrusion: 2.2, intrusion: 0, tip: 3, torque: 17, rotation: -1 },
        '47': { bracket: true, extrusion: 1.4 },
        '37': { bracket: true, extrusion: 1.4 },
        '46': { extrusion: 0.9 },
        '36': { extrusion: 0.9 },
        '45': { extrusion: 0.6 },
        '35': { extrusion: 0.6 },
        '44': { extrusion: 0.4 },
        '34': { extrusion: 0.4 },
        '43': { extrusion: 0.2 },
        '33': { extrusion: 0.2 },
        '42': { extrusion: 0.1 },
        '32': { extrusion: 0.1 },
        '41': { extrusion: 0.1 },
        '31': { extrusion: 0.1 }
      },
      archShifts: {
        lower: { vertical: -3.6, sagittal: -4.6 }
      },
      auxiliaries: []
    },
    {
      id: 'correction',
      name: 'The Correction — Take the 7s Off the Leveling Wire',
      timeframe: 'Month 9',
      duration: 5.0,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The correction is sequencing, not a bigger force. Keep the molar tubes where they are, but take the second molars off the continuous leveling wire: the wire now ends at the first molar. The extrusive vector disappears, the second molars settle back apically toward their infraoccluded position, and without the premature contact the mandible is free to autorotate back up and forward. The overbite returns and the posterior vertical dimension recovers.',
      mechanicsNote:
        '0.016" NiTi cut back to the 6-to-6 segment (second-molar tubes remain bonded but unengaged) · vertical and sagittal arch offsets return to zero · anterior open bite closes.',
      wires: {
        upper: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true, teeth: UPPER_6_TO_6 },
        lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true, teeth: LOWER_6_TO_6 }
      },
      teeth: {
        '17': { bracket: true, extrusion: 0, intrusion: 0.6, tip: 8, torque: 12, rotation: -3 },
        '27': { bracket: true, extrusion: 0, intrusion: 0.6, tip: 8, torque: 12, rotation: -3 },
        '47': { bracket: true, extrusion: 0 },
        '37': { bracket: true, extrusion: 0 },
        '46': { extrusion: 0 },
        '36': { extrusion: 0 },
        '45': { extrusion: 0 },
        '35': { extrusion: 0 },
        '44': { extrusion: 0 },
        '34': { extrusion: 0 },
        '43': { extrusion: 0 },
        '33': { extrusion: 0 },
        '42': { extrusion: 0 },
        '32': { extrusion: 0 },
        '41': { extrusion: 0 },
        '31': { extrusion: 0 }
      },
      archShifts: {
        lower: { vertical: 0, sagittal: -3.0 }
      },
      auxiliaries: []
    },
    {
      id: 'final',
      name: 'Final Occlusion — the 7s Bonded Passively',
      timeframe: 'Months 14–18',
      duration: 4.0,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      resetToIdeal: true,
      description:
        'With the arch leveled and the Class II corrected, the second molars are bonded into a passive 0.019x0.025" stainless wire — no step, no terminal extrusive vector. The posterior vertical dimension is intact: the overbite is normal, the overjet is normal, and the second molars sit in the arch instead of propping the occlusion open.',
      mechanicsNote:
        '0.019x0.025" SS passive upper & lower · second molars bonded late into a leveled arch · no vertical auxiliaries · ideal overbite/overjet.',
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      teeth: {
        '17': { bracket: true },
        '27': { bracket: true },
        '37': { bracket: true },
        '47': { bracket: true }
      },
      auxiliaries: []
    }
  ]
} satisfies Scenario;
