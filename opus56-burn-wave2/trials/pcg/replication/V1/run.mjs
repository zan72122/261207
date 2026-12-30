import { writeFileSync } from 'node:fs';
import { rng, classOf } from '../../src/common.mjs';
import { dupKey } from '../../src/codec.mjs';
import * as V from './variant.mjs';
const T0 = performance.now(), SEED = 556001, N = 2000;
const R = (x, d = 4) => Math.round(x * 10 ** d) / 10 ** d, sum = a => a.reduce((t, x) => t + x, 0), mean = a => a.length ? sum(a) / a.length : null;
const GEN = { a: V.genRandom, b: V.genReverse }, LIMS = [['解けるだけ', 1], ['手詰まり確率50%以下', 0.5], ['25%以下', 0.25], ['10%以下', 0.1], ['手詰まりなし', 0]];

function make(method, n, seed, pick = classOf) {
  const r = rng(seed); let t = performance.now(); const items = [];
  for (let i = 0; i < n; i++) items.push({ cls: pick(i), ...GEN[method](r, pick(i)) });
  const genMs = performance.now() - t; t = performance.now();
  for (const o of items) { o.P = V.prep(o.board); o.s = V.solve(o.P); }
  const verMs = performance.now() - t; t = performance.now();
  for (const o of items) if (o.s.solvable) o.e = V.explore(o.P);
  const fullMs = performance.now() - t, seen = new Set();
  for (const o of items) { if (!o.s.solvable || o.s.length < 1 || o.s.length > 8) continue; const k = dupKey(o.board); if (!seen.has(k)) { seen.add(k); o.ship = true; } }
  return { items, genMs, verMs, fullMs };
}
// 手詰まりの集計 (解ける盤面について)
function deadStats(es) {
  return { boards: es.length, deadBoards: es.filter(e => e.dead > 0).length, deadBoardRate: R(mean(es.map(e => +(e.dead > 0)))),
    pDeadMean: R(mean(es.map(e => e.pDead))), pDeadMeanPlankFirst: R(mean(es.map(e => e.pDeadPlank))), pDeadOver50: R(mean(es.map(e => +(e.pDead > 0.5)))),
    deadStateRatePooled: R(sum(es.map(e => e.dead)) / sum(es.map(e => e.states))), deadStateRateBoardMean: R(mean(es.map(e => e.dead / e.states))),
    deadAmongUnfinishedPooled: R(sum(es.map(e => e.dead)) / sum(es.map(e => e.states - e.win))),
    deadStillMovableShare: R(sum(es.map(e => e.deadMovable)) / Math.max(1, sum(es.map(e => e.dead)))),   // もう勝てないのに、まだ板を置ける状態の割合
    fatalFirstMoveBoards: R(mean(es.map(e => +(e.firstBad > 0)))) };                                       // 1手目で失敗しうる盤面
}
function row(name, method, g, items = g.items) {
  const n = items.length, ps = items.filter(o => o.s.solvable), sh = items.filter(o => o.ship), hist = {};
  ps.forEach(o => hist[o.s.length] = (hist[o.s.length] || 0) + 1);
  const o = { name, method, n, pass: ps.length, ship: sh.length, meanLen: R(mean(ps.map(o => o.s.length))), hist, ge3: sh.filter(o => o.s.length >= 3).length, ge5: sh.filter(o => o.s.length >= 5).length,
    attemptsMean: R(mean(items.map(o => o.attempts))), statesTotal: sum(items.map(o => o.s.states)), statesMax: Math.max(...items.map(o => o.s.states)), capped: items.filter(o => o.s.capped || o.e?.capped).length };
  if (items === g.items) Object.assign(o, { genMs: R(g.genMs, 1), verMs: R(g.verMs, 1), fullExploreMs: R(g.fullMs, 1) });
  o.statesFullTotal = sum(ps.map(o => o.e.states)); o.statesFullMax = Math.max(...ps.map(o => o.e.states));
  o.handMean = R(mean(items.map(o => o.P.K))); o.fixedMean = R(mean(items.map(o => o.P.fixed.length))); o.rocksMean = R(mean(items.map(o => o.board.rocks.length)));
  o.connectedOK = items.filter(o => V.connectedOK(o.P)).length;
  o.dead = deadStats(ps.map(o => o.e));
  if (method === 'b') { o.stepsMean = R(mean(items.map(o => o.steps))); o.boundViolations = ps.filter(o => o.s.length > o.steps).length + (n - ps.length); o.tight = ps.filter(o => o.s.length === o.steps).length; }
  // 出荷の基準を変えたとき
  o.criteria = LIMS.map(([label, lim]) => { const k = sh.filter(o => o.e.pDead <= lim + 1e-12), c = k.length;
    return { label, ship: c, shipRate: R(c / n), meanLen: R(mean(k.map(o => o.s.length)) ?? 0), ge3: k.filter(o => o.s.length >= 3).length, ge4: k.filter(o => o.s.length >= 4).length, ge5: k.filter(o => o.s.length >= 5).length,
      attemptsPerShip: c ? R(sum(items.map(o => o.attempts)) / c, 1) : null, boardsPerShip: c ? R(n / c, 2) : null, statesPerShip: c ? R((o.statesTotal + (lim < 1 ? o.statesFullTotal : 0)) / c, 1) : null, pDeadMean: c ? R(mean(k.map(o => o.e.pDead))) : null }; });
  return o;
}

