// キラキラ ほうせき ほり — ゲーム本体
import * as THREE from 'three';
import { Pipeline } from '../gfx/pipeline.js';
import { U, xfData, rowsUsed } from '../gfx/shared.js';
import { applyLight, initTextures } from '../gfx/lighting.js';
import { rng, clamp, smooth } from '../core/rng.js';
import { World, MODE } from '../core/physics.js';
import { createFracturer } from '../core/fracturer.js';
import { LOOKS } from '../gfx/rocklooks.js';
import { createStage as stage1 } from '../gfx/stage1.js';
import { createStage as stage2 } from '../gfx/stage2.js';
import { createStage as stage3 } from '../gfx/stage3.js';
import { createGate } from '../gfx/gate.js';
import { createPath } from '../gfx/path.js';
import { createBirds } from '../gfx/bird.js';
import { createGems, KINDS } from '../gfx/gems.js';
import { createFx } from '../gfx/fx.js';
import { createHammer } from '../gfx/hammer.js';
import { createAudio } from './audio.js';
import { createHud } from './hud.js';
import { RockField } from './rocks.js';
import { sceneCount } from './scenecount.js';
import { Walker } from './camera.js';
import { PALS } from '../gfx/textures.js';
import { oklch, mul } from '../gfx/color.js';

const Q = new URLSearchParams(location.search);
const STAGES = [stage1, stage2, stage3], LOOK = [LOOKS.valley, LOOKS.waterside, LOOKS.cave], KIND = ['valley', 'waterside', 'cave'];
const SAND = [{}, { sand: oklch(0.76, 0.026, 95), sand2: oklch(0.68, 0.024, 110) }, { sand: oklch(0.86, 0.03, 320), sand2: oklch(0.78, 0.036, 305) }]; // 道の目地は、その場所の砂の色
const PALE = oklch(0.93, 0.05, 80);
const errors = [];
addEventListener('error', (e) => errors.push(String(e.message).slice(0, 200))); addEventListener('unhandledrejection', (e) => errors.push(String(e.reason).slice(0, 200)));

class Game {
  constructor() {
    this.canvas = document.querySelector('canvas'); this.pipe = new Pipeline(this.canvas); initTextures();
    this.audio = createAudio(); this.hud = createHud(document.getElementById('hud'));
    this.world = new World({ h: () => 0, n: (x, z, o) => { o[0] = 0; o[1] = 1; o[2] = 0; return o; } }); this.world.mode = MODE.THICK; // METHOD.md 問い3：地面には角で当て、破片どうしは厚み1回だけ
    this.ctx = { pipe: this.pipe, scene: this.pipe.scene, cam: this.pipe.cam, ground: this.world.ground, world: this.world, U, audio: this.audio };
    this.fracturer = createFracturer({ worker: Q.get('worker') !== '0' });
    this.walker = new Walker(this.pipe.cam);
    this.fx = createFx(this.ctx); this.hammer = createHammer(this.ctx); this.gems = createGems(this.ctx); this.birds = createBirds(this.ctx, { max: 5, count: 1, seed: 3 });
    for (const p of [this.fx, this.hammer, this.gems, this.birds]) this.pipe.scene.add(p.group);
    this.t = 0; this.loop = 0; this.stageIdx = 0; this.cleared = 0; this.acc = 0; this.slow = 0; this.paused = false; this.lastTap = null; this.seed = +(Q.get('seed') || 1); this.queue = []; this.scale = 1; this.ms = 16; this.cpu = 0;
    this.world.onHit = (b, v, x, y, z) => this.onHit(b, v, x, y, z); this.world.onStatic = (b, s, v) => this.onStatic(b, s, v);
    this.hud.onTap(() => { this.userT = this.t; const w = this.gate.windowCenter; this.walker.lookAt(w[0], w[1] - 1, w[2], 0.03, 1.6); });
    this.input(); this.resize(); addEventListener('resize', () => this.resize()); addEventListener('orientationchange', () => setTimeout(() => this.resize(), 300));
    document.addEventListener('visibilitychange', () => { this.last = 0; });
  }

