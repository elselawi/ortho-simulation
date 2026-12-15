const close = { preset: 'threeQuarterRight', fit: 'upperAnterior', margin: 0.80, centerY: 0.49 };
const occlusal = { preset: 'upperOcclusal', fit: 'upperAnterior', margin: 0.84, centerY: 0.49 };
const display = { roots: true, gingiva: 0, forces: false, wisdom: false };
export default {
  scenario: 'third-order-wire-bends', title: 'Third-Order Wire Bends — Isolate the Span',
  fps: 30, width: 1080, height: 1920, fadeIn: 0, fadeOut: 0.7,
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },
  shots: [
    { id: 'root-control', label: 'Root control at the upper right central incisor', stage: 0, duration: 9, camera: close, display,
      lines: [{ at: 0.5, text: 'When one incisor needs root control, isolate its wire span rather than twisting the whole arch.' }] },
    { id: 'wire', label: 'Rectangular working wire', stage: 0, duration: 10, camera: occlusal, display,
      lines: [{ at: 0.5, text: 'Use rectangular titanium molybdenum alloy or stainless steel, with the wire dimensions matched to the bracket slot.' }] },
    { id: 'grip', label: 'Two flat-beaked Tweed pliers — schematic inset', stage: 1, at: 3.8, duration: 10, camera: occlusal, display,
      lines: [{ at: 0.5, text: 'Place two flat-beaked Tweed pliers just mesial and distal to the target tooth, isolating that span.' }] },
    { id: 'steady', label: 'Hold the main arch steady — schematic inset', stage: 1, at: 3.8, duration: 9, camera: occlusal, display,
      lines: [{ at: 0.5, text: 'Hold the main arch steady, and keep the adjacent wire segments flat as you twist locally.' }] },
    { id: 'lingual', label: 'Lingual root response', stage: 2, duration: 10, motion: 'morph', camera: close, display: { ...display, forces: true },
      lines: [{ at: 0.5, text: 'Twisting the incisal edge of the isolated span lingually produces lingual root torque at the central incisor.' }] },
    { id: 'lingual-result', label: 'Lingual root endpoint', stage: 2, at: 5.9, duration: 8, camera: close, display,
      lines: [{ at: 0.5, text: 'The root moves lingually while the neighboring teeth remain passive, preserving their existing positions.' }] },
    { id: 'opposite', label: 'Independent opposite-direction example', stage: 4, at: 3.8, duration: 8, camera: occlusal, display,
      tag: { text: 'OPPOSITE EXAMPLE', tone: 'warn' },
      lines: [{ at: 0.5, text: 'Now start from a fresh passive wire for the opposite direction of root control.' }] },
    { id: 'labial', label: 'Labial root response', stage: 5, duration: 10, motion: 'morph', camera: close, display: { ...display, forces: true },
      lines: [{ at: 0.5, text: 'Twisting the incisal edge labially reverses the torque, driving the root labially instead.' }] },
    { id: 'cinch', label: 'Distal cinch-back principle — schematic inset', stage: 5, at: 5.9, duration: 10, camera: occlusal, display,
      lines: [{ at: 0.5, text: 'If labial crown flare must be prevented, cinch the distal wire ends to limit forward wire migration.' }] },
    { id: 'finish', label: 'Localized torque with passive neighbors', stage: 6, at: 2.8, duration: 8, camera: close, display,
      lines: [{ at: 0.5, text: 'Isolate the span, control the twist, and leave the rest of the arch passive.' }] }
  ]
};