const res = { id: 'V1', title: '戻せないルールの追試その1: 置いたら動かせない板', seed: SEED, rows: [] };
res.conditions = { rule: '手持ちの板を1枚、手前の岸から歩いて行ける範囲に接する長さの合う置き場にかける。かけた板と固定の橋は動かせない。向こう岸に届いたら勝ち', classes: V.CLASSES, lens: '元と同じ (1:35% 2:45% 3:20%)', retry: 60,
  changed: '岩の数は元と同じ。板の枚数だけ S 2 / M 2-3 / L 3-4 枚 → 手持ち S 2-3 / M 3-4 / L 4-6 枚 + 固定の橋 S 0-1 / M 0-2 / L 0-2 枚 に変更。(a)(b) 共通', randomPlay: '合法な置き場から等確率 (pDeadMean)。板を先に等確率で選ぶ場合は pDeadMeanPlankFirst', deadState: '到達可能な全状態 (勝ちの状態を終点として含む) のうち、そこからどう打っても勝てない状態' };

// 1. 本計測
const M = { a: make('a', N, SEED), b: make('b', N, SEED) };
for (const m of 'ab') { res.rows.push(row(`${m} 全体`, m, M[m])); for (const c of 'SML') res.rows.push(row(`${m} ${c}`, m, M[m], M[m].items.filter(o => o.cls === c))); }

// 2. 検証器の検証
const chk = res.checks = {}, slotXY = (P, sol) => sol.map(i => { const s = P.cb.slots[i]; return [s.x1, s.y1, s.x2, s.y2]; });
for (const m of 'ab') {
  const it = M[m].items, ps = it.filter(o => o.s.solvable);
  chk[m] = { replayOK: ps.filter(o => V.replay(o.board, slotXY(o.P, o.s.solution))).length, replayN: ps.length,
    pathMinAgree: it.filter(o => V.pathMin(o.P) === o.s.length).length, pathMinN: it.length, exploreAgree: ps.filter(o => o.e.canWin).length };
  if (m === 'b') chk[m].plannedReplayOK = it.filter(o => V.replay(o.board, o.planned)).length;
  // 正確に計算した手詰まり確率を、別実装のルールで実際にでたらめに遊ばせた頻度と比べる
  const lose = (r, b) => { const g = V.rawGame(b); for (;;) { if (g.won()) return 0; const a = g.all(); if (!a.length) return 1; g.put(r.pick(a)); } };
  const r = rng(SEED + 9), smp = ps.filter((_, i) => i % 10 === 0), runs = 100; let lost = 0, ex = 0, va = 0;
  for (const o of smp) { ex += o.e.pDead * runs; va += o.e.pDead * (1 - o.e.pDead) * runs; for (let k = 0; k < runs; k++) lost += lose(r, o.board); }
  Object.assign(chk[m], { mcBoards: smp.length, mcRuns: smp.length * runs, mcLoseRate: R(lost / smp.length / runs), exactLoseRate: R(ex / smp.length / runs), z: R((lost - ex) / Math.sqrt(va), 2) });
  // 「手詰まりなし」と判定した出荷盤面は、別実装で何度でたらめに遊んでも負けないはず
  const safe = ps.filter(o => o.ship && !o.e.dead); let l2 = 0; for (const o of safe) for (let k = 0; k < 30; k++) l2 += lose(r, o.board);
  Object.assign(chk[m], { safeBoards: safe.length, safeRuns: safe.length * 30, safeLosses: l2, deadIffPDead: ps.every(o => (o.e.dead > 0) === (o.e.pDead > 0)) });
}

