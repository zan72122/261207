// 飾り14個。それぞれ4種類の姿を持ち、つけた後にタップすると着せ替わる。
import * as THREE from 'three';
import { Parts, skin, E, C, R, cross } from './sdf.js';
import { lch, sat, smooth, PI, TAU, mix } from './util.js';

const INK = lch(.2, .025, 40), COAL = lch(.24, .02, 270), WH = lch(.97, .012, 90), GOLD = lch(.83, .15, 85), RED = lch(.58, .21, 25);

// (u,v)→点 の曲面を張る。法線は差分から。
function surf(P, f, nu, nv, col, { gloss = 0, fuzz = 0, flip = false } = {}) {
  const o = P.pos.length / 3, e = 1e-3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, p = f(u, v), a = f(u + e, v), b = f(u - e, v), c = f(u, Math.min(1, v + e)), d = f(u, Math.max(0, v - e));
    let n = cross([a[0] - b[0], a[1] - b[1], a[2] - b[2]], [c[0] - d[0], c[1] - d[1], c[2] - d[2]]), l = Math.hypot(...n);
    if (l < 1e-12) { const v2 = v < .5 ? v + .02 : v - .02, a2 = f(u + e, v2), b2 = f(u - e, v2), c2 = f(u, v2 + e), d2 = f(u, v2 - e); n = cross([a2[0] - b2[0], a2[1] - b2[1], a2[2] - b2[2]], [c2[0] - d2[0], c2[1] - d2[1], c2[2] - d2[2]]); l = Math.hypot(...n) || 1; }
    const s = flip ? -1 : 1; P.pos.push(...p); P.nor.push(n[0] / l * s, n[1] / l * s, n[2] / l * s); P.vert(typeof col === 'function' ? col(u, v) : col, 0, gloss, fuzz);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + nu + 1; flip ? P.idx.push(a, b, a + 1, b, b + 1, a + 1) : P.idx.push(a, a + 1, b, b, a + 1, b + 1); }
  return P;
}
// 回転体。profile は [半径, 高さ] の列（下から上へ）。
const lathe = (P, prof, col, o = {}) => surf(P, (u, v) => {
  const q = v * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(q)), t = q - i, r = mix(prof[i][0], prof[i + 1][0], t), y = mix(prof[i][1], prof[i + 1][1], t), a = u * TAU, w = o.wob ? 1 + o.wob * Math.cos(a * o.n) : 1;
  return [Math.cos(a) * r * w, y, -Math.sin(a) * r * w];
}, o.seg || 36, (prof.length - 1) * (o.sub || 2), col, o);
// ふっくらしたシール形（星・ハート・花）
const puffy = (P, line, h, col, c = [0, 0, 0], o = {}) => { for (const s of [1, -1]) surf(P, (u, v) => { const [x, y] = line(u * TAU); return [c[0] + x * v, c[1] + y * v, c[2] + s * h * Math.pow(Math.max(0, 1 - v * v), .55)]; }, 60, 9, col, { ...o, flip: s > 0 }); return P; };
const polar = f => a => [Math.cos(a) * f(a), Math.sin(a) * f(a)];
const star = r => polar(a => r * (.76 + .24 * Math.cos(5 * (a - PI / 2)) + .05 * Math.cos(10 * (a - PI / 2))));
const heart = r => a => { const t = PI / 2 - a; return [r * .066 * 16 * Math.sin(t) ** 3, r * .066 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2)]; };
const flower = r => polar(a => r * (.8 + .2 * Math.cos(5 * (a - PI / 2))));
const hl = (P, x, y, z, r) => P.ball([x, y, z], [r, r * 1.1, r * .4], [1.5, 1.5, 1.45], 0, { gloss: .5, seg: 10 });
const clay = (P, prims, paints, cell) => { const s = skin(prims, paints, cell); return P.addSkin(s); };
const bow = (P, y, z, k, col) => { for (const s of [1, -1]) { P.ball([s * .17 * k, y + .02 * k, z], [.17 * k, .11 * k, .075 * k], col, 0, { roll: s * .28, seg: 16, gloss: .2 }); P.ball([s * .1 * k, y - .17 * k, z - .02], [.06 * k, .15 * k, .035 * k], col, 0, { roll: s * .35, seg: 12, gloss: .2 }); } P.ball([0, y, z + .03 * k], [.065 * k, .07 * k, .07 * k], col, 0, { seg: 12, gloss: .2 }); };

