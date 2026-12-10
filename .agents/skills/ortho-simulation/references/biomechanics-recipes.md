# Clinical Orthodontic Biomechanics Recipes

These are clinical starting points, not drop-in modules. Each recipe names the presenting problem
and the mechanics that solve it; build the actual file from `references/scenario-template.ts` and
adjust magnitudes to the case.

## How to read a recipe

- Every `teeth` value is an **end-state delta from ideal**, not an increment. Stages merge
  field-by-field onto the previous stage, so a field you do not name survives.
- Recipe shorthand such as `11, 21: { ... }` means write the same object under each FDI key;
  `teeth` is keyed by one tooth at a time (`'11'`, `'21'`).
- **When a stage reverses a direction, clear the old field.** After a setup with `mesial: 2`, a
  retraction is `{ mesial: 0, distal: 5 }`; `{ distal: 5 }` alone nets only 3 mm. The same applies to
  `buccal` vs `lingual`/`palatal`, and to `extrusion`/`occlusal` vs `intrusion`.
- **Clear before you cross the ideal.** A setup `extrusion: 2` is corrected by `extrusion: 0`, not
  by `intrusion: 2`; `intrusion` is movement past the ideal occlusal plane. The same applies to
  `mesial`/`distal` and `buccal`/`lingual`/`palatal`.
- **Finishing stages** usually set `resetToIdeal: true` and `auxiliaries: []`. Reset clears tooth
  poses and arch shifts, but not `missing`/`bracket` flags, wires, or auxiliaries.
- **Removing auxiliaries requires an explicit list.** `auxiliaries: []` clears them; omitting the
  field inherits the previous stage's list, bite turbos and all.
- **Wire progression** stays light-to-heavy: round NiTi for leveling, rectangular NiTi or SS for
  working mechanics, SS or TMA for finishing. Do not move from a working rectangular wire back to a
  round NiTi wire without a clinical reason (for example, bonding a previously blocked-out tooth).
- **A stage `wires` object replaces both arches.** When a recipe changes only one arch, repeat the
  other arch's wire in the same object; an omitted arch falls back to the default `0.019x0.025"`
  SS wire.

## Typical presenting deltas

| Clinical finding | Starting magnitudes |
|---|---|
| Maxillary central diastema (2.4 mm) | `11, 21: { distal: 1.2, tip: -4 }` |
| Flared Class II division 1 upper incisors | `11, 21: { buccal: 2.8, torque: +14 }`, `12, 22: { buccal: 2.2, torque: +11 }` |
| Retroclined Class II division 2 upper centrals | `11, 21: { palatal: 1.2, torque: -16, extrusion: 1.6 }`, `12, 22: { buccal: 1.4, torque: +10 }` |
| Upper first-premolar extraction space (~7 mm) | `14: { missing: true }`, `24: { missing: true }`; retract `13, 23` into the site, then the incisors |
| Palatally blocked-out lateral incisor | `12: { palatal: 3.2, rotation: -22, intrusion: 1.0 }` |
| High buccally ectopic canine | `13: { buccal: 3.4, intrusion: 3.5, tip: +12 }` |
| Deep Curve of Spee | `44, 45, 34, 35: { intrusion: 1.8 }`, `41, 42, 31, 32: { extrusion: 2.0 }` |
| Unilateral right posterior crossbite | `16, 15, 14: { palatal: 2.8, torque: -12 }`, `46, 45, 44: { buccal: 1.2 }` |

---

## Recipe 1: Angle Class II Division 1 + Maxillary Central Diastema (Non-Extraction)

**Initial problem (`setup`):**
- `archShifts`: `lower: { sagittal: -3.2 }` (half-to-three-quarter cusp Class II).
- `11, 21`: `{ distal: 1.3, buccal: 2.4, torque: +13, tip: -5 }`.
- `12, 22`: `{ distal: 0.4, buccal: 1.6, torque: +9, rotation: +10 }`.
- `13, 23`: `{ buccal: 0.8, tip: +4 }`.

**Stage 1 — Leveling & alignment (`0.014"` → `0.016"` NiTi):** Derotate `12, 22` (`rotation: 0`),
start uprighting the centrals, and hold the Class II relationship. Reduce the diastema only
slightly (`11, 21: { distal: 1.0 }`).

**Stage 2 — Diastema closure & Class II correction (`0.019x0.025"` SS):**
- Upper anterior `powerChain` across `['13','12','11','21','22','23']` closes the 2.6 mm midline
  diastema and uprights the flared centrals; use `centerOfRotation: 'apex'` for controlled tipping.
- Set `11, 21: { distal: 0, buccal: 0, torque: 0, tip: 0 }` and `12, 22: { distal: 0, buccal: 0,
  torque: 0, rotation: 0 }` to clear the setup values.
