// I4: 安い判定 (状態を展開しない) だけで、検証を要らなくできるか。 node run.mjs → result.json
import fs from 'node:fs';
import * as F from './filters.mjs';
const P = '../../';
const { compile } = await import(P + 'src/rules.mjs'), { solve } = await import(P + 'src/solver.mjs');
const { rng, opts, classOf, CLASSES } = await import(P + 'src/common.mjs');
const { genRandom, localOK, connectedOK } = await import(P + 'src/gen_random.mjs'), { genReverse } = await import(P + 'src/gen_reverse.mjs');
const { dupKey } = await import(P + 'src/codec.mjs');
opts.feasible = true;
const SEED = 555004, N = 2000, POOL = 21000, T0 = performance.now(), now = () => performance.now();
const and = (...f) => cb => f.every(g => g(cb));
const pct = (a, b) => b ? +(100 * a / b).toFixed(2) : null;
const base = and(localOK, connectedOK, F.firstMove);
const STAGES = [ // kind は「その段で足したもの」の種類
  ['0 最初から渡れないことだけ (C3)', '-', F.notWon],
  ['1 元の3制約 (C1 C2 C3)', '目安', localOK],
  ['2 1＋全体の連結', '必要', and(localOK, connectedOK)],
  ['3 2＋最初の1手が打てる', '必要', base],
  ['4 3＋置きっぱなしの緩和', '必要', and(base, F.relax)],
  ['5 4＋運びの緩和', '必要', and(base, F.relax, F.carry)],
  ['5b 必要条件だけ (C1 C2 を外す)', '必要', and(F.notWon, connectedOK, F.firstMove, F.relax, F.carry)],
  ['3x 3＋使い回しを忘れた枚数の下限', '目安', and(base, F.staticCount)],
  ['3z 3＋2枚で岸から2つ先へ進める', '目安', and(base, F.twoStep)],
  ['6 3＋1枚運びで届く', '十分', and(base, F.suffWalk)],
  ['6s 3＋一気がけで届く', '十分', and(base, F.suffStatic)],
  ['(b) 逆向き生成 (比較用、判定なし)', 'b', null],
];
// 不合格の原因 (安い順に、最初に引っかかった判定で分ける。重なりなし)
const cause = cb => !connectedOK(cb) ? 'A 岸から岸へつながらない' : !F.firstMove(cb) ? 'B 最初の1手が打てない' : !F.relax(cb) ? 'C 要る長さの板に手が届かない' : !F.carry(cb) ? 'D 板を先へ運べない (1枚ずつ見ても)' : 'E 1枚ずつなら運べるが、同時にそろえられない';
const tally = a => a.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {});

