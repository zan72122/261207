// a10_clock.js — idea 10, brought back into the world of the harbour: touch a clock and it strikes once, deep and slow, and its hands move on by five minutes, the way they do whenever a light is lit. The sky stays where it is
import * as THREE from 'three';
import { V3 } from './kit.js';
const D = new V3(), STROKE = 2.2; // seconds until it can be struck again
export class Clock {
  static idea = 10;
  constructor(x) { this.x = x; this.group = new THREE.Group(); this.t = -1; this.n = 0; this.more = 0; /* minutes the hands have been pushed on in this round */ this.faces = x.sem.entries.filter(e => e.type === 'clock').map(e => ({ e, r: e.bounds[0] / 2, p: new V3(e.position[0], e.position[1] + e.bounds[0] / 2, e.position[2]), n: new V3(...e.normal).normalize(), u: x.units.find(u => u.e.id === e.parent) })); }
  warm() { }
  get turning() { return this.t >= 0; }
  hit(x, y, tS) { const { scr, cam } = this.x; let b = null, bd = 1; for (const f of this.faces) { const d = f.p.distanceTo(cam.position); if (tS < d - 2.2 || D.subVectors(cam.position, f.p).dot(f.n) < 0) continue; const s = scr(f.p); if (s.z <= 0) continue; const r = Math.max(28, f.r * 1.15 * innerHeight / (2 * Math.tan(cam.fov * Math.PI / 360)) / s.z), k = Math.hypot(s.x - x, s.y - y) / r; if (k < bd) { bd = k; b = f; } } return b; }
  touch(f) {
    const { G, sound, sparks, lightGroup, idea, look } = this.x; sparks.burst([f.p.x + f.n.x * .4, f.p.y, f.p.z + f.n.z * .4], 8, .8, .4, .016 + f.p.distanceTo(this.x.cam.position) * .0011, 72, 1.6); sound.tone(1500, .05, .05, [[1, 1, 1], [2.7, .5, .6]]);
    if (G.phase === 'play' && f.u && !G.lit.has(f.u.g)) lightGroup(f.u.g, f.u.c); if (this.t >= 0 || G.phase === 'hush' || G.phase === 'bells') return; this.t = 0; this.n++; this.more = Math.min(60, this.more + 5); sound.bell(147, .16); if (f.u) idea[12].swell(f.u.id, .8); look(f.p, 26, 3); }
  step(dt) { const p = this.x.G.phase; if (this.t >= 0 && (this.t += dt) > STROKE) this.t = -1; if (p !== this.p) { this.p = p; if (p === 'hush' || p === 'play') this.more = 0; } }
}
