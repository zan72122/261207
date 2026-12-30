// The sweets workshop: table, silicone mat, melting bowls, cooling dome,
// fragment jar, record shelf and the bear pâtissier. All real meshes.
(function () {
  'use strict';
  const T3 = THREE;
  const W = {};
  W.MAT_TOP = 0.3;
  W.MAT_W = 46; W.MAT_D = 34;
  W.CHOCO_COLORS = [
    { id: 'dark', hex: 0x3a1f14, top: '#3a1f14', side: 0x4b2a1b },
    { id: 'milk', hex: 0x7b4a2c, top: '#7b4a2c', side: 0x8e5a37 },
    { id: 'berry', hex: 0xe58aa1, top: '#e58aa1', side: 0xeea2b4 }
  ];
  W.SPRINKLE_COLORS = [0xff7fa8, 0xfff4e0, 0xffd34d, 0x7fd6b9, 0x7fb4ff];

  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function tex(c, srgb) {
    const t = new T3.CanvasTexture(c);
    if (srgb !== false) t.colorSpace = T3.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  W.canvas = canvas; W.tex = tex;

  function woodTexture() {
    const c = canvas(1024, 512), g = c.getContext('2d');
    g.fillStyle = '#b07a4a'; g.fillRect(0, 0, 1024, 512);
    const rnd = G.rng(11);
    for (let plank = 0; plank < 4; plank++) {
      const y0 = plank * 128;
      const hue = 22 + rnd() * 6, light = 36 + rnd() * 7;
      g.fillStyle = `hsl(${hue},38%,${light}%)`; g.fillRect(0, y0, 1024, 128);
      for (let i = 0; i < 70; i++) {
        const yy = y0 + rnd() * 128, amp = 2 + rnd() * 6, f = 0.004 + rnd() * 0.01, ph = rnd() * 6;
        g.strokeStyle = `hsla(${hue - 4},45%,${light - 12 - rnd() * 10}%,${0.15 + rnd() * 0.25})`;
        g.lineWidth = 0.6 + rnd() * 1.8;
        g.beginPath();
        for (let x = 0; x <= 1024; x += 16) { const y = yy + Math.sin(x * f + ph) * amp; x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      g.fillStyle = 'rgba(60,30,12,0.55)'; g.fillRect(0, y0, 1024, 2);
    }
    const t = tex(c); t.wrapS = t.wrapT = T3.RepeatWrapping;
    return t;
  }
  function matTexture() {
    const c = canvas(1024, 768), g = c.getContext('2d');
    g.fillStyle = '#eccfc4'; g.fillRect(0, 0, 1024, 768);
    const grd = g.createRadialGradient(512, 384, 80, 512, 384, 640);
    grd.addColorStop(0, 'rgba(255,255,255,0.18)'); grd.addColorStop(1, 'rgba(210,160,150,0.18)');
    g.fillStyle = grd; g.fillRect(0, 0, 1024, 768);
    g.fillStyle = 'rgba(200,120,120,0.22)';
    for (let x = 32; x < 1024; x += 44.5) for (let y = 32; y < 768; y += 44.5) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(200,110,110,0.35)'; g.lineWidth = 6;
    g.strokeRect(18, 18, 988, 732);
    g.lineWidth = 2; g.strokeRect(30, 30, 964, 708);
    return tex(c);
  }
  function tileTexture() {
    const c = canvas(512, 512), g = c.getContext('2d');
    g.fillStyle = '#d9c7b6'; g.fillRect(0, 0, 512, 512);
    const rnd = G.rng(5);
    for (let r = 0; r < 8; r++) for (let q = 0; q < 4; q++) {
      const off = (r % 2) * 64;
      const x = q * 128 + off - 64, y = r * 64;
      const l = 88 + rnd() * 5;
      for (const dx of [0, 512]) {
        g.fillStyle = `hsl(${28 + rnd() * 6},40%,${l}%)`;
        g.fillRect(x + 3 + dx - 512 * (x + dx > 512 ? 1 : 0), y + 3, 122, 58);
      }
    }
    const t = tex(c); t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(6, 3);
    return t;
  }

  function roundedRect(w, h, r) {
    const s = new T3.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return s;
  }
  W.roundedRect = roundedRect;

  function envMap(renderer) {
    const pm = new T3.PMREMGenerator(renderer);
    const sc = new T3.Scene();
    const room = new T3.Mesh(new T3.BoxGeometry(40, 20, 40), new T3.MeshBasicMaterial({ color: 0x6b4a3a, side: T3.BackSide }));
    room.position.y = 6; sc.add(room);
    const panel = (w, h, col, x, y, z, ry, rx) => {
      const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: col, side: T3.DoubleSide }));
      m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); sc.add(m);
    };
    panel(14, 8, 0xfff1dc, 0, 15.9, 0, 0, Math.PI / 2);
    panel(10, 6, 0xffe6c4, -19.9, 8, -4, Math.PI / 2);
    panel(6, 10, 0xd8e8ff, 19.9, 7, 6, -Math.PI / 2);
    panel(30, 3, 0xa86a4a, 0, -3.5, -19.9);
    const rt = pm.fromScene(sc, 0.035).texture;
    pm.dispose();
    return rt;
  }

  W.build = function (canvasEl) {
    const renderer = new T3.WebGLRenderer({ canvas: canvasEl, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = T3.SRGBColorSpace;
    renderer.toneMapping = T3.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T3.PCFSoftShadowMap;
    const scene = new T3.Scene();
    scene.background = new T3.Color(0x3b2620);
    scene.fog = new T3.Fog(0x3b2620, 150, 320);
    scene.environment = envMap(renderer);
    const camera = new T3.PerspectiveCamera(38, 1, 1, 600);

    const hemi = new T3.HemisphereLight(0xfff0dd, 0x6a3f2a, 0.55); scene.add(hemi);
    const key = new T3.DirectionalLight(0xfff2e0, 2.1);
    key.position.set(-30, 80, 40);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    const sc = key.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 55; sc.bottom = -45; sc.near = 20; sc.far = 200;
    key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
    scene.add(key);
    const fill = new T3.PointLight(0xffc89a, 900, 200, 2); fill.position.set(45, 40, 30); scene.add(fill);
    const rim = new T3.PointLight(0xffe1c8, 500, 160, 2); rim.position.set(-50, 45, -20); scene.add(rim);

    // table
    const woodMap = woodTexture(); woodMap.repeat.set(1 / 60, 1 / 30);
    const plankMap = woodMap.clone(); plankMap.repeat.set(1, 0.3);
    const tableMat = new T3.MeshStandardMaterial({ map: woodMap, roughness: 0.62, metalness: 0 });
    const tableTop = new T3.Mesh(new T3.ExtrudeGeometry(roundedRect(160, 74, 3), { depth: 5, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8, bevelSegments: 3, curveSegments: 6 }), tableMat);
    tableTop.rotation.x = -Math.PI / 2; tableTop.position.set(0, -5.8, -4);
    tableTop.receiveShadow = true; scene.add(tableTop);
    const legMat = new T3.MeshStandardMaterial({ color: 0x6d4026, roughness: 0.6 });
    for (const [x, z] of [[-74, 28], [74, 28], [-74, -36], [74, -36]]) {
      const leg = new T3.Mesh(new T3.CylinderGeometry(2.2, 1.8, 70, 16), legMat);
      leg.position.set(x, -41, z); scene.add(leg);
    }
    const floor = new T3.Mesh(new T3.PlaneGeometry(600, 600), new T3.MeshStandardMaterial({ color: 0x5a3a2c, roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -76; scene.add(floor);
    const wall = new T3.Mesh(new T3.PlaneGeometry(320, 160), new T3.MeshStandardMaterial({ map: tileTexture(), roughness: 0.55 }));
    wall.position.set(0, 40, -42); wall.receiveShadow = true; scene.add(wall);
    const sideWall = new T3.Mesh(new T3.PlaneGeometry(200, 160), new T3.MeshStandardMaterial({ color: 0xc9a48a, roughness: 0.8 }));
    sideWall.position.set(-110, 40, 40); sideWall.rotation.y = Math.PI / 2; scene.add(sideWall);
    const skirting = new T3.Mesh(new T3.BoxGeometry(320, 4, 1.4), new T3.MeshStandardMaterial({ color: 0x7a4b30, roughness: 0.5 }));
    skirting.position.set(0, 1.2, -41.5); scene.add(skirting);

    // silicone mat
    const mat = new T3.Mesh(new T3.ExtrudeGeometry(roundedRect(W.MAT_W, W.MAT_D, 2.4), { depth: 0.2, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 8 }),
      new T3.MeshStandardMaterial({ map: matTexture(), roughness: 0.78, metalness: 0 }));
    // remap cap UVs to 0..1 over the mat
    {
      const uv = mat.geometry.attributes.uv, pos = mat.geometry.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / W.MAT_W + 0.5, pos.getY(i) / W.MAT_D + 0.5);
    }
    mat.rotation.x = -Math.PI / 2; mat.position.y = 0.05; mat.receiveShadow = true; scene.add(mat);

    // melting bowls
    const ceramic = new T3.MeshPhysicalMaterial({ color: 0xf5efe6, roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2 });
    const bowlProfile = [];
    for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; bowlProfile.push(new T3.Vector2(1.6 + Math.sin(a) * 3.2, 0.4 + (1 - Math.cos(a)) * 3.6)); }
    bowlProfile.push(new T3.Vector2(4.95, 4.1), new T3.Vector2(4.7, 4.2));
    for (let i = 12; i >= 0; i--) { const a = i / 12 * Math.PI / 2; bowlProfile.push(new T3.Vector2(1.4 + Math.sin(a) * 3.0, 0.7 + (1 - Math.cos(a)) * 3.4)); }
    const bowlGeo = new T3.LatheGeometry(bowlProfile, 40);
    const bowls = [];
    W.CHOCO_COLORS.forEach((cc, i) => {
      const grp = new T3.Group();
      const bowl = new T3.Mesh(bowlGeo, ceramic); bowl.castShadow = true; grp.add(bowl);
      const foot = new T3.Mesh(new T3.CylinderGeometry(1.8, 2.0, 0.5, 32), ceramic); foot.position.y = 0.25; grp.add(foot);
      const liquid = new T3.Mesh(new T3.CircleGeometry(4.15, 40), new T3.MeshPhysicalMaterial({ color: cc.hex, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 }));
      liquid.rotation.x = -Math.PI / 2; liquid.position.y = 3.25; grp.add(liquid);
      const ring = new T3.Mesh(new T3.TorusGeometry(5.6, 0.22, 8, 48), new T3.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0 }));
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.15; grp.add(ring);
      grp.position.set(-31.5, 0, -11 + i * 11);
      grp.userData = { home: grp.position.clone(), ring, liquid, color: cc };
      scene.add(grp); bowls.push(grp);
    });
    // pouring stream (reused)
    const stream = new T3.Mesh(new T3.CylinderGeometry(0.32, 0.42, 1, 12, 1, true), new T3.MeshPhysicalMaterial({ color: 0x5a3320, roughness: 0.15, clearcoat: 1 }));
    stream.visible = false; scene.add(stream);

    // right-hand props: fragment dish and sprinkle shaker
    const dish = new T3.Group();
    const plate = new T3.Mesh(new T3.LatheGeometry([new T3.Vector2(0, 0.1), new T3.Vector2(5.5, 0.1), new T3.Vector2(6.4, 0.9), new T3.Vector2(6.2, 1.0), new T3.Vector2(5.3, 0.35), new T3.Vector2(0, 0.35)], 48), ceramic);
    plate.castShadow = true; plate.receiveShadow = true; dish.add(plate);
    dish.position.set(31.5, 0, 7); scene.add(dish);
    const dishItems = new T3.Group(); dishItems.position.y = 0.4; dish.add(dishItems);
    const shaker = new T3.Group();
    const glassMat = new T3.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.28, side: T3.DoubleSide, depthWrite: false });
    const shBody = new T3.Mesh(new T3.CylinderGeometry(2.4, 2.4, 6.5, 28, 1, true), glassMat); shBody.position.y = 3.25; shaker.add(shBody);
    const shCap = new T3.Mesh(new T3.CylinderGeometry(2.5, 2.5, 1.4, 28), new T3.MeshStandardMaterial({ color: 0xf2b8c6, roughness: 0.4, metalness: 0.2 })); shCap.position.y = 7.1; shaker.add(shCap);
    const sprGeo = new T3.CapsuleGeometry(0.13, 0.55, 2, 6);
    W.sprinkleGeo = sprGeo;
    W.sprinkleMats = W.SPRINKLE_COLORS.map(c => new T3.MeshStandardMaterial({ color: c, roughness: 0.45 }));
    {
      const rnd = G.rng(9);
      for (let i = 0; i < 70; i++) {
        const m = new T3.Mesh(sprGeo, W.sprinkleMats[i % 5]);
        const a = rnd() * 6.28, r = rnd() * 2.0;
        m.position.set(Math.cos(a) * r, 0.3 + rnd() * 3.6, Math.sin(a) * r);
        m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
        shaker.add(m);
      }
    }
    shaker.position.set(31.5, 0, -8); scene.add(shaker);
    const penGrp = new T3.Group();
    const penBag = new T3.Mesh(new T3.ConeGeometry(1.5, 8, 24, 1, true), new T3.MeshPhysicalMaterial({ color: 0xfaf3ea, roughness: 0.35, transparent: true, opacity: 0.85, side: T3.DoubleSide }));
    penBag.rotation.x = Math.PI; penBag.position.y = 4; penGrp.add(penBag);
    const penTip = new T3.Mesh(new T3.CylinderGeometry(0.12, 0.35, 0.9, 12), new T3.MeshStandardMaterial({ color: 0xd8d8d8, metalness: 0.8, roughness: 0.25 }));
    penTip.position.y = -0.45; penGrp.add(penTip);
    penGrp.rotation.z = 1.25; penGrp.position.set(32, 1.6, 19); scene.add(penGrp);

    // cooling dome (scaled per chocolate)
    const dome = new T3.Group();
    const domeGlass = new T3.MeshPhysicalMaterial({ color: 0xe8f6ff, roughness: 0.08, transparent: true, opacity: 0.18, side: T3.DoubleSide, depthWrite: false, clearcoat: 1 });
    const domeShell = new T3.Mesh(new T3.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), domeGlass);
    domeShell.scale.set(1, 0.72, 1); dome.add(domeShell);
    const frostMat = new T3.MeshStandardMaterial({ color: 0xf4fbff, roughness: 0.9, transparent: true, opacity: 0, side: T3.DoubleSide, depthWrite: false });
    const frost = new T3.Mesh(new T3.SphereGeometry(0.995, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), frostMat);
    frost.scale.set(1, 0.72, 1); dome.add(frost);
    const chrome = new T3.MeshStandardMaterial({ color: 0xdfe6ec, metalness: 1, roughness: 0.18 });
    const band = new T3.Mesh(new T3.TorusGeometry(1, 0.035, 10, 72), chrome); band.rotation.x = Math.PI / 2; band.position.y = 0.02; dome.add(band);
    const knob = new T3.Group(); knob.position.y = 0.72; dome.add(knob);
    const knobBase = new T3.Mesh(new T3.CylinderGeometry(0.09, 0.13, 0.05, 24), chrome); knob.add(knobBase);
    const knobLight = new T3.Mesh(new T3.SphereGeometry(0.075, 20, 12), new T3.MeshStandardMaterial({ color: 0x9fd8ff, emissive: 0x3aa8ff, emissiveIntensity: 1.2, roughness: 0.2 }));
    knobLight.position.y = 0.07; knob.add(knobLight);
    const flakeGeo = new T3.OctahedronGeometry(0.018, 0);
    const flakes = new T3.InstancedMesh(flakeGeo, new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }), 90);
    flakes.frustumCulled = false; dome.add(flakes);
    const flakeData = [];
    { const rnd = G.rng(21); for (let i = 0; i < 90; i++) flakeData.push({ a: rnd() * 6.28, r: 0.2 + rnd() * 0.7, y: rnd() * 0.6, s: 0.4 + rnd() * 0.9, w: 0.3 + rnd() }); }
    dome.visible = false; scene.add(dome);

    // standing thermometer (tube with three coloured zones)
    const thermo = new T3.Group();
    const tStand = new T3.Mesh(new T3.CylinderGeometry(2.2, 2.6, 1.2, 32), new T3.MeshStandardMaterial({ color: 0x6a4630, roughness: 0.5 })); tStand.position.y = 0.6; thermo.add(tStand);
    const zoneH = [0, 4, 12, 18];
    const zoneCols = [0x67b7ff, 0xf3c44c, 0xff6b6b];
    for (let i = 0; i < 3; i++) {
      const z = new T3.Mesh(new T3.CylinderGeometry(1.05, 1.05, zoneH[i + 1] - zoneH[i], 24, 1, true), new T3.MeshStandardMaterial({ color: zoneCols[i], roughness: 0.6, side: T3.DoubleSide }));
      z.position.y = 3 + (zoneH[i] + zoneH[i + 1]) / 2; thermo.add(z);
    }
    const tGlass = new T3.Mesh(new T3.CylinderGeometry(0.75, 0.75, 19, 24), new T3.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false }));
    tGlass.position.y = 12.1; thermo.add(tGlass);
    const bulb = new T3.Mesh(new T3.SphereGeometry(1.25, 24, 16), new T3.MeshStandardMaterial({ color: 0xe8323c, roughness: 0.3 })); bulb.position.y = 2.6; thermo.add(bulb);
    const column = new T3.Mesh(new T3.CylinderGeometry(0.42, 0.42, 1, 16), new T3.MeshStandardMaterial({ color: 0xe8323c, roughness: 0.3, emissive: 0x400000 }));
    thermo.add(column);
    const tCap = new T3.Mesh(new T3.SphereGeometry(0.78, 16, 8), chrome); tCap.position.y = 21.6; thermo.add(tCap);
    thermo.position.set(40, 0, -24); thermo.visible = true; scene.add(thermo);
    const thermoHome = thermo.position.clone();
    const setTemp = function (T) {
      // -8..42 °C → 0..18 along the tube; zones: blue <6, gold 6..22, red >22
      const f = (T + 8) / 50;
      const map = T < 6 ? (T + 8) / 14 * 4 : T < 22 ? 4 + (T - 6) / 16 * 8 : 12 + (T - 22) / 20 * 6;
      const h = Math.max(0.2, Math.min(18, map));
      column.scale.y = h; column.position.y = 3 + h / 2;
      column.material.color.setHSL(0.0 + (1 - f) * 0.0, 0.8, 0.5);
    };
    setTemp(20);

    // fragment jar
    const jar = new T3.Group();
    const jarGlass = new T3.MeshPhysicalMaterial({ color: 0xf4fbff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.2, side: T3.DoubleSide, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.05 });
    const jarProfile = [new T3.Vector2(0, 0), new T3.Vector2(6.2, 0), new T3.Vector2(6.8, 0.6), new T3.Vector2(6.8, 20.5), new T3.Vector2(6.0, 22.0), new T3.Vector2(5.4, 23.4), new T3.Vector2(5.7, 24.2), new T3.Vector2(5.2, 24.4)];
    const jarMesh = new T3.Mesh(new T3.LatheGeometry(jarProfile, 48), jarGlass); jar.add(jarMesh);
    const jarBase = new T3.Mesh(new T3.CylinderGeometry(6.3, 6.3, 0.6, 48), new T3.MeshPhysicalMaterial({ color: 0xe0f0f4, roughness: 0.1, transparent: true, opacity: 0.5 }));
    jarBase.position.y = 0.3; jar.add(jarBase);
    const cork = new T3.Mesh(new T3.CylinderGeometry(5.3, 4.9, 3.2, 32), new T3.MeshStandardMaterial({ color: 0xc89a6a, roughness: 0.85 }));
    cork.position.set(9.5, 1.6, 4); cork.rotation.z = 0.0; cork.castShadow = true;
    const ribbon = new T3.Mesh(new T3.TorusGeometry(6.85, 0.35, 8, 48), new T3.MeshStandardMaterial({ color: 0xe07a96, roughness: 0.5 }));
    ribbon.rotation.x = Math.PI / 2; ribbon.position.y = 17; jar.add(ribbon);
    const pile = new T3.Group(); jar.add(pile);
    jar.position.set(-36, 0, -27); scene.add(jar); scene.add(cork); cork.position.add(jar.position);

    // record shelf on the back wall: 2 tiers × 6 stands
    const shelf = new T3.Group();
    const plankMat = new T3.MeshStandardMaterial({ map: plankMap, roughness: 0.55 });
    const slots = [];
    [26, 46].forEach((y, tier) => {
      const plank = new T3.Mesh(new T3.BoxGeometry(84, 1.6, 9), plankMat);
      plank.position.set(0, y, -37.5); plank.castShadow = true; plank.receiveShadow = true; shelf.add(plank);
      for (const bx of [-38, 38]) {
        const br = new T3.Mesh(new T3.BoxGeometry(1.2, 6, 1.2), legMat); br.position.set(bx, y - 3.6, -40.8); shelf.add(br);
      }
      for (let k = 0; k < 6; k++) {
        const x = -35 + k * 14;
        const stand = new T3.Group();
        stand.position.set(x, y + 0.8, -36.5);
        const back = new T3.Mesh(new T3.ExtrudeGeometry(roundedRect(11, 9.5, 1.4), { depth: 0.5, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 2 }), new T3.MeshStandardMaterial({ color: 0xf3e6d6, roughness: 0.7 }));
        back.position.set(0, 5.2, -1.2); back.rotation.x = -0.22; back.castShadow = true; stand.add(back);
        const lip = new T3.Mesh(new T3.BoxGeometry(11, 0.8, 1.2), plankMat); lip.position.set(0, 0.6, 1.4); stand.add(lip);
        const anchor = new T3.Object3D(); anchor.position.set(0, 5.2, -0.4); anchor.rotation.x = Math.PI / 2 - 0.22; stand.add(anchor);
        const dot = new T3.Mesh(new T3.CircleGeometry(0.5, 16), new T3.MeshBasicMaterial({ color: 0xd9b48f }));
        dot.position.set(0, 1.8, -0.9); dot.rotation.x = -0.22; stand.add(dot);
        shelf.add(stand);
        slots.push({ stand, anchor, dot, filled: false, tier, k });
      }
    });
    scene.add(shelf);

    // pendant lamp
    const lamp = new T3.Group();
    const shade = new T3.Mesh(new T3.ConeGeometry(9, 7, 40, 1, true), new T3.MeshStandardMaterial({ color: 0xe9c46a, roughness: 0.4, metalness: 0.3, side: T3.DoubleSide }));
    lamp.add(shade);
    const bulbL = new T3.Mesh(new T3.SphereGeometry(2.2, 20, 12), new T3.MeshBasicMaterial({ color: 0xfff3d6 })); bulbL.position.y = -2.6; lamp.add(bulbL);
    const cord = new T3.Mesh(new T3.CylinderGeometry(0.2, 0.2, 60, 6), legMat); cord.position.y = 33; lamp.add(cord);
    lamp.position.set(-8, 92, -6); scene.add(lamp);

    const chef = buildChef();
    chef.group.position.set(-22, 0, -27);
    chef.group.rotation.y = 0.35;
    scene.add(chef.group);

    const world = {
      renderer, scene, camera, key, mat, bowls, stream, dish, dishItems, shaker, penGrp,
      dome, domeShell, domeGlass, frost, frostMat, knobLight, flakes, flakeData,
      thermo, thermoHome, setTemp, jar, pile, jarTop: 0.6, shelf, slots, chef, woodMap
    };
    return world;
  };

  // A small bear pâtissier built from spheres and capsules.
  function buildChef() {
    const fur = new T3.MeshStandardMaterial({ color: 0xa56a3e, roughness: 0.92 });
    const furLight = new T3.MeshStandardMaterial({ color: 0xe6c39a, roughness: 0.9 });
    const white = new T3.MeshStandardMaterial({ color: 0xfffaf3, roughness: 0.75 });
    const black = new T3.MeshPhysicalMaterial({ color: 0x140c08, roughness: 0.15, clearcoat: 1 });
    const pink = new T3.MeshStandardMaterial({ color: 0xf2a0b5, roughness: 0.7 });
    const g = new T3.Group();
    const body = new T3.Group(); g.add(body);
    const torso = new T3.Mesh(new T3.SphereGeometry(4.2, 32, 24), fur); torso.scale.set(1, 1.08, 0.92); torso.position.y = 5.2; torso.castShadow = true; body.add(torso);
    const apron = new T3.Mesh(new T3.SphereGeometry(4.25, 32, 24, -1.1, 2.2, 0.75, 1.6), white); apron.scale.copy(torso.scale); apron.position.copy(torso.position); body.add(apron);
    const pocket = new T3.Mesh(new T3.CircleGeometry(0.9, 20), pink); pocket.position.set(0, 4.3, 3.98); body.add(pocket);
    const headPivot = new T3.Group(); headPivot.position.y = 10.4; body.add(headPivot);
    const head = new T3.Mesh(new T3.SphereGeometry(3.4, 32, 24), fur); head.castShadow = true; headPivot.add(head);
    const muzzle = new T3.Mesh(new T3.SphereGeometry(1.45, 24, 16), furLight); muzzle.scale.set(1.15, 0.85, 0.8); muzzle.position.set(0, -0.9, 2.85); headPivot.add(muzzle);
    const nose = new T3.Mesh(new T3.SphereGeometry(0.5, 16, 12), black); nose.scale.set(1.3, 0.9, 0.9); nose.position.set(0, -0.5, 3.95); headPivot.add(nose);
    const eyes = [];
    for (const s of [-1, 1]) {
      const eye = new T3.Mesh(new T3.SphereGeometry(0.38, 16, 12), black); eye.position.set(s * 1.25, 0.45, 3.05); headPivot.add(eye); eyes.push(eye);
      const hl = new T3.Mesh(new T3.SphereGeometry(0.11, 8, 6), new T3.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(s * 1.25 + 0.12, 0.6, 3.4); headPivot.add(hl);
      const ear = new T3.Mesh(new T3.SphereGeometry(1.15, 20, 14), fur); ear.scale.set(1, 1, 0.6); ear.position.set(s * 2.45, 2.55, -0.2); headPivot.add(ear);
      const inner = new T3.Mesh(new T3.SphereGeometry(0.65, 16, 10), pink); inner.scale.set(1, 1, 0.4); inner.position.set(s * 2.45, 2.5, 0.35); headPivot.add(inner);
      const cheek = new T3.Mesh(new T3.CircleGeometry(0.5, 16), new T3.MeshBasicMaterial({ color: 0xff9db5, transparent: true, opacity: 0.55 }));
      cheek.position.set(s * 2.0, -0.7, 2.75); cheek.rotation.y = s * 0.6; headPivot.add(cheek);
    }
    const hat = new T3.Group(); hat.position.set(0, 2.4, -0.3); hat.rotation.x = -0.12; headPivot.add(hat);
    const hatBand = new T3.Mesh(new T3.CylinderGeometry(2.3, 2.4, 1.6, 28), white); hatBand.position.y = 0.6; hat.add(hatBand);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * 6.28;
      const puff = new T3.Mesh(new T3.SphereGeometry(1.45, 18, 12), white); puff.position.set(Math.cos(a) * 1.3, 2.4, Math.sin(a) * 1.3); hat.add(puff);
    }
    const puffTop = new T3.Mesh(new T3.SphereGeometry(1.7, 18, 12), white); puffTop.position.y = 2.9; hat.add(puffTop);
    const arms = [];
    for (const s of [-1, 1]) {
      const sh = new T3.Group(); sh.position.set(s * 3.6, 7.4, 0.3); body.add(sh);
      const arm = new T3.Mesh(new T3.CapsuleGeometry(1.0, 2.8, 4, 12), fur); arm.position.y = -2.0; arm.castShadow = true; sh.add(arm);
      const paw = new T3.Mesh(new T3.SphereGeometry(0.75, 14, 10), furLight); paw.position.y = -3.6; paw.scale.set(1, 0.8, 1); sh.add(paw);
      sh.rotation.z = s * 0.35;
      arms.push(sh);
    }
    for (const s of [-1, 1]) {
      const leg = new T3.Mesh(new T3.SphereGeometry(1.6, 18, 12), fur); leg.scale.set(1, 0.7, 1.25); leg.position.set(s * 2.0, 0.9, 0.8); leg.castShadow = true; g.add(leg);
      const pad = new T3.Mesh(new T3.CircleGeometry(0.75, 16), furLight); pad.position.set(s * 2.0, 0.9, 2.75); g.add(pad);
    }
    const chef = { group: g, body, headPivot, arms, eyes, mood: 'idle', moodT: 0, lookAt: new T3.Vector3(0, 0, 0) };
    chef.setMood = function (m) { if (chef.mood !== m) { chef.mood = m; chef.moodT = 0; } };
    chef.update = function (dt, t) {
      chef.moodT += dt;
      const mt = chef.moodT;
      let bodyY = 0, armL = 0.35, armR = -0.35, armFwd = 0, headTilt = 0, headNod = 0, squash = 1;
      const local = g.worldToLocal(chef.lookAt.clone());
      const yaw = Math.max(-1, Math.min(1, Math.atan2(local.x, local.z)));
      const pitch = Math.max(-0.5, Math.min(0.4, -Math.atan2(10 - local.y, Math.hypot(local.x, local.z)) * 0.6));
      switch (chef.mood) {
        case 'joy': {
          const j = Math.abs(Math.sin(mt * 9)) * Math.max(0, 1 - mt / 1.6);
          bodyY = j * 3; armL = 2.6 + Math.sin(mt * 14) * 0.3; armR = -2.6 - Math.sin(mt * 14) * 0.3; squash = 1 + j * 0.05;
          if (mt > 2.2) chef.setMood('idle');
          break;
        }
        case 'oops': {
          armL = 2.2; armR = -2.2; armFwd = -0.9; headTilt = Math.sin(mt * 18) * 0.18 * Math.max(0, 1 - mt / 1.2);
          if (mt > 2.0) chef.setMood('idle');
          break;
        }
        case 'sad': {
          headNod = 0.35; armL = 0.15; armR = -0.15; bodyY = -0.3;
          if (mt > 2.4) chef.setMood('idle');
          break;
        }
        case 'lean': {
          armFwd = -0.6; headNod = 0.2 * Math.min(1, mt * 3); armL = 0.6; armR = -0.6;
          break;
        }
        case 'cheer': {
          bodyY = Math.abs(Math.sin(mt * 6)) * 1.6; armL = 2.4 + Math.sin(mt * 6) * 0.4; armR = -2.4 + Math.sin(mt * 6) * 0.4;
          break;
        }
        default: {
          bodyY = Math.sin(t * 2.1) * 0.15; armL = 0.35 + Math.sin(t * 1.7) * 0.06; armR = -0.35 - Math.sin(t * 1.7) * 0.06;
        }
      }
      body.position.y += (bodyY - body.position.y) * Math.min(1, dt * 14);
      body.scale.y = squash;
      chef.arms[0].rotation.z += (-armL - chef.arms[0].rotation.z) * Math.min(1, dt * 10);
      chef.arms[1].rotation.z += (-armR - chef.arms[1].rotation.z) * Math.min(1, dt * 10);
      for (const a of chef.arms) a.rotation.x += (armFwd - a.rotation.x) * Math.min(1, dt * 8);
      headPivot.rotation.y += (yaw * 0.7 - headPivot.rotation.y) * Math.min(1, dt * 5);
      headPivot.rotation.x += (pitch + headNod - headPivot.rotation.x) * Math.min(1, dt * 5);
      headPivot.rotation.z += (headTilt - headPivot.rotation.z) * Math.min(1, dt * 10);
      const blink = (t % 3.7) < 0.12 ? 0.1 : 1;
      for (const e of eyes) e.scale.y = blink;
    };
    return chef;
  }

  window.W = W;
})();
