import base from '../plan-beyond-alignment.reel.mjs';

/**
 * Arabic narration supplied by the user. The clinical wording and Iraqi dialect are preserved.
 * The requested wording changes are applied: "أي سن راح يتغلب على البقية" and
 * "لكل force system" (without "نطبقو"). The obvious "cheif complain" / "chief complain"
 * spellings are corrected to "chief complaint".
 *
 * The original long cause and wire-sequence sentences are kept as single TTS units so the
 * narrator stays in one register; the following Class Three and crown-endpoint shots are
 * silent visual beats. Other long sentences are split without changing their words.
 * Burned captions use Arabic RTL shaping.
 */
const entries = [
  { text: 'سؤال يتبادر الى ذهننا… أشون نبني خطة علاجية مناسبة ومتكاملة؟', duration: 6.8 },
  { text: 'أول شي نسويه هو أن نسأل المريض اكثر من مرة وأكثر من سؤال، مثلا: شنو الي يريد يسويه؟', duration: 8.3 },
  { text: 'وشنو مشكلته الأساسية؟ وكيف يريد اسنانه بالنهاية؟ حتى نحدد الـ chief complaint وناخذ صورة عن سبب قدوم المريض للعيادة.', duration: 10.1 },
  { text: 'من نعرف الـ chief complaint لازم نعرف ايضا شنو الي سبب هذي المشكلة؟ وكيف ممكن تأثرت بالـ habits والعمر والاطباق وما الى ذلك', duration: 10.6 },
  { text: null, duration: 2.8 },
  { text: 'من نبني الخطة العلاجية أول شي نتخيل كيف راح تتأثر الحالة لو شدينا وايرات ١٢ و ١٤ و ١٦ واشون راح تتعدل الـ crowns ؟', duration: 11.2 },
  { text: null, duration: 3.3 },
  { text: 'ونتخيل أيضا … من تتعدل الـ crowns شنو الـ side effects الي نسببها نتيجة التعديل؟ هل راح نسبب roller coaster مثلا؟ لو راح نسبب protrusion ؟ لو flaring ؟', duration: 12.8 },
  { text: null, duration: 2.2 },
  { text: 'نتخيل أيضا … أشون نحسن من الـ engagement مال arch wire sequence … فمثلا نحتاج steel ligature wire ببعض الاسنان؟', duration: 9.8 },
  { text: 'نحتاج lace back ببعض الاسنان؟', duration: 3.2 },
  { text: 'ونفكر أيضا … أي من المشاكل الـ archwire sequence ممكن ما يعدلها؟ مثلا الـ spacing ؟', duration: 7.7 },
  { text: 'او الـ class three ؟', duration: 2.9 },
  { text: 'وأي من المشاكل الـ arch wire sequence راح يفاقمها؟', duration: 4.6 },
  { text: 'طيب فلنفرض كملنا الـ archwire sequence؟ شنو الخطة الي بعدها؟', duration: 5.6 },
  { text: 'هل نسوي extraction ؟', duration: 2.5 },
  { text: 'لو IPR ؟', duration: 2.5 },
  { text: 'هل نخلي box elastic؟ طبعا هذا يعتمد على حسب المشاكل الي تبقى بعد الـ arch wire sequence او المشاكل الي راح يفاقمها الـ arch wire sequence.', duration: 11.7 },
  { text: 'نفكر أيضا بالـ anchorage … هل نسوي absolute anchorage من خلال mini screws ؟', duration: 6.7 },
  { text: 'أي قوة نطبقها لازم نفكر بـ بالاتجاه مالتها واشون راح تأثر… ممكن نتخيل الأسنان مثل العصا مغروزين بـ تربة، واحنا نحركهم ونسلط قوة عليهم.', duration: 13.3 },
  { text: 'في كل حركة نخطط لعملها وفي كل force mechanic لازم نفكر بالـ root parallelism ونفكر بالـ root surface area واي سن راح يتغلب على البقية', duration: 11.8 },
  { text: 'أهم مهارة نبنيها في العيادة من خلال علاج حالة بعد حالة هو أن نتوقع الـ side effects لكل force system … حتى نقدر نمنع الـ side effects او نبني force system بأقل side effects ممكنة', duration: 15.4 }
];

export default {
  ...base,
  title: 'كيف نبني خطة علاجية؟ — خطة لكل حالة خطوة بخطوة',
  shots: base.shots.map((shot, index) => {
    const entry = entries[index];
    return {
      ...shot,
      duration: entry.duration,
      lines: entry.text ? [{ at: 0.3, text: entry.text }] : []
    };
  })
};
