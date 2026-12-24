// 玉飾り（鎖・柱・噴水の真珠や金の粒）：本物の球の網を GPU で並べる。近いほど細かい球、遠いほど粗い球
import * as THREE from 'three'; import { bead } from './shaders.js';
const PX = .00045; const GEO = [2, 1, 0, -1].map(d => { let g = d < 0 ? new THREE.OctahedronGeometry(1, 0) : new THREE.IcosahedronGeometry(1, d); g = weld(g); return g; });
function weld(g) { const p = g.attributes.position, M = new Map(), P = [], I = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e4)).join(); let j = M.get(k); if (j === undefined) { j = P.length / 3; M.set(k, j); P.push(p.getX(i), p.getY(i), p.getZ(i)); } I.push(j); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setIndex(I); return o; }
export class Beads {
  constructor(gs) {
    this.g = new THREE.Group(); this.L = []; this.n = 0; const m = bead(), v = new THREE.Vector3(); const src = []; gs.traverse(o => { if (o.isMesh && o.name.startsWith('beads_')) src.push(o); });
    for (const o of src) {
      o.updateMatrix(); const a = o.geometry.attributes, n = o.userData.n || a.position.count, Q = new Float32Array(n * 4), box = new THREE.Box3(); let rm = 0; for (let i = 0; i < n; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(o.matrix); const r = a._clear.getX(i); Q.set([v.x, v.y, v.z, r], i * 4); box.expandByPoint(v); rm = Math.max(rm, r); }
      const pick = (at, s) => { const b = new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) b[i * 4 + k] = Math.round(at.getComponent(i, k) * 255); return new THREE.InstancedBufferAttribute(b, 4, true); }; const q = new THREE.InstancedBufferAttribute(Q, 4), c = pick(a.color), p = pick(a._param), sp = box.getBoundingSphere(new THREE.Sphere()); sp.radius += rm; const lv = [];
      for (let k = 0; k < 4; k++) { const g = new THREE.InstancedBufferGeometry(); g.index = GEO[k].index; g.setAttribute('position', GEO[k].attributes.position); g.setAttribute('aQ', q); g.setAttribute('aC', c); g.setAttribute('aM', p); g.instanceCount = n; g.boundingSphere = sp; const e = new THREE.Mesh(g, m); e.name = 'beads'; e.visible = false; e.matrixAutoUpdate = false; this.g.add(e); lv.push(e); }
      this.L.push({ lv, sp, rm, n }); this.n += n;
    }
  }
  update(cam) { let t = 0; for (const b of this.L) { const d = Math.max(b.sp.center.distanceTo(cam) - b.sp.radius * .8, .6), px = b.rm / (d * PX); const k = px > 34 ? 0 : px > 9 ? 1 : px > 4 ? 2 : px > .9 ? 3 : 4; b.lv.forEach((e, i) => { e.visible = i === k; }); if (k < 4) t += b.n * [320, 80, 20, 8][k]; } return t; }
}
