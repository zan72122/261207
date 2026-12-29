// The cast: ten sweets, the princess, and the pony. Each builder returns a rig with separately moving parts.
import { Group, Mesh } from 'three';
import { Geo, TAU, sph, lathe, torus, tube, cap, rbox, grid, flip, heart, star, extrude, candy, makeMat, mix, lerp, clamp, seeded, grp } from './kit.js';

const DK = '#3b1622', BLUSH = '#ff7d9b';
// ---- faces ---------------------------------------------------------------
function placer(zf) { return (x, y, lift = 0) => { const e = .01, z = zf(x, y), nx = -(zf(x + e, y) - zf(x - e, y)) / (2 * e), ny = -(zf(x, y + e) - zf(x, y - e)) / (2 * e), l = Math.hypot(nx, ny, 1); return { at: [x + nx / l * lift, y + ny / l * lift, z + lift / l], rot: [-Math.asin(ny / l), Math.atan2(nx, 1), 0] }; }; }
export function face(body, zf, { y, dx = .17, s = 1, my = .13, cx = .3, cy = .09, big = 1, lashes = false }) {
  const P = placer(zf), eyes = new Geo(), happy = new Geo(), smile = new Geo(), open = new Geo();
  for (const g of [-1, 1]) {
    const e = P(g * dx, y, .004), r = e.rot, o = (ox, oy, oz) => [e.at[0] + ox * Math.cos(r[1]) + oz * Math.sin(r[1]), e.at[1] + oy - y, e.at[2] - ox * Math.sin(r[1]) + oz * Math.cos(r[1])];
    eyes.add(sph(.062 * s * big, .09 * s * big, .032 * s, 18, 12), (X, Y) => lashes ? mix(DK, '#c2566a', clamp(-Y / (.09 * s) * 1.15 - .05)) : mix(DK, '#8a3b3a', clamp(-Y / (.09 * s) * .9)), { at: o(0, 0, 0), rot: r, rough: .16 });
    eyes.add(sph(.024 * s * big, .029 * s * big, .012 * s, 10, 8), '#ffffff', { at: o(.018 * s, .036 * s, .027 * s), rot: r, glow: .9 });
    eyes.add(sph(.012 * s * big, .013 * s * big, .008 * s, 8, 6), '#ffffff', { at: o(-.02 * s, -.036 * s, .027 * s), rot: r, glow: .7 });
    if (lashes) for (const [a, l] of [[.55, .06], [1.0, .055]]) eyes.add(tube(t => { const q = Math.PI / 2 - g * a, rr = 1 + t * .55; return [Math.cos(q) * .068 * s * rr, Math.sin(q) * .098 * s * rr, .012]; }, 3, t => .011 * s * (1 - t * .8), 6), DK, { at: o(0, 0, 0), rot: r });
    happy.add(tube(t => [(t - .5) * .15 * s, (1 - (2 * t - 1) ** 2) * .07 * s - .02 * s, .012], 10, .017 * s, 6), DK, { at: o(0, 0, 0), rot: r, rough: .3 });
    const c = P(g * cx, y - cy * s, .002); body.add(sph(.072 * s, .046 * s, .012, 16, 8), BLUSH, { at: c.at, rot: c.rot, rough: .9, glow: .16 });
  }
  const m = P(0, y - my * s, .006);
  smile.add(tube(t => { const x = (t - .5) * .15 * s; const yy = -(1 - (2 * t - 1) ** 2) * .045 * s; const q = P(x, y - my * s + yy, .008); return q.at; }, 12, .015 * s, 6), '#7a2438', { rough: .3 });
  const D = (w, h, z, k) => grid(18, 4, (u, v) => { const a = u * TAU, c = Math.cos(a), q = Math.sin(a), yy = q > 0 ? q * h * .16 : q * h; return [c * w * v, yy * v, z + (1 - v * v) * k]; }, true);
  open.add(D(.082 * s, .115 * s, .004, .012), '#8f1f3c', { at: [m.at[0], m.at[1] + .03 * s, m.at[2]], rot: m.rot, rough: .5 });
  open.add(sph(.048 * s, .036 * s, .012, 12, 8), '#ff7f98', { at: [m.at[0], m.at[1] - .042 * s, m.at[2] + .012], rot: m.rot, rough: .5 });
  const E = eyes.mesh(candy, false, false), H = happy.mesh(candy, false, false), S = smile.mesh(candy, false, false), O = open.mesh(candy, false, false);
  E.position.y = y; H.position.y = y; H.visible = false; O.visible = false;
  return { eyes: E, happy: H, smile: S, open: O };
}
// ribbon bow: two flared loops and a knot
const bow = (g, x, y, z, s, c, knot = c, rx = 0) => { for (const q of [-1, 1]) g.add(grid(20, 8, (u, v) => { const a = u * TAU, k = Math.sin(Math.min(1, v * 1.08) * Math.PI * .86 + .12) ** .8; return [q * v * s, Math.sin(a) * s * .5 * (.18 + v * .82) * k, Math.cos(a) * s * .22 * k]; }, true), c, { at: [x, y, z], rot: [rx, 0, 0], rough: .3 }); g.add(sph(s * .24, s * .26, s * .24, 14, 10), knot, { at: [x, y, z + s * .06], rough: .22 }); };
const arm = (c, hand, r = .085, L = .24, extra) => { const g = new Geo().add(cap(r, L, 12), c, { rough: .45 }).add(sph(r * 1.35, r * 1.3, r * 1.35, 16, 12), hand || c, { at: [0, -L - r * .3, 0], rough: .45 }); if (extra) extra(g); return g.mesh(); };
const foot = (c, r = 1) => new Geo().add(sph(.145 * r, .1 * r, .19 * r, 18, 12), c, { at: [0, -.03, .05], rough: .4, ao: [-.12, .05, .75] }).mesh(candy, true, false);

