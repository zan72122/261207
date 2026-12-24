// ビューワーを headless Chromium で開き、視点ごとに撮影してエラーを数える。 node shot.mjs <出力先> [視点,...]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const root = path.resolve(import.meta.dirname, '..'), three = path.join(import.meta.dirname, 'node_modules/three');
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, 'index.html'));
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream', 'content-length': fs.statSync(f).size }); fs.createReadStream(f).pipe(r); });
await new Promise(ok => srv.listen(0, ok));
const out = process.argv[2] || path.join(root, '.cache/shots'); fs.mkdirSync(out, { recursive: true });
export const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.188.0/**', r => r.fulfill({ path: path.join(three, new URL(r.request().url()).pathname.split('three@0.188.0/')[1]), contentType: 'text/javascript' }));
await page.goto(`http://localhost:${srv.address().port}/?shot`);
await page.waitForFunction(() => window.__view?.ready(), null, { timeout: 240000 });
for (const p of (process.argv[3] || 'hall,portrait,closeup,front,unicorn,melt,swan,chand').split(',')) {
  await page.evaluate(k => { window.__view.preset(k); }, p); await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/${p}.png`, timeout: 180000 }); console.log('shot', p);
}
console.log('errors/warnings:', errors.length, errors.slice(0, 10));
await browser.close(); srv.close();
