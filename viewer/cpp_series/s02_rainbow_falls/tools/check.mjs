// node check.mjs — 読み込み・エラー・マウス操作・タッチ操作(エミュレーション)を headless で確認する
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { execSync } from 'child_process';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '..');
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream', 'content-length': fs.statSync(f).size }); fs.createReadStream(f).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
const ok = (name, v, info = '') => { console.log(v ? 'OK  ' : 'NG  ', name, info); if (!v) failed++; };
async function open(opts) {
  const ctx = await b.newContext(opts); const pg = await ctx.newPage(); const errors = [];
  await pg.route('https://cdn.jsdelivr.net/npm/three@0.188.0/**', (r) => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(HERE, 'node_modules/three', r.request().url().split('three@0.188.0/')[1])) }));
  pg.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); pg.on('pageerror', e => errors.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html?shot`);
  await pg.waitForFunction(() => window.__view?.ready(), null, { timeout: 600000, polling: 500 });
  return { pg, ctx, errors };
}
const state = (pg) => pg.evaluate(() => { const v = window.__view, c = v.camera.position, t = v.controls.target; return { d: c.distanceTo(t), a: v.controls.getAzimuthalAngle(), t: t.toArray() }; });
const wait = (pg) => pg.waitForTimeout(2500);
const moved = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
{ // PC
  const { pg, ctx, errors } = await open({ viewport: { width: 960, height: 600 } });
  const st = await pg.evaluate(() => window.__view.stats); ok('読み込み', st.meshes > 0, JSON.stringify(st));
  let s0 = await state(pg);
  await pg.mouse.move(300, 250); await pg.mouse.down(); await pg.mouse.move(520, 260, { steps: 8 }); await pg.mouse.up(); await wait(pg);
  let s1 = await state(pg); ok('左ドラッグで回転', Math.abs(s1.a - s0.a) > .1);
  await pg.mouse.wheel(0, -600); await wait(pg); let s2 = await state(pg); ok('ホイールで拡大', s2.d < s1.d * .97, `${s1.d.toFixed(2)} -> ${s2.d.toFixed(2)}`);
  await pg.mouse.move(300, 250); await pg.mouse.down({ button: 'right' }); await pg.mouse.move(420, 300, { steps: 8 }); await pg.mouse.up({ button: 'right' }); await wait(pg);
  let s3 = await state(pg); ok('右ドラッグで移動', moved(s3.t, s2.t) > .02);
  await pg.click('button[data-k="portrait"]'); await wait(pg); let s4 = await state(pg); ok('画角ボタン', moved(s4.t, s3.t) > .02);
  ok('エラー 0 件 (PC)', errors.length === 0, errors.slice(0, 3).join(' | ')); await ctx.close();
}
{ // タッチ(縦長画面)
  const { pg, ctx, errors } = await open({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const cdp = await ctx.newCDPSession(pg);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) });
  const gesture = async (from, to) => { await touch('touchStart', from); for (let k = 1; k <= 8; k++) await touch('touchMove', from.map((p, i) => [p[0] + (to[i][0] - p[0]) * k / 8, p[1] + (to[i][1] - p[1]) * k / 8])); await touch('touchEnd', []); await wait(pg); };
  let s0 = await state(pg); await gesture([[100, 300]], [[260, 310]]); let s1 = await state(pg); ok('1本指で回転', Math.abs(s1.a - s0.a) > .1);
  await gesture([[160, 390], [230, 390]], [[80, 390], [310, 390]]); let s2 = await state(pg); ok('ピンチで拡大', s2.d < s1.d * .9, `${s1.d.toFixed(2)} -> ${s2.d.toFixed(2)}`);
  await gesture([[150, 300], [230, 300]], [[210, 380], [290, 380]]); let s3 = await state(pg); ok('2本指で移動', moved(s3.t, s2.t) > .02);
  await pg.screenshot({ path: path.join(ROOT, '.cache/mobile.png'), timeout: 300000 });
  ok('エラー 0 件 (タッチ)', errors.length === 0, errors.slice(0, 3).join(' | ')); await ctx.close();
}
console.log('failed', failed); await b.close(); srv.close(); process.exit(failed ? 1 : 0);