// rig: root > sq (squash pivot at the feet) > body, top (pops off), arms, feet, face
function rig(d) {
  const root = new Group(), sq = new Group(), F = d.face; root.add(sq);
  const body = d.body.mesh(); sq.add(body, F.eyes, F.happy, F.smile, F.open);
  const top = new Group(); if (d.top) { top.add(d.top.mesh()); top.position.set(...(d.topAt || [0, 0, 0])); sq.add(top); }
  const [sx, sy, sz] = d.sh, aL = arm(d.ac, d.hc, d.ar, d.al, d.ax), aR = arm(d.ac, d.hc, d.ar, d.al, d.ax); aL.position.set(-sx, sy, sz); aR.position.set(sx, sy, sz); sq.add(aL, aR);
  const feet = []; if (d.fx) for (const g of [-1, 1]) { const f = foot(d.fc, d.fr); f.position.set(g * d.fx, .13, .04); f.userData.x = g * d.fx; root.add(f); feet.push(f); }
  return { root, sq, body, top, topY: d.topAt ? d.topAt[1] : 0, aL, aR, feet, ...F, h: d.h, key: d.key, color: d.color, band: d.band, kind: d.kind, r: d.r || .62 };
}
const drip = (prof, w, n, amp, seed, cone = 0) => { // icing cap whose lower rim runs down in soft drops
  const R = seeded(seed), ph = [R() * TAU, R() * TAU], len = f => (.5 + .5 * Math.sin(f * n + ph[0])) * .75 + (.5 + .5 * Math.sin(f * (n * 2 - 3) + ph[1])) * .25, y0 = prof[prof.length - 2][1];
  return lathe(prof, w, 1, (f, v, r, y) => { const k = clamp((v - .55) / .45), d = len(f) ** 1.6 * amp * k; return [r + d * cone + Math.sin(k * Math.PI) * .012, y - d]; });
};
const swirl = (y0, H, R, r, turns, seg = 60) => tube(t => { const a = t * turns * TAU, q = R * (1 - t) ** .85; return [Math.sin(a) * q, y0 + H * (t ** .92), Math.cos(a) * q]; }, seg, t => lerp(r, r * .22, t ** 1.1), 10);

