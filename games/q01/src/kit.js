// 造形の道具箱：丸みのある部品を頂点カラー付きで1メッシュに束ねる
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, lerp, TAU, noise3 } from './util.js';

const M4 = THREE.Matrix4, V3 = THREE.Vector3;
// 44三角形で角が丸く見える箱（面法線を角で共有し、面取り部で法線を補間する）
function cbox(w, h, d, r) {
  const X = w / 2, Y = h / 2, Z = d / 2, P = [], N = [], I = [], id = {};
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const k = `${sx}${sy}${sz}`; id[k] = P.length / 3; P.push(sx * X, sy * (Y - r), sz * (Z - r), sx * (X - r), sy * Y, sz * (Z - r), sx * (X - r), sy * (Y - r), sz * Z); N.push(sx, 0, 0, 0, sy, 0, 0, 0, sz); }
  const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const tri = (i, j, k) => { a.fromArray(P, i * 3); b.fromArray(P, j * 3); c.fromArray(P, k * 3); v.copy(b).sub(a).cross(c.clone().sub(a)); const m = a.add(b).add(c); if (v.dot(m) < 0) I.push(i, k, j); else I.push(i, j, k); };
  const quad = (i, j, k, l) => { tri(i, j, k); tri(i, k, l); }, at = (x, y, z, o) => id[`${x}${y}${z}`] + o, S = [-1, 1];
  for (const s of S) { quad(at(s, -1, -1, 0), at(s, 1, -1, 0), at(s, 1, 1, 0), at(s, -1, 1, 0)); quad(at(-1, s, -1, 1), at(1, s, -1, 1), at(1, s, 1, 1), at(-1, s, 1, 1)); quad(at(-1, -1, s, 2), at(1, -1, s, 2), at(1, 1, s, 2), at(-1, 1, s, 2)); for (const t of S) { quad(at(s, t, -1, 0), at(s, t, 1, 0), at(s, t, 1, 1), at(s, t, -1, 1)); quad(at(s, -1, t, 0), at(s, 1, t, 0), at(s, 1, t, 2), at(s, -1, t, 2)); quad(at(-1, s, t, 1), at(1, s, t, 1), at(1, s, t, 2), at(-1, s, t, 2)); for (const u of S) tri(at(s, t, u, 0), at(s, t, u, 1), at(s, t, u, 2)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
export const G = {
  rbox: (w, h, d, r = 0.05, s = Math.max(w, h, d) > 1.6 ? 2 : 1) => s === 1 ? cbox(w, h, d, Math.min(r, w * .42, h * .42, d * .42)) : new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)),
  sph: (r = 1, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b),
  ell: (x, y, z, a = 20, b = 14) => new THREE.SphereGeometry(1, a, b).scale(x, y, z),
  cyl: (rt, rb, h, s = 16, open = false) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open),
  // 角を丸めた円柱
  rcyl: (rt, rb, h, bev = 0.03, s = 18) => { const b = Math.min(bev, h / 2, rt, rb), p = [[0, -h / 2]]; for (let i = 0; i <= 3; i++) { const a = -Math.PI / 2 + i / 3 * Math.PI / 2; p.push([rb - b + Math.cos(a) * b, -h / 2 + b + Math.sin(a) * b]); } for (let i = 0; i <= 3; i++) { const a = i / 3 * Math.PI / 2; p.push([rt - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b]); } p.push([0, h / 2]); return G.lathe(p, s); },
  cone: (r, h, s = 16) => new THREE.ConeGeometry(r, h, s),
  tor: (R, r, a = 10, b = 28, arc = TAU) => new THREE.TorusGeometry(R, r, a, b, arc),
  cap: (r, h, a = 6, b = 12) => new THREE.CapsuleGeometry(r, h, a, b),
  // 面の向きは輪郭の向きで決まるため、外を向くように並びをそろえる
  lathe: (pts, s = 24) => { let v = 0; for (let i = 1; i < pts.length; i++) v += (pts[i][0] + pts[i - 1][0]) * (pts[i][1] - pts[i - 1][1]); if (v < 0) pts = pts.slice().reverse(); return new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(0, p[0]), p[1])), s); },
  ext: (shape, d, bev = 0.02, seg = 2, cs = 8) => { const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: seg, curveSegments: cs }); g.translate(0, 0, -d / 2); return g; },
  tube: (pts, r, seg = 24, rs = 8, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? new V3(...p) : p), closed), seg, r, rs, closed),
};
export const T = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new M4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz));

