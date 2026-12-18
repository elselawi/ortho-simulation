---
name: ortho-simulation
description: Author clinically accurate, multi-stage 3D orthodontic biomechanics simulations (malocclusions, extractions, archwires, hooks, buttons, TADs, elastics, power chains, closing/opening coils, TPA, cantilevers, and force vectors) inside OrthoSim 3D by creating declarative scenario modules in src/scenarios/.
whenToUse: Use whenever the user asks to create, edit, animate, or simulate an orthodontic clinical case, malocclusion, tooth movement, fixed appliance setup, auxiliary biomechanics pathway, or treatment plan in this workspace.
---

# OrthoSim 3D — Orthodontic Biomechanics Simulation Skill

Author a multi-stage 3D orthodontic case as **one declarative module** in
`src/scenarios/<kebab-slug>.ts`. Vite discovers every `.ts` and `.js` file in that folder and adds
it to the Scenario Selector; there is no registry to edit.

The DSL is strictly typed in `src/ortho/core/scenarioTypes.ts`. End the export with
`} satisfies Scenario;` and `npm run typecheck` rejects unknown auxiliary types, mistyped pose
axes, and wrong field types before the viewer opens.

---

## Non-Negotiable Rules

1. **Never overwrite `src/scenarios/class-i-baseline.ts`.** It is the pristine Angle Class I
   baseline: 32 teeth, 7-to-7 brackets, continuous archwires, zero auxiliaries.
2. **One case per file.** Use `src/scenarios/<kebab-case-slug>.ts` and `satisfies Scenario`. Keep
   the module declarative — no Three.js imports and no engine internals. Do not edit anything under
   `src/ortho/` unless the user explicitly asks to extend the engine, anatomy, or auxiliary library.
3. **Run both gates after every edit:** `npm run typecheck` (DSL contract) and
   `npm run validate:scenarios` (tooth IDs, bracket placement, wire alloys, auxiliary types, named
   anchor dependencies, and large-displacement warnings); `npm run check` runs both. Fix every
   error; read every warning.
4. **Match the mechanics to the diagnosis.** Progress archwires realistically (`0.014"` NiTi →
   `0.016x0.022"` NiTi → `0.019x0.025"` SS → finishing), use open coils to create space and closing
   coils / power chains to close it, choose anchorage deliberately (TAD, TPA, power arm, Class II /
   III / box / crossbite elastics), set `centerOfRotation` intentionally, and put `forceVectors` on
   active stages so the force and CR overlays can be toggled.
5. **Reels are a separate job.** When the user asks for a vertical video of a reviewed case, read
   `references/reel-video-workflow.md` and work from `reels/<id>.reel.mjs`. Never hand-record the
   screen, and never modify the engine to make a shot easier. A plan **must** be named after its
   scenario (`reels/<scenario-id>.reel.mjs`) and its `scenario` field must match; never copy a
   plan from another case and leave the old id. Voice-over defaults to **Fish Audio**
   (`npm run reel:narrate`): direct `/v1/tts`, model `s3-pro-free`, voice
   `d66f7b7c41464e968598bc2f7ba65987`, mp3. The key lives in the git-ignored `fish.local` at
   the repo root (or `FISH_API_KEY`); every new plan should pin the provider voice in its `tts`
   block so all cues use the same speaker. **OpenRouter/HeyGen is the fallback**:
   `tts.provider: 'openrouter'` / `--provider openrouter`, key in `openrouter.local` or
   `OPENROUTER_API_KEY`; a missing Fish key falls back automatically only when an OpenRouter key
   exists. Several agents may render different cases at once — the pipeline locks
   `recordings/<id>/`, so different scenarios run in parallel and two runs for the same scenario
   queue. Do not call either TTS endpoint directly while a reel is narrating; use
   `npm run reel:narrate` / `npm run reel:full`.
6. **Separate animation from physical prediction.** Prescribed poses and force arrows are not a
   stress/strain, crystal-phase, plasticity or biological-response solver. For material-behavior
   lessons, read the teaching-comparison guidance in `references/scenario-structure.md`. Identify
   independent examples aloud/in captions, and label schematic specimens in the reel itself—not
   only in metadata. Do not disguise an appliance graphic as a faithful damaged-wire simulation.
7. **Delivery needs visual and audio gates, not just exit code 0.** Create and validate the scenario
   before launching `reel:check`. Probe risky shots before a full render. Inspect final frames for
   subject visibility, then require zero actual narration-overrun and unresolved voice-gate warnings.
   A successful narrator process can still write overlapping speech; see the reel reference.
   Arabic reels additionally require the RTL-caption and measured-timing checks in
   `references/arabic-narration-and-captions.md`.

---

## Authoring Workflow

1. **Diagnose.** Identify the Angle class (I / II div 1 / II div 2 / III), crowding or spacing,
   vertical problem (deep bite / open bite), transverse problem (crossbite), missing or impacted
   teeth, and anchorage requirement.
2. **Plan 3–5 stages.** The numbered roles below are a template, not a quota; extend, merge, or drop
   rows as the case requires.

   | Stage | Purpose | Typical content |
   |---|---|---|
   | 0 | Initial presentation | Hold `duration: 2.2`; setup pose and diagnostic view. Omit if leveling starts immediately. |
   | 1 | Leveling & alignment | `0.014"`–`0.016"` NiTi, derotation, extrusion/intrusion, open-coil space creation. |
   | 2 | Working / space closure / AP correction | `0.019x0.025"` SS, TAD + power arm, closing coil or power chain, Class II/III/box/crossbite elastics, TPA, cantilever, `forceVectors`. |
   | 3 | Finishing & detailing | Root torque (`centerOfRotation: 'crown'`), settling elastics, midline refinement. |
   | 4 | Final occlusion | `resetToIdeal: true`, passive wire or fixed retainer, active auxiliaries removed. |

