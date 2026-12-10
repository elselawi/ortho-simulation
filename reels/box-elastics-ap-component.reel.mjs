/**
 * Box Elastics with an A-P Component — Offset the Hooks · Instagram Reel (9:16, ~91 s)
 *
 * Story logic: the trick is geometric. A four-point box with the upper hooks one tooth
 * mesial to the lower hooks has oblique vertical legs. The reel first shows the vertical
 * miss, then the offset box, then holds one fixed close-up while the force vectors are
 * switched on and decomposed into the primary extrusive and secondary sagittal components.
 * The same framing then carries the morph, so the bite closure and the distal movement are
 * read as one event.
 *
 *   shot 1  the problem: right posterior open bite + mild Class II   3/4 right quadrant
 *   shot 2  the vertical miss, in whole-arch context                 frontal arch
 *   shot 3  hinge: offset the upper pair one tooth                   3/4 right, green signpost
 *   shot 4  the four hooks and the box                              3/4 right box close-up
 *   shot 5  the oblique legs, force vectors on                      same close-up
 *   shot 6  the decomposition: 94 g extrusion + 62 g sagittal        same close-up
 *   shot 7  morph: seat the segment + Class II correction           same close-up, frozen
 *   shot 8  result: posterior bite seated, canine nearer Class I    same close-up
 *   shot 9  ideal finish + the mirrored Class III offset         frontal arch, slow orbit
 *
 * Verdict grammar: the standard vertical box is not a mistake, so there is no red badge.
 * The single green badge marks the correct move — the offset — and the narration carries the
 * clinical judgement. The force numbers are measured from the rendered bracket-hook geometry:
 * a 113 g (4.0 oz) band at 33.8° from vertical decomposes to 93.9 g vertical and 62.0 g
 * sagittal on the 14 → 45 leg; the mirrored standard leg (14 → 44) sits at 10.8°.
 *
 * Morph camera: orbit and zoom are frozen so the bite closure and the distal shift are not
 * confounded by camera motion. The framing is solved on shot 6's pose, which is the start of
 * the same stage, so shot 7 opens on the exact same framing.
 */
export default {
  scenario: 'box-elastics-ap-component',
  title: 'Box Elastics with an A-P Component — Offset the Hooks, Correct Two Planes',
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
      label: 'Hook — right posterior open bite with a mild Class II on the same side',
      stage: 0,
      at: 2.9,
      duration: 8.4,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        zoom: [0.96, 0.98]
      },
      lines: [
        {
          at: 0.4,
          text: 'This right posterior open bite also carries a mild Class Two on the same side.'
        }
      ]
    },
    {
      id: 'diagnosis',
      label: 'Diagnosis — the premolar segment misses vertically by more than 2 mm',
      stage: 0,
      at: 2.9,
      duration: 8.2,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.93,
        centerY: 0.46,
        zoom: [1.02, 1.0]
      },
      lines: [
        {
          at: 0.4,
          text: 'The upper first premolar and the lower premolars miss vertically by more than two millimetres.'
        }
      ]
    },
    {
      id: 'hinge',
      label: 'Hinge — offset the upper pair one tooth mesially',
      stage: 2,
      at: 0.1,
      duration: 7.8,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [-1.5, 0],
        zoom: [0.9, 0.9]
      },
      tag: { text: 'OFFSET ONE TOOTH', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'Here is the trick: shift the upper pair one tooth mesially.'
        }
      ]
    },
    {
      id: 'box',
      label:
        'Box — upper canine and first premolar to both lower premolars · four hooks (or Kobayashi ties) · 1/4 in, 4 oz',
      stage: 2,
      at: 0.1,
      duration: 12.4,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '44', '45'],
        margin: 0.88,
        centerY: 0.46,
        zoom: [0.9, 0.9]
      },
      lines: [
        {
          at: 0.4,
          text: 'The box links the upper canine and first premolar to the lower pair.'
        },
        { at: 6.2, text: 'Four hooks hold a quarter-inch band.' }
      ]
    },
    {
      id: 'direction',
      label: 'Line of pull — both legs lean about 33 degrees off vertical',
      stage: 2,
      at: 0.1,
      duration: 9.0,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '44', '45'],
        margin: 0.88,
        centerY: 0.46,
        zoom: [0.9, 0.9]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Each leg now leans about thirty-three degrees, so the pull is no longer vertical.'
        }
      ]
    },
    {
      id: 'split',
      label: 'Decomposition — 94 g extrusion + 62 g sagittal on each leg',
      stage: 2,
      at: 0.1,
      duration: 12.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '44', '45'],
        margin: 0.88,
        centerY: 0.46,
        zoom: [0.9, 0.9]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'A hundred and thirteen grams gives a primary and a secondary pull.'
        },
        {
          at: 6.4,
          text: 'Amber is ninety-four grams of extrusion; blue is sixty-two of sagittal pull.'
        }
      ]
    },
    {
      id: 'seat',
      label: 'Morph — the box seats the posterior segment and corrects the Class II',
      stage: 2,
      at: 0.1,
      duration: 14.0,
      motion: 'morph',
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '44', '45'],
        margin: 0.88,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [0.9, 0.9]
      },
      lines: [
        {
          at: 0.4,
          text: 'The same band seats the posterior segment and shifts the upper teeth distally.'
        },
        {
          at: 7.2,
          text: 'Two teeth per end move the segment bodily.'
        }
      ]
    },
    {
      id: 'result',
      label: 'Result — posterior bite seated, canine nearer Class One',
      stage: 2,
      at: 5.9,
      duration: 8.0,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '44', '45'],
        margin: 0.88,
        centerY: 0.46,
        orbit: [0, -1.5],
        zoom: [0.9, 0.93]
      },
      lines: [
        {
          at: 0.4,
          text: 'The posterior bite closes and the right canine nears Class One.'
        }
      ]
    },
    {
      id: 'finish',
      label: 'Finish — ideal Class I with an upper 3-to-3 retainer; the reverse offset would be Class III',
      stage: 4,
      at: 3.3,
      duration: 11.0,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.93,
        centerY: 0.46,
        orbit: [2, -1],
        zoom: [1.0, 1.02]
      },
      lines: [
        {
          at: 0.4,
          text: 'One box, two vectors: seating plus a Class Two correction.'
        },
        {
          at: 5.6,
          text: 'Reverse the offset and the same box pulls Class Three instead.'
        }
      ]
    }
  ]
};
