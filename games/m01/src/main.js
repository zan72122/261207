// ゆきをあつめて ゆきだるま — 進行と操作
import * as THREE from 'three';
import { clamp, damp, ease, easeOutBack, lch, mix, sat, smooth, PI, TAU, rng } from './util.js';
import { SnowField } from './snowfield.js';
import { snowMaterial } from './snowmat.js';
import { World } from './world.js';
import { FX } from './fx.js';
import { Post } from './post.js';
import { Sound } from './audio.js';
import { ROSTER, animalMaterial, buildAnimal, rig } from './animals.js';
import { ITEMS, itemGeo } from './decor.js';
import { Ball, Snowman } from './snowman.js';
import { Actor } from './actor.js';

const V3 = THREE.Vector3, HOME = new V3(0, 0, -1.5), MINB = .8, MAXB = 1.62, HEADK = .74;
const canvas = document.getElementById('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1.33, 1, 260), post = new Post(renderer), sound = new Sound(), field = new SnowField(), world = new World(scene, field);
const ballMat = snowMaterial(world.shared, 'ball'), furMat = animalMaterial(world.shared), fx = new FX(scene, (x, z) => field.height(x, z), ballMat);

const G = { stage: 'load', phase: 0, amount: 0, joined: 0, invited: 0, time: 0, idle: 0, cycle: 0, t: 0 };
let ball = null, man = null, actors = [], tray = [], family = [], hint = null, ghost = null, queue = [], joinT = 0, seed = null, quality = 1, W = 1, H = 1, px = 1, readyAt = 0;
const cam = { p: new V3(0, 11, 19), l: new V3(0, .5, 0), pT: new V3(0, 11, 19), lT: new V3(0, .5, 0), shake: 0, k: 1.2 };
const look = new V3(0, 0, 4), camFlat = new V3(0, 0, 18);

// ---- 画面 ----
function resize() {
  W = Math.max(1, innerWidth); H = Math.max(1, innerHeight); const dpr = Math.min(devicePixelRatio || 1, 2) * quality, w = Math.round(W * Math.min(dpr, 1920 * quality / W)), h = Math.round(w * H / W);
  renderer.setPixelRatio(1); renderer.setSize(w, h, false); post.size(w, h); camera.aspect = W / H; camera.fov = clamp(2 * Math.atan(Math.tan(17 * PI / 180) * Math.max(1, 1.36 / camera.aspect)) * 180 / PI, 20, 80); camera.updateProjectionMatrix(); px = h / (2 * Math.tan(camera.fov * PI / 360)); fx.u.uPx.value = world.fallU.uPx.value = px; if (tray.length) layTray();
}
function project(v) { const q = tmpV.copy(v).applyMatrix4(camera.matrixWorldInverse), d = -q.z; q.applyMatrix4(camera.projectionMatrix); return { x: (q.x * .5 + .5) * W, y: (.5 - q.y * .5) * H, ppu: H / (2 * Math.tan(camera.fov * PI / 360)) / Math.max(.1, d), d }; }
const tmpV = new V3(), ray = new THREE.Raycaster();
function ground(x, y, h = 0) { ray.setFromCamera(new THREE.Vector2(x / W * 2 - 1, 1 - y / H * 2), camera); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -.02) return new V3(o.x + d.x * 40, 0, -7); const t = (h - o.y) / d.y; return new V3(o.x + d.x * t, h, o.z + d.z * t); }

// ---- 準備 ----
const peekSpots = () => {
  const b = world.bushSpots, mk = (i, dx, lift = .42) => { const [x, z, s] = b[i], l = Math.hypot(x, z + .5); return { p: new V3(x + dx + x / l * .32, 0, z + (z + .5) / l * .45 - .28), y: field.height(x, z), lift: lift * s }; }, rope = (s, t) => { const p = world.ropeAt(s, t); return { p, y: p.y, lift: 0, rope: 1 }; };
  const spots = [mk(3, -.35), rope(-1, .6), mk(7, -.35, .5), mk(6, -.45, .62), mk(2, -.3, .5), rope(1, .4), mk(8, -.3, .42), mk(4, -.35, .42), mk(9, 0, .3), rope(-1, .8), mk(1, 0, .3), mk(7, .6, .25), mk(3, .6, .3), rope(1, .2), mk(8, .65, .25), mk(2, .6, .45), mk(6, .55, -.1)];
  return spots;
};
const slotTmp = new V3();
const env = {
  time: 0, look, cam: camFlat, ground: (x, z) => field.height(x, z),
  solids: () => { const a = family.map(m => ({ x: m.g.position.x, z: m.g.position.z, r: m.R * m.g.scale.x })); if (man) a.push({ x: HOME.x, z: HOME.z, r: man.R }); if (ball && G.stage === 'roll') a.push({ x: ball.p.x, z: ball.p.z, r: ball.r }); return a; },
  slotPos(s, o) {
    if (s.perch !== undefined) { if (man) o.copy(man.perch(s.perch)); o.dir = 0; return o; }
    const n = ring.n, b = sound.beat % 32, k = b < 4 ? -ease(b / 4) : b < 8 ? -1 + ease((b - 4) / 4) : 0, dir = b < 4 ? -1 : b < 8 ? 1 : 0, s0 = s.a + k * .55, a = s0 - .2 * Math.sin(2 * s0), rx = ring.rx, rz = ring.rz;
    o.set(HOME.x + Math.sin(a) * rx, 0, HOME.z + .35 + Math.cos(a) * rz); o.tx = Math.cos(a) * rx; o.tz = -Math.sin(a) * rz; const l = Math.hypot(o.tx, o.tz); o.tx /= l; o.tz /= l; o.dir = dir; return o;
  },
  step(a, side) { if (a.air > .2) return; const r = .1 * a.size + .03, x = a.p.x + Math.cos(a.yaw) * side * .11 * a.size, z = a.p.z - Math.sin(a.yaw) * side * .11 * a.size; field.carve(x, z, r + .05, .05 + .035 * a.size, .015); if (a.vel > 1.5 && Math.random() < .4) fx.puff(x, field.height(x, z) + .08, z, 0, .4, 0, .35 * a.size, .5, .35); },
  land(a) { const y = field.height(a.p.x, a.p.z); field.carve(a.p.x, a.p.z, .3 * a.size, .09, .03); for (let i = 0; i < 5; i++) { const q = Math.random() * TAU; fx.puff(a.p.x, y + .08, a.p.z, Math.cos(q) * 1.3, .5, Math.sin(q) * 1.3, .5 * a.size, .6, .4); } },
  arrived(a) { onArrive(a); },
  wander(a, g) { if (G.phase === 2 && (G.stage === 'toDeco' || G.stage === 'deco' || G.stage === 'wake')) return g.set((a.i % 2 ? 1 : -1) * (man.R + 1.2 + Math.random() * (6.2 - man.R)), 0, -4.6 + Math.random() * 2.2); if (G.stage === 'gather' || G.stage === 'party') return g.set((a.i % 2 ? 1 : -1) * (6.9 + Math.random() * 1.3), 0, -3.6 + Math.random() * 5.6); for (let i = 0; i < 12; i++) { const q = Math.random() * TAU, r = G.stage === 'roll' ? 1 : .8; g.set(Math.sin(q) * 7.4 * r * (.72 + Math.random() * .28), 0, -.6 + Math.cos(q) * 4.8 * r); if (g.z < 3.4 && !env.solids().some(s => Math.hypot(s.x - g.x, s.z - g.z) < s.r + a.size * .5 + .3) && !actors.some(b => b !== a && b.state === 'play' && Math.hypot(b.p.x - g.x, b.p.z - g.z) < 1.1)) return g; } return g; },
  friend(a) { const l = actors.filter(b => b !== a && b.state === 'play' && !b.flyer && Math.hypot(b.p.x - a.p.x, b.p.z - a.p.z) < 6); return l[Math.random() * l.length | 0]; },
  toss(a, m) { const x = a.p.x, z = a.p.z, y = field.height(x, z) + a.size * .8, tx = m ? m.p.x : x + Math.sin(a.yaw) * 3, tz = m ? m.p.z : z + Math.cos(a.yaw) * 3, t = .75, ty = m ? field.height(tx, tz) + m.size * .7 : 0; throws.push({ p: new V3(x, y, z), v: new V3((tx - x) / t, (ty - y) / t + 8.5 * t / 2, (tz - z) / t), t, m }); },
};
const throws = [], ring = { n: 8, rx: 3.6, rz: 2.5 };
const throwMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.11, 2), ballMat, 12); throwMesh.frustumCulled = false; throwMesh.castShadow = true; scene.add(throwMesh);

