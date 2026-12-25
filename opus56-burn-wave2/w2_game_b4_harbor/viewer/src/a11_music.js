// a11_music.js — idea 11, brought back into the world of the harbour: a music box plays very quietly over the town. With every place that is lit one soft voice joins the same slow tune — harps, glass bells, low strings, a far choir — and its windows breathe a little with its own notes. Everyone rests while the world holds its breath. No notes fly about, nothing drums or blows
import * as THREE from 'three';
import { clamp } from './kit.js';
const BPM = 66, P5 = [0, 2, 4, 7, 9], st = k => P5[((k % 5) + 5) % 5] + 12 * Math.floor(k / 5);
const TUNE = '2.3.4.3.|2.1.0...|0.1.4.3.|1...3...|2.3.5.4.|3.2.4...|3.2.1.2.|0.......'.split('|'), CH = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, 2, 7], [0, 4, 7], [-3, 0, 4], [-7, -3, 2], [0, 4, 7]]; // eight bars; the chords in semitones from the C in the middle
const at = (b, s) => { const c = TUNE[b][s]; return c === '.' ? null : st(+c); };
// every part: instrument, and what it plays on step s (eighths) of bar b — [semitones above C5, length in eighths, loudness]
const PART = {
  street_a: ['harp', (b, s) => { const n = at(b, s); return n === null ? 0 : [n - 12, 2, 1]; }], street_b: ['harp', (b, s) => s === 4 && [CH[b][1] - 12, 1, .6]], street_c: ['harp', (b, s) => s === 0 && [CH[b][0] - 24, 2, 1]], street_d: ['glock', (b, s) => s === 6 && [CH[b][2] + 12, 1, .4]],
  tree_square: ['sleigh', (b, s) => s === 0 && b % 2 === 0 && [19, 1, .5]], street_e: ['glock', (b, s) => s === 2 && [CH[b][1] + 12, 1, .4]], clock_hall: ['chapel', (b, s) => s === 0 && b === 4 && [0, 1, .7]], harbour_tree: ['sleigh', (b, s) => s === 4 && b % 2 === 1 && [21, 1, .4]],
  street_f: ['harp', (b, s) => s % 4 === 0 && TUNE[b][s] !== '.' && [st(+TUNE[b][s] - 2) - 12, 2, .6]], harbour_ships: ['strings', (b, s) => s === 0 && [CH[b][0] - 24, 8, 1]], shore_0: ['strings', (b, s) => s === 0 && [CH[b][1] - 12, 8, .6]], shore_5: ['choir', (b, s) => s === 0 && b % 2 === 0 && [CH[b][1] - 12, 14, .6]],
  lighthouse: ['flute', (b, s) => s === 0 && b % 4 === 0 && [b ? 7 : 4, 12, .7]], castle: ['choir', (b, s) => s === 0 && b % 2 === 1 && [CH[b][0], 14, .5]], shore_4: ['harp', (b, s) => b === 6 && s % 2 === 0 && [st(s / 2 + 1), 2, .5]],
  shore_2: ['choir', (b, s) => s === 0 && [CH[b][2] - 12, 8, .6]], harbour_south: ['harp', (b, s) => s === 2 && b % 2 === 1 && [CH[b][2], 1, .5]], street_south: ['strings', (b, s) => s === 0 && b % 2 === 0 && [CH[b][2] - 24, 16, .6]], church: ['chapel', (b, s) => s === 0 && b === 0 && [-12, 8, 1]]
}; const BOX = [12, 16, 9, 14, 19, 16, 12, 7];
const LEVEL = { sleigh: .010, glock: .014, strings: .022, flute: .018, harp: .026, choir: .014, chapel: .028, box: .036 };
export class Music {
  static idea = 11;
  constructor(x) {
    this.x = x; this.group = new THREE.Group(); this.pos = 0; this.next = 0; this.q = []; this.t = 0; const n = x.levels.length || 2048; this.pulse = new Float32Array(n); this.want = new Float32Array(n); this.hold = new Float32Array(n); this.last = new Float32Array(n).fill(-9); this.fr = new Float32Array(x.groups.length); this.played = 0;
    this.units = x.groups.map((g, i) => { const U = x.units.filter(u => u.g === i).sort((a, b) => a.c.y - b.c.y || a.c.x - b.c.x); U.forEach((u, k) => u.rk = U.length > 1 ? k / (U.length - 1) : .5); return U; });
  }
  warm() { }
  swell(id, v) { this.want[id] = Math.max(this.want[id], v); this.hold[id] = .35; } // a finger has passed over this light (idea 12)
  play(k, wait) { // everything that sounds on step k
    const { sound, groups } = this.x, b = Math.floor(k / 8) % 8, s = k % 8; this.played++; if (s === 0) sound.ins('box', BOX[b], 5, LEVEL.box, wait);
    for (let g = 0; g < groups.length; g++) { if (this.fr[g] < .45) continue; const part = PART[groups[g].id]; if (!part) continue; const e = part[1](b, s); if (!e) continue; sound.ins(part[0], e[0], e[1] / this.rate, LEVEL[part[0]] * e[2], wait); this.q.push([k, g, e[0], e[2]]); }
  }
  breathe(g, m, v) { // the windows that own this note
    const U = this.units[g]; if (!U.length) return; const L = this.lo ||= {}, r = L[g] ||= [m, m]; r[0] = Math.min(r[0], m); r[1] = Math.max(r[1], m); const p = r[1] > r[0] ? (m - r[0]) / (r[1] - r[0]) : .5, w = U.length > 5 ? .24 : 2; for (const u of U) { if (Math.abs(u.rk - p) > w || this.t - this.last[u.id] < .5) continue; this.last[u.id] = this.t; this.want[u.id] = Math.max(this.want[u.id], .22 * v * (1 - .5 * Math.abs(u.rk - p) / w)); } }
  step(dt0) {
    const { G, sound, levels, stateTex, stateArr } = this.x, dt = dt0 * Math.min(1, G.ts); this.t += dt; const c = sound.ctx; let d = dt; if (c && c.state === 'running') { const n = c.currentTime; if (this.ct !== undefined && dt > 0 && G.ts >= 1) d = clamp(n - this.ct, 0, .12); this.ct = n; }
    if ((this.fw = (this.fw || 0) - dt) < 0) { this.fw = .2; this.units.forEach((U, g) => { let s = 0; for (const u of U) s += levels[u.id] > .5 ? 1 : 0; this.fr[g] = U.length ? s / U.length : 0; }); }
    const rest = G.phase === 'hush' || G.phase === 'bells' && G.pt < 4 || sound.held; if (rest) { this.pos = this.next = 0; this.q.length = 0; } else { this.rate = BPM / 30; this.pos += d * this.rate; while (this.next < this.pos + .11 * this.rate) { if (this.next >= this.pos - 1.5) this.play(this.next, Math.max(0, (this.next - this.pos) / this.rate)); this.next++; } }
    while (this.q.length && this.q[0][0] <= this.pos) { const [, g, m, v] = this.q.shift(); this.breathe(g, m, v); }
    // a slow breath in and a slower one out
    const k0 = 1 - Math.exp(-7 * dt), k1 = Math.exp(-1.7 * dt), k2 = 1 - Math.exp(-2.6 * dt); let dirty = false; for (const u of this.x.units) { const i = u.id; let v = 0; if (levels[i] >= .02) { if (this.hold[i] > 0) this.hold[i] -= dt; else this.want[i] *= k1; this.pulse[i] += (this.want[i] - this.pulse[i]) * (this.want[i] > this.pulse[i] ? k0 : k2); v = Math.round(255 * clamp(this.pulse[i])); } else this.want[i] = this.pulse[i] = 0; if (stateArr[i * 4 + 1] !== v) { stateArr[i * 4 + 1] = v; dirty = true; } } if (dirty) stateTex.needsUpdate = true;
  }
}
