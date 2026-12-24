// 使い方: npm install && node check.mjs [画像の出力先]
// GLB を glTF Validator にかけ、ビューワーを Chromium で開いて、読み込み・各視点の撮影・マウス／タッチ操作を確かめる
import { createRequire } from 'node:module';
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
const require = createRequire(import.meta.url);
let pw; try { pw = createRequire('/opt/node22/lib/node_modules/x.js')('playwright'); } catch { pw = require('playwright'); } // 同梱の Chromium に合う版を優先
const validator = require('gltf-validator');
const root = path.resolve(import.meta.dirname, '..'), out = process.argv[2] || path.join(root, '.shots');
fs.mkdirSync(out, { recursive: true });

const rep = await validator.validateBytes(new Uint8Array(fs.readFileSync(path.join(root, 'scene.glb'))), { maxIssues: 20 });
console.log('validator errors', rep.issues.numErrors, 'warnings', rep.issues.numWarnings, 'infos', rep.issues.numInfos);
const seen = {}; for (const m of rep.issues.messages) seen[m.severity + ' ' + m.code] = m.message; console.log(seen);

const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream', 'content-length': fs.statSync(f).size }); fs.createReadStream(f).pipe(r);
}).listen(0);
const url = `http://127.0.0.1:${srv.address().port}/index.html?shot`;
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open(opts) {
  const ctx = await browser.newContext(opts), page = await ctx.newPage(), errors = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  // CDN の three.js は、同じ版の手元の node_modules で代用する
  await page.route('https://cdn.jsdelivr.net/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(import.meta.dirname, 'node_modules/three', r.request().url().split('three@0.188.0/')[1])) }));
  await page.goto(url); await page.waitForFunction(() => window.__view?.ready(), null, { timeout: 180000 });
  return { ctx, page, errors };
}
const cam = page => page.evaluate(() => ({ p: window.__view.camera.position.toArray().map(v => +v.toFixed(3)), t: window.__view.controls.target.toArray().map(v => +v.toFixed(3)) }));
const wait = page => page.waitForTimeout(1500);

const a = await open({ viewport: { width: 1200, height: 800 } });
for (const k of ['full', 'pair', 'face', 'princess', 'candy', 'crystal', 'dragon']) {
  await a.page.evaluate(k => window.__view.preset(k), k); await wait(a.page); await a.page.screenshot({ path: `${out}/${k}.png`, timeout: 120000 });
}
console.log('info', await a.page.evaluate(() => { const i = window.__view.renderer.info; return { calls: i.render.calls, triangles: i.render.triangles }; }));
await a.page.evaluate(() => window.__view.preset('full'));
const m = a.page.mouse; let c0 = await cam(a.page);
const drag = async (btn, dx) => { await m.move(600, 300); await m.down({ button: btn }); await m.move(600 + dx, 340, { steps: 5 }); await m.up({ button: btn }); await wait(a.page); };
await drag('left', 200); let c1 = await cam(a.page); console.log('mouse rotate', c0.p, '->', c1.p);
await a.page.screenshot({ path: `${out}/rotated.png`, timeout: 120000 });
await m.wheel(0, -400); await wait(a.page); let c2 = await cam(a.page); console.log('wheel zoom', c1.p, '->', c2.p);
await drag('right', 150); let c3 = await cam(a.page); console.log('right-drag pan target', c2.t, '->', c3.t);
console.log('desktop errors', a.errors); await a.ctx.close();

const b = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await b.page.screenshot({ path: `${out}/phone.png`, timeout: 120000 });
const cdp = await b.ctx.newCDPSession(b.page);
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
const gesture = async (from, to) => { await touch('touchStart', from); for (let i = 1; i <= 6; i++) await touch('touchMove', from.map((p, j) => [p[0] + (to[j][0] - p[0]) * i / 6, p[1] + (to[j][1] - p[1]) * i / 6])); await touch('touchEnd', []); await wait(b.page); };
c0 = await cam(b.page); await gesture([[150, 400]], [[280, 420]]); c1 = await cam(b.page); console.log('touch rotate', c0.p, '->', c1.p);
await gesture([[150, 400], [240, 400]], [[80, 400], [310, 400]]); c2 = await cam(b.page); console.log('pinch zoom', c1.p, '->', c2.p);
await gesture([[150, 400], [240, 400]], [[150, 520], [240, 520]]); c3 = await cam(b.page); console.log('two-finger pan target', c2.t, '->', c3.t);
console.log('phone errors', b.errors); await b.ctx.close();
await browser.close(); srv.close();
