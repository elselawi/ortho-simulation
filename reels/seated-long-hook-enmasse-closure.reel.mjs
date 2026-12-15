/**
 * Reel plan — "Seated Long Hook + Figure-Eight Laceback".
 *
 * Argument: a mid-span crimpable hook migrates under a heavy coil and over-crimping to stop it
 * scars the wire — seating a long hook flush against the canine's mesial tie-wing makes the
 * bracket the stop, and the hook's gingival length drops the force to the anterior center of
 * resistance so the consolidated six-tooth segment retracts with torque protected.
 *
 * Validate:  npm run reel:check -- seated-long-hook-enmasse-closure
 * Render:    npm run reel -- seated-long-hook-enmasse-closure
 * Narrate:   npm run reel:narrate -- seated-long-hook-enmasse-closure
 */
export default {
  scenario: 'seated-long-hook-enmasse-closure',
  title: 'Seated Long Hook + Figure-Eight Laceback — En Masse Closure with Protected Torque',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'open-case',
      label: 'Working wire engaged — spaces open, segment protrusive',
      stage: 0,
      at: 0.1,
      duration: 8.5,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.92, centerY: 0.46, orbit: [-3, 2] },
      lines: [
        { at: 0.5, text: 'Leveling is complete, the extraction sites are open, and the protrusive anterior segment is ready for en-masse closure.' }
      ]
    },
    {
      id: 'trap-morph',
      label: 'The mid-span hook trap — short hook, heavy coil',
      stage: 1,
      at: 0,
      duration: 11,
      motion: 'morph',
      camera: { preset: 'threeQuarterRight', fit: 'upperRight', margin: 0.85, centerY: 0.46 },
      display: { forces: true },
      tag: { text: 'THE TEMPTING SETUP', tone: 'warn' },
      lines: [
        { at: 0.5, text: 'The usual shortcut crimps a short hook at the middle of the span and loads it with a heavy coil.' }
      ]
    },
    {
      id: 'slip-verdict',
      label: 'Verdict — hook migrated distally, activation lost',
      stage: 2,
      at: 4.9,
      duration: 14,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'upperRight', margin: 0.85, centerY: 0.46, orbit: [-4, 2] },
      display: { forces: true },
      tag: { text: 'THE HOOK SLIPPED DISTAL', tone: 'wrong' },
      lines: [
        { at: 0.4, text: 'The verdict: the hook slid distally across the site, the coil went slack, and its tip now crowds the ridge.' },
        { at: 9.3, text: 'Over-crimping to hold it only risks nicking the wire.' }
      ]
    },
    {
      id: 'tipping-verdict',
      label: 'Verdict — bracket-height pull retroclined the incisors',
      stage: 3,
      at: 4.5,
      duration: 10.5,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'anterior', margin: 0.8, centerY: 0.46 },
      display: { forces: true, roots: true },
      tag: { text: 'TORQUE LOST BITE DEEPER', tone: 'wrong' },
      lines: [
        { at: 0.5, text: 'With the pull at bracket height, crownward of the center of resistance, the incisors retroclined and the bite deepened.' }
      ]
    },
    {
      id: 'hinge',
      label: 'Clean re-base — the correct way in',
      stage: 4,
      at: 1.7,
      duration: 8,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.92, centerY: 0.46, orbit: [-3, 2] },
      tag: { text: 'THE CORRECT WAY', tone: 'right' },
      lines: [
        { at: 0.5, text: 'Here is the fix: one figure-eight tie, and hooks seated where the bracket itself stops them.' }
      ]
    },
    {
      id: 'seated-closeup',
      label: 'Long hook crimped flush against the canine mesial tie-wing',
      stage: 5,
      at: 4.9,
      duration: 14,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: ['13', '12', '11'], margin: 0.72, centerY: 0.44, orbit: [-6, 3] },
      display: { forces: false },
      lines: [
        { at: 0.5, text: 'The long hook is crimped flush against the mesial tie-wing of the canine bracket.' },
        { at: 6.9, text: 'Light plier pressure is enough, because the bracket is the absolute stop against distal sliding.' }
      ]
    },
    {
      id: 'laceback',
      label: 'Figure-eight steel laceback consolidates the six anterior teeth',
      stage: 5,
      at: 4.9,
      duration: 9,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'anterior', margin: 0.78, centerY: 0.46, orbit: [0, 0] },
      display: { forces: false },
      lines: [
        { at: 0.5, text: 'A steel figure-eight laceback ties the six anterior teeth into one block that can only move together.' }
      ]
    },
    {
      id: 'force-line',
      label: 'Force line carried to the anterior center of resistance',
      stage: 5,
      at: 4.9,
      duration: 10,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'upperRight', margin: 0.85, centerY: 0.46, orbit: [-4, 2] },
      display: { forces: true },
      lines: [
        { at: 0.5, text: 'Pointing the hook gingivally carries the force line down to the anterior center of resistance.' }
      ]
    },
    {
      id: 'closure-morph',
      label: 'En-masse closure — the consolidated block slides back bodily',
      stage: 6,
      at: 0,
      duration: 12.5,
      motion: 'morph',
      camera: { preset: 'threeQuarterRight', fit: 'upperRight', margin: 0.85, centerY: 0.46 },
      display: { forces: true },
      lines: [
        { at: 0.5, text: 'The consolidated segment now slides back as one block, crowns and roots together, torque protected.' }
      ]
    },
    {
      id: 'result',
      label: 'Result — contacts held, torque protected, sites still closing',
      stage: 7,
      at: 4.3,
      duration: 9.5,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.46, orbit: [-2, 2] },
      display: { forces: true },
      lines: [
        { at: 0.5, text: 'Spaces closing, torque protected, overbite stable — the bracket stop did the work.' }
      ]
    }
  ]
};
