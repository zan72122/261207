// a12_stroke.js — idea 12, brought back into the world of the harbour: a finger drawn across the town is like a hand passing a row of candles. The lamps and windows under it bow down for a moment, one after another, burn up and settle again. Nothing is collected and nothing flies
import * as THREE from 'three';
import { V3, clamp, note } from './kit.js';
const P = new V3(), BOW = .9; // seconds a flame bows down
export class Stroke {
  static idea = 12;
  constructor(x) { this.x = x; this.group = new THREE.Group(); this.at = 0; this.n = 0; this.touched = 0; this.bent = new Set(); this.at1 = new Map(); /* every window of a house answers for its light, not only the lamp at its door */ for (const p of x.panes) { if (!this.at1.has(p.u)) this.at1.set(p.u, []); this.at1.get(p.u).push(p.c); } const n = x.levels.length || 2048; this.pulse = new Float32Array(n); this.want = new Float32Array(n); this.hold = new Float32Array(n); }
  warm() { }
  stroke(x, y) { const { units, levels, scr, cam, sound, G } = this.x; if (G.phase === 'hush' || G.phase === 'bells') return false; const L = []; for (const u of units) { if (levels[u.id] < .5 || (this.x.G.time - (u.st ?? -9)) < 1.4) continue; let s = scr(P.copy(u.lamp)), d = s.z < 1 || s.z > 320 ? 1e9 : Math.hypot(s.x - x, s.y - y); if (u.c.distanceToSquared(cam.position) < 70 * 70) for (const c of this.at1.get(u) || []) { const q = scr(P.copy(c)), e = q.z < 1 ? 1e9 : Math.hypot(q.x - x, q.y - y); if (e < d) { d = e; s = q; } } if (d < 54) L.push([d, u, s]); } if (!L.length) return false; L.sort((a, b) => a[0] - b[0]); for (const [, u] of L.slice(0, 4)) { u.st = G.time; this.bent.add(u); this.swell(u.id, 1); this.touched++; } if (G.time - this.at > .13) { this.at = G.time; const s = L[0][2], k = Math.round(9 * (1 - s.y / innerHeight)) + (this.n++ % 2); sound.tone(note(k), 1.1, .022, [[1, 1, 1], [2, .3, .5]]); } return true; }
  swell(id, v, hold = .35) { this.want[id] = Math.max(this.want[id], v); this.hold[id] = Math.max(this.hold[id], hold); } // a light burns up; the notes of the music box (idea 11) do it too, only a little
  step(dt0) {
    const { G, levels, stateTex, stateArr } = this.x, dt = dt0 * Math.min(1, G.ts);
    // a slow breath in and a slower one out
    const k0 = 1 - Math.exp(-7 * dt), k1 = Math.exp(-1.7 * dt), k2 = 1 - Math.exp(-2.6 * dt); let dirty = false; for (const u of this.x.units) { const i = u.id; let v = 0; if (levels[i] >= .02) { if (this.hold[i] > 0) this.hold[i] -= dt; else this.want[i] *= k1; this.pulse[i] += (this.want[i] - this.pulse[i]) * (this.want[i] > this.pulse[i] ? k0 : k2); v = Math.round(255 * clamp(this.pulse[i])); } else this.want[i] = this.pulse[i] = 0; if (stateArr[i * 4 + 1] !== v) { stateArr[i * 4 + 1] = v; dirty = true; } } for (const u of this.bent) { const k = (G.time - u.st) / BOW; stateArr[u.id * 4 + 2] = k < 1 ? Math.round(255 * Math.sin(Math.PI * k)) : 0; dirty = true; if (k >= 1) this.bent.delete(u); } if (dirty) stateTex.needsUpdate = true;
  }
}
