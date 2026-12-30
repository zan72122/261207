// 本計測: 両方式 1,000 盤面ずつ。 node tools/run_trial.mjs
import fs from 'node:fs'; import os from 'node:os'; import zlib from 'node:zlib';
import { compile } from '../src/rules.mjs';
import { solve } from '../src/solver.mjs';
import { rng, classOf } from '../src/common.mjs';
import { genRandom, localOK, connectedOK } from '../src/gen_random.mjs';
import { genReverse } from '../src/gen_reverse.mjs';
import { normalize, encode, decode, dupKey } from '../src/codec.mjs';

const N = 1000, SEED = 20261230, now = () => performance.now();
const D = new URL('../data/', import.meta.url).pathname;
const METHODS = {
  a: (r, c) => genRandom(r, c),
  b: (r, c) => genReverse(r, c),
};
export const hist = a => a.reduce((o, v) => (o[v] = (o[v] || 0) + 1, o), {});
const q = (a, p) => { a = a.slice().sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : null; };
export const mean = a => a.reduce((x, y) => x + y, 0) / a.length;

export function run(gen, seed, n = N) {
  const r = rng(seed), rows = [];
  for (let i = 0; i < n; i++) {
    const cls = classOf(i);
    let t = now(); const g = gen(r, cls); const genMs = now() - t;
    const board = normalize(g.board);
    t = now(); const cb = compile(board), v = solve(cb); const verMs = now() - t;
    rows.push({ i, cls, board, attempts: g.attempts, steps: g.steps, genMs, verMs, ok: v.solvable, capped: v.capped, len: v.length, states: v.states, solution: v.solution, conn: connectedOK(cb) });
  }
  return rows;
}
export function summarize(rows) {
  const ok = rows.filter(r => r.ok), ng = rows.filter(r => !r.ok), seen = new Set();
  const ship = ok.filter(r => { const k = dupKey(r.board); if (r.len < 1 || r.len > 8 || seen.has(k)) return false; seen.add(k); return true; });
  const lens = ok.map(r => r.len), by = {};
  for (const c of 'SML') { const x = rows.filter(r => r.cls === c); by[c] = { n: x.length, pass: x.filter(r => r.ok).length, hist: hist(x.filter(r => r.ok).map(r => r.len)) }; }
  const genMs = rows.reduce((s, r) => s + r.genMs, 0), verMs = rows.reduce((s, r) => s + r.verMs, 0);
  const s = { n: rows.length, pass: ok.length, capped: rows.filter(r => r.capped).length, ship: ship.length, shipGe3: ship.filter(r => r.len >= 3).length, shipGe5: ship.filter(r => r.len >= 5).length, duplicates: ok.length - ship.length - ok.filter(r => r.len > 8 || r.len < 1).length, tooLong: ok.filter(r => r.len > 8).length,
    failStaticDisconnected: ng.filter(r => !r.conn).length, failOnlySearchFinds: ng.filter(r => r.conn).length,
    len: { hist: hist(lens), mean: mean(lens), median: q(lens, .5), p90: q(lens, .9), max: Math.max(...lens), ge3: lens.filter(l => l >= 3).length, ge5: lens.filter(l => l >= 5).length }, byClass: by,
    attempts: { mean: mean(rows.map(r => r.attempts)), max: Math.max(...rows.map(r => r.attempts)) },
    states: { total: rows.reduce((s, r) => s + r.states, 0), meanPass: mean(ok.map(r => r.states)), meanFail: ng.length ? mean(ng.map(r => r.states)) : null, max: Math.max(...rows.map(r => r.states)) },
    genMs, verMs };
  if (rows[0].steps !== undefined) s.bound = { violations: ok.filter(r => r.len > r.steps).length, tight: ok.filter(r => r.len === r.steps).length, meanSteps: mean(rows.map(r => r.steps)), stepsHist: hist(rows.map(r => r.steps)) };
  return { s, ship };
}
if (process.argv[1] === new URL(import.meta.url).pathname) main();
function main() {
const out = { env: { node: process.version, cpu: os.cpus()[0].model, cores: os.cpus().length, seed: SEED, n: N } };
for (const g of Object.values(METHODS)) run(g, 1, 300); // JIT の温め
const packs = {};
for (const [k, g] of Object.entries(METHODS)) {
  const reps = []; let rows;
  for (let j = 0; j < 5; j++) { rows = run(g, SEED); const x = summarize(rows).s; reps.push([x.genMs, x.verMs]); }
  const { s, ship } = summarize(rows);
  s.genMs = q(reps.map(x => x[0]), .5); s.verMs = q(reps.map(x => x[1]), .5); s.timingReps = reps;
  const total = s.genMs + s.verMs;
  s.cost = { perGenerated_ms: total / N, perShipped_ms: total / s.ship, perShippedGe3_ms: total / ship.filter(r => r.len >= 3).length };
  fs.writeFileSync(D + `boards_${k}.jsonl`, rows.map(r => JSON.stringify({ i: r.i, cls: r.cls, ...r.board, ok: r.ok, len: r.len, steps: r.steps, states: r.states, attempts: r.attempts, solution: r.solution })).join('\n') + '\n');
  const enc = ship.map(r => encode(r.cls, r.board, r.solution));
  enc.forEach((e, i) => { const d = decode(e); if (dupKey(d.board) !== dupKey(ship[i].board) || encode(d.cls, d.board, d.solution) !== e) throw new Error('符号化の往復が一致しない'); });
  const json = JSON.stringify(ship.map(r => ({ ...r.board, solution: r.solution }))), txt = enc.join('\n');
  const noSol = ship.map(r => encode(r.cls, r.board, [])).join('\n');
  s.size = { boards: ship.length, json: json.length, jsonGz: zlib.gzipSync(json, { level: 9 }).length, packed: txt.length, packedGz: zlib.gzipSync(txt, { level: 9 }).length, packedNoSolution: noSol.length, bytesPerBoard: txt.length / ship.length };
  packs[k] = enc; out[k] = s;
}
fs.writeFileSync(D + 'results.json', JSON.stringify(out, null, 1));
fs.writeFileSync(D + 'shipped.json', JSON.stringify(packs));
console.log(JSON.stringify(out, null, 1));
}
