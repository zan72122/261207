// headless check: load index.html, take each preset, exercise mouse/touch, report console errors.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const T = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(T, '..'), OUT = process.argv[2] || path.join(ROOT, 'work', 'shots');
const which = (process.argv[3] || 'full,princess,portrait,eyes,crystal,floor').split(',');
fs.mkdirSync(OUT, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream', 'content-length': d.length }); r.end(d); }); });
await new Promise(res => srv.listen(0, res));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
async function open(opts) {
  const ctx = await b.newContext(opts); const p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  // CDN の代わりに同じ版の npm パッケージを読ませる
  await p.route('https://cdn.jsdelivr.net/npm/three@0.188.0/**', r => r.fulfill({ path: path.join(T, 'node_modules/three', r.request().url().split('three@0.188.0/')[1]), contentType: 'text/javascript' }));
  await p.goto(`http://localhost:${srv.address().port}/index.html?shot=1`);
  await p.waitForFunction(() => window.__view?.ready(), null, { timeout: 300000 }); return p;
}
const p = await open({ viewport: { width: 1280, height: 800 } });
for (const k of which) { await p.evaluate(k => { window.__view.preset(k); window.__view.render(); }, k); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(OUT, k + '.png'), timeout: 200000 }); console.log('shot', k); }
const state = () => p.evaluate(() => [window.__view.camera.position.toArray(), window.__view.controls.target.toArray()].map(a => a.map(v => +v.toFixed(3))));
const step = async (name, fn) => { await p.evaluate(() => window.__view.preset('princess')); const a = await state(); await fn(); await p.waitForTimeout(3000); const z = await state(); console.log(name, JSON.stringify(a) === JSON.stringify(z) ? 'NO CHANGE' : 'ok', JSON.stringify(z)); };
const drag = async (btn) => { await p.mouse.move(640, 300); await p.mouse.down({ button: btn }); await p.mouse.move(800, 360, { steps: 5 }); await p.mouse.up({ button: btn }); };
await step('mouse rotate', () => drag('left'));
await step('mouse zoom', async () => { await p.mouse.move(640, 300); await p.mouse.wheel(0, -400); });
await step('mouse pan', () => drag('right'));
const m = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
await m.screenshot({ path: path.join(OUT, 'mobile.png'), timeout: 200000 });
const cdp = await m.context().newCDPSession(m);
const touch = async (name, frames) => { await m.evaluate(() => window.__view.preset('princess')); const g = () => m.evaluate(() => JSON.stringify([window.__view.camera.position.toArray(), window.__view.controls.target.toArray()].map(a => a.map(v => +v.toFixed(3))))); const a = await g();
  const pts = f => f.map(([x, y], i) => ({ x, y, id: i }));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(frames[0]) });
  for (const f of frames.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(f) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await m.waitForTimeout(3000); const z = await g(); console.log(name, a === z ? 'NO CHANGE' : 'ok', z); };
await touch('touch rotate', [[[200, 400]], [[240, 420]], [[290, 440]]]);
await touch('touch pinch', [[[170, 400], [220, 400]], [[130, 400], [260, 400]], [[80, 400], [310, 400]]]);
await touch('touch pan', [[[150, 350], [230, 350]], [[150, 420], [230, 420]], [[150, 500], [230, 500]]]);
console.log('console errors/warnings:', errors.length); for (const e of errors.slice(0, 20)) console.log(' ', e);
await b.close(); srv.close();
