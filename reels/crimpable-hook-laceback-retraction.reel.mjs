/**
 * Crimpable Hook + Laceback — Controlled Canine Retraction · Instagram Reel (9:16, ~97 s)
 *
 * Story logic: the teaching point is WHERE the distalizing force is applied. The reel first shows
 * the tempting bracket-level chain, then judges the distopalatal spin it produces, then introduces
 * the three-part sliding setup — crimpable hook on the base wire, passive steel laceback, same
 * chain re-routed to the hook — and locks one fixed ¾-right close-up while the canine retracts
 * bodily instead of rotating.
 *
 *   shot 1  the case: working wire, end-on canines      3/4 right arch, wide
 *   shot 2  the extraction spaces, occlusal             upper occlusal, wide
 *   shot 3  the tempting bracket-level chain + vector   3/4 right close, forces on, amber badge
 *   shot 4  morph: rotation + tip, not retraction       3/4 right close, forces on, camera locked
 *   shot 5  verdict: rotated crowns                     upper occlusal, red badge
 *   shot 6  hinge: hook + laceback + chain              3/4 right close, green badge
 *   shot 7  the laceback close-up                       upper occlusal right, skin-on
 *   shot 8  hook vs bracket line at the CR              3/4 right close, forces + root x-ray
 *   shot 9  morph: controlled bodily retraction         3/4 right close, forces + root x-ray, locked
 *   shot 10 result: upright, unrotated                   3/4 right close, forces + root x-ray
 *   shot 11 final: the three parts                       upper occlusal arch, slow orbit
 *
 * Narration is written as one continuous argument: each line picks up a thread from the previous
 * one (so / it / that pull / though tied passively / with the wing braced...) instead of naming
 * facts in isolation. The biomechanics shots (3, 4, 6, 8, 9, 10) all share the same ¾-right focus,
 * margin and frozen orbit/zoom, so the trap and the fix are a like-for-like comparison. The root
 * x-ray (`roots: true, gingiva: 40`) is a display-only cutaway used on shots 8–10 so the force
 * lines and root paths read; the hardware shots (6, 7) stay skin-on. The morphs are camera-locked —
 * a moving camera would turn a small rotation into parallax.
 *
 * Verdict grammar: the bracket-level chain is framed as the tempting shortcut (amber), judged in
 * red only after the trial morph has shown the spin, and the green hinge lands with the spoken
 * "here is the fix" before the two parts are walked through.
 */
export default {
  scenario: 'crimpable-hook-laceback-retraction',
  title: 'Crimpable Hook + Laceback — Controlled Canine Retraction',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice for `npm run reel:narrate` (OpenRouter TTS; the published mix used "nadine"). */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'nadine', format: 'pcm' },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the working wire is engaged',
      stage: 0,
      at: 0.5,
      duration: 7.3,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-3, 2],
        zoom: [1.03, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'Leveling is complete, and the rigid rectangular steel wire is engaged in every slot.'
        }
      ]
    },
    {
      id: 'diagnosis',
      label: 'Diagnosis — canines end-on, extraction spaces open',
      stage: 0,
      at: 0.5,
      duration: 7.3,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'Both upper first premolars are gone, so each canine sits a full cusp forward.'
        }
      ]
    },
    {
      id: 'trap-setup',
      label: 'The tempting shortcut — chain to the labial bracket',
      stage: 1,
      at: 0.1,
      duration: 8.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      tag: { text: 'THE TEMPTING SHORTCUT', tone: 'warn' },
      lines: [
        {
          at: 0.5,
          text: 'The tempting move is to run the chain straight from the molar hook to the bracket.'
        }
      ]
    },
    {
      id: 'trap-morph',
      label: 'Trial — the canine spins and tips instead of sliding',
      stage: 1,
      motion: 'morph',
      duration: 11.3,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'It sits at bracket height, buccal to the centre of resistance.'
        },
        {
          at: 5.4,
          text: 'So the canine spins disto-palatally and tips back instead of sliding.'
        }
      ]
    },
    {
      id: 'trap-verdict',
      label: 'Verdict — rotation, not retraction',
      stage: 2,
      at: 0.5,
      duration: 7.3,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      tag: { text: 'ROTATION NOT RETRACTION', tone: 'wrong' },
      lines: [
        {
          at: 0.5,
          text: 'That is rotation, not retraction: the crown moved while the root barely followed.'
        }
      ]
    },
    {
      id: 'hinge',
      label: 'Hinge — the sliding setup arrives',
      stage: 3,
      at: 0.1,
      duration: 7.3,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      tag: { text: 'THE LACEBACK SETUP', tone: 'right' },
      lines: [
        {
          at: 0.5,
          text: 'Here is the fix: a crimpable hook on the wire and a steel laceback.'
        }
      ]
    },
    {
      id: 'laceback-close',
      label: 'The laceback — passive steel, rigid stop on the distal wing',
      stage: 3,
      at: 0.5,
      duration: 11.4,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'A dead-soft steel laceback ties the molar hook to the canine bracket.'
        },
        {
          at: 5.9,
          text: 'Though tied passively, it braces the distal wing against any rotation.'
        }
      ]
    },
    {
      id: 'hook-cr',
      label: 'The hook drops the force line (root x-ray)',
      stage: 3,
      at: 0.5,
      duration: 11.75,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 40 },
      lines: [
        {
          at: 0.4,
          text: 'The crimpable hook carries the same chain gingival to the bracket.'
        },
        {
          at: 5.4,
          text: 'Closer to the centre of resistance, that pull tips the crown far less.'
        }
      ]
    },
    {
      id: 'fix-morph',
      label: 'Controlled retraction — bodily, root included (root x-ray)',
      stage: 4,
      motion: 'morph',
      duration: 11,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 40 },
      lines: [
        {
          at: 0.5,
          text: 'With the wing braced and the force line lowered, the same chain retracts the canine bodily.'
        }
      ]
    },
    {
      id: 'result',
      label: 'Result — upright, unrotated, root included (root x-ray)',
      stage: 5,
      at: 0.5,
      duration: 6.4,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 40 },
      lines: [
        {
          at: 0.4,
          text: 'Crown and root travel together, and the canine arrives upright and unrotated.'
        }
      ]
    },
    {
      id: 'final',
      label: 'Final — three simple parts on one base wire',
      stage: 5,
      at: 0.5,
      duration: 7.75,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [2, -2],
        zoom: [0.99, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'Hook, laceback and chain: three simple parts that turn a rotating pull into controlled retraction.'
        }
      ]
    }
  ]
};
