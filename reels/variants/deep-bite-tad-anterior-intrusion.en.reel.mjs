/**
 * English variant of the Deep Bite — TAD Anterior Intrusion reel, translated from the
 * user-supplied Arabic script. The eleven-shot board (stages, cameras, motions, forces and the
 * slightly transparent gingiva) is inherited from the Arabic variant so the two languages stay
 * visually identical; only the title, cue text and voice-measured durations change.
 *
 * Render + narrate with the variant flag (outputs `…-en-reel.*` / `…-en-final.mp4`):
 *   npm run reel -- reels/variants/deep-bite-tad-anterior-intrusion.en.reel.mjs --variant en
 *   npm run reel:narrate -- reels/variants/deep-bite-tad-anterior-intrusion.en.reel.mjs --variant en
 */
import base from './deep-bite-tad-anterior-intrusion.ar.reel.mjs';

const english = {
  hook: [
    {
      at: 0.5,
      text:
        'This case has a deep bite, and as we can see, the upper incisors cover the lower incisors more than normal.'
    }
  ],
  overlap: [
    {
      at: 0.4,
      text:
        'This causes an unhealthy, unattractive smile and gives the impression of maxillary protrusion even when the maxilla is not protruded.'
    }
  ],
  protrusion: [
    {
      at: 0.4,
      text:
        'In the profile view, we see the depth of the deep bite, made worse by the extrusion of the lower teeth.'
    }
  ],
  'curve-of-spee': [
    {
      at: 0.4,
      text: 'From the occlusal view, the lower arch shows a retruded curve of Spee.'
    }
  ],
  leveling: [
    {
      at: 0.5,
      text: 'Leveling and alignment straighten the teeth, but the deep bite remains.'
    },
    { at: 6.0, text: 'What is the correct solution?' }
  ],
  'tad-plan': [
    {
      at: 0.4,
      text: 'The answer is two miniscrews, one on each side, between the lateral and canine roots.'
    }
  ],
  'tad-mechanics': [
    {
      at: 0.4,
      text: 'Then we run a power chain from the miniscrews to the wire between the central and lateral incisors.'
    },
    {
      at: 8.5,
      text:
        'The force has more than one component: roughly half is intrusion, a quarter retrusive, and the last quarter flaring.'
    }
  ],
  intrusion: [
    {
      at: 0.5,
      text: 'To keep only intrusion and retrusion and prevent flaring, we can run the power chain from molar to molar.'
    }
  ],
  'phase-two': [
    {
      at: 0.5,
      text:
        'We usually keep the miniscrews and this force system for three sessions over three months: 18x25 steel first, then 19x25 steel for two months.'
    }
  ],
  finishing: [
    {
      at: 0.5,
      text:
        'For the lower arch, we can use a reverse curve of Spee wire (no more than one month), or rectangular TMA wire, to correct the situation.'
    }
  ],
  final: [
    {
      at: 0.6,
      text: 'There are many ways to solve a deep bite, but in my experience, this one is the best and fastest.'
    }
  ]
};

/** Video seconds per shot, sized from the measured Fish takes of the English lines. */
const durations = {
  hook: 9.8,
  overlap: 10.1,
  protrusion: 9.8,
  'curve-of-spee': 6.5,
  leveling: 9.2,
  'tad-plan': 7.8,
  'tad-mechanics': 17.5,
  intrusion: 9.1,
  'phase-two': 13.3,
  finishing: 12.0,
  final: 9.5
};

export default {
  ...base,
  title: 'Deep Bite — TAD Anterior Intrusion · English',
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },
  shots: base.shots.map((shot) => {
    const lines = english[shot.id];
    const duration = durations[shot.id];
    if (!lines || duration === undefined) {
      throw new Error(`English reel plan has no mapping for shot "${shot.id}"`);
    }
    return { ...shot, duration, lines };
  })
};
