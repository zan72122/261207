// スカートの布：輪×段の格子を Verlet＋距離拘束で解く。腰の輪だけが骨盤に留まり、残りは脚・地面・鹿との衝突で決まる。
import { groundH, pushOut } from './terrain.js';
export class Skirt {
  // ring(θ)->[x,y,z] 腰の輪（静立座標）
  constructor(ring, { NU = 96, NV = 30, len = .955, flare = .39 } = {}) {
    this.NU = NU; this.NV = NV; this.len = len; const n = this.n = NU * NV; this.p = new Float64Array(n * 3); this.q = new Float64Array(n * 3); this.ds = len / (NV - 1); this.ring = ring; this.r = new Float64Array(NV); this.r0 = 0;
    for (let u = 0; u < NU; u++) { const a = ring[u], b = ring[(u + 1) % NU]; this.r0 += Math.hypot(a[0] - b[0], a[2] - b[2]); } this.r0 /= Math.PI * 2;
    for (let v = 0; v < NV; v++) { const s = v / (NV - 1); this.r[v] = this.r0 * (1 + .55 * Math.min(1, s * 5)) + flare * s ** .92; }     // 段ごとの布の円周（ギャザーで早めに広がる）
    this.lf = Float64Array.from({ length: NU }, (_, u) => 1 - .06 * Math.max(0, Math.cos((u + .5) / NU * Math.PI * 2)) ** 1.5); this.du = Array.from(this.r, r => 2 * r * Math.sin(Math.PI / NU)); this.pin = new Float64Array(NU * 3); this.pinP = null; this.cap = []; this.capP = []; this.ax = null; this.wind = [0, 0, 0];
  }
  // 初期形：釣鐘＋ひだ
  reset(M) { const { NU, NV, p, q } = this, e = M.elements; this.setPin(M); for (let v = 0; v < NV; v++) for (let u = 0; u < NU; u++) { const s = v / (NV - 1), w = this.ring[u], a = u / NU * Math.PI * 2, R = Math.hypot(w[0] - .0, w[2]), k = 1 + (s * .23 / R) * (1 + .13 * Math.cos(a * 14 + s) * s), x = w[0] * k, y = w[1] - s * this.len * this.lf[u] * .97, z = w[2] * k, i = (v * NU + u) * 3; p[i] = q[i] = e[0] * x + e[4] * y + e[8] * z + e[12]; p[i + 1] = q[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; p[i + 2] = q[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; } this.pinP = null; this.capP = []; }
  setPin(M) { const e = M.elements, { NU, pin } = this; for (let u = 0; u < NU; u++) { const [x, y, z] = this.ring[u]; pin[u * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; pin[u * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pin[u * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; } }
  // cap: [ax,ay,az,ra,bx,by,bz,rb]  dt は1描画分、sub 分割
  step(M, cap, dt, sub = 2, iters = this.it || 7) {
    const { NU, NV, p, q, n } = this; this.setPin(M); const P1 = Float64Array.from(this.pin), P0 = this.pinP || P1, C0 = this.capP.length === cap.length ? this.capP : cap, h = dt / sub, g = 9.81 * h * h, dr = Math.exp(-1.5 * h), dw = 1 - dr;
    for (let s = 1; s <= sub; s++) {
      const f = s / sub; for (let i = NU * 3; i < n * 3; i += 3) { for (let c = 0; c < 3; c++) { const v = p[i + c] - q[i + c]; q[i + c] = p[i + c]; p[i + c] += v * dr + this.wind[c] * dw * h; } p[i + 1] -= g; }
      for (let i = 0; i < NU * 3; i++) p[i] = q[i] = P0[i] + (P1[i] - P0[i]) * f;
      const cp = cap.map((c, k) => c.map((x, j) => C0[k][j] + (x - C0[k][j]) * f));
      this.bulge(cp); for (let it = 0; it < iters; it++) { this.solve(it); if (it % 2 || it === iters - 1) this.collide(cp, it === iters - 1); }
    } this.pinP = P1; this.capP = cap.map(c => [...c]);
  }
  solve() {
    const { NU, NV, p, ds, du } = this; const con = (a, b, L, k, wa) => { a *= 3; b *= 3; const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-9, m = (l - L) / l * k, ka = wa ? 0 : .5, kb = wa ? 1 : .5; p[a] += x * m * ka; p[a + 1] += y * m * ka; p[a + 2] += z * m * ka; p[b] -= x * m * kb; p[b + 1] -= y * m * kb; p[b + 2] -= z * m * kb; };
    for (let v = 1; v < NV; v++) { const o = v * NU, hem = Math.max(0, (v - NV + 11) / 10), L = du[v], sh = Math.hypot(ds, (du[v] + du[v - 1]) / 2); for (let u = 0; u < NU; u++) { const u1 = (u + 1) % NU, dv = ds * this.lf[u]; con(o - NU + u, o + u, dv, .98, v === 1); con(o + u, o + u1, L, .9); con(o - NU + u, o + u1, sh, .22, v === 1); con(o - NU + u1, o + u, sh, .22, v === 1); con(o + u, o + (u + 2) % NU, L * 1.97, .22 + .30 * hem); if (hem) con(o + u, o + (u + 4) % NU, L * 3.86, .30 * hem); if (v > 1) con(o - 2 * NU + u, o + u, dv * 2, .24 + .4 * hem, v === 2); if (hem) con(o - 4 * NU + u, o + u, dv * 4, .4 * hem); } }
  }
  // 脚に押される分を、膝の一点ではなく「重ね着のペチコートが丸ごとたわむ」形で受ける：段ごとの張り出し量を上下に広げてならし、左右へは cos² で薄める
  bulge(cap) {
    const { NU, NV, p, ax } = this; if (!ax) return; const B = this.bg ||= [0, 1].map(() => new Float64Array(NV * 3)); for (let l = 0; l < 2; l++) { const a = cap[l * 2], b = cap[l * 2 + 1], E = new Float64Array(NV), D = new Float64Array(NV * 2), o = B[l].fill(0); if (!a) continue;
      for (let v = 1; v < NV; v++) { let y = 0; for (let u = 0; u < NU; u += 4) y += p[(v * NU + u) * 3 + 1]; y /= NU / 4; const s = v / (NV - 1), c = y > a[5] ? a : b, t = Math.max(0, Math.min(1, (c[1] - y) / (c[1] - c[5] + 1e-6))), X = c[0] + (c[4] - c[0]) * t - ax[0] - (ax[3] - ax[0]) * s, Z = c[2] + (c[6] - c[2]) * t - ax[2] - (ax[5] - ax[2]) * s, r = Math.hypot(X, Z) || 1e-6; E[v] = Math.max(0, r + .086 - this.petti(s)); D[v * 2] = X / r; D[v * 2 + 1] = Z / r; }
      for (let v = 1; v < NV; v++) { let e = 0, W = 0, X = 0, Z = 0; for (let k = -9; k <= 9; k++) { const j = v + k; if (j < 1 || j >= NV) continue; let m = 0; for (let i = -4; i <= 4; i++) m = Math.max(m, E[Math.max(1, Math.min(NV - 1, j + i))]); const w = Math.exp(-((k / 4.6) ** 2)); e += w * m; W += w; X += w * m * D[j * 2]; Z += w * m * D[j * 2 + 1]; } const l = Math.hypot(X, Z); if (l > 1e-9) { o[v * 3] = X / l; o[v * 3 + 1] = Z / l; o[v * 3 + 2] = e / W; } } }
  }
  collide(cap, last) {
    const { NU, NV, p, q, ax } = this;
    for (let v = 1; v < NV; v++) { const s = v / (NV - 1); for (let u = 0; u < NU; u++) { const i = (v * NU + u) * 3; let x = p[i], y = p[i + 1], z = p[i + 2];
      for (const c of cap) { const dx = c[4] - c[0], dy = c[5] - c[1], dz = c[6] - c[2]; let t = ((x - c[0]) * dx + (y - c[1]) * dy + (z - c[2]) * dz) / (dx * dx + dy * dy + dz * dz + 1e-12); t = t < 0 ? 0 : t > 1 ? 1 : t; const X = x - c[0] - dx * t, Y = y - c[1] - dy * t, Z = z - c[2] - dz * t, r = c[3] + (c[7] - c[3]) * t, l2 = X * X + Y * Y + Z * Z; if (l2 < r * r) { const l = Math.sqrt(l2) || 1e-6, k = r / l; x = c[0] + dx * t + X * k; y = c[1] + dy * t + Y * k; z = c[2] + dz * t + Z * k; if (last) { q[i] += (x - q[i]) * .25; q[i + 2] += (z - q[i + 2]) * .25; } } }
      if (this.plane) { const P = this.plane, d = (x - P[0]) * P[2] + (z - P[1]) * P[3] - P[4]; if (d < 0) { x -= P[2] * d; z -= P[3] * d; } }   // 鹿の脇腹・脚の外側の面。布を横へだけ押すので、上がる脚に裾が引っ掛からない
      if (ax) { const bx = ax[0] + (ax[3] - ax[0]) * s, bz = ax[2] + (ax[5] - ax[2]) * s, X = x - bx, Z = z - bz, r = Math.hypot(X, Z) || 1e-6; let e = 0; for (const B of this.bg) { const c = (X * B[v * 3] + Z * B[v * 3 + 1]) / r; if (c > 0) e = Math.max(e, B[v * 3 + 2] * c * c); } const m = this.petti(s) + e; if (r < m) { const k = .24 * (m / r - 1); x += X * k; z += Z * k; } }
      if (v > NV - 15) { const o = pushOut(x, y, z, .030); if (o) { x = o[0]; y = o[1]; z = o[2]; if (last) { q[i] = x - (x - q[i]) * .4; q[i + 1] = y - (y - q[i + 1]) * .4; q[i + 2] = z - (z - q[i + 2]) * .4; } } const h = groundH(x, z) + .022; if (y < h) { y = h; if (last) { q[i] = x - (x - q[i]) * .3; q[i + 2] = z - (z - q[i + 2]) * .3; } } } p[i] = x; p[i + 1] = y; p[i + 2] = z; } }
  }
  petti(s) { return .115 + .085 * Math.min(1, s * 2.6) + .225 * s + .020 * Math.sin(Math.PI * s); }                    // 下に重ねたペチコートの張り（釣鐘の最小半径）
}
