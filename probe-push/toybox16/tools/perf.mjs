#!/usr/bin/env node
// 重さの目安: 遊んでいる最中の「計算」と「描画命令を出す」時間（画素を塗る時間はGPUしだいなので含まない）
//   node tools/perf.mjs [dist/toybox16.html]
import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'); const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.resolve(root, process.argv[2] || 'dist/toybox16.html'); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 1024 } });
await p.goto(pathToFileURL(file).href + '#manual'); const ids = await p.evaluate(() => TOYBOX.test.ids());
console.log('部屋  計算ms平均/最大  描画命令ms平均/最大  命令数最大');
for (const id of ids) {
  const r = await p.evaluate(id => {
    const T = TOYBOX.test, h = T.make(id, 77), u = [], d = [], q = document.createElement('canvas').getContext('2d'); q.canvas.width = 1366; q.canvas.height = 1024; let ops = 0, n = 0;
    const one = () => { const t = performance.now(); T.step(h, 1); u.push(performance.now() - t); if (n++ % 6 === 0) { const t1 = performance.now(); T.drawOn(h, q); d.push(performance.now() - t1); if (n % 60 === 1) { q.getImageData(0, 0, 1, 1); ops = Math.max(ops, T.ops(h).ops); } } };
    for (let k = 0; k < 16; k++) { const g = T.hint(h); if (g) T.gestureWith(h, g, one); for (let i = 0; i < 40; i++) one(); }
    T.kill(h); const st = a => { a.sort((x, y) => x - y); return [a.reduce((s, v) => s + v, 0) / a.length, a[Math.floor(a.length * .99)]]; }; return { u: st(u), d: st(d), ops };
  }, id);
  console.log(`${id}    ${r.u[0].toFixed(2)} / ${r.u[1].toFixed(2)}      ${r.d[0].toFixed(2)} / ${r.d[1].toFixed(2)}      ${r.ops}`);
}
await b.close();
