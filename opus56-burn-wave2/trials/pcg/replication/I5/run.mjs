// 担当I5: WFC の「約半分」を実測する。 node run.mjs だけで全部を再現して result.json を書く。
import fs from 'node:fs';
const P = '../../src/';
const { rng, classOf, opts } = await import(P + 'common.mjs');
const { compile } = await import(P + 'rules.mjs');
const { solve } = await import(P + 'solver.mjs');
const { genRandom, localOK, connectedOK } = await import(P + 'gen_random.mjs');
const { normalize, dupKey } = await import(P + 'codec.mjs');
import { SETS, genBoard, calibrated } from './game.mjs';
import { RULES, mazeTrial } from './maze.mjs';
opts.feasible = true;
const SEED = +(process.argv[2] ?? 555005), NG = 2000, NM = 1000, now = () => performance.now(), r4 = x => x === null ? null : +x.toFixed(4);
const ci = (k, n) => { const p = k / n, z = 1.96, d = 1 + z * z / n, c = p + z * z / 2 / n, h = z * Math.sqrt(p * (1 - p) / n + z * z / 4 / n / n); return [r4((c - h) / d), r4((c + h) / d)]; };
const T0 = now();

// ---- 1. このゲーム
{ // 土台の確認: rnd は元の genRandom と同じ盤面を出すか
  const a = rng(SEED), b = rng(SEED); for (let i = 0; i < 300; i++) { const x = genRandom(a, classOf(i)), y = genBoard(b, classOf(i), 'rnd', localOK, {}); if (JSON.stringify(x.board) !== JSON.stringify(y.board) || x.attempts !== y.attempts) throw new Error('元の(a)と一致しない'); }
}
const rows = [], ref = {};
for (const [fname, filter] of [['局所チェックなし', null], ['局所チェックあり', localOK]]) for (const name of Object.keys(SETS)) {
  const r = rng(SEED), stat = { runs: 0, contra: 0, done: 0, rocks: 0, gaveUp: 0 }, seen = new Set(), hist = {}, by = {}, strata = {};
  const o = { name: `${SETS[name].title} / ${fname}`, set: name, localCheck: !!filter, method: 'a', n: NG, pass: 0, ship: 0, meanLen: 0, hist, ge3: 0, ge5: 0, attemptsMean: 0, statesTotal: 0, statesMax: 0, capped: 0, genMs: 0, verMs: 0 };
  let conn = 0, slots = 0, onRiver = 0, zero = 0, localPass = 0;
  for (let i = 0; i < NG; i++) {
    const cls = classOf(i); let t = now(); const g = genBoard(r, cls, name, filter, stat); o.genMs += now() - t;
    const board = normalize(g.board); t = now(); const cb = compile(board), v = solve(cb); o.verMs += now() - t;
    const s = strata[cls + g.spec.lens.join('')] ??= [0, 0]; s[0]++; by[cls] ??= { n: 0, pass: 0 }; by[cls].n++;
    o.attemptsMean += g.attempts / NG; o.statesTotal += v.states; o.statesMax = Math.max(o.statesMax, v.states); if (v.capped) o.capped++;
    if (connectedOK(cb)) conn++; if (localOK(cb)) localPass++; slots += cb.slots.filter(q => cb.lens.includes(q.len)).length / NG; onRiver += board.planks.filter(p => p.at !== 'S').length / NG;
    if (!v.solvable) continue;
    o.pass++; s[1]++; by[cls].pass++; o.meanLen += v.length; hist[v.length] = (hist[v.length] || 0) + 1; if (v.length === 0) zero++;
    const k = dupKey(board); if (v.length < 1 || v.length > 8 || seen.has(k)) continue; seen.add(k); o.ship++; if (v.length >= 3) o.ge3++; if (v.length >= 5) o.ge5++;
  }
  o.meanLen = r4(o.meanLen / o.pass); o.genMs = +o.genMs.toFixed(1); o.verMs = +o.verMs.toFixed(1); o.attemptsMean = r4(o.attemptsMean);
  Object.assign(o, { passRate: r4(o.pass / NG), passCI95: ci(o.pass, NG), alreadyWon: zero, connected: conn, connectedRate: r4(conn / NG), passGivenConnected: r4(o.pass / conn), failOnlySearchFinds: conn - o.pass, localOKshare: r4(localPass / NG), usableSlotsMean: r4(slots), planksOnRiverMean: r4(onRiver), byClass: by });
  // (a) を同じ仕様の配分 (サイズ×板の組) に重みづけし直したときの合格率。仕様の引き直しで生じる偏りを除いた比較用
  if (name === 'rnd') ref[fname] = strata; else { let a = 0, m = 0; for (const [k, [n]] of Object.entries(strata)) { const q = ref[fname][k]; if (q) { a += n * q[1] / q[0]; m += n; } } o.randomAtSameSpecs = r4(a / m);
    o.wfc = { runs: stat.runs, contradictions: stat.contra, runsPerAccepted: r4(stat.runs / (o.attemptsMean * NG)), meanRocksBeforeCountFilter: r4(stat.rocks / stat.done), specsAbandoned: stat.gaveUp }; }
  rows.push(o);
  console.log(`${name.padEnd(4)}${filter ? '局所+' : '      '} 合格 ${(o.passRate * 100).toFixed(1)}% ${JSON.stringify(o.passCI95)} 同仕様の(a) ${o.randomAtSameSpecs ?? '-'} 連結 ${o.connectedRate} 連結なら ${o.passGivenConnected} 局所OK率 ${o.localOKshare} 使える置き場 ${o.usableSlotsMean} 最初の板 ${o.planksOnRiverMean} 手数 ${o.meanLen} ship ${o.ship} ge3 ${o.ge3} ge5 ${o.ge5} 試行 ${o.attemptsMean} 状態 ${o.statesTotal}/${o.statesMax} ${JSON.stringify(o.byClass)} ${JSON.stringify(o.wfc ?? '')}`);
}

