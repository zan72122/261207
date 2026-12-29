import { THREE, Model, sd, U, SU, SSub, mirX, xf, heart2, star2, mesh, surf, lathe, tube, facet, smoothN, prim, hex, mix, ramp, noise, hash, rng, clamp, lerp, ss, TAU, PI, sin, cos, abs, min, max, sqrt, pow, exp, floor, atan2, hypot, acos } from './modelkit.mjs';

const GOLD = { c: hex(0xffc53d), m: 1, r: .24 }, GOLD2 = { c: hex(0xffb02e), m: 1, r: .32 }, SILVER = { c: hex(0xe8eef6), m: 1, r: .18 }, PEARL = { c: hex(0xfff4ee), m: 0, r: .16, k: 1 };
const gem = (c, r = .04) => ({ c: hex(c), m: 0, r, k: 2 });

/* round brilliant: y up, girdle radius 1 */
function brilliant(n = 8) {
  const A = i => i / n * TAU, F = [], P = (r, y, a) => [r * sin(a), y, r * cos(a)], t = .56, yt = .36, yg = .04, yb = -.04, yc = -.86;
  F.push([...Array(n).keys()].map(i => P(t, yt, A(i))));
  for (let i = 0; i < n; i++) { const a = A(i), b = A(i + 1), m = (a + b) / 2, h = PI / n; F.push([P(t, yt, a), P(.8, .23, m), P(t, yt, b)]); F.push([P(t, yt, a), P(.8, .23, m - 2 * h), P(1, yg, a), P(.8, .23, m)]); F.push([P(.8, .23, m), P(1, yg, a), P(1.0 * cos(h) * 1.04, yg, m)]); F.push([P(.8, .23, m), P(1.0 * cos(h) * 1.04, yg, m), P(1, yg, b)]);
    for (const [q, w] of [[a, m], [m, b]]) { const rq = q === m ? cos(h) * 1.04 : 1, rw = w === m ? cos(h) * 1.04 : 1; F.push([P(rq, yg, q), P(rq, yb, q), P(rw, yb, w), P(rw, yg, w)]); }
    F.push([P(1, yb, a), P(.36, -.52, m), P(cos(h) * 1.04, yb, m)]); F.push([P(cos(h) * 1.04, yb, m), P(.36, -.52, m), P(1, yb, b)]); F.push([P(1, yb, a), P(.36, -.52, m - 2 * h), P(0, yc, 0), P(.36, -.52, m)]); }
  return facet(F.map(fixOut));
}
function fixOut(q) { const a = new THREE.Vector3(...q[0]), n = new THREE.Vector3(...q[1]).sub(a).cross(new THREE.Vector3(...q[2]).sub(a)), c = new THREE.Vector3; q.forEach(v => c.add(new THREE.Vector3(...v))); c.y += .25 * q.length; return n.dot(c) < 0 ? q.slice().reverse() : q; }
function stepcut(w, h, cut, d) { // octagonal emerald cut, front +z
  const oc = (s, z) => { const a = w * s, b = h * s, c = cut * s; return [[a - c, b, z], [-a + c, b, z], [-a, b - c, z], [-a, -b + c, z], [-a + c, -b, z], [a - c, -b, z], [a, -b + c, z], [a, b - c, z]]; };
  const L = [oc(.62, d * .5), oc(.82, d * .36), oc(1, d * .08), oc(1, -d * .06), oc(.7, -d * .36), oc(.3, -d * .56)], F = [L[0]]; for (let l = 0; l < 5; l++) for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; F.push([L[l][i], L[l + 1][i], L[l + 1][j], L[l][j]]); } F.push(L[5]);
  return facet(F.map(q => { const a = new THREE.Vector3(...q[0]), n = new THREE.Vector3(...q[1]).sub(a).cross(new THREE.Vector3(...q[2]).sub(a)), c = new THREE.Vector3; q.forEach(v => c.add(new THREE.Vector3(...v))); return n.dot(c) < 0 ? q.slice().reverse() : q; }));
}
/* spiral shell */
function helico({ turns, g, R, H, S, a = 1, b = 1, rib = 0, ribs = 0, cord = 0, cords = 0, seg = 40, rad = 36, sq = 0, flare = 0 }) {
  const T = turns * TAU, k = Math.log(g) / TAU, N = Math.round(turns * seg);
  const at = (t, u, grow = 1) => { const s = exp(k * (t - T)), ph = u * TAU, cr = 1 + cord * cos(ph * cords), rr = 1 + rib * pow(.5 + .5 * cos(t * ribs), 2), q = S * s * cr * rr * grow; let ca = cos(ph), sa = sin(ph); if (sq) { const l = pow(pow(abs(ca), 2 + sq) + pow(abs(sa), 2 + sq), 1 / (2 + sq)); ca /= l; sa /= l; } const r = R * s + a * q * ca; return [r * sin(t), -H * s + b * q * sa, r * cos(t)]; };
  const outer = surf(rad, N, (u, v) => at(v * T, u, 1), { cu: true, flip: true }), LIP = 10;
  const lip = surf(rad, LIP + 14, (u, v) => { const j = Math.round(v * (LIP + 14)); if (j <= LIP) { const w = j / LIP; return at(T + .16 * sin(w * PI * .5), u, 1 + flare * sin(w * PI * .62)); } const w = (j - LIP) / 14; return at(T + .14 - w * 1.0, u, lerp(1 + flare * sin(PI * .62) - .04, .8, ss(0, .4, w))); }, { cu: true, flip: true });
  const cap = surf(rad, 4, (u, v) => { const p = at(T - .86, u, .8), c = at(T - .86, 0, 0); return [0, 1, 2].map(i => lerp(p[i], c[i], v)); }, { cu: true, flip: true });
  return { outer, lip, cap };
}

