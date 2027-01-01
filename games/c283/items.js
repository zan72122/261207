'use strict';
// Thirty-five things a child might post through the washer door. Each is a
// small solid model with its own washing properties:
//   f foam it makes, h weight that unbalances the drum, dye + s colour it
//   leaks, soft fabric that takes colour, float on puddles, consume dissolves.

const plastic = (c, r = 0.28) => phys(c, r, { clearcoat: 0.55, clearcoatRoughness: 0.2 });
const rubber = (c, r = 0.42) => phys(c, r, { clearcoat: 0.25 });
const cloth = (c, line) =>
  std(0xffffff, 0.95, 0, { map: tex(fabricCanvas('#' + new T.Color(c).getHexString(), line), 1, 1), sheen: 1 });
const metal = (c, r = 0.25) => std(c, r, 1, { envMapIntensity: 1.2 });
const keep = (o) => ((o.userData.keep = true), o);

function taperTube(pts, r, prof, n = 40, rs = 12) {
  const c = new T.CatmullRomCurve3(pts.map((p) => V3(...p)));
  const g = new T.TubeGeometry(c, n, r, rs, false);
  const p = g.attributes.position;
  const ctr = new T.Vector3(),
    q = new T.Vector3();
  for (let i = 0; i <= n; i++) {
    c.getPointAt(i / n, ctr);
    const k = prof(i / n);
    for (let j = 0; j <= rs; j++) {
      const idx = i * (rs + 1) + j;
      q.fromBufferAttribute(p, idx).sub(ctr).multiplyScalar(k).add(ctr);
      p.setXYZ(idx, q.x, q.y, q.z);
    }
  }
  g.computeVertexNormals();
  return g;
}
const capEnds = (g, m, p0, p1, r0, r1) => {
  mesh(g, sphere(r0, 12, 8), m, ...p0);
  mesh(g, sphere(r1, 12, 8), m, ...p1);
};

