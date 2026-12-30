// 鹿とのふれあい：なでる・部位ごとの反応・乗ったままなでる
// 手のひらは、当たりの箱ではなく「いまの毛皮の面」（surf.js）へ置く。腕が足りない分は、足で寄る → 体をかたむける → 届く所へ手をずらす、の順でうめる
import { Game, CAP } from './game.js'; import { V, L } from './shapes.js'; import { groundH, ss, lerp, clamp } from './core/terrain.js'; import { COL } from './fx.js'; import { U } from './gfx.js'; import { Surf } from './surf.js'; import { PJ } from './core/princessrig.js'; import { BI } from './core/rig.js';
const R = Math.random, _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _s = V(), hyp = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), HEADS = /cheek|ear|nose|antler/;
const PALM = .016;   // 手の骨の線から手のひらまでの厚み（m）
Object.assign(Game.prototype, {
  // 立ち位置：鹿の向きに対して [前後, 横]。横は、のばした腕が毛皮に届く近さ
  petSpot(part) { const d = this.deer.pose.r, c = Math.cos(d.yaw), s = Math.sin(d.yaw), [f, l] = { cheek: [1.30, .40], ear: [1.28, .40], nose: [1.36, .30], antler: [1.28, .40], neck: [.40, .47], body: [-.08, .47], tail: [-.62, .40], leg: [.30, .47] }[part], p = this.pr.pose.r; let best = null, m = 1e9; for (const q of [-1, 1]) { const x = d.x + c * f - s * l * q, z = d.z + s * f + c * l * q, k = Math.hypot(x - p.x, z - p.z) + (this.nav.free(x, z, .15) ? 0 : 6); if (k < m) { m = k; best = [x, z, q]; } } return best; },
  petStart(part, auto = 0) {
    if (this.air) return; if (this.ride) return this.rideStroke(auto); if (this.ds.m === 'hand') { if (this.ds.st > 1) return; this.handEnd(); } this.cancelMount(); if (part === 'leg') part = 'neck'; if (part === 'antler') part = 'ear';   /* 角そのものではなく、角のあいだのおでこ */ if (this.ds.m === 'pet' && this.ds.part === part) { this.ds.auto = Math.max(this.ds.auto, auto); return; }
    const was = this.ds.m === 'pet'; this.dm.stop(); this.deer.pose.r.w *= .3; if (!was) this.deerFree(); this.pend1 = null; const [x, z, side] = this.petSpot(part), d = this.deer.pose.r, p = this.pr.pose.r; this.ds = { m: 'pet', part, side, auto, st: 0, k: .5, th: 0, fade: 0, md: .36, my: .62, mr: .22, fw: 0, sp: .5 }; const ex = Math.hypot(x - p.x, z - p.z) < .7 ? null : [[d.x + Math.cos(d.yaw) * .1, d.z + Math.sin(d.yaw) * .1, .24], [d.x - Math.cos(d.yaw) * .35, d.z - Math.sin(d.yaw) * .35, .22]];
    this.pm.go(this.nav.path(p.x, p.z, x, z, .17, ex), () => { this.ds.st = 1; }, { face: () => { const q = this.partCap(part); return Math.atan2((q.a.z + q.b.z) / 2 - p.z, (q.a.x + q.b.x) / 2 - p.x); }, sp: 1.5 });
  },
  petEnd() { this.cancelMount(); if (this.ds.m === 'hand') this.handEnd(); if (this.ds.m === 'pet') { this.deerFree(3); const c = this.pr.pose.c; c.handR = null; c.fwd = 0; this.deer.body.uStroke.value.y = -99; this.pm.stop(); } },
  // 部位 q（カプセル）の上で、毛皮の面に手を置く。返り値：腕の足りない長さ（m）
  palm(D, q, dt, th, dir) {
    const pc = this.pr.pose, S = (this.dsurf ||= new Surf(this.deer.body, this.deer.pose, ['body', 'head'])).ready(); if (!D.set || (D.setT = (D.setT || 0) - dt) < 0) { D.setT = 1.2; D.set = S.near(q.a, q.b, q.r + .20); }
    const sh = _b.set(PJ.aS[0] - PJ.chest[0], PJ.aS[1] - PJ.chest[1], PJ.aS[2]).applyMatrix4(pc.M[1]), ax = _d.subVectors(q.b, q.a), L2 = ax.lengthSq() || 1, k0 = clamp(_e.subVectors(sh, q.a).dot(ax) / L2, 0, 1), k = D.kk = (D.kk ?? D.k) + (clamp(D.k, k0 - D.sp, k0 + D.sp) - (D.kk ?? D.k)) * Math.min(1, dt * 9); ax.normalize(); const A = _a.lerpVectors(q.a, q.b, clamp(k, 0, 1)), n = dir ? _c.copy(dir) : _c.subVectors(sh, A); n.addScaledVector(ax, -n.dot(ax)).normalize(); n.y += clamp(th, -.4, .9) * (dir ? .4 : 1); n.addScaledVector(ax, -n.dot(ax)).normalize();
    let h = S.out(D.set, A, n); if (h < 0) h = q.r; D.h = D.h === undefined ? h : D.h + (h - D.h) * Math.min(1, dt * 14); const c = pc.c; // 手は平らで体は丸いので、実際にのった高さを測って、うき・めりこみをゆっくり直す
    const gap = pc.gapR || 0, at = S.dist(pc.P.handR, D.set), up = at.h; D.nn = (D.nn || n.clone()).lerp(S.nrm(at.i, _e), Math.min(1, dt * 8)).normalize(); D.off = clamp((D.off ?? PALM) + (up > -.16 && up < .20 && gap < .01 ? (PALM - up) * dt * (up < 0 ? 14 : 7) : 0), -.02, .10); c.handR = (c.handR || V()).copy(A).addScaledVector(n, D.h + D.off); c.handN = (c.handN || V()).copy(D.nn).multiplyScalar(.75).addScaledVector(n, .25).normalize().negate(); return gap;
  },
  // 毛の分かれ・鼻歌・ハート・なかよし。なでた量は、どこをなでても同じ所にたまる
  stroked(D, dt) { const mv = D.mv || 0, hp = this.pr.pose.P.handR, B = this.deer.body, u = B.uStroke.value, pv = D.hp ||= hp.clone(); B.uStrokeD.value.lerp(_d.subVectors(hp, pv).multiplyScalar(18), .2); if (B.uStrokeD.value.length() > 1) B.uStrokeD.value.normalize(); pv.copy(hp); u.set(hp.x, hp.y, hp.z, .17); if (mv > .16) { this.petAmt = (this.petAmt || 0) + dt * Math.max(.5, mv); this.au.hum(); if (R() < dt * 2.0) this.fx.burst('heart', hp, 1, { s: .032, sp: .2, up: .5, life: 1.3, col: COL.pink }); this.stats.pet = (this.stats.pet || 0) + dt; } if (this.petAmt > 1.5 && this.t - (this.petAt || -9) > 2.2) { this.petAmt = 0; this.petAt = this.t; this.give('friend', 1); this.hearts(hp, 3); if (this.S.friend >= CAP.friend) this.au.bell(9, .1); } },
  petUpdate(dt) {
    const D = this.ds, d = this.deer.pose, pc = this.pr.pose, p = pc.r, q = this.partCap(D.part === 'ear' ? 'cheek' : D.part), head = HEADS.test(D.part), near = D.st || hyp(p, d.r) < 1.6; if (head) { const l = hyp(p, d.r) || 1; const ux = (d.r.x - p.x) / l, uz = (d.r.z - p.z) / l, mr = D.part === 'nose' ? .03 : D.mr; /* ほお・おでこ：頭をプリンセスの右わきへ入れて、右手の前に置く */ d.c.mouth = near ? V(p.x + ux * D.md - uz * mr, groundH(p.x, p.z) + D.my, p.z + uz * D.md + ux * mr) : null; d.c.roll = D.st ? -D.side * .16 : 0; }
    else { // 首・せなか：体をよせる。首をなでる間は、あごがプリンセスの頭に乗らないよう、頭を前へ向けてすこし上げる
      const c = Math.cos(d.r.yaw), s = Math.sin(d.r.yaw), o = -D.side * (D.part === 'neck' ? .55 : .1); d.c.look = D.part === 'tail' || D.part === 'body' ? V(p.x + c * .9, groundH(p.x, p.z) + .95, p.z + s * .9) : V(d.r.x + c * 2.4 - s * o * 2, d.r.y0 || groundH(d.r.x, d.r.z) + 1.35, d.r.z + s * 2.4 + c * o * 2); d.c.headUp = D.part === 'neck' && D.st ? .22 : 0; d.c.lean = D.st ? D.side * .8 : 0; }
    if (head && near) { // 角の枝先がプリンセスの頭にかからないよう、頭をわきへ深く入れる
      const hc = _e.copy(pc.P.head).setY(pc.P.head.y + .10); let m = 9; for (let i = 0; i < 24; i++) { this.deer.socket(i, _s, _d); m = Math.min(m, _s.distanceTo(hc)); } if (m < .27) { D.md = Math.max(.02, D.md - dt * (.27 - m) * 8); D.mr = Math.min(.34, D.mr + dt * (.27 - m) * 8); } }
    if (!D.st) return; pc.c.look = this.cheat(head ? d.P.head : _e.lerpVectors(q.a, q.b, D.k).add(_s.set(0, .15, 0)).clone()); if (D.auto > 0) { D.auto -= dt; D.k = .5 + .32 * Math.sin(this.t * 5.5); D.mv = 1; } const mv = D.mv || 0; D.mv = Math.max(0, mv - dt * 2.4);
    // 頭は向かい合っているので、手の向きを決めておく：鼻すじとおでこは上から、ほおはプリンセスに近い側から
    let dir = null; if (head) { const up = _e.set(0, 1, 0).transformDirection(d.M[BI.head]), k = D.part === 'nose' ? [.35, .9] : D.part === 'ear' ? [-.35, .9] : [-.8, .6]; dir = _s.set(-Math.sin(p.yaw) * k[0], 0, Math.cos(p.yaw) * k[0]).addScaledVector(up, k[1]).clone(); }
    const gap = this.palm(D, q, dt, D.th, dir);
    // 腕が足りなければ：まず半歩寄る（体や脚にめりこまない所まで）→ 体を前へ → 手を肩に近い所へ
    const g = clamp(gap + .012, -.05, .2), T = pc.c.handR, l = Math.hypot(T.x - p.x, T.z - p.z) || 1; if (head) { D.md = clamp(D.md - g * dt * 3, D.part === 'nose' ? .24 : -.04, .40); D.my = clamp(D.my + clamp(pc.P.chest.y + .16 - T.y, -.2, .2) * dt * 3, .42, .70); const D1 = hyp(p, d.P.chest); if (g > 0 && D.md < .02 && D1 > .80) { const w = .4 * dt / D1; p.x += (d.P.chest.x - p.x) * w; p.z += (d.P.chest.z - p.z) * w; } } else { const u = _s.subVectors(q.b, q.a), t = clamp(((p.x - q.a.x) * u.x + (p.z - q.a.z) * u.z) / (u.x * u.x + u.z * u.z || 1), 0, 1), cx = q.a.x + u.x * t, cz = q.a.z + u.z * t, D0 = Math.hypot(p.x - cx, p.z - cz) || 1, lim = q.k === 'body' ? .385 : q.k === 'neck' ? .34 : .30, B = this.partCap('body'), v = _e.subVectors(B.b, B.a), tb = clamp(((p.x - B.a.x) * v.x + (p.z - B.a.z) * v.z) / (v.x * v.x + v.z * v.z), 0, 1), Db = Math.hypot(p.x - B.a.x - v.x * tb, p.z - B.a.z - v.z * tb); if (g > 0 && D0 > lim && Db > .37 || Db < .36) { const w = (g > 0 && Db > .37 ? 1 : -1) * Math.min(.35 * dt, .4 * dt); p.x += (cx - p.x) / D0 * w; p.z += (cz - p.z) / D0 * w; } }
    D.fw = clamp(D.fw + g * dt * 9, 0, head ? .24 : .34); pc.c.fwd = D.fw; D.sp = clamp(D.sp - (D.fw > .22 ? g : g - .02) * dt * 5, 0, .5);
    this.stroked(D, dt); d.c.lids = head ? .75 + .25 * mv : .35 + .3 * mv; d.c.wag = .3 + .6 * mv; d.c.ears = -.25; if (D.part === 'body') d.c.dipR = .05 * mv;
    if (D.auto <= 0 && !D.hold) { D.fade += dt; if (D.fade > 1.1) this.petEnd(); } else D.fade = 0;
  },
  // ---- 乗ったまま、首のつけねをなでる
  rideStroke(auto = 0) { if (!this.ride || this.air) return; const D = this.rp ||= { k: .3, th: .8, sp: .5, fw: 0, auto: 0, fade: 0, part: 'neck' }; D.auto = Math.max(D.auto, auto); D.fade = 0; this.mark('deer_neck'); },
  rideUpdate(dt) {
    const D = this.rp; if (!D) return; const d = this.deer.pose, pc = this.pr.pose, end = !this.ride || this.air; if (D.auto > 0) { D.auto -= dt; D.k = .28 + .2 * Math.sin(this.t * 5.5); D.mv = 1; } const mv = D.mv || 0; D.mv = Math.max(0, mv - dt * 2.4); if (D.hold || D.auto > 0) D.fade = 0; else D.fade += dt;
    if (end || D.fade > .9) { this.rp = null; pc.c.handR = null; pc.c.fwd = 0; d.c.ears = 0; d.c.lids = 0; this.deer.body.uStroke.value.y = -99; if (this.ds.m === 'free') d.c.wag = 0; return; }
    // 鞍の前（肩の上）から首のまん中まで。腕がとどくのは、いちばん近い肩の上のあたり
    const q = this.partCap('neck'), hd = q.b.clone(); q.a.set(d.P.chest.x - d.fwd.x * .02, d.P.chest.y + .02, d.P.chest.z - d.fwd.z * .02); q.b.copy(q.a).lerp(hd, .5); q.r = .19; D.k = clamp(D.k, .02, .9); const g = clamp(this.palm(D, q, dt, Math.max(.3, D.th)) + .012, -.05, .2); D.fw = clamp(D.fw + g * dt * 9, 0, .58); pc.c.fwd = D.fw; D.sp = clamp(D.sp - (D.fw > .36 ? g : g - .03) * dt * 5, 0, .5); pc.c.look = this.cheat(d.P.head); d.c.lids = .3 + .3 * mv; d.c.wag = .3 + .6 * mv; d.c.ears = -.25; this.stroked(D, dt);
  },
  // 部位ごとの、たたいた時の反応（乗っているときも同じ。手をのばす代わりに、首をなでる）
  deerTap(part) {
    const d = this.deer.pose, S = this.S; this.mark('deer_' + part); if (S.friend < 1) { this.shy(part); return; } const P = d.P, fx = this.fx; this.joy = Math.max(this.joy, .8);
    if (part === 'body' && !this.ride && this.canRide()) { this.mark('ride'); return this.mount(); }
    if (part === 'ear') { d.flick[0] = d.flick[1] = .28; this.later(.3, () => { d.flick[0] = d.flick[1] = .28; }); d.c.roll = .25; this.later(.22, () => { d.c.roll = -.25; }); this.later(.45, () => { d.c.roll = 0; }); this.au.up(8, 3, .07, .1); fx.burst('petal', _d.copy(P.head).add(V(0, .3, 0)), 6, { s: .04, sp: .7, up: 1, life: 2.4, cols: [COL.pink, COL.white], land: q => this.nudge(q.p) }); if (!this.ride) this.petStart('ear', 1.0); return; }
    if (part === 'nose') { this.au.puff(); d.c.jaw = .6; this.later(.18, () => { d.c.jaw = 0; }); this.later(.3, () => { const f = d.fwd; for (let i = 0; i < 12; i++) fx.add('petal', P.mouth, { v: [f.x * (1.2 + R()) + (R() - .5), .5 + R() * .8, f.z * (1.2 + R()) + (R() - .5)], s: .04 + .02 * R(), life: 2.2, col: [COL.pink, COL.white, COL.gold][i % 3] }); this.au.giggle(); }); if (S.berry > 0) this.basketWiggle = .6; if (!this.ride) this.petStart('nose', .9); return; }
    if (part === 'tail' || part === 'leg') { if (part === 'tail') { d.c.wag = 1; this.au.giggle(); this.later(1.6, () => { d.c.wag = 0; }); } this.stomp(4); return; }
    if (part === 'antler') { const n = Math.max(1, S.friend); for (let i = 0; i < n; i++) this.later(i * .09, () => { this.antB[i] = U.uTime.value; this.au.bell(i % 12, .13); const a = V(), b = V(); if (i < S.friend) { this.deer.socket(i, a, b); fx.add('petal', a, { v: [(R() - .5) * .5, .3, (R() - .5) * .5], s: .035, life: 3.2, col: COL.pink, land: i % 4 === 0 ? q => this.fl.add(q.p.x, q.p.z, { k: this.kind() }) : null }); } }); this.pr.pose.c.armsUp = 1; this.later(1.4, () => { this.pr.pose.c.armsUp = 0; }); return; }
    if (this.ride) { this.hearts(P.head, 2); return this.rideStroke(1.9); } this.petStart(part, 1.9);
  },
  // 乗ることを覚えたら（はじめての夕方から）、次の日の朝も昼も、いつでも乗れる
  canRide() { return this.S.stage >= 2 || this.S.day > 0; },
});
