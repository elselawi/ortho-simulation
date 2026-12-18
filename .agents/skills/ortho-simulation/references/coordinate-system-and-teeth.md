# Tooth Map, Movement Coordinates & Jaw Relationships

All linear values are **millimeters** (`1 Three.js unit = 1 mm`); all angles are **degrees**. The
engine's own data is in `src/ortho/constants/dentalData.ts`; this file is a readable map of it.
Stage inheritance and merging are covered in `references/scenario-structure.md`.

---

## 1. Complete 32-Tooth Map

Any tooth reference in `teeth`, `wires`, `auxiliaries`, or anchors accepts **FDI**, **clinical**, or
**Universal** notation. **Prefer FDI** (`'11'`–`'48'`).

### Maxillary arch

| FDI | Clinical | Universal | Name | MD width (mm) | Roots | Appliance |
|---|---|---|---|---:|---:|---|
| `'18'` | `UR8` | `#1` | Upper right third molar | 8.40 | 3 | None |
| `'17'` | `UR7` | `#2` | Upper right second molar | 9.30 | 3 | Molar tube + hook |
| `'16'` | `UR6` | `#3` | Upper right first molar | 10.40 | 3 | Molar tube + hook + aux tube |
| `'15'` | `UR5` | `#4` | Upper right second premolar | 6.70 | 1 | Twin bracket + hook |
| `'14'` | `UR4` | `#5` | Upper right first premolar | 7.00 | 2 | Twin bracket + hook |
| `'13'` | `UR3` | `#6` | Upper right canine | 7.65 | 1 | Twin bracket + hook |
| `'12'` | `UR2` | `#7` | Upper right lateral incisor | 6.55 | 1 | Twin bracket |
| `'11'` | `UR1` | `#8` | Upper right central incisor | 8.60 | 1 | Twin bracket |
| `'21'` | `UL1` | `#9` | Upper left central incisor | 8.60 | 1 | Twin bracket |
| `'22'` | `UL2` | `#10` | Upper left lateral incisor | 6.55 | 1 | Twin bracket |
| `'23'` | `UL3` | `#11` | Upper left canine | 7.65 | 1 | Twin bracket + hook |
| `'24'` | `UL4` | `#12` | Upper left first premolar | 7.00 | 2 | Twin bracket + hook |
| `'25'` | `UL5` | `#13` | Upper left second premolar | 6.70 | 1 | Twin bracket + hook |
| `'26'` | `UL6` | `#14` | Upper left first molar | 10.40 | 3 | Molar tube + hook + aux tube |
| `'27'` | `UL7` | `#15` | Upper left second molar | 9.30 | 3 | Molar tube + hook |
| `'28'` | `UL8` | `#16` | Upper left third molar | 8.40 | 3 | None |

### Mandibular arch

| FDI | Clinical | Universal | Name | MD width (mm) | Roots | Appliance |
|---|---|---|---|---:|---:|---|
| `'38'` | `LL8` | `#17` | Lower left third molar | 9.20 | 2 | None |
| `'37'` | `LL7` | `#18` | Lower left second molar | 10.00 | 2 | Molar tube + hook |
| `'36'` | `LL6` | `#19` | Lower left first molar | 11.10 | 2 | Molar tube + hook + aux tube |
| `'35'` | `LL5` | `#20` | Lower left second premolar | 7.15 | 1 | Twin bracket + hook |
| `'34'` | `LL4` | `#21` | Lower left first premolar | 7.00 | 1 | Twin bracket + hook |
| `'33'` | `LL3` | `#22` | Lower left canine | 6.80 | 1 | Twin bracket + hook |
| `'32'` | `LL2` | `#23` | Lower left lateral incisor | 5.90 | 1 | Twin bracket |
| `'31'` | `LL1` | `#24` | Lower left central incisor | 5.40 | 1 | Twin bracket |
| `'41'` | `LR1` | `#25` | Lower right central incisor | 5.40 | 1 | Twin bracket |
| `'42'` | `LR2` | `#26` | Lower right lateral incisor | 5.90 | 1 | Twin bracket |
| `'43'` | `LR3` | `#27` | Lower right canine | 6.80 | 1 | Twin bracket + hook |
| `'44'` | `LR4` | `#28` | Lower right first premolar | 7.00 | 1 | Twin bracket + hook |
| `'45'` | `LR5` | `#29` | Lower right second premolar | 7.15 | 1 | Twin bracket + hook |
| `'46'` | `LR6` | `#30` | Lower right first molar | 11.10 | 2 | Molar tube + hook + aux tube |
| `'47'` | `LR7` | `#31` | Lower right second molar | 10.00 | 2 | Molar tube + hook |
| `'48'` | `LR8` | `#32` | Lower right third molar | 9.20 | 2 | None |

