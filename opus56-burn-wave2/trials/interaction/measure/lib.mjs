// 改良前（before/app.js）と改良後（game/dist/app.js）を同じ資材で開く。元の数字（11px・600ミリ秒）は、測るときだけ差し替えられるようにする
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { launch } from '../game/tools/pw.mjs';
const D = path.resolve(import.meta.dirname, '../game/dist'), TY = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.bin': 'application/octet-stream', '.webp': 'image/webp' };
export const beforeJS = () => { let s = fs.readFileSync(path.join(import.meta.dirname, 'before/app.js'), 'utf8'); for (const [a, b] of [['>11&&(this.moved=!0)', '>(window.__D||11)&&(this.moved=!0)'], ['<600&&this.tap(', '<(window.__T||600)&&this.tap(']]) { if (s.split(a).length !== 2) throw new Error('差し替え先が1か所でない：' + a); s = s.replace(a, () => b); } return s; };
export async function open(which, { test = 1, seed = 11, ...o } = {}) {
  const srv = http.createServer((q, r) => { let f = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (f === '/') f = '/index.html'; let b; if (f === '/app.js' && which === 'before') b = beforeJS(); else { const p = path.join(D, path.normalize(f)); if (!p.startsWith(D) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } b = fs.readFileSync(p); } r.writeHead(200, { 'content-type': TY[path.extname(f)] || 'text/plain', 'cache-control': 'no-store' }); r.end(b); }); await new Promise((k) => srv.listen(0, '127.0.0.1', k)); srv.unref();
  const b = await launch(), c = await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, ...o }), p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
  await p.addInitScript(`Math.random=((s)=>()=>{s=(s*16807)%2147483647;return s/2147483647})(${seed})`); // 世界の並びを両方でそろえる
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html${test ? '?test=1' : '?tier=5'}`); await p.waitForFunction(() => window.__game && (window.__game.ready || window.__game.error), null, { timeout: 90000 }); const er = await p.evaluate(() => window.__game.error); if (er) throw new Error(er);
  return { b, c, p, errs };
}
export const inject = (p) => p.evaluate(fs.readFileSync(path.join(import.meta.dirname, 'page.js'), 'utf8'));
