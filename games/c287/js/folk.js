'use strict';
// Customers and the vendor: welded bodies, a turning head with a face,
// and arms whose ribbed sleeves stretch as far as the reach asks.

const SKINS = [0xf6d3b3, 0xefc09a, 0xe0a77e, 0xc98e62, 0xa86c47, 0x8a5535, 0xf3cdb8, 0xd9a07a];
const HAIRS = [0x2b1d14, 0x4a2f1d, 0x7a4a26, 0xc98f4a, 0xe3c27a, 0x1b1b1f, 0x8c8c8c, 0xd9d4cc, 0xa0392b];
const TOPS = [0xe2574c, 0x3f7fbf, 0xf2b441, 0x5aa469, 0x8e5ea2, 0xf08fb0, 0x2f4858, 0xf4f0e6, 0xe98b3a, 0x4fb3bf, 0xc7d66d, 0x9b3d5a];
const BOTTOMS = [0x3b4a6b, 0x2f2f38, 0x6b4f3a, 0x8a9bb3, 0x4a6b4a, 0xc2b280, 0x5a3d5c];

function folkSpecs(n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const r = rnd();
    const kind = r < 0.3 ? 'kid' : r < 0.82 ? 'adult' : 'elder';
    const hairStyle = kind === 'elder' ? pick(['bald', 'short', 'bun', 'curly']) : pick(['short', 'bob', 'bun', 'pigtails', 'curly', 'ponytail', 'short']);
    out.push({
      kind,
      build: kind === 'kid' ? rr(0.9, 1.05) : rr(0.92, 1.18),
      tall: kind === 'kid' ? rr(0.95, 1.1) : rr(0.94, 1.08),
      skin: pick(SKINS),
      hair: kind === 'elder' ? pick([0x8c8c8c, 0xd9d4cc, 0xbfb8ae]) : pick(HAIRS),
      hairStyle,
      top: pick(TOPS),
      bottom: pick(BOTTOMS),
      skirt: rnd() < 0.3,
      shoe: pick([0x2b2b30, 0x6b3b22, 0xf2f2f2, 0xc7283a, 0x3f7fbf]),
      hat: rnd() < 0.34 ? pick(kind === 'elder' ? ['sunhat', 'beret', 'scarf'] : ['cap', 'beanie', 'sunhat', 'beret', 'scarf']) : null,
      hatCol: pick([0xc7283a, 0x2f4858, 0xf2b441, 0x5aa469, 0xf4f0e6, 0x8e5ea2]),
      glasses: rnd() < (kind === 'elder' ? 0.6 : 0.2),
      whiskers: kind !== 'kid' && rnd() < 0.2,
      balloon: kind === 'kid' && rnd() < 0.55 ? pick([0xff5a6a, 0x5fb8ef, 0xffd24a, 0x8fe08a, 0xc48bff]) : null,
      bag: kind !== 'kid' && rnd() < 0.3 ? pick([0x8a5a3c, 0x2f4858, 0xc7283a]) : null,
      scarf: rnd() < 0.25 ? pick([0xf2b441, 0xc7283a, 0x4fb3bf]) : null,
    });
  }
  return out;
}

function makeHand(s, fist) {
  const b = new Batch();
  const c = s.skin;
  if (!fist) {
    b.add(roundBox(0.068, 0.072, 0.03, 0.013), c, 0, 0.034, 0);
    for (let i = 0; i < 4; i++) {
      const x = -0.025 + i * 0.0167;
      b.add(GEO.capsule(0.0105, 0.03 + (i === 1 || i === 2 ? 0.008 : 0), 6), c, x, 0.088 + (i === 1 || i === 2 ? 0.004 : 0), 0.003, 1, 1, 1, -0.25, 0, -x * 2.2);
    }
    b.add(GEO.capsule(0.012, 0.03, 6), c, 0.04, 0.03, 0.01, 1, 1, 1, -0.2, 0, -0.9);
  } else {
    b.add(roundBox(0.07, 0.064, 0.058, 0.024), c, 0, 0.036, 0.004);
    for (let i = 0; i < 4; i++) b.add(GEO.sphere(8), c, -0.024 + i * 0.016, 0.066, 0.02, 0.011, 0.011, 0.011);
    b.add(GEO.capsule(0.012, 0.026, 6), c, 0.03, 0.04, 0.03, 1, 1, 1, 0, 0, 1.2);
  }
  b.add(GEO.cyl(12), s.top, 0, -0.02, 0, 0.036, 0.024, 0.036);
  return b.mesh(MAT.folk);
}

