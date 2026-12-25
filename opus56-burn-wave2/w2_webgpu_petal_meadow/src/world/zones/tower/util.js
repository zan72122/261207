// 花の塔の区画：共通の寸法・極座標・厚みのある花弁・色つき曲面
import { V, Q, TAU, clamp, lerp, sstep } from '../../../core/math.js';
import { pack } from '../../../core/oklch.js';
// 庭の中心と段の高さ。塔の扉は村の側（南西）を向く。角度 a は「真南(+z)から東(+x)回り」、向き=(sin a, cos a)
export const C = { x: 150, z: -520, podium: 27.6, garden: 24.2, face: -Math.PI / 4, rPod: 21, rBed1: [23.6, 29.4], rPath: 31, rBed2: [32.8, 37.6], rGal: 39.7, rOut: 44 };
export const AXES = [0, 1, 2, 3].map((k) => C.face + (k * Math.PI) / 2); // 参道4本（0=西門の側）
export const DEG = Math.PI / 180;
export const at = (r, a, x = C.x, z = C.z) => [x + Math.sin(a) * r, z + Math.cos(a) * r];
export const adiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const COL = {
  stone: [0.89, 0.024, 70], stone2: [0.86, 0.028, 55], warm: [0.90, 0.035, 40], pink: [0.83, 0.085, 5], rose: [0.76, 0.115, 8], blush: [0.90, 0.050, 15], lilac: [0.79, 0.075, 308], wisteria: [0.71, 0.095, 300], sage: [0.80, 0.060, 145], gold: [0.82, 0.120, 85], cream: [0.95, 0.030, 85],
  bloom: [[0.82, 0.12, 0], [0.88, 0.08, 350], [0.92, 0.05, 70], [0.74, 0.11, 305], [0.88, 0.12, 92], [0.76, 0.13, 25], [0.80, 0.09, 330]],
};
// 色を頂点ごとに変えられる曲面。fn(u,v)->点、col(u,v)->[L,C,H]（省略時は現在色）
export function surf(m, nu, nv, fn, { col = null, closeU = false, flip = false } = {}) {
  const e = 1e-3, K = [], c0 = m.col; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = fn(u, v), U = (x) => (closeU ? x : clamp(x, 0, 1)); let du = V.sub(fn(U(u + e), v), fn(U(u - e), v)), dv = V.sub(fn(u, Math.min(1, v + e)), fn(u, Math.max(0, v - e))), n = V.cross(dv, du); if (V.len(n) < 1e-13) { const v2 = clamp(v, 0.03, 0.97), u2 = closeU ? u : clamp(u, 0.03, 0.97); du = V.sub(fn(u2 + e, v2), fn(u2 - e, v2)); dv = V.sub(fn(u2, v2 + e), fn(u2, v2 - e)); n = V.cross(dv, du); } if (col) m.col = pack(col(u, v)); K.push(m.v(p, V.norm(n))); }
  const w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = K[j * w + i], b = K[j * w + i + 1], c = K[(j + 1) * w + i + 1], d = K[(j + 1) * w + i]; flip ? m.t(a, b, c).t(a, c, d) : m.t(a, c, b).t(a, d, c); } m.col = c0; return m;
}
// Catmull-Rom で点列を t=0..1 で引く
export const along = (P) => (t) => { const n = P.length - 1, x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (k) => P[clamp(k, 0, n)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
// 厚みのある花弁（中が膨らみ縁で閉じる立体）。line=[[外向きz,上y],...]、wid(t)=半幅、cup=横断面の反り、th=厚み
export function petal3(m, { line, wid, cup = 0.25, th = 0.3, nu = 8, nv = 10, ribs = 0, ribAmp = 0, wave = 0, col = null, rim = 0, rimSeg = 5, rimCol = null, tw = 0 }) {
  const L = along(line), S = (u, t) => { const p = L(t), a = L(Math.max(0, t - 0.01)), b = L(Math.min(1, t + 0.01)), dz = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dz, dy) || 1, ny = dz / l, nz = -dy / l, w = wid(t), k = cup * w * u * u + tw * w * u * (1 - 0.45 * t) + (ribs ? ribAmp * Math.cos(u * ribs * Math.PI) * Math.sin(Math.PI * Math.min(1, t * 1.1)) : 0) + wave * w * Math.sin(t * 9 + (u > 0 ? 1.3 : 0)) * Math.abs(u) ** 3 * t; return [[u * w, p[1] + ny * k, p[0] + nz * k], [0, ny, nz]]; };
  const side = (s) => surf(m, nu, nv, (u, t) => { const x = u * 2 - 1, [p, n] = S(x, t), h = s * th * 0.5 * Math.sqrt(Math.max(0, 1 - x ** 4)) * (1 - 0.75 * t ** 3); return V.mad(p, n, h); }, { flip: s < 0, col: col && ((u, t) => col(u * 2 - 1, t, s)) });
  side(1); side(-1);
  if (rim) { const c0 = m.col, m0 = m.mt, t0 = m.tm; m.set({ mat: 'gold', color: rimCol || COL.gold, tint: 0 }); const P = [], N = nv + 2; for (let i = 0; i <= N; i++) P.push(S(-1, 0.12 + 0.88 * (i / N))[0]); for (let i = N - 1; i >= 0; i--) P.push(S(1, 0.12 + 0.88 * (i / N))[0]); m.tube(P, rim, rimSeg, { cap: false }); m.col = c0; m.mt = m0; m.tm = t0; }
  return S;
}
// 花弁の半幅：根元 b、最大 w（位置 p）、先は丸い尖り
export const petalW = (w, b = 0.35, p = 0.6, tip = 0.62) => (t) => { if (t < p) return w * lerp(b, 1, sstep(0, 1, t / p)); const q = (t - p) / (1 - p); return Math.max(0.004 * w, w * Math.pow(Math.max(0, 1 - q * q), tip)); };
// 尖りアーチの輪郭（左足元→頂→右足元）。w=半幅、yp=迫り元、sh=尖り（0=半円）
export function archPts(w, yp, n, sh = 0.35) { const c = sh * w, R = w + c, a1 = Math.acos(c / R), o = []; const h = Math.max(1, n >> 1); for (let i = 0; i <= h; i++) { const a = (i / h) * a1; o.push([c - Math.cos(a) * R, yp + Math.sin(a) * R]); } const r = o.slice(0, -1).reverse().map(([x, y]) => [-x, y]); return o.concat(r); }
export const archRise = (w, sh = 0.35) => Math.sqrt((w + sh * w) ** 2 - (sh * w) ** 2);
