/* せかいのたてもの — BRIEF6 ひらがな表示
 *
 * - ピースを持つ・はめると、画面上の帯に建物の名前だけを大きく出す。次のピースを持つまで残る。
 * - 表記は BRIEF2 の台詞表の名前（読点＝読み上げの間 を取っただけ）。例：エッフェルとう／じゆうのめがみ／ばんりのちょうじょう。
 * - 初期は ON。大人が ON/OFF できる小さなボタンを帯の右上に1つ（「あ」の絵。OFF は斜線）。設定は端末に保存。
 */
(function (LM) {
  'use strict';
  var FONT = "'Hiragino Maru Gothic ProN','Hiragino Sans','Noto Sans CJK JP','IPAGothic',sans-serif";
  var on = true;
  try { on = localStorage.getItem('lm.kana') !== '0'; } catch (e) { /* なにもしない */ }
  var cur = null; // { id, t0, placedT }
  LM.on('hold', function (id) { cur = { id: id, t0: LM.state.t, placedT: -9 }; });
  LM.on('placed', function (id) {
    if (cur && cur.id === id) cur.placedT = LM.state.t;
    else cur = { id: id, t0: LM.state.t, placedT: LM.state.t };
  });
  LM.on('newgame', function () { cur = null; });
  LM.kanaShown = function () { return on && cur ? LM.displayName(cur.id) : ''; };
  LM.kanaIsOn = function () { return on; };
  LM.setKana = function (v) {
    on = !!v;
    try { localStorage.setItem('lm.kana', on ? '1' : '0'); } catch (e) { /* なにもしない */ }
  };

  var BTN = { x: LM.W - 420, y: 60, r: 40 };
  LM.kanaButton = BTN;
  LM.addUi({
    hit: function (x, y) { return Math.hypot(x - BTN.x, y - BTN.y) < BTN.r + 8; },
    down: function () {},
    up: function (e, x, y) { if (Math.hypot(x - BTN.x, y - BTN.y) < BTN.r + 30) LM.setKana(!on); }
  });

  LM.overlays.unshift(function (ctx) {
    // 名前の帯
    if (on && cur) {
      var t = LM.state.t, name = LM.displayName(cur.id);
      var a = Math.min(1, (t - cur.t0) / 0.18);
      var pop = 1 + 0.12 * Math.max(0, 1 - (t - cur.t0) / 0.25);
      var pu = (t - cur.placedT) / 0.6;
      if (pu >= 0 && pu < 1) pop *= 1 + Math.sin(pu * Math.PI) * 0.1;
      var p = LM.byId[cur.id];
      ctx.save();
      ctx.translate(LM.W / 2 - 120, LM.BAND_H / 2 + 2);
      ctx.scale(pop, pop);
      ctx.globalAlpha = a;
      ctx.font = 'bold 82px ' + FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var w = ctx.measureText(name).width + 110;
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      LM.roundRect(ctx, -w / 2, -54, w, 108, 54); ctx.fill();
      ctx.strokeStyle = p ? p.pc.color : '#dddddd'; ctx.lineWidth = 6; ctx.stroke();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10;
      ctx.strokeText(name, 0, 4);
      ctx.fillStyle = '#3d4654';
      ctx.fillText(name, 0, 4);
      ctx.restore();
    }
    // 大人用の ON/OFF ボタン（「あ」の絵）
    ctx.save();
    ctx.translate(BTN.x, BTN.y);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, BTN.r, 0, 7); ctx.fill();
    ctx.fillStyle = '#7d8b99';
    ctx.font = 'bold 40px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('あ', 0, 2);
    if (!on) {
      ctx.strokeStyle = '#7d8b99'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-26, -26); ctx.lineTo(26, 26); ctx.stroke();
    }
    ctx.restore();
  });
})(window.LM);
