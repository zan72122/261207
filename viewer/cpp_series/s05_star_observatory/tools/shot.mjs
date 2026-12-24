// ビューワーの確認と撮影。CDN の three.js は node_modules のものに差し替える。
//   node shot.mjs <出力先> [full,prin,...]      （tools/ で npm install してから）
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const here = path.dirname(new URL(import.meta.url).pathname), root = path.resolve(here, '..');
const three = path.join(process.env.NODE_MODULES || path.join(here, 'node_modules'), 'three');
const out = process.argv[2] || path.join(here, '../.cache/shots'); fs.mkdirSync(out, { recursive: true });
const views = (process.argv[3] || 'full,prin,face,jar,sugar,scope').split(',');
const types = { '.html': 'text/html', '.glb': 'model/gltf-binary', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(ok => srv.listen(0, ok));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const sizes = { full: [1280, 720], prin: [800, 1000], face: [900, 900], jar: [800, 1000], sugar: [1000, 800], scope: [1000, 800] };
let bad = 0;
for (const v of views) {
  const [w, h] = sizes[v]; const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' || /THREE\..*(error|warn)/i.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: path.join(three, r.request().url().split('three@0.170.0/')[1]), contentType: 'text/javascript' }));
  await page.goto(`http://localhost:${srv.address().port}/index.html?shot&v=${v}`);
  await page.waitForFunction('window.__ready || window.__error', null, { timeout: 300000 });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: `${out}/${v}.jpg`, quality: 90, timeout: 300000 });
  console.log(v, JSON.stringify(await page.evaluate('window.__info')), 'errors:', errors.length, errors.slice(0, 4).join(' | ').slice(0, 1500));
  bad += errors.length; await page.close();
}
await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
