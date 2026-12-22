// node tools/shoot.mjs out.png --p full --w 960 --h 540 --n 24 [--q "clay&only=body"] [--over '{"fov":20}']
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { execSync } from 'child_process';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const A = process.argv.slice(2); const opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; };
const ROOT = new URL('../', import.meta.url).pathname; const w = +opt('w', 960), h = +opt('h', 540), n = +opt('n', 24);
const page0 = opt('page', 'index.html');
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r)); const port = srv.address().port;
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--max-old-space-size=8192'] });
const pg = await b.newPage({ viewport: { width: 640, height: 360 } }); pg.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) console.log('[page]', t.slice(0, 1500)); }); pg.on('pageerror', e => { console.log('[err]', e.stack || e.message); process.exit(1); });
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, +opt('t', 58) * 1000);
const t0 = Date.now(); const shots = A[0].split(','); const ps = opt('p', 'full').split(',');
await pg.goto(`http://localhost:${port}/${page0}?headless&w=${w}&h=${h}&p=${ps[0]}&${opt('q', '')}`, { waitUntil: 'commit' });
await pg.waitForFunction(() => window.__shot && (window.__shot.state().ready || window.__shot.state().error), null, { timeout: 600000, polling: 200 }); const st = await pg.evaluate(() => window.__shot.state()); if (st.error) { await b.close(); srv.close(); process.exit(1); }
const t1 = Date.now();
for (let k = 0; k < ps.length; k++) {
  const over = JSON.parse(opt('over', '{}')); await pg.evaluate(([p, o]) => window.__shot.preset(p, o), [ps[k], over]); const T = Date.now();
  let d = 0; while (d < n) { d = await pg.evaluate((m) => { const r = window.__shot.step(m); window.__E.r.readRenderTargetPixels(window.__E.acc, 0, 0, 1, 1, new Float32Array(4)); return r; }, Math.min(4, n - d)); }
  const url = await pg.evaluate(() => { window.__shot.present(); return document.getElementById('c').toDataURL('image/png'); }); const out = shots[k] || shots[0].replace('.png', `_${ps[k]}.png`);
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log(out, 'boot', ((t1 - t0) / 1000).toFixed(1) + 's', 'render', ((Date.now() - T) / 1000).toFixed(1) + 's');
}
await b.close(); srv.close(); process.exit(0);
