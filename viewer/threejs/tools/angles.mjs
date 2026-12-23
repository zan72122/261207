// node angles.mjs — 別角度の撮影と、マウス・タッチ操作の確認
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { execSync } from 'child_process';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '..'), OUT = path.join(ROOT, '.cache/angles'); fs.mkdirSync(OUT, { recursive: true });
const srv = http.createServer((q, s) => { const f = path.join(ROOT, q.url.split('?')[0]); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream', 'content-length': fs.statSync(f).size }); fs.createReadStream(f).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const open = async (opt) => { const ctx = await b.newContext(opt); const pg = await ctx.newPage(); await pg.route('https://cdn.jsdelivr.net/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(HERE, 'node_modules/three', r.request().url().split('three@0.188.0/')[1])) })); const err = []; pg.on('pageerror', e => err.push(e.message)); pg.on('console', m => { if (/error|GL_INVALID/i.test(m.text())) err.push(m.text().slice(0, 200)); }); await pg.goto(`http://localhost:${srv.address().port}/index.html?shot`); await pg.waitForFunction(() => window.__view?.ready(), null, { timeout: 600000 }); return { pg, ctx, err }; };
const cam = (pg) => pg.evaluate(() => [...window.__view.camera.position.toArray(), ...window.__view.controls.target.toArray()].map(v => +v.toFixed(3)));
const settle = (pg) => pg.waitForTimeout(2500);
{ const { pg, err } = await open({ viewport: { width: 1280, height: 720 } });
  for (const [n, p, t] of [['side', [4.2, 1.6, 1.2], [-.1, 1, 0]], ['back', [-1.4, 1.7, -2.6], [-.3, 1.1, 0]], ['high', [.5, 3.3, 3.6], [.3, .5, 0]], ['left', [-3.2, 1.3, 2.6], [.2, 1, 0]]]) {
    await pg.evaluate(([p, t]) => { const v = window.__view; v.camera.position.set(...p); v.controls.target.set(...t); v.camera.fov = 40; v.camera.updateProjectionMatrix(); v.controls.update(); v.render(); }, [p, t]); await pg.screenshot({ path: path.join(OUT, n + '.png'), timeout: 300000 }); }
  await pg.evaluate(() => window.__view.preset('full')); await settle(pg); const a = await cam(pg);
  await pg.mouse.move(640, 300); await pg.mouse.down(); await pg.mouse.move(840, 330, { steps: 5 }); await pg.mouse.up(); await settle(pg); const r = await cam(pg);
  await pg.mouse.wheel(0, -600); await settle(pg); const z = await cam(pg);
  await pg.mouse.move(640, 300); await pg.mouse.down({ button: 'right' }); await pg.mouse.move(760, 340, { steps: 5 }); await pg.mouse.up({ button: 'right' }); await settle(pg); const m = await cam(pg);
  console.log('mouse start', a, '\n rotate', r, '\n zoom', z, '\n pan', m, '\nerrors', err.slice(0, 5)); }
{ const { pg, ctx, err } = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await pg.screenshot({ path: path.join(OUT, 'mobile.png'), timeout: 300000 });
  const cdp = await ctx.newCDPSession(pg); const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const gesture = async (from, to) => { await touch('touchStart', from); for (let i = 1; i <= 5; i++) await touch('touchMove', from.map((p, k) => [p[0] + (to[k][0] - p[0]) * i / 5, p[1] + (to[k][1] - p[1]) * i / 5])); await touch('touchEnd', []); await settle(pg); return cam(pg); };
  const a = await cam(pg); const r = await gesture([[190, 400]], [[290, 420]]); const z = await gesture([[150, 400], [240, 400]], [[80, 400], [310, 400]]); const m = await gesture([[150, 400], [240, 400]], [[150, 500], [240, 500]]);
  console.log('touch start', a, '\n rotate', r, '\n pinch', z, '\n two-finger pan', m, '\nerrors', err.slice(0, 5)); }
await b.close(); srv.close(); process.exit(0);
