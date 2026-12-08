# Coordinate System, Tooth Numbering & Movement Semantics

All linear measurements in OrthoSim 3D use **millimeters (`1 Three.js unit = 1 mm`)** and all angles use **degrees**.

---

## 1. Complete 32-Tooth Reference Table

Any tooth reference in `teeth`, `wires`, `auxiliaries`, or anchors accepts **FDI**, **Clinical**, or **`#Universal`** notation interchangeably. **FDI strings (`'11'`..`'48'`) are recommended.**

### Maxillary Arch (Upper — Brackets 7-to-7: `17`..`27`; `18`/`28` unbracketed)
| FDI | Clinical | Universal | Name | MD Width (mm) | Roots | Appliance |
|---|---|---|---|---:|---:|---|
| `'18'` | `UR8` | `#1` | Upper Right Third Molar | 8.4 | 3 | None |
| `'17'` | `UR7` | `#2` | Upper Right Second Molar | 9.3 | 3 | Molar Tube |
| `'16'` | `UR6` | `#3` | Upper Right First Molar | 10.4 | 3 | Molar Tube + Aux Tube |
| `'15'` | `UR5` | `#4` | Upper Right Second Premolar | 6.7 | 1 | Twin Bracket + Hook |
| `'14'` | `UR4` | `#5` | Upper Right First Premolar | 7.0 | 2 | Twin Bracket + Hook |
| `'13'` | `UR3` | `#6` | Upper Right Canine | 7.7 | 1 | Twin Bracket + Hook |
| `'12'` | `UR2` | `#7` | Upper Right Lateral Incisor | 6.6 | 1 | Twin Bracket |
| `'11'` | `UR1` | `#8` | Upper Right Central Incisor | 8.6 | 1 | Twin Bracket |
| `'21'` | `UL1` | `#9` | Upper Left Central Incisor | 8.6 | 1 | Twin Bracket |
| `'22'` | `UL2` | `#10` | Upper Left Lateral Incisor | 6.6 | 1 | Twin Bracket |
| `'23'` | `UL3` | `#11` | Upper Left Canine | 7.7 | 1 | Twin Bracket + Hook |
| `'24'` | `UL4` | `#12` | Upper Left First Premolar | 7.0 | 2 | Twin Bracket + Hook |
| `'25'` | `UL5` | `#13` | Upper Left Second Premolar | 6.7 | 1 | Twin Bracket + Hook |
| `'26'` | `UL6` | `#14` | Upper Left First Molar | 10.4 | 3 | Molar Tube + Aux Tube |
| `'27'` | `UL7` | `#15` | Upper Left Second Molar | 9.3 | 3 | Molar Tube |
| `'28'` | `UL8` | `#16` | Upper Left Third Molar | 8.4 | 3 | None |

### Mandibular Arch (Lower — Brackets 7-to-7: `47`..`37`; `48`/`38` unbracketed)
| FDI | Clinical | Universal | Name | MD Width (mm) | Roots | Appliance |
|---|---|---|---|---:|---:|---|
| `'38'` | `LL8` | `#17` | Lower Left Third Molar | 9.2 | 2 | None |
| `'37'` | `LL7` | `#18` | Lower Left Second Molar | 10.0 | 2 | Molar Tube |
| `'36'` | `LL6` | `#19` | Lower Left First Molar | 11.0 | 2 | Molar Tube + Aux Tube |
| `'35'` | `LL5` | `#20` | Lower Left Second Premolar | 7.2 | 1 | Twin Bracket + Hook |
| `'34'` | `LL4` | `#21` | Lower Left First Premolar | 7.0 | 1 | Twin Bracket + Hook |
| `'33'` | `LL3` | `#22` | Lower Left Canine | 6.8 | 1 | Twin Bracket + Hook |
| `'32'` | `LL2` | `#23` | Lower Left Lateral Incisor | 5.9 | 1 | Twin Bracket |
| `'31'` | `LL1` | `#24` | Lower Left Central Incisor | 5.4 | 1 | Twin Bracket |
| `'41'` | `LR1` | `#25` | Lower Right Central Incisor | 5.4 | 1 | Twin Bracket |
| `'42'` | `LR2` | `#26` | Lower Right Lateral Incisor | 5.9 | 1 | Twin Bracket |
| `'43'` | `LR3` | `#27` | Lower Right Canine | 6.8 | 1 | Twin Bracket + Hook |
| `'44'` | `LR4` | `#28` | Lower Right First Premolar | 7.0 | 1 | Twin Bracket + Hook |
| `'45'` | `LR5` | `#29` | Lower Right Second Premolar | 7.2 | 1 | Twin Bracket + Hook |
| `'46'` | `LR6` | `#30` | Lower Right First Molar | 11.0 | 2 | Molar Tube + Aux Tube |
| `'47'` | `LR7` | `#31` | Lower Right Second Molar | 10.0 | 2 | Molar Tube |
| `'48'` | `LR8` | `#32` | Lower Right Third Molar | 9.2 | 2 | None |

---

## 2. Tooth Pose Delta Fields (Anatomical Local Frame)

Every entry in `setup.teeth[fdi]` or `stages[i].teeth[fdi]` specifies **deltas relative to ideal Angle Class I**. Unspecified teeth in a stage automatically hold their previous stage's pose (unless `resetToIdeal: true` is set on the stage).