// ---- 2. 迷路／部屋／洞窟
if (process.argv[2]) { fs.writeFileSync(new URL(`./check_${SEED}.json`, import.meta.url), JSON.stringify(rows, null, 1)); process.exit(); } // 別の種での確かめ (ゲームだけ): node run.mjs 555006
const maze = [], SIZES = [8, 12, 16, 24];
for (const [key, R] of Object.entries(RULES)) for (const v of R.values) { const m = R.make(v); let line = '';
  for (const s of SIZES) { const t = now(), o = mazeTrial(m, s, s, NM, rng(SEED)); const sample = o.sample; delete o.sample;
    for (const k of ['reachRate', 'sideRate', 'floorShare', 'fromStartShare', 'pairRate', 'contradictionRate']) o[k] = r4(o[k]);
    maze.push({ rule: key, title: R.title, param: R.param, value: v, uniformWeights: R.uniformAt === v, size: s, ...o, reachCI95: ci(o.reach, o.n), ms: +(now() - t).toFixed(0), ...(s === 12 ? { sample } : {}) });
    line += `  ${s}: ${(o.reachRate * 100).toFixed(1)} / ${(o.sideRate * 100).toFixed(1)} / ${(o.pairRate * 100).toFixed(1)}`; if (o.ruleViolations) throw new Error('隣接規則の違反'); }
  console.log(key, String(v).padEnd(5), line, `床 ${maze.at(-1).floorShare} 矛盾 ${maze.at(-1).contradictionRate}`); }
// 各規則・各大きさで、入口→出口がちょうど50%になる重み (隣り合う2点の直線補間)
const half = {};
for (const key of Object.keys(RULES)) { half[key] = {}; for (const s of SIZES) { const x = maze.filter(q => q.rule === key && q.size === s); half[key][s] = null; for (let i = 1; i < x.length; i++) { const a = x[i - 1], b = x[i]; if (a.reachRate < 0.5 && b.reachRate >= 0.5) half[key][s] = r4(a.value + (0.5 - a.reachRate) / (b.reachRate - a.reachRate) * (b.value - a.value)); } } }
const in4060 = f => maze.filter(q => q[f] >= 0.4 && q[f] <= 0.6).length;
// 理論値との照合: 規則Aは口ごとに独立なので「ボンド・パーコレーション」と同じ。横が1マス長い (n+1)×n、p=0.5 なら、左端→右端が通じる確率は大きさによらずちょうど 1/2
const theory = [8, 16, 24].map(n => { const o = mazeTrial(RULES.A.make(0.5), n + 1, n, NM * 2, rng(SEED + n), { fix: false }); return { size: `${n + 1}x${n}`, n: o.n, leftToRight: r4(o.sideRate), expected: 0.5, CI95: ci(o.side, o.n) }; });
const summary = { conditions: maze.length, reach40to60: in4060('reachRate'), side40to60: in4060('sideRate'), pair40to60: in4060('pairRate'), reachMin: Math.min(...maze.map(q => q.reachRate)), reachMax: Math.max(...maze.map(q => q.reachRate)), weightWhereReachIsHalf: half, theoryCheck: theory };
console.log(JSON.stringify(summary));
fs.writeFileSync(new URL('./result.json', import.meta.url), JSON.stringify({ id: 'I5', title: 'WFC の「到達可能なのは約半分」を実測する', conditions: { seed: SEED, nGame: NG, nMazePerCondition: NM, feasible: true, sizes: 'classOf(i) = S,M,L の順', rockCount: 'WFC でも仕様と同じ岩の数になるまで引き直す', mazeEntry: '左上のマス→右下のマス (どちらも床に固定してから WFC)' }, rows, maze, mazeSummary: summary, calibratedWeights: calibrated() }, null, 1));
console.log('秒', ((now() - T0) / 1000).toFixed(1));