const B = {};
B.tshirt = () => {
  const g = new T.Group();
  const s = new T.Shape();
  s.moveTo(-0.06, 0);
  s.lineTo(0.06, 0);
  s.lineTo(0.065, 0.13);
  s.lineTo(0.11, 0.1);
  s.lineTo(0.135, 0.145);
  s.lineTo(0.07, 0.19);
  s.quadraticCurveTo(0, 0.165, -0.07, 0.19);
  s.lineTo(-0.135, 0.145);
  s.lineTo(-0.11, 0.1);
  s.lineTo(-0.065, 0.13);
  s.lineTo(-0.06, 0);
  const geo = new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 10 });
  mesh(g, geo, cloth(0xfafafa), 0, 0, 0);
  const collar = mesh(g, new T.TorusGeometry(0.036, 0.006, 8, 20, PI), cloth(0x8fb8e0), 0, 0.186, 0.026);
  collar.rotation.z = PI;
  const pocket = mesh(g, rbox(0.034, 0.03, 0.006, 0.002), cloth(0x8fb8e0), 0.032, 0.11, 0.028);
  return g;
};
B.sock = () => {
  const g = new T.Group();
  const m = cloth(0xf2a7b5, '#ffffff');
  const geo = tube([[0, 0.2, 0], [0, 0.1, 0], [0.005, 0.045, 0], [0.04, 0.025, 0], [0.11, 0.026, 0]], 0.027, 30, 12);
  mesh(g, geo, m);
  mesh(g, sphere(0.027, 12, 8), m, 0.11, 0.026, 0);
  mesh(g, cyl(0.031, 0.031, 0.04, 16), cloth(0xffffff), 0, 0.19, 0);
  mesh(g, sphere(0.029, 12, 8), cloth(0xd9d9d9), 0.005, 0.03, 0).scale.set(1.1, 1, 1.05);
  return g;
};
B.towel = () => {
  const g = new T.Group();
  const m = std(0xffffff, 0.98, 0, { map: tex(fabricCanvas('#9fd6c8', '#f7f0e0'), 1, 1.5) });
  const geo = new T.PlaneGeometry(0.22, 0.28, 12, 14);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, sin(p.getX(i) * 30) * 0.006 + sin(p.getY(i) * 22) * 0.004);
  geo.computeVertexNormals();
  geo.translate(0, 0.14, 0);
  mesh(g, geo, m).material.side = T.DoubleSide;
  mesh(g, new T.BoxGeometry(0.22, 0.02, 0.01), std(0xf7f0e0, 0.95), 0, 0.27, 0);
  mesh(g, new T.BoxGeometry(0.22, 0.02, 0.01), std(0xf7f0e0, 0.95), 0, 0.01, 0);
  return g;
};
B.duck = () => {
  const g = new T.Group();
  const y = plastic(0xffd21f, 0.22);
  const body = mesh(g, sphere(0.075, 28, 20), y, 0, 0.06, 0);
  body.scale.set(1.15, 0.8, 0.95);
  mesh(g, sphere(0.05, 28, 20), y, 0.045, 0.14, 0);
  const tail = mesh(g, sphere(0.03, 16, 12), y, -0.08, 0.09, 0);
  tail.scale.set(1, 1.2, 0.8);
  const beak = mesh(g, sphere(0.028, 18, 12), plastic(0xff7a1a, 0.3), 0.095, 0.13, 0);
  beak.scale.set(1.2, 0.45, 0.85);
  for (const z of [-0.027, 0.027]) {
    keep(mesh(g, sphere(0.009, 12, 8), plastic(0x1b1b1b, 0.15), 0.078, 0.155, z));
    keep(mesh(g, sphere(0.003, 8, 6), std(0xffffff, 0.2, 0, { emissive: 0x666666 }), 0.085, 0.159, z * 1.1));
  }
  const wing = mesh(g, sphere(0.04, 16, 12), y, -0.005, 0.07, 0.06);
  wing.scale.set(1.1, 0.6, 0.3);
  const wing2 = mesh(g, sphere(0.04, 16, 12), y, -0.005, 0.07, -0.06);
  wing2.scale.set(1.1, 0.6, 0.3);
  g.rotation.y = -PI / 2;
  const w = new T.Group();
  w.add(g);
  return w;
};
const crayon = (c) => () => {
  const g = new T.Group();
  const wax = plastic(c, 0.45);
  const body = mesh(g, cyl(0.02, 0.02, 0.15, 20), wax, 0, 0.075, 0);
  const tip = mesh(g, cyl(0.007, 0.02, 0.035, 20), wax, 0, 0.167, 0);
  mesh(g, sphere(0.007, 10, 8), wax, 0, 0.184, 0);
  const paper = mesh(g, cyl(0.0215, 0.0215, 0.11, 20, true), std(0xffffff, 0.8, 0, { side: T.DoubleSide }), 0, 0.065, 0);
  paper.material.color.set(c).lerp(new T.Color(0xffffff), 0.45);
  for (const y of [0.025, 0.105]) mesh(g, cyl(0.022, 0.022, 0.008, 20, true), std(0x2b2b2b, 0.7), 0, y, 0);
  return g;
};
B.crayonR = crayon(0xe8332e);
B.crayonB = crayon(0x2f6fe0);
B.crayonY = crayon(0xf5c518);
B.bathbomb = () => {
  const g = new T.Group();
  const t = tex(
    canvas(128, 64, (c, w, h) => {
      c.fillStyle = '#ff8cc0';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 500; i++) {
        c.fillStyle = ['#ffffff', '#ff5fa2', '#ffd0e6', '#c46bd6'][i % 4];
        c.globalAlpha = 0.5;
        c.fillRect(rand() * w, rand() * h, 1.5, 1.5);
      }
    })
  );
  mesh(g, sphere(0.058, 28, 20), std(0xffffff, 0.95, 0, { map: t }), 0, 0.058, 0);
  mesh(g, new T.TorusGeometry(0.058, 0.004, 6, 40), std(0xffd6e8, 0.9), 0, 0.058, 0).rotation.x = PI / 2;
  for (let i = 0; i < 6; i++) {
    const a = rr(0, TAU),
      b = rr(0.3, 1.2);
    const petal = mesh(g, new T.CircleGeometry(0.01, 5), std(0xb43e8f, 0.8, 0, { side: T.DoubleSide }), cos(a) * sin(b) * 0.059, 0.058 + cos(b) * 0.059, sin(a) * sin(b) * 0.059);
    petal.lookAt(0, 0.058, 0);
  }
  return g;
};
B.soap = () => {
  const g = new T.Group();
  const m = phys(0xbfe8d0, 0.35, { clearcoat: 0.4, sheen: 0.4 });
  mesh(g, rbox(0.12, 0.045, 0.08, 0.02), m, 0, 0.0225, 0);
  const emb = mesh(g, sphere(0.03, 20, 12), m, 0, 0.042, 0);
  emb.scale.set(1.3, 0.12, 0.8);
  for (let i = 0; i < 4; i++) {
    const b = mesh(g, sphere(0.008 + i * 0.002, 10, 8), phys(0xffffff, 0.1, { transparent: true, opacity: 0.6, iridescence: 1 }), -0.04 + i * 0.018, 0.05 + (i % 2) * 0.01, rr(-0.02, 0.02));
    keep(b);
  }
  return g;
};
B.shampoo = () => {
  const g = new T.Group();
  const m = plastic(0xb69ae6, 0.2);
  mesh(g, slathe([[0.001, 0], [0.04, 0], [0.045, 0.02], [0.046, 0.14], [0.03, 0.17], [0.014, 0.18], [0.001, 0.18]], 28), m);
  g.children[0].scale.z = 0.7;
  mesh(g, cyl(0.016, 0.016, 0.02, 16), std(0xffffff, 0.35), 0, 0.19, 0);
  mesh(g, cyl(0.006, 0.006, 0.03, 10), std(0xffffff, 0.35), 0, 0.215, 0);
  const head = mesh(g, rbox(0.055, 0.016, 0.022, 0.006), std(0xffffff, 0.3), 0.018, 0.232, 0);
  const label = mesh(g, cyl(0.0465, 0.0465, 0.06, 28, true), std(0xfff4d6, 0.6, 0, { side: T.DoubleSide }), 0, 0.08, 0);
  label.scale.z = 0.7;
  return g;
};
B.balloon = () => {
  const g = new T.Group();
  const m = phys(0xff4b5c, 0.18, { clearcoat: 1, clearcoatRoughness: 0.05 });
  const b = mesh(g, slathe([[0.001, 0], [0.025, 0.02], [0.075, 0.08], [0.09, 0.15], [0.075, 0.22], [0.035, 0.255], [0.001, 0.262]], 32), m, 0, 0.18, 0);
  mesh(g, cyl(0.006, 0.012, 0.02, 12), m, 0, 0.175, 0);
  keep(mesh(g, tube([[0, 0.17, 0], [0.02, 0.12, 0.01], [-0.015, 0.06, 0], [0.01, 0.0, 0.01]], 0.0022, 30, 5), std(0xffffff, 0.6)));
  const hi = keep(mesh(g, sphere(0.018, 12, 8), std(0xffffff, 0.1, 0, { transparent: true, opacity: 0.5, emissive: 0xffffff, emissiveIntensity: 0.6 }), -0.04, 0.36, 0.055));
  hi.scale.set(0.6, 1.2, 0.3);
  return g;
};
B.sponge = () => {
  const g = new T.Group();
  const t = tex(
    canvas(128, 128, (c, w, h) => {
      c.fillStyle = '#ffd84a';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) {
        c.fillStyle = `rgba(190,140,20,${0.2 + rand() * 0.4})`;
        c.beginPath();
        c.arc(rand() * w, rand() * h, 0.8 + rand() * 2, 0, TAU);
        c.fill();
      }
    }),
    1,
    1
  );
  mesh(g, rbox(0.13, 0.05, 0.085, 0.012), std(0xffffff, 1, 0, { map: t }), 0, 0.025, 0);
  mesh(g, rbox(0.13, 0.014, 0.085, 0.005), std(0x2e9a5b, 0.95), 0, 0.055, 0);
  return g;
};
B.tennis = () => {
  const g = new T.Group();
  mesh(g, sphere(0.045, 32, 24), std(0xd7ef3a, 1, 0, { sheen: 1 }), 0, 0.045, 0);
  const pts = [];
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * TAU;
    const x = cos(t) + 0.4 * cos(3 * t),
      y = sin(t) - 0.4 * sin(3 * t),
      z = 0.9 * sin(2 * t);
    const v = V3(x, y, z).normalize().multiplyScalar(0.0455);
    pts.push([v.x, v.y + 0.045, v.z]);
  }
  keep(mesh(g, tube(pts, 0.0028, 96, 5, true), std(0xffffff, 0.7)));
  return g;
};
B.teddy = () => {
  const g = new T.Group();
  const fur = std(0xc98f5a, 1, 0, { sheen: 1, sheenColor: new T.Color(0xffe0b0) });
  const body = mesh(g, sphere(0.065, 24, 18), fur, 0, 0.075, 0);
  body.scale.set(1, 1.15, 0.9);
  mesh(g, sphere(0.055, 24, 18), fur, 0, 0.18, 0.005);
  for (const x of [-0.04, 0.04]) {
    mesh(g, sphere(0.02, 14, 10), fur, x, 0.225, 0);
    mesh(g, sphere(0.011, 12, 8), std(0xf1c9a0, 1), x, 0.226, 0.01);
    const arm = mesh(g, new T.CapsuleGeometry(0.02, 0.045, 6, 12), fur, x * 1.75, 0.09, 0.01);
    arm.rotation.z = x > 0 ? 0.6 : -0.6;
    const leg = mesh(g, new T.CapsuleGeometry(0.024, 0.03, 6, 12), fur, x * 1.0, 0.025, 0.04);
    leg.rotation.x = PI / 2;
    mesh(g, sphere(0.016, 12, 8), std(0xf1c9a0, 1), x * 1.0, 0.025, 0.075).scale.z = 0.4;
    keep(mesh(g, sphere(0.0075, 10, 8), plastic(0x1a1410, 0.1), x * 0.45, 0.192, 0.05));
  }
  const muzzle = mesh(g, sphere(0.024, 16, 12), std(0xf1d2ad, 1), 0, 0.168, 0.046);
  muzzle.scale.set(1.1, 0.8, 0.7);
  keep(mesh(g, sphere(0.009, 10, 8), plastic(0x2a1a12, 0.15), 0, 0.176, 0.063)).scale.set(1.3, 0.8, 0.8);
  const bow = mesh(g, sphere(0.014, 10, 8), std(0xe0464f, 0.6), 0, 0.128, 0.05);
  bow.scale.set(2, 0.8, 0.6);
  return g;
};
B.boot = () => {
  const g = new T.Group();
  const m = rubber(0xffc21a, 0.35);
  mesh(g, rbox(0.085, 0.2, 0.1, 0.03), m, 0, 0.11, -0.02);
  mesh(g, rbox(0.085, 0.07, 0.19, 0.03), m, 0, 0.035, 0.02);
  mesh(g, rbox(0.092, 0.015, 0.2, 0.006), rubber(0x3d3d3d, 0.7), 0, 0.007, 0.02);
  mesh(g, new T.TorusGeometry(0.046, 0.007, 8, 24), m, 0, 0.21, -0.02).rotation.x = PI / 2;
  mesh(g, sphere(0.012, 10, 8), rubber(0x2f7fd8, 0.4), 0, 0.15, 0.03).scale.z = 0.4;
  return g;
};
B.clock = () => {
  const g = new T.Group();
  const red = plastic(0xe23c3c, 0.25);
  const body = mesh(g, cyl(0.062, 0.062, 0.045, 32), red, 0, 0.08, 0);
  body.rotation.x = PI / 2;
  const face = mesh(g, new T.CircleGeometry(0.052, 32), std(0xfffbef, 0.5), 0, 0.08, 0.0232);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    keep(mesh(g, sphere(0.003, 6, 4), std(0x333333, 0.5), cos(a) * 0.042, 0.08 + sin(a) * 0.042, 0.024, false));
  }
  const hand1 = keep(mesh(g, new T.BoxGeometry(0.004, 0.034, 0.002), std(0x222222, 0.5), 0, 0.094, 0.025, false));
  const hand2 = keep(mesh(g, new T.BoxGeometry(0.004, 0.024, 0.002), std(0x222222, 0.5), 0.008, 0.078, 0.026, false));
  hand2.rotation.z = -1.9;
  hand2.position.set(0.0095, 0.0765, 0.026);
  for (const x of [-0.035, 0.035]) {
    const bell = mesh(g, sphere(0.028, 20, 12, 0, TAU, 0, PI / 2), metal(0xd9c27a), x, 0.135, 0);
    bell.rotation.z = x > 0 ? -0.5 : 0.5;
    const leg = mesh(g, cyl(0.005, 0.008, 0.03, 8), metal(0xd9c27a), x * 1.1, 0.018, 0);
    leg.rotation.z = x > 0 ? -0.3 : 0.3;
  }
  mesh(g, cyl(0.004, 0.004, 0.06, 8), metal(0xd9c27a), 0, 0.15, 0).rotation.z = PI / 2;
  mesh(g, sphere(0.007, 10, 8), metal(0xd9c27a), 0, 0.155, 0);
  return g;
};
B.toycar = () => {
  const g = new T.Group();
  const m = plastic(0x2f7fe0, 0.2);
  mesh(g, rbox(0.16, 0.045, 0.08, 0.018), m, 0, 0.042, 0);
  mesh(g, rbox(0.085, 0.045, 0.072, 0.02), m, -0.01, 0.078, 0);
  const glass = phys(0x1c2a38, 0.05, { clearcoat: 1 });
  keep(mesh(g, rbox(0.07, 0.03, 0.074, 0.01), glass, -0.01, 0.08, 0));
  keep(mesh(g, rbox(0.088, 0.028, 0.06, 0.01), glass, -0.01, 0.08, 0));
  for (const [x, z] of [[-0.05, -0.04], [0.05, -0.04], [-0.05, 0.04], [0.05, 0.04]]) {
    const w = keep(mesh(g, cyl(0.02, 0.02, 0.016, 20), rubber(0x222222, 0.6), x, 0.02, z));
    w.rotation.x = PI / 2;
    const hub = keep(mesh(g, cyl(0.009, 0.009, 0.018, 12), metal(0xdddddd), x, 0.02, z));
    hub.rotation.x = PI / 2;
  }
  for (const z of [-0.025, 0.025]) keep(mesh(g, sphere(0.007, 10, 8), std(0xfff3b0, 0.2, 0, { emissive: 0xffe680, emissiveIntensity: 0.5 }), 0.08, 0.045, z));
  return g;
};
B.marbles = () => {
  const g = new T.Group();
  const cols = [0x3fa7ff, 0xff5a7a, 0x4fd37a, 0xffc93a, 0xa56bff, 0x4fe0d8, 0xff8a3a];
  const spots = [[0, 0, 0], [0.042, 0, 0.012], [-0.04, 0, 0.018], [0.01, 0, 0.044], [0.02, 0, -0.04], [-0.028, 0, -0.03], [0.004, 0.036, 0.004]];
  spots.forEach(([x, y, z], i) => {
    keep(mesh(g, sphere(0.022, 20, 14), phys(0xffffff, 0.02, { transparent: true, opacity: 0.35, clearcoat: 1, envMapIntensity: 1.6 }), x, 0.022 + y, z));
    const core = mesh(g, sphere(0.011, 12, 8), plastic(cols[i], 0.2), x, 0.022 + y, z);
    core.scale.set(1.5, 0.35, 0.8);
    core.rotation.set(rr(0, 3), rr(0, 3), 0);
  });
  return g;
};
B.bricks = () => {
  const g = new T.Group();
  const cols = [0xe8392f, 0xf6c223, 0x2f6fe0];
  cols.forEach((c, i) => {
    const m = plastic(c, 0.22);
    const b = group(g, (i - 1) * 0.012, i * 0.046, 0);
    b.rotation.y = (i - 1) * 0.3;
    mesh(b, rbox(0.1, 0.044, 0.05, 0.004), m, 0, 0.022, 0);
    for (let x = 0; x < 4; x++)
      for (let z = 0; z < 2; z++) mesh(b, cyl(0.0075, 0.0075, 0.008, 14), m, -0.0375 + x * 0.025, 0.048, -0.0125 + z * 0.025);
  });
  return g;
};
B.ice = () => {
  const g = new T.Group();
  const m = phys(0xdff4ff, 0.08, { transparent: true, opacity: 0.55, clearcoat: 1, envMapIntensity: 1.8, ior: 1.3 });
  [[0, 0, 0, 0.2], [0.055, 0, 0.01, -0.3], [0.02, 0, 0.055, 0.6], [0.025, 0.048, 0.02, 0.1]].forEach(([x, y, z, r]) => {
    const c = mesh(g, rbox(0.048, 0.048, 0.048, 0.01), m, x, 0.024 + y, z);
    c.rotation.y = r;
    keep(mesh(c, rbox(0.03, 0.03, 0.03, 0.008), std(0xffffff, 0.3, 0, { transparent: true, opacity: 0.35 }), 0, 0, 0, false));
  });
  return g;
};
B.banana = () => {
  const g = new T.Group();
  const geo = taperTube([[-0.1, 0.07, 0], [-0.05, 0.025, 0], [0.02, 0.02, 0], [0.08, 0.05, 0], [0.11, 0.1, 0]], 0.028, (u) => 0.35 + 0.65 * Math.sin(PI * clamp(u * 1.05, 0, 1)) ** 0.6, 40, 6);
  mesh(g, geo, std(0xf4d13c, 0.55), 0, 0, 0);
  mesh(g, cyl(0.007, 0.009, 0.03, 8), std(0x6b5a2b, 0.7), 0.115, 0.115, 0).rotation.z = -0.6;
  mesh(g, sphere(0.008, 8, 6), std(0x3b2e1a, 0.8), -0.104, 0.074, 0);
  return g;
};
B.pudding = () => {
  const g = new T.Group();
  mesh(g, cyl(0.075, 0.075, 0.008, 32), plastic(0xf8f8f8, 0.2), 0, 0.004, 0);
  mesh(g, slathe([[0.001, 0.008], [0.055, 0.008], [0.05, 0.05], [0.04, 0.085], [0.001, 0.088]], 32), phys(0xf6cf6b, 0.25, { clearcoat: 0.8 }));
  mesh(g, slathe([[0.001, 0.078], [0.043, 0.078], [0.04, 0.086], [0.03, 0.092], [0.001, 0.093]], 32), phys(0x8a4a1a, 0.15, { clearcoat: 1 }));
  mesh(g, sphere(0.012, 12, 8), phys(0xd21f3c, 0.15, { clearcoat: 1 }), 0, 0.104, 0);
  return g;
};
B.donut = () => {
  const g = new T.Group();
  const d = mesh(g, new T.TorusGeometry(0.052, 0.027, 20, 36), std(0xd9a05b, 0.75), 0, 0.027, 0);
  d.rotation.x = PI / 2;
  const ice = mesh(g, new T.TorusGeometry(0.052, 0.029, 20, 36, TAU), phys(0xff9cc8, 0.3, { clearcoat: 0.6 }), 0, 0.031, 0);
  ice.rotation.x = PI / 2;
  ice.scale.z = 0.75;
  const cols = [0xffffff, 0x5ad0ff, 0xffe04d, 0x7de07a, 0xa36bff];
  for (let i = 0; i < 26; i++) {
    const a = rr(0, TAU),
      rad = 0.052 + rr(-0.018, 0.018);
    const sp = keep(mesh(g, new T.CapsuleGeometry(0.002, 0.007, 3, 6), std(cols[i % 5], 0.4), cos(a) * rad, 0.054, sin(a) * rad, false));
    sp.rotation.set(PI / 2, 0, rr(0, TAU));
  }
  return g;
};
B.watermelon = () => {
  const g = new T.Group();
  const sector = (r0, r1, a) => {
    const s = new T.Shape();
    s.moveTo(0, 0);
    s.absarc(0, 0, r1, -PI / 2 - a, -PI / 2 + a, false);
    s.lineTo(0, 0);
    if (r0 > 0) {
      const h = new T.Path();
      h.absarc(0, 0, r0, -PI / 2 + a, -PI / 2 - a, true);
      s.holes = [];
    }
    return s;
  };
  const depth = 0.04;
  const mk = (r, c, rough, z = 0) => {
    const geo = new T.ExtrudeGeometry(sector(0, r, 0.6), { depth: depth - z * 2, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 24 });
    geo.translate(0, 0, -depth / 2 + z);
    return mesh(g, geo, std(c, rough), 0, 0.155, 0);
  };
  mk(0.15, 0x2f8a3a, 0.5, 0);
  mk(0.138, 0xe9f5c8, 0.6, -0.002);
  mk(0.128, 0xff4d6a, 0.45, -0.004);
  for (let i = 0; i < 7; i++) {
    const a = -PI / 2 + rr(-0.4, 0.4),
      rad = rr(0.05, 0.1);
    const seed = keep(mesh(g, sphere(0.0055, 8, 6), std(0x1a1212, 0.3), cos(a) * rad, 0.155 + sin(a) * rad, 0.025));
    seed.scale.set(0.7, 1.3, 0.5);
    const seed2 = keep(mesh(g, sphere(0.0055, 8, 6), std(0x1a1212, 0.3), cos(a) * rad, 0.155 + sin(a) * rad, -0.025));
    seed2.scale.set(0.7, 1.3, 0.5);
  }
  return g;
};
B.lemon = () => {
  const g = new T.Group();
  const t = tex(
    canvas(128, 64, (c, w, h) => {
      c.fillStyle = '#ffe14d';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        c.fillStyle = `rgba(220,160,0,${rand() * 0.25})`;
        c.beginPath();
        c.arc(rand() * w, rand() * h, 1, 0, TAU);
        c.fill();
      }
    })
  );
  const l = mesh(g, sphere(0.045, 28, 20), std(0xffffff, 0.45, 0, { map: t, bumpMap: t, bumpScale: 0.6 }), 0, 0.042, 0);
  l.scale.set(1.35, 0.95, 0.95);
  for (const x of [-0.062, 0.062]) mesh(g, sphere(0.01, 10, 8), std(0xf2cf2f, 0.5), x, 0.042, 0).scale.set(1.5, 0.8, 0.8);
  const leaf = mesh(g, sphere(0.02, 12, 8), std(0x4a9a3a, 0.5, 0, { side: T.DoubleSide }), 0.07, 0.055, 0.01);
  leaf.scale.set(1.4, 0.15, 0.7);
  return g;
};
B.glitter = () => {
  const g = new T.Group();
  keep(mesh(g, cyl(0.042, 0.042, 0.1, 28, true), phys(0xffffff, 0.02, { transparent: true, opacity: 0.25, clearcoat: 1, side: T.DoubleSide, envMapIntensity: 1.6 }), 0, 0.05, 0));
  mesh(g, cyl(0.045, 0.045, 0.024, 28), metal(0xe6c35c, 0.3), 0, 0.112, 0);
  const cols = [0xff5fb0, 0x5fd8ff, 0xffe45f, 0xc88bff, 0xffffff];
  const geo = new T.OctahedronGeometry(0.004);
  for (let i = 0; i < 70; i++) {
    const a = rr(0, TAU),
      rad = Math.sqrt(rand()) * 0.036;
    const c = cols[i % 5];
    const sp = keep(mesh(g, geo, std(c, 0.15, 0.6, { emissive: c, emissiveIntensity: 0.35 }), cos(a) * rad, rr(0.004, 0.06), sin(a) * rad, false));
    sp.rotation.set(rr(0, 3), rr(0, 3), 0);
  }
  return g;
};
B.paint = () => {
  const g = new T.Group();
  const prof = [[0.001, 0], [0.03, 0], [0.032, 0.02], [0.033, 0.1], [0.024, 0.13], [0.012, 0.138], [0.001, 0.14]];
  const t = mesh(g, slathe(prof, 24), metal(0xe6e8ea, 0.35), 0, 0.02, 0);
  t.scale.z = 0.55;
  mesh(g, rbox(0.068, 0.02, 0.022, 0.004), metal(0xd6d8da, 0.35), 0, 0.012, 0);
  const band = mesh(g, cyl(0.0335, 0.0335, 0.05, 24, true), std(0x2fbf5a, 0.4), 0, 0.08, 0);
  band.scale.z = 0.56;
  mesh(g, cyl(0.016, 0.016, 0.03, 16), plastic(0x2fbf5a, 0.3), 0, 0.172, 0);
  const blob = mesh(g, sphere(0.012, 12, 8), phys(0x2fbf5a, 0.1, { clearcoat: 1 }), 0.0, 0.19, 0.0);
  return g;
};
B.pan = () => {
  const g = new T.Group();
  const p = group(g, 0, 0.13, 0);
  p.rotation.x = -PI / 2;
  const shell = mesh(p, slathe([[0.001, 0], [0.11, 0], [0.125, 0.01], [0.135, 0.04], [0.138, 0.045], [0.128, 0.043], [0.12, 0.012], [0.001, 0.01]], 40), metal(0x3a3d42, 0.35), 0, 0, 0);
  mesh(p, cyl(0.112, 0.112, 0.002, 40), std(0x202226, 0.6), 0, 0.011, 0);
  const handle = mesh(p, rbox(0.03, 0.02, 0.16, 0.009), std(0x7a4a2a, 0.6), 0, 0.03, 0.2);
  handle.rotation.x = -0.15;
  mesh(p, cyl(0.007, 0.007, 0.04, 10), metal(0x999da3, 0.3), 0, 0.03, 0.135).rotation.x = PI / 2;
  // stand the pan up: inside facing forward, handle on top
  p.rotation.set(-PI / 2, PI, 0, 'YXZ');
  return g;
};
B.dumbbell = () => {
  const g = new T.Group();
  const bar = mesh(g, cyl(0.011, 0.011, 0.2, 14), metal(0xc9ccd0, 0.25), 0, 0.045, 0);
  bar.rotation.z = PI / 2;
  for (const x of [-0.072, 0.072]) {
    const w = mesh(g, cyl(0.045, 0.045, 0.045, 6), rubber(0x3f6ad8, 0.5), x, 0.045, 0);
    w.rotation.z = PI / 2;
    const cap = mesh(g, cyl(0.02, 0.02, 0.048, 16), metal(0xdddddd, 0.2), x, 0.045, 0);
    cap.rotation.z = PI / 2;
  }
  return g;
};
B.cactus = () => {
  const g = new T.Group();
  mesh(g, slathe([[0.001, 0], [0.042, 0], [0.055, 0.075], [0.062, 0.078], [0.062, 0.09], [0.001, 0.09]], 24), std(0xd67d52, 0.85));
  mesh(g, cyl(0.053, 0.053, 0.006, 20), std(0x6b4a33, 1), 0, 0.085, 0);
  const rib = new T.LatheGeometry(
    Array.from({ length: 12 }, (_, i) => {
      const t = i / 11;
      return new T.Vector2(0.001 + 0.03 * Math.sin(PI * mix(0.02, 0.98, t)) ** 0.6, t * 0.12);
    }),
    16
  );
  const p = rib.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      a = Math.atan2(z, x),
      k = 1 + 0.12 * cos(a * 8);
    p.setX(i, x * k);
    p.setZ(i, z * k);
  }
  rib.computeVertexNormals();
  mesh(g, rib, std(0x5aa35a, 0.55), 0, 0.085, 0);
  const arm = mesh(g, rib, std(0x5aa35a, 0.55), 0.03, 0.13, 0);
  arm.scale.setScalar(0.45);
  arm.rotation.z = -0.6;
  for (let i = 0; i < 5; i++) {
    const pet = mesh(g, sphere(0.01, 10, 8), std(0xff7fb6, 0.5), cos((i / 5) * TAU) * 0.01, 0.208, sin((i / 5) * TAU) * 0.01);
    pet.scale.set(1, 0.5, 1);
  }
  mesh(g, sphere(0.006, 8, 6), std(0xffe45a, 0.5), 0, 0.212, 0);
  return g;
};
B.soda = () => {
  const g = new T.Group();
  const prof = [[0.001, 0], [0.036, 0.0], [0.04, 0.02], [0.04, 0.12], [0.02, 0.17], [0.013, 0.19], [0.013, 0.2], [0.001, 0.2]];
  keep(mesh(g, slathe(prof, 28), phys(0xd6f5e2, 0.02, { transparent: true, opacity: 0.3, clearcoat: 1, side: T.DoubleSide, envMapIntensity: 1.6 })));
  const liq = mesh(g, slathe(prof.map(([r, y]) => [Math.max(0.001, r - 0.004), Math.min(y, 0.15)]), 24), phys(0xff8a1a, 0.1, { transparent: true, opacity: 0.85 }), 0, 0.004, 0);
  liq.userData.liquid = true;
  mesh(g, cyl(0.015, 0.015, 0.018, 18), plastic(0xe83a3a, 0.3), 0, 0.208, 0);
  mesh(g, cyl(0.041, 0.041, 0.045, 28, true), std(0xffffff, 0.5, 0, { side: T.DoubleSide }), 0, 0.08, 0);
  for (let i = 0; i < 8; i++) keep(mesh(g, sphere(0.003, 6, 4), std(0xffffff, 0.2, 0, { transparent: true, opacity: 0.7 }), rr(-0.02, 0.02), rr(0.03, 0.14), rr(-0.02, 0.02), false));
  return g;
};
B.paper = () => {
  const g = new T.Group();
  const m = std(0xffffff, 0.95, 0, { map: tex(fabricCanvas('#fbfbf6'), 1, 1) });
  const r = mesh(g, slathe([[0.018, 0], [0.055, 0], [0.056, 0.005], [0.056, 0.105], [0.055, 0.11], [0.018, 0.11]], 32), m, 0, 0, 0);
  mesh(g, cyl(0.018, 0.018, 0.11, 20, true), std(0xb08a5a, 0.8, 0, { side: T.DoubleSide }), 0, 0.055, 0);
  const sheet = new T.PlaneGeometry(0.1, 0.14, 4, 10);
  const p = sheet.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setZ(i, 0.056 + Math.max(0, -y) * 0.6 + 0.01 * sin(y * 30));
  }
  sheet.computeVertexNormals();
  const s = mesh(g, sheet, std(0xffffff, 0.95, 0, { side: T.DoubleSide }), 0, 0.04, 0);
  return g;
};
B.pillow = () => {
  const g = new T.Group();
  const t = tex(
    canvas(256, 256, (c, w, h) => {
      c.fillStyle = '#bcd7f4';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff6c9';
      for (let y = 0; y < h; y += 42)
        for (let x = (y / 42) % 2 ? 21 : 0; x < w; x += 42) {
          c.beginPath();
          for (let k = 0; k < 10; k++) {
            const a = (k / 10) * TAU - PI / 2,
              rad = k % 2 ? 5 : 11;
            c.lineTo(x + 10 + cos(a) * rad, y + 10 + sin(a) * rad);
          }
          c.fill();
        }
    }),
    1,
    1
  );
  const geo = new T.SphereGeometry(0.1, 32, 20);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const sx = Math.sign(x) * Math.abs(x / 0.1) ** 0.55 * 0.13,
      sz = Math.sign(z) * Math.abs(z / 0.1) ** 0.55 * 0.09;
    const corner = 1 - 0.55 * (Math.abs(sx / 0.13) * Math.abs(sz / 0.09));
    p.setXYZ(i, sx, y * 0.42 * (0.5 + 0.5 * corner), sz);
  }
  geo.computeVertexNormals();
  mesh(g, geo, std(0xffffff, 0.95, 0, { map: t, sheen: 1 }), 0, 0.045, 0);
  return g;
};
B.glove = () => {
  const g = new T.Group();
  const m = rubber(0xff6f8a, 0.3);
  mesh(g, rbox(0.075, 0.09, 0.022, 0.011), m, 0, 0.06, 0);
  for (let i = 0; i < 4; i++) {
    const f = mesh(g, new T.CapsuleGeometry(0.0095, 0.045 + (i === 1 || i === 2 ? 0.01 : 0), 5, 10), m, -0.027 + i * 0.018, 0.13 + (i === 1 || i === 2 ? 0.004 : 0), 0);
    f.rotation.z = (i - 1.5) * -0.08;
  }
  const th = mesh(g, new T.CapsuleGeometry(0.011, 0.035, 5, 10), m, 0.05, 0.075, 0);
  th.rotation.z = -0.8;
  mesh(g, cyl(0.04, 0.036, 0.05, 20), m, 0, 0.0, 0).scale.z = 0.32;
  return g;
};
B.beachball = () => {
  const g = new T.Group();
  const geo = new T.SphereGeometry(0.08, 36, 24);
  const cols = [0xff4a4a, 0xffffff, 0x3a8df0, 0xffffff, 0xffd22a, 0xffffff];
  const col = [];
  const p = geo.attributes.position;
  const c = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const y = p.getY(i) / 0.08;
    c.setHex(Math.abs(y) > 0.93 ? 0xffffff : cols[Math.floor(((a + PI) / TAU) * 6) % 6]);
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  mesh(g, geo, phys(0xffffff, 0.22, { clearcoat: 0.8, vertexColors: true }), 0, 0.08, 0);
  return g;
};

