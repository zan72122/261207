import { ell, box, tor, cap, lock, mirror, hex, mesh, field } from '../sdf.mjs';
const { sin, cos, PI, hypot, atan2, abs, max, min } = Math, D = PI / 180;
const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const HC = [0, .268, .004], HR = [.275, .27, .262];
const SKIN = hex(0xffe3d2), BLUSH = hex(0xff9d98);

export const headPrims = () => {
  const skin = (x, y, z) => { // 頬の赤み・鼻先・耳
    let c = SKIN; const d = hypot((abs(x) - .172) / 1.25, (y - .135) * 1.25, (z - .2) * .6); c = mixc(c, BLUSH, .62 * (1 - sm(.012, .075, d))); c = mixc(c, BLUSH, .35 * (1 - sm(.004, .022, hypot(x, y - .152, z - .272)))); return mixc(c, hex(0xf7b9a4), .5 * sm(.27, .3, abs(x)) * (1 - sm(.3, .34, y))); };
  return [
    ell(HC, HR, { tex: skin }),
    ...mirror(ell([.09, .148, .108], [.15, .124, .14], { k: .12, tex: skin })),
    ell([0, .046, .128], [.07, .058, .08], { k: .1, tex: skin }),
    ell([0, .153, .262], [.018, .014, .017], { k: .028, tex: skin }),
    ...mirror(ell([.283, .2, -.012], [.03, .052, .04], { k: .018, tex: skin, rot: [0, 18, -8] })),
    ...mirror(ell([.306, .2, .004], [.014, .032, .022], { op: 's', k: .014, col: hex(0xf3ab9a), kc: .01 })),
    cap([0, -.09, -.006], [0, .07, -.004], .052, .056, { k: .04, tex: skin }),
  ];
};
// 顔の表面に沿う貼り付け面（目・口・まゆ）。x-y の矩形を正面から投影する。
export function facePatch(F, x0, x1, y0, y1, n = 16) {
  const pos = [], nor = [], col = [], idx = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * j / n; let z = .42; for (let k = 0; k < 60; k++) { const d = F.dist(x, y, z); if (d < .0004) break; z -= d * .8; if (z < 0) break; }
    const e = .012, g = [F.dist(x + e, y, z) - F.dist(x - e, y, z), F.dist(x, y + e, z) - F.dist(x, y - e, z), F.dist(x, y, z + e) - F.dist(x, y, z - e)], l = hypot(...g), N = g.map(v => v / l);
    pos.push(x + N[0] * .0022, y + N[1] * .0022, z + N[2] * .0022); nor.push(...N); col.push(i / n, j / n, 0, 1);
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  return { pos, nor, col, idx };
}

export const handPrims = () => { // 本人の左手。指先は -y、手のひらは内側（-x）
  const c = SKIN, k = .012, tip = hex(0xffb8a6), tex = (x, y) => mixc(c, tip, .55 * sm(-.06, -.09, y));
  const f = (z, l, a) => cap([.0, -.045, z], [-.006, -.045 - l, z + a], .0135, .0115, { k, tex });
  return [cap([0, .012, 0], [0, -.02, 0], .021, .024, { tex }), ell([0, -.034, .002], [.019, .032, .03], { k: .02, tex }), f(.022, .034, .006), f(.0075, .04, .002), f(-.007, .037, -.002), f(-.021, .029, -.007), cap([-.006, -.022, .022], [-.016, -.05, .045], .0135, .0115, { k: .014, tex })];
};

