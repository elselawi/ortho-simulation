# Modular Auxiliaries & Anchors Catalog

Every auxiliary listed here is implemented in `src/ortho/auxiliaries/` and updates dynamically every animation frame as teeth move and jaws open.

> **Authoritative contract:** the field names, enums, and required shapes below are typed in
> `src/ortho/core/scenarioTypes.ts` (the `AuxSpec` discriminated union plus `AnchorRef`, `AnchorSite`,
> `WireSpec`, and `ToothPose`). That file is compiler-checked — if this document and the types ever
> disagree, the types win. Run `npm run typecheck` to catch drift before rendering.

---

## 1. Anchor Reference Formats (Used by `anchor`, `from`, `to`, `anchors`, `origin`, `target`)

1. **String tooth shorthand** (resolves to bracket slot, or labial surface if unbracketed):
   `'13'` or `'UR3'`
2. **Tooth anatomical or bracket site:**
   `{ tooth: '13', site: 'bracketHook' }`
   Valid `site` values:
   - `'slot'` (archwire slot center)
   - `'bracketHook'` or `'gingivalHook'` (integral ball hook on canines, premolars, and 6/7 molar tubes!)
   - `'auxTube'` (gingival auxiliary round tube on first molars `16`, `26`, `36`, `46`)
   - `'gingival'` / `'occlusal'` (above/below bracket tie-wings)
   - `'buccal'` / `'labial'` / `'lingual'` / `'palatal'` (enamel surface; optional `vRatio: 0..1` from CEJ to incisal)
   - `'occlusalSurface'` (cusp/occlusal table — ideal for posterior bite turbos!)
   - `'cr'` (Center of Resistance, ~36% down root)
   - `'apex'` (root apex)
   - Optional `offset: [mesialMm, occlusalMm, buccalMm]`
3. **Live Archwire Point:**
   `{ wireBetween: ['12', '13'], t: 0.5 }` (exact live position & tangent on the deformed archwire!)
4. **Named TAD Head:**
   `{ tad: 'tad-ur56' }` (must match `id` of a `type: 'tad'` declared in the same stage!)
5. **Named Hook / Button Tip:**
   `{ aux: 'hook-ur23' }` (must match `id` of a `type: 'hook'` or `type: 'button'` in the same stage!)
6. **Interradicular / Alveolar Bone Site (for TAD placement):**
   `{ betweenTeeth: ['15', '16'], apicalOffset: 6.5, buccalOffset: 1.0, side: 'buccal' }`
7. **Raw World mm:**
   `{ world: [x, y, z] }`

