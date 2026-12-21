// 単一ファイル化: esbuild → HTML へインライン（資産は gzip+base64）
import esbuild from 'esbuild'; import fs from 'fs';
const r = await esbuild.build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', write: false, loader: { '.wasm': 'binary' }, legalComments: 'none' });
let h = fs.readFileSync('src/index.html', 'utf8'); const a = fs.readdirSync('assets').filter(f => f.endsWith('.bin')).map(f => `<script type="text/plain" id="a-${f.slice(0, -4)}">${fs.readFileSync('assets/' + f).toString('base64')}</script>`).join('\n');
h = h.replace('/*ASSETS*/', () => a).replace('/*BUNDLE*/', () => r.outputFiles[0].text.replace(/<\/script/g, '<\\/script')); fs.mkdirSync('dist', { recursive: true }); fs.writeFileSync('dist/index.html', h); console.log('dist/index.html', (h.length / 1048576).toFixed(2), 'MB');
