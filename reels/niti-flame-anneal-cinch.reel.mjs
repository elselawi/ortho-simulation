// Argument: cold-cinching superelastic NiTi loads the molar bond; a bench-annealed
// dead-soft tip folds behind the tube with finger-light pressure, while the active
// span keeps its spring.
export default {
  scenario: 'niti-flame-anneal-cinch',
  title: 'NiTi Terminal Anneal — Cinch Without Breaking the Bond',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },
  shots: [
    {
      id: 'hook',
      label: 'Flush wire end at the last molar tube',
      stage: 0,
      at: 0.3,
      duration: 9,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.9, centerY: 0.46, orbit: [-3, 3] },
      display: { forces: true },
      lines: [
        { at: 0.4, text: 'This superelastic nickel titanium wire ends flush at the last molar tube and wants to drift distal.' }
      ]
    },
    {
      id: 'tube-close',
      label: 'Terminal tube close-up on the upper right second molar',
      stage: 0,
      at: 0.3,
      duration: 8,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: ['15', '16', '17'], margin: 0.86, centerY: 0.46, orbit: [-2, 2] },
      display: { forces: true },
      lines: [
        { at: 0.4, text: 'Left alone the end irritates the cheek, so every wire gets cinched behind the tube.' }
      ]
    },
    {
      id: 'trap',
      label: 'The tempting move — cold cinch inside the mouth',
      stage: 1,
      at: 0.3,
      duration: 13,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: ['15', '16', '17'], margin: 0.86, centerY: 0.46, orbit: [-2, 2] },
      display: { forces: true },
      tag: { text: 'THE TEMPTING MOVE', tone: 'warn' },
      lines: [
        { at: 0.4, text: 'The tempting move is to cold-cinch it right there in the mouth.' },
        { at: 6.2, text: 'The trouble is that cold springback fights the pliers, twisting load into the molar bond.' }
      ]
    },
    {
      id: 'fail',
      label: 'Verdict — the molar bond shears and the tube is lost',
      stage: 2,
      at: 0.3,
      duration: 9,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: ['15', '16', '17'], margin: 0.86, centerY: 0.46, orbit: [-2, 2] },
      tag: { text: 'TUBE SHEARS OFF', tone: 'wrong' },
      lines: [
        { at: 0.4, text: 'That is not the way: the bond often shears off first, or the patient flinches under the twist.' }
      ]
    },
    {
      id: 'specimen',
      label: 'Bench anneal on a detached schematic specimen',
      stage: 3,
      at: 0.5,
      duration: 13,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: ['13', '14', '15', '16'], margin: 0.8, centerY: 0.46, orbit: [-2, 2] },
      display: { forces: true },
      tag: { text: 'SCHEMATIC SPECIMEN', tone: 'warn' },
      lines: [
        { at: 0.4, text: 'The fix starts at the bench, before the wire is ever inserted.' },
        { at: 6.0, text: 'A micro-torch flame anneals the last few millimetres cherry-red, and they cool dead-soft.' }
      ]
    },
    {
      id: 'span-check',
      label: 'The active span keeps its superelastic spring',
      stage: 3,
      at: 0.5,
      duration: 11.5,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: 'arch', margin: 0.88, centerY: 0.46, orbit: [-3, 2] },
      display: { forces: true },
      lines: [
        { at: 0.4, text: 'Localized heating disrupts the shape-memory structure only in the annealed tip.' },
        { at: 5.6, text: 'The active span is untouched and keeps its full superelastic spring.' }
      ]
    },
    {
      id: 'fold',
      label: 'The dead-soft tip folds behind the tube',
      stage: 4,
      at: 0.3,
      duration: 14,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: ['15', '16', '17'], margin: 0.86, centerY: 0.46, orbit: [-2, 2] },
      display: { forces: true },
      tag: { text: 'FOLDS BEHIND THE TUBE', tone: 'right' },
      lines: [
        { at: 0.4, text: 'Back in the mouth, the annealed end folds behind the tube with finger-light pressure.' },
        { at: 6.8, text: 'The softened tail lies flat, secured against distal slippage and cheek irritation.' }
      ]
    },
    {
      id: 'final',
      label: 'Wire secured, bond protected',
      stage: 5,
      at: 0.3,
      duration: 10.5,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.9, centerY: 0.46, orbit: [-3, 3] },
      lines: [
        { at: 0.4, text: 'Anneal the tip, spare the bond.' },
        { at: 3.6, text: 'The wire stays springy where it works and folds where you need it.' }
      ]
    }
  ]
};
