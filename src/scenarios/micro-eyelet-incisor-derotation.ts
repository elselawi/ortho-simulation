import type { Scenario, AuxSpec, WiresSpec, AnchorRef } from '../ortho/core/scenarioTypes.ts';

// Teaching animation: the tooth pose is prescribed and the force arrows are qualitative.
// No wire-strain, plastic-deformation or biological-response solver is implied.

/**
 * Upper arch context only. The lower arch deliberately has NO rectangular base wire while the
 * rotated incisor is being brought out: the only lower wire in the field is the 12 NiTi segment
 * threaded through the eyelet from bracket 41 to bracket 32.
 */
const upperContext: WiresSpec = {
  upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
  lower: false,
};

/** Once the eyelet has created clearance the residual rotation is finished on a light full arch. */
const lightFullLower: WiresSpec = {
  upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
  lower: { alloy: 'niti', size: '0.014"', profile: 'round' },
};

/** Passive rectangular finishing arches after the residual rotation has been corrected. */
const fullSteel: WiresSpec = {
  upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
  lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular' },
};

/** Compact eyelet on the deepest accessible part of the rotated labial surface. */
const eyelet: AuxSpec = {
  type: 'button', id: 'micro-eyelet', tooth: '31', surface: 'labial', style: 'eyelet',
  vRatio: 0.5, offset: [0.65, 0, 0],
};

const slot = (tooth: string): AnchorRef => ({ tooth, site: 'slot' });

/**
 * S-bend around the rotated incisor: the wire bows labially on the mesial side (before it
 * reaches the eyelet) and lingually on the distal side (after it leaves the eyelet). The
 * span anchors follow both the eyelet and the adjacent brackets through the animation.
 */
const bowMesial: AnchorRef = {
  between: [slot('41'), { aux: 'micro-eyelet' }], t: 0.5, buccalOffset: 1.0,
};
const bowDistal: AnchorRef = {
  between: [{ aux: 'micro-eyelet' }, slot('32')], t: 0.5, buccalOffset: -1.0,
};

/**
 * The continuous "12" NiTi archwire (12 thousandths of an inch = 0.012"). It runs around the
 * whole lower arch through every bracket from 47 to 37, skips the unbracketed 31 bracket and is
 * threaded through the 31 eyelet on the way from 41 to 32. There is no rectangular lower base
 * wire underneath it.
 *
 * `threadInset: 0.37` pulls the path back from the eyelet's outer traction tip (1.15 mm) to its
 * ring centre (0.78 mm), so the wire visibly passes through the eyelet rather than in front of it.
 */
const nitiTie: AuxSpec = {
  type: 'wireTie', id: 'niti-12',
  from: slot('47'),
  through: [
    slot('46'), slot('45'), slot('44'), slot('43'), slot('42'), slot('41'),
    bowMesial,
    { aux: 'micro-eyelet' },
    bowDistal,
    slot('32'), slot('33'), slot('34'), slot('35'), slot('36'),
  ],
  to: slot('37'),
  alloy: 'niti', wireRadius: 0.18, threadInset: 0.37,
};

const eyeletAssembly: AuxSpec[] = [eyelet, nitiTie];

/** Steel figure-8 tie used to finish the smaller residual rotation after the real bracket is on. */
const finishingTie: AuxSpec = {
  type: 'ligatureWire', tooth: '31', style: 'shortFigure8', placement: 'over',
  replaceElastomeric: true,
};

/**
 * Nominal light-force indicator towards the distal neighbour. The threaded wire has two arms
 * (to 41 and to 32); this single arrow is a teaching indicator, not a solved resultant.
 */
const tractionVectors = [{
  from: { aux: 'micro-eyelet' as const },
  to: { tooth: '32', site: 'slot' as const },
  grams: 25, showCR: true,
}];

