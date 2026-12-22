// 使い方: node build.mjs <three と esbuild が入った node_modules のパス>
// src/ をまとめて、外部参照のない1つの index.html にする
import { createRequire } from 'module'; import { readFileSync, writeFileSync } from 'fs'; import { dirname, join } from 'path'; import { fileURLToPath } from 'url';
const here = dirname(fileURLToPath(import.meta.url)), nm = process.argv[2] || join(here, 'node_modules'); const { build } = createRequire(join(nm, 'x.js'))('esbuild');
const opt = { bundle: true, minify: true, format: 'iife', target: 'safari15', write: false, nodePaths: [nm], charset: 'utf8', legalComments: 'none' };
// シェーダー文字列の行頭の空白とコメントを落とす
const w = await build({ ...opt, entryPoints: [join(here, 'worker.js')] }); const m = await build({ ...opt, entryPoints: [join(here, 'main.js')], define: { WORKER_SRC: JSON.stringify(w.outputFiles[0].text) } });
const js = m.outputFiles[0].text.replace(/<\/script/g, '<\\/script'); const html = readFileSync(join(here, 'shell.html'), 'utf8').trimEnd() + '\n<script>\n/* three.js (c) 2010-2025 three.js authors, MIT License */\n' + js.trim() + '\n</script>\n</body>\n</html>\n';
writeFileSync(join(here, '..', 'index.html'), html); console.log('index.html', (html.length / 1024).toFixed(0) + 'KB');
