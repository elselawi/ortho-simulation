/**
 * Crimpable Hook + Steel Ligature — Controlled Canine Retraction · Instagram Reel (9:16, ~104 s)
 *
 * Story logic: the teaching point is WHERE the distalizing force is applied and what holds the
 * crown on the wire. The reel shows the tempting bracket-level chain, judges the rotation and
 * tipping it produces, then releases the trial and overtly resets the canines to the starting
 * end-on position before introducing the correct setup: a crimpable hook on the base wire and a
 * steel ligature tying the canine bracket to the archwire. The same setup then slides the canine
 * distally from that clean baseline.
 *
 *   shot 1  the case: working wire, end-on canines       3/4 right arch, wide
 *   shot 2  the extraction spaces, occlusal              upper occlusal, wide
 *   shot 3  the tempting bracket-level chain + vector    3/4 right close, forces on, amber badge
 *   shot 4  the force line, coronal and buccal to CR     3/4 right close, forces + root x-ray
 *   shot 5  morph: rotation instead of sliding           upper occlusal, forces on, camera locked
 *   shot 6  verdict: tipping, not retraction             3/4 right close, forces + root x-ray, red badge
 *   shot 7  reset: canines back to the starting pose     3/4 right close, green RESET badge
 *   shot 8  hinge: hook + steel ligature + chain         3/4 right close, forces on, green badge
 *   shot 9  the ligature close-up                        upper occlusal right
 *   shot 10 morph: the canine slides along the wire       upper occlusal, camera locked
 *   shot 11 hook vs bracket line at the CR               3/4 right close, forces + root x-ray
 *   shot 12 the strong 19x25 stainless steel base wire   3/4 right close, forces + root x-ray
 *   shot 13 ligature wire holds the crown to the wire     upper occlusal right
 *   shot 14 stainless steel keeps friction low           3/4 right close, forces + root x-ray
 *   shot 15 final: bodily movement, upright canine        upper occlusal arch, slow orbit
 *
 * Narration is the English translation of the supplied Arabic script, kept in the same teaching
 * order. The Arabic line timings were used as the pacing guide; English takes were budgeted
 * individually so no cue overruns its window. The root x-ray (roots: true, gingiva: 40) is a
 * display-only cutaway used on the force and result shots.
 *
 * Verdict grammar: the bracket-level chain is framed as the tempting shortcut (amber), judged in
 * red only after the trial morph has shown the spin and tip, the reset is its own green beat, and
 * the green hinge lands with the spoken "the solution is..." before the parts are walked through.
 */
