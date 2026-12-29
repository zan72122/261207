import { THREE, Model, sd, U, SU, SSub, mirX, xf, heart2, star2, mesh, surf, lathe, tube, facet, prim, hex, mix, ramp, noise, hash, rng, clamp, lerp, ss, TAU, PI, sin, cos, abs, min, max, sqrt, pow, exp, floor, atan2, hypot } from './modelkit.mjs';
const dep = '';
export const S = [];
const M = (n, f, bake) => { const q = () => { const m = new Model(n); f(m); return m.bake({ center: false, ...bake }); }; q.id = n; q.src = f.toString() + JSON.stringify(bake || 0) + dep + (/^clam/.test(n) ? valve.toString() : ''); S.push(q); };
const GOLD = { c: hex(0xffc53d), m: 1, r: .27 }, PEARL = { c: hex(0xfff4ee), r: .16, k: 1 };
const wood = (a, b, c, ax = 0) => p => { const q = [p[ax], p[(ax + 1) % 3], p[(ax + 2) % 3]], n = noise(q[0] * 2.2, q[1] * 16, q[2] * 16), k = noise(q[0] * 6, q[1] * 40, q[2] * 40); return mix(mix(a, b, n), c, k * .35); };

/* giant clam: hinge at origin, mouth toward +z, x is width */
function valve(up) {
  const TH = 1.72, N = 4.6, Hh = up ? .74 : .50, A = .20, W = 1.28, L = 1.5, t = .085, dir = up ? 1 : -1;
  const fold = a => cos(a * N) * (1 - .25 * abs(a) / TH), prof = w => pow(w, .62) * pow(max(1 - pow(w, 2.6), 0), .62) * 1.32;
  const pt = (w, a, off) => { const f = fold(a), R = (1 + .085 * f) * pow(cos(a * .5), .35), rr = w * R, y = dir * Hh * prof(w) * pow(cos(a * .52), .7) + A * pow(w, 1.7) * f * 1.05 + off; return [rr * sin(a) * W * 1.02, y, rr * cos(a) * L + .18 * w * (1 - cos(a))]; };
  const rows = 46, lip = 8, inn = 26, tot = rows + lip + inn;
  return surf(128, tot, (u, v) => { const a = (u * 2 - 1) * TH, j = Math.round(v * tot); if (j <= rows) { const w = j / rows, sc = .016 * sin(w * 46) * ss(.15, .5, w) * (1 - ss(.94, 1, w)); return pt(w * .985, a, dir * (t * .5 + .012 + sc)); } if (j <= rows + lip) { const q = (j - rows) / lip * PI, p = pt(.985 + .035 * sin(q), a, dir * (t * .5 * cos(q) + .012 + .0)); return p; } const w = 1 - (j - rows - lip) / inn; return pt(w * .985, a, dir * (-t * .5 * ss(0, .3, w) + .012)); }, { flip: up });
}
const clamCol = up => (p, n, u, v) => { const inner = v > 50 / 80, w = v * 80 / 46, a = (u * 2 - 1) * 1.72, f = .5 + .5 * cos(a * 4.6); if (inner) { const q = (v - 54 / 80) / (26 / 80); return mix(hex(0xffd3e6), hex(0xfff7ee), ss(0, .8, q)); } const b = .5 + .5 * sin(w * 46); let c = ramp([[0, hex(0x8d7ad6)], [.35, hex(0xb48be6)], [.7, hex(0xf29bcf)], [1, hex(0xffd9e4)]], w); c = mix(c, hex(0xfff2ee), f * .35 * ss(.2, .9, w)); return mix(c, hex(0x7a62c4), b * .16); };
for (const up of [true, false]) M(up ? 'clamTop' : 'clamBot', m => { m.add(valve(up), { c: clamCol(up), r: (p, n, u, v) => v > 50 / 80 ? .14 : .34, k: (p, n, u, v) => v > 47 / 80 ? 1 : 0 }); if (!up) m.add(mesh(SU(.1, sd.ell(0, 0, -.02, .42, .16, .16), sd.ell(0, -.3, .1, .7, .28, .3)), [-.8, -.7, -.4], [.8, .3, .5], 60), { c: hex(0xe6b3e6), r: .25, k: 1 }); }, { rays: 128, aoDist: .3 });

