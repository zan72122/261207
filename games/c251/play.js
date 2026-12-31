// play.js — rules, input, camera, hints, sound and the six-hoodie progression for c251
//
// One drawstring per hoodie. Exposed lengths G.L / G.R, gathered tunnel fabric G.gL / G.gR.
//  pull side i by Δ (finger distance beyond the held length):   L_i += Δ,  g_i += μΔ,  L_j -= Δ(1-μ)
//  spread side i by Δ (finger moving away from the hood centre): g_i -= Δ', L_i -= Δ'   (Δ' = min(KΔ, g_i))
//  a side whose exposed length drops under LOST_MIN slips into the tunnel (LOST, needs the safety pin)
//  on every release judge():  |L-R|<=tol & gL+gR<=G_OK → KNOTTED,  |L-R|<=tol → ALIGNED_CRUMPLED,
//                             short side unchanged → STILL_SHORT, short side flipped → REVERSED,
//                             was even before the touch → SHIFTED
(function () {
  'use strict';
  const V3 = THREE.Vector3;
  const TAU = Math.PI * 2;
  const QS = new URLSearchParams(location.search);
  const TEST = QS.has('test');

  const LOST_MIN = 0.05;   // exposed length under which the end slips into the eyelet
  const G_OK = 0.09;       // total gathered fabric allowed when tying
  const G_MAX = 0.55;      // fabric one side of the tunnel can gather
  const K_SPREAD = 1.25;   // gathered fabric released per unit of outward finger travel

  // stage 0: small, one hand. stage 1: big, needs a second hand to hold. stage 2: hood shrunk/gathered from the start
  const SPECS = [
    { stage: 0, size: 'S', body: 0xff7b6e, lining: 0xffdcd2, str: 0xfdfcf6, L: 0.2, R: 0.6, gL: 0, gR: 0, mu: 0.1, muHold: 0.1 },
    { stage: 0, size: 'S', body: 0xf2bf3a, lining: 0xfff0c2, str: 0x3d6fd6, L: 0.62, R: 0.22, gL: 0, gR: 0, mu: 0.1, muHold: 0.1 },
    { stage: 1, size: 'B', body: 0x3f5c9e, lining: 0xc9d6f2, str: 0xffd24a, L: 0.3, R: 0.92, gL: 0, gR: 0, mu: 0.62, muHold: 0.05 },
    { stage: 1, size: 'B', body: 0x46a777, lining: 0xc9f0d8, str: 0xff7096, L: 0.95, R: 0.33, gL: 0, gR: 0, mu: 0.62, muHold: 0.05 },
    { stage: 2, size: 'S', body: 0xef93bb, lining: 0xffe1ee, str: 0x6c4bd1, L: 0.53, R: 0.5, gL: 0.34, gR: 0.04, mu: 0.12, muHold: 0.12 },
    { stage: 2, size: 'B', body: 0x8b9099, lining: 0xe3e6ea, str: 0xff9636, L: 0.7, R: 0.72, gL: 0.08, gR: 0.42, mu: 0.5, muHold: 0.05 },
  ];

  // ---------------- scene objects ----------------
  const scene = W.scene, camera = W.camera, canvas = W.renderer.domElement;
  const kid = W.makeKid();
  scene.add(kid.root);
  let hoodies = [], hanging = [];
  const keepsakes = new THREE.Group(); scene.add(keepsakes); // flying things
  const pin = H.makePin(); pin.visible = false; scene.add(pin);
  const ghosts = [H.makeMitten(0xffffff), H.makeMitten(0xffffff)];
  const fingers = [H.makeMitten(0xffd3b0), H.makeMitten(0xffd3b0)];
  [...ghosts, ...fingers].forEach((m) => { m.visible = false; scene.add(m); });
  fingers.forEach((f) => { f.userData.mat.opacity = 0.85; });
  // level bar shown while pulling: the height of the other tip
  const barMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 8), barMat);
  bar.rotation.z = Math.PI / 2; bar.visible = false; bar.renderOrder = 5; kid.body.add(bar);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xc6ff4a, transparent: true, opacity: 0.9, depthWrite: false });
  const rings = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 8, 24), ringMat); r.visible = false; r.renderOrder = 6; kid.body.add(r); return r; });
  // puff for changing clothes
  const puffMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, roughness: 1, depthWrite: false });
  const puffs = Array.from({ length: 10 }, () => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), puffMat); p.visible = false; scene.add(p); return p; });
  // confetti for the finale
  const CONF = 140;
  const confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.004, 0.024), new THREE.MeshStandardMaterial({ roughness: 0.6 }), CONF);
  confetti.visible = false; scene.add(confetti);
  const confData = Array.from({ length: CONF }, (_, i) => ({ p: new V3(), v: new V3(), r: new V3(Math.random() * 6, Math.random() * 6, 0), w: 2 + Math.random() * 4 }));
  const confCols = [0xff7b6e, 0xf2bf3a, 0x3f5c9e, 0x46a777, 0xef93bb, 0xff9636, 0xffffff];
  for (let i = 0; i < CONF; i++) confetti.setColorAt(i, new THREE.Color(confCols[i % confCols.length]));

  // ---------------- state ----------------
  const G = {
    idx: 0, phase: 'intro', phaseT: 0, t: 0, idle: 0,
    L: 0, R: 0, gL: 0, gR: 0, lost: { L: false, R: false }, lumpU: null, lumpFrom: 0, lumpTo: 0,
    shortAtDown: null, lastResult: null, log: [], retries: 0, knotT: 0, shot: 'wide', finished: 0,
    lean: 0, pitch: 0, jump: 0, look: 0, armUp: 0, tilt: 0, walk: 0, walkPhase: 0, faceT: 0,
    alignedFlash: 0, flights: [], hint: null, hintT: 0, hoodsMade: 0, knotsMade: 0, folded: 0,
  };
  const spec = () => SPECS[G.idx];
  const hood = () => hoodies[G.idx];
  const size = () => H.SIZES[spec().size];
  const other = (s) => (s === 'L' ? 'R' : 'L');

  function buildAll() {
    hoodies.forEach((h) => { if (h.group.parent) h.takeOff(kid); });
    hanging.forEach((h) => W.rack.remove(h));
    keepsakes.clear();
    [W.shelf, W.bench].forEach((g) => g.children.filter((c) => c.userData.keepsake).forEach((c) => g.remove(c)));
    scene.children.filter((c) => c.userData.keepsake).forEach((c) => scene.remove(c));
    hoodies = SPECS.map((s, i) => new H.Hoodie(s, i));
    hanging = SPECS.map((s, i) => { const h = H.makeHanging(s); h.position.copy(W.rackSlot(i)); W.rack.add(h); return h; });
  }

  function loadHoodie(i) {
    G.idx = i;
    const s = SPECS[i];
    G.L = s.L; G.R = s.R; G.gL = s.gL; G.gR = s.gR;
    G.lost = { L: false, R: false }; G.lumpU = null; G.knotT = 0;
    G.lastResult = null;
    hoodies[i].wear(kid);
    hanging[i].visible = false;
  }

  function restart() {
    ptrs.clear();
    buildAll();
    Object.assign(G, { phase: 'intro', phaseT: 0, idle: 0, retries: 0, finished: 0, flights: [], hint: null, log: [], hoodsMade: 0, knotsMade: 0, folded: 0, shot: 'wide', jump: 0, jumpV: 0, swapped: false, lean: 0, pitch: 0, look: 0, armUp: 0 });
    kid.root.position.set(0, 0, 0); kid.root.rotation.y = 0;
    pin.visible = false; confetti.visible = false;
    loadHoodie(0);
    kid.setFace('smile');
    camPos.set(0.2, 1.8, 5.7); camTgt.set(0, 1.05, -0.6);
  }

  // ---------------- rules ----------------
  function applyPull(side, d) {
    if (d <= 0 || G.lost.L || G.lost.R) return;
    const o = other(side), s = spec();
    const held = holdActive();
    const otherHeld = [...ptrs.values()].some((p) => p.kind === 'string' && p.side === o);
    const mu = held ? s.muHold : s.mu;
    const gk = 'g' + side;
    if (otherHeld) {
      // both ends held: all of the pull gathers the tunnel (the hood cinches)
      const dg = Math.min(d, G_MAX - G[gk]);
      G[gk] += dg; G[side] += dg;
      return dg;
    }
    const dg = Math.min(mu * d, Math.max(0, G_MAX - G[gk]));
    G[side] += d;
    G[gk] += dg;
    G[o] -= d - dg;
    if (G[o] < LOST_MIN) loseString(o);
    return d;
  }
  function applySpread(side, amount) {
    if (amount <= 0 || G.lost.L || G.lost.R) return 0;
    const gk = 'g' + side;
    const dg = Math.min(amount, G[gk]);
    if (dg <= 0) return 0;
    G[gk] -= dg;
    G[side] -= dg;
    if (G[side] < LOST_MIN) loseString(side);
    return dg;
  }
  function shortSide() { const s = G.L - G.R; return Math.abs(s) <= size().tol ? null : s < 0 ? 'L' : 'R'; }

  // The release judgement — evaluated directly from the lengths the finger produced.
  function judge() {
    if (G.lost.L || G.lost.R) return 'LOST';
    const s = G.L - G.R, tol = size().tol, gSum = G.gL + G.gR;
    if (Math.abs(s) <= tol) return gSum <= G_OK ? 'KNOTTED' : 'ALIGNED_CRUMPLED';
    const shortNow = s < 0 ? 'L' : 'R';
    if (G.shortAtDown === null) return 'SHIFTED';
    return shortNow === G.shortAtDown ? 'STILL_SHORT' : 'REVERSED';
  }
  function settle(kind, input) {
    const res = judge();
    G.lastResult = res;
    G.log.push({ hoodie: G.idx, kind, input, result: res, L: +G.L.toFixed(4), R: +G.R.toFixed(4), gL: +G.gL.toFixed(4), gR: +G.gR.toFixed(4) });
    if (res === 'KNOTTED' || res === 'ALIGNED_CRUMPLED') {
      const m = (G.L + G.R) / 2; G.L = G.R = m; // the strings snap to the same length
      G.alignedFlash = 1;
      sfx.snap();
    }
    if (res === 'KNOTTED') { setPhase('knot'); kid.setFace('smile'); }
    else if (res === 'ALIGNED_CRUMPLED') { kid.setFace('squint'); }
    else if (res === 'REVERSED' || res === 'SHIFTED') { kid.setFace('o'); G.faceT = 1.1; sfx.boing(); G.look = shortSide() === 'L' ? -1 : 1; }
    else if (res === 'STILL_SHORT') { G.look = shortSide() === 'L' ? -1 : 1; }
    return res;
  }

  function loseString(side) {
    if (G.lost.L || G.lost.R) return;
    G.lost[side] = true;
    G[side] = 0;
    const u0 = -Math.PI / 2 + (side === 'L' ? -1 : 1) * size().eyeU;
    G.lumpFrom = u0; G.lumpTo = side === 'L' ? Math.PI * 0.82 : Math.PI * 0.18; G.lumpU = u0;
    for (const [id, p] of ptrs) if (p.kind === 'string') ptrs.delete(id);
    setPhase('lost');
    kid.setFace('sad');
    sfx.shoop();
    G.lastResult = 'LOST';
    G.log.push({ hoodie: G.idx, kind: 'lost', result: 'LOST', side, L: +G.L.toFixed(4), R: +G.R.toFixed(4) });
  }
  function rethread() {
    setPhase('rethread');
    sfx.pin();
    G.retries++;
  }

  function setPhase(p) { G.phase = p; G.phaseT = 0; G.hint = null; G.idle = 0; }

  // ---------------- input ----------------
  const ptrs = new Map();
  const plane = new THREE.Plane();
  const tmp = new V3();
  function camDir() { return camera.getWorldDirection(new V3()); }
  function fingerLocal(cx, cy, anchorWorld) {
    plane.setFromNormalAndCoplanarPoint(camDir().negate(), anchorWorld);
    const w = W.rayToPlane(cx, cy, plane, new V3());
    if (!w) return null;
    return kid.body.worldToLocal(w);
  }
  const toWorld = (v) => kid.body.localToWorld(v.clone());
  function holdActive() { for (const p of ptrs.values()) if (p.kind === 'hood' || p.kind === 'hold') return true; return false; }

  function pickString(cx, cy) {
    let best = null, bd = 1e9;
    ['L', 'R'].forEach((side) => {
      if (G.lost[side] || [...ptrs.values()].some((p) => p.kind === 'string' && p.side === side)) return;
      const pts = hood().stringPoints(side);
      const n = pts.length;
      for (let i = Math.floor(n * 0.15); i < n; i++) {
        const sp = W.toScreen(toWorld(pts[i]));
        const d = Math.hypot(sp.x - cx, sp.y - cy) - (i === n - 1 ? 18 : 0);
        if (d < bd) { bd = d; best = { side, i, n }; }
      }
    });
    return bd < 46 ? best : null;
  }
  function hoodScreen() {
    const h = hood();
    const c = W.toScreen(toWorld(h.hc));
    const e = W.toScreen(toWorld(h.hc.clone().add(new V3(h.sz.rh, 0, 0))));
    return { x: c.x, y: c.y, r: Math.abs(e.x - c.x) };
  }
  function torsoScreen() {
    const h = hood(), sz = h.sz;
    const a = W.toScreen(toWorld(new V3(-0.3 * sz.xs, 0.98, 0.25)));
    const b = W.toScreen(toWorld(new V3(0.3 * sz.xs, sz.hem, 0.25)));
    return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y) };
  }

  function onDown(e) {
    e.preventDefault();
    sfx.init();
    G.idle = 0; G.hint = null;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* synthetic */ }
    kid.root.updateMatrixWorld(true); camera.updateMatrixWorld();
    const cx = e.clientX, cy = e.clientY;
    if (G.phase === 'lost') {
      const ps = W.toScreen(pin.getWorldPosition(new V3()));
      const hs = hoodScreen();
      if (Math.hypot(ps.x - cx, ps.y - cy) < 70 || Math.hypot(hs.x - cx, hs.y - cy) < hs.r * 0.6) { ptrs.set(e.pointerId, { kind: 'pin' }); rethread(); }
      return;
    }
    if (G.phase === 'finale') { G.jump = 0.0001; G.jumpV = 2.2; sfx.pop(); ptrs.set(e.pointerId, { kind: 'none' }); return; }
    if (G.phase !== 'play' && G.phase !== 'intro') { ptrs.set(e.pointerId, { kind: 'none' }); return; }
    if (G.phase === 'intro') setPhase('play');
    const pick = pickString(cx, cy);
    if (pick) {
      const h = hood();
      const L = G[pick.side];
      const l = (L * pick.i) / (pick.n - 1);
      const anchor = toWorld(h.stringPoints(pick.side)[pick.i]);
      const F = fingerLocal(cx, cy, anchor);
      ptrs.set(e.pointerId, { kind: 'string', side: pick.side, l, F, anchor, x0: cx, y0: cy, pulled: 0, Lstart: L });
      G.shortAtDown = shortSide();
      sfx.pick();
      return;
    }
    const hs = hoodScreen();
    const dh = Math.hypot(hs.x - cx, hs.y - cy);
    if (dh < hs.r * 1.2) {
      const h = hood();
      const F = fingerLocal(cx, cy, toWorld(h.hc.clone().add(new V3(0, 0, h.sz.rh * 0.8))));
      const side = F.x < h.hc.x ? 'L' : 'R';
      const r = Math.hypot(F.x - h.hc.x, F.y - h.hc.y);
      ptrs.set(e.pointerId, { kind: 'hood', side, prevR: r, F, spread: 0, x0: cx, y0: cy });
      G.shortAtDown = shortSide();
      return;
    }
    const ts = torsoScreen();
    if (cx > ts.x0 && cx < ts.x1 && cy > ts.y0 && cy < ts.y1) {
      const F = fingerLocal(cx, cy, toWorld(new V3(0, 0.75, 0.3)));
      ptrs.set(e.pointerId, { kind: 'hold', F });
      return;
    }
    ptrs.set(e.pointerId, { kind: 'none' });
  }

  function onMove(e) {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    e.preventDefault();
    G.idle = 0;
    kid.root.updateMatrixWorld(true); camera.updateMatrixWorld();
    const cx = e.clientX, cy = e.clientY;
    if (p.kind === 'string') {
      const h = hood();
      const F = fingerLocal(cx, cy, p.anchor);
      if (!F) return;
      p.F = F;
      const D = h.eye[p.side].distanceTo(F);
      if (D > p.l) {
        const d = D - p.l;
        const got = applyPull(p.side, d) || 0;
        p.l += got;
        p.pulled += got;
        if (got > 0.004) sfx.zip(got);
        if (G.phase === 'lost') {
          Object.assign(G.log[G.log.length - 1], { kind: 'pull', input: { side: p.side, x0: p.x0, y0: p.y0, x1: cx, y1: cy, pulled: +p.pulled.toFixed(4), Lstart: +p.Lstart.toFixed(4) } });
        }
      }
    } else if (p.kind === 'hood') {
      const h = hood();
      const F = fingerLocal(cx, cy, toWorld(h.hc.clone().add(new V3(0, 0, h.sz.rh * 0.8))));
      if (!F) return;
      p.F = F;
      const r = Math.hypot(F.x - h.hc.x, F.y - h.hc.y);
      const dr = r - p.prevR;
      p.prevR = r;
      if (dr > 0 && G.phase === 'play') {
        const got = applySpread(p.side, dr * K_SPREAD);
        p.spread += got;
        if (got > 0.003) sfx.swish(got);
      }
    } else if (p.kind === 'hold') {
      const F = fingerLocal(cx, cy, toWorld(new V3(0, 0.75, 0.3)));
      if (F) p.F = F;
    }
  }

  function onUp(e) {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    ptrs.delete(e.pointerId);
    if (G.phase !== 'play') return;
    if (p.kind === 'string') {
      settle('pull', { side: p.side, x0: p.x0, y0: p.y0, x1: e.clientX, y1: e.clientY, pulled: +p.pulled.toFixed(4), Lstart: +p.Lstart.toFixed(4) });
    } else if (p.kind === 'hood' && p.spread > 0) {
      settle('spread', { side: p.side, x0: p.x0, y0: p.y0, x1: e.clientX, y1: e.clientY, spread: +p.spread.toFixed(4) });
    }
  }
  canvas.addEventListener('pointerdown', onDown, { passive: false });
  window.addEventListener('pointermove', onMove, { passive: false });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.getElementById('again').addEventListener('click', () => { sfx.init(); restart(); });
  const muteBtn = document.getElementById('mute');
  muteBtn.addEventListener('click', () => { sfx.init(); sfx.setMuted(!sfx.muted); muteBtn.classList.toggle('off', sfx.muted); });

  // ---------------- sound (synthesised) ----------------
  const sfx = (() => {
    let ctx = null, master = null, nbuf = null, lastZip = 0;
    const o = { muted: false };
    o.init = () => {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      ctx = new C(); master = ctx.createGain(); master.gain.value = o.muted ? 0 : 0.55; master.connect(ctx.destination);
      nbuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    };
    o.setMuted = (m) => { o.muted = m; if (master) master.gain.value = m ? 0 : 0.55; };
    function tone(f0, f1, dur, type, vol, delay) {
      if (!ctx) return; const t = ctx.currentTime + (delay || 0);
      const os = ctx.createOscillator(), g = ctx.createGain();
      os.type = type || 'sine'; os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      os.connect(g); g.connect(master); os.start(t); os.stop(t + dur + 0.02);
    }
    function noise(dur, f0, f1, q, vol, delay) {
      if (!ctx) return; const t = ctx.currentTime + (delay || 0);
      const s = ctx.createBufferSource(); s.buffer = nbuf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
    }
    o.zip = (d) => { if (!ctx || ctx.currentTime - lastZip < 0.035) return; lastZip = ctx.currentTime; noise(0.05, 2600 + Math.random() * 900, 1800, 4, Math.min(0.25, 0.06 + d * 4)); };
    o.swish = (d) => { if (!ctx || ctx.currentTime - lastZip < 0.05) return; lastZip = ctx.currentTime; noise(0.12, 700, 1400, 1.2, Math.min(0.2, 0.05 + d * 3)); };
    o.pick = () => tone(660, 720, 0.06, 'triangle', 0.12);
    o.snap = () => { tone(880, 880, 0.09, 'triangle', 0.3); tone(1320, 1320, 0.14, 'triangle', 0.24, 0.07); };
    o.boing = () => tone(330, 120, 0.38, 'sine', 0.32);
    o.shoop = () => { noise(0.45, 2400, 300, 2, 0.3); tone(700, 90, 0.5, 'triangle', 0.12); };
    o.pin = () => { tone(1500, 1500, 0.12, 'sine', 0.22); tone(1900, 1900, 0.16, 'sine', 0.18, 0.1); };
    o.pop = () => tone(500, 900, 0.08, 'sine', 0.25);
    o.knot = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.22, i * 0.09));
    o.step = () => tone(150, 90, 0.06, 'sine', 0.1);
    o.fanfare = () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.3, 'triangle', 0.2, i * 0.12));
    return o;
  })();

  // ---------------- flights of keepsakes ----------------
  function fly(obj, fromW, toParent, toLocal, dur, s0, s1, onEnd) {
    obj.position.copy(fromW); obj.scale.setScalar(s0);
    obj.userData.keepsake = true;
    scene.add(obj);
    const toW = toParent.localToWorld(toLocal.clone());
    const ctrl = fromW.clone().lerp(toW, 0.5); ctrl.y = Math.max(fromW.y, toW.y) + 0.9;
    G.flights.push({ obj, from: fromW.clone(), to: toW, ctrl, t: 0, dur, s0, s1, toParent, toLocal, onEnd });
  }
  function updateFlights(dt) {
    G.flights = G.flights.filter((f) => {
      f.t = Math.min(1, f.t + dt / f.dur);
      const e = f.t < 0.5 ? 2 * f.t * f.t : 1 - Math.pow(-2 * f.t + 2, 2) / 2;
      const a = f.from.clone().multiplyScalar((1 - e) * (1 - e)).addScaledVector(f.ctrl, 2 * e * (1 - e)).addScaledVector(f.to, e * e);
      f.obj.position.copy(a);
      f.obj.scale.setScalar(f.s0 + (f.s1 - f.s0) * e);
      f.obj.rotation.y = Math.sin(e * Math.PI) * 1.2;
      if (f.t >= 1) {
        f.obj.rotation.y = 0;
        f.toParent.attach(f.obj);
        f.obj.position.copy(f.toLocal);
        if (f.onEnd) f.onEnd(f.obj);
        return false;
      }
      return true;
    });
  }

  // ---------------- hints (wordless mittens) ----------------
  function chooseHint() {
    if (G.phase === 'lost') return { type: 'pin' };
    if (G.phase !== 'play') return null;
    const s = spec(), gSum = G.gL + G.gR, d = G.L - G.R;
    const aligned = Math.abs(d) <= size().tol;
    if ((aligned && gSum > G_OK) || gSum > G_OK + 0.05) return { type: 'spread', side: G.gL >= G.gR ? 'L' : 'R' };
    if (aligned) return null;
    const side = d < 0 ? 'L' : 'R';
    const two = s.mu > 0.3;
    const mu = two ? s.muHold : s.mu;
    return { type: two ? 'holdpull' : 'pull', side, dist: Math.min(0.42, Math.max(0.1, Math.abs(d) / (2 - mu))) };
  }
  function hintDelay() {
    const firstOfStage = G.idx === 0 || SPECS[G.idx - 1].stage !== spec().stage;
    if (G.phase === 'lost') return 1.6;
    return firstOfStage && G.log.filter((l) => l.hoodie === G.idx).length === 0 ? 1.0 : 5.0;
  }
  function updateHints(dt) {
    ghosts.forEach((g) => (g.visible = false));
    if (ptrs.size > 0) { G.hint = null; return; }
    if (!G.hint) {
      if (G.idle > hintDelay()) { G.hint = chooseHint(); G.hintT = 0; }
      if (!G.hint) return;
    }
    G.hintT += dt;
    const per = 2.3;
    const p = (G.hintT % per) / per;
    const h = hood(), hint = G.hint;
    const fade = Math.min(1, p * 6) * Math.min(1, (1 - p) * 6);
    const show = (g, local, press) => {
      g.visible = true;
      g.position.copy(toWorld(local)).add(camDir().multiplyScalar(-0.12));
      g.quaternion.copy(camera.quaternion);
      g.scale.setScalar(1 - press * 0.18);
      g.userData.mat.opacity = 0.62 * fade;
    };
    if (hint.type === 'pull' || hint.type === 'holdpull') {
      const tip = h.tipLocal(hint.side);
      const k = p < 0.25 ? 0 : Math.min(1, (p - 0.25) / 0.5);
      const e = k * k * (3 - 2 * k);
      const dir = new V3(hint.side === 'L' ? -0.25 : 0.25, -1, 0.15).normalize();
      show(ghosts[0], tip.clone().addScaledVector(dir, hint.dist * e), p > 0.18 ? 1 : 0);
      if (hint.type === 'holdpull') {
        const u = hint.side === 'L' ? 0.15 : Math.PI - 0.15;
        const q = h.hoodPoint(u, 0.12, G.gL, G.gR, new V3());
        show(ghosts[1], q.add(new V3(0, 0, 0.06)), p > 0.08 ? 1 : 0);
      }
    } else if (hint.type === 'spread') {
      const sg = hint.side === 'L' ? -1 : 1;
      const k = (p * 2) % 1;
      const e = Math.min(1, Math.max(0, (k - 0.15) / 0.6));
      const q = h.hoodPoint(hint.side === 'L' ? Math.PI : 0, 0, G.gL, G.gR, new V3());
      q.x -= sg * 0.05;
      show(ghosts[0], q.add(new V3(sg * 0.24 * e, 0.04 * e, 0.06)), k > 0.1 && k < 0.8 ? 1 : 0);
    } else if (hint.type === 'pin') {
      ghosts[0].visible = true;
      const pw = pin.getWorldPosition(new V3());
      const tap = Math.abs(Math.sin(p * Math.PI * 4));
      ghosts[0].position.copy(pw).add(new V3(0.05, -0.02 + tap * 0.05, 0.12));
      ghosts[0].quaternion.copy(camera.quaternion);
      ghosts[0].scale.setScalar(1 - (1 - tap) * 0.15);
      ghosts[0].userData.mat.opacity = 0.62 * fade;
    }
  }

  // ---------------- camera ----------------
  const camPos = new V3(0.2, 1.8, 5.7), camTgt = new V3(0, 1.05, -0.6);
  function desiredShot(out, tgt) {
    const kp = kid.root.position, t = G.t;
    if (G.shot === 'wide') { out.set(0.2 + Math.sin(t * 0.3) * 0.1, 1.8, 5.7); tgt.set(0, 1.05, -0.6); }
    else if (G.shot === 'close') {
      const c = size().cam;
      const crumpled = G.gL + G.gR > G_OK && G.phase === 'play';
      const lift = G.phase === 'lost' ? 0.12 : crumpled ? 0.12 : 0;
      tgt.set(kp.x, c.y + lift, kp.z);
      out.set(kp.x + Math.sin(t * 0.35) * 0.08, c.y + lift + 0.16, kp.z + c.dist - lift * 0.9);
    } else if (G.shot === 'follow') { tgt.set(kp.x * 0.8, 0.85, kp.z * 0.6); out.set(kp.x * 0.6 + 0.6, 1.5, kp.z + 3.9); }
    else if (G.shot === 'gallery') { tgt.set(0.35, 1.75, -2.2); out.set(0.1, 1.75, 4.5); }
    else if (G.shot === 'finale') {
      const a = Math.sin(t * 0.25) * 0.55;
      tgt.set(0, 1.25, -1.0); out.set(Math.sin(a) * 5.4, 1.9 + Math.sin(t * 0.4) * 0.15, -1.0 + Math.cos(a) * 5.4);
    }
  }
  const wantPos = new V3(), wantTgt = new V3();
  function updateCamera(dt) {
    if (ptrs.size > 0 && G.phase === 'play') return; // hold still under the fingers
    desiredShot(wantPos, wantTgt);
    const k = 1 - Math.exp(-dt * (G.shot === 'close' ? 2.6 : 1.8));
    camPos.lerp(wantPos, k); camTgt.lerp(wantTgt, k);
    camera.position.copy(camPos); camera.lookAt(camTgt);
  }

  // ---------------- main update ----------------
  const RACK_SPOT = new V3(-1.75, 0, -0.55);
  function walkTo(dt, target, speed) {
    const p = kid.root.position;
    const d = target.clone().sub(p); d.y = 0;
    const dist = d.length();
    if (dist < 0.02) { G.walk += (0 - G.walk) * Math.min(1, dt * 8); return true; }
    const step = Math.min(dist, speed * dt);
    p.addScaledVector(d.normalize(), step);
    const ang = Math.atan2(d.x, d.z);
    let dr = ang - kid.root.rotation.y; while (dr > Math.PI) dr -= TAU; while (dr < -Math.PI) dr += TAU;
    kid.root.rotation.y += dr * Math.min(1, dt * 8);
    G.walk += (1 - G.walk) * Math.min(1, dt * 6);
    const prev = G.walkPhase; G.walkPhase += dt * 9;
    if (Math.floor(prev / Math.PI) !== Math.floor(G.walkPhase / Math.PI)) sfx.step();
    return false;
  }
  function faceFront(dt) {
    let dr = 0 - kid.root.rotation.y; while (dr > Math.PI) dr -= TAU; while (dr < -Math.PI) dr += TAU;
    kid.root.rotation.y += dr * Math.min(1, dt * 6);
    return Math.abs(dr) < 0.03;
  }
  function puff(at) {
    puffs.forEach((p, i) => {
      p.visible = true;
      p.userData = { t: 0, v: new V3(Math.cos(i * 0.63) * 0.6, 0.4 + (i % 3) * 0.25, Math.sin(i * 0.63) * 0.6) };
      p.position.copy(at).add(new V3(0, 0.6 + (i % 4) * 0.15, 0));
    });
  }

  function update(dt) {
    G.t += dt; G.phaseT += dt; G.idle += dt;
    const s = spec();
    if (G.faceT > 0) { G.faceT -= dt; if (G.faceT <= 0 && kid.face === 'o') kid.setFace('smile'); }

    switch (G.phase) {
      case 'intro':
        G.shot = G.phaseT < 1.2 ? 'wide' : 'close';
        if (G.phaseT > 2.2) setPhase('play');
        break;
      case 'play': {
        G.shot = 'close';
        const gSum = G.gL + G.gR;
        if (kid.face !== 'o') kid.setFace(gSum > 0.25 ? 'squint' : 'smile');
        break;
      }
      case 'lost':
        G.shot = 'close';
        G.lumpU = G.lumpFrom + (G.lumpTo - G.lumpFrom) * Math.min(1, G.phaseT / 0.9);
        break;
      case 'rethread': {
        const k = Math.min(1, G.phaseT / 1.3);
        G.lumpU = G.lumpTo + (G.lumpFrom - G.lumpTo) * k;
        if (k >= 1) {
          G.L = s.L; G.R = s.R; G.gL = s.gL; G.gR = s.gR;
          G.lost = { L: false, R: false }; G.lumpU = null;
          kid.setFace('smile');
          setPhase('play');
        }
        break;
      }
      case 'knot':
        G.knotT = Math.min(1, G.phaseT / 0.9);
        if (G.phaseT < 0.05) sfx.knot();
        if (G.phaseT > 0.35 && G.phaseT < 0.4 && !G.jumpV) { G.jumpV = 1.6; G.jump = 0.0001; }
        if (G.phaseT > 1.15) {
          // keepsakes: a knot for the garland, the spread hood's shape for the shelf
          const h = hood(), i = G.idx;
          const knot = H.makeKnot(s);
          const from = toWorld(h.tipLocal('L').lerp(h.tipLocal('R'), 0.5));
          fly(knot, from, scene, W.garlandSlot(i).add(new V3(0, -0.1, 0.03)), 1.5, 1, 1, () => { G.knotsMade++; });
          const snap = h.snapshotHood();
          fly(snap, toWorld(h.hc), W.shelf, W.shelfSlot(i), 1.7, 1, 0.42, (o) => { o.rotation.y = -0.55; G.hoodsMade++; });
          setPhase('gallery');
        }
        break;
      case 'gallery':
        G.shot = 'gallery';
        if (G.phaseT > 2.1) {
          if (G.idx + 1 >= SPECS.length) { G.finished++; setPhase('finale'); startConfetti(); sfx.fanfare(); } // the last one stays on
          else setPhase('walkOut');
        }
        break;
      case 'walkOut':
        G.shot = 'follow';
        if (walkTo(dt, RACK_SPOT, 1.5) && G.phaseT > 0.3) {
          setPhase('swap');
          puff(kid.root.position);
          sfx.pop();
        }
        break;
      case 'swap':
        G.shot = 'follow';
        if (G.phaseT > 0.25 && !G.swapped) {
          G.swapped = true;
          const done = hood();
          done.takeOff(kid);
          const f = H.makeFolded(s);
          const n = G.folded;
          fly(f, toWorld(new V3(0, 0.7, 0.2)), W.bench, W.stackSlot(n), 1.3, 1, 1, () => {});
          G.folded++;
          G.finished++;
          if (G.idx + 1 < SPECS.length) loadHoodie(G.idx + 1);
        }
        if (G.phaseT > 0.7) { G.swapped = false; setPhase('walkIn'); }
        break;
      case 'walkIn':
        G.shot = 'follow';
        if (walkTo(dt, new V3(0, 0, 0), 1.5) && faceFront(dt)) { setPhase('play'); G.shot = 'close'; }
        break;
      case 'finale':
        G.shot = 'finale';
        G.armUp = 0.9 + Math.sin(G.t * 6) * 0.35;
        kid.setFace('smile');
        break;
    }

    // child body language
    let leanT = 0, pitchT = 0;
    for (const p of ptrs.values()) {
      if (p.kind === 'string' && !holdActive() && s.mu > 0.3 && p.F) {
        const e = hood().eye[p.side];
        leanT += Math.max(-0.16, Math.min(0.16, (p.F.x - e.x) * 0.5));
        pitchT += Math.min(0.12, Math.max(0, e.y - p.F.y) * 0.18);
      }
    }
    G.lean += (leanT - G.lean) * Math.min(1, dt * 6);
    G.pitch += (pitchT - G.pitch) * Math.min(1, dt * 6);
    if (G.phase !== 'finale') G.armUp += (0 - G.armUp) * Math.min(1, dt * 5);
    G.look *= Math.exp(-dt * 0.8);
    if (G.jumpV) {
      G.jump += G.jumpV * dt; G.jumpV -= 9.8 * dt;
      if (G.jump <= 0) { G.jump = 0; G.jumpV = 0; }
    }
    G.tilt = (G.gL - G.gR) * 0.25;
    if (G.phase !== 'walkOut' && G.phase !== 'walkIn') { G.walk += (0 - G.walk) * Math.min(1, dt * 8); }
    kid.animate(G.t, dt, { walk: G.walk, walkPhase: G.walkPhase, lean: G.lean, pitch: G.pitch, jump: G.jump, lookX: G.look, armUp: G.armUp, tilt: G.tilt });
    kid.root.updateMatrixWorld(true);

    // hoodie render
    const h = hood();
    if (h.group.parent) {
      const grab = { L: null, R: null };
      for (const p of ptrs.values()) if (p.kind === 'string' && p.F) grab[p.side] = { F: p.F, l: p.l };
      h.render(dt, { L: G.L, R: G.R, gL: G.gL, gR: G.gR, grab, lost: G.lost, t: G.t, knot: G.knotT, lumpU: G.lumpU });
    }

    // level bar and alignment rings
    G.alignedFlash = Math.max(0, G.alignedFlash - dt * 1.2);
    const pulling = [...ptrs.values()].find((p) => p.kind === 'string');
    const aligned = Math.abs(G.L - G.R) <= size().tol && !G.lost.L && !G.lost.R;
    if ((pulling || G.alignedFlash > 0) && h.group.parent && (G.phase === 'play' || G.phase === 'knot')) {
      const ref = pulling ? other(pulling.side) : 'L';
      const tipY = pulling ? h.tipLocal(ref).y : (h.tipLocal('L').y + h.tipLocal('R').y) / 2;
      const w = Math.abs(h.eye.R.x - h.eye.L.x) + 0.34;
      bar.visible = true;
      bar.scale.set(1, w, 1);
      bar.position.set(0, tipY, H.surfaceZ(h.sz, tipY) + 0.05);
      barMat.color.set(aligned ? 0xc6ff4a : 0xffffff);
      barMat.opacity = aligned ? 0.9 : 0.5;
      rings.forEach((r, i) => {
        r.visible = aligned;
        const tp = h.tipLocal(i ? 'R' : 'L');
        r.position.copy(tp); r.position.z += 0.02;
        r.scale.setScalar(1 + Math.sin(G.t * 12) * 0.12 + G.alignedFlash * 0.6);
      });
    } else { bar.visible = false; rings.forEach((r) => (r.visible = false)); }

    // safety pin
    if (G.phase === 'lost' || G.phase === 'rethread') {
      pin.visible = true;
      const side = G.lost.L ? 'L' : 'R';
      const base = toWorld(h.hc.clone().add(new V3((side === 'L' ? -1 : 1) * h.sz.rh * 1.45, -0.05, 0.12)));
      if (G.phase === 'lost') {
        pin.position.copy(base).add(new V3(0, Math.sin(G.t * 3) * 0.03, 0));
        pin.rotation.z = -0.5 + Math.sin(G.t * 2) * 0.15;
      } else {
        const q = h.hoodPoint(G.lumpU, 0, G.gL, G.gR, new V3());
        const target = toWorld(q.add(new V3(0, 0, 0.05)));
        pin.position.lerp(target, Math.min(1, dt * 10));
      }
    } else pin.visible = false;

    // fingers
    let fi = 0;
    for (const p of ptrs.values()) {
      if (fi > 1) break;
      if ((p.kind === 'string' || p.kind === 'hood' || p.kind === 'hold') && p.F) {
        const f = fingers[fi++];
        f.visible = true;
        f.position.copy(toWorld(p.F)).add(camDir().multiplyScalar(-0.05));
        f.quaternion.copy(camera.quaternion);
        f.scale.setScalar(p.kind === 'string' ? 0.9 : 0.8);
      }
    }
    for (; fi < 2; fi++) fingers[fi].visible = false;

    updateHints(dt);
    updateFlights(dt);
    // puffs
    puffs.forEach((p) => {
      if (!p.visible) return;
      p.userData.t += dt;
      p.position.addScaledVector(p.userData.v, dt);
      p.scale.setScalar(0.5 + p.userData.t * 2.2);
      if (p.userData.t > 0.6) p.visible = false;
    });
    puffMat.opacity = 0.75;
    // confetti
    if (confetti.visible) {
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      confData.forEach((c, i) => {
        c.v.y -= 1.2 * dt; c.v.multiplyScalar(1 - dt * 1.4); c.p.addScaledVector(c.v, dt);
        c.p.x += Math.sin(G.t * c.w + i) * dt * 0.2;
        if (c.p.y < 0.01) { c.p.y = 0.01; c.v.set(0, 0, 0); }
        c.r.x += dt * c.w; c.r.y += dt * c.w * 0.7;
        e.set(c.p.y > 0.02 ? c.r.x : Math.PI / 2, c.r.y, 0); q.setFromEuler(e);
        m.compose(c.p, q, new V3(1, 1, 1)); confetti.setMatrixAt(i, m);
      });
      confetti.instanceMatrix.needsUpdate = true;
    }
    updateCamera(dt);
  }
  function startConfetti() {
    confetti.visible = true;
    confData.forEach((c, i) => {
      c.p.set((Math.random() - 0.5) * 2.4, 2.6 + Math.random() * 1.2, (Math.random() - 0.5) * 1.6);
      c.v.set((Math.random() - 0.5) * 1.2, Math.random() * 0.8, (Math.random() - 0.5) * 1.2);
    });
  }

  function render() { W.renderer.render(scene, camera); }

  restart();
  camera.position.copy(camPos); camera.lookAt(camTgt);

  if (!TEST) {
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      update(dt); render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  } else {
    update(1 / 60); render();
  }

  // ---------------- verification hooks (read-only views + manual clock in ?test mode) ----------------
  window.__c251 = {
    G, SPECS, LOST_MIN, G_OK, judge,
    advance(sec) { const n = Math.max(1, Math.round(sec * 60)); for (let i = 0; i < n; i++) update(1 / 60); render(); },
    tipScreen(side) { kid.root.updateMatrixWorld(true); camera.updateMatrixWorld(); return W.toScreen(toWorld(hood().tipLocal(side))); },
    pointScreen(side, frac) { const pts = hood().stringPoints(side); return W.toScreen(toWorld(pts[Math.round(frac * (pts.length - 1))])); },
    eyeScreen(side) { return W.toScreen(toWorld(hood().eye[side])); },
    hoodScreen, torsoScreen,
    pinScreen() { return W.toScreen(pin.getWorldPosition(new V3())); },
    rimScreen(u, t) { const q = hood().hoodPoint(u, t || 0, G.gL, G.gR, new V3()); return W.toScreen(toWorld(q)); },
    worldPerPixelAtTip(side) {
      const a = toWorld(hood().tipLocal(side));
      const b = a.clone().add(new V3(0, -0.1, 0));
      const sa = W.toScreen(a), sb = W.toScreen(b);
      return 0.1 / Math.hypot(sb.x - sa.x, sb.y - sa.y);
    },
    camera: () => ({ pos: camera.position.toArray().map((v) => +v.toFixed(3)), fov: camera.fov }),
    kidPos: () => kid.root.position.toArray().map((v) => +v.toFixed(3)),
    counts: () => ({ garland: G.knotsMade, shelf: G.hoodsMade, folded: G.folded, finished: G.finished }),
  };
})();

/* Contrast trace (1194×834, hoodie 1: L=0.20 R=0.60 g=0 μ=0.10 tol=0.085; finger down on the left tip (514,536),
   moved along (−0.8,+0.6) and released; Δ = pulled length recorded by the game):
   (514,536) no move  Δ=0       s=−0.40, |s|>tol, short side unchanged      → STILL_SHORT  nothing moves, pull again
   (454,581)          Δ=0.0881  L=0.2881 R=0.5207, |s|>tol, short L         → STILL_SHORT  left longer, right shorter
   (386,632)          Δ=0.2158  |0.4158−0.4058|≤0.085 and gL+gR=0.0216≤0.09 → KNOTTED      snap to 0.4108, knots tied,
                                                                                            keepsakes fly, next hoodie
   (274,716)          Δ=0.4362  L=0.6362 R=0.2074, s>tol, short R ≠ L        → REVERSED     now the right is short
   (138,818)          Δ=0.6142  R=0.60−0.6142×0.9=0.0472<0.05               → LOST         right end gone into the tunnel,
                                                                                            only the safety pin responds */
