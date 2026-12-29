// 山場に出てくる仲間たち：くじら・赤ちゃんだこ・りゅう・おほしさま・小さいロケット・ひよこ
// 前 = +z、上 = +y。白っぽく作った形は、あとから1つずつ色をつける。
import { baked } from './store.js';
import { C, E, Parts, field, front, grad, skin } from './sdf.js';
import { lathe, toGeo } from './kit.js';
import { lch, mix, sat, smooth, PI, TAU } from './util.js';
const INK = lch(.2, .03, 40), WHITE = lch(.98, .008, 90), BLUSH = lch(.74, .14, 15), HI = [1.5, 1.5, 1.45], both = f => { f(1); f(-1); };
// 中心 c から向き d にたどって表面の点と法線を出す
function hit(pr, c, d, t = 3) { const l = Math.hypot(...d); d = d.map(v => v / l); const at = () => c.map((v, i) => v + d[i] * t); for (let i = 0; i < 80; i++) { const e = field(pr, ...at()); if (e < .0008) break; t -= e * .8; } const p = at(), n = grad(pr, ...p); return { p, n, on: k => p.map((v, i) => v + n[i] * k) }; }
// 目：黒い玉と2つの光
function eye(P, h, r, { white = 0, up = [0, 1, 0] } = {}) {
  void up; const n = h.n, X = [n[2], 0, -n[0]], l = Math.hypot(...X) || 1, x = X.map(v => v / l), y = [n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]], at = (a, b, k) => h.p.map((v, i) => v + x[i] * a * r + y[i] * b * r + n[i] * k * r);
  if (white) P.ball(at(0, 0, -.05), [r * white, r * white * 1.08, r * .28], WHITE, 0, { n, gloss: .6, seg: 18 });
  P.ball(at(0, 0, .06), [r, r * 1.18, r * .42], INK, 0, { n, gloss: 1, seg: 18 }); P.ball(at(-.3, .46, .42), [r * .36, r * .4, r * .16], HI, 0, { n, gloss: .5, seg: 10 }); P.ball(at(.36, -.44, .4), [r * .17, r * .17, r * .12], [1.1, 1.1, 1.15], 0, { n, gloss: .5, seg: 8 });
}
const smile = (P, pr, y, w, d, r, z0) => { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 6 - 1, x = t * w, f = front(pr, x, y + d * (t * t - 1), z0); pts.push(f.p.map((v, q) => v + f.n[q] * r * .3)); } P.tube(pts, r, INK, 0, { seg: 6 }); };

