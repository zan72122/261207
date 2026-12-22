// 動物の楽団員。体は継ぎ目のない粘土造形、足は道の高さに固定、うでは楽器の音に合わせて動く
import * as THREE from 'three';
import { P, G, merge, sculpt, uber } from './geo.js';
import { ok, lerp, clamp, ss, TAU } from './util.js';
import { C } from './props.js';
const V3 = THREE.Vector3, BR = { r: .22, m: .75, l: .3 }, k = (L, Ch, H) => ok(L, Ch, H);
const INK = k(.25, .04, 310);
// 頭は首を原点、体は足もとを原点に作る
const KIND = {
  bear: { fur: k(.62, .10, 55), coat: C.red, pants: C.white, trim: C.brass, shoe: C.woodD, part: 'drum',
    head(f) { const m = k(.85, .06, 75); return { pr: [{ p: [0, .30, 0], r: [.345, .32, .31], c: f }, { p: [.25, .55, -.02], r: .115, c: f, k: .04 }, { p: [-.25, .55, -.02], r: .115, c: f, k: .04 }, { p: [0, .21, .25], r: [.155, .115, .12], c: m, k: .04 }], pa: [{ p: [.25, .55, .08], r: .07, c: m }, { p: [-.25, .55, .08], r: .07, c: m }], nose: [0, .27, .05, INK], eye: [.135, .335, .05], hatY: .60 }; }, tail: f => [{ p: [0, .46, -.26], r: .08, c: f }] },
  rabbit: { fur: k(.94, .02, 60), coat: C.pink, pants: C.white, trim: C.brass, shoe: C.rose, part: 'xylo',
    head(f) { return { pr: [{ p: [0, .28, 0], r: [.32, .30, .29], c: f }, { a: [.12, .5, -.02], b: [.17, .96, -.06], r: .07, r2: .085, c: f, k: .05 }, { a: [-.12, .5, -.02], b: [-.17, .96, -.06], r: .07, r2: .085, c: f, k: .05 }, { p: [.055, .19, .25], r: .075, c: f, k: .05 }, { p: [-.055, .19, .25], r: .075, c: f, k: .05 }], pa: [{ a: [.12, .55, .06], b: [.17, .93, .03], r: .04, c: C.pink }, { a: [-.12, .55, .06], b: [-.17, .93, .03], r: .04, c: C.pink }], nose: [0, .25, .032, C.rose], eye: [.135, .315, .052], hatY: .565, hatS: .78 }; }, tail: () => [{ p: [0, .46, -.28], r: .1, c: C.white }] },
  duck: { fur: k(.90, .15, 95), coat: C.blue, pants: C.white, trim: C.brass, shoe: C.orange, part: 'flute',
    head(f) { return { pr: [{ p: [0, .29, 0], r: [.31, .31, .30], c: f }, { p: [.21, .20, .09], r: .12, c: f, k: .08 }, { p: [-.21, .20, .09], r: .12, c: f, k: .08 }, { p: [0, .215, .33], r: [.135, .045, .13], c: C.orange, k: .025 }], pa: [], nose: null, eye: [.13, .34, .05], hatY: .58 }; }, tail: f => [{ p: [0, .48, -.28], r: [.1, .06, .13], rx: .6, c: f }] },
  cat: { fur: k(.80, .11, 70), coat: C.teal, pants: C.cream, trim: C.brass, shoe: C.woodD, part: 'accord',
    head(f) { const w = C.white, st = k(.62, .12, 55); return { pr: [{ p: [0, .29, 0], r: [.35, .295, .30], c: f }, { a: [.21, .48, 0], b: [.27, .70, -.02], r: .115, r2: .02, c: f, k: .04 }, { a: [-.21, .48, 0], b: [-.27, .70, -.02], r: .115, r2: .02, c: f, k: .04 }, { p: [.06, .205, .26], r: .075, c: w, k: .04 }, { p: [-.06, .205, .26], r: .075, c: w, k: .04 }], pa: [{ a: [.215, .50, .1], b: [.26, .63, .06], r: .045, c: C.pink }, { a: [-.215, .50, .1], b: [-.26, .63, .06], r: .045, c: C.pink }, { a: [0, .6, .1], b: [0, .45, .28], r: .025, c: st }, { a: [.08, .59, .1], b: [.08, .49, .25], r: .02, c: st }, { a: [-.08, .59, .1], b: [-.08, .49, .25], r: .02, c: st }], nose: [0, .255, .03, C.rose], eye: [.145, .325, .052], hatY: .575, wh: 1 }; }, tail: f => [{ a: [0, .44, -.22], b: [.08, .62, -.42], r: .055, c: f }, { a: [.08, .62, -.42], b: [.02, .86, -.40], r: .055, r2: .05, c: f }] },
  penguin: { fur: k(.40, .09, 265), coat: C.yellow, pants: k(.40, .09, 265), trim: C.rose, shoe: C.orange, part: 'tri',
    head(f) { const w = C.white; return { pr: [{ p: [0, .29, 0], r: [.32, .315, .30], c: f }, { p: [0, .235, .32], r: [.075, .045, .085], c: C.orange, k: .02 }], pa: [{ p: [.115, .29, .24], r: [.155, .17, .2], c: w }, { p: [-.115, .29, .24], r: [.155, .17, .2], c: w }, { p: [0, .16, .22], r: [.17, .12, .2], c: w }, { p: [0, .235, .36], r: [.09, .06, .12], c: C.orange }], nose: null, eye: [.13, .32, .05], hatY: .59 }; }, tail: f => [{ p: [0, .40, -.27], r: [.07, .04, .09], c: f }] },
  elephant: { fur: k(.76, .06, 255), coat: C.purple, pants: C.cream, trim: C.brass, shoe: k(.62, .07, 255), part: 'tuba',
    head(f) { return { pr: [{ p: [0, .30, 0], r: [.33, .32, .30], c: f }, { p: [.40, .32, -.06], r: [.235, .25, .055], rz: .15, c: f, k: .06 }, { p: [-.40, .32, -.06], r: [.235, .25, .055], rz: -.15, c: f, k: .06 }, { a: [0, .24, .26], b: [0, .08, .42], r: .095, r2: .08, c: f, k: .06 }, { a: [0, .08, .42], b: [0, -.10, .43], r: .08, r2: .065, c: f, k: .03 }, { a: [0, -.10, .43], b: [0, -.17, .52], r: .065, r2: .06, c: f, k: .03 }], pa: [{ p: [.42, .32, .02], r: [.16, .17, .08], c: C.pink }, { p: [-.42, .32, .02], r: [.16, .17, .08], c: C.pink }], nose: null, eye: [.145, .345, .048], hatY: .60 }; }, tail: f => [{ a: [0, .5, -.24], b: [0, .3, -.36], r: .03, c: f }] },
  frog: { fur: k(.76, .17, 138), coat: C.orange, pants: C.white, trim: C.brass, shoe: k(.62, .16, 142), part: 'wood',
    head(f) { return { pr: [{ p: [0, .26, 0], r: [.37, .27, .30], c: f }, { p: [.18, .49, .08], r: .125, c: f, k: .05 }, { p: [-.18, .49, .08], r: .125, c: f, k: .05 }], pa: [{ p: [0, .10, .16], r: [.30, .12, .24], c: k(.90, .10, 115) }], nose: null, eye: [.18, .515, .062], hatY: .50, hatZ: -.12, smile: .15 }; }, tail: () => [] },
  fox: { fur: k(.70, .17, 48), coat: C.green, pants: C.cream, trim: C.brass, shoe: C.woodD, part: 'horn',
    head(f) { const w = C.white; return { pr: [{ p: [0, .29, 0], r: [.33, .29, .29], c: f }, { a: [.20, .46, -.02], b: [.27, .76, -.04], r: .125, r2: .015, c: f, k: .04 }, { a: [-.20, .46, -.02], b: [-.27, .76, -.04], r: .125, r2: .015, c: f, k: .04 }, { a: [0, .22, .2], b: [0, .21, .38], r: .11, r2: .05, c: f, k: .06 }], pa: [{ p: [.18, .16, .2], r: [.17, .12, .2], c: w }, { p: [-.18, .16, .2], r: [.17, .12, .2], c: w }, { p: [0, .13, .3], r: [.12, .08, .2], c: w }, { a: [.21, .5, .09], b: [.255, .67, .04], r: .05, c: INK }, { a: [-.21, .5, .09], b: [-.255, .67, .04], r: .05, c: INK }], nose: [0, .235, .045, INK], eye: [.14, .335, .05], hatY: .565 }; }, tail: f => [{ a: [0, .42, -.22], b: [.05, .5, -.48], r: .07, r2: .14, c: f }, { a: [.05, .5, -.48], b: [.05, .78, -.58], r: .14, r2: .05, c: f }, { p: [.05, .80, -.58], r: .07, c: C.white }] },
};
const march = (f, x, y, z0 = 1.2) => { for (let z = z0; z > -.5; z -= .004) if (f(x, y, z) <= 0) return z; return .3; };
function sdf(prims) { // sculpt と同じ合成（目鼻を表面に置くため）
  const cl = clamp, df = (q, x, y, z) => { if (q.a) { const b = q.b.map((v, i) => v - q.a[i]), a = [x - q.a[0], y - q.a[1], z - q.a[2]], h = cl((a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (b[0] ** 2 + b[1] ** 2 + b[2] ** 2)); return Math.hypot(a[0] - b[0] * h, a[1] - b[1] * h, a[2] - b[2] * h) - (q.r + ((q.r2 ?? q.r) - q.r) * h); } const r = Array.isArray(q.r) ? q.r : [q.r, q.r, q.r], X = x - q.p[0], Y = y - q.p[1], Z = z - q.p[2], k0 = Math.hypot(X / r[0], Y / r[1], Z / r[2]), k1 = Math.hypot(X / r[0] ** 2, Y / r[1] ** 2, Z / r[2] ** 2); return k1 < 1e-6 ? -.1 : k0 * (k0 - 1) / k1; };
  return (x, y, z) => { let d = 9; for (const q of prims) { const e = df(q, x, y, z), kk = q.k ?? .06, h = cl(.5 + .5 * (e - d) / kk); d = e + (d - e) * h - kk * h * (1 - h); } return d; };
}
// 楽器。body は体に固定する部分、hands(t) は両手の行き先
const INST = {
  drum: { body: () => [P(G.cyl(.30, .30, .34, 32), C.rose, { rot: [0, 0, Math.PI / 2], at: [0, .55, .50], r: .45 }), [-1, 1].flatMap(s => [P(G.cyl(.275, .275, .02, 32), C.cream, { rot: [0, 0, Math.PI / 2], at: [s * .175, .55, .50] }), P(G.tor(.30, .025, TAU, 32, 8), C.brass, { ...BR, rot: [0, Math.PI / 2, 0], at: [s * .16, .55, .50] })]), P(G.ext(starS(.12, .055), .03, .01), C.yellow, { at: [0, .55, .80], r: .3 }), P(G.box(.30, .05, .16, .02), C.brass, { ...BR, at: [0, .55, .26] })],
    prop: () => [P(G.cyl(.016, .016, .34, 8), C.woodL, { rot: [Math.PI / 2, 0, 0], at: [0, -.40, .16] }), P(G.sph(.075, 14, 10), C.white, { at: [0, -.40, .35] })], hands: (l, r, q) => { l.set(.50 + .16 * q[0], .58 + .16 * q[0], .32); r.set(-.50 - .16 * q[1], .58 + .16 * q[1], .32); } },
  xylo: { body: () => { const l = [P(G.box(.82, .06, .30, .03), C.woodL, { at: [0, .52, .48] })]; [C.red, C.orange, C.yellow, C.green, C.teal, C.blue, C.purple].forEach((c, i) => l.push(P(G.box(.092, .035, .34 - i * .022, .015), c, { at: [(i - 3) * .108, .568, .48], r: .3 }))); l.push(P(G.box(.08, .05, .2, .02), C.white, { at: [.2, .52, .28] }), P(G.box(.08, .05, .2, .02), C.white, { at: [-.2, .52, .28] })); return l; },
    prop: () => [P(G.cyl(.013, .013, .28, 8), C.woodL, { rot: [Math.PI / 2 + .12, 0, 0], at: [0, -.40, .13] }), P(G.sph(.05, 12, 8), C.rose, { at: [0, -.425, .27] })], hands: (l, r, q, n) => { const x = ((n % 7) - 3) * .055; l.set(.19 + x, .70 + .17 * q[0], .28); r.set(-.19 + x, .70 + .17 * q[1], .28); } },
  flute: { inHead: 1, body: () => [P(G.cyl(.032, .032, .74, 14), C.brass, { ...BR, rot: [0, 0, Math.PI / 2 - .06], at: [-.20, .195, .455] }), [0, 1, 2, 3].map(i => P(G.sph(.026, 8, 6), C.white, { r: .3, at: [-.18 - i * .09, .226 - i * .005, .465] })), P(G.cyl(.04, .04, .06, 12), C.rose, { rot: [0, 0, Math.PI / 2], at: [.17, .217, .455] })], prop: () => [], hands: (l, r, q) => { l.set(-.12, .975 + .02 * q[0], .43); r.set(-.40, .955 + .02 * q[1], .40); } },
  accord: { body: () => [], prop: () => [], squeeze: 1, hands: (l, r, q, n, sq) => { l.set(.22 + sq * .16, .56, .38); r.set(-.22 - sq * .16, .56, .38); } },
  tri: { body: () => [], prop: h => h ? [P(G.cyl(.014, .014, .26, 8), C.brass, { ...BR, rot: [Math.PI / 2, 0, 0], at: [0, -.40, .13] })] : [], triangle: 1, hands: (l, r, q) => { l.set(.24, .86, .40); r.set(-.02 - .20 * q[1], .72 + .04 * q[1], .34); } },
  tuba: { body: () => [P(G.tor(.22, .065, TAU, 32, 12), C.brass, { ...BR, at: [.10, .52, .36], rot: [.1, .2, 0], s: [1, 1.15, 1] }), P(G.tube([[.32, .5, .34], [.42, .75, .26], [.40, 1.0, .12], [.39, 1.20, .10]], .075, 20, 12), C.brass, BR), P(G.lathe([[.075, 0], [.10, .10], [.16, .19], [.27, .27], [.275, .28], [.25, .262], [.14, .19], [.03, .05]], 32), C.brass, { ...BR, at: [.39, 1.18, .10], rot: [.35, 0, -.12] }), P(G.tube([[-.10, .52, .38], [-.05, .60, .50], [.0, .62, .53]], .03, 12, 8), C.brass, BR), [0, 1, 2].map(i => P(G.cyl(.028, .028, .13, 10), C.white, { at: [.03 + i * .07, .60, .43], r: .3 }))], prop: () => [], hands: (l, r, q) => { l.set(.33, .50, .40); r.set(.02, .665 - .03 * q[1], .46); } },
  wood: { body: () => [P(G.box(.24, .16, .18, .05), k(.70, .13, 50), { at: [.15, .55, .48], r: .45 }), P(G.box(.24, .13, .18, .05), k(.80, .12, 75), { at: [-.15, .535, .48], r: .45 }), P(G.box(.16, .025, .19, .01), C.woodD, { at: [.15, .55, .485] }), P(G.box(.16, .022, .19, .01), C.woodD, { at: [-.15, .535, .485] }), P(G.box(.5, .04, .1, .02), C.white, { at: [0, .45, .42] }), P(G.box(.08, .06, .22, .02), C.white, { at: [0, .46, .32] })],
    prop: () => [P(G.cyl(.015, .015, .26, 8), C.white, { rot: [Math.PI / 2 + .1, 0, 0], at: [0, -.40, .12] }), P(G.sph(.05, 12, 8), C.yellow, { at: [0, -.42, .26] })], hands: (l, r, q) => { l.set(.19, .72 + .17 * q[0], .27); r.set(-.19, .70 + .17 * q[1], .27); } },
  horn: { inHead: 1, body: () => [P(G.cyl(.025, .025, .44, 10), C.brass, { ...BR, rot: [Math.PI / 2, 0, 0], at: [0, .20, .60] }), P(G.lathe([[.025, 0], [.04, .08], [.08, .15], [.155, .20], [.158, .208], [.13, .19], [.03, .08]], 28), C.brass, { ...BR, rot: [Math.PI / 2, 0, 0], at: [0, .20, .78] }), P(G.tor(.07, .02, TAU, 20, 8), C.brass, { ...BR, rot: [0, Math.PI / 2, 0], at: [0, .14, .60], s: [1.7, 1, 1] }), [0, 1, 2].map(i => P(G.cyl(.016, .016, .09, 8), C.white, { at: [0, .245, .54 + i * .055], r: .3 }))], prop: () => [], hands: (l, r, q) => { l.set(.05, .90, .58); r.set(-.05, .97 - .02 * q[1], .55); } },
};
function starS(R, r) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 5 * Math.PI + Math.PI / 2, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; }
const SZ = 1.25, NECK = .80, UP = new V3(0, 1, 0), a_ = new V3(), b_ = new V3(), c_ = new V3(), m_ = new THREE.Matrix4(), q_ = new THREE.Quaternion();

