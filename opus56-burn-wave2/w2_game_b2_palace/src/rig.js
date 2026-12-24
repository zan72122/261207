// カメラ：姫のまわりを回る目。指で回す・つまんで寄る。形（箱・円柱）と床にぶつかったら手前で止まる。触っていない時だけ、そっと良い向きへ戻る
import * as THREE from 'three';
const V = () => new THREE.Vector3(), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
export class Rig {
  constructor(cam, world) { this.cam = cam; this.w = world; this.yaw = 2.6; this.pit = .20; this.dist = 5.6; this.tYaw = this.yaw; this.tPit = this.pit; this.tDist = this.dist; this.focus = V(); this.tFocus = V(); this.eye = V(); this.vy = 0; this.vp = 0; this.free = 99; this.real = this.dist; this.shot = null; this.look = V(); this.side = V(); this.min = 2.1; this.max = 12.5; this.off = V(); this.first = true; this.sh = 0; }
  drag(dx, dy) { this.free = 0; const k = 3.3 / Math.max(innerHeight, 1); this.tYaw -= dx * k; this.tPit = clamp(this.tPit + dy * k * .8, -.20, 1.15); this.vy = -dx * k; this.vp = dy * k * .5; }
  zoom(f) { this.free = 0; this.tDist = clamp(this.tDist * f, this.min, this.max); }
  // 望みの構図へ（演出）。{yaw,pit,dist,at,rate,t}
  frame(s) { this.shot = s; } release() { this.shot = null; }
  update(dt, pr, moving, want) {
    this.free += dt; const s = this.shot;
    if (s) { const r = s.rate ?? 1.2; if (this.free > (s.hold ?? 1.2)) { this.tYaw = this.tYaw + wrap(s.yaw + (s.sw || 0) * Math.sin((s.t += dt) * .45) - this.tYaw) * (1 - Math.exp(-r * dt)); this.tPit = damp(this.tPit, s.pit, r, dt); this.tDist = damp(this.tDist, s.dist, r, dt); } if (s.mix !== undefined) this.off.lerp(s.at.clone().sub(pr).multiplyScalar(s.mix), 1 - Math.exp(-r * dt)); }
    else { this.off.multiplyScalar(Math.exp(-1.4 * dt)); if (this.free > (want && want.k ? 1.2 : 2.2) && want) { const r = want.k || (moving ? .75 : .38); this.tYaw += clamp(wrap(want.yaw - this.tYaw), -1.2, 1.2) * (1 - Math.exp(-r * dt)); this.tPit = damp(this.tPit, want.pit, r, dt); this.tDist = damp(this.tDist, want.dist, r * .8, dt); } else if (this.free > .02) { this.tYaw += this.vy * dt * 14; this.tPit = clamp(this.tPit + this.vp * dt * 14, -.20, 1.15); this.vy *= Math.exp(-5 * dt); this.vp *= Math.exp(-5 * dt); } }
    this.yaw += (this.tYaw - this.yaw) * (1 - Math.exp(-11 * dt)); this.pit = damp(this.pit, this.tPit, 10, dt); this.dist = damp(this.dist, this.tDist, 6, dt);
    this.tFocus.copy(pr); this.tFocus.y += clamp(.72 + .09 * this.dist, .85, 1.55); this.tFocus.add(this.off); if (this.first) { this.focus.copy(this.tFocus); this.first = false; } const nr = clamp((3 - this.real) / 2, 0, 1); this.focus.lerp(this.tFocus, 1 - Math.exp(-(5.5 + 16 * nr) * dt)); this.focus.y = damp(this.focus.y, this.tFocus.y - .22 * nr, 1.5, dt);
    const d = this.side.set(Math.sin(this.yaw) * Math.cos(this.pit), Math.sin(this.pit), Math.cos(this.yaw) * Math.cos(this.pit)); const R = .34; let L = this.w.sweep(this.focus, d, this.dist, R); L = Math.max(L, .9); this.real = L < this.real ? damp(this.real, L, 18, dt) : damp(this.real, L, 2.4, dt); if (this.real > L + .4) this.real = L + .4;
    this.eye.copy(this.focus).addScaledVector(d, this.real); this.w.pushOut(this.eye, R * .8); const g = this.w.top(this.eye.x, this.eye.z) + .30; if (this.eye.y < g) this.eye.y = g;
    this.cam.position.copy(this.eye); this.look.copy(this.focus); this.look.y -= .42 * clamp((2.6 - this.real) / 1.6, 0, 1); if (this.sh > .001) { this.sh *= Math.exp(-3 * dt); } this.cam.lookAt(this.look); this.cam.updateMatrixWorld();
  }
}
export { damp, clamp, wrap };
