// Everything that is not a character: castle, cake, wagon, road, scenery, sweets.
import { Group, Mesh, Shape, Path, ShapePath, MeshBasicMaterial } from 'three';
import { Geo, TAU, sph, lathe, torus, tube, cap, rbox, grid, flip, heart, star, extrude, heartShape, candy, mix, lerp, clamp, ss, seeded, grp } from './kit.js';
import { GLYPH } from './title.js';
import { face } from './buddies.js';

export const KIND = ['#ff4d6d', '#ffcf2e', '#4fc3f5', '#7ed957', '#a97bf5', '#ff5fa2', '#ff9b3d'];           // sweets
export const PAINT = ['#ff9fbb', '#ffec6e', '#9be0ff', '#b4ea9c', '#cdb0ff', '#ff86b4', '#ff9c74'];          // the castle wall colour each one leaves
export const ROOF = ['#f23d63', '#ffb81f', '#2f9fe0', '#54b948', '#8450e0', '#e83e8c', '#f57c1f'];
const cream = '#fff7ec', gold = '#ffc62e';

// ---- sweets (r ~ .17) ---------------------------------------------------
export function sweets() {
  const G = []; let g;
  g = new Geo(); g.add(lathe([[0, -.19], [.07, -.15], [.15, .0], [.16, .07], [.1, .14], [0, .15]], 14, 2), (x, y) => mix('#f0203f', '#ff7a7a', clamp(y * 3 + .3)), { rough: .2 }); for (let k = 0; k < 5; k++) g.add(sph(.03, .012, .07, 6, 4), '#58bd5c', { at: [Math.sin(k * 1.257) * .055, .15, Math.cos(k * 1.257) * .055], rot: [.4, k * 1.257, 0] }); for (let k = 0; k < 9; k++) g.add(sph(.01, .016, .008, 5, 4), '#ffe08a', { at: [Math.sin(k * 2.4) * (.12 + (k % 3) * .018), -.05 + (k % 3) * .05, Math.cos(k * 2.4) * (.12 + (k % 3) * .018)] }); G.push(g);
  g = new Geo(); g.add(star(.21, .55, .58), KIND[1], { rough: .25, glow: .1 }); G.push(g);
  g = new Geo(); g.add(sph(.165, .165, .165, 20, 14), (x, y, z) => { const a = Math.atan2(y, x) + Math.hypot(x, y) * 9; return mix('#3fb8f0', '#ffffff', clamp(Math.sin(a * 3) * 3)); }, { rough: .12 }); G.push(g);
  g = new Geo(); for (const q of [-1, 1]) { g.add(lathe(q > 0 ? [[.17, .035], [.185, .06], [.165, .1], [.09, .15], [0, .165]] : [[0, -.165], [.09, -.15], [.165, -.1], [.185, -.06], [.17, -.035]], 20, 3), (x, y) => mix('#6fd05a', '#c6f59c', clamp(y * 3 + .45)), { rough: .45, glow: .08 }); for (let k = 0; k < 14; k++) g.add(sph(.03, .024, .03, 6, 4), '#a5e886', { at: [Math.sin(k / 14 * TAU) * .17, q * .042, Math.cos(k / 14 * TAU) * .17], rough: .6 }); } g.add(lathe([[0, -.035], [.155, -.035], [.165, 0], [.155, .035], [0, .035]], 18, 2), '#fff6e6', { rough: .5 }); G.push(g);
  g = new Geo(); g.add(sph(.14, .13, .13, 18, 12), KIND[4], { rough: .14 }); for (const q of [-1, 1]) { const f = grid(16, 2, (u, v) => { const w = (u - .5) * 2; return [q * (.11 + v * .15), w * (.03 + v * .12), Math.sin(u * TAU * 2.5) * .03 * v]; }); g.add(f, '#e4d2ff', { rough: .3 }).add(flip(f), '#d2b8ff', { rough: .3 }); } G.push(g);
  g = new Geo(); g.add(heart(.33, .3), KIND[5], { rough: .15, glow: .06 }); G.push(g);
  g = new Geo(); g.add(sph(.185, .185, .06, 28, 16), (x, y) => mix('#ff8a1f', '#fff1d8', clamp(Math.sin(Math.atan2(y, x) * 2 + Math.hypot(x, y) * 34) * 3)), { rough: .16 }); g.add(tube(t => [0, -.17 - t * .24, 0], 1, .02, 7), '#fffaf2', { rough: .4 }); G.push(g);
  return G.map(q => q.build());
}
export const noteGeo = [0, 1].map(two => () => { const g = new Geo(), W = '#ffffff', o = { rough: .2, glow: .25 }; const b = (x) => { g.add(sph(.15, .11, .09, 14, 10), W, { at: [x, -.22, 0], rot: [0, 0, .35], ...o }); g.add(tube(t => [x + .125, -.2 + t * .5, 0], 1, .032, 7), W, o); }; b(two ? -.2 : 0); if (two) { b(.2); g.add(rbox(.47, .1, .07, .03, 2), W, { at: [.125, .3, 0], ...o }); } else g.add(tube(t => [.125 + Math.sin(t * 2.2) * .16, .3 - t * .24, 0], 8, t => .05 * (1 - t * .7), 7), W, o); return g.build(); });