// ---- 1. 段ごとに 2,000 盤面 ----
const rows = [], residual = [];
let necFN = 0, necChecked = 0;
for (const [name, kind, f] of STAGES) {
  const r = rng(SEED), rejected = [], keep = name[0] <= '5' && !/^3[xyz]/.test(name) && name[0] !== '0' && name[0] !== '1' && kind !== 'b';
  // 必要条件の段では、直前の判定 (C1〜C3) は通ったのに捨てた盤面を、BFS で全部調べる
  const pre = name.startsWith('5b') ? F.notWon : localOK;
  let t = now();
  const g = []; for (let i = 0; i < N; i++) g.push(kind === 'b' ? genReverse(r, classOf(i)) : genRandom(r, classOf(i), keep ? cb => { const v = f(cb); if (!v && pre(cb)) rejected.push(cb); return v; } : f));
  const genMs = now() - t; t = now();
  const s = g.map(x => solve(x.cb = compile(x.board))); const verMs = now() - t;
  let lostNec = 0; if (keep) { for (const cb of rejected) if (solve(cb).solvable) lostNec++; necFN += lostNec; necChecked += rejected.length; }
  const hist = {}, seen = new Set(); let pass = 0, ship = 0, ge3 = 0, ge5 = 0, sum = 0; const per = { S: [0, 0], M: [0, 0], L: [0, 0] };
  g.forEach((x, i) => { const v = s[i], c = per[classOf(i)]; c[1]++; if (!v.solvable) return; c[0]++; pass++; sum += v.length; hist[v.length] = (hist[v.length] || 0) + 1;
    const k = dupKey(x.board); if (v.length >= 1 && v.length <= 8 && !seen.has(k)) { seen.add(k); ship++; if (v.length >= 3) ge3++; if (v.length >= 5) ge5++; } });
  const att = g.reduce((a, x) => a + x.attempts, 0), bad = g.filter((_, i) => !s[i].solvable);
  if (name[0] === '5') bad.forEach(x => residual.push({ stage: name, ...x }));
  rows.push({ name, method: kind === 'b' ? 'b' : 'a', added: kind, n: N, pass, passRate: pct(pass, N), passByClass: Object.fromEntries(Object.entries(per).map(([k, [a, b]]) => [k, pct(a, b)])), ship, meanLen: +(sum / pass).toFixed(3), hist, ge3, ge5, attemptsMean: +(att / N).toFixed(3), discardedPct: pct(att - N, att),
    statesTotal: s.reduce((a, x) => a + x.states, 0), statesUnsolvable: s.reduce((a, x) => a + (x.solvable ? 0 : x.states), 0), statesMax: Math.max(...s.map(x => x.states)), capped: s.filter(x => x.capped).length,
    failCauses: tally(bad.map(x => cause(x.cb))), rejectedChecked: keep ? rejected.length : null, rejectedSolvable: keep ? lostNec : null, genMs: +genMs.toFixed(1), verMs: +verMs.toFixed(1),
    ...(kind === 'b' ? { stepsMean: +(g.reduce((a, x) => a + x.steps, 0) / N).toFixed(3), boundViolations: g.filter((x, i) => s[i].length > x.steps).length, tight: g.filter((x, i) => s[i].length === x.steps).length } : {}) });
}

console.error('t', Math.round(now() - T0));
// ---- 2. 共通の素の盤面 (ふるい無し) で、判定ごとの取りこぼしを BFS と突き合わせる ----
const r = rng(SEED + 1), pool = []; let won = 0, poolCap = 0;
for (let i = 0; i < POOL; i++) { const cb = compile(genRandom(r, classOf(i), () => true).board); if (!F.notWon(cb)) { won++; continue; } const s = solve(cb); if (s.capped) poolCap++; pool.push({ cb, cls: classOf(i), ok: s.solvable, len: s.length }); }
const sol = pool.filter(x => x.ok), ns = sol.length;
const PRED = [['C1〜C3 (元の3制約)', '目安', localOK], ['全体の連結', '必要', connectedOK], ['最初の1手が打てる', '必要', F.firstMove], ['置きっぱなしの緩和', '必要', F.relax], ['運びの緩和', '必要', F.carry],
  ['使い回しを忘れた枚数の下限', '目安', F.staticCount], ['板の長さの合計 >= 川幅', '目安', F.totalLen], ['2枚で岸から2つ先へ', '目安', F.twoStep], ['1枚運びで届く', '十分', F.suffWalk], ['一気がけで届く', '十分', F.suffStatic]];
const predicates = PRED.map(([name, kind, f]) => { const p = pool.filter(x => f(x.cb)), ok = p.filter(x => x.ok);
  return { name, kind, pass: p.length, discardedPct: pct(pool.length - p.length, pool.length), passRateAfter: pct(ok.length, p.length), solvableLost: ns - ok.length, solvableLostPct: pct(ns - ok.length, ns), lostGe5: sol.filter(x => x.len >= 5 && !f(x.cb)).length, unsolvableLeft: p.length - ok.length, unsolvableCaughtPct: pct(pool.length - ns - (p.length - ok.length), pool.length - ns), meanLenKept: +(ok.reduce((a, x) => a + x.len, 0) / ok.length).toFixed(3) }; });
const resPool = pool.filter(x => !x.ok && F.carry(x.cb));
const undecided = pool.filter(x => F.carry(x.cb) && !F.suffWalk(x.cb)).length;

