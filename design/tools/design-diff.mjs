#!/usr/bin/env node
// Compare a running screen with its design board, pixel by pixel.
//
// Usage:
//   node design/tools/design-diff.mjs <Board> <url> [--part main] [--width 1440] [--state "<selector>"] [--max 1.5]
//
// --part main (default for boards that have a <main>): compares only the page content inside <main>,
//   so the app's own shell (top bar, icon sidebar) is ignored. The design page is resized so its <main>
//   is exactly as wide as the app's <main>, then both are captured and compared.
// --part page: compares the whole page against design/screens/<Board>.png (phone screens, public pages).
// --state: a selector clicked in the app first (to open a drawer, popover or tab), so it matches the board.
//
// Needs dev deps: playwright, pixelmatch, pngjs. Run the app on the design seed (pnpm db:seed:design) first.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const [board, url, ...rest] = process.argv.slice(2);
if (!board || !url) { console.error('Usage: design-diff.mjs <Board> <url> [--part main|page] [--width 1440] [--state "<selector>"] [--max 1.5]'); process.exit(2); }
const opt = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
const max = Number(opt('--max', '1.5'));
const state = opt('--state', null);
const htmlPath = path.resolve('design/html', `${board}.html`);
if (!fs.existsSync(htmlPath)) { console.error(`No design page at ${htmlPath}. Check the name in design/INDEX.md.`); process.exit(2); }
const refPng = PNG.sync.read(fs.readFileSync(path.resolve('design/screens', `${board}.png`)));
const hasMain = fs.readFileSync(htmlPath, 'utf8').includes('<main');
const part = opt('--part', hasMain ? 'main' : 'page');
const width = Number(opt('--width', String(refPng.width)));
const outDir = path.resolve('design-diff', board);
fs.mkdirSync(outDir, { recursive: true });

const calm = '*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}';
const browser = await chromium.launch();
const open = async (u, w) => {
  const p = await browser.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: 1 });
  await p.goto(u, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: calm });
  return p;
};

let refBuf, appBuf;
const app = await open(url, width);
if (state) { await app.click(state); await app.waitForTimeout(400); }
if (part === 'main') {
  const appMain = app.locator('main').first();
  const wa = (await appMain.boundingBox())?.width;
  if (!wa) { console.error('No <main> element in the app page. Wrap the screen content in <main>.'); process.exit(2); }
  // Give the design page's <main> exactly the app's <main> width; its own sidebar stays beside it.
  const design = await open(pathToFileURL(htmlPath).href, width); // same viewport, so vw-based sizes match
  await design.addStyleTag({ content: `main{flex:0 0 ${wa}px!important;width:${wa}px!important;max-width:${wa}px!important;min-width:${wa}px!important}body>div,#root>div{flex-wrap:nowrap!important}` });
  await design.waitForTimeout(100);
  refBuf = await design.locator('main').first().screenshot();
  appBuf = await appMain.screenshot();
} else {
  refBuf = fs.readFileSync(path.resolve('design/screens', `${board}.png`));
  appBuf = await app.screenshot({ fullPage: true });
}
await browser.close();
fs.writeFileSync(path.join(outDir, 'design.png'), refBuf);
fs.writeFileSync(path.join(outDir, 'app.png'), appBuf);

const ref = PNG.sync.read(refBuf), got = PNG.sync.read(appBuf);
const W = Math.max(ref.width, got.width), H = Math.max(ref.height, got.height);
const pad = (img) => { const o = new PNG({ width: W, height: H }); o.data.fill(255); PNG.bitblt(img, o, 0, 0, img.width, img.height, 0, 0); return o; };
const a = pad(ref), b = pad(got), diff = new PNG({ width: W, height: H });
const bad = pixelmatch(a.data, b.data, diff.data, W, H, { threshold: 0.1, includeAA: false });
fs.writeFileSync(path.join(outDir, 'diff.png'), PNG.sync.write(diff));
const side = new PNG({ width: W * 3 + 32, height: H }); side.data.fill(255);
PNG.bitblt(a, side, 0, 0, W, H, 0, 0); PNG.bitblt(b, side, 0, 0, W, H, W + 16, 0); PNG.bitblt(diff, side, 0, 0, W, H, W * 2 + 32, 0);
fs.writeFileSync(path.join(outDir, 'side-by-side.png'), PNG.sync.write(side));

const pct = (bad / (W * H)) * 100, dh = got.height - ref.height;
const pass = pct <= max && Math.abs(dh) <= 8;
console.log(JSON.stringify({ board, url, part, design: `${ref.width}x${ref.height}`, app: `${got.width}x${got.height}`, mismatchPercent: +pct.toFixed(2), heightDiff: dh, max, pass, out: path.relative(process.cwd(), outDir) + '/side-by-side.png' }, null, 2));
if (Math.abs(dh) > 8) console.log(`Height differs by ${dh}px: something is missing, extra, or spaced wrong.`);
process.exit(pass ? 0 : 1);
