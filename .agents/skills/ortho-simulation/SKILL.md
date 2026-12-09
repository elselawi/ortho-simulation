---
name: ortho-simulation
description: Author clinically accurate, multi-stage 3D orthodontic biomechanics simulations (malocclusions, extractions, archwires, hooks, buttons, TADs, elastics, power chains, closing/opening coils, TPA, cantilevers, and force vectors) inside OrthoSim 3D by creating declarative scenario modules in src/scenarios/.
whenToUse: Use whenever the user asks to create, edit, animate, or simulate an orthodontic clinical case, malocclusion, tooth movement, fixed appliance setup, auxiliary biomechanics pathway, or treatment plan in this workspace.
---

# OrthoSim 3D — Orthodontic Biomechanics Simulation Skill

Create multi-stage 3D orthodontic treatment simulations in this workspace **without modifying core Three.js geometry or breaking the default Angle Class I baseline**.

Every simulation is a **single declarative module** dropped into `src/scenarios/<slug>.ts`. Vite automatically discovers both `.ts` and `.js` files in `src/scenarios/` and populates the viewer's Scenario Selector dropdown.

The workspace is **strict TypeScript**. The scenario DSL is fully typed in `src/ortho/core/scenarioTypes.ts`
(`Scenario`, `StageSpec`, `ToothPose`, `WireSpec`, and a discriminated union `AuxSpec` covering all 19
auxiliary types). Annotate your export with `satisfies Scenario` and `npm run typecheck` will reject
mistyped pose axes, unknown auxiliary `type` values, and wrong field types **before** you ever open the viewer.

---

## Non-Negotiable Rules

1. **Never overwrite `src/scenarios/class-i-baseline.ts`.** It is the pristine Angle Class I baseline with regular 7-to-7 brackets and standard continuous archwires (zero auxiliaries).
2. **Create one new file per simulation:** `src/scenarios/<kebab-case-slug>.ts` (e.g., `src/scenarios/class-ii-central-diastema.ts`), annotated `satisfies Scenario` from `src/ortho/core/scenarioTypes.ts`.
3. **Always run `npm run typecheck` and `npm run validate:scenarios`** after creating or editing a scenario. `typecheck` enforces the DSL contract; the validator catches invalid tooth IDs, wire specs, auxiliary types, named TAD/hook/button anchor IDs, and biomechanical implausibility.
4. **Never write raw Three.js meshes inside a scenario file.** Use the declarative `setup`, `stages`, `wires`, and `auxiliaries` DSL typed in `src/ortho/core/scenarioTypes.ts` and implemented by the modular engine in `src/ortho/`.
5. **Respect real orthodontic biomechanics:**
   - Progress archwires realistically across stages (e.g., `0.014"` NiTi → `0.016x0.022"` NiTi → `0.019x0.025"` SS → settling/finishing).
   - Match the mechanics to the goal (e.g., open-coil springs to create space, closing coils / power chains to close space, TADs + power arms for absolute anchorage / bodily en-masse retraction, bite turbos for deep bite disclusion, Class II/III/box/crossbite elastics for interarch correction).
   - Account for **Center of Rotation** (`centerOfRotation: 'cr' | 'apex' | 'crown' | 'bracket' | 'cej'`, or a numeric local Y in mm) so tipping vs. bodily translation vs. root torque looks clinically authentic!
   - Include `forceVectors` on active stages when illustrating mechanics so viewers can toggle 3D force arrows ($\vec{F}$) and Center of Resistance (CR) markers.

---

## Authoring Workflow

1. **Interpret the Clinical Problem:** Identify Angle classification (Class I / II Div 1 / II Div 2 / III), dental crowding/spacing, vertical issues (deep bite / open bite), transverse issues (crossbite), impacted or extracted teeth, and anchorage requirements.
2. **Design a 3–5 Stage Clinical Pathway:**
   - **Stage 0 (Initial Presentation):** Hold `duration: 2.2` with initial malocclusion & diagnostic view (or begin leveling directly in Stage 1).
   - **Stage 1 (Leveling & Alignment):** Light round NiTi (`0.014"` or `0.016"`), derotation, extrusion/intrusion, open-coil space creation if needed.
   - **Stage 2 (Working / Space Closure / AP Correction):** Heavy rectangular SS (`0.019x0.025"`), active auxiliaries (power chains, closing coils, TADs, crimpable power arms, Class II/III elastics, TPA, cantilevers) + biomechanical `forceVectors`.
   - **Stage 3 (Finishing & Detailing):** Root torque correction (`centerOfRotation: 'crown'`), vertical settling elastics (triangle/box), midline refinement.
   - **Stage 4 (Final Ideal Occlusion):** Clean settled Class I occlusion (optional debond / retainers or final passive wire).
