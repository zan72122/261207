// 台本どおりに操作して連続写真を撮る：node tools/shots.mjs 台本名 出力先
import { createRequire } from 'module'; import { execFileSync } from 'child_process'; import { mkdirSync, writeFileSync } from 'fs';
const { chromium } = createRequire(import.meta.url)(process.env.PW || '/opt/node-tools/node_modules/playwright');
const [,, name, out, W = 1194, H = 834, dpr = 1] = process.argv; mkdirSync(out, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: +dpr }); const errs = [];
p.on('console', (m) => { if (m.type() === 'error' || /THREE/.test(m.text())) errs.push(m.text().slice(0, 900)); }); p.on('pageerror', (e) => errs.push(e.message + (e.stack || '').slice(0, 500)));
await p.goto(`http://127.0.0.1:8123/index.html?manual&new&seed=${process.env.SEED || 5}`); await p.waitForFunction(() => window.__game?.ready);
await p.evaluate(() => { window.S = (sel, x, y) => { const f = (n) => dispatchEvent(new PointerEvent(n, { pointerId: 1, clientX: x, clientY: y, bubbles: true, cancelable: true })); f(sel); };
  window.egg = (i = 0) => { const e = __game.eggs.filter((e) => e.st === 'bed' || e.st === 'rest')[i]; return __game.screen(e.x, e.y, e.z); };
  // from → to を sec 秒で動かす。world座標 (x,z) を渡す
  window.drag = (i, tx, tz, sec, rel = true, ez = 'io') => { const a = egg(i), g = __game; S('pointerdown', ...a); g.step(10); const n = Math.round(sec * 60); for (let k = 1; k <= n; k++) { const u = k / n, m = ez === 'io' ? u * u * (3 - 2 * u) : ez === 'in' ? u * u : u; const b = g.screen(tx, 1.2, tz + 0.5); S('pointermove', a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m); g.step(1); if (window.onF) onF(); } const b = g.screen(tx, 1.2, tz + 0.5); if (rel) S('pointerup', ...b); };
});
let k = 0; const api = { p, ev: (f, ...a) => p.evaluate(f, ...a), shot: async (n = '') => { await p.evaluate(() => __game.render()); await p.screenshot({ path: `${out}/${String(k++).padStart(2, '0')}${n && '-' + n}.png` }); }, state: () => p.evaluate(() => __game.state()), step: (n) => p.evaluate((n) => __game.step(n), n) };
api.film = async (n, every) => { for (let i = 0; i < n; i++) { await api.step(every); await api.shot(); } };
const scr = await import(`./scripts/${name}.mjs`); await scr.default(api); console.log(JSON.stringify(await api.state())); if (errs.length) console.log('ERRORS', errs.length, errs.slice(0, 4).join('\n'));
await b.close();
