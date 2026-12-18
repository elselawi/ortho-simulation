/**
 * Tandem Mechanics — Mandibular Molar Protraction · vertical clinical explainer (~110 s).
 *
 * Argument: a buccal-only mesial pull creates a buccolingual yaw moment; a comparable lingual
 * chain can oppose that yaw, while crown-level tipping and anchorage still require control.
 * The sequence shows the buccal-only rotational side effect, bonds the lingual buttons with chains
 * off, then pairs the two force paths. Lower-occlusal views own rotation and chain-path visibility;
 * a 3/4 view closes with the arch-level anchorage context.
 */
export default {
  scenario: 'tandem-buccal-lingual-molar-protraction',
  title: 'Tandem Mechanics — Mandibular Molar Protraction',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.7,
  fadeOut: 0.7,

  // Fish Audio pinned voice used for this English narration.
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },

  shots: [
    {
      id: 'hook',
      label: 'Opening — lower right extraction space',
      stage: 0,
      at: 2.6,
      duration: 8,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.88,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'We decided to bring the molar forward to close the space left by the missing second premolar.'
        }
      ]
    },
    {
      id: 'working-wire',
      label: 'Rigid rectangular stainless-steel working wire',
      stage: 1,
      at: 2.9,
      duration: 7,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.88,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'The idea was to use a stainless steel wire to prevent tipping or rotation.'
        }
      ]
    },
    {
      id: 'buccal-only-setup',
      label: 'The tempting move — buccal chain only',
      stage: 2,
      at: 0.2,
      duration: 7.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      tag: { text: 'THE BUCCAL-ONLY PULL', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: 'We attached the buccal tube to the premolar bracket with a power chain.'
        }
      ]
    },
    {
      id: 'buccal-only-morph',
      label: 'Buccal-only pull — the molar rotates mesiolingually',
      stage: 2,
      motion: 'morph',
      duration: 10.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 55 },
      lines: [
        {
          at: 0.4,
          text: 'Even with a steel wire, rotation occurs because the force is coming at the buccal level relative to the center of resistance.'
        }
      ]
    },
    {
      id: 'buccal-only-result',
      label: 'Verdict — uncontrolled inward rotation',
      stage: 2,
      at: 5.3,
      duration: 10.3,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 55 },
      tag: { text: 'UNCONTROLLED ROTATION', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'The simplest interplay between the buccal tube and the wire will cause rotation; a larger wire will cause more friction.'
        }
      ]
    },
    {
      id: 'bond-buttons',
      label: 'Correction begins — matched lingual buttons, chains off',
      stage: 3,
      at: 1.9,
      duration: 8,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.88,
        centerY: 0.48,
        orbit: [-22, 0],
        zoom: [1, 1]
      },
      display: { gingiva: 75 },
      tag: { text: 'ADD THE LINGUAL PAIR', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'The solution is to apply the same force on the lingual side with a lingual button.'
        }
      ]
    },
    {
      id: 'lingual-counter-moment',
      label: 'Lingual chain alone — opposite side of resistance',
      stage: 4,
      at: 2.5,
      duration: 8,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [-22, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 55 },
      lines: [
        {
          at: 0.4,
          text: 'Then we will have pull on both sides: from the buccal and from the lingual.'
        }
      ]
    },
    {
      id: 'tandem-forces',
      label: 'Tandem setup — parallel buccal and lingual chains',
      stage: 5,
      at: 0.2,
      duration: 8.6,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [-22, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 55 },
      lines: [
        {
          at: 0.4,
          text: 'If the two forces are equal, or at least close, we get protraction and no rotation.'
        }
      ]
    },
    {
      id: 'tandem-morph',
      label: 'Tandem protraction — translation with less spin',
      stage: 5,
      motion: 'morph',
      duration: 14.5,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: false, gingiva: 80 },
      lines: [
        {
          at: 0.4,
          text: 'But we must also prevent mesial tipping and use a strong steel wire, no less than 18x25. Placing a buccal tube on the seven will also help prevent mesial tipping.'
        }
      ]
    },
    {
      id: 'tandem-result',
      label: 'Result — first molar advances into the extraction space',
      stage: 5,
      at: 5.3,
      duration: 9,
      camera: {
        preset: 'lowerOcclusal',
        fit: 'lowerRight',
        margin: 0.86,
        centerY: 0.48,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: false, gingiva: 80 },
      lines: [
        {
          at: 0.4,
          text: 'So we must keep monitoring to ensure no tipping and movement as close as possible to bodily movement.'
        }
      ]
    },
    {
      id: 'anchorage-context',
      label: 'Arch-level context — the premolar still takes reaction',
      stage: 5,
      at: 5.3,
      duration: 10,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.91,
        centerY: 0.46,
        orbit: [1, -1],
        zoom: [1, 1]
      },
      display: { forces: true, gingiva: 100 },
      lines: [
        {
          at: 0.4,
          text: "Remember to tie the five to the rest of the arch so it won't retract or lose anchorage; or use a miniscrew."
        }
      ]
    },
    {
      id: 'finish',
      label: 'Finish — passive wire holds the protracted molar',
      stage: 6,
      at: 2.3,
      duration: 9,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.91,
        centerY: 0.46,
        orbit: [1, -1],
        zoom: [1, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'This method is called tandem mechanics, a commonly used and effective method for molar protraction.'
        }
      ]
    }
  ]
};
