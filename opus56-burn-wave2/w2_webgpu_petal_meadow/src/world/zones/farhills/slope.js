// 小区画E：姫の丘の南と東の斜面「茶席へ登る花の坂」。踏み分け道が丘を巻き、段の花畑・低い石垣・木立・見晴らしの腰掛けをつなぐ
import { V, Q, TAU, spline } from '../../../core/math.js';
import { F } from './parts.js';
import { ID, obj, put, band, level, offset, along, resample, yawTo } from './util.js';
import { LEAF, BLOOM, AUTUMN, FLW, tree, hedge, stoneWall, landmarkTree, roadAt } from './settle.js';
// 主の道：水盤から西へ回り、南面と東面を巻いて頂の石垣の切れ目へ。頂の区画（半径25m）の手前で止める
const MAIN = [[15, 119], [-8, 107], [-34, 91], [-56, 72], [-61, 52], [-48, 39], [-30, 36], [-12, 38], [6, 37], [22, 32], [34, 20], [39, 6], [36, -6], [30, -12.6], [24.6, -14.6]];
const EAST = [[79, 141], [92, 112], [98, 84], [92, 60], [81, 38], [76, 14], [68, -4], [58, -10], [50, 0], [43, 8], [39, 6]];
const PM = spline(MAIN, 8), PE = spline(EAST, 8), LOOK = [-11, 42.6], SEAT = [63, -19], CART = [24.5, 33.6];
export function planSlope(c) {
  for (const P of [PM, PE]) for (const [x, z] of resample(P, 2.1)) if (Math.hypot(x, z) > 32 && Math.hypot(x, z) < 82) c.flat(x, z, 0.7, 5.4); // 浅い切り込みで道の棚をつける
  c.flat(...LOOK, 2.0, 5); c.flat(...SEAT, 2.4, 6); c.road(PM, 1.7); c.road(PE, 1.5); c.clearRound(...LOOK, 1.9); c.clearRound(...SEAT, 2.2); c.clearRound(...CART, 2.3);
}
export function buildSlope(c) {
  const r = c.rng, B = [BLOOM[0], BLOOM[2], BLOOM[1]], mound = (x, z, s, col) => { if (roadAt(c, x, z) > 0.35 + s) put(c, F + 'mound', x, z, { scale: s * r.range(0.85, 1.15), yaw: r() * TAU, tintA: col || r.pick(FLW) }); };
  // 段の花畑2枚と、下を支える低い石垣
  const lo = band(c, 41, 51, 46, 11, { species: [5, 12], width: 1.9 }), l2 = band(c, -20, 65, 44, 10, { species: [3, 1], width: 1.9 }); stoneWall(c, offset(c, resample(lo, 3), -1.4), { h: 0.62, w: 0.5, fix: true }); stoneWall(c, offset(c, resample(l2, 3), -1.4), { h: 0.62, w: 0.5 });
  // 道の山側の土留めと、裾の短い石垣
  const seg = (P, a, b) => P.slice(Math.floor(P.length * a), Math.floor(P.length * b)); stoneWall(c, offset(c, resample(seg(PM, 0.60, 0.80), 2.4), 1.9), { h: 0.55, w: 0.5 }); stoneWall(c, level(c, 84, -8, 30, 3), { h: 0.7, w: 0.5 }); stoneWall(c, level(c, 58, 84, 34, 3), { h: 0.7, w: 0.5, fix: true });
  hedge(c, level(c, -76, 40, 36), { s: 0.7, trees: 0 }); hedge(c, level(c, 98, 28, 34), { s: 0.7, trees: 0 });
  // 木立：桜・金色・緑を数本ずつ
  for (const [kind, cols, s, L] of [['spread', B, 0.80, [[9, 60], [17, 56], [4, 67], [50, 23], [56, 29]]], ['round', AUTUMN, 0.72, [[66, 26], [72, 33], [61, 18.5]]], ['round', LEAF, 0.85, [[-70, 24], [-76, 31], [-66, 14]]], ['round', AUTUMN, 0.9, [[30, 97], [38, 92], [26, 88]]], ['spread', B, 0.9, [[-34, 106], [-44, 100], [-84, 74], [-92, 66]]], ['round', LEAF, 0.95, [[66, 62], [72, 69], [60, 70]]], ['spread', B, 0.85, [[92, -4], [99, -12], [104, 8]]], ['spire_tree', LEAF, 0.7, [[103, 96], [105, 86], [104, 76], [87, 124]]], ['round', LEAF, 0.9, [[-100, 100], [-94, 110], [112, 52], [110, -22]]]]) for (const [x, z] of L) if (roadAt(c, x, z) > 2.2) tree(c, kind, x + r.gauss() * 0.6, z + r.gauss() * 0.6, { s, col: r.pick(cols) });
  // 頂から南を見たとき、丘の縁の上へ梢が出る木（頂の区画の外、半径33m以上）
  tree(c, 'spread', 18, 29.5, { s: 1.05, col: BLOOM[0] }); tree(c, 'spread', 23.5, 25.5, { s: 0.85, col: BLOOM[1] }); tree(c, 'round', -20, 28.5, { s: 0.85, col: AUTUMN[0] }); tree(c, 'spread', -26, 24, { s: 0.9, col: BLOOM[2] });
  // 花の茂みと岩：道の縁・石垣の足もと・木の根もとに寄せる
  for (const P of [PM, PE]) along(P, 8.5, (x, z, yaw, i) => { if (Math.hypot(x, z) < 31 || i < 1) return; const s = i % 2 ? 1 : -1, col = r.pick(FLW); for (let k = 0; k < 3; k++) { const q = s * r.range(1.9, 3.4), t = r.range(-1.8, 1.8); mound(x + Math.cos(yaw) * q + Math.sin(yaw) * t, z - Math.sin(yaw) * q + Math.cos(yaw) * t, r.range(0.4, 0.85), col); } if (i % 3 === 0) put(c, r.pick(['rock_a', 'rock_b', 'rock_c']), x - Math.cos(yaw) * s * 2.3, z + Math.sin(yaw) * s * 2.3, { scale: r.range(0.6, 1.2), yaw: r() * TAU, dy: -0.12 }); });
  for (const [x, z] of [[12, 58], [52, 26], [66, 29], [-72, 25], [64, 66], [31, 92], [-39, 103], [96, -8], [58, 40], [30, 60], [-40, 60], [0, 70]]) for (let k = 0; k < 3; k++) mound(x + r.gauss() * 1.9, z + r.gauss() * 1.9, r.range(0.5, 1.0)); for (const [x, z] of [[48, 34], [70, 6], [-52, 28], [-4, 52], [84, 22], [20, 78], [-70, 58]]) for (let k = 0; k < 3; k++) { const a = k * 2.2 + x; if (roadAt(c, x + Math.cos(a) * 1.4 * k, z + Math.sin(a) * 1.4 * k) > 1) put(c, ['rock_a', 'rock_c', 'rock_b'][k], x + Math.cos(a) * 1.4 * k, z + Math.sin(a) * 1.4 * k, { scale: (1.7 - k * 0.45) * r.range(0.8, 1.1), yaw: r() * TAU, dy: -0.2 }); }
  // 急な所の踏み石
  c.kit.define(F + 'step', (m, d) => { m.set({ mat: 'stone', color: [0.80, 0.026, 78] }); m.in(0, -0.32, 0, {}, () => m.box(1.25, 0.42, 0.46, { bevel: d === 2 ? 0.05 : 0 })); if (d === 2) { m.set({ mat: 'leaf', color: [0.60, 0.09, 128] }); m.in(-0.55, 0.05, 0.2, {}, () => m.blob([0.2, 0.07, 0.12], 6, 3, 0.3, 3)); } }, { px: [60, 16] });
  for (const [P, a, b] of [[PM, 0.40, 0.50], [PM, 0.90, 1.0], [PE, 0.68, 0.92]]) along(seg(P, a, b), 0.92, (x, z, yaw) => c.place(F + 'step', { pos: [x + r.gauss() * 0.05, c.h(x, z) + 0.05, z + r.gauss() * 0.05], yaw: yaw + r.gauss() * 0.05, scale: [r.range(0.9, 1.08), 1, r.range(0.9, 1.1)] }));
  // 登り口の花のアーチ、道標、灯、里程標
  const at = (P, t) => { const i = Math.min(P.length - 2, Math.floor(P.length * t)); return [P[i][0], P[i][1], yawTo(P[i], P[i + 1])]; }, side = ([x, z, y], q) => [x + Math.cos(y) * q, z - Math.sin(y) * q]; const a0 = at(PM, 0.05); obj(c, F + 'arbor', 'slope_arbor', 'prop', '花の坂の入口のアーチ', a0[0], a0[1], { yaw: a0[2], dy: -0.05 }); obj(c, F + 'signpost', 'slope_sign', 'prop', '頂の茶席への道標', ...side(a0, 3.0), { yaw: 0.5 }); { const e = at(PE, 0.04); obj(c, F + 'signpost', 'slope_sign_e', 'prop', '東の坂の道標', ...side(e, -1.9), { yaw: 2.2 }); }
  [[PM, 0.24, 1.7], [PM, 0.55, -1.7], [PE, 0.50, 1.6], [PE, 0.95, -1.7]].forEach(([P, t, q], i) => { const p = at(P, t), s = side(p, q); obj(c, 'lamp_post', `slope_lamp${i + 1}`, 'lamp', '花の坂の灯', ...s, { yaw: p[2], interact: 'light' }); }); for (const [P, t] of [[PM, 0.33], [PE, 0.36]]) { const p = at(P, t); put(c, F + 'milestone', ...side(p, 1.5), { yaw: p[2], lean: 0.3 }); }
  // 見晴らしの腰掛け2か所（南の丘を望む席、村を望む桜の席）
  obj(c, F + 'bench', 'slope_seat_s', 'prop', '南の丘を望む腰掛け', ...LOOK, { yaw: 0.05, interact: 'sit' }); put(c, 'pot_flower', LOOK[0] + 1.4, LOOK[1], { tintA: FLW[1], lean: 0 }); put(c, 'pot_flower', LOOK[0] - 1.4, LOOK[1], { tintA: FLW[4 % FLW.length], lean: 0 });
  obj(c, F + 'bench', 'slope_seat_n', 'prop', '村を望む桜の腰掛け', ...SEAT, { yaw: Math.PI + 0.1, interact: 'sit' }); landmarkTree(c, 'slope_cherry', '坂の途中の桜', 'spread', SEAT[0] - 3.4, SEAT[1] + 3.0, 1.05, BLOOM[0]); c.place(F + 'hat', { pos: [SEAT[0] + 0.5, c.h(...SEAT) + 0.48, SEAT[1]], yaw: 1 });
  // 物語：茶会へ花を運ぶ途中。手押し車を道端に止め、籠を抱えて登った跡が花びらで頂へ続く
  const cy = yawTo([22, 32], [34, 20]); obj(c, F + 'cart_flower', 'slope_cart', 'prop', '茶会へ花を運ぶ手押し車', ...CART, { yaw: cy + Math.PI / 2, quat: undefined, interact: 'pick' }); for (const [a, b, o] of [[2.0, 0.9, { tintA: FLW[0] }], [2.5, 0.1, { tintA: FLW[3] }], [-1.9, 1.0, { tintA: FLW[1] }]]) put(c, F + 'basket_flower', CART[0] + a, CART[1] + b, { scale: 1.2, yaw: r() * 6, ...o }); put(c, 'crate_flower', CART[0] - 2.4, CART[1] - 0.2, { yaw: 0.6, tintA: FLW[2], scale: 1.1 });
  for (const [t, s] of [[0.70, 0.8], [0.745, 0.6], [0.79, 0.7], [0.835, 0.5], [0.88, 0.6], [0.925, 0.45], [0.965, 0.5]]) { const p = at(PM, t); put(c, F + 'spill', p[0] + r.gauss() * 0.2, p[1] + r.gauss() * 0.2, { scale: s, yaw: r() * 6, tintA: r.pick(FLW), lean: 1, dy: 0.02 }); }
}
