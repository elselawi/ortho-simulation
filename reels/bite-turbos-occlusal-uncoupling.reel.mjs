/**
 * Bite Turbos — Early Occlusal Uncoupling · Instagram Reel (9:16, ~98 s, silent)
 *
 * Story logic: a deep bite is a *vertical* problem, so the reel lives on frontal and occlusal
 * views. The palatal composite ramps are shown from above (upperOcclusal — the only preset that
 * sees a palatal surface), the GIC stop from a tight lower-occlusal fit on the first-molar pair
 * (the two molars frame the stop and crop the upper attachments out), and the load-path vectors
 * from a 3/4 view with forces on. Occlusal shots of stages that carry auxiliaries are avoided
 * except where the fit crops the opposite arch's attachments out of frame, so nothing floats
 * unsupported.
 *
 * Narration register: plain clinical speech for clinicians — everyday ortho words only
 * (deep bite, brackets, elastics, erupts, ramps, stops). No "vector / occlusal contact /
 * interference / shear / intermaxillary / sagittal protraction" phrasing; the mechanism is
 * said the way it is said chairside.
 */
export default {
  scenario: 'bite-turbos-occlusal-uncoupling',
  title: 'Bite Turbos — Early Occlusal Uncoupling',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice used by `npm run reel:narrate` (OpenRouter TTS; one pinned provider voice). */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the locked deep bite',
      stage: 0,
      duration: 7,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.92, centerY: 0.46, zoom: [1.06, 1.0] },
      lines: [
        {
          at: 0.5,
          text: 'In this deep bite, the back teeth are locked firmly together.'
        }
      ]
    },
    {
      id: 'overlap',
      label: 'Frontal close-up — the overlap',
      stage: 0,
      duration: 5,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'anterior', margin: 0.78, centerY: 0.46 },
      lines: [{ at: 0.4, text: 'The lower incisors almost disappear behind the uppers.' }]
    },
    {
      id: 'spee-problem',
      label: 'Lower occlusal — premolars with no room',
      stage: 0,
      duration: 6.8,
      motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: 'arch', margin: 0.92, centerY: 0.46 },
      lines: [
        {
          at: 0.4,
          text: 'Underneath, the premolars sit low, with no room to erupt.'
        }
      ]
    },
    {
      id: 'ramps',
      label: 'Upper occlusal — composite ramps behind the centrals',
      stage: 1,
      at: 4.4,
      duration: 11.8,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: 'upperAnterior', margin: 0.92, centerY: 0.46, orbit: [-3, 2] },
      lines: [
        {
          at: 0.4,
          text: 'So we bond small composite ramps behind the upper central incisors.'
        },
        { at: 7.2, text: 'Ready-made metal and acrylic ramps work the same way.' }
      ]
    },
    {
      id: 'stops',
      label: 'Lower occlusal — glass ionomer stop on the first molar',
      stage: 1,
      at: 4.4,
      duration: 7.8,
      motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: ['46', '45'], margin: 0.9, centerY: 0.46 },
      lines: [
        {
          at: 0.4,
          text: 'A glass ionomer stop lifts the bite on each lower first molar.'
        }
      ]
    },
    {
      id: 'contact',
      label: 'The bite touches only on the turbos',
      stage: 1,
      at: 4.4,
      duration: 10.2,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.9, centerY: 0.46, orbit: [-3, 2] },
      display: { forces: true },
      lines: [
        { at: 0.4, text: 'The bite now touches only the turbos.' },
        {
          at: 4.0,
          text: 'So chewing force runs down the tooth, not sideways onto the brackets.'
        }
      ]
    },
    {
      id: 'unlock',
      label: 'Morph — the back teeth are free',
      stage: 2,
      duration: 10.2,
      motion: 'morph',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.92, centerY: 0.46 },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'With the front teeth propped open, the back teeth lose contact.'
        },
        { at: 6.2, text: 'So the premolars erupt freely into the space.' }
      ]
    },
    {
      id: 'elastic',
      label: 'Early box elastics on the premolars',
      stage: 2,
      at: 5.4,
      duration: 11.7,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.92, centerY: 0.46, orbit: [-2, 2] },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Early box elastics, upper to lower, bridge the premolars on each side.'
        },
        { at: 7.2, text: 'Gently pulling the teeth back into the bite.' }
      ]
    },
    {
      id: 'ramp-work',
      label: 'Morph — ramps hold the front open',
      stage: 3,
      duration: 9,
      motion: 'morph',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.46 },
      display: { forces: true },
      lines: [
        {
          at: 0.5,
          text: 'The ramps hold the front open while the premolars keep rising.'
        }
      ]
    },
    {
      id: 'turbos-off',
      label: 'Morph — turbos off, lower arch settles',
      stage: 4,
      duration: 7.5,
      motion: 'morph',
      camera: { preset: 'lowerOcclusal', fit: 'arch', margin: 0.9, centerY: 0.46 },
      lines: [
        {
          at: 0.4,
          text: 'Once the back teeth meet again, the turbos come off.'
        }
      ]
    },
    {
      id: 'final',
      label: 'Final occlusion',
      stage: 5,
      at: 2.9,
      duration: 11.5,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.46, orbit: [3, -1] },
      lines: [
        { at: 0.5, text: 'A normal overbite, and every tooth meets its partner.' },
        { at: 5.6, text: 'The same trick unlocks crossbites, so the uppers can jump forward.' }
      ]
    }
  ]
};
