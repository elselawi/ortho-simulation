/**
 * Check-Rein (Check-Back) Elastics — Canine Seating & Midline Finishing · Instagram Reel (9:16, ~94 s)
 *
 * Story logic: the trick is a change in *geometry*, not in force. The reel first shows the
 * tempting single diagonal, then judges what it does to the canine, then adds the third
 * Kobayashi hook and holds one fixed ¾-right close-up while the vector overlay shows the two
 * horizontal pulls opposing and the two vertical pulls adding at the apex.
 *
 *   shot 1  the finishing problem                   frontal anterior, fixed
 *   shot 2  the canine: high, distal, cusp short   3/4 right close-up
 *   shot 3  the tempting single diagonal + vectors 3/4 right close-up, forces on
 *   shot 4  morph: the canine tips, not seats      3/4 right close-up, fixed
 *   shot 5  verdict: tipped, still short           3/4 right close-up, red badge
 *   shot 6  hinge: add the upper first premolar    3/4 right close-up, green badge
 *   shot 7  the V decomposed                       3/4 right close-up, forces on, fixed
 *   shot 8  morph: the cusp drops into the embrasure 3/4 right close-up, fixed
 *   shot 9  result: seated and upright             3/4 right close-up, fixed
 *   shot 10 midline: lower settles, upper stays    frontal anterior, fixed
 *   shot 11 final Class One finish                  frontal arch, slow orbit
 *
 * The ¾-right close-ups all use the same focus (`12`, `14`, `43`), margin and frozen orbit/zoom,
 * so the single diagonal, the V, the morph and the result are a like-for-like comparison. The
 * morphs are camera-locked; a moving camera would turn a 0.45 mm vertical seat into parallax.
 *
 * Verdict grammar: the single diagonal is not evil, so the amber badge frames it as the tempting
 * shortcut. The red badge judges its failure only after the trial morph has shown the tip. The
 * green hinge lands with the spoken "here is the check-rein" before the third hook is described.
 */
export default {
  scenario: 'check-rein-elastics-canine-finishing',
  title: 'Check-Rein Elastics — Seating the Canine, Finishing the Midline',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice used by `npm run reel:narrate` (Kokoro voice index; 16 = am_michael). */
  narration: { model: 'kokoro-82m-v1.0', voice: 16 },

  shots: [
    {
      id: 'hook',
      label: 'Hook — a finished Class One with the lower midline off',
      stage: 0,
      at: 3.1,
      duration: 7.5,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'This Class One finish still has a lower midline half a millimetre to the right.'
        }
      ]
    },
    {
      id: 'diagnosis',
      label: 'Diagnosis — the lower right canine is high and distal',
      stage: 0,
      at: 3.1,
      duration: 7.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['12', '14', '43'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [1.5, -1.5],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'The lower right canine sits distal and high, with its cusp short of the embrasure.'
        }
      ]
    },
    {
      id: 'single-diagonal',
      label: 'The tempting shortcut — one diagonal band',
      stage: 1,
      at: 0.1,
      duration: 8,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['12', '14', '43'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      tag: { text: 'THE SINGLE DIAGONAL', tone: 'warn' },
      lines: [
        {
          at: 0.5,
          text: 'A single band from the upper right lateral to the lower canine is the tempting shortcut.'
        }
      ]
    },
    {
      id: 'single-diagonal-trial',
      label: 'Trial — the canine tips instead of seating',
      stage: 1,
      motion: 'morph',
      duration: 8,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['12', '14', '43'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'It pulls the canine up and mesially, but the line crosses the crown and tips it.'
        }
      ]
    },
    {
      id: 'verdict',
      label: 'Verdict — tipped, and still short of the embrasure',
      stage: 1,
      at: 3.9,
      duration: 8,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['12', '14', '43'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      tag: { text: 'TIP, NOT A SEAT', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'The canine is tipped, and the cusp is still short of the embrasure.'
        }
      ]
    },
    {
      id: 'hinge',
      label: 'Hinge — add the upper right first premolar hook',
      stage: 2,
      at: 0.1,
      duration: 8.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['12', '14', '43'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      tag: { text: 'THE CHECK-REIN', tone: 'right' },
      lines: [
        {
          at: 0.5,
          text: 'Here is the check-rein: add a Kobayashi hook on the upper right first premolar.'
        }
      ]
    },
    {
      id: 'vectors',
      label: 'The V — horizontal pulls cancel, the apex keeps a vertical seat',
      stage: 2,
      at: 2.9,
      duration: 13.4,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['12', '14', '43'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'The anterior leg runs down and back; the posterior leg runs up and back.'
        },
        {
          at: 6.6,
          text: 'Their horizontals cancel on the wire; the apex gets eighty-four grams of vertical seat.'
        }
      ]
    },
    {
      id: 'seating',
      label: 'Seating — the cusp drops into the embrasure',
      stage: 3,
      motion: 'morph',
      duration: 10,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['12', '14', '43'],
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'The vertical seat carries the cusp into the embrasure, and the lower midline follows.'
        }
      ]
    },
    {
      id: 'seated',
      label: 'Result — seated, upright, no upper cant',
      stage: 3,
      at: 5.5,
      duration: 8,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['12', '14', '43'],
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'The seat is vertical, with a six-gram Class Two nudge, and the cusp is seated.'
        }
      ]
    },
    {
      id: 'midline',
      label: 'Midline — lower settles, upper stays',
      stage: 3,
      at: 5.5,
      duration: 8,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'The lower midline finishes within a tenth of a millimetre; the upper midline never moved.'
        }
      ]
    },
    {
      id: 'final',
      label: 'Final — Class One finish with passive wires and retainers',
      stage: 4,
      at: 3.3,
      duration: 7,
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
          text: 'A Class One finish: midlines together, canine seated, passive wires and retainers.'
        }
      ]
    }
  ]
};
