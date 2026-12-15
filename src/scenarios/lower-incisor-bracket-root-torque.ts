import type { Scenario } from '../ortho/core/scenarioTypes.ts';

/** A prescribed root-torque teaching animation, not a bracket-prescription solver. */
export default {
  meta: {
    id: 'lower-incisor-bracket-root-torque',
    title: 'Lower-incisor bracket — UR2 labial root torque',
    subtitle: 'A −6° donor prescription on a palatally rooted upper right lateral incisor',
    classification: 'Angle Class I baseline with isolated UR2 palatal root inclination',
    category: 'Root Torque & Bracket Prescription',
    defaultCamera: 'threeQuarterRight',
    summary: 'FDI 12 receives a lower-incisor −6° torque bracket conceptually, followed by prescribed labial root correction about a stable crown. Visualization limit: the engine has no donor-bracket prescription field; the green ligature on an unchanged generic bracket is only a swap marker, not donor geometry or computed slot torque. No bracket inversion is used. Prescriptions are system specific: an upper lateral +8°/+10° versus lower incisor −6° gives a nominal 14–16° difference, not guaranteed expressed movement. Neither 0.019x0.025-inch wire in a .022-inch slot nor .017x.025-inch wire in a .018-inch slot is full dimension; wire-slot play, tolerances and engagement affect expression. All adjacent teeth stay fixed by animation prescription, not a biological anchorage guarantee. Clinical planning requires reciprocal anchorage assessment, alveolar bone-envelope assessment and root/periodontal monitoring; this is not a force or biological-response prediction.'
  },
  setup: {
    brackets: { slotSize: '0.022', placement: 'mid' },
    teeth: {
      '12': {
        torque: 16,
        centerOfRotation: 'crown',
        bracket: { hook: false, ligatureColor: '#94a3b8' }
      }
    },
    wires: {
      upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
      lower: false
    },
    auxiliaries: []
  },
  stages: [
    {
      id: 'presentation',
      name: 'Presentation — palatally inclined UR2 root',
      duration: 2,
      description: 'Static presentation: upper right lateral incisor has +16° torque delta about its crown, placing the root palatally while retaining crown position.',
      mechanicsNote: '0.022-inch brackets and upper 0.019x0.025-inch stainless steel wire; lower wire absent. This pose is prescribed, not calculated from a bracket prescription.',
      teeth: { '12': { torque: 16, centerOfRotation: 'crown' } },
      auxiliaries: [],
      forceVectors: []
    },
    {
      id: 'prescription-swap',
      name: 'Prescription swap — hold crown and root',
      duration: 2,
      description: 'Hold exactly the presenting tooth pose while marking the conceptual replacement with a lower-incisor −6° torque bracket in green.',
      mechanicsNote: 'Green ligature only: the bracket remains generic because donor prescriptions are unsupported. Hook absent; no inversion, no immediate tooth motion and no claim of a modeled −6° slot.',
      teeth: {
        '12': {
          torque: 16,
          centerOfRotation: 'crown',
          bracket: { hook: false, ligatureColor: '#22c55e' }
        }
      },
      auxiliaries: [],
      forceVectors: []
    },
    {
      id: 'root-correction',
      name: 'Labial root correction — crown-controlled torque',
      duration: 6,
      easing: 'easeInOutCubic',
      description: 'Reduce the UR2 torque delta from +16° to 0° about the crown, moving the palatal root labially without prescribed crown translation. Other teeth remain fixed.',
      mechanicsNote: 'Qualitative labial-apex and palatal-crown arrows indicate the intended root-torquing tendency, not literal forces applied at the apex or a calibrated couple. Arrow lengths are schematic, not grams. Crown control and fixed neighbors are animation constraints; reciprocal anchorage and bone/root monitoring remain essential clinically.',
      teeth: { '12': { torque: 0, centerOfRotation: 'crown' } },
      auxiliaries: [],
      forceVectors: [
        { id: 'ur2-labial-root-tendency', origin: { tooth: '12', site: 'apex' }, direction: 'labial', length: 6, color: '#22d3ee', showCR: true },
        { id: 'ur2-palatal-crown-tendency', origin: { tooth: '12', site: 'incisal' }, direction: 'palatal', length: 6, color: '#f59e0b' }
      ]
    },
    {
      id: 'result',
      name: 'Result — passive illustrative hold',
      duration: 2,
      description: 'Hold the corrected root position with the same stable crown and green swap marker; active force overlays removed.',
      mechanicsNote: 'Passive is the illustrative stage intent, not a computed zero-moment state of the donor bracket and wire. A 0° pose delta means the model baseline, not a measured absolute inclination. Actual finishing may require individual torque adjustment and ongoing root/bone monitoring.',
      teeth: { '12': { torque: 0, centerOfRotation: 'crown' } },
      auxiliaries: [],
      forceVectors: []
    }
  ]
} satisfies Scenario;
