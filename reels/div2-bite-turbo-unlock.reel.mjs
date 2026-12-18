/**
 * Class II Div 2 — Bite-Turbo Unlock · Instagram Reel (9:16, ~122 s, silent master + Fish Audio voice)
 *
 * v2 — revised after review:
 *  - Narration rewritten as one connected argument (problem → three first-appointment moves →
 *    what the ramp contact does → what the light rocking-chair wire does → elastics + bonding →
 *    settle → couplet). Every line picks up a thread from the previous one.
 *  - Wire story matched to the lighter sequence: "one light wire" engaged day one, a "small
 *    rectangular wire" finishing torque — no heavy-gauge claims.
 *  - Class II elastics get their own introduction shot (stage 3 morph) plus a payoff still
 *    (freshly bonded lower arch from the mirrored side, elastics on, both anchors visible).
 *
 * Framing notes: frontal spine (deep bite is a frontal fact), upperOcclusal for the palatal
 * ramps, 3/4 mirrors for ramp contact, rocking chair and elastics, lower arch shown from ¾
 * (never lowerOcclusal while elastics are on — their upper anchor would float out of frame).
 */
export default {
  scenario: 'div2-bite-turbo-unlock',
  title: 'Class II Div 2 — Bite Turbos Unlock the Bite',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice for `npm run reel:narrate` (Fish Audio; one pinned provider voice). */
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the locked Division 2 bite',
      stage: 0,
      at: 0,
      duration: 5.4,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.92, centerY: 0.46, zoom: [1.06, 1.0] },
      lines: [
        { at: 0.5, text: 'This Class II, Division 2 bite is completely locked shut.' }
      ]
    },
    {
      id: 'retroclination',
      label: 'Frontal close-up — why it is locked',
      stage: 0,
      at: 2.3,
      duration: 8.4,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'anterior', margin: 0.78, centerY: 0.46 },
      lines: [
        {
          at: 0.5,
          text: 'The upper central incisors are retroclined, trapping the lower incisors behind them in a deep overbite.'
        }
      ]
    },
    {
      id: 'first-appointment',
      label: 'Morph — first-appointment bonding and the light wire',
      stage: 1,
      duration: 9.5,
      motion: 'morph',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.92, centerY: 0.46 },
      lines: [
        {
          at: 0.5,
          text: 'So at the first appointment, the upper teeth are bonded and one light wire is engaged.'
        }
      ]
    },
    {
      id: 'ramps',
      label: 'Upper occlusal — the ramps and the pre-curved wire',
      stage: 1,
      at: 4.9,
      duration: 15.3,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: 'upperAnterior', margin: 0.92, centerY: 0.46, orbit: [-3, 2] },
      lines: [
        {
          at: 0.5,
          text: 'Behind the centrals we bond two small ramps — ready-made metal or composite.'
        },
        { at: 7.2, text: 'The reverse-curve wire levels by relative intrusion — intruding the anteriors, extruding the premolars.' }
      ]
    },
    {
      id: 'load-path',
      label: 'Three-quarter — the ramp contact resolves the load',
      stage: 1,
      at: 4.9,
      duration: 14.6,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.9, centerY: 0.46, orbit: [-3, 2] },
      display: { forces: true },
      lines: [
        {
          at: 0.5,
          text: 'When lower incisors contact the angled ramps, each biting force splits into two vectors.'
        },
        { at: 8.3, text: 'One vector intrudes the central incisors, and the other proclines their crowns forward.' }
      ]
    },
    {
      id: 'disclusion',
      label: 'Morph — disclusion protects the brackets, jaw releases',
      stage: 2,
      duration: 13.0,
      motion: 'morph',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.46 },
      display: { forces: true },
      lines: [
        {
          at: 0.5,
          text: 'With the bite propped open, the posterior teeth disclude, so no lower bracket is exposed to shearing.'
        },
        { at: 8.3, text: 'Freed of interference, the mandible repositions forward.' }
      ]
    },
    {
      id: 'rocking-chair',
      label: 'Three-quarter — rocking chair: intrusion, premolar extrusion, root torque',
      stage: 2,
      at: 6.4,
      duration: 15.3,
      motion: 'still',
      camera: { preset: 'threeQuarterLeft', fit: 'arch', margin: 0.9, centerY: 0.46, orbit: [2, -2] },
      display: { forces: true, roots: true },
      lines: [
        { at: 0.5, text: 'Meanwhile, the light wire tips each crown forward around its center of resistance.' },
        { at: 7.4, text: 'The root apex swings palatally as each crown proclines, correcting the Division 2 inclination.' }
      ]
    },
    {
      id: 'elastics',
      label: 'Morph — Class II elastics guide the jaw into Division 1',
      stage: 3,
      duration: 12.5,
      motion: 'morph',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.87, centerY: 0.46 },
      display: { forces: true },
      lines: [
        {
          at: 0.5,
          text: 'Now reading as Class II, Division 1, the lower arch is bonded the same day.'
        },
        { at: 7.5, text: 'Light Class II elastics hook the canines to the lower molars.' }
      ]
    },
    {
      id: 'lower-bonded',
      label: 'Three-quarter — the lower arch bonded the same day',
      stage: 3,
      at: 5.9,
      duration: 6.8,
      motion: 'still',
      camera: { preset: 'threeQuarterLeft', fit: 'arch', margin: 0.9, centerY: 0.46, orbit: [2, -2] },
      lines: [
        { at: 0.5, text: 'Together they guide the jaw toward a Class I relationship.' }
      ]
    },
    {
      id: 'settle',
      label: 'Morph — turbos off, full-size rectangular wire finishes the roots',
      stage: 4,
      duration: 8.8,
      motion: 'morph',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.88, centerY: 0.46 },
      lines: [
        {
          at: 0.5,
          text: 'Once the back teeth meet, the ramps come off, and a full-size rectangular wire expresses the root torque.'
        }
      ]
    },
    {
      id: 'final',
      label: 'Final occlusion — Division 1 finish',
      stage: 5,
      at: 2.9,
      duration: 12.4,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.88, centerY: 0.46, orbit: [3, -1] },
      lines: [
        { at: 0.5, text: 'A finished Class I occlusion — normal overbite, normal overjet.' },
        { at: 6.2, text: 'Two ramps, one light wire, and two elastics — unlocked on day one.' }
      ]
    }
  ]
};