function newBall(x, z, r = .36) { ball = new Ball(scene, ballMat); ball.p.set(x, 0, z); ball.r = r; ball.pop = 1; const y = field.height(x, z); fx.burst(x, y + .2, z, 14, 1.8, .7); for (let i = 0; i < 8; i++) { const a = Math.random() * TAU; fx.lump(x, y + .2, z, Math.cos(a) * 1.6, 2.4 + Math.random(), Math.sin(a) * 1.6, .05 + Math.random() * .06); } ball.hop = .01; ball.hv = 3.2; return ball; }

// ---- 指 ----
const ptr = { id: null, x: 0, y: 0, down: false, moved: 0, t: 0, item: null }; let lastTap = 0;
canvas.addEventListener('pointerdown', e => { e.preventDefault(); sound.start(); G.idle = 0; if (ptr.down) { tap(e.clientX, e.clientY); return; } try { canvas.setPointerCapture(e.pointerId); } catch { } Object.assign(ptr, { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, down: true, moved: 0, t: G.time, item: null, onSeed: false }); press(); }, { passive: false });
addEventListener('pointermove', e => { if (!ptr.down || e.pointerId !== ptr.id) return; ptr.moved += Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y); ptr.x = e.clientX; ptr.y = e.clientY; G.idle = 0; drag(); });
const release = e => { if (e.pointerId !== ptr.id) return; const was = ptr.down; ptr.down = false; ptr.id = null; if (was) { sound.start(); lift(e.type === 'pointercancel'); } };
document.addEventListener('touchend', () => sound.start()); // iPadは指を離した時にだけ音を許す
addEventListener('pointerup', release); addEventListener('pointercancel', release);
for (const n of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) { sound.ctx?.suspend?.(); ptr.down = false; ptr.id = null; } else { sound.ctx?.resume?.(); last = performance.now(); } });

function press() {
  if (G.stage === 'deco') { const it = pickTray(ptr.x, ptr.y); if (it) { ptr.item = it; it.held = 1; it.pop = 1; sound.pop(2, .07); } }
  else if (seed && ball) { const p = project(tmpV.set(ball.p.x, field.height(ball.p.x, ball.p.z) + ball.r, ball.p.z).clone()); ptr.onSeed = Math.hypot(p.x - ptr.x, p.y - ptr.y) < Math.max(90, p.ppu * ball.r * 2.2); if (ptr.onSeed) { ball.pop = 1; sound.pop(1, .08); } }
}
function drag() {
  if (ptr.onSeed && seed && ptr.moved > 14) startCycle();
  else if (G.stage !== 'roll' && G.stage !== 'deco' && G.stage !== 'load' && ptr.moved > 10) trace();
}
// 雪だるまの完成後も、指で雪に線が描ける
let traceP = null;
function trace() { const g = ground(ptr.x, ptr.y); if (g.z > 8.5 || g.z < -7 || Math.abs(g.x) > 11) { traceP = null; return; } const f = traceP && Math.hypot(traceP.x - g.x, traceP.z - g.z) < 3 ? traceP : g, n = Math.ceil(Math.hypot(g.x - f.x, g.z - f.z) / .1) || 1; for (let i = 1; i <= n; i++) { const x = mix(f.x, g.x, i / n), z = mix(f.z, g.z, i / n); field.carve(x, z, .22, .12, .035); if (Math.random() < .3) fx.spark(x, field.height(x, z) + .15, z, [1.2, 1.3, 1.6], .7, .3, .8); } sound.roll(3, .5, .016); look.set(g.x, 0, g.z); traceP = g; }

