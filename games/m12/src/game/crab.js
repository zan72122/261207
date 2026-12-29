// the beach's little resident: potters about, digs for you when you rest, dances in the light
import * as THREE from 'three';
import { toy, V3, CHEST, CLAM } from './world.js';
import { baseY, G } from './mats.js';
import { HUES } from './data.js';
import { sin, cos, exp, PI, TAU, rnd, hypot, lerp, clamp, max, min, abs, atan2, random } from './util.js';
export class Crab {
  constructor(g) { this.g = g; const o = this.o = new THREE.Group(), b = this.b = new THREE.Group(); b.add(toy('crabBody')); this.legs = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const l = toy('crabLeg'), h = new THREE.Group(); l.scale.x = 1.25; h.add(l); h.position.set(s * .34, -.10, .16 - i * .17); h.rotation.y = s > 0 ? -.35 + i * .35 : PI + .35 - i * .35; h.s = s; h.i = i; b.add(h); this.legs.push(h); } this.claws = [-1, 1].map(s => { const c = toy('crabClaw'), h = new THREE.Group(); h.add(c); if (s < 0) h.scale.x = -1; h.position.set(s * .36, .02, .20); b.add(h); h.s = s; return h; }); o.add(b); o.scale.setScalar(.56); g.world.scene.add(o); this.x = 2.6; this.z = -.9; this.tx = 2; this.tz = 0; this.wait = 1; this.ph = 0; this.hop = 0; this.party = 0; this.sp = 0; this.busy = false; this.dig = 0; this.ry = 0; this.foot = 0; }
  poke() { this.hop = 1; this.g.audio.tap(7); this.g.audio.v(523, { t: .09, g: .05, d: .3, kind: 1 }); this.g.fx.spark(this.x, this.o.position.y + .3, this.z, new THREE.Color(1, .6, .5), 8, 1.2, .14, .7); this.wait = 0; this.pick(); }
  ok(x, z) { return abs(x) < 4.9 && z > -1.0 && z < 3.4 && hypot(x - CHEST.x, z - CHEST.z) > 1.6 && !(x < -3 && z > 2.8) && !(x < -3.4 && z < -.8); }
  pick() { for (let i = 0; i < 12; i++) { const x = this.x + rnd(-2.4, 2.4), z = this.z + rnd(-1.1, 1.1); if (this.ok(x, z)) { this.tx = x; this.tz = z; return; } } this.tx = 0; this.tz = .5; }
  update(dt) {
    const g = this.g, w = g.world, s = w.sand, t = g.time, wave = g.wave.on; this.busy = false;
    // resting child -> the crab trundles to the nearest light and scoops a little, showing what is there
    const rest = g.play.active && g.play.idle > 13 && !g.play.shown.length && !g.play.motes.length && !g.play.zoom; if (rest) { let b = null, bd = 99; for (const q of g.buried) if (q.gi > .8) { const d = hypot(q.x - this.x, q.z - this.z); if (d < bd) { bd = d; b = q; } } if (b) { this.busy = true; const sd = this.x < b.x ? -1 : 1; this.tx = b.x + sd * .42; this.tz = b.z - .05; this.wait = 0; if (hypot(this.x - this.tx, this.z - this.tz) < .12) { this.dig += dt; const u = this.dig % .62; if (u < dt) { const a = rnd(-.25, .25); s.carve(b.x + a, b.z + rnd(-.1, .1), .33, .045, -sd, 0); g.play.spray(b.x + a, b.z, sd * .8, 0, 7); g.audio.scoop(); g.play.bump(b.x, b.z, 0); } } } }
    if (g.climax.on && g.climax.t < 6) { this.tx = -1.7; this.tz = .35; this.wait = 0; this.busy = true; } // trots over to watch the clam open
    const dx = this.tx - this.x, dz = this.tz - this.z, d = hypot(dx, dz); let v = 0; if (this.party > 0) this.party -= dt; if (this.wait > 0) this.wait -= dt; else if (d > .05) { v = min(this.busy ? 1.5 : .75, d * 3); if (this.hop > .3) v = 1.8; this.x += dx / d * v * dt; this.z += dz / d * v * dt; } else if (!this.busy) { this.wait = rnd(1.5, 5); this.pick(); }
    this.sp += (v - this.sp) * (1 - exp(-dt * 10)); this.ph += dt * (this.sp * 17); if (this.sp > .3 && (this.foot += dt * this.sp) > .16 && !g.climax.on) { this.foot = 0; for (const q of [-.16, .16]) s.dent(this.x, this.z + q, .05, .014); }
    const danc = this.party > 0 ? 1 : 0; this.hop = max(0, this.hop - dt * 1.9); const y0 = wave ? max(s.y(this.x, this.z), baseY(this.x, this.z) + .0) : s.y(this.x, this.z), fl = wave && G.uWave.value.x > this.z ? .16 + .05 * sin(t * 5) : 0; this.oy = this.oy === undefined ? y0 : lerp(this.oy, y0 + fl, 1 - exp(-dt * 12));
    const o = this.o; o.position.set(this.x, this.oy + .13 + abs(sin(this.hop * PI * 2)) * .4 * this.hop + danc * abs(sin(t * 5.06)) * .22, this.z); const look = this.busy && this.sp < .3 ? (this.tx < (g.buried[0]?.x ?? 0) ? .5 : -.5) : 0; this.ry += (look - this.ry) * (1 - exp(-dt * 6)); o.rotation.set(-.30 + .05 * sin(this.ph), this.ry + danc * .5 * sin(t * 2.53), (.06 * sin(this.ph) + danc * .16 * sin(t * 5.06)) + this.hop * .3 * sin(t * 20));
    for (const l of this.legs) { const a = this.ph + l.i * 2.1 + (l.s > 0 ? 0 : 1.6); l.rotation.z = (.10 + .30 * max(0, sin(a))) * min(1, this.sp * 2 + danc); l.position.y = -.10; }
    const dg = this.busy && d < .2 ? 1 : 0; for (const c of this.claws) { const up = danc || this.hop > .1 ? .9 + .35 * sin(t * 10 + c.s) : dg ? -.35 + .6 * sin(this.dig / .62 * TAU + c.s) : .10 * sin(t * 1.7 + c.s * 2); c.rotation.set(dg * .5, 0, up); }
    if (danc && random() < dt * 5) g.fx.spark(this.x, o.position.y + .4, this.z, HUES[random() * 8 | 0].col, 1, .8, .15, 1, 1, .2);
  }
}
