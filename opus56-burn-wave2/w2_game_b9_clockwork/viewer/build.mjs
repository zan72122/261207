// build.mjs — 画面側を一つの js にまとめて dist へ（素材は dist/assets に別ファイル）
import { build } from 'esbuild'; import { copyFileSync } from 'fs'; import { dirname, join } from 'path'; import { fileURLToPath } from 'url';
const H = dirname(fileURLToPath(import.meta.url)), D = join(H, '..', 'dist');
const r = await build({ entryPoints: [join(H, 'src/main.js')], bundle: true, minify: process.argv[2] !== 'dev', format: 'esm', target: 'safari16', outfile: join(D, 'game.js'), nodePaths: (process.env.NODE_PATH || '').split(':').filter(Boolean), metafile: true, legalComments: 'none', loader: { '.glsl': 'text' } });
copyFileSync(join(H, 'src/index.html'), join(D, 'index.html')); console.log('game.js', (Object.values(r.metafile.outputs)[0].bytes / 1024).toFixed(0) + ' KB');
