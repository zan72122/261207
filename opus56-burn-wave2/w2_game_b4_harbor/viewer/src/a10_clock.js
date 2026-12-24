// a10_clock.js — idea 10: touch a clock and the sky goes round. The hands stop, one tick, silence; then they race, the stars draw circles, the moon crosses the mountains, the sun comes up behind them, day, sunset — a whole day over the town in five seconds — a deep gong, and it is exactly the hour it was. When the last group has been lit it happens by itself, and the hands stop at twelve: that is where the great stillness begins
import * as THREE from 'three';
import { U, SUN } from './glsl.js';
import { oklch } from './color.js';
import { V3, clamp, smooth, mix, damp, note } from './kit.js';
const HOLD = .6, DAY = 5, SUN0 = SUN.clone(), AZ0 = Math.atan2(SUN.x, -SUN.z), EL0 = Math.asin(SUN.y), v = (a, b, c) => new V3(a, b, c);
// s (0…1, how much of the day is gone) → light of the sky, how much day, how strong the sun, its height, its colour, how many stars
const KEY = [[.09, v(.50, .30, .50), .10, 0, -.10, [.70, .14, 30], .2], [.20, v(.15, .19, .46), 0, 0, -.5, [.7, .1, 40], 1], [.42, v(.15, .19, .46), 0, 0, -.3, [.8, .1, 40], 1], [.50, v(.98, .62, .66), .4, .8, .10, [.80, .13, 32], .25], [.56, v(1.12, .92, .86), .8, 1.5, .34, [.86, .10, 62], 0], [.68, v(1.16, 1.24, 1.42), 1, 1.75, .95, [.93, .045, 88], 0], [.80, v(1.16, 1.12, 1.16), 1, 1.5, .62, [.90, .07, 76], 0], [.91, v(1.22, .66, .46), .75, 1.3, .20, [.78, .15, 44], 0]].map(k => (k[5] = oklch(...k[5]).multiplyScalar(2.6), k));
export class Clock {
  static idea = 10;
  constructor(x) {
    this.x = x; this.group = new THREE.Group(); this.t = -1; this.n = 0; this.auto = -1; this.spin = 0; this.base = U.uSunC.value.clone(); const E = x.sem.entries; this.faces = E.filter(e => e.type === 'clock').map(e => ({ e, r: e.bounds[0] / 2, p: v(e.position[0], e.position[1] + e.bounds[0] / 2, e.position[2]), n: v(...e.normal).normalize(), u: x.units.find(u => u.e.id === e.parent) }));
  }
  warm() { }
  get waits() { const { G } = this.x; return G.phase === 'play' && G.next < 0 && this.auto !== G.loops; }
  get busy() { return this.t >= 0 || this.waits; }
  hit(x, y, tS) { const { scr, cam } = this.x; let b = null, bd = 1; for (const f of this.faces) { const d = f.p.distanceTo(cam.position); if (tS < d - 2.2 || D.subVectors(cam.position, f.p).dot(f.n) < 0) continue; const s = scr(f.p); if (s.z <= 0) continue; const r = Math.max(28, f.r * 1.15 * innerHeight / (2 * Math.tan(cam.fov * Math.PI / 360)) / s.z), k = Math.hypot(s.x - x, s.y - y) / r; if (k < bd) { bd = k; b = f; } } return b; }
  touch(f) {
    const { G, sound, sparks, view, lightGroup } = this.x; sparks.burst([f.p.x + f.n.x * .4, f.p.y, f.p.z + f.n.z * .4], 14, 1.2, .5, .02 + f.p.distanceTo(this.x.cam.position) * .0014, 75, 1.6); this.tick(1);
    if (G.phase === 'play' && f.u && !G.lit.has(f.u.g)) { G.litAt = f.p.clone(); lightGroup(f.u.g, f.u.c); }
    if (this.t >= 0 || view.cine || G.phase === 'hush' || G.phase === 'bells' || this.waits) return; this.start(false);
  }
  tick(k = 1) { const { sound } = this.x; sound.tone(this.odd ? 1900 : 1500, .05, .07 * k, [[1, 1, 1], [2.7, .5, .6]]); this.odd = !this.odd; }
  get holding() { return this.t >= 0 && this.t < HOLD; } // the breath before it turns: the sound of the world stops too
  start(auto) { const { G, sound, view } = this.x; this.t = auto ? .25 : 0; this.mine = auto; this.n++; this.s = 0; this.sp = 0; this.k = 0; this.from = this.hand ?? 630; if (auto) this.auto = G.loops; sound.still(true); view.stay = G.time + 7; }
  curve(x) { const a = .16; x = clamp(x); const f = x < a ? x * x / (2 * a) : x > 1 - a ? 1 - a - (1 - x) ** 2 / (2 * a) : x - a / 2; return f / (1 - a); } // a quick start, a steady run, a soft stop
  step(dt) {
    const { G, sound, view, hero, units, delays, acts, magic, cam, twirl, sparks } = this.x; const M = this.x.clocks(); if (this.waits && this.t < 0 && G.phase === 'play') { this.wt = (this.wt || 0) + dt; let all = true; for (const u of units) if (delays[u.id] > 0) { all = false; break; } if (all && magic.calm && (this.wt > 9 || !acts().some(a => a !== this && a.busy))) { this.wt = 0; this.start(true); } }
    if (this.t < 0) { if (this.b) { this.b = 0; G.fast = 1; } this.hand = M.t; return; }
    const t = (this.t += dt), x = (t - HOLD) / DAY, s = this.s = this.curve(x), sp = clamp((s - this.sp) / Math.max(1e-4, dt) * DAY / 1.2, 0, 1); this.sp = s;
    if (t < HOLD) { M.set(this.from); G.fast = 1 - .92 * smooth(0, .3, t); view.tlift = Math.max(view.tlift || 0, .3 * smooth(.2, .6, t)); this.b = 1e-3; return; }
    if (sound.held) { sound.still(false); sound.rush([180, 700, 2400, 900], 4.8, .13, 0, .6); sound.glide('sine', [110, 330, 440, 165], 0, 4.8, .05); }
    this.b = 1; const to = this.mine ? 720 + 720 * Math.ceil((this.from - 720) / 720 + 5) : this.from + 720 * 6; M.set(mix(this.from, to, s)); G.fast = 1 + 2.6 * sp; this.spin = s * Math.PI * 2; hero.gust = Math.max(hero.gust || 0, 1.7 * sp);
    const k = Math.floor(s * 26); if (k > this.k) { this.k = k; this.tick(.55); if (k % 3 === 0) sound.tone(note([0, 2, 4, 5, 7, 9, 7, 5, 2][k / 3] ?? 0), 1.2, .035, [[1, 1, 1], [2, .4, .5]]); }
    view.tlift = Math.max(view.tlift || 0, .95 * smooth(HOLD - .3, HOLD + .9, t) * (1 - smooth(HOLD + DAY - .5, HOLD + DAY + .5, t))); view.stay = Math.max(view.stay || 0, G.time + 1.5); if (this.mine && view.idle > .5) view.tyaw += clamp(Math.atan2(Math.sin(.1 - view.tyaw), Math.cos(.1 - view.tyaw)), -1, 1) * (1 - Math.exp(-1.6 * dt));
    if (x >= 1) { this.t = -1; G.fast = 1; M.set(this.mine ? 720 : this.from); this.hand = M.t; if (!this.mine) { sound.boom(98, .30, 1.8); sound.bell(196, .26); sound.bell(98, .16); view.kick = .6; if (!hero.path.length) twirl(1, 0); sparks.burst([hero.p.x, hero.p.y + 1.35, hero.p.z], 12, .5, .8, .02, 80, 2); } else this.tick(1.3); }
  }
  mood(post) { // called when the light of the hour has been set: the racing day lies over it
    const T = U.uTl.value; if (!this.b || this.t < 0) { if (T.y || T.x) { T.set(0, 0, 0, 0); U.uTs.value = 0; U.uSun.value.copy(SUN0); U.uSunC.value.copy(this.base); } return; }
    const s = this.s, now = [0, S0.copy(U.uSkyT.value), U.uDay.value, U.uSunK.value, EL0, this.base, 0], K = [now, ...KEY, [1, ...now.slice(1)]]; let i = 0; while (i < K.length - 2 && K[i + 1][0] < s) i++; const a = K[i], b = K[i + 1], f = smooth(a[0], b[0], s), day0 = U.uDay.value; S1.copy(a[1]).lerp(b[1], f); U.uSkyT.value.copy(S1); U.uDay.value = mix(a[2], b[2], f); U.uSunK.value = mix(a[3], b[3], f); C1.copy(a[5]).lerp(b[5], f); U.uSunC.value.copy(C1);
    const el = mix(a[4], b[4], f), az = AZ0 + s * Math.PI * 2; U.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); T.set(this.spin, mix(a[6], b[6], f), .30 + .5 * smooth(.05, .3, s), s); U.uTs.value = smooth(0, .08, s) * (1 - smooth(.92, 1, s)) * smooth(-.02, .12, el); post.ex.value *= mix(1, .72, clamp(U.uDay.value - day0));
  }
}
const S0 = new V3(), S1 = new V3(), C1 = new V3(), D = new V3();
