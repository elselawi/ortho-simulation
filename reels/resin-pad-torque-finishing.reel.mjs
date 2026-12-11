/**
 * Thesis: choose the raised pad half to reverse torque without bending the wire.
 * Scenario poses show directional biomechanics, not a resin/contact/force solver.
 * Enlarged pad diagrams are composited reproducibly by the adjacent case-only
 * assets script after the normal reel renderer/narrator; no engine edits.
 */
export default {
  scenario: 'resin-pad-torque-finishing',
  title: 'Resin-Pad Torque — Finishing Without Wire Bends',
  fps: 30, width: 1080, height: 1920, fadeIn: 0, fadeOut: 0.6,
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'nadine', format: 'pcm' },
  shots: [
    {
      id: 'hook', label: 'A — Upright upper right central incisor',
      stage: 0, at: 2.8, duration: 9, motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'upperAnterior', margin: 0.82, centerY: 0.52 },
      display: { roots: true, gingiva: 15, theme: 'xray', forces: false },
      lines: [{ at: 0.4, text: 'An upright upper central incisor needs lingual root torque, but the finishing wire does not need a bend.' }],
    },
    {
      id: 'apical-load', label: 'A — Enlarged schematic: packable resin under the apical pad half',
      stage: 1, at: 3.8, duration: 9, motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: ['11', '21'], margin: 0.78, centerY: 0.60 },
      display: { roots: false, gingiva: 35, theme: 'xray', forces: false },
      lines: [{ at: 0.4, text: 'The bracket is rebonded with thicker packable resin under the apical half of its pad.' }],
    },
    {
      id: 'apical-seat', label: 'A — Seat the coronal edge flush; slot tilts coronally',
      stage: 1, at: 3.8, duration: 9, motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: ['11', '21'], margin: 0.78, centerY: 0.60 },
      display: { roots: false, gingiva: 35, theme: 'xray', forces: false },
      lines: [{ at: 0.4, text: 'Press the coronal edge flush against enamel before curing, so the slot tilts coronally, as this schematic shows.' }],
    },
    {
      id: 'engage-wire', label: 'Engage a slot-compatible rectangular TMA or stainless-steel wire',
      stage: 2, at: 0.1, duration: 10, motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: ['11', '21'], margin: 0.78, centerY: 0.60 },
      display: { roots: false, gingiva: 35, theme: 'xray', forces: false },
      lines: [{ at: 0.4, text: 'Now engage a near-full-size rectangular wire, in titanium molybdenum alloy or stainless steel, matched to the bracket slot.' }],
    },
    {
      id: 'move-a', label: 'A — Prescribed root-lingual and crown-labial movement',
      stage: 2, at: 0, duration: 9, motion: 'morph',
      camera: { preset: 'threeQuarterRight', fit: 'upperAnterior', margin: 0.80, centerY: 0.54, orbit: [0, 0], zoom: [1, 1] },
      display: { roots: true, gingiva: 15, theme: 'xray', forces: false },
      lines: [{ at: 0.4, text: 'The resulting torque couple moves the root lingually and tips the crown labially, helping upright incisors or prominent roots.' }],
    },
    {
      id: 'result-a', label: 'A — Hold the result from a complementary angle',
      stage: 2, at: 5.4, duration: 8, motion: 'still',
      camera: { preset: 'upperOcclusal', fit: 'upperAnterior', margin: 0.80, centerY: 0.54 },
      display: { roots: true, gingiva: 15, theme: 'xray', forces: false },
      lines: [{ at: 0.4, text: 'Actual torque varies with slot play, wire stiffness, ligation, and periodontal support.' }],
    },
    {
      id: 'compare-b', label: 'B — Independent opposite-torque example, not treatment reversal',
      stage: 4, at: 2.9, duration: 8, motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'upperAnterior', margin: 0.80, centerY: 0.54 },
      display: { roots: true, gingiva: 15, theme: 'xray', forces: false },
      lines: [{ at: 0.4, text: 'In a separate example, the crown needs lingual tipping and the root needs to move labially.' }],
    },
    {
      id: 'coronal-seat', label: 'B — Enlarged schematic: raise the coronal half and seat the apical edge flush',
      stage: 4, at: 2.9, duration: 10, motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: ['11', '21'], margin: 0.78, centerY: 0.60 },
      display: { roots: false, gingiva: 35, theme: 'xray', forces: false },
      lines: [{ at: 0.4, text: 'Reverse the resin wedge: raise the coronal half, press the apical edge flush, and the slot tilts apically.' }],
    },
    {
      id: 'move-b', label: 'B — Prescribed root-labial and crown-lingual movement',
      stage: 5, at: 0, duration: 9, motion: 'morph',
      camera: { preset: 'threeQuarterRight', fit: 'upperAnterior', margin: 0.80, centerY: 0.54, orbit: [0, 0], zoom: [1, 1] },
      display: { roots: true, gingiva: 15, theme: 'xray', forces: false },
      lines: [{ at: 0.4, text: 'Engaging the rectangular wire now reverses the couple, driving the root labially while tipping the crown lingually.' }],
    },
    {
      id: 'result-b', label: 'B — Hold result and confirm the angle before curing',
      stage: 5, at: 5.4, duration: 8, motion: 'still',
      camera: { preset: 'upperOcclusal', fit: 'upperAnterior', margin: 0.80, centerY: 0.54 },
      display: { roots: true, gingiva: 15, theme: 'xray', forces: false },
      lines: [{ at: 0.4, text: 'In either direction, set the angle before curing, follow the adhesive instructions, and check root limits.' }],
    },
    {
      id: 'inout', label: 'Account for the slight lingual in-out shift from added resin',
      stage: 6, at: 2.9, duration: 9, motion: 'still',
      camera: { preset: 'upperOcclusal', fit: 'upperAnterior', margin: 0.84, centerY: 0.54 },
      display: { roots: false, gingiva: 35, theme: 'xray', forces: false },
      lines: [{ at: 0.4, text: 'Also recheck in-out: at a fixed wire path, added resin tends to seat the tooth slightly more lingually.' }],
    },
    {
      id: 'close', label: 'Change the pad angle, not the wire',
      stage: 6, at: 2.9, duration: 7, motion: 'still',
      camera: { preset: 'frontal', fit: 'upperAnterior', margin: 0.82, centerY: 0.54 },
      display: { roots: false, gingiva: 35, theme: 'xray', forces: false },
      lines: [{ at: 0.4, text: 'Choose the raised half for root direction; change the pad angle, not the wire.' }],
    },
  ],
};
