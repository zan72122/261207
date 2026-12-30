// 姫の進行役（純粋なロジック）。いまどこを・どの向きで・どの速さで進むかを決め、Motion に渡す。
// 外見も描画も知らない。node 上でも同じ動きを再現できる。
import { clamp, lerp, damp, smooth, v as V, q as Q } from '../core/m.js';
import { Motion } from '../motion/motion.js';
import { STAGES, LAND, STEP, PLAT, TROUGH, FINALE, foothold, groundY, hill } from '../core/layout.js';
const SEAT = .75, PACE = [.92, 1.12, 1.42];
export class Hero {
  constructor(seed = 7) { this.motion = new Motion(seed); this.setStage(0); this.state = 'ready'; this.t = 0; this.track = this.st.slide; this.s = SEAT; this.v = 0; this.phi = 0; this.dphi = 0; this.boost = 0; this.cheerT = 0; this.ev = []; this.look = [0, 0]; this.R = 0; this.stepI = 0; this.yaw = Math.PI / 2; this.p = this.track.at(SEAT).p; this.motion.set('sit'); this.motion.off = null; this.motion.offT = 1; this.motion.want = null; this.motion.wantFace = [.4, .1]; }
  setStage(i) { this.stage = i; this.st = STAGES[i]; }
  go(s, m, fade) { this.state = s; this.t = 0; if (m) this.motion.set(m, fade); }
  start() { if (this.state !== 'ready') return; this.go('slide', 'slide', .45); this.v = 1.2; this.phi = this.dphi = 0; this.ev.push(['start']); }
  tap() { if (this.state === 'ready') this.start(); else if (this.state === 'slide') { this.cheerT = 1.1; this.v += .7; this.ev.push(['whee']); } else if (this.state === 'walk' || this.state === 'climb') this.boost = Math.min(1.5, this.boost + .75); }
  walk() { if (this.state !== 'cheer' && this.state !== 'idle') return; this.R = 0; this.boost = 0; this.speed = 0; this.motion.yaw = this.yaw; this.motion.speed = 0; this.motion.phase = .1; this.go('walk', 'walk', .35); this.ev.push(['walk']); }
  spin() { this.motion.spin(); }
  // 小道と階段と踊り場をひと続きの道のりとして引く
  route(R) { const P = this.st.path, L = P.length; if (R < L) { const f = P.at(Math.max(0, R)); return { p: [f.p[0], hill(f.p[0], f.p[2]) + .05, f.p[2]], yaw: Math.atan2(f.t[0], f.t[2]) }; } const x = Math.min(this.st.bx + R - L, PLAT.x + .55), y = x < this.st.top ? clamp((x - this.st.bx) / STEP.run) * 0 + Math.max(0, (x - this.st.bx) / STEP.run + .2) * STEP.rise : this.st.h; return { p: [x, Math.min(y, this.st.h), this.st.z], yaw: Math.PI / 2 }; }
  update(dt, input) { // input: {hold, steer|null}
    this.t += dt; const M = this.motion; let d = null; this.boost = Math.max(0, this.boost - dt * 1.05); if (input.hold && (this.state === 'walk' || this.state === 'climb')) this.boost = Math.max(this.boost, .8); this.cheerT = Math.max(0, this.cheerT - dt); const k = smooth(0, .6, this.boost);
    if (this.state === 'ready') { const f = this.track.at(SEAT); this.frame = f; this.p = f.p; this.v = 0; this.s = SEAT; d = { ...f, r: TROUGH.r, phi: 0, slope: -f.t[1], look: this.look }; if (this.t > (this.autoStart ?? 16)) this.start(); }
    if (this.state === 'slide') {
      const f = this.track.at(this.s), slope = -f.t[1], end = this.track.length - .12, vt = (2.3 + slope * 5.8) * (this.pace ?? PACE[this.stage]); this.v += (vt - this.v) * damp(.95, dt); this.v = Math.max(1, this.v); this.s += this.v * dt;
      const eq = clamp(-this.v * this.v * f.k / 15, -.5, .5), aim = input.steer == null ? eq : clamp(input.steer * .8 + eq * .3, -.88, .88), w = input.steer == null ? 4.2 : 9.5; this.dphi += (w * w * (aim - this.phi) - 2 * .62 * w * this.dphi) * dt; this.phi = clamp(this.phi + this.dphi * dt, -1.02, 1.02);
      const g = this.track.at(this.s); this.frame = g; this.p = V.add(g.p, V.add(V.mul(g.n, TROUGH.r * (1 - Math.cos(this.phi))), V.mul(g.b, TROUGH.r * Math.sin(this.phi)))); this.yaw = Math.atan2(g.t[0], g.t[2]);
      if (this.s >= end) { const sp = this.track.at(end); this.from = V.mad(sp.p, sp.n, .02); this.go('hop', 'hop', .22); this.ev.push(['jump']); } else d = { ...g, r: TROUGH.r, phi: this.phi, v: this.v, side: -this.dphi, slope: -g.t[1], cheer: this.cheerT > 0 ? 1 : 0, look: this.look };
    }
    if (this.state === 'hop') { const T = .78, u = clamp(this.t / T), a = this.from, b = [LAND[0], hill(LAND[0], LAND[2]) + .0, LAND[2]], y = lerp(a[1], b[1], u) + 1.05 * 4 * u * (1 - u) * .8; this.p = [lerp(a[0], b[0], u), y, lerp(a[2], b[2], u)]; const y0 = Math.PI * .42; d = { p: this.p, u, yaw: lerp(this.yaw0 ?? this.yaw, y0, u), ground: b[1] }; if (u >= 1) { this.yaw = y0; this.p = b; this.go('cheer', 'cheer', .2); this.ev.push(['land']); d = null; } }
    if (this.state === 'cheer') { this.yaw += (this.faceYaw ?? .25) * 1 === 0 ? 0 : ((this.faceYaw ?? .25) - this.yaw) * damp(3, dt); d = { p: this.p, yaw: this.yaw, look: this.look }; if (this.t > 2.6 && M.mode === 'cheer') M.set('idle', .4); if (this.again) { this.again = false; this.t = 0; M.set('cheer', .25); } }
    if (this.state === 'walk') {
      const sp = lerp(2.75, 5.3, k) * smooth(-.25, .35, this.t); const L = this.st.path.length; this.speed = Math.min(lerp(this.speed ?? 0, sp, damp(5, dt)), 1.9 + 1.5 * Math.max(0, L - .12 - this.R)); /* 走ってきても、階段の手前で登れる速さまで落とす */ this.R += this.speed * dt; const c = this.route(this.R), last = this.stepI; const climbing = this.R > L - .12; this.p = c.p; this.yaw = c.yaw; if (climbing) { this.go('climb'); this.stepI = 0; this.ev.push(['stairs']); } d = this.drive(this.speed, 0);
    } else if (this.state === 'climb') {
      const L = this.st.path.length, sp = lerp(1.12, 1.95, k); this.speed = lerp(this.speed, sp, damp(6, dt)); this.R += this.speed * dt; const c = this.route(this.R); this.p = c.p; this.yaw = c.yaw; const i = clamp(Math.ceil((c.p[0] - this.st.bx) / STEP.run), 0, this.st.n); if (i > this.stepI) { this.stepI = i; this.ev.push(['step', i]); } const flat = c.p[0] > this.st.top; d = this.drive(this.speed, flat ? 0 : 1);
      if (c.p[0] >= PLAT.x + .5) { this.track = this.st.slide; this.go('settle', 'sit', .55); this.ev.push(['top']); d = null; }
    }
    if (this.state === 'settle') { const f = this.track.at(SEAT); this.frame = f; this.p = f.p; this.s = SEAT; this.phi = this.dphi = 0; d = { ...f, r: TROUGH.r, slope: -f.t[1], look: this.look }; if (this.t > .5) this.go('ready'); }
    if (this.state === 'ride') { const c = this.cloud; this.p = c.p; this.yaw = c.yaw; const sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), a = .42, ca = Math.cos(a), sa = Math.sin(a); this.frame = { p: c.p, t: [sy * ca, -sa, cy * ca], n: [sy * sa, ca, cy * sa], b: [cy, 0, -sy] }; d = { ...this.frame, r: 0, phi: 0, slope: sa, look: this.look }; } // 雲の丸みの前側に、足をたらして座る
    this.drv = d; return this.pose = M.update(dt, d || this.fallback());
  }
  board() { this.go('ride', 'sit', .6); } // 雲に乗る
  release(track, pace) { this.track = track; this.pace = pace; this.s = .3; this.v = 1.2; this.phi = this.dphi = 0; this.go('slide', 'slide', .6); this.ev.push(['start']); }
  drive(speed, climb) { const st = this.st, at = q => this.route(this.R + q), c = at(0); return { p: c.p, yaw: c.yaw, at, speed, climb, stepLen: STEP.run, rise: STEP.rise, run: STEP.run, foothold: (x, z) => foothold(st, x, z), look: this.look }; }
  fallback() { const s = this.state; if (s === 'cheer') return { p: this.p, yaw: this.yaw, look: this.look }; const f = this.frame; return { ...f, r: TROUGH.r, phi: 0, slope: -f.t[1], look: this.look, v: 0, side: 0, cheer: 0 }; }
}
