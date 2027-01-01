'use strict';
// The evening square, the dondurma stall and everything that gathers on it.

function makeSky() {
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { sun: { value: V(-0.45, 0.22, 0.86).normalize() } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying vec3 vD; uniform vec3 sun;
      void main(){
        float h = vD.y;
        vec3 zen = vec3(0.36,0.55,0.80), mid = vec3(0.98,0.80,0.62), hor = vec3(1.0,0.70,0.50), gnd = vec3(0.42,0.33,0.28);
        vec3 c = h > 0.0 ? mix(mix(hor, mid, smoothstep(0.0,0.12,h)), zen, smoothstep(0.1,0.7,h)) : mix(hor, gnd, smoothstep(0.0,-0.25,h));
        float s = max(dot(vD, sun), 0.0);
        c += vec3(1.0,0.75,0.45) * (pow(s, 24.0) * 0.6 + pow(s, 400.0) * 2.0);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new T.Mesh(new T.SphereGeometry(90, 32, 16), mat);
  m.renderOrder = -1;
  return m;
}

function makeEnvironment(renderer) {
  const s = new T.Scene();
  s.add(makeSky());
  const panel = (c, i, x, y, z, w, h) => {
    const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }));
    p.material.color.multiplyScalar(i);
    p.position.set(x, y, z);
    p.lookAt(0, 0, 0);
    s.add(p);
  };
  panel(0xffd9a8, 6, -20, 14, 30, 18, 10);
  panel(0xfff1dc, 2.2, 25, 18, 10, 14, 14);
  panel(0xffb070, 1.5, 0, 3, -30, 40, 6);
  const pm = new T.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.02);
  pm.dispose();
  return rt.texture;
}

function makeGround(scene) {
  const g = new T.Mesh(new T.PlaneGeometry(90, 90), MAT.cobble);
  g.rotation.x = -PI / 2;
  g.receiveShadow = true;
  scene.add(g);
  // a worn ring of paler stone around the stall and kerbs along the street
  const b = new Batch();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU;
    b.add(roundBox(0.5, 0.03, 0.22, 0.01), 0xb9ab97, Math.cos(a) * 3.1, 0.008, Math.sin(a) * 3.1 - 0.2, 1, 1, 1, 0, -a + PI / 2, 0, 0.12);
  }
  for (const s of [-1, 1])
    for (let z = -13; z < 8; z += 1.2) b.add(roundBox(0.3, 0.14, 1.16, 0.03), 0x9e9384, s * 8.2, 0.07, z, 1, 1, 1, 0, 0, 0, 0.1);
  const m = b.mesh(MAT.town, false);
  scene.add(m);
}

function facade(b, glow, m, w, h, opt) {
  const M = (x, y, z, sx, sy, sz, ry = 0) => {
    const k = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), V(sx, sy, sz));
    return m.clone().multiply(k);
  };
  const box = GEO.box();
  const d = 3;
  b.addM(box, opt.wall, M(0, h / 2, -d / 2, w, h, d), 0.06);
  b.addM(box, opt.base, M(0, 0.35, 0.03, w + 0.04, 0.7, 0.1), 0.08);
  b.addM(box, opt.trim, M(0, h - 0.2, 0.08, w + 0.2, 0.32, 0.25));
  b.addM(box, opt.trim, M(0, 3.15, 0.05, w + 0.02, 0.12, 0.14));
  if (opt.roof) {
    const r = new T.Matrix4().compose(V(0, h + 0.2, -d / 2), new T.Quaternion().setFromEuler(new T.Euler(PI / 4, 0, 0)), V(w + 0.3, 1.5, 1.5));
    b.addM(box, 0xb5553a, m.clone().multiply(r), 0.1);
  }
  // ground floor shop
  const sw = Math.min(w - 0.8, 2.6);
  b.addM(box, opt.frame, M(0, 1.6, 0.03, sw + 0.2, 2.0, 0.08));
  glow.addM(box, opt.shopLit ? 0xffc27a : 0x6a5a52, M(0, 1.6, 0.08, sw, 1.8, 0.02));
  for (let k = -1; k <= 1; k += 2) b.addM(box, opt.frame, M((k * sw) / 4, 1.6, 0.1, 0.05, 1.8, 0.04));
  const aw = new T.Matrix4().compose(V(0, 2.75, 0.45), new T.Quaternion().setFromEuler(new T.Euler(0.42, 0, 0)), V(sw + 0.5, 0.05, 1.0));
  b.addM(box, opt.awning, m.clone().multiply(aw));
  b.addM(box, opt.awning, M(0, 2.5, 0.9, sw + 0.5, 0.18, 0.03));
  // upper floors
  const floors = Math.floor((h - 3.6) / 2.5);
  const nw = Math.max(1, Math.floor(w / 1.45));
  for (let f = 0; f < floors; f++) {
    const y = 4.4 + f * 2.5;
    const balcony = opt.balcony && f === 0;
    for (let i = 0; i < nw; i++) {
      const x = (i - (nw - 1) / 2) * (w / nw);
      b.addM(box, opt.frame, M(x, y, 0.04, 0.86, 1.36, 0.08));
      const lit = rnd() < 0.35;
      glow.addM(box, lit ? 0xffcf8e : 0x3d4a57, M(x, y, 0.085, 0.7, 1.2, 0.02));
      b.addM(box, opt.frame, M(x, y, 0.1, 0.04, 1.2, 0.03));
      b.addM(box, opt.trim, M(x, y - 0.74, 0.1, 1.0, 0.08, 0.22));
      for (const s of [-1, 1]) b.addM(box, opt.shutter, M(x + s * 0.62, y, 0.1, 0.34, 1.3, 0.04), 0.08);
      if (rnd() < 0.5) {
        // a window box of geraniums
        b.addM(box, 0x7a4a30, M(x, y - 0.6, 0.22, 0.7, 0.16, 0.18));
        for (let k = 0; k < 5; k++) b.addM(GEO.ico(1), k % 2 ? 0xd43c3c : 0x4d8a3c, M(x - 0.28 + k * 0.14, y - 0.47, 0.24, 0.09, 0.08, 0.09));
      }
    }
    if (balcony) {
      b.addM(box, opt.trim, M(0, y - 0.8, 0.45, w * 0.7, 0.1, 0.9));
      for (let x = -w * 0.34; x <= w * 0.34; x += 0.16) b.addM(box, 0x2e2a28, M(x, y - 0.45, 0.88, 0.025, 0.6, 0.025));
      b.addM(box, 0x2e2a28, M(0, y - 0.15, 0.88, w * 0.7, 0.04, 0.05));
    }
  }
}

