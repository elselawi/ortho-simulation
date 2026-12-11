/**
 * Second-Molar Tubes — The Posterior Wedge Trap · Instagram Reel (9:16, ~93 s)
 *
 * Story logic: open on the case the viewer is actually treating — a hyperdivergent Class Two with
 * a large overjet — then follow one causal chain from the back of the arch to the front of the face:
 *
 *   the Class Two case  →  the malpositioned second molars  →  the tube + continuous wire
 *   →  the terminal extrusion  →  the posterior wedge / clockwise autorotation
 *   →  the anterior open bite and the worse Class Two  →  the correction
 *   →  the recovered bite  →  why bonding late leaves nothing to push the molar down.
 *
 * The explanation the reel owes the viewer is mechanical, not a slogan: a continuous wire only
 * extrudes a terminal tooth when it has to flex vertically to reach that tooth's tube. Cut the wire
 * out of the second molar (or bond the second molar after the arch is level) and there is no
 * vertical step left; the wire seats passively, so there is no extrusive force to wedge the bite
 * open. The last two shots say exactly that, and the upper-occlusal views show it.
 *
 * Morph cameras are frozen (`orbit: [0, 0]`, `zoom: [1, 1]`): when the second molar extrudes and
 * the mandible autorotates, the camera must not move or the viewer cannot tell movement from
 * parallax.
 */
export default {
  scenario: 'second-molar-tube-extrusion-trap',
  title: 'Second-Molar Tubes — The Posterior Wedge Trap',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice used by `npm run reel:narrate` (OpenRouter TTS, one fixed HeyGen voice). */
  tts: {
    provider: 'openrouter',
    model: 'heygen/heygen-voice-1-turbo:free',
    voice: 'hugh',
    format: 'pcm'
  },

  shots: [
    {
      id: 'case',
      label: 'Case — a hyperdivergent Class Two',
      stage: 0,
      at: 0,
      duration: 8.5,
      camera: {
        preset: 'overjet',
        fit: 'anterior',
        margin: 0.7,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'This is a hyperdivergent Class Two case: the upper incisors are flared, and the overjet is large.'
        }
      ]
    },
    {
      id: 'second-molars',
      label: 'Diagnosis — the second molars at the back',
      stage: 0,
      at: 0,
      duration: 9.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['15', '16', '17', '45', '46', '47'],
        margin: 0.85,
        centerY: 0.46,
        orbit: [-2, 2]
      },
      lines: [
        {
          at: 0.4,
          text: 'At the back, the second molars sit short of the plane, tipped mesially, flared buccally, with low palatal cusps.'
        }
      ]
    },
    {
      id: 'temptation',
      label: 'The tempting move — bond the tube, engage the wire',
      stage: 1,
      at: 0.3,
      duration: 8,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [2, -2],
        zoom: [1.02, 1.0]
      },
      tag: { text: 'THE TEMPTING MOVE', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: 'So the tempting move is to bond a tube and run the wire all the way back.'
        }
      ]
    },
    {
      id: 'extrusion',
      label: 'The trap — the wire flexes and pushes the molar down',
      stage: 2,
      motion: 'morph',
      duration: 9,
      camera: {
        preset: 'rightBuccal',
        fit: ['16', '17', '46', '47'],
        margin: 0.6,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'To reach a tooth that sits short, the wire has to flex, and that step pushes it occlusally.'
        }
      ]
    },
    {
      id: 'extrusion-verdict',
      label: 'Verdict — the wire levels by extruding the last tooth',
      stage: 2,
      at: 5.4,
      duration: 7.5,
      camera: {
        preset: 'rightBuccal',
        fit: ['16', '17', '46', '47'],
        margin: 0.6,
        centerY: 0.46,
        orbit: [-1, 1]
      },
      display: { forces: true },
      tag: { text: 'NOT THE WAY TO LEVEL', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'That is the trap: the arch levels by extruding the second molar.'
        }
      ]
    },
    {
      id: 'wedge',
      label: 'The posterior wedge — the mandible rotates clockwise',
      stage: 3,
      motion: 'morph',
      duration: 9.5,
      camera: {
        preset: 'rightBuccal',
        fit: ['16', '17', '46', '47'],
        margin: 0.6,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'Because it sits closest to the hinge, that premature cusp contact wedges the bite open and rotates the mandible clockwise.'
        }
      ]
    },
    {
      id: 'open-bite',
      label: 'Consequence — the overbite is gone',
      stage: 3,
      at: 5.9,
      duration: 7.5,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.8,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1.05, 1.0]
      },
      lines: [
        {
          at: 0.4,
          text: 'The overbite is gone, and the front teeth no longer meet.'
        }
      ]
    },
    {
      id: 'class-two',
      label: 'Consequence — the lower arch drops and retreats',
      stage: 3,
      at: 5.9,
      duration: 8,
      camera: {
        preset: 'overjet',
        fit: 'anterior',
        margin: 0.7,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'As the lower arch drops and retreats, the face grows longer and the Class Two worsens.'
        }
      ]
    },
    {
      id: 'correction',
      label: 'The correction — take the second molars off the wire',
      stage: 4,
      at: 0.1,
      duration: 9.5,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [-1, 1]
      },
      tag: { text: 'THE CORRECT WAY', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'Here is the correct way: take the second molars off the wire, so it has no step to flex against.'
        }
      ]
    },
    {
      id: 'recovery',
      label: 'Result — the bite closes again',
      stage: 4,
      motion: 'morph',
      duration: 8.5,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.8,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'With the wedge gone, the mandible rotates back up, and the overbite returns.'
        }
      ]
    },
    {
      id: 'final',
      label: 'Final — bonded late into a leveled arch',
      stage: 5,
      at: 3.9,
      duration: 9,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [2, -2],
        zoom: [1.04, 1.0]
      },
      lines: [
        {
          at: 0.4,
          text: 'Bonded after leveling, the molar meets a passive wire, so nothing is left to push it down.'
        }
      ]
    }
  ]
};
