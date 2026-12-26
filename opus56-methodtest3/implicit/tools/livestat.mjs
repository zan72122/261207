// ブラウザの中の抽出（WASM）の三角形数と時間を、溶け具合ごとに測る
import { createRequire } from 'module'; import path from 'path'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch(); const p = await b.newPage(); await p.goto('file://' + path.resolve(import.meta.dirname, '../viewer/index.src.html')).catch(() => {});
const fs = await import('fs'); const w = fs.readFileSync(path.resolve(import.meta.dirname, '../viewer/live.wasm')).toString('base64');
for (const k of [0, .5, 1, 2.4]) console.log('k', k, await p.evaluate(async ([w, k]) => { const m = await WebAssembly.instantiate(Uint8Array.from(atob(w), (c) => c.charCodeAt(0))); const x = m.instance.exports; const T = []; let n = 0; for (let i = 0; i < 24; i++) { const a = performance.now(); n += x.run(i * .13, 1, k, 0.0058, -.92, -.2, .3) / 3; T.push(performance.now() - a); } T.sort((a, b) => a - b); return { 三角形の平均: Math.round(n / 24), 中央値ms: +T[12].toFixed(1), 最大ms: +T[23].toFixed(1), 場の計算: x.evals() }; }, [w, k]));
await b.close();
