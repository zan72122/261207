// 引数なしで全部を再現し result.json を書く。種 556003。試し打ちの種は 777。
import { writeFileSync } from 'node:fs';
import { work, compile, solve, analyze, DIRS } from './ice.mjs';
import { rng, CLASSES, genA, genB, onlyC0, localOK } from './gen.mjs';
import { replay, replayStops, distByRelax } from './check.mjs';
const SEED = +(process.argv[2] || 556003), t0 = Date.now(), rd = (v, d = 4) => v == null || Number.isNaN(v) ? null : +v.toFixed(d);
const sum = a => a.reduce((p, q) => p + q, 0), mean = a => a.length ? sum(a) / a.length : null;
const dupKey = b => { const f = z => { const Y = y => z ? b.h - 1 - y : y; return [b.w, b.h, Y(b.sy), Y(b.gy)] + '|' + b.rocks.map(([x, y]) => Y(y) * b.w + x).sort((p, q) => p - q); }; const a = f(0), c = f(1); return a < c ? a : c; };
const bad = { replay: 0, relax: 0, deadRecount: 0, bfsVsAnalyze: 0, planBroken: 0 };
const cls = [CLASSES.S, CLASSES.M, CLASSES.L], cn = ['S', 'M', 'L'];

function make(method, n, seed, pick, deep = true) { // 生成→検証→解析。deep=false は別解法の照合を省く
  const r = rng(seed), stat = {}, out = []; let genMs = 0, verMs = 0;
  for (let i = 0; i < n; i++) {
    const c = pick(i); let w0 = work.n, t = performance.now();
    const o = method === 'a' ? genA(r, c) : method === 'a0' ? genA(r, c, onlyC0) : genB(r, c, method !== 'bn', stat, method !== 'bp');
    genMs += performance.now() - t; const gw = work.n - w0; w0 = work.n; t = performance.now();
    const cb = compile(o.b), s = solve(cb); verMs += performance.now() - t; const vw = work.n - w0; w0 = work.n;
    const an = analyze(cb), aw = work.n - w0;
    if (s.ok && !replay(o.b, s.sol.map(d => DIRS[d]))) bad.replay++;
    if (s.len !== (an.dist0 === Infinity ? -1 : an.dist0)) bad.bfsVsAnalyze++;
    if (deep) { const z = distByRelax(o.b, true); if (z.d0 !== s.len) bad.relax++; if (z.dead !== an.nDead || z.reach !== an.reach) bad.deadRecount++; }
    out.push({ i, o, s, an, gw, vw, aw, cls: i % 3 });
  }
  const seen = new Set(); for (const e of out) { if (!e.s.ok || e.s.len > 8) continue; const k = dupKey(e.o.b); if (seen.has(k)) continue; seen.add(k); e.ship = true; }
  return { out, stat, genMs, verMs };
}
function row(name, method, set, ex = {}) {
  const P = set.filter(e => e.s.ok), S = set.filter(e => e.ship), hist = {}; for (const e of P) hist[e.s.len] = (hist[e.s.len] || 0) + 1;
  const D = P.filter(e => e.an.nDead > 0), safe = S.filter(e => e.an.nDead === 0), per = (w, k) => k ? rd(w / k, 1) : null;
  const gw = sum(set.map(e => e.gw)), vw = sum(set.map(e => e.vw)), aw = sum(set.map(e => e.aw)), ge = (A, k) => A.filter(e => e.s.len >= k).length;
  const o = { name, method: method[0], n: set.length, pass: P.length, passRate: rd(P.length / set.length), ship: S.length, meanLen: rd(mean(P.map(e => e.s.len)), 3), hist, ge3: ge(S, 3), ge5: ge(S, 5), over8: P.filter(e => e.s.len > 8).length,
    attemptsMean: rd(mean(set.map(e => e.o.attempts)), 3), rocksMean: rd(mean(set.map(e => e.o.b.rocks.length)), 2),
    statesTotal: sum(set.map(e => e.s.states)), statesMax: Math.max(...set.map(e => e.s.states)), capped: 0, statesFullTotal: sum(set.map(e => e.an.reach + (e.an.g >= 0 ? 1 : 0))), statesFullMax: Math.max(...set.map(e => e.an.reach + (e.an.g >= 0 ? 1 : 0))),
    dead: { boardsWithDead: D.length, boardsRate: rd(D.length / P.length), pRandomDead: rd(mean(P.map(e => e.an.pDead))), pRandomDeadWhenPresent: rd(mean(D.map(e => e.an.pDead))), pDeadBy10: rd(mean(P.map(e => e.an.p10))), pWinBy10: rd(mean(P.map(e => e.an.w10))),
      stateFracMean: rd(mean(P.map(e => e.an.nDead / e.an.reach))), stateFracPooled: rd(sum(P.map(e => e.an.nDead)) / sum(P.map(e => e.an.reach))), firstMoveCanKill: P.filter(e => e.an.firstDead).length, deadStatesNoMove: sum(P.map(e => e.an.deadNoMove)), deadStatesMeanWhenPresent: rd(mean(D.map(e => e.an.nDead)), 2), pHalfOrMore: P.filter(e => e.an.pDead >= 0.5).length,
      irreversible1: rd(sum(P.map(e => e.an.no1)) / sum(P.map(e => e.an.edges))), neverBack: rd(sum(P.map(e => e.an.never)) / sum(P.map(e => e.an.edges))) },
    deadByLen: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(k => [k, P.filter(e => e.s.len === k)]).filter(q => q[1].length).map(([k, q]) => [k, { n: q.length, boardsRate: rd(q.filter(e => e.an.nDead).length / q.length, 3), pRandomDead: rd(mean(q.map(e => e.an.pDead)), 3) }])),
    safeShip: safe.length, safeGe3: ge(safe, 3), safeGe5: ge(safe, 5), safeMeanLen: rd(mean(safe.map(e => e.s.len)), 3), safeWinBy10: rd(mean(safe.map(e => e.an.w10))), safeWinBy30: rd(mean(safe.map(e => e.an.w30))),
    work: { gen: gw, verify: vw, fullCheck: aw, perShip: per(gw + vw, S.length), perGe3: per(gw + vw, ge(S, 3)), perGe5: per(gw + vw, ge(S, 5)), perSafeShip: per(gw + aw, safe.length), perSafeGe3: per(gw + aw, ge(safe, 3)), perSafeGe5: per(gw + aw, ge(safe, 5)) },
    localOKRate: rd(set.filter(e => { const b = e.o.b, g = { w: b.w, h: b.h, a: new Uint8Array(b.w * b.h) }; b.rocks.forEach(([x, y]) => g.a[y * b.w + x - 1] = 1); return localOK(g, b.sy, b.gy); }).length / set.length) };
  if (method[0] === 'b') Object.assign(o, { stepsMean: rd(mean(set.map(e => e.o.steps)), 3), boundViolations: P.filter(e => e.s.len > e.o.steps).length + (method !== 'bn' ? set.length - P.length : 0), tight: P.filter(e => e.s.len === e.o.steps).length });
  return Object.assign(o, ex);
}
const rows = [];
// 1. 本計測
const main = {};
for (const m of ['a', 'b']) {
  const M = main[m] = make(m, 2000, SEED, i => cls[i % 3]);
  rows.push(row(`${m} 本計測`, m, M.out, { genMs: rd(M.genMs, 1), verMs: rd(M.verMs, 1) }));
  for (let k = 0; k < 3; k++) rows.push(row(`${m} 本計測 ${cn[k]} ${cls[k].w}x${cls[k].h}`, m, M.out.filter(e => e.cls === k)));
}
// 2. 逆向き生成: 後から足した岩が前の手順を壊すか。守る版の確認と、守らない素朴版の計数
const planOK = (o, rocks = o.b.rocks) => replayStops({ ...o.b, rocks }, o.moves.map(d => DIRS[d]), o.stops);
for (const e of main.b.out) if (!planOK(e.o)) bad.planBroken++;
const deco = { boardsWithDecoy: 0, decoysMean: 0, shorter: 0, deadBefore: 0, deadAfter: 0, deadAdded: 0, deadRemoved: 0 };
for (const e of main.b.out) { const n = e.o.b.rocks.length - e.o.core.length; deco.decoysMean += n / 2000; if (n) deco.boardsWithDecoy++; const c = compile({ ...e.o.b, rocks: e.o.core }), s = solve(c), a = analyze(c); if (e.s.len < s.len) deco.shorter++; const p = a.nDead > 0, q = e.an.nDead > 0; deco.deadBefore += p; deco.deadAfter += q; deco.deadAdded += !p && q; deco.deadRemoved += p && !q; }
deco.decoysMean = rd(deco.decoysMean, 2);
const nv = make('bn', 2000, SEED, i => cls[i % 3]); // 素朴版
const brk = { byPathRock: 0, byDecoyOnly: 0, total: 0, stillSolvable: 0, unsolvable: 0, longerThanPlan: 0 };
for (const e of nv.out) { const core = planOK(e.o, e.o.core), all = planOK(e.o); if (!core) brk.byPathRock++; if (core && !all) brk.byDecoyOnly++; if (!all) { brk.total++; if (e.s.ok) { brk.stillSolvable++; if (e.s.len > e.o.steps) brk.longerThanPlan++; } else brk.unsolvable++; } }
rows.push(row('b 素朴版(通り道を守らない)', 'bn', nv.out, { breaks: brk, genMs: rd(nv.genMs, 1), verMs: rd(nv.verMs, 1) }));
// 3. 制約チェックなしの力押し
const A0 = make('a0', 2000, SEED, i => cls[i % 3]); rows.push(row('a0 制約なし(始まりと出口の前だけ空ける)', 'a0', A0.out, { genMs: rd(A0.genMs, 1), verMs: rd(A0.verMs, 1) }));
const Bp = make('bp', 2000, SEED, i => cls[i % 3]); rows.push(row('b 岸寄せなし', 'bp', Bp.out, { genMs: rd(Bp.genMs, 1), verMs: rd(Bp.verMs, 1) }));
for (const e of Bp.out) if (!planOK(e.o)) bad.planBroken++;
// 4. 種の振れ
const seeds = { a: [], b: [] };
for (let k = 1; k <= 10; k++) for (const m of ['a', 'b']) { const q = row('', m, make(m, 900, SEED + k * 1000, i => cls[i % 3], false).out); seeds[m].push({ passRate: q.passRate, shipRate: rd(q.ship / 900), meanLen: q.meanLen, deadBoards: q.dead.boardsRate, pRandomDead: q.dead.pRandomDead, stateFrac: q.dead.stateFracMean, safeRate: rd(q.safeShip / 900), ge3: q.ge3, ge5: q.ge5, perShip: q.work.perShip, perGe5: q.work.perGe5, perSafeShip: q.work.perSafeShip }); }
const rng2 = m => Object.fromEntries(Object.keys(seeds[m][0]).map(k => { const v = seeds[m].map(s => s[k]); return [k, { mean: rd(mean(v)), min: Math.min(...v), max: Math.max(...v) }]; }));
// 5. 岩の密度を振る (中サイズ 8x6)
for (const k of [2, 4, 6, 8, 10, 13, 16, 20]) for (const m of ['a', 'a0', 'b']) { const c = { ...CLASSES.M, rocks: [k, k] }; rows.push(row(`${m} 密度 8x6 岩${k}`, m, make(m, 1000, SEED + k, () => c, false).out)); }
// 6. 盤面を大きくする (岩は面積の 12.5〜20%、T は L と同じ 4〜8)
for (const [w, h] of [[6, 5], [8, 6], [10, 8], [14, 10], [20, 14], [30, 20]]) for (const m of ['a', 'b']) { const c = { w, h, rocks: [Math.round(w * h * .125), Math.round(w * h * .2)], T: [4, 8] }; rows.push(row(`${m} 大きさ ${w}x${h}`, m, make(m, 600, SEED + w, () => c, false).out)); }
// 7. 手詰まり確率の厳密解を、実際のでたらめな動きで確かめる
const r = rng(SEED + 7), mc = {};
for (const m of ['a', 'b']) { let d = 0, n = 0, cut = 0, ex = 0; for (const e of main[m].out) { if (!e.s.ok) continue; ex += e.an.pDead * 40; for (let t = 0; t < 40; t++) { let s = 0, g = 0; while (s !== e.an.g && !e.an.dead[s] && g++ < 5000) s = r.pick(e.an.mv[s]); n++; if (e.an.dead[s]) d++; else if (s !== e.an.g) cut++; } } mc[m] = { plays: n, simulated: rd(d / n), exact: rd(ex / n), cut }; }
// 8. 出荷データの大きさ: どの停止位置からでも次の1手が引ける表 (2bit/停止位置) を付けた場合
const bytes = m => { const S = main[m].out.filter(e => e.ship); return { board: rd(mean(S.map(e => Math.ceil(e.o.b.w * e.o.b.h / 8) + 2)), 1), solution: rd(mean(S.map(e => Math.ceil(e.s.len / 4))), 2), hintTable: rd(mean(S.map(e => Math.ceil((e.an.reach) * 2 / 8))), 2) }; };
const res = { id: 'V3', title: '別ルールでの追試・その3「すべる氷」', seed: SEED,
  conditions: { n: 2000, classes: CLASSES, startCell: '手前の岸にくっついた列', goal: '向こう岸の開いた1か所', retry: 60, ship: '合格∧1〜8手∧重複なし(上下反転は同一視)', safeShip: '出荷∧到達できるどの停止位置からもゴールに行ける', work: 'マスを見た/書いた回数+乱数を引いた回数' },
  checks: { ...bad, monteCarlo: mc }, reverse: { guardedRejects: main.b.stat.guarded, guardedBoards: main.b.stat.guardedBoards, protectedBroken: bad.planBroken, naive: brk, decoys: deco },
  seeds: { a: rng2('a'), b: rng2('b') }, bytes: { a: bytes('a'), b: bytes('b') }, rows };
res.elapsedMs = Date.now() - t0;
writeFileSync(new URL('./result.json', import.meta.url), JSON.stringify(res, null, 1));
if (process.argv[3] !== 'q') {
  console.log(JSON.stringify({ checks: res.checks, reverse: res.reverse, seeds: res.seeds, bytes: res.bytes, ms: res.elapsedMs }, null, 1));
  console.table(rows.map(q => ({ name: q.name, pass: q.passRate, ship: q.ship, len: q.meanLen, ge3: q.ge3, ge5: q.ge5, att: q.attemptsMean, rk: q.rocksMean, st: q.statesTotal, full: q.statesFullTotal, dB: q.dead.boardsRate, pD: q.dead.pRandomDead, sF: q.dead.stateFracMean, safe: q.safeShip, s3: q.safeGe3, s5: q.safeGe5, wS: q.work.perShip, w5: q.work.perGe5, wSafe: q.work.perSafeShip, wS3: q.work.perSafeGe3, wS5: q.work.perSafeGe5 })));
}
