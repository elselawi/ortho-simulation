/**
 * Box Elastics with an A-P Component — Offset the Hooks · Instagram Reel (9:16, ~95 s)
 *
 * Arabic primary plan: the user supplied the Iraqi-Arabic transcript (dental terms kept in
 * English). The English variant in reels/variants/box-elastics-ap-component.en.reel.mjs is its
 * translation. Shots, cameras, stages and the clinical board are unchanged; cue starts and shot
 * durations are re-timed to the measured Fish Audio takes (durations below sum to 95.4 s, with
 * at least 0.5 s of air after every take, plus a margin for TTS variation).
 *
 * Story logic: the trick is geometric. A four-point box with the upper hooks one tooth
 * mesial to the lower hooks has oblique vertical legs. The reel first shows the vertical
 * miss and the cusp-to-cusp relationship, then the offset box, then holds one fixed close-up
 * while the force vectors are switched on and the pull is read as an extrusive and a sagittal
 * component. The same framing then carries the morph, so the bite closure and the Class Two
 * correction are read as one event.
 *
 *   shot 1  the problem: posterior open bite + Class Two tendency   3/4 right quadrant
 *   shot 2  the cusp-to-cusp relationship, mid-treatment            frontal arch
 *   shot 3  hinge: correct the bite and the protrusion together    3/4 right, green signpost
 *   shot 4  the upper and lower box anchors                        3/4 right box close-up
 *   shot 5  the oblique legs: a vertical and a horizontal pull     same close-up, forces on
 *   shot 6  the decomposition: two-thirds extrusion, one-third sagittal
 *   shot 7  morph: seat the segment + Class Two correction         same close-up, frozen
 *   shot 8  result: posterior bite seated, canine nearer Class One same close-up
 *   shot 9  ideal finish + the reversed offset for a Class Three   frontal arch, slow orbit
 *
 * Verdict grammar: the standard vertical box is not a mistake, so there is no red badge.
 * The single green badge marks the correct move — the offset — and the narration carries the
 * clinical judgement. The user's transcript is the source of truth for the Arabic lines; the
 * English variant translates it without adding claims the Arabic does not make.
 *
 * Morph camera: orbit and zoom are frozen so the bite closure and the distal shift are not
 * confounded by camera motion. The framing is solved on the morph's opening pose, which is
 * the start of the same stage, so the morph opens on the exact same framing.
 */
export default {
  scenario: 'box-elastics-ap-component',
  title: 'Box Elastics with an A-P Component — Offset the Hooks, Correct Two Planes',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice-over (Fish Audio). One pinned voice for every cue. */
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },

  shots: [
    {
      id: 'hook',
      label: 'Hook — posterior open bite with a Class Two tendency at the canine',
      stage: 0,
      at: 2.9,
      duration: 10.0,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        zoom: [0.96, 0.98]
      },
      lines: [
        {
          at: 0.4,
          text:
            'بهذه الحالة عدنا posterior open bite اضافة الى شوية tendency الى الـ class two مثل ما نلاحظ بالـ canine'
        }
      ]
    },
    {
      id: 'diagnosis',
      label: 'Mid-treatment — the canine and premolars meet cusp to cusp',
      stage: 1,
      at: 3.9,
      duration: 9.3,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        zoom: [1.02, 1.0]
      },
      lines: [
        {
          at: 0.4,
          text:
            'فنلاحظ انه الـ canine والـ premolars صايرين وكأنما cusp على cusp … هذي الحالة نشوفها اغلب المرات بوسط العلاج'
        }
      ]
    },
    {
      id: 'hinge',
      label: 'Hinge — correct the open bite and the upper protrusion together',
      stage: 2,
      at: 0.1,
      duration: 6.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [-1.5, 0],
        zoom: [0.9, 0.9]
      },
      tag: { text: 'OFFSET ONE TOOTH', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'الحل هو انه نحل الـ open bite والـ upper protrusion اثنينهم سوا'
        }
      ]
    },
    {
      id: 'box',
      label:
        'Box — upper canine and first premolar to the lower first and second premolars',
      stage: 2,
      at: 0.1,
      duration: 12.4,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '44', '45'],
        margin: 0.88,
        centerY: 0.46,
        zoom: [0.9, 0.9]
      },
      lines: [
        {
          at: 0.4,
          text:
            'هذا نسميه بالـ box elastic وبهذه الحالة خليناه من الـ upper canine والـ upper first premolar الى الـ lower first و second premolar'
        }
      ]
    },
    {
      id: 'direction',
      label: 'Line of pull — each box leg leans about thirty degrees off vertical',
      stage: 2,
      at: 0.1,
      duration: 10.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '44', '45'],
        margin: 0.88,
        centerY: 0.46,
        zoom: [0.9, 0.9]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text:
            'فكل جهة من الـ box elastic حاليا تكون مائلة ٣٠ درجة تقريبا فالسحب مو بس عامودي وانما بيه محور افقي كذلك'
        }
      ]
    },
    {
      id: 'split',
      label: 'Decomposition — two-thirds extrusion, one-third sagittal correction',
      stage: 2,
      at: 0.1,
      duration: 12.2,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '44', '45'],
        margin: 0.88,
        centerY: 0.46,
        zoom: [0.9, 0.9]
      },
      display: { forces: true },
      lines: [
        { at: 0.4, text: 'نستخدم عادة وايرات ٣ على ١٦ بقوة ٥ Oz' },
        {
          at: 6.2,
          text: 'ثلثين القوة راح يكون للـ extrusion والثلث الباقي للـ sagittal correction'
        }
      ]
    },
    {
      id: 'seat',
      label: 'Morph — the box seats the posterior segment and corrects the Class Two',
      stage: 2,
      at: 0.1,
      duration: 14.3,
      motion: 'morph',
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '44', '45'],
        margin: 0.88,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [0.9, 0.9]
      },
      lines: [
        {
          at: 0.4,
          text:
            'وخلال فترة شهر او شهرين من الالتزام ٢٤ ساعة بالـ elastic راح نبدأ نلاحظ الفرق بشكل واضح'
        },
        { at: 8.8, text: 'ونكون حلينا الـ bite والـ class two بنفس الوقت' }
      ]
    },
    {
      id: 'result',
      label: 'Result — the bite closes and the canine relationship becomes Class One',
      stage: 2,
      at: 5.9,
      duration: 8.0,
      camera: {
        preset: 'threeQuarterRight',
        fit: ['13', '14', '44', '45'],
        margin: 0.88,
        centerY: 0.46,
        orbit: [0, -1.5],
        zoom: [0.9, 0.93]
      },
      lines: [
        {
          at: 0.4,
          text: 'فتنسد الـ bite والـ canine relationship تصير class one'
        }
      ]
    },
    {
      id: 'finish',
      label: 'Finish — reverse the elastic for a Class Three with a posterior open bite',
      stage: 4,
      at: 3.3,
      duration: 12.8,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.93,
        centerY: 0.46,
        orbit: [2, -1],
        zoom: [1.0, 1.02]
      },
      lines: [
        {
          at: 0.4,
          text:
            'واذا كانت الحالة class three مع posterior open bite، فبس نعكس الـ elastic وايضا يتم اصلاح الـ class three والـ open bite بنفس الـ elastic'
        }
      ]
    }
  ]
};
