// node build.mjs -> ../index.html (single file: three.js + game + baked models)
import fs from 'fs'; import { execFileSync } from 'child_process'; import * as esbuild from 'esbuild'; import { deflateSync } from 'fflate';
const D = new URL('./', import.meta.url), p = f => new URL(f, D); if (!process.argv.includes('--js')) execFileSync('node', [p('build-models.mjs').pathname], { stdio: 'inherit' });
const head = Buffer.from(fs.readFileSync(p('.cache/models.json'))), bin = fs.readFileSync(p('.cache/models.bin')), h4 = Math.ceil((4 + head.length) / 4) * 4, raw = Buffer.alloc(h4 + bin.length); raw.writeUInt32LE(head.length, 0); head.copy(raw, 4); bin.copy(raw, h4);
const zp = p('.cache/models.z'); let z; if (fs.existsSync(zp) && fs.statSync(zp).mtimeMs > fs.statSync(p('.cache/models.bin')).mtimeMs) z = fs.readFileSync(zp); else fs.writeFileSync(zp, z = Buffer.from(deflateSync(raw, { level: 9 })));
const r = await esbuild.build({ entryPoints: [p('game/main.js').pathname], bundle: true, minify: true, write: false, format: 'iife', target: ['safari15'], legalComments: 'none' }); const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const lic = fs.readFileSync(p('node_modules/three/LICENSE'), 'utf8').trim().replace(/--/g, '- -'), ff = fs.readFileSync(p('node_modules/fflate/LICENSE'), 'utf8').trim().replace(/--/g, '- -');
const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="theme-color" content="#4fb0f0">
<title>ふねの たび</title>
<link rel="icon" href="data:,">
<style>
*{margin:0;padding:0;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
html,body{position:fixed;inset:0;width:100%;height:100%;overflow:hidden;overscroll-behavior:none;background:linear-gradient(#46a6f2,#a4dcff 55%,#fff0d8)}
canvas{display:block;width:100%;height:100%}
#p{position:fixed;inset:0;background:linear-gradient(#46a6f2,#a4dcff 55%,#fff0d8);transition:opacity .9s;pointer-events:none}
#p.o{opacity:0}
#p svg{position:absolute;left:50%;top:50%;width:26vh;height:26vh;margin:-13vh;animation:b 1.6s ease-in-out infinite alternate;transform-origin:50% 78%}
@keyframes b{from{transform:rotate(-7deg) translateY(1vh)}to{transform:rotate(7deg) translateY(-1vh)}}
</style>
</head>
<body>
<canvas id="c"></canvas>
<div id="p"><svg viewBox="0 0 100 100"><path d="M49 12v60" stroke="#a8693a" stroke-width="3.4" stroke-linecap="round"/><path d="M46 16v46H14Q36 44 46 16z" fill="#fff"/><path d="M46 50v12H14q8-6 14-12z" fill="#ff6a5e"/><path d="M54 24v38h28Q66 46 54 24z" fill="#5fc8e6"/><path d="M10 68q40 7 82-3-5 25-28 25H34Q16 90 10 68z" fill="#fff6e6"/><path d="M16 80q34 5 71-1-7 11-23 11H34q-12 0-18-10z" fill="#ff5f58"/></svg></div>
<!--
three.js
${lic}

fflate
${ff}
-->
<script type="application/octet-stream" id="models">${z.toString('base64')}</script>
<script>${js}</script>
</body>
</html>`; fs.writeFileSync(p('../index.html'), html); console.log('index.html', (html.length / 1e6).toFixed(2) + 'MB', 'models z', (z.length / 1e6).toFixed(2), 'js', (js.length / 1e6).toFixed(2));
