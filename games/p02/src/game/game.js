// ゲーム本体。step(dt) は描画なしでも進む（自動照合と計測に使う）
import * as THREE from 'three';
import { U } from '../engine/shading.js';
import { Princess } from './princess.js';
import { Nav, wallT } from './nav.js';
import { Cam, Input } from './camera.js';
import { Fx, MOTE, RING, SPARK } from './fx.js';
import { Sound } from './sound.js';
import { Birds, GUIDE } from './birds.js';
import { Critters } from './critters.js';
import { Things } from './things.js';
import { Story, V, polar, smooth, clamp, HOUR, SPOT, AREAS, COUNT } from './story.js';
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), KEY = 'soratobu-p02';

class Hero { // 姫の足どり
  constructor(G) { this.G = G; this.path = []; this.v = 0; this.cb = null; this.face = null; this.t = 0; }
  stop() { this.path = []; this.cb = null; }
  go(x, z, cb, face) { const P = this.G.princess.pos, p = this.G.nav.path(P.x, P.z, x, z); this.face = null; if (!p) { this.path = []; cb?.(); return false; } let L = 0, a = [P.x, P.z]; for (const q of p) { L += Math.hypot(q[0] - a[0], q[1] - a[1]); a = q; } this.path = p; this.len = L; this.t = 0; const e = p[p.length - 1]; this.cb = Math.hypot(e[0] - x, e[1] - z) < 1.7 ? cb ?? null : null; /* 着けない所の物には触れない */ this.after = face ?? null; if (L < .12) this._end(); return true; }
  _end() { this.path = []; if (this.after) this.face = this.after; const c = this.cb; this.cb = null; if (c) { if (this.face) this.wait = { c, t: 0 }; else c(); } }
  update(dt) {
    const G = this.G, P = G.princess, p = P.pos; let want = 0; if (this.path.length) { this.t += dt; let rem = 0, a = [p.x, p.z]; for (const q of this.path) { rem += Math.hypot(q[0] - a[0], q[1] - a[1]); a = q; } const q = this.path[0], dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz), wy = Math.atan2(dx, dz), e = Math.atan2(Math.sin(wy - P.yaw), Math.cos(wy - P.yaw)); P.yaw += e * (1 - Math.exp(-dt * 9)); const top = this.len > 14 ? 3.3 : this.len > 6 ? 2.7 : 1.9; want = Math.min(top, Math.sqrt(2 * 3.2 * rem) + .25) * (Math.abs(e) > 1.2 ? .35 : 1); this.v = damp(this.v, want, 5, dt); const s = Math.min(d, this.v * dt); if (d > 1e-5) { p.x += dx / d * s; p.z += dz / d * s; } if (d - s < (this.path.length > 1 ? .10 : .02)) { this.path.shift(); if (!this.path.length) this._end(); } else if (this.t > this.len / 1.2 + 9) { p.x = a[0]; p.z = a[1]; this._end(); } }
    else { this.v = damp(this.v, 0, 11, dt); if (this.v < .03) this.v = 0; if (this.face) { const w = Math.atan2(this.face.x - p.x, this.face.z - p.z), e = Math.atan2(Math.sin(w - P.yaw), Math.cos(w - P.yaw)); P.yaw += e * (1 - Math.exp(-dt * 10)); if (this.wait) { this.wait.t += dt; if (Math.abs(e) < .45 || this.wait.t > .8) { const c = this.wait.c; this.wait = null; c(); } } else if (Math.abs(e) < .01) this.face = null; } }
    if (!this.path.length && !this.face && this.wait) { const c = this.wait.c; this.wait = null; c(); } p.y = damp(p.y, G.nav.height(p.x, p.z), 14, dt);
  }
}

