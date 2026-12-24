// 花の塔の規則表。段ごとに「高さ h・足元半径 r0・頂部半径 r1・窓の列 regs・露台 deck・花弁の庇 cup・外階段 stair」を決める。
// 表を書き換えれば別の塔になる（小塔2種も同じ文法で作っている）。
// regs: { type: lancet=尖りアーチ窓 / rose=丸窓 / open=吹き放ち, per: 1面あたりの数, y0,y1: 区画の上下, ys: 窓台, w: 半幅, hh: 高さ }
export const RULES = {
  main: { n: 8, pil: 0.42, buttress: true, crown: 'bloom', stages: [
    { h: 11.0, r0: 8.6, r1: 7.7, regs: [{ type: 'lancet', per: 3, y0: 1.2, y1: 6.6, ys: 2.5, w: 0.52, hh: 3.3 }, { type: 'rose', per: 1, y0: 6.9, y1: 9.2, ys: 7.05, w: 1.0, hh: 2.0 }], deck: 10.5, cup: { n: 16, out: 3.7, up: 2.9, w: 1.95 }, stair: 1.5 },
    { h: 9.6, r0: 6.9, r1: 6.3, regs: [{ type: 'lancet', per: 2, y0: 0.4, y1: 6.7, ys: 1.7, w: 0.62, hh: 4.0 }], deck: 9.1, cup: { n: 14, out: 3.4, up: 2.7, w: 1.9 }, stair: 1.4 },
    { h: 8.6, r0: 5.7, r1: 5.2, regs: [{ type: 'lancet', per: 1, y0: 0.4, y1: 5.7, ys: 1.5, w: 0.74, hh: 3.7 }], deck: 7.8, cup: { n: 12, out: 3.1, up: 2.5, w: 1.85 }, stair: 1.35 },
    { h: 7.8, r0: 4.75, r1: 4.35, regs: [{ type: 'lancet', per: 1, y0: 0.4, y1: 5.1, ys: 1.4, w: 0.66, hh: 3.3 }], deck: 6.8, cup: { n: 12, out: 2.9, up: 2.35, w: 1.62 }, stair: 1.25 },
    { h: 7.0, r0: 3.95, r1: 3.65, regs: [{ type: 'lancet', per: 1, y0: 0.4, y1: 4.4, ys: 1.3, w: 0.56, hh: 2.7 }], deck: 5.9, cup: { n: 10, out: 2.6, up: 2.15, w: 1.68 }, stair: 1.15 },
    { h: 6.2, r0: 3.35, r1: 3.1, regs: [{ type: 'rose', per: 1, y0: 0.4, y1: 3.8, ys: 1.35, w: 0.72, hh: 1.44 }], deck: 5.2, cup: { n: 10, out: 2.4, up: 1.95, w: 1.5 }, stair: 1.1 },
    { h: 5.8, r0: 2.85, r1: 2.7, regs: [{ type: 'open', per: 1, y0: 0.2, y1: 4.9, ys: 0.3, w: 0.78, hh: 3.9 }], deck: 0, cup: null, stair: 0 },
  ] },
  turretA: { n: 6, pil: 0.2, crown: 'bud', stages: [
    { h: 5.4, r0: 2.3, r1: 2.05, regs: [{ type: 'lancet', per: 1, y0: 0.5, y1: 4.2, ys: 1.2, w: 0.5, hh: 2.4 }], deck: 2.95, cup: { n: 9, out: 1.35, up: 1.15, w: 0.98 }, stair: 0 },
    { h: 4.2, r0: 1.75, r1: 1.6, regs: [{ type: 'lancet', per: 1, y0: 0.3, y1: 3.1, ys: 0.8, w: 0.38, hh: 1.9 }], deck: 2.35, cup: { n: 8, out: 1.15, up: 1.0, w: 0.88 }, stair: 0 },
    { h: 3.0, r0: 1.35, r1: 1.28, regs: [{ type: 'open', per: 1, y0: 0.15, y1: 2.6, ys: 0.2, w: 0.42, hh: 2.1 }], deck: 0, cup: null, stair: 0 },
  ], bud: 1.75 },
  turretB: { n: 6, pil: 0.22, crown: 'bud', stages: [
    { h: 4.6, r0: 2.4, r1: 2.15, regs: [{ type: 'lancet', per: 1, y0: 0.5, y1: 3.5, ys: 1.1, w: 0.5, hh: 2.1 }], deck: 3.0, cup: { n: 9, out: 1.3, up: 1.1, w: 1.0 }, stair: 0 },
    { h: 3.0, r0: 1.7, r1: 1.62, regs: [{ type: 'open', per: 1, y0: 0.15, y1: 2.5, ys: 0.2, w: 0.55, hh: 2.1 }], deck: 0, cup: null, stair: 0 },
  ], bud: 2.15 },
};
// 段ごとの色（石 tintA・釉薬 tintB・庇の花弁）。下は生成り、中ほど淡桃、上へ藤色
export const SKIN = [
  { a: [0.87, 0.024, 72], b: [0.80, 0.080, 8], cup: [0.92, 0.055, 15] },
  { a: [0.88, 0.024, 62], b: [0.80, 0.085, 0], cup: [0.90, 0.068, 5] },
  { a: [0.88, 0.024, 52], b: [0.79, 0.085, 350], cup: [0.89, 0.072, 355] },
  { a: [0.88, 0.024, 42], b: [0.78, 0.080, 332], cup: [0.88, 0.070, 340] },
  { a: [0.88, 0.024, 28], b: [0.77, 0.080, 318], cup: [0.87, 0.068, 322] },
  { a: [0.88, 0.024, 12], b: [0.77, 0.080, 308], cup: [0.86, 0.068, 308] },
  { a: [0.89, 0.024, 350], b: [0.80, 0.075, 320], cup: [0.84, 0.08, 340] },
];