const MAKE = {
  eye(P, v) {
    if (v === 0) { P.ball([0, 0, 0], [.125, .155, .075], COAL, 0, { gloss: .9, seg: 24 }); hl(P, -.042, .06, .066, .036); hl(P, .045, -.06, .062, .017); }
    if (v === 1) { P.ball([0, 0, -.01], [.165, .185, .05], WH, 0, { gloss: .5, seg: 24 }); P.ball([0, -.01, .015], [.115, .14, .055], lch(.55, .14, 235), 0, { gloss: .9, seg: 24 }); P.ball([0, -.01, .035], [.075, .095, .046], INK, 0, { gloss: 1, seg: 20 }); hl(P, -.042, .05, .076, .04); hl(P, .04, -.065, .064, .018); }
    if (v === 2) { const p = []; for (let i = 0; i <= 14; i++) { const a = mix(PI * .06, PI * .94, i / 14); p.push([Math.cos(a) * .15, Math.sin(a) * .13 - .05, .02]); } P.tube(p, .034, COAL, 0, { gloss: .8, seg: 10 }); }
    if (v === 3) { puffy(P, star(.2), .07, GOLD, [0, 0, 0], { gloss: .7 }); P.ball([0, 0, .055], [.06, .075, .03], INK, 0, { gloss: 1, seg: 16 }); hl(P, -.02, .028, .083, .018); }
  },
  nose(P, v) {
    const o = lch(.7, .18, 50);
    if (v === 0) { clay(P, [C([0, 0, -.06], [.02, .03, .52], .115, .026, o, 0)], [{ any: 1, col: lch(.6, .16, 45), f: (x, y, z) => .7 * smooth(.8, .97, Math.sin(z * 58 + Math.sin(x * 20 + y * 13) * 1.2)) }], .022); }
    if (v === 1) { P.ball([0, 0, .1], [.17, .165, .16], RED, 0, { gloss: .85, seg: 28 }); hl(P, -.06, .075, .222, .03); }
    if (v === 2) { P.ball([0, -.01, .12], [.115, .115, .19], lch(.66, .1, 65), 0, { gloss: .5, seg: 24 }); lathe(P, [[.001, -.02], [.14, -.01], [.155, .05], [.13, .1], [.05, .13], [.001, .135]], lch(.42, .06, 50), { fuzz: .6 }); rotX(P, P.pos.length / 3 - 37 * 11, PI / 2, [0, 0, .05], true); }
    if (v === 3) { puffy(P, star(.2), .11, GOLD, [0, 0, .1], { gloss: .7 }); }
  },
  mouth(P, v) {
    const arc = (w, h, r, col, z = 0, n = 16) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1; p.push([t * w, (t * t - 1) * h, z - t * t * w * w * .42]); } P.tube(p, r, col, 0, { gloss: .5, seg: 10 }); };
    if (v === 0) for (let i = 0; i < 7; i++) { const t = i / 6 * 2 - 1; P.ball([t * .29, (t * t - 1) * .13, -t * t * .036], [.043, .04, .036], COAL, 0, { gloss: .8, seg: 14 }); }
    if (v === 1) arc(.26, .15, .03, RED);
    if (v === 2) { // 大きく開けた笑い口
      surf(P, (u, w) => { const a = PI + u * PI, r = w; return [Math.cos(a) * .25 * r, Math.sin(a) * .24 * r, .012 - .04 * r * r]; }, 28, 6, lch(.42, .14, 20), { gloss: .3, flip: true });
      surf(P, (u, w) => { const a = PI + u * PI, r = w; return [Math.cos(a) * .15 * r, -.222 - Math.sin(a) * .1 * r, .022 - .02 * r * r]; }, 20, 5, lch(.72, .15, 15), { gloss: .5 });
      const p = []; for (let i = 0; i <= 26; i++) { const a = PI + i / 26 * PI; p.push([Math.cos(a) * .25, Math.sin(a) * .24, -.026]); } p.push([.13, .004, -.0], [0, .006, .012], [-.13, .004, 0], [-.25, 0, -.026]); P.tube(p, .02, INK, 0, { seg: 8, gloss: .4 });
    }
    if (v === 3) { for (const s of [1, -1]) { const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; p.push([s * t * .17, -Math.sin(t * PI * .9) * .1, -t * .015]); } P.tube(p, .026, COAL, 0, { gloss: .6, seg: 10 }); } }
  },
  cheek(P, v) {
    if (v === 0) P.ball([0, 0, 0], [.125, .1, .045], lch(.75, .15, 15), 0, { fuzz: .5, seg: 22 });
    if (v === 1) puffy(P, heart(.15), .055, lch(.68, .2, 5), [0, 0, 0], { gloss: .45 });
    if (v === 2) { puffy(P, flower(.15), .04, lch(.86, .1, 350), [0, 0, 0], { fuzz: .4 }); P.ball([0, 0, .035], [.048, .048, .03], GOLD, 0, { seg: 14 }); }
    if (v === 3) for (const [x, y] of [[-.055, .045], [.055, .05], [0, -.05]]) { P.ball([x, y, 0], [.068, .068, .06], RED, 0, { gloss: .9, seg: 16 }); hl(P, x - .022, y + .03, .054, .013); }
  },
  hat(P, v) {
    if (v === 0) { // 伏せたバケツ
      const b = lch(.62, .2, 28), d = lch(.52, .18, 27);
      lathe(P, [[.001, .985], [.4, .985], [.45, .975], [.468, .94], [.52, .62], [.565, .32], [.62, .06], [.66, .05], [.685, .02], [.68, -.03], [.63, -.045], [.58, -.02], [.44, .9]].reverse(), (u, t) => { const y = t; return y > .52 && y < .6 ? d : b; }, { gloss: .55, seg: 48, flip: false });
      const h = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * PI; h.push([Math.cos(a) * .64, .02 + Math.sin(a) * .1, .12 + Math.sin(a) * .6]); } P.tube(h, .026, lch(.86, .02, 250), 0, { gloss: .8, seg: 10 }); for (const s of [1, -1]) P.ball([s * .635, .05, .06], [.07, .07, .05], lch(.86, .02, 250), 0, { n: [s, 0, 0], gloss: .8 });
      puffy(P, star(.17), .05, GOLD, [0, .52, .565], { gloss: .6 });
    }
    if (v === 1) { // シルクハット
      const k = lch(.31, .05, 285), s = k.map(c => c * 1);
      lathe(P, [[.001, -.03], [.8, -.03], [.88, -.01], [.89, .03], [.84, .055], [.6, .045], [.53, .08], [.51, .3], [.54, .7], [.58, .95], [.56, 1.0], [.45, 1.0], [.001, .985]], s, { gloss: .35, seg: 52 });
      lathe(P, [[.5, .07], [.55, .08], [.545, .27], [.5, .28]], RED, { gloss: .3, seg: 48 }); bow(P, .17, .58, .75, RED);
    }
    if (v === 2) { // ポンポン帽子
      const a = lch(.6, .14, 250), rib = lch(.95, .02, 85);
      surf(P, (u, t) => { const th = u * TAU, r = .72 * Math.pow(Math.cos(t * PI / 2 * .99), .62) * (1 + .018 * Math.cos(th * 26)); return [Math.cos(th) * r, .03 + Math.sin(t * PI / 2) * .72, -Math.sin(th) * r]; }, 104, 18, (u, t) => t > .28 && t < .5 ? (Math.abs(((u * 13) % 1) - .5) * 2 * .5 + .25 > (t - .28) / .22 ? rib : RED) : a, { fuzz: .5 });
      const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU; p.push([Math.cos(t) * .7, .03, Math.sin(t) * .7]); } P.tube(p, .1, rib, 0, { fuzz: 1, seg: 12 }); P.ball([0, .84, 0], [.2, .19, .2], rib, 0, { fuzz: 1.3, seg: 22 });
    }
    if (v === 3) { // 木の実の冠
      const g = lch(.55, .11, 148), g2 = lch(.45, .09, 155); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, k = i % 2; P.ball([Math.cos(a) * .66, .06 + k * .09, Math.sin(a) * .66], [.09, .045, .17], k ? g : g2, 0, { n: [Math.cos(a) * .7, .75 - k * .3, Math.sin(a) * .7], roll: k ? .7 : -.6, seg: 10, gloss: .3 }); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .17; P.ball([Math.cos(a) * .74, .12, Math.sin(a) * .74], [.075, .075, .075], i % 3 ? RED : GOLD, 0, { gloss: .9, seg: 14 }); } puffy(P, flower(.2), .06, lch(.9, .08, 350), [.34, .2, .66], { fuzz: .3 }); P.ball([.34, .2, .715], [.06, .06, .035], GOLD, 0); puffy(P, flower(.16), .06, WH, [.03, .17, .755], { fuzz: .3 }); P.ball([.03, .17, .81], [.05, .05, .03], GOLD, 0);
    }
  },
  scarf(P, v) {
    const [a, b] = [[RED, WH], [lch(.62, .12, 160), lch(.92, .06, 100)], [lch(.72, .14, 65), lch(.5, .13, 255)], [lch(.66, .14, 320), lch(.93, .04, 330)]][v], st = (t, n) => (Math.floor(t * n) & 1) ? b : a;
    surf(P, (u, t) => { const A = u * TAU, B2 = t * TAU, r = .15 * (1 + .05 * Math.cos(B2 * 9 + A * 30)); return [Math.cos(A) * (.74 + r * Math.cos(B2)), r * Math.sin(B2) * .92 + .03 * Math.sin(A * 2 + 1), Math.sin(A) * (.74 + r * Math.cos(B2))]; }, 96, 22, u => st(u + .02, 16), { fuzz: .75, flip: true });
    P.ball([.24, -.02, .84], [.14, .15, .1], a, 0, { fuzz: .75, seg: 18, n: [.3, 0, 1] });
    for (const [x, len, tw] of [[.2, .62, -.1], [.38, .5, .16]]) {
      surf(P, (u, t) => { const c = u * TAU, w = .12 + .035 * t, yy = -.08 - t * len; return [x + tw * t + Math.cos(c) * w, yy, .88 + .1 * Math.sin(t * 2.6) - t * .02 + Math.sin(c) * .045]; }, 26, 14, (u, t) => st(t + .01, 5), { fuzz: .75, flip: true });
      for (let i = 0; i < 6; i++) { const q = i / 5 * 2 - 1; P.ball([x + tw + q * .125, -.12 - len, .9 + .1 * Math.sin(2.6) - .02], [.028, .075, .028], b, 0, { fuzz: .6, seg: 7 }); }
    }
  },
  arm(P, v, s) { // 枝の腕＋ミトン。根元が原点、外側へ伸びる（sは左右）
    const w = lch(.42, .055, 48), w2 = lch(.5, .06, 52), m = [RED, lch(.6, .14, 250), lch(.78, .15, 80), lch(.64, .13, 155)][v];
    P.tube([[-.15 * s, -.05, 0], [.2 * s, .06, .02], [.48 * s, .1, .05], [.78 * s, .27, .06], [.98 * s, .42, .08]], t => .058 - t * .02, t => t > .5 ? w2 : w, 0, { seg: 9 }); P.tube([[.42 * s, .1, .05], [.52 * s, .27, .02], [.66 * s, .38, -.02]], t => .034 - t * .016, w2, 0, { seg: 7 }); P.tube([[.3 * s, .07, .03], [.38 * s, -.05, .06]], t => .028 - t * .012, w, 0, { seg: 7 });
    const c = lch(.96, .015, 85);
    clay(P, [E([1.1 * s, .56, .085], [.165, .2, .11], m, 0, { rot: [0, 0, s * .6] }), E([.965 * s, .66, .1], [.065, .115, .07], m, 0, { rot: [0, 0, -s * .5], k: .05 })], [], .032);
    P.ball([1.005 * s, .425, .08], [.12, .06, .1], c, 0, { fuzz: 1.2, seg: 18, n: [0, 0, 1], roll: s * -.6 }); puffy(P, heart(.07), .02, c, [1.11 * s, .57, .195], { fuzz: .2 });
  },
  btn(P, v, s) {
    const c = [[RED, GOLD, lch(.6, .15, 250)], [COAL, COAL, COAL], [lch(.75, .15, 350), lch(.8, .12, 180), lch(.85, .14, 95)], [lch(.62, .13, 150), RED, lch(.62, .13, 150)]][v][s];
    if (v === 2) { puffy(P, heart(.17), .07, c, [0, 0, .01], { gloss: .5 }); return; }
    if (v === 1) { P.ball([0, 0, 0], [.145, .135, .085], c, 0, { gloss: .8, seg: 20 }); hl(P, -.045, .05, .072, .024); return; }
    const n = P.pos.length / 3; lathe(P, [[.001, -.03], [.15, -.03], [.18, 0], [.17, .045], [.14, .055], [.12, .03], [.001, .03]], c, { gloss: .65, seg: 32 }); rotX(P, n, PI / 2, [0, 0, 0]);
    for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) P.ball([x * .042, y * .042, .032], [.022, .022, .008], INK, 0, { seg: 10 });
  },
  mitten(P) { // 手がかりの手
    const m = lch(.63, .2, 28); clay(P, [E([0, .1, 0], [.34, .42, .2], m, 0), E([-.32, .02, .02], [.13, .25, .13], m, 0, { rot: [0, 0, .55], k: .1 })], [], .05); P.ball([0, -.33, 0], [.3, .14, .22], WH, 0, { fuzz: 1.2, seg: 24 }); puffy(P, heart(.15), .05, WH, [.03, .14, .19], { fuzz: .2 });
  },
  bell(P, v) {
    if (v === 0) { const n = P.pos.length / 3; P.ball([0, -.09, .02], [.165, .16, .16], GOLD, 0, { gloss: .95, seg: 28 }); lathe(P, [[.158, -.115], [.18, -.105], [.18, -.075], [.158, -.065]], lch(.74, .14, 78), { gloss: .9, seg: 32 }); P.ball([0, -.15, .155], [.035, .035, .02], INK, 0); P.tube([[0, -.15, .16], [0, -.225, .13]], .012, INK, 0, { seg: 6 }); hl(P, -.06, -.03, .155, .028); bow(P, .09, .06, .95, lch(.62, .13, 155)); }
    if (v === 1) { puffy(P, star(.27), .09, GOLD, [0, -.04, .05], { gloss: .8 }); hl(P, -.05, .06, .135, .022); }
    if (v === 2) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; P.ball([Math.cos(a) * .13, -.03 + Math.sin(a) * .13, .03], [.11, .07, .035], lch(.8, .13, 350), 0, { roll: a, seg: 14, fuzz: .3 }); } P.ball([0, -.03, .06], [.075, .075, .05], GOLD, 0, { seg: 16, fuzz: .5 }); for (const s of [1, -1]) P.ball([s * .2, -.2, 0], [.13, .06, .02], lch(.6, .12, 145), 0, { roll: s * -.7, seg: 12 }); }
    if (v === 3) { bow(P, .02, .05, 1.6, lch(.6, .17, 300)); }
  },
};
function rotX(P, from, a, off) { const c = Math.cos(a), s = Math.sin(a); for (let i = from; i < P.pos.length / 3; i++) for (const A of [P.pos, P.nor]) { const y = A[i * 3 + 1], z = A[i * 3 + 2]; A[i * 3 + 1] = y * c - z * s; A[i * 3 + 2] = y * s + z * c; if (A === P.pos) { A[i * 3] += off[0]; A[i * 3 + 1] += off[1]; A[i * 3 + 2] += off[2]; } } }

