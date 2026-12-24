// a07_carpet.js — idea 7: the whole town is a carpet that somebody shakes. Where a star is touched the ground sinks in, a great soft wave runs out from there, houses, people, ships and hills ride over it one after another, and every house lights up as the crest passes under it. The first waves are small ripples; the last one runs from the quay to the foot of the mountains
import * as THREE from 'three';
import { U, seaMat } from './glsl.js';
import { V3, clamp, smooth, mix } from './kit.js';
export const DIP = .32; // seconds the ground sinks before it lets go
export class Carpet {
  static idea = 7;
  constructor(x) { this.x = x; this.w = [null, null]; this.i = 0; this.group = new THREE.Group(); this.dip = null; this.n = 0; this.max = 0;
    // the sea is one flat disc; a ring of water with many points travels with each crest
    const NA = 168, NR = 22, P = [], I = []; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { P.push(-3 + 6 * i / NR, 0, j / NA * Math.PI * 2); if (i < NR && j < NA) { const a = i * (NA + 1) + j, b = a + NA + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); this.sea = [2, 3].map(k => { const m = new THREE.Mesh(g, seaMat(k)); m.frustumCulled = false; m.visible = false; m.renderOrder = 2; this.group.add(m); return m; }); }
  warm(on) { for (const m of this.sea) m.visible = on; }
  get busy() { return this.w.some(w => w && w.big && w.t < 5); }
  lit(g, from, r, at) { // the same place and the same speed as the lights of this group
    const { G, sound, view, hero } = this.x, tour = G.tour, p = clamp(G.lit.size / Math.max(1, tour.length)), big = G.lit.size >= tour.length, w = this.w[this.i] = { o: from.clone(), v: Math.max(r, 4) / 1.5, r: Math.max(r, 4), t: -DIP, R: 0, p, big, reach: Math.max(36 + 470 * p ** 1.5, Math.min(r, 500) * 1.3), a: .62 + 1.08 * p, far: Math.hypot(from.x - hero.p.x, from.z - hero.p.z) }; this.i = 1 - this.i; const q = at || from; this.dip = { x: q.x, z: q.z, t: 0, d: Math.min(1.1, .22 + .012 * r) * (.8 + .7 * p), w: Math.max(1.6, r * .22) ** 2 }; this.n++; view.bump = Math.max(view.bump || 0, .35 + .6 * p);
    sound.glide('sine', [210, 120, 84], 0, DIP, .10); sound.glide('sine', [84, 150 + 60 * p, 60], DIP, .8 + 1.6 * p, .13 + .08 * p); sound.rush([140, 420 + 300 * p, 200], .8 + 2 * p, .045 + .035 * p, .35, .6); }
  at(x, z) { // how far the carpet lifts something that is not drawn with the town (the princess)
    let h = 0; for (const [i, q] of U.uRp.value.entries()) if (q.w > 0) { const W = U.uRw.value.getComponent(i), k = (Math.hypot(x - q.x, z - q.y) - q.z) / W; if (Math.abs(k) < 3) h += Math.min(q.w, .7) * Math.exp(-k * k * .8) * Math.cos(k * 1.7); } const d = U.uRd.value; if (d.z) h -= d.z * Math.exp(-((x - d.x) ** 2 + (z - d.y) ** 2) / d.w); const e = U.uHero.value; return h * mix(.16, 1, smooth(2, 15, Math.hypot(x - e.x, z - e.z))); }
  step(dt0) {
    const { G, sparks, cam, units, sound } = this.x, dt = dt0 * Math.min(1, G.ts) * G.slow;
    this.w.forEach((w, i) => { const q = U.uRp.value[i], m = this.sea[i]; if (!w) { q.w = 0; m.visible = false; return; } w.t += dt; if (w.t < 0) { q.set(w.o.x, w.o.z, 0, 0); return; } { const e = w.t - 1.5, T = 1.1 + 2.2 * w.p; w.R = e < 0 ? w.v * w.t : Math.min(w.reach + 1, w.r + w.v * e + Math.max(0, w.reach - w.r) * Math.min(1.2, e / T) ** 1.7); } /* inside the group at the pace of its lights, then faster and faster */ const out = smooth(w.reach * .72, w.reach, w.R), A = Math.min(14, w.a * (.75 + .030 * w.R) * (1 + w.far / 130)) * smooth(0, .22, w.t) * (1 - out); this.max = Math.max(this.max, A); q.set(w.o.x, w.o.z, w.R, A); U.uRw.value.setComponent(i, 6.5 + .10 * w.R + .07 * w.far); m.visible = A > .02;
      if (out > .45 && !w.end) { w.end = 1; const c = cam.position, d = new V3(); cam.getWorldDirection(d); const a0 = Math.atan2(d.x, d.z); for (let k = 0; k < 16; k++) { const a = a0 + (k / 15 - .5) * 1.3, X = c.x + Math.sin(a) * w.R * .95, Z = c.z + Math.cos(a) * w.R * .95; let near = null, nd = 1e9; for (const u of units) { const e = (u.c.x - X) ** 2 + (u.c.z - Z) ** 2; if (e < nd) { nd = e; near = u; } } const y = Math.sqrt(nd) < w.R * .3 ? near.c.y + 1 : Math.max(0, near.c.y), z = Math.hypot(X - c.x, Z - c.z); sparks.burst([X, y, Z], 5, z * .03, z * .035, z * .0030, [82, 330, 215][k % 3], 2.2); } if (w.p > .3) { sound.chime(7); sound.chime(9); } }
      if (w.R >= w.reach) { this.w[i] = null; q.w = 0; m.visible = false; } });
    const D = this.dip, u = U.uRd.value; if (D) { D.t += dt; const t = D.t; const h = t < DIP ? smooth(0, .8, t / DIP) : Math.exp(-5.5 * (t - DIP)) * Math.cos(15 * (t - DIP)); u.set(D.x, D.z, D.d * h, D.w); if (t > DIP + 1.1) { this.dip = null; u.z = 0; } }
  }
}
