// 完成品 dist/ を作る（app.js と decode.js をまとめ、index.html を写す）。資材は dist/assets に置いてある物を使う
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const R = path.resolve(import.meta.dirname, '..'), D = path.join(R, 'dist'); fs.mkdirSync(D, { recursive: true });
const o = { bundle: true, minify: !process.argv.includes('--dev'), format: 'iife', target: ['safari15'], charset: 'utf8', legalComments: 'none' };
await Promise.all([build({ ...o, entryPoints: [path.join(R, 'src/main.js')], outfile: path.join(D, 'app.js') }), build({ ...o, entryPoints: [path.join(R, 'src/base/decode.worker.js')], outfile: path.join(D, 'decode.js') })]);
fs.copyFileSync(path.join(R, 'src/index.html'), path.join(D, 'index.html')); console.log('app.js', fs.statSync(path.join(D, 'app.js')).size, 'decode.js', fs.statSync(path.join(D, 'decode.js')).size);
