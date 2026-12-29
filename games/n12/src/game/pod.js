// dolphins. forward is local +x. they follow stations around the ship; on call they leap. a passenger may ride.
import * as THREE from 'three';
import { toy, V3 } from './kit.js';
import { sin, cos, PI, TAU, min, max, exp, lerp, rnd, clamp, ss, atan2, damp, hypot } from './util.js';
const _a = new V3, _f = new V3;
export class Dolphin {
  constructor(scene) { this.g = new THREE.Group(); this.m = toy('dolphin'); this.g.add(this.m); scene.add(this.g); this.p = new V3; this.v = new V3; this.leap = null; this.st = new V3; this.dep = -.95; this.depT = -.95; this.ph = rnd(TAU); this.g.rotation.order = 'YZX'; this.r = null; this.c = new THREE.Color(.5, .8, 1); this.sc = 1.25; this.g.scale.setScalar(this.sc); this.fr = 0; this.on = true; this.ry = 0; }
  jump(h = 1.7, d = 1.05, tgt = null, spin = 0) { if (this.leap || !this.on) return false; this.leap = { t: 0, d, h, y0: this.p.y, tgt, f: this.p.clone(), spin, in: 0 }; return true; }
  update(dt, t, ship, fx, water, trail) {
    const g = this.g; g.visible = this.on; if (!this.on) return; const c = cos(ship.ry), s = sin(ship.ry), lx = this.st.x + .35 * sin(t * .7 + this.ph), lz = this.st.z + .5 * sin(t * .5 + this.ph * 2), tx = ship.x + lx * c + lz * s, tz = ship.z - lx * s + lz * c;
    const wv = water.height(this.p.x, this.p.z, t); let y, pit = 0, roll = 0; this.fr += dt;
    if (this.leap) { const L = this.leap; L.t += dt; const u = L.t / L.d; if (L.tgt) { const k = ss(0, .55, u); this.p.x = lerp(L.f.x, L.tgt.x, k); this.p.z = lerp(L.f.z, L.tgt.z, k); } else { this.p.x = damp(this.p.x, tx, 2, dt); this.p.z = damp(this.p.z, tz, 2, dt); } y = lerp(L.y0, this.depT, u) + L.h * 4 * u * (1 - u) + .15 * sin(u * PI); pit = cos(u * PI) * .95; roll = L.spin * TAU * ss(.1, .9, u); if (!L.in && y > -.1) { L.in = 1; fx.splash(this.p.x, this.p.z, .8, this.c); water.ripple(this.p.x, this.p.z, .7, .22); water.paint(this.p.x, this.p.z, .7, this.c.r * .5, this.c.g * .5, this.c.b * .5, .7); this.cb && this.cb(0); } if (L.in === 1 && u > .5 && y < 0) { L.in = 2; fx.splash(this.p.x, this.p.z, 1.15, this.c); water.ripple(this.p.x, this.p.z, .8, -.30); water.paint(this.p.x, this.p.z, .9, this.c.r * .8, this.c.g * .8, this.c.b * .8, .9, .5); if (this.r) this.r.squash(.8); this.cb && this.cb(1); } if (u >= 1) { this.leap = null; this.dep = this.depT; } }
    else { this.p.x = damp(this.p.x, tx, 1.6, dt); this.p.z = damp(this.p.z, tz, 1.6, dt); this.dep = damp(this.dep, this.depT, 1.8, dt); const cm = water.calm(this.p.x, this.p.z), po = sin(t * 2.6 + this.ph); y = this.dep + wv + .13 * po * (1 - .7 * cm); pit = cos(t * 2.6 + this.ph) * .16 * (1 - .5 * cm); }
    this.p.y = y; const f = -ship.ry; g.position.copy(this.p); const hd = ship.ry + PI / 2; this.ry = hd; g.rotation.set(roll, hd, pit);
    // tail beat
    this.m.rotation.z = .05 * sin(t * 7 + this.ph); this.m.rotation.y = .04 * sin(t * 3.1 + this.ph);
    if (trail && y > -.55 && !(this.leap && y > .25)) { this.tr = (this.tr || 0) + dt; if (this.tr > .16) { this.tr = 0; water.paint(this.p.x + sin(ship.ry) * .9, this.p.z + cos(ship.ry) * .9, .34, this.c.r * trail, this.c.g * trail, this.c.b * trail, .30); } }
  }
}
export const SEAT = new V3(.20, .27, 0);
