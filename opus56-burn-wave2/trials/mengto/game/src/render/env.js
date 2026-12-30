// 時刻：太陽と月・空・環境光・露出を、原典の大気計算の表から滑らかに引く
import { clamp, lerp, smooth, dirAz, DEG, mix3, ease } from '../base/math.js';
const MOON = { az: -58, el: 23 };
export class Env {
  constructor(meta) { this.m = meta; this.az = -86; this.el = 8.4; this.o = {}; this.night = 0; this.gain = 1; }
  idx(el) { const E = this.m.el; let i = 0; while (i < E.length - 2 && E[i + 1] < el) i++; return i + clamp((el - E[i]) / (E[i + 1] - E[i])); }
  pick(T, f) { const i = Math.min(Math.floor(f), T.length - 2), u = f - i; return T[i].map((x, k) => (Array.isArray(x) ? x.map((y, j) => lerp(y, T[i + 1][k][j], u)) : lerp(x, T[i + 1][k], u))); }
  sun(el) { const f = this.idx(el); return this.pick(this.m.sun, f); }
  set(az, el) { this.az = az; this.el = el; const o = this.o, f = this.idx(el), n = (this.night = smooth(-2.0, -9, el)); o.sun = dirAz(az, el); o.w = (f + 0.5) / this.m.el.length; const moon = dirAz(MOON.az, MOON.el), up = smooth(-4.2, -9.5, el); o.moon = moon; o.night = n; o.moonK = up;
    let S = this.sun(el).map((x) => x * smooth(-1.4, 1.2, el)); const day = el > -3.8; const mc = [0.150 * up, 0.182 * up, 0.262 * up]; o.key = day ? o.sun : moon; o.keyEl = day ? el : MOON.el; o.keyE = day ? S : mc; o.keyHi = day ? this.sun(el + 1.4).map((x) => x * smooth(-2.6, 0.4, el)) : mc; const a = ((az % 360) + 360) % 360; o.east = day ? smooth(215, 145, a) * smooth(-1, 1, 1) : 0;
    // 6方向の環境光を太陽の方位へ回す
    const A = this.pick(this.m.amb.map((x) => { const r = []; for (let k = 0; k < 6; k++) r.push(x.slice(k * 3, k * 3 + 3)); return r; }), f), c = Math.cos(az * DEG), s = Math.sin(az * DEG); const at = (dx, dz) => { const lz = -(dx * s - dz * c), lx = dx * c + dz * s; const X = A[lx > 0 ? 0 : 1], Z = A[lz > 0 ? 4 : 5]; return mix3(Z, X, lx * lx); };
    const nA = [[0.020, 0.030, 0.062], [0.020, 0.030, 0.062], [0.024, 0.036, 0.078], [0.022, 0.030, 0.056], [0.017, 0.026, 0.058], [0.025, 0.036, 0.068]], g = n; o.amb = [at(1, 0), at(-1, 0), A[2], A[3], at(0, 1), at(0, -1)].map((x, k) => x.map((y, j) => y + nA[k][j] * g * 1.35));
    o.deck = this.pick(this.m.deck, f).map((x, j) => x + [0.024, 0.032, 0.056][j] * n); o.hazeC = [0.0095 * n, 0.0140 * n, 0.0290 * n];
    // 露出: 日が落ちるほど目が慣れて開く。夜は暗いままにはしない（子どもが何も見えなくなるため）
    const K = [[-14, 1.95], [-9, 2.0], [-6, 2.0], [-4, 1.7], [-2, 1.12], [0, 0.74], [3, 0.52], [8.4, 0.385], [20, 0.245], [36, 0.185], [56, 0.165]]; let i = 0; while (i < K.length - 2 && K[i + 1][0] < el) i++; o.expo = Math.exp(lerp(Math.log(K[i][1]), Math.log(K[i + 1][1]), clamp((el - K[i][0]) / (K[i + 1][0] - K[i][0])))) * this.gain; void ease; return o; }
}
