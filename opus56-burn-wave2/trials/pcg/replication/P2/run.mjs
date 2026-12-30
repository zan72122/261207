// P2: 岩の密度を振ったときの2方式の比較。 node run.mjs だけで全部を再現して result.json を書く (1スレッド)。
// node run.mjs 6 は主計測だけを種6つ (n=3,000) に増やす (空いた機械で約65秒。result_seeds6.json に書く)。
// 引数なしの実行は指定の種だけを測り、result_seeds6.json があればその集計 (multi) を比べの表に取り込む。
// リポジトリの生成器・検証器をそのまま読み込み、CLASSES.X に岩の数を固定した自分用のクラスを足して呼ぶ。
import fs from 'node:fs';
const R = '../../src/';
const { CLASSES, opts, rng } = await import(R + 'common.mjs');
const { genRandom, localOK, connectedOK } = await import(R + 'gen_random.mjs');
const { genReverse } = await import(R + 'gen_reverse.mjs');
const { compile } = await import(R + 'rules.mjs');
const { solve } = await import(R + 'solver.mjs');
const { normalize, dupKey } = await import(R + 'codec.mjs');

opts.feasible = true;
const N = 500, SEED = 557002, MORE = process.argv[2] === '6', EXTRA = MORE ? [557003, 557004, 557005, 557006, 557007] : [], now = () => performance.now();
const SIZES = [ // 板の枚数と狙いの手数 T は元の M・L のまま。岩だけ 1個きざみで 15%〜60%
  { name: '5x4', w: 5, h: 4, planks: [2, 3], T: [3, 6], ks: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], orig: [6, 8] },
  { name: '6x5', w: 6, h: 5, planks: [3, 4], T: [4, 8], ks: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18], orig: [8, 11] },
];
const GEN = {
  a: r => genRandom(r, 'X'),
  b: r => genReverse(r, 'X'),
  b_nodecoy: r => genReverse(r, 'X', false),      // 飾りの岩を足さない (b)。飾りが置けずに失敗した分を切り分ける
  a_nofilter: r => genRandom(r, 'X', () => true),  // 局所の制約なしの (a)。境目が制約チェックで作られたものかを見る
};
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
const hist = a => a.reduce((o, v) => (o[v] = (o[v] || 0) + 1, o), {});
const rd = (x, d = 3) => x == null ? null : +x.toFixed(d);

function cond(size, k, method, seed, n = N) {
  CLASSES.X = { w: size.w, h: size.h, rocks: [k, k], planks: size.planks, T: size.T };
  const r = rng(seed), rows = []; let genMs = 0, verMs = 0, slotsMax = 0;
  for (let i = 0; i < n; i++) {
    let t = now(); const g = GEN[method](r); genMs += now() - t;
    const board = normalize(g.board);
    t = now(); const cb = compile(board), v = solve(cb); verMs += now() - t;
    if (method !== 'b_nodecoy' && board.rocks.length !== k) throw new Error('岩の数が違う');
    slotsMax = Math.max(slotsMax, cb.slots.length);
    rows.push({ att: g.attempts, steps: g.steps, ok: v.solvable, capped: v.capped, len: v.length, states: v.states, conn: connectedOK(cb), loc: localOK(cb), key: dupKey(board), lens: board.planks.map(p => p.len), onRiver: board.planks.filter(p => p.at !== 'S').length });
  }
  const ok = rows.filter(x => x.ok), ng = rows.filter(x => !x.ok), seen = new Set();
  const ship = ok.filter(x => { if (x.len < 1 || x.len > 8 || seen.has(x.key)) return false; seen.add(x.key); return true; });
  const allLens = rows.flatMap(x => x.lens), conn = rows.filter(x => x.conn), st = rows.reduce((s, x) => s + x.states, 0);
  const o = {
    name: `${size.name} 岩${k} (${Math.round(100 * k / (size.w * size.h))}%)`, size: size.name, rocks: k, density: rd(k / (size.w * size.h)), inOriginalRange: k >= size.orig[0] && k <= size.orig[1],
    method, seed, n, pass: ok.length, ship: ship.length, meanLen: rd(mean(ok.map(x => x.len))), hist: hist(ok.map(x => x.len)),
    ge3: ship.filter(x => x.len >= 3).length, ge5: ship.filter(x => x.len >= 5).length,
    attemptsMean: rd(mean(rows.map(x => x.att)), 2), attemptsMedian: med(rows.map(x => x.att)), attemptsMax: Math.max(...rows.map(x => x.att)), respec: rows.filter(x => x.att > 60).length,
    statesTotal: st, statesPerPass: rd(mean(ok.map(x => x.states)), 1), statesPerFail: rd(mean(ng.map(x => x.states)), 1), statesMax: Math.max(...rows.map(x => x.states)), capped: rows.filter(x => x.capped).length,
    dup: ok.filter(x => x.len >= 1 && x.len <= 8).length - ship.length, tooLong: ok.filter(x => x.len > 8).length, alreadyWon: ok.filter(x => x.len === 0).length,
    connected: conn.length, passGivenConn: rd(ok.length / conn.length), localPass: rows.filter(x => x.loc).length,
    lenShare: [1, 2, 3].map(l => rd(allLens.filter(x => x === l).length / allLens.length)), onRiverMean: rd(mean(rows.map(x => x.onRiver)), 2), slotsMax,
    genMs: rd(genMs, 1), verMs: rd(verMs, 1),
  };
  if (rows[0].steps !== undefined) { o.stepsMean = rd(mean(rows.map(x => x.steps)), 2); o.boundViolations = ok.filter(x => x.len > x.steps).length; o.tight = ok.filter(x => x.len === x.steps).length; }
  return o;
}

