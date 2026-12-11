/**
 * Kobayashi Ligature — One Hook, Three Uses · Instagram Reel (9:16, ~62 s)
 *
 * Story logic: this is a tool demo, not a case walkthrough. One mild Class II presentation, one
 * Kobayashi ligature tied onto the hookless upper right lateral, and then three uses shown in turn,
 * each anchored on that single spot-welded hook: a short Class Two elastic back to the lower molar
 * (with the Class Three flip spoken over the same picture), an anterior box elastic that closes the
 * lateral's open bite, and a diagonal midline elastic that walks the drifted midlines back together.
 *
 *   shot 1  the case: mild Class Two on working wires          3/4 right arch, wide
 *   shot 2  the findings: drifted midline, short lateral       frontal anterior, wide
 *   shot 3  hinge: the Kobayashi tie lands on the lateral      3/4 right close, green badge
 *   shot 4  use 1: short Class Two (Class Three flip)          3/4 right close, forces, locked
 *   shot 5  use 2: box elastic closes the open bite            frontal anterior close, locked
 *   shot 6  use 3: midline elastic                             frontal anterior close, forces, locked
 *   shot 7  hold: one tie, three vectors                       frontal arch, slow orbit
 *
 * Narration is one continuous argument: "a case on working wires" -> "the midline has drifted right,
 * and the lateral sits short" -> "and with no hook on the front teeth, the fix is a tie that carries
 * one" -> "from that hook ..." -> "the same tie then reaches down" -> "and hooked diagonally across"
 * -> "one tie, one hook". One pinned voice (hugh) for every cue.
 */
export default {
  scenario: 'kobayashi-ligature-hookless-anchors',
  title: 'Kobayashi Ligature — One Hook, Three Uses',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice-over (OpenRouter TTS). One pinned voice for every cue. */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'hook',
      label: 'Hook — a mild Class Two on working wires',
      stage: 0,
      at: 0.5,
      duration: 5.8,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-3, 2],
        zoom: [1.03, 1]
      },
      lines: [{ at: 0.5, text: 'A mild Class Two case, on rigid working wires.' }]
    },
    {
      id: 'problem',
      label: 'The findings — drifted midline, short lateral, no hooks',
      stage: 0,
      at: 0.5,
      duration: 7.7,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.8,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1.02]
      },
      lines: [
        {
          at: 0.5,
          text: 'The midline has drifted right, and the upper right lateral sits short of the bite.'
        }
      ]
    },
    {
      id: 'hinge',
      label: 'Hinge — the Kobayashi tie lands on the lateral',
      stage: 1,
      at: 0.15,
      duration: 9.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.85,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      tag: { text: 'THE KOBAYASHI TIE', tone: 'right' },
      lines: [
        {
          at: 0.5,
          text: 'With no hook on the front teeth, the fix is a tie that carries one: the Kobayashi ligature.'
        }
      ]
    },
    {
      id: 'classii',
      label: 'Use one — short Class Two, with the Class Three flip',
      stage: 2,
      motion: 'morph',
      duration: 12.6,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.85,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'From that hook, a short Class Two runs back to the lower molar.'
        },
        {
          at: 6.6,
          text: 'Flip the vector around, and the same tie serves a Class Three case.'
        }
      ]
    },
    {
      id: 'box',
      label: 'Use two — box elastic closes the open bite',
      stage: 3,
      motion: 'morph',
      duration: 8.2,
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
          at: 0.5,
          text: 'The same tie then reaches down: a box elastic wraps the lower teeth and closes the gap.'
        }
      ]
    },
    {
      id: 'midline',
      label: 'Use three — midline elastic walks the arches back',
      stage: 4,
      motion: 'morph',
      duration: 8.6,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.8,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.5,
          text: 'And hooked diagonally across, it walks the two midlines back toward each other.'
        }
      ]
    },
    {
      id: 'result',
      label: 'Hold — one tie, three vectors',
      stage: 5,
      at: 0.5,
      duration: 9.9,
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
          text: 'One tie, one hook: Class Two, box, and midline, all from the lateral.'
        },
        { at: 6.4, text: 'The Kobayashi ligature did all three.' }
      ]
    }
  ]
};