// ---- 髪。頭の殻の上の点を (方位, 仰角, 浮き) で指定する ----
const sh = (az, el, off = 0) => { const a = az * D, e = el * D; return [HC[0] + sin(a) * cos(e) * (HR[0] + off), HC[1] + sin(e) * (HR[1] + off), HC[2] + cos(a) * cos(e) * (HR[2] + off)]; };
const strand = (pts, rad, o) => lock(pts.map(p => sh(...p)), rad, o);
const HAIRS = {
  A: { base: hex(0x8a4a2f), light: hex(0xd98a55), dark: hex(0x5e2c20) },
  B: { base: hex(0xe9a94a), light: hex(0xffdd8c), dark: hex(0xb8702c) },
  C: { base: hex(0x8f77c9), light: hex(0xd2bdf6), dark: hex(0x5c4696) },
};
export const hairColors = HAIRS;
const hairTex = pal => (x, y, z) => { // 房の筋と、上から下への色の移ろい
  const a = atan2(x, z), n = .5 + .5 * sin(a * 22 + 3 * sin(y * 7) + 1.6 * sin(a * 9)), m = .5 + .5 * sin(a * 13 - y * 6);
  let c = mixc(pal.base, pal.light, .16 * n + .1 * m + .1 * sm(.3, .55, y)); return mixc(c, pal.dark, .22 * (1 - n) + .32 * (1 - sm(.0, .26, y))); };
