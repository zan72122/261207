/* 検査用：小さな配信役と、ブラウザの起動 */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPE = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', png: 'image/png' };
export async function serve() {
  const s = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': (TYPE[f.split('.').pop()] || 'application/octet-stream') + ';charset=utf-8' }); fs.createReadStream(f).pipe(r); });
  await new Promise(k => s.listen(0, '127.0.0.1', k)); return { url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() };
}
/** gl:true で絵も出す。touch:true で iPad 横（1194×834）の指入力 */
export async function open(page, { gl = false, touch = false, w = 1194, h = 834, scale = 1, args = [] } = {}) {
  const srv = await serve(), b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', ...(gl ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []), ...args] });
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, hasTouch: touch, isMobile: touch }), p = await c.newPage(), errors = [];
  p.on('pageerror', e => errors.push(String(e.stack || e))); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await p.goto(srv.url + page); return { page: p, ctx: c, browser: b, errors, url: srv.url, close: async () => { await b.close(); srv.close(); } };
}
