// 動物の設計図：形（距離関数）と色。すべて座った姿で、正面は +z
import { okl, sstep, mix3, clamp, lerp } from './util.js';
import { sph, ell, cap, smin, smax } from './sdf.js';
const PINK = okl(.80, .085, 18), PAD = okl(.74, .10, 20);
const g2 = (x, y, a, b, r) => Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (r * r));
const cheek = (x, y, z, cx, cy, r = .15) => z > 0 ? g2(Math.abs(x), y, cx, cy, r) : 0;
const eyeShort = (x, y, z, e, k = .22) => z > 0 ? 1 - .7 * g2(Math.abs(x), y, e[0], e[1], k) : 1; // 目のまわりは毛を短く

// 足うら：大きな肉球1つと指3つ
const footPaint = base => (x, y, z, nx, ny, nz) => [...base, lerp(.85, .42, sstep(.2, .8, nz)), 0];
const LEG = (sx = 1) => ({ f: (x, y, z) => smin(ell(x, y, z, 0, .02, .06, .22 * sx, .22, .27), smin(cap(x, y, z, 0, -.02, .1, 0, -.02, .46, .15 * sx, .14), ell(x, y, z, 0, .035, .53, .165 * sx, .2, .13), .12), .16), lo: [-.32, -.32, -.32], hi: [.32, .34, .76], cell: .058 });
const ARM = (r = .125, l = .4) => ({ f: (x, y, z) => smin(cap(x, y, z, 0, 0, 0, 0, -l, .05, r * .92, r), sph(x, y, z, 0, -l - .02, .08, r * 1.18), .1), lo: [-.28, -l - .28, -.24], hi: [.28, .24, .34] });
const bodyF = (w = .5, h = .5, d = .46, nw = .33) => (x, y, z) => smin(ell(x, y, z, 0, .46, .02, w, h, d), ell(x, y, z, 0, .88, -.03, nw, .34, nw * .95), .34);
const BB = { lo: [-.78, -.18, -.72], hi: [.78, 1.36, .74] };
const belly = (base, bel, w = .3, h = .42, cy = .46, len = 1) => (x, y, z, nx, ny, nz) => { const m = z > 0 ? sstep(1.15, .82, Math.hypot(x / w, (y - cy) / h)) : 0; return [...mix3(base, bel, m), len, 0]; };
const solid = (c, len = 1) => () => [...c, len, 0];
const HB = { lo: [-.98, -.3, -.8], hi: [.98, 1.42, .98] };

export const SPECIES = {};
// ---------------- うさぎ ----------------
function rabbit(o) {
  const { base, bel, inn, eyes = [.27, .47] } = o;
  return {
    eyes, eyeR: .125, nose: { y: .4, w: .062, h: .045, col: okl(.66, .13, 12) }, mouth: { y: .335, w: .085 }, fur: { len: o.len || .085, freq: 1.75 }, iris: okl(.42, .07, 40),
    head: { f: (x, y, z) => smin(smin(ell(x, y, z, 0, .55, 0, .60, .53, .52), ell(x, y, z, Math.sign(x) * .25, .39, .25, .3, .235, .26), .2), ell(x, y, z, 0, .36, .43, .15, .115, .13), .14), ...HB,
      paint: (x, y, z) => { const m = z > .1 ? sstep(.34, .16, Math.hypot(x * .85, (y - .33) * 1.25)) : 0; return [...mix3(base, bel, m), (z > 0 ? 1 - .72 * m : 1) * eyeShort(x, y, z, eyes), cheek(x, y, z, .42, .33)]; } },
    ears: { f: (x, y, z) => smax(ell(x, y, z, 0, .48, 0, .165, .55, .10), -ell(x, y, z, 0, .48, .115, .10, .44, .075), .05), lo: [-.25, -.15, -.2], hi: [.25, 1.12, .2], paint: (x, y, z, nx, ny, nz) => { const m = nz > .1 && z > 0 ? sstep(1.05, .75, Math.hypot(x / .115, (y - .48) / .45)) : 0; return [...mix3(base, inn, m), .75 - .5 * m, 0]; }, pos: [.23, .95, -.05], rot: [-.08, 0, -.14], bend: [.05, .95] },
    body: { f: bodyF(.49, .49, .45, .31), ...BB, paint: belly(base, bel, .29, .4) },
    leg: { ...LEG(1.05), paint: footPaint(base), pad: PAD, pos: [.3, .19, .1], rot: [0, .26, 0] }, arm: { ...ARM(.12, .36), paint: solid(base), pos: [.34, .88, .08], rot: [-.35, 0, .42] },
    tail: { f: (x, y, z) => sph(x, y, z, 0, 0, -.12, .2), lo: [-.3, -.3, -.42], hi: [.3, .3, .2], paint: solid(bel, 1.5), pos: [0, .28, -.42], rot: [0, 0, 0] },
  };
}
SPECIES.usagi = () => rabbit({ base: okl(.865, .035, 62), bel: okl(.955, .018, 80), inn: PINK });
SPECIES.usako = () => rabbit({ base: okl(.70, .035, 285), bel: okl(.93, .015, 300), inn: okl(.80, .07, 350), eyes: [.28, .46], len: .1 });

