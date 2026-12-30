// 登場する物: 犬・カニ・船・宝箱・宝物・貝・砂の城・びん。
import * as THREE from 'three';
import { ok, Geo, sph, ell, cap, rbox, fn, box, cyl, ball, torus, lathe, tube, shape2, uber, TAU, rand, lerp, clamp, smooth, mixc, noise2, ease } from './kit.js';
import { PAL as C, GOLD, lmMaterial } from './landmarks.js';

const WOOD = [0.7, 0, 0], CLAY = [0.5, 0, 0], EYE = [0.06, 0, 0], FUR = [0.82, 0, 0.02];
const mesh = (g, mat = lmMaterial()) => { const m = new THREE.Mesh(g.isBufferGeometry ? g : g.build(), mat); m.castShadow = m.receiveShadow = true; return m; };
const pivot = (parent, x, y, z, ...kids) => { const p = new THREE.Group(); p.position.set(x, y, z); kids.forEach((k) => p.add(k)); parent.add(p); return p; };

// ---- 犬。「ここほれワンワン」の案内役。正面は +z ---------------------------------------
export class Dog {
  constructor() {
    const T = ok(0.76, 0.135, 62), T2 = ok(0.68, 0.13, 55), W = ok(0.965, 0.025, 85), K = ok(0.22, 0.03, 40), PK = ok(0.78, 0.12, 15), RED = ok(0.58, 0.21, 25), o = { m: FUR };
    this.root = new THREE.Group(); this.body = pivot(this.root, 0, 0.33, 0);
    const b = new Geo().sdf([ell(0, 0.0, 0.14, 0.185, 0.19, 0.2, T, o), ell(0, -0.01, -0.13, 0.17, 0.17, 0.2, T, { ...o, k: 0.12 }), cap(0, 0.08, 0.2, 0, 0.2, 0.27, 0.13, 0.12, T, { ...o, k: 0.09 }),
      ell(0, -0.07, 0.29, 0.13, 0.17, 0.13, W, { paint: 1, soft: 0.07, m: FUR }), ell(0, -0.17, 0.03, 0.13, 0.08, 0.3, W, { paint: 1, soft: 0.07, m: FUR }), ell(0, -0.04, -0.33, 0.09, 0.09, 0.07, W, { paint: 1, soft: 0.06, m: FUR }), ell(0, 0.17, -0.02, 0.09, 0.06, 0.25, T2, { paint: 1, soft: 0.1, m: FUR })], 0.032, 0.11);
    this.body.add(mesh(b));
    // 赤いバンダナ
    const bd = new Geo(); bd.sdf([fn((x, y, z) => { const yy = y - 0.175 - z * 0.35, r = Math.hypot(x, z - 0.24); return Math.hypot(Math.max(Math.abs(r - 0.155) - 0.01, 0), Math.max(Math.abs(yy) - 0.03, 0)) - 0.018; }, [-0.2, 0.05, 0.02, 0.2, 0.35, 0.46], RED, { m: [0.75, 0, 0.02] }), cap(0, 0.18, 0.4, 0, 0.0, 0.39, 0.085, 0.012, RED, { k: 0.05, m: [0.75, 0, 0.02] })], 0.026, 0.06);
    for (const [x, y, z] of [[0.04, 0.17, 0.478], [-0.05, 0.15, 0.468], [0.0, 0.1, 0.455], [0.12, 0.235, 0.39], [-0.12, 0.235, 0.39]]) bd.add(ball(0.013, 8, 6), { at: [x, y, z], s: [1, 1, 0.5], c: W, m: CLAY });
    this.body.add(mesh(bd));
    // 頭: ほほと口まわりの白(裏白)、麻呂まゆ
    this.head = pivot(this.body, 0, 0.27, 0.27);
    const h = new Geo().sdf([ell(0, 0.13, 0.02, 0.265, 0.235, 0.235, T, o), ell(-0.15, 0.06, 0.07, 0.13, 0.115, 0.13, T, { ...o, k: 0.08 }), ell(0.15, 0.06, 0.07, 0.13, 0.115, 0.13, T, { ...o, k: 0.08 }), ell(0, 0.055, 0.21, 0.105, 0.085, 0.125, W, { ...o, k: 0.06 }),
      ell(-0.155, 0.02, 0.14, 0.12, 0.1, 0.13, W, { paint: 1, soft: 0.07, m: FUR }), ell(0.155, 0.02, 0.14, 0.12, 0.1, 0.13, W, { paint: 1, soft: 0.07, m: FUR }), ell(0, -0.05, 0.12, 0.2, 0.1, 0.2, W, { paint: 1, soft: 0.06, m: FUR }), ell(-0.092, 0.262, 0.195, 0.036, 0.026, 0.06, W, { paint: 1, soft: 0.022, m: FUR }), ell(0.092, 0.262, 0.195, 0.036, 0.026, 0.06, W, { paint: 1, soft: 0.022, m: FUR }), sph(-0.175, 0.075, 0.18, 0.036, PK, { paint: 1, soft: 0.05, m: FUR }), sph(0.175, 0.075, 0.18, 0.036, PK, { paint: 1, soft: 0.05, m: FUR })], 0.026, 0.09);
    h.add(ball(0.042, 16, 12), { at: [0, 0.098, 0.325], s: [1.15, 0.82, 0.8], c: K, m: [0.18, 0, 0] }); h.add(ball(0.011, 8, 6), { at: [-0.012, 0.115, 0.352], c: W, m: [0.2, 0, 0.4] });
    this.head.add(mesh(h));
    const mouth = new Geo(); for (const s of [-1, 1]) mouth.add(tube([[0, 0.052, 0.338], [s * 0.018, 0.034, 0.336], [s * 0.045, 0.032, 0.322], [s * 0.066, 0.05, 0.3]], 0.0068, 10, 6), { c: K, m: CLAY }); this.mouth = mesh(mouth); this.head.add(this.mouth);
    const open = new Geo().sdf([ell(0, 0.01, 0.285, 0.05, 0.045, 0.035, ok(0.42, 0.13, 20), { m: [0.4, 0, 0] })], 0.02, 0.02); open.add(ball(0.034, 12, 9), { at: [0, -0.008, 0.302], s: [1, 0.7, 0.8], c: ok(0.75, 0.15, 12), m: [0.3, 0, 0] }); this.open = mesh(open); this.open.visible = false; this.head.add(this.open);
    this.eyes = [-1, 1].map((s) => { const e = new Geo().add(ball(0.037, 18, 14), { s: [0.92, 1.12, 0.6], c: K, m: EYE }); e.add(ball(0.0125, 10, 8), { at: [0.012, 0.016, 0.019], c: W, m: [0.1, 0, 0.8] }); e.add(ball(0.006, 8, 6), { at: [-0.012, -0.013, 0.02], c: W, m: [0.1, 0, 0.6] }); return pivot(this.head, s * 0.105, 0.155, 0.222, mesh(e)); });
    this.shut = [-1, 1].map((s) => { const m = mesh(new Geo().add(tube([[-0.035, -0.008, 0], [0, 0.014, 0.008], [0.035, -0.008, 0]], 0.008, 10, 6), { c: K, m: CLAY })); m.position.set(s * 0.105, 0.155, 0.243); m.rotation.y = s * 0.25; m.visible = false; this.head.add(m); return m; });
    const earG = new Geo().sdf([cap(0, 0, 0, 0, 0.13, -0.005, 0.078, 0.02, T, { m: FUR }), ell(0, 0.045, 0.06, 0.036, 0.065, 0.035, PK, { paint: 1, soft: 0.025, m: FUR })], 0.022, 0.05).build();
    this.ears = [-1, 1].map((s) => { const e = mesh(earG), p = pivot(this.head, s * 0.165, 0.295, -0.005, e); p.rotation.z = -s * 0.32; e.scale.set(1, 1, 0.72); return p; });
    // くるんと巻いたしっぽ
    const tp = []; for (let i = 0; i <= 9; i++) { const t = i / 9, a = -0.5 + t * 4.3, r = 0.115 * (1 - t * 0.42); tp.push([0, 0.1 + Math.sin(a) * r, -0.02 - Math.cos(a) * r + 0.02]); }
    const tail = new Geo().sdf(tp.slice(1).map((p, i) => cap(...tp[i], ...p, 0.062 - i * 0.002, 0.06 - i * 0.002, i > 4 ? W : T, { m: FUR, k: 0.03 })), 0.026, 0.06); this.tail = pivot(this.body, 0, 0.06, -0.3, mesh(tail));
    const leg = (back) => new Geo().sdf([cap(0, 0, 0, 0, -0.17, 0, back ? 0.082 : 0.07, 0.052, T, { m: FUR }), ell(0, -0.215, 0.022, 0.062, 0.042, 0.075, W, { k: 0.05, m: FUR }), sph(0, -0.2, 0, 0.085, W, { paint: 1, soft: 0.05, m: FUR })], 0.026, 0.05).build();
    const lf = leg(false), lb = leg(true); this.legs = [[-0.1, -0.085, 0.2, lf], [0.1, -0.085, 0.2, lf], [-0.105, -0.075, -0.2, lb], [0.105, -0.075, -0.2, lb]].map(([x, y, z, g]) => pivot(this.body, x, y, z, mesh(g)));
    this.root.scale.setScalar(1.18); this.state = 'idle'; this.t = 0; this.st = 0; this.yaw = 0; this.speed = 0; this.blink = 2; this.pos = this.root.position; this.wag = 1; this.look = null; this.gait = 0; this.barkT = 0;
  }
  set(s) { if (this.state !== s) { this.state = s; this.st = 0; } }
  bark() { this.barkT = 0.26; }
  update(dt, ground) {
    this.t += dt; this.st += dt; const t = this.t, s = this.state, L = this.legs, k = 1 - Math.exp(-dt * 12);
    this.blink -= dt; if (this.blink < -0.13) this.blink = 1.6 + Math.random() * 3.4; const closed = this.blink < 0 || s === 'happy' || (s === 'sleepy'); this.eyes.forEach((e) => (e.visible = !closed)); this.shut.forEach((e) => (e.visible = closed));
    let by = 0.33, bx = 0, bz = 0, hx = 0, hy = 0, hz = 0, lr = [0, 0, 0, 0], wag = Math.sin(t * 9) * 0.3 * this.wag, ear = 0, jump = 0, lift = 0;
    if (s === 'run') { this.gait += dt * (5.5 + this.speed * 3.6); const g = this.gait; lr = [Math.sin(g), Math.sin(g + 0.7), Math.sin(g + Math.PI), Math.sin(g + Math.PI + 0.7)].map((v) => v * 0.85); by += Math.abs(Math.sin(g)) * 0.07; bx = Math.sin(g + 0.6) * 0.12; hx = -bx * 0.7 + 0.05; ear = 0.4 + Math.sin(g * 2) * 0.12; wag = Math.sin(t * 16) * 0.4; }
    else if (s === 'dig') { const g = t * 24; lr = [Math.sin(g) * 0.75 - 0.5, -Math.sin(g) * 0.75 - 0.5, 0.42, 0.42]; bx = 0.44; by -= 0.055; hx = 0.18 + Math.sin(g) * 0.06; wag = Math.sin(t * 22) * 0.6; ear = 0.25; lift = 0.02 * Math.sin(g); }
    else if (s === 'sniff') { bx = 0.2; hx = 0.62 + Math.sin(t * 16) * 0.07; by -= 0.03; lr = [-0.1, 0.1, 0.12, -0.12]; wag = Math.sin(t * 13) * 0.45; }
    else if (s === 'happy') { const j = Math.abs(Math.sin(this.st * 7.6)); jump = j * 0.2; hz = Math.sin(this.st * 7.6) * 0.16; lr = [-j * 0.6, -j * 0.6, j * 0.5, j * 0.5]; hx = -0.18; wag = Math.sin(t * 24) * 0.75; }
    else if (s === 'listen') { hz = 0.33 * smooth(0, 0.3, this.st); hx = -0.12; ear = -0.12; wag = Math.sin(t * 4) * 0.15; }
    else if (s === 'sit') { bx = -0.42; by -= 0.075; lr = [0.42, 0.42, -0.95, -0.95]; hx = 0.36; }
    else { by += Math.sin(t * 2.1) * 0.006; hx = Math.sin(t * 1.3) * 0.04; hz = Math.sin(t * 0.63) * 0.07; }
    if (this.look && s !== 'dig' && s !== 'run') { let a = Math.atan2(this.look.x - this.pos.x, this.look.z - this.pos.z) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); hy = clamp(a, -0.95, 0.95); }
    if (this.barkT > 0) { this.barkT -= dt; const b = Math.sin(clamp(this.barkT / 0.26) * Math.PI); hx -= b * 0.32; bx -= b * 0.09; jump += b * 0.05; this.open.visible = true; } else this.open.visible = s === 'happy';
    this.mouth.visible = !this.open.visible;
    const B = this.body, H = this.head; B.position.y = lerp(B.position.y, by + jump + lift, s === 'run' || s === 'happy' ? 0.7 : k); B.rotation.x = lerp(B.rotation.x, bx, k); B.rotation.z = lerp(B.rotation.z, bz, k);
    H.rotation.x = lerp(H.rotation.x, hx, k); H.rotation.y = lerp(H.rotation.y, hy, k * 0.6); H.rotation.z = lerp(H.rotation.z, hz, k);
    L.forEach((l, i) => (l.rotation.x = lerp(l.rotation.x, lr[i], s === 'run' || s === 'dig' ? 0.8 : k))); this.tail.rotation.y = wag; this.tail.rotation.x = s === 'run' ? -0.25 : 0; this.ears.forEach((e) => (e.rotation.x = lerp(e.rotation.x, -ear, k)));
    let da = this.yaw - this.root.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); this.root.rotation.y += da * Math.min(1, dt * 13);
    if (ground !== undefined) this.pos.y = lerp(this.pos.y, ground, Math.min(1, dt * 14));
  }
}

