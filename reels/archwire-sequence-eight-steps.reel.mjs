/**
 * The Archwire Ladder — Eight Steps from Chaos to Settling · Instagram Reel (9:16, ~159.4 s)
 *
 * Arabic variant: the user's Iraqi-Arabic transcript replaces the English lines, with the
 * shot durations and cue starts re-timed to the measured Fish Audio takes (see
 * references/arabic-narration-and-captions.md). Visual structure, cameras and stages are
 * unchanged; only the narration clock is longer.
 *
 * Story logic (one argument): severe crowding is corrected by a LADDER of eight wires, each rung
 * doing one biomechanical job before the next begins. The hook names the ladder; steps one to
 * three walk the round-wire rungs (unraveling, primary alignment, secondary alignment until the
 * slots line up passively); step four is the hinge to rectangle with the skip-danger spoken
 * ("skipping rungs spikes stiffness exponentially — a hyalinized ligament stalls the case");
 * steps five to eight finish the ladder (bulk torque, sliding slop + chain, near-full TMA
 * engagement, round-steel settling); the payoff states the thesis and notes that a 0.018" slot
 * runs the same ladder one size down. Every line picks up a thread from the line before it:
 * "that passive engagement", "so the chain closes", "the ladder did the work".
 *
 * Camera logic:
 *  - threeQuarterRight + arch owns the opening maze and the settling elastics (buccal hardware
 *    crossing the bite reads best in ¾ with both arches in frame).
 *  - upperOcclusal + arch owns the unraveling morphs: rotations, displacements and arch form are
 *    occlusal facts.
 *  - frontal + anterior owns the last round-wire beat (tips clearing is a frontal fact) and the
 *    chain consolidation: the power chain spans the labial surfaces, so an occlusal view would
 *    hide the very hardware the narration names.
 *  - overjet + arch with x-ray roots owns every torque beat: the labiolingual couple stays in
 *    plane in profile and the roots being moved are on screen.
 *  - No verdict badges: the reel is a demonstration, not a judgement — the skip-danger lives in
 *    the narration alone.
 */

