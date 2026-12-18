# Scenario Modules, Stages & Viewer

`src/ortho/core/scenarioTypes.ts` is the compiler-checked contract. This file explains the runtime
behavior the types cannot express: how a module is assembled, how stages inherit poses, how wires
are replaced, and how to preview the result. Start from `references/scenario-template.ts` for a
working file.

---

## 1. Module shape

A scenario module default-exports a `Scenario`:

```ts
import type { Scenario } from '../ortho/core/scenarioTypes.ts';

export default {
  meta: { id: 'my-case', title: 'My Case' },
  setup: { /* t = 0 */ },
  stages: [ /* ordered treatment pathway */ ]
} satisfies Scenario;
```

### `meta`

| Field | Required | Use |
|---|---|---|
| `id` | **yes** | Unique kebab-case id; used by `?scenario=`, the reel plan's `scenario` field, and the selector. |
| `title` | **yes** | Selector label and baseline title. |
| `subtitle` | no | Short line shown when the scenario has no timeline. |
| `classification` | no | Free-text Angle classification, e.g. `'Angle Class II Division 1'`. Stored; the current viewer does not render it. |
| `category` | no | Free-text grouping label. Stored; the current viewer does not render it. |
| `defaultCamera` | no | Camera preset applied when the scenario is selected from the selector. The load-time camera comes from `?view=` (default `frontal`). |
| `summary` | no | Fallback description for a scenario without stages. |

### `setup` (t = 0)

`setup` is the starting state, not a stage. If `stages` is omitted, the setup is the whole static
scene.

| Field | Default | Notes |
|---|---|---|
| `teeth` | ideal Class I | Per-tooth deltas. |
| `archShifts` | all zero | Partial upper/lower jaw offsets. |
| `brackets` | `slotSize: '0.022'`, `placement: 'mid'` | Arch-wide slot/height config; see the coordinate reference. |
| `wires` | `0.019x0.025"` SS, both arches, visible | |
| `auxiliaries` | `[]` | |

### `stages`

| Field | Default | Behavior |
|---|---|---|
| `id` | `stage-N` | Stable identifier. |
| `name` | `Stage N+1` | Label in the stage chips and transcript. |
| `timeframe` | `Step N+1` | Free-text clinical period (e.g. `Months 1–4`). |
| `description`, `mechanicsNote` | empty | Prose shown in the stage HUD. |
| `duration` | `4.0` | Animation seconds; clamped to at least `0.1`. The timeline is the sum of stage durations. |
| `easing` | `easeInOutCubic` | `linear`, `easeInOutCubic`, `easeOutCubic`, `easeInOutSine`, or `easeOutQuint`. |
| `cameraHint` | none | Applied when jumping to the stage from a timeline chip or `Alt`+digit; autoplay does not apply it. |
| `teeth` | inherit | Pose deltas; see the merge rule below. |
| `archShifts` | inherit | Partial per-arch offset; omitted axes keep their previous value. |
| `resetToIdeal` | `false` | Restart tooth poses and arch shifts from ideal before applying this stage's values. |
| `wires` | inherit | Defining it replaces the whole wire set. |
| `auxiliaries` | inherit | Defining it replaces the whole auxiliary list. |
| `forceVectors` | `[]` | Shorthand `forceVector` entries, appended after `auxiliaries`. |

---

## 2. Stage inheritance — the part that surprises

Every stage interpolates from the **previous stage's end pose** to its own end pose. Stage 0 starts
from `setup`.

**A stage's `teeth` values are end-state deltas from ideal, not increments.** They merge
field-by-field onto the inherited pose:

```ts
// setup
teeth: { '11': { mesial: 2, torque: 6 } }

// stage 1 — only names the distal field
teeth: { '11': { distal: 1 } }

// result: mesial 2, distal 1 (net 1 mm mesial), torque 6 inherited
```

To reverse a movement, clear the field that produced it:

```ts
// retract 5 mm from the same starting point
teeth: { '11': { mesial: 0, distal: 5 } }
```

**Clearing is not the same as crossing the ideal.** The values are deltas from ideal, so a tooth
extruded by 2 mm is corrected with `extrusion: 0`; `intrusion: 2` would put it 2 mm apical to ideal
(4 mm of movement). Use `intrusion` only for movement beyond the ideal occlusal plane, and
`distal` only for movement distal to ideal.

