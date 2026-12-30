import * as THREE from 'three';
import { clamp, lerp, U } from '../engine/common.js';
import * as L from '../world/layout.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// 姫の肩ごしに里を見る目。ドラッグで回し、仕事のときは手もとへ寄る
export class Eye {
  constructor(cam) { this.cam = cam; this.yaw = .5; this.pitch = .24; this.dist = 5.0; this.look = V(); this.cur = { yaw: .5, pitch: .24, dist: 5, fov: 46 }; this.shotv = null; this.idle = 9; this.shake = 0; this.at = V(); this.first = true; }
  drag(dx, dy) { if (this.shotv && !this.shotv.free) return; this.yaw -= dx * .0052; this.pitch = clamp(this.pitch + dy * .0038, -.06, 1.05); this.idle = 0; }
  shot(o) { this.shotv = o; } // {yaw,pitch,dist,at:V|()=>V,fov,k}
  release() { if (this.shotv && this.shotv.keep) { this.yaw = this.cur.yaw; } this.shotv = null; }
  update(dt, hero, mv, heading) { const c = this.cur, s = this.shotv; this.idle += dt; if (!s && mv > .4 && this.idle > 1.6) { const e = wrap(heading + Math.PI - this.yaw), a = Math.abs(e); this.yaw += Math.sign(e) * Math.min(a, dt * clamp(a * .55, 0, .9) * clamp((this.idle - 1.6) * .8) * (a > 2.6 ? .35 : 1)); }
    const T = s ? { yaw: typeof s.yaw === 'function' ? s.yaw() : s.yaw ?? this.yaw, pitch: s.pitch ?? .3, dist: s.dist ?? 3, fov: s.fov ?? 42 } : { yaw: this.yaw, pitch: this.pitch, dist: this.dist * (1 + clamp(this.pitch - .3, 0, 1) * .5), fov: 46 }; const k = this.first ? 1 : 1 - Math.exp(-dt * (s ? s.k ?? 3.2 : 6.5)); c.yaw += wrap(T.yaw - c.yaw) * (s ? k : this.first ? 1 : 1 - Math.exp(-dt * 14)); c.pitch += (T.pitch - c.pitch) * k; c.dist += (T.dist - c.dist) * (this.first ? 1 : 1 - Math.exp(-dt * (s ? s.k ?? 3.2 : 3.5))); c.fov += (T.fov - c.fov) * k;
    const a = this.at; s && s.at ? a.copy(typeof s.at === 'function' ? s.at() : s.at) : a.set(hero.x, hero.y + .95, hero.z); this.look.lerp(a, this.first ? 1 : 1 - Math.exp(-dt * (s ? s.k ?? 3.2 : 9))); this.first = false;
    const cp = Math.cos(c.pitch), p = this.cam.position; let D = c.dist; for (let i = 0; i < 6; i++) { p.set(this.look.x + Math.sin(c.yaw) * cp * D, this.look.y + Math.sin(c.pitch) * D, this.look.z + Math.cos(c.yaw) * cp * D); if (p.y > L.groundY(p.x, p.z) + .28) break; D *= .9; } p.y = Math.max(p.y, L.groundY(p.x, p.z) + .28, L.riverD(p.x, p.z) < L.riverW(p.x, p.z) + 1 ? L.riverY(p.x, p.z) + .4 : -99); if (this.shake > 0) { this.shake = Math.max(0, this.shake - dt * 2.4); p.y += Math.sin(U.uTime.value * 60) * this.shake * .03; }
    this.cam.lookAt(this.look); if (Math.abs(this.cam.fov - c.fov) > .02) { this.cam.fov = c.fov; this.cam.updateProjectionMatrix(); } this.cam.updateMatrixWorld(); U.uEye.value.copy(p); U.uHero.value.set(hero.x, hero.y + .7, hero.z); }
}
export { wrap };