const T0 = now();
for (const m of ['a', 'b']) for (const s of SIZES) cond(s, s.orig[0], m, 1, 200); // JIT の温め
const rows = [], multi = [], ablation = [], beyond = [], longT = [];
for (const s of SIZES) for (const k of s.ks) {
  for (const m of ['a', 'b']) {
    const main = cond(s, k, m, SEED); rows.push(main);
    const all = [main, ...EXTRA.map(q => cond(s, k, m, q))], sum = f => all.reduce((t, x) => t + x[f], 0), per = f => all.map(x => x[f]);
    const n = sum('n');
    multi.push({ name: main.name, size: s.name, rocks: k, density: main.density, inOriginalRange: main.inOriginalRange, method: m, seeds: all.length, n, pass: sum('pass'), passRate: rd(sum('pass') / n), passRange: [Math.min(...per('pass')) / N, Math.max(...per('pass')) / N],
      ship: sum('ship'), ge3: sum('ge3'), ge5: sum('ge5'), ge5Range: [Math.min(...per('ge5')), Math.max(...per('ge5'))], ge5PerSeed: per('ge5'), shipPerSeed: per('ship'), meanLen: rd(all.reduce((t, x) => t + x.meanLen * x.pass, 0) / sum('pass')),
      attemptsMean: rd(mean(per('attemptsMean')), 2), attemptsRange: [Math.min(...per('attemptsMean')), Math.max(...per('attemptsMean'))], respec: sum('respec'),
      statesTotal: sum('statesTotal'), statesPerShip: rd(sum('statesTotal') / sum('ship'), 1), statesPerGe5: sum('ge5') ? rd(sum('statesTotal') / sum('ge5'), 0) : null, statesMax: Math.max(...per('statesMax')), capped: sum('capped'),
      connectedRate: rd(sum('connected') / n), passGivenConn: rd(sum('pass') / sum('connected')), lenShare: [0, 1, 2].map(i => rd(mean(all.map(x => x.lenShare[i])))), onRiverMean: rd(mean(per('onRiverMean')), 2),
      genMs: rd(sum('genMs'), 0), verMs: rd(sum('verMs'), 0), ...(m === 'b' ? { stepsMean: rd(mean(per('stepsMean')), 2), boundViolations: sum('boundViolations'), tight: sum('tight') } : {}) });
  }
  if (MORE) continue;
  ablation.push(cond(s, k, 'a_nofilter', SEED));
  if (k <= s.orig[1] || k === s.ks.at(-1)) ablation.push(cond(s, k, 'b_nodecoy', SEED));
}
if (!MORE) {
  for (const [s, ks] of [[SIZES[0], [14, 16]], [SIZES[1], [21, 24]]]) for (const k of ks) for (const m of ['a', 'b']) beyond.push(cond(s, k, m, SEED)); // 60% より先: 難しい盤面の山が範囲の外にあるか
  for (const [s, ks] of [[SIZES[0], [7, 12]], [SIZES[1], [9, 12, 18]]]) for (const k of ks) for (const t of [[6, 9], [12, 15]]) longT.push({ T: t, ...cond({ ...s, T: t }, k, 'b', SEED) }); // (b) の狙いの手数を上げたら追いつくか
}
// (a) と (b) の比べ: 5手以上の枚数の差 (z は二項分布の近似)、1枚あたりの状態数・試行回数
const F6 = new URL('./result_seeds6.json', import.meta.url), use6 = !MORE && fs.existsSync(F6), big = use6 ? JSON.parse(fs.readFileSync(F6)).multi : multi;
const compare = SIZES.flatMap(s => s.ks.map(k => { const [a, b] = ['a', 'b'].map(m => big.find(x => x.size === s.name && x.rocks === k && x.method === m)), p = a.ge5 / a.n, q = b.ge5 / b.n;
  return { name: a.name, inOriginalRange: a.inOriginalRange, ge5: [a.ge5, b.ge5], ge5Z: rd((p - q) / Math.sqrt((p * (1 - p) + q * (1 - q)) / a.n), 1), ship: [a.ship, b.ship], statesPerShip: [a.statesPerShip, b.statesPerShip], statesPerGe5: [a.statesPerGe5, b.statesPerGe5],
    attemptsPerShip: [a, b].map(x => rd(x.attemptsMean * x.n / x.ship, 1)), attemptsPerGe5: [a, b].map(x => x.ge5 ? rd(x.attemptsMean * x.n / x.ge5, 0) : null) }; }));
