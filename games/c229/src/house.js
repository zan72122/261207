// c229 — the dollhouse: 3 cut-away rooms (kitchen / genkan / living) and the 6 mischief targets.
'use strict';

const HOUSE = (() => {
  const { mat, roundBox, sphere, cyl, box, torus, mesh, group } = KIT;
  const ROOM_W = 11,
    ROOM_D = 7,
    WALL_H = 3.3;
  const CX = [-11, 0, 11]; // room centres along x
  const BACK = -ROOM_D / 2;

  const C = {
    papa: 0x3d7be0,
    mama: 0xef6a9a,
    nee: 0xf2a20c,
    wood: 0xd8a56a,
    wood2: 0xc99557,
    white: 0xfbf8f2,
    cream: 0xfff1d6,
  };

  function planks(parent, cx, w, d, c1, c2) {
    const n = 10;
    for (let i = 0; i < n; i++) {
      const pw = w / n;
      mesh(box(pw - 0.02, 0.1, d), mat(i % 2 ? c1 : c2, { rough: 0.85 }), parent, cx - w / 2 + pw * (i + 0.5), -0.05, 0, {
        cast: false,
      });
    }
  }

  function windowOn(parent, x, y, z, w, h) {
    const g = group(parent, x, y, z);
    mesh(roundBox(w + 0.22, h + 0.22, 0.12, 0.05), mat(C.white), g, 0, 0, 0);
    mesh(box(w, h, 0.04), mat(0xa9dcff, { rough: 0.2, emissive: 0x8fcfff, ei: 0.35 }), g, 0, 0, 0.05, { cast: false });
    mesh(box(0.06, h, 0.06), mat(C.white), g, 0, 0, 0.08);
    mesh(box(w, 0.06, 0.06), mat(C.white), g, 0, 0, 0.08);
    // little cloud outside
    mesh(sphere(0.16), mat(0xffffff, { emissive: 0xffffff, ei: 0.3 }), g, -w * 0.22, h * 0.18, 0.04, { s: [1.4, 0.8, 0.2], cast: false });
    return g;
  }

  function wallWithDoor(parent, x, doorZ0, doorZ1, color) {
    // partition along z at given x with a doorway gap [doorZ0, doorZ1]
    const t = 0.22;
    const a0 = BACK,
      a1 = doorZ0,
      b0 = doorZ1,
      b1 = ROOM_D / 2 - 0.2;
    mesh(box(t, WALL_H, a1 - a0), mat(color), parent, x, WALL_H / 2, (a0 + a1) / 2);
    if (b1 > b0) mesh(box(t, WALL_H, b1 - b0), mat(color), parent, x, WALL_H / 2, (b0 + b1) / 2);
    mesh(box(t, WALL_H - 2.45, doorZ1 - doorZ0), mat(color), parent, x, 2.45 + (WALL_H - 2.45) / 2, (doorZ0 + doorZ1) / 2);
    mesh(box(t + 0.06, 0.08, doorZ1 - doorZ0 + 0.1), mat(C.white), parent, x, 2.45, (doorZ0 + doorZ1) / 2);
  }

  function build(scene) {
    const H = { rooms: [], targets: {}, decor: {} };
    const root = group(scene);

    // outdoor ground, path, trees, fence
    mesh(new T.CircleGeometry(60, 48), mat(0x9fd67a, { rough: 1 }), root, 0, -0.11, 4, { rx: -Math.PI / 2, cast: false });
    mesh(box(4, 0.04, 14), mat(0xe8d6b0, { rough: 1 }), root, 0, -0.08, 11, { cast: false });
    for (const [x, z, s] of [
      [-21, -2, 1.2],
      [-19, 6, 0.9],
      [20, -1, 1.1],
      [22, 7, 1.3],
      [-14, 12, 0.8],
      [15, 13, 1],
    ]) {
      const tr = group(root, x, 0, z);
      mesh(cyl(0.18 * s, 0.24 * s, 1.4 * s), mat(0x9a6a3e), tr, 0, 0.7 * s, 0);
      mesh(sphere(1.1 * s), mat(0x6cc067, { rough: 0.9 }), tr, 0, 2.0 * s, 0);
      mesh(sphere(0.8 * s), mat(0x7fd277, { rough: 0.9 }), tr, 0.5 * s, 2.6 * s, 0.2);
    }
    for (let i = -16; i <= 16; i += 1.0) {
      if (Math.abs(i) < 2.2) continue;
      mesh(roundBox(0.14, 0.7, 0.08, 0.03, 2), mat(C.white), root, i, 0.35, 7.6);
    }
    mesh(box(14, 0.06, 0.06), mat(C.white), root, -9.1, 0.55, 7.6);
    mesh(box(14, 0.06, 0.06), mat(C.white), root, 9.1, 0.55, 7.6);

    // house base + outer walls
    const fullW = ROOM_W * 3;
    mesh(box(fullW + 0.6, 0.3, ROOM_D + 0.4), mat(0xe7dccb), root, 0, -0.26, 0, { cast: false });
    mesh(box(fullW + 0.6, WALL_H + 0.2, 0.3), mat(0xf3e2c4), root, 0, WALL_H / 2 - 0.05, BACK - 0.15);
    mesh(box(0.3, WALL_H + 0.2, ROOM_D + 0.4), mat(0xf3e2c4), root, -fullW / 2 - 0.15, WALL_H / 2 - 0.05, 0);
    mesh(box(0.3, WALL_H + 0.2, ROOM_D + 0.4), mat(0xf3e2c4), root, fullW / 2 + 0.15, WALL_H / 2 - 0.05, 0);
    // roof trim (eaves along the top, a red band)
    mesh(box(fullW + 1.0, 0.25, 0.9), mat(0xe86a4f), root, 0, WALL_H + 0.12, BACK - 0.1);
    mesh(box(0.9, 0.25, ROOM_D + 0.8), mat(0xe86a4f), root, -fullW / 2 - 0.1, WALL_H + 0.12, 0);
    mesh(box(0.9, 0.25, ROOM_D + 0.8), mat(0xe86a4f), root, fullW / 2 + 0.1, WALL_H + 0.12, 0);

    const wallColors = [0xcdeedd, 0xf8e6c6, 0xffd8c8];
    const floorColors = [
      [0xe9c79a, 0xdcb688],
      [0xd8a56a, 0xc99557],
      [0xe2b37c, 0xd5a36b],
    ];
    for (let r = 0; r < 3; r++) {
      const cx = CX[r];
      const room = group(root, 0, 0, 0);
      H.rooms.push(room);
      const fl = group(room, 0, 0, 0);
      planks(fl, cx, ROOM_W, ROOM_D, floorColors[r][0], floorColors[r][1]);
      // wallpaper on back wall + skirting
      mesh(box(ROOM_W - 0.1, WALL_H, 0.05), mat(wallColors[r], { rough: 0.95 }), room, cx, WALL_H / 2, BACK + 0.03, { cast: false });
      mesh(box(ROOM_W - 0.1, 0.16, 0.08), mat(C.white), room, cx, 0.08, BACK + 0.07);
      // polka dots on wallpaper
      for (let i = 0; i < 14; i++) {
        const px = cx - ROOM_W / 2 + 0.6 + ((i * 0.79) % (ROOM_W - 1.2));
        const py = 1.2 + ((i * 1.37) % 1.8);
        mesh(cyl(0.07, 0.07, 0.02, 12), mat(0xffffff, { rough: 1 }), room, px, py, BACK + 0.07, { rx: Math.PI / 2, cast: false });
      }
    }
    wallWithDoor(root, -ROOM_W / 2, 0.4, 2.5, 0xf3e2c4);
    wallWithDoor(root, ROOM_W / 2, 0.4, 2.5, 0xf3e2c4);

    kitchen(H, CX[0]);
    genkan(H, CX[1]);
    living(H, CX[2]);
    H.root = root;
    return H;

    // ------------------------------------------------------------------ rooms
    function kitchen(H, cx) {
      const room = H.rooms[0];
      windowOn(room, cx + 0.3, 2.15, BACK + 0.09, 1.8, 1.0);
      // counter along back wall
      const cz = BACK + 0.55;
      mesh(roundBox(6.0, 0.9, 1.0, 0.04), mat(0xffffff), room, cx - 1.8, 0.45, cz);
      mesh(box(6.1, 0.07, 1.08), mat(0xb7c9d6, { rough: 0.4 }), room, cx - 1.8, 0.93, cz);
      for (let i = 0; i < 5; i++) {
        mesh(box(1.05, 0.7, 0.03), mat(0xbfe8d8), room, cx - 4.3 + i * 1.22, 0.45, cz + 0.51);
        mesh(roundBox(0.3, 0.06, 0.06, 0.02, 2), mat(0x8a99a8, { metal: 0.4, rough: 0.3 }), room, cx - 4.3 + i * 1.22, 0.68, cz + 0.55);
      }
      // stove + pot
      mesh(box(1.1, 0.04, 0.8), mat(0x3b3b44), room, cx - 3.3, 0.98, cz);
      mesh(torus(0.22, 0.03, Math.PI * 2, 8, 20), mat(0x55556a), room, cx - 3.3, 1.0, cz, { rx: Math.PI / 2 });
      const pot = group(room, cx - 3.3, 1.0, cz);
      mesh(cyl(0.34, 0.3, 0.42, 24), mat(0xe25b4a, { rough: 0.45 }), pot, 0, 0.21, 0);
      mesh(cyl(0.3, 0.3, 0.02, 24), mat(0xf4c46a), pot, 0, 0.4, 0, { cast: false });
      mesh(box(0.22, 0.05, 0.06), mat(0x3b3b44), pot, 0.42, 0.33, 0);
      mesh(box(0.22, 0.05, 0.06), mat(0x3b3b44), pot, -0.42, 0.33, 0);
      const ladle = group(pot, 0.1, 0.4, 0.05);
      mesh(cyl(0.02, 0.02, 0.6, 8), mat(0xd9b27c), ladle, 0, 0.25, 0, { rz: 0.3 });
      H.decor.pot = pot;
      // fridge
      const fr = group(room, cx - 4.7, 0, cz + 0.1);
      mesh(roundBox(1.0, 2.3, 0.9, 0.1), mat(0xf7fbff, { rough: 0.35 }), fr, 0, 1.15, 0);
      mesh(box(0.92, 0.02, 0.02), mat(0xc4d1dc), fr, 0, 1.45, 0.46);
      mesh(roundBox(0.06, 0.4, 0.06, 0.02, 2), mat(0x9aa8b4, { metal: 0.3 }), fr, 0.35, 1.8, 0.48);
      mesh(roundBox(0.06, 0.4, 0.06, 0.02, 2), mat(0x9aa8b4, { metal: 0.3 }), fr, 0.35, 1.05, 0.48);
      mesh(sphere(0.07), mat(C.mama), fr, -0.2, 1.9, 0.46, { s: [1, 1, 0.4] });
      mesh(sphere(0.07), mat(C.nee), fr, 0.0, 1.75, 0.46, { s: [1, 1, 0.4] });
      // shelf with plates
      mesh(box(1.8, 0.06, 0.35), mat(C.wood2), room, cx - 2.0, 2.2, BACK + 0.22);
      for (let i = 0; i < 4; i++) mesh(cyl(0.16, 0.16, 0.03, 16), mat([C.papa, C.mama, C.nee, 0x7fd277][i]), room, cx - 2.6 + i * 0.4, 2.36, BACK + 0.2, { rx: Math.PI / 2 - 0.2 });
      // hanging pan
      mesh(cyl(0.22, 0.22, 0.04, 18), mat(0x4a4a55, { metal: 0.4 }), room, cx + 2.2, 2.0, BACK + 0.12, { rx: Math.PI / 2 });

      // ---- target: salt & sugar (two jars on the counter)
      const jarY = 0.965;
      const saltP = new T.Vector3(cx - 1.85, jarY, cz - 0.05);
      const sugarP = new T.Vector3(cx - 1.3, jarY, cz - 0.05);
      const salt = jar(room, saltP, 0x5aa9f0, 'salt');
      const sugar = jar(room, sugarP, 0xff8fb8, 'sugar');
      H.targets.salt = {
        id: 'salt',
        room: 0,
        meshes: [salt, sugar],
        home: [saltP.clone(), sugarP.clone()],
        plane: { y: jarY },
        bounds: { x0: cx - 2.6, x1: cx + 1.0, z0: cz - 0.3, z1: cz + 0.35 },
        anchors: () => [salt.position.clone().add(new T.Vector3(0, 0.25, 0)), sugar.position.clone().add(new T.Vector3(0, 0.25, 0))],
        useSpot: new T.Vector3(cx - 1.85, 0, cz + 1.05),
        useFace: Math.PI, // facing the wall
      };
      // ---- table + mugs
      const tb = group(room, cx + 2.0, 0, 0.4);
      mesh(roundBox(2.8, 0.1, 1.6, 0.04), mat(C.wood), tb, 0, 0.78, 0);
      for (const [lx, lz] of [
        [-1.25, -0.65],
        [1.25, -0.65],
        [-1.25, 0.65],
        [1.25, 0.65],
      ])
        mesh(cyl(0.05, 0.05, 0.75, 10), mat(C.wood2), tb, lx, 0.37, lz);
      mesh(box(1.1, 0.012, 0.7), mat(0xffffff, { rough: 1 }), tb, -0.6, 0.835, 0.15, { cast: false });
      // chairs
      for (const [x, z] of [
        [0.45, -1.15],
        [1.05, -1.15],
      ]) {
        const ch = group(tb, x, 0, z);
        mesh(roundBox(0.55, 0.06, 0.5, 0.02), mat(C.wood2), ch, 0, 0.46, 0);
        mesh(roundBox(0.55, 0.6, 0.06, 0.02), mat(C.wood2), ch, 0, 0.78, -0.24);
        for (const [a, b] of [
          [-0.22, -0.2],
          [0.22, -0.2],
          [-0.22, 0.2],
          [0.22, 0.2],
        ])
          mesh(cyl(0.03, 0.03, 0.45, 8), mat(C.wood2), ch, a, 0.22, b);
      }
      const mugY = 0.83;
      const mugP = new T.Vector3(cx + 1.2, mugY, -0.12);
      const mugM = mug(room, mugP, C.papa);
      mug(room, new T.Vector3(cx + 2.4, mugY, 0.25), C.mama);
      mug(room, new T.Vector3(cx + 3.0, mugY, 0.8), C.nee).scale.setScalar(0.8);
      // fruit bowl
      mesh(new T.SphereGeometry(0.3, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0xffffff, { side: T.DoubleSide }), room, cx + 2.0, 1.12, 0.6);
      mesh(sphere(0.12), mat(0xff6b5a), room, cx + 1.92, 0.96, 0.6);
      mesh(sphere(0.11), mat(0xffd34d), room, cx + 2.1, 0.96, 0.66);
      H.targets.mug = {
        id: 'mug',
        room: 0,
        meshes: [mugM],
        home: [mugP.clone()],
        plane: { y: mugY },
        bounds: { x0: cx + 0.75, x1: cx + 3.3, z0: -0.3, z1: 1.1 },
        anchors: () => [mugM.position.clone().add(new T.Vector3(0, 0.15, 0))],
        useSpot: new T.Vector3(cx + 1.2, 0, -0.78),
        useFace: 0,
      };
    }

    function genkan(H, cx) {
      const room = H.rooms[1];
      // tataki (tiled lower area) + step edge
      mesh(box(5.2, 0.04, 2.2), mat(0xb9b2aa, { rough: 0.95 }), room, cx, 0.02, BACK + 1.1, { cast: false });
      for (let i = 0; i < 6; i++) mesh(box(0.02, 0.045, 2.2), mat(0xa39b92), room, cx - 2.6 + i * 1.04, 0.025, BACK + 1.1, { cast: false });
      mesh(box(5.4, 0.08, 0.16), mat(0x9c6b3c), room, cx, 0.04, BACK + 2.25, { cast: false });
      // front door
      const door = group(room, cx, 0, BACK + 0.08);
      mesh(roundBox(1.5, 2.5, 0.14, 0.04), mat(0x9c6b3c), door, 0, 1.25, 0);
      mesh(roundBox(1.25, 2.25, 0.05, 0.03), mat(0xb27c49), door, 0, 1.2, 0.08);
      mesh(sphere(0.07), mat(0xf2c94c, { metal: 0.5, rough: 0.3 }), door, 0.48, 1.15, 0.14);
      mesh(cyl(0.2, 0.2, 0.04, 20), mat(0xbde6ff, { emissive: 0x9fd8ff, ei: 0.4 }), door, 0, 1.95, 0.1, { rx: Math.PI / 2 });
      // shoe rack
      const rack = group(room, cx - 3.9, 0, BACK + 0.6);
      mesh(roundBox(1.4, 1.1, 0.8, 0.04), mat(0xe5c79e), rack, 0, 0.55, 0);
      mesh(box(1.3, 0.02, 0.02), mat(0xb89a72), rack, 0, 0.55, 0.41);
      mesh(sphere(0.25), mat(0x7fd277), rack, 0.1, 1.35, 0);
      mesh(cyl(0.16, 0.12, 0.25, 14), mat(0xd87b55), rack, 0.1, 1.15, 0);
      // umbrella stand
      const um = group(room, cx - 2.3, 0, BACK + 0.4);
      mesh(cyl(0.2, 0.18, 0.6, 16), mat(0x5aa9f0), um, 0, 0.3, 0);
      mesh(cyl(0.025, 0.025, 1.0, 8), mat(0xef6a9a), um, 0.05, 0.75, 0, { rz: 0.1 });
      mesh(torus(0.07, 0.02, Math.PI, 6, 10), mat(0xef6a9a), um, 0.17, 1.24, 0, { rz: 0.1 });
      // mat
      mesh(roundBox(1.6, 0.03, 0.9, 0.01, 2), mat(0x7fc8a9, { rough: 1 }), room, cx, 0.03, BACK + 2.9, { cast: false });
      // decor shoes (papa black, mama beige)
      shoePair(room, cx + 0.9, BACK + 1.35, 0x3a3a46, 1.15);
      shoePair(room, cx + 1.7, BACK + 1.45, 0xd9b58c, 0.95);
      // ---- target: sister's red shoes (left / right)
      const sp = new T.Vector3(cx - 0.9, 0.05, BACK + 1.5);
      const L = shoe(room, 0xf0473e, -1);
      const R = shoe(room, 0xf0473e, 1);
      L.position.set(sp.x - 0.16, sp.y, sp.z);
      R.position.set(sp.x + 0.16, sp.y, sp.z);
      L.rotation.y = 0.12;
      R.rotation.y = -0.12;
      H.targets.shoes = {
        id: 'shoes',
        room: 1,
        meshes: [L, R],
        home: [L.position.clone(), R.position.clone()],
        plane: { y: 0.05 },
        bounds: { x0: cx - 2.5, x1: cx + 2.5, z0: BACK + 0.25, z1: BACK + 2.1 },
        anchors: () => [L.position.clone().add(new T.Vector3(0, 0.1, 0)), R.position.clone().add(new T.Vector3(0, 0.1, 0))],
        useSpot: new T.Vector3(sp.x, 0, sp.z),
        useFace: Math.PI,
      };
      // ---- coat on a hook with two pockets, key in the right pocket
      const hookX = cx + 2.9;
      mesh(box(1.3, 0.12, 0.12), mat(0x9c6b3c), room, hookX, 2.35, BACK + 0.12);
      mesh(cyl(0.03, 0.03, 0.2, 8), mat(0xf2c94c, { metal: 0.5 }), room, hookX, 2.3, BACK + 0.22, { rx: Math.PI / 2 });
      const coat = group(room, hookX, 0, BACK + 0.32);
      mesh(roundBox(1.0, 1.25, 0.26, 0.1), mat(0x34507a), coat, 0, 1.6, 0);
      mesh(roundBox(0.5, 0.32, 0.22, 0.08), mat(0x34507a), coat, 0, 2.23, -0.02);
      mesh(cyl(0.07, 0.07, 1.0, 10), mat(0x34507a), coat, -0.55, 1.62, 0, { rz: 0.05 });
      mesh(cyl(0.07, 0.07, 1.0, 10), mat(0x34507a), coat, 0.55, 1.62, 0, { rz: -0.05 });
      for (let i = 0; i < 3; i++) mesh(sphere(0.035), mat(0xf2c94c), coat, 0, 1.95 - i * 0.28, 0.14);
      const pocketY = 1.22,
        pocketZ = BACK + 0.32 + 0.15;
      const pocketR = new T.Vector3(hookX + 0.28, pocketY, pocketZ);
      const pocketL = new T.Vector3(hookX - 0.28, pocketY, pocketZ);
      mesh(roundBox(0.34, 0.28, 0.06, 0.03, 2), mat(0x4f6e9c), room, pocketR.x, pocketR.y - 0.08, pocketZ);
      mesh(roundBox(0.34, 0.28, 0.06, 0.03, 2), mat(0x4f6e9c), room, pocketL.x, pocketL.y - 0.08, pocketZ);
      const keyM = keyMesh(room);
      keyM.position.copy(pocketR).add(new T.Vector3(0, 0.1, 0.035));
      H.targets.key = {
        id: 'key',
        room: 1,
        meshes: [keyM],
        home: [keyM.position.clone()],
        pockets: [pocketL.clone().add(new T.Vector3(0, 0.1, 0.035)), pocketR.clone().add(new T.Vector3(0, 0.1, 0.035))],
        plane: { z: pocketZ + 0.035 },
        bounds: { x0: cx + 0.8, x1: cx + 4.6, y0: 0.05, y1: 2.4 },
        anchors: () => [keyM.position.clone()],
        useSpot: new T.Vector3(hookX, 0, BACK + 1.25),
        useFace: Math.PI,
      };
    }

    function living(H, cx) {
      const room = H.rooms[2];
      windowOn(room, cx + 2.6, 2.1, BACK + 0.09, 1.6, 1.0);
      // rug
      mesh(cyl(2.3, 2.3, 0.03, 40), mat(0xa7d8f0, { rough: 1 }), room, cx - 0.6, 0.015, -0.3, { s: [1.25, 1, 0.75], cast: false });
      mesh(cyl(1.7, 1.7, 0.035, 40), mat(0xd3ecf8, { rough: 1 }), room, cx - 0.6, 0.017, -0.3, { s: [1.25, 1, 0.75], cast: false });
      // sofa
      const sx = cx - 0.9,
        sz = BACK + 0.8;
      const sofa = group(room, sx, 0, sz);
      mesh(roundBox(3.9, 0.45, 1.1, 0.1), mat(0x6bbf9a), sofa, 0, 0.32, 0.05);
      mesh(roundBox(3.9, 0.95, 0.3, 0.12), mat(0x6bbf9a), sofa, 0, 0.78, -0.42);
      mesh(roundBox(0.3, 0.75, 1.1, 0.12), mat(0x5aae89), sofa, -2.0, 0.45, 0.05);
      mesh(roundBox(0.3, 0.75, 1.1, 0.12), mat(0x5aae89), sofa, 2.0, 0.45, 0.05);
      for (const a of [-1.75, 1.75]) mesh(cyl(0.06, 0.05, 0.12, 8), mat(0x8a6a4a), sofa, a, 0.06, 0.4);
      // ---- target: cushions (papa, mama, nee) on the sofa
      const cy = 0.82,
        czz = sz - 0.12;
      const slots = [new T.Vector3(sx - 1.2, cy, czz), new T.Vector3(sx, cy, czz), new T.Vector3(sx + 1.2, cy, czz)];
      const cush = [C.papa, C.mama, C.nee].map((c, i) => {
        const g = group(room, slots[i].x, slots[i].y, slots[i].z);
        mesh(roundBox(0.86, 0.78, 0.26, 0.13, 3), mat(c, { rough: 0.9 }), g, 0, 0, 0, { rx: -0.18 });
        mesh(sphere(0.05), mat(0xffffff), g, 0, 0, 0.14, { s: [1, 1, 0.5] });
        g.userData.who = ['papa', 'mama', 'nee'][i];
        return g;
      });
      H.targets.cushion = {
        id: 'cushion',
        room: 2,
        meshes: cush,
        slots: slots.map((s) => s.clone()),
        order: [0, 1, 2], // order[slot] = cushion index
        home: slots.map((s) => s.clone()),
        plane: { y: cy },
        bounds: { x0: cx - 4.8, x1: cx + 4.6, z0: BACK + 0.6, z1: 2.8 },
        anchors: () => cush.map((g) => g.position.clone()),
        useSpot: new T.Vector3(sx, 0, sz + 0.95),
        useFace: 0,
      };
      // low table + remote
      const tx = cx - 0.6,
        tz = -0.25;
      const lt = group(room, tx, 0, tz);
      mesh(roundBox(1.9, 0.1, 1.0, 0.05), mat(C.wood), lt, 0, 0.44, 0);
      for (const [a, b] of [
        [-0.8, -0.38],
        [0.8, -0.38],
        [-0.8, 0.38],
        [0.8, 0.38],
      ])
        mesh(cyl(0.05, 0.04, 0.4, 10), mat(C.wood2), lt, a, 0.2, b);
      mesh(cyl(0.18, 0.2, 0.12, 16), mat(0xffffff), lt, -0.6, 0.55, 0.15);
      mesh(sphere(0.09), mat(0xffb347), lt, -0.6, 0.64, 0.15);
      const remoteY = 0.505;
      const rp = new T.Vector3(tx + 0.25, remoteY, tz + 0.05);
      const rem = remoteMesh(room);
      rem.position.copy(rp);
      rem.rotation.y = -0.5; // pointing at the TV (+x, toward the front-right)
      H.targets.remote = {
        id: 'remote',
        room: 2,
        meshes: [rem],
        home: [rp.clone()],
        homeYaw: rem.rotation.y,
        plane: { y: remoteY },
        bounds: { x0: tx - 0.88, x1: tx + 0.88, z0: tz - 0.42, z1: tz + 0.42 },
        floor: { x0: cx - 4.8, x1: cx + 4.6, z0: BACK + 1.7, z1: 3.0 },
        anchors: () => [rem.position.clone().add(new T.Vector3(0, 0.04, 0))],
        useSpot: new T.Vector3(tx + 0.25, 0, tz + 0.95),
        useFace: Math.PI,
      };
      // TV on a stand at the right, angled toward the sofa and the viewer
      const tv = group(room, cx + 3.6, 0, -1.6);
      tv.rotation.y = -0.85;
      mesh(roundBox(1.6, 0.5, 0.6, 0.05), mat(0xe5c79e), tv, 0, 0.25, 0);
      mesh(box(0.1, 0.25, 0.1), mat(0x333340), tv, 0, 0.62, 0);
      mesh(roundBox(1.7, 1.0, 0.1, 0.05), mat(0x2b2b36, { rough: 0.4 }), tv, 0, 1.25, 0);
      const screen = mesh(box(1.55, 0.86, 0.02), KIT.own(0x14141c, { rough: 0.2, emissive: 0x000000 }), tv, 0, 1.25, 0.055, { cast: false });
      mesh(sphere(0.025), KIT.own(0xff4040, { emissive: 0xff2020, ei: 0.6 }), tv, 0.75, 0.8, 0.06);
      H.decor.tv = tv;
      H.decor.screen = screen;
      // lamp + plant + picture frames
      const lamp = group(room, cx - 4.4, 0, BACK + 0.6);
      mesh(cyl(0.2, 0.25, 0.06, 16), mat(0x8a6a4a), lamp, 0, 0.03, 0);
      mesh(cyl(0.03, 0.03, 1.6, 8), mat(0x8a6a4a), lamp, 0, 0.83, 0);
      mesh(new T.CylinderGeometry(0.25, 0.4, 0.45, 20, 1, true), mat(0xfff3c4, { emissive: 0xffe08a, ei: 0.5, side: T.DoubleSide }), lamp, 0, 1.75, 0);
      const pl = group(room, cx + 4.6, 0, BACK + 0.6);
      mesh(cyl(0.25, 0.2, 0.45, 16), mat(0xd87b55), pl, 0, 0.22, 0);
      for (let i = 0; i < 5; i++) mesh(sphere(0.22), mat(0x6cc067), pl, Math.cos(i * 1.3) * 0.18, 0.65 + i * 0.12, Math.sin(i * 1.3) * 0.18);
      for (const [x, c] of [
        [cx - 2.0, C.papa],
        [cx - 0.9, C.mama],
        [cx + 0.2, C.nee],
      ]) {
        mesh(roundBox(0.6, 0.5, 0.05, 0.02, 2), mat(0xffffff), room, x, 2.3, BACK + 0.08);
        mesh(sphere(0.12), mat(c), room, x, 2.32, BACK + 0.12, { s: [1, 1, 0.3] });
      }
    }
  }

  // ------------------------------------------------------------------ props
  function jar(parent, p, lidColor, kind) {
    const g = group(parent, p.x, p.y, p.z);
    mesh(cyl(0.16, 0.16, 0.36, 22), mat(0xf4fbff, { rough: 0.15, opacity: 0.95 }), g, 0, 0.18, 0);
    mesh(cyl(0.13, 0.13, 0.26, 18), mat(0xffffff, { rough: 0.9 }), g, 0, 0.15, 0);
    mesh(cyl(0.175, 0.175, 0.08, 22), mat(lidColor, { rough: 0.5 }), g, 0, 0.4, 0);
    mesh(sphere(0.05), mat(lidColor), g, 0, 0.46, 0);
    // a crystal (salt) or a cube (sugar) emblem on the front
    if (kind === 'salt') mesh(new T.OctahedronGeometry(0.06), mat(lidColor), g, 0, 0.2, 0.165, { s: [1, 1.2, 0.5] });
    else mesh(roundBox(0.09, 0.09, 0.05, 0.02, 2), mat(lidColor), g, 0, 0.2, 0.165, { ry: 0.6 });
    g.userData.kind = kind;
    return g;
  }
  function mug(parent, p, color) {
    const g = group(parent, p.x, p.y, p.z);
    mesh(cyl(0.13, 0.12, 0.26, 20), mat(color, { rough: 0.35 }), g, 0, 0.13, 0);
    mesh(cyl(0.11, 0.11, 0.01, 20), mat(0x6b3f22), g, 0, 0.245, 0, { cast: false });
    mesh(torus(0.07, 0.022, Math.PI * 2, 8, 16), mat(color, { rough: 0.35 }), g, 0.15, 0.13, 0);
    return g;
  }
  function shoe(parent, color, side) {
    // asymmetric little shoe: toe bulges toward the inside (side = -1 left, +1 right)
    const g = group(parent);
    const body = group(g);
    mesh(roundBox(0.2, 0.13, 0.36, 0.06), mat(color, { rough: 0.5 }), body, 0, 0.07, 0);
    mesh(sphere(0.1), mat(color, { rough: 0.5 }), body, -side * 0.03, 0.06, 0.15, { s: [1.05, 0.65, 1] });
    mesh(roundBox(0.22, 0.03, 0.42, 0.012, 2), mat(0xffffff), body, -side * 0.01, 0.0, 0.02);
    mesh(cyl(0.06, 0.06, 0.02, 12), mat(0x3a2a2a), body, 0, 0.14, -0.06, { cast: false });
    mesh(box(0.14, 0.02, 0.04), mat(0xffffff), body, 0, 0.13, 0.05);
    g.userData.side = side;
    return g;
  }
  function shoePair(parent, x, z, color, s) {
    const a = shoe(parent, color, -1),
      b = shoe(parent, color, 1);
    a.position.set(x - 0.15 * s, 0.05, z);
    b.position.set(x + 0.15 * s, 0.05, z);
    a.scale.setScalar(s);
    b.scale.setScalar(s);
  }
  function keyMesh(parent) {
    const g = group(parent);
    const gold = mat(0xf5c542, { metal: 0.6, rough: 0.25 });
    mesh(torus(0.07, 0.025, Math.PI * 2, 8, 18), gold, g, 0, 0.06, 0);
    mesh(box(0.035, 0.18, 0.025), gold, g, 0, -0.08, 0);
    mesh(box(0.06, 0.03, 0.025), gold, g, 0.03, -0.12, 0);
    mesh(box(0.05, 0.03, 0.025), gold, g, 0.025, -0.06, 0);
    mesh(sphere(0.04), mat(0xff6b5a), g, 0, 0.18, 0);
    return g;
  }
  function remoteMesh(parent) {
    const g = group(parent);
    mesh(roundBox(0.18, 0.06, 0.52, 0.03), mat(0x3a3a46, { rough: 0.5 }), g, 0, 0.03, 0);
    // the IR "eye" end (front = +z local)
    mesh(sphere(0.035), mat(0xff4f4f, { emissive: 0xff2020, ei: 0.4 }), g, 0, 0.04, 0.26);
    for (let i = 0; i < 6; i++) mesh(cyl(0.022, 0.022, 0.02, 10), mat([0xffd34d, 0x7fd277, 0x5aa9f0][i % 3]), g, i % 2 ? 0.04 : -0.04, 0.065, 0.12 - Math.floor(i / 2) * 0.1);
    mesh(cyl(0.035, 0.035, 0.02, 12), mat(0xff6b5a), g, 0, 0.065, 0.2);
    return g;
  }

  return { build, CX, ROOM_W, ROOM_D, BACK, COLORS: C, WALL_H };
})();