The same rule applies to `lingual`/`palatal` versus `buccal`, and to `intrusion` versus
`extrusion`/`occlusal`. Values on axes you do not name survive from the previous stage, even when
the clinical direction has reversed.

Other inheritance rules:

- **`resetToIdeal`** resets tooth poses and arch shifts to ideal, then applies this stage's values.
  It does **not** clear `missing` / `bracket` flags, wires, or auxiliaries.
- **`wires` is replaced, not merged.** Omit it to inherit the previous stage's wires; define it and
  you must describe every arch you want. An omitted arch falls back to the default
  `0.019x0.025"` SS wire, not to that arch's previous wire.
- **`auxiliaries` is replaced, not merged.** Omit it to inherit; define it and the previous list is
  discarded. Named anchors (`{ aux: '...' }`, `{ tad: '...' }`) must be declared in the same stage.
- **`missing` and `bracket` flags persist** across stages until another stage changes them, even
  through `resetToIdeal`.
- **`forceVectors` are additive.** They are appended to the stage's auxiliary list; they do not
  replace it.

---

## 3. Archwires (`setup.wires` and `stages[i].wires`)

`WiresSpec` has `upper`, `lower`, and `extra` (segmented/overlay wires). Each wire is a `WireSpec`:

```ts
wires: {
  upper: {
    alloy: 'ss',                          // ss | niti | cu-niti | tma | beta-ti
    size: '0.019x0.025"',                 // e.g. '0.014"', '0.016"', '0.016x0.022"'
    profile: 'rectangular',               // round | rectangular
    visible: true,                        // false hides the wire but keeps it in the scene
    teeth: null,                          // optional subset, e.g. ['17','16','15']
    reverseCurveOfSpee: 0,                // false/number (depth; true = 1)
    loops: [
      { between: ['12', '13'], style: 't-loop', height: 6.2, width: 2.6 }
    ]
  },
  lower: { alloy: 'niti', size: '0.016"', profile: 'round' },
  extra: [
    { arch: 'upper', alloy: 'tma', size: '0.017x0.025"', teeth: ['12', '11', '21', '22'] }
  ]
}
```

- **Removing a wire:** `upper: false` / `lower: false`. `visible: false` only hides it (e.g. a
  debond stage) and leaves the geometry active.
- **Loop styles:** `t-loop` (default), `teardrop`, or a custom string (rendered as the T-loop
  shape). `between` must name two adjacent teeth.
- **`reverseCurveOfSpee`:** `true` uses a depth of 1; a number sets the depth. The wire stays
  seated in every slot; the bend reads as a bow **between** the brackets, peaking mid-arch at
  ~18% of the depth (so `2.2` bows about 0.4 mm and never unseats from a bracket).
- **`clearanceBends`:** true rounded occlusal step-downs, distinct from gingival closing loops.
  Example: `clearanceBends: [{ between: ['14','12'], depth: 3, buccalClearance: 2 }]`
  on a base wire whose explicit `teeth` list omits `13`. The pair must be consecutive **wire
  nodes** (not necessarily adjacent anatomical teeth), in either order. Endpoints remain seated;
  a long plateau steps occlusally by `depth` mm (upper world −Y, lower +Y), with radiused corners.
  Optional `buccalClearance` adds an outward horizontal plateau offset (default 0);
  `transitionFraction` places each transition along the free bracket-edge span (default 0.15,
  range 0.05–0.4). Positive finite depth is required; buccal clearance must be nonnegative.
  Do not put both a clearance bend and a closing loop on the same span. Available on main and
  `extra` wires. This is a prescribed geometric bend, not automatic collision avoidance: visually
  inspect the entire tooth trajectory and opposing arch. Keep any coil/auxiliary routing consistent
  with the bend; an open coil on a straight span is not automatically a space-holding appliance on
  a deep stepped span. The bend is not a T-loop and must not be labeled as one.
- **`extra`:** overlay or segmented wire; `arch` is required.
- **`segments`** exists on `WireSpec` but the current engine does not consume it. Use `extra` for
  segmented wires.