const skull = (tex, lowY = .03, up = 0) => [ // 頭全体をおおう下地。顔と首の前は開ける
  ell([0, .285, -.014], [.303, .284, .282], { tex }), up ? ell([0, .2, -.07], [.262, .15, .2], { k: .08, tex }) : ell([0, .17, -.1], [.262, .2, .2], { k: .08, tex }),
  ell([0, .115, .235], [.262, .265, .25], { op: 's', k: .02 }), box([0, lowY - .2, 0], [.5, .2, .5], .02, { op: 's', k: .03 }),
];
const bangs = (tex, part) => {
  const S = (p, r, o) => strand(p, r, { tex, k: .013, ...o }), out = [];
  // 分け目から左右へ流れる前髪。大きい房→細い房の順に重ねる
  for (const s of [-1, 1]) {
    const P = part, g = (a) => P + s * a;
    out.push(S([[P, 74, .012], [g(26), 58, .034], [g(48), 36, .04], [s * 62, 12, .036], [s * 68, -14, .03], [s * 66, -34, .034]], [.03, .058, .06, .05, .036, .004]));
    out.push(S([[P, 70, .02], [g(16), 53, .042], [g(32), 34, .046], [s * 47, 16, .038], [s * 54, 3, .028]], [.03, .052, .054, .04, .004]));
    out.push(S([[P, 66, .026], [g(7), 50, .045], [g(16), 33, .046], [s * 27, 18, .036], [s * 34, 8, .022]], [.028, .044, .045, .032, .004]));
    out.push(S([[P, 80, .01], [g(50), 62, .024], [g(82), 38, .028], [s * 90, 8, .026], [s * 92, -20, .022]], [.03, .06, .066, .058, .02]));
  }
  out.push(S([[part, 66, .03], [part - 5, 47, .05], [part - 9, 30, .046], [part - 14, 16, .03], [part - 20, 9, .02]], [.024, .036, .035, .024, .003]));
  return out;
};
export function hairPrims(id) {
  const pal = HAIRS[id], tex = hairTex(pal), S = (p, r, o) => strand(p, r, { tex, k: .014, ...o });
  if (id === 'A') { // 長いウェーブ、ハーフアップ
    const out = [...skull(tex, .02), ...bangs(tex, 14)];
    for (const s of [-1, 1]) {
      // 側頭からうしろへ編み上げる三つ編み
      for (let i = 0; i < 9; i++) { const u = i / 8, az = s * (70 + 108 * u), el = 30 - 6 * u; const p = sh(az, el + (i % 2 ? 4.5 : -4.5), .034); out.push(ell(p, [.036, .03, .036], { tex, k: .008, rot: [0, az, (i % 2 ? 1 : -1) * 28 * s] })); }
      out.push(S([[s * 74, 6, .03], [s * 80, -14, .038], [s * 78, -34, .06], [s * 70, -50, .12], [s * 78, -60, .2]], [.036, .044, .042, .032, .004]));
    }
    for (let i = 0; i < 9; i++) { const az = 100 + i * 20; out.push(S([[az, 58, .012], [az, 26, .026], [az + 3, -4, .024], [az, -24, .012]], [.03, .046, .046, .02])); }
    return out;
  }
  if (id === 'B') { // 高い位置のツインテール（結び目まで。房は揺れる側で作る）
    const out = [...skull(tex, .07, 1), ...bangs(tex, -6)];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 8; i++) { const az = s * (52 + i * 17), e0 = 6 - i * 5; out.push(S([[az, e0 - 14 + (i < 2 ? 20 : 0), .008], [az * .92 + s * 8, e0 + 14, .026], [s * (92 + (i - 3) * 5), 30, .036], [s * 98, 34, .05]], [.026, .043, .04, .024])); }
      out.push(ell(sh(s * 98, 34, .05), [.05, .05, .05], { tex, k: .03 }));
      out.push(S([[s * 66, 8, .026], [s * 70, -10, .034], [s * 67, -30, .046], [s * 62, -46, .07]], [.03, .034, .026, .003]));
    }
    for (let i = 0; i < 7; i++) { const az = 180 + (i - 3) * 7; out.push(S([[180, 86, .01], [az, 40, .024], [az, 0, .024], [az, -30, .014]], [.02, .036, .036, .02])); }
    return out;
  }
  // C：編み込みの冠と大きなおだんご
  const out = [...skull(tex, .07, 1), ...bangs(tex, 20)];
  for (let i = 0; i < 22; i++) { const u = i / 22, az = 360 * u, el = 44 + 10 * cos((az - 180) * D); const p = sh(az, el + (i % 2 ? 4.6 : -4.6), .036); out.push(ell(p, [.05, .034, .04], { tex, k: .009, rot: [0, az, (i % 2 ? 1 : -1) * 26] })); }
  const b = [0, .575, -.115]; out.push(ell(b, [.118, .108, .118], { tex, k: .02 }));
  for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7, p = t => { const w = a + t * 2.1, e = -.9 + t * 1.9; return [b[0] + sin(w) * cos(e) * .115, b[1] + sin(e) * .112, b[2] + cos(w) * cos(e) * .115]; }; out.push(lock([p(0), p(.33), p(.66), p(1)], [.028, .044, .04, .014], { tex, k: .01 })); }
  for (let i = 0; i < 11; i++) { const az = 90 + i * 18; out.push(S([[az, -34 + abs(i - 5) * 1.6, -.012], [az, -10, .016], [az, 16, .026], [az, 36, .03]], [.012, .036, .044, .03])); }
  for (const s of [-1, 1]) out.push(S([[s * 70, 10, .03], [s * 76, -10, .04], [s * 74, -30, .045], [s * 68, -46, .06], [s * 80, -54, .09]], [.03, .032, .03, .02, .003]));
  return out;
}

