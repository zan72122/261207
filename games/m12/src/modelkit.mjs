// Offline modelling kit: SDF meshing (surface nets), parametric surfaces, AO baking, packing.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshoptSimplifier } from 'meshoptimizer';
import { MeshBVH } from 'three-mesh-bvh';
await MeshoptSimplifier.ready;

export const TAU = Math.PI * 2, PI = Math.PI;
export const { sin, cos, abs, min, max, sqrt, pow, exp, floor, atan2, hypot, sign, acos } = Math;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
export const mix = (a, b, t) => { t = clamp(t); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
export const ramp = (stops, t) => { // [[t,rgb],...]
  if (t <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
  return stops[stops.length - 1][1];
};
export const hash = (x, y = 0, z = 0) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - floor(s); };
export function noise(x, y = 0, z = 0) {
  const X = floor(x), Y = floor(y), Z = floor(z); let a = x - X, b = y - Y, c = z - Z;
  a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  const h = (i, j, k) => hash(X + i, Y + j, Z + k);
  return lerp(lerp(lerp(h(0, 0, 0), h(1, 0, 0), a), lerp(h(0, 1, 0), h(1, 1, 0), a), b), lerp(lerp(h(0, 0, 1), h(1, 0, 1), a), lerp(h(0, 1, 1), h(1, 1, 1), a), b), c);
}
export function rng(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- SDF primitives ---------- */
export const sd = {
  sphere: (cx, cy, cz, r) => (x, y, z) => hypot(x - cx, y - cy, z - cz) - r,
  ell: (cx, cy, cz, a, b, c) => (x, y, z) => { x -= cx; y -= cy; z -= cz; const k0 = hypot(x / a, y / b, z / c), k1 = hypot(x / (a * a), y / (b * b), z / (c * c)); return k1 < 1e-9 ? -min(a, b, c) : k0 * (k0 - 1) / k1; },
  cap: (a, b, r, r2 = r) => { const ax = a[0], ay = a[1], az = a[2], bx = b[0] - ax, by = b[1] - ay, bz = b[2] - az, L = bx * bx + by * by + bz * bz; return (x, y, z) => { x -= ax; y -= ay; z -= az; const h = clamp((x * bx + y * by + z * bz) / L); return hypot(x - bx * h, y - by * h, z - bz * h) - lerp(r, r2, h); }; },
  box: (cx, cy, cz, a, b, c, r) => (x, y, z) => { x = abs(x - cx) - a + r; y = abs(y - cy) - b + r; z = abs(z - cz) - c + r; return hypot(max(x, 0), max(y, 0), max(z, 0)) + min(max(x, y, z), 0) - r; },
  torus: (cx, cy, cz, R, r, ax = 'y') => (x, y, z) => { x -= cx; y -= cy; z -= cz; if (ax === 'z') [y, z] = [z, y]; else if (ax === 'x') [x, y] = [y, x]; return hypot(hypot(x, z) - R, y) - r; },
  cyl: (cx, cy, cz, R, h, r, ax = 'y') => (x, y, z) => { x -= cx; y -= cy; z -= cz; if (ax === 'z') [y, z] = [z, y]; else if (ax === 'x') [x, y] = [y, x]; const a = hypot(x, z) - R + r, b = abs(y) - h + r; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - r; },
  path: (pts, r) => { const s = []; for (let i = 0; i < pts.length - 1; i++) { const t0 = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1), rf = typeof r === 'function' ? r : () => r; s.push(sd.cap(pts[i], pts[i + 1], rf(t0), rf(t1))); } return (x, y, z) => { let d = 1e9; for (const f of s) { const e = f(x, y, z); if (e < d) d = e; } return d; }; },
  // polar extruded 2D shape: f2(x,y) 2D sdf in xy, half thickness h, edge round r
  ext: (f2, h, r) => (x, y, z) => { const a = f2(x, y) + r, b = abs(z) - h + r; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - r; },
};
export const U = (...f) => (x, y, z) => { let d = 1e9; for (const g of f) { const e = g(x, y, z); if (e < d) d = e; } return d; };
export const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
export const SU = (k, ...f) => (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) d = smin(d, f[i](x, y, z), k); return d; };
export const SSub = (k, a, b) => (x, y, z) => -smin(-a(x, y, z), b(x, y, z), k);
export const mirX = f => (x, y, z) => f(abs(x), y, z);
export const xf = (f, { t = [0, 0, 0], r = [0, 0, 0], s = 1 } = {}) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(...t), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1)).invert().elements; return (x, y, z) => f((m[0] * x + m[4] * y + m[8] * z + m[12]) / s, (m[1] * x + m[5] * y + m[9] * z + m[13]) / s, (m[2] * x + m[6] * y + m[10] * z + m[14]) / s) * s; };
export const heart2 = (S = 1) => (x, y) => { // rounded heart, tip down, approx unit size
  x = abs(x) / S; y = y / S + .5; let d;
  if (y + x > 1) d = hypot(x - .25, y - .75) - sqrt(2) / 4;
  else { const m = .5 * max(x + y, 0); d = sqrt(min((x) ** 2 + (y - 1) ** 2, (x - m) ** 2 + (y - m) ** 2)) * sign(x - y); }
  return d * S;
};
export const star2 = (R, k = .5, n = 5) => (x, y) => { // n-star, outer R, inner k*R
  const an = PI / n, a = atan2(x, y); let b = abs(((a + an) % (2 * an) + 2 * an) % (2 * an) - an); const l = hypot(x, y); const px = l * cos(b), py = l * sin(b);
  const ax = R, ay = 0, bx = R * k * cos(an), by = R * k * sin(an); const ex = bx - ax, ey = by - ay, wx = px - ax, wy = py - ay; const h = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey)); const dx = wx - ex * h, dy = wy - ey * h;
  return hypot(dx, dy) * ((ex * wy - ey * wx) < 0 ? 1 : -1) * 1;
};

