/* たべもののたび — ピース（臓器）の形と、食べ物が通る道すじ
 *
 * すべてワールド座標（1200x800）で「はまった位置」のまま描いてある。
 * 位置関係は正面から見た体（むかって左＝本人の右）：
 *   肝臓・胆のう＝むかって左上 / 胃＝むかって右上 / 膵臓＝胃のうしろ下、頭は十二指腸のカーブの中
 *   小腸の始まり（十二指腸）に胆のうと膵臓の管がつながる / 大腸は小腸を囲み、むかって左下から始まる
 */
(function (DP) {
  'use strict';
  var spline = DP.spline, arcPts = DP.arcPts, Poly = DP.Poly;
  var strokeTube = DP.strokeTube, fillShape = DP.fillShape;

  var C = {
    mouthLip: '#f47c93', mouthLine: '#d9516e', mouthIn: '#b93a57', tongue: '#ff9db0',
    saliva: '#93dcf4', salivaLine: '#55b6d8', salivaHi: '#c9f0fb',
    eso: '#ffbd8c', esoLine: '#e89359', esoIn: '#ffdcbf',
    stomach: '#ff9cb8', stomachLine: '#e56c8f', stomachIn: '#ffc6d6',
    liver: '#dc9076', liverLine: '#b96a52', liverHi: '#eab09a',
    gall: '#97d67f', gallLine: '#62aa52', gallHi: '#c3ecb2',
    panc: '#ffdb6b', pancLine: '#e3ad3c', pancHi: '#fff0b0',
    small: '#ffc7cf', smallLine: '#ee8fa2', smallIn: '#ffe6ea',
    large: '#c6abee', largeLine: '#9c7dd2', largeIn: '#e3d4f8',
    oshiri: '#ffd0b5', oshiriLine: '#f0a27f', oshiriHi: '#ffe6d6'
  };
  DP.C = C;

  // ------------------------------------------------------------
  // 道すじ（管の中心線）
  // ------------------------------------------------------------
  var MOUTH_C = { x: 600, y: 196 };

  // 食道：口のすぐ下から、すこし本人の左（むかって右）へ曲がって胃へ
  var esoLine = new Poly(spline([[600, 218], [600, 250], [600, 284], [605, 302], [620, 320]], 2));

  // 胃：入口（噴門）→ 中でぐるぐる → 出口（幽門・むかって左下）
  var stomachFood = (function () {
    var pts = [[622, 324], [646, 328]];
    pts = pts.concat(arcPts(684, 372, 23, -120, 360 + 150, 40));
    pts = pts.concat([[648, 414], [626, 422], [608, 420]]);
    return new Poly(spline(pts, 2));
  })();
  // 胃の内側の明るい帯
  var stomachInner = new Poly(spline([[626, 326], [660, 330], [694, 350], [702, 384], [676, 410], [640, 420], [612, 420]], 2));

  // 小腸：十二指腸（Cの字）→ 横行結腸のうしろをくぐる → うねうね → むかって左下で大腸へ
  var ROW = [541, 566, 591, 616], RT = 12.5;
  var smallLine = (function () {
    var neck = spline([[604, 419], [583, 421], [564, 432], [553, 452], [551, 476], [548, 500], [541, 519], [534, 531], [540, 540], [556, ROW[0]]], 2);
    var pts = neck;
    pts = pts.concat([[600, ROW[0]], [640, ROW[0]]]);
    pts = pts.concat(arcPts(676, ROW[0] + RT, RT, -90, 90, 10));
    pts = pts.concat([[640, ROW[1]], [580, ROW[1]]]);
    pts = pts.concat(arcPts(526, ROW[1] + RT, RT, 270, 90, 10));
    pts = pts.concat([[560, ROW[2]]]);
    pts = pts.concat(arcPts(604, ROW[2] + RT, RT, -90, 90, 10));
    pts = pts.concat([[560, ROW[3]], [520, ROW[3]], [498, ROW[3]]]);
    return new Poly(spline(pts, 2));
  })();
  var DUO_S = smallLine.nearestS(551, 470);     // 十二指腸で助っ人が合流するところ
  var TUNNEL_A = smallLine.nearestS(550, 484);  // 横行結腸のうしろに入る
  var TUNNEL_B = smallLine.nearestS(539, 524);  // 出てくる

  // 大腸：盲腸（むかって左下）→ 上行 → 横行 → 下行 → S状 → 直腸（まんなか下）
  var largeWay = (function () {
    var pts = [[476, 624], [476, 580], [476, 540]];
    pts = pts.concat(arcPts(500, 524, 24, 180, 270, 8));
    pts = pts.concat([[560, 500], [640, 500]]);
    pts = pts.concat(arcPts(703, 524, 24, 270, 360, 8));
    pts = pts.concat([[727, 560], [727, 592], [724, 614], [712, 633], [688, 645], [655, 648], [626, 649], [609, 654], [602, 662]]);
    return pts;
  })();
  var largeLine = new Poly(spline(largeWay, 2));
  var largeFood = new Poly(spline([[496, 616], [484, 611], [477, 598]].concat(largeWay.slice(1)), 2));

  var OSHIRI_C = { x: 600, y: 686 };

  // ------------------------------------------------------------
  // 形
  // ------------------------------------------------------------
  var mouthShape = new Path2D('M 554 177 Q 600 189 646 177 C 651 227 549 227 554 177 Z');

  var stomachShape = new Path2D(
    'M 613 331 C 610 313 627 306 640 315 C 650 296 700 292 720 325 ' +
    'C 741 361 733 409 697 425 C 669 437 636 437 613 432 ' +
    'C 598 429 596 409 612 405 C 634 399 644 387 640 365 C 636 350 617 348 613 331 Z');

  var liverShape = new Path2D(
    'M 468 372 C 466 336 486 314 520 312 C 548 310 572 314 582 322 ' +
    'C 592 330 590 346 580 354 C 562 366 550 392 528 408 ' +
    'C 508 420 478 422 470 406 C 466 396 468 384 468 372 Z');

  var gallShape = new Path2D(
    'M 496 441 C 500 427 520 423 528 433 C 536 443 530 465 516 473 ' +
    'C 502 481 488 471 490 457 C 490 451 493 446 496 441 Z');
  var gallStem = new Poly(spline([[522, 436], [531, 437], [537, 444], [540, 453]], 2));

  var pancShape = new Path2D(
    'M 568 461 C 566 446 582 439 600 443 C 620 447 632 441 648 444 ' +
    'C 664 447 676 440 692 442 C 702 443 712 440 718 444 C 726 449 724 457 716 460 ' +
    'C 700 466 690 470 672 470 C 656 471 646 478 628 478 C 618 478 612 483 600 483 ' +
    'C 582 484 570 476 568 461 Z');

  // ------------------------------------------------------------
  // 描画（スプライト化する前提なので時間変化はなし）
  // ------------------------------------------------------------
  function gloss(g, x, y, rx, ry, rot, a) {
    g.save();
    g.fillStyle = 'rgba(255,255,255,' + (a || 0.55) + ')';
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function drawMouth(g) {
    fillShape(g, mouthShape, C.mouthIn, C.mouthLip, 5.5);
    g.save();
    g.clip(mouthShape);
    // べろ
    g.fillStyle = C.tongue;
    g.beginPath();
    g.ellipse(600, 216, 27, 13, 0, 0, Math.PI * 2);
    g.fill();
    // は
    g.fillStyle = '#ffffff';
    g.fill(DP.roundRectPath(574, 170, 52, 19, 7));
    g.strokeStyle = 'rgba(190,200,215,0.9)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(600, 178); g.lineTo(600, 189);
    g.moveTo(587, 178); g.lineTo(587, 188);
    g.moveTo(613, 178); g.lineTo(613, 188);
    g.stroke();
    g.restore();
    // くちびるのつや
    g.save();
    g.strokeStyle = 'rgba(255,255,255,0.5)';
    g.lineWidth = 2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(562, 174); g.quadraticCurveTo(580, 180, 596, 181.5);
    g.stroke();
    g.restore();
  }

  function drawSaliva(g) {
    var duct = DP.linePath(655, 198, 647, 191);
    var lobes = [[664, 195, 13], [681, 194, 12], [673, 208, 13]];
    // ふち
    g.fillStyle = C.salivaLine;
    strokeTube(g, duct, 7, C.salivaLine, null, 0);
    g.lineWidth = 13; g.strokeStyle = C.salivaLine; g.stroke(duct);
    lobes.forEach(function (l) { g.beginPath(); g.arc(l[0], l[1], l[2] + 3, 0, Math.PI * 2); g.fill(); });
    // なかみ
    g.fillStyle = C.saliva;
    g.lineWidth = 7; g.strokeStyle = C.saliva; g.stroke(duct);
    lobes.forEach(function (l) { g.beginPath(); g.arc(l[0], l[1], l[2], 0, Math.PI * 2); g.fill(); });
    gloss(g, 660, 188, 5, 3, -0.6, 0.7);
    gloss(g, 679, 186, 4, 2.4, -0.3, 0.6);
    DP.face(g, 672, 199, 1.05, { cheekColor: 'rgba(255,140,170,0.55)' });
  }

  function drawEso(g) {
    var p = esoLine.path2d();
    strokeTube(g, p, 26, C.eso, C.esoLine, 3);
    g.lineCap = 'round';
    g.strokeStyle = C.esoIn;
    g.lineWidth = 9;
    g.stroke(p);
    // わっか（ごっくんの筋肉）を控えめに
    g.strokeStyle = 'rgba(232,147,89,0.35)';
    g.lineWidth = 2;
    [240, 262, 284].forEach(function (y) {
      g.beginPath();
      g.moveTo(590, y - 3); g.quadraticCurveTo(600, y + 3, 610, y - 3);
      g.stroke();
    });
  }

  function drawStomach(g) {
    fillShape(g, stomachShape, C.stomach, C.stomachLine, 3.5);
    g.save();
    g.clip(stomachShape);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = C.stomachIn;
    g.lineWidth = 34;
    g.globalAlpha = 0.9;
    var inner = new Path2D();
    inner.moveTo(664, 338);
    inner.bezierCurveTo(700, 344, 712, 384, 684, 402);
    inner.bezierCurveTo(668, 412, 648, 416, 634, 418);
    g.stroke(inner);
    g.globalAlpha = 1;
    g.strokeStyle = C.stomachIn;
    g.lineWidth = 12;
    g.stroke(stomachInner.path2d());
    g.restore();
    gloss(g, 668, 316, 16, 6, -0.25, 0.55);
    gloss(g, 692, 322, 5, 3.4, 0.2, 0.5);
  }

  function drawLiver(g) {
    fillShape(g, liverShape, C.liver, C.liverLine, 3.5);
    g.save();
    g.clip(liverShape);
    g.fillStyle = C.liverHi;
    g.globalAlpha = 0.55;
    g.beginPath();
    g.ellipse(508, 330, 44, 16, -0.12, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
    // 葉の境目を一本だけ
    g.strokeStyle = 'rgba(185,106,82,0.45)';
    g.lineWidth = 2.5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(552, 318); g.quadraticCurveTo(546, 346, 556, 372);
    g.stroke();
    g.restore();
    gloss(g, 494, 328, 12, 5, -0.5, 0.5);
    DP.face(g, 510, 368, 2.1, { cheekColor: 'rgba(255,150,150,0.6)' });
  }

  function drawGall(g) {
    var stem = gallStem.path2d();
    // ふち
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = C.gallLine; g.lineWidth = 14; g.stroke(stem);
    g.strokeStyle = C.gallLine; g.lineWidth = 6; g.stroke(gallShape);
    // なかみ
    g.strokeStyle = C.gall; g.lineWidth = 8; g.stroke(stem);
    g.fillStyle = C.gall; g.fill(gallShape);
    gloss(g, 503, 438, 6, 3.2, -0.7, 0.6);
    DP.face(g, 510, 452, 1.25, { cheekColor: 'rgba(255,160,150,0.6)' });
  }

  function drawPanc(g) {
    fillShape(g, pancShape, C.panc, C.pancLine, 3.5);
    g.save();
    g.clip(pancShape);
    g.fillStyle = C.pancHi;
    g.globalAlpha = 0.7;
    g.beginPath();
    g.ellipse(650, 446, 60, 6, -0.05, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
    // つぶつぶ
    g.fillStyle = 'rgba(227,173,60,0.4)';
    [[628, 464], [648, 458], [668, 458], [688, 453], [706, 451]].forEach(function (p) {
      g.beginPath(); g.arc(p[0], p[1], 3.2, 0, Math.PI * 2); g.fill();
    });
    g.restore();
    DP.face(g, 592, 461, 1.45, { cheekColor: 'rgba(255,150,130,0.6)' });
  }

  function drawSmall(g) {
    var p = smallLine.path2d();
    strokeTube(g, p, 21, C.small, C.smallLine, 3);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = C.smallIn;
    g.lineWidth = 7;
    g.stroke(p);
  }

  function drawLarge(g) {
    var p = largeLine.path2d();
    strokeTube(g, p, 40, C.large, C.largeLine, 3.5);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = C.largeIn;
    g.lineWidth = 14;
    g.stroke(p);
    // ふくらみ（やわらかいくぼみ線）
    g.strokeStyle = 'rgba(156,125,210,0.35)';
    g.lineWidth = 2.5;
    var L = largeLine.length;
    for (var s = 34; s < L - 20; s += 38) {
      var a = largeLine.at(s);
      var nx = Math.cos(a.ang + Math.PI / 2), ny = Math.sin(a.ang + Math.PI / 2);
      g.beginPath();
      g.moveTo(a.x + nx * 19, a.y + ny * 19); g.lineTo(a.x + nx * 12, a.y + ny * 12);
      g.moveTo(a.x - nx * 19, a.y - ny * 19); g.lineTo(a.x - nx * 12, a.y - ny * 12);
      g.stroke();
    }
  }

  function drawOshiri(g) {
    var cx = OSHIRI_C.x, cy = OSHIRI_C.y;
    var parts = [
      function (e) { g.beginPath(); g.arc(cx - 14.5, cy + 2, 17 + e, 0, Math.PI * 2); g.fill(); },
      function (e) { g.beginPath(); g.arc(cx + 14.5, cy + 2, 17 + e, 0, Math.PI * 2); g.fill(); },
      function (e) { g.fill(DP.roundRectPath(cx - 20 - e, cy - 19 - e, 40 + e * 2, 24 + e * 2, 9 + e)); }
    ];
    g.fillStyle = C.oshiriLine;
    parts.forEach(function (f) { f(3.5); });
    g.fillStyle = C.oshiri;
    parts.forEach(function (f) { f(0); });
    // われめ
    g.strokeStyle = C.oshiriLine;
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx, cy - 4); g.quadraticCurveTo(cx - 1.5, cy + 8, cx, cy + 16);
    g.stroke();
    // ほっぺ
    g.fillStyle = 'rgba(255,140,150,0.45)';
    g.beginPath();
    g.ellipse(cx - 17, cy + 5, 6, 4, 0, 0, Math.PI * 2);
    g.ellipse(cx + 17, cy + 5, 6, 4, 0, 0, Math.PI * 2);
    g.fill();
    gloss(g, cx - 20, cy - 8, 5, 2.6, -0.6, 0.6);
    gloss(g, cx + 9, cy - 9, 4, 2.2, -0.4, 0.5);
  }

  // ------------------------------------------------------------
  // ピース表
  //   kind: 'tube'＝食べ物の通り道 / 'helper'＝助っ人
  //   z   : はまったあとの重なり順（小さいほど下）
  // ------------------------------------------------------------
  DP.PIECES = [
    { id: 'eso', kind: 'tube', z: 1, draw: drawEso },
    { id: 'small', kind: 'tube', z: 2, draw: drawSmall },
    { id: 'panc', kind: 'helper', z: 3, draw: drawPanc },
    { id: 'large', kind: 'tube', z: 4, draw: drawLarge },
    { id: 'liver', kind: 'helper', z: 5, draw: drawLiver },
    { id: 'stomach', kind: 'tube', z: 6, draw: drawStomach },
    { id: 'gall', kind: 'helper', z: 7, draw: drawGall },
    { id: 'oshiri', kind: 'tube', z: 8, draw: drawOshiri },
    { id: 'mouth', kind: 'tube', z: 9, draw: drawMouth },
    { id: 'saliva', kind: 'helper', z: 10, draw: drawSaliva }
  ];
  /** 食べ物が通る順番 */
  DP.TUBE_ORDER = ['mouth', 'eso', 'stomach', 'small', 'large', 'oshiri'];

  DP.ROUTE = {
    mouth: MOUTH_C,
    oshiri: OSHIRI_C,
    eso: esoLine,
    stomach: stomachFood,
    small: smallLine,
    large: largeFood,
    duoS: DUO_S,
    tunnelA: TUNNEL_A,
    tunnelB: TUNNEL_B,
    // 助っ人のしずくの出どころ・行き先
    salivaFrom: { x: 652, y: 196 }, salivaTo: { x: 622, y: 196 },
    liverFrom: { x: 522, y: 408 }, liverTo: { x: 512, y: 440 },
    gallFrom: { x: 536, y: 444 }, gallTo: { x: 551, y: 468 },
    pancFrom: { x: 572, y: 462 }, pancTo: { x: 552, y: 470 }
  };
})(window.DP);
