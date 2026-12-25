// スカートの布：籠 24×8 の節を、水の中の布として動かす（伸びない・脚と手に押される・床の下へ行かない・持ち上げた手に付いてくる）。節の動きがそのままスカートの骨になる
import { Vector3, Quaternion } from 'three';
import { clamp, sm } from './body.js';
const PI = Math.PI, TAU = PI * 2, V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
export const GRIP = { a: .098, b: .37 };      // 手でつまむ所（まわり・上から）
export class Skirt {
  constructor(rest, hip0, na, nb) {
    this.na = na; this.nb = nb; this.n = na * nb; this.rest = rest; this.hip0 = hip0; const n = this.n; this.X = new Float32Array(n * 3); this.Y = new Float32Array(n * 3); this.G = new Float32Array(n * 3); this.mat = new Float32Array(n * 16); this.lift = 0; this.ok = false; this.F0 = new Float32Array(n * 9); this.R = new Float32Array(n * 3); rest.forEach((p, i) => p.toArray(this.R, i * 3)); this.frames(this.R, this.F0);
    this.om = Array.from({ length: nb }, (_, j) => [60, 26, 15, 11, 9, 8, 7.2, 6.6][j]); const E = [], id = (i, j) => ((i + na) % na) * nb + j, L = (a, b) => rest[a].distanceTo(rest[b]), add = (a, b, s, c) => E.push([a, b, L(a, b), s, c]);
    for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { if (j < nb - 1) add(id(i, j), id(i, j + 1), .9, .10); add(id(i, j), id(i + 1, j), .5, .06); if (j < nb - 1) { add(id(i, j), id(i + 1, j + 1), .18, .03); add(id(i + 1, j), id(i, j + 1), .18, .03); } if (j < nb - 2) add(id(i, j), id(i, j + 2), .0, .10); } this.E = E;
    // 根もとの重み：上の 2 段は腰に付く
    this.inv = Array.from({ length: n }, (_, k) => [0, .30, .85, 1, 1, 1, 1, 1][k % nb]);
    this.dir = rest.map(p => { const x = p.x - hip0.x, z = p.z - hip0.z, l = Math.hypot(x, z) || 1; return [x / l, z / l]; }); this.sup = new Float32Array(n);
  }
  // 布の節の目標（体の座標）。lift=持ち上げ 0..1
  goal(a, b, r0, lift, o) {
    o.copy(r0); if (lift > 0) { const ph = Math.abs(((a + .5) % 1) - .5) * TAU, h = GRIP.a * TAU, f = ph < h ? 1 - .13 * (1 - (ph / h) ** 2) : .16 + .84 * Math.cos((ph - h) / (PI - h) * PI / 2) ** 2, up = .335 * f * lift, s = sm(.02, GRIP.b, b), g = b < GRIP.b ? Math.sin(PI * b / GRIP.b) : 0, dn = b > GRIP.b ? (b - GRIP.b) / (1 - GRIP.b) : 0; o.y += up * s; const l = Math.hypot(o.x, o.z) || 1, ux = o.x / l, uz = o.z / l, bulge = .045 * g * f * lift - .11 * dn * f * lift; o.x += ux * bulge; o.z += uz * bulge + .05 * s * f * lift * Math.max(0, Math.cos(ph)); }
    return o;
  }
  // 手がつまむ点（体の座標、腰の動きこみ）
  grip(side, B, lift, o) { const a = side > 0 ? GRIP.a : 1 - GRIP.a, x = a * this.na, i = Math.floor(x), f = x - i, y = GRIP.b * (this.nb - 1), j = Math.floor(y), g = y - j, id = (p, q) => this.rest[(p % this.na) * this.nb + q], r = V().addScaledVector(id(i, j), (1 - f) * (1 - g)).addScaledVector(id(i + 1, j), f * (1 - g)).addScaledVector(id(i, j + 1), (1 - f) * g).addScaledVector(id(i + 1, j + 1), f * g); this.goal(a, GRIP.b, r, lift, o); return o.sub(this.hip0).applyQuaternion(this.soft(B, GRIP.b)).add(B.H); }
  soft(B, b) { return (this._q ||= new Quaternion()).copy(B.qh).slerp(this._i ||= new Quaternion(), .25 + .5 * b); }
  // caps=[ax,ay,az,bx,by,bz,ra,rb]…（世界）。r=体の根もと
  step(dt, B, r, o) {
    const { na, nb, n, X, Y, G, E } = this, s = Math.sin(r.yaw), c = Math.cos(r.yaw), T = o.T, lift = this.lift = o.lift || 0, t = this._t ||= V(), qs = []; for (let j = 0; j < nb; j++) qs.push(this.soft(B, j / (nb - 1)).clone());
    for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const k = i * nb + j, b = j / (nb - 1), a = i / na; this.goal(a, b, this.rest[k], lift, t).sub(this.hip0).applyQuaternion(qs[j]).add(B.H); const an = a * TAU, wv = (.35 * Math.sin(an * 5 + T * 1.7) + .5 * Math.sin(an * 3 - T * 1.15 + 2)) * .022 * b * b; t.x += Math.sin(an) * wv; t.z += Math.cos(an) * wv; G[k * 3] = r.x + t.x * c + t.z * s; G[k * 3 + 1] = r.y + t.y; G[k * 3 + 2] = r.z - t.x * s + t.z * c; }
    if (!this.ok || Math.hypot(X[0] - G[0], X[1] - G[1], X[2] - G[2]) > .8) { X.set(G); Y.set(G); this.ok = true; }
    const sp = o.spin || 0, sub = dt > .024 ? 3 : 2, h = dt / sub; if (h < 1e-5) return this.out(r); const drag = Math.exp(-4.2 * h), caps = o.caps || []; const Ox = r.x + B.H.x * c + B.H.z * s, Oz = r.z - B.H.x * s + B.H.z * c; this.supp(X, o.pts || [], Ox, Oz, s, c);
    for (let q = 0; q < sub; q++) {
      const u = (q + 1) / sub;
      for (let k = 0; k < n; k++) { const j = k % nb, w = this.inv[k], a = k * 3; if (!w) { for (let d = 0; d < 3; d++) { Y[a + d] = X[a + d]; X[a + d] += (G[a + d] - X[a + d]) * (q === sub - 1 ? 1 : 1 / (sub - q)); } continue; } const om = this.om[j] * (lift > .02 ? 1 + 1.2 * lift : 1), z = Math.min(.95, om * om * h * h), dm = Math.min(.5, 1.5 * om * h * .35); for (let d = 0; d < 3; d++) { const x = X[a + d]; let v = (x - Y[a + d]) * drag; v = clamp(v, -.12, .12); Y[a + d] = x; X[a + d] = x + v * (1 - dm * .4) + (G[a + d] - x) * z; } X[a + 1] -= .25 * h * h; if (sp) { const dx = X[a] - r.x, dz = X[a + 2] - r.z, l = Math.hypot(dx, dz) || 1, f = Math.min(sp * sp, 40) * l * .30 * h * h * (j / nb); X[a] += dx / l * f; X[a + 2] += dz / l * f; X[a + 1] += f * .35; } }
      for (let it = 0; it < 4; it++) {
        for (const [a, b, L, ks, kc] of E) { const wa = this.inv[a], wb = this.inv[b], ws = wa + wb; if (!ws) continue; const p = a * 3, e = b * 3, dx = X[e] - X[p], dy = X[e + 1] - X[p + 1], dz = X[e + 2] - X[p + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, df = l - L, k = df > 0 ? ks : kc * (1 - .8 * lift); if (!k) continue; const f = df / l * k / ws, fa = f * wa, fb = f * wb; X[p] += dx * fa; X[p + 1] += dy * fa; X[p + 2] += dz * fa; X[e] -= dx * fb; X[e + 1] -= dy * fb; X[e + 2] -= dz * fb; }
        if (o.pins) for (const [side, pt, w] of o.pins) { const x = (side > 0 ? GRIP.a : 1 - GRIP.a) * na, i = Math.floor(x), f = x - i, y = GRIP.b * (nb - 1), j = Math.floor(y), g = y - j, N = [[i, j, (1 - f) * (1 - g)], [i + 1, j, f * (1 - g)], [i, j + 1, (1 - f) * g], [i + 1, j + 1, f * g]].map(([a, b, m]) => [((a % na) * nb + b) * 3, m]); let cx = 0, cy = 0, cz = 0, m2 = 0; for (const [a, m] of N) { cx += X[a] * m; cy += X[a + 1] * m; cz += X[a + 2] * m; m2 += m * m; } const ex = (pt.x - cx) * w / m2, ey = (pt.y - cy) * w / m2, ez = (pt.z - cz) * w / m2; for (const [a, m] of N) { X[a] += ex * m; X[a + 1] += ey * m; X[a + 2] += ez * m; } }
        // 脚：両脚を包む張った布になるように、節ごとの向きへ「脚のいちばん外」まで押し出す（すき間から脚が抜けない）
        for (let k = 0; k < n; k++) { const h = this.sup[k]; if (h <= 0) continue; const a = k * 3, d = this.dir[k], dx = d[0] * c + d[1] * s, dz = -d[0] * s + d[1] * c, e = h - (X[a] - Ox) * dx - (X[a + 2] - Oz) * dz; if (e > 0) { const f = Math.min(e, .05) * (k % nb === 1 ? .5 : .92); X[a] += dx * f; X[a + 2] += dz * f; } }
        for (const C of caps) for (let k = 0; k < n; k++) { if (k % nb < (C[8] || 2)) continue; const a = k * 3, bx = C[3] - C[0], by = C[4] - C[1], bz = C[5] - C[2]; let u = ((X[a] - C[0]) * bx + (X[a + 1] - C[1]) * by + (X[a + 2] - C[2]) * bz) / (bx * bx + by * by + bz * bz + 1e-9); u = clamp(u, 0, 1); const dx = X[a] - C[0] - bx * u, dy = (X[a + 1] - C[1] - by * u), dz = X[a + 2] - C[2] - bz * u, R = C[6] + (C[7] - C[6]) * u, d2 = dx * dx + dy * dy + dz * dz; if (d2 < R * R) { const d = Math.sqrt(d2) || 1e-4, f = (R - d) / d * .8; X[a] += dx * f; X[a + 1] += dy * f * (C[9] || .45); X[a + 2] += dz * f; } }
        if (it & 1) for (let i = 0; i < na; i++) for (let j = 4; j < nb; j++) { const a = (i * nb + j) * 3, y = Math.min(o.ground(X[a], X[a + 2]), r.y + .05) + .008 + (nb - 1 - j) * .012; if (X[a + 1] < y) { const d = Math.min(y - X[a + 1], .06); X[a + 1] += d; Y[a] += (X[a] - Y[a]) * .15; Y[a + 2] += (X[a + 2] - Y[a + 2]) * .15; } }
      }
    }
    return this.out(r);
  }
  supp(X, P, Ox, Oz, s, c) { const { n, nb, sup, dir } = this; for (let k = 0; k < n; k++) { sup[k] = 0; if (k % nb < 1) continue; const d = dir[k], dx = d[0] * c + d[1] * s, dz = -d[0] * s + d[1] * c, y = X[k * 3 + 1]; let m = 0; for (const p of P) { const u = (y - p[1]) / .12, w = 1 - u * u; if (w <= 0) continue; const v = (p[0] - Ox) * dx + (p[2] - Oz) * dz + p[3] * Math.sqrt(w); if (v > m) m = v; } sup[k] = m; } }
  frames(X, F) { const { na, nb } = this; for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const a = ((i + 1) % na * nb + j) * 3, b = ((i + na - 1) % na * nb + j) * 3, c = (i * nb + Math.min(j + 1, nb - 1)) * 3, d = (i * nb + Math.max(j - 1, 0)) * 3; let ux = X[a] - X[b], uy = X[a + 1] - X[b + 1], uz = X[a + 2] - X[b + 2], vx = X[c] - X[d], vy = X[c + 1] - X[d + 1], vz = X[c + 2] - X[d + 2]; let l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l; const e = vx * ux + vy * uy + vz * uz; vx -= ux * e; vy -= uy * e; vz -= uz * e; l = Math.hypot(vx, vy, vz) || 1; vx /= l; vy /= l; vz /= l; const o = (i * nb + j) * 9; F[o] = ux; F[o + 1] = uy; F[o + 2] = uz; F[o + 3] = vx; F[o + 4] = vy; F[o + 5] = vz; F[o + 6] = uy * vz - uz * vy; F[o + 7] = uz * vx - ux * vz; F[o + 8] = ux * vy - uy * vx; } return F; }
  // 節の位置と向き → 骨の行列（体の座標）
  out(r) {
    const { n, X, F0, R, mat: M } = this, s = Math.sin(r.yaw), c = Math.cos(r.yaw), L = this._L ||= new Float32Array(n * 3), F = this._F ||= new Float32Array(n * 9); for (let k = 0; k < n; k++) { const a = k * 3, dx = X[a] - r.x, dz = X[a + 2] - r.z; L[a] = dx * c - dz * s; L[a + 1] = X[a + 1] - r.y; L[a + 2] = dx * s + dz * c; } this.frames(L, F);
    for (let k = 0; k < n; k++) { const f = k * 9, o = k * 16, a = k * 3; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[o + j * 4 + i] = F[f + i] * F0[f + j] + F[f + 3 + i] * F0[f + 3 + j] + F[f + 6 + i] * F0[f + 6 + j]; M[o + 3] = M[o + 7] = M[o + 11] = 0; M[o + 15] = 1; for (let i = 0; i < 3; i++) M[o + 12 + i] = L[a + i] - (M[o + i] * R[a] + M[o + 4 + i] * R[a + 1] + M[o + 8 + i] * R[a + 2]); } return M;
  }
}
