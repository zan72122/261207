// 実測1：初期密度 × 反復回数ごとの「歩ける広さ」「行き止まり」「迷いやすさ」
// 使い方: node tools/sweep.mjs [盤面数=400] [w=30] [h=22] [密度の範囲 .28-.42 など] … 範囲をつけると、その分だけ測って前の結果に足す
//         node tools/sweep.mjs near [盤面数=2000] w h 密度 反復 … 1つの設定と隣（密度±.02、反復±1）を、同じ乱数の盤面どうしで比べる。差と95%の幅
// *Se は標準誤差（平均は SD/√n、中央値と90%点は盤面のブートストラップ400回）。出力先は RES=フォルダ で変えられる
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { writeFileSync, readFileSync, existsSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
import { measure, wander } from '../src/gen/metrics.js'; import { generateCA, rng32 } from '../src/gen/ca.js';
const P = Array.from({ length: 15 }, (_, i) => +(0.28 + i * 0.02).toFixed(2)), IT = [0, 1, 2, 3, 4, 5, 6, 8];
const RES = process.env.RES ? process.env.RES + '/' : fileURLToPath(new URL('../results/', import.meta.url)), sortN = a => [...a].sort((x, y) => x - y), qt = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))] || 0, mean = a => a.reduce((x, y) => x + y, 0) / a.length;
/** f(選んだ番号の列) を、盤面の取りかたを B 回変えて計算する */
const boot = (n, B, f) => { const r = rng32(4242), v = []; for (let b = 0; b < B; b++) { const ix = new Int32Array(n); for (let i = 0; i < n; i++) ix[i] = r() * n; v.push(f(ix)); } return sortN(v); };
const sdev = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
/** 1つの盤面。lost をつけると迷い倍率も */
function board(w, h, p, iters, i, lost) {
  const g = generateCA({ w, h, p, iters, seed: i * 7919 + 13 }), m = measure(g, w, h); if (!lost || m.main <= 0.05) return m;
  // 迷いやすさ。目当ては行き止まり4つまで＋足りない分は遠い所
  const it = [...m.deadCells].sort((a, b) => b.back - a.back).slice(0, 4).map(d => d.cell); const r = i * 31 + 5; let k = 0; while (it.length < 4 && k < 400) { const c = Math.floor(((Math.sin(r + k++) + 1) / 2) * m.grid.length); if (!m.grid[c] && m.dist[c] > m.span * 0.35 && !it.includes(c)) it.push(c); }
  const v = wander(m.grid, w, h, m.start, it, i + 1); m.lost = v.ratio; m.steps = v.steps; return m;
}
function save(f, J) { const { rows, near, ...head } = J; writeFileSync(f, JSON.stringify({ ...head, rows, ...(near && { near }) }).replace(/},{"p"/g, '},\n{"p"')); }
if (isMainThread && process.argv[2] === 'near') {
  const [n, w, h, p, it] = process.argv.slice(3).map(Number), t0 = performance.now(), set = [[p, it], [+(p - .02).toFixed(2), it], [+(p + .02).toFixed(2), it], [p, it - 1], [p, it + 1]], K = 4, got = set.map(() => []);
  await Promise.all(Array.from({ length: K }, (_, k) => new Promise((ok, ng) => { const W = new Worker(fileURLToPath(import.meta.url), { workerData: { near: set, n, w, h, k, K } }); W.on('message', m => m.forEach((r, s) => r.forEach(v => (got[s][v[0]] = v)))); W.on('exit', ok); W.on('error', ng); })));
  // 列：1 広さ, 2 行き止まり, 3 ひとつながり, 4 道幅, 5 迷い倍率, 6 歩数。盤面が狭すぎて歩けないもの（迷い倍率なし）は、組ごと除く
  const col = (s, c, ix) => { const a = []; for (const i of ix) if (got[s][i][5] !== null && got[0][i][5] !== null) a.push(got[s][i][c]); return a; }, all = Int32Array.from({ length: n }, (_, i) => i);
  const F = { main: [1, mean], dead: [2, mean], single: [3, mean], width: [4, mean], lost: [5, a => qt(sortN(a), .5)], lost90: [5, a => qt(sortN(a), .9)], steps: [6, a => qt(sortN(a), .5)] }, r3 = v => +v.toFixed(3);
  const rows = set.map(([pp, ii], s) => { const o = { p: pp, iters: ii }; for (const [k, [c, f]] of Object.entries(F)) { const v = f(col(s, c, all)); o[k] = { v: r3(v) }; if (['main', 'dead', 'width'].includes(k)) o[k].sd = r3(sdev(col(s, c, all))); if (s) { const B = boot(n, 400, ix => f(col(s, c, ix)) - f(col(0, c, ix))); o[k].diff = r3(v - f(col(0, c, all))); o[k].ci = [r3(B[9]), r3(B[389])]; } else { const B = boot(n, 400, ix => f(col(0, c, ix))); o[k].ci = [r3(B[9]), r3(B[389])]; } } if (s) { let a = 0, b = 0; for (let i = 0; i < n; i++) { const x = got[s][i][5], y = got[0][i][5]; if (x === null || y === null) continue; b++; if (x > y) a++; } o.lostMoreShare = r3(a / b); } return o; });
  const f = RES + `sweep_${w}x${h}.json`, J = existsSync(f) ? JSON.parse(readFileSync(f)) : { w, h, rows: [] }; J.near = { boards: n, note: '同じ種の盤面どうしの差（隣 − 採用）。ci は95%の幅、sd は盤面ごとのばらつき。lostMoreShare は隣のほうが迷った盤面の割合', rows }; save(f, J);
  for (const o of rows) console.log(o.p, o.iters, Object.keys(F).map(k => `${k} ${o[k].v}${o[k].diff !== undefined ? ` (${o[k].diff > 0 ? '+' : ''}${o[k].diff} [${o[k].ci}])` : ` [${o[k].ci}]`}`).join(' | '), o.lostMoreShare ?? ''); console.log('秒', ((performance.now() - t0) / 1000).toFixed(1));
} else if (isMainThread) {
  const n = +(process.argv[2] || 400), w = +(process.argv[3] || 30), h = +(process.argv[4] || 22), t0 = performance.now();
  const [lo, hi] = (process.argv[5] || '0-1').split('-').map(Number), jobs = []; for (const p of P) if (p >= lo && p <= hi) for (const it of IT) jobs.push([p, it]); const res = []; const K = 4;
  await Promise.all(Array.from({ length: K }, (_, k) => new Promise((ok, ng) => { const W = new Worker(fileURLToPath(import.meta.url), { workerData: { jobs: jobs.filter((_, i) => i % K === k), n, w, h } }); W.on('message', m => res.push(...m)); W.on('exit', ok); W.on('error', ng); })));
  res.sort((a, b) => a.p - b.p || a.iters - b.iters);
  const f = RES + `sweep_${w}x${h}.json`, J = process.argv[5] && existsSync(f) ? JSON.parse(readFileSync(f)) : null, same = J && J.boards === n; if (same) { const now = new Set(res.map(r => r.p)); res.push(...J.rows.filter(r => !now.has(r.p))); res.sort((a, b) => a.p - b.p || a.iters - b.iters); }
  save(f, { w, h, boards: n, rule: '4-5', minBack: 3, seconds: +((same ? J.seconds : 0) + (performance.now() - t0) / 1000).toFixed(1), ...(J?.near && { near: J.near }), rows: res });
  const show = (k, f) => { console.log('\n' + k + '\n   p \\ it ' + IT.map(i => String(i).padStart(6)).join('')); for (const p of P) if (res.some(r => r.p === p)) console.log('  ' + p.toFixed(2) + '    ' + IT.map(i => f(res.find(r => r.p === p && r.iters === i)[k]).padStart(6)).join('')); };
  show('main', v => (v * 100).toFixed(0) + '%'); show('dead', v => v.toFixed(2)); show('single', v => (v * 100).toFixed(0) + '%'); show('width', v => v.toFixed(1)); show('narrow', v => (v * 100).toFixed(0) + '%'); show('lost', v => v.toFixed(1)); show('span', v => v.toFixed(0)); show('loops', v => v.toFixed(1));
  console.log('秒', ((performance.now() - t0) / 1000).toFixed(1));
} else if (workerData.near) {
  const { near, n, w, h, k, K } = workerData; parentPort.postMessage(near.map(([p, it]) => { const a = []; for (let i = k; i < n; i += K) { const m = board(w, h, p, it, i, true); a.push([i, m.main, m.dead, m.comps === 1 ? 1 : 0, m.width, m.lost ?? null, m.steps ?? null]); } return a; }));
} else {
  const { jobs, n, w, h } = workerData, out = [];
  for (const [p, iters] of jobs) {
    const s = { main: 0, open: 0, dead: 0, single: 0, comps: 0, width: 0, narrow: 0, span: 0, loops: 0 }, lost = [], steps = [], deads = [], mains = [], widths = [];
    for (let i = 0; i < n; i++) { // 迷いやすさは盤面の1/4で
      const m = board(w, h, p, iters, i, i % 4 === 0); for (const k of Object.keys(s)) if (k !== 'single') s[k] += m[k] ?? 0; s.single += m.comps === 1 ? 1 : 0; deads.push(m.dead); mains.push(m.main); widths.push(m.width); if (m.lost !== undefined) { lost.push(m.lost); steps.push(m.steps); }
    }
    for (const k of Object.keys(s)) s[k] = +(s[k] / n).toFixed(4); const L = lost.length, bt = (a, q) => +sdev(boot(L, 400, ix => qt(sortN(Array.from(ix, i => a[i])), q))).toFixed(3), se = a => +(sdev(a) / Math.sqrt(n)).toFixed(4), sl = sortN(lost), sm = sortN(mains);
    out.push({ p, iters, ...s, deadSd: +sdev(deads).toFixed(2), main10: +sm[Math.floor(n * 0.1)].toFixed(3), main90: +sm[Math.floor(n * 0.9)].toFixed(3), lost: +qt(sl, .5).toFixed(2), lost90: +qt(sl, .9).toFixed(2), steps: +qt(sortN(steps), .5).toFixed(1), lostN: L, mainSe: se(mains), deadSe: se(deads), widthSe: se(widths), singleSe: +Math.sqrt(s.single * (1 - s.single) / n).toFixed(4), lostSe: L ? bt(lost, .5) : 0, lost90Se: L ? bt(lost, .9) : 0 });
  }
  parentPort.postMessage(out);
}
