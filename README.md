# OrthoSim 3D — Modular Orthodontic Biomechanics Engine & AI Skill Platform

A procedural, anatomically sculpted **3D orthodontic simulation studio** built in Three.js, architected specifically so **AI models can generate clinically authentic, multi-stage orthodontic biomechanics simulations** via a built-in reusable auxiliary library and agent skill.

---

## orthoreels — the video library for these cases

The rendered reels now have a home: **[orthoreels](https://cusp-ortho.alisaleem.workers.dev)**, a vertical,
searchable clinical motion library built on Cloudflare Workers, D1 and R2 —
made with love in Mosul, Iraq by **[Dr. Ali A. Saleem](https://blog.apexo.app/)**.

- Fixed-height app shell: header rail on the left, horizontal reel shelf in the centre, About/footer rail on the right. No vertical page scroll; mobile moves the header top and replaces the right rail with a bottom app navbar (Feed + About).
- Public library with tag filters, full-text search and curated/newest/most-watched sorting.
- Deep-indigo (`#312E81`) brand accent throughout the public app, watch feed and studio, with the supplied tooth/wire/play logo used in the header, feed, studio and metadata.
- Instagram-style vertical feed: swipe, arrow keys, `Space` to pause, seek, mute, fullscreen,
  like, share and deep links, plus a clean video-only view (`V`).
- Protected admin studio for uploading a vertical reel, auto-capturing its poster, writing the
  case note and transcript, tagging the procedure, and publishing or drafting it.
- PostHog audience analytics in the studio: pageviews, visitors, reel plays, engagement, top
  reels, referrers, countries and searches.
- Search/AI discovery built in: structured data, video sitemap, RSS, transcripts,
  `/llms.txt`, `/llms-full.txt` and a machine-readable catalog.
- The launch library contains the deep-bite TAD case plus three chapter clips cut from the same
  render.

Run it with `cd site && pnpm install && pnpm dev`. Full documentation, deployment notes,
credentials, API and rebranding checklist live in **[site/README.md](site/README.md)**.

---


## What's Included Out of the Box

### 1. Default Baseline: Angle Class I Permanent Dentition (`src/scenarios/class-i-baseline.ts`)
- **All 32 Permanent Teeth** (`18–28` upper, `38–48` lower; FDI, Universal `#1–#32`, and Clinical `UR1–LR8` natively supported):
  - Sculpted tooth-class morphologies: shovel-shaped incisors with lingual fossa & cingulum, pointed canines with labial ridge, two-cusp premolars with central groove, 4-cusp upper molars with oblique ridge, and 5-cusp lower first molars.
  - **Multi-root anatomy**: single tapering roots, bifurcated upper 1st premolar (buccal/palatal) & lower molars (mesial/distal), and trifurcated upper molars (MB/DB/palatal) with natural distal apical curvature.
- **Scalloped Gingiva & Palatal Vault**: interdental papillae, alveolar root eminences, palatal rugae, automatic edentulous ridge healing when teeth are extracted (`missing: true`), and a **0–100% Gingiva Opacity (Root X-Ray)** slider.
- **7-to-7 Fixed Appliances**: contoured Twin Edgewise/MBT brackets (`5-to-5`, with elastomeric O-rings & integral canine/premolar gingival hooks) + Bondable Molar Buccal Tubes (`6s & 7s`, with auxiliary gingival tubes on 1st molars & mesiogingival hooks) + dynamic continuous archwires.
- **Zero Auxiliaries Active in Baseline**: the default scene stays pure Angle Class I with regular brackets and continuous wires.

### 2. Modular Reusable Auxiliary Library (`src/ortho/auxiliaries/`)
Ready for any simulation (and individually inspectable in 3D via the sidebar's **Auxiliaries Library → Preview** toggle):
- **Archwires (`archwire.ts`)**: Round/Rectangular NiTi, Stainless Steel, TMA; segmented wires; T-loops & teardrop closing loops; Reverse Curve of Spee.
- **Hooks & Power Arms (`hook.ts`)**: Crimpable wire hooks, extended CR power arms, Kobayashi hooks.
- **Buttons & Eyelets (`button.ts`)**: Bondable lingual/palatal/buccal buttons and surgical traction eyelets.
- **Bite Turbos (`button.ts`)**: Anterior palatal composite bite ramps & posterior occlusal bite blocks.
- **Mini-Implants / TADs (`tad.ts`)**: Threaded Grade-5 titanium mini-screws for interradicular, IZC, buccal shelf, or palatal anchorage.
- **Elastics (`elastic.ts`)**: Dynamic 2-point (Class II, Class III, crossbite, midline) and multi-point (triangle, box) stretching bands.
- **Power Chains (`powerChain.ts`)**: Continuous elastomeric O-ring chains across any anchor sequence.
- **NiTi Closed-Coil Springs (`closingCoil.ts`)**: Dynamic helical retraction springs with dual end eyelets.
- **NiTi Open-Coil Springs (`openingCoil.ts`)**: Helical space-opening springs threaded directly over the live archwire spline.
- **TPA / Nance / Lingual Arch (`palatalArch.ts`)**: Heavy `.036"` anchorage arches with midline omega loop or Nance button.
- **TMA Cantilevers (`cantilever.ts`)**: Auxiliary intrusion / canine-traction springs with activation helix.
- **3D Force Vectors & CR Markers (`forceVector.ts`)**: Toggleable biomechanical force arrows ($\vec{F}$) and Center of Resistance (CR) indicators.

### 3. AI Skill Package (`.agents/skills/ortho-simulation/`)
Auto-discovered by DSH and cross-agent tools (`.agents/skills/` standard):
- `SKILL.md` — Concise authoring workflow & rules, including the `satisfies Scenario` type contract
- `references/scenario-structure.md` — Module shape, stage inheritance, archwires, viewer and URL parameters
- `references/coordinate-system-and-teeth.md` — 32-tooth lookup, movement axes, brackets and jaw offsets
- `references/auxiliaries-catalog.md` — Anchor formats and the 19 auxiliary types
- `references/biomechanics-recipes.md` — 9 clinical orthodontic blueprints
- `references/scenario-template.ts` — Copy-ready, type-checked declarative scenario template
- `references/reel-video-workflow.md` — Deterministic 9:16 reel, transcript, captions and voice-over

---

## Quick Start

Requires **Node 22.18+** (the CLI validator runs TypeScript sources directly via
Node's built-in type stripping).

```bash
pnpm install
pnpm run dev
```

Open `http://localhost:5173`.

### Type-Check, Validate & Build
```bash
pnpm run typecheck          # tsc --noEmit (strict)
pnpm run validate:scenarios # lints every scenario module
pnpm run check              # both at once
```

### Typed Scenario DSL
Scenarios and the engine are authored in TypeScript. Every scenario is checked against
the declarative contract in `src/ortho/core/scenarioTypes.ts`:

```ts
import type { Scenario } from '../ortho/core/scenarioTypes.ts';

export default {
  meta: { id: 'my-case', title: 'My Case' },
  stages: [/* ... */]
} satisfies Scenario;
```

Both `.ts` and `.js` scenario modules are discovered, so plain-JS scenarios keep working.

### URL Deep-Linking
Load any scenario, stage, camera angle, or visual state directly:
```
http://localhost:5173/?scenario=class-i-baseline&view=threeQuarterRight&gingiva=45
http://localhost:5173/?scenario=<your-scenario-id>&stage=2&autoplay=1
```

### Keyboard-Driven Presentation & Screen Recording
Every control has a keyboard shortcut, and <kbd>H</kbd> hides the entire UI (top bar, sidebar,
camera bar, stage dock, inspectors) so only the 3D model is left on screen for recording.
See **[KEYBOARD_SHORTCUTS.md](./KEYBOARD_SHORTCUTS.md)** for the full reference.

---

## Example Prompts to Give Other AI Models Using This Workspace

- *"Use the ortho-simulation skill to simulate an Angle Class II Division 1 case with a 2.6 mm maxillary central diastema, treated with NiTi alignment, an anterior power chain, and bilateral Class II elastics."*
- *"Use the ortho-simulation skill to simulate upper first premolar (14, 24) extraction retraction using interradicular TADs, crimpable power arms, and NiTi closing coils with force vectors."*
- *"Use the ortho-simulation skill to simulate a palatally blocked-out upper right lateral incisor (12) opened with a NiTi open-coil spring between 11 and 13, then aligned into the arch."*
- *"Use the ortho-simulation skill to simulate an impacted palatal upper canine (13) erupted with a surgical eyelet and TMA cantilever from the upper first molar auxiliary tube."*