console.error('t', Math.round(now() - T0));
// ---- 3. 残った不合格 (運びの緩和を通ったのに解けない) の中身 ----
const mod = (cb, f) => { const c = { ...cb, lens: cb.lens.slice(), start: cb.start.slice() }; f(c); return solve(c).solvable; };
const show = cb => ({ rocks: cb.nodes.slice(2).map(n => [n.x, n.y]), planks: cb.lens.map((l, i) => ({ len: l, at: cb.start[i] === cb.STACK ? 'S' : (s => [s.x1, s.y1, s.x2, s.y2])(cb.slots[cb.start[i]]) })), w: cb.w, h: cb.h });
const inspect = cb => ({ k: cb.lens.length, plusOne: [1, 2, 3].filter(L => cb.lens.includes(L) && mod(cb, c => { c.lens.push(L); c.start.push(c.STACK); })), allInHand: mod(cb, c => { c.start = c.start.map(() => c.STACK); }), noCross: mod(cb, c => { c.conflict = cb.conflict.map(() => []); }) });
const ins = resPool.map(x => ({ cls: x.cls, ...inspect(x.cb) }));
const residualPool = { n: resPool.length, ofPool: pool.length, byClass: tally(ins.map(x => x.cls)), byPlanks: tally(ins.map(x => x.k + '枚')), solvedByOneMorePlank: ins.filter(x => x.plusOne.length).length, solvedIfAllPlanksInHand: ins.filter(x => x.allInHand).length, solvedIfCrossingAllowed: ins.filter(x => x.noCross).length };

console.error('t', Math.round(now() - T0));
// ---- 4. TRIAL.md の本計測 (a) 1,000盤面の不合格を、同じ判定にかけ直す ----
const main = fs.readFileSync(new URL(P + 'data/boards_a.jsonl', import.meta.url), 'utf8').trim().split('\n').map(l => JSON.parse(l)).map(x => { const cb = compile({ w: x.w, h: x.h, rocks: x.rocks, planks: x.planks }); return { cb, ok: x.ok, bfs: solve(cb).solvable }; });
const mBad = main.filter(x => !x.ok), trialRecheck = { n: main.length, bfsDisagrees: main.filter(x => x.ok !== x.bfs).length, solvable: main.length - mBad.length, unsolvable: mBad.length, causes: tally(mBad.map(x => cause(x.cb))), carryFalseReject: main.filter(x => x.ok && !F.carry(x.cb)).length, passRateWithCarry: pct(main.length - mBad.length, main.filter(x => F.carry(x.cb)).length) };