function makeTown(scene) {
  const b = new Batch(),
    glow = new Batch();
  const walls = [0xe6b77f, 0xd98b62, 0xf0dcb8, 0xe9a9a0, 0xb9c49a, 0xf2c98a, 0xd7c2a8, 0xc9866a];
  const shutters = [0x2f7a7a, 0x3e6b4a, 0x2b5d8a, 0x8a3b2e, 0x4a7a5e];
  const awnings = [0x2f6f5e, 0xb8322f, 0x2b4f86, 0xd9902f, 0x6a3b6e];
  const row = (x0, x1, z, ry, side) => {
    let x = x0;
    while (x < x1) {
      const w = rr(3.8, 5.6),
        h = rr(7, 11.5);
      const opt = {
        wall: pick(walls),
        base: 0x8d7f70,
        trim: 0xf3e9d6,
        frame: 0xf6efe2,
        shutter: pick(shutters),
        awning: pick(awnings),
        roof: rnd() < 0.6,
        balcony: rnd() < 0.55,
        shopLit: rnd() < 0.8,
      };
      const cx = x + w / 2;
      const m = new T.Matrix4().compose(side ? V(side, 0, cx) : V(cx, 0, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), V(1, 1, 1));
      facade(b, glow, m, w - 0.06, h, opt);
      x += w;
    }
  };
  row(-24, 24, -15, 0, 0);
  row(-14, 9, 0, PI / 2, -10.5);
  row(-14, 9, 0, -PI / 2, 10.5);
  const town = b.mesh(MAT.town, true);
  town.castShadow = false;
  scene.add(town);
  scene.add(glow.mesh(MAT.glow, false));
  // plane trees in stone planters, lamp posts and a bench
  const t = new Batch(),
    lamps = new Batch();
  const tree = (x, z, s) => {
    t.add(roundBox(1.1, 0.55, 1.1, 0.08), 0xc9bba4, x, 0.275, z, s, 1, s, 0, 0, 0, 0.06);
    t.add(GEO.cyl(10), 0x6b5140, x, 0.5, z, 0.11 * s, 2.3 * s, 0.11 * s, 0, 0, 0, 0.1);
    for (let i = 0; i < 9; i++) {
      const a = rnd() * TAU,
        r = rr(0.2, 0.9) * s;
      t.add(GEO.ico(1), pick([0x4f7f3a, 0x5f9444, 0x3e6b30, 0x74a152]), x + Math.cos(a) * r, (2.7 + rr(0, 1.1)) * s, z + Math.sin(a) * r, rr(0.55, 0.9) * s, rr(0.5, 0.8) * s, rr(0.55, 0.9) * s, rnd(), rnd(), 0, 0.18);
    }
  };
  tree(-5.4, -4.2, 1);
  tree(6.6, -9.5, 1.1);
  tree(-7.2, -10.8, 1.05);
  tree(-6.8, 3.2, 0.95);
  const lamp = (x, z) => {
    t.add(GEO.cyl(10), 0x2b2b30, x, 0, z, 0.07, 3.4, 0.07);
    t.add(GEO.cyl(12), 0x2b2b30, x, 0, z, 0.16, 0.35, 0.16);
    t.add(GEO.cone(8), 0x2b2b30, x, 3.75, z, 0.2, 0.22, 0.2);
    lamps.add(GEO.cyl(8), 0xffd9a0, x, 3.4, z, 0.13, 0.35, 0.13);
  };
  lamp(-2.6, -3.6);
  lamp(3.4, -2.2);
  lamp(-3.2, 2.6);
  lamp(7.6, -5.4);
  for (const [x, z, r] of [
    [-4.2, -1.2, 0.9],
    [4.6, 1.2, -0.5],
  ]) {
    const m = new T.Matrix4().compose(V(x, 0, z), new T.Quaternion().setFromEuler(new T.Euler(0, r, 0)), V(1, 1, 1));
    const add = (g, c, px, py, pz, sx, sy, sz) => t.addM(g, c, m.clone().multiply(new T.Matrix4().compose(V(px, py, pz), new T.Quaternion(), V(sx, sy, sz))), 0.06);
    for (let k = 0; k < 4; k++) add(roundBox(1.6, 0.05, 0.1, 0.02), 0x9a6a42, 0, 0.45, -0.18 + k * 0.12, 1, 1, 1);
    for (let k = 0; k < 3; k++) add(roundBox(1.6, 0.1, 0.04, 0.015), 0x9a6a42, 0, 0.62 + k * 0.13, 0.27, 1, 1, 1);
    for (const s of [-1, 1]) add(GEO.box(), 0x2b2b30, s * 0.7, 0.42, 0.05, 0.06, 0.84, 0.5);
  }
  const tm = t.mesh(MAT.town, true);
  scene.add(tm);
  scene.add(lamps.mesh(MAT.glow, false));
}

