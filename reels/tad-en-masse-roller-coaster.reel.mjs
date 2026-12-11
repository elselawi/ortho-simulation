/**
 * TADs + Power Arms vs the Roller-Coaster — En Masse Closure · Instagram Reel (9:16, ~110 s)
 *
 * Story logic: the teaching point is WHERE the retraction force is applied and WHO carries its
 * reaction. The reel first shows the protrusive extraction case, then the tempting bracket-level
 * chain whose pull sits occlusal to the anterior center of resistance — the anteriors tip back and
 * extrude, the premolars sink, the wire bows into an exaggerated Curve of Spee-like dip, the bite
 * deepens, the molars tip mesially and the arch constricts (the roller-coaster) — then the case
 * silently re-bases to a clean aligned setup (no narration; the cut carries the reset), and the fix
 * arrives: interradicular mini-implants, a figure-eight steel tie that ligates the six anterior
 * teeth into one block, extended crimpable power arms and NiTi closing coils, whose line of pull
 * runs at the CR and whose reaction lands in bone. The bodily-retraction morph shows the ligated
 * block sliding back with every contact held — no diastemas — on one fixed ¾-right close-up that
 * matches the trap morph frame for frame.
 *
 *   shot  1  the case: protrusion + extraction spaces      3/4 right arch, wide
 *   shot  2  diagnosis: spaces + flared segment            upper occlusal, wide
 *   shot  3  the tempting bracket-level chains             3/4 right close, forces on, amber badge
 *   shot  4  morph: tipping, extrusion, sinking premolars  3/4 right close, forces on, camera locked
 *   shot  5  the posterior reaction: molars tip            upper occlusal, forces on
 *   shot  6  verdict: the roller-coaster (root x-ray)      frontal arch, forces + roots, red badge
 *            — the case re-bases between shots 6 and 7 (no narration)
 *   shot  7  hinge: two interradicular screws              3/4 right close, gingiva 45, forces, green
 *   shot  8  the figure-eight tie ligates the segment      frontal anterior close-up
 *   shot  9  mechanics: coils to extended power arms       3/4 right close-up, gingiva 45, forces
 *   shot 10  force line at the CR, reaction in bone        3/4 right close, forces + root x-ray
 *   shot 11  morph: the block slides back bodily           3/4 right close, forces + roots, locked
 *   shot 12  result: contacts held, plane flat             frontal arch
 *   shot 13  closing: the force moved, not just anchorage  upper occlusal, slow orbit
 *
 * Narration is one continuous argument — each line picks up a thread from the previous one (the
 * pull / so / meanwhile / that is the roller-coaster / here is the fix / a figure-eight tie... /
 * each coil / lowered to... / and the screw / now the whole block...). The tie shot exists because
 * the narration names it: an auxiliary must be visible in the shot that introduces it. The mini-
 * implant shots render the gingiva semi-transparent (gingiva 45) so the screws read in their
 * bone sites. The trap morph and the retraction morph share the exact same framing and a frozen
 * orbit/zoom, so failure and fix are a like-for-like comparison; the root x-ray (roots: true,
 * gingiva: 40-45) is a display-only cutaway on the evidence shots.
 */