export default {
  scenario: 'crimpable-hook-laceback-retraction',
  title: 'Crimpable Hook + Steel Ligature — Controlled Canine Retraction',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice for `npm run reel:narrate` — the series default Fish Audio voice. */
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },

  shots: [
    {
      id: 'case',
      label: 'Case — leveling and alignment complete, extractions for the protrusion',
      stage: 0,
      at: 0.5,
      duration: 7,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-3, 2],
        zoom: [1.03, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'Leveling and alignment are complete, and the extractions are done to correct the protrusion.'
        }
      ]
    },
    {
      id: 'extractions',
      label: 'Extraction — both upper first premolars removed',
      stage: 0,
      at: 0.5,
      duration: 6.6,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'Both sides were extracted: the upper right and left first premolars.'
        }
      ]
    },
    {
      id: 'trap-setup',
      label: 'The tempting shortcut — chain from the molar to the labial canine bracket',
      stage: 1,
      at: 0.1,
      duration: 7.4,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      tag: { text: 'THE TEMPTING SHORTCUT', tone: 'warn' },
      lines: [
        {
          at: 0.5,
          text: 'The mistake is to run a power chain from the molar to the canine.'
        }
      ]
    },
    {
      id: 'force-line',
      label: 'Why it fails — the force is coronal and buccal to the center of resistance',
      stage: 1,
      at: 0.2,
      duration: 8.4,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 40 },
      lines: [
        {
          at: 0.5,
          text: 'Why is that a mistake? The force is coronal and buccal to the center of resistance.'
        }
      ]
    },
    {
      id: 'trap-morph',
      label: 'Morph — the buccal force produces rotation',
      stage: 1,
      motion: 'morph',
      duration: 6,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Buccal to the center of resistance, the force produces rotation.'
        }
      ]
    },
    {
      id: 'trap-verdict',
      label: 'Verdict — the coronal position tips the crown, not sliding it',
      stage: 2,
      at: 0.5,
      duration: 7.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 40 },
      tag: { text: 'ROTATION NOT RETRACTION', tone: 'wrong' },
      lines: [
        {
          at: 0.5,
          text: 'The coronal position tips the crown, so there is no sliding or bodily movement.'
        }
      ]
    },
    {
      id: 'reset',
      label: 'Reset — the trial is discarded, canines back to the starting end-on position',
      stage: 3,
      at: 1.9,
      duration: 2,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1]
      },
      display: { forces: false },
      tag: { text: 'RESET TO START', tone: 'right' }
    },
    {
      id: 'hinge',
      label: 'Hinge — reset baseline; crimpable hook, steel ligature and chain',
      stage: 4,
      at: 0.1,
      duration: 7,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      tag: { text: 'THE SOLUTION', tone: 'right' },
      lines: [
        {
          at: 0.5,
          text: 'The solution is to use a stainless steel ligature wire with a crimpable hook.'
        }
      ]
    },
    {
      id: 'ligature-close',
      label: 'The ligature — steel wire holds the canine firmly on the archwire',
      stage: 4,
      at: 0.5,
      duration: 6.4,
      camera: {
        preset: 'upperOcclusal',
        fit: ['13', '15', '16'],
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'The stainless steel ligature wire holds the canine firmly against the archwire.'
        }
      ]
    },
    {
      id: 'slide-morph',
      label: 'Morph — from the reset pose the canine slides along the wire like a track',
      stage: 5,
      motion: 'morph',
      duration: 8,
      camera: {
        preset: 'upperOcclusal',
        fit: ['13', '15', '16'],
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'So when the canine moves, it is forced to slide along the wire like a track.'
        }
      ]
    },
    {
      id: 'hook-cr',
      label: 'The hook lowers the force line toward the center of resistance',
      stage: 5,
      at: 5.7,
      duration: 6.8,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 40 },
      lines: [
        {
          at: 0.4,
          text: 'The crimpable hook brings the force closer to the center of resistance.'
        }
      ]
    },
    {
      id: 'steel-wire',
      label: 'The strong stainless steel base wire — 18x25 or 19x25 — limits tipping',
      stage: 5,
      at: 5.7,
      duration: 8.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 40 },
      lines: [
        {
          at: 0.4,
          text: 'A strong 18 by 25 or 19 by 25 stainless steel wire reduces the chance of tipping.'
        }
      ]
    },
    {
      id: 'ligature-rotation',
      label: 'The 25 cross-section and the ligature wire prevent rotation',
      stage: 5,
      at: 5.7,
      duration: 6.6,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [2, -2],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'The wire cross-section is 25, and the ligature wire also prevents rotation.'
        }
      ]
    },
    {
      id: 'friction',
      label: 'Stainless steel instead of NiTi or TMA — less friction, faster movement',
      stage: 5,
      at: 5.7,
      duration: 9.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 40 },
      lines: [
        {
          at: 0.4,
          text: 'Using stainless steel instead of nickel-titanium and TMA also reduces friction, giving faster movement.'
        }
      ]
    },
    {
      id: 'final',
      label: 'Final — this force system gives movement as close as possible to bodily movement',
      stage: 6,
      at: 0.5,
      duration: 7,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [2, -2],
        zoom: [0.99, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.5,
          text: 'With this force system, we get movement as close as possible to bodily movement.'
        }
      ]
    }
  ]
};
