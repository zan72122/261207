// 造形の道具箱: 色(OKLCH)、ノイズ、SDF から継ぎ目のない立体を作る処理、頂点ごとに質感を持つ共通マテリアル。
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ease = {
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
  io: (t) => t * t * (3 - 2 * t),
  back: (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2),
  elastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 9 - 0.75) * TAU / 3) + 1),
};

// OKLCH → 線形 sRGB
export function ok(L, C, H) {
  const h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return new THREE.Color(Math.max(0, 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), Math.max(0, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), Math.max(0, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s));
}

export function rand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (x, y, z = 0) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647 ^ 0x5bd1e995); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function noise2(x, y, wrap = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const w = (n) => (wrap ? ((n % wrap) + wrap) % wrap : n);
  return lerp(lerp(hash(w(xi), w(yi)), hash(w(xi + 1), w(yi)), u), lerp(hash(w(xi), w(yi + 1)), hash(w(xi + 1), w(yi + 1)), u), v);
}
export const fbm = (x, y, o = 4, wrap = 0) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * noise2(x * f, y * f, wrap * f); a *= 0.5; f *= 2; } return s / (1 - Math.pow(0.5, o)); };

// 継ぎ目なく並ぶ共通ノイズ。R=ゆるやかなむら G=細かな粒 BA=粒の傾き
let noiseTex;
export function noiseTexture() {
  if (noiseTex) return noiseTex;
  const N = 256, h = new Float32Array(N * N), d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = fbm(x / 4, y / 4, 2, 64) * 0.55 + fbm(x / 16, y / 16, 3, 16) * 0.45;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, gx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], gy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x];
    d[i * 4] = clamp(fbm(x / 32, y / 32, 5, 8)) * 255; d[i * 4 + 1] = clamp(h[i]) * 255;
    d[i * 4 + 2] = clamp(0.5 + gx * 1.6) * 255; d[i * 4 + 3] = clamp(0.5 + gy * 1.6) * 255;
  }
  noiseTex = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping; noiseTex.magFilter = THREE.LinearFilter; noiseTex.minFilter = THREE.LinearMipmapLinearFilter; noiseTex.generateMipmaps = true; noiseTex.anisotropy = 4; noiseTex.needsUpdate = true;
  return noiseTex;
}

// ---- SDF 部品 ------------------------------------------------------------
const P = (d, bb, c, o) => ({ d, bb, c, m: o.m || [0.62, 0, 0], k: o.k ?? 0.05, sub: o.sub, paint: o.paint, soft: o.soft ?? 0.03 });
export const sph = (x, y, z, r, c, o = {}) => P((a, b, e) => Math.hypot(a - x, b - y, e - z) - r, [x - r, y - r, z - r, x + r, y + r, z + r], c, o);
export function ell(x, y, z, rx, ry, rz, c, o = {}) {
  const e = new THREE.Euler(...(o.rot || [0, 0, 0])), q = new THREE.Matrix4().makeRotationFromEuler(e).invert().elements, R = Math.max(rx, ry, rz);
  return P((a, b, d) => {
    a -= x; b -= y; d -= z;
    const u = q[0] * a + q[4] * b + q[8] * d, v = q[1] * a + q[5] * b + q[9] * d, w = q[2] * a + q[6] * b + q[10] * d;
    const k0 = Math.hypot(u / rx, v / ry, w / rz), k1 = Math.hypot(u / (rx * rx), v / (ry * ry), w / (rz * rz));
    return k1 < 1e-6 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1;
  }, [x - R, y - R, z - R, x + R, y + R, z + R], c, o);
}
export function cap(ax, ay, az, bx, by, bz, ra, rb, c, o = {}) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, L = dx * dx + dy * dy + dz * dz || 1e-9, R = Math.max(ra, rb);
  return P((x, y, z) => { const t = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / L); return Math.hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - lerp(ra, rb, t); },
    [Math.min(ax, bx) - R, Math.min(ay, by) - R, Math.min(az, bz) - R, Math.max(ax, bx) + R, Math.max(ay, by) + R, Math.max(az, bz) + R], c, o);
}
export function rbox(x, y, z, hx, hy, hz, r, c, o = {}) {
  const e = new THREE.Euler(...(o.rot || [0, 0, 0])), q = new THREE.Matrix4().makeRotationFromEuler(e).invert().elements, R = Math.hypot(hx, hy, hz);
  return P((a, b, d) => {
    a -= x; b -= y; d -= z;
    const u = Math.abs(q[0] * a + q[4] * b + q[8] * d) - hx + r, v = Math.abs(q[1] * a + q[5] * b + q[9] * d) - hy + r, w = Math.abs(q[2] * a + q[6] * b + q[10] * d) - hz + r;
    return Math.hypot(Math.max(u, 0), Math.max(v, 0), Math.max(w, 0)) + Math.min(Math.max(u, v, w), 0) - r;
  }, [x - R, y - R, z - R, x + R, y + R, z + R], c, o);
}
export const fn = (d, bb, c, o = {}) => P(d, bb, c, o);