// id, model, resting pose, washing properties
const ITEM_DEFS = [
  ['tshirt', { lay: true, h: 0.15, soft: 1, absorb: 1, ok: 1 }],
  ['sock', { lay: true, h: 0.1, soft: 1, absorb: 1, ok: 1 }],
  ['towel', { lay: true, h: 0.2, soft: 1, absorb: 1, ok: 1 }],
  ['duck', { h: 0.2, float: 1 }],
  ['crayonR', { lay: true, h: 0.1, dye: 0xe8332e, s: 1, special: 'stub' }],
  ['crayonB', { lay: true, h: 0.1, dye: 0x2f6fe0, s: 1, special: 'stub' }],
  ['crayonY', { lay: true, h: 0.1, dye: 0xf5c518, s: 1, special: 'stub' }],
  ['bathbomb', { f: 2.2, dye: 0xff6fae, s: 0.6, consume: 1 }],
  ['soap', { f: 1.8, h: 0.2, special: 'shrink' }],
  ['shampoo', { f: 3, h: 0.5 }],
  ['balloon', { float: 1, h: 0, special: 'pop' }],
  ['sponge', { f: 1, soft: 1, absorb: 0.8, special: 'grow' }],
  ['tennis', { h: 0.7, bounce: 1 }],
  ['teddy', { soft: 1, absorb: 0.8, h: 0.6, special: 'grow' }],
  ['boot', { h: 1.1 }],
  ['clock', { h: 1.6 }],
  ['toycar', { h: 1.0 }],
  ['marbles', { h: 2.0, bounce: 1 }],
  ['bricks', { h: 1.0 }],
  ['ice', { f: -1.8, consume: 1 }],
  ['banana', { lay: false, h: 0.3, dye: 0xd9b43a, s: 0.15, special: 'ripe' }],
  ['pudding', { f: 0.4, dye: 0xc98a3c, s: 0.45, consume: 1 }],
  ['donut', { f: 0.3, h: 0.2, dye: 0xff9cc8, s: 0.3 }],
  ['watermelon', { h: 0.6, dye: 0xff4d6a, s: 0.6 }],
  ['lemon', { f: 0.8, dye: 0xffe14d, s: 0.25 }],
  ['glitter', { h: 0.4, glitter: 1 }],
  ['paint', { lay: true, dye: 0x2fbf5a, s: 1, special: 'squeeze' }],
  ['pan', { lay: true, h: 3.0 }],
  ['dumbbell', { h: 3.2 }],
  ['cactus', { h: 1.4, dye: 0x7a5236, s: 0.35 }],
  ['soda', { f: 3.2, h: 0.5, special: 'empty' }],
  ['paper', { paper: 1, consume: 1 }],
  ['pillow', { soft: 1, absorb: 0.9, h: 0.5, special: 'grow' }],
  ['glove', { lay: true, h: 0.1, special: 'inflate' }],
  ['beachball', { float: 1, bounce: 1, h: 0.3 }],
];

