// node shot.mjs outDir [presets] — ビューワーを headless Chromium で撮り、操作も確かめる(CDN は .cache/npm の同じ版で代替)
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { execSync } from 'child_process';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const HERE = path.dirname(new URL(import.meta.url).pathname); const ROOT = path.resolve(HERE, '..');
const [out = '../.cache/shots', ps = 'full,princess,portrait,face,letter,post,film'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.jpg') ? 'image/jpeg' : f.endsWith('.png') ? 'image/png' : 'application/octet-stream', 'content-length': fs.statSync(f).size }); fs.createReadStream(f).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const cdn = (r) => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(ROOT, '.cache/npm/node_modules/three', r.request().url().split('three@0.188.0/')[1])) });
let errors = 0;
async function open(opts) {
  const pg = await b.newPage(opts); await pg.route('https://cdn.jsdelivr.net/npm/three@0.188.0/**', cdn);
  pg.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) { console.log('[page]', t.slice(0, 800)); if (m.type() === 'error' || /THREE\./.test(t)) errors++; } }); pg.on('pageerror', e => { errors++; console.log('[err]', e.stack); });
  const t0 = Date.now(); await pg.goto(`http://localhost:${srv.address().port}/index.html?shot`);
  await pg.waitForFunction(() => window.__view?.ready(), null, { timeout: 600000, polling: 500 }); console.log('ready', ((Date.now() - t0) / 1000).toFixed(1) + 's');
  await pg.waitForTimeout(1500); return pg;
}
const pg = await open({ viewport: { width: 1280, height: 720 } });
for (const p of ps.split(',')) {
  await pg.evaluate((p) => { window.__view.preset(p); window.__view.render(); }, p);
  await pg.screenshot({ path: path.join(out, p + '.png'), timeout: 300000 }); console.log(p);
}
console.log('render', JSON.stringify(await pg.evaluate(() => window.__view.renderer.info.render)));
const state = () => pg.evaluate(() => ({ p: window.__view.camera.position.toArray(), t: window.__view.controls.target.toArray() }));
const dist = (s) => Math.hypot(...s.p.map((v, i) => v - s.t[i]));
await pg.evaluate(() => window.__view.preset('princess'));
let a = await state();
await pg.mouse.move(640, 360); await pg.mouse.down(); await pg.mouse.move(820, 390, { steps: 4 }); await pg.mouse.up(); await pg.waitForTimeout(1500);
let c = await state(); console.log('mouse rotate', Math.hypot(...c.p.map((v, i) => v - a.p[i])) > .1);
await pg.screenshot({ path: path.join(out, 'rotated.png'), timeout: 300000 });
a = await state(); await pg.mouse.wheel(0, -400); await pg.waitForTimeout(1500); c = await state(); console.log('wheel zoom', dist(c) < dist(a) - .05);
a = await state(); await pg.mouse.down({ button: 'right' }); await pg.mouse.move(700, 450, { steps: 4 }); await pg.mouse.up({ button: 'right' }); await pg.waitForTimeout(1500); c = await state(); console.log('right-drag pan', Math.hypot(...c.t.map((v, i) => v - a.t[i])) > .02);
await pg.close();
const ph = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await ph.screenshot({ path: path.join(out, 'phone.png'), timeout: 300000 });
const cdp = await ph.context().newCDPSession(ph);
const st = () => ph.evaluate(() => ({ p: window.__view.camera.position.toArray(), t: window.__view.controls.target.toArray() }));
const touch = async (from, to) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: from.map(([x, y], id) => ({ x, y, id })) }); for (let i = 1; i <= 5; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: from.map(([x, y], id) => ({ x: x + (to[id][0] - x) * i / 5, y: y + (to[id][1] - y) * i / 5, id })) }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await ph.waitForTimeout(1500); };
a = await st(); await touch([[120, 400]], [[280, 420]]); c = await st(); console.log('touch rotate', Math.hypot(...c.p.map((v, i) => v - a.p[i])) > .1);
a = await st(); await touch([[150, 400], [240, 400]], [[60, 400], [330, 400]]); c = await st(); console.log('pinch zoom', dist(c) < dist(a) - .05);
a = await st(); await touch([[150, 400], [240, 400]], [[150, 550], [240, 550]]); c = await st(); console.log('two-finger pan', Math.hypot(...c.t.map((v, i) => v - a.t[i])) > .02);
console.log('errors', errors); await b.close(); srv.close(); process.exit(0);
