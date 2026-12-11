/**
 * Indirect Anchorage — Asymmetric Molar Protraction · Instagram Reel (9:16, ~110 s, 60 fps)
 *
 * Story arc mirrors the scenario: clean presentation → the direct trap (the failure happens
 * on screen) → verdict → editorial reset (never filmed; the correction starts from the clean
 * presenting state, it does not repair the damage) → hinge (mini-implant) → rigid bar →
 * chain route → mechanics → translation morph → midline stays centered → bodily protraction
 * → bone-borne finish.
 *
 * Camera grammar (deliberately mixed, one fact per preset):
 *   - lowerOcclusal  — occlusal facts: the edentulous site, the chain route, the tipping,
 *                      the bodily translation (morphs frozen).
 *   - frontal        — midline facts: the drift verdict and the restored midline, shot as a
 *                      separated-bite cutaway so the lower incisors are exposed.
 *   - threeQuarterRight + roots cutaway — hardware facts: the mini-implant, the rigid bar,
 *                      the reaction entering bone.
 *
 * The trap morph and both treatment morphs hold one fixed camera (orbit/zoom frozen) so the
 * movement reads without parallax. Every narration line owns its window at 2.4 words/s.
 */
export default {
  scenario: 'indirect-anchorage-asymmetric-molar-protraction',
  title: 'Indirect Anchorage — Asymmetric Molar Protraction',
  fps: 60,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice used by `npm run reel:narrate` — one pinned HeyGen voice for every cue. */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'gareth', format: 'pcm' },

  /** Voice used by the legacy Concat narrator (kept for reference; see tts above). */
  narration: { model: 'kokoro-82m-v1.0', voice: 16 },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the missing lower right first molar',
      stage: 0,
      at: 2.5,
      duration: 8,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['48', '47', '45', '44'],
        margin: 0.86,
        centerY: 0.56,
        zoom: [1.03, 1.0]
      },
      display: { wisdom: true },
      lines: [
        {
          at: 0.4,
          text: 'The lower right first molar is missing, and the second molar has tipped into the space.'
        }
      ]
    },
    {
      id: 'trap-setup',
      label: 'First attempt — the direct chain',
      stage: 1,
      at: 0.1,
      duration: 8,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['47', '45', '44', '43', '42', '41'],
        margin: 0.86,
        centerY: 0.6,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { wisdom: true, forces: true },
      tag: { text: 'THE TEMPTING MOVE', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: 'The tempting move is a direct chain from the second molar to the first premolar.'
        }
      ]
    },
    {
      id: 'trap-morph',
      label: 'The trap — the molar tips and the anteriors drift',
      stage: 1,
      motion: 'morph',
      duration: 9,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['47', '45', '44', '43', '42', '41'],
        margin: 0.86,
        centerY: 0.6,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { wisdom: true, forces: true },
      lines: [
        {
          at: 0.4,
          text: 'It tips the molar forward, while the equal and opposite reaction pulls the anterior teeth back.'
        }
      ]
    },
    {
      id: 'verdict-frontal',
      label: 'Verdict — the midline shifts, cutaway bite',
      stage: 1,
      at: 5.1,
      duration: 8.5,
      camera: {
        preset: 'frontal',
        fit: 'lowerAnterior',
        margin: 0.8,
        centerY: 0.5,
        orbit: [-1, 1]
      },
      display: { wisdom: true, separation: 5 },
      tag: { text: 'NOT THE WAY TO DO IT', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'That is not how to protract a molar: the midline shifts and the incisors tip back.'
        }
      ]
    },
    {
      id: 'hinge',
      label: 'Hinge — the mini-implant between canine and premolar',
      stage: 3,
      at: 0.1,
      duration: 7.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'lowerRight',
        margin: 0.85,
        centerY: 0.46,
        orbit: [-2, 1]
      },
      display: { wisdom: true, roots: true, gingiva: 40 },
      tag: { text: 'THE CORRECT WAY', tone: 'right' },
      lines: [
        {
          // Reworded: HeyGen renders the emphatic "Here is the correct way:" construction in a
          // visibly higher register (140-170 Hz against a ~116 Hz reel median on any voice),
          // so the hinge reads in the narrator's normal register instead.
          at: 0.4,
          text: 'The fix is indirect anchorage: the anterior segment is anchored to bone.'
        }
      ]
    },
    {
      id: 'splint-macro',
      label: 'The rigid bar bonds the mini-implant to canine and premolar',
      stage: 3,
      at: 0.1,
      duration: 9,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['44', '43'],
        margin: 0.8,
        centerY: 0.56,
        orbit: [-2, 0]
      },
      display: { wisdom: true },
      lines: [
        {
          at: 0.4,
          text: 'A mini-implant between the canine and first premolar is bonded to both teeth with a rigid steel bar.'
        }
      ]
    },
    {
      id: 'chain-route',
      label: 'The closing chain starts on the splinted canine',
      stage: 3,
      at: 0.1,
      duration: 9,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['43', '44', '45', '47', '48'],
        margin: 0.86,
        centerY: 0.56,
        orbit: [0, 1]
      },
      display: { wisdom: true, forces: true },
      lines: [
        {
          at: 0.4,
          text: 'The closing chain starts on the splinted canine, not on the screw, and runs to both molars.'
        }
      ]
    },
    {
      id: 'mechanics',
      label: 'Mechanics — the reaction passes into bone',
      stage: 3,
      at: 0.1,
      duration: 8.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'lowerRight',
        margin: 0.85,
        centerY: 0.46,
        orbit: [0, -1]
      },
      display: { wisdom: true, roots: true, gingiva: 45, forces: true },
      lines: [
        {
          at: 0.4,
          text: 'The mesial pull moves the molars; the distal reaction passes through the bar into bone.'
        }
      ]
    },
    {
      id: 'recovery-morph',
      label: 'Translation begins — the anchor holds the anterior segment',
      stage: 3,
      motion: 'morph',
      duration: 9.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['43', '44', '45', '47', '48'],
        margin: 0.84,
        centerY: 0.56,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { wisdom: true },
      lines: [
        {
          at: 0.4,
          text: 'With the anchor in place, the molars begin to translate while the anterior segment stays put.'
        }
      ]
    },
    {
      id: 'midline-result',
      label: 'Midline centered under load — separated-bite cutaway',
      stage: 3,
      at: 5.5,
      duration: 7.5,
      camera: {
        preset: 'frontal',
        fit: 'lowerAnterior',
        margin: 0.8,
        centerY: 0.5,
        orbit: [1, -1]
      },
      display: { wisdom: true, separation: 5 },
      lines: [
        {
          at: 0.4,
          text: 'The midline stays centered, and the incisor inclination is preserved.'
        }
      ]
    },
    {
      id: 'protraction-morph',
      label: 'Bodily protraction into the first-molar site',
      stage: 4,
      motion: 'morph',
      duration: 10,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['43', '44', '45', '47', '48'],
        margin: 0.84,
        centerY: 0.56,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { wisdom: true },
      lines: [
        {
          at: 0.4,
          text: 'The second molar then translates bodily into the first-molar site; the third molar follows.'
        }
      ]
    },
    {
      id: 'final-arch',
      label: 'Final arch — bone-borne asymmetric closure',
      stage: 5,
      at: 3.5,
      duration: 7.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.52,
        orbit: [2, -1]
      },
      display: { wisdom: true },
      lines: [
        {
          at: 0.4,
          text: 'Indirect anchorage turns a dental reaction into a bone-borne one.'
        }
      ]
    },
    {
      id: 'final-midline',
      label: 'Final midline — coincident, no tipping',
      stage: 5,
      at: 3.5,
      duration: 7,
      camera: {
        preset: 'frontal',
        fit: 'lowerAnterior',
        margin: 0.82,
        centerY: 0.5,
        orbit: [-1, 1]
      },
      display: { wisdom: true, separation: 5 },
      lines: [
        {
          at: 0.4,
          text: 'Asymmetric closure, a coincident midline, and no lingual tipping.'
        }
      ]
    }
  ]
};
