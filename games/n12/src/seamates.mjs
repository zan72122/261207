// the ones who live in the sea. forward = -z, y = 0 is where they float
import { THREE, Model, sd, U, SU, SSub, mirX, xf, heart2, mesh, surf, lathe, tube, prim, hex, mix, noise, hash, clamp, lerp, ss, TAU, PI, sin, cos, abs, min, max, sqrt, pow, exp, atan2, hypot } from './modelkit.mjs';
export const S = []; const helpers = () => [eye, blush, blob].map(f => f.toString()).join('');
const M = (n, f, bake) => { const q = () => { const m = new Model(n); f(m); return m.bake({ center: false, rays: 72, aoDist: .35, ...bake }); }; q.id = n; q.src = f.toString() + JSON.stringify(bake || 0) + helpers(); S.push(q); };
const DARK = hex(0x2a2038), WHITE = hex(0xffffff), PINK = hex(0xff9fb0);
function eye(m, x, y, z, r, d = [0, .3, -1]) { const L = hypot(...d), n = d.map(v => v / L); m.add(prim.sphere(r, 16, 12), { c: DARK, r: .06 }, { t: [x, y, z] }); m.add(prim.sphere(r * .36, 10, 8), { c: WHITE, r: .1 }, { t: [x + n[0] * r * .78 + r * .22, y + n[1] * r * .78 + r * .34, z + n[2] * r * .78] }); }
function blob(p, c, r) { return 1 - ss(r * .55, r, hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2])); }
function blush(q, p, x, y, z, r, k = .75) { return mix(q, PINK, k * blob([abs(p[0]), p[1], p[2]], [x, y, z], r)); }

// small fish: white on purpose, the game gives every one its own colour
M('sea_fish', m => {
  const f = SU(.03, sd.ell(0, 0, -.06, .080, .125, .20), sd.path([[0, 0, .05], [0, 0, .20]], t => lerp(.055, .026, t)), xf(sd.ell(0, 0, 0, .020, .052, .125), { t: [0, .075, .27], r: [-.70, 0, 0] }), xf(sd.ell(0, 0, 0, .020, .052, .125), { t: [0, -.075, .27], r: [.70, 0, 0] }), xf(sd.ell(0, 0, 0, .018, .055, .11), { t: [0, .115, -.02], r: [-.40, 0, 0] }), mirX(xf(sd.ell(0, 0, 0, .06, .012, .05), { t: [.10, -.03, -.02], r: [0, .3, -.6] })));
  m.add(mesh(f, [-.2, -.25, -.32], [.2, .28, .44], 84, { err: .0011 }), { c: p => { let q = mix(WHITE, hex(0xd8dce8), ss(.06, .16, p[1])); const s = ss(.035, .02, abs(p[2] - .02)) + ss(.03, .016, abs(p[2] - .13)); if (s > 0 && p[1] < .15) q = mix(q, hex(0xb9b4c4), min(1, s) * .55); return blush(q, p, .07, -.02, -.20, .045, .6); }, r: .22 });
  for (const s of [-1, 1]) eye(m, s * .062, .035, -.185, .028, [s, .2, -.3]);
}, { rays: 40 });

M('sea_turtle', m => {
  const G = hex(0x7fd6a0), G2 = hex(0x5cbd88), CR = hex(0xfff0cf);
  const skin = SU(.10, sd.ell(0, -.02, .02, .52, .16, .62), sd.path([[0, .03, -.50], [0, .11, -.76]], .15), sd.ell(0, .20, -.92, .235, .215, .23), sd.path([[0, -.02, .58], [0, .0, .80]], t => lerp(.07, .02, t)));
  m.add(mesh(skin, [-.75, -.35, -1.3], [.75, .55, .95], 92, { err: .002 }), { c: p => { let q = mix(G, CR, ss(.02, -.12, p[1]) * ss(-.55, -.35, p[2])); q = mix(q, CR, ss(.10, .02, p[1]) * ss(-.7, -.85, p[2]) * .7); const sp = noise(p[0] * 7, p[1] * 7, p[2] * 7); q = mix(q, G2, ss(.62, .72, sp) * ss(-.02, .06, p[1]) * .6); return blush(q, p, .165, .155, -1.07, .085, .8); }, r: .42 });
  // shell: big soft plates
  const seeds = [[0, -.36], [0, -.02], [0, .34], [-.30, -.22], [.30, -.22], [-.32, .16], [.32, .16], [-.20, .50], [.20, .50], [-.17, -.55], [.17, -.55]], plate = (x, z) => { let a = 9, b = 9, k = 0; seeds.forEach((s, i) => { const d = hypot(x - s[0], z - s[1]); if (d < a) { b = a; a = d; k = i; } else if (d < b) b = d; }); return [b - a, k]; };
  const shell = (x, y, z) => { const e = sd.ell(0, .02, .02, .60, .43, .70)(x, y, z), [g] = plate(x, z); return max(e - .022 * ss(.0, .09, g), -(y - .0)) * .8; };
  m.add(mesh(SU(.05, shell, (x, y, z) => { const q = hypot(x / .62, (z - .02) / .72); return hypot((q - 1) * .62, y - .035) - .062; }), [-.8, -.12, -.85], [.8, .6, .9], 110, { err: .0022 }), { c: p => { const [g, k] = plate(p[0], p[2]); if (p[1] < .10 && hypot(p[0] / .62, (p[2] - .02) / .72) > .90) return hex(0xffd98c); const c = [hex(0xff9d5c), hex(0xffb347), hex(0xff8f7a)][k % 3]; return mix(hex(0xffe3a3), mix(c, WHITE, .10 * ss(.2, .45, p[1])), ss(.02, .07, g)); }, r: .3 });
  for (const s of [-1, 1]) eye(m, s * .135, .255, -1.085, .046, [s * .5, .35, -1]);
  m.add(tube([[-.065, .148, -1.140], [0, .122, -1.158], [.065, .148, -1.140]], .010, 12, 6), { c: hex(0x2f7a55) });
});
// front flipper: root at the origin, reaching out along +x
M('sea_flip', m => { m.add(mesh(SU(.05, xf(sd.ell(0, 0, 0, .40, .035, .14), { t: [.36, 0, .06], r: [0, -.35, 0] }), sd.sphere(.04, 0, 0, .075)), [-.15, -.2, -.4], [.9, .2, .5], 60, { err: .002 }), { c: p => { const q = noise(p[0] * 8, p[1] * 8, p[2] * 8); return mix(hex(0x7fd6a0), hex(0x5cbd88), ss(.55, .7, q) * .7); }, r: .42 }); }, { rays: 24 });

