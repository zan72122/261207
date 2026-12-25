// 農園の割り付け：丘から扇のように伸びる縦の農道と、等高線に沿う横の農道で区画を切り、そのあいだに畑・農家・風車の庭を置く。
import { V, TAU, clamp, lerp } from '../../../core/math.js';
import { riverZ } from '../../terrain.js';
// 縦の線は x=f(z)、横の線は z=g(x)。西（W）と南東（S）で一組ずつ
export function lines(rng) {
  const p = Array.from({ length: 12 }, () => rng.range(-0.5, 0.5)), t = (z) => (-318 - z) / 272, u = (z) => (-314 - z) / 120;
  const W = {
    E: (z) => -80 - 2.2 * Math.sin(z / 33 + p[0]), A: (z) => lerp(-126, -166, t(z)) + 4 * Math.sin(z / 38 + p[1]), B: (z) => lerp(-202, -248, t(z)) + 5 * Math.sin(z / 47 + 1 + p[2]), L: (z) => lerp(-287, -321, t(z)) + 4 * Math.sin(z / 41 + 2 + p[3]),
    F: (x) => Math.min(-319 - 2 * Math.sin(x / 19), riverZ(x) - 27), M1: (x) => -368 + 4.5 * Math.sin(x / 36 + p[4]) + 0.03 * (x + 200), M0: (x) => -430 + 6 * Math.sin((x + 70) / 46), N1: (x) => -511 + 5 * Math.sin(x / 41 + p[5]), N: () => -592 };
  const S = {
    E: (z) => 115.5 + 1.6 * Math.sin(z / 17 + p[6]), A: (z) => lerp(163, 184, u(z)) + 2.5 * Math.sin(z / 24 + p[7]), B: (z) => lerp(216, 250, u(z)) + 3 * Math.sin(z / 27 + p[8]), C: (z) => lerp(275, 316, u(z)) + 3 * Math.sin(z / 29 + p[9]), R: () => 337,
    F: (x) => -314 - 2 * Math.sin(x / 23), M1: (x) => -359 + 4 * Math.sin(x / 29 + p[10]), M0: (x) => -405 + 7 * Math.sin((x - 108) / 52) + 0.055 * (x - 108), N: () => -434 };
  return { W, S };
}
// 四本の線に囲まれた升。pt(u,v)：u=左→右、v=手前(丘側)→奥。ml.. は農道の分だけ内側へ寄せる余白 m
export function cell(XL, XR, ZF, ZB, m = [2.6, 2.6, 2.6, 2.6]) { return { m, pt(u, v) { let x = (XL(-400) + XR(-400)) / 2, z = (ZF(x) + ZB(x)) / 2; for (let i = 0; i < 6; i++) { x = lerp(XL(z) + m[0], XR(z) - m[1], u); z = lerp(ZF(x) - m[2], ZB(x) + m[3], v); } return [x, z]; } }; }
// 升の一部を多角形へ（縁は農道の曲がりに沿う）。skew で手前と奥の仕切りをずらし台形にする
export function patch(cl, u0, u1, v0, v1, { s0 = 0, s1 = 0, n = 4 } = {}) { const P = [], U = (u, s, v) => u + s * (v - 0.5); for (let i = 0; i < n; i++) P.push(cl.pt(lerp(U(u0, s0, v0), U(u1, s1, v0), i / n), v0)); for (let i = 0; i < n; i++) { const v = lerp(v0, v1, i / n); P.push(cl.pt(U(u1, s1, v), v)); } for (let i = 0; i < n; i++) P.push(cl.pt(lerp(U(u1, s1, v1), U(u0, s0, v1), i / n), v1)); for (let i = 0; i < n; i++) { const v = lerp(v1, v0, i / n); P.push(cl.pt(U(u0, s0, v), v)); } return P; }
export const centroid = (P) => { let x = 0, z = 0; for (const p of P) { x += p[0]; z += p[1]; } return [x / P.length, z / P.length]; };
// 畑の表：[升, u0,u1,v0,v1, 花の並び, 帯の幅m, すきま, 丘からの視線に対する帯の角度(度), {台形のずれ}]
// 帯は丘から見て縦〜斜めに流れるよう、視線の向きを基準に少しずつ振る（横向きの帯は遠目に潰れるため）
export const FIELDS = [
  // 西・手前の列（川べりの斜面＝丘に顔を向ける絨毯の前縁）
  ['W00', 0.46, 0.71, 0, 1, [6, 12], 3.0, 0.14, 14, { s1: 0.06 }], ['W00', 0.74, 1, 0, 1, [13, 5, 12], 2.8, 0.12, 9, { s0: 0.06 }],
  ['W10', 0, 0.33, 0, 1, [3, 3, 11], 2.4, 0.20, -10, { s1: -0.07 }], ['W10', 0.355, 0.655, 0, 1, [5, 12], 3.4, 0.12, -17, { s0: -0.07, s1: 0.05 }], ['W10', 0.68, 1, 0, 1, [14, 6], 3.8, 0.12, 6, { s0: 0.05 }],
  ['W20', 0, 0.47, 0, 1, [12, 13], 2.6, 0.14, 24, { s1: 0.06 }], ['W20', 0.50, 1, 0, 0.54, [6, 14, 2], 2.4, 0.14, -14, { s0: 0.06 }],
  // 二列目
  ['W01', 0.31, 0.64, 0, 1, [14, 2], 3.6, 0.14, -20, { s1: 0.08 }], ['W01', 0.665, 1, 0, 0.60, [8, 12], 4.4, 0.10, 22, { s0: 0.08 }],
  ['W11', 0, 0.30, 0.43, 1, [9, 1], 3.0, 0.16, 28, {}], ['W11', 0.325, 0.65, 0, 1, [13, 12], 4.0, 0.12, 3, { s1: -0.07 }], ['W11', 0.675, 1, 0, 1, [6, 10], 2.6, 0.18, -24, { s0: -0.07 }],
  ['W21', 0, 1, 0, 0.47, [11, 7, 12], 3.2, 0.14, 34, {}], ['W21', 0, 1, 0.51, 1, [5, 14], 3.0, 0.12, -8, {}],
  // 三列目（大風車の足元）
  ['W02', 0, 0.60, 0, 0.28, [5, 13], 3.6, 0.12, -32, {}], ['W02', 0.64, 1, 0, 1, [10, 6], 2.4, 0.16, 10, {}],
  ['W12', 0, 0.49, 0, 0.50, [12, 5], 4.6, 0.10, -6, { s1: 0.05 }], ['W12', 0.52, 1, 0, 0.46, [3, 12], 2.8, 0.18, 17, { s0: 0.05 }], ['W12', 0.52, 1, 0.50, 1, [14, 12, 6], 3.2, 0.13, -18, {}],
  ['W22', 0, 1, 0, 0.26, [6, 5, 12], 3.4, 0.12, -28, {}], ['W22', 0.60, 1, 0.31, 1, [13, 5], 2.8, 0.12, 12, {}],
  // 奥の列
  ['W03', 0, 0.48, 0, 0.62, [2, 14], 3.8, 0.12, 18, {}], ['W03', 0.52, 1, 0, 0.62, [3, 6], 3.4, 0.16, -16, {}],
  ['W13', 0, 0.33, 0, 0.78, [6, 12], 3.4, 0.12, 8, { s1: 0.05 }], ['W13', 0.36, 0.66, 0, 0.78, [13, 11], 3.6, 0.12, -20, { s0: 0.05, s1: -0.05 }], ['W13', 0.69, 1, 0, 0.78, [12, 14], 4.2, 0.12, 14, { s0: -0.05 }],
  ['W23', 0, 0.41, 0, 0.84, [10, 9], 2.8, 0.20, -10, {}], ['W23', 0.45, 1, 0, 0.27, [5, 12], 3.4, 0.12, 24, {}],
  // 南東
  ['S00', 0, 1, 0, 0.55, [5, 12, 13], 3.0, 0.12, -20, {}], ['S01', 0.42, 1, 0, 1, [6, 14], 3.4, 0.12, 10, {}], ['S01', 0, 0.38, 0.52, 1, [3], 2.2, 0.22, 26, {}], ['S02', 0, 1, 0, 1, [12, 5], 3.6, 0.12, -14, {}],
  ['S10', 0, 0.47, 0, 1, [10, 12], 3.0, 0.14, 12, { s1: 0.06 }], ['S10', 0.50, 1, 0, 1, [13, 5], 3.4, 0.12, -12, { s0: 0.06 }], ['S11', 0, 0.56, 0, 1, [4, 12, 8], 3.2, 0.12, 20, {}], ['S12', 0, 1, 0, 1, [14, 2], 3.2, 0.14, 6, {}],
  ['S20', 0, 0.62, 0, 1, [12, 6], 3.8, 0.12, 24, {}], ['S21', 0, 0.48, 0, 1, [5, 14], 3.4, 0.12, -10, { s1: -0.05 }], ['S21', 0.51, 1, 0, 1, [3, 12], 2.8, 0.18, 16, { s0: -0.05 }], ['S31', 0, 1, 0.1, 0.9, [13, 12], 3.4, 0.12, -6, {}],
];
export function layout(c, st) {
  const rng = c.rng.fork('plan'), L = (st.L = lines(rng)), W = L.W, S = L.S;
  // 升：W<列><行>、S<列><行>。水路が通る所は余白を広く取る
  st.C = {
    W00: cell(W.L, W.B, W.F, W.M1), W10: cell(W.B, W.A, W.F, W.M1, [6.6, 2.4, 2, 2.4]), W20: cell(W.A, W.E, W.F, W.M1),
    W01: cell(W.L, W.B, W.M1, W.M0), W11: cell(W.B, W.A, W.M1, W.M0, [6.6, 2.4, 2.4, 3]), W21: cell(W.A, W.E, W.M1, W.M0),
    W02: cell(W.L, W.B, W.M0, W.N1, [2.6, 5.6, 2.6, 2.6]), W12: cell(W.B, W.A, W.M0, W.N1, [3, 2.4, 8, 2.6]), W22: cell(W.A, W.E, W.M0, W.N1),
    W03: cell(W.L, W.B, W.N1, W.N, [2.6, 5.6, 2.6, 2.6]), W13: cell(W.B, W.A, W.N1, W.N), W23: cell(W.A, W.E, W.N1, W.N, [5.6, 2.6, 2.6, 2.6]),
    S00: cell(S.E, S.A, S.F, S.M1), S01: cell(S.E, S.A, S.M1, S.M0), S02: cell(S.E, S.A, S.M0, S.N), S10: cell(S.A, S.B, S.F, S.M1, [2.4, 5.4, 2, 2.6]), S11: cell(S.A, S.B, S.M1, S.M0), S12: cell(S.A, S.B, S.M0, S.N),
    S20: cell(S.B, S.C, S.F, S.M1), S21: cell(S.B, S.C, S.M1, S.M0), S22: cell(S.B, S.C, S.M0, S.N), S30: cell(S.C, S.R, S.F, S.M1, [5.4, 2, 2.6, 2.6]), S31: cell(S.C, S.R, S.M1, S.M0, [5.4, 2, 2.6, 2.6]), S32: cell(S.C, S.R, S.M0, S.N) };
  // 農道
  const alongZ = (f, z0, z1) => { const n = Math.ceil(Math.abs(z1 - z0) / 12); return Array.from({ length: n + 1 }, (_, i) => { const z = lerp(z0, z1, i / n); return [f(z), z]; }); }, alongX = (g, x0, x1) => { const n = Math.ceil(Math.abs(x1 - x0) / 12); return Array.from({ length: n + 1 }, (_, i) => { const x = lerp(x0, x1, i / n); return [x, g(x)]; }); };
  const road = (P, w) => c.road(P, w, 'dirt', 2);
  road(alongX(W.M0, -70, -330), 3.4); road(alongX(W.M1, -80, -328), 2.4); road(alongX(W.N1, -84, -322), 2.4); road(alongZ(W.A, -322, -590), 2.6); road(alongZ(W.B, -318, -590), 2.8); road(alongZ(W.E, -330, -508), 1.6); road(alongZ(W.L, -324, -588), 1.8); road(alongX((x) => W.F(x) + 2.6, -290, -84), 1.4); road(alongX((x) => S.F(x) + 2.2, 114, 318), 1.3);
  road(alongX(S.M0, 108, 338), 3.2); road(alongX(S.M1, 116, 336), 2.2); road(alongZ(S.A, -318, -432), 2.2); road(alongZ(S.B, -318, -432), 2.2); road(alongZ(S.C, -318, -432), 2.0); road(alongZ(S.E, -322, -402), 1.5);
  // 外まわりの道：行き止まりだった農道の端どうしをつなぎ、荷車が回って戻れる輪にする
  { const N = (f, z) => [f(z), z], ea = (g, x) => [x, g(x)]; road([N(W.L, -588), [-311, -595], [-294, -597], [-270, -596], [-253, -595], N(W.B, -590)], 2.0); road([N(W.B, -590), [-236, -595.5], [-214, -596.5], [-189, -594], N(W.A, -590)], 2.0); road([ea(S.M1, 336), [339, -365], [340, -377], [340, -390], ea(S.M0, 338)], 2.0); road([N(S.A, -432), [191, -435], [206, -436], [228, -436], [243, -435], N(S.B, -432)], 1.8); road([N(S.B, -432), [258, -435], [280, -436], [303, -435], N(S.C, -432)], 1.8);
    const bank = (f, F, o, z, w) => { const x = f(z); road([[x, z], [x, F(x) + o]], w); }; bank(W.A, W.F, 2.6, -322, 2.2); bank(W.B, W.F, 2.6, -318, 2.2); for (const f of [S.A, S.B, S.C]) bank(f, S.F, 2.2, -318, 1.8); road([N(W.E, -330), [-84, W.F(-84) + 2.6]], 1.5); road([N(W.L, -324), [-290, W.F(-290) + 2.6]], 1.6); road([N(S.E, -322), [114, S.F(114) + 2.2]], 1.4); road([N(W.E, -508), [W.E(-508) - 1.5, -514], ea(W.N1, -84)], 1.8); road([[318, S.F(318) + 2.2], [330, -319], [337.5, -331], [338.5, -348], [338, -362]], 1.4); road([ea(W.M1, -328), [-329.5, -388], [-329.5, -410], ea(W.M0, -330)], 1.8); road([ea(W.M0, -330), [-329.5, -448], [-328.5, -482], ea(W.N1, -322)], 1.8); }
  // 畑
  st.fields = FIELDS.map(([k, u0, u1, v0, v1, species, width, gap, ang, o]) => { const j = () => rng.range(-0.008, 0.008), poly = patch(st.C[k], u0 + (u0 ? j() : 0), u1 + (u1 < 1 ? j() : 0), v0, v1, o), [x, z] = centroid(poly); const angle = Math.atan2(x - 4, z - 1) + ((ang + rng.range(-4, 4)) * Math.PI) / 180; c.parcel(poly, { angle, width: width * rng.range(0.94, 1.06), species, gap, offset: rng() }); return { cell: k, poly, x, z, angle, width, species }; });
  // 家・風車・施設の敷地。at(升,u,v) で決め、わずかに揺らす。平場は地形へ先に伝える
  const at = (k, u, v) => { const p = st.C[k].pt(u + rng.range(-0.012, 0.012), v + rng.range(-0.012, 0.012)); return { x: p[0], z: p[1] }; }, site = (n, p, r, r2 = r + 9) => { st.sites[n] = p; c.flat(p.x, p.z, r, r2); return p; }; st.sites = {};
  site('bigmill', at('W22', 0.27, 0.56), 10.5, 24); site('miller', at('W22', 0.20, 0.87), 6); site('granary', at('W22', 0.52, 0.42), 4, 10);
  site('barn', at('W12', 0.25, 0.80), 11, 22); site('glass1', at('W02', 0.24, 0.50), 10, 20); site('glass2', at('W02', 0.42, 0.70), 8, 16); site('sorting', at('W02', 0.10, 0.80), 6, 13); site('barnhouse', at('W02', 0.52, 0.90), 5.5, 12);
  site('postmill', at('W23', 0.68, 0.52), 6, 16); site('stonemill', at('W01', 0.13, 0.40), 6, 15);
  site('house3', at('W11', 0.145, 0.19), 5.5, 12); site('house4', at('W01', 0.83, 0.82), 5, 10); site('house5', at('W20', 0.76, 0.80), 5.5, 12); site('washing', at('W22', 0.055, 0.045), 2.6, 6);
  site('midmill', at('S00', 0.70, 0.82), 7, 16); site('house6', at('S01', 0.17, 0.24), 5.5, 11); site('house7', at('S11', 0.80, 0.66), 5.5, 11); site('house8', at('S30', 0.52, 0.55), 5.5, 12); site('drying', at('S11', 0.80, 0.20), 4.5, 9); site('stall', at('S20', 0.82, 0.80), 4, 9); site('glass3', at('S22', 0.42, 0.52), 8, 15);
  // 庭と作業場の空き地
  const s = st.sites, clr = (n, r, dx = 0, dz = 0) => c.clearRound(s[n].x + dx, s[n].z + dz, r); clr('bigmill', 13.5); clr('granary', 6); clr('barn', 15); clr('sorting', 8); clr('postmill', 8.5); clr('stonemill', 8); clr('midmill', 9.5); clr('drying', 5); clr('stall', 5); clr('glass1', 9, 4); clr('glass2', 8, -2);
  // 風車の庭から本道と農道へ抜ける小道
  const M = s.bigmill; road([[M.x - 9, M.z + 3], [M.x - 14, M.z + 1], [W.A(M.z) + 0.5, M.z - 2]], 3); road([[s.miller.x, s.miller.z + 5], [s.miller.x - 6, s.miller.z + 7], [M.x - 10, M.z - 6]], 1.6); { const p = s.postmill; road([[p.x - 3, p.z + 6], [p.x - 16, p.z + 14], [p.x - 21, W.N1(p.x - 21)]], 1.8); } { const p = s.stonemill; road([[p.x + 1, p.z + 6], [p.x + 5, p.z + 16], [p.x + 4, W.M1(p.x + 4)]], 1.8); } { const p = s.barn; road([[p.x - 4, p.z + 12], [p.x - 16, p.z + 14], [W.B(p.z + 12), p.z + 13]], 3.2); } { const p = s.midmill; road([[p.x + 3, p.z - 8], [p.x + 6, S.M1(p.x + 6)]], 2); }
}
