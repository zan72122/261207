// I3: 逆向き生成 (b) の内側に BFS を入れる。 node run.mjs だけで全部を再現し result.json を書く。
// 種を変えた確かめは node run.mjs <種> (result_<種>.json に書く)。
import fs from 'node:fs';
const SRC = '../../src/';
const { rng, classOf, opts } = await import(SRC + 'common.mjs');
const { compile, initial, apply, isWin } = await import(SRC + 'rules.mjs');
const { solve } = await import(SRC + 'solver.mjs');
const { genReverse } = await import(SRC + 'gen_reverse.mjs');
const { genRandom } = await import(SRC + 'gen_random.mjs');
const { normalize, dupKey, encode, decode } = await import(SRC + 'codec.mjs');
import { genImproved } from './gen_improved.mjs';
import { distance } from './bfs.mjs';

opts.feasible = true;
const N = 1000, SEED = +(process.argv[2] ?? 555003), now = () => performance.now(), r3 = x => x == null || !isFinite(x) ? null : +x.toFixed(3);
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0), hist = a => a.reduce((o, v) => (o[v] = (o[v] || 0) + 1, o), {});
const t00 = now();

// 確認: 口を全部閉じた改良版は、元の生成器と同じ盤面を出す
let identical = 0;
{ const p = rng(SEED), q = rng(SEED); for (let i = 0; i < 300; i++) identical += JSON.stringify(genReverse(p, classOf(i)).board) === JSON.stringify(genImproved(q, classOf(i), { step: 'any' }).board); }

// 確認: 内側で使う BFS は、検証器 solve() と手数も状態数も一致する
let bfsAgree = 0;
{ const p = rng(SEED + 1); for (let i = 0; i < 300; i++) { const cb = compile(genRandom(p, classOf(i)).board), v = solve(cb), d = distance(cb, initial(cb)); bfsAgree += v.length === d.d && v.states === d.states; } }

