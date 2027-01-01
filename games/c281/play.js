'use strict';
// Game flow: choose the one pane, dirty the others, pick a tool, throw once.
// Every tool outcome is decided at the moment of impact by classify(), from the
// pane the throw actually reached and that pane's accumulated state.
(function () {
  const canvasEl = document.getElementById('play');
  const renderer = new T.WebGLRenderer({ canvas: canvasEl, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  let pr = Math.min(window.devicePixelRatio || 1, 2), prMax = pr;
  renderer.setPixelRatio(pr);
  const scene = WORLD.scene;
  WORLD.buildEnv(renderer);
  const camera = new T.PerspectiveCamera(52, 1, 0.05, 900);
  const kid = new Kid(scene);
  const AIM_OFF = 56; // the reticle floats this many CSS px above the finger
  const G = {
    phase: 'title', stage: -1, chosen: null, held: null, toolThrown: false, result: null,
    noise: 0, shards: 0, results: [], supplies: null, trace: [], chain: [], t: 0, resultAt: 0,
    noiseSpots: [], hinted: {}, lookYaw: 0, lookPitch: 0,
  };
  Pane.log = (e) => { G.chain.push(Object.assign({ stage: G.stage, t: +G.t.toFixed(2) }, e)); };

  // ---------- stages ----------
  const STAGES = [
    { key: 'room', groups: ['room'], kid: V3(-6.75, 7.2, -2.45), focus: V3(-6.6, 8.85, 0), back: 2.28, up: 1.98, side: 0.5, fov: 54,
      areas: [[-8.35, -5.2, -3.3, -1.05]], eggs: 4, paints: [PAINTS[0], PAINTS[1], PAINTS[2]], crate: V3(-5.7, 7.2, -1.95), box: 'room' },
    { key: 'class', groups: ['class'], kid: V3(4.7, 3.8, -5.3), focus: V3(-0.5, 5.55, 0), back: 2.2, up: 1.65, side: 0.45, fov: 56,
      areas: [[3.4, 9.0, -7.3, -1.0], [-9.0, 9.0, -2.0, -1.0]], eggs: 5, paints: [PAINTS[1], PAINTS[2], PAINTS[3], PAINTS[0]], crate: V3(5.75, 3.8, -4.5), box: 'class' },
    { key: 'city', groups: ['room', 'class', 'flat'], kid: V3(0.4, 0.15, 14.6), focus: V3(0, 5.7, 0), back: 5.0, up: 1.5, side: 0.6, fov: 58,
      areas: [[-9.0, 9.0, 6.4, 15.3]], eggs: 6, paints: [PAINTS[0], PAINTS[1], PAINTS[2], PAINTS[3], PAINTS[4]], crate: V3(-0.55, 0.15, 14.1), box: null },
  ];
  const stage = () => STAGES[G.stage];
  function choosable(p) {
    const s = stage();
    if (!s || p.broken) return false;
    if (!s.groups.includes(p.group)) return false;
    if (s.key === 'class' && p.curtained) return false;
    if (s.key === 'city' && p.occupied) return false;
    return true;
  }

  // ---------- supply crate in the scene ----------
  const crate = new T.Group(); scene.add(crate);
  {
    const b = new Batch();
    b.box(0.62, 0.03, 0.42, 0, 0.015, 0, 0x9c7048);
    for (const s of [-1, 1]) { b.box(0.62, 0.2, 0.025, 0, 0.11, s * 0.2, 0xb78655); b.box(0.025, 0.2, 0.42, s * 0.3, 0.11, 0, 0xb78655); }
    for (const s of [-1, 1]) b.box(0.66, 0.035, 0.03, 0, 0.19, s * 0.2, 0x9c7048);
    const m = b.mesh(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
    crate.add(m);
    const carton = new Batch();
    carton.box(0.27, 0.05, 0.17, -0.13, 0.055, 0, 0xcdbfa6);
    const cm = carton.mesh(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
    crate.add(cm);
    const bucket = new T.Mesh(new T.CylinderGeometry(0.1, 0.08, 0.15, 20, 1, true), new T.MeshStandardMaterial({ color: 0x5c7fa6, roughness: 0.5, metalness: 0.3, side: T.DoubleSide }));
    bucket.position.set(0.15, 0.1, 0); bucket.castShadow = true; crate.add(bucket);
    const cloth = new T.Mesh(new T.PlaneGeometry(0.62, 0.34), new T.MeshStandardMaterial({ color: 0x8aa06a, roughness: 0.95, map: TEX.fabric }));
    cloth.rotation.x = -PI / 2; cloth.position.set(0, 0.004, 0.42); cloth.receiveShadow = true; crate.add(cloth);
  }
  let crateItems = { egg: [], paint: [], tool: {} };
  function fillCrate() {
    for (const k of ['egg', 'paint']) crateItems[k].forEach((m) => crate.remove(m));
    Object.values(crateItems.tool).forEach((m) => crate.remove(m));
    crateItems = { egg: [], paint: [], tool: {} };
    const s = G.supplies;
    for (let i = 0; i < s.eggs; i++) {
      const m = makeItem('egg'); m.position.set(-0.22 + (i % 3) * 0.08, 0.1, -0.045 + Math.floor(i / 3) * 0.09); crate.add(m); crateItems.egg.push(m);
    }
    s.paints.forEach((c, i) => {
      const m = makeItem('paint', c); m.position.set(0.15 + Math.cos(i * 2.1) * 0.04, 0.14 + i * 0.045, Math.sin(i * 2.1) * 0.04); m.rotation.set(i * 0.5, i, 0.3); crate.add(m); crateItems.paint.push(m);
    });
    TOOL_ORDER.forEach((k, i) => {
      const m = makeItem(k); m.position.set(-0.22 + i * 0.15, k === 'brick' ? 0.035 : 0.05, 0.42); m.rotation.y = i * 0.7; m.scale.setScalar(1.2); crate.add(m); crateItems.tool[k] = m;
    });
  }
  function takeFromCrate(kind) {
    if (kind === 'egg') { const m = crateItems.egg.pop(); m && crate.remove(m); }
    else if (kind === 'paint') { const m = crateItems.paint.pop(); m && crate.remove(m); }
    else if (crateItems.tool[kind]) { crate.remove(crateItems.tool[kind]); delete crateItems.tool[kind]; }
  }

  // ---------- chosen sticker and outlines ----------
  const stickerTex = canvasTex(128, 128, (g) => {
    g.fillStyle = '#e23a30'; g.beginPath(); g.arc(64, 64, 60, 0, TAU); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 44, 0, TAU); g.stroke();
    g.lineWidth = 7; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; g.beginPath(); g.moveTo(64 + Math.cos(a) * 8, 64 + Math.sin(a) * 8); g.lineTo(64 + Math.cos(a) * 32, 64 + Math.sin(a) * 32); g.stroke(); }
  }, { repeat: false });
  const sticker = new T.Mesh(new T.CircleGeometry(0.5, 32), new T.MeshStandardMaterial({ map: stickerTex, roughness: 0.5, transparent: true, polygonOffset: true, polygonOffsetFactor: -6 }));
  sticker.visible = false; sticker.renderOrder = 6; scene.add(sticker);
  function frameGeo() {
    const s = new T.Shape(); s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(0.5, 0.5); s.lineTo(-0.5, 0.5); s.closePath();
    const h = new T.Path(); h.moveTo(-0.44, -0.44); h.lineTo(-0.44, 0.44); h.lineTo(0.44, 0.44); h.lineTo(0.44, -0.44); h.closePath(); s.holes.push(h);
    return new T.ShapeGeometry(s);
  }
  const chosenFrame = new T.Mesh(frameGeo(), new T.MeshBasicMaterial({ color: 0xff3b2e, transparent: true, opacity: 0.9, depthTest: false }));
  chosenFrame.visible = false; chosenFrame.renderOrder = 8; scene.add(chosenFrame);
  const hoverFrame = new T.Mesh(frameGeo(), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthTest: false }));
  hoverFrame.visible = false; hoverFrame.renderOrder = 8; scene.add(hoverFrame);
  function kidSide(p) { return stage().key === 'city' ? 1 : -1; }
  function placeFrame(f, p, pad = 0.05) {
    f.visible = true;
    f.position.set(p.pos.x, p.pos.y, p.pos.z + kidSide(p) * 0.02);
    f.scale.set(p.w + pad, p.h + pad, 1);
    f.rotation.y = kidSide(p) > 0 ? 0 : PI;
  }
  function choose(p) {
    G.chosen = p;
    const s = Math.min(p.w, p.h) * 0.34;
    sticker.visible = true; sticker.scale.setScalar(0.01); sticker.userData.s = s;
    sticker.position.set(p.pos.x + p.w * 0.18, p.pos.y + p.h * 0.18, p.pos.z + kidSide(p) * 0.012);
    sticker.rotation.set(0, kidSide(p) > 0 ? 0 : PI, 0.2);
    placeFrame(chosenFrame, p, 0.06);
    kid.look = p.pos.clone();
    SND.stick();
    G.chain.push({ stage: G.stage, t: +G.t.toFixed(2), type: 'choose', pane: p.id, egg: p.egg, film: p.film });
    hud();
  }

  // ---------- aiming ----------
  const ray = new T.Raycaster();
  const reticle = new T.Mesh(new T.RingGeometry(0.7, 1, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthTest: false, side: T.DoubleSide }));
  reticle.visible = false; reticle.renderOrder = 9; scene.add(reticle);
  const DOTS = 22;
  const dots = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthTest: false }), DOTS);
  dots.visible = false; dots.renderOrder = 9; dots.frustumCulled = false; scene.add(dots);
  function targets() {
    const list = WORLD.solids.slice();
    for (const p of WORLD.panes) if (!p.broken) list.push(p.mesh);
    for (const c of WORLD.classCurtains) if (c.drawn) list.push(c.mesh);
    return list;
  }
  function ndc(x, y) { const r = canvasEl.getBoundingClientRect(); return new T.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); }
  function castScreen(x, y) {
    ray.setFromCamera(ndc(x, y), camera);
    ray.far = 200;
    const h = ray.intersectObjects(targets(), false)[0];
    if (!h) return { point: ray.ray.at(40, V3()), pane: null, normal: ray.ray.direction.clone().negate(), name: 'sky', obj: null };
    const pane = h.object.userData.pane || null;
    const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : V3(0, 1, 0);
    if (n.dot(ray.ray.direction) > 0) n.negate();
    return { point: h.point, pane, uv: h.uv, normal: n, name: pane ? pane.id : 'solid', obj: h.object };
  }
  function flightTime(a, b) { return clamp(0.32 + a.distanceTo(b) * 0.032, 0.35, 1.0); }
  const GRAV = V3(0, -9.8, 0);
  function launchVel(a, b, Tf) { return b.clone().sub(a).addScaledVector(GRAV, -0.5 * Tf * Tf).divideScalar(Tf); }
  function showAim(x, y) {
    const sx = x, sy = y - AIM_OFF;
    const hit = castScreen(sx, sy);
    G.aim = { x, y, sx, sy, hit };
    reticle.visible = true;
    reticle.position.copy(hit.point).addScaledVector(hit.normal, 0.02);
    reticle.lookAt(hit.point.clone().add(hit.normal));
    const d = camera.position.distanceTo(hit.point);
    reticle.scale.setScalar(d * 0.018);
    const tool = ITEMS[G.held] && ITEMS[G.held].tool;
    reticle.material.color.set(hit.pane ? (tool ? (hit.pane === G.chosen ? 0xff5a4a : 0xffd84a) : 0xffffff) : 0x9aa4b0);
    if (hit.pane) placeFrame(hoverFrame, hit.pane, 0.02); else hoverFrame.visible = false;
    const a = kid.handWorld().add(V3(0, 0.25, 0)), Tf = flightTime(a, hit.point), v = launchVel(a, hit.point, Tf);
    const m = new T.Matrix4(), p = V3();
    for (let i = 0; i < DOTS; i++) {
      const t = ((i + 1) / (DOTS + 1)) * Tf;
      p.copy(a).addScaledVector(v, t).addScaledVector(GRAV, 0.5 * t * t);
      const s = 0.012 + camera.position.distanceTo(p) * 0.0022;
      m.makeScale(s, s, s).setPosition(p); dots.setMatrixAt(i, m);
    }
    dots.instanceMatrix.needsUpdate = true; dots.visible = true;
    kid.faceTo(hit.point); kid.look = hit.point.clone();
  }
  function hideAim() { reticle.visible = false; dots.visible = false; hoverFrame.visible = false; G.aim = null; }

  // ---------- projectiles and loose bodies ----------
  const flying = [], bodies = [];
  function confineBox(key) {
    if (!key) return null;
    if (typeof key === 'object') return key;
    return WORLD.rooms[key];
  }
  function flatBox(win) {
    if (win.group === 'room') return WORLD.rooms.room;
    if (win.group === 'class') return WORLD.rooms.class;
    const gy = WORLD.FL[win.floor];
    return { x0: win.x - 1.78, x1: win.x + 1.78, z0: -3.35, z1: -0.3, y0: gy, y1: gy + 3 };
  }
  function addBody(mesh, vel, r, opt = {}) {
    const b = { mesh, vel, r, ang: opt.ang || V3(rnd.range(-8, 8), rnd.range(-8, 8), rnd.range(-8, 8)), settled: false, box: opt.box || null, outside: !!opt.outside, flat: !!opt.flat, rest: opt.rest ?? 0.25, hits: 0, clink: opt.clink };
    bodies.push(b);
    return b;
  }
  function updateBodies(dt) {
    for (const b of bodies) {
      if (b.settled) continue;
      const p = b.mesh.position;
      b.vel.y -= 9.8 * dt;
      p.addScaledVector(b.vel, dt);
      b.mesh.rotation.x += b.ang.x * dt; b.mesh.rotation.y += b.ang.y * dt; b.mesh.rotation.z += b.ang.z * dt;
      if (b.box) {
        const B = b.box;
        if (p.x < B.x0 + b.r) { p.x = B.x0 + b.r; b.vel.x = Math.abs(b.vel.x) * 0.3; }
        if (p.x > B.x1 - b.r) { p.x = B.x1 - b.r; b.vel.x = -Math.abs(b.vel.x) * 0.3; }
        if (p.z < B.z0 + b.r) { p.z = B.z0 + b.r; b.vel.z = Math.abs(b.vel.z) * 0.3; }
        if (p.z > B.z1 - b.r) { p.z = B.z1 - b.r; b.vel.z = -Math.abs(b.vel.z) * 0.3; }
      } else if (b.outside && p.x > -10 && p.x < 10 && p.z < 0.08 && p.y > 0.3) { p.z = 0.08; b.vel.z = Math.abs(b.vel.z) * 0.3; }
      const g = WORLD.groundAt(p.x, p.y + b.r, p.z);
      if (p.y - b.r <= g) {
        p.y = g + b.r;
        if (b.vel.y < 0) {
          const sp = -b.vel.y;
          b.vel.y = sp * b.rest; b.vel.x *= 0.55; b.vel.z *= 0.55; b.ang.multiplyScalar(0.5); b.hits++;
          if (b.clink && b.hits <= 2 && sp > 1.2 && Math.random() < 0.5) b.clink(sp);
        }
        if (b.vel.length() < 0.35 || b.hits > 6) {
          b.settled = true;
          if (b.flat) { b.mesh.rotation.set(-PI / 2 + rnd.range(-0.05, 0.05), 0, rnd() * TAU); p.y = g + 0.004; }
          else p.y = g + b.r * 0.9;
        }
      }
    }
  }

  function throwNow(kind, color, target, input) {
    const tool = ITEMS[kind];
    kid.startThrow(target.point, (hand) => {
      const mesh = makeItem(kind, color);
      mesh.scale.setScalar(1.35);
      mesh.position.copy(hand);
      scene.add(mesh);
      const Tf = flightTime(hand, target.point);
      const vel = launchVel(hand, target.point, Tf);
      flying.push({ mesh, kind, color, tool, vel, t: 0, Tf, input, target });
      SND.whoosh(tool.tool ? 1.3 : 1);
    });
  }
  function updateFlying(dt) {
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i];
      const a = f.mesh.position.clone();
      f.vel.addScaledVector(GRAV, dt);
      const b = a.clone().addScaledVector(f.vel, dt);
      f.t += dt;
      f.mesh.rotation.x += dt * (f.tool.tool ? 9 : 5); f.mesh.rotation.z += dt * 3;
      const seg = b.clone().sub(a), L = seg.length();
      ray.set(a, seg.normalize()); ray.far = L + 0.03;
      const h = ray.intersectObjects(targets(), false)[0];
      if (h) {
        const pane = h.object.userData.pane || null;
        const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : V3(0, 1, 0);
        if (n.dot(seg) > 0) n.negate();
        f.mesh.position.copy(h.point);
        flying.splice(i, 1);
        impact(f, { point: h.point.clone(), pane, uv: h.uv ? h.uv.clone() : null, normal: n, obj: h.object, name: pane ? pane.id : (h.object.userData.name || 'solid') });
        continue;
      }
      f.mesh.position.copy(b);
      if (f.t > f.Tf + 3 || b.y < -2) {
        flying.splice(i, 1);
        if (f.tool.tool) impact(f, { point: b, pane: null, normal: V3(0, 1, 0), name: 'sky' });
        else scene.remove(f.mesh);
      }
    }
  }

  // ---------- impact rules ----------
  function classify(hit, tool, chosen) {
    if (!hit || !hit.pane) return { id: 'MISSED', cond: `hit.pane = なし (${hit ? hit.name : 'none'})` };
    const p = hit.pane;
    if (p !== chosen) {
      if (tool.power >= p.strength) return { id: 'WRONG_PANE', cond: `pane ${p.id} ≠ chosen ${chosen ? chosen.id : '-'} ∧ power ${tool.power} ≥ strength ${p.strength}` };
      return { id: 'BOUNCED', cond: `pane ${p.id} ≠ chosen ∧ power ${tool.power} < strength ${p.strength}` };
    }
    if (p.egg >= 1 && tool.round) return { id: 'SLIPPED', cond: `pane ${p.id} = chosen ∧ egg ${p.egg} ≥ 1 ∧ round(${tool.kind})` };
    if (tool.power < p.strength) return { id: 'BOUNCED', cond: `pane ${p.id} = chosen ∧ power ${tool.power} < strength ${p.strength}` };
    const need = p.strength + (p.film ? 2 : 0);
    if (p.film && tool.power < need) return { id: 'HELD', cond: `pane ${p.id} = chosen ∧ film ∧ power ${tool.power} < strength+2 = ${need}` };
    const excess = tool.power - need;
    const extra = excess >= 2 ? p.neighbors.filter((n) => !n.broken && !n.film) : [];
    if (extra.length) return { id: 'OVER_BROKEN', extra, excess, cond: `pane ${p.id} = chosen ∧ excess ${excess} ≥ 2 ∧ unsealed neighbours [${extra.map((n) => n.id).join(',')}]` };
    return { id: 'ONE_BROKEN', excess, cond: `pane ${p.id} = chosen ∧ power ${tool.power} ≥ ${need} ∧ ${excess >= 2 ? 'neighbours sealed' : `excess ${excess} < 2`}` };
  }
  const GOOD = { ONE_BROKEN: true };

  function splashBits(point, normal, kind, color, n) {
    for (let i = 0; i < n; i++) {
      const m = new T.Mesh(new T.TetrahedronGeometry(0.012 + Math.random() * 0.01), kind === 'egg' ? ITEM_MAT.egg : paintMat(color));
      m.position.copy(point).addScaledVector(normal, 0.03);
      m.castShadow = true; scene.add(m);
      const v = normal.clone().multiplyScalar(rnd.range(0.4, 1.2)).add(V3(rnd.range(-0.6, 0.6), rnd.range(0, 0.8), rnd.range(-0.3, 0.3)));
      const inside = point.z < -0.02;
      addBody(m, v, 0.01, { box: inside ? boxAt(point) : null, outside: !inside, rest: 0.1 });
    }
  }
  function boxAt(p) {
    const R = WORLD.rooms;
    for (const k of ['room', 'class']) { const B = R[k]; if (p.x > B.x0 && p.x < B.x1 && p.z > B.z0 - 0.3 && p.z < B.z1 + 0.3 && p.y > B.y0 - 0.2 && p.y < B.y1) return B; }
    const w = WORLD.WINDOWS.find((w) => Math.abs(p.x - w.x) < 1.9 && p.y > WORLD.FL[w.floor] - 0.1 && p.y < WORLD.FL[w.floor] + 3.2);
    return w ? flatBox(w) : null;
  }

  function impact(f, hit) {
    if (!f.tool.tool) {
      // eggs and paint: marks only, nothing breaks
      if (hit.pane) {
        const p = hit.pane;
        if (f.kind === 'egg') { p.hitEgg(hit.uv.x, hit.uv.y); SND.egg(); }
        else { const sealed = p.hitPaint(hit.uv.x, hit.uv.y, f.color); SND.paint(); if (sealed) G.chain.push({ stage: G.stage, t: +G.t.toFixed(2), type: 'film', pane: p.id }); }
        G.chain.push({ stage: G.stage, t: +G.t.toFixed(2), type: f.kind, pane: p.id, egg: p.egg, paint: p.paint });
      } else if (hit.name !== 'sky') {
        scene.add(makeDecal(hit.point, hit.normal, f.kind, f.color, f.kind === 'egg' ? 0.32 : 0.45));
        f.kind === 'egg' ? SND.egg() : SND.paint();
      }
      if (hit.name !== 'sky') splashBits(hit.point, hit.normal, f.kind, f.color, f.kind === 'egg' ? 4 : 3);
      scene.remove(f.mesh);
      hud();
      return;
    }
    resolveTool(f, hit);
  }

  function breakPane(p, u, v, dirSign, power) {
    const shards = p.shatter(u, v, power);
    const inward = stage().key === 'city';
    const room = flatBox(p.win);
    let n = 0;
    for (const s of shards) {
      scene.add(s.mesh);
      n++;
      if (s.stays) continue;
      const toKid = Math.random() < (inward ? 0.3 : 0.22);
      const dz = (toKid ? -dirSign : dirSign) * rnd.range(0.4, 1.6) * (0.6 + power * 0.25);
      const vel = V3(s.local[0] * rnd.range(1, 3) + rnd.range(-0.4, 0.4), rnd.range(-0.2, 1.2), dz);
      const goesIn = inward ? !toKid : toKid;
      addBody(s.mesh, vel, 0.01, { flat: true, box: goesIn ? room : null, outside: !goesIn, rest: 0.2, clink: (sp) => SND.clink(Math.min(1, sp / 4)) });
    }
    return n;
  }

  function resolveTool(f, hit) {
    const tool = f.tool, s = stage();
    const res = classify(hit, tool, G.chosen);
    G.result = res;
    const rec = { stage: G.stage, stageKey: s.key, tool: tool.kind, input: f.input, hit: hit.name, chosen: G.chosen ? G.chosen.id : null, cond: res.cond, id: res.id, t: +G.t.toFixed(2) };
    const mesh = f.mesh;
    const dirSign = s.key === 'city' ? -1 : 1; // +z when throwing outwards from inside
    let noise = 0, broken = [];
    const p = hit.pane;
    if (res.id === 'ONE_BROKEN' || res.id === 'WRONG_PANE' || res.id === 'OVER_BROKEN') {
      broken.push(p);
      G.shards += breakPane(p, hit.uv.x, hit.uv.y, dirSign, tool.power);
      if (res.extra) for (const q of res.extra) { broken.push(q); G.shards += breakPane(q, 0.5 + (p.col - q.col) * 0.45, 0.5 - (p.row - q.row) * 0.45, dirSign, tool.power - 1); }
      noise = tool.noise * broken.length * (p.film ? 0.7 : 1);
      SND.shatter(noise);
      // the tool carries on through the hole
      const v = f.vel.clone().multiplyScalar(0.45);
      const inside = dirSign < 0;
      addBody(mesh, v, 0.05, { box: inside ? flatBox(p.win) : null, outside: !inside, rest: 0.3 });
      // unsealed neighbours of a clean break pick up cracks
      const need = p.strength + (p.film ? 2 : 0), excess = tool.power - need;
      if (res.id !== 'WRONG_PANE' && excess >= 1) for (const q of p.neighbors) if (!q.broken && !q.film) { q.crack(0.5 + (p.col - q.col) * 0.42, 0.5 - (p.row - q.row) * 0.42); G.chain.push({ stage: G.stage, t: +G.t.toFixed(2), type: 'shock-crack', from: p.id, pane: q.id }); }
      kid.joy = GOOD[res.id] ? 1.6 : 0; kid.slump = GOOD[res.id] ? 0 : 1;
    } else if (res.id === 'SLIPPED') {
      noise = 0.5;
      SND.squeak();
      const u = hit.uv.x, v0 = hit.uv.y;
      p.smear(u, v0, 0.02);
      G.slide = { mesh, p, u, v: v0, dir: dirSign };
      kid.slump = 1;
    } else if (res.id === 'BOUNCED' || res.id === 'HELD') {
      noise = res.id === 'HELD' ? 1.5 : 1;
      p.crack(hit.uv.x, hit.uv.y, res.id === 'HELD');
      if (res.id === 'HELD') p.held = true;
      SND.crack(); SND.thud(0.8);
      const v = f.vel.clone(); v.z *= -0.25; v.x *= 0.2; v.y = Math.abs(v.y) * 0.2 + 0.6;
      const inside = dirSign > 0;
      addBody(mesh, v, 0.05, { box: inside ? WORLD.rooms[s.box] : null, outside: !inside, rest: 0.3 });
      kid.slump = 1;
    } else {
      noise = 0.8;
      SND.thud(0.7);
      const v = f.vel.clone().multiplyScalar(0.25);
      if (hit.normal) v.reflect(hit.normal).multiplyScalar(0.6);
      const B = s.box ? WORLD.rooms[s.box] : null;
      addBody(mesh, v, 0.05, { box: B, outside: !B, rest: 0.35 });
      if (hit.name !== 'sky' && hit.normal) scene.add(makeDecal(hit.point, hit.normal, 'paint', 0x5a534c, 0.16));
      kid.slump = 1;
    }
    G.noise += noise;
    G.noiseSpots.push(hit.point.clone());
    rec.noise = noise; rec.broken = broken.map((q) => q.id);
    // second stage: the noise shakes egg loose on the windows that were left
    const reach = 1.5 + noise * 0.6, shaken = [];
    for (const q of WORLD.panes) if (!q.broken && s.groups.includes(q.group) && q.pos.distanceTo(hit.point) <= reach && q.shakeLoose()) shaken.push(q.id);
    if (shaken.length) G.chain.push({ stage: G.stage, t: +G.t.toFixed(2), type: 'shake', reach: +reach.toFixed(2), panes: shaken });
    rec.shaken = shaken;
    G.trace.push(rec);
    G.results[G.stage] = res.id;
    sticker.material.color.set(GOOD[res.id] ? 0xffffff : 0x9a9a9a);
    G.resultAt = G.t + 1.1;
    G.phase = 'result';
    setTimeout(() => (GOOD[res.id] ? SND.good() : SND.bad()), 700);
    hud();
  }

  function updateSlide(dt) {
    const S = G.slide;
    if (!S) return;
    S.v -= dt * 0.9;
    const p = S.p;
    S.mesh.position.set(p.pos.x + (S.u - 0.5) * p.w, p.pos.y + (S.v - 0.5) * p.h, p.pos.z - S.dir * 0.07);
    S.mesh.rotation.z += dt * 4;
    if (S.v <= 0.04) {
      const B = S.dir > 0 ? WORLD.rooms[stage().box] : null;
      addBody(S.mesh, V3(0, 0, -S.dir * 0.5), 0.05, { box: B, outside: !B, rest: 0.3 });
      SND.thud(0.6);
      G.slide = null;
    }
  }

  // ---------- noise carried between stages ----------
  function closeClassCurtains() {
    const n = Math.min(8, Math.floor(G.noise / 2));
    const cs = WORLD.classCurtains.slice().sort((a, b) => Math.abs(a.mesh.position.x + 6.6) - Math.abs(b.mesh.position.x + 6.6));
    const shut = [];
    for (let i = 0; i < n; i++) {
      const c = cs[i];
      if (c.panes.every((p) => p.broken)) continue;
      c.drawn = true; c.mesh.visible = true; c.t = 0;
      for (const p of c.panes) p.curtained = true;
      shut.push(c.panes.map((p) => p.id).join('+'));
    }
    G.chain.push({ stage: 0, type: 'curtains', noise: +G.noise.toFixed(2), closed: n, panes: shut });
  }
  function lightFlats() {
    const n = Math.min(WORLD.flats.length, Math.floor(G.noise / 2));
    const spots = G.noiseSpots;
    const dist = (f) => Math.min(...spots.map((s) => Math.hypot(f.win.x - s.x, f.win.y + 0.8 - s.y)));
    const order = WORLD.flats.slice().sort((a, b) => dist(a) - dist(b));
    const lit = [];
    for (let i = 0; i < n; i++) {
      const f = order[i];
      f.target = 1;
      for (const p of f.win.panes) p.occupied = true;
      lit.push(f.win.id);
    }
    G.chain.push({ stage: 1, type: 'lights', noise: +G.noise.toFixed(2), lit });
  }
  function updateNoiseProps(dt) {
    for (const c of WORLD.classCurtains) if (c.drawn && c.t < 1) {
      c.t = Math.min(1, c.t + dt * 1.2);
      const k = smooth(c.t);
      c.mesh.scale.y = mix(0.02, 1, k);
      c.mesh.position.y = mix(c.baseY + 1.05, c.baseY, k);
    }
    for (const f of WORLD.flats) {
      f.lit = damp(f.lit, f.target, 3, dt);
      f.mat.emissiveIntensity = f.lit * 0.95;
      f.cmat.emissiveIntensity = f.lit * 1.15;
      f.lamp.material.emissiveIntensity = f.lit * 3;
      const open = mix(f.open, 0, f.lit);
      for (const c of f.curt) { c.scale.x = mix(0.45, 1, 1 - open); c.position.x = f.win.x + c.userData.sx * (f.win.w / 4 + 0.05 + open * f.win.w * 0.35); }
    }
  }

  // ---------- stages ----------
  function startStage(i) {
    G.stage = i; const s = stage();
    G.chosen = null; G.held = null; G.toolThrown = false; G.result = null; G.slide = null;
    G.supplies = { eggs: s.eggs, paints: s.paints.slice(), tools: TOOL_ORDER.slice() };
    sticker.visible = false; chosenFrame.visible = false; sticker.material.color.set(0xffffff);
    kid.place(s.kid, s.key === 'city' ? PI : (s.key === 'class' ? -0.5 : 0));
    kid.setHeld(null); kid.joy = 0; kid.slump = 0; kid.look = s.focus.clone();
    crate.position.copy(s.crate); crate.rotation.y = s.key === 'city' ? PI + 0.3 : -0.4;
    fillCrate();
    WORLD.lights.roomLamp.intensity = 9; WORLD.lights.deskLamp.intensity = 0.7;
    for (const l of WORLD.lights.classLamps) l.intensity = s.key === 'city' ? 3.2 : 7;
    camera.fov = s.fov; camera.updateProjectionMatrix();
    G.lookYaw = 0; G.lookPitch = 0;
    const goal = camGoal();
    camPos.copy(goal.pos).add(V3(0, 1.2, 0)).addScaledVector(goal.back, -2.2);
    camTgt.copy(goal.tgt);
    G.phase = 'play';
    SND.ambience(s.key === 'room' ? 'room' : 'out');
    hud();
  }
  function nextStage() {
    for (const p of WORLD.panes) p.settle();
    if (G.stage === 0) closeClassCurtains();
    if (G.stage === 1) lightFlats();
    if (G.stage >= 2) { finale(); return; }
    fade(() => startStage(G.stage + 1));
  }
  function finale() {
    fade(() => {
      G.phase = 'finale'; G.stage = 2;
      sticker.visible = false; chosenFrame.visible = false; kid.setHeld(null);
      kid.place(V3(1.2, 0.15, 14.2), PI); kid.joy = 2;
      hud();
    });
  }
  let fading = false;
  function fade(cb) {
    if (fading) return; fading = true;
    const el = document.getElementById('fade');
    el.classList.add('on');
    setTimeout(() => { cb(); setTimeout(() => { el.classList.remove('on'); fading = false; }, 120); }, 420);
  }

  // ---------- camera ----------
  const camPos = V3(), camTgt = V3();
  function camGoal() {
    const s = stage(), k = kid.pos;
    let aimX = mix(k.x, s.focus.x, s.key === 'class' ? 0.55 : 0.7);
    const f = V3(aimX - k.x, 0, s.focus.z - k.z).normalize();
    const right = V3(-f.z, 0, f.x);
    const back = f.clone();
    const yaw = G.lookYaw;
    const rot = (v) => v.applyAxisAngle(V3(0, 1, 0), yaw);
    const off = rot(f.clone().multiplyScalar(-s.back).add(right.clone().multiplyScalar(s.side)));
    const pos = k.clone().add(off).add(V3(0, s.up + G.lookPitch * 0.6, 0));
    const tgt = V3(aimX, s.focus.y, s.focus.z).lerp(k.clone().add(V3(0, 1.1, 0)), 0.08);
    tgt.sub(k).applyAxisAngle(V3(0, 1, 0), yaw).add(k);
    tgt.y += G.lookPitch * 3;
    if (G.aim && G.aim.hit) tgt.lerp(G.aim.hit.point, 0.18);
    if (s.box) {
      const B = WORLD.rooms[s.box];
      pos.x = clamp(pos.x, B.x0 + 0.25, B.x1 - 0.25); pos.z = clamp(pos.z, B.z0 + 0.22, B.z1 - 0.6); pos.y = clamp(pos.y, B.y0 + 0.5, B.y1 - 0.2);
    }
    return { pos, tgt, back };
  }
  function updateCamera(dt) {
    if (G.phase === 'finale' || G.phase === 'title') {
      const a = G.t * (G.phase === 'title' ? 0.05 : 0.08);
      const goalP = G.phase === 'title' ? V3(Math.sin(a) * 6 - 4, 6.5, 24 + Math.cos(a) * 2) : V3(Math.sin(a) * 5, 3.2 + Math.sin(a * 0.7) * 0.8, 26.5);
      camPos.x = damp(camPos.x, goalP.x, 1.5, dt); camPos.y = damp(camPos.y, goalP.y, 1.5, dt); camPos.z = damp(camPos.z, goalP.z, 1.5, dt);
      camTgt.x = damp(camTgt.x, 0, 2, dt); camTgt.y = damp(camTgt.y, G.phase === 'title' ? 7.2 : 5.2, 2, dt); camTgt.z = damp(camTgt.z, 0, 2, dt);
      if (camera.fov !== 50) { camera.fov = 50; camera.updateProjectionMatrix(); }
    } else if (stage()) {
      const g = camGoal();
      camPos.x = damp(camPos.x, g.pos.x, 4, dt); camPos.y = damp(camPos.y, g.pos.y, 4, dt); camPos.z = damp(camPos.z, g.pos.z, 4, dt);
      camTgt.x = damp(camTgt.x, g.tgt.x, 5, dt); camTgt.y = damp(camTgt.y, g.tgt.y, 5, dt); camTgt.z = damp(camTgt.z, g.tgt.z, 5, dt);
    }
    camera.position.copy(camPos);
    camera.lookAt(camTgt);
  }

  // ---------- input ----------
  let ptr = null;
  function walkable(p) {
    const s = stage();
    for (const [x0, x1, z0, z1] of s.areas) if (p.x >= x0 && p.x <= x1 && p.z >= z0 && p.z <= z1) return true;
    return false;
  }
  function clampWalk(p) {
    const s = stage();
    let best = null, bd = 1e9;
    for (const [x0, x1, z0, z1] of s.areas) {
      const q = V3(clamp(p.x, x0, x1), p.y, clamp(p.z, z0, z1));
      const d = q.distanceTo(p); if (d < bd) { bd = d; best = q; }
    }
    return bd < 2.5 ? best : null;
  }
  function paneNear(x, y, tol = 30) {
    let best = null, bd = tol;
    const v = V3();
    const r = canvasEl.getBoundingClientRect();
    for (const p of WORLD.panes) {
      if (p.broken) continue;
      v.copy(p.pos).project(camera);
      if (v.z > 1) continue;
      const sx = (v.x * 0.5 + 0.5) * r.width + r.left, sy = (-v.y * 0.5 + 0.5) * r.height + r.top;
      const d = Math.hypot(sx - x, sy - y);
      if (d < bd) {
        const h = castScreen(sx, sy);
        if (h.pane === p) { bd = d; best = p; }
      }
    }
    return best;
  }
  function tap(x, y) {
    if (G.phase !== 'play' && G.phase !== 'result') return;
    const hit = castScreen(x, y);
    let pane = hit.pane || null;
    if (!pane && hit.name !== 'solid') pane = paneNear(x, y);
    if (!pane && hit.obj && hit.point.y > (stage().kid.y + 0.9)) pane = paneNear(x, y, 22);
    if (pane) {
      if (G.phase !== 'play' || G.toolThrown) { SND.refuse(); flashNo(x, y); return; }
      if (pane === G.chosen) { SND.pick(); return; }
      if (!choosable(pane)) { SND.refuse(); flashNo(x, y); wiggle(pane); G.chain.push({ stage: G.stage, t: +G.t.toFixed(2), type: 'refused', pane: pane.id, curtained: pane.curtained, occupied: pane.occupied }); return; }
      choose(pane);
      return;
    }
    const q = clampWalk(hit.point);
    if (q && hit.normal && hit.normal.y > 0.5) { kid.walkTo = q; showRipple(x, y); }
  }
  function wiggle(p) {
    const f = WORLD.flats.find((f) => f.win === p.win);
    if (f) f.wig = 1;
  }
  function canThrow() {
    return (G.phase === 'play' || G.phase === 'result') && G.held && kid.throwT < 0 && !(ITEMS[G.held].tool && (G.toolThrown || G.phase !== 'play'));
  }
  for (const ev of ['touchend', 'click', 'pointerup']) document.addEventListener(ev, () => SND.init(), { passive: true });
  canvasEl.addEventListener('pointerdown', (e) => {
    SND.init();
    if (ptr) return;
    ptr = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, mode: 'pending', t: performance.now() };
    try { canvasEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  canvasEl.addEventListener('pointermove', (e) => {
    if (!ptr || e.pointerId !== ptr.id) return;
    const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
    ptr.x = e.clientX; ptr.y = e.clientY;
    if (ptr.mode === 'pending' && Math.hypot(ptr.x - ptr.x0, ptr.y - ptr.y0) > 14) ptr.mode = canThrow() ? 'aim' : 'look';
    if (ptr.mode === 'aim') showAim(ptr.x, ptr.y);
    else if (ptr.mode === 'look' && G.phase !== 'title') {
      G.lookYaw = clamp(G.lookYaw - dx * 0.0035, -0.55, 0.55);
      G.lookPitch = clamp(G.lookPitch + dy * 0.003, -0.35, 0.5);
    }
  });
  function endPointer(e, cancel) {
    if (!ptr || e.pointerId !== ptr.id) return;
    const p = ptr; ptr = null;
    if (p.mode === 'pending' && !cancel) tap(p.x, p.y);
    else if (p.mode === 'aim') {
      const trayR = document.getElementById('tray').getBoundingClientRect();
      const overTray = p.y > trayR.top - 6 && p.x > trayR.left && p.x < trayR.right;
      if (!cancel && !overTray && G.aim && canThrow()) release();
      hideAim();
    }
  }
  canvasEl.addEventListener('pointerup', (e) => endPointer(e, false));
  canvasEl.addEventListener('pointercancel', (e) => endPointer(e, true));
  function release() {
    const kind = G.held, a = G.aim, s = G.supplies;
    let color = null;
    if (kind === 'egg') { if (s.eggs <= 0) return; s.eggs--; }
    else if (kind === 'paint') { if (!s.paints.length) return; color = s.paints.pop(); }
    else { if (G.toolThrown) return; G.toolThrown = true; s.tools = s.tools.filter((k) => k !== kind); }
    takeFromCrate(kind);
    const input = { up: [Math.round(a.x), Math.round(a.y)], reticle: [Math.round(a.sx), Math.round(a.sy)], planned: a.hit.name };
    throwNow(kind, color, a.hit, input);
    G.hinted.throw = true;
    // keep the same kind in hand while any are left
    if (kind === 'egg' && s.eggs > 0) hold('egg', true);
    else if (kind === 'paint' && s.paints.length) hold('paint', true);
    else hold(null, true);
    hud();
  }
  function hold(kind, quiet) {
    G.held = kind;
    const s = G.supplies;
    if (kind === 'paint') kid.setHeld('paint', s.paints[s.paints.length - 1]);
    else kid.setHeld(kind);
    if (!quiet && kind) SND.pick();
    hud();
  }

  // ---------- HUD ----------
  const $ = (id) => document.getElementById(id);
  const trayBtns = [...document.querySelectorAll('#tray .it')];
  trayBtns.forEach((b) => b.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation(); SND.init();
    const k = b.dataset.k;
    if (b.classList.contains('off')) { SND.refuse(); if (ITEMS[k].tool && !G.chosen) pulseHint(); return; }
    hold(G.held === k ? null : k);
    G.hinted.pick = true;
  }));
  $('bNext').addEventListener('pointerdown', (e) => { e.preventDefault(); SND.init(); SND.pick(); if (G.phase === 'result') nextStage(); });
  $('bMute').addEventListener('pointerdown', (e) => { e.preventDefault(); SND.init(); SND.setMuted(!SND.muted); $('bMute').classList.toggle('muted', SND.muted); });
  $('bRestart').addEventListener('pointerdown', (e) => { e.preventDefault(); location.reload(); });
  $('bPlay').addEventListener('pointerdown', (e) => { e.preventDefault(); SND.init(); $('title').classList.add('gone'); fade(() => startStage(0)); });
  function pulseHint() { const h = $('hint'); h.classList.remove('pulse'); void h.offsetWidth; h.classList.add('pulse'); }
  function flashNo(x, y) { const el = $('no'); el.style.left = x + 'px'; el.style.top = y + 'px'; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }
  function showRipple(x, y) { const el = $('ripple'); el.style.left = x + 'px'; el.style.top = y + 'px'; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }
  function totals() {
    let egg = 0, paint = 0, cracks = 0, broken = 0;
    for (const p of WORLD.panes) { if (p.broken) { broken++; continue; } egg += p.egg; paint += p.paint; cracks += p.cracks; }
    return { egg, paint, cracks, broken };
  }
  function hud() {
    const s = G.supplies, st = stage();
    document.body.dataset.phase = G.phase;
    if (!s) return;
    const pips = (el, n, colors) => {
      el.innerHTML = '';
      for (let i = 0; i < n; i++) { const d = document.createElement('i'); if (colors) d.style.background = '#' + new T.Color(colors[i]).getHexString(); el.appendChild(d); }
    };
    for (const b of trayBtns) {
      const k = b.dataset.k, tool = ITEMS[k].tool;
      let off = false, n = 0;
      if (k === 'egg') { n = s.eggs; off = n <= 0; pips(b.querySelector('.pips'), n); }
      else if (k === 'paint') {
        n = s.paints.length; off = n <= 0; pips(b.querySelector('.pips'), n, s.paints.slice().reverse());
        const top = s.paints[s.paints.length - 1];
        b.querySelector('.ball').setAttribute('fill', top ? '#' + new T.Color(top).getHexString() : '#999');
      } else {
        off = !G.chosen || G.toolThrown || G.phase !== 'play';
        b.classList.toggle('gone', G.toolThrown && !s.tools.includes(k));
        b.classList.toggle('lock', !G.chosen);
      }
      b.classList.toggle('off', off || G.phase === 'finale');
      b.classList.toggle('sel', G.held === k);
      if (off && G.held === k) { G.held = null; kid.setHeld(null); }
    }
    const tt = totals();
    $('nEgg').textContent = tt.egg; $('nPaint').textContent = tt.paint; $('nCrack').textContent = tt.cracks;
    $('nShard').textContent = G.shards;
    $('noiseBar').style.width = Math.min(100, (G.noise / 24) * 100) + '%';
    $('nNoise').textContent = Math.round(G.noise * 10) / 10;
    document.querySelectorAll('#track .st').forEach((el, i) => {
      el.classList.toggle('now', i === G.stage && G.phase !== 'finale');
      el.dataset.res = G.results[i] || '';
    });
    document.body.classList.toggle('hasChosen', !!G.chosen);
    // pictogram hints for the first stage
    const h = $('hint');
    let hint = '';
    if (G.phase === 'play' && G.stage === 0) {
      if (!G.chosen) hint = 'tapPane';
      else if (!G.held && !G.hinted.pick) hint = 'pickItem';
      else if (G.held && !G.hinted.throw) hint = 'drag';
    }
    h.dataset.k = hint;
    if (hint === 'tapPane') {
      const p = WORLD.paneById['r-11'], v = p.pos.clone().project(camera);
      const r = canvasEl.getBoundingClientRect();
      h.style.left = (v.x * 0.5 + 0.5) * r.width + 'px'; h.style.top = (-v.y * 0.5 + 0.5) * r.height + 'px';
    } else if (hint === 'pickItem') {
      const b = trayBtns[0].getBoundingClientRect(); h.style.left = b.left + b.width / 2 + 'px'; h.style.top = b.top - 10 + 'px';
    } else if (hint === 'drag') { h.style.left = '50%'; h.style.top = '62%'; }
    const badge = $('badge');
    badge.dataset.k = (G.phase === 'result' && G.t > G.resultAt - 0.6) ? G.result.id : '';
    $('bNext').classList.toggle('show', G.phase === 'result' && G.t > G.resultAt);
    const fin = $('final');
    fin.classList.toggle('show', G.phase === 'finale');
    if (G.phase === 'finale') {
      $('fEgg').textContent = tt.egg; $('fPaint').textContent = tt.paint; $('fCrack').textContent = tt.cracks;
      $('fShard').textContent = G.shards; $('fNoise').textContent = Math.round(G.noise * 10) / 10; $('fBroken').textContent = tt.broken;
      document.querySelectorAll('#final .r').forEach((el, i) => (el.dataset.res = G.results[i] || ''));
    }
  }

  // ---------- loop ----------
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();
  let hudT = 0;
  function tick(dt) {
    G.t += dt;
    kid.update(dt, WORLD.groundAt);
    updateFlying(dt);
    updateSlide(dt);
    updateBodies(dt);
    for (const p of WORLD.panes) p.update(dt);
    updateNoiseProps(dt);
    for (const f of WORLD.flats) if (f.wig) { f.wig = Math.max(0, f.wig - dt * 2); for (const c of f.curt) c.rotation.z = Math.sin(f.wig * 30) * 0.04 * f.wig; }
    if (sticker.visible && sticker.scale.x < sticker.userData.s) sticker.scale.setScalar(Math.min(sticker.userData.s, sticker.scale.x + dt * 2.5));
    if (chosenFrame.visible) chosenFrame.material.opacity = 0.55 + 0.4 * Math.sin(G.t * 5) ** 2;
    updateCamera(dt);
    hudT += dt;
    if (hudT > 0.2) { hudT = 0; hud(); }
  }
  let last = performance.now(), frames = 0, acc = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (window.C281.paused) { requestAnimationFrame(loop); return; }
    tick(dt);
    renderer.render(scene, camera);
    frames++; acc += dt;
    if (frames === 90) {
      const avg = acc / frames;
      if (avg > 0.024 && pr > 1) { pr = Math.max(1, pr - 0.25); renderer.setPixelRatio(pr); resize(); }
      else if (avg < 0.014 && pr < prMax) { pr = Math.min(prMax, pr + 0.25); renderer.setPixelRatio(pr); resize(); }
      frames = 0; acc = 0;
    }
    requestAnimationFrame(loop);
  }
  camPos.set(-4, 6.5, 26); camTgt.set(0, 7.2, 0);
  updateCamera(0);
  requestAnimationFrame(loop);

  // ---------- verification hooks ----------
  function screenOf(p) {
    const v = (p.pos || p).clone().project(camera), r = canvasEl.getBoundingClientRect();
    return [Math.round((v.x * 0.5 + 0.5) * r.width + r.left), Math.round((-v.y * 0.5 + 0.5) * r.height + r.top)];
  }
  // Assertion helper: feed release coordinates through the same aiming ray and
  // classify() used by real throws, without throwing anything.
  function verifyBranches(inputs, toolKind) {
    const tool = ITEMS[toolKind];
    return inputs.map(([x, y]) => {
      const hit = castScreen(x, y - AIM_OFF);
      const r = classify(hit, tool, G.chosen);
      return { input: [x, y], reticle: [x, y - AIM_OFF], hit: hit.name, id: r.id, cond: r.cond };
    });
  }
  window.C281 = {
    G, WORLD, kid, camera, renderer, STAGES, classify, verifyBranches, AIM_OFF, paused: false,
    step(sec, h = 1 / 60) { for (let t = 0; t < sec; t += h) tick(h); renderer.render(scene, camera); },
    render() { renderer.render(scene, camera); },
    screenOf: (id) => screenOf(WORLD.paneById[id]),
    startStage, nextStage,
    screenOfPoint: (v) => screenOf(v),
    pane: (id) => WORLD.paneById[id],
    bodies, flying,
  };
})();

/* Three-input check (Carbon rule 4), recorded in TRACE.md.
 * Setup: stage 1 (room), 1194 x 834 CSS px, r-11 chosen by tapping it, ball (power 2, round) in hand,
 * no marks on r-11. The release point minus AIM_OFF (56 px) is the aiming ray; the throw flies
 * to what that ray hits and classify(hit, tool, chosen) runs at the moment of impact.
 *   release (589,524) -> ray hits r-11 : r-11 = chosen ∧ power 2 ≥ strength 1 ∧ excess 1 < 2 -> ONE_BROKEN
 *        (goal: only r-11 leaves the frame as shards, tools vanish from the tray, next arrow appears)
 *   release (426,521) -> ray hits r-12 : r-12 ≠ chosen ∧ power 2 ≥ strength 1          -> WRONG_PANE
 *        (constraint broken: r-12 shatters, the chosen r-11 stays whole with its sticker greyed)
 *   release (589,194) -> ray hits the wall above the window : hit.pane = none           -> MISSED
 *        (nothing breaks, the ball drops to the floor, the single tool throw is spent)
 * C281.verifyBranches([[589,524],[426,521],[589,194]], 'ball') returns the same three ids without throwing.
 */
