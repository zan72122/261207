// N10: ヒントの遠回りの実測と、直す案の見積もり。 node run.mjs だけで result.json を作る。
import fs from 'node:fs'; import zlib from 'node:zlib';
import { graph } from './graph.mjs'; import { CODE, fn, V, chars, buildMod3 } from './codes.mjs';
const R = '../../';
const { compile, initial, targets, apply, isWin } = await import(R + 'src/rules.mjs');
const { keyOf, solve } = await import(R + 'src/solver.mjs');
const { decode } = await import(R + 'src/codec.mjs');
const { rng, CLASSES, opts } = await import(R + 'src/common.mjs');
const { genRandom } = await import(R + 'src/gen_random.mjs'); const { genReverse } = await import(R + 'src/gen_reverse.mjs');
const SEED = 558010, T0 = performance.now(), ms = {}; let tl = T0; const lap = k => { const t = performance.now(); ms[k + 'Ms'] = Math.round(t - tl); tl = t; };
const r3 = x => x == null || Number.isNaN(x) ? null : +x.toFixed(3), mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const q = (a, p) => { const s = Array.from(a).sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const dist = a => ({ n: a.length, mean: r3(mean(a)), median: q(a, .5), p95: q(a, .95), max: q(a, 1) });
const seedOf = (...p) => p.reduce((h, x) => Math.imul(h ^ x, 16777619) >>> 0, SEED);
const packText = fs.readFileSync(R + 'play/boards.js', 'utf8').match(/`([\s\S]*)`/)[1], codes = packText.split('\n');
const checks = {};

// ---- 盤面ごとの準備 -----------------------------------------------
function prep(cb, solution, g = graph(cb)) {
  const L = solution.length, rem = new Int32Array(g.N).fill(-1), nx = new Int32Array(g.N).fill(-1); let s = initial(cb), x = 0; const route = [0];
  solution.forEach(([i, to], j) => { rem[x] = L - j; s = apply(cb, s, i, to); const y = g.idx.get(keyOf(cb, s)); nx[x] = y; x = y; route.push(y); });
  return { cb, g, L, solution, route, rem, nx }; // rem = 道筋の上での残り手数, nx = 道筋の次の状態
}
const step = (T, y) => { const j = T.indexOf(y); if (j >= 0) T.length = j + 1; else T.push(y); };
// ---- 案内の決め方 (グラフの上の模型)。返り値 = [次の状態, 戻す案内か] --------
const undoCost = (b, T, rem) => { let j = T.length - 1; while (rem[T[j]] < 0) j--; return T.length - 1 - j + rem[T[j]]; };
const P = {
  cur: (b, x, T) => b.rem[x] >= 0 ? [b.nx[x], false] : [T[T.length - 2], true],
  best: (b, x) => { for (const e of b.g.adj[x]) if (b.g.d[e[2]] === b.g.d[x] - 1) return [e[2], false]; },
};
const seenAt = new Int32Array(1 << 16); let stamp = 0;
const look = (D, known) => (b, x, T, st) => {
  const rem = b[known], g = b.g; let m = undoCost(b, T, rem) + .5, v = null; const qx = [x], qd = [0], qf = [-1]; seenAt[x] = ++stamp; let seen = 1;
  for (let h = 0; h < qx.length; h++) for (const e of g.adj[qx[h]]) { const y = e[2]; if (seenAt[y] === stamp) continue; seenAt[y] = stamp; seen++; const f = qf[h] < 0 ? y : qf[h], r = g.win[y] ? 0 : rem[y]; if (r >= 0 && qd[h] + 1 + r < m) { m = qd[h] + 1 + r; v = f; } if (qd[h] + 1 < D) { qx.push(y); qd.push(qd[h] + 1); qf.push(f); } }
  if (st) st.push(seen); return v === null ? [T[T.length - 2], true] : [v, false];
};
P.look1 = look(1, 'rem'); P.look2 = look(2, 'rem'); P.look3 = look(3, 'rem'); P.allShort = look(1, 'remA'); P.near1 = look(1, 'remB'); P.both = look(1, 'remAB');
const NAMES = Object.keys(P);
function follow(b, x, T, pol, log) { let n = 0, u = 0, w = 0; T = T.slice(); while (!b.g.win[x]) { const [y, un] = pol(b, x, T); if (un) { u++; if (b.g.d[x] === 1) w++; } step(T, y); x = y; if (++n > 5000) throw new Error('案内が終わらない'); } return { n, u, w }; }
const bfsStates = (g, x) => { if (g.win[x]) return 1; const Q = [x]; seenAt[x] = ++stamp; let seen = 1; for (let h = 0; h < Q.length; h++) for (const e of g.adj[Q[h]]) { const y = e[2]; if (seenAt[y] === stamp) continue; seenAt[y] = stamp; seen++; if (g.win[y]) return seen; Q.push(y); } };

// ---- (iii) 追加で添える状態を選ぶ ------------------------------------
// known = 道筋＋追加。1手先を見れば正しい次の1手が分かる条件: d=1、または known の隣が d-1 で待っている。
function extras(b, target) { // target: 直したい状態の一覧
  const { g, rem, route } = b, d = g.d, K = new Set(route.slice(0, -1)), inT = new Set(target.filter(x => !g.win[x]));
  const nb = x => [...new Set(g.adj[x].map(e => e[2]))].filter(y => !g.win[y]);
  const add = x => { if (K.has(x)) return; K.add(x); if (d[x] > 1 && !nb(x).some(y => K.has(y) && d[y] === d[x] - 1)) add(nb(x).find(y => d[y] === d[x] - 1)); };
  [...inT].sort((x, y) => d[x] - d[y]).forEach(add);
  const need = x => K.has(x) || inT.has(x), sup = x => nb(x).filter(y => K.has(y) && d[y] === d[x] - 1).length;
  const linked = () => { const s = new Set(route.slice(0, -1)), Q = [...s]; for (const u of Q) for (const y of nb(u)) if (K.has(y) && !s.has(y)) { s.add(y); Q.push(y); } return s.size === K.size; };
  for (const y of [...K].filter(y => rem[y] < 0).sort((a, c) => d[c] - d[a])) { // いらないものを1つずつ外す
    if (nb(y).some(x => d[x] === d[y] + 1 && need(x) && sup(x) < 2)) continue; K.delete(y); if (!linked()) K.add(y);
  }
  // 親 → 子の1手として書き出す (1つ3文字)
  const list = route.slice(0, -1), pos = new Map(list.map((x, i) => [x, i])); let s = '', wide = 0, ph = 0; const st = []; let c = initial(b.cb); for (const [i, to] of b.solution) { st.push(c); c = apply(b.cb, c, i, to); }
  for (let h = 0; h < list.length; h++) for (let i = 0; i < b.cb.lens.length; i++) for (const t of targets(b.cb, st[h], i)) { const p = st[h].pos.slice(); p[i] = t.to; const n = { pos: p, at: t.side }, y = g.idx.get(keyOf(b.cb, n)); if (!K.has(y) || pos.has(y)) continue; pos.set(y, list.length); list.push(y); st.push(n); if (h - ph > 63 || d[y] > 15) wide++; s += chars[h - ph] + chars[i | d[y] << 2] + chars[t.to]; ph = h; }
  if (list.length !== K.size) throw new Error('書き出せない'); const out = rem.slice(); for (const x of K) out[x] = d[x]; return { out, s, n: K.size - route.length + 1, wide };
}

const boards = codes.map((c, i) => { const { cls, board, solution } = decode(c); return Object.assign(prep(compile(board), solution), { cls, i }); }); lap('graph');
for (const b of boards) { const { g, L } = b, d0 = new Int32Array(g.N).fill(-1); d0[0] = 0; const Q = [0], from = new Int32Array(g.N).fill(-1); for (const x of Q) for (const e of g.adj[x]) if (d0[e[2]] < 0) { d0[e[2]] = d0[x] + 1; from[e[2]] = x; Q.push(e[2]); }
  b.d0 = d0; b.from = from; b.dag = []; for (let x = 0; x < g.N; x++) if (!g.win[x] && d0[x] + g.d[x] === L) b.dag.push(x);
  b.live = []; for (let x = 0; x < g.N; x++) if (!g.win[x]) b.live.push(x);
  b.n1 = [...new Set(b.route.slice(0, -1).flatMap(x => g.adj[x].map(e => e[2])))].filter(y => !g.win[y] && b.rem[y] < 0);
  for (const [k, T] of [['A', b.dag], ['B', b.n1], ['AB', [...b.dag, ...b.n1]]]) { const e = extras(b, T); b['rem' + k] = e.out; b['x' + k] = e; }
} lap('prepare');

// ---- 476 の数え直し と 全状態の表 ------------------------------------
const cnt = f => boards.filter(f).length, byL = f => { const o = {}; for (const b of boards) { const v = f(b); if (v) o[b.L] = (o[b.L] || 0) + (v === true ? 1 : v); } return o; };
const arrive = (b, x) => { const T = []; for (; x >= 0; x = b.from[x]) T.push(x); return T.reverse(); }; // 最短の来かた
const offDag = b => b.dag.some(x => b.rem[x] < 0);
const recount = {
  '別の最短の道の上で「戻す」が出うる盤面 (TRIAL の476と同じ定義)': cnt(offDag), byLen: byL(offDag),
  'うち、あと1手で渡れるのに「戻す」が出うる盤面': cnt(b => b.dag.some(x => b.rem[x] < 0 && b.g.d[x] === 1)),
  'どんな動き方でもよいなら、遠回りの案内が出うる盤面': cnt(b => b.live.some(x => b.rem[x] < 0 && undoCost(b, arrive(b, x), b.rem) > b.g.d[x])),
  'どんな動き方でもよいなら、あと1手で「戻す」が出うる盤面': cnt(b => b.live.some(x => b.rem[x] < 0 && b.g.d[x] === 1)),
};
// 全到達状態 (最短の来かたで着いたとして) での遠回り
const every = {}; for (const n of NAMES) { const ex = [], uu = [], hh = []; let still = 0; for (const b of boards) { let any = false; for (const x of b.live) { const f = follow(b, x, arrive(b, x), P[n]); ex.push(f.n - b.g.d[x]); hh.push(f.n); uu.push(f.u); if (f.n > b.g.d[x]) any = true; } if (any) still++; }
  every[n] = { states: ex.length, meanMoves: r3(mean(hh)), meanExtra: r3(mean(ex)), extraP95: q(ex, .95), extraMax: q(ex, 1), exactShare: r3(ex.filter(x => x === 0).length / ex.length), meanUndo: r3(mean(uu)), boardsWithExtra: still, unfinished: 0 }; } lap('every');

// ---- 子どもの模型 --------------------------------------------------
const nextBest = (b, x, r) => { const a = b.g.adj[x].filter(e => b.g.d[e[2]] === b.g.d[x] - 1); return a[r.int(0, a.length - 1)][2]; };
const nextRand = (b, x, r) => { const a = b.g.adj[x]; return a[r.int(0, a.length - 1)][2]; };
const sum0 = () => Object.fromEntries(NAMES.map(n => [n, { ex: [], mv: [], un: 0, any: 0, w: 0, bad: new Set() }]));
function scenario(label, trials, set, start) { // start → { x, T } を作り、そこから先はヒントだけで渡る
  const S = sum0(), opt = []; let skipped = 0; const bfs = [];
  for (const b of set) for (let t = 0; t < trials; t++) { const r = rng(seedOf(label.length, b.i, t)), s = start(b, r); if (!s) { skipped++; continue; } opt.push(b.g.d[s.x]); bfs.push(bfsStates(b.g, s.x));
    for (const n of NAMES) { const f = follow(b, s.x, s.T, P[n]), o = S[n]; o.ex.push(f.n - b.g.d[s.x]); o.mv.push(f.n); o.un += f.u; if (f.u) o.any++; if (f.w) o.w++; if (f.n > b.g.d[s.x]) o.bad.add(b.i); } }
  const N = opt.length; return { label, runs: N, wonBeforeHint: skipped, optimalMean: r3(mean(opt)), bfsStates: dist(bfs), policies: Object.fromEntries(NAMES.map(n => { const o = S[n], pos = o.ex.filter(x => x > 0); return [n, { movesMean: r3(mean(o.mv)), extraMean: r3(mean(o.ex)), ratio: r3(mean(o.mv) / mean(opt)), extraShare: r3(pos.length / N), extraWhenAny: r3(mean(pos)), extraP95: q(o.ex, .95), extraMax: q(o.ex, 1), undoMean: r3(o.un / N), undoShare: r3(o.any / N), undoAtLastStep: r3(o.w / N), boardsWithExtra: o.bad.size, hint3plus: r3(o.mv.filter(x => x >= 3).length / N), fixedShare: r3(1 - mean(o.ex) / mean(S.cur.ex)) }]; })) };
}
const long = boards.filter(b => b.L >= 2), scen = [];
const walk = k => (b, r) => { let x = 0; const T = [0]; for (let j = 0; j < k; j++) { x = nextRand(b, x, r); step(T, x); if (b.g.win[x]) return null; } return { x, T }; };
const own = (b, r) => { let x = 0; const T = [0], t = r.int(1, b.L - 1); for (let j = 0; j < t; j++) { x = nextBest(b, x, r); T.push(x); } return { x, T }; };
for (const k of [2, 4, 8, 16]) scen.push(scenario(`でたらめに${k}手動いてからヒントだけで渡る`, 12, boards, walk(k)));
scen.push(scenario('最短の道の1つを途中まで自力で進み、そこからヒントだけで渡る (2手以上の盤面)', 40, long, own)); lap('scenarios');
// 混ぜた遊び方: 毎手、確率 p でヒントに従い、そうでなければ自分で動く。初めから終わりまでの手数
const mixed = []; for (const [kid, nx, trials] of [['でたらめ', nextRand, 6], ['最短を選ぶ', nextBest, 12]]) for (const p of [.25, .5]) { const o = Object.fromEntries(NAMES.map(n => [n, { mv: [], un: 0, h: 0 }])); let L = 0, N = 0;
  for (const b of boards) for (let t = 0; t < trials; t++) { N++; L += b.L; for (const n of NAMES) { const r = rng(seedOf(99, b.i, t, p * 100)); let x = 0, m = 0; const T = [0], s = o[n]; while (!b.g.win[x] && m < 5000) { if (r() < p) { const [y, u] = P[n](b, x, T); s.h++; if (u) s.un++; x = y; } else x = nx(b, x, r); step(T, x); m++; } s.mv.push(m); } }
  mixed.push({ kid, hintRate: p, runs: N, shortestMean: r3(L / N), policies: Object.fromEntries(NAMES.map(n => [n, { movesMean: r3(mean(o[n].mv)), hintsMean: r3(o[n].h / N), undoShareOfHints: r3(o[n].un / o[n].h) }])) }); } lap('mixed');

// ---- 手数別: 「最短を自分で進む子」の厳密な期待値 (全経路の確率を足し上げる。上の乱択と照合) ----
const exactOwn = b => { let cur = new Map([['0,0', 1]]), ex = 0, un = 0; for (let t = 1; t < b.L; t++) { const nx = new Map(); for (const [k, pr] of cur) { const [x, off] = k.split(',').map(Number), a = b.g.adj[x].filter(e => b.g.d[e[2]] === b.g.d[x] - 1); for (const e of a) { const y = e[2], o = b.rem[y] >= 0 ? 0 : off + 1, kk = y + ',' + o; nx.set(kk, (nx.get(kk) || 0) + pr / a.length); } } cur = nx; for (const [k, pr] of cur) { const o = +k.split(',')[1]; ex += pr * 2 * o; if (o) un += pr; } } return { ex: ex / (b.L - 1), un: un / (b.L - 1) }; };
const E = long.map(exactOwn), byLen = {}; for (let L = 1; L <= 7; L++) { const B = boards.filter(b => b.L === L), Z = long.map((b, i) => [b, E[i]]).filter(([b]) => b.L === L), w8 = (n, k) => { const ex = []; for (const b of B) for (let t = 0; t < 12; t++) { const s = walk(k)(b, rng(seedOf(7, b.i, t))); if (s) ex.push(follow(b, s.x, s.T, P[n]).n - b.g.d[s.x]); } return r3(mean(ex)); };
  byLen[L] = { boards: B.length, altBoards: B.filter(offDag).length, ownExtra: Z.length ? r3(mean(Z.map(z => z[1].ex))) : 0, ownUndoShare: Z.length ? r3(mean(Z.map(z => z[1].un))) : 0, rand8Extra: w8('cur', 8), rand8ExtraLook1: w8('look1', 8), rand8ExtraLook2: w8('look2', 8) }; }
const exOwn = r3(mean(E.map(e => e.ex))), mcOwn = scen.at(-1).policies.cur; checks['厳密な期待値と乱択 (最短を進む子の遠回り)'] = { exact: exOwn, monteCarlo: mcOwn.extraMean, exactUndoShare: r3(mean(E.map(e => e.un))), monteCarloUndoShare: mcOwn.undoShare };
const altOnly = long.map((b, i) => [b, E[i]]).filter(([b]) => offDag(b)); const own476 = { boards: altOnly.length, extraMean: r3(mean(altOnly.map(z => z[1].ex))), undoShare: r3(mean(altOnly.map(z => z[1].un))) }; lap('exact');

// ---- (i) 実行時の探索: 調べる状態の数 ----------------------------------
const bs = [], bsStart = [], bsMax = []; for (const b of boards) { let m = 0; for (const x of b.live) { const v = bfsStates(b.g, x); bs.push(v); if (v > m) m = v; } bsStart.push(bfsStates(b.g, 0)); bsMax.push(m); }
const allN = boards.map(b => b.live.length); const runtime = { '全到達状態から1回ずつ': dist(bs), '最初の状態から': dist(bsStart), '盤面ごとの最悪の状態から': dist(bsMax), '到達できる状態 (勝ちを除く)': dist(allN), byClass: Object.fromEntries(['S', 'M', 'L'].map(c => [c, { worst: dist(bsMax.filter((_, i) => boards[i].cls === c)), reach: dist(allN.filter((_, i) => boards[i].cls === c)) }])) };
for (const D of [1, 2, 3]) { const s = []; for (const b of boards) for (const x of b.live) if (b.rem[x] < 0) look(D, 'rem')(b, x, arrive(b, x), s); runtime[`${D}手先読みで調べる状態 (道筋の外)`] = dist(s); } lap('runtimeStates');

// ---- 容量 --------------------------------------------------------
const base = packText.length, gz = s => zlib.gzipSync(s, { level: 9 }).length, gz0 = gz(packText), B = c => Buffer.byteLength(CODE[c]);
const tables = boards.map(b => buildMod3(b.live.map(x => b.g.key[x]), b.live.map(x => b.g.d[x] % 3))); lap('buildTables');
const withX = f => { const t = codes.map((c, i) => f(boards[i], i) ? c + '.' + f(boards[i], i) : c).join('\n'); return { data: t.length - base, dataPct: r3((t.length - base) / base * 100), gzipDelta: gz(t) - gz0 }; };
const curCode = B('curRoute') + B('curTrail') + B('curHint'), size = {
  'いまの作り': { data: 0, code: 0, codeTotal: curCode },
  '(i) 実行時に幅優先探索': { data: 0, code: B('bfs') + B('cache') - curCode, codeAdded: B('bfs') + B('cache'), codeRemoved: curCode, note: '道筋と「たどってきた道」の記録が要らなくなるので、差し引きでは減る' },
  '(ii) 次の1手の表 (残り手数÷3の余り、表引き)': { ...withX((b, i) => tables[i]), code: B('mod3') + B('mod3Hint') - curCode, codeAdded: B('mod3') + B('mod3Hint'), entries: allN.reduce((a, x) => a + x, 0), naiveBytes: boards.reduce((a, b) => a + b.live.length * (b.cb.lens.length + 1 + 2), 0), floorBytes2bit: Math.ceil(allN.reduce((a, x) => a + Math.ceil(x / 3), 0)) },
  '(iii-a) 最短解をすべて': { ...withX(b => b.xA.s), code: B('look') + B('lookRoute') + B('extra') + B('curTrail') - curCode, entries: boards.reduce((a, b) => a + b.xA.n, 0), boardsWithData: cnt(b => b.xA.n), naiveAllDagStates: boards.reduce((a, b) => a + b.dag.filter(x => b.rem[x] < 0).length, 0), tooWide: boards.reduce((a, b) => a + b.xA.wide, 0) },
  '(iii-b) 解答から1手外れた所まで': { ...withX(b => b.xB.s), code: B('look') + B('lookRoute') + B('extra') + B('curTrail') - curCode, entries: boards.reduce((a, b) => a + b.xB.n, 0), boardsWithData: cnt(b => b.xB.n), n1States: boards.reduce((a, b) => a + b.n1.length, 0), tooWide: boards.reduce((a, b) => a + b.xB.wide, 0) },
  '(iii-a+b) 両方': { ...withX(b => b.xAB.s), code: B('look') + B('lookRoute') + B('extra') + B('curTrail') - curCode, entries: boards.reduce((a, b) => a + b.xAB.n, 0), boardsWithData: cnt(b => b.xAB.n), tooWide: boards.reduce((a, b) => a + b.xAB.wide, 0) },
  '(iv) 1〜3手先読み (追加データなし)': { data: 0, code: B('look') + B('lookRoute') + B('curTrail') - curCode },
}; lap('size');

// ---- 確かめ --------------------------------------------------------
// A. どの1手にも逆の1手があり、今の案内の「戻す」手がいつも合法で、必ず1つ前の状態に戻る (全辺)。これで、どんな来かたでも必ず渡れる
{ let edges = 0, bad = 0, dead = 0; for (const b of boards) { const { g, cb } = b; for (const u of b.live) { if (g.d[u] < 0) dead++; for (const [i, to, v] of g.adj[u]) { if (g.win[v]) continue; edges++; const f = g.st[u].pos[i], j = g.st[v].pos.findIndex((p, a) => p === to && cb.lens[a] === cb.lens[i]); if (!g.adj[v].some(e => e[0] === j && e[1] === f && e[2] === u)) bad++; } } } checks['戻す案内の全辺確認'] = { edges, bad, deadStates: dead }; }
// B. 道筋の残り手数は最短と一致 / 追加の状態の残り手数も一致 (graph) / solver.mjs の状態数と一致
{ let bad = 0, sv = 0; for (const b of boards) { for (const k of ['rem', 'remA', 'remB', 'remAB']) for (const x of b.live) if (b[k][x] >= 0 && b[k][x] !== b.g.d[x]) bad++; const s = solve(b.cb); if (s.length !== b.L || b.g.d[0] !== b.L || s.states !== bfsStates(b.g, 0)) sv++; } checks['道筋の残り手数＝最短'] = { bad }; checks['検証器 solve() と手数・状態数が一致'] = { boards: boards.length, bad: sv }; }
// C. 縮めたコードの文字列そのものを本物のルールの上で動かす
{ const c = { cur: 0, bfs: 0, bfsCountSame: 0, mod3: 0, look1: 0, look2: 0, extraAB: 0 }, bad = { ...c }; const cntDiff = [];
  boards.forEach((b, bi) => { const { cb, g } = b, R0 = fn.curRoute(cb, initial(cb), b.solution, apply), Rl = fn.lookRoute(cb, initial(cb), b.solution, apply), Rx = fn.lookRoute(cb, initial(cb), b.solution, apply), S = []; let s = initial(cb); for (const [i, to] of b.solution) { S.push(s); s = apply(cb, s, i, to); } fn.extra(cb, Rx, S, b.xAB.s, apply);
    const mvIdx = (x, [i, to]) => g.adj[x].find(e => e[0] === i && e[1] === to)?.[2];
    // 全到達状態: (ii) の表引きは必ず残り手数を1減らす。(iv) 1手先読みと (iii) は模型と同じ残り手数へ進む
    for (const x of b.live) { const y = mvIdx(x, fn.mod3Hint(cb, g.st[x], tables[bi])); c.mod3++; if (y === undefined || g.d[y] !== g.d[x] - 1) bad.mod3++;
      const T = arrive(b, x), Tk = T.map((v, j) => ({ k: g.key[v], mv: j ? (() => { const e = g.adj[T[j - 1]].find(e => e[2] === v); return { len: cb.lens[e[0]], from: g.st[T[j - 1]].pos[e[0]], to: e[1] }; })() : null }));
      if (x % 8 === 0) for (const [nm, Rm, pol] of [['look1', Rl, 'look1'], ['extraAB', Rx, 'both']]) { const z = mvIdx(x, fn.look(cb, g.st[x], Rm, Tk, 1)), w = P[pol](b, x, T)[0]; c[nm]++; if (z !== w) { const fz = z === undefined ? -1 : (() => { const TT = T.slice(); step(TT, z); return follow(b, z, TT, P[pol]).n; })(), fw = (() => { const TT = T.slice(); step(TT, w); return follow(b, w, TT, P[pol]).n; })(); if (fz !== fw) bad[nm]++; } } }
    const r = rng(seedOf(5, bi)); for (let t = 0; t < 2; t++) { const x = b.live[r.int(0, b.live.length - 1)], [m, n] = fn.bfsCount(cb, g.st[x]), y = mvIdx(x, m); c.bfs++; if (y === undefined || g.d[y] !== g.d[x] - 1) bad.bfs++; c.bfsCountSame++; const w = bfsStates(g, x); if (n !== w) { bad.bfsCountSame++; cntDiff.push(Math.abs(n - w) / w); } }
    // 今の作りの写し: でたらめ8手のあと、本物の関数だけでヒントに従い、模型と手数・戻す回数が同じか。2手先読みも
    for (const [nm, k] of [['cur', 0], ['look2', 1]]) { let st = initial(cb), x = 0; const T = [{ k: keyOf(cb, st), mv: null }], G = [0], go = (i, to) => { const from = st.pos[i]; st = apply(cb, st, i, to); if (!st) throw new Error('違反手'); fn.curTrail(T, keyOf(cb, st), { len: cb.lens[i], from, to }); }; const r = rng(seedOf(11, bi));
      for (let j = 0; j < 8 && !isWin(cb, st); j++) { const a = cb.lens.flatMap((_, i) => targets(cb, st, i).map(t => [i, t.to])), m = a[r.int(0, a.length - 1)]; go(...m); x = g.idx.get(keyOf(cb, st)); step(G, x); }
      const f = follow(b, x, G, k ? P.look2 : P.cur); let n = 0, u = 0; while (!isWin(cb, st) && n < 500) { if (!k && !R0.has(keyOf(cb, st))) u++; go(...(k ? fn.look(cb, st, Rl, T, 2) : fn.curHint(cb, st, R0, T))); n++; } c[nm]++; if (n !== f.n || (!k && u !== f.u) || !isWin(cb, st)) bad[nm]++; }
  }); checks['縮めたコードを本物のルールで実行'] = { tested: c, bad, note: 'bfsCountSame の不一致は、同じ長さの板の並び順で探索の順番が変わり、ゴールを見つけるまでに数えた状態の数が少し違うもの。返す手は正しい', countDiffMax: r3(Math.max(0, ...cntDiff)) }; }
// D. 落とし穴: 1手外れた所の案内だけを添え、その先を閉じておかないと、案内と「戻す」が往復して終わらない盤面が出る
{ let loopBoards = 0, loops = 0, tot = 0; for (const b of boards) { const n1 = new Set(b.n1); let any = false; for (const x of b.n1) { let y = x, T = arrive(b, x), n = 0; tot++; while (!b.g.win[y] && n < 200) { const [z] = n1.has(y) && b.rem[y] < 0 ? P.best(b, y) : P.cur(b, y, T); step(T, z); y = z; n++; } if (n >= 200) { loops++; any = true; } } if (any) loopBoards++; } checks['1手外れた所の「次の1手」だけを添え、先を閉じない場合に終わらない案内'] = { states: tot, loops, boards: loopBoards }; } lap('checks');

// ---- 大きい盤面 (本物のルールの上で直接。全状態のグラフには頼らない) --------------
CLASSES.X7 = { w: 7, h: 6, rocks: [12, 14], planks: [4, 5], T: [5, 10] }; CLASSES.X8 = { w: 8, h: 7, rocks: [16, 18], planks: [5, 6], T: [6, 12] }; opts.feasible = true;
const CAP = 2000, scale = [];
const bfsFrom = (cb, s0) => { const seen = new Set([keyOf(cb, s0)]), Q = [[s0, 0]]; for (const [s, d] of Q) for (let i = 0; i < cb.lens.length; i++) for (const t of targets(cb, s, i)) { const pos = s.pos.slice(); pos[i] = t.to; const n = { pos, at: t.side }, k = keyOf(cb, n); if (seen.has(k)) continue; seen.add(k); if (isWin(cb, n)) return { d: d + 1, states: seen.size }; Q.push([n, d + 1]); } };
for (const [name, key, n] of [['4x3', 'S', 60], ['5x4', 'M', 60], ['6x5', 'L', 60], ['7x6', 'X7', 40], ['8x7', 'X8', 40]]) for (const m of ['b', 'a']) {
  const r = rng(seedOf(m === 'a' ? 1 : 2, name.length, n, key.charCodeAt(key.length - 1))), start = [], mid = [], reach = [], own = [], ex = { cur: [], look1: [], look2: [], look3: [] }; let big = 0, made = 0, sumL = 0, heavy = 0, runs = 0;
  while (made < n) { const cb = compile((m === 'a' ? genRandom(r, key) : genReverse(r, key)).board), s = solve(cb, 30000); if (s.capped) heavy++; if (!s.solvable || s.length > 8 || s.length < 1) continue; made++; sumL += s.length; start.push(s.states);
    const g = graph(cb, CAP); if (g) reach.push(g.win.filter(w => !w).length); else { big++; reach.push(CAP + 1); }
    if (s.length >= 2) own.push(exactOwn(prep(cb, s.solution, graph(cb, Infinity, s.length))));
    const Rl = fn.lookRoute(cb, initial(cb), s.solution, apply), R0 = fn.curRoute(cb, initial(cb), s.solution, apply);
    for (let t = 0; t < 4; t++) { let st = initial(cb), T = [{ k: keyOf(cb, st), mv: null }]; const go = (S, i, to) => { const from = S.st.pos[i]; S.st = apply(cb, S.st, i, to); fn.curTrail(S.T, keyOf(cb, S.st), { len: cb.lens[i], from, to }); }, W = { st, T };
      for (let j = 0; j < 8 && !isWin(cb, W.st); j++) { const a = cb.lens.flatMap((_, i) => targets(cb, W.st, i).map(t => [i, t.to])); go(W, ...a[r.int(0, a.length - 1)]); }
      if (isWin(cb, W.st)) continue; const o = bfsFrom(cb, W.st); mid.push(o.states); runs++;
      for (const p in ex) { const S = { st: W.st, T: W.T.slice() }; let c = 0; while (!isWin(cb, S.st)) { go(S, ...(p === 'cur' ? fn.curHint(cb, S.st, R0, S.T) : fn.look(cb, S.st, Rl, S.T, +p.at(-1)))); if (++c > 500) throw new Error('案内が終わらない'); } ex[p].push(c - o.d); } } }
  const mx = Object.fromEntries(Object.entries(ex).map(([k, v]) => [k, r3(mean(v))])), rm = q(reach, .5), cb1 = CLASSES[key];
  scale.push({ name, method: m, n, meanLen: r3(sumL / n), reachMedian: rm > CAP ? '>' + CAP : rm, reachOverCap: big, bfsFromStart: dist(start), bfsAfter8Random: dist(mid), overSolveCap30000: heavy, tableCharsMedian: rm > CAP ? '>' + Math.ceil(CAP * .41) : Math.ceil(rm * .41) + 1, boardCharsNoSolution: r3(2 + Math.ceil(cb1.w * cb1.h / 6) + 2 * mean(cb1.planks)), rand8Runs: runs, rand8Extra: mx, ownBoards: own.length, ownExtraCur: r3(mean(own.map(o => o.ex))), ownUndoShareCur: r3(mean(own.map(o => o.un))) }); }
opts.feasible = false; lap('scale');

const rows = [...scen.flatMap(s => NAMES.map(n => ({ name: s.label, method: n, n: s.runs, optimalMean: s.optimalMean, ...s.policies[n] }))), ...scale];
const out = { id: 'N10', title: 'ヒントの遠回りの大きさと、直す場合の費用', conditions: { seed: SEED, boards: boards.length, packBytes: base, policies: { cur: 'いまの作り', best: '(i) 実行時の探索 / (ii) 全状態の表 (どちらも最短)', look1: '(iv) 1手先読み', look2: '2手先読み', look3: '3手先読み', allShort: '(iii-a) 最短解をすべて＋1手先読み', near1: '(iii-b) 解答から1手外れまで＋1手先読み', both: '(iii-a+b)' } }, recount, own476, byLen, every, scenarios: scen.map(({ policies, ...s }) => s), mixed, runtime, size, codeBytes: Object.fromEntries(Object.keys(CODE).map(k => [k, B(k)])), checks, rows, timing: { ...ms, totalMs: Math.round(performance.now() - T0) } };
fs.writeFileSync(new URL('./result.json', import.meta.url), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out.timing));
