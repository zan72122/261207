// 里の配置。家も道具も「使う順に手が届く所」へ置く。当たり(blocks)と見た目(build)は同じ表から出す
import * as THREE from 'three';
import * as L from './layout.js';
import { rng } from '../engine/common.js';
import { ribbon, sheet } from './water.js';
import { groundAO } from './terrain.js';
const P = L.PLACE, r = rng(77);
// 泉→里 の筧。6つの継ぎのうち、はじめは4つ残っていて2つが朽ちて抜けている
export const LINE = (() => { const a = [26.15, -31.9], b = [18.95, -8.95], n = 6, o = []; for (let i = 0; i <= n; i++) o.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); return o; })();
export const GAPS = [1, 3, 4], lineY = i => 2.62 + (1.12 - 2.62) * i / 6;
export const SHI = [18.5, -9.1]; export const BENCH = { x: 11.0, z: -5.7 }, SHELF = { x: 9.1, z: -7.75 }, POLES = { x: 6.7, z: -4.2, ry: .1 }, MUSHIRO = { x: .3, z: -5.7 }, MEAL = [[-2.5, -2.35, .03], [.12, -2.35, -.02]], SEAT = { baa: [-2.75, -3.12, 0], jii: [-1.55, -3.12, 0], ko2: [-.15, -3.10, 0], hime: [-2.15, -1.55, Math.PI], ko1: [-.75, -1.55, Math.PI] }, OKE = { x: 4.35, z: -7.0 }, KUWA = { x: -2.1, z: -5.55 };
export const DIG = [[-21.6, -4.4], [-23.6, 3.2], [-24.8, -4.6], [-27.2, 1.4], [-28.6, -6.6], [-30.8, -2.2], [-31.6, -9.8], [-34.6, -4.6], [-35.4, -12.4], [-39.2, -13.2], [-33.8, -19.4], [-39.4, -20.4], [-29.4, -24.0], [-25.4, -31.2], [-19.6, -26.6], [-13.4, -29.2], [-6.4, -27.6], [-41.6, -26.6]];
export const TORO = [[-3.0, .85], [-6.3, 5.0], [-9.6, 1.35], [-13.0, 4.25], [2.6, 2.75], [4.3, -.95], [8.1, .75], [-17.2, 3.05]];
export const FENCE = []; { const run = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 2), a = -Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i < n; i++) FENCE.push([x0 + (x1 - x0) * (i + .5) / n, z0 + (z1 - z0) * (i + .5) / n, a, Math.hypot(x1 - x0, z1 - z0) / n / 2.0]); }; run(-21.4, -12.6, -13.6, -14.6); run(-13.2, -14.8, 4.6, -14.6); run(5.2, -14.4, 13.2, -12.6); run(-21.2, 6.2, -16.6, 7.4); run(19.6, .9, 25.4, 1.5); }
const ROCKS = []; { const R = (x, z, k, s, dy = 0) => ROCKS.push([x, z, k, s, r() * 6.28, dy]); for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + .2, d = L.POND.r + r.r(.05, .4); if (i === 11 || i === 4) continue; R(L.POND.x + Math.cos(a) * d, L.POND.z + Math.sin(a) * d, 1 + i % 3, r.r(.42, .85), .0); }
  for (let i = 0; i < L.RIVER.length; i += 2) { const q = L.RIVER[i], n = L.RIVER[Math.min(i + 1, L.RIVER.length - 1)]; if (Math.abs(q[1]) > 66 || Math.abs(q[1] + 2.2) < 4) continue; const dx = n[0] - q[0], dz = n[1] - q[1], l = Math.hypot(dx, dz) || 1; for (const s of [-1, 1]) if (r() < .85) { const w = q[3] * r.r(.72, 1.3); R(q[0] - dz / l * w * s, q[1] + dx / l * w * s, 1 + (r() * 4 | 0), r.r(.6, 1.35) * (r() < .25 ? 1.3 : .8), -.1); } }
  for (const [x, z, k, s] of [[30.4, 12, 1, .8], [31.6, 13.2, 3, .7], [32.4, 14.4, 2, .9], [44, -12, 4, 1.1], [-22, 11, 4, 1], [-20.7, 12, 1, .8], [34.6, -39, 4, 1.7], [38.6, -40.4, 4, 1.9], [31.2, -39.6, 4, 1.5], [36.9, -37.4, 3, 1.4], [32.4, -36.8, 1, 1.4], [-28.6, -12.5, 4, .9], [-26.9, -13.1, 3, .8], [-43.6, -30.8, 4, 1.2], [-48.6, -26.2, 3, 1.2], [-49, -30.8, 4, .8], [5.6, 8.0, 3, .8], [25.4, -36, 4, 1.3], [30.2, -35.6, 4, 1.1]]) R(x, z, k, s); }
