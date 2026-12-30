// V5「渡ると流される板」: 元のルールから可逆性だけを壊したときの追試。 node run.mjs → result.json
import fs from 'node:fs';
import { compile } from '../../src/rules.mjs';
import { solve } from '../../src/solver.mjs';
import { rng, classOf, opts } from '../../src/common.mjs';
import { genRandom } from '../../src/gen_random.mjs';
import { genReverse } from '../../src/gen_reverse.mjs';
import { normalize, dupKey } from '../../src/codec.mjs';
import { genFlow } from './gen_flow.mjs';
import { bfs, graph, deadOf, absorb, within, trials, cfg } from './flow.mjs';
import { Referee } from './indep.mjs';
opts.feasible = true;
const N = 2000, SEED = 556005, now = () => performance.now(), T0 = now();
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null, sum = a => a.reduce((x, y) => x + y, 0);
const med = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : null;
const hist = a => a.reduce((o, v) => (o[v] = (o[v] || 0) + 1, o), {});
const R = (x, d = 4) => x === null ? null : +x.toFixed(d);
const rawKey = b => b.w + 'x' + b.h + '|' + b.rocks.map(p => p.join()).sort().join(';') + '|' + b.planks.map(p => p.len + ':' + p.at).sort().join(';');

function make(gen, n = N, seed = SEED) { const r = rng(seed), o = []; for (let i = 0; i < n; i++) { const t = now(), g = gen(r, classOf(i)); o.push({ i, cls: classOf(i), board: normalize(g.board), attempts: g.attempts, steps: g.steps, trace: g.trace, genMs: now() - t }); } return o; }