- Bilateral Class II `elastic` (`U3 bracketHook` → `L6 bracketHook`) corrects the AP relationship
  while the lower arch `sagittal` moves toward 0.
- Add `forceVectors` for distal/lingual retraction on the upper incisors and canines, and for the
  mesial reaction on the lower first molars.

**Stage 3 — Root parallelism & settling (`0.017x0.025"` TMA):** Set `centerOfRotation: 'crown'` on
`11, 21` and express parallel roots (`tip: 0, torque: 0`); use a bilateral vertical triangle
`elastic` (`U3` → `L3` → `L4`).

**Stage 4 — Ideal Angle Class I finish:** `resetToIdeal: true`, `auxiliaries: []`, and a passive
`0.019x0.025"` SS wire (define `wires` explicitly; it is otherwise inherited).

---

## Recipe 2: Class II Extraction of Upper First Premolars (`14`, `24`) + TAD En-Masse Retraction

**Initial problem (`setup`):**
- `14: { missing: true }`, `24: { missing: true }` (healed sites, ~7 mm per side).
- `11, 21`: `{ buccal: 3.4, torque: +16 }`; `12, 22`: `{ buccal: 2.8, torque: +12 }`;
  `13, 23`: `{ mesial: 2.2, buccal: 1.5, tip: +6 }`.
- `archShifts`: `lower: { sagittal: -3.0 }` (molars finish in a therapeutic Class II; canines finish
  Class I).

**Stage 1 — Alignment (`0.016"` NiTi):** Level both arches and keep the extraction spaces open.

**Stage 2 — Maximum-anchorage en-masse retraction (`0.019x0.025"` SS):**
- Bilateral interradicular `tad`: `tad-ur56` between `['15','16']`, `tad-ul56` between `['25','26']`,
  `apicalOffset: 6.5`.
- Bilateral `hook` with `style: 'powerArm'`, `length: 6.5`, `wireBetween: ['12','13']` /
  `['22','23']`, so the line of force passes near the center of resistance and the anteriors retract
  bodily instead of tipping.
- Bilateral NiTi `closingCoil` from each TAD head to the corresponding hook.
- Retract the canines into the extraction sites first. **Clear `mesial` before adding `distal`:**
  `13, 23: { mesial: 0, distal: 3.0 }` is a 5.2 mm move from the setup position, not a 3 mm move.
- Retract the incisor segment distally and palatally; finish it at `11, 21: { buccal: 0, torque: 0 }`
  and `12, 22: { buccal: 0, torque: 0 }`. Keep `16, 26` anchored (the TADs carry the reaction).
- Add `forceVectors` showing the distal force on the anterior segment and the reciprocal mesial
  vector on the molars.

**Stage 3 — Finishing & torque detailing (`0.019x0.025"` SS):** Remove the coils and TADs
(`auxiliaries: []`), torque the anterior roots with `centerOfRotation: 'crown'`, and close residual
contacts.

---

## Recipe 3: Severe Anterior Crowding & Palatally Blocked-Out Lateral Incisor (`12`)

**Initial problem (`setup`):**
- `12`: `{ palatal: 3.4, rotation: -24, intrusion: 1.2, bracket: false }`.
- `11`: `{ distal: 1.4, rotation: +12 }`; `13`: `{ mesial: 1.8, buccal: 1.2, tip: +8 }`
  (the labial space is collapsed; `12` sits palatally).

**Stage 1 — Space opening (`0.016"` NiTi + open-coil spring):**
- `openingCoil` between `['11','13']` pushes `11` mesially and `13` distally to open about 7 mm.
- Keep `12` unbracketed while the space opens.
- Reduce the overlap: `11: { distal: 0 }` and `13: { mesial: 0 }` as the coil works.

**Stage 2 — Bond & labial alignment (`0.014"` NiTi):**
- Set `12: { bracket: true }` and bring it labially, occlusally, and upright:
  `{ palatal: 0, intrusion: 0, rotation: 0 }`.
- Derotate and level the adjacent teeth.

**Stage 3 — Finishing (`0.019x0.025"` SS):** Ideal arch form, contacts, and root torque.

---

## Recipe 4: Deep Overbite — Anterior Bite Turbos + Reverse Curve of Spee

**Initial problem (`setup`):**
- Deep overbite (~5.5 mm): `11, 21: { extrusion: 2.2, torque: -10 }`,
  `41, 42, 31, 32: { extrusion: 2.0 }`, `44, 45, 34, 35: { intrusion: 1.4 }` (deep Curve of Spee).

