// 引数なしで全部を再現し、result.json を書く。  node run.mjs
import { writeFileSync } from 'node:fs';
import { compile, explore, analyze } from './rules.mjs';
import * as G from './gen.mjs';
import { replay, brute, grid } from './naive.mjs';
const SEED = 556004, N = 1500, CAP = 300000, T0 = Date.now(), rd = (x, k = 4) => x == null || Number.isNaN(x) ? null : +x.toFixed(k);
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null, pct = (a, p) => a.length ? a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] : null;
const hist = a => { const h = {}; for (const x of a.slice().sort((p, q) => p - q)) h[x] = (h[x] || 0) + 1; return h; };
const GEN = { a: G.genRandom, b: (r, c) => G.genReverse(r, c, 'plain'), b_replay: (r, c) => G.genReverse(r, c, 'replay') };
const check = { replayed: 0, replayBad: 0, bruteBoards: 0, bruteBad: 0, bareReplayBad: 0 };

function run(kind, n, seed, classes = ['S', 'M', 'L'], { an = true, bruteN = 0 } = {}) {
  const r = G.rng(seed), q = G.rng(seed ^ 0x5bd1e995), out = [];
  let t = performance.now(); for (let i = 0; i < n; i++) { const cls = classes[i % classes.length]; out.push({ cls, ...GEN[kind](r, cls) }); } const genMs = performance.now() - t;
  t = performance.now(); for (const o of out) o.v = explore(compile(o.board), { cap: CAP }); const verMs = performance.now() - t;
  t = performance.now(); const seen = new Set();
  out.forEach((o, i) => {
    if (o.v.solvable) { check.replayed++; if (!replay(o.board, o.v.solution)) check.replayBad++; const k = G.canon(o.board); o.dup = seen.has(k); seen.add(k); }
    if (o.sol && !replay({ ...o.board, trees: [], logs: o.board.logs.slice(0, o.board.R) }, o.sol)) check.bareReplayBad++; // 足す前の手順は必ず通るはず
    o.ship = o.v.solvable && !o.dup && o.v.length >= 1 && o.v.length <= 8; o.pre = G.staticOK(o.board);
    if (an && o.v.solvable) { const c = compile(o.board), { g, alive, ...A } = analyze(c, q); o.A = A; }
    if (i < bruteN) { const B = brute(o.board, 1500); if (B) { check.bruteBoards++; const full = o.A || o.v; if (B.length !== o.v.length || B.states !== full.states || (o.A && B.dead !== o.A.dead)) check.bruteBad++; } }
  });
  return { out, genMs, verMs, anMs: performance.now() - t };
}
function row(name, method, { out, genMs, verMs, anMs }, whole = true) {
  const P = out.filter(o => o.v.solvable), S = out.filter(o => o.ship), A = P.filter(o => o.A && !o.A.capped).map(o => ({ ...o.A, o }));
  const st = out.map(o => o.v.states);
  const x = { name, method, n: out.length, pass: P.length, passRate: rd(P.length / out.length), ship: S.length, meanLen: rd(mean(P.map(o => o.v.length)), 2), hist: hist(P.map(o => o.v.length)), shipHist: hist(S.map(o => o.v.length)), ge3: S.filter(o => o.v.length >= 3).length, ge5: S.filter(o => o.v.length >= 5).length, over8: P.filter(o => o.v.length > 8).length, dup: P.filter(o => o.dup).length,
    attemptsMean: rd(mean(out.map(o => o.attempts)), 2), statesTotal: st.reduce((a, b) => a + b, 0), statesMean: rd(mean(st), 1), statesP99: pct(st, .99), statesMax: Math.max(...st), statesPerShip: rd(st.reduce((a, b) => a + b, 0) / S.length, 1), capped: out.filter(o => o.v.capped).length,
    prefilterPass: out.filter(o => o.pre).length, prefilterThenBfs: rd(P.length / out.filter(o => o.pre).length), prefilterWrong: P.filter(o => !o.pre).length };
  if (whole) Object.assign(x, { genMs: rd(genMs, 1), verMs: rd(verMs, 1), analysisMs: rd(anMs, 1) });
  if (method === 'b') {
    x.stepsMean = rd(mean(out.map(o => o.steps)), 2); x.boundViolations = P.filter(o => o.v.length > o.steps).length; x.tight = P.filter(o => o.v.length === o.steps).length;
    const bk = out.filter(o => !o.intact); x.decoyBroke = bk.length; x.decoyBrokeRate = rd(bk.length / out.length); x.decoyBrokeUnsolvable = bk.filter(o => !o.v.solvable).length; x.decoyBrokeButSolvable = bk.filter(o => o.v.solvable).length; x.intactButUnsolvable = out.filter(o => o.intact && !o.v.solvable).length;
    x.brokeByTreesOnly = bk.filter(o => o.cause.tree && !o.cause.log).length; x.brokeByLogsOnly = bk.filter(o => !o.cause.tree && o.cause.log).length; x.brokeByEither = bk.filter(o => o.cause.tree && o.cause.log).length; x.brokeByCombination = bk.filter(o => !o.cause.tree && !o.cause.log).length;
  }
  if (A.length) {
    const dz = A.filter(a => a.dead > 0), sa = A.filter(a => a.o.ship), safe = sa.filter(a => !a.dead);
    Object.assign(x, { deadBoards: dz.length, deadBoardRate: rd(dz.length / A.length), firstPushDead: rd(mean(A.map(a => a.first))), randDead: rd(mean(A.map(a => a.rand.D))), randWin: rd(mean(A.map(a => a.rand.V))), randStepsToDead: rd(mean(dz.filter(a => a.rand.D).map(a => a.rand.S)), 2), riverBiasDead: rd(mean(A.map(a => a.river.D))), fatalIsWaterDrop: rd(A.reduce((s, a) => s + a.rand.W, 0) / A.reduce((s, a) => s + a.rand.Dn, 0)), undoWin300: rd(mean(A.map(a => a.undo.V))), undoCount: rd(mean(A.map(a => a.undo.U)), 2), undoPushes: rd(mean(A.map(a => a.undo.X)), 1),
      deadStateShareMean: rd(mean(A.map(a => a.dead / a.states))), deadStateSharePooled: rd(A.reduce((s, a) => s + a.dead, 0) / A.reduce((s, a) => s + a.states, 0)), deadShareNonWinMean: rd(mean(A.map(a => a.dead / (a.states - a.wins)))), silentDeadShare: rd(A.reduce((s, a) => s + a.silent, 0) / A.reduce((s, a) => s + a.dead, 0)),
      riskyStepsOnSolution: rd(mean(A.map(a => a.risky / a.length))), statesFullTotal: A.reduce((s, a) => s + a.states, 0), statesFullMax: Math.max(...A.map(a => a.states)), statesFullVsBfs: rd(A.reduce((s, a) => s + a.states, 0) / A.reduce((s, a) => s + a.o.v.states, 0), 2),
      ship_deadBoardRate: rd(sa.filter(a => a.dead).length / sa.length), ship_randDead: rd(mean(sa.map(a => a.rand.D))), ship_riverBiasDead: rd(mean(sa.map(a => a.river.D))),
      ship_noDead: safe.length, ship_noDead_hist: hist(safe.map(a => a.length)), ship_noDead_ge3: safe.filter(a => a.length >= 3).length, choices_noDead_ge3: rd(mean(safe.filter(a => a.length >= 3).map(a => a.choices)), 2), choices_dead_ge3: rd(mean(sa.filter(a => a.length >= 3 && a.dead).map(a => a.choices)), 2), ship_randDeadLe10: sa.filter(a => a.rand.D <= .1).length, ship_randDeadLe10_ge3: sa.filter(a => a.rand.D <= .1 && a.length >= 3).length, ship_randDeadLe30: sa.filter(a => a.rand.D <= .3).length, ship_randDeadLe30_ge3: sa.filter(a => a.rand.D <= .3 && a.length >= 3).length,
      randDeadByLen: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(k => [k, rd(mean(sa.filter(a => a.length === k).map(a => a.rand.D)), 3)])) });
  }
  return x;
}
const rows = [], NM = { a: ['(a) でたらめ＋局所の制約', 'a'], b: ['(b) 逆向き＋飾りを後から足す', 'b'], b_replay: ['(b′) 逆向き＋飾りの後に手順を再生して確認', 'b'] };
for (const k of ['a', 'b', 'b_replay']) { const R = run(k, N, SEED, undefined, { bruteN: 300 }); rows.push(row(NM[k][0], NM[k][1], R)); for (const c of 'SML') rows.push(row(`${NM[k][0]}／${c}`, NM[k][1], { out: R.out.filter(o => o.cls === c) }, false)); }
// 付随1: 種による振れ (10種×600)
const spread = {}; for (const k of ['a', 'b', 'b_replay']) { const p = []; for (let s = 1; s <= 10; s++) { const { out } = run(k, 600, SEED + s * 1000, undefined, { an: false }); p.push(out.filter(o => o.v.solvable).length / 600); } spread[k] = { mean: rd(mean(p)), min: rd(Math.min(...p)), max: rd(Math.max(...p)) }; }
// 付随2: 丸太を増やすと検証はどこまで重くなるか (L の盤で本数だけ変える。木 0〜2本、T は 4〜8 のまま)
const scale = []; for (const logs of [2, 3, 4, 5, 6]) { const id = 'X' + logs; G.CLASSES[id] = { B: 5, h: 4, R: [2, 2], extra: [logs - 2, logs - 2], trees: [0, 2], T: [4, 8] };
  for (const k of ['a', 'b_replay']) { const R = run(k, 60, SEED + logs, [id]), x = row('', 'x', R, false); scale.push({ logs, method: k, n: 60, pass: x.pass, meanLen: x.meanLen, statesMean: x.statesMean, statesMax: x.statesMax, capped: x.capped, statesFullMean: rd(x.statesFullTotal / x.pass, 0), statesFullMax: x.statesFullMax, deadBoardRate: x.deadBoardRate, firstPushDead: x.firstPushDead, randDead: x.randDead, riverBiasDead: x.riverBiasDead, deadStateSharePooled: x.deadStateSharePooled, ship_noDead: x.ship_noDead }); } }
