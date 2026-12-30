// 粘土のように形をつなげて彫るための距離関数と、表面を取り出す係（surface nets）
import * as THREE from 'three';
export const sph = (x, y, z, a, b, c, r) => Math.hypot(x - a, y - b, z - c) - r;
export function ell(x, y, z, a, b, c, rx, ry, rz) {
  x -= a; y -= b; z -= c; const k0 = Math.hypot(x / rx, y / ry, z / rz); if (k0 < 1e-6) return -Math.min(rx, ry, rz);
  return k0 * (k0 - 1) / Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
}
export function cap(x, y, z, ax, ay, az, bx, by, bz, r1, r2 = r1) {
  const px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az; let t = (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz);
  t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - (r1 + (r2 - r1) * t);
}
export function rbox(x, y, z, hx, hy, hz, r) {
  const a = Math.abs(x) - hx + r, b = Math.abs(y) - hy + r, c = Math.abs(z) - hz + r;
  return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - r;
}
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k);

const E = 1e-3;
// f(x,y,z)=距離  paint(x,y,z,nx,ny,nz)=[r,g,b, 毛の長さ, ほっぺの濃さ]
export function sculpt(f, lo, hi, cell, paint) {
  const nx = Math.ceil((hi[0] - lo[0]) / cell), ny = Math.ceil((hi[1] - lo[1]) / cell), nz = Math.ceil((hi[2] - lo[2]) / cell);
  const X = nx + 1, Y = ny + 1, Z = nz + 1, D = new Float32Array(X * Y * Z), B = 4;
  // 表面から遠いかたまりは中心の値だけで済ませる
  for (let bz = 0; bz < Z; bz += B) for (let by = 0; by < Y; by += B) for (let bx = 0; bx < X; bx += B) {
    const c = f(lo[0] + (bx + 1.5) * cell, lo[1] + (by + 1.5) * cell, lo[2] + (bz + 1.5) * cell), far = Math.abs(c) > cell * B * 1.35;
    for (let z = bz; z < Math.min(bz + B, Z); z++) for (let y = by; y < Math.min(by + B, Y); y++) for (let x = bx; x < Math.min(bx + B, X); x++)
      D[x + X * (y + Y * z)] = far ? c : f(lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], C8 = [0, 1, X, X + 1, X * Y, X * Y + 1, X * Y + X, X * Y + X + 1];
  const ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], d = new Float32Array(8);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const o = x + X * (y + Y * z); let m = 0; for (let i = 0; i < 8; i++) { d[i] = D[o + C8[i]]; if (d[i] < 0) m |= 1 << i; } if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of ED) if ((d[a] < 0) !== (d[b] < 0)) { const t = d[a] / (d[a] - d[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    id[x + nx * (y + ny * z)] = P.length / 3; P.push(lo[0] + (x + sx / n) * cell, lo[1] + (y + sy / n) * cell, lo[2] + (z + sz / n) * cell);
  }
  const quad = (a, b, c, e, flip) => { if (a < 0 || b < 0 || c < 0 || e < 0) return; flip ? I.push(a, c, b, a, e, c) : I.push(a, b, c, a, c, e); };
  const at = (x, y, z) => id[x + nx * (y + ny * z)];
  for (let z = 1; z < nz; z++) for (let y = 1; y < ny; y++) for (let x = 0; x < nx; x++) { const o = x + X * (y + Y * z), s = D[o] < 0; if (s !== D[o + 1] < 0) quad(at(x, y - 1, z - 1), at(x, y, z - 1), at(x, y, z), at(x, y - 1, z), !s); }
  for (let z = 1; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 1; x < nx; x++) { const o = x + X * (y + Y * z), s = D[o] < 0; if (s !== D[o + X] < 0) quad(at(x - 1, y, z - 1), at(x, y, z - 1), at(x, y, z), at(x - 1, y, z), s); }
  for (let z = 0; z < nz; z++) for (let y = 1; y < ny; y++) for (let x = 1; x < nx; x++) { const o = x + X * (y + Y * z), s = D[o] < 0; if (s !== D[o + X * Y] < 0) quad(at(x - 1, y - 1, z), at(x, y - 1, z), at(x, y, z), at(x - 1, y, z), !s); }
  const nv = P.length / 3, pos = new Float32Array(P), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), fur = new Float32Array(nv * 2);
  for (let i = 0; i < nv; i++) {
    let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], gx, gy, gz;
    for (let k = 0; k < 3; k++) {
      const v = f(x, y, z); gx = f(x + E, y, z) - f(x - E, y, z); gy = f(x, y + E, z) - f(x, y - E, z); gz = f(x, y, z + E) - f(x, y, z - E);
      const l = Math.hypot(gx, gy, gz) || 1, s = l / (2 * E); gx /= l; gy /= l; gz /= l; if (k < 2) { const q = Math.max(-cell, Math.min(cell, v / Math.max(.4, s))); x -= gx * q; y -= gy * q; z -= gz * q; }
    }
    pos.set([x, y, z], i * 3); nor.set([gx, gy, gz], i * 3);
    if (paint) { const c = paint(x, y, z, gx, gy, gz); col.set([c[0], c[1], c[2]], i * 3); fur[i * 2] = c[3] === undefined ? 1 : c[3]; fur[i * 2 + 1] = c[4] || 0; } else { col.fill(1, i * 3, i * 3 + 3); fur[i * 2] = 1; }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aFur', new THREE.BufferAttribute(fur, 2));
  g.setIndex(new THREE.BufferAttribute(nv > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); g.computeBoundingSphere(); return g;
}
// 点 (x,y,z) から向き (dx,dy,dz) に進み、表面にぶつかる位置を返す（目や鼻をのせる所を探す）
export function hit(f, x, y, z, dx, dy, dz) { let t = 0; for (let i = 0; i < 90; i++) { const d = f(x + dx * t, y + dy * t, z + dz * t); if (d < 5e-4) break; t += d * .8; if (t > 9) break; } return [x + dx * t, y + dy * t, z + dz * t]; }
export function grad(f, x, y, z) { const a = f(x + E, y, z) - f(x - E, y, z), b = f(x, y + E, z) - f(x, y - E, z), c = f(x, y, z + E) - f(x, y, z - E), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; }
