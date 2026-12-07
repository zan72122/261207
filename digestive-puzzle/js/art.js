/* たべもののたび — 絵（子ども・食べ物・背景・小さなエフェクト） */
(function (DP) {
  'use strict';
  var strokeTube = DP.strokeTube, fillShape = DP.fillShape, mix = DP.mix;

  var K = {
    skin: '#ffdcc6', skinLine: '#eeb497', skinShade: '#f8c9ad',
    hair: '#6e4735', hairLine: '#573526', hairHi: '#8d5f48',
    dress: '#fff7df', dressLine: '#ead6a6', dressShade: '#f7e9c2',
    shoe: '#ff9aae', shoeLine: '#e56f88', sock: '#ffffff', sockLine: '#dfe3ea',
    eye: '#46302a', cheek: '#ffada6', ribbon: '#ff8fa8', ribbonLine: '#e56684'
  };
  DP.K = K;

  /** 手に持った食べ物の位置（むかって右の手） */
  DP.HAND = { x: 822, y: 236 };
  DP.EYES = [{ x: 551, y: 132 }, { x: 649, y: 132 }];
  /** 呼吸などで体を動かすときの支点（足もと） */
  DP.FEET = { x: 600, y: 786 };

  // ------------------------------------------------------------
  // 子ども（動かない部分。スプライトに焼く）
  // ------------------------------------------------------------
  DP.drawChild = function (g) {
    g.lineCap = 'round';
    g.lineJoin = 'round';

    // うしろ髪（ボブ）
    var back = new Path2D(
      'M 462 150 C 452 60 520 18 600 18 C 680 18 748 60 738 150 ' +
      'C 742 190 736 222 716 232 C 700 238 688 228 690 210 L 510 210 ' +
      'C 512 228 500 238 484 232 C 464 222 458 190 462 150 Z');
    fillShape(g, back, K.hair, K.hairLine, 3);
    // おだんご
    fillShape(g, DP.circlePath(497, 50, 26), K.hair, K.hairLine, 3);
    fillShape(g, DP.circlePath(703, 50, 26), K.hair, K.hairLine, 3);
    g.fillStyle = K.hairHi;
    g.beginPath(); g.ellipse(489, 40, 9, 5, -0.6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(695, 40, 9, 5, -0.6, 0, Math.PI * 2); g.fill();

    // あし
    [548, 652].forEach(function (x) {
      strokeTube(g, DP.linePath(x, 700, x, 752), 38, K.skin, K.skinLine, 3);
      // くつした
      fillShape(g, DP.roundRectPath(x - 20, 738, 40, 22, 8), K.sock, K.sockLine, 2.5);
    });
    // くつ
    fillShape(g, DP.ellipsePath(541, 771, 31, 14, 0), K.shoe, K.shoeLine, 3);
    fillShape(g, DP.ellipsePath(659, 771, 31, 14, 0), K.shoe, K.shoeLine, 3);
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.beginPath(); g.ellipse(531, 765, 9, 3.5, -0.2, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(649, 765, 9, 3.5, -0.2, 0, Math.PI * 2); g.fill();

    // うで（むかって左：おろしている）
    strokeTube(g, DP.linePath(470, 304, 410, 404), 36, K.skin, K.skinLine, 3);
    fillShape(g, DP.circlePath(405, 412, 21), K.skin, K.skinLine, 3);
    g.fillStyle = K.skin; // つなぎ目のふちを消す
    g.beginPath(); g.arc(409, 405, 16, 0, Math.PI * 2); g.fill();
    // うで（むかって右：ひじを曲げて食べ物を持つ）
    var armR = new Path2D();
    armR.moveTo(730, 304); armR.lineTo(790, 334); armR.lineTo(DP.HAND.x - 8, DP.HAND.y + 40);
    strokeTube(g, armR, 36, K.skin, K.skinLine, 3);
    fillShape(g, DP.circlePath(DP.HAND.x - 8, DP.HAND.y + 34, 21), K.skin, K.skinLine, 3);
    g.fillStyle = K.skin;
    g.beginPath(); g.arc(DP.HAND.x - 9, DP.HAND.y + 42, 16, 0, Math.PI * 2); g.fill();

    // ワンピース（おなかにピースがはまる）
    var dress = new Path2D(
      'M 560 256 Q 600 278 640 256 L 688 262 C 716 266 734 286 740 320 ' +
      'C 752 420 770 560 770 682 Q 770 710 742 712 L 458 712 Q 430 710 430 682 ' +
      'C 430 560 448 420 460 320 C 466 286 484 266 512 262 Z');
    fillShape(g, dress, K.dress, K.dressLine, 3);
    g.save();
    g.clip(dress);
    // すそのかざり
    g.strokeStyle = K.dressShade;
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(424, 700); g.lineTo(776, 700);
    g.stroke();
    g.restore();

    // そで
    fillShape(g, DP.ellipsePath(476, 292, 31, 23, -0.55), K.dress, K.dressLine, 3);
    fillShape(g, DP.ellipsePath(724, 292, 31, 23, 0.55), K.dress, K.dressLine, 3);

    // くび
    g.fillStyle = K.skinShade;
    g.fill(DP.roundRectPath(574, 232, 52, 34, 10));

    // みみ
    fillShape(g, DP.circlePath(476, 148, 15), K.skin, K.skinLine, 3);
    fillShape(g, DP.circlePath(724, 148, 15), K.skin, K.skinLine, 3);
    // かお
    var head = DP.ellipsePath(600, 134, 126, 110, 0);
    fillShape(g, head, K.skin, K.skinLine, 3);

    // まえ髪
    g.save();
    g.clip(DP.ellipsePath(600, 134, 129, 113, 0));
    var bangs = new Path2D(
      'M 466 152 L 466 10 L 734 10 L 734 152 ' +
      'C 728 118 706 96 676 92 C 664 104 648 108 634 100 ' +
      'C 616 112 588 112 570 98 C 552 108 532 106 520 94 ' +
      'C 494 100 472 120 466 152 Z');
    g.fillStyle = K.hair;
    g.fill(bangs);
    g.strokeStyle = K.hairLine;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(466, 152);
    g.bezierCurveTo(472, 120, 494, 100, 520, 94);
    g.bezierCurveTo(532, 106, 552, 108, 570, 98);
    g.bezierCurveTo(588, 112, 616, 112, 634, 100);
    g.bezierCurveTo(648, 108, 664, 104, 676, 92);
    g.bezierCurveTo(706, 96, 728, 118, 734, 152);
    g.stroke();
    g.fillStyle = K.hairHi;
    g.globalAlpha = 0.7;
    g.beginPath(); g.ellipse(560, 56, 46, 9, -0.22, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
    g.restore();

    // リボンのかみどめ
    g.save();
    g.translate(676, 84);
    g.rotate(0.25);
    fillShape(g, new Path2D('M 0 0 L -16 -10 Q -20 0 -16 10 Z'), K.ribbon, K.ribbonLine, 2);
    fillShape(g, new Path2D('M 0 0 L 16 -10 Q 20 0 16 10 Z'), K.ribbon, K.ribbonLine, 2);
    fillShape(g, DP.circlePath(0, 0, 5), '#ffd0da', K.ribbonLine, 2);
    g.restore();

    // ほっぺ・はな
    g.fillStyle = K.cheek;
    g.globalAlpha = 0.55;
    g.beginPath(); g.ellipse(520, 162, 19, 11, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(680, 160, 17, 10, 0, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = K.skinLine;
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(600, 154, 4, Math.PI * 0.15, Math.PI * 0.85);
    g.stroke();
  };

  /** 目（まばたき・視線・にっこり） */
  DP.drawEyes = function (g, look, blink, happy) {
    g.save();
    g.lineCap = 'round';
    DP.EYES.forEach(function (e) {
      if (happy > 0.5) {
        g.strokeStyle = K.eye;
        g.lineWidth = 4.5;
        g.beginPath();
        g.arc(e.x, e.y + 5, 11, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
        return;
      }
      var sy = 1 - blink * 0.9;
      g.save();
      g.translate(e.x + look.x, e.y + look.y);
      g.scale(1, sy);
      g.fillStyle = K.eye;
      g.beginPath();
      g.ellipse(0, 0, 9.5, 12.5, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(-3 + look.x * 0.3, -4.5 + look.y * 0.3, 3.6, 0, Math.PI * 2);
      g.arc(3.4, 4.2, 1.7, 0, Math.PI * 2);
      g.fill();
      g.restore();
    });
    g.restore();
  };

  // ------------------------------------------------------------
  // 食べ物
  //   stage 0 おにぎり / 1 かまれたつぶ / 2 ドロドロ / 3 助っ人の汁がまざる
  //         4 栄養がとられて小さく / 5 水がぬけて茶色に / 6 うんち
  // ------------------------------------------------------------
  var BLOB = {
    2: { fill: '#ffe9a6', line: '#e6bd5e', hi: '#fff7d6', wob: 0.085, k: 1.0, tall: 1.0 },
    3: { fill: '#ffd983', line: '#e2ab45', hi: '#fff1c0', wob: 0.08, k: 0.98, tall: 1.0 },
    4: { fill: '#dfb57c', line: '#b98b52', hi: '#f2d6aa', wob: 0.05, k: 0.82, tall: 1.0 },
    5: { fill: '#b9793f', line: '#8d5628', hi: '#d9a066', wob: 0.02, k: 0.9, tall: 1.08 }
  };
  var POOP = { fill: '#bd7c42', line: '#8d5628', hi: '#dca36a' };
  DP.POOP = POOP;

  function onigiri(g, r, t) {
    var p = new Path2D();
    var a = [0, -r * 1.0], b = [r * 1.02, r * 0.8], c = [-r * 1.02, r * 0.8];
    function mid(u, v, f) { return [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f]; }
    var k = 0.34;
    var ab1 = mid(a, b, k), ab2 = mid(a, b, 1 - k), bc1 = mid(b, c, k), bc2 = mid(b, c, 1 - k), ca1 = mid(c, a, k), ca2 = mid(c, a, 1 - k);
    p.moveTo(ab1[0], ab1[1]);
    p.lineTo(ab2[0], ab2[1]);
    p.quadraticCurveTo(b[0], b[1], bc1[0], bc1[1]);
    p.lineTo(bc2[0], bc2[1]);
    p.quadraticCurveTo(c[0], c[1], ca1[0], ca1[1]);
    p.lineTo(ca2[0], ca2[1]);
    p.quadraticCurveTo(a[0], a[1], ab1[0], ab1[1]);
    p.closePath();
    fillShape(g, p, '#fffefa', '#d6cdb9', Math.max(1.6, r * 0.09));
    // のり
    g.save();
    g.clip(p);
    g.fillStyle = '#434652';
    g.fill(DP.roundRectPath(-r * 0.48, r * 0.3, r * 0.96, r * 0.7, r * 0.12));
    g.restore();
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath(); g.ellipse(-r * 0.2, -r * 0.55, r * 0.16, r * 0.08, -0.9, 0, Math.PI * 2); g.fill();
    DP.face(g, 0, -r * 0.05, r / 15, { cheekColor: 'rgba(255,130,140,0.5)' });
  }

  function bits(g, r, t) {
    var list = [[-0.5, 0.12, 0.56, 0], [0.52, -0.22, 0.44, 1.9], [0.18, 0.56, 0.4, 3.7]];
    for (var i = list.length - 1; i >= 0; i--) {
      var b = list[i];
      var bx = b[0] * r + Math.sin(t * 6 + b[3]) * r * 0.06;
      var by = b[1] * r + Math.cos(t * 7 + b[3]) * r * 0.08;
      var br = b[2] * r;
      fillShape(g, DP.circlePath(bx, by, br), '#fffefa', '#d6cdb9', Math.max(1.4, r * 0.08));
      g.fillStyle = '#434652';
      g.beginPath();
      g.arc(bx + br * 0.35, by + br * 0.45, br * 0.26, 0, Math.PI * 2);
      g.fill();
      if (i === 0) DP.face(g, bx - br * 0.05, by - br * 0.12, br / 10.5, { cheek: false });
    }
  }

  function blobParams(stage) {
    var s = DP.clamp(stage, 2, 5);
    var i = Math.min(4, Math.floor(s)), f = s - i;
    var A = BLOB[i], B = BLOB[i + 1] || A;
    return {
      fill: mix(A.fill, B.fill, f), line: mix(A.line, B.line, f), hi: mix(A.hi, B.hi, f),
      wob: DP.lerp(A.wob, B.wob, f), k: DP.lerp(A.k, B.k, f), tall: DP.lerp(A.tall, B.tall, f)
    };
  }

  function blob(g, r, t, stage) {
    var q = blobParams(stage);
    var R = r * q.k;
    var p = new Path2D();
    var N = 28;
    for (var i = 0; i <= N; i++) {
      var a = i / N * Math.PI * 2;
      var rr = R * (1 + q.wob * Math.sin(3 * a + t * 4.2) + q.wob * 0.6 * Math.sin(5 * a - t * 3.1));
      var x = Math.cos(a) * rr, y = Math.sin(a) * rr * q.tall;
      if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
    }
    p.closePath();
    fillShape(g, p, q.fill, q.line, Math.max(1.6, R * 0.1));
    g.fillStyle = q.hi;
    g.beginPath(); g.ellipse(-R * 0.34, -R * 0.45, R * 0.26, R * 0.14, -0.6, 0, Math.PI * 2); g.fill();
    DP.face(g, 0, -R * 0.02, R / 13.5, { cheekColor: 'rgba(255,120,120,0.45)' });
    // 助っ人の汁がまざったキラキラ
    var sp = 1 - Math.min(1, Math.abs(stage - 3));
    if (sp > 0.05) {
      g.save();
      g.globalAlpha *= sp;
      for (var j = 0; j < 3; j++) {
        var aa = t * 2.2 + j * 2.1;
        DP.sparkle(g, Math.cos(aa) * R * 1.35, Math.sin(aa) * R * 1.35, R * 0.22, j === 1 ? '#a7e58f' : '#fff3a0');
      }
      g.restore();
    }
  }

  DP.drawPoop = function (g, r, t, happy) {
    var tiers = [
      [0, r * 0.52, r * 1.0, r * 0.44],
      [0, r * 0.02, r * 0.74, r * 0.38],
      [0, -r * 0.42, r * 0.47, r * 0.31]
    ];
    function tip(e) {
      g.beginPath();
      g.moveTo(-r * 0.2 - e, -r * 0.6);
      g.quadraticCurveTo(-r * 0.05, -r * 1.02 - e, r * 0.26 + e, -r * 0.96 - e * 0.6);
      g.quadraticCurveTo(r * 0.16, -r * 0.8, r * 0.24 + e, -r * 0.58);
      g.closePath();
      g.fill();
    }
    var e = Math.max(1.8, r * 0.075);
    g.fillStyle = POOP.line;
    tiers.forEach(function (q) { g.beginPath(); g.ellipse(q[0], q[1], q[2] + e, q[3] + e, 0, 0, Math.PI * 2); g.fill(); });
    tip(e);
    g.fillStyle = POOP.fill;
    tip(0);
    for (var i = 0; i < tiers.length; i++) {
      var q = tiers[i];
      g.fillStyle = POOP.fill;
      g.beginPath(); g.ellipse(q[0], q[1], q[2], q[3], 0, 0, Math.PI * 2); g.fill();
    }
    // 段のさかいめ
    g.strokeStyle = 'rgba(141,86,40,0.55)';
    g.lineWidth = Math.max(1.2, r * 0.05);
    g.lineCap = 'round';
    g.beginPath();
    g.ellipse(0, r * 0.02, r * 0.74, r * 0.38, 0, Math.PI * 0.12, Math.PI * 0.88);
    g.stroke();
    g.beginPath();
    g.ellipse(0, -r * 0.42, r * 0.47, r * 0.31, 0, Math.PI * 0.14, Math.PI * 0.86);
    g.stroke();
    // つや
    g.fillStyle = POOP.hi;
    g.beginPath(); g.ellipse(-r * 0.5, r * 0.36, r * 0.2, r * 0.09, -0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(-r * 0.36, -r * 0.1, r * 0.15, r * 0.07, -0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(-r * 0.2, -r * 0.52, r * 0.1, r * 0.05, -0.4, 0, Math.PI * 2); g.fill();
    DP.face(g, 0, r * 0.36, r / 13, { happy: !!happy, eye: '#4a2d16', cheekColor: 'rgba(255,150,150,0.7)' });
  };

  /**
   * 食べ物を (0,0) 中心に描く。stage は小数可（となりの姿とクロスフェード）
   */
  DP.drawFood = function (g, stage, r, t) {
    var base = g.globalAlpha;
    function layer(fn, alpha, scale) {
      if (alpha <= 0.01) return;
      g.save();
      g.globalAlpha = base * alpha;
      g.scale(scale, scale);
      fn();
      g.restore();
    }
    if (stage <= 0) { onigiri(g, r, t); return; }
    if (stage < 1) {
      layer(function () { onigiri(g, r, t); }, 1 - stage, 1 - stage * 0.3);
      layer(function () { bits(g, r, t); }, stage, 0.7 + stage * 0.3);
      return;
    }
    if (stage < 2) {
      var f = stage - 1;
      layer(function () { bits(g, r, t); }, 1 - f, 1 - f * 0.35);
      layer(function () { blob(g, r, t, 2); }, f, 0.6 + f * 0.4);
      return;
    }
    if (stage <= 5) { blob(g, r, t, stage); return; }
    var f2 = Math.min(1, stage - 5);
    layer(function () { blob(g, r, t, 5); }, 1 - f2, 1);
    layer(function () { DP.drawPoop(g, r * 1.05, t, false); }, f2, 0.7 + 0.3 * f2);
  };

  // ------------------------------------------------------------
  // 小さなエフェクト
  // ------------------------------------------------------------
  DP.sparkle = function (g, x, y, r, color) {
    g.save();
    g.translate(x, y);
    g.fillStyle = color || '#fff6b0';
    g.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      var rr = i % 2 === 0 ? r : r * 0.36;
      var px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    g.restore();
  };

  DP.star5 = function (g, x, y, r, rot, color) {
    g.save();
    g.translate(x, y);
    g.rotate(rot || 0);
    g.fillStyle = color;
    g.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5;
      var rr = i % 2 === 0 ? r : r * 0.5;
      var px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    g.restore();
  };

  /** しずく（進む向き ang に先がとがる） */
  DP.droplet = function (g, x, y, r, ang, color, line) {
    g.save();
    g.translate(x, y);
    g.rotate(ang - Math.PI / 2);
    var p = new Path2D();
    p.moveTo(0, r * 1.5);
    p.bezierCurveTo(r * 1.15, r * 0.3, r * 0.9, -r, 0, -r);
    p.bezierCurveTo(-r * 0.9, -r, -r * 1.15, r * 0.3, 0, r * 1.5);
    p.closePath();
    g.rotate(Math.PI);
    fillShape(g, p, color, line, Math.max(1, r * 0.22));
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.beginPath(); g.arc(-r * 0.3, -r * 0.2, r * 0.26, 0, Math.PI * 2); g.fill();
    g.restore();
  };

  // ------------------------------------------------------------
  // 背景（画面ピクセル座標で一枚に焼く）
  // ------------------------------------------------------------
  DP.drawBackground = function (g, w, h) {
    var grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#cdeef2');
    grd.addColorStop(0.62, '#e2f5ea');
    grd.addColorStop(1, '#f6f3dc');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    // やわらかい丘
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath();
    g.ellipse(w * 0.5, h * 1.08, w * 0.75, h * 0.26, 0, 0, Math.PI * 2);
    g.fill();
    // 水玉
    var dots = [[0.06, 0.12, 0.05], [0.9, 0.08, 0.07], [0.3, 0.06, 0.03], [0.72, 0.93, 0.05], [0.12, 0.9, 0.04], [0.97, 0.55, 0.035], [0.02, 0.5, 0.03]];
    g.fillStyle = 'rgba(255,255,255,0.3)';
    dots.forEach(function (d) {
      g.beginPath();
      g.arc(w * d[0], h * d[1], Math.min(w, h) * d[2], 0, Math.PI * 2);
      g.fill();
    });
  };
})(window.DP);
