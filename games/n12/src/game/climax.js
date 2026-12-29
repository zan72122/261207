// the climax: everything that shines here is something the child carried, or somewhere the child went.
// data in: log = { deliv:[{i,isle}], visited:[id], aboard:[Rider] }
import * as THREE from 'three';
import { V3 } from './kit.js';
import { G, lin, NR } from './mats.js';
import { byId, world, dockD, KINDS, outline, isleH, PIER } from './shared.js';
import { Rider, HC } from './crew.js';
import { Dolphin, SEAT } from './pod.js';
import { NB } from './ship.js';
import { sin, cos, PI, TAU, min, max, exp, lerp, rnd, clamp, abs, ss, hypot, atan2, damp, pick, easeIO, floor } from './util.js';
const _a = new V3, WARM = lin(0xffc478);
export const LDOCK = (() => { const L = byId.light, p = world(L, 0, 0, dockD(L)); return [p[0], p[2]]; })();
export class Climax {
  constructor(g) { this.g = g; this.on = false; this.pod = [...Array(16)].map(() => { const d = new Dolphin(g.world.scene); d.on = false; return d; }); this.riders = []; }
  start(log) {
    this.g.sea.hideAll(); const g = this.g, s = g.ship, w = g.world; this.on = true; this.t = 0; this.log = log; this.ev = 0; this.q = []; this.beat = .46; this.free = false; this.done = false; this.vis = log.visited.slice(0, 6); this.end = 0; this.tH = 0; this.dk = 0; this.lk = 0; this.ct = 0; this.lampK = 0; this.rg = []; this.cR = 3; this.cRT = 3.5; this.cK = this.cKT = 0; this.wide = 0; this.rT = 1.25; this.still = 0;
    s.x = 0; s.z = -46; s.ry = 0; s.spd = 3.2; s.turn = 0; s.upT = 1; this.spd = 3.2; this.adv = .55; G.uScroll.value.set(0, 0); w.setTod(4); G.uSea.value = 2.1; g.rough = 1.35; this.touched = 0; s.gk = 0; s.cabin.gl(0); s.hull.gl(0); w.beamK = 0;
    for (const id in w.isl) { const q = w.isl[id]; q.halo.visible = false; q.lit = 0; q.litT = 0; q.m.gl(id === 'light' ? 0 : .12); }
    // one dolphin per delivery (max 14 on stage), each carries the friend who was dropped off
    const D = log.deliv.slice(-14); this.D = D; this.pod.forEach((d, i) => { d.on = i < D.length || i < 4; const side = i % 2 ? 1 : -1, row = floor(i / 2); d.st.set(side * (2.9 + (row % 3) * 1.25 + (row > 2 ? .5 : 0)), 0, -3.4 + row * 1.35 + (i % 4 === 3 ? .5 : 0)); d.p.set(s.x + d.st.x * 1.6, -2.2, s.z + d.st.z + 9); d.dep = d.depT = -1.15; d.r = null; if (D[i]) d.c.copy(HC[KINDS[D[i].i].h]); });
    this.riders.forEach(r => { r.on = false; r.g.visible = false; }); this.used = D.map((q, i) => { let r = g.riderFor(q.i); r.on = false; r.lively = 0; return r; });
    s.nb = 0; s.onT.fill(0); s.on.fill(0); s.bsz.fill(0); D.forEach(q => s.addBulb(KINDS[q.i].h)); 
    g.cam.cut('cHush'); g.audio.hush();
  }
  at(t) { return this.t - this.dt < t && this.t >= t; }
  lead(i) { const d = this.pod[i], s = this.g.ship, r = this.used[i], n = this.D.length, f = (i + 1) / n; if (!d) return; const c = d.c; s.onT[i] = 1; s.halo[i].fl = 1.4; const p = s.bp[i], w = s.local(p, _a); this.g.fx.spark(w.x, w.y, w.z, c, 9, 1.0, .18, 1.0, .3); this.g.audio.friend(KINDS[this.D[i].i], i, n); d.depT = -.24; d.dep = -.5; d.p.set(s.x + d.st.x * .95, -.9, s.z + d.st.z + 1.0); if (r) { r.on = true; r.place(d.g, SEAT, PI / 2, .74); r.faceCam = 1.0; d.r = r; r.lively = 0; } d.jump(lerp(1.7, .95, f), lerp(1.2, 1.6, f)); this.later(lerp(1.0, 1.4, f), () => this.ringAt(d.p.x, d.p.z, .9, c, true));
    this.cKT = lerp(.12, .86, f * f * (3 - 2 * f)); this.cRT = lerp(4.5, 15, f); this.rT = lerp(1.15, .22, f); s.vr += (i % 2 ? -1 : 1) * .10 * (1 - f); for (const a of this.log.aboard) if (rnd() < .4 * (1 - f) + .1) a.cheer(.6); }
  update(dt) {
    if (!this.on) return; const g = this.g, s = g.ship, w = g.world, A = g.audio, C = g.cam; this.dt = dt; this.t += dt; const t = this.t, n = this.D.length, v = this.vis.length, bt = clamp(12 / max(1, n), .78, 1.6), T1 = 4.2, T2 = 9.4, Ti = T2 + 1.6, Tf = Ti + 1.1 + v * 1.0 + .8, Tn = Tf + n * bt + .5, T5 = Tn + 5.8;
    // travel: the sea scrolls faster than the ship really advances, so the calm can last as long as the child likes
    if (!this.end) { if (t < .1) s.still = false; s.spd = damp(s.spd, t < T1 ? 2.4 : t < Tf ? 4.0 : t < Tn ? 3.0 : 1.5, .7, dt); G.uScroll.value.y -= (s.spd - this.adv) * dt; s.z -= this.adv * dt; if (s.z < -63) this.adv = damp(this.adv, 0, 2, dt); s.x = 1.2 * sin(t * .16); s.turn = .25 * cos(t * .16) * (1 - .8 * this.cK); }
    // --- 1 a restless night sea; the lighthouse wakes and its beam finds the ship
    if (this.at(2.6)) C.to('cFar', 3.2); if (this.at(T1)) { A.lampOn(); w.isl.light.m.gl(1); } if (t > T1) w.beamK = damp(w.beamK, t > Tn ? .55 : 1, t > Tn ? .6 : 2.2, dt);
    { const aim = atan2(s.x - w.lp.x, s.z - w.lp.z), u = clamp((t - T1) / (T2 - .7 - T1)); if (t < T2 + 2.5) w.beamA = aim - (1 - u * u * (3 - 2 * u)) * 2.6; else w.beamA = aim + .40 * sin((t - T2 - 2.5) * .30); }
    if (this.at(T2 - .7)) { this.lampK = 1; A.touch(); g.flash(.14); C.to('cSide', 2.4); s.ring(.6); s.cabin.gl(1); s.hull.gl(1); for (const a of this.log.aboard) a.cheer(1); }
    this.lk = damp(this.lk || 0, this.lampK, 2.5, dt); s.gk = damp(s.gk, this.dk || 0, 3, dt); w.lamp('ship', s.x, 2.2, s.z, 13, 0xffd9a0, this.lk * 1.25);
    // --- 2 look back: the islands answer in the order they were visited
    if (this.at(Ti)) C.to('cBack', 2.6);
    this.vis.forEach((id, i) => { if (this.at(Ti + 1.1 + i * 1.0)) { const q = w.isl[id]; q.litT = 1; q.halo.visible = true; q.m.gl(1); A.answer(i); s.deco[id]?.forEach(d => { if (d && d.k) d.v = (d.v || 0) + 3; }); this.dk = (i + 1) / v; } });
    let li = 0; for (const id of this.vis) { const q = w.isl[id]; q.lit = damp(q.lit, q.litT, 2, dt); q.halo.u.uK.value = q.lit * (.72 + .10 * sin(t * 1.7 + li)); w.lamp('i' + li, q.I.x, 5, q.I.z, 15, q.I.c, q.lit * 1.3 * (li < 5 ? 1 : 0)); li++; }
    // --- 3 friends come back one by one, in the order they were delivered. each one takes a piece of the restlessness away
    if (this.at(Tf - 1.1)) n > 4 ? C.to('cSide', 3.0) : C.to('cNagi', 5); if (n > 4 && this.at(Tn - 6.2)) C.to('cNagi', 5.8); for (let i = 0; i < n; i++) if (this.at(Tf + i * bt)) this.lead(i);
    // --- 4 the last wave leaves: the sea lies still and the sky is in it. nothing else happens
    if (this.at(Tn)) { this.cKT = 1; this.wide = 1; this.rT = 0; A.still(); this.ringAt(s.x, s.z, 1, WARM, true); this.still = 1; }
    if (this.wide && this.cR < 120) this.cR += (5 + this.cR * .55) * dt; else if (!this.wide) this.cR = damp(this.cR, this.cRT, 1.6, dt); this.cK = damp(this.cK, this.cKT, this.end > 1 ? .5 : 1.7, dt); s.rock = damp(s.rock, this.end ? 0 : (1 - this.cK) ** 1.5, 1.5, dt); if (t < Tf && rnd() < dt * 1.6) pick(this.log.aboard)?.cheer(rnd(.4, .7)); G.uCalm.value.set(s.x, s.z, this.cR, this.cK); g.rough = damp(g.rough ?? 1, this.rT, 1.4, dt);
    // --- 5 the child's hand on the still sea
    if (this.at(T5)) { this.free = true; this.runT = 0; A.nagi(); this.auto = 4.5; }
    if (this.free && !this.end) { this.runT += dt; if (g.play.idle > 3) { if ((this.auto -= dt) < 0) { this.auto = rnd(4.5, 6); const c = this.pod.filter(d => d.on && !d.leap), d = c[floor(rnd(c.length))]; if (d) { d.jump(.75, 1.9); this.later(1.75, () => this.ringAt(d.p.x, d.p.z, .8, d.c)); } } } const cam = [['cNagi2', 11], ['cLow', 23], ['cNagi', 35], ['cNagi2', 47]]; for (const [nm, a] of cam) if (this.runT - dt < a && this.runT >= a) C.to(nm, 7);
      if (this.runT > 30 && (g.play.idle > 2.5 || this.runT > 60)) this.arrive(); }
    this.q = this.q.filter(q => { if (t < q[0]) return true; q[1](); }); this.rings(dt);
    for (const d of this.pod) if (d.on) { if (d.depT < -1 && t > 1.5) d.depT = -1.15; d.update(dt, g.time, s, g.fx, g.water, .38 * (1 - .75 * this.cK)); }
    if (this.end) this.arriving(dt); if (this.on) { w.focus.set(s.x, 0, s.z - (this.end ? 4 : 0)); w.shR = 16; }
  }
  later(d, f) { this.q.push([this.t + d, f]); }
  // a ring of light travels over the water; every friend it reaches hums its own note
  ringAt(x, z, k, c, mute) { const q = G.uScroll.value, R = this.rg; if (R.length >= NR) R.shift(); R.push({ x: x + q.x, z: z + q.y, r: .1, k, c: c || WARM, hit: new Set, mute }); }
  rings(dt) {
    const q = G.uScroll.value, U = G.uRing.value, UC = G.uRingC.value; this.nt = max(0, (this.nt || 0) - dt); this.rg = this.rg.filter(R => R.r < 26);
    for (const R of this.rg) { R.r += dt * (3.1 + R.r * .10); if (R.mute) continue; for (let i = 0; i < this.used.length; i++) { const r = this.used[i]; if (R.hit.has(i) || !r.on) continue; const d = hypot(r.pos.x + q.x - R.x, r.pos.z + q.y - R.z); if (d <= R.r) { R.hit.add(i); this.hum(r, i, R.k * exp(-d * .10)); } } for (const a of this.log.aboard) if (!R.hit.has(a) && a.on) { const d = hypot(a.pos.x + q.x - R.x, a.pos.z + q.y - R.z); if (d <= R.r) { R.hit.add(a); this.hum(a, -1, R.k * exp(-d * .10)); } } }
    for (let i = 0; i < NR; i++) { const R = this.rg[i]; if (!R) { U[i].w = 0; continue; } U[i].set(R.x - q.x, R.z - q.y, R.r, R.k * min(1, R.r * 2) * exp(-R.r * .10) * (1 - ss(18, 26, R.r))); UC[i].set(R.c.r, R.c.g, R.c.b); }
  }
  hum(r, i, k) { const d = this.nt; if (d > .55) return; this.nt = d + .085; this.later(d, () => { this.g.audio.hum(r.K, k); r.cheer(.42); const s = this.g.ship; if (i >= 0 && i < NB) s.halo[i].fl = .8 * k; this.g.fx.spark(r.pos.x, r.pos.y + 1.05, r.pos.z, r.c, 3, .5, .15, 1.2, .8, .1); }); }
  // --- touching the sea or a friend
  tap(p) { if (this.end > 1 || this.t < 1) return; if (this.free) this.touched = 1; this.ringAt(p.x, p.z, 1); this.g.water.ripple(p.x, p.z, .45, -.12); this.g.water.paint(p.x, p.z, .5, .5, .42, .25, .05); this.g.audio.drop(p.x); let b = null, bd = 1e9; for (const r of [...this.used, ...this.log.aboard]) if (r.on) { const d = hypot(r.pos.x - p.x, r.pos.z - p.z); if (d < bd) { bd = d; b = r; } } if (b) { this.rg[this.rg.length - 1].hit.add(this.used.indexOf(b) >= 0 ? this.used.indexOf(b) : b); this.later(.16, () => this.hum(b, this.used.indexOf(b), 1)); } }
  touch(r) { r.cheer(.9); this.g.audio.voice(r.K, .75); this.g.fx.spark(r.pos.x, r.pos.y + 1, r.pos.z, r.c, 10, 1.1, .17, 1, .7); if (this.end < 2) this.ringAt(r.pos.x, r.pos.z, .8, r.c); }
  drag(p) { const D = this.D; this.hue = (this.hue || 0) + .06; const n = max(1, D.length), a = floor(this.hue) % n, h = k => HC[D.length ? KINDS[D[k % n].i].h : 2], c = h(a), c2 = h(a + 1), f = this.hue % 1; this.g.water.paint(p.x, p.z, .42, lerp(c.r, c2.r, f) * .9 + .08, lerp(c.g, c2.g, f) * .9 + .08, lerp(c.b, c2.b, f) * .9 + .08, .0); this.g.water.ripple(p.x, p.z, .3, -.03); if (rnd() < .4) this.g.fx.spark(p.x, .1, p.z, c, 1, .5, .15, 1.2, .8, .1); }
  // --- 5 arrival at the lighthouse
  arrive() { if (this.end) return; const g = this.g, s = g.ship; this.end = 1; this.et = 0; this.free = false; this.z0 = s.z; this.x0 = s.x; this.v0 = s.spd; this.s0 = G.uScroll.value.y; this.ph0 = 0; g.cam.to('cPier', 5.5); g.audio.arrive(); const p = g.play, [x, z] = LDOCK, D = hypot(x - s.x, z - s.z); p.path = { t: 0, a: [s.x, s.z], b: [x, z], va: [0, -D * 1.1], vb: [D * 1.0, 0], ry0: s.ry, ry1: -PI / 2, L: D, d: 7.2, v0: s.spd }; this.dk1 = false; this.pod.forEach((d, i) => { const row = floor(i / 7), k = i % 7; d.st.set(3.5 + row * 1.75, 0, -5.4 + k * 1.75 + row * .8); }); this.hops = []; }
  arriving(dt) {
    const g = this.g, s = g.ship, w = g.world, L = byId.light; this.et += dt; const t = this.et, on = q => t - dt < q && t >= q; G.uScroll.value.y -= max(0, 1 - t / 2.5) * 3.5 * dt; w.beamA = damp(w.beamA, .55 * sin(g.time * .3), 1, dt);
    if (!this.dk1) { if (g.play.docking(dt)) { this.dk1 = t; s.still = true; s.upT = 0; g.audio.bellRing(.5); // everyone comes ashore: first the crew, then the friends from the dolphins' backs
        const ab = this.log.aboard, n = ab.length; let k = 0; ab.forEach((r, i) => { const x = n < 2 ? 0 : lerp(-3.7, 3.7, i / (n - 1)) * min(1, n / 7), z = outline(L, 0) + PIER.len - .72; this.hops.push([t + .5 + i * .24, r, new V3(...world(L, x, PIER.y, z)), 1, 1]); }); this.used.forEach((r, i) => { const m = this.D.length, row = i % 2, x = lerp(-4.7, 4.7, m < 2 ? .5 : i / (m - 1)), z = outline(L, atan2(x, 6.5)) * cos(atan2(x, 6.5)) - 1.15 - row * 1.15; this.hops.push([t + .9 + n * .24 + i * .26, r, new V3(...world(L, x, isleH(L, x, z), z)), .92, 0]); }); this.tH = t + 1.2 + n * .24 + this.D.length * .26 + .9; } }
    for (const h of this.hops) if (!h.done && t >= h[0]) { h.done = 1; const r = h[1], cr = h[4]; r.look = null; r.faceCam = 1; r.lively = 1; if (cr) { const i = g.play.aboard.indexOf(r); if (i >= 0) g.play.aboard[i] = null; g.play.recount(); s.vy += .4; } else this.pod.forEach(d => { if (d.r === r) d.r = null; }); g.audio.hop(); r.hop(null, h[2], 0, { d: .95, h: cr ? 2 : 3.6, s: h[3], flip: rnd() < .3 ? 1 : 0, cb: q => { g.audio.step1(q.K); if (rnd() < .5) g.audio.voice(q.K, .6); g.fx.spark(q.pos.x, q.pos.y + .4, q.pos.z, q.c, 10, 1.4, .18, .8, .8); q.cheer(.8); } }); }
    if (!this.tH) return; const u = t - this.tH, at = q => u - dt < q && u >= q, all = this.hops.map(h => h[1]);
    // the sun comes up, the breeze returns, and now everybody may be loud
    if (at(0)) { this.end = 2; g.cam.to('cDawn', 5); g.audio.dawn(); g.play.finish(); } if (u > 0) { w.setTod(damp(w.tod, 5, .55, dt)); w.beamK = damp(w.beamK, u > 3 ? 0 : .55, .8, dt); this.lampK = u > 3 ? 0 : 1; for (const id of this.vis) w.isl[id].litT = u > 2.5 ? 0 : 1; if (u > 2.6) { this.cKT = .25; this.rT = .8; G.uSea.value = damp(G.uSea.value, .6, .6, dt); } }
    if (at(3.0)) g.sea.dawn(); if (at(3.6)) { g.audio.song(true); this.pod.forEach((d, i) => d.on && g.play.later(.2 + i * .30, () => d.jump(2.0, 1.2))); } if (u > 3.6 && u < 12 && (this.ct -= dt) < 0) { this.ct = .22; pick(all)?.cheer(rnd(.7, 1.15)); if (rnd() < .3) pick(this.pod.filter(d => d.on))?.jump(rnd(1.5, 2.1), 1.15); }
    if (at(8.4)) { s.ring(1); g.audio.bellRing(.8); s.upT = 1; g.audio.sailUp(); } if (u > 9.6) { s.still = false; s.spd = damp(s.spd, 4.5, .7, dt); s.x += s.spd * dt; } if (at(10.6)) { g.cam.to('cUp', 3.4); all.forEach((r, i) => g.play.later(i * .06, () => r.cheer(1))); } if (u > 12.8) g.fade = min(1, (u - 12.8) / 1.1); if (u > 14.1) { this.stop(); g.sea.hideAll(); g.play.again(); }
  }
  stop() { const g = this.g, w = g.world; this.on = false; for (const d of this.pod) { d.on = false; d.g.visible = false; d.r = null; } for (const id in w.isl) { const q = w.isl[id]; q.halo.visible = false; q.lit = q.litT = 0; } w.beamK = 0; this.lk = this.lampK = 0; this.rg = []; for (const u of G.uRing.value) u.w = 0; G.uCalm.value.w = 0; g.rough = 1; g.ship.rock = 0; }
}