// ---- 飾り ----
const GOLD = hex(0xffd27a), PEARL = hex(0xfff4ea);
export function tiaraPrims(gem = hex(0xff5f8f)) { // ティアラ：つたと宝石
  const out = [], arc = (el, off, r, a0, a1, n = 18) => lock([...Array(n + 1)].map((_, i) => sh(a0 + (a1 - a0) * i / n, el + 7 * cos((a0 + (a1 - a0) * i / n) * D * 1.6) - 4, off)), Array(n + 1).fill(r), { col: GOLD, k: .006 });
  out.push(arc(57, .088, .0095, -80, 80), arc(62, .09, .0065, -70, 70));
  for (let i = -3; i <= 3; i++) {
    const az = i * 17, h = .11 - abs(i) * .02, b = sh(az, 59 + 7 * cos(az * D * 1.6) - 4, .088), up = [sin(az * D) * .25, 1, cos(az * D) * .1], t = b.map((v, j) => v + up[j] * h);
    out.push(cap(b, t, .008, .005, { col: GOLD, k: .008 })); out.push(ell(t, i ? .0125 : .02, { col: i ? PEARL : gem, k: .003, kc: .002 }));
    if (i > -3) { const a2 = az - 8.5, c = sh(a2, 59 + 7 * cos(a2 * D * 1.6) - 4, .088), q = c.map((v, j) => v + up[j] * h * .62); out.push(lock([b, b.map((v, j) => (v + q[j]) / 2 + (j === 1 ? .012 : 0)), q, c], [.005, .005, .006, .005], { col: GOLD, k: .006 })); out.push(ell(q, .009, { col: i % 2 ? gem : PEARL, k: .002, kc: .002 })); }
  }
  return out;
}
export function bowPrims(c1, c2) { // 大きなリボン。中心が原点、正面が +z
  const tex = (x, y) => mixc(c1, c2, .5 + .5 * sin(y * 90)) , t2 = (x, y, z) => mixc(c1, c2, sm(.02, .075, z) * .5 + sm(.09, .15, abs(x)) * .35);
  return [...mirror(ell([.085, .012, 0], [.082, .062, .038], { tex: t2, rot: [0, 0, 14], k: .02 })), ...mirror(ell([.098, .014, .036], [.05, .03, .022], { op: 's', k: .025, rot: [0, 0, 14] })), ...mirror(lock([[.012, -.01, .0], [.05, -.06, .012], [.07, -.12, .004], [.1, -.155, .02]], [.016, .026, .03, .022], { k: .016, tex: t2 })), ell([0, 0, .012], [.027, .03, .03], { col: c1, k: .008 })];
}
export function blossomPrims(c1, c2, eye, n = 5) { // 小花。正面が +z、直径およそ .1
  const o = []; for (let i = 0; i < n; i++) { const a = i * 2 * PI / n, tx = (x, y) => mixc(c2, c1, sm(.008, .036, hypot(x, y))); o.push(ell([sin(a) * .03, cos(a) * .03, .004], [.023, .023, .011], { k: .006, tex: tx, rot: [0, 0, 0] })); } o.push(ell([0, 0, .011], [.0125, .0125, .009], { col: eye, k: .004, kc: .003 })); return o;
}

