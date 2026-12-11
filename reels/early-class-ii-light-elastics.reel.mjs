// Story: unlock the bite, overlap alignment and correction, then finish on rigid wires.
export default {
  scenario: 'early-class-ii-light-elastics',
  title: 'Early Class II Correction — Align and Correct Together',
  fps: 30, width: 1080, height: 1920, fadeIn: 0, fadeOut: 0.7,
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },
  shots: [
    { id: 'problem', label: 'Start bite correction alongside alignment', stage: 0, duration: 18,
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.90, centerY: 0.45 },
      lines: [
        { at: 0.3, text: 'Why wait until alignment is finished to start correcting a Class Two bite?' },
        { at: 8, text: 'Starting both together avoids months of waiting for heavy rectangular wires and can shorten overall treatment time.' }
      ] },
    { id: 'unlock', label: 'Composite bite turbos unlock posterior contacts', stage: 1, at: 2.1, duration: 10,
      camera: { preset: 'upperOcclusal', fit: 'upperAnterior', margin: 0.86, centerY: 0.45 },
      lines: [{ at: 0.3, text: 'First, temporary composite bite turbos disengage the posterior cusps, removing contacts that would otherwise resist correction.' }] },
    { id: 'light-system', label: 'Light elastics connect upper canines to lower molars', stage: 2, at: 0.1, duration: 23,
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.9, centerY: 0.45 }, display: { forces: true, separation: 2 },
      lines: [
        { at: 0.3, text: 'With the bite unlocked, light elastics connect the upper canines to the lower molars as alignment begins.' },
        { at: 11.8, text: 'Start with three-sixteenths-inch elastics rated at 2 to 3.5 ounces, and measure their force at working extension.' }
      ] },
    { id: 'dose', label: 'Measure light working force', stage: 2, at: 0.1, duration: 10,
      camera: { preset: 'threeQuarterLeft', fit: 'arch', margin: 0.90, centerY: 0.45 }, display: { forces: true, separation: 2 },
      lines: [{ at: 0.3, text: 'Aim for roughly 55 to 100 grams of traction, adjusted to the patient’s periodontal support and response.' }] },
    { id: 'ties', label: 'Reduce resistance at the bracket and wire', stage: 2, at: 0.1, duration: 10,
      camera: { preset: 'frontal', fit: 'anterior', margin: 0.83, centerY: 0.45 }, display: { separation: 2 },
      lines: [{ at: 0.3, text: 'Passive self-ligating brackets or loose figure-eight steel ties reduce resistance without tightly clamping the wire into the slot.' }] },
    { id: 'concurrent', label: 'Alignment and sagittal correction progress together', stage: 2, duration: 15, motion: 'morph',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.85, centerY: 0.45 }, display: { forces: true, separation: 2 },
      lines: [
        { at: 0.3, text: 'As alignment gets the teeth moving, the elastics add a gentle front-to-back pull through the periodontal ligament.' },
        { at: 10.3, text: 'This supports remodeling toward Class One.' }
      ] },
    { id: 'continue', label: 'Protect flexible round nickel titanium wires from overload', stage: 3, duration: 18, motion: 'morph',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.85, centerY: 0.45 }, display: { separation: 2 },
      lines: [
        { at: 0.3, text: 'Keep the pull light on 0.014 to 0.016-inch round nickel titanium wires.' },
        { at: 9.5, text: 'Excessive force can distort the wire, increase binding, and tip teeth instead of controlling them.' }
      ] },
    { id: 'monitor', label: 'Monitor vertical effects and incisor inclination', stage: 3, at: 5.9, duration: 10,
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.9, centerY: 0.45 }, display: { forces: true, separation: 2 },
      lines: [{ at: 0.3, text: 'Watch the vertical effects too: molar extrusion, incisor inclination, and changes in the occlusal plane still need monitoring.' }] },
    { id: 'transition', label: 'Progress from rectangular nickel titanium to stainless steel', stage: 4, duration: 10, motion: 'morph',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.85, centerY: 0.45 }, display: { separation: 2 },
      lines: [{ at: 0.3, text: 'As alignment improves, progress through rectangular nickel titanium before seating rigid rectangular stainless steel for finishing.' }] },
    { id: 'rigid', label: 'Finish with heavier elastics and rigid wire control', stage: 5, duration: 11, motion: 'morph',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.85, centerY: 0.45 }, display: { forces: true, separation: 0 },
      lines: [{ at: 0.3, text: 'When indicated, 4.5 to 6-ounce elastics then complete correction with better torque and occlusal-plane control on rigid wires.' }] },
    { id: 'payoff', label: 'Use early cooperation to overlap two treatment phases', stage: 6, at: 2.1, duration: 18,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.9, centerY: 0.45 },
      lines: [
        { at: 0.3, text: 'The advantage is simple: use early patient cooperation to align the teeth and correct the bite at the same time.' },
        { at: 10.5, text: 'Instead of waiting through two separate phases, overlap them, then finish with control.' }
      ] }
  ]
};