Brackets cover **7-to-7**; third molars are unbracketed. Molar tubes are used on the 6s and 7s,
with an auxiliary gingival tube on the 6s. Twin brackets cover the 5-to-5 teeth.

---

## 2. Tooth Pose Deltas

Every entry in `setup.teeth[fdi]` or `stages[i].teeth[fdi]` is a **delta from ideal Angle Class I**.
Unspecified teeth and fields inherit; see the stage-inheritance rule before reusing a value across
stages.

| Field | Units | Positive (`+`) | Negative (`-`) |
|---|---|---|---|
| `mesial` | mm | Toward the midline | Away from the midline |
| `distal` | mm | Away from the midline | Toward the midline |
| `buccal` | mm | Labially / buccally outward | Lingually / palatally inward |
| `lingual` / `palatal` | mm | Inward toward the tongue / palate | Buccally outward |
| `occlusal` / `extrusion` | mm | Toward the biting plane (extrusion) | Away from it |
| `intrusion` | mm | Apically into bone | Occlusally |
| `tip` | deg | Crown mesial, root distal (Andrews Key II) | Crown distal, root mesial |
| `torque` | deg | Crown labial/buccal, root lingual/palatal (Andrews Key III) | Crown lingual/palatal, root buccal |
| `rotation` | deg | Mesial-out (mesiobuccal) around the long axis — the same sense on both arches | Distal-out (negative rotation) |
| `centerOfRotation` | enum / mm | See §3 | See §3 |
| `missing` | boolean | `true` removes the tooth and heals the ridge | `false` (default) |
| `bracket` | boolean / object | `true` rebonds; object remounts with options | `false` debonds |

**Net movement** combines the signed fields:

```
net sagittal   = mesial - distal
net buccolingual = buccal - lingual - palatal
net vertical   = occlusal + extrusion - intrusion
```

**`bracket` object fields:** `{ placement, slotSize, hook, inverted, resinPad, placementError, ligatureColor, visible }`. `visible: false`
hides the mounted bracket; `bracket: false` is the plain debond form. `inverted: true` rotates the
bracket 180° in the coronal plane about the labiolingual axis: the slot is symmetric and still
seats the wire, while the integral hook moves from the apical-distal wing to the coronal-mesial
wing. This is the physical "flip" of the flip-don't-switch technique.

**`missing: true`** also hides the tooth's bracket and roots and triggers gingival ridge healing.

---

## 3. Center of Rotation (`centerOfRotation`)

The pivot used for the stage's angular delta. Translations are unaffected.

| Value | Pivot | Reads as |
|---|---|---|
| `'cr'` | Center of Resistance, ~36% down the root | Uncontrolled tipping (default) |
| `'apex'` | Near the root apex (~92% down) | Controlled tipping |
| `'crown'` / `'bracket'` | Bracket / FA point on the crown | Root torque; crown stays put |
| `'cej'` | Cementoenamel junction | Rotation around the neck of the tooth |
| number | Local Y in mm: `0` = CEJ, negative = apical, positive = crownward | Custom pivot |

`'cr'` is the default, so a stage that changes `tip`, `torque`, or `rotation` without naming a
`centerOfRotation` rotates around the center of resistance. The CoR `'apex'` pivot is 92% down the
root; the `AnchorSite` `'apex'` point (used by auxiliaries) is 96% down. They are different helpers.

---

## 4. Bracket System & Vertical Placement

Configure the arch-wide appliance in `setup.brackets`; override one tooth with
`teeth[fdi].bracket`:

```ts
setup: {
  brackets: {
    slotSize: '0.022',       // '0.018' | '0.022'
    placement: 'mid',        // 'apical' | 'mid' | 'coronal' | 0.24..0.76
    upperPlacement: 'mid',   // optional per-arch override
    lowerPlacement: 'mid',
    ligatureColor: '#38bdf8' // optional default O-ring colour
  }
}
```

| Placement | vRatio | Clinical use |
|---|---:|---|
| `'apical'` (gingival) | 0.34 | Intrusion / deep-bite leveling; raises the gingival zenith on long crowns. |
| `'mid'` (FA point) | tooth-specific ~0.41–0.59 | Standard straight-wire (MBT / Andrews) reference. |
| `'coronal'` (incisal/occlusal) | 0.63 | Extrusion / open-bite closure; smile-arc enhancement on upper incisors. |
| numeric | clamped to 0.24–0.76 | Explicit FA ratio when the clinical band is not precise enough. |

