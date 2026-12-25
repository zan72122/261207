// a10_clock.js — idea 10, brought back into the world of the harbour: touch a clock and it strikes once, deep and slow, while its hands walk quietly once round the dial and come back to the hour it was. The sky stays where it is
import * as THREE from 'three';
import { V3, smooth } from './kit.js';
const D = new V3(), TURN = 4.2;
export class Clock {
  static idea = 10;
  constructor(x) { this.x = x; this.group = new THREE.Group(); this.t = -1; this.n = 0; this.faces = x.sem.entries.filter(e => e.type === 'clock').map(e => ({ e, r: e.bounds[0] / 2, p: new V3(e.position[0], e.position[1] + e.bounds[0] / 2, e.position[2]), n: new V3(...e.normal).normalize(), u: x.units.find(u => u.e.id === e.parent) })); }
  warm() { }
  get turning() { return this.t >= 0; }
  hit(x, y, tS) { const { scr, cam } = this.x; let b = null, bd = 1; for (const f of this.faces) { const d = f.p.distanceTo(cam.position); if (tS < d - 2.2 || D.subVectors(cam.position, f.p).dot(f.n) < 0) continue; const s = scr(f.p); if (s.z <= 0) continue; const r = Math.max(28, f.r * 1.15 * innerHeight / (2 * Math.tan(cam.fov * Math.PI / 360)) / s.z), k = Math.hypot(s.x - x, s.y - y) / r; if (k < bd) { bd = k; b = f; } } return b; }
  touch(f) {
    const { G, sound, sparks, lightGroup, idea, look } = this.x; sparks.burst([f.p.x + f.n.x * .4, f.p.y, f.p.z + f.n.z * .4], 8, .8, .4, .016 + f.p.distanceTo(this.x.cam.position) * .0011, 72, 1.6); sound.tone(1500, .05, .05, [[1, 1, 1], [2.7, .5, .6]]);
    if (G.phase === 'play' && f.u && !G.lit.has(f.u.g)) lightGroup(f.u.g, f.u.c); if (this.t >= 0 || G.phase === 'hush' || G.phase === 'bells') return; this.t = 0; this.n++; sound.bell(147, .16); if (f.u) idea[11].swell(f.u.id, .8); look(f.p, 26, 3); }
  offset(dt) { if (this.t < 0) return 0; this.t += dt; if (this.t > TURN) { this.t = -1; return 0; } return 60 * smooth(.2, TURN - .2, this.t); } // minutes the long hand is ahead: once round, and it is home again
  step() { }
}
