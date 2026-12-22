// 雪のニッチ: 尖頭アーチ + 組紐の透かし彫り(壁から浮き彫り)
import { Sculpt } from './lib/sculpt.mjs'; import { writePack } from './lib/pack.mjs'; import { box, outline, knot, chip } from './lib/parts.mjs';
const S = new Sculpt(); const O = { cx: 0, W: .80, y0: 1.72, top: 2.95 };
S.tube(outline(O, -.12, .125, .13, .02), { k: 0, sub: 1 }); S.tube(outline(O, -.265, .035, .035, .11), { k: .012, sub: 1 }); S.tube(outline(O, .035, .030, .035, .09), { k: .012, sub: 1 });
for (const s of [1, -1]) { const x = s * .90; box(S, [x, 1.78, .04], [.235, .035, .19], .015); box(S, [x, 1.715, .03], [.205, .03, .165]); for (let i = 0; i < 9; i++) box(S, [x + (i - 4) * .044, 1.660, .165], [.014, .026, .022], .008); box(S, [x, 1.62, .02], [.19, .02, .15], .01); box(S, [x, .30, .04], [.24, .32, .19], .03); }
knot(S, { sx: 1.05, sy: .955, w: .060, t: .060, z: .045 });
S.post = (d, x, y, z) => d > .02 || d < -.02 ? d : d + chip(x, y, z, 30, 3) * .004 + chip(x, y, z, 9, 4) * .008;
const { m } = await S.build(+(process.argv[2] || .012), 0, { bounds: [[-1.25, -.05, -.02], [1.25, 3.35, .30]] }); writePack('.cache/niche.bin', { niche: { attrs: { pos: { a: m.pos, n: 3, q: 'f32' }, idx: { a: m.idx, q: 'u32' } } } });
