// 問い2: 眠った物の起こし漏れ・不自然な動きの計測。 node test/q2.mjs [モード] → results/q2-<モード>.json
import { World, fill, rng, drop } from './util.mjs';
import { writeFileSync } from 'fs';
const N = 300, SEEDS = Array.from({ length: +(process.env.NS || 6) }, (_, i) => i + 1), NAMES = ['off', 'matter', 'plus'];
const OPT = JSON.parse(process.env.OPT || '{}');
const only = process.argv[2] ? [+process.argv[2]] : [0, 1, 2];
const snap = w => { const m = new Map(); for (let k = 0; k < w.n; k++) { const i = w.list[k]; m.set(i, [w.x[i], w.y[i]]); } return m; };
const moved = (w, m, th) => { let c = 0; for (const [i, p] of m) if (w.alive[i] && Math.hypot(w.x[i] - p[0], w.y[i] - p[1]) > th) c++; return c; };
const run = (w, n, f) => { let mv = 0; for (let s = 0; s < n; s++) { f && f(s); w.step(); } return mv; };
const maxV = w => { let m = 0; for (let k = 0; k < w.n; k++) { const i = w.list[k]; m = Math.max(m, Math.hypot(w.vx[i], w.vy[i])); } return m; };
// 起こし漏れ = 全員起こして2秒進めたら半径の約1/3(6px)以上動いた「眠っていた物」
function missed(w) { const sl = new Map(); for (const [i, p] of snap(w)) if (w.asleep[i]) sl.set(i, p); const keep = w.sleepMode; w.wakeAll(); w.sleepMode = 0; run(w, 120); const c = moved(w, sl, 6); w.sleepMode = keep; return c; }
// 宙に浮いた物 = 眠っているのに、下側に(1.5px以内で)触れている物が何もない
function floating(w) { let c = 0; const L = w.list; for (let u = 0; u < w.n; u++) { const i = L[u]; if (!w.asleep[i]) continue; let ok = false;
  for (let p = i * 8; p < i * 8 + w.np[i] && !ok; p++) { if (w.wy[p] - w.lr[p] < 1.5) ok = true;
    for (let v = 0; v < w.n && !ok; v++) { const j = L[v]; if (j === i || Math.hypot(w.x[i] - w.x[j], w.y[i] - w.y[j]) > w.r[i] + w.r[j] + 2) continue; for (let q = j * 8; q < j * 8 + w.np[j]; q++) if (w.wy[q] < w.wy[p] && Math.hypot(w.wx[p] - w.wx[q], w.wy[p] - w.wy[q]) < w.lr[p] + w.lr[q] + 1.5) { ok = true; break; } } }
  if (!ok) c++; } return c; }
