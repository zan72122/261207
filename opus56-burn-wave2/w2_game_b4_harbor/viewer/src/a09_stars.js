// a09_stars.js — idea 9. An aurora was tried here in every strength: against the rose clouds of this evening it only looked like a stain, so it is gone. What is left of the idea is the finger on the sky: the stars it passes over wake up, twinkle for a while and fade again (glsl.js: skyMat). Under the bright festival sky hardly any are to be seen, as ever
import * as THREE from 'three';
import { U } from './glsl.js';
import { damp, smooth, note } from './kit.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Stars {
  static idea = 9;
  constructor(x) { this.x = x; this.group = new THREE.Group(); this.k = 0; this.call = 0; this.az = this.to = 0; this.el = this.te = .4; this.at = -9; this.n = 0; }
  warm(on) { U.uStar.value.w = on ? .01 : 0; }
  stroke(x, y) { // true while the finger is on the sky
    const { G, space, cam, sound } = this.x; if (G.phase === 'hush' || G.phase === 'bells') return false; const d = this.x.rayAt(x, y).direction; if (d.y < .10 || space.ray(cam.position, d, 110) < 110) return false; this.to = Math.atan2(d.x, -d.z); this.te = Math.asin(d.y); if (this.k < .03) { this.az = this.to; this.el = this.te; } this.call = 1; if (G.time - this.at > .45) { this.at = G.time; this.n++; if (U.uDay.value < .7) sound.tone(note(9 + Math.floor(Math.random() * 6)), 1.6, .014, [[1, 1, 1], [2, .25, .5]]); } return true; }
  step(dt) { this.call = Math.max(0, this.call - dt / 6); this.k = damp(this.k, smooth(0, .7, this.call), 2.5, dt); const e = 1 - Math.exp(-5 * dt); this.az = wrap(this.az + wrap(this.to - this.az) * e); this.el += (this.te - this.el) * e; U.uStar.value.set(this.az, this.el, .20, this.k < .004 ? 0 : this.k); }
}
