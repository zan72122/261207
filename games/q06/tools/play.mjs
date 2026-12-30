// 台本つきの検査と撮影。実際のタッチ入力を送り、時間は手で進める(再現できる)。
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
export async function open(html, { w = 1194, h = 834, dpr = 1, hash = '#test' } = {}) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true }), p = await c.newPage(), errors = [], requests = [];
  p.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|GL Driver/.test(m.text()))) errors.push(m.text().slice(0, 1200)); }); p.on('pageerror', (e) => errors.push('PAGE ' + (e.stack || e).slice(0, 700))); p.on('request', (r) => requests.push(r.url()));
  await p.goto(pathToFileURL(html).href + hash); await p.waitForFunction('window.READY', null, { timeout: 60000 }).catch(() => errors.push('NOT READY'));
  const step = (n, dt) => p.evaluate(([n, dt]) => __q06.step(n, dt), [n, dt]), draw = () => p.evaluate(() => __q06.draw());
  return { b, p, errors, requests, step, draw, async shot(f) { await draw(); await p.screenshot({ path: f }); }, async tap(x, y) { await p.touchscreen.tap(x, y); }, st: () => p.evaluate(() => { const G = __q06.G; return { phase: G.phase, stage: G.stage, cur: G.cur, busy: G.busy, found: G.found, wrong: G.wrong, stats: G.stats, jewels: G.jewels.count, castle: G.castleN, t: G.t, dog: G.dog.state }; }),
    spot: (i) => p.evaluate((i) => { const G = __q06.G, s = G.spots[i]; return G.screen(s.x, s.y, s.z); }, i), target: () => p.evaluate(() => { const G = __q06.G, s = G.target(); return s && G.screen(s.x, s.y, s.z); }), async until(phase, max = 1500) { for (let i = 0; i < max / 20; i++) { const s = await this.st(); if (s.phase === phase && !s.busy) return s; await step(20); } return this.st(); } };
}
