/**
 * Indirect Anchorage — Asymmetric Molar Protraction · Instagram Reel (9:16, ~130 s, 30 fps)
 *
 * English translation of the user-supplied Arabic script. Same 13 narration beats, same
 * shot grammar: presentation → tempting direct chain → the trap morph → verdict → TAD →
 * ligature-wire splint → anchored chain → steel tie / rectangular wire → anchored movement
 * → midline proof → third-molar chain → tandem buttons → tandem mechanics → final hold.
 *
 * Tandem mechanics (the last two spoken beats, added to the scenario):
 *   shot 12  lingual buttons bonded to the first premolar, second molar and third molar —
 *            chains off so the attachments are the subject
 *   shot 13  both chains on: buccal (cyan) and lingual (green) vectors pull in parallel
 *   shot 14  morph to the tandem endpoint — rotation cancelled, bodily translation
 *
 * 60 fps was used for the first English master; this translation board was rendered at
 * 30 fps and re-timed to the measured Fish Audio takes. Every line owns at least 0.5 s of
 * air beyond its measured take. The Arabic variant in reels/variants/ shares this board.
 */
export default {
  scenario: 'indirect-anchorage-asymmetric-molar-protraction',
  title: 'Indirect Anchorage — Asymmetric Molar Protraction',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice-over (Fish Audio). One pinned voice for every cue. */
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the missing lower right first molar',
      stage: 0,
      at: 2.5,
      duration: 9.4,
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
          text: "Let's suppose, in this case, we want molar protraction: pulling the second molar into the first molar's place."
        }
      ]
    },
    {
      id: 'trap-setup',
      label: 'First attempt — the direct chain',
      stage: 1,
      at: 0.1,
      duration: 7.8667,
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
          text: 'The first idea is a power chain from the premolar to the second molar.'
        }
      ]
    },
    {
      id: 'trap-morph',
      label: 'The trap — the molar tips and the anteriors drift',
      stage: 1,
      motion: 'morph',
      duration: 12.9,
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
          text: 'What happens is the premolar and the molar meet in the middle: the premolar goes back half the distance, and the molar advances only half.'
        }
      ]
    },
    {
      id: 'verdict-frontal',
      label: 'Verdict — the midline shifts, cutaway bite',
      stage: 1,
      at: 5.1,
      duration: 12.4,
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
          text: 'Of course this is not the right way to do molar protraction: mesial tipping of the premolar, lingual tipping of the incisors, and the midline changes.'
        }
      ]
    },
    {
      id: 'hinge',
      label: 'Hinge — the mini-implant between canine and premolar',
      stage: 3,
      at: 0.1,
      duration: 6,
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
          at: 0.4,
          text: 'The solution is to add a miniscrew and get absolute anchorage.'
        }
      ]
    },
    {
      id: 'splint-macro',
      label: 'Ligature-wire splint ties the screw to canine and first premolar',
      stage: 4,
      at: 0.1,
      duration: 13,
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
          text: 'We place this screw between the canine and first premolar (a safe site) and tie it with a ligature wire to both teeth, as shown.'
        }
      ]
    },
    {
      id: 'chain-route',
      label: 'The chain runs from the second molar to the splinted canine',
      stage: 5,
      at: 0.1,
      duration: 6.6,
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
          text: 'The power chain runs from the second molar to the canine.'
        }
      ]
    },
    {
      id: 'mechanics',
      label: 'Steel canine tie and 0.019x0.025 stainless-steel working wire',
      stage: 5,
      at: 0.1,
      duration: 11.5,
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
          text: 'We must tie the canine with a steel ligature wire so it cannot rotate, and use stainless steel wire no less than 18x25.'
        }
      ]
    },
    {
      id: 'recovery-morph',
      label: 'Anchor holds — the molars begin to translate',
      stage: 5,
      motion: 'morph',
      duration: 9.2,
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
          text: 'The movement will be purely on the molars: the anterior teeth, canine and premolars do not move.'
        }
      ]
    },
    {
      id: 'midline-result',
      label: 'Midline centered under load — separated-bite cutaway',
      stage: 5,
      at: 5.5,
      duration: 6.2,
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
          text: 'So no side effects on the incisors or the midline.'
        }
      ]
    },
    {
      id: 'protraction-morph',
      label: 'Third-molar chain — the second molar follows',
      stage: 6,
      motion: 'morph',
      duration: 7.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['43', '44', '45', '47', '48'],
        margin: 0.84,
        centerY: 0.56,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { wisdom: true, forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Tighten the power chain on the third molar; the second molar may come with it.'
        }
      ]
    },
    {
      id: 'tandem-buttons',
      label: 'Tandem setup — lingual buttons on first premolar and molars, chains off',
      stage: 7,
      at: 0.1,
      duration: 3.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['43', '44', '45', '47', '48'],
        margin: 0.86,
        centerY: 0.48,
        orbit: [-22, 0]
      },
      display: { wisdom: true, gingiva: 75 },
      tag: { text: 'ADD THE LINGUAL PAIR', tone: 'right' },
      lines: []
    },
    {
      id: 'tandem-forces',
      label: 'Tandem mechanics — buccal and lingual chains pull from both sides',
      stage: 8,
      at: 0.1,
      duration: 12.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['43', '44', '45', '47', '48'],
        margin: 0.86,
        centerY: 0.48,
        orbit: [-22, 0],
        zoom: [1, 1]
      },
      display: { wisdom: true, forces: true, roots: true, gingiva: 55 },
      lines: [
        {
          at: 0.4,
          text: 'We can also add tandem mechanics, as in our previous video: lingual buttons on the molars and first premolar let us pull from both sides without rotation.'
        }
      ]
    },
    {
      id: 'tandem-morph',
      label: 'Tandem protraction — rotation cancelled, bodily translation',
      stage: 8,
      motion: 'morph',
      duration: 11.1,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['43', '44', '45', '47', '48'],
        margin: 0.86,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { wisdom: true },
      lines: [
        {
          at: 0.4,
          text: 'This is the best way to solve molar protraction without affecting the midline, and it gives bodily movement of the molars only.'
        }
      ]
    },
    {
      id: 'final-arch',
      label: 'Final arch — bone-borne asymmetric closure',
      stage: 9,
      at: 3.5,
      duration: 4.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.52,
        orbit: [2, -1]
      },
      display: { wisdom: true },
      lines: []
    },
    {
      id: 'final-midline',
      label: 'Final midline — coincident, no tipping',
      stage: 9,
      at: 3.5,
      duration: 4.0,
      camera: {
        preset: 'frontal',
        fit: 'lowerAnterior',
        margin: 0.82,
        centerY: 0.5,
        orbit: [-1, 1]
      },
      display: { wisdom: true, separation: 5 },
      lines: []
    }
  ]
};
