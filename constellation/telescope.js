/**
 * v2/lanes/telescope.js — 星座型はめゲーム v2 レーン4: 望遠鏡のぞき
 *
 * 仕様8:
 *   完成後の星をタップでズームし、本物の姿 (星雲・星団・赤い巨星・二重星・銀河など、
 *   高精細アニメーション描画 + オンライン時は本物のNASA/ESA写真切替対応) と短い声を出す。
 *   5歳児向け・文字最小・iPad横画面・正確な操作を要求しない・localStorage保存。
 *
 * Public API (window.Telescope):
 *   Telescope.init(options)
 *   Telescope.destroy()
 *   Telescope.getObjects(constellationId)
 *   Telescope.resolveObject(constellationId, starIndex)
 *   Telescope.inspect(constellationId, starIndex, options)
 *   Telescope.inspectObject(objectId, options)
 *   Telescope.handleTap(x, y, placedTargets)
 *   Telescope.attachToCanvas(canvas, getPlacedTargetsFn)
 *   Telescope.detachFromCanvas()
 *   Telescope.drawStarHints(ctx, placedTargets, now)
 *   Telescope.close()
 *   Telescope.isOpen()
 *   Telescope.setZoomLevel(levelIndex)
 *   Telescope.replayVoice()
 *   Telescope.getDiscovered()
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'constellation_v2_telescope_v1';
  var STYLE_ID = 'constellation-v2-telescope-styles';
  var ZOOM_STEPS = [10, 60, 150];

  // =========================================================================
  // 1. Astronomical Telescope Catalog (全20星座・33の天体)
  //    starIndices は constellation/data.js の stars 配列インデックスに完全対応
  // =========================================================================
  var OBJECTS = [
    // --- 春 (spring) ---
    {
      id: 'mizar_alcor',
      constellationId: 'big_dipper',
      starIndices: [5, 4, 6],
      primary: true,
      kind: 'double_star',
      badge: '💫 ふたごぼし',
      name: 'みざーる と あるこる',
      shortLabel: 'ほしが ふたつに わかれるよ',
      voice: 'みざーると あるこる！ めでは ひとつに みえても、ぼうえんきょうでは なかよく ならんだ ほしが みえるよ。',
      renderType: 'double_star',
      renderParams: { colorA: '#e8f4ff', colorB: '#c8e4ff', sep: 0.28, sizeA: 1.0, sizeB: 0.62, hasThird: true }
    },
    {
      id: 'm81_galaxy',
      constellationId: 'big_dipper',
      starIndices: [0, 1, 2, 3],
      kind: 'galaxy',
      badge: '🌀 ぎんが',
      name: 'うずまき ぎんが',
      shortLabel: 'ほしが くるくる うずまき',
      voice: 'おおぐまざの うずまき ぎんが！ たくさんの ほしが、ぐるぐる まわっているよ。',
      renderType: 'spiral_galaxy',
      renderParams: { tilt: 0.56, angle: -0.42, coreColor: '#fff0c8', armColor: '#a8ccff', arms: 2 },
      photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Messier_81_HST.jpg/640px-Messier_81_HST.jpg',
      photoCredit: 'NASA / ESA Hubble'
    },
    {
      id: 'regulus',
      constellationId: 'leo',
      starIndices: [0, 1, 7, 8],
      primary: true,
      kind: 'fast_star',
      badge: '🔵 あおい ほし',
      name: 'れぐるす',
      shortLabel: 'はやく くるくる まわる ほし',
      voice: 'ししざの れぐるす！ すごく はやく くるくる まわって、すこし ぺたんこに なっているんだよ。',
      renderType: 'oblate_star',
      renderParams: { core: '#ffffff', body: '#9ad8ff', glow: '#4ea8ff', oblate: 0.78 }
    },
    {
      id: 'algieba',
      constellationId: 'leo',
      starIndices: [2, 3, 4, 5, 6],
      kind: 'double_star',
      badge: '💫 きんの ふたごぼし',
      name: 'あるぎえば',
      shortLabel: 'きんいろの ふたつの ほし',
      voice: 'ししざの あるぎえば！ きんいろに かがやく ふたつの ほしが、ぴたっと よりそっているよ。',
      renderType: 'double_star',
      renderParams: { colorA: '#ffcb6b', colorB: '#ffe694', sep: 0.22, sizeA: 1.0, sizeB: 0.8 }
    },
    {
      id: 'arcturus',
      constellationId: 'bootes',
      starIndices: [0, 1, 7],
      primary: true,
      kind: 'giant_star',
      badge: '🟠 オレンジ きょせい',
      name: 'あーくとぅるす',
      shortLabel: 'オレンジいろの おおきな ほし',
      voice: 'あーくとぅるす！ たいようより ずっと おおきく ふくらんだ、オレンジいろの ほし だよ。',
      renderType: 'giant_star',
      renderParams: { inner: '#fff3c4', mid: '#ff9b42', edge: '#d9531e', sunRatio: 0.14 }
    },
    {
      id: 'izar',
      constellationId: 'bootes',
      starIndices: [6, 2, 3, 4, 5],
      kind: 'double_star',
      badge: '💫 にじいろ ふたごぼし',
      name: 'いざーる',
      shortLabel: 'オレンジと あおの ペア',
      voice: 'いざーる！ オレンジいろの ほしと、みずいろの ほしが なかよく ならんで とっても きれいだよ。',
      renderType: 'double_star',
      renderParams: { colorA: '#ffae52', colorB: '#74d8ff', sep: 0.22, sizeA: 1.05, sizeB: 0.65 }
    },
    {
      id: 'alphecca',
      constellationId: 'corona_borealis',
      starIndices: [2, 0, 1, 3, 4, 5, 6],
      primary: true,
      kind: 'jewel_star',
      badge: '💎 ほうせき ぼし',
      name: 'あるふぇっか',
      shortLabel: 'かんむりの まんなかの ほうせき',
      voice: 'あるふぇっか！ かんむりの まんなかで、だいやもんど みたいに しろく きらきら ひかっているよ。',
      renderType: 'jewel_star',
      renderParams: { color: '#cceeff', accent: '#ffffff', companion: true }
    },
    {
      id: 'spica',
      constellationId: 'virgo',
      starIndices: [0, 1, 7, 8, 9],
      primary: true,
      kind: 'double_star',
      badge: '🤍 しんじゅの ふたごぼし',
      name: 'すぴか',
      shortLabel: 'あおじろい ふたつの ほし',
      voice: 'おとめざの すぴか！ じつは あおじろい おおきな ほしが ふたつ、すぐ そばで くるくる まわっているんだよ。',
      renderType: 'double_star',
      renderParams: { colorA: '#d8f2ff', colorB: '#a8ddff', sep: 0.16, sizeA: 1.0, sizeB: 0.82 }
    },
    {
      id: 'sombrero_galaxy',
      constellationId: 'virgo',
      starIndices: [2, 3, 4, 5, 6],
      kind: 'galaxy',
      badge: '👒 ぼうし ぎんが',
      name: 'ぼうし ぎんが',
      shortLabel: 'ぼうし みたいな ほしの しま',
      voice: 'おとめざの ぼうし ぎんが！ よこから みると、つばの ひろい ぼうし みたいに みえるよ。',
      renderType: 'sombrero_galaxy',
      renderParams: {},
      photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/M104_ngc4594_sombrero_galaxy_hi-res.jpg/640px-M104_ngc4594_sombrero_galaxy_hi-res.jpg',
      photoCredit: 'NASA / ESA Hubble'
    },

    // --- 夏 (summer) ---
    {
      id: 'antares',
      constellationId: 'scorpius',
      starIndices: [4, 3, 5, 0, 1, 2],
      primary: true,
      kind: 'red_supergiant',
      badge: '🔴 あかい きょせい',
      name: 'あんたれす',
      shortLabel: 'たいようより ずっと おおきい！',
      voice: 'さそりざの あんたれす！ まっかに もえる、たいようの なんびゃくばいも おおきな ほし だよ。',
      renderType: 'red_supergiant',
      renderParams: { inner: '#ffe08a', mid: '#ff5c33', edge: '#a81818', sunRatio: 0.08 }
    },
    {
      id: 'm7_cluster',
      constellationId: 'scorpius',
      starIndices: [12, 13, 10, 11, 6, 7, 8, 9],
      kind: 'open_cluster',
      badge: '✨ ほしの せいだん',
      name: 'とれみー せいだん',
      shortLabel: 'ほしの たからばこ みたい！',
      voice: 'さそりの しっぽの ほしの あつまり！ ほうせきばこを ひっくりかえした みたいに きらきら しているよ。',
      renderType: 'open_cluster',
      renderParams: { seed: 707, count: 62, palette: ['#ffffff', '#a6e4ff', '#ffe28a', '#ffd2a8'] }
    },
    {
      id: 'albireo',
      constellationId: 'cygnus',
      starIndices: [2, 1, 3, 4],
      primary: true,
      kind: 'double_star',
      badge: '💎 ほうせき ふたごぼし',
      name: 'あるびれお',
      shortLabel: 'きんいろ と あおいろ の ほうせき',
      voice: 'はくちょうの くちばしの あるびれお！ ぼうえんきょうで みると、きんいろと あおいろの ふたつの ほうせき みたいだね。',
      renderType: 'double_star',
      renderParams: { colorA: '#ffca57', colorB: '#4db8ff', sep: 0.27, sizeA: 1.05, sizeB: 0.78 }
    },
    {
      id: 'deneb_nebula',
      constellationId: 'cygnus',
      starIndices: [0, 5, 6],
      kind: 'nebula',
      badge: '🌌 あかい せいうん',
      name: 'でねぶ と あかい くも',
      shortLabel: 'あかい ほしの くもが ひろがるよ',
      voice: 'はくちょうの しっぽの でねぶ！ その ちかくには、あかく ほわんと ひかる ほしの くもが ひろがっているよ。',
      renderType: 'emission_nebula',
      renderParams: { primary: [255, 108, 148], secondary: [130, 185, 255], seed: 204, brightStar: true }
    },
    {
      id: 'ring_nebula',
      constellationId: 'lyra',
      starIndices: [4, 5, 2, 3],
      primary: true,
      kind: 'planetary_nebula',
      badge: '🍩 どーなつ せいうん',
      name: 'りんぐ せいうん',
      shortLabel: 'にじいろの どーなつ みたい！',
      voice: 'ことざの りんぐ せいうん！ そらに うかぶ、にじいろの どーなつ みたいに みえるんだよ。',
      renderType: 'ring_nebula',
      renderParams: {},
      photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/M57_The_Ring_Nebula.JPG/640px-M57_The_Ring_Nebula.JPG',
      photoCredit: 'NASA / ESA Hubble'
    },
    {
      id: 'vega',
      constellationId: 'lyra',
      starIndices: [0, 1],
      kind: 'jewel_star',
      badge: '💙 おりひめぼし',
      name: 'べが',
      shortLabel: 'まぶしい あおじろい ほし',
      voice: 'おりひめぼしの べが！ あおじろく まぶしく ひかって、まわりに ちりの わっかが あるんだよ。',
      renderType: 'ringed_star',
      renderParams: { starColor: '#b8ecff', ringColor: 'rgba(165, 226, 255, 0.45)', tilt: 0.72 }
    },
    {
      id: 'altair',
      constellationId: 'aquila',
      starIndices: [0, 1, 2, 3, 4, 5, 6, 7],
      primary: true,
      kind: 'fast_star',
      badge: '⚡ くるくる ほし',
      name: 'あるたいる',
      shortLabel: 'こまみたいに はやく まわるよ',
      voice: 'ひこぼしの あるたいる！ こまみたいに びゅんびゅん はやく まわっているから、よこに ふくらんだ かたち なんだよ。',
      renderType: 'oblate_star',
      renderParams: { core: '#ffffff', body: '#d8f0ff', glow: '#86d2ff', oblate: 0.74 }
    },
    {
      id: 'lagoon_nebula',
      constellationId: 'sagittarius',
      starIndices: [2, 0, 1, 3, 4, 5, 6, 7],
      primary: true,
      kind: 'nebula',
      badge: '🌸 ぴんくの せいうん',
      name: 'ひがた せいうん',
      shortLabel: 'ぴんくの くもで ほしが うまれるよ',
      voice: 'いてざの ひがた せいうん！ ぴんくいろの ほしの くもの なかで、あたらしい ほしが うまれているよ。',
      renderType: 'emission_nebula',
      renderParams: { primary: [255, 118, 178], secondary: [255, 198, 148], seed: 808, darkLane: true },
      photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Lagoon_Nebula_%28ESO%29.jpg/640px-Lagoon_Nebula_%28ESO%29.jpg',
      photoCredit: 'ESO'
    },

    // --- 秋 (autumn) ---
    {
      id: 'owl_cluster',
      constellationId: 'cassiopeia',
      starIndices: [3, 2, 4],
      primary: true,
      kind: 'open_cluster',
      badge: '🦉 ふくろう せいだん',
      name: 'ふくろう せいだん',
      shortLabel: 'めが ふたつ、ふくろう みたい！',
      voice: 'かしおぺやの ふくろう せいだん！ きらっと ひかる ふたつの めと、ひろげた つばさが ふくろう そっくりだよ。',
      renderType: 'owl_cluster',
      renderParams: {}
    },
    {
      id: 'schedar',
      constellationId: 'cassiopeia',
      starIndices: [1, 0],
      kind: 'giant_star',
      badge: '🟠 オレンジの ほし',
      name: 'しぇだる',
      shortLabel: 'あたたかい オレンジの きょせい',
      voice: 'かしおぺやの しぇだる！ やさしい オレンジいろに かがやく、おおきな ほし だよ。',
      renderType: 'giant_star',
      renderParams: { inner: '#fff2cc', mid: '#ffaa4c', edge: '#d46222', sunRatio: 0.16 }
    },
    {
      id: 'polaris',
      constellationId: 'ursa_minor',
      starIndices: [0, 1, 2, 3, 4, 5, 6],
      primary: true,
      kind: 'double_star',
      badge: '🧭 きたの ほし',
      name: 'ほっきょくせい',
      shortLabel: 'ちいさな なかまが そばに いるよ',
      voice: 'ほっきょくせい！ ぼうえんきょうで のぞくと、すぐ そばに ちいさな ほしが ぴたっと ついてきているんだよ。',
      renderType: 'double_star',
      renderParams: { colorA: '#fff0b2', colorB: '#b4dcff', sep: 0.24, sizeA: 1.12, sizeB: 0.42 }
    },
    {
      id: 'm15_globular',
      constellationId: 'pegasus',
      starIndices: [6, 5, 4, 0, 1, 2, 3, 7, 8],
      primary: true,
      kind: 'globular_cluster',
      badge: '❄️ ほしの まり',
      name: 'ほしの まり せいだん',
      shortLabel: 'ほしが ぎゅっと まるく あつまるよ',
      voice: 'ぺがすすざの ほしの まり！ なんじゅうまんこもの ほしが、すのーどーむ みたいに ぎゅっと あつまっているよ。',
      renderType: 'globular_cluster',
      renderParams: { seed: 1515, count: 280 },
      photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Messier_15_HST.jpg/640px-Messier_15_HST.jpg',
      photoCredit: 'NASA / ESA Hubble'
    },
    {
      id: 'andromeda_galaxy',
      constellationId: 'andromeda',
      starIndices: [4, 5, 2, 0, 1, 6],
      primary: true,
      kind: 'galaxy',
      badge: '🌀 とおい ぎんが',
      name: 'あんどろめだ ぎんが',
      shortLabel: 'ほしが いっぱいの うずまき！',
      voice: 'あんどろめだ ぎんが！ すごく とおい ばしょに ある、ほしが いっぱい あつまった おおきな うずまき だよ。',
      renderType: 'spiral_galaxy',
      renderParams: { tilt: 0.36, angle: -0.48, coreColor: '#fff4d4', armColor: '#c4ccff', arms: 2, companions: true },
      photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Andromeda_Galaxy_%28with_h-alpha%29.jpg/640px-Andromeda_Galaxy_%28with_h-alpha%29.jpg',
      photoCredit: 'Adam Evans / Wikimedia CC BY 2.0'
    },
    {
      id: 'almach',
      constellationId: 'andromeda',
      starIndices: [3],
      kind: 'double_star',
      badge: '💎 ほうせき ふたごぼし',
      name: 'あるまく',
      shortLabel: 'オレンジと あおの ほうせき',
      voice: 'あんどろめだの あるまく！ きんいろと あおいろの ふたつの ほしが、とっても きれいに ならんでいるよ。',
      renderType: 'double_star',
      renderParams: { colorA: '#ffba52', colorB: '#66c8ff', sep: 0.24, sizeA: 1.05, sizeB: 0.7 }
    },
    {
      id: 'fomalhaut',
      constellationId: 'piscis_austrinus',
      starIndices: [0, 1, 2, 3, 4, 5, 6, 7],
      primary: true,
      kind: 'ringed_star',
      badge: '💍 ゆびわの ほし',
      name: 'ふぉーまるはうと',
      shortLabel: 'こおりの ゆびわを つけた ほし',
      voice: 'ふぉーまるはうと！ ほしの まわりを、こおりと ちりの きらきらな ゆびわが ぐるっと かこんでいるんだよ。',
      renderType: 'ringed_star',
      renderParams: { starColor: '#e6f6ff', ringColor: 'rgba(255, 224, 155, 0.72)', tilt: 0.42 }
    },

    // --- 冬 (winter) ---
    {
      id: 'orion_nebula',
      constellationId: 'orion',
      starIndices: [2, 3, 4, 5, 7],
      primary: true,
      kind: 'nebula',
      badge: '🌌 おりおん だいせいうん',
      name: 'おりおん だいせいうん',
      shortLabel: 'あかちゃんぼしが うまれる くも',
      voice: 'おりおん だいせいうん！ ぴんくと みずいろの くもの なかで、あかちゃんぼしが いまも うまれているんだよ。',
      renderType: 'orion_nebula',
      renderParams: {},
      photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg/640px-Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg',
      photoCredit: 'NASA / ESA Hubble'
    },
    {
      id: 'betelgeuse',
      constellationId: 'orion',
      starIndices: [0],
      kind: 'red_supergiant',
      badge: '🔴 あかい きょせい',
      name: 'べてるぎうす',
      shortLabel: 'ぐつぐつ もえる あかい おおきな ほし',
      voice: 'おりおんの かたの べてるぎうす！ たいようより ずっと ずっと おおきな、あかい おばけぼし だよ。',
      renderType: 'red_supergiant',
      renderParams: { inner: '#ffe596', mid: '#ff6430', edge: '#9e1919', sunRatio: 0.07 }
    },
    {
      id: 'rigel',
      constellationId: 'orion',
      starIndices: [6, 1],
      kind: 'blue_supergiant',
      badge: '🔵 あおい きょせい',
      name: 'りげる',
      shortLabel: 'まぶしい あおい おおきな ほし',
      voice: 'おりおんの あしの りげる！ すごく あつくて、あおじろく まぶしく かがやく おおきな ほし だよ。',
      renderType: 'blue_supergiant',
      renderParams: {}
    },
    {
      id: 'capella',
      constellationId: 'auriga',
      starIndices: [0, 1, 4],
      primary: true,
      kind: 'double_star',
      badge: '🌟 きんの ふたごぼし',
      name: 'かぺら',
      shortLabel: 'きいろい たいようが ふたつ！',
      voice: 'ぎょしゃざの かぺら！ きんいろに かがやく おおきな ほしが ふたつ、なかよく まわっているよ。',
      renderType: 'double_star',
      renderParams: { colorA: '#ffe278', colorB: '#ffd060', sep: 0.2, sizeA: 1.0, sizeB: 0.92 }
    },
    {
      id: 'm37_cluster',
      constellationId: 'auriga',
      starIndices: [2, 3],
      kind: 'open_cluster',
      badge: '✨ ほしの せいだん',
      name: 'ぎょしゃの せいだん',
      shortLabel: 'こまかい ほしが いっぱい！',
      voice: 'ぎょしゃざの せいだん！ きらきらした ほしの つぶが、ぎっしり つまっているよ。',
      renderType: 'open_cluster',
      renderParams: { seed: 3737, count: 95, palette: ['#ffffff', '#ffe6a8', '#b8e4ff', '#ffc878'] }
    },
    {
      id: 'pleiades',
      constellationId: 'taurus',
      starIndices: [5, 6, 4, 3],
      primary: true,
      kind: 'open_cluster',
      badge: '💎 すばる せいだん',
      name: 'すばる（ぷれあです）',
      shortLabel: 'あおい ベールを まとった ほしたち',
      voice: 'おうしざの すばる！ あおい きりの ベールに つつまれた、なかよしな わかい ほしの あつまり だよ。',
      renderType: 'pleiades',
      renderParams: {},
      photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Pleiades_large.jpg/640px-Pleiades_large.jpg',
      photoCredit: 'NASA / ESA / AURA'
    },
    {
      id: 'aldebaran',
      constellationId: 'taurus',
      starIndices: [0, 1, 2, 7],
      kind: 'giant_star',
      badge: '🟠 おうしの あかいめ',
      name: 'あるでばらん',
      shortLabel: 'オレンジいろの おおきな め',
      voice: 'おうしざの あるでばらん！ オレンジいろに ひかる おおきな ほしで、まわりに ほしの あつまりが みえるよ。',
      renderType: 'giant_star',
      renderParams: { inner: '#ffe8a8', mid: '#ff7e38', edge: '#b82e18', sunRatio: 0.11 }
    },
    {
      id: 'sirius',
      constellationId: 'canis_major',
      starIndices: [0, 1, 2, 3],
      primary: true,
      kind: 'sirius_pair',
      badge: '💎 よぞら いちばん',
      name: 'しりうす',
      shortLabel: 'にじいろに きらめく いちばんぼし',
      voice: 'おおいぬざの しりうす！ よぞらで いちばん まぶしくて、そばに ちいさな こいぬぼしも かくれているんだよ。',
      renderType: 'sirius_pair',
      renderParams: {}
    },
    {
      id: 'm41_cluster',
      constellationId: 'canis_major',
      starIndices: [4, 5, 6, 7, 8],
      kind: 'open_cluster',
      badge: '✨ ほしの せいだん',
      name: 'おおいぬの せいだん',
      shortLabel: 'まんなかに オレンジの ほし',
      voice: 'しりうすの したに ある ほしの あつまり！ まんなかに オレンジいろの ほしが かがやいているよ。',
      renderType: 'open_cluster',
      renderParams: { seed: 4141, count: 68, palette: ['#ffffff', '#9ce6ff', '#ffb668', '#ffe8a8'], centerOrange: true }
    },
    {
      id: 'castor',
      constellationId: 'gemini',
      starIndices: [0, 2, 3],
      primary: true,
      kind: 'double_star',
      badge: '💫 ふたごぼし',
      name: 'かすとる',
      shortLabel: 'ふたつの しろい ほしに わかれるよ',
      voice: 'ふたござの かすとる！ ぼうえんきょうで みると、しろく ひかる ほしが ふたつに わかれて みえるんだよ。',
      renderType: 'double_star',
      renderParams: { colorA: '#ffffff', colorB: '#cceeff', sep: 0.2, sizeA: 1.0, sizeB: 0.85 }
    },
    {
      id: 'pollux',
      constellationId: 'gemini',
      starIndices: [1, 5, 6, 7, 8],
      kind: 'giant_star',
      badge: '🟠 オレンジ きょせい',
      name: 'ぽるっくす',
      shortLabel: 'オレンジいろの おおきな ほし',
      voice: 'ふたござの ぽるっくす！ オレンジいろに やさしく ひかる、おおきな ほし だよ。',
      renderType: 'giant_star',
      renderParams: { inner: '#fff0c2', mid: '#ffa44a', edge: '#c9521e', sunRatio: 0.16 }
    },
    {
      id: 'm35_cluster',
      constellationId: 'gemini',
      starIndices: [4],
      kind: 'open_cluster',
      badge: '✨ ほしの せいだん',
      name: 'ふたごの せいだん',
      shortLabel: 'ほしが たくさん きらきら',
      voice: 'ふたござの あしもとの ほしの あつまり！ あおい ほしと オレンジの ほしが いっぱい ならんでいるよ。',
      renderType: 'open_cluster',
      renderParams: { seed: 3535, count: 80, palette: ['#ffffff', '#a4e4ff', '#ffd278', '#b8c8ff'] }
    }
  ];

  var OBJECT_BY_ID = {};
  var OBJECTS_BY_CONSTELLATION = {};
  for (var oi = 0; oi < OBJECTS.length; oi++) {
    var objItem = OBJECTS[oi];
    OBJECT_BY_ID[objItem.id] = objItem;
    if (!OBJECTS_BY_CONSTELLATION[objItem.constellationId]) {
      OBJECTS_BY_CONSTELLATION[objItem.constellationId] = [];
    }
    OBJECTS_BY_CONSTELLATION[objItem.constellationId].push(objItem);
  }

  // Fallback aliases for game.js fallback dataset IDs
  var CONSTELLATION_ALIASES = {
    ursa_major: 'big_dipper',
    pisces: 'piscis_austrinus'
  };

  // =========================================================================
  // 2. State & Persistence
  // =========================================================================
  var config = {
    container: null,
    onOpen: null,
    onClose: null,
    speak: null,
    enablePhotos: true
  };

  var state = {
    initialized: false,
    isOpen: false,
    currentObj: null,
    openTime: 0,
    zoomIndex: 1, // 0: x10, 1: x60, 2: x150
    displayZoom: 1,
    targetZoom: 60,
    originX: 0,
    originY: 0,
    showPhoto: false,
    photoReady: false,
    photoImg: null,
    photoCache: {},
    rafId: 0,
    audioCtx: null,
    overlayEl: null,
    lensWrapEl: null,
    canvasEl: null,
    ctx: null,
    canvasSize: 380,
    badgeEl: null,
    nameEl: null,
    shortEl: null,
    zoomBtn: null,
    zoomReadoutEl: null,
    photoBtn: null,
    creditEl: null,
    countEl: null,
    // Optional canvas auto-attachment
    attachedCanvas: null,
    attachedGetter: null,
    pointerDownPos: null,
    onCanvasDown: null,
    onCanvasUp: null
  };

  function loadDiscovered() {
    try {
      if (!global.localStorage) return [];
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed.discovered) ? parsed.discovered : [];
    } catch (_) {
      return [];
    }
  }

  function saveDiscovered(id) {
    var list = loadDiscovered();
    if (list.indexOf(id) === -1) {
      list.push(id);
      try {
        if (global.localStorage) {
          global.localStorage.setItem(STORAGE_KEY, JSON.stringify({ discovered: list }));
        }
      } catch (_) {}
    }
    return list;
  }

  // =========================================================================
  // 3. Audio & Short Voice
  // =========================================================================
  function ensureAudioCtx() {
    var Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return null;
    if (!state.audioCtx) {
      try {
        state.audioCtx = new Ctx();
      } catch (_) {
        return null;
      }
    }
    if (state.audioCtx.state === 'suspended') {
      state.audioCtx.resume().catch(function () {});
    }
    return state.audioCtx;
  }

  function playZoomSound(higher) {
    var ctx = ensureAudioCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(higher ? 440 : 320, now);
    osc.frequency.exponentialRampToValueAtTime(higher ? 880 : 660, now + 0.24);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  function stopVoice() {
    if (global.speechSynthesis && typeof global.speechSynthesis.cancel === 'function') {
      try {
        global.speechSynthesis.cancel();
      } catch (_) {}
    }
  }

  function speakShortVoice(obj) {
    stopVoice();
    if (!obj || !obj.voice) return;
    if (typeof config.speak === 'function') {
      try {
        config.speak(obj.voice, obj);
        return;
      } catch (_) {}
    }
    if (!global.speechSynthesis || typeof global.SpeechSynthesisUtterance === 'undefined') return;
    try {
      global.speechSynthesis.cancel();
      var utter = new global.SpeechSynthesisUtterance(obj.voice);
      utter.lang = 'ja-JP';
      utter.rate = 0.9;
      utter.pitch = 1.08;
      utter.volume = 1.0;
      var voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
      for (var i = 0; i < voices.length; i++) {
        if (voices[i].lang && voices[i].lang.toLowerCase().indexOf('ja') === 0) {
          utter.voice = voices[i];
          break;
        }
      }
      global.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  // =========================================================================
  // 4. Deterministic PRNG & Precision Eyepiece Procedural Renderers
  // =========================================================================
  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function createRng(seed) {
    var s = (seed || 1) >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function drawOpticalStar(ctx, x, y, r, color, spikeScale, t) {
    var tw = 0.92 + 0.1 * Math.sin((t || 0) * 4.5 + x * 0.05);
    var rad = r * tw;
    ctx.save();
    // Outer optical glow
    var halo = ctx.createRadialGradient(x, y, 0, x, y, rad * 4.6);
    halo.addColorStop(0, '#ffffff');
    halo.addColorStop(0.22, color || '#d6ecff');
    halo.addColorStop(0.55, 'rgba(140, 190, 255, 0.14)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, rad * 4.6, 0, Math.PI * 2);
    ctx.fill();

    // Telescope spider-vane diffraction spikes
    if (spikeScale > 0) {
      var len = rad * (4.2 + spikeScale * 3.5);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = Math.max(1, rad * 0.18);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - len, y);
      ctx.lineTo(x + len, y);
      ctx.moveTo(x, y - len);
      ctx.lineTo(x, y + len);
      ctx.stroke();
    }

    // Hot pinpoint core
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawEyepieceBackground(ctx, size, seed, t) {
    var half = size * 0.5;
    var bg = ctx.createRadialGradient(half, half, 10, half, half, half);
    bg.addColorStop(0, '#070d22');
    bg.addColorStop(0.78, '#040814');
    bg.addColorStop(1, '#01030a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    var rng = createRng(seed);
    for (var i = 0; i < 65; i++) {
      var x = rng() * size;
      var y = rng() * size;
      var r = 0.5 + rng() * 1.4;
      var a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * (1.2 + rng() * 2) + i));
      ctx.fillStyle = 'rgba(220, 236, 255, ' + a + ')';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderEyepieceScene(ctx, size, obj, zoomFactor, t) {
    var half = size * 0.5;
    var p = obj.renderParams || {};
    var seed = 0;
    for (var si = 0; si < obj.id.length; si++) seed = (seed * 31 + obj.id.charCodeAt(si)) >>> 0;

    drawEyepieceBackground(ctx, size, seed, t);

    // Optical zoom scaling: zoomFactor goes from ~1 up to 150 -> normalized scale 0.35 .. 1.45
    var zNorm = clamp(Math.log(Math.max(1, zoomFactor)) / Math.log(150), 0.05, 1.0);
    var scale = 0.28 + zNorm * 0.92;

    ctx.save();
    ctx.translate(half, half);
    ctx.scale(scale, scale);

    switch (obj.renderType) {
      case 'orion_nebula': {
        // Multi-layered volumetric magenta/rose + turquoise ionized cloud + 4 Trapezium stars!
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var puffs = [
          [-26, -10, 128, 'rgba(220, 62, 138, 0.36)'],
          [28, 12, 118, 'rgba(186, 54, 152, 0.34)'],
          [0, -28, 108, 'rgba(255, 118, 168, 0.30)'],
          [-18, 22, 92, 'rgba(84, 198, 232, 0.32)'],
          [16, -8, 84, 'rgba(116, 235, 228, 0.38)'],
          [0, 0, 62, 'rgba(235, 250, 255, 0.56)']
        ];
        for (var i = 0; i < puffs.length; i++) {
          var pf = puffs[i];
          var driftX = Math.sin(t * 0.7 + i) * 4;
          var driftY = Math.cos(t * 0.6 + i) * 4;
          var g = ctx.createRadialGradient(pf[0] + driftX, pf[1] + driftY, 4, pf[0] + driftX, pf[1] + driftY, pf[2]);
          g.addColorStop(0, pf[3]);
          g.addColorStop(0.55, pf[3].replace(/[\d.]+\)$/, '0.12)'));
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pf[0] + driftX, pf[1] + driftY, pf[2], 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Dark cosmic dust notch (Fish's Mouth)
        var dust = ctx.createRadialGradient(44, -22, 6, 48, -24, 58);
        dust.addColorStop(0, 'rgba(5, 7, 18, 0.72)');
        dust.addColorStop(1, 'rgba(5, 7, 18, 0)');
        ctx.fillStyle = dust;
        ctx.beginPath();
        ctx.arc(44, -22, 58, 0, Math.PI * 2);
        ctx.fill();

        // The 4 glittering Trapezium baby stars in the bright core
        var trap = [[-9, -6], [10, -4], [-4, 10], [11, 9]];
        for (var tr = 0; tr < trap.length; tr++) {
          drawOpticalStar(ctx, trap[tr][0], trap[tr][1], 3.4, '#d8f6ff', 0.85, t + tr);
        }
        break;
      }

      case 'emission_nebula': {
        var c1 = p.primary || [255, 110, 155];
        var c2 = p.secondary || [125, 185, 255];
        var rngN = createRng(p.seed || 42);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (var e = 0; e < 14; e++) {
          var ex = (rngN() - 0.5) * 140;
          var ey = (rngN() - 0.5) * 120;
          var er = 48 + rngN() * 72;
          var col = e % 3 === 0 ? c2 : c1;
          var eg = ctx.createRadialGradient(ex, ey, 4, ex, ey, er);
          eg.addColorStop(0, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0.32)');
          eg.addColorStop(0.6, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0.10)');
          eg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = eg;
          ctx.beginPath();
          ctx.arc(ex, ey, er, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        if (p.darkLane) {
          ctx.strokeStyle = 'rgba(8, 6, 20, 0.55)';
          ctx.lineWidth = 18;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-75, 28);
          ctx.quadraticCurveTo(0, -8, 78, -24);
          ctx.stroke();
        }
        for (var ns = 0; ns < 10; ns++) {
          drawOpticalStar(ctx, (rngN() - 0.5) * 150, (rngN() - 0.5) * 130, 1.8 + rngN() * 2.2, '#e4f6ff', 0.4, t + ns);
        }
        if (p.brightStar) {
          drawOpticalStar(ctx, -45, -35, 8, '#e8f6ff', 1.4, t);
        }
        break;
      }

      case 'ring_nebula': {
        // Rainbow cosmic doughnut (Ring Nebula M57)
        ctx.save();
        ctx.rotate(-0.35);
        ctx.scale(1.18, 0.88);
        var rg = ctx.createRadialGradient(0, 0, 12, 0, 0, 96);
        rg.addColorStop(0.0, 'rgba(65, 195, 225, 0.25)');
        rg.addColorStop(0.42, 'rgba(72, 232, 205, 0.58)');
        rg.addColorStop(0.62, 'rgba(255, 215, 92, 0.72)');
        rg.addColorStop(0.78, 'rgba(255, 92, 74, 0.76)');
        rg.addColorStop(0.92, 'rgba(180, 40, 82, 0.25)');
        rg.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(0, 0, 96, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // Tiny central white dwarf star
        drawOpticalStar(ctx, 0, 0, 3.0, '#d8f8ff', 0.5, t);
        break;
      }

      case 'red_supergiant':
      case 'giant_star': {
        var starR = obj.renderType === 'red_supergiant' ? 88 : 74;
        var inner = p.inner || '#ffe49c';
        var mid = p.mid || '#ff6633';
        var edge = p.edge || '#a61818';

        // Outer boiling solar atmosphere corona
        var cor = ctx.createRadialGradient(0, 0, starR * 0.7, 0, 0, starR * 1.65);
        cor.addColorStop(0, mid);
        cor.addColorStop(0.45, 'rgba(255, 92, 42, 0.25)');
        cor.addColorStop(1, 'rgba(255, 60, 20, 0)');
        ctx.fillStyle = cor;
        ctx.beginPath();
        ctx.arc(0, 0, starR * 1.65, 0, Math.PI * 2);
        ctx.fill();

        // Plasma prominence loops
        ctx.strokeStyle = 'rgba(255, 140, 72, 0.55)';
        ctx.lineWidth = 4;
        for (var pr = 0; pr < 3; pr++) {
          var pa = pr * 2.1 + t * 0.25;
          var lx = Math.cos(pa) * starR;
          var ly = Math.sin(pa) * starR;
          ctx.beginPath();
          ctx.arc(lx, ly, 18 + Math.sin(t * 2 + pr) * 5, pa - 1.2, pa + 1.2);
          ctx.stroke();
        }

        // Main star sphere
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, starR, 0, Math.PI * 2);
        ctx.clip();

        var sg = ctx.createRadialGradient(-starR * 0.22, -starR * 0.2, starR * 0.1, 0, 0, starR);
        sg.addColorStop(0, inner);
        sg.addColorStop(0.55, mid);
        sg.addColorStop(1, edge);
        ctx.fillStyle = sg;
        ctx.fillRect(-starR, -starR, starR * 2, starR * 2);

        // Animated boiling convection cells
        var rngG = createRng(seed + 9);
        for (var c = 0; c < 14; c++) {
          var cx = (rngG() - 0.5) * starR * 1.5 + Math.sin(t * 0.9 + c) * 6;
          var cy = (rngG() - 0.5) * starR * 1.5 + Math.cos(t * 0.8 + c) * 6;
          var cr = 16 + rngG() * 26;
          var cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, cr);
          cg.addColorStop(0, c % 2 === 0 ? 'rgba(255, 244, 185, 0.34)' : 'rgba(130, 18, 12, 0.28)');
          cg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Friendly tiny Sun comparison dot in corner!
        var sunR = Math.max(4, starR * (p.sunRatio || 0.1));
        drawOpticalStar(ctx, starR + 36, starR - 12, sunR * 0.55, '#fff09a', 0.3, t);
        ctx.fillStyle = 'rgba(255, 245, 200, 0.82)';
        ctx.font = '700 12px "Hiragino Maru Gothic ProN", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('たいよう', starR + 36, starR + 14);
        break;
      }

      case 'blue_supergiant': {
        var bcor = ctx.createRadialGradient(0, 0, 8, 0, 0, 145);
        bcor.addColorStop(0, '#ffffff');
        bcor.addColorStop(0.24, 'rgba(145, 215, 255, 0.85)');
        bcor.addColorStop(0.55, 'rgba(65, 145, 255, 0.28)');
        bcor.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = bcor;
        ctx.beginPath();
        ctx.arc(0, 0, 145, 0, Math.PI * 2);
        ctx.fill();
        drawOpticalStar(ctx, 0, 0, 38, '#8cd6ff', 1.9, t);
        break;
      }

      case 'oblate_star': {
        // Fast spinning visibly squished star with spin motion arcs!
        ctx.save();
        ctx.rotate(-0.22);
        // Spin streaks
        ctx.strokeStyle = 'rgba(165, 228, 255, 0.42)';
        ctx.lineWidth = 2.4;
        for (var sp = 0; sp < 2; sp++) {
          var sa = t * 4.5 + sp * Math.PI;
          ctx.beginPath();
          ctx.ellipse(0, 0, 96, 36, 0, sa, sa + 1.4);
          ctx.stroke();
        }
        // Oblate star sphere
        ctx.scale(1.18, p.oblate || 0.76);
        var og = ctx.createRadialGradient(-12, -12, 6, 0, 0, 62);
        og.addColorStop(0, p.core || '#ffffff');
        og.addColorStop(0.55, p.body || '#a4dcff');
        og.addColorStop(1, p.glow || '#4ea8ff');
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(0, 0, 62, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'double_star': {
        // Separation widens smoothly with zoom!
        var sepPx = (p.sep || 0.24) * 210 * (0.55 + zNorm * 0.7);
        var ang = -0.35 + Math.sin(t * 0.35) * 0.04;
        var ax = -Math.cos(ang) * sepPx * 0.5;
        var ay = -Math.sin(ang) * sepPx * 0.5;
        var bx = Math.cos(ang) * sepPx * 0.5;
        var by = Math.sin(ang) * sepPx * 0.5;
        drawOpticalStar(ctx, ax, ay, 14 * (p.sizeA || 1), p.colorA || '#ffd06b', 1.25, t);
        drawOpticalStar(ctx, bx, by, 12 * (p.sizeB || 0.75), p.colorB || '#64c8ff', 1.0, t + 1.2);
        if (p.hasThird && zNorm > 0.5) {
          drawOpticalStar(ctx, ax - 18, ay + 14, 4.5, '#d8f0ff', 0.5, t + 2.4);
        }
        break;
      }

      case 'sirius_pair': {
        // Rainbow sparkling diamond Sirius A + tiny white dwarf Sirius B ("the Pup")
        var hueShift = (t * 90) % 360;
        var haloS = ctx.createRadialGradient(-10, 0, 4, -10, 0, 120);
        haloS.addColorStop(0, '#ffffff');
        haloS.addColorStop(0.25, 'rgba(185, 238, 255, 0.82)');
        haloS.addColorStop(0.6, 'hsla(' + hueShift + ', 90%, 72%, 0.16)');
        haloS.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = haloS;
        ctx.beginPath();
        ctx.arc(-10, 0, 120, 0, Math.PI * 2);
        ctx.fill();
        drawOpticalStar(ctx, -10, 0, 22, '#c8f4ff', 2.2, t);
        // Tiny Sirius B emerging clearly when zoomed
        var bAlpha = clamp((zNorm - 0.15) * 1.4, 0.35, 1);
        ctx.save();
        ctx.globalAlpha = bAlpha;
        drawOpticalStar(ctx, 56, 26, 4.2, '#ffffff', 0.4, t + 1);
        ctx.restore();
        break;
      }

      case 'spiral_galaxy': {
        ctx.save();
        ctx.rotate(p.angle || -0.45);
        ctx.scale(1.0, p.tilt || 0.42);
        ctx.rotate(t * 0.08);

        // Soft glowing galactic halo
        var gh = ctx.createRadialGradient(0, 0, 8, 0, 0, 145);
        gh.addColorStop(0, p.coreColor || '#fff4d4');
        gh.addColorStop(0.32, 'rgba(215, 218, 255, 0.48)');
        gh.addColorStop(0.72, 'rgba(135, 165, 245, 0.16)');
        gh.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gh;
        ctx.beginPath();
        ctx.arc(0, 0, 145, 0, Math.PI * 2);
        ctx.fill();

        // Spiral arms with star knots
        var rngS = createRng(seed + 33);
        for (var arm = 0; arm < (p.arms || 2); arm++) {
          var baseA = (arm / (p.arms || 2)) * Math.PI * 2;
          for (var st = 0; st < 75; st++) {
            var u = st / 75;
            var theta = baseA + u * Math.PI * 2.5;
            var rad = 12 + u * 124;
            var px = Math.cos(theta) * rad + (rngS() - 0.5) * 14;
            var py = Math.sin(theta) * rad + (rngS() - 0.5) * 14;
            var pr = (1 - u * 0.6) * (3.5 + rngS() * 6);
            ctx.fillStyle = u < 0.3 ? 'rgba(255, 244, 210, 0.32)' : 'rgba(182, 212, 255, 0.24)';
            ctx.beginPath();
            ctx.arc(px, py, pr, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Bright core
        var coreG = ctx.createRadialGradient(0, 0, 2, 0, 0, 38);
        coreG.addColorStop(0, '#ffffff');
        coreG.addColorStop(0.5, 'rgba(255, 238, 190, 0.85)');
        coreG.addColorStop(1, 'rgba(255, 238, 190, 0)');
        ctx.fillStyle = coreG;
        ctx.beginPath();
        ctx.arc(0, 0, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.companions) {
          drawOpticalStar(ctx, -42, -52, 6, '#ffecc2', 0, t);
          drawOpticalStar(ctx, 56, 46, 5, '#e6eeff', 0, t);
        }
        break;
      }

      case 'sombrero_galaxy': {
        ctx.save();
        ctx.rotate(-0.18);
        // Bulge halo
        var bh = ctx.createRadialGradient(0, 0, 6, 0, 0, 88);
        bh.addColorStop(0, '#fff7dc');
        bh.addColorStop(0.45, 'rgba(255, 234, 185, 0.48)');
        bh.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = bh;
        ctx.beginPath();
        ctx.ellipse(0, 0, 128, 62, 0, 0, Math.PI * 2);
        ctx.fill();
        // Luminous rim disk
        ctx.fillStyle = 'rgba(255, 244, 215, 0.85)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 134, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        // Iconic dark dust lane across edge
        ctx.strokeStyle = 'rgba(12, 10, 24, 0.88)';
        ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.ellipse(0, 4, 130, 14, 0, 0.08, Math.PI - 0.08);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'pleiades': {
        // 7 sapphire sister stars wrapped in wispy blue reflection nebulosity
        var sisters = [
          [-56, -24, 10], [-22, -46, 9], [16, -22, 11.5], [58, -14, 9.5],
          [-16, 18, 10.5], [24, 28, 9], [-52, 34, 7.5]
        ];
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (var pl = 0; pl < sisters.length; pl++) {
          var s = sisters[pl];
          var vg = ctx.createRadialGradient(s[0], s[1], 4, s[0], s[1], 68);
          vg.addColorStop(0, 'rgba(115, 195, 255, 0.34)');
          vg.addColorStop(0.55, 'rgba(72, 145, 255, 0.14)');
          vg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = vg;
          ctx.beginPath();
          ctx.arc(s[0], s[1], 68, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        for (var pl2 = 0; pl2 < sisters.length; pl2++) {
          var s2 = sisters[pl2];
          drawOpticalStar(ctx, s2[0], s2[1], s2[2] * 0.72, '#8cd6ff', 1.25, t + pl2);
        }
        break;
      }

      case 'owl_cluster': {
        // NGC 457 Owl Cluster: two big bright sparkling eyes + spread wings!
        var rngO = createRng(457);
        for (var oc = 0; oc < 45; oc++) {
          var ox = (rngO() - 0.5) * 190;
          var oy = (rngO() - 0.5) * 160;
          drawOpticalStar(ctx, ox, oy, 1.3 + rngO() * 2.0, oc % 3 === 0 ? '#ffe6a8' : '#b8e8ff', 0.25, t + oc);
        }
        // Subtle owl wing curves of stars
        var wingStars = [
          [-68, -22], [-44, -8], [-22, 8], [22, 8], [44, -8], [68, -22],
          [-14, 34], [0, 48], [14, 34]
        ];
        for (var ws = 0; ws < wingStars.length; ws++) {
          drawOpticalStar(ctx, wingStars[ws][0], wingStars[ws][1], 3.4, '#d8f2ff', 0.5, t + ws);
        }
        // Two iconic bright owl eyes (Phi Cas + companion)!
        drawOpticalStar(ctx, -20, -34, 11, '#ffe48a', 1.3, t);
        drawOpticalStar(ctx, 20, -30, 8.5, '#a8e8ff', 1.1, t + 1);
        break;
      }

      case 'globular_cluster': {
        var rngGb = createRng(p.seed || 1515);
        var cg = ctx.createRadialGradient(0, 0, 2, 0, 0, 105);
        cg.addColorStop(0, 'rgba(255, 250, 224, 0.92)');
        cg.addColorStop(0.28, 'rgba(255, 232, 175, 0.45)');
        cg.addColorStop(0.68, 'rgba(175, 205, 255, 0.14)');
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(0, 0, 105, 0, Math.PI * 2);
        ctx.fill();

        var cnt = p.count || 260;
        for (var gb = 0; gb < cnt; gb++) {
          var radGb = Math.pow(rngGb(), 1.9) * 116;
          var angGb = rngGb() * Math.PI * 2;
          var gx = Math.cos(angGb) * radGb;
          var gy = Math.sin(angGb) * radGb;
          var sr = (1 - radGb / 135) * 2.2 + 0.65;
          ctx.fillStyle = gb % 4 === 0 ? '#ffe6a8' : gb % 5 === 0 ? '#bfe6ff' : '#ffffff';
          ctx.beginPath();
          ctx.arc(gx, gy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'ringed_star': {
        // Sparkling icy debris ring around bright star (Fomalhaut / Vega)
        ctx.save();
        ctx.rotate(-0.32);
        ctx.strokeStyle = p.ringColor || 'rgba(255, 224, 155, 0.72)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.ellipse(0, 0, 108, 108 * (p.tilt || 0.45), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 252, 235, 0.65)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 108, 108 * (p.tilt || 0.45), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        drawOpticalStar(ctx, 0, 0, 16, p.starColor || '#e4f6ff', 1.5, t);
        break;
      }

      case 'open_cluster': {
        var rngOc = createRng(p.seed || 777);
        var pal = p.palette || ['#ffffff', '#a6e4ff', '#ffe28a'];
        var total = p.count || 70;
        for (var k = 0; k < total; k++) {
          var radOc = Math.pow(rngOc(), 0.75) * 124;
          var angOc = rngOc() * Math.PI * 2;
          var rStar = 1.2 + Math.pow(rngOc(), 2.2) * 5.2;
          drawOpticalStar(
            ctx,
            Math.cos(angOc) * radOc,
            Math.sin(angOc) * radOc,
            rStar,
            pal[k % pal.length],
            rStar > 3.6 ? 0.85 : 0,
            t + k * 0.5
          );
        }
        if (p.centerOrange) {
          drawOpticalStar(ctx, 0, 0, 9.5, '#ff9d4c', 1.2, t);
        }
        break;
      }

      default: {
        drawOpticalStar(ctx, 0, 0, 18, p.color || '#cceeff', 1.6, t);
        if (p.companion) {
          var ca = t * 0.9;
          drawOpticalStar(ctx, Math.cos(ca) * 58, Math.sin(ca) * 32, 5.5, '#ffe8a8', 0.5, t + 1);
        }
        break;
      }
    }

    ctx.restore();

    // Subtle optical lens sheen & soft reticle ticks inside eyepiece
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 232, 165, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(half - 24, half);
    ctx.lineTo(half - 10, half);
    ctx.moveTo(half + 10, half);
    ctx.lineTo(half + 24, half);
    ctx.moveTo(half, half - 24);
    ctx.lineTo(half, half - 10);
    ctx.moveTo(half, half + 10);
    ctx.lineTo(half, half + 24);
    ctx.stroke();

    // Curved glass reflection highlight
    var sheen = ctx.createLinearGradient(0, 0, size * 0.6, size * 0.6);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.11)');
    sheen.addColorStop(0.35, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();
  }

  // =========================================================================
  // 5. Optional Real Photo Preloader (Graceful Offline Fallback)
  // =========================================================================
  function tryLoadPhoto(obj) {
    state.photoReady = false;
    state.photoImg = null;
    state.showPhoto = false;
    updatePhotoToggleUI();

    if (!config.enablePhotos || !obj || !obj.photoUrl || typeof Image === 'undefined') return;

    var cached = state.photoCache[obj.id];
    if (cached === 'error') return;
    if (cached && cached.complete && cached.naturalWidth > 0) {
      state.photoImg = cached;
      state.photoReady = true;
      updatePhotoToggleUI();
      return;
    }

    var img = new Image();
    img.decoding = 'async';
    img.onload = function () {
      state.photoCache[obj.id] = img;
      if (state.isOpen && state.currentObj && state.currentObj.id === obj.id) {
        state.photoImg = img;
        state.photoReady = true;
        updatePhotoToggleUI();
      }
    };
    img.onerror = function () {
      state.photoCache[obj.id] = 'error';
    };
    img.src = obj.photoUrl;
  }

  function updatePhotoToggleUI() {
    if (!state.photoBtn) return;
    state.photoBtn.hidden = !state.photoReady;
    state.photoBtn.textContent = state.showPhoto ? '🔭 アニメで みる' : '📷 ほんものの しゃしん';
    if (state.creditEl) {
      state.creditEl.textContent = state.showPhoto && state.currentObj && state.currentObj.photoCredit
        ? 'Photo: ' + state.currentObj.photoCredit
        : '';
    }
  }

  // =========================================================================
  // 6. Eyepiece Overlay DOM & Animation Loop (iPad Landscape Friendly)
  // =========================================================================
  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.tele-v2-overlay {',
      '  position: fixed; inset: 0; z-index: 65;',
      '  display: flex; align-items: center; justify-content: center;',
      '  background: radial-gradient(circle at center, rgba(4, 10, 28, 0.86) 0%, rgba(1, 3, 10, 0.94) 100%);',
      '  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);',
      '  opacity: 0; pointer-events: none; transition: opacity 0.28s ease;',
      '  padding: max(16px, env(safe-area-inset-top)) max(22px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(22px, env(safe-area-inset-left));',
      '  font-family: "Hiragino Maru Gothic ProN", "Yu Maru Gothic", "Rounded Mplus 1c", system-ui, sans-serif;',
      '  touch-action: manipulation;',
      '}',
      '.tele-v2-overlay.open { opacity: 1; pointer-events: auto; }',
      '.tele-v2-shell {',
      '  display: flex; align-items: center; justify-content: center; gap: clamp(18px, 3vw, 42px);',
      '  max-width: min(94vw, 960px); width: 100%;',
      '  transform: scale(0.84); transition: transform 0.36s cubic-bezier(0.18, 1.22, 0.36, 1);',
      '}',
      '.tele-v2-overlay.open .tele-v2-shell { transform: scale(1); }',
      '.tele-v2-lens-wrap {',
      '  position: relative; flex-shrink: 0;',
      '  width: min(72vh, 48vw, 440px); height: min(72vh, 48vw, 440px);',
      '  border-radius: 50%; padding: 10px;',
      '  background: linear-gradient(145deg, #d8b36a 0%, #6e5225 48%, #c9a156 100%);',
      '  box-shadow: 0 0 0 6px rgba(15, 22, 46, 0.95), 0 18px 54px rgba(0, 0, 0, 0.78), 0 0 42px rgba(145, 212, 255, 0.24);',
      '}',
      '.tele-v2-lens-inner {',
      '  position: relative; width: 100%; height: 100%; border-radius: 50%; overflow: hidden;',
      '  background: #020510; border: 3px solid #161d34;',
      '}',
      '.tele-v2-canvas { width: 100%; height: 100%; display: block; cursor: pointer; }',
      '.tele-v2-zoom-tag {',
      '  position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%);',
      '  padding: 4px 12px; border-radius: 999px; pointer-events: none;',
      '  background: rgba(8, 14, 34, 0.78); border: 1px solid rgba(255, 224, 138, 0.45);',
      '  color: #ffe8a3; font-size: 14px; font-weight: 800; letter-spacing: 0.06em;',
      '}',
      '.tele-v2-card {',
      '  flex: 1 1 280px; max-width: 390px; display: flex; flex-direction: column; gap: 14px;',
      '  padding: 22px 24px; border-radius: 26px;',
      '  background: rgba(12, 22, 54, 0.82); border: 1.5px solid rgba(190, 224, 255, 0.3);',
      '  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.55); color: #f7fbff;',
      '}',
      '.tele-v2-toprow { display: flex; align-items: center; justify-content: space-between; gap: 10px; }',
      '.tele-v2-badge {',
      '  display: inline-flex; align-items: center; padding: 5px 14px; border-radius: 999px;',
      '  background: rgba(255, 224, 138, 0.18); border: 1px solid rgba(255, 224, 138, 0.48);',
      '  color: #ffe89c; font-size: 15px; font-weight: 800;',
      '}',
      '.tele-v2-close {',
      '  width: 44px; height: 44px; border-radius: 999px; border: 1.5px solid rgba(255, 255, 255, 0.3);',
      '  background: rgba(255, 255, 255, 0.12); color: #fff; font-size: 22px; font-weight: 800;',
      '  cursor: pointer; display: flex; align-items: center; justify-content: center;',
      '}',
      '.tele-v2-name { font-size: clamp(26px, 3.2vw, 36px); font-weight: 800; line-height: 1.2; color: #fff8dc; text-shadow: 0 0 14px rgba(255, 220, 120, 0.45); }',
      '.tele-v2-short { font-size: clamp(16px, 1.9vw, 20px); font-weight: 700; color: #cde8ff; line-height: 1.4; }',
      '.tele-v2-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 4px; }',
      '.tele-v2-btn {',
      '  flex: 1 1 auto; min-height: 48px; padding: 10px 16px; border-radius: 999px;',
      '  font: inherit; font-size: 16px; font-weight: 800; cursor: pointer;',
      '  display: inline-flex; align-items: center; justify-content: center; gap: 6px;',
      '  border: 1.5px solid rgba(190, 224, 255, 0.38); background: rgba(255, 255, 255, 0.12); color: #fff;',
      '  transition: transform 0.15s ease;',
      '}',
      '.tele-v2-btn:active { transform: scale(0.95); }',
      '.tele-v2-btn.primary { background: linear-gradient(135deg, #fff0a8, #ffd054); color: #1f1400; border-color: #fff2b2; }',
      '.tele-v2-btn[hidden] { display: none; }',
      '.tele-v2-meta { display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: rgba(215, 232, 255, 0.78); margin-top: 2px; }',
      '@media (max-width: 720px) {',
      '  .tele-v2-shell { flex-direction: column; gap: 14px; }',
      '  .tele-v2-lens-wrap { width: min(52vh, 72vw, 310px); height: min(52vh, 72vw, 310px); }',
      '  .tele-v2-card { width: 100%; max-width: 440px; padding: 16px 18px; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function ensureOverlay() {
    if (state.overlayEl || typeof document === 'undefined' || !document.body) return;
    injectStyles();

    var overlay = document.createElement('div');
    overlay.className = 'tele-v2-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'ぼうえんきょう で のぞく');

    overlay.innerHTML = [
      '<div class="tele-v2-shell">',
      '  <div class="tele-v2-lens-wrap">',
      '    <div class="tele-v2-lens-inner">',
      '      <canvas class="tele-v2-canvas"></canvas>',
      '      <div class="tele-v2-zoom-tag">×60</div>',
      '    </div>',
      '  </div>',
      '  <div class="tele-v2-card">',
      '    <div class="tele-v2-toprow">',
      '      <span class="tele-v2-badge"></span>',
      '      <button type="button" class="tele-v2-close" aria-label="とじる">✕</button>',
      '    </div>',
      '    <div class="tele-v2-name"></div>',
      '    <div class="tele-v2-short"></div>',
      '    <div class="tele-v2-actions">',
      '      <button type="button" class="tele-v2-btn primary tele-v2-zoom-btn">🔍 もっと ズーム</button>',
      '      <button type="button" class="tele-v2-btn tele-v2-speak-btn">🔊 きく</button>',
      '      <button type="button" class="tele-v2-btn tele-v2-photo-btn" hidden>📷 ほんものの しゃしん</button>',
      '    </div>',
      '    <div class="tele-v2-meta">',
      '      <span class="tele-v2-count"></span>',
      '      <span class="tele-v2-credit"></span>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('');

    var parent = config.container || document.body;
    parent.appendChild(overlay);

    state.overlayEl = overlay;
    state.lensWrapEl = overlay.querySelector('.tele-v2-lens-wrap');
    state.canvasEl = overlay.querySelector('.tele-v2-canvas');
    state.ctx = state.canvasEl.getContext('2d');
    state.badgeEl = overlay.querySelector('.tele-v2-badge');
    state.nameEl = overlay.querySelector('.tele-v2-name');
    state.shortEl = overlay.querySelector('.tele-v2-short');
    state.zoomBtn = overlay.querySelector('.tele-v2-zoom-btn');
    state.zoomReadoutEl = overlay.querySelector('.tele-v2-zoom-tag');
    state.photoBtn = overlay.querySelector('.tele-v2-photo-btn');
    state.countEl = overlay.querySelector('.tele-v2-count');
    state.creditEl = overlay.querySelector('.tele-v2-credit');

    overlay.querySelector('.tele-v2-close').addEventListener('click', function (ev) {
      ev.stopPropagation();
      close();
    });
    overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay) close();
    });
    state.zoomBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      setZoomLevel((state.zoomIndex + 1) % ZOOM_STEPS.length);
    });
    state.canvasEl.addEventListener('click', function (ev) {
      ev.stopPropagation();
      setZoomLevel((state.zoomIndex + 1) % ZOOM_STEPS.length);
    });
    overlay.querySelector('.tele-v2-speak-btn').addEventListener('click', function (ev) {
      ev.stopPropagation();
      replayVoice();
    });
    state.photoBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (!state.photoReady) return;
      state.showPhoto = !state.showPhoto;
      playZoomSound(state.showPhoto);
      updatePhotoToggleUI();
    });
  }

  function resizeLensCanvas() {
    if (!state.canvasEl || !state.ctx) return;
    var rect = state.canvasEl.getBoundingClientRect();
    var size = Math.max(220, Math.round(rect.width || 360));
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    state.canvasSize = size;
    state.canvasEl.width = Math.floor(size * dpr);
    state.canvasEl.height = Math.floor(size * dpr);
    state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function renderLoop(now) {
    if (!state.isOpen || !state.currentObj) {
      state.rafId = 0;
      return;
    }
    state.rafId = global.requestAnimationFrame(renderLoop);
    if (!state.ctx) return;

    // Smooth optical zoom interpolation
    state.displayZoom += (state.targetZoom - state.displayZoom) * 0.14;
    var size = state.canvasSize;
    var t = now * 0.001;

    if (state.showPhoto && state.photoReady && state.photoImg) {
      state.ctx.clearRect(0, 0, size, size);
      var img = state.photoImg;
      var zScale = 1.0 + clamp(Math.log(Math.max(10, state.displayZoom)) / Math.log(150) - 0.4, 0, 0.75) * 0.65;
      var cover = Math.max(size / img.naturalWidth, size / img.naturalHeight) * zScale;
      var dw = img.naturalWidth * cover;
      var dh = img.naturalHeight * cover;
      state.ctx.drawImage(img, (size - dw) * 0.5, (size - dh) * 0.5, dw, dh);
      // Soft eyepiece vignette over photo
      var vig = state.ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.38, size * 0.5, size * 0.5, size * 0.52);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.45)');
      state.ctx.fillStyle = vig;
      state.ctx.fillRect(0, 0, size, size);
    } else {
      renderEyepieceScene(state.ctx, size, state.currentObj, state.displayZoom, t);
    }
  }

  function setZoomLevel(idx) {
    state.zoomIndex = ((idx % ZOOM_STEPS.length) + ZOOM_STEPS.length) % ZOOM_STEPS.length;
    state.targetZoom = ZOOM_STEPS[state.zoomIndex];
    if (state.zoomReadoutEl) {
      state.zoomReadoutEl.textContent = '×' + state.targetZoom;
    }
    if (state.zoomBtn) {
      state.zoomBtn.textContent = state.zoomIndex === ZOOM_STEPS.length - 1 ? '🔍 ひろく みる' : '🔍 もっと ズーム';
    }
    playZoomSound(state.zoomIndex > 0);
  }

  // =========================================================================
  // 7. Object Resolution, Opening, Hit Testing & Star Hints
  // =========================================================================
  function normalizeConstellationId(id) {
    return CONSTELLATION_ALIASES[id] || id;
  }

  function resolveObject(constellationId, starIndex) {
    var cid = normalizeConstellationId(constellationId);
    var list = OBJECTS_BY_CONSTELLATION[cid];
    if (!list || list.length === 0) return null;

    if (typeof starIndex === 'number' && starIndex >= 0) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].starIndices && list[i].starIndices.indexOf(starIndex) !== -1) {
          return list[i];
        }
      }
    }
    // Forgiving fallback for 5-year-olds: return primary object for this constellation
    for (var j = 0; j < list.length; j++) {
      if (list[j].primary) return list[j];
    }
    return list[0];
  }

  function inspectObject(objectOrId, options) {
    var obj = typeof objectOrId === 'string' ? OBJECT_BY_ID[objectOrId] : objectOrId;
    if (!obj) return null;

    ensureOverlay();
    state.currentObj = obj;
    state.isOpen = true;
    state.openTime = global.performance ? global.performance.now() : Date.now();
    state.zoomIndex = 1; // Default nice x60 view
    state.displayZoom = 1.5; // Starts zoomed-out and smoothly zooms in!
    state.targetZoom = ZOOM_STEPS[state.zoomIndex];
    state.originX = options && Number.isFinite(options.originX) ? options.originX : (global.innerWidth || 1024) * 0.5;
    state.originY = options && Number.isFinite(options.originY) ? options.originY : (global.innerHeight || 768) * 0.5;

    var discovered = saveDiscovered(obj.id);

    if (state.badgeEl) state.badgeEl.textContent = obj.badge;
    if (state.nameEl) state.nameEl.textContent = obj.name;
    if (state.shortEl) state.shortEl.textContent = obj.shortLabel;
    if (state.zoomReadoutEl) state.zoomReadoutEl.textContent = '×' + state.targetZoom;
    if (state.zoomBtn) state.zoomBtn.textContent = '🔍 もっと ズーム';
    if (state.countEl) state.countEl.textContent = '🔭 みつけた ほし: ' + discovered.length + ' / ' + OBJECTS.length;

    tryLoadPhoto(obj);

    if (state.overlayEl) {
      state.overlayEl.classList.add('open');
      resizeLensCanvas();
    }

    playZoomSound(true);
    speakShortVoice(obj);

    if (!state.rafId && typeof global.requestAnimationFrame === 'function') {
      state.rafId = global.requestAnimationFrame(renderLoop);
    }
    if (typeof config.onOpen === 'function') {
      try {
        config.onOpen(obj);
      } catch (_) {}
    }
    return obj;
  }

  function inspect(constellationId, starIndex, options) {
    var obj = resolveObject(constellationId, starIndex);
    if (!obj) return null;
    return inspectObject(obj, options);
  }

  function close() {
    if (!state.isOpen) return;
    state.isOpen = false;
    state.currentObj = null;
    stopVoice();
    if (state.overlayEl) {
      state.overlayEl.classList.remove('open');
    }
    if (state.rafId && typeof global.cancelAnimationFrame === 'function') {
      global.cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    if (typeof config.onClose === 'function') {
      try {
        config.onClose();
      } catch (_) {}
    }
  }

  function replayVoice() {
    if (state.currentObj) speakShortVoice(state.currentObj);
  }

  function normalizePlacedTargets(placedTargets) {
    if (!placedTargets) return [];
    if (Array.isArray(placedTargets)) return placedTargets;
    if (typeof placedTargets.values === 'function') {
      return Array.from(placedTargets.values());
    }
    return [];
  }

  /**
   * Forgiving 5yo-friendly star hit-tester for completed constellations.
   * Each entry in placedTargets may look like game.js's target:
   *   { c: { id }, cx, cy, size, pts: [{ x, y, mag }] }
   * OR a simplified descriptor:
   *   { id, placed: true, cx, cy, size, pts }
   */
  function handleTap(x, y, placedTargets) {
    if (state.isOpen) return { hit: false };
    var targets = normalizePlacedTargets(placedTargets);
    var best = null;
    var bestDist = Infinity;
    var hitRadius = 42; // Forgiving finger radius for 5yo on iPad

    for (var i = 0; i < targets.length; i++) {
      var t = targets[i];
      if (!t) continue;
      if (t.placed === false) continue;
      var cid = (t.c && t.c.id) || t.id;
      if (!cid) continue;

      if (Array.isArray(t.pts) && t.pts.length > 0) {
        for (var s = 0; s < t.pts.length; s++) {
          var pt = t.pts[s];
          var d = Math.hypot(x - pt.x, y - pt.y);
          if (d <= hitRadius && d < bestDist) {
            bestDist = d;
            best = { constellationId: cid, starIndex: s, x: pt.x, y: pt.y };
          }
        }
      } else if (Number.isFinite(t.cx) && Number.isFinite(t.cy)) {
        var dc = Math.hypot(x - t.cx, y - t.cy);
        var rad = Math.max(hitRadius, (t.size || 120) * 0.42);
        if (dc <= rad && dc < bestDist) {
          bestDist = dc;
          best = { constellationId: cid, starIndex: -1, x: t.cx, y: t.cy };
        }
      }
    }

    if (!best) return { hit: false };

    var obj = inspect(best.constellationId, best.starIndex, {
      originX: best.x,
      originY: best.y
    });
    if (!obj) return { hit: false };

    return {
      hit: true,
      object: obj,
      constellationId: best.constellationId,
      starIndex: best.starIndex
    };
  }

  /**
   * Draws gentle sparkling telescope-peek rings around featured stars of placed constellations
   * so kids naturally discover that completed stars can be tapped to zoom in!
   */
  function drawStarHints(ctx, placedTargets, now) {
    if (!ctx) return;
    var targets = normalizePlacedTargets(placedTargets);
    var t = (now || (global.performance ? global.performance.now() : Date.now())) * 0.001;

    ctx.save();
    for (var i = 0; i < targets.length; i++) {
      var target = targets[i];
      if (!target || target.placed === false || !Array.isArray(target.pts)) continue;
      var cid = normalizeConstellationId((target.c && target.c.id) || target.id);
      var objs = OBJECTS_BY_CONSTELLATION[cid];
      if (!objs || objs.length === 0) continue;

      // Highlight the primary star of each distinct object (max 2 subtle rings per constellation)
      var shown = 0;
      for (var j = 0; j < objs.length && shown < 2; j++) {
        var sIdx = objs[j].starIndices && objs[j].starIndices[0];
        var pt = target.pts[sIdx];
        if (!pt) continue;
        shown++;
        var pulse = 0.5 + 0.5 * Math.sin(t * 2.8 + i * 1.1 + j * 1.7);
        var ringR = 11 + pulse * 5;
        ctx.strokeStyle = 'rgba(255, 232, 148, ' + (0.28 + pulse * 0.36) + ')';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  /**
   * Optional non-intrusive canvas tap binder: only fires on short clean taps (<14px move),
   * never interfering with puzzle drag-and-drop!
   */
  function attachToCanvas(canvas, getPlacedTargetsFn) {
    detachFromCanvas();
    if (!canvas || typeof getPlacedTargetsFn !== 'function') return;

    state.attachedCanvas = canvas;
    state.attachedGetter = getPlacedTargetsFn;

    state.onCanvasDown = function (ev) {
      if (state.isOpen) return;
      if (global.Story && typeof global.Story.isOpen === 'function' && global.Story.isOpen()) return;
      state.pointerDownPos = { x: ev.clientX, y: ev.clientY, time: Date.now(), pointerId: ev.pointerId };
    };

    state.onCanvasUp = function (ev) {
      if (!state.pointerDownPos || ev.pointerId !== state.pointerDownPos.pointerId) return;
      var down = state.pointerDownPos;
      state.pointerDownPos = null;
      var moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y);
      var elapsed = Date.now() - down.time;
      if (moved > 14 || elapsed > 550) return;

      var rect = canvas.getBoundingClientRect();
      var cx = ev.clientX - rect.left;
      var cy = ev.clientY - rect.top;
      var placed = state.attachedGetter();
      handleTap(cx, cy, placed);
    };

    canvas.addEventListener('pointerdown', state.onCanvasDown);
    canvas.addEventListener('pointerup', state.onCanvasUp);
  }

  function detachFromCanvas() {
    if (state.attachedCanvas) {
      if (state.onCanvasDown) state.attachedCanvas.removeEventListener('pointerdown', state.onCanvasDown);
      if (state.onCanvasUp) state.attachedCanvas.removeEventListener('pointerup', state.onCanvasUp);
    }
    state.attachedCanvas = null;
    state.attachedGetter = null;
    state.onCanvasDown = null;
    state.onCanvasUp = null;
    state.pointerDownPos = null;
  }

  // =========================================================================
  // 8. Lifecycle & Public API
  // =========================================================================
  function onResize() {
    if (state.isOpen) resizeLensCanvas();
  }

  function init(options) {
    if (options && typeof options === 'object') {
      if (options.container) config.container = options.container;
      if (typeof options.onOpen === 'function') config.onOpen = options.onOpen;
      if (typeof options.onClose === 'function') config.onClose = options.onClose;
      if (typeof options.speak === 'function') config.speak = options.speak;
      if (typeof options.enablePhotos === 'boolean') config.enablePhotos = options.enablePhotos;
      if (options.canvas && typeof options.getPlacedTargets === 'function') {
        attachToCanvas(options.canvas, options.getPlacedTargets);
      }
    }

    if (!state.initialized && typeof global.addEventListener === 'function') {
      global.addEventListener('resize', onResize);
      state.initialized = true;
    }

    return Telescope;
  }

  function destroy() {
    close();
    detachFromCanvas();
    if (state.initialized && typeof global.removeEventListener === 'function') {
      global.removeEventListener('resize', onResize);
      state.initialized = false;
    }
    if (state.overlayEl && state.overlayEl.parentNode) {
      state.overlayEl.parentNode.removeChild(state.overlayEl);
    }
    state.overlayEl = null;
  }

  var Telescope = {
    init: init,
    destroy: destroy,
    getObjects: function (constellationId) {
      if (!constellationId) return OBJECTS.slice();
      var cid = normalizeConstellationId(constellationId);
      return (OBJECTS_BY_CONSTELLATION[cid] || []).slice();
    },
    resolveObject: resolveObject,
    inspect: inspect,
    inspectObject: inspectObject,
    handleTap: handleTap,
    attachToCanvas: attachToCanvas,
    detachFromCanvas: detachFromCanvas,
    drawStarHints: drawStarHints,
    close: close,
    isOpen: function () {
      return state.isOpen;
    },
    setZoomLevel: setZoomLevel,
    replayVoice: replayVoice,
    getDiscovered: loadDiscovered
  };

  if (typeof global !== 'undefined') {
    global.Telescope = Telescope;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Telescope;
  }
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
