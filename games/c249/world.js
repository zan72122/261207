'use strict';
/* c249 けんじゃの たまごを そだてる — 3D world.
   Every visible object is a real mesh in one perspective scene. */

const W = (() => {
  const V3 = THREE.Vector3;
  const canvas = document.getElementById('play');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xb7a2c4, 34, 110);
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 260);
  camera.position.set(-8, 4.5, 9);

  // ---------- helpers
  function std(color, o) { return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6, metalness: 0 }, o || {})); }
  function add(parent, geo, mat, x, y, z, shadow) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
    parent.add(m);
    return m;
  }
  function rodBetween(parent, a, b, r, mat) {
    const d = new V3().subVectors(b, a), L = d.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 6), mat);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
    m.castShadow = true;
    parent.add(m);
    return m;
  }
  function hash(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
  function vnoise(x, z) {
    const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
    const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function paint(geo, fn) {
    const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { fn(p.getX(i), p.getY(i), p.getZ(i), c, i); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return geo;
  }
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // ---------- palette shared with play.js
  const PAL = { r: 0xff4a5f, b: 0x3a8cff, y: 0xffc531, g: 0x34cf78, p: 0xb15cff };
  const COLOR_KEYS = ['r', 'b', 'y', 'g', 'p'];

  // ---------- sky
  const SKY_TOP = new THREE.Color(0x1f2a66), SKY_MID = new THREE.Color(0x7766b5), SKY_LOW = new THREE.Color(0xffbf8c);
  function skyDome(r) {
    const g = paint(new THREE.SphereGeometry(r, 48, 24), (x, y, z, c) => {
      const t = y / r;
      if (t > 0.18) c.copy(SKY_MID).lerp(SKY_TOP, Math.min(1, (t - 0.18) / 0.6));
      else c.copy(SKY_LOW).lerp(SKY_MID, Math.max(0, Math.min(1, (t + 0.02) / 0.2)));
    });
    return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  }
  scene.add(skyDome(200));

  // image based light from a small sky scene
  const pm = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(skyDome(10));
  const sunPanel = new THREE.Mesh(new THREE.PlaneGeometry(5, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0d8).multiplyScalar(4), side: THREE.DoubleSide }));
  sunPanel.position.set(5, 4, 6); sunPanel.lookAt(0, 0, 0); envScene.add(sunPanel);
  const fillPanel = new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xb9c6ff).multiplyScalar(1.5), side: THREE.DoubleSide }));
  fillPanel.position.set(-6, 6, -2); fillPanel.lookAt(0, 0, 0); envScene.add(fillPanel);
  scene.environment = pm.fromScene(envScene, 0.04).texture;

  const hemi = new THREE.HemisphereLight(0xc4ceff, 0x6a5038, 0.55);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe1b8, 2.3);
  sun.position.set(5, 11, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -8; sc.right = 8; sc.top = 8; sc.bottom = -8; sc.near = 1; sc.far = 40;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025;
  scene.add(sun, sun.target);

  // stars and moon (background decoration)
  {
    const pos = [];
    for (let i = 0; i < 420; i++) {
      const a = hash(i, 1) * Math.PI * 2, e = 0.25 + hash(i, 7) * 1.2;
      pos.push(Math.cos(a) * Math.cos(e) * 180, Math.sin(e) * 180, Math.sin(a) * Math.cos(e) * 180);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff6dd, size: 1.1, sizeAttenuation: true, fog: false })));
    const moon = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 16), new THREE.MeshBasicMaterial({ color: 0xfff3d0, fog: false }));
    moon.position.set(-60, 62, -150); scene.add(moon);
  }

  // ---------- stage layout
  const S = [new V3(-8.2, 0, 0.7), new V3(0, 0.45, 0), new V3(8.3, 0.9, 0.7)];
  const PLAT_R = [3.05, 3.4, 3.4];
  const BSPEC = [
    { kind: 'wood', sc: 0.8, arm: 1.3, H: 1.25, hang: 0.66, panR: 0.5, bw: 0.085, thetaU: 0.17, tray: 10, trayW: 3.6, trayZ: 2.05, trayY: 0.55, ballR: 0.145, jar: 6 },
    { kind: 'brass', sc: 1, arm: 2.05, H: 1.75, hang: 0.88, panR: 0.62, bw: 0.11, thetaU: 0.15, tray: 12, trayW: 4.5, trayZ: 2.35, trayY: 0.62, ballR: 0.16, jar: 8 },
    { kind: 'rainbow', sc: 1, arm: 2.05, H: 1.75, hang: 0.88, panR: 0.62, bw: 0.11, thetaU: 0.15, tray: 14, trayW: 5.1, trayZ: 2.35, trayY: 0.62, ballR: 0.16, jar: 10 },
  ];
  const STREAM_Z = 6.4;

  // ---------- ground with a stream trench
  function groundHeight(x, z) {
    let h = -0.25 + (vnoise(x * 0.4, z * 0.4) - 0.5) * 0.1;
    const d = Math.hypot(x * 0.8, z + 3);
    h += smooth(15, 46, d) * (2.5 + 6 * vnoise(x * 0.07 + 3, z * 0.07));
    const sz = Math.abs(z - STREAM_Z);
    if (sz < 1.6) { const t = 1 - (sz / 1.6) ** 2; h = h * (1 - t) - 0.9 * t; }
    return h;
  }
  {
    const g = new THREE.PlaneGeometry(200, 200, 150, 150);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, groundHeight(p.getX(i), p.getZ(i)));
    const grass = new THREE.Color(0x5b9a47), grass2 = new THREE.Color(0x86b858), sand = new THREE.Color(0xcdb27c), mud = new THREE.Color(0x6e5a3e);
    paint(g, (x, y, z, c) => {
      c.copy(grass).lerp(grass2, vnoise(x * 0.5, z * 0.5) * 0.8);
      const sz = Math.abs(z - STREAM_Z);
      if (sz < 2.1) c.lerp(sand, smooth(2.1, 1.3, sz));
      if (sz < 1.1) c.lerp(mud, smooth(1.1, 0.5, sz));
    });
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, std(0xffffff, { vertexColors: true, roughness: 0.95 }));
    m.receiveShadow = true;
    scene.add(m);
  }
  const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 2.6, 80, 4), std(0x3f86c9, { roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.86 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, -0.6, STREAM_Z); water.receiveShadow = true;
  scene.add(water);
  const waterBase = water.geometry.attributes.position.array.slice();

  // ---------- platforms
  const stoneMat = std(0xffffff, { vertexColors: true, roughness: 0.85 });
  const platforms = S.map((P, i) => {
    const R = PLAT_R[i], h = P.y + 0.75;
    const g = paint(new THREE.CylinderGeometry(R, R + 0.14, h, 72, 3), (x, y, z, c) => {
      const a = Math.atan2(z, x);
      const row = Math.floor((y + h / 2) / 0.28);
      const brick = Math.floor(a * 6 + (row % 2) * 0.5);
      c.setHex(0xb9ab98).multiplyScalar(0.86 + hash(brick, row) * 0.2);
    });
    const m = add(scene, g, stoneMat, P.x, P.y - h / 2, P.z);
    const top = paint(new THREE.RingGeometry(0.001, R, 72, 9), (x, y, z, c, idx) => {
      const r = Math.hypot(x, y), ring = Math.floor(r / 0.38), a = Math.atan2(y, x);
      c.setHex(0xe5d9c3).multiplyScalar(0.88 + hash(ring, Math.floor(a * (ring + 1))) * 0.16);
    });
    const tm = add(scene, top, stoneMat, P.x, P.y + 0.004, P.z);
    tm.rotation.x = -Math.PI / 2; tm.castShadow = false;
    const inlay = new THREE.Mesh(new THREE.TorusGeometry(R - 0.22, 0.035, 6, 96), std(0xd9b25e, { metalness: 0.7, roughness: 0.35 }));
    inlay.rotation.x = Math.PI / 2; inlay.position.set(P.x, P.y + 0.012, P.z); scene.add(inlay);
    return m;
  });

  // stepping stones between platforms (the egg hops along them)
  const hopPaths = [];
  for (let i = 0; i < 2; i++) {
    const A = S[i], B = S[i + 1];
    const zA = A.z + 1.0, zB = B.z + 1.0;
    const eA = new V3(A.x + PLAT_R[i] - 0.35, A.y, zA), eB = new V3(B.x - PLAT_R[i + 1] + 0.35, B.y, zB);
    const pts = [eA];
    for (let k = 1; k <= 2; k++) {
      const t = k / 3, x = eA.x + (eB.x - eA.x) * t, z = eA.z + (eB.z - eA.z) * t + 0.2;
      const top = groundHeight(x, z) + 0.16;
      const st = add(scene, new THREE.CylinderGeometry(0.38, 0.44, 0.3, 14), std(0xa79c8c, { roughness: 0.9 }), x, top - 0.15, z);
      st.scale.set(1, 1, 0.8);
      pts.push(new V3(x, top, z));
    }
    pts.push(eB);
    hopPaths.push(pts);
  }

  // ---------- trees, bushes, lanterns, flowers
  const leafMats = [std(0x3f8a45, { flatShading: true, roughness: 0.8 }), std(0x58a64e, { flatShading: true, roughness: 0.8 }), std(0x2f7a54, { flatShading: true, roughness: 0.8 })];
  const barkMat = std(0x7a5233, { roughness: 0.9 });
  function tree(x, z, s) {
    const g = new THREE.Group(); const y = groundHeight(x, z);
    g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
    add(g, new THREE.CylinderGeometry(0.16, 0.26, 1.8, 8), barkMat, 0, 0.9, 0);
    const blobs = [[0, 2.3, 0, 1.05], [0.6, 1.9, 0.2, 0.75], [-0.55, 2.0, -0.1, 0.7], [0.1, 2.9, 0.1, 0.7]];
    blobs.forEach((b, k) => add(g, new THREE.IcosahedronGeometry(b[3], 1), leafMats[k % 3], b[0], b[1], b[2]));
  }
  [[-13.2, -2.5, 1.2], [-11.5, -7.5, 1.4], [13.4, -4.8, 1.3], [14.2, 1.8, 1.1], [-5, -8.5, 1.3], [4.6, -9, 1.4], [-15.5, 3.5, 1.2], [16.2, 6.8, 1.0], [-0.5, -11, 1.6], [10.5, -10, 1.5], [-9, -11, 1.2]]
    .forEach(t => tree(t[0], t[1], t[2]));
  [[-11.6, 2.2], [11.9, 3.2], [-4.2, -3.2], [4.3, -3.4], [-12.5, -1], [12.6, -1.5]].forEach((b, k) => {
    const y = groundHeight(b[0], b[1]);
    add(scene, new THREE.IcosahedronGeometry(0.55, 1), leafMats[k % 3], b[0], y + 0.3, b[1]).scale.set(1.3, 0.8, 1);
  });
  const lanternGlow = [];
  S.forEach((P, i) => {
    [-1, 1].forEach(side => {
      const x = P.x + side * (PLAT_R[i] - 0.45), z = P.z - 1.75;
      add(scene, new THREE.CylinderGeometry(0.05, 0.07, 1.5, 8), std(0x3b3346, { metalness: 0.5, roughness: 0.5 }), x, P.y + 0.75, z);
      add(scene, new THREE.ConeGeometry(0.2, 0.18, 6), std(0x3b3346, { metalness: 0.5, roughness: 0.5 }), x, P.y + 1.78, z);
      const glow = add(scene, new THREE.SphereGeometry(0.13, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffb54a, emissiveIntensity: 2.2 }), x, P.y + 1.6, z, false);
      lanternGlow.push(glow);
    });
  });
  {
    const fg = new THREE.SphereGeometry(0.07, 8, 6);
    const fm = new THREE.MeshStandardMaterial({ roughness: 0.6 });
    const n = 220, im = new THREE.InstancedMesh(fg, fm, n);
    const mtx = new THREE.Matrix4(), col = new THREE.Color();
    const fcols = [0xfff1f5, 0xffd1e0, 0xfff3a8, 0xc7b8ff, 0xffffff];
    let k = 0;
    for (let i = 0; k < n && i < 3000; i++) {
      const x = (hash(i, 3) - 0.5) * 40, z = (hash(i, 9) - 0.5) * 22 - 1;
      if (S.some((P, j) => Math.hypot(x - P.x, z - P.z) < PLAT_R[j] + 0.25)) continue;
      if (Math.abs(z - STREAM_Z) < 1.9 || z < -3.6 && z > -4.6) continue;
      mtx.makeTranslation(x, groundHeight(x, z) + 0.06, z);
      im.setMatrixAt(k, mtx); im.setColorAt(k, col.setHex(fcols[k % fcols.length])); k++;
    }
    im.count = k; scene.add(im);
  }

  // ---------- stone shelf (accumulates the stones you obtain)
  const SHELF_Z = -4.15;
  const niches = [];
  let bigNiche = null;
  {
    const wood = std(0x9a6236, { roughness: 0.7 }), woodDark = std(0x5d3a22, { roughness: 0.8 }), velvet = std(0x9c2f4f, { roughness: 0.9 });
    const gold = std(0xe3bb5c, { metalness: 0.85, roughness: 0.3 });
    const bookCols = [0x6c4f8f, 0x2f6d73, 0xa44d3b, 0x4d6aa8, 0x8a7a3a, 0x5d7f4d];
    S.forEach((P, s) => {
      const cx = P.x, w = 5.6, bottom = -0.3, top = P.y + 4.7, hgt = top - bottom;
      add(scene, new THREE.BoxGeometry(w, hgt, 0.12), woodDark, cx, bottom + hgt / 2, SHELF_Z - 0.38);
      [-1, 1].forEach(e => add(scene, new THREE.BoxGeometry(0.2, hgt, 0.86), wood, cx + e * w / 2, bottom + hgt / 2, SHELF_Z));
      const rows = [P.y + 0.95, P.y + 2.05, P.y + 3.15, top];
      rows.forEach(y => add(scene, new THREE.BoxGeometry(w + 0.1, 0.12, 0.86), wood, cx, y, SHELF_Z));
      add(scene, new THREE.BoxGeometry(w + 0.5, 0.18, 1.0), wood, cx, top + 0.1, SHELF_Z);
      // books on the two lower rows
      for (let r = 0; r < 2; r++) {
        let x = cx - w / 2 + 0.2;
        let k = 0;
        while (x < cx + w / 2 - 0.35) {
          const bw = 0.14 + hash(s * 31 + r, k) * 0.12, bh = 0.62 + hash(k, s + r * 7) * 0.32;
          if (hash(k * 3, r + s) > 0.86) { x += 0.35; k++; continue; }
          add(scene, new THREE.BoxGeometry(bw, bh, 0.55), std(bookCols[(k + s + r) % bookCols.length], { roughness: 0.8 }), x + bw / 2, rows[r] + 0.06 + bh / 2, SHELF_Z + 0.02);
          x += bw + 0.03; k++;
        }
      }
      // two stone niches per stage
      const y0 = rows[2] + 0.06;
      [-1, 1].forEach(e => {
        const nx = cx + e * 1.45;
        const arch = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 24, Math.PI), gold);
        arch.position.set(nx, y0 + 0.55, SHELF_Z + 0.36); scene.add(arch);
        rodBetween(scene, new V3(nx - 0.55, y0, SHELF_Z + 0.36), new V3(nx - 0.55, y0 + 0.55, SHELF_Z + 0.36), 0.05, gold);
        rodBetween(scene, new V3(nx + 0.55, y0, SHELF_Z + 0.36), new V3(nx + 0.55, y0 + 0.55, SHELF_Z + 0.36), 0.05, gold);
        const cush = add(scene, new THREE.SphereGeometry(0.3, 20, 10), velvet, nx, y0 + 0.07, SHELF_Z + 0.05);
        cush.scale.set(1, 0.28, 0.85);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 32), new THREE.MeshStandardMaterial({ color: 0xffe9a8, emissive: 0xffc94a, emissiveIntensity: 0, metalness: 0.6, roughness: 0.3 }));
        rim.rotation.x = Math.PI / 2; rim.position.set(nx, y0 + 0.11, SHELF_Z + 0.05); scene.add(rim);
        niches.push({ pos: new V3(nx, y0 + 0.14, SHELF_Z + 0.05), rim });
      });
      // star emblem between the niches
      const star = new THREE.Shape();
      for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.13 : 0.3; k ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      const sm = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: 0.06, bevelEnabled: false }), gold);
      sm.position.set(cx, y0 + 0.62, SHELF_Z - 0.28); scene.add(sm);
      if (s === 1) {
        // crown with the big niche on top of the middle section
        const cy = top + 0.2;
        add(scene, new THREE.BoxGeometry(2.4, 1.5, 0.16), woodDark, cx, cy + 0.75, SHELF_Z - 0.3);
        [-1, 1].forEach(e => add(scene, new THREE.BoxGeometry(0.18, 1.5, 0.7), wood, cx + e * 1.2, cy + 0.75, SHELF_Z));
        add(scene, new THREE.BoxGeometry(2.7, 0.16, 0.8), wood, cx, cy + 1.55, SHELF_Z);
        const arch = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.07, 8, 28, Math.PI), gold);
        arch.position.set(cx, cy + 0.6, SHELF_Z + 0.32); scene.add(arch);
        const cush = add(scene, new THREE.SphereGeometry(0.5, 24, 12), velvet, cx, cy + 0.12, SHELF_Z);
        cush.scale.set(1, 0.3, 0.75);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 6, 36), new THREE.MeshStandardMaterial({ color: 0xffe9a8, emissive: 0xffc94a, emissiveIntensity: 0, metalness: 0.6, roughness: 0.3 }));
        rim.rotation.x = Math.PI / 2; rim.position.set(cx, cy + 0.2, SHELF_Z); scene.add(rim);
        bigNiche = { pos: new V3(cx, cy + 0.22, SHELF_Z), rim };
      }
    });
  }

  // ---------- balances
  function ballMats() {
    const o = {};
    COLOR_KEYS.forEach(k => {
      const c = new THREE.Color(PAL[k]);
      o[k] = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.22, roughness: 0.12, metalness: 0.05, envMapIntensity: 1.4 });
    });
    return o;
  }
  const BALL_MAT = ballMats();
  const CRYSTAL_MAT = {};
  COLOR_KEYS.forEach(k => {
    const c = new THREE.Color(PAL[k]);
    CRYSTAL_MAT[k] = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.55, roughness: 0.18, metalness: 0.25, flatShading: true });
  });

  function buildBalance(i) {
    const sp = BSPEC[i], P = S[i], k = sp.sc;
    const root = new THREE.Group(); root.position.copy(P); scene.add(root);
    let metal, trim;
    if (sp.kind === 'wood') { metal = std(0xb07a45, { roughness: 0.62 }); trim = std(0xdcb46a, { metalness: 0.6, roughness: 0.35 }); }
    else if (sp.kind === 'brass') { metal = std(0xd9a444, { metalness: 0.9, roughness: 0.28 }); trim = std(0xf4d48c, { metalness: 0.9, roughness: 0.2 }); }
    else { metal = std(0xeef0f8, { metalness: 0.75, roughness: 0.22 }); trim = std(0xffe08a, { metalness: 0.9, roughness: 0.2 }); }
    add(root, new THREE.CylinderGeometry(0.64 * k, 0.72 * k, 0.16 * k, 40), metal, 0, 0.08 * k, 0);
    add(root, new THREE.CylinderGeometry(0.42 * k, 0.52 * k, 0.14 * k, 40), trim, 0, 0.23 * k, 0);
    const pTop = sp.H - 0.1 * k, pBot = 0.3 * k;
    add(root, new THREE.CylinderGeometry(0.06 * k, 0.1 * k, pTop - pBot, 20), metal, 0, (pTop + pBot) / 2, 0);
    [0.42, 0.7].forEach(f => {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.085 * k, 0.025 * k, 8, 24), trim);
      r.rotation.x = Math.PI / 2; r.position.y = pBot + (pTop - pBot) * f; root.add(r);
    });
    add(root, new THREE.ConeGeometry(0.1 * k, 0.17 * k, 4), trim, 0, sp.H - 0.085 * k, 0);
    // level dial: arc + ticks + center gem
    const arcR = 0.38 * k;
    const arc = new THREE.Mesh(new THREE.TorusGeometry(arcR, 0.016 * k, 6, 40, 1.1), trim);
    arc.rotation.z = -Math.PI / 2 - 0.55; arc.position.set(0, sp.H, 0.1 * k); root.add(arc);
    [-0.45, -0.25, 0.25, 0.45].forEach(a => {
      const t = add(root, new THREE.BoxGeometry(0.012 * k, 0.07 * k, 0.02 * k), trim, Math.sin(a) * arcR, sp.H - Math.cos(a) * arcR, 0.1 * k, false);
      t.rotation.z = a;
    });
    const levelGem = new THREE.Mesh(new THREE.SphereGeometry(0.045 * k, 14, 10), new THREE.MeshStandardMaterial({ color: 0x59e693, emissive: 0x23c46a, emissiveIntensity: 0.3, roughness: 0.2 }));
    levelGem.position.set(0, sp.H - arcR, 0.11 * k); root.add(levelGem);

    // beam
    const beam = new THREE.Group(); beam.position.set(0, sp.H, 0); root.add(beam);
    add(beam, new THREE.BoxGeometry(2 * sp.arm, sp.bw, sp.bw * 1.1), metal, 0, 0, 0);
    add(beam, new THREE.BoxGeometry(2 * sp.arm * 0.7, sp.bw * 0.35, sp.bw * 1.25), trim, 0, sp.bw * 0.52, 0);
    [-1, 1].forEach(e => {
      add(beam, new THREE.SphereGeometry(sp.bw * 0.95, 16, 10), trim, e * sp.arm, 0, 0);
      const sc2 = new THREE.Mesh(new THREE.TorusGeometry(0.09 * k, 0.02 * k, 6, 18, Math.PI * 1.4), trim);
      sc2.position.set(e * sp.arm * 0.5, sp.bw * 0.9, 0); sc2.rotation.z = e > 0 ? 0.3 : 1.3; beam.add(sc2);
    });
    const hub = add(beam, new THREE.CylinderGeometry(0.16 * k, 0.16 * k, 0.07, 28), trim, 0, 0, 0.06 * k);
    hub.rotation.x = Math.PI / 2;
    const needle = add(beam, new THREE.CylinderGeometry(0.008 * k, 0.018 * k, arcR * 0.9, 6), trim, 0, -arcR * 0.45, 0.115 * k);
    add(beam, new THREE.ConeGeometry(0.03 * k, 0.07 * k, 6), std(0xd23a4a), 0, -arcR * 0.92, 0.115 * k).rotation.x = Math.PI;
    // cradle with charge lamps
    const cupY = sp.bw / 2 + 0.16 * k;
    add(beam, new THREE.CylinderGeometry(0.035 * k, 0.05 * k, 0.17 * k, 10), trim, 0, sp.bw / 2 + 0.08 * k, 0);
    const cupPts = [new THREE.Vector2(0.02, 0), new THREE.Vector2(0.1, 0.01), new THREE.Vector2(0.16, 0.05), new THREE.Vector2(0.19, 0.1), new THREE.Vector2(0.18, 0.11)];
    const cup = add(beam, new THREE.LatheGeometry(cupPts.map(v => v.multiplyScalar(k)), 28), trim, 0, cupY - 0.02 * k, 0);
    cup.material = trim.clone(); cup.material.side = THREE.DoubleSide;
    const lamps = [];
    for (let j = 0; j < 8; j++) {
      const a = Math.PI / 2 + j * Math.PI / 4;
      const lm = new THREE.MeshStandardMaterial({ color: 0x7a6f80, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.3 });
      const l = add(beam, new THREE.SphereGeometry(0.032 * k, 10, 8), lm, Math.cos(a) * 0.205 * k, cupY + 0.085 * k, Math.sin(a) * 0.205 * k, false);
      lamps.push(l);
    }
    if (sp.kind === 'rainbow') {
      COLOR_KEYS.forEach((c, j) => {
        [-1, 1].forEach(e => {
          const gm = add(beam, new THREE.OctahedronGeometry(0.06, 0), CRYSTAL_MAT[c], e * (0.45 + j * 0.3), 0, sp.bw * 0.62);
          gm.scale.set(1, 1.3, 0.6);
        });
        const pg = add(root, new THREE.OctahedronGeometry(0.075, 0), CRYSTAL_MAT[c], Math.cos(j * 1.2566) * 0.12, pBot + (pTop - pBot) * 0.56, Math.sin(j * 1.2566) * 0.12);
        pg.scale.set(0.8, 1.4, 0.8);
      });
      const ribbonCols = [PAL.r, PAL.y, PAL.g, PAL.b, PAL.p];
      ribbonCols.forEach((c, j) => {
        const rb = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 6, 28), std(c, { roughness: 0.45, emissive: c, emissiveIntensity: 0.25 }));
        rb.rotation.x = Math.PI / 2; rb.position.y = pBot + (pTop - pBot) * (0.12 + j * 0.065); root.add(rb);
      });
    }

    // pans
    const pans = [-1, 1].map(side => {
      const g = new THREE.Group(); root.add(g);
      add(g, new THREE.SphereGeometry(0.045 * k, 10, 8), trim, 0, 0, 0);
      const rimR = sp.panR * 0.9;
      for (let j = 0; j < 3; j++) {
        const a = Math.PI / 2 + j * Math.PI * 2 / 3;
        rodBetween(g, new V3(0, -0.02, 0), new V3(Math.cos(a) * rimR, -sp.hang + 0.05, Math.sin(a) * rimR), 0.009 * k + 0.004, trim);
      }
      const R = sp.panR;
      const prof = [[0.001, -0.07], [R * 0.5, -0.065], [R * 0.85, -0.03], [R, 0.03], [R * 0.97, 0.05], [R * 0.9, 0.035]].map(p => new THREE.Vector2(p[0], p[1]));
      const dishMat = metal.clone(); dishMat.side = THREE.DoubleSide;
      const dish = add(g, new THREE.LatheGeometry(prof, 40), dishMat, 0, -sp.hang, 0);
      const glow = new THREE.Mesh(new THREE.TorusGeometry(R * 1.02, 0.035, 8, 48), new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
      glow.rotation.x = Math.PI / 2; glow.position.y = -sp.hang + 0.05; g.add(glow);
      const slotR = 0.34 * (R / 0.62);
      const slotLocal = [0, 1, 2].map(j => { const a = Math.PI / 2 + j * Math.PI * 2 / 3; return new V3(Math.cos(a) * slotR, -sp.hang - 0.035 + sp.ballR, Math.sin(a) * slotR); });
      return { g, side, dish, glow, slotLocal, crystalLocal: new V3(0, -sp.hang + 0.03 + 0.2 * (R / 0.62), 0), slots: [null, null, null], crystals: [] };
    });

    // tray of colour balls (two rails forming a trough), and the reserve jar
    const tray = new THREE.Group(); root.add(tray);
    const wood = std(0x8f5a33, { roughness: 0.7 });
    const n = sp.tray, w = sp.trayW;
    const arcPts = (dz) => { const a = []; for (let j = 0; j <= 24; j++) { const u = j / 24 * 2 - 1, x = u * (w / 2 + 0.25); a.push(new V3(x, sp.trayY, sp.trayZ + 0.32 * (1 - u * u) + dz)); } return a; };
    [-0.13, 0.13].forEach(dz => {
      const curve = new THREE.CatmullRomCurve3(arcPts(dz));
      add(tray, new THREE.TubeGeometry(curve, 48, 0.065, 8, false), wood, 0, 0, 0);
    });
    const plank = new THREE.CatmullRomCurve3(arcPts(0).map(v => v.clone().setY(sp.trayY - 0.1)));
    const pk = add(tray, new THREE.TubeGeometry(plank, 48, 0.13, 6, false), wood, 0, 0, 0); pk.scale.y = 1;
    [-1, -0.45, 0.45, 1].forEach(u => {
      const x = u * (w / 2 + 0.1), z = sp.trayZ + 0.32 * (1 - u * u);
      add(tray, new THREE.CylinderGeometry(0.05, 0.06, sp.trayY - 0.1, 8), wood, x, (sp.trayY - 0.1) / 2, z);
    });
    const spots = [];
    for (let j = 0; j < n; j++) {
      const u = j / (n - 1) * 2 - 1, x = u * w / 2, z = sp.trayZ + 0.32 * (1 - u * u);
      spots.push({ local: new V3(x, sp.trayY + Math.sqrt(Math.max(0, (sp.ballR + 0.065) ** 2 - 0.13 ** 2)), z), ball: null });
    }
    // reserve jar
    const jx = w / 2 + 0.62, jz = sp.trayZ + 0.05;
    const glass = new THREE.MeshStandardMaterial({ color: 0xdff2ff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.32, depthWrite: false });
    add(root, new THREE.CylinderGeometry(0.25, 0.25, 0.7, 24, 1, true), glass, jx, 0.4, jz, false);
    add(root, new THREE.CylinderGeometry(0.27, 0.27, 0.06, 24), wood, jx, 0.03, jz);
    add(root, new THREE.TorusGeometry(0.25, 0.025, 6, 24), std(0xdab36a, { metalness: 0.7, roughness: 0.3 }), jx, 0.76, jz).rotation.x = Math.PI / 2;
    const jarBalls = [];
    const stageCols = [['r', 'b'], ['r', 'b', 'y'], COLOR_KEYS][i];
    for (let j = 0; j < sp.jar; j++) {
      const a = j * 2.4, r = j % 3 === 0 ? 0 : 0.12;
      const jb = add(root, new THREE.SphereGeometry(0.1, 14, 10), BALL_MAT[stageCols[j % stageCols.length]], jx + Math.cos(a) * r, 0.16 + Math.floor(j / 3) * 0.17, jz + Math.sin(a) * r, false);
      jarBalls.push(jb);
    }
    const jarMouth = new V3(jx, 0.85, jz);

    return { i, sp, root, beam, pans, lamps, levelGem, needle, spots, jarMouth, jarBalls, cupY, theta: 0, vel: 0, target: 0 };
  }
  const balances = [0, 1, 2].map(buildBalance);

  // ---------- the sage's egg (two shell halves with a zigzag seam)
  const EGG_H = 0.62, EGG_R = 0.235, SEAM = 0.6;
  function eggPoint(t) { const a = t * Math.PI; return new THREE.Vector2(Math.max(0.0005, EGG_R * Math.sin(a) * (1 + 0.16 * Math.cos(a))), EGG_H / 2 * (1 - Math.cos(a))); }
  function eggHalf(t0, t1, seamRow) {
    const pts = []; const N = 18;
    for (let j = 0; j <= N; j++) pts.push(eggPoint(t0 + (t1 - t0) * j / N));
    const g = new THREE.LatheGeometry(pts, 40);
    const p = g.attributes.position, np = pts.length;
    for (let s = 0; s <= 40; s++) {
      const idx = s * np + (seamRow === 'last' ? np - 1 : 0);
      p.setY(idx, p.getY(idx) + (s % 2 ? 0.022 : -0.022));
    }
    g.computeVertexNormals();
    return g;
  }
  const eggRoot = new THREE.Group();
  const eggBody = new THREE.Group(); eggRoot.add(eggBody);
  const eggMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.4, metalness: 0, emissive: 0x000000, emissiveIntensity: 1, side: THREE.DoubleSide });
  const eggBottom = new THREE.Mesh(eggHalf(0, SEAM, 'last'), eggMat);
  const eggTop = new THREE.Mesh(eggHalf(SEAM, 1, 'first'), eggMat);
  [eggBottom, eggTop].forEach(m => { m.castShadow = true; m.receiveShadow = true; eggBody.add(m); });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  halo.scale.set(EGG_R * 1.45, EGG_H * 0.66, EGG_R * 1.45); halo.position.y = EGG_H * 0.47;
  eggBody.add(halo);
  scene.add(eggRoot);
  // vertex colours: cream shell with soft lavender and gold speckles, plus one band per obtained stone
  const CREAM = new THREE.Color(0xfff4de), SPECK1 = new THREE.Color(0xc9b6ef), SPECK2 = new THREE.Color(0xf0cd7a);
  function paintEgg(bands, stoneMode) {
    [eggBottom, eggTop].forEach(m => {
      paint(m.geometry, (x, y, z, c) => {
        const f = y / EGG_H, a = Math.atan2(z, x);
        if (stoneMode) {
          c.setHex(0xd8d2cb).multiplyScalar(0.82 + vnoise(a * 3 + 5, f * 9) * 0.3);
          const vein = Math.abs(Math.sin(a * 2 + f * 11 + vnoise(a * 2, f * 4) * 3));
          if (vein < 0.07) c.multiplyScalar(0.72);
          return;
        }
        c.copy(CREAM).multiplyScalar(0.97 + 0.05 * (1 - f));
        const h = hash(Math.round(a * 9), Math.round(f * 26));
        if (h > 0.9) c.lerp(SPECK1, 0.45); else if (h < 0.06) c.lerp(SPECK2, 0.5);
        bands.forEach(b => {
          const d = Math.abs(f - b.f);
          if (d < b.w) c.copy(b.color).lerp(CREAM, smooth(b.w * 0.55, b.w, d) * 0.9);
        });
      });
    });
  }
  paintEgg([], false);

  // ---------- the old sage (character)
  function buildSage() {
    const g = new THREE.Group();
    const robeMat = std(0x34408f, { roughness: 0.8 }), goldM = std(0xe8c160, { metalness: 0.7, roughness: 0.35 });
    const skin = std(0xf2c7a2, { roughness: 0.7 }), white = std(0xf7f4ef, { roughness: 0.9 });
    const body = new THREE.Group(); g.add(body);
    const robe = add(body, new THREE.LatheGeometry([[0.001, 0], [0.42, 0], [0.4, 0.08], [0.33, 0.45], [0.22, 0.85], [0.16, 0.98], [0.001, 1.0]].map(p => new THREE.Vector2(p[0], p[1])), 28), robeMat, 0, 0, 0);
    add(body, new THREE.TorusGeometry(0.41, 0.03, 6, 32), goldM, 0, 0.04, 0).rotation.x = Math.PI / 2;
    add(body, new THREE.TorusGeometry(0.27, 0.035, 6, 28), goldM, 0, 0.62, 0).rotation.x = Math.PI / 2;
    // stars on the robe
    [[0.2, 0.3, 0.33], [-0.18, 0.5, 0.27], [0.05, 0.18, 0.39]].forEach(s => add(body, new THREE.OctahedronGeometry(0.04, 0), goldM, s[0], s[1], s[2]));
    const head = new THREE.Group(); head.position.set(0, 1.12, 0); body.add(head);
    add(head, new THREE.SphereGeometry(0.19, 24, 16), skin, 0, 0, 0);
    add(head, new THREE.SphereGeometry(0.045, 12, 8), std(0xeaa88a), 0, -0.02, 0.185);
    const eyes = [-1, 1].map(e => add(head, new THREE.SphereGeometry(0.022, 10, 8), std(0x2a2230, { roughness: 0.3 }), e * 0.068, 0.04, 0.168));
    [-1, 1].forEach(e => { const br = add(head, new THREE.BoxGeometry(0.08, 0.022, 0.03), white, e * 0.07, 0.1, 0.165); br.rotation.z = e * 0.25; });
    const beard = add(head, new THREE.ConeGeometry(0.17, 0.46, 18), white, 0, -0.27, 0.07); beard.rotation.x = Math.PI + 0.12;
    [-1, 1].forEach(e => { const mu = add(head, new THREE.CapsuleGeometry(0.03, 0.08, 4, 8), white, e * 0.06, -0.06, 0.17); mu.rotation.z = e * 1.2; });
    const hat = new THREE.Group(); hat.position.set(0, 0.12, 0); head.add(hat);
    add(hat, new THREE.CylinderGeometry(0.34, 0.34, 0.03, 32), robeMat, 0, 0, 0);
    const cone = add(hat, new THREE.ConeGeometry(0.22, 0.62, 24), robeMat, 0.02, 0.31, -0.01); cone.rotation.z = -0.12;
    add(hat, new THREE.OctahedronGeometry(0.06, 0), goldM, 0.02, 0.28, 0.17);
    const arms = [-1, 1].map(e => {
      const sh = new THREE.Group(); sh.position.set(e * 0.21, 0.9, 0.02); body.add(sh);
      const sl = add(sh, new THREE.CylinderGeometry(0.06, 0.1, 0.46, 12), robeMat, 0, -0.22, 0);
      const hand = add(sh, new THREE.SphereGeometry(0.065, 14, 10), skin, 0, -0.48, 0);
      return { sh, hand };
    });
    const finger = add(arms[0].sh, new THREE.CapsuleGeometry(0.018, 0.07, 4, 8), skin, 0, -0.56, 0.02);
    const staff = new THREE.Group(); arms[1].sh.add(staff); staff.position.set(0, -0.48, 0.03);
    add(staff, new THREE.CylinderGeometry(0.025, 0.03, 1.5, 8), std(0x7a5233, { roughness: 0.8 }), 0, 0.15, 0);
    const orb = add(staff, new THREE.SphereGeometry(0.08, 16, 12), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, emissive: 0x7fd0ff, emissiveIntensity: 1.2, roughness: 0.1 }), 0, 0.95, 0, false);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
    scene.add(g);
    return { g, body, head, hat, eyes, arms, finger, staff, orb };
  }
  const sage = buildSage();

  // ---------- the baby sage that hatches
  function buildBaby() {
    const g = new THREE.Group();
    const fluff = std(0xffe9a8, { roughness: 0.85 }), white = std(0xffffff, { roughness: 0.9 }), hatM = std(0x4d5fd0, { roughness: 0.7 });
    add(g, new THREE.SphereGeometry(0.2, 24, 16), fluff, 0, 0.2, 0);
    const face = std(0xffd9bd, { roughness: 0.7 });
    add(g, new THREE.SphereGeometry(0.13, 20, 14), face, 0, 0.24, 0.1).scale.set(1, 0.9, 0.6);
    [-1, 1].forEach(e => add(g, new THREE.SphereGeometry(0.022, 10, 8), std(0x2a2230, { roughness: 0.3 }), e * 0.055, 0.27, 0.175));
    [-1, 1].forEach(e => add(g, new THREE.SphereGeometry(0.025, 10, 8), std(0xff9fb2, { roughness: 0.8 }), e * 0.095, 0.22, 0.16).scale.set(1, 0.6, 0.4));
    const beard = add(g, new THREE.ConeGeometry(0.06, 0.12, 12), white, 0, 0.14, 0.17); beard.rotation.x = Math.PI + 0.3;
    add(g, new THREE.CylinderGeometry(0.17, 0.17, 0.02, 24), hatM, 0, 0.38, 0);
    const c = add(g, new THREE.ConeGeometry(0.12, 0.3, 20), hatM, 0.01, 0.53, 0); c.rotation.z = -0.2;
    add(g, new THREE.OctahedronGeometry(0.035, 0), std(0xffd24a, { metalness: 0.6, roughness: 0.3, emissive: 0xffb000, emissiveIntensity: 0.4 }), 0.02, 0.48, 0.1);
    const arms = [-1, 1].map(e => { const a = new THREE.Group(); a.position.set(e * 0.18, 0.22, 0.02); g.add(a); add(a, new THREE.SphereGeometry(0.05, 12, 8), fluff, e * 0.04, -0.03, 0); return a; });
    const wand = new THREE.Group(); arms[1].add(wand); wand.position.set(0.05, 0, 0);
    add(wand, new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), std(0xffffff), 0, 0.12, 0);
    add(wand, new THREE.OctahedronGeometry(0.05, 0), new THREE.MeshStandardMaterial({ color: 0xfff1a0, emissive: 0xffd34a, emissiveIntensity: 1.3 }), 0, 0.28, 0);
    g.visible = false; g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    scene.add(g);
    return { g, arms, wand };
  }
  const baby = buildBaby();

  // ---------- hint hand (white glove)
  function buildHand() {
    const g = new THREE.Group();
    const glove = std(0xffffff, { roughness: 0.55 });
    const palm = add(g, new THREE.SphereGeometry(0.15, 18, 12), glove, 0, 0.2, 0); palm.scale.set(1, 1.15, 0.6);
    const idx = add(g, new THREE.CapsuleGeometry(0.045, 0.2, 4, 10), glove, 0.02, 0.0, 0.0);
    [[-0.08, 0.13], [-0.03, 0.12], [0.07, 0.12]].forEach(f => add(g, new THREE.SphereGeometry(0.05, 10, 8), glove, f[0], f[1], 0.07));
    const th = add(g, new THREE.CapsuleGeometry(0.04, 0.1, 4, 8), glove, -0.13, 0.17, 0.03); th.rotation.z = 0.8;
    add(g, new THREE.CylinderGeometry(0.13, 0.15, 0.14, 16), std(0x8fd3ff, { roughness: 0.6 }), 0, 0.42, 0);
    g.visible = false; g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    scene.add(g);
    return g;
  }
  const hand = buildHand();

  // ---------- sparks pool (instanced)
  const SPARK_N = 260;
  const sparkMesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.05, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), SPARK_N);
  sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  { const c = new THREE.Color(1, 1, 1); for (let i = 0; i < SPARK_N; i++) sparkMesh.setColorAt(i, c); }
  sparkMesh.frustumCulled = false;
  scene.add(sparkMesh);

  // ---------- geometry for balls, crystals and stones
  const ballGeo = new THREE.SphereGeometry(1, 24, 16);
  const crystalGeo = new THREE.OctahedronGeometry(1, 0);
  function makeStoneGeo(seed) {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const p = g.attributes.position;
    const map = new Map();
    for (let i = 0; i < p.count; i++) {
      const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
      if (!map.has(key)) map.set(key, 0.82 + hash(map.size + seed * 13, seed) * 0.3);
      const s = map.get(key);
      p.setXYZ(i, p.getX(i) * s, p.getY(i) * s * 1.12, p.getZ(i) * s);
    }
    g.computeVertexNormals();
    return g;
  }
  const selRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, toneMapped: false }));
  selRing.visible = false; scene.add(selRing);
  const ripple = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
  ripple.rotation.x = Math.PI / 2; scene.add(ripple);

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);

  return {
    renderer, scene, camera, sun, S, PLAT_R, BSPEC, PAL, COLOR_KEYS, STREAM_Z, SHELF_Z,
    balances, niches, bigNiche, hopPaths, groundHeight,
    eggRoot, eggBody, eggTop, eggBottom, eggMat, halo, paintEgg, EGG_H, EGG_R, SEAM,
    sage, baby, hand, sparkMesh, SPARK_N, ballGeo, BALL_MAT, crystalGeo, CRYSTAL_MAT, makeStoneGeo,
    selRing, ripple, water, waterBase, lanternGlow, std, hash, resize,
  };
})();