// ---- road & ground ------------------------------------------------------
export function tileGeo(w = 1.1, d = 1.95) { const g = new Geo(); g.add(rbox(w, .2, d, .085, 3), '#ffffff', { rough: .75, ao: [-.12, .06, .78] });
  for (let k = 0; k < 9; k++) { const x = -.36 + (k % 3) * .36, z = -.62 + (k / 3 | 0) * .62; g.add(sph(.04, .012, .04, 8, 4), '#e6c9ad', { at: [x, .1, z], rough: .9 }); } return g.build(); }
export function groundMesh(mat = candy) { const g = new Geo(); g.add(grid(1, 40, (u, v) => { const z = lerp(12, -120, v * v * .7 + v * .3); return [(u - .5) * 260, 0, z]; }), (x, y, z) => mix(mix('#7cc97a', '#93d488', ss(8, -8, z)), '#c3e6a4', ss(-8, -60, z)), { rough: .95 }); const m = g.mesh(mat, false, true); return m; }
export const flowerGeo = (c, c2) => { const g = new Geo(); g.add(tube(t => [Math.sin(t * 2) * .03, t * .36, 0], 3, .022, 5), '#4fae5e'); for (const q of [-1, 1]) g.add(sph(.1, .02, .05, 8, 4), '#5cc06a', { at: [q * .1, .12, 0], rot: [0, 0, q * .5] }); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; g.add(sph(.085, .1, .03, 8, 6), c, { at: [Math.sin(a) * .115, .44 + Math.cos(a) * .115, .02], rot: [0, 0, -a], rough: .5, glow: .05 }); } g.add(sph(.07, .07, .045, 10, 6), c2, { at: [0, .44, .05], rough: .5, glow: .1 }); return g.build(); };
export const sprinkleGeo = () => new Geo().add(tube(t => [(t - .5) * .2, 0, 0], 1, .045, 7), '#ffffff', { rough: .4 }).build();

// ---- scenery ------------------------------------------------------------
const mini = (g, k, at, s = 1) => { const c = KIND[k]; if (k === 5) g.add(heart(.34 * s, .3), c, { at, rough: .18 }); else if (k === 1) g.add(star(.22 * s, .5, .58), c, { at, rough: .25 }); else g.add(sph(.17 * s, .17 * s, .17 * s, 16, 10), c, { at, rough: .15 }); };
export function tree(c1, c2, seed) { const g = new Geo(), S = seeded(seed), W = seeded(seed + 7); g.add(tube(t => [Math.sin(t * 2) * .08, t * 1.7, 0], 8, t => .2 - t * .06, 14), (x, y) => mix('#a8622f', '#c98447', clamp(y * .6)), { rough: .6 }); g.add(tube(t => { const r = .2 - t * .055, a = t * 15; return [Math.sin(t * 2) * .08 + Math.sin(a) * r, t * 1.7, Math.cos(a) * r]; }, 40, .035, 6), '#fff2e2', { rough: .4 });
  const pf = [[0, 2.5, 0, .85], [-.72, 2.2, .05, .62], [.72, 2.2, .05, .62], [-.35, 3.0, 0, .62], [.4, 2.95, 0, .58], [0, 2.05, .35, .55], [0, 2.4, -.5, .7]];
  for (const [x, y, z, r] of pf) g.add(sph(r, r * .94, r, 22, 14), (X, Y) => mix(c2, c1, clamp((Y + y - 1.7) * .75)), { at: [x, y, z], rough: .92, glow: .04 });
  for (let k = 0; k < 9; k++) { const q = pf[k % 6], a = (S() - .5) * 2.2, b = (S() - .3) * 1.4; mini(g, W() * 7 | 0, [q[0] + Math.sin(a) * Math.cos(b) * q[3] * .98, q[1] + Math.sin(b) * q[3] * .93, q[2] + Math.cos(a) * Math.cos(b) * q[3] * .98], .95); } const m = g.mesh(); m.name = 'tree'; return m; }
export function lolly(c1, c2, h = 2) { const g = new Geo(), Y = h + .75; g.add(tube(t => [0, t * h, 0], 1, .075, 10), '#fffaf2', { rough: .4 }); g.add(sph(.95, .95, .27, 40, 24), (x, y) => mix(c1, '#ffffff', clamp(y * .12)), { at: [0, Y, 0], rough: .12 });
  for (const f of [1, -1]) g.add(tube(t => { const q = .86 * (1 - t) ** .8, a = t * 3.1 * TAU * f; return [Math.cos(a) * q, Math.sin(a) * q, f * .27 * Math.sqrt(Math.max(0, 1 - (q / .95) ** 2))]; }, 90, t => lerp(.075, .05, t), 8), c2, { at: [0, Y, 0], rough: .12 });
  const y = h - .12; for (const q of [-1, 1]) g.add(sph(.2, .11, .07, 14, 8), c1, { at: [q * .2, y, .08], rot: [0, 0, q * .3], rough: .3 }); g.add(sph(.07, .07, .07, 10, 8), gold, { at: [0, y, .12], rough: .2 }); const m = g.mesh(); m.name = 'lolly'; return m; }