3. **Write the module.** Start from `references/scenario-template.ts`; import the type with
   `import type { Scenario } from '../ortho/core/scenarioTypes.ts';` and end the export with
   `} satisfies Scenario;`.
4. **Validate.** Run the two gates, fix all reported errors, and re-run after the fix.
5. **Preview.** Tell the user they can open
   `http://localhost:5173/?scenario=<meta.id>&autoplay=1`. Add `&stage=<n>`, `&view=<preset>`, or
   `&gingiva=0..100` when a specific stage or view matters.
6. **Deliver.** State the case, stage count, and preview URL. If a reel was requested, follow the
   reel reference instead of recording the viewer by hand.

---

## Essentials

### Movement deltas (`teeth[fdi]`)

All values are **end-state deltas from ideal Angle Class I**, never increments. A stage starts from
the previous stage's pose and replaces only the fields it names. Unspecified fields and teeth
inherit. Linear values are millimetres (`1` unit `=` `1 mm`); angles are degrees.

- **Sagittal:** `mesial: +` toward the midline, `distal: +` away. They are separate fields, so the
  net is `mesial - distal`.
- **Buccolingual:** `buccal: +` outward, `lingual: +` / `palatal: +` inward. Net is
  `buccal - lingual - palatal`.
- **Vertical:** `occlusal: +` or `extrusion: +` toward the biting plane, `intrusion: +` apically.
  Net is `occlusal + extrusion - intrusion`.
- **Rotations:** `tip: +` crown mesial; `torque: +` crown labial/buccal; `rotation: +` mesial-out.
- **Reversing a direction means clearing the old field.** After `mesial: 2`, a 5 mm retraction is
  `{ mesial: 0, distal: 5 }`, not `{ distal: 5 }` (which nets 3 mm).
- **`centerOfRotation`:** `'cr'` (default), `'apex'`, `'crown'` / `'bracket'`, `'cej'`, or a numeric
  local Y in mm (0 = CEJ, negative = apical, positive = crownward).

### Tooth IDs, brackets, and jaws

- **Tooth IDs:** FDI (`'11'`–`'48'`, preferred), clinical (`'UR1'`–`'LR8'`), or Universal
  (`'#1'`–`'#32'` / `'UNIV1'`–`'UNIV32'`). Bare numbers `1`–`32` are **not** Universal; `11`–`48`
  are read as FDI.
- **Brackets:** `setup.brackets: { slotSize: '0.018' | '0.022', placement: 'apical' | 'mid' |
  'coronal' | 0.24..0.76, upperPlacement?, lowerPlacement? }`; per-tooth overrides go in
  `teeth[fdi].bracket`. Brackets ship 7-to-7; 8s are unbracketed.
- **Jaw relationship:** `archShifts: { upper?, lower? }` with `{ sagittal, vertical, transverse }`
  in mm. `sagittal: +` is anterior, `vertical: +` is superior, `transverse: +` is the patient's left.
- **Tooth-level flags:** `missing: true` extracts/heals the ridge; `bracket: false` debonds;
  `bracket: { placement, slotSize, hook, ligatureColor, visible }` remounts with options.

### Auxiliaries

There are 20 auxiliary `type` values, all covered by the `AuxSpec` union (`button` and `biteTurbo`
share `ButtonSpec`):

- **Attachments:** `hook`, `button`, `biteTurbo`, `tad`, `wireStop`, `rotationWedge`,
  `ligatureWire`.
- **Force delivery:** `elastic`, `powerChain`, `closingCoil`, `openingCoil`, `cantilever`,
  `tractionChain`, `classIICorrector`, `forceVector`.
- **Short-wire mechanics:** `wireTie` — a short round wire (for example a 12/0.012" NiTi segment)
  that can tie an eyelet or attachment to a live archwire point, or be threaded from one bracket
  through an eyelet into the next bracket.
- **Arches and appliances:** `palatalArch`, `expander`, `fixedRetainer`, `torquingSpring`.

Give a TAD, hook, button/biteTurbo, Kobayashi ligature, or wire stop an `id` to make it an anchor
for elastics, coils, or chains in the same stage. Anchor formats and the fields that matter are in
`references/auxiliaries-catalog.md`; every optional field is in the type file.

---

## Reference Map

Read only the file that matches the task.

| Need | File |
|---|---|
| Module shape, stage inheritance, archwires, validation, camera presets, URL parameters | `references/scenario-structure.md` |
| 32-tooth FDI/clinical/Universal table, crown widths, axes, `centerOfRotation`, bracket config, `archShifts` | `references/coordinate-system-and-teeth.md` |
| Anchor formats and the clinically important fields for all 19 auxiliaries (the types file has every optional field) | `references/auxiliaries-catalog.md` |
| Clinical blueprints and typical presenting deltas (Class II, extraction, crowding, deep/open bite, crossbite, impacted canine, Class III) | `references/biomechanics-recipes.md` |
| Working, type-checked drop-in module | `references/scenario-template.ts` |
| Turning a reviewed case into a 9:16 reel with transcript and Fish Audio voice-over (HeyGen fallback) | `references/reel-video-workflow.md` |
| Arabic narration, RTL captions, user-supplied Arabic transcript, English dental terms | `references/arabic-narration-and-captions.md` |
| Authoritative field names, enums, and required shapes | `src/ortho/core/scenarioTypes.ts` |
