// 置き家具の占有台帳：ベンチ・花台・卓・薪棚・木などを地面へ置く前に、先に置いた物との食い込みを調べる。
// 重なれば近くの空きへ少しずらし、空きが無ければ置かない（名前を持つ物＝sid 付きは必ず元の場所に置く）。
const FURN = /^village_(bench|trough|table|barrel|crate_flower|crate_table|stall|well|cart|woodpile|oven|wash|fountain|barrow|chop|lamp_post|banner|signpost|lantern_post|topiary_ball|topiary_cone|birdhouse|swing|bean|trellis|stair|fence_wood|maypole|tree_apple|tree_blossom)$/;
const yawOf = (o) => (o.quat ? Math.atan2(2 * (o.quat[0] * o.quat[2] + o.quat[3] * o.quat[1]), 1 - 2 * (o.quat[0] ** 2 + o.quat[1] ** 2)) : o.yaw || 0);
export function guard(c, occ) {
  const list = [], place = c.place, group = c.group, size = (n, s = 1) => { const p = c.kit.get(n), k = Array.isArray(s) ? s : [s, s, s], t = n.startsWith('village_tree') || n === 'village_maypole'; return t ? [0.3, 0.3] : [Math.max(p.hi[0], -p.lo[0]) * k[0] * 0.92, Math.max(p.hi[2], -p.lo[2]) * k[2] * 0.92]; };
  const box = (n, o) => { const [w, d] = size(n, o.scale); return { x: o.pos[0], z: o.pos[2], yaw: yawOf(o), w, d }; }, axes = (o) => [[Math.cos(o.yaw), -Math.sin(o.yaw)], [Math.sin(o.yaw), Math.cos(o.yaw)]];
  // 向き付き長方形の食い込み量（4本の軸の最小の重なり）
  const pen = (a, b) => { const dx = b.x - a.x, dz = b.z - a.z; if (Math.hypot(dx, dz) > Math.hypot(a.w, a.d) + Math.hypot(b.w, b.d)) return 0; const A = axes(a), B = axes(b); let m = 1e9; for (const u of [...A, ...B]) { const pr = (o, X) => Math.abs(X[0][0] * u[0] + X[0][1] * u[1]) * o.w + Math.abs(X[1][0] * u[0] + X[1][1] * u[1]) * o.d; m = Math.min(m, pr(a, A) + pr(b, B) - Math.abs(dx * u[0] + dz * u[1])); } return m; };
  const hit = (q, fence = false) => list.some((o) => (fence || !o.fence) && pen(q, o) > (o.fence ? 0.02 : 0.05)), inHouse = (q) => occ.rects.some((o) => o.tag === 'house' && pen(q, { x: o.x, z: o.z, yaw: o.yaw, w: o.w / 2, d: o.d / 2 }) > 0.05);
  const world = (g, o) => { const p = g.toWorld(o.pos); return { pos: p, yaw: yawOf({ quat: g.q }) + yawOf(o), scale: o.scale }; };
  c.place = (n, o) => { if (!FURN.test(n)) return place(n, o); const q = box(n, o); if (n === 'village_fence_wood') { list.push({ ...q, fence: true }); return place(n, o); } if (o.sid || !hit(q)) { list.push(q); return place(n, o); }
    const dy = o.pos[1] - c.h(q.x, q.z); for (const R of [0.35, 0.65, 1.0, 1.4, 1.9]) for (let k = 0; k < 12; k++) { const a = q.yaw + (k / 12) * Math.PI * 2, t = { ...q, x: q.x + Math.sin(a) * R, z: q.z + Math.cos(a) * R }; if (hit(t, true) || inHouse(t) || (occ.roadDist(t.x, t.z) < 0.2 && occ.roadDist(q.x, q.z) > 0)) continue; list.push(t); return place(n, { ...o, pos: [t.x, c.h(t.x, t.z) + dy, t.z] }); } return undefined; };
  c.group = (o) => { const g = group(o), p = g.place.bind(g); g.place = (n, q) => { if (FURN.test(n)) list.push(box(n, world(g, q))); return p(n, q); }; return g; };
  c.blocked = (n, x, z, yaw = 0) => hit(box(n, { pos: [x, 0, z], yaw }));
}