export function cane(c = '#ff5f7f') { const g = new Geo(), P = t => { if (t < .68) return [0, t / .68 * 2.2, 0]; const a = (t - .68) / .32 * Math.PI * 1.08; return [.42 - Math.cos(a) * .42, 2.2 + Math.sin(a) * .42, 0]; }; g.add(tube(P, 40, .14, 14), '#fffaf4', { rough: .16 });
  for (const f of [0, Math.PI]) g.add(tube(t => { const p = P(t), a = t * 34 + f, k = t < .68 ? 0 : (t - .68) / .32 * Math.PI * 1.08, n = [Math.cos(k), -Math.sin(k)]; const q = Math.cos(a) * .118; return [p[0] - n[0] * q, p[1] - n[1] * q, Math.sin(a) * .118]; }, 150, .052, 6), c, { rough: .16 }); const m = g.mesh(); m.name = 'cane'; return m; }
export function gumdrops(seed) { const g = new Geo(), S = seeded(seed); [[-.62, 0, .46], [.6, .1, .5], [0, .28, .62], [0, -.45, .5]].forEach(([x, z, r], k) => { const c = PAINT[(S() * 7) | 0]; g.add(lathe([[0, 0], [r * 1.02, 0], [r * 1.08, r * .25], [r * .8, r * 1.2], [r * .45, r * 1.55], [0, r * 1.62]], 24, 3), (x, y) => mix(c, '#ffffff', clamp(y / r * .35)), { at: [x, 0, z], rough: .6, glow: .08 }); for (let j = 0; j < 14; j++) { const y = S() * r * 1.2, a = S() * TAU, q = r * (1.09 - y / r * .3); g.add(sph(.03, .03, .03, 5, 4), '#ffffff', { at: [x + Math.sin(a) * q, y, z + Math.cos(a) * q], rough: .3 }); } }); const m = g.mesh(); m.name = 'gumdrops'; return m; }
export function sundae(c1, c2, sauce) { const g = new Geo(); // ice-cream mountain
  g.add(lathe([[0, 5.2], [1.5, 5], [2.9, 3.9], [3.7, 2.2], [4.1, .6], [4.3, 0]], 48, 4, (f, v, r, y) => [r * (1 + .025 * Math.sin(f * 9 + y)), y]), (x, y) => mix(c2, c1, clamp(y / 5)), { rough: .8 });
  g.add(lathe([[0, 5.32], [1.55, 5.12], [2.75, 4.25], [3.2, 3.5], [3.1, 3.42]], 72, 4, (f, v, r, y) => { const k = clamp((v - .4) / .6), d = (.5 + .5 * Math.sin(f * 5)) * .6 + (.5 + .5 * Math.sin(f * 8 + 1)) * .5; return [r + k * d * .42, y - k * d * 1.25]; }), sauce, { rough: .12 });
  g.add(sph(.62, .6, .62, 24, 16), '#f0304c', { at: [0, 5.75, 0], rough: .12 }); const S = seeded(3); for (let k = 0; k < 40; k++) { const a = S() * TAU, y = 3.3 + S() * 1.7, r = lerp(3.32, 1.75, (y - 3.3) / 1.75); g.add(tube(t => [(t - .5) * .32, 0, 0], 1, .07, 5), KIND[k % 7], { at: [Math.sin(a) * r, y, Math.cos(a) * r], rot: [0, a, S() * 3], rough: .3 }); } return g.mesh(candy, false, false); }
export function hill(c1, c2, r, h, dots, mat = candy) { const g = new Geo(); g.add(sph(r, h, r * .6, 48, 24), (x, y) => mix(c2, c1, clamp(y / h)), { rough: .95 }); if (dots) { const S = seeded(dots); for (let k = 0; k < 34; k++) { const a = S() * Math.PI, b = .15 + S() * 1.1; const n = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; g.add(sph(.45, .3, .45, 10, 6), pickS(S, ['#ffffff', '#ffd3e4', '#ffe9a8', '#d8ccff']), { at: [n[0] * r, n[1] * h, n[2] * r * .6], rough: .8 }); } } return g.mesh(mat, false, false); }
const pickS = (S, a) => a[S() * a.length | 0];
export function cloud(seed, tint = '#ffffff') { const g = new Geo(), S = seeded(seed); [[-1.5, 0, .75], [-.6, .35, 1], [.5, .5, 1.1], [1.5, .1, .85], [0, -.15, 1], [2.2, -.15, .5], [-2.2, -.15, .5]].forEach(([x, y, r]) => g.add(sph(r, r * .85, r * .8, 20, 14), (X, Y) => mix('#efeaff', tint, clamp((Y + y) * .9 + .7)), { at: [x, y, S() * .5], rough: 1, glow: .3 })); return g.mesh(candy, false, false); }
export function rainbowBand(i) { const R = 20.5 - i * .84; return new Geo().add(grid(8, 90, (u, v) => { const a = Math.PI * (1 - v), b = u * TAU; return [Math.cos(a) * (R + .43 * Math.cos(b)), Math.sin(a) * (R + .43 * Math.cos(b)), .43 * Math.sin(b)]; }, true), '#ffffff').build(); }