// Catenary between two points.
function sag(a, b, n, drop) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    out.push(V().lerpVectors(a, b, u).add(V(0, -drop * 4 * u * (1 - u), 0)));
  }
  return out;
}
function makeFestoons(scene) {
  const lines = [
    [V(-1.1, 2.66, -0.32), V(-5.2, 4.6, -6.5), 18, 0.7],
    [V(1.1, 2.66, -0.32), V(6.2, 4.4, -6.2), 18, 0.7],
    [V(-5.2, 4.6, -6.5), V(6.2, 4.4, -6.2), 24, 0.9],
    [V(-5.2, 4.6, -6.5), V(-9.5, 5.2, -12), 14, 0.5],
    [V(6.2, 4.4, -6.2), V(9.5, 5.4, -12.5), 14, 0.5],
  ];
  const wires = new Batch(),
    bulbs = [];
  for (const [a, b, n, d] of lines) {
    const pts = sag(a, b, n * 3, d);
    for (let i = 0; i < pts.length - 1; i++) {
      const o = new T.Object3D();
      segment(o, pts[i], pts[i + 1], 0.008);
      o.updateMatrix();
      wires.addM(GEO.cyl(4, true), 0x2a2420, o.matrix);
    }
    for (let i = 1; i < pts.length - 1; i += 3) bulbs.push(pts[i]);
  }
  scene.add(wires.mesh(MAT.string, false));
  const bg = new Batch();
  bg.add(GEO.sphere(8), 0xffffff, 0, -0.05, 0, 0.045, 0.06, 0.045);
  const im = new T.InstancedMesh(bg.geometry(), MAT.glow, bulbs.length);
  const cols = [0xffd27a, 0xffb36b, 0xfff0c4, 0xff8f6b, 0xbfe3ff];
  bulbs.forEach((p, i) => {
    im.setMatrixAt(i, new T.Matrix4().makeTranslation(p.x, p.y, p.z));
    im.setColorAt(i, new T.Color(cols[i % cols.length]).multiplyScalar(1.15));
  });
  scene.add(im);
}

