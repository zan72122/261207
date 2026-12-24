// headless 確認: node shot.mjs <出力dir> [view:gown:depth ...]  CDN の代わりに tools/node_modules の three を読ませる
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), out = process.argv[2] || '/tmp/shots'; fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'content-length': fs.statSync(f).size }); fs.createReadStream(f).pipe(r); }).listen(0);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
export async function open(opts = {}) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, ...opts }); const errors = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); }); page.on('pageerror', e => errors.push(String(e)));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.188.0/**', r => { const rel = new URL(r.request().url()).pathname.split('three@0.188.0/')[1]; r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(import.meta.dirname, 'node_modules/three', rel)) }); });
  await page.goto(`http://localhost:${srv.address().port}/`, { timeout: 120000 }); await page.waitForFunction(() => window.viewer?.ready, null, { timeout: 180000 });
  return { page, errors };
}
export const close = async () => { await browser.close(); srv.close(); };
if (process.argv[1].endsWith('shot.mjs')) {
  const { page, errors } = await open();
  for (const spec of process.argv.slice(3).length ? process.argv.slice(3) : ['full:0:2']) {
    const [v, g, d, w, h] = spec.split(':');
    await page.setViewportSize({ width: +w || 1280, height: +h || 720 });
    await page.evaluate(([v, g, d]) => { viewer.setView(v); viewer.setGown(+g); viewer.setDepth(+d); }, [v, g, d]);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/${v}_${g}_${d}.png`, timeout: 180000 }); console.log('shot', spec);
  }
  console.log('errors/warnings:', JSON.stringify(errors.slice(0, 8))); await close();
}