// 3. 解ける盤面を「余りの板 (手持ち − 最短手数)」と「最短手数」で分ける
res.bySlack = {}; res.byLen = {};
for (const m of 'ab') for (const [key, f] of [['bySlack', o => o.P.K - o.s.length], ['byLen', o => o.s.length]]) {
  const g = {}; for (const o of M[m].items) if (o.s.solvable) (g[f(o)] ||= []).push(o.e);
  res[key][m] = Object.fromEntries(Object.entries(g).map(([k, es]) => [k, { n: es.length, deadBoardRate: R(mean(es.map(e => +(e.dead > 0)))), pDead: R(mean(es.map(e => e.pDead))) }]));
}

// 4. 手詰まりを減らす手当て (出荷候補に対して): 無駄な置き方を禁じる / 予備の板を足す / 1枚戻せるようにする
res.remedies = {};
for (const m of 'ab') {
  const sh = M[m].items.filter(o => o.ship), out = res.remedies[m] = { base: deadStats(sh.map(o => o.e)) };
  out.noWaste = deadStats(sh.map(o => V.explore(o.P, true)));   // 両端とももう歩いて行ける置き場には置けない規則
  for (const add of [1, 2]) {
    const r = rng(SEED + 100 + add), es = [], len = [], full = [];
    for (const o of sh) { const h = o.board.planks.filter(p => p.at === 'S').map(p => p.len), b = { ...o.board, planks: [...o.board.planks, ...Array.from({ length: add }, () => ({ len: r.pick(h), at: 'S' }))] };
      const P = V.prep(b), s = V.solve(P), e = V.explore(P); if (e.capped) { out.capped = (out.capped || 0) + 1; continue; } es.push(e); len.push(s.length); }
    out['spare' + add] = { ...deadStats(es), meanLenBefore: R(mean(sh.map(o => o.s.length))), meanLenAfter: R(mean(len)), statesFullMax: Math.max(...es.map(e => e.states)) };
  }
}

// 5. 種を変えたときの振れ (本計測とは別の8種 × 2000盤面)
res.spread = {};
for (const m of 'ab') { const q = []; for (let k = 1; k <= 8; k++) { const g = make(m, N, SEED + 1000 * k), ps = g.items.filter(o => o.s.solvable), sh = g.items.filter(o => o.ship);
    q.push({ pass: ps.length / N, ship: sh.length, deadBoardRate: mean(ps.map(o => +(o.e.dead > 0))), pDead: mean(ps.map(o => o.e.pDead)), safe: sh.filter(o => !o.e.dead).length, safe3: sh.filter(o => !o.e.dead && o.s.length >= 3).length, le25_3: sh.filter(o => o.e.pDead <= 0.25 && o.s.length >= 3).length, viol: m === 'b' ? g.items.filter(o => !o.s.solvable || o.s.length > o.steps).length : 0 }); }
  res.spread[m] = Object.fromEntries(Object.keys(q[0]).map(k => { const v = q.map(x => x[k]); return [k, { mean: R(mean(v)), min: R(Math.min(...v)), max: R(Math.max(...v)) }]; })); }

// 5b. どう置いても渡れない板の組を両方式から除いた場合 (元の TRIAL.md の「渡れない板の組を除いた比較」に対応)
V.opts.feasible = true;
for (const m of 'ab') res.rows.push(row(`${m} 渡れない組を除く`, m, make(m, N, SEED)));
V.opts.feasible = false;

// 6. 例: 解けるのに手詰まり確率が最も高い盤面
{ const o = M.b.items.filter(o => o.ship).sort((x, y) => y.e.pDead - x.e.pDead)[0]; res.worstExample = { board: o.board, solution: slotXY(o.P, o.s.solution), pDead: R(o.e.pDead), states: o.e.states, deadStates: o.e.dead, winStates: o.e.win }; }
res.totalMs = R(performance.now() - T0, 0);
writeFileSync(new URL('./result.json', import.meta.url), JSON.stringify(res, null, 1));
for (const r of res.rows) console.log(r.name, JSON.stringify({ ...r, name: undefined, criteria: undefined }));
for (const r of res.rows) { console.log(r.name); console.table(r.criteria); }
console.log(JSON.stringify({ checks: res.checks, bySlack: res.bySlack, byLen: res.byLen, remedies: res.remedies, spread: res.spread, worstExample: res.worstExample, totalMs: res.totalMs }, null, 1));
