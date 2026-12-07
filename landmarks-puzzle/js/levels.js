/* せかいのたてもの — BRIEF3 難易度レベル 1〜99（＋BRIEF8 やさしいモードの切り替え口）
 *
 * 助けの軸（易しい → 難しい）
 *   A トレイの並び順 0..3 ：場所の近い順（西から） → 近い順だが出だしと向きがばらばら → 地域ごと（地域の順と中はばらばら） → ランダム
 *   B スロットの色   0..9 ：建物ごとの色 → 少しずつ灰色へ → グレー一色
 *   C スロットの輪郭 0..8 ：太くはっきり（片側 11） → 少しずつ細く → 細い（2.2）
 *   D 場所の目印     0..7 ：その国（地域）を建物の色でぬる → 少しずつ薄く → ぬりなし → 赤い点と点線も薄く
 *   E 隣の建物の光   0..7 ：持っている間、近くの建物3つが光る → 2つ → 1つ → 弱く → 光らない
 * 1つの段（ノッチ）は「1つの軸を1段だけ難しくする」こと。全部で 34 段。
 * レベルの並びはノコギリ型：新しい段を入れるレベルでは、その直前に入れた段をいったん易しく戻しておき、次のレベルで戻す。
 *   L1 = 助け全部あり / L2 = 1段目 / L3 = 1〜2段目 / 以後 k 段目ごとに3レベル：
 *   （k-1段目をゆるめる）→（k段目を入れる：新しい仕組みの導入は少し易しいまま）→（k-1段目を戻す）。L99 = 34段ぜんぶ。
 * どのレベルも、1つ前のレベルとの違いは「1つの軸の1段だけ」。難しさは考えることだけで、吸着の距離や時間制限は変えない。
 */
