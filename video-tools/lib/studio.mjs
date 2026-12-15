/**
 * Browser driver for the reel pipeline.
 *
 * The studio is driven exactly like a presenter would drive it — cinema mode on, camera
 * presets picked with the number keys documented in KEYBOARD_SHORTCUTS.md — but frames are
 * captured deterministically instead of via screen recording:
 *
 *   1. `scenarioEngine.seekTime(t)` places the treatment at an exact time.
 *   2. the camera is set to a mathematically fitted framing for the 9:16 frame.
 *   3. the WebGL canvas is rendered and exported as one JPEG frame.
 *
 * That gives a perfect 30 fps timeline (no dropped frames, no realtime drift) and a frame
 * count that always matches the transcript.
 */
import { resolve } from 'node:path';
import { TOOL_DIR } from './paths.mjs';

// Keep Playwright's browser download on the repo volume instead of the main disk.
process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve(TOOL_DIR, 'browsers');

const LAUNCH_ARGS = [
  '--use-angle=metal',
  '--enable-gpu',
  '--ignore-gpu-blocklist',
  '--enable-unsafe-swiftshader',
  '--hide-scrollbars',
  '--force-color-profile=srgb'
];

/** digit key for each camera preset, mirroring `CAMERA_PRESET_ORDER` in SceneManager. */
const PRESET_KEYS = {
  frontal: '1',
  threeQuarterRight: '2',
  threeQuarterLeft: '3',
  rightBuccal: '4',
  leftBuccal: '5',
  upperOcclusal: '6',
  lowerOcclusal: '7',
  overjet: '8'
};

/**
 * The studio paints its backdrop with CSS and clears WebGL with alpha — fine on screen, but a
 * canvas export would come out transparent (i.e. black). We recreate the exact CSS radial
 * gradient as a scene background texture so every exported frame carries it.
 */
const BACKDROPS = {
  studio: ['#1d2940', '#0d1424', '#070b14'],
  light: ['#ffffff', '#eef2f7', '#dce4ef'],
  xray: ['#0c1f38', '#050d1a', '#02060c']
};

