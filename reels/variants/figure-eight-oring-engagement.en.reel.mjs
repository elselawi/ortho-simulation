/**
 * English translation of the user-supplied Arabic script for Figure-Eight O-Ring.
 * The prose is translated from Arabic, not copied from the primary English reel, whose
 * original narration remains at reels/figure-eight-oring-engagement.reel.mjs.
 *
 * This variant keeps the revised 14-shot order and the Arabic variant's measured board. All
 * 15 translation lines map one-to-one in order to the same narrated shots; the three visual-
 * only companions have empty line arrays. English captions use measured PNG cards, while the
 * Arabic variant uses shaped RTL PNG overlays.
 *
 *   npm run reel -- reels/variants/figure-eight-oring-engagement.en.reel.mjs --variant en
 *   npm run reel:narrate -- reels/variants/figure-eight-oring-engagement.en.reel.mjs --variant en
 */
import base from './figure-eight-oring-engagement.ar.reel.mjs';

const english = {
  'hook-residual': [
    { at: 0.4, text: 'In some cases, we notice that rotations, like this lateral, do not correct as we would like.' }
  ],
  'context-wire': [
    { at: 0.5, text: 'This is especially true when we use standard edgewise brackets rather than self-ligating brackets.' }
  ],
  'why-stalls': [
    { at: 0.5, text: 'Sometimes the force of the wire overcomes the ligature elastic.' }
  ],
  'unseated-frontal': [],
  'stall-morph': [
    { at: 0.5, text: 'Depending on the type and origin of the ligature elastic, it may not exert enough force to press the wire into the slot.' },
    { at: 10.500, text: 'So we do not get enough of a force couple to cause de-rotation.' }
  ],
  'stall-verdict': [
    { at: 0.5, text: 'When we move to a larger wire, the same problem remains, and it actually becomes harder for the elastic to produce rotation.' }
  ],
  'larger-wire-frontal': [],
  'hinge-twist': [
    { at: 0.5, text: 'A simple solution, without using many auxiliaries, is to use the ligature elastic itself.' },
    { at: 7.333, text: 'Instead of tying it in the shape of an O-tie, we can tie it in the shape of a figure of eight.' }
  ],
  'twist-mechanics': [
    { at: 0.5, text: 'This gives more grip and forces the wire into the slot with greater force.' }
  ],
  'fig8-morph': [
    { at: 0.5, text: 'With this technique, we get three points of contact: one mesial, one distal, and one in the middle.' },
    { at: 8.367, text: 'While the middle keeps the wire pressed firmly into the slot, the mesial and distal points give us a force couple.' }
  ],
  'seated-payoff': [
    { at: 0.5, text: 'Of course, there are other options that may be more effective, such as using a steel ligature wire, adding buttons, or other methods.' }
  ],
  'seated-frontal': [],
  'working-wire-morph': [
    { at: 0.5, text: 'However, this technique can be useful when the rotation is mild and the ligature elastic is more compliant than necessary.' },
    { at: 9.733, text: 'Figure-of-eight ligation may also help with torque, by seating the large wires completely inside the slot.' }
  ],
  closing: [
    { at: 0.5, text: 'But keep in mind that figure-of-eight ligation increases friction, so try not to use it when you have sliding movements.' }
  ]
};

export default {
  ...base,
  title: 'Figure-Eight O-Ring — Tight Wire Engagement to Finish Stubborn Rotations',
  shots: base.shots.map((shot) => {
    const lines = english[shot.id];
    if (!lines) throw new Error(`English reel has no mapping for shot "${shot.id}"`);
    return { ...shot, lines };
  })
};
