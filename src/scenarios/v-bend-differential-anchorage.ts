/**
 * V-Bends for Differential Anchorage — Two-Tooth Biomechanics Demonstration.
 *
 * A lower first-premolar extraction case entering space closure on a heavy rectangular
 * stainless steel wire (0.019x0.025" SS, continuous 7-to-7). The teaching content is the
 * asymmetrical V-bend bent off-center within the interbracket span, paired with active
 * nickel-titanium space-closing springs and passive stainless steel laceback tie-backs.
 *
 * The two-act structure demonstrates the SAME hardware with ONLY the V-bend apex moved:
 *
 *  Act 1 — apex ~one-third of the interbracket span from the molar tube (V-bend loop seated
 *  between the first molar and the second premolar):
 *    · Molar:      HIGH distal crown-tipping (tip-back) moment + extrusive vertical vector.
 *    · Anterior:   smaller moment (labial-flaring sense) + intrusive vertical vector.
 *    · Net:        the tip-back moment neutralises the mesial closing-spring force, the molar
 *                  uprights in place and holds — POSTERIOR ANCHORAGE REINFORCED. The extraction
 *                  space therefore closes by anterior retraction, with the incisors intruding
 *                  and holding their inclination (the flaring moment cancels retraction tipping).
 *
 *  Act 2 — the identical wire, springs and tie-backs, with the V-bend apex repositioned close
 *  to the anterior brackets (the loop now sits over the extraction space, just distal to the
 *  canine):
 *    · Anterior:   the strong tip-back moment now lands on the anterior segment (lingual crown
 *                  uprighting) with a slight extrusive vector.
 *    · Molar:      its moment fades; the mesial closing force dominates (low moment-to-force
 *                  ratio) and the MOLARS PROTRACT forward, closing the space from behind.
 *
 * Force arrows: amber = closing-spring horizontal system (mesial on the molar, distal on the
 * anterior); cyan = V-bend vertical vectors and the anterior tip-back couple (crown lingual +
 * root labial).
 */

import type { Scenario } from '../ortho/core/scenarioTypes.ts';

