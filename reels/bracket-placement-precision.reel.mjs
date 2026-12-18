/**
 * Bracket Placement Precision — Bond It Right, Keep the Wire Straight · Instagram Reel (9:16)
 *
 * Argument: a pre-adjusted bracket only expresses the prescription it was bonded to deliver.
 * The reel opens on the consequence (high lateral, tipped canine), then shows the three
 * placement checks and the adhesive check, exposes the rotation/tipping/torque they cause,
 * the bend tax, the radiographic check, and early bracket repositioning. The finish returns
 * to the corrected arch and the indirect bonding tray.
 *
 * Shot logic:
 *  - The first two seconds show the clinical problem on the upper right quadrant with the
 *    0.014" wire already seated. The thesis line lands while that image is still held.
 *  - The reference stage (no wires) is used to show the planned positions and to deliver the
 *    centering and angulation checks. Wires are hidden so brackets, not the archwire, are the
 *    subject.
 *  - The angulated canine and the composite-wedged lateral each get their own close-up. The
 *    amber pad wedge is deliberately small in 3D; the narration names the uneven pad rather
 *    than pretending the wedge is a scale model.
 *  - The light-wire consequences are shown in a frontal view (height/tip/rotation); the bend
 *    tax is shown on the independent 0.019x0.025" comparison, where the wire itself is visibly
 *    deflected through the original misplaced brackets.
 *  - The early check is an overjet/x-ray view. The fix is shown with the brackets corrected
 *    on the still-malpositioned teeth, then the ideal finish.
 *  - The final hold uses the corrected stage with a slow orbit; no wire gate or attachment is
 *    added to imply a bracket slot that the engine does not model.
 *
 * Language: the English narration is a translation of the user-supplied Arabic script. The
 * Arabic reel is `reels/variants/bracket-placement-precision.ar.reel.mjs`; the two
 * user-supplied SVGs (positioning gauge, indirect bonding tray) are overlaid after
 * narration/captions by `reels/assets/bracket-placement-precision/compose.mjs`.
 */