function field(prims) {
  const solid = prims.filter((p) => !p.paint);
  return (x, y, z) => {
    let D = 1e9;
    for (let i = 0; i < solid.length; i++) {
      const p = solid[i], d = p.d(x, y, z), k = p.k;
      if (p.sub) { if (k > 0) { const h = clamp(0.5 - 0.5 * (D + d) / k); D = lerp(D, -d, h) + k * h * (1 - h); } else D = Math.max(D, -d); }
      else if (k > 0 && D < 1e8) { const h = clamp(0.5 + 0.5 * (D - d) / k); D = lerp(D, d, h) - k * h * (1 - h); }
      else D = Math.min(D, d);
    }
    return D;
  };
}

// サーフェスネット法でメッシュ化。頂点は面へ寄せ、法線と奥まりの影(AO)も SDF から直接求める。
function mesh(prims, h, aoLen) {
  const f = field(prims), bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (const p of prims) if (!p.sub && !p.paint) for (let i = 0; i < 3; i++) { bb[i] = Math.min(bb[i], p.bb[i]); bb[i + 3] = Math.max(bb[i + 3], p.bb[i + 3]); }
  const B = 4, o = [bb[0] - h * 2.3, bb[1] - h * 2.3, bb[2] - h * 2.3];
  const n = [0, 1, 2].map((i) => Math.ceil((bb[i + 3] - bb[i] + h * 4.6) / h / B) * B + 1), [nx, ny, nz] = n;
  const V = new Float32Array(nx * ny * nz).fill(1e3), at = (i, j, k) => i + nx * (j + ny * k);
  const reach = h * B * 0.87 * 1.55 + 0.02;
  for (let k = 0; k < nz - 1; k += B) for (let j = 0; j < ny - 1; j += B) for (let i = 0; i < nx - 1; i += B) {
    const c = f(o[0] + (i + B / 2) * h, o[1] + (j + B / 2) * h, o[2] + (k + B / 2) * h), skip = Math.abs(c) > reach;
    for (let c3 = 0; c3 <= B; c3++) for (let c2 = 0; c2 <= B; c2++) for (let c1 = 0; c1 <= B; c1++) {
      const q = at(i + c1, j + c2, k + c3);
      if (skip) { if (V[q] === 1e3) V[q] = c > 0 ? 999 : -999; } else if (Math.abs(V[q]) > 900) V[q] = f(o[0] + (i + c1) * h, o[1] + (j + c2) * h, o[2] + (k + c3) * h);
    }
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], col = [], mat = [], idx = [], e = h * 0.35;
  const grad = (x, y, z) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
  const ed = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = [V[at(i, j, k)], V[at(i + 1, j, k)], V[at(i, j + 1, k)], V[at(i + 1, j + 1, k)], V[at(i, j, k + 1)], V[at(i + 1, j, k + 1)], V[at(i, j + 1, k + 1)], V[at(i + 1, j + 1, k + 1)]];
    let neg = 0; for (const q of v) if (q < 0) neg++;
    if (!neg || neg === 8) continue;
    let x = 0, y = 0, z = 0, c = 0;
    for (const [a, b] of ed) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += lerp(a & 1, b & 1, t); y += lerp((a >> 1) & 1, (b >> 1) & 1, t); z += lerp(a >> 2, b >> 2, t); c++; }
    x = o[0] + (i + x / c) * h; y = o[1] + (j + y / c) * h; z = o[2] + (k + z / c) * h;
    let g = grad(x, y, z);
    for (let s = 0; s < 2; s++) { const d = clamp(f(x, y, z), -h * 0.5, h * 0.5); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; g = grad(x, y, z); }
    let r = 0, gg = 0, b = 0, m0 = 0, m1 = 0, m2 = 0, D = 1e9;
    for (const p of prims) {
      const d = p.d(x, y, z); let t;
      if (p.paint) t = clamp(0.5 - d / p.soft); else if (p.sub) { t = p.c ? clamp(0.5 - (d - h * 0.6) / p.soft) : 0; }
      else { const kk = Math.max(p.k * 0.8, 1e-4); t = D > 1e8 ? 1 : clamp(0.5 + 0.5 * (D - d) / kk); D = Math.min(D, d); }
      if (t <= 0 || !p.c) continue;
      const cc = p.c; r = lerp(r, cc.r, t); gg = lerp(gg, cc.g, t); b = lerp(b, cc.b, t); m0 = lerp(m0, p.m[0], t); m1 = lerp(m1, p.m[1], t); m2 = lerp(m2, p.m[2], t);
    }
    let ao = 0; for (let s = 1; s <= 3; s++) { const l = aoLen * s / 3; ao += Math.max(0, l - f(x + g[0] * l, y + g[1] * l, z + g[2] * l)) / l; }
    ao = 1 - clamp(ao / 3 * 1.1) * 0.62;
    id[at(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(...g); col.push(r * ao, gg * Math.pow(ao, 1.12), b * Math.pow(ao, 1.04)); mat.push(m0, m1, m2);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = V[at(i, j, k)] < 0;
    if (s !== V[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
    if (s !== V[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
    if (s !== V[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
  }
  return { pos, nor, col, mat, idx };
}

// ---- 部品をためて1つの形にまとめる ------------------------------------------------
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _c = new THREE.Color();
export class Geo {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.mat = []; this.idx = []; this.stack = [new THREE.Matrix4()]; }
  get top() { return this.stack.at(-1); }
  // 子の座標系で描く
  in({ at = [0, 0, 0], rot = [0, 0, 0], s = 1 }, f) {
    const S = Array.isArray(s) ? s : [s, s, s];
    this.stack.push(this.top.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...S))));
    f(this); this.stack.pop(); return this;
  }
  // c は色、または (位置, 法線) => 色。m = [粗さ, 金属, 発光]
  add(g, { at = [0, 0, 0], rot = [0, 0, 0], s = 1, c, m = [0.62, 0, 0] } = {}) {
    const S = Array.isArray(s) ? s : [s, s, s];
    const M = this.top.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...S)));
    const N = new THREE.Matrix3().getNormalMatrix(M), base = this.pos.length / 3, p = g.attributes.position, n = g.attributes.normal, flip = M.determinant() < 0;
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i); const lx = _v.x, ly = _v.y, lz = _v.z; _n.fromBufferAttribute(n, i);
      const cc = typeof c === 'function' ? c({ x: lx, y: ly, z: lz }, _n, i) : c;
      const mm = typeof m === 'function' ? m({ x: lx, y: ly, z: lz }) : m;
      _v.applyMatrix4(M); _n.applyMatrix3(N).normalize();
      this.pos.push(_v.x, _v.y, _v.z); this.nor.push(_n.x, _n.y, _n.z); this.col.push(cc.r, cc.g, cc.b); this.mat.push(mm[0], mm[1], mm[2]);
    }
    const ix = g.index ? g.index.array : null, cnt = ix ? ix.length : p.count;
    for (let i = 0; i < cnt; i += 3) { const a = base + (ix ? ix[i] : i), b = base + (ix ? ix[i + 1] : i + 1), d = base + (ix ? ix[i + 2] : i + 2); flip ? this.idx.push(a, d, b) : this.idx.push(a, b, d); }
    return this;
  }
  sdf(prims, h = 0.04, ao = 0.14) {
    const g = mesh(prims, h, ao), base = this.pos.length / 3, M = this.top, N = new THREE.Matrix3().getNormalMatrix(M);
    for (let i = 0; i < g.pos.length; i += 3) { _v.set(g.pos[i], g.pos[i + 1], g.pos[i + 2]).applyMatrix4(M); _n.set(g.nor[i], g.nor[i + 1], g.nor[i + 2]).applyMatrix3(N).normalize(); this.pos.push(_v.x, _v.y, _v.z); this.nor.push(_n.x, _n.y, _n.z); this.col.push(g.col[i], g.col[i + 1], g.col[i + 2]); this.mat.push(g.mat[i], g.mat[i + 1], g.mat[i + 2]); }
    for (const i of g.idx) this.idx.push(base + i);
    return this;
  }
  // 地面に近いほど少し暗く、青紫へ寄せる(接地の影)
  ground(y0 = 0, y1 = 0.35, amt = 0.38) {
    for (let i = 0; i < this.pos.length; i += 3) { const t = (1 - smooth(y0, y1, this.pos[i + 1])) * amt; this.col[i] *= 1 - t; this.col[i + 1] *= 1 - t; this.col[i + 2] *= 1 - t * 0.8; }
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(this.mat, 3));
    g.setIndex(this.pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere(); return g;
  }
}
export const box = (x, y, z, r = 0.04, seg = 2) => new RoundedBoxGeometry(x, y, z, seg, r);
export const cyl = (a, b, h, seg = 20, open = false, hs = 1) => new THREE.CylinderGeometry(a, b, h, seg, hs, open);
export const ball = (r, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);
export const torus = (R, r, a = TAU, s = 28, t = 10) => new THREE.TorusGeometry(R, r, t, s, a);
// 断面をどちら向きに書いても、面がかならず外を向くようにする(回した体積の符号で判定)
export const lathe = (pts, seg = 28) => { let v = 0; for (let i = 1; i < pts.length; i++) { const [a, y] = pts[i - 1], [b, z] = pts[i]; v += (a * a + a * b + b * b) * (z - y); } return new THREE.LatheGeometry((v < 0 ? pts.slice().reverse() : pts).map(([x, y]) => new THREE.Vector2(x, y)), seg); };
export const tube = (pts, r, seg = 20, rs = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, rs);
export function shape2(pts, depth, bevel = 0.02) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 12 }); }
export const mixc = (a, b, t) => _c.copy(a).lerp(b, clamp(t)).clone();

