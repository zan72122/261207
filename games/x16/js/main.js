'use strict';
/* ほっぺの落書き — 本体 */
(() => {
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d');
  let vw = 0, vh = 0, dpr = 1, L = null;

  const SLOT_DEF = [3, 1, 0, 2, 4];
  const HINT_ORDER = [2, 1, 3, 0, 4];
  const kids = SLOT_DEF.map((d, i) => new Kid(KID_DEFS[d], i));

  const G = {
    mode: 'wide', focus: null, catCount: 0, t: 0, modeT: 0,
    lastInput: -99, everZoomed: false, idleDraw: 0, autoDraws: 0,
    drawing: false, pid: null, pointer: null, pending: null, grab: null,
    expo: 0, timers: [], danceStart: -1, danceUntil: -1, nextDance: -1,
    fallbackBeat0: -1, demo: null, guideA: 0,
  };
  const cam = { x: 0, y: 0, s: 1, from: null, to: null, t: 1, dur: 1, follow: null };
  const pencil = { x: 0, y: 0, a: -0.95, len: 120, vis: 0, tx: 0, ty: 0 };
  const WX = { kids, yarns: Room.yarns, stageC: null, L: null, mode: 'wide', pointer: null, pencilWorld: null, drawing: false, drawSide: 1, beat: -1, dance: false, danceStart: 0 };

  function after(sec, fn) { G.timers.push({ t: G.t + sec, fn }); }

  /* ---------- 画面サイズ ---------- */
  function resize() {
    vw = Math.max(1, window.innerWidth); vh = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
    L = computeLayout(vw, vh);
    kids.forEach((k, i) => { const P = L.kids[i]; k.place(P.x, P.y, P.s, P.row); });
    const order = kids.slice().sort((a, b) => a.x - b.x);
    order.forEach((k, i) => { k.order = i; });
    let px = (vw / L.W) * dpr;
    const maxPx = Math.sqrt(7e6 / (L.W * L.H));
    px = Math.min(px * 1.15, maxPx);
    Room.build(L, px);
    WX.L = L; WX.stageC = L.stageC; WX.yarns = Room.yarns;
    kids.forEach((k) => k.computeGeom());
    if (G.focus && (G.mode === 'draw' || G.mode === 'zoomin' || G.mode === 'transform')) {
      Object.assign(cam, faceCam(G.focus)); cam.t = 1;
    } else { Object.assign(cam, wideCam()); cam.t = 1; }
  }

  /* ---------- カメラ ---------- */
  function wideCam() { return { x: L.W / 2, y: L.H / 2, s: vw / L.W }; }
  function faceCam(k) {
    const h = k.headWorld();
    const s = (Math.min(vw, vh) * 0.62) / (190 * k.s);
    const hw = vw / 2 / s, hh = vh / 2 / s;
    let x = h.x, y = h.y + 14 * k.s;
    x = hw * 2 < L.W ? clamp(x, hw, L.W - hw) : L.W / 2;
    y = hh * 2 < L.H ? clamp(y, hh, L.H - hh) : L.H / 2;
    return { x, y, s };
  }
  function camTo(tg, dur) {
    cam.from = { x: cam.x, y: cam.y, s: cam.s };
    cam.to = tg; cam.t = 0; cam.dur = dur;
  }
  function updateCam(dt) {
    if (cam.t < 1) {
      cam.t = Math.min(1, cam.t + dt / cam.dur);
      const e = easeInOut(cam.t);
      const tg = typeof cam.to === 'function' ? cam.to() : cam.to;
      cam.x = lerp(cam.from.x, tg.x, e);
      cam.y = lerp(cam.from.y, tg.y, e);
      cam.s = Math.exp(lerp(Math.log(cam.from.s), Math.log(tg.s), e));
    } else if (cam.follow) {
      const tg = cam.follow();
      cam.x = damp(cam.x, tg.x, 3, dt); cam.y = damp(cam.y, tg.y, 3, dt); cam.s = damp(cam.s, tg.s, 3, dt);
    }
  }
  const toWorld = (sx, sy) => ({ x: (sx - vw / 2) / cam.s + cam.x, y: (sy - vh / 2) / cam.s + cam.y });
  const toScreen = (wx, wy) => ({ x: (wx - cam.x) * cam.s + vw / 2, y: (wy - cam.y) * cam.s + vh / 2 });

  /* ---------- 進行 ---------- */
  function hintedKid() {
    for (const i of HINT_ORDER) if (kids[i].state === 'wait') return kids[i];
    return null;
  }
  function zoomInto(k) {
    if (G.mode !== 'wide' || k.state !== 'wait') return;
    G.mode = 'zoomin'; G.modeT = 0; G.focus = k; G.everZoomed = true;
    k.state = 'draw'; k.hinted = false;
    k.gaze = null;
    cam.follow = null;
    camTo(() => faceCam(k), 1.15);
    Snd.tick(0.8);
    kids.forEach((o) => { if (o !== k && o.state === 'wait') o.gazeT = 0; });
    G.idleDraw = 0; G.demo = null;
  }
  function finishStroke() {
    const k = G.focus;
    const ok = k.endStroke();
    if (ok) {
      Snd.tick(1 + k.whiskers.length * 0.12);
      G.idleDraw = 0;
      if (k.whiskers.length >= 3) completeKid(k);
    }
  }
  function completeKid(k) {
    G.mode = 'transform'; G.modeT = 0; G.demo = null;
    Snd.scratch(0);
    const jobs = k.completeFace();
    after(0.3, () => Snd.chime());
    jobs.forEach((j, i) => after(0.35 + i * 0.13, () => { k.addFillWhisker(j.side, j.slot); Snd.tick(1.4 + i * 0.1); }));
    const tn = 0.35 + jobs.length * 0.13 + 0.1;
    after(tn, () => { k.noseAnim = true; Snd.sparkle(); k.burst(0, 24, 8); });
    after(tn + 0.35, () => k.startTransform());
    after(tn + 0.35 + 3.4, () => {
      G.mode = 'zoomout'; G.modeT = 0;
      cam.follow = null;
      camTo(wideCam(), 1.35);
      after(1.4, () => onCatDone(k));
    });
  }
  function onCatDone(k) {
    G.catCount++;
    Room.onCat(G.catCount);
    G.focus = null;
    if (G.catCount === 1) {
      G.mode = 'event'; G.modeT = 0;
      if (G.fallbackBeat0 < 0) G.fallbackBeat0 = G.t + 1.5;
      kids.forEach((o) => { if (o.state === 'wait') o.setReact('wow', { x: L.stageC.x, y: L.stageC.y }, 4.6); else o.setReact('wow', { x: L.stageC.x, y: L.stageC.y }, 3); });
      after(4.8, () => { G.mode = 'wide'; G.lastInput = G.t; });
    } else {
      G.mode = 'wide';
      kids.forEach((o) => { if (o !== k) o.setReact('yay', { kid: k }, 2.2); });
      if (G.catCount >= 5) {
        const b = curBeat();
        G.danceStart = Math.ceil((b + 2) / 4) * 4;
      }
    }
  }
  function curBeat() {
    const b = Snd.beatPos();
    if (b >= 0) return b;
    if (G.fallbackBeat0 >= 0 && G.t > G.fallbackBeat0) return (G.t - G.fallbackBeat0) / Snd.BEAT;
    return -1;
  }

  function tapKid(k, w) {
    if (k.state === 'wait') { zoomInto(k); return; }
    if (k.state === 'cat') {
      if (WX.dance) { Snd.meow(k.pitch, 0.45, 0.2); return; }
      k.act = null;
      const name = pick(['meow', 'meow', 'beckon', 'hop', 'tilt', 'wash', 'stretch']);
      k.doAction(name);
      if (name !== 'meow') Snd.meow(k.pitch * rand(0.95, 1.08), 0.5, 0.22);
      const h = k.headWorld();
      Room.glint(h.x, h.y - 60 * k.s, 5, 90);
    }
  }

  function pickKid(w) {
    let best = null, bd = 1e9;
    for (const k of kids) {
      if (!k.contains(w.x, w.y, 1.15)) continue;
      const h = k.headWorld();
      const d = Math.hypot(w.x - h.x, (w.y - (h.y + 120 * k.s)) * 0.6) / k.s;
      if (d < bd) { bd = d; best = k; }
    }
    if (best) return best;
    // 下の方ならいちばん近い子
    if (w.y > L.floorY + 40) {
      for (const k of kids) {
        const d = Math.abs(w.x - k.x) / k.s + Math.max(0, k.y - 440 * k.s - w.y) / k.s;
        if (d < bd && d < 260) { bd = d; best = k; }
      }
    }
    return best;
  }

  /* ---------- 入力 ---------- */
  function onDown(e) {
    e.preventDefault();
    Snd.unlock();
    if (G.pid !== null && G.pid !== e.pointerId) return;
    G.pid = e.pointerId;
    try { cv.setPointerCapture(e.pointerId); } catch (er) { /* なし */ }
    const sx = e.clientX, sy = e.clientY;
    const w = toWorld(sx, sy);
    G.lastInput = G.t;
    G.pointer = { sx, sy, x: w.x, y: w.y, t: G.t, vx: 0, vy: 0 };
    if (G.mode === 'draw') {
      const k = G.focus;
      const hp = k.worldToHead(w.x, w.y);
      k.beginStroke(hp);
      G.drawing = true; G.demo = null; G.idleDraw = 0;
      WX.drawSide = hp[0] < 0 ? -1 : 1;
      return;
    }
    if (G.mode === 'transform' || G.mode === 'zoomin') {
      if (G.focus) { G.focus.giggleT = 0; Snd.giggle(G.focus.pitch); Room.glint(w.x, w.y, 4, 80); }
      return;
    }
    if (G.mode !== 'wide' && G.mode !== 'event') return;
    // 毛糸玉
    for (const y of Room.yarns) {
      if (Math.hypot(w.x - y.x, w.y - (y.y - y.r)) < y.r * 1.6 + 26) {
        G.grab = y; y.held = true; y.vx = 0; y.vy = 0; Snd.thud(0.3);
        return;
      }
    }
    // 風船
    for (const b of Room.balloons) {
      if (Math.hypot(w.x - b.x, w.y - b.y) < b.r * 1.6) {
        const a = Math.atan2(b.y - w.y, b.x - w.x);
        b.vx += Math.cos(a) * 260; b.vy += Math.sin(a) * 260 - 60;
        Snd.squeak();
        return;
      }
    }
    if (G.mode === 'event') return;
    const k = pickKid(w);
    if (k) { G.pending = { kid: k, sx, sy, moved: 0, pet: 0 }; return; }
    // ピアノ
    if (Room.radio && w.x < L.stage.x0 && w.y > Room.radio.y && w.y < L.floorY + 40) {
      const notes = [72, 74, 76, 79, 81, 84];
      Snd.piano(pick(notes), 0.22);
      Room.glint(w.x, w.y, 3, 60);
      return;
    }
    // 幕
    const S = L.stage;
    if (w.x > S.x0 && w.x < S.x1 && w.y > S.top && w.y < S.bottom && Room.curtain < 0.5) {
      Room.curtainSway.kick(w.x < (S.x0 + S.x1) / 2 ? 0.25 : -0.25);
      Snd.rustle();
      return;
    }
    Room.glint(w.x, w.y, 3, 50);
  }
  function onMove(e) {
    if (G.pid !== e.pointerId) {
      if (G.pid === null && e.pointerType === 'mouse') {
        const w = toWorld(e.clientX, e.clientY);
        G.hover = { x: w.x, y: w.y };
      }
      return;
    }
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY;
    const w = toWorld(sx, sy);
    const P = G.pointer;
    if (!P) return;
    const dt = Math.max(1 / 120, G.t - P.t);
    const vx = (w.x - P.x) / dt, vy = (w.y - P.y) / dt;
    const spPx = Math.hypot(sx - P.sx, sy - P.sy) / dt;
    G.pointer = { sx, sy, x: w.x, y: w.y, t: G.t, vx: damp(P.vx, vx, 20, dt), vy: damp(P.vy, vy, 20, dt) };
    G.lastInput = G.t;
    if (G.mode === 'draw' && G.drawing) {
      const k = G.focus;
      k.addStroke(k.worldToHead(w.x, w.y));
      Snd.scratch(clamp(spPx / 700, 0.15, 1));
      return;
    }
    if (G.grab) {
      const y = G.grab;
      y.x = clamp(w.x, 20, L.W - 20);
      const band = Room.yarnBand();
      y.y = clamp(w.y + y.r, band[0], band[1]);
      y.roll += (w.x - P.x) / Math.max(8, y.r);
      return;
    }
    if (G.pending) {
      const pd = G.pending;
      pd.moved += Math.hypot(sx - P.sx, sy - P.sy);
      const k = pd.kid;
      if (pd.moved > 14 && k.state === 'cat') {
        const h = k.headWorld();
        if (Math.hypot(w.x - h.x, w.y - h.y) < 150 * k.s) {
          k.petAmt += Math.hypot(sx - P.sx, sy - P.sy) * 0.6;
          if (k.petAmt > 70) {
            if (k.purrT <= 0) { k.earL.kick(-5); k.earR.kick(5); }
            k.purrT = 1.4; k.petSide = w.x < h.x ? -1 : 1;
          }
        }
      }
    }
    // 輪かざりをゆらす
    for (const r of Room.ropes) r.poke(w.x, w.y, 40, (w.x - P.x) * 0.3, (w.y - P.y) * 0.3);
    for (const r of Room.buntings) r.poke(w.x, w.y, 40, (w.x - P.x) * 0.3, (w.y - P.y) * 0.3);
  }
  function onUp(e) {
    if (G.pid !== e.pointerId) return;
    e.preventDefault();
    G.pid = null;
    const P = G.pointer;
    G.pointer = null;
    if (G.mode === 'draw' && G.drawing) {
      G.drawing = false;
      Snd.scratch(0);
      finishStroke();
      return;
    }
    G.drawing = false;
    if (G.grab) {
      const y = G.grab; y.held = false;
      if (P) { y.vx = clamp(P.vx, -900, 900); y.vy = clamp(P.vy, -500, 500); }
      G.grab = null;
      return;
    }
    if (G.pending) {
      const pd = G.pending; G.pending = null;
      if (pd.moved < 18 && G.mode === 'wide') tapKid(pd.kid);
    }
  }
  cv.addEventListener('pointerdown', onDown, { passive: false });
  cv.addEventListener('pointermove', onMove, { passive: false });
  cv.addEventListener('pointerup', onUp, { passive: false });
  cv.addEventListener('pointercancel', onUp, { passive: false });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  // iOS などで音を確実に鳴らせるようにする
  ['touchend', 'click', 'keydown'].forEach((ev) => window.addEventListener(ev, () => Snd.unlock(), { passive: true }));
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  window.addEventListener('resize', resize);

  /* ---------- 更新 ---------- */
  function update(dt) {
    G.t += dt; G.modeT += dt;
    // タイマー
    const due = G.timers.filter((tm) => tm.t <= G.t);
    G.timers = G.timers.filter((tm) => tm.t > G.t);
    due.forEach((tm) => tm.fn());

    // 最初の一人へ自然にさそう
    const hk = hintedKid();
    kids.forEach((k) => { k.hinted = k === hk; });
    if (G.mode === 'wide' && G.catCount === 0 && !G.everZoomed && hk) {
      if (G.t > 6.5 && G.t - G.lastInput > 3) zoomInto(hk);
    }
    if (G.mode === 'zoomin' && cam.t >= 1) {
      G.mode = 'draw'; G.modeT = 0;
      const k = G.focus;
      cam.follow = () => faceCam(k);
    }
    // 描く画面でのお手本
    if (G.mode === 'draw') {
      const k = G.focus;
      if (!G.drawing) G.idleDraw += dt;
      if (!G.drawing && !G.demo && G.idleDraw > 2.2 && (G.idleDraw % 3.6) < dt * 1.5) {
        G.demo = { t: 0, real: false };
      }
      // 最初の子だけ：しばらく手が止まっていたら、えんぴつがお手本を描いてくれる
      if (G.catCount === 0 && !G.drawing && G.idleDraw > 7.5 && (!G.demo || !G.demo.real)) {
        G.demo = { t: 0, real: true };
      }
      if (G.demo) {
        G.demo.t += dt;
        const side = guideSide(k);
        const slot = k.freeSlot(side, 32);
        if (slot < 0) G.demo = null;
        else {
          const pts = k.slotPts(side, slot);
          const u = clamp((G.demo.t - 0.35) / 0.9, 0, 1);
          const i = Math.min(pts.length - 1, Math.floor(u * (pts.length - 1)));
          G.demo.pt = pts[i];
          if (G.demo.real && u > 0 && !G.demo.started) { G.demo.started = true; k.beginStroke(pts[0]); }
          if (G.demo.real && G.demo.started) {
            k.addStroke(pts[i]);
            Snd.scratch(u < 1 ? 0.35 : 0);
          }
          if (G.demo.t > 1.6) {
            if (G.demo.real) { Snd.scratch(0); finishStroke(); G.idleDraw = 3.2; }
            G.demo = null;
          }
        }
      }
    } else G.demo = null;

    // 露出（顔に寄ると少し明るく）
    const zoomed = G.mode === 'zoomin' || G.mode === 'draw' || G.mode === 'transform';
    G.expo = damp(G.expo, zoomed ? 0.55 : 0, 2.5, dt);

    // 拍とおどり
    const beat = curBeat();
    WX.beat = beat;
    WX.mode = G.mode;
    WX.pointer = G.pointer ? { x: G.pointer.x, y: G.pointer.y } : null;
    WX.drawing = G.drawing || !!(G.demo && G.demo.real && G.demo.started);
    if (G.catCount >= 5 && G.danceStart >= 0 && beat >= 0) {
      if (beat >= G.danceStart && beat < G.danceStart + 17) {
        if (!WX.dance) { WX.dance = true; kids.forEach((k) => { k.act = null; k._dm = false; }); }
        WX.danceStart = G.danceStart;
      } else if (WX.dance && beat >= G.danceStart + 17) {
        WX.dance = false;
        G.danceStart += 64;
      }
    }
    // えんぴつの位置（世界座標）
    if (G.focus && pencil.vis > 0.2) {
      const w = toWorld(pencil.x, pencil.y);
      WX.pencilWorld = w;
    } else WX.pencilWorld = null;

    for (const k of kids) k.update(dt, WX);
    // 鼻のぬり
    for (const k of kids) if (k.noseAnim && k.nose < 1) k.nose = Math.min(1, k.nose + dt * 3.5);
    Room.update(dt, WX);
    // ごろごろの音
    let purr = 0;
    for (const k of kids) { if (k.purrT > 0) purr = Math.max(purr, 0.55); if (k.kneadLv) purr = Math.max(purr, k.kneadLv); }
    Snd.purr(purr);
    // 外の小鳥（朝のあいだ）
    if (Room.light < 0.5 && Math.random() < dt * 0.18) Snd.bird();

    updateCam(dt);
    updatePencil(dt);
  }

  function guideSide(k) {
    const r = k.sideCount(1), l = k.sideCount(-1);
    if (r < 3 && (r >= l || l >= 3)) return 1;
    return -1;
  }

  function updatePencil(dt) {
    const k = G.focus;
    let tx = pencil.x, ty = pencil.y, ta = -0.95, tlen = pencil.len, vis = 0;
    if ((G.mode === 'draw' || G.mode === 'zoomin') && k) {
      tlen = Math.min(vw, vh) * 0.44;
      vis = 1;
      if (G.drawing && G.pointer) { tx = G.pointer.sx; ty = G.pointer.sy; }
      else if (G.demo && G.demo.pt) {
        const p = k.headToWorld(G.demo.pt[0], G.demo.pt[1]);
        const s = toScreen(p[0], p[1]);
        const lift = G.demo.t < 0.35 ? (1 - G.demo.t / 0.35) * 40 : (G.demo.t > 1.25 ? (G.demo.t - 1.25) * 100 : 0);
        tx = s.x; ty = s.y - lift;
      } else {
        const side = guideSide(k);
        const p = k.headToWorld(side * 98, 56);
        const s = toScreen(p[0], p[1]);
        tx = s.x + side * 10 + Math.sin(G.t * 2.2) * 6; ty = s.y + Math.sin(G.t * 1.7) * 10;
      }
      if (G.drawing) { pencil.x = tx; pencil.y = ty; }
    } else if (G.mode === 'wide' && hintedKid()) {
      const hk = hintedKid();
      const p = hk.headToWorld(18, -104);
      const s = toScreen(p[0], p[1]);
      const bob = (Math.abs(Math.sin(G.t * 3)) * -12 - 4) * (G.t - G.lastInput > 6 ? 1.6 : 1);
      tx = s.x; ty = s.y + bob * hk.s * cam.s;
      ta = -1.2;
      tlen = 150 * hk.s * cam.s;
      vis = G.everZoomed || G.t > 1.5 ? 1 : 0;
    } else if (G.mode === 'transform') {
      tx = vw + 200; ty = vh * 0.2; vis = 1;
    }
    const r = G.drawing ? 60 : 7;
    pencil.x = damp(pencil.x, tx, r, dt); pencil.y = damp(pencil.y, ty, r, dt);
    pencil.a = damp(pencil.a, ta, 5, dt);
    pencil.len = damp(pencil.len, tlen, 5, dt);
    pencil.vis = damp(pencil.vis, vis, 5, dt);
  }

  /* ---------- 描画 ---------- */
  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2a1d14';
    ctx.fillRect(0, 0, cv.width, cv.height);
    const s = cam.s * dpr;
    ctx.setTransform(s, 0, 0, s, dpr * (vw / 2 - cam.x * cam.s), dpr * (vh / 2 - cam.y * cam.s));
    // 世界の外側（ズームのとき）
    ctx.fillStyle = '#c39463';
    ctx.fillRect(-L.W, L.floorY, L.W * 3, L.H * 2);
    ctx.fillStyle = '#e6d9c3';
    ctx.fillRect(-L.W, -L.H, L.W * 3, L.H + L.floorY);
    Room.drawBack(ctx);
    Room.drawFloorLight(ctx, Room.light);
    // 床の上のもの（奥から）
    const items = [];
    kids.forEach((k) => items.push({ z: k.y, k }));
    Room.yarns.forEach((y) => items.push({ z: y.y + 0.5, yarn: y }));
    items.sort((a, b) => a.z - b.z);
    for (const it of items) {
      if (it.k) it.k.draw(ctx, WX);
      else Room.drawYarn(ctx, it.yarn);
    }
    // 光
    const lt = Room.light;
    const saved = Room.light;
    Room.light = lt + (1 - lt) * G.expo * 1.1;
    Room.drawLight(ctx);
    Room.light = saved;
    Room.drawFrontFx(ctx);
    // なぞり線（お手本）
    if (G.mode === 'draw' && G.focus) {
      const show = !G.drawing && G.idleDraw > 1.0;
      G.guideA = damp(G.guideA, show ? 1 : 0, 6, 1 / 60);
    } else G.guideA = damp(G.guideA, 0, 8, 1 / 60);
    if (G.guideA > 0.02 && G.focus) drawGuides(G.focus, G.guideA);
    // 画面の枠
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const zoomed = G.expo / 0.55;
    const vg = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * (0.45 - zoomed * 0.08), vw / 2, vh / 2, Math.hypot(vw, vh) * 0.62);
    vg.addColorStop(0, 'rgba(20,10,5,0)'); vg.addColorStop(1, 'rgba(20,10,5,' + (0.32 + zoomed * 0.25) + ')');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, vw, vh);
    if (pencil.vis > 0.02) drawPencil(pencil.x, pencil.y, pencil.a, pencil.len, pencil.vis);
  }

  function drawGuides(k, a) {
    const side = guideSide(k);
    ctx.save();
    ctx.translate(k.x, k.y); ctx.scale(k.s, k.s);
    ctx.translate(k.g.hx, k.g.hy); ctx.rotate(k.g.tilt);
    ctx.translate(k.p.yaw * 8, 0);
    const pulse = 0.55 + 0.45 * Math.sin(G.t * 4);
    for (let slot = 0; slot < 3; slot++) {
      if (k.whiskers.some((w) => w.side === side && w.slot === slot)) continue;
      const pts = k.slotPts(side, slot);
      ctx.lineCap = 'round';
      ctx.setLineDash([0.1, 7]);
      ctx.lineDashOffset = -G.t * 14;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * a * pulse) + ')';
      ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
      ctx.setLineDash([]);
      // はじまりの点
      const g = ctx.createRadialGradient(pts[0][0], pts[0][1], 0, pts[0][0], pts[0][1], 9);
      g.addColorStop(0, 'rgba(255,255,255,' + 0.9 * a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], 9 * (0.8 + 0.3 * pulse), 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  function drawPencil(x, y, a, len, vis) {
    ctx.save();
    ctx.globalAlpha = clamp(vis, 0, 1);
    const w = len * 0.105;
    // 影
    ctx.save();
    ctx.translate(x + len * 0.05, y + len * 0.09);
    ctx.rotate(a);
    ctx.fillStyle = 'rgba(40,20,10,0.22)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.2, -w * 0.6); ctx.lineTo(len, -w * 0.6); ctx.lineTo(len, w * 0.6); ctx.lineTo(len * 0.2, w * 0.6); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.translate(x, y);
    ctx.rotate(a);
    // 木の部分（けずったところ）
    const wg = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
    wg.addColorStop(0, '#f6dcb0'); wg.addColorStop(0.5, '#e4bd84'); wg.addColorStop(1, '#b88a52');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.moveTo(len * 0.05, -w * 0.16); ctx.lineTo(len * 0.2, -w / 2); ctx.lineTo(len * 0.2, w / 2); ctx.lineTo(len * 0.05, w * 0.16); ctx.closePath(); ctx.fill();
    // 芯（黒いクレヨン）
    const cg = ctx.createLinearGradient(0, -w * 0.2, 0, w * 0.2);
    cg.addColorStop(0, '#5a5052'); cg.addColorStop(0.5, '#2a2224'); cg.addColorStop(1, '#141012');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.moveTo(0, -w * 0.06); ctx.quadraticCurveTo(-w * 0.12, 0, 0, w * 0.06); ctx.lineTo(len * 0.07, w * 0.2); ctx.lineTo(len * 0.07, -w * 0.2); ctx.closePath(); ctx.fill();
    // 本体（つやのあるピンク）
    const bg = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
    bg.addColorStop(0, '#ffb3c8'); bg.addColorStop(0.22, '#ff7fa3'); bg.addColorStop(0.55, '#e8517e'); bg.addColorStop(1, '#a52c54');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(len * 0.2, -w / 2); ctx.lineTo(len * 0.86, -w / 2); ctx.lineTo(len * 0.86, w / 2); ctx.lineTo(len * 0.2, w / 2); ctx.closePath(); ctx.fill();
    // 金の帯とキャップ
    const gg = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
    gg.addColorStop(0, '#fff2b8'); gg.addColorStop(0.4, '#e2b54c'); gg.addColorStop(1, '#8f6a1c');
    ctx.fillStyle = gg; ctx.fillRect(len * 0.86, -w / 2, len * 0.05, w);
    const kg = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
    kg.addColorStop(0, '#6a6266'); kg.addColorStop(0.4, '#2c2629'); kg.addColorStop(1, '#151214');
    ctx.fillStyle = kg;
    ctx.beginPath(); rrect(ctx, len * 0.91, -w / 2, len * 0.09, w, w * 0.3); ctx.fill();
    // 光の筋
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(len * 0.22, -w * 0.36, len * 0.62, w * 0.1);
    ctx.restore();
  }

  /* ---------- ループ ---------- */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  resize();
  requestAnimationFrame(frame);

  // 確認用（画面には何も出さない）
  window.__x16 = {
    G, kids, cam, Room, toScreen,
    headScreen(i, hx, hy) { const k = kids[i]; const p = k.headToWorld(hx, hy); return toScreen(p[0], p[1]); },
    kidScreen(i) { const k = kids[i]; return toScreen(k.x, k.y - 200 * k.s); },
    step(sec) { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) update(1 / 60); render(); },
  };
})();
