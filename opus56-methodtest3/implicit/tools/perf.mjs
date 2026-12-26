// 1枚あたりの時間と描いた三角形数を視点ごとに測る（ソフトウェア描画なので絶対値は目安）
import { createRequire } from 'module';
import path from 'path';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 1 });
p.on('pageerror', (e) => console.log('ERR', String(e))); p.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text()); });
const t0 = Date.now();
await p.goto('file://' + path.resolve(process.env.PAGE || 'dist') + '/index.html?shot=1&t=1&dpr=1&sm=2048', { timeout: 120000 });
await p.waitForFunction(() => window.__done, null, { timeout: 120000 });
console.log('起動', Date.now() - t0, 'ms');
for (const v of (process.argv[2] || 'hero,princess,face,berry,town').split(',')) {
  const r = await p.evaluate(async (v) => { const q = window.__v; q.setV(v, true); const a = performance.now(); await q.step(1.1); const c = document.querySelector('#c').getContext('webgl2'); c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, new Uint8Array(4)); return [v, Math.round(performance.now() - a), Math.round(q.drawn.tris), q.drawn.calls]; }, v);
  console.log(...r);
}
await b.close();
