/**
 * Arabic variant of the Class II Div 2 — Bite-Turbo Unlock reel.
 *
 * The user-supplied Arabic script (Iraqi dialect, English dental terms) is the source of truth.
 * It is the TTS-optimized revision of the original 17-line script; the wording is used verbatim.
 * The lines map onto the eleven shots of the primary reel, matching the supplied timecodes:
 * two lines inside the ramps, load-path, disclusion, rocking-chair, elastics and final shots.
 *
 * The supplied timecodes were English-paced. The pinned Fish Audio takes of the Arabic lines run
 * longer than some of those windows, so shot durations and the second cue start in each two-line
 * shot were re-fitted to the measured takes: 1.0 s of air for shorter lines, 1.3 s for the long
 * technical lines. No speech is trimmed or sped up.
 *
 * Render + narrate with the variant flag (outputs `…-ar-reel.*` / `…-ar-final.mp4`):
 *   npm run reel -- reels/variants/div2-bite-turbo-unlock.ar.reel.mjs --variant ar
 *   npm run reel:narrate -- reels/variants/div2-bite-turbo-unlock.ar.reel.mjs --variant ar --no-captions
 * then burn RTL captions with video-tools/arabic-captions.py.
 */
import base from '../div2-bite-turbo-unlock.reel.mjs';

const arabic = {
  hook: [
    { at: 0.5, text: 'هذه الحالة Class two, Division two bite بيها مشكلة بالإطباق' }
  ],
  retroclination: [
    {
      at: 0.5,
      text: 'اسنان upper central incisors صاير بيها retroclination، فحابسه اسنان lower incisors وراها بحالة deep overbite.'
    }
  ],
  'first-appointment': [
    {
      at: 0.5,
      text: 'فباول جلسة، نسوي bonding للاسنان الفوق، ونشد واير nickel titanium صغير.'
    }
  ],
  ramps: [
    {
      at: 0.5,
      text: 'ورا اسنان centrals نلزق bite raisers اثنين، إما تكون جاهزة معدنية، او نسويها من الـ composite.'
    },
    {
      at: 9.4,
      text: 'بعدين … نخلي واير reverse curve يسوي leveling عن طريق relative intrusion، يعني يسوي intrusion لاسنان anteriors، ويسوي extrusion لاسنان premolars.'
    }
  ],
  'load-path': [
    {
      at: 0.5,
      text: 'من تجي اسنان lower incisors على هاي ramps، كل قوة الإطباق راح تنقسم الى محورين.'
    },
    {
      at: 8.0,
      text: 'المحور الأول يسوي intrusion لاسنان central incisors، والثاني يسوي proclination.'
    }
  ],
  disclusion: [
    {
      at: 0.5,
      text: 'ومن تنفتح العضة بهاي الطريقة، اسنان posterior teeth راح يصير بيها disclusion، فما تنكسر عدنا الـ lower brackets.'
    },
    {
      at: 10.1,
      text: 'ومن يتخلص من هاي الاعاقة، عظم mandible يتقدم ويعدل مكانه لقدام.'
    }
  ],
  'rocking-chair': [
    {
      at: 0.5,
      text: 'ومثل ما ذكرنا … راح يصير عدنا proclination للـ upper incisors'
    },
    {
      at: 6.2,
      text: 'الـ root apex يرجع palatally كل ما يصير proclination بالـ crown، وهيج يتصحح ميلان Division two.'
    }
  ],
  elastics: [
    {
      at: 0.5,
      text: 'وهسة بعد ما تحولت الحالة الى Class two, Division one، نسوي bonding للفك الاسفل lower arch.'
    },
    {
      at: 8.4,
      text: 'نعلق class two elastics من اسنان canines الى اسنان lower molars.'
    }
  ],
  'lower-bonded': [
    {
      at: 0.5,
      text: 'الـ elastics راح يوجهون الفك حتى يوصل لعلاقة Class one relationship.'
    }
  ],
  settle: [
    {
      at: 0.5,
      text: 'لاحقًا، ممكن نشيل قطع ramps، ونخلي سلك full size rectangular wire حتى ينطينا حركة root torque المطلوبة.'
    }
  ],
  final: [
    {
      at: 0.5,
      text: 'والنتيجة النهائية هي Class one occlusion، ويا normal overbite، وكذلك normal overjet.'
    },
    {
      at: 8.3,
      text: 'طبعا بحسب الـ severity مال الحالة احتمال نعمل extraction او نعمل IPR او نعمل expansion او غيرها.'
    }
  ]
};

/** Video seconds per shot, sized from the measured Fish takes of the lines above. */
const durations = {
  hook: 6.0,
  retroclination: 10.4,
  'first-appointment': 7.1,
  ramps: 21.8,
  'load-path': 14.9,
  disclusion: 16.1,
  'rocking-chair': 14.6,
  elastics: 14.2,
  'lower-bonded': 6.0,
  settle: 9.7,
  final: 17.1
};

export default {
  ...base,
  title: 'Class II Div 2 — فتح الـ Bite بالـ Bite Turbos',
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
