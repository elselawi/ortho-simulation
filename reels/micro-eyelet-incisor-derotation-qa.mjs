import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { openStudio } from '../video-tools/lib/studio.mjs';

/**
 * Scenario-level still QA for the micro-eyelet case (not the rendered video frames).
 * Requires a free Vite port; run manually:
 *   node reels/micro-eyelet-incisor-derotation-qa.mjs
 * Writes scenario-*.jpg into recordings/micro-eyelet-incisor-derotation/qa/.
 */
const id = 'micro-eyelet-incisor-derotation';
const out = `recordings/${id}/qa`;
mkdirSync(out, { recursive: true });
const port = 5237;
const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort'],
  { stdio: 'ignore' }
);
let studio;
try {
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch(`http://localhost:${port}`)).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  studio = await openStudio({ baseUrl: `http://localhost:${port}`, scenarioId: id, width: 1080, height: 1920 });
  const stages = await studio.stageTable();
  const specs = [
    ['initial', 0, 0.05, 'lowerOcclusal', ['43', '42', '41', '31', '32', '33'], 0.86, 0.45, false],
    ['eyelet', 1, 2.1, 'lowerOcclusal', ['41', '31', '32'], 0.96, 0.45, false],
    ['niti-tie', 2, 2.3, 'lowerOcclusal', ['47', '46', '45', '44', '43', '42', '41', '31', '32', '33', '34', '35', '36', '37'], 0.9, 0.45, false],
    ['nitibows', 2, 2.3, 'lowerOcclusal', ['44', '43', '42', '41', '31', '32', '33', '34'], 0.9, 0.45, false],
    ['derotation', 3, 6.9, 'lowerOcclusal', ['41', '31', '32'], 0.95, 0.45, false],
    ['bracket', 4, 2.1, 'lowerOcclusal', ['41', '31', '32'], 0.94, 0.45, false],
    ['ligature', 5, 0.2, 'lowerOcclusal', ['41', '31', '32'], 0.94, 0.45, false],
    ['final', 6, 2.1, 'lowerOcclusal', ['43', '42', '41', '31', '32', '33'], 0.9, 0.45, false]
  ];
  for (const [name, stage, at, preset, fit, margin, centerY, forces] of specs) {
    await studio.setDisplay({
      forces, roots: false, gingiva: 100, wisdom: false, brackets: true, wires: true, labels: false,
      theme: 'studio', separation: 8
    });
    await studio.setPreset(preset);
    const t = stages[stage].startTime + Math.min(at, stages[stage].duration - 0.02);
    await studio.page.evaluate((time) => window.__ORTHO_SIM__.scenarioEngine.seekTime(time, false), t);
    const cam = { preset, focus: fit, margin, centerY, orbit: [0, 0], zoom: [1, 1] };
    const f = await studio.framing(cam);
    const target = f.from.target;
    const position = target.map((v, i) => v + f.from.dir[i] * f.from.dist);
    writeFileSync(`${out}/scenario-${name}.jpg`, await studio.capture(t, position, target, 0.95));
    console.log(name, t.toFixed(2));
  }
} finally {
  if (studio) await studio.close();
  server.kill();
}
