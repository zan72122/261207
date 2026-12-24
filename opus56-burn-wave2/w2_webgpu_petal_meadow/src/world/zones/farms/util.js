// 農園の工作道具：角材・多角柱・瓦葺き・板張り・綱。すべて実体の厚みを持つ
import { V, Q, RNG, TAU, clamp, lerp } from '../../../core/math.js';
// 2点を結ぶ角材（w=横, h=縦）
export const bar = (m, a, b, w, h = w, up) => { const L = V.dist(a, b); return m.in(...V.lerp(a, b, 0.5), { quat: Q.look(V.sub(b, a), up) }, () => m.box(w, h, L, { y: -h / 2 })); };
export const rope = (m, a, b, sag = 0, r = 0.018, n = 6, seg = 4) => m.tube(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = V.lerp(a, b, t); p[1] -= sag * 4 * t * (1 - t); return p; }), r, seg, { cap: false });
// 角のある n 角柱（prof=[[外接半径,高さ],...] 下から上）。phase=22.5° で +z に面が向く（n=8）
export function prism(m, prof, n = 8, { phase = Math.PI / n, cap = true } = {}) { const P = (k, [r, y]) => { const a = phase + (k / n) * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; }; for (let i = 0; i < n; i++) for (let j = 0; j < prof.length - 1; j++) m.face([P(i + 1, prof[j]), P(i, prof[j]), P(i, prof[j + 1]), P(i + 1, prof[j + 1])]); if (cap) m.face(Array.from({ length: n }, (_, i) => P(n - i, prof[prof.length - 1]))); return m; }
// 板を下から重ね張りした壁（多角柱）。段ごとに下端がせり出す
export function clapboard(m, r0, r1, y0, y1, rows, n = 8, out = 0.07) { const pr = []; for (let k = 0; k < rows; k++) { const a = k / rows, b = (k + 1) / rows; pr.push([lerp(r0, r1, a) + out, lerp(y0, y1, a)], [lerp(r0, r1, b) + 0.005, lerp(y0, y1, b)]); } return prism(m, pr, n, { cap: false }); }
// 瓦・柿板の屋根面：A,B=軒の左右、C,D=棟の右左（外から見て反時計回り）。一枚ずつ段差を付ける
export function tiles(m, A, B, C, D, rows, cols, th = 0.07, seed = 1) {
  const n = V.norm(V.cross(V.sub(B, A), V.sub(D, A))), r = RNG(seed), at = (s, t, k) => V.mad(V.lerp(V.lerp(A, B, s), V.lerp(D, C, s), t), n, k); if (rows <= 1) return m.face([at(0, 0, th), at(1, 0, th), at(1, 1, th), at(0, 1, th)]);
  m.face([at(0, 0, 0.005), at(1, 0, 0.005), at(1, 1, 0.005), at(0, 1, 0.005)]);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols + (j % 2); i++) { const off = (j % 2) * 0.5, s0 = clamp((i - off) / cols, 0, 1), s1 = clamp((i + 1 - off) / cols, 0, 1) - 0.06 / cols; if (s1 <= s0) continue; const t0 = j / rows, t1 = Math.min(1, (j + 1.12) / rows), k = th * (0.75 + r() * 0.5), q = th * 0.22, a = at(s0, t0, k), b = at(s1, t0, k); m.face([a, b, at(s1, t1, q), at(s0, t1, q)]); m.face([at(s0, t0, 0), at(s1, t0, 0), b, a]); } return m;
}
// 縦板張りの面。A,B=下端の左右、C,D=上端の右左。色を板ごとに少し揺らす
export function planks(m, A, B, C, D, n, { th = 0.035, col, seed = 2, dl = 0.05 } = {}) { const nn = V.norm(V.cross(V.sub(B, A), V.sub(D, A))), r = RNG(seed), at = (s, t, k) => V.mad(V.lerp(V.lerp(A, B, s), V.lerp(D, C, s), t), nn, k); for (let i = 0; i < n; i++) { const s0 = i / n, s1 = (i + 0.95) / n, k = n > 1 ? th * (0.6 + r() * 0.8) : th; if (col) m.set({ color: [col[0] + (r() - 0.5) * 2 * dl, col[1], col[2] + (r() - 0.5) * 8] }); const a = at(s0, 0, k), b = at(s1, 0, k), c = at(s1, 1, k), d = at(s0, 1, k); m.face([a, b, c, d]); if (n > 1) { m.face([at(s0, 0, 0), a, d, at(s0, 1, 0)]); m.face([b, at(s1, 0, 0), at(s1, 1, 0), c]); } } return m; }
// 切妻屋根一式（棟は x 方向、原点=桁の高さ）。瓦2面・棟木・破風
export function gableRoof(m, w, d, h, { over = 0.4, t = 2, rows = 9, cols = 14, th = 0.08, tile = { mat: 'tile', color: [0.98, 0.01, 40], tint: 1 }, trim = [0.93, 0.02, 80], wall = null } = {}) {
  const W = w / 2 + over, k = h / (d / 2), D = d / 2 + over, y = -over * k, R = [rows, Math.ceil(rows / 2), 1][2 - t], CC = [cols, Math.ceil(cols / 3), 1][2 - t]; m.set(tile); for (const s of [1, -1]) tiles(m, [-W * s, y, D * s], [W * s, y, D * s], [W * s, h, 0], [-W * s, h, 0], R, CC, th, 5 + s);
  m.set({ ...tile, color: [0.90, 0.015, 40] }); m.tube([[-W - 0.03, h + 0.06, 0], [W + 0.03, h + 0.06, 0]], 0.11, [6, 4, 3][2 - t]); if (t) { m.set({ mat: 'wood', color: trim, tint: 0 }); for (const s of [1, -1]) for (const z of [1, -1]) bar(m, [s * W, h, 0], [s * W, y, z * D], 0.06, 0.2); for (const z of [1, -1]) bar(m, [-W, y - 0.02, z * (D - 0.02)], [W, y - 0.02, z * (D - 0.02)], 0.07, 0.1); }
  if (wall) { m.set(wall); for (const s of [1, -1]) m.face(s > 0 ? [[w / 2, 0, d / 2], [w / 2, 0, -d / 2], [w / 2, h, 0]] : [[-w / 2, 0, -d / 2], [-w / 2, 0, d / 2], [-w / 2, h, 0]]); } m.set({ tint: 0 }); return m;
}
export const pick3 = (d, far, mid, near) => [far, mid, near][d];
