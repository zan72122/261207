// a04_doorlight.js — idea 4, brought back into the world of the harbour: behind a door there is simply a warm room. When the door stands open and its lamp burns, the light falls out over the step on to the snow (glsl.js: shaftL). Two doors at a time, the ones nearest to the picture
import * as THREE from 'three';
import { U } from './glsl.js';
import { clamp, damp, smooth } from './kit.js';
export class Doorlight {
  static idea = 4;
  constructor(x) { this.x = x; this.group = new THREE.Group(); this.s = [{ d: null, k: 0 }, { d: null, k: 0 }]; this.wait = 0; }
  warm() { }
  want(d) { const { stateArr } = this.x; return d.u ? smooth(.04, .95, d.cur) * stateArr[d.u.id * 4] / 255 : 0; }
  step(dt) {
    const { doors, cam, hero } = this.x; if ((this.wait -= dt) < 0) { this.wait = .25; const c = cam.position, h = hero.p; this.best = doors.filter(d => d.cur > .05 && this.want(d) > .02).map(d => [Math.hypot(d.c.x - h.x, d.c.z - h.z) + .5 * Math.hypot(d.c.x - c.x, d.c.z - c.z) - 6 * d.cur, d]).filter(q => q[0] < 45).sort((a, b) => a[0] - b[0]).slice(0, 2).map(q => q[1]); }
    const B = this.best || []; for (const [i, s] of this.s.entries()) { const a = U.uSh.value[i]; if (!s.d || !B.includes(s.d)) { s.k = damp(s.k, 0, 5, dt); if (s.k < .01) { s.d = B.find(d => !this.s.some(q => q.d === d)) || null; s.k = 0; if (s.d) { a.set(s.d.c.x, s.d.c.y, s.d.c.z, 0); U.uShO.value[i].set(s.d.out.x, s.d.out.z, s.d.w, 0); } } } else s.k = damp(s.k, this.want(s.d), 5, dt); a.w = s.d ? clamp(s.k, 0, 1) : 0; }
  }
}