// ---- カニ。砂の城の主 ----------------------------------------------------------
export class Crab {
  constructor() {
    const R = ok(0.67, 0.19, 32), R2 = ok(0.78, 0.13, 45), W = C.white, K = C.ink; this.root = new THREE.Group(); this.body = pivot(this.root, 0, 0.17, 0); const m = [0.32, 0, 0.02];
    const b = new Geo().sdf([ell(0, 0.02, 0, 0.25, 0.145, 0.185, R, { m }), ell(0, -0.05, 0.1, 0.19, 0.08, 0.12, R2, { paint: 1, soft: 0.05, m }), sph(-0.13, 0.03, 0.15, 0.035, ok(0.8, 0.14, 15), { paint: 1, soft: 0.04, m }), sph(0.13, 0.03, 0.15, 0.035, ok(0.8, 0.14, 15), { paint: 1, soft: 0.04, m }), sph(0.09, 0.14, -0.03, 0.03, R2, { paint: 1, soft: 0.02, m }), sph(-0.08, 0.15, -0.06, 0.025, R2, { paint: 1, soft: 0.02, m }), sph(0.0, 0.155, 0.0, 0.028, R2, { paint: 1, soft: 0.02, m })], 0.028, 0.08);
    for (const s of [-1, 1]) { b.add(cyl(0.017, 0.022, 0.13, 8), { at: [s * 0.075, 0.18, 0.09], c: R, m }); b.add(ball(0.052, 16, 12), { at: [s * 0.08, 0.265, 0.095], c: W, m: EYE }); b.add(ball(0.03, 14, 10), { at: [s * 0.077, 0.268, 0.128], c: K, m: EYE }); b.add(ball(0.01, 8, 6), { at: [s * 0.077 + 0.011, 0.283, 0.15], c: W, m: [0.1, 0, 0.6] }); for (let i = 0; i < 3; i++) b.add(tube([[s * 0.17, -0.03, 0.05 - i * 0.075], [s * 0.3, 0.03, 0.08 - i * 0.1], [s * 0.36, -0.15, 0.1 - i * 0.12]], 0.024 - i * 0.002, 10, 7), { c: R, m }); }
    b.add(tube([[-0.05, 0.03, 0.185], [0, 0.012, 0.195], [0.05, 0.03, 0.185]], 0.008, 10, 6), { c: K, m: CLAY }); this.body.add(mesh(b));
    const claw = new Geo().sdf([cap(0, 0, 0, 0.09, 0.1, 0.03, 0.035, 0.03, R, { m }), ell(0.12, 0.2, 0.05, 0.085, 0.11, 0.06, R, { k: 0.03, m }), ell(0.125, 0.285, 0.05, 0.028, 0.08, 0.08, null, { sub: 1, k: 0.015 }), ell(0.13, 0.24, 0.09, 0.05, 0.06, 0.03, R2, { paint: 1, soft: 0.05, m })], 0.022, 0.014).build();
    this.claws = [-1, 1].map((s) => { const c = mesh(claw); c.scale.x = s; const p = pivot(this.body, s * 0.2, 0.02, 0.08, c); return p; });
    const hat = new Geo(); hat.add(lathe([[0, 0.12], [0.045, 0.1], [0.075, 0.03], [0.13, 0.0], [0.12, -0.01], [0, 0]], 24), { c: ok(0.4, 0.11, 265), m: [0.8, 0, 0] }); hat.add(torus(0.077, 0.013, TAU, 24, 6), { at: [0, 0.03, 0], rot: [Math.PI / 2, 0, 0], c: C.gold, m: GOLD }); this.hat = mesh(hat); this.hat.position.set(0, 0.165, -0.02); this.body.add(this.hat); this.t = 0; this.joy = 0; this.lean = 0.5;
  }
  update(dt) { this.t += dt; this.joy = Math.max(0, this.joy - dt); const j = this.joy > 0 ? 1 : 0, t = this.t; this.body.position.y = 0.17 + Math.abs(Math.sin(t * 11)) * 0.09 * j + Math.sin(t * 2) * 0.008; this.body.rotation.z = Math.sin(t * 11) * 0.18 * j; this.body.rotation.x = -this.lean; this.body.position.y += this.lean * 0.12; this.claws.forEach((c, i) => { const s = i ? 1 : -1; c.rotation.z = s * (0.05 + Math.sin(t * (j ? 14 : 1.7) + i) * (j ? 0.5 : 0.1) + j * 0.3); }); }
}