**Stage 1 — Anterior disclusion & leveling:**
- Bond palatal `biteTurbo` on `11` and `21` (`surface: 'palatal'`) to disclude the posteriors and let
  the premolars erupt.
- Lower `wires.lower.reverseCurveOfSpee: 2.2` on `0.016x0.022"` NiTi.

**Stage 2 — Incisor intrusion & Curve of Spee flattening (`0.017x0.025"` TMA):**
- Correct the extrusion first, then add only the intrusion the rendered overbite still needs:
  `11, 21: { extrusion: 0, intrusion: 0.3, torque: +4 }`,
  `41, 42, 31, 32: { extrusion: 0, intrusion: 0.2 }`. The clearing is most of the intrusion.
- Level the premolars occlusally: `44, 45, 34, 35: { intrusion: 0 }`.
- Note that `occlusal: 0` is **not** a reset; it adds nothing while the inherited `extrusion` stays.

**Stage 3 — Remove bite turbos & final settling:** Ideal ~2 mm overbite and Class I occlusion;
`resetToIdeal: true` for the final frame.

---

## Recipe 5: Anterior Open Bite — Posterior TAD Intrusion + Anterior Box Elastics

**Initial problem (`setup`):**
- `12, 11, 21, 22: { intrusion: 2.2 }`, `42, 41, 31, 32: { intrusion: 1.8 }`,
  `16, 17, 26, 27: { extrusion: 1.4 }`.

**Stage 1 — Alignment (`0.016"` NiTi).**

**Stage 2 — Posterior molar intrusion (`0.019x0.025"` SS + interradicular/Izc TADs + TPA):**
- Bilateral upper posterior `tad` (`betweenTeeth: ['16','17']` / `['26','27']`,
  `apicalOffset: 8.5`) plus a `palatalArch` TPA to prevent buccal flaring during intrusion.
- `powerChain` or `closingCoil` from the TAD head to the molar buccal hook delivers the intrusive
  force.
- Intrude `16, 17, 26, 27` by clearing the setup extrusion: `{ extrusion: 0 }` is a 1.4 mm
  intrusion from the presenting position. Leaving `extrusion: 1.4` in place cancels any added
  `intrusion` and the bite never opens.
- Add `intrusion` only for movement past the ideal occlusal plane; roughly 1 mm of posterior
  intrusion closes the bite 1 mm.
- Posterior intrusion lets the mandible autorotate upward and forward, closing the bite.

**Stage 3 — Anterior settling (`elastic` vertical box on `12, 22, 32, 42`):** Final positive
overbite of about 2 mm.

---

## Recipe 6: Unilateral Right Posterior Crossbite — TPA + Crossbite Elastics

**Initial problem (`setup`):**
- `14, 15, 16: { palatal: 2.6, torque: -12 }`, `44, 45, 46: { buccal: 1.0, torque: +8 }`.

**Stage 1 — Alignment + posterior bite turbo:** `0.016"` NiTi; `biteTurbo` on `36`
(`site: 'occlusalSurface'`) to unlock the crossbite.

**Stage 2 — Crossbite correction:**
- `button` (`id: 'btn-16-pal'`, `tooth: '16'`, `surface: 'palatal'`) plus a crossbite `elastic`
  (`anchors: [{ aux: 'btn-16-pal' }, { tooth: '46', site: 'bracketHook' }]`).
- Expanded upper `palatalArch` (`style: 'tpa'`).
- Expand the upper posterior segment by **clearing** the palatal and torque values:
  `14, 15, 16: { palatal: 0, torque: 0 }`. `buccal: 0` does not expand a tooth that was moved
  palatally; the palatal field is the one carrying the setup value.
- Upright the lower posterior segment: `44, 45, 46: { buccal: 0, torque: 0 }`.
- Add `forceVectors` for the buccal expansion on the upper segment and the lingual uprighting on the
  lower segment.

**Stage 3 — Remove the bite turbo & settle into Class I.**

---

## Recipe 7: Impacted Palatal Upper Canine (`13`) — Surgical Eyelet + TMA Cantilever

**Initial problem (`setup`):**
- `13`: `{ palatal: 4.5, intrusion: 5.5, tip: +28, torque: -18, bracket: false }`.

**Stage 1 — Space maintenance (`0.016"` NiTi upper, skipping `13`):** Level the arch, place an
`openingCoil` between `12` and `14`, and add a `palatalArch` TPA for molar anchorage.

**Stage 2 — Cantilever eruption mechanics:**
- After surgical exposure, bond a `button` eyelet on the canine:
  `{ id: 'eyelet-13', tooth: '13', surface: 'buccal', style: 'eyelet' }`. The buccal surface is used
  here so the buccal cantilever can reach it; a crown accessible only palatally needs a palatal
  button and a palatal traction path instead.