function lift(cancel) {
  traceP = null;
  if (ptr.item) { const it = ptr.item; it.held = 0; ptr.item = null; if (!cancel) fly(it); return; }
  if (!cancel && ptr.moved < 16 && G.time - ptr.t < .8) tap(ptr.x, ptr.y);
}
function tap(x, y) {
  if (G.stage === 'load') return; sound.start();
  if (G.stage === 'deco') { const it = pickTray(x, y); if (it) return fly(it); }
  // 動物
  let best = null, bd = 1; for (const a of actors) { if (a.state === 'hidden') continue; const p = project(new V3(a.mesh.position.x, a.mesh.position.y + a.size * .62, a.mesh.position.z)), d = Math.hypot(p.x - x, (p.y - y) * .8) / Math.max(38, p.ppu * a.size * .52); if (d < bd) { bd = d; best = a; } }
  if (best) { best.poke(); sound.voice(best.def.voice, clamp(best.p.x / 9, -.7, .7), 1.25); const m = best.mesh.position; fx.sparks(m.x, m.y + best.size * .9, m.z, 9, [1.7, .9, 1.1], 1.6, .42, .9); return; }
  // 飾りの着せ替え・雪だるま
  for (const m of [man, ...family]) if (m) {
    const id = m.r ? m.pick(v => project(v), x, y) : null; if (id) { const o = m.change(id), w = new V3().setFromMatrixPosition(o.mesh.matrixWorld); sound.note(5 + o.v * 2); sound.swish(); if (id === 'bell') sound.bell(); fx.sparks(w.x, w.y, w.z + .2, 14, [1.7, 1.3, .7], 1.7, .45, .9); m.wave = Math.max(m.wave, m.alive ? 1 : 0); return; }
    const q = m.g.position, c = project(new V3(q.x, q.y + m.h * .5 * m.g.scale.x, q.z)); if (Math.abs(c.x - x) < m.R * 1.05 * m.g.scale.x * c.ppu && Math.abs(c.y - y) < m.h * .56 * m.g.scale.x * c.ppu) {
      if (m.alive) { m.jump(4.6); m.wave = 1; sound.boing(); if (m === man) actors.forEach((a, i) => { if (a.state === 'dance') setTimeoutG(() => a.bounce(3.6 + Math.random()), .12 + i * .035); }); } else { m.kick(.9); sound.thud(.5); fx.burst(q.x, q.y + m.h * .5, q.z + m.R, 10, 1.4, .6); } return;
    }
  }
  if (seed && ball) { const p = project(new V3(ball.p.x, field.height(ball.p.x, ball.p.z) + ball.r, ball.p.z)); if (Math.hypot(p.x - x, p.y - y) < Math.max(70, p.ppu * ball.r * 2)) { startCycle(); return; } }
  // ランタン・木・茂み
  for (let i = 0; i < world.lanterns.length; i++) { const l = world.lanterns[i], p = project(new V3(l.p.x, l.p.y - .35, l.p.z)); if (Math.hypot(p.x - x, p.y - y) < Math.max(26, p.ppu * .4)) { l.pop = 1; sound.note(3 + i % 11, .1); if (l.to > .2) fx.sparks(l.p.x, l.p.y - .35, l.p.z, 8, [l.c.r * 2, l.c.g * 2, l.c.b * 2], 1, .35, .8); return; } }
  let tb = null, td = 1; for (const t of [...world.bushes, ...world.trees]) { if (!t.small && t.near !== 1) continue; const p = project(new V3(t.x, t.y + t.h * .45, t.z)), dx = Math.abs(p.x - x) / (p.ppu * (t.small ? .95 : 1.0) * (t.small ? 1 : t.s)), dy = Math.abs(p.y - y) / (p.ppu * t.h * .55), d = Math.max(dx, dy) + (t.small ? 0 : .2) + p.d * .002; if (d < td) { td = d; tb = t; } }
  if (tb) { const full = world.shakeTree(tb); if (tb.small) tb.snow = Math.max(tb.snow, .2); sound.soft(full ? .12 : .05); if (full) setTimeoutG(() => sound.thud(.55), .5); for (const a of actors) if (a.state === 'peek' && Math.hypot(a.p.x - tb.x, a.p.z - tb.z) < 1.6) { a.cheer = 1; sound.voice(a.def.voice, 0, .7); } return; }
  // 雪の上
  const g = ground(x, y); if (g.z > -8 && g.z < 9) { const y0 = field.height(g.x, g.z); fx.burst(g.x, y0 + .1, g.z, 9, 1.5, .6); for (let i = 0; i < 4; i++) fx.lump(g.x, y0 + .1, g.z, (Math.random() - .5) * 2, 2 + Math.random() * 1.5, (Math.random() - .5) * 2, .04 + Math.random() * .05); field.carve(g.x, g.z, .3, .1, .04); sound.soft(.06); if (G.stage === 'roll' && ball) { ball.goal = g.clone(); ball.goalT = 2.2; } }
}
const later = []; const setTimeoutG = (f, t) => later.push({ f, t: G.time + t });

