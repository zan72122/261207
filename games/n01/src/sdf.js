// 距離場（SDF）で粘土のように形を盛り、Surface Nets で1枚の滑らかな皮にする。
// 部品の継ぎ目が出ず、色・陰（AO）・骨の重みも同じ距離場から決まる。
import { sat, clamp } from './util.js';

function rotInv(e) { // XYZオイラー角の逆回転行列
  const [x, y, z] = e, a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), f = Math.cos(z), g = Math.sin(z);
  return [c * f, a * g + b * f * d, b * g - a * f * d, -c * g, a * f - b * g * d, b * f + a * g * d, d, -b * c, a * c];
}

// 楕円体
export const E = (c, r, col, bone, o = {}) => ({ t: 0, c, r, col, bone, k: .06, m: o.rot ? rotInv(o.rot) : null, ...o });
// 太さの変わるカプセル
export const C = (a, b, r1, r2, col, bone, o = {}) => {
  const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2, rr = r1 - r2;
  return { t: 1, a, ba, l2, rr, a2: l2 - rr * rr, il2: 1 / l2, r1, r2, end: b, col, bone, k: .05, ...o };
};
// 水平の輪（マフラー）
export const R = (c, R0, r, col, bone, o = {}) => ({ t: 2, c, R0, r, col, bone, k: .012, sy: 1, ...o });

// 角の丸い箱（小屋）
export const Q = (c, r, rd, col, bone, o = {}) => ({ t: 3, c, r, rd, col, bone, k: .02, m: o.rot ? rotInv(o.rot) : null, ...o });

export function dist(p, x, y, z) {
  if (p.t === 3) {
    let X = x - p.c[0], Y = y - p.c[1], Z = z - p.c[2];
    if (p.m) { const m = p.m, a = m[0] * X + m[1] * Y + m[2] * Z, b = m[3] * X + m[4] * Y + m[5] * Z; Z = m[6] * X + m[7] * Y + m[8] * Z; X = a; Y = b; }
    X = Math.abs(X) - p.r[0] + p.rd; Y = Math.abs(Y) - p.r[1] + p.rd; Z = Math.abs(Z) - p.r[2] + p.rd;
    return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - p.rd;
  }
  if (p.t === 0) {
    let X = x - p.c[0], Y = y - p.c[1], Z = z - p.c[2];
    if (p.m) { const m = p.m, a = m[0] * X + m[1] * Y + m[2] * Z, b = m[3] * X + m[4] * Y + m[5] * Z; Z = m[6] * X + m[7] * Y + m[8] * Z; X = a; Y = b; }
    const r = p.r, a = X / r[0], b = Y / r[1], c = Z / r[2];
    const k0 = Math.sqrt(a * a + b * b + c * c);
    if (k0 < .02) return -Math.min(r[0], r[1], r[2]);
    const d = a / r[0], e = b / r[1], f = c / r[2];
    return k0 * (k0 - 1) / Math.sqrt(d * d + e * e + f * f);
  }
  if (p.t === 1) {
    const { a, ba, l2, rr, a2, il2 } = p;
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    const Y = px * ba[0] + py * ba[1] + pz * ba[2], Z = Y - l2;
    const u = px * l2 - ba[0] * Y, v = py * l2 - ba[1] * Y, w = pz * l2 - ba[2] * Y;
    const x2 = u * u + v * v + w * w, y2 = Y * Y * l2, z2 = Z * Z * l2, k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(Z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - p.r2;
    if (Math.sign(Y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - p.r1;
    return (Math.sqrt(x2 * a2 * il2) + Y * rr) * il2 - p.r1;
  }
  const X = x - p.c[0], Y = (y - p.c[1]) / p.sy, Z = z - p.c[2], q = Math.sqrt(X * X + Z * Z) - p.R0;
  return (Math.sqrt(q * q + Y * Y) - p.r) * Math.min(1, p.sy);
}

export function field(prims, x, y, z) {
  let d = 1e9;
  for (let i = 0; i < prims.length; i++) {
    const e = dist(prims[i], x, y, z), k = prims[i].k;
    const h = k - Math.abs(d - e);
    d = Math.min(d, e);
    if (h > 0) d -= h * h / k * .25;
  }
  return d;
}

function bounds(prims) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  const add = (c, r) => { for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], c[i] - r[i]); hi[i] = Math.max(hi[i], c[i] + r[i]); } };
  for (const p of prims) {
    if (p.t === 0 || p.t === 3) { const m = p.m ? Math.hypot(...p.r) : 0; add(p.c, p.m ? [m, m, m] : p.r); }
    else if (p.t === 1) { add(p.a, [p.r1, p.r1, p.r1]); add(p.end, [p.r2, p.r2, p.r2]); }
    else add(p.c, [p.R0 + p.r, p.r, p.R0 + p.r]);
  }
  return [lo, hi];
}