export default {
  meta: {
    id: 'micro-eyelet-incisor-derotation',
    title: 'Micro-eyelet — 12 NiTi Tie, Then a Steel Ligature',
    classification: 'Angle Class I with an isolated severe mandibular incisor rotation',
    category: 'Targeted derotation',
    defaultCamera: 'lowerOcclusal',
    summary:
      'A severely rotated lower left central incisor has no room for a conventional bracket. A continuous 12 (0.012-inch) NiTi lower archwire runs through every bracket from 47 to 37, threads through a labial eyelet on 31, bows labially on the mesial side and lingually on the distal side around the rotated incisor, with no rectangular lower base wire under it. Its light continuous traction unwinds the severe rotation until a real bracket can be bonded; a stainless-steel figure-8 ligature then finishes the residual rotation. Poses, force arrows and wire geometry are prescribed teaching graphics, not a strain, plasticity or biological-rate prediction.',
  },
  setup: {
    brackets: { slotSize: '0.022', placement: 'mid' },
    teeth: { '31': { rotation: 55, bracket: false, centerOfRotation: 'cr' } },
    wires: upperContext,
  },
  stages: [
    {
      id: 'presentation', name: 'Severe rotation — no bracket, no lower archwire', duration: 2.2,
      description:
        'The lower left central incisor is rotated 55 degrees and unbracketed. No lower archwire is engaged at this stage: forcing even the smallest direct wire into the cramped span would demand a steep deflection.',
      mechanicsNote:
        'The large deflection is a qualitative risk, not a computed strain. Forcing a wire into this span can exceed its recoverable range and cause permanent deformation, with unwanted forces on the neighbours.',
      auxiliaries: [],
    },
    {
      id: 'eyelet', name: 'Bond a micro-eyelet on the accessible labial surface', duration: 2.2,
      description:
        'A compact eyelet is bonded on the deepest accessible part of the labial surface, where there is room for an attachment without a twin bracket or main-wire slot engagement.',
      auxiliaries: [eyelet],
    },
    {
      id: 'niti-tie', name: 'Thread the continuous 12 NiTi archwire through the eyelet', duration: 2.4,
      description:
        'The continuous light 12 (0.012-inch) NiTi archwire is threaded through the eyelet between the 41 and 32 brackets while remaining engaged in every other lower bracket from 47 to 37. It bows labially on the mesial side and lingually on the distal side around the rotated 31 and is the only lower wire in the field; there is no rectangular stainless-steel base wire beneath it.',
      mechanicsNote:
        'The arrow is a nominal 25 g light activation, not a patient-specific prescription. The adjacent brackets share the reaction. The continuous 12 NiTi archwire is the only lower wire, so its deflection is far smaller than forcing a heavier wire into the incisor.',
      auxiliaries: eyeletAssembly,
      forceVectors: tractionVectors,
    },
    {
      id: 'derotation', name: 'Light continuous traction unwinds the severe rotation', duration: 7.0,
      teeth: { '31': { rotation: 18, centerOfRotation: 'cr' } },
      auxiliaries: eyeletAssembly,
      description:
        'Prescribed rotation from 55 to 18 degrees. The eyelet and the threaded continuous 12 NiTi archwire remain active, with no lower rectangular base wire; adjacent teeth are held stable for teaching.',
      mechanicsNote:
        'The light continuous path and residual 18-degree rotation are illustrative. The threaded wire has two arms, to 41 and to 32; the single arrow is not a pure couple or a solved resultant. Anchorage is shared through the neighbours\' brackets.',
      forceVectors: tractionVectors,
    },
    {
      id: 'bracket', name: 'Enough clearance — remove the eyelet and bond the real bracket', duration: 2.2,
      teeth: { '31': { rotation: 18, bracket: true, centerOfRotation: 'cr' } },
      wires: lightFullLower, auxiliaries: [],
      description:
        'With the crown out of the tight rotated position there is room to bond a conventional bracket. The temporary eyelet and threaded NiTi segment are removed and the incisor joins a light 0.014-inch NiTi full arch, still carrying 18 degrees of residual rotation.',
      mechanicsNote:
        'The 18-degree residual is a teaching choice, not a threshold. The light archwire is chosen to keep engagement gentle while the real bracket is in place.',
    },
    {
      id: 'ligature-finish', name: 'A stainless-steel ligature finishes the residual rotation', duration: 6.0,
      teeth: { '31': { rotation: 0, bracket: true, centerOfRotation: 'cr' } },
      auxiliaries: [finishingTie],
      description:
        'A stainless-steel figure-8 ligature is seated over the real bracket and the last 18 degrees of rotation are corrected. The light continuous archwire maintains alignment.',
      mechanicsNote:
        'The figure-8 ligature is the finishing element named in the script. Prescribed rotation is shown without claiming a specific biological rate or a guaranteed number of visits.',
    },
    {
      id: 'final', name: 'Aligned — remove the finishing tie, passive full-arch steel', duration: 2.2,
      teeth: { '31': { rotation: 0, bracket: true } },
      wires: fullSteel, auxiliaries: [],
      description:
        'The incisor is aligned with the lower arch. The temporary finishing tie is removed and passive 0.019 x 0.025 stainless-steel arches are shown as the endpoint.',
      mechanicsNote:
        'The final passive arch is a teaching endpoint; torque, root position and retention still require clinical review.',
    },
  ],
} satisfies Scenario;
