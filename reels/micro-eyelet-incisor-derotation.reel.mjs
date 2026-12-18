/**
 * Micro-eyelet severe lower-incisor rotation — Arabic primary plan.
 *
 * Source: the user supplied Iraqi-Arabic transcript (dental terms kept in English).
 * The plan splits the long "tooth comes out / real bracket" and "real bracket / steel
 * ligature" sentences into separate cues at their natural clauses so the picture can
 * change with the sentence. Only obvious spellings were corrected:
 *   eyelit → eyelet, علدخول → عالدخول. The user's requested wording changes are applied too:
 *   نكدر → نقدر, كدرنا → قدرنا, نعبرو → نجتازو, ثم نشك → ثم ندخل, and the wire is spoken as "12"
 *   (the common orthodontic shorthand for 0.012 inch).
 *
 * Story:
 *   s0  31 is 55° rotated and unbracketed; there is no lower archwire.
 *   s1  a micro-eyelet is bonded on the labial surface.
 *   s2  a continuous lower 12 NiTi archwire runs bracket-to-bracket from 47 to 37; it bows
 *       labially mesially and lingually distally while threading through the 31 eyelet.
 *   s3  the threaded continuous 12 NiTi arch unwinds the severe rotation to an 18° residual.
 *   s4  the eyelet is removed; a real bracket is bonded at that residual.
 *   s5  a stainless-steel figure-8 ligature finishes the residual rotation.
 *   s6  finishing tie removed; aligned passive steel arches.
 * Prescribed poses and arrows are teaching geometry, not a material or biological solver.
 */
