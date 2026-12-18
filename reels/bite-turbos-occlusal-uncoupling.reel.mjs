/**
 * Bite Turbos — Early Occlusal Uncoupling · Arabic Reel (9:16, ~108.9 s).
 *
 * Arabic transcript supplied by the user (Iraqi dialect, dental terms kept in English). Cue starts are packed from the measured Fish takes (pinned voice) with enough air for the
 * word-pacing gate; the takes need a longer timeline than the original 98.5 s script, so later
 * cues are moved and the reel ends at ~108.9 s. No wording was changed.
 *
 * Every cue is one shot; occlusal shots are used only while the elastics are off (the upper
 * anchor of an intermaxillary elastic would float in `lowerOcclusal`). The six-point Class II box
 * is introduced in the stage-2 morph, shown close up with its anchors, and carried through the
 * finishing shots.
 */
export default {
  scenario: 'bite-turbos-occlusal-uncoupling',
  title: 'Bite Turbos — Early Occlusal Uncoupling',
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
      id: 'deep-bite',
      label: 'الـ deep bite القوي',
      stage: 0,
      duration: 8.36,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.92, centerY: 0.46, zoom: [1.06, 1.0] },
      lines: [
        {
          at: 0.5,
          text: 'في مثل هذه الحالة نلاحظ الـ deep bite كلش قوي بحيث حتى ممكن ان يعمل debonding للـ brackets'
        }
      ]
    },
    {
      id: 'lower-incisors-hidden',
      label: 'الـ lower incisors مختفية',
      stage: 0,
      duration: 4.95,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'anterior', margin: 0.78, centerY: 0.46 },
      lines: [
        {
          at: 0,
          text: 'نلاحظ ان الـ lower incisors مختفية تماما خلف الـ upper arch'
        }
      ]
    },
    {
      id: 'premolars-locked',
      label: 'الـ premolars وما عدها مجال للـ eruption',
      stage: 0,
      duration: 9.54,
      motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: 'arch', margin: 0.92, centerY: 0.46, zoom: [1.04, 1.0] },
      lines: [
        {
          at: 0,
          text: 'بينما الضواحك او الـ premolars مختفية تماما وما عدها مجال للـ eruption .. هذي اوضح علامات الـ class two Division two'
        }
      ]
    },
    {
      id: 'palatal-ramps',
      label: 'Upper occlusal — الـ bite raisers على الـ palatal side',
      stage: 1,
      at: 4.4,
      duration: 5.36,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: 'upperAnterior', margin: 0.92, centerY: 0.46, orbit: [-3, 2] },
      lines: [
        {
          at: 0,
          text: 'فأول خطوة نسويها هي bite raisers بالـ palatal side مال الـ incisors'
        }
      ]
    },
    {
      id: 'ready-made-turbos',
      label: 'Upper occlusal — الـ bite turbos الجاهزة',
      stage: 1,
      at: 4.4,
      duration: 5.78,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: ['11', '21'], margin: 0.55, centerY: 0.46, orbit: [6, 10] },
      lines: [
        {
          at: 0,
          text: 'ممكن نستخدم bite turbos والي هي تجي ready made وراح تعمل نفس الغرض'
        }
      ]
    },
    {
      id: 'gic-stops',
      label: 'Lower occlusal — الـ GIC bite raisers',
      stage: 1,
      at: 4.4,
      duration: 5.36,
      motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: ['46', '45'], margin: 0.9, centerY: 0.46 },
      lines: [
        {
          at: 0,
          text: 'نضيف ايضا GIC bite raisers على الـ occlusal side مال الـ posteriors'
        }
      ]
    },
    {
      id: 'turbos-only',
      label: 'الاطباق فقط على الـ bite turbos',
      stage: 1,
      at: 4.4,
      duration: 6.61,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.9, centerY: 0.46, orbit: [-3, 2] },
      lines: [
        {
          at: 0,
          text: 'الى ان نجعل الاطباق يكون فقط على الـ bite turbos في كل انحاء الـ arch'
        }
      ]
    },
    {
      id: 'chewing-force',
      label: 'قوة المضغ على الـ long axis — root view (cutaway)',
      stage: 1,
      at: 4.4,
      duration: 10.78,
      motion: 'still',
      camera: { preset: 'threeQuarterLeft', fit: 'arch', margin: 0.9, centerY: 0.46, orbit: [2, -2] },
      display: { forces: true, roots: true, gingiva: 40 },
      lines: [
        {
          at: 0,
          text: 'بهذه الطريقة، من المريض راح يمضغ فراح تكون قوة المضغ نازلة بشكل موازي للـ long axis of the tooth وتكون خلف الـ center of resistance'
        }
      ]
    },
    {
      id: 'protrusion-tendency',
      label: 'الـ incisors والـ protrusion',
      stage: 1,
      at: 4.4,
      duration: 7.61,
      motion: 'still',
      camera: { preset: 'overjet', fit: 'arch', margin: 0.9, centerY: 0.46 },
      display: { forces: true },
      lines: [
        {
          at: 0,
          text: 'فتدفع الـ incisors وتوسيلهم protrusion .. اضافة الى انه الـ premolars حاليا ما بيهم contact'
        }
      ]
    },
    {
      id: 'class-ii-elastics',
      label: 'Morph — الـ intermaxillary elastics',
      stage: 2,
      duration: 9.22,
      motion: 'morph',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.92, centerY: 0.46, orbit: [-2, 2] },
      display: { forces: true },
      lines: [
        {
          at: 0,
          text: 'فنكدر نضيف intermaxillary elastics بطريقة معينة حتى نسيطر على الـ protrusion مال الـ arch ونسوي extrusion للـ premolars'
        }
      ]
    },
    {
      id: 'start-elastics-early',
      label: 'الـ elastics من وقت مبكر',
      stage: 2,
      at: 5.4,
      duration: 5.05,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: ['13', '14', '15', '44', '45', '46'], margin: 0.8, centerY: 0.46 },
      display: { forces: true },
      lines: [
        {
          at: 0,
          text: 'وأشكد نبدأ بالـ intermaxillary elastics من وقت اكثر اشكد احسن'
        }
      ]
    },
    {
      id: 'occlusion-returns',
      label: 'Morph — الاطباق يرجع لطبيعته',
      stage: 3,
      duration: 3.37,
      motion: 'morph',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.46 },
      lines: [
        {
          at: 0,
          text: 'فيرجع الاطباق على وضعه الطبيعي والصحيح'
        }
      ]
    },
    {
      id: 'wire-and-force-changes',
      label: 'تبديل الواير والـ brackets والـ elastic',
      stage: 3,
      at: 5.4,
      duration: 8.62,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.9, centerY: 0.46, orbit: [-2, 2] },
      display: { forces: true },
      lines: [
        {
          at: 0,
          text: 'ممكن كلما تتقدم الحالة نبدل الواير أو نبدل موضع الـ brackets مال premolars أو نزيد قوة اللاستيك'
        }
      ]
    },
    {
      id: 'turbos-off',
      label: 'Morph — شيل الـ bite turbos',
      stage: 4,
      duration: 7.45,
      motion: 'morph',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.9, centerY: 0.46, orbit: [-2, 2] },
      lines: [
        {
          at: 0,
          text: 'ومن نشوف انه الـ premolars الـ upper اصبحو بتماس مع الـ lower فنكدر نشيل الـ bite turbos'
        }
      ]
    },
    {
      id: 'normal-overjet-overbite',
      label: 'Overjet و overbite طبيعي',
      stage: 4,
      at: 4.5,
      duration: 4.94,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.46 },
      lines: [
        {
          at: 0,
          text: 'وباكمال اللاستيكات نحصل على overjet و overbite طبيعي'
        }
      ]
    },
    {
      id: 'crossbite-closing',
      label: 'نفس الطريقة للـ anterior cross bite',
      stage: 5,
      at: 2.9,
      duration: 5.93,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.46, orbit: [3, -1] },
      lines: [
        {
          at: 0,
          text: 'وأخيرا٫٫٫ نفس الطريقة ممكن نستخدمها في حل حالات الـ anterior cross bite'
        }
      ]
    }
  ]
};