// ---------------- りす ----------------
function squirrel(o) {
  const { base, bel, dark } = o; const eyes = [.27, .52];
  const stripe = (x, y, z, c) => mix3(c, dark, sstep(.055, .03, Math.abs(Math.abs(x) - .1)) * (z < 0 ? 1 : 0));
  return {
    eyes, eyeR: .13, nose: { y: .45, w: .05, h: .038, col: okl(.36, .05, 30) }, mouth: { y: .385, w: .075 }, fur: { len: .08, freq: 1.8 }, iris: okl(.40, .07, 45), cheekPuff: [.36, .3, .33],
    head: { f: (x, y, z) => smin(smin(ell(x, y, z, 0, .56, 0, .55, .48, .49), ell(x, y, z, Math.sign(x) * .28, .38, .22, .28, .24, .25), .16), ell(x, y, z, 0, .41, .42, .13, .10, .12), .14), ...HB,
      paint: (x, y, z) => { const m = z > 0 ? Math.max(sstep(.38, .22, Math.hypot((Math.abs(x) - .2) * .9, (y - .31) * 1.1)), sstep(.25, .12, Math.hypot(x, y - .4))) : 0, e = z > .1 ? sstep(.205, .165, Math.hypot(Math.abs(x) - eyes[0], (y - eyes[1]) * .95)) : 0; let c = mix3(base, bel, Math.max(m, e)); if (z > .05 && y > .62) c = mix3(c, dark, sstep(.05, .02, Math.abs(x)) * sstep(.62, .75, y)); if (z <= .05) c = stripe(x, y, z, c); return [...c, (1 - .5 * m) * eyeShort(x, y, z, eyes), cheek(x, y, z, .40, .38, .14)]; } },
    ears: { f: (x, y, z) => smax(ell(x, y, z, 0, .14, 0, .15, .24, .09), -ell(x, y, z, 0, .14, .1, .095, .17, .07), .04), lo: [-.25, -.15, -.2], hi: [.25, .5, .2], paint: (x, y, z, nx, ny, nz) => { const m = nz > .1 && z > 0 ? sstep(1, .7, Math.hypot(x / .1, (y - .14) / .17)) : 0; return [...mix3(mix3(base, dark, sstep(.22, .36, y)), bel, m), .7 + .9 * sstep(.2, .36, y), 0]; }, pos: [.32, .93, -.04], rot: [-.05, 0, -.28], bend: [.02, .4] },
    body: { f: bodyF(.44, .47, .42, .29), ...BB, paint: (x, y, z, nx, ny, nz) => { const c = belly(base, bel, .28, .44, .5)(x, y, z, nx, ny, nz); const s = z < .05 ? stripe(x * .7, y, z, c) : c; return [s[0], s[1], s[2], 1, 0]; } },
    leg: { ...LEG(.95), paint: footPaint(base), pad: PAD, pos: [.27, .18, .1], rot: [0, .3, 0] }, arm: { ...ARM(.105, .33), paint: solid(base), pos: [.3, .86, .1], rot: [-.55, 0, .3] },
    // 背中からくるりと巻き上がる大きなしっぽ
    tail: { f: (x, y, z) => { let d = 9; const P = [[0, 0, 0, .15], [0, .1, -.3, .24], [0, .5, -.5, .33], [0, 1.0, -.52, .36], [0, 1.42, -.34, .3], [0, 1.5, -.02, .2]]; for (let i = 0; i < 5; i++) d = smin(d, cap(x, y, z, P[i][0], P[i][1], P[i][2], P[i + 1][0], P[i + 1][1], P[i + 1][2], P[i][3], P[i + 1][3]), .12); return d; }, lo: [-.55, -.3, -1.05], hi: [.55, 1.95, .35], paint: (x, y, z) => { const m = sstep(.13, .05, Math.abs(x)); return [...mix3(base, bel, m * .75), 1.7, 0]; }, pos: [.12, .2, -.34], rot: [0, 0, -.42], cell: .09 },
  };
}
SPECIES.risu = () => squirrel({ base: okl(.60, .125, 50), bel: okl(.94, .035, 80), dark: okl(.40, .08, 40) });
SPECIES.risuko = () => squirrel({ base: okl(.72, .10, 68), bel: okl(.96, .025, 90), dark: okl(.52, .09, 50) });

// ---------------- くま ----------------
function bear(o) {
  const { base, bel, inn, eyes = [.24, .56] } = o;
  return {
    eyes, eyeR: .11, nose: { y: .475, w: .085, h: .06, col: okl(.28, .035, 40) }, mouth: { y: .385, w: .095 }, fur: { len: .1, freq: 1.6 }, iris: okl(.36, .06, 45),
    head: { f: (x, y, z) => smin(smin(ell(x, y, z, 0, .56, 0, .66, .54, .53), ell(x, y, z, Math.sign(x) * .3, .38, .18, .3, .24, .28), .2), ell(x, y, z, 0, .39, .45, .235, .175, .18), .1), ...HB,
      paint: (x, y, z) => { const m = z > .3 ? sstep(1.18, .92, Math.hypot(x / .27, (y - .385) / .205)) : 0; return [...mix3(base, bel, m), (1 - .72 * m) * eyeShort(x, y, z, eyes), cheek(x, y, z, .44, .39) * (1 - m)]; } },
    ears: { f: (x, y, z) => smax(ell(x, y, z, 0, .12, 0, .215, .215, .12), -ell(x, y, z, 0, .12, .13, .135, .135, .09), .05), lo: [-.32, -.2, -.24], hi: [.32, .42, .24], paint: (x, y, z, nx, ny, nz) => { const m = nz > .1 && z > 0 ? sstep(1.05, .75, Math.hypot(x / .145, (y - .12) / .145)) : 0; return [...mix3(base, inn, m), 1 - .5 * m, 0]; }, pos: [.43, .91, -.03], rot: [0, .1, -.42], bend: [0, .4] },
    body: { f: bodyF(.57, .52, .5, .37), lo: [-.86, -.2, -.78], hi: [.86, 1.38, .8], paint: belly(base, bel, .33, .36, .5) },
    leg: { ...LEG(1.15), paint: footPaint(base), pad: okl(.78, .07, 45), pos: [.36, .2, .1], rot: [0, .3, 0] }, arm: { ...ARM(.15, .38), paint: solid(base), pos: [.41, .9, .06], rot: [-.3, 0, .46] },
    tail: { f: (x, y, z) => sph(x, y, z, 0, 0, -.06, .15), lo: [-.25, -.25, -.3], hi: [.25, .25, .2], paint: solid(base), pos: [0, .3, -.46], rot: [0, 0, 0] },
  };
}
SPECIES.kuma = () => ({ ...bear({ base: okl(.50, .075, 50), bel: okl(.87, .05, 75), inn: okl(.74, .075, 50) }), size: 1.12 });
SPECIES.koguma = () => bear({ base: okl(.66, .085, 62), bel: okl(.93, .035, 80), inn: okl(.82, .065, 45), eyes: [.25, .54] });