/* treasure chest: origin bottom centre, open side +y, front +z. inner 1.72 x .98, floor .1, rim .95 */
const CW = 1.0, CD = .62, CH = .96, WT = .085;
M('chestBody', m => {
  const box = (e, y0, y1) => sd.box(0, (y0 + y1) / 2, 0, CW + e, (y1 - y0) / 2, CD + e, .045), inner = sd.box(0, .1 + 1, 0, CW - WT, 1, CD - WT, .03), gro = (x, y, z) => .014 * (1 - ss(.0, .026, abs(((y - .04) / .225 % 1 + 1) % 1 - .5) * .225 + -.0)) * 1;
  const woodF = (x, y, z) => max(box(0, 0, CH)(x, y, z) + gro(x, y, z), -inner(x, y, z)) * .9;
  m.add(mesh(woodF, [-1.1, -.05, -.72], [1.1, 1.05, .72], 150, { err: .0012 }), { c: p => { if (abs(p[0]) < CW - WT + .012 && abs(p[2]) < CD - WT + .012 && p[1] > .09) return mix(hex(0xc2305f), hex(0xe8507f), ss(.1, .95, p[1])); const g = abs(((p[1] - .04) / .225 % 1 + 1) % 1 - .5) * .225, id = floor((p[1] - .04) / .225); return mix(mix(wood(hex(0xb9713a), hex(0x8a4c26), hex(0xd9935a))(abs(p[2]) > CD - .05 ? p : [p[2], p[1], p[0]]), hex(0xa9602f), hash(id) * .4), hex(0x4a2618), 1 - ss(0, .03, g)); }, r: p => (abs(p[0]) < CW - WT + .012 && abs(p[2]) < CD - WT + .012) ? .9 : .55 });
  const shell = (x, y, z) => max(box(.028, 0, CH + .006)(x, y, z), -sd.box(0, .5, 0, CW - .01, 2, CD - .01, .02)(x, y, z)), strap = x => abs(abs(x) - .52) - .085, corner = (x, z) => max(CW - .13 - abs(x), CD - .13 - abs(z));
  const trim = (x, y, z) => { const s = shell(x, y, z), k = min(strap(x), corner(x, z), y - .085, y < .5 ? 9 : CH - .10 - y); return max(s, k) * .85; };
  m.add(mesh(trim, [-1.15, -.05, -.75], [1.15, 1.05, .75], 170, { err: .001 }), { ...GOLD, r: .25 });
  // rim lip carrying the eight lamps
  m.add(mesh((x, y, z) => max(sd.box(0, CH, 0, CW + .055, .05, CD + .055, .035)(x, y, z), -sd.box(0, CH, 0, CW - WT - .01, .3, CD - WT - .01, .03)(x, y, z)) * .9, [-1.15, .85, -.75], [1.15, 1.08, .75], 150, { err: .001 }), { ...GOLD, r: .22 });
  for (const sx of [-1, 1]) for (const y of [.18, .48, .74]) for (const x of [.52]) m.add(prim.sphere(.036, 12, 8), GOLD, { t: [sx * x, y, CD + .03] });
  const h = heart2(.36); m.add(mesh(sd.ext((x, y) => h(x, y - .58), .05, .03), [-.3, .3, -.1], [.3, .9, .1], 46), GOLD, { t: [0, 0, CD + .06] }); m.add(prim.sphere(.075, 18, 12), PEARL, { t: [0, .61, CD + .11] });
  for (const s of [-1, 1]) m.add(prim.torus(.13, .028, 10, 28), GOLD, { t: [s * (CW + .06), .55, 0], r: [0, PI / 2, 0] });
}, { rays: 128, aoDist: .45, floor: 0 });
/* lid: origin at hinge line (back rim), closed lid extends +z, up +y */
M('chestLid', m => {
  const R = CD + .02, HH = .56, el = (y, z, e) => (hypot((z - CD) / (R + e), y / (HH + e)) - 1) * min(R, HH);
  const outer = e => (x, y, z) => { const d = el(y, z, e), a = abs(x) - CW - e * .6; return max(min(max(d, a), 0) + hypot(max(d + .04, 0), max(a + .04, 0)) - .04, -y); };
  const woodF = (x, y, z) => { const a = atan2(y / HH, (z - CD) / R) / PI * 6, g = .014 * (1 - ss(0, .06, abs(((a % 1) + 1) % 1 - .5) - .0)) * 1; return max(outer(0)(x, y, z) + (abs(x) < CW - .02 ? .014 * (1 - ss(0, .09, .5 - abs((a % 1 + 1) % 1 - .5))) : 0), -max(el(y, z, -WT), abs(x) - CW + WT)) * .8; };
  m.add(mesh(woodF, [-1.1, -.05, -.1], [1.1, .7, 1.35], 150, { err: .0012 }), { c: p => { const inn = el(p[1], p[2], -WT) < .02 && abs(p[0]) < CW - WT + .012; if (inn) return mix(hex(0xc2305f), hex(0xe8507f), .5); const a = atan2(p[1] / HH, (p[2] - CD) / R) / PI * 6, e = .5 - abs((a % 1 + 1) % 1 - .5); return mix(wood(hex(0xb9713a), hex(0x8a4c26), hex(0xd9935a))(p), hex(0x4a2618), 1 - ss(0, .1, e)); }, r: .55 });
  m.add(mesh((x, y, z) => max(max(outer(.03)(x, y, z), -max(el(y, z, -.02), abs(x) - CW + .02)), min(abs(abs(x) - .52) - .085, CW - .13 - abs(x), y - .085)) * .8, [-1.15, -.05, -.15], [1.15, .75, 1.4], 170, { err: .001 }), GOLD);
  m.add(prim.sphere(.036, 12, 8), GOLD, { t: [.52, HH + .02, CD] }); m.add(prim.sphere(.036, 12, 8), GOLD, { t: [-.52, HH + .02, CD] });
}, { rays: 128, aoDist: .45 });

