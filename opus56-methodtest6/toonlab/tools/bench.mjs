// 生成時間とファイル容量の実測。 node tools/bench.mjs [--json 出力先]
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import os from 'node:os';
import { bake, createRecipe, PRESETS } from '../gen/index.js';
import { serve } from './serve.mjs';

const NAMES = process.env.PRESETS_TO_BENCH?.split(',') ?? ['laminated-wood', 'blue-cloth', 'satin-metal'];
const med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
const out = { cpu: os.cpus()[0].model, cores: os.cpus().length, node: process.version, node1: {}, chromium: {}, files: {} };

for (const n of NAMES) {
  bake(PRESETS[n], { size: 256 }); // 最適化コンパイルを済ませる
  out.node1[n] = {};
  for (const size of [512, 1024, 2048]) out.node1[n][size] = Math.round(med(Array.from({ length: size === 2048 ? 3 : 5 }, () => { const t = performance.now(); bake(PRESETS[n], { size }); return performance.now() - t; })));
}

const { chromium } = createRequire(import.meta.url)('playwright');
const { server, url } = await serve();
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`${url}compare/blank.html`);
out.chromium = await page.evaluate(async (names) => {
  const { BakePool, PRESETS } = await import('/gen/index.js');
  const med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  const res = {};
  for (const threads of [1, 4]) {
    const pool = new BakePool(threads);
    for (const n of names) {
      const t0 = performance.now();
      await pool.bake(PRESETS[n], { size: 1024 });
      const first = performance.now() - t0;
      const row = (res[n] ??= {})[`${threads}スレッド`] = { 初回1024: Math.round(first) };
      for (const size of [1024, 2048]) { const a = []; for (let i = 0; i < 3; i += 1) { const t = performance.now(); await pool.bake(PRESETS[n], { size }); a.push(performance.now() - t); } row[size] = Math.round(med(a)); }
    }
    pool.dispose();
  }
  return res;
}, NAMES);
// 基準素材：読み込み + 展開の時間（ローカル配信なので通信時間は含まない）
out.refDecode = await page.evaluate(async (sets) => {
  const res = {};
  for (const [id, files] of Object.entries(sets)) {
    const a = [];
    for (let i = 0; i < 3; i += 1) { const t = performance.now(); await Promise.all(files.map(async (f) => createImageBitmap(await (await fetch(`/compare/refs/${f}?${i}`)).blob()))); a.push(performance.now() - t); }
    res[id] = Math.round(a.sort((x, y) => x - y)[1]);
  }
  return res;
}, Object.groupBy(readdirSync(new URL('../compare/refs/', import.meta.url)).filter((f) => f.endsWith('.jpg')), (f) => f.split('_')[0]));
await browser.close(); server.close();

const root = new URL('../', import.meta.url);
const gen = readdirSync(new URL('gen/', root)).map((f) => readFileSync(new URL(`gen/${f}`, root)));
out.files.生成器一式 = gen.reduce((s, b) => s + b.length, 0);
out.files.生成器一式gzip = gzipSync(Buffer.concat(gen)).length;
for (const n of NAMES) { const p = PRESETS[n]; out.files[`レシピ ${n}`] = Buffer.byteLength(JSON.stringify(p)); out.files[`レシピ ${n}（全項目）`] = Buffer.byteLength(JSON.stringify(createRecipe(p))); }
for (const f of readdirSync(new URL('compare/refs/', root))) if (f.endsWith('.jpg')) out.files[f] = statSync(new URL(`compare/refs/${f}`, root)).size;
console.log(JSON.stringify(out, null, 1));
const i = process.argv.indexOf('--json');
if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify(out, null, 1));
