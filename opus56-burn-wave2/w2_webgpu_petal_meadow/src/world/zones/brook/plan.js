// 平面計画：道筋・畑の割り付け。座標はすべて [x, z]
import { spline2 } from './util.js';
import { lerp } from '../../../core/math.js';
import { riverZ, riverHalf } from '../../terrain.js';
export const MAIN = [[6, -22], [15, -38], [13, -57], [3, -77], [2, -98], [10, -118], [13, -140], [10, -160], [3, -182], [2, -204], [7, -222], [10, -235]];
export const NORTH = [[10, -263.5], [10.5, -276], [14, -296], [17, -318], [15, -336], [14, -347]];
export const LANE = [[13, -140], [30, -137.5], [55, -131], [85, -127], [112, -124], [140, -131], [175, -146], [215, -163], [258, -174]];
export const RIM = [[14.6, -43], [30, -44.5], [45, -47.5], [54, -54], [56.6, -60], [56.7, -64]]; // 東屋の段の足元で終える
export const ARBOR = [[55, -131], [58, -113], [66, -97], [66.5, -85], [62.5, -74]];
export const LOOP = [[62.5, -74], [64.3, -72.2], [66.4, -69.3], [66.8, -65.6], [64.9, -61.8], [61.2, -59.8], [56.6, -60]]; // 藤棚の道の先：東屋の裏を回って尾根の小径へ
// 川下の外端：東は農園の道（258,-174）（258,-310）へ、西は桟橋へつなぐ
export const EASTS = [[258, -219.3], [262.5, -212], [262.5, -196], [260.5, -184], [258, -174]], EASTN = [[258, -249], [263, -262], [262, -280], [259, -296], [258, -310]];
export const WPIER = { x: -259.4 };
export const CROSS = [[112, -124], [114, -150], [109, -180], [101, -208], [98, -232]];
const bank = (side, off, x0, x1, n) => Array.from({ length: n + 1 }, (_, i) => { const x = lerp(x0, x1, i / n); return [x, riverZ(x) + side * (riverHalf(x) + off(x))]; });
export const SOUTHE = [[9, -231], ...bank(1, (x) => 8 + 1.5 * Math.sin(x / 19), 26, 258, 16)];
export const SOUTHW = [[8, -229], ...bank(1, (x) => 8.5 + 1.5 * Math.sin(x / 17), -8, -258, 16)];
export const NORTHE = [[11, -272], [24, -270.5], [38, -267.8], [52, -266.5], [70, -269], [98, -268], [130, -270], [170, -268], [212, -260], [258, -249]];
export const NORTHW = [[10, -271], [-8, -273], [-32, -281], [-62, -291], [-92, -302], [-112, -306]];
export const zAt = (P, x) => { const S = P._s || (P._s = spline2(P, 8)); for (let i = 0; i < S.length - 1; i++) { const a = S[i], b = S[i + 1]; if ((x - a[0]) * (x - b[0]) <= 0 && a[0] !== b[0]) return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return x < S[0][0] === S[0][0] < S[S.length - 1][0] ? S[0][1] : S[S.length - 1][1]; };
export const xAt = (P, z) => { const S = P._s || (P._s = spline2(P, 8)); for (let i = 0; i < S.length - 1; i++) { const a = S[i], b = S[i + 1]; if ((z - a[1]) * (z - b[1]) <= 0 && a[1] !== b[1]) return lerp(a[0], b[0], (z - a[1]) / (b[1] - a[1])); } return z > S[0][1] ? S[0][0] : S[S.length - 1][0]; };
// 畑：左右の縁 xl(z), xr(z) と、奥・手前の縁 z0(x), z1(x) で囲む。縁は曲げて機械的な格子に見せない
const SP = { lav: [3], pink: [5, 12], gold: [9, 10], daisy: [1, 4], nemo: [8], wine: [13, 5], sun: [6, 14], poppy: [2, 1], cosmos: [7, 11], phlox: [11, 12], blue: [4, 8], cream: [12, 1] };
export const cell = (xl, xr, z0, z1, sp, o = {}) => { const f = (v) => (typeof v === 'function' ? v : () => v), [L, R, A, B] = [xl, xr, z0, z1].map(f), P = [], n = 4; const zm = (x, t) => lerp(A(x), B(x), t), side = (F, t) => { let x = F(-150); for (let k = 0; k < 3; k++) x = F(zm(x, t)); return [x, zm(x, t)]; }; for (let i = 0; i <= n; i++) P.push(side(L, i / n)); for (let i = 1; i < n; i++) { const a = side(L, 1), b = side(R, 1), x = lerp(a[0], b[0], i / n); P.push([x, B(x)]); } for (let i = n; i >= 0; i--) P.push(side(R, i / n)); for (let i = n - 1; i > 0; i--) { const a = side(L, 0), b = side(R, 0), x = lerp(a[0], b[0], i / n); P.push([x, A(x)]); } return { P, sp: SP[sp], ...o }; };
export function fields(r) {
  const w = (a, k) => (z) => a + 2.2 * Math.sin(z / 23 + k), lane = (o) => (x) => zAt(LANE, x) + o, road = (o) => (z) => xAt(MAIN, z) + o, cr = (o) => (z) => xAt(CROSS, z) + o, sb = (o) => (x) => zAt(SOUTHE, x) + o, up = (o) => (x) => -84 + 4 * Math.sin(x / 27) + o, mid = (o) => (x) => -181 + 5 * Math.sin(x / 31) + o, F = [];
  // 丘の東の斜面（小径の南側）
  F.push(cell(w(90, 0), w(116, 1), -44, up(1.8), 'cream', { a: 0.2 }), cell(w(120, 1), w(149, 2), -40, up(1.8), 'lav', { a: 1.45 }), cell(w(153, 2), w(181, 3), -40, up(1.8), 'pink', { a: 0.15 }), cell(w(222, 4), w(254, 5), -40, up(1.8), 'gold', { a: 1.2 }));
  F.push(cell(w(84, 3), w(108, 1), up(-2), lane(5), 'nemo', { a: 0.35 }), cell(w(112, 1), w(145, 2), up(-2), lane(5.5), 'wine', { a: 1.3 }), cell(w(149, 2), w(181, 3), up(-2), -113, 'daisy', { a: 0.1 }), cell(w(185, 3), w(218, 4), up(-2), lane(8), 'sun', { a: 1.5 }), cell(w(222, 4), w(254, 5), up(-2), lane(8), 'phlox', { a: 0.4 }));
  // 小径と川の間
  F.push(cell(w(31, 0), w(52, 1), -146, mid(1.6), 'cosmos', { a: 1.42 }), cell(w(56, 1), w(80, 2), lane(-5), mid(1.6), 'gold', { a: 0.12 }), cell(w(84, 2), cr(-4), -153, mid(1.6), 'pink', { a: 1.3 }));
  F.push(cell(w(24, 0), w(48, 1), mid(-2), sb(9), 'lav', { a: 0.08 }), cell(w(52, 1), w(74, 2), mid(-2), sb(7), 'cream', { a: 1.5 }), cell(w(78, 2), cr(-4), mid(-2), sb(8), 'blue', { a: 0.2 }));
  F.push(cell(cr(4.5), w(150, 3), lane(-5), mid(1.6), 'phlox', { a: 0.3 }), cell(w(154, 3), w(188, 4), lane(-5), mid(1.6), 'lav', { a: 1.25 }), cell(w(192, 4), w(219, 5), lane(-6), mid(-14), 'poppy', { a: 0.35 }));
  F.push(cell(cr(4.5), w(142, 3), mid(-2), sb(9), 'sun', { a: 1.5 }), cell(w(146, 3), w(176, 4), mid(-2), sb(8), 'daisy', { a: 0.1 }), cell(w(223, 4), w(255, 5), lane(-6), sb(7), 'cosmos', { a: 1.35 }));
  // 北岸：橋から村へ
  const nn = (o) => (z) => xAt(NORTH, z) + o, ne = (o) => (x) => zAt(NORTHE, x) + o, nw = (o) => (x) => zAt(NORTHW, x) + o; F.push(cell(nn(7), w(43, 1), ne(-6), -292, 'pink', { a: 0.1 }), cell(w(47, 1), w(74, 2), ne(-9), -290, 'nemo', { a: 1.4 }), cell(nn(7), w(40, 1), -296, -317, 'gold', { a: 1.45 }), cell(w(44, 1), w(78, 2), -294, -316, 'lav', { a: 0.15 }), cell(nn(7), w(44, 1), -321, -341, 'wine', { a: 0.1 }));
  F.push(cell(w(-32, 0), nn(-7), nw(-5), -300, 'daisy', { a: 0.3 }), cell(w(-36, 0), nn(-7), -304, -322, 'phlox', { a: 1.3 }), cell(w(-24, 1), nn(-7), -326, -342, 'cream', { a: 0.1 }));
  F.push(cell(w(116, 1), w(146, 2), ne(-6), -306, 'cosmos', { a: 0.2 }), cell(w(150, 2), w(184, 3), ne(-6), -304, 'blue', { a: 1.4 }), cell(w(190, 3), w(226, 4), ne(-6), -300, 'pink', { a: 0.2 }));
  // 川下の南岸
  const sw = (o) => (x) => zAt(SOUTHW, x) + o; F.push(cell(w(-66, 0), w(-34, 1), -229, sw(6), 'blue', { a: 0.3 }), cell(w(-104, 1), w(-70, 2), -229, sw(6), 'cream', { a: 1.3 }), cell(w(-146, 2), w(-108, 3), -231, sw(6), 'pink', { a: 0.2 }));
  return F.map((f) => ({ poly: f.P, o: { angle: f.a + r.range(-0.06, 0.06), width: r.range(1.5, 2.1), species: f.sp, gap: r.range(0.18, 0.30) } }));
}