  // ---------- 場所の用意と片づけ
  load(i) {
    this.unload(); this.stageIdx = i;
    const seed = this.seed * 97 + this.loop * 31 + i * 7, r = this.rand = rng(seed);
    const s = this.stage = STAGES[i](this.ctx); this.ctx.ground = this.world.ground = s.ground; this.world.water = s.water ?? null; U.uWater.value = s.water ?? -99;
    this.world.statics.length = 0; for (const q of s.statics) this.world.statics.push({ ...q });
    this.pipe.scene.add(s.group); applyLight(this.pipe, s.light);
    this.gate = createGate(this.ctx, { ...s.gate, look: LOOK[i], cells: 14, seed: [1, 2, 3][i] }); this.pipe.scene.add(this.gate.group); for (const q of this.gate.statics) this.world.statics.push({ ...q });
    if (i === 2) U.uWinS.value.z = 1;
    this.path = createPath(this.ctx, { ...s.path, seed: i + 1, ground: s.ground, look: { ...LOOK[i], ...SAND[i] } }); this.pipe.scene.add(this.path.group);
    this.field = new RockField(this.ctx, { look: LOOK[i], ground: s.ground, seed, fracturer: this.fracturer }); this.pipe.scene.add(this.field.group);
    this.spots = s.rocks; this.palBag = [];
    s.rocks.forEach((o, k) => this.field.add({ ...o, seed: seed * 13 + k * 17 + 1, pal: this.nextPal(), spot: k }));
    if (!this.warm) { this.warm = true; for (const q of this.field.rocks.slice(0, 8)) if (q.size !== 'G') this.fracturer.now(q.shape, q.opts([0, q.S.r, 0])); } // 最初の1回だけ遅い計算を、暗いうちに慣らしておく
    // 窓のガラスは、まん中に近い所から埋まる
    const c = this.gate.cells2D; this.slots = c.map((_, k) => k).sort((a, b) => Math.hypot(...c[a].c) - Math.hypot(...c[b].c)); this.slotUsed = 0; this.gemsSet = 0; this.tileUsed = 0;
    this.live = []; this.gateK = 0; this.done = false; this.leaving = false; this.chain = { now: 0, best: 0, t: 9 }; this.finale = null; this.regrowT = 0; this.kindBag = [];
    this.hud.setWindow(c); this.hud.setTiles(0, this.path.count, [0.92, 1.08, 1].map((k) => mul(LOOK[i].c, k))); this.hud.reset?.(); this.hud.show(true);
    this.walker.place(s.start, s); this.userT = this.actT = this.t; this.hinted = false; this.target = null;
    this.birds.setCount(Math.min(5, 1 + this.cleared)); this.birds.setPerches(this.perches(), { snap: true });
    this.audio.setStage(KIND[i]); s.progress?.(0, 0);
    this.walker.update(0.001, [], null); for (const q of [this.stage, this.gate, this.path, this.birds]) q.update(0.001, this.t);
    this.world.step(1 / 120);
    this.pipe.captureEnv(new THREE.Vector3(0, s.ground.h(0, 0) + 1.3, 1), [this.birds.group, this.hammer.group, this.fx.group, this.gems.group, this.field.group]);
  }
  unload() {
    if (!this.stage) return;
    this.queue.length = 0; this.gems.clear(); this.world.bodies.length = 0;
    this.field.dispose(); for (const p of [this.field, this.path, this.gate, this.stage]) { this.pipe.scene.remove(p.group); if (p !== this.field) p.dispose(); }
    this.world.bodies.length = 0; this.world.statics.length = 0; this.stage = null;
  }
  nextPal() { if (!this.palBag.length) { this.palBag = this.stage.pals.slice(); for (let i = this.palBag.length - 1; i > 0; i--) { const j = this.rand.int(i + 1); [this.palBag[i], this.palBag[j]] = [this.palBag[j], this.palBag[i]]; } } return this.palBag.pop(); }
  nextKind() { if (!this.kindBag.length) { this.kindBag = KINDS.map((_, i) => i); for (let i = this.kindBag.length - 1; i > 0; i--) { const j = this.rand.int(i + 1); [this.kindBag[i], this.kindBag[j]] = [this.kindBag[j], this.kindBag[i]]; } } return this.kindBag.pop(); }
  perches() { const g = this.stage.ground, p = []; for (const [x, z] of [[-3.2, 3.4], [3.4, 2.2], [-4.4, -1.5], [4.2, -3.4], [-2.8, -5.8], [2.6, -7.2], [-1.6, 1.2]]) p.push([x, Math.max(g.h(x, z), (this.stage.water ?? -99) + 0.02), z]); return p; }
  after(t, f) { this.queue.push({ t: this.t + t, f }); }

