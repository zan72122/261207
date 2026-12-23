// node shot.mjs outDir [presets] [w h]  — ビューワーを headless で撮る(CDN は node_modules で代替)
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { execSync } from 'child_process';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const HERE = path.dirname(new URL(import.meta.url).pathname); const ROOT = path.resolve(HERE, '..');
const [out = '../.cache/shots', ps = 'full', w = '1280', h = '720', scale = '1', touch = ''] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream', 'content-length': fs.statSync(f).size }); fs.createReadStream(f).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +scale, hasTouch: !!touch });
await pg.route('https://cdn.jsdelivr.net/npm/three@0.188.0/**', (r) => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(HERE, 'node_modules/three', r.request().url().split('three@0.188.0/')[1])) }));
let errors = 0; pg.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) { console.log('[page]', t.slice(0, 1500)); if (m.type() === 'error') errors++; } }); pg.on('pageerror', e => { errors++; console.log('[err]', e.stack); });
const t0 = Date.now();
await pg.goto(`http://localhost:${srv.address().port}/index.html?shot`);
await pg.waitForFunction(() => window.__view?.ready(), null, { timeout: 600000, polling: 500 }); console.log('ready', ((Date.now() - t0) / 1000).toFixed(1) + 's');
for (const p of ps.split(',')) {
  const T = Date.now(); await pg.evaluate((p) => { if (p !== '-') window.__view.preset(p); window.__view.render(); }, p);
  await pg.screenshot({ path: path.join(out, p + '.png'), timeout: 300000 }); console.log(p, ((Date.now() - T) / 1000).toFixed(1) + 's');
}
console.log('errors', errors); await b.close(); srv.close(); process.exit(0);
