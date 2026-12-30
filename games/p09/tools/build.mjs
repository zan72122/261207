// 1ファイルのHTMLにまとめる（外部通信なし）。node tools/build.mjs [main|bench|view]
import { build } from 'esbuild'; import fs from 'fs';
const T = { main: ['src/main.js', 'index.html', 'くものうえの いちば'], bench: ['src/bench.js', 'bench.html', 'p09 bench'], view: ['src/view.js', '.cache/view.html', 'view'] };
const which = process.argv.slice(2); const lic = fs.readFileSync('node_modules/three/LICENSE', 'utf8');
for (const k of which.length ? which : ['main', 'bench']) {
  const [src, out, title] = T[k]; const r = await build({ entryPoints: [src], bundle: true, minify: true, write: false, format: 'iife', target: 'safari15', loader: { '.bin': 'binary' }, legalComments: 'none' });
  const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
  fs.writeFileSync(out, `<!doctype html>\n<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><title>${title}</title>\n<style>*{margin:0;touch-action:none;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}html,body{position:fixed;inset:0;overflow:hidden;overscroll-behavior:none;background:#f3dccb}canvas{display:block;width:100%;height:100%}</style></head><body>\n<script>/* three.js\n${lic}*/\n${js}</script></body></html>\n`); console.log(out, (fs.statSync(out).size / 1e6).toFixed(2), 'MB');
}