const out = { id: 'P2', title: '岩の密度を振ったときの合格率・手数・検証の重さ',
  conditions: { seed: SEED, n: N, extraSeeds: EXTRA, feasible: true, sizes: SIZES, note: "rows = 指定の種 557002・n=500。multi と compare = " + (use6 || MORE ? '種6つ 557002〜557007 の合計 n=3,000 (result_seeds6.json、node run.mjs 6 で再現)' : '指定の種だけ') + "。ship と ge3/ge5 は種ごと (500枚の中) で重複を除いた数の和。ablation = 飾りなしの (b) と、局所の制約なしの (a)。beyond = 60%より高い密度。longT = (b) の狙いの手数 T を上げたもの。compare = [a, b] の並び。meanLen と hist は合格した盤面 (8手超を含む) で数えた。" },
  rows, multi: big, compare, ablation, beyond, longT, totalMs: rd(now() - T0, 0) };
fs.writeFileSync(new URL(MORE ? './result_seeds6.json' : './result.json', import.meta.url), JSON.stringify(out, null, 1));
const P = (a, w) => a.map((x, i) => String(x ?? '-').padStart(w[i] ?? 7)).join(' ');
for (const s of SIZES) {
  console.log('\n' + s.name + ' (全種の合計)  岩 密度 | a:合格率 ge5 平均手 試行 respec 状態/ship 状態/ge5 max つながる率 合格|つながる 川の板 長さ比 | b:ship ge5 平均手 試行 respec 状態/ship 状態/ge5 max 戻し手 違反');
  for (const k of s.ks) { const [a, b] = ['a', 'b'].map(m => big.find(x => x.size === s.name && x.rocks === k && x.method === m));
    console.log(P([k, a.density, a.inOriginalRange ? '*' : ' ', a.passRate, a.passRange.join('-'), a.ship, a.ge5, a.meanLen, a.attemptsMean, a.respec, a.statesPerShip, a.statesPerGe5, a.statesMax, a.connectedRate, a.passGivenConn, a.onRiverMean, a.lenShare.join('/')], [3, 6, 2, 6, 12, 5, 4, 6, 6, 5, 7, 6, 7, 6, 6, 5, 18]), '|',
      P([b.passRate, b.ship, b.ge5, b.meanLen, b.attemptsMean, b.respec, b.statesPerShip, b.statesPerGe5, b.statesMax, b.stepsMean, b.boundViolations, b.onRiverMean, b.lenShare.join('/')], [3, 5, 4, 6, 6, 5, 7, 6, 6, 5, 3, 5, 18])); }
}
for (const c of compare) console.log(JSON.stringify(c));
console.log('\nablation / beyond / longT'); for (const x of [...ablation, ...beyond, ...longT]) console.log(P([x.name, x.method, x.T ?? '', x.pass, x.ship, x.alreadyWon, x.connected, x.localPass, x.attemptsMean, x.attemptsMax, x.respec, x.meanLen, x.ge5, x.statesTotal, x.statesMax, x.stepsMean, x.boundViolations], [16, 11, 6, 5, 5, 5, 5, 5, 7, 6, 5, 6, 5, 7, 6, 6, 3]));
console.log('totalMs', out.totalMs, 'capped', big.reduce((s, x) => s + x.capped, 0));
