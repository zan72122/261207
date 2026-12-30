// 撮影・確認の共通道具。 node tools/page.mjs <htmlの相対パス> <出力.png> [--w 1366 --h 1024 --dpr 1 --wait 800 --eval "式"]
// html は trials/physics/ からの相対、または絶対パス。コンソールの誤りは全て表示する。GLが要るなら --gl
import { createServer } from 'http'; import { readFileSync, existsSync } from 'fs'; import { extname, resolve, isAbsolute } from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const root = resolve(new URL('..', import.meta.url).pathname), MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.json': 'application/json' };
export async function serve() {                        // /src/... は trials/physics/、/abs/... は絶対パス
  const s = createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u.startsWith('/abs/') ? u.slice(4) : root + u;
    if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); });
  await new Promise(k => s.listen(0, '127.0.0.1', k)); return { url: `http://127.0.0.1:${s.address().port}`, close: () => s.close() };
}
export const GL_ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
export async function open(path, o = {}) {
  const s = await serve(), b = await chromium.launch({ args: GL_ARGS }), c = await b.newContext({ viewport: { width: o.w || 1366, height: o.h || 1024 }, deviceScaleFactor: o.dpr || 1, hasTouch: true }), p = await c.newPage(), errors = [];
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); else if (o.log) console.log('[page]', m.text()); }); p.on('pageerror', e => errors.push(String(e.stack || e)));
  p.on('request', q => { if (!q.url().startsWith(s.url) && !/^(data|blob):/.test(q.url())) errors.push('外部通信: ' + q.url()); });
  await p.goto(s.url + (isAbsolute(path) ? '/abs' + path : '/' + path));
  return { page: p, errors, ctx: c, close: async () => { await b.close(); s.close(); } };
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const A = process.argv.slice(2), o = { log: true }; const pos = []; for (let i = 0; i < A.length; i++) if (A[i].startsWith('--')) o[A[i].slice(2)] = A[++i]; else pos.push(A[i]);
  const h = await open(pos[0], { ...o, w: +o.w || 1366, h: +o.h || 1024, dpr: +o.dpr || 1 });
  await h.page.waitForTimeout(+(o.wait ?? 800)); if (o.eval) console.log('eval →', JSON.stringify(await h.page.evaluate(o.eval)));
  if (pos[1]) await h.page.screenshot({ path: pos[1] }); await h.close();
  if (h.errors.length) { console.log('誤り:\n' + h.errors.join('\n')); process.exit(1); }
}
