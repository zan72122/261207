// 形状ビルダー。全ての静止物はここで組み、属性をそろえて1メッシュに束ねる
import * as THREE from 'three';
import { P } from '../gfx/palette.js';
export const TYPE = { plain: 0, wood: 1, cloth: 2, cloud: 3, stone: 4, leaf: 5, feather: 6, glass: 7, bread: 8, fruit: 9, face: 10, water: 11, skin: 12, hair: 13, gold: 14, wicker: 15 };
export function rng(seed) { let s = seed >>> 0 || 1; const f = () => { s = Math.imul(s ^ (s >>> 15), 1 | s); s ^= s + Math.imul(s ^ (s >>> 7), 61 | s); return ((s ^ (s >>> 14)) >>> 0) / 4294967296; }; let q = seed * 1e3 | 0; const g = () => { q = q + 0x6D2B79F5 | 0; let t = Math.imul(q ^ q >>> 15, 1 | q); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; g.r = (a, b) => a + (b - a) * g(); g.i = n => Math.floor(g() * n); g.pick = a => a[g.i(a.length)]; return g; }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const _p = V(), _n = V(), _nm = new THREE.Matrix3();
export class GB {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.m = []; this.pv = []; this.ix = []; this.stack = []; this.M = new THREE.Matrix4(); this.col = P.cream; this.rough = .8; this.type = 0; this.emi = 0; this.mask = 0; this.ao = 1; this.piv = [0, 0, 0]; this.ord = 0; this.jit = 0; this.r = rng(7); this.usePiv = false; }
  get nv() { return this.p.length / 3; }
  push() { this.stack.push(this.M.clone()); return this; }
  pop() { this.M = this.stack.pop(); return this; }
  T(x, y, z) { this.M.multiply(new THREE.Matrix4().makeTranslation(x, y, z)); return this; }
  RX(a) { this.M.multiply(new THREE.Matrix4().makeRotationX(a)); return this; }
  RY(a) { this.M.multiply(new THREE.Matrix4().makeRotationY(a)); return this; }
  RZ(a) { this.M.multiply(new THREE.Matrix4().makeRotationZ(a)); return this; }
  S(x, y = x, z = x) { this.M.multiply(new THREE.Matrix4().makeScale(x, y, z)); return this; }
  at(x, y, z, fn) { this.push().T(x, y, z); fn(this); return this.pop(); }
  mat(col, type = 'plain', rough = .8, emi = 0, mask = 0) { this.col = col; this.type = TYPE[type]; this.rough = rough; this.emi = emi; this.mask = mask; return this; }
  pivot(x, y, z, ord) { _p.set(x, y, z).applyMatrix4(this.M); this.piv = [_p.x, _p.y, _p.z]; this.ord = ord; this.usePiv = true; return this; }
  shade(k) { return this.col.map(v => Math.min(1, v * k)); }
  v(x, y, z, nx, ny, nz, u = 0, v = 0, col = this.col, ao = this.ao, mask = this.mask) {
    _p.set(x, y, z).applyMatrix4(this.M); _n.set(nx, ny, nz).applyMatrix3(this._nm).normalize();
    this.p.push(_p.x, _p.y, _p.z); this.n.push(_n.x, _n.y, _n.z); this.uv.push(u, v);
    this.c.push(col[0], col[1], col[2], ao); this.m.push(this.rough, this.type / 16, this.emi, mask); this.pv.push(this.piv[0], this.piv[1], this.piv[2], this.ord);
    return this.nv - 1;
  }
  begin() { this._nm = new THREE.Matrix3().getNormalMatrix(this.M); this.flip = this.M.determinant() < 0; return this; }
  t(a, b, c) { this.flip ? this.ix.push(a, c, b) : this.ix.push(a, b, c); }
  q(a, b, c, d) { this.t(a, b, c); this.t(a, c, d); }
  // 面取りした箱。角で光を拾う
  box(w, h, d, b = .02, o = {}) {
    this.begin(); const hx = w / 2, hy = h / 2, hz = d / 2; b = Math.min(b, hx * .98, hy * .98, hz * .98); const id = {}; const long = w >= d && w >= h ? 0 : d >= h ? 2 : 1, off = this.r() * 9;
    const j = this.jit ? 1 + (this.r() - .5) * this.jit : 1, col = this.col.map(v => Math.min(1, v * j)), aoB = o.aoB ?? this.ao;
    for (const s of [-1, 1]) for (let ax = 0; ax < 3; ax++) for (const a of [-1, 1]) for (const c of [-1, 1]) {
      const sg = [0, 0, 0]; sg[ax] = s; sg[(ax + 1) % 3] = a; sg[(ax + 2) % 3] = c; const e = [hx, hy, hz], q = sg.map((v, i) => i === ax ? v * e[i] : v * (e[i] - b)); const n = [0, 0, 0]; n[ax] = s;
      const uu = long === 0 ? q[0] : long === 1 ? q[1] : q[2], vv = long === 0 ? q[1] + q[2] : long === 1 ? q[0] + q[2] : q[0] + q[1];
      id[`${ax}${sg}`] = this.v(q[0], q[1], q[2], n[0], n[1], n[2], uu + off, vv + off * .7, col, q[1] < 0 ? aoB : this.ao);
    }
    const g = (ax, s) => id[`${ax}${s}`];
    for (const s of [-1, 1]) for (let ax = 0; ax < 3; ax++) { const k = (a, c) => { const sg = [0, 0, 0]; sg[ax] = s; sg[(ax + 1) % 3] = a; sg[(ax + 2) % 3] = c; return g(ax, sg); }; s > 0 ? this.q(k(-1, -1), k(1, -1), k(1, 1), k(-1, 1)) : this.q(k(-1, -1), k(-1, 1), k(1, 1), k(1, -1)); }
    for (let ax = 0; ax < 3; ax++) { const a2 = (ax + 1) % 3, a3 = (ax + 2) % 3; for (const s2 of [-1, 1]) for (const s3 of [-1, 1]) { const mk = (v) => { const sg = [0, 0, 0]; sg[ax] = v; sg[a2] = s2; sg[a3] = s3; return sg; }; const A = g(a2, mk(-1)), B = g(a2, mk(1)), Cc = g(a3, mk(1)), D = g(a3, mk(-1)); s2 * s3 > 0 ? this.q(A, D, Cc, B) : this.q(A, B, Cc, D); } }
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const s = [x, y, z], A = g(0, s), B = g(1, s), Cc = g(2, s); x * y * z > 0 ? this.t(A, B, Cc) : this.t(A, Cc, B); }
    return this;
  }
  // 回転体 pts=[[r,y],...] 下から上。autoで法線
  lathe(pts, seg = 16, o = {}) {
    this.begin(); const rows = []; const N = pts.length, a0 = o.a0 ?? 0, a1 = o.a1 ?? Math.PI * 2, wob = o.wob; let len = 0;
    for (let i = 0; i < N; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)]; let nr = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l; if (i) len += Math.hypot(p[0] - a[0], p[1] - a[1]);
      const row = [], col = p[2] || (o.colf ? o.colf(i / (N - 1), p) : this.col), ao = p[3] ?? this.ao;
      for (let j = 0; j <= seg; j++) { const t = a0 + (a1 - a0) * j / seg, c = Math.sin(t), s = Math.cos(t), w = wob ? wob(t, i / (N - 1)) : 1; row.push(this.v(p[0] * c * w, p[1], p[0] * s * w, nr * c, ny, nr * s, (o.uvr ?? p[0]) * t, len, col, ao)); }
      rows.push(row);
    }
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < seg; j++) { const a = rows[i][j], b = rows[i][j + 1], c = rows[i + 1][j + 1], d = rows[i + 1][j]; if (pts[i][0] < 1e-5) this.t(a, c, d); else if (pts[i + 1][0] < 1e-5) this.t(a, b, d); else this.q(a, b, c, d); }
    return this;
  }
  cyl(r0, r1, h, seg = 12, o = {}) { const b = o.b ?? Math.min(r0, r1, h) * .18; const pts = []; if (o.capB !== false) pts.push([0, 0], [Math.max(0, r0 - b), 0], [Math.max(0, r0 - b), 0]); pts.push([r0, b], [r0, b], [r1, h - b], [r1, h - b]); if (o.capT !== false) pts.push([Math.max(0, r1 - b), h], [Math.max(0, r1 - b), h], [0, h]); return this.lathe(pts, seg, o); }
  sph(rx, ry = rx, rz = rx, ws = 14, hs = 9, o = {}) {
    this.begin(); const rows = [], y0 = o.t0 ?? 0, y1 = o.t1 ?? Math.PI;
    for (let i = 0; i <= hs; i++) { const f = y0 + (y1 - y0) * i / hs, sf = Math.sin(f), cf = Math.cos(f), row = []; for (let j = 0; j <= ws; j++) { const t = j / ws * Math.PI * 2, x = sf * Math.sin(t), z = sf * Math.cos(t); let w = o.wob ? o.wob(t, f) : 1; const col = o.colf ? o.colf(t, f) : this.col; row.push(this.v(rx * x * w, ry * cf * w, rz * z * w, x / rx, cf / ry, z / rz, t * rx, f * ry, col, o.aof ? o.aof(f) : this.ao)); } rows.push(row); }
    for (let i = 0; i < hs; i++) for (let j = 0; j < ws; j++) { const a = rows[i][j], b = rows[i + 1][j], c = rows[i + 1][j + 1], d = rows[i][j + 1]; if (i > 0 || y0 > .01) this.t(a, b, d); if (i < hs - 1 || y1 < 3.13) this.t(b, c, d); }
    return this;
  }
  torus(R, r, seg = 18, sd = 7, o = {}) { const pts = []; const a1 = o.arc ?? Math.PI * 2, n = seg; for (let i = 0; i <= n; i++) { const t = (o.a0 ?? 0) + a1 * i / n; pts.push(V(Math.sin(t) * R, 0, Math.cos(t) * R)); } return this.tube(pts, r, sd, { closed: a1 > 6.28, up: V(0, 1, 0), caps: a1 < 6.28, ...o }); }
  // 管。pts: Vector3[]  rf: 数 or (t)=>半径
  tube(pts, rf, sd = 7, o = {}) {
    this.begin(); const N = pts.length, rows = []; const R = typeof rf === 'function' ? rf : () => rf; let T = V(), up = (o.up || V(0, 1, 0)).clone(), S = V(), U = V(), len = 0;
    for (let i = 0; i < N; i++) {
      T.copy(pts[Math.min(N - 1, i + 1)]).sub(pts[Math.max(0, i - 1)]); if (o.closed && (i === 0 || i === N - 1)) T.copy(pts[1]).sub(pts[N - 2]); T.normalize(); if (Math.abs(up.dot(T)) > .97) up.set(1, 0, .2).normalize(); S.crossVectors(T, up).normalize(); U.crossVectors(S, T).normalize(); if (!o.fixUp) up.copy(U);
      if (i) len += pts[i].distanceTo(pts[i - 1]); const t = i / (N - 1), r = R(t), row = [], tw = (o.twist || 0) * t, col = o.colf ? o.colf(t) : this.col; if (o.ordf) this.ord = o.ordf(t); if (o.pivf) { _p.copy(pts[i]).applyMatrix4(this.M); this.piv = [_p.x, _p.y, _p.z]; }
      for (let j = 0; j <= sd; j++) { const a = j / sd * Math.PI * 2 + tw, c = Math.cos(a), s = Math.sin(a), fl = o.flat || 1, w = o.wob ? o.wob(a, t) : 1; row.push(this.v(pts[i].x + (S.x * c + U.x * s * fl) * r * w, pts[i].y + (S.y * c + U.y * s * fl) * r * w, pts[i].z + (S.z * c + U.z * s * fl) * r * w, S.x * c + U.x * s, S.y * c + U.y * s, S.z * c + U.z * s, len + (o.uo || 0), a * Math.max(r, .02) * 1.2, col)); }
      rows.push(row);
    }
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < sd; j++) this.q(rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]);
    if (o.caps !== false && !o.closed) for (const e of [0, N - 1]) { const d = V().subVectors(pts[e], pts[e ? N - 2 : 1]).normalize(); const r = R(e / (N - 1)); if (r < .002) continue; const c = this.v(pts[e].x + d.x * r * .5, pts[e].y + d.y * r * .5, pts[e].z + d.z * r * .5, d.x, d.y, d.z); for (let j = 0; j < sd; j++) e ? this.t(rows[e][j + 1], rows[e][j], c) : this.t(rows[e][j], rows[e][j + 1], c); }
    return this;
  }
  // 曲面 f(u,v)->[x,y,z] 両面・厚みあり
  sheet(f, nu, nv, o = {}) {
    if (o.bands) { const { bands, ...r } = o, n = bands.length; bands.forEach((c, k) => { const a = c[1] ?? k / n, b = c[2] ?? (k + 1) / n; const col = c[0], uf = u => a + (b - a) * u; this.sheet((u, v) => f(uf(u), v), Math.max(1, Math.round(nu * (b - a))), nv, { ...r, us: (o.us ?? 1) * (b - a), colf: r.shade ? (u, v) => r.shade(col, uf(u), v) : () => col, maskf: r.maskf && ((u, v) => r.maskf(uf(u), v)), ordf: r.ordf && ((u, v) => r.ordf(uf(u), v)), back: undefined }); }); return this; }
    this.begin(); const e = 1e-3, th = o.th ?? .012; const g = [], b = [];
    for (let i = 0; i <= nv; i++) for (let j = 0; j <= nu; j++) {
      const u = j / nu, v = i / nv, p = f(u, v), pu = f(Math.min(1, u + e), v), pu0 = f(Math.max(0, u - e), v), pv = f(u, Math.min(1, v + e)), pv0 = f(u, Math.max(0, v - e));
      const a = [pu[0] - pu0[0], pu[1] - pu0[1], pu[2] - pu0[2]], c = [pv[0] - pv0[0], pv[1] - pv0[1], pv[2] - pv0[2]]; let n = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]]; let l = Math.hypot(...n); if (l < 1e-12) { const V2 = v < .5 ? v + .06 : v - .06, q0 = f(Math.max(0, u - .02), V2), q1 = f(Math.min(1, u + .02), V2), q2 = f(u, V2 - .02), q3 = f(u, V2 + .02), A = q1.map((x, k) => x - q0[k]), Bb = q3.map((x, k) => x - q2[k]); n = [A[1] * Bb[2] - A[2] * Bb[1], A[2] * Bb[0] - A[0] * Bb[2], A[0] * Bb[1] - A[1] * Bb[0]]; l = Math.hypot(...n); if (l < 1e-12) { n = [0, 1, 0]; l = 1; } } n = n.map(x => x / l);
      const col = o.colf ? o.colf(u, v) : this.col, mk = o.maskf ? o.maskf(u, v) : this.mask, ao = o.aof ? o.aof(u, v) : this.ao, U = (o.us ?? 1) * u, W = (o.vs ?? 1) * v; if (o.ordf) this.ord = o.ordf(u, v);
      g.push(this.v(p[0], p[1], p[2], n[0], n[1], n[2], U, W, col, ao, mk)); if (!o.single) b.push(this.v(p[0] - n[0] * th, p[1] - n[1] * th, p[2] - n[2] * th, -n[0], -n[1], -n[2], U, W, (o.back || col), ao * (o.backAo ?? .72), mk));
    }
    const W = nu + 1; for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const a = i * W + j; this.q(g[a], g[a + 1], g[a + W + 1], g[a + W]); if (!o.single) this.q(b[a], b[a + W], b[a + W + 1], b[a + 1]); }
    if (!o.single) { const edge = (i, k) => { this.q(g[i], b[i], b[k], g[k]); }; for (let j = 0; j < nu; j++) { edge(j, j + 1); edge(nv * W + j + 1, nv * W + j); } for (let i = 0; i < nv; i++) { edge((i + 1) * W, i * W); edge(i * W + nu, (i + 1) * W + nu); } }
    return this;
  }
  // 既存の焼き込み形状を取り込む
  add(g, o = {}) {
    this.begin(); const base = this.nv, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = g.attributes.aCol, m = g.attributes.aMat;
    for (let i = 0; i < p.count; i++) { let col = [c.getX(i), c.getY(i), c.getZ(i)]; const mk = m.getW(i); if (o.tint) col = col.map((x, k) => x * (1 + (o.tint[k] - 1) * mk)); this.rough = m.getX(i); this.type = Math.round(m.getY(i) * 16); this.emi = m.getZ(i); this.v(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), u ? u.getX(i) : 0, u ? u.getY(i) : 0, col, c.getW(i) * this.ao, o.mask ?? mk); }
    const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) this.t(base + ix[i], base + ix[i + 1], base + ix[i + 2]); return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), A = (n, a, s, T, norm) => g.setAttribute(n, new THREE.BufferAttribute(T === Uint8Array ? Uint8Array.from(a, v => Math.max(0, Math.min(255, Math.round(v * 255)))) : T === Int8Array ? Int8Array.from(a, v => Math.round(v * 127)) : new T(a), s, norm));
    A('position', this.p, 3, Float32Array); const n4 = new Array(this.nv * 4); for (let i = 0; i < this.nv; i++) { n4[i * 4] = this.n[i * 3]; n4[i * 4 + 1] = this.n[i * 3 + 1]; n4[i * 4 + 2] = this.n[i * 3 + 2]; n4[i * 4 + 3] = 0; } A('normal', n4, 4, Int8Array, true); A('uv', this.uv, 2, Float32Array); A('aCol', this.c, 4, Uint8Array, true); A('aMat', this.m, 4, Uint8Array, true); if (this.usePiv) A('aPiv', this.pv, 4, Float32Array);
    g.setIndex(new THREE.BufferAttribute(this.nv > 65535 ? new Uint32Array(this.ix) : new Uint16Array(this.ix), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
export const curve = (pts, n = 24) => new THREE.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? V(...p) : p)).getPoints(n);
