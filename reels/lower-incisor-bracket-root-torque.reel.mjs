const front = { preset: 'frontal', fit: 'upperAnterior', margin: 0.82, centerY: 0.46 };
const occlusal = { preset: 'upperOcclusal', fit: 'upperAnterior', margin: 0.82, centerY: 0.46 };
const roots = { roots: true, gingiva: 0, forces: false, separation: 6 };
const shot = (id, label, stage, at, duration, camera, text, extra = {}) => ({
  id, label, stage, at, duration, camera, display: roots,
  lines: [{ at: 0.5, text }], ...extra,
});
export default {
  scenario: 'lower-incisor-bracket-root-torque',
  title: 'A Lower Incisor Bracket for Upper Lateral Root Torque',
  fps: 30, width: 1080, height: 1920, fadeIn: 0, fadeOut: 0.7,
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },
  shots: [
    shot('problem', 'Upper right lateral incisor — palatally displaced root', 0, 0, 9, occlusal,
      'The upper right lateral incisor crown is aligned, but its root still lies too far palatally.'),
    shot('trap', 'Positive crown torque is the wrong direction for this root', 0, 1.8, 10, front,
      'Adding positive crown torque is wrong here: it can flare the crown and drive the root farther palatally.',
      { tag: { text: 'WRONG TORQUE DIRECTION', tone: 'wrong' } }),
    shot('prescription', 'Upper lateral prescription — system dependent', 0, 1.8, 10, occlusal,
      'Many upper lateral prescriptions carry positive 8 to 10 degrees of crown torque, depending on the bracket system.'),
    shot('hinge', 'Change the prescription rather than adding a short-span wire bend', 1, 1.8, 8, front,
      'The corrective approach uses a selected lower incisor bracket to reverse the torque prescription.',
      { tag: { text: 'CHANGE THE PRESCRIPTION', tone: 'right' } }),
    shot('donor', 'Lower incisor bracket — selected negative torque and neutral tip', 1, 1.8, 10, front,
      'A selected lower bracket offers negative 6 degrees of crown torque, zero tip, and a narrow bonding pad.',
      { tag: { text: 'GENERIC BRACKET MODEL', tone: 'warn' } }),
    shot('difference', 'Prescription difference — not guaranteed expressed torque', 1, 1.8, 9, occlusal,
      'That changes the nominal prescription by 14 to 16 degrees, without adding a difficult short-span torque bend.'),
    shot('wire', 'Rectangular wire engages the prescription', 2, 0.1, 9, front,
      'Seat a compatible rectangular wire fully into the slot and secure engagement to express the new prescription.'),
    shot('couple', 'Equal opposing forces create a third-order couple', 2, 0.1, 11, front,
      'Opposing wire and slot contact forces create a third-order moment that directs the root labially rather than translating the tooth.',
      { display: { ...roots, forces: false } }),
    shot('movement', 'Labial root correction around a crown-centered pivot', 2, 0, 11, occlusal,
      'The resulting moment brings the root labially while controlling crown inclination, rather than merely pulling the crown forward.',
      { motion: 'morph', display: { ...roots, forces: true }, tag: { text: 'PRESCRIBED ROOT MOTION', tone: 'warn' } }),
    shot('result', 'Corrected root position — anchorage requires monitoring', 2, 5.9, 9, occlusal,
      'A continuous archwire also transmits reciprocal moments, so monitor neighboring teeth and maintain adequate anchorage.'),
    shot('play', 'Working wires retain slot play', 3, 1.8, 11, front,
      'Nineteen by twenty-five steel in a twenty-two slot still has play; seventeen by twenty-five titanium also needs compatible sizing.'),
    shot('finish', 'Prescription supplies torque within the alveolar envelope', 3, 1.8, 9, occlusal,
      'Check root position and the alveolar envelope throughout correction: the prescription changes the moment, not the biological limits.'),
  ],
};