// ---- 段階1：雪玉ころがし ----
const amountOf = () => G.phase === 0 ? sat((ball.r - .36) / (MAXB - .36)) * .62 : G.phase === 1 ? .62 * sat((man.R - .36) / (MAXB - .36)) + .38 * sat((ball.r - .34) / (MAXB * HEADK - .34)) : G.amount;
// 小さくても8匹。いっぱい育てると17匹まで。
const crowd = a => clamp(8 + Math.floor((a - .3) / .7 * 9.35), 8, 17);
function invite(a) { // 雪玉が育つたびに、1匹ずつ茂みから顔を出す
  const n = a < .3 ? Math.floor(a / .3 * 8) : crowd(a);
  while (G.invited < n && G.invited < actors.length) { const i = G.invited++, k = actors[i]; if (k.state === 'hidden') { k.peek(); setTimeoutG(() => { sound.pop(i % 6); sound.voice(k.def.voice, clamp(k.p.x / 9, -.7, .7), .7); }, .05); const y = k.spot.y + .8; fx.burst(k.p.x, y, k.p.z + .3, 9, 1.2, .6); } else { k.cheer = 1; k.bounce(3); } world.light(i, .24); }
}
function rollUpdate(dt) {
  const maxR = G.phase ? man.R * HEADK : MAXB, minR = G.phase ? man.R * .5 : MINB, f = field, y0 = f.height(ball.p.x, ball.p.z);
  let tx = null, tz; if (ptr.down && !ptr.item && G.time - ptr.t > .03) { const g = ground(ptr.x, ptr.y, ball.r * .5); tx = g.x; tz = g.z - .15; ball.goalT = 0; } else if (ball.goalT > 0) { ball.goalT -= dt; tx = ball.goal.x; tz = ball.goal.z; }
  const ready = ball.r >= minR; let sp = 0;
  if (tx !== null) { let dx = tx - ball.p.x, dz = tz - ball.p.z; const d = Math.hypot(dx, dz), want = Math.min(ptr.down ? 9 : 4.5, d * 7) / (d || 1); ball.v.x = damp(ball.v.x, dx * want, 9, dt); ball.v.z = damp(ball.v.z, dz * want, 9, dt); } else { const k = Math.exp(-2.6 * dt); ball.v.x *= k; ball.v.z *= k; }
  // 育ちきった玉・離した玉は、光る輪へやさしく吸い寄せられる
  const hx = HOME.x - ball.p.x, hz = HOME.z - ball.p.z, hd = Math.hypot(hx, hz), pull = ready && G.lock <= 0 ? (hd < 1.9 + ball.r * .4 && tx === null ? 5 : 0) + (ball.r >= maxR - .001 && tx === null && G.idle > 1.2 ? 2.4 : 0) : 0;
  if (pull) { ball.v.x = damp(ball.v.x, hx / (hd || 1) * pull, 3, dt); ball.v.z = damp(ball.v.z, hz / (hd || 1) * pull, 3, dt); }
  let nx = clamp(ball.p.x + ball.v.x * dt, -8.6 + ball.r, 8.6 - ball.r), nz = clamp(ball.p.z + ball.v.z * dt, -4.6 + ball.r * .4, 7.2 - ball.r);
  for (const m of [G.phase ? man : null, ...family]) if (m) { const mx = m.g.position.x, mz = m.g.position.z, R = m.R * m.g.scale.x + ball.r * .92, d = Math.hypot(nx - mx, nz - mz); if (m === man && ready && d < R + .55) { seat(); return; } if (d < R) { nx = mx + (nx - mx) / d * R; nz = mz + (nz - mz) / d * R; if (m === man && G.time - (G.bump || 0) > .8) { G.bump = G.time; m.kick(.5); sound.thud(.4); } } }
  const dx = nx - ball.p.x, dz = nz - ball.p.z, ds = Math.hypot(dx, dz); sp = ds / Math.max(dt, .001);
  if (ds > 1e-5) {
    const n = Math.ceil(ds / .09); let fresh = 0; for (let i = 1; i <= n; i++) fresh += f.carve(ball.p.x + dx * i / n, ball.p.z + dz * i / n, ball.r * .72 + .06, Math.min(.3, .1 + ball.r * .15), .03 + ball.r * .05); fresh /= n;
    ball.roll(dx, dz); const g = ds * (G.phase ? .0245 : .0305) * (.3 + .7 * fresh) * (ball.r < minR ? 1.25 : 1); const r0 = ball.r; ball.r = Math.min(maxR, ball.r + (ball.demo > 0 && !ptr.down ? (r0 < .5 ? g * .6 : 0) : g)); const got = ball.r - r0;
    ball.p.x = nx; ball.p.z = nz; const k = ds * (.5 + fresh);
    G.spray = (G.spray || 0) + k; while (G.spray > .16) { G.spray -= .16; const a = Math.atan2(dx, dz) + (Math.random() - .5) * 2.4, sx = nx - dx / ds * ball.r * .2 + Math.sin(a) * ball.r * .7, sz = nz - dz / ds * ball.r * .2 + Math.cos(a) * ball.r * .7; fx.puff(sx, y0 + .1, sz, Math.sin(a) * 1.1, .8 + Math.random() * .7, Math.cos(a) * 1.1, .35 + ball.r * .45, .7, .42); if (Math.random() < .3) fx.lump(sx, y0 + .12, sz, Math.sin(a) * 1.6, 1.6 + Math.random() * 1.4, Math.cos(a) * 1.6, .025 + Math.random() * .045 * (1 + ball.r)); }
    if (got > 0) { G.grow = (G.grow || 0) + got; if (G.grow > .125) { G.grow = 0; ball.pop = .8; sound.note(Math.floor((ball.r / maxR) * 9), .1); fx.sparks(nx, y0 + ball.r * 1.7, nz, 7, [1.4, 1.35, 1.6], 1.5, .42, .8); } if (ball.r >= maxR && r0 < maxR) { sound.chime(4); ball.pop = 1; fx.sparks(nx, y0 + ball.r, nz, 34, [1.7, 1.35, .7], 3, .55, 1.2); } }
  }
  ball.demo = Math.max(0, (ball.demo || 0) - dt); sound.roll(sp, ball.r, dt); ball.pop = Math.max(0, ball.pop - dt * 2); if (ball.hop > 0 || ball.hv) { ball.hv = (ball.hv || 0) - 14 * dt; ball.hop = Math.max(0, ball.hop + ball.hv * dt); if (ball.hop === 0) { if (ball.hv < -2) { fx.burst(ball.p.x, y0 + .1, ball.p.z, 8, 1.4, .5); } ball.hv = 0; } }
  let gy = f.height(ball.p.x, ball.p.z); ball.y = damp(ball.y ?? gy, gy, 18, dt); ball.place(ball.y); G.amount = amountOf(); invite(G.amount);
  if (sp > 1) for (const b of world.bushes) if (b.snow > .6 && Math.hypot(b.x - nx, b.z - nz) < ball.r + .95) { world.shakeTree(b); sound.soft(.08); }
  look.set(ball.p.x, 0, ball.p.z); G.ready = ready; G.lock = Math.max(0, (G.lock || 0) - dt);
  // 輪に入ったら体になる（通りすぎるだけのときは吸わない）
  if (ready && G.phase === 0) { G.dwell = hd < .75 + ball.r * .35 ? (G.dwell || 0) + dt * (tx === null || !ptr.down ? 3 : 1) : 0; if (G.dwell > .55) seat(); }
}
function seat() { // 体を据える／頭がぴょんと乗る
  sound.roll(0, 1, .016); G.stage = 'seat'; G.t = 0; G.from = ball.m.position.clone(); G.fq = ball.m.quaternion.clone(); ball.v.set(0, 0, 0); sound.boing(); G.dwell = 0;
}
function seatUpdate(dt) {
  G.t += dt; const u = sat(G.t / (G.phase ? .85 : .6)), e = ease(u), y = field.height(HOME.x, HOME.z), to = G.phase ? new V3(HOME.x, y + man.R * 1.68 + ball.r * .82, HOME.z) : new V3(HOME.x, y + ball.r * .88, HOME.z);
  ball.m.position.lerpVectors(G.from, to, e); ball.m.position.y += Math.sin(u * PI) * (G.phase ? 1.7 : .5); const s = 1 + .1 * Math.sin(u * PI); ball.m.scale.set(ball.r / s, ball.r * s, ball.r / s);
  if (u < 1) return; const b = ball; ball = null; scene.remove(b.m); G.t = 0;
  if (G.phase === 0) { man = new Snowman(scene, b, furMat, HOME.clone()); field.mound(HOME.x, HOME.z, man.R * 1.08, .16); sound.thud(1); fx.burst(HOME.x, y + .2, HOME.z, 26, 3, 1.1); man.kick(1); cam.shake = .5; G.phase = 1; G.stage = 'roll'; const a = Math.random() < .5 ? -1 : 1; setTimeoutG(() => { newBall(a * 2.6, 3.0, .34); sound.pop(0); G.lock = .3; }, .7); G.lock = 1; }
  else { man.putHead(b); sound.thud(.8); sound.tada(); fx.burst(HOME.x, y + man.R * 1.8, HOME.z, 22, 2.4, .9); man.kick(1.4); cam.shake = .4; G.phase = 2; G.stage = 'toDeco'; for (const a of actors) if (a.state === 'play') { a.act = 'go'; env.wander(a, a.goal); a.fast = 1.7; a.at = 9; } }
  actors.forEach(a => { if (a.state === 'peek') a.cheer = 1; });
}

