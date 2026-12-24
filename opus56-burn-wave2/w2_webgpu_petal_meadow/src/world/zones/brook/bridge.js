// 目玉1：石のアーチ橋。三つのアーチを本当に抜き、下を水が通る。原点＝橋の中央の水面、z が道の向き
import { by, bar, prism, lamp, ID, fluff } from './util.js';
import { RNG, Q, lerp, clamp } from '../../../core/math.js';
import { wet } from './details.js';
export const BR = { x: 10, HL: 15, W: 2.35, yE: 1.0, yM: 3.35 };
export const deckY = (s) => BR.yE + (BR.yM - BR.yE) * 0.5 * (1 + Math.cos((Math.PI * clamp(s, -BR.HL, BR.HL)) / BR.HL));
const ARCH = [{ c: 0, h: 2.8, y0: 0.25, y1: 2.38 }, { c: -5.9, h: 2.0, y0: 0.25, y1: 1.72 }, { c: 5.9, h: 2.0, y0: 0.25, y1: 1.72 }], PIER = [-3.35, 3.35];
const arcY = (A, u) => A.y0 + (A.y1 - A.y0) * Math.sqrt(Math.max(0, 1 - u * u));
export function defineBridge(kit) {
  kit.define('brook_bridge', (m, d) => {
    const { HL, W } = BR, S = [0.79, 0.030, 74], n = by(d, 5, 12, 22), lo = -1.9;
    const slab = (s0, s1, b0, b1) => { const t0 = deckY(s0), t1 = deckY(s1); for (const e of [-1, 1]) { const P = [[e * W, b0, s0], [e * W, b1, s1], [e * W, t1, s1], [e * W, t0, s0]]; m.face(e > 0 ? P.reverse() : P); } };
    // 側壁：アーチの上・橋脚・橋台。開口は空いたまま
    m.set({ mat: 'stone', color: S }); for (const A of ARCH) for (let i = 0; i < n; i++) { const a0 = Math.PI * (1 - i / n), a1 = Math.PI * (1 - (i + 1) / n), u0 = Math.cos(a0), u1 = Math.cos(a1), s0 = A.c + u0 * A.h, s1 = A.c + u1 * A.h, y0 = arcY(A, u0), y1 = arcY(A, u1); slab(s0, s1, y0, y1); m.set({ color: [0.70, 0.030, 74], ao: 0.8 }); m.face([[-W, y0, s0], [W, y0, s0], [W, y1, s1], [-W, y1, s1]]); m.set({ color: S, ao: 1 }); }
    for (const p of PIER) { slab(p - 0.55, p + 0.55, lo, lo); for (const e of [-1, 1]) m.face([[-W, lo, p + e * 0.55], [W, lo, p + e * 0.55], [W, 0.25, p + e * 0.55], [-W, 0.25, p + e * 0.55]]); }
    const na = by(d, 2, 6, 10); for (const e of [-1, 1]) { for (let i = 0; i < na; i++) slab(e * lerp(7.9, HL, i / na), e * lerp(7.9, HL, (i + 1) / na), lo, lo); m.face([[-W, lo, e * 7.9], [W, lo, e * 7.9], [W, 0.25, e * 7.9], [-W, 0.25, e * 7.9]]); m.face([[-W, lo, e * HL], [W, lo, e * HL], [W, deckY(HL), e * HL], [-W, deckY(HL), e * HL]]); }
    // 水切り：上流・下流へ尖らせ、上を寄棟にすぼめる
    for (const p of PIER) for (const e of [-1, 1]) { const P = [[e * W, p - 0.62], [e * (W + 0.55), p - 0.42], [e * (W + 1.05), p], [e * (W + 0.55), p + 0.42], [e * W, p + 0.62]]; m.set({ color: [0.76, 0.028, 76] }); if (d) prism(m, P, lo, 0.85, 1); m.set({ color: [0.85, 0.024, 80] }); if (d) prism(m, P.map(([x, z]) => [x + e * 0.05, z * 1.0 + (z - p) * 0.08]), 0.85, 0.98, 1); else { const T = [[e * W, p - 0.62], [e * (W + 1.05), p], [e * W, p + 0.62]]; prism(m, T, 0, 1.70, 0.3, [e * W, p]); continue; } prism(m, P, 0.98, 1.70, 0.12, [e * W, p]); m.set({ color: [0.82, 0.026, 78] }); m.in(e * (W + 0.10), 1.0, p, {}, () => m.box(0.26, deckY(p) - 1.0, 0.86, { bevel: d === 2 ? 0.02 : 0 })); }
    // 迫石（アーチの輪石）と要石
    if (d) for (const A of ARCH) { const k = A.c === 0 ? by(d, 0, 13, 17) : by(d, 0, 9, 13); for (const e of [-1, 1]) for (let i = 0; i < k; i++) { const key = i === (k - 1) / 2, a0 = Math.PI * (1 - i / k), a1 = Math.PI * (1 - (i + 1) / k), q = (a, r) => [-(A.c + Math.cos(a) * (A.h + r)), A.y0 + Math.sin(a) * (A.y1 - A.y0 + r)], g = 0.008, r1 = key ? 0.52 : 0.40; m.set({ color: key ? [0.90, 0.026, 82] : i % 2 ? [0.84, 0.026, 78] : [0.75, 0.030, 70] }); m.in(e * (W + (key ? 0.05 : 0.015)), 0, 0, { yaw: Math.PI / 2 }, () => m.extrude([q(a0 - g, 0), q(a0 - g, r1), q(a1 + g, r1), q(a1 + g, 0)].reverse(), 0.16)); } }
    // 路面：石畳と、荷車のための二筋の敷石
    const ns = by(d, 5, 20, 44); for (let i = 0; i < ns; i++) { const s0 = lerp(-HL, HL, i / ns), s1 = lerp(-HL, HL, (i + 1) / ns); m.set({ mat: 'cobble', color: [0.70, 0.038, 62] }); for (const [x0, x1, h0, h1] of [[-1.95, 0, 0.02, 0.07], [0, 1.95, 0.07, 0.02]]) m.face([[x0, deckY(s0) + h0, s0], [x0, deckY(s1) + h0, s1], [x1, deckY(s1) + h1, s1], [x1, deckY(s0) + h1, s0]]); if (d) { m.set({ mat: 'stone', color: [0.80, 0.026, 78] }); for (const x of [-0.78, 0.78]) { const a = [x, deckY(s0 + 0.01) + 0.05, s0 + 0.01], b = [x, deckY(s1 - 0.01) + 0.05, s1 - 0.01]; bar(m, a, b, 0.36, 0.045); } } }
    // 腰石・胴蛇腹・笠石（道なりに反る）
    const P = (x, dy) => Array.from({ length: ns + 1 }, (_, i) => { const s = lerp(-HL - 0.25, HL + 0.25, i / ns); return [x, deckY(s) + dy, s]; }), sq = (w, h) => [[-w, -h], [w, -h], [w, h], [-w, h]]; m.set({ mat: 'stone', color: [0.86, 0.024, 80] }); for (const e of [-1, 1]) { m.sweep(P(e * 2.15, 0.06), sq(0.21, 0.13), { cap: d > 0 }); if (d) m.sweep(P(e * (W + 0.05), -0.14), sq(0.10, 0.09), {}); m.sweep(P(e * 2.15, 0.87), sq(0.18, 0.075), { cap: d > 0 }); }
    // 苔と水際の岩
    const r = RNG(616); if (d) { for (let i = 0; i < by(d, 0, 10, 22); i++) { const p = PIER[i % 2], e = i % 4 < 2 ? -1 : 1, t = r(); m.set({ mat: 'leaf', color: [0.53, 0.10, 128], ao: 0.85 }); m.in(e * (W + 0.55 * (1 - Math.abs(t - 0.5) * 2) + 0.06), 0.10 + r() * 0.12, p + (t - 0.5) * 0.9, {}, () => m.blob([0.13, 0.06 + r() * 0.06, 0.15], by(d, 4, 6, 9), by(d, 3, 4, 6), 0.3, i)); } for (let i = 0; i < 14; i++) { const e = i % 2 ? 1 : -1, z = (r() < 0.5 ? -1 : 1) * (7.4 + r() * 2.6); m.set({ mat: 'rock', color: [0.70, 0.022, 85] }); m.in(e * (W + 0.35 + r() * 0.5), 0.05 + (Math.abs(z) - 7) * 0.08, z, { yaw: r() * 6 }, () => m.blob([0.42, 0.30, 0.36], by(d, 4, 7, 12), by(d, 3, 4, 7), 0.3, i)); } }
  }, { px: [90, 14] });
  // 欄干の外へ垂れる花箱（長さ2.2m、z 方向、+x が外）。tintA=花
  kit.define('brook_flowerbox', (m, d) => { const r = RNG(17); m.set({ mat: 'wood', color: [0.70, 0.055, 65] }); m.in(0.14, 0, 0, {}, () => m.box(0.26, 0.24, 2.2, { bevel: d === 2 ? 0.015 : 0 })); if (!d) { m.set({ mat: 'petal', color: [0.88, 0.03, 20], tint: 1 }); m.in(0.18, 0.18, 0, {}, () => m.blob([0.26, 0.30, 1.08], 5, 3, 0.2, 2)); } fluff(m, r, by(d, 8, 110, 420), by(d, 0.34, 0.18, 0.115), () => { const f = r(); return f < 0.5 ? [0.14 + r.gauss() * 0.10, 0.24 + r() * 0.24, (r() - 0.5) * 2.2] : [0.30 + r() * 0.10, 0.28 - r() * 0.75, (r() - 0.5) * 2.25]; }, d, { fr: 0.62, up: 0.45, sway: 0.18 }); }, { tintA: [0.82, 0.13, 0] });
}
export function layoutBridge(c) { const { x, HL } = BR, z = c.riverZ ? c.riverZ(x) : -249.1, y = 1.242 + BR.yE; c.flat(x, z + HL + 3.0, 3.2, 9, { y: y - 0.02 }); c.flat(x, z - HL - 3.0, 3.2, 9, { y: y - 0.02 }); }
export function buildBridge(c) {
  const { x, HL } = BR, z = c.riverZ(x), y = c.riverY(x), id = ID('stonebridge'), at = (s) => z + s, S = [0.80, 0.026, 78];
  c.place('brook_bridge', { pos: [x, y, z], sid: id });
  c.struct({ id, type: 'bridge', label: '石のアーチ橋', position: [x, y + 1.7, z], bounds: [6.8, 5.6, HL * 2 + 0.5], interact: { point: [x, y + BR.yM + 1, z], name: 'lookout' }, collision: { shape: 'box', center: [x, y + 1.0, z], size: [4.7, 4.2, HL * 2] } });
  for (const p of [-3.35, 3.35]) for (const e of [-1, 1]) wet(x + e * 2.95, at(p), 4.2, id);
  // 親柱と束柱
  const N = [-14.7, -9.0, -3.35, 3.35, 9.0, 14.7]; for (const s of N) for (const e of [-1, 1]) c.place('brook_newel', { pos: [x + e * 2.15, y + deckY(s) + 0.05, at(s)], sid: id, tintA: S });
  for (let k = 0; k < N.length - 1; k++) { const a = N[k] + 0.36, b = N[k + 1] - 0.36, n = Math.round((b - a) / 0.37); for (let i = 0; i < n; i++) { const s = lerp(a, b, (i + 0.5) / n); for (const e of [-1, 1]) c.place('brook_baluster', { pos: [x + e * 2.15, y + deckY(s) + 0.17, at(s)], yaw: i, sid: id, tintA: [0.83, 0.024, 80] }); } }
  // 街灯：親柱と中央の束柱、花鉢：間の束柱
  for (const s of [-14.7, -3.35, 3.35, 14.7]) for (const e of [-1, 1]) lamp(c, x + e * 2.15, at(s), { y: y + deckY(s) + 1.20, yaw: e > 0 ? 0 : Math.PI, scale: 0.86, label: '橋の街灯', tintA: [0.86, 0.09, 350] });
  const col = [[0.80, 0.13, 0], [0.90, 0.09, 92], [0.74, 0.12, 305], [0.86, 0.09, 350]]; let k = 0; for (const s of [-9.0, 9.0]) for (const e of [-1, 1]) c.place('pot_flower', { pos: [x + e * 2.15, y + deckY(s) + 1.19, at(s)], yaw: k, scale: 1.55, tintA: col[k++ % 4], tintB: [0.80, 0.05, 60], sid: id });
  for (const s of [-5.9, 0, 5.9]) for (const e of [-1, 1]) for (const o of s === 0 ? [-1.15, 1.15] : [0]) c.place('brook_flowerbox', { pos: [x + e * 2.36, y + deckY(s + o) + 0.32, at(s + o)], quat: Q.mul(e > 0 ? Q.id() : Q.yaw(Math.PI), Q.id()), tintA: col[k++ % 4], sid: id });
}
