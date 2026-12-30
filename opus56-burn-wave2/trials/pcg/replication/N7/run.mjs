// 引数なしで全部を再現し result.json を書く。 node run.mjs   (試し打ちの種は 777、本計測は 558007)
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import * as Q from './game.mjs'; import * as M from './methods.mjs'; import * as X from './exhaust.mjs'; import * as RC from './recount.mjs'; import * as g4 from '../V4/gen.mjs';
const T0 = performance.now(), SEED = +(process.argv[2] || 558007), POOL = 2000, N = 1000, NC = 300, FIX = 40, CLIMB = 100, LAY = 20;
const cls = i => 'SML'[i % 3], rd = (x, k = 2) => x == null || !Number.isFinite(x) ? null : +x.toFixed(k), W = Q.W, hist = a => { const h = {}; for (const x of a.slice().sort((p, q) => p - q)) h[x] = (h[x] || 0) + 1; return h; };
const check = { recounted: 0, mismatch: 0, deadFound: 0, importMismatch: 0, recountMs: 0 }, rows = [], examples = [];
const TIERS = [1, 2, 3, 4, 5, 6];
function row(g, name, method, key, n, states, checks, items, ms, countShort = false) {
  const seen = new Set(), sh = [], short = []; let unsolved = 0, dead = 0, over8 = 0, dupN = 0;
  for (const o of items) { if (!o || !o.q.ok) { unsolved++; continue; } if (o.q.dead) { dead++; continue; } if (o.q.len > 8) { over8++; continue; } const k = g.key(o.board); if (seen.has(k)) { dupN++; continue; } seen.add(k); (o.short ? short : sh).push(o); }
  let t = performance.now(); for (const o of sh) { const z = RC[g.id](o.board); check.recounted++; if (z.dead) check.deadFound++; if (z.dead !== o.q.dead || z.states !== o.q.states || z.len !== o.q.len || z.choice !== o.q.choice) check.mismatch++; o.detour = z.detour; if (!g.cross(o.board, o.q)) check.importMismatch++; } check.recountMs += performance.now() - t;
  const ge = (a, k) => a.filter(o => o.q.len >= k).length, F = sh.filter(o => o.q.fork), C = sh.filter(o => o.q.choice), per = k => k ? rd(states / k, 0) : null;
  const o = { rule: g.id, name, method, key, n, pass: n - unsolved, ship: sh.length, meanLen: rd(sh.reduce((s, o) => s + o.q.len, 0) / sh.length), hist: hist(sh.map(o => o.q.len)), ge3: ge(sh, 3), ge5: ge(sh, 5), rejectedDead: dead, over8, duplicates: dupN, partsShort: short.length,
    choice: C.length, fork: F.length, forkHist: hist(F.map(o => o.q.len)), forkGe: Object.fromEntries(TIERS.map(k => [k, ge(F, k)])), forkByClass: Object.fromEntries(['S', 'M', 'L'].map(c => [c, F.filter(o => o.cls === c).length])), forkGe3ByClass: Object.fromEntries(['S', 'M', 'L'].map(c => [c, F.filter(o => o.cls === c && o.q.len >= 3).length])), forkDetour: F.filter(o => o.detour).length, forkLocalOK: F.filter(o => g.local(o.board)).length, forkLocalGe: Object.fromEntries(TIERS.map(k => [k, F.filter(o => o.q.len >= k && g.local(o.board)).length])),
    checksMean: rd(checks / n, 1), statesTotal: states, statesPerShip: per(sh.length), statesPerFork: Object.fromEntries(TIERS.map(k => [k, per(ge(F, k))])), genMs: rd(ms, 1) };
  rows.push(o); if (/climb|backT20/.test(key)) { const e = F.filter(o => o.detour).sort((x, y) => y.q.len - x.q.len || y.q.states - x.q.states)[0]; if (e) examples.push({ rule: g.id, key, cls: e.cls, len: e.q.len, states: e.q.states, board: e.board }); }
  return o;
}
function run(g, name, method, key, n, seedAdd, f) { const r = Q.rng(SEED + seedAdd), s = W.states, c = W.checks, t = performance.now(), it = []; for (let i = 0; i < n; i++) { const o = f(r, i); if (o) o.cls = cls(i); it.push(o); } const ms = performance.now() - t; return row(g, name, method, key, n, W.states - s, W.checks - c, it, ms); }