function makeItem(id) {
  const def = ITEM_DEFS.find((d) => d[0] === id)[1];
  const model = B[id]();
  const pivot = new T.Group();
  pivot.add(model);
  // measure the upright model
  const box = new T.Box3().setFromObject(model);
  const size = box.getSize(V3()),
    ctr = box.getCenter(V3());
  model.position.sub(V3(ctr.x, box.min.y, ctr.z));
  const it = {
    id,
    def,
    f: def.f || 0,
    h: def.h || 0,
    dye: def.dye != null ? new T.Color(def.dye) : null,
    s: def.s || 0,
    absorb: def.absorb || (def.soft ? 0.8 : 0.4),
    pivot,
    model,
    size,
    r: Math.max(size.x, size.y, size.z) * 0.5,
    state: 'REST',
    foamed: 0,
    dyed: null,
    buried: false,
  };
  pivot.traverse((o) => {
    if (o.isMesh) {
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      o.castShadow = o.geometry.boundingSphere.radius > 0.016;
      o.material = o.material.clone();
      o.userData.base = o.material.color.clone();
    }
  });
  // lying pose for thin things
  it.rest = new T.Group();
  it.rest.add(pivot);
  if (def.lay) {
    pivot.rotation.x = -PI / 2;
    pivot.position.set(0, size.z * 0.5 + 0.004, size.y * 0.5);
    it.footH = size.z;
  } else it.footH = size.y;
  it.rest.userData.item = it;
  return it;
}
