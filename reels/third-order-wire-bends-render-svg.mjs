import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';
process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve('video-tools/browsers');
const { chromium }=await import('../video-tools/node_modules/playwright/index.mjs');
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({viewport:{width:1200,height:900},deviceScaleFactor:2});
 await page.goto(pathToFileURL(resolve('reels/third-order-wire-bends-tweed.svg')).href);
 await page.locator('svg').waitFor();
 mkdirSync('recordings/third-order-wire-bends/diagrams',{recursive:true});
 await page.screenshot({path:'recordings/third-order-wire-bends/diagrams/supplied-tweed.png'});
} finally {await browser.close();}
