// Triangle soup by material slot. Every vertex: position, normal, uv (in tiles), tint (linear, multiplies the map).
import * as THREE from 'three';

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** A place to build on: x along, y up, h out of the face. */
export function frame(o, X, Y) {
  X = unit(X); Y = unit(Y); const N = cross(X, Y);
  const f = { o, X, Y, N };
  f.p = (x, y, h = 0) => [o[0] + X[0] * x + Y[0] * y + N[0] * h, o[1] + X[1] * x + Y[1] * y + N[1] * h, o[2] + X[2] * x + Y[2] * y + N[2] * h];
  f.d = (x, y, h) => [X[0] * x + Y[0] * y + N[0] * h, X[1] * x + Y[1] * y + N[1] * h, X[2] * x + Y[2] * y + N[2] * h];
  f.at = (x, y, h = 0) => frame(f.p(x, y, h), X, Y);
  return f;
}

export class Slot {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.col = []; this.idx = []; this.n = 0; }
  v(p, n, u, v, c = WHITE) { this.pos.push(p[0], p[1], p[2]); this.nor.push(n[0], n[1], n[2]); this.uv.push(u, v); this.col.push(c[0], c[1], c[2]); return this.n++; }
  tri(a, b, c) { this.idx.push(a, b, c); }
  quad(a, b, c, d) { this.idx.push(a, b, c, a, c, d); }
  /** A sheet of (nx + 1) by (ny + 1) points from fn(i, j) -> [p, u, v, tint]; normals follow the shape. */
  sheet(nx, ny, fn, flip = false) {
    const P = [], first = this.n, w = nx + 1;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) P.push(fn(i, j));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const a = P[j * w + Math.max(0, i - 1)][0], b = P[j * w + Math.min(nx, i + 1)][0], c = P[Math.max(0, j - 1) * w + i][0], d = P[Math.min(ny, j + 1) * w + i][0];
      let n = unit(cross(sub(b, a), sub(d, c))); if (flip) n = mul(n, -1);
      const q = P[j * w + i]; this.v(q[0], n, q[1], q[2], q[3]);
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = first + j * w + i; flip ? this.quad(a, a + w, a + w + 1, a + 1) : this.quad(a, a + 1, a + w + 1, a + w); }
  }
}
export const WHITE = [1, 1, 1];

export class Build {
  constructor(lod = 'near') { this.lod = lod; this.slots = {}; this.marks = []; }
  slot(name) { return (this.slots[name] ??= new Slot()); }
  get triangles() { return Object.values(this.slots).reduce((s, x) => s + x.idx.length / 3, 0); }
  /** One BufferGeometry for each slot. */
  geometries() {
    return Object.fromEntries(Object.entries(this.slots).map(([name, s]) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(s.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(s.nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(s.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(s.col, 3));
      g.setIndex(s.n > 65535 ? new THREE.Uint32BufferAttribute(s.idx, 1) : new THREE.Uint16BufferAttribute(s.idx, 1)); return [name, g];
    }));
  }
}