// ---- wagon --------------------------------------------------------------
export function makeWagon() {
  const root = new Group(), sq = new Group(); root.add(sq); const g = new Geo(), n = 3.2, P = (a) => { const c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** (2 / n), Math.sign(s) * Math.abs(s) ** (2 / n)]; };
  const wall = (y0, y1, a0, a1, off, wob) => grid(72, 10, (u, v) => { const [c, s] = P(u * TAU), k = lerp(a0, a1, v), w = wob ? 1 + .012 * Math.sin(u * TAU * 26) : 1; return [c * (.98 * k + off) * w, lerp(y0, y1, v), s * (.62 * k + off) * w]; }, true);
  g.add(wall(.42, 1.02, .78, 1, 0, 1), (x, y) => mix('#e0a152', '#ffd890', clamp((y - .4) * 1.7)), { rough: .7 }); g.add(flip(wall(.46, 1.02, .74, .95, 0)), '#ffe3b0', { rough: .8 });
  g.add(grid(40, 3, (u, v) => { const [c, s] = P(u * TAU); return [c * .9 * v, .84, s * .56 * v]; }, true), '#e8b46c', { rough: .8 }); g.add(flip(grid(40, 3, (u, v) => { const [c, s] = P(u * TAU); return [c * .77 * v, .42, s * .48 * v]; }, true)), '#c98a3f');
  for (let r = 0; r < 3; r++) g.add(tube(t => { const [c, s] = P(t * TAU), k = lerp(.8, .97, r / 2.6); return [c * (.985 * k + .012), .5 + r * .16, s * (.63 * k + .012)]; }, 72, .014, 4), '#c98a3f', { rough: .8 });
  const L = f => (.5 + .5 * Math.sin(f * 9)) * .7 + (.5 + .5 * Math.sin(f * 13 + 2)) * .3; // icing rim
  g.add(grid(110, 10, (u, v) => { const f = u * TAU, [c, s] = P(f), q = v * Math.PI * 1.25 - .5, d = clamp((v - .6) / .4) * L(f) * .24; return [c * (.965 + Math.sin(q) * .075), 1.03 + Math.cos(q) * .07 - d, s * (.605 + Math.sin(q) * .075)]; }, true), '#ff8fc0', { rough: .2 });
  for (const q of [-1, 1]) g.add(heart(.34, .2), '#ff5f8f', { at: [0, .68, q * .6], rot: [0, q > 0 ? 0 : Math.PI, 0], rough: .2 });
  g.add(tube(t => [.95 + t * .75, .62 + Math.sin(t * Math.PI) * -.1 + t * .16, .0], 10, .035, 8), '#ff5f8f', { rough: .3 }); g.add(tube(t => [-.55 + t * 1.1, .34, 0], 1, .05, 8), '#c98a3f');
  const body = g.mesh(); sq.add(body); const wg = new Geo(); // cookie wheels
  wg.add(lathe([[0, .09], [.24, .09], [.32, .06], [.34, 0], [.32, -.06], [.24, -.09], [0, -.09]], 28, 2), '#d8944a', { rot: [Math.PI / 2, 0, 0], rough: .85 }); wg.add(lathe([[0, .12], [.2, .12], [.25, .08], [.25, -.08], [.2, -.12], [0, -.12]], 24, 2), '#ffb3d1', { rot: [Math.PI / 2, 0, 0], rough: .25 }); for (let k = 0; k < 6; k++) for (const z of [-1, 1]) wg.add(sph(.03, .03, .02, 8, 6), '#ffffff', { at: [Math.sin(k * 1.047) * .15, Math.cos(k * 1.047) * .15, z * .125], rough: .3 }); wg.add(sph(.065, .065, .16, 12, 8), gold, { rough: .2 });
  const wb = wg.build(), wheels = [[-.58, .6], [.58, .6], [-.58, -.6], [.58, -.6]].map(([x, z]) => { const m = new Mesh(wb, candy); m.castShadow = true; m.position.set(x, .34, z * .98); root.add(m); return m; });
  // heap positions, bottom to top
  const S = seeded(17), slots = []; let y = .93; for (const [nx, nz, sx, sz] of [[5, 3, .3, .3], [6, 3, .29, .31], [5, 3, .3, .29], [4, 3, .3, .27], [4, 2, .27, .26], [3, 2, .25, .24], [2, 2, .22, .2], [1, 1, 0, 0]]) { const row = []; for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) row.push([(a - (nx - 1) / 2) * sx + (S() - .5) * .07, y + S() * .04 - Math.abs(a - (nx - 1) / 2) * .035, (b - (nz - 1) / 2) * sz + (S() - .5) * .06, S() * TAU, S() * TAU]); row.sort(() => S() - .5); slots.push(...row); y += .185; }
  return { root, sq, body, wheels, slots, key: 'wagon', r: 1, h: 1.5 };
}

