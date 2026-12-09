'use strict';
// 入力・描画・ループ
(() => {
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d');
  const { rooms, living, cards, S, DIAG, PAIRS } = GM;
  const SL = WORLD.SLOTS;
  BALL.init(GM.Wi);

  // ---- 画面サイズ ----
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const vw = Math.max(200, window.innerWidth), vh = Math.max(200, window.innerHeight);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    WORLD.layout(vw, vh, dpr, rooms);
    if (S.phase !== 'zoom') Object.assign(WORLD.cam, WORLD.camFor(S.phase === 1 ? 1 : 2, !!S.bookOnly));
  }
  window.addEventListener('resize', resize);
  resize();
  WORLD.makeTextures(ctx);

  // ---- あたり判定 ----
  function placedRooms() { return S.phase === 1 ? [living] : S.slots.filter(r => r && !r.drag); }
  function hitPiece(wx, wy) {
    let best = null, bd = 1e9;
    const pad = Math.max(0.035, 22 / WORLD.cam.s);
    for (const r of placedRooms()) {
      const [lx, ly] = r.toLocal(wx, wy);
      if (lx < -0.05 || ly < -0.05 || lx > 1.05 || ly > 1.05) continue;
      for (const p of r.pieces) {
        const c = Math.cos(-p.a), s = Math.sin(-p.a);
        const dx = lx - p.x, dy = ly - p.y;
        const u = dx * c - dy * s, v = dx * s + dy * c;
        const ex = Math.max(0, Math.abs(u) - p.def.L / 2), ey = Math.max(0, Math.abs(v) - p.def.T / 2);
        const d = Math.hypot(ex, ey);
        if (d < pad && d + Math.hypot(u, v) * 0.01 < bd) { bd = d + Math.hypot(u, v) * 0.01; best = { room: r, p, lx, ly }; }
      }
    }
    return best;
  }
  function hitCard(wx, wy) {
    const list = cards.filter(r => r.slot < 0 && !r.drag).concat(cards.filter(r => r.slot >= 0));
    for (const r of list) {
      if (!S.cardsIn) continue;
      const [lx, ly] = r.toLocal(wx, wy);
      if (lx > -0.07 && ly > -0.07 && lx < 1.07 && ly < 1.07) return r;
    }
    return null;
  }
  function hitLocal(r, wx, wy, x0, y0, x1, y1) { const [lx, ly] = r.toLocal(wx, wy); return lx > x0 && lx < x1 && ly > y0 && ly < y1; }

  // ---- 入力 ----
  let ptr = null;
  function pos(e) { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  cv.addEventListener('pointerdown', e => {
    e.preventDefault();
    SND.init();
    if (ptr) return;
    const [sx, sy] = pos(e); const [wx, wy] = WORLD.toWorld(sx, sy);
    S.lastInput = S.t; if (S.hint && !S.hint.auto) S.hint = null;
    ptr = { id: e.pointerId, sx, sy, moved: false, target: { kind: 'none' }, wx, wy };
    try { cv.setPointerCapture(e.pointerId); } catch (_) { /* なし */ }
    if (S.phase === 'zoom') return;
    const hp = hitPiece(wx, wy);
    if (hp) { ptr.target = { kind: 'piece', room: hp.room, p: hp.p, offx: hp.p.x - hp.lx, offy: hp.p.y - hp.ly }; return; }
    if (S.phase === 2) {
      const c = hitCard(wx, wy);
      if (c) {
        const onBall = BALL.b.mode !== 'inbox' && U.dist(wx, wy, BALL.b.wx, BALL.b.wy) < K.BR + 26 / WORLD.cam.s;
        if (!(c.slot >= 0 && onBall)) { ptr.target = { kind: 'card', room: c, offx: c.cx - wx, offy: c.cy - wy }; return; }
      }
    }
  }, { passive: false });
  cv.addEventListener('pointermove', e => {
    if (!ptr || e.pointerId !== ptr.id) return;
    const [sx, sy] = pos(e); const [wx, wy] = WORLD.toWorld(sx, sy);
    S.lastInput = S.t;
    const T = ptr.target;
    if (!ptr.moved && Math.hypot(sx - ptr.sx, sy - ptr.sy) > 7) {
      ptr.moved = true;
      if (T.kind === 'piece') { T.p.drag = true; T.p.anim = null; S.drag = T; SND.lift(); }
      else if (T.kind === 'card') { GM.pickCard(T.room); S.drag = T; T.near = -1; }
    }
    if (!ptr.moved) return;
    if (T.kind === 'piece') {
      const [lx, ly] = T.room.toLocal(wx, wy);
      const p = T.p;
      p.x = U.clamp(lx + T.offx, 0.08, 0.92); p.y = U.clamp(ly + T.offy, 0.08, 0.92);
      const dc = U.dist(p.x, p.y, 0.5, 0.5);
      const ta = dc < 0.2 ? DIAG[p.def.type] : p.def.park.a;
      p.a = U.angLerp(p.a, ta, 0.2);
    } else if (T.kind === 'card') {
      const r = T.room;
      let x = wx + T.offx, y = wy + T.offy;
      let best = -1, bd = 0.62;
      for (let i = 1; i < 4; i++) if (!S.slots[i]) { const d = U.dist(x, y, SL[i].x + 0.5, SL[i].y + 0.5); if (d < bd) { bd = d; best = i; } }
      T.near = best;
      const inBook = x < 2 + K.GUT + 0.15 && y < 2 + K.GUT + 0.15;
      if (best >= 0) { const k = 0.35 * (1 - bd / 0.62); x = U.lerp(x, SL[best].x + 0.5, k); y = U.lerp(y, SL[best].y + 0.5, k); }
      r.cx = x; r.cy = y;
      r.sc = U.lerp(r.sc, best >= 0 ? 1 : inBook ? 0.86 : WORLD.CS, 0.25);
      r.ang = U.lerp(r.ang, best >= 0 ? 0 : 0.05, 0.2);
      r.cardAmt = U.lerp(r.cardAmt, best >= 0 ? 0.35 : 1, 0.2);
    }
  });
  function up(e) {
    if (!ptr || e.pointerId !== ptr.id) return;
    const T = ptr.target, moved = ptr.moved;
    const [sx, sy] = pos(e); const [wx, wy] = WORLD.toWorld(sx, sy);
    ptr = null; S.drag = null;
    if (S.phase === 'zoom') return;
    if (T.kind === 'piece') {
      const p = T.p; p.drag = false;
      if (moved) { GM.placePiece(T.room, p, U.dist(p.x, p.y, 0.5, 0.5) < 0.25, 0.22); SND.place(); }
      else { GM.placePiece(T.room, p, !p.atCenter, 0.35); SND.place(); }
      return;
    }
    if (T.kind === 'card') {
      if (moved) { if (T.near >= 0) GM.placeCard(T.room, T.near); else { GM.returnCard(T.room); SND.pick(); } }
      else if (T.room.slot < 0) {
        let j = GM.wantedSlot();
        if (j < 0) j = [1, 3, 2].find(i => !S.slots[i]);
        if (j >= 0 && j !== undefined) { GM.pickCard(T.room); GM.placeCard(T.room, j); }
      } else { T.room.glow = 0.4; SND.tap(); }
      return;
    }
    if (moved) return;
    // タップ
    const bw = BALL.b;
    if (BALL.resting && (U.dist(wx, wy, bw.wx, bw.wy) < K.BR + 30 / WORLD.cam.s || hitLocal(living, wx, wy, 0.02, 0.38, 0.2, 0.62))) {
      if (hitLocal(living, wx, wy, 0.02, 0.38, 0.17, 0.62)) { SND.purr(true); S.purrUntil = S.t + 1.6; }
      S.nextLaunch = S.t; return;
    }
    if (hitLocal(living, wx, wy, 0.02, 0.38, 0.17, 0.62)) { SND.purr(true); S.purrUntil = S.t + 1.6; living.catAwake = 1; return; }
    if (hitLocal(living, wx, wy, 0.38, 0.03, 0.62, 0.2)) { living.toyJiggle = 0.8; SND.tap(); return; }
    FX.addRipple(wx, wy, S.phase === 1 ? 1 : 1.6); SND.tap();
  }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', e => e.preventDefault());

  // ---- 描画 ----
  function slotGlow(i) {
    let g = 0;
    if (S.drag && S.drag.kind === 'card' && S.drag.near === i) g = 1;
    else if (S.hint && S.hint.kind === 'card' && S.hint.slot === i) g = 0.6;
    else if (S.phase === 2 && GM.wantedSlot() === i) g = 0.35 + 0.15 * Math.sin(S.t * 3);
    return g;
  }
  function drawHintWorld() {
    const h = S.hint; if (!h) return null;
    const u = (h.t % h.dur) / h.dur;
    const m = U.ease(U.clamp((u - 0.18) / 0.55, 0, 1));
    const fade = Math.min(1, u / 0.1) * (1 - U.clamp((u - 0.85) / 0.15, 0, 1));
    if (h.kind === 'piece') {
      const r = h.room;
      const x = U.lerp(h.from[0], h.to[0], m), y = U.lerp(h.from[1], h.to[1], m), a = U.angLerp(h.from[2], h.to[2], m);
      if (!h.auto) {
        ctx.save(); ctx.globalAlpha = 0.5 * fade;
        ctx.translate(r.cx, r.cy); ctx.rotate(r.ang); ctx.scale(r.sc, r.sc); ctx.translate(-0.5, -0.5);
        ctx.translate(x, y);
        PIECES.draw(ctx, h.p.def.kind, h.p.def.L, h.p.def.T, 0.8, WORLD.cam.s * WORLD.DPR, a);
        ctx.restore();
      }
      const [wx, wy] = r.toWorld(h.auto ? h.p.x : x, h.auto ? h.p.y : y);
      return { wx, wy, press: u < 0.18 ? u / 0.18 : u > 0.75 ? 0 : 1, fade };
    }
    const r = h.room;
    const keep = [r.cx, r.cy, r.sc, r.ang, r.cardAmt];
    r.cx = U.lerp(h.from[0], h.to[0], m); r.cy = U.lerp(h.from[1], h.to[1], m); r.sc = U.lerp(h.from[2], h.to[2], m); r.ang = U.lerp(h.from[3], h.to[3], m); r.cardAmt = 1 - m;
    ctx.save(); ctx.globalAlpha = 0.45 * fade; WORLD.drawRoom(ctx, r, S.t); ctx.restore();
    const out = { wx: r.cx, wy: r.cy, press: u < 0.18 ? u / 0.18 : u > 0.75 ? 0 : 1, fade };
    [r.cx, r.cy, r.sc, r.ang, r.cardAmt] = keep;
    return out;
  }
  function render() {
    const VW = WORLD.VW, VH = WORLD.VH, DPR = WORLD.DPR;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#140d08'; ctx.fillRect(0, 0, cv.width, cv.height);
    const showWorld = S.dark < 0.995;
    if (showWorld) WORLD.drawTable(ctx, S.t);
    WORLD.applyCam(ctx);
    U.G.PX = WORLD.cam.s * DPR;
    if (showWorld) {
      // テーブルのあかり
      const lx = 1 + Math.sin(S.t * 0.07) * 0.3, ly = 0.6 + Math.cos(S.t * 0.05) * 0.2;
      TEX.glow(ctx, lx, ly, 3.2, 'rgba(255,214,150,0.22)', 1);
      WORLD.drawBook(ctx, S.t);
      for (let i = 1; i < 4; i++) if (!S.slots[i]) WORLD.drawEmptySlot(ctx, i, S.t, slotGlow(i));
    }
    for (let i = 0; i < 4; i++) { const r = S.slots[i]; if (r && !r.drag && !(r.anim && i > 0)) WORLD.drawRoom(ctx, r, S.t); }
    for (const [a, b, sd] of PAIRS) { const br = S.bridges[a + '' + b]; if (br && br.amt > 0) WORLD.drawBridge(ctx, a, b, sd, br.amt, S.t, br.glow); }
    FX.drawTrail(ctx, S.trail, S.trailSweep, S.trailAlpha, S.t);
    BALL.draw(ctx);
    if (S.cardsIn) {
      for (const r of cards) if (r.slot < 0 && !r.drag) WORLD.drawRoom(ctx, r, S.t);
      for (let i = 1; i < 4; i++) { const r = S.slots[i]; if (r && r.anim) WORLD.drawRoom(ctx, r, S.t); }
    }
    if (S.drag && S.drag.kind === 'card') WORLD.drawRoom(ctx, S.drag.room, S.t);
    if (S.drag && S.drag.kind === 'piece') {
      const r = S.drag.room;
      ctx.save(); ctx.translate(r.cx, r.cy); ctx.rotate(r.ang); ctx.scale(r.sc, r.sc); ctx.translate(-0.5, -0.5);
      WORLD.drawPiece(ctx, r, S.drag.p, WORLD.cam.s * DPR * r.sc);
      ctx.restore();
    }
    const hh = drawHintWorld();
    FX.drawWorld(ctx, S.t);
    // 画面座標
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (S.dark > 0.001) {
      const [x0, y0] = WORLD.toScreen(0, 0), [x1, y1] = WORLD.toScreen(1, 1);
      FX.drawDark(ctx, VW, VH, [x0, y0, x1 - x0, y1 - y0], S.dark, S.t);
    }
    if (hh) { const [hx, hy] = WORLD.toScreen(hh.wx, hh.wy); FX.hand(ctx, hx, hy, Math.max(0.8, Math.min(1.4, Math.min(VW, VH) / 600)), hh.press, hh.fade * 0.95); }
    FX.vignette(ctx, VW, VH, 0.32);
  }
  // ---- ループ ----
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    GM.update(dt);
    render();
    requestAnimationFrame(frame);
  }
  // 先に絵を用意する
  living.ensureCache(WORLD.cam.s * WORLD.DPR * 1.15);
  setTimeout(() => { const s2 = WORLD.camFor(2).s * WORLD.DPR * 1.15; for (const r of cards) r.ensureCache(s2); }, 300);
  requestAnimationFrame(frame);

  // ---- テスト・撮影用 ----
  window.GAME = {
    S, rooms, BALL, GM,
    step(sec, fps = 30) { const n = Math.round(sec * fps); for (let i = 0; i < n; i++) GM.update(1 / fps); render(); },
    toPhase2() {
      const p = living.piece('F'); GM.placePiece(living, p, true, 0.01);
      S.solved = true; S.phase = 'zoom'; S.zoomT = 3.3; BALL.b.mode = 'inbox';
      this.step(0.1);
    },
    place(id, slot) { const r = rooms.find(q => q.def.id === id); GM.pickCard(r); GM.placeCard(r, slot); },
    center(id, type) { const r = rooms.find(q => q.def.id === id); const p = type ? r.piece(type) : r.pieces.find(q => q.atCenter); if (p) GM.placePiece(r, p, !!type, 0.01); },
    render,
  };
})();
