/**
 * Argument: crown alignment is only the beginning; bracket geometry plus appropriate
 * rectangular engagement enables root control, not an automatic three-dimensional finish.
 * Conceptual panels are composed by reels/assets/straight-wire-root-control/compose.mjs.
 * The 0.019 x 0.025 working wire is NOT described as full-size in a 0.022 slot.
 */
export default {
  scenario: 'straight-wire-root-control',
  title: 'Straight Crowns, Controlled Roots',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0,
  fadeOut: 0.5,
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },
  shots: [
    {
      id: 'problem', label: 'Rotated lateral incisors and a hidden root-control problem',
      stage: 0, at: 2.3, duration: 9,
      camera: { preset: 'upperOcclusal', fit: 'arch', margin: 0.9, centerY: 0.44 },
      lines: [{ at: 0.35, text: 'These lateral incisors need alignment, but straight crowns alone will not confirm correct root positions.' }]
    },
    {
      id: 'prescription', label: 'Three orders encoded in bracket geometry',
      stage: 0, at: 2.3, duration: 13,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.44, orbit: [-2, 2] },
      lines: [
        { at: 0.35, text: 'Bracket geometry combines base offsets for in-out, slot angulation for tip, and inclination for torque.' },
        { at: 9.3, text: 'Accurate placement still matters.' }
      ]
    },
    {
      id: 'alignment', label: 'Round nickel-titanium alignment with residual root inclination',
      stage: 1, at: 0, duration: 9, motion: 'morph',
      camera: { preset: 'upperOcclusal', fit: 'arch', margin: 0.9, centerY: 0.44 },
      display: { forces: false },
      lines: [{ at: 0.35, text: 'Flexible round nickel titanium begins alignment and leveling, improving rotations and some mesiodistal angulation.' }]
    },
    {
      id: 'aligned-not-finished', label: 'Aligned crowns are not proof of third-order expression',
      stage: 1, at: 5.9, duration: 8,
      camera: { preset: 'overjet', fit: 'arch', margin: 0.87, centerY: 0.44 },
      display: { roots: true, gingiva: 18, theme: 'xray' },
      lines: [{ at: 0.35, text: 'Yet its circular cross-section cannot provide conventional torque engagement against the rectangular slot walls.' }]
    },
    {
      id: 'transition', label: 'Progress to rectangular nickel-titanium when engagement permits',
      stage: 2, at: 0, duration: 9, motion: 'morph',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.44 },
      display: { roots: true, gingiva: 18, theme: 'xray' },
      lines: [{ at: 0.35, text: 'After sufficient alignment, rectangular nickel titanium adds control before a suitable stainless steel working wire.' }]
    },
    {
      id: 'slot-geometry', label: 'End-on cross-section — wire height differs from wire depth',
      stage: 2, at: 5.3, duration: 9,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.33 },
      lines: [{ at: 0.35, text: 'The rectangular section sits with its smaller dimension vertically, allowing opposing contacts to generate a couple.' }]
    },
    {
      id: 'slot-play', label: 'Clearance precedes third-order contact — not a full-slot wire',
      stage: 3, at: 0.1, duration: 9,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.33 },
      lines: [{ at: 0.35, text: 'But working wires still have clearance, so torque engagement depends on taking up that play.' }]
    },
    {
      id: 'root-control', label: 'Central-incisor root inclination changes with crowns relatively stable',
      stage: 3, at: 0, duration: 10, motion: 'morph',
      camera: { preset: 'overjet', fit: 'arch', margin: 0.87, centerY: 0.44 },
      display: { roots: true, gingiva: 12, theme: 'xray', forces: false },
      lines: [{ at: 0.35, text: 'Once engaged, the wire delivers a moment that changes root inclination while crown position remains under control.' }]
    },
    {
      id: 'translation', label: 'Bodily movement requires force–moment balance, not a couple alone',
      stage: 3, at: 6.3, duration: 10,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.33 },
      display: { roots: true, gingiva: 12, theme: 'xray' },
      lines: [{ at: 0.35, text: 'That moment alone does not produce translation; bodily movement requires the appropriate balance of force and counter-moment.' }]
    },
    {
      id: 'biology', label: 'Periodontal loading and bone remodeling — conceptual tissue response',
      stage: 3, at: 6.3, duration: 16,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.33 },
      display: { roots: true, gingiva: 12, theme: 'xray' },
      lines: [
        { at: 0.35, text: 'These loads alter the periodontal ligament, favoring bone resorption under compression and apposition with tension.' },
        { at: 9.2, text: 'Excessive compression can impair perfusion rather than accelerate movement.' }
      ]
    },
    {
      id: 'finishing', label: 'Individualized beta-titanium finishing and clinical reassessment',
      stage: 4, at: 0, duration: 11, motion: 'morph',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.91, centerY: 0.44 },
      lines: [{ at: 0.35, text: 'For finishing, beta titanium offers adjustability while bracket placement, root position, and periodontal limits guide refinement.' }]
    },
    {
      id: 'final', label: 'The payoff — prescription guides, engagement enables',
      stage: 4, at: 4.9, duration: 10,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.91, centerY: 0.44, orbit: [-2, 2] },
      lines: [{ at: 0.35, text: 'The prescription guides the target; thoughtful wire engagement turns crown alignment into three-dimensional control.' }]
    }
  ]
};
