// 水の計算。水量は数値（浅水グリッドと水たまりの容積）、空中は粒子、着水点は波動方程式で受け持つ。
import { clamp, ss, rnd } from './util.js';

export const G = 5.6;
export const NX = 140, NZ = 132, DX = .2, X0 = -14, Z0 = -20, X1 = X0 + NX * DX, Z1 = Z0 + NZ * DX;   // 浅水グリッド
export const coast = x => .34 * Math.sin(x * .52 + .8) + .16 * Math.sin(x * 1.37 + 2.1);              // 汀線のうねり
export function beach(x, z) {                                                                       // 砂浜の断面（海面=0）
  const s = z + coast(x) * ss(7, 1, Math.abs(z - 1.5));
  let y = s > 0 ? .070 * s + .012 * s * s * ss(3.2, 6.4, s) : -2.3 * (1 - Math.exp(s * .036));
  y += .05 * ss(4.2, 5.4, s) + .018 * Math.sin(x * .9 + z * .35) * ss(.5, 3, s);
  return y;
}
const swA = [.085, .040, .024], swW = [1.12, 1.67, 2.41], swX = [.06, -.16, .21];
export function swell(x, z, t, k = 1) { let e = 0; for (let i = 0; i < 3; i++) e += swA[i] * Math.sin(swW[i] * (t - z / 2.75) + swX[i] * x + i * 1.9); return e * k; }