function makePerson(s, vendor = false) {
  const P = { spec: s, vendor };
  const kid = s.kind === 'kid';
  const legLen = (kid ? 0.43 : s.kind === 'elder' ? 0.68 : 0.74) * s.tall;
  const torsoLen = (kid ? 0.35 : 0.5) * s.tall;
  const R = kid ? 0.142 : 0.15;
  const bw = s.build;
  const torR = (kid ? 0.12 : 0.165) * bw;
  Object.assign(P, { legLen, torsoLen, R, torR });
  const root = new T.Group();
  P.root = root;
  // legs
  P.legs = [];
  for (const side of [-1, 1]) {
    const g = new T.Group();
    g.position.set(side * torR * 0.48, legLen, 0);
    root.add(g);
    const b = new Batch();
    const lr = (kid ? 0.045 : 0.058) * bw;
    const legCol = s.skirt && kid ? s.skin : s.bottom;
    b.add(GEO.cyl(10), legCol, 0, -legLen + 0.05, 0, lr * 0.85, legLen - 0.02, lr);
    if (s.skirt && kid) b.add(GEO.cyl(10), 0xf4f0e6, 0, -legLen + 0.05, 0, lr * 0.9, 0.12, lr * 1.02);
    b.add(roundBox(0.1 * bw, 0.07, 0.19, 0.03), s.shoe, 0, -legLen + 0.035, 0.035);
    b.add(roundBox(0.104 * bw, 0.02, 0.195, 0.008), 0xeeeeee, 0, -legLen + 0.008, 0.035);
    const m = b.mesh(MAT.folk);
    g.add(m);
    P.legs.push(g);
  }
  // torso
  const torso = new T.Group();
  torso.position.y = legLen;
  root.add(torso);
  P.torso = torso;
  {
    const b = new Batch();
    const L = torsoLen;
    const prof = [
      [0, -0.04],
      [torR * 0.9, -0.04],
      [torR, 0.04],
      [torR * 1.06, L * 0.35],
      [torR * 1.02, L * 0.7],
      [torR * 0.9, L * 0.88],
      [torR * 0.55, L * 0.98],
      [torR * 0.22, L * 1.02],
      [0, L * 1.02],
    ];
    const body = lathe(prof, 20);
    const top = vendor ? 0xf6f1e6 : s.top;
    b.add(body, top, 0, 0, 0, 1, 1, 0.8);
    if (s.skirt) b.add(lathe([[torR * 0.95, 0.05], [torR * 1.55, -0.32 * s.tall], [torR * 1.5, -0.34 * s.tall], [0, -0.34 * s.tall]], 20), s.bottom, 0, 0, 0, 1, 1, 0.85);
    else b.add(lathe([[torR * 0.98, 0.06], [torR * 1.02, -0.06], [torR * 0.7, -0.1], [0, -0.1]], 20), s.bottom, 0, 0, 0, 1, 1, 0.82);
    if (vendor) {
      // embroidered waistcoat and apron
      b.add(lathe(prof.slice(1, 6).map(([r, y]) => [r + 0.008, y]), 20), 0xa8232e, 0, 0, 0, 1, 1, 0.82);
      for (let i = 0; i < 4; i++) b.add(GEO.sphere(8), 0xe8b840, 0.012, L * (0.18 + i * 0.15), torR * 0.82 + 0.01, 0.012);
      b.add(roundBox(0.3, 0.5, 0.02, 0.01), 0xffffff, 0, -0.18, torR * 0.86, 1, 1, 1, -0.08);
      b.add(GEO.torus(0.15, 20), 0xe8b840, 0, L * 0.6, 0, torR * 1.06, torR * 1.06, torR * 0.86, PI / 2);
    }
    if (s.scarf) {
      b.add(GEO.torus(0.42, 20), s.scarf, 0, L * 0.98, 0, torR * 0.62, torR * 0.62, torR * 0.56, PI / 2);
      b.add(roundBox(0.06, 0.2, 0.02, 0.01), s.scarf, torR * 0.3, L * 0.8, torR * 0.75, 1, 1, 1, 0.1, 0, 0.1);
    }
    if (s.bag) {
      b.add(roundBox(0.24 * bw, 0.28, 0.1, 0.04), s.bag, 0, L * 0.55, -torR * 0.95);
      for (const x of [-1, 1]) b.add(GEO.torus(0.12, 16, PI), s.bag, x * torR * 0.5, L * 0.72, -torR * 0.1, 0.12, 0.2, 0.2, 0, PI / 2);
    }
    for (let i = 0; i < 3 && !vendor; i++) b.add(GEO.sphere(6), 0xffffff, 0, L * (0.5 + i * 0.13), torR * 0.82 + 0.004, 0.009);
    torso.add(b.mesh(MAT.folk));
  }
  // head
  const head = new T.Group();
  head.position.y = torsoLen * 0.99;
  torso.add(head);
  P.head = head;
  const cy = 0.06 + R * 0.95;
  P.headCenter = cy;
  {
    const b = new Batch();
    b.add(GEO.cyl(12), s.skin, 0, -0.02, 0, 0.045 * bw, 0.1, 0.045 * bw);
    b.add(GEO.sphere(28), s.skin, 0, cy, 0, R, R * 1.04, R * 0.98);
    for (const x of [-1, 1]) {
      b.add(GEO.sphere(12), s.skin, x * R * 0.97, cy - R * 0.05, -R * 0.02, R * 0.16, R * 0.24, R * 0.12);
      b.add(GEO.sphere(12), 0xf59a9a, x * R * 0.55, cy - R * 0.24, R * 0.8, R * 0.19, R * 0.12, R * 0.08);
      b.add(roundBox(R * 0.26, R * 0.055, R * 0.06, R * 0.025), s.hair === 0xd9d4cc ? 0x8c8c8c : s.hair, x * R * 0.36, cy + R * 0.33, R * 0.9, 1, 1, 1, 0, 0, x * -0.12);
    }
    b.add(GEO.sphere(12), s.skin, 0, cy - R * 0.08, R * 0.99, R * 0.13, R * 0.12, R * 0.12);
    const hc = s.hair;
    const cap = (k, tl, rx) => {
      const g = new T.SphereGeometry(1, 28, 14, 0, TAU, 0, tl);
      b.add(g, hc, 0, cy, 0, R * k, R * k * 1.04, R * k, rx);
    };
    switch (s.hairStyle) {
      case 'short':
        cap(1.06, PI * 0.52, -0.38);
        break;
      case 'bob':
        cap(1.07, PI * 0.5, -0.3);
        b.add(new T.SphereGeometry(1, 24, 10, PI / 2 + 0.75, TAU - 1.5, PI * 0.42, PI * 0.36), hc, 0, cy, 0, R * 1.1, R * 1.1, R * 1.08);
        break;
      case 'bun':
        cap(1.06, PI * 0.52, -0.36);
        b.add(GEO.sphere(14), hc, 0, cy + R * 0.85, -R * 0.45, R * 0.42);
        break;
      case 'pigtails':
        cap(1.06, PI * 0.52, -0.35);
        for (const x of [-1, 1]) b.add(GEO.sphere(12), hc, x * R * 1.02, cy - R * 0.15, -R * 0.2, R * 0.3, R * 0.42, R * 0.3);
        break;
      case 'curly':
        cap(1.02, PI * 0.5, -0.3);
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU,
            el = rr(0.15, 0.9);
          b.add(GEO.ico(1), hc, Math.cos(a) * R * 0.78 * Math.cos(el * 0.9), cy + R * (0.35 + el * 0.6), Math.sin(a) * R * 0.74 * Math.cos(el) - R * 0.12, R * 0.3);
        }
        break;
      case 'ponytail':
        cap(1.06, PI * 0.52, -0.36);
        b.add(GEO.sphere(12), hc, 0, cy - R * 0.1, -R * 1.05, R * 0.24, R * 0.55, R * 0.24, 0.3);
        break;
      case 'bald':
        b.add(new T.SphereGeometry(1, 24, 10, PI / 2 + 0.9, TAU - 1.8, PI * 0.42, PI * 0.2), hc, 0, cy, 0, R * 1.03, R * 1.03, R * 1.02);
        break;
    }
    if (s.hairStyle !== 'bald' && s.hairStyle !== 'curly' && !['beanie', 'scarf', 'cap'].includes(s.hat)) b.add(GEO.sphere(14), hc, R * 0.15, cy + R * 0.62, R * 0.58, R * 0.5, R * 0.2, R * 0.32, 0.3, 0, 0.35);
    if (vendor) {
      b.add(lathe([[0, 0], [R * 0.86, 0], [R * 0.78, R * 0.9], [0, R * 0.9]], 24), 0xb4222d, 0, cy + R * 0.62, -R * 0.05, 1, 1, 1, -0.12);
      b.add(GEO.cyl(8), 0x141414, R * 0.05, cy + R * 1.4, -R * 0.2, 0.006, R * 0.5, 0.006, 0, 0, 2.5);
      b.add(GEO.sphere(8), 0x141414, R * 0.55, cy + R * 1.2, -R * 0.2, 0.025, 0.06, 0.025);
      for (const x of [-1, 1]) b.add(GEO.capsule(R * 0.1, R * 0.32, 6), 0x2b1d14, x * R * 0.26, cy - R * 0.25, R * 0.95, 1, 1, 1, 0, 0, x * 1.25);
    }
    if (s.whiskers) for (const x of [-1, 1]) b.add(GEO.capsule(R * 0.08, R * 0.26, 6), s.hair, x * R * 0.22, cy - R * 0.24, R * 0.95, 1, 1, 1, 0, 0, x * 1.3);
    switch (s.hat) {
      case 'cap':
        b.add(new T.SphereGeometry(1, 24, 12, 0, TAU, 0, PI * 0.48), s.hatCol, 0, cy + R * 0.05, 0, R * 1.1, R * 1.05, R * 1.1, -0.15);
        b.add(GEO.cyl(20), s.hatCol, 0, cy + R * 0.32, R * 0.85, R * 0.62, R * 0.06, R * 0.5, 0.2);
        b.add(GEO.sphere(8), 0xffffff, 0, cy + R * 1.12, -R * 0.15, R * 0.1);
        break;
      case 'beanie':
        b.add(new T.SphereGeometry(1, 24, 12, 0, TAU, 0, PI * 0.56), s.hatCol, 0, cy + R * 0.06, 0, R * 1.12, R * 1.2, R * 1.12, -0.2);
        b.add(GEO.torus(0.18, 24), s.hatCol, 0, cy + R * 0.2, -R * 0.03, R * 1.08, R * 1.08, R * 1.08, PI / 2 - 0.2);
        b.add(GEO.ico(1), 0xf4f0e6, 0, cy + R * 1.28, -R * 0.22, R * 0.28);
        break;
      case 'sunhat':
        b.add(GEO.cyl(24), s.hatCol, 0, cy + R * 0.55, 0, R * 0.92, R * 0.55, R * 0.92, -0.08);
        b.add(GEO.cyl(32), s.hatCol, 0, cy + R * 0.52, 0, R * 1.9, R * 0.04, R * 1.9, -0.08);
        b.add(GEO.cyl(24), 0xc7283a, 0, cy + R * 0.6, 0, R * 0.94, R * 0.14, R * 0.94, -0.08);
        break;
      case 'beret':
        b.add(GEO.sphere(20), s.hatCol, R * 0.15, cy + R * 0.78, -R * 0.05, R * 1.05, R * 0.32, R * 1.0, 0, 0, -0.25);
        b.add(GEO.cyl(8), s.hatCol, R * 0.2, cy + R * 1.05, 0, 0.008, 0.03, 0.008);
        break;
      case 'scarf':
        b.add(new T.SphereGeometry(1, 24, 14, 0, TAU, 0, PI * 0.62), s.hatCol, 0, cy + R * 0.02, -R * 0.04, R * 1.14, R * 1.14, R * 1.12, -0.45);
        b.add(GEO.sphere(10), s.hatCol, 0, cy - R * 1.02, R * 0.3, R * 0.2);
        break;
    }
    if (s.glasses)
      for (const x of [-1, 1]) {
        b.add(GEO.torus(0.14, 20), 0x2a2220, x * R * 0.36, cy + R * 0.06, R * 0.98, R * 0.24, R * 0.24, R * 0.24);
        b.add(GEO.cyl(6), 0x2a2220, 0, cy + R * 0.1, R * 1.0, 0.005, R * 0.28, 0.005, 0, 0, PI / 2);
      }
    head.add(b.mesh(MAT.folk));
    // eyes (blink by scaling) and mouths (swapped for the mood)
    const eb = new Batch();
    for (const x of [-1, 1]) {
      eb.add(GEO.sphere(14), 0x1c1614, x * R * 0.36, 0, 0, R * 0.11, R * 0.15, R * 0.07);
      eb.add(GEO.sphere(8), 0xffffff, x * R * 0.36 + R * 0.04, R * 0.05, R * 0.05, R * 0.035);
    }
    const eyes = eb.mesh(MAT.eye, false);
    eyes.position.set(0, cy + R * 0.06, R * 0.9);
    head.add(eyes);
    P.eyes = eyes;
    const mouths = {};
    const mb = (geo, c, sx, sy, sz, rx = 0, rz = 0) => {
      const b2 = new Batch();
      b2.add(geo, c, 0, 0, 0, sx, sy, sz, rx, 0, rz);
      const m = b2.mesh(MAT.folk, false);
      m.position.set(0, cy - R * 0.38, R * 0.93);
      m.visible = false;
      head.add(m);
      return m;
    };
    mouths.smile = mb(GEO.torus(0.22, 16, PI), 0x7a2a2a, R * 0.22, R * 0.2, R * 0.2, 0, PI);
    mouths.grin = (() => {
      const b2 = new Batch();
      b2.add(new T.SphereGeometry(1, 16, 8, 0, TAU, PI / 2, PI / 2), 0x6b1f24, 0, 0, 0, R * 0.26, R * 0.22, R * 0.1);
      b2.add(new T.CircleGeometry(1, 16, 0, PI), 0xffffff, 0, -R * 0.005, R * 0.01, R * 0.24, R * 0.06, 1, 0, 0, PI);
      const m = b2.mesh(MAT.folk, false);
      m.position.set(0, cy - R * 0.34, R * 0.92);
      m.visible = false;
      head.add(m);
      return m;
    })();
    mouths.open = mb(GEO.sphere(14), 0x6b1f24, R * 0.15, R * 0.19, R * 0.08);
    mouths.o = mb(GEO.torus(0.35, 16), 0x7a2a2a, R * 0.09, R * 0.11, R * 0.1);
    mouths.frown = mb(GEO.torus(0.22, 16, PI), 0x7a2a2a, R * 0.2, R * 0.14, R * 0.2);
    mouths.frown.position.y -= R * 0.08;
    mouths.smile.visible = true;
    P.mouths = mouths;
    P.mood = 'smile';
  }
  // arms: shoulder pivots in torso space
  P.arms = [];
  const Lu = torsoLen * 0.52,
    Lf = torsoLen * 0.5;
  for (const side of [-1, 1]) {
    const sleeve = vendor ? 0xf6f1e6 : s.top;
    const shoulder = V(side * torR * 0.96, torsoLen * 0.86, 0);
    const ub = new Batch();
    ub.add(GEO.cyl(12), sleeve, 0, 0, 0, 0.05 * bw * (kid ? 0.8 : 1), 1, 0.05 * bw * (kid ? 0.8 : 1));
    ub.add(GEO.sphere(12), sleeve, 0, 0, 0, 0.055 * bw * (kid ? 0.8 : 1));
    const upper = ub.mesh(MAT.folk);
    torso.add(upper);
    const rib = MAT.ribTex.clone();
    rib.needsUpdate = true;
    const foreMat = softRim(new T.MeshStandardMaterial({ color: sleeve, map: rib, roughness: 0.85 }), 0.18, 'sleeve');
    const fore = new T.Mesh(GEO.cyl(12, true), foreMat);
    fore.castShadow = true;
    torso.add(fore);
    const elbow = new T.Mesh(GEO.sphere(10), foreMat);
    torso.add(elbow);
    const hs = kid ? 0.82 : 1;
    const open = makeHand(s, false),
      fist = makeHand(s, true);
    const hand = new T.Group();
    hand.add(open, fist);
    open.scale.setScalar(hs);
    fist.scale.setScalar(hs);
    fist.visible = false;
    torso.add(hand);
    P.arms.push({
      side,
      shoulder,
      Lu,
      Lf,
      upper,
      fore,
      elbow,
      rib,
      hand,
      open,
      fist,
      rf: 0.042 * bw * (kid ? 0.78 : 1),
      hs,
      // world-space reach state
      state: 'REST',
      t: 0,
      pos: V(),
      dir: V(0, 0, 1),
      travel: 0,
      maxTravel: 0,
      speed: 0,
      cool: 0,
      grip: false,
      targetW: V(),
    });
  }
  if (s.balloon) {
    const b = new Batch();
    b.add(GEO.cyl(4), 0xdddddd, 0, 0, 0, 0.003, 0.75, 0.003);
    const m = b.mesh(MAT.folk, false);
    m.position.set(-torR * 0.9, torsoLen * 0.6, -0.05);
    torso.add(m);
    const bal = new T.Mesh(GEO.sphere(18), new T.MeshStandardMaterial({ color: s.balloon, roughness: 0.25 }));
    bal.scale.set(0.13, 0.16, 0.13);
    bal.castShadow = true;
    bal.position.set(-torR * 0.9, torsoLen * 0.6 + 0.88, -0.05);
    torso.add(bal);
    P.balloon = { string: m, ball: bal };
  }
  // all meshes of a person share shadows
  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = o !== P.eyes;
      o.receiveShadow = true;
    }
  });
  P.blinkT = rr(1, 4);
  return P;
}

