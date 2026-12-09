# Concat as DSH MCP tools

Concat advertises an “MCP server” on `127.0.0.1:7420`, but the endpoint is **not** MCP: it is a
raw TCP socket that speaks newline-delimited JSON-RPC, requires an `auth` call first, and exposes
custom methods (`version`, `speech.speak`, `export.run`, `captions.*`, `edit.apply`, …). It has no
`initialize` / `tools/list` handshake, so a standard MCP client cannot attach to it.

`video-tools/concat-mcp.mjs` bridges it to real stdio MCP. With this bundle installed, every
agent session gets:

| Tool | What it does |
| --- | --- |
| `mcp__concat__concat_status` | Concat/API version + available speech models |
| `mcp__concat__concat_models` | All TTS + transcription models and whether they are downloaded |
| `mcp__concat__concat_projects` | Projects known to the app |
| `mcp__concat__concat_speech` | Synthesise one line → WAV file + duration (`voice`, `model`, `project`, `out`) |
| `mcp__concat__concat_call` | Escape hatch: any Concat method with raw params |

## Install (one command, agent-driven)

Ask an agent to install the bundle with the absolute package directory as the target:

```
plugin_manager  action: install_bundle
target: /Volumes/Evo/coding/ortho-simulation/video-tools/dsh-mcp-bundle
```

(Or, without the tool: **Plugins → Add plugin** in DSH and pick that directory.)

The patch is a **configuration-only bundle**: it inserts `@deepseek-ai/dsh-mcp-client` with
`transport: stdio`. `failOnStartupError` is `false`, so the profile starts even when Concat is
closed — tool calls then return “Concat's automation file was not found”.

Paths in `cordis.patch.yml` are absolute; edit them if the repository moves.

## Not required for the reel pipeline

`npm run reel:narrate` talks to the same endpoint through `video-tools/lib/concat.mjs` and needs
no MCP registration. The bridge is for agents that want to drive Concat interactively — e.g.
`concat_speech` for a one-off line, or `concat_call` with `export.run`.
