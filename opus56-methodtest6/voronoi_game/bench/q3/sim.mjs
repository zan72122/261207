// 方式ごとの「動かし方」と、方式によらない「測り方」。測るのは記録した位置・姿勢・速さだけなので、どの方式も同じ物差しになる
import RAPIER from '@dimforge/rapier3d-compat';
import { World, MODE } from '../../src/core/physics.js';
import { pieces, launch, place, bodyOf, ground } from './scene.mjs';
{ const w = console.warn; console.warn = () => {}; await RAPIER.init(); console.warn = w; }
export { RAPIER };
export const METHODS = [
  { id: 'A', name: '地面だけ・球で当てる', mode: MODE.NONE, corners: false },
  { id: 'B', name: '地面だけ・角で当てる', mode: MODE.NONE },
  { id: 'C', name: '角＋破片どうしは球1個', mode: MODE.SPHERE },
  { id: 'D', name: '角＋球1個、最初の0.6秒だけ', mode: MODE.SPHERE_EARLY },
  { id: 'E', name: '角＋球1個、大きい半分だけ', mode: MODE.SPHERE_BIG },
  { id: 'F', name: '角＋向きごとの厚み', mode: MODE.THICK },
  { id: 'G', name: '角＋向きごとの厚み、最初の0.6秒だけ', mode: MODE.THICK_EARLY },
  { id: 'H', name: '角＋球3個', mode: MODE.MULTI },
  { id: 'R', name: '凸多面体どうし（基準）', rapier: true },
];
// 破片の全頂点（重心からの座標）。基準の当たりと、重なり・接地の測定に使う
const memo = new Map();
export function solids(p) {
  if (memo.has(p)) return memo.get(p);
  const { f } = p, pts = f.frags.map(() => []), P = f.position, I = f.id;
  for (let v = 0; v < P.length / 3; v++) { const c = I[v * 4], q = f.frags[c]; if (q) pts[c].push(P[v * 3] - q.com[0], P[v * 3 + 1] - q.com[1], P[v * 3 + 2] - q.com[2]); }
  const out = f.frags.map((q, i) => { if (!q) return null; const d = RAPIER.ColliderDesc.convexHull(new Float32Array(pts[i])); return { v: d ? d.shape.vertices : q.hull, shape: d ? d.shape : null }; }).filter(Boolean);
  memo.set(p, out); return out;
}
// 基準の方式は、地面の下から始まる破片を扱えない（面をすり抜けて落ちる）。比較では、岩を地面に触れる高さまで持ち上げて、どの方式も同じ所から始める
const lift = (p, S, at) => { let m = 9; p.frags.forEach((q, i) => { const V = S[i].v; for (let k = 0; k < V.length; k += 3) { const x = at[0] + q.com[0] + V[k], z = at[2] + q.com[2] + V[k + 2]; m = Math.min(m, at[1] + q.com[1] + V[k + 1] - ground.h(x, z)); } }); return Math.max(0, 0.004 - m); };
// rocks: [{seed,n,size,x,z}]。返り値 { step(), read(i,out), n, list }
export function makeSim(method, rocks, o = {}) {
  const list = []; // o: { power, sub, iters, set:{World の項目}, body:{破片の項目} }
  // // { q, at, l, sol }
  for (const k of rocks) { const p = pieces(k.seed, k.n, k.size), at = place(p, ground, k.x, k.z), L = launch(p, k.seed, o.power ?? 1), S = solids(p); at[1] += lift(p, S, at); p.frags.forEach((q, i) => list.push({ q, at, l: L[i], sol: S[i] })); }
  const sub = o.sub || 2, dt = 1 / 60 / sub;
  if (method.rapier) {
    const w = new RAPIER.World({ x: 0, y: -8.2, z: 0 }); w.timestep = dt; if (o.iters) w.numSolverIterations = o.iters;
    const g = ground.mesh(), Rule = RAPIER.CoefficientCombineRule;
    w.createCollider(RAPIER.ColliderDesc.trimesh(g.p, g.i, RAPIER.TriMeshFlags.FIX_INTERNAL_EDGES).setFriction(0.62).setRestitution(0.3));
    const B = list.map(({ q, at, l, sol }) => {
      const b = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(at[0] + q.com[0], at[1] + q.com[1], at[2] + q.com[2]).setLinvel(...l.v).setAngvel({ x: l.w[0], y: l.w[1], z: l.w[2] }).setCcdEnabled(true).setLinearDamping(0.15).setAngularDamping(0.255));
      w.createCollider((sol.shape ? RAPIER.ColliderDesc.convexHull(sol.v) : RAPIER.ColliderDesc.ball(q.r)).setDensity(900).setFriction(0.4).setRestitution(0.18).setFrictionCombineRule(Rule.Max).setRestitutionCombineRule(Rule.Max), b); return b;
    });
    return { n: B.length, list, w, rescued: 0,
      // 基準の方式でも、ごくたまに小さな破片が地面の網目を抜ける。抜けた物は地面の上へ戻し、回数を数える
      step() { for (let i = 0; i < sub; i++) w.step(); B.forEach((b, i) => { const t = b.translation(), h = ground.h(t.x, t.z); if (t.y < h - 0.05) { this.rescued++; b.setTranslation({ x: t.x, y: h + list[i].q.r, z: t.z }, true); b.setLinvel({ x: 0, y: 0, z: 0 }, true); } }); }, read(i, a, k) { const b = B[i], t = b.translation(), r = b.rotation(), v = b.linvel(), u = b.angvel(); a.set([t.x, t.y, t.z, r.x, r.y, r.z, r.w, v.x, v.y, v.z, u.x, u.y, u.z], k); }, free: () => w.free() };
  }
  const w = new World(ground); w.mode = method.mode; w.corners = method.corners !== false; if (o.iters) w.iters = o.iters; Object.assign(w, o.set);
  if (method.mode === MODE.SPHERE_BIG) { const r = list.map((e) => e.q.r).sort((a, b) => a - b); w.big = r[r.length >> 1]; }
  const B = list.map(({ q, at, l }) => w.add({ ...bodyOf(q, at, l), ...o.body }));
  return { n: B.length, list, w, step() { for (let i = 0; i < sub; i++) w.step(dt); }, read(i, a, k) { const b = B[i]; a[k] = b.x; a[k + 1] = b.y; a[k + 2] = b.z; a[k + 3] = b.qx; a[k + 4] = b.qy; a[k + 5] = b.qz; a[k + 6] = b.qw; a[k + 7] = b.vx; a[k + 8] = b.vy; a[k + 9] = b.vz; a[k + 10] = b.wx; a[k + 11] = b.wy; a[k + 12] = b.wz; }, free() {} };
}
export function record(sim, frames) {
  const n = sim.n, D = new Float32Array((frames + 1) * n * 13);
  for (let f = 0; f <= frames; f++) { if (f) sim.step(); for (let i = 0; i < n; i++) sim.read(i, D, (f * n + i) * 13); }
  return { D, n, frames, list: sim.list, rescued: sim.rescued || 0 };
}
const turn = (q, k, v, i) => { const x = q[k], y = q[k + 1], z = q[k + 2], w = q[k + 3], a = v[i], b = v[i + 1], c = v[i + 2], u = 2 * (y * c - z * b), s = 2 * (z * a - x * c), t = 2 * (x * b - y * a); return [a + w * u + y * t - z * s, b + w * s + z * u - x * t, c + w * t + x * s - y * u]; };

