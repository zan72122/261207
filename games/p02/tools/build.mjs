// src を 1 本にまとめて dist へ。assets はそのまま写す
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), out = path.join(root, 'dist'); fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: [path.join(root, 'src/main.js')], bundle: true, format: 'esm', target: ['safari15.4', 'chrome100'], minify: !process.argv.includes('--dev'), outfile: path.join(out, 'game.js'), legalComments: 'linked', logLevel: 'warning' });
{ // 許諾文も配布物に入れる
  const f = path.join(out, 'game.js.LEGAL.txt'); let t = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; for (const n of ['three', 'fflate']) t += `\n\n==== ${n} ====\n` + fs.readFileSync(n === 'fflate' ? path.join(root, 'tools/licenses/fflate.txt') : path.join(root, 'node_modules', n, 'LICENSE'), 'utf8'); fs.writeFileSync(f, t); }
fs.copyFileSync(path.join(root, 'src/index.html'), path.join(out, 'index.html'));
// 群れの計測ページ（実機で測るためのもの）
fs.mkdirSync(path.join(out, 'bench'), { recursive: true }); await build({ entryPoints: [path.join(root, 'bench/page.js')], bundle: true, format: 'esm', target: ['safari15.4', 'chrome100'], minify: true, outfile: path.join(out, 'bench/bench.js'), logLevel: 'warning' }); fs.copyFileSync(path.join(root, 'bench/index.html'), path.join(out, 'bench/index.html'));
console.log('dist', fs.readdirSync(out).join(' '), (fs.statSync(path.join(out, 'game.js')).size / 1024).toFixed(0) + 'KB');
