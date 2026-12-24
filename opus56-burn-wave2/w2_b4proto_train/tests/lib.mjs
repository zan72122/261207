// lib.mjs — open the one-page prototype in headless Chromium (software drawing, no graphics chip)
import path from 'path'; import { createRequire } from 'module'; import { pathToFileURL } from 'url';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/x.js')('playwright'); }
export const PAGE = process.env.PAGE || path.resolve(path.dirname(new URL(import.meta.url).pathname), '../index.html');
export async function open({ w = 896, h = 626, dpr = 1, query = 'test=1', ctx = {} } = {}) {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }), c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true, ...ctx }), p = await c.newPage(), errors = [], net = []; p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/GPU stall due to ReadPixels/.test(m.text())) errors.push(m.type() + ': ' + m.text().slice(0, 1500)); }); p.on('pageerror', e => errors.push('pageerror: ' + e.message + (e.stack || '').slice(0, 400))); p.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) net.push(r.url()); }); const t0 = Date.now();
  await p.goto(pathToFileURL(PAGE).href + '?' + query); await p.waitForFunction(() => window.__proto?.G.ready || document.querySelector('#load.err'), null, { timeout: 90000 }); return { p, b, errors, net, load: Date.now() - t0, close: () => b.close() };
}