// ---- 船 -------------------------------------------------------------------
export class Ship {
  constructor() {
    this.root = new THREE.Group(); const h = this.hull = new THREE.Group(); this.root.add(h);
    const g = new Geo(), R = 26, S = 14, Lh = 3.4, wd = (t) => 0.62 * Math.pow(Math.sin(Math.PI * clamp(0.27 + t * 0.46)), 0.6) * Math.sqrt(Math.max(0, 1 - Math.pow(clamp((t - 0.6) / 0.4), 2.4))), sheer = (t) => 0.62 + 0.42 * Math.pow(Math.abs(t - 0.42) * 1.75, 2.2), keel = (t) => -0.42 + 0.5 * Math.pow(clamp((t - 0.72) / 0.28), 2);
    const red = ok(0.57, 0.18, 28), navy = ok(0.42, 0.1, 255), w1 = ok(0.7, 0.1, 62), w2 = ok(0.62, 0.095, 56);
    // 舷側は段ごとに頂点を分け、板と色の境目をくっきり出す
    const bands = [[0, 0.09, C.gold], [0.09, 0.3, red], [0.3, 0.37, C.cream]]; for (let i = 0; i < 6; i++) bands.push([0.37 + i * 0.12, 0.37 + (i + 1) * 0.12, i % 2 ? w1 : w2]);
    const pt = (t, d, z, inset) => { const top = sheer(t), k = keel(t) + inset, y = Math.max(k, top - d), a = Math.pow(clamp((y - k) / (top - k)), 1 / 1.5), W = Math.max(0.02, wd(t) - inset); return [(t - 0.45) * Lh + (t > 0.8 ? (t - 0.8) * 0.5 * a : 0), y, z * W * Math.pow(Math.sin(a * Math.PI / 2), 0.62) * (1 + 0.1 * Math.sin(a * 3.1))]; };
    for (const inn of [0, 1]) for (const z of [-1, 1]) for (const [d0, d1, c] of (inn ? [[0, 0.3, w1], [0.3, 0.62, w2]] : bands)) { const p = [], ix = []; for (let j = 0; j <= R; j++) for (let q = 0; q <= 2; q++) p.push(...pt(j / R, lerp(d0, d1, q / 2), z, inn * 0.05)); for (let j = 0; j < R; j++) for (let q = 0; q < 2; q++) { const k = j * 3 + q; (z > 0) !== !!inn ? ix.push(k, k + 1, k + 3, k + 1, k + 4, k + 3) : ix.push(k, k + 3, k + 1, k + 1, k + 3, k + 4); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals(); g.add(b, { c, m: [0.5, 0, 0] }); }
    for (const s of [-1, 1]) { const P = []; for (let j = 0; j <= R; j++) { const t = j / R; P.push([(t - 0.45) * Lh + (t > 0.8 ? (t - 0.8) * 0.5 : 0), sheer(t) + 0.01, s * wd(t) * 1.0]); } g.add(tube(P, 0.045, 40, 8), { c: ok(0.5, 0.09, 50), m: WOOD }); for (let i = 0; i < 4; i++) { const t = 0.26 + i * 0.13; const q = pt(t, sheer(t) - 0.43, s, 0), q2 = pt(t + 0.04, sheer(t + 0.04) - 0.43, s, 0), q3 = pt(t, sheer(t) - 0.53, s, 0), ya = -Math.atan2(q2[2] - q[2], q2[0] - q[0]), xa = Math.atan2(q[2] - q3[2], q[1] - q3[1]); g.in({ at: [q[0], q[1], q[2] + s * 0.012], rot: [xa, ya, 0] }, (w) => { w.add(torus(0.075, 0.022, TAU, 18, 8), { c: C.gold, m: GOLD }); w.add(cyl(0.07, 0.07, 0.02, 16), { rot: [Math.PI / 2, 0, 0], c: navy, m: [0.2, 0, 0] }); }); } }
    { const p = [], ix = [], n = 20; for (let j = 0; j <= n; j++) { const t = lerp(0.02, 0.95, j / n), w = Math.max(0.03, wd(t) - 0.05); p.push((t - 0.45) * Lh, 0.42, -w, (t - 0.45) * Lh, 0.42, w); } for (let j = 0; j < n; j++) { const k = j * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals(); g.add(b, { c: ok(0.79, 0.085, 72), m: WOOD }); for (let i = -3; i <= 3; i++) g.add(box(2.5, 0.012, 0.012, 0.004, 1), { at: [0, 0.425, i * 0.15], c: ok(0.6, 0.08, 60), m: WOOD }); }
    { const stem = []; for (let i = 0; i <= 8; i++) { const p = pt(1, lerp(-0.08, sheer(1) - keel(1), 1 - i / 8), 0, 0); stem.push([p[0] + 0.01, i === 8 ? sheer(1) + 0.09 : p[1], 0]); } g.add(tube(stem, 0.055, 20, 8), { c: ok(0.5, 0.09, 50), m: WOOD }); g.add(ball(0.075, 14, 10), { at: stem.at(-1), c: C.gold, m: GOLD });
      const sec = []; for (const s of [-1, 1]) for (let i = 0; i <= 9; i++) { const p = pt(0, lerp(0, sheer(0) - keel(0), s < 0 ? i / 9 : 1 - i / 9), s, 0); sec.push([p[2], p[1]]); } g.add(shape2(sec, 0.05, 0.01), { at: [-0.45 * Lh - 0.03, 0, 0], rot: [0, Math.PI / 2, 0], c: (p) => mixc(w1, w2, Math.floor((p.y + 5) * 8) % 2), m: WOOD }); }
    // 船尾の部屋と、宝物をかざる棚
    g.in({ at: [-1.12, 0.42, 0] }, (q) => { q.add(box(0.72, 0.62, 0.86, 0.05), { at: [0, 0.3, 0], c: (p) => mixc(w1, w2, (Math.floor((p.z + 5) * 9) % 2)), m: WOOD }); q.add(box(0.86, 0.07, 1.06, 0.03), { at: [0, 0.63, 0], c: red, m: CLAY }); for (const s of [-1, 0, 1]) { q.add(box(0.03, 0.24, 0.19, 0.012), { at: [0.36, 0.33, s * 0.28], c: C.gold, m: GOLD }); q.add(box(0.035, 0.18, 0.13, 0.01), { at: [0.365, 0.33, s * 0.28], c: ok(0.9, 0.13, 85), m: [0.3, 0, 0.7] }); } for (const s of [-1, 1]) for (const x of [-0.4, 0, 0.4]) q.add(cyl(0.024, 0.024, 0.17, 8), { at: [x, 0.74, s * 0.49], c: C.cream, m: CLAY }); for (const s of [-1, 1]) q.add(box(0.86, 0.04, 0.045, 0.015), { at: [0, 0.83, s * 0.49], c: C.gold, m: GOLD }); });
    // 船倉のふち
    for (const s of [-1, 1]) { g.add(box(1.16, 0.13, 0.06, 0.02), { at: [0.62, 0.48, s * 0.35], c: ok(0.55, 0.09, 52), m: WOOD }); g.add(box(0.06, 0.13, 0.74, 0.02), { at: [0.62 + s * 0.58, 0.48, 0], c: ok(0.55, 0.09, 52), m: WOOD }); }
    // 舳先の星と柱
    g.add(tube([[1.62, 0.92, 0], [2.0, 1.1, 0], [2.35, 1.22, 0]], 0.045, 12, 8), { c: w2, m: WOOD }); { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? 0.075 : 0.165; p.push([Math.cos(a) * r, Math.sin(a) * r]); } g.add(shape2(p, 0.05, 0.03), { at: [2.4, 1.24, -0.025], c: C.gold, m: [0.3, 0.4, 0.25] }); }
    g.add(cyl(0.05, 0.075, 2.95, 14), { at: [-0.25, 1.83, 0], c: w1, m: WOOD }); g.add(ball(0.085), { at: [-0.25, 3.34, 0], c: C.gold, m: GOLD }); 
    for (const [a, b] of [[[-0.25, 3.18, 0], [2.3, 1.2, 0]], [[-0.25, 3.18, 0], [-1.5, 1.24, 0.45]], [[-0.25, 3.18, 0], [-1.5, 1.24, -0.45]]]) g.add(tube([a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) - 0.06, lerp(a[2], b[2], 0.5)], b], 0.012, 12, 5), { c: C.rope, m: [0.9, 0, 0] });
    for (const [x, y] of [[-1.46, 1.05], [1.62, 0.88]]) { g.add(cyl(0.02, 0.026, 0.34, 8), { at: [x, y + 0.17, 0], c: C.goldD, m: GOLD }); g.add(ball(0.09, 16, 12), { at: [x, y + 0.4, 0], c: ok(0.93, 0.13, 85), m: [0.3, 0, 0.9] }); g.add(cyl(0.02, 0.07, 0.05, 12), { at: [x, y + 0.5, 0], c: C.goldD, m: GOLD }); }
    h.add(mesh(g));
    // 帆(肉球のしるし)
    const sg = new Geo(); for (const [y, l] of [[2.66, 1.25], [1.36, 1.6]]) sg.add(cyl(0.035, 0.035, l, 10), { at: [0.05, y, 0], rot: [Math.PI / 2, 0, 0], c: w2, m: WOOD }); const n = 12, sp = [], six = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, v = j / n; sp.push(0.34 * Math.sin(v * Math.PI) * (1 - u * u * 0.55) + 0.05, lerp(1.36, 2.62, v) + (1 - v) * 0.07 * Math.abs(Math.sin(u * 4.7)), u * lerp(0.76, 0.58, v)); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; six.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); }
    const sb = new THREE.BufferGeometry(); sb.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sb.setIndex(six); sb.computeVertexNormals(); sg.add(sb, { at: [0.07, 0, 0], c: (p) => mixc(ok(0.965, 0.025, 85), ok(0.88, 0.06, 75), Math.abs(((p.y * 5.2) % 2) - 1) < 0.5 ? 0.75 : 0), m: [0.85, 0, 0.04] });
    const paw = (y, z, r, sy) => { const u = z / 0.67, v = (y - 1.36) / 1.26; for (const e of [1, -1]) sg.add(ball(r, 16, 10), { at: [0.07 + 0.34 * Math.sin(v * Math.PI) * (1 - u * u * 0.55) + 0.05 + e * 0.008, y, z], s: [0.09, sy, 1], c: red, m: [0.8, 0, 0.02] }); }; paw(1.86, 0, 0.17, 0.8); paw(2.05, -0.21, 0.075, 1.25); paw(2.18, -0.075, 0.08, 1.25); paw(2.18, 0.075, 0.08, 1.25); paw(2.05, 0.21, 0.075, 1.25);
    this.sail = mesh(sg); this.sail.position.set(-0.25, 0.44, 0); this.sail.rotation.y = 0.95; h.add(this.sail);
    const fl = new Geo().add(shape2([[0, 0], [-0.5, -0.1], [-0.38, -0.17], [-0.5, -0.27], [0, -0.32]], 0.012, 0.006), { c: red, m: [0.7, 0, 0.03] }); this.flag = mesh(fl); this.flag.position.set(-0.25, 3.29, 0); h.add(this.flag);
    this.deck = new THREE.Group(); this.deck.position.set(0.62, 0.45, 0); h.add(this.deck); // 宝石の山
    this.shelf = new THREE.Group(); this.shelf.position.set(-1.12, 1.09, 0); h.add(this.shelf); // 大きな宝物
    this.load = 0; this.dip = 0; this.t = 0; this.heel = 0;
  }
  update(dt) { this.t += dt; const t = this.t; this.dip = lerp(this.dip, this.load, Math.min(1, dt * 2)); this.heel *= Math.exp(-dt * 1.6); this.hull.position.y = 0.16 - this.dip * 0.16 + Math.sin(t * 1.15) * 0.035 - Math.abs(this.heel) * 0.05; this.hull.rotation.x = Math.sin(t * 0.9) * 0.035 + this.heel * Math.sin(t * 7) * 0.09; this.hull.rotation.z = Math.sin(t * 0.7 + 1) * 0.02; this.flag.rotation.y = Math.sin(t * 3) * 0.3; this.sail.scale.x = 1 + Math.sin(t * 1.3) * 0.05; }
}

