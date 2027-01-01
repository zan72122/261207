'use strict';
// The laundry corner of a small flat: plank floor, tiled wall, a window,
// the washer's drip tray, a toy chest and an indoor drying pole.
const ROOM = { x0: -2.3, x1: 2.7, z0: -1.5, z1: 2.4 };
const MACHINE_HOME = V3(-0.55, 0.075, -1.1);
const LINE = { y: 1.66, z: -0.9, x0: 0.12, x1: 2.2, slots: 12 };
const RUG = { x: 0.62, z: 0.34, rx: 1.22, rz: 0.7 };

function buildRoom(scene) {
  const room = group(scene);
  // floor
  const wood = tex(woodCanvas(), 2.2, 2.2),
    woodB = tex(woodCanvas(true), 2.2, 2.2, false);
  const fw = ROOM.x1 - ROOM.x0,
    fd = ROOM.z1 - ROOM.z0;
  const floor = mesh(
    room,
    new T.PlaneGeometry(fw, fd),
    std(0xffffff, 0.52, 0, { map: wood, bumpMap: woodB, bumpScale: 0.6, envMapIntensity: 0.55 }),
    (ROOM.x0 + ROOM.x1) / 2,
    0,
    (ROOM.z0 + ROOM.z1) / 2,
    false
  );
  floor.rotation.x = -PI / 2;

  // back wall: tile wainscot, warm plaster above
  const tileM = std(0xffffff, 0.28, 0, {
    map: tex(tileCanvas(), 5, 2.2),
    bumpMap: tex(tileCanvas(true), 5, 2.2, false),
    bumpScale: 1.2,
    envMapIntensity: 0.7,
  });
  const plaster = std(0xf1e6d6, 0.9, 0, { envMapIntensity: 0.4 });
  const wainH = 1.08;
  const backTile = mesh(room, new T.PlaneGeometry(fw, wainH), tileM, (ROOM.x0 + ROOM.x1) / 2, wainH / 2, ROOM.z0, false);
  // plaster with a window opening, made from four panels
  const win = { x0: 0.5, x1: 1.78, y0: 1.08, y1: 2.12 };
  const top = 2.9;
  const pPanel = (x0, x1, y0, y1) =>
    mesh(room, new T.PlaneGeometry(x1 - x0, y1 - y0), plaster, (x0 + x1) / 2, (y0 + y1) / 2, ROOM.z0, false);
  pPanel(ROOM.x0, win.x0, wainH, top);
  pPanel(win.x1, ROOM.x1, wainH, top);
  pPanel(win.x0, win.x1, win.y1, top);
  // dado rail
  const wood2 = std(0xc9a57d, 0.55);
  mesh(room, rbox(fw, 0.05, 0.03, 0.01), wood2, (ROOM.x0 + ROOM.x1) / 2, wainH, ROOM.z0 + 0.012);
  // skirting
  const skirt = std(0xf7f2ea, 0.5);
  mesh(room, rbox(fw, 0.09, 0.02, 0.006), skirt, (ROOM.x0 + ROOM.x1) / 2, 0.045, ROOM.z0 + 0.01);

  // window: sky, frame, sill, mullion
  const sky = mesh(
    room,
    new T.PlaneGeometry(win.x1 - win.x0, win.y1 - win.y0 + 0.02),
    new T.MeshBasicMaterial({ map: tex(skyCanvas()), toneMapped: false }),
    (win.x0 + win.x1) / 2,
    (win.y0 + win.y1) / 2,
    ROOM.z0 - 0.09,
    false
  );
  sky.material.color.setScalar(1.08);
  const frameM = std(0xfaf8f4, 0.35);
  const fwid = 0.05;
  const wx = (win.x0 + win.x1) / 2,
    wy = (win.y0 + win.y1) / 2,
    ww = win.x1 - win.x0,
    wh = win.y1 - win.y0;
  mesh(room, rbox(ww + 0.1, fwid, 0.12, 0.01), frameM, wx, win.y1, ROOM.z0 - 0.03);
  mesh(room, rbox(fwid, wh, 0.12, 0.01), frameM, win.x0, wy, ROOM.z0 - 0.03);
  mesh(room, rbox(fwid, wh, 0.12, 0.01), frameM, win.x1, wy, ROOM.z0 - 0.03);
  mesh(room, rbox(0.035, wh, 0.06, 0.008), frameM, wx, wy, ROOM.z0 - 0.05);
  mesh(room, rbox(ww, 0.03, 0.05, 0.008), frameM, wx, wy + 0.12, ROOM.z0 - 0.05);
  // reveal (inner jambs)
  const reveal = std(0xf3ece2, 0.8);
  mesh(room, new T.BoxGeometry(0.01, wh, 0.09), reveal, win.x0 + 0.005, wy, ROOM.z0 - 0.045, false);
  mesh(room, new T.BoxGeometry(0.01, wh, 0.09), reveal, win.x1 - 0.005, wy, ROOM.z0 - 0.045, false);
  mesh(room, new T.BoxGeometry(ww, 0.01, 0.09), reveal, wx, win.y1 - 0.005, ROOM.z0 - 0.045, false);
  const sill = mesh(room, rbox(ww + 0.2, 0.035, 0.17, 0.012), frameM, wx, win.y0 - 0.01, ROOM.z0 + 0.04);
  // glass
  const glass = new T.Mesh(
    new T.PlaneGeometry(ww, wh),
    phys(0xffffff, 0.04, { transparent: true, opacity: 0.12, envMapIntensity: 1.6, depthWrite: false })
  );
  put(room, glass, wx, wy, ROOM.z0 - 0.06);
  // small potted herb and a cup on the sill
  const pot = mesh(room, slathe([[0.0, 0], [0.055, 0.0], [0.065, 0.09], [0.072, 0.1], [0.0, 0.1]], 20), std(0xd98c63, 0.8), wx - 0.42, win.y0 + 0.008, ROOM.z0 + 0.04);
  const leafM = std(0x5d9a4a, 0.6, 0, { side: T.DoubleSide });
  for (let i = 0; i < 9; i++) {
    const l = mesh(pot, sphere(0.03, 10, 8), leafM, rr(-0.03, 0.03), 0.13 + rr(0, 0.07), rr(-0.03, 0.03));
    l.scale.set(1, 0.35, 0.6);
    l.rotation.set(rr(-0.6, 0.6), rr(0, TAU), rr(-0.6, 0.6));
  }
  const cup = mesh(room, cyl(0.035, 0.03, 0.07, 20), std(0x7fb6c9, 0.3), wx + 0.45, win.y0 + 0.042, ROOM.z0 + 0.05);
  mesh(cup, new T.TorusGeometry(0.022, 0.006, 8, 16, PI), std(0x7fb6c9, 0.3), 0.04, 0, 0).rotation.z = -PI / 2;

  // curtains, gathered cloth with real folds
  const curtainM = std(0xffffff, 0.92, 0, {
    map: tex(fabricCanvas('#f6e6d4'), 3, 3),
    side: T.DoubleSide,
  });
  const curtain = (x, flip) => {
    const g = new T.PlaneGeometry(0.42, 1.34, 30, 20);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / 0.42 + 0.5,
        v = p.getY(i) / 1.34 + 0.5;
      const gather = mix(0.35, 1, 1 - v * 0.9);
      p.setX(i, (u - 0.5) * 0.42 * gather * (flip ? -1 : 1));
      p.setZ(i, sin(u * 14 + v * 0.3) * 0.022 * (0.6 + 0.4 * v));
    }
    g.computeVertexNormals();
    const o = mesh(room, g, curtainM, x, 1.5, ROOM.z0 + 0.1);
    o.castShadow = false;
    return o;
  };
  curtain(win.x0 - 0.06, false);
  curtain(win.x1 + 0.06, true);
  const rail = mesh(room, cyl(0.012, 0.012, ww + 0.7, 12), std(0xcfb38a, 0.35, 0.6), wx, 2.2, ROOM.z0 + 0.1);
  rail.rotation.z = PI / 2;

  // left wall
  const lw = mesh(room, new T.PlaneGeometry(fd, top), plaster, ROOM.x0, top / 2, (ROOM.z0 + ROOM.z1) / 2, false);
  lw.rotation.y = PI / 2;
  const lwTile = mesh(room, new T.PlaneGeometry(fd, wainH), tileM, ROOM.x0 + 0.002, wainH / 2, (ROOM.z0 + ROOM.z1) / 2, false);
  lwTile.rotation.y = PI / 2;
  const lskirt = mesh(room, rbox(0.02, 0.09, fd, 0.006), skirt, ROOM.x0 + 0.01, 0.045, (ROOM.z0 + ROOM.z1) / 2);
  const lrail = mesh(room, rbox(0.03, 0.05, fd, 0.01), wood2, ROOM.x0 + 0.012, wainH, (ROOM.z0 + ROOM.z1) / 2);
  // right wall with a door frame
  const rw = mesh(room, new T.PlaneGeometry(fd, top), plaster, ROOM.x1, top / 2, (ROOM.z0 + ROOM.z1) / 2, false);
  rw.rotation.y = -PI / 2;

  // drip tray under the washer
  const tray = group(room, MACHINE_HOME.x, 0, MACHINE_HOME.z);
  const trayM = phys(0xf4f4f1, 0.35, { clearcoat: 0.3 });
  mesh(tray, rbox(0.78, 0.03, 0.72, 0.012), trayM, 0, 0.015, 0);
  mesh(tray, rbox(0.78, 0.075, 0.04, 0.015), trayM, 0, 0.04, 0.34);
  mesh(tray, rbox(0.78, 0.075, 0.04, 0.015), trayM, 0, 0.04, -0.34);
  mesh(tray, rbox(0.04, 0.075, 0.72, 0.015), trayM, 0.37, 0.04, 0);
  mesh(tray, rbox(0.04, 0.075, 0.72, 0.015), trayM, -0.37, 0.04, 0);
  contactShadow(tray, 1.0, 0.95, 0.35, 0.003);
  // foot pads the machine stands on
  for (const [x, z] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]])
    mesh(tray, cyl(0.035, 0.04, 0.05, 16), std(0xe8e6df, 0.6), x, 0.05, z);

  // tap and hose on the wall
  const chrome = std(0xffffff, 0.12, 1, { envMapIntensity: 1.3 });
  const tap = group(room, MACHINE_HOME.x - 0.2, 1.18, ROOM.z0);
  mesh(tap, cyl(0.03, 0.03, 0.03, 20), chrome, 0, 0, 0.015).rotation.x = PI / 2;
  mesh(tap, cyl(0.016, 0.016, 0.09, 14), chrome, 0, 0, 0.07).rotation.x = PI / 2;
  mesh(tap, cyl(0.018, 0.016, 0.05, 14), chrome, 0, -0.03, 0.1);
  const handle = mesh(tap, cyl(0.008, 0.008, 0.06, 10), std(0x3d7ad9, 0.35), 0, 0.03, 0.07);
  handle.rotation.z = PI / 2;
  mesh(tap, sphere(0.02, 14, 10), chrome, 0, 0.01, 0.07);
  // outlet box
  const outlet = group(room, MACHINE_HOME.x + 0.34, 1.0, ROOM.z0);
  mesh(outlet, rbox(0.08, 0.12, 0.015, 0.005), std(0xf5f3ef, 0.4), 0, 0, 0.008);
  for (const dy of [-0.025, 0.025]) {
    mesh(outlet, new T.BoxGeometry(0.006, 0.014, 0.004), std(0x333333, 0.5), -0.01, dy, 0.016, false);
    mesh(outlet, new T.BoxGeometry(0.006, 0.014, 0.004), std(0x333333, 0.5), 0.01, dy, 0.016, false);
  }

  // shelf above the washer with detergents
  const shelf = group(room, MACHINE_HOME.x, 1.56, ROOM.z0 + 0.13);
  mesh(shelf, rbox(0.95, 0.03, 0.24, 0.008), std(0xd9b68c, 0.55), 0, 0, 0);
  for (const x of [-0.38, 0.38]) mesh(shelf, rbox(0.02, 0.12, 0.2, 0.004), std(0xbfa07a, 0.5), x, -0.07, -0.01);
  const bottle = (x, c, h, r) => {
    const b = group(shelf, x, 0.015, 0);
    mesh(b, slathe([[0.001, 0], [r, 0.0], [r * 1.04, h * 0.2], [r, h * 0.78], [r * 0.45, h * 0.92], [r * 0.32, h], [0.001, h]], 24), phys(c, 0.3, { clearcoat: 0.5 }));
    mesh(b, cyl(r * 0.36, r * 0.36, h * 0.12, 16), std(0xffffff, 0.4), 0, h + h * 0.05, 0);
    mesh(b, cyl(r * 1.02, r * 1.02, h * 0.3, 24, true), std(0xffffff, 0.6, 0, { side: T.DoubleSide }), 0, h * 0.5, 0);
    return b;
  };
  bottle(-0.28, 0x5aa9e6, 0.2, 0.05);
  bottle(-0.15, 0xf3a1c1, 0.16, 0.045);
  bottle(0.24, 0x8ed081, 0.18, 0.05);
  const box = mesh(shelf, rbox(0.14, 0.12, 0.09, 0.006), std(0xf6d16a, 0.6), 0.04, 0.075, 0);
  mesh(box, new T.BoxGeometry(0.1, 0.05, 0.002), std(0xffffff, 0.6), 0, 0, 0.046, false);
  // folded towels
  const towelCols = [0xbfe0d4, 0xf6d0c0, 0xfff5e6];
  towelCols.forEach((c, i) => mesh(shelf, rbox(0.18, 0.04, 0.16, 0.018), std(c, 0.95, 0, { map: tex(fabricCanvas('#ffffff'), 2, 2) }), -0.55 + 0.0, 0.035 + i * 0.042, 0.0));

  // laundry basket beside the washer
  const basket = group(room, -1.52, 0, -1.08);
  const wicker = std(0xcda56d, 0.8, 0, {
    map: tex(
      canvas(256, 128, (g, w, h) => {
        g.fillStyle = '#b98c52';
        g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 8)
          for (let x = 0; x < w; x += 16) {
            g.fillStyle = (x / 16 + y / 8) % 2 ? '#e2bf88' : '#c99a5e';
            g.beginPath();
            g.ellipse(x + 8, y + 4, 8, 3.5, 0, 0, TAU);
            g.fill();
          }
      }),
      4,
      2
    ),
    side: T.DoubleSide,
  });
  mesh(basket, slathe([[0.001, 0], [0.2, 0], [0.24, 0.1], [0.26, 0.3], [0.265, 0.32]], 30), wicker);
  mesh(basket, new T.TorusGeometry(0.265, 0.014, 10, 40), std(0xa87c48, 0.7), 0, 0.32, 0).rotation.x = PI / 2;
  const clothes = [0x8fb3de, 0xf1c2cf, 0xffffff, 0xf4de8e];
  clothes.forEach((c, i) => {
    const o = mesh(basket, sphere(0.12, 16, 12), std(c, 0.95), rr(-0.08, 0.08), 0.29 + i * 0.012, rr(-0.08, 0.08));
    o.scale.set(1.1, 0.45, 0.8);
    o.rotation.y = rr(0, TAU);
  });
  contactShadow(basket, 0.75, 0.75, 0.4);

  // rug in front of the washer where the toys are laid out
  const rug = mesh(
    room,
    new T.CircleGeometry(1, 64),
    std(0xffffff, 0.98, 0, { map: tex(rugCanvas(), 1, 1) }),
    RUG.x,
    0.004,
    RUG.z,
    false
  );
  rug.rotation.x = -PI / 2;
  rug.scale.set(RUG.rx, RUG.rz, 1);
  const fringe = mesh(room, new T.TorusGeometry(1, 0.012, 6, 90), std(0xe9d7b6, 0.95), RUG.x, 0.007, RUG.z, false);
  fringe.rotation.x = -PI / 2;
  fringe.scale.set(RUG.rx, RUG.rz, 1);

  // toy chest on the right, the lid propped open
  const chest = group(room, 1.98, 0, 0.62);
  chest.rotation.y = -0.5;
  const chestM = std(0x9fd0c4, 0.55);
  const chestTrim = std(0xf4e7c7, 0.5);
  mesh(chest, rbox(0.56, 0.36, 0.4, 0.025), chestM, 0, 0.18, 0);
  mesh(chest, rbox(0.58, 0.04, 0.42, 0.015), chestTrim, 0, 0.36, 0);
  mesh(chest, rbox(0.52, 0.02, 0.36, 0.008), std(0x5f8f86, 0.8), 0, 0.371, 0, false);
  const lidPivot = group(chest, 0, 0.37, -0.2);
  const lid = mesh(lidPivot, rbox(0.58, 0.05, 0.42, 0.02), chestM, 0, 0.025, 0.21);
  lidPivot.rotation.x = -1.95;
  for (const x of [-0.18, 0.18]) mesh(chest, sphere(0.03, 14, 10), chestTrim, x, 0.2, 0.205).scale.z = 0.4;
  const star = mesh(chest, new T.CircleGeometry(0.07, 5), std(0xffd36e, 0.4), 0, 0.2, 0.202, false);
  star.rotation.z = PI / 2;
  contactShadow(chest, 0.9, 0.7, 0.4);

  // plant in the corner
  const plant = group(room, 2.32, 0, -1.18);
  mesh(plant, slathe([[0.001, 0], [0.13, 0], [0.16, 0.28], [0.17, 0.3], [0.001, 0.3]], 24), std(0xf3efe6, 0.5));
  mesh(plant, cyl(0.15, 0.15, 0.01, 24), std(0x5b4030, 0.95), 0, 0.29, 0);
  const leaf2 = std(0x4f8f45, 0.55, 0, { side: T.DoubleSide });
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + rr(-0.2, 0.2),
      h = rr(0.45, 0.95);
    const stem = mesh(plant, tube([[0, 0.29, 0], [cos(a) * 0.06, 0.29 + h * 0.5, sin(a) * 0.06], [cos(a) * 0.16, 0.29 + h, sin(a) * 0.16]], 0.006, 12, 5), std(0x6f9a4a, 0.7));
    const l = mesh(plant, sphere(0.09, 14, 8), leaf2, cos(a) * 0.19, 0.29 + h + 0.02, sin(a) * 0.19);
    l.scale.set(1, 0.1, 0.55);
    l.rotation.set(rr(-0.4, 0.4), -a, rr(-0.6, -0.2));
  }
  contactShadow(plant, 0.6, 0.6, 0.35);

  // the indoor drying pole hangs from two ceiling posts
  const line = group(room);
  const pole = mesh(line, cyl(0.016, 0.016, LINE.x1 - LINE.x0 + 0.3, 20), std(0xdddddd, 0.2, 0.9, { envMapIntensity: 1.2 }), (LINE.x0 + LINE.x1) / 2, LINE.y, LINE.z);
  pole.rotation.z = PI / 2;
  for (const x of [LINE.x0 - 0.05, LINE.x1 + 0.05]) {
    mesh(line, cyl(0.01, 0.01, 1.1, 10), std(0xdddddd, 0.25, 0.9), x, LINE.y + 0.55, LINE.z);
    mesh(line, cyl(0.03, 0.03, 0.02, 16), std(0xeeeeee, 0.4), x, 2.89, LINE.z);
    mesh(line, new T.TorusGeometry(0.03, 0.008, 8, 20), std(0xdddddd, 0.25, 0.9), x, LINE.y, LINE.z).rotation.y = PI / 2;
  }
  return { room, floor, sky, lid: lidPivot, chest };
}

// positions along the drying pole
function slotPos(i) {
  return V3(mix(LINE.x0 + 0.08, LINE.x1 - 0.08, i / (LINE.slots - 1)), LINE.y, LINE.z);
}
