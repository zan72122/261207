// 広がるスカート：粗い輪の布（32×9点）。釣鐘の形へ戻る力＋脚・地面・鹿の背で押される。描くときだけ細かく補間してひだを付ける。
import { groundH, ss, lerp } from './terrain.js';
export const NU = 32, NV = 9, WY = .600, LEN = .385;
export const bell = s => .070 + .050 * Math.min(1, s * 4) ** .8 + .135 * s ** .85;                     // 段ごとの半径
export class Skirt {
  constructor() { const n = NU * NV; this.p = new Float32Array(n * 3); this.q = new Float32Array(n * 3); this.cap = []; this.first = true; this.drop = 0; this.fl = 0; }
  rest(M, u, v, o) { const s = v / (NV - 1), a = u / NU * Math.PI * 2, f = this.fl, r = lerp(bell(s), .075 + s * LEN * (.80 + .12 * Math.cos(a * 2)), f), x = Math.cos(a) * r, y = WY - .5 - s * LEN * lerp(1 - .10 * s * Math.max(0, Math.cos(a)), .09 + .46 * s * Math.sin(a) ** 2, f), z = Math.sin(a) * r, e = M.elements; o[0] = e[0] * x + e[4] * y + e[8] * z + e[12]; o[1] = e[1] * x + e[5] * y + e[9] * z + e[13]; o[2] = e[2] * x + e[6] * y + e[10] * z + e[14]; return o; }
  reset(M) { const o = [0, 0, 0]; for (let v = 0; v < NV; v++) for (let u = 0; u < NU; u++) { this.rest(M, u, v, o); const i = (v * NU + u) * 3; for (let c = 0; c < 3; c++) this.p[i + c] = this.q[i + c] = o[c]; } this.first = false; }
  // M: 骨盤の行列（静立で原点 y=.5） cap: [ax,ay,az,ra,bx,by,bz,rb]
  step(M, cap, dt, wind = [0, 0], grd = true) {
    if (this.first) this.reset(M); const { p, q } = this, o = [0, 0, 0], n = Math.max(1, Math.round(dt * 90)), h = dt / n; if (!(dt > 0)) return;
    for (let st = 0; st < n; st++) {
      const dr = Math.exp(-3.2 * h); for (let v = 0; v < NV; v++) for (let u = 0; u < NU; u++) { const i = (v * NU + u) * 3; this.rest(M, u, v, o); if (v === 0) { const f = 1 / (n - st); for (let c = 0; c < 3; c++) { p[i + c] += (o[c] - p[i + c]) * f; q[i + c] = p[i + c]; } continue; } const s = v / (NV - 1), k = Math.min(.9, (190 - (130 - 40 * this.fl) * s) * h * h * 6); for (let c = 0; c < 3; c++) { const w = p[i + c] - q[i + c]; q[i + c] = p[i + c]; p[i + c] += w * dr + (o[c] - p[i + c]) * k + (c === 0 ? wind[0] : c === 2 ? wind[1] : -2.2) * h * h * s; } }
      for (let it = 0; it < 3; it++) {
        for (let v = 1; v < NV; v++) { const s = v / (NV - 1), L = LEN / (NV - 1) * 1.04, C = 2 * bell(s) * Math.sin(Math.PI / NU); for (let u = 0; u < NU; u++) { const a = (v * NU + u) * 3; this.link(a - NU * 3, a, L, v === 1 ? 0 : .5, v === 1 ? 1 : .5); this.link(a, (v * NU + (u + 1) % NU) * 3, C, .3 + .2 * this.fl, .3 + .2 * this.fl); } }
        for (let v = 1; v < NV; v++) for (let u = 0; u < NU; u++) { const i = (v * NU + u) * 3; let x = p[i], y = p[i + 1], z = p[i + 2]; for (const c of cap) { const dx = c[4] - c[0], dy = c[5] - c[1], dz = c[6] - c[2]; let t = ((x - c[0]) * dx + (y - c[1]) * dy + (z - c[2]) * dz) / (dx * dx + dy * dy + dz * dz + 1e-9); t = t < 0 ? 0 : t > 1 ? 1 : t; const X = x - c[0] - dx * t, Y = y - c[1] - dy * t, Z = z - c[2] - dz * t, r = c[3] + (c[7] - c[3]) * t, l2 = X * X + Y * Y + Z * Z; if (l2 < r * r) { const m = r / (Math.sqrt(l2) || 1e-6); x = c[0] + dx * t + X * m; y = c[1] + dy * t + Y * m; z = c[2] + dz * t + Z * m; } } if (grd && v > NV - 4) { const g = groundH(x, z) + .02; if (y < g) y = g; } p[i] = x; p[i + 1] = y; p[i + 2] = z; }
      }
    }
  }
  link(a, b, L, wa, wb) { const p = this.p, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-9, m = (l - L) / l; p[a] += x * m * wa; p[a + 1] += y * m * wa; p[a + 2] += z * m * wa; p[b] -= x * m * wb; p[b + 1] -= y * m * wb; p[b + 2] -= z * m * wb; }
}
// 補間して描画用の細かい面へ（U×V）。pl:ひだの深さ, v0..v1: 使う段の範囲, off: 内側へのずらし
export function drape(sk, P, N, U, W, { v0 = 0, v1 = 1, pl = .012, np = 16, off = 0, ex = 0 } = {}) {
  const p = sk.p, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); const row = drape.r ||= new Float32Array(NU * 3);
  for (let j = 0; j < W; j++) { const s = lerp(v0, v1, j / (W - 1)), f = Math.min(NV - 1.0001, Math.max(0, s * (NV - 1))), k = Math.min(NV - 2, f | 0), t = s * (NV - 1) - k; for (let i = 0; i < NU * 3; i++) { const g = r => p[Math.max(0, Math.min(NV - 1, r)) * NU * 3 + i]; row[i] = t > 1 ? g(k + 1) + (g(k + 1) - g(k)) * (t - 1) : cr(g(k - 1), g(k), g(k + 1), g(k + 2), t); } let cx = 0, cz = 0; for (let i = 0; i < NU; i++) { cx += row[i * 3]; cz += row[i * 3 + 2]; } cx /= NU; cz /= NU;
    for (let i = 0; i < U; i++) { const x = i / (U - 1) * NU, a = Math.floor(x), t2 = x - a, I = q => ((q % NU) + NU) % NU * 3, o = (j * U + i) * 3; for (let c = 0; c < 3; c++) P[o + c] = cr(row[I(a - 1) + c], row[I(a) + c], row[I(a + 1) + c], row[I(a + 2) + c], t2); const dx = P[o] - cx, dz = P[o + 2] - cz, l = Math.hypot(dx, dz) || 1, th = i / (U - 1) * Math.PI * 2, w = pl * ss(0, .25, s) * (.35 + .65 * s) * (Math.cos(th * np + .6 * Math.sin(th * 3)) + .25 * Math.cos(th * np * 2 + 1)) - off * ss(1.0, .95, s) + ex * ss(.97, 1.08, s) * 1.6 * Math.cos(th * 52); P[o] += dx / l * w; P[o + 2] += dz / l * w; } }
  for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) { const o = (j * U + i) * 3, a = (j * U + (i ? i - 1 : U - 2)) * 3, b = (j * U + (i < U - 1 ? i + 1 : 1)) * 3, c = (Math.max(0, j - 1) * U + i) * 3, d = (Math.min(W - 1, j + 1) * U + i) * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; N[o] = x / l; N[o + 1] = y / l; N[o + 2] = z / l; }
}
