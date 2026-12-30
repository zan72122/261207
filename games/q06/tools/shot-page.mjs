// 単発撮影: node tools/shot-page.mjs <html> <out.png> [query] [幅] [高さ]
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const [, , html, out, q = '', w = 1194, h = 834] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 900))); p.on('pageerror', (e) => console.log('PAGEERROR', e.stack?.slice(0, 900)));
await p.goto(pathToFileURL(html).href + q); await p.waitForFunction('window.READY', null, { timeout: 90000 }).catch((e) => console.log('no READY')); console.log(JSON.stringify(await p.evaluate('window.READY'))); await p.screenshot({ path: out }); await b.close();
