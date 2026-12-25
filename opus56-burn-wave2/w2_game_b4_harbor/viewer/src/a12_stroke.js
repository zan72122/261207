// a12_stroke.js — idea 12, brought back into the world of the harbour: a finger drawn across the town is like a hand passing a row of candles. The lamps and windows under it burn up softly, one after another, and settle again. Nothing is collected and nothing flies
import * as THREE from 'three';
import { V3, note } from './kit.js';
const P = new V3();
export class Stroke {
  static idea = 12;
  constructor(x) { this.x = x; this.group = new THREE.Group(); this.at = 0; this.n = 0; this.touched = 0; }
  warm() { }
  stroke(x, y) { const { units, levels, scr, cam, idea, sound, G } = this.x; if (G.phase === 'hush' || G.phase === 'bells') return false; const L = []; for (const u of units) { if (levels[u.id] < .5 || (this.x.G.time - (u.st ?? -9)) < .9) continue; const s = scr(P.copy(u.lamp)); if (s.z < 1 || s.z > 320) continue; const d = Math.hypot(s.x - x, s.y - y); if (d < 54) L.push([d, u, s]); } if (!L.length) return false; L.sort((a, b) => a[0] - b[0]); for (const [, u] of L.slice(0, 4)) { u.st = G.time; idea[11].swell(u.id, 1); this.touched++; } if (G.time - this.at > .13) { this.at = G.time; const s = L[0][2], k = Math.round(9 * (1 - s.y / innerHeight)) + (this.n++ % 2); sound.tone(note(k), 1.1, .022, [[1, 1, 1], [2, .3, .5]]); } return true; }
  step() { }
}
