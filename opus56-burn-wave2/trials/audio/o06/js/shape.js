'use strict';
// 造形：なめらかに溶け合う距離関数（SDF）を、端末の上で数十ミリ秒でメッシュにする。
// モデルデータを一切ダウンロードしないので読み込みが軽い。
const Shape = (() => {
  // ---- 部品 ----
  // rc: 太さの違う丸い棒  el: 楕円球（rot で回転）
  const rc = (a, b, r1, r2, bone, col, k = 0.06, sc) => ({ t: 0, a, b, r1, r2, bone, col, k, sc });
  const el = (c, r, bone, col, k = 0.06, rot) => {
    const p = { t: 1, c, r, bone, col, k };
    if (rot) { const m = M4.about(0, 0, 0, rot[0], rot[1], rot[2]); p.m = m; }
    return p;
  };
  // cn: 枝の段（円すい台、丸み ro）
  const cn = (y, h, r1, r2, bone, col, k = 0.04, ro = .05) => ({ t: 2, y: y + h / 2, h: h / 2, r1, r2, bone, col, k, ro });
  // 左右対称。bone は [左(+x), 右(-x)]
  const pair = (f) => [f(1), f(-1)];

  function dist(p, x, y, z) {
    if (p.t === 0) {
      const bax = p.b[0] - p.a[0], bay = p.b[1] - p.a[1], baz = p.b[2] - p.a[2];
      const pax = x - p.a[0], pay = y - p.a[1], paz = z - p.a[2];
      const l2 = bax * bax + bay * bay + baz * baz;
      const h = clamp((pax * bax + pay * bay + paz * baz) / l2);
      const dx = pax - bax * h, dy = pay - bay * h, dz = paz - baz * h;
      return Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.r1 + (p.r2 - p.r1) * h);
    }
    if (p.t === 2) { // capped cone
      const qx = Math.sqrt(x * x + z * z), qy = y - p.y, k2x = p.r2 - p.r1, k2y = 2 * p.h;
      const cax = qx - Math.min(qx, qy < 0 ? p.r1 : p.r2), cay = Math.abs(qy) - p.h, t = clamp(((p.r2 - qx) * k2x + (p.h - qy) * k2y) / (k2x * k2x + k2y * k2y));
      const cbx = qx - p.r2 + k2x * t, cby = qy - p.h + k2y * t; return (cbx < 0 && cay < 0 ? -1 : 1) * Math.sqrt(Math.min(cax * cax + cay * cay, cbx * cbx + cby * cby)) - p.ro;
    }
    let X = x - p.c[0], Y = y - p.c[1], Z = z - p.c[2];
    if (p.m) { const m = p.m, a = X, b = Y, c = Z; X = m[0] * a + m[1] * b + m[2] * c; Y = m[4] * a + m[5] * b + m[6] * c; Z = m[8] * a + m[9] * b + m[10] * c; }
    const rx = X / p.r[0], ry = Y / p.r[1], rz = Z / p.r[2];
    const k0 = Math.sqrt(rx * rx + ry * ry + rz * rz);
    if (k0 < 1e-4) return -Math.min(p.r[0], p.r[1], p.r[2]);
    const sx = rx / p.r[0], sy = ry / p.r[1], sz = rz / p.r[2];
    return k0 * (k0 - 1) / Math.sqrt(sx * sx + sy * sy + sz * sz);
  }
  function sdf(ps, x, y, z) {
    let d = 1e3;
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i], di = dist(p, x, y, z), k = p.k;
      if (k > 0) { const h = clamp(0.5 + 0.5 * (d - di) / k); d = d + (di - d) * h - k * h * (1 - h); }
      else if (di < d) d = di;
    }
    return d;
  }
  const W = new Float32Array(16);
  function attr(ps, x, y, z, out) { // 色と骨の重みを、形と同じ混ざり方で求める
    let d = 1e3, r = 0, g = 0, b = 0; W.fill(0);
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i], di = dist(p, x, y, z), k = Math.max(p.k, 0.004);
      const h = clamp(0.5 + 0.5 * (d - di) / k); d = d + (di - d) * h - k * h * (1 - h);
      r += (p.col[0] - r) * h; g += (p.col[1] - g) * h; b += (p.col[2] - b) * h;
      for (let j = 0; j < 12; j++) W[j] *= 1 - h; W[p.bone] += h;
    }
    let b0 = 0, b1 = 0, w0 = -1, w1 = -1;
    for (let j = 0; j < 12; j++) { if (W[j] > w0) { b1 = b0; w1 = w0; b0 = j; w0 = W[j]; } else if (W[j] > w1) { b1 = j; w1 = W[j]; } }
    out.r = r; out.g = g; out.b = b; out.b0 = b0; out.b1 = b1; out.w = w1 > 0 ? w0 / (w0 + w1) : 1;
  }

  class Mesh {
    constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.i = []; }
    v(x, y, z, nx, ny, nz, col, ao, b0, b1, w, mat) {
      this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(col[0], col[1], col[2], ao); this.b.push(b0, b1, w, mat);
      return this.p.length / 3 - 1;
    }
    // 目・鼻など、くっきりさせたい球
    ball(c, r, bone, col, mat = 0, seg = 14, rot) {
      const base = this.p.length / 3, R = rot ? M4.about(0, 0, 0, rot[0], rot[1], rot[2]) : null, rows = seg * 0.7 | 0;
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) {
        const th = Math.PI * j / rows, ph = TAU * i / seg;
        let x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), z = Math.sin(th) * Math.sin(ph);
        let P = [x * r[0], y * r[1], z * r[2]], Nn = [x / r[0], y / r[1], z / r[2]];
        const l = Math.hypot(...Nn); Nn = Nn.map(v => v / l);
        if (R) { P = M4.pt(R, ...P); Nn = M4.pt(R, ...Nn); }
        this.v(P[0] + c[0], P[1] + c[1], P[2] + c[2], Nn[0], Nn[1], Nn[2], col, 1, bone, bone, 1, mat);
      }
      for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = base + j * (seg + 1) + i, b = a + seg + 1; this.i.push(a, a + 1, b, a + 1, b + 1, b); }
      return this;
    }
    // 角・枝など細い棒
    tube(a, b, r1, r2, bone, col, mat = 0, seg = 7) {
      const base = this.p.length / 3; let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const L = Math.hypot(...d); d = d.map(v => v / L);
      let u = Math.abs(d[1]) < 0.9 ? [d[2], 0, -d[0]] : [1, 0, 0]; { const k = u[0] * d[0] + u[1] * d[1] + u[2] * d[2]; u = u.map((v, i) => v - k * d[i]); const l = Math.hypot(...u); u = u.map(v => v / l); }
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const rings = [[0, r1, 0], [1, r2, 0], [1, r2 * 0.55, 0.8]];
      for (const [t, r, cap] of rings) for (let i = 0; i <= seg; i++) {
        const c = Math.cos(TAU * i / seg), s = Math.sin(TAU * i / seg); const n = [0, 1, 2].map(k => (u[k] * c + w[k] * s) * (1 - cap) + d[k] * cap);
        const l = Math.hypot(...n);
        this.v(...[0, 1, 2].map(k => a[k] + d[k] * (L * t + cap * r2 * 0.8) + (u[k] * c + w[k] * s) * r), n[0] / l, n[1] / l, n[2] / l, col, 1, bone, bone, 1, mat);
      }
      for (let j = 0; j < 2; j++) for (let i = 0; i < seg; i++) { const p = base + j * (seg + 1) + i, q = p + seg + 1; this.i.push(p, p + 1, q, p + 1, q + 1, q); }
      return this;
    }
    pack() { // GPU 用（24 バイト/頂点）
      const n = this.p.length / 3, buf = new ArrayBuffer(n * 24), f = new Float32Array(buf), i8 = new Int8Array(buf), u8 = new Uint8Array(buf);
      for (let i = 0; i < n; i++) {
        f[i * 6] = this.p[i * 3]; f[i * 6 + 1] = this.p[i * 3 + 1]; f[i * 6 + 2] = this.p[i * 3 + 2];
        const o = i * 24;
        for (let k = 0; k < 3; k++) { i8[o + 12 + k] = Math.round(clamp(this.n[i * 3 + k], -1, 1) * 127); u8[o + 16 + k] = Math.round(Math.sqrt(clamp(this.c[i * 4 + k])) * 255); }
        u8[o + 19] = Math.round(clamp(this.c[i * 4 + 3]) * 255);
        u8[o + 20] = this.b[i * 4]; u8[o + 21] = this.b[i * 4 + 1]; u8[o + 22] = Math.round(this.b[i * 4 + 2] * 255); u8[o + 23] = this.b[i * 4 + 3];
      }
      return { vb: buf, ib: n > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), n: this.i.length, big: n > 65535, verts: n };
    }
  }

  // サーフェスネット。遠いブロックは距離関数の性質で丸ごと飛ばす。
  function polygonise(ps, lo, hi, cell, colorFn, warp) {
    const f = warp ? (x, y, z) => sdf(ps, x, y, z) + warp(x, y, z) : (x, y, z) => sdf(ps, x, y, z);
    const nx = Math.ceil((hi[0] - lo[0]) / cell) + 2, ny = Math.ceil((hi[1] - lo[1]) / cell) + 2, nz = Math.ceil((hi[2] - lo[2]) / cell) + 2;
    const F = new Float32Array(nx * ny * nz), B = 6, hd = Math.sqrt(3) * B / 2 * cell * 1.25 + cell * 2 + (warp ? cell * 2 : 0);
    const at = (i, j, k) => i + nx * (j + ny * k);
    for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) for (let bi = 0; bi < nx; bi += B) {
      const h = (B - 1) / 2, d = f(lo[0] + (bi + h) * cell, lo[1] + (bj + h) * cell, lo[2] + (bk + h) * cell);
      const ie = Math.min(nx, bi + B), je = Math.min(ny, bj + B), ke = Math.min(nz, bk + B);
      if (Math.abs(d) > hd) { for (let k = bk; k < ke; k++) for (let j = bj; j < je; j++) F.fill(d, at(bi, j, k), at(ie - 1, j, k) + 1); }
      else for (let k = bk; k < ke; k++) for (let j = bj; j < je; j++) for (let i = bi; i < ie; i++) F[at(i, j, k)] = f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
    }
    const id = new Int32Array(nx * ny * nz).fill(-1), M = new Mesh(), o = {}, e = cell * 0.35;
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const q = at(i, j, k); let m = 0;
      for (let c = 0; c < 8; c++) if (F[q + (c & 1) + (c >> 1 & 1) * nx + (c >> 2) * nx * ny] < 0) m |= 1 << c;
      if (m === 0 || m === 255) continue;
      let X = 0, Y = 0, Z = 0, cnt = 0;
      for (let c = 0; c < 8; c++) for (let ax = 0; ax < 3; ax++) {
        if (c >> ax & 1) continue; const c2 = c | 1 << ax;
        if ((m >> c & 1) === (m >> c2 & 1)) continue;
        const fa = F[q + (c & 1) + (c >> 1 & 1) * nx + (c >> 2) * nx * ny], fb = F[q + (c2 & 1) + (c2 >> 1 & 1) * nx + (c2 >> 2) * nx * ny], t = fa / (fa - fb);
        X += (c & 1) + (ax === 0 ? t : 0); Y += (c >> 1 & 1) + (ax === 1 ? t : 0); Z += (c >> 2) + (ax === 2 ? t : 0); cnt++;
      }
      let x = lo[0] + (i + X / cnt) * cell, y = lo[1] + (j + Y / cnt) * cell, z = lo[2] + (k + Z / cnt) * cell, gx, gy, gz;
      for (let it = 0; it < 2; it++) {
        const d = f(x, y, z); gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e);
        const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
        if (it === 0) { const s = clamp(d, -cell * 0.6, cell * 0.6); x -= gx * s; y -= gy * s; z -= gz * s; }
      }
      let ao = 0; for (const s of [0.05, 0.12, 0.24]) ao += Math.max(0, s - f(x + gx * s, y + gy * s, z + gz * s)) / s;
      attr(ps, x, y, z, o); let col = [o.r, o.g, o.b]; if (colorFn) col = colorFn(x, y, z, gx, gy, gz, col, o) || col;
      id[q] = M.v(x, y, z, gx, gy, gz, col, clamp(1 - ao * 0.42), o.b0, o.b1, o.w, o.mat || 0);
    }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? M.i.push(a, c, b, a, d, c) : M.i.push(a, b, c, a, c, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const q = at(i, j, k), s = F[q] < 0;
      if (s !== F[q + 1] < 0) quad(id[q], id[q - nx], id[q - nx - nx * ny], id[q - nx * ny], !s);
      if (s !== F[q + nx] < 0) quad(id[q], id[q - nx * ny], id[q - 1 - nx * ny], id[q - 1], !s);
      if (s !== F[q + nx * ny] < 0) quad(id[q], id[q - 1], id[q - 1 - nx], id[q - nx], !s);
    }
    return M;
  }
  return { rc, el, cn, pair, Mesh, polygonise, sdf };
})();
