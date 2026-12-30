// 実測1：初期密度 × 反復回数ごとの「歩ける広さ」「行き止まり」「迷いやすさ」
// 使い方: node tools/sweep.mjs [盤面数=400] [w=30] [h=22]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
import { generateCA } from '../src/gen/ca.js'; import { measure, wander } from '../src/gen/metrics.js';
const P = Array.from({ length: 15 }, (_, i) => +(0.28 + i * 0.02).toFixed(2)), IT = [0, 1, 2, 3, 4, 5, 6, 8];
if (isMainThread) {
  const n = +(process.argv[2] || 400), w = +(process.argv[3] || 30), h = +(process.argv[4] || 22), t0 = performance.now();
  const jobs = []; for (const p of P) for (const it of IT) jobs.push([p, it]); const res = []; const K = 4;
  await Promise.all(Array.from({ length: K }, (_, k) => new Promise((ok, ng) => { const W = new Worker(fileURLToPath(import.meta.url), { workerData: { jobs: jobs.filter((_, i) => i % K === k), n, w, h } }); W.on('message', m => res.push(...m)); W.on('exit', ok); W.on('error', ng); })));
  res.sort((a, b) => a.p - b.p || a.iters - b.iters);
  writeFileSync(new URL(`../results/sweep_${w}x${h}.json`, import.meta.url), JSON.stringify({ w, h, boards: n, rule: '4-5', minBack: 3, seconds: +((performance.now() - t0) / 1000).toFixed(1), rows: res }, null, 0).replace(/},/g, '},\n'));
  const show = (k, f) => { console.log('\n' + k + '\n   p \\ it ' + IT.map(i => String(i).padStart(6)).join('')); for (const p of P) console.log('  ' + p.toFixed(2) + '    ' + IT.map(i => f(res.find(r => r.p === p && r.iters === i)[k]).padStart(6)).join('')); };
  show('main', v => (v * 100).toFixed(0) + '%'); show('dead', v => v.toFixed(2)); show('single', v => (v * 100).toFixed(0) + '%'); show('width', v => v.toFixed(1)); show('narrow', v => (v * 100).toFixed(0) + '%'); show('lost', v => v.toFixed(1)); show('span', v => v.toFixed(0)); show('loops', v => v.toFixed(1));
  console.log('秒', ((performance.now() - t0) / 1000).toFixed(1));
} else {
  const { jobs, n, w, h } = workerData, out = [];
  for (const [p, iters] of jobs) {
    const s = { main: 0, open: 0, dead: 0, single: 0, comps: 0, width: 0, narrow: 0, span: 0, loops: 0 }, lost = [], deads = [], mains = []; let bad = 0;
    for (let i = 0; i < n; i++) {
      const g = generateCA({ w, h, p, iters, seed: i * 7919 + 13 }), m = measure(g, w, h); for (const k of Object.keys(s)) if (k !== 'single') s[k] += m[k] ?? 0; s.single += m.comps === 1 ? 1 : 0; deads.push(m.dead); mains.push(m.main);
      if (i % 4 === 0 && m.main > 0.05) { // 迷いやすさは盤面の1/4で。目当ては行き止まり4つまで＋足りない分は遠い所
        const it = m.deadCells.sort((a, b) => b.back - a.back).slice(0, 4).map(d => d.cell); const r = i * 31 + 5; let k = 0; while (it.length < 4 && k < 400) { const c = Math.floor(((Math.sin(r + k++) + 1) / 2) * m.grid.length); if (!m.grid[c] && m.dist[c] > m.span * 0.35 && !it.includes(c)) it.push(c); }
        const v = wander(m.grid, w, h, m.start, it, i + 1); lost.push(v.ratio);
      }
    }
    for (const k of Object.keys(s)) s[k] = +(s[k] / n).toFixed(4); lost.sort((a, b) => a - b); mains.sort((a, b) => a - b); const sd = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); };
    out.push({ p, iters, ...s, deadSd: +sd(deads).toFixed(2), main10: +mains[Math.floor(n * 0.1)].toFixed(3), main90: +mains[Math.floor(n * 0.9)].toFixed(3), lost: +(lost[lost.length >> 1] || 0).toFixed(2), lost90: +(lost[Math.floor(lost.length * 0.9)] || 0).toFixed(2) });
  }
  parentPort.postMessage(out);
}
