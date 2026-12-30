// ゲームを開いて、指の操作をまねる共通部品
import { serve, chromium } from './browser.mjs'; import { existsSync, readFileSync } from 'fs';
export { serve };
export async function open({ w = 1366, h = 1024, dpr = 1, query = '', args = ['--autoplay-policy=no-user-gesture-required'], stub = '', srv, browser } = {}) {
  srv ||= await serve(); browser ||= await chromium.launch({ args }); const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message + ' ' + (e.stack || '').split('\n')[1])); page.on('console', m => m.type() === 'error' && !/favicon|404/.test(m.text()) && errors.push(m.text()));
  if (stub && existsSync(stub)) await page.route('**/js/game.js', r => r.fulfill({ contentType: 'text/javascript', body: readFileSync(stub, 'utf8').replace(/^/, '{') + '}\n' + readFileSync(new URL('../game/js/game.js', import.meta.url), 'utf8').replace("'use strict';", '') }));
  await page.goto(srv.url + '/game/index.html' + query); await page.waitForFunction(() => globalThis.__game && __game.Game.G.bg, null, { timeout: 30000 });
  const cdp = await ctx.newCDPSession(page), at = (x, y) => page.evaluate(([x, y]) => __game.toClient(x, y), [x, y]), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const G = { page, errors, srv, browser, cdp, touch, at, state: () => page.evaluate(() => __game.state()), wait: ms => page.waitForTimeout(ms),
    async tap(x, y, id = 0, ms = 50) { const [a, b] = await at(x, y); await touch('touchStart', [{ x: a, y: b, id }]); await page.waitForTimeout(ms); await touch('touchEnd', []); },
    async drag(x1, y1, x2, y2, ms = 500) { const [a, b] = await at(x1, y1), [c, d] = await at(x2, y2), n = 14; await touch('touchStart', [{ x: a, y: b, id: 0 }]); for (let i = 1; i <= n; i++) { await page.waitForTimeout(ms / n); await touch('touchMove', [{ x: a + (c - a) * i / n, y: b + (d - b) * i / n, id: 0 }]); } await touch('touchEnd', []); },
    close: async () => { await browser.close(); srv.close(); } };
  return G;
}
