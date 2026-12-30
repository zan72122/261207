// 測定台：o06（改良版）と base（元の4ファイルを重ねた元の版）を配り、ブラウザで開く
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const MT = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
export async function serve() {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]), [, v, ...rest] = u.split('/'); let f = path.join(ROOT, u);
    if (v === 'base') { const p = rest.join('/') || 'index.html', b = path.join(ROOT, 'base', p); f = fs.existsSync(b) ? b : path.join(ROOT, 'o06', p); }
    if (f.endsWith('/')) f += 'index.html';
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(d); } });
  });
  await new Promise(r => srv.listen(0, r)); return { url: `http://localhost:${srv.address().port}`, close: () => srv.close() };
}
export async function launch(extra = []) { return chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...extra] }); }
export async function openGame(b, base, version, q = '?seed=11&scale=.2#test') {
  const ctx = await b.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true }), pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(`${base}/${version}/index.html${q}`); return { pg, errs, ctx };
}
export const save = (name, d) => { fs.mkdirSync(path.join(ROOT, 'results'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'results', name), typeof d === 'string' ? d : JSON.stringify(d, null, 1) + '\n'); };