export class Animal {
  constructor(kind, stage) {
    const K = KIND[kind], f = K.fur, H = K.head(f), I = this.I = INST[K.part], clay = this.mat = uber(); this.kind = kind; this.part = K.part;
    const mk = (g, par) => { const m = new THREE.Mesh(Array.isArray(g) ? merge(g) : g, clay); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
    this.g = new THREE.Group(); this.body = new THREE.Group(); this.head = new THREE.Group(); this.head.position.y = NECK; this.body.add(this.head); this.g.add(this.body); stage.world.add(this.g);
    // 胴：制服
    const T = sculpt([{ p: [0, .55, 0], r: [.265, .30, .235], c: K.coat, k: .08 }, { p: [0, .40, 0], r: [.255, .19, .235], c: K.pants, k: .06 }, { p: [.20, .72, 0], r: .09, c: K.coat, k: .1 }, { p: [-.20, .72, 0], r: .09, c: K.coat, k: .1 }, ...K.tail(f)], { cell: .04, paint: [{ fn: (x, y, z) => y > .41 && y < .465 && z > -.3 ? 1 : 0, c: K.trim }, { fn: (x, y, z) => z > .1 && Math.abs(Math.abs(x) - .0) < .055 && y > .46 && y < .76 ? 1 : 0, c: C.white }] });
    const extra = []; for (const y of [.52, .61, .70]) extra.push(P(G.sph(.026, 10, 8), C.brass, { ...BR, at: [0, y, .235 - (y - .55) ** 2 * 1.3] })); for (const s of [-1, 1]) extra.push(P(G.sph(.1, 16, 10), K.trim, { ...BR, s: [1.05, .42, 1.1], at: [s * .235, .785, 0] }));
    mk([T, extra, I.inHead ? null : I.body()], this.body);
    // 頭
    const hs = sculpt(H.pr, { cell: .036, paint: H.pa }), F = sdf(H.pr), face = [], eyes = [], S = H.hatS || 1, hz = H.hatZ || 0;
    const [ex, ey, er] = H.eye; this.eyeY = ey;
    for (const s of [-1, 1]) { const z = march(F, s * ex, ey); eyes.push(P(G.sph(er, 18, 14), INK, { r: .08, s: [.92, 1.18, .55], at: [s * ex, 0, z + .004] }), P(G.sph(er * .34, 10, 8), new THREE.Color(1.2, 1.2, 1.2), { r: .1, e: -.4, at: [s * ex - er * .28 + 0, er * .5, z + er * .5] }), P(G.sph(er * .17, 8, 6), new THREE.Color(1, 1, 1), { r: .1, e: -.3, at: [s * ex + er * .3, -er * .35, z + er * .5] })); const cx = s * (ex + .085), cy = ey - .115 - (H.smile ? .12 : 0), cz = march(F, cx, cy); face.push(P(G.sph(.052, 14, 8), ok(.78, .13, 15), { r: .8, s: [1.15, .8, .28], at: [cx, cy, cz + .002], rot: [0, s * .5, 0] })); }
    if (H.nose) { const [x, y, r, c] = H.nose, z = march(F, x, y); face.push(P(G.sph(r, 14, 10), c, { r: .2, s: [1.25, .85, .7], at: [x, y, z + r * .2] })); const my = y - .07, mz = march(F, 0, my); for (const s of [-1, 1]) face.push(P(G.tor(.034, .0085, Math.PI, 12, 6), INK, { r: .5, at: [s * .034, my + .004, mz + .002], rot: [0, 0, Math.PI] })); }
    if (H.smile) { const pts = []; for (let i = -6; i <= 6; i++) { const x = i / 6 * .19, y = .195 + (i / 6) ** 2 * .055; pts.push([x, y, march(F, x, y) + .003]); } face.push(P(G.tube(pts, .010, 20, 6), INK, { r: .5 })); }
    if (H.wh) for (const s of [-1, 1]) for (const q of [-.03, .03]) face.push(P(G.cyl(.005, .003, .2, 5), C.white, { at: [s * .30, .21 + q, .22], rot: [0, 0, s * (Math.PI / 2 + q * 5)] }));
    // 帽子（小さな羽かざりつき）
    const hat = [P(G.cyl(.165, .15, .16, 26), K.coat, { at: [0, .07, 0] }), P(G.cyl(.172, .172, .035, 26), K.trim, { ...BR, at: [0, .015, 0] }), P(G.cyl(.172, .168, .025, 26), K.trim, { ...BR, at: [0, .15, 0] }), P(G.sph(.16, 20, 8), INK, { s: [1, .12, .75], at: [0, .005, .13], rot: [.25, 0, 0], r: .25 }), P(G.ext(starS(.052, .024), .015, .006), C.yellow, { at: [0, .085, .163], r: .3 }), P(G.sph(.06, 12, 10), C.white, { s: [.8, 1.5, .8], at: [0, .24, .02] })].map(g => g.scale(S, S, S).rotateX(-.10).translate(0, H.hatY, hz - .02));
    mk([hs, face, hat, I.inHead ? I.body() : null], this.head); this.eyes = mk(eyes, this.head); this.eyes.position.y = ey; this.eyes.castShadow = false;
    // うで：肩が原点、-Y の先が手
    const flip = kind === 'penguin' || kind === 'duck';
    this.arms = [1, -1].map((s, i) => { const g = [P(G.cap(.068, .24, 12), K.coat, { at: [0, -.16, 0] }), P(G.cyl(.078, .078, .04, 14), K.trim, { ...BR, at: [0, -.30, 0] }), P(G.sph(.085, 14, 10), f, { at: [0, -.385, 0], s: flip ? [.7, 1.15, 1] : 1 }), I.prop(i)]; const m = mk(g, this.body); m.position.set(s * .245, .73, .02); return m; });
    if (I.squeeze) { this.box = [1, -1].map(s => mk([P(G.box(.12, .36, .24, .04), s > 0 ? C.rose : C.red, { r: .35 }), s < 0 ? [0, 1, 2, 3].map(i => P(G.box(.03, .055, .09, .01), C.white, { at: [-.065, .10 - i * .068, .06], r: .3 })) : [0, 1, 2, 3, 4, 5].map(i => P(G.sph(.018, 8, 6), C.white, { at: [.062, .1 - (i % 3) * .08, .04 - (i > 2 ? .07 : 0)] }))], this.body)); const fold = []; for (let i = 0; i < 9; i++) fold.push(P(G.box(.10, .32, .20, .03, 1), i % 2 ? C.cream : C.yellow, { at: [(i - 4) / 9, 0, 0], s: [1, i % 2 ? .92 : 1, i % 2 ? .9 : 1] })); this.bel = mk(fold, this.body); }
    if (I.triangle) this.tri = mk([P(G.tube([[-.05, -.24, 0], [.16, -.24, 0], [.08, -.08, 0], [0, .05, 0], [-.08, -.08, 0], [-.16, -.24, 0], [-.09, -.24, 0]], .020, 60, 8), k(.90, .03, 230), { r: .15, m: .8 }), P(G.cyl(.006, .006, .08, 6), C.rose, { at: [0, .08, 0] })], this.body);
    // 足：靴底は平らで原点＝地面
    this.feet = [0, 1].map(() => mk([P(G.box(.185, .125, .29, .055, 3), K.shoe, { r: .4, at: [0, .0625, .035] })], stage.world));
    this.legs = [0, 1].map(() => mk([P(G.cyl(.083, .078, 1, 14), K.pants, { at: [0, .5, 0] })], stage.world));
    this.str = [0, 0]; this.next = []; this.side = 0; this.sq = .5; this.n = 0; this.jump = 0; this.jv = 0; this.spin = 0; this.blink = 2; this.seed = kind.length * 1.7; this.blow = 0; this.surfO = [{}, {}]; this.vis = 1;
  }
  note(beat, m) { this.next.push([beat, m]); if (this.next.length > 24) this.next.shift(); }
  hop(v = 3.2) { if (this.jump <= .001) this.jv = v; }
  // w は行進の論理、parade は足場の問い合わせ先
  update(w, parade, beat, dt, o) {
    const step = w.mode === 'pop';
    // 音に合わせたふり：鳴る少し前に上げ、鳴る瞬間に下ろす
    while (this.next.length && this.next[0][0] <= beat) { const [b, m] = this.next.shift(); if (!this.next.length || this.next[0][0] !== b) this.side ^= 1; this.n = m; this.blow = 1; this.hit = 1; }
    const nx = this.next[0], lead = nx ? nx[0] - beat : 9, pre = lead < .42 ? Math.sin(Math.PI * clamp(1 - lead / .42)) ** .8 : 0;
    this.str[0] = damp0(this.str[0], .12, dt); this.str[1] = damp0(this.str[1], .12, dt); const both = this.part === 'drum' && nx && nx[1] < 50;
    if (pre > 0) { if (both || this.side === 0) this.str[0] = Math.max(this.str[0] * (lead < .1 ? .5 : 1), pre); if (both || this.side === 1) this.str[1] = Math.max(this.str[1] * (lead < .1 ? .5 : 1), pre); if (lead < .06) this.str[this.side] = lead / .06 * .3; }
    this.blow = Math.max(0, this.blow - dt * 3.2);
    // 位置
    parade.surf(w, w.d, w.lat, o); let yaw = Math.atan2(o.tx, o.tz); if (w.mode !== 'march' && w.home) yaw = Math.atan2(o.tx, o.tz) + Math.sign(w.lat) * .9; if (w.yaw === null) w.yaw = yaw; let d = Math.atan2(Math.sin(yaw - w.yaw), Math.cos(yaw - w.yaw)); w.yaw += w.mode === 'march' ? d * (1 - Math.exp(-dt * 14)) : d * (1 - Math.exp(-dt * 7));
    let x = o.x, y = o.y, z = o.z, sc = SZ; const bt = beat % 1;
    if (this.jv || this.jump > 0) { this.jump += this.jv * dt; this.jv -= 13 * dt; if (this.jump <= 0) { this.jump = 0; this.jv = 0; } }
    if (step) { const h = w.home, p = clamp(w.pop), e = ss(0, 1, p), dx = h.x + Math.sin(h.yaw) * .75, dz = h.z + Math.cos(h.yaw) * .75; sc = SZ * lerp(.35, 1, clamp(p * 1.8)); x = lerp(dx, x, e); z = lerp(dz, z, e); y = lerp(h.y, y, e) + Math.sin(Math.PI * p) * 1.15; this.popY = y - o.y; } else this.popY = 0;
    this.spin = this.jump > 0 && this.twirl ? this.spin + dt * 9.5 : 0; if (this.jump <= 0) this.twirl = false;
    // 足もと：左右それぞれ自分の足場の高さ・勾配に合わせる
    const lift = this.jump + this.popY; let gy = 0;
    w.feet.forEach((f, i) => {
      const F = this.feet[i], q = this.surfO[i];
      if (step) { const sx = i ? -.15 : .15; F.position.set(x + Math.cos(w.yaw) * sx, y + .02, z - Math.sin(w.yaw) * sx); q.y = y; F.rotation.set(.3, w.yaw, 0, 'YXZ'); }
      else { parade.surf(w, f.d, f.lat, q); F.position.set(q.x, q.y + f.h + lift, q.z); F.rotation.set(-Math.atan(q.slope) * (Math.abs(f.lat) < .7 ? 1 : 0) + f.h * 1.4, w.mode === 'march' || w.mode === 'run' ? Math.atan2(q.tx, q.tz) : w.yaw, 0, 'YXZ'); }
      gy += q.y / 2; F.scale.setScalar(sc);
    });
    const bob = Math.abs(Math.sin(Math.PI * beat)) * .055, baseY = (step ? y : gy + lift) + bob * (w.mode === 'run' ? 1.4 : 1);
    this.g.position.set(x, baseY, z); this.g.rotation.set(0, w.yaw + this.spin, 0); this.g.scale.setScalar(sc);
    const sway = Math.sin(Math.PI * beat) * .055; this.body.rotation.set((step ? 0 : -Math.atan(o.slope) * (Math.abs(w.lat) < .7 ? .25 : 0)) + .02, sway * .7, sway);
    const sq = 1 + .035 * Math.cos(TAU * bt); this.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    this.head.rotation.set(-.03 + .05 * Math.cos(TAU * bt) - this.blow * .05, -sway * .5 + (w.mode === 'wait' ? Math.sin(beat * .5 + this.seed) * .22 : Math.sin(beat * .25 + this.seed) * .10), -sway * .8);
    this.blink -= dt; if (this.blink < 0) this.blink = 1.6 + (Math.sin(beat * 7.3 + this.seed) * .5 + .5) * 3; const bl = this.blink < .13 ? .08 : 1; this.eyes.scale.set(1, bl, 1);
    // すね
    this.g.updateMatrixWorld(true); w.feet.forEach((f, i) => { a_.set(i ? -.115 : .115, .38, 0); this.body.localToWorld(a_); this.g.parent.worldToLocal(a_); b_.copy(this.feet[i].position); b_.y += .07 * sc; c_.copy(a_).sub(b_); const L = c_.length(), q = this.legs[i]; q.position.copy(b_); q.scale.set(sc, L, sc); q.quaternion.setFromUnitVectors(UP, c_.normalize()); });
    // うで
    this.sq = lerp(this.sq, this.part === 'accord' ? .5 + .5 * Math.sin(beat * Math.PI / 2) : 0, 1 - Math.exp(-dt * 12));
    this.I.hands(HL, HR, this.str, this.n, this.sq); [HL, HR].forEach((t, i) => { const m = this.arms[i]; c_.copy(m.position).sub(t); const L = c_.length(); c_.normalize(); b_.set(0, 0, 1).addScaledVector(c_, -c_.z).normalize(); a_.crossVectors(c_, b_); m_.makeBasis(a_, c_, b_); m.quaternion.setFromRotationMatrix(m_); m.scale.set(1, L / .385, 1); });
    if (this.box) { const h = .10 + this.sq * .16; this.box[0].position.set(h + .04, .56, .40); this.box[1].position.set(-h - .04, .56, .40); this.bel.position.set(0, .56, .40); this.bel.scale.set(h * 2.1, 1, 1); }
    if (this.tri) { this.tri.position.set(HL.x, HL.y - .10, HL.z + .06); this.tri.rotation.z = this.str[1] * .1 + Math.sin(beat * 6) * this.blow * .25; }
    this.pos = this.g.position; this.scale = sc;
  }
}
const HL = new V3(), HR = new V3(), damp0 = (v, t, dt) => v * Math.exp(-dt / t);
