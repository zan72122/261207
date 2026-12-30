// V2 飛び石: node run.mjs だけで全部を再現し、result.json を書く
import fs from 'node:fs';
import { compile, solve, analyse, replay, pathOf, brute } from './rules.mjs';
import { rng, classOf, CLASSES, connectedOK, genRandom, genReverse } from './gen.mjs';
const N = 2000, SEED = 556002, t00 = performance.now(), now = () => performance.now();
const hist = a => { const o = {}; for (const v of a.slice().sort((x, y) => x - y)) o[v] = (o[v] || 0) + 1; return o; };
const sum = a => a.reduce((x, y) => x + y, 0), mean = a => a.length ? sum(a) / a.length : null;
const q = (a, p) => { a = a.slice().sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : null; };
const R = (x, d = 4) => x == null ? null : +x.toFixed(d);
const enc = b => b.w + ':' + b.stones.map(s => s[0] * 100 + s[1] * 10 + s[2]).sort((x, y) => x - y).join();
const dupKey = b => { const f = { ...b, stones: b.stones.map(([x, y, z]) => [x, b.h - 1 - y, z]) }; const p = enc(b), k = enc(f); return p < k ? p : k; };
const problems = [];

function verify(board, extra) {
  let t = now(); const c = compile(board), v = solve(c); const verMs = now() - t;
  t = now(); const an = analyse(c); const anMs = now() - t;
  if (v.ok !== an.alive) problems.push(['solve と analyse が不一致', board]);
  if (v.ok && !replay(board, pathOf(board, v.solution))) problems.push(['解答の再生に失敗', board]);
  return { ...extra, board, ...v, an, verMs, anMs, conn: connectedOK(board) };
}
function generate(method, seed, maxD, n = N) {
  const r = rng(seed), out = [];
  for (let i = 0; i < n; i++) { const cls = classOf(i), t = now(), g = (method === 'a' ? genRandom : genReverse)(r, cls, maxD); out.push({ i, cls, ...g, genMs: now() - t }); }
  return out;
}
const CRIT = { // 出荷 (合格・1〜8手・重複なし) に、さらに足す基準
  'K0 解けるだけ': x => true,
  'K1 手詰まりが1つも無い': x => x.an.doomed === 0,
  'K1+ 手詰まりが無く、選ぶ場面が1回以上ある': x => x.an.doomed === 0 && x.an.choice,
  'K2 でたらめで手詰まり 25%以下': x => x.an.pRandom <= .25,
  'K2 でたらめで手詰まり 50%以下': x => x.an.pRandom <= .5,
  'K2+ でたらめで手詰まり 50%以下、選ぶ場面あり、3手以上': x => x.an.pRandom <= .5 && x.an.choice && x.len >= 3,
  'K3 まちがいがすぐ分かる(まちがえて跳んだら、その場で動けない)': x => x.an.delayMax === 0,
  'K3+ すぐ分かり、選ぶ場面あり': x => x.an.delayMax === 0 && x.an.choice,
};
function row(name, method, rows, extra = {}) {
  const ok = rows.filter(x => x.ok), ng = rows.filter(x => !x.ok), seen = new Set();
  const ship = ok.filter(x => { const k = dupKey(x.board); if (x.len < 1 || x.len > 8 || seen.has(k)) return false; seen.add(k); return true; });
  const att = sum(rows.map(x => x.attempts)), trap = ok.filter(x => x.an.doomed > 0);
  const dead = xs => { const t = xs.filter(x => x.an.doomed > 0), dh = {}; for (const x of xs) for (const [k, v] of Object.entries(x.an.delayHist)) dh[k] = (dh[k] || 0) + v; return {
    solvable: xs.length, canDeadEnd: t.length, canDeadEndRate: R(t.length / xs.length),
    pStuckRandomMean: R(mean(xs.map(x => x.an.pRandom))), pStuckRandomMedian: R(q(xs.map(x => x.an.pRandom), .5)), pStuckRandomP90: R(q(xs.map(x => x.an.pRandom), .9)),
    pStuckLook1Mean: R(mean(xs.map(x => x.an.pLook))),
    doomedStates: sum(xs.map(x => x.an.doomed)), reachableStates: sum(xs.map(x => x.an.states)), doomedShare: R(sum(xs.map(x => x.an.doomed)) / sum(xs.map(x => x.an.states))), doomedShareBoardMean: R(mean(xs.map(x => x.an.doomed / x.an.states))),
    fatalMoves: sum(xs.map(x => x.an.fatal)), hopsAfterFatalMean: R(sum(xs.map(x => x.an.delaySum)) / Math.max(1, sum(xs.map(x => x.an.fatal)))), hopsAfterFatalHist: dh, noChoice: xs.filter(x => !x.an.choice).length }; };
  const o = { name, method, n: rows.length, pass: ok.length, passRate: R(ok.length / rows.length), ship: ship.length, meanLen: R(mean(ok.map(x => x.len)), 3), hist: hist(ok.map(x => x.len)),
    ge3: ship.filter(x => x.len >= 3).length, ge5: ship.filter(x => x.len >= 5).length, tooLong: ok.filter(x => x.len > 8).length, duplicates: ok.filter(x => x.len <= 8).length - ship.length,
    attemptsMean: R(att / rows.length, 3), statesTotal: sum(rows.map(x => x.states)), statesMax: Math.max(...rows.map(x => x.states)), capped: rows.filter(x => x.capped).length,
    statesTotalFull: sum(rows.map(x => x.an.states)), statesMaxFull: Math.max(...rows.map(x => x.an.states)),
    genMs: R(sum(rows.map(x => x.genMs ?? 0)), 1), verMs: R(sum(rows.map(x => x.verMs)), 1), fullVerMs: R(sum(rows.map(x => x.anMs)), 1),
    stonesMean: R(mean(rows.map(x => x.board.stones.length)), 3), flowersMean: R(mean(rows.map(x => x.board.stones.filter(s => s[2]).length)), 3), stonesUnusedMean: R(mean(ok.map(x => x.board.stones.length - (x.len - 1))), 3),
    failDisconnected: ng.filter(x => !x.conn).length, failOnlySearchFinds: ng.filter(x => x.conn).length,
    deadEnd: dead(ok), criteria: Object.fromEntries(Object.entries(CRIT).map(([k, f]) => { const s = ship.filter(f); return [k, { ship: s.length, ofGenerated: R(s.length / rows.length), generatedPerShip: s.length ? R(rows.length / s.length, 2) : null, attemptsPerShip: s.length ? R(att / s.length, 2) : null, statesPerShip: s.length ? R(sum(rows.map(x => k.startsWith('K0') ? x.states : x.states + (x.ok ? x.an.states : 0))) / s.length, 1) : null, meanLen: R(mean(s.map(x => x.len)), 2), ge5: s.filter(x => x.len >= 5).length, byClass: hist2(s.map(x => x.cls)) }]; })),
    byClass: Object.fromEntries(['S', 'M', 'L'].map(c => { const x = rows.filter(y => y.cls === c), k = x.filter(y => y.ok); return [c, { n: x.length, pass: k.length, ship: ship.filter(y => y.cls === c).length, meanLen: R(mean(k.map(y => y.len)), 2), canDeadEnd: k.filter(y => y.an.doomed > 0).length, pStuckRandomMean: R(mean(k.map(y => y.an.pRandom))), doomedShare: R(sum(k.map(y => y.an.doomed)) / sum(k.map(y => y.an.states))), statesMaxFull: Math.max(...x.map(y => y.an.states)) }]; })) };
  if (method === 'b') Object.assign(o, { stepsMean: R(mean(rows.map(x => x.steps)), 3), stepsHist: hist(rows.map(x => x.steps)), boundViolations: ok.filter(x => x.len > x.steps).length, tight: ok.filter(x => x.len === x.steps).length, intendedPathBroken: rows.filter(x => !replay(x.board, x.path)).length, decoysMean: R(mean(rows.map(x => x.decoys)), 3), unsolvableAfterDecoys: ng.length });
  return Object.assign(o, extra);
}
const hist2 = a => a.reduce((o, v) => (o[v] = (o[v] || 0) + 1, o), {});
for (const m of 'ab') generate(m, 1, 3, 300).forEach(g => verify(g.board, g)); // 温め (結果は使わない)

