// The digging game, designed backwards from the climax:
//  - every stroke is kept (it becomes a line of light later), so digging is never wasted
//  - every buried treasure already glows in its own colour: choosing where to dig is choosing the next note
//  - every find lights one lamp and opens the clam a little further
import * as THREE from 'three';
import { toy, V3, CLAM, CHEST, RACK, DECK } from './world.js';
import { GEO } from './assets.js';
import { HUES, TYPES, CAP } from './data.js';
import { G, SU, baseY, SEA } from './mats.js';
import { POSE, KEPT, deckSpot } from './climax.js';
import { clamp, lerp, ss, sin, cos, exp, PI, TAU, max, min, abs, hypot, floor, rnd, pick, easeIO, easeOut, easeOutBack, pow, sqrt, random } from './util.js';
const SIZE = .66, R = .37, Q = THREE.Quaternion, WHITE = new THREE.Color(1, .92, .75), _v = new V3, _w = new V3, _q = new Q;
export class Play {
  constructor(g) {
    this.g = g; this.timers = []; this.digV = 0; this.digD = 0; this.ptr = new Map; this.shown = []; this.motes = []; this.active = false; this.idle = 0; this.sinceFind = 0; this.dugVol = 0; this.queue = []; this.hinted = 0; this.zoom = 0; this.late = []; this.roads = [];
    const cv = g.cv, xy = e => [e.clientX, e.clientY]; const on = (n, f) => cv.addEventListener(n, e => { e.preventDefault(); f(e); }, { passive: false });
    on('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (_) { } g.audio.unlock(); this.down(e.pointerId, ...xy(e)); }); on('pointermove', e => { const L = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (L && L.length > 1) for (const q of L) this.move(e.pointerId, q.clientX, q.clientY); else this.move(e.pointerId, ...xy(e)); });
    for (const n of ['pointerup', 'pointercancel']) on(n, e => { g.audio.unlock(); this.up(e.pointerId); }); for (const n of ['touchstart', 'touchmove', 'touchend', 'contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
    this.burst = this.mkBurst(); this.hand = this.mkHand(); g.world.scene.add(this.hand); this.ray = new THREE.Raycaster;
    for (let i = 0; i < TYPES.length; i++) this.slotPop = [];
  }
  /* ---------- round flow ---------- */
  begin() { // new round: two lights under fresh sand
    this.active = true; this.roads.length = 0; this.sinceFind = 0; for (const b of this.g.buried) this.g.world.scene.remove(b.o); this.g.buried.length = 0; this.idle = 0; this.sendMote(CLAM.x - .35, .30, CLAM.mz + .38, 0, this.first ? 1.0 : 3.0); this.sendMote(CLAM.x + .35, .30, CLAM.mz + .38, 1, this.first ? 1.5 : 3.6); this.first = true;
  }
  quiet() { this.active = false; this.motes.length = 0; }
  // which colour next? the least represented one; which treasure? one the child has not met yet
  nextType() {
    const g = this.g, use = new Set([...g.buried.map(b => b.type.i), ...g.chestT.map(b => b.type.i), ...this.shown.map(b => b.type.i), ...this.motes.map(m => m.type.i)]), cnt = HUES.map(() => 0); for (const b of g.buried) cnt[b.type.h] += 1; for (const m of this.motes) cnt[m.type.h] += 1; for (const c of g.song) cnt[c] += .6;
    let best = null, bs = 1e9; for (const t of TYPES) { if (use.has(t.i)) continue; const s = cnt[t.h] * 2 + (g.found.has(t.i) ? 3.1 : 0) + random() * 1.2; if (s < bs) { bs = s; best = t; } } return best || pick(TYPES);
  }
  place() { // a spot with room around it, preferably undug
    const g = this.g, s = g.world.sand; let bp = null, bs = -1e9; for (let i = 0; i < 40; i++) { const x = rnd(-4.7, 3.0), z = rnd(-1.05, 3.55); if (x < -3.1 && z > 2.9) continue; if (hypot(x - CHEST.x, z - CHEST.z) < 1.55 || hypot(x - CLAM.x, (z - CLAM.mz) * 1.2) < .85 || (x < -3.3 && z < -.7)) continue; let d = 9; for (const b of g.buried) d = min(d, hypot(b.x - x, b.z - z)); for (const m of this.motes) d = min(d, hypot(m.x1 - x, m.z1 - z)); const want = g.count >= 4 ? 1.0 : 1.6; const sc = -abs(min(d, want) - want) * 3 - max(0, -s.delta(x, z)) * 5 - abs(x + .6) * .05 + rnd(.5); if (d > .82 && sc > bs) { bs = sc; bp = [x, z]; } } return bp || [rnd(-4, 2.6), rnd(-.6, 3)];
  }
  bury(type, x, z, delay = 0) {
    const g = this.g, w = g.world, o = toy(type.n), s = w.sand; o.scale.setScalar(SIZE); o.rotation.set(-.95 + rnd(-.15, .15), 0, rnd(-.5, .5)); o.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(o, true), hy = bb.max.y, cover = lerp(.13, .06, clamp(g.count / 6)), top = clamp(s.y(x, z), baseY(x, z) - .10, baseY(x, z) + .05) - cover; o.position.set(x, top - hy, z); w.scene.add(o); const b = { type, o, x, z, y: top - hy, top, hy, gi: 0, delay, state: 'in', wob: 0, ex: 0, seed: rnd(10), col: HUES[type.h].col }; g.buried.push(b); return b;
  }
  spawn(quietly, delay = 0) { const [x, z] = this.place(), t = this.nextType(); this.bury(t, x, z, delay); }
  // the light rolls from a find to its next hiding place and ploughs a thin furrow on the way.
  // (needed by the climax: it links every hole, so the light picture is always a connected drawing)
  sendMote(x, y, z, i, wait = 0) { const [x1, z1] = this.place(), t = this.nextType(), L = hypot(x1 - x, z1 - z), nx = -(z1 - z) / (L || 1), nz = (x1 - x) / (L || 1), bend = clamp(L * .28, .15, .8) * (random() < .5 ? -1 : 1); this.motes.push({ x0: x, y0: y, z0: z, x1, z1, cx: (x + x1) / 2 + nx * bend, cz: (z + z1) / 2 + nz * bend, type: t, t: -.16 * i - wait, d: .55 + L * .34, lx: x, lz: z, run: 0, tick: 0, i }); if (wait) this.motes[this.motes.length - 1].clam = true; }
  /* ---------- touch ---------- */
  rayAt(px, py) { const g = this.g; this.ray.setFromCamera({ x: px / g.w * 2 - 1, y: 1 - py / g.h * 2 }, g.world.cam); return this.ray.ray; }
  ground(px, py) { const r = this.rayAt(px, py), s = this.g.world.sand; if (r.direction.y > -.02) return null; let y = 0, x, z; for (let i = 0; i < 4; i++) { const t = (y - r.origin.y) / r.direction.y; x = r.origin.x + r.direction.x * t; z = r.origin.z + r.direction.z * t; y = baseY(x, z) + clamp(s.delta(x, z), -.2, .3); } return [x, z]; }
  scr(v) { _w.copy(v).project(this.g.world.cam); return [(_w.x + 1) / 2 * this.g.w, (1 - _w.y) / 2 * this.g.h]; }
  hit(px, py, v, rad) { const [x, y] = this.scr(v); return hypot(x - px, y - py) < rad * this.g.h / 834; }
  down(id, px, py) {
    const g = this.g, w = g.world; this.idle = 0; this.helper = 0; const p = { px, py, x: 0, z: 0, d: 0, kind: 'dig', on: false, v: 0 }; this.ptr.set(id, p); if (this.hand.k > 0) this.hand.kt = 0;
    if (this.zoom) { this.zoomTap(px, py); p.kind = 'none'; return; }
    for (const s of this.shown) if (s.state === 'show' && !s.held && !s.had && this.hit(px, py, s.o.position, 74)) { p.kind = 'hold'; p.s = s; s.held = p; s.had = true; s.tw = 1; g.audio.note(HUES.indexOf(HUES[s.type.h]), { g: .08 }); g.fx.spark(s.o.position.x, s.o.position.y, s.o.position.z, s.col, 8, 1.4, .16, .8); return; }
    if (g.climax.on) { g.climax.lastTouch = g.time; if (this.hit(px, py, w.pearl.position, 80) && G.uTau.value >= 0) { g.climax.pk = 1.4; g.audio.chord([0, 2, 4]); for (let i = 0; i < 30; i++) g.fx.spark(w.pearl.position.x, w.pearl.position.y, w.pearl.position.z, HUES[i % 8].col, 1, 3.6, .2, 1.4); p.kind = 'none'; return; } }
    else if (this.tapThings(px, py)) { p.kind = this.zoom ? 'none' : 'thing'; p.ox = px; p.oy = py; return; }
    const q = this.ground(px, py); if (!q) { p.kind = 'none'; return; } [p.x, p.z] = q; if (this.inField(p.x, p.z)) { p.on = true; this.poke(p.x, p.z); } else this.splash(p.x, p.z);
  }
  inField(x, z) { return abs(x) < 6.1 && z > -2.6 && z < 5.1; }
  move(id, px, py) {
    const p = this.ptr.get(id), g = this.g; if (!p) return; this.idle = 0; p.px = px; p.py = py; if (p.kind === 'thing' && hypot(px - p.ox, py - p.oy) > 20 * g.h / 834) { const q = this.ground(px, py); if (q) { p.kind = 'dig'; [p.x, p.z] = q; p.on = this.inField(p.x, p.z); } return; } if (p.kind !== 'dig') return; if (g.climax.on) g.climax.lastTouch = g.time; const q = this.ground(px, py); if (!q) return; let [x, z] = q, dx = x - p.x, dz = z - p.z, L = hypot(dx, dz); if (L < .02) return; if (L > 3.5) { p.x = x; p.z = z; return; }
    const st = .09, n = floor(L / st); if (!n) return; const mx = dx / L, mz = dz / L; for (let i = 0; i < n; i++) { p.x += mx * st; p.z += mz * st; if (this.inField(p.x, p.z)) this.scoop(p.x, p.z, mx, mz, p); else if (random() < .1) this.splash(p.x, p.z); } p.v = min(1, p.v + n * .09); p.d += L; p.mx = mx; p.mz = mz;
  }
  up(id) { const p = this.ptr.get(id); if (!p) return; if (p.kind === 'hold' && p.s) { p.s.held = null; p.s.t = max(p.s.t, p.s.dur - .05); } this.ptr.delete(id); }
  dug(x, z, n, k) { this.sinceFind += n; const far = hypot(x - (this.ax ?? 99), z - (this.az ?? 99)) > 1.6; this.ax = far ? x : lerp(this.ax, x, k); this.az = far ? z : lerp(this.az, z, k); } // how much, and around where, the child has been digging
  poke(x, z) { const g = this.g; this.dug(x, z, .7, .5); g.world.sand.carve(x, z, .34, .11); for (const b of g.buried) if (hypot(b.x - x, b.z - z) < .55) g.world.sand.carve(b.x, b.z, .40, .035); // a tap on a light opens it up quickly too
     g.audio.scoop(); this.spray(x, z, 0, 0, 22); this.digV = max(this.digV, .4); this.bump(x, z, .03); }
  scoop(x, z, mx, mz, p) {
    const g = this.g, s = g.world.sand, vol = s.carve(x, z, R, .030, mx, mz); this.dugVol += vol; this.dug(x, z, .09, .05); this.digV = min(1, this.digV + .10); this.digD = lerp(this.digD, clamp(-s.delta(x, z) / .5), .1); this.spray(x + mx * .2, z + mz * .2, mx, mz, random() < .5 ? 2 : 1); this.bump(x, z, .006);
    if (g.climax.on && G.uTau.value > 0) { const c = HUES[floor((g.time * 2.2 + x * .4) % 8 + 8) % 8].col; if (random() < .5) g.fx.spark(x, s.y(x, z) + .1, z, c, 1, .8, .18, 1.3, 1.2, .1); if (g.time - (this.pT || 0) > .13) { this.pT = g.time; g.audio.paint(clamp((x + 5) / 10)); } }
  }
  spray(x, z, mx, mz, n) { const g = this.g, s = g.world.sand, y = s.y(x, z), dp = clamp(-s.delta(x, z) * 3); for (let i = 0; i < n; i++) { const a = rnd(TAU), r = rnd(.1, .34), px = x + cos(a) * r, pz = z + sin(a) * r; g.fx.grain(px, y + .08, pz, cos(a) * rnd(.2, .9) + mx * 1.3, rnd(.9, 2.2), sin(a) * rnd(.2, .9) + mz * 1.3, dp, y - .1); } }
  splash(x, z) { const g = this.g; if (z > -2.2) return; for (let i = 0; i < 7; i++) g.fx.sp.add(x + rnd(-.15, .15), SEA + .06, z + rnd(-.1, .1), rnd(-.7, .7), rnd(1, 2.4), rnd(-.5, .5), .75, .92, 1, .12, .6, 6, .4); if (g.time - (this.spT || 0) > .12) { this.spT = g.time; g.audio.puff(900, .07, .3, 0, .6, 1800); } }
  // nearby treasure answers: shimmer + a quiet tone of its own pitch, warmer when closer
  bump(x, z, k) { const g = this.g; for (const b of g.buried) { const d = hypot(b.x - x, b.z - z); if (d < .5 && k) { const up = k * .22; b.y += up; b.top += up; b.o.position.y = b.y; } if (d < 1.3) { b.near = max(b.near || 0, 1 - d / 1.3); if (g.time - (b.nt || 0) > .42 - .2 * b.near && b.near > .35) { b.nt = g.time; g.audio.near(b.type.h, b.near); } } } }
  tapThings(px, py) {
    const g = this.g, w = g.world, H = (v, r) => this.hit(px, py, v, r); if (H(_v.copy(w.clam.position).add(new V3(0, .35, .7)), 92)) { w.openV += 3.4; w.openT = max(w.openT, .10); g.audio.clamTick(g.count + floor(rnd(3))); for (let i = 0; i < 8; i++) g.fx.spark(CLAM.x + rnd(-.9, .9), .35, CLAM.mz + .1, HUES[floor(rnd(8))].col, 1, .8, .15, 1.1, 1.4, -.2); return true; }
    if (H(_v.set(CHEST.x, .75, CHEST.z), 105)) { g.audio.knock(); w.chest.shk = 1; for (const c of g.chestT) if (c.body) { c.body.rest = 0; for (const v of c.body.v) v.add(new V3(rnd(-.5, .5), rnd(1, 1.9), rnd(-.4, .4))); } g.song.forEach((k, i) => { g.audio.note(k, { t: .12 + i * .14, g: .055, d: .9 }); this.later(.12 + i * .14, () => { const l = w.chest.lamps[i]; if (l) l.k = 2; }); }); return true; }
    for (const c of w.kept) if (H(_v.setFromMatrixPosition(c.matrixWorld).add(new V3(0, .25, 0)), 40)) { g.audio.replay(c.song); c.hop = 1; c.song.forEach((k, i) => this.later(i * .3, () => { const l = c.lamps[i]; if (!l) return; l.k = 2.4; const p = l.getWorldPosition(new V3); g.fx.spark(p.x, p.y, p.z, HUES[k].col, 5, .9, .13, .8); })); return true; }
    if (H(w.bucket.position.clone().add(new V3(0, .35, 0)), 52)) { w.bucket.hop = 1; g.audio.tap(rnd() < .5 ? 0 : 4); for (let i = 0; i < 14; i++) g.fx.grain(w.bucket.position.x + rnd(-.25, .25), .6, w.bucket.position.z + rnd(-.25, .25), rnd(-1, 1), rnd(1.5, 3), rnd(-1, 1), 0, 0); return true; }
    if (g.crab && H(_v.copy(g.crab.o.position).add(new V3(0, .12, 0)), 46)) { g.crab.poke(); return true; }
    const c = this.rackHit(px, py); if (c) { this.zoomIn(); return true; } return false;
  }
  rackHit(px, py) { const r = this.rayAt(px, py), w = this.g.world, inv = w.rack.matrixWorld.clone().invert(), o = r.origin.clone().applyMatrix4(inv), d = r.direction.clone().transformDirection(inv), t = -o.z / d.z; if (t < 0) return null; const x = o.x + d.x * t, y = o.y + d.y * t; if (abs(x) > 1.85 || y < .25 || y > 2.72) return null; const i = clamp(floor(x / .56 + 3), 0, 5), j = clamp(3 - floor((y - .34) / .56), 0, 3); return { i: j * 6 + i }; }
  zoomIn() { const g = this.g; this.zoom = 7; const n = new V3(sin(RACK.ry), .16, cos(RACK.ry)), c = g.world.rack.localToWorld(new V3(0, 1.46, 0)); POSE.rack = [c.clone().addScaledVector(n, 4.5), c.clone(), 38]; g.cam.to('rack', .9); g.audio.whoosh(); }
  zoomTap(px, py) { const c = this.rackHit(px, py), g = this.g; if (!c) { this.zoomOut(); return; } this.zoom = 7; const s = g.world.slots[c.i]; if (g.found.has(c.i)) { s.spin = 1; g.audio.note(s.t.h, { g: .12 }); g.audio.note(s.t.h, { t: .12, g: .05 }); const p = s.getWorldPosition(new V3); g.fx.spark(p.x, p.y, p.z + .15, HUES[s.t.h].col, 12, .9, .10, .8); } else { s.shake = 1; g.audio.tap(-5); } }
  zoomOut() { if (!this.zoom) return; this.zoom = 0; this.g.cam.to('play', .9); this.g.audio.whoosh(); }
  /* ---------- finding ---------- */
  free(b) { // the sand lets go of a treasure
    const g = this.g, s = g.world.sand; g.buried.splice(g.buried.indexOf(b), 1); const fresh = !g.found.has(b.type.i), n = b.type; this.sinceFind = 0; g.found.add(n.i); if (fresh) g.save(); const c = HUES[n.h].col; b.state = 'show'; b.t = 0; b.fresh = fresh; b.dur = fresh ? 1.9 : 1.25; b.p0 = b.o.position.clone(); b.q0 = b.o.quaternion.clone(); b.tw = 0; b.spin = 0; this.shown.push(b); g.audio.found(n.h, fresh); this.spray(b.x, b.z, 0, 0, 60); g.fx.spark(b.x, b.p0.y + .2, b.z, c, 26, 2.6, .20, 1.1); s.carve(b.x, b.z, .34, .03); g.flash(.035);
    const left = clamp(b.x, -4.3, 2.9); b.p1 = new V3(left, 1.95, clamp(b.z + .45, -.3, 2.6)); for (const q of this.shown) if (q !== b && q.p1 && hypot(q.p1.x - b.p1.x, q.p1.z - b.p1.z) < 1.2) b.p1.x += b.p1.x > q.p1.x ? 1.1 : -1.1; b.rays = this.burst.clone(); b.rays.material = this.burst.material.clone(); b.rays.material.uniforms = { uTime: G.uTime, uK: { value: 0 }, uC: { value: c } }; g.world.scene.add(b.rays);
    // the chain: one light replaces the find, one more is new
    const want = min(2 + (g.count + this.shown.length), 9), have = g.buried.length + this.motes.length; for (let i = 0; i < clamp(want - have, 0, 3); i++) this.sendMote(b.x, b.p0.y + .3, b.z, i);
  }
  tickShown(dt) {
    const g = this.g, w = g.world; for (const b of [...this.shown]) {
      const o = b.o, c = b.col; b.t += dt; if (b.held) b.t = min(b.t, b.dur - .3);
      if (b.state === 'show') { const k = easeOutBack(clamp(b.t / .5)), e = easeOut(clamp(b.t / .5)); let tx = b.p1.x, ty = b.p1.y + .06 * sin(b.t * 4), tz = b.p1.z; if (b.held) { const r = this.rayAt(b.held.px, b.held.py), t = (1.75 - r.origin.y) / r.direction.y; b.hx = lerp(b.hx ?? tx, r.origin.x + r.direction.x * t, 1 - exp(-dt * 16)); b.hz = lerp(b.hz ?? tz, r.origin.z + r.direction.z * t, 1 - exp(-dt * 16)); } if (b.hx !== undefined) { tx = b.hx; tz = b.hz; }
        o.position.set(lerp(b.p0.x, tx, e), lerp(b.p0.y, ty, k), lerp(b.p0.z, tz, e)); b.tw = max(0, b.tw - dt * 1.6); b.spin += dt * (1.6 + 9 * b.tw + 14 * (1 - e)); _q.setFromEuler(new THREE.Euler(-.62, .45 * sin(b.spin * 1.2) + (1 - e) * TAU + b.tw * b.tw * TAU, 0, 'XYZ')); o.quaternion.slerpQuaternions(b.q0, _q, min(1, e * 1.3)); o.scale.setScalar(lerp(SIZE, b.fresh ? 1.62 : 1.35, k) * (1 + .10 * sin(b.tw * PI))); o.emis(c, .10 + .5 * (1 - e)); o.self(.75 * e); b.rays.position.copy(o.position).add(new V3(0, -.5, -.6)); b.rays.scale.setScalar(4.0 * k * (b.fresh ? 1.15 : .9)); b.rays.material.uniforms.uK.value = (b.fresh ? .85 : .5) * e; if (random() < dt * 14) g.fx.spark(o.position.x + rnd(-.6, .6), o.position.y + rnd(-.4, .5), o.position.z, c, 1, .3, .15, .8, .2, .1);
        if (b.t > b.dur && !b.held) { b.state = 'fly'; b.t = 0; b.a = o.position.clone(); b.sa = o.scale.x; b.qa = o.quaternion.clone(); g.audio.whoosh(); if (b.fresh) this.toSlot(b); } }
      else if (b.state === 'fly') { const u = clamp(b.t / .78), e = u * u * (3 - 2 * u); w.chest.updateWorldMatrix(true, false); _v.set(clamp((b.a.x - CHEST.x) * .08, -.3, .3), 1.62, .05).applyMatrix4(w.chest.matrixWorld); o.position.lerpVectors(b.a, _v, e); o.position.y += sin(u * PI) * .9; o.scale.setScalar(lerp(b.sa, SIZE * w.chest.scale.x, e)); o.rotateY(dt * 9 * (1 - u)); o.rotateX(dt * 5 * u); o.emis(c, .15 * (1 - u)); o.self(.75 * (1 - u)); b.rays.material.uniforms.uK.value *= exp(-dt * 9); if (random() < dt * 60) g.fx.spark(o.position.x, o.position.y, o.position.z, c, 1, .25, .15, .7, 0, .1); if (u >= 1) this.land(b); }
      else if (b.state === 'drop') { if (b.t > .30) { this.lampOn(b); } }
    }
  }
  land(b) { const g = this.g, w = g.world, o = b.o; b.state = 'drop'; b.t = 0; w.scene.remove(b.rays); w.chest.attach(o); o.emis(WHITE, 0); o.self(0); o.scale.setScalar(SIZE); b.body = g.bin.add(b.type.n, GEO[b.type.n], SIZE, o.position.clone(), o.quaternion.clone(), new V3(rnd(-.3, .3), -1.2, rnd(-.2, .2))); b.n = g.chestT.length; g.chestT.push(b); g.song.push(b.type.h); g.count++; }
  lampOn(b) { const g = this.g, w = g.world, l = w.chest.lamps[b.n]; this.shown.splice(this.shown.indexOf(b), 1); b.state = 'kept'; if (l) { l.material.uniforms.uC.value.copy(b.col); l.kt = 1; l.k = 2.6; const p = l.getWorldPosition(new V3); g.fx.spark(p.x, p.y, p.z, b.col, 14, 1.4, .16, .9); } g.audio.lamp(b.type.h, b.n); w.chest.shk = 1;
    // the lamp's light runs to the clam, which opens a little further each time
    const p = l.getWorldPosition(new V3); this.late.push({ t: 0, d: .7, a: p, b: new V3(CLAM.x + rnd(-.4, .4), .5, CLAM.mz + .1), c: b.col, f: () => { w.openT = .035 + .15 * g.count / CAP; w.openV += 1.6 + .25 * g.count; g.audio.clamTick(g.count); for (let i = 0; i < 6 + g.count * 2; i++) g.fx.spark(CLAM.x + rnd(-1, 1), .4, CLAM.mz + .1, HUES[g.song[i % g.song.length]].col, 1, .9, .15, 1.1, 1.2, -.15); if (g.count >= CAP) this.full = .55; } }); }
  toSlot(b) { const g = this.g, i = b.type.i, s = g.world.slots[i]; this.late.push({ t: 0, d: .8, a: b.o.position.clone(), b: s.getWorldPosition(new V3), c: b.col, f: () => { this.showSlot(i); g.audio.slot(); if (g.found.size === TYPES.length && !g.full24) { g.full24 = true; this.rackParty(); } const p = s.getWorldPosition(new V3); g.fx.spark(p.x, p.y, p.z + .1, b.col, 14, 1.0, .14, .9); } }); }
  rackParty() { // all 24 kinds met: the whole rack twirls and plays through, row by row
    const g = this.g; for (let i = 0; i < TYPES.length; i++) this.later(1.0 + i * .085, () => { const s = g.world.slots[i], h = TYPES[i].h, p = s.getWorldPosition(new V3); s.spin = 1; g.audio.note(i % 8, { g: .05, d: .9 }); g.fx.spark(p.x, p.y, p.z + .15, HUES[h].col, 10, 1.5, .15, 1.2); });
    this.later(3.2, () => { const c = g.world.rack.localToWorld(new V3(0, 1.6, .2)); g.audio.chord([0, 2, 4]); g.flash(.05); for (let i = 0; i < 90; i++) g.fx.spark(c.x + rnd(-1.4, 1.4), c.y + rnd(-.9, 1), c.z, HUES[i % 8].col, 1, 2.6, .19, 1.7, .8, .5); }); }
  later(d, f) { this.timers.push([d, f]); }
  showSlot(i, now) { const s = this.g.world.slots[i]; if (!s || s.on) return; s.on = true; s.pop = now ? 1 : 0; s.children.forEach(m => { m.material.u.uFlat.value = 0; m.material.u.uSelf.value = .35; }); s.position.z = .0; }
  restoreKept(song, i) { const w = this.g.world, c = w.mkChest(); c.open = 0; c.lid.rotation.x = 0; c.song = song; c.position.copy(deckSpot(i % 8)); c.rotation.y = DECK.ry; c.scale.setScalar(KEPT); song.forEach((k, j) => { const l = c.lamps[j]; if (l) { l.material.uniforms.uC.value.copy(HUES[k].col); l.k = l.kt = 1; } }); c.pearl = w.pearl.clone(); c.pearl.material = w.pearl.material.clone(); c.pearl.material.uniforms = { ...w.pearl.material.uniforms, uC: { value: HUES[song[song.length - 1] || 0].col.clone() }, uP: { value: .5 } }; c.pearl.position.set(0, 1.62, 0); c.pearl.scale.setScalar(.62 / .9); c.add(c.pearl); w.scene.add(c); w.kept.push(c); }
  /* ---------- per frame ---------- */
  update(dt) {
    const g = this.g, w = g.world, s = w.sand, t = g.time; this.digV *= exp(-dt * 7); for (const p of this.ptr.values()) p.v *= exp(-dt * 5); this.idle += dt; if (this.ptr.size) this.idle = min(this.idle, 1);
    // buried lights
    const U = SU.uGlow.value, C = SU.uGlowC.value; for (let i = 0; i < 12; i++) U[i].w = 0; let k = 0; for (const b of [...g.buried]) {
      if (b.delay > 0) { b.delay -= dt; if (b.delay <= 0) g.audio.sprout(); continue; } b.gi = min(1, b.gi + dt * .9); b.near = max(0, (b.near || 0) - dt * 1.4);
      let ex = 0; for (let q = 0; q < 9; q++) { const a = q * 2.4, r = q ? .10 + .15 * (q / 8) : 0; if (s.y(b.x + cos(a) * r, b.z + sin(a) * r) < b.top - b.hy * .42) ex += 1 / 9; } b.ex = ex; if (ex > .1) { b.wob += dt; b.o.position.x = b.x + .012 * sin(b.wob * 23) * ex; b.o.position.y = b.y + .03 * ex; b.o.rotation.z += .02 * sin(b.wob * 17) * ex; if (random() < dt * 9 * ex) g.fx.spark(b.x + rnd(-.2, .2), b.top, b.z + rnd(-.2, .2), b.col, 1, .5, .13, .7, 1, 0); }
      if (g.wave.on && g.wave.t > 1) { b.y -= dt * .28; b.top -= dt * .28; b.o.position.y = b.y; } // the sea tucks what was not found back under
      let gl = b.gi * (.62 + .16 * sin(t * 2.1 + b.seed) + .75 * b.near) * (g.wave.on ? 1 - ss(.5, 2, g.wave.t) : 1); if (b.fount > 0) { b.fount -= dt; } if (b.fount !== undefined && b.fount <= 0 && g.climax.on) { gl = .8; if (random() < dt * 30) g.fx.spark(b.x, s.y(b.x, b.z) + .05, b.z, b.col, 1, 1.1, .2, 1.3, 3.2, 2.6); }
      b.o.emis(b.col, .06 + .10 * b.near); b.o.self(.25 + .3 * ex); if (k < 12) { U[k].set(b.x, b.z, b.top - .05, gl); C[k].set(b.col.r, b.col.g, b.col.b).multiplyScalar(1.05); k++; if (random() < dt * (1.3 + 4 * b.near)) g.fx.spark(b.x + rnd(-.3, .3), s.y(b.x, b.z) + .04, b.z + rnd(-.3, .3), b.col, 1, .18, .13, 1.5, 1.6, -.12); }
      if (ex >= .55 && this.active && g.count + this.shown.length < CAP) this.free(b);
    }
    // digging where nothing glows still pays: after a few strokes something turns up under the finger
    if (this.active && this.sinceFind > 4.2 && g.count + this.shown.length < CAP && this.digV > .3) { const p = [...this.ptr.values()].find(q => q.kind === 'dig' && q.on); if (p && p.x < 3 && !g.buried.some(b => hypot(b.x - this.ax, b.z - this.az) < .75) && s.delta(p.x, p.z) < -.10 && hypot(p.x - CHEST.x, p.z - CHEST.z) > 1.5) { this.sinceFind = 0; const n = this.bury(this.nextType(), clamp(this.ax, -5, 2.9), clamp(this.az, -1.1, 4)); n.gi = .3; } }
    for (const q of [...this.timers]) if ((q[0] -= dt) <= 0) { this.timers.splice(this.timers.indexOf(q), 1); q[1](); }
    this.tickShown(dt); this.tickMotes(dt); this.tickLate(dt); if (this.full > 0) { this.full -= dt; if (this.full <= 0 && !this.shown.length) { this.zoomOut(); g.startClimax(); } else if (this.full <= 0) this.full = .1; }
    this.tickRack(dt, t); for (const c of [w.chest, ...w.kept, w.bucket]) this.jig(c, dt); this.tickHand(dt, t); if (this.zoom) { this.zoom -= dt; if (this.zoom <= 0) { this.zoom = 1; this.zoomOut(); } }
  }
  jig(c, dt) { if (c.hop > 0) { c.hop = max(0, c.hop - dt * 2.2); if (c.by === undefined) c.by = c.position.y; c.position.y = c.by + abs(sin(c.hop * PI)) * .28; if (!c.hop) { c.position.y = c.by; c.by = undefined; } } if (c.shk > 0) { c.shk = max(0, c.shk - dt * 2.4); const k = c.shk * c.shk; const q = sin(c.shk * 24) * k * .035; if (c.body) { c.body.rotation.z = q; c.lid.rotation.z = q; } } }
  tickMotes(dt) {
    const g = this.g, w = g.world, s = w.sand; for (const m of [...this.motes]) {
      const was = m.t; m.t += dt; if (m.t < 0) { if (m.clam && m.t > -.35) w.openT = .16; continue; } const c = HUES[m.type.h].col; if (was < 0 && m.clam) { w.openV += 2.2; g.audio.clamTick(m.i * 2); g.fx.spark(m.x0, m.y0, m.z0, c, 12, 1.2, .16, .9); this.later(.7, () => { if (!g.climax.on) w.openT = .035 + .15 * g.count / CAP; }); }
      const u = min(1, m.t / m.d), e = u * u * (3 - 2 * u), x = (1 - e) * (1 - e) * m.x0 + 2 * e * (1 - e) * m.cx + e * e * m.x1, z = (1 - e) * (1 - e) * m.z0 + 2 * e * (1 - e) * m.cz + e * e * m.z1, hop = u < .16 ? sin(u / .16 * PI) * .55 : 0, y = max(s.y(x, z) + .11, lerp(m.y0, s.y(x, z) + .11, min(1, u / .14))) + hop;
      const dx = x - m.lx, dz = z - m.lz, L = hypot(dx, dz); if (L > .06) { const n = Math.ceil(L / .07); for (let k = 1; k <= n; k++) { const px = m.lx + dx * k / n, pz = m.lz + dz * k / n; if (this.roads.length < 1600 && !(m.clam && pz < CLAM.mz + .3)) this.roads.push([px, pz]); if (u > .10 && hypot(px - m.x1, pz - m.z1) > .30) s.carve(px, pz, .20, .036, dx / L, dz / L); } m.lx = x; m.lz = z; m.run += L; if (m.run > .42) { m.run = 0; g.audio.mote(m.i, m.tick++); } if (random() < .5) g.fx.grain(x, y, z, rnd(-.6, .6), rnd(.5, 1.2), rnd(-.6, .6), .1, y - .1); }
      g.fx.sp.add(x, y, z, 0, 0, 0, c.r * 2, c.g * 2, c.b * 2, .44, .15, 0, 0); g.fx.spark(x, y, z, c, 2, .22, .16, .8, 0, .15); if (u >= 1) { this.motes.splice(this.motes.indexOf(m), 1); g.audio.sprout(); g.fx.spark(m.x1, s.y(m.x1, m.z1) + .06, m.z1, c, 14, 1.2, .17, .9); s.fill(m.x1, m.z1, .52, .02); this.bury(m.type, m.x1, m.z1); }
    }
  }
  tickLate(dt) { const g = this.g; for (const l of [...this.late]) { l.t += dt; const u = min(1, l.t / l.d), e = easeIO(u), x = lerp(l.a.x, l.b.x, e), y = lerp(l.a.y, l.b.y, e) + sin(u * PI) * 1.0, z = lerp(l.a.z, l.b.z, e); g.fx.sp.add(x, y, z, 0, 0, 0, l.c.r * 2, l.c.g * 2, l.c.b * 2, .36, .14, 0, 0); g.fx.spark(x, y, z, l.c, 1, .2, .15, .7, 0, .1); if (u >= 1) { this.late.splice(this.late.indexOf(l), 1); l.f(); } } }
  tickRack(dt, t) { this.g.world.slots.forEach((s, i) => { if (s.on) { s.pop = min(1, s.pop + dt * 1.7); s.spin = max(0, (s.spin || 0) - dt * .9); const k = easeOutBack(s.pop); s.scale.setScalar(.44 * k * (1 + .25 * sin(s.spin * PI))); s.rotation.set(0, .16 * sin(t * .7 + i) + s.spin * s.spin * TAU * 2, 0); s.position.z = .0 + .25 * sin(s.spin * PI); } else if (s.shake > 0) { s.shake = max(0, s.shake - dt * 2.5); s.rotation.z = sin(s.shake * 20) * .12 * s.shake; } }); }
  /* ---------- wordless help ---------- */
  mkBurst() { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: G.uTime, uK: { value: 0 }, uC: { value: new THREE.Color } }, vertexShader: 'varying vec2 u; void main(){u=position.xy*2.; vec4 c=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.); float s=length(modelMatrix[0].xyz); gl_Position=projectionMatrix*(c+vec4(position.xy*s,0.,0.));}', fragmentShader: 'varying vec2 u; uniform float uK,uTime; uniform vec3 uC; void main(){float r=length(u),a=atan(u.y,u.x)+uTime*.5; float b=smoothstep(-.1,.35,cos(a*12.)); float b2=smoothstep(.2,.7,cos(a*12.+3.14-uTime)); float k=pow(max(1.-r,0.),1.3)*(b*.55+b2*.15)+exp(-r*r*7.)*.65; gl_FragColor=vec4(mix(uC,vec3(1.,.95,.8),.35)*k*uK,1.);}' })); m.renderOrder = 4; m.frustumCulled = false; return m; }
  mkHand() { const h = toy('hand'); h.k = h.kt = 0; h.visible = false; h.self(1); h.children.forEach(m => { m.receiveShadow = false; }); return h; }
  tickHand(dt, t) { const g = this.g, h = this.hand, ok = this.active && !this.zoom && !this.shown.length && !this.motes.length && g.buried.some(b => b.gi > .8) && this.idle > (this.dugVol > .3 ? 7 : 2.2) && !this.ptr.size && !(g.crab && g.crab.busy); h.kt = ok ? 1 : 0; if (ok && !h.tg) h.tg = g.buried.reduce((a, b) => !a || abs(b.x) + abs(b.z - 1) < abs(a.x) + abs(a.z - 1) ? b : a, null), h.t = 0; if (h.tg && !g.buried.includes(h.tg)) h.tg = null; h.k += (h.kt - h.k) * (1 - exp(-dt * 6)); h.visible = h.k > .02; if (!h.visible) { if (!ok) h.tg = null; return; } h.t = (h.t || 0) + dt; const b = h.tg; if (b) { const u = h.t % 3.0, on = u < 2.1, a = on ? sin(u / 2.1 * TAU * 1.5) : 0, px = b.x + a * .55, y = g.world.sand.y(px, b.z), up = on ? 0 : sin((u - 2.1) / .9 * PI) * .5; h.position.set(px, y + .02 + up, b.z + .10); h.rotation.set(-.55, .10 + a * .12, -.42 + a * .10); if (on && random() < dt * 16) g.fx.spark(px, y + .06, b.z, WHITE, 1, .35, .11, .5); } h.scale.setScalar(max(.001, .82 * easeOutBack(clamp(h.k)))); }
}
