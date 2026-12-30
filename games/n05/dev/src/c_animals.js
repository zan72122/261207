/* ============================================================
   3. どうぶつたち（12種 × 2人、みんな持ちもの違い）
   ============================================================ */
const ear = {
  round: (k, c, i, r = .13, x = .25, y = .27) => { for (const e of [-1, 1]) { k.add(sph(12, 9), c, { p: [e * x, y, -.02], s: [r, r, r * .6], rough: .85, fuzz: .5 }); k.add(sph(10, 7), i, { p: [e * x, y - .005, .05], s: [r * .62, r * .62, r * .3], rough: .85 }); } },
  tri: (k, c, i, h = .26) => { for (const e of [-1, 1]) { k.add(cone(12), c, { p: [e * .2, .34, 0], s: [.115, h, .075], r: [0, 0, -e * .32], rough: .85, fuzz: .5 }); k.add(cone(10), i, { p: [e * .2, .325, .035], s: [.068, h * .68, .05], r: [0, 0, -e * .32], rough: .85 }); } },
  long: (k, c, i) => { for (const e of [-1, 1]) { k.add(sph(12, 10), c, { p: [e * .13, .52, -.02], s: [.085, .27, .06], r: [0, 0, -e * .16], rough: .85, fuzz: .5 }); k.add(sph(10, 8), i, { p: [e * .13, .52, .025], s: [.048, .2, .03], r: [0, 0, -e * .16] }); } },
};
const SPECIES = [
  { id: 'rabbit', fur: 0xfff6f0, bel: 0xffffff, nose: 0xff8fa3, tail: 'puff', f: (k, a) => ear.long(k, a.fur, 0xffb7c5) },
  { id: 'bear', fur: 0xb9764a, bel: 0xf3d3a8, nose: 0x3a2a28, tail: 'dot', f: (k, a) => ear.round(k, a.fur, 0xf0bf90) },
  { id: 'cat', fur: 0xffb04f, bel: 0xfff1da, nose: 0xff7f8f, tail: 'long', f: (k, a) => { ear.tri(k, a.fur, 0xffc9cf); for (const [x, r] of [[-.1, .25], [0, 0], [.1, -.25]]) k.add(sph(6, 5), 0xe98a2c, { p: [x, .285, .13], s: [.022, .06, .05], r: [.5, 0, r] }); } },
  { id: 'panda', fur: 0xfffdf8, bel: 0xffffff, nose: 0x2e2a30, limb: 0x3a3840, patch: 0x3a3840, tail: 'dot', f: (k) => ear.round(k, 0x3a3840, 0x55525c) },
  { id: 'pig', fur: 0xffb7c2, bel: 0xffd3da, nose: 0xff8fa3, snout: true, tail: 'curl', f: (k, a) => { for (const e of [-1, 1]) k.add(cone(10), 0xff9dae, { p: [e * .22, .3, .06], s: [.1, .18, .05], r: [.7, 0, -e * .5], rough: .8 }); } },
  { id: 'fox', fur: 0xf77f3a, bel: 0xffffff, nose: 0x3a2a28, tail: 'fox', white: true, f: (k, a) => { ear.tri(k, a.fur, 0xfff1e0, .3); } },
  { id: 'elephant', fur: 0x9fb6e0, bel: 0xc9d8f2, tail: 'thin', trunk: true, f: (k, a) => { for (const e of [-1, 1]) { k.add(sph(14, 10), a.fur, { p: [e * .4, .06, -.06], s: [.23, .27, .06], r: [0, e * -.35, 0], rough: .8, fuzz: .3 }); k.add(sph(12, 8), 0xffc3cf, { p: [e * .41, .05, -.02], s: [.16, .2, .04], r: [0, e * -.35, 0] }); } } },
  { id: 'frog', fur: 0x7fce5c, bel: 0xeaf7b8, tail: '', frog: true, f: (k, a) => { for (const e of [-1, 1]) { k.add(sph(14, 10), a.fur, { p: [e * .17, .28, .08], s: .125, fuzz: .2 }); k.add(sph(12, 9), 0xffffff, { p: [e * .17, .3, .145], s: [.088, .088, .07], rough: .25 }); k.add(sph(9, 7), 0x26222a, { p: [e * .165, .3, .2], s: [.05, .056, .03], rough: .1 }); k.add(sph(5, 4), 0xffffff, { p: [e * .165 + .018, .325, .225], s: .016, glow: .8 }); } } },
  { id: 'chick', fur: 0xffdf57, bel: 0xfff0a0, tail: 'dot', beak: 0xff9430, f: (k, a) => { for (const r of [-.5, 0, .5]) k.add(sph(7, 6), 0xffcf3a, { p: [r * .1, .37, 0], s: [.03, .1, .03], r: [0, 0, -r] }); } },
  { id: 'koala', fur: 0xb3bccb, bel: 0xf2f4f8, nose: 0x3d4050, bigNose: true, tail: '', f: (k, a) => { ear.round(k, a.fur, 0xffe3e8, .18, .32, .17); } },
  { id: 'lion', fur: 0xffcb63, bel: 0xffedc4, nose: 0x8a4a34, tail: 'tuft', f: (k, a) => { for (let i = 0; i < 14; i++) { const t = i / 14 * TAU; k.add(sph(10, 8), i % 2 ? 0xe57f2b : 0xf08f38, { p: [cos(t) * .335, sin(t) * .32 + .01, -.07], s: [.13, .13, .11], rough: .9, fuzz: .4 }); } ear.round(k, a.fur, 0xffa27a, .09, .24, .27); } },
  { id: 'penguin', fur: 0x4a5f94, bel: 0xffffff, limb: 0x4a5f94, tail: '', beak: 0xffa62e, facew: true, f: () => { } },
];
const ACC = [0xf0483f, 0x37a6de, 0xffc93d, 0x62c46b, 0xff8fc4, 0x9a7cf0, 0xff914d, 0x2fb7ad];
function animalGeo(a, idx) {
  const B = new Kit(), H = new Kit(), A = new Kit(), o = { rough: .85, fuzz: .5 }, limb = a.limb ?? a.fur, ac = ACC[(idx * 3 + 1) % 8], v = idx >= 12 ? 1 : 0;
  B.add(lathe([[0, 0], [.17, .01], [.245, .1], [.255, .2], [.22, .36], [.165, .5], [.1, .56], [0, .57]], 18), a.fur, { p: [0, .05, 0], s: [1, 1, .92], ...o }); B.add(sph(14, 10), a.bel, { p: [0, .25, .095], s: [.175, .2, .155], ...o });
  for (const e of [-1, 1]) B.add(sph(11, 8), a.beak ? 0xffa030 : limb, { p: [e * .12, .055, .13], s: [.09, .06, .13], ...o });
  const T1 = { puff: () => B.add(sph(10, 8), 0xffffff, { p: [0, .16, -.26], s: .1, ...o }), dot: () => B.add(sph(8, 6), limb, { p: [0, .17, -.25], s: .07, ...o }), long: () => B.add(torus(.17, .042, 7, 14, PI * 1.1), a.fur, { p: [.05, .24, -.32], r: [0, PI / 2, -.4], ...o }), curl: () => B.add(torus(.055, .022, 6, 14, TAU * .85), 0xff9dae, { p: [0, .22, -.26], r: [0, .6, 0] }), fox: () => { B.add(sph(12, 9), a.fur, { p: [.1, .26, -.34], s: [.12, .24, .13], r: [-.5, 0, -.3], ...o }); B.add(sph(10, 8), 0xffffff, { p: [.15, .43, -.44], s: [.085, .12, .09], r: [-.5, 0, -.3], ...o }); }, thin: () => B.add(caps(.022, .2, 3, 6), a.fur, { p: [0, .16, -.27], r: [.5, 0, 0] }), tuft: () => { B.add(caps(.026, .24, 3, 6), a.fur, { p: [.04, .2, -.3], r: [-.7, 0, 0] }); B.add(sph(8, 6), 0xe57f2b, { p: [.04, .32, -.4], s: .075, ...o }); } }[a.tail]; T1 && T1();
  // 持ちもの：えりまき・ちょうネクタイ・かばん
  if (idx % 3 === 0) { B.add(torus(.15, .058, 8, 20), ac, { p: [0, .54, 0], r: [PI / 2, 0, 0], rough: .8, fuzz: .4 }); B.add(rbox(.1, .22, .05, .02, 1), ac, { p: [.1, .42, .19], r: [.12, 0, .12], rough: .8 }); }
  else if (idx % 3 === 1) { for (const e of [-1, 1]) B.add(cone(10), ac, { p: [e * .075, .5, .19], s: [.07, .12, .045], r: [0, 0, e * PI / 2] }); B.add(sph(8, 6), ac, { p: [0, .5, .2], s: .036 }); }
  else { B.add(torus(.25, .018, 6, 26), ac, { p: [0, .32, .01], r: [PI / 2, .85, 0], s: [1, .86, 1.1] }); B.add(rbox(.17, .15, .08, .035), ac, { p: [-.2, .17, .15], r: [0, -.5, 0] }); B.add(sph(6, 5), 0xffffff, { p: [-.215, .18, .195], s: .02 }); }
  // 頭
  H.add(sph(24, 18), a.fur, { s: [.36, .325, .325], ...o }); a.f(H, a);
  if (a.white) for (const e of [-1, 1]) H.add(sph(12, 9), 0xffffff, { p: [e * .16, -.1, .17], s: [.17, .15, .16], ...o }); if (a.facew) { for (const e of [-1, 1]) H.add(sph(14, 10), 0xffffff, { p: [e * .115, -.01, .16], s: [.165, .2, .175], ...o }); H.add(sph(12, 9), 0xffffff, { p: [0, -.12, .16], s: [.2, .14, .16], ...o }); }
  if (a.patch) for (const e of [-1, 1]) H.add(sph(12, 9), a.patch, { p: [e * .145, .03, .25], s: [.088, .108, .06], r: [0, 0, e * .5], rough: .85 });
  if (!a.frog) for (const e of [-1, 1]) { H.add(sph(12, 9), 0x2a2228, { p: [e * .142, .035, .3], s: [.043, .056, .03], r: [0, e * .4, 0], rough: .1 }); H.add(sph(6, 5), 0xffffff, { p: [e * .142 + .014, .058, .328], s: .017, glow: .9 }); }
  for (const e of [-1, 1]) H.add(sph(10, 7), 0xff9aa8, { p: [e * .225, -.068, .24], s: [.058, .038, .03], r: [0, e * .7, 0], glow: .15, rough: .9 });
  if (a.beak) { H.add(sph(12, 8), a.beak, { p: [0, -.045, .34], s: [.082, .036, .085], rough: .4 }); H.add(sph(10, 7), 0xf07a1c, { p: [0, -.078, .325], s: [.06, .024, .06] }); }
  else if (a.trunk) { for (let i = 0; i < 7; i++) { const u = i / 6; H.add(sph(11, 8), a.fur, { p: [0, -.06 - u * .16 + u * u * .05, .33 + sin(u * 2.4) * .12 + u * .05], s: .082 - u * .028, ...o }); } }
  else if (a.frog) H.add(torus(.13, .014, 6, 18, PI * .9), 0x4a7a35, { p: [0, -.03, .3], r: [-.2, 0, PI * 1.05] });
  else if (a.snout) { H.add(sph(14, 10), 0xff97a8, { p: [0, -.055, .33], s: [.1, .075, .055] }); for (const e of [-1, 1]) H.add(sph(6, 5), 0xc95a70, { p: [e * .035, -.05, .382], s: [.016, .026, .01] }); H.add(torus(.05, .011, 5, 10, PI), 0x8a4a55, { p: [0, -.135, .315], r: [0, 0, PI] }); }
  else { H.add(sph(14, 10), a.bel, { p: [0, -.085, .275], s: [.12, .088, .085], ...o }); if (a.bigNose) H.add(sph(12, 9), a.nose, { p: [0, -.015, .345], s: [.062, .086, .042], rough: .3 }); else H.add(sph(10, 8), a.nose, { p: [0, -.04, .352], s: [.036, .026, .022], rough: .25 }); for (const e of [-1, 1]) H.add(torus(.032, .0095, 5, 9, PI), 0x5a3a35, { p: [e * .03, -.09, .352], r: [.2, 0, PI] }); }
  // 帽子など（2人目のしるし）
  if (v) { const w = idx % 4; if (w === 0) { H.add(rcyl(.3, .3, .035, .015, 22), 0xf5d998, { p: [0, .27, -.02], r: [-.12, 0, 0], rough: .8 }); H.add(dome(16, 7), 0xf5d998, { p: [0, .29, -.03], s: [.18, .17, .18], rough: .8 }); H.add(torus(.18, .024, 6, 20), ac, { p: [0, .315, -.03], r: [PI / 2 - .12, 0, 0] }); } else if (w === 1) { for (let i = 0; i < 5; i++) H.add(sph(8, 6), 0xffffff, { p: [.2 + cos(i * 1.256) * .06, .24 + sin(i * 1.256) * .06, .19], s: [.045, .045, .025], glow: .2 }); H.add(sph(7, 5), 0xffc93d, { p: [.2, .24, .205], s: .033, glow: .2 }); } else if (w === 2) { H.add(dome(18, 8), ac, { p: [0, .17, -.03], s: [.33, .26, .32], rough: .9, fuzz: .5 }); H.add(torus(.315, .045, 8, 22), 0xffffff, { p: [0, .17, -.03], r: [PI / 2, 0, 0], rough: .9, fuzz: .5 }); H.add(sph(10, 8), 0xffffff, { p: [0, .46, -.03], s: .075, rough: .9, fuzz: .5 }); } else { for (const e of [-1, 1]) H.add(cone(10), ac, { p: [-.17 + e * .07, .3, .14], s: [.065, .12, .045], r: [0, 0, e * PI / 2 + .3] }); H.add(sph(8, 6), 0xffffff, { p: [-.17, .3, .15], s: .034 }); } }
  A.add(caps(.058, .17, 4, 9), limb, { p: [0, -.11, 0], ...o }); A.add(sph(9, 7), limb, { p: [0, -.22, 0], s: .066, ...o });
  return { body: B.ao(0, .4, .15).geo(), head: H.geo(), arm: A.geo() };
}
class Animal {
  constructor(idx) {
    this.idx = idx; this.sp = SPECIES[idx % 12]; const g3 = animalGeo(this.sp, idx), mk = (g) => { const m = new T.Mesh(g, M.toy); m.castShadow = m.receiveShadow = true; return m; };
    this.g = new T.Group(); this.art = new T.Group(); this.g.add(this.art); this.body = mk(g3.body); this.head = new T.Group(); this.hm = mk(g3.head); this.head.add(this.hm); this.head.position.set(0, .82, .02); this.arms = [-1, 1].map((e) => { const m = mk(g3.arm); m.position.set(e * .19, .46, .02); return m; }); this.art.add(this.body, this.head, ...this.arms);
    this.mode = 'off'; this.g.visible = false; this.t = random() * 9; this.seat = null; this.jump = null; this.excite = 0; this.sq = 0; this.sqV = 0; this.y0 = 0; this.look = 0; this.hop = 0; this.hopV = 0; this.base = V(); this.yaw = 0; this.faceYaw = 0; scene.add(this.g);
  }
  place(p, yaw, mode) { scene.attach(this.g); this.g.position.copy(p); this.g.rotation.set(0, yaw, 0); this.g.scale.setScalar(1); this.base.copy(p); this.yaw = yaw; this.mode = mode; this.g.visible = true; this.jump = null; this.hop = this.hopV = 0; }
  cheer(v = 1) { this.hopV = this.hop <= .001 ? 2.3 + v * .9 : max(this.hopV, 1.5 + v * .5); this.excite = max(this.excite, 1.4); this.sqV += 1.5; }
  leap(getTo, dur, h, done) { this.jump = { a: this.g.getWorldPosition(V()), getTo, t: 0, dur, h, done, y0: this.g.rotation.y }; scene.attach(this.g); this.mode = 'jump'; this.sqV += 3; }
  update(dt, beat) {
    if (this.mode === 'off') return; this.t += dt; const t = this.t; this.excite = max(0, this.excite - dt);
    this.sqV += (-this.sq * 210 - this.sqV * 13) * dt; this.sq += this.sqV * dt; const s = clamp(this.sq, -.3, .3); let y = 0, armL = .22, armR = .22, hr = 0, hy = this.look, hx = 0;
    if (this.jump) { const j = this.jump; j.t += dt / j.dur; const u = clamp(j.t), to = j.getTo(), e = u; this.g.position.lerpVectors(j.a, to, e); this.g.position.y += 4 * j.h * u * (1 - u); this.g.rotation.set(0, j.y0 + (j.spin ?? 0) * u, 0); armL = armR = 2.6; hx = -.15; if (u >= 1) { this.jump = null; this.sqV -= 5; j.done(); } }
    else {
      if (this.hop > 0 || this.hopV > 0) { this.hopV -= 13 * dt; this.hop += this.hopV * dt; if (this.hop <= 0) { this.hop = 0; this.hopV = 0; this.sqV -= 2.4; } } y = this.hop;
      const wv = this.excite > 0 ? 1 : 0;
      if (this.mode === 'wait') { y += abs(sin(t * 3.1)) * .035; hr = sin(t * 1.7) * .09; armR = wv ? 2.55 + sin(t * 13) * .4 : .25 + sin(t * 2) * .06; armL = wv ? .4 : .25; }
      else if (this.mode === 'ride') { hr = sin(t * 2.3) * .07; y += beat * .035; armL = armR = wv ? 2.5 + sin(t * 12) * .35 : .3; hx = -beat * .05; }
      else if (this.mode === 'dance') { const b = sin(U.uTime.value * PI * 1.9 + this.idx * .0); y += abs(b) * .2; hr = b * .16; armL = 1.7 + b * .9; armR = 1.7 - b * .9; this.art.rotation.y = sin(U.uTime.value * .9 + this.idx) * .5; }
    }
    if (this.mode !== 'dance') this.art.rotation.y = damp(this.art.rotation.y, 0, 6, dt);
    this.art.position.y = y; this.art.scale.set(1 - s * .5, 1 + s, 1 - s * .5); this.head.rotation.set(hx, damp(this.head.rotation.y, hy, 6, dt), hr); this.arms[0].rotation.z = damp(this.arms[0].rotation.z, -armL, 16, dt); this.arms[1].rotation.z = damp(this.arms[1].rotation.z, armR, 16, dt);
  }
}
