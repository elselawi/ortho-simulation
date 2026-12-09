# Clinical Orthodontic Biomechanics Simulation Blueprints

Use these clinically authentic recipes when designing scenarios so tooth trajectories, wire progressions, anchorage reactions, and auxiliaries match real orthodontics.

---

## Recipe 1: Angle Class II Division 1 + Maxillary Central Diastema (Non-Extraction)
**Initial Problem (`setup`):**
- `archShifts`: `lower: { sagittal: -3.2 }` (half-to-three-quarter cusp Class II)
- `teeth`:
  - `11`: `{ distal: 1.3, buccal: 2.4, torque: +13, tip: -5 }`
  - `21`: `{ distal: 1.3, buccal: 2.4, torque: +13, tip: -5 }`
  - `12`: `{ distal: 0.4, buccal: 1.6, torque: +9, rotation: +10 }`
  - `22`: `{ distal: 0.4, buccal: 1.6, torque: +9, rotation: +10 }`
  - `13, 23`: `{ buccal: 0.8, tip: +4 }`
- **Stage 1 — Leveling & Alignment (`0.014"` → `0.016"` NiTi):** Derotate `12, 22`, level arch form, hold Class II & central spacing slightly reduced.
- **Stage 2 — Diastema Closure & Class II Correction (`0.019x0.025"` SS):**
  - Upper anterior `powerChain` (`['13','12','11','21','22','23']`) closing the 2.6 mm midline diastema and uprighting flared centrals (`centerOfRotation: 'apex'` controlled tipping!).
  - Bilateral Class II `elastic` (`U3 bracketHook -> L6 bracketHook`) correcting AP molar/canine relationship (`lower.sagittal` advancing / upper incisors retracting).
  - Add `forceVectors` showing distal/lingual retraction on U1s/U3s and mesial vector on L6s.
- **Stage 3 — Root Parallelism & Settling (`0.017x0.025"` TMA):**
  - Parallel central roots (`centerOfRotation: 'crown'`, `tip: 0`, `torque: 0`).
  - Bilateral vertical triangle settling `elastic` (`U3 -> L3 -> L4`).
- **Stage 4 — Ideal Angle Class I Finish:** `resetToIdeal: true`, clean settled Class I occlusion, auxiliaries removed.

---

## Recipe 2: Class II Extraction of Upper First Premolars (`14`, `24`) + TAD En-Masse Retraction
**Initial Problem (`setup`):**
- `14: { missing: true }`, `24: { missing: true }` (healed extraction sites, 7 mm space per side!)
- `11, 21`: `{ buccal: 3.4, torque: +16 }`; `12, 22`: `{ buccal: 2.8, torque: +12 }`; `13, 23`: `{ mesial: 2.2, buccal: 1.5, tip: +6 }`
- `archShifts`: `lower: { sagittal: -3.0 }` (molar finishes therapeutic Class II, canine finishes Class I!)
- **Stage 1 — Alignment (`0.016"` NiTi):** Level upper & lower arches, keep extraction spaces open.
- **Stage 2 — Maximum Anchorage En-Masse Retraction (`0.019x0.025"` SS):**
  - Bilateral interradicular `tad` (`tad-ur56` between `['15','16']`, `tad-ul56` between `['25','26']`, `apicalOffset: 6.5`).
  - Bilateral long gingival `hook` (`style: 'powerArm'`, `length: 6.5`, `wireBetween: ['12','13']` and `['22','23']`) so line of force passes near Center of Resistance → **bodily retraction without incisor dumping!**
  - Bilateral NiTi `closingCoil` (`from: { tad: 'tad-ur56' }, to: { aux: 'hook-ur23' }`).
  - Retract `13, 23` distally ~5.5 mm and `12, 11, 21, 22` palatally/distally cleanly while `16, 26` remain rock-solid anchored (zero anchorage loss thanks to TADs!).
- **Stage 3 — Finishing & Torque Detailing (`0.019x0.025"` SS):** Remove coils/TADs, torque anterior roots (`centerOfRotation: 'crown'`), close residual contact points.

---

