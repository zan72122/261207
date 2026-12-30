// 姫の骨と歩行。足は接地しているあいだ世界に固定し、骨盤・背骨・腕・首がそれに合わせて動く
import { V, Q, clamp, lerp, sstep, TAU } from '../base/math.js'; import { W } from '../world.js';
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const qx = (t) => [Math.sin(t / 2), 0, 0, Math.cos(t / 2)], qy = (t) => [0, Math.sin(t / 2), 0, Math.cos(t / 2)], qz = (t) => [0, 0, Math.sin(t / 2), Math.cos(t / 2)], mul = Q.mul, D = Math.PI / 180;
export const nlerp = (a, b, t) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = [0, 1, 2, 3].map((i) => a[i] * (1 - t) + b[i] * t * s), l = Math.hypot(...q); return q.map((v) => v / l); };
// 直交する3軸（列）→ 四元数
const fromAxes = (x, y, z) => { const t = x[0] + y[1] + z[2]; if (t > 0) { const s = Math.sqrt(t + 1) * 2; return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; } if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; } if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; } const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]; };
const inv = (q) => [-q[0], -q[1], -q[2], q[3]];
// 向き d と、だいたいの前 f から姿勢を作る
const aim = (d, f) => { const y = V.norm(V.mul(d, -1)); let z = V.norm(V.mad(f, y, -V.dot(f, y))); const x = V.cross(y, z); return fromAxes(x, y, z); };
const R0 = (q, yaw) => mul(qy(-yaw), q);
const BALL = [0, -0.052, 0.105], HEEL = [0, -0.05, -0.045]; // 足首から見た、つま先の付け根とかかと
export const ARM0 = { p: 0, a: 0, t: 0, e: 0, w: 0, r: 0, x: 0 }; // 肩の前上げ, 横上げ, 内ひねり, 肘の曲げ, 手首, 前腕ひねり（度）
export class Rig {
  constructor(m) {
    this.m = m; this.names = m.bones; this.B = Object.fromEntries(m.bones.map((b, i) => [b, i])); this.par = m.parent; this.rest = m.bones.map((b) => m.rest[b]); this.R = m.bones.map(() => Q.id()); this.T = this.rest.map((r) => r.slice()); this.dq = new Float32Array(22 * 8); this.off = this.rest.map((r, i) => (m.parent[i] < 0 ? r : V.sub(r, this.rest[m.parent[i]])));
    const B = this.B; this.leg = ['L', 'R'].map((s) => { const h = this.rest[B['hip.' + s]], k = this.rest[B['knee.' + s]], a = this.rest[B['ankle.' + s]]; return { h: B['hip.' + s], k: B['knee.' + s], a: B['ankle.' + s], l1: V.dist(h, k), l2: V.dist(k, a), q1: inv(aim(V.sub(k, h), [0, 0, 1])), q2: inv(aim(V.sub(a, k), [0, 0, 1])) }; });
    this.p = [0, 0, 0]; this.yaw = 0; this.v = 0; this.om = 0; this.ph = 0; this.time = 0; this.feet = [0, 1].map((i) => ({ s: i ? -1 : 1, on: true, x: 0, z: 0, yaw: 0, t: 0, u: 0, from: [0, 0, 0], fy: 0, a: [0, 0, 0], q: Q.id(), w: 1, pit: 0, dur: 0.34, hit: false, pl: 1, far: false })); this.py = 0; this.pvy = 0; this.lat = 0; this.lean = 0; this.moving = false; this.run = 0; this.look = [0, 0]; this.lookT = [0, 0]; this.arm = [{ ...ARM0 }, { ...ARM0 }]; this.armT = [null, null]; this.armK = 9; this.bend = 0; this.bendT = 0; this.spin = 0; this.steps = []; this.carry = true; this.fa = ['L', 'R'].map((n) => V.norm(V.sub(this.rest[this.B['elbow.' + n]], this.rest[this.B['wrist.' + n]]))); this.acc = 0;
    // 暮らしの姿勢：座る（seat に相手、sitT に 0/1）、しゃがむ、手を届かせる、指を曲げる
    this.seat = null; this.sitT = 0; this.sitU = 0; this.sit = 0; this.cr = 0; this.crT = 0; this.bow = 0; this.bowT = 0; this.tw = 0; this.twT = 0; this.reachT = [null, null]; this.rk = [0, 0]; this.rp = [null, null]; this.rq = [null, null]; this.grip = [0, 0]; this.gripT = [0, 0]; this.reachK = 5; this.la = ['L', 'R'].map((n) => [V.len(this.off[this.B['elbow.' + n]]), V.len(this.off[this.B['wrist.' + n]])]);
    // 手の軸（基本姿勢）：指の向き・手のひらの向き。左は左右を返す
    this.hand = [1, -1].map((g) => { const f = V.norm([g * 0.46772, -0.85995, -0.20428]), n = V.norm([-g * 0.88226, -0.46820, -0.04906]); return { f, n, i: inv(fromAxes(f, n, V.cross(f, n))) }; });
  }
  // 指の向き f・手のひらの向き n（世界）→ 手首の姿勢
  palm(i, f, n) { const a = V.norm(f), b = V.norm(V.mad(n, a, -V.dot(n, a))); return mul(fromAxes(a, b, V.cross(a, b)), this.hand[i].i); }
  // 握った物の中心：手首から指の付け根のあたり、手のひら側
  gripAt(i, along = 0.078, out = 0.030) { const w = this.B[i ? 'wrist.R' : 'wrist.L'], h = this.hand[i]; return V.add(this.T[w], Q.rot(this.R[w], V.add(V.mul(h.f, along), V.mul(h.n, out)))); }
  handQ(i) { return this.R[this.B[i ? 'wrist.R' : 'wrist.L']]; }
  place(x, z, yaw) { this.p = [x, W.H(x, z), z]; this.yaw = yaw; this.v = this.om = 0; for (const f of this.feet) { const [fx, fz] = this.home(f); f.x = fx; f.z = fz; f.yaw = yaw; f.on = true; f.u = 0.3; this.setFoot(f, 0, 0); } this.py = this.p[1] + 0.85; this.pvy = 0; }
  home(f, x = this.p[0], z = this.p[2], yaw = this.yaw, wd = 0.092) { const c = Math.cos(yaw), s = Math.sin(yaw), lx = f.s * wd, lz = 0.02 + f.s * 0.028; return [x + c * lx + s * lz, z - s * lx + c * lz]; }
  // 地面に置いた足：かかと・つま先を軸にした傾きから足首の位置を出す
  setFoot(f, pit) { const n = W.N(f.x, f.z), y = W.H(f.x, f.z), fw = [Math.sin(f.yaw), 0, Math.cos(f.yaw)], z = V.norm(V.mad(fw, n, -V.dot(fw, n))), base = fromAxes(V.cross(n, z), n, z), q = pit ? mul(base, qx(pit)) : base, piv = pit > 0 ? BALL : HEEL, flat = [f.x + n[0] * 0.052, y + n[1] * 0.052, f.z + n[2] * 0.052], w = V.add(flat, Q.rot(base, piv)); f.a = pit ? V.sub(w, Q.rot(q, piv)) : flat; f.q = q; f.pit = pit; }
  // want：{yaw, v}。yaw が null なら向きはそのまま
  move(dt, want) {
    this.time += dt; { const T = this.seat && this.seat.kind === 'ground' ? 1.55 : 1.15; this.sitU = clamp(this.sitU + (this.sitT ? dt : -dt * 1.15) / T, 0, 1); this.sit = this.sitU * this.sitU * (3 - 2 * this.sitU); if (this.sitU <= 0 && !this.sitT) this.seat = null; if (this.sitU > 0.02) want = { yaw: null, v: 0 }; } const e = want.yaw == null ? 0 : wrap(want.yaw - this.yaw), slow = 1 - sstep(0.5, 1.7, Math.abs(e)) * 0.86, mx = lerp(4.6, 3.4, this.run); let w = clamp(e * 6.5, -mx, mx); if (this.spin) { w = this.spin; } this.om += clamp(w - this.om, -34 * dt, 34 * dt); this.yaw = wrap(this.yaw + this.om * dt); const sl = W.Hn(this.p[0], this.p[2]), g0 = sl[1] * Math.sin(this.yaw) + sl[2] * Math.cos(this.yaw); this.gs = (this.gs || 0) + (g0 - (this.gs || 0)) * (1 - Math.exp(-dt * 7)); /* 坂では歩幅を縮め、少しゆっくり進む */ const ga = Math.abs(this.gs), tv = want.v * slow * (1 - (this.gs > 0 ? 0.27 : 0.23) * sstep(0.10, 0.60, ga)), a = clamp(tv - this.v, -6.5 * dt, 3.6 * dt); this.v = Math.max(0, this.v + a); this.acc += (a / Math.max(dt, 1e-4) - this.acc) * (1 - Math.exp(-dt * 6)); this.run = sstep(1.7, 2.9, this.v);
    const f = [Math.sin(this.yaw), Math.cos(this.yaw)]; this.p[0] += f[0] * this.v * dt; this.p[2] += f[1] * this.v * dt; this.p[1] = W.H(this.p[0], this.p[2]);
    const go = this.v > 0.16 || want.v > 0.05; const cad = 0.74 + 0.30 * this.v + 0.62 * ga * sstep(0.4, 1.8, this.v), duty = lerp(0.64, 0.44, sstep(0.8, 2.8, this.v)), L = this.v / cad; this.duty = duty; this.cad = cad; const [A, B] = this.feet;
    if (go && !this.moving) { const sw = !A.on ? 0 : !B.on ? 1 : this.back(A) < this.back(B) ? 0 : 1, F = this.feet[sw]; const p = F.on ? duty : duty + F.t * (1 - duty); F.pl = duty; this.ph = (p + sw * 0.5) % 1; this.feet[1 - sw].on = true; this.moving = true; } else if (!go && this.moving) { this.moving = false; for (const F of this.feet) if (!F.on) F.dur = 0.30; }
    this.steps.length = 0;
    if (this.moving) { this.ph = (this.ph + cad * dt) % 1;
      for (let i = 0; i < 2; i++) { const F = this.feet[i], p = (this.ph + i * 0.5) % 1; if (F.on && F.far && p < duty) { this.lift(F); F.pl = p; } F.far = false; /* 急に曲がって届かなくなった足は、早めに離す */ if (p < duty && !(!F.on && F.pl < duty && p >= F.pl)) { if (!F.on) { F.on = true; this.steps.push(F); } F.u = p / duty; const strike = this.landPit() * (1 - sstep(0, 0.20, F.u)), off = 38 * D * sstep(0.3, 1.5, this.v) * sstep(0.56, 1, F.u) ** 1.3; this.setFoot(F, strike + off); } else { if (F.on) { this.lift(F); F.pl = p; } F.t = clamp((p - F.pl) / (1 - F.pl), 0, 1); const Tr = (1 - p) / cad, y1 = this.yaw + this.om * Tr * 0.6, g = [Math.sin(y1), Math.cos(y1)], ahead = this.v * Tr + duty * L * (0.47 + clamp(this.gs, -0.7, 0.7) * (this.gs > 0 ? 0.20 : 0.42)), /* 上りは少し前、下りは体の近くに置く */ wd = lerp(0.075, 0.05, this.run); F.tx = this.p[0] + g[0] * ahead + g[1] * F.s * wd; F.tz = this.p[2] + g[1] * ahead - g[0] * F.s * wd; F.tyaw = y1 + F.s * 0.05; this.swing(F, 0.055 + 0.075 * this.run + 0.02 * this.v, this.landPit()); } }
    } else { const wait = !A.on || !B.on; for (const F of this.feet) if (!F.on) { F.t += dt / F.dur; const h = this.home(F, this.p[0], this.p[2], this.yaw + this.om * 0.12); F.tx = h[0]; F.tz = h[1]; F.tyaw = this.yaw + this.om * 0.12 + F.s * 0.10; if (F.t >= 1) { F.on = true; F.x = F.tx; F.z = F.tz; F.yaw = F.tyaw; F.u = 0.4; this.setFoot(F, 0); this.steps.push(F); } else this.swing(F, 0.05, 0); } else this.setFoot(F, F.pit * Math.exp(-dt * 10) < 0.01 ? 0 : F.pit * Math.exp(-dt * 10));
      if (!wait) { let b = null, m = 0; for (const F of this.feet) { const h = this.home(F), k = Math.hypot(F.x - h[0], F.z - h[1]) / 0.075 + Math.abs(wrap(F.yaw - this.yaw)) / 0.42; if (k > 1 && k > m) { m = k; b = F; } } if (b) { this.lift(b); b.t = 0; b.dur = Math.abs(this.om) > 1.5 ? 0.19 : 0.33; b.tx = b.x; b.tz = b.z; b.tyaw = b.yaw; } } }
    this.body(dt);
  }
  // 着地の足首：平らな所はかかとから、下りはつま先から
  landPit() { return lerp(-14 * (1 - this.run * 0.6), 20, sstep(0.08, 0.42, -(this.gs || 0))) * D * sstep(0.5, 1.4, this.v); }
  back(F) { return (F.x - this.p[0]) * Math.sin(this.yaw) + (F.z - this.p[2]) * Math.cos(this.yaw); }
  lift(F) { F.on = false; F.from = F.a.slice(); F.q0 = F.q; F.pit0 = F.pit; F.t = 0; F.yaw0 = F.yaw; }
  swing(F, h, land) { const t = F.t, s = t * t * (3 - 2 * t) * 0.65 + t * 0.35; const o = { x: F.x, z: F.z, yaw: F.yaw }; F.x = F.tx; F.z = F.tz; F.yaw = F.tyaw; this.setFoot(F, land); const a1 = F.a, q1 = F.q; F.x = F.tx; F.z = F.tz; F.a = V.lerp(F.from, a1, s); F.a[1] += h * Math.sin(Math.PI * Math.min(1, t * 1.06)) ** 1.2; F.a[1] = Math.max(F.a[1], W.H(F.a[0], F.a[2]) + 0.055 + 0.03 * Math.sin(Math.PI * t)); F.q = nlerp(F.q0, q1, sstep(0.05, 0.95, t)); if (t < 1) { F.pit = lerp(F.pit0, land, t); } void o; }
  // 骨盤から上
  body(dt) {
    const k = (r) => 1 - Math.exp(-dt * r), yaw = this.yaw, c = Math.cos(yaw), s = Math.sin(yaw), run = this.run, mv = sstep(0.1, 1.2, this.v), ph = this.ph * TAU, B = this.B, R = this.R, T = this.T, t = this.time;
    const idle = 1 - mv, wS = (F) => (F.on ? 1 : 0.0), wl = wS(this.feet[0]), wr = wS(this.feet[1]); const lt = (wl - wr) * lerp(0.016, 0.022, mv) + idle * 0.014 * Math.sin(t * 0.72); this.lat += (lt - this.lat) * k(8);
    const slope = W.Hn(this.p[0], this.p[2]), gs = slope[1] * s + slope[2] * c; this.lean += ((0.035 * mv + 0.10 * run + clamp(this.acc * 0.028, -0.10, 0.12) + clamp(gs, -0.5, 0.5) * 0.20) - this.lean) * k(5); this.bend += (this.bendT - this.bend) * k(4.5); this.cr += (this.crT - this.cr) * k(3.6); this.bow += (this.bowT - this.bow) * k(3.6); const st = this.sit, cr = this.cr;
    const bk = 0.02 * run - this.bend * 0.10 - cr * 0.13; let px = this.p[0] + c * this.lat + s * bk, pz = this.p[2] - s * this.lat + c * bk; const gy = this.p[1], ga = Math.abs(this.gs || 0);
    const bob = mv * lerp(-0.011 * Math.cos(2 * ph - 0.5), 0.026 * Math.cos(2 * ph + 0.7), run); let y = gy + 0.852 - 0.018 * mv - 0.022 * run + bob - this.bend * 0.10 - cr * 0.40 + idle * 0.0025 * Math.sin(t * 1.5) - mv * ga * (this.gs > 0 ? 0.075 : 0.13); // 坂では膝をゆるめて、低めのまま進む
    const roll = (wr - wl) * 0.030 * mv + this.lat * idle * 1.6, twist = mv * lerp(0.09, 0.13, run) * Math.sin(ph + 1.35); this._roll = (this._roll || 0) + (roll - (this._roll || 0)) * k(9);
    R[B.pelvis] = mul(qy(yaw + twist), mul(qx(this.lean * 0.45 + this.bend * 0.5 * (1 - st * 0.35) + cr * 0.16), qz(this._roll * (1 - st)))); // 足が届く高さまで腰を落とす
    const hip = this.leg.map((G) => Q.rot(R[B.pelvis], this.off[G.h])), over = (i, y) => { const F = this.feet[i], G = this.leg[i], h = hip[i], dx = F.a[0] - px - h[0], dz = F.a[2] - pz - h[2], m = (G.l1 + G.l2) * 0.994; return y + h[1] - F.a[1] - Math.sqrt(Math.max(0.05, m * m - dx * dx - dz * dz)); };
    // 蹴り出す足は、まずかかとを上げて届かせる。それでも足りない分だけ腰を落とす
    for (let i = 0; i < 2; i++) { const F = this.feet[i]; if (!F.on || F.u < 0.45 || !this.moving) continue; const mx = 64 * D; for (let q = 0; q < 8 && F.pit < mx && over(i, y) > 0; q++) this.setFoot(F, Math.min(mx, Math.max(0, F.pit) + 5 * D)); }
    if (this.moving) for (let i = 0; i < 2; i++) { const F = this.feet[i], K = this.feet[1 - i]; if (F.on && F.u > 0.4 && (K.on || K.t > 0.55) && over(i, y) > 0.045) F.far = true; }
    let lim = y; for (let i = 0; i < 2; i++) { const F = this.feet[i], o = over(i, y); if (o > 0) lim = Math.min(lim, y - o * (F.on ? 1 : sstep(0.25, 1, F.t))); }
    lim -= mv * sstep(0.12, 0.45, ga) * 0.017 * (1 - Math.cos(2 * ph + 0.15)); // 坂でも一歩ごとの弾みを少し残す
    const p0 = this.py; this.py += (lim - this.py) * k(lim < this.py ? 26 : 13); if (Math.abs(this.py - lim) > 0.3) this.py = lim; for (let i = 0; i < 2; i++) if (this.feet[i].on) { const o = over(i, this.py); if (o > 0) this.py -= o; } this.pvy = (this.py - p0) / Math.max(dt, 1e-3); T[B.pelvis] = [px, this.py, pz];
    // 腰を下ろす：立った位置から座面へ。途中で上体を前へ傾け、重心を足の上に残す
    let sl = 0, sq = null; if (st > 0 && this.seat) { const S = this.seat, q = S.at(), g = S.kind === 'ground'; const e = st, y0 = this.py, bx = Math.sin(Math.PI * e), hp = [q[0], q[1] + (g ? 0.105 : 0.100), q[2]]; const ey = g ? e : lerp(e, e * e * (3 - 2 * e), 0.5); T[B.pelvis] = [lerp(px, hp[0], e), lerp(y0, hp[1], ey), lerp(pz, hp[2], e)]; sl = bx * (g ? 0.22 : 0.42) - e * (g ? 0.02 : 0.05); if (S.rx) sl += S.rx() * e; R[B.pelvis] = mul(qy(yaw), mul(R0(R[B.pelvis], yaw), qx(sl * 0.55 - (g ? 0.10 : 0.06) * e))); sq = S; }
    // 背骨：腰のひねりを胸で打ち消し、足の振りと逆に肩が回る
    const up = this.lean * 0.55 + this.bend * (0.75 - 0.20 * st) + sl * 0.45 + cr * 0.30 + this.bow * 0.42 + st * 0.05 + 0.010 * Math.sin(t * 1.45), ct = -twist * 1.75 + (this.tw += (this.twT - this.tw) * k(4)), rr = -this._roll * 1.3; this.fk(B.spine1, mul(qy(ct * 0.3), mul(qx(up * 0.35), qz(rr * 0.4)))); this.fk(B.chest, mul(qy(ct * 0.4), mul(qx(up * 0.35), qz(rr * 0.4)))); this.fk(B.upperchest, mul(qy(ct * 0.3), qx(up * 0.3 - 0.02)));
    // 首と頭：体が揺れても視線は落ち着く
    this.look[0] += (clamp(this.lookT[0], -1.1, 1.1) - this.look[0]) * k(4.5); this.look[1] += (clamp(this.lookT[1], -0.55, 0.5) - this.look[1]) * k(4.5); const hd = mul(qy(yaw + this.look[0] * 0.85), mul(qx(-this.look[1] * 0.8 + this.lean * 0.25 + this.bend * 0.25 + this.bow * 0.45), qz(-this._roll * 0.5 + this.look[0] * -0.08 + idle * 0.03 * Math.sin(t * 0.55)))); const uc = R[B.upperchest]; this.fkw(B.neck, nlerp(uc, hd, 0.45)); this.fkw(B.head, hd);
    // 腕
    const sw = Math.sin(ph + 0.35) * mv; for (let i = 0; i < 2; i++) { const g = i ? -1 : 1, n = i ? '.R' : '.L', A = this.arm[i], base = { p: 2 + 4 * mv + g * -1 * sw * lerp(17, 30, run), a: 3 + 3 * run + 1.2 * Math.sin(t * 0.9 + i), t: 4 + 10 * run, e: 9 + 9 * mv + 44 * run + g * -1 * sw * lerp(7, 12, run), w: 4, r: 0, x: 0 }, tg = this.armT[i] ? { ...base, ...this.armT[i] } : i || !this.carry ? base : { p: 14 + 3 * run - sw * 5, a: 21, t: 12, e: 62 + 4 * sw, w: -8, r: 55, x: 0.4 }; const kk = this.armT[i] ? k(this.armK) : k(mv > 0.5 ? 14 : 7); for (const q in A) A[q] += (tg[q] - A[q]) * kk;
      const lift = clamp((A.a - 50) / 100, 0, 1) + clamp((A.p - 60) / 120, 0, 1); this.fk(B['clavicle' + n], qz(g * lift * 0.30)); this.fk(B['shoulder' + n], mul(qz(g * A.a * D * 0.9), mul(qx(-A.p * D), mul(qz(g * A.a * D * 0.1), qy(-g * A.t * D))))); this.fk(B['elbow' + n], mul(qx(-A.e * D), mul(qz(-g * 0.24 * (1 - A.x)), Q.axis(this.fa[i], -g * A.r * D)))); this.fk(B['wrist' + n], qx(-A.w * D)); }
    for (let i = 0; i < 2; i++) this.arms(i, dt);
    // 脚：膝を前へ折る2骨の計算
    for (let i = 0; i < 2; i++) { const F = this.feet[i], G = this.leg[i], h = V.add(T[B.pelvis], Q.rot(R[B.pelvis], this.off[G.h])); let fa = F.a, fq = F.q, pt = null; if (sq && st > 0) { const o = sq.foot && sq.foot(i, this); if (o) { const e = sstep(0.35, 1, this.sitU); fa = V.lerp(fa, o.a, e); fa[1] += 0.05 * Math.sin(Math.PI * e); fq = nlerp(fq, o.q, e); pt = o.pole ? [o.pole, e] : null; } } let d = V.sub(fa, h), l = V.len(d); const lm = clamp(l, 0.28, (G.l1 + G.l2) * 0.9985), u = V.mul(d, 1 / l); const fy = yaw + wrap(F.yaw - yaw) * 0.5 + F.s * 0.10, fw0 = [Math.sin(fy), 0.25, Math.cos(fy)], fw = pt ? V.lerp(fw0, pt[0], pt[1]) : fw0, pl = V.norm(V.mad(fw, u, -V.dot(fw, u))), a = (G.l1 * G.l1 + lm * lm - G.l2 * G.l2) / (2 * lm), b = Math.sqrt(Math.max(0, G.l1 * G.l1 - a * a)), kn = V.add(h, V.add(V.mul(u, a), V.mul(pl, b))), an = V.mad(h, u, lm); T[G.h] = h; R[G.h] = mul(aim(V.sub(kn, h), pl), G.q1); T[G.k] = kn; R[G.k] = mul(aim(V.sub(an, kn), pl), G.q2); T[G.a] = an; R[G.a] = fq; }
    this.pack();
  }
  // 手を世界の点へ届かせる。もとの腕の形から曲げるだけなので、行き帰りが滑らかにつながる
  arms(i, dt) {
    const n = i ? '.R' : '.L', g = i ? -1 : 1, B = this.B, R = this.R, T = this.T, r = this.reachT[i], k = 1 - Math.exp(-dt * (r && r.rate ? r.rate : this.reachK)); this.grip[i] += (Math.max(this.gripT[i], this.reachT[i] ? 0 : i ? 0.16 : 0.34) - this.grip[i]) * (1 - Math.exp(-dt * 7)); this.rk[i] += ((r ? 1 : 0) - this.rk[i]) * k; if (!r && this.rk[i] < 0.004) { this.rk[i] = 0; this.rp[i] = null; this.rq[i] = null; return; }
    // 目標は体の向きに付いた座標で追う。体が動いても手が置いていかれない
    const o = this.p, c = Math.cos(this.yaw), s = Math.sin(this.yaw), toL = (p) => { const x = p[0] - o[0], z = p[2] - o[2]; return [c * x - s * z, p[1] - o[1], s * x + c * z]; }, toW = (p) => [o[0] + c * p[0] + s * p[2], o[1] + p[1], o[2] - s * p[0] + c * p[2]], iy = qy(-this.yaw);
    if (r) { const p = toL(r.p); const kp = r.hard ? 1 - (1 - k) * (this.rk[i] > 0.97 ? 0 : 1) : k * 1.25 > 1 ? 1 : k * 1.25; this.rp[i] = this.rp[i] ? V.lerp(this.rp[i], p, kp) : p; if (r.q) { const q = mul(iy, r.q); this.rq[i] = this.rq[i] ? nlerp(this.rq[i], q, kp) : q; } else this.rq[i] = null; }
    const S = B['shoulder' + n], E = B['elbow' + n], H = B['wrist' + n], kk = this.rk[i], e = kk * kk * (3 - 2 * kk), a0 = T[S], e0 = T[E], w0 = T[H], tg = V.lerp(w0, toW(this.rp[i]), e), [l1, l2] = this.la[i];
    // 遠い物へは肩ごと少し前へ
    let d = V.sub(tg, a0), l = V.len(d); const lm = clamp(l, 0.17, (l1 + l2) * 0.992), u = V.mul(d, 1 / (l || 1)); const f0 = V.sub(e0, a0), hint = V.add([0, -1, 0], V.add(V.mul([c, 0, -s], g * (r && r.out != null ? r.out : 0.55)), [-s * 0.35, 0, -c * 0.35])); let pl = V.lerp(V.norm(V.mad(f0, u, -V.dot(f0, u))), V.norm(V.mad(hint, u, -V.dot(hint, u))), e); pl = V.norm(V.mad(pl, u, -V.dot(pl, u)));
    const a = (l1 * l1 + lm * lm - l2 * l2) / (2 * lm), b = Math.sqrt(Math.max(0, l1 * l1 - a * a)), kn = V.add(a0, V.add(V.mul(u, a), V.mul(pl, b))), an = V.mad(a0, u, lm), q1 = Q.fromTo(V.norm(f0), V.norm(V.sub(kn, a0)));
    R[S] = mul(q1, R[S]); const rE = mul(q1, R[E]), fd = Q.rot(q1, V.norm(V.sub(w0, e0))), q2 = Q.fromTo(fd, V.norm(V.sub(an, kn))); T[E] = kn; R[E] = mul(q2, rE); T[H] = an; let hq = mul(q2, mul(q1, R[H])); if (this.rq[i]) hq = nlerp(hq, mul(qy(this.yaw), this.rq[i]), e);
    // 手首のひねりは前腕と分け合う
    { const ax = V.mul(this.fa[i], -1), rl = mul(inv(R[E]), hq), tw = 2 * Math.atan2(rl[0] * ax[0] + rl[1] * ax[1] + rl[2] * ax[2], rl[3]); R[E] = mul(R[E], Q.axis(ax, wrap(tw) * 0.55)); } R[H] = hq;
  }
  fk(b, q) { const p = this.par[b]; this.R[b] = mul(this.R[p], q); this.T[b] = V.add(this.T[p], Q.rot(this.R[p], this.off[b])); }
  fkw(b, q) { const p = this.par[b]; this.R[b] = q; this.T[b] = V.add(this.T[p], Q.rot(this.R[p], this.off[b])); }
  put(i, q, t) { const o = i * 8, D_ = this.dq; D_[o] = q[0]; D_[o + 1] = q[1]; D_[o + 2] = q[2]; D_[o + 3] = q[3]; const e = mul([t[0], t[1], t[2], 0], q); D_[o + 4] = e[0] / 2; D_[o + 5] = e[1] / 2; D_[o + 6] = e[2] / 2; D_[o + 7] = e[3] / 2; }
  pack() { for (let i = 0; i < this.R.length; i++) this.put(i, this.R[i], V.sub(this.T[i], Q.rot(this.R[i], this.rest[i]))); }
  // 基本姿勢の点を、骨 b について動かした世界の位置
  pt(b, p) { return V.add(this.T[b], Q.rot(this.R[b], V.sub(p, this.rest[b]))); }
}
