// P1: 板の枚数と長さの配分を振る。 node run.mjs  (引数なしで全部を再現し result.json を書く)
import fs from 'node:fs';
const REPO = '../../src/', HERE = new URL('./', import.meta.url).pathname;
const repo = f => import(REPO + f);
const { CLASSES, opts, rng } = await repo('common.mjs');
const { genRandom, connectedOK } = await repo('gen_random.mjs');
const { genReverse } = await repo('gen_reverse.mjs');
const { compile } = await repo('rules.mjs');
const { solve } = await repo('solver.mjs');
const { normalize, dupKey } = await repo('codec.mjs');

// 長さの配分を変える版: リポジトリのファイルを写し、common.mjs の plankLen の1行だけを差し替える。ほかは1文字も変えない。
fs.mkdirSync(HERE + 'mix', { recursive: true });
for (const f of ['gen_random.mjs', 'gen_reverse.mjs', 'rules.mjs']) fs.copyFileSync(REPO + f, HERE + 'mix/' + f);
const line = 'return u < 0.35 ? 1 : u < 0.8 ? 2 : 3; };', src = fs.readFileSync(REPO + 'common.mjs', 'utf8');
if (src.split(line).length !== 2) throw new Error('plankLen の行が見つからない');
fs.writeFileSync(HERE + 'mix/common.mjs', src.replace(line, 'if (opts.seq) return opts.seq[opts.at++ % opts.seq.length]; return u < opts.mix[0] ? 1 : u < opts.mix[1] ? 2 : 3; };'));
const M = await import('./mix/common.mjs'), MA = await import('./mix/gen_random.mjs'), MB = await import('./mix/gen_reverse.mjs');
opts.feasible = M.opts.feasible = true; M.opts.mix = [0.35, 0.8];
// opts.seq = 板の長さをその組に固定する (drawSpec は1回に「板の枚数」ぶんだけ plankLen を呼ぶので、順に返せば必ずその組になる)

const SEED = 557001, N = 500, T0 = Date.now(), laps = {}; let tl = T0;
const lap = k => { const t = Date.now(); laps[k] = (t - tl) / 1000; tl = t; };
const SIZES = { '5x4': CLASSES.M, '6x5': CLASSES.L }, PLANKS = [1, 2, 3, 4, 5];
const MIX = { base: [0.35, 0.45, 0.20], short: [0.70, 0.20, 0.10], long: [0.10, 0.30, 0.60] };
const sum = a => a.reduce((x, y) => x + y, 0), mean = a => a.length ? sum(a) / a.length : null, r3 = x => x == null || !isFinite(x) ? null : +x.toFixed(4);
const hist = a => a.reduce((o, v) => (o[v] = (o[v] || 0) + 1, o), {});

