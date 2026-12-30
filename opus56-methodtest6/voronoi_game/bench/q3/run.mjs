// 問い3の測定を1本で。 node bench/q3/run.mjs [--quick] → results/q3.json（表）, results/q3_poses.json（絵を撮るための位置）
import os from 'node:os'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { METHODS, makeSim, record, measure, overlap, floating } from './sim.mjs'; import { slot } from '../../tools/shot.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), quick = process.argv.includes('--quick'), t00 = performance.now(), load = () => os.loadavg().map((v) => +v.toFixed(2));
const r3 = (v) => (typeof v === 'number' ? +v.toFixed(4) : v), mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const free = await slot(1, 'bench'), out = { when: new Date().toISOString(), cpu: os.cpus()[0].model, cores: os.cpus().length, node: process.version, loadStart: load(), note: '時間は、同じ動きを何度もくり返し、フレームごとにいちばん速かった回を採った値（他の仕事の割りこみを除くため）' };

// --- 1. 計算時間：1/60秒ぶん（2分割）。破片 25/50/100/200。100と200は50個の岩を2つ・4つ同時にひらく
const layout = (n) => (n <= 50 ? [{ seed: 3, n, size: 0.6, x: 0, z: 0 }] : Array.from({ length: n / 50 }, (_, i) => ({ seed: 3 + i, n: 50, size: 0.6, x: (i % 2) * 1.5 - 0.75, z: (i >> 1) * -1.5 + 0.5 })));
function timing(m, n, reps, frames, o = {}) {
  const best = new Float64Array(frames).fill(1e9); let real = 0;
  for (let k = 0; k < reps; k++) { const s = makeSim(m, layout(n), o); real = s.n; for (let f = 0; f < frames; f++) { const t = performance.now(); s.step(); const d = performance.now() - t; if (d < best[f]) best[f] = d; } s.free(); }
  const a = [...best], s = [...a].sort((x, y) => x - y);
  return { bodies: real, mean1s: r3(mean(a.slice(0, 60))), mean3s: r3(mean(a)), max: r3(s[s.length - 1]), p95: r3(s[Math.floor(s.length * 0.95)]) };
}
for (const m of METHODS) timing(m, 25, 6, 120); // 温める
out.time = {}; const reps = quick ? 4 : 7;
for (const n of [25, 50, 100, 200]) { out.time[n] = {}; for (const m of METHODS) out.time[n][m.id] = timing(m, n, m.rapier ? Math.ceil(reps / 3) : reps, 180); }
out.loadAfterTiming = load();

// --- 2. 動きの質：岩の種を変えて平均
const seeds = quick ? 4 : 6, T = [0.1, 0.2, 0.3, 0.5, 0.75, 1, 1.5, 2, 3, 5];
function quality(m, n, o = {}) {
  const M = [], O = T.map(() => []), F = []; let rescued = 0;
  for (let s = 1; s <= seeds; s++) { const rocks = [{ seed: s, n, size: 0.6, x: 0, z: 0 }], sim = makeSim(m, rocks, o), r = record(sim, 300); sim.free(); rescued += r.rescued; M.push(measure(r, rocks)); T.forEach((t, i) => O[i].push(overlap(r, Math.round(t * 60)))); F.push(floating(r, 300)); }
  const q = {}; for (const k in M[0]) q[k] = r3(mean(M.map((x) => x[k])));
  return { ...q, overlapBodies: O.map((l) => r3(mean(l.map((x) => x.bodies)))), overlapDeep: O.map((l) => r3(mean(l.map((x) => x.deep)))), floatBodies: r3(mean(F.map((x) => x.bodies))), floatMax: r3(mean(F.map((x) => x.max))), rescued };
}
out.overlapTimes = T; out.quality = {};
for (const n of [25, 50]) { out.quality[n] = {}; for (const m of METHODS) out.quality[n][m.id] = quality(m, n); }
// 岩どうしが近い所で2つ同時にひらいた時（破片が山になりやすい、いちばんきびしい場面）も見る
// --- 3. くり返しの回数と、1フレームの分割数
out.iters = {}; const F0 = METHODS.find((m) => m.id === 'F');
for (const [sub, iters] of [[1, 5], [2, 2], [2, 3], [2, 5], [2, 8], [3, 5]]) { const q = quality(F0, 50, { sub, iters }); out.iters[`${sub}x${iters}`] = { ...timing(F0, 50, Math.ceil(reps / 2), 180, { sub, iters }), stop95: q.stop95, overlap1s: q.overlapBodies[5], overlapRest: q.overlapBodies.at(-1), sinkMax: q.sinkMax, rollRatio: q.rollRatio, turns: q.turns, spread90: q.spread90, clicks: q.clicks }; }
free();

