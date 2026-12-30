// 付随実験。 node tools/run_extra.mjs spread|ablation|fair|scale  (互いに独立。fair と scale は時間を測るので単独で実行する)
import fs from 'node:fs';
import { run, summarize, mean } from './run_trial.mjs';
import { CLASSES, opts } from '../src/common.mjs';
import { genRandom, localOK, connectedOK } from '../src/gen_random.mjs';
import { genReverse } from '../src/gen_reverse.mjs';
const D = new URL('../data/', import.meta.url).pathname, mode = process.argv[2], out = {};
const a = (r, c) => genRandom(r, c), b = (r, c) => genReverse(r, c);
if (mode === 'spread') { // 種のちがいによるばらつき: 別の20種 × 1,000 盤面
  for (const [k, g] of [['a', a], ['b', b]]) {
    const p = Array.from({ length: 20 }, (_, j) => summarize(run(g, 9000 + j)).s);
    const v = p.map(x => x.pass), m = mean(v);
    out[k] = { boards: 20000, passMin: Math.min(...v), passMax: Math.max(...v), passMean: m, passSd: Math.sqrt(mean(v.map(x => (x - m) ** 2))), meanLen: mean(p.map(x => x.len.mean)), boundViolations: p.reduce((s, x) => s + (x.bound?.violations ?? 0), 0) };
  }
}
if (mode === 'ablation') { // (a) に全体連結の前ふるいを足す / (b) から飾りの岩を抜く
  run(a, 1, 300); run(b, 1, 300);
  out.a_conn = summarize(run((r, c) => genRandom(r, c, cb => localOK(cb) && connectedOK(cb)), 20261230)).s;
  out.b_nodecoy = summarize(run((r, c) => genReverse(r, c, false), 20261230)).s;
}
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
// 種を変えて何組も作り、組ごとの値の中央値と範囲を出す。1組だけだと、(a) の重い盤面が混ざるかどうかで大きく振れる。
// 「3手以上」「5手以上」も出荷できる盤面 (重複と8手超を除く) で数える。
function multi(g, seeds, n, key) {
  const x = seeds.map(q => summarize(run(key ? r => g(r, key) : g, q, n)).s), t = x.map(s => s.genMs + s.verMs), sum = f => x.reduce((a, s) => a + f(s), 0), T = t.reduce((a, b) => a + b, 0);
  const per = x.map((s, i) => t[i] / s.ship);
  return { seeds: seeds.length, nPerSeed: n, passRate: sum(s => s.pass) / (n * seeds.length), ship: sum(s => s.ship), meanLen: sum(s => s.len.mean * s.pass) / sum(s => s.pass),
    msPerShip: { median: med(per), min: Math.min(...per), max: Math.max(...per) }, genMsPer: sum(s => s.genMs) / (n * seeds.length), verMsPer: sum(s => s.verMs) / (n * seeds.length),
    msPerShipGe3: T / sum(s => s.shipGe3), msPerShipGe5: sum(s => s.shipGe5) ? T / sum(s => s.shipGe5) : null, shipGe5: sum(s => s.shipGe5), statesMax: Math.max(...x.map(s => s.states.max)), capped: sum(s => s.capped), boundViolations: x[0].bound && sum(s => s.bound.violations) };
}
const SEEDS = [4242, 5151, 6060, 7373, 8484, 9595, 10101];
if (mode === 'fair') { // どう置いても渡れない板の組を両方式から除いた比較 (監査1回目の指摘を受けて追加)
  opts.feasible = true; run(a, 1, 300); run(b, 1, 300);
  out.a = multi(a, SEEDS, 1000); out.b = multi(b, SEEDS, 1000);
}
if (mode === 'scale') { // 盤面を大きくしたとき、両方式の合格率と検証コストがどう変わるか (渡れない組は除く)
  const sizes = { '4x3': 'S', '5x4': 'M', '6x5': 'L',
    '7x6': { w: 7, h: 6, rocks: [12, 14], planks: [4, 5], T: [5, 10] }, '8x7': { w: 8, h: 7, rocks: [16, 18], planks: [5, 6], T: [6, 12] } };
  opts.feasible = true; run(a, 1, 300); run(b, 1, 300);
  for (const [name, c] of Object.entries(sizes)) { const key = typeof c === 'string' ? c : (CLASSES.X = c, 'X'); out[name] = { a: multi(a, SEEDS, 400, key), b: multi(b, SEEDS, 400, key) }; }
}
fs.writeFileSync(D + `extra_${mode}.json`, JSON.stringify(out, null, 1)); console.log(mode, JSON.stringify(out));
