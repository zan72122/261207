// 姫の動作生成。入力は「どこを・どの向きで・どの速さで進むか」、出力は Pose だけ。
// 髪・ドレス・靴の情報は引数にも内部状態にも存在しない。
import { q as Q, v as V, clamp, lerp, smooth, ease, frac, damp, angleDiff, rng, TAU } from '../core/m.js';
import { J, OFFSET, DIM, S, JOINTS } from './rig.js';
import { Pose } from './pose.js';

const { sin, cos, PI, abs, max, min, sqrt, acos, atan2, hypot } = Math;
const SIDES = [['thighL', 'shinL', 'footL', 1], ['thighR', 'shinR', 'footR', -1]];

export class Motion {
  constructor(seed = 7) {
    this.pose = new Pose(); this.prev = new Pose(); this.mode = 'idle'; this.t = 0; this.clock = 0;
    this.rand = rng(seed); this.blinkAt = 1.5; this.phase = 0; this.yaw = 0; this.speed = 0; this.hipsY = null; this.lean = [0, 0];
    this.feet = SIDES.map(() => ({ p: [0, 0, 0], yaw: 0, pitch: 0, from: null, to: null, fromYaw: 0, toYaw: 0, swing: false, contact: 1 }));
    this.off = null; this.offT = 1; this.offD = .3; this.twirl = 1; this.vel = [0, 0, 0]; this.head = [0, 0]; this.joy = 0; this.mouth = 0;
  }
  // 動作の切り替え。直前の姿勢との差を減衰させてつなぐ（慣性化）。
  set(mode, fade = .28) {
    if (mode === this.mode) return;
    this.mode = mode; this.t = 0; this.want = { fade }; this.hipsY = null;
    if (mode !== 'walk') for (const f of this.feet) f.swing = false;
  }
  spin() { if (this.twirl >= 1) this.twirl = 0; }

  update(dt, d) {
    this.t += dt; this.clock += dt;
    const P = this.pose, last = this.prev.copy(P); last.fk();
    P.s.fill(0); P.support.r = 0;
    for (const a of P.q) { a[0] = a[1] = a[2] = 0; a[3] = 1; }
    this[this.mode](dt, d, P);
    if (this.twirl < 1) this.addTwirl(dt, P);
    if (this.want) { this.off = this.diff(last, P); this.offT = 0; this.offD = this.want.fade; this.want = null; }
    if (this.offT < 1) { this.offT = min(1, this.offT + dt / this.offD); const w = 1 - ease(this.offT); this.applyOff(P, w); }
    this.face(dt, d, P);
    P.fk();
    return P;
  }
  diff(a, b) { return { root: V.sub(a.root, b.root), q: b.q.map((x, i) => { let r = Q.mul(a.q[i], Q.conj(x)); return r[3] < 0 ? r.map(n => -n) : r; }) }; }
  applyOff(P, w) { P.root = V.mad(P.root, this.off.root, w); const id = [0, 0, 0, 1]; for (let i = 0; i < JOINTS.length; i++) P.q[i] = Q.norm(Q.mul(Q.slerp(id, this.off.q[i], w), P.q[i])); }