M('sea_whale', m => {
  const B1 = hex(0x4f9be6), B2 = hex(0x7cc0f5), BL = hex(0xf6fbff);
  const f = SU(.35, sd.ell(0, .10, -.55, 1.18, 1.02, 1.75), sd.ell(0, .06, .85, .82, .74, 1.55), sd.path([[0, .06, 1.7], [0, .22, 2.75], [0, .42, 3.25]], t => lerp(.55, .20, t)), sd.ell(0, 1.02, .75, .10, .20, .34));
  const line = p => p[1] - (-.02 + .20 * ss(-.9, -2.1, p[2]) + .30 * ss(1.2, 2.8, p[2])), col = p => { const d = line(p), g = .5 + .5 * cos(p[0] * 26); let q = mix(mix(B1, B2, ss(-.1, 1.0, p[1]) * .75), BL, ss(.03, -.03, d)); if (d < 0) q = mix(q, hex(0xbfdcf4), ss(.8, 1, g) * ss(.9, .5, p[2]) * .8 * ss(-.05, -.18, d)); const sp = hypot((abs(p[0]) - .45) / .16, (p[2] - .1) / .2, (p[1] - 1) / .5); q = mix(q, hex(0x9fd6fb), ss(1, .8, sp) * .7 * ss(.5, .8, p[1])); return blush(q, p, .98, .00, -1.62, .23, .85); };
  m.add(mesh(f, [-1.6, -1.3, -2.7], [1.6, 1.6, 3.7], 150, { err: .0011 }), { c: col, r: .2 });
  for (const s of [-1, 1]) { eye(m, s * .985, .285, -1.55, .115, [s, .25, -.5]); m.add(tube([[s * 1.06, .10, -1.42], [s * .92, .02, -1.80], [s * .66, .05, -2.07], [s * .33, .09, -2.235], [0, .10, -2.285]], .022, 26, 7), { c: hex(0x2b62a8) }); }
  m.add(prim.sphere(.13, 18, 10), { c: hex(0x2f6fb8), r: .3 }, { t: [0, 1.085, -.75], s: [1, .22, .8] });
}, { rays: 60, aoDist: .25 });
M('sea_fluke', m => { m.add(mesh(SU(.14, mirX(xf(sd.ell(0, 0, 0, .62, .085, .30), { t: [.52, 0, .30], r: [0, -.55, .08] })), sd.ell(0, 0, .02, .20, .15, .32)), [-1.5, -.4, -.6], [1.5, .5, 1.1], 72, { err: .004 }), { c: p => mix(hex(0x4f9be6), hex(0x7cc0f5), ss(-.05, .10, p[1]) * .7), r: .2 }); }, { rays: 24 });
M('sea_fin', m => { m.add(mesh(SU(.10, xf(sd.ell(0, 0, 0, .66, .07, .24), { t: [.55, 0, .12], r: [0, -.4, 0] }), sd.sphere(.05, 0, 0, .16)), [-.3, -.35, -.5], [1.5, .3, .9], 60, { err: .004 }), { c: p => mix(hex(0xf6fbff), hex(0x5aa5ea), ss(-.03, .02, p[1])), r: .2 }); }, { rays: 24 });

