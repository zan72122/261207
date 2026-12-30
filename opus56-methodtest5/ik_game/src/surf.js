// 骨で動く網目の「いまの表面」を、頂点から直接もとめる。手のひらと花かざりを、毛皮の面にぴったり付けるために使う
import * as THREE from 'three';
const _p = new THREE.Vector3(), _q = new THREE.Vector3();
export class Surf {
  // body: skin.js の Body, pose: 骨の行列 M を持つ姿勢, names: 使う部品
  constructor(body, pose, names) {
    this.pose = pose; this.inv = body.sk.boneInverses; this.B = this.inv.map(() => new THREE.Matrix4()); const P = [], N = [], I = [], W = []; for (const n of names) { const a = body.mesh[n].geometry.attributes, X = a.position.array, Q = a.normal.array, si = a.skinIndex.array, sw = a.skinWeight.array; for (let i = 0; i < X.length / 3; i++) { for (let c = 0; c < 3; c++) { P.push(X[i * 3 + c]); N.push(Q[i * 3 + c] / 127); } for (let c = 0; c < 4; c++) { I.push(si[i * 4 + c]); W.push(sw[i * 4 + c] / 255); } } }
    this.P = new Float32Array(P); this.N = new Float32Array(N); this.I = new Uint8Array(I); this.W = new Float32Array(W); this.n = P.length / 3;
  }
  // いまの姿勢の行列を用意する（1コマに1回）
  ready() { const M = this.pose.M; for (let i = 0; i < M.length; i++) this.B[i].multiplyMatrices(M[i], this.inv[i]); return this; }
  at(i, o) { const x = this.P[i * 3], y = this.P[i * 3 + 1], z = this.P[i * 3 + 2]; let a = 0, b = 0, c = 0; for (let k = 0; k < 4; k++) { const w = this.W[i * 4 + k]; if (!w) continue; const e = this.B[this.I[i * 4 + k]].elements; a += w * (e[0] * x + e[4] * y + e[8] * z + e[12]); b += w * (e[1] * x + e[5] * y + e[9] * z + e[13]); c += w * (e[2] * x + e[6] * y + e[10] * z + e[14]); } return o.set(a, b, c); }
  nrm(i, o) { const x = this.N[i * 3], y = this.N[i * 3 + 1], z = this.N[i * 3 + 2]; let a = 0, b = 0, c = 0; for (let k = 0; k < 4; k++) { const w = this.W[i * 4 + k]; if (!w) continue; const e = this.B[this.I[i * 4 + k]].elements; a += w * (e[0] * x + e[4] * y + e[8] * z); b += w * (e[1] * x + e[5] * y + e[9] * z); c += w * (e[2] * x + e[6] * y + e[10] * z); } return o.set(a, b, c).normalize(); }
  // 線分 a–b から R 以内の頂点の番号（なでる部位のまわりだけを、毎コマ調べるため）
  near(a, b, R) { const o = [], d = _q.subVectors(b, a), L = d.lengthSq() || 1e-9; for (let i = 0; i < this.n; i++) { this.at(i, _p); const t = Math.max(0, Math.min(1, ((_p.x - a.x) * d.x + (_p.y - a.y) * d.y + (_p.z - a.z) * d.z) / L)), x = _p.x - a.x - d.x * t, y = _p.y - a.y - d.y * t, z = _p.z - a.z - d.z * t; if (x * x + y * y + z * z < R * R) o.push(i); } return o; }
  // A から n の向きに見た、いちばん外の面までの距離（手のひらほどの太さ r の中で）
  out(set, A, n, r = .04) { let m = -1; for (const i of set) { this.at(i, _p).sub(A); const s = _p.dot(n); if (s <= m) continue; const l2 = _p.lengthSq() - s * s; if (l2 < r * r) m = s; } return m; }
  // 点 p にいちばん近い頂点までの距離と、その面からの高さ（負＝中）
  dist(p, set) { let m = 1e9, b = -1; const N = set ? set.length : this.n; for (let k = 0; k < N; k++) { const i = set ? set[k] : k; const d = this.at(i, _p).distanceToSquared(p); if (d < m) { m = d; b = i; } } this.at(b, _p); this.nrm(b, _q); return { d: Math.sqrt(m), h: _p.sub(p).negate().dot(_q), i: b }; }
}
