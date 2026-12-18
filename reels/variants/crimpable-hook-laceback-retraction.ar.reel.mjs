import base from '../crimpable-hook-laceback-retraction.reel.mjs';

/**
 * Arabic narration supplied by the user. The wording, Iraqi dialect and English dental
 * terminology are preserved; two typos were corrected: line 2 (`علمتنا` → `عملناه`, "we did it")
 * and line 12 (`المقطع العرض` → `المقطع العرضي`, "cross-section"). The supplied provisional
 * timecodes belonged to the old laceback reel, so the windows are re-fitted to the measured Fish
 * takes while keeping the same 15-shot structure as the revised English reel (including the
 * reset beat).
 *
 * On-screen verdict badges stay in English because the renderer only accepts A-Z / 0-9 /
 * space / hyphen in badge text; they are visual signposts, not a caption track.
 */
const arabicLines = {
  case: [
    {
      at: 0.5,
      text: 'بهذي الحالة كملنا الـ leveling والـ alignment وعملنا extraction حتى نصلح الـ protrusion'
    }
  ],
  extractions: [
    {
      at: 0.5,
      text: 'القلع عملناه على الجهتين، قلعنا الـ first premolar الـ left والـ right'
    }
  ],
  'trap-setup': [
    {
      at: 0.5,
      text: 'الخطأ الممكن أن نسويه هو ان نمد power chain من الـ molar الى الـ canine'
    }
  ],
  'force-line': [
    {
      at: 0.5,
      text: 'ليش هذا خطأ؟ سببين: الأول انه الـ force راح تكون coronal للـ center of resistance والثاني أيضا انه الـ force راح تكون buccal للـ center of resistance'
    }
  ],
  'trap-morph': [
    {
      at: 0.4,
      text: 'فكون الـ force راح تكون buccal راح يصير عدنا rotation'
    }
  ],
  'trap-verdict': [
    {
      at: 0.5,
      text: 'وكون الـ force راح تكون coronal راح يصير عدنا tipping وما راح نحصل على sliding او bodily movement'
    }
  ],
  reset: [],
  hinge: [
    {
      at: 0.5,
      text: 'الحل هو: ان نستخدم stainless steel ligature wire مع crimpable hook'
    }
  ],
  'ligature-close': [
    {
      at: 0.5,
      text: 'الـ stainless steel ligature wire يمسك الـ canine بقوة على الواير'
    }
  ],
  'slide-morph': [
    {
      at: 0.4,
      text: 'فـ الـ canine اذا ديتحرك راح ينجبر ان يمشي مع الواير ويستخدم الواير مثل السكة يمشي عليها.'
    }
  ],
  'hook-cr': [
    {
      at: 0.4,
      text: 'اما الـ crimpable hook … يرفع مستوى تطبيق القوة اقرب للـ center of resistance'
    }
  ],
  'steel-wire': [
    {
      at: 0.4,
      text: 'وبإستخدام واير قوي stainless steel بقياس 18x25 او 19x25 راح تقل عدنا فرصة الـ tipping'
    }
  ],
  'ligature-rotation': [
    {
      at: 0.4,
      text: 'لاحظ استخدامنا لـ wire المقطع العرضي مالته يساوي ٢٥ مع استخدام الـ ligature واير يمنع أيضًا اي فرصة للـ rotation'
    }
  ],
  friction: [
    {
      at: 0.4,
      text: 'واستخدامنا للـ stainless steel بدلا من الـ Nickel titanium والـ TMA يقلل من الـ friction أيضًا فنحصل على حركة أسرع'
    }
  ],
  final: [
    {
      at: 0.5,
      text: 'بهذا الـ force system نكدر نضمن حركة اقرب ما يمكن ان تكون للـ bodily movement'
    }
  ]
};

/**
 * Arabic cue windows are re-fitted to the measured Fish takes. They follow the user's original
 * line-by-line pacing where it still fits the revised 15-shot reel, and widen the shots that
 * carry the long technical lines (notably the 25 cross-section / rotation line).
 */
const durations = {
  case: 7.3,
  extractions: 7.3,
  'trap-setup': 8.2,
  'force-line': 12.2,
  'trap-morph': 6.0,
  'trap-verdict': 8.4,
  reset: 2.0,
  hinge: 7.0,
  'ligature-close': 6.4,
  'slide-morph': 8.0,
  'hook-cr': 6.8,
  'steel-wire': 10.8,
  'ligature-rotation': 10.5,
  friction: 9.2,
  final: 7.8
};

export default {
  ...base,
  title: 'Crimpable Hook + Steel Ligature — سحب الـ canine بتحكم',
  shots: base.shots.map((shot) => ({
    ...shot,
    duration: durations[shot.id],
    lines: arabicLines[shot.id] ?? []
  }))
};
