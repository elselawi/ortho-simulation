# OrthoSim 3D — Agent Instructions

When asked to create, modify, or animate an orthodontic simulation in this workspace:

1. **Load or read the `ortho-simulation` skill first:**
   - File: `.agents/skills/ortho-simulation/SKILL.md`
   - Supporting references live in `.agents/skills/ortho-simulation/references/`.
2. **Never overwrite `src/scenarios/class-i-baseline.ts`.** It is the pristine Angle Class I baseline (32 teeth, 7-to-7 brackets & regular continuous archwires, zero auxiliaries).
3. **Create a new self-contained declarative scenario file** in `src/scenarios/<kebab-slug>.ts` (preferred — type-checked with `satisfies Scenario` from `src/ortho/core/scenarioTypes.ts`); `.js` still works. Vite automatically discovers both and adds them to the Scenario Selector dropdown.
4. **Always run `npm run typecheck` and `npm run validate:scenarios`** after creating or editing any scenario to verify the DSL types, tooth IDs, wire specs, auxiliary types, named TAD/hook/button anchors, and biomechanical plausibility.
5. **Only modify `src/ortho/`** if the user explicitly asks to extend the 3D engine, anatomy, or reusable auxiliary library itself.

## Concurrent Agents & Reels

Several agents may work in this workspace at the same time. Keep each case isolated:

- **One plan per scenario, same name.** A reel plan lives at `reels/<scenario-id>.reel.mjs` and its
  `scenario` field must equal that id. Never copy another case's plan and leave the old `scenario`
  in place: the renderer writes to `recordings/<scenario>/` and would overwrite that case's video,
  narration and timeline.
- **Never share a Concat project.** The narrator uses
  `~/Movies/ConcatReels/orthosim-tts-<scenario-id>` and serialises speech through
  `~/Movies/ConcatReels/.orthosim-tts.lock`. Do not point `CONCAT_TTS_PROJECT` at one shared path
  for concurrent runs.
- **Do not call `speech.speak` directly** while reels are running; Concat handles one speech job at
  a time. Use `npm run reel:narrate` / `npm run reel:full` (or the MCP bridge, which queues), not a
  hand-written socket client.
- Renders and narrations take `recordings/<id>/.reel.lock`, so two runs for the *same* scenario
  queue instead of interleaving. Different scenarios run in parallel.

## TypeScript Rules

- The whole workspace is **strict TypeScript** (`tsconfig.json`). `npm run typecheck` must stay clean.
- **No `any`.** Use a real type from `src/ortho/core/scenarioTypes.ts`, `src/ortho/constants/dentalData.ts`,
  or an `unknown` + narrowing. Prefer precise interfaces over casts.
- Relative imports use explicit `.ts` extensions (this lets Node run the validator and engine directly).
- **Adding a DSL field means updating `src/ortho/core/scenarioTypes.ts` first**, then the engine that
  consumes it, then the docs in `.agents/skills/ortho-simulation/references/`. Types are the contract;
  prose is derived.
- Scenario modules stay declarative — no Three.js imports, no engine internals.
