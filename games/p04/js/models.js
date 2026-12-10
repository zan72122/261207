// p04 — 公園の部品（すべて実在のもの）。各モデルは足もと y=0・中心 x=z=0・正面は +Z。
(function () {
  'use strict';
  const T = THREE;
  const P4 = window.P4;
  const B = () => new P4.Builder();
  const V3 = (x, y, z) => new T.Vector3(x, y, z);
  const sfx = () => P4.audio;

  // ───────── 材質 ─────────
  P4.makeMaterials = function (tx) {
    const S = (color, rough = 0.6, metal = 0, extra) =>
      new T.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal }, extra || {}));
    const M = {};
    M.grass = S(0xffffff, 1, 0, { map: tx.grass, vertexColors: true });
    M.soil = S(0xffffff, 0.95, 0, { map: tx.soil });
    M.soilDark = S(0x8d6c52, 0.97, 0, { map: tx.soil });
    M.bark = S(0xffffff, 0.95, 0, { map: tx.bark });
    M.barkDark = S(0xffffff, 0.95, 0, { map: tx.barkDark });
    M.leaves = S(0xffffff, 0.85, 0, { map: tx.leaves, normalMap: tx.leavesN, normalScale: new T.Vector2(0.9, 0.9), vertexColors: true });
    M.blossom = S(0xffffff, 0.8, 0, { map: tx.blossom, vertexColors: true });
    M.wood = S(0xffffff, 0.72, 0, { map: tx.wood });
    M.sand = S(0xffffff, 1, 0, { map: tx.sand });
    M.sandWet = S(0xc8ab7c, 1, 0, { map: tx.sand });
    M.red = S(0xe0372c, 0.42);
    M.blue = S(0x2a6fd8, 0.42);
    M.yellow = S(0xf7c41c, 0.38);
    M.green = S(0x2e9c55, 0.45);
    M.orange = S(0xf38a1c, 0.4);
    M.pink = S(0xf27aa6, 0.45);
    M.sky = S(0x3fb2e8, 0.42);
    M.slideYellow = S(0xf9bf16, 0.3, 0, { side: T.DoubleSide });
    M.steel = S(0xdfe3e7, 0.22, 1.0);
    M.chain = S(0xa3a9af, 0.35, 1.0);
    M.dark = S(0x34373c, 0.5, 0.55);
    M.lampPole = S(0x2f4a3c, 0.5, 0.4);
    M.rubber = S(0x2b2b2b, 0.9, 0);
    M.concrete = S(0xc4c0b6, 0.92, 0);
    M.stone = S(0xffffff, 0.88, 0, { vertexColors: true });
    M.brick = S(0xffffff, 0.85, 0, { vertexColors: true });
    M.white = S(0xf2f2ee, 0.5);
    M.black = S(0x141414, 0.25);
    M.duck = S(0xf7f5ee, 0.62);
    M.duckling = S(0xf8d544, 0.7);
    M.beak = S(0xf2962a, 0.45);
    M.pigeon = S(0xffffff, 0.72, 0, { vertexColors: true });
    M.water = new T.MeshStandardMaterial({
      color: 0x2b7590, roughness: 0.05, metalness: 0.0, normalMap: tx.waterN,
      normalScale: new T.Vector2(0.3, 0.3), envMapIntensity: 1.5,
    });
    M.lily = S(0x4c8c37, 0.55, 0, { side: T.DoubleSide });
    M.stem = S(0x4c8c33, 0.7);
    M.leafD = S(0x3f7f2c, 0.65, 0, { side: T.DoubleSide });
    M.tulipLeaf = S(0x5d9b48, 0.6);
    M.petalYellow = S(0xf9c80e, 0.6, 0, { side: T.DoubleSide });
    M.seeds = S(0xffffff, 0.9, 0, { map: tx.seeds });
    M.tulips = [0xe8232a, 0xfaf6ea, 0xffd11c, 0xf684b4, 0xff7a1a].map((c) => S(c, 0.45, 0, { side: T.DoubleSide }));
    M.balloons = [0xe8202a, 0xffcc12, 0x2a7ef0, 0xff77b0, 0x2fbf57].map(
      (c) => new T.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 })
    );
    M.string = S(0xf3f3ee, 0.8);
    M.petal = S(0xf9d3dd, 0.7, 0, { side: T.DoubleSide });
    M.leafFall = S(0x7aa83e, 0.7, 0, { side: T.DoubleSide });
    M.lampGlass = S(0xfffcf0, 0.15, 0, { emissive: 0x3a3428 });
    M.facade = S(0xffffff, 0.9, 0, { map: tx.facade });
    M.ball = S(0xe8402e, 0.32);
    M.bucket = S(0xe53a2f, 0.4, 0, { side: T.DoubleSide });
    M.shovel = S(0x2f7fe0, 0.4);
    M.wing = new T.MeshStandardMaterial({ map: tx.wing, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.8 });
    M.hedge = S(0xb8d0a8, 0.9, 0, { map: tx.leaves, normalMap: tx.leavesN, vertexColors: true });
    return M;
  };

  // ───────── 木（けやき／桜） ─────────
  function makeTree(M, o) {
    const R = P4.mulberry32(o.seed || 1);
    const sc = o.scale || 1;
    const g = new T.Group();
    const b = B();
    const trunkH = 3.0 * sc;
    const trunk = new T.CylinderGeometry(0.2 * sc, 0.34 * sc, trunkH, 14, 10, true);
    trunk.translate(0, trunkH / 2, 0);
    const p = trunk.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), k = y / trunkH;
      const fl = 1 + 0.45 * Math.max(0, 0.12 - k) / 0.12;
      p.setX(i, p.getX(i) * fl + Math.sin(k * 2.4 + (o.seed || 0)) * 0.14 * sc * k);
      p.setZ(i, p.getZ(i) * fl);
    }
    trunk.computeVertexNormals();
    const barkM = o.blossom ? M.barkDark : M.bark;
    b.add(barkM, trunk);
    const nb = o.blossom ? 6 : 5;
    for (let i = 0; i < nb; i++) {
      const a = (i / nb) * Math.PI * 2 + R() * 0.8;
      const y0 = trunkH * (0.62 + R() * 0.3);
      const len = (1.3 + R() * 0.9) * sc * (o.blossom ? 1.25 : 1);
      const el = (o.blossom ? 0.35 : 0.6) + R() * 0.35;
      const s = [Math.sin((y0 / trunkH) * 2.4 + (o.seed || 0)) * 0.14 * sc * (y0 / trunkH), y0, 0];
      const e = [s[0] + Math.cos(a) * Math.cos(el) * len, y0 + Math.sin(el) * len, Math.sin(a) * Math.cos(el) * len];
      b.bar(barkM, s, e, 0.13 * sc, 8, null, 0.05 * sc);
    }
    g.add(b.build());

    const canopy = new T.Group();
    canopy.position.y = trunkH * 0.85;
    g.add(canopy);
    const cb = B();
    const mat = o.blossom ? M.blossom : M.leaves;
    const cy = (o.blossom ? 1.7 : 2.3) * sc;
    const flat = o.blossom ? 0.78 : 1.0;
    const ex = (o.blossom ? 2.9 : 2.4) * sc, ey = (o.blossom ? 1.75 : 2.2) * sc, ez = (o.blossom ? 2.5 : 2.1) * sc;
    let blobs;
    if (o.blossom) {
      // 桜：ふんわり大きな花のかたまり
      blobs = [[0, cy, 0, 2.2 * sc]];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + R() * 0.6;
        blobs.push([Math.cos(a) * 2.0 * sc, cy + (R() - 0.45) * 1.3 * sc * flat, Math.sin(a) * 2.0 * sc * 0.85, (1.25 + R() * 0.6) * sc]);
      }
      blobs.push([(R() - 0.5) * sc, cy + 1.45 * sc * flat, (R() - 0.5) * sc, 1.5 * sc]);
    } else {
      blobs = [[0, cy, 0, 1.9 * sc], [0.6 * sc, cy + 0.6 * sc, -0.4 * sc, 1.6 * sc], [-0.7 * sc, cy + 0.2 * sc, 0.3 * sc, 1.6 * sc]];
      for (let i = 0; i < 15; i++) {
        // 楕円体の表面に、小さな葉のかたまりを散らす（上側を多めに）
        const u = R() * Math.PI * 2;
        const v = Math.acos(P4.clamp(1 - 2 * Math.pow(R(), 0.75), -0.6, 1));
        const k = 0.72 + R() * 0.18;
        blobs.push([Math.sin(v) * Math.cos(u) * ex * k, cy + Math.cos(v) * ey * k, Math.sin(v) * Math.sin(u) * ez * k, (0.98 + R() * 0.5) * sc]);
      }
    }
    blobs.forEach((bl, i) => {
      const geo = new T.SphereGeometry(bl[3], o.blossom ? 22 : 18, o.blossom ? 16 : 13);
      P4.lumpy(geo, bl[3] * (o.blossom ? 0.2 : 0.24), (o.blossom ? 1.1 : 1.5) / sc, (o.seed || 0) * 3 + i * 1.3);
      P4.shadeByHeight(geo, 0xffffff, 0.5, 1.05, -bl[3], bl[3]);
      const tint = o.blossom
        ? new T.Color().setHSL(0.95 + R() * 0.03, 0.25, 0.9 + R() * 0.1)
        : new T.Color().setHSL(0.21 + R() * 0.07, 0.28, 0.82 + R() * 0.22);
      // 内側と下側は暗く、外側の上は明るく
      const out = Math.hypot(bl[0] / ex, (bl[1] - cy) / ey, bl[2] / ez);
      const yk = P4.clamp((bl[1] - cy + ey) / (2 * ey), 0, 1);
      if (o.blossom) tint.multiplyScalar(0.8 + 0.35 * P4.clamp((bl[1] - cy + 1.5 * sc) / (3 * sc), 0, 1));
      else tint.multiplyScalar((0.7 + 0.3 * P4.clamp(out, 0, 1)) * (0.8 + 0.3 * yk));
      cb.add(mat, geo, [bl[0], bl[1], bl[2]], [0, R() * 6, 0], [1, flat, 1], tint);
    });
    const cmesh = cb.build();
    canopy.add(cmesh);
    let top = 0;
    blobs.forEach((bl) => (top = Math.max(top, canopy.position.y + bl[1] + bl[3] * flat)));
    return { obj: g, canopy, top, cy: canopy.position.y + cy, spread: 2.6 * sc };
  }
  P4.makeTree = makeTree;

  // 落ち葉・花びら（InstancedMesh）
  function makeFalling(mat, count, size, area) {
    const geo = new T.PlaneGeometry(size, size * 0.8);
    const im = new T.InstancedMesh(geo, mat, count);
    im.frustumCulled = false;
    im.castShadow = false;
    const parts = [];
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), pv = new T.Vector3();
    for (let i = 0; i < count; i++) parts.push({ on: false, p: new T.Vector3(), v: new T.Vector3(), r: new T.Vector3(), rv: new T.Vector3(), life: 0, rest: 0, ph: Math.random() * 6 });
    function spawn(pt) {
      const a = Math.random() * 6.28, rr = Math.sqrt(Math.random()) * area.r;
      pt.p.set(area.x + Math.cos(a) * rr, area.y + (Math.random() - 0.3) * area.h, area.z + Math.sin(a) * rr * 0.8);
      pt.v.set((Math.random() - 0.5) * 0.3, -0.35 - Math.random() * 0.3, (Math.random() - 0.5) * 0.3);
      pt.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      pt.rv.set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
      pt.on = true;
      pt.rest = 0;
      pt.life = 1;
    }
    function update(dt, t, continuous) {
      for (let i = 0; i < count; i++) {
        const pt = parts[i];
        if (!pt.on) {
          if (continuous && Math.random() < dt * 0.6) spawn(pt);
          else { m.makeScale(0, 0, 0); im.setMatrixAt(i, m); continue; }
        }
        if (pt.p.y > 0.03) {
          pt.p.addScaledVector(pt.v, dt);
          pt.p.x += Math.sin(t * 2 + pt.ph) * dt * 0.35;
          pt.p.z += Math.cos(t * 1.6 + pt.ph) * dt * 0.25;
          pt.r.addScaledVector(pt.rv, dt);
        } else {
          pt.p.y = 0.03;
          pt.r.x = -Math.PI / 2;
          pt.r.y = 0;
          pt.rest += dt;
          if (pt.rest > 2.5) pt.life -= dt * 1.5;
          if (pt.life <= 0) pt.on = false;
        }
        const k = Math.max(0, pt.life);
        q.setFromEuler(e.set(pt.r.x, pt.r.y, pt.r.z));
        m.compose(pv.copy(pt.p), q, s.set(k, k, k));
        im.setMatrixAt(i, m);
      }
      im.instanceMatrix.needsUpdate = true;
    }
    function burst(n) {
      let c = 0;
      for (let i = 0; i < count && c < n; i++) if (!parts[i].on) { spawn(parts[i]); c++; }
    }
    return { mesh: im, update, burst };
  }

  function treeKind(M, blossom) {
    const t = makeTree(M, { seed: blossom ? 5 : 3, scale: blossom ? 0.95 : 1.0, blossom });
    const fall = makeFalling(blossom ? M.petal : M.leafFall, blossom ? 46 : 16, blossom ? 0.07 : 0.13,
      { x: 0, y: t.cy - 0.4, z: 0, r: t.spread * 0.9, h: 1.4 });
    t.obj.add(fall.mesh);
    let wob = 0, ph = Math.random() * 6;
    return {
      obj: t.obj,
      update(dt, time) {
        wob = Math.max(0, wob - dt * 0.9);
        t.canopy.rotation.z = Math.sin(time * 0.7 + ph) * 0.012 + Math.sin(time * 9) * wob * 0.06;
        t.canopy.rotation.x = Math.sin(time * 0.53 + ph) * 0.008 + Math.cos(time * 8) * wob * 0.04;
        fall.update(dt, time, blossom);
      },
      tap() {
        wob = 1;
        fall.burst(blossom ? 24 : 10);
        sfx().rustle(0.7);
        if (blossom) sfx().arp(4, 4, 0.09, 0.06, 0.1);
        else sfx().chime(sfx().PENTA[3], 0.1, 0.06);
      },
    };
  }

  // ───────── すべり台 ─────────
  function slideKind(M) {
    const g = new T.Group();
    const b = B();
    const H = 1.9;
    b.add(M.green, new T.BoxGeometry(1.0, 0.08, 0.9), [-0.7, H, 0]);
    for (const x of [-1.15, -0.25]) for (const z of [-0.42, 0.42]) b.bar(M.blue, [x, 0, z], [x, H + 0.85, z], 0.05, 12);
    for (const z of [-0.42, 0.42]) {
      b.bar(M.blue, [-1.15, H + 0.85, z], [-0.25, H + 0.85, z], 0.04);
      b.bar(M.blue, [-1.15, H + 0.45, z], [-0.25, H + 0.45, z], 0.03);
    }
    // はしご
    const lx0 = -2.35, lx1 = -1.15;
    for (const z of [-0.34, 0.34]) b.bar(M.red, [lx0, 0, z], [lx1, H + 0.05, z], 0.045);
    for (const z of [-0.34, 0.34]) b.bar(M.red, [lx1, H + 0.05, z], [lx1 + 0.05, H + 0.8, z], 0.04);
    for (let i = 1; i <= 6; i++) {
      const k = i / 7;
      const x = P4.lerp(lx0, lx1, k), y = P4.lerp(0, H + 0.05, k);
      b.bar(M.steel, [x, y, -0.34], [x, y, 0.34], 0.028);
    }
    // すべる面の道
    const P = [V3(-0.25, H + 0.03, 0), V3(0.6, H - 0.02, 0), V3(1.55, 0.45, 0), V3(2.55, 0.4, 0)];
    const curve = new T.CubicBezierCurve3(P[0], P[1], P[2], P[3]);
    const line = new T.LineCurve3(P[3], V3(3.25, 0.4, 0));
    const path = new T.CurvePath();
    path.add(curve);
    path.add(line);
    const N = 48;
    const prof = [[-0.36, 0.24], [-0.33, 0.24], [-0.33, 0.04], [-0.27, 0.0], [0.27, 0.0], [0.33, 0.04], [0.33, 0.24], [0.36, 0.24]];
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      const pt = path.getPointAt(s), tg = path.getTangentAt(s);
      const nrm = V3(-tg.y, tg.x, 0).normalize();
      for (let j = 0; j < prof.length; j++) {
        const [u, v] = prof[j];
        pos.push(pt.x + nrm.x * v, pt.y + nrm.y * v, u);
        uv.push(j / (prof.length - 1), s);
      }
    }
    const W = prof.length;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < W - 1; j++) {
        const a = i * W + j, b2 = a + 1, c = a + W, d = c + 1;
        idx.push(a, c, b2, b2, c, d);
      }
    const cg = new T.BufferGeometry();
    cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    cg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    cg.setIndex(idx);
    cg.computeVertexNormals();
    const chute = new T.Mesh(cg, M.slideYellow);
    chute.castShadow = chute.receiveShadow = true;
    // 支え
    for (const [x, y] of [[1.25, path.getPointAt(0.42).y], [2.95, 0.4]]) {
      for (const z of [-0.26, 0.26]) b.bar(M.blue, [x, 0, z], [x, y - 0.02, z], 0.04);
      b.bar(M.blue, [x, y - 0.06, -0.3], [x, y - 0.06, 0.3], 0.035);
    }
    g.add(b.build());
    g.add(chute);
    // ボール
    const ball = new T.Mesh(new T.SphereGeometry(0.17, 24, 16), M.ball);
    ball.castShadow = true;
    g.add(ball);
    const L = path.getLength();
    let phase = 'wait', pt = 0, timer = 2 + Math.random() * 2, loud = false;
    let bx = 0, by = 0, vx = 0, vy = 0, bounces = 0, sp = 0;
    ball.visible = false;
    function start(isLoud) {
      phase = 'spawn'; pt = 0; loud = isLoud; ball.visible = true;
      ball.position.set(-0.75, H + 0.04 + 0.17, 0);
      ball.scale.setScalar(0.01);
    }
    function update(dt) {
      if (phase === 'wait') {
        timer -= dt;
        if (timer <= 0) start(false);
        return;
      }
      pt += dt;
      if (phase === 'spawn') {
        ball.scale.setScalar(P4.ease.outBack(Math.min(1, pt / 0.35)));
        if (pt > 0.5) { phase = 'top'; pt = 0; }
      } else if (phase === 'top') {
        const k = Math.min(1, pt / 0.5);
        ball.position.x = P4.lerp(-0.75, -0.25, k * k);
        ball.rotation.z -= dt * 3;
        if (k >= 1) { phase = 'chute'; pt = 0; sp = 0; if (loud) sfx().roll(1.1); }
      } else if (phase === 'chute') {
        const dist = Math.min(L, 0.5 * 2.6 * pt * pt + 1.0 * pt);
        const s = dist / L;
        const p = path.getPointAt(s), tg = path.getTangentAt(s);
        const nrm = V3(-tg.y, tg.x, 0).normalize();
        ball.position.set(p.x + nrm.x * 0.17, p.y + nrm.y * 0.17, 0);
        sp = 2.6 * pt + 1.0;
        ball.rotation.z -= (sp * dt) / 0.17;
        if (dist >= L) { phase = 'fly'; pt = 0; bx = ball.position.x; by = ball.position.y; vx = Math.min(sp, 3.2); vy = 0; bounces = 0; }
      } else if (phase === 'fly') {
        vy -= 9.8 * dt;
        bx += vx * dt; by += vy * dt;
        if (by < 0.17) {
          by = 0.17;
          if (Math.abs(vy) > 0.6 && bounces < 3) { if (loud || bounces === 0) sfx().bounce(0, loud ? 0.08 : 0.025); vy = -vy * 0.45; bounces++; }
          else vy = 0;
          vx *= 0.8;
        }
        if (vy === 0 && by <= 0.17) vx = Math.max(0, vx - dt * 1.6);
        ball.position.set(bx, by, 0);
        ball.rotation.z -= (vx * dt) / 0.17;
        if (vx <= 0.02 && by <= 0.171) { phase = 'rest'; pt = 0; }
      } else if (phase === 'rest') {
        if (pt > 1.2) ball.scale.setScalar(Math.max(0.01, 1 - (pt - 1.2) / 0.4));
        if (pt > 1.6) { phase = 'wait'; timer = 6 + Math.random() * 4; ball.visible = false; }
      }
    }
    return {
      obj: g,
      update,
      tap() {
        if (phase === 'wait' || phase === 'rest') start(true);
        sfx().chime(sfx().PENTA[5], 0, 0.07);
      },
      photo() { ball.visible = true; ball.scale.setScalar(1); ball.position.set(-0.6, H + 0.21, 0); },
      reset() { if (phase === 'wait') ball.visible = false; },
    };
  }

  // ───────── ブランコ ─────────
  function swingKind(M) {
    const g = new T.Group();
    const b = B();
    const top = 2.45;
    b.bar(M.green, [-1.78, top, 0], [1.78, top, 0], 0.065, 14);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) b.bar(M.green, [sx * 1.68, top, 0], [sx * 1.82, 0, sz * 0.95], 0.055, 12);
      b.bar(M.green, [sx * 1.74, 0.9, -0.62], [sx * 1.74, 0.9, 0.62], 0.035);
      b.add(M.concrete, new T.BoxGeometry(0.35, 0.06, 0.35), [sx * 1.82, 0.03, -0.95]);
      b.add(M.concrete, new T.BoxGeometry(0.35, 0.06, 0.35), [sx * 1.82, 0.03, 0.95]);
    }
    g.add(b.build());
    const seats = [];
    [[-0.78, M.red], [0.78, M.blue]].forEach(([x, sm], i) => {
      const piv = new T.Group();
      piv.position.set(x, top - 0.05, 0);
      const sb = B();
      for (const dx of [-0.23, 0.23]) {
        sb.bar(M.chain, [dx, 0, 0], [dx, -1.95, 0], 0.013, 6);
        sb.add(M.chain, new T.TorusGeometry(0.035, 0.01, 6, 12), [dx, 0.0, 0], [0, Math.PI / 2, 0]);
      }
      sb.add(sm, new T.BoxGeometry(0.56, 0.05, 0.22), [0, -1.97, 0]);
      sb.add(M.dark, new T.BoxGeometry(0.58, 0.02, 0.06), [0, -1.94, 0]);
      piv.add(sb.build());
      g.add(piv);
      seats.push({ piv, amp: i ? 0.12 : 0.2, base: i ? 0.12 : 0.2, ph: i * 1.7, w: 2.2 });
    });
    return {
      obj: g,
      update(dt, t) {
        for (const s of seats) {
          s.amp += (s.base - s.amp) * Math.min(1, dt * 0.12);
          s.ph += dt * s.w;
          s.piv.rotation.x = Math.sin(s.ph) * s.amp;
        }
      },
      tap() {
        seats.forEach((s) => (s.amp = 0.8));
        sfx().whoosh(0.7, true, 0.05);
        sfx().arp(2, 3, 0.12, 0.07);
      },
      photo() { seats.forEach((s) => (s.piv.rotation.x = 0)); },
    };
  }

  // ───────── シーソー ─────────
  function seesawKind(M) {
    const g = new T.Group();
    const b = B();
    const py = 0.62;
    for (const z of [-0.2, 0.2]) {
      b.bar(M.yellow, [-0.32, 0, z], [0, py, z], 0.045);
      b.bar(M.yellow, [0.32, 0, z], [0, py, z], 0.045);
    }
    b.add(M.yellow, new T.CylinderGeometry(0.09, 0.09, 0.5, 16), [0, py, 0], [Math.PI / 2, 0, 0]);
    b.add(M.concrete, new T.BoxGeometry(0.9, 0.06, 0.6), [0, 0.03, 0]);
    for (const sx of [-1, 1]) b.add(M.rubber, new T.TorusGeometry(0.26, 0.095, 12, 28), [sx * 1.62, 0.1, 0]);
    g.add(b.build());
    const piv = new T.Group();
    piv.position.y = py;
    const pb = B();
    pb.add(M.wood, new T.BoxGeometry(3.6, 0.08, 0.32), [0, 0.08, 0]);
    pb.add(M.red, new T.BoxGeometry(0.4, 0.07, 0.34), [-1.55, 0.155, 0]);
    pb.add(M.sky, new T.BoxGeometry(0.4, 0.07, 0.34), [1.55, 0.155, 0]);
    for (const sx of [-1, 1]) {
      for (const z of [-0.11, 0.11]) pb.bar(M.steel, [sx * 1.18, 0.1, z], [sx * 1.18, 0.5, z], 0.022);
      pb.bar(M.steel, [sx * 1.18, 0.5, -0.13], [sx * 1.18, 0.5, 0.13], 0.024);
    }
    pb.add(M.yellow, new T.BoxGeometry(0.2, 0.08, 0.36), [0, 0.04, 0]);
    piv.add(pb.build());
    g.add(piv);
    let amp = 0.07, ph = 0, lastSign = 0;
    return {
      obj: g,
      update(dt) {
        amp += (0.07 - amp) * Math.min(1, dt * 0.15);
        ph += dt * 2.0;
        const s = Math.sin(ph);
        piv.rotation.z = P4.clamp(s * amp, -0.13, 0.13);
        const sign = Math.sign(Math.cos(ph));
        if (sign !== lastSign && amp > 0.11) sfx().boing(0, 0.06);
        lastSign = sign;
      },
      tap() { amp = 0.2; sfx().boing(0, 0.1); },
      photo() { piv.rotation.z = 0.0; },
    };
  }

  // ───────── ジャングルジム ─────────
  function jungleKind(M) {
    const g = new T.Group();
    const b = B();
    const n = 3, c = 0.62, size = n * c, o = -size / 2;
    const lv = [M.red, M.yellow, M.blue];
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= n; j++) b.bar(M.green, [o + i * c, 0, o + j * c], [o + i * c, size, o + j * c], 0.028, 8);
    for (let k = 1; k <= n; k++) {
      const y = k * c;
      for (let j = 0; j <= n; j++) b.bar(lv[k - 1], [o, y, o + j * c], [o + size, y, o + j * c], 0.026, 8);
      for (let i = 0; i <= n; i++) b.bar(lv[k - 1], [o + i * c, y, o], [o + i * c, y, o + size], 0.026, 8);
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) b.add(M.steel, new T.SphereGeometry(0.04, 8, 6), [o + i * c, y, o + j * c]);
    }
    const mesh = b.build();
    g.add(mesh);
    let bo = 0;
    return {
      obj: g,
      update(dt, t) { bo = Math.max(0, bo - dt * 1.5); mesh.position.y = Math.abs(Math.sin(t * 14)) * bo * 0.05; },
      tap() { bo = 1; for (let i = 0; i < 4; i++) sfx().chime(sfx().PENTA[i * 2], i * 0.09, 0.07); },
    };
  }

  // ───────── ひまわり ─────────
  function sunflowerKind(M) {
    const g = new T.Group();
    const sb = B();
    const heads = [];
    const plants = [[-0.5, 1.6, 0.05], [0.05, 2.0, -0.1], [0.55, 1.45, 0.1]];
    const leafShape = new T.Shape();
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.2, 0.05, 0.22, 0.25, 0, 0.42);
    leafShape.bezierCurveTo(-0.22, 0.25, -0.2, 0.05, 0, 0);
    const leafGeo = new T.ShapeGeometry(leafShape, 8);
    { const p = leafGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, x * x * 2.2 - y * 0.25); } leafGeo.computeVertexNormals(); }
    plants.forEach(([x, h, z], i) => {
      const crv = new T.CatmullRomCurve3([V3(x, 0, z), V3(x + 0.03, h * 0.4, z), V3(x - 0.03, h * 0.75, z), V3(x, h, z + 0.02)]);
      sb.add(M.stem, new T.TubeGeometry(crv, 16, 0.03, 8, false));
      for (let k = 0; k < 3; k++) {
        const y = h * (0.28 + k * 0.2);
        const side = k % 2 ? 1 : -1;
        sb.add(M.leafD, leafGeo, [x, y, z], [0.3, side * 1.2 + i, side * 1.0], 1.05 - k * 0.12);
      }
      const head = new T.Group();
      head.position.set(x, h, z + 0.03);
      const hb = B();
      hb.add(M.seeds, new T.CylinderGeometry(0.15, 0.15, 0.06, 28), [0, 0, 0.02], [Math.PI / 2, 0, 0]);
      hb.add(M.stem, new T.CylinderGeometry(0.17, 0.1, 0.06, 20), [0, 0, -0.04], [Math.PI / 2, 0, 0]);
      const pg = new T.SphereGeometry(1, 10, 6);
      for (let r = 0; r < 2; r++)
        for (let k = 0; k < 18; k++) {
          const a = (k / 18) * Math.PI * 2 + r * 0.17;
          const rad = 0.27 + r * 0.02;
          hb.add(M.petalYellow, pg, [Math.cos(a) * rad, Math.sin(a) * rad, -r * 0.02], [r * 0.25, 0, a - Math.PI / 2], [0.05, 0.13, 0.012]);
        }
      head.add(hb.build());
      head.rotation.x = 0.12;
      g.add(head);
      heads.push({ head, ph: i * 1.3, nod: 0 });
    });
    g.add(sb.build());
    return {
      obj: g,
      update(dt, t) {
        for (const h of heads) {
          h.nod = Math.max(0, h.nod - dt * 1.2);
          h.head.rotation.z = Math.sin(t * 0.8 + h.ph) * 0.05;
          h.head.rotation.x = 0.12 + Math.sin(t * 10 + h.ph) * h.nod * 0.25;
        }
      },
      tap() {
        heads.forEach((h, i) => P4.tween(0.12 * i + 0.01, () => {}, () => (h.nod = 1)));
        sfx().arp(1, 3, 0.12, 0.08);
      },
    };
  }

  // ───────── チューリップの花だん ─────────
  function tulipKind(M) {
    const g = new T.Group();
    const R = P4.mulberry32(9);
    const b = B();
    const W = 3.2, D = 1.5;
    const brick = new T.BoxGeometry(0.24, 0.14, 0.11);
    const brickCol = () => new T.Color().setHSL(0.03 + R() * 0.02, 0.45, 0.36 + R() * 0.08);
    for (let i = 0; i < 14; i++) {
      const x = -W / 2 + 0.12 + i * ((W - 0.24) / 13);
      b.add(M.brick, brick, [x, 0.05, D / 2], [0, 0, 0], 1, brickCol());
      b.add(M.brick, brick, [x, 0.05, -D / 2], [0, 0, 0], 1, brickCol());
    }
    for (let i = 0; i < 6; i++) {
      const z = -D / 2 + 0.13 + i * ((D - 0.26) / 5);
      b.add(M.brick, brick, [W / 2, 0.05, z], [0, Math.PI / 2, 0], 1, brickCol());
      b.add(M.brick, brick, [-W / 2, 0.05, z], [0, Math.PI / 2, 0], 1, brickCol());
    }
    b.add(M.soilDark, new T.BoxGeometry(W - 0.12, 0.12, D - 0.1), [0, 0.04, 0]);
    // 花びらの先がとがったカップ
    const pts = [[0.0, 0], [0.04, 0.006], [0.068, 0.035], [0.078, 0.085], [0.072, 0.13], [0.06, 0.16]].map(([x, y]) => new T.Vector2(x, y));
    const cupGeo = new T.LatheGeometry(pts, 18);
    { const p = cupGeo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.12) { const th = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y + 0.03 * Math.max(0, Math.cos(th * 3))); } } cupGeo.computeVertexNormals(); }
    const leafGeo = new T.SphereGeometry(1, 10, 8);
    const cups = [];
    const order = [0, 1, 2, 3, 4, 0, 2];
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 7; c++) {
        const x = -1.2 + c * 0.4 + (R() - 0.5) * 0.08, z = -0.42 + r * 0.42 + (R() - 0.5) * 0.08;
        const h = 0.4 + R() * 0.12;
        b.bar(M.stem, [x, 0.1, z], [x, 0.1 + h, z], 0.014, 6);
        for (const s of [-1, 1]) b.add(M.tulipLeaf, leafGeo, [x + s * 0.04, 0.2, z], [0, R() * 3, s * 0.35], [0.05, 0.2, 0.014]);
        const cup = new T.Mesh(cupGeo, M.tulips[order[(c + r * 2) % 7]]);
        cup.position.set(x, 0.1 + h - 0.01, z);
        cup.castShadow = true;
        const piv = new T.Group();
        piv.add(cup);
        g.add(piv);
        cups.push({ cup, ph: R() * 6, bo: 0 });
      }
    g.add(b.build());
    return {
      obj: g,
      update(dt, t) {
        for (const c of cups) {
          c.bo = Math.max(0, c.bo - dt * 1.6);
          const s = 1 + Math.sin(c.bo * Math.PI) * 0.35;
          c.cup.scale.set(s, s, s);
          c.cup.rotation.z = Math.sin(t * 1.1 + c.ph) * 0.06;
        }
      },
      tap() {
        cups.forEach((c, i) => P4.tween(0.03 * (i % 7) + 0.01, () => {}, () => (c.bo = 1)));
        for (let i = 0; i < 5; i++) sfx().chime(sfx().PENTA[2 + i], i * 0.06, 0.06);
      },
      after() { this.tap(); },
    };
  }

  // ───────── 池とアヒルの親子 ─────────
  function makeDuck(M, baby) {
    const b = B();
    const bodyM = baby ? M.duckling : M.duck;
    const sph = new T.SphereGeometry(1, 18, 12);
    if (!baby) {
      b.add(bodyM, sph, [0, 0.1, 0], 0, [0.17, 0.13, 0.26]);
      b.add(bodyM, new T.ConeGeometry(0.07, 0.14, 10), [0, 0.17, -0.25], [-1.0, 0, 0]);
      b.bar(bodyM, [0, 0.15, 0.13], [0, 0.27, 0.17], 0.055, 10);
      b.add(bodyM, sph, [0, 0.31, 0.17], 0, [0.085, 0.08, 0.09]);
      b.add(M.beak, sph, [0, 0.29, 0.27], 0, [0.04, 0.018, 0.065]);
      b.add(M.black, sph, [0.058, 0.33, 0.2], 0, 0.012);
      b.add(M.black, sph, [-0.058, 0.33, 0.2], 0, 0.012);
    } else {
      b.add(bodyM, sph, [0, 0.07, 0], 0, [0.075, 0.065, 0.1]);
      b.add(bodyM, sph, [0, 0.15, 0.06], 0, [0.055, 0.055, 0.055]);
      b.add(M.beak, sph, [0, 0.14, 0.115], 0, [0.022, 0.01, 0.03]);
      b.add(M.black, sph, [0.038, 0.165, 0.085], 0, 0.009);
      b.add(M.black, sph, [-0.038, 0.165, 0.085], 0, 0.009);
    }
    const m = b.build();
    m.scale.setScalar(1.25);
    return m;
  }
  function pondKind(M) {
    const g = new T.Group();
    const R = P4.mulberry32(13);
    const rx = 2.4, rz = 1.6;
    const water = new T.Mesh(new T.CircleGeometry(1, 56), M.water);
    water.rotation.x = -Math.PI / 2;
    water.scale.set(rx, rz, 1);
    water.position.y = 0.05;
    water.receiveShadow = true;
    g.add(water);
    const b = B();
    b.add(M.soilDark, new T.RingGeometry(0.96, 1.1, 56), [0, 0.035, 0], [-Math.PI / 2, 0, 0], [rx, rz, 1]);
    const greys = [0x8f8b84, 0xa6a299, 0x7a776f, 0xb5b0a5, 0x969187];
    const ns = 30;
    for (let i = 0; i < ns; i++) {
      const a = (i / ns) * Math.PI * 2 + R() * 0.1;
      const geo = new T.SphereGeometry(0.2, 10, 8);
      P4.lumpy(geo, 0.06, 4, i * 2.1);
      const s = 0.8 + R() * 0.45;
      b.add(M.stone, geo, [Math.cos(a) * (rx + 0.12), 0.06, Math.sin(a) * (rz + 0.12)], [R(), -a, R() * 0.3], [1.3 * s, 0.75 * s, 1.0 * s], greys[(R() * greys.length) | 0]);
    }
    const padGeo = new T.CircleGeometry(0.22, 20, 0.35, Math.PI * 2 - 0.5);
    [[-1.3, 0.5], [1.2, -0.6], [1.5, 0.3]].forEach(([x, z], i) => b.add(M.lily, padGeo, [x, 0.062, z], [-Math.PI / 2, 0, i * 2], 1));
    b.add(M.pink, new T.SphereGeometry(0.06, 10, 8), [1.2, 0.09, -0.6], 0, [1, 0.6, 1]);
    g.add(b.build());
    const ducks = [makeDuck(M, false), makeDuck(M, true), makeDuck(M, true), makeDuck(M, true)];
    ducks.forEach((d) => g.add(d));
    const rings = [];
    const ringMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    for (let i = 0; i < 6; i++) {
      const r = new T.Mesh(new T.RingGeometry(0.85, 1, 36), ringMat.clone());
      r.rotation.x = -Math.PI / 2;
      r.position.y = 0.065;
      r.visible = false;
      g.add(r);
      rings.push({ m: r, t: 1 });
    }
    function ring(x, z) {
      const r = rings.find((r) => r.t >= 1) || rings[0];
      r.t = 0;
      r.m.position.x = x;
      r.m.position.z = z;
      r.m.visible = true;
    }
    let u = 0, hop = 0, speed = 0.16, rt = 0;
    const ex = rx * 0.5, ez = rz * 0.45;
    function place(t) {
      ducks.forEach((d, i) => {
        const uu = u - i * 0.36 - (i > 0 ? 0.1 : 0);
        const x = Math.cos(uu) * ex, z = Math.sin(uu) * ez;
        const dx = -Math.sin(uu) * ex, dz = Math.cos(uu) * ez;
        d.position.set(x, 0.025 + Math.sin(t * 2.5 + i) * 0.008 + Math.max(0, Math.sin(hop * Math.PI - i * 0.4)) * 0.12 * (hop > 0 ? 1 : 0), z);
        d.rotation.y = Math.atan2(dx, dz);
        d.rotation.z = Math.sin(t * 1.7 + i) * 0.04;
      });
    }
    place(0);
    return {
      obj: g,
      update(dt, t) {
        speed += (0.16 - speed) * dt * 0.5;
        u += dt * speed;
        hop = Math.max(0, hop - dt * 1.4);
        place(t);
        M.water.normalMap.offset.set(t * 0.012, t * 0.008);
        rt += dt;
        if (rt > 1.6) { rt = 0; ring(ducks[0].position.x, ducks[0].position.z); }
        for (const r of rings) {
          if (r.t >= 1) { r.m.visible = false; continue; }
          r.t = Math.min(1, r.t + dt * 0.45);
          const s = 0.1 + r.t * 0.55;
          r.m.scale.set(s, s, s);
          r.m.material.opacity = 0.35 * (1 - r.t);
        }
      },
      tap() {
        hop = 1;
        speed = 0.5;
        sfx().quack(0);
        sfx().peep(0.35);
        sfx().peep(0.6);
        ducks.forEach((d) => ring(d.position.x, d.position.z));
      },
      after() { hop = 1; sfx().peep(0.05); sfx().peep(0.3); },
    };
  }

  // ───────── 砂場 ─────────
  function sandboxKind(M) {
    const g = new T.Group();
    const R = P4.mulberry32(17);
    const b = B();
    const W = 2.8, D = 2.0;
    b.add(M.wood, new T.BoxGeometry(W, 0.3, 0.12), [0, 0.15, D / 2 - 0.06]);
    b.add(M.wood, new T.BoxGeometry(W, 0.3, 0.12), [0, 0.15, -D / 2 + 0.06]);
    b.add(M.wood, new T.BoxGeometry(0.12, 0.3, D - 0.24), [W / 2 - 0.06, 0.15, 0], [0, 0, 0]);
    b.add(M.wood, new T.BoxGeometry(0.12, 0.3, D - 0.24), [-W / 2 + 0.06, 0.15, 0]);
    const sand = new T.PlaneGeometry(W - 0.24, D - 0.24, 28, 20);
    sand.rotateX(-Math.PI / 2);
    { const p = sand.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.2 + P4.fbm3(p.getX(i) * 1.3, 0, p.getZ(i) * 1.3, 3) * 0.06); sand.computeVertexNormals(); }
    b.add(M.sand, sand);
    // お城
    const cx = -0.35, cz = -0.2;
    b.add(M.sandWet, new T.CylinderGeometry(0.34, 0.44, 0.2, 22), [cx, 0.29, cz]);
    [[0, 0, 0.42, 0.13], [-0.2, 0.12, 0.28, 0.09], [0.21, 0.1, 0.3, 0.09], [0.02, -0.2, 0.26, 0.085]].forEach(([dx, dz, h, r]) => {
      b.add(M.sandWet, new T.CylinderGeometry(r * 0.85, r, h, 16), [cx + dx, 0.39 + h / 2, cz + dz]);
      b.add(M.sandWet, new T.ConeGeometry(r * 0.95, r * 1.1, 16), [cx + dx, 0.39 + h + r * 0.55, cz + dz]);
    });
    b.bar(M.white, [cx, 0.85, cz], [cx, 1.12, cz], 0.008, 5);
    const flagS = new T.Shape(); flagS.moveTo(0, 0); flagS.lineTo(0.16, -0.05); flagS.lineTo(0, -0.1);
    b.add(M.red, new T.ShapeGeometry(flagS), [cx, 1.12, cz]);
    // シャベル
    b.bar(M.shovel, [0.55, 0.24, 0.55], [0.95, 0.3, 0.25], 0.02, 8);
    b.add(M.shovel, new T.SphereGeometry(1, 12, 8), [0.47, 0.235, 0.61], [0, 0.6, 0], [0.1, 0.02, 0.13]);
    const statics = b.build();
    g.add(statics);
    // バケツ
    const bucket = new T.Group();
    const bpts = [[0, 0], [0.1, 0], [0.11, 0.01], [0.135, 0.2], [0.14, 0.205]].map(([x, y]) => new T.Vector2(x, y));
    const bm = new T.Mesh(new T.LatheGeometry(bpts, 20), M.bucket);
    bm.castShadow = true;
    bucket.add(bm);
    const handle = new T.Mesh(new T.TorusGeometry(0.135, 0.008, 6, 20, Math.PI), M.steel);
    handle.position.y = 0.2;
    bucket.add(handle);
    bucket.position.set(0.75, 0.2, -0.3);
    g.add(bucket);
    const puddings = [];
    const pudGeo = new T.CylinderGeometry(0.085, 0.115, 0.14, 20);
    let hop = 0;
    function addPudding(anim) {
      let x = 0, z = 0;
      for (let k = 0; k < 20; k++) {
        x = (R() - 0.5) * (W - 0.6); z = (R() - 0.5) * (D - 0.6);
        if (Math.hypot(x - cx, z - cz) > 0.6 && Math.hypot(x - 0.75, z + 0.3) > 0.3 && puddings.every((p) => Math.hypot(p.position.x - x, p.position.z - z) > 0.3)) break;
      }
      const m = new T.Mesh(pudGeo, M.sandWet);
      m.castShadow = m.receiveShadow = true;
      m.position.set(x, 0.27, z);
      g.add(m);
      puddings.push(m);
      if (anim) P4.tween(0.35, (k) => m.scale.setScalar(Math.max(0.01, P4.ease.outBack(k, 2.5))));
      if (puddings.length > 4) {
        const old = puddings.shift();
        P4.tween(0.4, (k) => old.scale.setScalar(Math.max(0.001, 1 - k)), () => g.remove(old));
      }
    }
    addPudding(false);
    return {
      obj: g,
      update(dt, t) {
        hop = Math.max(0, hop - dt * 2.5);
        bucket.position.y = 0.2 + Math.sin(hop * Math.PI) * 0.35;
        bucket.rotation.x = Math.sin(hop * Math.PI) * Math.PI;
      },
      tap() { hop = 1; P4.tween(0.25, () => {}, () => { addPudding(true); sfx().sand(); sfx().bounce(0, 0.06); }); sfx().chime(sfx().PENTA[4], 0, 0.05); },
      after() { addPudding(true); sfx().sand(); },
    };
  }

  // ───────── ふうせん ─────────
  function balloonKind(M) {
    const g = new T.Group();
    const b = B();
    b.add(M.wood, new T.CylinderGeometry(0.05, 0.06, 0.8, 10), [0, 0.4, 0]);
    b.add(M.wood, new T.CylinderGeometry(0.065, 0.065, 0.04, 10), [0, 0.81, 0]);
    g.add(b.build());
    const anchor = V3(0, 0.78, 0);
    const prof = [[0.0, 0], [0.025, 0.004], [0.07, 0.05], [0.16, 0.16], [0.245, 0.3], [0.285, 0.43], [0.295, 0.53], [0.28, 0.63], [0.235, 0.72], [0.15, 0.79], [0.06, 0.825], [0.0, 0.83]].map(([x, y]) => new T.Vector2(x * 1.15, y * 1.15));
    const bgeo = new T.LatheGeometry(prof, 26);
    const knot = new T.ConeGeometry(0.03, 0.05, 8);
    const strGeo = new T.CylinderGeometry(0.006, 0.006, 1, 4);
    strGeo.translate(0, 0.5, 0);
    const rests = [[-0.66, 2.55, 0.0], [0.0, 2.85, -0.15], [0.66, 2.5, 0.05], [-0.33, 1.65, 0.2], [0.35, 1.7, -0.05]];
    const bs = rests.map((r, i) => {
      const grp = new T.Group();
      const m = new T.Mesh(bgeo, M.balloons[i]);
      m.castShadow = true;
      grp.add(m);
      const k = new T.Mesh(knot, M.balloons[i]);
      k.position.y = -0.01;
      k.rotation.x = Math.PI;
      grp.add(k);
      g.add(grp);
      const s = new T.Mesh(strGeo, M.string);
      g.add(s);
      return { grp, s, rest: V3(r[0], r[1], r[2]), ph: i * 1.9, state: 'tied', v: 0, t: 0, scale: 1 };
    });
    const tmp = V3(0, 0, 0), up = V3(0, 1, 0), q = new T.Quaternion();
    function setString(bb, from, to) {
      tmp.copy(to).sub(from);
      const len = tmp.length();
      bb.s.position.copy(from);
      q.setFromUnitVectors(up, tmp.normalize());
      bb.s.quaternion.copy(q);
      bb.s.scale.set(1, len, 1);
    }
    const knotPos = V3(0, 0, 0), from = V3(0, 0, 0);
    function update(dt, t) {
      for (const bb of bs) {
        if (bb.state === 'tied' || bb.state === 'grow') {
          if (bb.state === 'grow') {
            bb.t += dt;
            bb.scale = P4.ease.outBack(Math.min(1, bb.t / 0.6));
            if (bb.t > 0.6) bb.state = 'tied';
          }
          bb.grp.position.set(
            bb.rest.x + Math.sin(t * 0.9 + bb.ph) * 0.07,
            bb.rest.y + Math.sin(t * 1.3 + bb.ph * 2) * 0.05,
            bb.rest.z + Math.cos(t * 0.7 + bb.ph) * 0.07
          );
          bb.grp.rotation.z = -bb.grp.position.x * 0.12 + Math.sin(t * 0.9 + bb.ph) * 0.05;
          bb.grp.rotation.x = bb.grp.position.z * 0.1;
          bb.grp.scale.setScalar(Math.max(0.01, bb.scale));
          knotPos.set(0, -0.03 * bb.scale, 0).applyQuaternion(bb.grp.quaternion).add(bb.grp.position);
          setString(bb, anchor, knotPos);
        } else if (bb.state === 'free') {
          bb.t += dt;
          bb.v = Math.min(2.2, bb.v + dt * 1.2);
          bb.grp.position.y += bb.v * dt;
          bb.grp.position.x += Math.sin(bb.t * 1.5 + bb.ph) * dt * 0.4;
          bb.grp.rotation.z = Math.sin(bb.t * 1.5 + bb.ph) * 0.15;
          knotPos.set(0, -0.03, 0).applyQuaternion(bb.grp.quaternion).add(bb.grp.position);
          from.copy(knotPos).add(V3(Math.sin(bb.t * 2) * 0.15, -1.3, 0));
          setString(bb, from, knotPos);
          if (bb.t > 7) { bb.state = 'grow'; bb.t = 0; bb.scale = 0.01; }
        }
      }
    }
    update(0, 0);
    let next = 1;
    return {
      obj: g,
      update,
      tap() {
        const cands = bs.filter((x) => x.state === 'tied');
        sfx().squeak();
        if (!cands.length) return;
        const bb = cands[next % cands.length];
        next++;
        bb.state = 'free'; bb.t = 0; bb.v = 0.3;
        sfx().floatUp();
      },
    };
  }

  // ───────── はと ─────────
  function makePigeon(M) {
    const grp = new T.Group();
    const b = B();
    const sph = new T.SphereGeometry(1, 16, 12);
    const gray = 0x8c95a2, dk = 0x505862, neck = 0x6e9282, chest = 0x9a8f9e;
    b.add(M.pigeon, sph, [0, 0.17, 0], [0.12, 0, 0], [0.095, 0.085, 0.16], gray);
    b.add(M.pigeon, sph, [0, 0.2, 0.07], 0, [0.075, 0.08, 0.08], chest);
    b.add(M.pigeon, sph, [0, 0.245, 0.09], 0, [0.058, 0.07, 0.06], neck);
    b.add(M.pigeon, new T.BoxGeometry(0.1, 0.018, 0.14), [0, 0.165, -0.19], [-0.25, 0, 0], 1, dk);
    for (const s of [-1, 1]) b.bar(M.pigeon, [s * 0.03, 0.0, 0.01], [s * 0.03, 0.1, 0.01], 0.008, 5, 0xc8564d);
    const body = b.build();
    grp.add(body);
    const head = new T.Group();
    head.position.set(0, 0.28, 0.11);
    const hb = B();
    hb.add(M.pigeon, sph, [0, 0.02, 0.01], 0, [0.045, 0.045, 0.05], 0x8a93a0);
    hb.add(M.pigeon, new T.ConeGeometry(0.012, 0.045, 8), [0, 0.012, 0.07], [Math.PI / 2, 0, 0], 1, 0x3a3a3a);
    hb.add(M.pigeon, sph, [0, 0.022, 0.05], 0, [0.014, 0.01, 0.012], 0xe8e4dc);
    for (const s of [-1, 1]) hb.add(M.pigeon, sph, [s * 0.036, 0.03, 0.025], 0, 0.009, 0xd86a2a);
    head.add(hb.build());
    grp.add(head);
    const wings = [];
    for (const s of [-1, 1]) {
      const w = new T.Group();
      w.position.set(s * 0.075, 0.2, 0.03);
      const wb = B();
      wb.add(M.pigeon, sph, [s * 0.015, 0, -0.06], 0, [0.025, 0.06, 0.13], gray);
      wb.add(M.pigeon, new T.BoxGeometry(0.02, 0.02, 0.05), [s * 0.03, -0.01, -0.06], 0, 1, dk);
      wb.add(M.pigeon, new T.BoxGeometry(0.02, 0.02, 0.05), [s * 0.03, -0.035, -0.05], 0, 1, dk);
      w.add(wb.build());
      grp.add(w);
      wings.push({ w, s });
    }
    grp.scale.setScalar(1.45);
    return { grp, head, wings };
  }
  function pigeonKind(M) {
    const g = new T.Group();
    const homes = [[-0.55, 0.15], [0.05, -0.25], [0.55, 0.2], [0.0, 0.45]];
    const birds = homes.map(([x, z], i) => {
      const p = makePigeon(M);
      p.grp.position.set(x, 0, z);
      p.grp.rotation.y = [0.7, -0.3, -0.9, 0.2][i];
      g.add(p.grp);
      return Object.assign(p, { home: V3(x, 0, z), mode: 'idle', timer: 1 + Math.random() * 2, tgt: V3(x, 0, z), step: Math.random() * 6, ang: 0, fly: 0, flyR: 1.5 + i * 0.3, flyPh: i * 1.6 });
    });
    let flying = 0;
    function update(dt, t) {
      for (const p of birds) {
        if (p.mode === 'fly') {
          p.fly += dt;
          const k = p.fly;
          const up = Math.min(1, k / 1.2), down = Math.max(0, (k - 4.2) / 1.3);
          const hgt = 3.2 * P4.ease.out(up) * (1 - P4.ease.inOut(Math.min(1, down)));
          const a = p.flyPh + k * 1.1;
          const r = p.flyR * (1 - Math.min(1, down));
          const x = P4.lerp(p.home.x, Math.cos(a) * r, 1 - Math.min(1, down)), z = P4.lerp(p.home.z, Math.sin(a) * r * 0.7, 1 - Math.min(1, down));
          p.grp.position.set(x, hgt, z);
          p.grp.rotation.y = -a + (down > 0 ? 0 : 0);
          const flap = Math.sin(k * 26) * 1.1;
          for (const w of p.wings) w.w.rotation.z = w.s * (0.4 + flap);
          if (k > 5.5) {
            p.mode = 'idle'; p.timer = 1; p.grp.position.y = 0;
            for (const w of p.wings) w.w.rotation.z = 0;
            flying--;
            if (flying === 0) sfx().coo(0.2);
          }
          continue;
        }
        p.timer -= dt;
        if (p.mode === 'idle') {
          p.head.rotation.x = Math.sin(t * 0.5 + p.flyPh) * 0.1;
          if (p.timer <= 0) {
            if (Math.random() < 0.55) {
              p.mode = 'walk';
              const a = Math.random() * 6.28, r = Math.random() * 0.8;
              p.tgt.set(p.home.x + Math.cos(a) * r, 0, p.home.z + Math.sin(a) * r * 0.7);
              p.timer = 4;
            } else { p.mode = 'peck'; p.timer = 1.2 + Math.random(); }
          }
        } else if (p.mode === 'walk') {
          const dx = p.tgt.x - p.grp.position.x, dz = p.tgt.z - p.grp.position.z;
          const d = Math.hypot(dx, dz);
          const want = Math.atan2(dx, dz);
          let da = want - p.grp.rotation.y;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          p.grp.rotation.y += da * Math.min(1, dt * 5);
          if (d > 0.03 && p.timer > 0) {
            const sp = 0.28;
            p.grp.position.x += (dx / d) * sp * dt;
            p.grp.position.z += (dz / d) * sp * dt;
            p.step += dt * 11;
            p.head.position.z = 0.11 + Math.sin(p.step) * 0.025;
            p.grp.position.y = Math.abs(Math.sin(p.step)) * 0.008;
          } else { p.mode = 'idle'; p.timer = 0.8 + Math.random() * 2; p.head.position.z = 0.11; }
        } else if (p.mode === 'peck') {
          p.head.rotation.x = Math.max(0, Math.sin(p.timer * 9)) * 1.0;
          if (p.timer <= 0) { p.mode = 'idle'; p.timer = 0.5 + Math.random() * 1.5; p.head.rotation.x = 0; }
        }
      }
    }
    return {
      obj: g,
      update,
      tap() {
        if (flying > 0) { sfx().coo(0); return; }
        sfx().flutter(1.0, 0.05);
        birds.forEach((p) => { p.mode = 'fly'; p.fly = 0; p.home.copy(p.grp.position); p.home.y = 0; flying++; p.head.rotation.x = 0; });
      },
      photo() { birds.forEach((p) => { p.head.rotation.x = 0; }); },
    };
  }

  // ───────── はじめからある公園の部品 ─────────
  P4.makeBench = function (M) {
    const b = B();
    for (const z of [-0.13, 0.0, 0.13]) b.add(M.wood, new T.BoxGeometry(1.7, 0.045, 0.11), [0, 0.45, z]);
    for (const y of [0.64, 0.8]) b.add(M.wood, new T.BoxGeometry(1.7, 0.11, 0.035), [0, y, -0.22 - (y - 0.6) * 0.15], [-0.15, 0, 0]);
    for (const x of [-0.72, 0.72]) {
      b.bar(M.dark, [x, 0, 0.2], [x, 0.43, 0.12], 0.025);
      b.bar(M.dark, [x, 0, -0.2], [x, 0.9, -0.27], 0.025);
      b.bar(M.dark, [x, 0.42, 0.2], [x, 0.42, -0.24], 0.022);
      b.bar(M.dark, [x, 0.62, 0.2], [x, 0.66, -0.2], 0.02);
      b.bar(M.dark, [x, 0.43, 0.2], [x, 0.62, 0.2], 0.02);
    }
    return b.build();
  };
  P4.makeLamp = function (M) {
    const b = B();
    b.add(M.lampPole, new T.CylinderGeometry(0.11, 0.15, 0.35, 14), [0, 0.175, 0]);
    b.add(M.lampPole, new T.CylinderGeometry(0.05, 0.065, 3.6, 12), [0, 2.0, 0]);
    b.add(M.lampPole, new T.CylinderGeometry(0.12, 0.08, 0.1, 14), [0, 3.82, 0]);
    b.add(M.lampGlass, new T.SphereGeometry(0.22, 20, 14), [0, 4.06, 0]);
    b.add(M.lampPole, new T.ConeGeometry(0.16, 0.12, 14), [0, 4.32, 0]);
    return b.build();
  };
  P4.makeHedge = function (M, x0, x1, z) {
    const b = B();
    const seg = 4;
    for (let x = x0; x < x1; x += seg) {
      const geo = new T.BoxGeometry(seg + 0.1, 1.1, 1.1, 8, 4, 4);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const wx = p.getX(i) + x, wy = p.getY(i), wz = p.getZ(i);
        const n = P4.fbm3(wx * 1.3, wy * 1.3, wz * 1.3 + z, 2) * 0.08;
        p.setXYZ(i, p.getX(i) * (1 + n * 0.2), wy + n, wz * (1 + n));
      }
      geo.computeVertexNormals();
      P4.shadeByHeight(geo, 0xffffff, 0.55, 1.0, -0.55, 0.55);
      b.add(M.hedge, geo, [x + seg / 2, 0.55, z]);
    }
    return b.build();
  };
  P4.makeTreeLine = function (M) {
    const R = P4.mulberry32(77);
    const tb = B(), lb = B();
    for (let x = -75; x <= 75; x += 3.6 + R() * 2.6) {
      const z = -36 - R() * 10, s = 0.75 + R() * 0.55;
      const th = (2.6 + R() * 1.2) * s;
      tb.add(M.bark, new T.CylinderGeometry(0.16 * s, 0.26 * s, th, 7), [x, th / 2, z]);
      const tint = new T.Color().setHSL(0.2 + R() * 0.1, 0.22 + R() * 0.15, 0.62 + R() * 0.3);
      const nb = 5 + ((R() * 3) | 0);
      for (let k = 0; k < nb; k++) {
        const r = (1.0 + R() * 0.7) * s;
        const a = R() * 6.28, rr = R() * 1.6 * s;
        const geo = new T.SphereGeometry(r, 12, 9);
        P4.lumpy(geo, r * 0.25, 1.3, x + k * 1.7);
        P4.shadeByHeight(geo, 0xffffff, 0.45, 1.05, -r, r);
        lb.add(M.leaves, geo, [x + Math.cos(a) * rr, th + (0.6 + R() * 2.4) * s, z + Math.sin(a) * rr * 0.6], 0, [1, 0.9 + R() * 0.3, 1], tint);
      }
    }
    const g = new T.Group();
    g.add(tb.build());
    g.add(lb.build());
    return g;
  };
  P4.makeBuildings = function (M) {
    const b = B();
    [[-55, 30, 14, -78], [-18, 26, 17, -84], [20, 32, 14, -80], [56, 28, 20, -86]].forEach(([x, w, h, z]) => {
      const d = 10;
      const geo = new T.BoxGeometry(w, h, d);
      const uv = geo.attributes.uv;
      const dims = [[d, h], [d, h], [0, 0], [0, 0], [w, h], [w, h]];
      for (let f = 0; f < 6; f++)
        for (let k = 0; k < 4; k++) {
          const i = f * 4 + k;
          uv.setXY(i, uv.getX(i) * dims[f][0] / 16, uv.getY(i) * dims[f][1] / 11.2);
        }
      b.add(M.facade, geo, [x, h / 2, z]);
    });
    return b.build(false, false);
  };

  // ───────── 種類の一覧 ─────────
  // mode 'stand' = 写真が立って、中身がふくらんで出てくる / 'lay' = 写真が地面に寝て、中身が生えてくる
  P4.KINDS = [
    { id: 'slide', mode: 'stand', make: slideKind, radius: 2.9, tall: false, yaw: 0.25 },
    { id: 'swing', mode: 'stand', make: swingKind, radius: 2.2, tall: false, yaw: 0.45 },
    { id: 'tree', mode: 'stand', make: (M) => treeKind(M, false), radius: 2.6, tall: true, yaw: 0.3 },
    { id: 'sakura', mode: 'stand', make: (M) => treeKind(M, true), radius: 2.8, tall: true, yaw: 0.3 },
    { id: 'tulip', mode: 'lay', make: tulipKind, radius: 1.9, tall: false, yaw: 0 },
    { id: 'pond', mode: 'lay', make: pondKind, radius: 2.7, tall: false, yaw: 0 },
    { id: 'balloon', mode: 'stand', make: balloonKind, radius: 1.1, tall: false, yaw: 0.3 },
    { id: 'pigeon', mode: 'stand', make: pigeonKind, radius: 1.3, tall: false, yaw: 0.2 },
    { id: 'sandbox', mode: 'lay', make: sandboxKind, radius: 1.8, tall: false, yaw: 0 },
    { id: 'seesaw', mode: 'stand', make: seesawKind, radius: 2.1, tall: false, yaw: 0.35 },
    { id: 'sunflower', mode: 'stand', make: sunflowerKind, radius: 1.2, tall: false, yaw: 0.2 },
    { id: 'jungle', mode: 'stand', make: jungleKind, radius: 1.6, tall: false, yaw: 0.5 },
  ];
})();
