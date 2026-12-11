# Resin-pad torque finishing

An independent two-example finishing comparison, not sequential reversal of one patient's treatment.

## Reproduce

Run at the workspace root:

```bash
npm run typecheck
npm run validate:scenarios
node scripts/test-resin-pad.mjs
npm run reel:check -- resin-pad-torque-finishing
npm run reel:full -- resin-pad-torque-finishing
python3 reels/assets/resin-pad-torque-finishing/compose.py
```

Python requires Pillow. To regenerate the enlarged resin-pad diagrams:

```bash
python3 reels/assets/resin-pad-torque-finishing/generate_diagrams.py
```

The compositor uses the reel plan's durations, preserves the original narrator/render outputs,
and copies the narrated audio unchanged. It creates the deliverable suffixes `-explained.mp4`
and `-explained-silent.mp4`. The original transcript and subtitles have the same time base.
Use `--preview-only` to generate cards and compose existing probe frames without encoding video.

## Engine contract

```ts
bracket: {
  resinPad: {
    raisedHalf: 'apical', // or 'coronal'
    thicknessMm: 0.45,
    color: '#e3ae55'
  }
}
```

The mesh represents added resin between the original adapted bonding-pad surface and its
rigidly tilted position. The opposite edge is the seating pivot. The slot and its anchors tilt
with the bracket. The schematic exaggerates the wedge for phone-sized legibility; the 3D wedge
uses the specified illustrative millimetre thickness.

- Apical resin, coronal edge flush → slot coronally → root lingual, crown labial.
- Coronal resin, apical edge flush → slot apically → root labial, crown lingual.
- Rectangular finishing wire: TMA or stainless steel. The reel shows typical near-full-size
  pairings, not a claim of zero clearance: 0.017 × 0.025 inch in a 0.018 slot; 0.019 × 0.025 inch
  in a 0.022 slot.
- At a fixed wire path, increased pad thickness can produce a small lingual in-out change;
  this secondary shift is explained, not quantitatively predicted by the animation.
- Poses illustrate direction. Adhesive flow, cure physics, exact enamel contact, wire stress,
  torque dose and biological response are not calculated. Assess root/alveolar limits clinically.

The regression test covers 56 tooth/direction geometry combinations, a fixed seating pivot,
raised-edge thickness, slot inclination, anchor coincidence, idempotent mounting, stage
inheritance, random/backward seeking, bracket removal/rebonding/inversion, root/crown direction
and pristine baseline restoration.
