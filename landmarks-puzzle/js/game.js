/* せかいのたてもの — ゲーム本体（状態・入力・トレイ・吸着・完成の夜と花火・描画） */
(function (LM) {
  'use strict';
  var D = window.LM_DATA;
  var W = LM.W, H = LM.H, MAP_Y = LM.MAP_Y, PAD = LM.PAD;
  var clamp = LM.clamp, lerp = LM.lerp, rand = LM.rand;
  var params = new URLSearchParams(location.search);
  var SPEED = Math.max(0.1, parseFloat(params.get('speed')) || 1); // 検証用の早送り（画面には何も出ない）

  var ease = {
    outQuad: function (t) { return 1 - (1 - t) * (1 - t); },
    outCubic: function (t) { return 1 - Math.pow(1 - t, 3); },
    inOutSine: function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; },
    outBack: function (t) { var c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    smooth: function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  };

  // ---- 外から足す仕組み（音声・ヒントなど後の BRIEF 用のつなぎ目） ----
  var handlers = {};
  LM.on = function (name, fn) { (handlers[name] = handlers[name] || []).push(fn); };
  function emit(name) {
    var a = Array.prototype.slice.call(arguments, 1), list = handlers[name] || [];
    for (var i = 0; i < list.length; i++) { try { list[i].apply(null, a); } catch (e) { if (window.console) console.error(e); } }
  }
  LM.emit = emit;

  // ---- 設定（難易度などで後から変わる値） ----
  LM.cfg = {
    dropR: 130,     // 離したときにはまる距離（ワールド単位。11インチ iPad でほぼ 0.5pt）
    magnetR: 64,    // 持ったまま近づけると吸い付く距離
    pullR: 190,     // この距離から少しずつ引き寄せる
    easy: false     // やさしいモード（BRIEF8）
  };
  function reach() { return LM.cfg.easy ? 2.75 : 1; }

  // ---- キャンバスと画面合わせ ----
  var bgCanvas = document.getElementById('bg');
  var canvas = document.getElementById('stage');
  var ctx = canvas.getContext('2d');
  var bctx = bgCanvas.getContext('2d');
  var view = { scale: 1, ox: 0, oy: 0, dpr: 1, k: 1, cw: 0, ch: 0 };

  // ---- ピース ----
  var pieces = [];
  var byId = {};
  D.pieces.forEach(function (pc, i) {
    var p = {
      id: pc.id, pc: pc, idx: i,
      w: pc.bbox[2], h: pc.bbox[3],
      sx: pc.bbox[0], sy: pc.bbox[1] + MAP_Y, // スロットの左上（ワールド）
      state: 'queue', x: 0, y: 0, pad: -1,
      appearT: -9, joyT: -9, flashT: -9, wobbleT: -9, light: 0, spr: null, fade: 1
    };
    pieces.push(p);
    byId[p.id] = p;
  });
  LM.pieces = pieces;
  LM.byId = byId;
  function center(p) { return [p.x + p.w / 2, p.y + p.h / 2]; }
  function slotCenter(p) { return [p.sx + p.w / 2, p.sy + p.h / 2]; }
  LM.slotCenter = slotCenter;
  function padPos(i, p) { return [LM.padX(i) - p.w / 2, LM.BASELINE - p.h]; }

  // ---- 状態 ----
  var state = {
    t: 0, pads: [null, null, null, null], queue: [], drag: null, placed: 0,
    finale: null, morning: null, fx: [], fireworks: [], press: null, lastAction: 0, game: 0
  };
  LM.state = state;

  // 背景の見た目（BRIEF3 で難易度により変わる。MVP は灰色のスロット）
  LM.look = {
    slot: function () { return { rim: '#8f97a3', fill: '#c9ced6', ow: 5 }; },
    country: function () { return 0; },
    dots: 1
  };

  // 出す順番（BRIEF3 で変わる。MVP はランダム）
  LM.makeQueue = function () { return LM.shuffle(pieces.slice()); };

  function newGame() {
    state.game++;
    state.placed = 0;
    state.finale = null;
    state.fireworks.length = 0;
    state.pads = [null, null, null, null];
    pieces.forEach(function (p) { p.state = 'queue'; p.pad = -1; p.light = 0; p.fade = 1; });
    state.queue = LM.makeQueue();
    for (var i = 0; i < 4; i++) deal(i, 0.25 + i * 0.12);
    state.lastAction = state.t;
    emit('newgame');
  }
  LM.newGame = newGame;

  function deal(i, delay) {
    if (!state.queue.length) { state.pads[i] = null; return; }
    var p = state.queue.shift();
    p.state = 'tray';
    p.pad = i;
    var pp = padPos(i, p);
    p.x = pp[0]; p.y = pp[1];
    p.appearT = state.t + (delay || 0);
    p.rot = 0;
    state.pads[i] = p;
    emit('dealt', p);
  }
  // 並び替え（レベル変更などで残りの順番を作り直すとき用）
  LM.trayPieces = function () { return state.pads.filter(function (p) { return p && p.state === 'tray'; }); };

  // ---- 効果 ----
  function sparkle(x, y, n, colors, speed) {
    for (var i = 0; i < n; i++) {
      var a = rand(0, Math.PI * 2), v = rand(0.4, 1) * (speed || 260);
      state.fx.push({ kind: 'spark', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: rand(0.5, 0.9), t0: state.t,
        r: rand(7, 13), c: colors[i % colors.length] });
    }
  }

  function snap(p) {
    var from = [p.x, p.y];
    p.state = 'snap';
    p.from = from;
    p.t0 = state.t;
    p.dur = 0.16;
    if (p.pad >= 0 && state.pads[p.pad] === p) {
      var pad = p.pad;
      state.pads[pad] = null;
      setTimeout(function () { if (state.pads[pad] === null && !state.finale) deal(pad, 0); }, 450 / SPEED);
    }
    p.pad = -1;
    if (state.drag && state.drag.p === p) state.drag = null;
  }
  function settle(p) {
    p.state = 'placed';
    p.x = p.sx; p.y = p.sy;
    p.joyT = state.t;
    p.flashT = state.t;
    state.placed++;
    state.lastAction = state.t;
    var c = slotCenter(p);
    sparkle(c[0], c[1], 14, ['#ffe27a', '#ffffff', p.pc.color], 300);
    emit('snap', p.id);
    emit('placed', p.id);
    if (state.placed === pieces.length) startFinale();
  }
  function sendBack(p, wrong) {
    p.state = 'back';
    p.from = [p.x, p.y];
    p.to = padPos(p.pad, p);
    p.t0 = state.t;
    p.dur = wrong ? 0.55 : 0.35;
    if (wrong) p.wobbleT = state.t + p.dur;
    if (state.drag && state.drag.p === p) state.drag = null;
    if (wrong) emit('wrong', p.id);
  }

  // ---- 完成：夜になって明かりが灯り、花火 ----
  function startFinale() {
    state.finale = { t0: state.t, order: pieces.slice().sort(function (a, b) { return a.pc.anchor[0] - b.pc.anchor[0]; }), nextFw: 0 };
    state.lastAction = state.t;
    emit('complete');
  }
  function nightLevel() {
    var n = 0;
    if (state.finale) n = ease.smooth((state.t - state.finale.t0 - 1.0) / 2.5);
    if (state.morning) n = Math.min(n, 1 - ease.smooth((state.t - state.morning.t0) / 1.2));
    return n;
  }
  LM.nightLevel = nightLevel;
  function launchFirework(big) {
    var x = rand(200, W - 200), y = rand(MAP_Y + 120, MAP_Y + 620);
    var palette = [['#ffd75e', '#ff9e5e'], ['#7fe0ff', '#ffffff'], ['#ff8fc7', '#ffd1ea'], ['#a7f28b', '#fff7a8'], ['#c9a3ff', '#ffffff']];
    var pal = palette[Math.floor(Math.random() * palette.length)];
    state.fireworks.push({ kind: 'rocket', x0: x + rand(-60, 60), y0: LM.TRAY_Y + 20, x: x, y: y, t0: state.t, dur: rand(0.7, 1.0), pal: pal, big: big });
  }
  function burstFirework(r) {
    var n = r.big ? 64 : 46, sp = r.big ? 520 : 420;
    state.fireworks.push({ kind: 'flash', x: r.x, y: r.y, t0: state.t, life: 0.5, c: r.pal[0], R: r.big ? 260 : 200 });
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05), v = sp * rand(0.8, 1);
      state.fireworks.push({ kind: 'ember', x: r.x, y: r.y, px: r.x, py: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t0: state.t, life: rand(1.2, 1.7),
        c: r.pal[i % 2], r: r.big ? 11 : 9 });
    }
    emit('firework');
  }
  function replayButton() { return { x: W / 2, y: (LM.TRAY_Y + H) / 2 + 6, r: 120 }; }
  function replayVisible() { return state.finale && !state.morning && state.t - state.finale.t0 > 9; }
  function startMorning() {
    state.morning = { t0: state.t };
    state.lastAction = state.t;
    pieces.forEach(function (p, i) { p.popT = state.t + 0.4 + i * 0.05; });
    setTimeout(function () { state.morning = null; newGame(); }, 1500 / SPEED);
    emit('replay');
  }

  // ---- 入力 ----
  function toWorld(e) {
    return [(e.clientX - view.ox) / view.scale, (e.clientY - view.oy) / view.scale];
  }
  LM.toScreen = function (x, y) { return [view.ox + x * view.scale, view.oy + y * view.scale]; };
  var uiHit = []; // 大人用の小さなボタン（後の BRIEF で足す）： { hit(x,y) → bool, down(e,x,y), up(e,x,y), move }
  LM.addUi = function (u) { uiHit.push(u); };
  LM.overlays = []; // 一番上に描くもの（大人用の小さなボタン・ひらがなの帯など）

  function pickTray(x, y) {
    if (state.finale) return null;
    var best = null, bd = 1e9;
    for (var i = 0; i < 4; i++) {
      var p = state.pads[i];
      if (!p || p.state !== 'tray' || state.t < p.appearT) continue;
      // トレイの台の横幅いっぱいと、ピースの外形（＋余白）をつかめる場所にする
      var inCell = y > LM.TRAY_Y - 10 && Math.abs(x - LM.padX(i)) < 300;
      var inBox = x > p.x - 40 && x < p.x + p.w + 40 && y > p.y - 40 && y < p.y + p.h + 40;
      if (!inCell && !inBox) continue;
      var c = center(p), d = Math.hypot(c[0] - x, c[1] - y);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }
  function pickPlaced(x, y) {
    var best = null, bd = 1e9;
    for (var i = 0; i < pieces.length; i++) {
      var p = pieces[i];
      if (p.state !== 'placed') continue;
      if (x < p.x - 20 || x > p.x + p.w + 20 || y < p.y - 20 || y > p.y + p.h + 20) continue;
      var c = center(p), d = Math.hypot(c[0] - x, c[1] - y);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }

  function onDown(e) {
    e.preventDefault();
    var w = toWorld(e), x = w[0], y = w[1];
    for (var i = 0; i < uiHit.length; i++) {
      if (uiHit[i].hit(x, y)) { state.press = { ui: uiHit[i], id: e.pointerId, x: x, y: y }; uiHit[i].down(e, x, y); return; }
    }
    if (state.drag) return;
    state.lastAction = state.t;
    if (replayVisible()) {
      var b = replayButton();
      if (Math.hypot(x - b.x, y - b.y) < b.r + 30) { startMorning(); return; }
    }
    var p = pickTray(x, y);
    if (p) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 古いブラウザ */ }
      p.state = 'drag';
      state.drag = { p: p, id: e.pointerId, gx: x - p.x, gy: y - p.y, px: x, py: y, t0: state.t, tx: p.x, ty: p.y };
      emit('hold', p.id);
      return;
    }
    var q = pickPlaced(x, y);
    if (q) state.press = { placed: q, id: e.pointerId, x: x, y: y };
  }
  function onMove(e) {
    var w = toWorld(e);
    if (state.press && state.press.id === e.pointerId && state.press.ui && state.press.ui.move) state.press.ui.move(e, w[0], w[1]);
    var d = state.drag;
    if (!d || d.id !== e.pointerId) return;
    e.preventDefault();
    d.px = w[0]; d.py = w[1];
    state.lastAction = state.t;
  }
  function onUp(e) {
    var w = toWorld(e), x = w[0], y = w[1];
    var pr = state.press;
    if (pr && pr.id === e.pointerId) {
      state.press = null;
      if (pr.ui) { pr.ui.up(e, x, y); return; }
      if (pr.placed && Math.hypot(x - pr.x, y - pr.y) < 30) {
        pr.placed.joyT = state.t;
        emit('tapPlaced', pr.placed.id);
      }
      return;
    }
    var d = state.drag;
    if (!d || d.id !== e.pointerId) return;
    var p = d.p;
    state.drag = null;
    state.lastAction = state.t;
    if (e.type === 'pointercancel') { sendBack(p, false); return; }
    // 指の位置（ピースが追いつく前でも）と、いま描いている位置の近いほうで判定する（すばやく離しても公平に）
    var fx = x - d.gx, fy = y - d.gy - 34;
    var dist = Math.min(Math.hypot(p.x - p.sx, p.y - p.sy), Math.hypot(fx - p.sx, fy - p.sy));
    if (dist < LM.cfg.dropR * reach()) snap(p);
    else if (d.py < LM.TRAY_Y - 20) sendBack(p, true);   // 地図の上で離した＝はまらない場所
    else sendBack(p, false);                             // トレイに戻しただけ
  }
  function dropDrag() {
    if (state.drag) sendBack(state.drag.p, false);
    state.drag = null;
    state.press = null;
  }
  window.addEventListener('blur', dropDrag);
  document.addEventListener('visibilitychange', function () { if (document.hidden) dropDrag(); });
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  ['gesturestart', 'gesturechange', 'touchmove', 'contextmenu', 'dblclick'].forEach(function (n) {
    document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false });
  });

  // ---- いつも少し動いているもの（海のきらめき・雲・飛行機） ----
  var glints = [], clouds = [];
  function makeAmbient() {
    var land = new Path2D(D.map.land);
    var c = document.createElement('canvas'); c.width = 4; c.height = 4;
    var g = c.getContext('2d');
    var tries = 0;
    while (glints.length < 80 && tries++ < 6000) {
      var x = rand(20, D.map.W - 20), y = rand(20, D.map.H - 20);
      if (g.isPointInPath(land, x, y)) continue;
      var bad = false;
      for (var i = 0; i < pieces.length; i++) {
        var b = pieces[i].pc.bbox;
        if (x > b[0] - 30 && x < b[0] + b[2] + 30 && y > b[1] - 30 && y < b[1] + b[3] + 30) { bad = true; break; }
      }
      if (bad) continue;
      glints.push({ x: x, y: y + MAP_Y, ph: rand(0, 10), sp: rand(0.25, 0.6), s: rand(0.7, 1.2) });
    }
    for (var k = 0; k < 6; k++) {
      var blobs = [];
      var n = 4 + Math.floor(Math.random() * 3);
      for (var j = 0; j < n; j++) blobs.push([j * 34 - n * 17 + rand(-8, 8), rand(-14, 8), rand(26, 44)]);
      clouds.push({ x: rand(0, W), y: rand(MAP_Y + 60, MAP_Y + D.map.H - 120), v: rand(9, 18), blobs: blobs, a: rand(0.35, 0.5) });
    }
  }
  var plane = { t0: 6, x: -200, y: 0, vx: 0, vy: 0, on: false };
  function updatePlane() {
    if (!plane.on && state.t > plane.t0) {
      plane.on = true;
      var ltr = Math.random() < 0.5;
      plane.x = ltr ? -120 : W + 120;
      plane.y = rand(MAP_Y + 150, MAP_Y + 900);
      plane.vx = (ltr ? 1 : -1) * rand(70, 95);
      plane.vy = rand(-10, 10);
      plane.trail = [];
    }
    if (plane.on && (plane.x < -200 || plane.x > W + 200)) { plane.on = false; plane.t0 = state.t + rand(14, 26); }
  }

  // ---- 更新 ----
  var last = 0;
  function update(dt) {
    state.t += dt;
    var t = state.t;
    // ドラッグ中：指について行き、正しいスロットの近くで引き寄せられ、もっと近いと吸い付く
    var d = state.drag;
    if (d) {
      var p = d.p;
      var lift = 34 * ease.outQuad(clamp((t - d.t0) / 0.15, 0, 1));
      var tx = d.px - d.gx, ty = d.py - d.gy - lift;
      var dist = Math.hypot(tx - p.sx, ty - p.sy);
      var pr = LM.cfg.pullR * reach();
      if (dist < pr) {
        var pull = Math.pow(1 - dist / pr, 2) * 0.55;
        tx = lerp(tx, p.sx, pull); ty = lerp(ty, p.sy, pull);
      }
      var k = Math.min(1, dt * 28);
      p.x = lerp(p.x, tx, k); p.y = lerp(p.y, ty, k);
      LM.nearTarget = dist < LM.cfg.dropR * reach() ? p : null;
      if (Math.hypot(p.x - p.sx, p.y - p.sy) < LM.cfg.magnetR * reach()) snap(p);
    } else LM.nearTarget = null;

    for (var i = 0; i < pieces.length; i++) {
      var q = pieces[i];
      if (q.state === 'snap' || q.state === 'back') {
        var u = clamp((t - q.t0) / q.dur, 0, 1);
        var to = q.state === 'snap' ? [q.sx, q.sy] : q.to;
        var e = q.state === 'snap' ? u * u : ease.inOutSine(u); // はまるときは最後にスッと加速（吸い込まれる感じ）
        q.x = lerp(q.from[0], to[0], e);
        q.y = lerp(q.from[1], to[1], e) - (q.state === 'back' ? Math.sin(Math.PI * u) * 60 : 0);
        if (u >= 1) {
          if (q.state === 'snap') settle(q);
          else { q.state = 'tray'; q.x = to[0]; q.y = to[1]; }
        }
      }
    }
    // 効果
    for (var j = state.fx.length - 1; j >= 0; j--) {
      var f = state.fx[j];
      if (t - f.t0 > f.life) { state.fx.splice(j, 1); continue; }
      f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; f.vx *= 1 - dt * 1.5;
    }
    // 雲・飛行機
    for (var c = 0; c < clouds.length; c++) {
      var cl = clouds[c];
      cl.x += cl.v * dt;
      if (cl.x > W + 200) { cl.x = -200; cl.y = rand(MAP_Y + 60, MAP_Y + D.map.H - 120); }
    }
    updatePlane();
    if (plane.on) {
      plane.x += plane.vx * dt; plane.y += plane.vy * dt;
      plane.trail.push([plane.x, plane.y, t]);
      while (plane.trail.length && t - plane.trail[0][2] > 2.2) plane.trail.shift();
    }
    // 完成の流れ
    var fin = state.finale;
    if (fin && !state.morning) {
      var fu = t - fin.t0;
      fin.order.forEach(function (p, k) {
        var lt = 3.4 + k * 0.32;
        var was = p.light;
        p.light = ease.smooth((fu - lt) / 0.45);
        if (was === 0 && p.light > 0) {
          var cc = slotCenter(p);
          sparkle(cc[0], cc[1] - p.h * 0.2, 8, ['#ffe9a0', '#fff6d8'], 200);
          emit('lightup', p.id);
        }
      });
      var gap = fu < 15 ? rand(0.45, 0.85) : rand(2.2, 4.5);
      if (fu > 7.2 && t > fin.nextFw) { launchFirework(fu < 15 && Math.random() < 0.4); fin.nextFw = t + gap; }
    }
    if (state.morning) pieces.forEach(function (p) { p.light = Math.max(0, p.light - dt * 1.5); });
    for (var m = state.fireworks.length - 1; m >= 0; m--) {
      var r = state.fireworks[m];
      if (r.kind === 'rocket') {
        if (t - r.t0 >= r.dur) { state.fireworks.splice(m, 1); burstFirework(r); }
      } else {
        if (t - r.t0 > r.life) { state.fireworks.splice(m, 1); continue; }
        if (r.kind === 'flash') continue;
        r.px = r.x; r.py = r.y;
        r.x += r.vx * dt; r.y += r.vy * dt; r.vy += 120 * dt; r.vx *= 1 - dt * 1.2; r.vy *= 1 - dt * 1.2;
      }
    }
    emit('update', dt);
  }

  // ---- 描画 ----
  function drawSprite(img, p, x, y, sx, sy, rot, alpha) {
    if (!img || !p.spr) return;
    var s = p.spr;
    var ax = x + p.w / 2, ay = y + p.h; // 下のまん中を中心に伸び縮み
    ctx.save();
    if (alpha != null && alpha < 1) ctx.globalAlpha *= alpha;
    ctx.translate(ax, ay);
    if (rot) ctx.rotate(rot);
    ctx.scale(sx, sy);
    ctx.drawImage(img, -p.w / 2 - PAD, -p.h - PAD, s.w, s.h);
    ctx.restore();
  }
  // はまった建物が喜ぶ動き（ぴょんと伸びて、ぷるん）
  function joy(p) {
    var u = (state.t - p.joyT) / 0.9;
    if (u < 0 || u > 1) return [1, 1, 0];
    var squash = Math.sin(u * Math.PI * 3) * (1 - u) * 0.09;
    var extra = LM.joyExtra ? LM.joyExtra(p, u) : 0;
    if (LM.joyHorizontal && LM.joyHorizontal(p)) return [1 + squash * 1.1, 1 - squash * 0.5, extra];
    return [1 - squash * 0.6, 1 + squash, extra];
  }
  LM.drawSprite = drawSprite;

  function drawPiece(p, opts) {
    var x = p.x, y = p.y, sx = 1, sy = 1, rot = 0, alpha = 1;
    var t = state.t;
    if (p.state === 'tray') {
      var a = clamp((t - p.appearT) / 0.4, 0, 1);
      if (a <= 0) return;
      var s = ease.outBack(a);
      sx = sy = s;
      rot = Math.sin(t * 1.3 + p.idx) * 0.018;
      if (p.wobbleT > t - 0.6) {
        var wu = (t - p.wobbleT) / 0.6;
        if (wu > 0) rot += Math.sin(wu * Math.PI * 4) * (1 - wu) * 0.08;
      }
    } else if (p.state === 'placed') {
      var j = joy(p);
      sx = j[0]; sy = j[1] * (1 + Math.sin(t * 1.6 + p.idx * 0.9) * 0.006); rot = j[2];
    } else if (p.state === 'drag') {
      sx = sy = 1;
    }
    if (p.popT && state.morning) {
      var pu = clamp((t - p.popT) / 0.3, 0, 1);
      sx *= 1 - pu; sy *= 1 - pu;
      if (pu >= 1) return;
    }
    if (opts && opts.shadow) {
      drawSprite(p.spr && p.spr.shadow, p, x + 10, y + 16, sx, sy, rot, 0.18);
    }
    drawSprite(p.spr && p.spr.color, p, x, y, sx, sy, rot, alpha);
    // はまった瞬間の小さなフラッシュ
    var fu = (t - p.flashT) / 0.35;
    if (fu >= 0 && fu < 1) drawSprite(p.spr && p.spr.white, p, x, y, sx, sy, rot, 0.75 * (1 - fu));
    if (LM.afterPiece) LM.afterPiece(ctx, p, x, y, sx, sy, rot);
  }

  function drawGlints(n) {
    var t = state.t;
    for (var i = 0; i < glints.length; i++) {
      var g = glints[i];
      var v = Math.sin(t * g.sp * 2.4 + g.ph);
      var a = n > 0 ? lerp(Math.max(0, v), 0.5 + 0.5 * v, n) : Math.max(0, v);
      if (a < 0.05) continue;
      var r = (n > 0 ? lerp(9, 5, n) : 9) * g.s * (0.6 + 0.4 * a);
      ctx.globalAlpha = a * (n > 0 ? lerp(0.85, 1, n) : 0.85);
      ctx.fillStyle = n > 0.5 ? '#fff7d6' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(g.x, g.y - r); ctx.quadraticCurveTo(g.x, g.y, g.x + r, g.y);
      ctx.quadraticCurveTo(g.x, g.y, g.x, g.y + r); ctx.quadraticCurveTo(g.x, g.y, g.x - r, g.y);
      ctx.quadraticCurveTo(g.x, g.y, g.x, g.y - r); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function drawClouds(n) {
    for (var i = 0; i < clouds.length; i++) {
      var c = clouds[i];
      ctx.globalAlpha = c.a * (1 - 0.6 * n);
      ctx.fillStyle = n > 0.5 ? '#c9d3ee' : '#ffffff';
      ctx.beginPath();
      for (var j = 0; j < c.blobs.length; j++) {
        var b = c.blobs[j];
        ctx.moveTo(c.x + b[0] + b[2], c.y + b[1]);
        ctx.arc(c.x + b[0], c.y + b[1], b[2], 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function drawPlane(n) {
    if (!plane.on) return;
    var t = state.t;
    ctx.lineCap = 'round';
    for (var i = 1; i < plane.trail.length; i++) {
      var a = plane.trail[i - 1], b = plane.trail[i];
      ctx.globalAlpha = 0.5 * (1 - (t - b[2]) / 2.2) * (1 - 0.5 * n);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(plane.x, plane.y + Math.sin(t * 2) * 4);
    ctx.scale(plane.vx > 0 ? 1 : -1, 1);
    ctx.fillStyle = n > 0.5 ? '#dfe6ff' : '#ffffff';
    ctx.strokeStyle = '#7d8fa8'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(26, 0); ctx.quadraticCurveTo(30, -6, 18, -7); ctx.lineTo(-20, -6); ctx.lineTo(-30, -18); ctx.lineTo(-36, -18);
    ctx.lineTo(-30, -4); ctx.lineTo(-30, 4); ctx.lineTo(-20, 6); ctx.lineTo(18, 7); ctx.quadraticCurveTo(30, 6, 26, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 2); ctx.lineTo(-10, 22); ctx.lineTo(-16, 22); ctx.lineTo(-8, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (n > 0.3) { ctx.fillStyle = 'rgba(255,90,90,' + (0.5 + 0.5 * Math.sin(t * 8)) + ')'; ctx.beginPath(); ctx.arc(-6, 22, 4, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawNight(n) {
    if (n <= 0) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0); // 画面のすき間（上下の余白）までまとめて夜にする
    ctx.fillStyle = 'rgba(18,26,66,' + (0.66 * n).toFixed(3) + ')';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    // 夜の空の星（海の上で小さくまたたく）
    var t = state.t;
    ctx.fillStyle = '#fff6cf';
    for (var i = 0; i < glints.length; i += 2) {
      var g = glints[i];
      var a = (0.5 + 0.5 * Math.sin(t * 1.7 + g.ph * 3)) * n;
      ctx.globalAlpha = a * 0.8;
      ctx.beginPath(); ctx.arc(g.x + 40, g.y - 30, 3.2 * g.s, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function drawLights() {
    var t = state.t;
    for (var i = 0; i < pieces.length; i++) {
      var p = pieces[i];
      if (p.light <= 0 || p.state !== 'placed') continue;
      var L = p.light;
      var c = slotCenter(p), R = Math.max(p.w, p.h) * 0.85;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], R);
      g.addColorStop(0, 'rgba(255,200,110,' + (0.42 * L) + ')');
      g.addColorStop(1, 'rgba(255,200,110,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(c[0], c[1], R, 0, 7); ctx.fill();
      ctx.restore();
      var j = joy(p);
      drawSprite(p.spr && p.spr.color, p, p.x, p.y, j[0], j[1], j[2], 0.7 * L);
      // 窓の明かり
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var pts = p.pc.lights;
      for (var k = 0; k < pts.length; k++) {
        var lx = pts[k][0], ly = pts[k][1] + MAP_Y;
        var tw = 0.65 + 0.35 * Math.sin(t * 2.3 + k * 1.7 + i);
        var gg = ctx.createRadialGradient(lx, ly, 0, lx, ly, 17);
        gg.addColorStop(0, 'rgba(255,236,150,' + (0.95 * L * tw) + ')');
        gg.addColorStop(0.35, 'rgba(255,200,90,' + (0.5 * L * tw) + ')');
        gg.addColorStop(1, 'rgba(255,180,80,0)');
        ctx.fillStyle = gg;
        ctx.beginPath(); ctx.arc(lx, ly, 17, 0, 7); ctx.fill();
      }
      ctx.restore();
    }
  }
  function drawFireworks() {
    if (!state.fireworks.length) return;
    var t = state.t;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < state.fireworks.length; i++) {
      var r = state.fireworks[i];
      if (r.kind === 'rocket') {
        var u = ease.outQuad(clamp((t - r.t0) / r.dur, 0, 1));
        var x = lerp(r.x0, r.x, u), y = lerp(r.y0, r.y, u);
        ctx.fillStyle = 'rgba(255,240,200,0.9)';
        ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,220,160,0.35)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(r.x0, r.x, Math.max(0, u - 0.12)), lerp(r.y0, r.y, Math.max(0, u - 0.12))); ctx.stroke();
      } else if (r.kind === 'flash') {
        var fa = 1 - (t - r.t0) / r.life;
        if (fa <= 0) continue;
        var g = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, r.R * (1.2 - 0.4 * fa));
        g.addColorStop(0, LM.rgba(r.c, 0.55 * fa));
        g.addColorStop(1, LM.rgba(r.c, 0));
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.R * 1.2, 0, 7); ctx.fill();
      } else {
        var a = 1 - (t - r.t0) / r.life;
        ctx.globalAlpha = Math.max(0, a);
        ctx.strokeStyle = r.c; ctx.lineWidth = r.r * 0.9 * (0.5 + 0.5 * a); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - (r.x - r.px) * 4, r.y - (r.y - r.py) * 4); ctx.stroke();
        ctx.fillStyle = r.c;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r * (0.6 + 0.4 * a), 0, 7); ctx.fill();
      }
    }
    ctx.restore();
  }
  function drawFx() {
    var t = state.t;
    for (var i = 0; i < state.fx.length; i++) {
      var f = state.fx[i];
      var a = 1 - (t - f.t0) / f.life;
      ctx.globalAlpha = clamp(a, 0, 1);
      ctx.fillStyle = f.c;
      var r = f.r * (0.5 + 0.5 * a);
      ctx.beginPath();
      ctx.moveTo(f.x, f.y - r); ctx.quadraticCurveTo(f.x, f.y, f.x + r, f.y);
      ctx.quadraticCurveTo(f.x, f.y, f.x, f.y + r); ctx.quadraticCurveTo(f.x, f.y, f.x - r, f.y);
      ctx.quadraticCurveTo(f.x, f.y, f.x, f.y - r); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function drawReplay() {
    if (!replayVisible()) return;
    var b = replayButton(), t = state.t;
    var a = clamp((t - state.finale.t0 - 9) / 0.6, 0, 1);
    var s = ease.outBack(a) * (1 + Math.sin(t * 2.2) * 0.03);
    ctx.save();
    ctx.translate(b.x, b.y); ctx.scale(s, s);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#f0b44c'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(0, 0, b.r - 30, 0, 7); ctx.fill(); ctx.stroke();
    // まるい矢印（もういっかい）
    ctx.strokeStyle = '#f08c3c'; ctx.lineWidth = 20; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 44, -Math.PI * 0.35, Math.PI * 1.25); ctx.stroke();
    ctx.fillStyle = '#f08c3c';
    var ang = -Math.PI * 0.35, ex = Math.cos(ang) * 44, ey = Math.sin(ang) * 44;
    ctx.beginPath(); ctx.moveTo(ex + 26, ey - 4); ctx.lineTo(ex - 14, ey - 26); ctx.lineTo(ex - 6, ey + 20); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.k, 0, 0, view.k, view.ox * view.dpr, view.oy * view.dpr);
    var n = nightLevel();
    ctx.save();
    ctx.beginPath(); ctx.rect(0, MAP_Y, W, D.map.H); ctx.clip();
    drawGlints(0);
    ctx.restore();
    if (LM.beforePieces) LM.beforePieces(ctx);
    for (var i = 0; i < pieces.length; i++) if (pieces[i].state === 'placed' || pieces[i].state === 'snap') drawPiece(pieces[i]);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, MAP_Y, W, D.map.H); ctx.clip();
    drawClouds(n);
    drawPlane(n);
    ctx.restore();
    drawNight(n);
    if (n > 0) drawLights();
    drawFireworks();
    if (LM.beforeTray) LM.beforeTray(ctx);
    for (var j = 0; j < pieces.length; j++) {
      var p = pieces[j];
      if (p.state === 'tray' || p.state === 'back') drawPiece(p);
    }
    drawFx();
    if (LM.beforeDrag) LM.beforeDrag(ctx);
    if (state.drag) drawPiece(state.drag.p, { shadow: true });
    if (LM.afterDrag) LM.afterDrag(ctx);
    drawReplay();
    for (var u = 0; u < LM.overlays.length; u++) LM.overlays[u](ctx);
  }

  function frame(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    update(dt * SPEED);
    render();
    requestAnimationFrame(frame);
  }

  // ---- 画面サイズ・スプライト・背景 ----
  var buildToken = 0;
  LM.rebuildBackground = function () {
    var token = ++buildToken;
    var pw = Math.round(W * view.k), ph = Math.round(H * view.k);
    return LM.raster(LM.backgroundSvg(LM.look, pw, ph), pw, ph).then(function (img) {
      if (token !== buildToken || !img) return;
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.fillStyle = '#cfe8f7';
      bctx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
      var x0 = view.ox * view.dpr, y0 = view.oy * view.dpr;
      bctx.fillStyle = '#eaf6fd'; bctx.fillRect(0, 0, bgCanvas.width, Math.ceil(y0 + 2));
      bctx.fillStyle = '#eadcc3'; bctx.fillRect(0, Math.floor(y0 + H * view.k - 2), bgCanvas.width, bgCanvas.height);
      bctx.drawImage(img, x0, y0, W * view.k, H * view.k);
      LM.bgReady = true;
      emit('bgready');
    });
  };
  var spriteToken = 0;
  function rebuildSprites() {
    var token = ++spriteToken;
    var k = view.k;
    return Promise.all(pieces.map(function (p) {
      return LM.buildPieceSprites(p.pc, k).then(function (s) { if (token === spriteToken) p.spr = s; });
    })).then(function () { if (token === spriteToken) { LM.spritesReady = true; emit('spritesready'); } });
  }
  function resize() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var scale = Math.min(vw / W, vh / H);
    view.scale = scale; view.dpr = dpr; view.k = scale * dpr;
    view.ox = (vw - W * scale) / 2; view.oy = (vh - H * scale) / 2;
    [canvas, bgCanvas].forEach(function (c) {
      c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr);
      c.style.width = vw + 'px'; c.style.height = vh + 'px';
    });
    LM.rebuildBackground();
    rebuildSprites();
  }
  var resizeTimer = 0;
  function onResize() { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 120); }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);
  LM.view = view;

  // すべての部品（音声・レベル・ヒントなど）を読み込んだあとに js/main.js から呼ぶ
  LM.start = function () {
    makeAmbient();
    resize();
    newGame();
    requestAnimationFrame(frame);
  };

  // 検証用の窓口（画面には何も出さない）
  window.__lm = { LM: LM, state: state, pieces: pieces, byId: byId, view: view };
})(window.LM);