function check(g, cls) { // 検証は必ず元の solver.mjs で行う。解答も再生して確かめる
  const board = normalize(g.board), t = now(), cb = compile(board), v = solve(cb), verMs = now() - t;
  if (v.solvable) { let st = initial(cb); for (const [i, to] of v.solution) st = apply(cb, st, i, to); if (!isWin(cb, st)) throw new Error('解答が再生できない');
    if (dupKey(decode(encode(cls, board, v.solution)).board) !== dupKey(board)) throw new Error('符号化の往復が一致しない'); }
  return { board, ok: v.solvable, capped: v.capped, len: v.length, ver: v.states, verMs, river: board.planks.filter(p => p.at !== 'S').length, idle: v.solvable && new Set(v.solution.map(m => m[0])).size < board.planks.length };
}
function measure(name, method, gen, extra = {}) {
  const r = rng(SEED), rows = [], seen = new Set(), cpu0 = process.cpuUsage();
  for (let i = 0; i < N; i++) {
    const cls = classOf(i), t = now(), g = gen(r, cls), genMs = now() - t, c = check(g, cls);
    const key = dupKey(c.board), ship = c.ok && c.len >= 1 && c.len <= 8 && !seen.has(key); if (ship) seen.add(key);
    rows.push({ cls, ...c, ship, genMs, steps: g.steps, T0: g.T0, att: g.attempts, gst: g.C?.states ?? 0, C: g.C, g });
  }
  const cu = process.cpuUsage(cpu0), cpuMs = (cu.user + cu.system) / 1000;
  const f = x => {
    const ok = x.filter(q => q.ok), sh = x.filter(q => q.ship), ge5 = sh.filter(q => q.len >= 5).length, all = sum(x, q => q.ver + q.gst);
    const o = { n: x.length, pass: ok.length, ship: sh.length, meanLen: r3(sum(ok, q => q.len) / ok.length), hist: hist(ok.map(q => q.len)), ge3: sh.filter(q => q.len >= 3).length, ge5,
      ge3Rate: r3(sh.filter(q => q.len >= 3).length / x.length), ge5Rate: r3(ge5 / x.length), over8: ok.filter(q => q.len > 8).length, duplicates: ok.filter(q => q.len >= 1 && q.len <= 8).length - sh.length,
      attemptsMean: r3(sum(x, q => q.att) / x.length), statesTotal: sum(x, q => q.ver), genStates: sum(x, q => q.gst), allStates: all, statesPerShip: r3(all / sh.length), statesPerGe5: r3(all / ge5), walksPerGe5: r3(sum(x, q => q.att) / ge5) };
    if (method === 'b') Object.assign(o, { stepsMean: r3(sum(x, q => q.steps) / x.length), tight: ok.filter(q => q.len === q.steps).length, boundViolations: ok.filter(q => q.len > q.steps).length });
    if (x[0].T0 !== undefined) { // T0 = 最初に狙った手数
      const hit = sh.filter(q => q.len === q.T0).length;
      Object.assign(o, { hit, hitWithin1: sh.filter(q => Math.abs(q.len - q.T0) <= 1).length, short: ok.filter(q => q.len < q.T0).length, long: ok.filter(q => q.len > q.T0).length, statesPerHit: r3(all / hit) });
    }
    return o;
  };
  const o = { name, method, ...f(rows), cpuMs: r3(cpuMs), statesMax: Math.max(...rows.map(q => q.ver)), genStatesMax: Math.max(...rows.map(q => q.C?.max ?? 0)), capped: rows.filter(q => q.capped).length + sum(rows, q => q.C?.capped ?? 0),
    genBfs: sum(rows, q => q.C?.bfs ?? 0), riverPlanksMean: r3(sum(rows, q => q.river) / N), idlePlankRate: r3(rows.filter(q => q.idle).length / rows.filter(q => q.ok).length), genMs: r3(sum(rows, q => q.genMs)), verMs: r3(sum(rows, q => q.verMs)) };
  if (rows[0].C?.tried !== undefined && sum(rows, q => q.C.tried)) o.nearRejected = sum(rows, q => q.C.near) + ' / ' + sum(rows, q => q.C.tried);
  if (sum(rows, q => q.C?.decoyBad ?? 0)) o.decoysRejected = sum(rows, q => q.C.decoyBad);
  if (rows[0].g.far) { const z = rows.filter(q => q.g.far > 8); Object.assign(o, { farMean: r3(sum(rows, q => q.g.far) / N), kindsPerExpansion: r3(sum(rows, q => q.g.kinds) / N), farOver8: z.length, farOver8WithStart8: z.filter(q => q.g.has8).length }); }
  o.byClass = Object.fromEntries(['S', 'M', 'L'].map(c => [c, f(rows.filter(q => q.cls === c))]));
  return Object.assign(o, extra);
}

// 1. 弱点の内訳: 元の (b) を同じ種で流し、1手戻すたびと飾りを置く前後の最短手数を BFS で見る
function diagnose() {
  const r = rng(SEED), d = { boards: N, steps: 0, plus1: 0, same: 0, back: 0, stepsMean: 0, afterWalkMean: 0, finalMean: 0, tightAfterWalk: 0, tightFinal: 0, decoyShorter: 0, decoyLonger: 0 };
  for (let i = 0; i < N; i++) {
    const g = genImproved(r, classOf(i), { step: 'any', watch: true }), len = solve(compile(normalize(g.board))).length; let p = 0;
    for (const x of g.trace) { d.steps++; if (x > p) d.plus1++; else if (x === p) d.same++; else d.back++; p = x; }
    d.stepsMean += g.steps / N; d.afterWalkMean += g.beforeDecoy / N; d.finalMean += len / N;
    d.tightAfterWalk += g.beforeDecoy === g.steps; d.tightFinal += len === g.steps; d.decoyShorter += len < g.beforeDecoy; d.decoyLonger += len > g.beforeDecoy;
  }
  for (const k in d) d[k] = r3(d[k]); return d;
}

