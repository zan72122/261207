// 空洞の内側に生える水晶。fracture() の druse（空洞に面した多角形）を、大小の水晶ですき間なく埋める
import * as THREE from 'three';
import { rng } from '../core/rng.js';
import { oklch } from './color.js';
import { PALS } from './textures.js';
import { crystalGeometry, instanced } from './minerals.js';

const BASE = crystalGeometry(0.34);
export function buildDruse(result, shape, { pal = 0, seed = 1, max = 180 } = {}) {
  const F = result.druse, r = rng(seed * 131 + 17), P = PALS[pal % PALS.length];
  let A = 0; for (const f of F) A += f.area;
  const cap = Math.max(max, F.length), iPos = new Float32Array(cap * 3), iDir = new Float32Array(cap * 3), iCol = new Float32Array(cap * 3), iS = new Float32Array(cap * 4);
  // 色は8通りだけ作って使い回す（根もとは白く、先ほど濃い。材質側で混ぜる）
  const cols = Array.from({ length: 8 }, (_, i) => { const t = i / 7; return oklch(P.L + 0.13 - t * 0.12, P.C * (0.75 + t * 0.4), P.H + (P.H2 > P.H + 180 ? P.H2 - 360 - P.H : P.H2 - P.H) * (i % 4 === 3 ? 0.45 : 0.1 * t)); });
  const d0 = Math.sqrt((A / max) * 1.12); // となりとの間かくの目安
  let k = 0;
  const px = new Float64Array(cap), py = new Float64Array(cap), pz = new Float64Array(cap), pr = new Float64Array(cap);
  for (let fi = 0; fi < F.length; fi++) {
    const f = F[fi], L = f.loop, m = L.length / 3, [cx, cy, cz] = f.c, [nx, ny, nz] = f.n;
    const want = Math.min(Math.max(1, Math.round((max * f.area) / A)), cap - k - (F.length - fi - 1)), s0 = k;
    // ふちの直線（内向き）
    const E = new Float64Array(m * 4), cum = new Float64Array(m); let acc = 0;
    for (let i = 0; i < m; i++) {
      const a = i * 3, b = ((i + 1) % m) * 3, ex = L[b] - L[a], ey = L[b + 1] - L[a + 1], ez = L[b + 2] - L[a + 2];
      let ux = ny * ez - nz * ey, uy = nz * ex - nx * ez, uz = nx * ey - ny * ex; const q = Math.hypot(ux, uy, uz) || 1; ux /= q; uy /= q; uz /= q;
      E[i * 4] = ux; E[i * 4 + 1] = uy; E[i * 4 + 2] = uz; E[i * 4 + 3] = ux * L[a] + uy * L[a + 1] + uz * L[a + 2];
      acc += Math.abs(ux * (cx - L[a]) + uy * (cy - L[a + 1]) + uz * (cz - L[a + 2])) * q; cum[i] = acc;
    }
    const big = Math.max(1, Math.round(want * 0.16));
    for (let j = 0; j < want; j++) {
      let bs = -1e9, bx = cx, by = cy, bz = cz, be = 0;
      const tries = j < big ? 5 : 6;
      for (let t = 0; t < tries; t++) {
        let u = r() * acc, i = 0; while (i < m - 1 && cum[i] < u) i++;
        const a = i * 3, b = ((i + 1) % m) * 3, s = Math.sqrt(r()) * 0.97, w = r();
        const x = cx + (L[a] + (L[b] - L[a]) * w - cx) * s, y = cy + (L[a + 1] + (L[b + 1] - L[a + 1]) * w - cy) * s, z = cz + (L[a + 2] + (L[b + 2] - L[a + 2]) * w - cz) * s;
        let e = 1e9; for (let q = 0; q < m; q++) { const d = E[q * 4] * x + E[q * 4 + 1] * y + E[q * 4 + 2] * z - E[q * 4 + 3]; if (d < e) e = d; }
        let g = j < big ? e * 1.6 : d0 * 3; for (let q = s0; q < k; q++) { const d = Math.hypot(x - px[q], y - py[q], z - pz[q]) - pr[q] * 0.55; if (d < g) g = d; }
        if (g > bs) { bs = g; bx = x; by = y; bz = z; be = Math.max(0, e); }
      }
      const isBig = j < big, room = Math.min(1, 0.42 + (be / d0) * 0.75); // ふちでは小さく（となりのかけらへはみ出さない）
      const rad = d0 * (isBig ? r.range(0.72, 1.0) : r.range(0.4, 0.62)) * room, hgt = rad * (isBig ? r.range(1.9, 2.7) : r.range(1.3, 2.3));
      // 面に垂直な向きと、空洞の中心への向きを混ぜ、少しずつ傾ける
      const l = Math.hypot(bx, by, bz) || 1, j0 = isBig ? 0.2 : 0.34; let dx = nx * 0.55 - (bx / l) * 0.45 + r.gauss() * j0, dy = ny * 0.55 - (by / l) * 0.45 + r.gauss() * j0, dz = nz * 0.55 - (bz / l) * 0.45 + r.gauss() * j0;
      const up = dx * nx + dy * ny + dz * nz; if (up < 0.5) { dx += nx * (0.6 - up); dy += ny * (0.6 - up); dz += nz * (0.6 - up); }
      const q = Math.hypot(dx, dy, dz);
      px[k] = bx; py[k] = by; pz[k] = bz; pr[k] = rad;
      iPos[k * 3] = bx; iPos[k * 3 + 1] = by; iPos[k * 3 + 2] = bz; iDir[k * 3] = dx / q; iDir[k * 3 + 1] = dy / q; iDir[k * 3 + 2] = dz / q;
      const c = cols[(r() * 8) | 0]; iCol[k * 3] = c[0]; iCol[k * 3 + 1] = c[1]; iCol[k * 3 + 2] = c[2];
      iS[k * 4] = f.cell; iS[k * 4 + 1] = rad; iS[k * 4 + 2] = hgt; iS[k * 4 + 3] = r() * 6.283; k++;
    }
  }
  const geometry = instanced(BASE, { iPos: [iPos.subarray(0, k * 3), 3], iDir: [iDir.subarray(0, k * 3), 3], iCol: [iCol.subarray(0, k * 3), 3], iS: [iS.subarray(0, k * 4), 4] }, k);
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
  return { geometry, count: k };
}