// --- 4. 絵を撮るための位置（同じ岩・同じ時刻）
const P = { size: 0.6, times: [0.2, 0.5, 1, 2, 5], sets: [] };
for (const [seed, n] of [[2, 25], [5, 50]]) { const e = { seed, n, m: {} }; for (const m of METHODS) { const s = makeSim(m, [{ seed, n, size: 0.6, x: 0, z: 0 }]), r = record(s, 300); s.free(); e.m[m.id] = P.times.map((t) => { const f = Math.round(t * 60), a = []; for (let i = 0; i < r.n; i++) for (let k = 0; k < 7; k++) a.push(+r.D[(f * r.n + i) * 13 + k].toFixed(4)); return a; }); } P.sets.push(e); }
out.methods = METHODS.map(({ id, name }) => ({ id, name })); out.loadEnd = load(); out.seconds = +((performance.now() - t00) / 1000).toFixed(1);
if (!quick) { fs.mkdirSync(path.join(ROOT, 'results'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'results/q3_poses.json'), JSON.stringify(P)); }
out.stability = JSON.parse(execFileSync('node', [path.join(ROOT, 'bench/q3/stability.mjs'), quick ? '60' : '200'], { encoding: 'utf8', cwd: ROOT }));
fs.writeFileSync(path.join(ROOT, quick ? '.tmp/q3/quick.json' : 'results/q3.json'), JSON.stringify(out, null, 1));

// --- 見やすい表
const pad = (v, k = 8) => String(v).padStart(k), show = (h, rows) => { console.log(h); for (const r of rows) console.log(r.join(' ')); };
show('\n1/60秒ぶんの計算 [ms]  平均(最初の1秒) / 最大', METHODS.map((m) => [m.id, ...[25, 50, 100, 200].map((n) => pad(out.time[n][m.id].mean1s.toFixed(3) + '/' + out.time[n][m.id].max.toFixed(3), 14)), m.name]));
const K = ['stop50', 'stop95', 'spread50', 'spread90', 'pileMax', 'rollPath', 'rollRatio', 'turns', 'flat', 'clicks', 'sinkRest', 'floatBodies'];
for (const n of [25, 50]) show(`\n破片${n}個  ` + K.map((k) => pad(k, 9)).join('') + '   重なり破片の割合 ' + T.join('/') + '秒', METHODS.map((m) => { const q = out.quality[n][m.id]; return [m.id, '       ', ...K.map((k) => pad(q[k].toFixed(3))), ' ', q.overlapBodies.map((v) => Math.round(v * 100)).join('/'), ' 深さ', q.overlapDeep.at(-1), m.id === 'R' ? `戻した回数 ${q.rescued}` : '']; }));
console.log('\n分割×くり返し（方式F・50個）'); for (const k in out.iters) console.log(k, JSON.stringify(out.iters[k]));
console.log('\n安定', JSON.stringify(out.stability)); console.log(`\n${out.seconds}秒  負荷 ${out.loadStart} → ${out.loadAfterTiming} → ${out.loadEnd}`); process.exit(0);
