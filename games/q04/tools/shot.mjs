// node tools/shot.mjs <html?query> <out.png> [w h dpr]
import { createRequire } from 'node:module'; const require = createRequire('/opt/node22/lib/node_modules/'); let pw; try { pw = require('playwright'); } catch { pw = (await import('module')).createRequire(import.meta.url)('playwright'); }
const [, , url, out, w = 1194, h = 834, dpr = 1] = process.argv; const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr }); p.on('console', m => console.log('>', m.text())); p.on('pageerror', e => console.log('ERR', e.message, e.stack?.split('\n').slice(0, 4).join('\n')));
await p.goto('file://' + process.cwd() + '/' + url); await p.waitForFunction('window.ready', null, { timeout: 90000 }); console.log(JSON.stringify(await p.evaluate('window.info'))); await p.screenshot({ path: out }); await b.close();