/** 浅水方程式（スタガード格子・乾湿あり）。h がそのまま「各マスの水量」。 */
export class Shallow {
  constructor(rockTop) {
    const n = NX * NZ; this.h = new Float32Array(n); this.b = new Float32Array(n); this.b0 = new Float32Array(n); this.u = new Float32Array((NX + 1) * NZ); this.w = new Float32Array(NX * (NZ + 1));
    this.u2 = this.u.slice(); this.w2 = this.w.slice(); this.f = new Float32Array(n); this.f2 = new Float32Array(n); this.D = [0, 1, 2, 3].map(() => new Float32Array(n)); this.D2 = this.D.map(a => a.slice());
    this.texA = new Float32Array(n * 4); this.texB = new Float32Array(n * 4); this.t = 0; this.swellK = 1; this.phase = [0, .5]; this.ledger = { sea: 0, sand: 0, pour: 0, spray: 0 };
    this.rockTop = rockTop;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const c = j * NX + i, x = X0 + (i + .5) * DX, z = Z0 + (j + .5) * DX; const by = beach(x, z), rk = rockTop ? rockTop(x, z) : -9; this.b[c] = this.b0[c] = rk > -.12 && rk > by + .10 ? 2.5 : Math.max(by, rk); this.h[c] = Math.max(0, -this.b[c]); }
    this.findSolid();
  }
  idx(x, z) { const i = clamp(Math.floor((x - X0) / DX), 0, NX - 1), j = clamp(Math.floor((z - Z0) / DX), 0, NZ - 1); return j * NX + i; }
  bil(a, x, z) { const fx = clamp((x - X0) / DX - .5, 0, NX - 1.001), fz = clamp((z - Z0) / DX - .5, 0, NZ - 1.001), i = fx | 0, j = fz | 0, s = fx - i, t = fz - j, c = j * NX + i; return (a[c] * (1 - s) + a[c + 1] * s) * (1 - t) + (a[c + NX] * (1 - s) + a[c + NX + 1] * s) * t; }
  depth(x, z) { return this.bil(this.h, x, z); }
  level(x, z) { const fx = clamp((x - X0) / DX - .5, 0, NX - 1.001), fz = clamp((z - Z0) / DX - .5, 0, NZ - 1.001), i = fx | 0, j = fz | 0, s = fx - i, t = fz - j, c = j * NX + i, { h, b, wall } = this; let e = 0, W = 0; const q = (k, w) => { if (!wall[k]) { e += (h[k] + b[k]) * w; W += w; } }; q(c, (1 - s) * (1 - t)); q(c + 1, s * (1 - t)); q(c + NX, (1 - s) * t); q(c + NX + 1, s * t); return W > .01 ? e / W : 0; }
  vel(x, z) { const c = this.idx(x, z), i = c % NX, j = (c / NX) | 0; return [(this.u[j * (NX + 1) + i] + this.u[j * (NX + 1) + i + 1]) * .5, (this.w[c] + this.w[c + NX]) * .5]; }
  volume() { let v = 0; for (let c = 0; c < this.h.length; c++) v += this.h[c]; return v * DX * DX; }
  /** 指などで水を押す。中心(x,z)・半径r のガウス状に速度を足す */
  push(x, z, r, du, dw, foam = 0) {
    const R = Math.ceil(r * 2 / DX), ci = Math.floor((x - X0) / DX), cj = Math.floor((z - Z0) / DX);
    for (let j = Math.max(2, cj - R); j <= Math.min(NZ - 2, cj + R); j++) for (let i = Math.max(2, ci - R); i <= Math.min(NX - 2, ci + R); i++) {
      const X = X0 + (i + .5) * DX - x, Z = Z0 + (j + .5) * DX - z, k = Math.exp(-(X * X + Z * Z) / (r * r)), c = j * NX + i; if (this.h[c] < .01 || k < .02) continue;
      this.u[j * (NX + 1) + i] += du * k; this.w[c] += dw * k; if (foam) this.f[c] = Math.min(1.4, this.f[c] + foam * k);
    }
  }
  /** 水を足す（体積 vol）。帳簿にも記録する */
  add(x, z, r, vol, foam = 0) {
    const R = Math.max(1, Math.ceil(r * 1.6 / DX)), ci = Math.floor((x - X0) / DX), cj = Math.floor((z - Z0) / DX); let S = 0; const L = [];
    for (let j = Math.max(1, cj - R); j <= Math.min(NZ - 2, cj + R); j++) for (let i = Math.max(1, ci - R); i <= Math.min(NX - 2, ci + R); i++) { const X = X0 + (i + .5) * DX - x, Z = Z0 + (j + .5) * DX - z, k = Math.exp(-(X * X + Z * Z) / (r * r)); if (k > .03) { L.push(j * NX + i, k); S += k; } }
    if (!S) return 0; let got = 0; const q = vol / (S * DX * DX);
    for (let a = 0; a < L.length; a += 2) { const c = L[a], d = Math.max(q * L[a + 1], -this.h[c] * .5); this.h[c] += d; got += d; if (foam) this.f[c] = Math.min(1.4, this.f[c] + foam * L[a + 1]); }
    this.ledger.pour += got * DX * DX; return got * DX * DX;
  }
  /** 岸へ向かう大きな波のもと。幅 span の山を速度つきで置く */
  bump(x, z, amp, span, dirx, dirz, len = 1.5) {
    const L = []; let up = 0, dn = 0;
    for (let j = 2; j < NZ - 2; j++) for (let i = 2; i < NX - 2; i++) {
      const c = j * NX + i; if (this.h[c] < .06) continue; const X = X0 + (i + .5) * DX - x, Z = Z0 + (j + .5) * DX - z, a = X * dirx + Z * dirz, p = -X * dirz + Z * dirx;
      const pp = Math.exp(-((p / span) ** 4)), a2 = a + len * 1.9, e = (Math.exp(-(a * a) / (len * len)) - .72 * Math.exp(-(a2 * a2) / (len * len * 1.35))) * pp; if (Math.abs(e) < .015) continue;
      const top = .62 - this.h[c] - this.b[c], d = clamp(amp * e, -this.h[c] * .5, Math.max(0, Math.min(top, this.h[c] * .8))); L.push(c, i, j, d); if (d > 0) up += d; else dn -= d;
    }
    const kn = dn > up ? up / dn : 1, kp = up > dn * 1.05 ? Math.max(.15, dn * 1.05 / up) : 1;   // 山と谷の量をそろえる。岸で山が欠けても海の水を捨てず、続けて起こしても増えない
    for (let q = 0; q < L.length; q += 4) { const c = L[q], d = L[q + 3] * (L[q + 3] < 0 ? kn : kp), v = Math.sqrt(G / this.h[c]) * d; this.h[c] += d; this.ledger.pour += d * DX * DX; this.u[L[q + 2] * (NX + 1) + L[q + 1]] += v * dirx; this.w[c] += v * dirz; }
  }
  step(dt) {
    this.t += dt; const { h, b, u, w, u2, w2, f, f2, D, D2 } = this, N1 = NX + 1, dtx = dt / DX, vmax = .42 / dtx;
    // --- 速度と、運ばれるもの（泡・模様座標）を半ラグランジュで移流
    for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX; i++) {
      const q = j * N1 + i, c = j * NX + i, a = u[q]; if (h[c] < 1e-4 && h[c - 1] < 1e-4) { u2[q] = 0; continue; }
      const v = .25 * (w[c] + w[c - 1] + w[c + NX] + w[c + NX - 1]); if (a * a + v * v < 9e-4) { u2[q] = a; continue; }
      const fx = clamp(i - a * dtx, 0, NX - .001), fz = clamp(j - v * dtx, 0, NZ - 1.001), I = fx | 0, J = fz | 0, s = fx - I, t = fz - J, k = J * N1 + I;
      u2[q] = (u[k] * (1 - s) + u[k + 1] * s) * (1 - t) + (u[k + N1] * (1 - s) + u[k + N1 + 1] * s) * t;
    }
    for (let j = 1; j < NZ; j++) for (let i = 1; i < NX - 1; i++) {
      const c = j * NX + i, a = w[c]; if (h[c] < 1e-4 && h[c - NX] < 1e-4) { w2[c] = 0; continue; }
      const q = j * N1 + i, v = .25 * (u[q] + u[q + 1] + u[q - N1] + u[q - N1 + 1]); if (a * a + v * v < 9e-4) { w2[c] = a; continue; }
      const fx = clamp(i - v * dtx, 0, NX - 1.001), fz = clamp(j - a * dtx, 0, NZ - .001), I = fx | 0, J = fz | 0, s = fx - I, t = fz - J, k = J * NX + I;
      w2[c] = (w[k] * (1 - s) + w[k + 1] * s) * (1 - t) + (w[k + NX] * (1 - s) + w[k + NX + 1] * s) * t;
    }
    const [d0, d1, d2, d3] = D, [e0, e1, e2, e3] = D2;
    // 模様座標は2枚を交互に巻き戻し、伸びきる前に入れ替える
    const P = 2.9, p0 = this.phase[0], p1 = this.phase[1]; this.phase[0] = (p0 + dt / P) % 1; this.phase[1] = (p1 + dt / P) % 1; const r0 = this.phase[0] < p0, r1 = this.phase[1] < p1;
    for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) {
      const c = j * NX + i; if (h[c] < 1e-4) { f2[c] = f[c] * .9; e0[c] = e1[c] = e2[c] = e3[c] = 0; continue; }
      const q = j * N1 + i, a = (u[q] + u[q + 1]) * .5, v = (w[c] + w[c + NX]) * .5, ax = a * dt, az = v * dt;
      if (a * a + v * v < 1e-4) { f2[c] = f[c]; e0[c] = d0[c]; e1[c] = d1[c]; e2[c] = d2[c]; e3[c] = d3[c]; continue; }
      const fx = clamp(i - a * dtx, 0, NX - 1.001), fz = clamp(j - v * dtx, 0, NZ - 1.001), I = fx | 0, J = fz | 0, s = fx - I, t = fz - J, k = J * NX + I, A = (1 - s) * (1 - t), B = s * (1 - t), C = (1 - s) * t, E = s * t;
      f2[c] = f[k] * A + f[k + 1] * B + f[k + NX] * C + f[k + NX + 1] * E;
      e0[c] = d0[k] * A + d0[k + 1] * B + d0[k + NX] * C + d0[k + NX + 1] * E + ax; e1[c] = d1[k] * A + d1[k + 1] * B + d1[k + NX] * C + d1[k + NX + 1] * E + az;
      e2[c] = d2[k] * A + d2[k + 1] * B + d2[k + NX] * C + d2[k + NX + 1] * E + ax; e3[c] = d3[k] * A + d3[k + 1] * B + d3[k + NX] * C + d3[k + NX + 1] * E + az;
    }
    if (r0) { e0.fill(0); e1.fill(0); } if (r1) { e2.fill(0); e3.fill(0); }
    this.D = D2; this.D2 = D; this.f = f2; this.f2 = f; const F = f2;
    // --- 水位差で加速、摩擦、壁
    const gd = G * dtx, ebb = (this.ebb || 0) * dt;   // ebb：浜が水びたしになったときだけ効く、引き波の助け
    for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX; i++) {
      const c = j * NX + i, q = j * N1 + i, hl = h[c - 1], hr = h[c]; if (hl < 1e-4 && hr < 1e-4) { u[q] = 0; continue; }
      const el = b[c - 1] + hl, er = b[c] + hr; if ((hl < 1e-4 && b[c - 1] > er) || (hr < 1e-4 && b[c] > el)) { u[q] = 0; continue; }
      let a = u2[q] - gd * (er - el); const H = Math.max(hl, hr); a /= 1 + dt * (.016 * Math.abs(a) / (H + .012) + .05); u[q] = clamp(a, -vmax, vmax);
    }
    for (let j = 1; j < NZ; j++) for (let i = 1; i < NX - 1; i++) {
      const c = j * NX + i, ht = h[c - NX], hd = h[c]; if (ht < 1e-4 && hd < 1e-4) { w[c] = 0; continue; }
      const et = b[c - NX] + ht, ed = b[c] + hd; if ((ht < 1e-4 && b[c - NX] > ed) || (hd < 1e-4 && b[c] > et)) { w[c] = 0; continue; }
      let a = w2[c] - gd * (ed - et); if (ebb && b[c] > .02 && hd < .6) a -= ebb; const H = Math.max(ht, hd); a /= 1 + dt * (.016 * Math.abs(a) / (H + .012) + .05); w[c] = clamp(a, -vmax, vmax);
    }
    // --- 水量の移動（風上流束・保存形）
    const hn = this._hn || (this._hn = new Float32Array(h.length)); hn.set(h);
    for (let j = 1; j < NZ - 1; j++) for (let i = 2; i < NX - 1; i++) { const q = j * N1 + i, a = u[q]; if (a === 0) continue; const c = j * NX + i, s = a > 0 ? c - 1 : c; let fl = a * dtx * h[s]; const m = h[s] * .24; if (fl > m) fl = m; else if (fl < -m) fl = -m; hn[c] += fl; hn[c - 1] -= fl; }
    for (let j = 2; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const c = j * NX + i, a = w[c]; if (a === 0) continue; const s = a > 0 ? c - NX : c; let fl = a * dtx * h[s]; const m = h[s] * .24; if (fl > m) fl = m; else if (fl < -m) fl = -m; hn[c] += fl; hn[c - NX] -= fl; }
    h.set(hn);
    // --- 沖の境界：うねりを送り込み、余分は吸う。側面は静める
    let sea = 0; const ov = this.off || 0, dHi = ov > 150 ? 0 : 9, dLo = ov < -150 ? 0 : -9;   // 水が多すぎる間は沖から足さず、少なすぎる間は沖へ捨てない
    for (let j = 0; j < 9; j++) { const k = (1 - j / 9) ** 2 * .22, z = Z0 + (j + .5) * DX; for (let i = 0; i < NX; i++) { const c = j * NX + i, x = X0 + (i + .5) * DX, e = swell(x, z, this.t, this.swellK), H = Math.max(0, e - b[c]), d = Math.max(dLo, Math.min(dHi, (H - h[c]) * k)); h[c] += d; sea += d; w[c + NX] += (e * Math.sqrt(G / H) - w[c + NX]) * k; } }
    for (let j = 9; j < NZ; j++) for (let s = 0; s < 6; s++) { const k = (1 - s / 6) ** 2 * .10; for (const i of [s, NX - 1 - s]) { const c = j * NX + i, H = Math.max(0, swell(X0 + (i + .5) * DX, Z0 + (j + .5) * DX, this.t, this.swellK * .5) - b[c]); if (h[c] > .02 || H > .02) { const d = Math.max(dLo, Math.min(dHi, (H - h[c]) * k)); h[c] += d; sea += d; } } }
    // --- 砂へのしみこみ、泡の発生と消滅
    let sand = 0; const inf = dt * .010, dk = Math.exp(-dt * .62), dk2 = Math.exp(-dt * .46);
    for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) {
      const c = j * NX + i, H = h[c]; if (H < 1e-4) { F[c] *= .97; continue; }
      if (b[c] > .015 && H < .07) { const d = Math.min(H, inf * (H < .012 ? 1.7 : 1)); h[c] -= d; sand += d; }
      const q = j * N1 + i, a = (u[q] + u[q + 1]) * .5, v = (w[c] + w[c + NX]) * .5, sp = Math.sqrt(a * a + v * v);
      const ex = b[c + 1] + h[c + 1] - b[c - 1] - h[c - 1], ez = b[c + NX] + h[c + NX] - b[c - NX] - h[c - NX]; let add = 0;
      if (sp > .25) { const gr = -(a * ex + v * ez) / (sp * 2 * DX) - (H < .3 ? .03 : 0); if (gr > .062) add = (gr - .062) * 30 * Math.min(1, sp); if (H < .05 && sp > .55 && b[c] > -.1) add += .9 * (sp - .55); }
      F[c] = Math.min(1.25, F[c] * (b[c] > -.12 ? dk2 : dk) + add * dt);
    }
    for (let c = 0, l = .72; c < h.length; c++) if (h[c] > .3 && h[c] + b[c] > l) { const d = (h[c] + b[c] - l) * .2; h[c] -= d; sea -= d; }   // 盛り上がりすぎは崩す
    // 潮：総量が基準から離れたら、深いところ全体でゆっくり戻す（目に見えない速さ）
    let V = 0; for (let c = 0; c < h.length; c++) V += h[c]; this.V0 = this.V0 || V; const off = this.off = V - this.V0, lim = 150; if (Math.abs(off) > lim) { let n = 0; for (let c = 0; c < h.length; c++) if (h[c] > .2) n++; const d = clamp(-(off - Math.sign(off) * lim) / Math.max(1, n) * .02, -.0008, .0008); for (let c = 0; c < h.length; c++) if (h[c] > .2) { h[c] += d; sea += d; } }
    this.ledger.sea += sea * DX * DX; this.ledger.sand += sand * DX * DX;
  }
  /** GPU へ渡す並びに詰める */
  pack() {
    const { h, b, f, w, u, texA: A, texB: B, D: [d0, d1, d2, d3] } = this, n = NX * NZ;
    for (let c = 0, k = 0; c < n; c++, k += 4) { A[k] = h[c]; A[k + 1] = h[c] + b[c]; A[k + 2] = f[c]; A[k + 3] = w[c]; B[k] = d0[c]; B[k + 1] = d1[c]; B[k + 2] = d2[c]; B[k + 3] = d3[c]; }
    for (let c = 0; this.hole && c < n; c++) if (this.hole[c]) { A[c * 4] = 0; A[c * 4 + 1] = .3; }
    for (const c of this.solid) { A[c * 4] = 0; A[c * 4 + 1] = .02; }
    for (const c of this.solid) { let n = 0, e = 0, hh = 0, ff = 0; for (const q of [c - 1, c + 1, c - NX, c + NX, c - NX - 1, c - NX + 1, c + NX - 1, c + NX + 1]) if (h[q] > .004 && b[q] < .5) { n++; e += h[q] + b[q]; hh += h[q]; ff += f[q]; } A[c * 4 + 2] = n ? ff / n * .6 : 0; if (n) { A[c * 4] = hh / n; A[c * 4 + 1] = e / n; } }
  }
  /** 物を置いて水をよけさせる */
  block(x, z, r, y, hole) { this.hole = this.hole || new Uint8Array(NX * NZ); for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const X = X0 + (i + .5) * DX - x, Z = Z0 + (j + .5) * DX - z, c = j * NX + i; if (X * X + Z * Z < r * r && this.b[c] < y) { this.b[c] = this.b0[c] = y; this.h[c] = 0; if (hole) this.hole[c] = 1; } } this.findSolid(); }
  findSolid() { this.wall = this.wall || new Uint8Array(NX * NZ); for (let c = 0; c < this.b.length; c++) if (this.b[c] >= .85) this.wall[c] = 1;
    for (let r = 0; r < 4; r++) for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const c = j * NX + i, w = this.wall; if (!w[c] && w[c - 1] + w[c + 1] + w[c - NX] + w[c + NX] >= 3) { w[c] = 1; this.b[c] = this.b0[c] = 2.5; this.h[c] = 0; } }   // 袋小路は埋める
    this.solid = []; for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const c = j * NX + i; if (this.b[c] > beach(X0 + (i + .5) * DX, Z0 + (j + .5) * DX) + .14 || this.wall[c]) if (!(this.hole && this.hole[c])) this.solid.push(c); } }
}

