/* せかいのたてもの — BRIEF5／5R ヒント
 *
 * BRIEF5：ピースを持っている間、同じ地域（大陸）のほかの建物の小さなアイコンを、持っているピースの上に出す
 *         （都道府県版の「周囲の県アイコン」に相当）。地域はヨーロッパ／アジア／アフリカ／北アメリカ／オセアニア（太平洋）。
 *         同じ地域にほかの建物が無いピース（ピラミッド・自由の女神）は、アイコンを出さない。
 * BRIEF5R：しばらく（12秒）置けないでいると、トレイの左から順に 1.5 秒ずつ、ピースとその正しいスロットが黄色く光る。
 *         1周（トレイの数 × 1.5 秒）＋ひと休み 3 秒をくり返す。
 *         序盤（L1〜33・やさしいモード）は毎周、中盤（L34〜66）は2周目から、終盤（L67〜99）は3周目だけ光る。
 *         ピースがはまったら最初から数え直す。持っている間は光らせない。
 * どちらも常にオンのヒントで、BRIEF3 の軸「隣の建物の光」（js/levels.js）とは別のしくみ。
 */
(function (LM) {
  'use strict';
  var WAIT = 12, STEP = 1.5, REST = 3;

  // ---- BRIEF5：同じ地域のアイコン ----
  LM.regionMates = function (p) {
    var r = LM.REGION[p.id];
    return LM.pieces.filter(function (q) { return q !== p && LM.REGION[q.id] === r; });
  };
  var iconsA = 0;
  LM.afterDrag = function (ctx) {
    var d = LM.state.drag;
    var t = LM.state.t;
    if (!d) { iconsA = 0; return; }
    var p = d.p, mates = LM.regionMates(p);
    if (!mates.length) return;
    iconsA = Math.min(1, iconsA + 0.08);
    var S = 104, gap = 24, n = mates.length;
    var rowW = n * S + (n - 1) * gap + 40;
    var cx = LM.clamp(p.x + p.w / 2, rowW / 2 + 20, LM.W - rowW / 2 - 20);
    var top = p.y - S - 62;
    if (top < LM.BAND_H + 10) top = p.y + p.h + 30; // 上に入らないときは下に
    ctx.save();
    ctx.globalAlpha = 0.92 * iconsA;
    ctx.fillStyle = '#ffffff';
    LM.roundRect(ctx, cx - rowW / 2, top - 16, rowW, S + 32, 30);
    ctx.fill();
    ctx.strokeStyle = '#d7e3ec'; ctx.lineWidth = 4; ctx.stroke();
    ctx.globalAlpha = iconsA;
    mates.forEach(function (q, i) {
      if (!q.spr) return;
      var s = S / Math.max(q.w, q.h);
      var ix = cx - rowW / 2 + 20 + i * (S + gap) + S / 2, iy = top + S / 2;
      var bob = Math.sin(t * 3 + i) * 3;
      ctx.save();
      ctx.translate(ix, iy + bob);
      ctx.scale(s, s);
      ctx.drawImage(q.spr.color, -q.w / 2 - LM.PAD, -q.h / 2 - LM.PAD, q.spr.w, q.spr.h);
      ctx.restore();
    });
    ctx.restore();
  };
  LM.iconsShown = function () {
    var d = LM.state.drag;
    return d ? LM.regionMates(d.p).map(function (q) { return q.id; }) : [];
  };

  // ---- BRIEF5R：自動ヒント ----
  var stuckFrom = 0;          // 最後にはまった（または始まった）時刻
  var lit = null;             // いま光っているピース
  var litLap = 0;
  LM.hintLog = [];            // 検証用：{ lap, id, stage }
  LM.on('newgame', function () { stuckFrom = LM.state.t; });
  LM.on('placed', function () { stuckFrom = LM.state.t; });
  function lapVisible(lap, stage) {
    if (stage === 'early') return true;
    if (stage === 'mid') return lap >= 2;
    return lap === 3;
  }
  LM.on('update', function () {
    var st = LM.state, t = st.t;
    var prev = lit;
    lit = null;
    if (st.finale || st.drag || (LM.levelPanel && LM.levelPanel.isOpen())) return;
    var tray = st.pads.filter(function (p) { return p && p.state === 'tray' && t > p.appearT + 0.4; });
    if (!tray.length) return;
    var u = t - stuckFrom - WAIT;
    if (u < 0) return;
    var lapLen = tray.length * STEP + REST;
    var lap = Math.floor(u / lapLen) + 1, k = Math.floor((u % lapLen) / STEP);
    if (k >= tray.length) return; // ひと休み
    var stage = LM.stage();
    if (!lapVisible(lap, stage)) return;
    lit = tray[k];
    litLap = lap;
    if (lit !== prev) {
      LM.hintLog.push({ lap: lap, id: lit.id, stage: stage, t: Math.round((t - stuckFrom) * 10) / 10 });
      if (LM.hintLog.length > 200) LM.hintLog.shift();
      LM.emit('hint', lit.id);
    }
  });
  LM.hintLit = function () { return lit ? lit.id : null; };
  function glowAt(ctx, p, x, y, a) {
    if (!p.spr || !p.spr.glowY) return;
    LM.drawSprite(p.spr.glowY, p, x, y, 1, 1, 0, a);
    LM.drawSprite(p.spr.glowY, p, x, y, 1, 1, 0, a * 0.6);
  }
  var prevBefore = LM.beforePieces;
  LM.beforePieces = function (ctx) {
    if (prevBefore) prevBefore(ctx);
    if (!lit) return;
    var a = 0.75 + 0.25 * Math.sin(LM.state.t * 6);
    glowAt(ctx, lit, lit.sx, lit.sy, a);
  };
  var prevTray = LM.beforeTray;
  LM.beforeTray = function (ctx) {
    if (prevTray) prevTray(ctx);
    if (!lit) return;
    var a = 0.75 + 0.25 * Math.sin(LM.state.t * 6);
    glowAt(ctx, lit, lit.x, lit.y, a);
  };
})(window.LM);
