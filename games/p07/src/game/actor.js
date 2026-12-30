// 人の動き。歩き・抱える・まく・ブラシ・手をふる・すわる を、足と手の置き場所から組み立てる
import { M3, V3 as V } from '../engine/rig.js';
import { clamp, mix, ss, damp, angd } from '../engine/common.js';
const E = M3.euler, TAU = Math.PI * 2;
// 持ち方：胸から見た手の場所
const HOLD = { sheaf: { L: [.02, -.10, .19], R: [-.05, -.21, .17], o: [0, -.10, .17] }, sack: { L: [.11, -.24, .17], R: [-.11, -.24, .17], o: [0, -.25, .21] }, basket: { L: [.13, -.19, .20], R: [-.13, -.19, .20], o: [0, -.23, .24] }, wool: { L: [.13, -.19, .20], R: [-.13, -.19, .20], o: [0, -.23, .24] } };
export class Actor {
  constructor(folk, o = {}) {
    this.f = folk; this.rig = folk.rig; this.x = 0; this.y = 0; this.z = 0; this.yaw = 0; this.v = 0; this.ph = 0; this.t = Math.random() * 9; this.hold = null; this.holdW = 0; this.act = null; this.look = null; this.ly = 0; this.lp = 0; this.bl = 0; this.nb = 2; this.smile = .75; this.sm = .75; this.op = 0; this.opT = 0; this.sit = 0; this.sitT = 0; this.sitH = .42; this.lean = 0; this.turn = 0; this.o = o; this.leg = folk.rig.len.legL[0] + folk.rig.len.legL[1]; this.arm = folk.rig.len.armL[0] + folk.rig.len.armL[1]; this.sw = [0, 0, 0, 0, 0, 0]; this.px = 0; this.pz = 0; this.pyaw = 0; this.br = null; this.bow = 0; this.kneel = 0; this.hand = { L: [0, 0, 0], R: [0, 0, 0] }; this.curl = { L: .35, R: .35 }; this.hop = 0; this.nodT = 0;
  }
  blink() { this.bl = 1.6; }
  // 動作：name と長さ。at = 触る場所（世界の座標）。hit = 効き目が出る割合
  play(name, dur = 1.4, o = {}) { for (let n = 0; this.act && n < 3; n++) { const A = this.act; this.act = null; if (A.hold) break; if (!A.done) { A.done = true; A.onHit?.(); } A.onEnd?.(); } this.act = { name, t: 0, dur, hit: .5, done: false, ...o }; return this.act; }
  busy() { return !!this.act; }
  local(p) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw), x = p[0] - this.x, z = p[2] - this.z; return [c * x - s * z, p[1] - this.y, s * x + c * z]; }
  world(p) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw); return [this.x + c * p[0] + s * p[2], this.y + p[1], this.z - s * p[0] + c * p[2]]; }
  update(dt, wind = .2) {
    const r = this.rig, J = n => r.j(n); this.t += dt; const t = this.t, v = this.v, L = this.leg, run = ss(1.9, 3.0, v), mv = ss(.05, .5, v); const stride = (.62 + .30 * v) * (L / .55), fr = v / Math.max(stride, .1); this.ph = (this.ph + fr * dt) % 1; const ph = this.ph, st = mix(.60, .40, run), step = v * st / Math.max(fr, .01);
    // まばたき・表情
    this.nb -= dt; if (this.nb < 0) { this.bl = 1; this.nb = 1.6 + Math.random() * 3.6; } this.bl = Math.max(0, this.bl - dt * 7); const blink = Math.sin(clamp(this.bl) * Math.PI); this.sm = damp(this.sm, this.smile, 5, dt); this.op = damp(this.op, this.opT, 9, dt);
    // 動作の重み
    const A = this.act; let k = 0, w = 0, ev = null, fin = null; if (A) { A.t += dt; k = clamp(A.t / A.dur); w = ss(0, .18, k) * (1 - ss(.80, 1, k)); if (A.hold) w = ss(0, .18 * A.dur, A.t); if (!A.done && k >= A.hit) { A.done = true; ev = A.onHit; } if (k >= 1 && !A.hold) { this.act = null; fin = A.onEnd; } }
    this.holdW = damp(this.holdW, this.hold ? 1 : 0, 9, dt); this.sit = damp(this.sit, this.sitT, 5, dt); const sit = this.sit; this.f.u.uQ.value.z = sit; this.f.u.uQ.value.w = this.sitH + .028;
    // 首の向き
    let ty = 0, tp = 0; if (this.look) { const p = this.local(this.look), hd = J('head'); ty = Math.atan2(p[0], p[2]); const d = Math.hypot(p[0], p[2]); tp = -Math.atan2(p[1] - hd[1] - .12, d); if (Math.abs(ty) > 1.9) ty = 0; ty = clamp(ty, -1.05, 1.05); tp = clamp(tp, -.55, .6); } else { ty = Math.sin(t * .37) * .10 * (1 - mv); tp = .02 + Math.sin(t * .29 + 1) * .04; } this.ly = damp(this.ly, ty, 6, dt); this.lp = damp(this.lp, tp, 6, dt);
    let bend = 0, twist = 0, drop = 0, nod = 0, roll = 0; if (this.nodT > 0) { this.nodT -= dt; nod = .20 * Math.sin(this.nodT * 7) ** 2; } const hT = { L: null, R: null }, hP = { L: null, R: null }; const ch = J('chest');
    if (A) { const at = A.at ? this.local(A.at) : [0, .7, .5]; const reach = (s, dx = 0, dy = 0, dz = 0) => { const sh = J('arm' + s), p = [at[0] + dx, at[1] + dy, at[2] + dz], d = V.sub(p, sh), l = V.len(d), m = this.arm * .97; return l > m ? V.add(sh, V.mul(d, m / l)) : p; };
      if (A.name === 'reach' || A.name === 'pour') { const low = clamp((.62 - at[1]) / .6); bend = (.10 + .75 * low) * w; drop = .16 * low * w; hT.L = reach('L', .06); hT.R = reach('R', -.06); if (A.name === 'pour') { const a = Math.sin(k * Math.PI); hT.L = [.12, .86 + .10 * a, .30]; hT.R = [-.12, .86 + .10 * a, .30]; } }
      else if (A.name === 'gather') { const q = Math.sin(k * TAU * 1.5); bend = .52 * w; drop = .14 * w; twist = .22 * q * w; hT.L = [.20 - .12 * q, .42 + .05 * Math.abs(q), .34 + .06 * q]; hT.R = [-.20 - .12 * q, .42 + .05 * Math.abs(q), .34 - .06 * q]; }
      else if (A.name === 'scatter') { const q = (k * 3) % 1, a = ss(.05, .55, q) * (1 - ss(.75, 1, q)); twist = (-.35 + .75 * a) * w; hT.L = [.09, .60, .15]; hT.R = V.mix([-.02, .62, .19], [-.36, .78, .30], a); hT.R[1] += .10 * Math.sin(a * Math.PI); bend = .10 * w; }
      else if (A.name === 'brush') { const q = Math.sin(k * TAU * 2.5); bend = .30 * w; drop = .05 * w; hT.R = reach('R', .10 * q, .03 * Math.cos(k * TAU * 5), 0); hT.L = reach('L', .16, -.02, -.04); }
      else if (A.name === 'pull') { const q = ss(.1, .45, k) * (1 - ss(.5, .75, k)); drop = .10 * q * w; bend = .12 * q * w; const y = mix(1.12, .72, q) * L / .55; hT.L = [.03, y + .05, .24]; hT.R = [-.03, y - .04, .25]; }
      else if (A.name === 'wave') { hT.R = [-.24 - .07 * Math.sin(t * 11), 1.13 * this.f.meta.H / 1.24, .12]; hP.R = [-1, -.6, -.4]; roll = .06 * w; }
      else if (A.name === 'clap') { const q = Math.abs(Math.sin(t * 9)); const y = ch[1] + .05; hT.L = [.02 + .07 * q, y, .24]; hT.R = [-.02 - .07 * q, y, .24]; drop = .015 * q; }
      else if (A.name === 'jump') { const q = Math.sin(clamp((k - .15) / .7) * Math.PI * 2) ; this.hop = Math.max(0, q) * .13 + Math.max(0, -Math.sin(clamp((k - .15) / .7) * Math.PI * 2)) * .10; hT.L = [.26, 1.12 * this.f.meta.H / 1.24, .05]; hT.R = [-.26, 1.12 * this.f.meta.H / 1.24, .05]; }
      else if (A.name === 'twirl') { hT.L = [.40, .74, .10]; hT.R = [-.40, .74, .10]; hP.L = [.4, -1, -.4]; hP.R = [-.4, -1, -.4]; this.hop = Math.sin(clamp(k * 1.2) * Math.PI) * .03; }
      else if (A.name === 'knock') { const q = Math.max(0, Math.sin(k * TAU * 3)); hT.R = reach('R', 0, 0, -.08 * q); }
      else if (A.name === 'crouch') { bend = .45 * w; drop = .24 * w; hT.R = reach('R', -.02, .02 * Math.sin(t * 5), 0); hT.L = [.12, .36, .22]; }
      else if (A.name === 'shake') { const q = Math.sin(k * TAU * 5); hT.L = reach('L', .07, 0, .03 * q); hT.R = reach('R', -.07, 0, .03 * q); bend = .06 + .05 * q * w; }
      else if (A.name === 'offer') { hT.R = V.add(ch, [-.06, -.02, .34]); }
      else if (A.name === 'eat') { const q = Math.sin(k * TAU * 2.5) * .5 + .5; const hd = J('head'); hT.R = V.mix(V.add(ch, [-.05, -.05, .22]), V.add(hd, [-.02, .02, .19]), q); this.opT = q > .7 ? .5 : 0; if (k > .97) this.opT = 0; }
      else if (A.name === 'knead') { const q = Math.sin(t * 5); bend = .20 + .05 * q; hT.L = [.10, .82, .32 + .05 * q]; hT.R = [-.10, .82, .32 - .05 * q]; }
      if (A.name !== 'jump' && A.name !== 'twirl') this.hop = 0; } else this.hop = 0;
    // 腰
    const acc = clamp((v - (this.pv || 0)) / Math.max(dt, .004) * .02, -.12, .12); this.pv = v; this.lean = damp(this.lean, .02 * mv + .10 * run + acc, 6, dt); const bob = mv * (Math.abs(Math.sin(ph * TAU)) * mix(.022, .042, run) - .012 * run), swy = Math.sin(ph * TAU) * .012 * mv * (1 - .4 * run), br = Math.sin(t * 1.9) * .004 * (1 - mv);
    const yawR = damp(this.turn, clamp(angd(this.pyaw, this.yaw) / Math.max(dt, .004), -4, 4), 6, dt); this.turn = yawR; this.pyaw = this.yaw; const sitY = (this.sitH + .06 - J('root')[1]) * sit; const cr = this.holdW * .02;
    const root = [swy, bob + br - drop - run * .015 + sitY + this.hop, -.10 * bend - .02 * drop]; const hip = Math.sin(ph * TAU) * .13 * mv; const rot = { root: E(this.lean * .5 + bend * .35, hip, -swy * 2.2 - yawR * .012 * mv), spine: E(bend * .45 + this.lean * .3 - .03 * this.holdW + .03 * sit, -hip * .8 + twist * .4, 0), chest: E(bend * .35 + this.lean * .2 + br * 3 - .04 * this.holdW, -hip * .9 + twist * .6, roll) };
    const hl = this.lp - bend * .55 - this.lean * .7; rot.neck = E(hl * .35, this.ly * .35, 0); rot.head = E(hl * .65 + nod + .015 * Math.sin(ph * TAU * 2) * mv, this.ly * .65, -this.ly * .06 + .03 * Math.sin(t * .6) - roll);
    for (const s of 'LR') { const sg = s === 'L' ? 1 : -1; rot['clav' + s] = E(0, 0, sg * (.02 * Math.sin(t * 1.9))); const c = this.curl[s] = damp(this.curl[s], A && (A.name === 'wave' || A.name === 'clap' || A.name === 'jump' || A.name === 'twirl') ? .08 : (hT[s] && w > .3) || this.hold ? .75 : .32, 8, dt), d = V.norm(V.sub(J('fing' + s), J('hand' + s))), n = [-.55 * sg, -.75, -.25], ax = V.norm(V.cross(d, n)), q = (a) => axis(ax, a); rot['fing' + s] = q(c * .9); rot['fing' + s + '2'] = q(c * 1.1); }
    r.begin(root, rot);
    // 足
    for (const s of 'LR') { const sg = s === 'L' ? 1 : -1, p = (ph + (s === 'L' ? 0 : .5)) % 1, f0 = J('foot' + s), hx = f0[0] * mix(1, .62, mv); let z, y = 0, pt = 0; if (p < st) { const q = p / st; z = mix(.5, -.5, q) * step; pt = -.18 * (1 - ss(0, .18, q)) + .55 * ss(.62, 1, q); y = .055 * ss(.62, 1, q); } else { const q = (p - st) / (1 - st), e = q * q * (3 - 2 * q); z = mix(-.5, .5, e) * step; y = Math.sin(q * Math.PI) * mix(.075, .16, run) + .055 * (1 - ss(0, .3, q)); pt = mix(.75, -.18, ss(0, .8, q)); }
      z *= mv; y *= mv; pt *= mv; const idle = [hx, f0[1] + y + (this.hop > .02 ? this.hop * .75 : 0), f0[2] + z - .02 * mv + (1 - mv) * sg * .015]; const sp = [f0[0] * .9, Math.max(f0[1], .02), r.p('thigh' + s)[2] + this.leg * .52]; const T = V.mix(idle, sp, ss(.2, .9, sit)); r.limb('leg', s, T, [sg * (.10 + .25 * drop), 0, 1], E(pt, sg * .12, 0)); }
    r.redo(r.i.clavL);
    // 腕
    for (const s of 'LR') { const sg = s === 'L' ? 1 : -1, C = r.R[r.i.chest], sh = r.p('arm' + s), sw = Math.sin((ph + (s === 'L' ? .5 : 0)) * TAU), al = this.arm; const wd = this.o.wide || .10; let H = V.add(sh, M3.ap(C, [sg * (wd + .035 * run), -al * mix(.955, .74, run), .035 + sw * mix(.13, .20, run) * mv + .08 * run])); let P = [sg * .5, -.15, -1]; if (sit > .01) H = V.mix(H, V.add(r.p('shin' + s), [sg * -.02, .07, -.06]), ss(.3, 1, sit) * (1 - .0));
      if (this.holdW > .01) { const h = HOLD[this.hold || this.lastHold] || HOLD.sack, b = V.add(r.p('chest'), M3.ap(C, h[s])); H = V.mix(H, b, this.holdW); P = V.mix(P, [sg * 1.0, -.55, -.25], this.holdW); } if (this.hold) this.lastHold = this.hold;
      if (hT[s] && w > 0) { const q = hT[s].slice(); H = V.mix(H, q, w); P = V.mix(P, hP[s] || [sg * .8, -.6, -.5], w); } r.limb('arm', s, H, P); this.hand[s] = H; }
    r.redo(r.i.clavL); this.braids(dt); const u = this.f.u;
    // すその遅れ
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), W = this.sw, vx = (this.x - this.px) / Math.max(dt, .004), vz = (this.z - this.pz) / Math.max(dt, .004); this.px = this.x; this.pz = this.z; const lx = c * vx - s * vz, lz = s * vx + c * vz; const tgx = clamp(-lx * .045, -.13, .13) + Math.sin(ph * TAU) * .012 * mv, tgz = clamp(-lz * .038, -.13, .13) - .05 * bend, tr = clamp(-yawR * .07, -.4, .4), K = 90, D = 9; W[3] += ((tgx - W[0]) * K - W[3] * D) * dt; W[4] += ((tgz - W[1]) * K - W[4] * D) * dt; W[5] += ((tr - W[2]) * K - W[5] * D) * dt; for (let i = 0; i < 3; i++) W[i] = clamp(W[i] + W[i + 3] * dt, -.4, .4);
    u.uSway.value.set(W[0], W[1], W[2], .25 + wind); const bk = this.o.squint || 0; u.uMo.value.set(bk + (1 - bk) * clamp(blink), this.sm * 1.5 * (1 - this.op * .45), this.op); const ex = clamp((ty - this.ly) * .5, -.20, .20), eg = clamp(-(tp - this.lp) * .5, -.16, .16); u.uLook.value.set(ex + Math.sin(t * .8) * Math.sin(t * .31) * .03, eg + (this.o.ey || 0), 0, 0);
    this.f.commit(); const m = this.f.m; m.position.set(this.x, this.y, this.z); m.rotation.y = this.yaw; if (ev) ev(); if (fin) fin();
  }
  braids(dt) { const r = this.rig, C = r.R[r.i.chest], H = r.R[r.i.head]; if (!this.f.meta.braid) return; if (!this.br) this.br = {}; for (const s of 'LR') { const n = [1, 2, 3].map(k => 'br' + s + k), J = n.map(b => r.j(b)), B = this.br[s] ||= { p: J.slice(1).map(p => this.world(p)), v: [[0, 0, 0], [0, 0, 0]] }; const a = r.p(n[0]); const cz = r.p('chest'), jc = r.j('chest'); let prev = a, pr = r.R[r.i.head]; for (let i = 0; i < 2; i++) { const tg0 = V.add(cz, M3.ap(C, V.sub(J[i + 1], jc))), th = V.add(a, M3.ap(H, V.sub(J[i + 1], J[0]))), tg = this.world(V.mix(th, tg0, i ? .78 : .5)), q = B.p[i], v = B.v[i], k = i ? 95 : 150, d = i ? 8 : 12; for (let e = 0; e < 3; e++) { v[e] += ((tg[e] - q[e]) * k - v[e] * d) * dt; q[e] += v[e] * dt; } const of = V.sub(q, tg), l = V.len(of); if (l > .12) for (let e = 0; e < 3; e++) q[e] = tg[e] + of[e] * .12 / l; let lp = this.local(q); const seg = V.len(V.sub(J[i + 1], J[i])); const dir = V.norm(V.sub(lp, prev)); lp = V.add(prev, V.mul(dir, seg)); if (lp[2] < r.p('chest')[2] + .055 && i === 1 && Math.abs(lp[0]) < .11) lp[2] = r.p('chest')[2] + .055; const R0 = M3.from(V.sub(J[i + 1], J[i]), [0, .1, 1], dir, M3.ap(C, [0, .1, 1])); r.abs[n[i]] = R0; if (i === 1) r.abs[n[2]] = R0; prev = lp; } } r.redo(r.i.brL1); }
}
function axis(a, t) { const c = Math.cos(t), s = Math.sin(t), k = 1 - c, [x, y, z] = a; return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k]; }
export { HOLD };