/** 着水の輪。普通の2次元波動方程式 */
export class Ripples {
  constructor(nx, nz, x0, z0, dx, c = 1.7, damp = .986) { Object.assign(this, { nx, nz, x0, z0, dx, c, damp }); this.a = new Float32Array(nx * nz); this.p = new Float32Array(nx * nz); this.e = 0; }
  drop(x, z, r, amp) {
    const { nx, nz, x0, z0, dx, a } = this, R = Math.ceil(r * 2 / dx), ci = Math.round((x - x0) / dx), cj = Math.round((z - z0) / dx); if (ci < 1 || cj < 1 || ci > nx - 2 || cj > nz - 2) return;
    for (let j = Math.max(1, cj - R); j <= Math.min(nz - 2, cj + R); j++) for (let i = Math.max(1, ci - R); i <= Math.min(nx - 2, ci + R); i++) { const X = x0 + i * dx - x, Z = z0 + j * dx - z, q = (X * X + Z * Z) / (r * r); if (q < 5) a[j * nx + i] += amp * (1 - q) * Math.exp(-q); }
    this.e = 1;
  }
  step(dt) {
    if (this.e < 1e-4) return; const { nx, nz, a, p, damp } = this, k = Math.min(.45, (this.c * dt / this.dx) ** 2); let m = 0;
    for (let j = 1; j < nz - 1; j++) { let c = j * nx + 1; for (let i = 1; i < nx - 1; i++, c++) { const v = a[c], l = a[c - 1] + a[c + 1] + a[c - nx] + a[c + nx] - 4 * v, n = (v + (v - p[c]) * damp + k * l) * .9992; p[c] = n; if (n > m) m = n; } }
    this.a = p; this.p = a; this.e = m;
  }
}