// ---------- the stall ----------
const STALL_RAISE = 0.36;
function makeStall(scene) {
  const CH = STALL_RAISE;
  const S = { group: new T.Group(), tubs: [] };
  scene.add(S.group);
  const wood = new Batch(),
    metal = new Batch(),
    copper = new Batch(),
    soft = new Batch();
  const W = 0xffffff,
    dark = 0x8a6a55,
    paint = 0xd8c39a;
  // plinth and body
  wood.add(roundBox(2.18, 0.1, 0.64, 0.02), dark, 0, 0.05, 0);
  wood.add(roundBox(2.2, 0.82, 0.68, 0.02), W, 0, 0.51, 0);
  for (const x of [-1.08, -0.36, 0.36, 1.08]) wood.add(roundBox(0.08, 0.84, 0.08, 0.015), 0xc99a70, x, 0.5, -0.345);
  wood.add(roundBox(2.24, 0.07, 0.08, 0.02), 0xc99a70, 0, 0.13, -0.35);
  // tiled panels facing the customers
  for (const x of [-0.72, 0, 0.72]) {
    const p = new T.Mesh(new T.PlaneGeometry(0.62, 0.62), MAT.tiles);
    p.material.map.repeat.set(1, 1);
    p.position.set(x, 0.52, -0.352);
    p.rotation.y = PI;
    p.receiveShadow = true;
    S.group.add(p);
  }
  for (const s of [-1, 1]) {
    const p = new T.Mesh(new T.PlaneGeometry(0.56, 0.62), MAT.tiles);
    p.position.set(s * 1.102, 0.52, 0);
    p.rotation.y = s * PI * 0.5;
    S.group.add(p);
  }
  metal.add(roundBox(2.26, 0.03, 0.06, 0.012), W, 0, 0.87, -0.36);
  metal.add(roundBox(2.26, 0.025, 0.05, 0.01), W, 0, 0.18, -0.36);
  // the copper counter
  copper.add(roundBox(2.36, 0.05, 0.82, 0.02), W, 0, 0.945, 0);
  copper.add(roundBox(2.4, 0.03, 0.04, 0.014), W, 0, 0.93, -0.42);
  // vendor side: open shelves with stock
  wood.add(roundBox(2.1, 0.03, 0.3, 0.01), 0xb08866, 0, 0.42, 0.2);
  wood.add(roundBox(2.1, 0.03, 0.3, 0.01), 0xb08866, 0, 0.7, 0.2);
  soft.add(GEO.box(), 0x3a2618, 0, 0.5, 0.33, 2.02, 0.7, 0.01);
  const jar = (x, y, c) => {
    soft.add(GEO.cyl(14), 0xcfe3e6, x, y, 0.22, 0.055, 0.15, 0.055);
    soft.add(GEO.cyl(14), c, x, y + 0.01, 0.22, 0.05, 0.1, 0.05);
    metal.add(GEO.cyl(14), W, x, y + 0.15, 0.22, 0.058, 0.025, 0.058);
  };
  jar(-0.85, 0.72, 0x8fbf5a);
  jar(-0.7, 0.72, 0x6b3b22);
  jar(-0.55, 0.72, 0xe0465e);
  jar(0.45, 0.72, 0xf0c24a);
  // cones lying on the shelf
  for (let k = 0; k < 6; k++) {
    const m = new T.Mesh(coneGeometry(), MAT.waffle);
    m.position.set(-0.2 + k * 0.1, 0.5, 0.2);
    m.rotation.set(0, 0, PI / 2 + rr(-0.1, 0.1));
    m.castShadow = true;
    S.group.add(m);
  }
  soft.add(roundBox(0.3, 0.06, 0.2, 0.03), 0xf2efe6, 0.78, 0.47, 0.2);
  soft.add(roundBox(0.3, 0.05, 0.2, 0.025), 0xc43a3a, 0.78, 0.52, 0.2);
  copper.add(GEO.cyl(16), W, 0.95, 0.44, 0.2, 0.07, 0.16, 0.07);
  // tubs with chrome lids
  for (const [x, c] of [
    [-0.78, FLAVOURS[0].ice],
    [-0.44, FLAVOURS[2].ice],
  ]) {
    const tub = { pos: V(x, 0.97, 0.1), open: 0 };
    metal.add(GEO.torus(0.16, 28), W, x, 0.975, 0.1, 0.14, 0.14, 0.14, PI / 2);
    soft.add(GEO.cyl(20), c, x, 0.93, 0.1, 0.13, 0.05, 0.13);
    for (let i = 0; i < 6; i++) soft.add(GEO.sphere(10), c, x + rr(-0.07, 0.07), 0.975, 0.1 + rr(-0.07, 0.07), rr(0.03, 0.05), 0.018, rr(0.03, 0.05));
    const lidPivot = new T.Group();
    lidPivot.position.set(x, 0.98, 0.1 + 0.14);
    S.group.add(lidPivot);
    const lid = new T.Mesh(
      lathe(
        [
          [0.145, 0],
          [0.146, 0.018],
          [0.13, 0.045],
          [0.1, 0.11],
          [0.06, 0.18],
          [0.03, 0.24],
          [0.022, 0.27],
          [0.034, 0.29],
          [0.022, 0.31],
          [0, 0.315],
        ],
        32,
        'lid'
      ),
      MAT.chrome
    );
    lid.position.z = -0.14;
    lid.castShadow = true;
    lidPivot.add(lid);
    const knob = new T.Mesh(GEO.sphere(12), MAT.brass);
    knob.scale.setScalar(0.03);
    knob.position.set(0, 0.33, -0.14);
    lidPivot.add(knob);
    tub.lid = lidPivot;
    S.tubs.push(tub);
  }
  // cone dispenser
  metal.add(GEO.cyl(18, true), W, 0.8, 0.97, 0.08, 0.05, 0.14, 0.05);
  metal.add(GEO.torus(0.18, 18), W, 0.8, 1.11, 0.08, 0.05, 0.05, 0.05, PI / 2);
  for (let k = 0; k < 4; k++) {
    const m = new T.Mesh(coneGeometry(), MAT.waffle);
    m.position.set(0.8, 1.02 + k * 0.035, 0.08);
    S.group.add(m);
  }
  // turned posts, beams and ribs
  const post = lathe(
    [
      [0.06, 0],
      [0.065, 0.06],
      [0.045, 0.12],
      [0.04, 0.9],
      [0.058, 0.96],
      [0.04, 1.02],
      [0.036, 1.9 + CH],
      [0.055, 1.98 + CH],
      [0.04, 2.06 + CH],
      [0.04, 2.3 + CH],
      [0, 2.3 + CH],
    ],
    14,
    'post'
  );
  for (const [x, z] of [
    [-1.14, -0.3],
    [1.14, -0.3],
  ])
    wood.add(post, 0xd6a97c, x, 0, z);
  // cantilevered canopy: curved struts carry the back edge over the vendor
  for (const x of [-1.14, 1.14]) {
    wood.add(roundBox(0.05, 0.05, 0.95, 0.018), 0xc08a5e, x, 2.2 + CH, 0.1, 1, 1, 1, -0.62);
    metal.add(GEO.sphere(10), 0xffffff, x, 1.93 + CH, -0.28, 0.03);
  }
  wood.add(roundBox(2.36, 0.09, 0.08, 0.02), 0xc08a5e, 0, 2.08 + CH, -0.3);
  wood.add(roundBox(2.36, 0.09, 0.08, 0.02), 0xc08a5e, 0, 2.38 + CH, 1.12);
  for (const x of [-1.14, 1.14]) wood.add(roundBox(0.06, 0.07, 1.5, 0.02), 0xc08a5e, x, 2.24 + CH, 0.41, 1, 1, 1, -0.2);
  // striped awning, gently sagging between the ribs
  const ag = new T.PlaneGeometry(2.7, 2.2, 12, 10);
  const ap = ag.attributes.position;
  for (let i = 0; i < ap.count; i++) {
    const x = ap.getX(i),
      y = ap.getY(i);
    const u = (x + 1.35) / 2.7;
    ap.setZ(i, -0.035 * Math.abs(Math.sin(u * PI * 4)) - 0.02 * Math.sin(((y + 1.1) / 2.2) * PI));
  }
  ag.computeVertexNormals();
  const awn = new T.Mesh(ag, MAT.awning);
  awn.position.set(0, 2.33 + CH, 0.26);
  awn.rotation.set(-PI / 2 - 0.19, 0, 0);
  awn.castShadow = awn.receiveShadow = true;
  S.group.add(awn);
  // scalloped valances
  const scallop = (len, n) => {
    const sh = new T.Shape();
    sh.moveTo(0, 0);
    sh.lineTo(len, 0);
    sh.lineTo(len, -0.08);
    const w = len / n;
    for (let i = n - 1; i >= 0; i--) sh.absarc(i * w + w / 2, -0.08, w / 2, 0, -PI, true);
    sh.lineTo(0, 0);
    const g = new T.ShapeGeometry(sh, 6);
    g.translate(-len / 2, 0, 0);
    return g;
  };
  const vf = new T.Mesh(scallop(2.72, 17), MAT.valance);
  vf.position.set(0, 2.14 + CH, -0.79);
  vf.castShadow = true;
  S.group.add(vf);
  for (const s of [-1, 1]) {
    const vs = new T.Mesh(scallop(2.2, 13), MAT.valance);
    vs.position.set(s * 1.352, 2.34 + CH, 0.26);
    vs.rotation.set(0.19 * s * 0, (s * PI) / 2, 0);
    vs.rotation.order = 'YXZ';
    vs.rotation.x = -0.19 * -1;
    vs.castShadow = true;
    S.group.add(vs);
  }
  metal.add(GEO.sphere(12), W, -1.14, 2.36 + CH, -0.3, 0.05, 0.07, 0.05);
  metal.add(GEO.sphere(12), W, 1.14, 2.36 + CH, -0.3, 0.05, 0.07, 0.05);
  // painted sign on the roof ridge
  const sign = new T.Mesh(new T.PlaneGeometry(1.1, 0.55), MAT.sign);
  sign.position.set(0, 2.78 + CH, -0.62);
  sign.rotation.y = PI;
  sign.rotation.x = -0.05;
  S.group.add(sign);
  const signBack = new T.Mesh(new T.PlaneGeometry(1.1, 0.55), MAT.sign);
  signBack.position.set(0, 2.78 + CH, -0.6);
  signBack.rotation.x = 0.05;
  S.group.add(signBack);
  wood.add(roundBox(1.18, 0.06, 0.06, 0.02), 0xc08a5e, 0, 3.07 + CH, -0.61);
  wood.add(roundBox(1.18, 0.06, 0.06, 0.02), 0xc08a5e, 0, 2.49 + CH, -0.61);
  for (const s of [-1, 1]) wood.add(roundBox(0.06, 0.66, 0.06, 0.02), 0xc08a5e, s * 0.58, 2.78 + CH, -0.61);
  // the brass bell the vendor rings for every tease
  const bellPivot = new T.Group();
  bellPivot.position.set(0.62, 2.03 + CH, -0.3);
  S.group.add(bellPivot);
  const bell = new T.Mesh(
    lathe(
      [
        [0.0, 0],
        [0.012, 0],
        [0.014, -0.02],
        [0.03, -0.04],
        [0.042, -0.09],
        [0.058, -0.125],
        [0.062, -0.135],
        [0.05, -0.132],
      ],
      24,
      'bell'
    ),
    MAT.brass
  );
  bell.material.side = T.DoubleSide;
  bell.position.y = -0.1;
  bell.castShadow = true;
  bellPivot.add(bell);
  const rope = new T.Mesh(GEO.cyl(6), MAT.string);
  rope.scale.set(0.006, 0.1, 0.006);
  rope.position.y = -0.1;
  bellPivot.add(rope);
  const clapper = new T.Mesh(GEO.sphere(8), MAT.brass);
  clapper.scale.setScalar(0.016);
  clapper.position.y = -0.225;
  bellPivot.add(clapper);
  S.bell = bellPivot;
  S.bellSwing = 0;
  S.bellVel = 0;
  // the lamp glowing under the canopy
  const lantern = new Batch();
  lantern.add(GEO.cyl(8), 0xffe0a8, 0, 0, 0, 0.06, 0.14, 0.06);
  const lg = lantern.mesh(MAT.glow, false);
  lg.position.set(-0.55, 1.9 + CH, -0.3);
  S.group.add(lg);
  metal.add(GEO.cone(8), W, -0.55, 2.04 + CH, -0.3, 0.08, 0.05, 0.08);
  metal.add(GEO.cyl(8), W, -0.55, 1.88 + CH, -0.3, 0.07, 0.02, 0.07);

  S.group.add(wood.mesh(MAT.wood));
  S.group.add(metal.mesh(new T.MeshStandardMaterial({ vertexColors: true, color: 0xd9ac4f, metalness: 1, roughness: 0.3 })));
  S.group.add(copper.mesh(new T.MeshStandardMaterial({ vertexColors: true, color: 0xc7825a, metalness: 1, roughness: 0.32 })));
  S.group.add(soft.mesh(MAT.folk));
  return S;
}

