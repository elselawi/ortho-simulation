/**
 * Rotation Wedges — A Cushion Under the Wire · Instagram Reel (9:16, ~113 s)
 *
 * Arabic variant: the user supplied the Arabic transcript (Iraqi/Gulf dialect, dental terms
 * kept in English). The English variant is its translation. Shots, cameras and the clinical
 * scenario are unchanged except for two teaching clarifications: the couple is shown from the
 * occlusal view with the steel tie on the wing pair OPPOSITE the cushion, and the lower incisor
 * example uses the same opposite-wing tie. The redundant lower-incisor overcorrection sentence
 * was removed. Cue starts and shot durations are set so the measured Fish Audio takes fit.
 *
 * Story logic: a finishing case is ready for debond except for residual rotations. Rather than
 * dropping back to a 16 wire, bending the finishing wire, or living with the partial correction
 * and the drag on neighbouring teeth, the rotation wedge supplies a cushion under the wire and a
 * tight stainless steel ligature on the opposite wing, producing a pure first-order force couple.
 * The reel shows overcorrection as a deliberate, reversible step and closes on the lower incisor
 * as a second example.
 *
 *   shot  1  hook: the rotated upper right quadrant                upper occlusal right, wide
 *   shot  2  context: the finishing stage we must protect          3/4 right arch, slow orbit
 *   shot  3  the tempting bend                                     frontal anterior, amber badge
 *   shot  4  morph: partial correction, neighbors zig-zag          upper occlusal right, locked
 *   shot  5  verdict: the bend is not precise enough               upper occlusal right, red badge
 *   shot  6  hinge: the rotation wedge arrives                    3/4 right close, green badge
 *   shot  7  morph: occlusal wedge + opposite-wing steel tie        upper occlusal 12 close, forces
 *   shot  8  payoff: the wire deflects over the wedge              3/4 right close, slow orbit
 *   shot  9  morph: overcorrection, accepted and reversible         upper occlusal right, locked
 *   shot 10  morph: distal wedge and tight tie on the lower incisor lower occlusal 42 close, forces
 *   shot 11  morph: the teeth settle back without rotation          upper occlusal right, locked
 *   shot 12  result: a cushion under the wire did the work          frontal arch, slow orbit
 *
 * Rotations live on the occlusal preset (shots 1, 4, 5, 7, 9, 11), the wedge hardware on the
 * ¾-right close-up (shot 6) and the lower incisor example on its own lower-occlusal view with
 * force vectors (shot 10). Every morph is camera-locked.
 */
export default {
  scenario: 'rotation-wedge-first-order-couple',
  title: 'Rotation Wedges — A Cushion Under the Wire',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice-over (Fish Audio). One pinned voice for every cue. */
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },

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
        { at: 0.4, text: 'بهذي الحالة ما باقي الا نشيل الـ brackets' },
        { at: 4.1, text: 'ولكن لاحظنا انه عدنا شوية rotation بالـ lateral والـ premolar' }
      ]
    },
    {
      id: 'case-context',
      label: 'Context — the finishing stage we must protect',
      stage: 0,
      at: 0.3,
      duration: 9.0,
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
          at: 0.4,
          text:
            'ما ممكن انه نرجع على واير 16 ونخاطر بان نفقد كثير من الامور الي صلحناها والفراغات الي سديناها'
        }
      ]
    },
    {
      id: 'trap-setup',
      label: 'The tempting move — bend the wire',
      stage: 1,
      at: 0.15,
      duration: 5.9,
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
          text: 'ممكن نفكر ان نعمل bend بالـ wire عسى ان تتصلح الـ rotations'
        }
      ]
    },
    {
      id: 'trap-morph',
      label: 'Trial — partial correction, neighbors zig-zag',
      stage: 1,
      motion: 'morph',
      duration: 11.4,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.85,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        { at: 0.4, text: 'وفعلا الـ rotations ممكن تتصلح ولكن ما دائما تجي الـ bend مضبوطة' },
        {
          at: 6.0,
          text: 'وممكن بالـ bend نأثر على الاسنان المجاورة ويصير شوية zig-zag'
        }
      ]
    },
    {
      id: 'bend-verdict',
      label: 'Verdict — the bend is not precise enough',
      stage: 2,
      at: 0.4,
      duration: 6.7,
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
          text: 'ماذا لو كان عدنا طريقة أفضل .. وأدق .. وحتى اقل chair time'
        }
      ]
    },
    {
      id: 'hinge-wedge',
      label: 'Hinge — the rotation wedge arrives',
      stage: 3,
      at: 0.15,
      duration: 11.5,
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
        { at: 0.5, text: 'الطريقة هي ببساطة استخدام الـ rotation wedge.' },
        {
          at: 5.0,
          text: 'هذي تعمل عمل المخدة، وتكون تحت الواير ونستخدم معاها steel ligature wire'
        }
      ]
    },
    {
      id: 'couple-derotate',
      label: 'Trial — occlusal close-up of the wedge and opposite-wing steel tie',
      stage: 3,
      motion: 'morph',
      duration: 13.0,
      camera: {
        preset: 'upperOcclusal',
        fit: ['12'],
        margin: 0.94,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'بالـ rotation الجهة الي طالعة labially نخلي عليها الـ rotation wedge بالـ wings مال bracket'
        },
        {
          at: 7.1,
          text: 'والجهة الي فايتة lingually نربطها بقوة، بالـ steel ligature wire'
        }
      ]
    },
    {
      id: 'no-bend-payoff',
      label: 'Payoff — the wire deflects over the wedge',
      stage: 3,
      at: 7.9,
      duration: 6.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.85,
        centerY: 0.46,
        orbit: [2, -2],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'فـ الواير ينطوي من فوق الـ rotation wedge ويصير عدنا couple of force'
        }
      ]
    },
    {
      id: 'overcorrect-morph',
      label: 'Overcorrection — accepted and reversible',
      stage: 4,
      motion: 'morph',
      duration: 12.8,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'طبعا ممكن جدا، انه يصير عدنا over-correction والـ rotation يصير اكثر مما نحتاج'
        },
        {
          at: 7.0,
          text: 'بس من نشيل الـ rotation wedge راح ترجع الامور طبيعية مثل ما نريدها'
        }
      ]
    },
    {
      id: 'contact-finetune',
      label: 'Fine-tune — lower incisor wedge and opposite-wing tie',
      stage: 5,
      motion: 'morph',
      duration: 14.1,
      camera: {
        preset: 'lowerOcclusal',
        fit: ['42'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'مثال أخر هو هذا الـ lower incisor وضعنا الـ rotation wedge على جهة الـ distal حتى تندفع lingually'
        },
        {
          at: 8.3,
          text: 'وشدينا الـ mesial wings بالواير بـ stainless steel ligature wire'
        }
      ]
    },
    {
      id: 'fiber-settle',
      label: 'Settling — the teeth return without rotation',
      stage: 6,
      motion: 'morph',
      duration: 7.0,
      camera: {
        preset: 'upperOcclusal',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'فنلاحظ الاسنان كعدت بمواقعها الصحيحة بدون rotation'
        }
      ]
    },
    {
      id: 'closing',
      label: 'Result — a cushion under the wire did the work',
      stage: 6,
      at: 5.4,
      duration: 6.8,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [2, -2],
        zoom: [0.99, 1]
      },
      lines: [
        {
          at: 0.5,
          text: 'بدون bend وبدون tricks معقدة، مجرد مخدة تحت الواير صلحت الوضع'
        }
      ]
    }
  ]
};