// ---- 宝箱。前のくぼみは地図の切れ端の数。集めた分だけ光る ------------------------------------
export class Chest {
  constructor(studs) {
    this.root = new THREE.Group(); const w = ok(0.55, 0.115, 45), w2 = ok(0.48, 0.105, 40), g = new Geo(), pl = (p) => mixc(w, w2, Math.floor((p.y + 5) * 8.5) % 2);
    g.add(box(0.92, 0.46, 0.6, 0.04), { at: [0, 0.23, 0], c: pl, m: [0.55, 0, 0] }); g.add(box(0.82, 0.02, 0.5, 0.008), { at: [0, 0.462, 0], c: ok(0.35, 0.08, 35), m: WOOD });
    for (const x of [-0.4, 0.4]) g.add(box(0.1, 0.49, 0.64, 0.02), { at: [x, 0.235, 0], c: C.gold, m: GOLD }); for (const y of [0.04, 0.43]) g.add(box(0.96, 0.06, 0.64, 0.018), { at: [0, y, 0], c: C.gold, m: GOLD }); for (const s of [-1, 1]) g.add(torus(0.075, 0.018, TAU, 18, 7), { at: [s * 0.485, 0.27, 0], rot: [0, Math.PI / 2, 0], c: C.goldD, m: GOLD });
    g.add(ball(1, 22, 12), { at: [0, 0.44, 0], s: [0.38, 0.17, 0.24], c: C.goldD, m: [0.4, 0.3, 0.08] }); for (let i = 0; i < 64; i++) { const r = rand(i + 3), a = i * 2.4, q = Math.sqrt((i + 0.5) / 64), x = Math.cos(a) * q * 0.36, z = Math.sin(a) * q * 0.22, h = 0.455 + 0.165 * Math.sqrt(Math.max(0, 1 - q * q * 0.95)), R = 0.062 + r() * 0.014, rx = z * 2.6 + (r() - 0.5) * 0.7, rz = -x * 1.7 + (r() - 0.5) * 0.7; g.in({ at: [x, h, z], rot: [rx, 0, rz] }, (w) => { w.add(cyl(R, R, 0.024, 16), { c: C.gold, m: [0.24, 0.32, 0.1] }); w.add(torus(R * 0.97, 0.009, TAU, 16, 5), { at: [0, 0.012, 0], rot: [Math.PI / 2, 0, 0], c: C.goldD, m: [0.3, 0.32, 0.08] }); w.add(cyl(R * 0.45, R * 0.45, 0.03, 8), { c: C.goldD, m: [0.3, 0.32, 0.08] }); }); } for (const [x, z, k] of [[-0.2, 0.12, 0], [0.16, 0.14, 1], [0.02, 0.05, 2], [0.27, -0.02, 0]]) g.add(new THREE.OctahedronGeometry(0.062, 0), { at: [x, 0.6 + k * 0.012, z], rot: [0.4, k, 0.3], c: [ok(0.6, 0.24, 20), ok(0.66, 0.17, 238), ok(0.7, 0.19, 152)][k], m: [0.07, 0.1, 0.12] });
    this.root.add(mesh(g)); const l = new Geo(), half = (r, len) => { const c = new THREE.CylinderGeometry(r, r, len, 24, 1, false, 0, Math.PI); return c; };
    l.add(half(0.3, 0.92), { at: [0, 0, 0.3], rot: [Math.PI / 2, 0, Math.PI / 2], c: (p) => mixc(w, w2, Math.floor((Math.atan2(p.z, p.x) + 6) * 3) % 2), m: [0.55, 0, 0] }); for (const x of [-0.4, 0.4]) l.add(half(0.325, 0.1), { at: [x, 0, 0.3], rot: [Math.PI / 2, 0, Math.PI / 2], c: C.gold, m: GOLD }); l.add(box(0.96, 0.05, 0.64, 0.018), { at: [0, 0.015, 0.3], c: C.gold, m: GOLD });
    l.add(box(0.19, 0.2, 0.05, 0.03), { at: [0, -0.02, 0.625], c: C.gold, m: GOLD }); l.add(cyl(0.03, 0.03, 0.02, 14), { at: [0, 0.0, 0.655], rot: [Math.PI / 2, 0, 0], c: C.ink, m: CLAY }); l.add(box(0.022, 0.07, 0.02, 0.006, 1), { at: [0, -0.045, 0.655], c: C.ink, m: CLAY });
    this.lid = pivot(this.root, 0, 0.47, -0.3, mesh(l)); this.studs = [];
    for (let i = 0; i < studs; i++) { const s = mesh(new Geo().add(new THREE.OctahedronGeometry(0.05, 1), { s: [1, 1, 0.6], c: C.white, m: [0.12, 0, 0.5] }), uber({ grain: 0 })); const th = 0.86; s.scale.setScalar(1.6); s.position.set((i - (studs - 1) / 2) * 0.145, 0.31 * Math.sin(th), 0.3 + 0.31 * Math.cos(th)); s.rotation.x = -th; this.lid.add(s); this.studs.push(s); }
    this.open = 0;
  }
  lit(n) { this.studs.forEach((s, i) => { s.material.color.copy(i < n ? ok(0.88, 0.17, 95) : ok(0.3, 0.05, 40)); s.scale.setScalar(i < n ? 1.65 : 1.2); }); }
}

