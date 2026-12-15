/**
 * Reel plan template — copy this to `reels/<scenario-id>.reel.mjs` and edit.
 *
 * A plan turns one scenario into one vertical 9:16 Reel. The renderer walks the shots in
 * order, seeks the scenario to an exact time, frames the camera for the 9:16 safe area,
 * captures every frame deterministically and writes the video + transcript together.
 *
 * Validate before rendering:   npm run reel:check -- <scenario-id>
 * Render:                      npm run reel -- <scenario-id>
 * Narrate:                     npm run reel:narrate -- <scenario-id>
 *
 * The voice-over uses direct Fish Audio by default (key in `fish.local` or FISH_API_KEY).
 * OpenRouter/HeyGen remains the fallback (key in `openrouter.local` or OPENROUTER_API_KEY).
 */
export default {
  /** Module id from src/scenarios/<id>.ts (the `meta.id` field). */
  scenario: 'my-scenario-id',
  title: 'Human title used in the transcript and the mp4 metadata',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.8,
  fadeOut: 0.7,

  /** Voice-over (Fish Audio is the default). Pin one provider voice — a model asked for a line
   *  without a voice may choose a different speaker per request.
   *
   *  Default Fish voice (same for every future reel):
   *    provider 'fish', model 's3-pro-free', voice 'd66f7b7c41464e968598bc2f7ba65987', mp3.
   *  Key: fish.local at the repo root, or FISH_API_KEY.
   *
   *  HeyGen fallback (only when Fish is unavailable):
   *    tts: { provider: 'openrouter', model: 'heygen/heygen-voice-1-turbo:free',
   *           voice: 'hugh', format: 'pcm' }
   *  Key: openrouter.local, or OPENROUTER_API_KEY. You can also run
   *    npm run reel:narrate -- <id> --provider openrouter
   *  to switch providers without editing this plan.
   */
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },

  shots: [
    {
      /** Stable id (used in the storyboard table). */
      id: 'hook',
      /** Human label shown in the transcript storyboard. */
      label: 'Hook — presenting problem',

      /** 0-based stage index inside the scenario. */
      stage: 0,
      /** Seconds into that stage (default 0). Ignored as a start point for morph shots. */
      at: 0,

      /**
       * Video length in seconds.
       *  - still: any length
       *  - morph: the shot spans the rest of the stage, so this value sets the playback
       *    speed. 10 s for a 5 s stage = 50 % slow motion.
       * Omit it to auto-size: still shots fit their narration + 1 s, morph shots use 1× speed.
       */
      duration: 8,

      /** 'still' holds one pose · 'morph' animates the whole stage. */
      motion: 'still',

      camera: {
        /** Keyboard preset 1-8: frontal, threeQuarterRight, threeQuarterLeft,
         *  rightBuccal, leftBuccal, upperOcclusal, lowerOcclusal, overjet */
        preset: 'frontal',
        /** What the frame is fitted around:
         *  arch | anterior | upperAnterior | lowerAnterior |
         *  upperLeft | upperRight | lowerLeft | lowerRight | ['11','21', ...] */
        fit: 'arch',
        /** Fraction of the frame WIDTH the fitted anatomy may occupy (0.3-1). */
        margin: 0.92,
        /** Where the anatomy sits vertically: 0 = top, 0.5 = middle, 1 = bottom.
         *  0.44-0.47 leaves room for captions under the model. */
        centerY: 0.46,
        /** Optional camera moves: [from, to]. orbit = yaw degrees, zoom = dolly multiplier. */
        orbit: [0, 0],
        zoom: [1, 1]
      },

      /** Optional per-shot display overrides (defaults: forces off, gingiva 100 %, labels off). */
      display: { forces: false },

      /**
       * Optional verdict badge, burned into the picture for the whole shot.
       *   tone 'warn'  amber  — the tempting move, before the viewer has seen it fail
       *   tone 'wrong' red    — a technique that is not the fix (descending sting under the voice)
       *   tone 'right' green  — the correction            (rising sting under the voice)
       * Text is uppercased and stripped to A-Z 0-9 space -; keep it ≤ 24 characters.
       * Omit it entirely on neutral shots: the badge marks a judgement, not a caption.
       */
      // tag: { text: 'NOT THE WAY TO DO IT', tone: 'wrong' },

      /**
       * Narration. One entry = one TTS unit = one caption source.
       * `at` is seconds into the shot. Keep each line short enough for its window:
       * budget roughly 2.4 words per second, and leave ~0.5 s of air after each line.
       */
      lines: [{ at: 0.5, text: 'One clear sentence that explains what the viewer is seeing.' }]
    },

    {
      id: 'mechanics',
      label: 'Mechanics — close-up',
      stage: 1,
      duration: 10,
      motion: 'morph',
      camera: { preset: 'threeQuarterRight', fit: 'upperRight', margin: 0.85, centerY: 0.46, orbit: [-3, 2] },
      display: { forces: true },
      lines: [
        { at: 0.4, text: 'First narration sentence for this shot.' },
        { at: 6.0, text: 'Second sentence, starting six seconds in.' }
      ]
    }
  ]
};
