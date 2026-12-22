// 数式の立体（SDF）と、そこから三角形メッシュを起こす道具。
// 全部の「もの」を継ぎ目のない1枚の皮にするので、どれでも同じ規則でゆれたり溶けたりできる。
import { hexLin } from './rules.js';

const abs = Math.abs, min = Math.min, max = Math.max, sqrt = Math.sqrt;
const L3 = (x, y, z) => sqrt(x * x + y * y + z * z);
const prim = (f, cx, cy, cz, r) => ({ f, c: [cx, cy, cz], r });

export const sph = (x, y, z, r) => prim((a, b, c) => L3(a - x, b - y, c - z) - r, x, y, z, r);
export const ell = (x, y, z, rx, ry, rz) => prim((a, b, c) => {
  a -= x; b -= y; c -= z;
  const k0 = L3(a / rx, b / ry, c / rz), k1 = L3(a / (rx * rx), b / (ry * ry), c / (rz * rz));
  return k1 < 1e-6 ? -min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
}, x, y, z, max(rx, ry, rz));
export const box = (x, y, z, hx, hy, hz, r = 0.02) => prim((a, b, c) => {
  a = abs(a - x) - hx + r; b = abs(b - y) - hy + r; c = abs(c - z) - hz + r;
  return L3(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r;
}, x, y, z, L3(hx, hy, hz));
export const cap = (ax, ay, az, bx, by, bz, r1, r2 = r1) => {
  const ex = bx - ax, ey = by - ay, ez = bz - az, ll = ex * ex + ey * ey + ez * ez;
  return prim((a, b, c) => {
    const px = a - ax, py = b - ay, pz = c - az;
    const h = max(0, min(1, (px * ex + py * ey + pz * ez) / ll));
    return L3(px - ex * h, py - ey * h, pz - ez * h) - (r1 + (r2 - r1) * h);
  }, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, sqrt(ll) / 2 + max(r1, r2));
};
// 丸みのある円柱（軸 y）
export const cyl = (x, y, z, r, h, rd = 0.015) => prim((a, b, c) => {
  const dx = sqrt((a - x) ** 2 + (c - z) ** 2) - r + rd, dy = abs(b - y) - h + rd;
  return min(max(dx, dy), 0) + sqrt(max(dx, 0) ** 2 + max(dy, 0) ** 2) - rd;
}, x, y, z, sqrt(r * r + h * h));
export const tor = (x, y, z, R, r, ax = 'y') => prim((a, b, c) => {
  a -= x; b -= y; c -= z;
  const [u, v, w] = ax === 'y' ? [a, c, b] : ax === 'z' ? [a, b, c] : [b, c, a];
  const q = sqrt(u * u + v * v) - R;
  return sqrt(q * q + w * w) - r;
}, x, y, z, R + r);
// 回転体：[半径, 高さ] の折れ線（閉じた断面）
export const lathe = (x, y, z, pts, rd = 0.01) => {
  let R = 0;
  for (const p of pts) R = max(R, Math.hypot(p[0], p[1]));
  const n = pts.length;
  return prim((a, b, c) => {
    const px = sqrt((a - x) ** 2 + (c - z) ** 2), py = b - y;
    let d = 1e9, s = 1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const vi = pts[i], vj = pts[j], ex = vj[0] - vi[0], ey = vj[1] - vi[1], wx = px - vi[0], wy = py - vi[1];
      const t = max(0, min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey))), bx = wx - ex * t, by = wy - ey * t;
      d = min(d, bx * bx + by * by);
      const c1 = py >= vi[1], c2 = py < vj[1], c3 = ex * wy > ey * wx;
      if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
    }
    return s * sqrt(d) - rd;
  }, x, y, z, R + rd);
};
// 平らな形の押し出し（z 方向に厚み h、角丸 rd）
const extr = (f2, x, y, z, h, rd, r) => prim((a, b, c) => {
  const d = f2(a - x, b - y) + rd, w = abs(c - z) - h + rd;
  return min(max(d, w), 0) + sqrt(max(d, 0) ** 2 + max(w, 0) ** 2) - rd;
}, x, y, z, r);
export const heart = (x, y, z, s, h, rd = 0.015) => extr((a, b) => {
  a = abs(a) / s; b = b / s + 0.55;
  if (a + b > 1) return (sqrt((a - 0.25) ** 2 + (b - 0.75) ** 2) - sqrt(2) / 4) * s;
  const m = max(a + b, 0) * 0.5;
  return sqrt(min(a * a + (b - 1) ** 2, (a - m) ** 2 + (b - m) ** 2)) * Math.sign(a - b) * s;
}, x, y, z, h, rd, s + h);
export const star = (x, y, z, s, h, rd = 0.02, inner = 0.5, n = 5) => extr((a, b) => {
  const an = Math.PI / n, r = sqrt(a * a + b * b);
  let t = Math.atan2(a, b); t = abs(((t % (2 * an)) + 3 * an) % (2 * an) - an);
  const px = r * Math.cos(t), py = r * Math.sin(t);
  // 外の頂点 (s,0) と内の頂点 inner*s の角度 an を結ぶ辺
  const qx = inner * s * Math.cos(an), qy = inner * s * Math.sin(an);
  const ex = qx - s, ey = qy, wx = px - s, wy = py;
  const k = max(0, min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
  const d = Math.hypot(wx - ex * k, wy - ey * k);
  return d * (ex * wy - ey * wx > 0 ? -1 : 1);
}, x, y, z, h, rd, s * 1.05 + h);

export function rot(p, ax, ang, px = 0, py = 0, pz = 0) {
  const s = Math.sin(ang), c = Math.cos(ang), f = p.f;
  const R = (x, y, z, sg) => {
    x -= px; y -= py; z -= pz; const t = s * sg;
    if (ax === 'x') return [px + x, py + c * y - t * z, pz + t * y + c * z];
    if (ax === 'y') return [px + c * x + t * z, py + y, pz - t * x + c * z];
    return [px + c * x - t * y, py + t * x + c * y, pz + z];
  };
  const g = ax === 'x' ? (x, y, z) => { y -= py; z -= pz; return f(x, py + c * y + s * z, pz - s * y + c * z); }
    : ax === 'y' ? (x, y, z) => { x -= px; z -= pz; return f(px + c * x - s * z, y, pz + s * x + c * z); }
      : (x, y, z) => { x -= px; y -= py; return f(px + c * x + s * y, py - s * x + c * y, z); };
  return prim(g, ...R(...p.c, 1), p.r);
}
export function mv(p, x, y, z, s = 1) {
  const f = p.f;
  return prim((a, b, c) => f((a - x) / s, (b - y) / s, (c - z) / s) * s, x + p.c[0] * s, y + p.c[1] * s, z + p.c[2] * s, p.r * s);
}
export const mirX = p => prim((a, b, c) => p.f(abs(a), b, c), 0, p.c[1], p.c[2], abs(p.c[0]) + p.r);
export const and = (p, q) => prim((a, b, c) => max(p.f(a, b, c), q.f(a, b, c)), ...p.c, p.r);
export const sub = (p, q, k = 0) => prim((a, b, c) => {
  const d = p.f(a, b, c), e = -q.f(a, b, c);
  if (k <= 0) return max(d, e);
  const h = max(k - abs(d - e), 0) / k; return max(d, e) + h * h * k * 0.25;
}, ...p.c, p.r);
export const bump = (p, fn, amp) => prim((a, b, c) => p.f(a, b, c) - fn(a, b, c), ...p.c, p.r + amp);

// ---- 部品の並び → 1つの場 ----
function field(parts) {
  const n = parts.length, P = parts.map(q => ({ f: q.p.f, x: q.p.c[0], y: q.p.c[1], z: q.p.c[2], r: q.p.r, k: q.k || 0.0, s: q }));
  const dist = (x, y, z) => {
    let d = 1e9;
    for (let i = 0; i < n; i++) {
      const q = P[i], k = q.k, lb = L3(x - q.x, y - q.y, z - q.z) - q.r;
      if (lb > d + k) continue;
      const e = q.f(x, y, z);
      if (k > 0) { const h = max(k - abs(d - e), 0) / k; d = min(d, e) - h * h * k * 0.25; } else if (e < d) d = e;
    }
    return d;
  };
  return { dist, P };
}

const col = c => (typeof c === 'function' ? c : (() => { const l = hexLin(c); return () => l; })());

/** parts: [{p:立体, c:色|関数, k:なめらか結合, rough, metal, emit, wood, fab, wag:数|関数}] */
export function mesh(parts, cell, opt = {}) {
  const { dist, P } = field(parts);
  for (const q of P) q.s.cf = col(q.s.c);
  const cs = Array.isArray(cell) ? cell : [cell, cell, cell], cm = min(...cs);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  if (opt.bounds) { lo.splice(0, 3, ...opt.bounds[0]); hi.splice(0, 3, ...opt.bounds[1]); } else for (const q of P) {
    const c = [q.x, q.y, q.z];
    for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], c[i] - q.r - q.k); hi[i] = max(hi[i], c[i] + q.r + q.k); }
  }
  const N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / cs[i]) + 4), [nx, ny, nz] = N;
  const ox = lo[0] - cs[0] * 1.5, oy = lo[1] - cs[1] * 1.5, oz = lo[2] - cs[2] * 1.5;
  const G = new Float32Array(nx * ny * nz), B = 4, rad = 0.5 * B * L3(...cs) * 1.35;
  const id = (i, j, k) => i + nx * (j + ny * k);
  for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) for (let bi = 0; bi < nx; bi += B) {
    const c = dist(ox + (bi + 1.5) * cs[0], oy + (bj + 1.5) * cs[1], oz + (bk + 1.5) * cs[2]);
    const ek = min(bk + B, nz), ej = min(bj + B, ny), ei = min(bi + B, nx), skip = abs(c) > rad;
    for (let k = bk; k < ek; k++) for (let j = bj; j < ej; j++) for (let i = bi; i < ei; i++)
      G[id(i, j, k)] = skip ? c : dist(ox + i * cs[0], oy + j * cs[1], oz + k * cs[2]);
  }
  const pos = [], map = new Int32Array(nx * ny * nz).fill(-1);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0;
    for (let c = 0; c < 8; c++) { v[c] = G[id(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; if (v[c] < 0) m |= 1 << c; }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [a, b] of E) {
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]);
      x += (a & 1) + t * ((b & 1) - (a & 1)); y += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); z += (a >> 2) + t * ((b >> 2) - (a >> 2)); n++;
    }
    map[id(i, j, k)] = pos.length / 3;
    pos.push(ox + (i + x / n) * cs[0], oy + (j + y / n) * cs[1], oz + (k + z / n) * cs[2]);
  }
  const idx = [];
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = G[id(i, j, k)] < 0;
    if (s !== G[id(i + 1, j, k)] < 0) quad(map[id(i, j - 1, k - 1)], map[id(i, j, k - 1)], map[id(i, j, k)], map[id(i, j - 1, k)], s);
    if (s !== G[id(i, j + 1, k)] < 0) quad(map[id(i - 1, j, k - 1)], map[id(i - 1, j, k)], map[id(i, j, k)], map[id(i, j, k - 1)], s);
    if (s !== G[id(i, j, k + 1)] < 0) quad(map[id(i - 1, j - 1, k)], map[id(i, j - 1, k)], map[id(i, j, k)], map[id(i - 1, j, k)], s);
  }
  // 面を本来の曲面へ吸い寄せ、法線・色・陰り（AO）・「上のふちからの距離」を焼き込む
  const nv = pos.length / 3, Pn = new Float32Array(pos), Nr = new Float32Array(nv * 3), C = new Uint8Array(nv * 4), A = new Uint8Array(nv * 4), T = new Float32Array(nv), Dt = new Uint8Array(nv * 4);
  const e = cm * 0.35, g = [0, 0, 0];
  const grad = (x, y, z) => {
    const a = dist(x + e, y - e, z - e), b = dist(x - e, y - e, z + e), c = dist(x - e, y + e, z - e), d = dist(x + e, y + e, z + e);
    g[0] = a - b - c + d; g[1] = -a - b + c + d; g[2] = -a + b - c + d;
    const l = L3(g[0], g[1], g[2]) || 1; g[0] /= l; g[1] /= l; g[2] /= l; return (a + b + c + d) / 4;
  };
  const u8 = x => max(0, min(255, Math.round(x * 255))), aoS = opt.ao || 0.16;
  for (let i = 0; i < nv; i++) {
    let x = Pn[i * 3], y = Pn[i * 3 + 1], z = Pn[i * 3 + 2];
    for (let s = 0; s < 2; s++) { grad(x, y, z); const d = max(-cm, min(cm, dist(x, y, z))); x -= g[0] * d * 0.9; y -= g[1] * d * 0.9; z -= g[2] * d * 0.9; }
    grad(x, y, z);
    Pn[i * 3] = x; Pn[i * 3 + 1] = y; Pn[i * 3 + 2] = z; Nr[i * 3] = g[0]; Nr[i * 3 + 1] = g[1]; Nr[i * 3 + 2] = g[2];
    const [gx, gy, gz] = g;
    let occ = 0, w = 1;
    for (let s = 1; s <= 4; s++) { const h = (aoS * s) / 4; occ += w * max(0, h - dist(x + gx * h, y + gy * h, z + gz * h)) / h; w *= 0.75; }
    const ao = max(0, 1 - occ * 0.42);
    // 一番近い部品の色を取る（境目だけ少しにじませる）
    let best = 1e9; const ds = [];
    for (const q of P) { const lb = L3(x - q.x, y - q.y, z - q.z) - q.r; const d = lb > 0.05 ? 1e9 : q.f(x, y, z) - (q.s.pri || 0); ds.push(d); if (d < best) best = d; }
    let sw = 0; const acc = new Float32Array(11), bl = opt.blend || cm * 0.22;
    for (let q = 0; q < P.length; q++) {
      if (ds[q] > best + bl * 6) continue;
      const s = P[q].s, ww = Math.exp(-(ds[q] - best) / bl), cc = s.cf(x, y, z, gx, gy, gz); sw += ww;
      acc[0] += cc[0] * ww; acc[1] += cc[1] * ww; acc[2] += cc[2] * ww; acc[3] += (s.rough ?? 0.6) * ww; acc[4] += (s.metal || 0) * ww; acc[5] += (s.emit || 0) * ww;
      acc[6] += (typeof s.wag === 'function' ? s.wag(x, y, z) : s.wag || 0) * ww; acc[7] += (s.wood || 0) * ww; acc[8] += (s.fab || 0) * ww; acc[9] += (s.gel || 0) * ww; acc[10] += (s.dec || 0) * ww;
    }
    for (let q = 0; q < 3; q++) C[i * 4 + q] = u8(sqrt(max(0, acc[q] / sw)));
    C[i * 4 + 3] = u8(ao);
    A[i * 4] = u8(acc[3] / sw); A[i * 4 + 1] = u8(acc[4] / sw); A[i * 4 + 2] = u8(acc[5] / sw); A[i * 4 + 3] = u8(acc[6] / sw);
    Dt[i * 4] = u8(acc[7] / sw); Dt[i * 4 + 1] = u8(acc[8] / sw); Dt[i * 4 + 2] = u8(acc[9] / sw); Dt[i * 4 + 3] = u8(acc[10] / sw);
    // 上のふちまでの高さ：蜜・クリーム・雪が、上からどこまで垂れてくるかを決める
    let t = 0;
    if (gy < -0.55) t = 2;
    else if (gy < 0.6) {
      const qx = x - gx * cm * 1.1, qz = z - gz * cm * 1.1; let qy = y - gy * cm * 0.6;
      for (let s = 0; s < 26; s++) { const d = dist(qx, qy, qz); if (d > 0) break; const st = max(cm * 0.6, -d); qy += st; t += st; if (t > 0.9) break; }
    }
    T[i] = t;
  }
  let bx = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (let i = 0; i < nv * 3; i += 3) for (let k = 0; k < 3; k++) { bx[k] = min(bx[k], Pn[i + k]); bx[k + 3] = max(bx[k + 3], Pn[i + k]); }
  return { position: Pn, normal: Nr, acol: C, aux: A, det: Dt, top: T, index: nv > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), box: bx };
}
