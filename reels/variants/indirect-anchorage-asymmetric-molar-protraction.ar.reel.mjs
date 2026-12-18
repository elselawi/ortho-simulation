/**
 * Arabic narration variant of Indirect Anchorage — Asymmetric Molar Protraction.
 *
 * The wording, dialect and English dental terms are the user-supplied Arabic script for this
 * video. The only edit is the obvious slip `molar protection` → `molar protraction` in line 4.
 * The 13 supplied lines map in order to the 13 narrated shots; the two tandem beats (12–13)
 * describe the new lingual-button/buccal+lingual-chain stages added to the scenario. The
 * silent shots (lingual buttons bands-off, final arch, final midline) carry no narration.
 *
 * The English variant is the translation in the primary plan; both share this measured board.
 * Every shot duration and cue start was fitted to the raw Fish Audio take (0.4 s lead, at
 * least 0.5 s of air beyond the measured end) so no line is clipped or sped up. Arabic
 * captions use video-tools/arabic-captions.py (RTL PNG overlay), not the narrator's ASS.
 *
 *   npm run reel -- reels/variants/indirect-anchorage-asymmetric-molar-protraction.ar.reel.mjs --variant ar
 *   npm run reel:narrate -- reels/variants/indirect-anchorage-asymmetric-molar-protraction.ar.reel.mjs --variant ar --no-captions
 */
import base from '../indirect-anchorage-asymmetric-molar-protraction.reel.mjs';

const arabic = {
  hook: [
    {
      at: 0.4,
      text: 'فلنفرض، بهذه الحالة أنه ردنا نسوي molar protraction، يعني نسحب الـ second molar بمكان الـ first molar'
    }
  ],
  'trap-setup': [
    {
      at: 0.4,
      text: 'أول شي ممكن نفكر بيه، هو أن نمد power chain من الـ premolar الى الـ second molar'
    }
  ],
  'trap-morph': [
    {
      at: 0.4,
      text:
        'الي راح يصير هو أن راح يلتقي الـ premolar بالـ molar بالوسط، يعني الـ premolar يرجع للخلف، لنصف المسافة والـ molar يتقدم فقط نصف المسافة'
    }
  ],
  'verdict-frontal': [
    {
      at: 0.4,
      text:
        'طبعًا هذي مو الطريقة الصحيحة حتى نسوي molar protraction، لانه صار عدنا mesial tipping للـ premolar وصار عدنا lingual tipping للـ incisors وحتى الـ midline تغير'
    }
  ],
  hinge: [
    {
      at: 0.4,
      text: 'الحل هو أن نضيف Miniscrew حتى نحصل على absolute anchorage'
    }
  ],
  'splint-macro': [
    {
      at: 0.4,
      text:
        'هذي الزرعة نخليها بين الـ canine والـ first premolar (لأنه هذه المكان safe) ونربطها بـ ligature wire بالـ canine والـ first premolar بالطريقة الموضحة بالرسم'
    }
  ],
  'chain-route': [
    {
      at: 0.4,
      text: 'أما الـ power chain … فنخليها تمتد من الـ second molar الى الـ canine'
    }
  ],
  mechanics: [
    {
      at: 0.4,
      text:
        'وضروري أن نربط الـ canine بـ steel ligature wire حتى لا يصير بيه rotation ونستخدم واير stainless steel لا يقل عن 18x25'
    }
  ],
  'recovery-morph': [
    {
      at: 0.4,
      text:
        'الحركة راح تكون purely على molars بدون ما تتحرك الأسنان الأمامية وبدون ما يتحرك الـ canine أو الـ premolars'
    }
  ],
  'midline-result': [
    {
      at: 0.4,
      text: 'فما يصير عدنا أي side effects على الـ incisors او على الـ midline'
    }
  ],
  'protraction-morph': [
    {
      at: 0.4,
      text: 'وإذا شدينا الـ power chain على الـ third molar، فممكن يجي مع الـ second molar أيضا'
    }
  ],
  'tandem-buttons': [],
  'tandem-forces': [
    {
      at: 0.4,
      text:
        'ممكن أيضا أن نضيف tandem mechanics مثل ما تكلمنا بـ video سابق، فنخلي lingual button على الـ molars وعلى الـ first premolar حتى نسحب من الجهتين بدون rotation'
    }
  ],
  'tandem-morph': [
    {
      at: 0.4,
      text:
        'هذه الطريقة هي أفضل طريقة لحل الـ molar protraction بدون ما نأثر على الـ midline ونحقق من خلالها حركة bodily movement فقط للـ molars'
    }
  ],
  'final-arch': [],
  'final-midline': []
};

export default {
  ...base,
  shots: base.shots.map((shot) => {
    const lines = arabic[shot.id];
    if (lines === undefined) throw new Error(`Arabic reel has no mapping for shot "${shot.id}"`);
    return { ...shot, lines };
  })
};