// ---- 段階2：飾りつけ ----
function openTray() {
  G.stage = 'deco'; G.t = 0; sound.mode = 'soft'; world.hourTo = .95; const r = rng(G.cycle * 77 + 5); const pickV = {}; tray = ITEMS.map((it, i) => { const v = G.cycle === 0 ? 0 : pickV[it.k] ??= r() * 4 | 0, m = new THREE.Mesh(itemGeo(it, v), furMat); m.castShadow = true; m.visible = false; scene.add(m); return { it, v, m, i, st: 'wait', t: -.25 - i * .13, pop: 0, held: 0, p: new V3(), q: new THREE.Quaternion(), s: 1 }; }); layTray(true);
}
function layTray(first) { // 画面の手前に2列。どの画面比でも指で押せる間隔になる
  camera.updateMatrixWorld(); const keepP = camera.position.clone(), keepQ = camera.quaternion.clone(); const v = view('deco'); camera.position.copy(v.p); camera.lookAt(v.l); camera.updateMatrixWorld();
  tray.forEach(t => { const row = t.i < 7 ? 0 : 1, c = t.i % 7, x = ((c - 3) / 3) * (row ? .80 : .845), y = row ? .905 : .705, g = ground((x * .5 + .5) * W, y * H); t.p.set(g.x, field.height(g.x, g.z), g.z); const e = project(t.p); t.s = clamp(W * .104 / e.ppu, .3, 1.6) * .92; if (first) field.mound(g.x, g.z, .4 * t.s / .9, .13); });
  camera.position.copy(keepP); camera.quaternion.copy(keepQ); camera.updateMatrixWorld();
}
function pickTray(x, y) { let b = null, bd = W * .085; for (const t of tray) if (t.st === 'tray') { const p = project(t.m.position), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; b = t; } } return b; }
function fly(t) { if (t.st !== 'tray') return; t.st = 'fly'; t.t = 0; t.a = t.m.position.clone(); t.qa = t.m.quaternion.clone(); t.sa = t.m.scale.x; sound.swish(); fx.burst(t.p.x, t.p.y + .15, t.p.z, 6, .9, .4); }
function trayUpdate(dt) {
  let left = 0; const done = ITEMS.length - tray.filter(t => t.st !== 'on').length;
  for (const t of tray) {
    if (t.st !== 'on') left++; t.t += dt; t.pop = Math.max(0, t.pop - dt * 2.2); const it = t.it;
    if (t.st === 'wait') { if (t.t < 0) continue; if (!t.m.visible) { t.m.visible = true; sound.note(t.i % 12, .07); fx.burst(t.p.x, t.p.y + .1, t.p.z, 6, 1, .45); } }
    const off = it.k === 'arm' ? -it.s * .55 * it.tray : 0, base = { hat: .14, scarf: .62, arm: .3, bell: .62, mouth: .55, nose: .42 }[it.k] ?? .6;
    if (t.st === 'wait' || t.st === 'tray') {
      const u = t.st === 'wait' ? sat(t.t / .5) : 1, hop = t.st === 'wait' ? Math.sin(u * PI) * 1.1 : 0, wig = G.idle > 5 ? Math.max(0, Math.sin(G.time * 2.2 - t.i * .7)) ** 8 : 0, k = t.s * easeOutBack(u) * (1 + .22 * Math.sin(t.pop * 10) * t.pop + wig * .16) * it.tray;
      let P = tmpV.set(t.p.x + off * t.s, t.p.y + base * t.s + hop + .03 * Math.sin(G.time * 1.8 + t.i) + wig * .15, t.p.z).clone(); if (t.held && ptr.item === t) { const g = ground(ptr.x, ptr.y - 14); const dir = g.sub(camera.position).normalize(); const d0 = camera.position.distanceTo(t.p) * .93; P = camera.position.clone().addScaledVector(dir, d0); P.x += off * t.s; }
      if (t.held) t.m.position.lerp(P, 1 - Math.exp(-22 * dt)); else t.m.position.lerp(P, t.st === 'wait' && u < .05 ? 1 : 1 - Math.exp(-14 * dt));
      t.m.quaternion.setFromEuler(new THREE.Euler(it.k === 'nose' ? .25 : -.35, (it.k === 'nose' ? .9 : 0) + .12 * Math.sin(G.time * .9 + t.i), (it.k === 'hat' ? .08 : 0) + .06 * Math.sin(G.time * 1.3 + t.i * 2) + wig * .2 * Math.sin(G.time * 20))); t.m.scale.setScalar(k); if (u >= 1 && t.st === 'wait') { t.st = 'tray'; }
    } else if (t.st === 'fly') {
      const u = sat(t.t / .62), e = ease(u), w = man.worldOf(it), q = w.p.clone(); t.m.position.lerpVectors(t.a, q, e); t.m.position.y += Math.sin(u * PI) * 1.5; t.m.position.z += Math.sin(u * PI) * 1.1; t.m.quaternion.slerpQuaternions(t.qa, w.q, e); t.m.rotateY(Math.sin(u * PI) * .9); t.m.scale.setScalar(mix(t.sa, w.s, e) * (1 + .3 * Math.sin(u * PI))); if (Math.random() < .7) fx.spark(t.m.position.x, t.m.position.y, t.m.position.z, [1.6, 1.3, .8], .4, .32, .7);
      if (u >= 1) { scene.remove(t.m); man.attach(it, t.m, t.v); t.st = 'on'; sound.note(done, .16); sound.thud(.28); if (it.k === 'bell') sound.bell(); fx.burst(w.p.x, w.p.y, w.p.z + .15, 9, 1.1, .5); fx.sparks(w.p.x, w.p.y, w.p.z + .2, 12, [1.7, 1.35, .8], 1.8, .45, .9); cam.shake = Math.max(cam.shake, .12); const a = actors.filter(a => a.state === 'peek' || a.state === 'play'); if (a.length) { const k = a[Math.random() * a.length | 0]; k.cheer = 1; if (k.state === 'play') k.bounce(3); } }
    }
  }
  if (!left) wake();
}

