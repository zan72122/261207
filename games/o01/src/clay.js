// 粘土づくり：丸い形をなめらかにくっつけて1枚の立体にする（SDF → surface nets）
import { BufferGeometry, BufferAttribute, Color } from 'three';
export const rgb = h => { const c = new Color(h); return [c.r, c.g, c.b]; };
const v3 = (x, y, z) => [x, y, z];
export const ell = (c, r, col, k = .08, o = {}) => ({ t: 0, c, r, col: rgb(col), k, ...o });      // だ円の玉（rx,rz=かたむき）
export const cap = (a, b, r1, r2, col, k = .08, o = {}) => ({ t: 1, a, b, r1, r2, col: rgb(col), k, ...o }); // 太さの変わる棒
function dist(p, x, y, z) {
  if (p.t === 0) {
    let X = x - p.c[0], Y = y - p.c[1], Z = z - p.c[2];
    if (p.rx) { const c = Math.cos(p.rx), s = Math.sin(p.rx), a = Y * c + Z * s; Z = Z * c - Y * s; Y = a; }
    if (p.rz) { const c = Math.cos(p.rz), s = Math.sin(p.rz), a = X * c + Y * s; Y = Y * c - X * s; X = a; }
    if (p.ry) { const c = Math.cos(p.ry), s = Math.sin(p.ry), a = X * c - Z * s; Z = Z * c + X * s; X = a; }
    const [rx, ry, rz] = p.r, a = X / rx, b = Y / ry, c = Z / rz, k0 = Math.sqrt(a * a + b * b + c * c), d = a / rx, e = b / ry, f = c / rz, k1 = Math.sqrt(d * d + e * e + f * f);
    return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1;
  }
  const [ax, ay, az] = p.a, bx = p.b[0] - ax, by = p.b[1] - ay, bz = p.b[2] - az, X = x - ax, Y = y - ay, Z = z - az;
  let h = (X * bx + Y * by + Z * bz) / (bx * bx + by * by + bz * bz); h = h < 0 ? 0 : h > 1 ? 1 : h;
  const dx = X - bx * h, dy = Y - by * h, dz = Z - bz * h; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.r1 + (p.r2 - p.r1) * h);
}
export function field(P, x, y, z, col) {
  let d = 1e9, r = 0, g = 0, b = 0;
  for (let i = 0; i < P.length; i++) {
    const p = P[i], e = dist(p, x, y, z);
    if (p.cut) { const h = Math.max(0, Math.min(1, .5 - .5 * (d + e) / p.k)); d = d + (-e - d) * h + p.k * h * (1 - h); if (col && h > .5) { r = p.col[0]; g = p.col[1]; b = p.col[2]; } continue; }
    if (i === 0) { d = e; if (col) { r = p.col[0]; g = p.col[1]; b = p.col[2]; } continue; }
    const h = Math.max(0, Math.min(1, .5 + .5 * (d - e) / p.k)); d = d + (e - d) * h - p.k * h * (1 - h);
    if (col) { const c = p.ck ? Math.max(0, Math.min(1, .5 + (h - .5) * p.ck)) : h; r += (p.col[0] - r) * c; g += (p.col[1] - g) * c; b += (p.col[2] - b) * c; }
  }
  if (col) { col[0] = r; col[1] = g; col[2] = b; } return d;
}
// 中心 c から向き dir へ進んで、表面の点を探す（目や鼻をのせる場所）
export function surf(P, c, dir) { const l = Math.hypot(...dir), d = dir.map(x => x / l); let t = 0; for (let i = 0; i < 60; i++) { const e = -field(P, c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t); if (e < .0005 && i > 2) break; t += Math.max(e * .8, .001); } return v3(c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t); }
export function clay(P, cell = .06, paint = null) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of P) { if (p.cut) continue; const m = p.t === 0 ? Math.max(...p.r) : 0; for (let i = 0; i < 3; i++) { if (p.t === 0) { const r = (p.rx || p.rz || p.ry) ? m : p.r[i]; lo[i] = Math.min(lo[i], p.c[i] - r); hi[i] = Math.max(hi[i], p.c[i] + r); } else { lo[i] = Math.min(lo[i], p.a[i] - p.r1, p.b[i] - p.r2); hi[i] = Math.max(hi[i], p.a[i] + p.r1, p.b[i] + p.r2); } } }
  const pad = cell * 1.6 + .02, n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i] + pad * 2) / cell) + 1), [nx, ny, nz] = n, o = lo.map(x => x - pad);
  const F = new Float32Array(nx * ny * nz); let q = 0;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[q++] = field(P, o[0] + i * cell, o[1] + j * cell, o[2] + k * cell);
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [], S = [1, nx, nx * ny];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = i + j * nx + k * S[2]; let m = 0; const V = []; for (let e = 0; e < 8; e++) { const f = F[c + (e & 1) + ((e >> 1) & 1) * nx + (e >> 2) * S[2]]; V.push(f); if (f < 0) m |= 1 << e; }
    if (m === 0 || m === 255) continue; let x = 0, y = 0, z = 0, w = 0;
    for (const [a, b] of E) { if (((m >> a) & 1) === ((m >> b) & 1)) continue; const t = V[a] / (V[a] - V[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; w++; }
    id[c] = pos.length / 3; pos.push(o[0] + (i + x / w) * cell, o[1] + (j + y / w) * cell, o[2] + (k + z / w) * cell);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const c = i + j * nx + k * S[2], a = F[c] < 0; for (let e = 0; e < 3; e++) { if (a === (F[c + S[e]] < 0)) continue; const u = S[(e + 1) % 3], v = S[(e + 2) % 3], A = id[c], B = id[c - u], C = id[c - u - v], D = id[c - v]; if (A < 0 || B < 0 || C < 0 || D < 0) continue; if (a) idx.push(A, B, C, A, C, D); else idx.push(A, C, B, A, D, C); } }
  const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Float32Array(N * 3), h = cell * .3, C = [0, 0, 0];
  const grad = (x, y, z) => { const a = field(P, x + h, y - h, z - h), b = field(P, x - h, y - h, z + h), c = field(P, x - h, y + h, z - h), d = field(P, x + h, y + h, z + h); let gx = a - b - c + d, gy = -a - b + c + d, gz = -a + b - c + d; const l = Math.hypot(gx, gy, gz) || 1; return [gx / l, gy / l, gz / l]; };
  for (let i = 0; i < N; i++) {
    let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], g = grad(x, y, z), d = field(P, x, y, z); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; d = field(P, x, y, z, C); g = grad(x, y, z); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; nor.set(g, i * 3); if (paint) paint(x, y, z, C, g);
    const r = cell * 2.4, ao = Math.max(0, Math.min(1, field(P, x + g[0] * r, y + g[1] * r, z + g[2] * r) / r)) * .55 + .45; col[i * 3] = C[0] * ao; col[i * 3 + 1] = C[1] * ao * (.97 + .03 * ao); col[i * 3 + 2] = C[2] * (ao * .9 + .1);
  }
  const G = new BufferGeometry(); G.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); G.setAttribute('normal', new BufferAttribute(nor, 3)); G.setAttribute('color', new BufferAttribute(col, 3)); G.setIndex(N < 65536 ? new BufferAttribute(new Uint16Array(idx), 1) : new BufferAttribute(new Uint32Array(idx), 1)); return G;
}
export const mixc = (C, h, t) => { const c = typeof h === 'string' ? rgb(h) : h; t = t < 0 ? 0 : t > 1 ? 1 : t; C[0] += (c[0] - C[0]) * t; C[1] += (c[1] - C[1]) * t; C[2] += (c[2] - C[2]) * t; };
export const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