// ---- castle -------------------------------------------------------------
const FLAV = { cookie: ['#eeb56b', '#d58d43', '#7a4022', '#5c2c14'], straw: ['#ffe3ec', '#f3bfd0', '#c74a72', '#9a2f56'], choco: ['#a8683f', '#83492a', '#4e2613', '#371809'], cream: ['#fff0d2', '#ecd09c', '#c98a4a', '#9c6330'] };
export function makeCastle(flavor = 'cookie') {
  const [w1, w2, r1, r2] = FLAV[flavor], root = new Group(), wall = new Geo(), roof = new Geo(), trim = new Geo(), wp = [], rp = [], tag = (g, a, id) => { while (a.length < g.p.length / 3) a.push(id); }; let ti = 0; // wall & roof can be painted; trim cannot
  const wc = (x, y) => mix(w2, w1, clamp(y * .22 + .25)), W = { rough: .82 };
  const wins = [], win = (x, y, z, s = 1, ry = 0) => { const a = new Shape(); a.moveTo(-.34 * s, -.5 * s); a.lineTo(-.34 * s, .22 * s); a.absarc(0, .22 * s, .34 * s, Math.PI, 0, true); a.lineTo(.34 * s, -.5 * s); a.closePath(); trim.add(extrude(a, .1, .1 * s, 10), cream, { at: [x, y, z], rot: [0, ry, 0], rough: .5 }); const nx = Math.sin(ry), nz = Math.cos(ry); const v0 = trim.p.length / 3; trim.add(extrude(a, .06, .01, 10, 1), '#ffd95e', { at: [x + nx * .16, y, z + nz * .16], rot: [0, ry, 0], scale: .86, glow: .75, rough: .3 }); wins.push({ x, y, z: z + .16, s, a: v0, b: trim.p.length / 3, on: true, k: 1 }); trim.add(rbox(.06 * s, 1.0 * s, .06, .02, 1), cream, { at: [x + nx * .2, y, z + nz * .2], rot: [0, ry, 0] }); trim.add(rbox(.6 * s, .06 * s, .06, .02, 1), cream, { at: [x + nx * .2, y + .05 * s, z + nz * .2], rot: [0, ry, 0] }); };
  const tw = (x, z, r, h, rh, seed) => { const at = [x, 0, z];
    wall.add(grid(46, Math.round(h / .3), (u, v) => { const f = u * TAU, y = v * h, q = r * (1.06 - .06 * ss(0, h * .25, y)); return [Math.sin(f) * q, y, Math.cos(f) * q]; }, true), wc, { at, ...W }); tag(wall, wp, ti);
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; trim.add(sph(r * .27, .24, r * .27, 14, 10), cream, { at: [x + Math.sin(a) * r * 1.03, h - .02, z + Math.cos(a) * r * 1.03], rough: .45 }); }
    roof.add(lathe([[r * 1.24, h + .12], [r * 1.1, h + .5], [r * .72, h + rh * .42], [r * .34, h + rh * .74], [.06, h + rh], [0, h + rh]], 40, 5), (X, y) => mix(r2, r1, clamp((y - h) / rh + .15)), { at, rough: .3 }); tag(roof, rp, 5 + ti++);
    const S = seeded(seed), p = [S() * 6, S() * 6]; trim.add(lathe([[0, h + rh + .04], [.12, h + rh - .06], [r * .4, h + rh * .72], [r * .62, h + rh * .53], [r * .66, h + rh * .5], [r * .58, h + rh * .5]], 56, 3, (f, v, q, y) => { const k = clamp((v - .4) / .5), d = ((.5 + .5 * Math.sin(f * 5 + p[0])) * .65 + (.5 + .5 * Math.sin(f * 7 + p[1])) * .35) * k * rh * .2; return [q + .035 + d * r / rh * .62, y - d]; }), cream, { at, rough: .4 });
    trim.add(lathe([[r * 1.27, h + .16], [r * 1.3, h + .06], [r * 1.05, h]], 36, 1), cream, { at, rough: .5 });
    trim.add(star(.42, .4), gold, { at: [x, h + rh + .34, z], rough: .2, glow: .3 }); };
  tw(-5.7, -.6, 1.15, 5.7, 3.1, 3); tw(5.7, -.6, 1.15, 5.7, 3.1, 4); tw(-3.2, -2.1, 1.3, 8.0, 3.6, 5); tw(3.2, -2.1, 1.3, 8.0, 3.6, 6); tw(0, -2.6, 1.75, 9.9, 4.4, 7);
  for (const g of [-1, 1]) wall.add(rbox(3.7, 4.1, 2.4, .2, 3, .3), wc, { at: [g * 3.55, 2.02, -1], ...W }), tag(wall, wp, g < 0 ? 10 : 11); wall.add(rbox(4, 4.4, 1, .1, 2, .4), wc, { at: [0, 2.2, -2.2], ...W });
  for (let k = 0; k < 9; k++) for (const g of [-1, 1]) trim.add(sph(.27, .25, .3, 14, 10), cream, { at: [g * (2.35 + k * .36), 4.12, .12], rough: .45 });
  // icing swags and gumdrop studs
  for (const g of [-1, 1]) { for (let k = 0; k < 2; k++) trim.add(tube(t => [g * (2.6 + k * 1.05 + t * 1.0), 3.55 - Math.sin(t * Math.PI) * .32, .24], 16, .07, 7), cream, { rough: .4 }); for (let k = 0; k < 7; k++) trim.add(lathe([[0, .34], [.12, .3], [.21, .05], [.2, 0]], 14, 3), KIND[(k + (g > 0 ? 3 : 0)) % 7], { at: [g * (2.5 + k * .43), 0, .55], rough: .3, glow: .08 }); }
  // gatehouse with a real opening
  const out = new Shape(); out.moveTo(-2.15, 0); out.lineTo(-2.15, 3.0); out.absarc(0, 3.0, 2.15, Math.PI, 0, true); out.lineTo(2.15, 0); out.closePath(); const hole = new Path(); hole.moveTo(-1.45, 0); hole.lineTo(-1.45, 2.75); hole.absarc(0, 2.75, 1.45, Math.PI, 0, true); hole.lineTo(1.45, 0); hole.closePath(); out.holes.push(hole);
  wall.add(extrude(out, 1.9, .06, 28, 2), wc, { at: [0, 0, .75], ...W }); tag(wall, wp, 12);
  for (let k = 0; k <= 16; k++) { const a = Math.PI - k / 16 * Math.PI; trim.add(sph(.2, .2, .18, 14, 10), cream, { at: [Math.cos(a) * 2.18, 3.0 + Math.sin(a) * 2.18, 1.72], rough: .45 }); } for (let k = 0; k < 7; k++) for (const g of [-1, 1]) trim.add(sph(.2, .2, .18, 14, 10), cream, { at: [g * 2.18, 2.62 - k * .42, 1.72], rough: .45 });
  trim.add(heart(1.05, .22), '#ff5f8f', { at: [0, 4.98, 1.85], rough: .16, glow: .1 }); 
  win(-3.05, 2.15, .24, 1); win(-4.35, 2.15, .24, 1); win(3.05, 2.15, .24, 1); win(4.35, 2.15, .24, 1); for (const g of [-1, 1]) { win(g * 5.7, 4.3, .62, .9, 0); win(g * 3.2, 5.6, -.74, 1.05, 0); win(g * 3.2, 7.1, -.74, .7, 0); } win(0, 7.1, -.78, 1.35, 0); trim.add(star(.5, .3), gold, { at: [0, 8.9, -.72], rough: .2, glow: .3 });
  // the room behind the door
  const room = new Geo(); room.add(rbox(3.3, 4.6, .1, .03, 1), (x, y) => (Math.sin(x * 9) > 0 ? '#ffd6e6' : '#ffeaf2'), { at: [0, 2.2, -.55], glow: .55 }); for (const g of [-1, 1]) room.add(rbox(.1, 4.4, 2.2, .03, 1), '#ffc9dd', { at: [g * 1.5, 2.1, .5], glow: .35 }); room.add(rbox(3, .06, 2.6, .02, 1), '#ff7fae', { at: [0, .05, .7], glow: .2 });
  for (let k = 0; k < 5; k++) room.add(heart(.32, .2), KIND[[5, 1, 2, 3, 4][k]], { at: [(k - 2) * .5, 3.25 - Math.cos((k - 2) * .55) * .28, -.42], glow: .4 }); room.add(torus(.42, .05, 24, 6), gold, { at: [0, 3.15, .5], rot: [Math.PI / 2, 0, 0], glow: .5 }); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; room.add(sph(.075, .11, .075, 8, 6), '#fff6c8', { at: [Math.sin(a) * .42, 3.28, .5 + Math.cos(a) * .42], glow: 1.4 }); } room.add(tube(t => [0, 3.15 + t * .9, .5], 1, .025, 5), gold);
  const doors = [-1, 1].map(g => { const s = new Shape(); s.moveTo(0, .02); s.lineTo(0, 2.75); const N = 12; for (let k = 0; k <= N; k++) { const a = k / N * Math.PI / 2; s.lineTo(1.4 - Math.cos(a) * 1.4, 2.75 + Math.sin(a) * 1.4); } s.lineTo(1.4, .02); s.closePath(); const d = new Geo(); d.add(extrude(s, .12, .03, 6, 2), (x, y) => mix('#6d351b', '#a05a30', clamp(y * .3)), { rough: .3 });
    for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) d.add(rbox(.52, .68, .06, .05, 2), '#b06a3c', { at: [.4 + k * .62, .55 + j * .85, .09], rough: .28 }); d.add(heart(.62, .22), '#ff5f8f', { at: [.72, 1.75, .17], rough: .15, glow: .12 }); d.add(sph(.1, .1, .1, 14, 10), gold, { at: [1.2, 1.25, .16], rough: .15, glow: .15 });
    const m = d.mesh(), p = new Group(); m.scale.x = 1; if (g > 0) { m.scale.x = -1; } p.position.set(g * 1.42, 0, 1.5); p.add(m); return p; });
  const wallM = wall.mesh(), roofM = roof.mesh(), trimM = trim.mesh(), roomM = room.mesh(candy, false, false); root.add(wallM, roofM, trimM, roomM, ...doors);
  wallM.userData.part = Uint8Array.from(wp); roofM.userData.part = Uint8Array.from(rp);
  return { root, wall: wallM, roof: roofM, trim: trimM, room: roomM, doors, wins, h: 14.5 };
}
export function plazaMesh() { const g = new Geo(); g.add(lathe([[0, .1], [8.6, .1], [9.3, .1], [9.6, .06], [9.7, -.1]], 72, 1), (x, y, z) => { const r = Math.hypot(x, z), a = Math.atan2(x, z); return r > 8.6 ? '#fff4ea' : r > 6.3 ? (Math.sin(a * 18) > 0 ? '#ffc0d8' : '#ffd6e4') : r > 5.9 ? '#fff4ea' : '#ffd0e0'; }, { rough: .55 }); g.add(lathe([[0, .115], [5.9, .115]], 72, 1), '#ffe0ea', { rough: .55 }); g.add(heart(4.6, .01), '#ffb2cf', { at: [0, .1, .3], rot: [-Math.PI / 2, 0, 0], scale: [1, 1, .035], rough: .55 }); for (let k = 0; k < 40; k++) { const a = k / 40 * TAU; g.add(sph(.22, .17, .22, 12, 8), k % 2 ? '#fff7ee' : KIND[k / 2 % 7 | 0], { at: [Math.sin(a) * 9.15, .12, Math.cos(a) * 9.15], rough: .3 }); }
  g.add(rbox(3.0, .06, 6.5, .03, 2), '#ff86ae', { at: [0, .13, -4.6], rough: .7 }); return g.mesh(candy, false, true); }