Precedence: per-tooth `bracket` > `upperPlacement` / `lowerPlacement` > `placement` > engine default.
Setting `hook: false` removes a tooth's integral hook; `hook: true` forces one even where the stock
bracket has none.

### Differential resin beneath a bracket pad

```ts
teeth: {
  '11': { bracket: { resinPad: {
    raisedHalf: 'apical', // 'apical' | 'coronal', anatomical even on inverted brackets
    thicknessMm: 0.45,   // added raised-edge separation; illustrative, not a clinical dose
    color: '#e3ae55'     // optional six-digit hex; defaults to warm ivory
  } } }
}
```

`thicknessMm` must be finite and in 0..1.5 mm. Zero produces no added wedge;
`resinPad: false` removes it. The rigid metal bracket (slot, wings, ligature and hook)
rotates about the opposite pad edge, with a contoured resin volume beneath it.
Local +Y is crownward in both arches: raising the apical half inclines the slot
coronally; raising the coronal half inclines it apically. Bracket-site anchor positions
and directions use the mounted tilted frame, so the wire still enters the slot.
The existing no-resin bracket geometry is unchanged.

Bracket object patches inherit previous options; `bracket: false` / `true` hide/rebond
without losing them. Hardware is snapshotted at stage boundaries, so random/backward
seeking restores the correct wedge and bracket visibility. `resetToIdeal` resets poses,
not inherited hardware; clear the wedge explicitly when needed.

This is visualization, not an adhesive-contact, wire-torsion or biological solver.
The original adapted pad surface approximates enamel; no adhesive flow or curing
physics is calculated. Wire cross-sectional stress and torque expression are not
solved, and added resin does not automatically translate the tooth lingually: prescribe
any teaching movement in `teeth` and explain that its amount is illustrative. In finishing,
account for the possible small lingual in-out change at a fixed wire path, slot play,
ligation, stiffness and the alveolar envelope.

### Bracket placement errors

For placement-accuracy demonstrations, move the rigid bracket without changing the tooth:

```ts
teeth: {
  '12': { bracket: { placementError: { mesialOffset: 0, buccalOffset: 0.25, angulation: 0, rotation: 8 } } },
  '13': { bracket: { placementError: { angulation: 10 } } },
  '14': { bracket: { placementError: { mesialOffset: 0.9 } } }
}
```

| Field | Unit | Positive direction |
|---|---:|---|
| `mesialOffset` | mm | Bracket moves mesially from the centered crown |
| `buccalOffset` | mm | Bracket moves outward along the buccal/labial normal |
| `angulation` | degrees | Coronal-plane tilt: the mesial tie-wing moves occlusally |
| `rotation` | degrees | Turns about the FACC: the mesial tie-wing moves labially/buccally |

These are geometric offsets of the mounted bracket (and its slot anchors), so the archwire visibly
deflects through a malpositioned slot. They do not calculate the tooth movement that follows: put
the expected endpoint in `teeth` and keep it illustrative. `{}` clears a previous error; the
whole object is replaced on each stage, not deep-merged. A bracket can combine placement errors
with `placement`, `resinPad`, and `inverted`. Validator limits are ±3 mm mesiodistally,
−1.5..3 mm buccolingually, and ±25° for each rotation. Use the tools to teach recognition and
early correction, not to imply a force or bond-failure sim.

---

## 5. Arch-Level Jaw Relationships (`archShifts`)

`archShifts` moves an entire arch — teeth and gingiva together — in world millimeters. Use it to
model a skeletal or jaw-relationship offset in `setup`; use per-tooth deltas for dental movement.
A treatment stage moves the value toward the desired finish (often 0).

| Axis | Positive (`+`) | Typical setup use |
|---|---|---|
| `sagittal` | Anterior, toward the lips | Class II: `lower: { sagittal: -3.5 }`; Class III: `lower: { sagittal: +3.5 }`, or split the discrepancy between both arches. |
| `vertical` | Superior (`+Y`) | Deep bite: raise the lower arch (`lower: { vertical: +1.5 }`) or lower the upper; open bite: the reverse. |
| `transverse` | Toward the patient's **left** (`+X`) | Midline shift or a functional mandibular shift. |

A stage may provide only the axes it changes; omitted axes keep the previous value.
`resetToIdeal: true` clears the inherited arch shifts before applying the stage's own values.

Full-cusp Class II is about 5–5.5 mm of sagittal discrepancy; half-cusp is about 3 mm. Split the
value between the arches when both jaws should move.
