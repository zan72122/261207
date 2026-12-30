// 1枚の dist/index.html に全部入れる（外部の読み込みなし）
import * as esbuild from 'esbuild';
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const root = path.resolve(import.meta.dirname, '..'), P = (f) => path.join(root, f), dev = process.argv.includes('--dev');
const base = { bundle: true, write: false, minify: !dev, logLevel: 'error', target: ['safari16', 'es2022'], legalComments: 'none' };
const worker = (await esbuild.build({ ...base, entryPoints: [P('src/worker.js')], format: 'iife' })).outputFiles[0].text;
// まだ無い部品は仮の物で代用する（--dev のときだけ）
const stub = { name: 'stub', setup(b) { b.onResolve({ filter: /^\.\.?\// }, (a) => { const f = path.resolve(a.resolveDir, a.path); if (dev && !fs.existsSync(f)) { console.log('仮の部品:', a.path); return { path: P('src/dev/stubs.js') }; } }); } };
const main = (await esbuild.build({ ...base, entryPoints: [P(process.argv.find((a) => a.endsWith('main.js') && !a.includes('build')) || 'src/game/main.js')], format: 'iife', define: { __WORKER_SRC__: JSON.stringify(worker) }, plugins: [stub] })).outputFiles[0].text;
const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<title>キラキラ ほうせき ほり</title>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<style>html,body{margin:0;height:100%;overflow:hidden;position:fixed;inset:0;width:100%;background:#cfdde6;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:none}
canvas#view{position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:none}#hud{position:absolute;inset:0;pointer-events:none}</style></head>
<body><canvas id="view"></canvas><div id="hud"></div><script>${main.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
const out = P(dev ? '.tmp/dev/index.html' : 'dist/index.html'); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, html);
console.log(path.relative(root, out), `${(html.length / 1024).toFixed(0)}KB（圧縮後 ${(zlib.gzipSync(html).length / 1024).toFixed(0)}KB）`);