// 14個の一覧。on: 付く場所（顔=head / 首 / 胴=body）、tray: 並べたときの大きさ
export const ITEMS = [
  { id: 'eyeL', k: 'eye', on: 'head', tray: 2.9 }, { id: 'hat', k: 'hat', on: 'top', tray: .72 }, { id: 'nose', k: 'nose', on: 'head', tray: 1.9 }, { id: 'armL', k: 'arm', s: -1, on: 'body', tray: .78 },
  { id: 'cheekL', k: 'cheek', on: 'head', tray: 3.1 }, { id: 'scarf', k: 'scarf', on: 'neck', tray: .62 }, { id: 'eyeR', k: 'eye', on: 'head', tray: 2.9 },
  { id: 'btn0', k: 'btn', s: 0, on: 'body', tray: 2.5 }, { id: 'mouth', k: 'mouth', on: 'head', tray: 1.7 }, { id: 'btn1', k: 'btn', s: 1, on: 'body', tray: 2.5 }, { id: 'bell', k: 'bell', on: 'neck', tray: 1.7 },
  { id: 'btn2', k: 'btn', s: 2, on: 'body', tray: 2.5 }, { id: 'armR', k: 'arm', s: 1, on: 'body', tray: .78 }, { id: 'cheekR', k: 'cheek', on: 'head', tray: 3.1 },
];
const cache = new Map();
export function itemGeo(it, v) {
  const key = it.k + (it.s ?? '') + '_' + v; if (cache.has(key)) return cache.get(key);
  const P = new Parts(); MAKE[it.k](P, v, it.s); P.fix();
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', P.pos, 3], ['normal', P.nor, 3], ['color', P.col, 3], ['aMat', P.mat, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(P.idx); g.computeBoundingSphere();
  cache.set(key, g); return g;
}
