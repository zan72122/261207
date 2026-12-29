// 使い方: node build.mjs <esbuild と three@0.169.0 を入れた node_modules の場所>
// index.html と js/three.js・js/game.js を作る。形と雲を変えた時は先に bake.mjs で assets/ を作り直す。
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
const here = dirname(fileURLToPath(import.meta.url)), out = here + '/..', mods = resolve(process.argv[2] || 'node_modules'), esbuild = createRequire(mods + '/x.js')('esbuild');
const run = async o => (await esbuild.build({ bundle: true, write: false, format: 'iife', target: 'safari15', charset: 'utf8', logLevel: 'warning', nodePaths: [mods], ...o })).outputFiles[0].text;
const glob = { name: 'three-global', setup(b) { b.onResolve({ filter: /^three$/ }, () => ({ path: 'three', namespace: 'g' })); b.onLoad({ filter: /.*/, namespace: 'g' }, () => ({ contents: 'module.exports=THREE' })); } };
export const three = () => run({ entryPoints: [here + '/three-entry.js'], globalName: 'THREE', minify: true }), game = f => run({ entryPoints: [here + '/' + f], plugins: [glob] });
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(out + '/js', { recursive: true });
  const lic = '/* three.js r169 (MIT License)\n' + readFileSync(mods + '/three/LICENSE', 'utf8').trim() + '\n*/\n';
  writeFileSync(out + '/js/three.js', lic + await three()); writeFileSync(out + '/js/game.js', await game('main.js')); writeFileSync(out + '/index.html', readFileSync(here + '/template.html', 'utf8').trimEnd());
  let sum = 0, gz = 0; for (const f of ['index.html', 'js/three.js', 'js/game.js', 'assets/shapes.js', 'assets/clouds.js']) { let b; try { b = readFileSync(out + '/' + f); } catch { console.log(f, 'なし'); continue; } const z = gzipSync(b).length; sum += b.length; gz += z; console.log(f, (b.length / 1024).toFixed(0) + 'KB', 'gzip', (z / 1024).toFixed(0) + 'KB'); } console.log('合計', (sum / 1024).toFixed(0) + 'KB', 'gzip', (gz / 1024).toFixed(0) + 'KB');
}
