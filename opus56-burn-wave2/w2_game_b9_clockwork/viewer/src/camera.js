// camera.js — 姫を中心に、自由に回せて寄り引きできる目。壁や歯車の中には入らない。見せ場では短い「絵」へ寄り、触ればすぐ手に戻る
import * as THREE from 'three';
const ss = x => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); }, V = () => new THREE.Vector3();
export class Rig {
  constructor(cam, nav) { this.cam = cam; this.nav = nav; this.yaw = .05; this.pitch = .27; this.dist = 7.2; this.tYaw = this.yaw; this.tPitch = this.pitch; this.tDist = this.dist; this.at = V(); this.free = 40; this.idle = 9; this.shot = null; this.w = 0; this.shake = 0; this.eye = V(); this.look = V(); this.d = V(); this.sEye = V(); this.sLook = V(); this.first = true; }
  touch() { this.idle = 0; if (this.shot && !this.shot.hold) this.shot.t = Math.max(this.shot.t, this.shot.L - .55); }
  rotate(dx, dy) { this.touch(); this.tYaw -= dx; this.tPitch = Math.min(1.35, Math.max(-.16, this.tPitch + dy)); }
  zoom(k) { this.touch(); this.tDist = Math.min(26, Math.max(1.7, this.tDist * k)); }
  // eye/look は点か、時間の関数。L 秒（出入りを含む）
  play(o) { this.shot = { in: 1.5, out: 1.5, L: 5, fov: 43, ...o, t: 0 }; return this.shot; }
  update(dt, t, tgt, walkYaw) {
    this.idle += dt; const k = 1 - Math.exp(-dt * 9); if (walkYaw != null && this.idle > 1.6) { let e = walkYaw + Math.PI - this.tYaw; e = Math.atan2(Math.sin(e), Math.cos(e)); this.tYaw += e * (1 - Math.exp(-dt * .55 * Math.min(1, (this.idle - 1.6)))); }
    this.yaw += (this.tYaw - this.yaw) * k; this.pitch += (this.tPitch - this.pitch) * k; this.dist += (this.tDist - this.dist) * (1 - Math.exp(-dt * 6)); if (this.first) { this.at.copy(tgt); this.first = false; } const f = 1 - Math.exp(-dt * 6); this.at.lerp(tgt, f);
    const cp = Math.cos(this.pitch), d = this.d.set(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp); const lift = .16 * Math.min(3, this.dist - 1.7) * .35; const p = this.look.copy(this.at); p.y += lift * .4; let L = this.nav.free(p, d, this.dist, .9); this.free += (Math.min(L, 40) - this.free) * (1 - Math.exp(-dt * (L < this.free ? 16 : 2.2))); L = Math.min(this.dist, this.free); this.eye.copy(p).addScaledVector(d, L); const asp = this.cam.aspect; let fov = asp >= 1 ? 43 : 43 + 17 * Math.min(1, (1 - asp) / .3);
    let w = 0; const s = this.shot; if (s) { s.t += dt; if (s.t >= s.L && !s.hold) { this.shot = null; s.end?.(); } else { w = ss(s.t / s.in) * (s.hold ? 1 : ss((s.L - s.t) / s.out)); const u = s.t; const E = typeof s.eye === 'function' ? s.eye(u) : s.eye, K = typeof s.look === 'function' ? s.look(u) : s.look; this.sEye.set(E[0], E[1], E[2]); this.sLook.set(K[0], K[1], K[2]); if (asp < 1) { const q = 1 + (1 - asp) * .7; this.sEye.sub(this.sLook).multiplyScalar(q).add(this.sLook); } } }
    this.w = w; const c = this.cam; if (w > 0) { this.eye.lerp(this.sEye, w); this.look.lerp(this.sLook, w); fov += (s.fov * (asp < 1 ? 1.15 : 1) - fov) * w; } this.shake *= Math.exp(-dt * 4); if (this.shake > .002) { this.eye.x += Math.sin(t * 41) * this.shake * .05; this.eye.y += Math.sin(t * 53) * this.shake * .05; }
    c.position.copy(this.eye); if (Math.abs(c.fov - fov) > .01) { c.fov = fov; c.updateProjectionMatrix(); } c.lookAt(this.look); c.updateMatrixWorld();
  }
}