// 例の盤面 (目で確かめる用)。 .岸 T木 o丸太 r うさぎ ~水
const pic = b => { const { g, logs, me } = grid(b); for (const [x, y] of logs) g[y][x] = 'o'; g[me[1]][me[0]] = 'r'; return g.map(z => z.join('')); };
const ex = {}; { const { out } = run('b', 300, SEED, undefined, {}); const pick = f => { const o = out.find(f); return o && { cls: o.cls, board: pic(o.board), steps: o.steps, bfs: o.v.length, plan: o.sol.map(([c, d]) => `(${c % (o.board.B + o.board.R)},${Math.floor(c / (o.board.B + o.board.R))})${'RLDU'[d]}`).join(' '), randDead: o.A?.rand.D }; };
  ex.brokenByTreeUnsolvable = pick(o => !o.intact && o.cause.tree && !o.v.solvable); ex.brokenButLongerDetour = pick(o => !o.intact && o.v.length > o.steps); ex.shippedButDeadly = pick(o => o.ship && o.cls === 'S' && o.v.length === 3 && o.A.rand.D > .7); ex.shippedNoDead = pick(o => o.ship && o.v.length >= 3 && !o.A.dead); }
const res = { id: 'V4', title: '戻せないルールの追試4: 丸太を川に押して橋にする', conditions: { seed: SEED, n: N, cap: CAP, classes: Object.fromEntries(['S', 'M', 'L'].map(k => [k, G.CLASSES[k]])), randomPlay: '100回/盤、最大300手、押せる手を一様に選ぶ', riverBias: '半分の確率で川向きの手から選ぶ', dup: '上下反転と、同じ歩行範囲内のうさぎの位置違いを同一視', histIs: 'hist は合格盤面、shipHist は出荷盤面' }, check, rows, spread, scale, examples: ex, totalMs: 0 };
res.totalMs = Date.now() - T0; writeFileSync(new URL('./result.json', import.meta.url), JSON.stringify(res, null, 1));
for (const x of rows) console.log(x.name, x.passRate, x.ship, x.statesPerShip, x.deadBoardRate, x.randDead, x.riverBiasDead, x.fatalIsWaterDrop, x.undoWin300, x.undoCount, x.undoPushes, x.ship_noDead_ge3); console.log(check, spread, res.totalMs); console.table(scale); console.log(JSON.stringify(ex, null, 1));
