// 生き物の動き。骨を直接まわして、息づかい・まばたき・喜びを出す
import * as THREE from 'three';
import { creature } from './models.js';
import { clamp, damp, rnd, lerp } from './util.js';
const Q = new THREE.Quaternion(), AX = new THREE.Vector3();
export class Actor {
  constructor(name, mat, scale = 1) { this.name = name; this.g = creature(name, mat); this.b = this.g.userData.bones; this.eyes = this.g.userData.eyes; this.scale = scale; this.g.scale.setScalar(scale); this.t = rnd(9); this.blink = rnd(1, 4); this.hop = 0; this.hopV = 0; this.joy = 0; this.sq = 0; this.sqV = 0; this.yaw = 0; this.p = this.g.position; this.o = {}; this.droop = 0; }
  jump(v = 2.6) { if (this.hop <= .001) { this.hopV = v; this.sqV += 2; } this.joy = 1; }
  poke() { this.sqV -= 5; this.joy = 1; }
  tick(dt) {
    this.t += dt; this.blink -= dt; if (this.blink < 0) this.blink = rnd(1.8, 4.6); this.joy = Math.max(0, this.joy - dt * .55);
    if (this.hopV || this.hop > 0) { this.hopV -= 9.5 * dt; this.hop += this.hopV * dt; if (this.hop <= 0) { this.hop = 0; this.sqV -= Math.min(5, Math.abs(this.hopV) * 1.6); this.hopV = 0; } }
    this.sqV += (-this.sq * 190 - this.sqV * 11) * dt; this.sq += this.sqV * dt; const s = clamp(this.sq, -.3, .3); this.g.scale.set(this.scale * (1 - s * .45), this.scale * (1 + s), this.scale * (1 - s * .45));
    const bl = this.blink < .12 ? .08 : 1, sm = 1 - this.droop * .10, hp = this.joy > .15; for (const e of this.eyes) { e.scale.y = damp(e.scale.y, hp ? 1 : Math.min(bl, sm), 40, dt); const u = e.userData; if (u.arc.visible !== hp) { u.arc.visible = hp; u.ball.visible = u.hl.visible = u.h2.visible = !hp; e.scale.y = .5; } }
  }
  axis(bone, x, y, z, a) { AX.set(x, y, z).normalize(); this.b[bone].quaternion.setFromAxisAngle(AX, a); }
}
export function poseCrab(c, dt, { walk = 0, hold = 0, pull = 0, cheer = 0 }) {
  const b = c.b, t = c.t, o = c.o; o.w = damp(o.w || 0, walk, 9, dt); o.h = damp(o.h || 0, hold, 9, dt); o.p = damp(o.p || 0, pull, 7, dt); o.c = damp(o.c || 0, Math.max(cheer, c.joy > .2 ? 1 : 0), 9, dt); const ph = t * 15;
  for (const [s, x] of [['L', -1], ['R', 1]]) {
    for (let i = 0; i < 3; i++) { const q = ph + i * 2.1 + (x > 0 ? 1.4 : 0); b['leg' + s + i].rotation.set(0, Math.sin(q) * .34 * o.w, x * (Math.max(0, Math.cos(q)) * .42 * o.w + Math.sin(t * 1.7 + i) * .02)); }
    b['arm' + s].rotation.set(-.15 * o.h + o.p * .5, x * (o.p * .55), x * (.42 * o.h + .28 * o.c * Math.abs(Math.sin(t * 11)) + .05 * Math.sin(t * 2 + x))); b['claw' + s].rotation.set(o.p * .4, 0, x * (.10 * Math.sin(t * 2.6 + x) + .32 * o.h + .25 * o.c * Math.sin(t * 11)));
    b['eye' + s].rotation.set(.06 * Math.sin(t * 1.3) - .12 * o.p, 0, .07 * Math.sin(t * 1.9 + x * .6));
  }
  c.g.children[0].rotation.x = o.p * (-.16 + .07 * Math.sin(t * 8)); c.g.children[0].rotation.z = .05 * Math.sin(ph * .5) * o.w; c.g.children[0].position.y = .025 * Math.abs(Math.sin(ph)) * o.w + .012 * Math.sin(t * 2.4);
}
export function poseOcto(c, dt, { hold = 0, swim = 0, cheer = 0 }) {
  const t = c.t, o = c.o; o.h = damp(o.h || 0, hold, 6, dt); o.s = damp(o.s || 0, swim, 5, dt); o.c = damp(o.c || 0, Math.max(cheer, c.joy > .2 ? 1 : 0), 8, dt); const d = c.droop;
  for (let i = 0; i < 8; i++) { const a = (22.5 + 45 * i) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), up = i === 7 || i === 4 ? 1 : 0, w = Math.sin(t * (1.6 + o.s * 3.4) + i * .9), nx = -sa, nz = ca; const L = up * o.h; c.axis(`t${i}a`, nx, 0, nz, w * (.07 + .16 * o.s) - .05 * d + L * .95 + o.c * .30 * Math.abs(Math.sin(t * 9 + i)) * (1 - L)); c.axis(`t${i}b`, nx, 0, nz, w * .10 * (1 - d * .7) - o.s * .25 + L * .62); c.axis(`t${i}c`, nx, .3, nz, Math.sin(t * 1.9 + i) * .16 * (1 - d) + L * .55 - .25 * d); }
  const h = c.b.head; h.scale.set(1 + .05 * d + .015 * Math.sin(t * 2.2), 1 - .20 * d + .02 * Math.sin(t * 2.2 + 1), 1 + .05 * d); h.rotation.set(.16 * d + .03 * Math.sin(t * 1.1), .10 * Math.sin(t * .7) * (1 - d), .05 * Math.sin(t * 1.5) + .16 * o.c * Math.sin(t * 9));
}
export function poseTurtle(c, dt, { swim = .3 }) {
  const t = c.t, o = c.o; o.s = damp(o.s || 0, swim, 3, dt); o.ph = (o.ph || 0) + dt * (2 + 5.5 * o.s); const a = Math.sin(o.ph), k = .22 + .42 * o.s; for (const [s, x] of [['L', -1], ['R', 1]]) { c.b['f' + s].rotation.set(.25 * Math.cos(o.ph) * k, x * Math.cos(o.ph) * .45 * k, x * a * k); c.b['b' + s].rotation.set(0, x * Math.sin(o.ph + 1.4) * .4 * k, x * Math.cos(o.ph) * .25 * k); }
  c.b.head.rotation.set(-.16 + .05 * Math.sin(t * 1.4) - .22 * c.joy, .14 * Math.sin(t * .8), .05 * Math.sin(t * 1.1) + .2 * c.joy * Math.sin(t * 10));
}
export function poseDolphin(c, dt, { bend = 0, swim = 1 }) { const t = c.t, k = .10 + .17 * swim; c.b.t1.rotation.x = Math.sin(t * 7) * k * .5 + bend * .32; c.b.t2.rotation.x = Math.sin(t * 7 - .7) * k + bend * .38; c.b.t3.rotation.x = Math.sin(t * 7 - 1.4) * k * 1.4 + bend * .2; c.b.head.rotation.x = -Math.sin(t * 7 + .5) * k * .3 + bend * .30; c.b.pL.rotation.z = -.15 - .12 * Math.sin(t * 5); c.b.pR.rotation.z = .15 + .12 * Math.sin(t * 5); }
export function poseWhale(c, dt, { cheer = 0, slap = 0 }) { const t = c.t, o = c.o; o.c = damp(o.c || 0, Math.max(cheer, c.joy > .2 ? 1 : 0), 5, dt); const f = 1.2 + o.c * 2.2; o.ph = (o.ph || 0) + dt * f; const a = Math.sin(o.ph); c.b.t1.rotation.x = a * .05 - slap * .16; c.b.t2.rotation.x = Math.sin(o.ph - .6) * .10 - slap * .38; c.b.t3.rotation.x = Math.sin(o.ph - 1.2) * .16 + .10 - slap * .3; c.b.pL.rotation.set(0, 0, -.10 + .10 * a - .45 * o.c * Math.abs(Math.sin(t * 5))); c.b.pR.rotation.set(0, 0, .10 - .10 * a + .45 * o.c * Math.abs(Math.sin(t * 5))); }
export function poseGull(c, dt, { flap = 0 }) { const t = c.t, o = c.o; o.f = damp(o.f || 0, Math.max(flap, c.joy > .3 ? 1 : 0), 10, dt); const k = o.f; c.b.wL.rotation.set(0, 0, -k * (1.05 + .55 * Math.sin(t * 22))); c.b.wR.rotation.set(0, 0, k * (1.05 + .55 * Math.sin(t * 22))); c.b.head.rotation.set(.08 * Math.sin(t * 1.3), (Math.floor(t / 1.9) % 3 - 1) * .5 * (1 - k), .22 * (Math.floor(t / 2.7) % 2) * (1 - k)); }
