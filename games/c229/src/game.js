// c229 1ミリだけの いじわる — main: input → reached state → family chain → accumulation → finale.
'use strict';
(() => {
  const { mat, mesh, group, clamp, lerp, ease, damp, angDamp, SFX } = KIT;
  const R = RULES;
  const MANUAL = /[?&]manual/.test(location.search);
  const canvas = document.getElementById('play');

  // ---------------------------------------------------------------- renderer / scene
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene();
  scene.background = new T.Color(0xbfe6ff);
  scene.fog = new T.Fog(0xbfe6ff, 40, 90);
  const camera = new T.PerspectiveCamera(42, 1, 0.1, 200);
  scene.add(camera);
  scene.add(new T.HemisphereLight(0xfffaf0, 0xb7d7a0, 1.25));
  const sun = new T.DirectionalLight(0xfff1dc, 1.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  const fill = new T.DirectionalLight(0xe8f2ff, 0.55);
  fill.position.set(-6, 6, 12);
  scene.add(fill);

  const house = HOUSE.build(scene);
  const fam = FAMILY.build(scene);
  const ring = MARKS.ring(scene);
  const hint = MARKS.ghostHand(scene);
  const confetti = MARKS.confetti(scene);
  const hud = MARKS.hud(camera);
  const CX = HOUSE.CX;
  const MEMBERS = R.FAMILY;
  const COLOR = { papa: HOUSE.COLORS.papa, mama: HOUSE.COLORS.mama, nee: HOUSE.COLORS.nee };

  // papa's newspaper (kitchen only)
  const paper = group(fam.papa.torso, 0, fam.papa.spec.torso * 0.5, fam.papa.spec.tr + 0.3);
  mesh(KIT.box(0.62, 0.44, 0.015), mat(0xf4f1ea, { rough: 1 }), paper, 0, 0, 0, { rx: -0.35 });
  for (let i = 0; i < 4; i++) mesh(KIT.box(0.22, 0.025, 0.004), mat(0x9aa0aa), paper, i < 2 ? -0.16 : 0.16, 0.12 - (i % 2) * 0.1, 0.012, { rx: -0.35, cast: false });

  // remember initial transforms of every target mesh so reset() can restore them
  for (const id in house.targets) {
    for (const m of house.targets[id].meshes) m.userData.init = { p: m.position.clone(), r: m.rotation.clone(), parent: m.parent };
  }

  // ---------------------------------------------------------------- layout
  const IDLE = [
    { mama: [CX[0] - 3.0, -1.45, 0.35], papa: [CX[0] + 1.2, -0.78, 0], nee: [CX[0] + 3.8, 1.7, -0.5] },
    { nee: [CX[1] - 2.0, -0.4, 0.4], papa: [CX[1] + 1.7, -0.3, -0.3], mama: [CX[1] - 0.1, 1.8, 0] },
    { mama: [CX[2] - 4.0, 1.5, 0.5], nee: [CX[2] + 1.8, 1.3, -0.3], papa: [CX[2] + 3.6, 0.3, -0.7] },
  ];
  const FINALE = { papa: [CX[2] - 1.8, 1.55], mama: [CX[2] - 0.3, 0.95], nee: [CX[2] + 1.2, 1.55] };
  const TV_POS = new T.Vector3(CX[2] + 3.6, 1.25, -1.6);

  let W = 1,
    Hs = 1;
  const cam = { t: new T.Vector3(CX[0], 1.0, -0.6), goal: new T.Vector3(CX[0], 1.0, -0.6), dist: 24, goalDist: 12, yawOff: 0, pitch: 0.62, goalPitch: 0.42 };
  function roomDist() {
    return Math.max(11.8, 16.6 / camera.aspect);
  }
  function resize() {
    W = innerWidth;
    Hs = innerHeight;
    camera.aspect = W / Hs;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (W * Hs))));
    renderer.setSize(W, Hs, false);
    hud.layout(camera);
    if (G && G.phase !== 'OVERVIEW') cam.goalDist = roomDist();
  }

  // ---------------------------------------------------------------- state
  let G = null;
  function reset() {
    for (const id in house.targets) {
      const tg = house.targets[id];
      for (const m of tg.meshes) {
        const u = m.userData.init;
        if (m.parent !== u.parent) u.parent.attach(m);
        m.position.copy(u.p);
        m.rotation.copy(u.r);
        m.scale.setScalar(1);
      }
      if (tg.order) tg.order = [0, 1, 2];
    }
    house.decor.screen.material.emissive.setHex(0x000000);
    if (G) {
      for (const id in G.tg) {
        const s = G.tg[id];
        if (s.spark) s.spark.parent.remove(s.spark);
        if (s.ex) s.ex.parent.remove(s.ex);
      }
      for (const f of G.fx) f.obj.parent && f.obj.parent.remove(f.obj);
      for (const k in G.suspectMarks) G.suspectMarks[k].parent.remove(G.suspectMarks[k]);
    }
    for (const who of MEMBERS) {
      const P = fam[who];
      P.stack.clear();
      P.tiltBase = 0;
      P.path = [];
      P.busy = false;
      P.speed = 1.7;
      P.hand[0].scale.setScalar(1);
      Object.assign(P.pose, FAMILY.defaultPose());
      FAMILY.setExpression(P, 'smile');
      const s = IDLE[0][who];
      P.root.position.set(s[0], 0, s[1]);
      P.yaw = P.yawTarget = s[2];
      P.body.rotation.set(0, 0, 0);
    }
    paper.visible = true;
    hud.tiles.forEach((t) => {
      if (t.fill) t.g.remove(t.fill);
      if (t.q) t.g.remove(t.q);
      t.fill = t.q = null;
      t.dot.visible = true;
    });
    hud.laughs.forEach((l) => (l.face.visible = false));
    hud.replay.visible = false;
    confetti.hide();
    const tg = {};
    for (const id in R.TARGETS) tg[id] = { state: 'AVAILABLE', outcome: null, anim: null, spark: null, ex: null };
    G = {
      phase: 'PLAY',
      stage: 0,
      phaseT: 0,
      time: 0,
      tg,
      minds: R.newMinds(),
      queue: [],
      active: null,
      bubbles: 0,
      exposed: 0,
      laughs: 0,
      outcomes: [],
      fx: [],
      suspectMarks: {},
      idleT: 0,
      finale: null,
      hintT: 0,
    };
    cam.goal.set(CX[0], 1.0, -0.6);
    cam.t.set(CX[0], 1.6, -0.6);
    cam.dist = roomDist() * 1.9;
    cam.goalDist = roomDist();
    cam.pitch = 0.75;
    cam.goalPitch = 0.42;
    cam.yawOff = 0;
    drag = null;
    ring.visible = false;
    hint.visible = false;
  }

  // ---------------------------------------------------------------- helpers
  const tmpV = new T.Vector3(),
    tmpV2 = new T.Vector3(),
    ray = new T.Raycaster(),
    ndc = new T.Vector2();
  function toScreen(v) {
    tmpV.copy(v).project(camera);
    return { x: ((tmpV.x + 1) / 2) * W, y: ((1 - tmpV.y) / 2) * Hs, z: tmpV.z };
  }
  function planeHit(x, y, plane) {
    ndc.set((x / W) * 2 - 1, -(y / Hs) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const p = new T.Plane();
    if (plane.y !== undefined) p.set(new T.Vector3(0, 1, 0), -plane.y);
    else p.set(new T.Vector3(0, 0, 1), -plane.z);
    const out = new T.Vector3();
    return ray.ray.intersectPlane(p, out) ? out : null;
  }
  function clampIn(v, b) {
    v.x = clamp(v.x, b.x0, b.x1);
    if (b.z0 !== undefined) v.z = clamp(v.z, b.z0, b.z1);
    if (b.y0 !== undefined) v.y = clamp(v.y, b.y0, b.y1);
    return v;
  }
  function yawTo(P, p) {
    return Math.atan2(p.x - P.root.position.x, p.z - P.root.position.z);
  }
  function yawToCam(P) {
    return Math.atan2(camera.position.x - P.root.position.x, camera.position.z - P.root.position.z);
  }
  function angMix(a, b, t) {
    let d = b - a;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return a + d * t;
  }
  function headWorld(P, out) {
    return P.head.getWorldPosition(out || new T.Vector3());
  }
  function addFx(obj, life, update) {
    G.fx.push({ obj, life, t: 0, update });
  }
  function stageTargets(s) {
    return R.STAGES[s].targets;
  }
  function relaxPose(P) {
    const keepLook = P.pose.look;
    Object.assign(P.pose, FAMILY.defaultPose());
    P.pose.look = keepLook * 0.3;
  }

  // ---------------------------------------------------------------- input
  let drag = null;
  function candidates() {
    if (G.phase !== 'PLAY') return [];
    const out = [];
    for (const id of stageTargets(G.stage)) {
      if (G.tg[id].state !== 'AVAILABLE') continue;
      house.targets[id].anchors().forEach((a, i) => {
        const s = toScreen(a);
        out.push({ id, i, sx: s.x, sy: s.y });
      });
    }
    return out;
  }
  function onDown(e) {
    SFX.init();
    if (drag) return;
    const x = e.clientX,
      y = e.clientY;
    G.idleT = 0;
    hint.visible = false;
    if (hud.replay.visible) {
      const s = toScreen(hud.replay.getWorldPosition(tmpV2));
      if (Math.hypot(s.x - x, s.y - y) < 0.1 * Hs) {
        reset();
        return;
      }
    }
    const cands = candidates();
    const hit = R.pickTarget(x, y, cands, Hs);
    drag = { pid: e.pointerId, x0: x, y0: y, x, y, hit, t0: G.time, yaw0: cam.yawOff, pitch0: cam.goalPitch, outside: false };
    if (hit) {
      const tg = house.targets[hit];
      // which mesh of the target is nearest to the finger
      let best = 0,
        bd = 1e9;
      cands.filter((c) => c.id === hit).forEach((c) => {
        const d = Math.hypot(c.sx - x, c.sy - y);
        if (d < bd) {
          bd = d;
          best = c.i;
        }
      });
      drag.mi = best;
      drag.mesh = tg.meshes[best];
      drag.base = drag.mesh.position.clone();
      drag.p0 = planeHit(x, y, tg.plane) || drag.base.clone();
      drag.mesh.userData.lift = 0;
      placeRing(x, y, drag.base);
      SFX.grab();
    }
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  }
  function placeRing(x, y, anchor) {
    const fwd = camera.getWorldDirection(new T.Vector3());
    const depth = tmpV.copy(anchor).sub(camera.position).dot(fwd);
    const worldPerPx = (2 * depth * Math.tan(T.MathUtils.degToRad(camera.fov / 2))) / Hs;
    ndc.set((x / W) * 2 - 1, -(y / Hs) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const dir = ray.ray.direction;
    const center = camera.position.clone().addScaledVector(dir, depth / dir.dot(fwd));
    ring.position.copy(center);
    ring.lookAt(camera.position);
    ring.scale.setScalar(R.FAR_R * Hs * worldPerPx);
    ring.visible = true;
    ring.userData.rm.color.setHex(0xffffff);
    ring.userData.fm.color.setHex(0xfff4c2);
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    drag.x = e.clientX;
    drag.y = e.clientY;
    const dx = drag.x - drag.x0,
      dy = drag.y - drag.y0;
    const d = Math.hypot(dx, dy);
    if (drag.hit) {
      const tg = house.targets[drag.hit];
      const p1 = planeHit(drag.x, drag.y, tg.plane);
      const far = R.FAR_R * Hs;
      const outside = d >= far;
      if (outside !== drag.outside) {
        drag.outside = outside;
        ring.userData.rm.color.setHex(outside ? 0xff5a3c : 0xffffff);
        ring.userData.fm.color.setHex(outside ? 0xff9a7a : 0xfff4c2);
        if (outside) SFX.slip();
      }
      if (p1) {
        const delta = p1.clone().sub(drag.p0);
        if (!outside) {
          // rubber band: the object only creeps a little, however far inside the ring the finger goes
          const len = delta.length();
          if (len > 1e-4) delta.multiplyScalar((Math.min(d, far) / far) * 0.14 / len);
          drag.mesh.position.copy(drag.base).add(delta);
        } else {
          drag.mesh.position.copy(clampIn(drag.base.clone().add(delta), tg.bounds));
          if (tg.plane.y !== undefined) drag.mesh.position.y = drag.base.y + 0.08;
        }
      }
    } else {
      cam.yawOff = clamp(drag.yaw0 - dx * 0.0045, -0.6, 0.6);
      cam.goalPitch = clamp(drag.pitch0 + dy * 0.0028, 0.18, 0.85);
    }
  }
  function onUp(e) {
    SFX.init(); // iOS Safari unlocks audio on touchend as well
    if (!drag || e.pointerId !== drag.pid) return;
    if (e.clientX !== undefined && e.type !== 'pointercancel') {
      drag.x = e.clientX;
      drag.y = e.clientY;
    }
    const D = drag;
    drag = null;
    ring.visible = false;
    const dx = D.x - D.x0,
      dy = D.y - D.y0;
    const d = Math.hypot(dx, dy);
    const state = R.classifyDrag(D.hit, d, Hs); // ← the branch: SORA / ICHIMIRI / BARE
    const rec = { state, target: D.hit, press: [Math.round(D.x0), Math.round(D.y0)], release: [Math.round(D.x), Math.round(D.y)], d: +d.toFixed(1), H: Hs, far: +(R.FAR_R * Hs).toFixed(1), stage: G.stage, t: +G.time.toFixed(2) };
    G.outcomes.push(rec);
    G.last = rec;
    if (state === 'SORA') return; // camera already moved by the drag; nothing else changes
    const tg = house.targets[D.hit];
    const p1 = planeHit(D.x, D.y, tg.plane);
    const delta = p1 ? p1.clone().sub(D.p0) : new T.Vector3(dx > 0 ? 1 : -1, 0, 0);
    if (state === 'ICHIMIRI') {
      D.mesh.position.copy(D.base);
      ichimiri(D.hit, D, delta, dx);
    } else {
      bare(D.hit, D, delta, dx);
    }
  }
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------------------------------------------------------------- the mischiefs (ICHIMIRI)
  function hop(m, from, to, dur, h, after) {
    const a = from.clone(),
      b = to.clone();
    G.tg_anims = G.tg_anims || [];
    G.tg_anims.push({ m, a, b, dur, h, t: 0, after });
  }
  function ichimiri(id, D, delta, dx) {
    const tg = house.targets[id],
      st = G.tg[id];
    st.state = 'SHIFTED';
    st.outcome = 'ICHIMIRI';
    SFX.plink();
    const flat = new T.Vector3(delta.x, 0, delta.z);
    if (flat.lengthSq() < 1e-6) flat.set(dx >= 0 ? 1 : -1, 0, 0.3);
    flat.normalize();
    if (id === 'salt') {
      const [a, b] = tg.meshes;
      const pa = a.position.clone(),
        pb = b.position.clone();
      hop(a, pa, pb, 0.6, 0.4);
      hop(b, pb, pa, 0.6, 0.25);
      SFX.hop();
    } else if (id === 'mug') {
      const m = tg.meshes[0];
      const to = clampIn(m.position.clone().addScaledVector(flat, 0.38), tg.bounds);
      hop(m, m.position.clone(), to, 0.35, 0.04);
    } else if (id === 'shoes') {
      const [L, Rr] = tg.meshes;
      const pl = L.position.clone(),
        pr = Rr.position.clone();
      hop(L, pl, pr, 0.55, 0.3, () => (L.rotation.y = 0.38));
      hop(Rr, pr, pl, 0.55, 0.3, () => (Rr.rotation.y = -0.38));
      SFX.hop();
    } else if (id === 'key') {
      const m = tg.meshes[0];
      hop(m, m.position.clone(), tg.pockets[0], 0.6, 0.3);
      SFX.hop();
    } else if (id === 'remote') {
      const m = tg.meshes[0];
      const to = clampIn(m.position.clone().addScaledVector(flat, 0.3), tg.bounds);
      const y0 = m.rotation.y;
      hop(m, m.position.clone(), to, 0.5, 0.12);
      st.spin = { m, y0, y1: y0 + Math.PI, t: 0, dur: 0.5 };
      st.reversed = true;
      st.restPos = to.clone();
      st.restYaw = y0 + Math.PI;
    } else if (id === 'cushion') {
      const slot = tg.order.indexOf(D.mi);
      let other = slot + (Math.abs(dx) < 4 ? 1 : Math.sign(dx));
      if (other < 0 || other > 2) other = slot - (Math.abs(dx) < 4 ? 1 : Math.sign(dx));
      if (other < 0 || other > 2) other = 1;
      const ci = tg.order[slot],
        cj = tg.order[other];
      tg.order[slot] = cj;
      tg.order[other] = ci;
      hop(tg.meshes[ci], tg.meshes[ci].position.clone(), tg.slots[other], 0.55, 0.35);
      hop(tg.meshes[cj], tg.meshes[cj].position.clone(), tg.slots[slot], 0.55, 0.2);
      st.swap = [slot, other];
      SFX.hop();
    }
    // accumulation ①: the shifted object keeps a twinkle, and its tray tile gets a star
    st.spark = MARKS.sparkle(scene, 0xfff07a, 1.1);
    st.sparkOf = tg.meshes[D.mi];
    fillTile(id, 'star');
    G.queue.push({ kind: 'ARE', id, victim: R.TARGETS[id].victim, step: 'WAIT', t: 0 });
  }

  // ---------------------------------------------------------------- too far (BARE)
  function bare(id, D, delta, dx) {
    const tg = house.targets[id],
      st = G.tg[id];
    st.state = 'BARE';
    st.outcome = 'BARE';
    SFX.bare();
    const m = D.mesh;
    let to = clampIn(D.base.clone().add(delta), tg.bounds);
    if (tg.plane.y !== undefined) to.y = D.base.y;
    const minFar = id === 'remote' ? 0.75 : 1.0;
    if (to.distanceTo(D.base) < minFar) {
      to.x = D.base.x + (dx >= 0 ? 1 : -1) * (minFar + 0.4);
      to = clampIn(to, tg.bounds);
      if (to.distanceTo(D.base) < minFar) {
        to.x = D.base.x - (dx >= 0 ? 1 : -1) * (minFar + 0.4);
        to = clampIn(to, tg.bounds);
      }
    }
    if (id === 'key') {
      // pulled out of the coat: it drops to the genkan floor
      const from = m.position.clone();
      to = new T.Vector3(clamp(to.x, tg.bounds.x0, tg.bounds.x1), 0.03, from.z + 0.45);
      hop(m, from, to, 0.55, 0.05, () => {
        m.rotation.set(-Math.PI / 2, 0, 0.6);
        SFX.thud();
      });
    } else if (id === 'cushion') {
      const fb = tg.bounds;
      const from = m.position.clone();
      to = new T.Vector3(clamp(m.position.x + delta.x, fb.x0, fb.x1), 0.16, clamp(Math.max(from.z + 1.2, m.position.z + delta.z), fb.z0, fb.z1));
      const slot = tg.order.indexOf(D.mi);
      if (slot >= 0) tg.order[slot] = -1;
      hop(m, from, to, 0.55, 0.3, () => {
        m.rotation.set(-1.35, 0.3, 0);
        SFX.thud();
      });
    } else if (id === 'remote') {
      const tb = tg.bounds;
      const raw = D.base.clone().add(delta);
      if (raw.x < tb.x0 - 0.1 || raw.x > tb.x1 + 0.1 || raw.z < tb.z0 - 0.1 || raw.z > tb.z1 + 0.1) {
        const f = tg.floor;
        to = new T.Vector3(clamp(raw.x, f.x0, f.x1), 0.03, clamp(raw.z, f.z0, f.z1));
        hop(m, m.position.clone(), to, 0.5, 0.25, () => SFX.thud());
      } else {
        hop(m, m.position.clone(), to, 0.25, 0.02);
      }
    } else {
      hop(m, m.position.clone(), to, 0.25, 0.03);
    }
    st.restPos = to.clone();
    // accumulation: a red ! stays above the object; tray tile gets !
    st.ex = MARKS.exGlyph(scene, 0xff4a3a, 1.0);
    st.exOf = m;
    fillTile(id, 'ex');
    G.exposed++;
    G.queue.push({ kind: 'BARE', id, victim: R.TARGETS[id].victim, step: 'NOTICE', t: 0, at: to.clone() });
  }

  // ---------------------------------------------------------------- HUD tray
  function tileOf(id) {
    const t = R.TARGETS[id];
    return hud.tiles[t.stage * 2 + R.STAGES[t.stage].targets.indexOf(id)];
  }
  function fillTile(id, kind) {
    const tile = tileOf(id);
    tile.dot.visible = false;
    if (kind === 'star') {
      tile.fill = MARKS.hudify(MARKS.sparkle(tile.g, 0xffc928, 1.5));
      tile.fill.position.set(-0.13, 0.1, 0.08);
    } else if (kind === 'ex') {
      tile.fill = MARKS.hudify(MARKS.exGlyph(tile.g, 0xff4a3a, 1.45));
      tile.fill.position.set(0, 0, 0.08);
    } else if (kind === 'q') {
      tile.q = MARKS.hudify(MARKS.qGlyph(tile.g, COLOR[R.TARGETS[id].victim], 1.25));
      tile.q.position.set(0.08, -0.02, 0.1);
    }
    tile.pop = 0;
  }

  // ---------------------------------------------------------------- the chain: victim uses the object
  const USE_DUR = { salt: 2.5, mug: 1.4, shoes: 2.0, key: 1.4, remote: 2.0, cushion: 1.5 };
  function startJob(job) {
    G.active = job;
    const P = fam[job.victim];
    P.busy = true;
  }
  function endJob() {
    const job = G.active;
    for (const who of [job.victim, job.other]) {
      if (!who) continue;
      const P = fam[who];
      P.busy = false;
      relaxPose(P);
      FAMILY.setExpression(P, 'smile');
    }
    G.active = null;
  }
  function stepJob(dt) {
    if (!G.active && G.queue.length) startJob(G.queue.shift());
    const job = G.active;
    if (!job) return;
    job.t += dt;
    const P = fam[job.victim];
    const tg = house.targets[job.id];
    const st = G.tg[job.id];
    const p = P.pose;
    if (job.kind === 'BARE') {
      if (job.step === 'NOTICE') {
        P.yawTarget = angMix(yawTo(P, job.at), yawToCam(P), 0.25);
        FAMILY.setExpression(P, 'wide');
        p.armR.x = -1.5;
        p.armR.z = 0.2;
        p.brow = 1;
        if (!job.bub) {
          job.bub = MARKS.bubble(P.stack, 'x', 0xff4a3a);
          job.bub.position.y = (P.stack.children.length - 1) * 0.66;
          job.bub.userData.born = G.time;
        }
        if (job.t > 2.0) {
          P.stack.remove(job.bub);
          endJob();
        }
      }
      return;
    }
    // ARE job
    if (job.step === 'WAIT') {
      if (job.t > 0.7) {
        FAMILY.walkTo(P, [tg.useSpot]);
        job.step = 'WALK';
        job.t = 0;
      }
    } else if (job.step === 'WALK') {
      if (!FAMILY.walking(P)) {
        job.step = 'USE';
        job.t = 0;
        P.yawTarget = tg.useFace;
      }
    } else if (job.step === 'USE') {
      useAnim(job, P, tg, st);
      if (job.t >= USE_DUR[job.id]) {
        // condition: the object really is shifted → あれ？
        if (st.state === 'SHIFTED') {
          st.state = 'USED';
          const res = R.resolveAre(G.minds, job.id);
          job.res = res;
          job.other = res.other;
          G.bubbles++;
          const n = P.stack.children.length;
          const b = MARKS.bubble(P.stack, 'q', COLOR[job.victim]);
          b.position.set(n % 2 ? 0.24 : -0.24, n * 0.66, 0);
          b.userData.born = G.time;
          P.tiltBase = G.minds.members[job.victim].bubbles * R.TILT_PER_BUBBLE;
          fillTile(job.id, 'q');
          FAMILY.setExpression(P, 'o');
          relaxPose(P);
          p.brow = 1;
          p.tilt = 0.25;
          SFX.are();
          job.step = 'ARE';
        } else {
          job.step = 'RETURN';
        }
        job.t = 0;
      }
    } else if (job.step === 'ARE') {
      P.yawTarget = angMix(P.yawTarget, yawToCam(P), 0.05);
      if (job.t > 1.0) {
        job.step = 'LOOK';
        job.t = 0;
      }
    } else if (job.step === 'LOOK') {
      const O = fam[job.other];
      P.yawTarget = angMix(yawTo(P, O.root.position), yawToCam(P), 0.6);
      if (!O.busy) {
        O.busy = true;
        O.path = [];
      }
      O.yawTarget = angMix(yawTo(O, P.root.position), yawToCam(O), 0.6);
      p.armR.x = -0.9;
      p.armR.z = 0.3;
      if (job.t > 0.9) {
        job.step = job.res.kind; // MUTUAL or PUZZLED (decided by resolveAre from everyone's suspicion)
        job.t = 0;
        p.armR.x = 0;
        if (job.res.kind === 'PUZZLED') SFX.puzzled();
      }
    } else if (job.step === 'MUTUAL') {
      const O = fam[job.other];
      const op = O.pose;
      if (job.t < 1.0) {
        // both tilt their heads at each other
        p.tilt = 0.5;
        op.tilt = 0.5;
        FAMILY.setExpression(O, 'o');
        op.brow = 1;
      } else {
        if (!job.laughed) {
          job.laughed = true;
          G.laughs++;
          const slot = hud.laughs[Math.min(2, G.laughs - 1)];
          slot.face.visible = true;
          slot.pop = 0;
          SFX.laugh(6, job.victim === 'nee' || job.other === 'nee' ? 360 : 260);
          const mid = headWorld(P).add(headWorld(O)).multiplyScalar(0.5);
          for (let i = 0; i < 8; i++) {
            const s = MARKS.sparkle(scene, [0xfff07a, 0xff9db0, 0x9fd8ff][i % 3], 0.9);
            s.position.copy(mid);
            const v = new T.Vector3(Math.cos(i * 0.8) * 0.8, 1 + (i % 3) * 0.3, Math.sin(i * 0.8) * 0.5);
            addFx(s, 1.6, (o, t, dt) => {
              o.position.addScaledVector(v, dt);
              o.rotation.z += dt * 4;
              o.scale.setScalar(0.9 * (1 - t / 1.6) + 0.05);
            });
          }
        }
        for (const [Q, qp] of [
          [P, p],
          [O, op],
        ]) {
          FAMILY.setExpression(Q, 'laugh');
          qp.tilt = 0.1;
          qp.brow = 0;
          qp.bob = Math.abs(Math.sin(job.t * 11)) * 0.07;
          qp.armL.x = -0.6;
          qp.armR.x = -0.6;
          qp.armL.z = 0.35;
          qp.armR.z = 0.35;
          qp.lean = 0.12 * Math.sin(job.t * 6);
        }
      }
      if (job.t > 3.0) {
        job.step = 'RETURN';
        job.t = 0;
      }
    } else if (job.step === 'PUZZLED') {
      const O = fam[job.other];
      const op = O.pose;
      FAMILY.setExpression(O, 'puzzled');
      op.tilt = 0.35;
      op.brow = 0.8;
      op.armL.z = 0.6;
      op.armR.z = 0.6;
      if (job.t > 1.4) {
        job.step = 'RETURN';
        job.t = 0;
      }
    } else if (job.step === 'RETURN') {
      if (!job.walking) {
        job.walking = true;
        if (job.id === 'remote' && st.held) {
          // put the remote back where it was found — still reversed
          const rm = tg.meshes[0];
          house.rooms[2].attach(rm);
          rm.position.copy(st.restPos);
          rm.rotation.set(0, st.restYaw, 0);
          st.held = false;
        }
        if (job.other) {
          const O = fam[job.other];
          O.busy = false;
          relaxPose(O);
          FAMILY.setExpression(O, 'smile');
          O.yawTarget = IDLE[G.stage][job.other][2];
        }
        relaxPose(P);
        FAMILY.setExpression(P, 'smile');
        const s = IDLE[G.stage][job.victim];
        FAMILY.walkTo(P, [new T.Vector3(s[0], 0, s[1])]);
      }
      if (!FAMILY.walking(P)) {
        P.yawTarget = IDLE[G.stage][job.victim][2];
        job.other = null;
        endJob();
      }
    }
  }

  function useAnim(job, P, tg, st) {
    const t = job.t,
      p = P.pose;
    if (job.id === 'salt') {
      // reach the habitual salt spot (home[0]) — whatever jar stands there now gets shaken
      const habit = tg.home[0];
      const jarHere = tg.meshes.reduce((a, b) => (a.position.distanceTo(habit) < b.position.distanceTo(habit) ? a : b));
      p.armR.x = t < 1.6 ? -1.25 + (t > 0.5 ? Math.sin(t * 18) * 0.12 : 0) : t < 1.9 ? -0.2 : -2.5;
      p.armR.z = t > 1.9 ? -0.25 : 0.1;
      jarHere.rotation.z = t > 0.5 && t < 1.6 ? Math.sin(t * 18) * 0.25 : 0;
      if (t > 1.9) P.yawTarget = angMix(tg.useFace, yawToCam(P), 0.6);
      p.nod = t > 1.9 ? -0.1 : 0.2;
    } else if (job.id === 'mug') {
      // reach for the habitual mug spot without looking — the hand closes on air
      p.armL.x = t < 0.3 ? -0.4 : -1.05;
      p.armL.z = -0.1;
      p.nod = 0.15;
      P.hand[0].scale.setScalar(t > 0.8 ? 0.75 : 1);
      if (t >= 1.3) P.hand[0].scale.setScalar(1);
    } else if (job.id === 'shoes') {
      p.waddle = t > 0.3 ? 1 : 0;
      p.nod = 0.25;
      if (t > 0.3) P.yawTarget = Math.PI * 0.85 + Math.sin(t * 4) * 0.3;
      p.armL.z = 0.5;
      p.armR.z = 0.5;
    } else if (job.id === 'key') {
      p.armL.x = -0.55 + (t > 0.5 ? Math.sin(t * 16) * 0.12 : 0);
      p.armL.z = -0.15;
      p.nod = 0.25;
    } else if (job.id === 'remote') {
      const rm = tg.meshes[0];
      if (t < 0.5) {
        p.lean = 0.35;
        p.armR.x = -0.8;
      } else {
        if (!st.held) {
          st.held = true;
          P.hand[1].attach(rm);
          rm.position.set(0, -0.06, 0);
          // a reversed remote is held with its eye pointing back at her
          rm.rotation.set(st.reversed ? -Math.PI / 2 : Math.PI / 2, 0, 0);
        }
        p.lean = 0;
        P.yawTarget = angMix(yawTo(P, TV_POS), yawToCam(P), 0.2);
        p.armR.x = -1.45;
        if (t > 1.1 && !job.pressed) {
          job.pressed = true;
          SFX.puff();
          if (!st.reversed) house.decor.screen.material.emissive.setHex(0x6ab8ff);
          const puff = mesh(KIT.sphere(0.12, 12, 8), mat(0xffffff, { opacity: 0.7, rough: 1 }), scene, 0, 0, 0, { cast: false });
          headWorld(P, puff.position);
          puff.position.y -= 0.05;
          addFx(puff, 0.9, (o, tt) => o.scale.setScalar(1 + tt * 2.5));
        }
      }
    } else if (job.id === 'cushion') {
      p.squat = t > 0.2 ? 1 : 0;
      p.look = t > 0.7 ? 1.35 : 0;
      p.armL.z = 0.4;
    }
  }

  // ---------------------------------------------------------------- phases
  function stageDone() {
    return stageTargets(G.stage).every((id) => G.tg[id].state !== 'AVAILABLE' && G.tg[id].state !== 'SHIFTED') && !G.queue.length && !G.active && (!G.tg_anims || !G.tg_anims.length);
  }
  function startMove() {
    G.phase = 'MOVE';
    G.phaseT = 0;
    const next = G.stage + 1;
    const doorX = (CX[G.stage] + CX[next]) / 2;
    MEMBERS.forEach((who, i) => {
      const P = fam[who];
      P.busy = false;
      relaxPose(P);
      const s = IDLE[next][who];
      const lane = 1.0 + i * 0.5;
      FAMILY.walkTo(P, [new T.Vector3(doorX - 1.0, 0, lane), new T.Vector3(doorX + 1.0, 0, lane), new T.Vector3(s[0], 0, s[1])]);
      P.speed = 2.1 + i * 0.15;
    });
    SFX.fanfare();
  }
  function startFinale() {
    G.phase = 'GATHER';
    G.phaseT = 0;
    for (const who of MEMBERS) {
      const P = fam[who];
      relaxPose(P);
      const f = FINALE[who];
      FAMILY.walkTo(P, [new T.Vector3(f[0], 0, f[1])]);
    }
    cam.goal.set(CX[2] - 0.3, 1.2, 0.6);
    cam.goalDist = roomDist() * 0.82;
    cam.yawOff = 0;
  }

  function stepPhase(dt) {
    G.phaseT += dt;
    if (G.phase === 'PLAY') {
      if (stageDone()) {
        if (!G.doneT) G.doneT = G.time;
        if (G.time - G.doneT > 1.0) {
          G.doneT = 0;
          if (G.stage < 2) startMove();
          else startFinale();
        }
      }
    } else if (G.phase === 'MOVE') {
      const avg = MEMBERS.reduce((a, w) => a + fam[w].root.position.x, 0) / 3;
      cam.goal.x = clamp(avg, CX[G.stage], CX[G.stage + 1]);
      cam.yawOff = damp(cam.yawOff, 0, 2, dt);
      cam.goalPitch = damp(cam.goalPitch, 0.42, 2, dt);
      if (MEMBERS.every((w) => !FAMILY.walking(fam[w]))) {
        G.stage++;
        G.phase = 'PLAY';
        G.idleT = 0;
        cam.goal.x = CX[G.stage];
        for (const w of MEMBERS) {
          fam[w].yawTarget = IDLE[G.stage][w][2];
          fam[w].speed = 1.7;
        }
        paper.visible = false;
      }
    } else if (G.phase === 'GATHER') {
      if (MEMBERS.every((w) => !FAMILY.walking(fam[w]))) {
        G.phase = 'SHOW';
        G.phaseT = 0;
        G.finale = R.finaleOf(G.bubbles);
      }
    } else if (G.phase === 'SHOW' || G.phase === 'OVERVIEW') {
      finaleAnim(dt);
      if (G.phase === 'SHOW' && G.phaseT > 6.0) {
        G.phase = 'OVERVIEW';
        G.phaseT = 0;
        cam.goal.set(0, 1.2, -0.3);
        cam.goalDist = Math.max(31, 44 / camera.aspect);
        cam.goalPitch = 0.5;
        cam.yawOff = 0;
      }
      if (G.phase === 'OVERVIEW' && G.phaseT > 1.6) hud.replay.visible = true;
    }
  }

  function finaleAnim() {
    const t = G.phase === 'SHOW' ? G.phaseT : 6 + G.phaseT;
    const centre = new T.Vector3(CX[2] - 0.3, 0, 3.4);
    MEMBERS.forEach((who, i) => {
      const P = fam[who],
        p = P.pose;
      P.busy = true;
      if (t < 1.4) {
        P.yawTarget = angMix(yawTo(P, centre), yawToCam(P), 0.55);
        p.look = 0;
      } else if (t < 2.6) {
        // everyone looks around at the others' bubbles
        P.yawTarget = angMix(yawTo(P, centre), yawToCam(P), 0.4);
        p.look = Math.sin((t - 1.4) * 4 + i) * 0.6;
        FAMILY.setExpression(P, 'o');
      } else {
        p.look = 0;
        if (G.finale === 'FIN_OOWARAI') {
          FAMILY.setExpression(P, 'laugh');
          p.roll = Math.sin(t * 5 + i) * 0.45;
          p.bob = Math.abs(Math.sin(t * 10 + i)) * 0.12;
          p.armL.x = -0.4;
          p.armR.x = -0.4;
          p.armL.z = 0.9;
          p.armR.z = 0.9;
          p.tilt = 0.2;
        } else if (G.finale === 'FIN_KUSUKUSU') {
          FAMILY.setExpression(P, 'laugh');
          p.tilt = 0.35;
          p.bob = Math.abs(Math.sin(t * 7 + i)) * 0.04;
          p.armR.x = -2.4;
          p.armR.z = -0.25;
          p.roll = 0;
        } else {
          FAMILY.setExpression(P, 'o');
          p.armL.z = 1.1;
          p.armR.z = 1.1;
          p.armL.x = -0.4;
          p.armR.x = -0.4;
          p.tilt = 0.3;
          p.bob = Math.max(0, Math.sin(t * 2)) * 0.05;
        }
      }
    });
    if (t > 2.6 && !G.finaleFired) {
      G.finaleFired = true;
      if (G.finale === 'FIN_OOWARAI') {
        confetti.burst(new T.Vector3(CX[2] - 0.3, 1.0, 1.8), 5);
        SFX.fanfare();
        SFX.laugh(10, 300);
      } else if (G.finale === 'FIN_KUSUKUSU') SFX.laugh(4, 380);
      else SFX.shrug();
    }
  }

  // ---------------------------------------------------------------- hint hand
  function stepHint(dt) {
    G.idleT += dt;
    const show = G.phase === 'PLAY' && !drag && !G.active && !G.queue.length && G.idleT > 3.5;
    const avail = show && stageTargets(G.stage).find((id) => G.tg[id].state === 'AVAILABLE');
    if (!avail) {
      hint.visible = false;
      G.hintT = 0;
      return;
    }
    G.hintT += dt;
    const a = house.targets[avail].anchors()[0];
    const right = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const c = (G.hintT % 2.6) / 2.6;
    const down = c < 0.2 ? 1 - c / 0.2 : c < 0.75 ? 0 : (c - 0.75) / 0.25;
    const slide = c < 0.2 ? 0 : c < 0.6 ? (c - 0.2) / 0.4 : 1;
    hint.visible = true;
    hint.position.copy(a).addScaledVector(right, slide * 0.35).add(new T.Vector3(0, 0.12 + down * 0.6, 0.05));
    hint.quaternion.copy(camera.quaternion);
  }

  // ---------------------------------------------------------------- per-frame update
  function update(dt) {
    G.time += dt;
    // object hop animations
    if (G.tg_anims) {
      G.tg_anims = G.tg_anims.filter((a) => {
        a.t += dt;
        const k = ease(Math.min(1, a.t / a.dur));
        a.m.position.lerpVectors(a.a, a.b, k);
        a.m.position.y += Math.sin(Math.PI * k) * a.h;
        if (a.t >= a.dur) {
          a.m.position.copy(a.b);
          a.after && a.after();
          return false;
        }
        return true;
      });
    }
    for (const id in G.tg) {
      const s = G.tg[id];
      if (s.spin) {
        s.spin.t += dt;
        s.spin.m.rotation.y = lerp(s.spin.y0, s.spin.y1, ease(s.spin.t / s.spin.dur));
        if (s.spin.t >= s.spin.dur) s.spin = null;
      }
      if (s.spark) {
        s.sparkOf.getWorldPosition(s.spark.position);
        s.spark.position.y += 0.62 + Math.sin(G.time * 3 + id.length) * 0.05;
        s.spark.rotation.z = G.time * 1.5;
        s.spark.quaternion.copy(camera.quaternion);
        s.spark.rotateZ(G.time * 1.5);
        const k = (0.85 + Math.sin(G.time * 5 + id.length) * 0.2) * Math.max(1, cam.dist / 13);
        s.spark.scale.setScalar(k);
      }
      if (s.ex) {
        s.exOf.getWorldPosition(s.ex.position);
        s.ex.position.y += 0.55 + Math.sin(G.time * 4) * 0.04;
        s.ex.quaternion.copy(camera.quaternion);
        s.ex.scale.setScalar(Math.max(1, cam.dist / 13));
      }
    }
    stepJob(dt);
    stepPhase(dt);
    stepHint(dt);
    // idle life for family members who are free
    for (const who of MEMBERS) {
      const P = fam[who];
      if (!P.busy && !FAMILY.walking(P) && G.phase === 'PLAY') {
        P.pose.look = Math.sin(G.time * 0.6 + who.length) * 0.35;
        if (who === 'papa' && G.stage === 0) {
          P.pose.armL.x = -0.75;
          P.pose.armR.x = -0.75;
          P.pose.armL.z = -0.15;
          P.pose.armR.z = -0.15;
          P.pose.nod = 0.2;
        } else {
          P.pose.armL.x = Math.sin(G.time * 1.3 + who.length) * 0.08;
          P.pose.armR.x = -Math.sin(G.time * 1.3 + who.length) * 0.08;
        }
      }
      const yawCam = Math.atan2(camera.position.x - P.root.position.x, camera.position.z - P.root.position.z);
      FAMILY.update(P, dt, yawCam);
      // bubble pop-in
      for (const b of P.stack.children) {
        const age = G.time - (b.userData.born || 0);
        const s = age < 0.35 ? ease(age / 0.35) * 1.15 : 1 + Math.sin(G.time * 3 + b.position.y * 3) * 0.04;
        b.scale.setScalar(Math.max(0.01, s * 1.35));
      }
    }
    // suspicion markers: a small "?" in the holder's colour circles the person they suspect
    for (const who of MEMBERS) {
      const sus = G.minds.members[who].suspect;
      let mk = G.suspectMarks[who];
      if (sus && !mk) {
        mk = G.suspectMarks[who] = MARKS.qGlyph(scene, COLOR[who], 0.55);
      }
      if (!sus && mk) {
        scene.remove(mk);
        delete G.suspectMarks[who];
        continue;
      }
      if (mk) {
        const S = fam[sus];
        const a = G.time * 2 + who.length;
        headWorld(S, mk.position);
        mk.position.x += Math.cos(a) * 0.45;
        mk.position.z += Math.sin(a) * 0.45;
        mk.position.y += 0.15;
        mk.quaternion.copy(camera.quaternion);
      }
    }
    // fx
    G.fx = G.fx.filter((f) => {
      f.t += dt;
      f.update && f.update(f.obj, f.t, dt);
      if (f.t >= f.life) {
        f.obj.parent && f.obj.parent.remove(f.obj);
        return false;
      }
      return true;
    });
    confetti.update(dt);
    // HUD
    hud.plates.forEach((pg, i) => {
      const on = G.phase === 'PLAY' || G.phase === 'MOVE' ? i === G.stage : true;
      const sc = on ? 1.08 : 0.92;
      pg.scale.setScalar(damp(pg.scale.x, sc, 8, dt));
    });
    for (const tile of hud.tiles) {
      if (tile.pop !== undefined) {
        tile.pop += dt;
        const k = tile.pop < 0.3 ? 1 + Math.sin((tile.pop / 0.3) * Math.PI) * 0.35 : 1;
        tile.g.scale.setScalar(k);
      }
    }
    for (const l of hud.laughs) {
      if (l.pop !== undefined && l.face.visible) {
        l.pop += dt;
        l.face.scale.setScalar(1.45 * (l.pop < 0.35 ? ease(l.pop / 0.35) * 1.2 : 1));
        l.face.rotation.z = Math.sin(G.time * 6) * 0.15;
      }
    }
    if (hud.replay.visible) hud.replay.rotation.z = Math.sin(G.time * 2) * 0.08;
    // camera
    cam.t.lerp(cam.goal, 1 - Math.exp(-2.2 * dt));
    cam.dist = damp(cam.dist, cam.goalDist, 2.2, dt);
    cam.pitch = damp(cam.pitch, cam.goalPitch, 4, dt);
    const yaw = cam.yawOff;
    camera.position.set(cam.t.x + Math.sin(yaw) * Math.cos(cam.pitch) * cam.dist, cam.t.y + Math.sin(cam.pitch) * cam.dist, cam.t.z + Math.cos(yaw) * Math.cos(cam.pitch) * cam.dist);
    camera.lookAt(cam.t);
    camera.updateMatrixWorld();
    // the sun follows what the camera looks at
    const wide = G.phase === 'OVERVIEW';
    sun.target.position.copy(cam.t);
    sun.position.copy(cam.t).add(new T.Vector3(5, 13, 8));
    const ext = wide ? 21 : 10;
    if (sun.shadow.camera.right !== ext) {
      Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 40 });
      sun.shadow.camera.updateProjectionMatrix();
    }
  }

  function render() {
    renderer.render(scene, camera);
  }

  // ---------------------------------------------------------------- loop & test hooks
  resize();
  reset();
  addEventListener('resize', resize);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!MANUAL) {
      update(dt);
      render();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.__c229 = {
    get G() {
      return G;
    },
    advance(sec, step = 1 / 60) {
      const n = Math.round(sec / step);
      for (let i = 0; i < n; i++) update(step);
      render();
      return G.time;
    },
    render,
    reset,
    anchors() {
      const out = {};
      for (const id in house.targets) out[id] = house.targets[id].anchors().map((a) => toScreen(a));
      return out;
    },
    replayScreen() {
      return toScreen(hud.replay.getWorldPosition(new T.Vector3()));
    },
    camera,
    cam,
    fam,
    house,
    hud,
    snapshot() {
      return {
        phase: G.phase,
        stage: G.stage,
        bubbles: G.bubbles,
        exposed: G.exposed,
        laughs: G.laughs,
        finale: G.finale,
        targets: Object.fromEntries(Object.entries(G.tg).map(([k, v]) => [k, v.state])),
        suspects: Object.fromEntries(MEMBERS.map((m) => [m, G.minds.members[m].suspect])),
        perMember: Object.fromEntries(MEMBERS.map((m) => [m, G.minds.members[m].bubbles])),
        log: G.minds.log.slice(),
        laughPairs: G.minds.laughs.map((p) => p.join('+')),
        last: G.last,
        camYaw: +cam.yawOff.toFixed(3),
        camPos: camera.position.toArray().map((v) => +v.toFixed(3)),
        pickable: G.phase === 'PLAY' ? stageTargets(G.stage).filter((id) => G.tg[id].state === 'AVAILABLE') : [],
        meshes: Object.fromEntries(
          Object.entries(house.targets).map(([k, tg]) => [k, tg.meshes.map((m) => m.getWorldPosition(new T.Vector3()).toArray().map((v) => +v.toFixed(3)))])
        ),
        stacks: Object.fromEntries(MEMBERS.map((m) => [m, fam[m].stack.children.map((b) => b.userData.kind)])),
        tilt: Object.fromEntries(MEMBERS.map((m) => [m, +((fam[m].tiltBase * 180) / Math.PI).toFixed(1)])),
        cushionOrder: house.targets.cushion.order.slice(),
        tvOn: house.decor.screen.material.emissive.getHex() !== 0,
        job: G.active ? G.active.kind + ':' + G.active.id + ':' + G.active.step : null,
      };
    },
  };
})();
