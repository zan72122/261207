// a09_aurora.js — idea 9, brought back into the world of the harbour: when the town is dark, a pale natural aurora stands over the mountains, painted into the sky by the same shader as the stars and the moon (glsl.js: skyMat). A finger drawn over the dark sky calls it there. By day and under the rose evening there is none, and the town keeps its own colours
import * as THREE from 'three';
import { U } from './glsl.js';
import { clamp, damp, smooth, note } from './kit.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const AURORA = .16; // never brighter than this
export class Aurora {
  static idea = 9;
  constructor(x) { this.x = x; this.group = new THREE.Group(); this.k = 0; this.call = 0; this.az = -.25; this.to = -.25; this.at = -9; }
  warm(on) { U.uAur.value.x = on ? .001 : 0; }
  get dark() { return 1 - smooth(.05, .55, U.uDay.value); }
  stroke(x, y) { // true while the finger is on the sky
    const { G, space, cam, sound } = this.x; if (G.phase === 'hush' || G.phase === 'bells') return false; const d = this.x.rayAt(x, y).direction; if (d.y < .10 || space.ray(cam.position, d, 110) < 110) return false; this.to = Math.atan2(d.x, -d.z); this.call = 1; if (this.dark > .3 && G.time - this.at > .8) { this.at = G.time; sound.tone(note(-3 + Math.floor(Math.random() * 4)), 3.2, .020, [[1, 1, 1], [1.5, .4, .8]]); } return true; }
  step(dt) {
    const { G } = this.x; this.call = Math.max(0, this.call - dt / 11); const own = G.phase === 'fade' ? .55 * smooth(5, 10, G.pt) : G.phase === 'play' && G.loops > 0 ? .55 : 0; this.k = damp(this.k, AURORA * this.dark * clamp(Math.max(own, smooth(0, .6, this.call))), .7, dt); this.az += wrap(this.to - this.az) * (1 - Math.exp(-.8 * dt)); if (this.call <= 0) this.to = damp(this.to, -.25, .05, dt); U.uAur.value.set(this.k < .0015 ? 0 : this.k, this.az, .95, G.wt); }
}
