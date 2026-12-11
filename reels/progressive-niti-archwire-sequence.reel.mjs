/**
 * The Progressive NiTi Sequence — Round to Rectangular, One Size at a Time · Instagram Reel (9:16, ~97 s)
 *
 * Story logic (one argument, not a list of facts): the wire gauge ladder IS the treatment. The
 * reel opens on a Class One arch crooked in all three planes, and the thesis lands immediately:
 * no single wire can fix it — the sequence builds up one size at a time. Every beat then hangs on
 * that spine: the twelve-thousandths round wire engages with light continuous force, the fourteen
 * tips and levels, the sixteen finishes the two-point tie-wing couples and aligns the slots; the
 * trap tempts the viewer to jump straight to nineteen-by-twenty-five steel and the verdict is
 * spoken, badged and stung (hyalinization, stall, pain, root resorption); the hinge drops back to
 * sixteen-by-twenty-two so movement resumes, the working wire finishes the third-order torque in
 * ready slots, and the closing couplet pays off the opening: three round wires, two rectangular
 * wires, one size at a time.
 *
 * Camera logic:
 *  - threeQuarterRight + arch owns the opening problem (both arches, the whole relationship).
 *  - upperOcclusal + arch owns the round-wire morphs: rotations, in-out and arch form are
 *    occlusal facts.
 *  - frontal + anterior owns the tipping/leveling beat and the trap (same framing before and
 *    after, so the frozen teeth read as stalled, not cut).
 *  - overjet + arch owns the third-order beat: the torsional couple and root movement stay in
 *    plane in profile.
 *  - Root shots (trap, hinge, torque) use the x-ray theme with 30 % gingiva so the roots the
 *    narration talks about are on screen; the studio theme would reset sub-35 % gingiva opacity.
 *  - Trap still is fitted on the exact pose the previous morph ended on (stage 4 is static), so
 *    the framing is exact and the "zero movement" reads without a cut.
 */

export default {
  scenario: 'progressive-niti-archwire-sequence',
  title: 'Progressive NiTi Sequence — Round to Rectangular, One Size at a Time',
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
      label: 'Hook — crooked in three planes',
      stage: 0,
      at: 2.9,
      duration: 13.6,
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
        { at: 0.4, text: 'This Class One arch is crooked in three planes at once.' },
        { at: 6.3, text: 'No single wire can fix it: the sequence builds up one size at a time.' }
      ]
    },
    {
      id: 'engage',
      label: 'First engagement — light continuous force from the smallest wire',
      stage: 1,
      at: 0,
      duration: 10.2,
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
        { at: 0.4, text: 'Start small: a round twelve-thousandths nickel titanium wire.' },
        { at: 5.3, text: 'It flexes into every displaced bracket with light, continuous force.' }
      ]
    },
    {
      id: 'tip-level',
      label: 'Second order — crown tipping and vertical leveling',
      stage: 2,
      at: 0,
      duration: 9.6,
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
        { at: 0.4, text: 'The next size up, fourteen thousandths, still stays flexible.' },
        { at: 5.1, text: 'It tips crowns upright and levels the deep bite.' }
      ]
    },
    {
      id: 'slots-align',
      label: 'Rounds complete — two-point couples finish rotation and the slots align',
      stage: 3,
      at: 0,
      duration: 12.1,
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
        { at: 0.4, text: 'The sixteen finishes rotation with a two-point couple across the tie-wings.' },
        { at: 5.6, text: 'Now the slots line up, and the round wires have done all they can.' }
      ]
    },
    {
      id: 'trap',
      label: 'The trap — skipped sizes hyalinize the ligament and stall the case',
      stage: 4,
      at: 0,
      duration: 15.2,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.78,
        centerY: 0.45,
        orbit: [-2, 2],
        zoom: [1, 1.02]
      },
      display: { roots: true, gingiva: 30, theme: 'xray', forces: true },
      tag: { text: 'SKIPPED SIZES - STALLED', tone: 'wrong' },
      lines: [
        { at: 0.4, text: 'The temptation: skip the steps and jump straight to nineteen by twenty-five steel.' },
        { at: 6.6, text: 'Stiffness rises exponentially with size: the ligament hyalinizes, movement stalls, and pain and root resorption follow.' }
      ]
    },
    {
      id: 'recover',
      label: 'The hinge — one size at a time brings movement back',
      stage: 5,
      at: 0,
      duration: 12.8,
      motion: 'morph',
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.8,
        centerY: 0.45,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 30, theme: 'xray', forces: true },
      tag: { text: 'ONE SIZE AT A TIME', tone: 'right' },
      lines: [
        { at: 0.4, text: 'The fix: drop back to sixteen by twenty-two nickel titanium and let the ligament recover.' },
        { at: 7.5, text: 'Movement resumes, and the first gentle torque enters the aligned slots.' }
      ]
    },
    {
      id: 'torque',
      label: 'Third order — torsional couples parallel the roots',
      stage: 6,
      at: 0,
      duration: 11.8,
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
        { at: 0.4, text: 'The working nineteen by twenty-five now engages slots that are ready for it.' },
        { at: 6.5, text: 'The torsional couple moves the roots to parallel, not the crowns.' }
      ]
    },
    {
      id: 'payoff',
      label: 'Payoff — three round wires, two rectangular wires, ideal occlusion',
      stage: 7,
      at: 3.5,
      duration: 14.0,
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
        { at: 0.4, text: 'Three round wires built the first two orders; two rectangular wires finished the third.' },
        { at: 7.0, text: 'One size at a time is not caution; it is the biology of tooth movement.' }
      ]
    }
  ]
};
