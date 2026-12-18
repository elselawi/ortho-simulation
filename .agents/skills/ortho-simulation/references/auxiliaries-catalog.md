# Anchors & Auxiliaries Catalog

There are **20 auxiliary `type` values**. Each is implemented in `src/ortho/auxiliaries/` and
updates every animation frame as teeth move. The field names, enums, and required shapes are
compiler-checked in `src/ortho/core/scenarioTypes.ts` (`AuxSpec`, `AnchorRef`, `AnchorSite`,
`WireSpec`, `ToothPose`); that file lists every optional tuning field. This reference covers the
anchors and the fields that matter clinically.

Archwires are part of `setup.wires` / `stages[i].wires`, not the auxiliary list; their schema is in
`references/scenario-structure.md`. Only the fields shown in the examples and notes below are read by
the current factories; the type file may also declare tuning fields that are not rendered yet.

> **Stage scoping:** a stage that defines `auxiliaries` **replaces** the previous stage's list.
> A TAD, hook, button, Kobayashi tie, or Gurin lock referenced by `{ aux: id }` / `{ tad: id }`
> must be declared in that same stage. Order inside the array does not matter — the engine
> instantiates anchor providers before force deliverers.

---

## 1. Anchor Reference Formats

Every `anchor`, `from`, `to`, `origin`, `target`, and `anchors[]` entry is an `AnchorRef`.

| Form | Example | Resolves to |
|---|---|---|
| Tooth string | `'13'` or `'UR3'` | Bracket slot; the FA labial surface if the tooth is unbracketed. A string matching a declared auxiliary/TAD `id` resolves to that named anchor instead. |
| Tooth site | `{ tooth: '13', site: 'bracketHook' }` | A named point on the bracket or crown. |
| Live wire point | `{ wireBetween: ['12', '13'], t: 0.5 }` | Exact position and tangent on the deformed archwire; `t` is 0 at the first tooth and 1 at the second (the sampler clamps to 0.02–0.98). |
| Named TAD | `{ tad: 'tad-ur56' }` | Head of a `type: 'tad'` declared in the same stage. |
| Named attachment | `{ aux: 'hook-ur23' }` | Head of a declared hook, button/biteTurbo, Kobayashi ligature, or `wireStop`. |
| Bone site | `{ betweenTeeth: ['15', '16'], apicalOffset: 6.5, buccalOffset: 1.0, side: 'buccal' }` | Interradicular or alveolar point for a TAD. |
| World point | `{ world: [x, y, z] }` | Raw millimeters in scene space. |
| Span point | `{ between: [anchorA, anchorB], t: 0.5, buccalOffset: 1.0 }` | Live point interpolated between two anchors; positive `buccalOffset` is labial/buccal, negative is lingual. Used to shape a wire bow around a rotated tooth. |

`{ tad: ... }` and `{ aux: ... }` read the same named-anchor registry; the distinction is only
clinical labeling.

### `AnchorSite` values

| Site | Meaning |
|---|---|
| `'slot'` / `'bracket'` | Archwire slot center. |
| `'bracketHook'` / `'gingivalHook'` | Integral gingival ball hook (canines, premolars, 6s, 7s). |
| `'auxTube'` | Gingival auxiliary tube on the first molars (`16`, `26`, `36`, `46`). |
| `'gingival'` / `'occlusal'` | Above / below the bracket tie-wings. |
| `'buccal'` / `'labial'` | Labial enamel surface; optional `vRatio` (0 = CEJ, 1 = incisal; default = FA point). |
| `'lingual'` / `'palatal'` | Palatal/lingual enamel surface; optional `vRatio` (default 0.52). |
| `'occlusalSurface'` / `'cusp'` / `'incisal'` | Occlusal table / cusp tip / incisal edge. |
| `'cr'` / `'centerOfResistance'` | Center of Resistance, ~36% down the root. |
| `'apex'` | Near the root apex (~96% down the root). |

A tooth anchor may add `offset: [mesialMm, occlusalMm, buccalMm]`.

---

## 2. Auxiliary Modules

### A. Crimpable Hook / Power Arm (`hook`)

```js
{
  type: 'hook',
  id: 'hook-ur23',                 // register { aux: 'hook-ur23' }
  wireBetween: ['12', '13'],       // or tooth: '13' / anchor: <AnchorRef>
  t: 0.5,                          // 0..1 along that wire span (clamped 0.02–0.98)
  style: 'powerArm',               // 'crimpable' | 'powerArm' | 'kobayashi'
  length: 6.5,                     // stem length in mm
  direction: 'gingival',           // 'gingival' | 'occlusal' | 'mesial' | 'distal' | 'straight' | number
  bend: 'distal'                   // 'distal' | 'mesial' | 'straight' | number
}
```

