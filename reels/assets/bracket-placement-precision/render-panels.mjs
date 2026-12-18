#!/usr/bin/env node
/**
 * Render the two user-supplied SVGs as transparent teaching-panel PNGs.
 * The panel cards match the 1080×1920 reel language: dark navy card, light title,
 * the gauge on a light plate (its labels are dark), the tray art directly on the card.
 *
 *   node reels/assets/bracket-placement-precision/render-panels.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve(root, 'video-tools/browsers');
const { chromium } = await import('../../../video-tools/node_modules/playwright/index.mjs');

const FONT = "-apple-system, 'Helvetica Neue', 'Segoe UI', Roboto, Arial, sans-serif";
const CARD = `
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: transparent; }
  .card {
    width: 100%; height: 100%;
    display: flex; flex-direction: column; align-items: center;
    border-radius: 28px;
    background: linear-gradient(150deg, rgba(17, 35, 57, 0.97) 0%, rgba(7, 17, 31, 0.95) 100%);
    border: 2px solid rgba(148, 163, 184, 0.42);
    font-family: ${FONT};
    overflow: hidden;
  }
  .title {
    font-weight: 800; color: #f1f5f9; line-height: 1.1;
    letter-spacing: 1.6px; text-align: center;
  }
  .sub {
    font-weight: 600; color: #94a3b8; letter-spacing: 1.1px; text-align: center;
  }
  .plate {
    display: flex; align-items: center; justify-content: center;
    background: #f8fafc; border-radius: 24px;
    box-shadow: inset 0 0 0 1px rgba(100, 116, 139, 0.4), 0 12px 26px rgba(0, 0, 0, 0.35);
  }
  .plate svg, .art svg { display: block; width: 100%; height: auto; }
`;

const gaugeSvg = readFileSync(resolve(here, 'positioning-gauge.svg'), 'utf8');
const traySvg = readFileSync(resolve(here, 'indirect-bonding-tray.svg'), 'utf8');

const panels = [
  {
    file: 'positioning-gauge.png',
    width: 500,
    height: 492,
    html: `<!doctype html><html><head><meta charset="utf-8"><style>${CARD}
      .card { padding: 18px 24px 20px; }
      .title { font-size: 26px; }
      .sub { font-size: 15px; margin-top: 6px; }
      .plate { margin-top: 12px; width: 380px; height: 380px; flex: 0 0 auto; }
      .plate svg { width: 368px; height: 368px; }
    </style></head><body><div class="card">
      <div class="title">BRACKET POSITIONING GAUGE</div>
      <div class="sub">3.5 &middot; 4.0 &middot; 4.5 &middot; 5.0 mm</div>
      <div class="plate">${gaugeSvg}</div>
    </div></body></html>`
  },
  {
    file: 'indirect-bonding-tray.png',
    width: 460,
    height: 414,
    html: `<!doctype html><html><head><meta charset="utf-8"><style>${CARD}
      .card { padding: 18px 30px 18px; }
      .title { font-size: 24px; }
      .sub { font-size: 14px; margin-top: 6px; }
      .art { margin-top: 8px; width: 400px; flex: 0 0 auto; }
    </style></head><body><div class="card">
      <div class="title">INDIRECT BONDING TRAY</div>
      <div class="sub">DIGITAL PLAN &middot; TRANSFER TRAY</div>
      <div class="art">${traySvg}</div>
    </div></body></html>`
  }
];

const browser = await chromium.launch({ args: ['--hide-scrollbars', '--force-color-profile=srgb'] });
try {
  for (const panel of panels) {
    const page = await browser.newPage({
      viewport: { width: panel.width, height: panel.height },
      deviceScaleFactor: 1
    });
    await page.setContent(panel.html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ omitBackground: true, type: 'png' });
    const out = resolve(here, panel.file);
    writeFileSync(out, png);
    console.log(`wrote ${out} (${panel.width}×${panel.height})`);
    await page.close();
  }
} finally {
  await browser.close();
}