// ---- 段階3：目をさまし、動物が集まって踊る ----
function wake() {
  G.stage = 'wake'; G.t = 0; world.hourTo = 2; field.clearRest(); field.mound(HOME.x, HOME.z, man.R * 1.08, .16); sound.roll(0, 1, .016);
}
function wakeUpdate(dt) {
  G.t += dt; const y = man.g.position.y, h = man.h;
  if (G.t < 2.1) { const a = G.time * 7, k = G.t / 2.1; for (let i = 0; i < 2; i++) { const q = a + i * PI, r = man.R * (1.5 - .3 * k); fx.add(HOME.x + Math.cos(q) * r, y + k * h * 1.1, HOME.z + Math.sin(q) * r, 0, .4, 0, .5, 1.1, 1.7, 1.35, .7, 1, 1, -.2, 1); } if (Math.random() < .3) man.sqv += (Math.random() - .5) * 2; if (Math.floor(G.t * 7) !== Math.floor((G.t - dt) * 7)) sound.note(Math.floor(G.t * 7), .07); }
  else if (!man.alive) { man.alive = 1; man.blink = -.05; man.jump(5.4); man.wave = 1; sound.tada(); fx.sparks(HOME.x, y + h * .6, HOME.z + .5, 90, [1.8, 1.4, .8], 5, .6, 1.6); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; fx.crystal(HOME.x, y + h * .7, HOME.z, Math.cos(a) * 3.4, 1.8 + Math.random() * 2, Math.sin(a) * 2, .55, 2.6); } cam.shake = .5; }
  if (G.t > 3.5) startGather();
}
function startGather() {
  const n = crowd(G.amount), birds = []; G.stage = 'gather'; sound.mode = 'dance'; sound.parts = 0; G.joined = 0; G.target = n; man.dance = 1;
  const who = actors.slice(0, n), walkers = who.filter(a => !a.isBird); who.filter(a => a.isBird).forEach((a, i) => birds.push([a, i]));
  // 大きい子ほど奥、小さい子は手前。輪の右左に振り分ける。
  const m = walkers.length, sorted = [...walkers].sort((a, b) => b.size - a.size), rx0 = Math.max(man.R + 1.9, 2.2 + m * .245), gapB = Math.asin(sat((man.R + .95) / rx0)) * 1.15, slots = Array.from({ length: m }, (_, i) => ((i + .5) / m * 2 - 1) * (PI - gapB)).sort((a, b) => Math.cos(a) - Math.cos(b)); ring.n = m; ring.rx = Math.max(man.R + 1.9, 2.2 + m * .245); ring.rz = Math.max(man.R + 1.15, 1.75 + m * .115);
  sorted.forEach((a, i) => { a.nextSlot = { a: slots[i] }; }); birds.forEach(([a, i]) => { a.nextSlot = { perch: i }; }); queue = who; joinT = .5;
  for (const a of actors) if (!who.includes(a) && a.state !== 'hidden') a.state === 'play' || (a.state = a.state);
}
function gatherUpdate(dt) {
  joinT -= dt; if (joinT <= 0 && queue.length) { const a = queue.shift(); if (a.state === 'hidden') a.peek(); a.join(a.nextSlot); sound.voice(a.def.voice, clamp(a.p.x / 9, -.7, .7)); joinT = mix(2.1, 1.25, sat(G.joined / 9)); }
  if (G.joined >= G.target && G.stage === 'gather') finale();
}
function onArrive(a) {
  if (a.state !== 'dance') return; const i = G.joined++; sound.parts = G.joined; sound.chime(i); world.light(i, 1); const l = world.lanterns[i]; if (l) fx.sparks(l.p.x, l.p.y - .35, l.p.z, 14, [l.c.r * 2, l.c.g * 1.8, l.c.b * 1.8], 1.7, .5, 1.1);
  const m = a.mesh.position; fx.sparks(m.x, m.y + a.size, m.z, 12, [1.7, 1.2, .8], 2, .45, 1); man.wave = Math.max(man.wave, .8); man.look.set((a.p.x - HOME.x) * .12, 0, 0); a.cheer = .8;
}
function finale() { // 全員そろった：みんなで大きくジャンプ、空いっぱいの光
  G.stage = 'party'; G.t = 0; G.burst = 1; sound.tada(); man.jump(6); man.wave = 1; actors.forEach((a, i) => { if (a.state === 'dance') setTimeoutG(() => { a.bounce(4.8); a.cheer = 1; }, .1 + i * .03); }); for (let k = 0; k < 7; k++) setTimeoutG(() => skyFlower((k % 2 ? 1 : -1) * (2 + Math.random() * 6), 6.6 + Math.random() * 1.8, -6 - Math.random() * 2), .3 + k * .55);
}
function skyFlower(x, y, z) { const c = [[1.7, 1.2, .6], [.8, 1.4, 1.8], [1.7, .8, 1.3], [.8, 1.7, 1.1]][Math.random() * 4 | 0]; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, k = i % 2 ? 2.4 : 1.4; fx.add(x, y, z, Math.cos(a) * k, Math.sin(a) * k, .2, .55, 1.7, c[0], c[1], c[2], 1, 1, -.35, 1.1); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; fx.crystal(x, y, z, Math.cos(a) * 1.2, Math.sin(a) * 1.2, .2, .5, 2.2, c); } sound.chime(Math.random() * 5 | 0); }
function partyUpdate(dt) {
  G.t += dt; G.burst = Math.max(0, G.burst - dt * .12);
  if (G.t > 7 && !seed) { // 雪だるまが新しい雪玉をぽんと手前に投げてくれる
    seed = { t: 0 }; man.wave = 1; man.kick(.8); newBall(0, mix(3.9, 4.9, sat((man.h - 2) / 2.7)), .4); ball.m.visible = true; seed.from = man.g.position.clone().add(new V3(man.R, man.R * 2, .5)); sound.boing();
  }
  if (Math.random() < dt * .16) skyFlower((Math.random() - .5) * 15, 6.4 + Math.random() * 2, -6 - Math.random() * 2);
  if (seed && ball) { seed.t += dt; const u = sat(seed.t / .9), y = field.height(ball.p.x, ball.p.z); ball.pop = Math.max(0, ball.pop - dt * 2); ball.place(y); if (u < 1) { ball.m.position.lerpVectors(seed.from, ball.m.position.clone(), u); ball.m.position.y += Math.sin(u * PI) * 1.6; } else { if (!seed.l) { seed.l = 1; ball.pop = 1; fx.burst(ball.p.x, y + .1, ball.p.z, 14, 1.8, .6); field.carve(ball.p.x, ball.p.z, .45, .12, .05); sound.thud(.4); } const w = Math.max(0, Math.sin(G.time * 1.6)) ** 10; ball.m.position.y += w * .3; if (Math.random() < dt * 5) { const a = Math.random() * TAU; fx.add(ball.p.x + Math.cos(a) * .7, y + .1 + Math.random() * .8, ball.p.z + Math.sin(a) * .7, 0, .5, 0, .4, 1.2, 1.6, 1.4, .8, 1, 1, 0, 1); } } }
}

// ---- もう一度 ----
const HOMES = [[-6.3, -3.0, .62], [6.3, -3.0, .62], [-3.7, -4.7, .58], [3.8, -4.7, .58]];
function startCycle() {
  if (!seed || !man || !ball) return; seed = null; const m = man; man = null; m.dance = 0; m.baseYaw = 0; m.wave = 1; sound.boing();
  if (family.length === 4) { const o = family.shift(); o.leave = { t: 0, from: o.g.position.clone(), to: new V3(o.g.position.x * 1.7, 0, o.g.position.z * 2.1), s0: o.g.scale.x, s1: o.g.scale.x, gone: 1 }; leaving.push(o); }
  const used = family.map(f => f.home), k = [0, 1, 2, 3].find(i => !used.includes(i)); m.home = k; const [x, z, s] = HOMES[k]; m.leave = { t: 0, from: m.g.position.clone(), to: new V3(x, 0, z), s0: 1, s1: s, hops: 5 }; family.push(m);
  actors.forEach(a => a.leaveDance()); G.cycle++; G.stage = 'roll'; G.phase = 0; G.invited = 0; G.amount = 0; G.t = 0; G.lock = .4; G.dwell = 0; G.grow = 0; G.joined = 0; sound.mode = 'calm'; sound.parts = 0; world.hourTo = 0; world.lanterns.forEach((_, i) => world.light(i, 0)); field.clearRest(); queue = []; ball.v.set(0, 0, 0); ball.hop = 0; ball.y = undefined; ball.goalT = 0;
}
const leaving = [];
function familyUpdate(dt) {
  for (const m of [...family, ...leaving]) {
    if (m.leave) { const L = m.leave; L.t += dt / 2.6; const u = sat(L.t), n = 5, q = u * n, e = (Math.floor(q) + ease(q % 1)) / n; m.g.position.x = mix(L.from.x, L.to.x, e); m.g.position.z = mix(L.from.z, L.to.z, e); m.g.scale.setScalar(mix(L.s0, L.s1, e)); m.hop = Math.sin((q % 1) * PI) * .9; m.hv = 0; const f = Math.floor(q); if (f !== L.f) { L.f = f; if (f > 0) { m.sqv -= 3; sound.thud(.35); fx.burst(m.g.position.x, field.height(m.g.position.x, m.g.position.z) + .1, m.g.position.z, 10, 1.6, .7); field.carve(m.g.position.x, m.g.position.z, m.R * m.g.scale.x * .8, .12, .05); } } if (u >= 1) { m.hop = 0; if (L.gone) { scene.remove(m.g); leaving.splice(leaving.indexOf(m), 1); continue; } field.mound(L.to.x, L.to.z, m.R * L.s1 * 1.1, .12); m.leave = null; m.baseYaw = -Math.sign(L.to.x) * .3; } }
    if (Math.random() < dt * .08) m.wave = 1; m.beat = sound.beat; m.dance = damp(m.dance, G.stage === 'party' || G.stage === 'gather' ? 1 : .25, 2, dt); m.look.set((look.x - m.g.position.x) * .08, .05, 0); m.update(dt, field.height(m.g.position.x, m.g.position.z));
  }
}

