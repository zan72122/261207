// the climax: everything that shines here is something the child carried, or somewhere the child went.
// data in: log = { deliv:[{i,isle}], visited:[id], aboard:[Rider] }
import * as THREE from 'three';
import { V3 } from './kit.js';
import { G, lin } from './mats.js';
import { byId, world, dockD, KINDS, outline, isleH, PIER } from './shared.js';
import { Rider, HC } from './crew.js';
import { Dolphin, SEAT } from './pod.js';
import { NB } from './ship.js';
import { sin, cos, PI, TAU, min, max, exp, lerp, rnd, clamp, abs, ss, hypot, atan2, damp, pick, easeIO, floor } from './util.js';
const _a = new V3, _b = new V3, WARM = lin(0xffc478);
export const LDOCK = (() => { const L = byId.light, p = world(L, 0, 0, dockD(L)); return [p[0], p[2]]; })();
export class Climax {
  constructor(g) { this.g = g; this.on = false; this.pod = [...Array(16)].map(() => { const d = new Dolphin(g.world.scene); d.on = false; return d; }); this.riders = []; }
  start(log) {
    const g = this.g, s = g.ship, w = g.world; this.on = true; this.t = 0; this.log = log; this.ev = 0; this.q = []; this.beat = .46; this.free = false; this.done = false; this.vis = log.visited.slice(0, 6); this.end = 0; this.tH = 0; this.dk = 0; this.lk = 0; this.ct = 0; this.hitT = 0; this.lampK = 0; this.combo = 0;
    s.x = 0; s.z = -46; s.ry = 0; s.spd = 3.2; s.turn = 0; s.upT = 1; this.spd = 3.2; this.adv = .55; G.uScroll.value.set(0, 0); w.setTod(4); G.uSea.value = .9; s.gk = 0; s.cabin.gl(0); s.hull.gl(0); w.beamK = 0;
    for (const id in w.isl) { const q = w.isl[id]; q.halo.visible = false; q.lit = 0; q.litT = 0; q.m.gl(id === 'light' ? 0 : .12); }
    // one dolphin per delivery (max 14 on stage), each carries the friend who was dropped off
    const D = log.deliv.slice(-14); this.D = D; this.pod.forEach((d, i) => { d.on = i < D.length || i < 4; const side = i % 2 ? 1 : -1, row = floor(i / 2); d.st.set(side * (2.9 + (row % 3) * 1.25 + (row > 2 ? .5 : 0)), 0, -3.4 + row * 1.35 + (i % 4 === 3 ? .5 : 0)); d.p.set(s.x + d.st.x * 1.6, -2.2, s.z + d.st.z + 9); d.dep = d.depT = -1.15; d.r = null; if (D[i]) d.c.copy(HC[KINDS[D[i].i].h]); });
    this.riders.forEach(r => { r.on = false; r.g.visible = false; }); this.used = D.map((q, i) => { let r = g.riderFor(q.i); r.on = false; r.lively = 0; return r; });
    s.nb = 0; s.onT.fill(0); s.on.fill(0); s.bsz.fill(0); D.forEach(q => s.addBulb(KINDS[q.i].h)); 
    g.cam.cut('cHush'); g.audio.hush();
  }
  at(t) { return this.t - this.dt < t && this.t >= t; }
  lead(i) { const d = this.pod[i], s = this.g.ship, r = this.used[i]; if (!d) return; const c = d.c; s.onT[i] = 1; s.halo[i].fl = 1.6; const p = s.bp[i], w = s.local(p, _a); this.g.fx.spark(w.x, w.y, w.z, c, 14, 1.4, .20, .9, .3); this.g.audio.lead(KINDS[this.D[i].i], i); d.depT = -.24; d.dep = -.5; d.p.set(s.x + d.st.x * .95, -.9, s.z + d.st.z + 1.0); if (r) { r.on = true; r.place(d.g, SEAT, PI / 2, .74); r.faceCam = 1.0; d.r = r; r.lively = 0; } d.jump(2.2, 1.25); s.vr += (i % 2 ? -1 : 1) * .10; for (const a of this.log.aboard) if (rnd() < .5) a.cheer(.7); }
  update(dt) {
    if (!this.on) return; const g = this.g, s = g.ship, w = g.world, A = g.audio, C = g.cam; this.dt = dt; this.t += dt; const t = this.t, n = this.D.length, T1 = 4.2, T2 = 9.4, T3 = T2 + n * this.beat * (n > 9 ? .85 : 1), T4 = T3 + 1.5, T5 = T4 + this.vis.length * 1.15 + 1.6, bt = this.beat * (n > 9 ? .85 : 1);
    // travel: the sea scrolls faster than the ship really advances, so the run can last as long as the child likes
    if (!this.end) { if (t < .1) s.still = false; s.spd = damp(s.spd, t < T1 ? 2.4 : t < T5 ? 4.6 : 6.2, 1, dt); G.uScroll.value.y -= (s.spd - this.adv) * dt; s.z -= this.adv * dt; if (s.z < -80) this.adv = damp(this.adv, 0, 2, dt); s.x = 1.2 * sin(t * .16); s.turn = .25 * cos(t * .16); }
    // --- 1 the lighthouse wakes and its beam finds the ship
    if (this.at(2.6)) C.to('cFar', 3.2); if (this.at(T1)) { A.lampOn(); w.isl.light.m.gl(1); } if (t > T1) w.beamK = damp(w.beamK, 1, 2.2, dt);
    { // sweep: arrive exactly on the ship at T2-.6, stay with it, then turn slowly
      const aim = atan2(s.x - w.lp.x, s.z - w.lp.z), u = clamp((t - T1) / (T2 - .7 - T1)); if (t < T2 + 2.5) w.beamA = aim - (1 - u * u * (3 - 2 * u)) * 2.6; else w.beamA = aim + .40 * sin((t - T2 - 2.5) * .42); }
    if (this.at(T2 - .7)) { this.lampK = 1; A.touch(); g.flash(.22); C.to('cSide', 2.4); s.ring(1); s.cabin.gl(1); s.hull.gl(1); for (const a of this.log.aboard) a.cheer(1); }
    this.lk = damp(this.lk || 0, this.lampK, 2.5, dt); s.gk = damp(s.gk, this.dk || 0, 3, dt); w.lamp('ship', s.x, 2.2, s.z, 13, 0xffd9a0, this.lk * 1.25);
    // --- 2 one bulb, one voice, one dolphin with its friend, in the order they were delivered
    for (let i = 0; i < n; i++) if (this.at(T2 + i * bt)) this.lead(i);
    // --- 3 look back: the islands answer in the order they were visited
    if (this.at(T3 + .2)) { C.to('cBack', 2.4); }
    this.vis.forEach((id, i) => { if (this.at(T4 + 1.0 + i * 1.15)) { const q = w.isl[id]; q.litT = 1; q.halo.visible = true; q.m.gl(1); A.answer(i); s.deco[id]?.forEach(d => { if (d && d.k) d.v = (d.v || 0) + 3; }); this.dk = (i + 1) / this.vis.length; const c = lin(q.I.c), y = 7; for (let k = 0; k < 2; k++) g.fx.bloom(q.I.x + (k ? 3 : -2), 13 + k * 3.5, q.I.z, c, lin(0xffffff), 8); } });
    let li = 0; for (const id of this.vis) { const q = w.isl[id]; q.lit = damp(q.lit, q.litT, 2, dt); q.halo.u.uK.value = q.lit * (.72 + .10 * sin(t * 1.7 + li)); w.lamp('i' + li, q.I.x, 5, q.I.z, 15, q.I.c, q.lit * 1.3 * (li < 5 ? 1 : 0)); li++; }
    // --- 4 the run
    if (this.at(T5)) { C.to('cRun', 2.6); this.free = true; this.runT = 0; A.song(true); for (const a of this.log.aboard) a.cheer(1.1); this.nb2 = 0; }
    if (this.free && !this.end) { this.runT += dt; const B = A.beatNow ? A.beatNow() : floor(this.runT / .69); if (B !== this.lb) { this.lb = B; const m = max(1, this.pod.filter(d => d.on).length), i = (B * 5) % m; this.pod[i].jump(rnd(1.3, 2.1), rnd(1.0, 1.2), null, 0); if (B % 4 === 0) for (let k = 0; k < m; k++) if (k % 2 === (B / 4) % 2) this.q.push([this.runT + .09 * floor(k / 2), k]); if (B % 2 === 0) { const a = this.log.aboard; if (a.length) a[(B / 2) % a.length].cheer(.8); } if (B % 8 === 3) this.fire(); }
      this.q = this.q.filter(([q, k]) => { if (this.runT < q) return true; this.pod[k].jump(1.9, 1.15); }); const cam = [['cRun', 0], ['cSide2', 9], ['cHigh', 18], ['cRun', 27]]; for (const [nm, a] of cam) if (a && this.runT - dt < a && this.runT >= a) C.to(nm, 4.5);
      if (this.runT > 34 && (g.play.idle > 2.5 || this.runT > 62)) this.arrive(); }
    for (const d of this.pod) if (d.on) { if (d.depT < -1 && t > 1.5) d.depT = -1.15; d.update(dt, g.time, s, g.fx, g.water, .38); }
    if (this.end) this.arriving(dt); if (this.on) { w.focus.set(s.x, 0, s.z - (this.end ? 4 : 0)); w.shR = 16; }
  }
  fire(x, y, z, c) { const s = this.g.ship, D = this.D, k = D.length ? pick(D).i : 0; c = c || HC[KINDS[k].h]; const p = _b.set(x ?? s.x + rnd(-24, 24), y ?? rnd(12, 19), z ?? s.z - rnd(26, 44)); this.g.fx.bloom(p.x, p.y, p.z, c, HC[floor(rnd(8))], rnd(8, 12)); this.g.audio.pon(KINDS[k].h); this.g.water.paint(p.x * .3 + s.x * .7, s.z - 10, 3, c.r * .5, c.g * .5, c.b * .5); }
  // --- the child's hand
  tap(p) { if (!this.free || this.end) return; let b = null, bd = 1e9; for (const d of this.pod) if (d.on && !d.leap) { const q = hypot(d.p.x - p.x, d.p.z - p.z); if (q < bd) { bd = q; b = d; } } this.g.water.paint(p.x, p.z, 1.1, .9, .8, .5, .2, .35); this.g.water.ripple(p.x, p.z, .6, -.22); if (b) { b.jump(2.0, 1.1, p.clone()); this.g.audio.paint(rnd()); } }
  drag(p, v) { this.hue = (this.hue || 0) + .02; const c = HC[floor(this.hue) % 8], c2 = HC[(floor(this.hue) + 1) % 8], f = this.hue % 1; this.g.water.paint(p.x, p.z, .55, lerp(c.r, c2.r, f) * 1.5 + .1, lerp(c.g, c2.g, f) * 1.5 + .1, lerp(c.b, c2.b, f) * 1.5 + .1, .15); this.g.water.ripple(p.x, p.z, .35, -.06); if (rnd() < .5) this.g.fx.spark(p.x, .1, p.z, c, 1, .8, .16, .9, 1); }
  // --- 5 arrival at the lighthouse
  arrive() { if (this.end) return; const g = this.g, s = g.ship; this.end = 1; this.et = 0; this.free = false; this.z0 = s.z; this.x0 = s.x; this.v0 = s.spd; this.s0 = G.uScroll.value.y; g.cam.to('cPier', 6.5); g.audio.arrive(); const p = g.play, [x, z] = LDOCK, D = hypot(x - s.x, z - s.z); p.path = { t: 0, a: [s.x, s.z], b: [x, z], va: [0, -D * 1.1], vb: [D * 1.0, 0], ry0: s.ry, ry1: -PI / 2, L: D, d: 6.4, v0: s.spd }; this.dk1 = false; this.pod.forEach((d, i) => { const row = floor(i / 7), k = i % 7; d.st.set(3.5 + row * 1.75, 0, -5.4 + k * 1.75 + row * .8); }); this.hops = []; }
  arriving(dt) {
    const g = this.g, s = g.ship, w = g.world, L = byId.light; this.et += dt; const t = this.et, on = q => t - dt < q && t >= q; G.uScroll.value.y -= max(0, 1 - t / 2.5) * 3.5 * dt; w.beamA = damp(w.beamA, .55 * sin(g.time * .3), 1, dt);
    if (!this.dk1) { if (g.play.docking(dt)) { this.dk1 = t; s.still = true; s.upT = 0; g.audio.song(false); g.audio.mode = 'hush'; g.audio.bellRing(1); // everyone comes ashore: first the crew, then the friends from the dolphins' backs
        const ab = this.log.aboard, n = ab.length; let k = 0; ab.forEach((r, i) => { const x = n < 2 ? 0 : lerp(-3.7, 3.7, i / (n - 1)) * min(1, n / 7), z = outline(L, 0) + PIER.len - .72; this.hops.push([t + .5 + i * .24, r, new V3(...world(L, x, PIER.y, z)), 1, 1]); }); this.used.forEach((r, i) => { const m = this.D.length, row = i % 2, x = lerp(-4.7, 4.7, m < 2 ? .5 : i / (m - 1)), z = outline(L, atan2(x, 6.5)) * cos(atan2(x, 6.5)) - 1.15 - row * 1.15; this.hops.push([t + .9 + n * .24 + i * .26, r, new V3(...world(L, x, isleH(L, x, z), z)), .92, 0]); }); this.tH = t + 1.2 + n * .24 + this.D.length * .26 + .9; } }
    for (const h of this.hops) if (!h.done && t >= h[0]) { h.done = 1; const r = h[1], cr = h[4]; r.look = null; r.faceCam = 1; r.lively = 1; if (cr) { const i = g.play.aboard.indexOf(r); if (i >= 0) g.play.aboard[i] = null; g.play.recount(); s.vy += .4; } else this.pod.forEach(d => { if (d.r === r) d.r = null; }); g.audio.hop(); r.hop(null, h[2], 0, { d: .95, h: cr ? 2 : 3.6, s: h[3], flip: rnd() < .3 ? 1 : 0, cb: q => { g.audio.step1(q.K); if (rnd() < .5) g.audio.voice(q.K, .6); g.fx.spark(q.pos.x, q.pos.y + .4, q.pos.z, q.c, 10, 1.4, .18, .8, .8); q.cheer(.8); } }); }
    if (!this.tH) return; const u = t - this.tH, at = q => u - dt < q && u >= q, all = this.hops.map(h => h[1]);
    if (at(0)) { g.cam.to('cDawn', 5); g.audio.dawn(); g.play.finish(); } if (u > 0) { w.setTod(damp(w.tod, 5, .55, dt)); w.beamK = damp(w.beamK, u > 3 ? 0 : 1, .8, dt); this.lampK = u > 3 ? 0 : 1; for (const id of this.vis) w.isl[id].litT = u > 2.5 ? 0 : 1; }
    if (at(3.2)) { g.audio.finale(); all.forEach((r, i) => g.play.later(i * .04, () => r.cheer(1.2))); this.pod.forEach((d, i) => d.on && g.play.later(.2 + i * .12, () => d.jump(2.1, 1.2))); for (let i = 0; i < 5; i++) g.play.later(.3 + i * .5, () => this.fire(rnd(-16, 16), rnd(11, 16), L.z - rnd(4, 14))); }
    if (u > 4.5 && u < 9 && (this.ct = (this.ct || 0) - dt) < 0) { this.ct = .22; pick(all)?.cheer(rnd(.7, 1.1)); }
    if (at(7.2)) { s.ring(1); g.audio.bellRing(.8); s.upT = 1; g.audio.sailUp(); } if (u > 8.4) { s.still = false; s.spd = damp(s.spd, 4.5, .7, dt); s.x += s.spd * dt; } if (at(9.2)) { g.cam.to('cUp', 3.4); all.forEach((r, i) => g.play.later(i * .06, () => r.cheer(1))); } if (u > 11.3) g.fade = min(1, (u - 11.3) / 1.1); if (u > 12.6) { this.stop(); g.play.again(); }
  }
  stop() { const g = this.g, w = g.world; this.on = false; for (const d of this.pod) { d.on = false; d.g.visible = false; d.r = null; } for (const id in w.isl) { const q = w.isl[id]; q.halo.visible = false; q.lit = q.litT = 0; } w.beamK = 0; this.lk = this.lampK = 0; }
}