/* beach bindweed: flower opens with light. origin = base, faces +y */
M('flower', m => { const f = (u, v) => { const a = u * TAU, st = .5 + .5 * cos(a * 5), r = lerp(.03, .5 * (.93 + .07 * st), pow(v, 1.9)), y = .42 * pow(v, .62) + (v > .8 ? -.05 * pow((v - .8) / .2, 2) : 0); return [r * sin(a), y, r * cos(a)]; }; const col = (p, n, u, v) => { const a = u * TAU, st = pow(.5 + .5 * cos(a * 5), 6); return mix(ramp([[0, hex(0xfff6c8)], [.35, hex(0xffe3ef)], [.62, hex(0xff9ccb)], [1, hex(0xff7ab8)]], v), hex(0xffffff), st * .6 * ss(.2, .6, v)); }; m.add(surf(50, 14, f, { cu: true, flip: true }), { c: col, r: .5 }); m.add(surf(50, 14, (u, v) => { const q = f(u, v); return [q[0], q[1] - .012, q[2]]; }, { cu: true }), { c: hex(0xff9ccb), r: .5 }); m.add(prim.sphere(.035, 10, 8), { c: hex(0xfff0a0), r: .5 }, { t: [0, .2, 0], s: [1, 2, 1] }); }, { rays: 64 });
M('leaf', m => { const f = o => (u, v) => { const a = (u - .5) * 2 * 2.9, R = .5 * (1 - .32 * pow(abs(a) / PI, 5)) * (1 - .25 * (1 - pow(abs(a) / PI, 2)) * 0), r = v * R; return [r * sin(a), .10 * v * v * (1 + .3 * cos(a * 2)) + .02 + o - .05 * exp(-pow(sin(a) * v * 9, 2)), r * cos(a)]; }; m.add(surf(40, 6, f(0), {}), { c: (p, n, u, v) => mix(mix(hex(0x2f9a62), hex(0x6fcf7a), v), hex(0xc8efa8), exp(-pow(p[0] * 26, 2)) * .7), r: .42 }); m.add(surf(40, 6, f(-.012), { flip: true }), { c: hex(0x2f8a5a), r: .5 }); }, { rays: 0 });

