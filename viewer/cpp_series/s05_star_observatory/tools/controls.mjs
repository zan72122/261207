// マウスとタッチの操作確認（回転・拡大縮小・移動）。node controls.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const here = path.dirname(new URL(import.meta.url).pathname), root = path.resolve(here, '..');
const three = path.join(process.env.NODE_MODULES || path.join(here, 'node_modules'), 'three');
const types = { '.html': 'text/html', '.glb': 'model/gltf-binary', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html'));
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] }); fs.createReadStream(f).pipe(r); });
await new Promise(ok => srv.listen(0, ok));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let ng = 0;
for (const touch of [false, true]) {
  const ctx = await browser.newContext(touch ? { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } : { viewport: { width: 640, height: 400 } });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: path.join(three, r.request().url().split('three@0.170.0/')[1]), contentType: 'text/javascript' }));
  await page.goto(`http://localhost:${srv.address().port}/index.html`);
  await page.waitForFunction('window.__ready || window.__error', null, { timeout: 300000 });
  const state = async () => { await page.waitForTimeout(6000); return page.evaluate(() => { const c = window.__camera, o = window.__controls; return { az: o.getAzimuthalAngle(), d: c.position.distanceTo(o.target), t: o.target.toArray() }; }); };
  const moved = (a, b) => Math.hypot(...a.t.map((v, i) => v - b.t[i]));
  const check = (name, ok) => { console.log(touch ? 'タッチ' : 'マウス', name, ok ? 'OK' : 'NG'); if (!ok) ng++; };
  const cdp = touch ? await ctx.newCDPSession(page) : null;
  const fingers = async (from, to) => { const p = k => from.map((f, i) => ({ x: f[0] + (to[i][0] - f[0]) * k, y: f[1] + (to[i][1] - f[1]) * k, id: i }));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: p(0) });
    for (let k = 1; k <= 8; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: p(k / 8) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const drag = async button => { await page.mouse.move(320, 200); await page.mouse.down({ button }); await page.mouse.move(420, 230, { steps: 8 }); await page.mouse.up({ button }); };
  let a = await state();
  touch ? await fingers([[150, 400]], [[260, 400]]) : await drag('left');
  let b = await state(); check('回転', Math.abs(b.az - a.az) > .05);
  if (touch) await fingers([[150, 400], [240, 400]], [[80, 400], [310, 400]]); else { await page.mouse.move(320, 200); await page.mouse.wheel(0, -400); }
  let c = await state(); check('拡大縮小', c.d < b.d * .97);
  touch ? await fingers([[150, 350], [240, 350]], [[150, 460], [240, 460]]) : await drag('right');
  let d = await state(); check('移動', moved(c, d) > .02);
  check('エラーなし', errors.length === 0); if (errors.length) console.log(errors.slice(0, 3));
  await ctx.close();
}
await browser.close(); srv.close(); process.exit(ng ? 1 : 0);