  // ---- 歩行・登り。足の置き場を先に決め、脚は逆運動学で合わせる ----
  walk(dt, d, P) {
    const sp = this.speed = lerp(this.speed, d.speed, damp(9, dt)), climb = d.climb || 0, run = smooth(2.2, 4.6, sp) * (1 - climb);
    const f = climb ? sp / (2 * d.stepLen) : 1.12 + .3 * sp;            // 1秒あたりの歩数の周期
    const duty = climb ? .56 : lerp(.6, .4, run), rate = f * dt, move = smooth(.02, .5, sp);
    this.phase = frac(this.phase + rate * move); const ph = this.phase;
    this.yaw += angleDiff(d.yaw, this.yaw) * damp(10, dt);
    const R = Q.y(this.yaw), fwd = [sin(this.yaw), 0, cos(this.yaw)], left = [cos(this.yaw), 0, -sin(this.yaw)];
    const lift = lerp(.075, .15, run), targets = [];
    SIDES.forEach(([, , , side], i) => {
      const F = this.feet[i], ps = frac(ph + (i ? .5 : 0)), track = lerp(.062, .045, run);
      const place = (dist) => { const a = d.at(dist), l = [cos(a.yaw), 0, -sin(a.yaw)], g = d.foothold(a.p[0] + l[0] * track * side, a.p[2] + l[2] * track * side); return [g, a.yaw]; };
      const reach = (dist) => { let q = place(dist); for (let k = 0; k < 4 && q[0][1] - d.p[1] > d.rise * (climb ? 2.3 : 1.3); k++) { dist -= d.run; q = place(dist); } return q; }; // 高すぎる段は選ばず、手前の段へ置く
      if (this.t <= dt * 1.01 || !F.to) { const [g, y] = place(0); F.p = g; F.yaw = y; F.to = g; F.toYaw = y; F.swing = false; }
      if (ps < duty) {
        if (F.swing) { F.p = F.to.slice(); F.yaw = F.toYaw; F.swing = false; }
        const u = ps / duty, heel = smooth(.55, 1, u); F.contact = 1;
        F.pitch = move * (lerp(-.24 * (1 - climb), 0, smooth(0, .16, u)) + heel * lerp(.62, .95, run)); // 正 = かかとが上がる
      } else {
        const u = (ps - duty) / (1 - duty);
        if (!F.swing) { F.swing = true; F.from = F.p.slice(); F.fromYaw = F.yaw; F.fromPitch = F.pitch; }
        const remain = (1 - u) * (1 - duty) / f, [g, y] = reach(sp * remain + sp * duty / f * .5);
        F.to = g; F.toYaw = y;
        const e = ease(u), arc = sin(PI * min(1, u * 1.04)), up = max(0, F.to[1] - F.from[1]);
        F.p = V.lerp(F.from, F.to, e); F.p[1] = lerp(F.from[1], F.to[1], smooth(0, lerp(.62, .7, climb), u)) + arc * lerp(lift, .045, climb) * move;
        F.yaw = F.fromYaw + angleDiff(F.toYaw, F.fromYaw) * e; F.contact = 0;
        F.pitch = lerp(F.fromPitch || 0, -.24 * (1 - climb), smooth(.05, .9, u)) * move;
      }
      targets.push(F);
    });
    // 腰：進行の基準点の上。上下の弾みは歩幅から決める。
    const bobA = lerp(.014, .042, run) * move, bob = run > .5 ? -cos(2 * TAU * (ph - duty * .5)) : cos(2 * TAU * (ph - duty * .5));
    const base = d.p[1] + DIM.stand - lerp(.018, .05, run) - climb * .035;
    this.hipsY = this.hipsY == null ? base : lerp(this.hipsY, base, damp(climb ? 14 : 22, dt));
    const sway = sin(TAU * (ph + .25 - duty * .5)) * lerp(.02, .008, run) * move;
    P.root = V.add([d.p[0], this.hipsY + bob * bobA, d.p[2]], V.add(V.mul(left, sway), V.mul(fwd, climb * .06 + run * .03)));
    const s1 = sin(TAU * ph), c1 = cos(TAU * (ph - .02)), turn = clamp(angleDiff(d.yaw, this.yaw), -.6, .6);
    P.q[J.hips] = Q.mul(R, Q.euler(lerp(.03, .13, run) + climb * .1, c1 * .15 * move, turn * .25 + s1 * .035 * move));
    P.q[J.spine] = Q.euler(lerp(.0, .05, run), -c1 * .14 * move, -s1 * .03 * move);
    P.q[J.chest] = Q.euler(-.03, -c1 * .15 * move, -s1 * .025 * move - turn * .15);
    // 腕：脚と逆に振る。ひじは走るほど曲がる。手首は少し外へ開いて、お姫さまらしく。
    const A = lerp(.42, .72, run) * move * (1 - climb * .35);
    [['armL', 'foreL', 'handL', 1], ['armR', 'foreR', 'handR', -1]].forEach(([a, b, h, side]) => {
      const sw = cos(TAU * (ph + (side > 0 ? 0 : .5)) - .25) * A;
      P.q[J[a]] = Q.mul(Q.z(side * lerp(.42, .5, run)), Q.x(sw + lerp(.04, .1, run)));
      P.q[J[b]] = Q.mul(Q.x(-(lerp(.32, 1.15, run) + max(0, -sw) * .5 + climb * .35)), Q.y(-side * .2));
      P.q[J[h]] = Q.mul(Q.z(side * (.62 - run * .3)), Q.x(-.1 + sw * .2));
    });
    P.q[J.neck] = Q.euler(-.02 - run * .05, c1 * .07 * move, 0);
    const look = d.look || [0, 0]; this.aim(dt, look[0] + turn * .8, look[1] - climb * .16);
    P.q[J.head] = Q.euler(-.02 + this.head[1] - run * .05 + bob * .015 * move, this.head[0] + c1 * .06 * move, s1 * .055 * move);
    this.legs(P, targets, d);
    P.s[S.stand] = 1; P.s[S.speed] = sp; this.wantFace = [.25 + run * .6, run > .4 ? .55 : .12];
    // 支えの面：平地は地面、階段は段鼻を結ぶ斜面
    P.support.p = [d.p[0], d.p[1] + climb * d.rise * .8, d.p[2]]; P.support.n = climb ? V.norm(V.add(V.mul(fwd, -d.rise), [0, d.run, 0])) : [0, 1, 0];
  }

