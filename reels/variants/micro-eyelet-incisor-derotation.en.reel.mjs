/**
 * English variant of the micro-eyelet reel. The clinical shot board (stages, cameras,
 * tags, starting poses) is inherited from the Arabic primary plan; only the language,
 * cue text, shot durations and title change. Durations come from measured Fish takes
 * with the same pinned voice.
 *
 * Render + narrate with:
 *   npm run reel -- reels/variants/micro-eyelet-incisor-derotation.en.reel.mjs --variant en
 *   npm run reel:narrate -- reels/variants/micro-eyelet-incisor-derotation.en.reel.mjs --variant en
 */
import base from '../micro-eyelet-incisor-derotation.reel.mjs';

const english = {
  'severe-rotation': {
    duration: 9.6,
    text: 'This lower incisor has a really severe rotation — so much that we have no room to even place a bracket.'
  },
  'no-wire-engagement': {
    duration: 10.9,
    text: 'And even if we could place a bracket, we still could not get even the smallest wire into the incisor it needs to engage.'
  },
  'deflection-limit': {
    duration: 11.3,
    text: 'And if we force the wire in, we gain nothing, because wire deflection has a limit. Once we exceed it, we have caused permanent deformation.'
  },
  'eyelet-solution': {
    duration: 9.6,
    text: 'Okay… so what is the solution? The solution is to place an eyelet on the deepest part of its labial surface.'
  },
  'niti-tie-engaged': {
    duration: 8.6,
    text: 'Then insert a 12 nickel-titanium wire from inside this eyelet to the remaining teeth.'
  },
  'light-continuous': {
    duration: 8.0,
    text: 'With this, the deflection will not be very severe, and the force will be light and continuous.'
  },
  derotation: {
    duration: 6.3,
    text: 'So as a result, this tooth that is sitting inside will come out,'
  },
  clearance: {
    duration: 5.5,
    text: 'and we will have enough clearance to place a real bracket.'
  },
  'bracket-ready': {
    duration: 3.8,
    text: 'Once we have placed a real bracket,'
  },
  'ligature-finish': {
    duration: 7.1,
    text: 'we can place a stainless-steel ligature wire to correct what is left of the rotation.'
  },
  'alternative-method': {
    duration: 11.0,
    text: 'Other options exist, such as one labial button and one lingual button, pulled with opposing forces.'
  },
  'no-forced-deflection': {
    duration: 13.0,
    text: 'All methods are possible. The important thing is not to place a bracket where the tooth cannot tolerate it, and not to create wire deflection that causes permanent damage.'
  },
  'common-in-crowding': {
    duration: 9.2,
    text: 'Note that severe rotations in the lower anterior teeth are very common, and we see them in most crowding cases.'
  }
};

export default {
  ...base,
  title: 'Micro-eyelet — 12 NiTi Tie, Then a Steel Ligature',
  shots: base.shots.map((shot) => {
    const en = english[shot.id];
    if (!en) throw new Error(`missing English cue for shot ${shot.id}`);
    return {
      ...shot,
      duration: en.duration,
      lines: [{ at: 0.5, text: en.text }]
    };
  })
};
