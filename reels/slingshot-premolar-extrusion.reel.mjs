/**
 * Slingshot Extrusion — Lingually Blocked-Out Premolar · 9:16 teaching reel.
 *
 * The elastic itself is intentionally not rendered. The current elastic factory closes
 * multi-anchor paths into polygons and cannot faithfully route one band over the wire as a
 * pulley without risking an enamel-crossing or misleading loop. The narration gives the
 * exact clinical route; the scene shows the supported buttons, rigid base wire, qualitative
 * vector components, and prescribed tooth movement instead.
 */
export default {
  scenario: 'slingshot-premolar-extrusion',
  title: 'Slingshot Extrusion — Lingually Blocked-Out Premolar',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'problem-occlusal',
      label: 'Hook — upper right first premolar is blocked out lingually',
      stage: 0,
      at: 0,
      duration: 7.5,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: 'upperRight', margin: 0.88, centerY: 0.46 },
      lines: [
        {
          at: 0.4,
          text: 'The upper right first premolar sits low and palatal while neighboring teeth hold the arch.'
        }
      ]
    },
    {
      id: 'problem-profile',
      label: 'Three-quarter view — the crown sits below its neighbors',
      stage: 0,
      at: 0,
      duration: 6.5,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.92, centerY: 0.46 },
      lines: [
        {
          at: 0.4,
          text: 'Its crown must rise and move buccally without dropping adjacent marginal ridges.'
        }
      ]
    },
    {
      id: 'niti-temptation',
      label: 'Separate comparison — direct flexible-wire engagement',
      stage: 1,
      at: 2.9,
      duration: 8,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'upperRight', margin: 0.86, centerY: 0.46 },
      display: { forces: false },
      tag: { text: 'THE TEMPTING MOVE', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: 'Separate comparison: engaging a flexible nickel-titanium wire directly into the submerged premolar is tempting.'
        }
      ]
    },
    {
      id: 'niti-verdict',
      label: 'Verdict — reciprocal loading is not controlled extrusion',
      stage: 1,
      at: 2.9,
      duration: 8,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'upperRight', margin: 0.86, centerY: 0.46 },
      display: { forces: true },
      tag: { text: 'NOT THE FIX', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'That steep deflection can return intrusive and tipping loads to adjacent teeth, risking marginal-ridge collapse.'
        }
      ]
    },
    {
      id: 'rigid-base-hinge',
      label: 'Correction — rigid rectangular base wire',
      stage: 2,
      at: 2.9,
      duration: 7.5,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: 'upperRight', margin: 0.88, centerY: 0.46 },
      tag: { text: 'THE CORRECT WAY', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'Here is the correction: leave the premolar unengaged beneath a rigid rectangular stainless-steel base wire.'
        }
      ]
    },
    {
      id: 'optional-space-coil',
      label: 'Conditional insert — open coil for space maintenance',
      stage: 2,
      at: 2.9,
      duration: 8.5,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: 'upperRight', margin: 0.88, centerY: 0.46, orbit: [-2, 2] },
      lines: [
        {
          at: 0.4,
          text: 'If space needs holding, a passive open coil may be used separately; its load is not modeled here.'
        }
      ]
    },
    {
      id: 'buttons-bands-off',
      label: 'Buttons — buccal and lingual, elastic off',
      stage: 3,
      at: 2.4,
      duration: 7,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: 'upperRight', margin: 0.88, centerY: 0.46 },
      lines: [
        {
          at: 0.4,
          text: 'Bond low-profile buccal and lingual buttons; inspect both before attaching the elastic.'
        }
      ]
    },
    {
      id: 'sling-route-explained',
      label: 'Clinical sling route — narrated, not falsely drawn',
      stage: 4,
      at: 0.15,
      duration: 11.7,
      motion: 'still',
      camera: { preset: 'upperOcclusal', fit: 'upperRight', margin: 0.86, centerY: 0.46 },
      display: { forces: false },
      lines: [
        {
          at: 0.4,
          text: 'The band is omitted here; clinically, one 1/8- or 3/16-inch, 3.5-ounce elastic passes from lingual button, over the wire, onto the buccal button.'
        }
      ]
    },
    {
      id: 'extrusion-morph',
      label: 'Prescribed movement — extrusion with buccal guidance',
      stage: 4,
      duration: 9,
      motion: 'morph',
      camera: { preset: 'threeQuarterRight', fit: 'upperRight', margin: 0.90, centerY: 0.46 },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'The rigid wire acts as an occlusal pulley, combining both strands into one extrusive vector as the crown rises.'
        }
      ]
    },
    {
      id: 'result-buccal-guidance',
      label: 'Result — crown enters the arch with buccal guidance',
      stage: 4,
      at: 5.1,
      duration: 8.5,
      motion: 'still',
      camera: { preset: 'threeQuarterRight', fit: 'upperRight', margin: 0.90, centerY: 0.46 },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Its lingual leg adds gentle buccal pull, guiding the premolar into the arch without loading neighboring slots.'
        }
      ]
    },
    {
      id: 'reaction-and-finish',
      label: 'Finish — re-bond only after eruption into the arch',
      stage: 5,
      at: 2.7,
      duration: 6.8,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.92, centerY: 0.46 },
      lines: [
        {
          at: 0.4,
          text: 'After eruption, remove the buttons and bond the bracket once the wire sits passively.'
        }
      ]
    },
    {
      id: 'closing-thesis',
      label: 'Takeaway — vertical extrusion, guided buccally',
      stage: 5,
      at: 2.7,
      duration: 6,
      motion: 'still',
      camera: { preset: 'frontal', fit: 'arch', margin: 0.92, centerY: 0.46, orbit: [2, -1] },
      lines: [
        {
          at: 0.4,
          text: 'That is the controlled path: vertical extrusion with gentle buccal guidance.'
        }
      ]
    }
  ]
};