- **Define both arches when a stage changes wires** (see the replacement rule above).
- **`engagement`:** optional per-tooth straight-bridge versus live-slot geometry. Each entry is
  `{ tooth, seat?, between?, buccalOffset? }`. `seat: 0` makes a passive straight bridge between
  two seated anchors; `seat: 1` follows the physical bracket slot and its local bow. Intermediate
  values blend the geometry, but wire specs themselves still swap at stage entry rather than
  interpolating. `between: ['21', '23']` explicitly names the seated chord anchors around tooth
  `22`; without it, the engine uses the nearest fully seated neighbours. `buccalOffset` adds
  labial clearance in mm and fades out as `seat` approaches 1. A fully unseated bridge is emitted
  as true line segments, not a spline through the rotated slot. Engagement-aware wires use the
  actual bracket world frame for slot normals and seat edges. Repeat `engagement` whenever a
  stage replaces the wire object; omitted wires inherit, but a new wire object does not merge
  fields from the previous one. This is prescribed visualization geometry, not a force or a
  stress/strain solver.

---

### Teaching comparisons and material-behavior limits

Not every lesson is a longitudinal treatment case. For independent safe/unsafe examples:

- State **independent comparisons, not a treatment sequence** in the scenario description. Also
  announce the switch in narration or a visible caption (e.g. “In a separate severe case…”).
  `resetToIdeal` resets target poses; it does not make the incoming interpolation a clinical event.
  Use endpoint stills for comparison panels, not morphs that look like relapse or instant injury.
- The viewer prescribes tooth poses and draws wire geometry/qualitative force arrows. Do not infer
  numerical wire strain from millimetres of tooth displacement, or imply it computes stress-induced
  phase transitions, yielding, crystal slip, residual set, chewing damage or biological response.
- Qualify material limits by product and conditions. For example, an approximate NiTi recoverable
  strain range is not a universal safe bracket-engagement threshold. Permanent set compromises
  predictable recovery; it does not establish total loss of every shape-memory property throughout
  the wire. Plateau completion alone does not prove plastic slip.
- If the DSL cannot depict the mechanism faithfully, explain it conceptually or label a separate
  schematic specimen **on screen or in narration**. Inspect any reused auxiliary factory first:
  a cantilever may add helices/bows even when used as a drawing primitive. Such artifacts must not
  be mistaken for a real unloaded archwire or prescribed appliance. Prefer an honest limitation to
  a misleading stand-in; extending the engine still requires explicit user authorization.
- Types and validation do not prove every optional field is rendered. Verify the consumer and a
  probe frame before relying on color, radius, offsets or other appearance fields for a key cue.
- To bypass a bracket deliberately, supply an explicit ordered wire `teeth` list excluding that
  tooth. `bracket: false` removes the attachment, not the tooth; `missing: true` is an extraction,
  not a way to make a wire span visible. Check bypass spans for enamel intersections.

---

## 4. Preview, validation, and camera

### Commands

| Command | Checks |
|---|---|
| `npm run typecheck` | The TypeScript contract, including every scenario and the `.agents` template. |
| `npm run validate:scenarios` | Loads every scenario and checks `meta`, duplicate ids, camera presets, easing, bracket slots/placements, tooth IDs, upper/lower wire alloys and loop tooth IDs, auxiliary `type` values, and named anchor references. Warns on missing stage names and displacements over 8 mm vertical / 12 mm sagittal. |
| `npm run check` | Runs both. |
| `npm run test:wire-engagement` | Focused straight-bridge/live-slot geometry regression checks. |

The validator is structural, not a clinical review. It will not tell you that an anchorage plan or
a force level is wrong.

### URL parameters

| Parameter | Meaning |
|---|---|
| `scenario=<meta.id>` | Load a scenario; unknown ids fall back to the first scenario. |
| `stage=<0-based index>` | Seek to a stage start. |
| `view=<preset>` | Camera preset; defaults to `frontal`. |
| `gingiva=<0..100>` | Gingiva opacity (root X-ray). |
| `slot=<0.018 / 0.022>` | Bracket slot size override. |
| `placement=<apical / mid / coronal>` | Bracket height override. |
| `preview=<aux type>` | Open the auxiliary preview for a supported type. |
| `autoplay=1` (or `true`) | Start the timeline. |

Example: `http://localhost:5173/?scenario=class-ii-diastema&stage=2&view=threeQuarterRight&autoplay=1`

### Camera presets

| Key | Preset |
|---|---|
| `1` | `frontal` |
| `2` | `threeQuarterRight` |
| `3` | `threeQuarterLeft` |
| `4` | `rightBuccal` |
| `5` | `leftBuccal` |
| `6` | `upperOcclusal` (hides the lower arch) |
| `7` | `lowerOcclusal` (hides the upper arch) |
| `8` | `overjet` |

Shot selection and 9:16 framing for reels are covered in `references/reel-video-workflow.md`.
