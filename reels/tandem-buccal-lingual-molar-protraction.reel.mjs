/**
 * Tandem Mechanics — Mandibular Molar Protraction · vertical clinical explainer (~96 s).
 *
 * Argument: a buccal-only mesial pull creates a buccolingual yaw moment; a comparable lingual
 * chain can oppose that yaw, while crown-level tipping and anchorage still require control.
 * The sequence shows the buccal-only rotational side effect, bonds the lingual buttons with chains
 * off, then pairs the two force paths. Lower-occlusal views own rotation and chain-path visibility;
 * a 3/4 view closes with the arch-level anchorage context.
 */
export default {
  scenario: 'tandem-buccal-lingual-molar-protraction',
  title: 'Tandem Mechanics — Mandibular Molar Protraction',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.7,
  fadeOut: 0.7,

  // Fish Audio pinned voice used for this Arabic narration.
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },

  shots: [
    {
      id: 'hook',
      label: 'Opening — lower right extraction space',
      stage: 0,
      at: 2.6,
      duration: 8,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.88,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'هذي الحالة تعاني من فقدان الـ premolar الثاني وقررنا نجيب الـ molar حتى يسد الفراغ'
        }
      ]
    },
    {
      id: 'working-wire',
      label: 'Rigid rectangular stainless-steel working wire',
      stage: 1,
      at: 2.9,
      duration: 7,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.88,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'فالفكرة كانت هي ان نستخدم واير stainless steel حتى لا يصير عدنا tipping او rotation'
        }
      ]
    },
    {
      id: 'buccal-only-setup',
      label: 'The tempting move — buccal chain only',
      stage: 2,
      at: 0.2,
      duration: 7.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      tag: { text: 'THE BUCCAL-ONLY PULL', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: 'وشدينا الـ buccal tube بالبراكيت مال الـ premolar من خلال power chain'
        }
      ]
    },
    {
      id: 'buccal-only-morph',
      label: 'Buccal-only pull — the molar rotates mesiolingually',
      stage: 2,
      motion: 'morph',
      duration: 10.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 55 },
      lines: [
        {
          at: 0.4,
          text: 'وعلى الرغم من انه استخدمنا واير steel .. راح يصير عدنا rotation لانه القوة جاية بمستوى buccal بالنسبة للـ center of resistance'
        }
      ]
    },
    {
      id: 'buccal-only-result',
      label: 'Verdict — uncontrolled inward rotation',
      stage: 2,
      at: 5.3,
      duration: 10.3,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 55 },
      tag: { text: 'UNCONTROLLED ROTATION', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'فابسط interplay بين ال buccal tube والواير راح يصير بيها rotation واذا استخدمنا واير أكبر راح يصير عدنا friction اكثر'
        }
      ]
    },
    {
      id: 'bond-buttons',
      label: 'Correction begins — matched lingual buttons, chains off',
      stage: 3,
      at: 1.9,
      duration: 8,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.88,
        centerY: 0.48,
        orbit: [-22, 0],
        zoom: [1, 1]
      },
      display: { gingiva: 75 },
      tag: { text: 'ADD THE LINGUAL PAIR', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'الحل هو ان نسلط نفس القوة بنفس المقدار على جهة الـ lingual من خلال وضع lingual button'
        }
      ]
    },
    {
      id: 'lingual-counter-moment',
      label: 'Lingual chain alone — opposite side of resistance',
      stage: 4,
      at: 2.5,
      duration: 8,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [-22, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 55 },
      lines: [
        {
          at: 0.4,
          text: 'فراح يصير عدنا سحب على الجهتين ٫٫ من جهة الـ buccal ومن جهة الـ lingual'
        }
      ]
    },
    {
      id: 'tandem-forces',
      label: 'Tandem setup — parallel buccal and lingual chains',
      stage: 5,
      at: 0.2,
      duration: 8.6,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [-22, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 55 },
      lines: [
        {
          at: 0.4,
          text: 'فاذا كانت القوتين متساوية او على الاقل متقاربة، راح يصير عدنا protraction وما يصير عدنا rotation'
        }
      ]
    },
    {
      id: 'tandem-morph',
      label: 'Tandem protraction — translation with less spin',
      stage: 5,
      motion: 'morph',
      duration: 14.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: false, gingiva: 80 },
      lines: [
        {
          at: 0.4,
          text: 'ولكن لازم ايضا نمنع الـ mesial tipping ونستخدم واير steel قوي، مو اقل من 18x25. كذلك من نخلي buccal tube على الـ seven فهذا راح يساعد بمنع الـ mesial tipping'
        }
      ]
    },
    {
      id: 'tandem-result',
      label: 'Result — first molar advances into the extraction space',
      stage: 5,
      at: 5.3,
      duration: 9,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: false, gingiva: 80 },
      lines: [
        {
          at: 0.4,
          text: 'فلازم نبقى نتابع الوضع، ونتأكد انه ما صار tipping وأنه movement عتصير اقرب ما يكون للـ bodily movement'
        }
      ]
    },
    {
      id: 'anchorage-context',
      label: 'Arch-level context — the premolar still takes reaction',
      stage: 5,
      at: 5.3,
      duration: 10,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.91,
        centerY: 0.46,
        orbit: [1, -1],
        zoom: [1, 1]
      },
      display: { forces: true, gingiva: 100 },
      lines: [
        {
          at: 0.4,
          text: 'لا ننسى ايضا ان نربط الـ five بباقي الـ arch حتى لا يصيرله retraction او loss of anchorage. او ممكن نستخدم miniscrew'
        }
      ]
    },
    {
      id: 'finish',
      label: 'Finish — passive wire holds the protracted molar',
      stage: 6,
      at: 2.3,
      duration: 9,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.91,
        centerY: 0.46,
        orbit: [1, -1],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'هذي الطريقة نسميها الـ tandem mechanics وهي طريقة مستخدمة بكثرة وفعالة في الـ molar protraction'
        }
      ]
    }
  ]
};