async function paintBackdrop(page, theme) {
  const colors = BACKDROPS[theme] ?? BACKDROPS.studio;
  await page.evaluate((stops) => {
    const sm = window.__ORTHO_SIM__.sceneManager;
    const W = sm.renderer.domElement.width;
    const H = sm.renderer.domElement.height;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const cx = W * 0.5;
    const cy = H * 0.42;
    const radius = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    gradient.addColorStop(0, stops[0]);
    gradient.addColorStop(0.62, stops[1]);
    gradient.addColorStop(1, stops[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);
    const TextureCtor = sm.scene.environment?.constructor;
    if (!TextureCtor) throw new Error('cannot resolve the Texture constructor for the backdrop');
    const texture = new TextureCtor(canvas);
    texture.colorSpace = 'srgb';
    texture.needsUpdate = true;
    sm.scene.background = texture;
    sm.renderer.setClearAlpha(1);
  }, colors);
}

export async function openStudio({ baseUrl, scenarioId, width, height, log = () => {} }) {
  // Imported lazily so PLAYWRIGHT_BROWSERS_PATH above is set before Playwright resolves paths.
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ args: LAUNCH_ARGS });
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    colorScheme: 'dark'
  });
  // Isolate the capture page from Vite's HMR socket. Several agents may be authoring
  // scenarios in the same workspace while this render runs; an HMR full reload would restart
  // the page mid-capture (losing cinema mode/backdrop, and — if the scenario file was being
  // rewritten — potentially selecting a different scenario). Keeping the WebSocket open but
  // inert preserves the page's HMR client state without ever delivering an update.
  if (typeof context.routeWebSocket === 'function') {
    await context.routeWebSocket('**', () => {});
  }

  const page = await context.newPage();
  page.on('pageerror', (e) => log(`[page error] ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') log(`[console] ${m.text()}`);
  });

  const url = `${baseUrl}/?scenario=${encodeURIComponent(scenarioId)}&stage=0&view=frontal`;
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 });
  await page.waitForFunction(() => Boolean(window.__ORTHO_SIM__?.scenarioEngine), null, { timeout: 60_000 });

  // Cinema mode: every panel fades out (also keeps the app's own "Show UI" pill away).
  await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
  await page.keyboard.press('KeyH');
  await page.waitForFunction(() => document.body.classList.contains('ui-hidden'), null, { timeout: 5_000 });
  await page.addStyleTag({ content: '#btn-cinema-exit{display:none!important}html,body{cursor:none!important}' });

  const engineReady = await page.evaluate(() => {
    const s = window.__ORTHO_SIM__.scenarioEngine.getStatus();
    return { hasTimeline: s.hasTimeline, stageCount: s.stageCount, scenarioId: s.scenario?.meta?.id };
  });
  if (engineReady.scenarioId !== scenarioId) {
    throw new Error(`Loaded scenario "${engineReady.scenarioId}" instead of "${scenarioId}" — is the file in src/scenarios/?`);
  }
  if (!engineReady.hasTimeline) throw new Error(`Scenario "${scenarioId}" has no animation timeline to record.`);

  // The scenario engine must never advance on its own: every frame seeks explicitly.
  await page.evaluate(() => {
    const engine = window.__ORTHO_SIM__.scenarioEngine;
    engine.pause();
    engine.setLoop(false);
  });

  // Let the first full render settle (materials, env map, gingiva rebuild).
  await page.waitForTimeout(900);
  await paintBackdrop(page, 'studio');

  return {
    page,
    browser,
    async stageTable() {
      return page.evaluate(() =>
        window.__ORTHO_SIM__.scenarioEngine.getStatus().stages.map((s) => ({
          index: s.index,
          id: s.id,
          name: s.name,
          startTime: s.startTime,
          duration: s.duration
        }))
      );
    },
    async scenarioMeta() {
      return page.evaluate(() => {
        const meta = window.__ORTHO_SIM__.scenarioEngine.getStatus().scenario.meta;
        return { id: meta.id, title: meta.title, subtitle: meta.subtitle, classification: meta.classification };
      });
    },
    /** Apply a display state (force arrows, roots, gingiva opacity, ...). */
    async setDisplay(display) {
      await page.evaluate((d) => {
        const sim = window.__ORTHO_SIM__;
        // Theme presets have default gingiva opacity; explicit shot display wins.
        sim.uiController?.setTheme(d.theme);
        sim.dentalModel.setDisplayOptions({
          showForceVectors: d.forces,
          showRoots: d.roots,
          showWisdom: d.wisdom,
          showBrackets: d.brackets,
          showWires: d.wires,
          gingivaOpacity: d.gingiva / 100
        });
        sim.sceneManager.setLabelMode(d.labels ? 'fdi' : 'off');
        // Arch separation is a display-only cutaway: it opens the bite so a lingual band can be
        // traced between the arches without passing through a crown.
        sim.dentalModel.setArchSeparation(d.separation ?? 0);
      }, display);
      await paintBackdrop(page, display.theme);
    },
    /** Pick the camera angle with the documented number-key shortcut. */
    async setPreset(preset) {
      const key = PRESET_KEYS[preset];
      if (!key) throw new Error(`unknown camera preset "${preset}"`);
      await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
      await page.keyboard.press(`Digit${key}`);
      await page.waitForFunction(() => window.__ORTHO_SIM__.sceneManager.camAnim === null, null, {
        timeout: 5_000
      });
    },
    /** Fitted framing(s) for a camera spec: { target, dir, dist } for orbit start/end. */
    async framing(camera) {
      return page.evaluate(framingScript, camera);
    },
    /** Seek + render + export a single JPEG frame. */
    async capture(scenarioTime, position, target, quality) {
      const dataUrl = await page.evaluate(
        ({ t, pos, tgt, q }) => {
          const sim = window.__ORTHO_SIM__;
          const sm = sim.sceneManager;
          sim.scenarioEngine.seekTime(t, false);
          sm.camAnim = null;
          sm.camera.position.set(pos[0], pos[1], pos[2]);
          sm.controls.target.set(tgt[0], tgt[1], tgt[2]);
          sm.camera.lookAt(sm.controls.target);
          sm.camera.updateMatrixWorld(true);
          sm.renderer.render(sm.scene, sm.camera);
          return sm.renderer.domElement.toDataURL('image/jpeg', q);
        },
        { t: scenarioTime, pos: position, tgt: target, q: quality }
      );
      const comma = dataUrl.indexOf(',');
      return Buffer.from(dataUrl.slice(comma + 1), 'base64');
    },
    async close() {
      await context.close();
      await browser.close();
    }
  };
}

/**
 * Injected into the page. Fits the requested anatomy inside the 9:16 frame:
 *  - `focus`     : FDI ids to frame (null = whole model)
 *  - `margin`    : how much of the frame width the anatomy may occupy (0.3–1)
 *  - `centerY`   : where the anatomy centre sits vertically (0 = top, 1 = bottom)
 *  - `orbit`     : [from, to] yaw in degrees around the current camera direction
 *  - `zoom`      : [from, to] multiplier on the fitted distance (1 = exact fit)
 *
 * Returns two framings (orbit/zoom start and end) that the renderer interpolates between.
 */
function framingScript(camera) {
  const { focus, margin, centerY, orbit } = camera;
  const sm = window.__ORTHO_SIM__.sceneManager;
  const V3 = sm.camera.position.constructor;

  const visible = (obj) => {
    let node = obj;
    while (node) {
      if (node.visible === false) return false;
      node = node.parent;
    }
    return true;
  };

  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const grow = (points) => {
    const v = new V3();
    for (const p of points) {
      v.copy(p);
      min[0] = Math.min(min[0], v.x);
      min[1] = Math.min(min[1], v.y);
      min[2] = Math.min(min[2], v.z);
      max[0] = Math.max(max[0], v.x);
      max[1] = Math.max(max[1], v.y);
      max[2] = Math.max(max[2], v.z);
    }
  };

  const addMesh = (mesh) => {
    if (!mesh || !mesh.isMesh || !visible(mesh)) return;
    const geo = mesh.geometry;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const pts = [];
    for (const x of [bb.min.x, bb.max.x])
      for (const y of [bb.min.y, bb.max.y])
        for (const z of [bb.min.z, bb.max.z]) pts.push(new V3(x, y, z).applyMatrix4(mesh.matrixWorld));
    grow(pts);
  };

  sm.dentalModel.root.updateWorldMatrix(true, true);
  if (focus) {
    for (const fdi of focus) {
      const entry = sm.dentalModel.teeth.get(fdi);
      if (!entry) throw new Error(`focus tooth ${fdi} does not exist in the model`);
      addMesh(entry.crownMesh);
      addMesh(entry.rootMesh);
      if (entry.bracketGroup) entry.bracketGroup.traverse(addMesh);
    }
  } else {
    sm.dentalModel.root.traverse((o) => o.isMesh && addMesh(o));
  }
  if (!Number.isFinite(min[0])) throw new Error('framing: no visible meshes found for the requested focus');

  const center = new V3((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
  const corners = [];
  for (const x of [min[0], max[0]])
    for (const y of [min[1], max[1]])
      for (const z of [min[2], max[2]]) corners.push(new V3(x, y, z));

  const baseDir = sm.camera.position.clone().sub(sm.controls.target).normalize();
  const rotY = (v, deg) => {
    const r = (deg * Math.PI) / 180;
    const c = Math.cos(r);
    const s = Math.sin(r);
    return new V3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
  };

  const cam = sm.camera;
  const projectExtents = (target, dir, dist) => {
    cam.position.copy(target).addScaledVector(dir, dist);
    cam.lookAt(target);
    cam.updateMatrixWorld(true);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const c of corners) {
      const p = c.clone().project(cam);
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
      y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
    }
    return { hx: (x1 - x0) / 2, hy: (y1 - y0) / 2, cx: (x1 + x0) / 2, cy: (y1 + y0) / 2 };
  };

  const fitOne = (deg) => {
    const dir = rotY(baseDir, deg).normalize();
    const target = center.clone();
    let dist = 140;
    for (let i = 0; i < 30; i++) {
      const m = projectExtents(target, dir, dist);
      const need = Math.max(m.hx / margin, m.hy / (margin * 0.98));
      if (Math.abs(need - 1) < 0.002) break;
      dist *= need;
    }
    // Vertical composition: park the anatomy centre at `centerY` of the frame.
    const wantY = 1 - 2 * centerY;
    for (let i = 0; i < 6; i++) {
      cam.position.copy(target).addScaledVector(dir, dist);
      cam.lookAt(target);
      cam.updateMatrixWorld(true);
      const p = center.clone().project(cam);
      const err = wantY - p.y;
      if (Math.abs(err) < 0.0015) break;
      const up = new V3(0, 1, 0).applyQuaternion(cam.quaternion);
      const worldPerNdc = dist * Math.tan(((cam.fov * Math.PI) / 180) / 2);
      target.addScaledVector(up, -err * worldPerNdc);
    }
    const final = projectExtents(target, dir, dist);
    return {
      target: target.toArray(),
      dir: dir.toArray(),
      dist,
      debug: { hx: final.hx, hy: final.hy, cy: final.cy, aspect: cam.aspect, fov: cam.fov }
    };
  };

  return { from: fitOne(orbit[0]), to: fitOne(orbit[1]) };
}
