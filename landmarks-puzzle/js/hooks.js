/* せかいのたてもの — BRIEF4 音のフック（はまった建物をタップすると、その建物・国に結びついた本物の音）
 *
 * - 実録音だけを使う（合成音は使わない）。CC0 を優先、CC-BY はクレジットを表示（大人用のレベル小窓の下に小さく全件）。
 * - ファイルは landmarks-puzzle/sound/ に置く。無いピースは無音（タップすると建物が喜ぶ動きだけ）。
 * - 対応表と、素材の状況は landmarks-puzzle/BRIEF4_TABLE.md。
 * - 音声 ON/OFF ボタンで止まる。レベルとは連動しない（全レベル一律）。
 */
(function (LM) {
  'use strict';
  var DIR = 'sound/';
  // credit：CC-BY など表示が必要な素材のクレジット（CC0 は空でよい）
  LM.HOOKS = {
    eiffel: { file: 'hook_eiffel.mp3', sound: 'アコーディオン（パリの街角の音楽）', credit: '' },
    tokyotower: { file: 'hook_tokyotower.mp3', sound: '東京の電車が走る音', credit: '' },
    pyramid: { file: 'hook_pyramid.mp3', sound: '砂漠の風', credit: '' },
    liberty: { file: 'hook_liberty.mp3', sound: 'ニューヨーク港の船の汽笛', credit: '' },
    bigben: { file: 'hook_bigben.mp3', sound: 'ビッグベンの鐘', credit: '' },
    pisa: { file: 'hook_pisa.mp3', sound: 'マンドリン（イタリアの楽器）', credit: '' },
    opera: { file: 'hook_opera.mp3', sound: 'オーケストラ', credit: '' },
    taj: { file: 'hook_taj.mp3', sound: 'インドクジャクの鳴き声', credit: '' },
    sagrada: { file: 'hook_sagrada.mp3', sound: 'トンカチの音（まだ工事中）', credit: '' },
    greatwall: { file: 'hook_greatwall.mp3', sound: '銅鑼（どら）', credit: '' },
    moai: { file: 'hook_moai.mp3', sound: '波の音', credit: '' }
  };
  LM.hookUrl = function (id) { return DIR + LM.HOOKS[id].file; };
  LM.Sound.extraPreload = LM.Sound.extraPreload.concat(Object.keys(LM.HOOKS).map(LM.hookUrl));

  LM.on('tapPlaced', function (id) {
    if (!LM.HOOKS[id]) return;
    LM.Sound.play('hook', LM.hookUrl(id), 'hook', null, { maxMs: 12000 });
  });
  // 新しいゲームや、次のピースを持ったときは、鳴っているフックを止める（声を優先）
  LM.on('hold', function () { LM.Sound.stop('hook'); });
  LM.on('replay', function () { LM.Sound.stop('hook'); });

  /** 表示が必要なクレジット（CC-BY など）の一覧。大人用の小窓に出す */
  LM.credits = function () {
    var out = [];
    Object.keys(LM.HOOKS).forEach(function (id) { if (LM.HOOKS[id].credit) out.push(LM.HOOKS[id].credit); });
    if (LM.SNAP && LM.SNAP.credit) out.push(LM.SNAP.credit);
    return out;
  };
})(window.LM);