// ある時刻の、破片どうしの重なり（凸多面体どうしの深さ）
export function overlap(rec, f) {
  const { D, n, list } = rec, o = f * n * 13; let near = 0, bad = 0, deep = 0, sum = 0; const hit = new Uint8Array(n);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = o + i * 13, b = o + j * 13, A = list[i], B = list[j], d = Math.hypot(D[a] - D[b], D[a + 1] - D[b + 1], D[a + 2] - D[b + 2]);
    if (d > A.q.rmax + B.q.rmax || !A.sol.shape || !B.sol.shape) continue;
    near++;
    const c = A.sol.shape.contactShape({ x: D[a], y: D[a + 1], z: D[a + 2] }, { x: D[a + 3], y: D[a + 4], z: D[a + 5], w: D[a + 6] }, B.sol.shape, { x: D[b], y: D[b + 1], z: D[b + 2] }, { x: D[b + 3], y: D[b + 4], z: D[b + 5], w: D[b + 6] }, 0);
    const p = c ? -c.distance : 0, rel = p / Math.min(A.q.r, B.q.r); // 小さい方の大きさに対する割合
    if (rel > 0.15) { bad++; hit[i] = hit[j] = 1; } if (p > deep) deep = p; if (p > 0) sum += p;
  }
  return { bodies: hit.reduce((a, b) => a + b, 0) / n, deep, sumPerBody: sum / n, near };
}

// 止まった後、地面にも他の破片にも触れていない「浮き」の高さ
export function floating(rec, f) {
  const { D, n, list } = rec, o = f * n * 13; let bad = 0, max = 0;
  for (let i = 0; i < n; i++) {
    const a = o + i * 13, A = list[i], V = A.sol.v; let g = 9;
    for (let u = 0; u < V.length; u += 3) { const t = turn(D, a + 3, V, u); g = Math.min(g, D[a + 1] + t[1] - ground.h(D[a] + t[0], D[a + 2] + t[2])); }
    for (let j = 0; j < n && g > 0.012; j++) { const b = o + j * 13, B = list[j]; if (i === j || !A.sol.shape || !B.sol.shape || Math.hypot(D[a] - D[b], D[a + 1] - D[b + 1], D[a + 2] - D[b + 2]) > A.q.rmax + B.q.rmax + 0.1) continue; const c = A.sol.shape.contactShape({ x: D[a], y: D[a + 1], z: D[a + 2] }, { x: D[a + 3], y: D[a + 4], z: D[a + 5], w: D[a + 6] }, B.sol.shape, { x: D[b], y: D[b + 1], z: D[b + 2] }, { x: D[b + 3], y: D[b + 4], z: D[b + 5], w: D[b + 6] }, 0.1); if (c) g = Math.min(g, c.distance); }
    if (g > 0.015) bad++; if (g > max && g < 9) max = g;
  }
  return { bodies: bad / n, max };
}