// jellyfish: a soft lamp
M('sea_jelly', m => {
  const f = th => 1 + .06 * cos(th * 8);
  m.add(surf(56, 26, (u, v) => { const th = u * TAU, a = v * PI * .60, R = .34 * sin(a) * (1 + (f(th) - 1) * ss(.6, 1, v)); return [R * cos(th), .30 * cos(a) + .02, R * sin(th)]; }, { cu: true }), { c: (p, n, u, v) => mix(mix(WHITE, hex(0xffe9f6), .4), hex(0xffffff), .5 + .5 * cos(u * TAU * 8)), r: .18, k: 3, e: .8 });
  m.add(surf(56, 12, (u, v) => { const th = u * TAU, R = lerp(.324, .05, v); return [R * cos(th), -.07 + .10 * sin(v * PI * .5), R * sin(th)]; }, { cu: true, flip: true }), { c: hex(0xffd9ee), r: .4, k: 3, e: .6 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2, r = .24; m.add(tube([0, .25, .5, .75, 1].map(t => [cos(a) * r * (1 - .25 * t) + .035 * sin(t * 7 + i), -.05 - .46 * t * (i % 2 ? 1 : .75), sin(a) * r * (1 - .25 * t) + .035 * cos(t * 6 + i)]), t => lerp(.017, .005, t), 14, 5), { c: hex(0xfff2fa), r: .3, e: .7 }); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; m.add(tube([0, .33, .66, 1].map(t => [cos(a) * .07 + .05 * sin(t * 9 + i * 2), -.02 - .40 * t, sin(a) * .07 + .05 * cos(t * 8 + i)]), t => .034 * (1 - .7 * t) * (1 + .35 * sin(t * 40)), 26, 6), { c: hex(0xfff7fb), r: .3, e: .7 }); }
}, { rays: 20 });

// otter afloat on its back: head towards -z, feet towards +z, looking up over its belly
M('sea_otter', m => {
  const F = hex(0xb07a4e), F2 = hex(0x8c5a36), CR = hex(0xffe8c8), hd = [0, .17, -.66];
  const body = SU(.10, sd.ell(0, 0, 0, .30, .20, .56), sd.ell(...hd, .27, .245, .245), mirX(sd.path([[.20, .10, -.32], [.27, .20, -.12], [.13, .27, -.02]], .075)), mirX(sd.path([[.13, .02, .46], [.17, .10, .72]], t => lerp(.10, .075, t))), mirX(xf(sd.ell(0, 0, 0, .085, .13, .035), { t: [.18, .20, .78], r: [-.25, 0, -.12] })), sd.path([[0, -.04, .5], [0, -.06, .8], [.05, -.03, 1.02]], t => lerp(.10, .035, t)), mirX(sd.sphere(.225, .290, -.77, .075)), xf(sd.ell(0, 0, 0, .115, .075, .075), { t: [0, .235, -.455], r: [.4, 0, 0] }));
  m.add(mesh(body, [-.55, -.35, -1.05], [.55, .6, 1.2], 112, { err: .0018 }), { c: p => { const fz = p[1] * .8 + (p[2] + .66) * .6; let q = mix(F2, F, ss(-.15, .12, p[1])); const face = blob(p, [0, .25, -.47], .25); q = mix(q, CR, face * .95); q = mix(q, CR, ss(.22, .10, hypot(p[0], (p[2] + .05) * .5)) * ss(.08, .16, p[1]) * .85 * ss(-.42, -.30, p[2])); if (p[2] > .66 && p[1] > .06) q = mix(q, F2, .6); const w = noise(p[0] * 30, p[1] * 30, p[2] * 12); q = mix(q, mix(q, WHITE, .16), w); return blush(q, p, .135, .275, -.475, .075, .7); }, r: .72 });
  for (const s of [-1, 1]) eye(m, s * .098, .318, -.505, .036, [s * .25, .75, .6]);
  m.add(prim.sphere(.040, 14, 10), { c: hex(0x3a2430), r: .15 }, { t: [0, .302, -.408], s: [1.25, .8, .8] });
  m.add(tube([[-.05, .238, -.382], [-.022, .226, -.372], [0, .240, -.374], [.022, .226, -.372], [.05, .238, -.382]], .007, 16, 5), { c: hex(0x4a2a2a) });
}, { rays: 64 });
M('sea_clam', m => { for (const s of [1, -1]) m.add(surf(40, 14, (u, v) => { const a = (u - .5) * PI * 1.25, R = v * .145 * (1 + .035 * cos(a * 14) * v); return [R * sin(a), s * (.012 + .055 * sin(v * PI) ** .8 * (1 - .3 * v)), R * cos(a) - .05]; }, { flip: s > 0 }), { c: (p, n, u, v) => mix(hex(0xff9fb5), hex(0xfff0e6), .5 + .5 * cos((u - .5) * PI * 1.25 * 14)), r: .3 }); }, { rays: 16 });