const interior = (w, R, n) => { const o = []; for (let k = 0; k < w.n; k++) { const i = w.list[k]; if (w.y[i] < 280 && w.y[i] > 30) o.push(i); } const r = []; while (r.length < n) r.push(...o.splice(R() * o.length | 0, 1)); return r; };
const S = {
  '1.落下物が当たる(40個)': (w, R) => { for (let k = 0; k < 40; k++) { drop(w, R, undefined, 1000); run(w, 6); } run(w, 240); },
  '2.中の物が消える(12個)': (w, R) => { for (const i of interior(w, R, 12)) { w.remove(i); run(w, 15); } run(w, 240); },
  '3.爆風(3か所)': (w, R) => { for (let q = 0; q < 3; q++) { const bx = (q - 1) * 350, by = 150; w.within(bx, by, 120, (i, d) => { const f = 9 * (1 - d / 160); w.impulse(i, (w.x[i] - bx) / (d + 1) * f, (w.y[i] - by) / (d + 1) * f + 3); }); run(w, 60); } run(w, 240); },
  '4.支えの物が抜き取られる(12個)': (w, R) => { for (const i of interior(w, R, 12)) { w.wake(i); w.x[i] = (R() - .5) * 1000; w.y[i] = 1100; w._parts(i); run(w, 15); } run(w, 240); },
  '5.ゆっくり押す(0.25px/歩)': (w, R) => { const i = w.add('ball', -450, 60, 40, { canSleep: false }); w.within(-450, 60, 42, j => { if (j !== i) w.remove(j); }); run(w, 1200, () => { w.vx[i] = 0.25; w.vy[i] = w.gravity; w.im[i] = 1e-4; }); w.remove(i); run(w, 240); },
};
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
for (const mode of only) {
  const out = {};
  const base = SEEDS.map(s => { const R = rng(s), w = new World({ sleepMode: mode, ...OPT }); fill(w, R, N, undefined, 500); return { w, R }; });
  const mk = s => { const R = rng(s), w = new World({ sleepMode: mode, ...OPT }); fill(w, R, N, undefined, 500); return { w, R }; };
  for (const [name, f] of Object.entries(S)) {
    if (process.env.ONLY && !process.env.ONLY.includes(name[0])) continue;
    const r = SEEDS.map(s => { const { w, R } = mk(s); const w0 = w.stats.wakes; f(w, R); const pen = w.maxPenetration().max, wakes = w.stats.wakes - w0, asleep = w.n - w.stats.awake; const fl = floating(w); return { fl, missed: missed(w), pen, wakes, asleep, n: w.n }; });
    out[name] = { 浮いた物平均: +mean(r.map(q => q.fl)).toFixed(2), 起こし漏れのあった試行: r.filter(q => q.missed > 0).length + '/' + r.length, 起こし漏れ平均: +mean(r.map(q => q.missed)).toFixed(1), 起こし漏れ最大: Math.max(...r.map(q => q.missed)), 最大めり込みpx: +Math.max(...r.map(q => q.pen)).toFixed(1), 起床回数平均: Math.round(mean(r.map(q => q.wakes))), 終了時の眠り率: +mean(r.map(q => q.asleep / q.n)).toFixed(2) };
  }
  if (process.env.ONLY) { console.log(JSON.stringify(OPT), Object.entries(out).map(([k, q]) => `${k.slice(0, 5)} missed ${q.起こし漏れ平均} (${q.起こし漏れのあった試行}) float ${q.浮いた物平均} pen ${q.最大めり込みpx}`).join(' | ')); continue; }
  // 6. 床が開く
  { const r = SEEDS.map(s => { const { w } = mk(s); w.setFloorOpen(true); run(w, 300); let c = 0; for (let k = 0; k < w.n; k++) if (w.y[w.list[k]] > -50) c++; return c; }); out['6.床が開く(300個)'] = { 宙に残った数平均: mean(r) }; }
  // 7. 起きた瞬間のがくつき: 静かな山を全員起こし、10歩以内の最大速度と、沈み込みの最大
  { const r = base.map(({ w }) => { const p = snap(w); w.wakeAll(); let v = 0; for (let k = 0; k < 10; k++) { w.step(); v = Math.max(v, maxV(w)); } let d = 0; run(w, 50); for (const [i, q] of p) d = Math.max(d, Math.hypot(w.x[i] - q[0], w.y[i] - q[1])); return { v, d }; }); out['7.全員起床のがくつき'] = { 最大速度: +Math.max(...r.map(q => q.v)).toFixed(2), 最大ずれpx: +Math.max(...r.map(q => q.d)).toFixed(1) }; }
  // 8. 重い玉(質量12)が落ちた時の山の動き方（眠りなしを1とする比は集計側で）
  { const r = SEEDS.map(s => { const { w } = mk(s); const p = snap(w); w.add('ball', 0, 900, 46, { density: 2.2, vy: -10 }); let pk = 0; run(w, 200, () => { pk = Math.max(pk, w.maxPenetrationFast ? 0 : 0); }); let sum = 0; for (const [i, q] of p) sum += Math.hypot(w.x[i] - q[0], w.y[i] - q[1]); return { m: moved(w, p, 3), sum, pen: w.maxPenetration().max }; }); out['8.重い玉の衝突'] = { 動いた数平均: +mean(r.map(q => q.m)).toFixed(1), 総移動px平均: Math.round(mean(r.map(q => q.sum))), 最大めり込みpx: +Math.max(...r.map(q => q.pen)).toFixed(1) }; }
  // 9. 雨の中で起きている数（省けた計算の目安）
  { const r = SEEDS.map(s => { const { w, R } = mk(s); let a = 0; run(w, 480, k => { if (k % 5 === 0 && w.n < 400) drop(w, R, undefined, 1000); a += w.stats.awake / w.n; }); return a / 480; }); out['9.雨の間に起きている割合'] = { 割合: +mean(r).toFixed(2) }; }
  if (process.env.OPT) { const o = Object.values(out); console.log(process.env.OPT, 'missed', o.slice(0,5).map(q=>q.起こし漏れ平均).join(' '), '| float', o.slice(0,5).map(q=>q.浮いた物平均).join(' '), '| trials', o.slice(0,5).map(q=>q.起こし漏れのあった試行).join(' '), '| pen', o.slice(0,5).map(q=>q.最大めり込みpx).join(' '), '| jolt', JSON.stringify(o[6]), '| heavy', JSON.stringify(o[7]), '| rainAwake', o[8].割合); continue; }
  writeFileSync(new URL(`../results/q2-${NAMES[mode]}.json`, import.meta.url), JSON.stringify(out, null, 1));
  console.log(NAMES[mode]); console.table(out);
}
