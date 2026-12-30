// 参考の時間: リポジトリの関数だけで方針を実際に走らせる。各回で全方針を順に走らせ、1回目は温めとして捨てて中央値をとる。CPU時間なので混雑の影響は小さめだが、結論には使わない。
//   node time.mjs 9x8 100 3  → time_9x8.json
import fs from 'node:fs'; import { SIZES, FULL, SHIPMAX, quant } from './lib.mjs';
const R = '../../src/';
const { compile } = await import(R + 'rules.mjs'), { solve } = await import(R + 'solver.mjs'), { rng, CLASSES } = await import(R + 'common.mjs'), { genRandom, connectedOK } = await import(R + 'gen_random.mjs'), { genReverse } = await import(R + 'gen_reverse.mjs'), { dupKey } = await import(R + 'codec.mjs');
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; }, r3 = x => +x.toFixed(3);
export function timePolicies(size, n, reps, seed = 557003) {
  const timing = {}; CLASSES.X = SIZES[size];
  for (let rep = 0; rep < reps; rep++) for (const [m, gen] of [['a', genRandom], ['b', genReverse]]) {
    const r = rng(seed), B = []; let c = cpu(); for (let i = 0; i < n; i++) B.push(gen(r, 'X').board); const genMs = cpu() - c, keys = B.map(dupKey);
    for (const [k, conn, cap] of [['cap300000', false, FULL], ['cap10000', false, 10000], ['cap2000', false, 2000], ['cap500', false, 500], ['conn', true, FULL], ['conn+cap10000', true, 10000], ['conn+cap2000', true, 2000], ['conn+cap500', true, 500]]) {
      if (m === 'b' && conn) continue;                        // (b) は必ずつながっているので前ふるいは意味がない
      c = cpu(); let st = 0; const res = B.map(b => { const cb = compile(b); if (conn && !connectedOK(cb)) return null; const v = solve(cb, cap); st += v.states; return v; }); const verMs = cpu() - c;
      const seen = new Set(); let ship = 0, ge5 = 0; res.forEach((v, i) => { if (!v || !v.solvable || v.length < 1 || v.length > SHIPMAX || seen.has(keys[i])) return; seen.add(keys[i]); ship++; if (v.length >= 5) ge5++; });
      if (rep) (timing[`${m} ${k}`] ??= []).push({ genMs, verMs, ship, ge5, st });
    }
  }
  for (const k in timing) { const x = timing[k], med = f => quant(x.map(f), .5); timing[k] = { n, ship: x[0].ship, ge5: x[0].ge5, states: x[0].st, genMs: r3(med(v => v.genMs)), verMs: r3(med(v => v.verMs)), msPerShip: r3(med(v => (v.genMs + v.verMs) / v.ship)), msPerGe5: r3(med(v => (v.genMs + v.verMs) / v.ge5)) }; }
  return timing;
}
if (process.argv[1] === new URL(import.meta.url).pathname) { const [s, n, q] = process.argv.slice(2); const t = timePolicies(s, +n, +q); fs.writeFileSync(new URL(`time_${s}.json`, import.meta.url), JSON.stringify(t)); console.log(performance.now() / 1000 | 0, 'sec'); }