function batch(gen, seed, n) {
  const r = rng(seed), cpu = () => { const c = process.cpuUsage(); return (c.user + c.system) / 1000; }; let t = cpu();
  const g = []; for (let i = 0; i < n; i++) g.push(gen(r, 'X'));
  const genMs = cpu() - t; t = cpu(); // 混雑の影響を減らすため CPU 時間で測る (参考値)
  const v = g.map(x => solve(compile(x.board = normalize(x.board)))); // 探索上限は solve の既定値
  const verMs = cpu() - t, seen = new Set();
  const rows = g.map((x, i) => {
    const { solvable, capped, length, states } = v[i]; let ship = false;
    if (solvable && length >= 1 && length <= 8) { const k = dupKey(x.board); if (!seen.has(k)) { seen.add(k); ship = true; } }
    return { ok: solvable, capped, len: length, states, ship, attempts: x.attempts, steps: x.steps, lens: x.spec.lens, rocks: x.board.rocks.length, onRiver: x.board.planks.filter(p => p.at !== 'S').length, conn: connectedOK(compile(x.board)), sig: x.board };
  });
  return { rows, genMs, verMs };
}
function summary(name, method, { rows, genMs, verMs }, extra = {}) {
  const ok = rows.filter(r => r.ok), ng = rows.filter(r => !r.ok), ship = rows.filter(r => r.ship), S = sum(rows.map(r => r.states)), A = sum(rows.map(r => r.attempts));
  const band = ship.filter(r => r.len >= 2 && r.len <= 5).length, ge3 = ship.filter(r => r.len >= 3).length, ge5 = ship.filter(r => r.len >= 5).length;
  const all = rows.flatMap(r => r.lens), o = { name, method, ...extra, n: rows.length, pass: ok.length, passRate: r3(ok.length / rows.length), ship: ship.length, meanLen: r3(mean(ok.map(r => r.len))), hist: hist(ok.map(r => r.len)), ge3, ge5,
    band25: band, attemptsMean: r3(A / rows.length), attemptsTotal: A, attemptsMax: Math.max(...rows.map(r => r.attempts)), statesTotal: S, statesMax: Math.max(...rows.map(r => r.states)), statesMeanPass: r3(mean(ok.map(r => r.states))), statesMeanFail: r3(mean(ng.map(r => r.states))), capped: rows.filter(r => r.capped).length,
    statesPerBand25: r3(S / band), attemptsPerBand25: r3(A / band), band25PerBoard: r3(band / rows.length), statesPerGe5: r3(S / ge5), attemptsPerGe5: r3(A / ge5),
    failDisconnected: ng.filter(r => !r.conn).length, failOnlySearch: ng.filter(r => r.conn).length, connRate: r3(rows.filter(r => r.conn).length / rows.length),
    lenShare: [1, 2, 3].map(l => r3(all.filter(x => x === l).length / all.length)), rocksMean: r3(mean(rows.map(r => r.rocks))), onRiverMean: r3(mean(rows.map(r => r.onRiver))), dup: ok.filter(r => r.len >= 1 && r.len <= 8).length - ship.length, over8: ok.filter(r => r.len > 8).length, genMs: r3(genMs), verMs: r3(verMs) };
  if (method === 'b') {
    const by = {}; for (const r of ok) { const k = by[r.steps] ??= { n: 0, tight: 0 }; k.n++; if (r.len === r.steps) k.tight++; }
    Object.assign(o, { stepsMean: r3(mean(rows.map(r => r.steps))), boundViolations: ok.filter(r => r.len > r.steps).length, tight: ok.filter(r => r.len === r.steps).length, tightRate: r3(ok.filter(r => r.len === r.steps).length / ok.length), shrink: r3(mean(ok.map(r => r.len)) / mean(ok.map(r => r.steps))), bySteps: by });
  }
  return o;
}
function repl(z, p, m, s) { // 種ごとの集計 s をまとめる
  const rg = f => { const v = s.map(f).filter(x => x != null); return v.length ? [r3(Math.min(...v)), r3(Math.max(...v))] : null; }, tot = f => sum(s.map(f));
  const o = { size: z, planks: p, method: m, seeds: s.length, passRate: r3(tot(x => x.pass) / (N * SEEDS.length)), passRange: rg(x => x.passRate), meanLen: r3(tot(x => x.meanLen * x.pass) / tot(x => x.pass)), connRate: r3(mean(s.map(x => x.connRate))), band25PerBoard: r3(tot(x => x.band25) / (N * SEEDS.length)), ge5PerBoard: r3(tot(x => x.ge5) / (N * SEEDS.length)),
    statesPerBand25: r3(tot(x => x.statesTotal) / tot(x => x.band25)), statesPerBand25Range: rg(x => x.statesPerBand25), attemptsPerBand25: r3(tot(x => x.attemptsTotal) / tot(x => x.band25)), attemptsPerBand25Range: rg(x => x.attemptsPerBand25), statesPerGe5: r3(tot(x => x.statesTotal) / tot(x => x.ge5)), statesPerGe5Range: rg(x => x.statesPerGe5), attemptsPerGe5: r3(tot(x => x.attemptsTotal) / tot(x => x.ge5)), statesMax: Math.max(...s.map(x => x.statesMax)), capped: tot(x => x.capped), dupRate: r3(tot(x => x.dup) / tot(x => x.pass)), genMs: r3(tot(x => x.genMs)), verMs: r3(tot(x => x.verMs)), _s: s };
  if (m !== 'a') Object.assign(o, { tightRate: r3(tot(x => x.tight) / tot(x => x.pass)), tightRange: rg(x => x.tightRate), stepsMean: r3(mean(s.map(x => x.stepsMean))), shrink: r3(tot(x => x.meanLen * x.pass) / tot(x => x.stepsMean * x.pass)), boundViolations: tot(x => x.boundViolations), bySteps: s.reduce((o, x) => { for (const [k, v] of Object.entries(x.bySteps)) { const q = o[k] ??= { n: 0, tight: 0 }; q.n += v.n; q.tight += v.tight; } return o; }, {}) });
  return o;
}
const cls = (base, p, T) => ({ ...base, planks: [p, p], ...(T ? { T } : {}) });
const out = { id: 'P1', title: '板の枚数と長さの配分を振る', conditions: { seed: SEED, n: N, sizes: { '5x4': '岩6〜8 T3〜6', '6x5': '岩8〜11 T4〜8' }, planks: PLANKS, feasible: true, cap: 300000, mix: MIX }, rows: [] };

