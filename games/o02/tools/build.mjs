import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'fs';
import { gzipSync } from 'zlib';
const root = new URL('..', import.meta.url).pathname;
// GLSL の空白を詰める
const glsl = { name: 'glsl', setup(b) { b.onLoad({ filter: /o02\/src\/[a-ln-z][a-z]*\.js$|mats\.js$/ }, (a) => ({ contents: readFileSync(a.path, 'utf8').replace(/\/\*glsl\*\/`([^`]*)`/g, (_, s) => '`' + s.replace(/\/\/.*$/gm, '').replace(/^\s+/gm, '').replace(/[ \t]+/g, ' ') + '`'), loader: 'js' })); } };
await build({ entryPoints: [root + 'src/game.js'], bundle: true, minify: true, format: 'iife', target: 'safari15', outfile: root + 'game.js', plugins: [glsl], legalComments: 'none', charset: 'utf8' });
// 題名：フォントが手もとに無いときは前回の輪郭線を使い回す
const font = process.env.TITLE_FONT, cache = root + 'src/title.svg'; if (font) writeFileSync(cache, (await import('./title.mjs')).title(font));
writeFileSync(root + 'index.html', readFileSync(root + 'src/index.html', 'utf8').replace('<!--TITLE-->', readFileSync(cache, 'utf8')));
for (const f of ['index.html', 'game.js']) { const b = readFileSync(root + f); console.log(f, (b.length / 1024).toFixed(0) + 'KB', 'gzip', (gzipSync(b, { level: 9 }).length / 1024).toFixed(0) + 'KB'); }
