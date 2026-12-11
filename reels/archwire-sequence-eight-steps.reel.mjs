/**
 * The Archwire Ladder — Eight Steps from Chaos to Settling · Instagram Reel (9:16, ~98.5 s)
 *
 * Story logic (one argument): severe crowding is corrected by a LADDER of eight wires, each rung
 * doing one biomechanical job before the next begins. The hook names the ladder; steps one to
 * three walk the round-wire rungs (unraveling, primary alignment, secondary alignment until the
 * slots line up passively); step four is the hinge to rectangle with the skip-danger spoken
 * ("skipping rungs spikes stiffness exponentially — a hyalinized ligament stalls the case");
 * steps five to eight finish the ladder (bulk torque, sliding slop + chain, near-full TMA
 * engagement, round-steel settling); the payoff states the thesis and notes that a 0.018" slot
 * runs the same ladder one size down. Every line picks up a thread from the line before it:
 * "that passive engagement", "so the chain closes", "the ladder did the work".
 *
 * Camera logic:
 *  - threeQuarterRight + arch owns the opening maze and the settling elastics (buccal hardware
 *    crossing the bite reads best in ¾ with both arches in frame).
 *  - upperOcclusal + arch owns the unraveling morphs: rotations, displacements and arch form are
 *    occlusal facts.
 *  - frontal + anterior owns the last round-wire beat (tips clearing is a frontal fact) and the
 *    chain consolidation: the power chain spans the labial surfaces, so an occlusal view would
 *    hide the very hardware the narration names.
 *  - overjet + arch with x-ray roots owns every torque beat: the labiolingual couple stays in
 *    plane in profile and the roots being moved are on screen.
 *  - No verdict badges: the reel is a demonstration, not a judgement — the skip-danger lives in
 *    the narration alone.
 */

export default {
  scenario: 'archwire-sequence-eight-steps',
  title: 'The Archwire Ladder — Eight Steps from Chaos to Settling',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /**
   * Voice-over pinning (per AGENTS.md): one provider voice for the whole reel — an unpinned
   * voice lets the provider pick a different speaker per line. Same series voice as the other
   * plans in this workspace. The key lives in the git-ignored `openrouter.local` at the repo
   * root; `npm run reel:narrate` owns cue timing, lead-in trim, caption re-timing and the mix.
   */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'nadine', format: 'pcm' },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the presenting maze and the ladder',
      stage: 0,
      at: 0,
      duration: 11.4,
      motion: 'still',
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1.03]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: false },
      lines: [
        { at: 0.4, text: 'Severe crowding leaves this Class One arch twisted in every plane.' },
        { at: 5.5, text: 'The correction is a ladder of eight wires, each with one job.' }
      ]
    },
    {
      id: 'step1',
      label: 'Step 1 — thermal wire unravels severe crowding',
      stage: 0,
      at: 0,
      duration: 7.0,
      motion: 'morph',
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: true },
      lines: [
        { at: 0.4, text: 'Step one: a twelve-thousandths thermal wire unravels the worst rotations at sixty gentle grams.' }
      ]
    },
    {
      id: 'step2',
      label: 'Step 2 — primary alignment and leveling',
      stage: 1,
      at: 0,
      duration: 6.6,
      motion: 'morph',
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: true },
      lines: [
        { at: 0.4, text: 'Step two: a sixteen keeps derotating and levels the marginal ridges toward symmetry.' }
      ]
    },
    {
      id: 'step3',
      label: 'Step 3 — secondary alignment, slots passive',
      stage: 2,
      at: 0,
      duration: 7.0,
      motion: 'morph',
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.78,
        centerY: 0.45,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: true },
      lines: [
        { at: 0.4, text: 'Step three: an eighteen clears the last tips until the slots line up passively.' }
      ]
    },
    {
      id: 'step4',
      label: 'Step 4 — transition to rectangle, early torque, and the skip-danger',
      stage: 3,
      at: 0,
      duration: 13.2,
      motion: 'morph',
      camera: {
        preset: 'overjet',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 30, theme: 'xray', forces: true },
      lines: [
        { at: 0.3, text: 'That passive engagement is the green light for rectangle: sixteen by twenty-two begins the gentlest torque.' },
        { at: 7.5, text: 'Skipping rungs spikes stiffness exponentially: a hyalinized ligament stalls the case.' }
      ]
    },
    {
      id: 'step5',
      label: 'Step 5 — pre-working torque, bite leveling',
      stage: 4,
      at: 0,
      duration: 8.2,
      motion: 'morph',
      camera: {
        preset: 'overjet',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 30, theme: 'xray', forces: true },
      lines: [
        { at: 0.4, text: 'Step five: an eighteen by twenty-five expresses the bulk of the torque and flattens the deep bite.' }
      ]
    },
    {
      id: 'step6',
      label: 'Step 6 — sliding mechanics consolidate the spaces',
      stage: 5,
      at: 0,
      duration: 12.2,
      motion: 'morph',
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.78,
        centerY: 0.45,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: true },
      lines: [
        { at: 0.4, text: 'Step six is sliding: nineteen by twenty-five steel leaves a couple of thousandths of slop.' },
        { at: 7.3, text: 'So the chain closes the residual spaces at minimal friction.' }
      ]
    },
    {
      id: 'step7',
      label: 'Step 7 — major torque, near-full slot',
      stage: 6,
      at: 0,
      duration: 7.0,
      motion: 'morph',
      camera: {
        preset: 'overjet',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 30, theme: 'xray', forces: true },
      lines: [
        { at: 0.4, text: 'Step seven: twenty-one by twenty-five TMA nearly fills the slot and finishes the torque.' }
      ]
    },
    {
      id: 'step8',
      label: 'Step 8 — round steel finishing and settling',
      stage: 7,
      at: 0,
      duration: 11.5,
      motion: 'morph',
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: true },
      lines: [
        { at: 0.4, text: 'Step eight drops the rigidity: a light round steel wire with vertical settling elastics.' },
        { at: 6.7, text: 'The posterior teeth erupt into tight intercuspation, ready for debond.' }
      ]
    },
    {
      id: 'payoff',
      label: 'Payoff — eight rungs, one ladder',
      stage: 7,
      at: 4.5,
      duration: 14.4,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1.03]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: false },
      lines: [
        { at: 0.4, text: 'Eight wires, eight jobs, and in an eighteen slot the same ladder runs one size down.' },
        { at: 8.2, text: 'The arch that started twisted now intercuspates tightly: the ladder did the work.' }
      ]
    }
  ]
};
