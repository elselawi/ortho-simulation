/**
 * Open-Coil Rotation Trap — Blocked-Out Upper Lateral · Instagram Reel (9:16, ~96 s)
 *
 * Story logic: the whole failure is **rotational**, so the argument is made on the occlusal view,
 * where a tooth spinning around its long axis is directly legible. But a reel that never leaves
 * the occlusal angle reads as one long shot, so the two beats where the narration *names hardware*
 * cut to a labial macro of the same two brackets:
 *
 *   shot 3 — "held by elastic rings"  → blue elastomeric O-rings, big in frame
 *   shot 6 — "steel ties lock"        → the same brackets with a steel O-tie and its pigtail
 *
 * Same framing for both, so the ligature swap reads as a like-for-like comparison.
 *
 * Verdict grammar: a wrong attempt is never *described* as if it were the technique. The narration
 * frames it ("the tempting move"), says the verdict out loud ("that is not how to open space"),
 * a red badge says it on screen, and a descending sting says it in the mix. The correction gets an
 * explicit signpost ("here is the correct way to solve this") plus a green badge and a rising
 * sting. The reel closes on what retention actually does — not on a false comparison.
 *
 * Morph cameras are frozen (`orbit: [0, 0]`, `zoom: [1, 1]`): when the central and the canine
 * spin, the camera must not move or the viewer cannot tell rotation from parallax.
 */
export default {
  scenario: 'open-coil-rotation-trap',
  title: 'Open-Coil Rotation Trap — Blocked-Out Upper Lateral',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice used by `npm run reel:narrate` (OpenRouter TTS; one pinned provider voice). */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the blocked-out lateral',
      stage: 0,
      at: 0,
      duration: 8.5,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        zoom: [1.05, 1.0]
      },
      lines: [
        {
          at: 0.5,
          text: 'The upper right lateral incisor is blocked out, with only four of the six millimetres it needs.'
        }
      ]
    },
    {
      id: 'space-loss',
      label: 'Diagnosis — where the space went',
      stage: 0,
      at: 0,
      duration: 7.5,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperAnterior',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-3, 1]
      },
      lines: [
        {
          at: 0.4,
          text: "The central incisor drifted into the midline, and the canine moved into the lateral's space."
        }
      ]
    },
    {
      id: 'coil-plan',
      label: 'First attempt — an open coil on elastic rings',
      stage: 1,
      at: 0,
      duration: 8.5,
      camera: {
        preset: 'frontal',
        fit: ['11', '12', '13'],
        margin: 0.82,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [0.95, 0.95]
      },
      tag: { text: 'THE TEMPTING MOVE', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: 'The tempting move is an open coil between the central and the canine, held by elastic rings.'
        }
      ]
    },
    {
      id: 'trap-morph',
      label: 'The trap — the coil spins its abutments',
      stage: 1,
      motion: 'morph',
      duration: 9,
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
        { at: 0.4, text: 'It opens less than a millimetre, and both teeth it touches begin to spin.' }
      ]
    },
    {
      id: 'trap-result',
      label: 'Verdict — not the way to open space',
      stage: 1,
      at: 5.1,
      duration: 8,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.45,
        orbit: [-2, 2]
      },
      display: { forces: true },
      tag: { text: 'NOT THE WAY TO DO IT', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'That is not how to open space: the coil turned the teeth instead of moving them.'
        }
      ]
    },
    {
      id: 'steel-ties',
      label: 'Second attempt — steel ties on the light wire',
      stage: 2,
      at: 3.7,
      duration: 7,
      camera: {
        preset: 'frontal',
        fit: ['11', '12', '13'],
        margin: 0.82,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [0.95, 0.95]
      },
      tag: { text: 'STILL NOT THE FIX', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'Steel ties lock the brackets, but the wire underneath still flexes.'
        }
      ]
    },
    {
      id: 'rigid-base',
      label: 'The correction — stainless wire, rigid ties on both teeth',
      stage: 3,
      at: 0,
      duration: 9,
      camera: {
        preset: 'frontal',
        fit: ['11', '12', '13'],
        margin: 0.82,
        centerY: 0.46,
        // The spin: the shot is a still, so the camera may orbit — a 36° sweep reveals the rigid
        // steel ties on both abutments from the side instead of head-on.
        orbit: [-18, 18],
        zoom: [0.95, 0.95]
      },
      tag: { text: 'THE CORRECT WAY', tone: 'right' },
      lines: [
        { at: 0.4, text: 'Here is the correct way to solve this.' },
        {
          at: 4.2,
          text: 'Stainless steel wire and rigid steel ties on both teeth.'
        }
      ]
    },
    {
      id: 'space-open',
      label: 'Result — the full space, parallel walls',
      stage: 3,
      motion: 'morph',
      duration: 8.5,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperAnterior',
        margin: 0.94,
        centerY: 0.45,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Now a controlled sixty grams slides the teeth apart: six point three five millimetres, parallel walls.'
        }
      ]
    },
    {
      id: 'bond-12',
      label: 'Bond & align the lateral',
      stage: 4,
      motion: 'morph',
      duration: 8.8,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperAnterior',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'With the coil out and the lateral bonded, a light wire brings it forward two and a half millimetres.'
        }
      ]
    },
    {
      id: 'root-torque',
      label: 'Finishing — Warren spring on the lateral',
      stage: 5,
      at: 3.9,
      duration: 6.8,
      camera: {
        preset: 'frontal',
        fit: ['11', '12', '13'],
        margin: 0.84,
        centerY: 0.45,
        orbit: [0, 0]
      },
      lines: [
        {
          at: 0.4,
          text: 'A Warren spring on the lateral torques the root palatally under a free crown.'
        }
      ]
    },
    {
      id: 'final',
      label: 'Final occlusion',
      stage: 6,
      at: 3.3,
      duration: 7,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [3, -1]
      },
      lines: [
        {
          at: 0.5,
          text: 'A Class One finish, with the lateral seated in a normal overjet and overbite.'
        }
      ]
    },
    {
      id: 'retainer',
      label: 'Retention — bonded canine to canine',
      stage: 6,
      at: 3.3,
      duration: 6.8,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperAnterior',
        margin: 0.92,
        centerY: 0.46,
        orbit: [2, -2]
      },
      lines: [
        {
          at: 0.4,
          text: 'A bonded retainer keeps the lateral in place while the bone and ligament remodel.'
        }
      ]
    }
  ]
};
