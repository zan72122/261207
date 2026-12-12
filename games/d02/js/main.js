'use strict';
/* ひとふで ジャンプだい — 本体 */
(function () {
  var L = G.L;
  var canvas = document.getElementById('c');
  var ctx = canvas.getContext('2d');
  var ready = false;
  var activeId = null;
  var lastInput = -10;
  var speed = 1;
  try {
    var m = /[?&]speed=([0-9.]+)/.exec(location.search);
    if (m) speed = U.clamp(parseFloat(m[1]) || 1, 0.1, 8);
  } catch (e) { }

  // ---------- 画面サイズ ----------
  function resize() {
    var cw = window.innerWidth || 1194, ch = window.innerHeight || 834;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var aspect = cw / ch;
    var Wl, Hl;
    if (aspect >= 1.2) { Hl = 834; Wl = 834 * aspect; }
    else { Wl = 1000; Hl = 1000 / aspect; }
    var oldW = G.W, oldPath = L.pathY;
    G.W = Wl; G.H = Hl; G.scale = ch / Hl; G.dpr = dpr;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Scene.layout(Wl, Hl);
    if (ready) {
      var sx = Wl / oldW, dy = L.pathY - oldPath;
      if (sx !== 1 || dy !== 0) {
        Bands.rescale(sx, dy); Flora.rescale(sx, dy); FX.rescale(sx, dy); Animals.rescale(sx, dy);
      }
    }
    Scene.renderBG();
    FX.makeSprites();
    Flora.resetCache();
  }

  function toWorld(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * G.W, y: (e.clientY - r.top) / r.height * G.H };
  }

  // ---------- 入力 ----------
  function onDown(e) {
    e.preventDefault();
    Sound.init();
    if (activeId !== null) return;
    activeId = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { }
    var p = toWorld(e);
    Bands.begin(p.x, p.y);
    Sound.stretchStart();
    lastInput = G.t;
    Hint.cancel();
  }
  function onMove(e) {
    if (e.pointerId !== activeId) return;
    e.preventDefault();
    var evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [e];
    if (!evs.length) evs = [e];
    for (var i = 0; i < evs.length; i++) { var p = toWorld(evs[i]); Bands.move(p.x, p.y); }
    lastInput = G.t;
  }
  function onUp(e) {
    if (e.pointerId !== activeId) return;
    e.preventDefault();
    activeId = null;
    lastInput = G.t;
    var res = Bands.end();
    if (!res) return;
    if (res.type === 'band') { Animals.notifyBand(); return; }
    tap(res.x, res.y);
  }

  function tap(x, y) {
    if (Animals.tapAt(x, y)) return;
    if (Bands.tapAt(x, y)) return;
    if (Flora.tapAt(x, y)) { Sound.sparkle(); return; }
    if (Scene.inPond(x, y, 0)) {
      Scene.addRipple(x, y, 40); Scene.addRipple(x, y, 22);
      Scene.attractKoi(x, y);
      Sound.plip(1);
      return;
    }
    FX.ring(x, y);
    Sound.squeakTap();
  }

  canvas.addEventListener('pointerdown', onDown, { passive: false });
  canvas.addEventListener('pointermove', onMove, { passive: false });
  canvas.addEventListener('pointerup', onUp, { passive: false });
  canvas.addEventListener('pointercancel', onUp, { passive: false });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('touchend', function () { Sound.init(); }, { passive: true });
  document.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); });
  window.addEventListener('resize', function () { resize(); });
  window.addEventListener('orientationchange', function () { setTimeout(resize, 200); });

  // ---------- ヒントの手（文字なし） ----------
  var Hint = (function () {
    var state = 'off', t = 0, cycles = 0, from = null, to = null, alpha = 0, autoPts = null, autoCol = null;
    var MOVE = 1.5;
    function cancel() { state = 'off'; t = 0; cycles = 0; autoPts = null; }
    function plan(a) {
      var x = a.x;
      from = { x: x - 92, y: L.pathY - 118 };
      to = { x: x + 52, y: L.pathY - 82 };
    }
    function update(dt) {
      var a = Animals.current();
      var idle = G.t - lastInput;
      var need = a && a.state === 'wait' && a.waitT > 2.2 && idle > 3 && !Bands.drawing();
      if (state === 'off') {
        alpha = Math.max(0, alpha - dt * 3);
        if (need) { plan(a); state = 'show'; t = 0; cycles = 0; }
        return;
      }
      if (!need) { state = 'off'; autoPts = null; return; }
      t += dt;
      if (state === 'show') {
        alpha = Math.min(1, t / 0.3);
        if (t > MOVE + 0.5) alpha = Math.max(0, 1 - (t - MOVE - 0.5) / 0.4);
        if (t > MOVE + 1.4) {
          cycles++; t = 0;
          if (cycles >= 2) { state = 'auto'; autoPts = []; autoCol = Bands.nextColor(); }
        }
      } else if (state === 'auto') {
        alpha = Math.min(1, t / 0.3);
        var p = handPos();
        if (t > 0.25 && t < 0.25 + MOVE) {
          if (!autoPts.length || U.dist(autoPts[autoPts.length - 1].x, autoPts[autoPts.length - 1].y, p.x, p.y) > 4) autoPts.push({ x: p.x, y: p.y });
        }
        if (t >= 0.25 + MOVE) {
          if (autoPts.length > 2) { Bands.createAuto(autoPts); Animals.notifyBand(); }
          autoPts = null; state = 'off'; lastInput = G.t - 1;
        }
      }
    }
    function handPos() {
      var k;
      if (state === 'auto') k = U.easeInOut(U.clamp((t - 0.25) / MOVE, 0, 1));
      else k = U.easeInOut(U.clamp((t - 0.3) / MOVE, 0, 1));
      var wob = Math.sin(k * Math.PI * 2) * 6;
      return { x: U.lerp(from.x, to.x, k), y: U.lerp(from.y, to.y, k) + wob, k: k };
    }
    function drawHand(c, x, y, a, press) {
      c.save();
      c.globalAlpha = a;
      c.translate(x, y);
      c.rotate(-0.35);
      var s = 1.15 * (press ? 0.94 : 1);
      c.scale(s, s);
      c.fillStyle = 'rgba(40,50,40,0.18)';
      c.beginPath(); c.ellipse(6, 30, 20, 9, 0, 0, Math.PI * 2); c.fill();
      // 指と手のひら
      c.fillStyle = '#ffffff'; c.strokeStyle = 'rgba(120,110,100,0.7)'; c.lineWidth = 1.6; c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(-5, 2);
      c.quadraticCurveTo(-5, -4, 0, -4);
      c.quadraticCurveTo(5, -4, 5, 2);
      c.lineTo(5, 22);
      c.quadraticCurveTo(9, 18, 13, 21);
      c.quadraticCurveTo(17, 19, 20, 23);
      c.quadraticCurveTo(24, 22, 26, 27);
      c.lineTo(26, 40);
      c.quadraticCurveTo(24, 54, 10, 56);
      c.quadraticCurveTo(-6, 56, -10, 44);
      c.lineTo(-16, 30);
      c.quadraticCurveTo(-18, 24, -12, 24);
      c.lineTo(-5, 31);
      c.closePath();
      c.fill(); c.stroke();
      c.strokeStyle = 'rgba(150,140,130,0.5)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(13, 21); c.lineTo(13, 30); c.moveTo(20, 23); c.lineTo(20, 31); c.stroke();
      c.fillStyle = 'rgba(255,220,220,0.6)'; c.beginPath(); c.ellipse(0, 0, 2.6, 2, 0, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    function draw(c) {
      if (state === 'off' && alpha <= 0) return;
      if (!from) return;
      var p = handPos();
      if (state === 'show' && p.k > 0) {
        c.save();
        c.globalAlpha = alpha * 0.85;
        c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 7; c.lineCap = 'round';
        c.setLineDash([0.1, 15]);
        c.beginPath(); c.moveTo(from.x, from.y);
        var n = 24;
        for (var i = 1; i <= n; i++) {
          var kk = p.k * i / n;
          c.lineTo(U.lerp(from.x, to.x, kk), U.lerp(from.y, to.y, kk) + Math.sin(kk * Math.PI * 2) * 6);
        }
        c.stroke();
        c.setLineDash([]);
        c.restore();
      }
      if (state === 'auto' && autoPts && autoPts.length > 1) Bands.drawMat(c, autoPts, autoCol);
      var press = (state === 'show' && t > 0.3 && t < MOVE + 0.3) || (state === 'auto' && t > 0.25);
      // 押すまえの「とん」：輪がひろがる
      if (state === 'show' && t > 0.15 && t < 0.6) {
        var rk = (t - 0.15) / 0.45;
        c.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - rk)) + ')'; c.lineWidth = 3;
        c.beginPath(); c.ellipse(from.x, from.y, 8 + rk * 22, 8 + rk * 22, 0, 0, Math.PI * 2); c.stroke();
      }
      drawHand(c, p.x, p.y, alpha, press);
    }
    return { update: update, draw: draw, cancel: cancel };
  })();

  // ---------- ループ ----------
  var last = 0;
  function frame(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    dt *= speed;
    var steps = dt > 0.05 ? Math.ceil(dt / 0.033) : 1;
    var sdt = dt / steps;
    var p0 = window.__perf ? performance.now() : 0;
    for (var i = 0; i < steps; i++) step(sdt);
    render(dt);
    if (window.__perf) { window.__perf.push(performance.now() - p0); if (window.__perf.length > 2000) window.__perf.shift(); }
    requestAnimationFrame(frame);
  }

  function step(dt) {
    G.t += dt;
    var t = G.t;
    G.wind = U.clamp(0.45 + 0.3 * Math.sin(t * 0.21) + 0.2 * Math.sin(t * 0.53 + 1) + 0.1 * Math.sin(t * 1.7), 0, 1);
    Bands.update(dt);
    Animals.update(dt);
    Flora.update(dt);
    FX.update(dt);
    Scene.updatePond(dt);
    Hint.update(dt);
    Sound.update(t);
  }

  function reflect(c) {
    Bands.drawReflection(c);
    Animals.drawReflection(c);
  }

  function render(dt) {
    var k = G.scale * G.dpr;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    Scene.drawBG(ctx);
    Scene.drawClouds(ctx, dt);
    Scene.drawTree(ctx);
    Scene.drawPond(ctx, G.t, reflect);
    FX.drawGround(ctx);
    Flora.drawBack(ctx);
    Scene.drawFence(ctx, false);
    Animals.drawBackFriends(ctx);
    Animals.drawShadows(ctx);
    Bands.draw(ctx);
    Animals.drawMain(ctx);
    Scene.drawFence(ctx, true);
    Flora.drawFront(ctx);
    FX.drawAir(ctx);
    Flora.drawSeeds(ctx);
    Flora.drawFlies(ctx);
    Scene.drawTufts(ctx, G.t);
    Bands.drawStroke(ctx);
    Hint.draw(ctx);
  }

  resize();
  ready = true;
  // テスト用の窓口
  window.__d02 = { G: G, Animals: Animals, Bands: Bands, Flora: Flora, FX: FX, Scene: Scene, tap: tap, Hint: Hint };
  requestAnimationFrame(frame);
})();
