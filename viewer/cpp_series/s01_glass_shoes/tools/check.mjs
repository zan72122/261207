// ビューワーの確認: node check.mjs <出力画像の置き場> [視点,...]  (環境変数 THREE_DIR: three@0.170.0 の npm パッケージの場所。
// CDN に出られない環境では同じ版の npm パッケージを代わりに読ませる。PLAYWRIGHT: playwright モジュールの場所)
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const root = path.resolve(import.meta.dirname, '..'), shots = process.argv[2] || '.', views = (process.argv[3] || 'full,face').split(',');
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': { '.html': 'text/html', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary' }[path.extname(f)] || 'application/octet-stream', 'content-length': fs.statSync(f).size }); fs.createReadStream(f).pipe(r); }).listen(0);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
async function open(opts, query) {
  const page = await browser.newPage(opts);
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text().slice(0, 300)); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  if (process.env.THREE_DIR) await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(process.env.THREE_DIR, r.request().url().split('three@0.170.0/')[1])) }));
  const t = Date.now();
  await page.goto(`http://localhost:${srv.address().port}/index.html?shot&${query}`);
  await page.waitForFunction(() => window.__ready, null, { timeout: 600000 });
  console.log('loaded in', ((Date.now() - t) / 1000).toFixed(1), 's');
  return page;
}
const page = await open({ viewport: { width: 1280, height: 800 } }, 'dpr=1');
console.log('triangles', await page.evaluate(() => __viewer.triangles()));
for (const v of views) { await page.evaluate(v => { window.__ready = false; __viewer.setView(v); }, v); await page.waitForFunction(() => window.__ready, null, { timeout: 600000 }); await page.waitForTimeout(500); await page.screenshot({ path: `${shots}/${v}.png`, timeout: 600000 }); console.log('shot', v); }
// 操作の確認（マウス: 回転・拡大縮小・移動）
const state = () => page.evaluate(() => ({ p: __viewer.camera.position.toArray(), t: __viewer.controls.target.toArray(), d: __viewer.camera.position.distanceTo(__viewer.controls.target) }));
await page.evaluate(() => __viewer.setView('full'));
const moved = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
let a = await state(); await page.mouse.move(640, 400); await page.mouse.down(); await page.mouse.move(820, 440, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(3000); let b = await state();
console.log('mouse rotate: camera moved', moved(a.p, b.p).toFixed(3));
a = b; await page.mouse.wheel(0, -600); await page.waitForTimeout(3000); b = await state(); console.log('wheel zoom: distance', a.d.toFixed(3), '->', b.d.toFixed(3));
a = b; await page.mouse.down({ button: 'right' }); await page.mouse.move(700, 480, { steps: 5 }); await page.mouse.up({ button: 'right' }); await page.waitForTimeout(3000); b = await state(); console.log('right drag pan: target moved', moved(a.t, b.t).toFixed(3));
await page.close();
// タッチ: 1本指回転・2本指ピンチと移動
const m = await open({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }, 'dpr=1');
await m.screenshot({ path: `${shots}/mobile.png`, timeout: 600000 });
const cdp = await m.context().newCDPSession(m);
const st = () => m.evaluate(() => ({ p: __viewer.camera.position.toArray(), t: __viewer.controls.target.toArray(), d: __viewer.camera.position.distanceTo(__viewer.controls.target) }));
async function touch(from, to) { const pts = k => from.map((f, i) => ({ x: f[0] + (to[i][0] - f[0]) * k, y: f[1] + (to[i][1] - f[1]) * k, id: i }));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(0) }); for (let k = 1; k <= 5; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(k / 5) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await m.waitForTimeout(3000); }
a = await st(); await touch([[150, 400]], [[260, 420]]); b = await st(); console.log('touch rotate: camera moved', moved(a.p, b.p).toFixed(3));
a = b; await touch([[150, 400], [240, 400]], [[80, 400], [310, 400]]); b = await st(); console.log('touch pinch: distance', a.d.toFixed(3), '->', b.d.toFixed(3));
a = b; await touch([[150, 400], [240, 400]], [[150, 500], [240, 500]]); b = await st(); console.log('touch two-finger pan: target moved', moved(a.t, b.t).toFixed(3));
console.log('errors/warnings:', errors.length); errors.slice(0, 20).forEach(e => console.log('  ' + e));
await browser.close(); srv.close();