const out = [], A = generate('a', SEED, 3), B = generate('b', SEED, 3);
const va = A.map(g => verify(g.board, g)), vb = B.map(g => verify(g.board, g));
const vn = B.map(g => verify(g.naive, { ...g, board: g.naive })), v0 = B.map(g => verify(g.bare, { ...g, board: g.bare, decoys: 0 }));
out.push(row('(a) でたらめ＋局所の制約', 'a', va), row('(b) 逆向き（正解の跳び道に飾りを置かない）', 'b', vb));
out.push(row('(b0) 逆向き・同じ道と花で、飾りを空きマスのどこにでも置く', 'b', vn), row('(b-) 逆向き・同じ道と花で、飾りなし', 'b', v0));
// 飾りの影響 (同じ道・同じ花での対比較)
const paired = { n: N, decoysZero: B.filter(g => g.decoys === 0).length,
  careful: { unsolvable: vb.filter(x => !x.ok).length, trapNewlyCreated: vb.filter((x, i) => v0[i].an.doomed === 0 && x.an.doomed > 0).length, trapRemoved: vb.filter((x, i) => v0[i].an.doomed > 0 && x.an.doomed === 0).length, shorter: vb.filter((x, i) => x.len < v0[i].len).length },
  naive: { pathBroken: vn.filter(x => !replay(x.board, x.path)).length, unsolvable: vn.filter(x => !x.ok).length, solvableByOtherRoute: vn.filter(x => x.ok && !replay(x.board, x.path)).length, longerThanSteps: vn.filter(x => x.ok && x.len > x.steps).length } };