  // ---------- さわる
  input() {
    const c = this.canvas, P = new Map(); let two = false;
    const down = (e) => { e.preventDefault(); this.audio.unlock(); P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: false }); two = P.size > 1; };
    const move = (e) => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.moved && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 14) p.moved = true; if (p.moved && [...P.keys()][0] === e.pointerId) { this.walker.drag(dx, dy); this.userT = this.t; } p.x = e.clientX; p.y = e.clientY; };
    const up = (e) => { const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId); this.audio.unlock(); if (!p.moved && performance.now() - p.t < 900) this.tapAt(p.x0, p.y0); };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', (e) => P.delete(e.pointerId));
    for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, (e) => { if (n !== 'touchend' || e.cancelable) e.preventDefault(); }, { passive: false });
  }
  ray(px, py) { const w = this.canvas.clientWidth, h = this.canvas.clientHeight; const v = new THREE.Vector3((px / w) * 2 - 1, 1 - (py / h) * 2, 0.5).unproject(this.pipe.cam); const o = this.pipe.cam.position.clone(); return new THREE.Ray(o, v.sub(o).normalize()); }
  tapAt(px, py) {
    if (!this.stage || this.leaving) return 'none';
    this.userT = this.t; this.hud.hint(0, 0, null);
    const t0 = performance.now(), ray = this.ray(px, py), pxr = (24 / this.canvas.clientHeight) * 2 * Math.tan((this.pipe.cam.fov * Math.PI) / 360); // 指の太さ 24px ぶんの広がり
    // 1. 宝石
    let bg = null, bd = 1e9; for (const g of this.live) { if (g.state !== 'pop' && g.state !== 'rest') continue; const dx = g.g.x - ray.origin.x, dy = g.g.y - ray.origin.y, dz = g.g.z - ray.origin.z, t = dx * ray.direction.x + dy * ray.direction.y + dz * ray.direction.z; if (t < 0.1) continue; const m = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - t * t)), R = g.size * 0.6 + pxr * t * 1.1; if (m < R && t < bd) { bd = t; bg = g; } }
    const hit = this.field.pick(ray, this.pipe.cam, pxr);
    if (bg && (!hit || bd < Math.hypot(hit.point[0] - ray.origin.x, hit.point[1] - ray.origin.y, hit.point[2] - ray.origin.z) + 0.2)) { this.collect(bg, true); return 'gem'; }
    // 2. ひらいた門
    if (this.done && this.gate.hit(ray)) { this.leave(); return 'gate'; }
    // 3. 鳥
    const b = this.birds.pickAt(ray); if (b >= 0 && !(hit && Math.hypot(hit.point[0] - ray.origin.x, hit.point[2] - ray.origin.z) < 1.2)) { this.birds.poke(b); return 'bird'; }
    // 4. 岩
    if (hit) { this.knock(hit, t0); return 'rock'; }
    if (this.gate.hit(ray)) { const w = this.gate.windowCenter; this.walker.lookAt(w[0], w[1] - 0.8, w[2], 0.05, 1.2); const d = this.gate.doorPos; this.walker.walkTo(d[0], d[2] + 3.4); return 'gateLook'; }
    // 5. 地面へ歩く
    const p = this.groundHit(ray); if (p) { let [x, , z] = p; const r = Math.hypot(x, z); if (r > 10) { x *= 10 / r; z *= 10 / r; } this.walker.walkTo(x, z); this.fx.ring(x, this.stage.ground.h(x, z) + 0.03, z, { color: PALE, radius: 0.35, normal: [0, 1, 0] }); if (this.stage.water !== null && this.stage.ground.h(x, z) < this.stage.water) { this.stage.splash?.(x, z, 0.5); this.audio.play('splash', { v: 0.4 }); } return 'walk'; }
    return 'sky';
  }
  groundHit(ray) { const g = this.stage.ground, o = ray.origin, d = ray.direction; let p = 0; for (let t = 0.4; t < 40; t += 0.25) { const y = o.y + d.y * t; if (y < g.h(o.x + d.x * t, o.z + d.z * t)) { let lo = p, hi = t; for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2; if (o.y + d.y * m < g.h(o.x + d.x * m, o.z + d.z * m)) hi = m; else lo = m; } return [o.x + d.x * hi, o.y + d.y * hi, o.z + d.z * hi]; } p = t; } return null; }

  // 岩をたたく：計算はさわった瞬間に始め、つちの振り（0.13秒）の間に終える
  knock(h, t0) {
    const r = h.rock, tap = (this.lastTap = { t0, tHit: 0, tShown: 0, fractureMs: 0, n: r.S.n, rock: r.id });
    const had = !!r.res; r.prepare(h.point); r.lastLocal = h.local; if (!had && r.res) tap.fractureMs = this.field.stats.fractureMs;
    const d = Math.hypot(r.x - this.walker.x, r.z - this.walker.z), near = r.S.r + 2.6;
    if (d > near + 1.4) { const k = near / d; this.walker.walkTo(r.x + (this.walker.x - r.x) * k, r.z + (this.walker.z - r.z) * k); }
    this.walker.lookAt(r.x, r.y - 0.1, r.z, 0.3, 1.0);
    this.hammer.strike(h.point, h.normal, this.pipe.cam.position, () => { tap.tHit = performance.now(); if (r.state === 'open' || !this.stage) return; this.audio.play('tap', { v: 0.8, p: r.size === 'S' || r.size === 'B' ? 3 : r.size === 'M' ? 2 : r.size === 'L' ? 1 : 0, pan: this.pan(r) }); this.hit(r, h.point, h.normal, 0, tap); });
  }
  pan(p) { const v = new THREE.Vector3(p.x, p.y, p.z).project(this.pipe.cam); return clamp(v.x, -1, 1) * 0.6; }
  hit(r, p, n, chain, tap) {
    this.actT = this.t; const res = r.strike(this.pipe.cam.position, { full: chain > 0 });
    if (res === 'wait') { this.after(0.03, () => r.state !== 'open' && this.hit(r, p, n, chain, tap)); return; }
    if (!res) return; if (tap) tap.changed = true;
    const col = r.core, stone = this.field.look.c;
    this.fx.chips(p[0], p[1], p[2], { color: stone, n: 8, speed: 1.6, dir: n }); this.birds.startle(r.x, r.z);
    if (res === 'crack') { this.audio.play('crack', { v: 0.7, p: r.S.hp - r.hp, pan: this.pan(r) }); this.fx.sparkle(p[0], p[1], p[2], { color: r.glow, n: 9, spread: 0.3 }); this.fx.chips(p[0], p[1], p[2], { color: col, n: 8, speed: 1.8, dir: n }); return; }
    this.open(r, chain);
  }
  // 岩がひらく
  open(r, chain) {
    const S = r.S, big = r.size === 'L' || r.size === 'G', R = S.r;
    this.audio.play('burst', { v: r.size === 'S' || r.size === 'B' ? 0.6 : 0.9, p: big ? 0 : 1, pan: this.pan(r) }); this.slow = big ? 0.45 : r.size === 'M' ? 0.25 : 0;
    this.fx.glowAt(r.x, r.y, r.z, { color: r.glow, size: R * 2.4, life: 0.55 }); this.fx.puff(r.x, r.y + R * 0.2, r.z, { color: r.glow, size: R * 1.5, n: Math.round(8 + R * 9) });
    this.fx.sparkle(r.x, r.y + R * 0.3, r.z, { color: r.glow, n: Math.round(14 + R * 16), spread: R * 1.3 }); this.fx.chips(r.x, r.y + R * 0.3, r.z, { color: r.core, n: Math.round(10 + R * 16), speed: 2.1, dir: [0, 1, 0] });
    for (let i = 0; i < S.gems; i++) this.pop(r, i, S.gems);
    if (chain > 0) { this.chain.now = Math.max(this.chain.now, chain); this.chain.best = Math.max(this.chain.best, chain); this.chain.t = 0; this.audio.play('chain', { p: chain, v: 0.9 }); this.fx.ring(r.x, r.gy + 0.04, r.z, { color: r.glow, radius: 1.1 + chain * 0.35, normal: [0, 1, 0] }); if (this.t - this.userT < 6) this.walker.lookAt(r.x, r.y, r.z, 0.34, 1.0); if (chain >= 3) this.birds.cheer(); }
    if (r.egg) this.release(r, chain);
    if (r.size === 'G') this.startFinale(r);
    this.after(1.5, () => this.harvest(r));
  }
  // ころがり玉が生まれて、次の岩へ
  release(r, chain) {
    const b = this.field.add({ size: 'B', x: r.x, z: r.z, y: r.y + r.S.r * 0.25, pal: this.nextPal(), seed: this.rand.int(1e6) + 7 }); b.chain = chain; b.goal = this.field.target(r); b.rollT = 0;
    const g = b.goal; if (g) { const dx = g.x - b.x, dz = g.z - b.z, d = Math.hypot(dx, dz) || 1; b.body.vx = (dx / d) * 1.5; b.body.vz = (dz / d) * 1.5; } else { b.body.vx = -r.x * 0.12; b.body.vz = 0.4; } b.body.vy = 2.1;
    this.audio.play('roll', { v: 0.5, pan: this.pan(b) });
  }
  roll(dt) {
    for (const b of this.field.rocks) {
      if (!b.body) continue; const o = b.body; b.rollT = (b.rollT || 0) + dt;
      if (b.goal && (b.goal.state === 'open' || b.rollT > 7)) b.goal = b.rollT > 7 ? null : this.field.target(b);
      const v = Math.hypot(o.vx, o.vz);
      if (b.goal) { const dx = b.goal.x - b.x, dz = b.goal.z - b.z, d = Math.hypot(dx, dz) || 1, k = 3.4; o.ax = (dx / d) * 2.6 * k - o.vx * k * 0.9; o.az = (dz / d) * 2.6 * k - o.vz * k * 0.9; const m = 7; const l = Math.hypot(o.ax, o.az); if (l > m) { o.ax *= m / l; o.az *= m / l; } }
      else { o.ax = -o.vx * 0.8; o.az = -o.vz * 0.8; }
      if (v > 0.6 && (b.sfx = (b.sfx || 0) + v * dt) > 0.42) { b.sfx = 0; this.audio.play('roll', { v: clamp(v / 4, 0.12, 0.5), pan: this.pan(b) }); this.fx.sparkle(b.x, b.y, b.z, { color: b.glow, n: 1, spread: 0.12 }); }
    }
  }
  onStatic(b, s, v) {
    const ball = b.isBall ? b.ref : null, rock = s.ref;
    if (ball && rock && rock.state !== 'open' && ball.state === 'intact' && ball.rollT > 0.12 && v > 0.45) {
      const dx = ball.x - rock.x, dy = ball.y - rock.y, dz = ball.z - rock.z, l = Math.hypot(dx, dy, dz) || 1, p = [rock.x + (dx / l) * rock.S.r, rock.y + (dy / l) * rock.S.r, rock.z + (dz / l) * rock.S.r], n = [dx / l, dy / l, dz / l];
      ball.rollT = 0; const c = ball.chain + 1;
      this.queue.push({ t: this.t, f: () => { if (rock.state === 'open') return; ball.prepare([ball.x, ball.y - 0.1, ball.z]); this.audio.play('tap', { v: 0.7, p: 3, pan: this.pan(rock) }); ball.strike(this.pipe.cam.position, { full: true }); this.open(ball, 0); rock.prepare(p); rock.lastLocal = rock.impact; this.hit(rock, p, n, c); } });
    } else if (v > 0.8) this.onHit(b, v, b.x, b.y, b.z);
  }
  onHit(b, v, x, y, z) {
    if (this.stage.water !== null && y < this.stage.water + 0.02) { if (!b.wet) { b.wet = true; this.stage.splash?.(x, z, clamp(v * (b.r || 0.1) * 3, 0.15, 1)); this.audio.play('splash', { v: clamp(v / 5, 0.1, 0.6) }); } return; }
    if (this.t - (b.sfx || -1) < 0.09) return; b.sfx = this.t;
    if (b.isGem) this.audio.play('gem', { v: clamp(v / 9, 0.05, 0.25), p: b.kind }); else if (b.isBall) this.audio.play('roll', { v: clamp(v / 5, 0.1, 0.6) }); else this.audio.play(b.r > 0.085 ? 'clack' : 'tink', { v: clamp(v / 5, 0.05, 0.8), p: Math.round(clamp(6 - b.r * 30, 0, 6)) });
  }

  // ---------- 宝石
  pop(r, i, n) {
    const kind = this.nextKind(), size = this.rand.range(0.2, 0.255) * (r.size === 'G' ? 1.25 : 1), g = this.gems.add(kind, size), a = (i / n) * 6.283 + this.rand() * 0.8, k = n > 1 ? 1 : 0.35, cam = this.pipe.cam.position;
    let vx = Math.cos(a) * k, vz = Math.sin(a) * k; const cx = cam.x - r.x, cz = cam.z - r.z, cl = Math.hypot(cx, cz) || 1, to = (vx * cx + vz * cz) / cl; if (to > 0.7) { vx -= (cx / cl) * (to - 0.7); vz -= (cz / cl) * (to - 0.7); }
    const body = this.world.add({ x: r.x + Math.cos(a) * r.S.r * 0.25 * k, y: r.y + r.S.r * 0.3, z: r.z + Math.sin(a) * r.S.r * 0.25 * k, vx, vz, vy: this.rand.range(3.6, 4.4), wx: this.rand.gauss() * 3, wy: 4, wz: this.rand.gauss() * 3, r: size * 0.45, rc: size * 0.5, rmax: size * 0.55, m: 6, sphere: true, roll: 0.05, e: 0.42 }); body.isGem = true; body.kind = kind;
    this.live.push({ g, kind, size, body, state: 'pop', t: 0, slot: -1, auto: 3.6 + i * 0.45 + this.rand() * 0.5 }); this.audio.play('gem', { p: kind, v: 0.55, pan: this.pan(r) });
  }
  collect(l, by) {
    if (l.state === 'fly') return; this.world.remove(l.body); l.state = 'fly'; l.t = 0; l.by = by; l.p0 = [l.g.x, l.g.y, l.g.z];
    l.slot = this.slotUsed < this.gate.cellCount ? this.slots[this.slotUsed++] : -1; const e = l.slot >= 0 ? this.gate.slotPos(l.slot) : this.gate.windowCenter; l.p2 = Array.from(e); const d = Math.hypot(e[0] - l.p0[0], e[2] - l.p0[2]);
    l.p1 = [l.p0[0] * 0.7 + e[0] * 0.3 + (this.rand() - 0.5) * 1.6, Math.max(l.p0[1], e[1]) + 1.0 + d * 0.06, l.p0[2] * 0.62 + e[2] * 0.38]; l.dur = 1.0 + d * 0.055;
    if (by) { this.audio.play('gemFly', { p: l.kind, v: 0.7 }); this.fx.sparkle(l.g.x, l.g.y, l.g.z, { color: KINDS[l.kind].color, n: 10, spread: 0.25 }); } else this.audio.play('gemFly', { p: l.kind, v: 0.4 });
  }
  updateGems(dt) {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const l = this.live[i], g = l.g; l.t += dt; g.visible = true;
      if (l.state === 'fly') {
        const u = Math.min(1, l.t / l.dur), e = u * u * (3 - 2 * u), a = (1 - e) * (1 - e), b = 2 * e * (1 - e), c = e * e;
        g.x = a * l.p0[0] + b * l.p1[0] + c * l.p2[0]; g.y = a * l.p0[1] + b * l.p1[1] + c * l.p2[1]; g.z = a * l.p0[2] + b * l.p1[2] + c * l.p2[2]; spin(g, dt, 5); g.glow = 0.6; g.scale = u < 0.85 ? 1 : 1 - (u - 0.85) / 0.15 * 0.55; this.fx.trail(g.x, g.y, g.z, KINDS[l.kind].color);
        if (u >= 1) { this.gems.remove(g); this.live.splice(i, 1); this.gemLanded(l); }
        continue;
      }
      const b = l.body; g.x = b.x; g.y = b.y; g.z = b.z; g.qx = b.qx; g.qy = b.qy; g.qz = b.qz; g.qw = b.qw; g.scale = Math.min(1, l.t * 6);
      g.glow = Math.max(0, 1 - l.t * 1.2) + (l.t > 1.2 ? 0.28 + 0.2 * Math.sin(l.t * 4 + i) : 0); if (l.t > 1.1) { l.state = 'rest'; if ((l.sp = (l.sp || 0) + dt) > 0.7) { l.sp = 0; this.fx.sparkle(g.x, g.y, g.z, { color: KINDS[l.kind].color, n: 2, spread: l.size * 0.6 }); } }
      if (l.t > l.auto) this.collect(l, false);
    }
  }
  gemLanded(l) {
    const p = l.p2, col = KINDS[l.kind].color; this.fx.sparkle(p[0], p[1], p[2], { color: col, n: 16, spread: 0.4 });
    if (l.slot >= 0) { this.gate.setGem(l.slot, col); this.hud.setGem(l.slot, col); this.hud.pulse('gem'); this.gemsSet++; this.audio.play('gemSet', { p: this.gemsSet % 8, v: 0.8 }); this.fx.glowAt(p[0], p[1], p[2] + 0.2, { color: col, size: 1.1, life: 0.7 }); }
    else { this.audio.play('gemSet', { p: l.kind, v: 0.4 }); this.fx.confettiArc(p[0], p[1], p[2], { colors: [col], n: 14 }); }
    this.progress();
  }

  // ---------- かけら → 道
  harvest(r) {
    if (!r.frags || !this.stage) return; const free = r.frags.filter((a) => a && a.state === 'free').sort((a, b) => b.q.r - a.q.r).slice(0, r.S.tiles); let k = 0;
    for (const a of free) {
      const slot = this.tileUsed < this.path.count ? this.tileUsed++ : -1; if (slot < 0) break; const d = 0.11 * k++;
      this.after(d, () => {
        if (a.state !== 'free') { this.placeTile(slot, r); return; }
        r.drop(a); a.state = 'fly'; a.glow = 0.5; const p0 = [a.x, a.y, a.z], e = this.path.slotPos(slot), dist = Math.hypot(e[0] - p0[0], e[2] - p0[2]), dur = 0.62 + dist * 0.05, up = 0.7 + dist * 0.1, q0 = a.Q.slice(); let t = 0; const s1 = clamp(this.path.slotRadius(slot) / a.q.rmax, 0.5, 1.6);
        a.fly = (dt) => { t += dt; const u = Math.min(1, t / dur), e2 = u * u * (3 - 2 * u); a.x = p0[0] + (e[0] - p0[0]) * e2; a.z = p0[2] + (e[2] - p0[2]) * e2; a.y = p0[1] + (e[1] - p0[1]) * e2 + Math.sin(u * Math.PI) * up; const w = u * 5; a.Q[0] = q0[0] * Math.cos(w); a.Q[1] = Math.sin(w) * 0.8 + q0[1] * Math.cos(w); a.Q[2] = q0[2] * Math.cos(w); a.Q[3] = q0[3] * Math.cos(w) + Math.sin(w) * 0.3; const l = Math.hypot(...a.Q) || 1; for (let i = 0; i < 4; i++) a.Q[i] /= l; a.scale = u < 0.7 ? 1 + (s1 - 1) * (u / 0.7) : s1 * (1 - (u - 0.7) / 0.3 * 0.7); if (u >= 1) this.placeTile(slot, r); return u >= 1; };
      });
    }
  }
  placeTile(slot, r) { if (!this.stage) return; this.path.place(slot, { pal: r.pal, seed: r.seed + slot * 7 }); const p = this.path.slotPos(slot), n = this.path.placed; this.audio.play('tile', { p: n % 10, v: 0.55 }); this.fx.sparkle(p[0], p[1] + 0.05, p[2], { color: r.glow, n: 4, spread: 0.2 }); this.hud.setTiles(n, this.path.count); this.hud.pulse('tile'); if (n % 6 === 0) this.audio.play('flower', { p: (n / 6) % 6, v: 0.5 }); this.progress(); }
  progress() {
    const a = this.path.placed / this.path.count, b = this.gemsSet / this.gate.cellCount; this.stage.progress?.(a, b);
    const geode = this.stageIdx !== 2 || !this.field.rocks.some((r) => r.size === 'G' && r.state !== 'open');
    if (!this.done && a >= 1 && b >= 1 && geode) { this.done = true; this.doneT = this.t; this.audio.play('gateOpen', {}); this.birds.cheer(); this.after(0.8, () => { const d = this.gate.doorPos; this.audio.play('stageClear', {}); this.fx.confettiArc(d[0], d[1] + 1.6, d[2] + 0.8, { colors: KINDS.map((k) => k.color), n: 90 }); if (this.t - this.userT > 0.6) this.walker.lookAt(d[0], d[1] + 1.4, d[2], 0.12, 1.6); }); }
  }
  // 大きな晶洞がひらく：ほらあな全体の水晶が順に目をさます
  startFinale(r) { this.finale = { t: 0 }; this.after(0.7, () => { this.audio.play('finale', {}); this.stage.awaken?.(r.x, r.y, r.z, this.t); this.birds.cheer(); this.fx.confettiArc(r.x, r.y + 1.6, r.z, { colors: KINDS.map((k) => k.color), n: 110 }); }); this.after(3.6, () => this.birds.cheer()); }
  leave() {
    if (this.leaving) return; this.leaving = true; this.audio.play('stageClear', { v: 0.5 }); const w = this.walker, P = this.stage.path.points, pts = P.filter((p) => p[1] < w.z - 0.6); pts.push([this.gate.doorPos[0], this.gate.doorPos[2] + 0.4]);
    w.follow(pts, () => {}); this.veil = { k: 0, dir: 1, wait: Math.max(0, pathLen([[w.x, w.z], ...pts]) / 2.5 - 1.0) };
  }
  updateVeil(dt) {
    const v = this.veil; if (!v) return; if (v.wait > 0) { v.wait -= dt; return; }
    v.k = clamp(v.k + (v.dir * dt) / 1.0, 0, 1); this.hud.veil(smooth(0, 1, v.k));
    if (v.dir > 0 && v.k >= 1) { v.hold = (v.hold || 0) + 1; if (v.hold === 2) { this.cleared++; const n = (this.stageIdx + 1) % 3; if (n === 0) this.loop++; this.load(n); v.dir = -1; this.last = 0; } } else if (v.dir < 0 && v.k <= 0) this.veil = null;
  }

  // ---------- 行き止まりを作らない・「ここだよ」
  care(dt) {
    const f = this.field, busy = this.live.length || this.queue.length, left = f.rocks.filter((r) => r.state !== 'open');
    this.target = null; if (this.done) { const d = this.gate.doorPos; this.target = { x: d[0], y: this.stage.ground.h(d[0], d[2] + 1.6) + 0.1, z: d[2] + 1.6 }; }
    else { let bs = 1e9; const c = this.pipe.cam; for (const r of left) { if (r.born < 1 || r.body) continue; const v = new THREE.Vector3(r.x, r.y, r.z).project(c), d = Math.hypot(r.x - this.walker.x, r.z - this.walker.z), s = d + (Math.abs(v.x) > 0.85 || v.z > 1 ? 6 : 0) + (r.size === 'G' ? 9 : 0) - (r.egg ? 2.5 : 0) - (r.state === 'cracked' ? 3 : 0); if (s < bs) { bs = s; this.target = r; } } }
    // しばらく岩に当たっていない時は、視線がそっと次の岩（ひらいた門）の方へ向く。もっと続く時は、近くまで歩く。なぞっている間はじゃまをしない
    const lost = this.t - this.actT, T = this.target; if (T && !this.leaving && !this.veil && lost > 7 && this.t - this.userT > 0.8) {
      const v = new THREE.Vector3(T.x, T.y, T.z).project(this.pipe.cam), seen = v.z < 1 && Math.abs(v.x) < 0.75 && Math.abs(v.y) < 0.8; if (!seen) this.walker.lookAt(T.x, T.y, T.z, 0.22, 1.5);
      const dx = this.walker.x - T.x, dz = this.walker.z - T.z, d = Math.hypot(dx, dz); if (lost > 14 && d > 4.5 && !this.walker.goal) this.walker.walkTo(T.x + (dx / d) * 3.4, T.z + (dz / d) * 3.4); }
    const idle = this.t - this.userT; this.birds.hint(idle > 5 && this.target && !this.leaving ? this.hintPoint(this.target) : null);
    if (idle > 9 && this.target && !this.hinted) { const h = this.hintPoint(this.target), p = this.project(h.x, h.y, h.z); if (p[2]) this.hud.hint(p[0], p[1], 'tap'); this.hinted = true; this.hintT = this.t; } if (this.hinted && (this.t - this.hintT > 7 || idle < 1)) { this.hinted = false; this.hud.hint(0, 0, null); }
    // 岩が足りなくなったら、空いている所から新しい岩がそっと顔を出す
    const need = this.path.placed < this.path.count || this.gemsSet < this.gate.cellCount; this.regrowT = !busy && left.length <= (need ? 1 : 0) ? this.regrowT + dt : 0;
    if (this.regrowT > (need ? 1.2 : 14)) { this.regrowT = 0; const taken = new Set(left.map((r) => r.spot)); this.spots.map((o, k) => [o, k]).filter(([o, k]) => !taken.has(k) && o.size !== 'G').sort(() => this.rand() - 0.5).slice(0, 4).forEach(([o, k], i) => this.after(i * 0.35, () => { f.add({ ...o, seed: this.rand.int(1e6) + 11, pal: this.nextPal(), spot: k, grow: true }); this.fx.sparkle(o.x, f.ground.h(o.x, o.z) + 0.2, o.z, { color: PALE, n: 8, spread: 0.5 }); this.audio.play('flower', { p: i, v: 0.4 }); })); }
  }
  hintPoint(r) { if (!r.S) return r; const c = this.pipe.cam.position, dx = c.x - r.x, dz = c.z - r.z, d = Math.hypot(dx, dz) || 1; return { x: r.x + (dx / d) * r.S.r * 0.75, y: r.y + r.S.r * 0.35, z: r.z + (dz / d) * r.S.r * 0.75, r: r.S.r }; }

  // ---------- 時間
  tick(dt) {
    this.t += dt; const slow = this.slow > 0 ? 0.42 : 1; this.slow = Math.max(0, this.slow - dt); const pdt = dt * slow;
    for (let i = 0; i < this.queue.length;) { const q = this.queue[i]; if (q.t <= this.t) { this.queue.splice(i, 1); q.f(); if (!this.stage) return; } else i++; }
    this.roll(pdt); this.acc += pdt; let n = 0; while (this.acc > 1 / 120 && n++ < 6) { this.world.step(1 / 120); this.acc -= 1 / 120; } if (n > 6) this.acc = 0;
    this.updateGems(pdt); this.field.update(pdt); this.hammer.update(dt, this.t); this.fx.update(pdt, this.t);
    this.gateK += ((this.done ? 1 : 0) - this.gateK) * (1 - Math.exp(-dt * 1.4)); this.gate.open(this.gateK);
    this.stage.update(dt, this.t); this.gate.update(dt, this.t); this.path.update(dt, this.t); this.birds.update(dt, this.t); this.gems.update(dt, this.t);
    this.walker.update(dt, this.field.rocks, () => this.audio.play('step', { v: 0.25 })); this.care(dt); this.chain.t += dt; if (this.chain.t > 4) this.chain.now = 0;
    this.audio.update(dt, this.t); this.hud.update(dt, this.t); this.updateVeil(dt); U.uTime.value = this.t;
  }
  draw() { if (!this.stage) return; U.tXf.value.needsUpdate = true; this.pipe.render(); if (this.lastTap?.changed && !this.lastTap.tShown) this.lastTap.tShown = performance.now(); }
  frame(now) {
    requestAnimationFrame((t) => this.frame(t)); if (this.paused || document.hidden) { this.last = 0; return; }
    const raw = this.last ? now - this.last : 16.7; this.last = now; const t0 = performance.now(); this.tick(clamp(raw / 1000, 0.001, 0.05)); this.draw(); this.cpu += (performance.now() - t0 - this.cpu) * 0.05; if (raw < 200) this.ms += (raw - this.ms) * 0.04;
    // 重ければ、絵の細かさを少しずつ下げる。軽ければ戻す
    this.adT = (this.adT || 0) + raw; if (this.adT > 1500 && !this.veil && Q.get('dpr') === null) { this.adT = 0; if (this.ms > 21 && this.scale > 0.62) { this.scale -= 0.1; this.resize(); this.ms = 17; } else if (this.ms < 17.4 && this.scale < 1 && !this.live.length && (this.upWait = (this.upWait || 0) + 1) > 6) { this.scale = Math.min(1, this.scale + 0.05); this.upWait = 0; this.resize(); } }
  }
  resize() { const d = Q.get('dpr') ? +Q.get('dpr') : Math.min(devicePixelRatio || 1, 1.6) * this.scale; this.pipe.resize(innerWidth * d, innerHeight * d); }
  project(x, y, z) { const v = new THREE.Vector3(x, y, z).project(this.pipe.cam); return [((v.x + 1) / 2) * this.canvas.clientWidth, ((1 - v.y) / 2) * this.canvas.clientHeight, v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1]; }

  // ---------- 検証の窓口
  api() {
    const G = this, box = (x, y, z, r) => [[x - r, y - r, z - r], [x + r, y + r, z + r]];
    return {
      ready: true, game: this,
      state: () => ({ stage: G.stageIdx, loop: G.loop, t: G.t, rocks: G.field.rocks.map((r) => ({ id: r.id, size: r.size, x: r.x, y: r.y, z: r.z, r: r.S.r, hp: r.hp, state: r.state, egg: r.egg, held: r.held ?? null })), tiles: { placed: G.path.placed, total: G.path.count }, gems: { set: G.gemsSet, total: G.gate.cellCount, loose: G.live.filter((l) => l.state !== 'fly').length, inFlight: G.live.filter((l) => l.state === 'fly').length }, birds: Math.min(5, 1 + G.cleared), chain: { best: G.chain.best, now: G.chain.now }, gateOpen: G.done, leaving: G.leaving, bodies: G.world.bodies.length, awake: G.world.bodies.filter((b) => !b.asleep).length, rows: rowsUsed(), camera: { x: G.walker.x, y: G.walker.y, z: G.walker.z, yaw: G.walker.yaw, pitch: G.walker.pitch }, fps: 1000 / G.ms, cpu: G.cpu, scale: G.scale, calls: G.pipe.stats.calls, tris: G.pipe.stats.tris, lastTap: G.lastTap, fracturer: G.fracturer.mode, errors }),
      tap: (x, y) => { const o = { clientX: x, clientY: y, pointerId: 77, pointerType: 'touch', bubbles: true, cancelable: true }, el = document.elementFromPoint(x, y) || G.canvas; el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new PointerEvent('pointerup', o)); },
      drag: (x0, y0, x1, y1) => { const e = (n, x, y) => G.canvas.dispatchEvent(new PointerEvent(n, { clientX: x, clientY: y, pointerId: 78, bubbles: true, cancelable: true })); e('pointerdown', x0, y0); for (let i = 1; i <= 8; i++) e('pointermove', x0 + ((x1 - x0) * i) / 8, y0 + ((y1 - y0) * i) / 8); e('pointerup', x1, y1); },
      tapRock: (id) => { const r = G.field.rocks.find((q) => q.id === id); if (!r || r.state === 'open') return false; const o = G.pipe.cam.position, d = new THREE.Vector3(r.x - o.x, r.y + r.S.r * 0.25 - o.y, r.z - o.z).normalize(); G.userT = G.t; G.knock({ rock: r, ...G.field.surface(r, new THREE.Ray(o.clone(), d)) }, performance.now()); return true; },
      tapGem: (i) => { const l = G.live.filter((q) => q.state !== 'fly')[i]; if (l) G.collect(l, true); return !!l; }, tapGate: () => { if (G.done) G.leave(); return G.done; }, goStage: (n) => { G.veil = null; G.hud.veil(0); G.load(n); },
      step: (dt, n = 1) => { for (let i = 0; i < n; i++) G.tick(dt); }, render: () => G.draw(), pause: (b) => { G.paused = b; }, project: (x, y, z) => G.project(x, y, z), view: (x, z, yaw, pitch) => { Object.assign(G.walker, { x, z, yaw, pitch, y: null, goal: null, face: null, path: null, vy: 0, vp: 0 }); G.walker.update(0.0001, [], null); },
      semantics: () => [...G.field.rocks.filter((r) => r.state !== 'open').map((r) => ({ id: r.id, type: r.size === 'B' ? 'rolling_geode' : r.size === 'G' ? 'great_geode' : 'rock', position: [r.x, r.y, r.z], bounds: box(r.x, r.y, r.z, r.S.r), movable: r.size === 'B', interact: 'tap', collision: 'solid' })), ...G.field.rocks.flatMap((r) => (r.frags || []).filter((a) => a && a.state !== 'held' && a.state !== 'gone' && a.scale > 0).map((a) => ({ id: `${r.id}_shard_${a.i}`, type: 'shard', position: [a.x, a.y, a.z], bounds: box(a.x, a.y, a.z, a.q.rmax * a.scale), movable: true, interact: 'none', collision: 'solid' }))), ...[G.stage, G.gate, G.path, G.birds, G.gems, G.fx, G.hammer, G.hud].flatMap((p) => p.semantics?.() || [])],
      sceneCount: () => sceneCount([G.stage.group, G.gate.group, G.path.group, G.birds.group, G.gems.group, G.hammer.group], G.field, G.api_.semantics()),
    };
  }
}
const pathLen = (p) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
function spin(g, dt, w) { const h = w * dt * 0.5, { qx, qy, qz, qw } = g; g.qx = qx + h * qz; g.qy = qy + h * qw; g.qz = qz - h * qx; g.qw = qw - h * qy; const l = Math.hypot(g.qx, g.qy, g.qz, g.qw) || 1; g.qx /= l; g.qy /= l; g.qz /= l; g.qw /= l; }

const G = new Game(); G.load(clamp(+(Q.get('stage') || 0), 0, 2)); window.__game = G.api_ = G.api(); if (Q.get('pause')) { G.paused = true; } G.draw(); window.__done = true; requestAnimationFrame((t) => G.frame(t));
