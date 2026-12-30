// 実物の index.html を実際のタッチ入力（CDP）で動かす共通部品。時間は __game.step で進めるため再現できる
import { createRequire } from 'node:module'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = createRequire('/opt/node-tools/node_modules/')('playwright'); }
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export async function open(query = '', { w = 1194, h = 834, dpr = 1, quiet = false, fast = false } = {}) {
  const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...(fast ? ['--disable-frame-rate-limit', '--disable-gpu-vsync'] : [])] }); const cx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true, isMobile: false }), p = await cx.newPage(), errors = [], reqs = [];
  p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('GPU stall')) { errors.push(m.text().slice(0, 600)); quiet || console.log('console:', m.text().slice(0, 300)); } }); p.on('pageerror', e => { errors.push(String(e.stack).slice(0, 900)); console.log('PAGEERR', String(e.stack).slice(0, 900)); }); p.on('request', r => reqs.push(r.url().slice(0, 120)));
  await p.goto(`file://${ROOT}/${process.env.PAGE || 'index.html'}?test&${query}`); await p.waitForFunction(() => window.__game && window.__game.ready(), null, { timeout: 120000 }); if (fast) await p.evaluate(() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;pointer-events:none;background:#fff'; document.body.append(d); d.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(4px)' }], { duration: 400, iterations: Infinity }); const f = () => { d.style.top = (performance.now() % 3) + 'px'; requestAnimationFrame(f); }; f(); }); // 画面が静止するとタッチの応答が60Hzに間引かれて試験が長引くため、画面を更新し続ける
  const cdp = await cx.newCDPSession(p);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q[0], y: q[1], id: q[2] ?? i, radiusX: 8, radiusY: 8, force: .5 })) });
  const step = n => p.evaluate(n => __game.step(n), n);
  const A = {
    b, p, errors, reqs, touch, step, state: () => p.evaluate(() => __game.state()), log: () => p.evaluate(() => __game.log()), ev: (f, a) => p.evaluate(f, a),
    where: () => p.evaluate(() => { const g = __game.g, c = r => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2], I = g.in; return { items: g.items.filter(i => i.st === 'sled').map(i => { const r = I.rect(g.itemPts(i)); return { kind: i.kind, c: c(r), r }; }), houses: g.W.houses.filter(h => h.stage === g.stage && !h.done).map(h => { const r = I.rect(g.houseRects(h)[0]), m = I.rect(g.houseRects(h)[1]); return { kind: h.kind, c: c(r), r, m }; }), man: c(I.rect(g.manPts())) }; }),
    tap: async (x, y, hold = 4) => { await touch('touchStart', [[x, y]]); await step(hold); await touch('touchEnd', []); await step(1); },
    drag: async (x0, y0, x1, y1, n = 14, per = 2) => { await touch('touchStart', [[x0, y0]]); await step(3); for (let i = 1; i <= n; i++) { const t = i / n, e = t * t * (3 - 2 * t); await touch('touchMove', [[x0 + (x1 - x0) * e, y0 + (y1 - y0) * e]]); await step(per); } await step(8); await touch('touchEnd', []); await step(1); },
    shot: async (f, clip) => { const i = await p.evaluate(() => __game.draw()); await p.screenshot({ path: f, clip }); return i; }, close: () => b.close(),
  }; return A;
}
