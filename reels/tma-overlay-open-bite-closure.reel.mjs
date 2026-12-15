/**
 * Anterior Open Bite — One-Piece TMA Overlay Extrusion Arch · 9:16 teaching reel.
 *
 * The argument: an anterior open bite with a tongue thrust can be closed by a single
 * rectangular beta-titanium overlay whose tip-back bend is converted into a determinate
 * vertical extrusion load at one tie point, while the same deflection uprights the
 * mesially inclined molars. Four bonded lingual spurs remove the tongue, so nothing
 * depends on the patient.
 *
 * Shot logic:
 *  - the open bite and the posterior planes are the two halves of the diagnosis;
 *  - the spurs are shown on their own lower-occlusal step, then the overlay is introduced
 *    in a posterior upper-occlusal close-up where the tip-back bend and the vestibule
 *    bypass are both legible;
 *  - the single-point tie gets a tight frontal close-up because it is the one connection
 *    that makes the anterior load path determinate;
 *  - the force-vector still is frontal so the two extrusive arrows read against the open
 *    bite; the posterior reaction is carried by the molar morph that follows;
 *  - the two morphs show the two simultaneous halves of the stage from different cameras.
 *
 * Visibility notes: the upper-occlusal posterior shots deliberately exclude the lower
 * anterior, because a lower lingual auxiliary is not hidden when the lower arch is hidden.
 * The lower-occlusal spur shot is the only lower-arch-only view. Every appliance named in
 * the narration is in the same frame.
 */
export default {
  scenario: 'tma-overlay-open-bite-closure',
  title: 'Anterior Open Bite — TMA Overlay Extrusion Arch',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the incisors never meet',
      stage: 0,
      at: 0,
      duration: 8.5,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'anterior', margin: 0.80, centerY: 0.46, zoom: [1.04, 1.0] },
      lines: [
        {
          at: 0.4,
          text: 'The upper and lower incisors never meet: a tongue-thrust open bite with no anterior stop.'
        }
      ]
    },
    {
      id: 'posterior-planes',
      label: 'Diagnosis — mesially inclined posterior segments',
      stage: 0,
      at: 0,
      duration: 8.0,
      motion: 'still',
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.94,
        centerY: 0.46,
        orbit: [-3, 2]
      },
      lines: [
        {
          at: 0.4,
          text: 'Behind the open bite, the posterior teeth lean forward and overerupt, so the planes diverge.'
        }
      ]
    },
    {
      id: 'lingual-spurs',
      label: 'Four bonded lingual spurs on the lower incisors',
      stage: 1,
      at: 2.9,
      duration: 8.5,
      motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: ['42', '41', '31', '32'], margin: 0.82, centerY: 0.58, orbit: [-2, 2] },
      lines: [
        {
          at: 0.4,
          text: 'Four bonded lingual spurs on the lower incisors keep the tongue from resting between the incisal edges.'
        }
      ]
    },
    {
      id: 'overlay-tipback',
      label: 'One-piece overlay — molar auxiliary tube and tip-back bend',
      stage: 2,
      at: 3.3,
      duration: 10.5,
      motion: 'still',
      camera: {
        preset: 'upperOcclusal',
        fit: ['17', '16', '15', '14'],
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 3],
        zoom: [1.0, 1.04]
      },
      lines: [
        {
          at: 0.4,
          text: 'A single beta-titanium overlay seats in the molar auxiliary tubes, bypasses the buccal segment, and carries a tip-back bend.'
        }
      ]
    },
    {
      id: 'single-tie',
      label: 'Single-point tie — one connection to the rigid base wire',
      stage: 2,
      at: 3.3,
      duration: 9.0,
      motion: 'still',
      camera: {
        preset: 'frontal',
        fit: ['12', '11', '21', '22'],
        margin: 0.82,
        centerY: 0.46,
        zoom: [1.02, 1.0]
      },
      lines: [
        {
          at: 0.4,
          text: 'One steel tie at the central incisor is the only connection to the rigid base wire.'
        }
      ]
    },
    {
      id: 'force-system',
      label: 'Force system — vertical extrusion through the tie',
      stage: 3,
      at: 0.1,
      duration: 8.5,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'upperAnterior', margin: 0.80, centerY: 0.46 },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'The tie loads the anterior segment vertically: about fifty grams of extrusion on each side.'
        }
      ]
    },
    {
      id: 'closure',
      label: 'Closure — anterior extrusion without retroclination',
      stage: 3,
      at: 0,
      duration: 10.0,
      motion: 'morph',
      camera: { preset: 'frontal', fit: 'anterior', margin: 0.80, centerY: 0.46 },
      lines: [
        {
          at: 0.4,
          text: 'The upper anterior segment comes down, the bite closes, and the crowns do not tip back.'
        }
      ]
    },
    {
      id: 'molar-response',
      label: 'Molar response — intrusive vector and distal tip-back couple',
      stage: 3,
      at: 0,
      duration: 10.0,
      motion: 'morph',
      camera: {
        preset: 'upperOcclusal',
        fit: ['17', '16', '15', '14'],
        margin: 0.86,
        centerY: 0.46
      },
      lines: [
        {
          at: 0.4,
          text: 'At the molars, the same deflection is intrusive, and its tip-back couple uprights the leaning crown.'
        }
      ]
    },
    {
      id: 'final',
      label: 'Final occlusion — the overlay off, the bite closed',
      stage: 4,
      at: 3.1,
      duration: 10.0,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'anterior', margin: 0.80, centerY: 0.46, orbit: [2, -1], zoom: [1.03, 1.0] },
      lines: [
        { at: 0.4, text: 'The overlay comes off, and the bite stays closed.' },
        { at: 5.4, text: 'No elastic, no removable appliance, no cooperation.' }
      ]
    }
  ]
};
