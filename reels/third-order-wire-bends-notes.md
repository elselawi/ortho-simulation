# Third-order wire bends

## Teaching argument
Isolate a rectangular-wire span with two flat-beaked Tweed pliers so the intended root torque does not activate neighboring segments.

The reel shows two **independent** examples, not a clinical reversal or a comparison of alloy stiffness. Example A uses TMA and lingual-root torque; example B resets to a passive stainless-steel wire and demonstrates labial-root torque. Either alloy can be used for either direction. Match the section and activation to the bracket slot, wire-slot play, ligation, periodontal support and clinical objective.

## Visualization contract
Only the upper right central incisor receives a prescribed root-torque pose. Its crown pivot is a teaching assumption, not a claim that distal cinches alone immobilize the crown. Native wires remain untwisted. Contiguous rendering segments do not represent clinically cut wire pieces. Labeled overlay schematics show the two pliers, isolated rectangular span, incisal-edge rotation and distal cinches. Root arrows indicate direction, not numerical force magnitude. Terminal cinches help limit forward wire migration and unwanted crown flare; they are not a guarantee of crown control.

The overlay displays both requested sections: 0.017 × 0.025 in and 0.019 × 0.025 in. The 3D examples use 0.019 × 0.025 in rectangular wire in 0.022-in slots.

## Reproduce
From the repository root:

```bash
npm run typecheck
npm run validate:scenarios
npm run reel:check -- third-order-wire-bends
npm run reel:full -- third-order-wire-bends
node reels/third-order-wire-bends-overlay.mjs
```

The overlay finishing pass preserves both pipeline masters and writes a separate `third-order-wire-bends-svg-revised.mp4`. It takes the silent picture master, adds the user's detailed [SVG artwork](<reels/third-order-wire-bends-tweed.svg>), burns the existing voice-timed captions exactly once, and copies the original narrated audio without re-encoding. It does not change narration, timing or engine code. Its shot intervals correspond to this 92-second plan; update them if shot durations change.

The SVG is rasterized at 2400 × 1800. Dedicated artwork shots (9–38 seconds) contain the entire original 4:3 viewBox in a 984 × 738 area, with 48-pixel side margins and separate caption space. No additional cropping or stretching is applied; instrument handles that meet the original canvas boundary remain as authored. The root sequences use a proportional 520 × 390 reference above the anatomy. The generic red rotation arrow is preserved as supplied, not mirrored or interpreted as an anatomical coordinate system; text states the clinical root direction.

## Output
92 seconds, 1080 × 1920, 30 fps, 154 spoken words. OpenRouter voice is pinned to Hugh. The transcript and subtitle sidecars retain the same timebase as the illustrated final.
