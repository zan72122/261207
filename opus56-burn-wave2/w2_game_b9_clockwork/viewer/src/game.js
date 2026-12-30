// game.js — 遊びの流れ。朝もやの止まった庭 → 六つの金の歯車を巻く → 正午、十二の鐘で花時計が一輪ずつ開く → やさしく巻き戻る
import * as THREE from 'three';
import { U } from './shade.js'; import { Stations } from './stations.js'; import { FlowerClock, FR } from './clock.js'; import { PETAL, WING, GOLD } from './touch.js'; import { lch } from './kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), R = Math.random, PI = Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
// 場所（x, z, 正面の向き）・受け持つ動力・目覚めの見せ場（目の位置の始めと終わり、見る所、画角）
export const ST = [
  { n: 'plaza', x: 0, z: 0, yaw: 0, pw: 3, eye: [[4.6, 3.6, 6.4], [2.2, 6.2, 7.0]], look: [[0, .3, 0], [0, -.2, -.6]], fov: 46 },
  { n: 'spring', x: -5.55, z: -5.55, yaw: PI / 4, pw: 0, eye: [[-3.4, 2.2, -2.0], [-5.2, 3.2, -7.0]], look: [[-10, 2.6, -18], [-13.8, 4.0, -28]], fov: 44 },
  { n: 'beds', x: -1.75, z: -8.15, yaw: 0, pw: 1, eye: [[-3.0, 2.6, -4.6], [-1.0, 4.2, -9.2]], look: [[-.5, -1.4, -18], [.6, -2.2, -25]], fov: 48 },
  { n: 'water', x: 5.55, z: -5.55, yaw: -PI / 4, pw: 2, eye: [[2.8, 2.2, -2.4], [4.8, 3.4, -8.2]], look: [[11, 1.8, -20], [14.4, 1.7, -30]], fov: 46 },
  { n: 'north', x: 8.9, z: -10.7, yaw: -.35, pw: 4, eye: [[9.4, .2, -8.4], [7.6, 1.9, -13.2]], look: [[5, -1.2, -34], [1, -.8, -52]], fov: 42 },
  { n: 'bridge', x: -8.4, z: -10.4, yaw: .35, pw: 5, eye: [[-9.6, .4, -8.8], [-8.2, 2.8, -13.0]], look: [[0, 3, -70], [4, 9.5, -138]], fov: 34 },
];
export class Game {
  constructor(o) {
    Object.assign(this, o); const { nav, world, touch } = this; this.t = 0; this.phase = 'intro'; this.pt = 0; this.done = 0; this.clockA = 0; this.clockB = 0; this.path = null; this.goal = null; this.spd = 0; this.turnR = 0; this.idle = 0; this.last = 0; this.timers = []; this.look = null; this.lookT = 0; this.trail = 0; this.walked = 0;
    this.clock = new FlowerClock((x, z) => 0); this.st = new Stations(ST.map(s => ({ ...s, pos: [s.x, nav.height(s.x, s.z, -2.4), s.z] }))); this.group = new THREE.Group(); this.group.add(this.clock.group, this.st.group); this.clock.cap.visible = false; this.props = [...this.st.shadow, ...this.clock.props.filter(p => p.mesh !== this.clock.cap)];
    // 足した物のまわりは歩けない（巻き歯車の台、花の茎）
    for (let j = 0; j < nav.nz; j++) for (let i = 0; i < nav.nx; i++) { const x = nav.x0 + (i + .5) * nav.st, z = nav.z0 + (j + .5) * nav.st, k = j * nav.nx + i; if (Math.hypot(x, z) < 6.6 && Math.hypot(x + 4.15, z - 4.15) > 1.75 && nav.ok[k] !== 1) { nav.ok[k] = 1; nav.h[k] = 0; } } // 歯と歯のすき間は渡れる
    const block = (x, z, r) => { const n = Math.ceil(r / nav.st), c = nav.id(x, z), i0 = c % nav.nx, j0 = (c / nav.nx) | 0; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (Math.hypot(i, j) * nav.st <= r) nav.ok[(j0 + j) * nav.nx + i0 + i] = 3; }; for (const s of ST) block(s.x, s.z, .42); for (const p of this.clock.pos) block(p.x, p.z, .16); nav.renear();
    this.pos = V(-.9, 0, 3.4); this.pos.y = nav.height(this.pos.x, this.pos.z, 0); this.yaw = PI * .92; this.base0 = touch.base; touch.special = { pos: i => this.addPos(i), fire: (i, p, k, g) => this.addFire(i, p, k, g) }; this.S0 = touch.idx.get('game.station.0'); this.F0 = touch.idx.get('game.clock-flower.0'); this.H0 = touch.idx.get('game.clock-hand.hour'); this.PR = touch.idx.get('game.princess'); this.SK = touch.idx.get('game.sky');
    const D = this.power.disc = { ring: 25, sun: 18, planet: [19, 20, 21, 22, 23, 24], ring0: 4.0, pr: 1.2, sr: 1.72 }; void D; this.tone(0); this.setClock(0);
  }
  after(s, f) { this.timers.push({ t: this.t + s, f }); }
  // ---- 朝もやから昼の光へ
  tone(k) { this.mist = k; const u = U; u.uHaze.value.x = mix(1.0, .0, ss(0, 1, k)); const a = mix3([.80, .87, 1.0], [1, 1, 1], ss(0, .9, k)); const w = ss(.85, 1, k); u.uGrade.value.set(a[0] * (1 + .03 * w), a[1] * (1 + .01 * w), a[2] * (1 - .03 * w), 0); const m = mix3([.74, .74, .86], [.92, .82, .68], k); u.uMist.value.set(...m); u.uLamp.value = .012 + .022 * k; }
  setClock(sec) { this.clockSec = sec; this.clock.setTime(10 + sec / 3600); }
  // ---- 足した物の位置と反応
  addPos(i) { if (i >= this.S0 && i < this.S0 + 6) return this.st.S[i - this.S0].center; if (i >= this.F0 && i < this.F0 + 12) { const p = this.clock.pos[i - this.F0]; return V(p.x, p.y + .15 + this.clock.rise[i - this.F0], p.z); } if (i === this.PR) return V(this.pos.x, this.pos.y + 1, this.pos.z); return V(0, .1, 0); }
  addFire(i, p, k, gen) {
    const T = this.touch, m = p || this.addPos(i), S = this.sound; if (i >= this.S0 && i < this.S0 + 6) { const s = this.st.S[i - this.S0]; s.pulse = Math.max(s.pulse, k); s.vel += 3 * k; S.play('gear', i % 6, k); this.fx.burst(m, 14, { c: GOLD, k: 1, s: .04, v: 1.6 }); if (!gen) this.askWind(s); return; }
    if (i >= this.F0 && i < this.F0 + 12) { const f = i - this.F0, q = this.clock; q.glow[f] = Math.max(q.glow[f], k); q.poke[f] = k; S.play('chime', f * .85, k); this.fx.petals(m, Math.round(10 * k), [q.col[f], PETAL[3]], { w: .5, up: 1.4 }); this.fx.burst(m, 8, { c: q.col[f].map(v => v * 1.2), s: .05, v: 1.1 }); T.ripple(m, q.col[f], .7 * k); if (!gen && q.tR[f] < .5) { q.tR[f] = .28; this.after(1.6, () => { if (q.tR[f] < .5) q.tR[f] = 0; }); } return; }
    if (i === this.PR) { this.greet(); return; }
    if (i === this.SK) { this.fx.birds(m, 7); this.fx.burst(m, 26, { c: [1, .84, .55], s: .9, v: 14, k: 1, L: 1.8, gr: 1 }); S.play('bird', 5, 1); S.play('tower', 5, .4, .3); return; }
    for (const q of this.clock.props) q.u.uGlow.value = .8 * k; S.play('gear', 6, k); S.play('chime', 8, k, .1); this.fx.burst(m, 12, { c: GOLD, k: 1, s: .04 }); T.ripple(m, GOLD, .8);
  }
  greet() { const a = ['wave', 'twirl', 'curtsy', 'cheer'][this.gr = ((this.gr ?? -1) + 1) % 4]; this.stop(); if (this.pr) this.pr.play(a); const c = this.addPos(this.PR), f = V(c.x, this.pos.y + .05, c.z); this.touch.ripple(f, [1, .62, .66], 1); this.touch.bloom(f, 4.5, 12); this.fx.burst(c, 20, { c: [1, .72, .62], s: .05, v: 1.5, k: 1 }); this.fx.petals(V(c.x, c.y + .5, c.z), 22, PETAL, { w: .8, up: 1.6 }); this.sound.play('bloom', 4 + this.gr, .9); this.faceCam = 1.2; }
  // ---- 歩く
  stop() { this.path = null; this.goal = null; }
  go(x, z, goal = null) { const p = this.nav.path(this.pos.x, this.pos.z, x, z); if (!p) return false; p.shift(); this.path = p.length ? p : null; this.goal = goal; if (this.pr?.playing !== 'idle') this.pr?.stop(); if (!p.length && goal) this.arrive(); return true; }
  askWind(s) { if (s.done || this.phase === 'noon' || this.phase === 'back') return; if (this.wind === s) { this.boost = Math.min(2.2, (this.boost || 1) + .5); return; } this.wind = null; if (!this.go(s.stand.x, s.stand.z, s)) { this.wind = s; } }
  arrive() { const s = this.goal; this.goal = null; this.path = null; if (s && !s.done) { this.wind = s; this.windT = 0; this.boost = 1; } }
  walk(dt) {
    let want = 0, dy = 0; const p = this.pos; if (this.path) { let q = this.path[0], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); let rest = d; for (let i = 1; i < this.path.length; i++) rest += Math.hypot(this.path[i].x - this.path[i - 1].x, this.path[i].z - this.path[i - 1].z); if (d < (this.path.length > 1 ? .28 : .07)) { this.path.shift(); if (!this.path.length) { this.path = null; if (this.goal) this.arrive(); } } else { const h = Math.atan2(dx, dz); dy = wrap(h - this.yaw); want = Math.min(rest > 13 ? 3.1 : rest > 6 ? 2.4 : 1.75, .35 + rest * 2.0) * Math.max(.12, Math.cos(Math.min(1.5, Math.abs(dy))) ** 1.3); this.turnR = clamp(dy * 5.5, -4.2, 4.2); } }
    else if (this.wind) { const s = this.wind, h = Math.atan2(s.center.x - p.x, s.center.z - p.z); this.turnR = clamp(wrap(h - this.yaw) * 7, -5, 5); const ex = s.stand.x - p.x, ez = s.stand.z - p.z; p.x += ex * Math.min(1, dt * 5); p.z += ez * Math.min(1, dt * 5); }
    else if (this.faceCam > 0) { this.faceCam -= dt; const c = this.rig.cam.position; this.turnR = clamp(wrap(Math.atan2(c.x - p.x, c.z - p.z) - this.yaw) * 5, -4, 4); } else this.turnR = 0;
    this.spd += (want - this.spd) * (1 - Math.exp(-dt * (want > this.spd ? 5 : 9))); if (!this.path && this.spd < .03) this.spd = 0; this.yaw = wrap(this.yaw + this.turnR * dt);
    if (this.spd > 0) { const sx = Math.sin(this.yaw) * this.spd * dt, sz = Math.cos(this.yaw) * this.spd * dt; if (this.nav.walk(p.x + sx, p.z + sz) || !this.nav.walk(p.x, p.z)) { p.x += sx; p.z += sz; } else { const q = this.path?.[0]; if (q) { const l = Math.hypot(q.x - p.x, q.z - p.z) || 1; p.x += (q.x - p.x) / l * this.spd * dt; p.z += (q.z - p.z) / l * this.spd * dt; } } this.walked += this.spd * dt; }
    // 回る床に乗る
    this.carried = null; const c = p.y > -.6 ? this.power.carry(p.x, p.z) : null; if (c && c.a && !this.wind) { const a = -c.a, co = Math.cos(a), si = Math.sin(a), x = p.x - c.cx, z = p.z - c.cz, nx = c.cx + co * x + si * z, nz = c.cz - si * x + co * z; if (this.nav.walk(nx, nz) || !this.nav.walk(p.x, p.z)) { this.carried = [c.cx, c.cz, a]; p.x = nx; p.z = nz; this.yaw += a; } else if (!this.path) { const r = Math.hypot(p.x, p.z), k = 7 / Math.max(1, r); this.go(p.x * k, p.z * k); } }
    const g = this.ground(p.x, p.z); p.y += (g - p.y) * (1 - Math.exp(-dt * 14));
  }
  // 足もとの高さ：床＋花時計の針（針が来たら、ひょいと乗る）
  ground(x, z) { let y = this.nav.height(x, z, this.pos.y); const r = Math.hypot(x, z); if (y > -.5 && r < 6 && r > .4) for (const [h, w, L, t] of [[this.clock.hh, .20, 3.75, .080], [this.clock.hm, .17, 5.65, .120]]) { const a = h.rotation.y, u = -x * Math.sin(a) - z * Math.cos(a), v = x * Math.cos(a) - z * Math.sin(a); if (u > -.17 * L && u < L) y = Math.max(y, t * ss(w + .16, w * .6, Math.abs(v))); } return y; }
  // ---- 巻く
  winding(dt) {
    const s = this.wind; if (!s) return; if (s.done) { this.wind = null; return; } this.windT += dt; const near = Math.hypot(this.pos.x - s.stand.x, this.pos.z - s.stand.z) < .3; if (!near && this.path == null) { this.windT = Math.max(this.windT, .1); }
    const pr = this.pr; if (this.windT > .12 && pr && pr.playing !== 'wind') { pr.bigR = .17; pr.play('wind', { hideKey: true, pivot: { x: s.center.x + s.front.x * .15, y: s.center.y, z: s.center.z + s.front.z * .15 } }); this.crank0 = pr.crank; }
    if (this.windT > .55) { let d = 0; if (pr) { d = Math.max(0, pr.crank - (this.crank0 ?? pr.crank)); this.crank0 = pr.crank; } else d = dt * 2.6; this.crankBy(s, d * 1.15 * this.boost); }
  }
  crankBy(s, a) { if (s.done || this.phase === 'noon' || this.phase === 'back') return; s.ang += a; s.turn += a / (PI * 2) * .92; this.touched = this.t; s.tick = (s.tick || 0) + a; if (s.tick > .30) { s.tick %= .30; this.sound.play('ratchet', 0, .7); this.fx.burst(V(s.center.x + s.front.x * .12 + (R() - .5) * .5, s.center.y + (R() - .5) * .5, s.center.z + s.front.z * .12), 2, { c: GOLD, s: .035, v: 1.2, k: 1 }); s.pulse = Math.max(s.pulse, .25); this.power.kick(s.pw, .5); } if (s.turn >= 1) this.wake(s); }
  wake(s) {
    if (s.done) return; s.done = true; s.pulse = 1; s.vel = 9; this.wind = null; const k = this.done++; const T = this.touch, c = s.center; this.pr?.play('cheer'); this.sound.play('wake', 5, 1); this.after(.12, () => this.sound.play('clunk', 0, 1)); this.fx.burst(c, 60, { c: GOLD, s: .06, v: 3.0, k: 1, L: 1.4 }); this.fx.burst(c, 40, { c: [1, .8, .45], s: .05, v: 2 }); this.pulse(c, 1); T.ripple(V(c.x, s.pos[1], c.z), GOLD, 1.3); this.power.wake(s.pw); this.power.g[s.pw].kick += 4; this.rig.shake = .5;
    this.clockA = this.clockSec; this.clockB = this.done * 1200; this.clockT = 0; for (const f of [k * 2, k * 2 + 1]) this.after(1.2 + (f & 1) * .35, () => { this.clock.tR[f] = 1; this.clock.glow[f] = 1; const p = this.clock.pos[f]; this.fx.burst(V(p.x, p.y + .2, p.z), 16, { c: this.clock.col[f], s: .05, v: 1.4, up: 2, k: 1 }); this.sound.play('chime', f * .85, .7); });
    this.after(.7, () => this.sound.music(this.done)); this.toneT = this.done / 6 * .8;
    if (s.pw === 1) { T.setBloom(1, 0, -24, 26, 1.6, 11); this.after(.8, () => { for (let i = 0; i < 6; i++) this.fx.petals(V((R() - .5) * 18, -1.4, -16 - R() * 14), 14, PETAL, { w: 3, up: 2.4, L: 6 }); this.fx.butterflies(V(0, -1, -17), 10, WING); }); } if (s.pw === 2) this.after(.5, () => { T.flow(1, V(15, 2, -31)); this.sound.set('water', .05, 1.6); }); if (s.pw === 4) { T.setBloom(2, 0, -70, 34, 2.5, 13); this.after(1.2, () => this.fx.birds(V(3, 0, -44), 9)); } if (s.pw === 5) this.after(1.0, () => { this.fx.birds(V(4, 12, -118), 14); this.sound.play('tower', 4, .5); }); if (s.pw === 0) this.after(.9, () => { T.jig = 1; }); if (s.pw === 3) this.after(.6, () => this.fx.burst(V(-3.8, 1.4, 4.0), 24, { c: [.7, .8, 1], s: .06, v: 1.6, k: 1 }));
    const f = ST[s.i], L = 5.0; this.rig.play({ L, in: 1.35, out: 1.5, fov: f.fov, eye: u => mix3(f.eye[0], f.eye[1], ss(0, L, u)), look: u => mix3(f.look[0], f.look[1], ss(0, L * .8, u)) }); this.hintT = 0;
    if (this.done === 6) this.after(4.9, () => this.noon());
  }
  pulse(c, k) { const i = this.pi = ((this.pi ?? -1) + 1) % 4; U.uPulse.value[i].set(c.x, c.z, .2, k); }
  // ---- 正午
  noon() {
    this.phase = 'noon'; this.pt = 0; this.stop(); this.wind = null; this.struck = 0; this.sound.music(2, .28); const L = 24; this.rig.play({ L, in: 1.8, out: 2.2, fov: 43, eye: u => { const a = u * .10 - .30, e = [Math.sin(a) * 12.4, 8.6 - ss(0, 9, u) * 1.4, Math.cos(a) * 12.4]; const b = [.35, 3.5, 11.2], w = ss(9.6, 13.6, u), h = ss(14.5, 21, u); return mix3(mix3(e, b, w), [.2, 8.6, 17.5], h); }, look: u => mix3(mix3([0, .5, -.6], [.7, .9, -20], ss(9.2, 13.0, u)), [.4, 1.6, -34], ss(14.5, 21, u)) });
    // 目が空へ上がった間に、姫は広場の真ん中へ
    this.after(1.5, () => { const p = this.pos; p.set(1.5, 0, 2.5); p.y = this.nav.height(p.x, p.z, 0); this.yaw = .25; this.spd = 0; if (this.pr) { this.pr.first = true; this.pr.warp?.(p, this.yaw); } });
  }
  noonStep(dt) {
    const t = this.pt, T0 = 1.7, DT = .62; const n = clamp(Math.floor((t - T0) / DT) + 1, 0, 12); while (this.struck < n) { const f = this.struck++; const q = this.clock, p = q.pos[f]; q.tO[f] = 1; q.tR[f] = 1; q.glow[f] = 1.2; this.sound.play('tower', [4, 2, 3, 0][f % 4] + 1, 1); this.sound.play('bloom', f * .7, .8, .08); this.fx.petals(V(p.x, p.y + 1.1, p.z), 26, [q.col[f], q.col[f], PETAL[3]], { w: .5, up: 2.6, v: 1.6, L: 6, floor: .02 }); this.fx.burst(V(p.x, p.y + 1.2, p.z), 22, { c: q.col[f].map(v => v * 1.3), s: .07, v: 2.0, k: 1, L: 1.3 }); this.touch.ripple(V(p.x, .02, p.z), q.col[f], 1.1); if (f % 3 === 2) this.pulse(V(p.x, 0, p.z), .5); for (const p of q.props) p.u.uGlow.value = .6; }
    if (n === 12 && !this.burst && t > T0 + DT * 12 + .35) { this.burst = true; const T = this.touch; this.sound.music(7, .7); this.sound.play('wake', 6, 1.2); for (let i = 0; i < 4; i++) this.sound.play('tower', i * 2, .8, i * .16); T.setBloom(0, 0, -10, 420, 6, 34); this.pulse(V(0, 0, 0), 1.3); this.after(.5, () => this.pulse(V(0, 0, 0), .9)); this.pr?.play('cheer'); this.after(3.2, () => this.pr?.play('twirl')); this.after(7.4, () => this.pr?.play('curtsy')); this.toneT = 1; T.flow(1, V(0, 0, 0), 60); this.fx.butterflies(V(0, .6, 0), 26, WING); this.fx.birds(V(0, 1, -14), 16); this.fx.birds(V(8, 6, -60), 16); for (let i = 0; i < 16; i++) this.after(i * .5, () => { const a = R() * 6.28, r = 3 + R() * 7; this.fx.petals(V(Math.cos(a) * r, 5 + R() * 2.5, Math.sin(a) * r - 1), 60, PETAL, { w: 11, h: 3, up: .4, L: 8, floor: .02, s: .058 }); }); // 遠くの塔も順に鳴る
      const far = []; for (let i = 0; i < T.base; i++) if (T.L[i].type === 'tower' || T.L[i].type === 'clock') far.push(i); far.sort((a, b) => T.mid[a].z < T.mid[b].z ? 1 : -1); far.slice(0, 40).forEach((i, k) => T.q.push({ i, t: T.t + .4 + k * .16, k: .7 })); }
    if (t > 22.5) { this.phase = 'after'; this.pt = 0; this.burst = false; this.touched = this.t; this.sound.music(6, .55); }
  }
  // ---- ゆっくり巻き戻る
  back() { this.phase = 'back'; this.pt = 0; this.clockA = 7200; this.clockB = 0; this.sound.music(1, .32); this.sound.play('clunk', 0, .7); for (const g of this.power.g) g.on = 0; this.touch.flow(0); this.sound.set('water', 0, 2); for (let i = 0; i < 3; i++) { const b = this.touch.bl[i]; b.to = 0; b.v = i ? 6 : 70; } if (this.touch.bl[0].r > 90) this.touch.bl[0].r = 90; this.stop(); this.wind = null; this.toneT = 0; }
  backStep(dt) { const t = this.pt, L = 7.5; this.setClock(7200 * (1 - ss(0, L, t))); const n = Math.floor(t / L * 12); for (let k = 0; k < 12; k++) if (11 - k < n || t > L) { if (this.clock.tR[k] > .5) { this.sound.play('box' in this.sound ? 'chime' : 'chime', k * .8, .35); this.clock.glow[k] = .4; } this.clock.tO[k] = 0; this.clock.tR[k] = 0; } for (const s of this.st.S) { s.done = false; s.turn = 0; } if (t > L + .8) { this.phase = 'play'; this.done = 0; this.pt = 0; this.sound.music(0); this.clockA = this.clockB = 0; this.hintT = 0; this.round = (this.round || 0) + 1; this.pr?.play('wave'); } }
  hint() { let b = null, bd = 1e9; for (const s of this.st.S) { if (s.done) continue; const d = Math.hypot(s.pos[0] - this.pos.x, s.pos[2] - this.pos.z) + (Math.abs(s.pos[1] - this.pos.y) > 1 ? 14 : 0) + (this.done === 0 && s.i !== 0 ? 50 : 0); if (d < bd) { bd = d; b = s; } } return this.phase === 'play' ? b : null; }
  // ---- 毎コマ
  update(dt) {
    this.t += dt; this.pt += dt; for (let i = this.timers.length - 1; i >= 0; i--) if (this.timers[i].t <= this.t) this.timers.splice(i, 1)[0].f(); const p = this.pos;
    if (this.phase === 'noon') this.noonStep(dt); else if (this.phase === 'back') this.backStep(dt); else if (this.phase === 'after') { if (this.pt > 26) this.back(); if (this.pt > 6 && R() < dt * 1.1) { const a = R() * 6.28, r = 2 + R() * 8; this.fx.petals(V(p.x + Math.cos(a) * r, p.y + 5, p.z + Math.sin(a) * r), 9, PETAL, { w: 4, up: .2, L: 8, s: .038 }); } }
    if (this.clockB !== this.clockA && this.phase !== 'back') { this.clockT += dt; const u = ss(0, 3.4, this.clockT - .5); this.setClock(mix(this.clockA, this.clockB, u)); if (u > 0 && u < 1) { this.tk = (this.tk || 0) + dt; if (this.tk > .16) { this.tk = 0; this.sound.play('tick', 0, .5); } } if (u >= 1) this.clockA = this.clockB; }
    if (this.toneT != null) { const q = this.mist + (this.toneT - this.mist) * (1 - Math.exp(-dt * .75)); this.tone(q); }
    for (const u of U.uPulse.value) if (u.w > 0) { u.z += dt * (10 + u.z * .55); u.w *= Math.exp(-dt * .62); if (u.w < .02) u.w = 0; }
    this.power.update(dt, this.clockSec); this.walk(dt); this.winding(dt); const h = this.hintS = this.hint(); this.st.update(dt, this.t, this.wind || this.goal || h); this.clock.update(dt, this.t);
    // 道しるべの光：姫から次の歯車へ流れる
    this.hintT = (this.hintT || 0) + dt; if (h && !this.goal && !this.wind && this.hintT > 2.2 && !(this.rig.w > .3)) { this.hintT = 0; const q = this.nav.path(p.x, p.z, h.stand.x, h.stand.z); if (q) { let l = 0, n = 0; const pts = []; for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], d = Math.hypot(b.x - a.x, b.z - a.z), m = Math.max(1, Math.round(d / .45)); for (let k = 0; k < m; k++) { const x = a.x + (b.x - a.x) * k / m, z = a.z + (b.z - a.z) * k / m; pts.push([x, z, l + d * k / m]); } l += d; } for (const [x, z, s] of pts) { if (n++ > 60) break; this.fx.glow(V(x + (R() - .5) * .16, this.nav.height(x, z, p.y) + .12 + R() * .16, z + (R() - .5) * .16), { x: 0, y: .16, z: 0 }, { c: GOLD, s: .05, L: 1.1, d: s / 6.5, k: n % 3 ? 0 : 1, dr: .5 }); } } this.touch.ripple(V(h.pos[0], h.pos[1] + .02, h.pos[2]), GOLD, .5); }
    this.quiet = this.t - (this.touched ?? 0); if (h && this.quiet > 8 && !this.path && !this.wind && this.pr?.playing === 'idle') { this.touched = this.t - 1; this.pr.play('point', { target: h.center, dur: 2.6 }); this.sound.play('chime', 8, .4); }
    const pr = this.pr; if (pr) { if (this.carried) pr.carry(...this.carried); pr.pos.copy(p); pr.yaw = this.yaw; pr.setMotion(this.path || this.spd > .05 ? this.spd : 0, this.turnR); this.lookT -= dt; pr.update(dt, { ground: (x, z) => this.ground(x, z), wind: { x: U.uWind.value.x * .8, y: 0, z: U.uWind.value.y * .8 }, look: this.lookT > 0 ? this.look : null, time: this.t }); }
    this.touch.update(dt); this.sound.tick(this.power.sp || 0);
  }
  seeing(p) { this.look = p.clone(); this.lookT = 2.2; }
}