// ---- 手がかり：てぶくろの手と、光る「雪だるまの影」 ----
function makeHints() {
  hint = new THREE.Mesh(itemGeo({ k: 'mitten' }, 0), furMat); hint.castShadow = true; hint.visible = false; hint.scale.setScalar(0); scene.add(hint);
  const gm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: 0 }, uTime: world.shared.uTime }, vertexShader: 'varying vec3 vN,vV; varying float vY; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); vY=(modelMatrix*vec4(position,1.)).y; gl_Position=projectionMatrix*mv; }', fragmentShader: 'varying vec3 vN,vV; varying float vY; uniform float uA,uTime; void main(){ float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2); float s=.7+.3*sin(vY*9.-uTime*3.); gl_FragColor=vec4(vec3(1.25,.62,.12),clamp((f*1.5+.16)*s*uA,0.,.95)); }' });
  ghost = new THREE.Group(); const sp = new THREE.SphereGeometry(1, 40, 28); ghost.b = new THREE.Mesh(sp, gm); ghost.h = new THREE.Mesh(sp, gm); ghost.mat = gm; ghost.add(ghost.b, ghost.h); ghost.position.copy(HOME); scene.add(ghost); ghost.a = 0;
}
function hintUpdate(dt) {
  G.idle += dt; let on = 0; const p = hint.position, u = (G.hintT = (G.hintT || 0) + dt);
  const show = (x, y, z, s = 1.15) => { on = s; if (hint.scale.x < .05) p.set(x, y, z); p.x = damp(p.x, x, 10, dt); p.y = damp(p.y, y, 10, dt); p.z = damp(p.z, z, 10, dt); };
  if (G.idle > (G.cycle || G.amount > .06 ? 5 : 1.6)) {
    if (G.stage === 'roll' && ball) { const c = u % 3.2, k = ease(c / 1.7), y = field.height(ball.p.x, ball.p.z) + ball.r; if (G.ready) { const x = mix(ball.p.x, HOME.x, k * .8), z = mix(ball.p.z, HOME.z, k * .8); if (c < 2.3) show(x + .35, y + ball.r * .7 + .5, z + ball.r + .3); } else { // お手本：手袋が雪玉を押して、いっしょに転がす
        const n = Math.floor(u / 3.2); if (G.demoN !== n || !G.demo) { G.demoN = n; G.demo = { x: ball.p.x, z: ball.p.z, d: ball.p.x > .4 ? -1 : 1 }; } const D = G.demo, x = D.x + D.d * k * 3.1, z = D.z + Math.sin(k * PI) * .5;
        if (c < 2.3) { show(x - D.d * (ball.r + .1), y + ball.r * .5 + .35, z + ball.r * .75 + .25); if (c > .35) { ball.goal = new V3(x, 0, z); ball.goalT = .12; ball.demo = .3; } } } }
    if (G.stage === 'deco') { const t = tray.filter(t => t.st === 'tray').sort((a, b) => Math.abs(a.p.x + 1) - Math.abs(b.p.x + 1))[0]; if (t) { const c = Math.sin(u * 4.2); show(t.p.x + .15, t.p.y + 1.35 * t.s + Math.max(0, c) * .4, t.p.z + .55, .95); } }
    if (G.stage === 'party' && seed && ball && G.idle > 9) { const c = u % 3.2, k = ease(c / 1.7); if (c < 2.3) show(ball.p.x + .5 + k * 2.2, 1.0, ball.p.z + .75, .8); }
  } else { G.hintT = 0; G.demo = null; }
  const s = damp(hint.scale.x, on, 9, dt); hint.scale.setScalar(s); hint.visible = s > .02; hint.rotation.set(-1.0, .15, -.18); 
  // 影は「いまの雪玉ならこの大きさ」を見せる
  let a = 0; if (G.stage === 'roll' && ball) { const R = G.phase ? man.R : Math.max(MINB, ball.r), y = field.height(HOME.x, HOME.z), hr = G.phase ? Math.max(man.R * .5, ball.r) : R * .72; ghost.b.scale.setScalar(damp(ghost.b.scale.x, R, 6, dt)); ghost.h.scale.setScalar(damp(ghost.h.scale.x, hr, 6, dt)); ghost.b.position.y = y + ghost.b.scale.x * .88; ghost.h.position.y = y + R * 1.68 + ghost.h.scale.x * .82; ghost.b.visible = G.phase === 0; a = G.ready ? 1 + .3 * Math.sin(G.time * 3.4) : .8; const P = world.shared.uPad.value; P.set(HOME.x, HOME.z, R * 1.25, damp(P.w, G.phase === 0 ? (G.ready ? 1.1 : .45) : 0, 4, dt)); if (G.ready && Math.random() < dt * 14) { const k = Math.random(); fx.add(mix(ball.p.x, HOME.x, k), y + ball.r * 1.2 + Math.sin(k * PI) * 1.3, mix(ball.p.z, HOME.z, k), (HOME.x - ball.p.x) * .4, .2, (HOME.z - ball.p.z) * .4, .42, 1, 1.7, 1.25, .6, 1, 1, 0, .4); } } else { const P = world.shared.uPad.value; P.w = damp(P.w, 0, 5, dt); }
  ghost.a = damp(ghost.a, a, 5, dt); ghost.mat.uniforms.uA.value = ghost.a; ghost.visible = ghost.a > .01;
}

// ---- カメラ ----
function view(n) {
  const h = man ? man.h : 3, z = sat((h - 2) / 2.7); switch (n) {
    case 'deco': return { p: new V3(0, 5.2 + h * .28, 12.6 + h * .82), l: new V3(0, .1 + h * .12, .2) };
    case 'wake': return { p: new V3(0, 2.6 + h * .3, 9.5 + h * 1.1), l: new V3(0, h * .52, HOME.z) };
    case 'gather': return { p: new V3(0, mix(4.6, 5.4, z), mix(14, 17.4, z)), l: new V3(0, mix(1.9, 2.5, z), -.4) };
    case 'party': return G.t < 6 ? { p: new V3(0, mix(2.9, 3.7, z), mix(12, 15.2, z)), l: new V3(0, mix(2.5, 3.35, z), -.4) } : { p: new V3(Math.sin(G.time * .11) * 2.6, mix(4.4, 5.0, z) + .5 * Math.sin(G.time * .17), mix(14.4, 17.4, z)), l: new V3(0, mix(2.2, 3.0, z), -.4) };
    default: return { p: new V3(0, 11.2, 17.6), l: new V3(0, .35, -.95) };
  }
}
function cameraUpdate(dt) {
  const n = { roll: 'roll', load: 'roll', seat: 'roll', toDeco: 'deco' }[G.stage] || G.stage, v = view(n); if (n === 'roll' && ball) { v.p.x += ball.p.x * .1; v.l.x += ball.p.x * .07; }
  const k = n === 'wake' ? 1.5 : 1.15; cam.p.lerp(v.p, 1 - Math.exp(-k * dt)); cam.l.lerp(v.l, 1 - Math.exp(-k * dt)); cam.shake = Math.max(0, cam.shake - dt * 1.6); const s = cam.shake * cam.shake * .22;
  camera.position.set(cam.p.x + Math.sin(G.time * 47) * s, cam.p.y + Math.sin(G.time * 53) * s, cam.p.z); camera.lookAt(cam.l); camera.updateMatrixWorld(); camFlat.set(camera.position.x, 0, camera.position.z);
}