  // 足首の目標から脚の3関節を解く。届かないときは腰を下げる。
  legs(P, F, d) {
    const reach = (DIM.thigh + DIM.shin) * .999, ank = F.map(f => {
      const R = Q.mul(Q.y(f.yaw), Q.x(f.pitch));
      // かかとを上げるときは足指の付け根、つま先を上げるときはかかとを軸に回す
      const piv = f.pitch > 0 ? [0, 0, DIM.ball] : [0, 0, -.03], base = Q.rot(Q.y(f.yaw), piv), a = Q.rot(R, [-piv[0], DIM.ankle, -piv[2]]);
      return { p: V.add(V.add(f.p, base), a), R };
    });
    let drop = 0;
    SIDES.forEach(([th], i) => {
      const hip = V.add(P.root, Q.rot(P.q[J.hips], OFFSET[J[th]])), a = ank[i].p, h = hypot(hip[0] - a[0], hip[2] - a[2]);
      const top = h < reach ? a[1] + sqrt(reach * reach - h * h) : a[1] + .05; if (F[i].contact) drop = max(drop, hip[1] - top);
    });
    P.root[1] -= min(drop, .16);
    SIDES.forEach(([th, sh, ft, side], i) => this.ik(P, th, sh, ft, ank[i].p, ank[i].R, side));
    P.s[S.contactL] = F[0].contact; P.s[S.contactR] = F[1].contact;
  }
  ik(P, th, sh, ft, goal, footR, side, bend) {
    const HQ = P.q[J.hips], hip = V.add(P.root, Q.rot(HQ, OFFSET[J[th]])), a = DIM.thigh, b = DIM.shin;
    let to = V.sub(goal, hip), D = clamp(V.len(to), .06, (a + b) * .9995); to = V.norm(to);
    const f = bend || Q.rot(HQ, [side * .12, 0, 1]), pole = V.norm(V.mad(f, to, -V.dot(f, to))), ca = clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1), sa = sqrt(1 - ca * ca);
    const kneeDir = V.norm(V.add(V.mul(to, ca), V.mul(pole, sa))), knee = V.mad(hip, kneeDir, a), shin = V.norm(V.sub(V.mad(hip, to, D), knee));
    const frame = (dir) => { const y = V.mul(dir, -1), z = V.norm(V.mad(pole, y, -V.dot(pole, y))), x = V.cross(y, z); return Q.basis(x, y, z); };
    // 膝がほぼ伸びても軸が定まるよう、前方向は pole から取る
    const wT = frame(kneeDir), wS = frame(shin);
    P.q[J[th]] = Q.mul(Q.conj(HQ), wT); P.q[J[sh]] = Q.mul(Q.conj(wT), wS); P.q[J[ft]] = Q.mul(Q.conj(wS), footR);
  }
  aim(dt, yaw, pitch) { const k = damp(5, dt); this.head[0] += (clamp(yaw, -1, 1) - this.head[0]) * k; this.head[1] += (clamp(pitch, -.5, .5) - this.head[1]) * k; }

  // ---- 立って待つ・喜ぶ ----
  stance(P, d, hop, sink, spread = .07) {
    this.yaw += angleDiff(d.yaw, this.yaw) * .12;
    const l = [cos(this.yaw), 0, -sin(this.yaw)], y = d.p[1];
    this.feet.forEach((F, i) => { const s = i ? -1 : 1; F.p = [d.p[0] + l[0] * spread * s, y + hop, d.p[2] + l[2] * spread * s]; F.yaw = this.yaw + s * .16; F.pitch = hop > .02 ? min(.8, hop * 5) : 0; F.contact = hop > .02 ? 0 : 1; F.to = F.p.slice(); F.toYaw = F.yaw; F.swing = false; });
    P.root = [d.p[0], y + DIM.stand - .012 - sink + hop, d.p[2]];
    P.support.p = d.p.slice(); P.s[S.stand] = 1;
  }
  idle(dt, d, P) {
    const c = this.clock, br = sin(c * 2.1), sw = sin(c * .8); this.speed = 0;
    this.stance(P, d, 0, .004 - br * .003); P.root[0] += cos(this.yaw) * sw * .016; P.root[2] -= sin(this.yaw) * sw * .016;
    P.q[J.hips] = Q.mul(Q.y(this.yaw), Q.euler(.0, sw * .05, sw * .035)); P.q[J.spine] = Q.euler(br * .012, 0, -sw * .03); P.q[J.chest] = Q.euler(-.03 + br * .018, 0, -sw * .025);
    this.arms(P, [.34, .1, .5, .55], [.34, .1, .5, .55], br * .03);
    const look = d.look || [0, 0]; this.aim(dt, look[0], look[1]);
    P.q[J.head] = Q.euler(this.head[1] - .02, this.head[0], .06 * sw); this.legs(P, this.feet); this.wantFace = [.3, .1];
  }
  // 腕の簡易指定：[開き, 前後, ひじ, 手首]
  arms(P, L, R, add = 0) {
    [[L, 'armL', 'foreL', 'handL', 1], [R, 'armR', 'foreR', 'handR', -1]].forEach(([a, u, f, h, s]) => {
      P.q[J[u]] = Q.mul(Q.z(s * (a[0] + add)), Q.x(-a[1])); P.q[J[f]] = Q.mul(Q.x(-a[2]), Q.y(-s * .25)); P.q[J[h]] = Q.z(s * a[3]);
    });
  }
  cheer(dt, d, P) {
    const c = this.t * 1.75, u = frac(c), hop = max(0, sin(PI * clamp((u - .28) / .6))) * .24, sink = (1 - smooth(0, .3, u)) * .06 + smooth(.86, 1, u) * .06 + (this.t < .25 ? .05 : 0), k = smooth(0, .3, this.t), wav = sin(this.t * 11);
    this.speed = 0; this.stance(P, d, hop, sink, .078);
    P.q[J.hips] = Q.mul(Q.y(this.yaw), Q.euler(sink * 1.6, 0, 0)); P.q[J.spine] = Q.euler(sink, 0, 0); P.q[J.chest] = Q.euler(-.1 * k, 0, wav * .03);
    const o = 1.78 * k + .3 + wav * .1; this.arms(P, [o, .25, .35 + hop, .25 + wav * .3], [o + wav * .1, .25, .35 + hop, .25 - wav * .3]);
    this.aim(dt, 0, -.14); P.q[J.head] = Q.euler(this.head[1], this.head[0], wav * .04); this.legs(P, this.feet); this.wantFace = [1, .9];
  }

  // ---- 座る・滑る ----
  // d: {p,t,n,b, phi, v, side, slope, r, cheer}。樋の底から角度 phi だけ横へ上がった所にお尻がある。
  seatFrame(P, d) {
    const { t, n, b } = d, r = d.r, ph = d.phi || 0, up = V.norm(V.add(V.mul(n, cos(ph)), V.mul(b, -sin(ph)))), s = V.add(d.p, V.add(V.mul(n, r * (1 - cos(ph))), V.mul(b, r * sin(ph)))), left = V.norm(V.cross(up, t));
    P.root = V.mad(s, up, DIM.seat); Object.assign(P.support, { p: s, n: up, t: t.slice(), b: left, r }); return { up, left, R: Q.basis(left, up, t) };
  }
  slide(dt, d, P) {
    const { R } = this.seatFrame(P, d), c = this.clock, sp = this.speed = d.v, fast = smooth(2.5, 7.5, sp), cheer = this.ch = lerp(this.ch || 0, d.cheer || 0, damp(9, dt));
    this.lean[0] = lerp(this.lean[0], clamp(d.side * .1, -.42, .42), damp(7, dt)); this.lean[1] = lerp(this.lean[1], d.slope, damp(6, dt));
    const L = this.lean[0], back = -.2 - fast * .12 + this.lean[1] * .55, buzz = sin(c * 31) * .006 * fast; P.root = V.mad(P.root, P.support.n, buzz + .008 * fast);
    P.q[J.hips] = Q.mul(R, Q.euler(back * .6, 0, L * .5)); P.q[J.spine] = Q.euler(back * .25 + .05, 0, L * .4); P.q[J.chest] = Q.euler(.06 + sin(c * 6) * .02 * fast, -L * .2, L * .3);
    this.seatLegs(P, d, i => sin(c * (5.5 + fast * 3) + i * 2.4) * (.022 + .03 * fast), .085 + cheer * .02, .41 - cheer * .03);
    const wv = sin(c * 9), bal = L * 1.1, lo = 1.05 + fast * .25;
    const a0 = lerp(lo, 2.05, cheer), f0 = lerp(.12, .12, cheer);
    this.arms(P, [a0 + bal + wv * .07, f0, lerp(.3, .2, cheer) + wv * .06, lerp(.75, .1, cheer) + wv * .1], [a0 - bal - wv * .07, f0, lerp(.3, .2, cheer) - wv * .06, lerp(.75, .1, cheer) - wv * .1]);
    this.aim(dt, (d.look || [0])[0], (d.look || [0, 0])[1]); P.q[J.neck] = Q.euler(-back * .2 - .1, 0, -L * .3); P.q[J.head] = Q.euler(-back * .1 - this.lean[1] * .35 - .06 + this.head[1], this.head[0], -L * .45 + sin(c * 3) * .03);
    P.s[S.speed] = sp; P.s[S.wind] = fast; this.wantFace = [.55 + fast * .45 + cheer * .3, .4 + fast * .5 + cheer * .3];
  }
  // 座った脚。かかとを面の少し上に置いて逆運動学で解く。lift(i) は足のぱたぱた。
  seatLegs(P, d, lift, open, far) {
    const { p, n: up, t, b, r } = P.support;
    SIDES.forEach(([th, sh, ft, s], i) => { const x = open * s, y = r ? r - sqrt(r * r - x * x) : 0, k = lift(i), g = V.add(p, V.add(V.mul(t, far + abs(k) * .2), V.add(V.mul(b, x), V.mul(up, y + .078 + max(0, k + .02))))), toe = V.norm(V.add(V.mul(up, 1), V.mul(t, .42 + k * 2))), sole = V.norm(V.sub(V.mul(t, -1), V.mul(toe, -V.dot(t, toe)))), R = Q.basis(V.cross(sole, toe), sole, toe); this.ik(P, th, sh, ft, g, Q.mul(R, Q.y(s * .2)), s, up); });
  }
  // 滑り台のてっぺんで待つ。足をぶらぶら、ときどき手をふる。
  sit(dt, d, P) {
    const { R } = this.seatFrame(P, { ...d, phi: 0 }), c = this.clock, br = sin(c * 2), wave = smooth(.55, .8, sin(c * .7 + 1.1)), w = sin(c * 10) * wave; this.speed = 0; this.lean = [0, d.slope]; this.ch = 0;
    P.q[J.hips] = Q.mul(R, Q.euler(-.05 + d.slope * .5, 0, sin(c * .9) * .03)); P.q[J.spine] = Q.euler(.04 + br * .01, 0, 0); P.q[J.chest] = Q.euler(.02 + br * .015, .12 * wave, 0);
    this.seatLegs(P, d, i => sin(c * 3.1 + i * PI) * .05 + .03, .08, .4);
    const L = [.62, .25, .35, .7].map((x, i) => lerp(x, [2.3 + w * .18, .2, .75 + w * .35, .1 + w * .3][i], wave));
    this.arms(P, L, [.62, .25, .35, .7], br * .02);
    const k = d.look || [.5, 0]; this.aim(dt, k[0], k[1]); P.q[J.neck] = Q.euler(-d.slope * .3 - .06, 0, 0); P.q[J.head] = Q.euler(this.head[1] - d.slope * .3 - .04, this.head[0], .08 * sin(c * .9)); this.wantFace = [.35 + wave * .5, .15 + wave * .5];
  }
  // 滑り台の先から跳んで着地する。u は 0..1。
  hop(dt, d, P) {
    const u = d.u, R = Q.y(this.yaw = d.yaw), tuck = sin(PI * smooth(0, .8, u)), st = smooth(.05, .75, u); this.speed = 0;
    P.root = [d.p[0], d.p[1] + lerp(DIM.seat, DIM.stand - .02, st), d.p[2]];
    P.q[J.hips] = Q.mul(R, Q.euler(lerp(-.25, .12, u), 0, 0)); P.q[J.chest] = Q.euler(-.12, 0, 0);
    SIDES.forEach(([th, sh, ft, s]) => { P.q[J[th]] = Q.mul(Q.z(s * .12), Q.x(lerp(-1.45, -.12, st) - tuck * .35)); P.q[J[sh]] = Q.x(lerp(.35, .16, st) + tuck * .9); P.q[J[ft]] = Q.x(.35 * tuck); });
    const o = 1.3 + tuck * .8; this.arms(P, [o, .1, .25, .3], [o, .1, .25, .3]); this.aim(dt, 0, 0); P.q[J.head] = Q.euler(-.08, 0, 0);
    P.s[S.stand] = st; P.s[S.wind] = .6 * (1 - u); P.support.p = [d.p[0], d.ground, d.p[2]]; this.wantFace = [1, 1];
    this.feet.forEach(F => { F.to = null; });
  }
  addTwirl(dt, P) {
    this.twirl = min(1, this.twirl + dt / .95); const u = this.twirl, a = TAU * ease(u), w = sin(PI * u), R = Q.y(a), c = P.root;
    const spin = P.s[S.stand] > .5; if (spin) P.q[J.hips] = Q.mul(R, P.q[J.hips]);
    [['armL', 1], ['armR', -1]].forEach(([n, s]) => { P.q[J[n]] = Q.slerp(P.q[J[n]], Q.z(s * 1.45), w * .9); });
    P.root = [c[0], c[1] + (spin ? w * .05 : 0), c[2]]; if (spin) P.s[S.contactL] = P.s[S.contactR] = 0; // 回っている間、足は地面をつかんでいない
  }
  face(dt, d, P) {
    const c = this.clock; let b = 0; if (c > this.blinkAt) { const u = (c - this.blinkAt) / .17; b = u < 1 ? sin(PI * u) : 0; if (u >= 1) this.blinkAt = c + (this.rand() < .2 ? .12 : 1.6 + this.rand() * 2.8); }
    const [j, m] = this.wantFace || [0, 0]; this.joy = lerp(this.joy, j, damp(8, dt)); this.mouth = lerp(this.mouth, m, damp(10, dt));
    P.s[S.blink] = b; P.s[S.joy] = this.joy; P.s[S.mouth] = this.mouth;
  }
}
