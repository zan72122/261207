'use strict';
/* 舞台：春の公園の小道。空・遠くの山・木立・原っぱ・土の小道・木の柵・池・大きな木 */
var Scene = (function () {
  var L = G.L;
  var bg = null;           // 背景（静止部分）キャッシュ
  var treeCv = null, treeBox = null; // 大きな木（雲より手前）
  var cloudSprites = [];
  var clouds = [];
  var pondPath = null, pondPts = [];
  var koi = [], ripples = [], sparkles = [], shimmer = [], floaters = [];
  var tufts = [];
  var lastW = 0;

  function ds(y) { return U.clamp(1 + (y - L.pathY) / 360, 0.25, 1.6); }

  function pondR(th) {
    return 1 + 0.045 * Math.sin(3 * th + 0.7) + 0.03 * Math.sin(5 * th + 2.1) + 0.02 * Math.sin(2 * th + 0.3);
  }

  function layout(W, H) {
    var B = H;
    L.W = W; L.H = H; L.B = B;
    L.horizon = B - 430;
    L.pathY = B - 178;
    L.pathTop = L.pathY - 24;
    L.pathBot = L.pathY + 26;
    L.fenceX = W * 0.245;
    L.fenceTop = L.pathY - 92;
    var P = L.pond = { cx: W * 0.64, cy: L.pathY + 8, rx: W * 0.108, ry: 74 };
    L.treeX = W * 0.905;
    L.waterY = L.pathY + 3;

    // 池の形
    pondPts = [];
    var N = 96;
    for (var i = 0; i < N; i++) {
      var th = i / N * Math.PI * 2;
      var r = pondR(th);
      pondPts.push({ x: P.cx + P.rx * r * Math.cos(th), y: P.cy + P.ry * r * Math.sin(th), th: th });
    }
    pondPath = new Path2D();
    pondPts.forEach(function (p, i) { if (i === 0) pondPath.moveTo(p.x, p.y); else pondPath.lineTo(p.x, p.y); });
    pondPath.closePath();
    // 小道の高さでの池の左右のはし
    var xs = [];
    for (i = 0; i < N; i++) {
      var a = pondPts[i], b = pondPts[(i + 1) % N];
      if ((a.y - L.pathY) * (b.y - L.pathY) <= 0 && a.y !== b.y) {
        xs.push(a.x + (b.x - a.x) * (L.pathY - a.y) / (b.y - a.y));
      }
    }
    xs.sort(function (a, b) { return a - b; });
    L.pondL = xs[0]; L.pondR = xs[xs.length - 1];
    L.waitFence = L.fenceX - 68;
    L.waitPond = L.pondL - 30;

    // 仲間が集まる場所（大きな木の下）
    L.friendSpots = [
      { x: W * 0.81, y: L.pathY + 8 },
      { x: W * 0.865, y: L.pathY - 12 },
      { x: W * 0.915, y: L.pathY + 12 },
      { x: W * 0.958, y: L.pathY - 10 }
    ];

    // 柵の柱（手前→奥へ斜めに小道を横切る）
    var depths = [L.pathY + 112, L.pathY + 40, L.pathY - 46, L.pathY - 112];
    L.fencePosts = depths.map(function (y) {
      var s = ds(y);
      return { x: L.fenceX + (L.pathY - y) * 0.3, y: y, h: 100 * s, w: 12 * s, s: s };
    });

    // 動くもの
    initPondLife();
    initTufts();
    if (!clouds.length) {
      [[0.06, 0.3, 0], [0.42, 0.12, 1], [0.66, 0.42, 2]].forEach(function (d, i2) {
        clouds.push({ x: W * d[0], y: L.horizon - 380 + (L.horizon - 380 > 0 ? 0 : 0) + d[1] * 260, sp: 3 + i2 * 1.5, k: d[2], s: 0.9 + i2 * 0.08 });
      });
    } else if (lastW) {
      clouds.forEach(function (c) { c.x *= W / lastW; });
    }
    lastW = W;
  }

  function inPond(x, y, margin) {
    var P = L.pond;
    var nx = (x - P.cx) / P.rx, ny = (y - P.cy) / P.ry;
    var th = Math.atan2(ny, nx);
    return Math.sqrt(nx * nx + ny * ny) < pondR(th) + (margin || 0);
  }

  // ---------- 背景を描く ----------
  function renderBG() {
    var k = G.scale * G.dpr;
    bg = U.makeCanvas(L.W * k, L.H * k);
    var c = bg.getContext('2d');
    c.setTransform(k, 0, 0, k, 0, 0);
    paintSky(c);
    paintFar(c);
    paintMeadow(c);
    paintBush(c);
    paintPath(c);
    paintPond(c);
    makeClouds(k);
    treeBox = { x: L.treeX - 330, y: 0, w: L.W - (L.treeX - 330) + 10, h: L.pathY };
    treeCv = U.makeCanvas(treeBox.w * k, treeBox.h * k);
    var tc = treeCv.getContext('2d');
    tc.setTransform(k, 0, 0, k, -treeBox.x * k, 0);
    paintTree(tc);
  }

  function paintSky(c) {
    var W = L.W;
    var g = c.createLinearGradient(0, 0, 0, L.horizon + 30);
    g.addColorStop(0, '#5fb6ef');
    g.addColorStop(0.5, '#93d0f6');
    g.addColorStop(0.85, '#c9eafa');
    g.addColorStop(1, '#e8f7fc');
    c.fillStyle = g; c.fillRect(0, 0, W, L.horizon + 40);
    var sx = W * 0.1, sy = -60;
    var sg = c.createRadialGradient(sx, sy, 10, sx, sy, 560);
    sg.addColorStop(0, 'rgba(255,253,236,1)');
    sg.addColorStop(0.18, 'rgba(255,250,222,0.7)');
    sg.addColorStop(0.5, 'rgba(255,246,214,0.18)');
    sg.addColorStop(1, 'rgba(255,246,214,0)');
    c.fillStyle = sg; c.fillRect(0, 0, W, L.horizon + 40);
  }

  function ridge(c, baseY, amp, freq, seed, col1, col2) {
    var W = L.W;
    c.beginPath(); c.moveTo(-10, L.horizon + 80);
    for (var x = -10; x <= W + 10; x += 6) {
      var y = baseY - amp * (U.noise(x * freq + seed) * 0.72 + U.noise(x * freq * 2.9 + seed * 3) * 0.28);
      c.lineTo(x, y);
    }
    c.lineTo(W + 10, L.horizon + 80); c.closePath();
    var g = c.createLinearGradient(0, baseY - amp, 0, baseY + 20);
    g.addColorStop(0, col1); g.addColorStop(1, col2);
    c.fillStyle = g; c.fill();
  }

  function paintFar(c) {
    var W = L.W, h = L.horizon;
    ridge(c, h - 40, 120, 0.0032, 3.1, '#a3c3d4', '#c4dbe2');
    ridge(c, h - 8, 70, 0.006, 11.7, '#8fbb9b', '#b5d3bb');
    // 木立（遠く）
    var r = U.rng(77);
    var rows = [
      { y: h + 2, rmin: 12, rmax: 22, light: '#a7cf8f', base: '#78ac68', dark: '#5f9358', step: 13 },
      { y: h + 12, rmin: 16, rmax: 30, light: '#9ccb7c', base: '#66a356', dark: '#477f41', step: 17 }
    ];
    rows.forEach(function (row, ri) {
      for (var x = -20; x < W + 30; x += row.step + r() * row.step) {
        var rad = row.rmin + r() * (row.rmax - row.rmin);
        var big = r() < 0.08;
        if (big) rad *= 1.7;
        var y = row.y - rad * 0.55 - U.noise(x * 0.01 + ri * 5) * 16;
        // 幹
        c.fillStyle = ri === 0 ? '#6d7f66' : '#5c5a45';
        c.fillRect(x - 1.5, y + rad * 0.5, 3, rad * 0.8);
        for (var j = 0; j < 3; j++) {
          var ox = (r() - 0.5) * rad * 0.9, oy = (r() - 0.5) * rad * 0.5;
          var rr = rad * (0.6 + r() * 0.35);
          c.fillStyle = U.ballGrad(c, x + ox, y + oy, rr, row.light, row.base, row.dark);
          U.ellipse(c, x + ox, y + oy, rr, rr * 0.92); c.fill();
        }
      }
    });
    // かすみ
    var hz = c.createLinearGradient(0, h - 140, 0, h + 30);
    hz.addColorStop(0, 'rgba(235,246,250,0)');
    hz.addColorStop(0.6, 'rgba(235,246,250,0.22)');
    hz.addColorStop(1, 'rgba(235,246,250,0.05)');
    c.fillStyle = hz; c.fillRect(0, h - 140, W, 170);
    // 遠くの東屋（あずまや）
    paintGazebo(c, W * 0.15, h + 26, 0.75);
  }

  function paintGazebo(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(60,80,50,0.18)'; U.ellipse(c, 6, 2, 44, 6); c.fill();
    c.fillStyle = '#8a6a4e';
    [-30, -10, 10, 30].forEach(function (px) { c.fillRect(px - 2, -36, 4, 36); });
    c.fillStyle = '#a3825f'; c.fillRect(-34, -14, 68, 3);
    c.beginPath(); c.moveTo(-46, -34); c.lineTo(0, -62); c.lineTo(46, -34); c.closePath();
    var g = c.createLinearGradient(-46, 0, 46, 0); g.addColorStop(0, '#7b7468'); g.addColorStop(1, '#4f4a42');
    c.fillStyle = g; c.fill();
    c.fillStyle = '#3f3a34'; c.fillRect(-47, -35, 94, 3);
    c.restore();
  }

  function paintMeadow(c) {
    var W = L.W, B = L.B, h = L.horizon;
    var g = c.createLinearGradient(0, h, 0, B);
    g.addColorStop(0, '#b6da8c');
    g.addColorStop(0.35, '#9ccf6f');
    g.addColorStop(0.62, '#86c25c');
    g.addColorStop(1, '#5f9f42');
    c.fillStyle = g; c.fillRect(0, h + 4, W, B - h);
    // 光のむら
    var r = U.rng(9);
    for (var i = 0; i < 26; i++) {
      var x = r() * W, y = h + 30 + r() * (B - h - 30);
      var rx = 80 + r() * 200, ry = rx * 0.18 * ds(y);
      var light = r() < 0.5;
      var rg = c.createRadialGradient(x, y, 0, x, y, rx);
      rg.addColorStop(0, light ? 'rgba(220,245,170,0.18)' : 'rgba(40,90,30,0.1)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = rg; c.save(); c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y);
      c.fillRect(x - rx, y - rx, rx * 2, rx * 2); c.restore();
    }
    // 大きな木の影（右へ落ちる）
    var tx = L.treeX + 30, ty = L.pathY - 36;
    var sg = c.createRadialGradient(tx, ty, 10, tx, ty, 270);
    sg.addColorStop(0, 'rgba(30,70,30,0.26)'); sg.addColorStop(0.7, 'rgba(30,70,30,0.12)'); sg.addColorStop(1, 'rgba(30,70,30,0)');
    c.save(); c.translate(tx, ty); c.scale(1, 0.22); c.translate(-tx, -ty);
    c.fillStyle = sg; c.fillRect(tx - 280, ty - 280, 560, 560); c.restore();

    // 草の線（色・奥行きごとにまとめて描く）
    var cols = ['#5d9c40', '#7cbb57', '#a9d97f', '#4a8536', '#94c96a'];
    var bands = [[h + 4, h + 90, 0.5], [h + 90, L.pathY - 20, 0.8], [L.pathY + 20, B, 1.2]];
    bands.forEach(function (bd) {
      cols.forEach(function (col, ci) {
        c.beginPath();
        var n = Math.floor((bd[1] - bd[0]) * W / 300 * (ci === 2 ? 0.7 : 1));
        for (var j = 0; j < n; j++) {
          var x = r() * W, y = bd[0] + r() * (bd[1] - bd[0]);
          if (inPond(x, y, 0.12)) continue;
          var s = ds(y), len = (3 + r() * 8) * s, a = -Math.PI / 2 + (r() - 0.5) * 0.7;
          c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
        }
        c.strokeStyle = U.rgba(col, 0.45); c.lineWidth = bd[2]; c.stroke();
      });
    });
    // クローバーの葉（手前）
    for (i = 0; i < 70; i++) {
      var cx = r() * W, cy = L.pathY + 50 + r() * (B - L.pathY - 40);
      if (inPond(cx, cy, 0.15)) continue;
      var s = ds(cy) * (0.7 + r() * 0.5);
      for (var q = 0; q < 3; q++) {
        var an = q * 2.1 + r();
        c.fillStyle = q === 0 ? '#5a9a3e' : '#4d8b35';
        U.ellipse(c, cx + Math.cos(an) * 4 * s, cy + Math.sin(an) * 2 * s, 4 * s, 2.6 * s, an); c.fill();
      }
    }
  }

  function paintTree(c) {
    var x = L.treeX, base = L.pathY - 46;
    var top = Math.max(L.horizon - 300, 120);
    var r = U.rng(31);
    // 幹
    c.save();
    c.beginPath();
    c.moveTo(x - 40, base + 6);
    c.quadraticCurveTo(x - 22, base - 30, x - 20, base - 90);
    c.lineTo(x - 14, top + 40);
    c.lineTo(x + 18, top + 40);
    c.quadraticCurveTo(x + 22, base - 90, x + 26, base - 40);
    c.quadraticCurveTo(x + 30, base - 6, x + 48, base + 6);
    c.closePath();
    var g = c.createLinearGradient(x - 30, 0, x + 30, 0);
    g.addColorStop(0, '#a3825f'); g.addColorStop(0.45, '#7a5c41'); g.addColorStop(1, '#46331f');
    c.fillStyle = g; c.fill();
    c.clip();
    c.strokeStyle = 'rgba(40,28,18,0.35)'; c.lineWidth = 1.4;
    for (var i = 0; i < 26; i++) {
      var bx = x - 30 + r() * 60;
      c.beginPath(); c.moveTo(bx, base + 10);
      for (var yy = base; yy > top; yy -= 18) c.lineTo(bx + (r() - 0.5) * 4, yy);
      c.stroke();
    }
    c.strokeStyle = 'rgba(220,200,170,0.25)';
    for (i = 0; i < 10; i++) {
      var lx = x - 18 + r() * 14;
      c.beginPath(); c.moveTo(lx, base - r() * 80); c.lineTo(lx + (r() - 0.5) * 3, base - 120 - r() * 160); c.stroke();
    }
    c.restore();
    // 太い枝
    c.lineCap = 'round';
    [[x - 6, top + 80, x - 120, top - 30, 18], [x + 4, top + 60, x + 110, top - 20, 16], [x, top + 50, x - 10, top - 80, 16]].forEach(function (b) {
      var bg2 = c.createLinearGradient(b[0] - 10, b[1], b[0] + 10, b[1]);
      bg2.addColorStop(0, '#8d6f52'); bg2.addColorStop(1, '#4e3a27');
      c.strokeStyle = bg2; c.lineWidth = b[4];
      c.beginPath(); c.moveTo(b[0], b[1]); c.quadraticCurveTo((b[0] + b[2]) / 2 + 10, (b[1] + b[3]) / 2 + 20, b[2], b[3]); c.stroke();
    });
    // 葉のかたまり
    var cx = x - 20, cy = top - 40;
    var blobs = [];
    for (i = 0; i < 70; i++) {
      var a = r() * Math.PI * 2, d = Math.sqrt(r());
      var bx2 = cx + Math.cos(a) * d * 250, by = cy + Math.sin(a) * d * 175;
      if (by > top + 120) by = top + 120 - r() * 20;
      blobs.push({ x: bx2, y: by, r: 42 + r() * 40 });
    }
    blobs.sort(function (a, b) { return a.y - b.y; });
    blobs.forEach(function (b) {
      c.fillStyle = '#3d7433'; U.ellipse(c, b.x + 6, b.y + 8, b.r, b.r * 0.9); c.fill();
    });
    blobs.forEach(function (b) {
      c.fillStyle = U.ballGrad(c, b.x, b.y, b.r * 0.92, '#9fd06b', '#5f9e45', '#3b7232');
      U.ellipse(c, b.x - 3, b.y - 4, b.r * 0.86, b.r * 0.78); c.fill();
    });
    // 葉の粒
    var leafCols = ['#b4de7e', '#8cc260', '#4d8a3a', '#6fae4c'];
    leafCols.forEach(function (col, ci) {
      c.fillStyle = col;
      c.beginPath();
      for (var j = 0; j < 900; j++) {
        var b = blobs[(r() * blobs.length) | 0];
        var a2 = r() * Math.PI * 2, dd = r() * b.r * 0.85;
        var lx2 = b.x + Math.cos(a2) * dd, ly2 = b.y + Math.sin(a2) * dd * 0.85;
        // 明るい色は左上側に
        if (ci === 0 && (lx2 - b.x) + (ly2 - b.y) > 0) continue;
        if (ci === 2 && (lx2 - b.x) + (ly2 - b.y) < 0) continue;
        c.moveTo(lx2 + 3.2, ly2);
        c.ellipse(lx2, ly2, 3.2, 2, a2, 0, Math.PI * 2);
      }
      c.fill();
    });
    // 根元
    c.fillStyle = 'rgba(40,60,25,0.35)';
    U.ellipse(c, x + 8, base + 6, 60, 8); c.fill();
  }

  function paintBush(c) {
    var r = U.rng(55);
    var by = L.pathY - 32;
    var pts = [];
    for (var i = 0; i < 22; i++) {
      pts.push({ x: -20 + r() * 120, y: by - r() * 95, r: 22 + r() * 22 });
    }
    pts.sort(function (a, b) { return a.y - b.y; });
    c.fillStyle = 'rgba(30,60,20,0.25)'; U.ellipse(c, 50, by + 4, 90, 10); c.fill();
    pts.forEach(function (p) { c.fillStyle = '#2f6229'; U.ellipse(c, p.x + 4, p.y + 5, p.r, p.r * 0.85); c.fill(); });
    pts.forEach(function (p) {
      c.fillStyle = U.ballGrad(c, p.x, p.y, p.r, '#86bf5c', '#4f8c3b', '#2e5f27');
      U.ellipse(c, p.x, p.y, p.r * 0.9, p.r * 0.8); c.fill();
    });
    c.fillStyle = '#a4d57a';
    c.beginPath();
    for (i = 0; i < 260; i++) {
      var p = pts[(r() * pts.length) | 0];
      var a = r() * Math.PI * 2, d = r() * p.r * 0.8;
      var lx = p.x + Math.cos(a) * d, ly = p.y + Math.sin(a) * d;
      if ((lx - p.x) + (ly - p.y) > 0) continue;
      c.moveTo(lx + 2.5, ly); c.ellipse(lx, ly, 2.5, 1.6, a, 0, Math.PI * 2);
    }
    c.fill();
  }

  function pathEdge(x, top) {
    if (top) return L.pathTop + (U.noise(x * 0.03) - 0.5) * 6;
    return L.pathBot + (U.noise(x * 0.025 + 9) - 0.5) * 7;
  }

  function paintPath(c) {
    var segs = [[-10, L.pondL + 14], [L.pondR - 14, L.W + 10]];
    var r = U.rng(4);
    segs.forEach(function (sg) {
      var x0 = sg[0], x1 = sg[1];
      var p = new Path2D();
      p.moveTo(x0, pathEdge(x0, true));
      for (var x = x0; x <= x1; x += 6) p.lineTo(x, pathEdge(x, true));
      p.lineTo(x1, pathEdge(x1, true));
      p.lineTo(x1, pathEdge(x1, false));
      for (x = x1; x >= x0; x -= 6) p.lineTo(x, pathEdge(x, false));
      p.closePath();
      var g = c.createLinearGradient(0, L.pathTop, 0, L.pathBot);
      g.addColorStop(0, '#c9ae83');
      g.addColorStop(0.25, '#dcc69d');
      g.addColorStop(0.6, '#e6d3ad');
      g.addColorStop(1, '#c6a87c');
      c.fillStyle = g; c.fill(p);
      c.save(); c.clip(p);
      // 上のふちの草かげ
      var sh = c.createLinearGradient(0, L.pathTop - 4, 0, L.pathTop + 10);
      sh.addColorStop(0, 'rgba(70,60,30,0.35)'); sh.addColorStop(1, 'rgba(70,60,30,0)');
      c.fillStyle = sh; c.fillRect(x0, L.pathTop - 6, x1 - x0, 18);
      // 砂つぶ
      ['rgba(120,95,60,0.35)', 'rgba(250,240,220,0.55)', 'rgba(160,130,90,0.4)'].forEach(function (col) {
        c.fillStyle = col; c.beginPath();
        for (var i = 0; i < (x1 - x0) * 0.9; i++) {
          var sx = x0 + r() * (x1 - x0), sy = L.pathTop + r() * 52;
          c.rect(sx, sy, 1.1, 1.1);
        }
        c.fill();
      });
      // 小石
      for (var i = 0; i < (x1 - x0) * 0.06; i++) {
        var px = x0 + r() * (x1 - x0), py = L.pathTop + 4 + r() * 46, s = ds(py) * (1.5 + r() * 2.8);
        c.fillStyle = 'rgba(90,70,45,0.35)'; U.ellipse(c, px + s * 0.4, py + s * 0.35, s, s * 0.6); c.fill();
        c.fillStyle = U.ballGrad(c, px, py, s, '#f1ebe0', '#bfb4a3', '#8c8170');
        U.ellipse(c, px, py, s, s * 0.65); c.fill();
      }
      c.restore();
      // ふちの草
      c.strokeStyle = 'rgba(80,140,55,0.9)'; c.lineWidth = 1.1;
      c.beginPath();
      for (x = x0; x < x1; x += 2.2 + r() * 2) {
        var ty = pathEdge(x, true);
        var l = 4 + r() * 8;
        c.moveTo(x, ty - 6); c.lineTo(x + (r() - 0.3) * 4, ty + l * 0.5);
        var by2 = pathEdge(x, false);
        c.moveTo(x, by2 + 4); c.lineTo(x + (r() - 0.5) * 4, by2 - l * 0.6);
      }
      c.stroke();
      c.strokeStyle = 'rgba(150,200,100,0.8)'; c.lineWidth = 0.9;
      c.beginPath();
      for (x = x0; x < x1; x += 4 + r() * 3) {
        var ty2 = pathEdge(x, true);
        c.moveTo(x, ty2 - 3); c.lineTo(x + (r() - 0.3) * 3, ty2 + 3 + r() * 5);
        var by3 = pathEdge(x, false);
        c.moveTo(x, by3 + 3); c.lineTo(x + (r() - 0.5) * 3, by3 - 2 - r() * 6);
      }
      c.stroke();
    });
  }

  function paintPond(c) {
    var P = L.pond;
    var r = U.rng(21);
    // 土手
    c.save();
    c.translate(P.cx, P.cy); c.scale(1.07, 1.12); c.translate(-P.cx, -P.cy);
    var bg2 = c.createLinearGradient(0, P.cy - P.ry, 0, P.cy + P.ry * 1.1);
    bg2.addColorStop(0, '#6f8d4a'); bg2.addColorStop(0.5, '#7b6a4c'); bg2.addColorStop(1, '#5d4c36');
    c.fillStyle = bg2; c.fill(pondPath);
    c.restore();
    // 水
    var g = c.createLinearGradient(0, P.cy - P.ry, 0, P.cy + P.ry);
    g.addColorStop(0, '#b8e4f1');
    g.addColorStop(0.3, '#8fcde0');
    g.addColorStop(0.65, '#5fafc4');
    g.addColorStop(1, '#3c8ba1');
    c.fillStyle = g; c.fill(pondPath);
    c.save(); c.clip(pondPath);
    // 向こう岸の緑のうつりこみ
    for (var i = 0; i < 30; i++) {
      var x = P.cx - P.rx + r() * P.rx * 2;
      var rg = c.createRadialGradient(x, P.cy - P.ry + 4, 0, x, P.cy - P.ry + 4, 40);
      rg.addColorStop(0, 'rgba(70,130,75,0.35)'); rg.addColorStop(1, 'rgba(70,130,75,0)');
      c.fillStyle = rg; c.fillRect(x - 40, P.cy - P.ry - 30, 80, 80);
    }
    // 空のうつりこみ（明るい帯）
    var sky = c.createLinearGradient(0, P.cy - P.ry * 0.5, 0, P.cy + P.ry * 0.3);
    sky.addColorStop(0, 'rgba(255,255,255,0)'); sky.addColorStop(0.5, 'rgba(235,250,255,0.22)'); sky.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = sky; c.fillRect(P.cx - P.rx * 1.2, P.cy - P.ry, P.rx * 2.4, P.ry * 2);
    // 水底の石
    for (i = 0; i < 18; i++) {
      var sx = P.cx + (r() - 0.5) * P.rx * 1.6, sy = P.cy + (r() * 0.9 - 0.2) * P.ry;
      c.fillStyle = 'rgba(40,80,90,0.18)'; U.ellipse(c, sx, sy, 6 + r() * 10, 3 + r() * 3); c.fill();
    }
    // ふちの内側の影
    c.strokeStyle = 'rgba(20,60,60,0.28)'; c.lineWidth = 16; c.stroke(pondPath);
    c.strokeStyle = 'rgba(20,60,60,0.18)'; c.lineWidth = 30; c.stroke(pondPath);
    c.restore();
    // 蓮の葉（スイレン）
    var pads = [[-0.55, -0.28, 1], [0.35, -0.5, 0.85], [0.55, 0.28, 1.1], [-0.25, 0.45, 0.95], [0.05, -0.15, 0.7]];
    pads.forEach(function (pd, j) {
      var px = P.cx + pd[0] * P.rx, py = P.cy + pd[1] * P.ry, s = ds(py) * pd[2];
      lilyPad(c, px, py, 26 * s, j);
      if (j === 0 || j === 2) lilyFlower(c, px + 4 * s, py - 3 * s, s, j === 0 ? '#f6b4c8' : '#fff4f6');
    });
    // 岸の石
    var stoneTh = [];
    for (i = 0; i < 26; i++) stoneTh.push(-0.35 + i / 25 * (Math.PI + 0.7));
    var flatDone = {};
    stoneTh.forEach(function (th) {
      var rr = pondR(th) * 1.02;
      var sx2 = P.cx + P.rx * rr * Math.cos(th) + (r() - 0.5) * 6;
      var sy2 = P.cy + P.ry * rr * Math.sin(th) + 2;
      if (Math.abs(sy2 - L.pathY) < 34 && (Math.abs(sx2 - L.pondL) < 30 || Math.abs(sx2 - L.pondR) < 30)) {
        // 小道の出入り口は平たい石を1枚
        var side = sx2 < P.cx ? 'l' : 'r';
        if (!flatDone[side]) {
          flatDone[side] = true;
          flatStone(c, side === 'l' ? L.pondL + 4 : L.pondR - 4, L.pathY + 2, 26);
        }
        return;
      }
      var s2 = ds(sy2) * (9 + r() * 9);
      c.fillStyle = 'rgba(40,40,30,0.3)'; U.ellipse(c, sx2 + 3, sy2 + s2 * 0.35, s2 * 1.05, s2 * 0.45); c.fill();
      c.fillStyle = U.ballGrad(c, sx2, sy2 - s2 * 0.2, s2, '#e2ded3', '#aaa597', '#6d685d');
      U.ellipse(c, sx2, sy2 - s2 * 0.2, s2, s2 * 0.62); c.fill();
      if (r() < 0.6) { c.fillStyle = 'rgba(110,150,70,0.55)'; U.ellipse(c, sx2 - s2 * 0.2, sy2 - s2 * 0.55, s2 * 0.5, s2 * 0.2); c.fill(); }
    });
    // ガマとアシ（奥の岸）
    reeds(c, P.cx - P.rx * 0.82, P.cy - P.ry * 0.62, r, 1);
    reeds(c, P.cx + P.rx * 0.78, P.cy - P.ry * 0.7, r, 0.9);
  }

  function flatStone(c, x, y, s) {
    c.fillStyle = 'rgba(50,45,35,0.3)'; U.ellipse(c, x + 3, y + 4, s * 1.1, s * 0.42); c.fill();
    c.fillStyle = '#8a8478'; U.ellipse(c, x, y + 2.5, s, s * 0.38); c.fill();
    var g = c.createLinearGradient(x - s, y - s * 0.3, x + s, y + s * 0.3);
    g.addColorStop(0, '#e6e1d5'); g.addColorStop(1, '#a39d90');
    c.fillStyle = g; U.ellipse(c, x, y, s * 0.97, s * 0.33); c.fill();
  }

  function lilyPad(c, x, y, r, j) {
    var ry = r * 0.36;
    var notch = 0.5 + j;
    c.fillStyle = 'rgba(20,60,50,0.3)';
    U.ellipse(c, x + 2, y + 2, r, ry); c.fill();
    c.beginPath();
    c.moveTo(x, y);
    c.ellipse(x, y, r, ry, 0, notch + 0.22, notch - 0.22 + Math.PI * 2);
    c.closePath();
    var g = c.createLinearGradient(x - r, y - ry, x + r, y + ry);
    g.addColorStop(0, '#8cc461'); g.addColorStop(0.5, '#5c9c40'); g.addColorStop(1, '#3b7a31');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(200,240,160,0.35)'; c.lineWidth = 0.8;
    c.beginPath();
    for (var a = 0; a < 7; a++) {
      var an = notch + 0.6 + a * 0.8;
      c.moveTo(x, y); c.lineTo(x + Math.cos(an) * r * 0.9, y + Math.sin(an) * ry * 0.9);
    }
    c.stroke();
    c.strokeStyle = 'rgba(220,255,200,0.5)'; c.lineWidth = 1;
    c.beginPath(); c.ellipse(x, y, r, ry, 0, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
  }

  function lilyFlower(c, x, y, s, col) {
    for (var layer = 0; layer < 2; layer++) {
      var n = 8, R = (layer ? 7 : 10) * s;
      for (var i = 0; i < n; i++) {
        var a = i / n * Math.PI * 2 + layer * 0.4;
        var px = x + Math.cos(a) * R * 0.55, py = y + Math.sin(a) * R * 0.22 - (layer ? 4 : 2) * s;
        c.fillStyle = layer ? col : U.shade(col, -0.12);
        c.beginPath();
        c.moveTo(x, y - 2 * s);
        c.quadraticCurveTo(px + Math.cos(a + 1.2) * 3 * s, py - 4 * s, x + Math.cos(a) * R, y + Math.sin(a) * R * 0.35 - (layer ? 5 : 2) * s);
        c.quadraticCurveTo(px + Math.cos(a - 1.2) * 3 * s, py - 4 * s, x, y - 2 * s);
        c.fill();
      }
    }
    c.fillStyle = '#ffd34a'; U.ellipse(c, x, y - 5 * s, 2.6 * s, 1.4 * s); c.fill();
  }

  function reeds(c, x, y, r, s) {
    c.lineCap = 'round';
    for (var i = 0; i < 14; i++) {
      var bx = x + (r() - 0.5) * 50 * s, h = (60 + r() * 70) * s, lean = (r() - 0.5) * 40 * s;
      c.strokeStyle = r() < 0.5 ? '#5e9a3c' : '#7fb456'; c.lineWidth = 2.6 * s;
      c.beginPath(); c.moveTo(bx, y); c.quadraticCurveTo(bx + lean * 0.2, y - h * 0.6, bx + lean, y - h); c.stroke();
    }
    for (i = 0; i < 4; i++) {
      var cx = x + (r() - 0.5) * 36 * s, ch = (80 + r() * 40) * s;
      c.strokeStyle = '#6d8f3e'; c.lineWidth = 1.6 * s;
      c.beginPath(); c.moveTo(cx, y); c.lineTo(cx + 2, y - ch); c.stroke();
      var g = c.createLinearGradient(cx - 4 * s, 0, cx + 4 * s, 0);
      g.addColorStop(0, '#9a6a44'); g.addColorStop(1, '#5a3a22');
      c.fillStyle = g;
      U.ellipse(c, cx + 1.6, y - ch + 16 * s, 4 * s, 13 * s); c.fill();
    }
  }

  // ---------- 雲 ----------
  function makeClouds(k) {
    cloudSprites = [];
    var dims = [[380, 150], [260, 110], [300, 120]];
    for (var n = 0; n < 3; n++) {
      var r = U.rng(100 + n * 7);
      var w = dims[n][0], h = dims[n][1];
      var cv = U.makeCanvas(w * k, h * k), c = cv.getContext('2d');
      c.setTransform(k, 0, 0, k, 0, 0);
      var puffs = [];
      var base = h - 22;
      var cnt = 14 + n * 3;
      for (var i = 0; i < cnt; i++) {
        var t = 0.5 + (r() - 0.5) * 0.92;
        var hump = Math.sin(t * Math.PI);
        var px = 34 + t * (w - 68);
        var rad = (20 + hump * (h * 0.3)) * (0.75 + r() * 0.35);
        var py = base - rad * 0.5 - hump * r() * h * 0.22;
        py = Math.max(py, rad * 0.92 + 3);
        puffs.push({ x: px, y: Math.min(py, base - rad * 0.4), r: rad });
      }
      // 平らな底
      puffs.push({ x: w * 0.5, y: base - 8, r: w * 0.32, flat: true });
      puffs.sort(function (a, b) { return b.y - a.y; });
      puffs.forEach(function (p) {
        var g = c.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.45, p.r * 0.1, p.x, p.y, p.r);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.55, 'rgba(252,253,255,0.97)');
        g.addColorStop(0.85, 'rgba(236,242,250,0.85)');
        g.addColorStop(1, 'rgba(228,237,248,0)');
        c.fillStyle = g;
        if (p.flat) { U.ellipse(c, p.x, p.y, p.r, p.r * 0.22); }
        else U.ellipse(c, p.x, p.y, p.r, p.r * 0.9);
        c.fill();
      });
      c.globalCompositeOperation = 'source-atop';
      var sh = c.createLinearGradient(0, h * 0.35, 0, base + 6);
      sh.addColorStop(0, 'rgba(175,195,222,0)'); sh.addColorStop(1, 'rgba(160,184,214,0.55)');
      c.fillStyle = sh; c.fillRect(0, 0, w, h);
      cloudSprites.push({ cv: cv, w: w, h: h });
    }
  }

  function drawClouds(ctx, dt) {
    clouds.forEach(function (cl) {
      cl.x += cl.sp * dt * (0.6 + G.wind);
      var sp = cloudSprites[cl.k]; if (!sp) return;
      if (cl.x > L.W + 40) cl.x = -sp.w * cl.s - 40;
      ctx.drawImage(sp.cv, cl.x, cl.y, sp.w * cl.s, sp.h * cl.s);
    });
  }

  // ---------- 池の生きもの・波 ----------
  function initPondLife() {
    var P = L.pond;
    koi = [
      { x: P.cx - P.rx * 0.3, y: P.cy, a: 0, sp: 16, tx: P.cx, ty: P.cy, col: 'kohaku', len: 44, ph: 0, wait: 0 },
      { x: P.cx + P.rx * 0.3, y: P.cy + 10, a: 3, sp: 14, tx: P.cx, ty: P.cy, col: 'orange', len: 38, ph: 2, wait: 0 }
    ];
    sparkles = [];
    var r = U.rng(8);
    for (var i = 0; i < 26; i++) {
      var x = P.cx + (r() - 0.5) * P.rx * 1.7, y = P.cy + (r() - 0.65) * P.ry * 1.4;
      if (!inPond(x, y, -0.1)) continue;
      sparkles.push({ x: x, y: y, w: 1.5 + r() * 2.5, ph: r() * 10, s: 3 + r() * 6 });
    }
    shimmer = [];
    for (i = 0; i < 9; i++) shimmer.push({ u: r(), v: r() * 1.4 - 0.7, len: 14 + r() * 26, sp: 0.01 + r() * 0.015 });
  }

  function pickKoiTarget(k) {
    var P = L.pond;
    for (var i = 0; i < 20; i++) {
      var x = P.cx + (Math.random() - 0.5) * P.rx * 1.5, y = P.cy + (Math.random() - 0.5) * P.ry * 1.2;
      if (inPond(x, y, -0.3)) { k.tx = x; k.ty = y; return; }
    }
    k.tx = P.cx; k.ty = P.cy;
  }

  function addRipple(x, y, size) {
    if (ripples.length > 40) ripples.shift();
    ripples.push({ x: x, y: y, r: 2, max: size || 40, life: 0, dur: 1.6 + (size || 40) / 60 });
  }

  function attractKoi(x, y) {
    koi.forEach(function (k) { if (inPond(x, y, -0.2)) { k.tx = x + U.rand(-15, 15); k.ty = y + U.rand(-6, 6); k.wait = 0; k.excite = 3; } });
  }

  function addFloater(x, y, col, kind) {
    if (floaters.length > 40) floaters.shift();
    floaters.push({ x: x, y: y, col: col, kind: kind || 'petal', life: 0, dur: U.rand(18, 30), rot: U.rand(0, 6), vx: U.rand(2, 6) });
  }

  function updatePond(dt) {
    koi.forEach(function (k) {
      var dx = k.tx - k.x, dy = k.ty - k.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 8) {
        k.wait += dt;
        if (k.wait > (k.excite ? 1.5 : 2.5)) { pickKoiTarget(k); k.wait = 0; k.excite = 0; }
      }
      var want = Math.atan2(dy, dx);
      var da = want - k.a;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      k.a += U.clamp(da, -1.6 * dt, 1.6 * dt);
      var sp = (d < 8 ? 3 : k.sp) * (k.excite ? 2 : 1);
      k.x += Math.cos(k.a) * sp * dt; k.y += Math.sin(k.a) * sp * dt * 0.45;
      if (!inPond(k.x, k.y, -0.15)) { k.x -= Math.cos(k.a) * sp * dt * 2; k.y -= Math.sin(k.a) * sp * dt; pickKoiTarget(k); }
      k.ph += dt * (3 + sp * 0.2);
    });
    for (var i = ripples.length - 1; i >= 0; i--) {
      var rp = ripples[i];
      rp.life += dt / rp.dur;
      rp.r = 2 + rp.max * U.easeOutCubic(rp.life);
      if (rp.life >= 1) ripples.splice(i, 1);
    }
    for (i = floaters.length - 1; i >= 0; i--) {
      var f = floaters[i];
      f.life += dt;
      f.x += f.vx * dt * (0.5 + G.wind); f.rot += dt * 0.1;
      if (!inPond(f.x, f.y, -0.05)) f.vx = -Math.abs(f.vx) * 0.5;
      if (f.life > f.dur) floaters.splice(i, 1);
    }
  }

  function drawKoi(c, k) {
    var s = ds(k.y);
    c.save(); c.translate(k.x, k.y); c.scale(1, 0.55); c.rotate(k.a);
    var L2 = k.len * s, w = L2 * 0.2;
    var flap = Math.sin(k.ph) * 0.35;
    // 水底の影
    c.fillStyle = 'rgba(20,50,60,0.18)';
    U.ellipse(c, -2, 14, L2 * 0.5, w); c.fill();
    c.globalAlpha = 0.62;
    // 尾
    c.save(); c.translate(-L2 * 0.42, 0); c.rotate(flap);
    c.fillStyle = k.col === 'kohaku' ? '#f3e6dc' : '#f7b259';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-L2 * 0.2, -w * 1.4, -L2 * 0.3, -w * 1.2); c.quadraticCurveTo(-L2 * 0.2, 0, -L2 * 0.3, w * 1.2); c.quadraticCurveTo(-L2 * 0.2, w * 1.4, 0, 0); c.fill();
    c.restore();
    // からだ
    var g = c.createLinearGradient(0, -w, 0, w);
    if (k.col === 'kohaku') { g.addColorStop(0, '#fff8f0'); g.addColorStop(1, '#e8dccd'); }
    else { g.addColorStop(0, '#ffc66a'); g.addColorStop(1, '#e57f1f'); }
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(L2 * 0.5, 0);
    c.bezierCurveTo(L2 * 0.45, -w * 1.1, -L2 * 0.1, -w * 1.2, -L2 * 0.44, -w * 0.25);
    c.lineTo(-L2 * 0.44, w * 0.25);
    c.bezierCurveTo(-L2 * 0.1, w * 1.2, L2 * 0.45, w * 1.1, L2 * 0.5, 0);
    c.fill();
    if (k.col === 'kohaku') {
      c.fillStyle = '#e85a2c';
      U.ellipse(c, L2 * 0.25, -w * 0.15, L2 * 0.13, w * 0.6, 0.2); c.fill();
      U.ellipse(c, -L2 * 0.08, w * 0.1, L2 * 0.16, w * 0.65, -0.1); c.fill();
    }
    // ひれ
    c.fillStyle = k.col === 'kohaku' ? 'rgba(255,245,235,0.8)' : 'rgba(255,190,110,0.8)';
    U.ellipse(c, L2 * 0.15, -w * 1.1, L2 * 0.1, w * 0.4, -0.6 + flap * 0.5); c.fill();
    U.ellipse(c, L2 * 0.15, w * 1.1, L2 * 0.1, w * 0.4, 0.6 - flap * 0.5); c.fill();
    c.restore();
  }

  function drawPond(c, t, reflect) {
    c.save();
    c.clip(pondPath);
    koi.forEach(function (k) { drawKoi(c, k); });
    if (reflect) reflect(c);
    // ゆらめく光の線
    var P = L.pond;
    c.strokeStyle = 'rgba(240,252,255,0.3)'; c.lineWidth = 1.2;
    c.beginPath();
    shimmer.forEach(function (s) {
      s.u = (s.u + s.sp * 0.016 * (0.6 + G.wind)) % 1;
      var x = P.cx - P.rx + s.u * P.rx * 2, y = P.cy + s.v * P.ry;
      var l = s.len * ds(y);
      c.moveTo(x - l / 2, y); c.quadraticCurveTo(x, y - 1.5 + Math.sin(t * 2 + s.v * 9), x + l / 2, y);
    });
    c.stroke();
    // 浮かんだ花びら・わた毛
    floaters.forEach(function (f) {
      var a = Math.min(1, (f.dur - f.life) / 3) * Math.min(1, f.life * 2);
      c.globalAlpha = a;
      if (f.kind === 'seed') {
        c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 0.6;
        c.beginPath();
        for (var i = 0; i < 6; i++) { var an = i / 6 * Math.PI * 2 + f.rot; c.moveTo(f.x, f.y); c.lineTo(f.x + Math.cos(an) * 4, f.y + Math.sin(an) * 1.5); }
        c.stroke();
      } else {
        c.fillStyle = f.col; U.ellipse(c, f.x, f.y, 3.2, 1.4, f.rot); c.fill();
      }
      c.globalAlpha = 1;
    });
    // 波紋
    c.lineWidth = 1.4;
    ripples.forEach(function (rp) {
      var a = (1 - rp.life) * 0.55;
      c.strokeStyle = 'rgba(255,255,255,' + a + ')';
      U.ellipse(c, rp.x, rp.y, rp.r, rp.r * 0.3); c.stroke();
      if (rp.r > 10) {
        c.strokeStyle = 'rgba(255,255,255,' + a * 0.6 + ')';
        U.ellipse(c, rp.x, rp.y, rp.r * 0.62, rp.r * 0.62 * 0.3); c.stroke();
      }
    });
    // きらめき
    sparkles.forEach(function (s) {
      var v = Math.sin(t * s.w + s.ph);
      if (v < 0.6) return;
      var a = Math.pow((v - 0.6) / 0.4, 2);
      c.fillStyle = 'rgba(255,255,250,' + a * 0.95 + ')';
      U.ellipse(c, s.x, s.y, s.s * (0.6 + a * 0.5), 1.1); c.fill();
    });
    c.restore();
  }

  // ---------- 柵 ----------
  function log(c, x1, y1, x2, y2, r, light) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
    var nx = -dy / len, ny = dx / len;
    if (ny > 0) { nx = -nx; ny = -ny; } // 上向き法線
    c.lineCap = 'round';
    c.strokeStyle = '#5c432d'; c.lineWidth = r * 2;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.strokeStyle = '#8a6a4b'; c.lineWidth = r * 1.4;
    c.beginPath(); c.moveTo(x1 + nx * r * 0.25, y1 + ny * r * 0.25); c.lineTo(x2 + nx * r * 0.25, y2 + ny * r * 0.25); c.stroke();
    c.strokeStyle = light || '#b59572'; c.lineWidth = r * 0.55;
    c.beginPath(); c.moveTo(x1 + nx * r * 0.55, y1 + ny * r * 0.55); c.lineTo(x2 + nx * r * 0.55, y2 + ny * r * 0.55); c.stroke();
  }

  function post(c, p) {
    var x = p.x, y = p.y, w = p.w, h = p.h;
    c.fillStyle = 'rgba(30,40,20,0.3)';
    U.ellipse(c, x + w * 0.9, y + 1, w * 1.4, w * 0.35); c.fill();
    var g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, '#b8987a'); g.addColorStop(0.35, '#94744f'); g.addColorStop(1, '#4f3a26');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - w / 2, y);
    c.lineTo(x - w / 2, y - h);
    c.ellipse(x, y - h, w / 2, w * 0.22, 0, Math.PI, 0, false);
    c.lineTo(x + w / 2, y);
    c.closePath(); c.fill();
    // 木口（年輪）
    c.fillStyle = '#d9bf98'; U.ellipse(c, x, y - h, w / 2 * 0.95, w * 0.2); c.fill();
    c.strokeStyle = 'rgba(140,100,60,0.6)'; c.lineWidth = 0.6;
    U.ellipse(c, x, y - h, w * 0.25, w * 0.1); c.stroke();
    c.strokeStyle = 'rgba(50,35,20,0.35)'; c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(x - w * 0.1, y - h * 0.9); c.lineTo(x - w * 0.12, y - h * 0.2); c.moveTo(x + w * 0.2, y - h * 0.8); c.lineTo(x + w * 0.18, y - h * 0.4); c.stroke();
  }

  function railPts(a, b, f) {
    return [a.x, a.y - a.h * f, b.x, b.y - b.h * f];
  }

  function drawFence(c, front) {
    var P = L.fencePosts;
    var tCross = (P[1].y - L.pathY) / (P[1].y - P[2].y);
    var hs = [0.42, 0.85];
    if (!front) {
      // 奥半分
      post(c, P[3]);
      hs.forEach(function (f) { var r = railPts(P[2], P[3], f); log(c, r[0], r[1], r[2], r[3], 4.2 * P[2].s); });
      post(c, P[2]);
      hs.forEach(function (f) {
        var r = railPts(P[1], P[2], f);
        var mx = U.lerp(r[0], r[2], tCross), my = U.lerp(r[1], r[3], tCross);
        log(c, mx, my, r[2], r[3], 4.6);
      });
    } else {
      hs.forEach(function (f) {
        var r = railPts(P[1], P[2], f);
        var mx = U.lerp(r[0], r[2], tCross), my = U.lerp(r[1], r[3], tCross);
        log(c, r[0], r[1], mx, my, 4.8);
      });
      post(c, P[1]);
      hs.forEach(function (f) { var r = railPts(P[0], P[1], f); log(c, r[0], r[1], r[2], r[3], 5.2 * P[1].s); });
      post(c, P[0]);
    }
  }

  // ---------- 手前の草（風でゆれる） ----------
  function initTufts() {
    tufts = [];
    var r = U.rng(66);
    for (var x = -10; x < L.W + 20; x += 45 + r() * 50) {
      var blades = [];
      var n = 5 + ((r() * 4) | 0);
      for (var i = 0; i < n; i++) blades.push({ dx: (r() - 0.5) * 26, h: 30 + r() * 46, lean: (r() - 0.5) * 0.6, w: 2.5 + r() * 2, dark: r() < 0.5 });
      tufts.push({ x: x, y: L.B + 6, blades: blades, ph: r() * 6 });
    }
  }

  function drawTufts(c, t) {
    for (var pass = 0; pass < 2; pass++) {
      c.fillStyle = pass ? '#4f8f36' : '#3d7a2b';
      c.beginPath();
      tufts.forEach(function (tf) {
        var sw = Math.sin(t * 1.4 + tf.ph) * 0.08 + G.wind * 0.12;
        tf.blades.forEach(function (b) {
          if (b.dark !== !pass) return;
          var bx = tf.x + b.dx, by = tf.y;
          var a = b.lean + sw;
          var tx = bx + Math.sin(a) * b.h, ty = by - Math.cos(a) * b.h;
          c.moveTo(bx - b.w, by);
          c.quadraticCurveTo(bx + Math.sin(a) * b.h * 0.5 - b.w * 0.5, by - b.h * 0.55, tx, ty);
          c.quadraticCurveTo(bx + Math.sin(a) * b.h * 0.5 + b.w * 0.5, by - b.h * 0.5, bx + b.w, by);
        });
      });
      c.fill();
    }
  }

  function drawBG(c) {
    if (bg) c.drawImage(bg, 0, 0, L.W, L.H);
  }
  function drawTree(c) {
    if (treeCv) c.drawImage(treeCv, treeBox.x, treeBox.y, treeBox.w, treeBox.h);
  }

  return {
    layout: layout, renderBG: renderBG, drawBG: drawBG, drawTree: drawTree, drawClouds: drawClouds,
    updatePond: updatePond, drawPond: drawPond, addRipple: addRipple, attractKoi: attractKoi, addFloater: addFloater,
    drawFence: drawFence, drawTufts: drawTufts, inPond: inPond, ds: ds,
    pondPath: function () { return pondPath; }
  };
})();