function measure(boards, v, name, method, { light = false, audit = true } = {}) {
  const tr = rng(991), rows = boards.map(b => {
    const t = now(), cb = compile(b.board), s = bfs(cb, v), verMs = now() - t, x = { ...b, ...s, cb, verMs };
    if (s.ok) {
      const t2 = now(), g = graph(cb, v), d = deadOf(g);
      Object.assign(x, { full: g.win.length, wins: g.win.filter(Boolean).length, dead: d.dead, stuck: d.stuck, trap: d.dead > 0, moves0: g.next[0].length, deadNow: 0 });
      x.fullMs = now() - t2;
      x.firstKill = mean(g.next[0].map(k => d.can[k] ? 0 : 1)); // 最初の1手で手詰まりに入る確率
      if (d.dead && !light) { const a = absorb(g, d.can); x.p = a.p; x.residual = a.residual; x.w8 = within(g, d.can, 8); const q = trials(g, d.can, tr, 10); x.mc = q.dead / 10; x.mcOpen = q.open; }
      else { x.p = 0; x.residual = 0; x.w8 = light ? { dead: 0, win: 0 } : within(g, d.can, 8); x.mc = 0; x.mcOpen = 0; }
    }
    return x;
  });
  const ok = rows.filter(r => r.ok), seen = new Set(), seen2 = new Set();
  const ship = ok.filter(r => { const k = dupKey(r.board); if (r.len < 1 || r.len > 8 || seen.has(k)) return false; seen.add(k); return true; });
  const shipDir = ok.filter(r => { const k = rawKey(r.board); if (r.len < 1 || r.len > 8 || seen2.has(k)) return false; seen2.add(k); return true; });
  const trap = ok.filter(r => r.trap), safe = ship.filter(r => !r.trap);
  const by = {}; for (const c of 'SML') { const x = rows.filter(r => r.cls === c), y = x.filter(r => r.ok); by[c] = { n: x.length, pass: y.length, meanLen: R(mean(y.map(r => r.len))), trapBoards: y.filter(r => r.trap).length, trapRate: R(y.filter(r => r.trap).length / y.length), pDeadRandom: R(mean(y.map(r => r.p))) }; }
  const byLen = {}; for (const r of ok) { const o = byLen[Math.min(r.len, 6)] ??= { n: 0, trap: 0, p: 0 }; o.n++; o.trap += r.trap; o.p += r.p; } for (const o of Object.values(byLen)) { o.trapRate = R(o.trap / o.n); o.p = R(o.p / o.n); }
  const out = { name, method, variant: v, n: rows.length, pass: ok.length, passRate: R(ok.length / rows.length), ship: ship.length, shipNoFlip: shipDir.length, meanLen: R(mean(ok.map(r => r.len))), hist: hist(ok.map(r => r.len)), ge3: ship.filter(r => r.len >= 3).length, ge5: ship.filter(r => r.len >= 5).length,
    attemptsMean: R(mean(rows.map(r => r.attempts))), statesTotal: sum(rows.map(r => r.states)), statesMax: Math.max(...rows.map(r => r.states)), capped: rows.filter(r => r.capped).length,
    // ---- 手詰まり (解けた盤面だけが対象)
    trapBoards: trap.length, trapRate: R(trap.length / ok.length), // 手詰まりに入れる盤面
    shipTrapFree: safe.length, shipTrapFreeGe3: safe.filter(r => r.len >= 3).length, shipTrapFreeGe5: safe.filter(r => r.len >= 5).length, meanLenTrapFree: R(mean(safe.map(r => r.len))),
    fullStatesTotal: sum(ok.map(r => r.full)), fullStatesMax: Math.max(...ok.map(r => r.full)), passStatesTotal: sum(ok.map(r => r.states)),
    deadStates: sum(ok.map(r => r.dead)), deadStateRate: R(sum(ok.map(r => r.dead)) / sum(ok.map(r => r.full))), deadStateRateNonWin: R(sum(ok.map(r => r.dead)) / sum(ok.map(r => r.full - r.wins))), deadStateRatePerBoard: R(mean(ok.map(r => r.dead / r.full))),
    deadInvisible: R(sum(ok.map(r => r.dead - r.stuck)) / Math.max(1, sum(ok.map(r => r.dead)))), // もう勝てないのに、まだ動かせる板がある状態の割合
    firstMoveKill: R(mean(ok.map(r => r.firstKill))), };
  if (!light) Object.assign(out, { pDeadRandom: R(mean(ok.map(r => r.p))), pDeadRandomTrapOnly: R(mean(trap.map(r => r.p))), pDeadRandomMedian: R(med(ok.map(r => r.p))), pDeadOver10pct: ok.filter(r => r.p > 0.1).length, pDeadOver50pct: ok.filter(r => r.p > 0.5).length, pDeadMonteCarlo10: R(mean(ok.map(r => r.mc))), monteCarloUnfinished: sum(ok.map(r => r.mcOpen)), absorbResidualMax: Math.max(...ok.map(r => r.residual)),
    pDeadWithin8: R(mean(ok.map(r => r.w8.dead))), pWinWithin8: R(mean(ok.map(r => r.w8.win))) });
  Object.assign(out, { byClass: by, byLen, genMs: R(sum(rows.map(r => r.genMs)), 1), verMs: R(sum(rows.map(r => r.verMs)), 1), trapCheckMs: R(sum(ok.map(r => r.fullMs)), 1) });
  // 「手詰まりなし」まで確かめて出荷するときに調べる状態の数。元のルールでは、解けると分かった時点で済む (証明済み) ので BFS だけ。
  const strict = v === 'O' ? out.statesTotal : out.statesTotal - out.passStatesTotal + out.fullStatesTotal;
  Object.assign(out, { statesStrictTotal: strict, statesPerShipTrapFree: R(strict / safe.length, 1), statesPerShipTrapFreeGe3: R(strict / out.shipTrapFreeGe3, 1), statesPerShipTrapFreeGe5: R(strict / out.shipTrapFreeGe5, 1), attemptsPerShipTrapFree: R(out.attemptsMean * rows.length / safe.length, 2) });
  if (rows[0].steps !== undefined) Object.assign(out, { stepsMean: R(mean(rows.map(r => r.steps))), boundViolations: ok.filter(r => r.len > r.steps).length + rows.filter(r => !r.ok).length, boundViolationsUnsolvable: rows.filter(r => !r.ok).length, tight: ok.filter(r => r.len === r.steps).length });
  const tA = now(); if (audit) { // 別実装による確認
    const co = (r, to) => { const s = r.cb.slots[to]; return s ? [s.x1, s.y1, s.x2, s.y2] : null; };
    out.replayOK = ok.filter(r => new Referee(r.board, v).replay(r.sol.map(([i, to]) => [i, co(r, to)]))).length;
    if (rows[0].trace) out.traceOK = rows.filter(r => new Referee(r.board, v).replayLoose(r.trace)).length;
    let n = 0, bad = 0, tp = 0; for (const r of rows.slice(0, 150)) { const e = new Referee(r.board, v).explore(); n++; tp += e.trap; if (e.len !== r.len || (r.ok && e.trap !== r.trap)) bad++; } out.indepChecked = n; out.indepMismatch = bad; out.indepTrapBoards = tp;
    if (v === 'O') out.matchesOriginalSolver = rows.filter(r => { const s = solve(r.cb); return s.solvable === r.ok && s.length === r.len; }).length;
  }
  console.log(name, 'gen', out.genMs, 'ver', out.verMs, 'trap', out.trapCheckMs, 'audit', Math.round(now() - tA));
  return { out, rows };
}

const rowsOut = [], keep = {}, V = { O: '元のルール(可逆)', A: '変種A 下流だけ・岸へ戻せる', B: '変種B 下流だけ・岸へも戻せない' };
const A = make((r, c) => genRandom(r, c)), log = m => console.log(((now() - T0) / 1000).toFixed(1) + 's', m);
for (const v of 'OAB') { const m = measure(A, v, `${V[v]} / (a)`, 'a'); rowsOut.push(m.out); keep['a' + v] = m.rows; log(m.out.name); }
const Bs = {}; for (const v of 'OAB') { Bs[v] = make((r, c) => genFlow(r, c, v)); const m = measure(Bs[v], v, `${V[v]} / (b)`, 'b'); rowsOut.push(m.out); keep['b' + v] = m.rows; log(m.out.name); }
// 写した生成器は、元のルールでは元の生成器と同じ盤面を出すか
const orig = make((r, c) => genReverse(r, c)); const sameAsOriginalB = orig.filter((o, i) => rawKey(o.board) === rawKey(Bs.O[i].board) && o.steps === Bs.O[i].steps).length;
// 逆の手を直し忘れた (b): 元の可逆ルールの逆向き生成のまま、変種のルールで検証
for (const v of 'AB') { const m = measure(orig, v, `${V[v]} / (b) 逆の手を元のままにした場合`, 'b', { audit: false }); m.out.extra = '参考'; rowsOut.push(m.out); keep['n' + v] = m.rows; log(m.out.name); }

