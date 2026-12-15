// Argument: paddle height reverses root torque; the tails and stiff base supply the anchorage.
const frontal = { preset: 'frontal', fit: ['13','12','11'], margin: 0.82, centerY: 0.45 };
const oblique = { preset: 'threeQuarterRight', fit: 'upperAnterior', margin: 0.82, centerY: 0.45 };
const occlusal = { preset: 'upperOcclusal', fit: 'upperAnterior', margin: 0.82, centerY: 0.45 };
const display = { roots: true, gingiva: 0, forces: true, separation: 9 };
const shot = (id, stage, duration, camera, text, extra = {}) => ({
  id, label: id.replaceAll('-', ' '), stage, at: 0.1, duration, camera,
  display, lines: [{ at: 0.5, text }], ...extra
});
export default {
  scenario: 'warren-spring-root-control',
  title: 'Warren Spring — Flip the Paddle, Reverse the Root Torque',
  fps: 30, width: 1080, height: 1920, fadeIn: 0.2, fadeOut: 0.7,
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },
  shots: [
    shot('palatal-root-problem', 0, 9, oblique,
      'This upper right lateral incisor needs its palatally displaced root brought forward, without flaring the crown.'),
    shot('round-wire-root-control', 1, 10, frontal,
      'A preformed Warren spring delivers individual root torque on a round stainless steel base, without rectangular wire bends.'),
    shot('free-rotation-at-the-slot', 1, 9, oblique,
      'The round wire allows rotation inside the bracket slot, rather than engaging the built-in bracket torque.'),
    shot('tails-supply-anchorage', 1, 11, frontal,
      'But the spring cannot float freely: its two lateral tails brace against neighboring brackets or the archwire.'),
    shot('reciprocal-load', 1, 9, occlusal,
      'Those tails resist spring rotation and transfer the reciprocal reaction load to the adjacent teeth.'),
    shot('incisal-paddle-contact', 1, 10, frontal,
      'For labial root torque, the paddle extends incisally and presses lingually against the incisal third of enamel.'),
    shot('labial-root-movement', 1, 11, oblique,
      'Pushing the incisal crown lingually around the bracket fulcrum swings the root apex labially toward the ridge.',
      { at: 0, motion: 'morph' }),
    shot('labial-root-result', 1, 8, oblique,
      'The root advances labially while crown displacement stays controlled.', { at: 5.9 }),
    shot('independent-palatal-root-example', 2, 9, oblique,
      'Now consider a separate tooth needing palatal root torque: invert the spring, not the direction of enamel pressure.', { at: 2.9 }),
    shot('gingival-paddle-contact', 3, 10, frontal,
      'The inverted paddle extends gingivally, pressing lingually against cervical enamel, apical to the bracket fulcrum.'),
    shot('distal-cinch-control', 3, 11, { ...occlusal, fit: 'arch', margin: 0.92 },
      'Cinch the base wire behind the molars to resist incisal flaring and favor a center of rotation near the incisal edge.'),
    shot('palatal-root-movement', 3, 10, oblique,
      'Now that cervical pressure drives the apex palatally, with the restrained incisal edge supporting predominantly root movement.',
      { at: 0, motion: 'morph' }),
    shot('palatal-root-result', 3, 8, oblique,
      'The paddle is inverted, so the root response reverses.', { at: 5.9 }),
    shot('stiffness-matters', 3, 12, occlusal,
      'A 0.016-inch steel base can deflect labially under the reaction load; stiffer 0.018-inch steel usually maintains arch form better.', { at: 5.9 }),
    shot('check-incisal-clearance', 1, 10, frontal,
      'With an incisal paddle, always verify that opposing teeth cannot bite directly onto the active loop.'),
    shot('orientation-controls-direction', 1, 9, frontal,
      'Incisal paddle: labial root torque; gingival paddle: palatal root torque, provided the tails and base control the reaction.')
  ]
};