/* crab */
M('crabBody', m => {
  const f = SU(.08, sd.ell(0, 0, 0, .50, .30, .36), mirX(sd.path([[.15, .2, .22], [.17, .40, .27]], .042)));
  m.add(mesh(f, [-.6, -.4, -.5], [.6, .6, .5], 80, { err: .001 }), { c: p => mix(mix(hex(0xff6a4d), hex(0xff8b62), ss(-.1, .35, p[1])), hex(0xfff0dc), 1 - ss(-.22, -.05, p[1])), r: .32 });
  for (const s of [-1, 1]) { m.add(prim.sphere(.095, 20, 14), { c: hex(0xffffff), r: .12 }, { t: [s * .17, .45, .28] }); m.add(prim.sphere(.064, 18, 12), { c: hex(0x2b1a2e), r: .06 }, { t: [s * .162, .455, .325] }); m.add(prim.sphere(.021, 8, 6), { c: hex(0xffffff), r: .2 }, { t: [s * .145, .485, .378] }); m.add(prim.sphere(.06, 14, 10), { c: hex(0xff9fae), r: .5 }, { t: [s * .27, .03, .30], s: [1, .65, .35], r: [0, s * .6, 0] }); }
  m.add(tube([[-.09, .055, .352], [-.045, .025, .362], [0, .015, .364], [.045, .025, .362], [.09, .055, .352]], .013, 20, 8), { c: hex(0x9c2f3a), r: .4 });
  for (let i = 0; i < 6; i++) { const a = i * 1.1, r = .1 + i * .035; m.add(prim.sphere(.03, 10, 8), { c: hex(0xffc29a), r: .4 }, { t: [sin(a) * r * 1.3, .30 - r * r * .9, -.05 + cos(a) * r], s: [1, .35, 1] }); }
}, { rays: 64 });
M('crabClaw', m => { const f = SU(.05, sd.path([[0, 0, 0], [.10, .06, .05]], .05), SSub(.03, sd.ell(.22, .15, .09, .16, .145, .10), xf(sd.ext((x, y) => max(abs(x) * .9 - y * .45, -y), .3, .01), { t: [.24, .17, .09], r: [0, 0, -.35] }))); m.add(mesh(f, [-.1, -.1, -.1], [.45, .4, .3], 60, { err: .0008 }), { c: p => mix(hex(0xff6a4d), hex(0xffb48c), ss(.15, .32, p[1])), r: .3 }); }, { rays: 48 });
M('crabLeg', m => { m.add(mesh(sd.path([[0, 0, 0], [.13, .07, 0], [.22, -.02, 0], [.25, -.15, 0]], t => lerp(.045, .016, t)), [-.08, -.2, -.08], [.32, .15, .08], 40, { err: .0008 }), { c: p => mix(hex(0xff6a4d), hex(0xff9a70), ss(.1, .25, p[0])), r: .35 }); }, { rays: 0 });

