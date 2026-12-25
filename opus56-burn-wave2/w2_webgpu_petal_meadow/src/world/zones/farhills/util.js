// farhills 共通の道具：視線の計算、等高線たどり、地形に沿う帯、配置と意味マップの同時登録
import { V, Q, TAU, clamp, lerp, sstep, vnoise } from '../../../core/math.js';
import { polyDist } from '../../terrain.js';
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
// 両端は縦に切らず、木の葉のように細めて等高線へ溶かす。戻り値=下辺（.hi=上辺、同じ並び）
export const hash = (x, z, k = 0) => { const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return s - Math.floor(s); };
export function band(c, x, z, len, up, o = {}) { const mid = resample(level(c, x, z, len, 9), 5), n = mid.length - 1, e0 = 0.16 + 0.20 * hash(x, z, 1), e1 = 0.16 + 0.20 * hash(x, z, 2), W = mid.map((p, i) => { const t = i / n; return Math.pow(sstep(0, e0, t) * sstep(0, e1, 1 - t), 0.75); }), lo = mid.map((p, i) => offset(c, [p], up * 0.34 * (1 - W[i]))[0]), hi = mid.map((p, i) => offset(c, [p], up * (0.42 + 0.58 * W[i] + 0.07 * W[i] * vnoise(i * 0.42 + x, z, 5)))[0]), a = mid[0], b = mid[n], yaw = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let i = 0; i <= n; i++) for (const q of c._h || []) { const A = lo[i], B = hi[i], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz) || 1, t = clamp(((q[0] - A[0]) * dx + (q[1] - A[1]) * dz) / (l * l), 0, 1), e = Math.hypot(q[0] - A[0] - dx * t, q[1] - A[1] - dz * t), k = 10.5 / l; if (e > 10.5) continue; if (t < 0.5) { const w = Math.min(0.96, t + k); lo[i] = [A[0] + dx * w, A[1] + dz * w]; } else { const w = Math.max(0.04, t - k); hi[i] = [A[0] + dx * w, A[1] + dz * w]; } } // 家のまわりは空ける
  lo.hi = hi.slice(); const lim = (p) => [clamp(p[0], -992, 992), clamp(p[1], -992, 992)]; sow(c, [...lo.map(lim), ...hi.reverse().map(lim)], { width: 5, gap: 0.18, ...o, angle: yaw + (o.cross ? Math.PI / 2 : 0) + (o.turn || 0) }); return lo; }
