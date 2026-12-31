/* c247 ハネスマ じぶんで つくる だい — scene, input, camera and feedback */
(function () {
  'use strict';
  const T = THREE, B = window.HaneBuild, Hs = window.HaneSim, K = Hs.K;
  const S = Hs.createSim();
  const V3 = (x, y, z) => new T.Vector3(x, y, z);

  // ---------- renderer / scene ----------
  const canvas = document.getElementById('play');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  scene.background = new T.Color(0x2a1a12);
  scene.fog = new T.Fog(0x2a1a12, 40, 80);
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(B.envScene(), 0.04).texture;

  const camera = new T.PerspectiveCamera(40, 1, 0.1, 200);
  scene.add(new T.HemisphereLight(0xfff3e0, 0x5a3a24, 0.55));
  const sun = new T.DirectionalLight(0xfff0dc, 1.7);
  sun.position.set(6, 24, 9);
  sun.target.position.set(0, 0, -5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 14, bottom: -14, near: 2, far: 70 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  const fill = new T.PointLight(0xffd9a8, 30, 40, 2);
  fill.position.set(-6, 8, 4);
  scene.add(fill);

  scene.add(B.room());

  // ---------- board ----------
  const TILT = 0.17;
  const boardG = new T.Group();
  boardG.position.set(0, 0.62, 0);
  boardG.rotation.x = TILT;
  scene.add(boardG);
  const board = B.board();
  boardG.add(board);
  boardG.updateMatrixWorld(true);
  const boardInv = new T.Matrix4().copy(boardG.matrixWorld).invert();
  function bw(u, v, h) { return V3(u, h || 0, -v).applyMatrix4(boardG.matrixWorld); }

  // support under the raised far end
  for (const sx of [-4.6, 4.6]) {
    const top = bw(sx, 13.2, -0.6);
    const leg = B.mesh(new T.BoxGeometry(0.8, top.y, 0.8), B.woodMat('frame'), true, true);
    leg.position.set(sx, top.y / 2, top.z);
    scene.add(leg);
  }
  const crown = B.crown();
  const cp = bw(0, 14.15, -0.55);
  crown.position.set(0, cp.y, cp.z - 0.25);
  scene.add(crown);

  // plunger at the bottom of the lane
  const plunger = B.plunger();
  plunger.position.set(K.LANE_U, K.BR, -(K.PLUNGER_Y - K.BR - 3.0));
  boardG.add(plunger);
  const powerLamps = [];
  for (let i = 0; i < 10; i++) {
    const m = new T.MeshStandardMaterial({ color: 0x332222, emissive: i < 3 ? 0x6fd2ff : i < 7 ? 0xffd34d : 0xff5a3a, emissiveIntensity: 0, roughness: 0.3 });
    const l = B.mesh(new T.SphereGeometry(0.11, 12, 8), m);
    l.position.set(5.0, 0.6, -(0.2 + i * 0.6));
    boardG.add(l);
    powerLamps.push(m);
  }

  // stage-3 machines, under lids until they rise
  const windmill = B.wheel(S.WINDMILL.len, S.WINDMILL.hub, true);
  windmill.position.set(S.WINDMILL.x, 0, -S.WINDMILL.y);
  const post = B.mesh(new T.CylinderGeometry(0.06, 0.06, 0.5, 10), B.std('steel')); post.position.y = 0.25; windmill.add(post);
  boardG.add(windmill);
  const tulip = B.tulip();
  tulip.position.set(S.TULIP.x, 0, -S.TULIP.y);
  boardG.add(tulip);
  const gears = S.GEARS.map((g) => { const m = B.gear(g.r); m.position.set(g.x, 0.0, -g.y); boardG.add(m); return m; });
  const lids = [B.lid(1.0), B.lid(0.8)];
  lids[0].position.copy(windmill.position); lids[1].position.copy(tulip.position);
  lids.forEach((l) => boardG.add(l));
  const machines = [windmill, tulip, ...gears];

  // ---------- table furniture ----------
  const shelf = B.shelf();
  shelf.position.set(-8.7, 0, -5.4);
  scene.add(shelf);
  const tubes = B.tubes();
  tubes.position.set(6.7, 0, -8.6);
  scene.add(tubes);
  const railTray = B.railTray();
  railTray.position.set(6.0, 0, 0.3);
  scene.add(railTray);
  const basket = B.basket();
  basket.position.set(-8.6, 0, 2.6);
  scene.add(basket);

  const railBalls = [];
  for (let i = 0; i < K.BALLS; i++) {
    const b = B.ball();
    b.position.set(6.0 + 0.2 + (i % 10) * 0.53, 0.6, 0.3 + Math.floor(i / 10) * 0.55 - 0.05);
    scene.add(b);
    railBalls.push(b);
  }
  const ball = B.ball();
  boardG.add(ball);

  // ---------- pieces ----------
  const pieceMesh = S.pieces.map((p) => {
    let m;
    if (p.type === 'pin') m = B.pin();
    else if (p.type === 'bumper') m = B.bumper(0x7fe0ff);
    else if (p.type === 'guide') m = B.guide();
    else if (p.type === 'spring') m = B.spring();
    else m = B.wheel(S.DEFS.wheel.len, S.DEFS.wheel.hub, false);
    m.userData.pop = 0; m.userData.flash = 0; m.userData.rot = 0;
    return m;
  });
  const ringMat = new T.MeshBasicMaterial({ color: 0x55ff88, transparent: true, opacity: 0.55, depthWrite: false });
  const dropRing = new T.Mesh(new T.RingGeometry(0.5, 0.62, 40), ringMat);
  dropRing.rotation.x = -Math.PI / 2; dropRing.visible = false;
  boardG.add(dropRing);
  const dropBar = new T.Mesh(new T.PlaneGeometry(1, 1), ringMat);
  dropBar.rotation.x = -Math.PI / 2; dropBar.visible = false;
  boardG.add(dropBar);

  const TRAY_S = 1.15;
  function trayPose(i) {
    const s = shelf.userData.slots[i];
    return s;
  }
  function attachPiece(i) {
    const p = S.pieces[i], m = pieceMesh[i];
    if (p.where === 'board') {
      boardG.add(m);
      m.position.set(p.x, 0, -p.y);
      m.rotation.set(0, p.type === 'guide' || p.type === 'spring' ? (S.DEFS[p.type].angles[p.ai] * Math.PI) / 180 : 0, 0);
      m.scale.setScalar(1);
    } else {
      shelf.add(m);
      const s = trayPose(i);
      m.position.set(s.x, s.y, s.z);
      m.rotation.set(0, p.type === 'guide' ? Math.PI / 4 : p.type === 'spring' ? Math.PI / 6 : 0, 0);
      m.scale.setScalar(p.where === 'locked' ? 0.001 : TRAY_S);
      m.visible = p.where !== 'locked';
    }
  }
  S.pieces.forEach((p, i) => attachPiece(i));

  // ---------- decorations ----------
  const decoMesh = [];
  function basketPose(k) {
    const ring = k < 7 ? 0 : 1;
    const n = ring ? 11 : 7, idx = ring ? k - 7 : k;
    const r = ring ? 0.95 : 0.45;
    const a = (idx / n) * Math.PI * 2 + ring * 0.3;
    return V3(Math.cos(a) * r * (k === 0 ? 0 : 1), 0.12 + Math.floor(k / 18) * 0.25, Math.sin(a) * r * (k === 0 ? 0 : 1));
  }
  function attachDeco(i) {
    const d = S.decos[i], m = decoMesh[i];
    if (d.where === 'frame') { boardG.add(m); m.position.set(d.x, 0.55, -d.y); m.scale.setScalar(1); m.rotation.set(-TILT, 0, 0); }
    else {
      basket.add(m);
      const inB = S.decos.filter((o) => o.where === 'basket');
      const k = inB.indexOf(d);
      m.position.copy(basketPose(k));
      m.rotation.set(0, 0, 0);
      m.scale.setScalar(1.25);
    }
  }
  function relayoutBasket() { S.decos.forEach((d, i) => { if (d.where === 'basket' && !(act && act.type === 'deco' && act.id === i)) attachDeco(i); }); }

  // ---------- tubes of captured balls ----------
  const tubeBalls = [[], [], [], [], []];
  const fallers = [];
  function addTubeBall(pid) {
    const m = B.ball();
    const k = tubeBalls[pid].length;
    const t = tubes.userData.tubes[pid];
    m.scale.setScalar(0.96);
    let target;
    if (k < 9) target = V3(0, 0.5 + k * 0.5, 0);
    else { const j = k - 9; target = V3(((j % 3) - 1) * 0.5, 0.25 + Math.floor(j / 3) * 0.42, 0.75); }
    m.position.set(target.x, 5.2, target.z);
    t.add(m);
    tubeBalls[pid].push(m);
    fallers.push({ m, target, vy: 0, bounces: 0 });
  }

  // ---------- confetti ----------
  const CONF_N = 220;
  const confetti = B.confetti(CONF_N);
  scene.add(confetti);
  const conf = [];
  const cr = B.rng(5);
  for (let i = 0; i < CONF_N; i++) conf.push({ p: V3(0, -50, 0), v: V3(), r: V3(cr(), cr(), cr()), w: V3(cr() * 8 - 4, cr() * 8 - 4, cr() * 8 - 4), life: 0 });
  const dummy = new T.Object3D();
  function burst(n, center) {
    let c = 0;
    for (const q of conf) {
      if (q.life > 0) continue;
      q.p.set(center.x + (cr() - 0.5) * 8, center.y + 7 + cr() * 4, center.z + (cr() - 0.5) * 8);
      q.v.set((cr() - 0.5) * 3, -1 - cr() * 2, (cr() - 0.5) * 3);
      q.life = 4 + cr() * 2;
      if (++c >= n) break;
    }
  }

  // ---------- finger hint ----------
  const finger = B.finger();
  finger.visible = false;
  scene.add(finger);

  // ---------- audio ----------
  const AU = { ctx: null, master: null, muted: false, last: {} };
  function audioOn() {
    if (!AU.ctx) {
      try {
        const C = window.AudioContext || window.webkitAudioContext;
        AU.ctx = new C();
        AU.master = AU.ctx.createGain();
        AU.master.gain.value = 0.55;
        AU.master.connect(AU.ctx.destination);
      } catch (e) { AU.ctx = null; }
    }
    if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume();
  }
  function tone(f, dur, type, vol, f2, delay) {
    if (!AU.ctx || AU.muted) return;
    const t0 = AU.ctx.currentTime + (delay || 0);
    const o = AU.ctx.createOscillator(), g = AU.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(AU.master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol, freq, delay) {
    if (!AU.ctx || AU.muted) return;
    const t0 = AU.ctx.currentTime + (delay || 0);
    const n = Math.floor(AU.ctx.sampleRate * dur);
    const buf = AU.ctx.createBuffer(1, n, AU.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = AU.ctx.createBufferSource(); s.buffer = buf;
    const f = AU.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 1200; f.Q.value = 1.2;
    const g = AU.ctx.createGain(); g.gain.value = vol || 0.2;
    s.connect(f); f.connect(g); g.connect(AU.master);
    s.start(t0);
  }
  function sfx(kind, x) {
    const now = performance.now();
    if (AU.last[kind] && now - AU.last[kind] < 35) return;
    AU.last[kind] = now;
    const v = Math.min(1, (x || 1) / 4);
    switch (kind) {
      case 'pin': tone(1900 + Math.random() * 500, 0.06, 'sine', 0.05 + 0.12 * v); break;
      case 'wall': tone(260, 0.07, 'triangle', 0.05 + 0.08 * v); break;
      case 'bumper': tone(320, 0.18, 'triangle', 0.22, 760); break;
      case 'spring': tone(220, 0.22, 'square', 0.08, 900); tone(660, 0.1, 'sine', 0.1, 1300, 0.05); break;
      case 'guide': tone(880, 0.05, 'triangle', 0.05 + 0.07 * v); break;
      case 'windmill': tone(540, 0.08, 'square', 0.06); break;
      case 'wheel': tone(720, 0.07, 'square', 0.05); break;
      case 'petal': tone(600, 0.06, 'triangle', 0.08); break;
      case 'click': tone(1300, 0.03, 'square', 0.04); break;
      case 'launch': noise(0.25, 0.25, 900); tone(180, 0.2, 'sine', 0.15, 420); break;
      case 'pocket': tone(880, 0.25, 'sine', 0.2); tone(1320, 0.35, 'sine', 0.16, null, 0.08); break;
      case 'tulip': [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.3, 'triangle', 0.15, null, i * 0.07)); break;
      case 'open': [392, 523, 659, 784].forEach((f, i) => tone(f, 0.18, 'square', 0.06, null, i * 0.05)); break;
      case 'out': tone(300, 0.35, 'sine', 0.12, 140); break;
      case 'foul': tone(150, 0.25, 'triangle', 0.15, 90); break;
      case 'place': tone(420, 0.08, 'triangle', 0.16); noise(0.05, 0.12, 2200); break;
      case 'lift': tone(620, 0.06, 'sine', 0.08, 900); break;
      case 'nope': tone(180, 0.12, 'square', 0.06, 150); break;
      case 'rotate': tone(760, 0.06, 'triangle', 0.1, 980); break;
      case 'deco': tone(1568, 0.2, 'sine', 0.1); tone(2093, 0.25, 'sine', 0.08, null, 0.06); break;
      case 'stage': [523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, null, i * 0.11)); break;
      case 'finale': [523, 659, 784, 1046, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.3, 'triangle', 0.16, null, i * 0.12)); break;
      case 'pull': tone(200 + 500 * x, 0.03, 'sine', 0.03); break;
      default: break;
    }
  }

  // ---------- camera ----------
  const camLookBase = V3(0.0, 0.6, -5.3);
  const camDir = V3(0.02, 0.78, 0.63).normalize();
  let camDist = 26.5;
  const cam = { pos: V3(), look: camLookBase.clone(), swoop: null, follow: 0 };
  function camBasePos() { return camLookBase.clone().addScaledVector(camDir, camDist); }
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camDist = 26.5 * Math.max(1, 1.43 / camera.aspect);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();
  cam.pos.copy(camBasePos());

  function updateCamera(dt) {
    let tp = camBasePos(), tl = camLookBase.clone();
    const bState = S.ball.state;
    if (cam.swoop) {
      const s = cam.swoop;
      s.t += dt;
      const k = Math.sin(Math.min(1, s.t / s.dur) * Math.PI);
      tp.lerp(s.pos, k); tl.lerp(s.look, k);
      if (s.t >= s.dur) cam.swoop = null;
    } else if ((bState === 'FLY' || bState === 'SINK') && !act) {
      cam.follow = Math.min(1, cam.follow + dt * 1.5);
    } else cam.follow = Math.max(0, cam.follow - dt * 0.9);
    if (cam.follow > 0 && !cam.swoop) {
      const bp = ball.getWorldPosition(V3());
      const near = bp.clone().addScaledVector(camDir, 11.5);
      const f = cam.follow * 0.42;
      tp.lerp(near, f);
      tl.lerp(bp, cam.follow * 0.5);
    }
    if (act && act.type !== 'pull') { tp = cam.pos.clone(); tl = cam.look.clone(); } // hold still while dragging
    const k = 1 - Math.exp(-3 * dt);
    cam.pos.lerp(tp, k); cam.look.lerp(tl, k);
    camera.position.copy(cam.pos);
    camera.lookAt(cam.look);
    camera.updateMatrixWorld();
  }

  // ---------- picking helpers ----------
  const ray = new T.Raycaster();
  const ndc = new T.Vector2();
  function toScreen(v) {
    const p = v.clone().project(camera);
    return { x: (p.x * 0.5 + 0.5) * window.innerWidth, y: (-p.y * 0.5 + 0.5) * window.innerHeight };
  }
  function rayAt(cx, cy) {
    ndc.set((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.ray;
  }
  function boardAt(cx, cy, h) {
    const r = rayAt(cx, cy);
    const o = r.origin.clone().applyMatrix4(boardInv);
    const d = r.direction.clone().transformDirection(boardInv);
    if (Math.abs(d.y) < 1e-6) return null;
    const t = ((h || 0) - o.y) / d.y;
    if (t < 0) return null;
    return { u: o.x + d.x * t, v: -(o.z + d.z * t) };
  }
  function tableAt(cx, cy, y) {
    const r = rayAt(cx, cy);
    const t = (y - r.origin.y) / r.direction.y;
    return r.origin.clone().addScaledVector(r.direction, t);
  }
  function onBoardArea(u, v) { return u > -5.6 && u < 5.6 && v > -1.2 && v < 14.1; }
  function knobScreen() { return toScreen(plunger.userData.knob.getWorldPosition(V3())); }

  // ---------- input ----------
  // pull length in whole CSS px over 22% of the screen height (183 px on a 834 px high screen)
  function pullSpan() { return Math.round(0.22 * window.innerHeight); }
  function pullRatio(dy) { return Math.max(0, Math.min(1, Math.round(dy) / pullSpan())); }
  let act = null;
  let idleT = 0;
  let placedThisStage = false;
  const hud = { mute: document.getElementById('mute'), replay: document.getElementById('replay') };

  function pickAt(x, y) {
    const cands = [];
    if (S.ball.state === 'LOADED' && S.phase !== 'EMPTY') {
      const k = knobScreen();
      const d = Math.hypot(k.x - x, k.y - y);
      const bs = toScreen(ball.getWorldPosition(V3()));
      const d2 = Math.hypot(bs.x - x, bs.y - y);
      if (d < 95 || d2 < 60) cands.push({ type: 'pull', score: Math.min(d, d2) * 0.5 });
    }
    S.pieces.forEach((p, i) => {
      if (p.where !== 'tray') return;
      const s = toScreen(pieceMesh[i].getWorldPosition(V3()));
      const d = Math.hypot(s.x - x, s.y - y);
      if (d < 58) cands.push({ type: 'piece', id: i, from: 'tray', score: d });
    });
    const bp = boardAt(x, y, 0.3);
    if (bp) {
      S.pieces.forEach((p, i) => {
        if (p.where !== 'board') return;
        let d;
        if (p.type === 'guide' || p.type === 'spring') {
          const s = S.pieceSeg(p);
          const ex = s[2] - s[0], ey = s[3] - s[1];
          let t = ((bp.u - s[0]) * ex + (bp.v - s[1]) * ey) / (ex * ex + ey * ey);
          t = Math.max(0, Math.min(1, t));
          d = Math.hypot(bp.u - (s[0] + ex * t), bp.v - (s[1] + ey * t)) - 0.15;
        } else d = Math.hypot(bp.u - p.x, bp.v - p.y) - S.DEFS[p.type].fp * 0.7;
        if (d < 0.42) cands.push({ type: 'piece', id: i, from: 'board', score: Math.max(0, d) * 60 + 4 });
      });
      S.decos.forEach((dd, i) => {
        if (dd.where !== 'frame') return;
        const d = Math.hypot(bp.u - dd.x, bp.v - dd.y);
        if (d < 0.5) cands.push({ type: 'deco', id: i, from: 'frame', score: d * 60 + 6 });
      });
    }
    S.decos.forEach((dd, i) => {
      if (dd.where !== 'basket') return;
      const s = toScreen(decoMesh[i].getWorldPosition(V3()).add(V3(0, 0.4, 0)));
      const d = Math.hypot(s.x - x, s.y - y);
      if (d < 48) cands.push({ type: 'deco', id: i, from: 'basket', score: d + 2 });
    });
    cands.sort((a, b) => a.score - b.score);
    return cands[0] || null;
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audioOn();
    idleT = 0;
    if (act) return;
    if (window.__c247 && window.__c247.log) window.__c247.log.push(['down', e.clientX, e.clientY]);
    const c = pickAt(e.clientX, e.clientY);
    if (!c) return;
    act = Object.assign({ pid: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), moved: false }, c);
    if (c.type === 'pull') { act.ratio = 0; }
    else if (c.type === 'piece') {
      const p = S.pieces[c.id];
      act.ox = p.x; act.oy = p.y;
      const bp = boardAt(e.clientX, e.clientY, 0.3);
      if (c.from === 'board' && bp) { act.offU = p.x - bp.u; act.offV = p.y - bp.v; }
      else { act.offU = 0; act.offV = 0.75; }
    } else if (c.type === 'deco') {
      const d = S.decos[c.id];
      act.ox = d.x; act.oy = d.y;
    }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!act || e.pointerId !== act.pid) return;
    act.x = e.clientX; act.y = e.clientY;
    if (!act.moved && Math.hypot(act.x - act.sx, act.y - act.sy) > 10) {
      act.moved = true;
      if (act.type === 'piece') {
        if (act.from === 'board') S.toTray(act.id);
        sfx('lift');
      }
      if (act.type === 'deco' && act.from === 'frame') S.decoToBasket(act.id);
    }
    if (act.type === 'pull') {
      const r = pullRatio(act.y - act.sy);
      if (Math.floor(r * 10) !== Math.floor(act.ratio * 10)) sfx('pull', r);
      act.ratio = r;
    }
  });
  function endAct(e, cancelled) {
    if (!act || (e && e.pointerId !== act.pid)) return;
    const a = act;
    act = null;
    if (window.__c247 && window.__c247.log) window.__c247.log.push(['up', a.x, a.y]);
    if (a.type === 'pull') {
      const ratio = cancelled ? 0 : pullRatio(a.y - a.sy);
      const r = S.launch(ratio);
      if (window.__c247) window.__c247.lastPull = { sx: a.sx, sy: a.sy, ex: a.x, ey: a.y, ratio, result: r };
      if (!r.launched) plungerKick = 0.25;
      return;
    }
    if (a.type === 'piece') {
      const p = S.pieces[a.id];
      if (!a.moved) {
        if (a.from === 'board') {
          if (p.type === 'guide' || p.type === 'spring') { if (S.rotate(a.id)) { sfx('rotate'); } else sfx('nope'); }
          else if (p.type === 'wheel') { p.om += 7; sfx('wheel'); }
          pieceMesh[a.id].userData.pop = 1;
        } else { pieceMesh[a.id].userData.pop = 1; sfx('lift'); }
        attachPiece(a.id);
        return;
      }
      const bp = boardAt(a.x, a.y, 0.3);
      let placed = false;
      if (!cancelled && bp && onBoardArea(bp.u, bp.v)) {
        const r = S.place(a.id, bp.u + a.offU, bp.v + a.offV);
        if (r.ok) { placed = true; placedThisStage = true; sfx('place'); pieceMesh[a.id].userData.pop = 1; }
        else sfx('nope');
      }
      if (!placed && a.from === 'board' && bp && onBoardArea(bp.u, bp.v)) {
        const back = S.place(a.id, a.ox, a.oy); // dropped on an occupied spot: return to where it was
        if (!back.ok) S.toTray(a.id);
      }
      attachPiece(a.id);
      return;
    }
    if (a.type === 'deco') {
      if (!a.moved) { decoMesh[a.id].userData.spin = 1; sfx('deco'); attachDeco(a.id); return; }
      const bp = boardAt(a.x, a.y, 0.55);
      if (!cancelled && bp) {
        const r = S.placeDeco(a.id, bp.u, bp.v + 0.45);
        if (r.ok) { sfx('place'); decoMesh[a.id].userData.spin = 1; } else sfx('nope');
      }
      attachDeco(a.id);
      relayoutBasket();
    }
  }
  canvas.addEventListener('pointerup', (e) => endAct(e, false));
  canvas.addEventListener('pointercancel', (e) => endAct(e, true));
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  hud.mute.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    audioOn();
    AU.muted = !AU.muted;
    hud.mute.classList.toggle('off', AU.muted);
  });
  hud.replay.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    audioOn();
    resetAll();
  });

  // ---------- drag visuals ----------
  function updateDrag() {
    dropRing.visible = false; dropBar.visible = false;
    if (!act || !act.moved) return;
    if (act.type === 'piece') {
      const p = S.pieces[act.id], m = pieceMesh[act.id];
      const bp = boardAt(act.x, act.y, 0.3);
      if (bp && onBoardArea(bp.u, bp.v)) {
        const u = bp.u + act.offU, v = bp.v + act.offV;
        boardG.add(m);
        m.position.set(u, 0.45, -v);
        m.rotation.set(0, p.type === 'guide' || p.type === 'spring' ? (S.DEFS[p.type].angles[p.ai] * Math.PI) / 180 : 0, 0);
        m.scale.setScalar(1.3);
        const sp = S.findSpot(act.id, u, v);
        const ok = sp.why === null;
        ringMat.color.setHex(ok ? 0x55ff88 : 0xff4466);
        act.valid = ok;
        const gu = sp.x, gv = sp.y;
        if (p.type === 'guide' || p.type === 'spring') {
          const d = S.DEFS[p.type];
          dropBar.visible = true;
          dropBar.scale.set(d.len + 0.36, 0.5, 1);
          dropBar.position.set(gu, 0.04, -gv);
          dropBar.rotation.set(-Math.PI / 2, 0, (d.angles[p.ai] * Math.PI) / 180);
        } else {
          dropRing.visible = true;
          dropRing.scale.setScalar(S.DEFS[p.type].fp / 0.5);
          dropRing.position.set(gu, 0.04, -gv);
        }
      } else {
        const w = tableAt(act.x, act.y, 1.0);
        scene.add(m);
        m.position.copy(w);
        m.rotation.set(0, 0, 0);
        m.scale.setScalar(1.3);
      }
    } else if (act.type === 'deco') {
      const m = decoMesh[act.id];
      const bp = boardAt(act.x, act.y, 0.55);
      if (bp && onBoardArea(bp.u, bp.v)) { boardG.add(m); m.position.set(bp.u, 0.9, -(bp.v + 0.45)); m.rotation.set(-TILT, 0, 0); m.scale.setScalar(1.1); }
      else { const w = tableAt(act.x, act.y, 1.0); scene.add(m); m.position.copy(w); m.rotation.set(0, 0, 0); m.scale.setScalar(1); }
    }
  }

  // ---------- event handling ----------
  let plungerKick = 0;
  let launchAnim = 0;
  let loadAnim = null;
  let rise = 0;
  let finaleT = 0;
  function flashPocket(i) { board.userData.pockets[i].userData.flash = 1; }
  function handle(ev) {
    switch (ev.type) {
      case 'hit': {
        sfx(ev.kind === 'arc' || ev.kind === 'flap' ? 'wall' : ev.kind, ev.imp);
        if (ev.kind === 'bumper') {
          const k = ev.key;
          if (k[0] === 'b') board.userData.fixedBumpers[+k.slice(1)].userData.flash = 1;
          else pieceMesh[+k.slice(1)].userData.flash = 1;
        } else if (ev.kind === 'spring') pieceMesh[+ev.key.slice(1)].userData.flash = 1;
        break;
      }
      case 'click': sfx('click'); break;
      case 'launch': sfx('launch'); launchAnim = 1; break;
      case 'foul': sfx('foul'); plungerKick = 0.4; break;
      case 'out': sfx('out'); break;
      case 'jam': sfx('nope'); sfx('out'); break;
      case 'pocket': sfx(ev.tulip ? 'tulip' : 'pocket'); flashPocket(ev.id); pendingTube.push({ id: ev.id, t: 0.55 }); if (ev.tulip) burst(60, bw(S.TULIP.x, S.TULIP.y, 0)); break;
      case 'tulip-open': sfx('open'); tulip.userData.flash = 1; break;
      case 'deco': {
        const m = B.deco(ev.kind);
        m.traverse((o) => { if (o.isMesh) o.castShadow = true; });
        m.userData.pop = 1; m.userData.spin = 0;
        decoMesh[ev.id] = m;
        setTimeout(() => sfx('deco'), 350);
        attachDeco(ev.id);
        break;
      }
      case 'stage': {
        sfx('stage');
        placedThisStage = false;
        burst(140, bw(0, 7, 0));
        S.pieces.forEach((p, i) => { if (p.stage === ev.stage) { attachPiece(i); pieceMesh[i].userData.pop = 1; pieceMesh[i].scale.setScalar(0.001); } });
        if (ev.stage === 2) cam.swoop = { t: 0, dur: 3.0, pos: V3(-4.5, 10.5, 6.5), look: V3(-8.4, 0.3, -4.6) };
        if (ev.stage === 3) { rise = 0.0001; const w = bw(S.WINDMILL.x, S.WINDMILL.y, 0); cam.swoop = { t: 0, dur: 3.4, pos: w.clone().add(V3(1.5, 7.5, 7.0)), look: w.clone().add(V3(0.3, 0, -0.6)) }; }
        break;
      }
      case 'finale': sfx('finale'); finaleT = 0.0001; burst(220, bw(0, 7, 0)); break;
      case 'load': loadAnim = { t: 0, from: railBalls[S.ballsLeft].getWorldPosition(V3()) }; break;
      case 'empty': break;
      default: break;
    }
  }
  const pendingTube = [];

  // ---------- reset ----------
  function resetAll() {
    S.reset();
    act = null;
    tubeBalls.forEach((arr, i) => { arr.forEach((m) => tubes.userData.tubes[i].remove(m)); arr.length = 0; });
    fallers.length = 0; pendingTube.length = 0;
    decoMesh.forEach((m) => m && m.parent && m.parent.remove(m));
    decoMesh.length = 0;
    S.pieces.forEach((p, i) => attachPiece(i));
    rise = 0; finaleT = 0; loadAnim = null; placedThisStage = false;
    for (const q of conf) q.life = 0;
    cam.swoop = null; cam.follow = 0;
    idleT = 0;
  }

  // ---------- per-frame sync ----------
  const tmpQ = new T.Quaternion(), tmpAx = V3();
  let clock = 0;
  function syncBall(dt) {
    const b = S.ball;
    const sp = ball.userData.sphere;
    ball.visible = b.state !== 'NONE' && b.state !== 'EMPTY';
    if (b.state === 'LOADED') {
      const pull = act && act.type === 'pull' ? act.ratio * 0.9 : 0;
      if (loadAnim) {
        loadAnim.t += dt * 2.2;
        const k = Math.min(1, loadAnim.t);
        const target = bw(K.LANE_U, K.PLUNGER_Y, K.BR);
        const w = loadAnim.from.clone().lerp(target, k);
        w.y += Math.sin(k * Math.PI) * 1.2;
        ball.position.copy(w.applyMatrix4(boardInv));
        if (k >= 1) loadAnim = null;
      } else ball.position.set(K.LANE_U, K.BR, -(K.PLUNGER_Y - pull));
    } else if (b.state === 'FLY') {
      const nx = b.x, ny = b.y;
      const dx = nx - (ball.userData.lx || nx), dy = ny - (ball.userData.ly || ny);
      ball.position.set(nx, K.BR, -ny);
      const dist = Math.hypot(dx, dy);
      if (dist > 1e-5) {
        tmpAx.set(-dy, 0, -dx).normalize();
        tmpQ.setFromAxisAngle(tmpAx, dist / K.BR);
        sp.quaternion.premultiply(tmpQ);
      }
    } else if (b.state === 'SINK') {
      const k = 1 - Math.max(0, b.wait) / 0.9;
      ball.position.set(b.x + (b.sx - b.x) * Math.min(1, k * 3), K.BR - Math.min(1, k * 1.6) * 0.62, -(b.y + (b.sy - b.y) * Math.min(1, k * 3)));
    } else if (b.state === 'GONE') {
      if (S.lastOutcome && S.lastOutcome.id === 'JAM') {
        // jammed: blink in place, then sink through the board
        const k = 1 - Math.max(0, b.wait) / 1.2;
        ball.visible = k > 0.7 || Math.floor(k * 14) % 2 === 0;
        ball.position.set(b.x, K.BR - Math.max(0, k - 0.7) * 1.6, -b.y);
      } else {
        const k = 1 - Math.max(0, b.wait) / 0.9;
        ball.position.set(b.x, K.BR - k * 0.7, -(b.y - k * 0.3));
      }
    }
    ball.userData.lx = b.x; ball.userData.ly = b.y;
  }

  function syncPieces(dt) {
    S.pieces.forEach((p, i) => {
      const m = pieceMesh[i];
      if (act && act.type === 'piece' && act.id === i && act.moved) return;
      const u = m.userData;
      if (p.where === 'board' && m.parent !== boardG) attachPiece(i);
      if (p.where === 'board' && (p.type === 'guide' || p.type === 'spring')) {
        const target = (S.DEFS[p.type].angles[p.ai] * Math.PI) / 180;
        m.rotation.y += (target - m.rotation.y) * Math.min(1, dt * 14);
      }
      if (p.type === 'wheel') m.userData.rotor.rotation.y = p.th;
      if (u.pop > 0) {
        u.pop = Math.max(0, u.pop - dt * 2.5);
        const base = p.where === 'board' ? 1 : TRAY_S;
        const s = base * (1 + Math.sin((1 - u.pop) * Math.PI) * 0.25);
        if (p.where !== 'locked') m.scale.setScalar(Math.max(0.001, u.pop > 0.75 && m.scale.x < 0.1 ? base * (1 - u.pop) * 4 : s));
      }
      if (u.flash > 0) {
        u.flash = Math.max(0, u.flash - dt * 4);
        if (m.userData.cap) m.userData.cap.emissiveIntensity = 0.1 + u.flash * 1.6;
        if (m.userData.pad) m.userData.pad.scale.z = 1 + u.flash * 1.5;
      }
    });
    board.userData.fixedBumpers.forEach((m) => {
      if (m.userData.flash > 0) { m.userData.flash = Math.max(0, m.userData.flash - dt * 4); m.userData.cap.emissiveIntensity = 0.1 + m.userData.flash * 1.6; }
    });
    // shelf pads glow where a piece waits
    shelf.userData.slots.forEach((s, i) => {
      const p = S.pieces[i];
      const locked = p.where === 'locked';
      s.lid.visible = locked; s.knobL.visible = locked;
      s.padM.emissiveIntensity = p.where === 'tray' ? 0.25 + 0.2 * Math.sin(clock * 3 + i) * (placedThisStage ? 0 : 1) : 0;
    });
  }

  function syncMachines(dt) {
    const w = S.windmill;
    if (rise > 0 && rise < 1) rise = Math.min(1, rise + dt * 0.7);
    const active = w.active;
    const rs = active ? (rise > 0 ? easeBack(rise) : 1) : 0.001;
    machines.forEach((m) => { m.visible = active; m.scale.set(1, Math.max(0.001, rs), 1); });
    lids.forEach((l) => { l.visible = !active || rise < 0.5; l.position.y = active ? -rise * 0.3 : 0; l.scale.setScalar(active ? Math.max(0.01, 1 - rise * 2) : 1); });
    windmill.userData.rotor.rotation.y = w.th;
    gears.forEach((g, i) => {
      g.rotation.y = S.GEARS[i].dir * w.th * 2.4;
      const lit = w.accum >= ((i + 1) / 4) * K.WIND_TH || S.tulip.state === 'OPEN';
      g.userData.lamp.emissiveIntensity += ((lit ? 3.2 : 0) - g.userData.lamp.emissiveIntensity) * Math.min(1, dt * 12);
    });
    tulip.userData.petals.forEach(({ pv, side }) => { pv.rotation.y = side < 0 ? S.tulip.ang : Math.PI - S.tulip.ang; });
    const tr = board.userData.pockets[4].userData.ring;
    tr.emissiveIntensity = S.tulip.state === 'OPEN' ? 0.6 + 0.5 * Math.sin(clock * 8) : 0.15;
    board.userData.pockets.forEach((pg) => {
      if (pg.userData.flash > 0) { pg.userData.flash = Math.max(0, pg.userData.flash - dt * 1.5); pg.userData.ring.emissiveIntensity = 0.15 + pg.userData.flash * 2; }
    });
    board.userData.pockets[4].visible = S.tulip.active;
  }
  function easeBack(t) { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }

  function syncHud(dt) {
    const cu = crown.userData;
    cu.stageLamps.forEach((m, i) => {
      const n = i + 1;
      let target = n < S.stage ? 1.4 : n === S.stage ? 0.9 + 0.6 * Math.sin(clock * 4) : 0;
      if (S.phase === 'FINALE') target = 0.8 + 0.8 * Math.sin(clock * 6 + i * 2);
      if (S.phase === 'EMPTY') target = n <= S.stage ? 0.25 : 0;
      m.emissiveIntensity += (target - m.emissiveIntensity) * Math.min(1, dt * 8);
    });
    const goal = S.STAGE_GOAL[S.stage];
    const prog = S.stage === 3 ? S.tulipStage : S.stageCount;
    cu.pips.forEach((m, i) => {
      const side = i < 4 ? 0 : 1, idx = i % 4;
      const show = idx < goal;
      m.color.setHex(show ? 0x334455 : 0x221a14);
      const lit = show && idx < prog;
      const target = S.phase === 'FINALE' ? 1.2 : lit ? 1.5 : show ? 0.08 : 0;
      m.emissiveIntensity += (target - m.emissiveIntensity) * Math.min(1, dt * 8);
      if (side) m.emissive.setHex(S.stage === 3 ? 0xff8a1a : 0x6fe3ff); else m.emissive.setHex(S.stage === 3 ? 0xff8a1a : 0x6fe3ff);
    });
    railBalls.forEach((b, i) => { b.visible = i < S.ballsLeft; });
    hud.replay.classList.toggle('pulse', S.phase === 'EMPTY' || S.phase === 'FINALE');
    // plunger and power lamps
    const pull = act && act.type === 'pull' ? act.ratio : 0;
    if (launchAnim > 0) launchAnim = Math.max(0, launchAnim - dt * 4);
    if (plungerKick > 0) plungerKick = Math.max(0, plungerKick - dt);
    const pz = pull * 0.9 - launchAnim * 0.25 + Math.sin(plungerKick * 40) * plungerKick * 0.15;
    const pu = plunger.userData;
    pu.slider.position.z = pz;
    pu.coil.position.z = pz;
    pu.coil.scale.z = (1.1 + pz) / 1.0;
    pu.knob.material.emissiveIntensity = S.ball.state === 'LOADED' ? 0.25 + 0.25 * Math.sin(clock * 5) + pull : 0.05;
    powerLamps.forEach((m, i) => { m.emissiveIntensity = pull * 10 > i ? 1.6 : S.ball.state === 'LOADED' ? 0.06 : 0; });
  }

  function syncDecos(dt) {
    decoMesh.forEach((m, i) => {
      if (!m) return;
      const u = m.userData;
      if (u.pop > 0) { u.pop = Math.max(0, u.pop - dt * 2); const s = S.decos[i].where === 'basket' ? 1.25 : 1; m.scale.setScalar(s * (1 - u.pop * 0.9 + Math.sin((1 - u.pop) * Math.PI) * 0.4 * u.pop)); }
      if (u.spin > 0) { u.spin = Math.max(0, u.spin - dt * 1.2); m.rotation.y = (1 - u.spin) * Math.PI * 4; }
      if (S.decos[i].where === 'frame' && S.phase === 'FINALE') m.rotation.y = Math.sin(clock * 3 + i) * 0.5;
    });
  }

  function syncTubes(dt) {
    for (let i = pendingTube.length - 1; i >= 0; i--) {
      pendingTube[i].t -= dt;
      if (pendingTube[i].t <= 0) { addTubeBall(pendingTube[i].id); pendingTube.splice(i, 1); }
    }
    for (let i = fallers.length - 1; i >= 0; i--) {
      const f = fallers[i];
      f.vy -= 30 * dt;
      f.m.position.y += f.vy * dt;
      if (f.m.position.y <= f.target.y) {
        f.m.position.y = f.target.y;
        if (f.bounces < 2 && Math.abs(f.vy) > 2) { f.vy = -f.vy * 0.3; f.bounces++; sfx('pin', 1); }
        else { fallers.splice(i, 1); }
      }
    }
  }

  function syncConfetti(dt) {
    let any = false;
    conf.forEach((q, i) => {
      if (q.life > 0) {
        any = true;
        q.life -= dt;
        q.v.y -= 2.5 * dt; q.v.multiplyScalar(1 - 0.9 * dt);
        q.p.addScaledVector(q.v, dt);
        q.p.x += Math.sin(clock * 3 + i) * dt * 0.6;
        q.r.addScaledVector(q.w, dt);
        if (q.p.y < 0.7) { q.p.y = 0.7; q.v.set(0, 0, 0); q.w.multiplyScalar(0.9); }
      }
      dummy.position.copy(q.life > 0 ? q.p : V3(0, -60, 0));
      dummy.rotation.set(q.r.x, q.r.y, q.r.z);
      dummy.updateMatrix();
      confetti.setMatrixAt(i, dummy.matrix);
    });
    confetti.instanceMatrix.needsUpdate = true;
    confetti.visible = any;
  }

  // ---------- idle finger ----------
  let fingerT = 0;
  function syncFinger(dt) {
    idleT += dt;
    let mode = null;
    const loaded = S.ball.state === 'LOADED' && S.phase !== 'EMPTY';
    const trayIdx = S.pieces.findIndex((p) => p.where === 'tray' && p.stage === S.stage);
    if (!act && !cam.swoop) {
      if (loaded && S.shots === 0 && idleT > 2) mode = 'pull';
      else if (trayIdx >= 0 && !placedThisStage && idleT > 3.5) mode = 'drag';
      else if (loaded && idleT > 7) mode = 'pull';
    }
    finger.visible = !!mode;
    if (!mode) { fingerT = 0; return; }
    fingerT += dt;
    const ph = (fingerT % 2.6) / 2.6;
    const fu = finger.userData;
    let from, to;
    if (mode === 'pull') {
      from = plunger.userData.knob.getWorldPosition(V3()).add(V3(0, 0.4, 0));
      to = from.clone().add(V3(0, 0, 1.6));
    } else {
      from = pieceMesh[trayIdx].getWorldPosition(V3()).add(V3(0, 0.3, 0));
      const goal = S.stage === 1 ? [-2.3, 7.9] : S.stage === 2 ? [-1.8, 9.6] : [-2.0, 6.6];
      to = bw(goal[0], goal[1], 0.4);
    }
    const k = ph < 0.2 ? 0 : ph > 0.8 ? 1 : (ph - 0.2) / 0.6;
    const e = k * k * (3 - 2 * k);
    finger.position.copy(from).lerp(to, e);
    finger.position.y += 0.3 + (ph < 0.2 ? (0.2 - ph) * 4 : 0);
    fu.ringM.opacity = ph < 0.2 ? ph * 4 : ph > 0.85 ? (1 - ph) * 6 : 0.8;
    fu.ring.scale.setScalar(1 + Math.sin(ph * Math.PI * 6) * 0.15);
  }

  // ---------- main loop ----------
  let manual = false;
  let last = performance.now();
  function update(dt) {
    clock += dt;
    const evs = act && act.type === 'pull' ? S.step(dt) : S.step(dt);
    for (const ev of evs) handle(ev);
    syncBall(dt);
    syncPieces(dt);
    syncMachines(dt);
    syncHud(dt);
    syncDecos(dt);
    syncTubes(dt);
    syncConfetti(dt);
    syncFinger(dt);
    updateDrag();
    updateCamera(dt);
    if (finaleT > 0) finaleT += dt;
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!manual) { update(dt); renderer.render(scene, camera); }
    requestAnimationFrame(frame);
  }
  update(0.016);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);

  // verification handle (read state, step the same update in fixed slices)
  window.__c247 = {
    S, camera, log: [],
    setManual(v) { manual = !!v; last = performance.now(); },
    advance(sec, step, noRender) { const h = step || 1 / 60; for (let t = 0; t < sec - 1e-9; t += h) update(h); if (!noRender) renderer.render(scene, camera); },
    render() { renderer.render(scene, camera); },
    knobScreen, pullSpan, toScreen: (u, v, h) => toScreen(bw(u, v, h || 0)),
    trayScreen: (i) => toScreen(pieceMesh[i].getWorldPosition(V3())),
    decoScreen: (i) => toScreen(decoMesh[i].getWorldPosition(V3()).add(V3(0, 0.4, 0))),
    camPos: () => camera.position.toArray().map((v) => +v.toFixed(3)),
    reset: resetAll,
  };
})();
