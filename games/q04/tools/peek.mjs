// 途中の画面を撮る：node tools/peek.mjs <出力の前置き> "<query>" <秒,秒,...> [w h dpr]
import { createRequire } from 'node:module'; const pw = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , pre, q, ts, w = 1194, h = 834, dpr = 1] = process.argv; const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr }); p.on('console', m => console.log('>', m.text())); p.on('pageerror', e => console.log('ERR', e.message, e.stack?.split('\n').slice(0, 4).join('\n')));
const t0 = Date.now(); await p.goto('file://' + process.cwd() + '/index.html?test&nosave&dpr=1&' + q); await p.waitForFunction('window.ready', null, { timeout: 90000 }); console.log('ready', Date.now() - t0); let t = 0;
for (const s of ts.split(',').map(Number)) { await p.evaluate(([n]) => { __game.step(n); __game.render(); }, [Math.round((s - t) * 60)]); t = s; await p.screenshot({ path: `${pre}_${s}.png` }); console.log(s, JSON.stringify(await p.evaluate('({s:__game.state(),g:__game.goal()})'))); } await b.close();