export default {
  scenario: 'bracket-placement-precision',
  title: 'Bracket Placement Precision — Bond It Right, Keep the Wire Straight',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** One pinned Fish voice for every cue. */
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },

  shots: [
    {
      id: 'hook',
      label: 'Hook — a misplaced bracket leaves a high lateral and a tipped canine',
      stage: 2,
      at: 5.1,
      duration: 19.1,
      motion: 'still',
      camera: {
        preset: 'upperOcclusal',
        fit: ['11', '12', '13', '14', '15'],
        margin: 0.88,
        centerY: 0.45,
        orbit: [-2, 2],
        zoom: [1, 1.03]
      },
      display: { forces: false, roots: false, gingiva: 100, theme: 'studio', wires: true, brackets: true },
      lines: [
        {
          at: 0.4,
          text: 'The first step in orthodontics is bracketing, or bonding — the most important step, because all our later work depends on it.'
        },
        {
          at: 10.1,
          text: 'The bracket expresses the force of its prescription, but the bigger, more important factor is our choice of bracket position.'
        }
      ]
    },
    {
      id: 'bond-protocol',
      label: 'Reference bond — centering and long-axis angulation',
      stage: 0,
      at: 2.9,
      duration: 12.6,
      motion: 'still',
      camera: {
        preset: 'upperOcclusal',
        fit: ['11', '12', '13', '14'],
        margin: 0.88,
        centerY: 0.45,
        orbit: [0, 0],
        zoom: [1, 1.06]
      },
      display: { forces: false, roots: false, gingiva: 100, theme: 'studio', wires: false, brackets: true },
      lines: [
        {
          at: 0.4,
          text: 'The technique is simple: center the bracket mesio-distally and apico-coronally.'
        },
        {
          at: 6.6,
          text: 'The bracket angulation should be parallel to the long axis of the crown.'
        }
      ]
    },
    {
      id: 'vertical-height',
      label: 'Positioning gauge — vertical height, especially anterior',
      stage: 0,
      at: 2.9,
      duration: 5.9,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'upperRight',
        margin: 0.9,
        centerY: 0.45,
        orbit: [-2, 2],
        zoom: [1.02, 1]
      },
      display: { forces: false, roots: false, gingiva: 100, theme: 'studio', wires: false, brackets: true },
      lines: [
        {
          at: 0.4,
          text: 'A positioning gauge can help us sometimes, especially on the anterior teeth.'
        }
      ]
    },
    {
      id: 'occlusal-mirror',
      label: 'Occlusal view — mesiodistal bracket position',
      stage: 0,
      at: 2.9,
      duration: 8.0,
      motion: 'still',
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.88,
        centerY: 0.45,
        orbit: [2, -2],
        zoom: [1.03, 1]
      },
      display: { forces: false, roots: false, gingiva: 100, theme: 'studio', wires: false, brackets: true },
      lines: [
        {
          at: 0.4,
          text: 'Remember to look at the brackets from the occlusal side to see their mesial and distal position.'
        }
      ]
    },
    {
      id: 'angulated-bracket',
      label: 'Facial view — apical-coronal position and long axis',
      stage: 1,
      at: 3.3,
      duration: 7.2,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'upperAnterior',
        margin: 0.88,
        centerY: 0.45,
        orbit: [-2, 2],
        zoom: [1.02, 1]
      },
      display: { forces: false, roots: false, gingiva: 100, theme: 'studio', wires: false, brackets: true },
      lines: [
        {
          at: 0.4,
          text: 'The facial view helps most with the apical and coronal position and the long axis.'
        }
      ]
    },
    {
      id: 'pad-seating',
      label: 'Adhesive — even pad and flush margins',
      stage: 1,
      at: 3.3,
      duration: 8.4,
      motion: 'still',
      camera: {
        preset: 'upperOcclusal',
        fit: ['12'],
        margin: 0.88,
        centerY: 0.45,
        orbit: [3, -3],
        zoom: [1, 1.05]
      },
      display: { forces: false, roots: false, gingiva: 100, theme: 'studio', wires: false, brackets: true },
      lines: [
        {
          at: 0.4,
          text: 'Check the adhesive inside the bracket: it must be even on every tooth and flush on every side.'
        }
      ]
    },
    {
      id: 'light-wire-expression',
      label: 'Light-wire consequence — rotation, tipping, and torque',
      stage: 2,
      at: 5.1,
      duration: 5.8,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'upperRight',
        margin: 0.9,
        centerY: 0.45,
        orbit: [-2, 2],
        zoom: [1.02, 1]
      },
      display: { forces: false, roots: false, gingiva: 100, theme: 'studio', wires: true, brackets: true },
      lines: [
        {
          at: 0.4,
          text: 'Any error can cause unplanned rotation, tipping, or torque.'
        }
      ]
    },
    {
      id: 'compensating-bends',
      label: 'The bend tax — bends in every later wire',
      stage: 5,
      at: 3.9,
      duration: 8.0,
      motion: 'still',
      camera: {
        preset: 'upperOcclusal',
        fit: ['11', '12', '13', '14', '15'],
        margin: 0.88,
        centerY: 0.45,
        orbit: [-2, 2],
        zoom: [1, 1.03]
      },
      display: { forces: false, roots: false, gingiva: 100, theme: 'studio', wires: true, brackets: true },
      tag: { text: 'BENT WIRE', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'We may then bend every later wire, adding chair time, and the bend is not always accurate.'
        }
      ]
    },
    {
      id: 'early-root-check',
      label: 'Radiographic check — confirm bracket position early',
      stage: 2,
      at: 5.1,
      duration: 5.9,
      motion: 'still',
      camera: {
        preset: 'overjet',
        fit: ['11', '12', '13', '14'],
        margin: 0.88,
        centerY: 0.45,
        orbit: [0, 0],
        zoom: [1, 1.03]
      },
      display: { forces: false, roots: true, gingiva: 18, theme: 'xray', wires: true, brackets: true },
      tag: { text: 'CHECK BRACKET POSITION', tone: 'warn' },
      lines: [
        { at: 0.4, text: 'Some doctors take an OPG radiograph to confirm the bracket position.' }
      ]
    },
    {
      id: 'reset',
      label: 'The fix — reposition the brackets early',
      stage: 3,
      at: 3.9,
      duration: 9.7,
      motion: 'still',
      camera: {
        preset: 'upperOcclusal',
        fit: ['11', '12', '13', '14', '15'],
        margin: 0.88,
        centerY: 0.45,
        orbit: [-2, 2],
        zoom: [1, 1.03]
      },
      display: { forces: false, roots: false, gingiva: 100, theme: 'studio', wires: true, brackets: true },
      tag: { text: 'RESET EARLY', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'If we discover an error, we must change the brackets as early as possible, before problems accumulate and cost more time.'
        }
      ]
    },
    {
      id: 'flat-finish',
      label: 'Finish — corrected brackets, flat wire, parallel roots',
      stage: 4,
      at: 4.1,
      duration: 9.3,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.45,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: false, roots: true, gingiva: 18, theme: 'xray', wires: true, brackets: true },
      lines: [
        {
          at: 0.4,
          text: 'Discovering the error mid-treatment is not a problem: change the brackets and return to a smaller wire instead of bending.'
        }
      ]
    },
    {
      id: 'final',
      label: 'Final hold — indirect bonding tray and the bracket-positioning principle',
      stage: 4,
      at: 4.1,
      duration: 15.7,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.45,
        orbit: [-2, 2],
        zoom: [1, 1.03]
      },
      display: { forces: false, roots: false, gingiva: 100, theme: 'studio', wires: true, brackets: true },
      lines: [
        {
          at: 0.4,
          text: 'That is why some doctors use a digital bonding tray or an indirect bonding tray.'
        },
        {
          at: 7.2,
          text: 'Keep in mind: we cannot achieve the best finishing and proper root parallelism if the bracket position is wrong.'
        }
      ]
    }
  ]
};
