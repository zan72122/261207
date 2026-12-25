// 監査用の土台（作者の lib とは別に書いた物）
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; const require = createRequire(import.meta.url); const pw = require('/opt/node22/lib/node_modules/playwright');
export const DIR = process.env.DIST || new URL('../../rig_checkpoint/dist', import.meta.url).pathname; export const OUT = process.env.OUT || '/tmp';
export async function open({ w = 700, h = 500, manual = true, skip = [], q = 'dpr=1', init = null, dir = DIR, ready = true } = {}) {
  const T = { html: 'text/html', json: 'application/json', glb: 'model/gltf-binary' };
  const srv = await new Promise(r => { const s = http.createServer((a, b) => { const f = path.join(dir, a.url.split('?')[0]); if (skip.some(k => f.endsWith(k)) || !fs.existsSync(f)) { b.writeHead(404); return b.end(); } const d = fs.readFileSync(f); b.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream', 'content-length': d.length }); b.end(d); }).listen(0, () => r(s)); });
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }); const p = await c.newPage(); const con = []; p.on('console', m => con.push(m.type() + ': ' + m.text().slice(0, 600))); p.on('pageerror', e => con.push('PAGEERR: ' + e.stack.slice(0, 600))); p.on('requestfailed', r => con.push('REQFAIL ' + r.url())); p.on('response', r => { if (r.status() >= 400) con.push('HTTP ' + r.status() + ' ' + r.url()); }); p.setDefaultTimeout(200000);
  if (init) await p.addInitScript(init); await p.goto(`http://localhost:${srv.address().port}/index.html?${q}`); if (ready) await p.waitForFunction(() => window.__game && (window.__game.scene || window.__game.errors.length)); if (manual) await p.evaluate(() => { __game.manual = true; document.body.classList.add('ready'); });
  const cdp = await c.newCDPSession(p); const te = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q[0], y: q[1], id: q[2] ?? i, radiusX: 12, radiusY: 12, force: .5 })) });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const o = { p, con, cdp, te, wait, step: (s, dt = 1 / 30) => p.evaluate(([s, d]) => { for (let t = 0; t < s; t += d) __game.frame(d, false); }, [s, dt]),
    tap: async (x, y, hold = 40) => { await te('touchStart', [[x, y]]); await wait(hold); await te('touchEnd', []); },
    drag: async (x0, y0, x1, y1, n = 8, ms = 10) => { await te('touchStart', [[x0, y0]]); for (let i = 1; i <= n; i++) { await te('touchMove', [[x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]]); await wait(ms); } await te('touchEnd', []); },
    st: () => p.evaluate(() => ({ T: +__game.T.toFixed(1), ph: __game.phase, n: __game.pearls, loops: __game.loops, moving: __game.princess.moving, seq: __game.seq && +__game.seq.t.toFixed(1), pos: [__game.princess.x, __game.princess.y, __game.princess.z].map(v => +v.toFixed(1)), log: __game.log.length, err: __game.errors })),
    shot: async f => { await p.evaluate(() => { const e = document.querySelector('#p'); if (e) e.style.display = 'none'; __game.frame(1 / 60, true); }); const d = await p.evaluate(() => { __game.frame(.0005, true); return document.querySelector('#c').toDataURL('image/jpeg', .85); }); fs.writeFileSync(OUT + '/' + f, Buffer.from(d.split(',')[1], 'base64')); },
    close: async () => { await b.close(); srv.close(); } }; return o;
}
