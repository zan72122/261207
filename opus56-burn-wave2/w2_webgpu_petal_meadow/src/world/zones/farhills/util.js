// farhills 共通の道具：視線の計算、等高線たどり、地形に沿う帯、配置と意味マップの同時登録
import { V, Q, TAU, clamp, lerp, vnoise } from '../../../core/math.js';
export const ID = 'farhills_';
// ---- 視線：姫の丘に立つ目から見て、(x,z) の高さ y が地形に隠れないか・全稜線より上か（度）
export function eyeOf(c, x = 4.3, z = 1.2, up = 3.1) { return [x, c.h(x, z) + up, z]; }
export function sight(c, x, z, y, e = eyeOf(c)) {
  const dx = x - e[0], dz = z - e[2], D = Math.hypot(dx, dz), me = (y - e[1]) / D; let front = -9, sky = -9;
  for (let d = 30; d < 8000; d += d < 1200 ? 6 : 24) { const s = (c.h(e[0] + (dx * d) / D, e[2] + (dz * d) / D) - e[1]) / d; if (d < D - 12) front = Math.max(front, s); if (d < D - 40 || d > D + 40) sky = Math.max(sky, s); }
  const k = 180 / Math.PI; return { deg: Math.atan(me) * k, clear: (Math.atan(me) - Math.atan(front)) * k, over: (Math.atan(me) - Math.atan(sky)) * k, dist: D };
}
// 方位 az0..az1（度。0=北 -z、90=+x）・距離 d0..d1 の中で、高さ H の物の頭が最も稜線から出る場所を探す
export function pickRidge(c, az0, az1, d0, d1, H, n = 9) {
  let best = null; for (let i = 0; i <= n; i++) for (let k = 0; k <= 16; k++) { const a = (lerp(az0, az1, i / n) * Math.PI) / 180, d = lerp(d0, d1, k / 16), x = 4 + Math.sin(a) * d, z = -Math.cos(a) * d, y = c.h(x, z), s = sight(c, x, z, y + H), f = sight(c, x, z, y + H * 0.25); const q = Math.min(s.over, 1.2) + Math.min(f.clear, 0.3) * 2.5; if (!best || q > best.q) best = { x, z, y, q, over: s.over, clear: f.clear, dist: d }; }
  return best;
}
// ---- 地形の読み取り
export function grad(c, x, z, d = 7) { return [(c.h(x + d, z) - c.h(x - d, z)) / (2 * d), (c.h(x, z + d) - c.h(x, z - d)) / (2 * d)]; }
export function contour(c, x, z, len, step = 5, dir = 1) { // 等高線をたどる
  const y0 = c.h(x, z), P = [[x, z]]; let px = x, pz = z, tx = 0, tz = 0; for (let s = 0; s < len; s += step) { let g = grad(c, px, pz, 18), l = Math.hypot(...g) || 1e-6; let ux = (-g[1] / l) * dir, uz = (g[0] / l) * dir; if (s && ux * tx + uz * tz < 0) { ux = tx; uz = tz; } const kk = Math.min(0.5, step * 0.045); tx = s ? lerp(tx, ux, kk) : ux; tz = s ? lerp(tz, uz, kk) : uz; const q = Math.hypot(tx, tz); tx /= q; tz /= q; px += tx * step; pz += tz * step; g = grad(c, px, pz, 18); l = Math.max(0.08, Math.hypot(...g)); const e = clamp((y0 - c.h(px, pz)) / l, -step * 0.25, step * 0.25) * 0.6; px += (g[0] / l) * e; pz += (g[1] / l) * e; P.push([px, pz]); } return P;
}
export function level(c, x, z, len, step = 6) { const a = contour(c, x, z, len / 2, step, -1).slice(1).reverse(), b = contour(c, x, z, len / 2, step, 1); return [...a, ...b]; } // 中心から両側へ
export function climb(c, x, z, len, step = 5, up = 1) { const P = [[x, z]]; for (let s = 0; s < len; s += step) { const g = grad(c, x, z, 16), l = Math.hypot(...g) || 1; x += (g[0] / l) * step * up; z += (g[1] / l) * step * up; P.push([x, z]); } return P; }
export function offset(c, P, dist) { return P.map(([x, z]) => { const g = grad(c, x, z, 24), l = Math.hypot(...g) || 1; return [x + (g[0] / l) * dist, z + (g[1] / l) * dist]; }); } // 上手へずらす
export function resample(P, step) { const O = [P[0]]; let acc = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = step - acc; while (t <= l) { O.push([lerp(a[0], b[0], t / l), lerp(a[1], b[1], t / l)]); t += step; } acc = l - (t - step); } return O; }
export const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]); // +z を a→b へ向ける yaw
export function tilt(c, x, z, yaw, k = 1) { const n = c.n(x, z), m = V.norm([n[0] * k, 1, n[2] * k]); return Q.mul(Q.fromTo([0, 1, 0], m), Q.yaw(yaw)); }
// 等高線に沿う帯状の花畑。下辺の中心 (x,z)、長さ len、上手へ up m。畝は帯の向き（cross で直交）
export function band(c, x, z, len, up, o = {}) { const lo = level(c, x, z, len, 9), hi = offset(c, lo, up), a = lo[0], b = lo[lo.length - 1], yaw = Math.atan2(b[0] - a[0], b[1] - a[1]); const lim = (p) => [clamp(p[0], -992, 992), clamp(p[1], -992, 992)]; c.parcel([...lo.map(lim), ...hi.reverse().map(lim)], { width: 5, gap: 0.18, ...o, angle: yaw + (o.cross ? Math.PI / 2 : 0) + (o.turn || 0) }); return lo; }
// ---- 置く：部品＋意味マップを1件で登録。寸法は部品の箱から求める
export function obj(c, name, id, type, label, x, z, o = {}) {
  const p = c.kit.get(name), s = o.scale == null ? [1, 1, 1] : Array.isArray(o.scale) ? o.scale : [o.scale, o.scale, o.scale], yaw = o.yaw || 0, y = o.y != null ? o.y : c.h(x, z) + (o.dy || 0), sid = id.startsWith(ID) ? id : ID + id;
  c.place(name, { ...o, pos: [x, y, z], yaw, scale: s, sid }); const sz = [0, 1, 2].map((k) => Math.max(0.1, (p.hi[k] - p.lo[k]) * s[k])), m = [0, 1, 2].map((k) => ((p.hi[k] + p.lo[k]) / 2) * s[k]), ctr = V.add([x, y, z], Q.rot(o.quat || Q.yaw(yaw), m));
  c.struct({ id: sid, type, label, position: ctr, bounds: sz, yaw, movable: o.movable || null, interact: o.interact ? { point: ctr, name: o.interact } : null, collision: o.round ? { shape: 'cylinder', center: ctr, size: sz } : undefined }); return { sid, x, y, z, yaw };
}
// 地面に置く小物（所属なし）。傾きを地面に合わせる
export function put(c, name, x, z, o = {}) { const { dy = /cart/.test(name) ? -0.06 : 0, lean = /cart/.test(name) ? 1 : 0.8, yaw = 0, ...r } = o; c.place(name, { ...r, pos: [x, c.h(x, z) + dy, z], quat: tilt(c, x, z, yaw, lean) }); }
// 地形に沿う一続きの帯（塀・水路・段の石積み）。P=[[x,z],..]、draw(m, 点列(局所), d, 刻み)
export function ribbon(c, name, P, steps, draw, { sid, type = 'prop', label, near = 70, mid = 260, tintA, tintB, noShadow } = {}) {
  const k = P[P.length >> 1], o = [k[0], c.h(...k), k[1]], n = ID + name, R = Math.max(...P.map((p) => Math.hypot(p[0] - o[0], p[1] - o[2]))) + 2;
  c.kit.define(n, (m, d) => { const S = resample(P, steps[d]); const l = P[P.length - 1], e = S[S.length - 1]; if (Math.hypot(l[0] - e[0], l[1] - e[1]) > steps[d] * 0.3) S.push(l); draw(m, S.map(([x, z]) => [x - o[0], c.h(x, z) - o[1], z - o[2]]), d); }, { px: [(R / near) * 668, (R / mid) * 668], tintA, tintB });
  if (sid) obj(c, n, sid, type, label, o[0], o[2], { tintA, tintB, noShadow }); else c.place(n, { pos: o, tintA, tintB, noShadow }); return n;
}
// 沿わせて並べる：点列 P に step ごと fn(x, z, yaw, i)
export function along(P, step, fn) { const S = resample(P, step); S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)]; fn(p[0], p[1], yawTo(a, b), i, S.length); }); }
// (x,z) の真上から下ろした線が、sid の頭が pre の個体に最初に当たる高さ（無ければ null）
export function topOf(c, x, z, pre) {
  let best = null; for (const i of c.world.instances) { if (!i.sid || !i.sid.startsWith(pre)) continue; const p = c.kit.list[i.prefab]; if (Math.hypot(i.pos[0] - x, i.pos[2] - z) > p.radius * Math.max(...i.scale) || p.name.endsWith('ivy')) continue; const iq = [-i.quat[0], -i.quat[1], -i.quat[2], i.quat[3]], l = Q.rot(iq, [x - i.pos[0], 0, z - i.pos[2]]), lx = l[0] / i.scale[0], lz = l[2] / i.scale[2], { P, I } = p.lods[0];
    for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, e = I[k + 2] * 3, x1 = P[b] - P[a], z1 = P[b + 2] - P[a + 2], x2 = P[e] - P[a], z2 = P[e + 2] - P[a + 2], D = x1 * z2 - x2 * z1; if (Math.abs(D) < 1e-7) continue; const u = ((lx - P[a]) * z2 - x2 * (lz - P[a + 2])) / D, v = (x1 * (lz - P[a + 2]) - (lx - P[a]) * z1) / D; if (u < 0 || v < 0 || u + v > 1) continue; const y = i.pos[1] + (P[a + 1] + u * (P[b + 1] - P[a + 1]) + v * (P[e + 1] - P[a + 1])) * i.scale[1]; if (best == null || y > best) best = y; } }
  return best;
}
export const near2 = (x, z, L, r) => L.some((q) => Math.hypot(q[0] - x, q[1] - z) < r + (q[2] || 0));
