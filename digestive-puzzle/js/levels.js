/* たべもののたび — 難易度（BRIEF3）と、流れの前後関係の表
 *
 * レベル1〜99。助けの軸は5つで、数字が大きいほど助けが少ない。
 *   [0] トレイの並び  0=流れ順（口→おしり） 1=ランダム
 *   [1] スロットの色  0=臓器と同じ色 1=薄い色 2=グレー
 *   [2] スロットの輪郭 0=はっきりした線 1=薄い線 2=なし（形の影だけ）
 *   [3] 流れの矢印    0=道すじが常時うっすら 1=完成ピースの所だけ 2=なし
 *   [4] 隣の臓器の光  0=前後が光る 1=前だけ 2=なし
 *
 * 表のきまり（検証スクリプトでも確かめている）：
 * - レベル1は全部の助けあり（00000）、レベル99は助けなし（12222）。99レベルはすべて違う組み合わせ
 * - となりのレベルとは、ちょうど1つの軸だけが違う
 * - 全体は右上がりだが、1つ外しては別の1つを戻す、を細かくくり返すノコギリ型
 *   （助けを外す「上り」が53回、戻す「下り」が45回）
 * - 98回の変化で差し引き9段ぶん上がるため、偶奇の都合で1か所だけ（98→99）1つの軸が2段いっぺんに変わる
 * 操作の正確さ・時間は、どのレベルでも変えない（むずかしさは「考えること」だけ）
 */
(function (DP) {
  'use strict';

  var TABLE = (
    '00000 00010 00110 00100 10100 10000 11000 01000 01001 00001 ' +
    '00011 00021 00020 10020 10010 10011 10001 10101 00101 01101 ' +
    '01100 01110 01010 01020 01120 00120 10120 10110 10111 00111 ' +
    '01111 01011 11011 11010 11110 11100 11101 11001 11002 01002 ' +
    '01012 01022 00022 10022 10012 10112 10102 10202 10201 10211 ' +
    '10221 10220 11220 11210 11211 01211 01221 01220 02220 02210 ' +
    '02200 02201 02101 12101 12111 02111 02121 02021 02022 02012 ' +
    '02112 02102 12102 12002 12012 12022 12021 12121 12120 12220 ' +
    '12210 12200 12201 12211 02211 02221 12221 11221 11222 11212 ' +
    '12212 12112 12122 02122 02222 02212 02202 12202 12222'
  ).split(' ');

  DP.LEVEL_MAX = TABLE.length;
  DP.LEVEL_TABLE = TABLE;
  DP.LEVEL_AXES = ['tray', 'color', 'outline', 'arrows', 'glow'];
  DP.LEVEL_AXIS_MAX = [1, 2, 2, 2, 2];
  DP.LEVEL_AXIS_LABEL = ['ならび', 'いろ', 'わく', 'やじるし', 'ひかり'];

  /** そのレベルの助けの状態 */
  DP.levelAxes = function (n) {
    var s = TABLE[DP.clamp(Math.round(n) || 1, 1, TABLE.length) - 1];
    return { tray: +s[0], color: +s[1], outline: +s[2], arrows: +s[3], glow: +s[4] };
  };

  /** 流れ順（口→おしり）。助っ人は、はたらく場所の順に入れてある */
  DP.FLOW_ORDER = ['mouth', 'saliva', 'eso', 'stomach', 'liver', 'gall', 'panc', 'small', 'large', 'oshiri'];

  /**
   * 流れで隣り合う臓器（前・後ろ）。
   * 通り道の6つは食べ物が通る順。助っ人は「どこのあとで、どこへ汁を送るか」。
   * BRIEF3 の軸「隣の臓器の光」と BRIEF5 の「前後アイコン」が、この同じ表を読む（表示は別々の仕組み）
   */
  DP.FLOW_NEIGHBORS = {
    mouth: { prev: null, next: 'eso' },
    eso: { prev: 'mouth', next: 'stomach' },
    stomach: { prev: 'eso', next: 'small' },
    small: { prev: 'stomach', next: 'large' },
    large: { prev: 'small', next: 'oshiri' },
    oshiri: { prev: 'large', next: null },
    saliva: { prev: 'mouth', next: 'eso' },      // 口でつばがまざり、食道へ
    liver: { prev: 'stomach', next: 'gall' },    // 胃のとなり。つくった汁は胆のうへ
    gall: { prev: 'liver', next: 'small' },      // 肝臓の汁をためて、小腸へ
    panc: { prev: 'stomach', next: 'small' }     // 胃の下。汁は小腸へ
  };

  var C = DP.C;
  /** スロットの色ヒントに使う、臓器の色 */
  DP.ORGAN_COLOR = {
    mouth: C.mouthLip, saliva: C.saliva, eso: C.eso, stomach: C.stomach, liver: C.liver,
    gall: C.gall, panc: C.panc, small: C.small, large: C.large, oshiri: C.oshiri
  };

  // 流れの矢印が通る道（臓器ごと）
  var R = DP.ROUTE, Poly = DP.Poly, spline = DP.spline;
  var le = R.large.at(R.large.length);
  DP.ARROW_ROUTE = [
    { id: 'mouth', poly: new Poly([[R.mouth.x, R.mouth.y - 6], [R.mouth.x, R.mouth.y + 22]]) },
    { id: 'eso', poly: R.eso },
    { id: 'stomach', poly: new Poly(spline([[622, 324], [660, 330], [694, 350], [702, 384], [676, 410], [640, 420], [608, 420]], 2)) },
    { id: 'small', poly: R.small, skip: [R.tunnelA - 4, R.tunnelB + 4] },
    { id: 'large', poly: R.large },
    { id: 'oshiri', poly: new Poly([[le.x, le.y], [R.oshiri.x, R.oshiri.y - 10], [R.oshiri.x, R.oshiri.y + 14]]) }
  ];

  /**
   * BRIEF5：前後アイコンを出す場所（体の座標）。
   * 通り道のピースは、となりの管の上・つなぎ目から少し入った所（ang は流れの向き）。
   * 助っ人のピースは、はまる場所のすぐそばで、相手の臓器がある側（位置は手で決めた）
   */
  var AR = {}, NEAR = 28;
  DP.ARROW_ROUTE.forEach(function (seg) { AR[seg.id] = seg.poly; });
  function tail(id) { var q = AR[id].at(Math.max(0, AR[id].length - NEAR)); return { x: q.x, y: q.y, ang: q.ang }; }
  function head(id) { var q = AR[id].at(Math.min(AR[id].length, NEAR)); return { x: q.x, y: q.y, ang: q.ang }; }
  var HA = {};
  DP.TUBE_ORDER.forEach(function (id, i) {
    HA[id] = {
      prev: i > 0 ? tail(DP.TUBE_ORDER[i - 1]) : null,
      next: i < DP.TUBE_ORDER.length - 1 ? head(DP.TUBE_ORDER[i + 1]) : null
    };
  });
  HA.saliva = { prev: { x: 622, y: 190 }, next: { x: 604, y: 246 } };
  HA.liver = { prev: { x: 616, y: 376 }, next: { x: 517, y: 446 } };
  HA.gall = { prev: { x: 520, y: 402 }, next: { x: 560, y: 463 } };
  HA.panc = { prev: { x: 668, y: 418 }, next: { x: 546, y: 472 } };
  DP.HINT_ANCHORS = HA;
})(window.DP);