## Recipe 3: Severe Anterior Crowding & Palatally Blocked-Out Lateral Incisor (`12`)
**Initial Problem (`setup`):**
- `12`: `{ palatal: 3.4, rotation: -24, intrusion: 1.2, bracket: false }` (blocked out palatally; space collapsed!)
- `11`: `{ distal: 1.4, rotation: +12 }`, `13`: `{ mesial: 1.8, buccal: 1.2, tip: +8 }`
- **Stage 1 — Space Opening (`0.016x0.022"` SS + Open-Coil Spring):**
  - `openingCoil` (`between: ['11', '13']`) pushing `11` mesially and `13` distally to open 7.0 mm space!
  - `12` stays unbracketed palatally while space opens.
- **Stage 2 — Bond & Labial Alignment (`0.014"` NiTi):**
  - Set `12: { bracket: true }` and bring `12` labially, extrude, and derotate smoothly into the opened arch space!
- **Stage 3 — Finishing (`0.019x0.025"` SS):** Ideal Class I alignment and root torque.

---

## Recipe 4: Deep Overbite with Anterior Bite Turbos & Reverse Curve of Spee
**Initial Problem (`setup`):**
- Deep anterior overbite (~5.5 mm): `11, 21: { extrusion: 2.2, torque: -10 }`, `41, 42, 31, 32: { extrusion: 2.0 }`, `44, 45, 34, 35: { intrusion: 1.4 }` (deep Curve of Spee).
- **Stage 1 — Anterior Disclusion & Leveling:**
  - Bond palatal `biteTurbo` on `11` and `21` (`surface: 'palatal'`) to disclude posterior teeth and allow premolar eruption.
  - Lower `wires.lower.reverseCurveOfSpee: 2.2` (`0.016x0.022"` NiTi).
- **Stage 2 — Incisor Intrusion & Curve of Spee Flattening (`0.017x0.025"` TMA):**
  - Intrude upper & lower incisors (`occlusal: 0`), level premolars occlusally, upright upper incisor torque.
- **Stage 3 — Remove Bite Turbos & Final Settling:** Ideal 2.2 mm overbite & Class I occlusion.

---

## Recipe 5: Anterior Open Bite — Posterior TAD Intrusion + Anterior Box Elastics
**Initial Problem (`setup`):**
- `12, 11, 21, 22: { intrusion: 2.2 }`, `42, 41, 31, 32: { intrusion: 1.8 }`, `16, 17, 26, 27: { extrusion: 1.4 }`
- **Stage 1 — Alignment (`0.016"` NiTi)**
- **Stage 2 — Posterior Molar Intrusion (`0.019x0.025"` SS + IZC/Interradicular TADs + TPA):**
  - Bilateral upper posterior `tad` (`betweenTeeth: ['16','17']`, `apicalOffset: 8.5`) + `palatalArch` (`style: 'tpa'`) to prevent buccal flaring during molar intrusion!
  - `powerChain` or `closingCoil` from TAD head to molar buccal hook delivering intrusive force.
  - Intrude `16, 17, 26, 27` (`intrusion: 1.4`) → mandibular counterclockwise autorotation closes bite!
- **Stage 3 — Anterior Settling (`elastic` vertical box on `12, 22, 32, 42`):** Final positive ~2 mm overbite.

---

## Recipe 6: Unilateral Right Posterior Crossbite (TPA + Crossbite Elastics)
**Initial Problem (`setup`):**
- `14, 15, 16: { palatal: 2.6, torque: -12 }`, `44, 45, 46: { buccal: 1.0, torque: +8 }`
- **Stage 1 — Alignment + Posterior Bite Turbos (`biteTurbo` on `36` occlusalSurface to unlock crossbite!)**
- **Stage 2 — Crossbite Correction:**
  - `button` (`id: 'btn-16-pal', tooth: '16', surface: 'palatal'`) + crossbite `elastic` (`anchors: [{ aux: 'btn-16-pal' }, { tooth: '46', site: 'bracketHook' }]`).
  - Expanded upper `palatalArch` (`style: 'tpa'`).
  - Expand `14, 15, 16` buccally (`buccal: 0, torque: 0`) and upright `44, 45, 46` lingually.
- **Stage 3 — Remove Bite Turbo & Settle into Class I.**

---

