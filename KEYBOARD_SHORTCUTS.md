# OrthoSim 3D — Keyboard Shortcuts & Screen-Recording Guide

Every panel in the studio can be driven from the keyboard, so a whole clinical case can be
presented and recorded without ever touching the sidebar.

---

## Record a case in 30 seconds

1. Pick the scenario (**Scenario** dropdown) and press `1` for the **Frontal** angle.
2. Press <kbd>H</kbd> — every panel, button and badge disappears, leaving only the 3D model.
3. Press <kbd>Space</kbd> to play the treatment animation; press <kbd>→</kbd> / <kbd>←</kbd>
   to step between stages, `1`–`9` to cut to a new camera angle.
4. Press <kbd>H</kbd> (or <kbd>Esc</kbd>) to bring the controls back.

> **Focus tip:** shortcuts are ignored while the cursor is inside a text field, the scenario
> dropdown or a slider — that keeps native editing intact. Click the 3D viewport (or press
> <kbd>Esc</kbd> to leave a field) before using the keys below.

---

## Playback & stage navigation

| Key | Action |
| --- | --- |
| <kbd>Space</kbd> | Play / Pause the treatment timeline |
| <kbd>→</kbd> or <kbd>N</kbd> | Next stage (jumps to the start of the next stage) |
| <kbd>←</kbd> or <kbd>P</kbd> | Previous stage |
| <kbd>Alt</kbd>/<kbd>Option</kbd> + <kbd>1</kbd>…<kbd>9</kbd> | Jump straight to stage 1–9 (applies the stage's camera hint) |
| <kbd>.</kbd> | Nudge the playhead forward by 1% of the timeline |
| <kbd>,</kbd> | Nudge the playhead back by 1% of the timeline |
| <kbd>+</kbd> / <kbd>=</kbd> | Faster playback (0.5× → 1× → 1.5× → 2×) |
| <kbd>-</kbd> | Slower playback |

Nudges pause playback automatically, so <kbd>,</kbd> / <kbd>.</kbd> are safe for precise
frame-by-frame screenshots.

---

## Camera

Digits follow the bottom-left camera bar, left to right.

| Key | Camera |
| --- | --- |
| <kbd>1</kbd> | Frontal |
| <kbd>2</kbd> | Full Face |
| <kbd>3</kbd> | 3/4 Right |
| <kbd>4</kbd> | 3/4 Left |
| <kbd>5</kbd> | Right Buccal |
| <kbd>6</kbd> | Left Buccal |
| <kbd>7</kbd> | Upper Occlusal (isolates the upper arch) |
| <kbd>8</kbd> | Lower Occlusal (isolates the lower arch) |
| <kbd>9</kbd> | Overjet / Profile |

| Key | Action |
| --- | --- |
| <kbd>C</kbd> | Next camera preset |
| <kbd>Shift</kbd> + <kbd>C</kbd> | Previous camera preset |
| <kbd>A</kbd> | Toggle slow auto-orbit ("turntable") for cinematic footage |

Mouse: **drag** to orbit, **wheel** to zoom, **click a tooth** to open its inspector.
Choosing a preset stops the auto-orbit so the framing stays locked.

---

## Anatomy & display

| Key | Action |
| --- | --- |
| <kbd>U</kbd> | Show / hide the upper arch |
| <kbd>D</kbd> | Show / hide the lower arch |
| <kbd>G</kbd> | Show / hide the gingiva |
| <kbd>Shift</kbd> + <kbd>G</kbd> | Cycle gingiva opacity for root viewing (100% → 60% → 30% → 0%) |
| <kbd>R</kbd> | Show / hide tooth roots |
| <kbd>K</kbd> | Show / hide the 3rd molars (FDI 8s) |
| <kbd>B</kbd> | Show / hide brackets |
| <kbd>Shift</kbd> + <kbd>B</kbd> | Toggle bracket slot size (0.018″ ⇄ 0.022″) |
| <kbd>Alt</kbd>/<kbd>Option</kbd> + <kbd>B</kbd> | Cycle bracket height (Apical → Mid → Coronal) |
| <kbd>W</kbd> | Show / hide archwires |
| <kbd>F</kbd> | Show / hide 3D force vectors &amp; CR markers |
| <kbd>V</kbd> | Cycle lips framing (Retracted → Natural → Hidden) |
| <kbd>Shift</kbd> + <kbd>V</kbd> | Cycle face opacity (100% → 60% → 30%) |
| <kbd>J</kbd> | Cycle jaw opening (0° → 10° → 20° → 35°) |
| <kbd>Shift</kbd> + <kbd>J</kbd> | Cycle arch separation (0 → 4 → 8 → 16 mm) |

---

## Labels, lighting & grid

| Key | Action |
| --- | --- |
| <kbd>L</kbd> | Cycle tooth numbering (Off → FDI → Universal → Clinical) |
| <kbd>T</kbd> | Cycle lighting theme (Studio → Dental Light → X-Ray) |
| <kbd>X</kbd> | Jump straight to X-Ray, or back to Studio |
| <kbd>I</kbd> | Toggle the occlusal reference plane grid |

The X-Ray theme automatically thins the gingiva and hides the lips so roots and force vectors
read clearly.

---

## Session & screen recording

| Key | Action |
| --- | --- |
| <kbd>H</kbd> | Hide / show every UI panel (cinema mode) |
| <kbd>Esc</kbd> | Leave cinema mode |
| <kbd>Alt</kbd>/<kbd>Option</kbd> + <kbd>N</kbd> | Next scenario in the dropdown |
| <kbd>Alt</kbd>/<kbd>Option</kbd> + <kbd>P</kbd> | Previous scenario |

In cinema mode the top bar, sidebar, camera bar, stage dock, tooth inspector and auxiliary
banner all fade out; the tooth-numbering labels stay on the model (toggle them with
<kbd>L</kbd>). A small **Show UI** pill appears when you move the mouse and fades away again
after ~2 seconds, so idle frames stay completely clean.

---

## Quick muscle-memory sheet

```
Space        play / pause          H            hide everything (cinema)
→  / ←        next / prev stage     Esc          show everything again
1 … 9        camera presets        C / Shift+C  next / prev camera
Alt+1 … 9    jump to stage         A            auto-orbit
, / .        scrub timeline        L            tooth numbers
+ / -        speed up / down       T / X        lighting theme / X-ray
U D G R K    upper lower gingiva roots wisdom
B W F V J    brackets wires forces lips jaw
```

---

## Related

- [README.md](./README.md) — project overview, typed scenario DSL and URL deep-linking
  (`?scenario=…&stage=…&view=…&autoplay=1` — handy when you want a specific frame to open
  fully framed but still want the UI hidden manually with <kbd>H</kbd>).