const D = {};
D.cake = () => {
  const b = new Geo(), sponge = '#ffd98c', cream = '#fff7ec';
  b.add(rbox(1.0, .46, .84, .1), (x, y) => mix('#f5bd63', sponge, clamp(y * 3 + .8)), { at: [0, .33, 0], rough: .85 });
  b.add(rbox(1.05, .13, .89, .06), cream, { at: [0, .6, 0], rough: .5 });
  for (const [x, z, ry] of [[-.34, .43, 0], [0, .44, 0], [.34, .43, 0], [.51, .15, 1.57], [.51, -.2, 1.57], [-.51, .15, -1.57], [-.51, -.2, -1.57]]) { b.add(sph(.105, .075, .03, 14, 10), '#ff4d68', { at: [x, .6, z], rot: [0, ry, 0], rough: .25 }); b.add(sph(.055, .034, .034, 12, 8), '#ffc2cb', { at: [x, .6, z], rot: [0, ry, 0], rough: .3 }); }
  b.add(rbox(1.0, .2, .84, .08), sponge, { at: [0, .74, 0], rough: .85 });
  b.add(rbox(1.1, .2, .94, .1), cream, { at: [0, .92, 0], rough: .45 });
  const R = seeded(5); for (let k = 0; k < 18; k++) { const e = k / 18 * 4, s = e | 0, t = (e % 1 - .5) * .92, L = .08 + R() * .14, w = .075 + R() * .03; const [x, z] = s === 0 ? [t, .43] : s === 1 ? [.51, -t * .8] : s === 2 ? [-t, -.43] : [-.51, t * .8]; b.add(tube(q => [0, -L * q, 0], 2, w, 10), cream, { at: [x, .88, z], rough: .45 }); }
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; b.add(sph(.09, .075, .09, 12, 8), '#fffdf6', { at: [Math.sin(a) * .4, 1.04, Math.cos(a) * .32], rough: .45 }); }
  const t = new Geo(); t.add(lathe([[0, 0], [.2, .01], [.19, .08], [.1, .14], [0, .16]], 20, 3, (f, v, r, y) => [r * (1 + .08 * Math.sin(f * 7 + v * 5)), y]), cream, { rough: .45 });
  t.add(lathe([[0, .06], [.11, .08], [.21, .22], [.225, .34], [.16, .44], [0, .47]], 24, 4), (x, y) => mix('#ff6b6b', '#e81f3f', clamp(1.6 - y * 3.4)), { rough: .22 });
  for (let k = 0; k < 26; k++) { const y = .14 + (k % 5) * .06, a = k * 2.399, r = [.155, .2, .22, .222, .2][k % 5]; t.add(sph(.012, .02, .008, 6, 5), '#ffe08a', { at: [Math.sin(a) * r, y, Math.cos(a) * r], rot: [0, a, 0] }); }
  for (let k = 0; k < 6; k++) t.add(sph(.04, .015, .11, 10, 6), '#4fb558', { at: [Math.sin(k / 6 * TAU) * .09, .465, Math.cos(k / 6 * TAU) * .09], rot: [.35, k / 6 * TAU, 0], rough: .5 });
  t.add(cap(.016, .08, 6), '#4fb558', { at: [0, .55, 0] });
  return rig({ key: 'cake', band: '#ffbcd2', color: '#ffa9c4', kind: 0, body: b, face: face(b, () => .42, { y: .4, dx: .18, s: 1.1, my: .13, cx: .32 }), top: t, topAt: [0, 1.0, 0], sh: [.5, .42, .12], ac: '#ffcf80', hc: '#fff3df', fx: .23, fc: '#ef5670', h: 1.5 });
};
D.pudding = () => {
  const b = new Geo(), rad = y => .565 - (y - .16) * .21;
  b.add(lathe([[0, .1], [.5, .1], [.555, .13], [.565, .2], [rad(.5), .5], [rad(.86), .86], [.36, .93], [0, .95]], 36, 3), (x, y) => mix('#f7a92c', '#ffe07a', clamp((y - .1) * 1.5)), { rough: .2, glow: .05 });
  b.add(drip([[0, 1.0], [.2, 1.0], [.33, .985], [.405, .94], [.44, .87], [.46, .8], [.43, .77]], 60, 6, .2, 11, .21), '#8c3d12', { rough: .12 });
  const t = new Geo(); t.add(lathe([[0, 0], [.19, .0], [.21, .05], [.14, .11], [.13, .13], [.06, .18], [0, .2]], 28, 3, (f, v, r, y) => [r * (1 + .1 * Math.sin(f * 8 + v * 6)), y]), '#fff8ee', { rough: .45 });
  t.add(sph(.115, .11, .115, 20, 14), '#e81f3f', { at: [0, .26, 0], rough: .12 }); t.add(tube(q => [q * .07, .36 + q * .14, 0], 6, .012, 6), '#6fae4a');
  return rig({ key: 'pudding', band: '#ffe14d', color: '#ffd93b', kind: 1, body: b, face: face(b, (x, y) => Math.sqrt(Math.max(.01, rad(y) ** 2 - x * x)), { y: .5, dx: .18, s: 1.1, cx: .31 }), top: t, topAt: [0, .99, 0], sh: [.5, .52, .08], ac: '#ffc94d', fx: .22, fc: '#ef9a28', h: 1.35 });
};
D.donut = () => {
  const b = new Geo(), C = .72, R = .355, r = .245;
  b.add(torus(R, r, 44, 18), (x, y, z) => mix('#f0b566', '#cf8238', clamp(-z * 2.2 + .35)), { at: [0, C, 0], rough: .75 });
  b.add(grid(72, 12, (u, v) => { const a = u * TAU, w = 1.72 + .22 * Math.sin(a * 7) + .12 * Math.sin(a * 11 + 1), q = Math.PI / 2 + lerp(-w, w, v), k = r + .028 * Math.sin(v * Math.PI) ** .35; return [Math.cos(a) * (R + k * Math.cos(q)), Math.sin(a) * (R + k * Math.cos(q)), k * Math.sin(q)]; }, true), '#ff86bb', { at: [0, C, 0], rough: .2 });
  const S = seeded(9), cs = ['#fff07a', '#7fdcff', '#ffffff', '#a4f07c', '#c9a2ff'];
  for (let k = 0; k < 44; k++) { const a = S() * TAU, q = Math.PI / 2 + (S() - .5) * 2.2, x = Math.cos(a) * (R + .27 * Math.cos(q)), y = Math.sin(a) * (R + .27 * Math.cos(q)); if (y < .02 && Math.abs(x) < .47 && y > -.42) continue; b.add(tube(t => [(t - .5) * .075, 0, 0], 1, .018, 6), cs[k % 5], { at: [x, C + y, .272 * Math.sin(q)], rot: [Math.cos(q) * -Math.sin(a), Math.cos(q) * Math.cos(a), S() * 3], rough: .3 }); }
  const zf = (x, y) => { const p = Math.hypot(x, y - C) - R; return Math.sqrt(Math.max(.004, .273 ** 2 - p * p)); };
  return rig({ key: 'donut', band: '#ff72b8', color: '#ff5fb0', kind: 2, body: b, face: face(b, zf, { y: .64, dx: .235, s: 1.12, my: .2, cx: .4, cy: .1 }), sh: [.56, .66, .02], ac: '#dc9a4e', fx: .2, fc: '#b86a30', h: 1.35 });
};
D.ice = () => {
  const b = new Geo(), rad = y => lerp(.23, .47, (y - .14) / .72);
  b.add(lathe([[0, .1], [.19, .1], [.23, .14], [.47, .86]], 28, 3), (x, y) => mix('#d98d3c', '#f5bb6b', clamp(y * 1.2)), { rough: .8 });
  for (let k = 0; k < 9; k++) for (const g of [-1, 1]) b.add(tube(t => { const y = .15 + t * .7, a = k / 9 * TAU + g * t * 1.3, q = rad(y) + .004; return [Math.sin(a) * q, y, Math.cos(a) * q]; }, 10, .014, 4), '#c77a2e', { rough: .8 });
  b.add(lathe([[.4, .84], [.5, .86], [.53, .9], [.53, .97], [.5, 1.0], [.4, 1.0], [0, 1.0]], 28, 2), '#f0b05c', { rough: .8 });
  const t = new Geo(), c = (x, y) => mix('#8fe0c4', '#f2fff2', clamp(y * 1.25));
  t.add(lathe([[0, 0], [.4, 0], [.42, .1], [.3, .34], [.12, .56], [0, .62]], 24, 2), '#a9ecd3', { rough: .5 });
  t.add(swirl(.1, .68, .32, .185, 3.2, 72), c, { rough: .4 }); const S = seeded(4), cs = ['#6b3218', '#ff6f91', '#8a4424', '#ffd23c'];
  for (let k = 0; k < 22; k++) { const h = S() * .5, a = S() * TAU, q = .5 * (1 - h * 1.1) ** .9; t.add(tube(v => [(v - .5) * .06, 0, 0], 1, .016, 6), cs[k % 4], { at: [Math.sin(a) * q, .12 + h, Math.cos(a) * q], rot: [0, a, S() * 3], rough: .3 }); }
  return rig({ key: 'ice', band: '#63dfb6', color: '#6fe0bd', kind: 3, body: b, face: face(b, (x, y) => Math.sqrt(Math.max(.01, (rad(y) + .02) ** 2 - x * x)), { y: .64, dx: .15, s: 1.02, cx: .27 }), top: t, topAt: [0, 1.0, 0], sh: [.38, .62, .05], ac: '#eeb060', fx: .16, fc: '#c77a2e', h: 1.85, r: .7 });
};
D.bear = () => {
  const b = new Geo(), c = '#f03a55', l = '#ff8f9c', o = { rough: .1, glow: .1 };
  b.add(sph(.37, .36, .32, 28, 18), (x, y) => mix('#d11f42', c, clamp(y * 2 + .8)), { at: [0, .44, 0], ...o }); b.add(sph(.24, .23, .08, 20, 12), l, { at: [0, .42, .27], ...o });
  b.add(sph(.47, .41, .39, 32, 20), c, { at: [0, .99, 0], ...o });
  for (const g of [-1, 1]) { b.add(sph(.15, .15, .1, 18, 12), c, { at: [g * .33, 1.32, -.02], ...o }); b.add(sph(.09, .09, .05, 14, 10), l, { at: [g * .33, 1.32, .06], ...o }); }
  b.add(sph(.17, .125, .1, 20, 12), '#ffc9cd', { at: [0, .88, .35], rough: .3 }); b.add(sph(.055, .04, .035, 14, 10), DK, { at: [0, .945, .445], rough: .15 });
  const zf = (x, y) => { const h = Math.sqrt(Math.max(.01, 1 - (x / .47) ** 2 - ((y - .99) / .41) ** 2)) * .39, m = 1 - (x / .17) ** 2 - ((y - .88) / .125) ** 2; return Math.max(h, m > 0 ? .35 + Math.sqrt(m) * .1 : 0); };
  return rig({ key: 'bear', band: '#ff3f5e', color: '#f0324f', kind: 5, body: b, face: face(b, zf, { y: 1.06, dx: .19, s: 1.12, my: .175, cx: .32, cy: .11 }), sh: [.32, .58, .04], ac: c, ar: .1, al: .18, fx: .2, fc: '#dd2a48', fr: 1.12, h: 1.45 });
};
D.candy = () => {
  const b = new Geo(), V = '#a67cf0';
  b.add(sph(.47, .47, .44, 64, 36), (x, y, z) => { const q = Math.hypot(x, y) / .47, a = Math.atan2(y, x) + q * 2.6; const s = Math.sin(a * 5); return z > 0 && q < .72 ? V : mix(V, '#fff4ff', clamp(s * 5 + .5) * clamp((q - .7) * 12 + (z < 0 ? 1 : 0))); }, { at: [0, .62, 0], rough: .14 });
  for (const g of [-1, 1]) { const f = grid(40, 8, (u, v) => { const w = (u - .5) * 2, R = .1 + v * .4; return [g * (.4 + v * .36 - Math.abs(w) * v * .05), w * (.09 + v * .33), Math.sin(u * TAU * 4) * .075 * v + .0 * R]; }); const c = (x, y, z) => mix(V, '#fff0ff', clamp(z * 9 + .5)); b.add(f, c, { at: [0, .62, 0], rough: .3 }); b.add(flip(f), c, { at: [0, .62, 0], rough: .3 }); b.add(torus(.1, .035, 16, 8), '#ffd84d', { at: [g * .455, .62, 0], rot: [0, Math.PI / 2, 0], rough: .25 }); }
  return rig({ key: 'candy', band: '#9a6cf2', color: '#9a6cf2', kind: 4, body: b, face: face(b, (x, y) => Math.sqrt(Math.max(.01, 1 - (x / .47) ** 2 - ((y - .62) / .47) ** 2)) * .44, { y: .66, dx: .17, s: 1.12, cx: .3 }), sh: [.36, .42, .16], ac: '#c3a4f7', ar: .08, al: .2, fx: .19, fc: '#7c50cf', h: 1.2, r: .7 });
};
D.cotton = () => {
  const b = new Geo(); b.add(tube(t => [0, t * .85, 0], 24, .062, 12), (x, y) => (Math.sin(y * 26 + Math.atan2(x, .06) * 1.2) > 0 ? '#ff7fb0' : '#fff6ea'), { rough: .35 }); b.add(sph(.11, .06, .11, 16, 10), '#ff7fb0', { at: [0, .05, 0], rough: .35 });
  const pf = [[0, 1.02, .0, .4], [-.33, .9, 0, .27], [.33, .9, 0, .27], [0, .78, -.05, .3], [-.36, 1.16, -.02, .25], [.36, 1.16, -.02, .25], [-.18, 1.36, -.03, .27], [.2, 1.36, -.03, .26], [0, 1.52, -.03, .2], [0, 1.05, -.28, .34], [-.2, .78, .1, .2], [.2, .78, .1, .2]];
  for (const [x, y, z, r] of pf) b.add(sph(r, r * .95, r, 22, 14), (X, Y) => mix(mix('#8ecbff', '#d9a8ff', clamp((X + x) * 1.1 + .5)), '#ffb1da', clamp((Y + y - .85) * 1.5)), { at: [x, y, z], rough: .95, glow: .08 });
  const wisps = [[-.4, 1.0, 1.1], [.36, 1.3, 1], [-.1, 1.5, .8], [.4, .88, .8]]; for (const [x, y, s] of wisps) b.add(tube(t => { const a = t * 5; return [x + Math.cos(a) * .1 * s * (1 - t * .6), y + Math.sin(a) * .1 * s * (1 - t * .6), .26 - Math.abs(x) * .25]; }, 14, .02, 6), '#ffffff', { rough: .9 });
  const r = rig({ key: 'cotton', band: '#5fc0ff', color: '#66c4ff', kind: 2, body: b, face: face(b, (x, y) => Math.sqrt(Math.max(.01, .4 ** 2 - x * x - (y - 1.02) ** 2)), { y: 1.06, dx: .16, s: 1.12, cx: .28 }), sh: [.42, .78, .12], ac: '#ffc6e4', ar: .075, al: .16, h: 1.72 }); r.pogo = true; return r;
};
D.cookie = () => {
  const b = new Geo(), c = '#c9803a', o = { rough: .85 }, c2 = (x, y, z) => mix('#dd9a50', '#b06a28', clamp(-z * 3 + .3)), ic = { rough: .4 };
  b.add(sph(.46, .43, .24, 32, 20), c2, { at: [0, .98, 0], ...o }); b.add(sph(.34, .4, .22, 28, 18), c2, { at: [0, .45, 0], ...o });
  const hz = (x, y) => Math.sqrt(Math.max(.002, 1 - (x / .46) ** 2 - ((y - .98) / .43) ** 2)) * .24, bz = (x, y) => Math.sqrt(Math.max(.002, 1 - (x / .34) ** 2 - ((y - .45) / .4) ** 2)) * .22;
  b.add(tube(t => { const x = (t - .5) * .66, y = 1.24 - x * x * .55 + Math.sin(t * TAU * 5) * .03; return [x, y, hz(x, y) + .012]; }, 50, .02, 6), '#fffaf0', ic);
  b.add(tube(t => { const x = (t - .5) * .5, y = .22 + Math.sin(t * TAU * 4) * .025; return [x, y, bz(x, y) + .012]; }, 36, .018, 6), '#fffaf0', ic);
  b.add(sph(.05, .05, .03, 14, 8), '#5ccf7a', { at: [0, .42, .22], rough: .2 }); b.add(sph(.05, .05, .03, 14, 8), '#ffd23c', { at: [0, .3, .2], rough: .2 });
  bow(b, 0, .6, .22, .2, '#ff4f7f', '#ff9ab8');
  return rig({ key: 'cookie', band: '#ff8636', color: '#f08a2c', kind: 6, body: b, face: face(b, hz, { y: 1.02, dx: .17, s: 1.12, cx: .3 }), sh: [.29, .66, .02], ac: c, ar: .1, al: .2, ax: g => g.add(torus(.1, .02, 18, 6), '#fffaf0', { at: [0, -.17, 0], rot: [Math.PI / 2, 0, 0], rough: .4 }), fx: .17, fc: '#b06a28', fr: 1.05, h: 1.45 });
};
D.hotcake = () => {
  const b = new Geo(); [[.13, 0, 0], [.4, .03, .01], [.67, -.02, -.01]].forEach(([y, x, z]) => b.add(lathe([[0, 0], [.48, 0], [.56, .05], [.575, .12], [.56, .2], [.48, .25], [0, .255]], 40, 3), (X, Y, Z, nx, ny) => mix('#ffdf9c', '#cf7c30', clamp((Math.abs(ny) - .45) * 2.4)), { at: [x, y - .02, z], rough: .75 }));
  b.add(drip([[0, .945], [.2, .945], [.42, .94], [.52, .91], [.59, .84], [.605, .74], [.575, .71]], 64, 5, .2, 8, .0), '#b4560f', { rough: .08 });
  const t = new Geo(); t.add(rbox(.32, .15, .32, .045), '#ffe97a', { at: [0, .08, 0], rot: [0, .5, 0], rough: .25, glow: .06 }); t.add(sph(.24, .03, .22, 20, 8), '#ffeb9c', { at: [0, .01, 0], rough: .15 });
  return rig({ key: 'hotcake', band: '#ffb42e', color: '#ffb03a', kind: 1, body: b, face: face(b, (x, y) => Math.sqrt(.595 ** 2 - x * x), { y: .5, dx: .19, s: 1.12, cx: .34 }), top: t, topAt: [0, .94, 0], sh: [.54, .46, .1], ac: '#f0b45f', fx: .24, fc: '#c56f28', h: 1.2 });
};
D.choco = () => {
  const b = new Geo(), ch = '#6b3218', hi = '#8a4424';
  b.add(rbox(.88, 1.16, .32, .05), ch, { at: [0, .69, 0], rough: .25 });
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.add(rbox(.24, .28, .07, .03), hi, { at: [(i - 1) * .275, 1.07, s * .165], rough: .2 });
  b.add(rbox(.95, .74, .4, .05), (x, y) => (y > .24 ? '#ffd84d' : y > .18 ? '#fff6e6' : '#ff6fa3'), { at: [0, .47, 0], rough: .35 });
  b.add(rbox(.955, .5, .405, .05), '#ff6fa3', { at: [0, .35, 0], rough: .35 });
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.add(lathe([[0, .12], [.055, 0], [0, -.02]], 4), '#ffe9a3', { at: [(i - 4) * .104, .83, s * .17], rot: [0, Math.PI / 4, 0], scale: [1, 1, .5], rough: .25 });
  const t = new Geo(); t.add(rbox(.24, .2, .24, .04), hi, { at: [0, .1, 0], rough: .2 }); t.add(heart(.15, .3), '#ff6fa3', { at: [0, .1, .12], rough: .3 });
  return rig({ key: 'choco', band: '#d94fb4', color: '#9b5633', kind: 0, body: b, face: face(b, () => .2, { y: .46, dx: .17, s: 1.12, cx: .31 }), top: t, topAt: [.0, 1.26, 0], sh: [.46, .5, .05], ac: '#ff9cc0', fx: .2, fc: '#6b3218', h: 1.5 });
};
export const KEYS = ['cake', 'pudding', 'bear', 'ice', 'donut', 'cotton', 'candy', 'cookie', 'hotcake', 'choco'];
export const makeBuddy = k => D[k]();

