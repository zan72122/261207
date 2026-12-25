// westvale 共通の小道具：接地・名前つき配置・並べ方
import { V, Q, RNG, TAU, clamp, lerp, sstep, spline } from '../../../core/math.js';
export const ID = 'westvale_';
export const D2R = Math.PI / 180;
export const pol = (cx, cz, r, deg) => [cx + r * Math.cos(deg * D2R), cz + r * Math.sin(deg * D2R)];
// 敷物（散り花・吹き溜まり）を地面の面に合わせて敷く。面からのずれが大きい所（段の角など）は3つに分けて敷き直す
const LAY = { [ID + 'veg']: [1.1, 0.5, 9], [ID + 'scatter']: [1.4, 1.4, 0.10], [ID + 'strawlitter']: [2.0, 2.0, 0.12], [ID + 'drift']: [1.15, 0.72, 0.05], [ID + 'flag']: [0.42, 0.36, 9], crate_flower: [0.45, 0.3, 9] };
function fitPlane(c, x, z, yaw, rx, rz) {
  const co = Math.cos(yaw), si = Math.sin(yaw), S = []; for (const q of [0, 0.55, 1]) for (let k = 0; k < (q ? 8 : 1); k++) { const a = (k / 8) * TAU, u = Math.cos(a) * rx * q, v = Math.sin(a) * rz * q, dx = u * co + v * si, dz = -u * si + v * co; S.push([dx, dz, c.h(x + dx, z + dz)]); }
  let sy = 0, xx = 0, zz = 0, xz = 0, xy = 0, zy = 0; for (const [a, b, h] of S) { sy += h; xx += a * a; zz += b * b; xz += a * b; xy += a * h; zy += b * h; }
  const D = xx * zz - xz * xz || 1, y = sy / S.length, gx = (xy * zz - zy * xz) / D, gz = (zy * xx - xy * xz) / D; let e = 0; for (const [a, b, h] of S) e = Math.max(e, y + gx * a + gz * b - h);
  return { y, n: V.norm([-gx, 1, -gz]), e };
}
function lay(c, name, x, z, o, depth = 0) {
  const s = o.scale == null ? [1, 1, 1] : Array.isArray(o.scale) ? o.scale : [o.scale, o.scale, o.scale], yaw = o.yaw || 0, [rx, rz, tol] = LAY[name], f = fitPlane(c, x, z, yaw, rx * s[0], rz * s[2]);
  if (f.e > tol && depth < 3) { const t = [0.56, 0.72, 0.56], d = rx * s[0] * 0.56; for (const k of rx > rz * 1.3 ? [-1, 1] : [-1, 0, 1]) lay(c, name, x + Math.cos(yaw) * d * k + (k ? 0 : Math.sin(yaw) * d), z - Math.sin(yaw) * d * k + (k ? 0 : Math.cos(yaw) * d), { ...o, yaw: yaw + k * 0.5, scale: s.map((v, i) => v * t[i]) }, depth + 1); return; }
  c.place(name, { ...o, yaw: undefined, quat: Q.mul(Q.fromTo([0, 1, 0], f.n), Q.yaw(yaw)), scale: s, pos: [x, f.y - Math.min(f.e, tol) * 0.6 + (o.dy || 0), z] });
}
// 反応点の既定の位置（部品の局所座標・拡大前）：腰掛けは座面、荷車は梶棒、桶は縁、橋は床、塔は戸口やはしごの足元。箱の中心のまま宙に置かない
const ACT_AT = { basket: [0, 0.42, 0.10], bench: [0, 0.50, 0.10], seat_stone: [0, 0.58, 0.05], basin: [0, 0.86, 0.60], vat: [0, 1.50, 0.98], water_trough: [0, 0.64, 0.36], waxtable: [0, 0.95, 0.45], press: [0.80, 2.30, -0.12], jetty: [0, 1.0, 0.9], woodshed: [0, 1.0, 1.15], windbell: [0.8, 1.8, 0], bellpost: [0.80, 1.95, 0.05], sign: [0.35, 1.40, 0.10], cart: [0, 0.78, 2.46], cart_log: [0, 0.78, 2.46], cart_hay: [0, 0.78, 2.46], cart_empty: [0, 0.78, 2.46], fieldgate: [2.1, 0.90, 0], logbridge: [0, 0.90, 0], redbridge: [0, 2.45, 0], punt: [0, 0.45, 0], dyevat: [0.95, 1.30, 0.50], chop: [0.5, 0.92, 0.03], shrine: [0, 1.0, 0.95], shed: [0, 1.0, 2.9], belvedere: [5.7, 0.95, 0], drytower: [11.75, 1.05, 1.75], dovecote: [0, 1.05, 3.5], pavilion: [2.86, 1.50, 1.65] };
// 腰掛けの前と脇を、後から置く岩や茂みがふさがないようにする。岩と茂みは最後にまとめて置き、近すぎる物は外へずらす
const DECOR = /^westvale_(bush|bushg|rk[abc])$/;
export function flushDecor(c) {
  for (const [name, x0, z0, o] of c._late || []) { const p = c.kit.get(name), s = o.scale == null ? 1 : Array.isArray(o.scale) ? Math.max(...o.scale) : o.scale, R = Math.max(p.hi[0], p.hi[2], -p.lo[0], -p.lo[2]) * s; let x = x0, z = z0, ok = true;
    for (const [sx, sz, yw] of c._sits || []) { let dx = x - sx, dz = z - sz; const l = Math.hypot(dx, dz) || 1, front = (dx * Math.sin(yw) + dz * Math.cos(yw)) / l, need = (front > -0.2 ? 1.6 : 0.9) + R; if (l < need) { const k = need / l; x = sx + dx * k; z = sz + dz * k; if (roadGap(c, x, z).gap < R * 0.6) ok = false; } }
    if (ok) put(c, name, x, z, o, true); }
  c._late = null;
}
// 地面に置く（dy で微調整）
export function put(c, name, x, z, o = {}, now = false) { if (!now && c._late && DECOR.test(name) && !o.sid) { c._late.push([name, x, z, o]); return; } if (LAY[name] && !o.quat) { lay(c, name, x, z, o); return; } c.place(name, { ...o, pos: [x, c.h(x, z) + (o.dy || 0), z] }); }
// 道の縁からの距離（負は道の中）と、縁から離れる向き。格子ではなく道の折れ線から正確に測る
export function roadGap(c, x, z) {
  let best = 99, dir = [1, 0]; for (const R of c.world.roads) { const P = R.pts, w = R.width / 2; for (let k = 0; k < P.length - 1; k++) { const a = P[k], b = P[k + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, l = Math.hypot(ex, ez), L = Math.hypot(dx, dz) || 1; if (l - w < best) { best = l - w; dir = l > 0.05 ? [ex / l, ez / l] : [dz / L, -dx / L]; } } }
  return { gap: best, dir };
}
// 道の縁から gap 以上離れるまで、道の外へ押し出す（灯・腰掛け・木が道をふさがないように）
export function offRoad(c, x, z, gap = 0.6) { for (let k = 0; k < 12; k++) { const q = roadGap(c, x, z); if (q.gap >= gap - 0.01) break; x += q.dir[0] * (gap - q.gap); z += q.dir[1] * (gap - q.gap); } return [x, z]; }
// 畑の外へ：木の幹が花の畝の中へ入らないよう、いちばん近い縁から gap だけ外へ出す（道をまたがない）
export function offField(c, x, z, gap = 0.9) {
  for (let k = 0; k < 8; k++) { let mv = null; for (const { poly: P } of c.world.parcels) { let s = false, b = 99, e = [0, 0]; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], q = P[j]; if ((a[1] > z) !== (q[1] > z) && x < ((q[0] - a[0]) * (z - a[1])) / (q[1] - a[1]) + a[0]) s = !s; const dx = q[0] - a[0], dz = q[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), X = a[0] + dx * t, Z = a[1] + dz * t, d = Math.hypot(x - X, z - Z); if (d < b) { b = d; e = [X, Z]; } } if (s || b < gap) { const l = b || 1, u = b > 1e-6 ? [(s ? e[0] - x : x - e[0]) / l, (s ? e[1] - z : z - e[1]) / l] : [1, 0]; mv = [u[0] * (s ? b + gap : gap - b), u[1] * (s ? b + gap : gap - b)]; break; } } if (!mv) break; x += mv[0] * 1.01; z += mv[1] * 1.01; const q = roadGap(c, x, z); if (q.gap < 0.7) { x += q.dir[0] * (0.7 - q.gap); z += q.dir[1] * (0.7 - q.gap); } }
  return [x, z];
}
// 名前つきの物を1件：部品の大きさから範囲を自動で決め、place と struct を対で出す
export function named(c, id, type, label, name, o) {
  if (!o.pos && (type === 'lamp' || o.off)) { const [x, z] = offRoad(c, o.x, o.z, o.off || 0.6); o = { ...o, x, z }; }
  if (!o.pos && type === 'tree') { const [x, z] = offField(c, o.x, o.z); o = { ...o, x, z }; }
  const p = c.kit.get(name), s = o.scale == null ? [1, 1, 1] : Array.isArray(o.scale) ? o.scale : [o.scale, o.scale, o.scale], q = o.quat || Q.yaw(o.yaw || 0);
  const pos = o.pos || [o.x, c.h(o.x, o.z) + (o.dy || 0), o.z], mid = p.lo.map((v, i) => ((v + p.hi[i]) / 2) * s[i]), size = p.lo.map((v, i) => Math.max(0.05, (p.hi[i] - v) * s[i]));
  c.place(name, { pos, quat: q, scale: s, tintA: o.tintA, tintB: o.tintB, sid: ID + id, anim: o.anim });
  const ctr = V.add(pos, Q.rot(q, mid)), lp = o.point || ACT_AT[name.replace(ID, '')], ip = o.at ? [...o.at] : lp ? V.add(pos, Q.rot(q, lp.map((v, i) => v * s[i]))) : [...ctr];
  if (o.act === 'sit') (c._sits ||= []).push([pos[0], pos[2], o.yaw || 0]);
  if (o.act === 'push' && !(o.movable && o.movable.axis)) o = { ...o, movable: { kind: 'cart', angle: 0, ...o.movable, axis: Q.rot(q, [0, 0, 1]).map((v) => Math.round(v * 1000) / 1000) } }; // 荷車の進む軸は梶棒の向き
  if (o.act) ip[1] = Math.max(ip[1], c.h(ip[0], ip[2]) + 0.5); // 反応点は必ず地面＋0.5m 以上
  c.struct({ id: ID + id, type, label, position: ctr, bounds: size, yaw: o.yaw || 0, movable: o.movable ? { space: 'world', axis: [0, 1, 0], pivot: pos.map((v) => Math.round(v * 100) / 100), angle: 90, ...o.movable } : null, interact: o.act ? { point: ip, name: o.act } : null, collision: { shape: o.round ? 'cylinder' : 'box', center: ctr, size, yaw: o.yaw || 0 } });
  if (name === ID + 'haystack') { const k = s[0]; lay(c, ID + 'strawlitter', pos[0] + 0.5 * k, pos[2] + 0.35 * k, { yaw: (o.yaw || 0) + 1, scale: k * 1.15, dy: 0.02 }); }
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
// 戻り値の parts は、柵の区間ごとの当たり判定の箱（木戸は空いたまま）
export function rails(c, pts, { step = 2.4, skip = [], tint = [0.72, 0.05, 68], h = 1, sid } = {}) {
  const P = along(pts, step, { smooth: false }), r = c.rng.fork('rail' + pts[0]), parts = [];
  P.forEach(([x, z], i) => { const y = c.h(x, z); c.place(ID + 'post', { pos: [x, y - 0.1, z], yaw: r() * TAU, scale: [1, h * r.range(0.94, 1.08), 1], tintA: tint, sid }); if (i + 1 < P.length && !skip.includes(i)) { const q = P[i + 1], y1 = c.h(q[0], q[1]); span(c, ID + 'rails', [x, y, z], [q[0], y1, q[1]], { tintA: tint, ht: h, sid }); parts.push({ shape: 'box', center: [(x + q[0]) / 2, (y + y1) / 2 + 0.55 * h, (z + q[1]) / 2], size: [0.18, 1.1 * h + Math.abs(y1 - y), Math.hypot(q[0] - x, q[1] - z)], yaw: Math.atan2(q[0] - x, q[1] - z) }); } });
  P.parts = parts; return P;
}
// 石積み：弧や折れ線に沿って 2m の壁を並べる。top(x,z) が天端の高さ
export function dryRun(c, pts, { top, h = 1, tint = [0.73, 0.024, 76], skip = () => false } = {}) {
  const r = c.rng.fork('dry' + pts[0]); const P = along(pts, 1.9, { smooth: pts.length > 2 });
  P.forEach(([x, z, a], i) => { if (skip(x, z, i)) return; const y = top(x, z, i); c.place(ID + 'drywall_' + (i % 2 ? 'a' : 'b'), { pos: [x, y - h, z], yaw: a + Math.PI / 2 + (r.chance(0.5) ? Math.PI : 0), scale: [1.02, h, r.range(0.92, 1.1)], tintA: [tint[0] + r.range(-0.03, 0.03), tint[1], tint[2] + r.range(-10, 10)] }); });
}
// 区間の箱を束ねた囲い：外形の箱と、壁だけの parts。中は歩ける
export function enclosure(c, id, label, parts, interact) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of parts) { const w = (Math.abs(Math.cos(p.yaw)) * p.size[0] + Math.abs(Math.sin(p.yaw)) * p.size[2]) / 2, d = (Math.abs(Math.sin(p.yaw)) * p.size[0] + Math.abs(Math.cos(p.yaw)) * p.size[2]) / 2, e = [w, p.size[1] / 2, d]; for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p.center[k] - e[k]); hi[k] = Math.max(hi[k], p.center[k] + e[k]); } }
  const ctr = lo.map((v, k) => (v + hi[k]) / 2), size = lo.map((v, k) => hi[k] - v); c.struct({ id: ID + id, type: 'prop', label, position: ctr, bounds: size, interact, collision: { shape: 'box', center: ctr, size, parts } });
}
