// the climax: everything that shines here is something the child carried, or somewhere the child went.
// data in: log = { deliv:[{i,isle}], visited:[id], aboard:[Rider] }
import * as THREE from 'three';
import { V3 } from './kit.js';
import { G, lin } from './mats.js';
import { byId, world, dockD, KINDS } from './shared.js';
import { Rider, HC } from './crew.js';
import { Dolphin, SEAT } from './pod.js';
import { NB } from './ship.js';
import { sin, cos, PI, TAU, min, max, exp, lerp, rnd, clamp, abs, ss, hypot, atan2, damp, pick, easeIO, floor } from './util.js';
const _a = new V3, _b = new V3, WARM = lin(0xffc478);
export const LDOCK = (() => { const L = byId.light, p = world(L, 0, 0, dockD(L)); return [p[0], p[2]]; })();
export class Climax {
  constructor(g) { this.g = g; this.on = false; this.pod = [...Array(16)].map(() => { const d = new Dolphin(g.world.scene); d.on = false; return d; }); this.riders = []; }
  start(log) {
    const g = this.g, s = g.ship, w = g.world; this.on = true; this.t = 0; this.log = log; this.ev = 0; this.q = []; this.beat = .46; this.free = false; this.done = false; this.vis = log.visited.slice(0, 6); this.end = 0; this.arr = 0; this.hitT = 0; this.lampK = 0; this.combo = 0;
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
    if (!this.end) { s.spd = damp(s.spd, t < T1 ? 2.4 : t < T5 ? 4.6 : 6.2, 1, dt); G.uScroll.value.y -= (s.spd - this.adv) * dt; s.z -= this.adv * dt; if (s.z < -80) this.adv = damp(this.adv, 0, 2, dt); s.x = 1.2 * sin(t * .16); s.turn = .25 * cos(t * .16); }
    // --- 1 the lighthouse wakes and its beam finds the ship
    if (this.at(2.6)) C.to('cFar', 3.2); if (this.at(T1)) { A.lampOn(); w.isl.light.m.gl(1); } if (t > T1) w.beamK = damp(w.beamK, 1, 2.2, dt);
    { // sweep: arrive exactly on the ship at T2-.6, stay with it, then turn slowly
      const aim = atan2(s.x - w.lp.x, s.z - w.lp.z), u = clamp((t - T1) / (T2 - .7 - T1)); if (t < T2 + 2.5) w.beamA = aim - (1 - u * u * (3 - 2 * u)) * 2.6; else w.beamA = aim + .40 * sin((t - T2 - 2.5) * .42); }
    if (this.at(T2 - .7)) { this.lampK = 1; A.touch(); g.flash(.22); C.to('cSide', 2.4); s.ring(1); s.cabin.gl(1); s.hull.gl(1); for (const a of this.log.aboard) a.cheer(1); }
    this.lk = damp(this.lk || 0, this.lampK, 2.5, dt); s.gk = damp(s.gk, this.dk || 0, 3, dt); w.lamp('ship', s.x, 2.2, s.z, 9.5, 0xffd9a0, this.lk * 1.25);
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
      if (this.runT > 34) this.arrive(); }
    for (const d of this.pod) if (d.on) { if (d.depT < -1 && t > 1.5) d.depT = -1.15; d.update(dt, g.time, s, g.fx, g.water, .38); }
    if (this.end) this.arriving(dt); w.focus.set(s.x, 0, s.z);
  }
  fire(x, y, z, c) { const s = this.g.ship, D = this.D, k = D.length ? pick(D).i : 0; c = c || HC[KINDS[k].h]; const p = _b.set(x ?? s.x + rnd(-24, 24), y ?? rnd(12, 19), z ?? s.z - rnd(26, 44)); this.g.fx.bloom(p.x, p.y, p.z, c, HC[floor(rnd(8))], rnd(8, 12)); this.g.audio.pon(KINDS[k].h); this.g.water.paint(p.x * .3 + s.x * .7, s.z - 10, 3, c.r * .5, c.g * .5, c.b * .5); }
  // --- the child's hand
  tap(p) { if (!this.free || this.end) return; let b = null, bd = 1e9; for (const d of this.pod) if (d.on && !d.leap) { const q = hypot(d.p.x - p.x, d.p.z - p.z); if (q < bd) { bd = q; b = d; } } this.g.water.paint(p.x, p.z, 1.1, .9, .8, .5, .2, .35); this.g.water.ripple(p.x, p.z, .6, -.22); if (b) { b.jump(2.0, 1.1, p.clone()); this.g.audio.paint(rnd()); } }
  drag(p, v) { this.hue = (this.hue || 0) + .02; const c = HC[floor(this.hue) % 8], c2 = HC[(floor(this.hue) + 1) % 8], f = this.hue % 1; this.g.water.paint(p.x, p.z, .55, lerp(c.r, c2.r, f) * 1.5 + .1, lerp(c.g, c2.g, f) * 1.5 + .1, lerp(c.b, c2.b, f) * 1.5 + .1, .15); this.g.water.ripple(p.x, p.z, .35, -.06); if (rnd() < .5) this.g.fx.spark(p.x, .1, p.z, c, 1, .8, .16, .9, 1); }
  // --- 5 arrival at the lighthouse
  arrive() { if (this.end) return; const g = this.g, s = g.ship; this.end = 1; this.et = 0; this.free = false; this.z0 = s.z; this.x0 = s.x; this.v0 = s.spd; this.s0 = G.uScroll.value.y; g.cam.to('cPier', 6.5); g.audio.song(false); g.audio.arrive(); }
  arriving(dt) { }
}