export { ROCKS };
export function blocks() {
  const { blockR: B, blockC: C } = L; B(P.house[0], P.house[1], 9.3, 7.4); for (const s of [-1.35, 1.35]) C(P.house[0] + s, P.house[1] + 4.2, .2);
  for (const q of DIG) for (let i = 0; i < 40 && (L.pathD(...q) < 1.15 || L.grove(...q) < .1); i++) { const e = .4, gx = L.pathD(q[0] + e, q[1]) - L.pathD(q[0] - e, q[1]), gz = L.pathD(q[0], q[1] + e) - L.pathD(q[0], q[1] - e), l = Math.hypot(gx, gz) || 1; q[0] += gx / l * .1; q[1] += gz / l * .1; } const [sx, sz] = P.shed; B(sx, sz - 1.75, 5.2, .35); for (const x of [-2.5, 2.5]) C(sx + x, sz + 1.7, .12); B(sx - 2.5, sz - .6, .2, 2.0); B(BENCH.x, BENCH.z, 1.95, .75); B(SHELF.x + 1.0, SHELF.z, 2.1, .5); B(POLES.x, POLES.z, 2.6, .9, POLES.ry);
  B(P.kura[0], P.kura[1], 4.7, 3.9, P.kura[2]); B(P.kamado[0], P.kamado[1], 2.2, .9); for (const x of [-2.35, 2.35]) for (const z of [-1.65, 1.65]) C(P.kamado[0] + x, P.kamado[1] + .4 + z, .12); C(P.jar[0], P.jar[1], .42); C(P.well[0], P.well[1], .95); B(P.jizo[0], P.jizo[1], 3.0, 1.5); B(P.hokora[0], P.hokora[1], 1.6, 1.8, P.hokora[2] || 0);
  for (const [x, z, a, k] of FENCE) B(x, z, 2.05 * k, .16, a); for (const [x, z, k, s] of ROCKS) C(x, z, [.5, .36, .62, 1.0][k - 1] * s); C(-16.8 - 1.7, -4.3, .1); C(-16.8 + 1.7, -4.3, .1); C(P.spring[0], P.spring[1], 1.9); for (const p of LINE) C(p[0], p[1], .14);
  const w = P.wheel; B(w[0], w[1], 1.5, 2.8, -.5); C(42.0 + 1.15 * .78, 1.9 + 1.15 * -.62, .16); C(42.0 - 1.15 * .78, 1.9 + 1.15 * .62, .16); for (const [x, z] of [[5.0, -11.4], [-13.7, -8.0], [-14.2, -6.9]]) C(x, z, .35); C(MUSHIRO.x, MUSHIRO.z, .7);
}
// 溝をまたぐ石の板橋（ここだけ溝を渡れる）
export const SLABS = [[18.05, -.95, 0], [9.15, 16.6, .85]];
export function build(pr, scene, casters, day) {
  const p = (n, x, z, ry, s, o) => pr.place(n, x, z, ry, s, o), V = {};
  p('house', P.house[0], P.house[1], 0, 1, { y: 0, ao: .72, aw: .9, as: 1.1, flex: 0 }); p('shed', P.shed[0], P.shed[1], 0, 1, { ao: .5, aw: .86, as: .9 }); p('bench', BENCH.x, BENCH.z, 0, 1, { ao: .5 }); p('tana', SHELF.x + 1.0, SHELF.z, 0, 1, { ao: .5 }); p('kakeru', POLES.x, POLES.z, POLES.ry, [1.35, .8, .8], { ao: .3 });
  p('kura', P.kura[0], P.kura[1], P.kura[2], 1, { ao: .7, aw: .95, as: .8 }); p('shelter', P.kamado[0], P.kamado[1] + .4, 0, 1, { ao: .42, aw: .8, as: 1 }); p('kamado', P.kamado[0], P.kamado[1], 0, 1, { ao: .7 }); p('jar', P.jar[0], P.jar[1], .4, 1, { ao: .7 }); p('well', P.well[0], P.well[1], .12, 1, { ao: .6, aw: .6 });
  for (const [x, z] of L.STEPS) p('fumidai', x, z, 0, 1, { ao: .4, as: .15 }); p('bridge', P.bridge[0], P.bridge[1], 0, 1, { y: .60, ao: 0 }); const w = P.wheel, wy = -.26 + 1.16; p('wheelframe', w[0], w[1], -.5 + Math.PI / 2 + 1.0708 * 0, 1, { y: wy, ao: 0 }); p('spring', P.spring[0], P.spring[1], -2.277, 1, { ao: .6, aw: .9 });
  p('jizoroof', P.jizo[0], P.jizo[1], 0, 1, { ao: .6 }); for (const [i, x] of [-.85, 0, .85].entries()) p('jizo', P.jizo[0] + x, P.jizo[1] + .05, (i - 1) * -.12, i === 1 ? 1.12 : .95, { dy: .06, ao: 0 }); p('hokora', P.hokora[0], P.hokora[1], -2.1, 1, { ao: .6 }); p('torii', 42.0, 1.9, -.9 + Math.PI, 1, { ao: .3 });
  for (const [x, z, a, k] of FENCE) p('fence', x, z, a, [k, 1, 1], { ao: .35, as: .25 }); for (const [x, z, k, s, a, dy] of ROCKS) p('iwa' + k, x, z, a, s, { dy: dy + .02, ao: .6, as: .35, aw: .7 });
  p('monohoshi', -16.8, -4.3, .08, 1, { ao: .15, flex: 1.9 }); p('mushiro', MUSHIRO.x, MUSHIRO.z, .05, 1, { dy: .012, ao: .25, as: .15, cast: false, chunk: 0 }); for (const [x, z, a] of MEAL) p('mushiro', x, z, a, [1.15, 1, 1.15], { dy: .012, ao: .25, as: .15, cast: false });
  p('tawara', 5.0, -11.4, .3, 1); p('tawara', 5.55, -11.25, .22, 1, { ao: 0 }); p('tawara', 5.28, -11.35, .26, 1, { dy: .4, ao: 0 }); p('tawara', -13.7, -8.0, 1.2, 1); p('zaru', 1.75, -5.95, .4, .8, { dy: .03, ao: .2 }); p('kago', 13.0, -7.2, .4, 1.15, { ao: .4 }); p('kago', 13.55, -6.85, 1.4, .95, { ao: .4 }); p('zaru', 13.3, -8.1, 0, .9, { dy: 1.15, rx: 1.35, ao: 0 });
  for (const [x, z, a] of SLABS) p('itabashi', x, z, a + Math.PI / 2, 1, { y: Math.max(L.H(x + Math.cos(a) * .9, z - Math.sin(a) * .9), L.H(x - Math.cos(a) * .9, z + Math.sin(a) * .9)) + .045, ao: 0 }); p('ishidan', L.KISHI.x, L.KISHI.z, Math.PI / 2, 1, { y: L.riverY(29, 3) + .42, ao: .3 });
  // 石畳の飛び石（家の前・池のまわり）
  for (const [x, z, a] of [[-5.7, -4.1, .3], [-5.3, -3.3, 1.2], [.8, -4.0, .5], [1.6, -7.0, 2], [2.6, -6.6, .2], [3.7, -5.9, 1], [15.7, -3.2, .3], [16.0, -4.3, 1.6], [16.1, -5.5, 2.2], [12.4, -3.1, 1.1], [10.9, -3.6, 2]]) p('tobiishi', x, z, a, 1, { dy: .015, ao: .25, as: .2, cast: false });
  for (const [x, z] of TORO) p('tobiishi', x, z, x * 3, [.42, .5, .42], { dy: .02, ao: .3, as: .15, cast: false }); for (let i = 0; i < LINE.length; i++) { const [x, z] = LINE[i], h = L.H(x, z); p('matagi', x, z, .3, [1, lineY(i) - h - .02, 1], { ao: .25, as: .15 }); }
  V.tris = pr.weld(scene, casters);
  // ── うごく物
  const dyn = (n, x, y, z, ry = 0, s = 1, cast = 0) => { const m = pr.mesh(n); m.position.set(x, y, z); m.rotation.order = 'YXZ'; m.rotation.y = ry; m.scale.setScalar(s); scene.add(m); if (cast) { const c = new THREE.Mesh(pr.g[n], pr.cast); c.position.copy(m.position); c.rotation.copy(m.rotation); c.scale.copy(m.scale); casters.add(c); m.userData.cast = c; } return m; };
  const [kx, kz] = P.kamado; V.kama = [-.62, .62].map(x => dyn('kama', kx + x, .78, kz)); V.futa = [-.62, .62].map(x => dyn('futa', kx + x, .80 + .155, kz)); V.wheel = dyn('wheel', w[0], wy, w[1], -.5 + Math.PI / 2, 1, 1);
  const sh = SHI; V.shishidai = dyn('shishidai', sh[0], L.H(...sh), sh[1], -Math.PI / 2 - .25, 1, 1); groundAO(sh[0], sh[1], 1, .8, 0, .5, .4); V.shishi = pr.mesh('shishi'); V.shishi.position.set(0, .45, 0); V.shishidai.add(V.shishi);
  V.seki = dyn('seki', 26.42, lineY(0) - .02, -32.22, .865); return Object.assign(V, { dyn });
}