for (const g of [Q.v1, Q.v3, Q.v4]) {
  const P = {};
  for (const m of 'ab') { // もとの方式の盤面。全部の案が、この同じ盤面から始める
    const r = Q.rng(SEED), t = performance.now(), L = P[m] = []; let s = W.states; for (let i = 0; i < POOL; i++) L.push((m === 'a' ? g.genA : g.genB)(r, cls(i)));
    const ms = performance.now() - t, it = L.map((o, i) => ({ board: o.board, q: g.chk(o.board), cls: cls(i) })), n1 = it.slice(0, N);
    row(g, `(${m}) あとから選別`, m, 'base_' + m, N, n1.reduce((s, o) => s + o.q.states, 0), N, n1, ms / 2);
    row(g, `(${m}) あとから選別 ${POOL}枚`, m, 'base2_' + m, POOL, W.states - s, POOL, it, ms);
  }
  for (const m of 'ab') {
    run(g, `(${m}) 足すたびに検査`, m, 'add_' + m, N, 1, (r, i) => M.add1by1(g, r, P[m][i], m));
    run(g, `(${m}) 直す（動かして検査、最大${FIX}回）`, m, 'fix_' + m, N, 2, (r, i) => M.repair(g, r, P[m][i], FIX, false));
    run(g, `(${m}) 直して登る（検査${CLIMB}回）`, m, 'climb_' + m, NC, 3, (r, i) => M.repair(g, r, P[m][i], CLIMB, true));
  }
  if (g === Q.v3) run(g, '(b) 1手戻すたびに検査', 'b', 'back_b', N, 4, (r, i) => { const C = g.classes[cls(i)]; return M.back3(g, r, { w: C.w, h: C.h, rocks: r.int(...C.rocks) }, r.int(...C.T), 6); });
  if (g === Q.v4) {
    run(g, '(b) 木を先に置き、1手戻すたびに検査', 'b', 'back_b', N, 4, (r, i) => M.back4(g, r, g4.drawSpec(r, cls(i)), 60));
    run(g, '(b) 1手戻すたびに検査し、手詰まりは木でふさぐ', 'b', 'backT_b', N, 5, (r, i) => M.back4t(g, r, g4.drawSpec(r, cls(i)), 60));
    const best = (r, i) => { let B = null; for (let k = 0; k < LAY; k++) { const o = M.back4t(g, r, g4.drawSpec(r, cls(i)), 60); if (o && !o.short && (!B || (o.q.fork && !B.q.fork) || (o.q.fork === B.q.fork && o.q.len > B.q.len))) B = o; } return B; };
    run(g, `(b) 同上を${LAY}回試し、いちばん長い1枚`, 'b', 'backT20_b', NC, 6, best);
  }
}
// もとの方式との比
for (const o of rows) { const B = k => rows.find(x => x.rule === o.rule && x.key === 'base2_' + k); o.vs = {}; for (const m of 'ab') { const b = B(m); o.vs[m] = { yield: Object.fromEntries(TIERS.map(k => [k, b.forkGe[k] ? rd((o.forkGe[k] / o.n) / (b.forkGe[k] / b.n)) : null])), statesPerBoard: Object.fromEntries(TIERS.map(k => [k, b.forkGe[k] && o.forkGe[k] ? rd(o.statesPerFork[k] / b.statesPerFork[k]) : null])) }; } }
// 難しい段は 2,000枚でも数枚しか無く比が荒れる。base_big.mjs (別に 8,000〜12,000枚) の土台があれば、それとの比も書く
const BF = new URL('./base_big.json', import.meta.url), big = existsSync(BF) ? JSON.parse(readFileSync(BF)) : null;
if (big) for (const o of rows) { o.vsBig = {}; for (const m of 'ab') { const b = big[o.rule + '_' + m]; if (b) o.vsBig[m] = { yield: Object.fromEntries(TIERS.map(k => [k, b.forkGe[k - 1] ? rd((o.forkGe[k] / o.n) / (b.forkGe[k - 1] / b.n)) : null])), statesPerBoard: Object.fromEntries(TIERS.map(k => [k, b.forkGe[k - 1] && o.forkGe[k] ? rd(o.statesPerFork[k] / b.statesPerForkGe[k - 1]) : null])) }; } }
// ルールの性質: 小サイズの全数。V4 大は木の本数を変えて登る
const t1 = performance.now(), exhaustive = { V1_S: X.v1S(), V4_S: X.v4S() }, exhaustMs = rd(performance.now() - t1, 0);
const v4L = []; for (const nt of [2, 4, 6, 8]) { const id = 'T' + nt; g4.CLASSES[id] = { ...g4.CLASSES.L, trees: [nt, nt] }; const r = Q.rng(SEED + nt), s = W.states, h = {}; let safe = 0, fork = 0; for (let i = 0; i < 60; i++) { const o = M.repair(Q.v4, r, Q.v4.genA(r, id), CLIMB, true); if (!o.q.ok || o.q.dead || o.q.len > 8) continue; const z = RC.V4(o.board); check.recounted++; if (z.dead || z.len !== o.q.len) check.mismatch++; safe++; if (o.q.fork) { fork++; h[o.q.len] = (h[o.q.len] || 0) + 1; } } v4L.push({ trees: nt, n: 60, safe, fork, hist: h, states: W.states - s }); }
// わざと手詰まりのある盤面も数え直し、chk と recount が「手詰まりあり」でも一致するか見る (0 ばかり見ても確かめにならないため)
const neg = { boards: 0, withDead: 0, mismatch: 0 }; for (const g of [Q.v1, Q.v3, Q.v4]) for (const m of 'ab') { const r = Q.rng(SEED + 77); for (let i = 0; i < 150; i++) { const b = (m === 'a' ? g.genA : g.genB)(r, 'SM'[i % 2]).board, q = g.chk(b), z = RC[g.id](b); neg.boards++; if (q.len === 0) continue; if (q.dead) neg.withDead++; if (z.dead !== q.dead || z.states !== q.states || z.len !== q.len || z.choice !== q.choice) neg.mismatch++; } }
check.recountMs = rd(check.recountMs, 0);
const res = { id: 'N7', title: '手詰まりなしの難しい盤面を狙って作れるか — 検査を生成の内側に入れる', conditions: { seed: SEED, n: N, nClimb: NC, pool: POOL, classMix: '小・中・大を1枚ずつ順番に', ship: '手詰まり0 ∧ 1〜8手 ∧ 重複なし ∧ 部品の数が仕様どおり', choice: '行き先が2つ以上ある状態がある (V2と同じ定義)', fork: '始めの方へ戻る行き先を除いても2つ以上ある状態がある = 一本道でない', statesTotal: '全状態の調査で数えた状態の合計。どの方式も1回の検査=全状態1回で数える', fixBudget: FIX, climbBudget: CLIMB }, check, negativeControl: neg, exhaustive, v4LargeByTrees: v4L, examples, baselineBig: big, rows, exhaustMs, totalMs: 0 };
res.totalMs = rd(performance.now() - T0, 0); writeFileSync(new URL(process.argv[2] ? `./result_${SEED}.json` : './result.json', import.meta.url), JSON.stringify(res, null, 1));
for (const o of rows) console.log(o.rule, o.key.padEnd(9), 'n', o.n, 'ship', o.ship, 'ch', o.choice, 'fork', o.fork, 'det', o.forkDetour, 'loc', o.forkLocalOK, 'ge', JSON.stringify(Object.values(o.forkGe)), 'cls', Object.values(o.forkByClass).join('/'), 'short', o.partsShort, 'st/', JSON.stringify(Object.values(o.statesPerFork)), 'ms', o.genMs);
console.log(JSON.stringify({ check, neg, exhaustive, v4L, exhaustMs, total: res.totalMs }));