const ex = vn.find(x => !x.ok && x.cls === 'S') ?? vn.find(x => !x.ok); if (ex) paired.naive.example = { board: ex.board, intendedPath: ex.path };
// 「保証」が本当に破れる場合: 花を道の石だけでなく、飾りも含めた全部の石から引く
const r1 = rng(SEED + 7);
const v1 = B.map(g => { const f = new Set(r1.shuffle(g.board.stones.map((_, i) => i)).slice(0, g.spec.flowers)), board = { ...g.board, stones: g.board.stones.map(([x, y], i) => [x, y, f.has(i) ? 1 : 0]) }; return verify(board, { ...g, board }); });
out.push(row('(b1) 逆向きだが、花を飾りも含めた全部の石から引く（わざと壊した版）', 'b', v1));
// (b+) 手詰まりの無い「飾りなし」盤面から始め、飾りを1つ置くたびに全状態を調べ、手詰まりが生まれない所にだけ置く
const r2 = rng(SEED + 9); let checks = N; const plus = [];
B.forEach((g, i) => {
  if (v0[i].an.doomed) return;
  let b = g.bare, left = g.decoys; const free = []; for (let x = 1; x <= b.w; x++) for (let y = 0; y < b.h; y++) if (!b.stones.some(s => s[0] === x && s[1] === y)) free.push([x, y, 0]);
  for (const c of r2.shuffle(free)) { if (!left) break; const t = { ...b, stones: b.stones.concat([c]) }; checks++; if (analyse(compile(t)).doomed === 0) { b = t; left--; } }
  plus.push(verify(b, { ...g, board: b, short: left }));
});
{ const seen = new Set(), pick = plus.filter(x => { const k = dupKey(x.board); if (!x.ok || x.an.doomed || x.len > 8 || seen.has(k)) return false; seen.add(k); return true; }), full = pick.filter(x => !x.short);
  const d = xs => ({ ship: xs.length, withChoice: xs.filter(x => x.an.choice).length, withChoiceByClass: hist2(xs.filter(x => x.an.choice).map(x => x.cls)), meanLen: R(mean(xs.map(x => x.len)), 2), ge5WithChoice: xs.filter(x => x.an.choice && x.len >= 5).length, stonesMean: R(mean(xs.map(x => x.board.stones.length)), 2) });
  paired.plus = { generated: N, safeBare: plus.length, fullChecks: checks, checksPerShipWithChoice: R(checks / full.filter(x => x.an.choice).length, 2), reachedStoneTarget: d(full), includingFewerStones: d(pick) }; }