(function (LM) {
  'use strict';
  var D = window.LM_DATA;
  var MAX = { A: 3, B: 9, C: 8, D: 7, E: 7 };
  var ROBIN = ['A', 'E', 'B', 'D', 'C']; // 新しい仕組みが早めに1つずつ顔を出す順
  var notches = [];
  (function () {
    var used = { A: 0, B: 0, C: 0, D: 0, E: 0 }, left = 34;
    while (left > 0) {
      for (var i = 0; i < ROBIN.length; i++) {
        var ax = ROBIN[i];
        if (used[ax] < MAX[ax]) { used[ax]++; notches.push(ax); left--; }
      }
    }
  })();
  // レベル → 有効な段の集合（段の番号 0..33 の配列）
  function activeSet(level) {
    level = Math.max(1, Math.min(99, level | 0));
    if (level === 1) return [];
    if (level === 2) return [0];
    if (level === 3) return [0, 1];
    var i = level - 4, k = 2 + Math.floor(i / 3), phase = i % 3; // k = 新しく入れる段（0 始まり）
    var base = [];
    for (var n = 0; n < k; n++) base.push(n);       // k-1 段目まで
    if (phase === 0) return base.slice(0, k - 1);    // k-1 段目をゆるめる
    if (phase === 1) return base.slice(0, k - 1).concat([k]); // k 段目を入れる（k-1 はゆるめたまま）
    return base.concat([k]);                          // k-1 段目を戻す
  }
  function axesFor(level) {
    var set = activeSet(level), a = { A: 0, B: 0, C: 0, D: 0, E: 0 };
    // 同じ軸の段は「入れた順に下から」積む。ゆるめるのは常にその軸の一番上の段
    var counts = { A: 0, B: 0, C: 0, D: 0, E: 0 };
    set.forEach(function (n) { counts[notches[n]]++; });
    Object.keys(counts).forEach(function (k) { a[k] = counts[k]; });
    return a;
  }
  LM.levelAxes = axesFor;
  LM.levelNotches = notches;

  // ---- 地域（BRIEF3 の並び順・BRIEF5 のアイコンで使う） ----
  LM.REGION = {
    eiffel: 'europe', bigben: 'europe', pisa: 'europe', sagrada: 'europe',
    tokyotower: 'asia', taj: 'asia', greatwall: 'asia',
    pyramid: 'africa', liberty: 'america', opera: 'oceania', moai: 'oceania'
  };
  // 場所の近い順（いちばん西から、いちばん近い所へ順にたどる）
  var tour = (function () {
    var left = LM.pieces.slice(), out = [];
    left.sort(function (a, b) { return a.pc.real[0] - b.pc.real[0]; });
    var cur = left.shift(); out.push(cur);
    while (left.length) {
      var bi = 0, bd = 1e9;
      for (var i = 0; i < left.length; i++) {
        var d = Math.hypot(left[i].pc.real[0] - cur.pc.real[0], left[i].pc.real[1] - cur.pc.real[1]);
        if (d < bd) { bd = d; bi = i; }
      }
      cur = left.splice(bi, 1)[0]; out.push(cur);
    }
    return out;
  })();
  LM.tour = tour;
  function orderPieces(list, A) {
    var ids = {};
    list.forEach(function (p) { ids[p.id] = true; });
    var t = tour.filter(function (p) { return ids[p.id]; });
    if (A === 0) return t;
    if (A === 1) {
      if (Math.random() < 0.5) t.reverse();
      var s = Math.floor(Math.random() * t.length);
      return t.slice(s).concat(t.slice(0, s));
    }
    if (A === 2) {
      var groups = {};
      LM.shuffle(list).forEach(function (p) { var r = LM.REGION[p.id]; (groups[r] = groups[r] || []).push(p); });
      var out = [];
      LM.shuffle(Object.keys(groups)).forEach(function (r) { out = out.concat(groups[r]); });
      return out;
    }
    return LM.shuffle(list);
  }

  // ---- 見た目への反映 ----
  var GRAY_FILL = '#c9ced6', GRAY_RIM = '#8f97a3';
  var level = 1;
  try { level = Math.max(1, Math.min(99, parseInt(localStorage.getItem('lm.level'), 10) || 1)); } catch (e) { /* なにもしない */ }
  var q = parseInt(new URLSearchParams(location.search).get('level'), 10); // 検証用
  if (q >= 1 && q <= 99) level = q;
  var ax = axesFor(level);
  try { LM.cfg.easy = localStorage.getItem('lm.easy') === '1'; } catch (e2) { /* なにもしない */ }

  LM.look.slot = function (pc) {
    var tB = ax.B / MAX.B;
    var fill = LM.mix(LM.mix(pc.color, '#ffffff', 0.12), GRAY_FILL, tB);
    var rim = LM.mix(pc.line, GRAY_RIM, tB);
    var ow = 11 - (11 - 2.2) * (ax.C / MAX.C);
    return { rim: rim, fill: fill, ow: ow };
  };
  LM.look.country = function () { return Math.max(0, 1 - ax.D / 6); };
  LM.look.dots = ax.D >= 7 ? 0.35 : 1;
  LM.makeQueue = function () { return orderPieces(LM.pieces.slice(), ax.A); };
  // 隣の建物の光：近くの建物（本当の場所が近い順）を何個・どのくらい光らせるか
  var GLOW = [[3, 1], [3, 0.7], [2, 1], [2, 0.65], [1, 1], [1, 0.6], [1, 0.32], [0, 0]];
  LM.neighborGlow = function () { return GLOW[ax.E]; };
  // 本当の場所どうしの近さ（地図は太平洋で左右がつながっているので、回りこんだ近さも考える）
  function realDist(a, b) {
    var dx = Math.abs(a.pc.real[0] - b.pc.real[0]);
    dx = Math.min(dx, D.map.W - dx);
    return Math.hypot(dx, a.pc.real[1] - b.pc.real[1]);
  }
  LM.realDist = realDist;
  var NEAR = 900; // これより遠い建物は「隣」として光らせない（地図の画素。地図の横幅は 2400）
  LM.neighbors = function (p, n) {
    return LM.pieces.filter(function (q) { return q !== p && realDist(p, q) < NEAR; }).sort(function (a, b) {
      return realDist(a, p) - realDist(b, p);
    }).slice(0, n);
  };
  LM.getLevel = function () { return level; };
  LM.setLevel = function (n) {
    n = Math.max(1, Math.min(99, n | 0));
    if (n === level) return;
    level = n;
    ax = axesFor(level);
    LM.look.dots = ax.D >= 7 ? 0.35 : 1;
    try { localStorage.setItem('lm.level', String(level)); } catch (e) { /* なにもしない */ }
    LM.state.queue = orderPieces(LM.state.queue, ax.A); // まだ出ていないピースの順番を作り直す
    LM.rebuildBackground();
    LM.emit('level', level);
  };
  LM.setEasy = function (on) {
    LM.cfg.easy = !!on;
    try { localStorage.setItem('lm.easy', on ? '1' : '0'); } catch (e) { /* なにもしない */ }
    LM.emit('easy', LM.cfg.easy);
  };
  /** 序盤・中盤・終盤（BRIEF5R の自動ヒントの出し方で使う） */
  LM.stage = function () { return LM.cfg.easy ? 'early' : level <= 33 ? 'early' : level <= 66 ? 'mid' : 'late'; };

  // ---- 隣の建物の光（持っている間） ----
  var glowAmt = {}; // id -> 0..1（ふわっと出入り）
  LM.on('update', function (dt) {
    var d = LM.state.drag, want = {};
    if (d) {
      var g = LM.neighborGlow();
      LM.neighbors(d.p, g[0]).forEach(function (q) { want[q.id] = g[1]; });
    }
    LM.pieces.forEach(function (p) {
      var cur = glowAmt[p.id] || 0, tgt = want[p.id] || 0;
      glowAmt[p.id] = cur + (tgt - cur) * Math.min(1, dt * 6);
    });
  });
  LM.glowAmount = function (id) { return glowAmt[id] || 0; };
  var prevBefore = LM.beforePieces;
  LM.beforePieces = function (ctx) {
    if (prevBefore) prevBefore(ctx);
    var t = LM.state.t;
    LM.pieces.forEach(function (p) {
      var a = glowAmt[p.id] || 0;
      if (a < 0.02 || !p.spr) return;
      var pulse = 0.75 + 0.25 * Math.sin(t * 4 + p.idx);
      LM.drawSprite(p.spr.glow, p, p.sx, p.sy, 1, 1, 0, Math.min(1, a * pulse * 1.3));
      LM.drawSprite(p.spr.glow, p, p.sx, p.sy, 1, 1, 0, a * pulse * 0.6);
    });
  };

  // ---- レベル表示（帯の右上、スピーカーの左に小さく）とレベル選びの小窓 ----
  var FONT = "'Hiragino Maru Gothic ProN','Hiragino Sans','Noto Sans CJK JP','IPAGothic',sans-serif";
  var PILL = { x: LM.W - 250, y: 60, w: 190, h: 64 };
  LM.levelPill = PILL;
  var panel = null; // { open: true }
  var press = null;
  var PANEL = { x: LM.W / 2 - 520, y: 260, w: 1040, h: 520 };
  function inPill(x, y) { return Math.abs(x - PILL.x) < PILL.w / 2 + 10 && Math.abs(y - PILL.y) < PILL.h / 2 + 14; }
  function sliderX(n) { return PANEL.x + 110 + (PANEL.w - 220) * (n - 1) / 98; }
  function sliderLevel(x) { return Math.round(1 + 98 * LM.clamp((x - PANEL.x - 110) / (PANEL.w - 220), 0, 1)); }
  var BTN_M = { x: PANEL.x + 150, y: PANEL.y + 190, r: 62 }, BTN_P = { x: PANEL.x + PANEL.w - 150, y: PANEL.y + 190, r: 62 };
  var SLIDER_Y = PANEL.y + 360;
  LM.levelPanel = { panel: PANEL, minus: BTN_M, plus: BTN_P, sliderY: SLIDER_Y, sliderX: sliderX, isOpen: function () { return !!panel; } };

  LM.addUi({
    hit: function (x, y) { return inPill(x, y) || !!panel; },
    down: function (e, x, y) {
      if (panel) {
        if (Math.hypot(x - BTN_M.x, y - BTN_M.y) < BTN_M.r + 20) { LM.setLevel(level - 1); press = { kind: 'btn' }; return; }
        if (Math.hypot(x - BTN_P.x, y - BTN_P.y) < BTN_P.r + 20) { LM.setLevel(level + 1); press = { kind: 'btn' }; return; }
        if (Math.abs(y - SLIDER_Y) < 70 && x > PANEL.x + 40 && x < PANEL.x + PANEL.w - 40) { press = { kind: 'slide' }; LM.setLevel(sliderLevel(x)); return; }
        if (x < PANEL.x || x > PANEL.x + PANEL.w || y < PANEL.y || y > PANEL.y + PANEL.h) { press = { kind: 'close' }; return; }
        press = { kind: 'none' };
        return;
      }
      press = { kind: 'pill', t0: LM.state.t, real0: Date.now(), fired: false };
    },
    move: function (e, x) { if (press && press.kind === 'slide') LM.setLevel(sliderLevel(x)); },
    up: function (e, x, y) {
      var pr = press; press = null;
      if (!pr) return;
      if (pr.kind === 'close') { panel = null; return; }
      if (pr.kind === 'pill' && !pr.fired && inPill(x, y)) panel = { open: true };
    }
  });
  // 長押し（0.8秒）でやさしいモード（BRIEF8）
  LM.on('update', function () {
    if (press && press.kind === 'pill' && !press.fired && Date.now() - press.real0 > 800) {
      press.fired = true;
      LM.setEasy(!LM.cfg.easy);
    }
  });

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  LM.roundRect = roundRect;
  LM.overlays.push(function (ctx) {
    // レベル表示（大人用）。やさしいモードはピンク
    ctx.save();
    var easy = LM.cfg.easy;
    ctx.globalAlpha = easy ? 0.92 : 0.5;
    ctx.fillStyle = easy ? '#ffd3e6' : '#ffffff';
    roundRect(ctx, PILL.x - PILL.w / 2, PILL.y - PILL.h / 2, PILL.w, PILL.h, PILL.h / 2); ctx.fill();
    if (easy) { ctx.strokeStyle = '#f07cad'; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.fillStyle = easy ? '#d0457f' : '#7d8b99';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + (easy ? 34 : 30) + 'px ' + FONT;
    ctx.fillText(easy ? 'やさしい' : 'Lv ' + level, PILL.x, PILL.y + 2);
    // 長押しの進み具合（大人向けの手ごたえ）
    if (press && press.kind === 'pill' && !press.fired) {
      var u = Math.min(1, (Date.now() - press.real0) / 800);
      ctx.globalAlpha = 0.8; ctx.strokeStyle = '#f07cad'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(PILL.x - PILL.w / 2 - 26, PILL.y, 16, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    if (!panel) return;
    // レベル選びの小窓（大人用）
    ctx.save();
    ctx.fillStyle = 'rgba(40,50,70,0.35)';
    ctx.fillRect(-10, -10, LM.W + 20, LM.H + 20);
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 40); ctx.fill();
    ctx.fillStyle = '#5d6b7a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 120px ' + FONT;
    ctx.fillText(String(level), PANEL.x + PANEL.w / 2, BTN_M.y);
    ctx.font = '34px ' + FONT;
    ctx.fillStyle = '#9aa5b1';
    ctx.fillText('レベル（1 やさしい 〜 99 むずかしい）', PANEL.x + PANEL.w / 2, PANEL.y + 60);
    [[BTN_M, -1], [BTN_P, 1]].forEach(function (b) {
      ctx.fillStyle = '#eef2f6';
      ctx.beginPath(); ctx.arc(b[0].x, b[0].y, b[0].r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5d6b7a'; ctx.lineWidth = 12; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(b[0].x - 26, b[0].y); ctx.lineTo(b[0].x + 26, b[0].y);
      if (b[1] > 0) { ctx.moveTo(b[0].x, b[0].y - 26); ctx.lineTo(b[0].x, b[0].y + 26); }
      ctx.stroke();
    });
    ctx.strokeStyle = '#dde3ea'; ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sliderX(1), SLIDER_Y); ctx.lineTo(sliderX(99), SLIDER_Y); ctx.stroke();
    ctx.strokeStyle = '#8fc4e8';
    ctx.beginPath(); ctx.moveTo(sliderX(1), SLIDER_Y); ctx.lineTo(sliderX(level), SLIDER_Y); ctx.stroke();
    ctx.fillStyle = '#4f9ad1';
    ctx.beginPath(); ctx.arc(sliderX(level), SLIDER_Y, 34, 0, 7); ctx.fill();
    ctx.font = '28px ' + FONT; ctx.fillStyle = '#9aa5b1';
    ctx.fillText('長押しでやさしいモード', PANEL.x + PANEL.w / 2, PANEL.y + PANEL.h - 50);
    // 音素材のクレジット（CC-BY など表示が必要なものだけ。BRIEF4・BRIEF7）
    var cr = LM.credits ? LM.credits() : [];
    if (cr.length) {
      ctx.font = '22px ' + FONT; ctx.fillStyle = '#ffffff';
      cr.forEach(function (c, i) { ctx.fillText(c, PANEL.x + PANEL.w / 2, PANEL.y + PANEL.h + 40 + i * 30); });
    }
    ctx.restore();
  });
})(window.LM);
