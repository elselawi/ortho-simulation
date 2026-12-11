/**
 * Lingual Buttons to Counteract Transverse Roll · Instagram Reel (9:16, ~92 s)
 *
 * Story logic: the trick is a *change of moment arm*, not a change of force. The reel uses three
 * complementary views so every claim is visible:
 *
 *   - a 3/4 right view of both arches for the Class Two starting point, the conventional buccal
 *     band, the long lingual band, and the final occlusion;
 *   - a lower-occlusal close-up of 45–47 for the roll, the verdict and the balanced result;
 *   - a button-only step (band off) so the bonded lingual button itself is seen, and a
 *     single-molar occlusal close-up for the balanced pair.
 *
 * The lingual Class II band from the upper canine to the lower lingual button cannot be drawn
 * without crossing the lower premolar in occlusion, so the band shots use
 * `display.separation: 10` — a display-only cutaway that lifts the upper arch and drops the lower
 * arch. The band is then traced through the open bite, and the shot labels say the arches are
 * separated. The balanced pair keeps the same upper canine anchor: the buccal band goes to the
 * buccal hook and the lingual band to the lingual button, so no extra upper attachment is added.
 *
 *   shot 1  the Class Two case, both arches / molars     3/4 right
 *   shot 2  the upright starting molars                  lower-occlusal close-up
 *   shot 3  the conventional buccal band + its vector    3/4 right, forces
 *   shot 4  morph: the crown rolls and rotates           lower-occlusal close-up, frozen
 *   shot 5  verdict: rolled and rotated                  same framing, red badge
 *   shot 6  hinge: the lingual button is bonded          single-molar occlusal, bands off
 *   shot 7  the counter-vector, arches separated         3/4 right, separation 10 mm
 *   shot 8  balanced bands applied                       single-molar occlusal, forces
 *   shot 9  morph: the crown uprights and derotates      same framing, frozen
 *   shot 10 result: pure mesial translation + extrusion  same framing
 *   shot 11 final Class One occlusion                    3/4 right, both arches
 *
 * Verdict grammar: the buccal band is not "wrong" as an anteroposterior tool, so the amber badge
 * frames it as the conventional move; the red badge judges the roll and rotation after the morph has
 * shown them. The green hinge lands on the bonded lingual button, before the counter-vector is
 * described.
 *
 * Morph cameras are frozen (`orbit: [0, 0]`, `zoom: [1, 1]` or a fixed value) so the roll, the
 * rotation and the uprighting are real tooth movement, not camera parallax.
 */
export default {
  scenario: 'lingual-buttons-transverse-roll',
  title: 'Lingual Buttons to Counteract Transverse Roll — Balanced Molar Translation',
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
      label: 'Hook — the Class Two case, both arches',
      stage: 0,
      at: 2.9,
      duration: 8.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '16', '43', '46'],
        margin: 0.82,
        centerY: 0.46,
        orbit: [1, -1],
        zoom: [1.02, 1.0]
      },
      lines: [
        {
          at: 0.5,
          text: 'This Class Two case needs both lower first molars to come forward into Class One.'
        }
      ]
    },
    {
      id: 'baseline',
      label: 'Baseline — upright lower first molars',
      stage: 1,
      at: 3.9,
      duration: 7.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['45', '46', '47'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [2, -1]
      },
      lines: [
        {
          at: 0.4,
          text: 'Both lower first molars start upright, with no lingual roll and no rotation.'
        }
      ]
    },
    {
      id: 'conventional-band',
      label: 'The conventional move — a buccal Class Two band',
      stage: 2,
      at: 0.2,
      duration: 9,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '16', '45', '46'],
        margin: 0.82,
        centerY: 0.46,
        zoom: [1.02, 1.0]
      },
      display: { forces: true },
      tag: { text: 'THE CONVENTIONAL MOVE', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: "The conventional Class Two band runs from the upper canine hook to the molar's buccal hook."
        }
      ]
    },
    {
      id: 'roll-morph',
      label: 'The roll develops — lingual tipping and mesial rotation',
      stage: 2,
      motion: 'morph',
      duration: 9.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['45', '46', '47'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'That vertical pull is buccal to the center of resistance, so the crown rolls lingually.'
        }
      ]
    },
    {
      id: 'roll-verdict',
      label: 'Verdict — the molar rolls and rotates',
      stage: 2,
      at: 5.3,
      duration: 7.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['45', '46', '47'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [1.5, -1.5]
      },
      tag: { text: 'ROLLED AND ROTATED', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'The molar also rotates mesially, and the curve of Wilson steepens.'
        }
      ]
    },
    {
      id: 'hinge',
      label: 'Hinge — bond the lingual button (bands off)',
      stage: 3,
      at: 1.9,
      duration: 8.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['46'],
        margin: 0.96,
        centerY: 0.46,
        orbit: [-45, -35],
        zoom: [1.0, 0.95]
      },
      tag: { text: 'BOND THE LINGUAL BUTTON', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: "Here is the fix: a stainless-steel button bonded to the molar's lingual surface."
        }
      ]
    },
    {
      id: 'counter-vector',
      label: 'Counter-vector — the lingual band, arches separated',
      stage: 4,
      at: 0.2,
      duration: 8.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '16', '45', '46'],
        margin: 0.82,
        centerY: 0.46,
        orbit: [1, -1],
        zoom: [1.02, 1.0]
      },
      display: { separation: 10 },
      lines: [
        {
          at: 0.4,
          text: 'The band now pulls lingual to the center of resistance, reversing both moments.'
        }
      ]
    },
    {
      id: 'balanced-bands',
      label: 'Balanced bands — both moments applied (arches separated)',
      stage: 5,
      at: 0.2,
      duration: 8.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['46', '47'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [-30, -30],
        zoom: [1, 1]
      },
      display: { forces: true, separation: 10 },
      lines: [
        {
          at: 0.4,
          text: 'With both bands on, the buccal and lingual moments cancel while the mesial forces add.'
        }
      ]
    },
    {
      id: 'correction-morph',
      label: 'Correction — the crown uprights and derotates',
      stage: 5,
      motion: 'morph',
      duration: 9.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['46', '47'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [-30, -30],
        zoom: [1, 1]
      },
      display: { separation: 10 },
      lines: [
        {
          at: 0.4,
          text: 'The crown uprights and rotates back while the molar keeps translating mesially.'
        }
      ]
    },
    {
      id: 'pure-translation',
      label: 'Result — pure mesial translation and extrusion',
      stage: 5,
      at: 4.7,
      duration: 7.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['46', '47'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [-30, -25],
        zoom: [1, 1.02]
      },
      display: { separation: 10 },
      lines: [
        {
          at: 0.4,
          text: 'The molar translates bodily and extrudes, with no further roll or rotation.'
        }
      ]
    },
    {
      id: 'final',
      label: 'Final Class One occlusion — both arches',
      stage: 6,
      at: 3.5,
      duration: 7.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '16', '43', '46'],
        margin: 0.82,
        centerY: 0.46,
        orbit: [1, -1]
      },
      lines: [
        {
          at: 0.4,
          text: 'A Class One finish, with both molars upright and the overjet corrected.'
        }
      ]
    }
  ]
};
