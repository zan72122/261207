// 付随実験。 node tools/run_extra.mjs spread|ablation|scale  (互いに独立なので並列に実行できる)
import fs from 'node:fs';
import { run, summarize, mean } from './run_trial.mjs';
import { CLASSES } from '../src/common.mjs';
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
if (mode === 'scale') { // 盤面を大きくしたとき、両方式の合格率と検証コストがどう変わるか
  const sizes = { '4x3': ['S'], '5x4': ['M'], '6x5': ['L'],
    '7x6': [{ w: 7, h: 6, rocks: [12, 14], planks: [4, 5], T: [5, 10] }], '8x7': [{ w: 8, h: 7, rocks: [16, 18], planks: [5, 6], T: [6, 12] }] };
  run(a, 1, 300); run(b, 1, 300);
  for (const [name, [c]] of Object.entries(sizes)) {
    const key = typeof c === 'string' ? c : (CLASSES.X = c, 'X');
    out[name] = {};
    for (const [k, g] of [['a', a], ['b', b]]) { const n = 600, s = summarize(run((r) => g(r, key), 4242, n)).s;
      out[name][k] = { n, pass: s.pass, meanLen: s.len.mean, maxLen: s.len.max, genMsPer: s.genMs / n, verMsPer: s.verMs / n, msPerPass: (s.genMs + s.verMs) / s.pass, statesMax: s.states.max, statesMeanFail: s.states.meanFail, capped: s.capped }; }
  }
}
fs.writeFileSync(D + `extra_${mode}.json`, JSON.stringify(out, null, 1)); console.log(mode, JSON.stringify(out));
