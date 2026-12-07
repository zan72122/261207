/* いきのたび — 絵（子ども・しゃぼん玉・空気のつぶ・背景・小さなエフェクト） */
(function (RP) {
  'use strict';
  var strokeTube = RP.strokeTube, fillShape = RP.fillShape;

  var K = {
    skin: '#ffdcc6', skinLine: '#eeb497', skinShade: '#f8c9ad',
    hair: '#6e4735', hairLine: '#573526', hairHi: '#8d5f48',
    shirt: '#fff8e4', shirtLine: '#ead6a6', shirtShade: '#f7e9c2',
    skirt: '#a9dcf0', skirtLine: '#6fb7d2', skirtShade: '#8ccbe4', skirtHi: '#c9ebf7',
    shoe: '#ff9aae', shoeLine: '#e56f88', sock: '#ffffff', sockLine: '#dfe3ea',
    eye: '#46302a', cheek: '#ffada6', ribbon: '#ff8fa8', ribbonLine: '#e56684',
    wand: '#ff9ab5', wandLine: '#e56f90', wandRing: '#ffc0d2',
    heart: '#ff9db3', heartLine: '#f07f9b'
  };
  RP.K = K;

  RP.EYES = [{ x: 548, y: 122 }, { x: 652, y: 122 }];
  /** ジャンプ・ゆれの支点（足もと） */
  RP.FEET = { x: 600, y: 786 };
  /** 呼吸で胸がふくらむときの支点（こし） */
  RP.WAIST = { x: 600, y: 604 };
  /** しゃぼん玉の輪（むかって右の手に持っている） */
  RP.RING = { x: 790, y: 188, r: 25 };
  RP.HAND = { x: 829, y: 276 };

  /** 体を3枚に分けて焼く範囲（下半身は動かない／上半身は呼吸でふくらむ／頭は肩と一緒に上がる） */
  RP.REG = {
    base: { x: 396, y: 580, w: 408, h: 220 },
    torso: { x: 352, y: 222, w: 524, h: 400 },
    head: { x: 440, y: 0, w: 320, h: 264 }
  };

  // ------------------------------------------------------------
  // 子ども（動かない絵。3枚のスプライトに焼く）
  // ------------------------------------------------------------
  RP.drawBase = function (g) {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    // あし
    [548, 652].forEach(function (x) {
      strokeTube(g, RP.linePath(x, 696, x, 752), 38, K.skin, K.skinLine, 3);
      fillShape(g, RP.roundRectPath(x - 20, 738, 40, 22, 8), K.sock, K.sockLine, 2.5);
    });
    // くつ
    fillShape(g, RP.ellipsePath(541, 771, 31, 14, 0), K.shoe, K.shoeLine, 3);
    fillShape(g, RP.ellipsePath(659, 771, 31, 14, 0), K.shoe, K.shoeLine, 3);
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.beginPath(); g.ellipse(531, 765, 9, 3.5, -0.2, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(649, 765, 9, 3.5, -0.2, 0, Math.PI * 2); g.fill();
    // スカート
    var skirt = new Path2D(
      'M 448 590 L 752 590 C 766 628 780 668 784 698 Q 785 712 770 712 ' +
      'L 430 712 Q 415 712 416 698 C 420 668 434 628 448 590 Z');
    fillShape(g, skirt, K.skirt, K.skirtLine, 3);
    g.save();
    g.clip(skirt);
    g.strokeStyle = K.skirtShade;
    g.lineWidth = 3;
    [[490, 470], [545, 536], [600, 600], [655, 664], [710, 730]].forEach(function (q) {
      g.beginPath(); g.moveTo(q[0], 596); g.lineTo(q[1], 714); g.stroke();
    });
    g.strokeStyle = K.skirtHi;
    g.lineWidth = 8;
    g.beginPath(); g.moveTo(410, 699); g.lineTo(790, 699); g.stroke();
    g.restore();
  };

  RP.drawTorso = function (g) {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    // うで（むかって左：おろしている）
    strokeTube(g, RP.linePath(452, 306, 396, 404), 36, K.skin, K.skinLine, 3);
    fillShape(g, RP.circlePath(391, 412, 21), K.skin, K.skinLine, 3);
    g.fillStyle = K.skin; // つなぎ目のふちを消す
    g.beginPath(); g.arc(395, 405, 16, 0, Math.PI * 2); g.fill();
    // うで（むかって右：ひじを曲げて、しゃぼん玉の輪を持つ）
    var armR = new Path2D();
    armR.moveTo(748, 306); armR.lineTo(808, 338); armR.lineTo(RP.HAND.x - 1, RP.HAND.y + 8);
    strokeTube(g, armR, 36, K.skin, K.skinLine, 3);
    fillShape(g, RP.circlePath(RP.HAND.x, RP.HAND.y, 21), K.skin, K.skinLine, 3);
    g.fillStyle = K.skin;
    g.beginPath(); g.arc(RP.HAND.x - 1, RP.HAND.y + 9, 16, 0, Math.PI * 2); g.fill();

    // シャツ（むねにピースがはまる）
    var shirt = new Path2D(
      'M 558 256 Q 600 280 642 256 L 690 262 C 724 266 748 284 754 318 ' +
      'C 761 400 763 500 758 590 Q 757 607 740 607 L 460 607 Q 443 607 442 590 ' +
      'C 437 500 439 400 446 318 C 452 284 476 266 510 262 Z');
    fillShape(g, shirt, K.shirt, K.shirtLine, 3);
    g.save();
    g.clip(shirt);
    g.strokeStyle = K.shirtShade;
    g.lineWidth = 8;
    g.beginPath(); g.moveTo(436, 597); g.lineTo(764, 597); g.stroke();
    g.restore();
    // そで
    fillShape(g, RP.ellipsePath(460, 294, 31, 23, -0.55), K.shirt, K.shirtLine, 3);
    fillShape(g, RP.ellipsePath(740, 294, 31, 23, 0.55), K.shirt, K.shirtLine, 3);
    // くび
    g.fillStyle = K.skinShade;
    g.fill(RP.roundRectPath(574, 230, 52, 36, 10));
  };

  RP.drawHead = function (g) {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    // うしろ髪（ボブ）
    var back = new Path2D(
      'M 462 150 C 452 60 520 18 600 18 C 680 18 748 60 738 150 ' +
      'C 742 190 736 222 716 232 C 700 238 688 228 690 210 L 510 210 ' +
      'C 512 228 500 238 484 232 C 464 222 458 190 462 150 Z');
    fillShape(g, back, K.hair, K.hairLine, 3);
    // おだんご
    fillShape(g, RP.circlePath(497, 50, 26), K.hair, K.hairLine, 3);
    fillShape(g, RP.circlePath(703, 50, 26), K.hair, K.hairLine, 3);
    g.fillStyle = K.hairHi;
    g.beginPath(); g.ellipse(489, 40, 9, 5, -0.6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(695, 40, 9, 5, -0.6, 0, Math.PI * 2); g.fill();
    // みみ
    fillShape(g, RP.circlePath(476, 146, 15), K.skin, K.skinLine, 3);
    fillShape(g, RP.circlePath(724, 146, 15), K.skin, K.skinLine, 3);
    // かお
    fillShape(g, RP.ellipsePath(600, 134, 126, 110, 0), K.skin, K.skinLine, 3);
    // まえ髪
    g.save();
    g.clip(RP.ellipsePath(600, 134, 129, 113, 0));
    var bangs = new Path2D(
      'M 466 146 L 466 10 L 734 10 L 734 146 ' +
      'C 728 112 706 90 676 86 C 664 98 648 102 634 94 ' +
      'C 616 106 588 106 570 92 C 552 102 532 100 520 88 ' +
      'C 494 94 472 114 466 146 Z');
    g.fillStyle = K.hair;
    g.fill(bangs);
    g.strokeStyle = K.hairLine;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(466, 146);
    g.bezierCurveTo(472, 114, 494, 94, 520, 88);
    g.bezierCurveTo(532, 100, 552, 102, 570, 92);
    g.bezierCurveTo(588, 106, 616, 106, 634, 94);
    g.bezierCurveTo(648, 102, 664, 98, 676, 86);
    g.bezierCurveTo(706, 90, 728, 112, 734, 146);
    g.stroke();
    g.fillStyle = K.hairHi;
    g.globalAlpha = 0.7;
    g.beginPath(); g.ellipse(560, 52, 46, 9, -0.22, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
    g.restore();
    // リボンのかみどめ
    g.save();
    g.translate(676, 78);
    g.rotate(0.25);
    fillShape(g, new Path2D('M 0 0 L -16 -10 Q -20 0 -16 10 Z'), K.ribbon, K.ribbonLine, 2);
    fillShape(g, new Path2D('M 0 0 L 16 -10 Q 20 0 16 10 Z'), K.ribbon, K.ribbonLine, 2);
    fillShape(g, RP.circlePath(0, 0, 5), '#ffd0da', K.ribbonLine, 2);
    g.restore();
    // ほっぺ
    g.fillStyle = K.cheek;
    g.globalAlpha = 0.55;
    g.beginPath(); g.ellipse(516, 166, 19, 11, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(684, 166, 19, 11, 0, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
  };

  /** 目（まばたき・視線・にっこり） */
  RP.drawEyes = function (g, look, blink, happy) {
    g.save();
    g.lineCap = 'round';
    RP.EYES.forEach(function (e) {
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
  // ハートのもよう（心臓のへこみの場所。ふくのワッペン）
  // ------------------------------------------------------------
  function heartPath(r) {
    var p = new Path2D();
    p.moveTo(0, r * 0.95);
    p.bezierCurveTo(-r * 1.45, r * 0.05, -r * 0.95, -r * 1.05, 0, -r * 0.38);
    p.bezierCurveTo(r * 0.95, -r * 1.05, r * 1.45, r * 0.05, 0, r * 0.95);
    p.closePath();
    return p;
  }
  RP.drawHeart = function (g, x, y, r, beat) {
    g.save();
    g.translate(x, y);
    var s = 1 + 0.07 * beat;
    g.scale(s, s);
    fillShape(g, heartPath(r), K.heart, K.heartLine, 2.2);
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.beginPath(); g.ellipse(-r * 0.42, -r * 0.28, r * 0.2, r * 0.12, -0.7, 0, Math.PI * 2); g.fill();
    g.restore();
  };

  // ------------------------------------------------------------
  // しゃぼん玉の輪
  // ------------------------------------------------------------
  function flowerRing(cx, cy, r) {
    var p = new Path2D(), N = 72;
    for (var i = 0; i <= N; i++) {
      var a = i / N * Math.PI * 2;
      var rr = r * (1 + 0.11 * Math.cos(6 * a));
      var x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
    }
    p.closePath();
    return p;
  }
  var ringShape = null;
  RP.drawWand = function (g, t, puff) {
    var R = RP.RING;
    if (!ringShape) ringShape = flowerRing(R.x, R.y, R.r);
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    // え（先にまるい玉）
    var ux = 0.398, uy = 0.917;
    strokeTube(g, RP.linePath(R.x + ux * R.r, R.y + uy * R.r, R.x + ux * 122, R.y + uy * 122), 7, K.wand, K.wandLine, 2.2);
    fillShape(g, RP.circlePath(R.x + ux * 126, R.y + uy * 126, 6.5), K.wand, K.wandLine, 2.2);
    // ふくらみかけのしゃぼん玉（輪のまくが、ぷくっと出ている）
    var br = R.r * (0.74 + 0.05 * Math.sin(t * 2.1) + 0.3 * puff);
    RP.drawBubble(g, R.x + 7 + puff * 5, R.y - 8 - puff * 6, br, t, false);
    // まく（にじ色にゆらめく）
    var grd = g.createLinearGradient(R.x - R.r, R.y - R.r, R.x + R.r, R.y + R.r);
    var k = 0.5 + 0.5 * Math.sin(t * 1.3);
    grd.addColorStop(0, 'rgba(170,230,255,' + (0.4 + 0.14 * k) + ')');
    grd.addColorStop(0.5, 'rgba(255,200,235,' + (0.28 + 0.16 * (1 - k)) + ')');
    grd.addColorStop(1, 'rgba(255,245,170,' + (0.32 + 0.12 * k) + ')');
    g.fillStyle = grd;
    g.fill(ringShape);
    // 花のかたちの輪
    g.strokeStyle = K.wandLine;
    g.lineWidth = 9;
    g.stroke(ringShape);
    g.strokeStyle = K.wandRing;
    g.lineWidth = 4.8;
    g.stroke(ringShape);
    g.restore();
  };
  /** 輪の「え」をにぎる親指（輪より手前に描く） */
  RP.drawThumb = function (g) {
    g.save();
    g.translate(RP.HAND.x + 2, RP.HAND.y + 3);
    g.rotate(-0.45);
    fillShape(g, RP.ellipsePath(0, 0, 13, 8.5, 0), K.skin, K.skinLine, 2.4);
    g.restore();
  };

  // ------------------------------------------------------------
  // しゃぼん玉
  // ------------------------------------------------------------
  RP.drawBubble = function (g, x, y, r, t, face, happy) {
    g.save();
    g.translate(x, y);
    var a = g.globalAlpha;
    g.fillStyle = 'rgba(205,240,255,0.26)';
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    // にじ色のふち
    g.lineWidth = Math.max(1.6, r * 0.09);
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,170,215,0.6)';
    g.beginPath(); g.arc(0, 0, r * 0.9, Math.PI * 0.05 + Math.sin(t * 0.7) * 0.3, Math.PI * 0.6 + Math.sin(t * 0.7) * 0.3); g.stroke();
    g.strokeStyle = 'rgba(160,225,255,0.7)';
    g.beginPath(); g.arc(0, 0, r * 0.9, Math.PI * 0.75, Math.PI * 1.25); g.stroke();
    g.strokeStyle = 'rgba(255,240,160,0.6)';
    g.beginPath(); g.arc(0, 0, r * 0.9, Math.PI * 1.55, Math.PI * 1.9); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.95)';
    g.lineWidth = Math.max(1.4, r * 0.05);
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
    // つや
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath(); g.ellipse(-r * 0.42, -r * 0.46, r * 0.22, r * 0.12, -0.75, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(r * 0.42, r * 0.5, r * 0.07, 0, Math.PI * 2); g.fill();
    if (face) {
      g.globalAlpha = a * 0.85;
      RP.face(g, 0, r * 0.08, r / 17, { happy: !!happy, eye: '#4a6f93', cheekColor: 'rgba(255,150,180,0.6)' });
    }
    g.restore();
  };

  // ------------------------------------------------------------
  // 空気のつぶ（顔はつけない。光るまるい息）
  //   used 0 = 吸ったばかりのきれいな空気（水色・キラキラ） / 1 = 体をめぐったあとの息（うすむらさき）
  // ------------------------------------------------------------
  RP.drawPuff = function (g, x, y, r, used, spark, t) {
    var a = g.globalAlpha;
    g.fillStyle = '#ffffff';
    g.globalAlpha = a * 0.36;
    g.beginPath(); g.arc(x, y, r * 1.8, 0, Math.PI * 2); g.fill();
    // 白いふち（水色の管の上でも見えるように）
    g.globalAlpha = a * 0.92;
    g.beginPath(); g.arc(x, y, r + 1.7, 0, Math.PI * 2); g.fill();
    g.globalAlpha = a;
    g.fillStyle = RP.mix('#4bb6fb', '#a98fe8', used);
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.88)';
    g.beginPath(); g.arc(x - r * 0.28, y - r * 0.3, r * 0.4, 0, Math.PI * 2); g.fill();
    if (spark && used < 0.5) {
      g.globalAlpha = a * (1 - used * 2) * (0.6 + 0.4 * Math.sin(t * 9 + x * 0.1));
      RP.sparkle(g, x + r * 1.15, y - r * 1.15, r * 0.9, '#ffffff');
      g.globalAlpha = a;
    }
  };

  // ------------------------------------------------------------
  // 小さなエフェクト
  // ------------------------------------------------------------
  RP.sparkle = function (g, x, y, r, color) {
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

  RP.star5 = function (g, x, y, r, rot, color) {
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

  /** ふわふわの雲（風にながれる） */
  RP.drawCloud = function (g, x, y, s) {
    g.beginPath();
    g.ellipse(x, y, 62 * s, 22 * s, 0, 0, Math.PI * 2);
    g.ellipse(x - 30 * s, y - 14 * s, 26 * s, 20 * s, 0, 0, Math.PI * 2);
    g.ellipse(x + 4 * s, y - 24 * s, 32 * s, 26 * s, 0, 0, Math.PI * 2);
    g.ellipse(x + 36 * s, y - 10 * s, 24 * s, 18 * s, 0, 0, Math.PI * 2);
    g.fill();
  };

  // ------------------------------------------------------------
  // 背景（画面ピクセル座標で一枚に焼く）：空と、やわらかい丘
  // ------------------------------------------------------------
  RP.drawBackground = function (g, w, h) {
    var grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#bfe6fb');
    grd.addColorStop(0.6, '#def3f6');
    grd.addColorStop(1, '#f0f7dc');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(196,232,176,0.5)';
    g.beginPath();
    g.ellipse(w * 0.2, h * 1.1, w * 0.55, h * 0.24, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(214,240,190,0.75)';
    g.beginPath();
    g.ellipse(w * 0.62, h * 1.12, w * 0.75, h * 0.25, 0, 0, Math.PI * 2);
    g.fill();
  };
})(window.RP);
