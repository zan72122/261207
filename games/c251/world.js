// world.js — renderer, perspective camera, room, rack, shelf, garland, and the child (all real meshes)
(function () {
  'use strict';
  const V3 = THREE.Vector3;
  const W = (window.W = {});

  const stage = document.getElementById('stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf1e2cc);
  scene.fog = new THREE.Fog(0xf1e2cc, 10, 20);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 40);
  camera.position.set(0.2, 1.75, 5.6);
  W.renderer = renderer; W.scene = scene; W.camera = camera;

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 52 : 36;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // ---------- helpers ----------
  function mat(color, o) {
    return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.82, metalness: 0 }, o || {}));
  }
  function mesh(geo, material, parent, x, y, z, noShadow) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x || 0, y || 0, z || 0);
    if (!noShadow) { m.castShadow = true; m.receiveShadow = true; }
    if (parent) parent.add(m);
    return m;
  }
  W.mat = mat; W.mesh = mesh;
  W.metal = mat(0xd6dae0, { metalness: 0.85, roughness: 0.28 });

  function canvasTex(w, h, draw, rx, ry) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx || 1, ry || 1);
    t.anisotropy = 4;
    return t;
  }
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  // ---------- light ----------
  scene.add(new THREE.HemisphereLight(0xfff7ea, 0x9b7b5b, 0.9));
  const sun = new THREE.DirectionalLight(0xfff0d8, 1.75);
  sun.position.set(2.6, 5.2, 3.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -3, near: 0.5, far: 16 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xdfe9ff, 0.45);
  fill.position.set(-3, 2.5, 4);
  scene.add(fill);

  // ---------- room ----------
  const room = new THREE.Group(); scene.add(room);
  const floorTex = canvasTex(512, 512, (g, w, h) => {
    const r = rng(7);
    const rows = 8;
    for (let i = 0; i < rows; i++) {
      let x = -r() * 200;
      while (x < w) {
        const len = 160 + r() * 200;
        const l = 62 + r() * 10;
        g.fillStyle = `hsl(30, ${38 + r() * 10}%, ${l}%)`;
        g.fillRect(x, i * (h / rows), len, h / rows);
        g.fillStyle = 'rgba(90,55,30,.35)';
        g.fillRect(x, i * (h / rows), 2, h / rows);
        for (let k = 0; k < 5; k++) {
          g.fillStyle = 'rgba(120,80,45,.08)';
          g.fillRect(x + r() * len, i * (h / rows) + r() * (h / rows), 40 + r() * 60, 1.5);
        }
        x += len;
      }
      g.fillStyle = 'rgba(90,55,30,.4)';
      g.fillRect(0, i * (h / rows), w, 2);
    }
  }, 4, 3);
  const floor = mesh(new THREE.PlaneGeometry(16, 12), mat(0xffffff, { map: floorTex, roughness: 0.7 }), room, 0, 0, 1.2);
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false;

  const wallTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#f7ead6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f0dcc0';
    for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 28, h);
    g.fillStyle = '#e9b9a3';
    for (let y = 16; y < h; y += 64) for (let x = 46; x < w; x += 64) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  }, 8, 3);
  const wallMat = mat(0xffffff, { map: wallTex, roughness: 0.95 });
  const back = mesh(new THREE.PlaneGeometry(16, 6), wallMat, room, 0, 3, -2.6); back.castShadow = false;
  const left = mesh(new THREE.PlaneGeometry(12, 6), wallMat, room, -4.7, 3, 1.2); left.rotation.y = Math.PI / 2; left.castShadow = false;
  const trim = mat(0xfffbf4);
  mesh(new THREE.BoxGeometry(16, 0.16, 0.05), trim, room, 0, 0.08, -2.575);
  const bb2 = mesh(new THREE.BoxGeometry(12, 0.16, 0.05), trim, room, -4.675, 0.08, 1.2); bb2.rotation.y = Math.PI / 2;

  // window behind the child
  const win = new THREE.Group(); win.position.set(0.55, 2.0, -2.58); room.add(win);
  const skyTex = canvasTex(128, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fc6f0'); gr.addColorStop(1, '#d9eefc');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.9)';
    [[30, 40, 14], [44, 36, 12], [56, 42, 11], [96, 80, 12], [108, 76, 10]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  });
  mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: skyTex }), win, 0, 0, 0.005, true);
  const frame = mat(0xffffff, { roughness: 0.6 });
  [[0, 0.63, 1.76, 0.07], [0, -0.63, 1.86, 0.09], [0, 0, 1.6, 0.04]].forEach(([x, y, w, h]) => mesh(new THREE.BoxGeometry(w, h, 0.07), frame, win, x, y, 0.03));
  [[-0.83, 0], [0.83, 0], [0, 0]].forEach(([x], i) => mesh(new THREE.BoxGeometry(i < 2 ? 0.07 : 0.04, 1.3, 0.07), frame, win, x, 0, 0.03));
  const curtainMat = mat(0xb9d7c9, { roughness: 0.9 });
  [-1, 1].forEach((sgn) => {
    for (let k = 0; k < 4; k++) {
      const c = mesh(new THREE.CylinderGeometry(0.06, 0.075, 1.55, 10), curtainMat, win, sgn * (0.98 + k * 0.09), -0.05, 0.12 + (k % 2) * 0.03);
      c.scale.z = 0.6;
    }
  });
  mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.5, 8), W.metal, win, 0, 0.78, 0.14).rotation.z = Math.PI / 2;

  // rug
  mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.014, 56), mat(0x9ec0d4, { roughness: 1 }), room, 0, 0.007, 0.15).castShadow = false;
  mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.016, 56), mat(0xe5eef3, { roughness: 1 }), room, 0, 0.009, 0.15).castShadow = false;
  mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.018, 48), mat(0xf6c9a8, { roughness: 1 }), room, 0, 0.011, 0.15).castShadow = false;

  // ---------- clothes rack (holds the hoodies still to do) ----------
  const rack = new THREE.Group(); rack.position.set(-2.55, 0, -1.25); room.add(rack);
  const wood = mat(0xc08a57, { roughness: 0.65 });
  [-1.15, 1.15].forEach((x) => {
    mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.9, 12), W.metal, rack, x, 0.98, 0);
    mesh(new THREE.BoxGeometry(0.07, 0.05, 0.7), wood, rack, x, 0.06, 0);
    [-0.3, 0.3].forEach((z) => mesh(new THREE.SphereGeometry(0.04, 12, 8), mat(0x333333), rack, x, 0.03, z));
  });
  const bar = mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.42, 12), W.metal, rack, 0, 1.92, 0); bar.rotation.z = Math.PI / 2;
  W.rack = rack;
  W.rackSlot = (i) => new V3(-0.95 + i * 0.38, 1.92, 0);

  // ---------- shelf for spread hood shapes ----------
  const shelf = new THREE.Group(); shelf.position.set(2.55, 1.42, -2.42); room.add(shelf);
  mesh(new THREE.BoxGeometry(2.3, 0.045, 0.3), wood, shelf, 0, 0, 0);
  [-0.95, 0.95].forEach((x) => mesh(new THREE.BoxGeometry(0.04, 0.16, 0.2), wood, shelf, x, -0.1, -0.03));
  W.shelf = shelf;
  W.shelfSlot = (i) => new V3(-0.92 + i * 0.37, 0.115, 0.02);

  // ---------- garland rope for knots ----------
  const gA = new V3(-3.4, 2.82, -2.5), gB = new V3(3.6, 2.82, -2.5);
  const garlandAt = (t) => new V3(gA.x + (gB.x - gA.x) * t, gA.y - Math.sin(Math.PI * t) * 0.32, gA.z + 0.02);
  const gpts = []; for (let i = 0; i <= 30; i++) gpts.push(garlandAt(i / 30));
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gpts), 80, 0.012, 6, false), mat(0xb98d5e), room);
  [gA, gB].forEach((p) => mesh(new THREE.SphereGeometry(0.035, 12, 8), mat(0xe2574c), room, p.x, p.y, p.z + 0.02));
  W.garlandSlot = (i) => garlandAt((i + 1) / 7);

  // ---------- bench for folded hoodies ----------
  const bench = new THREE.Group(); bench.position.set(2.45, 0, -1.0); room.add(bench);
  mesh(new THREE.BoxGeometry(1.05, 0.05, 0.62), wood, bench, 0, 0.32, 0);
  [[-0.47, -0.25], [0.47, -0.25], [-0.47, 0.25], [0.47, 0.25]].forEach(([x, z]) => mesh(new THREE.BoxGeometry(0.06, 0.32, 0.06), wood, bench, x, 0.16, z));
  W.bench = bench;
  W.stackSlot = (i) => new V3(0, 0.345 + i * 0.078, 0);

  // plant and basket for depth
  const pot = mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.36, 20), mat(0xd9775a), room, 3.9, 0.18, -1.9);
  [[0, 0.55, 0, 0.22], [0.12, 0.72, 0.05, 0.16], [-0.12, 0.7, -0.04, 0.17], [0, 0.88, 0, 0.13]].forEach(([x, y, z, r]) => mesh(new THREE.SphereGeometry(r, 16, 12), mat(0x6fae62), pot, x, y - 0.18, z));
  const basket = mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.42, 24, 1, true), mat(0xd9b27a, { side: THREE.DoubleSide, roughness: 1 }), room, -3.7, 0.21, 0.6);
  mesh(new THREE.TorusGeometry(0.36, 0.025, 8, 28), mat(0xc99c62), basket, 0, 0.21, 0).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 24), mat(0xc99c62), basket, 0, -0.2, 0);

  // ---------- the child ----------
  const SKIN = 0xffd7b5;
  function makeKid() {
    const root = new THREE.Group();
    const body = new THREE.Group(); root.add(body);
    const pants = mat(0x4f6f9a, { roughness: 0.9 });
    const shoe = mat(0xf4f1ea, { roughness: 0.6 });
    const hips = [];
    [-1, 1].forEach((s) => {
      const hip = new THREE.Group(); hip.position.set(s * 0.085, 0.44, 0); body.add(hip);
      mesh(new THREE.CapsuleGeometry(0.068, 0.27, 6, 12), pants, hip, 0, -0.2, 0);
      const sh = mesh(new THREE.SphereGeometry(0.08, 16, 10), shoe, hip, 0, -0.405, 0.035);
      sh.scale.set(1, 0.62, 1.45);
      hips.push(hip);
    });
    const shirt = mesh(new THREE.CylinderGeometry(0.2, 0.215, 0.58, 24), mat(0xfaf3e6), body, 0, 0.72, 0);
    const neck = mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 14), mat(SKIN), body, 0, 1.03, 0.02);

    const head = new THREE.Group(); head.position.set(0, 1.24, 0.05); body.add(head);
    const skin = mat(SKIN, { roughness: 0.75 });
    mesh(new THREE.SphereGeometry(0.2, 32, 24), skin, head);
    const hairMat = mat(0x4a3024, { roughness: 0.7 });
    const hair = mesh(new THREE.SphereGeometry(0.21, 32, 18, 0, Math.PI * 2, 0, 1.45), hairMat, head, 0, 0.01, -0.012);
    hair.rotation.x = -0.42;
    [-0.09, -0.03, 0.035, 0.095].forEach((x, i) => {
      const b = mesh(new THREE.SphereGeometry(0.05, 12, 8), hairMat, head, x, 0.135 - Math.abs(x) * 0.2, 0.13 - Math.abs(x) * 0.15);
      b.scale.set(1.1, 0.7, 0.7); b.rotation.z = (i - 1.5) * 0.25;
    });
    const eyeMat = mat(0x2b1d17, { roughness: 0.35 });
    const white = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyes = [-1, 1].map((s) => {
      const e = new THREE.Group(); e.position.set(s * 0.068, 0.012, 0.181); head.add(e);
      mesh(new THREE.SphereGeometry(0.025, 16, 12), eyeMat, e, 0, 0, 0, true).scale.set(1, 1.18, 0.6);
      mesh(new THREE.SphereGeometry(0.008, 8, 6), white, e, 0.008, 0.01, 0.014, true);
      return e;
    });
    const cheekMat = mat(0xff9e9a, { roughness: 0.9, transparent: true, opacity: 0.75 });
    [-1, 1].forEach((s) => { const c = mesh(new THREE.SphereGeometry(0.035, 12, 8), cheekMat, head, s * 0.112, -0.048, 0.157, true); c.scale.set(1, 0.6, 0.4); });
    mesh(new THREE.SphereGeometry(0.014, 10, 8), skin, head, 0, -0.022, 0.2, true);
    const mouthMat = mat(0x9c3b37, { roughness: 0.5 });
    const smile = mesh(new THREE.TorusGeometry(0.032, 0.0075, 6, 18, Math.PI), mouthMat, head, 0, -0.06, 0.188, true);
    smile.rotation.z = Math.PI;
    const ooh = mesh(new THREE.TorusGeometry(0.016, 0.007, 6, 16), mouthMat, head, 0, -0.075, 0.186, true);
    ooh.visible = false;

    const arms = [-1, 1].map((s) => {
      const a = new THREE.Group(); a.position.set(s * 0.232, 0.965, 0.0); body.add(a);
      a.rotation.z = s * 0.13;
      const sleeve = mesh(new THREE.CapsuleGeometry(0.058, 0.3, 6, 12), mat(0xfaf3e6), a, 0, -0.2, 0);
      const hand = mesh(new THREE.SphereGeometry(0.056, 16, 12), skin, a, 0, -0.44, 0.015);
      return { pivot: a, sleeve, hand };
    });

    const kid = { root, body, hips, head, eyes, smile, ooh, arms, shirt, neck, face: 'smile', faceT: 0 };
    kid.setFace = function (f) {
      if (kid.face === f) return;
      kid.face = f;
      smile.visible = f === 'smile' || f === 'sad' || f === 'squint';
      ooh.visible = f === 'o';
      smile.rotation.z = f === 'sad' ? 0 : Math.PI;
      smile.position.y = f === 'sad' ? -0.085 : -0.06;
    };
    kid.animate = function (t, dt, o) {
      // o: {walk (0..1), walkPhase, lean, pitch, jump, lookX}
      const sw = Math.sin(o.walkPhase) * 0.55 * o.walk;
      hips[0].rotation.x = sw; hips[1].rotation.x = -sw;
      arms[0].pivot.rotation.x = -sw * 0.8; arms[1].pivot.rotation.x = sw * 0.8;
      arms[0].pivot.rotation.z = -0.13 - o.armUp; arms[1].pivot.rotation.z = 0.13 + o.armUp;
      body.position.y = Math.abs(Math.sin(o.walkPhase)) * 0.035 * o.walk + o.jump + Math.sin(t * 2.1) * 0.004;
      body.rotation.z = o.lean;
      body.rotation.x = o.pitch;
      head.rotation.y = o.lookX * 0.35;
      head.rotation.z = -o.lookX * 0.08 + o.tilt;
      const blink = (t % 3.7) < 0.12 ? 0.15 : 1;
      const eyeY = (kid.face === 'squint' ? 0.32 : kid.face === 'sad' ? 0.62 : 1) * blink;
      eyes.forEach((e) => { e.scale.y = eyeY; });
    };
    return kid;
  }
  W.makeKid = makeKid;

  // ---------- small helpers for play ----------
  W.toScreen = function (v) {
    const p = v.clone().project(camera);
    const r = renderer.domElement.getBoundingClientRect();
    return { x: (p.x * 0.5 + 0.5) * r.width + r.left, y: (-p.y * 0.5 + 0.5) * r.height + r.top, z: p.z };
  };
  const ray = new THREE.Raycaster();
  W.rayToPlane = function (cx, cy, plane, out) {
    const r = renderer.domElement.getBoundingClientRect();
    const nd = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(nd, camera);
    return ray.ray.intersectPlane(plane, out || new V3());
  };
})();