// ---------------- こじか ----------------
function deer(o) {
  const { base, bel, spot, inn } = o; const eyes = [.265, .55];
  const spots = [[.16, .95, .08], [-.18, .88, .075], [.3, .72, .08], [-.05, .74, .08], [-.33, .66, .075], [.12, .53, .085], [.38, .48, .07], [-.2, .45, .08], [-.42, .4, .065], [.27, .28, .07], [0, .3, .07]];
  return {
    eyes, eyeR: .13, nose: { y: .37, w: .075, h: .052, col: okl(.30, .03, 30) }, mouth: { y: .285, w: .075 }, fur: { len: .06, freq: 1.95 }, iris: okl(.38, .07, 40),
    head: { f: (x, y, z) => smin(smin(ell(x, y, z, 0, .58, -.02, .5, .47, .47), ell(x, y, z, Math.sign(x) * .2, .42, .18, .25, .22, .25), .16), smin(ell(x, y, z, 0, .37, .42, .18, .15, .2), ell(x, y, z, 0, .33, .55, .13, .11, .1), .1), .16), ...HB,
      paint: (x, y, z) => { const m = z > .28 ? sstep(1.2, .85, Math.hypot(x / .22, (y - .28) / .13)) : 0, e = z > .1 ? sstep(.21, .16, Math.hypot(Math.abs(x) - eyes[0], y - eyes[1])) * .75 : 0; let c = mix3(base, bel, Math.max(m, e)); if (z > 0) c = mix3(c, o.dark, sstep(.16, .04, Math.abs(x)) * sstep(.42, .7, y) * .45); let s = 0; if (z > .2 && y > .7) for (const p of [[0, .86], [.11, .79], [-.11, .79]]) s = Math.max(s, sstep(.05, .034, Math.hypot(x - p[0], y - p[1]))); return [...mix3(c, spot, s), (1 - .4 * m) * eyeShort(x, y, z, eyes), cheek(x, y, z, .36, .42, .13)]; } },
    ears: { f: (x, y, z) => smax(ell(x, y, z, 0, .27, 0, .15, .32, .085), -ell(x, y, z, 0, .27, .1, .095, .24, .075), .04), lo: [-.25, -.15, -.2], hi: [.25, .66, .2], paint: (x, y, z, nx, ny, nz) => { const m = nz > .1 && z > 0 ? sstep(1.05, .7, Math.hypot(x / .11, (y - .27) / .26)) : 0; return [...mix3(base, inn, m), .8 - .3 * m, 0]; }, pos: [.4, .82, -.06], rot: [.1, .1, -1.02], bend: [.02, .55] },
    extra: { f: (x, y, z) => smin(cap(Math.abs(x), y, z, .17, .98, -.02, .2, 1.13, -.03, .055, .05), sph(Math.abs(x), y, z, .2, 1.15, -.03, .055), .04), lo: [-.35, .85, -.2], hi: [.35, 1.3, .15], cell: .035, paint: solid(okl(.72, .055, 65), .45) },
    body: { f: bodyF(.45, .49, .44, .28), ...BB, paint: (x, y, z, nx, ny, nz) => { const c = belly(base, bel, .25, .42, .48)(x, y, z, nx, ny, nz); let s = 0; if (z < .22) for (const p of spots) s = Math.max(s, sstep(p[2], p[2] * .7, Math.hypot(x - p[0], y - p[1]))); return [...mix3(c, spot, s), 1, 0]; } },
    leg: { ...LEG(.88), paint: (x, y, z, nx, ny, nz) => [...mix3(base, o.dark, sstep(.44, .52, z)), .8 - .5 * sstep(.5, .6, z), 0], pos: [.27, .18, .1], rot: [0, .24, 0] }, arm: { ...ARM(.1, .4), paint: (x, y) => [...mix3(base, o.dark, sstep(-.33, -.4, y)), .9, 0], pos: [.3, .86, .1], rot: [-.35, 0, .3] },
    tail: { f: (x, y, z) => ell(x, y, z, 0, .04, -.1, .1, .17, .12), lo: [-.2, -.24, -.32], hi: [.2, .32, .12], paint: (x, y, z) => [...mix3(bel, base, sstep(-.02, .08, y)), 1.6, 0], pos: [0, .3, -.4], rot: [-.5, 0, 0] },
  };
}
SPECIES.shika = () => deer({ base: okl(.68, .10, 58), bel: okl(.95, .03, 80), spot: okl(.96, .025, 85), dark: okl(.45, .06, 45), inn: okl(.88, .05, 50) });

