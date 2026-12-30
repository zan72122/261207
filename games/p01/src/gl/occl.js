// 姫や次の仕掛けをかくす柱を見つけ、柱1本まるごと同じ濃さで薄くする（欠けたり、まだらになったりしない）
import * as THREE from 'three';
import { G } from './shared.js';
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export class Occl {
  constructor(cols) { this.c = cols.map(([x, z, y0, y1, r]) => ({ x, z, y0, y1, r: r * 1.95 + .06, ro: r, k: 0 })); }
  // 薄くした柱の、残した足もとのふた（中の空どうを見せない）
  setCaps(mat) { const g = new THREE.LatheGeometry([[0, .012], [.5, .012], [.94, .006], [1.0, -.012]].map(p => new THREE.Vector2(...p)).reverse(), 40), n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * 4 }, () => 1), 4)); const m = this.caps = new THREE.InstancedMesh(g, mat, 4); m.frustumCulled = false; m.count = 0; return m; }
  // 線分 a→b が柱に近いか（近いほど 1）
  hit(c, a, b, m) { const dx = b[0] - a[0], dz = b[2] - a[2], l2 = dx * dx + dz * dz || 1, t = ((c.x - a[0]) * dx + (c.z - a[2]) * dz) / l2; if (t < 0 || t > 1) return 0; const y = a[1] + (b[1] - a[1]) * t; if (y < c.y0 - .3 || y > c.y1 + .4) return 0; const d = Math.hypot(a[0] + dx * t - c.x, a[2] + dz * t - c.z), r = c.r * .72 + m * t; return d < r ? 1 : d < r + .30 ? 1 - (d - r) / .30 : 0; }
  update(dt, cam, f, goal) {
    const on = f.w > .5, a = [cam.x, cam.y, cam.z], h = [f.x, f.y + .15, f.z]; const L = [];
    for (const c of this.c) { let k = 0; const dc = Math.hypot(c.x - a[0], c.z - a[2]); if (on) { k = this.hit(c, a, h, .42); if (goal && k < .8) k = Math.max(k, .8 * this.hit(c, a, goal, .25)); if (dc < c.r + 1.5 && a[1] < c.y1 + .5) k = Math.max(k, Math.min(1, (c.r + 1.5 - dc) / .5)); } c.k = damp(c.k, k, k > c.k ? 7 : 3, dt); if (c.k > .015) L.push(c); }
    L.sort((p, q) => q.k - p.k); const A = G.uColA.value, B = G.uColB.value; for (let i = 0; i < 4; i++) { const c = L[i]; if (c) { A[i].set(c.x, c.z, c.r, c.k); B[i].set(c.y0, c.y1); } else A[i].set(0, 0, -1, 0); } this.on = L.slice(0, 4); if (this.caps) { const M = new THREE.Matrix4(); this.on.forEach((c, i) => this.caps.setMatrixAt(i, M.makeScale(c.ro, 1, c.ro).setPosition(c.x, c.y0 + .575, c.z))); this.caps.count = this.on.length; this.caps.visible = this.on.length > 0; this.caps.instanceMatrix.needsUpdate = true; }
  }
}