export const whaleGeo = () => baked('whale', () => {
  const a = lch(.72, .1, 240), b = lch(.95, .03, 80), g = lch(.86, .05, 40), pr = [E([0, 0, .5], [1.12, 1.0, 1.62], a, 0), E([0, -.12, 1.15], [1.02, .82, 1.1], a, 0, { k: .3 }), C([0, .02, -.7], [0, .42, -2.5], .72, .2, a, 0, { k: .5 }), E([.55, .56, -2.86], [.66, .1, .34], a, 0, { k: .16, rot: [0, .5, .12] }), E([-.55, .56, -2.86], [.66, .1, .34], a, 0, { k: .16, rot: [0, -.5, -.12] }), E([1.22, -.46, .75], [.66, .11, .34], a, 0, { k: .1, rot: [0, .55, -.45] }), E([-1.22, -.46, .75], [.66, .11, .34], a, 0, { k: .1, rot: [0, -.55, .45] })];
  const P = new Parts().addSkin(skin(pr, [{ col: b, f: (x, y, z) => Math.abs(x) > 1.02 && y < -.2 ? 0 : smooth(-.08, -.32, y + .12 * Math.max(0, z - .6) - .18 * Math.max(0, -z)) }, { col: g, f: (x, y, z) => y < -.42 && Math.abs(x) < 1 && z > -.6 ? smooth(.55, .95, Math.cos(x * 19)) * .7 : 0 }, { col: lch(.93, .04, 230), f: (x, y, z) => { let m = 0; for (const [q, w, e, r] of [[.35, .3, -.2, .12], [-.4, 0, .1, .1], [.1, -.7, -.1, .13], [-.25, -1.1, .1, .09], [.5, -.1, .2, .07], [-.1, .75, 0, .08]]) m = Math.max(m, smooth(r + .02, r - .02, Math.hypot(x - q, z - w)) * (y > .4 ? 1 : 0)); void 0; return m * .8; } }, { col: BLUSH, f: (x, y, z) => .7 * smooth(.26, .1, Math.hypot((y + .16) * 1.2, z - 1.28)) * (Math.abs(x) > .6 ? 1 : 0) }], .078));
  both(s => { eye(P, hit(pr, [0, .1, .9], [s, .02, .62]), .135); const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14, h = hit(pr, [0, -.14 + .16 * t * t, .8], [s * Math.sin(t * 1.25), -.06, Math.cos(t * 1.25)]); pts.push(h.on(.004)); } P.tube(pts, .021, INK, 0, { seg: 6 }); });
  P.ball(hit(pr, [0, 0, .75], [0, 1, 0]).on(-.01), [.1, .17, .02], lch(.55, .08, 245), 0, { n: [0, 1, 0], seg: 12 }); return toGeo(P);
});
export const octoGeo = () => baked('octo', () => {
  const a = lch(.95, .02, 60), pr = [E([0, .3, 0], [.44, .45, .42], a, 0)]; for (let i = 0; i < 6; i++) { const t = (i + .5) / 6 * TAU, c = Math.sin(t), s = Math.cos(t); pr.push(C([c * .22, .0, s * .22], [c * .43, -.17, s * .43], .14, .11, a, 0, { k: .06 }), E([c * .54, -.12, s * .54], [.1, .1, .1], a, 0, { k: .05 })); }
  const P = new Parts().addSkin(skin(pr, [{ col: lch(.8, .1, 15), f: (x, y, z) => z > 0 ? .8 * smooth(.12, .04, Math.hypot(Math.abs(x) - .27, (y - .2) * 1.3)) : 0 }], .052)); both(s => eye(P, front(pr, s * .155, .32, 1.2), .062)); P.ball(front(pr, 0, .19, 1.2).p, [.06, .055, .05], lch(.72, .12, 25), 0, { n: [0, 0, 1], seg: 12 }); return toGeo(P);
});
export const dragonHeadGeo = () => baked('dragon-head', () => {
  const gold = lch(.83, .15, 84), cream = lch(.95, .045, 88), red = lch(.68, .18, 28), pr = [E([0, .1, 0], [.8, .74, .76], gold, 0), E([0, -.14, .72], [.55, .4, .56], gold, 0, { k: .24 }), E([.25, .13, 1.08], [.17, .14, .15], gold, 0, { k: .09 }), E([-.25, .13, 1.08], [.17, .14, .15], gold, 0, { k: .09 }), E([.5, -.2, .22], [.4, .34, .4], gold, 0, { k: .16 }), E([-.5, -.2, .22], [.4, .34, .4], gold, 0, { k: .16 }), C([.62, .28, -.16], [1.12, .62, -.42], .2, .07, gold, 0, { k: .1 }), C([-.62, .28, -.16], [-1.12, .62, -.42], .2, .07, gold, 0, { k: .1 }), C([0, -.1, -.3], [0, -.1, -.95], .6, .56, gold, 0, { k: .2 })];
  const P = new Parts().addSkin(skin(pr, [{ col: cream, f: (x, y, z) => smooth(-.26, -.36, y - .05 * Math.max(0, z)) }, { col: BLUSH, f: (x, y, z) => z > .1 ? .75 * smooth(.2, .07, Math.hypot(Math.abs(x) - .68, y + .06, (z - .42) * .8)) : 0 }, { col: lch(.8, .12, 40), f: (x, y, z) => Math.abs(x) > .75 && z > -.36 + (Math.abs(x) - .75) * -.5 && y > .3 ? .7 : 0 }], .056));
  both(s => {
    eye(P, front(pr, s * .33, .36, 2), .165, { white: 1.3 }); P.ball(front(pr, s * .25, .15, 2).p, [.045, .035, .03], lch(.5, .12, 40), 0, { n: [s * .3, .3, 1], seg: 8 });
    const br = front(pr, s * .36, .66, 2); P.ball(br.p, [.17, .06, .06], red, 0, { n: br.n, roll: s * -.22, seg: 12, fuzz: .6 });
    const horn = lch(.93, .06, 80), H = [[.32, .66, -.1], [.46, .98, -.26], [.56, 1.28, -.5], [.58, 1.5, -.82]].map(p => [p[0] * s, p[1], p[2]]); P.tube(H, t => mix(.12, .035, t), horn, 0, { seg: 10, gloss: .3 }); P.tube([H[1], [.72 * s, 1.2, -.12], [.86 * s, 1.36, -.1]], t => mix(.075, .03, t), horn, 0, { seg: 8, gloss: .3 });
    const wh = []; for (let i = 0; i <= 14; i++) { const t = i / 14; wh.push([s * (.42 + 1.35 * t), -.08 + .34 * Math.sin(t * 5) * t - .1 * t, .98 - .25 * t - 1.1 * t * t]); } P.tube(wh, t => mix(.045, .014, t), red, 0, { seg: 7 });
  });
  smile(P, pr, -.3, .34, .1, .024, 2.2); // にっこり
  const M = [lch(.76, .15, 40), lch(.86, .12, 68), lch(.8, .12, 12)]; for (let q = 0; q < 2; q++) for (let i = 0; i < 11; i++) { const a = (i + q * .5) / 11 * TAU, c = Math.sin(a), s = Math.cos(a); if (s < -.8) continue; const r = .6 - q * .02, p = [c * r, -.05 + s * r, -.42 - q * .26], n = [c * .62, s * .62 + .1, -.6]; P.tube([0, 1, 2, 3, 4, 5].map(k => { const t = k / 5; return [p[0] + n[0] * t * .8, p[1] + n[1] * t * .8 + t * t * .24, p[2] + n[2] * t * .8 + t * t * .1]; }), t => .235 * Math.pow(1 - t * .93, .5), M[(i + q) % 3], 0, { seg: 9, fuzz: .8 }); }
  for (const [x, l] of [[0, .5], [.13, .36], [-.13, .36]]) P.tube([[x, -.5, .72], [x * 1.3, -.5 - l * .6, .66], [x * 1.5, -.5 - l, .5]], t => .1 * Math.pow(1 - t * .9, .5), M[0], 0, { seg: 7, fuzz: .8 }); return toGeo(P);
});
export const tuftGeo = () => baked('dragon-tuft', () => { const P = new Parts(), w = lch(.98, .01, 90); for (const [x, l, b] of [[0, 1, 0], [.02, .7, .5], [-.02, .62, -.35]]) P.tube([0, 1, 2, 3, 4, 5].map(k => { const t = k / 5; return [x, l * .78 * Math.sin(t * 1.25), b * .3 - l * .62 * t * t]; }), t => .17 * Math.pow(1 - t, .75) + .003, w, 0, { seg: 7, fuzz: .7 }); return toGeo(P); });
export const legGeo = () => baked('dragon-leg', () => { const g = lch(.83, .15, 84), pr = [C([0, 0, 0], [0, -.42, -.12], .24, .16, g, 0), C([0, -.42, -.12], [0, -.66, .1], .15, .15, g, 0, { k: .08 })]; for (const a of [-.5, 0, .5]) pr.push(E([Math.sin(a) * .22, -.72, .14 + Math.cos(a) * .16], [.085, .075, .12], g, 0, { k: .04 })); const P = new Parts().addSkin(skin(pr, [], .06)); for (const a of [-.5, 0, .5]) P.ball([Math.sin(a) * .3, -.73, .14 + Math.cos(a) * .29], [.045, .04, .055], lch(.96, .03, 85), 0, { seg: 8 }); return toGeo(P); });
export const starGeo = () => baked('star', () => {
  const y = lch(.9, .14, 92), pr = [E([0, 0, 0], [.42, .42, .26], y, 0)]; for (let i = 0; i < 5; i++) { const a = PI / 2 + i / 5 * TAU; pr.push(C([Math.cos(a) * .2, Math.sin(a) * .2, 0], [Math.cos(a) * .82, Math.sin(a) * .82, 0], .3, .1, y, 0, { k: .1 })); }
  const P = new Parts().addSkin(skin(pr, [{ col: lch(.84, .13, 45), f: (x, yy, z) => z > 0 ? .8 * smooth(.13, .05, Math.hypot(Math.abs(x) - .3, (yy + .1) * 1.3)) : 0 }], .055)); both(s => eye(P, front(pr, s * .15, .06, 1), .062)); smile(P, pr, -.1, .08, .05, .014, 1); return toGeo(P);
});
export const rocketGeo = () => baked('mini-rocket', () => { const P = new Parts(), w = lch(.97, .01, 90), r = lch(.66, .2, 28), b = lch(.66, .15, 245); lathe(P, [[.02, -.5, w], [.2, -.5, w], [.27, -.2, w], [.27, .1, w], [.22, .34, w], [.225, .345, r], [.14, .56, r], [.01, .7, r]], w, { seg: 18, gloss: .4 }); P.ball([0, .06, .26], [.13, .13, .05], b, 0, { n: [0, 0, 1], gloss: .9, seg: 14 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + PI, c = Math.sin(a), s = Math.cos(a); P.ball([c * .3, -.42, s * .3], [.05, .24, .17], r, 0, { n: [s, 0, -c], seg: 10 }); } return toGeo(P); });
export const chickGeo = () => baked('para-chick', () => {
  const y = lch(.9, .14, 95), pr = [E([0, 0, 0], [.27, .25, .25], y, 0), E([0, .24, .02], [.22, .2, .2], y, 0, { k: .08 }), E([.27, .02, 0], [.06, .13, .1], y, 0, { k: .04, rot: [0, 0, .5] }), E([-.27, .02, 0], [.06, .13, .1], y, 0, { k: .04, rot: [0, 0, -.5] })], P = new Parts().addSkin(skin(pr, [{ col: BLUSH, f: (x, yy, z) => z > 0 ? .7 * smooth(.08, .03, Math.hypot(Math.abs(x) - .15, yy - .2)) : 0 }], .042)); both(s => { eye(P, front(pr, s * .085, .28, 1), .036); P.tube([[s * .09, -.22, .02], [s * .09, -.33, .04]], .02, lch(.76, .16, 55), 0, { seg: 6 }); P.tube([[s * .12, .2, 0], [s * .52, 1.02, 0]], .008, WHITE, 0, { seg: 4 }); P.tube([[0, .2, s * .06], [0, 1.02, s * .52]], .008, WHITE, 0, { seg: 4 }); }); P.cone([0, .215, .2], [0, -.1, 1], .1, .045, lch(.76, .17, 55), lch(.7, .17, 45), 0, 8);
  const c = [lch(.7, .18, 25), lch(.96, .02, 90), lch(.75, .14, 235), lch(.96, .02, 90)]; const pro = []; for (let i = 0; i <= 9; i++) { const a = i / 9 * PI / 2; pro.push([Math.max(.01, Math.cos(a) * .66), 1.0 + Math.sin(a) * .46]); } lathe(P, [[.6, 1.04], ...pro], 0, { seg: 32, tint: t => c[Math.floor(t / TAU * 8 + .001) % 4] }); return toGeo(P);
});
// 雲の動物の目
export const blinkGeo = () => baked('cloud-eye', () => { const P = new Parts(); eye(P, { p: [0, 0, 0], n: [0, 0, 1] }, 1); return toGeo(P); });
export { WHITE, sat };
