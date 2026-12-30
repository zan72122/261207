// node tools/build.mjs : src → dist/game.js（three.js r160 を同梱）
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), NM = process.env.P04_NM || '/tmp/claude-0/s/536156171213/scratchpad/npm/node_modules'; const req = createRequire(NM + '/x.js'); const esbuild = req('esbuild');
const dist = path.join(here, '../dist'); fs.mkdirSync(dist, { recursive: true });
const r = await esbuild.build({ entryPoints: [path.join(here, '../src/main.js')], bundle: true, minify: !process.argv.includes('--dev'), format: 'esm', target: 'safari16', outfile: path.join(dist, 'game.js'), nodePaths: [NM], legalComments: 'none', metafile: true });
if (fs.existsSync(path.join(here, '../src/index.html'))) fs.copyFileSync(path.join(here, '../src/index.html'), path.join(dist, 'index.html'));
console.log('game.js', Math.round(fs.statSync(path.join(dist, 'game.js')).size / 1024), 'KB');