/** 岩の水たまり。水量 V を数字で持ち、縁を越えた分だけ堰の式で流れ出す */
export class Pool {
  constructor(x, y, z, rx, rz, cap, lip, to) { Object.assign(this, { x, y, z, rx, rz, cap, lip, to }); this.V = cap * .16; this.out = 0; this.got = 0; this.spilled = 0; this.foam = 0; this.rip = new Ripples(40, 40, x - rx * 1.3, z - rz * 1.3, rx * 2.6 / 39, 1.25, .975); }
  get fill() { return this.V / this.cap; }
  get level() { const f = this.V / this.cap; return this.y - .47 + .47 * Math.min(1, f) ** .62 + Math.max(0, f - 1) * .30; }
  inside(x, z, k = 1) { const a = (x - this.x) / (this.rx * k), b = (z - this.z) / (this.rz * k); return a * a + b * b < 1; }
  step(dt) { const head = Math.max(0, this.fill - 1); this.out = head > 0 ? 1.5 * Math.pow(head, 1.5) * this.cap * 4 + .02 * this.cap * (head > .002 ? 1 : 0) : 0; const d = Math.min(this.V, this.out * dt); this.V -= d; this.spilled += d; this.foam *= Math.exp(-dt * .5); this.rip.step(dt); return d; }
}