/* ---------- meshing ---------- */
export function mesh(f, lo, hi, n = 64, { err = .0012, ratio = .0 } = {}) {
  const sx = hi[0] - lo[0], sy = hi[1] - lo[1], sz = hi[2] - lo[2], s = max(sx, sy, sz) / n;
  const nx = Math.ceil(sx / s) + 1, ny = Math.ceil(sy / s) + 1, nz = Math.ceil(sz / s) + 1, G = new Float32Array(nx * ny * nz).fill(1e3), id = (i, j, k) => i + nx * (j + ny * k), B = 6;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const d = f(lo[0] + (i + B / 2) * s, lo[1] + (j + B / 2) * s, lo[2] + (k + B / 2) * s), far = abs(d) > B * s * 1.6;
    for (let c = k; c < min(k + B, nz); c++) for (let b = j; b < min(j + B, ny); b++) for (let a = i; a < min(i + B, nx); a++) G[id(a, b, c)] = far ? d : f(lo[0] + a * s, lo[1] + b * s, lo[2] + c * s);
  }
  const vid = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], g = new Float64Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let c = 0; c < 8; c++) { g[c] = G[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (g[c] < 0) m++; }
    if (!m || m === 8) continue; let x = 0, y = 0, z = 0, c = 0;
    for (const [a, b] of E) if ((g[a] < 0) !== (g[b] < 0)) { const t = g[a] / (g[a] - g[b]); x += lerp(a & 1, b & 1, t); y += lerp(a >> 1 & 1, b >> 1 & 1, t); z += lerp(a >> 2, b >> 2, t); c++; }
    vid[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / c) * s, lo[1] + (j + y / c) * s, lo[2] + (k + z / c) * s);
  }
  const Q = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = G[id(i, j, k)] < 0;
    if (a !== (G[id(i + 1, j, k)] < 0)) Q(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)], !a);
    if (a !== (G[id(i, j + 1, k)] < 0)) Q(vid[id(i - 1, j, k - 1)], vid[id(i - 1, j, k)], vid[id(i, j, k)], vid[id(i, j, k - 1)], !a);
    if (a !== (G[id(i, j, k + 1)] < 0)) Q(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)], !a);
  }
  const e = s * .35, gr = (x, y, z) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hypot(a, b, c) || 1; return [a / l, b / l, c / l, l / (2 * e)]; };
  let pos = new Float32Array(P);
  for (let v = 0; v < pos.length; v += 3) for (let it = 0; it < 3; it++) { const d = f(pos[v], pos[v + 1], pos[v + 2]), q = gr(pos[v], pos[v + 1], pos[v + 2]), st = clamp(d / max(q[3], .5), -s * .5, s * .5); pos[v] -= q[0] * st; pos[v + 1] -= q[1] * st; pos[v + 2] -= q[2] * st; }
  let idx = new Uint32Array(I);
  if (err > 0) [idx] = MeshoptSimplifier.simplify(idx, pos, 3, floor(idx.length * ratio / 3) * 3, err, []);
  const map = new Map(), p2 = [], nn = []; const out = new Uint32Array(idx.length);
  for (let i = 0; i < idx.length; i++) { let v = map.get(idx[i]); if (v === undefined) { v = map.size; map.set(idx[i], v); const o = idx[i] * 3; p2.push(pos[o], pos[o + 1], pos[o + 2]); const q = gr(pos[o], pos[o + 1], pos[o + 2]); nn.push(q[0], q[1], q[2]); } out[i] = v; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); geo.setIndex(new THREE.BufferAttribute(out, 1)); return geo;
}
// parametric surface; fn(u,v)->[x,y,z], u,v in 0..1
export function surf(nu, nv, fn, { cu = false, cv = false, flip = false } = {}) {
  const P = [], UV = [], I = [], W = cu ? nu : nu + 1, H = cv ? nv : nv + 1;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { P.push(...fn(i / nu, j / nv)); UV.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = i + W * j, b = (i + 1) % W + W * j, c = (i + 1) % W + W * ((j + 1) % H), d = i + W * ((j + 1) % H); flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); smoothN(g); return g;
}
export function smoothN(g, tol = 1e-5) { // area-weighted normals merged by position
  const p = g.attributes.position, ix = g.index, m = new Map(), K = i => `${Math.round(p.getX(i) / tol)},${Math.round(p.getY(i) / tol)},${Math.round(p.getZ(i) / tol)}`;
  const acc = [], key = new Int32Array(p.count); for (let i = 0; i < p.count; i++) { const k = K(i); let v = m.get(k); if (v === undefined) { v = acc.length; acc.push([0, 0, 0]); m.set(k, v); } key[i] = v; }
  const a = new THREE.Vector3, b = new THREE.Vector3, c = new THREE.Vector3; for (let i = 0; i < ix.count; i += 3) { const [x, y, z] = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; a.fromBufferAttribute(p, x); b.fromBufferAttribute(p, y).sub(a); c.fromBufferAttribute(p, z).sub(a); b.cross(c); for (const q of [x, y, z]) { const t = acc[key[q]]; t[0] += b.x; t[1] += b.y; t[2] += b.z; } }
  const N = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const t = acc[key[i]], l = hypot(...t) || 1; N[i * 3] = t[0] / l; N[i * 3 + 1] = t[1] / l; N[i * 3 + 2] = t[2] / l; } g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g;
}
export const lathe = (pts, seg = 48, cr = 0) => { // pts [[r,y]..] bottom->top, optionally catmull resampled
  let p = pts.map(q => new THREE.Vector2(q[0], q[1])); if (cr) p = new THREE.SplineCurve(p).getPoints(cr); p.forEach(q => q.x = max(q.x, 0));
  const g = surf(seg, p.length - 1, (u, v) => { const q = p[Math.round(v * (p.length - 1))]; return [q.x * sin(u * TAU), q.y, q.x * cos(u * TAU)]; }, { cu: true }); return g;
};
export const tube = (pts, r, seg = 40, rad = 10, closed = false) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed), rf = typeof r === 'function' ? r : () => r, F = c.computeFrenetFrames(seg, closed); const P = []; for (let i = 0; i <= seg; i++) P.push(c.getPointAt(i / seg)); const t = surf(rad, seg, (u, v) => { const i = Math.round(v * seg), k = rf(v), a = u * TAU, n = F.normals[i % (closed ? seg : seg + 1)], b = F.binormals[i % (closed ? seg : seg + 1)], q = P[i]; return [q.x + k * (cos(a) * n.x + sin(a) * b.x), q.y + k * (cos(a) * n.y + sin(a) * b.y), q.z + k * (cos(a) * n.z + sin(a) * b.z)]; }, { cu: true }); return t; };
export const prim = { sphere: (r, a = 24, b = 16) => mergeSmooth(new THREE.SphereGeometry(r, a, b)), cyl: (...a) => new THREE.CylinderGeometry(...a), torus: (...a) => mergeSmooth(new THREE.TorusGeometry(...a)) };
function mergeSmooth(g) { return g; }
export function facet(polys) { // flat polygons -> geometry w/ flat normals (each poly: [[x,y,z],...] ccw)
  const P = [], N = []; for (const q of polys) { const a = new THREE.Vector3(...q[0]); const n = new THREE.Vector3(); for (let i = 1; i < q.length - 1; i++) n.add(new THREE.Vector3(...q[i]).sub(a).cross(new THREE.Vector3(...q[i + 1]).sub(a))); n.normalize(); for (let i = 1; i < q.length - 1; i++) for (const v of [q[0], q[i], q[i + 1]]) { P.push(...v); N.push(n.x, n.y, n.z); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex([...Array(P.length / 3).keys()]); return g;
}

/* ---------- model assembly ---------- */
export class Model {
  constructor(name) { this.name = name; this.parts = []; }
  // mat: {c: rgb|fn(p,n,u,v), m, r, k (0 plain,1 pearl,2 gem,3 frosted glass), g: group name}
  add(geo, mat, tf) { geo = geo.clone(); if (tf) { const m = new THREE.Matrix4().compose(new THREE.Vector3(...(tf.t || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(tf.r || [0, 0, 0]))), new THREE.Vector3(...(Array.isArray(tf.s) ? tf.s : [tf.s || 1, tf.s || 1, tf.s || 1]))); geo.applyMatrix4(m); if (m.determinant() < 0) { const ix = geo.index; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, a); } } } this.parts.push({ geo, mat }); return this; }
  bake({ rays = 96, size = 0, center = true, rot = [0, 0, 0], aoDist = .6, aoPow = 1, floor: fl = null } = {}) {
    const P = [], N = [], C = [], T = [], I = [], grp = []; let base = 0;
    for (const { geo, mat } of this.parts) {
      const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv, ix = geo.index, i0 = I.length;
      for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)], b = [n.getX(i), n.getY(i), n.getZ(i)], u = uv ? uv.getX(i) : 0, v = uv ? uv.getY(i) : 0, f = x => typeof x === 'function' ? x(a, b, u, v) : x; P.push(...a); N.push(...b); C.push(...f(mat.c)); T.push(clamp(f(mat.m ?? 0)), clamp(f(mat.r ?? .5)), f(mat.k ?? 0), clamp(f(mat.e ?? 0))); }
      for (let i = 0; i < ix.count; i++) I.push(ix.getX(i) + base); base += p.count; grp.push([mat.g || 'o', i0, I.length - i0]);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)));
    g.computeBoundingBox(); const bb = g.boundingBox, ct = bb.getCenter(new THREE.Vector3), sz = bb.getSize(new THREE.Vector3); if (center) g.translate(-ct.x, -ct.y, -ct.z); let k = 1; if (size) { k = size / max(sz.x, sz.y, sz.z); g.scale(k, k, k); }
    g.computeBoundingBox(); const D = g.boundingBox.getSize(new THREE.Vector3).length();
    const AO = new Float32Array(g.attributes.position.count).fill(1);
    if (rays) {
      const occ = new THREE.BufferGeometry(); occ.setAttribute('position', g.attributes.position); const oi = []; for (const [gn, s, c] of grp) if (gn !== 'glass') for (let i = 0; i < c; i++) oi.push(I[s + i]); occ.setIndex(oi); const bvh = new MeshBVH(occ), ray = new THREE.Ray(), nv = new THREE.Vector3, t1 = new THREE.Vector3, t2 = new THREE.Vector3, far = D * aoDist, pa = g.attributes.position, na = g.attributes.normal, dirs = [];
      for (let i = 0; i < rays; i++) { const a = (i + .5) / rays, r = sqrt(a), ph = i * 2.39996; dirs.push([r * cos(ph), r * sin(ph), sqrt(1 - a)]); }
      for (let i = 0; i < pa.count; i++) { nv.fromBufferAttribute(na, i); if (abs(nv.x) < .8) t1.set(1, 0, 0); else t1.set(0, 1, 0); t1.cross(nv).normalize(); t2.crossVectors(nv, t1); let o = 0; for (const d of dirs) { ray.direction.set(0, 0, 0).addScaledVector(t1, d[0]).addScaledVector(t2, d[1]).addScaledVector(nv, d[2]).normalize(); ray.origin.fromBufferAttribute(pa, i).addScaledVector(nv, D * .004); if (fl !== null && ray.direction.y < 0) { const q = (fl * k - ray.origin.y) / ray.direction.y; if (q > 0 && q < far) { o += 1 - q / far; continue; } } const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, far); if (h) o += 1 - h.distance / far; } AO[i] = pow(clamp(1 - o / rays), aoPow); }
    }
    this.out = { name: this.name, pos: g.attributes.position.array, nor: g.attributes.normal.array, col: C, mat: T, ao: AO, idx: I, grp }; return this;
  }
}
export function pack(models) { // -> {json, bin}
  const head = [], chunks = []; let off = 0; const put = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), pad = (4 - u.length % 4) % 4, o = off; chunks.push(u); if (pad) chunks.push(new Uint8Array(pad)); off += u.length + pad; return o; };
  for (const { out: m } of models) {
    const n = m.pos.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < m.pos.length; i++) { lo[i % 3] = min(lo[i % 3], m.pos[i]); hi[i % 3] = max(hi[i % 3], m.pos[i]); }
    // reorder groups: merge same-group ranges
    const names = [...new Set(m.grp.map(g => g[0]))], idx = [], groups = []; for (const nm of names) { const s = idx.length; for (const [g, a, c] of m.grp) if (g === nm) for (let i = 0; i < c; i++) idx.push(m.idx[a + i]); groups.push([nm, s, idx.length - s]); }
    // planar streams compress better
    const p = [new Uint16Array(n), new Uint16Array(n), new Uint16Array(n)]; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) p[c][i] = Math.round((m.pos[i * 3 + c] - lo[c]) / max(hi[c] - lo[c], 1e-6) * 65535);
    const nb = [0, 1, 2].map(c => Int8Array.from({ length: n }, (_, i) => Math.round(clamp(m.nor[i * 3 + c], -1, 1) * 127))), cb = [0, 1, 2].map(c => Uint8Array.from({ length: n }, (_, i) => Math.round(clamp(m.col[i * 3 + c]) * 255))), ab = Uint8Array.from(m.ao, x => Math.round(x * 255)), tb = [0, 1, 2, 3].map(c => Uint8Array.from({ length: n }, (_, i) => c === 2 ? m.mat[i * 4 + 2] * 32 : Math.round(m.mat[i * 4 + c] * 255)));
    const ix = new Int32Array(idx.length); let pv = 0; for (let i = 0; i < idx.length; i++) { ix[i] = idx[i] - pv; pv = idx[i]; } const i16 = n < 32767; const ixa = i16 ? Int16Array.from(ix) : ix;
    head.push({ n: m.name, v: n, i: idx.length, s: i16 ? 1 : 0, lo: lo.map(x => +x.toFixed(5)), hi: hi.map(x => +x.toFixed(5)), g: groups, o: [...p.map(put), ...nb.map(put), ...cb.map(put), put(ab), ...tb.map(put), put(ixa)] });
  }
  const bin = new Uint8Array(off); let o = 0; for (const c of chunks) { bin.set(c, o); o += c.length; } return { head, bin };
}
export { THREE, mergeVertices };