// ---- 避けるもの：川（岸からの距離、負=川の中）・道（縁からの距離）・畑（正=内側の深さ）
export const river = (c, x, z) => Math.abs(z - c.riverZ(x)) - c.riverHalf(x);
const BB = new WeakMap(), bbox = (P, pad = 0) => { let e = BB.get(P); if (!e) { e = [1e9, 1e9, -1e9, -1e9]; for (const [x, z] of P) { e[0] = Math.min(e[0], x); e[1] = Math.min(e[1], z); e[2] = Math.max(e[2], x); e[3] = Math.max(e[3], z); } BB.set(P, e); } return e; }, inBox = (P, x, z, pad) => { const e = bbox(P); return x > e[0] - pad && z > e[1] - pad && x < e[2] + pad && z < e[3] + pad; };
export function roadD(c, x, z) { let m = 60; for (const { pts: P, width } of c.world.roads) { if (!inBox(P, x, z, 12)) continue; for (let k = 0; k < P.length - 1; k++) { const a = P[k], dx = P[k + 1][0] - a[0], dz = P[k + 1][1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) - width / 2); } } return m; }
export function fieldD(c, x, z) { let m = -60; for (const { poly } of [...c.world.parcels, ...(c._extra || [])]) if (inBox(poly, x, z, 14)) m = Math.max(m, polyDist(poly, x, z)); return m; }
// 畑を道で割る：道と交わる所で多角形を二つに切り、道の両側に幅 m の草の縁を残す
const sArea = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
function cutByRoad(P, R, m, depth = 0) {
  const X = []; for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < P.length; i++) { const a = R[k], b = R[k + 1], p = P[i], q = P[(i + 1) % P.length], rx = b[0] - a[0], rz = b[1] - a[1], sx = q[0] - p[0], sz = q[1] - p[1], D = rx * sz - rz * sx; if (Math.abs(D) < 1e-9) continue; const t = ((p[0] - a[0]) * sz - (p[1] - a[1]) * sx) / D, u = ((p[0] - a[0]) * rz - (p[1] - a[1]) * rx) / D; if (t >= 0 && t < 1 && u >= 0 && u < 1) X.push({ s: k + t, k, i, u, p: [a[0] + rx * t, a[1] + rz * t] }); } X.sort((a, b) => a.s - b.s);
  for (let e = 0; e < X.length - 1; e++) { const a = X[e], b = X[e + 1], mid = R[Math.floor((a.s + b.s) / 2) + 1], path = [a.p, ...R.slice(a.k + 1, b.k + 1), b.p], c0 = path.length > 2 ? path[path.length >> 1] : [(a.p[0] + b.p[0]) / 2, (a.p[1] + b.p[1]) / 2]; if (!mid || polyDist(P, ...c0) < 0.3) continue;
    const arc = (f, g) => { const O = []; if (f.i === g.i && g.u > f.u) return O; let i = f.i; do { i = (i + 1) % P.length; O.push(P[i]); } while (i !== g.i); return O; }, ring = (W, B) => { const s = Math.sign(sArea([...W, ...B])) || 1; return [...W.map((p, j) => { const u = W[Math.max(0, j - 1)], v = W[Math.min(W.length - 1, j + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [p[0] - (s * m * (v[1] - u[1])) / l, p[1] + (s * m * (v[0] - u[0])) / l]; }), ...B]; };
    const O = [ring(path, arc(b, a)), ring([...path].reverse(), arc(a, b))]; return depth > 5 ? O : O.flatMap((q) => cutByRoad(q, R, m, depth + 1)); }
  return [P];
}
// 畑を1枚登録。道が通るなら割り、大きい側をここで、小さい側は最後に枠が余れば別の向きの畝で足す（flushFields）
export function sow(c, poly, o) { let L = [poly]; for (const { pts, width } of c.world.roads) { const e = bbox(pts), f = bbox(poly); if (e[0] > f[2] || e[2] < f[0] || e[1] > f[3] || e[3] < f[1]) continue; L = L.flatMap((P) => cutByRoad(P, pts, width / 2 + 1.7)); } L = L.map((P) => [Math.abs(sArea(P)), P]).sort((a, b) => b[0] - a[0]); c.parcel(L[0][1], o); for (const [a, P] of L.slice(1)) if (a > 420) c._extra.push({ area: a, poly: P, o: { ...o, angle: o.angle + 0.75 } }); }
export const FIELD_CAP = 40;
export function flushFields(c) { const E = c._extra.sort((a, b) => b.area - a.area); c._extra = []; let n = c.world.parcels.filter((p) => p.zone === c.zone).length; for (const e of E) if (n < FIELD_CAP) { c.parcel(e.poly, e.o); n++; } }
// westvale が置く鳩の塔と一本樫。半径7m は空けておく（垣は半分の長さを足して見る）
export const KEEP = [[-752, 56], [-505, 196]], kept = (x, z, pad = 0) => KEEP.some((k) => Math.hypot(k[0] - x, k[1] - z) < 7 + pad);
// 低木を、株の広がりぶん道の縁から離す。近くに空きが無ければ偽を返す
function offRoad(c, i) { const [x, , z] = i.pos, need = 0.2 + (/_c$/.test(c.kit.list[i.prefab].name) ? 1.5 : 1.12) * Math.max(i.scale[0], i.scale[2]), ok = (u, v) => roadD(c, u, v) >= need; if (ok(x, z)) return true; for (let q = 0.5; q <= 4; q += 0.5) for (let k = 0; k < 12; k++) { const a = k * 0.5236, u = x + Math.cos(a) * q, v = z + Math.sin(a) * q; if (!ok(u, v) || fieldD(c, u, v) > 0.5 || river(c, u, v) < 2.5 || near2(u, v, c._h, 4.5)) continue; let gp = 0; for (let e = 0; e < 14; e++) { const g = Q.rot(i.quat, [Math.cos(e * 0.449) * 1.8 * i.scale[0], 0, Math.sin(e * 0.449) * 1.2 * i.scale[2]]); gp = Math.max(gp, c.h(u, v) + g[1] - c.h(u + g[0], v + g[2])); } if (gp > 0.4) continue; i.pos = [u, c.h(u, v) - 0.05 - gp * 1.2, v]; return true; } return false; }
// 木の幹を、家の壁から 4m・大きな建物の壁から 3m 以上離す。近くへ寄せて置けなければ植えない
function offHouse(c, i, B, T) {
  const gap = (u, v) => { let m = 1e9; for (const s of B) { if (Math.hypot(s.position[0] - u, s.position[2] - v) > 60) continue; for (const q of s.collision.parts || [{ center: s.position, size: s.bounds, yaw: s.yaw }]) { const e = Q.rot(Q.yaw(-(q.yaw || 0)), [u - q.center[0], 0, v - q.center[2]]); m = Math.min(m, Math.hypot(Math.max(0, Math.abs(e[0]) - q.size[0] / 2), Math.max(0, Math.abs(e[2]) - q.size[2] / 2)) - (s.type === 'house' ? 4 : 3)); } } return m; }, [x, y, z] = i.pos;
  if (gap(x, z) >= 0) return true; for (let q = 1.5; q <= 34; q += 1.5) for (let k = 0; k < 16; k++) { const a = k * 0.3927 + q, u = x + Math.cos(a) * q, v = z + Math.sin(a) * q; if (gap(u, v) < 0 || roadD(c, u, v) < 1.8 || fieldD(c, u, v) > -1.6 || river(c, u, v) < 3 || kept(u, v, 4) || T.some((o) => o !== i && Math.hypot(o.pos[0] - u, o.pos[2] - v) < 3.4)) continue; i.pos = [u, y + c.h(u, v) - c.h(x, z), v]; return true; } return false;
}
// 仕上げ：畑に入り込んだ木は縁の外へ寄せ、垣と低木は除く
export function tidy(c) {
  const W = c.world.instances, K = c.kit.list, T = [], B = c.world.sem.filter((s) => /^(house|building|tower)$/.test(s.type)), isT = (n) => /^farhills_(round|spread|fruit|spire_tree)$/.test(n); for (const i of W) if (i.zone === c.zone && isT(K[i.prefab].name)) T.push(i); let n = 0;
  for (const i of W) { let keep = true; if (i.zone === c.zone && !i.sid) { const nm = K[i.prefab].name, [x, , z] = i.pos; if (/hedge$|mound/.test(nm)) keep = fieldD(c, x, z) < (/hedge/.test(nm) ? 0.6 : 0.9) && river(c, x, z) > 2.5 && !kept(x, z, /hedge/.test(nm) ? 5 : 2.5) && (/hedge/.test(nm) || offRoad(c, i)); else if (isT(nm) && kept(x, z, 4)) keep = false; else if (isT(nm) && fieldD(c, x, z) > -0.8) { keep = false; let best = null; for (const { poly: P } of c.world.parcels) { if (!inBox(P, x, z, 1) || polyDist(P, x, z) < -0.8) continue; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (l * l), 0, 1); for (const s of [-1, 1]) for (const e of [2.2, 3.6, 5.2]) { const u = a[0] + dx * t - (s * e * dz) / l, v = a[1] + dz * t + (s * e * dx) / l, d = Math.hypot(u - x, v - z); if ((!best || d < best[2]) && d < 34 && fieldD(c, u, v) < -1.6 && roadD(c, u, v) > 1.8 && river(c, u, v) > 3 && !kept(u, v, 4) && !near2(u, v, c._h, 6) && !T.some((q) => q !== i && Math.hypot(q.pos[0] - u, q.pos[2] - v) < 3.4)) best = [u, v, d]; } } } if (best) { keep = true; i.pos = [best[0], c.h(best[0], best[1]) - 0.15, best[1]]; } } } if (keep && i.zone === c.zone && !i.sid && isT(K[i.prefab].name)) keep = offHouse(c, i, B, T); if (keep) W[n++] = i; }
  W.length = n;
}
// ---- 置く：部品＋意味マップを1件で登録。at=反応点、boxes=当たり判定の箱 [x,y,z,幅,高さ,奥行]（どちらも部品の座標）。寸法は部品の箱から求める
export function obj(c, name, id, type, label, x, z, o = {}) {
  const p = c.kit.get(name), s = o.scale == null ? [1, 1, 1] : Array.isArray(o.scale) ? o.scale : [o.scale, o.scale, o.scale], yaw = o.yaw || 0, y = o.y != null ? o.y : c.h(x, z) + (o.dy || 0), sid = id.startsWith(ID) ? id : ID + id;
  c.place(name, { ...o, pos: [x, y, z], yaw, scale: s, sid }); const W = (q) => V.add([x, y, z], Q.rot(o.quat || Q.yaw(yaw), [q[0] * s[0], q[1] * s[1], q[2] * s[2]])), hit = o.boxes || c.kit.hit?.[name], parts = hit ? hit.map((b) => ({ shape: 'box', center: W(b), size: [b[3] * s[0], b[4] * s[1], b[5] * s[2]], yaw })) : o.parts; const sz = [0, 1, 2].map((k) => Math.max(0.1, (p.hi[k] - p.lo[k]) * s[k])), m = [0, 1, 2].map((k) => ((p.hi[k] + p.lo[k]) / 2) * s[k]), ctr = V.add([x, y, z], Q.rot(o.quat || Q.yaw(yaw), m));
  c.struct({ id: sid, type, label, position: ctr, bounds: sz, yaw, movable: o.movable || null, interact: o.interact ? { point: o.at ? W(o.at) : ctr, name: o.interact } : null, collision: o.round ? { shape: 'cylinder', center: ctr, size: sz } : parts ? { shape: 'box', center: ctr, size: sz, yaw, parts } : undefined }); return { sid, x, y, z, yaw };
}
// 地面に置く小物（所属なし）。傾きを地面に合わせる
export function put(c, name, x, z, o = {}) { const { dy = /cart/.test(name) ? -0.06 : 0, lean = /cart/.test(name) ? 1 : 0.8, yaw = 0, ...r } = o; if (river(c, x, z) < 1.5) return; if (name === ID + 'mound') { const h = (k) => hash(x, z, k), s = Math.max(0.7, r.scale || 1), v = h(1), kd = v < 0.30 ? 0 : v < 0.50 ? 1 : v < 0.76 ? 2 : 3; const sc = [s * lerp(0.82, 1.30, h(2)), Math.max([0.98, 0.58, 1.05, 0.95][kd], s * lerp(0.72, 1.30, h(3))), s * lerp(0.82, 1.25, h(4))] /* 高さは草（約0.6m）より上へ出す */, q = Q.mul(tilt(c, x, z, yaw, 1), Q.axis([1, 0, 0], (h(5) - 0.5) * 0.16)), y0 = c.h(x, z); let gp = 0; for (let k = 0; k < 14; k++) { const a = k * 0.449, e = Q.rot(q, [Math.cos(a) * 1.8 * sc[0], 0.05, Math.sin(a) * 1.2 * sc[2]]); gp = Math.max(gp, y0 + e[1] - c.h(x + e[0], z + e[2])); } if (gp > 0.45 * s) return; c.place(ID + ['mound', 'mound_b', 'mound_c', 'mound_d'][kd], { ...r, scale: sc, pos: [x, y0 + dy - 0.05 * s - gp * 1.2, z], quat: q }); return; } c.place(name, { ...r, pos: [x, c.h(x, z) + dy, z], quat: tilt(c, x, z, yaw, lean) }); }
// ぶらんこの軸：yaw=atan2(a,b) で置いた部品の z 軸＝2本の綱を結ぶ向き（世界座標）
export const swingAxis = (a, b) => [a, 0, b].map((v) => Math.round((v / Math.hypot(a, b)) * 1000) / 1000);
// 地形に沿う一続きの帯（塀・水路・段の石積み）。P=[[x,z],..]、draw(m, 点列(局所), d, 刻み)
export function ribbon(c, name, P, steps, draw, { sid, type = 'prop', label, near = 70, mid = 260, tintA, tintB, noShadow, parts } = {}) {
  const k = P[P.length >> 1], o = [k[0], c.h(...k), k[1]], n = ID + name, R = Math.max(...P.map((p) => Math.hypot(p[0] - o[0], p[1] - o[2]))) + 2;
  c.kit.define(n, (m, d) => { const S = resample(P, steps[d]); const l = P[P.length - 1], e = S[S.length - 1]; if (Math.hypot(l[0] - e[0], l[1] - e[1]) > steps[d] * 0.3 || S.length < 2) S.push(l); draw(m, S.map(([x, z]) => [x - o[0], c.h(x, z) - o[1], z - o[2]]), d); }, { px: [(R / near) * 668, (R / mid) * 668], tintA, tintB });
  if (sid) obj(c, n, sid, type, label, o[0], o[2], { tintA, tintB, noShadow, parts }); else c.place(n, { pos: o, tintA, tintB, noShadow }); return n;
}
// 沿わせて並べる：点列 P に step ごと fn(x, z, yaw, i)
export function along(P, step, fn) { const S = resample(P, step); S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)]; fn(p[0], p[1], yawTo(a, b), i, S.length); }); }
// (x,z) の真上から下ろした線が、sid の頭が pre の個体に最初に当たる高さ（無ければ null）
export function topOf(c, x, z, pre) {
  let best = null; for (const i of c.world.instances) { if (!i.sid || !i.sid.startsWith(pre)) continue; const p = c.kit.list[i.prefab]; if (Math.hypot(i.pos[0] - x, i.pos[2] - z) > p.radius * Math.max(...i.scale) || /_ivy|_vine/.test(p.name)) continue; const iq = [-i.quat[0], -i.quat[1], -i.quat[2], i.quat[3]], l = Q.rot(iq, [x - i.pos[0], 0, z - i.pos[2]]), lx = l[0] / i.scale[0], lz = l[2] / i.scale[2], { P, I } = p.lods[0];
    for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, e = I[k + 2] * 3, x1 = P[b] - P[a], z1 = P[b + 2] - P[a + 2], x2 = P[e] - P[a], z2 = P[e + 2] - P[a + 2], D = x1 * z2 - x2 * z1; if (Math.abs(D) < 1e-7) continue; const u = ((lx - P[a]) * z2 - x2 * (lz - P[a + 2])) / D, v = (x1 * (lz - P[a + 2]) - (lx - P[a]) * z1) / D; if (u < 0 || v < 0 || u + v > 1) continue; const y = i.pos[1] + (P[a + 1] + u * (P[b + 1] - P[a + 1]) + v * (P[e + 1] - P[a + 1])) * i.scale[1]; if (best == null || y > best) best = y; } }
  return best;
}
export const near2 = (x, z, L, r) => L.some((q) => Math.hypot(q[0] - x, q[1] - z) < r + (q[2] || 0));
