// westvale 共通の小道具：接地・名前つき配置・並べ方
import { V, Q, RNG, TAU, clamp, lerp, sstep, spline } from '../../../core/math.js';
export const ID = 'westvale_';
export const D2R = Math.PI / 180;
export const pol = (cx, cz, r, deg) => [cx + r * Math.cos(deg * D2R), cz + r * Math.sin(deg * D2R)];
// 地面に置く（dy で微調整）
export function put(c, name, x, z, o = {}) { c.place(name, { ...o, pos: [x, c.h(x, z) + (o.dy || 0), z] }); }
// 名前つきの物を1件：部品の大きさから範囲を自動で決め、place と struct を対で出す
export function named(c, id, type, label, name, o) {
  const p = c.kit.get(name), s = o.scale == null ? [1, 1, 1] : Array.isArray(o.scale) ? o.scale : [o.scale, o.scale, o.scale], q = o.quat || Q.yaw(o.yaw || 0);
  const pos = o.pos || [o.x, c.h(o.x, o.z) + (o.dy || 0), o.z], mid = p.lo.map((v, i) => ((v + p.hi[i]) / 2) * s[i]), size = p.lo.map((v, i) => Math.max(0.05, (p.hi[i] - v) * s[i]));
  c.place(name, { pos, quat: q, scale: s, tintA: o.tintA, tintB: o.tintB, sid: ID + id, anim: o.anim });
  const ctr = V.add(pos, Q.rot(q, mid)), ip = o.point ? V.add(pos, Q.rot(q, o.point)) : ctr;
  c.struct({ id: ID + id, type, label, position: ctr, bounds: size, yaw: o.yaw || 0, movable: o.movable ? { axis: [0, 1, 0], pivot: pos.map((v) => Math.round(v * 100) / 100), angle: 90, ...o.movable } : null, interact: o.act ? { point: ip, name: o.act } : null, collision: { shape: o.round ? 'cylinder' : 'box', center: ctr, size, yaw: o.yaw || 0 } });
  return pos;
}
// 折れ線を等間隔に刻む：[[x,z,向き],...]
export function along(pts, step, { smooth = true, off = 0 } = {}) {
  const P = smooth && pts.length > 2 ? spline(pts, 12) : pts, out = []; let acc = off;
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); while (acc <= l) { const t = acc / l; out.push([a[0] + dx * t, a[1] + dz * t, Math.atan2(dx, dz)]); acc += step; } acc -= l; }
  return out;
}
// 2点を結ぶ部品（局所 +z 方向に長さ1）。scale で太さ
export function span(c, name, a, b, o = {}) { const d = V.sub(b, a); c.place(name, { ...o, pos: a, quat: Q.look(d), scale: [o.w || 1, o.ht || 1, V.len(d)] }); }
// 牧柵：杭と横木。gate に入れた番号の区間は開けておく
export function rails(c, pts, { step = 2.4, skip = [], tint = [0.72, 0.05, 68], h = 1 } = {}) {
  const P = along(pts, step, { smooth: false }), r = c.rng.fork('rail' + pts[0]);
  P.forEach(([x, z], i) => { const y = c.h(x, z); c.place(ID + 'post', { pos: [x, y - 0.1, z], yaw: r() * TAU, scale: [1, h * r.range(0.94, 1.08), 1], tintA: tint }); if (i + 1 < P.length && !skip.includes(i)) { const q = P[i + 1]; span(c, ID + 'rails', [x, y, z], [q[0], c.h(q[0], q[1]), q[1]], { tintA: tint, ht: h }); } });
  return P;
}
// 石積み：弧や折れ線に沿って 2m の壁を並べる。top(x,z) が天端の高さ
export function dryRun(c, pts, { top, h = 1, tint = [0.73, 0.024, 76], skip = () => false } = {}) {
  const r = c.rng.fork('dry' + pts[0]); const P = along(pts, 1.9, { smooth: pts.length > 2 });
  P.forEach(([x, z, a], i) => { if (skip(x, z, i)) return; const y = top(x, z, i); c.place(ID + 'drywall_' + (i % 2 ? 'a' : 'b'), { pos: [x, y - h, z], yaw: a + Math.PI / 2 + (r.chance(0.5) ? Math.PI : 0), scale: [1.02, h, r.range(0.92, 1.1)], tintA: [tint[0] + r.range(-0.03, 0.03), tint[1], tint[2] + r.range(-10, 10)] }); });
}