### B. Bondable Button / Eyelet (`button`)

```js
{
  type: 'button',
  id: 'btn-16-pal',                // register { aux: 'btn-16-pal' }
  tooth: '16',                     // or anchor: <AnchorRef>
  surface: 'palatal',              // 'buccal' | 'lingual' | 'palatal' | 'labial' | 'occlusal'
  style: 'button',                 // 'button' | 'eyelet'
  vRatio: 0.52                     // optional crown height, 0 = CEJ, 1 = incisal
}
```

`site` is also accepted and can carry any `AnchorSite`, including `'occlusalSurface'`.

### C. Bite Turbo (`biteTurbo`)

```js
// Anterior palatal ramp for deep-bite disclusion
{ type: 'biteTurbo', tooth: '11', surface: 'palatal', width: 3.6, height: 2.8, depth: 2.2 }

// Posterior occlusal block for crossbite / open-bite clearance
{ type: 'biteTurbo', tooth: '36', site: 'occlusalSurface', width: 5.0, height: 4.5, depth: 2.4 }
```

`surface: 'occlusalSurface'` is not a valid `ButtonSpec.surface` value; use `site` for the
occlusal table.

### D. Titanium Mini-Implant / TAD (`tad`)

```js
{
  type: 'tad',
  id: 'tad-ur56',                  // register { tad: 'tad-ur56' }
  betweenTeeth: ['15', '16'],      // interradicular site
  side: 'buccal',                  // 'buccal' | 'palatal'
  apicalOffset: 6.5,               // mm apical to the CEJ midpoint
  buccalOffset: 1.0,               // mm outside the cortical plate
  length: 8.0,                     // endosseous screw length
  diameter: 1.6,
  insertionAngle: 22               // degrees; 20–35 typical
}
```

Use `apicalOffset` ~6.5 for interradicular, ~9.5 for the infrazygomatic crest, and ~8.5 for the
buccal shelf.

### E. Elastics (`elastic`)

```js
// Class II: upper canine hook → lower first molar hook
{
  type: 'elastic',
  anchors: [
    { tooth: '13', site: 'bracketHook' },
    { tooth: '46', site: 'bracketHook' }
  ],
  color: '#f0c97a',
  thickness: 0.36
}
```

Two anchors draw a line; three or four create a triangle or box. Also accepts `from`/`to` instead of
`anchors`, plus `crossbite` and `lift` (extra buccal clearance).

```js
// Crossbite vector: upper palatal button → lower buccal hook
{ type: 'elastic', anchors: [{ aux: 'btn-16-pal' }, { tooth: '46', site: 'bracketHook' }] }
```

### F. Elastomeric Power Chain (`powerChain`)

```js
{
  type: 'powerChain',
  anchors: ['13', '12', '11', '21', '22', '23'],  // or { tad }, { aux }, { wireBetween }
  color: '#6ba3be'                                 // pearl blue; silver '#b8c4d0', clear '#dce4ee'
}
```

Explicit twin-bracket engagement uses `{ tooth: '12', site: 'mesialWing' }`,
`'distalWing'`, or `'bothWings'` in `anchors`. These sites use the live bracket matrix
and the same dimensions as its physical heads; they follow bracket tilt/inversion and
render a selected wing-pair collar (or full wrap), with connected span endpoints.
Do not add `offset`: wing sites reject offsets, missing/unbracketed teeth, and molar
tubes rather than silently falling back to enamel. Plain tooth/slot anchors retain
the legacy appearance. Wing selection describes attachment geometry, not a force solver.

### G. NiTi Closed-Coil Spring (`closingCoil`)

```js
{
  type: 'closingCoil',
  from: { tad: 'tad-ur56' },
  to: { aux: 'hook-ur23' },
  alloy: 'niti',
  turns: 16
}
```

Optional `coilRadius`, `wireRadius`.

### H. NiTi Open-Coil Spring (`openingCoil`)

```js
{
  type: 'openingCoil',
  between: ['11', '13'],           // threaded over the live wire, pushing the teeth apart
  alloy: 'niti',
  turns: 12
}
```

Also accepts `from`/`to`, `coilRadius`, `wireRadius`, `arch`.

### I. Transpalatal Arch / Nance / Lingual Arch (`palatalArch`)

