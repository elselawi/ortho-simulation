/**
 * V-Bends for Differential Anchorage — Instagram Reel (9:16, ~98 s).
 *
 * Scenario: src/scenarios/v-bend-differential-anchorage.ts
 * Story: one asymmetrical V-bend in a heavy rectangular stainless steel wire, shown twice.
 * Act 1 — apex near the molar tube: high tip-back moment + extrusion on the molar, smaller
 * intrusive/flaring response anteriorly -> posterior anchorage holds, space closes by
 * anterior retraction. Act 2 — the same wire, springs and tie-backs with the apex flipped
 * near the anterior brackets: the strong tip-back moment moves to the anterior segment and
 * the molars protract forward under the dominant mesial spring force.
 *
 * Shot grammar:
 *  - The extraction space and the drifting molar are occlusal facts -> the problem beats sit
 *    on lowerOcclusal (tight on the lower-right, then a full-arch context frame).
 *  - The V-bend gable, closing spring and laceback tie-back hang off the buccal gingiva ->
 *    the hardware beats sit on threeQuarterRight with a quadrant fit (the canonical
 *    "hardware standing proud" shot) with forces toggled on.
 *  - Both morphs run on a frozen camera (orbit 0, zoom 1) so the tipping reads as movement,
 *    not parallax; roots are toggled on for the morphs so the uprighting is legible.
 *  - Each act lands on a green verdict still immediately after its own morph.
 *
 * Verdicts: the amber tag marks the anchorage decision itself; the two green tags give each
 * act its spoken + on-screen + in-mix verdict. No red badge: both configurations are
 * legitimate — the teaching point is that apex position is the prescription.
 */
export default {
  scenario: 'v-bend-differential-anchorage',
  title: 'V-Bends for Differential Anchorage — Same Wire, Two Outcomes',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice for `npm run reel:narrate` (OpenRouter TTS; one pinned voice, consistent with the series). */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the drifting lower molar',
      stage: 0,
      at: 0,
      duration: 8,
      motion: 'still',
      camera: {
        preset: 'lowerOcclusal',
        fit: 'arch',
        margin: 0.95,
        centerY: 0.46,
        orbit: [2, -1]
      },
      lines: [
        {
          at: 0.4,
          text: 'The first premolars are gone, and the lower first molar is already tipping forward into the space.'
        }
      ]
    },
    {
      id: 'decision',
      label: 'The anchorage decision — who closes this space',
      stage: 0,
      at: 0,
      duration: 8,
      motion: 'still',
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 1]
      },
      tag: { text: 'THE ANCHORAGE DECISION', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: 'Nothing resists that drift, so the real question is who gets to close the space.'
        }
      ]
    },
    {
      id: 'wire-set',
      label: 'Act 1 mechanics — V-bend apex near the molar tube',
      stage: 1,
      at: 0,
      duration: 12.5,
      motion: 'still',
      camera: {
        preset: 'threeQuarterRight',
        fit: 'lowerRight',
        margin: 0.76,
        centerY: 0.46,
        orbit: [-3, 2]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'The answer is an off-center V-bend, bent with its apex near the molar tube.'
        },
        {
          at: 6.9,
          text: 'A nickel-titanium closing spring and a steel tie-back complete the system.'
        }
      ]
    },
    {
      id: 'anchorage-morph',
      label: 'Act 1 morph — the molar loads up and holds',
      stage: 2,
      motion: 'morph',
      duration: 10,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'lowerRight',
        margin: 0.78,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true },
      lines: [
        {
          at: 0.4,
          text: 'Because the apex sits near the tube, the molar gets a strong tip-back moment and a small extrusive push.'
        }
      ]
    },
    {
      id: 'anchorage-result',
      label: 'Verdict — posterior anchorage held, space closes from the front',
      stage: 2,
      at: 5.1,
      duration: 8.5,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [-2, 2]
      },
      display: { forces: true },
      tag: { text: 'POSTERIOR ANCHORAGE HELD', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'That moment outweighs the spring, so the molar uprights and holds while the front retracts and intrudes.'
        }
      ]
    },
    {
      id: 'flip-set',
      label: 'Act 2 — the same wire, apex flipped toward the anterior',
      stage: 3,
      at: 2.5,
      duration: 12,
      motion: 'still',
      camera: {
        preset: 'threeQuarterRight',
        fit: 'lowerRight',
        margin: 0.76,
        centerY: 0.46,
        orbit: [3, -2]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Now flip the same bend, so its apex sits just behind the anterior brackets.'
        },
        {
          at: 6.9,
          text: 'Nothing else changes: same wire, same springs, same tie-backs.'
        }
      ]
    },
    {
      id: 'protraction-morph',
      label: 'Act 2 morph — the moment inverts',
      stage: 4,
      motion: 'morph',
      duration: 10,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'lowerRight',
        margin: 0.78,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true },
      lines: [
        {
          at: 0.4,
          text: 'With the apex that close to the front, the strong tip-back moment now lands on the anterior segment.'
        }
      ]
    },
    {
      id: 'protraction-result',
      label: 'Verdict — molars protract, space closes from behind',
      stage: 4,
      at: 5.1,
      duration: 8.5,
      motion: 'still',
      camera: {
        preset: 'lowerOcclusal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.45,
        orbit: [-2, 2]
      },
      tag: { text: 'MOLARS PROTRACT FORWARD', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: "The molar's moment fades, the mesial spring force takes over, and the molars walk forward into the space."
        }
      ]
    },
    {
      id: 'anterior-response',
      label: 'The anterior response — uprighting instead of intrusion',
      stage: 4,
      at: 5.1,
      duration: 8,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.85,
        centerY: 0.46,
        orbit: [-3, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'The front pays for it the other way: the incisors upright lingually and erupt slightly.'
        }
      ]
    },
    {
      id: 'closing',
      label: 'Closing — apex position is the prescription',
      stage: 5,
      at: 3.1,
      duration: 12,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.88,
        centerY: 0.46,
        orbit: [3, -2]
      },
      lines: [
        { at: 0.4, text: 'Same bend, opposite anchorage.' },
        {
          at: 3.3,
          text: 'Bend it near the molar to hold anchorage, or near the front when you want the molars to advance.'
        }
      ]
    }
  ]
};
