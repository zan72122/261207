// 撮影と動作確認。使い方: node shot.mjs <出力先> [視点,視点…] [--ops]
// CDN の代わりに、同じ版の three を NODE_MODULES(環境変数)から読ませる。
import { createRequire } from 'module';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(path.join(process.env.NODE_PATH || '', 'playwright')); }
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.resolve(process.argv[2] || 'shots');
const views = (process.argv[3] || 'full,princess,portrait,eyes,hand,basket,cloche,drift').split(',');
const NM = process.env.NODE_MODULES || path.join(root, 'tools/node_modules');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.png': 'image/png' };
const srv = http.createServer((q, s) => { const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); }).listen(0);
fs.mkdirSync(out, { recursive: true });
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
async function open(opt, q) {
  const ctx = await browser.newContext(opt); const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text().slice(0, 300)); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(NM, 'three', r.request().url().split('three@0.188.0/')[1])) }));
  await page.route('**/favicon.ico', r => r.fulfill({ status: 204 }));
  await page.goto(`http://localhost:${srv.address().port}/index.html?shot=1${q}`);
  await page.waitForFunction(() => window.__view && window.__view.ready(), null, { timeout: 180000 });
  return page;
}
const page = await open({ viewport: { width: 1280, height: 800 } }, '');
const snap = async (p, f) => { await p.evaluate(() => window.__view.render()); await p.waitForTimeout(300); await p.screenshot({ path: path.join(out, f), type: 'jpeg', quality: 90, timeout: 180000 }); };
for (const v of views) { await page.evaluate(k => window.__view.preset(k), v); await snap(page, v + '.jpg'); console.log('shot', v); }
console.log('render info', JSON.stringify(await page.evaluate(() => { const v = window.__view; v.preset('full'); v.render(); return v.renderer.info.render; })));
if (process.argv.includes('--ops')) {
  const state = (p) => p.evaluate(() => { const v = window.__view; return { pos: v.camera.position.toArray(), at: v.controls.target.toArray(), d: v.camera.position.distanceTo(v.controls.target) }; });
  const diff = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  const check = (name, ok) => console.log(ok ? 'OK  ' : 'NG  ', name);
  await page.evaluate(() => window.__view.preset('full')); let s0 = await state(page);
  await page.mouse.move(600, 350); await page.mouse.down(); await page.mouse.move(800, 380, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(1500); let s1 = await state(page); check('mouse rotate', diff(s0.pos, s1.pos) > .1);
  await page.mouse.wheel(0, -600); await page.waitForTimeout(1500); let s2 = await state(page); check('mouse wheel zoom', s2.d < s1.d * .97);
  await page.mouse.down({ button: 'right' }); await page.mouse.move(650, 450, { steps: 5 }); await page.mouse.up({ button: 'right' }); await page.waitForTimeout(1500); let s3 = await state(page); check('mouse pan', diff(s2.at, s3.at) > .03);
  await snap(page, 'after_mouse.jpg');
  const phone = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, '&p=princess');
  await snap(phone, 'phone.jpg');
  const cdp = await phone.context().newCDPSession(phone);
  const touch = async (from, to) => { const pts = (t) => from.map((f, i) => ({ x: f[0] + (to[i][0] - f[0]) * t, y: f[1] + (to[i][1] - f[1]) * t, id: i }));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(0) }); for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(i / 6) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await phone.waitForTimeout(1500); };
  s0 = await state(phone); await touch([[120, 400]], [[260, 420]]); s1 = await state(phone); check('touch rotate', diff(s0.pos, s1.pos) > .05);
  await touch([[160, 420], [230, 420]], [[90, 420], [300, 420]]); s2 = await state(phone); check('touch pinch zoom', s2.d < s1.d * .9);
  await touch([[150, 380], [240, 380]], [[150, 480], [240, 480]]); s3 = await state(phone); check('touch two-finger pan', diff(s2.at, s3.at) > .02);
}
console.log('errors/warnings', errors.length); errors.slice(0, 10).forEach(e => console.log(e));
await browser.close(); srv.close();
