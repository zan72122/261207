/* c247 ハネスマ — 3D mesh factories (Three.js r160, global THREE). Everything is a real mesh. */
(function () {
  'use strict';
  const T = THREE;
  const B = {};
  const H = window.HaneSim;
  const K = H.K;

  B.COLORS = {
    pocket: [0x3d8bfd, 0x2fbf71, 0xffb81f, 0xff5c9a, 0xff7a1a],
    wood: 0x9a5b2e, woodDark: 0x5e3419, brass: 0xd9b45a, rubber: 0xe8393a,
  };

  // ---------- small helpers ----------
  const cache = {};
  function std(key, opts) {
    if (!cache[key]) cache[key] = new T.MeshStandardMaterial(opts);
    return cache[key];
  }
  B.std = std;
  function phys(key, opts) {
    if (!cache[key]) cache[key] = new T.MeshPhysicalMaterial(opts);
    return cache[key];
  }
  function mesh(geo, mat, cast = true, recv = false) {
    const m = new T.Mesh(geo, mat);
    m.castShadow = cast; m.receiveShadow = recv;
    return m;
  }
  B.mesh = mesh;
  // a flat shape drawn in board (u,v) coordinates, extruded upward (local +y)
  function flat(shape, depth, bevel) {
    const g = new T.ExtrudeGeometry(shape, {
      depth, bevelEnabled: !!bevel, bevelThickness: bevel || 0, bevelSize: bevel || 0, bevelSegments: 2, curveSegments: 24,
    });
    g.rotateX(-Math.PI / 2);
    return g;
  }
  B.flat = flat;
  function canvasTex(w, h, draw, repeat) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  }
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  B.rng = rng;

  function woodTex(base, dark, seed) {
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      const r = rng(seed);
      for (let i = 0; i < 70; i++) {
        g.strokeStyle = `rgba(${dark},${0.08 + r() * 0.16})`;
        g.lineWidth = 1 + r() * 4;
        g.beginPath();
        const y = r() * h;
        g.moveTo(0, y);
        for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 6 + (r() - 0.5) * 3);
        g.stroke();
      }
    });
  }
  B.woodMat = function (key, base, dark, seed, rep) {
    if (!cache[key]) {
      const t = woodTex(base, dark, seed);
      if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
      cache[key] = new T.MeshStandardMaterial({ map: t, roughness: 0.62, metalness: 0.02 });
    }
    return cache[key];
  };

  // ---------- environment map scene ----------
  B.envScene = function () {
    const s = new T.Scene();
    const room = new T.Mesh(new T.BoxGeometry(40, 20, 40), new T.MeshBasicMaterial({ color: 0x8a6a52, side: T.BackSide }));
    s.add(room);
    const panel = (c, x, y, z, w, h, ry) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }));
      m.position.set(x, y, z); m.rotation.y = ry || 0; m.lookAt(0, 0, 0); s.add(m);
    };
    panel(0xfff1d6, 0, 9.5, 0, 18, 18);
    panel(0xffffff, 12, 6, 8, 8, 6);
    panel(0xffe3b0, -14, 4, -6, 8, 8);
    panel(0x9fd6ff, 0, 3, -19, 14, 6);
    return s;
  };

  // ---------- room, table (the ground) ----------
  B.room = function () {
    const g = new T.Group();
    const top = mesh(new T.BoxGeometry(30, 0.7, 26), B.woodMat('table', '#7b4a2a', '40,20,8', 7, [3, 3]), false, true);
    top.position.set(0, -0.35, -5);
    g.add(top);
    const edge = mesh(new T.BoxGeometry(30.4, 0.3, 26.4), std('tableEdge', { color: 0x4a2a16, roughness: 0.5 }), false, true);
    edge.position.set(0, -0.85, -5);
    g.add(edge);
    for (const [x, z] of [[-14, 7.5], [14, 7.5], [-14, -17.5], [14, -17.5]]) {
      const leg = mesh(new T.BoxGeometry(0.9, 7, 0.9), std('tableEdge'), true, true);
      leg.position.set(x, -4.5, z); g.add(leg);
    }
    // tatami floor
    const tat = canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#c8c27a'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) { c.fillStyle = y % 8 ? 'rgba(90,90,30,.10)' : 'rgba(255,255,220,.10)'; c.fillRect(0, y, w, 2); }
      c.fillStyle = '#2f4a2a'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14);
    }, [6, 6]);
    const floor = mesh(new T.PlaneGeometry(120, 120), new T.MeshStandardMaterial({ map: tat, roughness: 0.9 }), false, true);
    floor.rotation.x = -Math.PI / 2; floor.position.y = -8;
    g.add(floor);
    // shoji wall far behind
    const sho = canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#f7f0dc'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#7a4f2c';
      for (let x = 0; x <= w; x += 64) c.fillRect(x - 3, 0, 6, h);
      for (let y = 0; y <= h; y += 85) c.fillRect(0, y - 3, w, 6);
    }, [5, 2]);
    const wall = mesh(new T.PlaneGeometry(90, 30), new T.MeshStandardMaterial({ map: sho, roughness: 0.95, emissive: 0x302418, emissiveIntensity: 0.4 }), false, true);
    wall.position.set(0, 6, -30);
    g.add(wall);
    return g;
  };

  // ---------- the board ----------
  const FIELD_SHAPE = () => {
    const s = new T.Shape();
    s.moveTo(-K.HW, 0);
    s.lineTo(K.HW, 0);
    s.lineTo(K.HW, K.ARC_CY);
    s.absarc(0, K.ARC_CY, K.ARC_R, 0, Math.PI, false);
    s.lineTo(-K.HW, 0);
    return s;
  };

  function fieldTexture() {
    const W = 1024, Hh = 1480;
    const sx = (u) => ((u + K.HW) / (2 * K.HW)) * W;
    const sy = (v) => Hh - (v / 13) * Hh;
    const ppu = W / (2 * K.HW);
    return canvasTex(W, Hh, (g) => {
      const grd = g.createLinearGradient(0, Hh, 0, 0);
      grd.addColorStop(0, '#d4efe6'); grd.addColorStop(0.55, '#e9f6f0'); grd.addColorStop(1, '#fff3d6');
      g.fillStyle = grd; g.fillRect(0, 0, W, Hh);
      // sunburst from the arc centre
      g.save();
      g.translate(sx(0), sy(K.ARC_CY));
      for (let i = 0; i < 24; i++) {
        g.fillStyle = i % 2 ? 'rgba(255,214,120,.22)' : 'rgba(120,200,255,.13)';
        g.beginPath(); g.moveTo(0, 0);
        const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 1) / 24) * Math.PI * 2;
        g.arc(0, 0, 1600, a0, a1); g.closePath(); g.fill();
      }
      g.restore();
      // painted rings around the pockets
      const cols = ['#3d8bfd', '#2fbf71', '#ffb81f', '#ff5c9a', '#ff7a1a'];
      H.POCKETS.forEach((p, i) => {
        for (let k = 3; k >= 1; k--) {
          g.fillStyle = cols[i] + (k === 3 ? '22' : k === 2 ? '33' : '55');
          g.beginPath(); g.arc(sx(p.x), sy(p.y), ppu * (0.45 + k * 0.28), 0, Math.PI * 2); g.fill();
        }
      });
      // little painted stars
      const r = rng(11);
      for (let i = 0; i < 60; i++) {
        const x = r() * W, y = r() * Hh * 0.95;
        const s = 6 + r() * 10;
        g.fillStyle = ['rgba(255,190,60,.55)', 'rgba(255,120,160,.45)', 'rgba(80,160,255,.45)'][i % 3];
        g.beginPath();
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? s * 0.45 : s;
          g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        g.fill();
      }
      // windmill / tulip ground circles
      const W0 = H.createSim().WINDMILL;
      g.strokeStyle = 'rgba(255,120,40,.35)'; g.lineWidth = 6; g.setLineDash([14, 10]);
      g.beginPath(); g.arc(sx(W0.x), sy(W0.y), ppu * 0.98, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
      // lane and out trough
      g.fillStyle = '#c3d3ea'; g.fillRect(sx(K.LANE_X), sy(K.LANE_TOP + 0.4), W - sx(K.LANE_X), sy(0) - sy(K.LANE_TOP + 0.4));
      g.fillStyle = '#2c3a5c'; g.fillRect(0, sy(K.OUT_Y + 0.08), sx(K.LANE_X), sy(0) - sy(K.OUT_Y + 0.08));
      g.fillStyle = '#ffd34d';
      for (let x = 20; x < sx(K.LANE_X); x += 60) { g.beginPath(); g.arc(x, sy(0.22), 8, 0, Math.PI * 2); g.fill(); }
    });
  }

  B.board = function () {
    const g = new T.Group();
    // base slab
    const base = mesh(new T.BoxGeometry(11.2, 0.6, 15.2), B.woodMat('frame', '#a8652f', '60,28,8', 3, [1, 2]), true, true);
    base.position.set(0, -0.3, -6.45);
    g.add(base);
    // playfield
    const fg = new T.ShapeGeometry(FIELD_SHAPE(), 48);
    const uv = fg.attributes.uv, pos = fg.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + K.HW) / (2 * K.HW), pos.getY(i) / 13);
    fg.rotateX(-Math.PI / 2);
    const field = mesh(fg, new T.MeshStandardMaterial({ map: fieldTexture(), roughness: 0.38, metalness: 0.0 }), false, true);
    field.position.y = 0.005;
    g.add(field);
    // frame rails
    const wood = B.woodMat('frame');
    const FH = 0.55;
    const rail = (x0, x1, v0, v1) => {
      const m = mesh(new T.BoxGeometry(x1 - x0, FH, v1 - v0), wood, true, true);
      m.position.set((x0 + x1) / 2, FH / 2, -(v0 + v1) / 2);
      g.add(m);
      return m;
    };
    rail(-5.5, -K.HW, -1.0, K.ARC_CY);
    rail(K.HW, 5.5, -1.0, K.ARC_CY);
    rail(-K.HW, K.LANE_X - K.DIV_T, -1.0, 0);
    const ring = new T.Shape();
    ring.absarc(0, K.ARC_CY, 5.5, 0, Math.PI, false);
    ring.lineTo(-K.ARC_R, K.ARC_CY);
    ring.absarc(0, K.ARC_CY, K.ARC_R, Math.PI, 0, true);
    ring.lineTo(5.5, K.ARC_CY);
    const rim = mesh(flat(ring, FH), wood, true, true);
    g.add(rim);
    // brass trim along the inner edge
    const trimMat = std('trim', { color: 0xe7c46a, metalness: 0.9, roughness: 0.25 });
    const arcTrim = mesh(new T.TorusGeometry(K.ARC_R + 0.02, 0.035, 8, 64, Math.PI), trimMat);
    arcTrim.rotation.x = -Math.PI / 2;
    arcTrim.position.set(0, FH, -K.ARC_CY);
    g.add(arcTrim);
    for (const sx of [-1, 1]) {
      const t = mesh(new T.CylinderGeometry(0.035, 0.035, K.ARC_CY + 1, 8), trimMat);
      t.rotation.x = Math.PI / 2; t.position.set(sx * (K.HW + 0.02), FH, -(K.ARC_CY - 1) / 2);
      g.add(t);
    }
    // lane divider and flap
    const steel = std('steel', { color: 0xc9d2dc, metalness: 0.85, roughness: 0.25 });
    const div = mesh(new T.BoxGeometry(K.DIV_T * 2, 0.42, K.LANE_TOP + 1), steel);
    div.position.set(K.LANE_X, 0.21, -(K.LANE_TOP - 1) / 2);
    g.add(div);
    const fx = K.FLAP_B[0] - K.LANE_X, fy = K.FLAP_B[1] - K.LANE_TOP;
    const flap = mesh(new T.BoxGeometry(Math.hypot(fx, fy), 0.36, 0.06), std('flap', { color: 0xff5a4a, roughness: 0.4 }));
    flap.position.set((K.LANE_X + K.FLAP_B[0]) / 2, 0.2, -(K.LANE_TOP + K.FLAP_B[1]) / 2);
    flap.rotation.y = Math.atan2(fy, fx);
    g.add(flap);
    // field pins
    const pinGeo = new T.CylinderGeometry(0.045, 0.045, 0.42, 10);
    pinGeo.translate(0, 0.21, 0);
    const headGeo = new T.CylinderGeometry(0.1, 0.1, 0.06, 14);
    headGeo.translate(0, 0.44, 0);
    B.pinGeo = pinGeo; B.headGeo = headGeo;
    const brass = std('brass', { color: B.COLORS.brass, metalness: 0.95, roughness: 0.28 });
    for (const [x, y] of H.createSim().FIELD_PINS) {
      const p = mesh(pinGeo, brass); p.position.set(x, 0, -y); g.add(p);
      const h = mesh(headGeo, brass); h.position.set(x, 0, -y); g.add(h);
    }
    // pockets with their cups
    g.userData.pockets = [];
    H.POCKETS.forEach((pk, i) => {
      const pg = new T.Group();
      pg.position.set(pk.x, 0, -pk.y);
      const hole = mesh(new T.CylinderGeometry(0.33, 0.3, 0.05, 28), std('hole', { color: 0x0b0d18, roughness: 0.9 }), false, false);
      hole.position.y = 0.012; pg.add(hole);
      const ringM = new T.MeshStandardMaterial({ color: B.COLORS.pocket[i], metalness: 0.3, roughness: 0.35, emissive: B.COLORS.pocket[i], emissiveIntensity: 0.15 });
      const rg = mesh(new T.TorusGeometry(0.37, 0.05, 10, 32), ringM);
      rg.rotation.x = -Math.PI / 2; rg.position.y = 0.04; pg.add(rg);
      pg.userData.ring = ringM;
      if (!pk.tulip) {
        const headM = new T.MeshStandardMaterial({ color: B.COLORS.pocket[i], metalness: 0.4, roughness: 0.3 });
        for (const a of H.createSim().CUP_ANG) {
          const x = Math.cos(a) * 0.55, y = Math.sin(a) * 0.55;
          const p = mesh(pinGeo, brass); p.position.set(x, 0, -y); pg.add(p);
          const h = mesh(headGeo, headM); h.position.set(x, 0, -y); pg.add(h);
        }
      }
      g.add(pg);
      g.userData.pockets.push(pg);
    });
    // fixed rubber bumpers
    g.userData.fixedBumpers = H.createSim().FIXED_BUMPERS.map((fb) => {
      const m = B.bumper(0xffd84a);
      m.position.set(fb.x, 0, -fb.y);
      g.add(m);
      return m;
    });
    // out trough lip
    const lip = mesh(new T.BoxGeometry(K.LANE_X + K.HW, 0.08, 0.08), steel);
    lip.position.set((K.LANE_X - K.HW) / 2, 0.04, -(K.OUT_Y + 0.12));
    g.add(lip);
    return g;
  };

  // crown panel standing at the top end, with stage lamps and goal pips
  B.crown = function () {
    const g = new T.Group();
    const s = new T.Shape();
    s.moveTo(-5.6, 0); s.lineTo(5.6, 0); s.lineTo(5.6, 1.4);
    s.quadraticCurveTo(0, 4.6, -5.6, 1.4); s.lineTo(-5.6, 0);
    const geo = new T.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 });
    const panel = mesh(geo, std('crown', { color: 0xd23a3a, roughness: 0.45, metalness: 0.1 }), true, true);
    g.add(panel);
    const trim = new T.Shape();
    trim.moveTo(-5.0, 0.4); trim.lineTo(5.0, 0.4); trim.lineTo(5.0, 1.45);
    trim.quadraticCurveTo(0, 4.0, -5.0, 1.45); trim.lineTo(-5.0, 0.4);
    const inner = mesh(new T.ExtrudeGeometry(trim, { depth: 0.1, bevelEnabled: false }), std('crownIn', { color: 0xffe9b8, roughness: 0.6 }));
    inner.position.z = 0.42;
    g.add(inner);
    g.userData.stageLamps = [];
    g.userData.pips = [];
    const lampGeo = new T.SphereGeometry(0.42, 24, 16);
    for (let i = 0; i < 3; i++) {
      const m = new T.MeshStandardMaterial({ color: 0x553322, emissive: 0xffb300, emissiveIntensity: 0, roughness: 0.3 });
      const l = mesh(lampGeo, m);
      l.position.set((i - 1) * 1.55, 1.95 + (i === 1 ? 0.35 : 0), 0.62);
      g.add(l);
      const cup = mesh(new T.CylinderGeometry(0.5, 0.56, 0.2, 24), std('brass'));
      cup.rotation.x = Math.PI / 2; cup.position.copy(l.position); cup.position.z = 0.52;
      g.add(cup);
      // number of rays on each lamp marks the stage without text
      for (let k = 0; k <= i; k++) {
        const ray = mesh(new T.BoxGeometry(0.12, 0.34, 0.08), std('rayMark', { color: 0xffffff, roughness: 0.5 }));
        ray.position.set(l.position.x + (k - i / 2) * 0.22, l.position.y - 0.72, 0.56);
        g.add(ray);
      }
      g.userData.stageLamps.push(m);
    }
    const pipGeo = new T.SphereGeometry(0.17, 16, 12);
    for (let i = 0; i < 4; i++) {
      const m = new T.MeshStandardMaterial({ color: 0x334, emissive: 0x6fe3ff, emissiveIntensity: 0, roughness: 0.3 });
      const p = mesh(pipGeo, m);
      p.position.set((i - 1.5) * 0.62 + 3.2, 0.82, 0.58);
      g.add(p);
      g.userData.pips.push(m);
    }
    for (let i = 0; i < 4; i++) {
      const m = new T.MeshStandardMaterial({ color: 0x334, emissive: 0x6fe3ff, emissiveIntensity: 0, roughness: 0.3 });
      const p = mesh(pipGeo, m);
      p.position.set((i - 1.5) * 0.62 - 3.2, 0.82, 0.58);
      g.add(p);
      g.userData.pips.push(m);
    }
    return g;
  };

  // ---------- gimmicks ----------
  B.pin = function () {
    const g = new T.Group();
    const brass = std('brassBright', { color: 0xf0c75a, metalness: 0.9, roughness: 0.22 });
    const shaft = mesh(new T.CylinderGeometry(0.055, 0.055, 0.46, 12), brass); shaft.position.y = 0.23; g.add(shaft);
    const head = mesh(new T.SphereGeometry(0.11, 16, 10), std('pinHead', { color: 0x2f7cff, metalness: 0.2, roughness: 0.25 })); head.position.y = 0.5; g.add(head);
    const foot = mesh(new T.CylinderGeometry(0.16, 0.18, 0.05, 18), std('pinFoot', { color: 0x2f7cff, roughness: 0.4 })); foot.position.y = 0.025; g.add(foot);
    return g;
  };
  B.bumper = function (capColor) {
    const g = new T.Group();
    const post = mesh(new T.CylinderGeometry(0.2, 0.24, 0.42, 20), std('bPost', { color: 0xf5f5f5, roughness: 0.3, metalness: 0.2 })); post.position.y = 0.21; g.add(post);
    const rub = mesh(new T.TorusGeometry(0.27, 0.075, 12, 28), std('rubber', { color: B.COLORS.rubber, roughness: 0.55 })); rub.rotation.x = Math.PI / 2; rub.position.y = 0.2; g.add(rub);
    const capM = new T.MeshStandardMaterial({ color: capColor || 0xff9a1f, emissive: capColor || 0xff9a1f, emissiveIntensity: 0.1, roughness: 0.25 });
    const cap = mesh(new T.CylinderGeometry(0.3, 0.26, 0.12, 24), capM); cap.position.y = 0.48; g.add(cap);
    const star = mesh(new T.SphereGeometry(0.1, 12, 8), std('bStar', { color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.3 })); star.position.y = 0.56; g.add(star);
    g.userData.cap = capM;
    return g;
  };
  B.guide = function () {
    const g = new T.Group();
    const d = H.DEFS.guide;
    const bar = mesh(new T.BoxGeometry(d.len, 0.3, 0.12), std('guideBar', { color: 0x3cc6b4, roughness: 0.3, metalness: 0.35 })); bar.position.y = 0.2; g.add(bar);
    const top = mesh(new T.BoxGeometry(d.len, 0.05, 0.18), std('guideTop', { color: 0xf3f7f9, metalness: 0.8, roughness: 0.2 })); top.position.y = 0.37; g.add(top);
    for (const s of [-1, 1]) {
      const p = mesh(new T.CylinderGeometry(0.09, 0.09, 0.44, 12), std('brassBright')); p.position.set((s * d.len) / 2, 0.22, 0); g.add(p);
    }
    return g;
  };
  B.spring = function () {
    const g = new T.Group();
    const d = H.DEFS.spring;
    const pad = mesh(new T.BoxGeometry(d.len, 0.32, 0.1), std('springPad', { color: 0xff4f8b, roughness: 0.35, emissive: 0xff4f8b, emissiveIntensity: 0.12 }));
    pad.position.set(0, 0.2, -0.04); g.add(pad);
    const back = mesh(new T.BoxGeometry(d.len * 0.9, 0.24, 0.1), std('springBack', { color: 0x58607a, roughness: 0.5 }));
    back.position.set(0, 0.16, 0.24); g.add(back);
    // two coils between pad and back
    const curve = new (class extends T.Curve {
      getPoint(t) { const a = t * Math.PI * 2 * 5; return new T.Vector3(Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0.2 - t * 0.2); }
    })();
    const coilGeo = new T.TubeGeometry(curve, 80, 0.018, 6, false);
    const steel = std('steel');
    for (const s of [-0.25, 0.25]) { const c = mesh(coilGeo, steel); c.position.set(s, 0.18, 0.0); g.add(c); }
    // front chevrons (direction of the kick)
    for (const s of [-0.22, 0.22]) {
      const ch = mesh(new T.ConeGeometry(0.07, 0.16, 3), std('chev', { color: 0xfff2a8, emissive: 0xffd34d, emissiveIntensity: 0.4 }));
      ch.rotation.x = -Math.PI / 2; ch.position.set(s, 0.24, -0.16); g.add(ch);
    }
    g.userData.pad = pad;
    return g;
  };
  // rotating 4-blade wheel lying in the board plane; returns {group, rotor}
  B.wheel = function (len, hub, big) {
    const g = new T.Group();
    const rotor = new T.Group();
    g.add(rotor);
    const cols = big ? [0xff4b4b, 0xffc21f, 0x2f8bff, 0x2fbf71] : [0xff7ab8, 0x9b6bff, 0x34d1c4, 0xffa336];
    for (let k = 0; k < 4; k++) {
      const blade = new T.Shape();
      const w = big ? 0.16 : 0.12;
      blade.moveTo(hub, -w * 0.5); blade.lineTo(len, -w); blade.quadraticCurveTo(len + 0.06, 0, len, w); blade.lineTo(hub, w * 0.5); blade.lineTo(hub, -w * 0.5);
      const m = mesh(flat(blade, big ? 0.3 : 0.26), std('blade' + cols[k], { color: cols[k], roughness: 0.35, metalness: 0.1 }));
      m.rotation.y = (k * Math.PI) / 2;
      m.position.y = 0.06;
      rotor.add(m);
    }
    const hubM = mesh(new T.CylinderGeometry(hub + 0.04, hub + 0.06, big ? 0.46 : 0.4, 20), std('hubCap', { color: 0xffffff, metalness: 0.4, roughness: 0.25 }));
    hubM.position.y = big ? 0.23 : 0.2; rotor.add(hubM);
    const dot = mesh(new T.SphereGeometry(hub * 0.6, 12, 8), std('hubDot', { color: 0xff4b4b, roughness: 0.3 }));
    dot.position.y = big ? 0.48 : 0.42; rotor.add(dot);
    g.userData.rotor = rotor;
    return g;
  };
  B.gear = function (r) {
    const g = new T.Group();
    const m = std('gear', { color: 0xd8a640, metalness: 0.85, roughness: 0.3 });
    const body = mesh(new T.CylinderGeometry(r * 0.82, r * 0.82, 0.06, 24), m, false, true); body.position.y = 0.03; g.add(body);
    for (let i = 0; i < 10; i++) {
      const t = mesh(new T.BoxGeometry(0.08, 0.06, r * 0.36), m, false, true);
      const a = (i / 10) * Math.PI * 2;
      t.position.set(Math.cos(a) * r * 0.86, 0.03, Math.sin(a) * r * 0.86);
      t.rotation.y = -a + Math.PI / 2;
      g.add(t);
    }
    const lampM = new T.MeshStandardMaterial({ color: 0x3a2a1a, emissive: 0xffb020, emissiveIntensity: 0, roughness: 0.3 });
    const lamp = mesh(new T.SphereGeometry(r * 0.55, 18, 12), lampM); lamp.position.y = 0.1; lamp.scale.y = 0.75; g.add(lamp);
    g.userData.lamp = lampM;
    return g;
  };
  B.tulip = function () {
    const g = new T.Group();
    const Tu = H.createSim().TULIP;
    const base = mesh(new T.CylinderGeometry(0.62, 0.66, 0.06, 32), std('tulipBase', { color: 0x2f9a4a, roughness: 0.5 }), false, true);
    base.position.y = 0.03; g.add(base);
    const petalShape = new T.Shape();
    petalShape.moveTo(0, -0.07); petalShape.quadraticCurveTo(Tu.len * 0.5, -0.17, Tu.len, -0.03);
    petalShape.quadraticCurveTo(Tu.len + 0.05, 0.02, Tu.len, 0.05); petalShape.quadraticCurveTo(Tu.len * 0.5, 0.12, 0, 0.07); petalShape.lineTo(0, -0.07);
    const pGeo = flat(petalShape, 0.34, 0.02);
    const pMat = std('petal', { color: 0xff6a2a, roughness: 0.35, emissive: 0xff4a00, emissiveIntensity: 0.12 });
    g.userData.petals = [];
    for (const side of [-1, 1]) {
      const pv = new T.Group();
      pv.position.set(side * Tu.piv, 0, 0);
      const m = mesh(pGeo, pMat); m.position.y = 0.05;
      pv.add(m);
      const knob = mesh(new T.CylinderGeometry(0.07, 0.07, 0.44, 12), std('brassBright')); knob.position.y = 0.22; pv.add(knob);
      g.add(pv);
      g.userData.petals.push({ pv, side });
    }
    const stop = mesh(new T.CylinderGeometry(0.06, 0.06, 0.42, 10), std('brassBright'));
    stop.position.set(0, 0.21, 0.45); g.add(stop);
    return g;
  };
  // round hatch lid that hides stage-3 machines
  B.lid = function (r) {
    const g = new T.Group();
    const m = mesh(new T.CylinderGeometry(r, r, 0.05, 36), std('lid', { color: 0x8c95a8, metalness: 0.7, roughness: 0.35 }), false, true);
    m.position.y = 0.025; g.add(m);
    for (let i = 0; i < 6; i++) {
      const sw = mesh(new T.BoxGeometry(r * 0.9, 0.02, 0.06), std('lidLine', { color: 0x5f677a, metalness: 0.6, roughness: 0.4 }));
      sw.rotation.y = (i / 6) * Math.PI; sw.position.y = 0.06; g.add(sw);
    }
    return g;
  };

  // ---------- ball ----------
  B.ballMat = function () {
    return phys('ball', { color: 0xf3f8ff, roughness: 0.06, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.3 });
  };
  B.ballGeo = new T.SphereGeometry(K.BR, 32, 20);
  B.ball = function () {
    const g = new T.Group();
    const s = mesh(B.ballGeo, B.ballMat());
    g.add(s);
    // a faint coloured swirl inside (marble look)
    const sw = mesh(new T.TorusGeometry(K.BR * 0.55, 0.035, 8, 24), std('swirl', { color: 0x5ab0ff, roughness: 0.4, emissive: 0x2a70c0, emissiveIntensity: 0.2 }), false);
    sw.rotation.x = 0.6;
    s.add(sw);
    g.userData.sphere = s;
    return g;
  };

  // ---------- table furniture ----------
  B.shelf = function () {
    const g = new T.Group();
    const tray = mesh(new T.BoxGeometry(4.0, 0.36, 11.6), B.woodMat('shelf', '#b9773e', '70,35,10', 5, [1, 2]), true, true);
    tray.position.y = 0.18; g.add(tray);
    const lip = std('shelfLip', { color: 0x6b3b1c, roughness: 0.5 });
    for (const [x, z, w, d] of [[0, 5.8, 4.0, 0.18], [0, -5.8, 4.0, 0.18], [2.0, 0, 0.18, 11.6], [-2.0, 0, 0.18, 11.6]]) {
      const m = mesh(new T.BoxGeometry(w, 0.3, d), lip, true, true); m.position.set(x, 0.5, z); g.add(m);
    }
    g.userData.slots = [];
    const padGeo = new T.CylinderGeometry(0.7, 0.7, 0.04, 28);
    for (let i = 0; i < 12; i++) {
      const row = 5 - Math.floor(i / 2), col = i % 2;
      const x = col ? 0.95 : -0.95, z = -4.6 + row * 1.84;
      const padM = new T.MeshStandardMaterial({ color: 0xf6e7c8, roughness: 0.7, emissive: 0xffe08a, emissiveIntensity: 0 });
      const pad = mesh(padGeo, padM, false, true); pad.position.set(x, 0.38, z); g.add(pad);
      const lid = mesh(new T.CylinderGeometry(0.6, 0.64, 0.12, 28), std('slotLid', { color: 0x6d4a2c, roughness: 0.5, metalness: 0.2 }), true, true);
      lid.position.set(x, 0.46, z); g.add(lid);
      const knobL = mesh(new T.SphereGeometry(0.13, 12, 8), std('slotKnob', { color: 0xd9b45a, metalness: 0.8, roughness: 0.3 })); knobL.position.set(x, 0.56, z); g.add(knobL);
      g.userData.slots.push({ x, y: 0.42, z, padM, lid, knobL });
    }
    return g;
  };
  B.tubes = function () {
    const g = new T.Group();
    g.userData.tubes = [];
    const glass = std('glass', { color: 0xbfe3ff, roughness: 0.2, metalness: 0, transparent: true, opacity: 0.13, envMapIntensity: 0.4, depthWrite: false });
    const stand = mesh(new T.BoxGeometry(4.9, 0.3, 1.2), B.woodMat('shelf'), true, true);
    stand.position.set(1.8, 0.15, 0); g.add(stand);
    for (let i = 0; i < 5; i++) {
      const t = new T.Group();
      t.position.set(i * 0.92, 0.3, 0);
      const base = mesh(new T.CylinderGeometry(0.38, 0.42, 0.22, 24), new T.MeshStandardMaterial({ color: B.COLORS.pocket[i], roughness: 0.35, metalness: 0.2 }));
      base.position.y = 0.11; t.add(base);
      const tube = mesh(new T.CylinderGeometry(0.3, 0.3, 4.4, 24, 1, true), glass, false); tube.position.y = 2.42; tube.renderOrder = 2; t.add(tube);
      const rim = mesh(new T.TorusGeometry(0.31, 0.04, 8, 24), new T.MeshStandardMaterial({ color: B.COLORS.pocket[i], roughness: 0.3, metalness: 0.4 }));
      rim.rotation.x = Math.PI / 2; rim.position.y = 4.62; t.add(rim);
      g.add(t);
      g.userData.tubes.push(t);
    }
    return g;
  };
  B.railTray = function () {
    const g = new T.Group();
    const m = mesh(new T.BoxGeometry(5.6, 0.3, 2.0), B.woodMat('shelf'), true, true); m.position.set(2.5, 0.15, 0.5); g.add(m);
    const inner = mesh(new T.BoxGeometry(5.3, 0.06, 1.7), std('felt', { color: 0x1f5a3a, roughness: 0.95 }), false, true); inner.position.set(2.5, 0.31, 0.5); g.add(inner);
    return g;
  };
  B.basket = function () {
    const g = new T.Group();
    const pts = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new T.Vector2(1.3 + t * 0.35, t * 0.7)); }
    const wall = mesh(new T.LatheGeometry(pts, 40), std('basket', { color: 0xd9a35a, roughness: 0.8, side: T.DoubleSide }), true, true);
    g.add(wall);
    const bottom = mesh(new T.CylinderGeometry(1.3, 1.3, 0.08, 40), std('basketIn', { color: 0xf2d9a8, roughness: 0.9 }), false, true);
    bottom.position.y = 0.04; g.add(bottom);
    for (let k = 0; k < 7; k++) {
      const band = mesh(new T.TorusGeometry(1.32 + k * 0.05, 0.03, 6, 40), std('basketBand', { color: 0xb07a35, roughness: 0.8 }));
      band.rotation.x = Math.PI / 2; band.position.y = k * 0.1; g.add(band);
    }
    return g;
  };
  B.plunger = function () {
    const g = new T.Group();
    const rod = mesh(new T.CylinderGeometry(0.07, 0.07, 3.0, 12), std('steel'));
    rod.rotation.x = Math.PI / 2; rod.position.z = -1.5; // from knob forward into the lane
    const slider = new T.Group();
    slider.add(rod);
    const knob = mesh(new T.SphereGeometry(0.42, 28, 18), std('knob', { color: 0xff3a2a, roughness: 0.25, metalness: 0.1, emissive: 0xff2a10, emissiveIntensity: 0.15 }));
    slider.add(knob);
    const tip = mesh(new T.CylinderGeometry(0.2, 0.2, 0.14, 16), std('rubberBlack', { color: 0x222222, roughness: 0.7 }));
    tip.rotation.x = Math.PI / 2; tip.position.z = -3.0; slider.add(tip);
    g.add(slider);
    const curve = new (class extends T.Curve {
      getPoint(t) { const a = t * Math.PI * 2 * 9; return new T.Vector3(Math.cos(a) * 0.17, Math.sin(a) * 0.17, -t); }
    })();
    const coil = mesh(new T.TubeGeometry(curve, 200, 0.03, 6, false), std('steel'));
    g.add(coil);
    const housing = mesh(new T.CylinderGeometry(0.3, 0.3, 0.5, 18), std('brassBright'));
    housing.rotation.x = Math.PI / 2; housing.position.z = -1.35; g.add(housing);
    g.userData = { slider, coil, knob };
    return g;
  };
  // the guiding finger shown when idle
  B.finger = function () {
    const g = new T.Group();
    const m = std('finger', { color: 0xffffff, roughness: 0.4, transparent: true, opacity: 0.92, emissive: 0xffffff, emissiveIntensity: 0.25 });
    const f = mesh(new T.CapsuleGeometry(0.28, 1.0, 6, 14), m, false);
    f.position.y = 0.95; f.rotation.z = 0.35;
    g.add(f);
    const k = mesh(new T.CapsuleGeometry(0.36, 0.8, 6, 14), m, false); k.position.set(0.45, 1.95, 0); k.rotation.z = 0.5; g.add(k);
    const ringM = new T.MeshBasicMaterial({ color: 0xfff6a0, transparent: true, opacity: 0.8 });
    const ring = new T.Mesh(new T.TorusGeometry(0.55, 0.06, 8, 32), ringM);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05;
    g.add(ring);
    g.userData = { ring, ringM };
    return g;
  };

  // ---------- decorations ----------
  function starShape(r1, r2, n) {
    const s = new T.Shape();
    for (let k = 0; k < n * 2; k++) {
      const a = (k / (n * 2)) * Math.PI * 2 + Math.PI / 2, r = k % 2 ? r2 : r1;
      if (k === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r); else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    return s;
  }
  B.deco = function (kind) {
    const g = new T.Group();
    const stand = (h) => { const p = mesh(new T.CylinderGeometry(0.035, 0.035, h, 8), std('steel')); p.position.y = h / 2; g.add(p); };
    if (kind === 'star') {
      const geo = new T.ExtrudeGeometry(starShape(0.3, 0.13, 5), { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
      const m = mesh(geo, std('dStar', { color: 0xffd23a, metalness: 0.5, roughness: 0.25, emissive: 0xffa800, emissiveIntensity: 0.25 }));
      m.position.y = 0.55; g.add(m); stand(0.3);
    } else if (kind === 'flower') {
      const pm = std('dPetal', { color: 0xff8cc6, roughness: 0.45 });
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        const p = mesh(new T.SphereGeometry(0.13, 14, 10), pm); p.scale.set(1, 1, 0.5);
        p.position.set(Math.cos(a) * 0.15, 0.5 + Math.sin(a) * 0.15, 0); g.add(p);
      }
      const c = mesh(new T.SphereGeometry(0.1, 14, 10), std('dCenter', { color: 0xffd23a, roughness: 0.4 })); c.position.y = 0.5; c.position.z = 0.04; g.add(c);
      stand(0.4);
      const leaf = mesh(new T.SphereGeometry(0.1, 10, 8), std('dLeaf', { color: 0x3cbf5a, roughness: 0.5 })); leaf.scale.set(1.4, 0.5, 0.5); leaf.position.set(0.1, 0.2, 0); g.add(leaf);
    } else if (kind === 'heart') {
      const s = new T.Shape();
      s.moveTo(0, -0.28); s.bezierCurveTo(-0.4, 0.0, -0.32, 0.3, 0, 0.14); s.bezierCurveTo(0.32, 0.3, 0.4, 0.0, 0, -0.28);
      const geo = new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 });
      const m = mesh(geo, std('dHeart', { color: 0xff3d6e, roughness: 0.3, emissive: 0xff1a4a, emissiveIntensity: 0.15 }));
      m.position.y = 0.55; g.add(m); stand(0.3);
    } else if (kind === 'bell') {
      const pts = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new T.Vector2(0.06 + 0.24 * Math.pow(t, 1.6), 0.4 * (1 - t))); }
      const m = mesh(new T.LatheGeometry(pts, 24), std('dBell', { color: 0xf2c041, metalness: 0.9, roughness: 0.2, side: T.DoubleSide }));
      m.position.y = 0.18; g.add(m);
      const top = mesh(new T.TorusGeometry(0.07, 0.025, 8, 16), std('dBell')); top.position.y = 0.62; g.add(top);
      const clap = mesh(new T.SphereGeometry(0.06, 10, 8), std('steel')); clap.position.y = 0.16; g.add(clap);
    } else if (kind === 'lantern') {
      const body = mesh(new T.SphereGeometry(0.24, 20, 14), std('dLantern', { color: 0xff5a2a, roughness: 0.6, emissive: 0xff6a20, emissiveIntensity: 0.45 }));
      body.scale.set(1, 1.25, 1); body.position.y = 0.42; g.add(body);
      for (const y of [0.13, 0.71]) { const c = mesh(new T.CylinderGeometry(0.13, 0.13, 0.07, 16), std('dCap', { color: 0x222222, roughness: 0.5 })); c.position.y = y; g.add(c); }
      for (let k = 0; k < 3; k++) { const b = mesh(new T.TorusGeometry(0.24 - Math.abs(k - 1) * 0.05, 0.012, 6, 24), std('dCap')); b.rotation.x = Math.PI / 2; b.position.y = 0.42 + (k - 1) * 0.12; g.add(b); }
      stand(0.12);
    } else {
      stand(0.75);
      const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.42, -0.13); s.lineTo(0, -0.27); s.lineTo(0, 0);
      const m = mesh(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), std('dFlag', { color: 0x37a6ff, roughness: 0.5, side: T.DoubleSide }));
      m.position.set(0.03, 0.75, 0); g.add(m);
      const ball = mesh(new T.SphereGeometry(0.05, 10, 8), std('brassBright')); ball.position.y = 0.78; g.add(ball);
    }
    return g;
  };

  B.confetti = function (n) {
    const geo = new T.PlaneGeometry(0.16, 0.26);
    const mat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.5, emissive: 0x222222 });
    const im = new T.InstancedMesh(geo, mat, n);
    const cols = [0xff4b6e, 0xffc21f, 0x2f8bff, 0x2fbf71, 0xff8a1a, 0xb46bff, 0xffffff];
    const c = new T.Color();
    for (let i = 0; i < n; i++) { c.setHex(cols[i % cols.length]); im.setColorAt(i, c); }
    im.frustumCulled = false;
    return im;
  };

  window.HaneBuild = B;
})();
