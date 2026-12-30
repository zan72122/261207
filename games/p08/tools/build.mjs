// node tools/build.mjs <dir that holds node_modules/three, esbuild, fflate>  -> game.js
import { createRequire } from 'module'; import path from 'path'; import { fileURLToPath } from 'url';
const nm = path.resolve(process.argv[2] || '.'), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const esbuild = createRequire(nm + '/x.js')('esbuild');
const r = await esbuild.build({ entryPoints: [root + '/src/main.js'], bundle: true, minify: true, format: 'iife', target: 'safari15', outfile: root + '/game.js', nodePaths: [nm + '/node_modules'], legalComments: 'none', banner: { js: '/* p08 - bundles three.js (MIT, (c) three.js authors) and fflate (MIT, (c) Arjun Barrett) */' }, metafile: true });
console.log(Object.entries(r.metafile.outputs).map(([k, v]) => k + ' ' + (v.bytes / 1024 | 0) + ' KB').join('\n'));
