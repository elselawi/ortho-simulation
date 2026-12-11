/**
 * Simplified MEAW — Reverse-Curve Wire + Short Class III Elastics · Instagram Reel (9:16, ~98 s)
 *
 * The argument: a mandibular reverse-curve rectangular wire and a short steep Class III elastic
 * each carry a side effect that the other cancels — the wire uprights the mesially tipped lower
 * posteriors but flares the lower incisors, and the steep elastic's distal component neutralizes
 * that flare while its dominant vertical component extrudes the anteriors to steepen the flat
 * Class III occlusal plane. Add glass ionomer molar stops to unlock the crossbite, and the
 * posterior dentition uprights into Class I as the mandible rotates clockwise — no TADs.
 *
 *   shot 1  presenting crossbite                        frontal anterior, fixed
 *   shot 2  tipped posteriors, flat plane               3/4 right arch, brief
 *   shot 3  GIC stops + reverse-curve wire seated       lower occlusal, no vectors
 *   shot 4  morph: molars tip back, incisors flare      3/4 right lower quadrant, frozen, vectors
 *   shot 5  verdict: wire alone flares the anteriors    frontal anterior (same box as shot 1)
 *   shot 6  hinge: short steep bands on Kobayashi hooks 3/4 left band close-up, vectors
 *   shot 7  the Kobayashi hook itself                   3/4 left upper-left quadrant
 *   shot 8  geometry: the steep line of pull            3/4 left band close-up (same box as 6)
 *   shot 9  morph: crossbite corrects, plane steepens   frontal anterior, frozen
 *   shot 10 uprighted posteriors mesh into Class One    3/4 right arch, brief
 *   shot 11 final occlusion + thesis couplet            frontal arch, slow orbit
 *
 * Camera pairing: shots 1/5/9 share one frontal-anterior box (like-for-like before/after of the
 * bite); shots 6/8 share one 3/4-left band close-up; shots 2/10 share a 3/4-right arch so the
 * tipped and the uprighted posterior segment compare. Morph cameras stay frozen.
 *
 * Verdict grammar: the reverse-curve wire alone is the tempting move (amber, shot 4) — its
 * tip-back is real, but the flare artifact is the failure; the red badge judges it after the flare
 * is on screen (shot 5); the green hinge (shot 6) lands in the spoken line before the elastics are
 * described. Morph cameras stay frozen; no elastic crosses enamel (both anchors buccal).
 */
export default {
  scenario: 'simplified-meaw-class-iii',
  title: 'Simplified MEAW — Reverse-Curve Wire + Short Class III Elastics',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice used by `npm run reel:narrate` (OpenRouter TTS; one pinned provider voice). */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'hook-problem',
      label: 'Hook — the anterior crossbite',
      stage: 0,
      at: 2.9,
      duration: 6.5,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.9,
        centerY: 0.46,
        zoom: [1.02, 1.0]
      },
      lines: [
        {
          at: 0.4,
          text: 'This Class Three bite locks the upper front teeth behind the lowers.'
        }
      ]
    },
    {
      id: 'tipped-posteriors',
      label: 'Diagnosis — tipped posteriors on a flat plane',
      stage: 0,
      at: 2.9,
      duration: 6.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.94,
        centerY: 0.46,
        orbit: [-2, 2]
      },
      lines: [
        {
          at: 0.4,
          text: 'Behind them, the lower posteriors tip forward, and the occlusal plane runs flat.'
        }
      ]
    },
    {
      id: 'unlock',
      label: 'Mechanics in place — glass ionomer stops + reverse-curve wire',
      stage: 2,
      at: 0.1,
      duration: 11,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'arch',
        margin: 0.94,
        centerY: 0.46,
        orbit: [-2, 2]
      },
      lines: [
        {
          at: 0.4,
          text: 'So the first move is to unlock the bite with glass ionomer stops on the lower molars.'
        },
        {
          at: 8.0,
          text: 'Then the reverse-curve wire goes in.'
        }
      ]
    },
    {
      id: 'wire-morph',
      label: 'Wire mechanics — molars tip back and intrude, incisors flare (morph, frozen)',
      stage: 2,
      at: 0.2,
      duration: 11,
      motion: 'morph',
      camera: {
        preset: 'threeQuarterRight',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      tag: { text: 'THE WIRE ALONE', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: 'The reverse curve tips the lower molars back and intrudes them.'
        },
        {
          at: 5.4,
          text: 'But the same curve pushes the lower incisors forward out of line.'
        }
      ]
    },
    {
      id: 'flare-verdict',
      label: 'Verdict — the flare artifact',
      stage: 2,
      at: 5.7,
      duration: 7.5,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.9,
        centerY: 0.46
      },
      tag: { text: 'THE WIRE ALONE FLARES', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'Left alone, the wire simply trades the crossbite for a flare.'
        }
      ]
    },
    {
      id: 'hinge',
      label: 'Hinge — short steep Class Three elastics on Kobayashi hooks',
      stage: 3,
      at: 0.2,
      duration: 8.5,
      camera: {
        preset: 'threeQuarterLeft',
        fit: ['23', '24', '33', '34'],
        margin: 0.72,
        centerY: 0.46,
        orbit: [-2, 2]
      },
      display: { forces: true },
      tag: { text: 'PAIR IT WITH ELASTICS', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'So the fix pairs the wire with short, steep Class Three elastics.'
        }
      ]
    },
    {
      id: 'hook-anatomy',
      label: 'Attachment — the Kobayashi hook on the upper first premolar',
      stage: 3,
      at: 0.2,
      duration: 7.5,
      camera: {
        preset: 'threeQuarterLeft',
        fit: 'upperLeft',
        margin: 0.88,
        centerY: 0.46,
        orbit: [-3, 2],
        zoom: [0.96, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Each band runs from the upper first premolar\u2019s Kobayashi hook to the lower canine.'
        }
      ]
    },
    {
      id: 'steep-vector',
      label: 'Geometry — the steep line of pull (frozen)',
      stage: 3,
      at: 0.2,
      duration: 10.5,
      camera: {
        preset: 'threeQuarterLeft',
        fit: ['23', '24', '33', '34'],
        margin: 0.72,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'The short span sets a steep line of pull.'
        },
        {
          at: 5.0,
          text: 'Distal and upward on the canine, mesial and downward on the premolar.'
        }
      ]
    },
    {
      id: 'correct-morph',
      label: 'Correction — crossbite corrects as the plane steepens (morph, frozen)',
      stage: 3,
      duration: 11.5,
      motion: 'morph',
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'The steep pull retracts and extrudes the lower canines, uprighting the flared incisors.'
        },
        {
          at: 6.8,
          text: 'The overjet crosses to positive and the occlusal plane steepens.'
        }
      ]
    },
    {
      id: 'uprighted-posteriors',
      label: 'Result — uprighted posteriors, clockwise rotation',
      stage: 4,
      at: 4.5,
      duration: 6.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.94,
        centerY: 0.46,
        orbit: [2, -2]
      },
      lines: [
        {
          at: 0.4,
          text: 'The uprighted posteriors mesh into Class One as the mandible rotates clockwise.'
        }
      ]
    },
    {
      id: 'final',
      label: 'Final occlusion — the thesis couplet',
      stage: 5,
      at: 3.3,
      duration: 11.5,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.94,
        centerY: 0.46,
        orbit: [2, -1]
      },
      lines: [
        {
          at: 0.4,
          text: 'The crossbite is corrected with a positive overjet and a normal overbite.'
        },
        {
          at: 6.0,
          text: 'No mini-implants: one reverse-curve wire and short steep bands did the work.'
        }
      ]
    }
  ]
};
