/* いきのたび — ピース（呼吸器）の形と、空気が通る道すじ
 *
 * すべてワールド座標（1200x800）で「はまった位置」のまま描いてある。
 * 正面から見た体なので、むかって左＝本人の右。
 *   lungR＝本人の右の肺（むかって左。大きめで3つに分かれる）
 *   lungL＝本人の左の肺（むかって右。心臓のぶんだけ内側がへこんでいる）
 * 空気の順番：はな・くち → 気管 → 気管支 → 左右の肺。横隔膜は肺の下のドーム。
 */
(function (RP) {
  'use strict';
  var spline = RP.spline, Poly = RP.Poly;
  var fillShape = RP.fillShape;

  var C = {
    nose: '#ffc4a8', noseLine: '#ee9a7c', noseHole: '#e09a82',
    mouthLip: '#f47c93', mouthIn: '#b93a57', tongue: '#ff9db0',
    trachea: '#a5dcf5', tracheaLine: '#5fb3d9', tracheaRing: '#6dbfe3', tracheaHi: '#e2f5fd',
    bronchi: '#86d9c9', bronchiLine: '#4fb3a0', bronchiHi: '#c9f2ea',
    lung: '#ffb1c5', lungLine: '#e97896', lungIn: '#ffcbd8', lungDot: '#ffdbe4', lungFold: '#f08fa9',
    dia: '#c9b6f4', diaLine: '#9a83d9', diaHi: '#e6dcfc'
  };
  RP.C = C;

  // ------------------------------------------------------------
  // 空気の道すじ（体の座標）
  // ------------------------------------------------------------
  var AIR = {
    nostril: [{ x: 591, y: 174 }, { x: 609, y: 174 }],
    mouth: { x: 600, y: 212 },
    throat: { x: 600, y: 246 },   // 気管の入口
    carina: { x: 600, y: 346 },   // 気管のおわり＝気管支の分かれ目
    // 気管支の枝（分かれ目 → 太い枝 → 細い枝の先）。先は肺の中
    twigs: {
      lungR: [
        [[600, 346], [578, 364], [556, 382], [526, 370], [508, 366]],
        [[600, 346], [570, 370], [546, 392], [520, 410], [504, 418]],
        [[600, 346], [572, 368], [548, 390], [544, 416], [538, 436]]
      ],
      lungL: [
        [[600, 346], [622, 364], [644, 382], [674, 370], [692, 366]],
        [[600, 346], [630, 370], [654, 392], [666, 416], [674, 436]]
      ]
    }
  };
  RP.AIR = AIR;

  // ------------------------------------------------------------
  // 形
  // ------------------------------------------------------------
  var noseShape = new Path2D(
    'M 600 141 C 608 141 612 149 615 158 C 619 166 626 170 626 176 ' +
    'C 626 183 617 184 610 182 C 606 181 603 181 600 181 ' +
    'C 597 181 594 181 590 182 C 583 184 574 183 574 176 ' +
    'C 574 170 581 166 585 158 C 588 149 592 141 600 141 Z');

  var mouthShape = new Path2D('M 558 194 Q 600 205 642 194 C 647 242 553 242 558 194 Z');

  // 本人の右の肺（むかって左）：ふっくら大きい
  var lungRShape = new Path2D(
    'M 552 292 C 536 284 514 296 500 326 C 480 368 466 430 468 500 ' +
    'C 468 528 478 544 494 542 C 524 536 556 522 580 510 ' +
    'C 590 504 592 492 590 478 C 586 430 588 380 584 330 ' +
    'C 582 306 570 294 552 292 Z');

  // 本人の左の肺（むかって右）：内側の下に心臓のためのへこみがある
  var lungLShape = new Path2D(
    'M 648 292 C 664 284 686 296 700 326 C 720 368 734 430 732 500 ' +
    'C 732 528 722 544 706 542 C 684 538 664 530 642 518 ' +
    'C 628 511 624 499 634 490 C 656 474 664 448 650 426 ' +
    'C 638 408 616 402 614 374 C 612 352 614 332 616 326 ' +
    'C 618 306 630 294 648 292 Z');
  RP.LUNG_SHAPE = { lungR: lungRShape, lungL: lungLShape };

  /** 肺がふくらむときの支点（気管支が入るところ） */
  RP.HILUM = { lungR: { x: 586, y: 372 }, lungL: { x: 614, y: 372 } };

  /** 心臓のへこみに見える、ふくのハートもよう（ピースではない） */
  RP.HEART = { x: 623, y: 458, r: 21 };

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

  function drawNose(g) {
    fillShape(g, noseShape, C.nose, C.noseLine, 3);
    g.fillStyle = C.noseHole;
    g.beginPath(); g.ellipse(591, 174.5, 3.8, 2.7, -0.2, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(609, 174.5, 3.8, 2.7, 0.2, 0, Math.PI * 2); g.fill();
    gloss(g, 595, 154, 3.2, 6.5, 0.2, 0.6);
  }

  function drawMouth(g) {
    fillShape(g, mouthShape, C.mouthIn, C.mouthLip, 5.5);
    g.save();
    g.clip(mouthShape);
    g.fillStyle = C.tongue;
    g.beginPath(); g.ellipse(600, 233, 25, 12, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    g.fill(RP.roundRectPath(580, 188, 40, 13, 5)); // まえば
    g.restore();
    gloss(g, 574, 195, 6, 2.2, 0.2, 0.5);
  }

  function drawTrachea(g) {
    var body = RP.roundRectPath(583, 242, 34, 100, 11);
    var collar = RP.roundRectPath(577, 236, 46, 24, 11);
    g.lineJoin = 'round';
    g.strokeStyle = C.tracheaLine;
    g.lineWidth = 6;
    g.stroke(body); g.stroke(collar);
    g.fillStyle = C.trachea;
    g.fill(body); g.fill(collar);
    // じゃばらの輪
    g.save();
    g.clip(body);
    g.strokeStyle = C.tracheaRing;
    g.lineWidth = 3.6;
    g.lineCap = 'round';
    for (var y = 272; y <= 330; y += 14.5) {
      g.beginPath();
      g.moveTo(581, y);
      g.quadraticCurveTo(600, y + 6, 619, y);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = C.tracheaHi;
    g.globalAlpha = 0.75;
    g.lineWidth = 4.5;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(590.5, 264); g.lineTo(590.5, 332); g.stroke();
    g.beginPath(); g.moveTo(585, 244.5); g.lineTo(600, 244.5); g.stroke();
    g.globalAlpha = 1;
  }

  // 気管支：さかさまの木。太い枝2本と、細い枝（本人の右に3本・左に2本）
  var BR_STEM = [[600, 334], [600, 348]];
  var BR_MAIN = [
    [[600, 346], [578, 364], [556, 382], [546, 392]],
    [[600, 346], [622, 364], [644, 382], [654, 392]]
  ];
  var BR_TWIG = [
    [[556, 382], [526, 370], [508, 366]],
    [[546, 392], [520, 410], [504, 418]],
    [[548, 390], [544, 416], [538, 436]],
    [[644, 382], [674, 370], [692, 366]],
    [[654, 392], [666, 416], [674, 436]]
  ];
  function polyPath(pts) { return new Poly(spline(pts, 2)).path2d(); }
  var brStem = polyPath(BR_STEM), brMain = BR_MAIN.map(polyPath), brTwig = BR_TWIG.map(polyPath);

  function drawBronchi(g) {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    function pass(color, extra) {
      g.strokeStyle = color;
      g.lineWidth = 15 + extra;
      brTwig.forEach(function (p) { g.stroke(p); });
      g.lineWidth = 23 + extra;
      brMain.forEach(function (p) { g.stroke(p); });
      g.lineWidth = 28 + extra;
      g.lineCap = 'butt';
      g.stroke(brStem);
      g.lineCap = 'round';
    }
    pass(C.bronchiLine, 6);
    pass(C.bronchi, 0);
    // つや
    g.strokeStyle = C.bronchiHi;
    g.globalAlpha = 0.8;
    g.lineWidth = 4;
    g.stroke(polyPath([[594, 352], [576, 366], [560, 379]]));
    g.stroke(polyPath([[610, 350], [626, 362], [640, 374]]));
    g.globalAlpha = 1;
    // 枝の先のまるいつぼみ
    [[508, 366], [504, 418], [538, 436], [692, 366], [674, 436]].forEach(function (q) {
      g.fillStyle = C.bronchiHi;
      g.globalAlpha = 0.85;
      g.beginPath(); g.arc(q[0], q[1], 3.2, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1;
    });
  }

  function drawLung(g, id) {
    var right = id === 'lungR';
    var shape = right ? lungRShape : lungLShape;
    fillShape(g, shape, C.lung, C.lungLine, 3.5);
    g.save();
    g.clip(shape);
    // 内側の明るいところ
    g.fillStyle = C.lungIn;
    g.beginPath();
    if (right) g.ellipse(522, 430, 40, 96, 0.12, 0, Math.PI * 2);
    else g.ellipse(684, 420, 34, 92, -0.12, 0, Math.PI * 2);
    g.fill();
    // 空気のつぶつぶ（水玉）
    g.fillStyle = C.lungDot;
    var dots = right
      ? [[508, 352, 7], [536, 328, 5], [492, 400, 6], [560, 420, 5], [498, 452, 5], [566, 470, 6], [486, 508, 6], [556, 506, 4], [534, 392, 4]]
      : [[690, 350, 7], [664, 326, 5], [708, 400, 6], [648, 398, 4], [702, 452, 5], [716, 506, 6], [680, 392, 4], [674, 516, 4]];
    dots.forEach(function (d) { g.beginPath(); g.arc(d[0], d[1], d[2], 0, Math.PI * 2); g.fill(); });
    // 分かれ目（本人の右は2本＝3つ、左は1本＝2つ）
    g.strokeStyle = C.lungFold;
    g.globalAlpha = 0.7;
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    if (right) {
      g.moveTo(480, 386); g.quadraticCurveTo(530, 372, 580, 392);
      g.moveTo(472, 452); g.quadraticCurveTo(520, 430, 584, 446);
    } else {
      g.moveTo(724, 404); g.quadraticCurveTo(686, 400, 654, 432);
    }
    g.stroke();
    g.restore();
    if (right) {
      gloss(g, 506, 330, 8, 17, 0.5, 0.5);
      RP.face(g, 528, 484, 1.75, { cheekColor: 'rgba(255,110,130,0.5)' });
    } else {
      gloss(g, 694, 330, 8, 17, -0.5, 0.5);
      RP.face(g, 692, 480, 1.75, { cheekColor: 'rgba(255,110,130,0.5)' });
    }
  }

  // ------------------------------------------------------------
  // 横隔膜：肺の下のドーム。vol（0=吐ききった・1=深く吸った）で下がって平らになる
  // ------------------------------------------------------------
  var DIA = { xl: 458, xr: 742, yEnd: 563, peak: 511, drop: 22, tc: 36, te: 18 };
  RP.DIA = DIA;
  RP.diaPeakY = function (vol) { return DIA.peak + DIA.drop * vol; };

  function diaPath(vol) {
    var yE = DIA.yEnd + 3 * vol;
    var top = RP.diaPeakY(vol), bot = top + DIA.tc;
    var yT = yE - DIA.te / 2, yB = yE + DIA.te / 2;
    // 3次ベジェの t=0.5 が頂点を通るように制御点を決める
    var cT = (8 * top - 2 * yT) / 6, cB = (8 * bot - 2 * yB) / 6;
    var p = new Path2D();
    p.moveTo(DIA.xl, yT);
    p.bezierCurveTo(DIA.xl + 74, cT, DIA.xr - 74, cT, DIA.xr, yT);
    p.arc(DIA.xr, yE, DIA.te / 2, -Math.PI / 2, Math.PI / 2);
    p.bezierCurveTo(DIA.xr - 74, cB, DIA.xl + 74, cB, DIA.xl, yB);
    p.arc(DIA.xl, yE, DIA.te / 2, Math.PI / 2, Math.PI * 1.5);
    p.closePath();
    return { path: p, top: top, bot: bot, cT: cT, yT: yT };
  }

  RP.drawDiaphragm = function (g, vol, happy) {
    var d = diaPath(vol || 0);
    fillShape(g, d.path, C.dia, C.diaLine, 3);
    g.save();
    g.clip(d.path);
    g.strokeStyle = C.diaHi;
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(DIA.xl + 16, d.yT + 6);
    g.bezierCurveTo(DIA.xl + 80, d.cT + 7, DIA.xr - 80, d.cT + 7, DIA.xr - 16, d.yT + 6);
    g.stroke();
    g.restore();
    RP.face(g, 600, d.top + DIA.tc * 0.5 + 1, 1.35, { happy: !!happy, eye: '#4b3a78', cheekColor: 'rgba(255,130,170,0.55)' });
  };

  // ------------------------------------------------------------
  // ピース表（z は重なり順。frame は一緒に動く体の部分）
  // ------------------------------------------------------------
  RP.PIECES = [
    { id: 'lungR', z: 1, frame: 'torso', draw: function (g) { drawLung(g, 'lungR'); } },
    { id: 'lungL', z: 2, frame: 'torso', draw: function (g) { drawLung(g, 'lungL'); } },
    { id: 'dia', z: 3, frame: 'torso', draw: function (g) { RP.drawDiaphragm(g, 0, false); } },
    { id: 'trachea', z: 4, frame: 'torso', draw: drawTrachea },
    { id: 'bronchi', z: 5, frame: 'torso', draw: drawBronchi },
    { id: 'mouth', z: 6, frame: 'head', draw: drawMouth },
    { id: 'nose', z: 7, frame: 'head', draw: drawNose }
  ];
})(window.RP);