3. **Write `src/scenarios/<slug>.ts`** using the typed contract in `src/ortho/core/scenarioTypes.ts` (start from `references/scenario-template.ts`).
   - Import the type: `import type { Scenario } from '../ortho/core/scenarioTypes.ts';`
   - End the export with `} satisfies Scenario;`
4. **Validate:** Run `npm run typecheck` (catches DSL drift at compile time) and `npm run validate:scenarios` (catches clinical/anchor errors). Fix **all** reported errors before presenting the case.
5. **Preview URL:** Tell the user they can open the simulation directly at:
   `http://localhost:5173/?scenario=<meta.id>&autoplay=1`
6. **Recording it as a Reel is a separate job.** When the user asks for a vertical video of an
   already reviewed scenario, do **not** hand-record the screen: follow
   `references/reel-video-workflow.md`. A reel plan lives in `reels/<id>.reel.mjs`; the pipeline
   renders 1080×1920 deterministically and emits a timed narration transcript, plus an optional
   voice-over + burned-caption pass through Concat.

---

## Quick Reference

### Clinical Coordinate System (1 unit = 1 mm, Tooth-Local Anatomical Axes)
All translations and rotations in `teeth[id]` are **deltas from ideal Angle Class I** and work identically across all 4 quadrants:
- **Sagittal along arch:** `mesial` (`+` toward midline) / `distal` (`+` away from midline)
- **Buccolingual:** `buccal` (`+` labial/buccal outward) / `lingual` or `palatal` (`+` inward)
- **Vertical:** `occlusal` or `extrusion` (`+` toward biting plane) / `intrusion` (`+` toward root apex)
- **Rotations (degrees):**
  - `tip`: `+` = crown mesial (root distal)
  - `torque`: `+` = crown labial/buccal proclination (root palatal/lingual)
  - `rotation`: `+` = mesial-out (mesiobuccal rotation)
- **Arch-level jaw offset (`archShifts`):** `upper` / `lower`: `{ sagittal, vertical, transverse }` in mm (e.g., `lower: { sagittal: -3.5 }` for full-cusp Class II mandibular retrusion; `lower: { sagittal: +3.5 }` for Class III).
- **Tooth IDs:** Accept FDI (`'11'`..`'48'`), Clinical (`'UR1'`..`'LR8'`), or Universal (`'#1'`..`'#32'`). Prefer **FDI** (`'11'`, `'21'`, `'16'`, `'46'`) for clarity.
- **Bracket System & Vertical Placement (`setup.brackets` or per-tooth `teeth[fdi].bracket`):**
  - `slotSize`: `'0.018'` or `'0.022'` (default `'0.022'`).
  - `placement`: `'apical'` (gingival — intrusion / deep-bite leveling), `'mid'` (standard FA point), `'coronal'` (incisal/occlusal — extrusion / smile-arc protection), or numeric ratio `0.24..0.76`. Supports arch-wide (`setup.brackets: { slotSize, placement, upperPlacement, lowerPlacement }`) AND per-tooth overrides (`'11': { bracket: { placement: 'coronal' } }`).

