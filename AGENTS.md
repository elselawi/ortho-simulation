# OrthoSim 3D — Agent Instructions

When asked to create, modify, or animate an orthodontic simulation in this workspace:

1. **Load or read the `ortho-simulation` skill first:**
   - File: `.agents/skills/ortho-simulation/SKILL.md`
   - Supporting references live in `.agents/skills/ortho-simulation/references/`.
2. **Never overwrite `src/scenarios/class-i-baseline.js`.** It is the pristine Angle Class I baseline (32 teeth, 7-to-7 brackets & regular continuous archwires, zero auxiliaries).
3. **Create a new self-contained declarative scenario file** in `src/scenarios/<kebab-slug>.js`. Vite automatically discovers all modules in `src/scenarios/` and adds them to the Scenario Selector dropdown.
4. **Always run `npm run validate:scenarios`** after creating or editing any scenario to verify tooth IDs, wire specs, auxiliary types, named TAD/hook/button anchors, and biomechanical plausibility.
5. **Only modify `src/ortho/`** if the user explicitly asks to extend the 3D engine, anatomy, or reusable auxiliary library itself.