// ---- the great cake: every tier is four quarters, served one by one -----
function quarter(r, H, c, c2, kinds, t, q) {
  const g = new Geo(), A = TAU / 4, a0 = -TAU / 8 + q * A, am = a0 + A / 2, C = [Math.sin(am) * r * .5, H * .5, Math.cos(am) * r * .5], at = [-C[0], -C[1], -C[2]], on = (f, R, y) => [Math.sin(f) * R + at[0], y + at[1], Math.cos(f) * R + at[2]];
  g.add(grid(14, 1, (u, v) => { const f = a0 + u * A; return [Math.sin(f) * r, v * H, Math.cos(f) * r]; }), (x, y) => mix(c, '#ffffff', clamp(y * .35)), { at, rough: .45 });
  const pr = f => { const d = (.5 + .5 * Math.sin(f * 12 + t)) * .17; return [[r, H - .18 - d], [r + .055, H - .15 - d], [r + .05, H - .07], [r - .02, H + .015], [r * .8, H + .035], [0, H + .035]]; };
  g.add(grid(26, 5, (u, v) => { const f = a0 + u * A, p = pr(f)[Math.round(v * 5)]; return [Math.sin(f) * p[0], p[1], Math.cos(f) * p[0]]; }), cream, { at, rough: .4 });
  for (const f of [a0, a0 + A]) for (const [y0, y1, k] of [[0, .2, '#ffdf98'], [.2, .27, cream], [.27, .33, '#ff6f9c'], [.33, H - .05, '#ffdf98'], [H - .05, H + .03, cream]]) { const w = grid(1, 1, (u, v) => { const y = lerp(y0, y1, v); return [Math.sin(f) * u * r, y, Math.cos(f) * u * r]; }); g.add(w, k, { at, rough: .8 }).add(flip(w), k, { at, rough: .8 }); }
  const inside = f => { const d = ((f - a0) % TAU + TAU) % TAU; return d < A - 1e-4; }, n = Math.round(r * 13), m = Math.round(r * 8);
  for (let k = 0; k < n; k++) { const f = k / n * TAU; if (inside(f)) g.add(sph(.1, .09, .1, 10, 8), cream, { at: on(f, r + .02, .05), rough: .45 }); }
  for (let k = 0; k < m; k++) { const f = (k + .5 * (t % 2)) / m * TAU; if (!inside(f)) continue; if (k % 2) g.add(heart(.24, .25), c2, { at: on(f, r + .03, .28), rot: [0, f, 0], rough: .2 }); else g.add(sph(.085, .085, .06, 12, 8), KIND[kinds[(t + k) % kinds.length]], { at: on(f, r + .03, .28), rot: [0, f, 0], rough: .15 }); }
  return { m: g.mesh(), C };
}
export function makeCake(tiers, kinds) {
  const root = new Group(), g = new Geo(), Rr = [1.28, 1.0, .74, .5], H = .62; let y = .12; const parts = [];
  g.add(lathe([[0, .12], [1.42, .12], [1.5, .06], [1.42, 0]], 48, 1), '#fff6dd', { rough: .3 }); for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; g.add(sph(.07, .07, .07, 8, 6), gold, { at: [Math.sin(a) * 1.44, .06, Math.cos(a) * 1.44], rough: .2, glow: .2 }); } root.add(g.mesh());
  for (let t = 0; t < tiers; t++) { for (const q of [0, 1, 3, 2]) { const { m, C } = quarter(Rr[t], H, PAINT[kinds[t % kinds.length]], ROOF[kinds[t % kinds.length]], kinds, t, q); m.position.set(C[0], y + C[1], C[2]); root.add(m); parts.push({ m, home: m.position.clone(), t, on: true, g: 1 }); } y += H; }
  const candles = [-1, 0, 1].map(k => { const c = new Geo(), hh = .5; c.add(tube(t => [0, t * hh, 0], 14, .055, 10), (x, Y) => (Math.sin(Y * 30 + Math.atan2(x, .05)) > 0 ? ['#7fd0ff', '#ff8fc0', '#ffd84d'][k + 1] : '#ffffff'), { rough: .3 }); c.add(tube(t => [0, hh + t * .07, 0], 1, .012, 5), '#5a2a1a'); const m = c.mesh(), f = new Geo().add(lathe([[0, 0], [.06, .05], [.07, .12], [.03, .24], [0, .3]], 12, 3), (x, Y) => mix('#ff6a1a', '#ffd95a', clamp(1 - Y * 3.4)), { glow: 1.1 }).mesh(candy, false, false); f.position.y = hh + .03; m.add(f); m.scale.setScalar(1.25); const rr = tiers > 1 ? Rr[tiers - 1] * .62 : .6; m.position.set(k * rr, y - .02, k === 0 ? -.08 : .1); root.add(m); return { m, f, lit: true, r: .3 }; });
  return { root, parts, tiers, candles, top: y, h: y + .8 };
}