// ---- princess ------------------------------------------------------------
export function makePrincess() {
  const root = new Group(), sq = new Group(); root.add(sq);
  const skin = '#ffdcc4', hair = '#8a3f2c', hairHi = '#b45f3f', gold = '#ffc62e', cream = '#fff6ee';
  const dressMat = makeMat(); dressMat.color.set('#ff7fb3');
  const dr = new Geo(); // tinted parts
  dr.add(lathe([[.17, 1.04], [.2, .98], [.34, .84], [.5, .6], [.64, .36], [.7, .22], [.67, .19], [.5, .2]], 96, 3, (f, v, r, y) => [r * (1 + .045 * Math.sin(f * 20) * clamp(v * 1.4)), y]), (x, y, z) => mix('#ffc9dc', '#ffffff', clamp(y * 1.1)), { rough: .5, ao: [.15, .5, .82] });
  dr.add(lathe([[.13, .98], [.19, 1.02], [.2, 1.12], [.21, 1.2], [.13, 1.25], [0, 1.26]], 28, 3), '#ffffff', { rough: .5 });
  const base = new Geo();
  base.add(drip([[.1, 1.03], [.24, .98], [.36, .85], [.47, .7], [.54, .6], [.57, .55], [.53, .52]], 72, 8, .13, 3, .35), cream, { rough: .4 });
  const S = seeded(21), cs = ['#ffd23c', '#7fdcff', '#a4e07c', '#c9a2ff', '#ff6f91']; for (let k = 0; k < 30; k++) { const v = S(), y = lerp(.9, .6, v), r = lerp(.33, .555, v), a = k * 2.399; base.add(sph(.026, .026, .02, 8, 6), cs[k % 5], { at: [Math.sin(a) * r, y, Math.cos(a) * r], rough: .2 }); }
  base.add(torus(.185, .035, 28, 8), gold, { at: [0, 1.02, 0], rot: [Math.PI / 2, 0, 0], rough: .25 });
  bow(base, 0, 1.04, .22, .17, '#fff3f7', gold);
  base.add(cap(.07, .1, 12), skin, { at: [0, 1.32, 0], rough: .6 });
  for (const g of [-1, 1]) dr.add(sph(.125, .115, .12, 18, 12), '#ffffff', { at: [g * .225, 1.14, 0], rough: .5 });
  const body = base.mesh(), dress = dr.mesh(dressMat); sq.add(body, dress);
  // head
  const head = new Group(); head.position.set(0, 1.3, 0); sq.add(head);
  const h = new Geo(), HY = .38; // head centre above the neck pivot
  h.add(sph(.44, .415, .405, 36, 24), (x, y) => mix('#ffcfae', skin, clamp(y * 3 + 1)), { at: [0, HY, 0], rough: .6, glow: .13 });
  const shine = (x, y, z) => mix(hair, hairHi, clamp(1 - Math.abs(y - .2) * 7) * clamp(z * 2 + .9));
  h.add(sph(.495, .485, .465, 40, 26), shine, { at: [0, HY + .055, -.115], rough: .32 });
  // bangs: soft overlapping locks swept from a side parting
  const lock = (x0, y0, x1, y1, w, z = .03) => { const zf = (x, y) => Math.sqrt(Math.max(.01, 1 - (x / .47) ** 2 - ((y - HY) / .46) ** 2)) * .43; h.add(tube(t => { const x = lerp(x0, x1, t ** .85), y = lerp(y0, y1, t) + Math.sin(t * Math.PI) * .045; return [x, y, zf(x, y) + z * (1 - t * .7) - .02]; }, 14, t => w * (t < .55 ? .62 + .38 * Math.sin(t / .55 * Math.PI / 2) : Math.cos((t - .55) / .45 * 1.32) ** .75), 12), (x, y) => mix(hair, hairHi, clamp(1 - Math.abs(y - HY - .27) * 9)), { rough: .3 }); };
  lock(.1, .8, -.37, .42, .1, .0); lock(.12, .8, .39, .43, .1, .0); lock(.08, .8, -.24, .53, .12); lock(.13, .8, .27, .54, .115); lock(.09, .8, -.09, .575, .12, .045); lock(.12, .8, .1, .59, .105, .035);
  for (const g of [-1, 1]) { h.add(sph(.07, .08, .05, 14, 10), skin, { at: [g * .435, HY - .03, .02], rough: .6 }); h.add(sph(.036, .036, .036, 12, 8), '#ff5f8f', { at: [g * .455, HY - .125, .05], rough: .15 }); }
  h.add(sph(.02, .016, .014, 10, 8), '#ffc4a4', { at: [0, HY - .04, .405], rough: .6 });
  const F = face(h, (x, y) => Math.sqrt(Math.max(.01, 1 - (x / .44) ** 2 - ((y - HY) / .415) ** 2)) * .405, { y: HY + .0, dx: .165, s: 1.12, big: 1.12, my: .145, cx: .275, cy: .1, lashes: true });
  for (const g of [-1, 1]) h.add(tube(t => { const x = g * lerp(.1, .22, t), y = HY + .155 + Math.sin(t * Math.PI) * .018; return [x, y, Math.sqrt(Math.max(.01, 1 - (x / .44) ** 2 - ((y - HY) / .415) ** 2)) * .405 + .006]; }, 6, .009, 5), '#7a3a28');
  // crown
  h.add(lathe([[.2, 0], [.215, .0], [.225, .09], [.21, .09], [.2, 0]], 32), gold, { at: [0, HY + .47, -.04], rough: .22, glow: .08 });
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, x = Math.sin(a) * .215, z = Math.cos(a) * .215 - .04; h.add(lathe([[0, .17], [.03, .1], [.062, 0], [0, 0]], 10), gold, { at: [x, HY + .54, z], scale: [1, 1, .5], rot: [0, a, 0], rough: .22, glow: .08 }); h.add(sph(.028, .028, .028, 10, 8), k % 2 ? '#7fdcff' : '#ff5f8f', { at: [x * 1.02, HY + .725, z * 1.0], rough: .12 }); }
  h.add(sph(.045, .05, .03, 14, 10), '#ff3d74', { at: [0, HY + .53, .185], rough: .1, glow: .1 });
  const headM = h.mesh(); head.add(headM, F.eyes, F.happy, F.smile, F.open);
  // twin drill curls
  const tails = [-1, 1].map(g => { const t = new Geo();
    t.add(swirlDown(.13, .78, .12, 3.6), (x, y) => mix(hair, hairHi, clamp(.5 + .5 * Math.sin(y * 24)) * .7), { rough: .3 }); t.add(sph(.13, .12, .13, 16, 10), hair, { at: [0, -.02, 0], rough: .32 });
    bow(t, g * .06, .08, .2, .22, '#ff6fa3', gold);
    const m = t.mesh(); m.position.set(g * .5, HY + .12, -.1); m.rotation.z = g * .22; m.userData.g = g; head.add(m); return m; });
  const aL = arm(skin, skin, .062, .28), aR = arm(skin, skin, .062, .28); aL.position.set(-.27, 1.12, .02); aR.position.set(.27, 1.12, .02); sq.add(aL, aR);
  const w = new Geo(); w.add(tube(t => [0, t * .98 - .14, 0], 20, .03, 8), (x, y) => (Math.sin(y * 34) > 0 ? '#ff8fb8' : '#fffaf2'), { rough: .3 }); w.add(star(.31, .28), gold, { at: [0, 1.06, 0], rough: .2, glow: .45 });
  for (const g of [-1, 1]) w.add(tube(t => [g * (t * .2 + Math.sin(t * 7) * .03), .82 - t * .34, .02], 8, .02, 5), '#ff6fa3');
  const wand = w.mesh(); wand.position.set(0, -.34, .04); aR.add(wand);
  const feet = [-1, 1].map(g => { const f = new Geo().add(sph(.095, .075, .15, 16, 10), '#ff5f8f', { at: [0, -.02, .04], rough: .2 }).add(cap(.05, .16, 10), '#fff3ea', { at: [0, .2, 0] }).mesh(candy, true, false); f.position.set(g * .15, .1, 0); f.userData.x = g * .15; root.add(f); return f; });
  return { root, sq, body, dress, dressMat, head, tails, aL, aR, wand, feet, ...F, h: 2.25, r: .85, key: 'princess' };
}
const swirlDown = (R, H, r, turns) => tube(t => { const a = t * turns * TAU, q = R * (1 - t * .75); return [Math.sin(a) * q * .62, -.06 - H * t, Math.cos(a) * q * .62]; }, 64, t => r * (1 - t * .7) * Math.min(1, .75 + t * 4), 10);

