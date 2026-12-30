// じぶんで かいた かたちの チョコを わる — phases, input, camera and the record of everything made and broken.
(function () {
  'use strict';
  const T3 = THREE;
  const V3 = T3.Vector3;
  const MAIN = 6;
  // stage of each chocolate: 1 small circle, 2 star / bear, 3 big free drawing
  const PLAN = [
    { stage: 1, guide: 'circleS' }, { stage: 1, guide: 'circleM' },
    { stage: 2, guide: 'star' }, { stage: 2, guide: 'bear' },
    { stage: 3, guide: 'free' }, { stage: 3, guide: 'free' }
  ];
  const SIZE = { 1: [5, 10], 2: [10, 18], 3: [22, 38] };
  const CHILL = { T0: 42, Tf: -8, soft: 22, frozen: 6 };
  const planOf = i => PLAN[Math.min(i, PLAN.length - 1)];

  const canvas = document.getElementById('play');
  const world = W.build(canvas);
  const { scene, camera, renderer } = world;
  const $ = id => document.getElementById(id);

  const game = {
    idx: 0, phase: 'DRAW', choco: null, prev: null, color: 1, tool: 'spr',
    jarCount: 0, jarPieces: 0, history: [], log: [], chill: null, idle: 0, time: 0,
    stroke: null, spills: [], pour: null, deco: null, press: null, flights: [], recordMeshes: [],
    dishLeft: [], crumbsLeft: 0, finaleShown: false
  };
  const logEvent = (type, data) => { game.log.push(Object.assign({ type, t: +game.time.toFixed(3), idx: game.idx, phase: game.phase }, data || {})); if (game.log.length > 400) game.log.shift(); };

  // ---------------- icons ----------------
  const ICON = {
    pot: '<svg viewBox="0 0 64 64"><path d="M7 24 h50 c0 16 -11 26 -25 26 s-25 -10 -25 -26z" fill="#f5efe6" stroke="#7a3f22" stroke-width="3.5"/><path d="M11 26 h42 c-1 6 -4 9 -8 10 c-9 2 -18 2 -26 0 c-4 -1 -7 -4 -8 -10z" fill="#7b4a2c"/><path d="M47 34 c3 6 3 12 0 16 c-3 -4 -3 -10 0 -16z" fill="#5a3320"/></svg>',
    sprinkle: '<svg viewBox="0 0 64 64"><rect x="20" y="16" width="24" height="34" rx="6" fill="#fff" stroke="#7a3f22" stroke-width="3.5"/><rect x="18" y="8" width="28" height="10" rx="4" fill="#f2b8c6" stroke="#7a3f22" stroke-width="3.5"/><rect x="26" y="26" width="10" height="3" rx="1.5" fill="#ff7fa8" transform="rotate(30 31 27)"/><rect x="25" y="36" width="10" height="3" rx="1.5" fill="#7fd6b9" transform="rotate(-25 30 37)"/><rect x="30" y="42" width="10" height="3" rx="1.5" fill="#ffd34d" transform="rotate(60 35 43)"/></svg>',
    snow: '<svg viewBox="0 0 64 64"><g stroke="#3a8fd8" stroke-width="5" stroke-linecap="round" fill="none"><path d="M32 8 V56 M11 20 L53 44 M11 44 L53 20"/><path d="M26 12 L32 18 L38 12 M26 52 L32 46 L38 52 M12 28 L20 26 L17 18 M52 36 L44 38 L47 46 M12 36 L20 38 L17 46 M52 28 L44 26 L47 18"/></g></svg>',
    spr: '<svg viewBox="0 0 64 64"><g stroke-linecap="round" stroke-width="7"><path d="M14 20 L24 14" stroke="#ff7fa8"/><path d="M36 14 L48 20" stroke="#7fd6b9"/><path d="M20 34 L30 42" stroke="#ffd34d"/><path d="M38 34 L50 30" stroke="#7fb4ff"/><path d="M26 52 L38 50" stroke="#ff7fa8"/><path d="M44 46 L50 54" stroke="#fff4e0"/></g></svg>',
    shard: '<svg viewBox="0 0 64 64"><path d="M10 40 L26 14 L34 34 Z" fill="#7b4a2c" stroke="#3a1f14" stroke-width="2.5" stroke-linejoin="round"/><path d="M36 36 L54 22 L50 50 Z" fill="#7b4a2c" stroke="#3a1f14" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 50 L32 42 L34 56 Z" fill="#7b4a2c" stroke="#3a1f14" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    crumb: '<svg viewBox="0 0 64 64"><g fill="#6b3a22"><circle cx="18" cy="22" r="5"/><circle cx="34" cy="16" r="4"/><circle cx="46" cy="26" r="6"/><circle cx="24" cy="38" r="4"/><circle cx="40" cy="42" r="5"/><circle cx="16" cy="50" r="3.5"/><circle cx="50" cy="50" r="3"/><circle cx="31" cy="52" r="3"/></g></svg>',
    pen: '<svg viewBox="0 0 64 64"><path d="M14 10 L44 40 L36 48 L6 18 Z" fill="#faf3ea" stroke="#7a3f22" stroke-width="3.5" stroke-linejoin="round"/><path d="M44 40 L52 52 L40 48 Z" fill="#c9c9c9" stroke="#7a3f22" stroke-width="3" stroke-linejoin="round"/><path d="M46 56 q6 -2 12 2" stroke="#f7ead6" stroke-width="5" fill="none" stroke-linecap="round"/></svg>'
  };
  const SLOT_ICON = {
    circleS: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="12" fill="none" stroke="#b08a6a" stroke-width="5" stroke-dasharray="6 5"/></svg>',
    circleM: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="18" fill="none" stroke="#b08a6a" stroke-width="5" stroke-dasharray="6 5"/></svg>',
    star: '<svg viewBox="0 0 64 64"><path d="M32 6 L39 24 L58 24 L43 36 L49 56 L32 44 L15 56 L21 36 L6 24 L25 24 Z" fill="none" stroke="#b08a6a" stroke-width="4.5" stroke-dasharray="6 4" stroke-linejoin="round"/></svg>',
    bear: '<svg viewBox="0 0 64 64"><g fill="none" stroke="#b08a6a" stroke-width="4.5" stroke-dasharray="6 4"><circle cx="32" cy="36" r="18"/><circle cx="16" cy="16" r="8"/><circle cx="48" cy="16" r="8"/></g></svg>',
    free: '<svg viewBox="0 0 64 64"><path d="M10 40 C6 20 24 8 34 18 C42 6 60 16 52 30 C62 42 46 58 32 50 C22 60 12 52 10 40 Z" fill="none" stroke="#b08a6a" stroke-width="4.5" stroke-dasharray="6 4"/></svg>'
  };
  const RES_COLOR = { PAKI: '#ffd36b', KONAGONA: '#ff7b6b', GUNYARI: '#67b7ff' };

  // ---------------- UI ----------------
  const ui = { next: $('next'), redo: $('redo'), tools: $('tools'), progress: $('progress'), hand: $('hand'), gauge: $('gauge'), flash: $('flash') };
  function press(el, fn) {
    el.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); SND.init(); game.idle = 0; fn(e); });
  }
  function buildProgress() {
    let h = '';
    for (let i = 0; i < MAIN; i++) {
      if (i === 2 || i === 4) h += '<div class="gap"></div>';
      const done = game.history[i];
      const icon = done ? shapeIcon(done.shape, done.colorHex) : SLOT_ICON[PLAN[i].guide];
      h += `<div class="slot${i === game.idx ? ' now' : ''}" data-i="${i}">${icon}${done ? `<div class="res" style="background:${RES_COLOR[done.state]}"></div>` : ''}</div>`;
    }
    if (game.idx >= MAIN) {
      const extra = game.history.length - MAIN;
      h += '<div class="gap"></div>';
      const last = game.history[game.history.length - 1];
      h += `<div class="slot now">${extra > 0 && last ? shapeIcon(last.shape, last.colorHex) : SLOT_ICON.free}${extra > 0 && last ? `<div class="res" style="background:${RES_COLOR[last.state]}"></div>` : ''}</div>`;
    }
    ui.progress.innerHTML = h;
  }
  function shapeIcon(shape, hex) {
    const b = G.bounds(shape), s = 52 / Math.max(b.w, b.h);
    const d = shape.map((p, i) => `${i ? 'L' : 'M'}${(32 + (p.x - b.cx) * s).toFixed(1)} ${(32 - (p.y - b.cy) * s).toFixed(1)}`).join(' ') + 'Z';
    return `<svg viewBox="0 0 64 64"><path d="${d}" fill="#${hex.toString(16).padStart(6, '0')}" stroke="#2a140a" stroke-width="2"/></svg>`;
  }
  function setNext(icon, enabled) {
    if (!icon) { ui.next.className = 'btn hide'; return; }
    if (ui.next.dataset.icon !== icon) { ui.next.innerHTML = ICON[icon]; ui.next.dataset.icon = icon; }
    ui.next.className = 'btn' + (enabled ? ' go' : ' off');
  }
  function setTools(list) {
    ui.tools.innerHTML = '';
    for (const t of list) {
      const b = document.createElement('div');
      b.className = 'btn' + (t.sel ? ' sel' : '') + (t.off ? ' off' : '');
      b.innerHTML = t.html + (t.dots ? `<div class="badge">${'<i></i>'.repeat(Math.min(10, t.dots))}</div>` : '');
      b.dataset.id = t.id;
      press(b, () => t.fn());
      ui.tools.appendChild(b);
    }
  }
  function refreshTools() {
    if (game.phase === 'POUR') {
      setTools(W.CHOCO_COLORS.map((c, i) => ({
        id: 'c' + i, sel: game.color === i,
        html: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="${c.top}" stroke="#fff" stroke-width="4"/><ellipse cx="24" cy="24" rx="8" ry="5" fill="rgba(255,255,255,.35)"/></svg>`,
        fn: () => { game.color = i; SND.tick(i * 0.3); refreshTools(); }
      })));
    } else if (game.phase === 'DECO') {
      const prev = game.prev;
      const list = [{ id: 'spr', html: ICON.spr, fn: () => pickTool('spr') }];
      if (prev && prev.kind === 'PAKI') list.push({ id: 'shard', html: ICON.shard, off: !game.dishLeft.length, dots: game.dishLeft.length, fn: () => pickTool('shard') });
      if (prev && prev.kind === 'KONAGONA') list.push({ id: 'crumb', html: ICON.crumb, off: game.crumbsLeft <= 0, dots: Math.ceil(game.crumbsLeft / 4), fn: () => pickTool('crumb') });
      list.push({ id: 'pen', html: ICON.pen, fn: () => pickTool('pen') });
      list.forEach(t => { t.sel = game.tool === t.id; });
      setTools(list);
    } else setTools([]);
  }
  function pickTool(t) { game.tool = t; SND.tick(0.5); refreshTools(); }

  // ---------------- camera rig ----------------
  const rig = { target: new V3(0, 0, 2), dist: 64, yaw: 0, pitch: 1.1, want: null, uYaw: 0, uPitch: 0 };
  function chocoFrame() {
    const c = game.choco;
    if (!c) return { x: 0, z: 0, size: 10 };
    return { x: c.b.cx, z: -c.b.cy, size: Math.max(c.b.w, c.b.h) };
  }
  const VIEWS = {
    DRAW: () => ({ target: new V3(0, 0, 2.5), dist: 66, yaw: 0, pitch: 1.0 }),
    POUR: () => ({ target: new V3(-6, 0, 2), dist: 70, yaw: 0.1, pitch: 0.92 }),
    DECO: () => ({ target: new V3(4, 0, 2.5), dist: 67, yaw: -0.1, pitch: 0.96 }),
    CHILL: () => { const f = chocoFrame(); return { target: new V3(f.x + 7, 6 + f.size * 0.1, f.z - 4), dist: 46 + f.size * 1.2, yaw: 0.5, pitch: 0.46 }; },
    BREAK: () => { const f = chocoFrame(); return { target: new V3(f.x, 0.5, f.z + 0.5), dist: Math.max(34, Math.min(70, f.size * 1.6 + 20)), yaw: -0.22, pitch: 0.8 }; },
    COLLECT: () => ({ target: new V3(-14, 22, -30), dist: 82, yaw: 0.16, pitch: 0.3 }),
    FINALE: () => ({ target: new V3(-8, 26, -32), dist: 96, yaw: 0.1, pitch: 0.26 })
  };
  function setView(name) { rig.want = VIEWS[name](); rig.uYaw = 0; rig.uPitch = 0; rig.view = name; }
  function updateCamera(dt) {
    const w = rig.want; if (!w) return;
    const k = 1 - Math.exp(-dt * 3.2);
    rig.target.lerp(w.target, k);
    rig.dist += (w.dist - rig.dist) * k;
    rig.yaw += (w.yaw - rig.yaw) * k;
    rig.pitch += (w.pitch - rig.pitch) * k;
    const aspect = innerWidth / innerHeight;
    const dist = rig.dist * Math.max(1, 1.42 / aspect);
    const yaw = rig.yaw + rig.uYaw + Math.sin(game.time * 0.25) * 0.012;
    const pitch = Math.max(0.12, Math.min(1.42, rig.pitch + rig.uPitch));
    camera.position.set(
      rig.target.x + dist * Math.cos(pitch) * Math.sin(yaw),
      rig.target.y + dist * Math.sin(pitch),
      rig.target.z + dist * Math.cos(pitch) * Math.cos(yaw));
    camera.lookAt(rig.target);
  }

  // ---------------- picking ----------------
  const raycaster = new T3.Raycaster(), ndc = new T3.Vector2();
  function rayPlane(x, y, planeY) {
    ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const o = raycaster.ray.origin, d = raycaster.ray.direction;
    if (Math.abs(d.y) < 1e-6) return null;
    const t = (planeY - o.y) / d.y;
    if (t < 0) return null;
    return new V3(o.x + d.x * t, planeY, o.z + d.z * t);
  }
  function toScreen(v) {
    const p = v.clone().project(camera);
    return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
  }
  const onMat = p => p && Math.abs(p.x) < W.MAT_W / 2 - 0.6 && Math.abs(p.z) < W.MAT_D / 2 - 0.6;

  // ---------------- guide & stroke meshes ----------------
  let guideMesh = null;
  function guidePoly(kind) {
    switch (kind) {
      case 'circleS': return G.circlePoly(0, 0, 3.4, 48);
      case 'circleM': return G.circlePoly(0, 0, 4.4, 56);
      case 'star': return G.starPoly(0, 0, 7.6, 3.3, 5);
      case 'bear': return G.bearPoly(0, -0.4, 1.3);
      default: {
        const s = W.roundedRect(38, 26, 3).getPoints(6);
        return s.map(p => ({ x: p.x, y: p.y }));
      }
    }
  }
  function showGuide(kind) {
    if (guideMesh) { scene.remove(guideMesh); guideMesh.geometry.dispose(); guideMesh = null; }
    const pts = G.resample(guidePoly(kind), kind === 'free' ? 1.6 : 0.9, true);
    const geo = new T3.BoxGeometry(kind === 'free' ? 0.9 : 0.5, 0.05, 0.16);
    const m = new T3.InstancedMesh(geo, new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }), pts.length);
    const o = new T3.Object3D();
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      o.position.set(p.x, W.MAT_TOP + 0.03, -p.y);
      o.rotation.set(0, -Math.atan2(q.y - p.y, q.x - p.x), 0);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    m.material.color.set(kind === 'free' ? 0xd88aa0 : 0xc77d8f);
    guideMesh = m; scene.add(m);
  }
  const strokeMat = new T3.MeshStandardMaterial({ color: 0xa8dccb, roughness: 0.5 });
  const MAXP = 3000;
  const strokeGeo = new T3.BufferGeometry();
  strokeGeo.setAttribute('position', new T3.BufferAttribute(new Float32Array(MAXP * 2 * 3), 3));
  strokeGeo.setAttribute('normal', new T3.BufferAttribute(new Float32Array(MAXP * 2 * 3), 3));
  {
    const idx = [];
    for (let i = 0; i < MAXP - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    strokeGeo.setIndex(idx);
    const n = strokeGeo.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  }
  const strokeMesh = new T3.Mesh(strokeGeo, strokeMat);
  strokeMesh.frustumCulled = false; strokeMesh.visible = false; scene.add(strokeMesh);
  function updateStrokeMesh(pts) {
    const pos = strokeGeo.attributes.position;
    const n = Math.min(pts.length, MAXP);
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let dx = b.x - a.x, dy = b.y - a.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = 0.32;
      pos.setXYZ(i * 2, pts[i].x - dy * w, W.MAT_TOP + 0.12, -(pts[i].y + dx * w));
      pos.setXYZ(i * 2 + 1, pts[i].x + dy * w, W.MAT_TOP + 0.12, -(pts[i].y - dx * w));
    }
    pos.needsUpdate = true;
    strokeGeo.setDrawRange(0, Math.max(0, (n - 1) * 6));
    strokeMesh.visible = n > 1;
  }

  // ---------------- chocolate life cycle ----------------
  function clearSpills() { for (const s of game.spills) { scene.remove(s); } game.spills.length = 0; }
  function startChocolate() {
    if (game.choco) { game.choco.dispose(); game.choco = null; }
    clearSpills();
    game.phase = 'DRAW';
    game.stroke = null; updateStrokeMesh([]);
    const plan = planOf(game.idx);
    showGuide(plan.guide);
    world.dome.visible = false;
    world.setTemp(20);
    world.thermo.position.copy(world.thermoHome);
    setView('DRAW');
    world.chef.setMood('idle');
    fillDish();
    buildProgress(); refreshTools();
    setNext('pot', false); ui.redo.className = 'btn hide';
    logEvent('start', { stage: plan.stage, guide: plan.guide });
  }
  function fitStage(poly, stage) {
    const b = G.bounds(poly), md = Math.max(b.w, b.h);
    const [lo, hi] = SIZE[stage];
    let s = md < lo ? lo / md : md > hi ? hi / md : 1;
    s = Math.min(s, 40 / b.w, 28 / b.h);
    const c = G.centroid(poly);
    let pts = poly.map(p => ({ x: c.x + (p.x - c.x) * s, y: c.y + (p.y - c.y) * s }));
    const b2 = G.bounds(pts);
    let dx = 0, dy = 0;
    if (b2.minX < -20.5) dx = -20.5 - b2.minX; else if (b2.maxX > 20.5) dx = 20.5 - b2.maxX;
    if (b2.minY < -14.5) dy = -14.5 - b2.minY; else if (b2.maxY > 14.5) dy = 14.5 - b2.maxY;
    pts = pts.map(p => ({ x: p.x + dx, y: p.y + dy }));
    if (s > 1.3) pts = G.resample(pts, 0.4, true);
    return { pts, scale: s };
  }
  function finishStroke() {
    const raw = game.stroke;
    game.stroke = null;
    const plan = planOf(game.idx);
    const clean = raw && G.cleanLoop(raw, 4);
    if (!clean) { updateStrokeMesh([]); SND.reject(); logEvent('reject', { points: raw ? raw.length : 0 }); return; }
    const fit = fitStage(clean, plan.stage);
    updateStrokeMesh([]);
    game.choco = new Choco(world, fit.pts, { idx: game.idx, seed: 1000 + game.idx * 97 + game.history.length * 13 });
    game.choco.drawnScale = fit.scale;
    game.choco.buildMold(plan.stage);
    game.choco.buildLiquid();
    SND.pop();
    if (guideMesh) guideMesh.visible = false;
    setNext('pot', true);
    ui.redo.className = 'btn';
    logEvent('shape', { area: +game.choco.area.toFixed(2), scale: +fit.scale.toFixed(3), points: fit.pts.length });
  }
  function redoShape() {
    if (game.phase !== 'DRAW' || !game.choco) return;
    game.choco.dispose(); game.choco = null;
    if (guideMesh) guideMesh.visible = true;
    setNext('pot', false); ui.redo.className = 'btn hide';
    SND.tick(0);
  }
  function goPour() {
    game.phase = 'POUR'; setView('POUR');
    ui.redo.className = 'btn hide';
    refreshTools(); setNext('sprinkle', false);
    logEvent('phase');
  }
  function goDeco() {
    game.phase = 'DECO'; setView('DECO');
    game.tool = 'spr';
    if (game.prev && game.prev.kind === 'PAKI' && game.dishLeft.length) game.tool = 'shard';
    if (game.prev && game.prev.kind === 'KONAGONA' && game.crumbsLeft > 0) game.tool = 'crumb';
    refreshTools(); setNext('snow', true);
    logEvent('phase', { thickness: +game.choco.thickness.toFixed(3), coverage: +game.choco.coverage.toFixed(3) });
  }
  function goChill() {
    const c = game.choco;
    game.phase = 'CHILL'; setView('CHILL');
    refreshTools(); setNext(null);
    const diag = Math.hypot(c.b.w, c.b.h);
    const r = Math.max(8, diag * 0.55 + 2.5);
    world.dome.visible = true;
    world.dome.scale.set(r, r, r);
    world.dome.position.set(c.b.cx, 40, -c.b.cy);
    world.frostMat.opacity = 0;
    world.thermo.position.set(Math.min(30, c.b.cx + r + 4), 0, -c.b.cy - 2);
    game.chill = { t: 0, T: CHILL.T0, tau: 4 + 3 * c.thickness, r, landed: false, out: false };
    SND.hum(true);
    logEvent('phase', { tau: +game.chill.tau.toFixed(2) });
  }
  function tempAt(t, tau) { return CHILL.Tf + (CHILL.T0 - CHILL.Tf) * Math.exp(-t / tau); }
  function takeOut() {
    const ch = game.chill;
    if (!ch || !ch.landed || ch.out) return;
    ch.out = true;
    const c = game.choco;
    c.solidify(ch.T);
    SND.door(true); SND.hum(false);
    logEvent('takeout', { chillTime: +ch.t.toFixed(2), T: +ch.T.toFixed(2), temper: c.temper, thickness: +c.thickness.toFixed(3) });
    game.phase = 'UNMOLD';
  }
  function goBreak() {
    game.phase = 'BREAK'; setView('BREAK');
    world.chef.setMood('lean');
    refreshTools(); setNext(null);
  }
  function resultOf(state) {
    const c = game.choco;
    game.phase = 'RESULT';
    const chef = world.chef;
    if (state === 'PAKI') { chef.setMood('joy'); SND.snap(c.thickness, c.frags.length); setTimeout(() => SND.chime(true), 260); flash(0.55); }
    else if (state === 'KONAGONA') { chef.setMood('oops'); SND.crumble(c.thickness); setTimeout(() => SND.chime(false), 420); }
    else if (state === 'GUNYARI') { chef.setMood('sad'); SND.squish(); setTimeout(() => SND.chime(false), 380); }
    game.resultAt = game.time;
  }
  function flash(a) { ui.flash.style.transition = 'none'; ui.flash.style.opacity = a; requestAnimationFrame(() => { ui.flash.style.transition = 'opacity .5s'; ui.flash.style.opacity = 0; }); }

  // ---------------- records: jar and shelf ----------------
  const bakeMat = new T3.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0 });
  const white = new T3.Color(1, 1, 1);
  function bake(roots, frameInv, deform) {
    const items = [];
    let total = 0;
    for (const root of roots) {
      root.updateMatrixWorld(true);
      root.traverse(o => {
        if (!o.isMesh || !o.visible) return;
        let g = o.geometry; if (g.index) g = g.toNonIndexed();
        items.push({ o, g, m: new T3.Matrix4().multiplyMatrices(frameInv, o.matrixWorld) });
        total += g.attributes.position.count;
      });
    }
    const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3);
    const v = new V3(), n = new V3(), nm = new T3.Matrix3(), c = new T3.Color(), vc = new T3.Color();
    let off = 0;
    for (const { o, g, m } of items) {
      nm.getNormalMatrix(m);
      const P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const groups = g.groups.length ? g.groups : [{ start: 0, count: P.count, materialIndex: 0 }];
      for (const gr of groups) {
        const mt = mats[gr.materialIndex] || mats[0];
        const base = mt.userData.bake || mt.color || white;
        for (let i = gr.start; i < Math.min(P.count, gr.start + gr.count); i++) {
          v.fromBufferAttribute(P, i);
          if (deform && o.userData.deform) v.y += deform(v);
          v.applyMatrix4(m);
          n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
          c.copy(base);
          if (C && mt.vertexColors) { vc.fromBufferAttribute(C, i); c.multiply(vc); }
          pos[off * 3] = v.x; pos[off * 3 + 1] = v.y; pos[off * 3 + 2] = v.z;
          nor[off * 3] = n.x; nor[off * 3 + 1] = n.y; nor[off * 3 + 2] = n.z;
          col[off * 3] = c.r; col[off * 3 + 1] = c.g; col[off * 3 + 2] = c.b;
          off++;
        }
      }
      if (g !== o.geometry) g.dispose();
    }
    const out = new T3.BufferGeometry();
    out.setAttribute('position', new T3.BufferAttribute(pos.subarray(0, off * 3), 3));
    out.setAttribute('normal', new T3.BufferAttribute(nor.subarray(0, off * 3), 3));
    out.setAttribute('color', new T3.BufferAttribute(col.subarray(0, off * 3), 3));
    out.computeBoundingSphere();
    return out;
  }
  function makeRecord(c) {
    const bc = c.baseColor || W.CHOCO_COLORS[0];
    c.topMat.userData.bake = new T3.Color(bc.hex);
    const roots = c.frags ? c.frags.map(f => f.mesh) : [c.slab];
    if (c.slab) c.slab.userData.deform = true;
    const inv = new T3.Matrix4().copy(c.group.matrixWorld).invert();
    const geo = bake(roots.concat(c.frags ? [] : c.toppings.map(t => t.mesh)), inv, vv => Choco.pressOffset(c.U, vv.x, vv.z, vv.y));
    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
    const s = 8.4 / Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z, 1);
    geo.translate(-cx, 0, -cz); geo.scale(s, s, s);
    const mesh = new T3.Mesh(geo, bakeMat);
    mesh.castShadow = true;
    const slot = world.slots[(game.history.length) % world.slots.length];
    if (slot.record) { slot.anchor.remove(slot.record); slot.record.geometry.dispose(); }
    slot.record = mesh; slot.filled = true;
    mesh.scale.setScalar(0.001);
    slot.anchor.add(mesh);
    game.recordMeshes.push(mesh);
    return { mesh, slot };
  }
  function startCollect() {
    const c = game.choco;
    game.phase = 'COLLECT';
    setView('COLLECT');
    const rec = makeRecord(c);
    game.recordPop = { mesh: rec.mesh, t: -0.35 };
    const harvest = c.harvest();
    game.pendingHarvest = harvest;
    game.flights = [];
    if (c.frags) {
      const jarScale = Math.min(1, 9 / Math.max(c.b.w, c.b.h));
      const jp = world.jar.position;
      const rnd = G.rng(c.seed + 404);
      c.frags.forEach((f, i) => {
        const start = new V3(); f.mesh.getWorldPosition(start);
        const vol = f.area * c.thickness * Math.pow(jarScale, 3);
        const lift = Math.min(0.8, vol / (Math.PI * 36) * 2.4 + (c.state === 'KONAGONA' ? 0.02 : 0.12));
        world.jarTop = Math.min(21, world.jarTop + lift);
        const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 4.3;
        const end = new V3(jp.x + Math.cos(a) * r, world.jarTop - lift * 0.5, jp.z + Math.sin(a) * r);
        game.flights.push({
          mesh: f.mesh, start, end, apex: new V3(jp.x, 34 + rnd() * 4, jp.z),
          s0: 1, s1: jarScale, rot: new V3(rnd() * 3, rnd() * 6, rnd() * 3),
          t: -i * (c.state === 'KONAGONA' ? 0.025 : 0.09), dur: 0.8, done: false
        });
        f.flying = true;
      });
    }
    game.flightsDone = !game.flights.length;
    if (c.state === 'GUNYARI') { game.choco.group.visible = false; }
    logEvent('collect', { pieces: game.flights.length });
  }
  function updateFlights(dt) {
    if (game.phase !== 'COLLECT') return;
    let all = true;
    for (const f of game.flights) {
      if (f.done) continue;
      f.t += dt;
      if (f.t < 0) { all = false; continue; }
      const k = Math.min(1, f.t / f.dur);
      if (!f.started) { f.started = true; scene.attach(f.mesh); }
      const a = 1 - k;
      const p = new V3().copy(f.start).multiplyScalar(a * a).addScaledVector(f.apex, 2 * a * k).addScaledVector(f.end, k * k);
      f.mesh.position.copy(p);
      const s = f.s0 + (f.s1 - f.s0) * Math.min(1, k * 1.6);
      f.mesh.scale.setScalar(s);
      f.mesh.rotation.set(f.rot.x * k, f.rot.y * k, f.rot.z * k);
      if (k >= 1) {
        f.done = true;
        world.pile.attach(f.mesh);
        game.jarPieces++;
        SND.clink(0);
      } else all = false;
    }
    if (game.recordPop) {
      const rp = game.recordPop; rp.t += dt;
      const k = Math.max(0, Math.min(1, rp.t / 0.5));
      rp.mesh.scale.setScalar(Math.max(0.001, 1 + Math.sin(k * Math.PI) * 0.25 * (1 - k)) * (k > 0 ? Math.min(1, k * 2) : 0.001));
      if (k >= 1 && !rp.done) { rp.done = true; SND.tock(); rp.mesh.scale.setScalar(1); }
    }
    if (all && !game.flightsDone) game.flightsDone = true;
    if (game.flightsDone && game.recordPop && game.recordPop.done && !game.collectDone) {
      game.collectDone = true;
      // merge this chocolate's jar pieces into one mesh
      const landed = game.flights.map(f => f.mesh);
      if (landed.length) {
        const inv = new T3.Matrix4().copy(world.pile.matrixWorld).invert();
        const geo = bake(landed, inv);
        const m = new T3.Mesh(geo, bakeMat);
        m.castShadow = true;
        world.pile.add(m);
        for (const lm of landed) world.pile.remove(lm);
      }
      finishChocolate();
    }
  }
  function finishChocolate() {
    const c = game.choco;
    const hv = game.pendingHarvest;
    const plan = planOf(game.idx);
    const entry = {
      idx: game.idx, stage: plan.stage, guide: plan.guide, state: c.state, shape: c.shape,
      area: +c.area.toFixed(2), thickness: +c.thickness.toFixed(3), T: +c.T.toFixed(2), temper: c.temper,
      pieces: c.frags ? c.frags.length : 0, presses: c.systems.length + (c.state === 'GUNYARI' ? 1 : 0), hibi: c.hibi,
      toppings: { spr: c.toppings.filter(t => t.kind === 'spr').length, shard: c.toppings.filter(t => t.kind === 'shard').length, crumb: c.toppings.filter(t => t.kind === 'crumb').length },
      shardRays: c.systems.reduce((n, s) => n + s.rays.filter(r => r.kind === 'shard').length, 0),
      colorHex: (c.baseColor || W.CHOCO_COLORS[0]).hex, colors: c.colorsUsed.slice(),
      lastPress: c.lastPress ? { d: +c.lastPress.d.toFixed(4), P: { x: +c.lastPress.P.x.toFixed(2), y: +c.lastPress.P.y.toFixed(2) } } : null,
      harvest: { kind: hv.kind, minis: hv.minis.length, sharp: hv.minis.filter(m => m.sharp).length, crumbs: hv.crumbs }
    };
    game.history.push(entry);
    game.jarCount = game.jarPieces;
    game.prev = hv;
    game.dishLeft = hv.minis.slice();
    game.crumbsLeft = hv.crumbs;
    game.idx++;
    game.collectDone = false; game.recordPop = null; game.flights = [];
    logEvent('done', { state: entry.state, pieces: entry.pieces, jar: game.jarPieces });
    if (game.idx === MAIN && !game.finaleShown) {
      game.finaleShown = true;
      if (game.choco) { game.choco.dispose(); game.choco = null; }
      clearSpills();
      game.phase = 'FINALE';
      setView('FINALE');
      world.chef.setMood('cheer');
      SND.fanfare();
      buildProgress(); refreshTools(); setNext(null);
      if (guideMesh) guideMesh.visible = false;
      fillDish();
    } else startChocolate();
  }

  // dish of miniature fragments next to the mat
  function fillDish() {
    const di = world.dishItems;
    while (di.children.length) { const o = di.children.pop(); if (o.geometry && o.geometry !== Choco.crumbGeo) o.geometry.dispose(); }
    const prev = game.prev;
    if (!prev) return;
    if (prev.kind === 'PAKI') {
      game.dishLeft.forEach((mini, i) => {
        const geo = new T3.ExtrudeGeometry(new T3.Shape(mini.pts.map(p => new T3.Vector2(p.x, p.y))), { depth: 0.18, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelOffset: -0.04, bevelSegments: 1 });
        geo.rotateX(-Math.PI / 2);
        const m = new T3.Mesh(geo, new T3.MeshPhysicalMaterial({ color: mini.color, roughness: 0.25, clearcoat: 0.8 }));
        const a = i / Math.max(1, game.dishLeft.length) * 6.28, r = game.dishLeft.length > 1 ? 3.3 : 0;
        m.position.set(Math.cos(a) * r, 0.05, Math.sin(a) * r); m.rotation.y = a * 1.7;
        m.userData.mini = mini;
        di.add(m);
      });
    } else if (prev.kind === 'KONAGONA') {
      const rnd = G.rng(77);
      for (let i = 0; i < Math.ceil(game.crumbsLeft / 2); i++) {
        const m = new T3.Mesh(Choco.crumbGeo, Choco.crumbMat(prev.color));
        const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 3.6;
        m.position.set(Math.cos(a) * r, 0.1 + rnd() * 0.5, Math.sin(a) * r); m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
        di.add(m);
      }
    }
  }
  function syncDish() {
    const di = world.dishItems;
    if (game.prev && game.prev.kind === 'PAKI') {
      for (const m of di.children.slice()) if (game.dishLeft.indexOf(m.userData.mini) < 0) { di.remove(m); m.geometry.dispose(); }
    } else if (game.prev && game.prev.kind === 'KONAGONA') {
      while (di.children.length > Math.ceil(game.crumbsLeft / 2)) di.remove(di.children[di.children.length - 1]);
    }
  }

  function resetAll() {
    if (game.choco) { game.choco.dispose(); game.choco = null; }
    clearSpills();
    for (const f of game.flights) if (f.mesh.parent) f.mesh.parent.remove(f.mesh);
    while (world.pile.children.length) { const o = world.pile.children.pop(); if (o.geometry) o.geometry.dispose(); }
    for (const s of world.slots) { if (s.record) { s.anchor.remove(s.record); s.record.geometry.dispose(); s.record = null; } s.filled = false; }
    world.jarTop = 0.6;
    Object.assign(game, { idx: 0, prev: null, jarCount: 0, jarPieces: 0, history: [], flights: [], recordMeshes: [], dishLeft: [], crumbsLeft: 0, finaleShown: false, collectDone: false, recordPop: null, chill: null });
    SND.hum(false);
    startChocolate();
    logEvent('reset');
  }

  // ---------------- input ----------------
  let ptr = null;
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    SND.init();
    game.idle = 0;
    if (ptr) return;
    ptr = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, mode: 'orbit', moved: 0, last: null };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    const c = game.choco;
    const ph = game.phase;
    if (ph === 'DRAW' && !c) {
      const p = rayPlane(e.clientX, e.clientY, W.MAT_TOP);
      if (onMat(p)) { ptr.mode = 'draw'; game.stroke = [{ x: p.x, y: -p.z }]; }
    } else if (ph === 'POUR') {
      const p = rayPlane(e.clientX, e.clientY, W.MAT_TOP + (c ? c.meanLevel : 0));
      if (onMat(p)) { ptr.mode = 'pour'; game.pour = { x: p.x, z: p.z, spillT: 0 }; logEvent('pourStart', { u: +p.x.toFixed(2), v: +(-p.z).toFixed(2), color: game.color }); }
    } else if (ph === 'DECO') {
      const p = rayPlane(e.clientX, e.clientY, W.MAT_TOP + c.meanLevel);
      if (onMat(p)) { ptr.mode = 'deco'; ptr.last = { x: p.x, y: -p.z }; ptr.acc = 0; decoAt(p.x, -p.z, true); }
    } else if (ph === 'BREAK') {
      const p = rayPlane(e.clientX, e.clientY, W.MAT_TOP + c.thickness);
      if (p && c.contains(p.x, -p.z)) {
        ptr.mode = 'press';
        c.beginPress(p.x, -p.z);
        game.press = { u: p.x, v: -p.z, d: 0, lastTick: 0 };
        world.chef.lookAt.set(p.x, W.MAT_TOP, p.z);
        logEvent('pressStart', { u: +p.x.toFixed(2), v: +(-p.z).toFixed(2) });
      }
    }
  });
  window.addEventListener('pointermove', e => {
    if (!ptr || e.pointerId !== ptr.id) return;
    const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
    ptr.x = e.clientX; ptr.y = e.clientY;
    ptr.moved = Math.max(ptr.moved, Math.hypot(ptr.x - ptr.x0, ptr.y - ptr.y0));
    game.idle = 0;
    const c = game.choco;
    if (ptr.mode === 'orbit') {
      rig.uYaw = Math.max(-0.75, Math.min(0.75, rig.uYaw - dx * 0.0045));
      rig.uPitch = Math.max(-0.35, Math.min(0.3, rig.uPitch + dy * 0.0035));
    } else if (ptr.mode === 'draw') {
      const p = rayPlane(e.clientX, e.clientY, W.MAT_TOP);
      if (!p) return;
      const q = { x: Math.max(-21, Math.min(21, p.x)), y: Math.max(-15, Math.min(15, -p.z)) };
      const l = game.stroke[game.stroke.length - 1];
      if (Math.hypot(q.x - l.x, q.y - l.y) > 0.22 && game.stroke.length < MAXP) {
        game.stroke.push(q);
        updateStrokeMesh(game.stroke);
        if (game.stroke.length % 6 === 0) SND.tick(Math.min(1, game.stroke.length / 300));
      }
    } else if (ptr.mode === 'pour') {
      const p = rayPlane(e.clientX, e.clientY, W.MAT_TOP + (c ? c.meanLevel : 0));
      if (p) { game.pour.x = p.x; game.pour.z = p.z; }
    } else if (ptr.mode === 'deco') {
      const p = rayPlane(e.clientX, e.clientY, W.MAT_TOP + c.meanLevel);
      if (!p) return;
      const q = { x: p.x, y: -p.z };
      const l = ptr.last;
      const dist = Math.hypot(q.x - l.x, q.y - l.y);
      if (game.tool === 'pen') {
        if (dist > 0.15) { if (c.contains(q.x, q.y) || c.contains(l.x, l.y)) c.penLine(l.x, l.y, q.x, q.y); ptr.last = q; }
      } else {
        ptr.acc += dist; ptr.last = q;
        const step = game.tool === 'shard' ? 2.6 : 0.7;
        if (ptr.acc > step) { ptr.acc = 0; decoAt(q.x, q.y, false); }
      }
    } else if (ptr.mode === 'press') {
      const d = Math.hypot(ptr.x - ptr.x0, ptr.y - ptr.y0) / innerHeight;
      game.press.d = d;
      c.updatePress(d);
      if (d - game.press.lastTick > 0.02) { game.press.lastTick = d; SND.creak(Math.min(1, d / c.thresholds().d2)); }
      const th = c.thresholds();
      if (c.temper !== 'SOFT' && d >= th.d2) commitPress(d);
    }
  });
  function endPointer(e) {
    if (!ptr || e.pointerId !== ptr.id) return;
    const p = ptr; ptr = null;
    if (p.mode === 'draw') finishStroke();
    else if (p.mode === 'pour') { game.pour = null; logEvent('pourEnd', { thickness: +game.choco.thickness.toFixed(3), coverage: +game.choco.coverage.toFixed(3) }); }
    else if (p.mode === 'press') { if (game.phase === 'BREAK') commitPress(game.press.d); }
    else if (p.mode === 'orbit' && p.moved < 12) {
      if (game.phase === 'CHILL') takeOut();
      else if (game.phase === 'RESULT' && game.time - game.resultAt > 0.45) startCollect();
      else if (game.phase === 'FINALE') { startChocolate(); world.chef.setMood('idle'); }
    }
  }
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  function commitPress(d) {
    const c = game.choco;
    if (game.phase !== 'BREAK') return;
    const res = c.endPress(d);
    ptr = null;
    logEvent('press', { d: +d.toFixed(4), dPx: Math.round(d * innerHeight), u: +game.press.u.toFixed(2), v: +game.press.v.toFixed(2), state: res, hibi: c.hibi, temper: c.temper, pieces: c.frags ? c.frags.length : 0, rays: c.pressSys ? c.pressSys.rays.length : 0 });
    if (res === 'HIBI') { SND.hibi(c.thickness); world.chef.setMood('lean'); }
    else resultOf(res);
  }

  function decoAt(u, v, first) {
    const c = game.choco;
    if (game.tool === 'spr') { const n = c.addSprinkles(u, v, first ? 5 : 3); if (n) SND.sprinkle(n); }
    else if (game.tool === 'shard') {
      if (!game.dishLeft.length) return;
      const mini = game.dishLeft[0];
      if (c.addShard(u, v, mini)) { game.dishLeft.shift(); syncDish(); SND.place(); refreshTools(); logEvent('shard', { u: +u.toFixed(2), v: +v.toFixed(2), sharp: mini.sharp }); }
    } else if (game.tool === 'crumb') {
      if (game.crumbsLeft <= 0) return;
      const n = c.addCrumbs(u, v, Math.min(4, game.crumbsLeft), game.prev.color);
      if (n) { game.crumbsLeft -= n; syncDish(); SND.sprinkle(n); refreshTools(); }
    } else if (game.tool === 'pen' && first) {
      if (c.contains(u, v)) c.penLine(u, v, u + 0.01, v);
    }
  }

  press(ui.next, () => {
    if (game.phase === 'DRAW' && game.choco) goPour();
    else if (game.phase === 'POUR' && game.choco.coverage >= 0.97) goDeco();
    else if (game.phase === 'DECO') goChill();
  });
  press(ui.redo, redoShape);
  press($('reset'), resetAll);
  press($('mute'), () => { SND.setMuted(!SND.muted); $('muteX').style.display = SND.muted ? '' : 'none'; $('muteWaves').style.display = SND.muted ? 'none' : ''; });

  // ---------------- per-frame ----------------
  const tmpV = new V3(), upV = new V3(0, 1, 0);
  function updatePour(dt) {
    const c = game.choco;
    const bowls = world.bowls;
    bowls.forEach((b, i) => {
      const sel = i === game.color && game.phase === 'POUR';
      b.userData.ring.material.opacity = sel && !game.pour ? 0.55 + Math.sin(game.time * 5) * 0.3 : 0;
      let pos = b.userData.home, tilt = 0;
      if (sel && game.pour) {
        tilt = -1.0;
        // keep the rim above the stream point
        tmpV.set(Math.cos(tilt) * 4.9 - Math.sin(tilt) * 4.1, Math.sin(tilt) * 4.9 + Math.cos(tilt) * 4.1, 0);
        pos = new V3(game.pour.x - tmpV.x - 0.4, W.MAT_TOP + 8 - tmpV.y, game.pour.z);
      }
      b.position.lerp(pos, Math.min(1, dt * 12));
      b.rotation.z += (tilt - b.rotation.z) * Math.min(1, dt * 10);
    });
    const s = world.stream;
    if (game.phase === 'POUR' && game.pour && c) {
      const b = bowls[game.color];
      b.updateMatrixWorld();
      const rim = new V3(4.9, 4.0, 0).applyMatrix4(b.matrixWorld);
      const lvl = c.levelAt(game.pour.x, -game.pour.z);
      const bot = new V3(game.pour.x, W.MAT_TOP + (lvl || 0.02), game.pour.z);
      const len = rim.distanceTo(bot);
      s.visible = len > 0.5;
      s.position.copy(rim).add(bot).multiplyScalar(0.5);
      s.scale.set(1, len, 1);
      s.quaternion.setFromUnitVectors(upV, tmpV.copy(rim).sub(bot).normalize());
      s.material.color.setHex(W.CHOCO_COLORS[game.color].hex);
      const r = c.pourAt(game.pour.x, -game.pour.z, game.color, dt);
      SND.pour(r === 'in' ? 1 : 0.6, c.thickness);
      if (r !== 'in') {
        game.pour.spillT += dt;
        if (game.pour.spillT > 0.12 && game.spills.length < 40) {
          game.pour.spillT = 0;
          const m = new T3.Mesh(new T3.CircleGeometry(0.5 + Math.random() * 0.7, 18), new T3.MeshPhysicalMaterial({ color: W.CHOCO_COLORS[game.color].hex, roughness: 0.15, clearcoat: 1 }));
          m.rotation.x = -Math.PI / 2;
          m.position.set(game.pour.x + (Math.random() - 0.5) * 0.6, r === 'full' ? W.MAT_TOP + c.meanLevel + 0.05 : W.MAT_TOP + 0.02, game.pour.z + (Math.random() - 0.5) * 0.6);
          scene.add(m); game.spills.push(m);
        }
      }
      game.fluidSettle = 1.2;
    } else {
      s.visible = false;
      SND.pour(0, 1);
    }
    if (c && c.liquid && (game.fluidSettle > 0)) {
      game.fluidSettle -= dt;
      c.stepFluid(dt, !!game.pour);
      if (game.phase === 'POUR') setNext('sprinkle', c.coverage >= 0.97);
    }
  }
  function updateChill(dt) {
    const ch = game.chill;
    if (!ch) return;
    const dome = world.dome;
    if (game.phase === 'CHILL') {
      dome.position.y += (W.MAT_TOP - dome.position.y) * Math.min(1, dt * 7);
      if (!ch.landed && dome.position.y < W.MAT_TOP + 0.4) { ch.landed = true; dome.position.y = W.MAT_TOP; SND.door(false); }
      if (ch.landed) {
        ch.t += dt;
        ch.T = tempAt(ch.t, ch.tau);
        if (Math.random() < dt * 2) SND.frost();
      }
    } else if (game.phase === 'UNMOLD' || game.phase === 'BREAK') {
      dome.position.y += dt * 60;
      if (dome.position.y > 60) dome.visible = false;
      world.thermo.position.lerp(world.thermoHome, Math.min(1, dt * 4));
    }
    const T = ch.T;
    world.setTemp(T);
    world.frostMat.opacity = Math.max(0, Math.min(0.62, (30 - T) / 40));
    world.knobLight.material.emissive.setHex(T > CHILL.soft ? 0xff5040 : T > CHILL.frozen ? 0xffc040 : 0x3aa8ff);
    // swirling cold air
    const fl = world.flakes, o = new T3.Object3D();
    world.flakeData.forEach((f, i) => {
      const a = f.a + game.time * f.w * 0.8;
      o.position.set(Math.cos(a) * f.r, ((f.y + game.time * 0.05 * f.s) % 0.62) + 0.03, Math.sin(a) * f.r);
      o.rotation.set(a, a * 1.3, 0);
      o.scale.setScalar(dome.visible && ch.landed && game.phase === 'CHILL' ? f.s * Math.min(1, (CHILL.T0 - T) / 20) : 0.0001);
      o.updateMatrix(); fl.setMatrixAt(i, o.matrix);
    });
    fl.instanceMatrix.needsUpdate = true;
  }

  // hints: a pointing hand, shown only while the player is idle
  function hintTarget() {
    const c = game.choco, t = game.time;
    const rect = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 }; };
    switch (game.phase) {
      case 'DRAW': {
        if (c) return Object.assign(rect(ui.next), { tap: true });
        const gp = guidePoly(planOf(game.idx).guide);
        const k = (t * 0.35) % 1, i = Math.floor(k * gp.length);
        const p = gp[i];
        return toScreen(new V3(p.x, W.MAT_TOP, -p.y));
      }
      case 'POUR':
        if (c.coverage >= 0.97) return Object.assign(rect(ui.next), { tap: true });
        { const a = t * 1.6, r = Math.min(c.b.w, c.b.h) * 0.22; return toScreen(new V3(c.center.x + Math.cos(a) * r, W.MAT_TOP, -(c.center.y + Math.sin(a) * r))); }
      case 'DECO':
        if (c.toppings.length > 6) return Object.assign(rect(ui.next), { tap: true });
        return Object.assign(toScreen(new V3(c.center.x, W.MAT_TOP + c.meanLevel, -c.center.y)), { tap: true });
      case 'CHILL':
        if (!game.chill || game.chill.T > CHILL.soft) return null;
        return Object.assign(toScreen(new V3(world.dome.position.x, world.dome.scale.y * 0.72 + W.MAT_TOP, world.dome.position.z)), { tap: true });
      case 'BREAK': {
        const base = toScreen(new V3(c.center.x, W.MAT_TOP + c.thickness, -c.center.y));
        const k = (t * 0.7) % 1;
        return { x: base.x, y: base.y + Math.min(1, k * 1.4) * innerHeight * 0.16, press: true };
      }
      case 'RESULT': return { x: innerWidth * 0.5, y: innerHeight * 0.62, tap: true };
      case 'FINALE': return { x: innerWidth * 0.5, y: innerHeight * 0.66, tap: true };
    }
    return null;
  }
  function updateHint(dt) {
    game.idle += dt;
    const show = game.idle > 1.8 && !ptr;
    const tg = show ? hintTarget() : null;
    if (!tg) { ui.hand.classList.remove('on'); return; }
    ui.hand.classList.add('on');
    let y = tg.y;
    if (tg.tap) y += Math.max(0, Math.sin(game.time * 6)) * 14;
    ui.hand.style.transform = `translate(${tg.x - 36}px, ${y - 10}px)`;
  }
  function updateGauge() {
    const g = ui.gauge;
    if (!(ptr && ptr.mode === 'press' && game.choco)) { g.classList.remove('on'); return; }
    const c = game.choco;
    const th = c.thresholds();
    const top = th.d2 * 1.2;
    const H = 200;
    const y1 = th.d1 / top * H, y2 = th.d2 / top * H;
    const fill = Math.min(H, game.press.d / top * H);
    const soft = c.temper === 'SOFT';
    g.innerHTML = `<rect x="3" y="3" width="28" height="${H + 14}" rx="14" fill="rgba(255,248,238,.9)" stroke="#5a2e18" stroke-width="3"/>` +
      (soft ? `<rect x="9" y="10" width="16" height="${H}" rx="8" fill="#9ac8ee"/>` :
        `<rect x="9" y="10" width="16" height="${y1}" rx="6" fill="#d9cfc4"/><rect x="9" y="${10 + y1}" width="16" height="${y2 - y1}" fill="#ffd36b"/><rect x="9" y="${10 + y2}" width="16" height="${H - y2}" rx="6" fill="#ff7b6b"/>`) +
      `<rect x="1" y="${8 + fill}" width="32" height="6" rx="3" fill="#3a1f14"/>`;
    g.style.transform = `translate(${ptr.x + 54}px, ${ptr.y0 - 24}px)`;
    g.classList.add('on');
  }

  let last = performance.now(), slowFrames = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!api.manual) {
      tick(dt);
      renderer.render(scene, camera);
      // keep iPad frame times smooth: drop the pixel ratio once if frames run long
      if (dt > 0.03) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames > 90 && renderer.getPixelRatio() > 1.25) { renderer.setPixelRatio(renderer.getPixelRatio() - 0.25); slowFrames = 0; }
    }
    requestAnimationFrame(frame);
  }
  function tick(dt) {
    game.time += dt;
    const c = game.choco;
    if (c) {
      if (c.mold && c.moldRise < 1) { c.moldRise = Math.min(1, c.moldRise + dt * 3); c.mold.scale.y = 0.02 + 0.98 * (1 - Math.pow(1 - c.moldRise, 3)); }
      c.updateFalling(dt);
      c.updateFrags(dt);
      if (game.phase === 'UNMOLD' && c.unmoldStep(dt)) goBreak();
    }
    updatePour(dt);
    updateChill(dt);
    updateFlights(dt);
    // the chef watches whatever the finger is doing
    const chef = world.chef;
    if (ptr && game.phase !== 'COLLECT') {
      const p = rayPlane(ptr.x, ptr.y, W.MAT_TOP);
      if (p) chef.lookAt.lerp(p, Math.min(1, dt * 6));
    } else if (game.phase === 'COLLECT' || game.phase === 'FINALE') chef.lookAt.lerp(camera.position, Math.min(1, dt * 3));
    else if (c) chef.lookAt.lerp(tmpV.set(c.b.cx, W.MAT_TOP, -c.b.cy), Math.min(1, dt * 2));
    chef.update(dt, game.time);
    updateCamera(dt);
    updateHint(dt);
    updateGauge();
  }
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();
  startChocolate();
  rig.target.copy(rig.want.target); rig.dist = rig.want.dist; rig.yaw = rig.want.yaw; rig.pitch = rig.want.pitch;
  requestAnimationFrame(frame);

  // verification hooks: the same tick the frame loop runs, stepped at a fixed rate
  const api = window.C235 = {
    manual: false,
    advance(sec, step) { step = step || 1 / 60; for (let t = 0; t < sec - 1e-9; t += step) tick(step); },
    render() { renderer.render(scene, camera); },
    game, world, rig, G, Choco, CHILL, PLAN, MAIN, tempAt,
    screenOf: (u, v, h) => toScreen(new V3(u, W.MAT_TOP + (h || 0), -v)),
    classifyPress: Choco.classifyPress
  };
})();
