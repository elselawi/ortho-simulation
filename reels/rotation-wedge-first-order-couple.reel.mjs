/**
 * Rotation Wedges — First-Order Couples Without Offset Bends · Instagram Reel (9:16, ~107 s)
 *
 * Story logic: the teaching point is that a compressible cushion and a tight tie can rotate a
 * tooth without bending the wire. The reel opens on the rotated upper right quadrant of a
 * finishing case (an occlusal fact — the rotation is the story), establishes the finishing-stage
 * context from the labial, walks the offset-bend trap (partial correction, neighbors dragged,
 * bench time), then introduces the rotation wedge — slip-on sleeve or tie-on module — and shows
 * the couple doing pure derotation, overcorrection before debond, and contact fine-tuning, and
 * closes on the fibers spending the overcorrection.
 *
 *   shot  1  hook: the rotated upper right quadrant                upper occlusal right, wide
 *   shot  2  context: finishing stage, full-size steel             3/4 right arch, slow orbit
 *   shot  3  the tempting offset bend                              frontal anterior, amber badge
 *   shot  4  morph: partial correction, neighbors twist            upper occlusal right, locked
 *   shot  5  verdict: a third of the rotation, twice the work      upper occlusal right, red badge
 *   shot  6  hinge: the rotation wedge arrives                     3/4 right close, green badge
 *   shot  7  morph: wedge push + rigid SS O-tie push = rotation    3/4 right close, forces, locked
 *   shot  8  payoff: the wire bows, couple on the bracket alone    3/4 right close, slow orbit
 *   shot  9  morph: overcorrection past ideal                      upper occlusal right, locked
 *   shot 10  morph: distal-wing wedge fine-tunes the contact       lower occlusal right, forces, locked
 *   shot 11  morph: fibers spend the overcorrection                upper occlusal right, locked
 *   shot 12  result: the whole arch on the unbent wire             frontal arch, slow orbit
 *
 * Narration is one continuous argument; each line picks up the previous line's thread. The couple
 * is explained in both directions — the wedge pushes the prominent wing lingually while the rigid
 * stainless steel O-tie pushes the opposite wing labially — and the wire bow over the cushion is
 * the visible hinge between them. Rotations live on the occlusal preset (shots 1, 4, 5, 9, 11),
 * the wedge hardware lives on the ¾-right close-ups (shots 6, 7, 8), and the lower contact beat
 * gets its own lower-occlusal view with force vectors (shot 10). The morphs are camera-locked — a
 * moving camera would turn a small derotation into parallax. The two active-mechanics ¾ shots
 * (7, 8) share one focus, margin and framing family with the hinge (6) so the beats compare
 * like-for-like.
 *
 * Verdict grammar: the offset bend is framed as the tempting move (amber), judged in red only
 * after the trial morph has shown the neighbors twisting, and the green hinge lands with the
 * spoken "here is the fix" before the wedge is described.
 */
