// 造形の確認用。node tools/dev/view.mjs out.png '{"mesh":...}' または poses の JSON
import { build } from 'esbuild'; import { chromium } from 'playwright'; import { writeFileSync } from 'node:fs';
const [out, spec] = process.argv.slice(2), S = JSON.parse(spec), root = new URL('../../', import.meta.url).pathname;
const r = await build({ entryPoints: [root + 'tools/dev/view.js'], bundle: true, write: false, format: 'iife', loader: { '.bin': 'base64' }, logLevel: 'error' });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1600, height: 1200 } }); p.on('console', m => m.type() === 'error' && console.log(m.text())); p.on('pageerror', e => console.log('ERR', e.message));
await p.setContent('<body></body>'); await p.addScriptTag({ content: r.outputFiles[0].text }); await p.evaluate(() => window.ready);
const d = await p.evaluate(S => { S.mesh ? window.mesh(S.mesh, S.w || 400, S.h || 400, S.views, S.zoom) : window.poses(S.poses, S.w || 400, S.h || 520, S.cols); return document.querySelector('canvas').toDataURL('image/png'); }, S);
writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); await b.close();