| Field | Units | Positive (`+`) Meaning | Negative (`-`) Meaning |
|---|---|---|---|
| `mesial` | mm | Moves tooth **toward midline** along arch | Moves tooth distally |
| `distal` | mm | Moves tooth **away from midline** (alias for `-mesial`) | Moves tooth mesially |
| `buccal` | mm | Moves tooth **labially / buccally outward** | Moves tooth lingually/palatally |
| `lingual` / `palatal` | mm | Moves tooth **inward toward tongue/palate** | Moves tooth buccally |
| `occlusal` / `extrusion` | mm | **Extrudes** tooth toward biting plane | **Intrudes** tooth toward root apex |
| `intrusion` | mm | **Intrudes** tooth apically into bone | Extrudes tooth |
| `tip` | deg | **Crown mesial**, root distal angulation | **Crown distal**, root mesial |
| `torque` | deg | **Crown labial/buccal proclination**, root lingual/palatal | **Crown lingual/palatal retroclination**, root buccal |
| `rotation` | deg | **Mesial-out** (mesiobuccal) rotation around long axis | **Distal-out** (distobuccal) rotation |
| `centerOfRotation` | string / mm | `'cr'` (default, ~36% down root: uncontrolled tipping), `'apex'` (controlled tipping), `'crown'` / `'bracket'` (root torque!), `'cej'`, or custom mm |
| `missing` | boolean | `true` removes the tooth (e.g., extracted `14`, `24`) and smoothly heals the gingival ridge! | `false` (default) |
| `bracket` | boolean / object | `false` omits the bracket (e.g., impacted tooth); object supports `{ placement: 'apical'\|'mid'\|'coronal'\|0.24..0.76, slotSize: '0.018'\|'0.022', hook: boolean, ligatureColor: '#38bdf8' }` | `true` (default for 7-to-7) |

### Arch-Wide Bracket Configuration (`setup.brackets`)
Configure the fixed appliance slot system and default vertical bonding height globally or per arch:
```js
setup: {
  brackets: {
    slotSize: '0.022',       // '0.018' or '0.022' (open labial U-channel slot!)
    placement: 'mid',        // 'apical' (gingival) | 'mid' (FA) | 'coronal' (incisal/occlusal)
    upperPlacement: 'mid',   // optional per-arch override (e.g. 'apical' on upper for smile arc / deep bite)
    lowerPlacement: 'mid'
  }
}
```
Clinical guidance:
- **`apical`** (gingival): favors intrusion / deep-bite opening or raising gingival zeniths on elongated crowns.
- **`mid`** (FA point): standard straight-wire MBT/Andrews reference.
- **`coronal`** (incisal/occlusal): favors extrusion / anterior open-bite closure or smile-arc enhancement on upper incisors.

---

## 3. Arch-Level Jaw Relationships (`archShifts`)

`archShifts` shifts an entire arch (teeth + gingiva together) in world millimeters:
- `sagittal`: `+` moves arch **anteriorly** (forward toward lips), `-` moves arch **posteriorly** (backward).
  - **Full-cusp Angle Class II (mandibular retrusion):** `lower: { sagittal: -5.5 }` (or split: `upper: { sagittal: +2.0 }, lower: { sagittal: -3.5 }`).
  - **Half-cusp Angle Class II:** `lower: { sagittal: -3.0 }`.
  - **Angle Class III:** `lower: { sagittal: +4.0 }` (or `upper: { sagittal: -1.5 }, lower: { sagittal: +2.5 }`).
- `vertical`: `+` moves superiorly (`+Y`), `-` moves inferiorly (`-Y`).
  - **Deep Overbite:** `lower: { vertical: +1.5 }` plus incisor extrusion.
  - **Anterior Open Bite:** posterior extrusion or anterior intrusion (`intrusion: 2.5` on `12,11,21,22,42,41,31,32`).
- `transverse`: `+` moves toward patient's LEFT (`+X`), `-` toward patient's RIGHT (`-X`) — ideal for **midline shift** or functional mandibular shift!

---

## 4. Clinical Quantitative Cheat Sheet

| Clinical Finding | Typical Delta Values |
|---|---|
| Maxillary central diastema (2.4 mm gap) | `11: { distal: 1.2, tip: -4 }`, `21: { distal: 1.2, tip: -4 }` |
| Flared Class II Div 1 upper incisors | `11, 21: { buccal: 2.8, torque: +14 }`, `12, 22: { buccal: 2.2, torque: +11 }` |
| Retroclined Class II Div 2 upper centrals | `11, 21: { palatal: 1.2, torque: -16, extrusion: 1.6 }`, `12, 22: { buccal: 1.4, torque: +10 }` |
| Upper 4s extraction space (~7.0 mm) | `14: { missing: true }`, `24: { missing: true }` (retract `13,23` distal 5–6 mm, then `12–22` palatal/distal!) |
| Palatally blocked-out lateral incisor | `12: { palatal: 3.2, rotation: -22, intrusion: 1.0 }` |
| High buccally ectopic canine | `13: { buccal: 3.4, intrusion: 3.5, tip: +12 }` |
| Deep Curve of Spee | `44, 45, 34, 35: { intrusion: 1.8 }`, `41, 42, 31, 32: { extrusion: 2.0 }` |
| Posterior unilateral crossbite (right) | `16, 15, 14: { palatal: 2.8, torque: -12 }`, `46, 45, 44: { buccal: 1.2 }` |
