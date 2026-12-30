import * as THREE from 'three';
// 場面ごとの「構え」を滑らかにつなぐカメラ。位置と注視点をばねで追わせる。
export class Cam {
  constructor(cam) { this.c = cam; this.p = new THREE.Vector3(0, 9, 26); this.l = new THREE.Vector3(0, 4, 0); this.vp = new THREE.Vector3(); this.vl = new THREE.Vector3(); this.rate = 2; this.fov = 36; this.shake = 0; }
  spring(x, v, to, w, dt) { const n = Math.max(1, Math.ceil(dt * 90)), h = dt / n; for (let i = 0; i < n; i++) { v.x += (w * w * (to[0] - x.x) - 2 * w * v.x) * h; v.y += (w * w * (to[1] - x.y) - 2 * w * v.y) * h; v.z += (w * w * (to[2] - x.z) - 2 * w * v.z) * h; x.addScaledVector(v, h); } }
  snap(p, l) { this.p.set(...p); this.l.set(...l); this.vp.set(0, 0, 0); this.vl.set(0, 0, 0); }
  update(dt, to, aspect) { this.rate += (to.w - this.rate) * (1 - Math.exp(-dt * 2.5)); this.spring(this.p, this.vp, to.p, this.rate, dt); this.spring(this.l, this.vl, to.l, this.rate * 1.25, dt); this.fov += ((to.f || 36) - this.fov) * (1 - Math.exp(-dt * 2)); const a = Math.max(1, 1.36 / aspect), f = 2 * Math.atan(Math.tan(this.fov * Math.PI / 360) * a) * 180 / Math.PI; this.c.fov = f; this.c.aspect = aspect; this.c.position.copy(this.p); this.c.lookAt(this.l); this.c.updateProjectionMatrix(); this.c.updateMatrixWorld(); }
}