export class Builder {
  constructor() { this.parts = []; this.stack = [new M4()]; }
  push(m) { this.stack.push(this.stack.at(-1).clone().multiply(m)); return this; }
  pop() { this.stack.pop(); return this; }
  // color: THREE.Color | (x,y,z,n)=>Color   surf: rough, metal, dust
  add(g, color, m = null, { rough = 0.82, metal = 0, dust = 1, ao = true, vary = 0 } = {}) {
    if (g.index) { const ng = g.toNonIndexed(); g = ng; }
    const mm = this.stack.at(-1).clone(); if (m) mm.multiply(m);
    this.parts.push({ g, color, mm, rough, metal, dust, ao, vary }); return this;
  }
  build({ ao = 0.75, aoRange = 0.55, grid = 0.09, ground = true } = {}) {
    let n = 0; for (const p of this.parts) n += p.g.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Cc = new Float32Array(n * 3), S = new Float32Array(n * 4);
    const v = new V3(), nn = new V3(), nm = new THREE.Matrix3(); let o = 0;
    const useAO = new Uint8Array(n);
    for (const p of this.parts) {
      const a = p.g.attributes.position, b = p.g.attributes.normal; nm.getNormalMatrix(p.mm); const flip = p.mm.determinant() < 0;
      const base = o; let cx = 0, cy = 0, cz = 0;
      for (let i = 0; i < a.count; i++) {
        const src = flip ? (i - i % 3) + [0, 2, 1][i % 3] : i;
        v.fromBufferAttribute(a, src).applyMatrix4(p.mm); nn.fromBufferAttribute(b, src).applyMatrix3(nm).normalize();
        P[o * 3] = v.x; P[o * 3 + 1] = v.y; P[o * 3 + 2] = v.z; N[o * 3] = nn.x; N[o * 3 + 1] = nn.y; N[o * 3 + 2] = nn.z;
        const c = typeof p.color === 'function' ? p.color(v, nn) : p.color; const q = 1 + p.vary * (noise3(v.x * 5 + 11, v.y * 5, v.z * 5) - 0.5) * 2;
        Cc[o * 3] = c.r * q; Cc[o * 3 + 1] = c.g * q; Cc[o * 3 + 2] = c.b * q;
        S[o * 4] = p.rough; S[o * 4 + 1] = p.metal; S[o * 4 + 2] = p.dust; useAO[o] = p.ao ? 1 : 0; o++;
      }
    }
    if (ao > 0) voxelAO(P, N, Cc, useAO, ao, aoRange, grid, ground);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); g.setAttribute('aSurf', new THREE.BufferAttribute(S, 4));
    g.computeBoundingSphere(); return weld(g);
  }
}

// 同一頂点をまとめ、頂点処理とメモリを軽くする
function weld(g) {
  const A = ['position', 'normal', 'color', 'aSurf'].map(k => g.attributes[k]), n = A[0].count, map = new Map(), idx = new Uint32Array(n), keep = [];
  const q = (v, k) => Math.round(v * k);
  for (let i = 0; i < n; i++) {
    const p = A[0].array, m = A[1].array, c = A[2].array, s = A[3].array;
    const key = q(p[i * 3], 2000) + ',' + q(p[i * 3 + 1], 2000) + ',' + q(p[i * 3 + 2], 2000) + ',' + q(m[i * 3], 40) + ',' + q(m[i * 3 + 1], 40) + ',' + q(m[i * 3 + 2], 40) + ',' + q(c[i * 3], 90) + ',' + q(c[i * 3 + 1], 90) + ',' + q(s[i * 4], 20);
    let k = map.get(key); if (k === undefined) { k = keep.length; map.set(key, k); keep.push(i); } idx[i] = k;
  }
  const o = new THREE.BufferGeometry();
  ['position', 'normal', 'color', 'aSurf'].forEach((k, a) => { const it = A[a].itemSize, src = A[a].array, d = new Float32Array(keep.length * it); keep.forEach((i, j) => { for (let c = 0; c < it; c++) d[j * it + c] = src[i * it + c]; }); o.setAttribute(k, new THREE.BufferAttribute(d, it)); });
  o.setIndex(new THREE.BufferAttribute(keep.length < 65536 ? Uint16Array.from(idx) : idx, 1)); o.computeBoundingSphere(); return o;
}