export const T = [];
const M = (n, f, bake) => { T.push(() => { const m = new Model(n); const extra = f(m) || {}; m.bake({ size: 1, ...bake }); Object.assign(m, extra); return m; }); const q = T[T.length - 1]; q.id = n; q.src = f.toString() + JSON.stringify(bake) + [helico, brilliant, stepcut].filter(h => f.toString().includes(h.name)).map(String).join(''); };

/* 1 scallop */
M('scallop', m => {
  const RIB = 11, TH = 1.25, f = back => (u, v) => { const th = (u * 2 - 1) * TH, w = pow(v, .85), rb = .5 + .5 * cos(th / TH * RIB * PI), e = pow(cos(th * .62), .55), R = (1 + .045 * rb) * e, dome = .40 * pow(sin(PI * pow(w, .62)), .8) * (1 - .15 * abs(u * 2 - 1)); return [w * R * sin(th) * 1.08, w * R * cos(th), (back ? -.02 - .10 * sin(PI * w) : dome + .055 * w * rb * (1 - ss(.93, 1, w))) + (back ? 0 : -.02 * ss(.9, 1, w))]; };
  const col = (p, n, u, v) => { const band = .5 + .5 * sin(v * 26 + sin(u * 20) * .3), rb = .5 + .5 * cos((u * 2 - 1) * RIB * PI); return mix(mix(ramp([[0, hex(0xfff0dc)], [.35, hex(0xffc2b0)], [.7, hex(0xff8f9c)], [1, hex(0xff6f8d)]], v), hex(0xfff1e6), band * .28), hex(0xffffff), rb * .18); };
  m.add(surf(110, 24, f(0)), { c: col, r: .36 }); m.add(surf(66, 8, f(1), { flip: true }), { c: hex(0xffe3dc), r: .3, k: 1 });
  const ear = SU(.05, sd.box(.19, .05, .05, .17, .085, .05, .04), sd.box(-.19, .05, .05, .17, .085, .05, .04), sd.ell(0, .06, .07, .13, .11, .09)); m.add(mesh(ear, [-.5, -.2, -.1], [.5, .3, .25], 60), { c: p => mix(hex(0xffe9d6), hex(0xffb3a8), abs(p[0]) * 1.8), r: .4 });
}, { rot: [-.15, 0, 0] });
/* 2 turban */
M('turban', m => {
  const h = helico({ turns: 4.2, g: 2.05, R: .43, H: 1.02, S: .42, b: 1.12, cord: .035, cords: 9, flare: .16, seg: 34, rad: 40 });
  const c = (p, n, u, v) => { const t = v * 4.2 * TAU, st = ss(.35, .65, .5 + .5 * sin(t * 5 + sin(u * TAU * 2) * .9)); return mix(mix(hex(0xfff2da), hex(0xffa95e), st * .85), hex(0xff7d5c), (1 - v) * .55); };
  m.add(h.outer, { c, r: .33 }); m.add(h.lip, { c: (p, n, u, v) => mix(hex(0xfff1e2), hex(0xffa8a0), ss(.4, .7, v)), r: .22, k: 1 }); m.add(h.cap, { c: hex(0xf08a88), r: .4 });
}, { rot: [.25, -.55, .35] });
/* 3 turret */
M('turret', m => {
  const h = helico({ turns: 8.5, g: 1.36, R: .19, H: 2.1, S: .245, b: 1.3, rib: .10, ribs: 11, cord: .02, cords: 7, flare: .22, seg: 46, rad: 18 });
  m.add(h.outer, { c: (p, n, u, v) => { const t = v * 8.5 * TAU, r = pow(.5 + .5 * cos(t * 11), 2), b = .5 + .5 * sin(u * TAU + .6); return mix(mix(hex(0x9b7fe0), hex(0xd9c8ff), b), hex(0xfffaff), r * .7); }, r: .3 }); m.add(h.lip, { c: hex(0xffe4f2), r: .2, k: 1 }); m.add(h.cap, { c: hex(0xc59be0), r: .4 });
}, { rot: [.15, -.5, .72] });
/* 4 cowrie */
M('cowrie', m => {
  const f = (x, y, z) => { const e = sd.ell(0, 0, 0, .98, .64, .56 * (z < 0 ? .72 : 1))(x, y, z), sl = hypot(y - .05 * sin(x * 2.2), z + .52) - .05 - .012 * cos(x * 42); return max(e, -sl) - .02; };
  m.add(mesh((x, y, z) => f(x, y, z) * .8, [-1.1, -.8, -.7], [1.1, .8, .7], 92, { err: 0 }), {
    c: p => { const [x, y, z] = p; const dk = ss(-.3, .25, z); let s = 1; for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = sqrt((i + .5) / 46) * .97, d = hypot(x - cos(a) * r * .98, y - sin(a) * r * .64) / (.05 + .025 * hash(i, 3)); s = min(s, ss(.8, 1.15, d)); } const base = mix(hex(0x2fc9cf), hex(0x1b8fb4), ss(.2, .9, 1 - hypot(x, y * 1.4))); return mix(hex(0xe9fbf6), mix(hex(0xfffbe8), base, s), dk); }, r: .1
  });
}, { rot: [-.5, .35, .25] });
/* 5 nautilus */
M('nautilus', m => {
  const h = helico({ turns: 2.6, g: 2.9, R: .5, H: 0, S: .40, b: 1.08, flare: .07, seg: 60, rad: 32 }); const A = { r: [PI / 2, 0, 0] };
  m.add(h.outer, { c: (p, n, u, v) => { const t = v * 2.6 * TAU, tt = clamp((t - 2.6 * TAU + 2.3) / 2.3), w = cos(u * TAU), st = ss(-.1, .28, sin(t * 6.5 + abs(sin(u * TAU)) * 1.7) - .25 + w * .55 - tt * 1.5); return mix(hex(0xfff6e9), mix(hex(0xe8642c), hex(0xb93a2c), .5 + .5 * w), st); }, r: .16, k: .0 }, A); m.add(h.lip, { c: hex(0xffeef0), r: .12, k: 1 }, A); m.add(h.cap, { c: hex(0xf6c9cf), r: .2, k: 1 }, A);
}, { rot: [0, -.35, -.25] });
/* 6 starfish */
M('starfish', m => {
  const arms = []; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; arms.push(sd.path([[0, 0, .02], [sin(a) * .5, cos(a) * .5, .02], [sin(a + .10) * .95, cos(a + .10) * .95, 0]], t => lerp(.31, .115, pow(t, .8)))); }
  const raw = SU(.16, ...arms), f = (x, y, z) => max(raw(x, y, z * (z > 0 ? 1.12 : 1.8)), -1) * .8;
  m.add(mesh(f, [-1.2, -1.2, -.4], [1.2, 1.2, .45], 90), { c: (p, n) => mix(mix(hex(0xff8a3c), hex(0xffb765), ss(.1, .9, hypot(p[0], p[1]))), hex(0xffe6bd), 1 - ss(-.4, .25, n[2])), r: .55 });
  const dots = []; for (let i = 0; i < 5; i++) for (let j = 1; j < 7; j++) { const a = i / 5 * TAU + (j > 3 ? (j - 3) * .034 : 0), r = j * .148, zz = (() => { let z = .5; while (z > 0 && raw(sin(a) * r, cos(a) * r, z * 1.12) > 0) z -= .004; return z; })(); m.add(prim.sphere(lerp(.056, .03, j / 7), 10, 7), { c: hex(0xfff3d8), r: .4 }, { t: [sin(a) * r, cos(a) * r, zz] }); for (const sd2 of [-1, 1]) if (j < 5) { const o = .085 * (1 - j * .1), x = sin(a) * r + cos(a) * o * sd2, y = cos(a) * r - sin(a) * o * sd2; let z = .5; while (z > 0 && raw(x, y, z * 1.12) > 0) z -= .004; m.add(prim.sphere(.026, 8, 5), { c: hex(0xffd79a), r: .5 }, { t: [x, y, z] }); } }
}, { rot: [-.2, .15, .1] });
/* 7 sand dollar */
M('sanddollar', m => {
  const pet = (x, y) => { let d = 9; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, px = x * cos(a) - y * sin(a), py = x * sin(a) + y * cos(a); const e = hypot(px / .115, (py - .42) / .27) - 1; d = min(d, abs(e) * .1); } return d; };
  const f = (x, y, z) => { const r = hypot(x, y) * (1 + .012 * cos(atan2(x, y) * 5)), b = sd.ell(0, 0, 0, 1, 1, z > 0 ? .27 : .10)(r, 0, z); return (b + .022 * (1 - ss(0, .035, pet(x, y))) * (z > 0 ? 1 : 0)) * .8; };
  m.add(mesh(f, [-1.1, -1.1, -.2], [1.1, 1.1, .35], 130, { err: .0006 }), { c: p => { const q = 1 - ss(.0, .035, pet(p[0], p[1])), r = hypot(p[0], p[1]); return mix(mix(hex(0xfafcff), hex(0xc3d6f8), ss(.45, 1, r)), hex(0x4f86e8), p[2] > 0 ? q * .9 : 0); }, r: .6 });
  for (let i = 0; i < 5; i++) { const a = (i + .5) / 5 * TAU; m.add(prim.sphere(.035, 12, 8), { c: hex(0x7fa8f0), r: .6 }, { t: [sin(a) * .13, cos(a) * .13, .26], s: [1, 1, .4] }); }
}, { rot: [-.25, .25, 0] });
/* 8 coral */
M('coral', m => {
  const S = [], tips = [], R = rng(11); const br = (p, a, b, l, r, d) => { const q = [p[0] + sin(a) * cos(b) * l, p[1] + cos(a) * l, p[2] + sin(b) * l * .8]; S.push(sd.cap(p, q, r, r * .82)); if (d) { br(q, a - .42 - R() * .25, b + (R() - .5) * 1.1, l * .8, r * .8, d - 1); br(q, a + .42 + R() * .25, b + (R() - .5) * 1.1, l * .8, r * .8, d - 1); } else tips.push(q); };
  br([0, -.7, 0], 0, 0, .42, .15, 3); S.push(sd.ell(0, -.72, 0, .3, .12, .26)); const f = SU(.07, ...S);
  m.add(mesh((x, y, z) => f(x, y, z) + .008 * sin(x * 40) * sin(y * 40) * sin(z * 40), [-1.2, -.9, -.8], [1.2, 1, .8], 104, { err: .002 }), { c: p => { let d = 9; for (const t of tips) d = min(d, hypot(p[0] - t[0], p[1] - t[1], p[2] - t[2])); return mix(hex(0xffe2dc), mix(hex(0xff5f7e), hex(0xf2416d), .5 - p[1] * .6), ss(.06, .26, d)); }, r: .5 });
});
/* 9 sea-glass heart */
M('seaheart', m => { const h = heart2(1.5); const f = (x, y, z) => { const d = h(x, y), t = .30 * sqrt(clamp(-d / .5, 0, 1) * (2 - clamp(-d / .5, 0, 1))) + .1; return sd.ext(h, t, .095)(x, y, z) * .55; }; m.add(mesh(f, [-1.1, -1, -.5], [1.1, 1.1, .5], 90, { err: .0008 }), { c: p => mix(hex(0x35cfe0), hex(0x5b8cff), .5 - p[1] * .5), r: .26, k: 3 }); }, { rot: [-.1, .3, 0] });
/* 10 bottle */
M('bottle', m => {
  const o = [[0, -.96], [.30, -.96], [.375, -.90], [.38, -.8], [.38, .18], [.35, .34], [.2, .50], [.145, .6], [.14, .82], [.185, .84], [.185, .93], [.14, .94]], i = [[.115, .94], [.115, .6], [.17, .48], [.32, .32], [.345, .16], [.345, -.8], [.3, -.88], [0, -.88]];
  m.add(lathe(o, 40), { c: hex(0x9df0e0), r: .06, g: 'glass' });
  const cork = sd.cyl(0, .98, 0, .125, .15, .03); m.add(mesh(cork, [-.2, .8, -.2], [.2, 1.2, .2], 34), { c: p => mix(hex(0xd9a066), hex(0xb0763f), noise(p[0] * 30, p[1] * 30, p[2] * 30)), r: .8 });
  const roll = surf(60, 1, (u, v) => { const a = u * TAU * 2.1, r = .10 + u * .10; return [r * cos(a), lerp(-.72, .22, v), r * sin(a)]; }); m.add(roll, { c: hex(0xfff0cf), r: .8 }); m.add(surf(60, 1, (u, v) => { const a = u * TAU * 2.1, r = .096 + u * .10; return [r * cos(a), lerp(-.72, .22, v), r * sin(a)]; }, { flip: true }), { c: hex(0xf3dcae), r: .8 });
  m.add(mesh(sd.torus(0, -.25, 0, .2, .032), [-.3, -.35, -.3], [.3, -.15, .3], 50), { c: hex(0xff4f74), r: .4 }); const bow = SU(.03, sd.ell(-.09, -.25, .245, .085, .055, .03), sd.ell(.09, -.25, .245, .085, .055, .03), sd.sphere(0, -.25, .25, .036)); m.add(mesh(bow, [-.25, -.4, .15], [.25, -.1, .32], 50), { c: hex(0xff4f74), r: .4 });
}, { rot: [0, 0, -.62] });
/* 11 anchor */
M('anchor', m => {
  const arc = sd.path([...Array(15)].map((_, i) => { const a = lerp(-1.15, 1.15, i / 14); return [sin(a) * .66, -.02 - cos(a) * .66, 0]; }), t => lerp(.085, .11, 1 - abs(t * 2 - 1))), fl = mirX(xf(sd.ext((x, y) => { const q = [abs(x), y]; return max((q[0] * .82 + q[1] * .57) - .15, -q[1] - .12); }, .055, .03), { t: [.62, -.24, 0], r: [0, 0, -.5] }));
  const b = SU(.05, sd.cap([0, .55, 0], [0, -.68, 0], .085, .1), arc, sd.cap([-.38, .36, 0], [.38, .36, 0], .075), sd.sphere(-.42, .36, 0, .1), sd.sphere(.42, .36, 0, .1), fl); m.add(mesh(b, [-1, -1, -.2], [1, .8, .2], 120), { c: p => mix(hex(0x2f6fe0), hex(0x39b7f2), ss(-.8, .6, p[1])), r: .22 });
  m.add(mesh(sd.torus(0, .74, 0, .15, .045, 'z'), [-.25, .5, -.1], [.25, 1, .1], 50), GOLD); const rp = (t) => [cos(t) * .125, .30 - t * .021, sin(t) * .125]; m.add(tube([...Array(90)].map((_, i) => rp(i / 89 * TAU * 5)), .036, 150, 8), { c: hex(0xfff0d8), r: .7 });
}, { rot: [0, -.3, .18] });
/* 12 duck */
M('duck', m => {
  const body = SU(.14, sd.ell(0, -.25, -.05, .52, .40, .66), sd.path([[0, -.12, -.5], [0, .04, -.72], [0, .16, -.8]], t => lerp(.24, .05, t)), sd.ell(0, -.1, .3, .36, .34, .34)), hd = sd.sphere(0, .42, .3, .40), all = SU(.10, body, hd, mirX(sd.ell(.47, -.14, -.12, .13, .21, .34)));
  m.add(mesh(all, [-.8, -.8, -1], [.8, .95, .9], 90), { c: p => mix(hex(0xffd21f), hex(0xffe45c), ss(-.5, .8, p[1])), r: .28 });
  const bill = SU(.05, sd.ell(0, .345, .74, .20, .05, .18), sd.ell(0, .29, .70, .16, .045, .14)); m.add(mesh(bill, [-.3, .1, .4], [.3, .5, 1], 56), { c: hex(0xff7a2a), r: .3 });
  for (const s of [-1, 1]) { m.add(prim.sphere(.062, 18, 12), { c: hex(0x2b1a2e), r: .08 }, { t: [s * .175, .5, .64] }); m.add(prim.sphere(.02, 8, 6), { c: hex(0xffffff), r: .2 }, { t: [s * .16, .525, .695] }); m.add(prim.sphere(.07, 14, 10), { c: hex(0xffab4a), r: .5 }, { t: [s * .30, .38, .555], s: [1, .7, .3], r: [0, s * .55, 0] }); }
}, { rot: [.08, -.55, 0] });
/* 13 coin */
M('coin', m => { const st = star2(.56, .5), f = (x, y, z) => { const r = hypot(x, y), a = atan2(x, y); const body = sd.cyl(0, 0, 0, .98 - .012 * (.5 + .5 * cos(a * 60)), .12, .035, 'z')(x, y, z), rim = sd.torus(0, 0, 0, .87, .05, 'z')(x, y, abs(z) - .125), s = sd.ext(st, .06, .035)(x, y, abs(z) - .11); return SU(.03, body, rim, s)(0, 0, 0) * .9; }; const g = (x, y, z) => { const a = atan2(x, y), z2 = abs(z), b = sd.cyl(0, 0, 0, .98 - .012 * (.5 + .5 * cos(a * 60)), .11, .035, 'z')(x, y, z), rim = hypot(hypot(x, y) - .87, z2 - .105) - .055, s = sd.ext(st, .07, .04)(x, y, z2 - .10); let d = b; for (const e of [rim, s]) { const h = max(.03 - abs(d - e), 0) / .03; d = min(d, e) - h * h * .0075; } return d * .9; }; m.add(mesh(g, [-1.1, -1.1, -.25], [1.1, 1.1, .25], 130, { err: .0006 }), { ...GOLD, r: .22 }); }, { rot: [-.15, .5, .1] });
/* 14 crown */
M('crown', m => {
  const N = 5, f = (x, y, z) => { const a = atan2(x, z), r = hypot(x, z), tip = .5 + .5 * cos(a * N), top = lerp(-.02, .52, pow(tip, 1.4)), R = .72 + .16 * ss(-.4, .5, y); return (hypot(max(abs(r - R) - .012, 0), max(y - top, 0), max(-.4 - y, 0)) - .035) * .7; };
  m.add(mesh(f, [-1, -.5, -1], [1, .65, 1], 116, { err: .001 }), { ...GOLD, r: .2 }); m.add(prim.torus(.745, .06, 12, 64), GOLD2, { t: [0, -.36, 0], r: [PI / 2, 0, 0] }); m.add(prim.torus(.76, .045, 10, 64), GOLD2, { t: [0, -.10, 0], r: [PI / 2, 0, 0] });
  for (let i = 0; i < N; i++) { const a = i / N * TAU; m.add(prim.sphere(.10, 20, 14), PEARL, { t: [sin(a) * .89, .61, cos(a) * .89] }); m.add(brilliant(6), gem([0xff3d7f, 0x35a7ff, 0x3ddc84, 0xb35cff, 0xff9a2e][i]), { t: [sin(a) * .77, -.23, cos(a) * .77], r: [PI / 2, 0, 0].map((v, j) => j ? 0 : v), s: .001 }); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(sin(a), 0, cos(a))), e = new THREE.Euler().setFromQuaternion(q); m.add(brilliant(8), gem([0xff3d7f, 0x35a7ff, 0x3ddc84, 0xb35cff, 0xff9a2e][i]), { t: [sin(a) * .79, -.23, cos(a) * .79], r: [e.x, e.y, e.z], s: .125 }); const b = (i + .5) / N * TAU; m.add(prim.sphere(.05, 14, 10), PEARL, { t: [sin(b) * .8, -.23, cos(b) * .8] }); }
  m.add(mesh((x, y, z) => (sd.ell(0, -.3, 0, .70, .52, .70)(x, y, z) + .02 * cos(atan2(x, z) * 10) * ss(0, .4, hypot(x, z))) * .8, [-.8, -.4, -.8], [.8, .3, .8], 60), { c: hex(0xe23a6e), r: .85 });
}, { rot: [.32, .3, -.06] });
/* 15 key */
M('key', m => { const h = heart2(.74), hr = (x, y) => abs(h(x, y - .50)) - .052; const f = SU(.035, sd.ext(hr, .075, .05), sd.cap([0, .16, 0], [0, -.86, 0], .062), sd.torus(0, .10, 0, .075, .04), sd.torus(0, -.02, 0, .06, .032), sd.box(.15, -.76, 0, .13, .045, .045, .025), sd.box(.13, -.58, 0, .11, .045, .045, .025), sd.sphere(0, -.88, 0, .085)); m.add(mesh(f, [-.6, -1.05, -.18], [.6, 1.05, .18], 150, { err: .0008 }), { ...SILVER, c: hex(0xbcd3ff), r: .2 }); m.add(brilliant(8), gem(0x2f7bff), { t: [0, .50, 0], r: [PI / 2, 0, 0], s: .15 }); m.add(prim.torus(.155, .03, 10, 32), { ...SILVER, c: hex(0xe8f0ff) }, { t: [0, .5, 0] }); }, { rot: [0, .3, -.6] });
/* 16 ring */
M('ring', m => { m.add(surf(80, 16, (u, v) => { const a = u * TAU, b = v * TAU, w = lerp(.085, .13, ss(.2, 1, cos(a))), R = .62; return [sin(a) * (R + w * .8 * cos(b)), cos(a) * (R + w * .8 * cos(b)), w * 1.15 * sin(b)]; }, { cu: true, cv: true, flip: true }), GOLD); m.add(brilliant(8), gem(0x22d8e6), { t: [0, 1.02, 0], s: .44 }); for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * TAU; m.add(mesh(sd.path([[sin(a) * .1, .64, cos(a) * .1], [sin(a) * .32, .86, cos(a) * .32], [sin(a) * .43, 1.10, cos(a) * .43]], .04), [-.6, .5, -.6], [.6, 1.2, .6], 44), GOLD2); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = s * (.52 + i * .27); m.add(prim.sphere(.07 - i * .012, 14, 10), PEARL, { t: [sin(a) * .72, cos(a) * .72, 0] }); } }, { rot: [.42, .5, -.12] });
/* 17 bell */
M('bell', m => { m.add(lathe([[0, -.42], [.5, -.42], [.60, -.46], [.70, -.53], [.735, -.50], [.72, -.44], [.6, -.26], [.525, 0], [.49, .24], [.42, .42], [.27, .54], [.1, .58], [0, .585]], 52, 48), { ...GOLD, r: .17 }); m.add(prim.torus(.553, .03, 10, 56), GOLD2, { t: [0, -.12, 0], r: [PI / 2, 0, 0] }); m.add(prim.sphere(.15, 20, 14), GOLD2, { t: [0, -.56, 0] }); m.add(prim.torus(.11, .04, 10, 28), GOLD, { t: [0, .66, 0] }); const lp = s => xf(sd.ell(0, 0, 0, .27, .17, .09), { t: [s * .25, .61, .1], r: [0, s * -.25, s * .35] }), tail = s => sd.path([[s * .03, .56, .14], [s * .16, .40, .36], [s * .30, .20, .47]], t => lerp(.05, .085, t)); m.add(mesh(SU(.05, lp(1), lp(-1), sd.sphere(0, .58, .16, .10), tail(1), tail(-1)), [-.7, 0, -.2], [.7, .95, .65], 90), { c: p => mix(hex(0xff2f5e), hex(0xff6d8c), ss(.2, .8, p[1])), r: .42 }); }, { rot: [.05, -.3, .22] });
/* 18 lamp */
M('lamp', m => { const f = SU(.12, sd.ell(0, 0, 0, .55, .33, .42), sd.path([[.35, -.05, 0], [.68, .02, 0], [.92, .22, 0], [1.08, .34, 0]], t => lerp(.24, .085, pow(t, .7)))); m.add(mesh(SU(.03, f, sd.cyl(0, -.38, 0, .30, .04, .03), sd.cap([0, -.38, 0], [0, -.2, 0], .12), sd.torus(0, .27, 0, .24, .035)), [-.7, -.5, -.6], [1.25, .5, .6], 110, { err: .0007 }), { c: p => p[1] < -.33 || p[1] > .24 && p[0] < .4 || p[0] > .98 ? hex(0xffc53d) : mix(hex(0x12a874), hex(0x35d69a), ss(-.3, .35, p[1])), m: p => p[1] < -.33 || p[1] > .24 && p[0] < .4 || p[0] > .98 ? 1 : .35, r: .2 }); m.add(tube([[-.42, .14, 0], [-.72, .3, 0], [-.98, .16, 0], [-.92, -.12, 0], [-.68, -.16, 0], [-.45, -.08, 0]], .055, 50, 12), GOLD2); m.add(lathe([[.23, .28], [.2, .36], [.1, .44], [.045, .5], [.075, .57], [.045, .64], [0, .655]], 32, 30), GOLD); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42, q = new THREE.Vector3(sin(a), 0, cos(a)), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q)); m.add(brilliant(8), gem([0xffe14f, 0xff4f86, 0xfff2c0][i % 3 + 0]), { t: [sin(a) * .535, .02, cos(a) * .405], r: [e.x, e.y, e.z], s: i === 3 ? .13 : .085 }); } }, { rot: [.15, .15, .08] });
/* 19 diamond */
M('diamond', m => { m.add(brilliant(8), gem(0xff4fb4, .02)); }, { rot: [.55, .2, 0], rays: 0 });
/* 20 emerald */
M('emerald', m => { m.add(stepcut(.72, .95, .3, .95), gem(0x14cf78, .02)); }, { rot: [-.15, .4, .15], rays: 0 });
/* 21 necklace */
M('necklace', m => { const N = 26; for (let i = 0; i < N; i++) { const a = (i + .5) / N * TAU, r = .072 + .028 * (.5 - .5 * cos(a)), x = sin(a) * .74 * (1 + .06 * cos(a * 2)), y = cos(a) * .80 + .1; m.add(prim.sphere(r * 1.12, 16, 12), PEARL, { t: [x, y, .03 * sin(a * 3)] }); } const h = heart2(.52); m.add(mesh((x, y, z) => { const d = h(x, y + .98); return sd.ext((a, b) => h(a, b + .98), .1 + .10 * sqrt(clamp(-d / .2)), .08)(x, y, z) * .6; }, [-.4, -1.35, -.25], [.4, -.6, .25], 56), { c: hex(0xff3f7d), r: .1, k: 3 }); m.add(prim.torus(.05, .02, 8, 20), GOLD, { t: [0, -.735, 0] }); }, { rot: [0, .15, .05] });
/* 22 mirror */
M('mirror', m => { const f = SU(.06, sd.ext((x, y) => (hypot(x / .58, (y - .42) / .68) - 1) * .58, .075, .055), sd.path([[0, -.26, 0], [0, -.55, 0], [0, -.92, 0]], t => .07 + .03 * sin(t * PI)), sd.sphere(0, -1.0, 0, .105), sd.torus(0, -.34, 0, .085, .035)), g = (x, y, z) => { const e = (hypot(x / .455, (y - .42) / .555) - 1) * .455; return max(f(x, y, z), -max(e, .045 - z)); }; m.add(mesh((x, y, z) => g(x, y, z) * .8, [-.75, -1.15, -.15], [.75, 1.2, .15], 140, { err: .0009 }), { c: p => mix(hex(0xff8fc4), hex(0xffc3de), ss(-1, 1, p[1])), r: .22 }); const N = 40; m.add(surf(N, 6, (u, v) => [sin(u * TAU) * .46 * v, .42 + cos(u * TAU) * .56 * v, .05 + .02 * (1 - v * v)], { cu: true }), { c: hex(0xdff3ff), m: 1, r: .03 }); m.add(surf(56, 8, (u, v) => { const a = u * TAU, b = v * TAU; return [sin(a) * (.465 + .028 * cos(b)), .42 + cos(a) * (.565 + .028 * cos(b)), .07 + .028 * sin(b)]; }, { cu: true, cv: true, flip: true }), GOLD); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; if (i) m.add(prim.sphere(.036, 12, 8), PEARL, { t: [sin(a) * .52, .42 + cos(a) * .62, .075] }); } m.add(mesh(sd.ext((x, y) => heart2(.26)(x, y - 1.08), .09, .06), [-.25, .9, -.12], [.25, 1.3, .12], 44), GOLD); }, { rot: [0, -.25, -.4] });
/* 23 wand */
M('wand', m => { const st = star2(.60, .56); m.add(mesh((x, y, z) => { const d = st(x, y - .5); return sd.ext((a, b) => st(a, b - .5) - .02, .07 + .14 * sqrt(clamp(-d / .28)), .07)(x, y, z) * .55; }, [-.75, -.2, -.3], [.75, 1.2, .3], 90, { err: .0008 }), { c: p => mix(hex(0xffb51f), hex(0xffe873), ss(0, 1, p[1])), m: .55, r: .2 }); m.add(brilliant(8), gem(0x5cc8ff), { t: [0, .5, .17], r: [PI / 2, 0, 0], s: .15 }); m.add(surf(16, 60, (u, v) => { const r = .055; return [sin(u * TAU) * r, lerp(-1.25, .1, v), cos(u * TAU) * r]; }, { cu: true }), { c: (p, n, u, v) => ((v * 7 + u) % 1 + 1) % 1 < .5 ? hex(0xffffff) : hex(0xc47bff), r: .3 }); m.add(prim.sphere(.1, 18, 12), GOLD, { t: [0, -1.28, 0] }); const lp = s => xf(sd.ell(0, 0, 0, .17, .10, .06), { t: [s * .16, .0, .07], r: [0, 0, s * .4] }), tl = s => sd.path([[0, -.02, .08], [s * .10, -.24, .12], [s * .2, -.42, .08], [s * .17, -.62, .1]], t => lerp(.03, .05, t)); m.add(mesh(SU(.03, lp(1), lp(-1), sd.sphere(0, 0, .09, .06), tl(1), tl(-1)), [-.4, -.75, -.05], [.4, .2, .2], 90), { c: hex(0xff6fae), r: .4 }); }, { rot: [0, .25, -.5] });
/* 24 unicorn */
M('unicorn', m => {
  const W = { c: p => mix(hex(0xfff6fb), hex(0xffe3ef), ss(.1, -.9, p[1])), r: .22 };
  // side profile facing +x
  const leg = (x, z, k) => sd.path([[x, -.30, z], [x + k, -.62, z * 1.05], [x + k * .6, -.86, z * 1.05]], t => lerp(.17, .105, pow(t, .6)));
  const body = SU(.14, sd.ell(-.05, -.18, 0, .47, .31, .30), leg(.24, .16, .02), leg(.24, -.16, .06), leg(-.33, .16, -.04), leg(-.33, -.16, .02), sd.path([[.22, -.05, 0], [.36, .24, 0], [.42, .42, 0]], t => lerp(.25, .20, t)));
  const head = SU(.12, sd.ell(.46, .52, 0, .30, .28, .26), sd.ell(.72, .42, 0, .19, .165, .185)), ear = mirZ(xf(sd.ell(0, 0, 0, .065, .14, .045), { t: [.34, .82, .15], r: [.25, 0, .15] }));
  m.add(mesh(SU(.09, body, head, ear), [-.9, -1.05, -.5], [1.05, 1.1, .5], 120, { err: .0012 }), { c: p => { let c = W.c(p); c = mix(c, hex(0xffb9d2), 1 - ss(.03, .13, hypot(p[0] - .36, p[1] - .83, (abs(p[2]) - .19) * .8))); return mix(c, hex(0xffd2e2), ss(.74, .9, p[0]) * .8); }, r: .2 });
  for (const [x, z] of [[.24 + .012, .168], [.24 + .036, -.168], [-.33 - .024, .168], [-.33 + .012, -.168]]) m.add(mesh(sd.cyl(x, -.92, z, .125, .07, .03), [x - .2, -1.05, z - .2], [x + .2, -.8, z + .2], 30), GOLD);
  m.add(surf(20, 60, (u, v) => { const r = lerp(.085, .008, v), t = u * TAU, k = 1 + .16 * sin(t + v * TAU * 4.5), y = v * .52; return [.56 + y * .36 + sin(t) * r * k, .74 + y * .94, cos(t) * r * k]; }, { cu: true }), { c: hex(0xffcf5a), m: .9, r: .22 });
  const cols = [0xff6fa8, 0xffa24d, 0xffdf5e, 0x5fdc9a, 0x59b7ff, 0xb07bff], RB = p => { const t = clamp((.86 - p[1]) / 1.0) * 5.2, i = min(floor(t), 4); return mix(hex(cols[i]), hex(cols[i + 1]), ss(.25, .75, t - i)); };
  const mane = SU(.05, sd.path([[.52, .82, 0], [.36, .90, .02], [.2, .78, .04], [.12, .56, .08], [.08, .34, .1], [.02, .16, .13]], t => lerp(.10, .115, sin(t * PI))), sd.path([[.5, .84, .02], [.62, .80, .06], [.66, .70, .09]], t => lerp(.09, .04, t)), sd.path([[.22, .74, .1], [.16, .5, .17], [.12, .28, .2], [.16, .1, .24]], t => lerp(.09, .05, t)), sd.path([[.22, .74, -.1], [.16, .5, -.17], [.12, .28, -.2], [.16, .1, -.24]], t => lerp(.09, .05, t)));
  m.add(mesh(mane, [-.2, -.05, -.4], [.8, 1.1, .4], 80, { err: .0015 }), { c: RB, r: .32 });
  const tail = SU(.06, sd.path([[-.46, -.05, 0], [-.68, .1, 0], [-.86, -.02, 0], [-.88, -.28, .02], [-.76, -.46, .02], [-.86, -.6, .02]], t => .055 + .075 * sin(PI * clamp(t * 1.05))), sd.path([[-.5, -.08, 0], [-.7, -.02, .04], [-.74, -.26, .06], [-.66, -.44, .06]], t => .05 + .05 * sin(PI * t))); m.add(mesh(tail, [-1.1, -.75, -.25], [-.35, .3, .25], 70, { err: .0015 }), { c: p => { const t = clamp((.15 - p[1]) / .75) * 5, i = min(floor(t), 4); return mix(hex(cols[i]), hex(cols[i + 1]), ss(.25, .75, t - i)); }, r: .32 });
  for (const s of [-1, 1]) { m.add(prim.sphere(.066, 18, 14), { c: hex(0x3a2140), r: .06 }, { t: [.585, .545, s * .222], s: [.8, 1.15, .55], r: [0, s * -.35, 0] }); m.add(prim.sphere(.021, 10, 8), { c: hex(0xffffff), r: .3, e: .3 }, { t: [.605, .575, s * .252] }); m.add(prim.sphere(.055, 14, 10), { c: hex(0xffa6c4), r: .5 }, { t: [.655, .42, s * .185], s: [1, .75, .4] }); m.add(prim.sphere(.016, 8, 6), { c: hex(0xe98bab), r: .5 }, { t: [.89, .45, s * .06] }); }
}, { rot: [.1, -.42, 0] });
function mirZ(f) { return (x, y, z) => f(x, y, abs(z)); }
