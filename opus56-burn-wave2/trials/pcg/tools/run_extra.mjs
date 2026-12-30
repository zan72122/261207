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
function timed(g, seed, n, reps, key) { // 同じ盤面を reps 回作り直し、時間は中央値
  let s; const gen = [], ver = []; for (let j = 0; j < reps; j++) { s = summarize(run(key ? r => g(r, key) : g, seed, n)).s; gen.push(s.genMs); ver.push(s.verMs); }
  const t = med(gen) + med(ver);
  return { n, pass: s.pass, ship: s.ship, hist: s.len.hist, meanLen: s.len.mean, maxLen: s.len.max, ge3: s.len.ge3, ge5: s.len.ge5, genMs: med(gen), verMs: med(ver), genMsPer: med(gen) / n, verMsPer: med(ver) / n, msPerPass: t / s.pass, msPerShip: t / s.ship, msPerGe3: t / s.len.ge3, msPerGe5: t / s.len.ge5, statesMax: s.states.max, capped: s.capped, bound: s.bound && { violations: s.bound.violations, tight: s.bound.tight } };
}
if (mode === 'fair') { // 成立しない板の組を両方式から除いた比較 (監査1回目の指摘を受けて追加)
  opts.feasible = true; run(a, 1, 300); run(b, 1, 300);
  out.a = timed(a, 20261230, 3000, 5); out.b = timed(b, 20261230, 3000, 5);
}
if (mode === 'scale') { // 盤面を大きくしたとき、両方式の合格率と検証コストがどう変わるか (成立しない組は除く)
  const sizes = { '4x3': 'S', '5x4': 'M', '6x5': 'L',
    '7x6': { w: 7, h: 6, rocks: [12, 14], planks: [4, 5], T: [5, 10] }, '8x7': { w: 8, h: 7, rocks: [16, 18], planks: [5, 6], T: [6, 12] } };
  opts.feasible = true; run(a, 1, 300); run(b, 1, 300);
  for (const [name, c] of Object.entries(sizes)) { const key = typeof c === 'string' ? c : (CLASSES.X = c, 'X'); out[name] = { a: timed(a, 4242, 600, 3, key), b: timed(b, 4242, 600, 3, key) }; }
}
fs.writeFileSync(D + `extra_${mode}.json`, JSON.stringify(out, null, 1)); console.log(mode, JSON.stringify(out));
