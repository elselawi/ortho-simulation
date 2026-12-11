/**
 * Modified Class II Elastics — Short Span, Steep Vector · Instagram Reel (9:16, ~89 s)
 *
 * Story logic: the trick is a change in *geometry*, not in force. The reel makes that change
 * visible by holding one camera for the two elastic setups (same 3/4 right, same fit, same
 * margin), so the band visibly shrinks and steepens between the conventional and modified shots.
 * The two frontal-anterior framings are likewise identical, so the open bite before and after is
 * a like-for-like comparison.
 *
 *   shot 1  presenting overjet + open bite          frontal anterior, fixed
 *   shot 3  conventional U3 → L6 band              3/4 right close-up, no vectors
 *   shot 4  the same band with its force split     3/4 right close-up, vectors on
 *   shot 5  verdict: overjet better, bite still open   frontal anterior (the same box as shot 1)
 *   shot 6  hinge: shortened U3 → L4 band          3/4 right close-up, green signpost
 *   shot 7  geometry: the steep line in close-up   array fit on the two attachments + neighbours
 *   shot 8  morph: retraction + extrusion           frontal anterior, frozen camera
 *   shot 9  result: overjet corrected, bite closed  frontal anterior, no badge
 *   shot 10 final occlusion                        frontal arch, slow orbit
 *
 * Verdict grammar: the conventional elastic is not "wrong" as an anteroposterior tool, so the
 * amber badge frames it as the tempting conventional move; the red badge judges what it fails to
 * do — close the bite — after the result has been shown. The correction gets a green signpost in
 * the spoken hinge line *before* the shortened setup is described.
 *
 * Morph cameras are frozen (`orbit: [0, 0]`, `zoom: [1, 1]`): when the incisors retract and the
 * bite closes, a moving camera would turn the vertical change into parallax.
 */
export default {
  scenario: 'modified-class-ii-elastics',
  title: 'Modified Class II Elastics — Short Span, Steep Vector, Bite Closure',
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
      label: 'Hook — the overjet and the open bite',
      stage: 0,
      at: 2.9,
      duration: 9.3,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.9,
        centerY: 0.46,
        zoom: [1.02, 1.0]
      },
      lines: [
        {
          at: 0.5,
          text: 'This Class Two bite has two problems at once: a large overjet and an open bite.'
        }
      ]
    },
    {
      id: 'diagnosis',
      label: 'Diagnosis — the lower jaw and the missing overlap',
      stage: 0,
      at: 2.9,
      duration: 8.6,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.94,
        centerY: 0.46,
        orbit: [-2, 2]
      },
      lines: [
        {
          at: 0.4,
          text: 'The lower arch sits two and a half millimetres back, and the incisors miss by two millimetres.'
        }
      ]
    },
    {
      id: 'conventional-band',
      label: 'Conventional Class II elastic — the long span',
      stage: 2,
      at: 0.1,
      duration: 9,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.88,
        centerY: 0.46,
        zoom: [0.9, 0.9]
      },
      tag: { text: 'THE CONVENTIONAL MOVE', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: 'The conventional answer is a Class Two elastic from the upper canine to the lower first molar.'
        }
      ]
    },
    {
      id: 'conventional-vector',
      label: 'Vector — a long span is almost horizontal',
      stage: 2,
      at: 5.1,
      duration: 9.3,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.88,
        centerY: 0.46,
        zoom: [0.9, 0.9]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'That long span sets a shallow line of pull: only twenty degrees above the occlusal plane.'
        }
      ]
    },
    {
      id: 'conventional-verdict',
      label: 'Verdict — the bite is still open',
      stage: 2,
      at: 5.1,
      duration: 8.8,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.9,
        centerY: 0.46
      },
      tag: { text: 'THE BITE STAYS OPEN', tone: 'wrong' },
      lines: [
        { at: 0.4, text: 'The overjet improves, but the bite is still open.' },
        { at: 4.9, text: 'That is not bite closure.' }
      ]
    },
    {
      id: 'hinge',
      label: 'Correction — shorten the span',
      stage: 3,
      at: 0.2,
      duration: 9,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.88,
        centerY: 0.46,
        zoom: [0.9, 0.9]
      },
      display: { forces: true },
      tag: { text: 'SHORTEN THE SPAN', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'Here is the same force over a shorter span: upper canine to the lower first premolar.'
        }
      ]
    },
    {
      id: 'geometry',
      label: 'Geometry — the steep line of pull',
      stage: 3,
      at: 0.2,
      duration: 9.3,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '43', '44', '45'],
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'The same vertical drop over less than half the run turns the pull to fifty-four degrees.'
        }
      ]
    },
    {
      id: 'modified-morph',
      label: 'Modified Class II — the bite closes as the overjet corrects',
      stage: 3,
      motion: 'morph',
      duration: 10,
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
          text: 'The steep pull retracts and extrudes the upper segment, and advances and extrudes the lower segment.'
        }
      ]
    },
    {
      id: 'result',
      label: 'Result — overjet corrected, bite closed',
      stage: 3,
      at: 5.5,
      duration: 8,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.9,
        centerY: 0.46,
        orbit: [2, -2]
      },
      lines: [
        {
          at: 0.4,
          text: 'The overjet is corrected and the incisors overlap: same band, same force, steeper line.'
        }
      ]
    },
    {
      id: 'final',
      label: 'Final occlusion',
      stage: 5,
      at: 3.3,
      duration: 7.4,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.94,
        centerY: 0.46,
        orbit: [2, -1]
      },
      lines: [
        {
          at: 0.5,
          text: 'A Class One finish with normal overjet and a positive overbite.'
        }
      ]
    }
  ]
};