/** 空中の水。固定長の配列で使い回す */
export class Drops {
  constructor(max = 1100) { this.max = max; this.n = 0; this.p = new Float32Array(max * 3); this.v = new Float32Array(max * 3); this.s = new Float32Array(max); this.vol = new Float32Array(max); this.k = new Uint8Array(max); this.life = new Float32Array(max); this.air = 0; }
  emit(x, y, z, vx, vy, vz, s, vol = 0, kind = 0, life = 6) { if (this.n >= this.max) return false; const i = this.n++; this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z; this.v[i * 3] = vx; this.v[i * 3 + 1] = vy; this.v[i * 3 + 2] = vz; this.s[i] = s; this.vol[i] = vol; this.k[i] = kind; this.life[i] = life; return true; }
  kill(i) { const m = --this.n; if (i === m) return; for (let a = 0; a < 3; a++) { this.p[i * 3 + a] = this.p[m * 3 + a]; this.v[i * 3 + a] = this.v[m * 3 + a]; } this.s[i] = this.s[m]; this.vol[i] = this.vol[m]; this.k[i] = this.k[m]; this.life[i] = this.life[m]; }
  /** hit(i,x,y,z,vy) が true を返したら消える */
  step(dt, hit) {
    const { p, v, k, life, s } = this;
    for (let i = this.n - 1; i >= 0; i--) {
      const a = i * 3; life[i] -= dt; if (life[i] <= 0) { this.kill(i); continue; }
      if (k[i] === 1) { v[a] *= .965; v[a + 1] = v[a + 1] * .965 - 1.1 * dt; v[a + 2] *= .965; s[i] += dt * .35; } else v[a + 1] -= 8.2 * dt;
      p[a] += v[a] * dt; p[a + 1] += v[a + 1] * dt; p[a + 2] += v[a + 2] * dt; if (k[i] !== 1 && hit(i, p[a], p[a + 1], p[a + 2], v[a + 1])) this.kill(i);
    }
  }
}
