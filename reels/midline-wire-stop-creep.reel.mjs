/**
 * Midline Wire Stop — Round NiTi Creep Without the Flare · Instagram Reel (9:16, ~100 s)
 *
 * Argument of the reel (one sentence): a round NiTi walks around the arch under unilateral
 * forces, cinching both ends stops the walk but flares the incisors, and a midline stop between
 * the central incisor brackets blocks the creep while both distal ends stay free to slide.
 *
 * Shot set follows the clinical grammar:
 *   - the problem is an ARCH-LENGTH/circulation fact → upperOcclusal owns it (shots 1–3),
 *   - the cinch trap is a frontal/symmetry fact (flaring) → frontal owns it (shots 4–6),
 *   - the fix is a piece of hardware between two brackets → a frontal close-up owns its
 *     introduction (shot 7), the occlusal view owns the free sliding (shot 8), and the frontal
 *     close-up returns for the tie-wing contact (shot 9).
 *
 * Verdict grammar: the cinch gets the three signals — narrator says the verdict, amber/red badges,
 * stings in the mix — and "here is the fix" lands as its own hinge line before the technique is
 * described. Morph cameras are frozen (orbit 0, zoom 1); only stills sweep.
 */
export default {
  scenario: 'midline-wire-stop-creep',
  title: 'Midline Wire Stop — Round NiTi Creep Without the Flare',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice used by `npm run reel:narrate` (OpenRouter TTS; one pinned provider voice). */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'hook',
      label: 'Hook — crowded arch on a round superelastic wire',
      stage: 0,
      at: 0,
      duration: 8,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        zoom: [1.05, 1.0]
      },
      lines: [
        {
          at: 0.5,
          text: 'A crowded upper arch is bonded, and a round superelastic wire is engaged to unravel it.'
        }
      ]
    },
    {
      id: 'creep-morph',
      label: 'The wire walks around the arch',
      stage: 1,
      motion: 'morph',
      duration: 10,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperAnterior',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'But a round wire sits in its slot almost friction-free, and chewing on one side walks it around the arch.'
        }
      ]
    },
    {
      id: 'creep-result',
      label: 'Consequence — short on one side, poke on the other',
      stage: 1,
      at: 5.1,
      duration: 9.5,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperAnterior',
        margin: 0.88,
        centerY: 0.45,
        orbit: [-2, 2]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'The wire travels: one end pulls short out of its tube, and the opposite end protrudes painfully into the cheek.'
        }
      ]
    },
    {
      id: 'cinch-plan',
      label: 'The tempting move — cinch both distal ends',
      stage: 2,
      at: 0.1,
      duration: 9,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.8,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [0.97, 0.97]
      },
      display: { forces: true },
      tag: { text: 'THE TEMPTING MOVE', tone: 'warn' },
      lines: [
        {
          at: 0.5,
          text: 'The tempting fix is to cinch both distal ends behind the molar tubes and lock the wire in place.'
        }
      ]
    },
    {
      id: 'cinch-trap-morph',
      label: 'The trap — locked ends push the incisors labially',
      stage: 2,
      motion: 'morph',
      duration: 11,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.8,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'The crowding does unravel, but with both ends locked the reactive force pushes the incisors labially, and they flare.'
        }
      ]
    },
    {
      id: 'trap-verdict',
      label: 'Verdict — cinching trades creep for flare',
      stage: 2,
      at: 5.3,
      duration: 8,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.8,
        centerY: 0.46,
        orbit: [-3, 3]
      },
      display: { forces: true },
      tag: { text: 'CINCH FLARES ANTERIOR', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'The creep is gone, but the price is proclined, flared incisors.'
        }
      ]
    },
    {
      id: 'hinge',
      label: 'The fix — a stop between the central incisors',
      stage: 3,
      at: 0.1,
      duration: 13,
      camera: {
        preset: 'frontal',
        fit: ['11', '21'],
        margin: 0.85,
        centerY: 0.46,
        orbit: [-3, 3],
        zoom: [0.97, 0.97]
      },
      display: { forces: false },
      tag: { text: 'THE MIDLINE STOP', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'The fix is a small stop crimped onto the wire between the central incisor brackets.'
        },
        {
          at: 7.8,
          text: 'A bead of flowable composite cured there does the same job.'
        }
      ]
    },
    {
      id: 'stop-morph',
      label: 'Ends stay free to slide as the arch aligns',
      stage: 3,
      motion: 'morph',
      duration: 10,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperAnterior',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'With the wire anchored at the midline, both distal ends stay free to slide through the molar tubes.'
        }
      ]
    },
    {
      id: 'stop-mechanics',
      label: 'How it holds — butting the mesial tie-wings',
      stage: 3,
      at: 5.9,
      duration: 9.5,
      camera: {
        preset: 'frontal',
        fit: ['11', '21'],
        margin: 0.8,
        centerY: 0.46,
        orbit: [-4, 4]
      },
      display: { forces: false },
      lines: [
        {
          at: 0.4,
          text: 'The stop butts against the mesial tie-wings of both centrals, blocking creep in either direction.'
        }
      ]
    },
    {
      id: 'result-hold',
      label: 'Result — aligned, upright, ends trimmed',
      stage: 4,
      at: 4.4,
      duration: 6.5,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0]
      },
      lines: [
        {
          at: 0.4,
          text: 'The round-wire phase ends with upright incisors, free ends, and no flaring.'
        }
      ]
    },
    {
      id: 'closing',
      label: 'Thesis — anchor at the midline, slide at the ends',
      stage: 4,
      at: 4.4,
      duration: 8,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [3, -1]
      },
      lines: [
        {
          at: 0.5,
          text: 'Anchor the wire at the midline, and let the ends do the sliding.'
        }
      ]
    }
  ]
};
