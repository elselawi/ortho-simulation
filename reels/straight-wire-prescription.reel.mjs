/**
 * The Straight-Wire Prescription — Three Orders Built Into the Bracket · Instagram Reel (9:16, ~112 s)
 *
 * Story logic: the reel teaches the mechanism as one continuous argument, not a list of facts.
 * Each narration line picks up a thread from the line before it: the century of wire bending
 * names the three orders, the presenting arch "still carries all three", the canines and
 * centrals are introduced "on top of that", the bracket "absorbs all of that at the factory",
 * the leveling morph opens with "so watch one straight, unbent wire", the trap opens with "once
 * the arch is level", the fix line answers the trap, "third order works the same way" chains the
 * torque onto the tip couple, and the finish pays off the opening ("hours at the bench become
 * minutes"). The closing couplet lands the thesis.
 *
 * Camera logic (unchanged):
 *  - threeQuarterRight + arch opens on both arches and the whole relationship.
 *  - frontal + anterior close-ups own the in-out fact and the trap (same framing as the in-out
 *    diagnosis, so the trap reads as "day one retroclination, everything else fixed").
 *  - upperOcclusal + arch owns the leveling morph: rotations and palatal in-out are occlusal
 *    facts.
 *  - overjet + arch owns the sagittal facts: retroclination on presentation and the torque
 *    couple in profile, where labial/palatal arrows stay in plane.
 *  - Root shots (tip couple, torque couple, finale) use the x-ray theme with 30 % gingiva; the
 *    studio theme would reset the sub-35 % gingiva opacity and hide the roots.
 *
 * Force overlays: cyan/amber pairs mark each built-in couple — the first-order labial pull on
 * the recessed lateral, the second-order mesiodistal couple on both canines, and the third-order
 * labial-cervical / palatal-incisal couple on both centrals (palatal arrows start 5 mm labial of
 * the enamel so the inward heads stay visible against the crowns).
 */
export default {
  scenario: 'straight-wire-prescription',
  title: 'The Straight-Wire Prescription — Three Orders Built Into the Bracket',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /**
   * Voice-over pinning (per AGENTS.md): one provider voice for the whole reel — an unpinned
   * voice lets the provider pick a different speaker per line. The key lives in the git-ignored
   * `openrouter.local` at the repo root. `npm run reel:narrate` reads this block and owns cue
   * timing, lead-in trim, caption re-timing and the mix. HeyGen serves 44.1 kHz mono PCM;
   * `nadine` is a fixed default persona (measured: median F0 ≈ 164 Hz, tight per-clip spread),
   * so every line is the same speaker.
   */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'nadine', format: 'pcm' },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the era of three bends per tooth',
      stage: 0,
      at: 2.9,
      duration: 13.3,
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
        {
          at: 0.4,
          text: 'A century of braces meant bending wire for every tooth, at every visit.'
        },
        {
          at: 6.5,
          text: 'First order lined the surfaces up, second angled the crowns, third inclined the roots.'
        }
      ]
    },
    {
      id: 'inout',
      label: 'First-order diagnosis — recessed laterals, proud canines',
      stage: 0,
      at: 2.9,
      duration: 8.5,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.78,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1.02]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: false },
      lines: [
        {
          at: 0.4,
          text: 'This arch still carries all three: the upper lateral incisors sit recessed, the canines stand proud.'
        }
      ]
    },
    {
      id: 'tiptorque',
      label: 'Second and third order diagnosis — tipped canines, retroclined centrals',
      stage: 0,
      at: 2.9,
      duration: 8.5,
      motion: 'still',
      camera: {
        preset: 'overjet',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: false },
      lines: [
        {
          at: 0.4,
          text: 'On top of that, the canines tip mesially, and the central incisors lean back into the palate.'
        }
      ]
    },
    {
      id: 'prescription',
      label: 'The thesis — geometry prefabricated into each bracket',
      stage: 0,
      at: 2.9,
      duration: 11.4,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'upperAnterior',
        margin: 0.86,
        centerY: 0.45,
        orbit: [-3, 2],
        zoom: [1.04, 1.0]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: false },
      lines: [
        { at: 0.4, text: 'The modern bracket absorbs all of that at the factory.' },
        { at: 5.3, text: 'Base thickness for prominence, angulated slots for tip, inclined walls for torque.' }
      ]
    },
    {
      id: 'firstorder',
      label: 'First-order expression — leveling by base thickness',
      stage: 1,
      at: 0,
      duration: 13.4,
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
        { at: 0.4, text: 'So watch one straight, unbent wire level the whole arch.' },
        {
          at: 5.3,
          text: 'Thicker bases pull the laterals out, thinner bases settle the canines, and molar offsets align the molars.'
        }
      ]
    },
    {
      id: 'trap',
      label: 'The trap — expecting torque from a round wire',
      stage: 2,
      at: 4.9,
      duration: 14.2,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.78,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1.02]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: false },
      tag: { text: 'ROUND WIRE, NO TORQUE', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'Once the arch is level, the temptation is to linger on the round wire.'
        },
        {
          at: 7.0,
          text: 'But a round wire fills none of the inclined walls, so the torque stays dormant.'
        }
      ]
    },
    {
      id: 'secondorder',
      label: 'Hinge and second-order expression — the angulated slot works',
      stage: 3,
      at: 0,
      duration: 12.2,
      motion: 'morph',
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.82,
        centerY: 0.45,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 30, theme: 'xray', forces: true },
      tag: { text: 'RECTANGULAR WIRE ENGAGES', tone: 'right' },
      lines: [
        { at: 0.4, text: 'The fix is to seat a rectangular wire.' },
        {
          at: 4.5,
          text: 'Filling the slot loads the built-in tip couple, which uprights the canines and brings the roots parallel.'
        }
      ]
    },
    {
      id: 'thirdorder',
      label: 'Third-order expression — torque in the slot walls',
      stage: 4,
      at: 0,
      duration: 12.0,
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
        { at: 0.4, text: 'Third order works the same way.' },
        {
          at: 3.6,
          text: 'The rectangular wire twists into the inclined walls, and the centrals gain their torque without a single bend.'
        }
      ]
    },
    {
      id: 'finishing',
      label: 'Finish — detailing bends only',
      stage: 5,
      at: 0,
      duration: 10.9,
      motion: 'morph',
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: false },
      lines: [
        { at: 0.4, text: 'At the finish, only minor detailing bends remain.' },
        { at: 4.5, text: 'Hours at the bench become minutes, and that is the whole point.' }
      ]
    },
    {
      id: 'result',
      label: 'Result — one unbent wire, ideal positions',
      stage: 5,
      at: 4.1,
      duration: 8.7,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1.03]
      },
      display: { roots: true, gingiva: 30, theme: 'xray', forces: false },
      lines: [
        { at: 0.4, text: 'One unbent rectangular wire delivered every ideal position.' },
        { at: 5.6, text: 'The prescription did the work.' }
      ]
    }
  ]
};