// ---- 大きな宝物 4 つ --------------------------------------------------------------
export const TREASURES = [
  () => { const g = new Geo(), c1 = ok(0.88, 0.09, 15), c2 = ok(0.78, 0.13, 8), sh = (rx, y, z, up) => { const p = [], ix = [], n = 40, m = 12; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = lerp(-0.2, Math.PI + 0.2, i / n), t = j / m, r = t * 0.46 * (1 + 0.035 * Math.cos((i / n) * 11 * TAU) * t); p.push(Math.cos(a) * r, 0.14 * t * t * up - 0.055 * up + 0.012 * Math.cos((i / n) * 11 * TAU) * t, Math.sin(a) * r * 0.86); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; ix.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals(); g.add(b, { at: [0, y, z], rot: [rx, 0, 0], c: (q) => mixc(c1, c2, 0.5 + 0.5 * Math.cos(Math.atan2(q.z, q.x) * 11 * TAU / (Math.PI + 0.4))), m: [0.28, 0.05, 0.08] }); }; sh(0, 0.1, -0.2, 1); sh(-1.15, 0.1, -0.2, 1); g.add(ball(0.17, 28, 20), { at: [0, 0.25, 0.04], c: (p) => mixc(ok(0.97, 0.025, 330), ok(0.94, 0.05, 210), p.y * 3 + 0.5), m: [0.12, 0.1, 0.22] }); return g; },
  () => { const s = new THREE.Shape(); s.moveTo(0, -0.34); s.bezierCurveTo(-0.55, 0.02, -0.4, 0.42, -0.17, 0.36); s.bezierCurveTo(-0.06, 0.34, 0, 0.26, 0, 0.2); s.bezierCurveTo(0, 0.26, 0.06, 0.34, 0.17, 0.36); s.bezierCurveTo(0.4, 0.42, 0.55, 0.02, 0, -0.34); const e = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.11, bevelSegments: 3, curveSegments: 7 }); e.computeVertexNormals(); const g = new Geo(); g.add(e, { at: [0, 0.42, -0.04], s: 0.8, c: (p, n) => mixc(ok(0.6, 0.24, 12), ok(0.82, 0.15, 5), 0.5 * n.y + 0.35 + n.x * 0.3), m: [0.08, 0.15, 0.1] }); g.add(lathe([[0, 0], [0.2, 0], [0.21, 0.03], [0.1, 0.07], [0.055, 0.12], [0.09, 0.17], [0, 0.17]], 24), { c: C.gold, m: GOLD }); return g; },
  () => { const g = new Geo(), n = 60, P = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; P.push([a, 0.24 + 0.17 * Math.pow(Math.abs(Math.cos(a * 2.5)), 1.4)]); } const p = [], ix = []; for (const R of [0.31, 0.275]) P.forEach(([a, h]) => { p.push(Math.cos(a) * R, 0, Math.sin(a) * R, Math.cos(a) * R * 1.13, h, Math.sin(a) * R * 1.13); }); const m = n + 1; for (let i = 0; i < n; i++) { const a = i * 2, b = a + m * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, b, b + 2, b + 1, b + 1, b + 2, b + 3, a + 1, b + 1, a + 3, b + 1, b + 3, a + 3); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals(); g.add(b, { at: [0, 0.06, 0], c: C.gold, m: GOLD }); for (const y of [0.075, 0.15]) g.add(torus(y < 0.1 ? 0.31 : 0.318, 0.03, TAU, 40, 8), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0], c: C.goldD, m: GOLD }); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + Math.PI / 2; g.add(ball(0.05, 14, 10), { at: [Math.cos(a) * 0.35, 0.49, Math.sin(a) * 0.35], c: C.cream, m: [0.15, 0.1, 0.2] }); g.add(new THREE.OctahedronGeometry(0.062, 0), { at: [Math.cos(a) * 0.335, 0.115, Math.sin(a) * 0.335], c: [ok(0.62, 0.23, 20), ok(0.68, 0.16, 235), ok(0.74, 0.18, 150)][i % 3], m: [0.08, 0.1, 0.3] }); } g.add(ball(0.25, 24, 14), { at: [0, 0.14, 0], s: [1, 0.95, 1], c: ok(0.5, 0.19, 15), m: [0.85, 0, 0.03] }); return g; },
  () => { const g = new Geo(), k = [], tri = [], N = 5; for (let i = 0; i < N * 2; i++) { const a = i / (N * 2) * TAU + Math.PI / 2, r = i % 2 ? 0.215 : 0.45; k.push([Math.cos(a) * r, Math.sin(a) * r, 0]); } for (const z of [0.17, -0.17]) for (let i = 0; i < N * 2; i++) { const a = k[i], b = k[(i + 1) % (N * 2)], c = [0, 0, z]; z > 0 ? tri.push(...a, ...b, ...c) : tri.push(...b, ...a, ...c); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3)); b.computeVertexNormals(); g.add(b, { at: [0, 0.55, 0], c: (p, n) => mixc(ok(0.74, 0.165, 66), ok(0.92, 0.155, 92), 0.45 + n.x * 0.6 + n.y * 0.4), m: [0.16, 0.22, 0.12] }); g.add(lathe([[0, 0], [0.2, 0], [0.21, 0.03], [0.1, 0.06], [0.045, 0.12], [0, 0.12]], 24), { c: C.goldD, m: GOLD }); return g; },
];
export const makeTreasure = (i) => { const m = mesh(TREASURES[i]()); return m; };

