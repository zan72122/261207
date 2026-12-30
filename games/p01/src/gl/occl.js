// 姫や次の仕掛けをかくす柱を見つけ、柱1本まるごと同じ濃さで薄くする（欠けたり、まだらになったりしない）
import * as THREE from 'three';
import { G } from './shared.js';
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export class Occl {
  constructor(cols) { this.c = cols.map(([x, z, y0, y1, r]) => ({ x, z, y0, y1, r: r * 1.95 + .06, ro: r, k: 0 })); }
  // 薄くした柱の、残した足もとのふた（中の空どうを見せない）
  setCaps(g, mat) { const m = this.caps = new THREE.InstancedMesh(g, mat, 4); m.frustumCulled = false; m.count = 0; return m; }
  // 線分 a→b が柱に近いか（近いほど 1）
  hit(c, a, b, m) { const dx = b[0] - a[0], dz = b[2] - a[2], l2 = dx * dx + dz * dz || 1, t = ((c.x - a[0]) * dx + (c.z - a[2]) * dz) / l2; if (t < 0 || t > 1) return 0; const y = a[1] + (b[1] - a[1]) * t; if (y < c.y0 - .3 || y > c.y1 + .4) return 0; const d = Math.hypot(a[0] + dx * t - c.x, a[2] + dz * t - c.z), r = c.r * .72 + m * t; return d < r ? 1 : d < r + .30 ? 1 - (d - r) / .30 : 0; }
  update(dt, cam, f, goal) {
    const on = f.w > .5, a = [cam.x, cam.y, cam.z], h = [f.x, f.y + .15, f.z]; const L = [];
    for (const c of this.c) { let k = 0; const dc = Math.hypot(c.x - a[0], c.z - a[2]); if (on) { const q = c.on ? .16 : 0; /* いちど消えたら、少し離れるまで消したまま（ちらつき止め） */ if (dc < c.r + 1.5 + q * 2 && a[1] < c.y1 + .5) k = 1; else if (this.hit(c, a, h, .42 + q) >= .5) k = 1; else if (goal && this.hit(c, a, goal, .25 + q) >= .5) k = 1; } c.on = k > 0; c.k = damp(c.k, k, k > c.k ? 7 : 4, dt); if (Math.abs(c.k - k) < .02) c.k = k; if (c.k > .015) L.push(c); }
    L.sort((p, q) => q.k - p.k); const A = G.uColA.value, B = G.uColB.value; for (let i = 0; i < 4; i++) { const c = L[i]; if (c) { A[i].set(c.x, c.z, c.r, c.k); B[i].set(c.y0, c.y1); } else A[i].set(0, 0, -1, 0); } this.on = L.slice(0, 4); if (this.caps) { const M = new THREE.Matrix4(); const O = this.on.filter(c => c.k > .30); O.forEach((c, i) => this.caps.setMatrixAt(i, M.makeScale(c.ro * .955, 1, c.ro * .955).setPosition(c.x, c.y0 + .572, c.z))); this.caps.count = O.length; this.caps.visible = O.length > 0; this.caps.instanceMatrix.needsUpdate = true; }
  }
}