console.error('t', Math.round(now() - T0));
// ---- 5. 別の作り方・大きい盤面でも取りこぼし0か ((b) は必ず解けるので、捨てたら誤り) ----
const rb = rng(SEED), rev = { n: N, necessaryRejects: 0, localRejects: 0 };
for (let i = 0; i < N; i++) { const cb = compile(genReverse(rb, classOf(i)).board); if (!(connectedOK(cb) && F.firstMove(cb) && F.relax(cb) && F.carry(cb))) rev.necessaryRejects++; if (!localOK(cb)) rev.localRejects++; }
const watch = cb => { const c = { n: 0 }; return [{ ...cb, slots: new Proxy(cb.slots, { get(t, k) { if (typeof k === 'string' && k.charCodeAt(0) < 58) c.n++; return t[k]; } }) }, c]; };
const count = (cb, f) => { const [p, c] = watch(cb); F.stat.n = 0; const v = f(p); return [v, c.n + F.stat.n]; };
const SIZES = [['4x3', 'S', 1500], ['5x4', 'M', 1000], ['6x5', 'L', 600], ['7x6', { w: 7, h: 6, rocks: [12, 14], planks: [4, 5], T: [5, 10] }, 300], ['8x7', { w: 8, h: 7, rocks: [16, 18], planks: [5, 6], T: [6, 12] }, 80]];
const scale = SIZES.map(([size, c, n]) => {
  const key = typeof c === 'string' ? c : (CLASSES.X = c, 'X'), r = rng(SEED + 2), o = { size, n, pass: 0, carryPass: 0, carryPassSolvable: 0, falseReject: 0, suffPass: 0, suffWrong: 0, capped: 0, bfsLook: 0, bfsLookUnsolvable: 0, carryLook: 0, relaxLook: 0, bfsMax: 0, carryMax: 0, states: 0, statesUnsolvable: 0 };
  for (let i = 0; i < n; i++) { const cb = compile(genRandom(r, key).board), [s, b] = count(cb, q => solve(q)), [v, k] = count(cb, F.carry), [, x] = count(cb, F.relax), sw = F.suffWalk(cb);
    o.pass += s.solvable; o.capped += s.capped; o.carryPass += v; o.carryPassSolvable += v && s.solvable; o.falseReject += !v && s.solvable; o.suffPass += sw; o.suffWrong += sw && !s.solvable; o.bfsLook += b; o.carryLook += k; o.relaxLook += x; o.states += s.states; if (!s.solvable) { o.bfsLookUnsolvable += b; o.statesUnsolvable += s.states; } o.bfsMax = Math.max(o.bfsMax, b); o.carryMax = Math.max(o.carryMax, k); }
  const revN = Math.min(n, 300), r2 = rng(SEED + 3); let revReject = 0; for (let i = 0; i < revN; i++) if (!F.carry(compile(genReverse(r2, key).board))) revReject++;
  for (const k of ['bfsLook', 'carryLook', 'relaxLook']) o[k] = +(o[k] / n).toFixed(1);
  return { ...o, rate: pct(o.pass, n), rateAfterCarry: pct(o.carryPassSolvable, o.carryPass), unsolvableStatesPct: pct(o.statesUnsolvable, o.states), reverseN: revN, reverseRejected: revReject };
});

const ex = [...residual.filter(x => x.stage.startsWith('5 ')), ...residual.filter(x => x.stage.startsWith('5b'))];
const pick = []; for (const want of [x => x.cb.lens.length === 2, x => x.cb.lens.length === 3, x => x.cb.lens.length === 4]) { const e = ex.find(x => want(x) && !pick.includes(x)); if (e) pick.push(e); }
const result = { id: 'I4', title: '安い判定だけで検証は要らなくなるか', conditions: { seed: SEED, n: N, pool: POOL, sizes: 'classOf(i) の順', feasible: true, cap: 300000, node: process.version }, rows, pool: { drawn: POOL, alreadyWon: won, boards: pool.length, solvable: ns, solvableRate: pct(ns, pool.length), capped: poolCap, undecidedByCarryAndSuffWalk: undecided, undecidedPct: pct(undecided, pool.length) }, predicates, necessaryCheckInStages: { rejectedBoardsSolvedByBFS: necChecked, solvableAmongThem: necFN }, residualPool, residualExamples: pick.map(x => ({ stage: x.stage, ...show(x.cb), states: solve(x.cb).states, ...inspect(x.cb) })), trialRecheck, reverse: rev, scale, totalMs: Math.round(now() - T0) };
fs.writeFileSync(new URL('./result.json', import.meta.url), JSON.stringify(result, null, 1));
console.table(rows.map(({ name, added, passRate, ship, meanLen, ge3, ge5, attemptsMean, discardedPct, statesTotal, statesMax, rejectedChecked, rejectedSolvable }) => ({ name, added, passRate, ship, meanLen, ge3, ge5, attemptsMean, discardedPct, statesTotal, statesMax, rejectedChecked, rejectedSolvable })));
rows.forEach(x => console.log(x.name, JSON.stringify(x.failCauses), JSON.stringify(x.passByClass)));
console.table(predicates); console.log(JSON.stringify(result.pool), JSON.stringify(result.necessaryCheckInStages), JSON.stringify(residualPool)); console.log(JSON.stringify(result.residualExamples, null, 0)); console.log(JSON.stringify(trialRecheck), JSON.stringify(rev)); console.table(scale); console.log(result.totalMs, 'ms');