// 前面（+Z側）から光線を当て、顔の表面の位置と向きを得る
export function front(prims, x, y, z0 = 1.6) {
  let z = z0;
  for (let i = 0; i < 90; i++) { const d = field(prims, x, y, z); if (d < .0006) break; z -= d * .7; }
  return { p: [x, y, z], n: grad(prims, x, y, z) };
}
export function grad(prims, x, y, z, e = .004) {
  const a = field(prims, x + e, y, z) - field(prims, x - e, y, z);
  const b = field(prims, x, y + e, z) - field(prims, x, y - e, z);
  const c = field(prims, x, y, z + e) - field(prims, x, y, z - e);
  const l = Math.hypot(a, b, c) || 1;
  return [a / l, b / l, c / l];
}

// prims → { pos, nor, col, skinI, skinW, mat, idx }
export function skin(prims, paints, cell) {
  const [lo, hi] = bounds(prims), pad = cell * 2.5;
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i] + pad * 2) / cell / 4) * 4 + 1);
  const o = lo.map(v => v - pad), [nx, ny, nz] = n, sx = 1, sy = nx, sz = nx * ny;
  const g = new Float32Array(nx * ny * nz).fill(1);
  // 4セルごとの塊で遠い所を飛ばす
  const half = cell * 2, reach = half * 1.7321 * 1.35;
  for (let k = 0; k < nz - 1; k += 4) for (let j = 0; j < ny - 1; j += 4) for (let i = 0; i < nx - 1; i += 4) {
    const c = field(prims, o[0] + i * cell + half, o[1] + j * cell + half, o[2] + k * cell + half);
    if (Math.abs(c) > reach) {
      if (c < 0) for (let c3 = 0; c3 <= 4; c3++) for (let c2 = 0; c2 <= 4; c2++) for (let c1 = 0; c1 <= 4; c1++) {
        const q = (k + c3) * sz + (j + c2) * sy + i + c1; if (g[q] === 1) g[q] = -1;
      }
      continue;
    }
    for (let c3 = 0; c3 <= 4; c3++) for (let c2 = 0; c2 <= 4; c2++) for (let c1 = 0; c1 <= 4; c1++)
      g[(k + c3) * sz + (j + c2) * sy + i + c1] = field(prims, o[0] + (i + c1) * cell, o[1] + (j + c2) * cell, o[2] + (k + c3) * cell);
  }
  const pos = [], map = new Int32Array(nx * ny * nz).fill(-1), idx = [];
  const edges = [];
  for (let a = 0; a < 8; a++) for (let b = 1; b < 8; b <<= 1) if (!(a & b)) edges.push([a, a | b]);
  const off = [];
  for (let a = 0; a < 8; a++) off.push((a & 1) * sx + (a >> 1 & 1) * sy + (a >> 2 & 1) * sz);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = k * sz + j * sy + i;
    let mask = 0;
    for (let a = 0; a < 8; a++) if (g[q + off[a]] < 0) mask |= 1 << a;
    if (mask === 0 || mask === 255) continue;
    let X = 0, Y = 0, Z = 0, m = 0;
    for (const [a, b] of edges) {
      const u = g[q + off[a]], v = g[q + off[b]];
      if (u < 0 === v < 0) continue;
      const t = u / (u - v);
      X += (a & 1) + t * ((b & 1) - (a & 1)); Y += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1)); Z += (a >> 2 & 1) + t * ((b >> 2 & 1) - (a >> 2 & 1)); m++;
    }
    map[q] = pos.length / 3;
    pos.push(o[0] + (i + X / m) * cell, o[1] + (j + Y / m) * cell, o[2] + (k + Z / m) * cell);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const q = k * sz + j * sy + i, s = g[q] < 0;
    if (s !== g[q + sx] < 0) quad(map[q - sy - sz], map[q - sz], map[q], map[q - sy], !s);
    if (s !== g[q + sy] < 0) quad(map[q - sx - sz], map[q - sx], map[q], map[q - sz], !s);
    if (s !== g[q + sz] < 0) quad(map[q - sx - sy], map[q - sy], map[q], map[q - sx], !s);
  }
  const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Float32Array(N * 3), mat = new Float32Array(N * 2);
  const si = new Uint8Array(N * 4), sw = new Float32Array(N * 4), w = new Float32Array(16);
  for (let v = 0; v < N; v++) {
    let x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], nn = grad(prims, x, y, z);
    for (let it = 0; it < 2; it++) { // 表面へ正確に寄せる
      const d = clamp(field(prims, x, y, z), -cell, cell);
      x -= nn[0] * d; y -= nn[1] * d; z -= nn[2] * d;
    }
    nn = grad(prims, x, y, z);
    pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
    nor.set(nn, v * 3);
    let d = 1e9, r = 0, gg = 0, b = 0, fuzz = 1, dmin = 1e9;
    const ds = [];
    for (let i = 0; i < prims.length; i++) {
      const p = prims[i], e = dist(p, x, y, z), kc = p.kc || .012;
      ds.push(e); dmin = Math.min(dmin, e);
      const t = i ? sat(.5 + (d - e) / kc * .5) : 1;
      r += (p.col[0] - r) * t; gg += (p.col[1] - gg) * t; b += (p.col[2] - b) * t; fuzz += ((p.fuzz ?? 1) - fuzz) * t;
      d = Math.min(d, e);
    }
    for (const p of paints || []) {
      const t = sat(p.f(x, y, z, nn)) * (p.any ? 1 : sat(fuzz * 2 - 1));
      r += (p.col[0] - r) * t; gg += (p.col[1] - gg) * t; b += (p.col[2] - b) * t;
    }
    let ao = 1;
    for (let i = 1; i <= 4; i++) { const h = .045 * i * i * .55; ao -= Math.max(0, h - field(prims, x + nn[0] * h, y + nn[1] * h, z + nn[2] * h)) * 1.15 / (i * .9 + .4) * 2.2; }
    ao = clamp(ao, .3, 1);
    col[v * 3] = r * Math.pow(ao, .8); col[v * 3 + 1] = gg * ao; col[v * 3 + 2] = b * Math.pow(ao, .95);
    mat[v * 2] = 0; mat[v * 2 + 1] = fuzz;
    w.fill(0);
    for (let i = 0; i < prims.length; i++) w[prims[i].bone] += Math.exp(-(ds[i] - dmin) / (prims[i].ws || .03));
    let sum = 0;
    for (let c = 0; c < 4; c++) { let best = 0; for (let i = 1; i < 16; i++) if (w[i] > w[best]) best = i; si[v * 4 + c] = best; sw[v * 4 + c] = w[best]; sum += w[best]; w[best] = 0; }
    for (let c = 0; c < 4; c++) sw[v * 4 + c] /= sum;
  }
  return { pos: new Float32Array(pos), nor, col, mat, si, sw, idx };
}

