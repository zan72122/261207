// 小区画A：奥中央「礼拝堂の丘」。稜線の白い礼拝堂、並木の参道、婚礼の朝の支度、麓の集落、一本木の丘
import { V, Q, TAU, clamp, lerp, spline } from '../../../core/math.js';
import { PAL, garland } from '../../grammar.js';
import { F } from './parts.js';
import { ID, obj, put, swingAxis, band, level, climb, offset, along, resample, yawTo, tilt, roadD } from './util.js';
import { LEAF, BLOOM, AUTUMN, FLW, fieldEnds, tree, grove, treeRow, hedge, stoneWall, hamlet, cottage, roadAt, landmarkTree } from './settle.js';
import { CH, HL, ROADS } from './plan.js';
export function chapel(c) {
  const y = c.h(CH.x, CH.z), g = c.group({ pos: [CH.x, y, CH.z], yaw: CH.yaw }), id = ID + 'chapel', W = 9.6;
  g.place(F + 'chapel', { pos: [0, 0, 0], sid: id }); g.struct({ id, type: 'building', label: '稜線の白い礼拝堂', position: [0, 18, 1], bounds: [11.5, 40, 36], interact: { point: [0, 1.5, 19], name: 'open' }, collision: { shape: 'box', center: [0, 5, 1], size: [11, 10, 34] } });
  let k = 0; const win = (nm, x, yy, z, yaw, s, col) => { const w = `${id}_win${++k}`, lan = nm === 'lancet'; g.place(F + nm, { pos: [x, yy, z], yaw, scale: s, tintA: col, sid: w }); g.struct({ id: w, type: 'window', position: [x, yy + (lan ? 1.6 * s : 0), z], yaw, bounds: [1.6 * s, (lan ? 3.6 : 2.7) * s, 0.4], interact: { point: [x + Math.sin(yaw) * 0.5, yy + s, z + Math.cos(yaw) * 0.5], name: 'light' } }); };
  const GL = [[0.70, 0.10, 240], [0.76, 0.12, 5], [0.80, 0.11, 88], [0.70, 0.10, 300], [0.74, 0.10, 160]];
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) if (!(s > 0 && i === 3)) win('lancet', s * (W / 2 + 0.06), 2.8, -7.68 + i * 3.84, (s * Math.PI) / 2, 1.2, GL[(i + (s > 0 ? 0 : 2)) % 5]);
  for (const s of [-1, 1]) win('lancet', s * 3.46, 3.2, 13.6, (s * Math.PI) / 2, 1.0, GL[s > 0 ? 1 : 3]); win('gable_rose', 0, 6.0, 17.06, 0, 0.85, GL[1]); for (const a of [-0.8, 0, 0.8]) win('lancet', Math.sin(a) * 4.02, 2.6, -10.8 - Math.cos(a) * 4.02, Math.PI - a, 0.95, GL[2]);
  const door = (n, x, z, yaw, s, col) => { const d = `${id}_door${n}`; const q = Q.rot(Q.yaw(yaw), [-0.54 * s, 0, 0]); g.place('door_frame', { pos: [x, 0.66, z], yaw, scale: s, tintA: [0.84, 0.025, 78], sid: id }); g.place('door_leaf', { pos: [x + q[0], 0.66, z + q[2]], yaw, scale: s, tintA: col, sid: d }); g.struct({ id: d, type: 'door', position: [x, 0.66 + 0.95 * s, z], yaw, bounds: [1.08 * s, 1.95 * s, 0.14], movable: { kind: 'door', axis: [0, 1, 0], pivot: g.toWorld([x + q[0], 0.66, z + q[2]]).map((v) => Math.round(v * 100) / 100), angle: 95 }, interact: { point: [x + Math.sin(yaw), 1.6, z + Math.cos(yaw)], name: 'open' } }); };
  door(1, 0, 17.05, 0, 1.75, [0.56, 0.12, 25]); door(2, W / 2 + 0.05, 3.8, Math.PI / 2, 1.2, [0.55, 0.10, 250]);
  for (const s of [-1, 1]) { const l = `${id}_lamp${s > 0 ? 2 : 1}`; g.place('lamp_wall', { pos: [s * 2.2, 3.0, 17.0], scale: 1.6, sid: l }); g.struct({ id: l, type: 'lamp', position: [s * 2.2, 3.0, 17.5], bounds: [0.5, 1, 0.7], interact: { point: [s * 2.2, 3, 18], name: 'light' } }); }
  const at = (a, b) => { const p = g.toWorld([a, 0, b]); return [p[0], p[2]]; };
  // 境内：花の植え込み・低い石垣・長椅子・蔓
  for (let i = 0; i < 11; i++) { const s = i % 2 ? 1 : -1, z = -9 + Math.floor(i / 2) * 3.84; put(c, F + 'mound', ...at(s * 6.2, z + 1.9), { scale: c.rng.range(0.7, 1.05), yaw: c.rng() * 6, tintA: c.rng.pick([[0.86, 0.09, 5], [0.93, 0.03, 60], [0.78, 0.10, 305]]) }); }
  for (const [a, b, s, yw] of [[3.46, 11.4, 0.95, Math.PI / 2], [-4.86, -9.4, 1.0, -Math.PI / 2], [1.5, 17.1, 0.7, 0]]) g.place(F + 'ivy', { pos: [a, 0.2, b], yaw: yw, scale: [s * 0.7, s * 1.2, 0.8], tintA: [0.88, 0.08, 5], sid: id });
  const ring = Array.from({ length: 26 }, (_, i) => at(Math.sin(0.42 + (i / 25) * (TAU - 0.84)) * 21, 2 + Math.cos(0.42 + (i / 25) * (TAU - 0.84)) * 24)); stoneWall(c, ring.slice(0, 14), { h: 0.9, sid: ID + 'chapel_wall_e', label: '礼拝堂の石垣（東）' }); stoneWall(c, ring.slice(13), { h: 0.9, fix: true, sid: ID + 'chapel_wall_w', label: '礼拝堂の石垣（西・修繕の跡）' });
  for (const [a, b, yw] of [[-7.5, 14, 0.5], [7.6, 12, -0.5], [9, -4, -1.57]]) put(c, F + 'bench', ...at(a, b), { yaw: CH.yaw + yw, lean: 0.3 });
  obj(c, F + 'spread', 'chapel_tree', 'tree', '礼拝堂の白桜', ...at(-13.5, -4), { scale: 1.45, yaw: 1, tintA: [0.93, 0.04, 10], dy: -0.2 }); obj(c, F + 'spire_tree', 'chapel_cypress', 'tree', '礼拝堂の糸杉', ...at(12.5, -11), { scale: 1.05, tintA: [0.62, 0.10, 143], dy: -0.2 });
  // 物語：婚礼の朝の支度。花のアーチは片側だけ花が付き、脚立と花の木箱、途中で止まった花綱、門前に花の荷車
  { const q = at(2, 25.5); c.clearRound(q[0], q[1], 8); } const [ax, az] = at(0, 24.5); obj(c, F + 'arbor', 'wedding_arch', 'prop', '婚礼の花のアーチ', ax, az, { yaw: CH.yaw, scale: 1.3, tintA: [0.93, 0.035, 20] });
  const p = at(2.6, 25.6); c.place(F + 'ladder', { pos: [p[0], c.h(...p), p[1]], quat: Q.mul(Q.yaw(CH.yaw - 1.2), Q.axis([1, 0, 0], -0.26)), sid: null }); for (const [a, b, n] of [[3.6, 23.4, 'crate_flower'], [4.3, 24.5, 'crate_flower'], [3.2, 27.2, F + 'basket_flower'], [-2.8, 26.0, F + 'basket_flower'], [-3.5, 23.6, 'pot_flower'], [-3.9, 25.2, 'pot_flower']]) put(c, n, ...at(a, b), { scale: 1.35, yaw: c.rng() * 6, tintA: c.rng.pick([[0.93, 0.03, 40], [0.86, 0.09, 5]]) });
  for (const [a, b] of [[0.4, 27], [-0.6, 21.5], [0.8, 19.8]]) put(c, F + 'spill', ...at(a, b), { yaw: c.rng() * 6, tintA: [0.90, 0.06, 5], dy: 0.03 });
  const po = [at(-4.6, 21), at(-5.6, 28), at(4.6, 21)]; po.forEach((q, i) => obj(c, F + 'flagpole', `wedding_pole${i + 1}`, 'prop', '婚礼の旗竿', ...q, { yaw: 0.2, scale: 0.8, tintA: [[0.92, 0.04, 20], [0.86, 0.08, 5], [0.80, 0.09, 300]][i] })); const w3 = (q, h) => [q[0], c.h(...q) + h, q[1]]; garland(c, w3(po[0], 4.2), w3(po[1], 4.2), { sag: 0.7, sid: ID + 'wedding_pole1', kind: 'puff', colors: [[0.93, 0.03, 30], [0.86, 0.09, 5]] }); garland(c, w3(po[2], 4.2), w3(at(4.9, 24.4), 0.4), { sag: 0.5, sid: ID + 'wedding_pole3', kind: 'puff', colors: [[0.93, 0.03, 30], [0.80, 0.09, 300]] });
  obj(c, F + 'cart_flower', 'wedding_cart', 'prop', '花を運んだ荷車', ...at(7.4, 27.5), { yaw: CH.yaw + 2.4, tintA: [0.90, 0.06, 5], scale: 1.15 });
}
export function buildNorth(c) {
  chapel(c); const r = c.rng;
  // 参道：両側に桜並木（下ほど疎ら）、要所に灯
  const A = spline(ROADS.aisle, 8), up = resample(A, 4).slice(52, -4); for (const s of [-1, 1]) treeRow(c, up, 10.5, 'spread', { formal: true, side: s * 6.2, j: 0.55, miss: 0.08, s: 1.05, cols: [[0.90, 0.055, 5], [0.86, 0.085, 0], [0.93, 0.035, 15]] });
  let k = 0; along(up, 38, (x, z, yaw, i) => { const s = i % 2 ? 1 : -1; let e = 3.6; while (e < 8 && roadD(c, x + Math.cos(yaw) * s * e, z - Math.sin(yaw) * s * e) < 0.9) e += 0.4; const u = x + Math.cos(yaw) * s * e, v = z - Math.sin(yaw) * s * e; obj(c, 'lamp_post', `aisle_lamp${++k}`, 'lamp', '参道の灯', u, v, { yaw: yaw + (s > 0 ? 0 : Math.PI), scale: 1.15, interact: 'light' }); });
  const gt = up[2], g2 = up[4]; obj(c, F + 'gatehouse', 'aisle_gate', 'building', '参道の門', gt[0], gt[1], { yaw: yawTo(gt, g2), scale: 1.5, dy: -0.1 });
  const lo = resample(A, 4).slice(0, 52); treeRow(c, lo, 17, 'spire_tree', { side: 5.4, miss: 0.1, j: 0.5 }); treeRow(c, lo, 23, 'round', { side: -6.5, miss: 0.25, j: 1.5 });
  for (const i of [6, 25, 40]) { const p = lo[Math.min(lo.length - 1, i)]; if (p) put(c, F + 'milestone', p[0] - 3.4, p[1], { yaw: r.range(-0.4, 0.4) }); }
  // 丘の縞：参道の両脇に等高線の花畑
  const fields = [[-150, -790, 150, 40, [3, 12], 6], [-262, -836, 120, 34, [5, 12, 13], 6], [66, -806, 120, 44, [6, 12], 6], [84, -864, 130, 40, [5, 3], 6], [0, -640 + 26, 60, 44, [10, 1], 5], [96, -590, 46, 46, [13, 5], 5]];
  fields.forEach(([x, z, len, w, sp, wd], i) => { const P = band(c, x, z, len, w, { species: sp, width: wd, cross: i % 3 === 1 }); if (i % 2) hedge(c, offset(c, P, -4), { trees: 0.12, flower: r.pick(FLW) }); else stoneWall(c, offset(c, P, -3.5), { fix: i === 2 }); fieldEnds(c, P); });
  // 麓の集落
  hamlet(c, 'chapelfoot', '鐘の下の集落', 62, -738, 5, { sign: true, R: 40 }); grove(c, -20, -560, 5, 14, ['round', 'spread']); grove(c, 80, -540, 6, 16, ['round', 'spire_tree', 'round']);
  // 一本木の丘：ぶらんこ、置き忘れの本と毛布
  const hy = c.h(HL.x, HL.z); landmarkTree(c, 'swing_tree', 'ぶらんこの一本木', 'round', HL.x, HL.z, 1.9, [0.72, 0.130, 120]); obj(c, F + 'swing', 'swing', 'prop', '一本木のぶらんこ', HL.x - 2.6, HL.z + 2.0, { yaw: Math.atan2(-2.6, 2.0), scale: 1.45, movable: { kind: 'swing', axis: swingAxis(-2.6, 2.0), pivot: [HL.x - 2.6, hy + 4.5, HL.z + 2], angle: 40 } });
  c.clearRound(HL.x + 1, HL.z + 3, 6.5); put(c, F + 'picnic', HL.x + 3.4, HL.z + 4.2, { yaw: 0.5, tintA: [0.76, 0.10, 240] }); put(c, F + 'basket_fruit', HL.x + 4.6, HL.z + 4.6, {}); put(c, F + 'bench', HL.x - 5.5, HL.z + 5, { yaw: 0.2 });
  for (let i = 0; i < 7; i++) { const a = i * 0.9; put(c, F + 'mound', HL.x + Math.cos(a) * r.range(7, 12), HL.z + Math.sin(a) * r.range(7, 12), { scale: r.range(0.7, 1.2), yaw: a, tintA: r.pick(FLW) }); }
  // 羊飼いの小屋と石垣の囲い、開いたままの木戸
  const sx = -196, sz = -872; cottage(c, 'shepherd', sx, sz, 0.5, { w: 4.6, d: 3.9, floors: 1, style: 'stone', roof: 'thatch', win: 'win_plain', lamp: true, vine: true, label: '羊飼いの小屋' }); const pen = Array.from({ length: 15 }, (_, i) => { const a = 0.30 + (i / 14) * 5.8; return [sx + 17 + Math.cos(a) * 9.5, sz + 4 + Math.sin(a) * 7.5]; }); /* 東の口が門。小道はここから入る */ stoneWall(c, pen, { h: 0.95, sid: ID + 'pen', label: '羊の囲い' }); const e = pen[14]; obj(c, F + 'gate', 'pen_gate', 'door', '開いたままの木戸', e[0], e[1] - 0.3, { yaw: 1.0, tintA: [0.72, 0.06, 65], movable: { kind: 'gate', axis: [0, 1, 0], pivot: [e[0], c.h(...e), e[1] - 0.3], angle: 100 }, interact: 'open' });
  c.clearRound(sx + 17, sz + 4, 8); c.clearRound(sx - 3, sz, 4.5); put(c, F + 'trough', sx + 14, sz + 3, { yaw: 0.4 }); put(c, F + 'haystack', sx + 21, sz + 5, { scale: 0.8 }); put(c, F + 'chop', sx - 4.6, sz + 1, { yaw: 1 }); put(c, F + 'woodpile', sx - 1.5, sz - 3.6, { yaw: 0.5 }); put(c, F + 'hat', sx + 8.6, sz + 7.2, { dy: 0.98, lean: 0 }); grove(c, sx - 14, sz - 6, 5, 10, ['round', 'spire_tree']);
  // 尾根と谷を縁取る並木・生け垣・岩
  for (const [x, z, len] of [[-260, -930, 150], [70, -950, 170], [250, -930, 120], [-90, -690, 110]]) hedge(c, level(c, x, z, len * 0.7), { trees: 0.22, gap: 0.12 }); for (const [x, z, l] of [[-118, -800, 90], [38, -830, 80], [128, -760, 100]]) hedge(c, climb(c, x, z, l), { trees: 0.15 });
  treeRow(c, climb(c, 236, -700, 180), 13, 'spire_tree', { miss: 0.2, j: 1.2 }); treeRow(c, level(c, 0, -985, 460), 19, 'round', { miss: 0.3, j: 4, cols: [...LEAF, BLOOM[0], AUTUMN[0]] });
  for (let i = 0; i < 12; i++) { const x = r.range(-280, 260), z = r.range(-985, -790); put(c, r.pick(['rock_a', 'rock_b', 'rock_c']), x, z, { scale: r.range(1.6, 3.6), yaw: r() * 6, dy: -0.2 }); }
}