// ---- 共通マテリアル: 頂点に粗さ・金属・発光を持たせ、1種類の描画設定で全部描く ----------------
export const glow = { value: 1 };
export const clock = { value: 0 };
export function uber({ sway = 0, grain = 1, flat = false, side = THREE.FrontSide, tint } = {}) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, flatShading: flat, side });
  if (tint) mat.color.copy(tint);
  mat.onBeforeCompile = (s) => {
    s.uniforms.uNoise = { value: noiseTexture() }; s.uniforms.uGlow = glow; s.uniforms.uT = clock; s.uniforms.uGrain = { value: grain };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aMat; varying vec3 vMat, vOP, vON; uniform float uT;`).replace('#include <begin_vertex>', `#include <begin_vertex>
vMat = aMat; vOP = position; vON = normal;
${sway ? `{ vec4 w0 = modelMatrix * vec4(0., 0., 0., 1.); float hh = max(position.y - .25, 0.); float a = sin(uT * 1.25 + w0.x * .7 + w0.z) + .45 * sin(uT * 2.7 + w0.x * 1.7 + position.x * 2.); transformed.x += a * hh * hh * ${sway.toFixed(4)}; transformed.z += cos(uT * 1.05 + w0.z) * hh * hh * ${(sway * 0.5).toFixed(4)}; }` : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vMat, vOP, vON; uniform sampler2D uNoise; uniform float uGlow, uGrain;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 an = abs(vON); vec2 nuv = an.y > max(an.x, an.z) ? vOP.xz : (an.x > an.z ? vOP.zy : vOP.xy);
vec4 nz = texture2D(uNoise, nuv * .55), nf = texture2D(uNoise, nuv * 2.3);
diffuseColor.rgb *= 1. + ((nz.r - .5) * .3 + (nf.g - .5) * .14) * uGrain;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = clamp(vMat.x + (nz.r - .5) * .22 * uGrain, .05, 1.);`)
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor = vMat.y;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec2 b = (nf.ba - .5) * .5 * uGrain * smoothstep(.15, .6, vMat.x); normal = normalize(normal + vec3(b, 0.)); }`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += vColor.rgb * vMat.z * uGlow;`)
      .replace('#include <opaque_fragment>', `{ float fr = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.5); outgoingLight += diffuseColor.rgb * fr * .32 * (1. - vMat.y) * (irradiance * .32 + .02); }
#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'uber' + sway + flat;
  return mat;
}
