// 物理の自動試験。種・岩の大きさ・破片数・置き場所・勢いを変えて、眠るか／めり込むか／はじけるかを数える
// 使い方：node bench/q3/stability.mjs [回数=160] [--mode 番号] [--phys 別の physics.js] [--out results/q3_stability.json]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ground, pieces, launch, place, bodyOf } from './scene.mjs';
import { rng } from '../../src/core/rng.js';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const RUNS = +(a[0] && !a[0].startsWith('--') ? a[0] : 160), { World } = await import(pathToFileURL(path.resolve(opt('phys', 'src/core/physics.js'))));
const mode = opt('mode', null), dt = 1 / 120, pen = (b, g) => { let m = 0; if (!b.hull) return Math.max(0, g.h(b.x, b.z) + b.r - b.y); const R = b.R, H = b.hull; for (let i = 0; i < H.length; i += 3) { const x = b.x + R[0] * H[i] + R[1] * H[i + 1] + R[2] * H[i + 2], y = b.y + R[3] * H[i] + R[4] * H[i + 1] + R[5] * H[i + 2], z = b.z + R[6] * H[i] + R[7] * H[i + 1] + R[8] * H[i + 2]; m = Math.max(m, g.h(x, z) - y); } return m; };
const pct = (l, p) => { const s = [...l].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; };
const T = { runs: 0, bodies: 0, awake4: 0, awake6: 0, nan: 0, lost: 0 }, sleepAt = [], penLate = [], penRest = [], vEarly = [], vLate = [], burst = [], inRock = [], worst = [];
for (let s = 1; s <= RUNS; s++) {
  const r = rng(s * 11 + 1), size = [0.34, 0.6, 0.6, 0.95, 2.0][s % 5], n = [10, 25, 50][s % 3], p = pieces(s, n, size), w = new World(ground), power = s % 4 === 0 ? 1.8 : 1;
  if (mode !== null) w.mode = +mode;
  const x = r.range(-2.6, 2.6), z = r.range(-4, 2.5), at = place(p, ground, x, z), L = launch(p, s, power);
  // 隣の岩（地面に半分うまった球）を2つ、すぐそばに置く
  for (let k = 0; k < 2; k++) { const t = r() * 6.28, R = r.pick([0.34, 0.6, 0.95]), d = size + R + r.range(0.05, 0.6), sx = x + Math.cos(t) * d, sz = z + Math.sin(t) * d; w.statics.push({ x: sx, y: ground.h(sx, sz) + R * 0.45, z: sz, r: R }); }
  if (s % 7 === 0) w.water = ground.h(x, z) + 0.06;
  const B = p.frags.map((q, i) => w.add(bodyOf(q, at, L[i]))), up0 = Math.max(...L.map((l) => Math.hypot(...l.v))), done = new Float64Array(B.length).fill(-1);
  let bad = 0, ev = 0; w.onStatic = () => ev++; w.onHit = () => ev++;
  for (let i = 1; i <= 720; i++) {
    w.step(dt); const t = i * dt;
    B.forEach((b, j) => {
      if (!(Number.isFinite(b.x + b.y + b.z + b.qw + b.vx + b.wx))) bad++;
      if (b.asleep) { if (done[j] < 0) done[j] = t; } else done[j] = -1;
      const v = Math.hypot(b.vx, b.vy, b.vz); if (t < 0.4) vEarly.push(v / up0); else vLate.push(v);
      if (t > 0.6 && i % 6 === 0) { const q = pen(b, ground); penLate.push(q); if (q > 0.05) worst.push({ s, j, t: +t.toFixed(2), pen: +q.toFixed(3), r: +b.r.toFixed(3) }); }
    });
    if (i === 480) T.awake4 += B.filter((b) => !b.asleep).length;
  }
  T.runs++; T.bodies += B.length; T.nan += bad ? 1 : 0; const left = B.filter((b) => !b.asleep); T.awake6 += left.length;
  left.slice(0, 2).forEach((b) => worst.push({ s, size, n, awake: true, v: +Math.hypot(b.vx, b.vy, b.vz).toFixed(3), w: +Math.hypot(b.wx, b.wy, b.wz).toFixed(2), r: +b.r.toFixed(3), cn: b.cn ?? b.hits, touch: b.touch, slope: +(1 - ground.n(b.x, b.z, [0, 0, 0])[1]).toFixed(3) }));
  B.forEach((b, j) => { if (Math.hypot(b.x, b.z) > 11.5 || b.y < ground.h(b.x, b.z) - 0.2) T.lost++; sleepAt.push(done[j] < 0 ? 9 : done[j]); penRest.push(pen(b, ground)); for (const q of w.statics) inRock.push(Math.max(0, q.r - Math.hypot(b.x - q.x, b.y - q.y, b.z - q.z))); });
}
// 玉：3度・6度の坂で転がり続けるか、滑らず回っているか、ax で曲がるか、水で遅くなるか
const { makeGround } = await import('../../src/core/ground.js'); const ball = {};
for (const deg of [3, 6]) { const g = makeGround((x, z) => -Math.tan((deg * Math.PI) / 180) * x, 18, 180), w = new World(g), b = w.add({ sphere: true, r: 0.2, m: 20, x: -8, y: g.h(-8, 0) + 0.3, z: 0 }); let s1 = 0; for (let i = 0; i < 480; i++) { w.step(dt); if (i === 239) s1 = b.x + 8; } const v = Math.hypot(b.vx, b.vy); ball[`slope${deg}`] = { m2s: +s1.toFixed(2), m4s: +(b.x + 8).toFixed(2), v4s: +v.toFixed(2), rollRatio: +((Math.abs(b.wz) * b.r) / v).toFixed(3) }; }
{ const g = makeGround(() => 0, 18, 60), go = (water, ax) => { const w = new World(g); w.water = water; const b = w.add({ sphere: true, r: 0.2, m: 20, y: 0.2, vx: 2, wz: -10, az: ax }); for (let i = 0; i < 360; i++) w.step(dt); return [+b.x.toFixed(2), +b.z.toFixed(2)]; }; ball.flat3s = go(null, 0); ball.guided3s = go(null, 0.6); ball.water12cm3s = go(0.12, 0); }
const f3 = (v) => +v.toFixed(4), res = {
  mode: mode === null ? new World(ground).mode : +mode, ...T, sleep95within4s: f3(1 - T.awake4 / T.bodies), sleepTime: { p50: f3(pct(sleepAt, 0.5)), p90: f3(pct(sleepAt, 0.9)), p95: f3(pct(sleepAt, 0.95)), p99: f3(pct(sleepAt, 0.99)) },
  penMoving: { p99: f3(pct(penLate, 0.99)), max: f3(Math.max(0, ...penLate.slice(0, 0), penLate.reduce((x, y) => Math.max(x, y), 0))) }, penRest: { p99: f3(pct(penRest, 0.99)), max: f3(penRest.reduce((x, y) => Math.max(x, y), 0)) },
  inRockMax: f3(inRock.reduce((x, y) => Math.max(x, y), 0)), speedEarlyRatioMax: f3(vEarly.reduce((x, y) => Math.max(x, y), 0)), speedLateMax: f3(vLate.reduce((x, y) => Math.max(x, y), 0)), ball,
};
console.log(JSON.stringify(res, null, 1)); if (a.includes('-v')) console.log(worst.sort((x, y) => (y.pen || 0) - (x.pen || 0)).slice(0, 14).map((x) => JSON.stringify(x)).join('\n'), '\n', worst.filter((x) => x.awake).slice(0, 14).map((x) => JSON.stringify(x)).join('\n'));
if (opt('out')) fs.writeFileSync(opt('out'), JSON.stringify(res, null, 1));