export default {
  scenario: 'rotation-wedge-first-order-couple',
  title: 'Rotation Wedges — First-Order Couples Without Offset Bends',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice-over (OpenRouter TTS). One pinned voice for every cue. */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'hook-rotation',
      label: 'Hook — the rotated upper right quadrant',
      stage: 0,
      at: 0.3,
      duration: 9.3,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.88,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1]
      },
      lines: [
        { at: 0.4, text: 'A finishing case, one visit from debond.' },
        { at: 3.7, text: 'But the upper right lateral and first premolar still sit rotated.' }
      ]
    },
    {
      id: 'case-context',
      label: 'Context — finishing stage on full-size steel',
      stage: 0,
      at: 0.3,
      duration: 5.6,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-3, 2],
        zoom: [1.03, 1]
      },
      lines: [
        { at: 0.4, text: 'Full-size steel is engaged, and every space is closed.' }
      ]
    },
    {
      id: 'trap-setup',
      label: 'The tempting move — bend offsets into the wire',
      stage: 1,
      at: 0.15,
      duration: 6.8,
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.82,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      tag: { text: 'THE OFFSET BEND', tone: 'warn' },
      lines: [
        {
          at: 0.5,
          text: 'The tempting move is to bend first-order offsets into the finishing wire.'
        }
      ]
    },
    {
      id: 'trap-morph',
      label: 'Trial — partial correction, neighbors twist',
      stage: 1,
      motion: 'morph',
      duration: 11.0,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.85,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        { at: 0.4, text: 'The bend rotates the tooth, but it flexes the whole wire.' },
        { at: 5.8, text: 'So the neighbors twist with it, and the arch form zig-zags.' }
      ]
    },
    {
      id: 'bend-verdict',
      label: 'Verdict — a third of the rotation, twice the work',
      stage: 2,
      at: 0.4,
      duration: 7.9,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.88,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      tag: { text: 'BENDS DRAG THE NEIGHBORS', tone: 'wrong' },
      lines: [
        {
          at: 0.5,
          text: 'A third of the rotation, twice the bench time, and the neighbors are out of line.'
        }
      ]
    },
    {
      id: 'hinge-wedge',
      label: 'Hinge — the rotation wedge arrives',
      stage: 3,
      at: 0.15,
      duration: 10.7,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.85,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1]
      },
      tag: { text: 'THE ROTATION WEDGE', tone: 'right' },
      lines: [
        { at: 0.5, text: 'Here is the fix: a small compressible polyurethane rotation wedge.' },
        { at: 5.3, text: 'It slips over one tie-wing, or arrives pre-tied on a steel ligature.' }
      ]
    },
    {
      id: 'couple-derotate',
      label: 'Trial — wedge push plus rigid O-tie push, pure rotation',
      stage: 3,
      motion: 'morph',
      duration: 12.0,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.85,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Seated between the wire and the prominent wing, the wedge pushes it lingually.'
        },
        { at: 6.3, text: 'A rigid stainless steel O-tie ligates the opposite wing, pushing it labially.' }
      ]
    },
    {
      id: 'no-bend-payoff',
      label: 'Payoff — the wire bows, the couple works alone',
      stage: 3,
      at: 7.9,
      duration: 6.8,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.85,
        centerY: 0.46,
        orbit: [2, -2],
        zoom: [1, 1]
      },
      lines: [
        { at: 0.4, text: 'The wire bows over the cushion, and the couple works with no offset bend.' }
      ]
    },
    {
      id: 'overcorrect-morph',
      label: 'Overcorrection — past ideal before debond',
      stage: 4,
      motion: 'morph',
      duration: 10.0,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        { at: 0.4, text: 'Before debond, fresh wedges drive each rotation past ideal.' },
        { at: 5.3, text: 'The overshoot absorbs the relapse of the supracrestal gingival fibers.' }
      ]
    },
    {
      id: 'contact-finetune',
      label: 'Fine-tune — distal-wing wedge and O-tie on the lower lateral',
      stage: 5,
      motion: 'morph',
      duration: 13.0,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'On the lower incisor, the wedge seats on the distal wing, pushing it lingually.'
        },
        {
          at: 6.7,
          text: 'The rigid steel O-tie pushes the other side labially, seating the tight contact.'
        }
      ]
    },
    {
      id: 'fiber-settle',
      label: 'Settling — the fibers spend the overcorrection',
      stage: 6,
      motion: 'morph',
      duration: 11.4,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        { at: 0.4, text: 'At debond the wedges come off, and the fibers pull the overcorrection back.' },
        { at: 6.5, text: 'The teeth settle onto ideal, not into their old rotations.' }
      ]
    },
    {
      id: 'closing',
      label: 'Result — the whole arch on the unbent wire',
      stage: 6,
      at: 5.4,
      duration: 6.9,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [2, -2],
        zoom: [0.99, 1]
      },
      lines: [
        { at: 0.5, text: 'No bend, no spring, a cushion and a tight tie did the work.' }
      ]
    }
  ]
};
