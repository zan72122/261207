// かわいい大鹿の骨組みと、逆運動学（IK）の姿勢計算。前=+x 上=+y 右=+z、m。こじかは同じ骨組みを縮めて使う。
import * as THREE from 'three'; import { groundH, groundN, clamp, lerp, ss, vnoise } from './terrain.js'; import { Gait } from './gait.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const J = {
  pelvis: [-.42, .93, 0], spine: [-.10, .945, 0], chest: [.20, .94, 0], neck0: [.36, .985, 0], neck1: [.475, 1.17, 0], head: [.565, 1.385, 0], jaw: [.70, 1.375, 0], mouth: [.930, 1.338, 0],
  ear: [.615, 1.620, .118], eye: [.806, 1.492, .106], tail0: [-.665, 1.00, 0], tail1: [-.725, .955, 0], tail2: [-.775, .895, 0],
  fS: [.24, .80, .145], fE: [.155, .585, .140], fC: [.195, .335, .130], fF: [.185, .105, .125], fT: [.235, 0, .125],
  hS: [-.38, .86, .130], hE: [-.25, .62, .165], hC: [-.470, .37, .135], hF: [-.455, .105, .125], hT: [-.405, 0, .125],
};
export const BONES = ['pelvis', 'spine', 'chest', 'neck0', 'neck1', 'head', 'jaw', 'earL', 'earR', 'lidL', 'lidR', 'tail0', 'tail1', ...['L', 'R'].flatMap(s => ['fU', 'fR', 'fM', 'fP', 'fH', 'hU', 'hR', 'hM', 'hP', 'hH'].map(b => b + s))];
export const BI = Object.fromEntries(BONES.map((b, i) => [b, i]));
const _x = V(), _y = V(), _z = V(), Z1 = V(0, 0, 1);
export function boneMat(M, p0, p1, lat, k = 1) { _x.subVectors(p1, p0).normalize(); _z.copy(lat).addScaledVector(_x, -lat.dot(_x)).normalize(); _y.crossVectors(_z, _x); const e = M.elements; e[0] = _x.x * k; e[1] = _x.y * k; e[2] = _x.z * k; e[3] = 0; e[4] = _y.x * k; e[5] = _y.y * k; e[6] = _y.z * k; e[7] = 0; e[8] = _z.x * k; e[9] = _z.y * k; e[10] = _z.z * k; e[11] = 0; e[12] = p0.x; e[13] = p0.y; e[14] = p0.z; e[15] = 1; return M; }
const jp = (n, s = 1) => V(J[n][0], J[n][1], J[n][2] * s);
export function bindMatrices() {
  const M = BONES.map(() => new THREE.Matrix4()), set = (b, n, s = 1) => M[BI[b]].setPosition(jp(n, s));
  for (const b of ['pelvis', 'spine', 'chest', 'head', 'jaw']) set(b, b); boneMat(M[BI.neck0], jp('neck0'), jp('neck1'), Z1); boneMat(M[BI.neck1], jp('neck1'), jp('head'), Z1); boneMat(M[BI.tail0], jp('tail0'), jp('tail1'), Z1); boneMat(M[BI.tail1], jp('tail1'), jp('tail2'), Z1);
  for (const [q, s] of [['L', -1], ['R', 1]]) { set('ear' + q, 'ear', s); set('lid' + q, 'eye', s); for (const h of ['f', 'h']) { boneMat(M[BI[h + 'U' + q]], jp(h + 'S', s), jp(h + 'E', s), Z1); boneMat(M[BI[h + 'R' + q]], jp(h + 'E', s), jp(h + 'C', s), Z1); boneMat(M[BI[h + 'M' + q]], jp(h + 'C', s), jp(h + 'F', s), Z1); boneMat(M[BI[h + 'P' + q]], jp(h + 'F', s), jp(h + 'T', s).add(V(-.02, .045, 0)), Z1); set(h + 'H' + q, h + 'T', s); } }
  return M;
}
const BIND = bindMatrices(), HEAD_INV = BIND[BI.head].clone().invert(), REL = Object.fromEntries(['jaw', 'earL', 'earR', 'lidL', 'lidR'].map(b => [b, HEAD_INV.clone().multiply(BIND[BI[b]])]));
const len = (a, b) => jp(a).distanceTo(jp(b)); const LEN = { f: [len('fS', 'fE'), len('fE', 'fC'), len('fC', 'fF')], h: [len('hS', 'hE'), len('hE', 'hC'), len('hC', 'hF')] };
const NL = [len('neck0', 'neck1'), len('neck1', 'head')], MO = jp('mouth').sub(jp('head')), ML = MO.length(), MA = Math.atan2(MO.y, MO.x), A0 = Math.atan2(.185, .115), A1 = Math.atan2(.215, .09);
// 臨界減衰のばね
export class Spring { constructor(v = 0, w = 8) { this.v = v; this.d = 0; this.w = w; } to(t, dt, w = this.w) { const n = Math.max(1, Math.ceil(dt * w / .5)), h = dt / n; for (let i = 0; i < n; i++) { this.d += ((t - this.v) * w * w - 2 * w * this.d) * h; this.v += this.d * h; } return this.v; } set(v) { this.v = v; this.d = 0; } }
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export class DeerPose {
  // S:全体の縮尺 HS:頭の縮尺（こじかは頭が大きい）
  constructor({ S = 1, HS = 1, seed = 0 } = {}) {
    this.S = S; this.HS = HS; this.seed = seed; this.M = BONES.map(() => new THREE.Matrix4()); this.r = { x: 0, z: 0, yaw: 0, v: 0, w: 0 }; const mk = (side, hind, off, offT) => ({ side, hind, off, offT, home: [(hind ? J.hT[0] : J.fT[0] - .015) * S, side * J.fT[2] * S], gap: 0 });
    this.gait = new Gait([mk(-1, 1, 0, 0), mk(-1, 0, .25, .5), mk(1, 1, .5, .5), mk(1, 0, .75, 1)], { step: v => (.50 + .33 * v) * Math.sqrt(S) * (S < .8 ? .86 : 1), lift: v => (.075 + .030 * v) * (S < .8 ? .7 : 1), turnR: .42 * S, turnF: .85, maxLat: .21 * S, idleTol: .07 * S + .015, maxOff: .50 * S + .04 });
    this.sp = { hF: new Spring(0, 11), hR: new Spring(0, 11), a0: new Spring(A0, 7), a1: new Spring(A1, 7), b: new Spring(0, 8), y0: new Spring(0, 5), y1: new Spring(0, 7), roll: new Spring(0, 6), dipF: new Spring(0, 5), dipR: new Spring(0, 5), lean: new Spring(0, 5), bend: new Spring(0, 5), jaw: new Spring(0, 14), eL: new Spring(0, 12), eR: new Spring(0, 12), eU: new Spring(0, 9), lid: new Spring(0, 22), tail: new Spring(0, 9), tailUp: new Spring(0, 7), wm: new Spring(0, 5.5) };
    // 外から与える気持ちと目標
    this.c = { look: null, mouth: null, dipF: 0, dipR: 0, lean: 0, ears: 0, lids: 0, wag: 0, jaw: 0, roll: 0, headUp: 0, happy: 0, bounce: 0 }; this.t = seed * 7; this.nextBlink = 2; this.blink = 0; this.flick = [0, 0]; this.P = { chest: V(), pelvis: V(), F: V(), R: V(), mouth: V(), head: V(), back: V() }; this.leg = this.gait.legs.map(() => ({ S: V(), E: V(), C: V(), F: V(), T: V() })); this.fwd = V(1, 0, 0); this.gapMax = 0;
  }
  place(x, z, yaw) { Object.assign(this.r, { x, z, yaw, v: 0, w: 0 }); this.gait.place(this.r); const c = Math.cos(yaw), s = Math.sin(yaw), S = this.S; this.sp.hF.set(groundH(x + c * .2 * S, z + s * .2 * S)); this.sp.hR.set(groundH(x - c * .4 * S, z - s * .4 * S)); }
  update(dt) {
    const { S, sp, c, r, M, P } = this; dt = Math.min(dt, .05); this.t += dt; const t = this.t; r.x += Math.cos(r.yaw + r.w * dt * .5) * r.v * dt; r.z += Math.sin(r.yaw + r.w * dt * .5) * r.v * dt; r.yaw = wrap(r.yaw + r.w * dt); this.gait.update(dt, r);
    const g = this.gait, co = Math.cos(r.yaw), si = Math.sin(r.yaw), F = this.fwd.set(co, 0, si), R = _R.set(-si, 0, co), mv = g.mv, k = g.k || 0, ph = g.ph * Math.PI * 2, G = g.legs;
    // 体の高さ：前脚・後脚それぞれの足もとの地面をならして追う
    const avg = (a, b, x) => { const X = r.x + co * x * S, Z = r.z + si * x * S; return .5 * groundH(X, Z) + .25 * (groundH(a.x, a.z) + groundH(b.x, b.z)); }; const hF = sp.hF.to(avg(G[1], G[3], .2), dt), hR = sp.hR.to(avg(G[0], G[2], -.4), dt);
    const sprint = clamp(r.v / 2, 0, 1), bob = mv * S * (lerp(-.010, -.026, k) * Math.cos(2 * ph + lerp(.6, 1.2, k))), bobR = mv * S * lerp(-.010, -.024, k) * Math.cos(2 * ph + lerp(2.4, 1.2, k)), br = Math.sin(t * 1.7) * .004 * S, dF = sp.dipF.to(c.dipF, dt), dR = sp.dipR.to(c.dipR, dt), jump = c.bounce * S * .05 * Math.abs(Math.sin(t * 7));
    const lean = sp.lean.to(c.lean, dt), sway = mv * S * lerp(.014, .004, k) * Math.sin(ph + .4), bend = sp.bend.to(clamp(r.w * .22, -.30, .30), dt), base = -.040 * S;
    const yp = r.yaw - bend * .55, yc = r.yaw + bend * .75;
    P.chest.set(r.x + co * .20 * S, hF + (J.chest[1]) * S + base + bob + br - dF * S + jump, r.z + si * .20 * S).addScaledVector(R, sway + lean * .05 * S + bend * .02 * S);
    P.pelvis.set(r.x - co * .42 * S, hR + J.pelvis[1] * S + base + bobR - dR * S + jump * .5, r.z - si * .42 * S).addScaledVector(R, -sway * .6 + lean * .02 * S);
    // 足が届かない分だけ体を下げる（接地を守る）。前後別々に2回
    const roll = lean * .10 + mv * .018 * Math.sin(ph + .4);
    for (let it = 0; it < 2; it++) { this.frames(yp, yc, roll); let gf = 0, gr = 0; for (let i = 0; i < 4; i++) { const L = G[i]; if (L.sw) continue; const q = this.leg[i]; this.hipAndFet(L, q, F, R); const l = LEN[L.hind ? 'h' : 'f'], mx = (l[0] + l[1] + l[2]) * S * .992, dx = q.F.x - q.S.x, dz = q.F.z - q.S.z, h2 = mx * mx - dx * dx - dz * dz, need = q.S.y - q.F.y - Math.sqrt(Math.max(.01, h2)); if (need > 0) L.hind ? gr = Math.max(gr, need) : gf = Math.max(gf, need); } if (gf < 1e-4 && gr < 1e-4) break; P.chest.y -= gf; P.pelvis.y -= gr; } this.frames(yp, yc, roll);
    this.gapMax = 0; for (let i = 0; i < 4; i++) this.solveLeg(G[i], this.leg[i], F, R);
    this.headTail(dt, R, yc);
    P.back.set(-.06, .12, 0).applyMatrix4(M[BI.spine]);
  }
  frames(yp, yc, roll) {
    const { M, P, S } = this, d = _a.subVectors(P.chest, P.pelvis), pitch = Math.atan2(d.y - (J.chest[1] - J.pelvis[1]) * S, Math.hypot(d.x, d.z)), e = _e; const mk = (b, p, yaw, pi) => { e.set(-roll, -yaw, pi, 'YZX'); M[BI[b]].compose(p, _q.setFromEuler(e), _s.set(S, S, S)); };
    mk('pelvis', P.pelvis, yp, pitch); mk('chest', P.chest, yc, pitch * .8); const t = (J.spine[0] - J.pelvis[0]) / (J.chest[0] - J.pelvis[0]); _b.lerpVectors(P.pelvis, P.chest, t); _b.y += .012 * S; mk('spine', _b, yp + wrap(yc - yp) * t, pitch);
  }
  hipAndFet(L, q, F, R) {
    const { M, S } = this, h = L.hind; q.S.fromArray(J[h ? 'hS' : 'fS']); q.S.z *= L.side; const b = h ? 'pelvis' : 'chest'; q.S.x -= J[b][0]; q.S.y -= J[b][1]; q.S.applyMatrix4(M[BI[b]]);
    const cy = Math.cos(L.yaw), sy = Math.sin(L.yaw), n = L.n ||= [0, 1, 0]; groundN(L.x, L.z, n); if (L.sw) { const w = ss(0, .05, L.up); n[0] *= 1 - w; n[2] *= 1 - w; n[1] = 1; } q.f = (q.f || V()).set(cy, -(n[0] * cy + n[2] * sy) / n[1], sy).normalize(); q.n = (q.n || V()).set(n[0], n[1], n[2]).normalize(); q.f.addScaledVector(q.n, -q.f.dot(q.n)).normalize(); q.r = (q.r || V()).crossVectors(q.f, q.n);
    q.T.set(L.x, L.y, L.z); let pt = L.pitch; if (!L.sw) { const bh = (this.r.x - L.x) * Math.cos(this.r.yaw) + (this.r.z - L.z) * Math.sin(this.r.yaw) + L.home[0]; L.heel = pt = -.75 * ss(.10, .30, bh / S); } else if (L.heel) pt = Math.min(pt, L.heel * ss(.35, .0, L.s));   // 蹴り出し：遅い立脚でかかとが先に上がる
    if (pt) { const k = .045 * S; q.T.addScaledVector(q.f, k); q.f.applyAxisAngle(q.r, pt); q.n.applyAxisAngle(q.r, pt); q.T.addScaledVector(q.f, -k); }
    const o = J[h ? 'hF' : 'fF'], o1 = J[h ? 'hT' : 'fT'], ox = (o[0] - o1[0]) * S, oy = o[1] * S; q.F.copy(q.T).addScaledVector(q.f, ox).addScaledVector(q.n, oy);
    if (L.sw) { const l = LEN[h ? 'h' : 'f'], mx = (l[0] + l[1] + l[2]) * S * .985, dd = q.F.distanceTo(q.S); if (dd > mx) { _sh.subVectors(q.S, q.F).multiplyScalar(1 - mx / dd); q.F.add(_sh); q.T.add(_sh); } }   // 浮いている脚は届く範囲へ引き寄せる
  }
  solveLeg(L, q, F, R) {
    const { M, S } = this, h = L.hind, l = LEN[h ? 'h' : 'f'], a = l[0] * S, b = l[1] * S, c = l[2] * S; this.hipAndFet(L, q, F, R);
    const d = _a.subVectors(q.F, q.S), Z = _b.copy(R).addScaledVector(d, -R.dot(d) / d.lengthSq()).normalize(), X = _c.copy(F).addScaledVector(Z, -F.dot(Z)).normalize(), Y = _d.crossVectors(Z, X), fx = d.dot(X), fy = d.dot(Y), D = Math.hypot(fx, fy), rl = Math.atan2(-fx, -fy), ratio = D / (a + b + c), fold = L.fold || 0;
    let rho = h ? rl * .8 + fold * .30 - .07 - .9 * Math.max(0, .86 - ratio) : rl * .92 + fold * 1.05 + 1.5 * Math.max(0, .93 - ratio) * (1 - fold * .5) + .01;
    const mx = (a + b) * .998, mn = Math.abs(a - b) + .02 * S; let cx, cy, dd; const at = q0 => { cx = fx + Math.sin(q0) * c; cy = fy + Math.cos(q0) * c; dd = Math.hypot(cx, cy); }; at(rho); if (dd > mx) { let lo = rl, hi = rho; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; at(m); dd > mx ? hi = m : lo = m; } at(lo); rho = lo; } if (dd < mn) { let hi = rho; for (let i = 0; i < 12 && dd < mn; i++) { hi -= h ? -.12 : .12; at(hi); } }
    L.gap = Math.max(0, dd - mx); this.gapMax = Math.max(this.gapMax, L.gap); const dc = Math.min(dd, mx), base = Math.atan2(cy, cx), A = Math.acos(clamp((a * a + dc * dc - b * b) / (2 * a * dc), -1, 1)), an = base + (h ? A : -A), ex = Math.cos(an) * a, ey = Math.sin(an) * a;
    q.E.copy(q.S).addScaledVector(X, ex).addScaledVector(Y, ey); q.C.copy(q.S).addScaledVector(X, cx).addScaledVector(Y, cy); const s = L.side < 0 ? 'L' : 'R', p = h ? 'h' : 'f', G = n => M[BI[p + n + s]]; boneMat(G('U'), q.S, q.E, Z, S); boneMat(G('R'), q.E, q.C, Z, S); boneMat(G('M'), q.C, q.F, Z, S);
    _e1.copy(q.T).addScaledVector(q.f, -.02 * S).addScaledVector(q.n, .045 * S); boneMat(G('P'), q.F, _e1, q.r, S); const m = G('H').elements; for (let i = 0; i < 3; i++) { const w = 'xyz'[i]; m[i] = q.f[w] * S; m[4 + i] = q.n[w] * S; m[8 + i] = q.r[w] * S; m[12 + i] = q.T[w]; } m[3] = m[7] = m[11] = 0; m[15] = 1;
  }
  headTail(dt, R, yc) {
    const { M, S, HS, sp, c, P, t } = this, CM = M[BI.chest], n0 = _n0.set(J.neck0[0] - J.chest[0], J.neck0[1] - J.chest[1], 0).applyMatrix4(CM), mv = this.gait.mv, ph = this.gait.ph * Math.PI * 2; let y0 = 0, y1 = 0, b = c.headUp * .4 + Math.sin(t * .7) * .02, a0 = A0 + mv * .02 - this.gait.k * .10, a1 = A1 - .1 * this.gait.k; const nod = mv * .035 * Math.cos(2 * ph + 1.4), wm = sp.wm.to(c.mouth ? 1 : 0, dt);
    if (c.look) { const dx = c.look.x - n0.x, dz = c.look.z - n0.z, dy = c.look.y - (n0.y + .5 * S), h = Math.hypot(dx, dz), a = clamp(wrap(Math.atan2(dz, dx) - yc), -1.75, 1.75), e = clamp(Math.atan2(dy, h), -.75, .7), w = ss(3.14, 2.2, Math.abs(wrap(Math.atan2(dz, dx) - yc))); y0 = a * .42 * w; y1 = a * .52 * w; b += e * .8; a0 += e * .22; a1 += e * .25; }
    if (c.mouth) this.lm = (this.lm || V()).copy(c.mouth); if (wm > .002 && this.lm) { const dx = this.lm.x - n0.x, dz = this.lm.z - n0.z, dy = this.lm.y - n0.y, h = Math.hypot(dx, dz), az = clamp(wrap(Math.atan2(dz, dx) - yc), -1.5, 1.5), L1 = (NL[0] + NL[1]) * .985 * S, L2 = ML * S * HS, d = clamp(Math.hypot(h, dy), Math.abs(L1 - L2) + .06 * S, (L1 + L2) * .985), e = Math.atan2(dy, h), A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), al = e + A, jx = Math.cos(al) * L1, jy = Math.sin(al) * L1, be = Math.atan2(Math.sin(e) * d - jy, Math.cos(e) * d - jx) - MA; this.want = { y0: az * .75, y1: az * .25, a0: al + .16, a1: al - .16, b: be }; }
    const w = this.want, m = w ? wm : 0, f = (s, x, q, W) => { const v = sp[s].to(x, dt, W); return lerp(v, q, m); }; const Y0 = f('y0', y0, w?.y0 || 0), Y1 = f('y1', y1, w?.y1 || 0), a = f('a0', a0, w?.a0 || 0) + nod, a2 = f('a1', a1, w?.a1 || 0) + nod, B = f('b', b, w?.b || 0) - nod * .6, ro = sp.roll.to(c.roll, dt);
    const dir = (o, el, y) => o.set(Math.cos(el) * Math.cos(y), Math.sin(el), Math.cos(el) * Math.sin(y)); const ya = yc + Y0 * .6, yb = yc + Y0, yh = yc + Y0 + Y1, n1 = _n1.copy(n0).addScaledVector(dir(_a, a, ya), NL[0] * S), h0 = _n2.copy(n1).addScaledVector(dir(_a, a2, yb), NL[1] * S), lat = y => _b.set(-Math.sin(y), 0, Math.cos(y));
    boneMat(M[BI.neck0], n0, n1, lat(ya), S); boneMat(M[BI.neck1], n1, h0, lat(yb), S * lerp(1, HS, .5)); _e.set(ro, -yh, B, 'YZX'); const HM = M[BI.head].compose(h0, _q.setFromEuler(_e), _s.setScalar(S * HS)); P.head.copy(h0); P.mouth.copy(MO).applyMatrix4(HM);
    // まばたき・耳・あご・しっぽ
    this.nextBlink -= dt; if (this.nextBlink < 0) { this.blink = 1; this.nextBlink = 2 + 3.5 * Math.random(); } this.blink = Math.max(0, this.blink - dt * 6.5); const lid = Math.max(sp.lid.to(c.lids, dt), Math.sin(Math.PI * Math.min(1, this.blink)) * .98); this.lid = lid;
    for (const [i, q, s] of [[0, 'L', -1], [1, 'R', 1]]) { if (this.flick[i] > 0) this.flick[i] -= dt; else if (Math.random() < dt * .22) this.flick[i] = .28; const fl = this.flick[i] > 0 ? Math.sin(this.flick[i] / .28 * Math.PI * 3) * .35 : 0, e = sp['e' + q].to(c.ears, dt) + fl + mv * .05 * Math.sin(2 * ph + i); _e.set(s * (-.10 - e * .45 + (e > 0 ? -.15 * e : 0)), s * (e * .5), e < 0 ? e * -.35 : 0, 'XYZ'); M[BI['ear' + q]].copy(HM).multiply(REL['ear' + q]).multiply(_m.makeRotationFromEuler(_e)); _e.set(0, 0, 0); M[BI['lid' + q]].copy(HM).multiply(REL['lid' + q]).multiply(_m.makeRotationAxis(LIDAX[i], -1.62 * lid)); }
    const jw = sp.jaw.to(c.jaw, dt); M[BI.jaw].copy(HM).multiply(REL.jaw).multiply(_m.makeRotationZ(-jw * .30));
    const PM = M[BI.pelvis], tw = sp.tail.to(c.wag * Math.sin(t * 13) * .7 + mv * .10 * Math.sin(ph), dt, 26), tu = sp.tailUp.to(.25 + .75 * c.wag + (this.gait.k || 0) * .5, dt), p0 = _a.set(J.tail0[0] - J.pelvis[0], J.tail0[1] - J.pelvis[1], 0).applyMatrix4(PM), q = (o, el, L, w) => { const y = this.r.yaw + Math.PI + w; return o.addScaledVector(_e2.set(Math.cos(y) * Math.cos(el), Math.sin(el), Math.sin(y) * Math.cos(el)), L * S); }, p1 = q(_n1.copy(p0), -.64 + tu * 1.0, .075, tw * .6), p2 = q(_n2.copy(p1), -.87 + tu * 1.2, .08, tw); boneMat(M[BI.tail0], p0, p1, R, S); boneMat(M[BI.tail1], p1, p2, R, S);
  }
}
const _sh = V(), LIDAX = [V(.71, 0, .70).normalize(), V(-.71, 0, .70).normalize()], _R = V(), _a = V(), _b = V(), _c = V(), _d = V(), _e1 = V(), _e2 = V(), _n0 = V(), _n1 = V(), _n2 = V(), _s = V(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4();
