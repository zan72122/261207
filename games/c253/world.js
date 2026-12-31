// c253 にんじゃ エアホッケー — 道場・台・打ち具・玉・旗・粒子・音
(function () {
  'use strict';
  const T = THREE;
  const W = (window.W = {});
  const HW = (W.HW = 5), HL = (W.HL = 8.5), GW = (W.GW = 2.3);
  W.RM = 0.75; W.RN = 0.85; W.R0 = 0.42; W.RB = 0.95;
  W.FLOOR = -2.6;
  W.FLAGS = 12;

  // ---------- renderer / scene / camera ----------
  const canvas = document.getElementById('view');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const scene = new T.Scene();
  scene.background = new T.Color(0x2b1f33);
  scene.fog = new T.Fog(0x2b1f33, 34, 80);
  const camera = new T.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 200);
  camera.position.set(0, 10.5, 15.5);
  camera.lookAt(0, 0, -2);
  W.renderer = renderer; W.scene = scene; W.camera = camera;

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    // 縦長画面でも台の幅が切れないよう視野を広げる
    camera.fov = camera.aspect < 1.2 ? 58 : 48;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  // ---------- lights ----------
  scene.add(new T.HemisphereLight(0xfff1dc, 0x3a2a40, 0.75));
  const sun = new T.DirectionalLight(0xfff4e0, 1.9);
  sun.position.set(-7, 18, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -16; sc.right = 16; sc.top = 18; sc.bottom = -18; sc.near = 1; sc.far = 50;
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  const warm = new T.PointLight(0xffa860, 0.9, 40, 1.6);
  warm.position.set(0, 7, -12);
  scene.add(warm);

  // ---------- helpers ----------
  function tex(w, h, draw, rep) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    draw(g, w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  }
  W.tex = tex;
  function std(color, o) { return new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.7, metalness: 0.0 }, o || {})); }
  W.std = std;
  function mesh(geo, mat, x, y, z, parent, shadow) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
    (parent || scene).add(m);
    return m;
  }
  W.mesh = mesh;
  function starShape(points, ro, ri) {
    const s = new T.Shape();
    for (let i = 0; i < points * 2; i++) {
      const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? ri : ro;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
    }
    s.closePath();
    return s;
  }
  W.starShape = starShape;

  // ---------- dojo ----------
  const woodTex = tex(512, 512, (g, w, h) => {
    for (let i = 0; i < 8; i++) {
      const y = (i * h) / 8;
      const l = 150 + ((i * 37) % 5) * 9;
      g.fillStyle = `rgb(${l + 40},${l - 10},${l - 70})`;
      g.fillRect(0, y, w, h / 8);
      g.strokeStyle = 'rgba(70,40,20,0.35)';
      g.lineWidth = 3;
      g.strokeRect(0, y, w, h / 8);
      g.strokeStyle = 'rgba(90,55,25,0.18)';
      g.lineWidth = 1;
      for (let k = 0; k < 6; k++) {
        g.beginPath();
        const yy = y + 6 + k * 9;
        g.moveTo(0, yy);
        for (let x = 0; x <= w; x += 32) g.lineTo(x, yy + Math.sin(x * 0.03 + i + k) * 3);
        g.stroke();
      }
      const off = (i * 173) % w;
      g.fillStyle = 'rgba(60,35,15,0.4)';
      g.fillRect(off, y, 3, h / 8);
    }
  }, [10, 10]);
  const floor = mesh(new T.PlaneGeometry(110, 110), std(0xffffff, { map: woodTex, roughness: 0.85 }), 0, W.FLOOR, 0);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;

  // tatami under the table
  const tatamiTex = tex(256, 512, (g, w, h) => {
    g.fillStyle = '#b9b56a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { g.fillStyle = y % 8 ? 'rgba(90,90,30,0.12)' : 'rgba(255,255,200,0.08)'; g.fillRect(0, y, w, 2); }
    g.fillStyle = '#2d3a2a'; g.fillRect(0, 0, 14, h); g.fillRect(w - 14, 0, 14, h);
  });
  for (let i = -1; i <= 1; i += 2) {
    for (let j = 0; j < 2; j++) {
      const t = mesh(new T.BoxGeometry(7, 0.12, 14), std(0xffffff, { map: tatamiTex, roughness: 0.95 }), i * 3.6, W.FLOOR + 0.06, -7 + j * 14);
      t.castShadow = false;
    }
  }

  const shojiTex = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,220,160,0.25)'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#5a3a22'; g.lineWidth = 7;
    g.strokeRect(0, 0, w, h);
    g.lineWidth = 4;
    for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo((k * w) / 4, 0); g.lineTo((k * w) / 4, h); g.stroke(); }
    for (let k = 1; k < 3; k++) { g.beginPath(); g.moveTo(0, (k * h) / 3); g.lineTo(w, (k * h) / 3); g.stroke(); }
  }, [14, 3]);
  const shojiMat = std(0xffffff, { map: shojiTex, roughness: 0.9, emissive: 0x3a2a18, emissiveIntensity: 0.35 });
  const back = mesh(new T.BoxGeometry(80, 15, 0.6), shojiMat, 0, W.FLOOR + 7.5, -27);
  back.castShadow = false;
  for (const sx of [-1, 1]) {
    const side = mesh(new T.BoxGeometry(0.6, 15, 80), shojiMat, sx * 28, W.FLOOR + 7.5, -4);
    side.castShadow = false;
  }
  const beamMat = std(0x4a2c1a, { roughness: 0.6 });
  mesh(new T.BoxGeometry(80, 1.0, 1.0), beamMat, 0, W.FLOOR + 15, -26.6);
  mesh(new T.BoxGeometry(80, 0.6, 1.0), beamMat, 0, W.FLOOR + 0.3, -26.6);
  const pillarMat = std(0xa3352a, { roughness: 0.5 });
  for (const px of [-20, -9, 9, 20]) mesh(new T.CylinderGeometry(0.6, 0.6, 15, 16), pillarMat, px, W.FLOOR + 7.5, -26);
  for (const pz of [-18, -6, 6]) for (const sx of [-1, 1]) mesh(new T.CylinderGeometry(0.6, 0.6, 15, 16), pillarMat, sx * 27.4, W.FLOOR + 7.5, pz);

  // round window: moon and bamboo
  const moonTex = tex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#1c2a5a'); gr.addColorStop(1, '#5a4a8a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(330, 170, 80, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,246,208,0.15)'; g.beginPath(); g.arc(330, 170, 120, 0, 7); g.fill();
    g.strokeStyle = '#1b2a1e'; g.lineCap = 'round';
    for (const [x, wd] of [[90, 26], [150, 18], [420, 22]]) {
      g.lineWidth = wd; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 10, 0); g.stroke();
      g.lineWidth = 4;
      for (let y = 40; y < h; y += 90) { g.beginPath(); g.moveTo(x - wd, y); g.lineTo(x + wd + 8, y + 2); g.stroke(); }
      g.fillStyle = '#1b2a1e';
      for (let y = 30; y < h; y += 110) { g.beginPath(); g.ellipse(x + 40, y, 46, 10, -0.4, 0, 7); g.fill(); }
    }
  });
  const win = mesh(new T.CircleGeometry(5, 48), new T.MeshBasicMaterial({ map: moonTex }), 0, W.FLOOR + 8.6, -26.6, null, false);
  mesh(new T.TorusGeometry(5.1, 0.35, 12, 64), beamMat, 0, W.FLOOR + 8.6, -26.5);
  // ink-circle scrolls (no letters)
  const ensoTex = tex(128, 384, (g, w, h) => {
    g.fillStyle = '#f2e8cf'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#6a3a24'; g.fillRect(0, 0, w, 18); g.fillRect(0, h - 18, w, 18);
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 12; g.lineCap = 'round';
    g.beginPath(); g.arc(w / 2, 150, 40, 0.4, Math.PI * 2 - 0.2); g.stroke();
    g.fillStyle = '#c02a2a'; g.fillRect(w / 2 - 9, 300, 18, 18);
  });
  for (const sx of [-1, 1]) {
    const s = mesh(new T.PlaneGeometry(2.4, 7.2), std(0xffffff, { map: ensoTex, roughness: 0.9 }), sx * 13.5, W.FLOOR + 8.5, -26.6, null, false);
    s.castShadow = false;
  }
  // bamboo clumps
  const bambooMat = std(0x5f8f3a, { roughness: 0.5 });
  const nodeMat = std(0x456b2a, { roughness: 0.5 });
  for (const [bx, bz] of [[-17, -20], [-15.5, -21], [17, -20], [18.5, -18.5], [-20, -12], [20, -11]]) {
    const hgt = 11 + ((bx * 7) % 3);
    mesh(new T.CylinderGeometry(0.28, 0.32, hgt, 12), bambooMat, bx, W.FLOOR + hgt / 2, bz);
    for (let y = 1.6; y < hgt; y += 1.8) {
      const n = mesh(new T.TorusGeometry(0.3, 0.06, 6, 12), nodeMat, bx, W.FLOOR + y, bz);
      n.rotation.x = Math.PI / 2;
    }
  }
  // hanging lanterns
  const lanternMat = std(0xffb35c, { emissive: 0xff8a2a, emissiveIntensity: 1.4, roughness: 0.6 });
  const capMat = std(0x222222, { roughness: 0.5 });
  for (const [lx, lz] of [[-10, -16], [10, -16], [-14, -4], [14, -4], [-12, 8], [12, 8]]) {
    const y = W.FLOOR + 10.5;
    mesh(new T.CylinderGeometry(0.75, 0.75, 1.4, 16), lanternMat, lx, y, lz, null, false);
    mesh(new T.CylinderGeometry(0.5, 0.6, 0.2, 16), capMat, lx, y + 0.8, lz, null, false);
    mesh(new T.CylinderGeometry(0.6, 0.5, 0.2, 16), capMat, lx, y - 0.8, lz, null, false);
    mesh(new T.CylinderGeometry(0.03, 0.03, 5, 4), capMat, lx, y + 3.3, lz, null, false);
  }

  // ---------- table ----------
  const feltTex = tex(600, 1020, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#1d2f66'); gr.addColorStop(0.5, '#27428a'); gr.addColorStop(1, '#2c3f7a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // seigaiha waves
    g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 2;
    const R = 30;
    for (let row = 0; row < h / (R * 0.5) + 2; row++) {
      for (let col = -1; col < w / (R * 2) + 2; col++) {
        const cx = col * R * 2 + (row % 2 ? R : 0), cy = row * R * 0.5;
        for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(cx, cy, (R * k) / 3, Math.PI, 0); g.stroke(); }
      }
    }
    // air holes
    g.fillStyle = 'rgba(5,10,30,0.35)';
    for (let y = 15; y < h; y += 30) for (let x = 15; x < w; x += 30) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }
    // markings
    g.strokeStyle = '#e8443c'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    g.lineWidth = 5; g.beginPath(); g.arc(w / 2, h / 2, 90, 0, 7); g.stroke();
    g.fillStyle = '#e8443c'; g.beginPath(); g.arc(w / 2, h / 2, 14, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 5;
    const gp = (GW / (HW * 2)) * w;
    g.beginPath(); g.arc(w / 2, 0, gp * 1.3, 0, Math.PI); g.stroke();
    g.beginPath(); g.arc(w / 2, h, gp * 1.3, Math.PI, 0); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, h * 0.25); g.lineTo(w, h * 0.25); g.moveTo(0, h * 0.75); g.lineTo(w, h * 0.75); g.stroke();
  });
  const felt = mesh(new T.PlaneGeometry(HW * 2, HL * 2), std(0xffffff, { map: feltTex, roughness: 0.32, metalness: 0.05 }), 0, 0, 0);
  felt.rotation.x = -Math.PI / 2;
  felt.castShadow = false;
  const frameMat = std(0x3b2216, { roughness: 0.45 });
  const lacquer = std(0x7a1e1a, { roughness: 0.3, metalness: 0.1 });
  mesh(new T.BoxGeometry(HW * 2 + 2.6, 0.9, HL * 2 + 2.6), frameMat, 0, -0.5, 0);
  mesh(new T.BoxGeometry(HW * 2 + 2.9, 0.18, HL * 2 + 2.9), std(0xc9a24a, { roughness: 0.35, metalness: 0.6 }), 0, -0.98, 0);
  for (const lx of [-1, 1]) for (const lz of [-1, 1]) mesh(new T.BoxGeometry(0.8, 1.6, 0.8), frameMat, lx * (HW + 0.6), -1.8, lz * (HL + 0.6));
  // rails
  const railH = 0.55;
  for (const sx of [-1, 1]) mesh(new T.BoxGeometry(0.5, railH, HL * 2 + 1.0), lacquer, sx * (HW + 0.25), railH / 2, 0);
  const endLen = HW + 0.5 - GW;
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) mesh(new T.BoxGeometry(endLen, railH, 0.5), lacquer, sx * (GW + endLen / 2), railH / 2, sz * (HL + 0.25));
  // goal mouths
  const holeMat = new T.MeshBasicMaterial({ color: 0x07070c });
  for (const sz of [-1, 1]) {
    const hole = mesh(new T.BoxGeometry(GW * 2, 0.08, 1.0), holeMat, 0, -0.03, sz * (HL + 0.5), null, false);
    hole.receiveShadow = false;
    mesh(new T.BoxGeometry(0.22, 0.75, 0.6), std(0xd8b04a, { metalness: 0.7, roughness: 0.3 }), -GW - 0.05, 0.37, sz * (HL + 0.25));
    mesh(new T.BoxGeometry(0.22, 0.75, 0.6), std(0xd8b04a, { metalness: 0.7, roughness: 0.3 }), GW + 0.05, 0.37, sz * (HL + 0.25));
  }

  // glow strips (wall light): segments along both side rails and end rails
  const strips = [];
  const SEG = 17;
  for (const sx of [-1, 1]) {
    for (let i = 0; i < SEG; i++) {
      const z = -HL + (i + 0.5) * ((HL * 2) / SEG);
      const m = new T.MeshBasicMaterial({ color: 0x1a4050, toneMapped: false });
      const s = mesh(new T.BoxGeometry(0.06, 0.16, (HL * 2) / SEG - 0.08), m, sx * (HW + 0.01), 0.33, z, null, false);
      strips.push({ m, mesh: s, pos: (z + HL) / (HL * 2), side: sx });
    }
  }
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) {
    const m = new T.MeshBasicMaterial({ color: 0x1a4050, toneMapped: false });
    const s = mesh(new T.BoxGeometry(endLen - 0.1, 0.16, 0.06), m, sx * (GW + endLen / 2), 0.33, sz * (HL + 0.01), null, false);
    strips.push({ m, mesh: s, pos: sz < 0 ? 0 : 1, side: sx });
  }
  const railLights = [-1, 1].map((sx) => { const p = new T.PointLight(0x55e0ff, 0, 14, 1.5); p.position.set(sx * (HW - 0.3), 0.9, 0); scene.add(p); return p; });
  const WALL_COLORS = [0x1a4050, 0x37d6ff, 0xffd84a, 0xff7ad8];
  W.walls = { strips, lights: railLights, level: 0, wave: -1, flash: 0, hitFlash: [] };
  W.updateWalls = function (dt, t) {
    const wl = W.walls;
    const base = new T.Color(WALL_COLORS[wl.level]);
    const lvl = wl.level;
    const intensity = lvl === 0 ? 0.55 : 0.9 + lvl * 0.35;
    if (wl.wave >= 0) { wl.wave += dt * 1.6; if (wl.wave > 1.6) wl.wave = -1; }
    wl.flash = Math.max(0, wl.flash - dt * 1.5);
    for (const s of strips) {
      let k = intensity * (0.85 + 0.15 * Math.sin(t * 3 + s.pos * 9));
      if (wl.wave >= 0) { const d = Math.abs(s.pos - wl.wave); k += Math.max(0, 1 - d * 5) * 2.2; }
      k += wl.flash * 1.5;
      s.m.color.copy(base).multiplyScalar(k);
    }
    for (const L of railLights) { L.color.set(WALL_COLORS[Math.max(1, lvl)]); L.intensity = lvl * 1.6 + wl.flash * 3 + (wl.wave >= 0 ? 2 : 0); }
  };

  // ---------- flags ----------
  const flagTex = (bg, draw) => tex(128, 84, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); draw(g, w, h); });
  const playerFlagTex = flagTex('#d8343a', (g, w, h) => { g.fillStyle = '#fff6e6'; g.beginPath(); g.arc(w * 0.55, h / 2, 24, 0, 7); g.fill(); g.fillStyle = '#d8343a'; g.beginPath(); g.arc(w * 0.55, h / 2, 9, 0, 7); g.fill(); });
  const ninjaFlagTex = flagTex('#262b52', (g, w, h) => {
    g.fillStyle = '#e9ecff'; g.save(); g.translate(w * 0.55, h / 2); g.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const r = i % 2 ? 7 : 26; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.closePath(); g.fill(); g.fillStyle = '#262b52'; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill(); g.restore();
  });
  const poleMat = std(0x2a1a10, { roughness: 0.5 });
  const finialMat = std(0xe0b84a, { metalness: 0.7, roughness: 0.3 });
  W.flags = { player: [], ninja: [] };
  for (const side of ['player', 'ninja']) {
    const sx = side === 'player' ? 1 : -1;
    for (let i = 0; i < W.FLAGS; i++) {
      // player flags fill from the near end, ninja flags from the far end
      const z = side === 'player' ? 7.6 - i * 1.32 : -7.6 + i * 1.32;
      const g = new T.Group();
      g.position.set(sx * (HW + 0.95), -0.05, z);
      scene.add(g);
      mesh(new T.CylinderGeometry(0.05, 0.06, 2.7, 6), poleMat, 0, 1.35, 0, g);
      mesh(new T.SphereGeometry(0.11, 10, 8), finialMat, 0, 2.75, 0, g);
      mesh(new T.CylinderGeometry(0.16, 0.2, 0.12, 10), poleMat, 0, 0.06, 0, g);
      const geo = new T.PlaneGeometry(1.1, 0.68, 10, 2);
      geo.translate(0.55, -0.34, 0);
      const cloth = new T.Mesh(geo, std(0xffffff, { map: side === 'player' ? playerFlagTex : ninjaFlagTex, side: T.DoubleSide, roughness: 0.8 }));
      cloth.castShadow = true;
      const holder = new T.Group();
      holder.rotation.y = sx > 0 ? 0 : Math.PI;
      holder.add(cloth);
      g.add(holder);
      cloth.position.y = 0.75;
      cloth.scale.set(0.05, 0.05, 1);
      cloth.visible = false;
      const base = geo.attributes.position.array.slice();
      W.flags[side].push({ g, cloth, base, raise: 0, up: false, i, sx });
    }
  }
  W.updateFlags = function (dt, t) {
    for (const side of ['player', 'ninja']) for (const f of W.flags[side]) {
      if (f.up && f.raise < 1) f.raise = Math.min(1, f.raise + dt * 1.6);
      if (!f.up && f.raise > 0) f.raise = Math.max(0, f.raise - dt * 3);
      f.cloth.visible = f.raise > 0.001;
      if (!f.cloth.visible) continue;
      const e = 1 - Math.pow(1 - f.raise, 3);
      f.cloth.position.y = 0.75 + e * 1.85;
      const s = Math.min(1, f.raise * 2.2);
      f.cloth.scale.set(Math.max(0.05, s), Math.max(0.05, s), 1);
      const p = f.cloth.geometry.attributes.position.array;
      for (let k = 0; k < p.length; k += 3) {
        const x = f.base[k];
        p[k + 2] = Math.sin(x * 4.5 - t * 6 + f.i) * 0.13 * (x / 1.1);
      }
      f.cloth.geometry.attributes.position.needsUpdate = true;
    }
  };

  // ---------- player mallet ----------
  const mallet = new T.Group();
  scene.add(mallet);
  const RM = W.RM;
  const malletRed = std(0xc8262e, { roughness: 0.3, metalness: 0.1 });
  const gold = std(0xe2b64a, { roughness: 0.3, metalness: 0.75 });
  mesh(new T.CylinderGeometry(RM, RM * 1.02, 0.26, 40), malletRed, 0, 0.13, 0, mallet);
  const rim = mesh(new T.TorusGeometry(RM - 0.03, 0.05, 8, 40), gold, 0, 0.26, 0, mallet);
  rim.rotation.x = Math.PI / 2;
  const shuri = mesh(new T.ExtrudeGeometry(starShape(4, 0.62, 0.2), { depth: 0.04, bevelEnabled: false }), gold, 0, 0.27, 0, mallet);
  shuri.rotation.x = -Math.PI / 2;
  mesh(new T.CylinderGeometry(0.3, 0.37, 0.55, 24), std(0x8e1a20, { roughness: 0.35 }), 0, 0.53, 0, mallet);
  const cap = mesh(new T.SphereGeometry(0.3, 20, 12), malletRed, 0, 0.8, 0, mallet);
  cap.scale.y = 0.6;
  const orbs = [];
  for (let k = 0; k < 3; k++) {
    const a = Math.PI / 2 + (k * Math.PI * 2) / 3;
    const m = std(0x5a4a3a, { emissive: 0x000000, roughness: 0.3 });
    const o = mesh(new T.SphereGeometry(0.15, 14, 10), m, Math.cos(a) * (RM - 0.12), 0.36, Math.sin(a) * (RM - 0.12), mallet);
    o.scale.setScalar(0.001);
    orbs.push({ mesh: o, m, on: 0, a });
  }
  const aura = mesh(new T.TorusGeometry(RM + 0.16, 0.07, 8, 48), new T.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0, toneMapped: false }), 0, 0.12, 0, mallet, false);
  aura.rotation.x = Math.PI / 2;
  const pillar = mesh(new T.CylinderGeometry(RM * 0.95, RM * 0.95, 3.2, 28, 1, true), new T.MeshBasicMaterial({ color: 0xffcf55, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), 0, 1.6, 0, mallet, false);
  // forward chevrons (shown when charged): "swing hard" sign
  const chevShape = new T.Shape();
  chevShape.moveTo(-0.55, 0); chevShape.lineTo(0, 0.42); chevShape.lineTo(0.55, 0); chevShape.lineTo(0.55, 0.2); chevShape.lineTo(0, 0.62); chevShape.lineTo(-0.55, 0.2); chevShape.closePath();
  const chevGeo = new T.ShapeGeometry(chevShape);
  const chevrons = [];
  for (let k = 0; k < 3; k++) {
    const m = new T.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: T.DoubleSide });
    const c = new T.Mesh(chevGeo, m);
    c.rotation.x = -Math.PI / 2;
    c.position.set(0, 0.06, -1.25 - k * 0.7);
    mallet.add(c);
    chevrons.push(c);
  }
  // swing trail ghosts
  const trail = [];
  for (let k = 0; k < 6; k++) {
    const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const d = new T.Mesh(new T.CylinderGeometry(RM, RM, 0.05, 28), m);
    d.position.y = 0.05;
    scene.add(d);
    trail.push(d);
  }
  W.malletObj = { group: mallet, orbs, aura, pillar, chevrons, trail };

  // ---------- ball ----------
  const temariTex = tex(512, 256, (g, w, h) => {
    g.fillStyle = '#fff4e2'; g.fillRect(0, 0, w, h);
    const cols = ['#e2403a', '#f0a030', '#3a7ad8', '#2aa36a'];
    for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % 4]; g.fillRect((i * w) / 16, 0, 5, h); }
    g.fillStyle = '#e2403a'; g.fillRect(0, h / 2 - 18, w, 36);
    g.strokeStyle = '#fff4e2'; g.lineWidth = 4;
    g.beginPath();
    for (let x = 0; x <= w; x += 16) g.lineTo(x, h / 2 + (x / 16) % 2 * 18 - 9);
    g.stroke();
    g.fillStyle = '#3a7ad8'; g.fillRect(0, h / 2 - 54, w, 10); g.fillRect(0, h / 2 + 44, w, 10);
  });
  const ballGroup = new T.Group();
  scene.add(ballGroup);
  const ballMat = std(0xffffff, { map: temariTex, roughness: 0.4, emissive: 0x000000 });
  const ballMesh = mesh(new T.SphereGeometry(1, 32, 22), ballMat, 0, 0, 0, ballGroup);
  const ballAura = mesh(new T.SphereGeometry(1.28, 24, 16), new T.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), 0, 0, 0, ballGroup, false);
  const ballTrail = [];
  for (let k = 0; k < 7; k++) {
    const m = new T.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const s = new T.Mesh(new T.SphereGeometry(1, 12, 8), m);
    scene.add(s);
    ballTrail.push(s);
  }
  W.ballObj = { group: ballGroup, mesh: ballMesh, mat: ballMat, aura: ballAura, trail: ballTrail };

  // ---------- particles ----------
  const pgeo = new T.IcosahedronGeometry(1, 0);
  const sgeo = new T.SphereGeometry(1, 18, 12);
  const lgeo = new T.PlaneGeometry(1, 0.6);
  const parts = [];
  for (let i = 0; i < 140; i++) {
    const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: T.DoubleSide });
    const p = new T.Mesh(i < 70 ? pgeo : i < 110 ? sgeo : lgeo, m);
    p.visible = false;
    scene.add(p);
    parts.push({ p, m, life: 0, max: 1, vx: 0, vy: 0, vz: 0, g: 0, s0: 0.1, s1: 0.1, kind: i < 70 ? 'spark' : i < 110 ? 'smoke' : 'leaf', spin: 0 });
  }
  let pIdx = { spark: 0, smoke: 70, leaf: 110 };
  const pRange = { spark: [0, 70], smoke: [70, 110], leaf: [110, 140] };
  W.emit = function (kind, x, y, z, n, o) {
    o = o || {};
    for (let k = 0; k < n; k++) {
      const [a, b] = pRange[kind];
      let i = pIdx[kind]; pIdx[kind] = i + 1 >= b ? a : i + 1;
      const q = parts[i];
      const sp = o.speed != null ? o.speed : 4;
      const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * (o.up ? 0.5 : 1);
      q.vx = Math.cos(th) * Math.sin(ph) * sp + (o.vx || 0);
      q.vy = Math.cos(ph) * sp * (o.up ? 1 : 0.6) + (o.vy || 0);
      q.vz = Math.sin(th) * Math.sin(ph) * sp + (o.vz || 0);
      q.g = o.g != null ? o.g : kind === 'smoke' ? -0.6 : 9;
      q.life = q.max = (o.life || 0.6) * (0.7 + Math.random() * 0.6);
      q.s0 = o.s0 || (kind === 'smoke' ? 0.25 : 0.08);
      q.s1 = o.s1 != null ? o.s1 : kind === 'smoke' ? 0.8 : 0.02;
      q.op = o.opacity || (kind === 'smoke' ? 0.42 : 1);
      const cs = o.colors;
      q.m.color.set(cs ? cs[(Math.random() * cs.length) | 0] : o.color || 0xffffff);
      q.p.position.set(x + (Math.random() - 0.5) * (o.spread || 0), y, z + (Math.random() - 0.5) * (o.spread || 0));
      q.p.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      q.spin = (Math.random() - 0.5) * 10;
      q.p.visible = true;
    }
  };
  W.updateParticles = function (dt) {
    for (const q of parts) {
      if (q.life <= 0) continue;
      q.life -= dt;
      if (q.life <= 0) { q.p.visible = false; q.m.opacity = 0; continue; }
      const k = 1 - q.life / q.max;
      q.vy -= q.g * dt;
      if (q.kind === 'smoke' || q.kind === 'leaf') { q.vx *= 1 - dt * 2.5; q.vz *= 1 - dt * 2.5; if (q.kind === 'leaf') q.vy *= 1 - dt * 2; }
      q.p.position.x += q.vx * dt; q.p.position.y += q.vy * dt; q.p.position.z += q.vz * dt;
      q.p.rotation.x += q.spin * dt; q.p.rotation.y += q.spin * 0.7 * dt;
      const s = q.s0 + (q.s1 - q.s0) * k;
      q.p.scale.setScalar(Math.max(0.001, s));
      q.m.opacity = q.op * (q.kind === 'spark' ? 1 - k : Math.min(1, (1 - k) * 1.5));
    }
  };

  // ---------- audio (Web Audio synthesis) ----------
  let ac = null, master = null;
  W.muted = false;
  W.audioOn = function () {
    try {
      if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination); }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
  };
  function tone(f, dur, type, vol, f2, delay) {
    if (!ac || W.muted) return;
    const t0 = ac.currentTime + (delay || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  let noiseBuf = null;
  function noise(dur, vol, freq, q, delay) {
    if (!ac || W.muted) return;
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t0 = ac.currentTime + (delay || 0);
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 1200; f.Q.value = q || 1;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol || 0.3, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t0); s.stop(t0 + dur + 0.05);
  }
  W.sfx = {
    hit: (p) => { tone(520 + p * 30, 0.09, 'triangle', 0.35, 300); noise(0.05, 0.2, 2500, 2); },
    soft: () => tone(380, 0.06, 'triangle', 0.15, 260),
    wall: () => tone(880, 0.05, 'square', 0.06, 700),
    ninja: () => { tone(300, 0.1, 'triangle', 0.3, 200); noise(0.06, 0.15, 1500, 2); },
    light: (k) => { tone(660 * Math.pow(1.26, k), 0.18, 'sine', 0.22); tone(990 * Math.pow(1.26, k), 0.22, 'sine', 0.1, null, 0.03); },
    charge: () => { [0, 1, 2, 3].forEach((k) => tone(523 * Math.pow(1.19, k * 2), 0.25, 'sine', 0.18, null, k * 0.06)); },
    big: () => { tone(160, 0.35, 'sawtooth', 0.22, 420); noise(0.3, 0.2, 600, 0.7); },
    fizzle: () => { noise(0.45, 0.3, 900, 0.6); tone(420, 0.35, 'sine', 0.15, 120); },
    parry: () => { tone(1800, 0.25, 'square', 0.12, 2600); tone(1200, 0.35, 'triangle', 0.2, 900, 0.02); noise(0.12, 0.25, 5000, 3); },
    boing: () => { tone(180, 0.55, 'sine', 0.45, 620); tone(90, 0.4, 'triangle', 0.3, 60, 0.05); noise(0.2, 0.25, 400, 0.8); },
    wallUp: () => { [0, 1, 2, 3, 4].forEach((k) => tone(440 * Math.pow(1.122, k * 2), 0.2, 'triangle', 0.13, null, k * 0.05)); },
    goal: (good) => { if (good) { [0, 4, 7, 12].forEach((s, k) => tone(523 * Math.pow(2, s / 12), 0.3, 'triangle', 0.22, null, k * 0.08)); } else { [7, 4, 0].forEach((s, k) => tone(392 * Math.pow(2, s / 12), 0.3, 'triangle', 0.2, null, k * 0.1)); } },
    puff: () => noise(0.3, 0.22, 700, 0.5),
    serve: () => tone(700, 0.12, 'sine', 0.15, 1000),
    win: () => { [0, 4, 7, 12, 16, 19, 24].forEach((s, k) => tone(523 * Math.pow(2, s / 12), 0.4, 'triangle', 0.2, null, k * 0.11)); },
    lose: () => { [12, 11, 10, 9, 0].forEach((s, k) => tone(330 * Math.pow(2, s / 12), 0.35, 'sawtooth', 0.1, null, k * 0.16)); },
    stage: () => { tone(330, 0.5, 'triangle', 0.2, 660); tone(495, 0.5, 'triangle', 0.15, 990, 0.1); },
  };
})();
