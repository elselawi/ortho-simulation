/**
 * Figure-Eight O-Ring — Tight Engagement to Finish Stubborn Rotations · Instagram Reel (9:16, ~96 s)
 *
 * Story logic: the teaching point is that a loose standard module leaves first-order slot play
 * open on a round wire, so the rotational couple leaks and a mild rotation stalls — and that
 * twisting the SAME O-ring 180° into a figure-eight doubles the seating tension, closes the
 * play, and finishes the rotation before the working wire arrives. The reel opens on the stalled
 * upper left lateral at the end of leveling (an occlusal fact — the rotation is the story),
 * establishes the light-wire/standard-module context from the ¾-left, walks the stall trap (half
 * the rotation, tie-wing still off the wire), then introduces the figure-eight twist on a ¾-left
 * close-up, shows the couple completing the derotation on a locked occlusal morph, and closes on
 * the working wire arriving into a fully seated bracket — no steel ligatures.
 *
 *   shot  1  hook: the stubborn residual                  upper occlusal left, wide
 *   shot  2  context: light round wire, standard modules  3/4 left arch, slow orbit
 *   shot  3  why it stalls: play the module cannot close  3/4 left close on the lateral
 *   shot  4  morph: two visits, half the rotation         upper occlusal left, forces, amber
 *   shot  5  verdict: stalled, tie-wing still off         upper occlusal left, red badge
 *   shot  6  hinge: the ring, twisted once                3/4 left close, green badge
 *   shot  7  mechanics: crossed strands press the wire    3/4 left close, forces
 *   shot  8  morph: couple acts, rotation completes       upper occlusal left, forces, locked
 *   shot  9  payoff: seated in one appointment            upper occlusal left
 *   shot 10  morph: working wire into a seated bracket    3/4 left close, forces, locked
 *   shot 11  result: the aligned arch, no steel ties      frontal arch, slow orbit
 *
 * Narration is one continuous argument; each line picks up the previous line's thread. The
 * mechanism is explained in one direction — loose module leaves play, twisted module closes it —
 * and the wire pressing against the slot floor is the visible hinge between them. Rotations live
 * on the occlusal preset (shots 1, 4, 5, 8, 9), the module hardware lives on the ¾-left close-ups
 * (shots 3, 6, 7, 10), and morphs are camera-locked — a moving camera would turn a small
 * derotation into parallax. The active-mechanics ¾ shots (3, 6, 7, 10) share one focus, margin
 * and framing family so the beats compare like-for-like.
 *
 * Verdict grammar: leaving the standard module on is framed as the tempting move (amber), judged
 * in red only after the stall morph has shown the half correction, and the green hinge lands with
 * the spoken "here is the fix" before the twist itself is described.
 */
export default {
  scenario: 'figure-eight-oring-engagement',
  title: 'Figure-Eight O-Ring — Tight Engagement to Finish Stubborn Rotations',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice-over (OpenRouter TTS). One pinned voice for every cue. */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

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
          text: 'A light round nickel-titanium wire runs under a standard elastic module on every bracket.'
        }
      ]
    },
    {
      id: 'why-stalls',
      label: 'Mechanism — play the loose module cannot close',
      stage: 0,
      at: 3.0,
      duration: 7.3,
      camera: {
        preset: 'threeQuarterLeft',
        fit: ['21', '22', '23'],
        margin: 0.9,
        centerY: 0.46,
        orbit: [2, -2],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'A round wire inside the slot leaves play, and a loose module cannot close it.'
        }
      ]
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
      label: 'Verdict — stalled, tie-wing still standing off the wire',
      stage: 1,
      at: 6.9,
      duration: 6.5,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperAnterior',
        margin: 0.9,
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
      id: 'hinge-twist',
      label: 'Hinge — the same ring, twisted once',
      stage: 2,
      at: 0.15,
      duration: 12.0,
      camera: {
        preset: 'threeQuarterLeft',
        fit: ['21', '22', '23'],
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 2],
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
        preset: 'threeQuarterLeft',
        fit: ['21', '22', '23'],
        margin: 0.9,
        centerY: 0.46,
        orbit: [2, -1],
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
      id: 'working-wire-morph',
      label: 'Progression — the working wire into a seated bracket',
      stage: 3,
      motion: 'morph',
      duration: 12.5,
      camera: {
        preset: 'threeQuarterLeft',
        fit: ['21', '22', '23'],
        margin: 0.9,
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
          text: 'It presses the undersized rectangle onto the slot floor, closing the torque play too.'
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