/* palm */
M('palmTrunk', m => { const c = t => [-.9 * t * t + .25 * t, 4.3 * t, .25 * sin(t * 2.5)], N = 110; m.add(surf(22, N, (u, v) => { const p = c(v), rg = ((v * 17) % 1), r = lerp(.30, .16, pow(v, .6)) * (1 + .13 * pow(1 - rg, 2)) * (1 + .5 * exp(-v * 16)); return [p[0] + sin(u * TAU) * r, p[1], p[2] + cos(u * TAU) * r]; }, { cu: true }), { c: (p, n, u, v) => { const rg = (v * 17) % 1; return mix(mix(hex(0xc99263), hex(0x9a6440), noise(u * 14, v * 60)), hex(0x6b4030), ss(.75, 1, rg) * .8); }, r: .8 }); for (let i = 0; i < 4; i++) { const a = i * 1.7 + .5; m.add(prim.sphere(.2, 20, 14), { c: p => mix(hex(0xb5703c), hex(0x7a4526), noise(p[0] * 20, p[1] * 8, p[2] * 20)), r: .6 }, { t: [-.65 + sin(a) * .24, 4.12, .15 + cos(a) * .24], s: [1, 1.12, 1] }); } }, { rays: 48 });
M('frond', m => { // along +z, drooping
  const L = 2.5, c = t => [0, .55 * sin(t * 1.9) * (1 - t * .1) - 1.35 * t * t * t * .75, t * L * (1 - .12 * t * t)], N = 19; m.add(tube([...Array(9)].map((_, i) => c(i / 8)), t => lerp(.045, .012, t), 26, 6), { c: hex(0x9fd46a), r: .5 });
  for (let i = 1; i < N; i++) for (const s of [-1, 1]) { const t = i / N, p = c(t), len = .85 * pow(sin(PI * clamp(t * .86 + .12)), .8) + .08, w = .085; const g = prim.sphere(1, 7, 8); const P = g.attributes.position; for (let k = 0; k < P.count; k++) { let x = P.getX(k), y = P.getY(k), z = P.getZ(k); const q = (y + 1) / 2, ww = w * (.4 + 1.2 * q) * (1 - q * q * .35); P.setXYZ(k, s * q * len, z * .018 - q * q * .42 * len - abs(x) * .03, x * ww + q * len * .62); } g.deleteAttribute('normal'); g.computeVertexNormals(); const e = g.index; if (s > 0) ; m.add(g, { c: (a) => mix(mix(hex(0x1f8f63), hex(0x59c46b), ss(0, .7, abs(a[0]))), hex(0xb9e676), t * .35), r: .42 }, { t: p, r: [-.1 + t * .5, 0, 0] }); }
}, { rays: 32, aoDist: .15 });

/* rocks */
const rock = (seed, a, b, c) => m => { const R = rng(seed), bl = [...Array(5)].map(() => sd.ell((R() - .5) * a, R() * b * .3, (R() - .5) * c, a * (.45 + R() * .3), b * (.5 + R() * .4), c * (.45 + R() * .3))), f = SU(.18, ...bl); m.add(mesh((x, y, z) => (f(x, y, z) + .05 * (noise(x * 3.1 + seed, y * 3.1, z * 3.1) - .5) + .016 * (noise(x * 11, y * 11, z * 11) - .5)) * .8, [-a * 1.4, -b * .7, -c * 1.4], [a * 1.4, b * 1.6, c * 1.4], 64, { err: .003 }), { c: p => mix(mix(hex(0x8f86b8), hex(0xc4b4cf), noise(p[0] * 4, p[1] * 7, p[2] * 4)), hex(0x6fae9a), ss(.1, -.2, p[1] - b * .25) * .5), r: .75 }); };
M('rockA', rock(3, .9, .7, .7), { rays: 64 }); M('rockB', rock(8, .6, .45, .5), { rays: 64 });

