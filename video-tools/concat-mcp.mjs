#!/usr/bin/env node
/**
 * stdio MCP bridge for the Concat desktop app.
 *
 * Why this exists: Concat advertises an "MCP server" on 127.0.0.1:7420, but the endpoint is a
 * bespoke protocol — newline-delimited JSON-RPC over raw TCP, an `auth` call first, and custom
 * methods (`version`, `speech.speak`, `export.run`, …). It has no `initialize` / `tools/list`
 * handshake, so a standard MCP client (including DSH's @deepseek-ai/dsh-mcp-client) cannot
 * attach to it directly.
 *
 * This bridge speaks real MCP over stdio and forwards to that endpoint, so agents get
 *   mcp__concat__concat_status
 *   mcp__concat__concat_speech
 *   mcp__concat__concat_models
 *   mcp__concat__concat_projects
 *   mcp__concat__concat_call   (escape hatch for every other Concat method)
 *
 * Register it with a configuration-only DSH bundle, e.g. a cordis.patch.yml containing:
 *
 *   - insert:
 *       - id: ortho-concat-mcp
 *         name: '@deepseek-ai/dsh-mcp-client'
 *         config:
 *           serverName: concat
 *           transport: stdio
 *           command: node
 *           args: ['<repo>/video-tools/concat-mcp.mjs']
 *           failOnStartupError: false
 *
 * stdout is reserved for MCP frames; every diagnostic goes to stderr.
 */
import { copyFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

import { ConcatClient, ConcatError, ensureProject, speak, wavDuration } from './lib/concat.mjs';
import { acquireLock, ttsLockPath } from './lib/lock.mjs';

// One scratch project per MCP server process (= per agent session). A single global project
// lets two agents' speech files and cleanup steps collide.
const DEFAULT_PROJECT =
  process.env.CONCAT_TTS_PROJECT ||
  join(homedir(), 'Movies/ConcatReels', `orthosim-tts-mcp-${process.pid}`);
const DEFAULT_MODEL = process.env.CONCAT_TTS_MODEL || 'kokoro-82m-v1.0';
const DEFAULT_VOICE = Number(process.env.CONCAT_TTS_VOICE ?? 16);

const log = (message) => process.stderr.write(`[concat-mcp] ${message}\n`);

const TOOLS = [
  {
    name: 'concat_status',
    description:
      'Check that the Concat app and its automation endpoint are reachable. Returns the Concat version, API version and the speech models available on disk.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'concat_models',
    description: 'List the TTS voices and transcription models Concat knows about, including which ones are downloaded.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'concat_projects',
    description: 'List the Concat projects open or known to the app.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'concat_speech',
    description:
      'Synthesise one line of speech with Concat\'s local Kokoro TTS and return a WAV file plus its duration. Use voice 0-10 for American female, 11-19 for American male (16 = am_michael).',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'The line to speak.' },
        voice: { type: 'number', description: `Kokoro voice index (default ${DEFAULT_VOICE}).` },
        model: { type: 'string', description: `TTS model id (default ${DEFAULT_MODEL}).` },
        project: {
          type: 'string',
          description: `Concat scratch project that receives the WAV (default: a per-session project, ${DEFAULT_PROJECT}).`
        },
        out: {
          type: 'string',
          description: 'Optional absolute path to copy the WAV to (e.g. inside the workspace).'
        }
      },
      required: ['text'],
      additionalProperties: false
    }
  },
  {
    name: 'concat_call',
    description:
      'Call any other Concat automation method with raw params — project.*, media.*, edit.apply, export.run, captions.*, speech.cancel, preview.frame, … Use concat_status first to confirm the app is running.',
    inputSchema: {
      type: 'object',
      properties: {
        method: { type: 'string', description: 'Concat method name, e.g. "export.run".' },
        params: { type: 'object', description: 'Method parameters, e.g. { "path": "...", "output": "..." }.' }
      },
      required: ['method'],
      additionalProperties: false
    }
  }
];

async function withClient(fn) {
  const client = await ConcatClient.connect();
  try {
    return await fn(client);
  } finally {
    client.close();
  }
}

function textResult(value) {
  const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  return { content: [{ type: 'text', text }] };
}

function errorResult(message) {
  return { content: [{ type: 'text', text: message }], isError: true };
}

async function callTool(name, args) {
  switch (name) {
    case 'concat_status':
      return withClient(async (client) => {
        const version = await client.call('version', {});
        const models = await client.call('models.list', {});
        return textResult({
          concat: version.concat,
          apiVersion: version.apiVersion,
          capabilities: version.capabilities,
          speechModels: models.speech,
          downloadedSpeechModels: models.speech.filter((m) => m.downloaded).map((m) => m.id)
        });
      });

    case 'concat_models':
      return withClient(async (client) => textResult(await client.call('models.list', {})));

    case 'concat_projects':
      return withClient(async (client) => textResult(await client.call('project.list', {})));

    case 'concat_speech': {
      if (!args?.text || typeof args.text !== 'string') return errorResult('concat_speech needs a text string');
      const project = await withClient(async (client) => ensureProject(client, args.project || DEFAULT_PROJECT));

      // Concat runs only one speech job at a time; queue with the reel narrator so an
      // interactive call cannot make a running narration fail or pick the wrong WAV.
      const releaseTts = await acquireLock(ttsLockPath(), {
        label: 'Concat speech engine (another narration is speaking)',
        staleMs: 10 * 60_000,
        log: (message) => log(message)
      });
      try {
        const generated = await withClient((client) =>
          speak(client, project, {
            text: args.text,
            model: args.model || DEFAULT_MODEL,
            voice: Number.isInteger(args.voice) ? args.voice : DEFAULT_VOICE
          })
        );
        let file = generated;
        if (args.out) {
          copyFileSync(generated, args.out);
          file = args.out;
        }
        return textResult({ file, duration: Number(wavDuration(file).toFixed(3)), text: args.text });
      } finally {
        await releaseTts();
      }
    }

    case 'concat_call':
      if (!args?.method) return errorResult('concat_call needs a method');
      return withClient(async (client) => textResult(await client.call(args.method, args.params ?? {})));

    default:
      return errorResult(`Unknown tool "${name}"`);
  }
}

/* ─────────────────────────────── MCP stdio loop ─────────────────────────────── */

let buffer = '';

function send(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

async function handle(message) {
  const { id, method, params } = message;

  if (method === 'initialize') {
    return send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: params?.protocolVersion ?? '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'concat', version: '1.0.0' }
      }
    });
  }

  if (method === 'notifications/initialized' || method?.startsWith('notifications/')) return undefined;

  if (method === 'ping') return send({ jsonrpc: '2.0', id, result: {} });

  if (method === 'tools/list') return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });

  if (method === 'tools/call') {
    try {
      const result = await callTool(params?.name, params?.arguments ?? {});
      return send({ jsonrpc: '2.0', id, result });
    } catch (err) {
      const message = err instanceof ConcatError ? err.message : err?.stack || String(err);
      return send({ jsonrpc: '2.0', id, result: errorResult(message) });
    }
  }

  return send({
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` }
  });
}

process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  let index;
  while ((index = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, index).trim();
    buffer = buffer.slice(index + 1);
    if (!line) continue;
    let message;
    try {
      message = JSON.parse(line);
    } catch {
      log('ignoring malformed JSON frame');
      continue;
    }
    handle(message).catch((err) => log(`handler error: ${err?.message || err}`));
  }
});

process.stdin.on('end', () => process.exit(0));
log('ready');
