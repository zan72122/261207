// node bake.mjs [query]  — bake.js をまとめて headless Chromium で実行し、結果を ../.cache/bake/ に保存する
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { execSync } from 'child_process'; import * as esbuild from 'esbuild';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const HERE = path.dirname(new URL(import.meta.url).pathname); const ORIG = path.resolve(HERE, '../../../opus56-methodtest/threejs'); const OUT = path.resolve(HERE, '../.cache/bake'); fs.mkdirSync(OUT, { recursive: true });
const bundle = (await esbuild.build({ entryPoints: [path.join(HERE, 'bake.js')], bundle: true, format: 'iife', write: false, supported: { 'dynamic-import': false }, nodePaths: [path.join(HERE, 'node_modules')], alias: { three: path.join(HERE, 'node_modules/three'), 'three-mesh-bvh': path.join(HERE, 'node_modules/three-mesh-bvh') }, logLevel: 'warning' })).outputFiles[0].text;
const names = fs.readdirSync(path.join(ORIG, 'dist/assets'));
const html = `<!doctype html><meta charset="utf-8"><canvas id="c"></canvas>${names.map(n => `<script src="/assets/${n}"></script>`).join('')}<script src="/bake.js"></script>`;
const srv = http.createServer((q, s) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname === '/save') { const f = fs.createWriteStream(path.join(OUT, u.searchParams.get('name') + '.bin')); q.pipe(f); f.on('finish', () => { s.writeHead(200); s.end(); }); return; }
  if (u.pathname === '/') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end(html); }
  if (u.pathname === '/bake.js') { s.writeHead(200, { 'content-type': 'text/javascript' }); return s.end(bundle); }
  if (u.pathname.startsWith('/assets/')) { s.writeHead(200, { 'content-type': 'text/javascript' }); return fs.createReadStream(path.join(ORIG, 'dist/assets', path.basename(u.pathname))).pipe(s); }
  s.writeHead(404); s.end();
}).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--max-old-space-size=8192', '--disable-gpu-watchdog'] });
const pg = await b.newPage(); pg.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) console.log(t.slice(0, 3000)); }); pg.on('pageerror', e => { console.log('[err]', e.stack); process.exit(1); });
pg.on('crash', () => { console.log('CRASH'); process.exit(3); });
await pg.goto(`http://localhost:${srv.address().port}/?${process.argv[2] || ''}`, { waitUntil: 'commit' });
await pg.waitForFunction(() => window.__done, null, { timeout: 0, polling: 2000 });
const d = await pg.evaluate(() => window.__done); await b.close(); srv.close(); process.exit(d === true ? 0 : 1);