// ---- pony ----------------------------------------------------------------
export function makePony() {
  const root = new Group(), sq = new Group(); root.add(sq); const W = '#fff1f4', P = ['#ff9ccb', '#c3a0ff', '#8fd6ff', '#ffe08a'];
  const b = new Geo(); b.add(sph(.34, .33, .52, 30, 20), (x, y) => mix('#ffc9dc', W, clamp(y * 2.4 + .75)), { at: [0, .74, 0], rough: .5 });
  b.add(tube(t => [0, .85 + t * .42, .32 + t * .2], 8, t => .21 - t * .04, 16), W, { rough: .5 });
  b.add(torus(.205, .038, 30, 10), '#ff5f8f', { at: [0, 1.06, .42], rot: [-1.12, 0, 0], rough: .3 }); b.add(sph(.065, .065, .065, 14, 10), '#ffc62e', { at: [0, .93, .63], rough: .18 });
  for (const g of [-1, 1]) b.add(heart(.16, .2), '#ff8fb8', { at: [g * .3, .78, -.24], rot: [0, g * 1.35, 0], rough: .3 });
  const body = b.mesh(); sq.add(body);
  const head = new Group(); head.position.set(0, 1.3, .54); sq.add(head); const h = new Geo();
  h.add(sph(.31, .3, .31, 30, 20), W, { at: [0, .08, 0], rough: .5 }); h.add(sph(.2, .165, .19, 24, 16), '#ffc3d6', { at: [0, -.04, .24], rough: .5 });
  for (const g of [-1, 1]) { h.add(sph(.02, .026, .014, 8, 6), '#d9698f', { at: [g * .07, .0, .42] }); h.add(sph(.075, .14, .05, 14, 10), W, { at: [g * .18, .39, -.05], rot: [0, 0, -g * .3], rough: .5 }); h.add(sph(.045, .09, .03, 12, 8), '#ff9cc4', { at: [g * .18, .39, -.015], rot: [0, 0, -g * .3], rough: .5 }); }
  h.add(lathe([[0, .42], [.035, .3], [.075, .02], [0, 0]], 24, 6, (f, v, r, y) => [r * (1 + .16 * Math.sin(f + y * 42)), y]), (x, y) => mix('#ff9ccb', '#ffd84d', clamp(y * 2.6)), { at: [0, .34, .12], rot: [.35, 0, 0], rough: .2, glow: .15 });
  [[0, .42, -.05, .13], [-.06, .34, .16, .1], [.09, .36, .12, .1], [0, .36, -.2, .15], [.03, .2, -.31, .16], [-.02, .02, -.34, .16], [.02, -.17, -.33, .15], [0, -.34, -.32, .13]].forEach(([x, y, z, r], k) => h.add(sph(r, r, r, 16, 12), P[k % 4], { at: [x, y, z], rough: .9, glow: .06 }));
  const zf = (x, y) => Math.sqrt(Math.max(.01, 1 - (x / .31) ** 2 - ((y - .08) / .3) ** 2)) * .31, F = face(h, zf, { y: .13, dx: .175, s: .95, big: 1.15, my: .5, cx: .24, cy: .13, lashes: true });
  const headM = h.mesh(); head.add(headM, F.eyes, F.happy); F.smile.visible = false;
  const m2 = new Geo().add(tube(t => [(t - .5) * .11, -.115 - (1 - (2 * t - 1) ** 2) * .025, .405 - Math.abs(t - .5) * .06], 8, .011, 6), '#b34a6c').mesh(candy, false, false); head.add(m2);
  const tail = new Geo(); [[0, 0, 0, .11], [0, -.02, -.13, .13], [0, -.13, -.22, .14], [0, -.28, -.24, .13], [0, -.42, -.2, .1]].forEach(([x, y, z, r], k) => tail.add(sph(r, r, r, 16, 12), P[k % 4], { at: [x, y, z], rough: .9, glow: .06 })); const tm = tail.mesh(); tm.position.set(0, .95, -.46); sq.add(tm);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const l = new Geo().add(cap(.095, .36, 12), W, { rough: .5 }).add(lathe([[0, -.5], [.115, -.5], [.12, -.44], [.1, -.35], [0, -.35]], 16, 2), '#ff8fb8', { rough: .3 }).mesh(); l.position.set(x * .19, .5, z * .29); sq.add(l); return l; });
  return { root, sq, body, head, tail: tm, legs, eyes: F.eyes, happy: F.happy, smile: m2, open: F.open, aL: null, aR: null, feet: [], h: 1.9, r: .8, key: 'pony' };
}