const _coneGeo = {};
function coneGeometry() {
  return (
    _coneGeo.g ||
    (_coneGeo.g = (() => {
      const g = lathe(
        [
          [0.0, 0],
          [0.006, 0.004],
          [0.04, 0.118],
          [0.047, 0.124],
          [0.048, 0.134],
          [0.043, 0.136],
          [0.04, 0.128],
        ],
        20
      );
      return g;
    })())
  );
}
function scoopGeometry(seed) {
  const g = new T.SphereGeometry(0.056, 22, 16);
  const p = g.attributes.position;
  const q = V();
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i);
    const a = Math.atan2(q.z, q.x),
      h = q.y / 0.056;
    let k = 1 + 0.06 * Math.sin(a * 5 + seed) * (1 - Math.abs(h)) + 0.04 * Math.sin(a * 9 + h * 6 + seed * 2);
    if (h > 0.55) k *= 1 + (h - 0.55) * 0.5; // a swirl peak
    if (h < -0.3) k *= 0.92;
    q.multiplyScalar(k);
    q.y *= 0.92;
    p.setXYZ(i, q.x, q.y, q.z);
  }
  g.computeVertexNormals();
  return g;
}
// A cone with its scoop; origin at the cone's tip.
function makeIce(flavour, seed = 1) {
  const g = new T.Group();
  const cone = new T.Mesh(coneGeometry(), MAT.waffle);
  cone.castShadow = true;
  g.add(cone);
  const mat = new T.MeshStandardMaterial({ color: flavour.ice, roughness: 0.42, metalness: 0 });
  softRim(mat, 0.25, 'ice');
  const scoop = new T.Mesh(scoopGeometry(seed), mat);
  scoop.position.y = 0.158;
  scoop.castShadow = true;
  g.add(scoop);
  const curl = new T.Mesh(GEO.torus(0.35, 16), mat);
  curl.scale.set(0.03, 0.03, 0.03);
  curl.rotation.x = PI / 2;
  curl.position.y = 0.205;
  scoop.add(curl);
  curl.position.y = 0.045;
  g.userData = { cone, scoop, mat };
  return g;
}

