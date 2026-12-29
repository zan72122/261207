// 使い方: node build.mjs <esbuild と three@0.169.0 を入れた node_modules の場所>
// src/ の各ファイルと three.js を1つの index.html にまとめる。
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), mods = resolve(process.argv[2] || 'node_modules'), esbuild = createRequire(mods + '/x.js')('esbuild');
const run = async o => (await esbuild.build({ bundle: true, write: false, format: 'iife', target: 'safari15', charset: 'utf8', logLevel: 'warning', nodePaths: [mods], ...o })).outputFiles[0].text;
const three = await run({ entryPoints: [here + '/three-entry.js'], globalName: 'THREE', minify: true });
const game = await run({ entryPoints: [here + '/main.js'], plugins: [{ name: 'three-global', setup(b) { b.onResolve({ filter: /^three$/ }, () => ({ path: 'three', namespace: 'g' })); b.onLoad({ filter: /.*/, namespace: 'g' }, () => ({ contents: 'module.exports=THREE' })); } }] });
const lic = '<!-- three.js r169 (MIT License)\n' + readFileSync(mods + '/three/LICENSE', 'utf8').trim() + '\n-->';
const safe = s => s.replace(/<\/script/gi, '<\\/script');
const html = readFileSync(here + '/template.html', 'utf8').replace('<!--SCRIPTS-->', () => lic + '\n<script>\n' + safe(three) + '</script>\n<script>\n' + safe(game) + '</script>').trimEnd();
writeFileSync(here + '/../index.html', html); console.log('index.html', (html.length / 1024).toFixed(0) + 'KB', html.endsWith('</html>'));
