/**
 * Arabic variant of the Deep Bite — TAD Anterior Intrusion reel.
 *
 * The user-supplied Arabic script (Iraqi dialect, English dental terms) is the source of truth.
 * Its 13 numbered lines map onto the eleven shots of the primary reel exactly as the supplied
 * timecodes suggest: two lines inside the leveling shot (5 + 6) and two inside the TAD mechanics
 * shot (8 + 9). The obvious "deepqbite" typo is corrected to "deep bite", line 6 is the
 * requested shortened prompt "ما هو الحل الصحيح ...", and line 13 uses the corrected
 * feminine form "هذه الطريقة".
 *
 * Fish Audio takes for this script are longer than the original English takes, so the shot
 * durations (and the second cue inside a two-line shot) were extended after measuring the pinned
 * voice. That keeps every cue inside its own window; no speech is trimmed or sped up.
 *
 * Gingiva transparency and root visibility are display settings, not clinical scenario-DSL fields.
 * They are set once in the plan's top-level `display` block so every shot inherits the same
 * slightly transparent gum (65 % opacity) and shows the roots; shots that override forces keep
 * those values through the plan's normal `display` merge.
 *
 * Render + narrate with the variant flag (outputs `…-ar-reel.*` / `…-ar-final.mp4`):
 *   npm run reel -- reels/variants/deep-bite-tad-anterior-intrusion.ar.reel.mjs --variant ar
 *   npm run reel:narrate -- reels/variants/deep-bite-tad-anterior-intrusion.ar.reel.mjs --variant ar --no-captions
 */
import base from '../deep-bite-tad-anterior-intrusion.reel.mjs';

const arabic = {
  hook: [
    {
      at: 0.5,
      text:
        'هذي الحالة تعاني من deep bite ومثل ما نلاحظ: الـ upper incisors تغطي الـ lower incisors أكثر من الطبيعي'
    }
  ],
  overlap: [
    {
      at: 0.4,
      text:
        'هذا يسبب ابتسامة غير صحية ومنظر غير جميل وينطي انطباع عن تقدم الفك العلوي حتى وإن كان الفك العلوي غير متقدم'
    }
  ],
  protrusion: [
    {
      at: 0.4,
      text:
        'فنلاحظ بالـ profile view عمق الـ deep bite وكيف انه المشكلة تضاعفت بسبب الـ extrusion الي بالـ lower teeth'
    }
  ],
  'curve-of-spee': [
    {
      at: 0.4,
      text: 'واذا ننظر للفك الاسفل من جهة الـ occlusal راح نلاحظ انه عدنا retruded curve of spee'
    }
  ],
  leveling: [
    {
      at: 0.5,
      text: 'اذا سوينا leveling و alignment راح تتعدل الاسنان ولكن مشكلة الـ deep bite تبقى'
    },
    { at: 7.5, text: 'ما هو الحل الصحيح ...' }
  ],
  'tad-plan': [
    {
      at: 0.4,
      text:
        'الحل هو ان نخلي زرعات miniscrews اثنين … على كل جهة وحدة … بين جذر الـ lateral وجذر الـ canine'
    }
  ],
  'tad-mechanics': [
    {
      at: 0.4,
      text: 'وبعدين نمد power chain من الـ miniscrews الى الواير بين الـ central والـ lateral'
    },
    {
      at: 8.0,
      text:
        'القوى راح تكون بيها أكثر من محور… تقريبا نصف القوى راح تكون intrusion وربعها يكون retrusive والربع الاخير راح يكون flaring'
    }
  ],
  intrusion: [
    {
      at: 0.5,
      text:
        'حتى نبقي فقط على الـ intrusion والـ retrusion ونمنع الـ flaring ممكن نخلي power chain يمتد من الـ molar الى الـ molar'
    }
  ],
  'phase-two': [
    {
      at: 0.5,
      text:
        'عادة نخلي الـ miniscrews وهذا الـ force system لثلاث جلسات على مدى ثلاث أشهر … نبدأ من واير 18x25 steel ثم واير 19x25 steel لمدى شهرين'
    }
  ],
  finishing: [
    {
      at: 0.5,
      text:
        'اما بالنسبة للفك السفلي .. فممكن نخلي reverse curve of spee wire (بس مو أكثر من شهر واحد) أو واير Rectangular TMA حتى يعدل الوضع'
    }
  ],
  final: [
    {
      at: 0.6,
      text: 'كثير أكو طرق لحل الـ deep bite ولكن هذه الطريقة (بحسب تجربتي) هي الأفضل والأسرع.'
    }
  ]
};

/** Video seconds per shot, sized from the measured Fish takes of the lines above. */
const durations = {
  hook: 9.0,
  overlap: 10.2,
  protrusion: 9.0,
  'curve-of-spee': 7.7,
  leveling: 10.6,
  'tad-plan': 9.3,
  'tad-mechanics': 18.4,
  intrusion: 10.3,
  'phase-two': 13.9,
  finishing: 11.7,
  final: 8.0
};

/** One framing improvement for the Arabic/English board: show both miniscrews at once. */
const cameras = {
  'tad-plan': { preset: 'frontal', fit: 'upperAnterior', margin: 0.86, centerY: 0.46 }
};

export default {
  ...base,
  title: 'علاج الـ Deep Bite — Intrusion للأسنان الأمامية بالـ TAD',
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },
  /** Slightly transparent gingiva with visible roots throughout the reel (inherited by every shot). */
  display: { ...(base.display ?? {}), gingiva: 65, roots: true },
  shots: base.shots.map((shot) => {
    const lines = arabic[shot.id];
    const duration = durations[shot.id];
    if (!lines || duration === undefined) {
      throw new Error(`Arabic reel plan has no mapping for shot "${shot.id}"`);
    }
    return {
      ...shot,
      ...(cameras[shot.id] ? { camera: { ...shot.camera, ...cameras[shot.id] } } : {}),
      duration,
      lines
    };
  })
};