export class Game {
  constructor({ R, sky, world, cast, canvas, headless }) {
    Object.assign(this, { R, sky, world, cast }); this.time = 0; this.timers = []; this.tweens = []; this.idle = 0; this.lift = 0; this.nightK = 0; this.wideWant = 0; this.title = true; this.fadeIn = 1; this.guideOn = 0; this.log = [];
    this.touch = Object.fromEntries(world.info.touches.map((t) => [t.id, t])); this.nav = new Nav(world); this.sound = new Sound(); this.fx = new Fx(R); this.princess = new Princess(world, cast); this.hero = new Hero(this); this.birdCenter = { x: 0, y: 0, z: 0, k: 1 }; this.guidePos = { x: 0, y: 2, z: 4, r: .6 }; this.birds = new Birds(this, Math.max(400, +(new URLSearchParams(location.search).get('cap') ?? 0))); this.critters = new Critters(this); this.story = new Story(this); this.things = new Things(this); this.cam = new Cam(this); this.handV = V();
    this.princess.pos.set(0, 0, 5.6); this.princess.yaw = Math.PI; this.princess.onStep = () => this._step(); for (const a of ['forest', 'sea', 'star']) { world.wakeU(a).value = 0; world.growU(a).value = 1; for (const k of [1, 2, 3]) this._g(a + '.' + k, 0); } world.nature.hallGrow.value = .35;
    this.setHour('morning'); this.story.lay(0); this.guide = this.birds.add(0, 1.5, 2.4, 3.5, 1, 1.22); this.birds.mode[this.guide] = GUIDE; for (let i = 0; i < 11; i++) world.nature.bloom[i].set(-99, 0); if (!headless) this.input = new Input(canvas, (x, y) => this.tap(x, y), (x, y) => this.drag(x, y)); this.load(); this._title();
  }
  // ---- 時間の道具 ----
  after(t, f) { this.timers.push({ t, f }); }
  tw(d, f, end) { this.tweens.push({ t: 0, d, f, end }); }
  pan(p) { const q = PV.copy(p).project(this.R.cam); return q.z > 1 ? 0 : clamp(q.x * .6, -.7, .7); }
  indoor() { const p = this.princess.pos; return Math.hypot(p.x, p.z) < 9.6; }
  handPos() { return this.handV; }
  onRing(i) { this.story.onRing(i); }
  // ---- 島の育ち ----
  _g(g, v) { // まだ生えていない物は描かない（縮めただけだと、遠くで点になって残る）
    const u = this.world.growU(g); u.value = v; if (!this.gOf) { this.gOf = new Map(); const all = new Set(Object.values(this.world.grow)); this.R.scene.traverse((o) => { const U = o.material?.uniforms; if (!U) return; const us = [...new Set(Object.values(U).filter((q) => all.has(q)))]; if (us.length === 1 && !o.name.includes('/')) (this.gOf.get(us[0]) ?? this.gOf.set(us[0], []).get(us[0])).push(o); }); }
    for (const o of this.world.groups[g] ?? []) o.visible = v > .004; for (const o of this.gOf.get(u) ?? []) o.visible = v > .03; }
  grown(a) { return this.world.growU(a + '.2').value; }
  areaOpen(k) { return this.nav.open[k + 1] === 1; }
  lampVisible(p) { const r = Math.hypot(p.x, p.z); if (r < 20) return true; const a = p.x < -15 ? 'forest' : p.x > 15 ? 'sea' : 'star'; return this.world.growU(a + '.3').value > .6 || (this.world.groups[a + '.3'] === undefined && this.areaOpen(AREAS.indexOf(a))); }
  grow(n, k, last, instant) { // 段階 n-1 の k 冊目。次の島 n が一段育つ
    const a = AREAS[n]; if (!a) return; const W = this.world.wakeU(a), steps = COUNT[n - 1] === 3 ? [['w', .45, '1'], ['2'], ['3', 'w', 1]] : [['w', .45], ['1'], ['2'], ['3', 'w', 1]]; const s = steps[k - 1]; for (let i = 0; i < s.length; i++) { if (s[i] === 'w') { const to = s[++i], from = W.value; if (instant) W.value = Math.max(W.value, to); else this.tw(3.5, (u) => { W.value = from + (to - from) * u; }); } else { const g = a + '.' + s[i]; if (instant) this._g(g, 1); else this.tw(4.2, (u) => this._g(g, u), () => { this.R.shadowDirty = true; }); } }
    if (a === 'sea') { this.critters.fwant = [0, 18, 58, 100, 132][last ? 4 : k]; if (last) { if (instant) this.critters.whaleOn = 1; else this.tw(6, (u) => { this.critters.whaleOn = smooth(0, 1, u); }); } if (instant) this.critters.fn = this.critters.fwant; }
  }
  setHour(h) { this.sky.set(h); this.sunBase = U.uSunCol.value.clone(); this.nightK = h === 'night' ? 1 : 0; this.R.shadowDirty = true; }
  hourTo(a, b, d) { let c = 0; this.tw(d, (u) => { this.sky.set(HOUR[a], HOUR[b], smooth(0, 1, u)); this.nightK = b === 3 ? smooth(0, 1, u) : a === 3 ? 1 - smooth(0, 1, u) : 0; if (u < 1 && c++ % 45) this.R.envDirty = false; }, () => { this.setHour(HOUR[b]); }); }
  // ---- 始まり ----
  _title() { const G = this; this.cam.play({ p: (u, t) => polar(.95 + t * .018, 41, 9.5 + Math.sin(t * .1) * 1.5), l: V(0, 3.4, 0), dur: 1e6, in: .001, out: .1, fov: 50, focus: V(0, 4, 0), shadowR: 15, hold: true }); void G; }
  begin() { this.title = false; document.body?.classList.add('play'); this.sound.start(); this.cam.shot.dur = 1e6; this.cam.play({ cut: true, noOut: true, p: (u) => V(1.7 - u * 1.3, 1.75 + u * .1, 9.0 - u * .2), l: V(0, 1.7, 1.0), dur: 2.6, fov: 52, end: () => { this.cam.yaw = .06; this.cam.pitch = .19; } }); this.idle = 3; this.after(.9, () => { this.sound.play('wake'); this.princess.play('twirl'); }); }
  // ---- 保存 ----
  save() { if (this.noSave) return; try { localStorage.setItem(KEY, JSON.stringify({ v: 1, k: this.story.kept.map((b) => b.id), s: this.story.stage, f: this.story.finished, b: [...this.things.bloomed], l: this.things.lit })); } catch {} }
  load() { let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch {} if (typeof location !== 'undefined' && new URLSearchParams(location.search).has('new')) d = null; if (d?.v === 1 && d.k?.length) this.restore(d); }
  restore(d) { this.story.restore(d.k, d.s, d.f); (d.b ?? []).forEach((b) => { this.things.bloomed.add(b); this.world.nature.bloom[b].set(-99, 1); }); if (this.story.book('constbook').state === 'kept') { this.things.lit = [1, 1, 1]; this.critters.lineK = 1; } /* 本を集める前に閉じていたら、星は灯しなおす */ if (this.story.kept.some((b) => b.id === 'budbook')) { this.things.budWant = this.things.budOpen = 1; } if (this.story.kept.some((b) => b.id === 'bubblebook')) this.critters.bubOn = true; }
  reset() { try { localStorage.removeItem(KEY); } catch {} location.reload(); }
  // ---- 指 ----
  drag(dx, dy) { if (this.title) return; this.idle = Math.min(this.idle, 2); this.cam.drag(dx, dy); }
  ray(x, y) { const c = this.R.cam, [w, h] = this.R.css; c.updateMatrixWorld(); const d = new THREE.Vector3(x / w * 2 - 1, 1 - y / h * 2, .5).unproject(c).sub(c.position).normalize(); return { o: c.position.clone(), d }; }
  tap(x, y) { if (this.title) return this.begin(); this.sound.start(); this.idle = 0; if (this.cam.busy || this.story.busy) { const { o, d } = this.ray(x, y); this.fx.burst(MOTE, o.addScaledVector(d, 3), 6, { sp: .3, s: .035, c: [2.6, 1.8, .8], life: .8 }); this.sound.play('tap'); return null; } /* 見せ場は最後まで見せる。指には光の粒で答える */ const h = this.pick(x, y); this.act(h); return h; }
  _shape(t, o, d) { // 視線と触れる形の交わり
    const P = t.pos; if (t.r !== undefined) return sphere(o, d, P[0], P[1], P[2], t.r); if (t.cyl) { const [r, h] = t.cyl, b = t.base ?? P, y0 = t.base ? b[1] : P[1] - h / 2, ox = o.x - b[0], oz = o.z - b[2], a = d.x * d.x + d.z * d.z, B = ox * d.x + oz * d.z, C = ox * ox + oz * oz - r * r, D = B * B - a * C; if (D < 0) return null; let q = (-B - Math.sqrt(D)) / a; const y = o.y + d.y * q; if (q > 0 && y >= y0 && y <= y0 + h) return q; if (d.y < 0) { q = (y0 + h - o.y) / d.y; const X = ox + d.x * q, Z = oz + d.z * q; if (q > 0 && X * X + Z * Z < r * r) return q; } return null; }
    const [hx, hy, hz] = t.box, c = Math.cos(t.yaw ?? 0), s = Math.sin(t.yaw ?? 0), L = (x, z) => [x * c - z * s, x * s + z * c], [ox, oz] = L(o.x - P[0], o.z - P[2]), [dx, dz] = L(d.x, d.z); let a = 0, b = 1e9; for (const [p, v, h] of [[ox, dx, hx], [o.y - P[1], d.y, hy], [oz, dz, hz]]) { if (Math.abs(v) < 1e-9) { if (Math.abs(p) > h) return null; continue; } let u = (-h - p) / v, w = (h - p) / v; if (u > w) [u, w] = [w, u]; a = Math.max(a, u); b = Math.min(b, w); } return a < b ? a : null; }
  ground(o, d) { const wall = wallT(o, d); let t = .4; while (t < 95) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (t > wall) return { kind: 'wall', t: wall, p: V(o.x + d.x * wall, o.y + d.y * wall, o.z + d.z * wall) }; const g = this.nav.tag(x, z); if (g && y < this.nav.height(x, z) + .02) return { kind: this.nav.open[g] ? 'ground' : 'sleeping', tag: g, t, p: V(x, this.nav.height(x, z), z) }; for (let n = 1; n < 4; n++) if (!this.areaOpen(n)) { const s = SPOT[n], X = x - Math.sin(s.a) * s.d, Z = z - Math.cos(s.a) * s.d; if (X * X + Z * Z + (y - s.y) ** 2 * 1.5 < 64) return { kind: 'sleeping', tag: n + 1, t, p: V(x, y, z) }; } if (y < -9) break; t += .07 + t * .012; } return null; }
  pick(x, y) {
    const { o, d } = this.ray(x, y), g = this.ground(o, d), wall = Math.min(wallT(o, d) + .7, g ? g.t + (g.kind === 'ground' ? .9 : 1.2) : 1e9), px = .030, S = this.story; let best = null, bs = 1e9; const cand = (t, pr, h) => { if (t === null || t > wall || t < .2) return; const s = t - pr; if (s < bs) { bs = s; best = { ...h, t, p: V(o.x + d.x * t, o.y + d.y * t, o.z + d.z * t) }; } };
    for (const b of S.B) { if (b.state === 'asleep' && !b.ghost) { const r = (b.ride ? 1.6 : .40), t0 = b.pos.distanceTo(o); const t = sphere(o, d, b.pos.x, b.pos.y, b.pos.z, Math.max(r, t0 * px * 2)); if (t !== null && (b.ride || t < wall)) { const s = t - 4; if (s < bs) { bs = s; best = { kind: 'book', book: b, t, p: b.pos.clone() }; } } } else if (b.state === 'kept') cand(sphere(o, d, b.pos.x, b.pos.y, b.pos.z, Math.max(.20, b.pos.distanceTo(o) * px)), .9, { kind: 'kept', book: b }); }
    for (const t of this.world.info.touches) { const k = t.area ? AREAS.indexOf(t.area) : 0; if (k && !this.areaOpen(k)) continue; if (t.kind === 'whale') { const w = this.critters.whaleP; if (this.critters.whaleOn > .5) { const q = sphere(o, d, w.x, w.y + .5, w.z, 3.6); if (q !== null && q < wallT(o, d) && !(g && g.t < q - 6 && g.kind === 'ground') && q - .5 < bs) { bs = q - .5; best = { kind: 'whale', touch: t, t: q, p: w.clone() }; } } continue; }
      if (t.kind === 'constellation' && !this.things.lit[t.k]) { const q = sphere(o, d, t.pos[0], t.pos[1], t.pos[2], Math.max(.55, V(...t.pos).distanceTo(o) * .075)); if (q !== null) { if (q - 6 < bs) { bs = q - 6; best = { kind: t.kind, touch: t, t: q, p: V(...t.pos) }; } continue; } } let tt = this._shape(t, o, d); if (tt === null && t.r) { const D = V(...t.pos).distanceTo(o); if (t.r < D * px) tt = sphere(o, d, t.pos[0], t.pos[1], t.pos[2], D * px); } const big = t.kind === 'tree' || t.kind === 'treeShake' || t.kind === 'shelf' || t.kind === 'flowers' || t.kind === 'water'; cand(tt, big ? 0 : .7, { kind: t.kind, touch: t }); }
    const P = this.princess.pos; cand(sphere(o, d, P.x, P.y + .7, P.z, .42) ?? sphere(o, d, P.x, P.y + 1.2, P.z, .28), .6, { kind: 'princess' }); const bd = this.birds.near(o, d, .022); if (bd && bd.t < wall) cand(bd.t, 1.0, { kind: 'bird', bird: bd.i }); const F = this.critters; for (let i = 0; i < Math.min(F.fish.g.instanceCount, 132); i++) { const p = F.F[i].p, D = p.distanceTo(o); cand(sphere(o, d, p.x, p.y, p.z, Math.max(.16, D * .02)), .3, { kind: 'fish', fish: i }); }
    if (best) return best; if (!g) return { kind: 'sky', t: 14, p: o.clone().addScaledVector(d, 14) }; if (g.kind === 'ground' && this._onBridge(g.p)) return { ...g, kind: 'bridge' }; return g;
  }
  _onBridge(p) { const r = Math.hypot(p.x, p.z); return r > 14.5 && r < 22.5 && Math.min(Math.abs(p.x), Math.abs(p.z)) < .8 && p.z < 10; }
  // 触れた物へ歩いて行き、着いたら返事をさせる
  act(h) {
    const T = this.things, P = this.princess; this.log.push(h.kind); if (this.log.length > 60) this.log.shift(); const glint = (p) => { this.fx.add(SPARK, p, { s: .16, c: [2.8, 2.2, 1.2], life: .5 }); this.fx.burst(MOTE, p, 5, { sp: .35, s: .04, c: [2.8, 1.9, .9], life: .7 }); this.sound.play('tap', this.pan(p)); };
    const near = (x, z, r) => Math.hypot(P.pos.x - x, P.pos.z - z) < r; P.act = P.act?.type === 'hold' ? null : P.act; const reach = (at, f, dl = .42) => { P.play('reach', { at }); P.look = at; this.after(dl, f); this.after(1.6, () => { if (P.look === at) P.look = null; }); };
    switch (h.kind) {
      case 'book': { const b = h.book, s = this.story.standOf(b); glint(b.pos); P.look = b.pos; const go = () => { if (!this.story.wake(b)) P.look = null; }; if (b.ride || near(s.x, s.z, .5)) { if (b.ride && this.princess.pos.x < 20) { this.hero.go(s.x, s.z, go, b.pos); } else go(); } else this.hero.go(s.x, s.z, go, b.pos); return; }
      case 'princess': T.princess(); return; case 'bird': T.bird(h.bird); return; case 'fish': T.fish(h.p); return; case 'sky': this.hero.stop(); T.sky(h.p); return; case 'sleeping': { T.sleeping(h.tag - 1); const d = V(h.p.x, 0, h.p.z).normalize().multiplyScalar(12.4); this.hero.go(d.x, d.z, null, h.p); return; }
      case 'kept': { const b = h.book, a = this.story.slots[b.k].a; glint(b.pos); const s = polar(a, 2.35); if (near(s.x, s.z, 1.3)) reach(b.pos, () => T.do({ kind: 'kept', book: b })); else this.hero.go(s.x, s.z, () => reach(b.pos, () => T.do({ kind: 'kept', book: b })), b.pos); return; }
      case 'wall': { this.fx.burst(MOTE, h.p, 5, { sp: .3, s: .04, c: [2.4, 1.7, .9], life: .8 }); this.sound.play('tap', this.pan(h.p)); const q = this.nav.near(h.p.x, h.p.z, 5); if (q) this.hero.go(q[0], q[1], null, h.p); return; }
      case 'bridge': T.bridge(h.p); /* 続けて歩く */ case 'ground': { this.fx.add(RING, V(h.p.x, h.p.y + .05, h.p.z), { s: .42, c: [1.5, 1.05, .5], life: .9 }); this.fx.burst(MOTE, V(h.p.x, h.p.y + .06, h.p.z), 4, { sp: .3, v: V(0, .5, 0), s: .035, c: [2.6, 1.8, .8], life: .9 }); this.sound.play('tap', this.pan(h.p)); this.hero.go(h.p.x, h.p.z); return; }
      default: { const t = h.touch, sl = this.story.asleepAt(t.id); if (sl && !sl.ghost) return this.act({ kind: 'book', book: sl, p: sl.pos }); const at = V(...t.pos); if (t.kind === 'shelf') at.copy(h.p); if (t.kind === 'water') at.copy(h.p); if (t.kind === 'tree') at.y = 1.5; if (t.kind === 'whale') at.copy(this.critters.whaleP); glint(h.p); let s = t.stand; if (t.kind === 'shelf') { const r = polar(t.yaw, 1), k = clamp((h.p.x - t.pos[0]) * r.z - (h.p.z - t.pos[2]) * r.x, -1.5, 1.5), q = polar(t.yaw, 7.15); s = [q.x + r.z * k, 0, q.z - r.x * k]; } if (t.kind === 'tree' || t.kind === 'water') { const c = t.kind === 'tree' ? V() : V(...t.pos), v = P.pos.clone().sub(c).setY(0); if (v.length() < 3.6 && v.length() > .5) s = null; }
        const run = () => { if (t.kind === 'whale') { T.do(t, h.p); return; } reach(at, () => T.do(t, h.p)); }; if (!s || near(s[0], s[2], .9) || (at.distanceTo(P.pos) < 1.7 && t.kind !== 'shelf')) { this.hero.stop(); this.hero.face = at; run(); } else this.hero.go(s[0], s[2], run, at); }
    }
  }
  _step() { const p = this.princess.pos, r = Math.hypot(p.x, p.z), g = this.nav.tag(p.x, p.z); if (this._onBridge(p)) return; const s = r < 13 ? 'step' : g === 3 ? 'sand' : g === 4 ? 'step' : Math.abs(p.x) < 1.1 && g === 1 ? 'step' : 'grass'; this.sound.play(s); if (s !== 'step') this.fx.burst(MOTE, V(p.x, p.y + .04, p.z), 1, { sp: .2, v: V(0, .3, 0), s: .02, c: [1.2, 1, .6], life: .7 }); }
  // 道案内の鳥。ふだんは姫のそば。困っていそうなときと、新しい世界の最初の一冊までは、道の上を先に立って飛ぶ
  _guide(dt) {
    const P = this.princess.pos, g = this.guidePos, S = this.story, b = S.busy || this.title ? null : S.target(), first = b && (S.n === 0 || (S.stage > 0 && !S.kept.some((q) => q.st === b.st))), f = this.birds.f, i = this.guide; if (b && (this.idle > 6.5 || first)) this.guideOn = Math.max(this.guideOn, .6); this.guideOn = Math.max(0, this.guideOn - dt); g.aim = null;
    if (this.guideOn > 0 && b) {
      const s = S.standOf(b), tp = S.posOf(b); this.gT = (this.gT ?? 0) - dt; if (this.gT <= 0 || this.gB !== b) { this.gT = .6; if (this.gB !== b) this.gPh = 0; this.gB = b; this.gP = this.nav.path(P.x, P.z, s.x, s.z); }
      // 先へ飛んでは、もどって待つ。姫が歩いている間は少し先を保つ
      const u = (this.gPh = ((this.gPh ?? 0) + dt / 4.4) % 1), want = this.hero.v > .5 ? 3.4 : 1.5 + 4.4 * smooth(0, .58, u) * (1 - smooth(.74, 1, u)); this.gL = damp(this.gL ?? 1.5, want, 5, dt); const at = (L) => { let a = [P.x, P.z]; for (const q of this.gP ?? []) { const d = Math.hypot(q[0] - a[0], q[1] - a[1]); if (d > L) return [a[0] + (q[0] - a[0]) * L / d, a[1] + (q[1] - a[1]) * L / d, false]; L -= d; a = q; } return [a[0], a[1], true]; };
      const q = at(this.gL), far = at(6); g.aim = far[2] ? [tp.x, tp.z] : far; if (q[2]) { const w = this.time * 2.2; if (b.ride) { const e = V(tp.x - s.x, 0, tp.z - s.z).normalize(), k = 2.2 + 1.6 * Math.sin(this.time * 1.2); g.x = s.x + e.x * k; g.z = s.z + e.z * k; g.y = s.y + 1.9; } else { g.x = tp.x + Math.sin(w) * .42; g.z = tp.z + Math.cos(w) * .42; g.y = tp.y + .42 + .06 * Math.sin(w * 1.7); } } else { g.x = q[0]; g.z = q[1]; g.y = this.nav.height(q[0], q[1]) + 1.45 + .16 * Math.sin(this.time * 2.6); }
      if (Math.random() < dt * 26) this.fx.add(MOTE, V(f.px[i], f.py[i] + .04, f.pz[i]), { jit: .04, sp: .06, s: .07, c: [3.2, 2.0, .8], life: 2.6, drag: 1 }); this.gC = (this.gC ?? 1) - dt; if (this.gC < 0) { this.gC = 4.4; this.sound.play('chirp', this.pan(V(f.px[i], f.py[i], f.pz[i])), .8); }
    } else { this.gB = null; this.gL = 1.5; const a = this.time * .8; g.x = P.x + Math.sin(a) * 1.5; g.z = P.z + Math.cos(a) * 1.5; g.y = P.y + 1.95 + .25 * Math.sin(this.time * .9); if (this.indoor()) { const r = Math.hypot(g.x, g.z); if (r > 7.4) { g.x *= 7.4 / r; g.z *= 7.4 / r; } } }
    if (Math.hypot(f.px[i] - P.x, f.pz[i] - P.z) > 14) { f.px[i] = P.x - 1; f.py[i] = P.y + 2.4; f.pz[i] = P.z - 1; } this.birds.inn[i] = this.indoor() ? 1 : 0; if (this.birds.mode[i] !== GUIDE && this.birds.mode[i] !== 6) this.birds.mode[i] = GUIDE;
  }
  step(dt) {
    this.time += dt; U.uTime.value += dt; if (!this.title) this.idle += dt; for (let i = 0; i < this.timers.length; i++) { const t = this.timers[i]; t.t -= dt; if (t.t <= 0) { this.timers.splice(i--, 1); t.f(); } } for (let i = 0; i < this.tweens.length; i++) { const t = this.tweens[i]; t.t += dt; const u = Math.min(1, t.t / t.d); t.f(u); if (u >= 1) { this.tweens.splice(this.tweens.indexOf(t), 1); i--; t.end?.(); } }
    const P = this.princess; this.hero.update(dt); if (!P.look && this.idle > 3 && !this.story.busy) { const f = this.birds.f, i = this.guide; this.lookV ??= V(); P.look = this.lookV; } if (P.look === this.lookV && this.lookV) { const f = this.birds.f, i = this.guide; this.lookV.set(f.px[i], f.py[i], f.pz[i]); if (this.hero.v > .5) P.look = null; } P.update(dt, this.hero.v); P.hand(P.act?.hand ?? 'R', this.handV); this.handV.y += .035;
    const a = this.nav.tag(P.pos.x, P.pos.z), c = this.birdCenter, s = SPOT[a - 1], on = s && Math.hypot(P.pos.x, P.pos.z) > 19; const tx = on ? Math.sin(s.a) * s.d * .85 : 0, tz = on ? Math.cos(s.a) * s.d * .85 : 0; c.x = damp(c.x, tx, .4, dt); c.z = damp(c.z, tz, .4, dt); c.k = damp(c.k, on ? .62 : 1, .4, dt); this._guide(dt); this.birds.update(dt); this.story.update(dt); this.things.update(dt); this.critters.update(dt); this.fx.update(dt); this.cam.update(dt); this.world.nature.foot?.value?.set?.(P.pos.x, P.pos.y, P.pos.z, .45); U.uFeet.value.set(P.pos.x, P.pos.y, P.pos.z, .40);
    if (this.nightK === 1 && this.sunBase) { const cp = this.R.cam.position, w = Math.hypot(cp.x, cp.z) < 9.4 ? .22 : 1; this.moonIn = cp.distanceTo(this.camWas ??= cp.clone()) > 3 ? w : damp(this.moonIn ?? w, w, 2, dt); this.camWas.copy(cp); U.uSunCol.value.copy(this.sunBase).multiplyScalar(this.moonIn); } this.sky.u.uLiftK.value = this.lift * 9; this.sky.puffU.uLiftY.value = -this.lift * 46; this.sound.wind(this.indoor() ? .012 : .03);
  }
  draw(dt) { this.world.nature.lod(this.R.cam.position); this.birds.draw(this.R.cam); this.R.render(dt); }
}
const PV = V(); function sphere(o, d, x, y, z, r) { const a = x - o.x, b = y - o.y, c = z - o.z, t = a * d.x + b * d.y + c * d.z, e = a * a + b * b + c * c - t * t; if (t < 0 || e > r * r) return null; return Math.max(.21, t - Math.sqrt(r * r - e)); }
