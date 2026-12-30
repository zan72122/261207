// 比較静止画を撮る。 node tools/shoot.mjs [出力先] [素材,..] [系統,..] [視点,..]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { serve } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const [out = 'shots', keys = 'wood,fabric,metal', sources = 'matgen,ref', views = 'whole,close,macro'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const { server, url } = await serve();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('ReadPixels')) console.log('[page]', m.text().slice(0, 300)); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`${url}compare/shot.html`);
await page.waitForFunction('window.ready');
for (const key of keys.split(',')) for (const source of sources.split(',')) for (const view of views.split(',')) {
  const t = performance.now();
  const r = await page.evaluate((a) => window.shoot(a), { key, source, view });
  writeFileSync(`${out}/${key}-${view}-${source}.png`, Buffer.from(r.dataUrl.split(',')[1], 'base64'));
  console.log(`${key}-${view}-${source}`, `tex ${r.ms.toFixed(0)}ms`, `total ${(performance.now() - t).toFixed(0)}ms`);
}
await browser.close();
server.close();
