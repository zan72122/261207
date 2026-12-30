// 公開用の dist/ を作る：JS を1つにまとめ、assets と並べる
import { build } from 'esbuild'; import fs from 'fs'; import path from 'path';
const root = path.resolve(new URL('..', import.meta.url).pathname), dist = root + '/dist'; fs.mkdirSync(dist, { recursive: true });
await build({ entryPoints: { game: root + '/src/main.js', ...(fs.existsSync(root + '/src/lab.js') ? { lab: root + '/src/lab.js' } : {}) }, bundle: true, minify: !process.argv.includes('--dev'), format: 'esm', target: 'es2022', outdir: dist, legalComments: 'none', logLevel: 'warning' });
for (const f of ['index.html', 'lab.html', 'game.css']) if (fs.existsSync(root + '/src/' + f)) fs.copyFileSync(root + '/src/' + f, dist + '/' + f);
let t = 0; const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = d + '/' + e.name; if (e.isDirectory()) walk(p); else t += fs.statSync(p).size; } }; walk(dist); console.log('dist', (t / 1048576).toFixed(2), 'MB');