/* dolphin along +x */
M('dolphin', m => { const f = SU(.10, sd.path([[-1, -.02, 0], [-.7, .02, 0], [-.3, .05, 0], [.1, .05, 0], [.45, .02, 0], [.68, -.03, 0]], t => .05 + .27 * pow(sin(PI * clamp(t * .80 + .10)), 1.25)), sd.path([[.68, -.05, 0], [.96, -.10, 0]], t => lerp(.10, .045, t)), sd.path([[-.02, .3, 0], [-.12, .46, 0], [-.24, .55, 0]], t => lerp(.10, .025, t)), mz(sd.path([[.2, -.10, .2], [.1, -.24, .38], [.0, -.33, .5]], t => lerp(.09, .025, t))), mz(sd.path([[-.96, -.01, .02], [-1.10, .0, .20], [-1.22, .0, .36]], t => lerp(.085, .025, t)))); m.add(mesh(f, [-1.4, -.5, -.6], [1.15, .7, .6], 100, { err: .0015 }), { c: p => mix(hex(0xeaf6ff), mix(hex(0x4d8fd6), hex(0x6fb6ee), ss(0, .5, p[1])), ss(-.12, .02, p[1] - .06 * p[0])), r: .16 }); for (const s of [-1, 1]) m.add(prim.sphere(.035, 12, 8), { c: hex(0x1d2238), r: .06 }, { t: [.55, .03, s * .185], s: [1, 1, .6] }); }, { rays: 48 });
function mz(f) { return (x, y, z) => f(x, y, abs(z)); }
/* cloud, island */
M('cloud', m => { const R = rng(5), b = []; for (let i = 0; i < 11; i++) { const x = (i / 10 - .5) * 2.4, h = .55 * (1 - pow(abs(x) / 1.35, 2)); b.push(sd.sphere(x + (R() - .5) * .2, h * .5 + R() * .12, (R() - .5) * .5, .24 + h * .55)); } m.add(mesh((x, y, z) => max(SU(.12, ...b)(x, y, z), -smoothFloor(y)) * .8, [-1.8, -.35, -1], [1.8, 1.4, 1], 70, { err: .004 }), { c: hex(0xffffff), r: 1 }); }, { rays: 48 });
function smoothFloor(y) { return y + .16; }
M('island', m => { const f = SU(.5, sd.ell(0, -.2, 0, 3, 1.1, 1.4), sd.ell(-1.0, .1, 0, 1.1, 1.5, .9), sd.ell(.9, 0, .1, 1.2, 1.1, .9)); m.add(mesh((x, y, z) => (f(x, y, z) + .22 * (noise(x * 2.6, y * 2.6, z * 2.6) - .5)) * .7, [-3.6, -.6, -2], [3.6, 2, 2], 70, { err: .008 }), { c: p => mix(hex(0xf3d9b0), mix(hex(0x3c9a78), hex(0x7cc98c), noise(p[0] * 2, p[1] * 3, p[2] * 2)), ss(.05, .3, p[1])), r: .9 }); }, { rays: 48 });

