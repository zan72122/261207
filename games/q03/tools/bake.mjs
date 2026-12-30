// 部品ごとに並列で焼く。使い方: node tools/bake.mjs [焼き直す名前の正規表現]。ほかは前回の結果を使う。
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { pack } from './sdf.mjs';
const FILES = ['./models/princess.mjs', './models/world.mjs'], tasks = {};
for (const f of FILES) if (existsSync(new URL(f, import.meta.url))) Object.assign(tasks, (await import(f)).TASKS);
if (!isMainThread) {
  parentPort.on('message', n => { const { pos, nor, col, idx } = tasks[n](); parentPort.postMessage({ n, m: { pos, nor, col, idx } }); });
} else {
  const dir = new URL('../.cache/parts/', import.meta.url), t0 = Date.now(); mkdirSync(dir, { recursive: true });
  const re = process.argv[2] ? new RegExp(process.argv[2]) : /./, file = n => new URL(n + '.json', dir), all = {};
  const todo = Object.keys(tasks).filter(n => re.test(n) || !existsSync(file(n))), queue = todo.slice();
  await Promise.all([...Array(Math.min(4, queue.length))].map(() => new Promise((ok, ng) => {
    const w = new Worker(fileURLToPath(import.meta.url)), next = () => queue.length ? w.postMessage(queue.shift()) : (w.terminate(), ok());
    w.on('message', ({ n, m }) => { for (const k of ['pos', 'nor', 'col']) m[k] = m[k].map(v => +v.toFixed(5)); writeFileSync(file(n), JSON.stringify(m)); console.log(n.padEnd(10), m.pos.length / 3, 'v', m.idx.length / 3, 't'); next(); }); w.on('error', ng); next();
  })));
  for (const n of Object.keys(tasks)) all[n] = JSON.parse(readFileSync(file(n)));
  const z = deflateRawSync(pack(all), { level: 9 }); writeFileSync(new URL('../.cache/baked.bin', import.meta.url), z);
  console.log('baked', todo.length, 'deflate', (z.length / 1e6).toFixed(2), 'MB', Date.now() - t0, 'ms');
}
