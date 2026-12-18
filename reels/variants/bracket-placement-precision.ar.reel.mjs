import base from '../bracket-placement-precision.reel.mjs';

/**
 * Arabic narration supplied by the user. The wording, Iraqi dialect and English dental
 * terminology are preserved exactly. The reel timing is re-fitted to the measured Fish takes
 * once the supplied windows are checked (the Arabic lines are longer than the original English
 * lines, so the user's provisional timecodes are not held if they cause overlapping speech).
 *
 * The two user-supplied SVGs are overlaid after narration/captions by
 * `reels/assets/bracket-placement-precision/compose.mjs`:
 *   - positioning gauge while the gauge is discussed
 *   - indirect bonding tray while the tray is discussed
 */
const arabicLines = {
  hook: [
    {
      at: 0.4,
      text: 'أول خطوة بالتقويم هي الـ bracketing أو الـ bonding … وهي أهم خطوة والي راح يعتمد عليها كل شغلنا اللاحق'
    },
    {
      at: 9.3,
      text: 'فالبراكيت راح تسلط قوة بتأثير الـ prescription مالتها ولكن التأثير الأكبر والأهم هو اختيارنا للـ bracket position'
    }
  ],
  'bond-protocol': [
    {
      at: 0.4,
      text: 'الطريقة ببساطة هي أن نخلي الـ bracket بالوسط … وسط الـ mesio-distal ووسط الـ apico-coronal'
    },
    {
      at: 8.6,
      text: 'وإتجاه الـ bracket يكون موازي للـ long axis مال الـ crown'
    }
  ],
  'vertical-height': [
    {
      at: 0.4,
      text: 'ممكن نستخدم positioning gauge حتى يساعدنا في بعض الأحيان وخصوصا على الـ anterior teeth'
    }
  ],
  'occlusal-mirror': [
    {
      at: 0.4,
      text: 'لا ننسى ان ننظر الى الـ brackets من جهة الـ occlusal حتى نشوف موضع الـ bracket باتجاه الـ mesial والـ distal'
    }
  ],
  'angulated-bracket': [
    {
      at: 0.4,
      text: 'اما النظر الى الـ bracket من جهة الـ facial فيساعدنا اكثر شي بتحديد الـ apical والـ coronal وبتحديد الـ long axis'
    }
  ],
  'pad-seating': [
    {
      at: 0.4,
      text: 'ولا ننسى ان ندقق بكمية الـ adhesive الي صايرة جوا الـ bracket لازم تكون متساوية على كل الاسنان ولازم تكون flush بكل الزوايا'
    }
  ],
  'light-wire-expression': [
    {
      at: 0.4,
      text: 'أي خطأ ممكن يسببلنا rotation او tipping او torque احنا ما كنا مخططين انه يصير'
    }
  ],
  'compensating-bends': [
    {
      at: 0.4,
      text: 'وممكن نضطر ان نسوي bends بكل الوايرات اللاحقة ويزيد علينا الـ chair time والـ bend ما دائما يجي مضبوط'
    }
  ],
  'early-root-check': [
    {
      at: 0.4,
      text: 'بعض الاطباء … ياخذ OPG radiograph حتى بس يتأكد من موضع الـ brackets'
    }
  ],
  reset: [
    {
      at: 0.4,
      text: 'واذا اكتشفنا انه اكو خلل او خطأ … ضروري نغير الـ brackets باقرب فرصة حتى لا تتراكم علينا المشاكل ونخسر وقت اضافي'
    }
  ],
  'flat-finish': [
    {
      at: 0.4,
      text: 'اكتشاف الخطأ قد يكون بمنتصف العلاج … لا بأس … أيضا فكر بتغيير الـ brackets والعودة الى واير اصغر افضل من الـ bending'
    }
  ],
  final: [
    {
      at: 0.4,
      text: 'لهذا السبب بعض الاطباء يستخدم الـ digital bonding tray او indirect bonding tray'
    },
    {
      at: 7.5,
      text: 'خلي ببالك … ما نقدر نصل لافضل finishing ولـ root parallelism مضبوط اذا كان عدنا خطأ بالـ bracket positioning'
    }
  ]
};

/**
 * Measured Fish takes of the supplied Arabic script (15 cues, 110.2 s of speech). Each line owns
 * a window of at least measured + 0.8 s; where the English pacing estimate is more conservative
 * the window is widened, so `reel:check` stays clean as well. Total video: 129.9 s.
 */
const durations = {
  hook: 18.5,
  'bond-protocol': 13.7,
  'vertical-height': 7.2,
  'occlusal-mirror': 9.7,
  'angulated-bracket': 9.7,
  'pad-seating': 10.7,
  'light-wire-expression': 7.2,
  'compensating-bends': 9.0,
  'early-root-check': 6.8,
  reset: 10.2,
  'flat-finish': 10.5,
  final: 16.7
};

export default {
  ...base,
  title: 'دقة موضع الـ bracket — اربطه صح وخلي الواير مستقيم',
  shots: base.shots.map((shot) => ({
    ...shot,
    duration: durations[shot.id],
    lines: arabicLines[shot.id]
  }))
};