// 部品メッシュ（目・鼻・トゲ）を1つの骨に固定して足し込む
export class Parts {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.mat = []; this.si = []; this.sw = []; this.idx = []; }
  // 長さゼロの法線を残さない（残ると計算不能な画素が出る）
  fix() { for (let i = 0; i < this.nor.length; i += 3) if (!(Math.hypot(this.nor[i], this.nor[i + 1], this.nor[i + 2]) > .5)) { this.nor[i] = 0; this.nor[i + 1] = 1; this.nor[i + 2] = 0; } return this; }
  addSkin(s) {
    const o = this.pos.length / 3;
    for (const k of ['pos', 'nor', 'col', 'mat', 'si', 'sw']) { const a = this[k], b = s[k]; for (let i = 0; i < b.length; i++) a.push(b[i]); }
    for (let i = 0; i < s.idx.length; i++) this.idx.push(s.idx[i] + o);
    return this;
  }
  // 楕円体。向き n（法線）と、その周りの回転 roll。
  ball(c, r, col, bone, { n = [0, 0, 1], roll = 0, gloss = 0, fuzz = 0, seg = 14 } = {}) {
    const o = this.pos.length / 3, up = Math.abs(n[1]) > .95 ? [1, 0, 0] : [0, 1, 0];
    let X = cross(up, n), l = Math.hypot(...X); X = X.map(v => v / l); let Y = cross(n, X);
    if (roll) { const cs = Math.cos(roll), sn = Math.sin(roll), A = X.map((v, i) => v * cs + Y[i] * sn), B = Y.map((v, i) => v * cs - X[i] * sn); X = A; Y = B; }
    const rings = Math.max(6, seg >> 1);
    for (let j = 0; j <= rings; j++) for (let i = 0; i <= seg; i++) {
      const th = j / rings * Math.PI, ph = i / seg * Math.PI * 2, s = Math.sin(th);
      const u = s * Math.cos(ph), v = s * Math.sin(ph), w = Math.cos(th);
      const a = u * r[0], b = v * r[1], e = w * r[2], na = u / r[0], nb = v / r[1], ne = w / r[2], nl = Math.hypot(na, nb, ne);
      for (let q = 0; q < 3; q++) { this.pos.push(c[q] + X[q] * a + Y[q] * b + n[q] * e); this.nor.push((X[q] * na + Y[q] * nb + n[q] * ne) / nl); }
      this.vert(col, bone, gloss, fuzz);
    }
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const a = o + j * (seg + 1) + i, b = a + seg + 1;
      this.idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    return this;
  }
  // 点列に沿った管（口・しっぽ・枝）
  tube(pts, rad, col, bone, { gloss = 0, fuzz = 0, seg = 8 } = {}) {
    const o = this.pos.length / 3, n = pts.length;
    let ref = [0, .31, 1];
    for (let j = 0; j < n; j++) {
      const p = pts[j], a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)];
      let T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...T) || 1; T = T.map(v => v / l);
      let X = cross(ref, T); l = Math.hypot(...X) || 1; X = X.map(v => v / l); const Y = cross(T, X); ref = Y;
      const r = typeof rad === 'function' ? rad(j / (n - 1)) : rad;
      for (let i = 0; i <= seg; i++) {
        const ph = i / seg * Math.PI * 2, c = Math.cos(ph), s = Math.sin(ph);
        for (let q = 0; q < 3; q++) { const nn = X[q] * c + Y[q] * s; this.pos.push(p[q] + nn * r); this.nor.push(nn); }
        this.vert(typeof col === 'function' ? col(j / (n - 1)) : col, bone, gloss, fuzz);
      }
    }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const a = o + j * (seg + 1) + i, b = a + seg + 1; this.idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const r0 = typeof rad === 'function' ? rad(0) : rad, r1 = typeof rad === 'function' ? rad(1) : rad, c0 = typeof col === 'function' ? col(0) : col, c1 = typeof col === 'function' ? col(1) : col;
    if (r0 > .004) this.ball(pts[0], [r0, r0, r0], c0, bone, { gloss, fuzz, seg: 8 });
    if (r1 > .004) this.ball(pts[n - 1], [r1, r1, r1], c1, bone, { gloss, fuzz, seg: 8 });
    return this;
  }
  cone(p, n, len, r, c0, c1, bone, seg = 5) {
    return this.tube([p, [p[0] + n[0] * len * .55, p[1] + n[1] * len * .55, p[2] + n[2] * len * .55], [p[0] + n[0] * len, p[1] + n[1] * len, p[2] + n[2] * len]], t => t < .3 ? r : t < .7 ? r * .6 : .002, t => t < .7 ? c0 : c1, bone, { seg });
  }
  vert(col, bone, gloss, fuzz) { this.col.push(col[0], col[1], col[2]); this.mat.push(gloss, fuzz); this.si.push(bone, 0, 0, 0); this.sw.push(1, 0, 0, 0); }
}
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