export default {
  scenario: 'micro-eyelet-incisor-derotation',
  title: 'Micro-eyelet — 12 NiTi Tie, Then a Steel Ligature',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },
  shots: [
    {
      id: 'severe-rotation', label: 'Hook — severe lower-incisor rotation, no bracket',
      stage: 0, at: 0, duration: 8.4, motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: ['43', '42', '41', '31', '32', '33'], margin: 0.86, centerY: 0.45, orbit: [-2, 2], zoom: [1.02, 1] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'هذا الـ lower incisor صاير بيه rotation كلش قوي .. بحيث ما عدنا مجال حتى ان نخلي bracket' }]
    },
    {
      id: 'no-wire-engagement', label: 'Problem — even the smallest wire cannot be engaged',
      stage: 0, at: 0, duration: 9.6, motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: ['41', '31', '32'], margin: 0.94, centerY: 0.45, orbit: [0, 0] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'وحتى لو قدرنا ان نخلي bracket فما راح نقدر ان ندخل حتى ولو اصغر واير من الـ incisor الي يمو عليه' }]
    },
    {
      id: 'deflection-limit', label: 'The trap — forced wire deflection and permanent deformation',
      stage: 0, at: 0, duration: 12.2, motion: 'still',
      camera: { preset: 'threeQuarterLeft', fit: ['43', '42', '41', '31', '32', '33'], margin: 0.84, centerY: 0.46, orbit: [2, -2] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      tag: { text: 'PERMANENT DEFORMATION', tone: 'wrong' },
      lines: [{ at: 0.5, text: 'واذا اجبرنا الواير عالدخول بقوة .. ما نستفاد شي لانه الـ wire deflection بيه limit معين ومن نجتازو نكون سببنا permanent deformation' }]
    },
    {
      id: 'eyelet-solution', label: 'The solution — a micro-eyelet on the labial surface',
      stage: 1, at: 2.1, duration: 9.0, motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: ['41', '31', '32'], margin: 0.96, centerY: 0.45, orbit: [0, 0] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      tag: { text: 'MICRO-EYELET', tone: 'right' },
      lines: [{ at: 0.5, text: 'زين … الحل شنو؟ الحل هو انه نخلي eyelet على اعمق مكان بالـ labial surface مالتو' }]
    },
    {
      id: 'niti-tie-engaged', label: 'Stage 2 — continuous lower 12 NiTi arch threaded through the eyelet',
      stage: 2, at: 2.3, duration: 9.4, motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: ['47', '46', '45', '44', '43', '42', '41', '31', '32', '33', '34', '35', '36', '37'], margin: 0.9, centerY: 0.45, orbit: [0, 0] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      tag: { text: 'NiTi TIE', tone: 'right' },
      lines: [{ at: 0.5, text: 'ثم ندخل واير Nickel titanium قياس 12 من داخل هذا الـ eyelet والى باقي الاسنان' }]
    },
    {
      id: 'light-continuous', label: 'Mechanics — mesial-labial and distal-lingual bows around the threaded eyelet',
      stage: 2, at: 2.3, duration: 8.0, motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: ['41', '31', '32'], margin: 0.95, centerY: 0.45, orbit: [1, -1] },
      display: { forces: true, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'الـ deflection بهاي الحالة ما راح يكون كلش severe والقوة راح تكون light و continuous' }]
    },
    {
      id: 'derotation', label: 'Morph — the continuous 12 NiTi arch unwinds the severe rotation',
      stage: 3, at: 0, duration: 5.2, motion: 'morph',
      camera: { preset: 'lowerOcclusal', fit: ['41', '31', '32'], margin: 0.95, centerY: 0.45, orbit: [0, 0] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'فبالتالي راح يبرز هذا السن الي فايت لي جوا' }]
    },
    {
      id: 'clearance', label: 'Stage 4 — clearance achieved; bond the real bracket',
      stage: 4, at: 2.1, duration: 5.0, motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: ['41', '31', '32'], margin: 0.94, centerY: 0.45, orbit: [0, 0] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'ويصير عدنا clearance كافي انه نخلي bracket حقيقي' }]
    },
    {
      id: 'bracket-ready', label: 'Real bracket in place — residual rotation remains',
      stage: 4, at: 2.1, duration: 3.8, motion: 'still',
      camera: { preset: 'threeQuarterLeft', fit: ['43', '42', '41', '31', '32', '33'], margin: 0.84, centerY: 0.46, orbit: [-2, 2] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'ومن نكون خلينا bracket حقيقي' }]
    },
    {
      id: 'ligature-finish', label: 'Stage 5 — stainless-steel ligature finishes the residual rotation',
      stage: 5, at: 0, duration: 7.2, motion: 'morph',
      camera: { preset: 'lowerOcclusal', fit: ['41', '31', '32'], margin: 0.94, centerY: 0.45, orbit: [0, 0] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      tag: { text: 'SS LIGATURE FINISH', tone: 'right' },
      lines: [{ at: 0.5, text: 'نقدر نخلي ligature wire يكون stainless steel فيصلح ما تبقى من الـ rotation' }]
    },
    {
      id: 'alternative-method', label: 'Alternatives — labial and lingual buttons with opposing forces (narrated, not installed)',
      stage: 6, at: 2.1, duration: 10.2, motion: 'still',
      camera: { preset: 'threeQuarterLeft', fit: ['43', '42', '41', '31', '32', '33'], margin: 0.84, centerY: 0.46, orbit: [0, 0] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      tag: { text: 'ALTERNATIVE METHOD', tone: 'warn' },
      lines: [{ at: 0.5, text: 'اكو طرق اخرى لتصليح هذا الوضع مثل ان نخلي buttons واحد labial والثاني lingual ونشدهم بقوة متعاكسة' }]
    },
    {
      id: 'no-forced-deflection', label: 'Rule — never place the bracket or wire where the tooth cannot tolerate it',
      stage: 6, at: 2.1, duration: 10.2, motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: ['43', '42', '41', '31', '32', '33'], margin: 0.88, centerY: 0.45, orbit: [2, -2] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [
        { at: 0.5, text: 'كل الطرق ممكنة…' },
        { at: 2.4, text: 'اهم شي لا نخلي bracket بمكان ما يتحملها ولا نسوي wire deflection يسببلنا permanent damage' }
      ]
    },
    {
      id: 'common-in-crowding', label: 'Closing context — severe lower anterior rotations are common in crowding',
      stage: 6, at: 2.1, duration: 8.4, motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: 'lowerAnterior', margin: 0.9, centerY: 0.45, orbit: [-3, 3], zoom: [1.04, 1.0] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'علما انه الـ severe rotations بالـ lower anterior teeth جدا common ونشوفها باغلب حالات الـ crowding' }]
    }
  ]
};
