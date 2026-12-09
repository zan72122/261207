'use strict';
(function () {
  const X = window.X,
    W = X.W,
    S = X.S;
  const glc = document.getElementById('gl');
  const ov = document.getElementById('ov');
  const octx = ov.getContext('2d');
  const fishC = document.createElement('canvas');
  const fctx = fishC.getContext('2d');

  const G = (X.G = {
    t: 0,
    ripples: [],
    turb: 0.1,
    phase: 'ready',
    cam: null,
    speedMul: parseFloat(X.Q.speed || '1') || 1,
  });

  G.addRipple = function (x, y, s) {
    G.ripples.push({ x, y, t: G.t, s: s === undefined ? 1 : s });
    if (G.ripples.length > 16) G.ripples.splice(0, G.ripples.length - 16);
  };

  function computeCam() {
    const Wc = Math.max(1, window.innerWidth),
      Hc = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const f = W.fit;
    const fw = f.x1 - f.x0,
      fh = f.y1 - f.y0;
    let s = Math.min(Wc / fw, Hc / fh);
    const cx = (f.x0 + f.x1) / 2,
      cy = (f.y0 + f.y1) / 2;
    let k = s * dpr;
    // keep textures within safe limits
    const maxDim = 4096;
    let Wd = Math.round(Wc * dpr),
      Hd = Math.round(Hc * dpr);
    if (Wd > maxDim || Hd > maxDim) {
      const r = maxDim / Math.max(Wd, Hd);
      Wd = Math.round(Wd * r);
      Hd = Math.round(Hd * r);
      k *= r;
    }
    return { Wc, Hc, dpr, s, k, Wd, Hd, cx, cy, vx0: cx - Wc / (2 * s), vy0: cy - Hc / (2 * s), vw: Wc / s, vh: Hc / s };
  }

  let resizeTimer = 0;
  function resize() {
    const cam = (G.cam = computeCam());
    for (const c of [glc, ov]) {
      c.width = cam.Wd;
      c.height = cam.Hd;
      c.style.width = cam.Wc + 'px';
      c.style.height = cam.Hc + 'px';
    }
    fishC.width = Math.max(2, Math.round(cam.Wd * 0.5));
    fishC.height = Math.max(2, Math.round(cam.Hd * 0.5));
    const terr = X.Terrain.paint(cam);
    X.GLR.setTerrain(terr, cam);
    if (X.Props && X.Props.onResize) X.Props.onResize(cam);
  }
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 250);
  });

  // world transform for overlay / fish canvases
  G.toWorld = function (ctx, scale) {
    const cam = G.cam,
      k = cam.k * scale;
    ctx.setTransform(k, 0, 0, k, -cam.vx0 * k, -cam.vy0 * k);
  };
  G.screenToWorld = function (sx, sy) {
    const cam = G.cam;
    return [cam.vx0 + sx / cam.s, cam.vy0 + sy / cam.s];
  };

  // ---------------- input ----------------
  const ptrs = new Map();
  function onDown(e) {
    e.preventDefault();
    if (X.Audio) X.Audio.unlock();
    const [x, y] = G.screenToWorld(e.clientX, e.clientY);
    ptrs.set(e.pointerId, { x0: x, y0: y, x, y, t0: G.t, moved: 0, lastX: x, lastY: y });
    try {
      ov.setPointerCapture(e.pointerId);
    } catch (er) {}
    if (X.Game) X.Game.pointerDown(x, y, e.pointerId);
  }
  function onMove(e) {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    e.preventDefault();
    const [x, y] = G.screenToWorld(e.clientX, e.clientY);
    const dd = Math.hypot(x - p.lastX, y - p.lastY);
    p.moved += dd;
    p.lastX = p.x;
    p.lastY = p.y;
    p.x = x;
    p.y = y;
    p.lastX = x;
    p.lastY = y;
    if (X.Game) X.Game.pointerMove(x, y, dd, p, e.pointerId);
  }
  function onUp(e) {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    e.preventDefault();
    ptrs.delete(e.pointerId);
    const isTap = p.moved < 18 && G.t - p.t0 < 0.6;
    if (X.Game) X.Game.pointerUp(p.x, p.y, isTap, p, e.pointerId);
  }
  ov.addEventListener('pointerdown', onDown, { passive: false });
  ov.addEventListener('pointermove', onMove, { passive: false });
  ov.addEventListener('pointerup', onUp, { passive: false });
  ov.addEventListener('pointercancel', onUp, { passive: false });
  ov.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());
  document.addEventListener('visibilitychange', () => {
    if (X.Audio) X.Audio.setPaused(document.hidden);
  });

  // ---------------- loop ----------------
  let last = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    const now = ts / 1000;
    let dt = last ? now - last : 1 / 60;
    last = now;
    if (dt > 0.05) dt = 0.05;
    if (dt <= 0) return;
    G.fps = G.fps ? G.fps * 0.95 + (1 / dt) * 0.05 : 60;
    dt *= G.speedMul;
    stepAll(dt);
    render();
  }

  function stepAll(dt) {
    G.t += dt;
    if (X.Game) X.Game.update(dt);
    S.update(dt);
    // expire ripples
    while (G.ripples.length && G.t - G.ripples[0].t > 3.5) G.ripples.shift();
  }

  function render() {
    const cam = G.cam;
    // fish layer (under water)
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.clearRect(0, 0, fishC.width, fishC.height);
    G.toWorld(fctx, 0.5);
    if (X.Fish) X.Fish.draw(fctx);
    S.pack();
    const R = X.GLR;
    R.uploadSim(S);
    R.uploadFish(fishC);
    R.draw(G.t, G.turb, G.ripples);
    // overlay
    octx.setTransform(1, 0, 0, 1, 0, 0);
    octx.clearRect(0, 0, ov.width, ov.height);
    G.toWorld(octx, 1);
    if (X.Game) X.Game.drawOverlay(octx);
  }

  // ---------------- boot ----------------
  function boot() {
    S.init();
    if (!X.GLR.init(glc)) {
      document.body.style.background = '#8fb456';
      return;
    }
    const th = X.Terrain.heightTex();
    X.GLR.setTH(th.data, th.w, th.h, th.rect);
    resize();
    if (X.Game) X.Game.init();
    // optional fast-forward for verification (?skip=seconds)
    const skip = parseFloat(X.Q.skip || '0');
    if (skip > 0) {
      const n = Math.round(skip * 30);
      for (let i = 0; i < n; i++) stepAll(1 / 30);
    }
    requestAnimationFrame(frame);
    setTimeout(() => {
      const v = document.getElementById('veil');
      if (v) v.style.opacity = '0';
      setTimeout(() => v && v.remove(), 1200);
    }, 60);
    G.ready = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();
