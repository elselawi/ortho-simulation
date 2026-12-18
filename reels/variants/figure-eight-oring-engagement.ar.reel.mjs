/**
 * Arabic narration variant of Figure-Eight O-Ring — Iraqi Arabic source, with the supplied
 * dental terms kept in English. The 15 supplied lines map in order to the 14 shots of the
 * revised reel; three visual-only companions add frontal coverage without adding narration.
 * The wording, dialect and clinical claims stay as supplied, except line 8 now ends with
 * `figure of eight` as requested. De-rotation retains the supplied single-R spelling.
 *
 * The primary English master and its original voice-over remain untouched. This plan writes
 * its own -ar-reel.* timeline and -ar-final.mp4. The first pass uses one pinned Fish voice.
 * Durations and second-line offsets are fitted to the measured final Fish takes, with at least
 * half a second of air before the next cue. Speech is neither cut nor sped up. The English
 * variant inherits this shared board and the same measured timing gate.
 * The Arabic RTL captions use video-tools/arabic-captions.py, not the narrator's ASS burn.
 */
import base from '../figure-eight-oring-engagement.reel.mjs';

const arabic = {
  'hook-residual': [
    { at: 0.5, text: 'في بعض الحالات، نلاحظ انه الـ rotations مثل هذا الـ lateral ما تتصلح مثل ما نريد' }
  ],
  'context-wire': [
    { at: 0.5, text: 'خصوصا اذا كان نستخدم standard edgewise brackets مو self-ligating' }
  ],
  'why-stalls': [
    { at: 0.5, text: 'فأحيانا قوة الـ wire تغلب الـ ligature elastic' }
  ],
  'unseated-frontal': [],
  'stall-morph': [
    { at: 0.5, text: 'فحسب نوعية ومنشأ الـ ligature elastic، ممكن ما تسلط قوة كبيرة بحيث تجبر الواير ان يدخل داخل الـ slot' },
    { at: 10.500, text: 'فبالتالي ما يصير عدنا couple of force كافي لان يسبب de-rotation' }
  ],
  'stall-verdict': [
    { at: 0.5, text: 'وإذا انتقلنا الى الواير الأكبر، نفس المشكلة راح تبقى، بل تصير بعد أصعب للـ elastic أن يسبب دوران' }
  ],
  'larger-wire-frontal': [],
  'hinge-twist': [
    { at: 0.5, text: 'الحل البسيط، بدون ما نستخدم auxillaries كثيرة هو بإستخدام الـ ligature elastic نفسها' },
    { at: 7.333, text: 'فبدل ما نشدها على شكل O-tie، ممكن نشدها على شكل figure of eight' }
  ],
  'twist-mechanics': [
    { at: 0.5, text: 'فبالتالي راح تضب أكثر .. وتسلط قوة أكبر على الـ wire' }
  ],
  'fig8-morph': [
    { at: 0.5, text: 'بهذه الطريقة، نحصل على three points of contact وحدة mesial، وحدة distal، وحدة بالوسط' },
    { at: 8.367, text: 'فبينما الوسط تبقي الواير مشدود بقوة، الـ mesial والـ distal تعملنا couple of force' }
  ],
  'seated-payoff': [
    { at: 0.5, text: 'طبعًا اكو طرق أخرى… قد تكون أكثر فعالية… مثل إستخدام الـ steel ligature wire أو إضافة buttons أو غيرها' }
  ],
  'seated-frontal': [],
  'working-wire-morph': [
    { at: 0.5, text: 'بس هذي الطريقة ممكن أن تكون مفيدة في حالة أن الـ rotation بسيطة والـ ligature elastic بيها مرونة أكثر من اللازم' },
    { at: 9.733, text: 'ممكن أن تفيدنا الـ figure of eight ligation أيضا بالـ torque… بالوايرات الكبيرة، حتى نجبر الواير يدخل بالكامل داخل الـ slot' }
  ],
  closing: [
    { at: 0.5, text: 'بس خلي ببالك انه إستخدام الـ figure of eight ligation يزيد الـ friction، فحاول أن لا تستخدمها من يكون عندك sliding movements' }
  ]
};

/** Shared video seconds per shot, fitted to frame resolution against both language plans. */
const durations = {
  'hook-residual': 7.867,
  'context-wire': 7.000,
  'why-stalls': 5.033,
  'unseated-frontal': 3.500,
  'stall-morph': 16.400,
  'stall-verdict': 10.200,
  'larger-wire-frontal': 3.500,
  'hinge-twist': 17.167,
  'twist-mechanics': 6.700,
  'fig8-morph': 17.700,
  'seated-payoff': 10.467,
  'seated-frontal': 3.500,
  'working-wire-morph': 19.617,
  closing: 10.467
};

export default {
  ...base,
  title: 'Figure-Eight O-Ring — Tight Engagement to Finish Stubborn Rotations',
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },
  shots: base.shots.map((shot) => {
    const lines = arabic[shot.id];
    const duration = durations[shot.id];
    if (!lines || duration === undefined) {
      throw new Error(`Arabic reel has no mapping for shot "${shot.id}"`);
    }
    // Fade only at the true reel ends, not into the appended narration windows. Preserve the
    // base shot's scenario `at`: it selects the clinical pose, not the narration lead-in.
    const ending = shot.id === base.shots[base.shots.length - 1] ? { fadeOut: base.fadeOut } : {};
    return { ...shot, ...ending, duration, lines };
  })
};
