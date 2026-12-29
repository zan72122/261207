import { BufferGeometry, BufferAttribute, Color, Matrix4, Vector3, Quaternion, Euler, BoxGeometry } from 'three';
import DATA from './meshes.js';

export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const hyp = Math.hypot;
export const V3 = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);

// 再現できる乱数。検証で同じ場面を作れるように、遊びの乱数もここを通す
let S = (Date.now() ^ 0x9e3779b9) >>> 0;
export const seed = (n) => { S = n >>> 0; };
export const rnd = (a = 1, b) => { S = (S + 0x6d2b79f5) >>> 0; let t = Math.imul(S ^ (S >>> 15), 1 | S); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296; return b === undefined ? r * a : a + r * (b - a); };
export const pick = (a) => a[Math.floor(rnd(a.length)) % a.length];

const C = new Color();
export const lin = (h) => { C.setHex(h); return [C.r, C.g, C.b]; };

export const ease = {
  out: (t) => 1 - (1 - t) ** 3, in: (t) => t * t * t, io: (t) => t * t * (3 - 2 * t),
  back: (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; },
  elastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-9 * t) * Math.sin((t * 9 - 0.75) * (TAU / 3)) + 1),
};
export class Spring {
  constructor(x = 0, k = 120, c = 9) { this.x = x; this.v = 0; this.t = x; this.k = k; this.c = c; }
  step(dt) { const n = dt > 0.012 ? 2 : 1, h = dt / n; for (let i = 0; i < n; i++) { this.v += (-(this.x - this.t) * this.k - this.v * this.c) * h; this.x += this.v * h; } return this.x; }
  kick(v) { this.v += v; }
}

// ── 焼き込みメッシュの復元
const idx = new Uint8Array(128); { let k = 0; for (let c = 35; c < 127; c++) if (c !== 92) idx[c] = k++; }
const dec = (s) => { const o = []; for (let i = 0; i < s.length;) { let z = idx[s.charCodeAt(i++)]; if (z === 90) { z = idx[s.charCodeAt(i++)] * 8281; z += idx[s.charCodeAt(i++)] * 91; z += idx[s.charCodeAt(i++)]; } else if (z >= 70) z = 70 + (z - 70) * 91 + idx[s.charCodeAt(i++)]; o.push(z & 1 ? -(z + 1) / 2 : z / 2); } return o; };
const cum = (s) => { const a = dec(s); for (let i = 1; i < a.length; i++) a[i] += a[i - 1]; return a; };
export function baked(name, aoTint = 0xa06a78) {
  const m = DATA[name], n = m.n, g = new BufferGeometry();
  const P = m.p.map(cum), K = m.c.map(cum), A = cum(m.a), F = cum(m.f), I = dec(m.i);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), fur = new Float32Array(n), ix = new Uint16Array(I.length);
  const tint = lin(aoTint);
  for (let i = 0; i < n; i++) {
    C.setRGB(K[0][i] * 3 / 255, K[1][i] * 3 / 255, K[2][i] * 3 / 255, 'srgb'); const c = [C.r, C.g, C.b], a = A[i] / 40;
    for (let q = 0; q < 3; q++) { pos[i * 3 + q] = m.o[q] + P[q][i] * m.s; col[i * 3 + q] = c[q] * mix(tint[q] * 0.8, 1, a); }
    fur[i] = F[i] / 20;
  }
  let l = 0; for (let i = 0; i < I.length; i += 3) { l += I[i]; ix[i] = l; ix[i + 1] = l + I[i + 1]; ix[i + 2] = l + I[i + 2]; }
  g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('color', new BufferAttribute(col, 3)); g.setAttribute('aFur', new BufferAttribute(fur, 1));
  g.setIndex(new BufferAttribute(ix, 1)); g.computeVertexNormals(); return g;
}
// 毛：同じ面を外側へ何枚も重ねる
export function shells(g, L) {
  const p = g.attributes.position, nn = g.attributes.normal, c = g.attributes.color, f = g.attributes.aFur, n = p.count, src = g.index.array, keep = [];
  for (let i = 0; i < src.length; i += 3) if (f.array[src[i]] + f.array[src[i + 1]] + f.array[src[i + 2]] > 0.1) keep.push(src[i], src[i + 1], src[i + 2]);
  const o = new BufferGeometry(), rep = (a, k) => { const r = new Float32Array(n * k * L); for (let l = 0; l < L; l++) r.set(a.array, n * k * l); return new BufferAttribute(r, k); };
  o.setAttribute('position', rep(p, 3)); o.setAttribute('normal', rep(nn, 3)); o.setAttribute('color', rep(c, 3)); o.setAttribute('aFur', rep(f, 1));
  const la = new Float32Array(n * L), ix = new Uint32Array(keep.length * L);
  for (let l = 0; l < L; l++) { la.fill((l + 1) / L, n * l, n * (l + 1)); for (let i = 0; i < keep.length; i++) ix[l * keep.length + i] = keep[i] + n * l; }
  o.setAttribute('aLayer', new BufferAttribute(la, 1)); o.setIndex(new BufferAttribute(ix, 1)); return o;
}

