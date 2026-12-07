/* せかいのたてもの — BRIEF8 やさしいモード（2歳の弟向け）
 *
 * - レベル表示の長押し（0.8秒）で切り替え（js/levels.js）。やさしいモードの間、レベル表示はピンクの「やさしい」になる。もう一度長押しで通常に戻る。
 * - 吸い付きの範囲（離してはまる距離・引き寄せ・持ったまま吸い付く距離）を通常の 2.75 倍にする（js/game.js の reach()）。
 * - 持っているピースが正しいスロットに近づく（離せばはまる範囲に入る）と、正しいスロットが黄色く光る。
 * - 自動ヒント（BRIEF5R）はレベルにかかわらず序盤と同じ（毎周）。
 */
(function (LM) {
  'use strict';
  var amt = 0, last = null;
  LM.on('update', function (dt) {
    var near = LM.cfg.easy && LM.state.drag && LM.nearTarget === LM.state.drag.p ? LM.state.drag.p : null;
    if (near) last = near;
    amt += ((near ? 1 : 0) - amt) * Math.min(1, dt * 10);
    if (!near && amt < 0.02) last = null;
  });
  LM.easyGlowing = function () { return amt > 0.5 && last ? last.id : null; };
  var prev = LM.beforePieces;
  LM.beforePieces = function (ctx) {
    if (prev) prev(ctx);
    if (!last || amt < 0.02 || !last.spr) return;
    var a = amt * (0.8 + 0.2 * Math.sin(LM.state.t * 8));
    LM.drawSprite(last.spr.glowY, last, last.sx, last.sy, 1, 1, 0, a);
    LM.drawSprite(last.spr.glowY, last, last.sx, last.sy, 1, 1, 0, a * 0.7);
  };
})(window.LM);
