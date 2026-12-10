# Concat bridge

Concat is a local video editor that ships a Kokoro TTS model, caption tools and an export
pipeline. Its automation endpoint on `127.0.0.1:7420` is advertised as an MCP server, but it is
actually a raw TCP socket with an `auth`-first, newline-delimited JSON-RPC protocol and custom
method names (`version`, `speech.speak`, `export.run`, `captions.*`, `edit.apply`, …). A standard
MCP client cannot attach to it.

This bundle inserts `@deepseek-ai/dsh-mcp-client` in `stdio` mode pointed at
`video-tools/concat-mcp.mjs`, a small bridge that speaks real MCP and forwards to that socket.
The connection starts even when the Concat app is closed (`failOnStartupError: false`); tools
then return a clear “automation file not found” message instead of breaking the profile.

## Tools

| Tool | Purpose |
| --- | --- |
| `mcp__concat__concat_status` | Concat/API version, capabilities and downloaded speech models |
| `mcp__concat__concat_models` | Every TTS and transcription model available in the app |
| `mcp__concat__concat_projects` | Projects known to the app |
| `mcp__concat__concat_speech` | Synthesise one line to a WAV file and report its duration |
| `mcp__concat__concat_call` | Call any other Concat method with raw parameters |

`concat_speech` writes into a per-session scratch project
(`~/Movies/ConcatReels/orthosim-tts-mcp-<pid>` by default) because Concat only writes inside the
user's home. Pass `project` to use a specific scenario's project, or `out` to copy the WAV into a
workspace path immediately. Calls are serialised on `~/Movies/ConcatReels/.orthosim-tts.lock`
because Concat can synthesise only one line at a time — concurrent narrations queue rather than
fail or hand back each other's audio.

## Requirements

- The Concat app installed and running (`/Applications/Concat.app`).
- `video-tools/concat-mcp.mjs` present in the repository; the patch uses its absolute path.

The OrthoSim Reel pipeline does **not** need this bundle: `npm run reel:narrate` talks to the
same socket directly. Install the bridge only when an agent should drive Concat interactively.
