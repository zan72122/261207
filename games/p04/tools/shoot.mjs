// 撮影と検査の共通部。 node tools/shoot.mjs out.jpg '<ページ内で評価する式>' [w h dpr] ...
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/x.js')('playwright'); }
export const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const TY = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg' };
export function serve(root = dist) { return new Promise(r => { const s = http.createServer((q, a) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { a.writeHead(404); a.end(); } else { a.writeHead(200, { 'content-type': TY[path.extname(f)] || 'application/octet-stream' }); a.end(b); } }); }).listen(0, () => r({ s, url: `http://127.0.0.1:${s.address().port}/` })); }); }
export async function open(query = '', { w = 1366, h = 1024, dpr = 1, touch = true, save = process.env.P04_SAVE } = {}) {
  const sv = await serve(); const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch }); if (save) await c.addInitScript(v => localStorage.setItem('p04-hoshi-1', v), save); const p = await c.newPage(); p.setDefaultTimeout(150000); const logs = []; p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ': ' + m.text().slice(0, 900)); }); p.on('pageerror', e => logs.push('pageerror: ' + (e.stack || e))); p.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) logs.push(r.status() + ' ' + r.url()); });
  await p.goto(sv.url + 'index.html?' + query); await p.waitForFunction(() => window.__app && (window.__app.ready || window.__err), null, { timeout: 120000 }).catch(e => logs.push('待ち時間切れ')); const err = await p.evaluate(() => window.__err); if (err) logs.push('ERR ' + err);
  return { p, b, logs, close: async () => { await b.close(); sv.s.close(); } };
}
