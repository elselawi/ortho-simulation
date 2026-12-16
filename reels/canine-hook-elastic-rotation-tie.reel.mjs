/**
 * Canine Hook, Class II Elastic — O-Ring Spin vs. Steel Tie · Instagram Reel (9:16, ~87 s)
 *
 * Story logic: the elastic hook gives the canine a useful distal line of action, but that line is
 * labial to the center of resistance, so the crown wants to rotate around its long axis. The
 * ligature decides whether that rotation is allowed. The reel opens on the Class II canine, shows
 * the elastic line, morphs through the O-ring failure and its verdict, then resets to the
 * starting condition and holds on the rigid 0.010-inch steel ligature and its anti-rotation
 * couple before the same elastic translates the canine into a Class I sagittal position with
 * the starting rotation held.
 *
 *   shot 1  the Class II canine, O-ring ligated         3/4 right segment, still
 *   shot 2  the elastic line at the labial hook         3/4 right segment, forces on
 *   shot 3  morph: the O-ring lets it spin              upper occlusal canine, camera-locked
 *   shot 4  verdict: pink O-ring, wing flare            frontal canine close-up, red badge
 *   shot 5  hinge: reset to start; the rigid steel tie   frontal canine close-up, green badge
 *   shot 6  the couple: wire to both slot bases         upper occlusal canine, forces on
 *   shot 7  morph: translation, rotation held           upper occlusal canine, camera-locked
 *   shot 8  result: Class I sagittal, still tied        upper occlusal canine, fixed
 *   shot 9  final canine in Class I sagittal, elastic off  3/4 right segment, slow orbit
 *
 * Verdict grammar: the O-ring is framed as the tempting shortcut (amber), judged in red only after
 * the spin morph, and the green hinge lands with the spoken "here is the fix" before the steel tie
 * is described. The rotation lives on the occlusal preset; the tie-wing detail lives on the same
 * frontal canine close-up before and after the ligature swap. The active-mechanics occlusal shots
 * (3, 6, 7 and 8) share one focus and margin so the failed and corrected geometry compare
 * like-for-like.
 */

export default {
  scenario: 'canine-hook-elastic-rotation-tie',
  title: 'Canine Hook, Class II Elastic — O-Ring Spin vs. Steel Tie',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Direct Fish Audio TTS with one pinned voice model (reference_id). */
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },

  shots: [
    {
      id: 'class-two-canine',
      label: 'Hook — the upper right canine sits mesial',
      stage: 0,
      at: 0.1,
      duration: 7.6,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '15', '43', '44', '45'],
        margin: 0.8,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1.02, 1.0]
      },
      lines: [
        {
          at: 0.5,
          text: 'نشوف هذا الـ canine جاي الى الامام بالنسبة لموضعه الطبيعي ونريد نرجعو'
        }
      ]
    },
    {
      id: 'elastic-line',
      label: 'The Class II elastic and its line of action',
      stage: 1,
      at: 0.1,
      duration: 8.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '43', '44'],
        margin: 0.8,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1.02, 1.0]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'فنمد لاستيك من نوع Class Two من الـ hook مال canine إلى الـ molar.'
        }
      ]
    },
    {
      id: 'oring-spin',
      label: 'Trap — the O-ring lets the canine spin',
      stage: 2,
      motion: 'morph',
      duration: 13.4,
      camera: {
        preset: 'upperOcclusal',
        fit: ['13', '14'],
        margin: 0.68,
        centerY: 0.46,
        // A 25-degree buccal-occlusal yaw keeps the canine and its bracket clear of the palate.
        orbit: [-25, -25],
        zoom: [1, 1]
      },
      tag: { text: 'O-RING LETS IT SPIN', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: 'اتجاه قوة شد اللاستيك راح يكون امام الـ center of resistance.'
        },
        {
          at: 7.0,
          text: 'لذلك يسببلنا دوران بالـ canine وما اكو شي يمنع هذا الدوران.'
        }
      ]
    },
    {
      id: 'spin-verdict',
      label: 'Verdict — mesial wing labial, distal surface palatal',
      stage: 2,
      at: 5.9,
      duration: 10.5,
      camera: {
        preset: 'frontal',
        fit: ['13', '14'],
        margin: 0.65,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      tag: { text: 'SPIN NOT SLIDE', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'فنشوف الـ mesial side يروح labial، والـ distal surface يروح palatal.'
        },
        {
          at: 6.8,
          text: 'اصبح عدنا دوران وليس sliding او انزلاق'
        }
      ]
    },
    {
      id: 'steel-tie-hinge',
      label: 'Hinge — reset to start; the rigid steel ligature replaces the O-ring',
      stage: 3,
      at: 0.1,
      duration: 4.2,
      camera: {
        preset: 'frontal',
        fit: ['13', '14'],
        margin: 0.65,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      tag: { text: 'RESET — RIGID STEEL TIE', tone: 'right' },
      lines: [
        {
          at: 0.5,
          text: 'الحل هو نخلي stainless steel ligature wire.'
        }
      ]
    },
    {
      id: 'anti-rotation-couple',
      label: 'The couple — wire seated at both slot bases',
      stage: 3,
      at: 0.1,
      duration: 12,
      camera: {
        preset: 'upperOcclusal',
        fit: ['13', '14'],
        margin: 0.68,
        centerY: 0.46,
        orbit: [-25, -25],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'فيثبّت الـ wire إلى قاعدة الـ slots مال الـ bracket.'
        },
        {
          at: 7.0,
          text: 'معدن على معدن يمنع الدوران ويقلل الاحتكاك'
        }
      ]
    },
    {
      id: 'translation',
      label: 'Morph — translation with the starting rotation held',
      stage: 4,
      motion: 'morph',
      duration: 12,
      camera: {
        preset: 'upperOcclusal',
        fit: ['13', '14'],
        margin: 0.68,
        centerY: 0.46,
        orbit: [-25, -25],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'والقوى حتى وان كانت بنفس الاتجاه السابق هسة ما رح تسبب دوران.'
        },
        {
          at: 5.8,
          text: 'فينتقل الـ crown على طول الـ arch form دون دوران او rotation.'
        }
      ]
    },
    {
      id: 'translation-result',
      label: 'Result — Class I sagittal position, rotation held',
      stage: 4,
      at: 5.9,
      duration: 7,
      camera: {
        preset: 'upperOcclusal',
        fit: ['13', '14'],
        margin: 0.68,
        centerY: 0.46,
        orbit: [-25, -25],
        zoom: [1.03, 1.0]
      },
      lines: [
        {
          at: 0.5,
          text: 'السبب هو انه بدلنا الـ ligature elastic بـ ligature wire.'
        }
      ]
    },
    {
      id: 'final',
      label: 'Final — elastic off; the starting rotation is held',
      stage: 5,
      at: 0.1,
      duration: 12,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '43', '44'],
        margin: 0.8,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1.02, 1.0]
      },
      lines: [
        {
          at: 0.4,
          text: 'فعمل الواير عمل سكة والـ ligature wire أجبر الـ crown ان يمشي بهاي السكة.'
        },
        {
          at: 7.6,
          text: 'فمنعنا الـ rotation وصار عدنا pure sliding.'
        }
      ]
    }
  ]
};