// JIT の温め
for (const g of [genRandom, genReverse, MA.genRandom, MB.genReverse]) { CLASSES.X = M.CLASSES.X = cls(SIZES['6x5'], 3); batch(g, 1, 300); }

// 1) 本条件: リポジトリの生成器そのまま。大きさ × 枚数 × 方式
const main = {};
for (const [z, base] of Object.entries(SIZES)) for (const p of PLANKS) for (const [m, g] of [['a', genRandom], ['b', genReverse]]) {
  CLASSES.X = cls(base, p); const b = batch(g, SEED, N); main[z + p + m] = JSON.stringify(b.rows.slice(0, 100).map(r => r.sig));
  out.rows.push(summary(`${z} 板${p}`, m, b, { part: 'main', size: z, planks: p, mix: 'base' }));
}
lap('main');
// 2) 長さの配分 (写した版)。base は 1) と同じ盤面になることを確かめるためだけに回す
let same = 0;
for (const [z, base] of Object.entries(SIZES)) for (const p of PLANKS.slice(1)) for (const [k, w] of Object.entries(MIX)) for (const [m, g] of [['a', MA.genRandom], ['b', MB.genReverse]]) {
  M.opts.mix = k === 'base' ? [0.35, 0.8] : [w[0], w[0] + w[1]]; M.CLASSES.X = cls(base, p); const b = batch(g, SEED, k === 'base' ? 100 : N); // 乱数は順に使うので、先頭100盤面が一致すれば同じ生成器
  if (k === 'base') { if (JSON.stringify(b.rows.map(r => r.sig)) !== main[z + p + m]) throw new Error('写した版が元と一致しない'); same++; continue; }
  out.rows.push(summary(`${z} 板${p} 配分${k}`, m, b, { part: 'mix', size: z, planks: p, mix: k }));
}
out.copyCheck = { conditionsIdentical: same, boardsEach: 100 }; M.opts.mix = [0.35, 0.8]; lap('mix');
// 3) (b) の狙いの手数を 2 に固定 (戻す手数は 2〜5 になる)。5歳児向けの帯だけを狙う設定
// 6×5 の板1枚は長さ1しか残らず (7 を割り切る長さは1だけ)、渡るのに最低6手かかる。戻す手数の上限5では永久に生成できないので外す。
const noT2 = (z, p) => z === '6x5' && p === 1;
for (const [z, base] of Object.entries(SIZES)) for (const p of PLANKS) {
  if (noT2(z, p)) continue;
  CLASSES.X = cls(base, p, [2, 2]); out.rows.push(summary(`${z} 板${p} 狙い2手`, 'b', batch(genReverse, SEED, N), { part: 'T2', size: z, planks: p, mix: 'base' }));
}
lap('T2');
// 3b) 逆に狙いの手数を上げたら (b) は長い盤面を作れるか
for (const [z, base] of Object.entries(SIZES)) for (const p of [4, 5]) for (const T of [8]) {
  CLASSES.X = cls(base, p, [T, T]); out.rows.push(summary(`${z} 板${p} 狙い${T}手`, 'b', batch(genReverse, SEED, N), { part: 'Tup', size: z, planks: p, mix: 'base', T }));
}
lap('Tup');
// 4) 種を変えた繰り返し: 1) と 3) を別の5種で。結論が種1つの偶然でないかを見る
const SEEDS = Array.from({ length: 5 }, (_, j) => SEED + 1 + j), pool = {};
out.replicates = { seeds: SEEDS, nPerSeed: N, rows: [] };
for (const [z, base] of Object.entries(SIZES)) for (const p of PLANKS) for (const [m, g, T] of [['a', genRandom], ['b', genReverse], ['bT2', genReverse, [2, 2]]]) {
  if (noT2(z, p) || (m === 'bT2' && p > 3)) continue; // 6×5 の板1枚は 2〜5手が作れないので本条件だけ
  CLASSES.X = cls(base, p, T);
  const s = SEEDS.map(q => { const b = batch(g, q, N); if (m !== 'bT2') (pool[z + m] ??= []).push(...b.rows); return summary('', m[0], b); });
  out.replicates.rows.push(repl(z, p, m, s));
}
// (a) と (b) を同じ種どうしで比べ、(a) のほうが安かった種の数を数える
out.crossover = [];
for (const z of Object.keys(SIZES)) for (const p of PLANKS) {
  if (noT2(z, p)) continue;
  const f = m => out.replicates.rows.find(r => r.size === z && r.planks === p && r.method === m), a = f('a'), o = { size: z, planks: p };
  for (const m of p > 3 ? ['b'] : ['b', 'bT2']) for (const k of ['statesPerBand25', 'attemptsPerBand25', 'statesPerGe5', 'attemptsPerGe5']) o[`aCheaperSeeds_vs_${m}_${k}`] = a._s.filter((x, i) => (x[k] ?? Infinity) < (f(m)._s[i][k] ?? Infinity)).length;
  out.crossover.push(o);
}
lap('replicates');
// 4b) 板の組を固定した比較 (引き直しで組の割合がずれる影響を消す)、および 2) で (a) が並んだ配分の確かめ。どちらも5種
out.fixed = [];
const FIX = [];
for (const z of Object.keys(SIZES)) for (const q of [[1, 2, 3], [1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 1, 2]]) FIX.push([z, q.join(''), q.length, { seq: q }]);
for (const p of [4, 5]) FIX.push(['5x4', '配分short', p, { mix: MIX.short }]);
for (const [z, name, p, { seq, mix }] of FIX) {
  M.CLASSES.X = cls(SIZES[z], p); M.opts.seq = seq; M.opts.mix = mix ? [mix[0], mix[0] + mix[1]] : [0.35, 0.8];
  const x = [['a', MA.genRandom], ['b', MB.genReverse]].map(([m, g]) => ({ set: name, ...repl(z, p, m, SEEDS.map(q => { M.opts.at = 0; return summary('', m, batch(g, q, N)); })) }));
  for (const k of ['statesPerBand25', 'attemptsPerBand25', 'statesPerGe5']) x[0]['aCheaperSeeds_' + k] = x[0]._s.filter((v, i) => (v[k] ?? Infinity) < (x[1]._s[i][k] ?? Infinity)).length;
  x.forEach(r => delete r._s); out.fixed.push(...x);
}
M.opts.seq = undefined; lap('fixed');
out.replicates.rows.forEach(r => delete r._s);
// 5) 板の組ごとの成績 (4 の (a)(b) を組でまとめる。200盤面以上ある組だけ)
out.byLens = {};
for (const [k, rows] of Object.entries(pool)) {
  const g = {}; for (const r of rows) (g[r.lens.join('')] ??= []).push(r);
  out.byLens[k] = Object.entries(g).filter(([, x]) => x.length >= 200).map(([lens, x]) => { const b = x.filter(r => r.ship && r.len >= 2 && r.len <= 5).length; return { lens, n: x.length, pass: r3(x.filter(r => r.ok).length / x.length), band25: r3(b / x.length), statesPerBand25: r3(sum(x.map(r => r.states)) / b), meanLen: r3(mean(x.filter(r => r.ok).map(r => r.len))), ...(k.endsWith('b') ? { tight: r3(x.filter(r => r.len === r.steps).length / x.length) } : {}) }; }).sort((p, q) => p.statesPerBand25 - q.statesPerBand25);
}
out.laps = laps; out.wallSec = (Date.now() - T0) / 1000;
fs.writeFileSync(HERE + 'result.json', JSON.stringify(out, null, 1));
console.log('秒', out.wallSec, '写しの一致', same, JSON.stringify(laps));
