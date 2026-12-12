'use strict';
/* 花：着地したところに咲く。タンポポは わた毛になって飛び、また別の場所で芽を出す。チョウが来る。 */
var Flora = (function () {
  var L = G.L;
  var flowers = [];
  var seeds = [];
  var flies = [];
  var cache = {};
  var MAX = 140;
  var SW = 72, SH = 96, AX = 36, AY = 92; // スプライトの大きさ（ワールド単位）と根元の位置
  var pending = []; // 咲く音の予約
  var clusterCount = 0;
  var DRAW = 1.1; // 描くときの倍率
  // 落ち着いた花は1枚の絵にまとめて描く（軽くするため）
  var layers = { back: null, front: null }, LB = {}, bakeDirty = false, lastBake = -10, seqN = 0, LIVE_N = 12, bakeCount = 0;

  var SPECIES = {
    tulip: { cols: ['#e8343f', '#f47aa0', '#ffcf33', '#ff8a3d', '#fbeff0'], head: 66 },
    dandelion: { cols: ['#ffd21f'], head: 32 },
    nemophila: { cols: ['#8cc7f2'], head: 34 },
    marguerite: { cols: ['#ffffff'], head: 52 },
    clover: { cols: ['#ffffff'], head: 26 },
    cosmos: { cols: ['#f59bc1', '#f8c9de', '#e0559a'], head: 66 }
  };
  var PALETTES = [
    ['tulip'], ['dandelion', 'clover'], ['nemophila'], ['marguerite', 'dandelion'], ['cosmos'],
    ['tulip', 'nemophila'], ['dandelion'], ['clover', 'nemophila'], ['cosmos', 'marguerite'], ['tulip', 'dandelion']
  ];

  function k() { return G.scale * G.dpr * 1.15; }

  function sprite(sp, ci, v) {
    var key = sp + '|' + ci + '|' + v;
    if (cache[key]) return cache[key];
    var kk = k();
    var cv = U.makeCanvas(SW * kk, SH * kk), c = cv.getContext('2d');
    c.setTransform(kk, 0, 0, kk, AX * kk, AY * kk);
    var r = U.rng(sp.length * 100 + ci * 10 + v);
    var col = SPECIES[sp] ? SPECIES[sp].cols[ci % SPECIES[sp].cols.length] : '#fff';
    if (sp === 'tulip') drawTulip(c, col, r);
    else if (sp === 'dandelion') drawDandelion(c, col, r);
    else if (sp === 'nemophila') drawNemophila(c, col, r);
    else if (sp === 'marguerite') drawMarguerite(c, r);
    else if (sp === 'clover') drawClover(c, r);
    else if (sp === 'cosmos') drawCosmos(c, col, r);
    else if (sp === 'puff') drawPuff(c, r);
    else if (sp === 'bare') drawBare(c, r);
    cache[key] = cv;
    return cv;
  }

  function leaf(c, x, y, len, w, ang, col1, col2) {
    c.save(); c.translate(x, y); c.rotate(ang);
    var g = c.createLinearGradient(-w, 0, w, 0);
    g.addColorStop(0, col1); g.addColorStop(1, col2);
    c.fillStyle = g;
    c.beginPath(); c.moveTo(0, 0);
    c.quadraticCurveTo(-w, -len * 0.45, 0, -len);
    c.quadraticCurveTo(w, -len * 0.45, 0, 0);
    c.fill();
    c.strokeStyle = 'rgba(220,250,190,0.35)'; c.lineWidth = 0.5;
    c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -len * 0.9); c.stroke();
    c.restore();
  }

  function stem(c, x0, y0, x1, y1, w, col) {
    c.strokeStyle = col || '#5f9a3e'; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + (x1 - x0) * 0.2 + 2, (y0 + y1) / 2, x1, y1); c.stroke();
    c.strokeStyle = 'rgba(200,240,160,0.4)'; c.lineWidth = w * 0.35;
    c.beginPath(); c.moveTo(x0 - w * 0.2, y0); c.quadraticCurveTo(x0 + (x1 - x0) * 0.2 + 2 - w * 0.2, (y0 + y1) / 2, x1 - w * 0.2, y1); c.stroke();
  }

  function drawTulip(c, col, r) {
    leaf(c, -1, 0, 40 + r() * 8, 9, -0.35, '#7dba56', '#3f7f35');
    leaf(c, 1, 0, 32 + r() * 8, 8, 0.4, '#6fae4c', '#3a7630');
    var hx = (r() - 0.5) * 4, hy = -60 - r() * 4;
    stem(c, 0, 0, hx, hy + 6, 2.6, '#5c9a3d');
    var dark = U.shade(col, -0.28), light = U.shade(col, 0.35);
    // 奥の花びら
    c.fillStyle = dark;
    U.ellipse(c, hx, hy - 6, 8.5, 11); c.fill();
    // 横の花びら
    [-1, 1].forEach(function (s) {
      var g = c.createLinearGradient(hx, hy - 18, hx, hy + 4);
      g.addColorStop(0, light); g.addColorStop(0.5, col); g.addColorStop(1, dark);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(hx + s * 1, hy + 3);
      c.bezierCurveTo(hx + s * 11, hy + 1, hx + s * 11, hy - 14, hx + s * 6, hy - 20);
      c.quadraticCurveTo(hx + s * 2, hy - 12, hx, hy - 8);
      c.closePath(); c.fill();
    });
    // 手前の花びら
    var g2 = c.createLinearGradient(hx - 6, hy - 20, hx + 6, hy + 4);
    g2.addColorStop(0, light); g2.addColorStop(0.45, col); g2.addColorStop(1, dark);
    c.fillStyle = g2;
    c.beginPath();
    c.moveTo(hx - 6.5, hy + 1);
    c.bezierCurveTo(hx - 8, hy - 10, hx - 3, hy - 18, hx + 0.5, hy - 22);
    c.bezierCurveTo(hx + 4, hy - 18, hx + 8, hy - 10, hx + 6.5, hy + 1);
    c.quadraticCurveTo(hx, hy + 6, hx - 6.5, hy + 1);
    c.fill();
    // つや
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(hx - 3.5, hy - 2); c.quadraticCurveTo(hx - 4.5, hy - 10, hx - 1.5, hy - 16); c.stroke();
  }

  function drawDandelion(c, col, r) {
    // ギザギザの葉（ロゼット）
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + (i - 2) * 0.55 + (r() - 0.5) * 0.2;
      var len = 18 + r() * 8;
      c.save(); c.rotate(a + Math.PI / 2); c.scale(1, 0.55);
      c.fillStyle = i % 2 ? '#5d9a3a' : '#4d8a32';
      c.beginPath(); c.moveTo(0, 0);
      for (var j = 1; j <= 5; j++) { var yy = -len * j / 5; c.lineTo(-(5 - j * 0.6) * (j % 2 ? 1.6 : 0.6), yy); }
      for (j = 5; j >= 1; j--) { var yy2 = -len * j / 5; c.lineTo((5 - j * 0.6) * (j % 2 ? 1.6 : 0.6), yy2); }
      c.closePath(); c.fill();
      c.restore();
    }
    var hx = (r() - 0.5) * 3, hy = -30 - r() * 4;
    stem(c, 0, 0, hx, hy + 4, 1.8, '#86b35a');
    c.fillStyle = '#5f8f3a'; U.ellipse(c, hx, hy + 3, 4, 2.4); c.fill();
    c.save(); c.translate(hx, hy); c.scale(1, 0.72);
    var rings = [[26, 10, 1.7, U.shade(col, -0.05)], [22, 7.5, 1.6, col], [16, 5, 1.4, U.shade(col, 0.12)], [10, 2.8, 1.2, '#f4b90f']];
    rings.forEach(function (rg, ri) {
      for (var q = 0; q < rg[0]; q++) {
        var an = q / rg[0] * Math.PI * 2 + ri * 0.3;
        c.fillStyle = rg[3];
        U.ellipse(c, Math.cos(an) * rg[1] * 0.55, Math.sin(an) * rg[1] * 0.55, rg[1] * 0.55, rg[2], an); c.fill();
      }
    });
    var hg = c.createRadialGradient(-4, -4, 0, 0, 0, 11);
    hg.addColorStop(0, 'rgba(255,255,210,0.5)'); hg.addColorStop(0.6, 'rgba(255,255,255,0)'); hg.addColorStop(1, 'rgba(160,110,0,0.18)');
    c.fillStyle = hg; U.ellipse(c, 0, 0, 11, 11); c.fill();
    c.restore();
  }

  function drawPuff(c, r) {
    for (var i = 0; i < 4; i++) {
      var a = -Math.PI / 2 + (i - 1.5) * 0.6;
      c.save(); c.rotate(a + Math.PI / 2); c.scale(1, 0.5);
      c.fillStyle = '#5b8f38';
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-4, -10); c.lineTo(-1.5, -12); c.lineTo(-3, -20); c.lineTo(0, -22); c.lineTo(3, -20); c.lineTo(1.5, -12); c.lineTo(4, -10); c.closePath(); c.fill();
      c.restore();
    }
    var hx = 1, hy = -48;
    stem(c, 0, 0, hx, hy + 6, 1.7, '#8fb365');
    var gl = c.createRadialGradient(hx, hy, 0, hx, hy, 15);
    gl.addColorStop(0, 'rgba(255,255,255,0.65)'); gl.addColorStop(0.7, 'rgba(255,255,255,0.25)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gl; U.ellipse(c, hx, hy, 15, 15); c.fill();
    c.lineWidth = 0.45;
    for (i = 0; i < 80; i++) {
      var an = r() * Math.PI * 2, z = r();
      var rr = 12 * (0.75 + z * 0.25);
      var ex = hx + Math.cos(an) * rr, ey = hy + Math.sin(an) * rr;
      c.strokeStyle = 'rgba(240,240,235,0.75)';
      c.beginPath(); c.moveTo(hx + Math.cos(an) * 2, hy + Math.sin(an) * 2); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.9)';
      c.beginPath();
      for (var f = -2; f <= 2; f++) { var fa = an + f * 0.35; c.moveTo(ex, ey); c.lineTo(ex + Math.cos(fa) * 2.4, ey + Math.sin(fa) * 2.4); }
      c.stroke();
    }
    c.fillStyle = '#9b8a5a'; U.ellipse(c, hx, hy, 2.2, 2.2); c.fill();
  }

  function drawBare(c, r) {
    stem(c, 0, 0, 1, -42, 1.6, '#a3b06a');
    c.fillStyle = '#9b8a5a'; U.ellipse(c, 1, -44, 2.2, 1.8); c.fill();
  }

  function drawNemophila(c, col, r) {
    var heads = [[-9, -26], [7, -32], [0, -18], [12, -16]];
    heads.forEach(function (h) { stem(c, 0, 0, h[0], h[1] + 3, 1.2, '#7fae5a'); });
    for (var i = 0; i < 5; i++) leaf(c, (r() - 0.5) * 10, 0, 9 + r() * 5, 3.5, (r() - 0.5) * 1.6, '#86bb62', '#4f8a3a');
    heads.forEach(function (h, hi) {
      c.save(); c.translate(h[0], h[1]); c.rotate((r() - 0.5) * 0.6); c.scale(1, 0.78 + r() * 0.15);
      var R = hi === 3 ? 5.5 : 7;
      for (var p = 0; p < 5; p++) {
        var a = p / 5 * Math.PI * 2 - Math.PI / 2;
        var g = c.createRadialGradient(0, 0, 0, Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6, R * 0.75);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, U.shade(col, 0.35)); g.addColorStop(1, U.shade(col, -0.1));
        c.fillStyle = g;
        U.ellipse(c, Math.cos(a) * R * 0.55, Math.sin(a) * R * 0.55, R * 0.58, R * 0.5, a); c.fill();
      }
      c.fillStyle = 'rgba(40,60,110,0.55)';
      for (p = 0; p < 5; p++) { var a2 = p / 5 * Math.PI * 2 - Math.PI / 2 + 0.3; U.ellipse(c, Math.cos(a2) * R * 0.32, Math.sin(a2) * R * 0.32, 0.6, 0.5); c.fill(); }
      c.fillStyle = '#f3f0d8'; U.ellipse(c, 0, 0, 1.4, 1.4); c.fill();
      c.restore();
    });
  }

  function drawMarguerite(c, r) {
    var hx = (r() - 0.5) * 4, hy = -46 - r() * 6;
    stem(c, 0, 0, hx, hy + 3, 1.5, '#6c9f48');
    for (var i = 0; i < 4; i++) leaf(c, 0, -i * 8, 10, 2.6, (i % 2 ? 1 : -1) * 0.9, '#7fb55a', '#4c8538');
    c.save(); c.translate(hx, hy); c.rotate((r() - 0.5) * 0.3); c.scale(1, 0.7);
    var n = 18;
    for (var p = 0; p < n; p++) {
      var a = p / n * Math.PI * 2;
      var down = Math.sin(a) > 0;
      c.fillStyle = down ? '#ebeae4' : '#ffffff';
      U.ellipse(c, Math.cos(a) * 7.5, Math.sin(a) * 7.5, 6.8, 1.9, a); c.fill();
    }
    c.strokeStyle = 'rgba(150,150,140,0.25)'; c.lineWidth = 0.4;
    for (p = 0; p < n; p += 2) { var a3 = p / n * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a3) * 3, Math.sin(a3) * 3); c.lineTo(Math.cos(a3) * 13, Math.sin(a3) * 13); c.stroke(); }
    c.fillStyle = U.ballGrad(c, 0, 0, 4.6, '#ffe27a', '#f4bf26', '#c98d0c');
    U.ellipse(c, 0, 0, 4.6, 4.6); c.fill();
    c.restore();
  }

  function drawClover(c, r) {
    for (var l = 0; l < 2; l++) {
      var lx = (l ? 7 : -8), ly = -6 - r() * 4;
      stem(c, 0, 0, lx, ly, 1, '#6aa04a');
      for (var q = 0; q < 3; q++) {
        var a = -Math.PI / 2 + (q - 1) * 1.2;
        c.fillStyle = '#4f8f39';
        U.ellipse(c, lx + Math.cos(a) * 3.6, ly + Math.sin(a) * 2.4, 3.8, 2.6, a); c.fill();
        c.strokeStyle = 'rgba(230,250,210,0.6)'; c.lineWidth = 0.5;
        c.beginPath(); c.moveTo(lx + Math.cos(a) * 2.2 - 1, ly + Math.sin(a) * 1.5); c.lineTo(lx + Math.cos(a) * 3.4, ly + Math.sin(a) * 2.2 - 0.8); c.lineTo(lx + Math.cos(a) * 2.2 + 1, ly + Math.sin(a) * 1.5); c.stroke();
      }
    }
    var hx = (r() - 0.5) * 3, hy = -24 - r() * 3;
    stem(c, 0, 0, hx, hy + 3, 1.3, '#7aa858');
    for (var i = 0; i < 46; i++) {
      var an = r() * Math.PI * 2, d = Math.sqrt(r()) * 6.5;
      var px = hx + Math.cos(an) * d, py = hy + Math.sin(an) * d * 0.95;
      var low = py > hy + 3;
      c.fillStyle = low ? '#e9dcc6' : (r() < 0.25 ? '#fbeef2' : '#ffffff');
      U.ellipse(c, px, py, 1.6, 1.0, an); c.fill();
    }
    c.fillStyle = 'rgba(120,100,60,0.18)'; U.ellipse(c, hx + 1.5, hy + 2.5, 5, 3.5); c.fill();
  }

  function drawCosmos(c, col, r) {
    var hx = (r() - 0.5) * 8, hy = -60 - r() * 6;
    stem(c, 0, 0, hx, hy + 3, 1.5, '#6a9c45');
    c.strokeStyle = '#5b9340'; c.lineWidth = 0.8;
    for (var i = 0; i < 9; i++) {
      var yy = -6 - i * 5, s = i % 2 ? 1 : -1;
      c.beginPath(); c.moveTo(hx * (-yy / 60), yy); c.quadraticCurveTo(s * 6, yy - 2, s * 10, yy - 6); c.stroke();
    }
    c.save(); c.translate(hx, hy); c.rotate((r() - 0.5) * 0.4); c.scale(1, 0.72);
    for (var p = 0; p < 8; p++) {
      var a = p / 8 * Math.PI * 2;
      c.save(); c.rotate(a);
      var g = c.createLinearGradient(0, 0, 14, 0);
      g.addColorStop(0, U.shade(col, -0.25)); g.addColorStop(0.35, col); g.addColorStop(1, U.shade(col, 0.3));
      c.fillStyle = g;
      c.beginPath(); c.moveTo(1, -1.5);
      c.quadraticCurveTo(7, -5.5, 13.5, -4); c.lineTo(12.5, -1.5); c.lineTo(14, 0); c.lineTo(12.5, 1.5); c.lineTo(13.5, 4);
      c.quadraticCurveTo(7, 5.5, 1, 1.5); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 0.4;
      c.beginPath(); c.moveTo(3, 0); c.lineTo(12, 0); c.stroke();
      c.restore();
    }
    c.fillStyle = U.ballGrad(c, 0, 0, 3.6, '#ffe66a', '#f2b81e', '#b88206');
    U.ellipse(c, 0, 0, 3.6, 3.6); c.fill();
    c.restore();
  }

  // ---------- 花のなかま ----------
  function fenceXAt(y) { return L.fenceX + (L.pathY - y) * 0.3; }

  function okSpot(x, y) {
    if (x < 6 || x > L.W - 6) return false;
    if (Scene.inPond(x, y, 0.2)) return false;
    if (Math.abs(x - fenceXAt(y)) < 18) return false;
    // 仲間がすわる場所の手前はあけておく
    for (var i = 0; i < L.friendSpots.length; i++) {
      var sp = L.friendSpots[i];
      if (Math.abs(x - sp.x) < 60 && y > sp.y - 8 && y < sp.y + 95) return false;
    }
    return true;
  }
  function crowd(x, y) {
    var n = 0;
    for (var i = 0; i < flowers.length; i++) {
      var f = flowers[i];
      if (!f.fade && Math.abs(f.x - x) < 26 && Math.abs(f.y - y) < 18) n++;
    }
    return n;
  }

  function addFlower(x, y, sp, ci, start, size) {
    var f = {
      x: x, y: y, sp: sp, ci: ci, v: (Math.random() * 3) | 0, start: start,
      size: size * Scene.ds(y), ph: Math.random() * 6, kick: 0, state: 'grow', age: 0,
      puffAt: sp === 'dandelion' ? U.rand(35, 60) : 0, puffT: 0, fade: 0, seq: ++seqN, baked: false
    };
    flowers.push(f);
    flowers.sort(function (a, b) { return a.y - b.y; });
    return f;
  }

  function trimCap() {
    var live = 0;
    flowers.forEach(function (f) { if (!f.fade) live++; });
    if (live <= MAX) return;
    var n = live - MAX;
    var olds = flowers.filter(function (f) { return !f.fade && f.state !== 'grow'; }).sort(function (a, b) { return a.start - b.start; });
    for (var i = 0; i < n && i < olds.length; i++) olds[i].fade = 0.001;
  }

  // 着地したところに花を咲かせる
  function bloom(x, big) {
    var pal = PALETTES[clusterCount % PALETTES.length];
    clusterCount++;
    var n = big ? 12 : (clusterCount < 7 ? U.randi(7, 9) : U.randi(5, 7));
    var spread = big ? 110 : 80;
    var spots = [];
    for (var i = 0; i < n * 5 && spots.length < n; i++) {
      var back = spots.length % 2 === 0;
      var grow = 1 + Math.floor(i / n) * 0.45; // 混んでいたら外へ広げる
      var px = x + U.rand(-spread, spread) * (0.4 + spots.length / n * 0.6) * grow;
      var py = back ? L.pathY - 30 - U.rand(0, 50) * grow : L.pathY + 34 + U.rand(0, 62) * grow;
      if (!okSpot(px, py)) continue;
      if (crowd(px, py) >= 2) continue;
      var tooClose = spots.some(function (s) { return Math.abs(s.x - px) < 9 && Math.abs(s.y - py) < 7; });
      if (tooClose) continue;
      spots.push({ x: px, y: py, d: Math.abs(px - x) + Math.abs(py - L.pathY) * 0.6 });
    }
    spots.sort(function (a, b) { return a.d - b.d; });
    var t0 = G.t + 0.12;
    var base = U.randi(0, 3);
    spots.forEach(function (s, i) {
      var sp = pal[i % pal.length];
      var ci = U.randi(0, SPECIES[sp].cols.length - 1);
      var st = t0 + i * 0.1;
      addFlower(s.x, s.y, sp, ci, st, U.rand(0.85, 1.15));
      if (i < 9) pending.push({ at: st, i: i, base: base });
    });
    trimCap();
    // 近くの花をゆらす・わた毛を飛ばす
    disturb(x, L.pathY, 90);
    if (flowers.length > 0) wakeFlies();
  }

  function disturb(x, y, rad) {
    flowers.forEach(function (f) {
      var d = Math.abs(f.x - x) + Math.abs(f.y - y) * 0.5;
      if (d < rad && f.state !== 'grow') {
        f.kick = Math.max(f.kick, 0.35 * (1 - d / rad));
        if (f.state === 'puff' && Math.random() < 0.85) releaseSeeds(f);
        else if (f.state === 'live' && Math.random() < 0.25) {
          var col = SPECIES[f.sp] ? SPECIES[f.sp].cols[f.ci % SPECIES[f.sp].cols.length] : '#fff';
          if (f.sp === 'nemophila') col = '#a9d4f5';
          if (f.sp === 'dandelion') col = '#ffd84a';
          FX.petals(f.x, f.y - SPECIES[f.sp].head * f.size * DRAW * 0.9, col, 1);
        }
      }
    });
  }

  function releaseSeeds(f) {
    if (f.state !== 'puff') return;
    f.state = 'bare'; f.age = 0;
    var hx = f.x, hy = f.y - 48 * f.size * DRAW;
    var n = U.randi(10, 14);
    for (var i = 0; i < n; i++) {
      if (seeds.length > 90) seeds.shift();
      seeds.push({ x: hx + U.rand(-8, 8), y: hy + U.rand(-8, 8), vx: U.rand(-10, 25), vy: U.rand(-40, -10), life: 0, gy: U.clamp(f.y + U.rand(-90, 120), L.horizon + 50, L.B - 10), ph: U.rand(0, 6), rot: U.rand(0, 6) });
    }
    Sound.puff();
  }

  function tapAt(x, y) {
    // 花をタップ：ゆれる。わた毛なら飛ぶ
    var hit = false;
    flowers.forEach(function (f) {
      if (f.fade || f.state === 'grow') return;
      var hh = SPECIES[f.sp] ? SPECIES[f.sp].head : 40;
      if (f.state === 'puff' || f.state === 'bare') hh = 48;
      var hx = f.x, hy = f.y - hh * f.size * DRAW;
      if (Math.abs(hx - x) < 26 && Math.abs(hy - y) < 30) {
        hit = true;
        f.kick = 0.45;
        if (f.state === 'puff') releaseSeeds(f);
      }
    });
    return hit;
  }

  function update(dt) {
    var t = G.t;
    for (var i = pending.length - 1; i >= 0; i--) {
      if (t >= pending[i].at) { Sound.bloom(pending[i].i, pending[i].base); pending.splice(i, 1); }
    }
    for (i = flowers.length - 1; i >= 0; i--) {
      var f = flowers[i];
      if (t < f.start) continue;
      f.age += dt;
      f.kick *= Math.pow(0.15, dt);
      if (f.state === 'grow' && f.age > 0.6) f.state = 'live';
      if (f.sp === 'dandelion') {
        if (f.state === 'live' && f.age > f.puffAt) { f.state = 'toPuff'; f.puffT = 0; }
        if (f.state === 'toPuff') { f.puffT += dt / 4; if (f.puffT >= 1) { f.state = 'puff'; f.age = 0; f.puffLife = U.rand(12, 28); } }
        if (f.state === 'puff' && f.age > f.puffLife) releaseSeeds(f);
        if (f.state === 'bare' && f.age > 6) f.fade = f.fade || 0.001;
      }
      if (f.fade) {
        f.fade += dt / 2.5;
        if (f.fade >= 1) { flowers.splice(i, 1); bakeDirty = true; continue; }
      }
    }
    // 落ち着いた花を まとめ描きへ
    var needNow = false, changed = false;
    for (i = 0; i < flowers.length; i++) {
      var ff = flowers[i];
      var st = isStatic(ff, t);
      if (st !== ff.baked) { changed = true; if (ff.baked && !st) needNow = true; }
    }
    if (changed) bakeDirty = true;
    if (bakeDirty && (needNow || t - lastBake > 0.7)) bake(t);
    // わた毛
    for (i = seeds.length - 1; i >= 0; i--) {
      var s = seeds[i];
      s.life += dt;
      var wind = 14 + G.wind * 40;
      s.vx += (wind - s.vx) * dt * 0.8 + Math.sin(s.life * 1.7 + s.ph) * 10 * dt;
      var targetVy = s.life < 1.5 ? -14 : 9;
      s.vy += (targetVy - s.vy) * dt * 0.9 + Math.cos(s.life * 2.3 + s.ph) * 12 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt; s.rot += dt * 0.6;
      if (s.x > L.W + 20 || s.x < -20 || s.life > 30) { seeds.splice(i, 1); continue; }
      if (s.life > 2 && s.y >= s.gy) {
        if (Scene.inPond(s.x, s.y, -0.02)) {
          Scene.addFloater(s.x, s.y, '#fff', 'seed'); Scene.addRipple(s.x, s.y, 8);
        } else if (Math.random() < 0.45 && okSpot(s.x, s.y) && Math.abs(s.y - L.pathY) > 28) {
          addFlower(s.x, s.y, 'dandelion', 0, G.t + U.rand(2, 5), U.rand(0.7, 0.95));
          trimCap();
        }
        seeds.splice(i, 1);
      }
    }
    updateFlies(dt);
  }

  function isStatic(f, t) {
    if (t < f.start || f.fade || f.state === 'grow' || f.state === 'toPuff') return false;
    if (f.kick > 0.01) return false;
    if (f.seq > seqN - LIVE_N) return false;
    return true;
  }

  function layerBox() {
    LB.back = { y0: L.horizon - 100, y1: L.pathY + 6 };
    LB.front = { y0: L.pathY - 140, y1: L.B + 4 };
  }

  function bake(t) {
    var kk = G.scale * G.dpr;
    layerBox();
    ['back', 'front'].forEach(function (nm) {
      var bx = LB[nm];
      var cv = layers[nm];
      var w = Math.ceil(L.W * kk), h = Math.ceil((bx.y1 - bx.y0) * kk);
      if (!cv || cv.width !== w || cv.height !== h) { cv = layers[nm] = U.makeCanvas(w, h); }
      var c = cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
      c.setTransform(kk, 0, 0, kk, 0, -bx.y0 * kk);
    });
    for (var i = 0; i < flowers.length; i++) {
      var f = flowers[i];
      f.baked = isStatic(f, t);
      if (!f.baked) continue;
      var nm = f.y < L.pathY ? 'back' : 'front';
      drawOne(layers[nm].getContext('2d'), f, t, true);
    }
    lastBake = t; bakeDirty = false; bakeCount++;
  }

  function drawLayer(c, nm) {
    var cv = layers[nm], bx = LB[nm];
    if (!cv || !bx) return;
    c.drawImage(cv, 0, bx.y0, L.W, bx.y1 - bx.y0);
  }

  function drawOne(c, f, t, still) {
    if (t < f.start) return;
    var g = U.clamp(f.age / 0.6, 0, 1);
    var sy = U.easeOutBack(g, 2.2), sx = U.lerp(0.35, 1, U.easeOutCubic(g));
    var fade = f.fade ? 1 - f.fade : 1;
    if (f.fade) { sy *= 0.6 + 0.4 * fade; sx *= 0.8 + 0.2 * fade; }
    var sway = still ? 0.035 : Math.sin(t * 1.6 + f.ph) * 0.03 + G.wind * 0.05 + Math.sin(t * 13 + f.ph) * f.kick;
    c.save();
    c.translate(f.x, f.y);
    c.rotate(sway);
    c.scale(f.size * sx * DRAW, f.size * sy * DRAW);
    if (fade < 1) c.globalAlpha = fade;
    var img;
    if (f.state === 'toPuff') {
      var p = f.puffT;
      c.globalAlpha = fade * (1 - p);
      c.drawImage(sprite(f.sp, f.ci, f.v), -AX, -AY, SW, SH);
      c.globalAlpha = fade * p;
      c.drawImage(sprite('puff', 0, f.v), -AX, -AY, SW, SH);
    } else if (f.state === 'puff') {
      c.drawImage(sprite('puff', 0, f.v), -AX, -AY, SW, SH);
    } else if (f.state === 'bare') {
      c.drawImage(sprite('bare', 0, 0), -AX, -AY, SW, SH);
    } else {
      img = sprite(f.sp, f.ci, f.v);
      c.drawImage(img, -AX, -AY, SW, SH);
    }
    c.restore();
  }

  function drawBack(c) {
    var t = G.t;
    drawLayer(c, 'back');
    for (var i = 0; i < flowers.length; i++) { var f = flowers[i]; if (f.y < L.pathY && !f.baked) drawOne(c, f, t); }
  }
  function drawFront(c) {
    var t = G.t;
    drawLayer(c, 'front');
    for (var i = 0; i < flowers.length; i++) { var f = flowers[i]; if (f.y >= L.pathY && !f.baked) drawOne(c, f, t); }
  }

  function drawSeeds(c) {
    c.lineWidth = 0.6;
    seeds.forEach(function (s) {
      c.strokeStyle = 'rgba(255,255,255,0.95)';
      c.beginPath();
      for (var i = 0; i < 7; i++) {
        var a = -Math.PI / 2 + (i - 3) * 0.32 + Math.sin(s.rot) * 0.2;
        c.moveTo(s.x, s.y); c.lineTo(s.x + Math.cos(a) * 6, s.y + Math.sin(a) * 6);
      }
      c.stroke();
      c.strokeStyle = 'rgba(160,140,100,0.9)';
      c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x, s.y + 4); c.stroke();
    });
  }

  // ---------- チョウ ----------
  function wakeFlies() {
    var live = flowers.filter(function (f) { return !f.fade; }).length;
    var want = live >= 60 ? 3 : live >= 24 ? 2 : live >= 4 ? 1 : 0;
    while (flies.length < want) {
      var yellow = flies.length === 2;
      flies.push({ x: -20, y: L.pathY - 160 - Math.random() * 60, vx: 40, vy: 0, state: 'fly', t: 0, flap: 0, tx: 0, ty: 0, target: null, yellow: yellow, rest: 0, ph: Math.random() * 6 });
      pickFlyTarget(flies[flies.length - 1]);
    }
  }

  function pickFlyTarget(b) {
    var cands = flowers.filter(function (f) { return f.state === 'live' && !f.fade && f.sp !== 'clover'; });
    if (cands.length && Math.random() < 0.8) {
      var f = U.pick(cands);
      b.target = f; b.tx = f.x; b.ty = f.y - (SPECIES[f.sp].head * f.size * DRAW * 0.85) - 3;
    } else {
      b.target = null; b.tx = U.rand(60, L.W - 60); b.ty = U.rand(L.horizon + 40, L.pathY - 60);
    }
  }

  function updateFlies(dt) {
    flies.forEach(function (b) {
      b.t += dt;
      if (b.state === 'rest') {
        b.rest -= dt; b.flap += dt * 2.2;
        if (b.target && b.target.state === 'live') { b.x = b.target.x + Math.sin(G.t * 1.6 + b.target.ph) * 2; }
        if (b.rest <= 0 || (b.target && b.target.state !== 'live')) { b.state = 'fly'; b.vy = -60; pickFlyTarget(b); }
        return;
      }
      b.flap += dt * 22;
      var dx = b.tx - b.x, dy = b.ty - b.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      var sp = 70;
      var wx = Math.sin(b.t * 2.1 + b.ph) * 50, wy = Math.cos(b.t * 2.9 + b.ph) * 60;
      b.vx += ((dx / d) * sp + wx - b.vx) * dt * 2;
      b.vy += ((dy / d) * sp + wy - b.vy) * dt * 2;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (d < 8) {
        if (b.target) { b.state = 'rest'; b.rest = U.rand(2.5, 6); b.x = b.tx; b.y = b.ty; }
        else pickFlyTarget(b);
      }
      if (b.target && b.target.fade) pickFlyTarget(b);
    });
  }

  function drawFlies(c) {
    flies.forEach(function (b) {
      var o = b.state === 'rest' ? 0.25 + 0.75 * Math.abs(Math.sin(b.flap * 0.5)) : Math.abs(Math.sin(b.flap));
      var s = Scene.ds(b.y + 60) * 1.7;
      c.save(); c.translate(b.x, b.y); c.scale(s * (b.vx < 0 && b.state !== 'rest' ? -1 : 1), s);
      var w1 = b.yellow ? '#f7e15a' : '#fbfaf2', w2 = b.yellow ? '#efd23f' : '#eeeee4';
      // うしろの羽
      c.fillStyle = U.shade(w2, -0.12);
      U.ellipse(c, -1, -1 - 5 * o, 4.2, 5.5 * o + 0.6, -0.4); c.fill();
      U.ellipse(c, 2.5, -2 - 6.5 * o, 5, 6.5 * o + 0.6, 0.35); c.fill();
      // 手前の羽
      c.fillStyle = w1;
      U.ellipse(c, -1.5, 1 - 4 * o, 4.4, 5 * o + 0.8, -0.5); c.fill();
      U.ellipse(c, 2.5, -7 * o, 5.4, 7 * o + 0.8, 0.3); c.fill();
      if (!b.yellow) {
        c.fillStyle = 'rgba(50,50,50,0.8)';
        U.ellipse(c, 5.2, -12.6 * o, 1.6, 1.4 * o + 0.3); c.fill();
        U.ellipse(c, 2.8, -6.5 * o, 0.9, 0.9 * o + 0.2); c.fill();
      } else {
        c.fillStyle = 'rgba(160,110,20,0.6)'; U.ellipse(c, 2.8, -6.5 * o, 0.8, 0.8 * o + 0.2); c.fill();
      }
      c.fillStyle = '#3d3a33'; U.ellipse(c, 1, 0, 4.8, 1.2, 0.1); c.fill();
      c.strokeStyle = '#3d3a33'; c.lineWidth = 0.4;
      c.beginPath(); c.moveTo(5, -0.6); c.lineTo(8, -4); c.moveTo(5, -0.6); c.lineTo(8.6, -3); c.stroke();
      c.restore();
    });
  }

  function count() { return flowers.length; }

  function rescale(sx, dy) {
    flowers.forEach(function (f) { f.x *= sx; f.y += dy; });
    seeds.forEach(function (s) { s.x *= sx; s.y += dy; s.gy += dy; });
    flies.forEach(function (b) { b.x *= sx; b.tx *= sx; b.y += dy; b.ty += dy; });
  }
  function resetCache() { cache = {}; layers = { back: null, front: null }; bakeDirty = true; flowers.forEach(function (f) { f.baked = false; }); }

  return {
    bloom: bloom, disturb: disturb, tapAt: tapAt, update: update, drawBack: drawBack, drawFront: drawFront,
    drawSeeds: drawSeeds, drawFlies: drawFlies, count: count, rescale: rescale, resetCache: resetCache, wakeFlies: wakeFlies,
    _flowers: flowers, _dbg: function () { return { bakes: bakeCount, layers: layers, LB: LB }; }
  };
})();