// 2つ目の実装との照合 (全 a・b・b0 盤面)
const cross = { boards: 0, lenMismatch: 0, pMismatch: 0, trapMismatch: 0, maxCalls: 0 };
for (const x of [...va, ...vb, ...vn, ...v1, ...v0, ...plus]) { const z = brute(x.board); cross.boards++; cross.maxCalls = Math.max(cross.maxCalls, z.calls); if ((x.ok ? x.len : Infinity) !== z.min) cross.lenMismatch++; if (Math.abs(z.p - x.an.pRandom) > 1e-9) cross.pMismatch++; if (z.trap !== (x.an.doomed > 0)) cross.trapMismatch++; }
// 種の振れ
const spread = [];
for (let k = 1; k <= 8; k++) { const s = { seed: SEED + 1000 * k }; for (const m of 'ab') { const gs = generate(m, s.seed, 3), v = gs.map(g => verify(g.board, g)), o = row('', m, v); if (m === 'b') { const z = gs.map(g => [g, verify(g.naive, {})]); s.b0 = { unsolvable: z.filter(x => !x[1].ok).length, pathBroken: z.filter(x => !replay(x[0].naive, x[0].path)).length }; } s[m] = { pass: o.pass, ship: o.ship, canDeadEndRate: o.deadEnd.canDeadEndRate, pStuck: o.deadEnd.pStuckRandomMean, doomedShare: o.deadEnd.doomedShare, K1: o.criteria['K1 手詰まりが1つも無い'].ship, K1plus: o.criteria['K1+ 手詰まりが無く、選ぶ場面が1回以上ある'].ship, K2_50: o.criteria['K2 でたらめで手詰まり 50%以下'].ship, boundViolations: o.boundViolations }; } spread.push(s); }
// 跳べる距離の上限を変えたとき
for (const D of [2, 99]) for (const m of 'ab') out.push(row(`(${m}) 跳べる距離の上限 ${D === 99 ? 'なし' : D}`, m, generate(m, SEED, D).map(g => verify(g.board, g)), { maxD: D }));
const result = { id: 'V2', title: '戻せないルールでの追試・その2「飛び石」', conditions: { n: N, seed: SEED, maxD: 3, classes: CLASSES, classMix: '小・中・大を1枚ずつ順番に', retry: 60, stepCap: 8, ship: '合格・1〜8手・重複なし（上下反転は同一視）', stateCount: '到達できる状態（始まりを含み、勝った後は含まない）', pStuck: '合法手を等確率で選ぶときの厳密値（後ろからの計算。乱数の試行ではない）' }, rows: out, decoyEffect: paired, crosscheck: cross, spread, problems: problems.length, totalMs: R(now() - t00, 0) };
fs.writeFileSync(new URL('result.json', import.meta.url), JSON.stringify(result, null, 1));
if (problems.length) console.log('問題', problems.slice(0, 3));
for (const o of out) { const { criteria, byClass, ...p } = o; console.log(JSON.stringify(p)); console.table(criteria); console.log(JSON.stringify(byClass)); }
console.log(JSON.stringify({ paired, cross, problems: problems.length, ms: result.totalMs }, null, 1)); console.table(spread.map(s => ({ seed: s.seed, ...Object.fromEntries('ab'.split('').flatMap(m => Object.entries(s[m]).map(([k, v]) => [m + '_' + k, v]))) })));