const _a = V(),
  _b = V(),
  _c = V(),
  _d = V(),
  _m3 = new T.Matrix4(),
  _qq = new T.Quaternion();
// Shoulder position in world space.
function shoulderWorld(P, arm, out = V()) {
  return P.torso.localToWorld(out.copy(arm.shoulder));
}
// Pose an arm so the hand sits at world point hw, fingers along dirW.
function poseArm(P, arm, hw, dirW, gripping) {
  const S = arm.shoulder;
  const H = P.torso.worldToLocal(_a.copy(hw));
  const toH = _b.subVectors(H, S);
  const dist = toH.length();
  const reach = arm.Lu + arm.Lf;
  let E;
  if (dist < reach * 0.98) {
    // two-bone solve, elbow bending down and out
    const a = arm.Lu,
      c = arm.Lf;
    const cosA = clamp((a * a + dist * dist - c * c) / (2 * a * dist), -1, 1);
    const sinA = Math.sqrt(1 - cosA * cosA);
    const axis = _c.copy(toH).normalize();
    const hint = _d.set(arm.side * 0.6, -1, -0.5).normalize();
    hint.addScaledVector(axis, -hint.dot(axis)).normalize();
    E = V().copy(S).addScaledVector(axis, a * cosA).addScaledVector(hint, a * sinA);
  } else {
    E = V().copy(S).addScaledVector(toH, arm.Lu / Math.max(dist, 1e-4));
  }
  segment(arm.upper, S, E, 1);
  arm.upper.scale.x = arm.upper.scale.z = 1;
  const lf = segment(arm.fore, E, H, arm.rf);
  arm.rib.repeat.set(1, lf / 0.028);
  arm.elbow.position.copy(E);
  arm.elbow.scale.setScalar(arm.rf * 1.02);
  // hand orientation from the world direction
  const dL = _c.copy(dirW).transformDirection(_m3.copy(P.torso.matrixWorld).invert());
  if (dL.lengthSq() < 1e-6) dL.subVectors(H, E);
  dL.normalize();
  const x = _d.crossVectors(dL, UP);
  if (x.lengthSq() < 1e-4) x.set(1, 0, 0);
  x.normalize().multiplyScalar(-1);
  const z = V().crossVectors(x, dL).normalize();
  _m3.makeBasis(x, dL, z);
  arm.hand.quaternion.setFromRotationMatrix(_m3);
  arm.hand.position.copy(H).addScaledVector(dL, -0.012);
  arm.open.visible = !gripping;
  arm.fist.visible = !!gripping;
  return lf;
}

function setMood(P, m) {
  if (P.mood === m) return;
  P.mouths[P.mood].visible = false;
  P.mouths[m].visible = true;
  P.mood = m;
}