```js
{ type: 'palatalArch', style: 'tpa', teeth: ['16', '26'], omegaDirection: 'posterior' }
{ type: 'palatalArch', style: 'nance', teeth: ['16', '26'] }
{ type: 'palatalArch', style: 'lingualArch', teeth: ['36', '46'] }
```

Optional `vaultLift` (vertical palatal clearance).

### J. TMA Cantilever / Intrusion Spring (`cantilever`)

```js
{
  type: 'cantilever',
  from: { tooth: '16', site: 'auxTube' },
  to: { aux: 'eyelet-13' },        // or { tooth: '12', site: 'slot' }
  alloy: 'tma',
  bow: 3.4                         // vestibular-gingival clearance in mm
}
```

Optional `wireRadius`.

### K. 3D Force Vector & CR Marker (`forceVector`)

```js
{
  type: 'forceVector',
  origin: { tooth: '13', site: 'bracketHook' },
  direction: 'distal',             // or to: <AnchorRef>
  grams: 150,
  showCR: true,
  color: '#22d3ee'
}
```

`direction` accepts `'mesial'`, `'distal'`, `'buccal'`/`'labial'`, `'lingual'`/`'palatal'`,
`'occlusal'`/`'extrusion'`, `'intrusion'`/`'apical'`, or a raw `[x, y, z]`. The CR marker only
appears when the origin resolves to a tooth, not to a TAD or attachment. In a stage,
`forceVectors: [...]` is shorthand for entries of this type.

### L. Stainless Steel Ligature Wire (`ligatureWire`)

```js
// Single-tooth tie
{ type: 'ligatureWire', tooth: '11', style: 'short', pigtailCorner: 'distogingival' }

// Multi-tooth figure-8 consolidation
{ type: 'ligatureWire', style: 'figure8', teeth: ['13', '12', '11', '21', '22', '23'], placement: 'over' }

// Passive canine laceback
{ type: 'ligatureWire', style: 'laceback', anchors: [{ tooth: '16', site: 'bracketHook' }, '13'] }

// Kobayashi hook: registers a named anchor
{ type: 'ligatureWire', id: 'kobi-43', style: 'kobayashi', tooth: '43' }
```

Styles: `'short' | 'shortFigure8' | 'figure8' | 'laceback' | 'kobayashi'`. `placement` is `'over'`
(default) or `'under'`. Optional `pigtailCorner`, `replaceElastomeric`, `wireRadius`, `twists`,
`alloy`. With `style: 'short'`, an anchor on a wing site (`mesialWing` / `distalWing` instead of a
plain tooth string) wraps only that wing pair, leaving the opposite pair free for a rotation wedge;
the pigtail defaults to that same side unless `pigtailCorner` overrides it.

### M. Elastomeric Rotation Wedge (`rotationWedge`)

```js
{
  type: 'rotationWedge',
  tooth: '12',
  side: 'mesial',                  // 'mesial' | 'distal'
  thickness: 0.95,                 // labial cushion in mm
  color: '#5da7d1'
}
```

Optional `replaceElastomeric` (default true).

