/**
 * Upside-Down Canine Bracket — Palatal Root Torque · Instagram Reel (9:16, ~99 s)
 *
 * Story logic: the opening earns the substitution. Congenitally missing upper laterals are
 * common; opening the space for an implant can flare and protrude the incisors, so a canine
 * substitution is often preferred. The canine is moved into the lateral's site, and its root
 * apex stands outside the bony envelope. The diagnosis covers the two false starts: a lateral
 * incisor bracket cannot seat on the canine's rounded labial surface, and a full-size rectangular
 * wire alone can only express the standard -7° canine bracket. The trap is the contralateral
 * bracket switch (tip reverses, torque does not). The correction is the 180° flip of the same
 * canine bracket: tip preserved, torque reversed to +7°, and the bracket's integral hook now
 * points occlusally from the coronal-mesial wing (the original apical-distal placement maps there
 * after the 180° flip). The loaded third-order couple moves the apex into cancellous bone. The
 * reel closes on the corrected root.
 *
 * Clinical corrections carried by the reel:
 *  - "Flip, don't switch": a 180° flip reverses torque and preserves tip; a contralateral switch
 *    reverses tip and leaves torque unchanged. The switch is the red-flagged trap.
 *  - The flipped canine bracket becomes +7° / 8° tip, a lateral-like target. This is why the case
 *    is a canine substitution; on a canine in its normal position, +7° would over-torque the root.
 *  - A lateral incisor bracket is not a drop-in substitute: its base is designed for the flatter
 *    lateral surface, while the canine's labial surface is strongly convex. The canine bracket is
 *    retained, and its base fit is preserved by flipping the same bracket.
 *  - The substituted segment is not translated along the canine's original tangent. Its mesial /
 *    palatal / intrusive translations and rotations are solved from the target tooth's baseline
 *    frame (13→12, 14→13, 15→14, 16→15, 17→16), so the segment follows the arch curve. The canine
 *    is 1.1 mm wider than the lateral; the extra width is split 0.55 mm distal on 13 and 1.1 mm
 *    of distal compensation across 14–17.
 *  - The bracket is the canine's own bracket rotated 180° about its labiolingual axis, using the
 *    per-tooth `inverted` bracket option. The slot is symmetric and still seats the wire; the
 *    integral apical-distal hook moves to the coronal-mesial wing with no overlay or sleeve.
 *
 * Camera logic:
 *  - upperOcclusal + arch opens on the missing lateral and the substitution, and again on the
 *    final alignment probe. The opposite arch is hidden by the preset.
 *  - threeQuarterRight + fit ['13'] is the hero root view for the buccal prominence, the bracket
 *    base-fit discussion, and the flip/hook.
 *  - upperOcclusal + fit ['13','14','11'] reads the mesiodistal tip error of the switch trap.
 *  - rightBuccal + fit ['13'] is the edge-on profile of the sagittal torque event: the root apex's
 *    buccal-palatal travel and both force arrows are in plane. It is a single-tooth close-up, not
 *    a full-buccal anterior view, so it does not fall under the "no full buccal stage" rule.
 *  - The root shots use the built-in xray theme; the studio theme resets a sub-35 % gingiva
 *    opacity to 100 %, so the theme is what actually makes the roots visible.
 *
 * Force overlay: the cyan arrow is the labial vector at the incisal edge; the amber arrow is the
 * palatal vector at the gingival margin. The palatal arrow starts 5 mm labial of the enamel and is
 * kept short, so its inward head stays visible instead of disappearing inside the crown. The wire
 * applies the couple at the slot walls; the overlay is drawn at the crown edges for legibility.
 */
