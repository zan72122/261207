// 置き家具の占有台帳：ベンチ・花台・卓・薪棚・木などを地面へ置く前に、先に置いた物との食い込みを調べる。
// 重なれば近くの空きへ少しずらし、空きが無ければ置かない（名前を持つ物＝sid 付きは必ず元の場所に置く）。
import { V, Q } from '../../../core/math.js';
const LAY = /^village_(spill|prints|steps_flat|row_\w+)$/; // 地面に寝かせる物
const FURN = /^village_(bench|trough|table|barrel|crate_flower|crate_table|stall|well|cart|woodpile|oven|wash|fountain|barrow|chop|lamp_post|banner|signpost|lantern_post|topiary_ball|topiary_cone|birdhouse|swing|bean|trellis|stair|fence_wood|maypole|tree_apple|tree_blossom)$/;
const yawOf = (o) => (o.quat ? Math.atan2(2 * (o.quat[0] * o.quat[2] + o.quat[3] * o.quat[1]), 1 - 2 * (o.quat[0] ** 2 + o.quat[1] ** 2)) : o.yaw || 0);
export function guard(c, occ) {
  // 花びら・足跡・踏み石・畝は、置く場所の傾きに合わせて寝かせる（片側が浮いたり埋まったりしない）
  const lay = (n, o) => { if (o.sid || !LAY.test(n)) return o; const p = c.kit.get(n), k = Array.isArray(o.scale) ? o.scale : [o.scale || 1, 1, o.scale || 1], a = yawOf(o), [x, y, z] = o.pos, ex = Math.max(p.hi[0], -p.lo[0]) * k[0] * 0.85, ez = Math.max(p.hi[2], -p.lo[2]) * k[2] * 0.85, X = [Math.cos(a), 0, -Math.sin(a)], Z = [Math.sin(a), 0, Math.cos(a)], h = (u, v) => c.h(x + X[0] * u + Z[0] * v, z + X[2] * u + Z[2] * v), A = [h(ex, 0), h(-ex, 0), h(0, ez), h(0, -ez)], N = V.norm(V.cross([Z[0], (A[2] - A[3]) / (2 * ez), Z[2]], [X[0], (A[0] - A[1]) / (2 * ex), X[2]])); const { yaw, ...rest } = o; void yaw; return { ...rest, pos: [x, y - c.h(x, z) + (A[0] + A[1] + A[2] + A[3] + 2 * c.h(x, z)) / 6, z], quat: Q.mul(Q.fromTo([0, 1, 0], N), Q.yaw(a)) }; };
  const list = [], base = c.place, place = (n, o) => base(n, lay(n, o)), group = c.group, size = (n, s = 1) => { const p = c.kit.get(n), k = Array.isArray(s) ? s : [s, s, s], t = n.startsWith('village_tree') || n === 'village_maypole'; return t ? [0.3, 0.3] : [Math.max(p.hi[0], -p.lo[0]) * k[0] * 0.92, Math.max(p.hi[2], -p.lo[2]) * k[2] * 0.92]; };
  const box = (n, o) => { const [w, d] = size(n, o.scale); return { x: o.pos[0], z: o.pos[2], yaw: yawOf(o), w, d }; }, axes = (o) => [[Math.cos(o.yaw), -Math.sin(o.yaw)], [Math.sin(o.yaw), Math.cos(o.yaw)]];
  // 向き付き長方形の食い込み量（4本の軸の最小の重なり）
  const pen = (a, b) => { const dx = b.x - a.x, dz = b.z - a.z; if (Math.hypot(dx, dz) > Math.hypot(a.w, a.d) + Math.hypot(b.w, b.d)) return 0; const A = axes(a), B = axes(b); let m = 1e9; for (const u of [...A, ...B]) { const pr = (o, X) => Math.abs(X[0][0] * u[0] + X[0][1] * u[1]) * o.w + Math.abs(X[1][0] * u[0] + X[1][1] * u[1]) * o.d; m = Math.min(m, pr(a, A) + pr(b, B) - Math.abs(dx * u[0] + dz * u[1])); } return m; };
  const hit = (q, fence = false) => list.some((o) => (fence || !o.fence) && pen(q, o) > (o.fence ? 0.02 : 0.05)), inHouse = (q) => occ.rects.some((o) => o.tag === 'house' && pen(q, { x: o.x, z: o.z, yaw: o.yaw, w: o.w / 2, d: o.d / 2 }) > 0.05);
  const world = (g, o) => { const p = g.toWorld(o.pos); return { pos: p, yaw: yawOf({ quat: g.q }) + yawOf(o), scale: o.scale }; };
  const way = (q) => !!c.atDoor?.(q.x, q.z, q.w === 0.3 ? 1.7 : 0.7 + Math.max(q.w, q.d) * 0.75, q.w === 0.3 ? 4.6 : 3.4); // 玄関の正面へは置かない
  c.place = (n, o) => { if (!FURN.test(n)) return place(n, o); const q = box(n, o); if (n === 'village_fence_wood') { list.push({ ...q, fence: true }); return place(n, o); } if (o.sid || (!hit(q) && !way(q))) { list.push(q); return place(n, o); }
    const dy = o.pos[1] - c.h(q.x, q.z); for (const R of [0.35, 0.65, 1.0, 1.4, 1.9]) for (let k = 0; k < 12; k++) { const a = q.yaw + (k / 12) * Math.PI * 2, t = { ...q, x: q.x + Math.sin(a) * R, z: q.z + Math.cos(a) * R }; if (hit(t, true) || way(t) || inHouse(t) || (occ.roadDist(t.x, t.z) < 0.2 && occ.roadDist(q.x, q.z) > 0)) continue; list.push(t); return place(n, { ...o, pos: [t.x, c.h(t.x, t.z) + dy, t.z] }); } return undefined; };
  c.group = (o) => { const g = group(o), p = g.place.bind(g); g.place = (n, q) => { if (FURN.test(n)) list.push(box(n, world(g, q))); return p(n, q); }; return g; };
  c.occupy = (x, z, w, d, yaw = 0) => list.push({ x, z, yaw, w: w / 2, d: d / 2 });
  c.blocked = (n, x, z, yaw = 0) => hit(box(n, { pos: [x, 0, z], yaw }));
}
