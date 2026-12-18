/**
 * English variant of the box-elastics reel. The clinical shot board (stages, cameras, tags
 * and starting poses) is inherited from the Arabic primary plan; only the language and cue
 * text change. The translation follows the Arabic sentence by sentence, keeping the same
 * nine shots and the same cue starts, which were measured against Fish Audio takes.
 *
 * Render + narrate with:
 *   npm run reel -- reels/variants/box-elastics-ap-component.en.reel.mjs --variant en
 *   npm run reel:narrate -- reels/variants/box-elastics-ap-component.en.reel.mjs --variant en
 */
import base from '../box-elastics-ap-component.reel.mjs';

const english = {
  hook: [
    {
      at: 0.4,
      text: 'In this case, we have a posterior open bite, with a Class Two tendency, as we see at the canine.'
    }
  ],
  diagnosis: [
    {
      at: 0.4,
      text: 'The canine and premolars meet cusp to cusp; we see this most often mid-treatment.'
    }
  ],
  hinge: [
    { at: 0.4, text: 'The solution is to correct the open bite and the upper protrusion together.' }
  ],
  box: [
    {
      at: 0.4,
      text:
        'This is called a box elastic, running from the upper canine and first premolar down to the lower first and second premolars.'
    }
  ],
  direction: [
    {
      at: 0.4,
      text:
        'Each side of the box elastic is angled about thirty degrees, so the pull has a horizontal component too.'
    }
  ],
  split: [
    { at: 0.4, text: 'We usually use three-sixteenth elastics with five ounces of force.' },
    {
      at: 6.2,
      text: 'Two-thirds of the force goes to extrusion, and the rest to sagittal correction.'
    }
  ],
  seat: [
    {
      at: 0.4,
      text: 'With twenty-four-hour wear, a clear difference appears within one or two months.'
    },
    { at: 8.8, text: 'The bite and the Class Two are corrected at the same time.' }
  ],
  result: [
    { at: 0.4, text: 'The bite closes, and the canine relationship becomes Class One.' }
  ],
  finish: [
    {
      at: 0.4,
      text:
        'If the case is Class Three with a posterior open bite, we simply reverse the elastic, and the same elastic corrects the Class Three and the open bite.'
    }
  ]
};

export default {
  ...base,
  title: 'Box Elastics with an A-P Component — Offset the Hooks, Correct Two Planes',
  shots: base.shots.map((shot) => {
    const lines = english[shot.id];
    if (!lines) throw new Error(`missing English cue for shot ${shot.id}`);
    return { ...shot, lines };
  })
};