// ---------- what gathers: ornaments and rosettes ----------
function makeDress(scene) {
  const D = { slots: [], placed: [], rosSlots: [], rosPlaced: [], strings: [] };
  const lampB = new Batch(),
    lampG = new Batch();
  {
    const ico = GEO.ico(1).clone();
    const cols = [0xff5a4a, 0x3fb0ff, 0xffc93f, 0x5fe08a, 0xc46bff, 0xff8fd0];
    const c = [];
    for (let f = 0; f < ico.attributes.position.count / 3; f++) {
      const k = new T.Color(cols[f % cols.length]);
      c.push(k, k, k);
    }
    // per-facet mosaic colours
    const geo = ico;
    const col = new Float32Array(geo.attributes.position.count * 3);
    c.forEach((k, i) => col.set([k.r, k.g, k.b], i * 3));
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    geo.scale(0.05, 0.062, 0.05);
    geo.translate(0, -0.2, 0);
    lampG.g = geo;
    lampB.add(GEO.cyl(6), 0x3a2a1c, 0, -0.13, 0, 0.004, 0.13, 0.004);
    lampB.add(GEO.cone(10), 0xffffff, 0, -0.142, 0, 0.04, 0.03, 0.04, PI);
    lampB.add(GEO.sphere(8), 0xffffff, 0, -0.262, 0, 0.018, 0.02, 0.018);
    lampB.add(GEO.torus(0.2, 14), 0xffffff, 0, -0.145, 0, 0.042, 0.042, 0.042, PI / 2);
  }
  const nazar = new Batch();
  nazar.add(GEO.cyl(6), 0x3a2a1c, 0, -0.1, 0, 0.003, 0.1, 0.003);
  nazar.add(GEO.cyl(24), 0x1f4fb8, 0, -0.15, 0, 0.05, 0.012, 0.05, PI / 2);
  nazar.add(GEO.cyl(24), 0xffffff, 0, -0.15, 0.0065, 0.034, 0.012, 0.034, PI / 2);
  nazar.add(GEO.cyl(20), 0x5fb8ef, 0, -0.15, 0.0125, 0.022, 0.012, 0.022, PI / 2);
  nazar.add(GEO.cyl(16), 0x0d0d14, 0, -0.15, 0.0185, 0.011, 0.012, 0.011, PI / 2);
  nazar.add(GEO.sphere(8), 0xd9ac4f, 0, -0.092, 0, 0.012);
  const tassel = new Batch();
  tassel.add(GEO.cyl(6), 0x3a2a1c, 0, -0.06, 0, 0.004, 0.06, 0.004);
  tassel.add(GEO.sphere(12), 0xe8b840, 0, -0.08, 0, 0.022, 0.026, 0.022);
  tassel.add(GEO.cone(14), 0xc7283a, 0, -0.2, 0, 0.034, 0.12, 0.034);
  tassel.add(GEO.torus(0.3, 14), 0xe8b840, 0, -0.1, 0, 0.018, 0.018, 0.018, PI / 2);
  const flag = new Batch();
  {
    const sh = new T.Shape();
    sh.moveTo(-0.055, 0);
    sh.lineTo(0.055, 0);
    sh.lineTo(0, -0.13);
    sh.lineTo(-0.055, 0);
    flag.add(new T.ShapeGeometry(sh), 0xffffff, 0, 0, 0);
    flag.add(GEO.sphere(6), 0xffffff, 0, -0.045, 0.004, 0.012, 0.012, 0.004);
  }
  const rosette = new Batch();
  {
    const g = new T.CylinderGeometry(1, 1, 1, 36, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i);
      const a = Math.atan2(z, x);
      const k = 1 + 0.09 * Math.cos(a * 18);
      p.setX(i, x * k);
      p.setZ(i, z * k);
    }
    g.computeVertexNormals();
    rosette.add(g, 0xe8b840, 0, 0, 0, 0.075, 0.012, 0.075, PI / 2);
    rosette.add(GEO.cyl(24), 0xc7283a, 0, 0, 0.008, 0.05, 0.01, 0.05, PI / 2);
    rosette.add(GEO.sphere(12), 0xfff3d6, 0, 0, 0.016, 0.028, 0.028, 0.012);
    rosette.add(roundBox(0.03, 0.12, 0.004, 0.002), 0xc7283a, -0.022, -0.09, 0.0, 1, 1, 1, 0, 0, 0.25);
    rosette.add(roundBox(0.03, 0.12, 0.004, 0.002), 0x1f4fb8, 0.022, -0.09, 0.0, 1, 1, 1, 0, 0, -0.25);
  }
  const mk = (geo, mat, n) => {
    const m = new T.InstancedMesh(geo, mat, n);
    m.count = 0;
    m.castShadow = true;
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };
  // slot layout
  const S = [];
  const front = [];
  for (let i = 0; i < 17; i++) front.push(-1.24 + i * 0.155);
  front.sort((a, b) => Math.abs(a) - Math.abs(b));
  const frontSlots = front.map((x, i) => ({ type: ['lamp', 'nazar', 'tassel'][i % 3], pos: V(x, 2.06 + STALL_RAISE, -0.8), ry: PI }));
  const stringDefs = [
    [V(-1.14, 2.38, -0.34), V(1.14, 2.38, -0.34), 13, 0.18],
    [V(-1.14, 2.68, 1.1), V(1.14, 2.68, 1.1), 13, 0.16],
    [V(-1.16, 2.6, -0.3), V(-1.16, 2.72, 1.1), 9, 0.1],
    [V(1.16, 2.6, -0.3), V(1.16, 2.72, 1.1), 9, 0.1],
    [V(-1.1, 2.66, -0.32), V(-5.2, 4.6, -6.5), 22, 0.7],
    [V(1.1, 2.66, -0.32), V(6.2, 4.4, -6.2), 22, 0.7],
    [V(-5.2, 4.6, -6.5), V(6.2, 4.4, -6.2), 30, 0.9],
  ];
  const slotStrings = stringDefs.map(([a, b, n, d], si) => {
    const pts = sag(a, b, n + 1, d);
    const arr = [];
    for (let i = 1; i <= n; i++) {
      const dir = V().subVectors(pts[i + 1], pts[i - 1]);
      arr.push({ type: 'flag', pos: pts[i], ry: Math.atan2(dir.x, dir.z) - PI / 2, string: si });
    }
    D.strings.push({ pts: sag(a, b, 40, d), mesh: null });
    return arr;
  });
  const side = [];
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) side.push({ type: i % 2 ? 'tassel' : 'lamp', pos: V(s * 1.36, 2.2 + STALL_RAISE + i * 0.045, -0.6 + i * 0.27), ry: (s * PI) / 2 });
  const posts = [];
  for (const [x, z] of [
    [-1.14, -0.3],
    [1.14, -0.3],
  ])
    for (let k = 0; k < 3; k++) posts.push({ type: k % 2 ? 'nazar' : 'tassel', pos: V(x + (x < 0 ? -0.05 : 0.05), 2.2 - k * 0.32, z - 0.05), ry: PI });
  // interleave so the stall fills evenly
  const order = [frontSlots, slotStrings[0], posts, slotStrings[1], side, slotStrings[2], slotStrings[3], slotStrings[4], slotStrings[5], slotStrings[6]];
  let more = true;
  while (more) {
    more = false;
    for (const list of order)
      for (let k = 0; k < 2; k++)
        if (list.length) {
          S.push(list.shift());
          more = true;
        }
  }
  D.slots = S.filter(Boolean);
  for (let i = 0; i < 12; i++) D.rosSlots.push({ pos: V(-0.99 + i * 0.18, 1.955 + STALL_RAISE, -0.35), ry: PI, type: 'rosette' });
  for (let i = 0; i < 12; i++) D.rosSlots.push({ pos: V(-0.99 + i * 0.18, 2.25 + STALL_RAISE, 1.165), ry: 0, type: 'rosette' });
  const count = (t) => D.slots.filter((s) => s.type === t).length;
  D.meshes = {
    lamp: [mk(lampB.geometry(), MAT.brass, count('lamp')), mk(lampG.g, MAT.decoGlass, count('lamp'))],
    nazar: [mk(nazar.geometry(), MAT.decoSoft, count('nazar'))],
    tassel: [mk(tassel.geometry(), MAT.decoSoft, count('tassel'))],
    flag: [mk(flag.geometry(), MAT.decoSoft, count('flag'))],
    rosette: [mk(rosette.geometry(), MAT.decoSoft, 24)],
  };
  D.meshes.lamp[0].material = new T.MeshStandardMaterial({ vertexColors: true, color: 0xd9ac4f, metalness: 1, roughness: 0.3 });
  const flagCols = [0xc7283a, 0xf3e5c8, 0x1f4fb8, 0xe8b840, 0x2f8a5a, 0xf08aa5];
  D.add = (t) => {
    const s = D.slots[D.placed.length];
    if (!s) return null;
    const list = D.meshes[s.type];
    const idx = list[0].count++;
    list.forEach((m, k) => k && m.count++);
    if (s.type === 'flag') {
      list[0].setColorAt(idx, new T.Color(flagCols[D.placed.length % flagCols.length]));
      list[0].instanceColor.needsUpdate = true;
      const st = D.strings[s.string];
      if (!st.mesh) {
        const w = new Batch();
        for (let i = 0; i < st.pts.length - 1; i++) {
          const o = new T.Object3D();
          segment(o, st.pts[i], st.pts[i + 1], 0.006);
          o.updateMatrix();
          w.addM(GEO.cyl(4, true), 0xffffff, o.matrix);
        }
        st.mesh = w.mesh(MAT.string, false);
        scene.add(st.mesh);
      }
    }
    const it = { s, idx, list, t0: t, ph: rnd() * TAU, kick: 1 };
    D.placed.push(it);
    return it;
  };
  D.addRosette = (t) => {
    const s = D.rosSlots[D.rosPlaced.length];
    if (!s) return null;
    const list = D.meshes.rosette;
    const idx = list[0].count++;
    const it = { s, idx, list, t0: t, ph: rnd() * TAU, kick: 1, ros: true };
    D.rosPlaced.push(it);
    return it;
  };
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    e = new T.Euler(),
    sc = V(),
    p = V();
  D.gust = 0;
  D.update = (t, dt) => {
    D.gust *= Math.exp(-dt * 1.5);
    for (const it of [...D.placed, ...D.rosPlaced]) {
      const age = t - it.t0;
      const a = clamp(age / 0.55);
      const pop = a < 1 ? 1 + Math.sin(a * PI) * 0.35 : 1;
      it.kick *= Math.exp(-dt * 1.8);
      const fall = (1 - smooth(a)) * 0.5;
      const swing = it.ros ? Math.sin(t * 1.4 + it.ph) * 0.04 : Math.sin(t * 1.3 + it.ph) * (0.06 + D.gust * 0.25) + Math.sin(age * 9) * 0.5 * it.kick;
      p.copy(it.s.pos);
      p.y += fall;
      e.set(it.s.type === 'flag' ? swing * 0.6 : 0, it.s.ry, it.s.type === 'flag' ? 0 : swing, 'YXZ');
      q.setFromEuler(e);
      sc.setScalar(Math.max(0.001, smooth(a * 2) * pop));
      m.compose(p, q, sc);
      for (const mesh of it.list) {
        mesh.setMatrixAt(it.idx, m);
        mesh.instanceMatrix.needsUpdate = true;
      }
    }
  };
  return D;
}