export default {
  scenario: 'archwire-sequence-eight-steps',
  title: 'The Archwire Ladder — Eight Steps from Chaos to Settling',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /**
   * Voice-over pinning (per AGENTS.md): one Fish Audio voice for the whole reel — an unpinned
   * voice lets the provider pick a different speaker per line. Same series voice as the other
   * plans in this workspace. The key lives in the git-ignored `fish.local` at the repo root;
   * `npm run reel:narrate` owns cue timing, lead-in trim, caption re-timing and the mix.
   */
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the presenting maze and the ladder',
      stage: 0,
      at: 0,
      duration: 13.8,
      motion: 'still',
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1.03]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: false },
      lines: [
        { at: 0.4, text: 'هذي الحالة تعاني من crowding في اغلب الاسنان وفي اغلب المحاور' },
        { at: 5.85, text: 'في حالات الـ crowding، اول شي نفكر بيه، هو الـ arch wire sequence من الـ اثنعش فما فوق' }
      ]
    },
    {
      id: 'step1',
      label: 'Step 1 — thermal wire unravels severe crowding',
      stage: 0,
      at: 0,
      duration: 7.0,
      motion: 'morph',
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: true },
      lines: [
        { at: 0.4, text: 'الخطوة الاولى هي استخدام واير ١٢، الي راح يساعدنا في الغالب بالـ rotations' }
      ]
    },
    {
      id: 'step2',
      label: 'Step 2 — primary alignment and leveling',
      stage: 1,
      at: 0,
      duration: 10.8,
      motion: 'morph',
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: true },
      lines: [
        { at: 0.4, text: 'الخطوة الثانية هي استخدام واير ١٤ و واير ١٦، الي راح يكملون باقي الـ rotations اضافة الى الـ tipping والـ in and out' }
      ]
    },
    {
      id: 'step3',
      label: 'Step 3 — secondary alignment, slots passive',
      stage: 2,
      at: 0,
      duration: 8.3,
      motion: 'morph',
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.78,
        centerY: 0.45,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: true },
      lines: [
        { at: 0.4, text: 'الخطوة الثالثة تشمل استخدام واير ١٨ حتى يكمل باقي الـ tipping ويكمل ايضا الـ alignment' }
      ]
    },
    {
      id: 'step4',
      label: 'Step 4 — transition to rectangle, early torque, and the skip-danger',
      stage: 3,
      at: 0,
      duration: 25.9,
      motion: 'morph',
      camera: {
        preset: 'overjet',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 30, theme: 'xray', forces: true },
      lines: [
        { at: 0.3, text: 'ننتظر الى ان يصير واير ١٨ passive حتى نتقدم الى الخطوة الرابعة والي هي استخدام واير 16x22 حتى يبدأ بتسليط الـ torque' },
        { at: 12.0, text: 'اذا ما سوينا اي من الخطوات هذي قبل ما نتقدم للوايرات الأكبر، فراح يصير عدنا periodontal ligament hyalinization و necrosis والحالة تبدأ تاخذ وقت كثير أكثر من المتوقع' }
      ]
    },
    {
      id: 'step5',
      label: 'Step 5 — pre-working torque, bite leveling',
      stage: 4,
      at: 0,
      duration: 8.2,
      motion: 'morph',
      camera: {
        preset: 'overjet',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 30, theme: 'xray', forces: true },
      lines: [
        { at: 0.4, text: 'الخطوة الخامسة هي استخدام 18x25 الي راح يسويلنا معظم الـ torque الي نحتاجو' }
      ]
    },
    {
      id: 'step6',
      label: 'Step 6 — sliding mechanics consolidate the spaces',
      stage: 5,
      at: 0,
      duration: 20.2,
      motion: 'morph',
      camera: {
        preset: 'frontal',
        fit: 'anterior',
        margin: 0.78,
        centerY: 0.45,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: true },
      lines: [
        { at: 0.4, text: 'أما بالخطوة السادسة فنستخدم واير 19x25 stainless steel الي ما يترك الا شي بسيط من الـ interplay بينه وبين الـ bracket' },
        { at: 11.4, text: 'وهذي كانت اول خطوة نستخدم بيها الواير الـ steel اما الخطوات السابقة فكنا معتمدين تماما على الـ Nickel Titanium' }
      ]
    },
    {
      id: 'step7',
      label: 'Step 7 — major torque, near-full slot',
      stage: 6,
      at: 0,
      duration: 15.4,
      motion: 'morph',
      camera: {
        preset: 'overjet',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: true, gingiva: 30, theme: 'xray', forces: true },
      lines: [
        { at: 0.4, text: 'في بعض الحالات نستخدم 21x25 stainless steel او TMA حتى نكمل ما تبقى من الـ torque، ولكن لازم نكون ضابطين الـ bracket position مئة بالمئة قبل ما نستخدم هذا الحجم الكبير' }
      ]
    },
    {
      id: 'step8',
      label: 'Step 8 — round steel finishing and settling',
      stage: 7,
      at: 0,
      duration: 15.8,
      motion: 'morph',
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: true },
      lines: [
        { at: 0.4, text: 'بالخطوة الثامنة والاخيرة .. اذا حسينا الامور تمام وما باقي عدنا شي بالحالة نسويه فننزل بحجم الواير الى الـ 17x25 او الـ 18 round ونضيف inter maxillary elastics' }
      ]
    },
    {
      id: 'step8-settling-hold',
      label: 'Step 8 — settled occlusion hold under the intermaxillary-elastic line',
      stage: 7,
      at: 4.5,
      duration: 14.0,
      motion: 'still',
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: true },
      lines: [
        { at: 0.4, text: 'يعتمد نوع واتجاه الـ intermaxillary elastic بناء على المشاكل الموجودة بالـ occlusion واشون ممكن نكدر نحصل overjet و overbite و افضل intercuspation ممكن' }
      ]
    },
    {
      id: 'payoff',
      label: 'Payoff — eight rungs, one ladder',
      stage: 7,
      at: 4.5,
      duration: 20.0,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 2],
        zoom: [1, 1.03]
      },
      display: { roots: false, gingiva: 100, theme: 'studio', forces: false },
      lines: [
        { at: 0.4, text: 'هذا الـ arch wire sequence الـ standard ولكن في 90 بالمئة من الحالات احنا راح نستخدم امور اضافية وراح نواجه مشاكل الـ arch wire sequence ما ممكن يحلها لوحده' },
        { at: 12.9, text: 'وطبعا اكيد هو راح يشتغل على فرض انه احنا خلينا الـ brackets في مواقعها الصحيحة والمثالية' }
      ]
    }
  ]
};