export default {
  scenario: 'tad-en-masse-roller-coaster',
  title: 'TADs + Power Arms — En Masse Closure Without the Roller-Coaster',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice-over via OpenRouter TTS (`npm run reel:narrate`); one pinned provider voice for all cues. */
  tts: { model: 'heygen/heygen-voice-1-turbo:free', voice: 'hugh', format: 'pcm' },

  shots: [
    {
      id: 'hook',
      label: 'Hook — the case is ready to close',
      stage: 0,
      at: 0.1,
      duration: 7.6,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-3, 2],
        zoom: [1.03, 1]
      },
      lines: [
        {
          at: 0.4,
          text: 'Protrusive upper incisors, both first premolars extracted, and a rigid steel wire ready to work.'
        }
      ]
    },
    {
      id: 'diagnosis',
      label: 'Diagnosis — extraction spaces, flared incisors',
      stage: 0,
      at: 0.1,
      duration: 6.7,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.9,
        centerY: 0.46,
        orbit: [-2, 2]
      },
      lines: [
        {
          at: 0.4,
          text: 'The extraction spaces wait distal to the canines, and the incisors stand flared.'
        }
      ]
    },
    {
      id: 'trap-setup',
      label: 'The tempting shortcut — bracket-level chains',
      stage: 1,
      at: 0.15,
      duration: 8,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0]
      },
      display: { forces: true },
      tag: { text: 'THE TEMPTING SHORTCUT', tone: 'warn' },
      lines: [
        {
          at: 0.4,
          text: 'The tempting move is one chain per side, from the molar hook to the anterior segment.'
        }
      ]
    },
    {
      id: 'trap-morph',
      label: 'Trial — the pull sits occlusal to the center of resistance',
      stage: 1,
      motion: 'morph',
      duration: 13.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.86,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'The pull runs at bracket height, occlusal to the centre of resistance.'
        },
        {
          at: 6.4,
          text: 'So the front tips back and extrudes while the premolars sink and the wire bows.'
        }
      ]
    },
    {
      id: 'trap-posterior',
      label: 'The posterior reaction — molars tip, arch constricts',
      stage: 1,
      at: 5.5,
      duration: 5.9,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.88,
        centerY: 0.46,
        orbit: [0, 0]
      },
      display: { forces: true },
      lines: [
        {
          at: 0.4,
          text: 'Meanwhile the molars tip mesially and the arch constricts.'
        }
      ]
    },
    {
      id: 'trap-verdict',
      label: 'Verdict — the roller-coaster takes shape (root x-ray)',
      stage: 2,
      at: 0.5,
      duration: 6.3,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [0, 0]
      },
      display: { forces: true, roots: true, gingiva: 45 },
      tag: { text: 'NOT THE WAY TO DO IT', tone: 'wrong' },
      lines: [
        {
          at: 0.4,
          text: 'That is the roller-coaster: the bite deepens and the anchorage collapses.'
        }
      ]
    },
    {
      // The scenario re-bases to a clean aligned setup between this shot and the previous one;
      // the cut carries the reset — no narration mentions it.
      id: 'hinge',
      label: 'Hinge — two interradicular mini-implants',
      stage: 4,
      at: 0.15,
      duration: 6.4,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.85,
        centerY: 0.46,
        orbit: [0, 0]
      },
      display: { forces: true, gingiva: 45 },
      tag: { text: 'THE CORRECT WAY', tone: 'right' },
      lines: [
        {
          at: 0.4,
          text: 'Here is the fix: two mini-implants between the premolar and molar roots.'
        }
      ]
    },
    {
      id: 'tie',
      label: 'The figure-eight tie — six teeth, one block',
      stage: 4,
      at: 0.5,
      duration: 6.8,
      camera: {
        preset: 'frontal',
        fit: 'upperAnterior',
        margin: 0.82,
        centerY: 0.46,
        orbit: [-2, 2]
      },
      lines: [
        {
          at: 0.4,
          text: 'A figure-eight steel tie joins the six anterior teeth into one block.'
        }
      ]
    },
    {
      id: 'coil-arm',
      label: 'Mechanics — coils to extended power arms',
      stage: 4,
      at: 0.5,
      duration: 8.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.82,
        centerY: 0.46,
        orbit: [-3, 2]
      },
      display: { forces: true, gingiva: 45 },
      lines: [
        {
          at: 0.4,
          text: 'Each nickel-titanium coil runs from the screw head to a long power arm crimped on the wire.'
        }
      ]
    },
    {
      id: 'cr-line',
      label: 'Force line at the center of resistance (root x-ray)',
      stage: 4,
      at: 0.5,
      duration: 11.5,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1.02, 1]
      },
      display: { forces: true, roots: true, gingiva: 40 },
      lines: [
        {
          at: 0.4,
          text: 'Lowered to the centre of resistance, the same pull retracts instead of tipping.'
        },
        {
          at: 6.8,
          text: 'And the screw, not the molar, takes the reaction.'
        }
      ]
    },
    {
      id: 'fix-morph',
      label: 'Bodily en masse retraction — one block (root x-ray)',
      stage: 5,
      motion: 'morph',
      duration: 12.3,
      camera: {
        preset: 'threeQuarterRight',
        fit: 'upperRight',
        margin: 0.84,
        centerY: 0.46,
        orbit: [0, 0],
        zoom: [1, 1]
      },
      display: { forces: true, roots: true, gingiva: 40 },
      lines: [
        {
          at: 0.4,
          text: 'Now the whole block slides back bodily with every contact held.'
        },
        {
          at: 6.0,
          text: 'The wire stays straight, the bite holds, and the occlusal plane stays flat.'
        }
      ]
    },
    {
      id: 'result',
      label: 'Result — contacts held, plane flat',
      stage: 6,
      at: 0.5,
      duration: 5.6,
      camera: {
        preset: 'frontal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [0, 0]
      },
      lines: [
        {
          at: 0.4,
          text: 'Spaces closing in one piece, anchorage held, transverse form intact.'
        }
      ]
    },
    {
      id: 'closing',
      label: 'Closing — the force moved, not just the anchorage',
      stage: 6,
      at: 0.5,
      duration: 11,
      camera: {
        preset: 'upperOcclusal',
        fit: 'arch',
        margin: 0.92,
        centerY: 0.46,
        orbit: [2, -2]
      },
      lines: [
        {
          at: 0.4,
          text: 'Mini-implants did not just add anchorage; they moved the line of force.'
        },
        {
          at: 6.3,
          text: 'That is what keeps the arch off the roller-coaster.'
        }
      ]
    }
  ]
};