const M = {
  b1: ['b1 飾りの岩だけ確かめる', { step: 'any', decoy: true }],
  b2: ['b2 1手戻すたび確かめ、近道は捨てる＋飾りも確かめる', { step: 'check', decoy: true }],
  b3: ['b3 全候補を測って最も遠い手を選ぶ＋飾りも確かめる', { step: 'far', decoy: true }],
  b4: ['b4 岩の配置だけ使い、全状態を広げて最遠の状態を問題にする', { step: 'any', pick: 'far' }],
  b5: ['b5 岩の配置だけ使い、全状態を広げて狙いの手数の状態を問題にする', { step: 'any', pick: 'target' }],
};
const diagnosis = diagnose();
const rows = [measure('b0 元のまま', 'b', (r, c) => { const g = genReverse(r, c); return g; })];
// b0 の「最初に狙った手数」は元の生成器が返さないので、同じ盤面を出す写し (step:any) で取る
rows[0] = { ...measure('b0 元のまま', 'b', (r, c) => genImproved(r, c, { step: 'any' })), sameAsOriginal: JSON.stringify(rows[0].hist) };
for (const [n, o] of Object.values(M)) rows.push(measure(n, 'b', (r, c) => genImproved(r, c, o)));
rows.push(measure('参考 (a) ランダム＋制約チェック', 'a', (r, c) => genRandom(r, c)));

// 2. 注文どおりの手数を1枚そろえる値段 (6×5 だけ)。D = 1..8 それぞれ「ちょうど D 手・重複なし」1枚あたりの状態数と、逆向きの試行回数
const WANT = 40, BUDGET = 120000, order = {};
const fill = (gen, D) => { const r = rng(SEED + 100 + D), seen = new Set(); let st = 0, walks = 0, made = 0; while (seen.size < WANT && st < BUDGET) { const g = gen(r, D); walks += g.attempts; st += g.C.states; if (g.fail) break; const c = check(g, 'L'); st += c.ver; made++; if (c.len === D) seen.add(dupKey(c.board)); } return { boards: seen.size, made, states: st, statesPer: r3(st / seen.size), walksPer: r3(walks / seen.size) }; };
order.b2 = {}; order.b5 = {};
for (let D = 1; D <= 8; D++) {
  order.b2[D] = fill((r, T) => genImproved(r, 'L', { step: 'check', decoy: true, slack: 0 }, T, BUDGET), D);
  order.b5[D] = fill((r, T) => genImproved(r, 'L', { step: 'any', pick: 'target' }, T, BUDGET), D);
}
// 比べる相手: 内側に BFS を入れず、作ってから検証でふるう。b0 は戻す手数の狙い T を 1..8 で振り、D ごとに一番安い T を採る (b0 に有利な比べ方)
const pool = (gen, n, seed) => { const r = rng(seed), by = {}; let st = 0, walks = 0; for (let i = 0; i < n; i++) { const g = gen(r), c = check(g, 'L'); st += c.ver; walks += g.attempts; if (c.ok) (by[c.len] ??= new Set()).add(dupKey(c.board)); } return { st, walks, by, n }; };
const pools = Array.from({ length: 8 }, (_, j) => pool(r => genImproved(r, 'L', { step: 'any' }, j + 1), j < 4 ? 500 : 1500, SEED + 200 + j)), pa = pool(r => genRandom(r, 'L'), 1500, SEED + 300);
order.b0filter = {}; order.a_filter = {};
for (let D = 1; D <= 8; D++) {
  const c = pools.map((p, j) => ({ T: j + 1, boards: p.by[D]?.size ?? 0, made: p.n, statesPer: r3(p.st / (p.by[D]?.size ?? 0)), walksPer: r3(p.walks / (p.by[D]?.size ?? 0)) })).filter(x => x.boards).sort((x, y) => x.statesPer - y.statesPer);
  order.b0filter[D] = c[0] ?? { boards: 0 };
  const k = pa.by[D]?.size ?? 0; order.a_filter[D] = { boards: k, made: pa.n, statesPer: r3(pa.st / k), walksPer: r3(pa.walks / k) };
}
// 戻す手数 T を増やすだけで難しくなるか (元の (b)、6×5)
const byT = pools.map((p, j) => { const c = Object.entries(p.by).map(([d, x]) => [+d, x.size]), k = sum(c, x => x[1]), g = sum(c.filter(x => x[0] >= 5 && x[0] <= 8), x => x[1]); return { T: j + 1, made: p.n, meanLen: r3(sum(c, x => x[0] * x[1]) / k), ge5: g, ge5Rate: r3(g / p.n), statesPerGe5: r3(p.st / g), walksPerGe5: r3(p.walks / g) }; });
// 1回の展開から、手数ごとに1枚ずつまとめて取り出したとき (岩の配置は同じで、板の初期位置だけが違う問題になる)
{ const r = rng(SEED + 400), by = {}, seen = new Set(); let st = 0, walks = 0, layouts = 0, claimWrong = 0;
  for (; layouts < 300; layouts++) { const g = genImproved(r, 'L', { step: 'any', pick: 'far', bank: true }); st += g.C.states; walks += g.attempts;
    for (const x of g.all) { const c = check(x, 'L'), k = dupKey(c.board); st += c.ver; if (c.len !== x.d) claimWrong++; if (!seen.has(k)) { seen.add(k); by[c.len] = (by[c.len] ?? 0) + 1; } } }
  const ge5 = [5, 6, 7, 8].reduce((a, d) => a + (by[d] ?? 0), 0);
  order.bank = { layouts, walks, states: st, boards: seen.size, byLength: by, ge5, statesPerBoard: r3(st / seen.size), statesPerGe5: r3(st / ge5), walksPerGe5: r3(walks / ge5), layoutsWithGe5: by[5] ?? 0, claimWrong }; }
