// 使い方: node shot.mjs <出力フォルダ> [three の npm パッケージの場所]
// ビューワーを headless Chromium で開き、各視点の撮影と、マウス・タッチ操作、コンソールエラーを確認する。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || 'shots'; fs.mkdirSync(out, { recursive: true });
const threeDir = process.argv[3];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'content-length': d.length }); r.end(d); });
}).listen(0);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
async function open(opts) {
  const ctx = await browser.newContext(opts); const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text().slice(0, 600)); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  if (threeDir) await page.route('https://cdn.jsdelivr.net/npm/three@0.188.0/**', (route) => {
    const rel = route.request().url().split('three@0.188.0/')[1];
    route.fulfill({ body: fs.readFileSync(path.join(threeDir, rel)), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/?shot=1`);
  await page.waitForFunction(() => window.__view?.ready(), null, { timeout: 300000 });
  return { ctx, page };
}
const settle = (page) => page.evaluate(() => new Promise((r) => { window.__view.render(); requestAnimationFrame(() => requestAnimationFrame(r)); }));
const state = (page) => page.evaluate(() => { const v = window.__view; return { p: v.camera.position.toArray().map((x) => +x.toFixed(3)), t: v.controls.target.toArray().map((x) => +x.toFixed(3)) }; });
const sizes = { full: [1280, 720], princess: [900, 900], portrait: [800, 1000], scales: [960, 640], foam: [960, 640], fluke: [800, 800] };
const only = process.env.ONLY?.split(',');
for (const [k, [w, h]] of Object.entries(sizes)) {
  if (only && !only.includes(k)) continue;
  const { ctx, page } = await open({ viewport: { width: w, height: h } });
  await page.evaluate((k) => window.__view.preset(k), k); await settle(page);
  await page.screenshot({ path: path.join(out, k + '.png'), timeout: 180000 }); console.log('shot', k);
  await ctx.close();
}
if (!only) {
  // 回り込み
  const { ctx, page } = await open({ viewport: { width: 960, height: 600 } });
  for (const [name, pos] of [['orbit_right', [2.6, .9, 2.0]], ['orbit_back', [.6, 1.1, -2.6]], ['orbit_left', [-2.8, 1.0, .6]]]) {
    await page.evaluate((pos) => { const v = window.__view; v.controls.target.set(0, .4, 0); v.camera.position.set(...pos); v.controls.update(); }, pos);
    await settle(page); await page.screenshot({ path: path.join(out, name + '.png'), timeout: 180000 });
  }
  // マウス: 回転・拡大・移動
  await page.evaluate(() => window.__view.preset('full')); await settle(page);
  const wait = () => page.waitForTimeout(4000);
  let a = await state(page);
  await page.mouse.move(400, 250); await page.mouse.down(); await page.mouse.move(560, 270, { steps: 4 }); await page.mouse.up(); await wait();
  let b = await state(page); console.log('mouse rotate', JSON.stringify(a.p) !== JSON.stringify(b.p));
  await page.mouse.wheel(0, -300); await wait();
  let c = await state(page); const d = (s) => Math.hypot(...s.p.map((x, i) => x - s.t[i])); console.log('mouse zoom', d(c) < d(b) - .01);
  await page.mouse.move(400, 250); await page.mouse.down({ button: 'right' }); await page.mouse.move(480, 300, { steps: 4 }); await page.mouse.up({ button: 'right' }); await wait();
  let e = await state(page); console.log('mouse pan', JSON.stringify(c.t) !== JSON.stringify(e.t));
  await ctx.close();
  // タッチ: 1本指回転・ピンチ・2本指移動
  const t = await open({ viewport: { width: 390, height: 720 }, hasTouch: true, isMobile: true });
  await settle(t.page); await t.page.screenshot({ path: path.join(out, 'phone.png'), timeout: 180000 });
  const cdp = await t.ctx.newCDPSession(t.page);
  const touch = async (from, to) => {
    const pts = (k) => from.map((f, i) => ({ x: f[0] + (to[i][0] - f[0]) * k, y: f[1] + (to[i][1] - f[1]) * k, id: i }));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(0) });
    for (let k = 1; k <= 4; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(k / 4) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await t.page.waitForTimeout(4000);
  };
  a = await state(t.page); await touch([[150, 300]], [[260, 320]]); b = await state(t.page); console.log('touch rotate', JSON.stringify(a.p) !== JSON.stringify(b.p));
  await touch([[160, 340], [230, 380]], [[90, 280], [300, 440]]); c = await state(t.page); console.log('touch pinch', d(c) < d(b) - .01);
  await touch([[160, 340], [230, 380]], [[220, 400], [290, 440]]); e = await state(t.page); console.log('touch pan', JSON.stringify(c.t) !== JSON.stringify(e.t));
  await t.ctx.close();
}
console.log('errors/warnings', errors.length); for (const x of errors.slice(0, 20)) console.log(x);
await browser.close(); server.close();
