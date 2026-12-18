/**
 * English variant of the Early Class II — light elastics reel, translated from the
 * user-supplied Arabic script. The eleven-shot board and the measured shot durations are
 * inherited from the Arabic variant, so both language versions keep the same visuals and cue
 * order; only the title and the cue text change here.
 *
 * Render + narrate with the variant flag (outputs `…-en-reel.*` / `…-en-final.mp4`):
 *   npm run reel -- reels/variants/early-class-ii-light-elastics.en.reel.mjs --variant en
 *   npm run reel:narrate -- reels/variants/early-class-ii-light-elastics.en.reel.mjs --variant en
 */
import base from './early-class-ii-light-elastics.ar.reel.mjs';

const english = {
  problem: [
    {
      at: 0.3,
      text:
        'Sometimes we do not need to wait for leveling and alignment to finish before placing Class Two elastics.'
    },
    {
      at: 8.7,
      text:
        'Starting sagittal correction at the same time as leveling and alignment can save us and the patient months of follow-up.'
    }
  ],
  unlock: [
    {
      at: 0.3,
      text: 'First, we place simple bite raisers on the posterior to create disclusion.'
    }
  ],
  'light-system': [
    {
      at: 0.3,
      text:
        'Once the bite is raised, we keep the Class Two elastics short and light, running from the upper canine to the lower molar.'
    },
    {
      at: 11.8,
      text: 'We usually use 3/16-inch elastics with 3.5 ounces of force.'
    }
  ],
  dose: [
    {
      at: 0.3,
      text: 'That is roughly 80 to 100 grams of force.'
    }
  ],
  ties: [
    {
      at: 0.3,
      text:
        'Passive self-ligating brackets, or regular brackets with a loose ligature wire, are better because they reduce friction.'
    }
  ],
  concurrent: [
    {
      at: 0.3,
      text:
        'As alignment starts, the elastics make retrusive movements outweigh protrusive movements in the upper arch.'
    },
    {
      at: 10.7,
      text: 'So every movement is retrusive in the upper arch and protrusive in the lower arch.'
    }
  ],
  continue: [
    {
      at: 0.3,
      text:
        'To avoid tipping, keep the force light until we progress from a 16 wire to an 18 wire; we can then use 5 ounces.'
    },
    {
      at: 11.2,
      text:
        'If we rush and apply more force, we run into problems such as uncontrolled tipping and uncontrolled rotation.'
    }
  ],
  monitor: [
    {
      at: 0.3,
      text:
        'We also have to keep watching the vertical component of the force, because it can cause molar extrusion and more incisor retroclination than intended.'
    }
  ],
  transition: [
    {
      at: 0.3,
      text:
        'Once leveling and alignment are complete and we move to rectangular or stainless steel wires, we can add more elastics or increase the force.'
    }
  ],
  rigid: [
    {
      at: 0.3,
      text:
        'What is the benefit of starting Class Two elastics so early? Clearly, the elastics favored some movements over others.'
    }
  ],
  payoff: [
    {
      at: 0.3,
      text:
        'Plus, at the start of treatment, patients are usually more cooperative and more compliant with instructions.'
    },
    {
      at: 8.2,
      text:
        'That way, we shorten months of follow-up and treatment and solve more than one problem at the same time.'
    }
  ]
};

export default {
  ...base,
  title: 'Early Class II Correction — Light Elastics During Alignment',
  shots: base.shots.map((shot) => {
    const lines = english[shot.id];
    if (!lines) throw new Error(`English reel plan has no mapping for shot "${shot.id}"`);
    return { ...shot, lines };
  })
};
