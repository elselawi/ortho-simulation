/**
 * Arabic variant of the Early Class II — light elastics reel.
 *
 * The user-supplied Arabic script (Iraqi dialect, English dental terms) is the source of truth.
 * Its 16 lines map onto the eleven shots of the primary reel in order. The only spelling fix is
 * the obvious "alignement" → "alignment" in line 13; the clinical wording and dialect are
 * unchanged.
 *
 * Fish Audio takes for the Arabic script were measured with the pinned voice. The shot durations
 * and the second cue inside each two-line shot are fitted to those takes, leaving at least ~0.9 s
 * of air after every cue, so no speech is trimmed or sped up. The reel runs 152.5 s.
 *
 * Render + narrate with the variant flag (outputs `…-ar-reel.*` / `…-ar-final.mp4`):
 *   npm run reel -- reels/variants/early-class-ii-light-elastics.ar.reel.mjs --variant ar
 *   npm run reel:narrate -- reels/variants/early-class-ii-light-elastics.ar.reel.mjs --variant ar --no-captions
 *
 * Then burn the RTL captions with video-tools/arabic-captions.py (libass reverses Arabic).
 */
import base from '../early-class-ii-light-elastics.reel.mjs';

const arabic = {
  problem: [
    {
      at: 0.3,
      text: 'أحيانا قد لا نحتاج ان ننتظر الى ان نكمل الـ leveling and alignment حتى نخلي الـ class two elastics'
    },
    {
      at: 8.7,
      text:
        'إذا نبدأ بيهم سوية … الـ sagittal correction إضافة الى الـ leveling and alignment قد نختصر على نفسنا وعلى المراجع أشهر من المتابعة'
    }
  ],
  unlock: [
    {
      at: 0.3,
      text: 'أول شي نسويه هو bite raisers بسيطة على الـ posterior حتى تعمللنا dis-occlusion'
    }
  ],
  'light-system': [
    {
      at: 0.3,
      text:
        'مع ما رفعنا ألإطباق … نخلي الـ class two elastics … تكون short و light وتمتد من الـ canine الـ upper الى الـ lower molar'
    },
    {
      at: 11.8,
      text: 'عادة نستخدم لاستيك بحجم ٣ على ١٦ وبقوة 3.5 Oz'
    }
  ],
  dose: [
    {
      at: 0.3,
      text: 'يعني تقريبا نطبق ٨٠ غرام الى ١٠٠ غرام من القوة'
    }
  ],
  ties: [
    {
      at: 0.3,
      text:
        'وإذا استخدمنا self ligating brackets من النوع الـ passive أو إذا استخدمنا brackets عادية مع loose ligature wire يكون افضل حتى نقلل الـ friction'
    }
  ],
  concurrent: [
    {
      at: 0.3,
      text:
        'الي راح يصير هو انه من يبدأ الـ alignment فالـ elastics راح تخلي الـ retrusive movements تتغلب على الـ protrusive movements بالـ upper arch'
    },
    {
      at: 10.7,
      text:
        'فكل حركة راح تكون بإتجاه الـ retrusion بالنسبة للـ upper arch وراح تكون protrusive بالنسبة للـ lower arch'
    }
  ],
  continue: [
    {
      at: 0.3,
      text:
        'حتى لا يصير عدنا tipping لازم نبقي القوة خفيفة لحد ما نعبر الواير قياس ١٦ الى أن نصل قياس ١٨ ممكن نخلي ٥ Oz'
    },
    {
      at: 11.2,
      text:
        'اذا استعجلنا وطبقنا قوة أكبر راح نواجه مشاكل مثل الـ uncontrolled tipping والـ uncontrolled rotation'
    }
  ],
  monitor: [
    {
      at: 0.3,
      text:
        'ويجب ان نبقى نتابع الـ vertical component للقوة .. فممكن نسبب molar extrusion وممكن نسبب incisor retroclination أكثر من المطلوب٫'
    }
  ],
  transition: [
    {
      at: 0.3,
      text:
        'ومن نكمل الـ leveling and alignment وننتقل الى وايرات rectangular أو الى وايرات stainless steel نكدر نضيف elastics أكثر أو نزيد من القوة'
    }
  ],
  rigid: [
    {
      at: 0.3,
      text:
        'شنو الفائدة من استخدمنا الـ class two elastics بوقت مبكر جدًا؟ بشكل واضح: الـ elastics فضلت بعض الحركات على البعض الأخر'
    }
  ],
  payoff: [
    {
      at: 0.3,
      text: 'عدا انه في بداية التقويم، عادة ما يكون المراجع متعاون أكثر وملتزم أكثر بالتعليمات'
    },
    {
      at: 8.2,
      text: 'فبهذه الطريقة اختصرنا أشهر من المتابعة والعلاج وحلينا أكثر من مشكلة في وقت واحد'
    }
  ]
};

/** Video seconds per shot, fitted to the measured Fish takes of the lines above. */
const durations = {
  problem: 19.6,
  unlock: 7.2,
  'light-system': 18.4,
  dose: 6.0,
  ties: 11.5,
  concurrent: 18.8,
  continue: 20.2,
  monitor: 11.1,
  transition: 11.3,
  rigid: 11.8,
  payoff: 16.6
};

export default {
  ...base,
  title: 'تصحيح الـ Class Two مبكرًا — elastics خفيفة مع الـ alignment',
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
      throw new Error(`Arabic reel plan has no mapping for shot "${shot.id}"`);
    }
    return { ...shot, duration, lines };
  })
};
