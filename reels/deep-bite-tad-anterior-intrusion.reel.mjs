/**
 * Deep Bite — TAD Anterior Intrusion · Instagram Reel (9:16, 90 s, silent)
 *
 * Story logic: a deep bite is a *vertical* problem, so the reel lives on the frontal and
 * sagittal views where the overbite and overjet are legible. The only buccal-ish shot is the
 * ¾ quadrant close-up that shows the mini-implants and chains — no full-buccal stage.
 *
 * Every narration line owns a time window; the renderer refuses nothing but warns when a line
 * needs more seconds than its window, so the pace always leaves room for the voice-over.
 */
export default {
  scenario: 'deep-bite-tad-anterior-intrusion',
  title: 'Deep Bite — TAD Anterior Intrusion',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Slightly transparent gingiva with visible roots throughout the reel (every shot inherits it). */
  display: { gingiva: 65, roots: true },

  /** Voice used by `npm run reel:narrate` (OpenRouter TTS; one pinned provider voice). */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the 4.3 mm overbite',
      stage: 0,
      duration: 8,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.92, centerY: 0.46, zoom: [1.06, 1.0] },
      lines: [
        {
          at: 0.5,
          text: 'A four-point-three millimetre deep bite — the upper incisors cover the lower teeth.'
        }
      ]
    },
    {
      id: 'overlap',
      label: 'Frontal close-up — the overlap',
      stage: 0,
      duration: 7,
      camera: { preset: 'frontal', fit: 'anterior', margin: 0.78, centerY: 0.46 },
      lines: [
        {
          at: 0.4,
          text: 'From the front, the overlap is the whole problem: the lower incisors almost disappear.'
        }
      ]
    },
    {
      id: 'protrusion',
      label: 'Overjet — protruded uppers',
      stage: 0,
      duration: 7,
      camera: { preset: 'overjet', fit: 'arch', margin: 0.92, centerY: 0.46 },
      lines: [
        {
          at: 0.4,
          text: 'In profile, the uppers sit one and a half millimetres forward, tipped ten degrees.'
        }
      ]
    },
    {
      id: 'curve-of-spee',
      label: 'Lower occlusal — Curve of Spee',
      stage: 0,
      duration: 6.5,
      camera: { preset: 'lowerOcclusal', fit: 'arch', margin: 0.92, centerY: 0.46 },
      lines: [
        {
          at: 0.4,
          text: 'The lower arch shows why: incisors over-erupted on a retruded curve of Spee.'
        }
      ]
    },
    {
      id: 'leveling',
      label: 'Leveling — the overbite does not change',
      stage: 1,
      motion: 'morph',
      duration: 9,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.92, centerY: 0.46 },
      lines: [
        { at: 0.5, text: 'Leveling straightens the teeth, but it does not intrude anything.' },
        { at: 5.8, text: 'The overbite barely changes.' }
      ]
    },
    {
      id: 'tad-plan',
      label: 'Plan — two interradicular mini-implants',
      stage: 2,
      duration: 8,
      camera: { preset: 'threeQuarterRight', fit: 'upperRight', margin: 0.85, centerY: 0.46 },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Two mini-implants go in between the lateral and canine roots, one on each side.'
        }
      ]
    },
    {
      id: 'tad-mechanics',
      label: 'Mechanics — chain from screw to wire',
      stage: 2,
      duration: 10,
      camera: { preset: 'threeQuarterRight', fit: 'upperRight', margin: 0.85, centerY: 0.46, orbit: [-4, 2] },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Each chain runs from the screw head to the wire at the central-lateral embrasure.'
        },
        { at: 6.6, text: 'Eighty grams, pulling up and back.' }
      ]
    },
    {
      id: 'intrusion',
      label: 'Intrusion + retraction — phase 1',
      stage: 2,
      motion: 'morph',
      duration: 10,
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.92, centerY: 0.46 },
      display: { forces: true },
      lines: [
        {
          at: 0.5,
          text: 'The segment intrudes as it retracts, and a six-to-six chain holds the arch together.'
        }
      ]
    },
    {
      id: 'phase-two',
      label: 'Phase 2 — torque control',
      stage: 3,
      motion: 'morph',
      duration: 9,
      camera: { preset: 'frontal', fit: 'anterior', margin: 0.78, centerY: 0.46 },
      lines: [
        {
          at: 0.5,
          text: 'Phase two: rectangular wire, and torque takes over as the incisors rise.'
        }
      ]
    },
    {
      id: 'finishing',
      label: 'Finishing — screws out',
      stage: 4,
      motion: 'morph',
      duration: 8,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.92, centerY: 0.46 },
      lines: [{ at: 0.4, text: 'The screws come out, and a passive wire lets the bite settle.' }]
    },
    {
      id: 'final',
      label: 'Final occlusion',
      stage: 4,
      duration: 7,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.92, centerY: 0.46, orbit: [3, -1] },
      lines: [
        { at: 0.6, text: 'Two point three millimetres of overbite, normal overjet, midlines on.' }
      ]
    }
  ]
};