## Recipe 7: Impacted Palatal Upper Canine (`13`) — Surgical Eyelet + TMA Cantilever
**Initial Problem (`setup`):**
- `13`: `{ palatal: 4.5, intrusion: 5.5, tip: +28, torque: -18, bracket: false }`
- **Stage 1 — Space Maintenance (`0.019x0.025"` SS upper archwire skipping `13`, `openingCoil` between `12` and `14`, plus `palatalArch` TPA for molar anchorage).**
- **Stage 2 — Cantilever Eruption Mechanics:**
  - Bond surgical `button` (`id: 'eyelet-13', tooth: '13', surface: 'buccal', style: 'eyelet'`).
  - Attach `cantilever` (`from: { tooth: '16', site: 'auxTube' }, to: { aux: 'eyelet-13' }, alloy: 'tma'`).
  - Extrude & move `13` buccally toward the occlusal plane.
- **Stage 3 — Bracket Bonding & Arch Alignment (`0.016"` NiTi):** Enable `13: { bracket: true }`, remove cantilever, seat `13` cleanly into Class I!

---

## Recipe 8: Angle Class III Camouflage (Class III Elastics + Lower Buccal Shelf TADs)
**Initial Problem (`setup`):**
- `archShifts`: `lower: { sagittal: +3.8 }` (anterior edge-to-edge / negative overjet!)
- `41, 42, 31, 32: { buccal: 1.4, torque: +8 }`, `11, 21: { palatal: 0.8 }`
- **Stage 1 — Leveling (`0.016"` NiTi)**
- **Stage 2 — Lower Whole-Arch Distalization + Class III Elastics (`0.019x0.025"` SS):**
  - Bilateral mandibular buccal shelf `tad` (`betweenTeeth: ['46','47']` & `['36','37']`, `apicalOffset: 7.5`, `buccalOffset: 2.0`).
  - Bilateral `closingCoil` from lower TAD to lower canine hook (`{ tooth: '43', site: 'bracketHook' }`).
  - Bilateral Class III `elastic` (`L3 bracketHook -> U6 bracketHook`).
  - Retract lower arch smoothly to Class I positive overjet!
- **Stage 3 — Finishing & Settling into Ideal Class I.**

---

## Recipe 9: Deep Bite + Protruded Uppers — Bilateral U2/U3 TAD Intrusion + 6-to-6 Retraction Chain
**Initial Problem (`setup`):**
- 4.3 mm overbite with **protruded, proclined** maxillary incisors (brackets stay at mid-crown, no erupting-out-of-the-gingiva look):
  `11, 21: { extrusion: 0.8, buccal: 1.5, torque: +10 }`, `12, 22: { extrusion: 0.6, buccal: 1.0, torque: +7 }`
- Overerupted mandibular incisors on a retruded Curve of Spee: `41, 42, 31, 32: { extrusion: 1.2–1.3 }`, `44, 45, 34, 35: { intrusion: 0.9 }`, `46, 36: { intrusion: 0.5 }`
- **Stage 1 — Leveling (`0.016"` NiTi):** overbite and protrusion essentially unchanged.
- **Stage 2 — TAD Intrusion + Retraction (`0.016x0.022"` NiTi):**
  - Bilateral interradicular `tad` between lateral and canine roots:
    `{ id: 'tad-ur12-13', betweenTeeth: ['12', '13'], apicalOffset: 7.5, buccalOffset: 1.2, insertionAngle: 25 }` (mirror on the left).
  - `powerChain` from each TAD head to the **archwire** (not the bracket) at the U1/U2 embrasure:
    `anchors: [{ tad: 'tad-ur12-13' }, { wireBetween: ['11', '12'], t: 0.5 }]`.
    The 80 g pull resolves into ~62 g up, ~44 g back and ~25 g palatal (up + slight backward + into the arch).
  - `powerChain` **6-to-6 over every bracket** instead of a `ligatureWire` figure-8 — consolidates the arch, resists flaring and continuously retracts the protruded incisors.
  - Retract while intruding: reduce `buccal` (1.5 → 0.75 → 0.25) and upright `torque` (+10° → +5° → +1°).
- **Stage 3 — TAD Intrusion Phase 2 (`0.019x0.025"` SS upper, `0.017x0.025"` TMA lower with `reverseCurveOfSpee`):** finish the intrusion/retraction and express ideal torque under the chain.
- **Stage 4 — TAD Removal & Finishing (`0.019x0.025"` SS passive):** final ~2.3 mm overbite and normal overjet, auxiliaries removed.