// 同じ盤面での対比較: 可逆なら解けた盤面が、変種でどうなるか
const paired = {};
for (const [k, set] of [['a', 'a'], ['b_original_boards', 'n']]) for (const v of 'AB') {
  const o = k === 'a' ? keep.aO : keep.bO, x = keep[set + v], base = o.map((r, i) => [r, x[i]]).filter(([r]) => r.ok), both = base.filter(([, y]) => y.ok);
  paired[`${k}/${v}`] = { solvableOriginal: base.length, stillSolvable: both.length, lost: base.length - both.length, gained: o.filter((r, i) => !r.ok && x[i].ok).length, sameLen: both.filter(([p, y]) => p.len === y.len).length, longer: both.filter(([p, y]) => y.len > p.len).length, shorter: both.filter(([p, y]) => y.len < p.len).length, meanLenOriginal: R(mean(both.map(([p]) => p.len))), meanLenVariant: R(mean(both.map(([, y]) => y.len))),
    lostByOriginalLen: hist(base.filter(([, y]) => !y.ok).map(([p]) => p.len)), solvableByOriginalLen: hist(base.map(([p]) => p.len)) };
}
log('paired');
// 付随 (node run.mjs extra → result_extra.json): 縦向きの板の「行」の決め方の感度と、別の種でのばらつき
if (process.argv[2] === 'extra') {
  const L = { light: true, audit: false }, one = (v, m, s, n) => measure(make(m === 'a' ? (r, c) => genRandom(r, c) : (r, c) => genFlow(r, c, v), n, s), v, '', m, L).out, sens = {}, spread = {};
  for (const mode of ['center', 'top', 'bottom']) { cfg.rowMode = mode; for (const v of 'AB') for (const m of 'ab') { const o = one(v, m, SEED, 1000); sens[`${mode}/${v}/${m}`] = { passRate: o.passRate, trapRate: o.trapRate, deadStateRate: o.deadStateRate, meanLen: o.meanLen }; } } cfg.rowMode = 'center';
  for (const v of 'OAB') for (const m of 'ab') { const x = [11, 22, 33, 44, 55].map(s => one(v, m, s, 600)), g = k => [Math.min(...x.map(o => o[k])), Math.max(...x.map(o => o[k]))]; spread[v + '/' + m] = { seeds: 5, n: 600, passRate: g('passRate'), trapRate: g('trapRate'), deadStateRate: g('deadStateRate'), meanLen: g('meanLen') }; }
  fs.writeFileSync(new URL('./result_extra.json', import.meta.url), JSON.stringify({ rowModeSensitivity: sens, spread }, null, 1)); console.log(JSON.stringify({ sens, spread }, null, 0)); process.exit(0);
}
const result = { id: 'V5', title: '渡ると流される板 — 可逆性だけを壊した追試', conditions: { n: N, seed: SEED, classes: 'classOf(i) の順 (S/M/L)', feasible: true, cap: 300000, rule: '板は川の上では下流側(中心の y が大きい)か同じ行にだけ置き直せる。岸の板はどこへでも置ける。A=岸へ戻せる B=岸へ戻せない', aBoards: '(a) は3ルールとも同じ2,000盤面', meanLenHist: 'meanLen と hist は pass 全体、ge3/ge5 は ship', randomModel: '合法手 (板,行き先) を一様に選ぶ。pDeadRandom は渡りきる前に「もう勝てない状態」へ入る確率の厳密値を盤面平均したもの', dead: 'もう勝てない状態 = そこから何をしても渡れない状態。deadInvisible はそのうち、まだ動かせる板が残っている割合', boundViolations: '最短が戻した手数を超えた数と、解けなかった数 (boundViolationsUnsolvable) の合計', ship: '上下反転は同一視 (共通の定義)。流れがあると上下反転は別の問題なので、同一視しない数を shipNoFlip に出した', independent: 'indepChecked = 先頭150盤面を別実装 indep.mjs の総当たりで照合 (解けるか・最短手数・手詰まりに入れるか)。replayOK = 解答を別実装で再生できた数' }, rows: rowsOut, paired, sameAsOriginalB, node: process.version, totalSec: R((now() - T0) / 1000, 1) };
fs.writeFileSync(new URL('./result.json', import.meta.url), JSON.stringify(result, null, 1));
log('done');
