// 厚い藁葺き屋根：なだらかな棟、段の付いた葺き面、丸い軒先、棟には土を置いて花を咲かせる（芝棟）
import { ID } from './lib.js';
import { V, Q, RNG, TAU, clamp, lerp, vnoise } from '../../../core/math.js';
import { cup5 } from './bigtree.js';
export function thatchRoof(m, d, w, D, h, { over = 0.6, side = 0.62, th = 0.40, seed = 1, col = [0.95, 0.018, 80], tint = 1 } = {}) {
  const r = RNG(seed), sl = h / (D / 2), cs = 1 / Math.hypot(1, sl), zh = D / 2 + over, X = w / 2 + side, nS = [3, 8, 30][d], nx = [2, 9, 34][d];
  // 片側の断面：棟→軒先→軒裏。k は斜面に沿った位置 0..1
  const slope = (k) => { const a = zh * k, y = h + th / cs - sl * Math.sqrt(a * a + 0.10) + sl * 0.10 - 0.05 * Math.sin(Math.PI * k) * h * 0.4; return [a, y]; };
  const saw = (k) => { const q = k * 6.5; return d === 2 ? 0.050 * (q % 1) : 0; }, lift = (x) => 0.16 * Math.pow(Math.abs(x) / X, 2.4), nz = (x, k, s) => (d ? 0.045 * vnoise(x * 1.3 + s * 7, k * 5, seed) + 0.025 * vnoise(x * 5, k * 9 + s, seed + 2) : 0);
  for (const s of [-1, 1]) {
    m.set({ mat: 'thatch', color: col, tint, ao: 1 });
    m.grid(nx, nS, (u, v) => { const x = lerp(-X, X, u), [a, y] = slope(v), o = saw(v) + nz(x, v, s); return [x, y + o * cs + lift(x), s * (a + o * sl * cs)]; }, { flip: s > 0 });
    const [ea, ey] = slope(1), iy = ey - th * 1.22, ia = ea - th * 0.62; m.set({ color: [col[0] * 0.86, col[1], col[2]], ao: 0.85 }); // 軒先の切り口
    m.grid(nx, d ? 3 : 1, (u, v) => { const x = lerp(-X, X, u), q = v * 1.35; return [x, lerp(ey + saw(0.9999) * cs, iy, v) + lift(x) + 0.02 * vnoise(x * 6, v * 3, seed), s * (lerp(ea + saw(0.9999) * cs * sl, ia, v * v) + 0.07 * Math.sin(Math.PI * v) + nz(x, 1, s))]; }, { flip: s > 0 });
    m.set({ color: [col[0] * 0.70, col[1], col[2]], ao: 0.6 }); m.face([[-X, iy, s * ia], [X, iy, s * ia], [X, h - 0.15, 0], [-X, h - 0.15, 0]].map((p, k, A) => (s > 0 ? A[3 - k] : p)));
    for (const e of [-1, 1]) { const n = d ? nS >> 1 : 2; for (let i = 0; i < n; i++) { const A = slope(i / n), B = slope((i + 1) / n), f = (p, k) => { const yi = lerp(h - 0.15, iy, k); return [[e * X, p[1] + lift(X), s * p[0]], [e * (X - 0.03), yi, s * lerp(0, ia, k)]]; }, [a0, a1] = f(A, i / n), [b0, b1] = f(B, (i + 1) / n); m.set({ color: [col[0] * (0.80 + 0.06 * (i % 2)), col[1], col[2]], ao: 0.9 }); m.face(e * s > 0 ? [a0, b0, b1, a1] : [a0, a1, b1, b0]); } }
  }
  // 棟：藁の鞍と、押さえの丸太、花
  const yr = (x) => slope(0)[1] + lift(x) - 0.02; m.set({ mat: 'thatch', color: [col[0] * 0.84, col[1], col[2] - 4], tint, ao: 1 }); m.grid(nx, [2, 5, 12][d], (u, v) => { const x = lerp(-X - 0.05, X + 0.05, u), a = lerp(-1, 1, v), z = a * 0.78; return [x, yr(x) + 0.16 - sl * (Math.sqrt(z * z + 0.16) - 0.4) * 0.98 + (d === 2 ? 0.02 * Math.sin(x * 9) * Math.abs(a) : 0), z * 1.06]; }, { flip: true });
  if (d) { m.set({ mat: 'wood', color: [0.52, 0.05, 55], tint: 0 }); const n = Math.max(4, Math.round(w / 1.15)); for (let i = 0; i <= n; i++) { const x = lerp(-X + 0.35, X - 0.35, i / n) + (r() - 0.5) * 0.06, y = yr(x); for (const s of [-1, 1]) m.tube([[x + s * 0.05, y - sl * 0.62 + 0.38, s * 0.80], [x + s * 0.05, y + 0.62, -s * 0.24]], 0.055, d * 2 + 2); } for (const s of [-1, 1]) m.tube([[-X + 0.1, yr(X) - sl * 0.42 + 0.36, s * 0.64], [0, yr(0) - sl * 0.42 + 0.36, s * 0.64], [X - 0.1, yr(X) - sl * 0.42 + 0.36, s * 0.64]], 0.05, d * 2 + 2); }
  const nf = [10, 60, 190][d], s = [0.55, 0.27, 0.17][d]; for (let i = 0; i < nf; i++) { const x = (r() * 2 - 1) * (X - 0.25), z = r.gauss() * 0.13, y = yr(x) + 0.24, f = r() < 0.42; m.set(f ? { mat: 'petal', color: [0.93 + r() * 0.05, 0.02, 0], tint: 2, sway: 0.25, ao: 1 } : { mat: 'leaf', color: [0.58 + r() * 0.12, 0.12, 124 + r() * 12], tint: 0, sway: 0.2, ao: 0.9 }); if (f && d) m.in(x, y + 0.12 + r() * 0.16, z, { yaw: r() * TAU, rx: (r() - 0.5) * 0.9 }, () => (d === 2 ? m.flower(s * 0.62, { n: 5, seg: 1, cup: 0.45, wid: 1, core: 0.2 }) : cup5(m, s * 0.62))); else m.in(x, y, z, { yaw: r() * TAU, rx: -1.0 - r() * 0.45 }, () => m.leaf(s * 1.35, s * 0.32, { seg: d ? 2 : 1, bend: 0.5 })); }
  m.set({ tint: 0, ao: 1, sway: 0 });
}
export function defineRoofs(kit) { kit.define(ID + 'thatch', (m, d) => thatchRoof(m, d, 8, 5.6, 3.3, { seed: 4, over: 0.80, th: 0.50, side: 0.70 }), { tintA: [0.70, 0.062, 74], tintB: [0.78, 0.12, 300], px: [120, 32] }); }
// house() の屋根へ被せる
export function coverRoof(H, o) { const rh = H.top - H.h; H.group.place(ID + 'thatch', { pos: [0, H.h, 0], scale: [H.w / 8, rh / 3.3, H.d / 5.6], tintA: o.tint, tintB: o.flower }); }