// ---- misc ---------------------------------------------------------------
export function makeMoon() { // the sleepy moon in a nightcap
  const root = new Group(), sq = new Group(); root.add(sq); const b = new Geo(), surf = (x, y) => Math.sqrt(Math.max(.01, 1 - x * x - y * y)) * .8;
  b.add(sph(1.12, 1.12, .8, 40, 26), (x, y) => mix('#ffcf5e', '#fff3b8', clamp(y * .55 + .55)), { rough: .45, glow: .5 });
  for (const [x, y, r] of [[-.78, -.42, .15], [.74, -.5, .11], [.86, .02, .08], [-.5, -.82, .09]]) b.add(sph(r, r, .04, 14, 8), '#f3bd4c', { at: [x, y, surf(x / 1.12, y / 1.12) * 1.0], rot: [-y * .7, x * .9, 0], glow: .3 });
  b.add(torus(.74, .15, 40, 12), '#fffaf2', { at: [-.12, .86, .05], rot: [.3, 0, .16], scale: [1, 1, .9], rough: .7, glow: .15 });
  b.add(tube(t => [-.12 - t * .2 + t * t * 1.5, .9 + Math.sin(t * 2.3) * 1.05, .02], 26, t => .74 * (1 - t) ** .8 + .05, 22), (x, y) => (Math.sin(y * 13 - x * 5) > 0 ? '#7f8ff5' : '#a9b8ff'), { rough: .7, glow: .2 });
  b.add(star(.3, .5, .55), '#fff6d0', { at: [1.22, 1.66, .06], rough: .3, glow: .6 });
  const F = face(b, surf, { y: -.02, dx: .36, s: 2.3, my: .15, cx: .66, cy: .1 }); sq.add(b.mesh(candy, false, false), F.eyes, F.happy, F.smile, F.open); return { root, sq, ...F, feet: [], aL: null, aR: null, r: 1.5, h: 1, key: 'moon' };
}
export function makeHand() { const g = new Geo(), W = '#ffffff', o = { rough: .5, glow: .3 }; g.add(sph(.3, .27, .17, 20, 14), W, { at: [0, -.52, 0], ...o }); g.add(tube(t => [-.1, -.42 + t * .42, .02], 3, .095, 12), W, o); g.add(sph(.1, .13, .13, 12, 8), W, { at: [.05, -.36, .08], ...o }); g.add(sph(.1, .13, .13, 12, 8), W, { at: [.18, -.4, .07], ...o }); g.add(tube(t => [-.24 - Math.sin(t * 1.4) * .1, -.58 + t * .2, .06], 4, .085, 10), W, o); g.add(tube(t => [Math.cos(t * TAU) * .21, -.83, Math.sin(t * TAU) * .13], 24, .06, 8), '#ff8fb8', { rough: .3, glow: .2 }); const m = g.mesh(candy, false, false); return m; }
function toShapes(d) { const sp = new ShapePath(), T = d.match(/[A-Za-z]|-?[\d.]+/g); let i = 0, c = '', x = 0, y = 0; const n = () => +T[i++]; while (i < T.length) { if (/[A-Za-z]/.test(T[i])) c = T[i++]; if (c === 'M') { x = n(); y = n(); sp.moveTo(x, -y); c = 'L'; } else if (c === 'L') { x = n(); y = n(); sp.lineTo(x, -y); } else if (c === 'H') { x = n(); sp.lineTo(x, -y); } else if (c === 'V') { y = n(); sp.lineTo(x, -y); } else if (c === 'Q') { const a = n(), b = n(); x = n(); y = n(); sp.quadraticCurveTo(a, -b, x, -y); } else if (c === 'C') { const a = n(), b = n(), e = n(), f = n(); x = n(); y = n(); sp.bezierCurveTo(a, -b, e, -f, x, -y); } else if (c === 'Z' || c === 'z') { sp.currentPath && sp.currentPath.closePath(); } } return sp; }
export function makeTitle() {
  const T = 'おかしのくにのパレード', cs = ['#ff4f86', '#ff8f2e', '#ffc21a', '#4fbf5f', '#3ba4ea', '#9a6cf0'], out = []; let x = 0; const S = .0108;
  [...T].forEach((c, k) => { const [w, d] = GLYPH[c], sp = toShapes(d); let sh = sp.toShapes(true); if (!sh.length || sh.some(q => q.holes.length > 2)) sh = sp.toShapes(false); const g = new Geo(); for (const s of sh) { g.add(extrude(s, 6, 7.5, 5, 2), '#fffaf4', { at: [-w / 2, 38, -7], rough: .4, glow: .12 }); g.add(extrude(s, 12, 2.6, 5, 2), (X, Y) => mix(cs[k % 6], '#ffffff', clamp((Y - 10) / 260)), { at: [-w / 2, 38, 5], rough: .14, glow: .1 }); } const m = g.mesh(candy, false, false); m.scale.setScalar(S); const o = { m, x: x + w / 2 * S, w: w * S, r: .5 }; x += w * S * 1.015; out.push(o); });
  for (const o of out) o.x -= x / 2; return out;
}