export default {
  meta: {
    id: 'v-bend-differential-anchorage',
    title: 'V-Bends for Differential Anchorage',
    subtitle: 'Asymmetric V-bend · 0.019x0.025" SS · closing springs + SS tie-backs',
    classification: 'Angle Class I — lower first premolar extraction, anchorage-critical space closure',
    category: 'Biomechanics — V-Bends & Anchorage Control',
    defaultCamera: 'threeQuarterRight',
    summary:
      'Lower first premolars extracted and the molars drifting mesial into the space. A continuous 0.019x0.025" stainless steel wire carries an asymmetrical V-bend whose apex position inside the interbracket span sets the moment-to-force ratio: apex near the molar tube generates a high tip-back moment plus extrusion on the molar against a smaller intrusive/flaring response anteriorly (posterior anchorage reinforced, space closes by anterior retraction); apex near the anterior brackets inverts the system — strong anterior tip-back with slight extrusion while the molars protract under the dominant mesial closing force.'
  },

  setup: {
    brackets: {
      slotSize: '0.022',
      placement: 'mid'
    },

    teeth: {
      // First premolars extracted — the anchorage-critical space
      '34': { missing: true },
      '44': { missing: true },

      // Posterior segment drifting mesial into the extraction spaces (the problem)
      '35': { mesial: 1.0, tip: 3 },
      '45': { mesial: 1.0, tip: 3 },
      '36': { mesial: 1.4, tip: 4 },
      '46': { mesial: 1.4, tip: 4 },
      '37': { mesial: 1.2, tip: 3 },
      '47': { mesial: 1.2, tip: 3 },

      // Proclined lower incisors — the anterior segment to be retracted
      '31': { torque: 6 },
      '41': { torque: 6 },
      '32': { torque: 5 },
      '42': { torque: 5 }
    },

    archShifts: {
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: 0, vertical: 0, transverse: 0 }
    },

    wires: {
      upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
      lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
    },

    auxiliaries: []
  },

  stages: [
    {
      id: 'presentation',
      name: 'Extraction Spaces — the Anchorage Decision',
      timeframe: 'Month 6 · working wire engaged',
      duration: 2.5,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'Lower first premolars extracted on a fully engaged 0.019x0.025" stainless steel wire. The posterior segment has already drifted mesial into the spaces and the lower incisors are proclined: the anchorage decision — who closes this space — must be engineered into the wire itself.',
      mechanicsNote:
        'Continuous 0.019x0.025" SS upper and lower · no auxiliaries yet · molar drift 1.0-1.4 mm mesial.',
      teeth: {},
      auxiliaries: []
    },

    /* ------------------------------------------------------------------ */
    /* ACT 1 — V-bend apex near the molar tube: posterior anchorage       */
    /* ------------------------------------------------------------------ */
    {
      id: 'anchorage-set',
      name: 'V-bend Near the Molar — Anchorage Mechanics Placed',
      timeframe: 'Month 6 · anchorage configuration',
      duration: 2.6,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'An asymmetrical V-bend is bent into the continuous rectangular wire with its apex roughly one-third of the interbracket span from the molar tube (the small gable sits just mesial to the first-molar tube). Nickel-titanium space-closing springs run from the molar auxiliary tubes to the canine hooks, and passive stainless steel laceback tie-backs molar-to-canine stabilise the wire. Amber arrows: the mesial spring force on the molars and its distal reaction on the anterior segment. Cyan arrows: the V-bend extrusive vector on the molar and intrusive vector on the incisors.',
      mechanicsNote:
        'V-bend apex at ~1/3 of the span from the molar tube · closing springs 36/46 auxTube -> 33/43 hook · SS laceback tie-backs · high molar tip-back moment + extrusion vs smaller anterior flaring moment + intrusion.',
      teeth: {},
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: {
          alloy: 'ss',
          size: '0.019x0.025"',
          profile: 'rectangular',
          visible: true,
          loops: [
            { between: ['36', '35'], style: 'teardrop', height: 3.0, width: 2.4 },
            { between: ['46', '45'], style: 'teardrop', height: 3.0, width: 2.4 }
          ]
        }
      },
      auxiliaries: [
        {
          type: 'closingCoil',
          from: { tooth: '36', site: 'auxTube' },
          to: { tooth: '33', site: 'bracketHook' },
          alloy: 'niti',
          turns: 14
        },
        {
          type: 'closingCoil',
          from: { tooth: '46', site: 'auxTube' },
          to: { tooth: '43', site: 'bracketHook' },
          alloy: 'niti',
          turns: 14
        },
        { type: 'ligatureWire', style: 'laceback', anchors: [{ tooth: '36', site: 'bracketHook' }, '33'] },
        { type: 'ligatureWire', style: 'laceback', anchors: [{ tooth: '46', site: 'bracketHook' }, '43'] }
      ],
      forceVectors: [
        // Amber — the space-closing spring: mesial on the molar, distal on the anterior
        { origin: { tooth: '36', site: 'slot' }, direction: 'mesial', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '46', site: 'slot' }, direction: 'mesial', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '33', site: 'bracketHook' }, direction: 'distal', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '43', site: 'bracketHook' }, direction: 'distal', grams: 150, color: '#f59e0b' },
        // Cyan — V-bend verticals: extrusion on the molar, intrusion on the incisor
        { origin: { tooth: '46', site: 'cr' }, direction: 'extrusion', grams: 60, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '41', site: 'cr' }, direction: 'intrusion', grams: 60, showCR: true, color: '#22d3ee' }
      ]
    },
    {
      id: 'anchorage-effect',
      name: 'Anchorage Works — Space Closes by Anterior Retraction',
      timeframe: 'Months 7-9 · first closure phase',
      duration: 5.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The off-center bend loads the molar with a high distal crown-tipping (tip-back) moment and an extrusive vector, so the mesial spring force cannot protract it: the molar uprights in place and the posterior segment holds. The anterior segment receives only a smaller flaring-sense moment plus an intrusive vector, so it retracts into the space while intruding and keeping its inclination — the flaring moment cancels the retraction tipping. Posterior anchorage reinforced.',
      mechanicsNote:
        'Molar uprights (tip +4° -> -5°) with 0.9 mm extrusion and no net protraction · the whole anterior segment retracts 3.2 mm as a unit with contacts closed, 0.8-0.9 mm incisor intrusion and unchanged torque · space closes from the front.',
      teeth: {
        '36': { mesial: 0.3, tip: -5, extrusion: 0.9 },
        '46': { mesial: 0.3, tip: -5, extrusion: 0.9 },
        '37': { mesial: 0.5, tip: -3, extrusion: 0.5 },
        '47': { mesial: 0.5, tip: -3, extrusion: 0.5 },
        '35': { mesial: 1.0, tip: -1, extrusion: 0.4 },
        '45': { mesial: 1.0, tip: -1, extrusion: 0.4 },
        // Anterior segment retracts 3.2 mm as a rigid posterior translation:
        // lingual carries the backward component, distal keeps the arch-corner
        // canines on the arch line, so every contact and the midline stay closed.
        '33': { lingual: 2.4, distal: 2.0, tip: -1, intrusion: 0.3 },
        '43': { lingual: 2.4, distal: 2.0, tip: -1, intrusion: 0.3 },
        '32': { lingual: 3.1, distal: 0.8, intrusion: 0.8 },
        '42': { lingual: 3.1, distal: 0.8, intrusion: 0.8 },
        '31': { lingual: 3.2, intrusion: 0.9 },
        '41': { lingual: 3.2, intrusion: 0.9 }
      },
      forceVectors: [
        { origin: { tooth: '36', site: 'slot' }, direction: 'mesial', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '46', site: 'slot' }, direction: 'mesial', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '33', site: 'bracketHook' }, direction: 'distal', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '43', site: 'bracketHook' }, direction: 'distal', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '46', site: 'cr' }, direction: 'extrusion', grams: 60, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '41', site: 'cr' }, direction: 'intrusion', grams: 60, showCR: true, color: '#22d3ee' }
      ]
    },

    /* ------------------------------------------------------------------ */
    /* ACT 2 — the same wire, V-bend apex near the anterior brackets      */
    /* ------------------------------------------------------------------ */
    {
      id: 'protraction-set',
      name: 'Same Wire, Bend Flipped Toward the Anterior',
      timeframe: 'Alternative mechanics · protraction configuration',
      duration: 2.6,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'The scenario resets to the identical starting occlusion with the SAME wire alloy, closing springs and tie-backs — but the V-bend apex is now repositioned close to the anterior brackets (the gable sits over the extraction space, just distal to the canine). The moment-to-force ratio inverts: the anterior segment will now carry the strong tip-back moment, and the molar moment fades so the mesial spring force dominates. Cyan couple on the central incisor: crown lingual, root labial — the anterior tip-back moment.',
      mechanicsNote:
        'V-bend apex near the anterior end of the span (loop over the extraction space) · identical springs and tie-backs · strong anterior tip-back moment + slight extrusion vs faded molar moment + slight intrusion.',
      teeth: {
        '36': { mesial: 1.4, tip: 4, extrusion: 0 },
        '46': { mesial: 1.4, tip: 4, extrusion: 0 },
        '37': { mesial: 1.2, tip: 3, extrusion: 0 },
        '47': { mesial: 1.2, tip: 3, extrusion: 0 },
        '35': { mesial: 1.0, tip: 3, extrusion: 0 },
        '45': { mesial: 1.0, tip: 3, extrusion: 0 },
        '33': { lingual: 0, distal: 0, tip: 0, intrusion: 0 },
        '43': { lingual: 0, distal: 0, tip: 0, intrusion: 0 },
        '32': { lingual: 0, distal: 0, intrusion: 0 },
        '42': { lingual: 0, distal: 0, intrusion: 0 },
        '31': { lingual: 0, intrusion: 0 },
        '41': { lingual: 0, intrusion: 0 }
      },
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: {
          alloy: 'ss',
          size: '0.019x0.025"',
          profile: 'rectangular',
          visible: true,
          loops: [
            { between: ['33', '35'], style: 'teardrop', height: 3.0, width: 2.4 },
            { between: ['43', '45'], style: 'teardrop', height: 3.0, width: 2.4 }
          ]
        }
      },
      auxiliaries: [
        {
          type: 'closingCoil',
          from: { tooth: '36', site: 'auxTube' },
          to: { tooth: '33', site: 'bracketHook' },
          alloy: 'niti',
          turns: 14
        },
        {
          type: 'closingCoil',
          from: { tooth: '46', site: 'auxTube' },
          to: { tooth: '43', site: 'bracketHook' },
          alloy: 'niti',
          turns: 14
        },
        { type: 'ligatureWire', style: 'laceback', anchors: [{ tooth: '36', site: 'bracketHook' }, '33'] },
        { type: 'ligatureWire', style: 'laceback', anchors: [{ tooth: '46', site: 'bracketHook' }, '43'] }
      ],
      forceVectors: [
        // Amber — same closing-spring system
        { origin: { tooth: '36', site: 'slot' }, direction: 'mesial', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '46', site: 'slot' }, direction: 'mesial', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '33', site: 'bracketHook' }, direction: 'distal', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '43', site: 'bracketHook' }, direction: 'distal', grams: 150, color: '#f59e0b' },
        // Cyan — the inverted system: molar vertical is now intrusive...
        { origin: { tooth: '46', site: 'cr' }, direction: 'intrusion', grams: 60, showCR: true, color: '#22d3ee' },
        // ...and the anterior carries the tip-back couple (crown lingual, root labial)
        { origin: { tooth: '41', site: 'incisal' }, direction: 'lingual', grams: 90, color: '#22d3ee' },
        { origin: { tooth: '41', site: 'apex' }, direction: 'labial', grams: 90, color: '#22d3ee' }
      ]
    },
    {
      id: 'protraction-effect',
      name: 'Moment Inverted — Molars Protract into the Space',
      timeframe: 'Protraction phase · space closes from behind',
      duration: 5.2,
      easing: 'easeInOutCubic',
      cameraHint: 'threeQuarterRight',
      description:
        'With the apex near the anterior brackets, the strong tip-back moment lands on the anterior segment — the incisors upright lingually and erupt slightly instead of intruding and flaring. The molar moment fades to almost nothing, so the mesial closing-spring force dominates with a low moment-to-force ratio: the molars tip mesially, protract forward and the premolars ride ahead of them, closing the extraction space from behind while the anterior segment holds.',
      mechanicsNote:
        'Molar protracts to +4.0 mm mesial with mesial crown tipping (+6°) and 0.4 mm intrusion · premolars follow · incisors upright lingually (torque -> +2°) with 0.4-0.5 mm extrusion · canine holds.',
      teeth: {
        // The whole posterior segment protracts as a rigid unit (contacts closed)
        '36': { mesial: 4.0, tip: 6, intrusion: 0.4 },
        '46': { mesial: 4.0, tip: 6, intrusion: 0.4 },
        '37': { mesial: 4.0, tip: 5, intrusion: 0.3 },
        '47': { mesial: 4.0, tip: 5, intrusion: 0.3 },
        '35': { mesial: 4.0, tip: 4, intrusion: 0.2 },
        '45': { mesial: 4.0, tip: 4, intrusion: 0.2 },
        // Anterior segment holds while the molars come forward
        '33': { lingual: 0, distal: 0, tip: 0, intrusion: 0 },
        '43': { lingual: 0, distal: 0, tip: 0, intrusion: 0 },
        '32': { lingual: 0, distal: 0, torque: 2, extrusion: 0.4 },
        '42': { lingual: 0, distal: 0, torque: 2, extrusion: 0.4 },
        '31': { lingual: 0, torque: 2, extrusion: 0.5 },
        '41': { lingual: 0, torque: 2, extrusion: 0.5 }
      },
      forceVectors: [
        { origin: { tooth: '36', site: 'slot' }, direction: 'mesial', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '46', site: 'slot' }, direction: 'mesial', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '33', site: 'bracketHook' }, direction: 'distal', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '43', site: 'bracketHook' }, direction: 'distal', grams: 150, color: '#f59e0b' },
        { origin: { tooth: '46', site: 'cr' }, direction: 'intrusion', grams: 60, showCR: true, color: '#22d3ee' },
        { origin: { tooth: '41', site: 'incisal' }, direction: 'lingual', grams: 90, color: '#22d3ee' },
        { origin: { tooth: '41', site: 'apex' }, direction: 'labial', grams: 90, color: '#22d3ee' }
      ]
    },

    /* ------------------------------------------------------------------ */
    /* FINISH — settle on the anchorage plan                              */
    /* ------------------------------------------------------------------ */
    {
      id: 'finishing',
      name: 'Finish — Anchorage Plan Completed',
      timeframe: 'Months 10-14 · space closed',
      duration: 3.2,
      easing: 'easeOutCubic',
      cameraHint: 'frontal',
      description:
        'The anchorage configuration is carried to completion: the extraction spaces close entirely by anterior retraction, the incisors upright and intrude to a stable inclination, the canines take the first-premolar position, and the molars finish upright in a Class I relationship with the posterior anchorage intact. In practice you choose ONE configuration — apex near the molar to protect anchorage, apex near the anterior to protract — and let the two-tooth force system do the work.',
      mechanicsNote:
        '0.019x0.025" SS passive finishing wires · springs and tie-backs removed · molar Class I upright, the anterior segment retracted 7.0 mm as a unit (canine in the first-premolar position, contacts closed, midline intact) with uprighted incisor torque.',
      resetToIdeal: true,
      teeth: {
        '34': { missing: true },
        '44': { missing: true },
        // Full closure by anterior retraction: the segment translates posterior 7 mm
        // (lingual + distal mix per arch position, contacts and midline closed)
        '33': { lingual: 5.3, distal: 4.5 },
        '43': { lingual: 5.3, distal: 4.5 },
        '32': { lingual: 6.8, distal: 1.8, torque: 3, intrusion: 1.0 },
        '42': { lingual: 6.8, distal: 1.8, torque: 3, intrusion: 1.0 },
        '31': { lingual: 7.0, torque: 3, intrusion: 1.2 },
        '41': { lingual: 7.0, torque: 3, intrusion: 1.2 }
      },
      wires: {
        upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
        lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
      },
      auxiliaries: [],
      forceVectors: []
    }
  ]
} satisfies Scenario;