The cushion fills the open slot channel BEHIND the archwire on the chosen wing and registers a
wire bow (scaled from `thickness`) in the shared deflection registry, so the `DynamicArchwire`
sweeps the wire riding labially OVER the cushion instead of seating in that slot — the visible
deflection is the fulcrum of the first-order rotational couple (wedge pushes the prominent wing
lingualward; a rigid 0.010" SS tie anchored on the opposite wing pair pulls those wings labialward).
The archwire is lifted labially only on the cushion side; the opposite seat edge stays at the slot
so the steel tie cinches over the wire and holds it inside the bracket. The engagement sleeve
 grips only the wedge-side wing pair, leaving the opposite pair for the tie. The bow clears
automatically when the wedge is disposed.

### N. Archwire Stop / Gurin Lock / Sleeve (`wireStop`)

```js
{ type: 'wireStop', style: 'crimpable', wireBetween: ['11', '21'], t: 0.5 }
{ type: 'wireStop', id: 'gurin-r', style: 'gurin', wireBetween: ['13', '14'], hook: true }
{ type: 'wireStop', style: 'sleeve', between: ['13', '15'] }
```

Styles: `'crimpable' | 'gurin' | 'sleeve'`. A Gurin lock with `id` registers a named anchor;
`hook` controls its gingival post. Optional `length`, `arch`, `anchor`.

### O. Torquing & Uprighting Spring (`torquingSpring`)

```js
{ type: 'torquingSpring', tooth: '11', style: 'warren', direction: 'palatalRoot' }
{ type: 'torquingSpring', tooth: '23', style: 'uprighting', direction: 'distalRoot' }
```

`style`: `'warren' | 'uprighting'`. `direction`: `'palatalRoot' | 'labialRoot'` for Warren;
`'mesialRoot' | 'distalRoot'` for uprighting.
Warren `adjacentTeeth: ['12', '21']` extends the two lateral tails to brace those
live neighboring bracket slots rather than leaving short free ends. The tails update
independently of the target crown's inclination. `cinchBack: ['17', '27']` draws
SS archwire terminal bends distal to those molar slots (schematic anti-sliding restraint,
not a solved archwire constraint); match the base wire radius with `wireRadius`.
Incisal paddle (`labialRoot`) and gingival paddle (`palatalRoot`) sample the actual
enamel surface. Poses and arrows are prescribed; no spring force is calculated.

### P. Surgical Traction Chain (`tractionChain`)

```js
{
  type: 'tractionChain',
  from: { aux: 'eyelet-13' },
  to: { wireBetween: ['12', '14'], t: 0.5 },
  alloy: 'gold',                   // 'gold' (18k surgical) | 'ss'
  linkLength: 1.65
}
```

### Q. Palatal Expander (`expander`)

```js
{ type: 'expander', style: 'hyrax', teeth: ['14', '16', '24', '26'], activationMm: 3.4 }
{ type: 'expander', style: 'marpe', teeth: ['16', '26'], activationMm: 4.0 }
{ type: 'expander', style: 'quadHelix', teeth: ['16', '26'] }
```

`style`: `'hyrax' | 'marpe' | 'quadHelix'`. Optional `vaultLift`, `alloy`.

### R. Fixed Class II Corrector (`classIICorrector`)

```js
{ type: 'classIICorrector', side: 'right', style: 'forsus' }
{ type: 'classIICorrector', side: 'left', style: 'forsus' }
{ type: 'classIICorrector', style: 'herbst', from: { tooth: '16', site: 'auxTube' }, to: { wireBetween: ['43', '44'], t: 0.5 } }
```

`style`: `'forsus'` (telescopic rod + coaxial spring) or `'herbst'` (rigid telescopic rod). `side`
provides default anchors; explicit `from`/`to` override them. Optional `turns`.

### S. Bonded Fixed Retainer (`fixedRetainer`)

```js
{
  type: 'fixedRetainer',
  arch: 'lower',
  teeth: ['43', '42', '41', '31', '32', '33'],
  style: 'braided',                // 'braided' | 'solid' | 'chain'
  vRatio: 0.56,
  padColor: '#eef2f5'
}
```

### T. Active Wire Tie / Threaded Segment (`wireTie`)

A short round wire — usually a 12 (0.012-inch) NiTi segment in orthodontic shorthand — with two
modes. It can run from a bonded eyelet or attachment (`from`) to a live archwire point (`to`), or
be threaded from the previous bracket through an intermediate attachment (`through`) and into the
next bracket (`to`), or through every bracket around a full arch. The threaded form is how a
rotated tooth's eyelet is engaged without placing a rectangular base wire underneath it. The
tube follows every anchor each frame and uses the alloy's wire material.

```js
// A full continuous lower arch with the 12 NiTi wire threaded through the 31 eyelet and
// bowed labially on the mesial side / lingually on the distal side
{
  type: 'wireTie',
  id: 'niti-12',
  from: { tooth: '47', site: 'slot' },
  through: [
    { tooth: '46', site: 'slot' }, /* ...through 45-42... */ { tooth: '41', site: 'slot' },
    { between: [{ tooth: '41', site: 'slot' }, { aux: 'micro-eyelet' }], t: 0.5, buccalOffset: 1.0 },
    { aux: 'micro-eyelet' },
    { between: [{ aux: 'micro-eyelet' }, { tooth: '32', site: 'slot' }], t: 0.5, buccalOffset: -1.0 },
    { tooth: '32', site: 'slot' }, /* ...through 33-36... */
  ],
  to: { tooth: '37', site: 'slot' },
  alloy: 'niti',
  wireRadius: 0.18,
  threadInset: 0.37          // pull back to the eyelet ring centre (instead of its traction tip)
}
```

Optional `wireRadius` (mm) is visual; `bow` only applies to the simple two-anchor form and is
ignored when `through` is supplied. `threadInset` shifts each through point that is a named
attachment (for example `{ aux: 'eyelet-id' }`) along its local normal (negative) so the wire can
pass through an eyelet ring centre. Bracket-slot and ordinary tooth through-points stay on their
sites. Poses and force arrows remain prescribed teaching geometry; no wire stiffness or
plastic-deformation solver is implied.
