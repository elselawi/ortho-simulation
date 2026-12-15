import type { Scenario } from '../ortho/core/scenarioTypes.ts';

/**
 * Teaching comparisons for the terminal-anneal cinch technique on superelastic NiTi.
 *
 * The viewer prescribes tooth poses and draws wire geometry plus qualitative overlays.
 * It does not compute wire strain, crystal phase, bond shear stress, plier forces or
 * patient response. The detached anneal specimen and the fold graphic are schematic
 * drawing primitives (labeled on screen and in metadata), never an active appliance.
 */
export default {
  meta: {
    id: 'niti-flame-anneal-cinch',
    title: 'NiTi terminal anneal — easy cinch, protected molar bonds',
    subtitle: 'Independent teaching panels — schematic specimen and fold graphics, not computed material response',
    classification: 'Angle Class I teaching model, upper arch on .016-inch NiTi',
    category: 'Archwire material behavior & cinch technique',
    defaultCamera: 'threeQuarterRight',
    summary:
      'Six teaching panels compare the everyday flush wire end at the terminal molar tube, an intentionally wrong intra-oral cold cinch with its bond-shear consequence, and the bench technique: localized flame annealing of the terminal 3–4 mm so the softened tip folds behind the tube with minimal pressure while the active span stays superelastic. No strain, phase transformation or bond-stress values are computed.',
  },

  // Aligned upper arch on .016" superelastic NiTi — the everyday leveling situation
  // where the wire must be cinched behind the last molar tube.
  setup: {
    brackets: { slotSize: '0.022', placement: 'mid' },
    teeth: {},
    wires: { upper: { alloy: 'niti', size: '0.016"', profile: 'round' }, lower: false },
    auxiliaries: [],
  },

  stages: [
    // Index 0 — the everyday problem: the wire ends flush/proud at the second-molar tube.
    {
      id: 'flush-end',
      name: '0 · Flush wire end at the terminal tube',
      timeframe: 'Panel A — the everyday cinch problem',
      duration: 3,
      cameraHint: 'threeQuarterRight',
      teeth: {},
      wires: { upper: { alloy: 'niti', size: '0.016"', profile: 'round' }, lower: false },
      auxiliaries: [],
      forceVectors: [
        {
          id: 'slippage-tendency',
          origin: { tooth: '17', site: 'slot', offset: [-2.5, 0.2, 0.5] },
          direction: 'distal',
          grams: 60,
          length: 5,
          color: '#f59e0b',
          showCR: false,
        },
      ],
      description:
        'A .016-inch superelastic NiTi upper archwire ends just distal of the upper right second-molar tube. The amber arrow marks the everyday distal-slippage tendency that makes a cinch necessary; it is a qualitative marker, not a computed force.',
      mechanicsNote:
        'Teaching panels follow. Tooth poses are prescribed animation, wire geometry is drawn, and every arrow is a qualitative overlay. No wire strain, crystal phase, bond shear stress or patient response is computed.',
    },

    // Index 1 — THE TEMPTING MOVE: cinching the cold wire inside the mouth.
    {
      id: 'cold-cinch-trap',
      name: '1 · The tempting move — cold cinch inside the mouth',
      timeframe: 'Panel A — attempted intra-oral cold cinch',
      duration: 4,
      cameraHint: 'threeQuarterRight',
      teeth: {},
      auxiliaries: [],
      forceVectors: [
        {
          id: 'cold-pull-out',
          origin: { tooth: '17', site: 'slot' },
          direction: 'distal',
          grams: 240,
          length: 6.2,
          color: '#ff804d',
          showCR: false,
        },
        {
          id: 'cold-twist',
          origin: { tooth: '17', site: 'slot' },
          direction: [-0.55, -0.75, 0.35],
          grams: 190,
          length: 6.5,
          color: '#ef4444',
          showCR: false,
        },
      ],
      description:
        'The tempting move: gripping the cold wire behind the tube and folding it back intra-orally. The orange and red arrows qualitatively mark the pull-out and twist that the springback transmits toward the tube-bond interface; they are not computed bond loads.',
      mechanicsNote:
        'At room temperature superelastic NiTi resists permanent deformation, so the cinching effort is spent fighting springback and can load the molar attachment in shear or cause sharp discomfort. Arrow magnitudes are illustrative only.',
    },

    // Index 2 — the verdict panel: schematic bond failure; the attachment is lost.
    {
      id: 'bond-shears',
      name: '2 · The verdict — the bond shears, the tube is lost',
      timeframe: 'Panel A — schematic bond-failure consequence',
      duration: 4,
      cameraHint: 'threeQuarterRight',
      teeth: { '17': { bracket: false, missing: false } },
      wires: {
        upper: {
          alloy: 'niti',
          size: '0.016"',
          profile: 'round',
          teeth: ['16', '15', '14', '13', '12', '11', '21', '22', '23', '24', '25', '26'],
        },
        lower: false,
      },
      auxiliaries: [],
      forceVectors: [],
      description:
        'Schematic consequence panel: the upper right second-molar attachment is shown lost and the wire loses its posterior seat, now ending behind the first-molar tube. The tooth remains present; only the attachment is hidden.',
      mechanicsNote:
        'This is a schematic failure illustration, not a computed bond-strength event and not a treatment step. Heavy cold-cinch loads can debond the molar attachment; the engine computes no bond stress.',
    },

    // Index 3 — THE FIX, part 1: bench anneal shown on a detached schematic specimen.
    {
      id: 'anneal-tip',
      name: '3 · The fix — flame anneal the terminal tip at the bench',
      timeframe: 'Panel B — bench technique, detached schematic specimen',
      duration: 4,
      cameraHint: 'threeQuarterRight',
      teeth: { '17': { bracket: true, missing: false } },
      wires: { upper: { alloy: 'niti', size: '0.016"', profile: 'round' }, lower: false },
      auxiliaries: [
        // Detached specimen just outside the buccal crowns beside the premolar/molar
        // segment: long active arm (pewter NiTi tone) plus the terminal ~4 mm drawn in
        // the warmer TMA tone. Both arms are drawing primitives; their factory
        // helices/bulges are artifacts, not an appliance.
        {
          type: 'cantilever',
          id: 'specimen-active-span',
          from: { tooth: '15', site: 'slot', offset: [-6.5, 0.8, 7] },
          to: { tooth: '15', site: 'slot', offset: [0, 0.3, 7.2] },
          alloy: 'niti',
          bow: 0.35,
          wireRadius: 0.4,
        },
        {
          type: 'cantilever',
          id: 'specimen-annealed-tip',
          from: { tooth: '15', site: 'slot', offset: [0, 0.3, 7.2] },
          to: { tooth: '15', site: 'slot', offset: [-4, 0, 7.2] },
          alloy: 'tma',
          bow: 0.35,
          wireRadius: 0.4,
        },
      ],
      forceVectors: [
        // Red cue lying along the specimen tip: a schematic heat-zone marker,
        // explicitly NOT a force system.
        {
          id: 'heat-zone-marker',
          from: { tooth: '15', site: 'slot', offset: [-0.4, 0.2, 8.3] },
          to: { tooth: '15', site: 'slot', offset: [-3.8, 0, 8.3] },
          grams: 40,
          length: 4.5,
          color: '#dc2626',
          showCR: false,
        },
      ],
      description:
        'The fix happens at the bench, before insertion. A detached schematic specimen floats outside the buccal crowns: a long active arm plus the last few millimetres drawn in a warmer tone, with a red marker cueing the flame-annealed zone. The in-mouth wire and terminal tube are restored.',
      mechanicsNote:
        'The specimen and the red marker are drawing primitives, not an active appliance and not a computed heat map. Localized annealing softens only the terminal zone while the drawn active span stays superelastic; crystal phase is not simulated.',
    },

    // Index 4 — the payoff: the softened tip folded behind the tube (schematic fold graphic).
    {
      id: 'soft-fold-cinch',
      name: '4 · Payoff — the dead-soft tip folds behind the tube',
      timeframe: 'Panel B — schematic cinch result at the terminal tube',
      duration: 4,
      cameraHint: 'upperOcclusal',
      teeth: {},
      auxiliaries: [
        // Schematic fold behind the second-molar tube: outbound arm continues from the
        // rendered wire overhang, return arm lies back mesial-gingival of the tube.
        {
          type: 'cantilever',
          id: 'cinch-fold-outbound',
          from: { tooth: '17', site: 'slot', offset: [-1.2, -0.1, 0.45] },
          to: { tooth: '17', site: 'slot', offset: [-3.8, -1.0, 1.3] },
          alloy: 'tma',
          bow: 0.35,
          wireRadius: 0.4,
        },
        {
          type: 'cantilever',
          id: 'cinch-fold-return',
          from: { tooth: '17', site: 'slot', offset: [-3.8, -1.0, 1.3] },
          to: { tooth: '17', site: 'slot', offset: [-1.0, -2.9, 1.05] },
          alloy: 'tma',
          bow: 0.35,
          wireRadius: 0.4,
        },
      ],
      forceVectors: [
        {
          id: 'finger-light-fold',
          origin: { tooth: '17', site: 'slot', offset: [-3.8, -1.0, 1.3] },
          direction: [-0.3, -0.95, 0.1],
          grams: 25,
          length: 3.5,
          color: '#61d9ad',
          showCR: false,
        },
      ],
      description:
        'Back in the mouth: the annealed end folded back behind the terminal tube as a labeled schematic fold graphic, with a small green cue marking the finger-light fold pressure. The main wire and its engagement are unchanged.',
      mechanicsNote:
        'The fold graphic is schematic because the DSL cannot bend the rendered wire in place; it must not be read as a separate appliance or a computed plier force. The active span keeps its superelastic behavior; nothing is computed.',
    },

    // Index 5 — final hold: secured against slippage, bond spared the cold-cinch loads.
    {
      id: 'secured-final',
      name: '5 · Secured — wire held, molar bond protected',
      timeframe: 'Panel B — final hold',
      duration: 3,
      cameraHint: 'threeQuarterRight',
      teeth: {},
      auxiliaries: [],
      forceVectors: [],
      description:
        'Final hold: the wire is secured behind the terminal tube against distal slippage and soft-tissue irritation, with the molar bond spared the heavy cold-cinch loads of Panel A.',
      mechanicsNote:
        'Independent teaching panels conclude; poses are prescribed and overlays qualitative. Annealing depth, flame exposure and cinch technique remain clinical decisions made at the chair and the bench.',
    },
  ],
} satisfies Scenario;