export default {
  scenario: 'upside-down-canine-bracket',
  title: "Flip, Don't Switch — Upside-Down Canine Bracket for Root Torque",
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice used by `npm run reel:narrate` (OpenRouter TTS; one pinned provider voice). */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'intro',
      label: 'Why substitution — the missing lateral and the implant trade-off',
      stage: 0,
      at: 2.9,
      duration: 10.6,
      motion: 'still',
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1.0, 1.03]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: false },
      lines: [
        {
          at: 0.4,
          text: 'Congenitally missing upper laterals are common. Opening space for an implant can flare and protrude the incisors, so canine substitution is often preferred.'
        }
      ]
    },
    {
      id: 'hook',
      label: 'Hook — the substituted canine root outside the bony envelope',
      stage: 0,
      at: 2.9,
      duration: 9.8,
      motion: 'still',
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13'],
        margin: 0.9,
        centerY: 0.46,
        orbit: [1, -1],
        zoom: [1.04, 1.0]
      },
      display: { roots: true, gingiva: 28, theme: 'xray', forces: false },
      lines: [
        {
          // Leave the intro's preserved TTS tail room before this line starts.
          at: 1.3,
          text: 'The upper right canine has been substituted, but its root apex stands outside the bony envelope.'
        }
      ]
    },
    {
      id: 'diagnosis',
      label: 'Diagnosis — a minus seven canine bracket on a round wire',
      stage: 0,
      at: 2.9,
      duration: 9.4,
      motion: 'still',
      camera: {
        preset: 'upperOcclusal',
        fit: ['13', '14', '11'],
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1.0, 1.04]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: false },
      lines: [
        {
          at: 0.4,
          text: 'The standard canine bracket carries minus seven degrees of torque, and the arch is still on a round wire.'
        }
      ]
    },
    {
      id: 'lateral-bracket',
      label: 'Why not a lateral bracket — the base fit on a rounded canine',
      stage: 0,
      at: 2.9,
      duration: 11.0,
      motion: 'still',
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13'],
        margin: 0.9,
        centerY: 0.46,
        orbit: [-1, 1],
        zoom: [1.03, 1.0]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: false },
      lines: [
        {
          at: 0.4,
          text: "A lateral incisor bracket will not seat accurately: its base is made for the flatter lateral surface, not the canine's rounded contour."
        }
      ]
    },
    {
      id: 'rectangular-wire-alone',
      label: 'Mechanics — the rectangular wire expresses the bracket, not a new torque',
      stage: 1,
      at: 0,
      duration: 10.2,
      motion: 'morph',
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 28, theme: 'xray', forces: false },
      lines: [
        {
          at: 0.4,
          text: "A full-dimension rectangular wire now seats in the slot. It expresses the bracket's minus seven, but that still leaves the root buccal."
        }
      ]
    },
    {
      id: 'switch-trap',
      label: 'The switch trap — the tip reverses, the torque does not',
      stage: 2,
      at: 4.7,
      duration: 11.5,
      motion: 'still',
      camera: {
        preset: 'upperOcclusal',
        fit: ['13', '14', '11'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [-1, 1],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: false },
      tag: { text: 'SWITCHING TIPS IT WRONG', tone: 'wrong' },
      lines: [
        { at: 0.4, text: "Switching to the other side's bracket looks clever." },
        {
          at: 5.0,
          text: 'It reverses the tip, not the torque, and the root stays buccal.'
        }
      ]
    },
    {
      id: 'flip',
      label: 'The flip — same bracket, torque reversed, tip preserved, hook coronal mesial',
      stage: 3,
      at: 0,
      duration: 10.5,
      motion: 'morph',
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 28, theme: 'xray', forces: true },
      tag: { text: "FLIP, DON'T SWITCH", tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'Here is the correction: flip the same bracket one hundred eighty degrees.'
        },
        { at: 6.6, text: 'The tip is preserved, and the torque reverses.' }
      ]
    },
    {
      id: 'torque-expression',
      label: 'Torque expression — the root apex moves palatally',
      stage: 4,
      at: 0,
      duration: 13.4,
      motion: 'morph',
      camera: {
        preset: 'rightBuccal',
        fit: ['13'],
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 28, theme: 'xray', forces: true },
      lines: [
        { at: 0.4, text: 'The full-size wire delivers a couple.' },
        {
          at: 3.6,
          text: 'Labial at the incisal edge, palatal at the gingival margin.'
        },
        {
          at: 9.0,
          text: 'The root apex follows, palatally into cancellous bone.'
        }
      ]
    },
    {
      id: 'result-final',
      label: 'Result — the root centered, the case complete',
      stage: 5,
      at: 2.9,
      duration: 12.5,
      motion: 'still',
      camera: {
        preset: 'rightBuccal',
        fit: ['13'],
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1.0, 1.03]
      },
      display: { roots: true, gingiva: 28, theme: 'xray', forces: false },
      lines: [
        {
          at: 0.4,
          text: 'The root apex is centered, the crown is upright, and no wire twist was needed.'
        },
        {
          at: 7.2,
          text: 'A full-dimension wire and one flipped bracket finish the case.'
        }
      ]
    }
  ]
};
