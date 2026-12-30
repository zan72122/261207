// node tools/build.mjs <dir with node_modules/{three,esbuild,fflate}> [--release]  -> game.js  (--release also writes assets/*.bin.gz and makes the page load those)
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
const rel = process.argv.includes('--release'), nm = path.resolve(process.argv[2] || '.'), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const esbuild = createRequire(nm + '/x.js')('esbuild');
const out = rel ? root + '/game.js' : (process.env.OUT || root + '/game.js');
const r = await esbuild.build({ entryPoints: [root + '/src/main.js'], bundle: true, minify: rel, sourcemap: rel ? false : 'inline', format: 'iife', target: 'safari15', outfile: out, nodePaths: [nm + '/node_modules'], legalComments: 'none', logLevel: 'error', define: { P08_GZ: String(rel) }, banner: { js: '/* p08 - bundles three.js (MIT, (c) three.js authors) and fflate (MIT, (c) Arjun Barrett) */' }, metafile: true });
console.log(Object.entries(r.metafile.outputs).map(([k, v]) => k + ' ' + (v.bytes / 1024 | 0) + ' KB').join('\n'));
if (rel) for (const f of fs.readdirSync(root + '/assets').filter(f => f.endsWith('.bin') && !f.startsWith('_'))) { const z = zlib.gzipSync(fs.readFileSync(root + '/assets/' + f), { level: 9 }); fs.writeFileSync(root + '/assets/' + f + '.gz', z); console.log(f, z.length); }
