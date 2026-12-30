// 担当 P5: 「正解手順の長さ」と、遊ぶ側の難しさの一致を測る。 node run.mjs
import fs from 'node:fs';
import { compile, solve, initial, graph, hitting, symmetric, structure, within, simulate } from './model.mjs';
import { targets, isWin } from '../../src/rules.mjs';
import { decode, dupKey } from '../../src/codec.mjs';
import { rng } from '../../src/common.mjs';
const R = '../../', HERE = new URL('./', import.meta.url).pathname, SEED = 557005, t00 = performance.now();
const rd = (v, k = 3) => v == null || !isFinite(v) ? null : +v.toFixed(k);
const med = (a, p = .5) => { a = a.slice().sort((x, y) => x - y); if (!a.length) return null; const t = (a.length - 1) * p, i = Math.floor(t); return a[i] + (a[Math.min(i + 1, a.length - 1)] - a[i]) * (t - i); };
const mean = a => a.reduce((x, y) => x + y, 0) / a.length, gmean = a => Math.exp(mean(a.map(Math.log)));
const ranks = a => { const o = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = new Array(a.length); for (let i = 0; i < o.length;) { let j = i; while (j < o.length && o[j][0] === o[i][0]) j++; for (let k = i; k < j; k++) r[o[k][1]] = (i + j - 1) / 2; i = j; } return r; };
const pear = (x, y) => { const mx = mean(x), my = mean(y); let a = 0, b = 0, c = 0; x.forEach((v, i) => { a += (v - mx) * (y[i] - my); b += (v - mx) ** 2; c += (y[i] - my) ** 2; }); return b && c ? a / Math.sqrt(b * c) : null; };
const spear = (x, y) => pear(ranks(x), ranks(y));
const group = (rows, f) => { const m = new Map(); for (const r of rows) { const k = f(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; };
// 層 (同じ L など) の中だけで見た順位相関: 層ごとに順位を0..1にそろえて中心化し、まとめて相関をとる
const withinS = (rows, strat, a, b) => { const X = [], Y = []; for (const g of group(rows, strat).values()) { if (g.length < 5) continue; const n = g.length, x = ranks(g.map(a)), y = ranks(g.map(b)); x.forEach((v, i) => { X.push(v / (n - 1) - .5); Y.push(y[i] / (n - 1) - .5); }); } return pear(X, Y); };

// ---- 1. 全合格盤面の指標 ------------------------------------------------
const boards = [], conf = { a: 0, b: 0 };
let cappedN = 0, asym = 0, maxRes = 0, Lbad = 0;
for (const m of 'ab') for (const l of fs.readFileSync(R + `data/boards_${m}.jsonl`, 'utf8').trim().split('\n')) {
  const b = JSON.parse(l); if (!b.ok) continue; conf[m]++;
  const cb = compile(b), g = graph(cb); if (g.capped) { cappedN++; throw new Error('状態が多すぎる: 試行の代用が必要'); }
  if (!symmetric(g)) asym++;
  const one = new Float64Array(g.n).fill(1), pw = (k, A) => Float64Array.from(A, v => k ** v);
  const s = structure(g); if (s.L !== b.len) Lbad++;
  const rand = hitting(g, one, () => 1);
  const fwd = hitting(g, pw(2, g.X), () => 2 ** g.W);                       // 主: うさぎの前線が1列進むごとに選びやすさ2倍
  const fwd4 = hitting(g, pw(4, g.X), () => 4 ** g.W);                      // 強め: 4倍
  const plank = hitting(g, pw(2, g.M), (u, e) => 2 ** (g.M[u] + g.dm[e]));  // 別の定義: 板そのものを前へ運ぶほど選びやすい
  const see = hitting(g, one, () => 1e9);                                   // でたらめ。ただし次の1手で渡れるときは必ず渡る
  maxRes = Math.max(maxRes, rand.res, fwd.res, fwd4.res, plank.res, see.res);
  const r = rng(SEED + boards.length), nb = simulate(g, r, 200, 20000, true, rand.c); // 直前の手をすぐ戻さない子 (200回の試行)
  const P = within(g, rand.c, rand.D, 10);
  const moved = new Set(b.solution.map(x => x[0]));
  let spare = 0; for (let i = 0; i < b.planks.length; i++) { const v = solve(compile({ ...b, planks: b.planks.filter((_, j) => j !== i) })); if (v.solvable && v.length === b.len) spare++; }
  boards.push({ m, i: b.i, steps: b.steps, cls: b.cls, key: dupKey(b), ...s, n: g.n, wins: g.wins, bfs: b.states, Er: rand.h, Ef: fwd.h, Ef4: fwd4.h, Ep: plank.h, Es: see.h, En: nb.mean, EnSe: nb.se, EnC: nb.cens, p10: P[9], pL: P[s.L - 1],
    unused: b.planks.length - moved.size, spare, planks: b.planks.length, rocks: b.rocks.length, river: b.planks.filter(p => p.at !== 'S').length, size: 'SML'.indexOf(b.cls) });
}
// 収録1,272盤面との対応 (番号 = play/index.html?b=番号、0始まり)
const codes = fs.readFileSync(R + 'play/boards.js', 'utf8').match(/`([^`]*)`/)[1].split('\n');
const pack = JSON.parse(fs.readFileSync(R + 'data/shipped.json')), fromA = new Set(pack.a), byKey = new Map(); for (const b of boards) if (!byKey.has(b.m + b.key)) byKey.set(b.m + b.key, b);
const ship = codes.map((c, no) => { const d = decode(c), m = fromA.has(c) ? 'a' : 'b', b = byKey.get(m + dupKey(d.board)); if (!b || b.L !== d.solution.length) throw new Error('対応が取れない ' + c); b.no = no; return b; });

// ---- 2. 検算 ------------------------------------------------------------
const check = {};
{ // (i) 小さい盤面で行列を直接解いて照合
  let worst = 0, k = 0;
  for (const b of ship) { if (b.no % 9) continue; const cb = compile(decode(codes[b.no]).board), g = graph(cb); if (g.n > 120) continue; k++;
    for (const [f, fw, ref] of [[() => 1, 1, b.Er], [u => 2 ** g.X[u], 2 ** g.W, b.Ef]]) {
      const n = g.n, A = Array.from({ length: n }, (_, i) => { const a = new Float64Array(n + 1); a[i] = 1; a[n] = 1; return a; });
      for (let u = 0; u < n; u++) { let tot = 0; for (let e = g.ptr[u]; e < g.ptr[u + 1]; e++) tot += g.mul[e] * (g.to[e] < 0 ? fw : f(g.to[e])); for (let e = g.ptr[u]; e < g.ptr[u + 1]; e++) if (g.to[e] >= 0) A[u][g.to[e]] -= g.mul[e] * f(g.to[e]) / tot; }
      for (let c = 0; c < n; c++) { let p = c; for (let r = c; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < n; r++) if (r !== c && A[r][c]) { const q = A[r][c] / A[c][c]; for (let j = c; j <= n; j++) A[r][j] -= q * A[c][j]; } }
      worst = Math.max(worst, Math.abs(A[0][n] / A[0][0] - ref) / ref); } }
  check.dense = { boards: k, worstRelError: worst };
}
{ // (ii) グラフを使わず、rules.mjs の合法手だけで板を1枚ずつ区別して遊ばせる
  const r = rng(SEED), z = []; let bs = 0;
  for (const b of ship) { if (b.no % 32 || b.Er > 150) continue; bs++; const cb = compile(decode(codes[b.no]).board); let s = 0, q = 0; const T = 200;
    for (let t = 0; t < T; t++) { let st = initial(cb), k = 0; while (!isWin(cb, st)) { const mv = []; for (let i = 0; i < cb.lens.length; i++) for (const x of targets(cb, st, i)) mv.push([i, x]); const [i, x] = r.pick(mv); const pos = st.pos.slice(); pos[i] = x.to; st = { pos, at: x.side }; k++; } s += k; q += k * k; }
    const mu = s / T, se = Math.sqrt((q / T - mu * mu) / T); z.push((mu - b.Er) / se); }
  check.directPlay = { boards: bs, trials: 200, meanZ: rd(mean(z)), sdZ: rd(Math.sqrt(mean(z.map(v => v * v)))), maxAbsZ: rd(Math.max(...z.map(Math.abs))) };
}
const extra = { counts_ship: Object.fromEntries(['dropShort', 'dropAny', 'backShort', 'backAny', 'oneWay', 'noMiss'].map(k => [k, ship.filter(b => b[k]).length])),  unused_sameL_samePlanks: Object.fromEntries(Object.entries({ rand: b => b.Er, fwd: b => b.Ef, noback: b => b.En }).map(([t, g]) => [t, rd(withinS(ship, b => b.L * 10 + b.planks, b => b.unused, g))])), bSteps_sameL: Object.fromEntries(Object.entries({ rand: b => b.Er, fwd: b => b.Ef, noback: b => b.En }).map(([t, g]) => [t, rd(withinS(boards.filter(b => b.m === 'b'), b => b.L, b => b.steps, g))])), graphStates: boards.reduce((s, b) => s + b.n, 0), bfsStatesPass: boards.reduce((s, b) => s + b.bfs, 0) };
Object.assign(check, { capped: cappedN, exact: boards.length, asymmetric: asym, maxResidual: maxRes, lengthMismatch: Lbad, noBackTrialsCensored: boards.reduce((s, b) => s + b.EnC, 0), noBackMedianRelSE: rd(med(boards.map(b => b.EnSe / b.En))), noBackMaxRelSE: rd(Math.max(...boards.map(b => b.EnSe / b.En))) });

// ---- 3. L との順位相関 (収録1,272) -------------------------------------
const M = { 'でたらめ期待手数': b => b.Er, '前向き期待手数': b => b.Ef, '前向き(強め4倍)': b => b.Ef4, '板を前へ運ぶ子': b => b.Ep, 'でたらめ+勝ちは見逃さない': b => b.Es, '直前を戻さない子(試行)': b => b.En, 'でたらめ10手以内に渡れる率': b => b.p10,
  'でたらめと前向きの幾何平均': b => Math.sqrt(b.Er * b.Ef), '最短解の数': b => b.nShort, '最初の1手の選択肢': b => b.nFirst, '最初の1手の正解率': b => b.goodShare, '動かさない板(保存解)': b => b.unused, 'なくても手数が同じ板': b => b.spare, '前線が下がる手が必要(最短解)': b => +b.dropShort, '前線が下がる手が必要(どの道でも)': b => +b.dropAny, '板を手前へ動かす手が必要(最短解)': b => +b.backShort, '板を手前へ動かす手が必要(どの道でも)': b => +b.backAny,
  '前線が進まない手の数(最短解で最少)': b => b.stall, '状態数(全体)': b => b.n, 'BFSで見た状態数': b => b.bfs, '最も遠い状態の距離': b => b.maxD, '板の枚数': b => b.planks, '川にある板': b => b.river, '岩の数': b => b.rocks, '盤の大きさ': b => b.size };
const T = { rand: b => b.Er, fwd: b => b.Ef, fwd4: b => b.Ef4, plank: b => b.Ep, see: b => b.Es, noback: b => b.En };
const L = b => b.L, corr = {};
for (const k in M) corr[k] = { withL: rd(spear(ship.map(L), ship.map(M[k]))), sameL_vs_rand: rd(withinS(ship, L, M[k], T.rand)), sameL_vs_fwd: rd(withinS(ship, L, M[k], T.fwd)), sameL_vs_fwd4: rd(withinS(ship, L, M[k], T.fwd4)), sameL_vs_plank: rd(withinS(ship, L, M[k], T.plank)), sameL_vs_noback: rd(withinS(ship, L, M[k], T.noback)), sameL_vs_see: rd(withinS(ship, L, M[k], T.see)) };
for (const k in corr) { const c = corr[k]; const v = [c.sameL_vs_fwd4, c.sameL_vs_plank, c.sameL_vs_noback, c.sameL_vs_see].map(Math.abs).filter(x => x < 1); c.meanAbs_4others = rd(mean(v)); /* 自分自身 (=1) は除く */ }
// 対数期待手数のばらつきを、何で説明できるか (最小二乗の決定係数)
const ols = (X, y) => { const p = X[0].length, A = Array.from({ length: p }, () => new Float64Array(p + 1)); X.forEach((x, i) => { for (let a = 0; a < p; a++) { for (let b = 0; b < p; b++) A[a][b] += x[a] * x[b]; A[a][p] += x[a] * y[i]; } }); for (let a = 0; a < p; a++) A[a][a] += 1e-9; for (let c = 0; c < p; c++) { let q = c; for (let r = c; r < p; r++) if (Math.abs(A[r][c]) > Math.abs(A[q][c])) q = r; [A[c], A[q]] = [A[q], A[c]]; for (let r = 0; r < p; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let j = c; j <= p; j++) A[r][j] -= f * A[c][j]; } } const w = A.map((r, i) => r[p] / r[i]), my = mean(y); let e = 0, t = 0; X.forEach((x, i) => { e += (y[i] - x.reduce((s, v, a) => s + v * w[a], 0)) ** 2; t += (y[i] - my) ** 2; }); return 1 - e / t; };
const dumL = b => [1, 2, 3, 4, 5, 6, 7].map(v => +(b.L === v)), r2 = {};
for (const [k, f] of Object.entries({ 'Lだけ': b => [], 'L+盤の大きさ': b => [+(b.size === 1), +(b.size === 2)], 'L+最初の正解率': b => [Math.log(b.goodShare)], 'L+状態数': b => [Math.log(b.n)], 'L+BFS状態数': b => [Math.log(b.bfs)], 'L+最短解の数': b => [Math.log(b.nShort)], 'L+最初の選択肢': b => [Math.log(b.nFirst)], 'L+状態数+最短解の数': b => [Math.log(b.n), Math.log(b.nShort)], 'L+状態数+最初の正解率': b => [Math.log(b.n), Math.log(b.goodShare)], 'L+でたらめ期待手数': b => [Math.log(b.Er)], 'L+前向き期待手数': b => [Math.log(b.Ef)] })) r2[k] = Object.fromEntries(Object.entries(T).map(([t, g]) => [t, rd(ols(ship.map(b => [...dumL(b), ...f(b)]), ship.map(b => Math.log(g(b)))))]));
r2['状態数だけ'] = Object.fromEntries(Object.entries(T).map(([t, g]) => [t, rd(ols(ship.map(b => [1, Math.log(b.n)]), ship.map(b => Math.log(g(b)))))]));

// ---- 4. 同じ L の中のばらつき ------------------------------------------
const pick = b => ({ no: b.no, m: b.m, cls: b.cls, L: b.L, Erand: rd(b.Er, 1), Efwd: rd(b.Ef, 1), Enoback: rd(b.En, 1), p10: rd(b.p10), nShort: b.nShort, dropShort: b.dropShort, nFirst: b.nFirst, good: b.good, unused: b.unused, spare: b.spare, states: b.n, code: codes[b.no] });
const byL = {};
for (const [l, g] of [...group(ship, L)].sort((a, b) => a[0] - b[0])) {
  const o = { boards: g.length }; for (const t in T) { const v = g.map(T[t]); o[t] = { min: rd(Math.min(...v), 1), p10: rd(med(v, .1), 1), median: rd(med(v), 1), p90: rd(med(v, .9), 1), max: rd(Math.max(...v), 1) }; }
  o.p10_median = rd(med(g.map(b => b.p10))); o.nFirst_median = med(g.map(b => b.nFirst)); o.goodShare_median = rd(med(g.map(b => b.goodShare))); o.oneShortest = rd(g.filter(b => b.nShort === 1).length / g.length); o.dropShort = rd(mean(g.map(b => +b.dropShort))); o.dropAny = rd(mean(g.map(b => +b.dropAny))); o.backShort = rd(mean(g.map(b => +b.backShort))); o.backAny = rd(mean(g.map(b => +b.backAny))); o.oneWay = g.filter(b => b.oneWay).length; o.noMiss = g.filter(b => b.noMiss).length; o.stallMean = rd(mean(g.map(b => b.stall)), 2); o.unusedShare = rd(mean(g.map(b => +(b.unused > 0)))); o.spareShare = rd(mean(g.map(b => +(b.spare > 0))));
  // 代表: でたらめ・前向き・直前を戻さない の3つの期待手数の順位の平均で選ぶ
  const rk = ['rand', 'fwd', 'noback'].map(t => ranks(g.map(T[t]))), s = g.map((b, i) => [rk[0][i] + rk[1][i] + rk[2][i], b]).sort((x, y) => x[0] - y[0]);
  o.easiest = s.slice(0, 3).map(x => pick(x[1])); o.hardest = s.slice(-3).reverse().map(x => pick(x[1])); byL[l] = o;
}
// 手数の少ない盤面のほうが難しい「追い越し」の割合 (全ての組)
const overtakes = {}; for (const t in T) { overtakes[t] = {}; for (const d of [1, 2, 3, 4]) { let c = 0, k = 0; for (const p of ship) for (const q of ship) if (q.L - p.L === d) { k++; if (T[t](p) > T[t](q)) c++; } overtakes[t]['L差' + d] = rd(c / k); } }
const medL = t => Object.fromEntries(Object.entries(byL).map(([l, o]) => [l, o[t].median]));
const cross = {}; for (const t of ['rand', 'fwd', 'noback', 'see']) { const m = medL(t); cross[t] = { L1_over_medL3: ship.filter(b => b.L === 1 && T[t](b) > m[3]).length, L1_over_medL5: ship.filter(b => b.L === 1 && T[t](b) > m[5]).length, L1_over_medL2: ship.filter(b => b.L === 1 && T[t](b) > m[2]).length, L1: ship.filter(b => b.L === 1).length, L5p_under_medL4: ship.filter(b => b.L >= 5 && T[t](b) < m[4]).length, L5p_under_medL3: ship.filter(b => b.L >= 5 && T[t](b) < m[3]).length, L5p_under_medL2: ship.filter(b => b.L >= 5 && T[t](b) < m[2]).length, L5p_under_medL1: ship.filter(b => b.L >= 5 && T[t](b) < m[1]).length, L5p: ship.filter(b => b.L >= 5).length }; }
const outliers = (() => { const r = medL('rand'), f = medL('fwd'), nb = medL('noback'); return { L1_hard_rand_gt_medL3: ship.filter(b => b.L === 1 && b.Er > r[3]).sort((p, q) => q.Er - p.Er).map(b => b.no), L1_hard_fwd_gt_medL3: ship.filter(b => b.L === 1 && b.Ef > f[3]).sort((p, q) => q.Ef - p.Ef).map(b => b.no), L5p_easy_rand_lt_medL3: ship.filter(b => b.L >= 5 && b.Er < r[3]).sort((p, q) => p.Er - q.Er).map(b => b.no), L5p_noMiss: ship.filter(b => b.L >= 5 && b.noMiss).map(b => b.no), noMissByMethod: { a: ship.filter(b => b.noMiss && b.m === 'a').length, b: ship.filter(b => b.noMiss && b.m === 'b').length } }; })();
// 各 L で、1つ上の L の中央値より難しい / 1つ下の L の中央値より易しい盤面の割合
const misfit = {}; for (const t of ['rand', 'fwd', 'noback']) { const m = medL(t); let hi = 0, lo = 0, h = 0, l = 0; for (const b of ship) { if (b.L < 7) { h++; hi += T[t](b) > m[b.L + 1]; } if (b.L > 1) { l++; lo += T[t](b) < m[b.L - 1]; } } misfit[t] = { harderThanNextMedian: rd(hi / h), easierThanPrevMedian: rd(lo / l) }; }
// ゲームの5段 (1,2,3,4,5手以上) と、同じ枚数で期待手数順に切った5段のずれ
const tier = b => Math.min(5, b.L), tiers = {};
for (const t of ['rand', 'fwd', 'noback']) { const cnt = [1, 2, 3, 4, 5].map(k => ship.filter(b => tier(b) === k).length), o = ship.slice().sort((p, q) => T[t](p) - T[t](q)); let k = 0, c = 0, same = 0, two = 0; o.forEach(b => { while (c === cnt[k]) { k++; c = 0; } c++; const d = Math.abs(k + 1 - tier(b)); same += d === 0; two += d >= 2; }); tiers[t] = { same: rd(same / ship.length), offBy2plus: rd(two / ship.length) }; }
const currentOrder = Object.fromEntries(Object.entries(T).map(([t, g]) => [t, { overall: rd(spear(ship.map(b => b.no), ship.map(g))), sameL: rd(withinS(ship, L, b => b.no, g)) }]));
// ゲームは段の先頭12盤面から選ぶ。その12盤面の難しさ
const first12 = Object.fromEntries([1, 2, 3, 4, 5].map(k => { const g = ship.filter(b => tier(b) === k), f = g.slice(0, 12); return [k, { all: { Erand: rd(med(g.map(b => b.Er)), 1), Efwd: rd(med(g.map(b => b.Ef)), 1) }, first12: { Erand: rd(med(f.map(b => b.Er)), 1), Efwd: rd(med(f.map(b => b.Ef)), 1) } }]; }));

// ---- 5. (a) と (b) ------------------------------------------------------
function compareAB(rows, strat) { // 同じ層の中で a÷b の幾何平均比と、a のほうが難しい確率。区間は層内ブートストラップ、p は層内の並べ替え
  const st = [...group(rows, strat).values()].map(g => [g.filter(b => b.m === 'a'), g.filter(b => b.m === 'b')]).filter(([a, b]) => a.length >= 3 && b.length >= 3), out = { strata: st.length, na: st.reduce((s, x) => s + x[0].length, 0), nb: st.reduce((s, x) => s + x[1].length, 0) };
  const r = rng(SEED + 1);
  for (const t of ['rand', 'fwd', 'fwd4', 'plank', 'noback', 'see']) {
    const V = st.map(([a, b]) => [a.map(x => Math.log(T[t](x))), b.map(x => Math.log(T[t](x)))]);
    const d = V => { let s = 0, w = 0; for (const [a, b] of V) { const k = a.length * b.length / (a.length + b.length); s += k * (mean(a) - mean(b)); w += k; } return s / w; };
    const auc = V => { let s = 0, w = 0; for (const [a, b] of V) { const k = a.length * b.length / (a.length + b.length), q = ranks([...a, ...b]); let u = 0; for (let i = 0; i < a.length; i++) u += q[i]; s += k * (u - a.length * (a.length - 1) / 2) / (a.length * b.length); w += k; } return s / w; };
    const obs = d(V), bs = [], re = a => a.map(() => r.pick(a)); for (let i = 0; i < 1000; i++) bs.push(d(V.map(([a, b]) => [re(a), re(b)])));
    let ext = 0; for (let i = 0; i < 1000; i++) if (Math.abs(d(V.map(([a, b]) => { const x = r.shuffle([...a, ...b]); return [x.slice(0, a.length), x.slice(a.length)]; }))) >= Math.abs(obs)) ext++;
    out[t] = { ratio_a_over_b: rd(Math.exp(obs)), ci95: [rd(Math.exp(med(bs, .025))), rd(Math.exp(med(bs, .975)))], probAharder: rd(auc(V)), p: rd((ext + 1) / 1001) };
  }
  return out;
}
const ab = { pass: { raw: compareAB(boards, () => 0), sameL: compareAB(boards, L), sameL_size: compareAB(boards, b => b.L + b.cls), sameL_size_river: compareAB(boards, b => b.L + b.cls + b.river) }, ship: { raw: compareAB(ship, () => 0), sameL: compareAB(ship, L), sameL_size: compareAB(ship, b => b.L + b.cls), sameL_size_river: compareAB(ship, b => b.L + b.cls + b.river) } };
for (const [k, f] of Object.entries({ 'L1-2': b => b.L <= 2, 'L3': b => b.L === 3, 'L4-7': b => b.L >= 4 })) { ab['pass_' + k] = compareAB(boards.filter(f), L); ab['pass_size_' + k] = compareAB(boards.filter(f), b => b.L + b.cls); ab['ship_size_' + k] = compareAB(ship.filter(f), b => b.L + b.cls); }
ab.byLength = {}; for (const [l, g] of [...group(boards, L)].sort((a, b) => a[0] - b[0])) ab.byLength[l] = Object.fromEntries(['a', 'b'].map(m => { const x = g.filter(b => b.m === m); return [m, { boards: x.length, Erand: rd(med(x.map(T.rand)), 1), Efwd: rd(med(x.map(T.fwd)), 1), Enoback: rd(med(x.map(T.noback)), 1), nFirst: med(x.map(b => b.nFirst)), goodShare: rd(mean(x.map(b => b.goodShare))), nShort: rd(mean(x.map(b => b.nShort)), 2), dropShort: rd(mean(x.map(b => +b.dropShort))), unused: rd(mean(x.map(b => b.unused)), 2), states: med(x.map(b => b.n)) }]; }));
const feats = { L: b => b.L, Erand: T.rand, Efwd: T.fwd, Enoback: T.noback, p10: b => b.p10, nFirst: b => b.nFirst, goodShare: b => b.goodShare, nShort: b => b.nShort, dropShort: b => +b.dropShort, dropAny: b => +b.dropAny, backShort: b => +b.backShort, backAny: b => +b.backAny, unused: b => b.unused, unusedAny: b => +(b.unused > 0), spare: b => b.spare, spareAny: b => +(b.spare > 0), states: b => b.n, river: b => b.river, planks: b => b.planks };
ab.features = Object.fromEntries(Object.entries(feats).map(([k, f]) => { const o = {}; for (const m of 'ab') { const v = boards.filter(b => b.m === m).map(f); o[m] = { mean: rd(mean(v)), median: rd(med(v)) }; } let s = 0, w = 0; for (const g of group(boards, L).values()) { const a = g.filter(b => b.m === 'a').map(f), b = g.filter(b => b.m === 'b').map(f); if (a.length < 3 || b.length < 3) continue; const c = a.length * b.length / (a.length + b.length); s += c * (mean(a) - mean(b)); w += c; } o.sameL_diff_a_minus_b = rd(s / w); return [k, o]; }));

// ---- 6. 書き出し --------------------------------------------------------
const res = JSON.parse(fs.readFileSync(R + 'data/results.json'));
const rows = ['a', 'b'].map(m => { const s = res[m], g = boards.filter(b => b.m === m), o = { name: m === 'a' ? 'ランダム+局所制約 (本計測の盤面を再利用)' : '逆向き生成 (本計測の盤面を再利用)', method: m, n: s.n, pass: g.length, ship: s.ship, meanLen: rd(mean(g.map(L))), hist: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(l => [l, g.filter(b => b.L === l).length])), ge3: s.shipGe3, ge5: s.shipGe5, attemptsMean: s.attempts.mean, statesTotal: s.states.total, statesMax: s.states.max, capped: s.capped, genMs: null, verMs: null, graphStatesTotal: g.reduce((x, b) => x + b.n, 0), graphStatesMax: Math.max(...g.map(b => b.n)), Erand_median: rd(med(g.map(T.rand)), 1), Efwd_median: rd(med(g.map(T.fwd)), 1), Enoback_median: rd(med(g.map(T.noback)), 1), Erand_gmean: rd(gmean(g.map(T.rand)), 1), Efwd_gmean: rd(gmean(g.map(T.fwd)), 1) }; if (s.bound) Object.assign(o, { stepsMean: s.bound.meanSteps, boundViolations: s.bound.violations, tight: s.bound.tight }); return o; });
const out = { id: 'P5', title: '最短手数と、遊ぶ側の難しさの一致', conditions: { seed: SEED, boards: '本計測の合格盤面 (a)371 (b)1000 = 全数。収録1,272はその部分集合。抽出なし', models: { rand: '合法手 (板1枚×置き先1か所) を等確率', fwd: '手を打った後のうさぎの前線 (歩いて行ける最も右の列) を X として、選びやすさ 2^X に比例', fwd4: '同 4^X', plank: '板の中心が前へ1列動くごとに選びやすさ2倍 (岸に置いた板は0列)', see: '等確率。ただし次の1手で渡れるときは必ず渡る', noback: '等確率。ただし直前の状態へ戻る手は、ほかに手がないときだけ (200回の試行)' }, exact: 'noback 以外は吸収マルコフ連鎖を全盤面で厳密に解いた (試行での代用 0 枚)', boardNumber: 'play/index.html?b=番号 (0始まり)' }, rows, check, corr, r2_logE: r2, byL, overtakes, cross, misfit, outliers, extra, tiers, currentOrder, first12, ab,
  perBoard: { columns: ['no', 'm', 'cls', 'L', 'Erand', 'Efwd', 'Enoback', 'states', 'nShort', 'dropShort', 'nFirst', 'good', 'unused', 'spare'], data: ship.map(b => [b.no, b.m, b.cls, b.L, rd(b.Er, 1), rd(b.Ef, 1), rd(b.En, 1), b.n, b.nShort, +b.dropShort, b.nFirst, b.good, b.unused, b.spare]) }, totalMs: Math.round(performance.now() - t00) };
fs.writeFileSync(HERE + 'result.json', JSON.stringify(out, null, 1).replace(/\[\n\s+(\d+),\n\s+"([ab])",[^\]]*\]/g, s => s.replace(/\n\s*/g, '')));
console.log('完了', out.totalMs, 'ms'); console.log(JSON.stringify(check));
