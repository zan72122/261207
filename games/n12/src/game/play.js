// the voyage: load -> sail -> five islands -> night -> climax -> dawn -> home again
import * as THREE from 'three';
import { V3, toy, glow, add } from './kit.js';
import { G, lin } from './mats.js';
import { KINDS, ISLES, byId, world, isleH, dockD, outline, QUAY, PIER, SLOTS, CAP } from './shared.js';
import { HC } from './crew.js';
import { DECOS } from './ship.js';
import { sin, cos, PI, TAU, min, max, exp, lerp, rnd, clamp, abs, ss, hypot, atan2, damp, pick, floor, random } from './util.js';
const _a = new V3, _b = new V3, wrap = a => ((a + PI) % TAU + TAU) % TAU - PI, HOME = byId.home;
const quaySpot = i => { const row = i < 8 ? 2 : i < 16 ? 1 : 0, k = i % 8; return new V3(...world(HOME, (k - 3.5) * QUAY.dx, QUAY.y[row], QUAY.z[row] - .1)); };
const landSpots = [[-1.9, 5.2], [1.9, 5.2], [-3.2, 4.2], [3.2, 4.2], [-2.2, 3.2], [2.2, 3.2], [-4.3, 3.0], [4.3, 3.0], [-1.7, 1.9], [1.7, 1.9]];
const TOD = [0, .6, 1.3, 1.95, 2.5, 3.0];
export class Play {
  constructor(g) {
    this.g = g; this.st = 'none'; this.q = []; this.idle = 0; this.ptr = new Map; this.carried = new Set; this.home = byId.home; this.aboard = Array(CAP).fill(null); this.log = { deliv: [], visited: [] }; this.voyage = 0; this.tod = 0; this.camYaw = 0; this.ray = new THREE.Raycaster; this.nd = new THREE.Vector2; this.pl = new THREE.Plane(new V3(0, 1, 0), 0); this.goal = null; this.wait = []; this.rg = [];
    const s = g.world.scene; this.hand = toy('hand', { cast: false, refl: false }); this.hand.visible = false; this.hand.mats.forEach(m => { m.u.uSelf.value = 1; m.u.uFogK.value = 0; }); s.add(this.hand); this.hk = 0;
    this.rings = [...Array(7)].map((_, i) => { const r = toy('ring', { cast: false }); r.visible = false; s.add(r); r.i = i; return r; });
    this.stars = KINDS.map((K, i) => { const p = quaySpot(i), st = toy('medal', { cast: false, refl: false }); st.position.set(p.x, p.y - .30, p.z + .86); st.visible = false; s.add(st); return st; });
    this.gift = glow(1.6); this.gift.visible = false; s.add(this.gift);
    const cv = g.cv, on = (n, f) => cv.addEventListener(n, f, { passive: false }), xy = e => [e.clientX, e.clientY];
    on('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (_) { } g.audio.unlock(); this.down(e.pointerId, ...xy(e)); }); on('pointermove', e => this.move(e.pointerId, ...xy(e))); for (const n of ['pointerup', 'pointercancel']) on(n, e => { g.audio.unlock(); this.up(e.pointerId, n === 'pointercancel'); });
    for (const n of ['touchstart', 'touchmove', 'touchend', 'contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
  }
  later(d, f) { this.q.push([d, f]); }
  get crew() { return this.aboard.filter(Boolean); }
  get n() { return this.crew.length; }
  // ---------- home: load the ship
  begin(first) {
    const g = this.g, s = g.ship; this.st = 'home'; this.q.length = 0; this.log = { deliv: [], visited: [] }; this.aboard.fill(null); this.left = false; this.goal = null; this.nAuto = 0; for (const k in g.pool) { g.pool[k].on = false; g.pool[k].gT = 0; }
    this.quay = KINDS.map((K, i) => { const r = g.riderFor(i); r.on = true; r.place(null, quaySpot(i), 0, 1); r.at = 'quay'; r.lively = 1; r.look = null; r.faceCam = 1.0; return r; }); KINDS.forEach((K, i) => this.stars[i].visible = this.carried.has(i));
    s.clearBulbs(); s.clearPennants(); s.W = 0; s.list = 0; s.gk = 1; s.cabin.gl(1); s.hull.gl(1); s.still = true; for (const id in g.world.isl) { const q = g.world.isl[id]; q.halo.visible = false; q.m.gl(id === 'light' ? .3 : 1); q.got = 0; } g.world.lamps = {}; g.world.beamK = 0; G.uScroll.value.set(0, 0); G.uSea.value = .42; this.tod = 0; g.world.setTod(0); g.audio.mode = 'calm'; g.audio.lv = 0;
    const [x, , z] = world(HOME, 0, 0, dockD(HOME)); s.ry = -PI / 2; s.z = z; s.upT = 0; if (first) { s.x = x; s.spd = 0; s.up = 0; g.cam.cut('home0'); g.cam.to('home', 3.2); } else { s.x = x - 19; s.up = 1; s.spd = 5; this.glide = { t: 0, d: 4.6, x0: x - 19, x1: x }; g.cam.cut('home0'); g.cam.to('home', 4.2); this.later(4.4, () => { this.quay.forEach((r, i) => r.cheer(rnd(.6, 1))); g.audio.bellRing(.6); }); } this.idle = first ? 0 : -3;
  }
  freeSlot() { return this.aboard.findIndex(a => !a); }
  recount() { const s = this.g.ship; s.W = 0; s.list = 0; this.aboard.forEach((r, i) => { if (r) { s.W += r.K.w; s.list += r.K.w * SLOTS[i][0]; } }); }
  board(r, from) {
    const g = this.g, s = g.ship, i = this.freeSlot(); if (i < 0 || r.busy) return false; this.aboard[i] = r; r.at = 'ship'; r.slot = i; r.gT = 0; r.look = null; g.audio.hop(); const p = s.slotAnchor(i);
    r.hop(s.b, p, s.slotYaw(i), { d: .78, h: 2.3, flip: random() < .22 ? 1 : 0, cb: () => { this.recount(); s.bump(p.x, p.z, .55 + .45 * r.K.w); g.audio.land(r.K, this.n); this.wring(s.x, s.z, r.c); const w = s.local(p, _a); g.fx.spark(w.x, w.y + .2, w.z, r.c, 10, 1.3, .17, .7, .6); r.faceCam = 1.25; for (const o of this.crew) if (o !== r && random() < .35) o.squash(.35); } }); return true;
  }
  unboard(r, p, ry, at, cb) { const g = this.g, i = this.aboard.indexOf(r); if (i >= 0) this.aboard[i] = null; r.at = at; r.gT = 0; g.audio.hop(); const s = g.ship, q = s.slotAnchor(max(i, 0)); s.vy += .5 * r.K.w; s.vr += q.x * r.K.w * .5; this.recount(); r.hop(null, p, ry, { d: .85, h: 2.4, cb }); }
  depart() {
    if (this.st !== 'home' && this.st !== 'port' || this.leaving) return; const g = this.g, s = g.ship; this.leaving = true; this.idle = 0; this.hk = 0; s.bellGlow = 0; s.ring(1.2); g.audio.bellRing(1); this.crew.forEach((r, i) => this.later(.1 + i * .07, () => r.cheer(.9))); const from = this.st;
    this.later(.55, () => { s.upT = 1; g.audio.sailUp(); }); this.later(1.3, () => { g.audio.horn(.8); (from === 'home' ? this.quay.filter(r => r.at === 'quay') : this.stay || []).forEach((r, i) => this.later(i * .05, () => r.cheer(1))); });
    this.later(2.0, () => { this.leaving = false; s.still = false; this.wait.forEach(r => { if (r.at === 'wait') r.at = 'gone'; }); const left = DECOS.filter(d => !this.log.visited.includes(d)); if (left.length) { this.st = 'sail'; this.goal = this.nearest(left); this.hold = 0; this.sailT = 0; s.spd = .6; g.cam.to('sail', 3.4); this.camYaw = s.ry; g.audio.mode = 'sail'; this.layRings(); } else this.dusk(); });
  }
  // ---------- sail: a real sea to steer over
  nearest(left) { const s = this.g.ship, f = s.forward(_a); let b = left[0], bd = 1e9; for (const id of left) { const [x, , z] = world(byId[id], 0, 0, dockD(byId[id])), dx = x - s.x, dz = z - s.z, d = hypot(dx, dz), c = (dx * f.x + dz * f.z) / d, q = d * (1.35 - .35 * c); if (q < bd) { bd = q; b = id; } } return b; }
  layRings() { const s = this.g.ship, I = byId[this.goal], [ex, , ez] = world(I, -8, 0, dockD(I) + 2.5), pts = this.rings.length; let x = s.x, z = s.z, h = s.ry; for (let k = 0, d = 0; k < pts;) { const st = 1.0; h += clamp(this.turnTo(x, z, h, this.steer(x, z, h, ex, ez)), -.16, .16); x -= sin(h) * st; z -= cos(h) * st; d += st; if (d >= 7.5 + k * 3.6) { const r = this.rings[k]; r.position.set(x, 0, z); r.visible = true; r.got = 0; r.sc = 0; k++; } if (d > 90) break; } this.rn = 0; }
  // heading toward (tx,tz) that curls around islands in the way
  steer(x, z, h, tx, tz) { let want = atan2(-(tx - x), -(tz - z)); const D = hypot(tx - x, tz - z); let best = null; for (const I of ISLES) { const dx = I.x - x, dz = I.z - z, d = hypot(dx, dz), R = I.R + 3.6; if (d > R + 16 || d < .1) continue; const fx = -sin(want), fz = -cos(want), al = dx * fx + dz * fz, la = dx * fz - dz * fx; if (al < -1 || al > D + 1) continue; if (abs(la) < R) { const q = d <= R ? PI / 2 + (R - d) * .12 : Math.asin(min(1, R / d)), base = atan2(-dx, -dz), c1 = base + q, c2 = base - q, cur = abs(wrap(c1 - want)) < abs(wrap(c2 - want)) ? c1 : c2; if (!best || d < best[1]) best = [cur, d]; } } return best ? best[0] : want; }
  // which way round to turn: never through a nearby island
  turnTo(x, z, h, want) { let dh = wrap(want - h); for (const I of ISLES) { const dx = I.x - x, dz = I.z - z, d = hypot(dx, dz); if (d > I.R + 11) continue; const b = wrap(atan2(-dx, -dz) - h); if (b * dh > 0 && abs(b) < abs(dh)) return dh - Math.sign(dh) * TAU; } return dh; }
  sail(dt, t) {
    const g = this.g, s = g.ship; this.sailT += dt; const left = DECOS.filter(d => !this.log.visited.includes(d)); let want, I = byId[this.goal]; const near = left.find(id => { const [x, , z] = world(byId[id], 0, 0, dockD(byId[id])); return hypot(x - s.x, z - s.z) < 11.5 || hypot(byId[id].x - s.x, byId[id].z - s.z) < byId[id].R + 6.5; });
    if (this.aim && this.sailT > .8) { this.hold = 2.2; want = this.steer(s.x, s.z, s.ry, this.aim.x, this.aim.z); } else if ((this.hold -= dt) > 0 && this.lastWant !== undefined) { const f = 30; want = this.steer(s.x, s.z, s.ry, s.x - sin(this.lastWant) * f, s.z - cos(this.lastWant) * f); if (this.hold - dt <= 0) this.goal = this.nearest(left); } else { const [ex, , ez] = world(I, -8, 0, dockD(I) + 2.5); want = this.steer(s.x, s.z, s.ry, ex, ez); }
    if (s.z > 92) want = 0; if (s.z < -78) want = PI; if (abs(s.x) > 52) want = s.x > 0 ? PI / 2 : -PI / 2; this.lastWant = want; const dh = this.turnTo(s.x, s.z, s.ry, want), tr = clamp(dh * 1.6, -.95, .95); s.turn = damp(s.turn, tr, 2.6, dt); s.ry = wrap(s.ry + s.turn * dt); s.spd = damp(s.spd, 5.0, .8, dt); s.x -= sin(s.ry) * s.spd * dt; s.z -= cos(s.ry) * s.spd * dt;
    for (const I of ISLES) { const dx = s.x - I.x, dz = s.z - I.z, d = hypot(dx, dz), R = I.R + 3.5; if (d < R) { s.x += dx / d * (R - d) * min(1, dt * 4); s.z += dz / d * (R - d) * min(1, dt * 4); } }
    for (const r of this.rings) if (r.visible && !r.got && hypot(r.position.x - s.x, r.position.z - s.z) < 2.6) this.ring(r); if (near && this.sailT > 3) this.dock(near);
  }
  ring(r) { r.got = 1; this.g.audio.buoy(this.rn++); this.g.fx.spark(r.position.x, .5, r.position.z, HC[r.i % 8], 18, 2, .2, 1, .9); this.g.water.ripple(r.position.x, r.position.z, .7, .16); this.g.water.paint(r.position.x, r.position.z, 1.2, 1, .8, .5, .3, .35); const c = this.crew; if (c.length) c[this.rn % c.length].cheer(1); this.g.ship.ring(.3); }
  dock(id) {
    const g = this.g, s = g.ship, I = byId[id]; this.st = 'dock'; this.isle = id; const [x, , z] = world(I, 0, 0, dockD(I)), hx = cos(I.ry), hz = -sin(I.ry), f = s.forward(new V3), D = hypot(x - s.x, z - s.z), k = max(9, D * 1.1); this.path = { t: 0, a: [s.x, s.z], b: [x, z], va: [f.x * k, f.z * k], vb: [hx * k * .9, hz * k * .9], ry0: s.ry, ry1: I.ry - PI / 2, L: D, d: max(3.6, D / 3.2), v0: s.spd }; this.rings.forEach(r => { r.got ||= 2; }); g.cam.to('port', this.path.d + .8); this.setupPort(id); this.later(.4, () => { g.audio.bellRing(.7); this.crew.forEach((r, i) => { if (r.want) this.later(i * .12, () => { r.look = new V3(I.x, 1, I.z); r.cheer(1); }); }); }); s.ring(.8);
  }
  docking(dt) { const p = this.path, s = this.g.ship; p.t += dt; const u0 = clamp(p.t / p.d), u = u0 * (2 - u0) * .35 + u0 * u0 * (3 - 2 * u0) * .65, u2 = u * u, u3 = u2 * u, h = (a, b, va, vb) => (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * va + (-2 * u3 + 3 * u2) * b + (u3 - u2) * vb, nx = h(p.a[0], p.b[0], p.va[0], p.vb[0]), nz = h(p.a[1], p.b[1], p.va[1], p.vb[1]), dx = nx - s.x, dz = nz - s.z, v = hypot(dx, dz) / max(dt, .001); let want = v > .4 ? atan2(-dx, -dz) : p.ry1; want = p.ry1 + wrap(want - p.ry1) * (1 - ss(.72, 1, u0)); const dh = wrap(want - s.ry); s.turn = damp(s.turn, clamp(dh * 2, -.8, .8), 4, dt); s.ry = wrap(s.ry + dh * (1 - exp(-dt * 3.5))); s.x = nx; s.z = nz; s.spd = damp(s.spd, min(v, 6), 5, dt); if (u0 > .45) s.upT = 0; if (u0 >= 1) { s.spd = 0; s.turn = 0; s.still = true; s.ry = p.ry1; return true; } return false; }
  // ---------- port
  setupPort(id) {
    const g = this.g, I = byId[id], vis = this.log.visited, left = DECOS.filter(d => !vis.includes(d) && d !== id), crew = this.crew; let off = crew.filter(r => r.K.home === id).slice(0, 4); const pool = crew.filter(r => !off.includes(r)).sort((a, b) => (left.includes(a.K.home) ? 1 : 0) - (left.includes(b.K.home) ? 1 : 0) || random() - .5), need = min(2, crew.length - 1); while (off.length < need && pool.length) off.push(pool.shift()); if (off.length >= crew.length && off.length > 1) off.pop(); crew.forEach(r => r.want = off.includes(r)); this.off = off;
    const used = new Set([...crew.map(r => r.i), ...this.log.deliv.map(d => d.i)]), c = KINDS.filter(K => !used.has(K.i)).sort((a, b) => { const v = K => (K.home === id ? 2 : left.includes(K.home) ? 0 : left.length ? 1 : 0); return v(a) - v(b) || random() - .5; }), free = CAP - crew.length + off.length, nb = min(crew.length < 4 ? 3 : 2, free, c.length); const qz = outline(I, 0) + PIER.len - .72, xs = nb === 3 ? [-2.3, 0, 2.3] : [-1.75, 1.75];
    this.wait = c.slice(0, nb).map((K, k) => { const r = g.riderFor(K.i); r.on = true; r.place(null, new V3(...world(I, xs[k], PIER.y, qz)), I.ry, 1); r.at = 'wait'; r.gT = 0; r.look = null; r.faceCam = 1.0; r.lively = 1; r.next = rnd(.5, 1.5); return r; }); this.stay = [];
  }
  openPort() { this.st = 'port'; this.pt = 0; this.idle = 0; this.gave = false; this.g.audio.mode = 'calm'; this.off.forEach(r => { r.gT = .8; r.look = null; }); this.wait.forEach(r => r.gT = .5); }
  land(r) { // someone goes ashore: this is a delivery
    const g = this.g, s = g.ship, id = this.isle, I = byId[id], k = this.stay.length, [lx, lz] = landSpots[k % landSpots.length], p = new V3(...world(I, lx, isleH(I, lx, lz), lz)); r.want = false; this.stay.push(r); this.log.deliv.push({ i: r.i, isle: id }); const b = s.addBulb(r.K.h); this.unboard(r, p, I.ry, 'isle', () => { g.fx.spark(p.x, p.y + .6, p.z, r.c, 22, 1.8, .2, 1, .8); g.audio.voice(r.K, 1); r.cheer(1); r.faceCam = 1; if (b >= 0) { s.onT[b] = .16; g.audio.bulb(r.K); const w = s.local(s.bp[b], _a); g.fx.spark(w.x, w.y, w.z, r.c, 8, .8, .15, .8, .2); } this.fin(r); }); this.carried.add(r.i);
  }
  fin(r) { const d = this.g.climax.pod[this.log.deliv.length % 4], s = this.g.ship; if (!d) return; const f = s.forward(_a); d.on = true; d.c.copy(r.c); d.r = null; d.dep = d.depT = -1.3; d.p.set(s.x - f.x * 5 - f.z * 2.6, -1.3, s.z - f.z * 5 + f.x * 2.6); d.st.set(2.8, 0, 3); d.jump(2.3, 1.3); d.cb = k => this.g.audio.splash(k ? .8 : .5); }
  give() { // the island's present: a light from the island becomes part of the ship
    if (this.gave) return; this.gave = true; const g = this.g, s = g.ship, id = this.isle, I = byId[id], vi = this.log.visited.length; this.log.visited.push(id); const lv = min(this.voyage, 1), from = new V3(...world(I, 0, isleH(I, 0, 1) + 3.2, 1)); const to = { palm: [0, 1.2, 0], snow: [0, 5.4, -.17], mead: [0, 1.6, 0], mush: [0, 1.4, .5], volc: [0, 1.4, -3.4] }[id], t2 = lv ? { palm: [0, 2.9, 2.1], snow: [0, 1.4, -3.6], mead: [0, 4.7, .6], mush: [0, 2, -.2], volc: [0, 3.9, 3.6] }[id] : to; this.gf = { t: 0, from, to: new V3(...t2), id, lv, vi }; this.gift.visible = true; this.gift.u.uC.value.set(I.c); g.audio.touch && g.audio.answer(vi); g.cam.to('gift', 1.8); this.stay.forEach((r, i) => this.later(i * .1, () => r.cheer(1)));
  }
  giving(dt, t) { const f = this.gf, g = this.g, s = g.ship; f.t += dt; const u = clamp((f.t - .5) / 1.5), e = u * u * (3 - 2 * u), w = s.local(f.to, _b); this.gift.position.lerpVectors(f.from, w, e); this.gift.position.y += 3.2 * 4 * e * (1 - e) * .5; this.gift.scale.setScalar(1.4 + .5 * sin(t * 9) + ss(0, .5, f.t) * 1.2); if (random() < dt * 40) g.fx.spark(this.gift.position.x, this.gift.position.y, this.gift.position.z, lin(byId[f.id].c), 1, .5, .2, .9, .1); if (u >= 1) { this.gift.visible = false; s.setDeco(f.id, f.lv, true); s.setPennant(f.vi, byId[f.id].c); g.audio.deco(); g.flash(.10); g.fx.spark(w.x, w.y, w.z, lin(byId[f.id].c), 46, 3.2, .24, 1.3, .5); s.vr += .25; this.crew.forEach((r, i) => this.later(i * .06, () => r.cheer(1.1))); g.audio.lv = this.log.visited.length; g.save(); g.world.isl[f.id].got = 1; this.gf = null; this.later(1.6, () => { g.cam.to('port', 2); s.bellGlow = 1; this.idle = 0; }); } }
  // ---------- weight brings calm: the more is aboard, the stiller the sea around the ship
  calm(dt, S) {
    const g = this.g, s = g.ship, L = clamp(this.n / 9), hm = S === 'home', c = G.uCalm.value; this.ck = damp(this.ck || 0, S === 'dusk' || S === 'sail' ? 0 : (hm ? .82 : .5) * L, 1.6, dt); c.set(s.x, s.z, 2.2 + 5.5 * L, this.ck); if (S !== 'dusk') g.rough = damp(g.rough ?? 1, 1 - .65 * this.ck, 2, dt);
    for (const R of this.rg) { R.r += dt * (3.0 + R.r * .1); } this.rg = this.rg.filter(R => R.r < 14); G.uRing.value.forEach((u, i) => { const R = this.rg[i]; if (R) { u.set(R.x, R.z, R.r, .8 * min(1, R.r * 2) * (1 - ss(8, 14, R.r))); G.uRingC.value[i].set(R.c.r, R.c.g, R.c.b); } else u.w = 0; });
  }
  wring(x, z, c) { if (this.rg.length > 5) this.rg.shift(); this.rg.push({ x, z, r: .2, c }); }
  // ---------- night falls
  dusk() { const g = this.g, s = g.ship; this.st = 'dusk'; this.dt0 = 0; g.audio.mode = 'hush'; g.cam.to('dusk', 3.2); this.later(4.6, () => { this.st = 'climax'; this.wait.forEach(r => { if (r.at === 'gone') r.on = false; }); this.log.aboard = this.crew; for (const k in g.pool) if (!this.log.aboard.includes(g.pool[k])) g.pool[k].on = false; g.climax.start(this.log); }); }
  // ---------- the hand
  screen(p, o = _a) { o.copy(p).project(this.g.world.cam); return [(o.x * .5 + .5) * this.g.w, (-o.y * .5 + .5) * this.g.h, o.z]; }
  sea(x, y) { this.nd.set(x / this.g.w * 2 - 1, -(y / this.g.h) * 2 + 1); this.ray.setFromCamera(this.nd, this.g.world.cam); const p = this.ray.ray.intersectPlane(this.pl, new V3); return p && p.distanceTo(this.ray.ray.origin) < 160 ? p : null; }
  hit(x, y) { // nearest toy under the finger, generous
    let b = null, bd = 1e9; const c = this.g.world.cam, px = this.g.h / (2 * Math.tan(c.fov * PI / 360)); for (const k in this.g.pool) { const r = this.g.pool[k]; if (!r.on || r.busy || r.drag || r.at === 'gone') continue; _b.copy(r.pos); _b.y += .55 * r.a.s; const dst = _b.distanceTo(c.position), R = max(30, .72 * r.a.s * px / dst), [sx, sy, z] = this.screen(_b); if (z > 1) continue; const d = hypot(sx - x, (sy - y) * .85); if (d < R) { const q = d + dst * 1.2; if (q < bd) { bd = q; b = r; } } } return b; }
  onShip(x, y, k = 1) { const s = this.g.ship, L = [[0, .6, -2.4], [0, .6, 0], [0, .6, 2.2], [0, 2.6, .4], [0, 3.8, .2]]; const px = this.g.h / (2 * Math.tan(this.g.world.cam.fov * PI / 360)); return L.some(p => { const w = s.local(_b.set(...p), new V3), d = w.distanceTo(this.g.world.cam.position), [sx, sy, z] = this.screen(w); return z < 1 && hypot(sx - x, sy - y) < 1.5 * k * px / d; }); }
  down(id, x, y) {
    this.idle = 0; const g = this.g, P = { x, y, x0: x, y0: y, t: g.time, r: null, moved: 0 }; this.ptr.set(id, P); const S = this.st; if (S === 'climax') { const r = this.hit(x, y); if (r) { P.r = r; g.climax.touch(r); return; } const p = this.sea(x, y); P.sea = !!p; if (p) { P.last = p; g.climax.tap(p); } return; }
    const r = this.hit(x, y); if (r) { P.r = r; r.sv += 2; return; } if (this.onShip(x, y)) { P.ship = true; if (S === 'home' || S === 'port') { g.ship.ring(.5); } return; } const p = this.sea(x, y); if (p) { P.sea = true; P.last = p; g.water.ripple(p.x, p.z, .5, -.2); g.water.paint(p.x, p.z, .8, .5, .7, .8, .35, .35); g.audio.plip(x / g.w); if (S === 'sail') { this.aim = p; this.ptrAim = id; } const near = this.rings.find(q => q.visible && !q.got && hypot(q.position.x - p.x, q.position.z - p.z) < 1.6); if (near) { near.sc2 = 1; } }
  }
  move(id, x, y) {
    const P = this.ptr.get(id); if (!P) return; this.idle = 0; const g = this.g, d = hypot(x - P.x, y - P.y); P.moved = max(P.moved, hypot(x - P.x0, y - P.y0)); P.x = x; P.y = y; const S = this.st;
    if (S === 'climax') { if (P.sea) { const p = this.sea(x, y); if (p && P.last) { const D = p.distanceTo(P.last), n = clamp(floor(D / .4), 0, 8); if (n) { for (let i = 1; i <= n; i++) g.climax.drag(_a.copy(P.last).lerp(p, i / n), D); P.last = p; if (random() < .35) g.audio.paint(x / g.w); } } } return; }
    if (P.r && !P.r.drag && P.moved > 16 && (S === 'home' && (P.r.at === 'quay' || P.r.at === 'ship') || S === 'port' && (P.r.at === 'wait' || P.r.at === 'ship')) && !this.leaving) { const r = P.r; r.drag = true; r.from = { at: r.at, a: { ...r.a } }; if (r.at === 'ship') { const i = this.aboard.indexOf(r); this.aboard[i] = null; r.slot0 = i; this.recount(); g.ship.vy += .4; } r.gT = .3; r.lively = 0; g.audio.step1(r.K); }
    if (P.r?.drag) { this.dragTo(P); return; } if (P.sea) { const p = this.sea(x, y); if (p) { if (S === 'sail' && this.ptrAim === id) this.aim = p; const D = p.distanceTo(P.last); if (D > .5) { g.water.ripple(p.x, p.z, .35, -.09); g.water.paint(p.x, p.z, .45, .25, .45, .55, .35); P.last = p; } } }
  }
  dragTo(P) { const r = P.r, c = this.g.world.cam, s = this.g.ship; this.nd.set(P.x / this.g.w * 2 - 1, -(P.y / this.g.h) * 2 + 1); this.ray.setFromCamera(this.nd, c); const n = c.getWorldDirection(_a).negate(), o = _b.set(s.x, 1.6, s.z); const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(n, o), p = this.ray.ray.intersectPlane(pl, new V3); if (!p) return; p.y = max(p.y - .5, .25); r.a = { o: null, p, ry: r.a.ry * 0, s: 1.06 }; r.h = null; }
  up(id, cancel) {
    const P = this.ptr.get(id); if (!P) return; this.ptr.delete(id); if (this.ptrAim === id) { this.aim = null; this.ptrAim = -1; } const r = P.r, S = this.st, g = this.g; if (S === 'climax') return;
    if (r?.drag) { r.drag = false; r.lively = 1; const f = r.from, over = this.onShip(P.x, P.y, 1.25); if (over && !this.leaving && this.freeSlot() >= 0) { if (f.at === 'ship') { r.at = 'x'; } this.board(r); } else if (f.at === 'ship' && S === 'port') { r.at = 'ship'; this.land(r); } else this.back(r); return; }
    if (r && P.moved < 40 && !cancel) this.tap(r); else if (P.ship && !cancel) this.tapShip();
  }
  back(r) { if (this.st === 'home') { r.at = 'quay'; r.hop(null, quaySpot(r.i), 0, { d: .7, h: 1.4, cb: () => this.g.audio.step1(r.K) }); } else if (r.from.at === 'wait') { r.at = 'wait'; r.hop(null, r.from.a.p, r.from.a.ry, { d: .7, h: 1.4 }); } }
  tap(r) {
    const g = this.g, S = this.st; if (S === 'home' && !this.leaving) { if (r.at === 'quay') { if (!this.board(r)) { r.cheer(1); g.audio.voice(r.K, .8); this.nudge(); } return; } if (r.at === 'ship') { this.unboard(r, quaySpot(r.i), 0, 'quay', () => { g.audio.step1(r.K); }); return; } }
    if (S === 'port' && !this.gf && !this.leaving) { if (r.at === 'ship' && (r.want || (this.n > 1 && !this.gave))) { this.land(r); return; } if (r.at === 'wait' && this.board(r)) return; }
    r.cheer(1.15); g.audio.voice(r.K, 1); g.fx.spark(r.pos.x, r.pos.y + 1.1, r.pos.z, r.c, 9, 1.1, .16, .8, .9);
  }
  nudge() { const s = this.g.ship; s.ring(.8); this.g.audio.bellRing(.5); }
  tapShip() { const s = this.g.ship; if (this.st === 'home') { if (this.n >= 2) this.depart(); else { s.ring(1); s.vr += .3; this.g.audio.bellRing(.5); } } else if (this.st === 'port' && !this.gf && !this.leaving) { if (this.gave) this.depart(); else { s.ring(1); this.g.audio.bellRing(.6); if (!this.off.some(r => r.at === 'ship' && r.want)) this.give(); } } else { s.ring(1.2); this.g.audio.bellRing(.8); this.crew.forEach((r, i) => this.later(i * .05, () => r.cheer(.7))); } }
  point(o, on) { this.hT = on ? o : null; }
  // ---------- every frame
  update(dt, t) {
    const g = this.g, s = g.ship, w = g.world; if (this.st === 'none' || this.st === 'view') return; const Q = this.q; this.q = []; for (const e of Q) { e[0] -= dt; if (e[0] <= 0) e[1](); else this.q.push(e); } if (!this.ptr.size) this.idle += dt; const S = this.st; let tgt = null;
    if (S === 'home') {
      if (this.glide) { const q = this.glide; q.t += dt; const u = clamp(q.t / q.d), e = 1 - (1 - u) ** 2.4; const nx = lerp(q.x0, q.x1, e); s.spd = damp(s.spd, (nx - s.x) / max(dt, .001), 6, dt); s.x = nx; if (u > .35) s.upT = 0; if (u >= 1) { this.glide = null; s.spd = 0; } }
      const n = this.n; s.bellGlow = damp(s.bellGlow, n >= 4 && !this.leaving ? 1 : 0, 3, dt); if (!this.leaving) if (!this.glide) s.upT = 0; g.audio.lv = 0;
      if (!this.leaving) { if (n >= CAP && !this.crew.some(r => r.busy)) { if ((this.fullT = (this.fullT || 0) + dt) > 2.2) { this.fullT = 0; this.depart(); } } else this.fullT = 0; if (this.idle > 9 && n < 8 && !this.glide) { this.nAuto = (this.nAuto || 0) - dt; if (this.nAuto < 0) { this.nAuto = 2.6; const c = this.quay.filter(r => r.at === 'quay' && !r.busy); if (c.length) this.board(pick(c)); } } if (this.idle > 9 && n >= 8) { if (this.idle > 13) this.depart(); }
        if (this.idle > 4.5 && this.idle < 9 && n < 4 && !this.glide) tgt = this.quay.filter(r => r.at === 'quay')[(n * 5 + 11) % max(1, 24 - n)]?.pos; else if (n >= 4 && this.idle > 5 && this.idle < 12) tgt = s.local(_b.set(0, 1.45, -2.72), new V3); }
    }
    if (S === 'sail') this.sail(dt, t); if (S === 'dock' && this.docking(dt)) this.openPort();
    if (S === 'port') {
      this.pt += dt; for (const r of this.off) if (r.at === 'ship' && r.want && !r.busy && (r.nj = (r.nj || rnd(1)) - dt) < 0) { r.nj = rnd(.9, 1.5); r.cheer(.9); } for (const r of this.wait) if (r.at === 'wait' && !r.busy && (r.nj = (r.nj || rnd(1)) - dt) < 0) { r.nj = rnd(1.2, 2); r.cheer(.7); }
      if (this.gf) this.giving(dt, t); else if (!this.gave) { const todo = [...this.off.filter(r => r.at === 'ship' && r.want), ...this.wait.filter(r => r.at === 'wait')], busy = [...this.stay, ...this.crew].some(r => r.busy); if (this.idle > 5.5) { if ((this.pa = (this.pa || 0) - dt) < 0 && !busy) { this.pa = 1.5; const r = todo[0]; if (r) r.at === 'ship' ? this.land(r) : this.board(r) || (r.at = 'isle'); } } if (this.idle > 2.6 && todo[0] && this.idle < 5.5) tgt = todo[0].pos; if (!todo.length && !busy && this.pt > 2 && !this.ptr.size) { if ((this.gw = (this.gw || 0) + dt) > .8) { this.gw = 0; this.give(); } } else this.gw = 0; } else if (!this.leaving && s.bellGlow > .5) { if (this.idle > 1.8) tgt = s.local(_b.set(0, 1.45, -2.72), new V3); if (this.idle > 4.2) this.depart(); }
    }
    if (S === 'dusk') { this.dt0 += dt; s.spd = damp(s.spd, 4.2, 1, dt); const h = wrap(0 - s.ry); s.turn = damp(s.turn, clamp(h, -.5, .5), 2, dt); s.ry = wrap(s.ry + s.turn * dt); s.x -= sin(s.ry) * s.spd * dt; s.z -= cos(s.ry) * s.spd * dt; this.tod = damp(this.tod, 4, 1.1, dt); w.setTod(this.tod); G.uSea.value = damp(G.uSea.value, 2.1, .6, dt); g.rough = damp(g.rough ?? 1, 1.35, .7, dt); s.rock = damp(s.rock, 1, .6, dt); }
    if (S !== 'climax') this.calm(dt, S);
    if (S === 'home' || S === 'sail' || S === 'dock' || S === 'port') { const v = this.log.visited.length, tt = TOD[min(5, v)] + (S === 'sail' || S === 'dock' ? .3 : 0); this.tod = damp(this.tod, tt, .35, dt); w.setTod(this.tod); G.uSea.value = damp(G.uSea.value, S === 'sail' ? 1 : .5, .8, dt); { const I = S === 'home' ? HOME : (S === 'port' || S === 'dock') ? byId[this.isle] : null, k = I ? .42 : 0; w.focus.set(damp(w.focus.x, I ? lerp(s.x, I.x, k) : s.x, 3, dt), 0, damp(w.focus.z, I ? lerp(s.z, I.z, k) : s.z, 3, dt)); w.shR = 16; } for (const id of this.log.visited) w.isl[id].got; }
    if (S !== 'climax') { for (const d of g.climax.pod) if (d.on) { d.update(dt, t, s, g.fx, g.water, 0); if (S !== 'port' && S !== 'sail' && S !== 'dock' && !d.leap) d.on = false; } w.gc.x = damp(w.gc.x, s.x, .8, dt); w.gc.z = damp(w.gc.z, s.z - (S === 'home' ? 9 : S === 'port' || S === 'dock' ? 6 : 0), .8, dt); }
    if (S === 'sail') { this.finT = (this.finT || 6) - dt; if (this.finT < 0 && this.log.deliv.length) { this.finT = rnd(4, 7); const D = this.log.deliv, k = D.length, m = min(4, k); for (let i = 0; i < m; i++) { const d = g.climax.pod[i], q = i % 2 ? 1 : -1; d.on = true; d.c.copy(HC[KINDS[D[k - 1 - i].i].h]); d.r = null; d.depT = -1.35; d.st.set(q * (3.2 + i * .5), 0, 2.2 + i * .8); if (!d.leap) { const c = cos(s.ry), n = sin(s.ry); d.p.set(s.x + d.st.x * c + 5 * n, -1.35, s.z - d.st.x * n + 5 * c); d.dep = -1.35; this.later(.3 + i * .35, () => d.jump(rnd(2.1, 2.6), 1.2)); } } } }
    this.camYaw += wrap(s.ry - this.camYaw) * (1 - exp(-dt * 1.3));
    for (const r of this.rings) if (r.visible) { r.sc = damp(r.sc, r.got ? 0 : 1, r.got ? 5 : 3, dt); r.scale.setScalar(max(.001, r.sc * (1 + .3 * (r.sc2 || 0)))); if (r.sc2) r.sc2 = max(0, r.sc2 - dt * 2); r.position.y = g.water.height(r.position.x, r.position.z, t) + .06; r.rotation.set(.12 * sin(t * 1.6 + r.i), t * .3 + r.i, .12 * cos(t * 1.4 + r.i)); if (r.got && r.sc < .02) r.visible = false; }
    for (const st of this.stars) if (st.visible) st.rotation.z = .08 * sin(t * 1.4 + st.position.x);
    if (g.fade && S !== 'climax') g.fade = max(0, g.fade - dt * .8);
    // pointing hand
    this.hk = damp(this.hk, tgt ? 1 : 0, tgt ? 4 : 8, dt); const h = this.hand; h.visible = this.hk > .03; if (h.visible) { if (tgt) (this.hp ||= new V3).copy(tgt); const c = g.world.cam, d = c.position.distanceTo(this.hp), k = d * .055, bob = max(0, sin(t * 4.2)) ** 2; h.quaternion.copy(c.quaternion); _a.set(.35 + .25 * bob, .62 + .55 * bob, 1.6).multiplyScalar(k).applyQuaternion(c.quaternion); h.position.copy(this.hp).add(_a); h.position.y += .5; h.scale.setScalar(k * this.hk); }
  }
  data() { return { v: this.voyage, c: [...this.carried] }; }
  restore(s) { this.voyage = s.v | 0; (s.c || []).forEach(i => { if (KINDS[i]) this.carried.add(i); }); if (this.voyage > 0) DECOS.forEach(d => this.g.ship.setDeco(d, 0, true, true)); if (this.voyage > 1) DECOS.forEach(d => this.g.ship.setDeco(d, 1, true, true)); }
  finish() { this.voyage++; this.g.save(); }
  again() { this.begin(false); }
  state() { return { st: this.st, voyage: this.voyage, aboard: this.crew.map(r => r.K.n), deliv: this.log.deliv.length, visited: this.log.visited.slice(), carried: this.carried.size, isle: this.isle, goal: this.goal, W: +this.g.ship.W.toFixed(1), y: +this.g.ship.y.toFixed(3), cl: this.g.climax.on ? +this.g.climax.t.toFixed(1) : -1 }; }
}
