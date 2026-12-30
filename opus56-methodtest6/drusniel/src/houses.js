import { COTTAGE } from './house.js';
import { variant } from './surface/recipes.js';

// Other houses are the same parts with other data. Nothing below is a new part.
const row = (n, x0, step, o) => Array.from({ length: n }, (_, i) => ({ kind: 'window', x: x0 + i * step, ...o }));

/** 港町の町家：赤い下見板、二階建て、妻入り。 */
const QUAY = {
  seed: 23, size: { w: 9.0, d: 7.0, eave: 6.1 }, base: 0.5, walls: 'boards', gable: 'boards', battens: false,
  surfaces: { boards: variant('board-lap', { seed: 74, shape: { paintColour: '0.415 0.130 27', paintBody: 0.55, peel: 0.06, boardVariation: 0.8 }, weather: { edgeWear: 0.12, dirt: 0.3, streak: 0.25 } }), tile: variant('roof-beaver', { seed: 43, shape: { dark: '0.36 0.05 35', middle: '0.45 0.075 38', light: '0.53 0.080 42' } }) },
  roof: { pitch: 50, over: 0.40, verge: 0.34, sag: 0.06, sweep: 0.06 },
  colours: { shutters: '0.40 0.06 160', door: '0.38 0.055 160', frames: '0.90 0.018 88', barge: '0.88 0.018 88', wall: null, boards: null },
  front: [...row(3, 1.2, 2.8, { y: 1.25, w: 1.05, h: 1.45 }), ...row(3, 1.2, 2.8, { y: 4.0, w: 1.05, h: 1.45 })],
  right: [{ kind: 'window', x: 0.8, y: 1.25, w: 1.25, h: 1.5, box: true }, { kind: 'door', x: 2.95, y: 0.5, w: 1.1, h: 2.2, hood: true }, { kind: 'window', x: 4.95, y: 1.25, w: 1.25, h: 1.5, box: true }, ...row(3, 0.8, 2.08, { y: 4.05, w: 1.25, h: 1.45 })],
  back: [], left: [], attic: { w: 1.1, h: 1.2, y: 0.8 }, chimney: { x: -1.9, z: -0.9, rise: 0.8 }, annex: null, lit: 0, snow: 0.2
};

/** 黄土の漆喰と桟瓦の家。広場（b7）の並びに置く想定。 */
const OCHRE = { ...COTTAGE, seed: 31, size: { w: 7.4, d: 5.4, eave: 5.2 }, gable: 'plaster',
  surfaces: { plaster: 'plaster-ochre', tile: 'roof-pantile' }, roof: { pitch: 36, over: 0.40, verge: 0.24, sag: 0.05, sweep: 0.05 },
  colours: { ...COTTAGE.colours, shutters: '0.46 0.070 160', door: '0.40 0.070 45' },
  front: [{ kind: 'window', x: 1.0, y: 1.22, w: 1.0, h: 1.2, shutters: true }, { kind: 'door', x: 3.18, y: 0.42, w: 1.04, h: 2.05 }, { kind: 'window', x: 5.4, y: 1.22, w: 1.0, h: 1.2, shutters: true }, ...row(3, 1.0, 2.2, { y: 3.45, w: 1.0, h: 1.2, shutters: true })],
  right: row(2, 1.05, 2.35, { y: 3.45, w: 0.95, h: 1.2, shutters: true }), attic: null, annex: null, chimney: { x: 1.9, z: -0.7, rise: 0.7 } };

/** 宮殿の離れ：真珠のうろこ瓦と桜貝の漆喰。 */
const PEARL = { ...COTTAGE, seed: 37, size: { w: 6.2, d: 4.6, eave: 3.9 }, gable: 'plaster',
  surfaces: { plaster: 'plaster-pearl', tile: 'roof-pearl', stone: variant('plaster-stone', { shape: { base: '0.80 0.030 200', shade: '0.70 0.040 220', pale: '0.90 0.020 90' }, weather: { lichen: 0, dirt: 0.25 } }) },
  roof: { pitch: 58, over: 0.36, verge: 0.22, sag: 0, sweep: 0.16 },
  colours: { shutters: '0.72 0.075 340', door: '0.60 0.080 210', frames: '0.95 0.020 85', barge: '0.86 0.085 88', wall: null, boards: null },
  front: [{ kind: 'window', x: 0.85, y: 1.35, w: 0.95, h: 1.5, box: { blooms: ['0.72 0.17 10', '0.82 0.10 330', '0.90 0.06 90'] } }, { kind: 'door', x: 2.58, y: 0.42, w: 1.04, h: 2.3 }, { kind: 'window', x: 4.4, y: 1.35, w: 0.95, h: 1.5, box: { blooms: ['0.72 0.17 10', '0.82 0.10 330', '0.90 0.06 90'] } }],
  right: [{ kind: 'window', x: 1.82, y: 1.35, w: 0.95, h: 1.5 }], attic: null, annex: null, chimney: null };

/** 広場（b7）の三階建て：生成りの漆喰、青い鎧戸、桟瓦。 */
const SQUARE = { ...OCHRE, seed: 53, size: { w: 7.6, d: 7.0, eave: 8.3 }, surfaces: { plaster: variant('plaster-lime', { seed: 98, shape: { base: '0.88 0.050 84', shade: '0.82 0.058 76', pale: '0.93 0.034 88' } }), tile: 'roof-pantile' },
  colours: { ...COTTAGE.colours, shutters: '0.55 0.080 238', door: '0.42 0.070 150' }, roof: { ...OCHRE.roof, pitch: 38 }, lit: 0.9,
  front: [{ kind: 'window', x: 1.0, y: 1.3, w: 1.05, h: 1.25 }, { kind: 'door', x: 3.25, y: 0.42, w: 1.1, h: 2.15 }, { kind: 'window', x: 5.55, y: 1.3, w: 1.05, h: 1.25 }, ...[3.9, 6.45].flatMap((y) => row(3, 1.0, 2.28, { y, w: 1.0, h: 1.25, shutters: true, box: y < 4 }))],
  right: [1.3, 3.9, 6.45].flatMap((y) => row(3, 0.9, 2.05, { y, w: 0.95, h: 1.2 })) };

export const HOUSES = { cottage: COTTAGE, quay: QUAY, ochre: OCHRE, pearl: PEARL, square: SQUARE };
