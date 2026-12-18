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
- **Voice-over defaults to Fish Audio, with one pinned voice per plan.** Default: direct Fish
  `/v1/tts`, model `s3-pro-free`, voice `d66f7b7c41464e968598bc2f7ba65987`, mp3. The key lives in
  the git-ignored `fish.local` at the repo root (or `FISH_API_KEY`); never commit it. Every new
  plan should pin `tts: { provider: 'fish', model, voice, format }`; omitting `tts` uses this
  default. OpenRouter/HeyGen is the fallback: `tts.provider: 'openrouter'` or
  `npm run reel:narrate -- <id> --provider openrouter`, with its key in `openrouter.local` /
  `OPENROUTER_API_KEY`. A missing Fish key falls back automatically only when an OpenRouter key
  exists; a runtime Fish failure must be re-run explicitly with the fallback so voices never mix.
- **Do not call the Fish Audio or OpenRouter TTS endpoints directly** while a reel is narrating.
  Use `npm run reel:narrate` / `npm run reel:full`; they own cue timing, lead-in trim, caption
  re-timing and the mix.
- **Arabic reels use a separate caption path.** When the user supplies their own Arabic
  transcript, follow
  `.agents/skills/ortho-simulation/references/arabic-narration-and-captions.md`: keep their
  wording and dialect, keep dental jargon in English, and burn RTL captions with
  `video-tools/arabic-captions.py` — the local libass build has no bidi reordering.
- Renders and narrations take `recordings/<id>/.reel.lock`, so two runs for the *same* scenario
  queue instead of interleaving. Different scenarios run in parallel (there is no shared local
  TTS engine).

## TypeScript Rules

- The whole workspace is **strict TypeScript** (`tsconfig.json`). `npm run typecheck` must stay clean.
- **No `any`.** Use a real type from `src/ortho/core/scenarioTypes.ts`, `src/ortho/constants/dentalData.ts`,
  or an `unknown` + narrowing. Prefer precise interfaces over casts.
- Relative imports use explicit `.ts` extensions (this lets Node run the validator and engine directly).
- **Adding a DSL field means updating `src/ortho/core/scenarioTypes.ts` first**, then the engine that
  consumes it, then the docs in `.agents/skills/ortho-simulation/references/`. Types are the contract;
  prose is derived.
- Scenario modules stay declarative — no Three.js imports, no engine internals.

## orthoreels Site

When asked to upload, edit, translate or publish videos on the `site/` orthoreels library, read
`.agents/skills/orthoreels-publishing/SKILL.md` first. A case has one shared `id`/`slug` and
separate English and Arabic videos, titles, descriptions and transcripts, plus a shared
difficulty level (`basic`/`medium`/`hard`); the studio at `/admin` stays in English. Apply D1
migrations before deploying site changes.
