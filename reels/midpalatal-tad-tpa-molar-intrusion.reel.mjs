/**
 * Midpalatal TAD + TPA — True Molar Intrusion · Instagram Reel (9:16, ~114 s)
 *
 * Argument (one sentence): a buccal chain flares the molar instead of intruding it, because the
 * force line passes lateral to the center of resistance — one midpalatal mini-implant driving a
 * rigid transpalatal arch delivers the same force at the palatal centers of resistance AND
 * carries the arch-constricting medial squeeze that only the rigid bar can resist, so the
 * molars intrude bodily without constriction and the mandible autorotates up to close the bite.
 *
 * Shot grammar:
 *  - problem beat   — a 3/4 of both arches (the molars are the story, not the incisors), then a
 *                     frontal anterior close-up of the incisal gap
 *  - trap beat      — amber "tempting move" on the cheek-side screw, frozen-camera morph of the
 *                     flare, red verdict on the flared roots (roots + translucent gingiva so the
 *                     tipping is legible in the bone)
 *  - fix beat       — green hinge on the occlusal view where the midpalatal screw, TPA and chains
 *                     all live; then the POSTERIOR throat view (camera behind the palate) where
 *                     every force direction is legible — chains converging on the screw, the
 *                     amber medial squeeze arrows meeting in the midline, cyan intrusion arrows
 *                     pointing apical through the roots; then the "why the bar" beat, where the
 *                     constricting component is named and the rigid steel is credited with
 *                     holding the arch width; then the intrusion morph
 *  - payoff beat    — the NiTi coil swap on the occlusal view, the autorotation morph, and the
 *                     closing couplet on the ideal occlusion
 *
 * The posterior shot is composed with the rightBuccal preset yawed a quarter-turn
 * (orbit ≈ -90°): the camera ends up behind the palate looking anteriorly, head-on at the
 * mini-implant. Gingiva at 40 % keeps the bone translucent so the vectors read through it.
 *
 * Morph cameras are frozen (orbit 0/0, zoom 1/1) so the bite closing cannot be confused with
 * parallax. Force-story shots use roots + translucent gingiva; hardware shots stay at full gum.
 */
export default {
  scenario: 'midpalatal-tad-tpa-molar-intrusion',
  title: 'Midpalatal TAD + TPA — True Molar Intrusion',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice-over (OpenRouter TTS). One pinned voice for every cue. */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the bite is open, the problem hides behind',
      stage: 0,
      at: 0,
      duration: 6.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-3, 2],
        zoom: [1.03, 1.0]
      },
      lines: [
        {
          at: 0.5,
          text: 'The bite is open at the front; the problem hides at the back.'
        }
      ]
    },
    {
      id: 'gap',
      label: 'Diagnosis — the incisal gap is posterior in origin',
      stage: 0,
      at: 0,
      duration: 6.9,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.86,
        centerY: 0.46,
        orbit: [2, -2]
      },
      lines: [
        {
          at: 0.4,
          text: 'The incisors stand apart while the molars still occlude: the excess is posterior.'
        }
      ]
    },
    {
      id: 'trap-announce',
      label: 'First attempt — a cheek-side mini-implant and chain',
      stage: 2,
      at: 0.2,
      duration: 7.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.85,
        centerY: 0.46,
        orbit: [-3, 2]
      },
      display: { forces: true },
      tag: { text: 'THE TEMPTING MOVE', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: 'The tempting move: a chain from a cheek-side mini-implant up to the molar tube.'
        }
      ]
    },
    {
      id: 'trap-morph',
      label: 'The trap — the flare develops in the bone',
      stage: 2,
      motion: 'morph',
      duration: 10.1,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 45 },
      lines: [
        { at: 0.4, text: 'The molars tip outward instead of rising.' },
        {
          at: 3.8,
          text: 'The pull passes beside the center of resistance, so the crowns flare buccally.'
        }
      ]
    },
    {
      id: 'trap-verdict',
      label: 'Verdict — the palatal cusps hang, not true intrusion',
      stage: 2,
      at: 4.5,
      duration: 7.2,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [2, -2]
      },
      display: { forces: true, roots: true, gingiva: 45 },
      tag: { text: 'NOT TRUE INTRUSION', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'That is not true intrusion: the palatal cusps hang, and the bite barely opens.'
        }
      ]
    },
    {
      id: 'hinge',
      label: 'The correction — one midpalatal screw drives a rigid bar',
      stage: 3,
      at: 0.2,
      duration: 11.7,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [2, -2],
        zoom: [1.04, 1.0]
      },
      display: { forces: true },
      tag: { text: 'THE CORRECT WAY', tone: 'right' },
      lines: [
        { at: 0.4, text: 'Here is the correct way to get true intrusion.' },
        {
          at: 4.9,
          text: 'One mini-implant in the midpalatal suture drives a rigid bar, stepped clear of the mucosa.'
        }
      ]
    },
    {
      id: 'posterior-forces',
      label: 'From the throat — every force direction, head-on',
      stage: 3,
      at: 3.0,
      duration: 12.3,
      camera: {
        // rightBuccal yawed a quarter-turn = camera behind the palate, looking anteriorly
        preset: 'rightBuccal',
        fit: ['16', '26'],
        margin: 0.88,
        centerY: 0.46,
        orbit: [-96, -85]
      },
      display: { forces: true, roots: true, gingiva: 40 },
      lines: [
        {
          at: 0.4,
          text: 'Chains run from the screw head to a cleat beside each first molar.'
        },
        {
          at: 6.4,
          text: 'Every pull runs upward and forward, straight through the center of resistance.'
        }
      ]
    },
    {
      id: 'tpa-why',
      label: 'Why the bar — the pull also squeezes the arch inwards',
      stage: 3,
      at: 5.4,
      duration: 11.5,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [2, -2]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Here is why the case needs the bar: the pull also squeezes inwards.'
        },
        {
          at: 6.3,
          text: 'The rigid cross-arch bar resists that squeeze and holds the width.'
        }
      ]
    },
    {
      id: 'fix-morph',
      label: 'True intrusion — molars rise bodily, flare uprights',
      stage: 3,
      motion: 'morph',
      duration: 11.3,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 45 },
      lines: [
        {
          at: 0.4,
          text: 'With the force aimed through the centers of resistance, the molars rise bodily.'
        },
        {
          at: 6.2,
          text: 'The earlier flare uprights, and the vertical excess starts to disappear.'
        }
      ]
    },
    {
      id: 'coils',
      label: 'Force continuity — elastomeric chains become coil springs',
      stage: 4,
      at: 0.2,
      duration: 7.1,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [2, -2]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Between visits the chains are swapped for nickel-titanium coils: the force never fades.'
        }
      ]
    },
    {
      id: 'autorotation-morph',
      label: 'Payoff — counterclockwise mandibular autorotation',
      stage: 4,
      motion: 'morph',
      duration: 10.7,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.88,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 45 },
      lines: [
        {
          at: 0.4,
          text: 'With the vertical excess gone, the mandible rotates upward and forward, closing the bite.'
        },
        { at: 6.8, text: 'The overbite returns without retracting a single incisor.' }
      ]
    },
    {
      id: 'final',
      label: 'Closing couplet — the whole occlusal table moved',
      stage: 5,
      at: 3.1,
      duration: 11.7,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [2, -2]
      },
      lines: [
        { at: 0.5, text: 'True intrusion moves the whole occlusal table, not just one cusp.' },
        {
          at: 5.7,
          text: 'One screw and one rigid bar did what two cheek-side chains could not.'
        }
      ]
    }
  ]
};