// ---- 靴。足首が原点、素足の裏が y=-.065、つま先は +z ----
export const SHOES = {
  A: { lift: .02 }, B: { lift: .042 }, C: { lift: .062 },
};
export function shoePrims(id) {
  const L = SHOES[id].lift, g = -.065 - L;
  if (id === 'A') { const c = hex(0xff7fa6), d = hex(0xffc3d3), sk = SKIN; // バレエ靴＋小さなかかと
    return [cap([0, .02, 0], [0, -.04, -.004], .036, .036, { col: sk }), ell([0, -.052, .05], [.043, .035, .082], { col: c, k: .02 }), ell([0, -.052, -.018], [.04, .037, .042], { col: c, k: .02 }), ell([0, -.012, .03], [.03, .028, .052], { op: 's', col: sk, k: .012, kc: .004 }), ell([0, -.038, .028], [.029, .022, .046], { col: sk, k: .006 }), cap([0, -.075, -.03], [0, g + .008, -.03], .024, .02, { col: hex(0xe05a86), k: .012 }), ell([0, g + .012, .06], [.041, .012, .062], { col: hex(0xe05a86), k: .008 }), box([0, g - .05, 0], [.2, .05, .3], .001, { op: 's' }),
      ...mirror(ell([.017, -.022, .098], [.017, .011, .01], { col: d, k: .003, rot: [30, 0, 20] })), ell([0, -.021, .101], .0085, { col: GOLD, k: .002 }), tor([0, -.004, -.004], .037, .006, { col: d, k: .004, rot: [10, 0, 0] })]; }
  if (id === 'B') { const c = hex(0xfff6ee), d = hex(0x4fb2ea); // 厚底ブーツ
    return [cap([0, .085, -.004], [0, -.03, -.006], .046, .043, { col: c }), ell([0, -.052, .046], [.05, .046, .086], { col: c, k: .03 }), ell([0, -.052, -.018], [.047, .045, .048], { col: c, k: .02 }), tor([0, .086, -.004], .044, .015, { col: d, k: .006 }), box([0, g + .022, .028], [.053, .022, .098], .02, { col: d, k: .006 }), box([0, g - .05, 0], [.2, .05, .3], .001, { op: 's' }),
      ...[0, 1, 2].flatMap(i => [cap([-.022, .046 - i * .028, .04 + i * i * .006], [.022, .046 - i * .028, .04 + i * i * .006], .006, .006, { col: d, k: .003 })]), ...mirror(ell([.02, .07, .05], [.02, .014, .01], { col: d, k: .003, rot: [0, 0, 20] })), ell([0, .07, .053], .01, { col: GOLD, k: .002 })]; }
  const c = hex(0xc6b2ff), d = hex(0xf0e6ff); // ガラスの靴：高いかかと
  return [cap([0, .02, 0], [0, -.035, -.004], .034, .034, { col: SKIN }), cap([0, -.045, -.008], [0, g + .036, .068], .036, .03, { col: SKIN, k: .02 }), cap([0, -.05, -.012], [0, g + .03, .07], .038, .032, { col: c, k: .006 }), ell([0, g + .024, .09], [.038, .026, .05], { col: c, k: .02 }), ell([0, -.022, .044], [.026, .034, .052], { op: 's', col: SKIN, k: .01, kc: .004, rot: [32, 0, 0] }), cap([0, -.045, -.004], [0, g + .034, .062], .0285, .024, { col: SKIN, k: .004 }), cap([0, -.066, -.034], [0, g + .006, -.04], .02, .01, { col: d, k: .014 }), box([0, g - .05, 0], [.2, .05, .3], .001, { op: 's' }), ...[...Array(6)].map((_, i) => ell([sin(i * PI / 3) * .013, g + .047 + cos(i * PI / 3) * .013, .1], .0065, { col: d, k: .002 })), ell([0, g + .047, .104], .0075, { col: hex(0xffd0f0), k: .002 })];
}
const lazy = f => { let v; return () => v ??= f(); }, headF = lazy(() => field(headPrims()));
// 名前 → メッシュを作る関数。焼き込みは部品ごとに独立している。
export const TASKS = {
  head: () => mesh(headPrims(), .0165, { aoScale: .6, clipY: -.07 }),
  eyeL: () => facePatch(headF(), .016, .222, .083, .334, 20), mouth: () => facePatch(headF(), -.075, .075, .046, .142, 12),
  hand: () => mesh(handPrims(), .0062, { aoScale: .25 }),
  ...Object.fromEntries([...'ABC'].flatMap(id => [['hair' + id, () => mesh(hairPrims(id), .0142, { aoScale: .55, aoPow: 1.2 })], ['shoe' + id, () => mesh(shoePrims(id), .0072, { aoScale: .3 })]])),
  tiara: () => mesh(tiaraPrims(), .0062, { aoScale: .2 }),
  bow: () => mesh(bowPrims(hex(0x3fa4ea), hex(0xaee3ff)), .0085, { aoScale: .4 }),
  bowP: () => mesh(bowPrims(hex(0xff6f9d), hex(0xffd0dd)), .0095, { aoScale: .4 }),
  bloomV: () => mesh(blossomPrims(hex(0xb990f5), hex(0xf1e4ff), hex(0xffe08a)), .005, { aoScale: .25 }),
  bloomW: () => mesh(blossomPrims(hex(0xfff3f8), hex(0xffc7dd), hex(0xffd36b)), .005, { aoScale: .25 }),
};
