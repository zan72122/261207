import * as THREE from 'three';
import { obstacles } from '../world/nav.js';
import { groundAt } from '../world/layout.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), cl = (v, a, b) => Math.min(b, Math.max(a, v)), k = (r, dt) => 1 - Math.exp(-r * dt), ang = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export class Cam {
  constructor(c) { this.c = c; this.yaw = 0; this.pitch = .30; this.dist = 8.6; this.t = V(0, 1.4, 12); this.idle = 9; this.sy = 0; this.sp = .30; this.d = 8.6; this.w = 0; this.shot = null; this.p = V(0, 4, 22); this.l = V(0, 1.4, 0); this.vy = 0; }
  drag(dx, dy) { this.sy -= dx * .0052; this.sp = cl(this.sp + dy * .0036, -.10, 1.05); this.idle = 0; }
  update(dt, pr) {
    this.idle += dt; if (pr.v > 1.2 && this.idle > 1.6) { const a = ang(this.sy, pr.ry + Math.PI); this.sy += cl(a, -1.5, 1.5) * k(1.05, dt) * Math.min(1, (this.idle - 1.6)); this.sp += (.30 - this.sp) * k(.5, dt); } else if (this.want !== undefined && this.want !== null && this.idle > .4) { this.sy += ang(this.sy, this.want) * k(2.0, dt); this.sp += (.27 - this.sp) * k(1, dt); }
    this.yaw += (this.sy - this.yaw) * k(14, dt); this.pitch += (this.sp - this.pitch) * k(14, dt); const T = V(pr.p.x, pr.p.y + 1.28, pr.p.z); this.t.lerp(T, k(9, dt)); let D = this.dist * (this.zoom || 1); const cp = Math.cos(this.pitch), dir = V(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp);
    for (let q = 1.2; q < D; q += .35) { const x = this.t.x + dir.x * q, z = this.t.z + dir.z * q, y = this.t.y + dir.y * q; const g = groundAt(x, z); if (g && y < g.y + .45) { D = q; break; } let hit = 0; for (const o of obstacles) { if (o.r) { if (o.r > 2 && y < (o.r > 3 ? 7 : 1.6) && Math.hypot(x - o.x, z - o.z) < (o.r > 3 ? 1.9 : 1.9)) { hit = 1; break; } } else { const dx = x - o.x, dz = z - o.z, c = Math.cos(o.ry), s = Math.sin(o.ry), lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) < 3.0 && Math.abs(lz + .4) < 2.9 && y < (g ? g.y : 0) + 3.5) { hit = 1; break; } } } if (hit) { D = Math.max(2.4, q - .3); break; } }
    this.d += (D - this.d) * k(D < this.d ? 12 : 2.2, dt); const pos = this.t.clone().addScaledVector(dir, this.d), look = this.t.clone(); look.y += .25; const w = this.shot ? 1 : 0; this.w += cl(w - this.w, -dt / 1.3, dt / 1.3); const e = this.w * this.w * (3 - 2 * this.w); if (this.shot) { const s = this.shot(dt); this.sp0 ||= s.p.clone(); this.sl0 ||= s.l.clone(); if (this.w < .02) { this.sp0.copy(s.p); this.sl0.copy(s.l); } this.sp0.lerp(s.p, k(s.k || 2.6, dt)); this.sl0.lerp(s.l, k(s.k || 2.6, dt)); }
    if (e > 0 && this.sp0) { pos.lerp(this.sp0, e); look.lerp(this.sl0, e); } this.p.copy(pos); this.l.copy(look); this.c.position.copy(pos); this.c.lookAt(look);
  }
}
