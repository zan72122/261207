// MakeHuman CC0 ベースメッシュの読み込み・モーフ・ポーズ・細分割
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
import * as THREE from 'three';
const ROOT = new URL('../../data/makehuman/', import.meta.url).pathname;
const SRC = process.env.MH_SRC; // 開発時のみ: mpfb2 フォルダ。使ったターゲットだけ data/ へ複製する
export function loadObj() {
  const v = [], groups = {}; let g = null;
  for (const l of fs.readFileSync(ROOT + 'base.obj', 'utf8').split('\n')) {
    if (l.startsWith('v ')) { const p = l.split(/\s+/); v.push(+p[1] * .1, +p[2] * .1, +p[3] * .1); }
    else if (l.startsWith('g ')) { g = l.split(/\s+/)[1]; groups[g] = groups[g] || []; }
    else if (l.startsWith('f ')) groups[g].push(l.trim().split(/\s+/).slice(1).map(s => parseInt(s) - 1));
  }
  return { v: Float64Array.from(v), groups };
}
export function loadTarget(name) {
  const f = ROOT + 'targets/' + name.replaceAll('/', '__') + '.target.gz';
  if (!fs.existsSync(f)) { if (!SRC) throw new Error('no target ' + name); fs.copyFileSync(path.join(SRC, 'targets', name + '.target.gz'), f); }
  const idx = [], d = [];
  for (const l of zlib.gunzipSync(fs.readFileSync(f)).toString().split('\n')) { if (!l || l[0] === '#') continue; const p = l.trim().split(/\s+/); if (p.length < 4) continue; idx.push(+p[0]); d.push(+p[1] * .1, +p[2] * .1, +p[3] * .1); }
  return { idx, d };
}
export function applyTargets(v, list) { for (const [n, w] of Object.entries(list)) { if (!w) continue; const t = loadTarget(n); for (let i = 0; i < t.idx.length; i++) { const k = t.idx[i] * 3; v[k] += w * t.d[i * 3]; v[k + 1] += w * t.d[i * 3 + 1]; v[k + 2] += w * t.d[i * 3 + 2]; } } }
export class Rig {
  constructor(v, groups) {
    const r = JSON.parse(fs.readFileSync(ROOT + 'rig.default.json')); this.b = r.bones || r;
    this.w = JSON.parse(fs.readFileSync(ROOT + 'weights.default.json')).weights;
    this.head = {}; this.tail = {}; const V = i => new THREE.Vector3(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]);
    const pt = (e) => {
      if (e.strategy === 'CUBE') { const s = new Set(groups[e.cube_name].flat()); const c = new THREE.Vector3(); for (const i of s) c.add(V(i)); return c.multiplyScalar(1 / s.size); }
      if (e.strategy === 'MEAN') { const c = new THREE.Vector3(); for (const i of e.vertex_indices) c.add(V(i)); return c.multiplyScalar(1 / e.vertex_indices.length); }
      if (e.strategy === 'VERTEX') return V(e.vertex_index);
      throw new Error('strategy ' + JSON.stringify(e));
    };
    this.names = Object.keys(this.b);
    for (const n of this.names) { this.head[n] = pt(this.b[n].head); this.tail[n] = pt(this.b[n].tail); }
    this.local = {}; // 回転(レスト座標系の世界軸での差分)
    this.order = []; const done = new Set(); const visit = n => { if (done.has(n)) return; const p = this.b[n].parent; if (p) visit(p); done.add(n); this.order.push(n); }; this.names.forEach(visit);
  }
  dir(n) { return this.tail[n].clone().sub(this.head[n]).normalize(); }
  solve() {
    this.G = {};
    for (const n of this.order) {
      const p = this.b[n].parent; const m = new THREE.Matrix4(); const h = this.head[n]; const q = this.local[n] || new THREE.Quaternion();
      m.makeTranslation(h.x, h.y, h.z).multiply(new THREE.Matrix4().makeRotationFromQuaternion(q)).multiply(new THREE.Matrix4().makeTranslation(-h.x, -h.y, -h.z));
      this.G[n] = p ? this.G[p].clone().multiply(m) : m;
    }
  }
  // 骨 n を現在の親姿勢の上で世界方向 d に向ける(最小回転)＋軸まわり twist
  aim(n, d, twist = 0) { this.solve(); const p = this.b[n].parent; const pq = new THREE.Quaternion().setFromRotationMatrix(this.G[p] || new THREE.Matrix4()); const cur = this.dir(n).applyQuaternion(pq); const q = new THREE.Quaternion().setFromUnitVectors(cur, d.clone().normalize()); const tw = new THREE.Quaternion().setFromAxisAngle(d.clone().normalize(), twist); const g = tw.multiply(q).multiply(pq); this.local[n] = pq.clone().invert().multiply(g); }
  rot(n, axis, ang) { const q = new THREE.Quaternion().setFromAxisAngle(axis.clone().normalize(), ang); this.local[n] = (this.local[n] || new THREE.Quaternion()).clone().multiply(q); }
  posedPoint(n, tail = false) { this.solve(); return (tail ? this.tail[n] : this.head[n]).clone().applyMatrix4(this.G[n]); }
  skin(v) { // デュアルクォータニオン スキニング
    this.solve(); const N = v.length / 3; const out = new Float64Array(v.length); const wl = Array.from({ length: N }, () => []);
    const dq = {}; for (const n of this.names) { const q = new THREE.Quaternion(), t = new THREE.Vector3(), s = new THREE.Vector3(); this.G[n].decompose(t, q, s); dq[n] = { q, d: new THREE.Quaternion(t.x, t.y, t.z, 0).multiply(q) }; dq[n].d.set(dq[n].d.x * .5, dq[n].d.y * .5, dq[n].d.z * .5, dq[n].d.w * .5); }
    for (const n of this.names) for (const [i, w] of (this.w[n] || [])) if (i < N && w > 1e-4) wl[i].push([n, w]);
    for (let i = 0; i < N; i++) {
      const L = wl[i]; if (!L.length) L.push(['root', 1]); const r = [0, 0, 0, 0], d = [0, 0, 0, 0]; let q0 = null;
      for (const [n, w] of L) { const { q, d: e } = dq[n]; if (!q0) q0 = q; const s = q0.dot(q) < 0 ? -w : w; r[0] += q.x * s; r[1] += q.y * s; r[2] += q.z * s; r[3] += q.w * s; d[0] += e.x * s; d[1] += e.y * s; d[2] += e.z * s; d[3] += e.w * s; }
      const l = 1 / Math.hypot(...r); for (let k = 0; k < 4; k++) { r[k] *= l; d[k] *= l; }
      const q = new THREE.Quaternion(r[0], r[1], r[2], r[3]); const p = new THREE.Vector3(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]).applyQuaternion(q);
      const t = new THREE.Quaternion(d[0], d[1], d[2], d[3]).multiply(q.clone().conjugate()); out[i * 3] = p.x + 2 * t.x; out[i * 3 + 1] = p.y + 2 * t.y; out[i * 3 + 2] = p.z + 2 * t.z;
    }
    return out;
  }
}
// Catmull-Clark。chans: [{a:Float64Array,n}] を同時に細分。faces: 四角(または三角)配列
export function subdivide(chans, faces) {
  const nv = chans[0].a.length / chans[0].n; const ek = new Map(); const edges = []; const fe = [];
  for (let f = 0; f < faces.length; f++) { const F = faces[f]; const es = []; for (let i = 0; i < F.length; i++) { const a = F[i], b = F[(i + 1) % F.length]; const k = a < b ? a * nv + b : b * nv + a; let e = ek.get(k); if (e === undefined) { e = edges.length; ek.set(k, e); edges.push([a, b, f, -1]); } else edges[e][3] = f; es.push(e); } fe.push(es); }
  const nf = faces.length, ne = edges.length; const eOff = nv, fOff = nv + ne; const out = [];
  const vf = new Int32Array(nv), bnd = new Uint8Array(nv); for (const F of faces) for (const i of F) vf[i]++; for (const e of edges) if (e[3] < 0) { bnd[e[0]] = bnd[e[1]] = 1; }
  for (const { a, n } of chans) {
    const o = new Float64Array((nv + ne + nf) * n);
    for (let f = 0; f < nf; f++) { const F = faces[f]; for (let c = 0; c < n; c++) { let s = 0; for (const i of F) s += a[i * n + c]; o[(fOff + f) * n + c] = s / F.length; } }
    const acc = new Float64Array(nv * n);
    for (let e = 0; e < ne; e++) { const [p, q, f0, f1] = edges[e]; for (let c = 0; c < n; c++) { const m = (a[p * n + c] + a[q * n + c]) / 2; o[(eOff + e) * n + c] = f1 < 0 ? m : (m * 2 + o[(fOff + f0) * n + c] + o[(fOff + f1) * n + c]) / 4; if (f1 < 0) { acc[p * n + c] += m; acc[q * n + c] += m; } else if (!bnd[p] || !bnd[q]) { if (!bnd[p]) acc[p * n + c] += 2 * m; if (!bnd[q]) acc[q * n + c] += 2 * m; } } }
    for (let f = 0; f < nf; f++) for (const i of faces[f]) if (!bnd[i]) for (let c = 0; c < n; c++) acc[i * n + c] += o[(fOff + f) * n + c];
    for (let i = 0; i < nv; i++) for (let c = 0; c < n; c++) { const k = i * n + c; if (bnd[i]) o[k] = (acc[k] + 2 * a[k]) / 4; else { const m = vf[i]; if (!m) { o[k] = a[k]; continue; } o[k] = (acc[k] / m + (m - 3) * a[k]) / m; } }
    out.push({ a: o, n });
  }
  const nf2 = []; for (let f = 0; f < nf; f++) { const F = faces[f], E = fe[f], L = F.length; for (let i = 0; i < L; i++) nf2.push([F[i], eOff + E[i], fOff + f, eOff + E[(i + L - 1) % L]]); }
  return { chans: out, faces: nf2 };
}
export function triangulate(faces) { const o = new Uint32Array(faces.reduce((s, f) => s + (f.length - 2) * 3, 0)); let k = 0; for (const f of faces) for (let i = 1; i + 1 < f.length; i++) { o[k++] = f[0]; o[k++] = f[i]; o[k++] = f[i + 1]; } return o; }
export function computeNormals(p, idx) { const n = new Float32Array(p.length); for (let i = 0; i < idx.length; i += 3) { const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3; const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, c]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; } } for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; } return n; }
export function compact(chans, faces) { const nv = chans[0].a.length / chans[0].n; const map = new Int32Array(nv).fill(-1); let c = 0; const f2 = faces.map(f => f.map(i => map[i] < 0 ? (map[i] = c++) : map[i])); const out = chans.map(({ a, n }) => { const o = new Float64Array(c * n); for (let i = 0; i < nv; i++) if (map[i] >= 0) for (let k = 0; k < n; k++) o[map[i] * n + k] = a[i * n + k]; return { a: o, n }; }); return { chans: out, faces: f2, map }; }