// ---------- confetti and sparkles ----------
function makeConfetti(scene, n = 320) {
  const geo = new T.PlaneGeometry(0.03, 0.045);
  const mat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.6 });
  const im = new T.InstancedMesh(geo, mat, n);
  im.frustumCulled = false;
  const cols = [0xc7283a, 0xe8b840, 0x1f4fb8, 0xf3e5c8, 0x2f8a5a, 0xf08aa5, 0x5fb8ef];
  const P = [];
  for (let i = 0; i < n; i++) {
    P.push({ p: V(0, -10, 0), v: V(), r: V(), w: V(), life: 0 });
    im.setColorAt(i, new T.Color(cols[i % cols.length]));
    im.setMatrixAt(i, new T.Matrix4().makeTranslation(0, -10, 0));
  }
  scene.add(im);
  let next = 0;
  const C = {
    burst(pos, count, power = 2.5, up = 2.5) {
      for (let k = 0; k < count; k++) {
        const it = P[next++ % n];
        it.p.copy(pos);
        const a = rnd() * TAU;
        it.v.set(Math.cos(a) * rr(0.3, 1) * power, rr(0.6, 1) * up, Math.sin(a) * rr(0.3, 1) * power);
        it.r.set(rnd() * TAU, rnd() * TAU, rnd() * TAU);
        it.w.set(rr(-9, 9), rr(-9, 9), rr(-9, 9));
        it.life = rr(2.5, 4);
      }
    },
    update(dt) {
      const m = new T.Matrix4(),
        q = new T.Quaternion(),
        e = new T.Euler(),
        one = V(1, 1, 1);
      for (let i = 0; i < n; i++) {
        const it = P[i];
        if (it.life <= 0) continue;
        it.life -= dt;
        it.v.y -= 3.2 * dt;
        it.v.multiplyScalar(Math.exp(-dt * 1.6));
        it.p.addScaledVector(it.v, dt);
        if (it.p.y < 0.005) {
          it.p.y = 0.005;
          it.v.set(0, 0, 0);
          it.w.multiplyScalar(0.0);
        }
        it.r.addScaledVector(it.w, dt);
        e.set(it.r.x, it.r.y, it.r.z);
        q.setFromEuler(e);
        m.compose(it.life > 0 ? it.p : V(0, -10, 0), q, one);
        im.setMatrixAt(i, m);
      }
      im.instanceMatrix.needsUpdate = true;
    },
  };
  return C;
}
