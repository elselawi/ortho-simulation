/** Independent strategy comparison. Full space precedes clearance bend and overlay engagement. */
const frontal = { preset: 'frontal', fit: 'upperRight', margin: 0.76, centerY: 0.46 };
const occlusal = { preset: 'upperOcclusal', fit: 'upperRight', margin: 0.80, centerY: 0.46 };
const quarter = { preset: 'threeQuarterRight', fit: 'upperRight', margin: 0.76, centerY: 0.46 };
const rootView = { gingiva: 28, roots: true, theme: 'xray' };
export default {
  scenario: 'piggyback-high-canine',
  title: 'High Canine — Space First, Clearance Step, Light Piggyback',
  fps: 30, width: 1080, height: 1920, fadeIn: 0.25, fadeOut: 0.7,
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },
  shots: [
    {
      id: 'problem', label: 'High labial upper right canine with deficient space', stage: 0, at: 0, duration: 8,
      camera: frontal, display: { gingiva: 40 },
      lines: [{ at: 0.4, text: 'This upper right canine sits high and labial, with too little space in the arch.' }]
    },
    {
      id: 'temptation', label: 'Temptation — engage one continuous flexible wire', stage: 1, at: 0.1, duration: 8,
      camera: frontal, display: { gingiva: 40, forces: true },
      tag: { text: 'THE TEMPTING MOVE', tone: 'warn' },
      lines: [{ at: 0.4, text: 'The tempting move is to engage a single continuous nickel titanium wire directly into that high bracket.' }]
    },
    {
      id: 'reaction', label: 'Direct-wire side effects — adjacent intrusion and tipping', stage: 1, at: 0, motion: 'morph', duration: 9,
      camera: frontal, display: { ...rootView, forces: true },
      lines: [{ at: 0.4, text: 'As the canine extrudes, equal and opposite reactions can intrude and tip the lateral incisor and first premolar.' }]
    },
    {
      id: 'verdict', label: 'Direct-wire verdict — unwanted adjacent movement', stage: 1, at: 5.4, duration: 8,
      camera: frontal, display: rootView,
      tag: { text: 'UNWANTED SIDE EFFECTS', tone: 'wrong' },
      lines: [{ at: 0.4, text: 'That is not controlled alignment: the adjacent teeth move, creating an unwanted local occlusal cant.' }]
    },
    {
      id: 'hinge', label: 'The fix — rigid bypass base and coil first', stage: 2, at: 2.1, duration: 9,
      camera: frontal, display: { gingiva: 40 },
      tag: { text: 'SPACE FIRST', tone: 'right' },
      lines: [{ at: 0.4, text: 'Here is the fix: prepare space on a rigid stainless steel base before engaging the canine.' }]
    },
    {
      id: 'base', label: 'Rectangular base gauge in inches — 0.019 by 0.025', stage: 2, at: 2.1, duration: 13,
      camera: quarter, display: { gingiva: 40 },
      lines: [{ at: 0.4, text: 'This 0.019 by 0.025 inch base bypasses the canine; 0.018 by 0.025 is another option with suitable slots.' }]
    },
    {
      id: 'space-opening', label: 'Open coil establishes full space before overlay engagement', stage: 3, at: 0, motion: 'morph', duration: 9,
      camera: occlusal, display: { gingiva: 40, forces: true },
      lines: [{ at: 0.4, text: 'The open coil separates the lateral incisor and premolar until adequate canine space is available.' }]
    },
    {
      id: 'full-space', label: 'Full space achieved — canine still high and unengaged', stage: 3, at: 4.9, duration: 7,
      camera: occlusal, display: { gingiva: 40 },
      lines: [{ at: 0.4, text: 'Once full space is available, remove the coil and prepare the clearance bend.' }]
    },
    {
      id: 'clearance-step', label: 'True steel clearance step added only after space opening', stage: 4, at: 2.1, duration: 9,
      camera: quarter, display: { gingiva: 40 },
      tag: { text: 'CLEAR THE CANINE PATH', tone: 'right' },
      lines: [{ at: 0.4, text: 'A local step-down, with labial clearance, keeps the rigid steel base out of the extruding canine path.' }]
    },
    {
      id: 'overlay', label: 'Light superelastic overlay engages the displaced bracket', stage: 5, at: 2.1, duration: 10,
      camera: frontal, display: { gingiva: 40 },
      lines: [{ at: 0.4, text: 'Now ligate the superelastic overlay over the base and seat it into the canine bracket.' }]
    },
    {
      id: 'vector', label: 'Overlay gauge in inches — 0.012, or a suitable 0.014', stage: 5, at: 2.1, duration: 11,
      camera: occlusal, display: { gingiva: 40, forces: true },
      lines: [{ at: 0.4, text: 'This 0.012 inch overlay, or a suitable 0.014, supplies gentle continuous extrusion and lingual movement.' }]
    },
    {
      id: 'alignment', label: 'Canine aligns clear of the steel — neighbors remain stable', stage: 6, at: 0, motion: 'morph', duration: 10,
      camera: frontal, display: { ...rootView, forces: true },
      lines: [{ at: 0.4, text: 'The stiff base distributes reactive loads across the arch, limiting adjacent intrusion and tipping while the canine aligns.' }]
    },
    {
      id: 'result', label: 'Canine aligned — adjacent teeth held stable', stage: 6, at: 5.9, duration: 10,
      camera: frontal, display: rootView,
      lines: [{ at: 0.4, text: 'The base spreads those reactions across the arch, so no single neighbor takes the load.' }]
    },
    {
      id: 'finish', label: 'Full-arch consolidation — space first, then light active wire', stage: 7, at: 2.1, duration: 9,
      camera: { preset: 'frontal', fit: 'anterior', margin: 0.85, centerY: 0.46, orbit: [-2, 2] },
      display: { gingiva: 70 },
      lines: [{ at: 0.4, text: 'Space first, clearance second; light wire moves the canine while rigid anchorage protects the plane.' }]
    }
  ]
};
