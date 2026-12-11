/**
 * Modified Class III Elastics — Short Span, Steep Vector · Instagram Reel (9:16, ~89 s)
 *
 * The mirror of `modified-class-ii-elastics`: the same shortened intermaxillary span with the
 * traction reversed. The story logic is identical, which is the clinical point — the vector is a
 * property of the span and the vertical drop, not of the direction of pull:
 *
 *   shot 1  presenting negative overjet + open bite    frontal anterior, fixed
 *   shot 3  conventional L3 → U6 band                 3/4 left close-up, no vectors
 *   shot 4  the same band with its force split        3/4 left close-up, vectors on
 *   shot 5  verdict: edge-to-edge, bite still open     frontal anterior (same box as shot 1)
 *   shot 6  hinge: shortened L3 → U4 band              3/4 left close-up, green signpost
 *   shot 7  geometry: the steep line in close-up       array fit on the two attachments + neighbours
 *   shot 8  morph: lower retraction + upper advance    frontal anterior, frozen camera
 *   shot 9  result: overjet reversed, bite closed      frontal anterior, no badge
 *   shot 10 final occlusion                            frontal arch, slow orbit
 *
 * The two close-ups share one camera (3/4 left, same fit, same margin) so the band visibly
 * shortens and steepens between the conventional and modified setups. The two frontal-anterior
 * shots share another, so the bite before and after is a like-for-like comparison.
 *
 * Verdict grammar: the conventional Class III elastic is a legitimate anteroposterior tool, so the
 * amber badge frames it as the tempting conventional move; the red badge judges what it fails to
 * do — close the bite — after the result has been shown. The green signpost arrives in the spoken
 * hinge line before the shortened setup is described. Morph cameras stay frozen.
 */
export default {
  scenario: 'modified-class-iii-elastics',
  title: 'Modified Class III Elastics — Short Span, Steep Vector, Bite Closure',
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
      label: 'Hook — the negative overjet and the open bite',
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
          text: 'This Class Three bite has two problems: the upper front teeth sit behind the lowers, and the bite is open.'
        }
      ]
    },
    {
      id: 'diagnosis',
      label: 'Diagnosis — the lower jaw and the trapped uppers',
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
          text: 'The lower jaw sits two and a half millimetres forward, and the upper incisors are trapped behind it.'
        }
      ]
    },
    {
      id: 'conventional-band',
      label: 'Conventional Class III elastic — the long span',
      stage: 2,
      at: 0.1,
      duration: 9,
      camera: {
        preset: 'threeQuarterLeft',
        fit: 'upperLeft',
        margin: 0.88,
        centerY: 0.46,
        zoom: [0.9, 0.9]
      },
      tag: { text: 'THE CONVENTIONAL MOVE', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: 'The conventional answer is a Class Three elastic from the lower canine to the upper first molar.'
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
        preset: 'threeQuarterLeft',
        fit: 'upperLeft',
        margin: 0.88,
        centerY: 0.46,
        zoom: [0.9, 0.9]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'That long span sets a shallow line of pull: only nineteen degrees above the occlusal plane.'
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
        { at: 0.4, text: 'The overjet improves to edge-to-edge, but the bite is still open.' },
        { at: 5.4, text: 'That is not bite closure.' }
      ]
    },
    {
      id: 'hinge',
      label: 'Correction — shorten the span',
      stage: 3,
      at: 0.2,
      duration: 9,
      camera: {
        preset: 'threeQuarterLeft',
        fit: 'upperLeft',
        margin: 0.88,
        centerY: 0.46,
        zoom: [0.9, 0.9]
      },
      display: { forces: true },
      tag: { text: 'SHORTEN THE SPAN', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'Here is the same force over a shorter span: lower canine to the upper first premolar.'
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
        preset: 'threeQuarterLeft',
        fit: ['23', '24', '33', '34', '35'],
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Halving the horizontal run turns the same vertical drop into a line of thirty-eight degrees.'
        }
      ]
    },
    {
      id: 'modified-morph',
      label: 'Modified Class III — the bite closes as the overjet reverses',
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
          text: 'The steep pull retracts and extrudes the lower segment, and advances and extrudes the upper segment.'
        }
      ]
    },
    {
      id: 'result',
      label: 'Result — negative overjet reversed, bite closed',
      stage: 3,
      at: 5.5,
      duration: 8.4,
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
          text: 'The negative overjet is reversed and the incisors overlap: same band, same force, steeper line.'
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
