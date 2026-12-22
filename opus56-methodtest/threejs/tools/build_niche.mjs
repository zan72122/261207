// 雪のニッチ: 尖頭アーチ + 組紐の透かし彫り(壁から浮き彫り)
import { Sculpt } from './lib/sculpt.mjs'; import { writePack } from './lib/pack.mjs'; import { gothic, gLen, vn2 } from './lib/site.mjs';
const S = new Sculpt(); const O = { cx: 0, W: .80, y0: 1.72, top: 2.95 }; const n = 60; const D = .17;
const outline = (o, off, a, b, zc, m = n, s0 = 0, s1 = 1) => Array.from({ length: m + 1 }, (_, i) => { const p = gothic(o, s0 + (s1 - s0) * i / m, off); return [p[0], p[1], zc, a, b]; });
S.tube(outline(O, -.12, .125, .13, .02), { k: 0, sub: 1 }); S.tube(outline(O, -.265, .035, .035, .11), { k: .012, sub: 1 }); S.tube(outline(O, .035, .030, .035, .09), { k: .012, sub: 1 });
// 柱頭と基部
for (const s of [1, -1]) { const x = s * .90; const box = (cx, cy, cz, hx, hy, hz, r) => S.fn([cx, cy, cz], Math.hypot(hx, hy, hz), (px, py, pz) => { const a = Math.abs(px - cx) - hx + r, b = Math.abs(py - cy) - hy + r, c = Math.abs(pz - cz) - hz + r; return Math.min(Math.max(a, b, c), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) - r; }, { k: .010 }); box(x, 1.78, .04, .235, .035, .19, .015); box(x, 1.715, .03, .205, .03, .165, .012); for (let i = 0; i < 9; i++) box(x + (i - 4) * .044, 1.660, .165, .014, .026, .022, .008); box(x, 1.62, .02, .19, .02, .15, .01); box(x, .30, .04, .24, .32, .19, .03); }
// 組紐: 上で輪を作り左右へ下りる2本の帯
const band = (f, w, t) => { const P = []; for (let i = 0; i <= 80; i++) { const u = i / 80; const [x, y, z] = f(u); P.push([x, y, z, w, t]); } S.tube(P, { k: .010, sub: 1 }); };
for (const s of [1, -1]) { band((u) => { const a = u * 1.0; if (a < .42) { const q = a / .42; const ang = -Math.PI * .5 + q * Math.PI * 1.55; return [s * .165 * Math.cos(ang), 2.42 + .165 * Math.sin(ang) * 1.12, .05 + .035 * Math.sin(q * 9) * s]; } const q = (a - .42) / .58; const x0 = -s * .165 * Math.cos(-Math.PI * .5 + Math.PI * 1.55) * -1, y0 = 2.42 + .165 * Math.sin(-Math.PI * .5 + Math.PI * 1.55) * 1.12; return [lerp2(x0, s * -.50, s * -.66, q), lerp2(y0, 2.12, 1.40, q), .05 + .03 * Math.cos(q * 6) * s]; }, .050, .055); band((u) => { const y = 2.26 - u * 1.60; const x = s * (.60 * Math.sin(Math.min(1, u * 1.5) * 1.571) - .30 * Math.max(0, u - .55)); return [x, y, .035 + .03 * Math.sin(u * 8 + s)]; }, .046, .050); }
function lerp2(a, b, c, t) { return (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * c; }
S.tube([[0, 2.26, .05, .05, .05], [0, 2.10, .05, .045, .05]], { k: .02 }); 
S.post = (d, x, y, z) => d > .02 || d < -.02 ? d : d + vn2(x * 30 + z * 17, y * 30, 3) * .004 + vn2(x * 9, y * 9 + z * 5, 4) * .008;
const { m } = await S.build(+(process.argv[2] || .012), 0, { bounds: [[-1.25, -.05, -.02], [1.25, 3.35, .30]] }); writePack('.cache/niche.bin', { niche: { attrs: { pos: { a: m.pos, n: 3, q: 'f32' }, idx: { a: m.idx, q: 'u32' } } } });