export function measure(rec, rocks) {
  const { D, n, frames, list } = rec, G = ground, nn = [0, 1, 0], dt = 1 / 60;
  let path = 0, rolled = 0, turns = 0, clicks = 0, faceTurns = 0, sink = 0, spinIdle = 0; const stop = new Float64Array(n), clickT = [];
  let flat = 0, rest = 0, sunk = 0;
  for (let i = 0; i < n; i++) {
    const { sol, q } = list[i], V = sol.v; let dn = null, quiet = 0;
    for (let f = 1; f <= frames; f++) {
      const k = (f * n + i) * 13, p = ((f - 1) * n + i) * 13, x = D[k], y = D[k + 1], z = D[k + 2], vx = D[k + 7], vy = D[k + 8], vz = D[k + 9], wx = D[k + 10], wy = D[k + 11], wz = D[k + 12], v = Math.hypot(vx, vy, vz), w = Math.hypot(wx, wy, wz);
      if (v + w * q.r > 0.06) stop[i] = f * dt;
      quiet -= dt; const dv = Math.hypot(vx - D[p + 7], vy - D[p + 8] + 8.2 * dt, vz - D[p + 9]); if (dv > 0.35 && quiet <= 0) { clicks++; quiet = 0.06; clickT.push(f * dt); }
      if (v + w * q.r < 0.03 && f < frames) continue;
      // いちばん低い角＝接点。地面との距離と、その点のすべる速さ
      let low = 9, cx = 0, cy = 0, cz = 0, cnt = 0, ex = 0;
      const c = [];
      for (let u = 0; u < V.length; u += 3) { const t = turn(D, k + 3, V, u), h = y + t[1] - G.h(x + t[0], z + t[2]); if (h < low) { low = h; [cx, cy, cz] = t; } if (h < 0.012) { cnt++; c.push(t); } }
      if (f * dt > 0.6) sink = Math.max(sink, -low);
      if (low < 0.012) {
        G.n(x, z, nn); const vn = vx * nn[0] + vy * nn[1] + vz * nn[2], tx = vx - vn * nn[0], ty = vy - vn * nn[1], tz = vz - vn * nn[2], tv = Math.hypot(tx, ty, tz);
        if (tv > 0.08) {
          const sx = tx + wy * cz - wz * cy, sy = ty + wz * cx - wx * cz, sz = tz + wx * cy - wy * cx, sn = sx * nn[0] + sy * nn[1] + sz * nn[2], sl = Math.hypot(sx - sn * nn[0], sy - sn * nn[1], sz - sn * nn[2]);
          path += tv * dt; rolled += tv * dt * Math.max(0, 1 - sl / tv);
          const wn = wx * nn[0] + wy * nn[1] + wz * nn[2]; turns += Math.sqrt(Math.max(0, w * w - wn * wn)) * dt / 6.283;
        } else if (w > 0.8 && tv < 0.04) spinIdle += dt; // 進まないのに回り続けている（こま回り）
      }
      if (f === frames) { rest++; sunk += Math.max(0, -low); if (cnt >= 3) { for (let a = 0; a < c.length; a++) for (let b = a + 1; b < c.length; b++) ex = Math.max(ex, Math.hypot(c[a][0] - c[b][0], c[a][2] - c[b][2])); if (ex > q.r * 0.8) flat++; } }
    }
  }
  const last = frames * n * 13, dist = [], top = []; let hi = 0;
  for (let i = 0; i < n; i++) { const k = last + i * 13; let d = 9; for (const r of rocks) d = Math.min(d, Math.hypot(D[k] - r.x, D[k + 2] - r.z)); dist.push(d); let t = -9; const V = list[i].sol.v; for (let u = 0; u < V.length; u += 3) t = Math.max(t, D[k + 1] + turn(D, k + 3, V, u)[1]); t -= G.h(D[k], D[k + 2]); top.push(t); hi = Math.max(hi, t); }
  const S = (l, p) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))];
  return { stop50: S(stop, 0.5), stop95: S(stop, 0.95), stopAll: S(stop, 1), spread50: S(dist, 0.5), spread90: S(dist, 0.9), pileMax: hi, pileMean: top.reduce((a, b) => a + b, 0) / n, rollPath: path / n, rollRatio: path > 0 ? rolled / path : 0, turns: turns / n, flat: flat / rest, clicks: clicks / n, clicksPeak: peak(clickT), sinkMax: sink, sinkRest: sunk / n, spinIdle: spinIdle / n };
}
const peak = (t) => { const h = {}; for (const x of t) h[Math.floor(x * 10)] = (h[Math.floor(x * 10)] || 0) + 1; return Math.max(0, ...Object.values(h)); };