/* collection rack 6x4: front +z, origin centre bottom of posts. cell pitch .56 */
export const RK = { p: .56, cx: 6, cy: 4, y0: .62 };
M('rack', m => { const w = RK.p * 6 / 2, h = RK.p * 4, y0 = RK.y0 - RK.p / 2, W1 = wood(hex(0xd8a878), hex(0xb07c50), hex(0xefd0a4), 0), W2 = wood(hex(0xd8a878), hex(0xb07c50), hex(0xefd0a4), 1), wob = (f, s) => (x, y, z) => f(x + .012 * sin(y * 5 + s), y + .012 * sin(x * 4 + s), z) + .006 * (noise(x * 9, y * 9, z * 9) - .5);
  m.add(mesh(sd.box(0, y0 + h / 2, -.13, w + .02, h / 2 + .02, .03, .02), [-w - .1, y0 - .1, -.2], [w + .1, y0 + h + .1, 0], 60), { c: p => mix(hex(0x8a5a40), hex(0x74482f), noise(p[0] * 3, p[1] * 20)), r: .9 });
  for (let i = 0; i <= 4; i++) { const e = i === 0 || i === 4; m.add(mesh(wob(sd.box(0, y0 + i * RK.p, 0, w + (e ? .12 : .03), e ? .062 : .026, e ? .15 : .12, e ? .05 : .022), i), [-w - .2, y0 + i * RK.p - .1, -.18], [w + .2, y0 + i * RK.p + .1, .18], 130, { err: .002 }), { c: W1, r: .75 }); }
  for (let i = 0; i <= 6; i++) { const e = i === 0 || i === 6; m.add(mesh(wob(e ? sd.box(-w + i * RK.p, y0 + h / 2 - .2, 0, .068, h / 2 + .42, .13, .055) : sd.box(-w + i * RK.p, y0 + h / 2, 0, .022, h / 2, .115, .02), i + 9), [-w + i * RK.p - .1, y0 - .75, -.18], [-w + i * RK.p + .1, y0 + h + .4, .18], 120, { err: .002 }), { c: W2, r: .75 }); }
}, { rays: 96, aoDist: .12 });
/* driftwood deck for the kept chests */
M('deck', m => { for (let i = 0; i < 7; i++) m.add(mesh((x, y, z) => sd.box(0, 0, 0, 1.55 + .1 * hash(i), .055, .13, .045)(x, y + .01 * sin(x * 3 + i), z) + .006 * (noise(x * 8, y * 8 + i, z * 8) - .5), [-1.8, -.1, -.2], [1.8, .1, .2], 100, { err: .002 }), { c: wood(hex(0xd8a878), hex(0xb58459), hex(0xefd0a4)), r: .75 }, { t: [(hash(i, 2) - .5) * .14, .34, -.84 + i * .28] }); for (const x of [-1.2, 1.2]) for (const z of [-.7, .7]) m.add(mesh(sd.cyl(0, 0, 0, .1, .42, .03), [-.15, -.5, -.15], [.15, .5, .15], 40), { c: wood(hex(0xc79468), hex(0x9a6a44), hex(0xe0b88a), 1), r: .8 }, { t: [x, -.08, z] }); }, { rays: 64 });
/* bucket and spade */
M('bucket', m => { m.add(lathe([[0, .03], [.30, .03], [.31, 0], [.33, .02], [.44, .62], [.475, .64], [.475, .69], [.43, .69], [.41, .62], [.30, .08], [0, .08]], 44), { c: p => p[1] > .6 ? hex(0xffffff) : mix(hex(0x27b6c9), hex(0x4fd6d8), p[1] * 1.6), r: .3 }); const st = star2(.15, .52); m.add(mesh((x, y, z) => sd.ext((a, b) => st(a, b), .03, .02)(x, y, z), [-.2, -.2, -.06], [.2, .2, .06], 40), { c: hex(0xffdf4f), r: .35 }, { t: [0, .36, .39], r: [-.18, 0, 0] }); m.add(tube([[-.46, .66, 0], [-.44, .58, .24], [-.26, .50, .45], [0, .47, .52], [.26, .50, .45], [.44, .58, .24], [.46, .66, 0]], .027, 50, 8), { c: hex(0xffffff), r: .35 }); m.add(mesh((x, y, z) => (sd.ell(0, .62, 0, .41, .13, .41)(x, y, z) + .02 * (noise(x * 9, y * 9, z * 9) - .5)) * .8, [-.5, .4, -.5], [.5, .8, .5], 40), { c: hex(0xf0cf9e), r: .95 }); }, { rays: 64, floor: 0 });

/* a soft glove that shows the stroke. fingertip at origin, pointing down -y toward the sand, palm facing viewer */
M('hand', m => { const f = SU(.075, sd.path([[0, .12, 0], [0, .42, .02], [.02, .74, .04]], t => lerp(.125, .15, t)), sd.ell(.21, .98, .04, .34, .34, .19), sd.path([[.27, .72, .02], [.28, .58, .13], [.27, .68, .22]], .125), sd.path([[.46, .80, .02], [.48, .67, .12], [.46, .78, .20]], .115), sd.path([[-.10, 1.02, .06], [-.25, .84, .14], [-.26, .68, .17]], t => lerp(.13, .10, t))), cuff = SU(.03, sd.torus(.24, 1.33, .04, .20, .085), sd.cyl(.24, 1.30, .04, .21, .10, .05)); m.add(mesh(f, [-.6, -.1, -.3], [.8, 1.4, .5], 90, { err: .001 }), { c: p => mix(hex(0xfffaf2), hex(0xffd9e6), ss(.35, .0, p[1]) * .7), r: .5 }); m.add(mesh(cuff, [-.2, 1.1, -.4], [.7, 1.5, .4], 60, { err: .001 }), { c: hex(0xff8fc0), r: .5 }); }, { rays: 64 });
