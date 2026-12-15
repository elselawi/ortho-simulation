/**
 * Longitudinal teaching sequence, not a biological-response prediction.
 * Stage contract: 0 initial 55°/unbracketed 31 + continuous SS bypass;
 * 1 unchanged pose + bare labial eyelet, bands off; 2 unchanged pose + thread;
 * 3 six-second prescribed 55° -> 0° derotation, eyelet/thread retained;
 * 4 two-second eyelet/thread removal + bracketed 31 in passive continuous wire.
 * Adjacent tipping and the optional opposing-force alternative are NOT animated.
 */
export default {
  scenario: 'micro-eyelet-incisor-derotation',
  title: 'Micro-eyelet — bypass first, then derotate',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },
  shots: [
    {
      id: 'presenting-rotation', label: 'Initial — 55-degree lower incisor rotation',
      stage: 0, at: 0, duration: 9, motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: 'lowerAnterior', margin: 0.84, centerY: 0.45 },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'This lower left central incisor is severely rotated, leaving little room for a conventional twin bracket.' }],
    },
    {
      id: 'span-collapse', label: 'Problem — projected span collapses',
      stage: 0, at: 0, duration: 10, motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: 'lowerAnterior', margin: 0.87, centerY: 0.45, orbit: [-2, 2] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      tag: { text: 'SPAN COLLAPSE', tone: 'warn' },
      lines: [{ at: 0.5, text: 'With this severe rotation, the narrow crown leaves insufficient clearance and sharply reduces the usable interbracket span.' }],
    },
    {
      id: 'niti-caution', label: 'Conceptual risk — forced NiTi engagement, not demonstrated',
      stage: 0, at: 0, duration: 10, motion: 'still',
      camera: { preset: 'frontal', fit: 'lowerAnterior', margin: 0.84, centerY: 0.45 },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      tag: { text: 'DO NOT FORCE ENGAGE', tone: 'wrong' },
      lines: [{ at: 0.5, text: 'Do not force engagement: steep nickel titanium deflections can exceed recoverable strain, depending on the wire and activation.' }],
    },
    {
      id: 'bypass-support', label: 'Continuous stainless-steel bypass — adjacent tipping risk is conceptual',
      stage: 0, at: 0, duration: 10, motion: 'still',
      camera: { preset: 'threeQuarterLeft', fit: 'lowerAnterior', margin: 0.84, centerY: 0.45 },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'Those unwanted forces can tip adjacent teeth, so here is the fix: bypass the incisor with a continuous stabilizing wire.' }],
    },
    {
      id: 'bare-eyelet', label: 'Stage 1 — bare labial eyelet, no active thread, bands off',
      stage: 1, at: 0.2, duration: 8, motion: 'still',
      camera: { preset: 'frontal', fit: 'lowerAnterior', margin: 0.84, centerY: 0.45 },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'Bond the compact circular eyelet pad onto the accessible labial line angle, without crowding neighboring attachments.' }],
    },
    {
      id: 'thread-connection', label: 'Stage 2 — eyelet to bypass wire, unchanged tooth pose',
      stage: 2, at: 0.2, duration: 9, motion: 'still',
      camera: { preset: 'threeQuarterLeft', fit: 'lowerAnterior', margin: 0.84, centerY: 0.45 },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      tag: { text: 'LIGHT TANGENTIAL FORCE', tone: 'right' },
      lines: [{ at: 0.5, text: 'Now loop a light elastomeric thread from the eyelet to the bypass wire, directing traction tangentially.' }],
    },
    {
      id: 'moment-not-couple', label: 'Mechanics — single tangential force creates a moment, not a pure couple',
      stage: 2, at: 0.2, duration: 9, motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: 'lowerAnterior', margin: 0.84, centerY: 0.45 },
      display: { forces: true, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'This single force creates both a derotating moment and possible translation, while the base wire shares the reaction.' }],
    },
    {
      id: 'prescribed-derotation', label: 'Stage 3 — six-second prescribed derotation stretched to ten seconds',
      stage: 3, at: 0, duration: 10, motion: 'morph',
      camera: { preset: 'lowerOcclusal', fit: 'lowerAnterior', margin: 0.84, centerY: 0.45 },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'As the incisor turns toward the arch form, monitor translation and anchorage, adjusting the traction direction as needed.' }],
    },
    {
      id: 'alternative-not-shown', label: 'Aligned hold — opposing buccal-lingual forces are an alternative, not shown',
      stage: 3, at: 5.9, duration: 12, motion: 'still',
      camera: { preset: 'threeQuarterLeft', fit: 'lowerAnterior', margin: 0.84, centerY: 0.45 },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'An alternative, not shown here, uses paired buccal and lingual eyelets with equal, opposite, separated forces forming a couple.' }],
    },
    {
      id: 'passive-engagement', label: 'Stage 4 endpoint — eyelet removed, bracket and passive wire include 31',
      stage: 4, at: 1.9, duration: 9, motion: 'still',
      camera: { preset: 'frontal', fit: 'lowerAnterior', margin: 0.84, centerY: 0.45 },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'Once clearance permits, remove the eyelet and bond a conventional bracket that accepts the main wire passively.' }],
    },
    {
      id: 'reassess', label: 'Follow-up — reassess rather than promise speed',
      stage: 4, at: 1.9, duration: 9, motion: 'still',
      camera: { preset: 'lowerOcclusal', fit: 'lowerAnterior', margin: 0.86, centerY: 0.45, orbit: [-2, 2] },
      display: { forces: false, roots: false, gingiva: 100, separation: 8 },
      lines: [{ at: 0.5, text: 'Reassess at the next visit: derotate with the small attachment first, rather than distorting the main archwire.' }],
    },
  ],
};
