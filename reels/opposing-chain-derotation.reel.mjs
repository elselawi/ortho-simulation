// Argument: bypass a severely rotated tooth, establish a controlled couple, then engage the archwire.
const occlusal = { preset: 'upperOcclusal', fit: 'upperRight', margin: 0.84, centerY: 0.46 };
const buccal = { preset: 'threeQuarterRight', fit: 'upperRight', margin: 0.82, centerY: 0.46 };
const display = { gingiva: 35, roots: false, forces: false, wisdom: false };
const shot = (id, label, stage, at, duration, camera, text, extra = {}) => ({
  id, label, stage, at, duration, camera, display,
  lines: [{ at: 0.6, text }], ...extra
});
export default {
  scenario: 'opposing-chain-derotation',
  title: 'Opposing Power Chains — Derotate Before Engagement',
  fps: 30, width: 1080, height: 1920, fadeIn: 0, fadeOut: 0.6,
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },
  shots: [
    shot('problem', 'Severely rotated upper right first premolar', 0, 0, 9, occlusal,
      'This severely rotated upper right first premolar needs derotation before it joins the main archwire.'),
    shot('risk', 'Avoid forced continuous wire engagement — risk explanation, not a failure simulation', 0, 0, 10, occlusal,
      'Forcing a 60 to 90 degree rotation into continuous nickel titanium risks wire deflection, binding, and adjacent tipping.',
      { tag: { text: 'DO NOT FORCE ENGAGEMENT', tone: 'wrong' } }),
    shot('hinge', 'Bypass the tooth and control rotation separately', 0, 0, 8, buccal,
      'Instead, bypass the rotated tooth and control its rotation separately with opposing light chains.',
      { tag: { text: 'DEROTATE FIRST', tone: 'right' } }),
    shot('buttons', 'Bonded attachments before chains — occlusal view', 1, 0.2, 10, occlusal,
      'Place the temporary buccal button on accessible enamel, where its attachment and chain connection remain visible.'),
    shot('lingual', 'Lingual attachment — exposed occlusal view', 1, 0.2, 8, occlusal,
      'A lingual button provides the opposing attachment, while stable anchor teeth support both light chains.'),
    shot('chains', 'Opposing chains on buccal and lingual surfaces', 2, 0.2, 10, occlusal,
      'The buccal chain pulls one way, while the lingual chain pulls in the opposite direction.'),
    shot('couple', 'Ideal couple — schematic force overlay', 2, 0.2, 11, occlusal,
      'Ideally, equal, parallel, opposite forces cancel translation, but their separated lines of action create a rotational moment.',
      { display: { ...display, forces: true }, tag: { text: 'IDEALIZED FORCE COUPLE', tone: 'warn' } }),
    shot('rotate', 'Prescribed derotation — not biological time', 3, 0, 12, occlusal,
      'That moment turns the tooth around its long axis; this animation illustrates movement, not biological treatment speed.',
      { motion: 'morph' }),
    shot('result', 'Partial correction — stop before temporary attachment impinges', 3, 6.8, 10, occlusal,
      'Stop the chains before the temporary button approaches the adjacent tooth; do not chase full correction.'),
    shot('engage', 'Remove temporary buttons and bond a proper premolar bracket', 4, 1.9, 11, occlusal,
      'Now remove the buttons and chains, bond a proper premolar bracket, and engage light 0.014-inch nickel titanium.'),
    shot('wire-finish', 'Light main wire completes the smaller residual rotation', 5, 0, 10, occlusal,
      'The light wire completes the smaller remaining rotation, without forcing the original severe displacement into the arch.',
      { motion: 'morph' }),
    shot('close', 'Completed correction — same occlusal framing', 5, 4.9, 9, occlusal,
      'Monitor force balance and anchorage throughout; the couple starts correction, and the light wire finishes it.'),
  ]
};
