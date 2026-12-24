// ビューワーを headless Chromium で開いて、各視点を撮り、エラーと操作を確かめる。
// 使い方: node check.mjs [出力先]   (CDN の three.js は node_modules の同じ版で応答する)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || path.join(root, 'compare');
fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.glb': 'model/gltf-binary', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'content-length': fs.statSync(f).size });
  fs.createReadStream(f).pipe(r);
});
await new Promise((ok) => srv.listen(0, ok));
const url = `http://localhost:${srv.address().port}/`;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
async function open(opts, query) {
  const page = await (await browser.newContext(opts)).newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  page.on('requestfailed', (q) => errors.push('requestfailed ' + q.url()));
  await page.route('https://cdn.jsdelivr.net/npm/three@*/**', (r) => {
    const sub = r.request().url().replace(/.*three@[^/]+\//, '');
    r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(root, 'tools/node_modules/three', sub)) });
  });
  await page.goto(url + query);
  await page.waitForFunction(() => window.__ready, null, { timeout: 180000 });
  await page.waitForTimeout(1500);
  return page;
}
const info = (p) => p.evaluate(() => window.__info());
const only = (process.env.VIEWS || 'hall,portrait,face,touch,bloom,story').split(',');
const size = { hall: [1280, 720], portrait: [720, 900], face: [800, 800], touch: [1200, 800], bloom: [1200, 800], story: [720, 900] };
for (const v of only) {
  const [w, h] = size[v];
  const p = await open({ viewport: { width: w, height: h } }, `?shot&view=${v}`);
  await p.screenshot({ path: `${out}/${v}.jpg`, quality: 88, type: 'jpeg' });
  console.log(v, JSON.stringify(await info(p)));
  await p.context().close();
}
if (!process.env.VIEWS) {
  // マウス: 回転・拡大縮小・移動
  const p = await open({ viewport: { width: 1000, height: 700 } }, '?shot');
  const step = async (name, f) => {
    const a = await info(p); await f(); await p.waitForTimeout(2500); const b = await info(p);
    const d = (x, y) => Math.hypot(...x.map((v, i) => v - y[i])).toFixed(3);
    console.log(name, 'camera', d(a.pos, b.pos), 'target', d(a.target, b.target));
  };
  const drag = async (btn) => { await p.mouse.move(500, 300); await p.mouse.down({ button: btn }); await p.mouse.move(700, 340, { steps: 8 }); await p.mouse.up({ button: btn }); };
  await step('回転', () => drag('left'));
  await p.screenshot({ path: `${out}/rotated.jpg`, quality: 85, type: 'jpeg' });
  await step('拡大', () => p.mouse.wheel(0, -600));
  await step('移動', () => drag('right'));
  await p.context().close();
  // タッチ(スマホ相当)
  const m = await open({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }, '?shot');
  await m.screenshot({ path: `${out}/mobile.jpg`, quality: 85, type: 'jpeg' });
  const cdp = await m.context().newCDPSession(m);
  const touch = async (name, frames) => {
    const a = await info(m);
    for (let i = 0; i < frames.length; i++) await cdp.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: frames[i].map(([x, y], id) => ({ x, y, id })) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await m.waitForTimeout(2500);
    const b = await info(m);
    const d = (x, y) => Math.hypot(...x.map((v, i) => v - y[i])).toFixed(3);
    console.log(name, 'camera', d(a.pos, b.pos), 'target', d(a.target, b.target));
  };
  const seq = (f) => [...Array(9)].map((_, i) => f(i));
  await touch('1本指回転', seq((i) => [[120 + i * 15, 300]]));
  await touch('ピンチ', seq((i) => [[170 - i * 10, 350], [220 + i * 10, 350]]));
  await touch('2本指移動', seq((i) => [[150 + i * 10, 300], [250 + i * 10, 300]]));
}
console.log('errors', errors.length, errors.slice(0, 8));
await browser.close();
srv.close();