const out = { id: 'I3', title: '(b) 逆向き生成の内側に検証(BFS)を入れると、狙った難しさを作れるか',
  conditions: { n: N, seed: SEED, sizes: 'classOf(i) の順 (S 4x3 / M 5x4 / L 6x5)', feasible: true, retry: 60, statesDef: 'statesTotal=検証, genStates=生成の内側 (捨てた試みも含む), allStates=両方の合計', identicalToOriginal: identical + '/300', innerBfsAgreesWithSolver: bfsAgree + '/300', node: process.version },
  diagnosis, rows, originalByT: { size: 'L 6x5', rows: byT }, order: { size: 'L 6x5', want: WANT, budget: BUDGET, ...order }, totalMs: r3(now() - t00) };
fs.writeFileSync(new URL(process.argv[2] ? `result_${SEED}.json` : 'result.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out.conditions), '\n', diagnosis);
console.table(rows.map(({ name, n, pass, ship, meanLen, ge3Rate, ge5, stepsMean, tight, boundViolations, over8, hit, statesTotal, genStates, statesPerGe5, statesPerHit, attemptsMean, duplicates }) => ({ name: name.slice(0, 12), pass, ship, meanLen, ge3Rate, ge5, stepsMean, tight, viol: boundViolations, over8, hit, ver: statesTotal, gen: genStates, perGe5: statesPerGe5, perHit: statesPerHit, att: attemptsMean, dup: duplicates })));
console.log(order.bank); console.table(byT);
console.table(rows.map(q => ({ name: q.name.slice(0, 4), walksPerGe5: q.walksPerGe5, cpu: q.cpuMs, cpuPerGe5: q.cpuMs / q.ge5, genMs: q.genMs, verMs: q.verMs, bfs: q.genBfs, gmax: q.genStatesMax, vmax: q.statesMax, river: q.riverPlanksMean, idle: q.idlePlankRate, near: q.nearRejected, dec: q.decoysRejected, w1: q.hitWithin1, short: q.short, long: q.long, far: q.farMean, kinds: q.kindsPerExpansion, f8: q.farOver8, f8s: q.farOver8WithStart8 })));
for (const [k, v] of Object.entries(order)) if (k !== 'bank') console.log(k, Object.entries(v).map(([D, x]) => `${D}:${x.statesPer}(${x.boards}/${x.made}${x.T ? ' T' + x.T : ''} w${x.walksPer})`).join('  '));
console.log(out.totalMs);