// ---- 宝石(たまる物その1)。種類ごとに1回の描画 --------------------------------------------
export const GEMS = [
  { g: () => new Geo().add(cyl(0.105, 0.105, 0.034, 18), { c: C.gold, m: [0.24, 0.3, 0.1] }).add(torus(0.085, 0.012, TAU, 18, 6), { at: [0, 0.016, 0], rot: [Math.PI / 2, 0, 0], c: C.goldD, m: GOLD }) },
  { g: () => gem(0.105, 0.12, ok(0.62, 0.24, 18)) }, { g: () => gem(0.1, 0.13, ok(0.7, 0.16, 232)) }, { g: () => gem(0.1, 0.12, ok(0.76, 0.19, 152)) }, { g: () => gem(0.095, 0.12, ok(0.66, 0.2, 310)) },
  { g: () => new Geo().add(ball(0.075, 16, 12), { c: ok(0.96, 0.025, 340), m: [0.14, 0.05, 0.15] }) },
];
function gem(R, H, c) { const n = 8, p = [], q = (i, r, y) => [Math.cos(i / n * TAU) * r, y, Math.sin(i / n * TAU) * r]; for (let i = 0; i < n; i++) { const a = q(i, R, 0), b = q(i + 1, R, 0), d = q(i + 0.5, R * 0.6, H * 0.36), e = q(i - 0.5, R * 0.6, H * 0.36), t = [0, H * 0.36, 0], k = [0, -H * 0.72, 0]; p.push(...a, ...d, ...b, ...a, ...e, ...d, ...d, ...e, ...t, ...a, ...b, ...k); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return new Geo().add(g, { c: (v, m) => mixc(c, C.white, clamp(m.y * 0.16 + m.x * 0.14)), m: [0.08, 0.12, 0.1] }); }

// ---- 貝(たまる物その2)。砂の城のかざりになる ------------------------------------------------
export const SHELLS = [
  () => { const g = new Geo(), c1 = ok(0.88, 0.1, 40), c2 = ok(0.74, 0.16, 25), p = [], ix = [], n = 36, m = 8; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = lerp(0.12, Math.PI - 0.12, i / n), t = j / m, w = Math.cos(i / n * 9 * TAU), r = 0.2 * t * (1 + 0.03 * w * t); p.push(Math.cos(a) * r * 1.06, Math.sin(a) * r - 0.09, 0.075 * Math.sin(t * 2.5) + 0.009 * w * t); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; ix.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals(); g.add(b, { c: (q, _, i) => mixc(c1, c2, 0.5 + 0.5 * Math.cos((i % (n + 1)) / n * 9 * TAU)), m: [0.3, 0, 0.05] }); g.sdf([rbox(0, -0.085, 0.01, 0.07, 0.03, 0.025, 0.02, c2, { m: [0.35, 0, 0.03] })], 0.02, 0.02); return g; },
  () => { const c = ok(0.76, 0.16, 48), a = [], g = new Geo(); for (let i = 0; i < 5; i++) { const t = i / 5 * TAU + Math.PI / 2; a.push(cap(0, 0, 0, Math.cos(t) * 0.155, Math.sin(t) * 0.155, 0, 0.066, 0.034, c, { k: 0.035, m: [0.7, 0, 0.03] })); } g.in({ s: [1, 1, 0.62] }, (q) => q.sdf(a, 0.02, 0.05)); for (let i = 0; i < 5; i++) for (let j = 1; j < 4; j++) { const t = i / 5 * TAU + Math.PI / 2, r = j * 0.045; g.add(ball(0.0115, 6, 5), { at: [Math.cos(t) * r, Math.sin(t) * r, 0.041 - j * 0.004], c: C.cream, m: CLAY }); } return g; },
  () => { const g = new Geo(), c1 = ok(0.93, 0.05, 80), c2 = ok(0.72, 0.13, 300), P = []; let y = -0.17; for (let i = 0; i < 26; i++) { const t = i / 26, a = t * TAU * 3.6, r = 0.095 * (1 - t * 0.9); P.push(sph(Math.cos(a) * r * 0.55, -0.1 + t * 0.3, Math.sin(a) * r * 0.55, 0.085 * (1 - t * 0.86) + 0.004, mixc(c1, c2, i % 5 < 2 ? 0.75 : 0), { k: 0.016, m: [0.28, 0, 0.04] })); } g.sdf(P, 0.019, 0.045); return g; },
  () => new Geo().sdf([ell(0, 0, 0, 0.13, 0.17, 0.075, ok(0.8, 0.11, 185), { m: [0.1, 0, 0.12] }), ell(0.03, 0.05, 0.05, 0.05, 0.07, 0.04, ok(0.93, 0.06, 180), { paint: 1, soft: 0.05, m: [0.08, 0, 0.18] })], 0.026, 0.03),
];

// ---- 砂の城。貝を1つ見つけるたびに1段育つ --------------------------------------------------
export function castleParts(theme) {
  const S = theme.stars > 0.5 ? ok(0.8, 0.085, 40) : theme.name === 'sunset' ? ok(0.72, 0.11, 58) : ok(0.7, 0.105, 64), D = mixc(S, ok(0.42, 0.09, 45), 0.42), M = [0.93, 0, 0], sand = (p) => mixc(S, D, noise2(p.x * 40, p.y * 40 + p.z * 31) * 0.38 + (Math.abs(((p.y + 5) * 9) % 1 - 0.5) < 0.08 ? 0.22 : 0));
  const tower = (g, x, y, z, r, h, cone) => { g.add(cyl(r * 0.9, r * 1.08, h, 22, false, 6), { at: [x, y + h / 2, z], c: sand, m: M }); g.add(cyl(r * 1.1, r * 0.98, 0.05, 22), { at: [x, y + h, z], c: sand, m: M }); if (cone) g.add(new THREE.ConeGeometry(r * 1.02, r * 1.75, 22, 4), { at: [x, y + h + 0.025 + r * 0.87, z], c: sand, m: M }); else for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.add(box(0.06, 0.07, 0.06, 0.014), { at: [x + Math.cos(a) * r * 0.92, y + h + 0.055, z + Math.sin(a) * r * 0.92], rot: [0, -a, 0], c: sand, m: M }); } g.add(shape2([[-0.032, 0], [0.032, 0], [0.032, 0.07], [0, 0.105], [-0.032, 0.07]], 0.01, 0.004), { at: [x, y + h * 0.52, z + r * 0.985], c: D, m: M }); };
  const mk = (f) => { const g = new Geo(); f(g); return g.build(); }, wall = (g, x, z, w, a) => { g.add(box(w, 0.26, 0.11, 0.025), { at: [x, 0.13, z], rot: [0, a, 0], c: sand, m: M }); const n = Math.round(w / 0.13); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 0.13; g.add(box(0.07, 0.075, 0.11, 0.014), { at: [x + Math.cos(a) * o, 0.285, z - Math.sin(a) * o], rot: [0, a, 0], c: sand, m: M }); } };
  const flag = (g, x, y, z, c) => { g.add(cyl(0.01, 0.01, 0.3, 6), { at: [x, y + 0.15, z], c: C.woodL, m: WOOD }); g.add(shape2([[0, 0], [0.2, -0.06], [0, -0.12]], 0.01, 0.004), { at: [x, y + 0.3, z], c, m: [0.7, 0, 0.05] }); };
  // geo: 形、shell: 貝をかざる場所 [x, y, z, 大きさ]
  return [
    { geo: mk((g) => { g.add(lathe([[0, 0.135], [0.6, 0.13], [0.7, 0.105], [0.78, 0.05], [0.86, -0.06], [0.92, -0.22], [0, -0.22]], 44), { at: [0, 0, 0], c: (p) => mixc(sand(p), theme.sandA, smooth(0.6, 0.84, Math.hypot(p.x, p.z) + (noise2(p.x * 9, p.z * 9) - 0.5) * 0.16)), m: M }); tower(g, 0, 0.12, 0, 0.27, 0.42, false); flag(g, 0, 0.56, 0, C.red); }), shell: [0, 0.36, 0.31, 0.8] },
    { geo: mk((g) => { tower(g, -0.5, 0.08, 0.28, 0.17, 0.33, true); wall(g, -0.24, 0.4, 0.4, 0); }), shell: [-0.5, 0.25, 0.47, 0.62] },
    { geo: mk((g) => { tower(g, 0.5, 0.08, 0.28, 0.17, 0.33, true); wall(g, 0.24, 0.4, 0.4, 0); }), shell: [0.5, 0.25, 0.47, 0.62] },
    { geo: mk((g) => { tower(g, 0, 0.55, 0, 0.2, 0.36, false); }), shell: [0, 0.78, 0.23, 0.68] },
    { geo: mk((g) => { tower(g, -0.42, 0.08, -0.34, 0.18, 0.58, true); wall(g, -0.52, -0.03, 0.42, Math.PI / 2); }), shell: [-0.42, 0.42, -0.14, 0.62] },
    { geo: mk((g) => { tower(g, 0.42, 0.08, -0.34, 0.18, 0.58, true); wall(g, 0.52, -0.03, 0.42, Math.PI / 2); }), shell: [0.42, 0.42, -0.14, 0.62] },
    { geo: mk((g) => { tower(g, 0, 0.92, 0, 0.145, 0.24, true); flag(g, 0, 1.38, 0, C.red); }), shell: [0, 1.08, 0.18, 0.55] },
    { geo: mk((g) => { flag(g, -0.42, 0.95, -0.34, C.yellow); flag(g, 0.42, 0.95, -0.34, C.teal); g.add(box(0.36, 0.05, 0.36, 0.02), { at: [0, 0.03, 0.68], c: D, m: M }); for (const s of [-1, 1]) g.add(ball(0.09, 14, 10), { at: [s * 0.27, 0.09, 0.66], c: sand, m: M }); }), shell: [0, 0.12, 0.7, 0.75] },
  ];
}