const DIRS = []; { const n = 22, ga = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y); DIRS.push([Math.cos(ga * i) * r, y, Math.sin(ga * i) * r]); } }
function voxelAO(P, N, C, use, k, range, cell, ground) {
  const n = P.length / 3; let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { a[c] = Math.min(a[c], P[i * 3 + c]); b[c] = Math.max(b[c], P[i * 3 + c]); }
  const d = [0, 1, 2].map(c => Math.ceil((b[c] - a[c]) / cell) + 3); const vox = new Uint8Array(d[0] * d[1] * d[2]);
  const at = (x, y, z) => { const i = Math.floor((x - a[0]) / cell) + 1, j = Math.floor((y - a[1]) / cell) + 1, q = Math.floor((z - a[2]) / cell) + 1; return i < 0 || j < 0 || q < 0 || i >= d[0] || j >= d[1] || q >= d[2] ? -1 : (q * d[1] + j) * d[0] + i; };
  for (let t = 0; t < n; t += 3) { // 三角形を粗く埋める
    const A = t * 3; let m = 0; for (let e = 0; e < 3; e++) { const p = A + e * 3, q = A + ((e + 1) % 3) * 3; m = Math.max(m, Math.hypot(P[p] - P[q], P[p + 1] - P[q + 1], P[p + 2] - P[q + 2])); }
    const s = Math.min(40, Math.ceil(m / cell * 1.1)) || 1;
    for (let i = 0; i <= s; i++) for (let j = 0; j <= s - i; j++) { const u = i / s, v = j / s, w = 1 - u - v; const id = at(P[A] * w + P[A + 3] * u + P[A + 6] * v, P[A + 1] * w + P[A + 4] * u + P[A + 7] * v, P[A + 2] * w + P[A + 5] * u + P[A + 8] * v); if (id >= 0) vox[id] = 1; }
  }
  const cache = new Map();
  for (let i = 0; i < n; i++) {
    if (!use[i]) continue;
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
    const key = Math.round(x * 60) + ',' + Math.round(y * 60) + ',' + Math.round(z * 60) + ',' + Math.round(nx * 4) + ',' + Math.round(ny * 4) + ',' + Math.round(nz * 4);
    let f = cache.get(key);
    if (f === undefined) {
      let occ = 0, tot = 0; const ox = x + nx * cell * 1.6, oy = y + ny * cell * 1.6, oz = z + nz * cell * 1.6;
      for (const D of DIRS) { const c = D[0] * nx + D[1] * ny + D[2] * nz; if (c < 0.12) continue; tot += c; for (let s = 0; s < 5; s++) { const r = cell * 0.7 + (range - cell * 0.7) * (s / 4) ** 1.4; const py = oy + D[1] * r; if (ground && py < 0) { occ += c * (1 - s / 6) * 0.75; break; } const id = at(ox + D[0] * r, py, oz + D[2] * r); if (id >= 0 && vox[id]) { occ += c * (1 - s / 6); break; } } }
      f = 1 - k * Math.pow(occ / Math.max(tot, 1e-4), 1.15); cache.set(key, f);
    }
    // 黒ではなく青紫へ沈める
    C[i * 3] *= lerp(0.10, 1, f); C[i * 3 + 1] *= lerp(0.09, 1, f); C[i * 3 + 2] *= lerp(0.22, 1, f);
  }
}