> **Stage Scoping Rule:** Whenever a stage defines `auxiliaries: [...]`, it **replaces** the previous stage's auxiliary list cleanly. Any TAD, hook, or button referenced by `{ tad: id }` or `{ aux: id }` must be included in that same stage's `auxiliaries` array (order within the array doesn't matter — the engine auto-sorts anchor providers before force deliverers!).

---

## 2. Archwires (`setup.wires` and `stages[i].wires`)

```js
wires: {
  upper: {
    alloy: 'ss',               // 'niti' | 'ss' | 'tma'
    size: '0.019x0.025"',      // '0.014"', '0.016"', '0.016x0.022"', '0.017x0.025"', '0.019x0.025"'
    profile: 'rectangular',    // 'round' | 'rectangular'
    visible: true,             // set false to simulate debond / passive retainer stage
    teeth: null,               // optional subset e.g. ['17','16','15'] for segmented archwire
    reverseCurveOfSpee: 0,     // optional mm vertical curve for deep-bite leveling
    loops: [                   // optional closing loops along archwire
      { between: ['12', '13'], style: 't-loop', height: 6.2, width: 2.6 },
      { between: ['22', '23'], style: 'teardrop', height: 5.8 }
    ]
  },
  lower: { alloy: 'niti', size: '0.016"', profile: 'round', visible: true },
  extra: [                     // optional segmented/overlay wires!
    { arch: 'upper', alloy: 'tma', size: '0.017x0.025"', teeth: ['12', '11', '21', '22'] }
  ]
}
```

---

## 3. Auxiliary Module Specifications

### A. Crimpable Hook / Power Arm (`type: 'hook'`)
```js
{
  type: 'hook',
  id: 'hook-ur23',                 // register anchor for { aux: 'hook-ur23' }
  wireBetween: ['12', '13'],       // rides dynamically on live archwire!
  t: 0.5,                          // 0..1 position between tooth A and tooth B
  style: 'powerArm',               // 'crimpable' (short ~3.2mm) | 'powerArm' (long ~6.8mm toward CR) | 'kobayashi'
  length: 6.5,                     // custom stem length in mm
  direction: 'gingival',           // 'gingival' | 'occlusal'
  bend: 'distal'                   // 'distal' | 'mesial' | 'straight'
}
```

### B. Bondable Button / Eyelet (`type: 'button'`)
```js
{
  type: 'button',
  id: 'btn-16-pal',
  tooth: '16',
  surface: 'palatal',              // 'lingual' | 'palatal' | 'buccal'
  style: 'button',                 // 'button' (mushroom cap) | 'eyelet' (surgical ring)
  vRatio: 0.52                     // optional height along crown (0=CEJ, 1=occlusal)
}
```

### C. Anterior / Posterior Bite Turbo (`type: 'biteTurbo'`)
```js
// Anterior palatal bite ramp (deep bite disclusion)
{ type: 'biteTurbo', tooth: '11', surface: 'palatal', width: 3.6, height: 2.8, depth: 2.2 }
// Posterior occlusal bite block (crossbite / open-bite clearance)
{ type: 'biteTurbo', tooth: '36', surface: 'occlusalSurface', width: 5.0, height: 4.5, depth: 2.4 }
```

### D. Titanium Orthodontic Mini-Implant / TAD (`type: 'tad'`)
```js
{
  type: 'tad',
  id: 'tad-ur56',                  // register anchor for { tad: 'tad-ur56' }
  betweenTeeth: ['15', '16'],      // interradicular placement!
  side: 'buccal',                  // 'buccal' | 'palatal' | 'lingual'
  apicalOffset: 6.5,               // mm apically from CEJ (6.5 interradicular; 9.5 IZC; 8.5 buccal shelf)
  buccalOffset: 1.0,               // mm outward from cortical plate
  length: 8.0,                     // endosseous screw length (mm)
  diameter: 1.6,                   // screw diameter (mm)
  insertionAngle: 22               // apical angulation in degrees (20-35° typical)
}
```

### E. Dynamic Stretching Elastics (`type: 'elastic'`)
```js
// Class II Elastic (Upper Canine Hook -> Lower First Molar Hook)
{
  type: 'elastic',
  anchors: [
    { tooth: '13', site: 'bracketHook' },
    { tooth: '46', site: 'bracketHook' }
  ],
  color: '#f0c97a',                // natural amber latex default; any hex supported
  thickness: 0.36
}

// Vertical Settling Triangle Elastic (Upper 3 -> Lower 3 -> Lower 4)
{
  type: 'elastic',
  anchors: [
    { tooth: '13', site: 'bracketHook' },
    { tooth: '43', site: 'bracketHook' },
    { tooth: '44', site: 'bracketHook' }
  ]
}

// Anterior Vertical Box Elastic (Open Bite Closure)
{
  type: 'elastic',
  anchors: [
    { tooth: '12', site: 'gingival' },
    { tooth: '22', site: 'gingival' },
    { tooth: '32', site: 'gingival' },
    { tooth: '42', site: 'gingival' }
  ]
}

// Posterior Crossbite Elastic (Upper 6 Palatal Button -> Lower 6 Buccal Hook)
{
  type: 'elastic',
  anchors: [
    { aux: 'btn-16-pal' },
    { tooth: '46', site: 'bracketHook' }
  ],
  lift: 0.1
}
```

### F. Elastomeric Power Chain (`type: 'powerChain'`)
```js
{
  type: 'powerChain',
  anchors: ['13', '12', '11', '21', '22', '23'],  // or include { tad: '...' } / { aux: '...' }
  color: '#6ba3be'                                 // pearl-blue, silver '#b8c4d0', clear '#dce4ee'
}
```

### G. NiTi Closed-Coil Spring (`type: 'closingCoil'`)
```js
{
  type: 'closingCoil',
  from: { tad: 'tad-ur56' },       // or { tooth: '16', site: 'bracketHook' }
  to: { aux: 'hook-ur23' },        // or { tooth: '13', site: 'bracketHook' }
  alloy: 'niti',
  turns: 16
}
```

### H. NiTi Open-Coil Spring (`type: 'openingCoil'`)
```js
// Threaded directly around the live archwire between two brackets!
{
  type: 'openingCoil',
  between: ['11', '13'],           // pushes 11 and 13 apart to open space for blocked-out 12!
  alloy: 'niti',
  turns: 12
}
```

### I. Transpalatal Arch (TPA) / Nance / Lower Lingual Arch (`type: 'palatalArch'`)
```js
{ type: 'palatalArch', style: 'tpa', teeth: ['16', '26'], omegaDirection: 'posterior' }
{ type: 'palatalArch', style: 'nance', teeth: ['16', '26'] }
{ type: 'palatalArch', style: 'lingualArch', teeth: ['46', '36'] }
```

### J. TMA Cantilever / Intrusion / Canine-Traction Spring (`type: 'cantilever'`)
```js
{
  type: 'cantilever',
  from: { tooth: '16', site: 'auxTube' },
  to: { aux: 'eyelet-13' },        // or { tooth: '12', site: 'slot' }
  alloy: 'tma',
  bow: 3.4                         // vestibular gingival arch clearance (mm)
}
```

### K. 3D Biomechanical Force Vector & CR Marker (`type: 'forceVector'` or stage `forceVectors: [...]`)
```js
{
  type: 'forceVector',
  origin: { tooth: '13', site: 'bracketHook' },
  direction: 'distal',             // 'mesial'|'distal'|'buccal'|'lingual'|'palatal'|'intrusion'|'extrusion' OR use `to: anchor`
  grams: 150,                      // scales arrow length cleanly
  showCR: true,                    // renders glowing amber Center of Resistance sphere on root!
  color: '#22d3ee'
}
```

### L. Stainless Steel Ligature Wire — Short, Long Figure-8, Laceback & Kobayashi (`type: 'ligatureWire'`)
```js
// Short single-tooth stainless steel ligature tie with twisted tucked pigtail
{
  type: 'ligatureWire',
  tooth: '11',
  style: 'short',                  // 'short' | 'shortFigure8' | 'kobayashi'
  pigtailCorner: 'distogingival',  // 'distogingival' | 'mesiogingival' | 'distoocclusal' | 'mesioocclusal'
  replaceElastomeric: true         // hides default O-ring while active (auto-restored on stage swap)
}

// Long continuous multi-tooth Figure-8 consolidation ligature across anterior or posterior segment
{
  type: 'ligatureWire',
  style: 'figure8',
  teeth: ['13', '12', '11', '21', '22', '23'],
  placement: 'over'                // 'over' (labial to archwire) | 'under' (under-tie consolidation)
}

// MBT passive canine laceback (double-helical SS tie from molar hook to canine bracket)
{
  type: 'ligatureWire',
  style: 'laceback',
  anchors: [{ tooth: '16', site: 'bracketHook' }, '13']
}

// Kobayashi ligature hook (registers named anchor for elastics/coils!)
{
  type: 'ligatureWire',
  id: 'kobi-43',
  style: 'kobayashi',
  tooth: '43'
}
```

### M. Elastomeric Rotation Wedge (`type: 'rotationWedge'`)
```js
{
  type: 'rotationWedge',
  tooth: '12',
  side: 'mesial',                  // 'mesial' | 'distal' tie-wing cushion
  thickness: 0.95,                 // labial cushion protrusion (mm)
  color: '#5da7d1'
}
```

### N. Archwire Stops, Gurin Locks & Protective Bumper Sleeves (`type: 'wireStop'`)
```js
// Midline crimpable archwire stop
{ type: 'wireStop', style: 'crimpable', wireBetween: ['11', '21'], t: 0.5 }

// Adjustable Gurin screw-lock with gingival elastic post (registers named anchor!)
{ type: 'wireStop', id: 'gurin-r', style: 'gurin', wireBetween: ['13', '14'], t: 0.5, hook: true }

// Translucent silicone protective bumper sleeve across an extraction or open span
{ type: 'wireStop', style: 'sleeve', between: ['13', '15'] }
```

### O. Individual-Tooth Torquing & Uprighting Springs (`type: 'torquingSpring'`)
```js
// Warren Torquing Spring (twin coils + gingival/incisal U-paddle)
{ type: 'torquingSpring', tooth: '11', style: 'warren', direction: 'palatalRoot' } // or 'labialRoot'

// Single-coil Root Uprighting Spring
{ type: 'torquingSpring', tooth: '23', style: 'uprighting', direction: 'distalRoot' } // or 'mesialRoot'
```

### P. Surgical Gold / SS Traction Chain (`type: 'tractionChain'`)
```js
{
  type: 'tractionChain',
  from: { aux: 'eyelet-13' },      // bonded surgical eyelet on impacted tooth
  to: { wireBetween: ['12', '14'], t: 0.5 },
  alloy: 'gold',                   // 'gold' (18k surgical gold) | 'ss'
  linkLength: 1.65
}
```

### Q. Fixed Palatal Expanders — Hyrax RPE, MARPE & Quad-Helix (`type: 'expander'`)
```js
{ type: 'expander', style: 'hyrax', teeth: ['14', '16', '24', '26'], activationMm: 3.4 }
{ type: 'expander', style: 'marpe', teeth: ['16', '26'], activationMm: 4.0 }
{ type: 'expander', style: 'quadHelix', teeth: ['16', '26'] }
```

### R. Fixed Class II Correctors — Forsus FRD & Herbst (`type: 'classIICorrector'`)
```js
// Bilateral Forsus Fatigue Resistant Device (telescopic push-rod + coaxial open-coil spring)
{ type: 'classIICorrector', side: 'right', style: 'forsus' }
{ type: 'classIICorrector', side: 'left', style: 'forsus' }

// Rigid Herbst telescopic rod with custom anchors
{ type: 'classIICorrector', style: 'herbst', from: { tooth: '16', site: 'auxTube' }, to: { wireBetween: ['43', '44'], t: 0.5 } }
```

### S. Bonded Fixed Lingual / Palatal Retainer (`type: 'fixedRetainer'`)
```js
{
  type: 'fixedRetainer',
  arch: 'lower',
  teeth: ['43', '42', '41', '31', '32', '33'],
  style: 'braided',                // 'braided' (coaxial Twistflex) | 'solid' | 'chain'
  vRatio: 0.56
}
```