// ---- 毎フレーム ----
function tick(dt) {
  G.time += dt; env.time = G.time; sound.update(dt); for (let i = later.length - 1; i >= 0; i--) if (later[i].t <= G.time) later.splice(i, 1)[0].f();
  if (G.stage !== 'roll') { const n = sound.rollG; if (n && !(ptr.down && G.stage !== 'deco')) n.gain.setTargetAtTime(0, sound.now, .06); }
  switch (G.stage) {
    case 'roll': if (ball) rollUpdate(dt); break;
    case 'seat': seatUpdate(dt); break;
    case 'toDeco': G.t += dt; if (G.t > 1.1) openTray(); break;
    case 'deco': trayUpdate(dt); break;
    case 'wake': wakeUpdate(dt); break;
    case 'gather': gatherUpdate(dt); break;
    case 'party': partyUpdate(dt); break;
  }
  if (man) { man.beat = sound.beat; if (G.stage === 'party' || G.stage === 'gather') { man.look.x = damp(man.look.x, clamp((look.x) * .07, -.4, .4), .6, dt); man.look.y = .04; } man.update(dt, field.height(HOME.x, HOME.z) - .1); if (man.landed) { sound.thud(.5); fx.burst(HOME.x, man.g.position.y + .1, HOME.z, 14, 2.6, .9); man.landed = 0; } }
  familyUpdate(dt); const bt = sound.beat; for (const a of actors) { if (a.state === 'play' && ball && G.stage === 'roll' && !a.flyer && Math.hypot(a.p.x - ball.p.x, a.p.z - ball.p.z) < ball.r + a.size * .45 + .35 && a.fast !== 1.5) a.hopAside(ball.p); a.update(dt, bt); }
  for (let i = throws.length - 1; i >= 0; i--) { const s = throws[i]; s.v.y -= 8.5 * dt; s.p.addScaledVector(s.v, dt); s.t -= dt; if (s.t <= 0) { throws.splice(i, 1); fx.burst(s.p.x, s.p.y, s.p.z, 7, 1.1, .5); sound.soft(.035); if (s.m && s.m.state === 'play') { s.m.bounce(2.6); s.m.cheer = .6; } } }
  const M = new THREE.Matrix4(); for (let i = 0; i < 12; i++) throwMesh.setMatrixAt(i, throws[i] ? M.makeTranslation(throws[i].p.x, throws[i].p.y, throws[i].p.z) : M.makeScale(0, 0, 0)); throwMesh.instanceMatrix.needsUpdate = true;
  if (Math.random() < dt * .09) { const t = world.trees[Math.random() * world.trees.length | 0]; if (t.near && world.shakeTree(t)) sound.soft(.03); }
  hintUpdate(dt); field.update(dt); cameraUpdate(dt); world.update(dt, camera, fx); fx.u.uTint.value.set(1, 1, 1).lerp(new THREE.Color(.62, .68, .95), world.night * .75); fx.update(dt); world.skyU.uBurst.value = G.burst || 0;
  G.smoke = (G.smoke || 0) + dt; if (G.smoke > .5) { G.smoke = 0; const c = world.chimney; fx.add(c.x, c.y, c.z, .1, .65, 0, 1.0, 4.2, .9, .92, .97, .3, 0, .05, .15); }
}
let shadowTick = 0;
function draw() { renderer.info.reset(); renderer.shadowMap.needsUpdate = shadowTick++ % 2 === 0; const f = camera.position.distanceTo(tmpV.set(0, 1.5, G.stage === 'roll' ? .5 : HOME.z + .6)); post.render(scene, camera, { exposure: world.exposure, focus: f, range: G.stage === 'roll' || G.stage === 'deco' ? 9.5 : 7.2, night: world.night, bloom: mix(.075, .13, world.night), time: G.time % 7 }); }
let last = 0, slow = 0, frames = 0, auto = true;
function loop(now) {
  requestAnimationFrame(loop); if (!auto || document.hidden) { last = now; return; } const raw = (now - last) / 1000; last = now; const dt = clamp(raw, .001, .05);
  // 重い端末では描画の細かさを自動で下げる
  if (G.time > 2) { frames++; slow += Math.min(raw, .1); if (frames >= 45 || slow > 1.6) { const a = slow / frames; if (a > .0235 && quality > .5) { quality = Math.max(.5, quality * .86); resize(); } frames = 0; slow = 0; } }
  tick(dt); draw();
}

// ---- 起動：動物を1匹ずつこねながら、雪玉の絵を育てる ----
async function boot() {
  const el = document.getElementById('load'), gap = () => new Promise(r => setTimeout(r, 0)); resize(); const spots = peekSpots();
  for (let i = 0; i < ROSTER.length; i++) { const b = buildAnimal(ROSTER[i]), r = rig(b, furMat); r.mesh.visible = false; scene.add(r.mesh); actors.push(new Actor(i, ROSTER[i], r, spots[i], env)); el.style.setProperty('--p', (i + 1) / (ROSTER.length + 1)); await gap(); }
  makeHints(); for (const it of ITEMS) for (let v = 0; v < 4; v++) itemGeo(it, v); await gap();
  G.stage = 'roll'; G.lock = 0; newBall(-1.4, 3.0, .36); for (const a of actors) a.mesh.visible = true; const im = new THREE.Mesh(itemGeo(ITEMS[1], 0), furMat); scene.add(im); for (let i = 0; i < 3; i++) tick(1 / 60); draw(); scene.remove(im); for (const a of actors) a.mesh.visible = false; tick(1 / 60);
  el.classList.add('done'); setTimeout(() => el.remove(), 900); last = performance.now(); G.idle = 0; requestAnimationFrame(loop);
}
addEventListener('resize', resize);
// 検証用の窓口。遊びの画面には何も出さない。
window.__game = {
  state: () => ({ stage: G.stage, phase: G.phase, r: ball?.r ?? null, ball: ball ? ball.p.toArray() : null, bodyR: man?.R ?? null, headR: man?.r ?? null, amount: G.amount, invited: G.invited, joined: G.joined, target: G.target ?? 0, dancing: actors.filter(a => a.state === 'dance').length, playing: actors.filter(a => a.state === 'play').length, visible: actors.filter(a => a.mesh.visible).length, tray: tray.map(t => ({ id: t.it.id, st: t.st })), on: man ? Object.keys(man.on).length : 0, seed: !!(seed && seed.t > 1), family: family.length, cycle: G.cycle, hour: world.hour, time: G.time, lit: world.lanterns.filter(l => l.to > .9).length, tris: renderer.info.render.triangles, calls: renderer.info.render.calls, quality }),
  step: (dt, n = 1, d = true) => { for (let i = 0; i < n; i++) tick(dt); if (d) draw(); }, manual: v => { auto = !v; last = performance.now(); },
  at: (x, y, z) => project(new V3(x, y, z)), item: id => { const t = tray.find(t => t.it.id === id); return t && project(t.m.position); }, who: i => { const m = actors[i].mesh.position; return project(new V3(m.x, m.y + actors[i].size * .6, m.z)); }, G, sound, world, actors, field, cam, camera, get man() { return man; }, get ball() { return ball; }, renderer,
};
boot();
