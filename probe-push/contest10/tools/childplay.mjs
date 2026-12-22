// 使い方: node childplay.mjs <html> --out <dir> [--vp 640x480]   5歳児を模した60秒の操作（半分はお手本どおり、半分は雑）を行い、10秒ごとの画面・play値・fpsを記録
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const a = process.argv.slice(2), file = path.resolve(a[0]), out = path.resolve(a[a.indexOf('--out') + 1]); fs.mkdirSync(out, { recursive: true });
const name = path.basename(file, '.html'), VP = (a[a.indexOf('--vp') + 1] || '').match(/^(\d+)x(\d+)$/), W = VP ? +VP[1] : 1366, H = VP ? +VP[2] : 1024, sleep = ms => new Promise(r => setTimeout(r, ms));
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const b = await pw.chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true }); const page = await ctx.newPage();
const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
await page.addInitScript(() => { window.__f = 0; const t = () => { window.__f++; requestAnimationFrame(t); }; requestAnimationFrame(t); });
const cdp = await ctx.newCDPSession(page); const T = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y, id: 0, radiusX: 14, radiusY: 14, force: .5 }] : [] });
const jit = p => ({ x: Math.min(W - 5, Math.max(5, p.x + (rnd() - .5) * 60)), y: Math.min(H - 5, Math.max(5, p.y + (rnd() - .5) * 60)) });
const drag = async (pts, ms) => { await T('touchStart', pts[0]); const n = 14; for (let i = 0; i < pts.length - 1; i++) for (let k = 1; k <= n; k++) { await T('touchMove', { x: pts[i].x + (pts[i + 1].x - pts[i].x) * k / n, y: pts[i].y + (pts[i + 1].y - pts[i].y) * k / n }); await sleep(ms / n / (pts.length - 1)); } await T('touchEnd'); };
await page.goto(pathToFileURL(file).href); await sleep(2500);
const log = []; const t0 = Date.now(); let next = 10, f0 = await page.evaluate(() => window.__f), tf = Date.now();
while (next <= 60) {
  const h = await page.evaluate(() => window.__game.hints()); const r = rnd();
  if (r < .3 && h.drag?.length) await drag(h.drag[Math.floor(rnd() * h.drag.length)].map(jit), 700);
  else if (r < .5 && h.tap?.length) { const p = jit(h.tap[Math.floor(rnd() * h.tap.length)]); await T('touchStart', p); await sleep(80); await T('touchEnd'); }
  else if (r < .75) await drag([0, 1, 2].map(() => ({ x: W * (.08 + .84 * rnd()), y: H * (.1 + .8 * rnd()) })), 800);
  else { await T('touchStart', { x: W * (.05 + .9 * rnd()), y: H * (.05 + .9 * rnd()) }); await sleep(80); await T('touchEnd'); }
  await sleep(350);
  if ((Date.now() - t0) / 1000 >= next) { const f1 = await page.evaluate(() => window.__f), fps = (f1 - f0) / ((Date.now() - tf) / 1000); fs.writeFileSync(`${out}/${name}-c${next}.png`, await page.screenshot({ timeout: 60000 })); log.push({ t: next, fps: +fps.toFixed(1), play: (await page.evaluate(() => window.__game.state())).play }); f0 = await page.evaluate(() => window.__f); tf = Date.now(); next += 10; }
}
await b.close(); fs.writeFileSync(`${out}/${name}-child.json`, JSON.stringify({ name, errors, log }, null, 1));
console.log(name, 'errors', errors.length, 'fps', log.map(l => l.fps).join('/'), '\n  ', JSON.stringify(log[0].play), '\n  ', JSON.stringify(log[5].play));