export function makeBottle() {
  const o = new THREE.Group(), g = new Geo(), k = new Geo(); // 中心を原点に置く
  g.add(lathe([[0, 0], [0.13, 0.005], [0.15, 0.05], [0.15, 0.34], [0.125, 0.42], [0.055, 0.49], [0.05, 0.58], [0.066, 0.585], [0.066, 0.62], [0, 0.62]], 28), { at: [0, -0.33, 0], c: (p) => mixc(ok(0.62, 0.14, 165), ok(0.8, 0.12, 170), clamp(p.y * 1.6)), m: [0.05, 0, 0.22] }); g.add(torus(0.062, 0.016, TAU, 20, 8), { at: [0, 0.27, 0], rot: [Math.PI / 2, 0, 0], c: ok(0.62, 0.14, 165), m: [0.08, 0, 0.1] });
  k.add(cyl(0.05, 0.04, 0.1, 14), { at: [0, 0.32, 0], c: C.woodL, m: WOOD }); k.add(cyl(0.085, 0.085, 0.34, 20), { at: [0, -0.12, 0], c: ok(0.95, 0.055, 85), m: [0.7, 0, 0.1] }); for (const y of [-0.28, 0.04]) k.add(torus(0.05, 0.018, TAU, 16, 6), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0], c: ok(0.8, 0.09, 72), m: [0.7, 0, 0.05] }); k.add(torus(0.088, 0.02, TAU, 20, 8), { at: [0, -0.12, 0], rot: [Math.PI / 2, 0, 0], c: C.red, m: CLAY }); k.add(ball(0.04, 12, 8), { at: [0, -0.12, 0.1], c: C.red, m: CLAY });
  const m = uber({ grain: 0 }); m.transparent = true; m.opacity = 0.62; m.depthWrite = false; const glass = mesh(g, m); glass.castShadow = false; glass.renderOrder = 3; o.add(mesh(k), glass); return o;
}
export const castMesh = mesh;