### Available Reusable Auxiliaries (`auxiliaries: [...]`)
| `type` | Purpose | Key Fields |
|---|---|---|
| `hook` | Crimpable wire hook, power arm, Kobayashi hook | `id`, `wireBetween: ['12','13']`, `t`, `style: 'crimpable'\|'powerArm'`, `length`, `direction` |
| `button` | Bondable lingual/palatal/buccal button or eyelet | `id`, `tooth`, `surface: 'lingual'\|'palatal'\|'buccal'`, `style: 'button'\|'eyelet'` |
| `biteTurbo` | Translucent blue composite bite ramp / block | `tooth`, `surface: 'palatal'\|'occlusalSurface'` |
| `tad` | Titanium orthodontic mini-implant (TAD) | `id`, `betweenTeeth: ['15','16']`, `apicalOffset`, `side`, `length`, `insertionAngle` |
| `elastic` | Dynamic 2-point / triangle / box rubber band | `anchors: [anchorA, anchorB, ...]`, `color`, `thickness` |
| `powerChain` | Elastomeric chain across bracket/anchor list | `anchors: ['13','12','11','21','22','23']`, `color` |
| `closingCoil` | Dynamic NiTi closed-coil retraction spring | `from`, `to`, `alloy: 'niti'`, `turns` |
| `openingCoil` | NiTi open-coil spring threaded over archwire | `between: ['11','13']`, `turns` |
| `palatalArch` | TPA (omega loop), Nance button, or Lingual Arch | `style: 'tpa'\|'nance'\|'lingualArch'`, `teeth: ['16','26']` |
| `cantilever` | Auxiliary TMA cantilever / intrusion spring | `from`, `to`, `alloy: 'tma'`, `bow` |
| `ligatureWire` | Short single-tooth SS tie, long multi-tooth Figure-8, laceback, or Kobayashi hook tie | `style: 'short'\|'shortFigure8'\|'figure8'\|'laceback'\|'kobayashi'`, `tooth` or `teeth` / `anchors`, `placement: 'over'\|'under'` |
| `rotationWedge` | Elastomeric derotation wedge cushion on mesial/distal wing | `tooth`, `side: 'mesial'\|'distal'`, `color`, `thickness` |
| `wireStop` | Crimpable archwire stop, Gurin screw-lock (anchorable), or protective silicone sleeve | `style: 'crimpable'\|'gurin'\|'sleeve'`, `wireBetween` / `between`, `t`, `hook` |
| `torquingSpring` | Individual-tooth Warren torquing spring or root uprighting spring | `tooth`, `style: 'warren'\|'uprighting'`, `direction: 'palatalRoot'\|'labialRoot'\|'mesialRoot'\|'distalRoot'` |
| `tractionChain` | Interlocking 18k surgical gold or SS impacted-tooth eruption chain | `from`, `to`, `alloy: 'gold'\|'ss'`, `linkLength` |
| `expander` | Fixed Hyrax RPE jackscrew, 4-TAD skeletal MARPE, or 4-coil Quad-Helix | `style: 'hyrax'\|'marpe'\|'quadHelix'`, `teeth`, `activationMm` |
| `classIICorrector` | Telescopic Forsus FRD (coaxial compression spring) or rigid Herbst push-rod | `side: 'right'\|'left'`, `style: 'forsus'\|'herbst'`, `from`, `to` |
| `fixedRetainer` | Bonded lingual/palatal braided Twistflex retainer wire with composite pads | `arch`, `teeth`, `style: 'braided'\|'solid'\|'chain'`, `vRatio` |
| `forceVector` | 3D glowing force arrow ($\vec{F}$) & CR marker | `origin`, `direction` or `to`, `grams`, `showCR`, `color` |

---

## Detailed Reference Files (Read Only When Needed)

| Need | Reference File (relative to this skill directory) |
|---|---|
| Complete 32-tooth FDI/Universal/Clinical table, crown widths, exact axis signs & `centerOfRotation` | `references/coordinate-system-and-teeth.md` |
| Full parameter schema & examples for every auxiliary and every anchor format | `references/auxiliaries-catalog.md` |
| Authoritative, compiler-checked field names & enums for the whole DSL | `src/ortho/core/scenarioTypes.ts` |
| Ready-to-use clinical biomechanics blueprints (Class II diastema, extraction retraction, crowding, deep/open bite, crossbite, impacted canine, Class III) | `references/biomechanics-recipes.md` |
| Annotated, type-checked drop-in scenario template (validated against the engine) | `references/scenario-template.ts` |
| Turning a finished scenario into a 9:16 Instagram Reel: shot grammar, framing, narration pacing, transcript + automated voice-over | `references/reel-video-workflow.md` |
