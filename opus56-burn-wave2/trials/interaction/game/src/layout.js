// 丘の設計図：高さ・花畑・小道・大樹・小物の置き場。焼き出し（tools/）とゲーム本体の両方がこの1つを読む
import { clamp, lerp, sstep, vnoise, spline, TAU } from './base/math.js';
export const D2R = Math.PI / 180;
export const PLAY_R = 60; // 姫が歩ける半径
// 頂から裾への断面。花畑の棚（14〜24m と 30〜45m）はゆるく、間の土手は少し急
const PROF = [[0, 52.2], [4, 52.1], [8, 51.5], [12, 50.0], [15, 48.6], [24, 45.4], [28, 43.0], [31, 41.0], [46, 35.2], [50, 33.0], [56, 29.6], [66, 25.2], [80, 21.0], [100, 17.6], [140, 13.5]];
export function profile(r) { // 単調な三次補間
  const P = PROF; if (r >= P[P.length - 1][0]) return P[P.length - 1][1]; let i = 0; while (r > P[i + 1][0]) i++;
  const m = (k) => { if (k <= 0) return 0; const a = (P[k][1] - P[k - 1][1]) / (P[k][0] - P[k - 1][0]); if (k >= P.length - 1) return a; const b = (P[k + 1][1] - P[k][1]) / (P[k + 1][0] - P[k][0]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = P[i + 1][0] - P[i][0], t = (r - P[i][0]) / h, a = m(i) * h, b = m(i + 1) * h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * a + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * b;
}
export function hillH(x, z, orig) { // orig：元の世界の地形の高さ（裾で溶け合わせる）
  const r = Math.hypot(x, z), a = Math.atan2(z, x), c = Math.cos(a), s = Math.sin(a);
  const wob = 1 + 0.085 * sstep(8, 40, r) * vnoise(c * 1.4 + 3.1, s * 1.4 - 2.2, 7), k = sstep(10, 30, r) * (1 - sstep(60, 90, r));
  let h = profile(r * wob) + k * (0.9 * vnoise(x / 19 + 4.2, z / 19, 11) + 0.30 * vnoise(x / 7.5, z / 7.5 + 9, 12)) + 0.10 * sstep(4, 12, r) * vnoise(x / 3.1, z / 3.1, 13);
  return lerp(h, orig, sstep(66, 104, r));
}
// ---- 花畑：外の棚に5つ、内の棚に3つ。種は1つの畑に1種（1周ごとに隣へずれる）
export const FIELDS = [
  { ang: 74, r: 37.5, a: 9.6, b: 5.6 }, { ang: 142, r: 37.0, a: 10.2, b: 5.4 }, { ang: 212, r: 37.5, a: 9.4, b: 5.6 }, { ang: 285, r: 37.0, a: 10.0, b: 5.5 }, { ang: 5, r: 37.5, a: 9.8, b: 5.5 },
  { ang: 112, r: 19.6, a: 6.8, b: 3.9 }, { ang: 235, r: 19.4, a: 6.6, b: 3.9 }, { ang: 345, r: 19.6, a: 6.7, b: 3.9 },
].map((f, i) => { const t = f.ang * D2R; return { ...f, i, x: Math.cos(t) * f.r, z: Math.sin(t) * f.r }; });
export const LINKS = [[1, 4, 5], [0, 2, 5], [1, 3, 6], [2, 4, 6, 7], [3, 0, 7], [0, 1, 6, 7], [2, 3, 5, 7], [4, 3, 5, 6]];
// 畑の中か：縁の内側が正。等高線に沿った楕円＋ゆらぎ
export function fieldDist(f, x, z) { const r = Math.hypot(x, z), a = Math.atan2(z, x); let d = a - f.ang * D2R; d = Math.atan2(Math.sin(d), Math.cos(d)); const u = d * f.r, v = r - f.r, q = Math.hypot(u / f.a, v / f.b), th = Math.atan2(v / f.b, u / f.a), w = 1 + 0.07 * vnoise(Math.cos(th) * 1.8 + f.i * 5.1, Math.sin(th) * 1.8, 31); return (w - q) * f.b; }
// ---- 小道：南の裾から、畑の間を縫って、大樹まで
const pol = (a, r) => [Math.cos(a * D2R) * r, Math.sin(a * D2R) * r];
export const PATHS = [
  spline([pol(116, 78), pol(112, 66), pol(108, 54), pol(108, 47), pol(108, 38), pol(100, 30), pol(84, 27.6), pol(66, 26), pol(52, 21), pol(50, 14), pol(62, 8.6)], 10),
  spline([pol(100, 30), pol(118, 28.4), pol(140, 27.4), pol(160, 27.6), pol(177, 30), pol(177, 38), pol(178, 46), pol(184, 56), pol(188, 74)], 10),
  spline([pol(66, 26), pol(50, 27.6), pol(38, 30), pol(38, 38), pol(38, 47), pol(34, 57), pol(30, 76)], 10),
  spline([pol(50, 27.6), pol(26, 27.2), pol(0, 27.8), pol(-22, 28.2), pol(-37, 30), pol(-38, 40), pol(-40, 52), pol(-42, 76)], 10),
  spline([pol(160, 27.6), pol(190, 27.8), pol(218, 28), pol(246, 28.4), pol(249, 38), pol(250, 48), pol(252, 74)], 10),
];
const seg = (P, x, z) => { let m = 1e9; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < m) m = d; } return m; };
export const PATH_W = 0.85; // 半幅
export function pathDist(x, z) { let m = 1e9; for (const P of PATHS) m = Math.min(m, seg(P, x, z)); return m - PATH_W; }
// ---- 大樹と、当たり判定のある物
export const TREE = { x: 0, z: 0, r: 2.1 };
// ---- 暮らしの場所：小道の無人の屋台と、大樹の日なた側の敷物。どちらも足もとをゆるい平場に整える
const face = (a, k) => { const t = [-Math.sin(a * D2R), Math.cos(a * D2R)], o = [Math.cos(a * D2R), Math.sin(a * D2R)]; return Math.atan2(t[0] * k + o[0] * (1 - k), t[1] * k + o[1] * (1 - k)); };
export const STALL = { x: pol(245.4, 41)[0], z: pol(245.4, 41)[1], yaw: face(245.4, 0.58) };
export const MAT_ = { x: pol(-12, 6.0)[0], z: pol(-12, 6.0)[1], yaw: face(-12, 0), hx: 1.02, hz: 0.86 };
export const LEVEL = [{ x: STALL.x + Math.sin(STALL.yaw) * 0.55, z: STALL.z + Math.cos(STALL.yaw) * 0.55, r0: 1.75, r1: 4.3 }, { x: MAT_.x, z: MAT_.z, r0: 1.5, r1: 3.0 }];
// 草を生やさない所（敷物と屋台の下）。縁の内側が正
export function bareDist(x, z) { let m = -9; for (const [P, hx, hz] of [[STALL, 0.80, 0.42], [MAT_, MAT_.hx - 0.10, MAT_.hz - 0.10]]) { const c = Math.cos(P.yaw), s = Math.sin(P.yaw), dx = x - P.x, dz = z - P.z, u = Math.abs(c * dx - s * dz), v = Math.abs(s * dx + c * dz); m = Math.max(m, Math.min(hx - u, hz - v)); } return m; }
export const smoothMin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); };
export { TAU };
// 暮らしの物の数（設計。意味マップと突き合わせる）：品物・敷物の上の道具・花瓶・始めに挿してある花
export const GOODS = { bread: 4, apple: 5, tart: 3, milk: 3, table: 1, pot: 1, cup: 1, plate: 2, vase: 1, cut: 2, stall: 1, mat: 1 };