// ---------------- きつね ----------------
SPECIES.kitsune = () => {
  const base = okl(.68, .155, 50), wh = okl(.955, .025, 80), dk = okl(.32, .035, 40), eyes = [.25, .53];
  return {
    eyes, eyeR: .115, nose: { y: .385, w: .058, h: .045, col: okl(.26, .03, 40) }, mouth: { y: .31, w: .08 }, fur: { len: .09, freq: 1.7 }, iris: okl(.45, .09, 65),
    head: { f: (x, y, z) => smin(smin(ell(x, y, z, 0, .56, -.02, .56, .46, .47), ell(x, y, z, Math.sign(x) * .34, .38, .1, .27, .2, .25), .16), smin(cap(x, y, z, 0, .4, .3, 0, .365, .62, .2, .085), sph(x, y, z, 0, .36, .6, .09), .08), .17), ...HB,
      paint: (x, y, z) => { const a = Math.abs(x), edge = .40 + .30 * sstep(.05, .5, a) - .10 * sstep(.52, .75, a) - .05 * sstep(.25, 0, a); const m = z > -.05 ? sstep(edge + .03, edge - .03, y) : 0, top = z > .3 ? sstep(.14, .09, a) * sstep(.36, .42, y) : 0; return [...mix3(base, wh, m * (1 - top)), (1 - .4 * (z > .35 ? 1 : 0)) * eyeShort(x, y, z, eyes) * (1 + .5 * sstep(.4, .62, a) * m), cheek(x, y, z, .38, .4, .13)]; } },
    ears: { f: (x, y, z) => { const w = .235 * (1 - clamp((y + .05) / .56)) + .015; return smax(smin(ell(x, y, z, 0, .1, 0, .2, .22, .09), smax(Math.hypot(x / w, z / (.09 * (w / .235) + .02)) * .09 - .09, y - .5, .05), .06), -ell(x, y, z, 0, .14, .12, .115, .24, .085), .04); }, lo: [-.3, -.2, -.2], hi: [.3, .62, .22], paint: (x, y, z, nx, ny, nz) => { const m = nz > .05 && z > -.01 ? sstep(1.1, .7, Math.hypot(x / .125, (y - .14) / .26)) : 0; return [...mix3(mix3(base, dk, sstep(.2, .36, y) * (1 - m)), wh, m), .8 + .5 * m, 0]; }, pos: [.32, .88, -.05], rot: [-.05, .1, -.2], bend: [0, .55] },
    body: { f: bodyF(.44, .48, .42, .3), ...BB, paint: (x, y, z, nx, ny, nz) => { const m = z > 0 ? sstep(1.15, .85, Math.hypot(x / (.24 + .1 * sstep(.6, .95, y)), (y - .62) / .46)) : 0; return [...mix3(base, wh, m), 1 + .5 * m * sstep(.6, .9, y), 0]; } },
    leg: { ...LEG(.92), pad: okl(.62, .06, 30), paint: (x, y, z, nx, ny, nz) => { const p = footPaint(dk)(x, y, z, nx, ny, nz); return [...mix3(base, p.slice(0, 3), sstep(.22, .4, z)), p[3], 0]; }, pos: [.28, .18, .1], rot: [0, .28, 0] }, arm: { ...ARM(.105, .38), paint: (x, y) => [...mix3(dk, base, sstep(-.3, -.16, y)), .9, 0], pos: [.31, .86, .1], rot: [-.4, 0, .34] },
    tail: { f: (x, y, z) => { const P = [[0, 0, 0, .1], [.22, -.02, -.22, .18], [.56, .1, -.26, .27], [.86, .42, -.16, .25], [.95, .76, -.08, .1]]; let d = 9; for (let i = 0; i < 4; i++) d = smin(d, cap(x, y, z, P[i][0], P[i][1], P[i][2], P[i + 1][0], P[i + 1][1], P[i + 1][2], P[i][3], P[i + 1][3]), .1); return d; }, lo: [-.2, -.42, -.66], hi: [1.3, 1.0, .3], paint: (x, y, z) => [...mix3(base, wh, sstep(.46, .56, y + (x - .8) * .3)), 1.8, 0], pos: [.06, .26, -.36], rot: [0, 0, 0], cell: .085 },
  };
};
// ---------------- はりねずみ ----------------
SPECIES.hari = () => {
  const face = okl(.89, .045, 75), sp = okl(.43, .05, 50), tip = okl(.86, .035, 80), eyes = [.225, .43];
  return {
    eyes, eyeR: .115, nose: { y: .335, w: .07, h: .06, col: okl(.24, .025, 40) }, mouth: { y: .255, w: .075 }, fur: { len: .055, freq: 1.95 }, iris: okl(.34, .05, 45), size: .98,
    spine: { len: .25, freq: .6, tip },
    head: { f: (x, y, z) => smin(ell(x, y, z, 0, .47, .08, .5, .42, .42), smin(cap(x, y, z, 0, .37, .35, 0, .335, .6, .2, .08), sph(x, y, z, 0, .335, .6, .085), .08), .2), ...HB,
      paint: (x, y, z) => [...face, .8 * eyeShort(x, y, z, eyes), cheek(x, y, z, .34, .31, .13)] },
    // 頭と背中をおおう針の帽子
    cap: { f: (x, y, z) => smax(ell(x, y, z, 0, .53, -.06, .58, .5, .5), -ell(x, y, z, 0, .28, .55, .56, .52, .52), .06), lo: [-.75, -.15, -.75], hi: [.75, 1.2, .5], paint: solid(sp), cell: .085 },
    ears: { f: (x, y, z) => smax(ell(x, y, z, 0, .05, 0, .13, .13, .07), -ell(x, y, z, 0, .05, .08, .08, .08, .05), .03), lo: [-.2, -.12, -.15], hi: [.2, .24, .15], cell: .045, paint: (x, y, z, nx, ny, nz) => [...mix3(okl(.66, .05, 55), okl(.82, .07, 30), nz > .1 && z > 0 ? sstep(1, .7, Math.hypot(x, y - .05) / .09) : 0), .6, 0], pos: [.36, .74, .2], rot: [0, .25, -.5], bend: [0, .3] },
    body: { f: bodyF(.44, .46, .42, .3), ...BB, paint: solid(face, .9) },
    back: { f: (x, y, z) => smax(smin(ell(x, y, z, 0, .47, -.1, .53, .54, .47), ell(x, y, z, 0, .9, -.13, .4, .36, .34), .2), z - .04 - .12 * Math.abs(x), .06), lo: [-.75, -.2, -.8], hi: [.75, 1.36, .35], paint: solid(sp), cell: .085 },
    leg: { ...LEG(.85), paint: footPaint(face), pad: PAD, pos: [.25, .16, .1], rot: [0, .28, 0] }, arm: { ...ARM(.1, .3), paint: solid(face), pos: [.31, .78, .12], rot: [-.5, 0, .32] },
  };
};
// ---------------- たぬき ----------------
SPECIES.tanuki = () => {
  const base = okl(.62, .045, 65), bel = okl(.92, .035, 80), dk = okl(.40, .04, 52), eyes = [.25, .52];
  return {
    eyes, eyeR: .115, nose: { y: .42, w: .07, h: .052, col: okl(.24, .025, 40) }, mouth: { y: .345, w: .085 }, fur: { len: .1, freq: 1.65 }, iris: okl(.42, .07, 55), size: 1.05,
    head: { f: (x, y, z) => smin(smin(ell(x, y, z, 0, .54, 0, .6, .48, .49), ell(x, y, z, Math.sign(x) * .36, .36, .1, .3, .22, .26), .2), ell(x, y, z, 0, .37, .44, .17, .13, .16), .12), ...HB,
      paint: (x, y, z) => { const a = Math.abs(x), ex = (a - .27) * .82 + (y - .47) * .57, ey = -(a - .27) * .57 + (y - .47) * .82, mk = z > .05 ? sstep(1.15, .85, Math.hypot(ex / .17, ey / .225)) : 0, m = z > .05 ? sstep(.44, .34, y + .1 * (a > .5 ? 1 : 0)) : 0, br = z > .1 ? sstep(.07, .03, Math.abs(y - .72 + .3 * (a - .25))) * sstep(.42, .3, a) * sstep(.06, .12, a) : 0; let c = mix3(base, bel, Math.max(m, br)); c = mix3(c, dk, mk * (1 - br)); return [...c, (z > .3 && y < .5 && a < .2 ? .4 : 1) * eyeShort(x, y, z, eyes), cheek(x, y, z, .50, .27, .10) * (1 - mk)]; } },
    ears: { f: (x, y, z) => smax(ell(x, y, z, 0, .1, 0, .18, .2, .1), -ell(x, y, z, 0, .1, .11, .105, .12, .08), .05), lo: [-.28, -.2, -.22], hi: [.28, .38, .22], paint: (x, y, z, nx, ny, nz) => { const m = nz > .1 && z > 0 ? sstep(1.05, .75, Math.hypot(x / .115, (y - .1) / .13)) : 0; return [...mix3(dk, bel, m * .8), 1 - .4 * m, 0]; }, pos: [.38, .88, -.02], rot: [0, .1, -.4], bend: [0, .4] },
    body: { f: bodyF(.58, .54, .54, .36), lo: [-.88, -.22, -.82], hi: [.88, 1.4, .9], paint: belly(base, bel, .4, .42, .48) }, bellyPuff: [0, .46, .5],
    leg: { ...LEG(1.0), pad: okl(.66, .05, 40), paint: (x, y, z, nx, ny, nz) => { const p = footPaint(dk)(x, y, z, nx, ny, nz); return [...mix3(base, p.slice(0, 3), sstep(.15, .32, z)), p[3], 0]; }, pos: [.36, .19, .12], rot: [0, .32, 0] }, arm: { ...ARM(.12, .36), paint: (x, y) => [...mix3(dk, base, sstep(-.2, -.05, y)), 1, 0], pos: [.4, .88, .08], rot: [-.25, 0, .5] },
    tail: { f: (x, y, z) => smin(cap(x, y, z, 0, 0, 0, .3, .12, -.3, .16, .24), sph(x, y, z, .5, .28, -.34, .22), .2), lo: [-.25, -.3, -.8], hi: [.85, .65, .3], paint: (x, y, z) => [...mix3(base, dk, sstep(.42, .55, x + y * .3)), 1.5, 0], pos: [.1, .25, -.44], rot: [0, 0, 0], cell: .085 },
  };
};
// ---------------- ひつじ ----------------
SPECIES.hitsuji = () => {
  const wool = okl(.95, .018, 85), face = okl(.80, .045, 55), eyes = [.235, .5];
  const bumps = (() => { const a = []; let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const u = r() * 6.283, v = -.5 + 1.5 * r(); a.push([Math.cos(u) * Math.sqrt(Math.max(0, 1 - v * v)), v, Math.sin(u) * Math.sqrt(Math.max(0, 1 - v * v))]); } return a; })();
  const puffy = (cx, cy, cz, rx, ry, rz, r, cut) => { const c = bumps.map(b => [cx + b[0] * rx, cy + b[1] * ry, cz + b[2] * rz]).filter(p => cut(p)); return (x, y, z) => { let d = ell(x, y, z, cx, cy, cz, rx, ry, rz); for (const p of c) { const q = sph(x, y, z, p[0], p[1], p[2], r); if (q < d + .1) d = smin(d, q, .07); } return d; }; };
  const bf = puffy(0, .5, -.02, .52, .5, .46, .17, () => true);
  return {
    eyes, eyeR: .115, nose: { y: .355, w: .06, h: .042, col: okl(.58, .09, 15) }, mouth: { y: .28, w: .075 }, fur: { len: .05, freq: 1.95 }, iris: okl(.40, .06, 45), woolLen: .075,
    head: { f: (x, y, z) => smin(ell(x, y, z, 0, .52, .02, .45, .42, .42), smin(ell(x, y, z, 0, .37, .36, .22, .17, .19), ell(x, y, z, Math.sign(x) * .2, .4, .2, .22, .18, .2), .1), .14), ...HB, paint: (x, y, z) => [...mix3(face, okl(.90, .035, 65), z > .3 ? sstep(.4, .3, y) : 0), .8 * eyeShort(x, y, z, eyes), cheek(x, y, z, .33, .36, .13)] },
    cap: { f: puffy(0, .76, -.1, .47, .36, .44, .17, p => p[2] < .16 || p[1] > .93), lo: [-.85, .2, -.85], hi: [.85, 1.4, .62], paint: solid(wool), wool: true, cell: .065 },
    ears: { f: (x, y, z) => smax(ell(x, y, z, 0, .2, 0, .11, .24, .07), -ell(x, y, z, 0, .2, .08, .065, .17, .05), .03), lo: [-.2, -.12, -.16], hi: [.2, .5, .16], cell: .055, paint: (x, y, z, nx, ny, nz) => [...mix3(face, PINK, nz > .1 && z > 0 ? sstep(1, .7, Math.hypot(x / .07, (y - .2) / .18)) : 0), .7, 0], pos: [.42, .58, .02], rot: [.2, .1, -1.75], bend: [.02, .45] },
    body: { f: bf, lo: [-.86, -.24, -.82], hi: [.86, 1.32, .82], paint: solid(wool), wool: true, cell: .065 },
    leg: { ...LEG(.85), paint: (x, y, z) => [...mix3(face, okl(.42, .04, 45), sstep(.5, .57, z)), .7, 0], pos: [.27, .16, .16], rot: [0, .26, 0] }, arm: { ...ARM(.115, .40), paint: (x, y) => [...mix3(okl(.42, .04, 45), face, sstep(-.38, -.30, y)), .7, 0], pos: [.45, .80, .30], rot: [-.80, 0, .30] },
    tail: { f: (x, y, z) => sph(x, y, z, 0, 0, -.06, .14), lo: [-.25, -.25, -.3], hi: [.25, .25, .2], paint: solid(wool), pos: [0, .3, -.56], rot: [0, 0, 0], wool: true },
  };
};
// ---------------- あひる ----------------
SPECIES.ahiru = () => {
  const base = okl(.955, .035, 95), yel = okl(.93, .085, 95), org = okl(.76, .15, 60), eyes = [.26, .56];
  return {
    eyes, eyeR: .115, beak: { type: 'duck', y: .42, col: org }, fur: { len: .06, freq: 1.6 }, iris: okl(.34, .04, 45), size: .96,
    head: { f: (x, y, z) => smin(ell(x, y, z, 0, .55, 0, .52, .48, .48), ell(x, y, z, Math.sign(x) * .24, .4, .2, .25, .21, .23), .16), ...HB, paint: (x, y, z) => [...mix3(base, yel, sstep(.7, 1.05, y) * .6), eyeShort(x, y, z, eyes), cheek(x, y, z, .38, .41, .13)] },
    extra: { f: (x, y, z) => smin(cap(x, y, z, 0, .98, -.02, .05, 1.2, .06, .07, .035), smin(cap(x, y, z, 0, .98, -.05, -.07, 1.18, -.06, .06, .03), cap(x, y, z, 0, .98, -.08, .02, 1.14, -.2, .06, .03), .04), .04), lo: [-.3, .85, -.36], hi: [.3, 1.34, .24], cell: .045, paint: solid(yel, .9) },
    body: { f: (x, y, z) => smin(smin(ell(x, y, z, 0, .42, .02, .54, .46, .5), ell(x, y, z, 0, .82, 0, .32, .34, .3), .3), cap(x, y, z, 0, .36, -.4, 0, .66, -.72, .22, .07), .22), lo: [-.82, -.2, -1.0], hi: [.82, 1.32, .8], paint: belly(base, okl(.975, .015, 95), .3, .4) },
    leg: { f: (x, y, z) => { const a = Math.atan2(x, z - .1), r = Math.hypot(x, z - .1); return smin(cap(x, y, z, 0, .02, 0, 0, -.03, .3, .07, .06), smax(ell(x, y, z, 0, -.04, .42, .24, .06, .22), -(sph(x, y, z, .1, .02, .72, .07)), .03), .05) + 0 * a * r; }, lo: [-.34, -.2, -.2], hi: [.34, .22, .76], cell: .06, paint: solid(org, .12), pos: [.26, .12, .3], rot: [0, .3, 0] },
    arm: { f: (x, y, z) => smin(ell(x, y, z, 0, -.2, 0, .1, .3, .2), cap(x, y, z, 0, -.3, -.02, .02, -.5, -.12, .1, .04), .1), lo: [-.22, -.64, -.34], hi: [.22, .2, .3], paint: solid(okl(.93, .045, 92)), pos: [.46, .78, 0], rot: [0, 0, .22] },
  };
};
// ---------------- ふくろう ----------------
SPECIES.fukurou = () => {
  const base = okl(.60, .06, 60), bel = okl(.92, .035, 80), disc = okl(.95, .025, 85), dk = okl(.42, .055, 50), eyes = [.215, .5];
  return {
    eyes, eyeR: .16, eyeCol: okl(.80, .15, 80), beak: { type: 'owl', y: .37, col: okl(.78, .13, 72) }, fur: { len: .065, freq: 1.35 }, iris: okl(.80, .15, 80), size: 1.0,
    head: { f: (x, y, z) => smin(ell(x, y, z, 0, .48, 0, .62, .5, .5), smin(ell(x, y, z, Math.sign(x) * .23, .49, .3, .27, .29, .2), cap(Math.abs(x), y, z, .34, .84, .02, .52, 1.1, -.04, .14, .035), .08), .1), ...HB,
      paint: (x, y, z) => { const a = Math.abs(x), r = Math.hypot(a - .22, y - .48), m = z > .15 ? sstep(.27, .235, r) : 0, ring = z > .15 ? sstep(.035, .012, Math.abs(r - .265)) : 0; let c = mix3(base, disc, m); c = mix3(c, dk, ring * .85); if (y > .82) c = mix3(c, dk, sstep(.9, 1.05, y) * .8); return [...c, (.55 + .45 * (1 - m)) * eyeShort(x, y, z, eyes, .2), cheek(x, y, z, .38, .3, .12)]; } },
    body: { f: (x, y, z) => smin(ell(x, y, z, 0, .5, 0, .58, .56, .5), ell(x, y, z, 0, .92, 0, .44, .32, .4), .2), lo: [-.82, -.2, -.78], hi: [.82, 1.36, .78], paint: (x, y, z) => { const m = z > 0 ? sstep(1.15, .85, Math.hypot(x / .37, (y - .54) / .46)) : 0; let s = 0; if (m > .1) { const row = Math.round(y / .15), xo = (row & 1) * .085, cx = Math.round((x - xo) / .17) * .17 + xo; s = sstep(.045, .028, Math.hypot(x - cx, (y - row * .15) * .85 + Math.abs(x - cx) * .55)); } return [...mix3(mix3(base, bel, m), dk, s * .75), 1, 0]; } },
    leg: { f: (x, y, z) => smin(smin(cap(x, y, z, -.07, 0, .16, -.09, 0, .34, .055, .05), cap(x, y, z, .07, 0, .16, .09, 0, .34, .055, .05), .04), smin(cap(x, y, z, 0, 0, .1, 0, 0, .38, .06, .052), sph(x, y, z, 0, .05, .06, .12), .06), .04), lo: [-.24, -.14, -.12], hi: [.24, .24, .5], cell: .05, paint: solid(okl(.78, .13, 72), .15), pos: [.22, .02, .28], rot: [0, .12, 0] },
    arm: { f: (x, y, z) => smin(ell(x, y, z, 0, -.24, 0, .105, .38, .24), cap(x, y, z, 0, -.4, -.04, .02, -.66, -.14, .1, .04), .12), lo: [-.24, -.8, -.38], hi: [.24, .24, .34], paint: (x, y, z) => { const b = sstep(.03, .01, Math.abs(((y * 6 + 40) % 1) - .5) * .16) * sstep(-.1, -.2, y); return [...mix3(mix3(base, dk, .3), dk, b), 1, 0]; }, pos: [.52, .9, 0], rot: [0, 0, .16] },
  };
};
// ---------------- かえる ----------------
SPECIES.kaeru = () => {
  const base = okl(.70, .175, 137), bel = okl(.93, .075, 112), dk = okl(.56, .15, 144), eyes = [.33, .93];
  return {
    eyes, eyeR: .17, eyeFwd: .1, noNose: true, mouth: { y: .42, w: .2, wide: true }, fur: { len: .022, freq: 2.0, smooth: true }, iris: okl(.36, .05, 60), size: .98,
    head: { f: (x, y, z) => smin(ell(x, y, z, 0, .46, 0, .68, .44, .52), sph(x, y, z, Math.sign(x) * .33, .88, .1, .215), .1), ...HB,
      paint: (x, y, z) => { const m = z > -.1 ? sstep(.40, .34, y + .12 * x * x) : 0; let s = 0; for (const p of [[0, .86, .09], [.15, .74, .05], [-.13, .72, .06]]) s = Math.max(s, z < .5 && y > .6 ? sstep(p[2], p[2] * .7, Math.hypot(x - p[0], y - p[1])) : 0); return [...mix3(mix3(base, bel, m), dk, s * .8), 1, cheek(x, y, z, .47, .47, .12)]; } },
    body: { f: bodyF(.5, .45, .46, .36), ...BB, paint: belly(base, bel, .36, .44, .5) },
    leg: { f: (x, y, z) => smin(ell(x, y, z, .04, .02, 0, .2, .24, .3), smin(cap(x, y, z, .06, -.1, .2, .04, -.12, .44, .1, .08), smin(cap(x, y, z, .04, -.13, .42, -.1, -.14, .62, .06, .07), smin(cap(x, y, z, .04, -.13, .42, .05, -.14, .68, .06, .07), cap(x, y, z, .04, -.13, .42, .2, -.14, .6, .06, .07), .05), .05), .06), .12), lo: [-.28, -.3, -.4], hi: [.38, .36, .84], cell: .06, paint: (x, y, z) => [...mix3(base, okl(.84, .13, 120), sstep(.55, .66, z)), 1, 0], pos: [.36, .24, .06], rot: [0, .3, 0] },
    arm: { f: (x, y, z) => smin(cap(x, y, z, 0, 0, 0, 0, -.36, .08, .1, .085), smin(cap(x, y, z, 0, -.36, .08, -.09, -.46, .18, .05, .06), smin(cap(x, y, z, 0, -.36, .08, .01, -.48, .2, .05, .06), cap(x, y, z, 0, -.36, .08, .1, -.45, .17, .05, .06), .04), .04), .06), lo: [-.26, -.62, -.2], hi: [.28, .2, .36], cell: .055, paint: (x, y, z) => [...mix3(base, okl(.84, .13, 120), sstep(-.42, -.47, y)), 1, 0], pos: [.38, .84, .1], rot: [-.35, 0, .36] },
  };
};
// ---------------- ほしのこ ----------------
SPECIES.hoshi = () => {
  const base = okl(.90, .125, 95), hi = okl(.96, .06, 100), eyes = [.17, .1];
  const pts = [0, 1, 2, 3, 4].map(i => { const a = Math.PI / 2 + i * 1.2566; return [Math.cos(a), Math.sin(a)]; });
  return {
    eyes, eyeR: .1, noNose: true, mouth: { y: -.06, w: .07 }, fur: { len: .045, freq: 1.9 }, iris: okl(.42, .06, 60), onlyHead: true, size: 1.0, glow: true,
    head: { f: (x, y, z) => { let d = ell(x, y, z, 0, 0, 0, .46, .46, .3); for (const p of pts) d = smin(d, cap(x, y, z, p[0] * .2, p[1] * .2, 0, p[0] * .78, p[1] * .78, 0, .27, .12), .14); return d; }, lo: [-1.1, -1.0, -.45], hi: [1.1, 1.1, .5], paint: (x, y, z) => [...mix3(hi, base, sstep(.25, .8, Math.hypot(x, y))), eyeShort(x, y, z, eyes, .16), cheek(x, y, z, .29, .0, .09)] },
  };
};
// ---------------- おつきさま ----------------
SPECIES.tsuki = () => {
  const base = okl(.93, .105, 93), cr = okl(.84, .115, 82), eyes = [.42, .12], K = [[-.52, .74, .22], [.70, .56, .15], [.80, -.38, .19], [-.86, -.30, .15], [-.34, -.88, .17], [.26, .93, .11], [-.12, .62, .08]];
  const z0 = (x, y) => Math.sqrt(Math.max(0, 1.2544 - x * x - y * y));
  return {
    eyes, eyeR: .19, noNose: true, mouth: { y: -.2, w: .17 }, fur: { len: .03, freq: 1.6, smooth: true }, iris: okl(.42, .06, 60), onlyHead: true, size: 1.0, glow: true,
    // まるい月。クレーターは浅いくぼみとして彫る
    head: { f: (x, y, z) => { let d = sph(x, y, z, 0, 0, 0, 1.12); if (z > 0) for (const p of K) d = smax(d, -sph(x, y, z, p[0] * 1.06, p[1] * 1.06, z0(p[0], p[1]) * 1.06, p[2] * 1.02), .07); return d; }, lo: [-1.35, -1.35, -1.35], hi: [1.35, 1.35, 1.35], cell: .078, paint: (x, y, z) => { let s = 0; for (const p of K) s = Math.max(s, z > 0 ? sstep(p[2] * 1.05, p[2] * .6, Math.hypot(x - p[0], y - p[1])) : 0); return [...mix3(base, cr, s), .5, cheek(x, y, z, .72, -.1, .22)]; } },
  };
};
// ---------------- もりのぬし（おおじか） ----------------
SPECIES.nushi = () => {
  const base = okl(.52, .07, 52), bel = okl(.90, .035, 80), dk = okl(.36, .045, 45), eyes = [.255, .56], ant = okl(.66, .055, 65), moss = okl(.62, .11, 130);
  const T = [[.16, .98, -.02, .34, 1.35, -.1, .085, .07], [.34, 1.35, -.1, .74, 1.7, -.12, .07, .06], [.74, 1.7, -.12, 1.0, 2.15, -.06, .06, .044], [.34, 1.35, -.1, .3, 1.8, .04, .06, .044], [.74, 1.7, -.12, .66, 2.2, -.02, .055, .042], [.88, 1.92, -.1, 1.32, 2.05, -.04, .05, .040], [.5, 1.5, -.1, .92, 1.42, .06, .05, .040]];
  const d = deer({ base, bel, spot: base, dark: dk, inn: okl(.80, .04, 55) });
  return { ...d, eyes, fur: { len: .1, freq: 1.5 }, size: 1.75, nose: { y: .37, w: .085, h: .06, col: okl(.24, .02, 30) },
    extra: { f: (x, y, z) => { let q = 9; const a = Math.abs(x); for (const t of T) q = smin(q, cap(a, y, z, ...t), .05); return q; }, lo: [-1.5, .85, -.3], hi: [1.5, 2.36, .25], cell: .036, paint: (x, y, z, nx, ny) => { const m = sstep(.2, .8, ny + .25 * Math.sin(x * 9) * Math.sin(y * 7)); return [...mix3(ant, moss, m * .9), .3 + m * 1.1, 0]; } },
    body: { ...d.body, f: bodyF(.52, .52, .48, .4), lo: [-.84, -.2, -.78], hi: [.84, 1.4, .8], paint: (x, y, z) => { const m = z > 0 ? sstep(1.15, .8, Math.hypot(x / .33, (y - .8) / .4)) : 0; return [...mix3(base, bel, m), 1 + 1.3 * m, 0]; } } };
};
