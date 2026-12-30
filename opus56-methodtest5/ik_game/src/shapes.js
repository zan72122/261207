// 手続きで作る形の道具。色は OKLCH → √線形 で頂点に持つ（4つめは「色替えの効く所」）
import * as THREE from 'three'; import { okl, oklabToLin } from './oklch.js'; import { V } from './core/rig.js'; export { V };
export const TAU = Math.PI * 2; export const L = (l, c, h) => [l, c * Math.cos(h * Math.PI / 180), c * Math.sin(h * Math.PI / 180)]; export const mixL = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t); export const rgb = l => oklabToLin(...l).map(v => Math.max(0, v));
export class Mesh3 {
  constructor() { this.p = []; this.c = []; this.i = []; this.N = null; } get n() { return this.p.length / 3; }
  v(p, c, a = 0) { this.p.push(p.x, p.y, p.z); const q = rgb(c); this.c.push(Math.sqrt(q[0]), Math.sqrt(q[1]), Math.sqrt(q[2]), a); return this.n - 1; }
  tri(a, b, c) { this.i.push(a, b, c); } quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  tube(pts, rad, seg, col, a = 0, cap = true) {
    const rows = [], up = V(0, 1, 0), u = V(), w = V(), t = V(); let pu = null; pts.forEach((p, k) => { t.subVectors(pts[Math.min(pts.length - 1, k + 1)], pts[Math.max(0, k - 1)]).normalize(); if (!pu) pu = Math.abs(t.y) > .9 ? V(1, 0, 0) : V(0, 1, 0); u.copy(pu).addScaledVector(t, -pu.dot(t)).normalize(); pu = u.clone(); w.crossVectors(t, u); const r = []; for (let j = 0; j < seg; j++) { const an = j / seg * TAU, R = typeof rad === 'function' ? rad(k, an) : rad; r.push(this.v(p.clone().addScaledVector(u, Math.cos(an) * R).addScaledVector(w, Math.sin(an) * R), typeof col === 'function' ? col(k, an, p) : col, a)); } rows.push(r); });
    for (let k = 1; k < rows.length; k++) for (let j = 0; j < seg; j++) { const m = (j + 1) % seg; this.quad(rows[k - 1][j], rows[k - 1][m], rows[k][m], rows[k][j]); } if (cap) for (const [e, s] of [[0, 1], [rows.length - 1, 0]]) { const c = this.v(pts[e], typeof col === 'function' ? col(e, 0, pts[e]) : col, a); for (let j = 0; j < seg; j++) { const m = (j + 1) % seg; s ? this.tri(c, rows[e][m], rows[e][j]) : this.tri(c, rows[e][j], rows[e][m]); } } return rows;
  }
  // 回転体：prof [[半径,高さ],…]
  lathe(prof, seg, col, o = V(), a = 0) { const rows = prof.map(([r, y], k) => Array.from({ length: seg }, (_, j) => { const t = j / seg * TAU; return this.v(V(o.x + Math.cos(t) * r, o.y + y, o.z + Math.sin(t) * r), typeof col === 'function' ? col(k / (prof.length - 1), t) : col, a); })); for (let k = 1; k < rows.length; k++) for (let j = 0; j < seg; j++) { const m = (j + 1) % seg; this.quad(rows[k - 1][j], rows[k][j], rows[k][m], rows[k - 1][m]); } return rows; }
  ball(o, r, col, s = 10, a = 0, sq = 1) { const h = Math.max(4, s * .6 | 0); return this.lathe(Array.from({ length: h + 1 }, (_, k) => { const t = Math.PI * k / h; return [Math.max(1e-4, Math.sin(t) * r), -Math.cos(t) * r * sq]; }), s, col, o, a); }
  // 折れて反る葉・花びら：base から dir へ、長さ len 幅 wid
  leaf(o, dir, nrm, len, wid, col, { seg = 3, fold = .3, curl = .3, a = 0, tip = null, pw = .8 } = {}) { const d = dir.clone().normalize(), s = V().crossVectors(nrm, d).normalize(), n = V().crossVectors(d, s).normalize(); let pv = null; for (let k = 0; k <= seg; k++) { const u = k / seg, w = wid * .5 * Math.sin(Math.PI * Math.pow(Math.min(.985, u * .95 + .03), pw)), c = typeof col === 'function' ? col(u) : tip ? mixL(col, tip, u) : col, m = o.clone().addScaledVector(d, len * u * (1 - .12 * curl * u)).addScaledVector(n, -curl * len * .5 * u * u); const r = [this.v(m.clone().addScaledVector(s, -w).addScaledVector(n, w * fold), c, a), this.v(m, c, a), this.v(m.clone().addScaledVector(s, w).addScaledVector(n, w * fold), c, a)]; if (pv) { this.quad(pv[0], pv[1], r[1], r[0]); this.quad(pv[1], pv[2], r[2], r[1]); } pv = r; } return this; }
  geo(N) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.Float32BufferAttribute(this.c, 4)); g.setIndex(this.i); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); return g; }
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = V(), _p = V();
export const rot = (x, y, z, o = 'YXZ') => new THREE.Quaternion().setFromEuler(_e.set(x, y, z, o));
// まとめ描き。色替え iTint と、生まれた時刻などの iA を持てる
export class Inst {
  constructor(geo, mat, cap, { a = false } = {}) { this.m = new THREE.InstancedMesh(geo.clone(), mat, cap); this.m.frustumCulled = false; this.m.count = 0; this.cap = cap; this.tint = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); this.m.geometry.setAttribute('iTint', this.tint); if (a) { this.a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); this.m.geometry.setAttribute('iA', this.a); } }
  set(i, p, q, s, tint, a) { _m.compose(p, q || _q.identity(), typeof s === 'number' ? _s.setScalar(s) : s); this.m.setMatrixAt(i, _m); this.m.instanceMatrix.needsUpdate = true; if (tint) { this.tint.setXYZ(i, tint[0], tint[1], tint[2]); this.tint.needsUpdate = true; } if (a) { this.a.setXYZW(i, a[0], a[1] ?? 0, a[2] ?? 0, a[3] ?? 0); this.a.needsUpdate = true; } }
  add(p, q, s, tint, a) { const i = this.m.count; if (i >= this.cap) return -1; this.m.count++; this.set(i, p, q, s, tint, a); return i; }
}
