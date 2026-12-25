// 監査1の直し：水と物の接し方（波紋の輪・船底の影）、軒裏の板と垂木、中庭の敷石と草株
import { V, Q, RNG, TAU, clamp, lerp, vnoise } from '../../../core/math.js';
import { by, bar, put, lean, walk } from './util.js';
// ---- 小舟の形（局所 y=0.05 が水面。喫水は中央0.20m、端0.15m） ----
export const HULL = { L: 1.95, water: 0.05, floor: 0.10 };
const wid = (t) => 0.66 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t * 0.98 + 0.05), 2.6)), 0.62);
export const sheer = (t) => 0.38 + 0.22 * t * t;
const deep = (t) => 0.15 - 0.05 * t * t;
// 舷の横断面：a=-90°..90°（0 が船底）。o は内側への板厚
export const hullAt = (t, a, o = 0) => { const s = sheer(t), W = Math.max(0.02, wid(t) - o); return [Math.sin(a) * W, s - (s + deep(t)) * Math.pow(Math.max(0, Math.cos(a)), 0.75) + o * Math.cos(a), t * HULL.L]; };
// 高さ yy での半幅
export const halfAt = (t, yy, o = 0) => { let lo = 0, hi = Math.PI / 2; for (let i = 0; i < 22; i++) { const q = (lo + hi) / 2; if (hullAt(t, q, o)[1] < yy) lo = q; else hi = q; } return hullAt(t, hi, o)[0]; };
export function hullShape(m, d) {
  const nu = by(d, 6, 12, 26), nv = by(d, 4, 8, 14), L = HULL.L, ang = (v) => (v - 0.5) * Math.PI;
  // 水に濡れた線（水面の上 6〜8cm）で船殻を上下に分け、下は暗い濡れ色にする
  const wetA = (t) => { const yy = HULL.water + 0.07 + 0.012 * Math.sin(t * 9); let lo = 0, hi = Math.PI / 2; for (let i = 0; i < 20; i++) { const q = (lo + hi) / 2; if (hullAt(t, q)[1] < yy) lo = q; else hi = q; } return hi; };
  m.set({ mat: 'wood', color: [0.92, 0.02, 80], tint: 2 }); for (const s of [-1, 1]) m.grid(nu, by(d, 3, 3, 5), (u, v) => { const t = u * 2 - 1; return hullAt(t, s > 0 ? lerp(wetA(t), Math.PI / 2, v) : lerp(-Math.PI / 2, -wetA(t), v)); }, { flip: true });
  m.set({ color: [0.38, 0.05, 130], tint: 0 }); m.grid(nu, by(d, 4, 5, 9), (u, v) => { const t = u * 2 - 1; return hullAt(t, lerp(-wetA(t), wetA(t), v)); }, { flip: true });
  const ns = by(d, 4, 8, 14), S = Array.from({ length: ns + 1 }, (_, i) => hullAt(-1, ang(i / ns))); m.set({ color: [0.84, 0.03, 76], tint: 2 }); m.poly3(S, [0, 0, -1]); m.poly3(S.map(([x, y, z]) => [x * 0.96, y, z + 0.05]), [0, 0, 1]);
  if (d) { m.set({ color: [0.80, 0.03, 76] }); m.tube([[0, -0.06, L * 0.985], [0, 0.25, L * 1.0], [0, sheer(1) + 0.09, L * 1.02]], 0.035, by(d, 3, 4, 7)); }
  m.set({ mat: 'wood', color: [0.38, 0.05, 130], tint: 0 }); { const w0 = HULL.water + 0.07, x = halfAt(-1, w0); m.poly3([[-halfAt(-1, -0.08), -0.08], [halfAt(-1, -0.08), -0.08], [x, w0], [-x, w0]].map(([x, y]) => [x, y, -L - 0.006]), [0, 0, -1]); }
  { const y = sheer(-1) + 0.005, x = wid(-1); m.set({ mat: 'wood', color: [0.93, 0.02, 80], tint: 1 }); bar(m, [-x, y, -L + 0.02], [x, y, -L + 0.02], 0.10, 0.045); } // 艫板の笠木
  // 内張りと床板
  m.set({ mat: 'wood', color: [0.74, 0.055, 72], tint: 0 }); m.grid(nu, nv, (u, v) => hullAt(u * 2 - 1, ang(v), 0.035));
  m.set({ mat: 'wood', color: [0.93, 0.02, 80], tint: 1 }); for (const s of [-1, 1]) m.tube(Array.from({ length: nu + 1 }, (_, i) => { const t = (i / nu) * 2 - 1; return [s * (wid(t) + 0.005), sheer(t) + 0.01, t * L]; }), 0.032, by(d, 3, 4, 7));
  m.set({ color: [0.66, 0.055, 66], tint: 0 }); { const n = by(d, 6, 10, 20), P = []; for (let i = 0; i <= n; i++) { const t = lerp(-0.99, 0.985, i / n); P.push([halfAt(t, HULL.floor + 0.004, 0.035) + 0.01, t * L]); } m.poly3([...P, ...P.slice().reverse().map(([x, z]) => [-x, z])].map(([x, z]) => [x, HULL.floor, z]), [0, 1, 0]); }
  if (d === 2) { m.set({ color: [0.50, 0.05, 60] }); for (const x of [-0.24, -0.08, 0.08, 0.24]) { const e = Math.abs(x) > 0.2 ? 0.72 : 0.88; m.in(x, HULL.floor + 0.001, 0, {}, () => m.box(0.012, 0.004, L * 2 * e)); } }
}
// 水際の輪郭（外向きに k だけ離した閉曲線）
function rim(k, n) { const P = []; for (let i = 0; i <= n; i++) { const t = lerp(-1, 1, i / n); P.push([halfAt(t, HULL.water), t * HULL.L]); } const C = [...P, ...P.slice(0, -1).reverse().map(([x, z]) => [-x, z])]; return C.map((p, i) => { const a = C[(i + C.length - 1) % C.length], b = C[(i + 1) % C.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [p[0] + (dz / l) * k, p[1] - (dx / l) * k]; }); }
const soft = (C, k) => { for (; k > 0; k--) C = C.flatMap((p, i) => { const q = C[(i + 1) % C.length]; return [[lerp(p[0], q[0], 0.25), lerp(p[1], q[1], 0.25)], [lerp(p[0], q[0], 0.75), lerp(p[1], q[1], 0.75)]]; }); return C; };
const disk = (r, n, tail) => Array.from({ length: n }, (_, i) => { const a = (-i / n) * TAU, x = Math.cos(a) * r; return [x < 0 ? x * tail : x, Math.sin(a) * r]; });
// 閉曲線に沿う低い波の輪：幅 w・高さ h。amp(i/n) で太さを変え、0 の所は切れる
function ringOn(m, C, w, h, amp, y = 0.012) { const n = C.length, N = C.map((p, i) => { const a = C[(i + n - 1) % n], b = C[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dz / l, -dx / l]; }); const at = (i, s, q) => { const j = i % n, k = amp(j / n); return [C[j][0] + N[j][0] * s * w * k, y + q * h * k, C[j][1] + N[j][1] * s * w * k]; }; for (let i = 0; i < n; i++) { if (amp((i % n) / n) < 0.05 && amp(((i + 1) % n) / n) < 0.05) continue; const A = [at(i, -1, 0), at(i, 0, 1), at(i, 1, 0)], B = [at(i + 1, -1, 0), at(i + 1, 0, 1), at(i + 1, 1, 0)]; for (const k of [0, 1]) m.face([A[k], B[k], B[k + 1], A[k + 1]]); } }
// 物に接する暗い水：輪郭 A から B までの帯
function band(m, A, B, y0, y1) { for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; m.face([[A[i][0], y0, A[i][1]], [A[j][0], y0, A[j][1]], [B[j][0], y1, B[j][1]], [B[i][0], y1, B[i][1]]]); } }
const DARK = [0.30, 0.055, 222], TROUGH = [0.40, 0.066, 220], CREST = [0.80, 0.040, 208];
export function defineDetails(kit) {
  // 舟のまわりの水（原点＝水面、舟と同じ向き）
  kit.define('brook_boatwater', (m, d) => { const n = by(d, 6, 14, 26); m.set({ mat: 'glaze', color: DARK }); band(m, rim(-0.05, n), rim(0.09, n), 0.014, 0.010); m.set({ color: TROUGH }); ringOn(m, soft(rim(0.17, n), d), 0.035, 0.012, (u) => 0.55 + 0.45 * Math.sin(u * TAU * 2 + 1)); if (d) { m.set({ color: CREST }); ringOn(m, soft(rim(0.12, n), d), 0.012, 0.016, (u) => Math.max(0, 0.45 + 0.6 * Math.sin(u * TAU * 3 + 2))); m.set({ color: TROUGH }); ringOn(m, soft(rim(0.34, n), d), 0.030, 0.010, (u) => Math.max(0, 0.25 + 0.75 * Math.sin(u * TAU * 2 + 3.4))); m.set({ color: CREST }); ringOn(m, soft(rim(0.40, n), d), 0.010, 0.012, (u) => Math.max(0, 0.2 + 0.7 * Math.sin(u * TAU * 2 + 3.6))); } }, { px: [60, 14] });
  // 杭のまわりの水（半径0.13の杭に合わせ、下流 -x へ伸びる）
  kit.define('brook_ripple', (m, d) => { const n = by(d, 6, 14, 30); m.set({ mat: 'glaze', color: DARK }); band(m, disk(0.10, n, 1), disk(0.185, n, 1.5), 0.014, 0.010); m.set({ color: TROUGH }); ringOn(m, disk(0.27, n, 1.35), 0.026, 0.010, () => 1); if (d) { m.set({ color: CREST }); ringOn(m, disk(0.225, n, 1.4), 0.009, 0.014, (u) => 0.6 + 0.4 * Math.sin(u * TAU * 2)); m.set({ color: TROUGH }); ringOn(m, disk(0.43, n, 1.5), 0.024, 0.009, (u) => Math.max(0, 0.45 + 0.6 * Math.sin(u * TAU + 1.6))); m.set({ color: CREST }); ringOn(m, disk(0.475, n, 1.5), 0.008, 0.011, (u) => Math.max(0, 0.4 + 0.6 * Math.sin(u * TAU + 1.8))); } }, { px: [40, 8] });
  // 石・橋脚など太い物のまわりの水（半径0.45。輪は細いまま、所々で切れる）
  kit.define('brook_ripple_b', (m, d) => { const n = by(d, 8, 20, 44); m.set({ mat: 'glaze', color: DARK }); band(m, disk(0.34, n, 1), disk(0.53, n, 1.22), 0.014, 0.010); m.set({ color: TROUGH }); ringOn(m, disk(0.63, n, 1.22), 0.026, 0.010, (u) => 0.55 + 0.45 * Math.sin(u * TAU * 2 + 0.6)); if (d) { m.set({ color: CREST }); ringOn(m, disk(0.585, n, 1.22), 0.008, 0.012, (u) => Math.max(0, 0.35 + 0.65 * Math.sin(u * TAU * 3 + 1))); m.set({ color: TROUGH }); ringOn(m, disk(0.80, n, 1.30), 0.022, 0.009, (u) => Math.max(0, 0.15 + 0.7 * Math.sin(u * TAU + 5.0))); m.set({ color: CREST }); ringOn(m, disk(0.84, n, 1.30), 0.007, 0.010, (u) => Math.max(0, 0.05 + 0.6 * Math.sin(u * TAU + 5.2))); } }, { px: [44, 9] });
  // 不揃いの敷石（1.7×1.6m。九つの石を寄せ、角を落とす）
  for (const k of [0, 1]) kit.define('brook_pave_' + 'ab'[k], (m, d) => { const r = RNG(910 + k), nx = 3, nz = 3, P = (i, j) => { const q = RNG(77 + k * 50 + i * 7 + j * 13), e = (a, n) => (a === 0 || a === n ? 0.35 : 1); return [(i / nx - 0.5) * 1.7 + (q() - 0.5) * 0.26 * e(i, nx), (j / nz - 0.5) * 1.6 + (q() - 0.5) * 0.26 * e(j, nz)]; }; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const Z = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)], c = [0, 1].map((a) => Z.reduce((s, p) => s + p[a], 0) / 4), at = (s, y, n) => { const o = []; for (let e = 0; e < 4; e++) { const A = Z[e], B = Z[(e + 1) % 4]; for (const t of n) { const p = [lerp(A[0], B[0], t), lerp(A[1], B[1], t)], l = Math.hypot(p[0] - c[0], p[1] - c[1]), f = (l - s) / l; o.push([c[0] + (p[0] - c[0]) * f, y, c[1] + (p[1] - c[1]) * f]); } } return o; }, n = d === 2 ? [0.12, 0.5, 0.88] : d ? [0.14, 0.86] : [0], h = 0.03 + r() * 0.025; m.set({ mat: 'plain', color: [0.80 + r() * 0.16, 0.022 + r() * 0.02, 60 + r() * 34], tint: 1, ao: 1 }); const lo = at(0.030, -0.10, n), mi = at(0.030, h - 0.014, n), hi = at(0.052, h, n); if (d) { band3(m, lo, mi); band3(m, mi, hi); } m.poly3(hi, [0, 1, 0]); } m.set({ tint: 0 }); }, { tintA: [0.72, 0.03, 76] });
  // 草株と小花（影の中でも読める明るい緑）。tintA=花
  kit.define('brook_tuft', (m, d) => { const r = RNG(921); for (let i = 0; i < by(d, 7, 34, 70); i++) { const a = r() * TAU, q = 0.17 * Math.sqrt(r()), l = by(d, 0.40, 0.34, 0.32) * (0.6 + r() * 0.7); m.set({ mat: 'leaf', color: [0.64 + r() * 0.13, 0.135, 118 + r() * 14], tint: 0, ao: 0.9, sway: 0.25 }); m.in(Math.cos(a) * q, -0.02, Math.sin(a) * q, { yaw: Math.PI / 2 - a + (r() - 0.5), rx: -0.95 - r() * 0.55 }, () => m.leaf(l, by(d, 0.10, 0.034, 0.022), { seg: 1, bend: 0.55 })); } for (let i = 0; i < by(d, 2, 5, 9); i++) { const a = r() * TAU, q = 0.05 + 0.20 * r(), h = 0.16 + r() * 0.14; m.set({ mat: 'petal', color: [0.96, 0.02, 90], tint: 1, sway: 0.25 }); m.in(Math.cos(a) * q, h, Math.sin(a) * q, { yaw: a, rx: 0.3 }, () => (d === 2 ? m.flower(0.042, { n: 7, seg: 1, cup: 0.15, wid: 0.8, core: 0.35 }) : m.leaf(by(d, 0.13, 0.085, 0), by(d, 0.13, 0.085, 0), { seg: 1 }))); } m.set({ tint: 0, sway: 0 }); }, { tintA: [0.92, 0.05, 95] });
}
function band3(m, A, B) { for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; m.face([A[i], A[j], B[j], B[i]]); } }
// ---- 波紋：水に立つ物を登録し、最後にまとめて置く ----
let WET = [];
export const resetWet = () => { WET = []; };
export const wet = (x, z, s = 1, sid = null) => { WET.push([x, z, s, sid]); };
export function buildRipples(c) { for (const [x, z, s, sid] of WET) { const y = c.riverY(x); if (Math.abs(z - c.riverZ(x)) > c.riverHalf(x) + 0.45 || c.h(x, z) > y - 0.04) continue; const big = s > 2, k = big ? s / 3.46 : s; c.place(big ? 'brook_ripple_b' : 'brook_ripple', { pos: [x, y, z], yaw: 0.25 * Math.sin(x * 3 + z), scale: [k, 1, k], noShadow: true, sid }); } }
// ---- 軒裏：屋根の裏へ板を張り、垂木と母屋の端を見せる。h=house() の戻り値 ----
export function eaves(c, h, { jet = 0, thatch = false } = {}) {
  const W = h.w + jet * 2, D = h.d + jet * 2, rh = h.top - h.h, over = thatch ? 0.45 : 0.4, curve = thatch ? 0.05 : 0, off = thatch ? 0.080 : 0.045, half = D / 2 + over, sl = (rh * half) / (D / 2), y0 = rh - sl, l = Math.hypot(sl, half), ny = half / l, nz = sl / l;
  const P = (t, k = 0) => [y0 + sl * t - curve * Math.sin(Math.PI * t) * rh - ny * (off + k), half * (1 - t) - nz * (off + k)], tw = (over + 0.04) / half, X = W / 2 + over - 0.03, name = 'brook_eave_' + h.id.replace('brook_', '');
  c.kit.define(name, (m, d) => { const r = RNG(33), q = (s, x0, x1, t0, t1, k = 0) => { const a = P(t0, k), b = P(t1, k); m.face([[x0, a[0], s * a[1]], [x1, a[0], s * a[1]], [x1, b[0], s * b[1]], [x0, b[0], s * b[1]]]); };
    for (const s of [-1, 1]) {
      // 軒先の裏板（桁に平行な板三枚）と、妻側の裏板（屋根の流れに直角な板）
      const nb = by(d, 1, 2, 3); for (let i = 0; i < nb; i++) { m.set({ mat: 'wood', color: [0.80 + 0.05 * (i % 2), 0.045, 74], ao: 0.85 }); q(s, -X, X, 0.004 + (tw * i) / nb, 0.010 + (tw * (i + 1)) / nb, 0.008 * (i % 2)); }
      const ng = by(d, 1, 5, Math.round(l / 0.26)); for (const e of [-1, 1]) for (let i = 0; i < ng; i++) { m.set({ mat: 'wood', color: [0.78 + r() * 0.09, 0.045, 72 + r() * 6], ao: 0.85 }); q(s, e > 0 ? W / 2 - 0.05 : -X, e > 0 ? X : -W / 2 + 0.05, (i / ng) * 0.995, Math.min(0.998, ((i + 1.12) / ng) * 0.995), 0.008 * (i % 2)); }
      if (!d) continue;
      // 垂木：0.6m おき。鼻隠し：軒先の横板
      m.set({ mat: 'wood', color: [0.62, 0.058, 60], ao: 0.9 }); const n = Math.round((X * 2) / 0.62); for (let i = 0; i <= n; i++) { const x = lerp(-X + 0.05, X - 0.05, i / n), a = P(0.012, 0.055), b = P(tw, 0.055); bar(m, [x, a[0], s * a[1]], [x, b[0], s * b[1]], 0.07, 0.10); }
      const f = P(0, 0.03); m.in(0, f[0] - 0.06, s * (f[1] + 0.012), {}, () => m.box(X * 2 + 0.04, 0.13, 0.03, { bevel: d === 2 ? 0.006 : 0 }));
      // 妻側へ突き出す母屋の端
      for (const t of [0.24, 0.52, 0.80]) { const p = P(t, 0.075); for (const e of [-1, 1]) m.in(e * (W / 2 + (over - 0.06) / 2 - 0.03), p[0] - 0.06, s * p[1], {}, () => m.box(over - 0.02, 0.13, 0.12, { bevel: d === 2 ? 0.012 : 0 })); }
    }
    if (d) { m.set({ mat: 'wood', color: [0.62, 0.058, 60] }); for (const e of [-1, 1]) m.in(e * (W / 2 + (over - 0.06) / 2 - 0.03), rh - off * 2 - 0.20, 0, {}, () => m.box(over - 0.02, 0.17, 0.15, { bevel: d === 2 ? 0.012 : 0 })); } }, { px: [70, 18] });
  h.group.place(name, { pos: [0, h.h, 0] });
}
// ---- 水車小屋の中庭：敷石・轍・草株・桶 ----
export function millYard(c, r, COL) {
  const tone = () => [0.71 + r() * 0.07, 0.03 + r() * 0.015, 66 + r() * 22]; let k = 0;
  const pave = (P, sx) => walk(P, 1.52, (x, z, yaw) => { put(c, 'brook_pave_' + 'ab'[k++ % 2], x, z, { yaw: yaw + (k % 3 === 1 ? Math.PI : 0) + r.range(-0.05, 0.05), tilt: 1, dy: 0.0, scale: [sx, 1, 1], tintA: tone() }); });
  pave([[42.25, -265.6], [41.95, -260], [42.0, -254.2]], 0.82); pave([[43.6, -254.35], [52.6, -254.15]], 0.92); pave([[46.5, -255.75], [46.5, -255.6]], 0.8);
  walk([[40.42, -266.4], [40.36, -262], [40.40, -254.8]], 1.18, (x, z, yaw) => { for (const s of [0, -1.48]) put(c, 'brook_rut', x + 0.5 + s, z, { yaw, tilt: 1, dy: 0.02 }); });
  // 草株：石の縁、壁の足元、轍の間
  const F = [COL.white, COL.gold, COL.pink, COL.lav], tuft = (x, z, s) => put(c, 'brook_tuft', x, z, { yaw: r() * TAU, scale: s, tintA: r.pick(F) });
  for (let i = 0; i < 26; i++) tuft(41.05 + r.range(-0.16, 0.16) - (i % 3 === 0 ? r() * 1.3 : 0), lerp(-266, -253.4, (i + r()) / 26), r.range(0.7, 1.35)); for (let i = 0; i < 30; i++) tuft(40.15 + r.range(-0.42, 0.42), lerp(-266.2, -253.6, (i + r()) / 30), r.range(0.7, 1.4)); for (let i = 0; i < 12; i++) tuft(42.86 + r.range(-0.08, 0.05), lerp(-265.2, -257.8, (i + r()) / 12), r.range(0.6, 1.05)); for (let i = 0; i < 22; i++) { const x = lerp(42.4, 52.6, (i + r()) / 22); tuft(x, i % 2 ? -253.12 + r.range(-0.12, 0.1) : -255.35 + r.range(-0.12, 0.15), r.range(0.6, 1.2)); }
  // 桶・籠・如雨露・壁に立てかけた箒
  put(c, 'brook_tub', 41.25, -258.4, { yaw: 1, scale: 1.15 }); put(c, 'brook_can', 41.55, -259.4, { yaw: 2.2, tintA: COL.white }); put(c, 'brook_basketfull', 41.2, -254.9, { yaw: 1, scale: 1.25, tintA: COL.gold }); lean(c, 'brook_broom', 42.62, -260.4, 44, -260.4, 0.24); put(c, 'pot_flower', 42.65, -258.6, { yaw: 1, scale: 1.35, tintA: COL.rose, tintB: [0.86, 0.04, 85] }); put(c, 'pot_flower', 42.6, -262.0, { yaw: 2, scale: 1.2, tintA: COL.white, tintB: [0.62, 0.11, 40] });
}