- Attach a `cantilever` from `{ tooth: '16', site: 'auxTube' }` to `{ aux: 'eyelet-13' }`,
  `alloy: 'tma'`.
- Bring `13` buccally and occlusally into the arch; at the end of the stage set
  `{ palatal: 0, intrusion: 0, tip: 0, torque: 0 }` (still `bracket: false`).

**Stage 3 — Bracket bonding & alignment (`0.014"` NiTi):** Set `13: { bracket: true }`, remove the
cantilever, and align the canine into the arch.

**Stage 4 — Finishing (`0.019x0.025"` SS):** Ideal Class I canine and root torque.

---

## Recipe 8: Angle Class III Camouflage — Lower Buccal-Shelf TADs + Class III Elastics

**Initial problem (`setup`):**
- `archShifts`: `lower: { sagittal: +3.8 }` (edge-to-edge or negative overjet).
- `41, 42, 31, 32: { buccal: 1.4, torque: +8 }` (dental compensation), `11, 21: { palatal: 0.8 }`.

**Stage 1 — Leveling (`0.016"` NiTi).**

**Stage 2 — Lower distalization + decompensation (`0.019x0.025"` SS):**
- Bilateral mandibular buccal-shelf `tad` (`betweenTeeth: ['46','47']` and `['36','37']`,
  `apicalOffset: 7.5`, `buccalOffset: 2.0`).
- Bilateral `closingCoil` from each lower TAD to the lower canine hook
  (`{ tooth: '43', site: 'bracketHook' }` / `33`).
- Bilateral Class III `elastic` (`L3 bracketHook` → `U6 bracketHook`).
- Correct the jaw relationship with `archShifts: { lower: { sagittal: 0 } }`.
- Decompensate the lower incisors: `41, 42, 31, 32: { buccal: 0, lingual: 1.0, torque: -6 }`.
- Procline the upper incisors: `11, 21: { palatal: 0, buccal: 0.8, torque: +6 }`,
  `12, 22: { buccal: 0.5, torque: +4 }`.
- Add `forceVectors` for lower distalization and the Class III elastic vector.

**Stage 3 — Finishing & settling into ideal Class I.**

---

## Recipe 9: Deep Bite + Protruded Uppers — Bilateral U2/U3 TAD Intrusion + 6-to-6 Chain

**Initial problem (`setup`):**
- 4.3 mm overbite with protruded, proclined upper incisors:
  `11, 21: { extrusion: 0.8, buccal: 1.5, torque: +10 }`,
  `12, 22: { extrusion: 0.6, buccal: 1.0, torque: +7 }`.
- Overerupted lower incisors on a retruded Curve of Spee: `41, 42, 31, 32: { extrusion: 1.2 }`,
  `44, 45, 34, 35: { intrusion: 0.9 }`, `46, 36: { intrusion: 0.5 }`.

**Stage 1 — Leveling (`0.016"` NiTi):** Overbite and protrusion essentially unchanged.

**Stage 2 — TAD intrusion + retraction (`0.016x0.022"` NiTi):**
- Bilateral interradicular `tad` between the lateral and canine roots:
  `{ id: 'tad-ur12-13', betweenTeeth: ['12','13'], apicalOffset: 7.5, buccalOffset: 1.2,
  insertionAngle: 25 }` (mirror on the left).
- `powerChain` from each TAD head to the **archwire** at the U1/U2 embrasure:
  `anchors: [{ tad: 'tad-ur12-13' }, { wireBetween: ['11','12'], t: 0.5 }]`. An 80 g pull resolves
  into roughly 62 g up, 44 g back, and 25 g palatal.
- `powerChain` **6-to-6 over every bracket** consolidates the arch, resists flaring, and retracts
  the protruded incisors continuously.
- Retract while intruding; clear the inherited extrusion, then add only the correction past ideal:
  `11, 21: { extrusion: 0, intrusion: 0.3, buccal: 0.75, torque: +5 }`,
  `12, 22: { extrusion: 0, intrusion: 0.2, buccal: 0.5, torque: +3 }`,
  `41, 42, 31, 32: { extrusion: 0, intrusion: 0.2 }`.

**Stage 3 — TAD intrusion phase 2 (`0.019x0.025"` SS upper, `0.017x0.025"` TMA lower with
`reverseCurveOfSpee`):** Maintain the intrusion, finish the retraction, and express ideal torque:
`11, 21: { buccal: 0.25, torque: +1 }`.

**Stage 4 — TAD removal & finishing (`0.019x0.025"` SS passive):** Final overbite near 2 mm,
normal overjet, `auxiliaries: []`.
