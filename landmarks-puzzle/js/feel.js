/* せかいのたてもの — BRIEF7 吸着の気持ちよさ
 *
 * - はまる瞬間：木のカチッという実録のスナップ音（sound/snap.mp3。無ければ無音で、仕組みだけ動く）
 * - 吸い付き：近づくと少しずつ引き寄せられ（js/game.js）、最後はスッと加速してはまる
 * - 小さなフラッシュ：白く光る＋光の輪が広がる
 * - はまった建物が少し喜ぶ：ぴょんと伸び縮みしたあと、建物ごとの動き
 *   エッフェル塔＝キラキラ光る（夜のシャンパンフラッシュのように）／東京タワー＝てっぺんが光る／ピラミッド＝砂がふわっと舞う／
 *   自由の女神＝たいまつの炎がぱっと光る／ビッグベン＝鐘のように左右にゆれる／ピサの斜塔＝まっすぐ起き上がって、またかたむく／
 *   オペラハウス＝音符がふわふわ出る／タージ・マハル＝丸屋根のまわりがキラキラ／サグラダ・ファミリア＝塔のてっぺんがキラッ／
 *   万里の長城＝横にのびのび／モアイ像＝うなずく
 */
(function (LM) {
  'use strict';
  LM.SNAP = { file: 'snap.mp3', sound: '木のカチッという音（実録）', credit: '' };
  LM.Sound.extraPreload = LM.Sound.extraPreload.concat(['sound/' + LM.SNAP.file]);
  LM.on('snap', function () { LM.Sound.play('snap', 'sound/' + LM.SNAP.file, 'snap', null, { maxMs: 2000 }); });

  // 建物ごとの動き：u = 0..1（はまってから 0.9 秒）。回転（ラジアン）を返す
  var SWING = {
    bigben: function (u) { return Math.sin(u * Math.PI * 4) * (1 - u) * 0.09; },
    pisa: function (u) { return -Math.sin(Math.min(1, u * 1.6) * Math.PI) * 0.16; }, // 起き上がって、またかたむく
    moai: function (u) { return Math.sin(u * Math.PI * 3) * (1 - u) * 0.07; },
    liberty: function (u) { return Math.sin(u * Math.PI * 2) * (1 - u) * 0.03; }
  };
  LM.joyExtra = function (p, u) { return SWING[p.id] ? SWING[p.id](u) : 0; };
  // 万里の長城は横にのびのび（伸び縮みを横向きに）
  LM.joyHorizontal = function (p) { return p.id === 'greatwall' || p.id === 'opera'; };

  var notes = []; // オペラハウスの音符
  function spark(x, y, colors, n, sp) {
    for (var i = 0; i < n; i++) {
      var a = LM.rand(0, Math.PI * 2), v = LM.rand(0.3, 1) * sp;
      LM.state.fx.push({ kind: 'spark', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: LM.rand(0.45, 0.8), t0: LM.state.t,
        r: LM.rand(6, 11), c: colors[i % colors.length] });
    }
  }
  function top(p) { return [p.sx + p.w / 2, p.sy + 10]; }
  var SPECIAL = {
    eiffel: function (p) { p.pc.lights.forEach(function (l, i) { setTimeout(function () { spark(l[0], l[1] + LM.MAP_Y, ['#fff6c0', '#ffffff'], 3, 90); }, i * 70); }); },
    tokyotower: function (p) { var t = top(p); spark(t[0], t[1], ['#ffffff', '#ffd0c8'], 10, 160); },
    pyramid: function (p) {
      for (var i = 0; i < 12; i++) {
        LM.state.fx.push({ kind: 'spark', x: p.sx + LM.rand(10, p.w - 10), y: p.sy + p.h - 6, vx: LM.rand(-80, 80), vy: LM.rand(-160, -60), life: LM.rand(0.5, 0.9), t0: LM.state.t, r: LM.rand(6, 10), c: i % 2 ? '#f3dca0' : '#e8c77a' });
      }
    },
    liberty: function (p) { spark(p.sx + 18, p.sy + 14, ['#ffd75e', '#ffb13b', '#ffffff'], 12, 150); },
    opera: function (p) {
      for (var i = 0; i < 4; i++) notes.push({ x: p.sx + p.w * (0.25 + i * 0.17), y: p.sy + 20, t0: LM.state.t + i * 0.15, dir: i % 2 ? 1 : -1, c: ['#6aa8e8', '#f08cb8', '#7cc87a', '#f2b04a'][i] });
    },
    taj: function (p) { var c = [p.sx + p.w / 2, p.sy + p.h * 0.3]; spark(c[0], c[1], ['#ffffff', '#cfe9ff', '#ffe9a8'], 14, 200); },
    sagrada: function (p) { [0.18, 0.4, 0.6, 0.82].forEach(function (f, i) { setTimeout(function () { spark(p.sx + p.w * f, p.sy + 30 + (i % 2 ? 0 : 40), ['#ffe27a', '#ffffff'], 5, 110); }, i * 90); }); },
    greatwall: function (p) { spark(p.sx + p.w / 2, p.sy + 20, ['#ffe27a', '#ffffff', '#cdb38f'], 10, 220); },
    bigben: function (p) { var t = top(p); spark(t[0], t[1] + 90, ['#ffe27a', '#ffffff'], 8, 150); },
    pisa: function () {},
    moai: function () {}
  };
  LM.on('placed', function (id) {
    var p = LM.byId[id];
    if (SPECIAL[id]) SPECIAL[id](p);
    rings.push({ x: p.sx + p.w / 2, y: p.sy + p.h / 2, R: Math.max(p.w, p.h) * 0.6, t0: LM.state.t });
  });
  LM.on('tapPlaced', function (id) { var p = LM.byId[id]; if (SPECIAL[id]) SPECIAL[id](p); });

  var rings = [];
  LM.on('update', function () {
    var t = LM.state.t;
    for (var i = rings.length - 1; i >= 0; i--) if (t - rings[i].t0 > 0.5) rings.splice(i, 1);
    for (var j = notes.length - 1; j >= 0; j--) if (t - notes[j].t0 > 1.6) notes.splice(j, 1);
  });
  var prevDrag = LM.beforeDrag;
  LM.beforeDrag = function (ctx) {
    if (prevDrag) prevDrag(ctx);
    var t = LM.state.t;
    rings.forEach(function (r) {
      var u = (t - r.t0) / 0.5;
      if (u < 0) return;
      ctx.save();
      ctx.globalAlpha = 0.8 * (1 - u);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 14 * (1 - u) + 2;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.R * (0.5 + 0.7 * u), 0, 7); ctx.stroke();
      ctx.restore();
    });
    notes.forEach(function (n) {
      var u = (t - n.t0) / 1.6;
      if (u < 0) return;
      var x = n.x + Math.sin(u * Math.PI * 3) * 18 * n.dir, y = n.y - u * 150;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - u) * 2);
      ctx.translate(x, y);
      ctx.fillStyle = n.c; ctx.strokeStyle = n.c; ctx.lineWidth = 5; ctx.lineCap = 'round';
      // 八分音符の形（文字ではなく図形）
      ctx.beginPath(); ctx.ellipse(-8, 14, 11, 8, -0.4, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(2, 12); ctx.lineTo(2, -22); ctx.quadraticCurveTo(10, -10, 20, -12); ctx.stroke();
      ctx.restore();
    });
  };
})(window.LM);
