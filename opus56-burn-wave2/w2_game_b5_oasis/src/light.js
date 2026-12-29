// 時刻の光：0 夕方の金色 → 1 宵の薔薇色 → 2 月の夜 → 3 夜明け（→0）。色は全て OKLCH で決め、OKLCH のまま混ぜる
import { oklch, mixLch } from './base/oklch.js'; import { V, clamp, lerp, sstep } from './base/math.js'; import { gl, tex2D } from './gl.js';
const D = Math.PI / 180, dir = (az, el) => [Math.sin(az * D) * Math.cos(el * D), Math.sin(el * D), -Math.cos(az * D) * Math.cos(el * D)];
export const SUN = dir(80, 10.5);
export const moonDir = (t) => dir(lerp(17, 9, t), lerp(3, 25, t)); // 影と照明の向き
export const moonDisc = (t) => dir(lerp(9.5, 4.2, t), lerp(-2.5, 13.2, t)); // 目に見える月（都の真上。水に映って見える高さ）
const P = [0, 0.15, 0.29, 0.46, 0.71, 1];
// 空の階段（away＝光の反対側, tow＝光の側）。sqrt(高さ) の位置に置く
const K = [
  { sun: [0.90, 0.105, 66], si: 2.55, moon: 0, exp: 1.02, au: 0.78, lamp: 0.0, night: 0, star: 0, haze: 0.00036, hz: 0.93,
    away: [[0.80, 0.055, 38], [0.80, 0.062, 12], [0.755, 0.065, 330], [0.69, 0.068, 285], [0.60, 0.080, 262], [0.50, 0.085, 262]], tow: [[0.93, 0.095, 72], [0.915, 0.090, 66], [0.865, 0.075, 45], [0.79, 0.055, 350], [0.665, 0.070, 272], [0.54, 0.080, 262]] },
  { sun: [0.80, 0.150, 42], si: 1.05, moon: 0, exp: 1.22, au: 0.92, lamp: 0.55, night: 0.35, star: 0.15, haze: 0.00042, hz: 0.95,
    away: [[0.665, 0.080, 350], [0.640, 0.090, 335], [0.575, 0.090, 312], [0.490, 0.088, 292], [0.405, 0.085, 277], [0.325, 0.078, 268]], tow: [[0.835, 0.125, 52], [0.795, 0.125, 40], [0.705, 0.115, 18], [0.590, 0.105, 338], [0.460, 0.095, 300], [0.350, 0.080, 272]] },
  { sun: [0.86, 0.045, 258], si: 1.10, moon: 1, exp: 1.42, au: 1.15, lamp: 1.0, night: 1, star: 1, haze: 0.00034, hz: 0.94,
    away: [[0.430, 0.072, 300], [0.405, 0.074, 292], [0.360, 0.074, 284], [0.312, 0.072, 277], [0.262, 0.066, 271], [0.215, 0.058, 268]], tow: [[0.520, 0.070, 285], [0.485, 0.074, 281], [0.425, 0.076, 277], [0.360, 0.074, 273], [0.292, 0.068, 269], [0.230, 0.058, 267]] },
  { sun: [0.86, 0.120, 52], si: 0.9, moon: 0, exp: 1.18, au: 0.95, lamp: 0.25, night: 0.25, star: 0.08, haze: 0.00044, hz: 0.95,
    away: [[0.730, 0.062, 340], [0.705, 0.070, 322], [0.645, 0.074, 300], [0.560, 0.078, 282], [0.470, 0.080, 270], [0.385, 0.076, 265]], tow: [[0.905, 0.095, 66], [0.880, 0.098, 52], [0.815, 0.090, 28], [0.705, 0.080, 345], [0.560, 0.080, 290], [0.420, 0.080, 268]] },
];
const N = 64;
export class Light {
  constructor() { this.data = new Float32Array(N * 2 * 4); this.tex = tex2D({ w: N, h: 2, ifmt: gl.RGBA16F, fmt: gl.RGBA, type: gl.FLOAT, data: this.data }); this.t = -1; this.moonT = 0; this.kd = SUN.slice(); this.set(0, 0); }
  // t：0..4 で一周。mt：月の昇り 0..1
  set(t, mt = this.moonT) {
    t = ((t % 4) + 4) % 4; if (Math.abs(t - this.t) < 1e-4 && Math.abs(mt - this.moonT) < 1e-4) return false; this.t = t; this.moonT = mt; const i = Math.floor(t), f = t - i, A = K[i % 4], B = K[(i + 1) % 4], n = (k) => lerp(A[k], B[k], f);
    this.exp = n('exp'); this.night = n('night'); this.star = n('star'); this.lamp = n('lamp'); this.haze = n('haze'); this.hz = n('hz');
    // 日から月へ：いったん両方の光を絞り、暗いうちに向きを切り替える
    const sw = A.moon !== B.moon, m = sw ? (f < 0.5 ? A : B) : A.moon ? A : f < 0.5 ? A : B; this.isMoon = (sw ? (f < 0.5 ? A.moon : B.moon) : A.moon) > 0.5; let c, k; if (sw) { c = f < 0.5 ? A.sun : B.sun; k = (f < 0.5 ? A.si * (1 - sstep(0, 0.46, f)) : B.si * sstep(0.54, 1, f)); } else { c = mixLch(A.sun, B.sun, f); k = lerp(A.si, B.si, f); } void m; const rgb = oklch(...c), mx = Math.max(...rgb); this.kc = rgb.map((v) => (v / mx) * k); this.kd = this.isMoon ? moonDir(mt) : SUN.slice(); this.ks = k;
    const row = (k) => A[k].map((q, j) => mixLch(q, B[k][j], f)), aw = row('away'), tw = row('tow'), d = this.data, ev = (S, x) => { let j = 0; while (j < 4 && x > P[j + 1]) j++; const u = clamp((x - P[j]) / (P[j + 1] - P[j]), 0, 1), e = u * u * (3 - 2 * u), q = mixLch(S[j], S[j + 1], e); return oklch(...q); };
    const au = n('au'), up = [0, 0, 0], sa = [0, 0, 0], st = [0, 0, 0]; let wu = 0, ws = 0; for (let x = 0; x < N; x++) { const q = (x + 0.5) / N, y = q * q, a = ev(aw, q), b = ev(tw, q); d.set([...a, 1], x * 4); d.set([...b, 1], (N + x) * 4); const w1 = y * q, w2 = (1 - y) * q; for (let c2 = 0; c2 < 3; c2++) { up[c2] += (a[c2] + b[c2]) * 0.5 * w1; sa[c2] += a[c2] * w2; st[c2] += b[c2] * w2; } wu += w1; ws += w2; }
    this.au = up.map((v) => (v / wu) * au); this.at = st.map((v) => (v / ws) * au * 0.80); this.aa = sa.map((v) => (v / ws) * au * 0.80); const g = oklch(0.76, 0.083, 68), ne = this.kd[1]; this.ag = g.map((v, j) => v * (this.kc[j] * ne * 1.35 + this.au[j] * 0.75) * 0.60);
    gl.bindTexture(gl.TEXTURE_2D, this.tex.t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, 2, gl.RGBA, gl.FLOAT, d); return true;
  }
}
void V;
