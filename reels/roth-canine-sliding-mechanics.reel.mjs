/**
 * Classic Roth Canine Sliding — Power Arm + Steel Tie · vertical clinical explainer.
 *
 * Argument: steeper Roth canine tip increases the conditions for sliding bind; a short
 * gingival power arm reduces the crown-tipping moment and a passive steel figure-eight
 * replaces elastomeric ligation while controlling first-order rotation.
 *
 * The 0.16 mm/month comparison is a reported study finding supplied by the user, not a
 * value calculated by the 3D pose animation. Prescription angles and friction are spoken;
 * the scene's canine tip is an illustrative pose because its bracket models are generic.
 */
export default {
  scenario: 'roth-canine-sliding-mechanics',
  title: 'Classic Roth Canine Sliding — Power Arm + Steel Tie',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  // Pin one OpenRouter voice for every narration cue.
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'nadine', format: 'pcm' },

  shots: [
    {
      id: 'opening-problem',
      label: 'Opening — canine sliding on rectangular steel',
      stage: 0,
      at: 0.2,
      duration: 10.0,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, forces: false, theme: 'studio' },
      lines: [
        { at: 0.3, text: 'With 0.017 by 0.025-inch stainless steel in 0.022 slots, Roth canines can still bind.' }
      ]
    },
    {
      id: 'prescription-angle',
      label: 'Prescription — Roth canine tip compared with MBT',
      stage: 0,
      at: 0.2,
      duration: 8.2,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.88,
        centerY: 0.46,
        orbit: [-1, 1],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 35, theme: 'xray', forces: false },
      lines: [
        { at: 0.3, text: 'Classic Roth maxillary canine brackets carry 11 to 13 degrees of tip; MBT carries 8.' }
      ]
    },
    {
      id: 'root-distal',
      label: 'Leveling — mesial crown tip carries the root distally',
      stage: 0,
      at: 0.2,
      duration: 8.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 30, theme: 'xray', forces: false },
      lines: [
        { at: 0.3, text: 'That steeper prescription tips the crown mesially, driving the root distally during leveling.' }
      ]
    },
    {
      id: 'contact-angle',
      label: 'Sliding — the steeper contact angle raises binding',
      stage: 0,
      at: 0.2,
      duration: 8.2,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.88,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, forces: false, theme: 'studio' },
      lines: [
        { at: 0.3, text: 'During sliding, that angulation raises the bracket-wire contact angle and increases binding.' }
      ]
    },
    {
      id: 'study-rate',
      label: 'Reported study — Roth canine retraction rate',
      stage: 0,
      at: 0.2,
      duration: 9.0,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1]
      },
      display: { roots: false, forces: false, theme: 'studio' },
      lines: [
        { at: 0.3, text: 'A reported study found Roth maxillary canines retract about 0.16 millimetres per month slower than MBT.' }
      ]
    },
    {
      id: 'mechanics-hinge',
      label: 'Mechanics — change the line of action and ligation',
      stage: 1,
      at: 0.2,
      duration: 8.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.85,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, forces: false, theme: 'studio' },
      lines: [
        { at: 0.3, text: 'The answer is leverage and ligation, not simply adding force or swapping the working wire.' }
      ]
    },
    {
      id: 'power-arm-coil',
      label: 'Hardware — short gingival arm and NiTi closed coil',
      stage: 1,
      at: 0.2,
      duration: 8.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 0, forces: false, theme: 'xray' },
      lines: [
        { at: 0.3, text: 'A short gingival power arm on the canine carries a NiTi closed-coil spring.' }
      ]
    },
    {
      id: 'force-line',
      label: 'Force line — horizontal component approaches the canine center of resistance',
      stage: 1,
      at: 0.2,
      duration: 8.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 0, theme: 'xray', forces: true },
      lines: [
        { at: 0.3, text: 'Its horizontal retraction component approaches the canine center of resistance, limiting distal crown-tipping moment.' }
      ]
    },
    {
      id: 'steel-figure-eight',
      label: 'Steel ligation — passive 0.010-inch canine figure-eight',
      stage: 1,
      at: 0.2,
      duration: 15.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['12', '13', '15', '16'],
        margin: 0.90,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 0, forces: false, theme: 'xray' },
      lines: [
        { at: 0.3, text: 'A loose 0.010-inch stainless-steel figure-eight replaces elastomeric ligation.' },
        { at: 7.2, text: 'That tie reduces elastomeric drag and resists first-order distopalatal rotation as sliding proceeds.' }
      ]
    },
    {
      id: 'controlled-retraction',
      label: 'Movement — lower force line, rotation held, canine retracts',
      stage: 2,
      motion: 'morph',
      duration: 10.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 0, theme: 'xray', forces: true },
      lines: [
        { at: 0.3, text: 'As the canine moves, the lower force line limits extra tipping while the steel tie steadies rotation.' }
      ]
    },
    {
      id: 'result',
      label: 'Result — controlled, low-friction Roth canine sliding',
      stage: 2,
      at: 5.7,
      duration: 8.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [-1, 1],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 0, theme: 'xray', forces: true },
      lines: [
        { at: 0.3, text: 'Together, the spring and passive steel ligation target low-friction, controlled Roth canine retraction.' }
      ]
    }
  ]
};
