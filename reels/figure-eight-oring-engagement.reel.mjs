/**
 * Figure-Eight O-Ring — Tight Engagement to Finish Stubborn Rotations · Instagram Reel (9:16)
 *
 * The wire geometry is part of the lesson, not a camera trick. Before ligation, the rotated
 * lateral is bypassed by a declared straight labial bridge between teeth 21 and 23. The larger
 * rectangular wire retains that unseated state during the standard-module stall. At figure-eight
 * entry, the same wire follows the still-rotated physical slot, so it bows into the bracket;
 * derotation then relaxes that bow. Occlusal and frontal companion shots show both states,
 * including the larger-wire transition and the final seated working arch.
 *
 * Shots 1–7 establish the problem and its straight-wire views; shots 8–12 introduce the
 * figure-eight and show the seated bow from frontal and occlusal views before the locked morph;
 * shots 13–14 finish on the larger working wire. Morph cameras are locked. The three visual-
 * only companion shots intentionally carry no narration so the supplied script stays intact.
 *
 * Verdict grammar: the standard module is amber during the stall, red after the incomplete
 * correction, and the figure-eight hinge is green before its technique is described.
 */
export default {
  scenario: 'figure-eight-oring-engagement',
  title: 'Figure-Eight O-Ring — Tight Engagement to Finish Stubborn Rotations',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice-over: one pinned Fish Audio voice for every cue. */
  tts: { provider: 'fish', model: 's3-pro-free', voice: 'd66f7b7c41464e968598bc2f7ba65987', format: 'mp3' },

  shots: [
    {
      id: 'hook-residual',
      label: 'Hook — the stubborn lateral at the end of leveling',
      stage: 0,
      at: 0.3,
      duration: 6.6,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperAnterior',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'Five months of leveling, and the upper left lateral still sits rotated.'
        }
      ]
    },
    {
      id: 'context-wire',
      label: 'Context — light round wire under standard modules',
      stage: 0,
      at: 0.3,
      duration: 7.8,
      camera: {
        preset: 'threeQuarterLeft',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-3, 2],
        zoom: [1.03, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'A light round nickel-titanium wire runs under standard modules, but stays straight across the rotated lateral.'
        }
      ]
    },
    {
      id: 'why-stalls',
      label: 'Mechanism — the straight wire bridges the unseated rotated bracket',
      stage: 0,
      at: 3.0,
      duration: 7.3,
      camera: {
        preset: 'upperOcclusal',
        fit: ['21', '22', '23'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'The wire stays straight across the rotated bracket instead of being forced into its slot.'
        }
      ]
    },
    {
      id: 'unseated-frontal',
      label: 'Visual companion — the same straight bridge from the frontal view',
      stage: 0,
      at: 3.0,
      duration: 3.5,
      camera: {
        preset: 'frontal',
        fit: 'upperAnterior',
        margin: 0.86,
        centerY: 0.46,
        orbit: [-8, 8],
        zoom: [1, 1]
      },
      lines: []
    },
    {
      id: 'stall-morph',
      label: 'Trial — two more visits on the standard module',
      stage: 1,
      motion: 'morph',
      duration: 12.2,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperAnterior',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      tag: { text: 'THE STANDARD MODULE', tone: 'warn' },
      lines: [
        {
          at: 0.5,
          text: 'Two more visits on the same loose module correct barely half the rotation.'
        },
        {
          at: 6.6,
          text: 'The couple that should turn the tooth keeps leaking through the slack.'
        }
      ]
    },
    {
      id: 'stall-verdict',
      label: 'Verdict — the larger wire is still straight and unseated',
      stage: 1,
      at: 6.9,
      duration: 6.5,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperAnterior',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      tag: { text: 'HALF THE CORRECTION', tone: 'wrong' },
      lines: [
        {
          at: 0.5,
          text: 'The rotation stalls, and the tie-wing is still standing off the wire.'
        }
      ]
    },
    {
      id: 'larger-wire-frontal',
      label: 'Visual companion — the larger wire remains unseated from the frontal view',
      stage: 1,
      at: 6.9,
      duration: 3.5,
      camera: {
        preset: 'frontal',
        fit: 'upperAnterior',
        margin: 0.86,
        centerY: 0.46,
        orbit: [-8, 8],
        zoom: [1, 1]
      },
      lines: []
    },
    {
      id: 'hinge-twist',
      label: 'Hinge — the same ring, twisted once',
      stage: 2,
      at: 0.15,
      duration: 12.0,
      camera: {
        preset: 'frontal',
        fit: ['21', '22', '23'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [-8, 8],
        zoom: [1, 1]
      },
      tag: { text: 'THE FIGURE-EIGHT TWIST', tone: 'right' },
      lines: [
        { at: 0.5, text: 'Here is the fix, and it lives in the ligature box.' },
        {
          at: 5.6,
          text: 'The same standard ring, twisted once into a figure-eight before it goes on.'
        }
      ]
    },
    {
      id: 'twist-mechanics',
      label: 'Mechanics — crossed strands press the wire down',
      stage: 2,
      at: 1.0,
      duration: 6.9,
      camera: {
        preset: 'upperOcclusal',
        fit: ['21', '22', '23'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.5,
          text: 'The crossed strands double the seating tension pressing the wire against the slot floor.'
        }
      ]
    },
    {
      id: 'fig8-morph',
      label: 'Trial — the couple acts, the rotation completes',
      stage: 2,
      motion: 'morph',
      duration: 13.1,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperAnterior',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.5,
          text: 'Wall contact at the mesial and distal walls rises, the play closes, and the couple acts.'
        },
        {
          at: 7.8,
          text: 'The tie-wing seats onto the wire, and the rotation completes.'
        }
      ]
    },
    {
      id: 'seated-payoff',
      label: 'Payoff — seated in one appointment',
      stage: 2,
      at: 8.9,
      duration: 5.3,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperAnterior',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        { at: 0.5, text: 'One appointment finished what eight weeks of waiting could not.' }
      ]
    },
    {
      id: 'seated-frontal',
      label: 'Visual companion — the seated wire after derotation from the frontal view',
      stage: 2,
      at: 8.9,
      duration: 3.5,
      camera: {
        preset: 'frontal',
        fit: 'upperAnterior',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: []
    },
    {
      id: 'working-wire-morph',
      label: 'Progression — the working wire into a seated bracket',
      stage: 3,
      motion: 'morph',
      duration: 12.8,
      camera: {
        preset: 'upperOcclusal',
        fit: ['21', '22', '23'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.5,
          text: 'When the heavier working wire arrives, the twist keeps earning its place.'
        },
        {
          at: 6.1,
          text: 'The figure-eight keeps the larger working wire seated in the slot, including its torque expression.'
        }
      ]
    },
    {
      id: 'closing',
      label: 'Result — the aligned arch, no steel ties',
      stage: 3,
      at: 7.9,
      duration: 6.5,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [2, -2],
        zoom: [0.99, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'No steel ligatures, no re-bonding — one module, twisted once, did the work.'
        }
      ]
    }
  ]
};
