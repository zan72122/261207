// 使い方: node bake.mjs <node_modules の場所> [shapes|clouds|all]
// 形と雲をこまかく計算して assets/ に書き出す（Chromium を使う）。雲は数分かかる。
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';
import { game, three } from './build.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), here = dirname(fileURLToPath(import.meta.url)), out = here + '/../assets', what = process.argv[3] || 'all'; mkdirSync(out, { recursive: true });
const T = await three(), args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], open = async (html, js) => { const b = await chromium.launch({ args }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.stack)); await p.setContent(html); for (const s of js) await p.addScriptTag({ content: s }); return { b, p }; };
if (what !== 'clouds') {
  const { b, p } = await open('<canvas id="c"></canvas><div id="load"></div><script>window.__bake={}</script>', [T, await game('bake-entry.js'), await game('main.js')]); await p.waitForFunction('window.__game && __game.state().stage!=="load"', null, { timeout: 240000 });
  const r = await p.evaluate('__pack()'); await b.close(); console.log(r.info.map(x => x.join(' ')).join('\n')); writeFileSync(out + '/shapes.js', '(self.N01||={}).shapes={list:' + JSON.stringify(r.list) + ',data:"' + deflateRawSync(Buffer.from(r.data, 'base64'), { level: 9 }).toString('base64') + '"};\n');
}
if (what !== 'shapes') {
  const J = await game('bake-entry.js'), tiles = [], todo = Array.from({ length: 16 }, (_, i) => i); let last = null;
  await Promise.all([0, 1, 2].map(async k => { const { b, p } = await open('', [T, J]); while (todo.length) { const i = todo.shift(), t = Date.now(); tiles.push(await p.evaluate(i => __cloud(i), i)); console.log('雲', i, Date.now() - t, 'ms'); } if (last) await last.b.close(); last = { b, p }; void k; }));
  tiles.sort((a, b) => a.i - b.i); const img = await last.p.evaluate(([t, q]) => __sheet(t, q), [tiles, [.8, .8, .9]]); await last.b.close(); writeFileSync(out + '/clouds.js', '(self.N01||={}).clouds={rect:' + JSON.stringify(tiles.map(t => t.rect)) + ',img:' + JSON.stringify(img) + '};\n'); console.log(img.map(s => (s.length / 1024 | 0) + 'KB').join(' '));
}