// ── 固定の小物を1つのメッシュにまとめる
const M = new Matrix4(), Q = new Quaternion(), E = new Euler(), nv = new Vector3(), pv = new Vector3();
export const trs = (p, r = [0, 0, 0], s = 1) => new Matrix4().compose(pv.set(...p), Q.setFromEuler(E.set(...r)), typeof s === 'number' ? nv.set(s, s, s) : nv.set(...s));
export class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.x = []; }
  // ao: 下のほうを少し暗くする量
  add(g, m, color, o = {}) {
    g = g.index ? g.toNonIndexed() : g; m = m || M.identity(); const N = new Matrix4().copy(m).invert().transpose(), P = g.attributes.position, L = g.attributes.normal, vc = g.attributes.color;
    const c = lin(color), c2 = o.low !== undefined ? lin(o.low) : c; let y0 = 1e9, y1 = -1e9; const b = this.p.length;
    for (let i = 0; i < P.count; i++) { pv.fromBufferAttribute(P, i).applyMatrix4(m); y0 = Math.min(y0, pv.y); y1 = Math.max(y1, pv.y); this.p.push(pv.x, pv.y, pv.z); nv.fromBufferAttribute(L, i).transformDirection(N); this.n.push(nv.x, nv.y, nv.z); this.x.push(o.tag || 0); }
    for (let i = 0; i < P.count; i++) { const t = o.grad ? o.grad(this.p[b + i * 3], this.p[b + i * 3 + 1], this.p[b + i * 3 + 2]) : (this.p[b + i * 3 + 1] - y0) / (y1 - y0 || 1); for (let q = 0; q < 3; q++) this.c.push(mix(c2[q], c[q], t) * (vc ? vc.array[i * 3 + q] : 1)); }
    return this;
  }
  geo() { const g = new BufferGeometry(); for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['aTag', this.x, 1]]) g.setAttribute(k, new BufferAttribute(new Float32Array(a), s)); return g; }
}
export function rbox(w, h, d, r = 0.06, seg = 3) {
  const g = new BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2), p = g.attributes.position, n = g.attributes.normal; r = Math.min(r, w / 2, h / 2, d / 2);
  const f = (v, H) => { const s = Math.sign(v), t = Math.abs(v) / H, k = H - r; return t > 0.999 ? s * H : s * mix(k, H, clamp((t - 1 / seg) / (1 - 1 / seg))) * (t < 0.01 ? 0 : 1); };
  for (let i = 0; i < p.count; i++) {
    pv.set(f(p.getX(i), w / 2), f(p.getY(i), h / 2), f(p.getZ(i), d / 2));
    const cx = clamp(pv.x, -w / 2 + r, w / 2 - r), cy = clamp(pv.y, -h / 2 + r, h / 2 - r), cz = clamp(pv.z, -d / 2 + r, d / 2 - r);
    nv.set(pv.x - cx, pv.y - cy, pv.z - cz); if (nv.lengthSq() < 1e-9) nv.set(n.getX(i), n.getY(i), n.getZ(i)); nv.normalize();
    p.setXYZ(i, cx + nv.x * r, cy + nv.y * r, cz + nv.z * r); n.setXYZ(i, nv.x, nv.y, nv.z);
  }
  return g;
}
