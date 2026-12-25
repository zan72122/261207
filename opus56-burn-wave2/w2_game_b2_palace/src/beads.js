// 玉飾り（鎖・柱・噴水の真珠や金の粒）：本物の球の網を GPU で並べる。一粒ごとに、画面での大きさに合わせて球の細かさを選ぶ
import * as THREE from 'three'; import { bead, ECO } from './shaders.js';
const PX = .00045, TRI = [720, 320, 80, 20, 8]; const GEO = [5, 3, 1, 0, -1].map(d => weld(d < 0 ? new THREE.OctahedronGeometry(1, 0) : new THREE.IcosahedronGeometry(1, d + 0)));
function weld(g) { const p = g.attributes.position, M = new Map(), P = [], I = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e4)).join(); let j = M.get(k); if (j === undefined) { j = P.length / 3; M.set(k, j); P.push(p.getX(i), p.getY(i), p.getZ(i)); } I.push(j); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setIndex(I); return o; }
export class Beads {
  constructor(gs) {
    this.g = new THREE.Group(); const v = new THREE.Vector3(), src = []; gs.traverse(o => { if (o.isMesh && o.name.startsWith('beads_')) src.push(o); }); const num = o => o.userData.n || o.geometry.attributes.position.count; const N = this.n = src.reduce((a, o) => a + num(o), 0), W = 256, H = Math.ceil(N / W) || 1; const Q = this.Q = new Float32Array(W * H * 4), C = new Uint8Array(W * H * 4), M = new Uint8Array(W * H * 4); let q = 0;
    for (const o of src) { o.updateMatrix(); const a = o.geometry.attributes, n = num(o); for (let i = 0; i < n; i++, q++) { v.fromBufferAttribute(a.position, i).applyMatrix4(o.matrix); Q.set([v.x, v.y, v.z, a._clear.getX(i)], q * 4); for (let k = 0; k < 4; k++) { C[q * 4 + k] = Math.round(a.color.getComponent(i, k) * 255); M[q * 4 + k] = Math.round(a._param.getComponent(i, k) * 255); } } }
    const tex = (d, t) => { const x = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, t); x.needsUpdate = true; return x; }; const m = bead(tex(Q, THREE.FloatType), tex(C, THREE.UnsignedByteType), tex(M, THREE.UnsignedByteType));
    this.L = GEO.map((b, k) => { const g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); const a = new THREE.InstancedBufferAttribute(new Float32Array(N), 1); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aI', a); g.instanceCount = 0; const e = new THREE.Mesh(g, m); e.name = 'beads' + k; e.frustumCulled = false; e.matrixAutoUpdate = false; this.g.add(e); return e; }); this.at = new THREE.Vector3(1e9, 0, 0); this.f = new THREE.Vector3(); this.d = new THREE.Vector3(); this.fov = 0;
  }
  // カメラが動いたときだけ選び直す（少し広めの円すいで拾うので、端で消えない）
  update(cam) {
    const d = cam.getWorldDirection(this.d); if (this.at.distanceToSquared(cam.position) < .0036 && d.dot(this.f) > .9985 && Math.abs(cam.fov - this.fov) < .5 && this.ek === ECO.k) return this.tri; this.ek = ECO.k; this.at.copy(cam.position); this.f.copy(d); this.fov = cam.fov;
    const t = Math.tan(cam.fov * Math.PI / 360), K = .404 / t / PX * (1 - .5 * ECO.k), ca = Math.cos(Math.atan(t * Math.hypot(1, cam.aspect)) + .13), c = [0, 0, 0, 0, 0], A = this.L.map(e => e.geometry.attributes.aI.array), Q = this.Q, { x, y, z } = cam.position; let tri = 0;
    for (let i = 0, j = 0; i < this.n; i++, j += 4) { const a = Q[j] - x, b = Q[j + 1] - y, e = Q[j + 2] - z, r = Math.abs(Q[j + 3]), l = Math.sqrt(a * a + b * b + e * e), p = r * K / Math.max(l - r, .05); if (p < .9 || a * d.x + b * d.y + e * d.z < l * ca - r * 2) continue; const k = p > 60 ? 0 : p > 14 ? 1 : p > 5 ? 2 : p > 2.3 ? 3 : 4; A[k][c[k]++] = i; tri += TRI[k]; }
    this.L.forEach((e, k) => { const g = e.geometry, a = g.attributes.aI; g.instanceCount = c[k]; e.visible = c[k] > 0; a.clearUpdateRanges(); a.addUpdateRange(0, c[k]); a.needsUpdate = true; }); this.c = c; return this.tri = tri;
  }
}
