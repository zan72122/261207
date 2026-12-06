/**
 * v2/lanes/picture.js — 星座型はめゲーム v2 レーン2（変身・衣装担当）
 *
 * 担当仕様:
 *   - 仕様2「線→絵→本物 の3段変身」:
 *       星座がはまると
 *         1. 線が結ばれる (phase: 'lines')
 *         2. 星の並びに重なる星座絵が浮かぶ (phase: 'picture')
 *         3. 本物の写真と固有の音へ進む (phase: 'real')
 *       声は「絵＋短い紹介＋星の事実」の3点セット（短く・5歳児向けひらがな主体）。
 *       完成後に星座をタップすると何度でも再生できる。
 *   - 仕様3「星の衣装係（全20星座）」:
 *       星座絵を「綱（カーテンロープ）」または「スワイプ」でなめらかに出し入れできる。
 *       絵をどけても、その下にある「目印の星」がそのまま空に残って輝くことを確かめられる。
 *
 * 対象:
 *   - 5歳児向け・文字に頼らない・iPad横画面前提・正確な操作を要求しない
 *   - 既存の遊び（ドラッグ・吸着・ヒント段階化・やさしいモード・ひらがな・声）を壊さない
 *   - 外部CDN依存なし（本物の写真表示用の実在公開画像URLを除く。読み込み失敗・オフライン時は
 *     全20星座それぞれの精密なCanvas描画へ自動フォールバック）
 *
 * ---------------------------------------------------------------------------
 * 本物の写真 出典・ライセンス一覧（全20星座 / Wikimedia Commons 公開画像 + Canvas代替）
 * ---------------------------------------------------------------------------
 * すべて Wikimedia Commons の実在ファイル（Special:FilePath 経由でサムネイル取得）。
 * ネットワーク未接続・読み込み遅延/失敗時は、同梱の精密Canvas描画が即座に表示されます。
 *
 *  1. big_dipper (北斗七星 / おおぐま):
 *     File:Brown_bear_(Ursus_arctos).jpg — Author: Mahbob Yusof / CC BY 2.0
 *     https://commons.wikimedia.org/wiki/File:Brown_bear_(Ursus_arctos).jpg
 *  2. leo (しし座 / ライオン):
 *     File:Lion_(Panthera_leo)_male_6y.jpg — Author: Charles J. Sharp / CC BY-SA 4.0
 *     https://commons.wikimedia.org/wiki/File:Lion_(Panthera_leo)_male_6y.jpg
 *  3. bootes (うしかい座 / 牧場のうし):
 *     File:Cow_grazing_in_meadow_-_USDA.jpg — Author: USDA / Public Domain
 *     https://commons.wikimedia.org/wiki/File:Cow_grazing_in_meadow_-_USDA.jpg
 *  4. corona_borealis (かんむり座 / かんむり):
 *     File:Reichskrone_Schatzkammer.jpg — Author: Gryffindor / Public Domain & CC BY-SA
 *     https://commons.wikimedia.org/wiki/File:Reichskrone_Schatzkammer.jpg
 *  5. virgo (おとめ座 / むぎのほ):
 *     File:Wheat_close-up.JPG — Author: Wikimedia Commons contributor / Public Domain / CC BY-SA
 *     https://commons.wikimedia.org/wiki/File:Wheat_close-up.JPG
 *  6. scorpius (さそり座 / サソリ):
 *     File:Pandinus_imperator_2009_G1.jpg — Author: George Chernilevsky / Public Domain
 *     https://commons.wikimedia.org/wiki/File:Pandinus_imperator_2009_G1.jpg
 *  7. cygnus (はくちょう座 / ハクチョウ):
 *     File:Cygnus_olor.jpg — Author: Andrew Dunn / CC BY-SA 2.0
 *     https://commons.wikimedia.org/wiki/File:Cygnus_olor.jpg
 *  8. lyra (こと座 / たてごと):
 *     File:Ur_lyre.jpg — Author: British Museum / Wikimedia Commons / CC BY-SA 2.0
 *     https://commons.wikimedia.org/wiki/File:Ur_lyre.jpg
 *  9. aquila (わし座 / ワシ):
 *     File:Golden_Eagle_(Aquila_chrysaetos).jpg — Author: Wikimedia Commons / CC BY 2.0
 *     https://commons.wikimedia.org/wiki/File:Golden_Eagle_(Aquila_chrysaetos).jpg
 * 10. sagittarius (いて座 / あまのがわ):
 *     File:Milky_Way_and_Sagittarius.JPG — Author: Alpsdake / CC BY-SA 4.0
 *     https://commons.wikimedia.org/wiki/File:Milky_Way_and_Sagittarius.JPG
 * 11. cassiopeia (カシオペヤ座 / よぞらのW):
 *     File:CassiopeiaCC.jpg — Author: Till Credner (AlltheSky.com) / CC BY-SA 3.0
 *     https://commons.wikimedia.org/wiki/File:CassiopeiaCC.jpg
 * 12. ursa_minor (こぐま座 / こぐま):
 *     File:Brown_Bear_Cubs.jpg — Author: U.S. Fish and Wildlife Service / Public Domain
 *     https://commons.wikimedia.org/wiki/File:Brown_Bear_Cubs.jpg
 * 13. pegasus (ペガスス座 / しろいうま):
 *     File:White_horse.jpg — Author: Wikimedia Commons / Public Domain / CC BY-SA
 *     https://commons.wikimedia.org/wiki/File:White_horse.jpg
 * 14. andromeda (アンドロメダ座 / アンドロメダ銀河):
 *     File:Andromeda_Galaxy_(also_known_as_Messier_31,_M31,_or_NGC_224).jpg
 *     Author: NASA/JPL-Caltech / Public Domain
 *     https://commons.wikimedia.org/wiki/File:Andromeda_Galaxy_(also_known_as_Messier_31,_M31,_or_NGC_224).jpg
 * 15. piscis_austrinus (みなみのうお座 / あおいさかな):
 *     File:Blue_fish_moving_in_the_Maldives.jpg — Author: Wikimedia Commons / CC BY-SA
 *     https://commons.wikimedia.org/wiki/File:Blue_fish_moving_in_the_Maldives.jpg
 * 16. orion (オリオン座 / オリオン大星雲):
 *     File:Orion_Nebula_(Hubble_Space_Telescope).jpg — Author: NASA, ESA, M. Robberto / Public Domain
 *     https://commons.wikimedia.org/wiki/File:Orion_Nebula_(Hubble_Space_Telescope).jpg
 * 17. auriga (ぎょしゃ座 / こやぎ):
 *     File:Goat_kid.jpg — Author: Wikimedia Commons / CC BY-SA
 *     https://commons.wikimedia.org/wiki/File:Goat_kid.jpg
 * 18. taurus (おうし座 / おうし):
 *     File:Highland_Cattle_bull.jpg — Author: Wikimedia Commons / CC BY-SA 2.0
 *     https://commons.wikimedia.org/wiki/File:Highland_Cattle_bull.jpg
 * 19. canis_major (おおいぬ座 / おおきないぬ):
 *     File:Golden_retriever.jpg — Author: Wikimedia Commons / CC BY-SA 3.0
 *     https://commons.wikimedia.org/wiki/File:Golden_retriever.jpg
 * 20. gemini (ふたご座 / ふたごのほし):
 *     File:GeminiCC.jpg — Author: Till Credner (AlltheSky.com) / CC BY-SA 3.0
 *     https://commons.wikimedia.org/wiki/File:GeminiCC.jpg
 *
 * ---------------------------------------------------------------------------
 * Public API: window.Picture
 * ---------------------------------------------------------------------------
 *   init(options)
 *   setSeason(season)
 *   reset()
 *   destroy()
 *   DATA / IDS / getData(id) / getAllData()
 *   triggerTransform(id, target, options)
 *   replay(id, target, options)
 *   getTransformState(id)
 *   showRealCard(id, anchorPos, options)
 *   hideRealCard()
 *   isRealCardOpen()
 *   getVoiceScript(id)
 *   speakThreePart(id, options)
 *   stopVoice()
 *   playSignatureSound(id)
 *   setCostume(id, amount, options)
 *   getCostume(id)
 *   setAllCostumes(amount, options)
 *   toggleCostume(id)
 *   toggleAllCostumes()
 *   setRopeVisible(visible)
 *   drawCostume(ctx, id, target, now, options)
 *   drawAll(ctx, targets, placed, now, options)
 *   drawRealFallbackCanvas(ctx, id, x, y, w, h)
 *   handlePointerDown(ev, targets, placed)
 *   handlePointerMove(ev)
 *   handlePointerUp(ev)
 */
(function (global) {
  'use strict';

  // =========================================================================
  // 1. Utilities & Constants
  // =========================================================================

  var TIMING = {
    LINE_END: 0.85,     // Stage 1: 線が結ばれる (0.00s - 0.85s)
    PICTURE_END: 2.15,  // Stage 2: 星座絵が浮かぶ (0.85s - 2.15s)
    REAL_START: 2.15,   // Stage 3: 本物の写真と固有の音 (2.15s+)
    CARD_AUTO_MS: 9500  // 本物カードの自動クローズ（操作があれば延長）
  };

  var ID_ALIASES = {
    ursa_major: 'big_dipper',
    pisces: 'piscis_austrinus'
  };

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    var inv = 1 - clamp(t, 0, 1);
    return 1 - inv * inv * inv;
  }

  function easeOutBack(t) {
    var x = clamp(t, 0, 1);
    var c1 = 1.70158;
    var c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  function easeInOutSine(t) {
    var x = clamp(t, 0, 1);
    return -(Math.cos(Math.PI * x) - 1) * 0.5;
  }

  function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  }

  function commonsThumb(filename, width) {
    return (
      'https://commons.wikimedia.org/wiki/Special:FilePath/' +
      encodeURIComponent(filename) +
      '?width=' +
      (width || 640)
    );
  }

  function commonsPage(filename) {
    return 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(filename);
  }

  function normalizeId(id) {
    if (!id) return '';
    var key = String(id).trim();
    return ID_ALIASES[key] || key;
  }

  // =========================================================================
  // 2. All 20 Constellations Data (絵・短い紹介・星の事実・本物写真・固有音・目印星)
  // =========================================================================

  var ENTRIES_LIST = [
    // ----- 春の空 (spring) -----
    {
      id: 'big_dipper',
      name: '北斗七星',
      hiragana: 'ほくとしちせい',
      season: 'spring',
      motif: 'おおぐまと ひしゃく',
      pictureIntro: 'おおきな くまと ひしゃくの え',
      shortDesc: 'みずを くむ ひしゃくの かたち だよ。',
      starFact: 'おおぐまざの ななつの あかるい ほしが ならぶよ。',
      landmarkIndices: [0, 1, 2, 3, 4, 5, 6],
      landmarkLabel: 'ななつの ほし',
      themeColor: '#ffd98e',
      accentColor: '#9be2ff',
      glowRgb: '255, 217, 142',
      soundType: 'bear_water',
      photoFile: 'Brown_bear_(Ursus_arctos).jpg',
      photoLabel: 'ほんものの ひぐま',
      photoCredit: 'Mahbob Yusof (Wikimedia Commons)',
      photoLicense: 'CC BY 2.0'
    },
    {
      id: 'leo',
      name: 'しし座',
      hiragana: 'ししざ',
      season: 'spring',
      motif: 'らいおん',
      pictureIntro: 'たてがみが りっぱな らいおんの え',
      shortDesc: 'おおきな こえで ほえる らいおん だよ。',
      starFact: 'むねの レグルスは あおじろく ひかる いっとうせい だよ。',
      landmarkIndices: [0, 2, 5, 8],
      landmarkLabel: 'レグルスと しっぽ',
      themeColor: '#ffc86b',
      accentColor: '#fff1b5',
      glowRgb: '255, 200, 107',
      soundType: 'lion_roar',
      photoFile: 'Lion_(Panthera_leo)_male_6y.jpg',
      photoLabel: 'ほんものの らいおん',
      photoCredit: 'Charles J. Sharp (Wikimedia Commons)',
      photoLicense: 'CC BY-SA 4.0'
    },
    {
      id: 'bootes',
      name: 'うしかい座',
      hiragana: 'うしかいざ',
      season: 'spring',
      motif: 'うしかい',
      pictureIntro: 'つえを もった うしかいの え',
      shortDesc: 'ぼくじょうで うしを まもる うしかい だよ。',
      starFact: 'アークトゥルスは オレンジいろに ひかる はるの いっとうせい だよ。',
      landmarkIndices: [0, 3, 6],
      landmarkLabel: 'オレンジの アークトゥルス',
      themeColor: '#ffb570',
      accentColor: '#b8f0a8',
      glowRgb: '255, 181, 112',
      soundType: 'cow_bell',
      photoFile: 'Cow_grazing_in_meadow_-_USDA.jpg',
      photoLabel: 'ぼくじょうの うし',
      photoCredit: 'USDA (Wikimedia Commons)',
      photoLicense: 'Public Domain'
    },
    {
      id: 'corona_borealis',
      name: 'かんむり座',
      hiragana: 'かんむりざ',
      season: 'spring',
      motif: 'きらきら かんむり',
      pictureIntro: 'ほうせきが ついた かんむりの え',
      shortDesc: 'まるく ならんだ きらきら かんむり だよ。',
      starFact: 'まんなかの アルフェッカが いちばん あかるく ひかるよ。',
      landmarkIndices: [1, 2, 3, 5],
      landmarkLabel: 'まんなかの アルフェッカ',
      themeColor: '#ffe38c',
      accentColor: '#ffa8dc',
      glowRgb: '255, 227, 140',
      soundType: 'crown_chime',
      photoFile: 'Reichskrone_Schatzkammer.jpg',
      photoLabel: 'ほんものの かんむり',
      photoCredit: 'Gryffindor (Wikimedia Commons)',
      photoLicense: 'Public Domain / CC BY-SA'
    },
    {
      id: 'virgo',
      name: 'おとめ座',
      hiragana: 'おとめざ',
      season: 'spring',
      motif: 'むぎのほの おとめ',
      pictureIntro: 'むぎのほを もった おとめの え',
      shortDesc: 'きんいろの むぎを もつ おとめ だよ。',
      starFact: 'ての スピカは しろっぽく あおく ひかる はるの いっとうせい だよ。',
      landmarkIndices: [0, 2, 4],
      landmarkLabel: 'しろい ほし スピカ',
      themeColor: '#d9ecff',
      accentColor: '#ffe49c',
      glowRgb: '217, 236, 255',
      soundType: 'wheat_flute',
      photoFile: 'Wheat_close-up.JPG',
      photoLabel: 'ほんものの むぎのほ',
      photoCredit: 'Wikimedia Commons',
      photoLicense: 'Public Domain / CC BY-SA'
    },

    // ----- 夏の空 (summer) -----
    {
      id: 'scorpius',
      name: 'さそり座',
      hiragana: 'さそりざ',
      season: 'summer',
      motif: 'さそり',
      pictureIntro: 'しっぽが くるんと まがった さそりの え',
      shortDesc: 'はさみと ながい しっぽの さそり だよ。',
      starFact: 'まんなかの アンタレスは あかく ひかる おおきな ほし だよ。',
      landmarkIndices: [1, 4, 10, 12],
      landmarkLabel: 'あかい アンタレスと しっぽ',
      themeColor: '#ff8a73',
      accentColor: '#ffd28c',
      glowRgb: '255, 138, 115',
      soundType: 'desert_scorpion',
      photoFile: 'Pandinus_imperator_2009_G1.jpg',
      photoLabel: 'ほんものの さそり',
      photoCredit: 'George Chernilevsky (Wikimedia Commons)',
      photoLicense: 'Public Domain'
    },
    {
      id: 'cygnus',
      name: 'はくちょう座',
      hiragana: 'はくちょうざ',
      season: 'summer',
      motif: 'はくちょう',
      pictureIntro: 'つばさを ひろげた はくちょうの え',
      shortDesc: 'ながい くびで とぶ しろい はくちょう だよ。',
      starFact: 'しっぽの デネブは あまのがわの うえで かがやくよ。',
      landmarkIndices: [0, 1, 2, 3, 5],
      landmarkLabel: 'おおきな じゅうじと デネブ',
      themeColor: '#e6f6ff',
      accentColor: '#9ce6ff',
      glowRgb: '230, 246, 255',
      soundType: 'swan_wing',
      photoFile: 'Cygnus_olor.jpg',
      photoLabel: 'ほんものの はくちょう',
      photoCredit: 'Andrew Dunn (Wikimedia Commons)',
      photoLicense: 'CC BY-SA 2.0'
    },
    {
      id: 'lyra',
      name: 'こと座',
      hiragana: 'ことざ',
      season: 'summer',
      motif: 'たてごと',
      pictureIntro: 'きんいろの たてごとの え',
      shortDesc: 'やさしい おとが なる がっき だよ。',
      starFact: 'いちばん あかるい ベガは あおじろい なつの いっとうせい だよ。',
      landmarkIndices: [0, 4, 5],
      landmarkLabel: 'あおじろい ベガ',
      themeColor: '#a6e5ff',
      accentColor: '#ffe08f',
      glowRgb: '166, 229, 255',
      soundType: 'lyra_harp',
      photoFile: 'Ur_lyre.jpg',
      photoLabel: 'ほんものの たてごと',
      photoCredit: 'British Museum (Wikimedia Commons)',
      photoLicense: 'CC BY-SA 2.0'
    },
    {
      id: 'aquila',
      name: 'わし座',
      hiragana: 'わしざ',
      season: 'summer',
      motif: 'わし',
      pictureIntro: 'おおきな つばさの わしの え',
      shortDesc: 'おおぞらを かっこよく とぶ わし だよ。',
      starFact: 'むねの アルタイルは ちきゅうから とても ちかい いっとうせい だよ。',
      landmarkIndices: [0, 1, 2],
      landmarkLabel: 'アルタイルと みっつのほし',
      themeColor: '#ffd596',
      accentColor: '#98dcff',
      glowRgb: '255, 213, 150',
      soundType: 'eagle_cry',
      photoFile: 'Golden_Eagle_(Aquila_chrysaetos).jpg',
      photoLabel: 'ほんものの わし',
      photoCredit: 'Wikimedia Commons',
      photoLicense: 'CC BY 2.0'
    },
    {
      id: 'sagittarius',
      name: 'いて座',
      hiragana: 'いてざ',
      season: 'summer',
      motif: 'ゆみやと やかん',
      pictureIntro: 'ゆみやと やかんの いての え',
      shortDesc: 'そらに ゆみやを ひく いて だよ。',
      starFact: 'あまのがわが いちばん こく みえる ばしょに あるよ。',
      landmarkIndices: [1, 2, 3, 5],
      landmarkLabel: 'やかんの かたち',
      themeColor: '#ffc98b',
      accentColor: '#a4d8ff',
      glowRgb: '255, 201, 139',
      soundType: 'bow_twang',
      photoFile: 'Milky_Way_and_Sagittarius.JPG',
      photoLabel: 'いてざの あまのがわ',
      photoCredit: 'Alpsdake (Wikimedia Commons)',
      photoLicense: 'CC BY-SA 4.0'
    },

    // ----- 秋の空 (autumn) -----
    {
      id: 'cassiopeia',
      name: 'カシオペヤ座',
      hiragana: 'かしおぺやざ',
      season: 'autumn',
      motif: 'おうひさま',
      pictureIntro: 'いすに すわる おうひさまの え',
      shortDesc: 'かんむりを かぶった おうひさま だよ。',
      starFact: 'いつつの ほしが ダブリューの かたちに ならぶよ。',
      landmarkIndices: [0, 1, 2, 3, 4],
      landmarkLabel: 'ダブリューの いつつのほし',
      themeColor: '#e0baff',
      accentColor: '#ffe099',
      glowRgb: '224, 186, 255',
      soundType: 'queen_harp',
      photoFile: 'CassiopeiaCC.jpg',
      photoLabel: 'ほんものの カシオペヤざ',
      photoCredit: 'Till Credner / AlltheSky.com (Wikimedia Commons)',
      photoLicense: 'CC BY-SA 3.0'
    },
    {
      id: 'ursa_minor',
      name: 'こぐま座',
      hiragana: 'こぐまざ',
      season: 'autumn',
      motif: 'こぐま',
      pictureIntro: 'しっぽが ながい こぐまの え',
      shortDesc: 'ちいさな ひしゃくの かわいい こぐま だよ。',
      starFact: 'しっぽの さきの ほっきょくせいは きたの そらで うごかないよ。',
      landmarkIndices: [0, 5, 6],
      landmarkLabel: 'しっぽの ほっきょくせい',
      themeColor: '#ffdfa8',
      accentColor: '#b4e8ff',
      glowRgb: '255, 223, 168',
      soundType: 'cub_bell',
      photoFile: 'Brown_Bear_Cubs.jpg',
      photoLabel: 'ほんものの こぐま',
      photoCredit: 'U.S. Fish and Wildlife Service (Wikimedia Commons)',
      photoLicense: 'Public Domain'
    },
    {
      id: 'pegasus',
      name: 'ペガスス座',
      hiragana: 'ぺがすすざ',
      season: 'autumn',
      motif: 'つばさの うま',
      pictureIntro: 'つばさが はえた しろい うまの え',
      shortDesc: 'そらを かける つばさの うま だよ。',
      starFact: 'よっつの ほしが あきの おおきな しかくを つくるよ。',
      landmarkIndices: [0, 1, 2, 3, 6],
      landmarkLabel: 'あきの おおきな しかく',
      themeColor: '#f0f5ff',
      accentColor: '#ffd79a',
      glowRgb: '240, 245, 255',
      soundType: 'horse_gallop',
      photoFile: 'White_horse.jpg',
      photoLabel: 'ほんものの しろいうま',
      photoCredit: 'Wikimedia Commons',
      photoLicense: 'Public Domain / CC BY-SA'
    },
    {
      id: 'andromeda',
      name: 'アンドロメダ座',
      hiragana: 'あんどろめだざ',
      season: 'autumn',
      motif: 'ほしの おひめさま',
      pictureIntro: 'ほしの ドレスの おひめさまの え',
      shortDesc: 'きらきら かがやく おひめさま だよ。',
      starFact: 'ちかくに とおい アンドロメダぎんがが ぼんやり みえるよ。',
      landmarkIndices: [0, 2, 3],
      landmarkLabel: 'ならぶ みっつの ほし',
      themeColor: '#ffc4eb',
      accentColor: '#b8d8ff',
      glowRgb: '255, 196, 235',
      soundType: 'galaxy_chime',
      photoFile: 'Andromeda_Galaxy_(also_known_as_Messier_31,_M31,_or_NGC_224).jpg',
      photoLabel: 'ほんものの アンドロメダぎんが',
      photoCredit: 'NASA/JPL-Caltech (Wikimedia Commons)',
      photoLicense: 'Public Domain'
    },
    {
      id: 'piscis_austrinus',
      name: 'みなみのうお座',
      hiragana: 'みなみのうおざ',
      season: 'autumn',
      motif: 'あおい おさかな',
      pictureIntro: 'そらを およぐ おさかなの え',
      shortDesc: 'ひらひら およぐ あおい おさかな だよ。',
      starFact: 'くちの フォーマルハウトは あきの たった ひとつの いっとうせい だよ。',
      landmarkIndices: [0, 1, 5],
      landmarkLabel: 'くちの フォーマルハウト',
      themeColor: '#82dcff',
      accentColor: '#c9f4ff',
      glowRgb: '130, 220, 255',
      soundType: 'fish_bubble',
      photoFile: 'Blue_fish_moving_in_the_Maldives.jpg',
      photoLabel: 'ほんものの あおいさかな',
      photoCredit: 'Wikimedia Commons',
      photoLicense: 'CC BY-SA'
    },

    // ----- 冬の空 (winter) -----
    {
      id: 'orion',
      name: 'オリオン座',
      hiragana: 'おりおんざ',
      season: 'winter',
      motif: 'ほしの かりゅうど',
      pictureIntro: 'ベルトを しめた おりおんの え',
      shortDesc: 'ふゆの そらの つよい ヒーロー だよ。',
      starFact: 'あかい ベテルギウスと あおい リゲル、まんなかに みつぼしが ならぶよ。',
      landmarkIndices: [0, 2, 3, 4, 6],
      landmarkLabel: 'みつぼし・ベテルギウス・リゲル',
      themeColor: '#a8dcff',
      accentColor: '#ffba82',
      glowRgb: '168, 220, 255',
      soundType: 'orion_horn',
      photoFile: 'Orion_Nebula_(Hubble_Space_Telescope).jpg',
      photoLabel: 'ほんものの オリオンだいせいうん',
      photoCredit: 'NASA, ESA, M. Robberto (Wikimedia Commons)',
      photoLicense: 'Public Domain'
    },
    {
      id: 'auriga',
      name: 'ぎょしゃ座',
      hiragana: 'ぎょしゃざ',
      season: 'winter',
      motif: 'こやぎを だく ぎょしゃ',
      pictureIntro: 'こやぎを だいた ぎょしゃの え',
      shortDesc: 'かわいい こやぎを せわする ぎょしゃ だよ。',
      starFact: 'ごかっけいの なかで きいろい カペラが かがやくよ。',
      landmarkIndices: [0, 1, 3],
      landmarkLabel: 'きいろい ほし カペラ',
      themeColor: '#ffe792',
      accentColor: '#c9ecff',
      glowRgb: '255, 231, 146',
      soundType: 'goat_bell',
      photoFile: 'Goat_kid.jpg',
      photoLabel: 'ほんものの こやぎ',
      photoCredit: 'Wikimedia Commons',
      photoLicense: 'CC BY-SA'
    },
    {
      id: 'taurus',
      name: 'おうし座',
      hiragana: 'おうしざ',
      season: 'winter',
      motif: 'おうし',
      pictureIntro: 'おおきな つのの おうしの え',
      shortDesc: 'りっぱな つのを もつ おうし だよ。',
      starFact: 'ブイの かたちに ならび、オレンジの アルデバランが めの ほし だよ。',
      landmarkIndices: [0, 2, 5, 6],
      landmarkLabel: 'オレンジの アルデバランと つの',
      themeColor: '#ffbe82',
      accentColor: '#ffe8b5',
      glowRgb: '255, 190, 130',
      soundType: 'bull_moo',
      photoFile: 'Highland_Cattle_bull.jpg',
      photoLabel: 'ほんものの おうし',
      photoCredit: 'Wikimedia Commons',
      photoLicense: 'CC BY-SA 2.0'
    },
    {
      id: 'canis_major',
      name: 'おおいぬ座',
      hiragana: 'おおいぬざ',
      season: 'winter',
      motif: 'おおきな いぬ',
      pictureIntro: 'げんきに はしる おおきな いぬの え',
      shortDesc: 'しっぽを ふる げんきな いぬ だよ。',
      starFact: 'くびの シリウスは よぞらで いちばん まぶしい ほし だよ。',
      landmarkIndices: [0, 1, 5, 7],
      landmarkLabel: 'いちばん まぶしい シリウス',
      themeColor: '#ccf0ff',
      accentColor: '#ffe599',
      glowRgb: '204, 240, 255',
      soundType: 'dog_bark',
      photoFile: 'Golden_retriever.jpg',
      photoLabel: 'ほんものの おおきないぬ',
      photoCredit: 'Wikimedia Commons',
      photoLicense: 'CC BY-SA 3.0'
    },
    {
      id: 'gemini',
      name: 'ふたご座',
      hiragana: 'ふたござ',
      season: 'winter',
      motif: 'なかよし ふたご',
      pictureIntro: 'てを つないだ ふたごの え',
      shortDesc: 'いつも いっしょの なかよし ふたご だよ。',
      starFact: 'カストルと ポルックスの あかるい ほしが ならんでいるよ。',
      landmarkIndices: [0, 1, 7],
      landmarkLabel: 'カストルと ポルックス',
      themeColor: '#d4e9ff',
      accentColor: '#ffd49c',
      glowRgb: '212, 233, 255',
      soundType: 'twin_bells',
      photoFile: 'GeminiCC.jpg',
      photoLabel: 'ほんものの ふたござ',
      photoCredit: 'Till Credner / AlltheSky.com (Wikimedia Commons)',
      photoLicense: 'CC BY-SA 3.0'
    }
  ];

  var DATA = {};
  var IDS = [];

  for (var idxEntry = 0; idxEntry < ENTRIES_LIST.length; idxEntry++) {
    var e = ENTRIES_LIST[idxEntry];
    e.photoUrl = commonsThumb(e.photoFile, 640);
    e.photoSourcePage = commonsPage(e.photoFile);
    e.fullVoice = e.hiragana + '。' + e.pictureIntro + '。' + e.shortDesc + e.starFact;
    DATA[e.id] = e;
    IDS.push(e.id);
  }

  function getData(id) {
    var key = normalizeId(id);
    return DATA[key] || null;
  }

  function getAllData() {
    return ENTRIES_LIST.slice();
  }

  // =========================================================================
  // 3. Signature Sound & 3-Part Voice Engine (Web Audio API + SpeechSynthesis)
  // =========================================================================

  var SoundEngine = (function () {
    var audioCtx = null;
    var activeVoiceAudio = null;
    var voiceEnabled = true;
    var soundEnabled = true;

    function ensureCtx() {
      if (typeof window === 'undefined') return null;
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) {
        try {
          audioCtx = new Ctx();
        } catch (_) {
          return null;
        }
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(function () {});
      }
      return audioCtx;
    }

    function createNoiseBuffer(ctx, seconds) {
      var len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buf;
    }

    function playTone(ctx, opts) {
      var t0 = ctx.currentTime + (opts.delay || 0);
      var dur = opts.dur || 0.35;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = opts.type || 'sine';
      osc.frequency.setValueAtTime(opts.freq || 440, t0);
      if (opts.freqEnd && opts.freqEnd > 0) {
        if (opts.expFreq) {
          osc.frequency.exponentialRampToValueAtTime(opts.freqEnd, t0 + dur);
        } else {
          osc.frequency.linearRampToValueAtTime(opts.freqEnd, t0 + dur);
        }
      }
      if (opts.vibratoHz && opts.vibratoDepth) {
        var lfo = ctx.createOscillator();
        var lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(opts.vibratoHz, t0);
        lfoGain.gain.setValueAtTime(opts.vibratoDepth, t0);
        lfo.connect(lfoGain).connect(osc.frequency);
        lfo.start(t0);
        lfo.stop(t0 + dur + 0.02);
      }

      var node = osc;
      if (opts.filterFreq) {
        var flt = ctx.createBiquadFilter();
        flt.type = opts.filterType || 'lowpass';
        flt.frequency.setValueAtTime(opts.filterFreq, t0);
        if (opts.filterQ) flt.Q.setValueAtTime(opts.filterQ, t0);
        osc.connect(flt);
        node = flt;
      }

      var peak = opts.vol || 0.14;
      var atk = Math.min(opts.attack || 0.02, dur * 0.4);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(peak, t0 + atk);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

      node.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    }

    function playNoise(ctx, opts) {
      var t0 = ctx.currentTime + (opts.delay || 0);
      var dur = opts.dur || 0.3;
      var src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, dur + 0.05);
      var flt = ctx.createBiquadFilter();
      flt.type = opts.filterType || 'bandpass';
      flt.frequency.setValueAtTime(opts.freq || 1000, t0);
      if (opts.freqEnd) {
        flt.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), t0 + dur);
      }
      flt.Q.setValueAtTime(opts.q || 2.0, t0);

      var gain = ctx.createGain();
      var peak = opts.vol || 0.1;
      var atk = Math.min(opts.attack || 0.03, dur * 0.4);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(peak, t0 + atk);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

      src.connect(flt).connect(gain).connect(ctx.destination);
      src.start(t0);
      src.stop(t0 + dur + 0.03);
    }

    // 20 constellation-specific gentle, child-friendly signature sounds
    function playSignatureSound(id) {
      if (!soundEnabled) return;
      var entry = getData(id);
      var ctx = ensureCtx();
      if (!ctx) return;
      var kind = entry ? entry.soundType : 'crown_chime';

      switch (kind) {
        case 'lion_roar':
          // Warm friendly lion roar + royal chime
          playTone(ctx, { type: 'sawtooth', freq: 145, freqEnd: 88, dur: 0.62, vol: 0.14, attack: 0.08, filterFreq: 420, filterQ: 3.5, vibratoHz: 22, vibratoDepth: 12 });
          playTone(ctx, { type: 'triangle', freq: 210, freqEnd: 112, dur: 0.55, delay: 0.04, vol: 0.10, filterFreq: 540 });
          playNoise(ctx, { freq: 520, freqEnd: 220, dur: 0.52, delay: 0.05, q: 1.8, vol: 0.08 });
          break;

        case 'bear_water':
          // Gentle bear hum + sparkling dipper water drops
          playTone(ctx, { type: 'triangle', freq: 130, freqEnd: 102, dur: 0.42, vol: 0.13, filterFreq: 340, vibratoHz: 14, vibratoDepth: 6 });
          playTone(ctx, { type: 'sine', freq: 620, freqEnd: 1120, expFreq: true, dur: 0.14, delay: 0.24, vol: 0.12 });
          playTone(ctx, { type: 'sine', freq: 760, freqEnd: 1420, expFreq: true, dur: 0.16, delay: 0.40, vol: 0.11 });
          playTone(ctx, { type: 'sine', freq: 920, freqEnd: 1620, expFreq: true, dur: 0.18, delay: 0.56, vol: 0.10 });
          break;

        case 'cow_bell':
          // Cheerful meadow cowbell + gentle moo
          playTone(ctx, { type: 'square', freq: 560, dur: 0.24, vol: 0.06, filterFreq: 1400 });
          playTone(ctx, { type: 'square', freq: 845, dur: 0.22, delay: 0.02, vol: 0.04, filterFreq: 1600 });
          playTone(ctx, { type: 'sawtooth', freq: 168, freqEnd: 138, dur: 0.60, delay: 0.18, vol: 0.10, attack: 0.09, filterFreq: 390, filterQ: 4.0 });
          break;

        case 'crown_chime':
          // Sparkling jewel crown glissando
          [1046.5, 1318.5, 1567.98, 2093.0, 2637.0].forEach(function (f, i) {
            playTone(ctx, { type: 'sine', freq: f, dur: 0.48, delay: i * 0.065, vol: 0.10 - i * 0.01 });
          });
          break;

        case 'wheat_flute':
          // Breezy wheat rustle + sweet pastoral flute notes
          playNoise(ctx, { freq: 2400, freqEnd: 1500, dur: 0.55, q: 1.5, vol: 0.045, attack: 0.12 });
          [587.33, 659.25, 880.0].forEach(function (f, i) {
            playTone(ctx, { type: 'sine', freq: f, dur: 0.34, delay: 0.06 + i * 0.14, vol: 0.10, attack: 0.04, vibratoHz: 5.5, vibratoDepth: 5 });
          });
          break;

        case 'desert_scorpion':
          // Playful desert maraca rhythm + warm low drum
          for (var s = 0; s < 4; s++) {
            playNoise(ctx, { freq: 3800, dur: 0.075, delay: s * 0.085, q: 3.0, vol: 0.07 });
          }
          playTone(ctx, { type: 'sine', freq: 150, freqEnd: 72, expFreq: true, dur: 0.22, delay: 0.12, vol: 0.16, attack: 0.008 });
          playTone(ctx, { type: 'sine', freq: 165, freqEnd: 78, expFreq: true, dur: 0.24, delay: 0.34, vol: 0.14, attack: 0.008 });
          break;

        case 'swan_wing':
          // Airy wing flaps + graceful swan trumpet
          playNoise(ctx, { freq: 620, freqEnd: 340, dur: 0.24, q: 1.2, vol: 0.08, attack: 0.05 });
          playNoise(ctx, { freq: 680, freqEnd: 360, dur: 0.24, delay: 0.22, q: 1.2, vol: 0.07, attack: 0.05 });
          playTone(ctx, { type: 'triangle', freq: 523.25, freqEnd: 659.25, dur: 0.32, delay: 0.14, vol: 0.11, filterFreq: 1400 });
          playTone(ctx, { type: 'sine', freq: 783.99, dur: 0.45, delay: 0.36, vol: 0.10 });
          break;

        case 'lyra_harp':
          // Shimmering golden harp arpeggio
          [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5].forEach(function (f, i) {
            playTone(ctx, { type: 'triangle', freq: f, dur: 0.65, delay: i * 0.07, vol: 0.11, attack: 0.008, filterFreq: 2600 });
            playTone(ctx, { type: 'sine', freq: f * 2, dur: 0.35, delay: i * 0.07, vol: 0.04, attack: 0.008 });
          });
          break;

        case 'eagle_cry':
          // Soaring high eagle whistle + sky breeze
          playNoise(ctx, { freq: 1400, freqEnd: 700, dur: 0.45, q: 1.4, vol: 0.055 });
          playTone(ctx, { type: 'sine', freq: 1980, freqEnd: 1320, expFreq: true, dur: 0.38, delay: 0.04, vol: 0.11, attack: 0.03, vibratoHz: 18, vibratoDepth: 32 });
          playTone(ctx, { type: 'sine', freq: 1620, freqEnd: 1080, expFreq: true, dur: 0.28, delay: 0.38, vol: 0.08, attack: 0.02 });
          break;

        case 'bow_twang':
          // Bowstring twang + arrow whoosh + star sparkle
          playTone(ctx, { type: 'sawtooth', freq: 190, freqEnd: 118, expFreq: true, dur: 0.28, vol: 0.12, attack: 0.006, filterFreq: 900 });
          playNoise(ctx, { freq: 1200, freqEnd: 3400, dur: 0.22, delay: 0.12, q: 2.6, vol: 0.08 });
          playTone(ctx, { type: 'sine', freq: 1174.66, dur: 0.38, delay: 0.30, vol: 0.10 });
          playTone(ctx, { type: 'sine', freq: 1567.98, dur: 0.42, delay: 0.38, vol: 0.09 });
          break;

        case 'queen_harp':
          // Royal court harp & celesta W-melody (5 notes for 5 W-stars!)
          [659.25, 523.25, 783.99, 587.33, 1046.5].forEach(function (f, i) {
            playTone(ctx, { type: 'triangle', freq: f, dur: 0.42, delay: i * 0.09, vol: 0.10, attack: 0.01, filterFreq: 2400 });
          });
          break;

        case 'cub_bell':
          // Cute bear cub hum + clear Polaris guiding bell
          playTone(ctx, { type: 'triangle', freq: 290, freqEnd: 240, dur: 0.24, vol: 0.11, filterFreq: 700 });
          playTone(ctx, { type: 'triangle', freq: 310, freqEnd: 265, dur: 0.22, delay: 0.22, vol: 0.09, filterFreq: 750 });
          playTone(ctx, { type: 'sine', freq: 1396.91, dur: 0.65, delay: 0.34, vol: 0.11, attack: 0.01 });
          playTone(ctx, { type: 'sine', freq: 2093.0, dur: 0.55, delay: 0.42, vol: 0.06, attack: 0.01 });
          break;

        case 'horse_gallop':
          // Clip-clop hooves + joyful horse whinny + wing flutter
          [0, 0.12, 0.24, 0.42].forEach(function (d, i) {
            playTone(ctx, { type: 'triangle', freq: i % 2 === 0 ? 440 : 540, freqEnd: 180, expFreq: true, dur: 0.06, delay: d, vol: 0.12, attack: 0.004 });
          });
          playTone(ctx, { type: 'sawtooth', freq: 620, freqEnd: 320, dur: 0.38, delay: 0.28, vol: 0.08, filterFreq: 1200, vibratoHz: 17, vibratoDepth: 38 });
          break;

        case 'galaxy_chime':
          // Ethereal swirling galaxy music-box chord
          [440, 554.37, 659.25, 880, 1108.73, 1318.5].forEach(function (f, i) {
            playTone(ctx, { type: 'sine', freq: f, dur: 0.72, delay: i * 0.075, vol: 0.085, attack: 0.03 });
          });
          break;

        case 'fish_bubble':
          // Playful rising underwater bubbles + crystal drop
          [320, 440, 580, 740].forEach(function (f, i) {
            playTone(ctx, { type: 'sine', freq: f, freqEnd: f * 1.95, expFreq: true, dur: 0.12, delay: i * 0.095, vol: 0.11, attack: 0.01 });
          });
          playTone(ctx, { type: 'sine', freq: 1318.5, dur: 0.50, delay: 0.42, vol: 0.09 });
          break;

        case 'orion_horn':
          // Heroic French horn fifth + 3 crisp chimes for Orion's Belt!
          playTone(ctx, { type: 'sawtooth', freq: 261.63, dur: 0.38, vol: 0.09, attack: 0.04, filterFreq: 720 });
          playTone(ctx, { type: 'sawtooth', freq: 392.0, dur: 0.48, delay: 0.16, vol: 0.10, attack: 0.04, filterFreq: 880 });
          [1046.5, 1174.66, 1318.5].forEach(function (f, i) {
            playTone(ctx, { type: 'sine', freq: f, dur: 0.35, delay: 0.32 + i * 0.09, vol: 0.10 });
          });
          break;

        case 'goat_bell':
          // Cute baby goat "mee!" + bright chariot bells
          playTone(ctx, { type: 'sawtooth', freq: 430, freqEnd: 370, dur: 0.36, vol: 0.085, attack: 0.03, filterFreq: 1150, filterQ: 3.0, vibratoHz: 26, vibratoDepth: 28 });
          [1318.5, 1567.98, 1760.0].forEach(function (f, i) {
            playTone(ctx, { type: 'sine', freq: f, dur: 0.32, delay: 0.24 + i * 0.07, vol: 0.09 });
          });
          break;

        case 'bull_moo':
          // Deep friendly bull moo + ground tap
          playTone(ctx, { type: 'sine', freq: 110, freqEnd: 52, expFreq: true, dur: 0.16, vol: 0.16, attack: 0.008 });
          playTone(ctx, { type: 'sawtooth', freq: 142, freqEnd: 116, dur: 0.62, delay: 0.10, vol: 0.11, attack: 0.08, filterFreq: 350, filterQ: 3.2 });
          break;

        case 'dog_bark':
          // Playful double "wan! wan!" + sparkly collar jingle
          [0, 0.19].forEach(function (d) {
            playTone(ctx, { type: 'sawtooth', freq: 340, freqEnd: 520, dur: 0.07, delay: d, vol: 0.10, attack: 0.01, filterFreq: 1100, filterQ: 2.5 });
            playTone(ctx, { type: 'sawtooth', freq: 500, freqEnd: 210, expFreq: true, dur: 0.11, delay: d + 0.06, vol: 0.10, attack: 0.008, filterFreq: 950 });
          });
          playTone(ctx, { type: 'sine', freq: 1760, dur: 0.32, delay: 0.38, vol: 0.08 });
          playTone(ctx, { type: 'sine', freq: 2217.46, dur: 0.35, delay: 0.44, vol: 0.07 });
          break;

        case 'twin_bells':
          // Harmonious twin duet bells
          playTone(ctx, { type: 'sine', freq: 659.25, dur: 0.44, delay: 0.00, vol: 0.11 });
          playTone(ctx, { type: 'sine', freq: 783.99, dur: 0.44, delay: 0.05, vol: 0.11 });
          playTone(ctx, { type: 'sine', freq: 987.77, dur: 0.50, delay: 0.22, vol: 0.10 });
          playTone(ctx, { type: 'sine', freq: 1174.66, dur: 0.52, delay: 0.27, vol: 0.10 });
          break;

        default:
          playTone(ctx, { type: 'sine', freq: 880, dur: 0.4, vol: 0.10 });
          playTone(ctx, { type: 'sine', freq: 1318.5, dur: 0.45, delay: 0.08, vol: 0.09 });
          break;
      }
    }

    // Soft silk curtain swish + twinkle for costume rope/swipe
    function playCurtainSwish(puttingOn) {
      if (!soundEnabled) return;
      var ctx = ensureCtx();
      if (!ctx) return;
      playNoise(ctx, {
        freq: puttingOn ? 850 : 1800,
        freqEnd: puttingOn ? 2100 : 750,
        dur: 0.24,
        q: 1.6,
        vol: 0.055,
        attack: 0.03
      });
      var notes = puttingOn ? [783.99, 1046.5] : [1046.5, 783.99];
      notes.forEach(function (f, i) {
        playTone(ctx, { type: 'sine', freq: f, dur: 0.22, delay: i * 0.06, vol: 0.075 });
      });
    }

    function stopVoice() {
      if (activeVoiceAudio) {
        try {
          activeVoiceAudio.pause();
          activeVoiceAudio.currentTime = 0;
        } catch (_) {}
        activeVoiceAudio = null;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        try {
          window.speechSynthesis.cancel();
        } catch (_) {}
      }
    }

    function speakThreePart(id, opts) {
      if (!voiceEnabled && !(opts && opts.force)) return;
      var entry = getData(id);
      if (!entry) return;
      stopVoice();

      var text = entry.fullVoice;
      if (opts && opts.customText) text = String(opts.customText);

      // Optional pre-recorded audio hook (if game provides voiceBaseUrl)
      if (opts && opts.voiceBaseUrl && typeof Audio !== 'undefined') {
        try {
          var a = new Audio(opts.voiceBaseUrl.replace(/\/$/, '') + '/' + encodeURIComponent(entry.id) + '.mp3');
          activeVoiceAudio = a;
          var fallbackDone = false;
          var doFallback = function () {
            if (fallbackDone) return;
            fallbackDone = true;
            speakTTS(text);
          };
          a.addEventListener('error', doFallback, { once: true });
          var p = a.play();
          if (p && typeof p.catch === 'function') p.catch(doFallback);
          return;
        } catch (_) {
          // fall through to TTS
        }
      }
      speakTTS(text);
    }

    function speakTTS(text) {
      if (typeof window === 'undefined' || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance === 'undefined') {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        var utter = new window.SpeechSynthesisUtterance(text);
        utter.lang = 'ja-JP';
        utter.rate = 0.94;
        utter.pitch = 1.08;
        utter.volume = 1.0;
        var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        for (var i = 0; i < voices.length; i++) {
          if (voices[i].lang && voices[i].lang.toLowerCase().indexOf('ja') === 0) {
            utter.voice = voices[i];
            break;
          }
        }
        window.speechSynthesis.speak(utter);
      } catch (_) {}
    }

    return {
      unlock: ensureCtx,
      setSoundEnabled: function (v) { soundEnabled = Boolean(v); },
      setVoiceEnabled: function (v) { voiceEnabled = Boolean(v); },
      playSignatureSound: playSignatureSound,
      playCurtainSwish: playCurtainSwish,
      speakThreePart: speakThreePart,
      stopVoice: stopVoice
    };
  })();

  // =========================================================================
  // 4. Star-to-Canvas Coordinate Mapper
  // =========================================================================

  function createMapper(target, constellationObj) {
    var pts = (target && Array.isArray(target.pts)) ? target.pts : [];
    var rawStars = (target && target.c && Array.isArray(target.c.stars))
      ? target.c.stars
      : (constellationObj && Array.isArray(constellationObj.stars) ? constellationObj.stars : null);

    var boxCx = target && Number.isFinite(target.boxCx) ? target.boxCx : (target && Number.isFinite(target.cx) ? target.cx : 0);
    var boxCy = target && Number.isFinite(target.boxCy) ? target.boxCy : (target && Number.isFinite(target.cy) ? target.cy : 0);
    var size = target && Number.isFinite(target.size) && target.size > 0 ? target.size : 180;

    // If boxCx/boxCy were not supplied but pts + rawStars exist, recover exact affine box!
    if (target && !Number.isFinite(target.boxCx) && pts.length >= 2 && rawStars && rawStars.length === pts.length) {
      var minPx = Infinity, maxPx = -Infinity, minPy = Infinity, maxPy = -Infinity;
      var minSx = Infinity, maxSx = -Infinity, minSy = Infinity, maxSy = -Infinity;
      for (var i = 0; i < pts.length; i++) {
        if (pts[i].x < minPx) minPx = pts[i].x;
        if (pts[i].x > maxPx) maxPx = pts[i].x;
        if (pts[i].y < minPy) minPy = pts[i].y;
        if (pts[i].y > maxPy) maxPy = pts[i].y;
        if (rawStars[i][0] < minSx) minSx = rawStars[i][0];
        if (rawStars[i][0] > maxSx) maxSx = rawStars[i][0];
        if (rawStars[i][1] < minSy) minSy = rawStars[i][1];
        if (rawStars[i][1] > maxSy) maxSy = rawStars[i][1];
      }
      var dSx = maxSx - minSx;
      var dSy = maxSy - minSy;
      var derivedSize = dSx > dSy && dSx > 0.05 ? (maxPx - minPx) / dSx : (dSy > 0.05 ? (maxPy - minPy) / dSy : size);
      if (Number.isFinite(derivedSize) && derivedSize > 10) {
        size = derivedSize;
        boxCx = minPx - (minSx - 0.5) * size;
        boxCy = minPy - (minSy - 0.5) * size;
      }
    }

    function P(nx, ny) {
      return {
        x: boxCx + (nx - 0.5) * size,
        y: boxCy + (ny - 0.5) * size
      };
    }

    function S(index, fallbackNx, fallbackNy) {
      if (pts[index] && Number.isFinite(pts[index].x) && Number.isFinite(pts[index].y)) {
        return { x: pts[index].x, y: pts[index].y };
      }
      if (rawStars && rawStars[index]) {
        return P(rawStars[index][0], rawStars[index][1]);
      }
      return P(fallbackNx != null ? fallbackNx : 0.5, fallbackNy != null ? fallbackNy : 0.5);
    }

    // Bounding box around all stars with padding
    var minX = boxCx - size * 0.62;
    var maxX = boxCx + size * 0.62;
    var minY = boxCy - size * 0.62;
    var maxY = boxCy + size * 0.62;
    for (var k = 0; k < pts.length; k++) {
      if (pts[k].x - size * 0.24 < minX) minX = pts[k].x - size * 0.24;
      if (pts[k].x + size * 0.24 > maxX) maxX = pts[k].x + size * 0.24;
      if (pts[k].y - size * 0.24 < minY) minY = pts[k].y - size * 0.24;
      if (pts[k].y + size * 0.24 > maxY) maxY = pts[k].y + size * 0.24;
    }

    return {
      P: P,
      S: S,
      size: size,
      boxCx: boxCx,
      boxCy: boxCy,
      cx: target && Number.isFinite(target.cx) ? target.cx : boxCx,
      cy: target && Number.isFinite(target.cy) ? target.cy : boxCy,
      pts: pts,
      bounds: { minX: minX, maxX: maxX, minY: minY, maxY: maxY }
    };
  }

  // =========================================================================
  // 5. All 20 Star-Aligned Constellation Costume Illustrators
  //    Each draws a luminous, storybook-quality semi-transparent costume
  //    anchored directly onto the actual star coordinates in data.js!
  // =========================================================================

  function makeGlowFill(ctx, cx, cy, r, innerRgba, outerRgba) {
    var g = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, Math.max(4, r));
    g.addColorStop(0, innerRgba);
    g.addColorStop(1, outerRgba);
    return g;
  }

  function drawCuteEye(ctx, x, y, r, lookX, lookY) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 26, 52, 0.9)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(x + (lookX || 0.25) * r, y + (lookY || -0.3) * r, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSoftWing(ctx, x0, y0, x1, y1, curveDir, layers, fillStyle, strokeStyle) {
    var dx = x1 - x0;
    var dy = y1 - y0;
    var len = Math.hypot(dx, dy) || 1;
    var nx = (-dy / len) * curveDir;
    var ny = (dx / len) * curveDir;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(
      (x0 + x1) * 0.5 + nx * len * 0.32,
      (y0 + y1) * 0.5 + ny * len * 0.32,
      x1,
      y1
    );
    var feathers = layers || 5;
    for (var i = feathers; i >= 1; i--) {
      var u = i / (feathers + 0.5);
      var bx = lerp(x0, x1, u);
      var by = lerp(y0, y1, u);
      var depth = len * (0.18 + 0.14 * Math.sin(u * Math.PI));
      ctx.quadraticCurveTo(
        bx - nx * depth * 0.65,
        by - ny * depth * 0.65,
        lerp(x0, x1, Math.max(0, u - 0.14)) - nx * depth * 0.18,
        lerp(y0, y1, Math.max(0, u - 0.14)) - ny * depth * 0.18
      );
    }
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = Math.max(1.2, len * 0.02);
    ctx.stroke();
    ctx.restore();
  }

  var COSTUME_DRAWERS = {
    // 1. 北斗七星 (おおぐま + ひしゃく) — cup right (0..3), handle left (3..6)
    big_dipper: function (ctx, m, t) {
      var u = m.size;
      var bob = Math.sin(t * 1.9) * u * 0.012;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6);
      var nose = m.P(1.06, 0.35);
      var ear1 = m.P(0.92, 0.19);
      var ear2 = m.P(0.99, 0.22);
      var frontPaw = m.P(0.94, 0.78);
      var backPaw = m.P(0.62, 0.82);

      // Warm translucent bear silhouette aligned over cup & tail
      ctx.save();
      ctx.translate(0, bob);
      ctx.fillStyle = makeGlowFill(ctx, (s0.x + s3.x) * 0.5, (s0.y + s2.y) * 0.5, u * 0.52, 'rgba(255, 214, 145, 0.36)', 'rgba(180, 128, 86, 0.14)');
      ctx.strokeStyle = 'rgba(255, 228, 168, 0.72)';
      ctx.lineWidth = Math.max(1.6, u * 0.014);

      // Bear ears
      ctx.beginPath();
      ctx.arc(ear1.x, ear1.y, u * 0.045, 0, Math.PI * 2);
      ctx.arc(ear2.x, ear2.y, u * 0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bear body & snout & legs & starry tail
      ctx.beginPath();
      ctx.moveTo(s3.x - u * 0.06, s3.y - u * 0.08);
      ctx.quadraticCurveTo(s0.x - u * 0.06, s0.y - u * 0.12, ear1.x, ear1.y);
      ctx.quadraticCurveTo(nose.x + u * 0.03, nose.y - u * 0.05, nose.x, nose.y);
      ctx.quadraticCurveTo(nose.x - u * 0.02, nose.y + u * 0.10, s1.x + u * 0.06, s1.y + u * 0.06);
      ctx.quadraticCurveTo(frontPaw.x + u * 0.07, frontPaw.y, frontPaw.x - u * 0.05, frontPaw.y);
      ctx.quadraticCurveTo(s1.x - u * 0.06, s1.y + u * 0.14, s2.x + u * 0.04, s2.y + u * 0.10);
      ctx.quadraticCurveTo(backPaw.x + u * 0.06, backPaw.y, backPaw.x - u * 0.06, backPaw.y);
      ctx.quadraticCurveTo(s3.x - u * 0.08, s3.y + u * 0.16, s4.x, s4.y + u * 0.05);
      ctx.quadraticCurveTo(s5.x, s5.y + u * 0.05, s6.x - u * 0.03, s6.y + u * 0.02);
      ctx.quadraticCurveTo(s5.x - u * 0.02, s5.y - u * 0.06, s4.x, s4.y - u * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cute bear nose & eye
      drawCuteEye(ctx, lerp(s0.x, nose.x, 0.48), lerp(s0.y, nose.y, 0.45), u * 0.018, 0.3, -0.2);
      ctx.fillStyle = 'rgba(72, 46, 32, 0.82)';
      ctx.beginPath();
      ctx.ellipse(nose.x - u * 0.01, nose.y, u * 0.022, u * 0.016, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sparkling golden water-ladle (ひしゃく) overlaid cleanly on the 7 stars
      ctx.fillStyle = 'rgba(145, 224, 255, 0.24)';
      ctx.strokeStyle = 'rgba(255, 240, 175, 0.85)';
      ctx.lineWidth = Math.max(1.8, u * 0.016);
      ctx.beginPath();
      ctx.moveTo(s0.x, s0.y);
      ctx.lineTo(s1.x, s1.y);
      ctx.lineTo(s2.x, s2.y);
      ctx.lineTo(s3.x, s3.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dipper water shimmer inside cup
      ctx.strokeStyle = 'rgba(180, 242, 255, 0.65)';
      ctx.lineWidth = Math.max(1.2, u * 0.01);
      ctx.beginPath();
      ctx.moveTo(lerp(s3.x, s2.x, 0.35), lerp(s3.y, s2.y, 0.35));
      ctx.quadraticCurveTo((s0.x + s2.x) * 0.5, (s0.y + s2.y) * 0.5 - u * 0.02, lerp(s0.x, s1.x, 0.35), lerp(s0.y, s1.y, 0.35));
      ctx.stroke();
      ctx.restore();
    },

    // 2. しし座 (ライオン) — faces RIGHT! Head 2..5, Regulus 0 at chest, tail Denebola 8 on left
    leo: function (ctx, m, t) {
      var u = m.size;
      var sway = Math.sin(t * 2.2) * u * 0.014;
      var s0 = m.S(0), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6), s7 = m.S(7), s8 = m.S(8);
      var maneCx = (s2.x + s4.x) * 0.5 + u * 0.02;
      var maneCy = (s2.y + s4.y) * 0.5 + u * 0.04;

      ctx.save();
      // Body stretching from shoulder/chest (2,0) to hip (6,7)
      ctx.fillStyle = makeGlowFill(ctx, (s0.x + s6.x) * 0.5, (s0.y + s6.y) * 0.5, u * 0.45, 'rgba(255, 206, 112, 0.40)', 'rgba(235, 148, 52, 0.18)');
      ctx.strokeStyle = 'rgba(255, 224, 142, 0.80)';
      ctx.lineWidth = Math.max(1.6, u * 0.015);
      ctx.beginPath();
      ctx.moveTo(s2.x, s2.y - u * 0.05);
      ctx.quadraticCurveTo((s2.x + s6.x) * 0.5, s6.y - u * 0.09, s6.x - u * 0.04, s6.y - u * 0.02);
      ctx.quadraticCurveTo(s7.x - u * 0.06, s7.y + u * 0.18, s7.x + u * 0.02, s7.y + u * 0.22);
      ctx.quadraticCurveTo(s7.x + u * 0.08, s7.y + u * 0.08, (s7.x + s0.x) * 0.5, s0.y + u * 0.04);
      ctx.quadraticCurveTo(s0.x + u * 0.05, s0.y + u * 0.19, s0.x + u * 0.13, s0.y + u * 0.18);
      ctx.quadraticCurveTo(s0.x + u * 0.12, s0.y + u * 0.02, s0.x + u * 0.08, s0.y - u * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Swishing tail to Denebola (s8)
      ctx.strokeStyle = 'rgba(255, 214, 128, 0.85)';
      ctx.lineWidth = Math.max(2.2, u * 0.022);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s6.x, s6.y);
      ctx.quadraticCurveTo((s6.x + s8.x) * 0.5, s6.y - u * 0.12 + sway, s8.x, s8.y + sway);
      ctx.stroke();
      // Tail tuft
      ctx.fillStyle = 'rgba(255, 178, 86, 0.65)';
      ctx.beginPath();
      ctx.ellipse(s8.x - u * 0.02, s8.y + sway, u * 0.055, u * 0.032, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Fluffy scalloped mane around Sickle (2, 3, 4)
      ctx.fillStyle = 'rgba(255, 166, 68, 0.44)';
      ctx.strokeStyle = 'rgba(255, 210, 118, 0.85)';
      ctx.lineWidth = Math.max(1.5, u * 0.014);
      var spikes = 11;
      var maneR = u * 0.185;
      ctx.beginPath();
      for (var i = 0; i < spikes * 2; i++) {
        var ang = (i * Math.PI) / spikes;
        var rad = i % 2 === 0 ? maneR * 1.12 : maneR * 0.82;
        var mx = maneCx + Math.cos(ang) * rad;
        var my = maneCy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(mx, my);
        else ctx.lineTo(mx, my);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lion face & proud snout pointing right toward s5
      ctx.fillStyle = 'rgba(255, 224, 148, 0.58)';
      ctx.beginPath();
      ctx.ellipse(lerp(maneCx, s5.x, 0.45), lerp(maneCy, s5.y, 0.45), u * 0.12, u * 0.095, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, lerp(s4.x, s5.x, 0.15), lerp(s4.y, s5.y, 0.65), u * 0.02, 0.3, -0.2);
      ctx.fillStyle = 'rgba(110, 56, 28, 0.82)';
      ctx.beginPath();
      ctx.arc(s5.x + u * 0.01, s5.y + u * 0.01, u * 0.02, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    // 3. うしかい座 — Kite shape! Head at 3..4, Arcturus 0 at glowing waist/knee, feet 7 & 1
    bootes: function (ctx, m, t) {
      var u = m.size;
      var wave = Math.sin(t * 2.0) * u * 0.012;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6), s7 = m.S(7);
      var headCx = (s3.x + s4.x) * 0.5;
      var headCy = (s3.y + s4.y) * 0.5 + u * 0.02;

      ctx.save();
      // Shepherd's tunic & flowing cape over the kite (2,3,4,5,6,0)
      ctx.fillStyle = makeGlowFill(ctx, s0.x, s0.y, u * 0.52, 'rgba(255, 196, 125, 0.38)', 'rgba(130, 212, 165, 0.16)');
      ctx.strokeStyle = 'rgba(255, 224, 162, 0.80)';
      ctx.lineWidth = Math.max(1.6, u * 0.014);
      ctx.beginPath();
      ctx.moveTo(s5.x - u * 0.05, s5.y);
      ctx.quadraticCurveTo(headCx - u * 0.10, headCy + u * 0.09, headCx + u * 0.08, headCy + u * 0.09);
      ctx.lineTo(s2.x + u * 0.06, s2.y + u * 0.02);
      ctx.quadraticCurveTo(s0.x + u * 0.09, s0.y - u * 0.05, s0.x + u * 0.04, s0.y + u * 0.05);
      ctx.lineTo(s6.x - u * 0.04, s6.y + u * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Striding legs to s7 and s1
      ctx.strokeStyle = 'rgba(255, 218, 152, 0.84)';
      ctx.lineWidth = Math.max(3.0, u * 0.032);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s0.x - u * 0.04, s0.y);
      ctx.lineTo(s7.x, s7.y);
      ctx.moveTo(s0.x + u * 0.02, s0.y);
      ctx.lineTo(s1.x, s1.y);
      ctx.stroke();

      // Friendly head & straw hat
      ctx.fillStyle = 'rgba(255, 226, 186, 0.55)';
      ctx.beginPath();
      ctx.arc(headCx, headCy, u * 0.085, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 232, 170, 0.88)';
      ctx.lineWidth = Math.max(1.5, u * 0.014);
      ctx.stroke();
      // Straw hat brim
      ctx.fillStyle = 'rgba(255, 212, 118, 0.56)';
      ctx.beginPath();
      ctx.ellipse(headCx, headCy - u * 0.055, u * 0.14, u * 0.042, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, headCx + u * 0.028, headCy - u * 0.005, u * 0.015, 0.2, -0.2);

      // Shepherd's crook (つえ) held from s5 waving gently
      ctx.strokeStyle = 'rgba(255, 224, 148, 0.90)';
      ctx.lineWidth = Math.max(2.2, u * 0.02);
      ctx.beginPath();
      ctx.moveTo(s5.x - u * 0.10, s5.y + u * 0.34);
      ctx.lineTo(s5.x - u * 0.06 + wave, s5.y - u * 0.14);
      ctx.arc(s5.x - u * 0.12 + wave, s5.y - u * 0.14, u * 0.06, 0, Math.PI * 1.15, true);
      ctx.stroke();
      ctx.restore();
    },

    // 4. かんむり座 (宝石の王冠) — Semicircle U-arc 0..6, Alphecca at 2
    corona_borealis: function (ctx, m, t) {
      var u = m.size;
      var sparkle = 0.85 + 0.25 * Math.sin(t * 3.4);
      var pts = [m.S(0), m.S(1), m.S(2), m.S(3), m.S(4), m.S(5), m.S(6)];

      ctx.save();
      // Golden jeweled band following the 7 stars
      ctx.fillStyle = 'rgba(255, 218, 108, 0.34)';
      ctx.strokeStyle = 'rgba(255, 236, 152, 0.90)';
      ctx.lineWidth = Math.max(2.0, u * 0.018);

      // Compute inner & outer arch of the tiara
      var cx = m.P(0.48, 0.34).x;
      var cy = m.P(0.48, 0.34).y;
      ctx.beginPath();
      for (var i = 0; i < pts.length; i++) {
        var dx = pts[i].x - cx;
        var dy = pts[i].y - cy;
        var d = Math.hypot(dx, dy) || 1;
        var ox = pts[i].x + (dx / d) * u * 0.08;
        var oy = pts[i].y + (dy / d) * u * 0.08;
        if (i === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
      }
      for (var j = pts.length - 1; j >= 0; j--) {
        var dx2 = pts[j].x - cx;
        var dy2 = pts[j].y - cy;
        var d2 = Math.hypot(dx2, dy2) || 1;
        var ix = pts[j].x - (dx2 / d2) * u * 0.13;
        var iy = pts[j].y - (dy2 / d2) * u * 0.13;
        // Little crown peaks pointing inward/upward
        if (j < pts.length - 1) {
          var midX = (pts[j].x + pts[j + 1].x) * 0.5;
          var midY = (pts[j].y + pts[j + 1].y) * 0.5;
          var mdx = midX - cx;
          var mdy = midY - cy;
          var md = Math.hypot(mdx, mdy) || 1;
          ctx.lineTo(midX - (mdx / md) * u * 0.22, midY - (mdy / md) * u * 0.22);
        }
        ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing centerpiece gem right on Alphecca (pts[2])
      var gem = pts[2];
      var gr = u * 0.075 * sparkle;
      ctx.fillStyle = 'rgba(255, 165, 224, 0.72)';
      ctx.beginPath();
      ctx.moveTo(gem.x, gem.y - gr);
      ctx.lineTo(gem.x + gr * 0.8, gem.y);
      ctx.lineTo(gem.x, gem.y + gr);
      ctx.lineTo(gem.x - gr * 0.8, gem.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 250, 220, 0.92)';
      ctx.stroke();
      ctx.restore();
    },

    // 5. おとめ座 (むぎのほを持つおとめ) — Head right (5), wing up (3), dress left (8,9), Spica wheat (0)
    virgo: function (ctx, m, t) {
      var u = m.size;
      var sway = Math.sin(t * 1.8) * u * 0.015;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6), s8 = m.S(8), s9 = m.S(9);

      ctx.save();
      // Soft angel wing arching up toward s3
      drawSoftWing(ctx, s2.x, s2.y, s3.x - u * 0.06, s3.y - u * 0.04 + sway, -1, 5, 'rgba(225, 240, 255, 0.28)', 'rgba(210, 236, 255, 0.72)');

      // Flowing starlight gown from shoulders (4,2) across waist (1) to hem (8,9)
      ctx.fillStyle = makeGlowFill(ctx, s1.x, s1.y, u * 0.45, 'rgba(210, 234, 255, 0.38)', 'rgba(182, 175, 255, 0.16)');
      ctx.strokeStyle = 'rgba(232, 244, 255, 0.82)';
      ctx.lineWidth = Math.max(1.5, u * 0.014);
      ctx.beginPath();
      ctx.moveTo(s4.x + u * 0.03, s4.y - u * 0.04);
      ctx.quadraticCurveTo(s2.x, s2.y - u * 0.06, s8.x - u * 0.04, s8.y - u * 0.02);
      ctx.quadraticCurveTo(s9.x - u * 0.08, (s8.y + s9.y) * 0.5, s9.x - u * 0.02, s9.y + u * 0.06);
      ctx.quadraticCurveTo(s0.x, s0.y + u * 0.04, s4.x + u * 0.04, s4.y + u * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Maiden head at s5 & flowing hair ribbon to s6
      ctx.fillStyle = 'rgba(255, 234, 206, 0.56)';
      ctx.beginPath();
      ctx.arc(s5.x, s5.y, u * 0.072, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Flowing hair to s6
      ctx.strokeStyle = 'rgba(255, 224, 148, 0.82)';
      ctx.lineWidth = Math.max(2.2, u * 0.022);
      ctx.beginPath();
      ctx.moveTo(s5.x + u * 0.03, s5.y - u * 0.04);
      ctx.quadraticCurveTo((s5.x + s6.x) * 0.5, s6.y - u * 0.08 + sway, s6.x, s6.y + sway);
      ctx.stroke();
      drawCuteEye(ctx, s5.x - u * 0.022, s5.y - u * 0.006, u * 0.013, -0.2, -0.2);

      // Golden glowing wheat stalks (むぎのほ) right at Spica (s0)!
      ctx.strokeStyle = 'rgba(255, 228, 128, 0.92)';
      ctx.fillStyle = 'rgba(255, 224, 118, 0.65)';
      ctx.lineWidth = Math.max(1.6, u * 0.014);
      for (var w = -1; w <= 1; w++) {
        var ang = -0.35 + w * 0.25 + sway * 0.01;
        var tipX = s0.x + Math.cos(ang) * u * 0.14;
        var tipY = s0.y + Math.sin(ang) * u * 0.14;
        ctx.beginPath();
        ctx.moveTo(s0.x - Math.cos(ang) * u * 0.06, s0.y - Math.sin(ang) * u * 0.06);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(lerp(s0.x, tipX, 0.65), lerp(s0.y, tipY, 0.65), u * 0.034, u * 0.016, ang, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    // 6. さそり座 (やさしいサソリ) — Claws top-right (0..2), Antares 4, J-tail bottom-left (6..13)
    scorpius: function (ctx, m, t) {
      var u = m.size;
      var wiggle = Math.sin(t * 2.5) * u * 0.012;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s4 = m.S(4), s6 = m.S(6), s8 = m.S(8), s10 = m.S(10), s11 = m.S(11), s12 = m.S(12);

      ctx.save();
      // Segmented storybook body & J-tail along stars 1 -> 4 -> 6 -> 8 -> 10 -> 11 -> 12
      var spine = [s1, m.S(3), s4, m.S(5), s6, m.S(7), s8, m.S(9), s10, s11, s12];
      var radii = [0.068, 0.078, 0.088, 0.072, 0.056, 0.048, 0.042, 0.038, 0.036, 0.034, 0.036];
      for (var i = 0; i < spine.length; i++) {
        var r = u * radii[i];
        var isHeart = i === 2;
        ctx.fillStyle = isHeart ? 'rgba(255, 118, 92, 0.56)' : 'rgba(255, 152, 108, 0.36)';
        ctx.strokeStyle = isHeart ? 'rgba(255, 198, 158, 0.92)' : 'rgba(255, 194, 152, 0.78)';
        ctx.lineWidth = Math.max(1.4, u * 0.013);
        ctx.beginPath();
        ctx.arc(spine[i].x, spine[i].y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Friendly rounded pincers reaching to s0 and s2
      function drawClaw(base, tip, side) {
        ctx.strokeStyle = 'rgba(255, 194, 148, 0.86)';
        ctx.fillStyle = 'rgba(255, 142, 102, 0.44)';
        ctx.lineWidth = Math.max(1.8, u * 0.016);
        ctx.beginPath();
        ctx.arc(tip.x + side * u * 0.02, tip.y - u * 0.01 + wiggle * side, u * 0.058, 0.3, Math.PI * 1.75);
        ctx.lineTo(tip.x, tip.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(base.x, base.y);
        ctx.lineTo(tip.x, tip.y);
        ctx.stroke();
      }
      drawClaw(s1, s0, -1);
      drawClaw(s1, s2, 1);

      // Cute eyes on head (s1)
      drawCuteEye(ctx, s1.x + u * 0.02, s1.y - u * 0.02, u * 0.014, 0.2, -0.2);
      drawCuteEye(ctx, s1.x + u * 0.03, s1.y + u * 0.02, u * 0.014, 0.2, -0.2);

      // Little curved tail tip sparkle at Shaula (s12)
      ctx.fillStyle = 'rgba(255, 224, 140, 0.72)';
      ctx.beginPath();
      ctx.arc(s12.x + u * 0.02, s12.y - u * 0.02, u * 0.028, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    // 7. はくちょう座 (ハクチョウ) — Tail Deneb 0 (top-left), Center 1, Head Albireo 2 (bottom-right), Wings 4 & 6
    cygnus: function (ctx, m, t) {
      var u = m.size;
      var flap = Math.sin(t * 2.6) * u * 0.03;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s4 = m.S(4), s6 = m.S(6);

      ctx.save();
      // Left & right feathered wings (graceful flapping!)
      drawSoftWing(ctx, s1.x, s1.y, s4.x, s4.y + flap, -1, 6, 'rgba(225, 246, 255, 0.38)', 'rgba(230, 248, 255, 0.86)');
      drawSoftWing(ctx, s1.x, s1.y, s6.x, s6.y - flap, 1, 6, 'rgba(225, 246, 255, 0.38)', 'rgba(230, 248, 255, 0.86)');

      // Swan body & tail fan around Deneb (s0) to chest (s1)
      var bodyAngle = Math.atan2(s2.y - s0.y, s2.x - s0.x);
      ctx.save();
      ctx.translate(lerp(s0.x, s1.x, 0.55), lerp(s0.y, s1.y, 0.55));
      ctx.rotate(bodyAngle);
      ctx.fillStyle = 'rgba(238, 250, 255, 0.48)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = Math.max(1.6, u * 0.015);
      ctx.beginPath();
      ctx.ellipse(0, 0, u * 0.18, u * 0.088, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Long slender swan neck reaching to Albireo (s2)
      ctx.strokeStyle = 'rgba(244, 252, 255, 0.86)';
      ctx.lineWidth = Math.max(4.5, u * 0.044);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s1.x, s1.y);
      ctx.quadraticCurveTo(lerp(s1.x, s2.x, 0.52) + u * 0.03, lerp(s1.y, s2.y, 0.48) - u * 0.03, s2.x - u * 0.02, s2.y - u * 0.02);
      ctx.stroke();

      // Swan head & golden-orange beak at Albireo
      ctx.fillStyle = 'rgba(248, 253, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(s2.x - u * 0.01, s2.y - u * 0.01, u * 0.042, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 186, 82, 0.92)';
      ctx.beginPath();
      ctx.moveTo(s2.x + u * 0.02, s2.y - u * 0.01);
      ctx.lineTo(s2.x + u * 0.085, s2.y + u * 0.045);
      ctx.lineTo(s2.x + u * 0.005, s2.y + u * 0.035);
      ctx.closePath();
      ctx.fill();
      drawCuteEye(ctx, s2.x, s2.y - u * 0.015, u * 0.012, 0.3, 0.1);
      ctx.restore();
    },

    // 8. こと座 (たてごと・ハープ) — Vega 0 top-right, parallelogram 2,3,4,5
    lyra: function (ctx, m, t) {
      var u = m.size;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4), s5 = m.S(5);

      ctx.save();
      // Curved golden lyre frame embracing 1..5
      ctx.fillStyle = makeGlowFill(ctx, (s3.x + s5.x) * 0.5, (s3.y + s5.y) * 0.5, u * 0.45, 'rgba(255, 224, 132, 0.38)', 'rgba(130, 212, 255, 0.14)');
      ctx.strokeStyle = 'rgba(255, 226, 136, 0.92)';
      ctx.lineWidth = Math.max(2.6, u * 0.026);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Soundbox at bottom (s4 - s5)
      ctx.beginPath();
      ctx.moveTo(s4.x - u * 0.04, s4.y + u * 0.02);
      ctx.quadraticCurveTo((s4.x + s5.x) * 0.5 + u * 0.04, (s4.y + s5.y) * 0.5 + u * 0.12, s5.x + u * 0.05, s5.y + u * 0.02);
      ctx.lineTo(s2.x + u * 0.07, s2.y - u * 0.04);
      ctx.quadraticCurveTo(s0.x, s0.y - u * 0.06, s1.x - u * 0.04, s1.y - u * 0.02);
      ctx.lineTo(s3.x - u * 0.08, s3.y + u * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing harp strings vibrating gently
      ctx.strokeStyle = 'rgba(182, 240, 255, 0.85)';
      ctx.lineWidth = Math.max(1.2, u * 0.011);
      for (var st = 0; st < 5; st++) {
        var frac = 0.18 + st * 0.16;
        var ax = lerp(s3.x, s2.x, frac);
        var ay = lerp(s3.y, s2.y, frac);
        var bx = lerp(s4.x, s5.x, frac);
        var by = lerp(s4.y, s5.y, frac);
        var vib = Math.sin(t * 7 + st * 1.3) * u * 0.01;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo((ax + bx) * 0.5 + vib, (ay + by) * 0.5, bx, by);
        ctx.stroke();
      }

      // Radiant blue-white musical star aura around Vega (s0)
      ctx.strokeStyle = 'rgba(170, 236, 255, 0.72)';
      ctx.lineWidth = Math.max(1.5, u * 0.013);
      ctx.beginPath();
      ctx.arc(s0.x, s0.y, u * (0.095 + 0.015 * Math.sin(t * 3.5)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    },

    // 9. わし座 (ワシ) — Altair 0 at chest, wings to 3 (top-right) and 6 (bottom-left), tail 5
    aquila: function (ctx, m, t) {
      var u = m.size;
      var flap = Math.sin(t * 2.4) * u * 0.026;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6);
      var head = m.P(0.26, 0.19);

      ctx.save();
      // Sweeping eagle wings
      drawSoftWing(ctx, s0.x, s0.y, s3.x, s3.y - flap, 1, 6, 'rgba(255, 198, 120, 0.36)', 'rgba(255, 224, 158, 0.86)');
      drawSoftWing(ctx, s2.x, s2.y, s6.x, s6.y + flap, -1, 6, 'rgba(255, 198, 120, 0.36)', 'rgba(255, 224, 158, 0.86)');

      // Eagle torso & fanned tail to s5
      ctx.fillStyle = makeGlowFill(ctx, s4.x, s4.y, u * 0.36, 'rgba(255, 212, 140, 0.46)', 'rgba(210, 146, 86, 0.20)');
      ctx.strokeStyle = 'rgba(255, 230, 172, 0.86)';
      ctx.lineWidth = Math.max(1.6, u * 0.015);
      ctx.beginPath();
      ctx.moveTo(head.x, head.y);
      ctx.quadraticCurveTo(s1.x + u * 0.08, s1.y - u * 0.02, s4.x + u * 0.08, s4.y);
      ctx.lineTo(s5.x + u * 0.06, s5.y - u * 0.06);
      ctx.lineTo(s5.x - u * 0.07, s5.y + u * 0.04);
      ctx.lineTo(s4.x - u * 0.06, s4.y + u * 0.06);
      ctx.quadraticCurveTo(s2.x - u * 0.05, s2.y, head.x, head.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // White eagle head & hooked golden beak
      ctx.fillStyle = 'rgba(252, 250, 240, 0.82)';
      ctx.beginPath();
      ctx.arc(head.x, head.y, u * 0.056, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 196, 72, 0.94)';
      ctx.beginPath();
      ctx.moveTo(head.x - u * 0.04, head.y - u * 0.02);
      ctx.quadraticCurveTo(head.x - u * 0.11, head.y - u * 0.03, head.x - u * 0.10, head.y + u * 0.04);
      ctx.lineTo(head.x - u * 0.03, head.y + u * 0.02);
      ctx.closePath();
      ctx.fill();
      drawCuteEye(ctx, head.x - u * 0.012, head.y - u * 0.012, u * 0.013, -0.3, -0.1);
      ctx.restore();
    },

    // 10. いて座 (ティーポット/やかん + ゆみや) — Spout/arrow right (3), lid (2), handle left (5..7)
    sagittarius: function (ctx, m, t) {
      var u = m.size;
      var steam = Math.sin(t * 2.4) * u * 0.02;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6), s7 = m.S(7);

      ctx.save();
      // Starry golden teapot silhouette (matches data.js "やかんのかたち")
      ctx.fillStyle = makeGlowFill(ctx, (s0.x + s4.x) * 0.5, (s0.y + s1.y) * 0.5, u * 0.42, 'rgba(255, 212, 138, 0.40)', 'rgba(155, 206, 255, 0.18)');
      ctx.strokeStyle = 'rgba(255, 228, 158, 0.88)';
      ctx.lineWidth = Math.max(1.8, u * 0.016);

      // Teapot body + lid + spout
      ctx.beginPath();
      ctx.moveTo(s2.x, s2.y - u * 0.03);
      ctx.lineTo(s0.x + u * 0.04, s0.y - u * 0.04);
      ctx.lineTo(s3.x + u * 0.03, s3.y);
      ctx.lineTo(s1.x + u * 0.04, s1.y + u * 0.03);
      ctx.lineTo(s7.x + u * 0.02, s1.y + u * 0.02);
      ctx.lineTo(s4.x - u * 0.02, s4.y - u * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Teapot handle on left (4 -> 5 -> 6 -> 7)
      ctx.lineWidth = Math.max(2.6, u * 0.025);
      ctx.beginPath();
      ctx.moveTo(s4.x, s4.y);
      ctx.lineTo(s5.x, s5.y);
      ctx.lineTo(s6.x, s6.y);
      ctx.lineTo(s7.x, s7.y);
      ctx.stroke();

      // Golden archer's bow & arrow aiming right through s0 -> s3!
      ctx.strokeStyle = 'rgba(255, 240, 175, 0.92)';
      ctx.lineWidth = Math.max(2.0, u * 0.018);
      ctx.beginPath();
      ctx.moveTo(s2.x, s2.y);
      ctx.quadraticCurveTo(s0.x + u * 0.12, s0.y, s1.x, s1.y);
      ctx.stroke();
      // Arrow shaft & arrowhead at s3
      ctx.beginPath();
      ctx.moveTo(s4.x, s4.y + u * 0.14);
      ctx.lineTo(s3.x + u * 0.06, s3.y);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 240, 165, 0.92)';
      ctx.beginPath();
      ctx.moveTo(s3.x + u * 0.08, s3.y);
      ctx.lineTo(s3.x + u * 0.01, s3.y - u * 0.045);
      ctx.lineTo(s3.x + u * 0.01, s3.y + u * 0.045);
      ctx.closePath();
      ctx.fill();

      // Milky-way starry steam rising from spout
      ctx.strokeStyle = 'rgba(182, 232, 255, 0.55)';
      ctx.lineWidth = Math.max(1.5, u * 0.013);
      ctx.beginPath();
      ctx.moveTo(s3.x + u * 0.04, s3.y - u * 0.05);
      ctx.quadraticCurveTo(s3.x + u * 0.10 + steam, s3.y - u * 0.15, s3.x + u * 0.05 - steam, s3.y - u * 0.25);
      ctx.stroke();
      ctx.restore();
    },

    // 11. カシオペヤ座 (おうひさまとWの王冠・玉座) — W shape 0..4
    cassiopeia: function (ctx, m, t) {
      var u = m.size;
      var shimmer = Math.sin(t * 2.3) * u * 0.012;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4);

      ctx.save();
      // Royal starry throne & velvet cape draped along the W-shape
      ctx.fillStyle = makeGlowFill(ctx, s2.x, s2.y, u * 0.50, 'rgba(222, 174, 255, 0.38)', 'rgba(148, 118, 230, 0.16)');
      ctx.strokeStyle = 'rgba(242, 212, 255, 0.84)';
      ctx.lineWidth = Math.max(1.8, u * 0.016);
      ctx.beginPath();
      ctx.moveTo(s4.x - u * 0.05, s4.y - u * 0.06);
      ctx.lineTo(s3.x, s3.y + u * 0.14);
      ctx.lineTo(s2.x, s2.y + u * 0.20);
      ctx.lineTo(s1.x, s1.y + u * 0.14);
      ctx.lineTo(s0.x + u * 0.05, s0.y - u * 0.06);
      ctx.lineTo(s0.x - u * 0.04, s0.y - u * 0.18);
      ctx.lineTo(s2.x, s2.y - u * 0.14);
      ctx.lineTo(s4.x + u * 0.04, s4.y - u * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Queen's head & sparkling golden W-crown centered above s2!
      var qx = s2.x;
      var qy = s2.y - u * 0.15 + shimmer;
      ctx.fillStyle = 'rgba(255, 232, 210, 0.62)';
      ctx.beginPath();
      ctx.arc(qx, qy, u * 0.075, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, qx - u * 0.025, qy - u * 0.005, u * 0.012, 0.1, -0.2);
      drawCuteEye(ctx, qx + u * 0.025, qy - u * 0.005, u * 0.012, 0.1, -0.2);

      // Golden W-crown sitting proudly on top
      ctx.fillStyle = 'rgba(255, 222, 108, 0.78)';
      ctx.strokeStyle = 'rgba(255, 245, 190, 0.94)';
      ctx.lineWidth = Math.max(1.5, u * 0.014);
      ctx.beginPath();
      ctx.moveTo(qx - u * 0.08, qy - u * 0.06);
      ctx.lineTo(qx - u * 0.10, qy - u * 0.15);
      ctx.lineTo(qx - u * 0.04, qy - u * 0.10);
      ctx.lineTo(qx, qy - u * 0.17);
      ctx.lineTo(qx + u * 0.04, qy - u * 0.10);
      ctx.lineTo(qx + u * 0.10, qy - u * 0.15);
      ctx.lineTo(qx + u * 0.08, qy - u * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    },

    // 12. こぐま座 (かわいいこぐま) — Polaris tail tip left (0), body right (3..6)
    ursa_minor: function (ctx, m, t) {
      var u = m.size;
      var bob = Math.sin(t * 2.2) * u * 0.012;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6);
      var cx = (s3.x + s5.x) * 0.5;
      var cy = (s6.y + s4.y) * 0.5;
      var headX = s5.x + u * 0.04;
      var headY = s6.y + u * 0.04;

      ctx.save();
      ctx.translate(0, bob);
      // Long starry storybook tail sweeping from body (3) to Polaris (0)
      ctx.strokeStyle = 'rgba(255, 232, 168, 0.85)';
      ctx.lineWidth = Math.max(4.0, u * 0.04);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s3.x, s3.y);
      ctx.quadraticCurveTo(s2.x, s2.y + u * 0.03, s1.x, s1.y);
      ctx.lineTo(s0.x, s0.y);
      ctx.stroke();

      // Cute plump baby bear body over 3,4,5,6
      ctx.fillStyle = makeGlowFill(ctx, cx, cy, u * 0.28, 'rgba(255, 224, 168, 0.48)', 'rgba(218, 174, 118, 0.20)');
      ctx.strokeStyle = 'rgba(255, 238, 196, 0.86)';
      ctx.lineWidth = Math.max(1.6, u * 0.015);
      ctx.beginPath();
      ctx.ellipse(cx, cy, u * 0.175, u * 0.135, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Baby bear round ears & head
      ctx.beginPath();
      ctx.arc(headX - u * 0.05, headY - u * 0.09, u * 0.04, 0, Math.PI * 2);
      ctx.arc(headX + u * 0.04, headY - u * 0.08, u * 0.038, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(headX, headY, u * 0.088, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, headX + u * 0.028, headY - u * 0.015, u * 0.016, 0.3, -0.2);
      ctx.fillStyle = 'rgba(85, 55, 36, 0.84)';
      ctx.beginPath();
      ctx.arc(headX + u * 0.072, headY + u * 0.008, u * 0.018, 0, Math.PI * 2);
      ctx.fill();

      // Little compass-star halo on Polaris (s0)
      ctx.strokeStyle = 'rgba(182, 238, 255, 0.82)';
      ctx.lineWidth = Math.max(1.4, u * 0.012);
      ctx.beginPath();
      ctx.arc(s0.x, s0.y, u * (0.075 + 0.012 * Math.sin(t * 3.2)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    },

    // 13. ペガスス座 (つばさのある白馬) — Great Square 0..3, neck/nose to Enif 6, front legs 7,8
    pegasus: function (ctx, m, t) {
      var u = m.size;
      var flap = Math.sin(t * 2.5) * u * 0.025;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6), s7 = m.S(7), s8 = m.S(8);
      var sqCx = (s0.x + s1.x + s2.x + s3.x) * 0.25;
      var sqCy = (s0.y + s1.y + s2.y + s3.y) * 0.25;

      ctx.save();
      // Luminous feathered Pegasus wing rising from the Great Square!
      drawSoftWing(ctx, s0.x, s0.y, s3.x - u * 0.08, s3.y - u * 0.12 - flap, 1, 6, 'rgba(235, 244, 255, 0.42)', 'rgba(245, 250, 255, 0.90)');

      // White horse torso filling the Great Square (0,1,3,2)
      ctx.fillStyle = makeGlowFill(ctx, sqCx, sqCy, u * 0.34, 'rgba(242, 248, 255, 0.42)', 'rgba(196, 218, 255, 0.16)');
      ctx.strokeStyle = 'rgba(242, 248, 255, 0.84)';
      ctx.lineWidth = Math.max(1.6, u * 0.015);
      ctx.beginPath();
      ctx.moveTo(s0.x, s0.y);
      ctx.lineTo(s1.x, s1.y);
      ctx.quadraticCurveTo(s3.x, s3.y - u * 0.03, s2.x, s2.y);
      ctx.quadraticCurveTo((s2.x + s0.x) * 0.5, s0.y + u * 0.06, s0.x, s0.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Arched neck & noble horse head extending to Enif (s6)
      ctx.fillStyle = 'rgba(240, 246, 255, 0.46)';
      ctx.beginPath();
      ctx.moveTo(s0.x, s0.y - u * 0.05);
      ctx.quadraticCurveTo(s5.x + u * 0.04, s5.y - u * 0.10, s6.x + u * 0.05, s6.y - u * 0.03);
      ctx.quadraticCurveTo(s6.x + u * 0.06, s6.y + u * 0.06, s6.x - u * 0.04, s6.y + u * 0.06);
      ctx.quadraticCurveTo(s5.x - u * 0.03, s5.y + u * 0.06, s4.x - u * 0.04, s4.y + u * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, lerp(s5.x, s6.x, 0.45), lerp(s5.y, s6.y, 0.45) - u * 0.02, u * 0.014, 0.3, 0.1);

      // Leaping front legs reaching toward s7 and s8
      ctx.strokeStyle = 'rgba(242, 248, 255, 0.86)';
      ctx.lineWidth = Math.max(2.6, u * 0.025);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s1.x, s1.y);
      ctx.lineTo(s7.x + u * 0.05, s7.y - u * 0.03);
      ctx.moveTo(s1.x, s1.y);
      ctx.lineTo(s8.x + u * 0.08, s8.y + u * 0.02);
      ctx.stroke();
      ctx.restore();
    },

    // 14. アンドロメダ座 (星のおひめさま + アンドロメダ銀河) — Head 0 bottom-right, gown to 3 top-left, M31 near 5
    andromeda: function (ctx, m, t) {
      var u = m.size;
      var spin = t * 0.6;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6);

      ctx.save();
      // Soft swirling Andromeda Galaxy (M31) right beside s5!
      var gx = s5.x + u * 0.02;
      var gy = s5.y - u * 0.08;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(-0.45 + Math.sin(spin) * 0.05);
      ctx.scale(1.6, 0.58);
      var gal = ctx.createRadialGradient(0, 0, u * 0.01, 0, 0, u * 0.14);
      gal.addColorStop(0, 'rgba(255, 250, 232, 0.85)');
      gal.addColorStop(0.35, 'rgba(216, 198, 255, 0.48)');
      gal.addColorStop(0.75, 'rgba(165, 212, 255, 0.18)');
      gal.addColorStop(1, 'rgba(165, 212, 255, 0)');
      ctx.fillStyle = gal;
      ctx.beginPath();
      ctx.arc(0, 0, u * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Princess flowing starlight dress from s0..s1 -> s2 -> s3
      ctx.fillStyle = makeGlowFill(ctx, s2.x, s2.y, u * 0.45, 'rgba(255, 192, 236, 0.40)', 'rgba(166, 198, 255, 0.16)');
      ctx.strokeStyle = 'rgba(255, 216, 244, 0.86)';
      ctx.lineWidth = Math.max(1.6, u * 0.015);
      ctx.beginPath();
      ctx.moveTo(s1.x + u * 0.04, s1.y - u * 0.05);
      ctx.quadraticCurveTo(s4.x, s4.y - u * 0.06, s3.x + u * 0.02, s3.y - u * 0.07);
      ctx.quadraticCurveTo(s3.x - u * 0.08, s3.y + u * 0.02, s3.x - u * 0.01, s3.y + u * 0.09);
      ctx.quadraticCurveTo(s2.x - u * 0.04, s2.y + u * 0.08, s1.x - u * 0.03, s1.y + u * 0.07);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Princess head at Alpheratz (s0) & graceful arm reaching toward s5
      ctx.fillStyle = 'rgba(255, 232, 214, 0.62)';
      ctx.beginPath();
      ctx.arc(s0.x, s0.y, u * 0.068, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, s0.x - u * 0.022, s0.y - u * 0.01, u * 0.013, -0.3, -0.2);

      // Gentle raised arm along 6 -> 4 -> 5
      ctx.strokeStyle = 'rgba(255, 224, 240, 0.84)';
      ctx.lineWidth = Math.max(2.0, u * 0.018);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s6.x, s6.y);
      ctx.quadraticCurveTo(s4.x, s4.y, s5.x, s5.y);
      ctx.stroke();
      ctx.restore();
    },

    // 15. みなみのうお座 (あおいおさかな) — Mouth Fomalhaut 0 left, body middle, tail fin right 5,6
    piscis_austrinus: function (ctx, m, t) {
      var u = m.size;
      var swim = Math.sin(t * 3.0) * u * 0.022;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6), s7 = m.S(7);

      ctx.save();
      // Fluttering tail fin on right (7 -> 6 & 5)
      ctx.fillStyle = 'rgba(128, 224, 255, 0.42)';
      ctx.strokeStyle = 'rgba(195, 244, 255, 0.88)';
      ctx.lineWidth = Math.max(1.6, u * 0.015);
      ctx.beginPath();
      ctx.moveTo(s7.x, s7.y);
      ctx.quadraticCurveTo(s6.x + u * 0.04, s6.y - u * 0.08 + swim, s6.x + u * 0.08, s6.y - u * 0.03 + swim);
      ctx.quadraticCurveTo(s7.x + u * 0.14, (s6.y + s5.y) * 0.5 + swim * 0.5, s5.x + u * 0.08, s5.y + u * 0.06 + swim);
      ctx.quadraticCurveTo(s5.x, s5.y + u * 0.06 + swim, s7.x, s7.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rounded fish body from mouth Fomalhaut (0) across back (1) & belly (2,4) to tail base (7)
      ctx.fillStyle = makeGlowFill(ctx, (s0.x + s7.x) * 0.5, (s1.y + s4.y) * 0.5, u * 0.38, 'rgba(130, 224, 255, 0.46)', 'rgba(72, 160, 238, 0.22)');
      ctx.beginPath();
      ctx.moveTo(s0.x - u * 0.03, s0.y);
      ctx.quadraticCurveTo(s1.x + u * 0.04, s1.y - u * 0.08, s7.x, s7.y - u * 0.02);
      ctx.lineTo(s7.x, s7.y + u * 0.03);
      ctx.quadraticCurveTo(s4.x, s4.y + u * 0.10, s2.x - u * 0.02, s2.y + u * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cute dorsal fin & eye & starry water bubbles at Fomalhaut
      drawCuteEye(ctx, lerp(s0.x, s1.x, 0.52), lerp(s0.y, s1.y, 0.25) + u * 0.02, u * 0.02, -0.3, -0.2);
      ctx.strokeStyle = 'rgba(205, 246, 255, 0.78)';
      ctx.lineWidth = Math.max(1.2, u * 0.01);
      for (var b = 0; b < 3; b++) {
        var by = s0.y - u * (0.04 + b * 0.055) - ((t * 18 + b * 7) % 14) * 0.5;
        ctx.beginPath();
        ctx.arc(s0.x - u * (0.07 + b * 0.02), by, u * (0.014 + b * 0.005), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    },

    // 16. オリオン座 (ほしのヒーロー) — Head 7, shoulders 0(red) & 1, Belt 2,3,4, feet 5 & 6(blue)
    orion: function (ctx, m, t) {
      var u = m.size;
      var breathe = Math.sin(t * 2.1) * u * 0.01;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6), s7 = m.S(7);

      ctx.save();
      // Hero's starry cloak & armor torso connecting shoulders (0,1) -> waist (4,2) -> tunic hem
      ctx.fillStyle = makeGlowFill(ctx, s3.x, s3.y, u * 0.52, 'rgba(154, 212, 255, 0.36)', 'rgba(104, 152, 240, 0.14)');
      ctx.strokeStyle = 'rgba(208, 236, 255, 0.86)';
      ctx.lineWidth = Math.max(1.7, u * 0.015);
      ctx.beginPath();
      ctx.moveTo(s0.x - u * 0.06, s0.y);
      ctx.lineTo(s1.x + u * 0.06, s1.y);
      ctx.lineTo(s2.x + u * 0.08, s2.y + u * 0.02);
      ctx.lineTo(s6.x + u * 0.02, lerp(s2.y, s6.y, 0.52));
      ctx.lineTo(s5.x - u * 0.02, lerp(s4.y, s5.y, 0.52));
      ctx.lineTo(s4.x - u * 0.08, s4.y + u * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sturdy boots / legs down to Saiph (s5) and Rigel (s6)
      ctx.strokeStyle = 'rgba(202, 232, 255, 0.88)';
      ctx.lineWidth = Math.max(3.6, u * 0.036);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s4.x, s4.y + u * 0.04);
      ctx.lineTo(s5.x, s5.y);
      ctx.moveTo(s2.x, s2.y + u * 0.04);
      ctx.lineTo(s6.x, s6.y);
      ctx.stroke();

      // Iconic Golden Belt across the 3 stars (s2, s3, s4)!
      ctx.strokeStyle = 'rgba(255, 224, 118, 0.94)';
      ctx.lineWidth = Math.max(4.5, u * 0.044);
      ctx.beginPath();
      ctx.moveTo(s4.x - u * 0.04, s4.y + u * 0.01);
      ctx.lineTo(s2.x + u * 0.04, s2.y - u * 0.01);
      ctx.stroke();

      // Head & starry headband at Meissa (s7)
      ctx.fillStyle = 'rgba(255, 232, 206, 0.62)';
      ctx.strokeStyle = 'rgba(230, 244, 255, 0.88)';
      ctx.lineWidth = Math.max(1.5, u * 0.014);
      ctx.beginPath();
      ctx.arc(s7.x, s7.y + u * 0.02, u * 0.068, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, s7.x - u * 0.02, s7.y + u * 0.015, u * 0.012, 0.1, -0.2);
      drawCuteEye(ctx, s7.x + u * 0.02, s7.y + u * 0.015, u * 0.012, 0.1, -0.2);

      // Curved starlight shield held out to the right of Bellatrix (s1)
      ctx.strokeStyle = 'rgba(255, 224, 146, 0.84)';
      ctx.lineWidth = Math.max(2.4, u * 0.022);
      ctx.beginPath();
      ctx.arc(s1.x + u * 0.06, s1.y + u * 0.12 + breathe, u * 0.18, -0.95, 0.85);
      ctx.stroke();

      // Raised arm from Betelgeuse (s0) holding a warm torch/staff
      ctx.beginPath();
      ctx.moveTo(s0.x, s0.y);
      ctx.lineTo(s0.x - u * 0.12, s0.y - u * 0.15 + breathe);
      ctx.stroke();
      ctx.restore();
    },

    // 17. ぎょしゃ座 (こやぎを抱いたぎょしゃ) — Pentagon 0..4, Capella 0 top-right with cute goat kid!
    auriga: function (ctx, m, t) {
      var u = m.size;
      var bob = Math.sin(t * 2.3) * u * 0.012;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4);

      ctx.save();
      // Warm charioteer cloak spanning the pentagon (0,1,2,3,4)
      ctx.fillStyle = makeGlowFill(ctx, (s0.x + s3.x) * 0.5, (s0.y + s3.y) * 0.5, u * 0.48, 'rgba(255, 226, 136, 0.36)', 'rgba(155, 206, 255, 0.16)');
      ctx.strokeStyle = 'rgba(255, 236, 168, 0.86)';
      ctx.lineWidth = Math.max(1.7, u * 0.015);
      ctx.beginPath();
      ctx.moveTo(s0.x + u * 0.04, s0.y);
      ctx.lineTo(s1.x - u * 0.04, s1.y);
      ctx.lineTo(s2.x - u * 0.06, s2.y);
      ctx.lineTo(s3.x, s3.y + u * 0.04);
      ctx.lineTo(s4.x + u * 0.06, s4.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Charioteer's cheerful face centered near top (between s0 and s1)
      var hx = lerp(s1.x, s0.x, 0.45);
      var hy = lerp(s1.y, s0.y, 0.45) - u * 0.02;
      ctx.fillStyle = 'rgba(255, 234, 204, 0.62)';
      ctx.beginPath();
      ctx.arc(hx, hy, u * 0.082, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, hx - u * 0.024, hy - u * 0.006, u * 0.013, 0.2, -0.2);
      drawCuteEye(ctx, hx + u * 0.024, hy - u * 0.006, u * 0.013, 0.2, -0.2);

      // Cute white baby goat (こやぎ) cuddled right by golden Capella (s0)!
      var gx = s0.x + u * 0.04;
      var gy = s0.y + u * 0.12 + bob;
      ctx.fillStyle = 'rgba(252, 252, 255, 0.72)';
      ctx.strokeStyle = 'rgba(255, 240, 186, 0.90)';
      ctx.beginPath();
      ctx.ellipse(gx, gy + u * 0.06, u * 0.075, u * 0.055, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(gx + u * 0.05, gy, u * 0.052, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tiny goat ears
      ctx.beginPath();
      ctx.ellipse(gx + u * 0.02, gy - u * 0.05, u * 0.015, u * 0.032, -0.4, 0, Math.PI * 2);
      ctx.ellipse(gx + u * 0.07, gy - u * 0.05, u * 0.015, u * 0.032, 0.4, 0, Math.PI * 2);
      ctx.fill();
      drawCuteEye(ctx, gx + u * 0.065, gy - u * 0.005, u * 0.012, 0.2, -0.2);
      ctx.restore();
    },

    // 18. おうし座 (おうし) — Long horns to 5 & 6 (upper-left), V-face 0..4, orange eye Aldebaran 0!
    taurus: function (ctx, m, t) {
      var u = m.size;
      var nod = Math.sin(t * 1.9) * u * 0.01;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6), s7 = m.S(7);

      ctx.save();
      ctx.translate(0, nod);
      // Mighty curved horns sweeping cleanly to Elnath (s5) and Zeta (s6)!
      ctx.strokeStyle = 'rgba(255, 242, 206, 0.92)';
      ctx.lineWidth = Math.max(4.5, u * 0.044);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s4.x, s4.y);
      ctx.quadraticCurveTo(lerp(s4.x, s5.x, 0.45) + u * 0.04, lerp(s4.y, s5.y, 0.55) - u * 0.06, s5.x, s5.y);
      ctx.moveTo(s0.x, s0.y);
      ctx.quadraticCurveTo(lerp(s0.x, s6.x, 0.45) - u * 0.04, lerp(s0.y, s6.y, 0.55) + u * 0.06, s6.x, s6.y);
      ctx.stroke();

      // Bull's strong V-shaped head & neck toward s7
      ctx.fillStyle = makeGlowFill(ctx, s2.x, s2.y, u * 0.36, 'rgba(255, 184, 118, 0.48)', 'rgba(186, 112, 68, 0.22)');
      ctx.strokeStyle = 'rgba(255, 218, 168, 0.88)';
      ctx.lineWidth = Math.max(1.8, u * 0.016);
      ctx.beginPath();
      ctx.moveTo(s4.x - u * 0.05, s4.y - u * 0.04);
      ctx.quadraticCurveTo(s7.x + u * 0.04, s7.y - u * 0.14, s7.x + u * 0.04, s7.y + u * 0.04);
      ctx.quadraticCurveTo(s2.x + u * 0.08, s2.y + u * 0.12, s1.x, s1.y + u * 0.08);
      ctx.quadraticCurveTo(s0.x - u * 0.06, s0.y + u * 0.04, s0.x - u * 0.04, s0.y - u * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Warm snout & glowing orange Aldebaran eye at s0
      ctx.fillStyle = 'rgba(255, 224, 186, 0.55)';
      ctx.beginPath();
      ctx.ellipse(s2.x + u * 0.02, s2.y + u * 0.02, u * 0.065, u * 0.052, 0.2, 0, Math.PI * 2);
      ctx.fill();
      drawCuteEye(ctx, s0.x, s0.y, u * 0.022, -0.3, -0.1);

      // Tiny sparkling Pleiades (すばる) mini-cluster near bull's shoulder
      var pl = m.P(0.84, 0.42);
      ctx.fillStyle = 'rgba(182, 232, 255, 0.80)';
      var offsets = [[0, 0], [0.022, -0.015], [-0.02, -0.012], [0.015, 0.018], [-0.016, 0.016]];
      for (var p = 0; p < offsets.length; p++) {
        ctx.beginPath();
        ctx.arc(pl.x + offsets[p][0] * u, pl.y + offsets[p][1] * u, u * 0.01, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    // 19. おおいぬ座 (元気な大きい犬) — Head 3,2, Sirius 0 at collar/chest, paw right 1, tail left 7
    canis_major: function (ctx, m, t) {
      var u = m.size;
      var wag = Math.sin(t * 5.2) * u * 0.032;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6), s7 = m.S(7), s8 = m.S(8);

      ctx.save();
      // Wagging fluffy tail at s7!
      ctx.strokeStyle = 'rgba(205, 238, 255, 0.88)';
      ctx.lineWidth = Math.max(4.2, u * 0.042);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s4.x, s4.y);
      ctx.quadraticCurveTo(lerp(s4.x, s7.x, 0.5) - u * 0.05, lerp(s4.y, s7.y, 0.5) + wag * 0.5, s7.x - u * 0.04, s7.y + wag);
      ctx.stroke();

      // Bounding dog body connecting chest (s0) -> belly (s8) -> hip (s4,s5)
      ctx.fillStyle = makeGlowFill(ctx, s8.x, s8.y, u * 0.42, 'rgba(204, 238, 255, 0.44)', 'rgba(130, 198, 255, 0.18)');
      ctx.strokeStyle = 'rgba(222, 245, 255, 0.88)';
      ctx.lineWidth = Math.max(1.7, u * 0.015);
      ctx.beginPath();
      ctx.moveTo(s2.x - u * 0.03, s2.y);
      ctx.quadraticCurveTo(s3.x + u * 0.06, s3.y - u * 0.04, s0.x + u * 0.08, s0.y - u * 0.03);
      ctx.quadraticCurveTo(s0.x + u * 0.06, s0.y + u * 0.12, s5.x + u * 0.05, s5.y + u * 0.04);
      ctx.quadraticCurveTo(s4.x - u * 0.08, s4.y + u * 0.06, s8.x - u * 0.08, s8.y - u * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Running paws reaching to s1 and s6
      ctx.strokeStyle = 'rgba(218, 242, 255, 0.90)';
      ctx.lineWidth = Math.max(3.6, u * 0.036);
      ctx.beginPath();
      ctx.moveTo(s0.x, s0.y + u * 0.04);
      ctx.lineTo(s1.x, s1.y);
      ctx.moveTo(s5.x, s5.y);
      ctx.lineTo(s6.x, s6.y);
      ctx.stroke();

      // Cheerful dog head & floppy ear near s3, s2
      var headX = lerp(s3.x, s0.x, 0.38) + u * 0.04;
      var headY = s3.y + u * 0.07;
      ctx.fillStyle = 'rgba(232, 246, 255, 0.62)';
      ctx.beginPath();
      ctx.ellipse(headX, headY, u * 0.105, u * 0.075, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Floppy ear
      ctx.fillStyle = 'rgba(176, 218, 255, 0.56)';
      ctx.beginPath();
      ctx.ellipse(s2.x + u * 0.02, s2.y - u * 0.03, u * 0.038, u * 0.065, 0.35, 0, Math.PI * 2);
      ctx.fill();
      drawCuteEye(ctx, headX + u * 0.03, headY - u * 0.015, u * 0.016, 0.3, -0.2);

      // Sparkling golden collar right on Sirius (s0)!
      ctx.strokeStyle = 'rgba(255, 224, 118, 0.94)';
      ctx.lineWidth = Math.max(3.0, u * 0.028);
      ctx.beginPath();
      ctx.arc(s0.x, s0.y, u * 0.062, -0.8, Math.PI * 1.2);
      ctx.stroke();
      ctx.restore();
    },

    // 20. ふたご座 (仲良しふたご) — Heads Castor 0 & Pollux 1 top-left, holding hands [2,5], legs 4 & 7
    gemini: function (ctx, m, t) {
      var u = m.size;
      var sway = Math.sin(t * 2.2) * u * 0.012;
      var s0 = m.S(0), s1 = m.S(1), s2 = m.S(2), s3 = m.S(3), s4 = m.S(4), s5 = m.S(5), s6 = m.S(6), s7 = m.S(7), s8 = m.S(8);

      ctx.save();
      function drawTwin(head, shoulder, hip, foot, fillCol, strokeCol) {
        // Tunic body
        var ang = Math.atan2(hip.y - shoulder.y, hip.x - shoulder.x);
        ctx.save();
        ctx.translate((shoulder.x + hip.x) * 0.5, (shoulder.y + hip.y) * 0.5);
        ctx.rotate(ang);
        ctx.fillStyle = fillCol;
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = Math.max(1.6, u * 0.015);
        var len = Math.hypot(hip.x - shoulder.x, hip.y - shoulder.y) * 0.58;
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.max(u * 0.10, len), u * 0.068, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Legs to foot
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = Math.max(3.0, u * 0.028);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hip.x, hip.y);
        ctx.lineTo(foot.x, foot.y);
        ctx.stroke();

        // Smiling head
        ctx.fillStyle = 'rgba(255, 236, 210, 0.66)';
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = Math.max(1.5, u * 0.014);
        ctx.beginPath();
        ctx.arc(head.x, head.y + sway, u * 0.072, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawCuteEye(ctx, head.x - u * 0.02, head.y - u * 0.008 + sway, u * 0.012, 0.2, -0.2);
        drawCuteEye(ctx, head.x + u * 0.02, head.y - u * 0.008 + sway, u * 0.012, 0.2, -0.2);
      }

      // Twin 1 (Castor, cool starlight blue)
      drawTwin(s0, s2, s3, s4, 'rgba(168, 224, 255, 0.38)', 'rgba(205, 238, 255, 0.88)');
      // Twin 2 (Pollux, warm golden-amber)
      drawTwin(s1, s8, s6, s7, 'rgba(255, 212, 146, 0.38)', 'rgba(255, 230, 178, 0.88)');

      // Joined hands bridge across [2, 5] with a tiny warm heart/star!
      ctx.strokeStyle = 'rgba(255, 238, 180, 0.90)';
      ctx.lineWidth = Math.max(2.6, u * 0.024);
      ctx.beginPath();
      ctx.moveTo(s2.x, s2.y);
      ctx.lineTo(s5.x, s5.y);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 198, 218, 0.78)';
      ctx.beginPath();
      ctx.arc((s2.x + s5.x) * 0.5, (s2.y + s5.y) * 0.5, u * 0.026, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  // =========================================================================
  // 6. All 20 Realistic Portrait Fallback Painters (Offline / Load-Safe)
  //    High-detail painterly Canvas scenes used immediately & when offline!
  // =========================================================================

  var fallbackPortraitCache = {};

  function paintBackdrop(ctx, w, h, topCol, midCol, botCol) {
    var g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, topCol);
    g.addColorStop(0.55, midCol);
    g.addColorStop(1, botCol);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function paintTinyStars(ctx, w, h, count, seed) {
    var s = seed || 12345;
    for (var i = 0; i < count; i++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      var rx = (s & 0xffff) / 65535;
      s = (s * 1664525 + 1013904223) >>> 0;
      var ry = (s & 0xffff) / 65535;
      var r = 0.6 + ((s >>> 16) % 10) * 0.16;
      ctx.fillStyle = i % 4 === 0 ? 'rgba(255,235,190,0.85)' : 'rgba(235,246,255,0.82)';
      ctx.beginPath();
      ctx.arc(rx * w, ry * h, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawRealFallbackCanvas(ctx, id, x, y, w, h) {
    var key = normalizeId(id);
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();

    switch (key) {
      case 'big_dipper': {
        // Warm forest brown bear in golden woodland light
        paintBackdrop(ctx, w, h, '#2c4d3e', '#4f7a5a', '#2b3e28');
        // Soft sunlit mist
        var bg = ctx.createRadialGradient(w * 0.3, h * 0.25, 4, w * 0.3, h * 0.25, w * 0.55);
        bg.addColorStop(0, 'rgba(255,235,175,0.42)');
        bg.addColorStop(1, 'rgba(255,235,175,0)');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        // Bear shoulders & head
        ctx.fillStyle = '#5c3b24';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.88, w * 0.38, h * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6f482c';
        ctx.beginPath();
        ctx.arc(w * 0.35, h * 0.34, w * 0.08, 0, Math.PI * 2);
        ctx.arc(w * 0.65, h * 0.34, w * 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.52, w * 0.22, h * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a87d56';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.61, w * 0.10, h * 0.085, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#24150c';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.58, w * 0.045, h * 0.032, 0, 0, Math.PI * 2);
        ctx.fill();
        drawCuteEye(ctx, w * 0.42, h * 0.48, w * 0.022);
        drawCuteEye(ctx, w * 0.58, h * 0.48, w * 0.022);
        break;
      }

      case 'leo': {
        // Golden savanna male lion
        paintBackdrop(ctx, w, h, '#e8a254', '#c97b3e', '#6f4e28');
        // Rich shaggy mane
        ctx.fillStyle = '#6e3b17';
        for (var lm = 0; lm < 16; lm++) {
          var la = (lm * Math.PI * 2) / 16;
          ctx.beginPath();
          ctx.arc(w * 0.5 + Math.cos(la) * w * 0.17, h * 0.53 + Math.sin(la) * h * 0.24, w * 0.10, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#d99e4e';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.54, w * 0.17, h * 0.23, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2cc8f';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.63, w * 0.085, h * 0.075, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#402010';
        ctx.beginPath();
        ctx.moveTo(w * 0.46, h * 0.58);
        ctx.lineTo(w * 0.54, h * 0.58);
        ctx.lineTo(w * 0.5, h * 0.63);
        ctx.closePath();
        ctx.fill();
        drawCuteEye(ctx, w * 0.43, h * 0.49, w * 0.022);
        drawCuteEye(ctx, w * 0.57, h * 0.49, w * 0.022);
        break;
      }

      case 'bootes': {
        // Peaceful cow in green sunlit meadow
        paintBackdrop(ctx, w, h, '#6cb4e8', '#a8db9a', '#4a8540');
        ctx.fillStyle = '#f8f6f0';
        ctx.beginPath();
        ctx.ellipse(w * 0.52, h * 0.64, w * 0.24, h * 0.17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2d2826';
        ctx.beginPath();
        ctx.ellipse(w * 0.48, h * 0.60, w * 0.08, h * 0.07, 0.3, 0, Math.PI * 2);
        ctx.ellipse(w * 0.62, h * 0.68, w * 0.06, h * 0.05, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f8f6f0';
        ctx.beginPath();
        ctx.ellipse(w * 0.30, h * 0.54, w * 0.09, h * 0.11, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f0b6b0';
        ctx.beginPath();
        ctx.ellipse(w * 0.27, h * 0.62, w * 0.065, h * 0.045, 0, 0, Math.PI * 2);
        ctx.fill();
        drawCuteEye(ctx, w * 0.31, h * 0.51, w * 0.017);
        break;
      }

      case 'corona_borealis': {
        // Radiant jeweled golden crown on royal velvet
        paintBackdrop(ctx, w, h, '#1d1136', '#331c54', '#160b29');
        var cg = ctx.createLinearGradient(w * 0.22, h * 0.3, w * 0.78, h * 0.78);
        cg.addColorStop(0, '#ffe896');
        cg.addColorStop(0.5, '#f2b738');
        cg.addColorStop(1, '#c98818');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(w * 0.22, h * 0.74);
        ctx.lineTo(w * 0.18, h * 0.34);
        ctx.lineTo(w * 0.34, h * 0.52);
        ctx.lineTo(w * 0.50, h * 0.24);
        ctx.lineTo(w * 0.66, h * 0.52);
        ctx.lineTo(w * 0.82, h * 0.34);
        ctx.lineTo(w * 0.78, h * 0.74);
        ctx.closePath();
        ctx.fill();
        var gems = [[0.50, 0.56, '#ff5c93'], [0.34, 0.62, '#5ce1ff'], [0.66, 0.62, '#7dffb3']];
        gems.forEach(function (gm) {
          ctx.fillStyle = gm[2];
          ctx.beginPath();
          ctx.arc(w * gm[0], h * gm[1], w * 0.045, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }

      case 'virgo': {
        // Golden sunlit wheat stalks
        paintBackdrop(ctx, w, h, '#7ec4f2', '#e8d49c', '#b58932');
        for (var wh = 0; wh < 9; wh++) {
          var wx = w * (0.14 + wh * 0.09);
          var tilt = (wh - 4) * 0.05;
          ctx.strokeStyle = '#d9a438';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(wx, h);
          ctx.quadraticCurveTo(wx + tilt * 30, h * 0.62, wx + tilt * 55, h * 0.22);
          ctx.stroke();
          ctx.fillStyle = '#f5cb5c';
          for (var g = 0; g < 6; g++) {
            var gy = h * (0.24 + g * 0.065);
            var gx = wx + tilt * (55 - g * 6);
            ctx.beginPath();
            ctx.ellipse(gx - 5, gy, 7, 3.5, -0.5, 0, Math.PI * 2);
            ctx.ellipse(gx + 5, gy + 2, 7, 3.5, 0.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        break;
      }

      case 'scorpius': {
        // Warm sunset desert & friendly amber-dark scorpion
        paintBackdrop(ctx, w, h, '#40223a', '#b5563c', '#d9985a');
        ctx.fillStyle = '#4f281b';
        ctx.beginPath();
        ctx.ellipse(w * 0.52, h * 0.62, w * 0.16, h * 0.12, -0.1, 0, Math.PI * 2);
        ctx.fill();
        // Curved segmented tail
        var tpts = [[0.66, 0.60], [0.74, 0.52], [0.76, 0.40], [0.68, 0.30], [0.58, 0.30]];
        tpts.forEach(function (tp, ti) {
          ctx.beginPath();
          ctx.arc(w * tp[0], h * tp[1], w * (0.045 - ti * 0.005), 0, Math.PI * 2);
          ctx.fill();
        });
        // Claws
        ctx.strokeStyle = '#4f281b';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w * 0.38, h * 0.56);
        ctx.quadraticCurveTo(w * 0.25, h * 0.42, w * 0.22, h * 0.52);
        ctx.moveTo(w * 0.38, h * 0.66);
        ctx.quadraticCurveTo(w * 0.26, h * 0.78, w * 0.22, h * 0.68);
        ctx.stroke();
        break;
      }

      case 'cygnus': {
        // Graceful white mute swan on twilight blue lake
        paintBackdrop(ctx, w, h, '#38629c', '#548ec2', '#1d3c68');
        ctx.fillStyle = '#f8fbff';
        ctx.beginPath();
        ctx.ellipse(w * 0.44, h * 0.66, w * 0.24, h * 0.14, -0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f8fbff';
        ctx.lineWidth = w * 0.06;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w * 0.62, h * 0.62);
        ctx.bezierCurveTo(w * 0.74, h * 0.52, w * 0.64, h * 0.22, w * 0.74, h * 0.28);
        ctx.stroke();
        ctx.fillStyle = '#ff922e';
        ctx.beginPath();
        ctx.moveTo(w * 0.76, h * 0.26);
        ctx.lineTo(w * 0.85, h * 0.31);
        ctx.lineTo(w * 0.75, h * 0.32);
        ctx.closePath();
        ctx.fill();
        drawCuteEye(ctx, w * 0.74, h * 0.27, w * 0.015);
        break;
      }

      case 'lyra': {
        // Golden ancient lyre in soft starry theatre light
        paintBackdrop(ctx, w, h, '#1b1d45', '#2f326b', '#171738');
        ctx.strokeStyle = '#f5ca5c';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(w * 0.32, h * 0.24);
        ctx.bezierCurveTo(w * 0.20, h * 0.52, w * 0.28, h * 0.78, w * 0.50, h * 0.80);
        ctx.bezierCurveTo(w * 0.72, h * 0.78, w * 0.80, h * 0.52, w * 0.68, h * 0.24);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(w * 0.26, h * 0.24);
        ctx.lineTo(w * 0.74, h * 0.24);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,244,196,0.82)';
        ctx.lineWidth = 1.6;
        for (var ls = 0; ls < 6; ls++) {
          var sx = w * (0.37 + ls * 0.052);
          ctx.beginPath();
          ctx.moveTo(sx, h * 0.24);
          ctx.lineTo(sx, h * 0.76);
          ctx.stroke();
        }
        break;
      }

      case 'aquila': {
        // Golden eagle soaring in bright mountain sky
        paintBackdrop(ctx, w, h, '#2c68b2', '#6ea8dc', '#b8d9f0');
        ctx.fillStyle = '#4d321c';
        ctx.beginPath();
        ctx.moveTo(w * 0.50, h * 0.44);
        ctx.quadraticCurveTo(w * 0.22, h * 0.18, w * 0.08, h * 0.42);
        ctx.quadraticCurveTo(w * 0.28, h * 0.56, w * 0.46, h * 0.56);
        ctx.lineTo(w * 0.54, h * 0.56);
        ctx.quadraticCurveTo(w * 0.72, h * 0.56, w * 0.92, h * 0.42);
        ctx.quadraticCurveTo(w * 0.78, h * 0.18, w * 0.50, h * 0.44);
        ctx.fill();
        ctx.fillStyle = '#d4a259';
        ctx.beginPath();
        ctx.arc(w * 0.50, h * 0.38, w * 0.065, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2b82e';
        ctx.beginPath();
        ctx.moveTo(w * 0.54, h * 0.36);
        ctx.lineTo(w * 0.62, h * 0.40);
        ctx.lineTo(w * 0.53, h * 0.42);
        ctx.closePath();
        ctx.fill();
        break;
      }

      case 'sagittarius': {
        // Dense glowing summer Milky Way over mountains
        paintBackdrop(ctx, w, h, '#050819', '#12204a', '#1b2b52');
        ctx.save();
        ctx.translate(w * 0.5, h * 0.5);
        ctx.rotate(-0.45);
        var mw = ctx.createLinearGradient(0, -h * 0.42, 0, h * 0.42);
        mw.addColorStop(0, 'rgba(140,180,255,0)');
        mw.addColorStop(0.5, 'rgba(255,228,185,0.42)');
        mw.addColorStop(1, 'rgba(140,180,255,0)');
        ctx.fillStyle = mw;
        ctx.fillRect(-w, -h * 0.42, w * 2, h * 0.84);
        ctx.restore();
        paintTinyStars(ctx, w, h, 75, 1010);
        ctx.fillStyle = '#090d1f';
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, h * 0.78);
        ctx.lineTo(w * 0.32, h * 0.66);
        ctx.lineTo(w * 0.66, h * 0.76);
        ctx.lineTo(w, h * 0.62);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
        break;
      }

      case 'cassiopeia': {
        // Real starfield W of Cassiopeia in deep autumn velvet sky
        paintBackdrop(ctx, w, h, '#07091e', '#141740', '#231d4f');
        paintTinyStars(ctx, w, h, 65, 1111);
        var wPts = [[0.14, 0.44], [0.34, 0.68], [0.52, 0.46], [0.70, 0.66], [0.86, 0.36]];
        ctx.strokeStyle = 'rgba(218, 198, 255, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        wPts.forEach(function (p, i) {
          if (i === 0) ctx.moveTo(w * p[0], h * p[1]);
          else ctx.lineTo(w * p[0], h * p[1]);
        });
        ctx.stroke();
        wPts.forEach(function (p) {
          var sg = ctx.createRadialGradient(w * p[0], h * p[1], 1, w * p[0], h * p[1], 16);
          sg.addColorStop(0, 'rgba(255,252,235,1)');
          sg.addColorStop(0.35, 'rgba(220,200,255,0.55)');
          sg.addColorStop(1, 'rgba(220,200,255,0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(w * p[0], h * p[1], 16, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }

      case 'ursa_minor': {
        // Adorable baby brown bear cub on mossy forest floor
        paintBackdrop(ctx, w, h, '#3d6347', '#6a8e5a', '#485c37');
        ctx.fillStyle = '#7d5434';
        ctx.beginPath();
        ctx.ellipse(w * 0.52, h * 0.70, w * 0.22, h * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w * 0.38, h * 0.36, w * 0.06, 0, Math.PI * 2);
        ctx.arc(w * 0.56, h * 0.36, w * 0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w * 0.47, h * 0.48, w * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#bd9268';
        ctx.beginPath();
        ctx.ellipse(w * 0.47, h * 0.53, w * 0.065, h * 0.055, 0, 0, Math.PI * 2);
        ctx.fill();
        drawCuteEye(ctx, w * 0.42, h * 0.45, w * 0.019);
        drawCuteEye(ctx, w * 0.52, h * 0.45, w * 0.019);
        break;
      }

      case 'pegasus': {
        // Radiant white horse galloping on sunny meadow
        paintBackdrop(ctx, w, h, '#69a8e6', '#a4d0f2', '#5b964c');
        ctx.fillStyle = '#f5f6fa';
        ctx.beginPath();
        ctx.ellipse(w * 0.48, h * 0.62, w * 0.22, h * 0.13, -0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(w * 0.62, h * 0.58);
        ctx.lineTo(w * 0.72, h * 0.32);
        ctx.lineTo(w * 0.84, h * 0.42);
        ctx.lineTo(w * 0.78, h * 0.48);
        ctx.lineTo(w * 0.68, h * 0.64);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#f5f6fa';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w * 0.60, h * 0.68);
        ctx.lineTo(w * 0.72, h * 0.88);
        ctx.moveTo(w * 0.34, h * 0.68);
        ctx.lineTo(w * 0.24, h * 0.88);
        ctx.stroke();
        drawCuteEye(ctx, w * 0.75, h * 0.38, w * 0.014);
        break;
      }

      case 'andromeda': {
        // Majestic spiral Andromeda Galaxy (M31)
        paintBackdrop(ctx, w, h, '#040614', '#0b1028', '#06081a');
        paintTinyStars(ctx, w, h, 80, 1414);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.5);
        ctx.rotate(-0.42);
        ctx.scale(2.1, 0.62);
        var m31 = ctx.createRadialGradient(0, 0, 2, 0, 0, h * 0.52);
        m31.addColorStop(0, 'rgba(255,252,235,1)');
        m31.addColorStop(0.22, 'rgba(255,232,190,0.82)');
        m31.addColorStop(0.55, 'rgba(175,196,255,0.36)');
        m31.addColorStop(1, 'rgba(110,140,220,0)');
        ctx.fillStyle = m31;
        ctx.beginPath();
        ctx.arc(0, 0, h * 0.52, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'piscis_austrinus': {
        // Vivid blue reef fish in sunlit coral sea
        paintBackdrop(ctx, w, h, '#0c62a6', '#168ac7', '#083a6b');
        ctx.fillStyle = '#22b8ff';
        ctx.beginPath();
        ctx.ellipse(w * 0.46, h * 0.52, w * 0.24, h * 0.19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffda47';
        ctx.beginPath();
        ctx.moveTo(w * 0.66, h * 0.52);
        ctx.lineTo(w * 0.86, h * 0.34);
        ctx.lineTo(w * 0.86, h * 0.70);
        ctx.closePath();
        ctx.fill();
        drawCuteEye(ctx, w * 0.30, h * 0.48, w * 0.025);
        break;
      }

      case 'orion': {
        // Luminous Hubble-inspired Orion Nebula (M42)
        paintBackdrop(ctx, w, h, '#06081a', '#1b1438', '#0a0f26');
        paintTinyStars(ctx, w, h, 70, 1616);
        var clouds = [
          [0.48, 0.52, 0.42, 'rgba(255,142,198,0.62)'],
          [0.56, 0.44, 0.34, 'rgba(128,205,255,0.52)'],
          [0.42, 0.58, 0.28, 'rgba(255,212,155,0.48)'],
          [0.50, 0.50, 0.16, 'rgba(255,252,240,0.92)']
        ];
        clouds.forEach(function (cl) {
          var ng = ctx.createRadialGradient(w * cl[0], h * cl[1], 2, w * cl[0], h * cl[1], w * cl[2]);
          ng.addColorStop(0, cl[3]);
          ng.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = ng;
          ctx.beginPath();
          ctx.arc(w * cl[0], h * cl[1], w * cl[2], 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }

      case 'auriga': {
        // Adorable white baby goat kid in sunlit grass
        paintBackdrop(ctx, w, h, '#7bc0eb', '#9ed48a', '#558c44');
        ctx.fillStyle = '#f8f6f2';
        ctx.beginPath();
        ctx.ellipse(w * 0.52, h * 0.68, w * 0.20, h * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(w * 0.38, h * 0.44, w * 0.10, h * 0.12, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e8d8ce';
        ctx.beginPath();
        ctx.ellipse(w * 0.47, h * 0.44, w * 0.035, h * 0.08, -0.4, 0, Math.PI * 2);
        ctx.fill();
        drawCuteEye(ctx, w * 0.35, h * 0.42, w * 0.018);
        break;
      }

      case 'taurus': {
        // Majestic shaggy Highland bull with sweeping horns
        paintBackdrop(ctx, w, h, '#5f87a8', '#8ba878', '#4d663a');
        ctx.strokeStyle = '#efe0c2';
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w * 0.36, h * 0.44);
        ctx.quadraticCurveTo(w * 0.16, h * 0.38, w * 0.16, h * 0.20);
        ctx.moveTo(w * 0.64, h * 0.44);
        ctx.quadraticCurveTo(w * 0.84, h * 0.38, w * 0.84, h * 0.20);
        ctx.stroke();
        ctx.fillStyle = '#9c5228';
        ctx.beginPath();
        ctx.ellipse(w * 0.50, h * 0.58, w * 0.21, h * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c47b4e';
        ctx.beginPath();
        ctx.ellipse(w * 0.50, h * 0.72, w * 0.11, h * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();
        drawCuteEye(ctx, w * 0.42, h * 0.52, w * 0.02);
        drawCuteEye(ctx, w * 0.58, h * 0.52, w * 0.02);
        break;
      }

      case 'canis_major': {
        // Friendly smiling Golden Retriever
        paintBackdrop(ctx, w, h, '#78b8e6', '#a4d498', '#528c46');
        ctx.fillStyle = '#d49a48';
        ctx.beginPath();
        ctx.ellipse(w * 0.30, h * 0.56, w * 0.08, h * 0.17, 0.2, 0, Math.PI * 2);
        ctx.ellipse(w * 0.70, h * 0.56, w * 0.08, h * 0.17, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e8b968';
        ctx.beginPath();
        ctx.ellipse(w * 0.50, h * 0.54, w * 0.20, h * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f5d99e';
        ctx.beginPath();
        ctx.ellipse(w * 0.50, h * 0.64, w * 0.095, h * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#241812';
        ctx.beginPath();
        ctx.ellipse(w * 0.50, h * 0.60, w * 0.042, h * 0.03, 0, 0, Math.PI * 2);
        ctx.fill();
        drawCuteEye(ctx, w * 0.42, h * 0.49, w * 0.021);
        drawCuteEye(ctx, w * 0.58, h * 0.49, w * 0.021);
        break;
      }

      case 'gemini':
      default: {
        // Twin bright stars Castor (blue-white) & Pollux (warm amber) in winter twilight
        paintBackdrop(ctx, w, h, '#060c24', '#101f4c', '#1c3268');
        paintTinyStars(ctx, w, h, 68, 2020);
        var pair = [
          { cx: 0.36, cy: 0.44, col: 'rgba(175, 224, 255, 0.85)' },
          { cx: 0.64, cy: 0.50, col: 'rgba(255, 206, 138, 0.88)' }
        ];
        pair.forEach(function (st) {
          var sx = w * st.cx;
          var sy = h * st.cy;
          var sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, w * 0.20);
          sg.addColorStop(0, 'rgba(255,255,255,1)');
          sg.addColorStop(0.28, st.col);
          sg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sx, sy, w * 0.20, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
    }

    ctx.restore();
  }

  function getCachedFallbackCanvas(id, w, h) {
    var key = normalizeId(id) + '_' + w + 'x' + h;
    if (fallbackPortraitCache[key]) return fallbackPortraitCache[key];
    if (typeof document === 'undefined') return null;
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var g = c.getContext('2d');
    if (g) drawRealFallbackCanvas(g, id, 0, 0, w, h);
    fallbackPortraitCache[key] = c;
    return c;
  }

  // =========================================================================
  // 7. State Management (Transforms, Costumes, Rope, Swipe & Card)
  // =========================================================================

  var config = {
    canvas: null,
    container: null,
    getTargets: null,
    getPlacedIds: null,
    onStageChange: null,
    onCostumeChange: null,
    onReplay: null,
    voiceBaseUrl: null,
    autoBindPointer: false,
    showRope: true
  };

  var transforms = {};       // id -> { startTime, lastPhase, realTriggered, voiceTriggered, target }
  var costumes = {};         // id -> { target: 0..1, current: 0..1, wipeDir: 1|-1, revealedBurst: number }
  var globalCostumeTarget = 1;
  var globalCostumeCurrent = 1;
  var ropeVisible = false;
  var forceRopeVisible = null; // null = auto (visible when >= 1 constellation placed)
  var lastFrameNow = nowMs();

  // Floating Real Photo Card state
  var cardState = {
    openId: null,
    autoCloseTimer: null,
    stageTickTimer: null,
    el: null,
    photoCanvas: null,
    photoImg: null,
    titleEl: null,
    subEl: null,
    stepEls: [],
    costumeBtn: null
  };

  // Golden Star-Tassel Rope DOM state
  var ropeState = {
    el: null,
    cordEl: null,
    handleEl: null,
    iconEl: null,
    dragging: false,
    pointerId: null,
    startY: 0,
    startVal: 1,
    moved: false
  };

  // Swipe / Tap gesture on placed constellations
  var swipeState = {
    active: false,
    pointerId: null,
    id: null,
    target: null,
    startX: 0,
    startY: 0,
    startCostume: 1,
    moved: false,
    swiped: false
  };

  var boundListeners = [];
  var stylesInjected = false;

  function ensureCostumeSlot(id) {
    var key = normalizeId(id);
    if (!costumes[key]) {
      costumes[key] = {
        target: globalCostumeTarget,
        current: globalCostumeTarget,
        wipeDir: 1,
        revealedBurst: 0,
        lastNow: nowMs()
      };
    }
    return costumes[key];
  }

  function emitStageChange(id, phase) {
    if (typeof config.onStageChange === 'function') {
      try {
        config.onStageChange(id, phase);
      } catch (_) {}
    }
  }

  function emitCostumeChange(id, amount) {
    if (typeof config.onCostumeChange === 'function') {
      try {
        config.onCostumeChange(id, amount);
      } catch (_) {}
    }
  }

  // =========================================================================
  // 8. Scoped CSS & Tactile DOM Overlays (Real Photo Card + Costume Rope)
  // =========================================================================

  function injectStyles() {
    if (stylesInjected || typeof document === 'undefined') return;
    if (document.getElementById('v2-picture-styles')) {
      stylesInjected = true;
      return;
    }
    var style = document.createElement('style');
    style.id = 'v2-picture-styles';
    style.textContent = [
      /* Floating Real Photo Card (iPad landscape friendly, non-blocking) */
      '.v2-pic-card {',
      '  position: fixed; z-index: 22; width: min(296px, 34vw);',
      '  border-radius: 26px; padding: 12px 14px 14px;',
      '  background: radial-gradient(ellipse at top, rgba(22, 36, 82, 0.94), rgba(9, 15, 38, 0.94));',
      '  border: 2px solid rgba(255, 228, 145, 0.68);',
      '  box-shadow: 0 14px 40px rgba(0,0,0,0.55), 0 0 28px rgba(255, 220, 118, 0.26);',
      '  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);',
      '  color: #f8fbff; font-family: "Hiragino Maru Gothic ProN", "Yu Maru Gothic", system-ui, sans-serif;',
      '  opacity: 0; pointer-events: none;',
      '  transform: translateY(14px) scale(0.92);',
      '  transition: opacity 0.34s ease, transform 0.38s cubic-bezier(0.2, 1.32, 0.38, 1);',
      '  touch-action: manipulation; user-select: none; -webkit-user-select: none;',
      '}',
      '.v2-pic-card.visible {',
      '  opacity: 1; pointer-events: auto; transform: translateY(0) scale(1);',
      '}',
      '.v2-pic-steps {',
      '  display: flex; align-items: center; justify-content: center; gap: 6px; margin-bottom: 8px;',
      '}',
      '.v2-pic-step {',
      '  display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 999px;',
      '  font-size: 11px; font-weight: 800; letter-spacing: 0.03em;',
      '  background: rgba(255,255,255,0.08); color: rgba(225,238,255,0.65);',
      '  border: 1px solid rgba(255,255,255,0.14); transition: all 0.25s ease;',
      '}',
      '.v2-pic-step.active {',
      '  background: rgba(255, 224, 128, 0.25); color: #fff6cf;',
      '  border-color: rgba(255, 224, 128, 0.85); transform: scale(1.06);',
      '}',
      '.v2-pic-step.done {',
      '  background: rgba(140, 226, 255, 0.18); color: #d8f4ff;',
      '  border-color: rgba(140, 226, 255, 0.45);',
      '}',
      '.v2-pic-frame {',
      '  position: relative; width: 100%; aspect-ratio: 16 / 10; border-radius: 18px;',
      '  overflow: hidden; background: #0c1636; border: 1.5px solid rgba(255, 236, 175, 0.42);',
      '  box-shadow: inset 0 0 18px rgba(0,0,0,0.45);',
      '}',
      '.v2-pic-frame canvas, .v2-pic-frame img {',
      '  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block;',
      '}',
      '.v2-pic-frame img {',
      '  opacity: 0; transition: opacity 0.35s ease;',
      '}',
      '.v2-pic-frame img.loaded { opacity: 1; }',
      '.v2-pic-badge {',
      '  position: absolute; left: 8px; bottom: 8px; padding: 3px 10px; border-radius: 999px;',
      '  background: rgba(8, 14, 34, 0.74); border: 1px solid rgba(255, 230, 150, 0.45);',
      '  font-size: 12px; font-weight: 800; color: #fff4cc; pointer-events: none;',
      '}',
      '.v2-pic-meta { margin-top: 9px; display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
      '.v2-pic-text { min-width: 0; flex: 1; }',
      '.v2-pic-title { font-size: 20px; font-weight: 800; color: #fff8dc; line-height: 1.15; }',
      '.v2-pic-sub { margin-top: 2px; font-size: 12px; font-weight: 700; color: rgba(226, 240, 255, 0.88); line-height: 1.3; }',
      '.v2-pic-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }',
      '.v2-pic-btn {',
      '  width: 44px; height: 44px; border-radius: 999px; border: 1.5px solid rgba(255, 232, 158, 0.52);',
      '  background: rgba(255, 224, 128, 0.16); color: #fff8dc; font-size: 20px; line-height: 1;',
      '  display: inline-flex; align-items: center; justify-content: center; cursor: pointer;',
      '  transition: transform 0.14s ease, background 0.2s ease;',
      '}',
      '.v2-pic-btn:active { transform: scale(0.92); }',
      '.v2-pic-btn.costume-off { background: rgba(125, 212, 255, 0.22); border-color: rgba(145, 228, 255, 0.72); }',
      '.v2-pic-close {',
      '  position: absolute; top: 8px; right: 8px; width: 32px; height: 32px; border-radius: 999px;',
      '  border: 1px solid rgba(255,255,255,0.28); background: rgba(10, 16, 40, 0.72);',
      '  color: rgba(240,246,255,0.88); font-size: 15px; font-weight: 800; cursor: pointer;',
      '  display: inline-flex; align-items: center; justify-content: center;',
      '}',
      '',
      /* Golden Star-Tassel Costume Rope (仕様3: 星の衣装係 綱ハンドル) */
      '.v2-pic-rope {',
      '  position: fixed; top: calc(74px + env(safe-area-inset-top, 0px));',
      '  right: calc(14px + env(safe-area-inset-right, 0px));',
      '  z-index: 18; width: 64px; height: 186px;',
      '  display: flex; flex-direction: column; align-items: center;',
      '  pointer-events: none; opacity: 0; transform: translateX(18px);',
      '  transition: opacity 0.35s ease, transform 0.35s cubic-bezier(0.2, 1.2, 0.4, 1);',
      '  touch-action: none; user-select: none; -webkit-user-select: none;',
      '}',
      '.v2-pic-rope.visible { opacity: 1; transform: translateX(0); }',
      '.v2-pic-rope-mount {',
      '  width: 24px; height: 12px; border-radius: 999px;',
      '  background: linear-gradient(180deg, #ffe79a, #c79332);',
      '  box-shadow: 0 2px 8px rgba(0,0,0,0.45);',
      '}',
      '.v2-pic-rope-cord {',
      '  width: 6px; height: 54px; border-radius: 4px;',
      '  background: repeating-linear-gradient(135deg, #ffe9a8 0px, #ffe9a8 5px, #d49d3b 5px, #d49d3b 10px);',
      '  box-shadow: 0 0 10px rgba(255, 218, 120, 0.45);',
      '  transition: height 0.16s ease-out;',
      '}',
      '.v2-pic-rope.dragging .v2-pic-rope-cord { transition: none; }',
      '.v2-pic-rope-handle {',
      '  pointer-events: auto; cursor: grab; touch-action: none;',
      '  width: 58px; height: 58px; border-radius: 999px; border: 2.5px solid rgba(255, 232, 148, 0.88);',
      '  background: radial-gradient(circle at 35% 30%, rgba(56, 76, 148, 0.92), rgba(16, 26, 66, 0.92));',
      '  box-shadow: 0 8px 22px rgba(0,0,0,0.48), 0 0 20px rgba(255, 224, 128, 0.42);',
      '  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px;',
      '  color: #fff8d8; transition: transform 0.16s ease, border-color 0.25s ease, box-shadow 0.25s ease;',
      '}',
      '.v2-pic-rope-handle:active { cursor: grabbing; transform: scale(0.95); }',
      '.v2-pic-rope.costume-off .v2-pic-rope-handle {',
      '  border-color: rgba(152, 232, 255, 0.92);',
      '  box-shadow: 0 8px 22px rgba(0,0,0,0.48), 0 0 22px rgba(138, 224, 255, 0.50);',
      '}',
      '.v2-pic-rope-icon { width: 28px; height: 28px; display: block; pointer-events: none; }',
      '.v2-pic-rope-tag { font-size: 9px; font-weight: 800; letter-spacing: 0.04em; opacity: 0.92; pointer-events: none; }',
      '.v2-pic-rope-tassel {',
      '  width: 14px; height: 18px; margin-top: -2px;',
      '  background: linear-gradient(180deg, #ffd76a, #e29e2a);',
      '  clip-path: polygon(25% 0%, 75% 0%, 100% 100%, 0% 100%);',
      '  opacity: 0.88; pointer-events: none;',
      '}',
      '@media (max-height: 540px) {',
      '  .v2-pic-card { width: 248px; padding: 10px 12px; }',
      '  .v2-pic-rope { top: 60px; height: 156px; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
    stylesInjected = true;
  }

  function getHostContainer() {
    if (config.container && config.container.appendChild) return config.container;
    if (typeof document !== 'undefined' && document.body) return document.body;
    return null;
  }

  function svgRopeIcon(isCostumeOn) {
    if (isCostumeOn) {
      // Star wearing a glowing cape/picture icon
      return (
        '<svg class="v2-pic-rope-icon" viewBox="0 0 32 32" aria-hidden="true">' +
        '<path d="M7 25 C9 15, 13 11, 16 11 C19 11, 23 15, 25 25 Q16 21 7 25 Z" fill="rgba(255,214,112,0.52)" stroke="#ffe592" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M16 4 L18.1 9.1 L23.6 9.6 L19.4 13.2 L20.7 18.5 L16 15.6 L11.3 18.5 L12.6 13.2 L8.4 9.6 L13.9 9.1 Z" fill="#fff4c4" stroke="#ffd258" stroke-width="1.2"/>' +
        '</svg>'
      );
    }
    // Pure landmark stars icon (絵をどけて星だけ！)
    return (
      '<svg class="v2-pic-rope-icon" viewBox="0 0 32 32" aria-hidden="true">' +
      '<line x1="7" y1="22" x2="16" y2="11" stroke="rgba(166,232,255,0.72)" stroke-width="1.8" stroke-dasharray="2.5 2.5"/>' +
      '<line x1="16" y1="11" x2="25" y2="19" stroke="rgba(166,232,255,0.72)" stroke-width="1.8" stroke-dasharray="2.5 2.5"/>' +
      '<circle cx="7" cy="22" r="3.4" fill="#ffffff"/>' +
      '<circle cx="16" cy="11" r="4.2" fill="#ffe89e"/>' +
      '<circle cx="25" cy="19" r="3.4" fill="#a8e8ff"/>' +
      '</svg>'
    );
  }

  function updateRopeVisual() {
    if (!ropeState.el) return;
    var show = forceRopeVisible !== null ? forceRopeVisible : (config.showRope && ropeVisible);
    ropeState.el.classList.toggle('visible', Boolean(show));
    var isOn = globalCostumeTarget >= 0.5;
    ropeState.el.classList.toggle('costume-off', !isOn);
    ropeState.el.classList.toggle('dragging', ropeState.dragging);
    // Cord length grows as you pull the rope DOWN to take costumes OFF (amount: 1 -> 0)
    var pullFrac = clamp(1 - globalCostumeCurrent, 0, 1);
    var cordH = Math.round(36 + pullFrac * 62);
    if (ropeState.cordEl) ropeState.cordEl.style.height = cordH + 'px';
    if (ropeState.iconEl) ropeState.iconEl.innerHTML = svgRopeIcon(isOn);
    if (ropeState.handleEl) {
      var tag = ropeState.handleEl.querySelector('.v2-pic-rope-tag');
      if (tag) tag.textContent = isOn ? 'えあり' : 'ほしだけ';
      ropeState.handleEl.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    }
  }

  function ensureRopeUI() {
    if (ropeState.el || typeof document === 'undefined') return;
    var host = getHostContainer();
    if (!host) return;
    injectStyles();

    var wrap = document.createElement('div');
    wrap.className = 'v2-pic-rope';
    wrap.setAttribute('aria-label', 'ほしの いしょう つな');

    var mount = document.createElement('div');
    mount.className = 'v2-pic-rope-mount';

    var cord = document.createElement('div');
    cord.className = 'v2-pic-rope-cord';

    var handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'v2-pic-rope-handle';
    handle.setAttribute('aria-label', 'せいざの えを ひっぱって だし入れ');

    var iconWrap = document.createElement('span');
    iconWrap.innerHTML = svgRopeIcon(true);

    var tag = document.createElement('span');
    tag.className = 'v2-pic-rope-tag';
    tag.textContent = 'えあり';

    handle.appendChild(iconWrap);
    handle.appendChild(tag);

    var tassel = document.createElement('div');
    tassel.className = 'v2-pic-rope-tassel';

    wrap.appendChild(mount);
    wrap.appendChild(cord);
    wrap.appendChild(handle);
    wrap.appendChild(tassel);
    host.appendChild(wrap);

    // Tactile pull / tap handling on the rope handle
    var onDown = function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      SoundEngine.unlock();
      ropeState.dragging = true;
      ropeState.pointerId = ev.pointerId;
      ropeState.startY = ev.clientY;
      ropeState.startVal = globalCostumeCurrent;
      ropeState.moved = false;
      if (handle.setPointerCapture) {
        try { handle.setPointerCapture(ev.pointerId); } catch (_) {}
      }
      updateRopeVisual();
    };

    var onMove = function (ev) {
      if (!ropeState.dragging || ev.pointerId !== ropeState.pointerId) return;
      ev.preventDefault();
      var dy = ev.clientY - ropeState.startY;
      if (Math.abs(dy) > 10) ropeState.moved = true;
      // Pulling DOWN (dy > 0) lowers costumeAmount toward 0 (bare stars!); pushing UP raises toward 1!
      var nextVal = clamp(ropeState.startVal - dy / 76, 0, 1);
      setAllCostumes(nextVal, { immediate: true, silent: true });
      updateRopeVisual();
    };

    var onUp = function (ev) {
      if (!ropeState.dragging || ev.pointerId !== ropeState.pointerId) return;
      ropeState.dragging = false;
      ropeState.pointerId = null;
      if (!ropeState.moved) {
        toggleAllCostumes();
      } else {
        // Gently snap to clean 0 or 1 so a 5-year-old doesn't need pinpoint accuracy
        var snapVal = globalCostumeCurrent < 0.5 ? 0 : 1;
        setAllCostumes(snapVal, { silent: false });
      }
      updateRopeVisual();
    };

    handle.addEventListener('pointerdown', onDown);
    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('pointerup', onUp);
    handle.addEventListener('pointercancel', onUp);

    ropeState.el = wrap;
    ropeState.cordEl = cord;
    ropeState.handleEl = handle;
    ropeState.iconEl = iconWrap;
    updateRopeVisual();
  }

  function ensureCardUI() {
    if (cardState.el || typeof document === 'undefined') return;
    var host = getHostContainer();
    if (!host) return;
    injectStyles();

    var card = document.createElement('aside');
    card.className = 'v2-pic-card';
    card.setAttribute('role', 'region');
    card.setAttribute('aria-label', 'せいざの ほんもの カード');

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'v2-pic-close';
    closeBtn.setAttribute('aria-label', 'とじる');
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      hideRealCard();
    });

    // 3-step visual progress bar: せん -> え -> ほんもの
    var steps = document.createElement('div');
    steps.className = 'v2-pic-steps';
    var stepLabels = [
      { key: 'lines', icon: '✦', label: 'せん' },
      { key: 'picture', icon: '🎨', label: 'え' },
      { key: 'real', icon: '📷', label: 'ほんもの' }
    ];
    var stepEls = stepLabels.map(function (st) {
      var pill = document.createElement('span');
      pill.className = 'v2-pic-step';
      pill.dataset.step = st.key;
      pill.textContent = st.icon + ' ' + st.label;
      steps.appendChild(pill);
      return pill;
    });

    // Photo frame (Canvas portrait fallback underneath + Real Wikimedia Photo fading on top)
    var frame = document.createElement('div');
    frame.className = 'v2-pic-frame';

    var pCanvas = document.createElement('canvas');
    pCanvas.width = 480;
    pCanvas.height = 300;

    var pImg = document.createElement('img');
    pImg.alt = '';
    pImg.decoding = 'async';
    pImg.referrerPolicy = 'no-referrer';
    pImg.addEventListener('load', function () {
      pImg.classList.add('loaded');
    });
    pImg.addEventListener('error', function () {
      pImg.classList.remove('loaded');
    });

    var badge = document.createElement('div');
    badge.className = 'v2-pic-badge';

    frame.appendChild(pCanvas);
    frame.appendChild(pImg);
    frame.appendChild(badge);

    // Title + Short Subtitle + Replay Sound + Toggle Costume
    var meta = document.createElement('div');
    meta.className = 'v2-pic-meta';

    var textBox = document.createElement('div');
    textBox.className = 'v2-pic-text';
    var titleEl = document.createElement('div');
    titleEl.className = 'v2-pic-title';
    var subEl = document.createElement('div');
    subEl.className = 'v2-pic-sub';
    textBox.appendChild(titleEl);
    textBox.appendChild(subEl);

    var actions = document.createElement('div');
    actions.className = 'v2-pic-actions';

    var soundBtn = document.createElement('button');
    soundBtn.type = 'button';
    soundBtn.className = 'v2-pic-btn';
    soundBtn.setAttribute('aria-label', 'おとと こえを もういちど');
    soundBtn.textContent = '🔊';
    soundBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (!cardState.openId) return;
      SoundEngine.unlock();
      SoundEngine.playSignatureSound(cardState.openId);
      setTimeout(function () {
        if (cardState.openId) SoundEngine.speakThreePart(cardState.openId, { voiceBaseUrl: config.voiceBaseUrl });
      }, 360);
      scheduleCardAutoClose(TIMING.CARD_AUTO_MS);
    });

    var costumeBtn = document.createElement('button');
    costumeBtn.type = 'button';
    costumeBtn.className = 'v2-pic-btn';
    costumeBtn.setAttribute('aria-label', 'えを どけて ほしを みる');
    costumeBtn.textContent = '🎭';
    costumeBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (!cardState.openId) return;
      SoundEngine.unlock();
      var nextVal = toggleCostume(cardState.openId);
      costumeBtn.classList.toggle('costume-off', nextVal < 0.5);
      costumeBtn.textContent = nextVal < 0.5 ? '✨' : '🎭';
      scheduleCardAutoClose(TIMING.CARD_AUTO_MS);
    });

    actions.appendChild(soundBtn);
    actions.appendChild(costumeBtn);

    meta.appendChild(textBox);
    meta.appendChild(actions);

    card.appendChild(closeBtn);
    card.appendChild(steps);
    card.appendChild(frame);
    card.appendChild(meta);
    host.appendChild(card);

    cardState.el = card;
    cardState.photoCanvas = pCanvas;
    cardState.photoImg = pImg;
    cardState.badgeEl = badge;
    cardState.titleEl = titleEl;
    cardState.subEl = subEl;
    cardState.stepEls = stepEls;
    cardState.costumeBtn = costumeBtn;
  }

  function updateCardSteps(phase) {
    if (!cardState.stepEls || !cardState.stepEls.length) return;
    var order = { idle: 0, lines: 1, picture: 2, real: 3 };
    var cur = order[phase] || 3;
    cardState.stepEls.forEach(function (el, idx) {
      var stepNum = idx + 1;
      el.classList.toggle('active', stepNum === cur);
      el.classList.toggle('done', stepNum < cur);
    });
  }

  function scheduleCardAutoClose(ms) {
    if (cardState.autoCloseTimer) {
      clearTimeout(cardState.autoCloseTimer);
      cardState.autoCloseTimer = null;
    }
    if (ms && ms > 0) {
      cardState.autoCloseTimer = setTimeout(function () {
        hideRealCard();
      }, ms);
    }
  }

  function positionRealCard(anchorPos) {
    if (!cardState.el || typeof window === 'undefined') return;
    var vw = window.innerWidth || 1024;
    var vh = window.innerHeight || 768;
    // Place on opposite side of constellation so child sees BOTH the constellation costume & real photo!
    var anchorX = anchorPos && Number.isFinite(anchorPos.x) ? anchorPos.x : vw * 0.5;
    var placeLeft = anchorX > vw * 0.5;

    cardState.el.style.top = Math.round(clamp(vh * 0.14, 72, 130)) + 'px';
    if (placeLeft) {
      cardState.el.style.left = 'calc(18px + env(safe-area-inset-left, 0px))';
      cardState.el.style.right = 'auto';
    } else {
      // Keep clear of right-edge costume rope (86px offset)
      cardState.el.style.left = 'auto';
      cardState.el.style.right = 'calc(88px + env(safe-area-inset-right, 0px))';
    }
  }

  function showRealCard(id, anchorPos, opts) {
    var entry = getData(id);
    if (!entry) return;
    ensureCardUI();
    if (!cardState.el) return;

    cardState.openId = entry.id;
    positionRealCard(anchorPos);

    // 1. Paint high-detail Canvas portrait immediately (zero blank flash, 100% offline-safe)
    var pCtx = cardState.photoCanvas.getContext('2d');
    if (pCtx) {
      var cached = getCachedFallbackCanvas(entry.id, 480, 300);
      if (cached) {
        pCtx.clearRect(0, 0, 480, 300);
        pCtx.drawImage(cached, 0, 0);
      } else {
        drawRealFallbackCanvas(pCtx, entry.id, 0, 0, 480, 300);
      }
    }

    // 2. Load verified real Wikimedia Commons photo on top (fades in smoothly if online)
    cardState.photoImg.classList.remove('loaded');
    cardState.photoImg.alt = entry.photoLabel;
    if (cardState.photoImg.src !== entry.photoUrl) {
      cardState.photoImg.src = entry.photoUrl;
    } else if (cardState.photoImg.complete && cardState.photoImg.naturalWidth > 0) {
      cardState.photoImg.classList.add('loaded');
    }

    cardState.badgeEl.textContent = '📷 ' + entry.photoLabel;
    cardState.titleEl.textContent = entry.hiragana;
    cardState.subEl.textContent = entry.shortDesc;

    var curCostume = getCostume(entry.id);
    if (cardState.costumeBtn) {
      cardState.costumeBtn.classList.toggle('costume-off', curCostume < 0.5);
      cardState.costumeBtn.textContent = curCostume < 0.5 ? '✨' : '🎭';
    }

    updateCardSteps((opts && opts.phase) || 'real');
    cardState.el.classList.add('visible');

    var closeMs = opts && opts.autoCloseMs !== undefined ? opts.autoCloseMs : TIMING.CARD_AUTO_MS;
    scheduleCardAutoClose(closeMs);
  }

  function hideRealCard() {
    if (cardState.autoCloseTimer) {
      clearTimeout(cardState.autoCloseTimer);
      cardState.autoCloseTimer = null;
    }
    cardState.openId = null;
    if (cardState.el) {
      cardState.el.classList.remove('visible');
    }
  }

  function isRealCardOpen() {
    return Boolean(cardState.openId && cardState.el && cardState.el.classList.contains('visible'));
  }

  // =========================================================================
  // 9. 3-Stage Transform API (仕様2: 線 -> 絵 -> 本物)
  // =========================================================================

  function computePhase(elapsedSec) {
    if (elapsedSec < TIMING.LINE_END) return 'lines';
    if (elapsedSec < TIMING.PICTURE_END) return 'picture';
    return 'real';
  }

  function advanceTransform(id, now) {
    var key = normalizeId(id);
    var tr = transforms[key];
    if (!tr) return null;

    var elapsed = Math.max(0, (now - tr.startTime) / 1000);
    var phase = computePhase(elapsed);

    if (phase !== tr.lastPhase) {
      tr.lastPhase = phase;
      emitStageChange(key, phase);
      if (cardState.openId === key) updateCardSteps(phase);
    }

    // Enter Stage 2 (picture): ensure costume blooms on!
    if (elapsed >= TIMING.LINE_END && !tr.pictureNotified) {
      tr.pictureNotified = true;
      var slot = ensureCostumeSlot(key);
      if (slot.target < 0.5 && !tr.keepCostumeOff) {
        slot.target = 1;
      }
    }

    // Enter Stage 3 (real): trigger real photo card + constellation signature sound + 3-part voice!
    if (elapsed >= TIMING.REAL_START && !tr.realTriggered) {
      tr.realTriggered = true;
      SoundEngine.playSignatureSound(key);
      if (!tr.skipRealCard) {
        var anchor = tr.target ? { x: tr.target.cx, y: tr.target.cy } : null;
        showRealCard(key, anchor, { phase: 'real', autoCloseMs: tr.autoCloseMs });
      }
      if (!tr.skipVoice) {
        setTimeout(function () {
          // Only speak if this transform wasn't superseded by a reset
          if (transforms[key] === tr) {
            SoundEngine.speakThreePart(key, { voiceBaseUrl: config.voiceBaseUrl });
          }
        }, 420);
      }
    }

    return {
      phase: phase,
      elapsed: elapsed,
      lineProgress: clamp(elapsed / TIMING.LINE_END, 0, 1),
      pictureProgress: clamp((elapsed - TIMING.LINE_END) / (TIMING.PICTURE_END - TIMING.LINE_END), 0, 1),
      realProgress: clamp((elapsed - TIMING.REAL_START) / 0.75, 0, 1)
    };
  }

  function triggerTransform(id, target, options) {
    var entry = getData(id);
    if (!entry) return null;
    var key = entry.id;
    var opts = options || {};
    var tNow = nowMs();

    SoundEngine.unlock();
    ensureRopeUI();
    ropeVisible = true;
    updateRopeVisual();

    var slot = ensureCostumeSlot(key);
    slot.target = opts.keepCostumeOff ? slot.target : 1;
    slot.current = opts.keepCostumeOff ? slot.current : 1;

    var tr = {
      id: key,
      startTime: tNow,
      lastPhase: 'lines',
      pictureNotified: false,
      realTriggered: false,
      skipVoice: Boolean(opts.skipVoice),
      skipRealCard: Boolean(opts.skipRealCard),
      keepCostumeOff: Boolean(opts.keepCostumeOff),
      autoCloseMs: opts.autoCloseMs !== undefined ? opts.autoCloseMs : TIMING.CARD_AUTO_MS,
      target: target || null
    };
    transforms[key] = tr;
    emitStageChange(key, 'lines');

    // Timer backup so Stage 3 triggers even if a caller doesn't invoke drawCostume every frame!
    if (cardState.stageTickTimer) {
      clearTimeout(cardState.stageTickTimer);
    }
    cardState.stageTickTimer = setTimeout(function () {
      if (transforms[key] === tr) {
        advanceTransform(key, nowMs());
      }
    }, Math.round(TIMING.REAL_START * 1000) + 40);

    return getTransformState(key);
  }

  function replay(id, target, options) {
    var entry = getData(id);
    if (!entry) return null;
    var key = entry.id;
    var opts = options || {};
    var res = triggerTransform(key, target || (transforms[key] && transforms[key].target), {
      skipVoice: opts.skipVoice,
      skipRealCard: opts.skipRealCard,
      keepCostumeOff: false,
      autoCloseMs: opts.autoCloseMs
    });
    if (typeof config.onReplay === 'function') {
      try {
        config.onReplay(key, target);
      } catch (_) {}
    }
    return res;
  }

  function getTransformState(id) {
    var key = normalizeId(id);
    var tr = transforms[key];
    var slot = costumes[key];
    if (!tr) {
      return {
        id: key,
        phase: 'idle',
        elapsed: 0,
        progress: 0,
        costumeAmount: slot ? slot.current : globalCostumeCurrent,
        active: false
      };
    }
    var elapsed = Math.max(0, (nowMs() - tr.startTime) / 1000);
    var phase = computePhase(elapsed);
    var prog =
      phase === 'lines'
        ? clamp(elapsed / TIMING.LINE_END, 0, 1)
        : phase === 'picture'
        ? clamp((elapsed - TIMING.LINE_END) / (TIMING.PICTURE_END - TIMING.LINE_END), 0, 1)
        : clamp((elapsed - TIMING.REAL_START) / 0.75, 0, 1);

    return {
      id: key,
      phase: phase,
      elapsed: elapsed,
      progress: prog,
      costumeAmount: slot ? slot.current : globalCostumeCurrent,
      active: elapsed < TIMING.REAL_START + 1.2
    };
  }

  // =========================================================================
  // 10. Star Costumer API (仕様3: 星の衣装係 — 綱 / スワイプで出し入れ)
  // =========================================================================

  function setCostume(id, amount, options) {
    var key = normalizeId(id);
    if (!DATA[key]) return 1;
    var opts = options || {};
    var val = clamp(Number(amount), 0, 1);
    var slot = ensureCostumeSlot(key);
    var prevTarget = slot.target;
    slot.target = val;
    if (opts.immediate) slot.current = val;
    if (opts.wipeDir === -1 || opts.wipeDir === 1) slot.wipeDir = opts.wipeDir;

    // Trigger subtle landmark-star reveal sparkle when pulling costume completely off!
    if (val <= 0.08 && prevTarget > 0.2) {
      slot.revealedBurst = nowMs();
    }
    if (!opts.silent && Math.abs(val - prevTarget) >= 0.35) {
      SoundEngine.playCurtainSwish(val > prevTarget);
    }
    if (cardState.openId === key && cardState.costumeBtn) {
      cardState.costumeBtn.classList.toggle('costume-off', val < 0.5);
      cardState.costumeBtn.textContent = val < 0.5 ? '✨' : '🎭';
    }
    emitCostumeChange(key, val);
    return val;
  }

  function getCostume(id) {
    if (!id) return globalCostumeCurrent;
    var key = normalizeId(id);
    return costumes[key] ? costumes[key].current : globalCostumeCurrent;
  }

  function setAllCostumes(amount, options) {
    var opts = options || {};
    var val = clamp(Number(amount), 0, 1);
    var prev = globalCostumeTarget;
    globalCostumeTarget = val;
    if (opts.immediate) globalCostumeCurrent = val;

    for (var i = 0; i < IDS.length; i++) {
      var id = IDS[i];
      var slot = ensureCostumeSlot(id);
      slot.target = val;
      if (opts.immediate) slot.current = val;
      if (val <= 0.08 && prev > 0.2) slot.revealedBurst = nowMs();
    }
    if (!opts.silent && Math.abs(val - prev) >= 0.35) {
      SoundEngine.playCurtainSwish(val > prev);
    }
    if (cardState.openId && cardState.costumeBtn) {
      cardState.costumeBtn.classList.toggle('costume-off', val < 0.5);
      cardState.costumeBtn.textContent = val < 0.5 ? '✨' : '🎭';
    }
    updateRopeVisual();
    emitCostumeChange('*', val);
    return val;
  }

  function toggleCostume(id) {
    var cur = getCostume(id);
    return setCostume(id, cur >= 0.5 ? 0 : 1, { silent: false });
  }

  function toggleAllCostumes() {
    var nextVal = globalCostumeTarget >= 0.5 ? 0 : 1;
    return setAllCostumes(nextVal, { silent: false });
  }

  function setRopeVisible(visible) {
    forceRopeVisible = visible === null ? null : Boolean(visible);
    if (visible) ensureRopeUI();
    updateRopeVisual();
  }

  // =========================================================================
  // 11. Canvas Renderer (3-Stage Transform + Curtain Wipe + Landmark Stars)
  // =========================================================================

  function drawLineTransformBeam(ctx, target, entry, lineProgress) {
    var c = target && target.c;
    var pts = target && target.pts;
    if (!c || !Array.isArray(c.lines) || !pts || !pts.length) return;

    var count = c.lines.length;
    if (!count) return;

    ctx.save();
    for (var i = 0; i < count; i++) {
      var seg = c.lines[i];
      var a = pts[seg[0]];
      var b = pts[seg[1]];
      if (!a || !b) continue;

      var segStart = (i / count) * 0.58;
      var segProg = clamp((lineProgress - segStart) / 0.42, 0, 1);
      if (segProg <= 0) continue;

      var ex = lerp(a.x, b.x, segProg);
      var ey = lerp(a.y, b.y, segProg);
      var flash = segProg < 1 ? Math.sin(segProg * Math.PI) : 1 - lineProgress;

      ctx.strokeStyle = 'rgba(' + entry.glowRgb + ', ' + clamp(0.45 + flash * 0.55, 0, 1) + ')';
      ctx.lineWidth = 3.2 + flash * 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      if (segProg > 0 && segProg < 1) {
        var spark = ctx.createRadialGradient(ex, ey, 0, ex, ey, 14);
        spark.addColorStop(0, 'rgba(255,255,255,1)');
        spark.addColorStop(0.4, 'rgba(' + entry.glowRgb + ', 0.78)');
        spark.addColorStop(1, 'rgba(' + entry.glowRgb + ', 0)');
        ctx.fillStyle = spark;
        ctx.beginPath();
        ctx.arc(ex, ey, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawLandmarkStarsHighlight(ctx, mapper, entry, bareRatio, burstElapsed, t) {
    if (bareRatio <= 0.05) return;
    var indices = entry.landmarkIndices || [0];
    var pulse = 0.5 + 0.5 * Math.sin(t * 4.2);

    ctx.save();
    for (var i = 0; i < indices.length; i++) {
      var idx = indices[i];
      var pt = mapper.pts[idx];
      if (!pt) continue;

      var ringR = 11 + pulse * 4.5 + (burstElapsed > 0 && burstElapsed < 0.7 ? burstElapsed * 22 : 0);
      var alpha = clamp(bareRatio * (0.48 + 0.34 * pulse), 0, 0.92);

      // Gentle glowing starlight ring showing "this landmark star stays right here!"
      ctx.strokeStyle = 'rgba(' + entry.glowRgb + ', ' + alpha + ')';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, ringR, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle 4-point diamond gleam on the landmark star
      var spLen = 8 + pulse * 4;
      ctx.strokeStyle = 'rgba(255, 252, 232, ' + (alpha * 0.85) + ')';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(pt.x - spLen, pt.y);
      ctx.lineTo(pt.x + spLen, pt.y);
      ctx.moveTo(pt.x, pt.y - spLen);
      ctx.lineTo(pt.x, pt.y + spLen);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCostume(ctx, id, target, now, options) {
    if (!ctx || !target) return;
    var entry = getData(id);
    if (!entry) return;
    var key = entry.id;
    var curNow = Number.isFinite(now) ? now : nowMs();
    var slot = ensureCostumeSlot(key);
    var dt = clamp((curNow - (slot.lastNow || curNow)) / 1000, 0.001, 0.06);
    slot.lastNow = curNow;
    var t = curNow * 0.001;

    // Smoothly step costume openness toward target
    if (!swipeState.active || swipeState.id !== key) {
      slot.current = lerp(slot.current, slot.target, clamp(dt * 9.5, 0, 1));
      if (Math.abs(slot.current - slot.target) < 0.004) slot.current = slot.target;
    }

    // Advance active 3-stage transform if any
    var trInfo = transforms[key] ? advanceTransform(key, curNow) : null;
    var mapper = createMapper(target, options && options.constellation);

    // Stage 1: glowing connecting lines beam
    if (trInfo && trInfo.phase === 'lines') {
      drawLineTransformBeam(ctx, target, entry, trInfo.lineProgress);
      return;
    }

    // Stage 2 bloom-in factor (smoothly rises 0 -> 1 during Stage 2, stays 1 afterwards)
    var bloom = trInfo ? easeOutCubic(trInfo.pictureProgress) : 1;
    var scalePop = trInfo && trInfo.pictureProgress < 1 ? lerp(0.84, 1.0, easeOutBack(trInfo.pictureProgress)) : 1.0;

    var open = clamp(slot.current, 0, 1);
    var drawer = COSTUME_DRAWERS[key];

    if (drawer && open > 0.015 && bloom > 0.01) {
      var b = mapper.bounds;
      var bw = Math.max(20, b.maxX - b.minX);
      var bh = Math.max(20, b.maxY - b.minY);

      ctx.save();
      // Curtain wipe clip when costume is being slid off/on!
      if (open < 0.995) {
        var edgeX = slot.wipeDir >= 0 ? b.minX + bw * open : b.maxX - bw * open;
        ctx.beginPath();
        if (slot.wipeDir >= 0) {
          ctx.moveTo(b.minX - 10, b.minY - 10);
          ctx.lineTo(edgeX, b.minY - 10);
          ctx.quadraticCurveTo(edgeX + Math.sin(t * 5) * 8 + 10, (b.minY + b.maxY) * 0.5, edgeX - 6, b.maxY + 10);
          ctx.lineTo(b.minX - 10, b.maxY + 10);
        } else {
          ctx.moveTo(b.maxX + 10, b.minY - 10);
          ctx.lineTo(edgeX, b.minY - 10);
          ctx.quadraticCurveTo(edgeX - Math.sin(t * 5) * 8 - 10, (b.minY + b.maxY) * 0.5, edgeX + 6, b.maxY + 10);
          ctx.lineTo(b.maxX + 10, b.maxY + 10);
        }
        ctx.closePath();
        ctx.clip();
      }

      // Apply soft scale bloom centered on constellation
      if (scalePop !== 1) {
        ctx.translate(mapper.cx, mapper.cy);
        ctx.scale(scalePop, scalePop);
        ctx.translate(-mapper.cx, -mapper.cy);
      }

      // Soft celestial aura behind costume
      ctx.globalAlpha = clamp(bloom * (0.28 + 0.72 * open), 0, 1);
      var auraR = Math.max(bw, bh) * 0.52;
      var aura = ctx.createRadialGradient(mapper.cx, mapper.cy, auraR * 0.1, mapper.cx, mapper.cy, auraR);
      aura.addColorStop(0, 'rgba(' + entry.glowRgb + ', 0.20)');
      aura.addColorStop(1, 'rgba(' + entry.glowRgb + ', 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(mapper.cx, mapper.cy, auraR, 0, Math.PI * 2);
      ctx.fill();

      // Draw the star-aligned constellation illustration!
      drawer(ctx, mapper, t);
      ctx.restore();

      // Draw shimmering golden silk veil rim during active swipe/rope transition
      if (open > 0.04 && open < 0.96) {
        var rimX = slot.wipeDir >= 0 ? b.minX + bw * open : b.maxX - bw * open;
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 240, 178, 0.82)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(rimX, b.minY);
        ctx.quadraticCurveTo(rimX + (slot.wipeDir >= 0 ? 10 : -10), (b.minY + b.maxY) * 0.5, rimX - (slot.wipeDir >= 0 ? 6 : -6), b.maxY);
        ctx.stroke();
        ctx.restore();
      }
    }

    // When costume is pulled back (bare stars visible), gently highlight landmark stars!
    var bareRatio = clamp((0.85 - open) / 0.85, 0, 1);
    var burstElapsed = slot.revealedBurst ? (curNow - slot.revealedBurst) / 1000 : -1;
    if (bareRatio > 0.05) {
      drawLandmarkStarsHighlight(ctx, mapper, entry, bareRatio, burstElapsed, t);
    }
  }

  function normalizeTargetsIterable(targets) {
    var list = [];
    if (!targets) return list;
    if (typeof targets.forEach === 'function') {
      targets.forEach(function (val, key) {
        if (val && typeof val === 'object') {
          var id = (val.c && val.c.id) || val.id || key;
          list.push({ id: id, target: val });
        }
      });
    } else if (Array.isArray(targets)) {
      for (var i = 0; i < targets.length; i++) {
        var item = targets[i];
        if (item) list.push({ id: (item.c && item.c.id) || item.id, target: item });
      }
    }
    return list;
  }

  function isPlacedId(placed, id) {
    if (!placed) return true;
    if (typeof placed.has === 'function') return placed.has(id);
    if (Array.isArray(placed)) return placed.indexOf(id) !== -1;
    return Boolean(placed[id]);
  }

  function drawAll(ctx, targets, placed, now, options) {
    var curNow = Number.isFinite(now) ? now : nowMs();
    var dt = clamp((curNow - lastFrameNow) / 1000, 0.001, 0.06);

    // Smooth global rope indicator
    if (!ropeState.dragging) {
      globalCostumeCurrent = lerp(globalCostumeCurrent, globalCostumeTarget, clamp(dt * 9.5, 0, 1));
      if (Math.abs(globalCostumeCurrent - globalCostumeTarget) < 0.004) {
        globalCostumeCurrent = globalCostumeTarget;
      }
      if (ropeState.el) updateRopeVisual();
    }

    var list = normalizeTargetsIterable(targets);
    var placedCount = 0;

    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (!item.id || !isPlacedId(placed, item.id)) continue;
      placedCount++;
      drawCostume(ctx, item.id, item.target, curNow, options);
    }

    // Automatically reveal the Golden Costume Rope once at least 1 constellation is placed!
    var shouldShowRope = placedCount > 0;
    if (shouldShowRope !== ropeVisible) {
      ropeVisible = shouldShowRope;
      if (shouldShowRope) ensureRopeUI();
      updateRopeVisual();
    }

    lastFrameNow = curNow;
  }

  // =========================================================================
  // 12. Pointer Interaction (Tap Completed to Replay + Swipe to Dress/Undress)
  // =========================================================================

  function findHitPlacedConstellation(clientX, clientY, targets, placed) {
    var list = normalizeTargetsIterable(targets);
    var best = null;
    var bestDist = Infinity;

    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (!item.id || !isPlacedId(placed, item.id)) continue;
      var t = item.target;
      if (!t || !Number.isFinite(t.cx) || !Number.isFinite(t.cy)) continue;
      var hitR = Math.max((t.size || 160) * 0.58, 68);
      var d = Math.hypot(clientX - t.cx, clientY - t.cy);
      if (d <= hitR && d < bestDist) {
        bestDist = d;
        best = item;
      }
    }
    return best;
  }

  function handlePointerDown(ev, targets, placed) {
    if (!ev) return false;
    var tgt = targets || (typeof config.getTargets === 'function' ? config.getTargets() : null);
    var plc = placed || (typeof config.getPlacedIds === 'function' ? config.getPlacedIds() : null);
    var hit = findHitPlacedConstellation(ev.clientX, ev.clientY, tgt, plc);
    if (!hit) return false;

    SoundEngine.unlock();
    var key = normalizeId(hit.id);
    var slot = ensureCostumeSlot(key);

    swipeState.active = true;
    swipeState.pointerId = ev.pointerId;
    swipeState.id = key;
    swipeState.target = hit.target;
    swipeState.startX = ev.clientX;
    swipeState.startY = ev.clientY;
    swipeState.startCostume = slot.current;
    swipeState.moved = false;
    swipeState.swiped = false;
    return true;
  }

  function handlePointerMove(ev) {
    if (!swipeState.active || !ev || ev.pointerId !== swipeState.pointerId) return false;
    var dx = ev.clientX - swipeState.startX;
    var dy = ev.clientY - swipeState.startY;
    var dist = Math.hypot(dx, dy);

    if (dist >= 22) {
      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      swipeState.moved = true;
      swipeState.swiped = true;
      var span = Math.max(76, (swipeState.target && swipeState.target.size ? swipeState.target.size * 0.68 : 110));
      // Swiping horizontally (or downward) smoothly peels the costume off or slides it back on!
      var delta = Math.abs(dx) >= Math.abs(dy) ? dx : -dy;
      var dir = delta >= 0 ? 1 : -1;
      // If costume started ON (>=0.5), swiping either direction easily peels it OFF so 5yo never gets stuck!
      // If costume started OFF (<0.5), swiping either direction brings it right back ON!
      var progress = clamp(dist / span, 0, 1);
      var nextVal = swipeState.startCostume >= 0.5 ? 1 - progress : progress;
      setCostume(swipeState.id, nextVal, { immediate: true, silent: true, wipeDir: dir });
    }
    return true;
  }

  function handlePointerUp(ev) {
    if (!swipeState.active || !ev || ev.pointerId !== swipeState.pointerId) return false;
    var id = swipeState.id;
    var target = swipeState.target;
    var wasSwiped = swipeState.swiped;
    var startCostume = swipeState.startCostume;

    swipeState.active = false;
    swipeState.pointerId = null;

    if (wasSwiped) {
      // Generous snap: if child swiped at least 26% across, flip cleanly!
      var cur = getCostume(id);
      var movedEnough = Math.abs(cur - startCostume) >= 0.24;
      var finalVal = movedEnough ? (startCostume >= 0.5 ? 0 : 1) : (startCostume >= 0.5 ? 1 : 0);
      setCostume(id, finalVal, { silent: false });
      return true;
    }

    // Short tap on completed constellation -> replay 3-stage transform + signature sound + 3-part voice!
    replay(id, target);
    return true;
  }

  // =========================================================================
  // 13. Lifecycle API (init / setSeason / reset / destroy)
  // =========================================================================

  function unbindAutoListeners() {
    for (var i = 0; i < boundListeners.length; i++) {
      var l = boundListeners[i];
      if (l.el && l.el.removeEventListener) {
        l.el.removeEventListener(l.type, l.fn);
      }
    }
    boundListeners = [];
  }

  function init(options) {
    var opts = options || {};
    unbindAutoListeners();

    if (opts.canvas !== undefined) config.canvas = opts.canvas;
    if (opts.container !== undefined) config.container = opts.container;
    if (typeof opts.getTargets === 'function') config.getTargets = opts.getTargets;
    if (typeof opts.getPlacedIds === 'function') config.getPlacedIds = opts.getPlacedIds;
    if (typeof opts.onStageChange === 'function') config.onStageChange = opts.onStageChange;
    if (typeof opts.onCostumeChange === 'function') config.onCostumeChange = opts.onCostumeChange;
    if (typeof opts.onReplay === 'function') config.onReplay = opts.onReplay;
    if (opts.voiceBaseUrl !== undefined) config.voiceBaseUrl = opts.voiceBaseUrl;
    if (opts.showRope !== undefined) config.showRope = Boolean(opts.showRope);
    if (opts.soundEnabled !== undefined) SoundEngine.setSoundEnabled(opts.soundEnabled);
    if (opts.voiceEnabled !== undefined) SoundEngine.setVoiceEnabled(opts.voiceEnabled);

    if (typeof document !== 'undefined') {
      injectStyles();
      ensureRopeUI();
      ensureCardUI();
    }

    // Optional automatic pointer binding onto gameCanvas when getTargets & getPlacedIds are provided
    if (opts.autoBindPointer !== false && config.canvas && config.getTargets && config.getPlacedIds && typeof window !== 'undefined') {
      var onDown = function (ev) { handlePointerDown(ev); };
      var onMove = function (ev) { handlePointerMove(ev); };
      var onUp = function (ev) { handlePointerUp(ev); };

      config.canvas.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);

      boundListeners.push(
        { el: config.canvas, type: 'pointerdown', fn: onDown },
        { el: window, type: 'pointermove', fn: onMove },
        { el: window, type: 'pointerup', fn: onUp },
        { el: window, type: 'pointercancel', fn: onUp }
      );
    }

    return Picture;
  }

  function reset() {
    SoundEngine.stopVoice();
    hideRealCard();
    if (cardState.stageTickTimer) {
      clearTimeout(cardState.stageTickTimer);
      cardState.stageTickTimer = null;
    }
    transforms = {};
    costumes = {};
    globalCostumeTarget = 1;
    globalCostumeCurrent = 1;
    ropeVisible = false;
    swipeState.active = false;
    swipeState.pointerId = null;
    updateRopeVisual();
  }

  function setSeason() {
    reset();
  }

  function destroy() {
    reset();
    unbindAutoListeners();
    if (cardState.el && cardState.el.parentNode) {
      cardState.el.parentNode.removeChild(cardState.el);
    }
    if (ropeState.el && ropeState.el.parentNode) {
      ropeState.el.parentNode.removeChild(ropeState.el);
    }
    cardState.el = null;
    ropeState.el = null;
  }

  function getVoiceScript(id) {
    var entry = getData(id);
    if (!entry) return null;
    return {
      id: entry.id,
      pictureIntro: entry.pictureIntro,
      shortDesc: entry.shortDesc,
      starFact: entry.starFact,
      fullText: entry.fullVoice,
      parts: [entry.pictureIntro, entry.shortDesc, entry.starFact]
    };
  }

  // =========================================================================
  // 14. Public Export (window.Picture & CommonJS)
  // =========================================================================

  var Picture = {
    // Data registry (all 20 constellations)
    DATA: DATA,
    IDS: IDS,
    TIMING: TIMING,
    getData: getData,
    getAllData: getAllData,

    // Lifecycle
    init: init,
    setSeason: setSeason,
    reset: reset,
    destroy: destroy,

    // 仕様2: 線→絵→本物 の3段変身
    triggerTransform: triggerTransform,
    replay: replay,
    getTransformState: getTransformState,
    showRealCard: showRealCard,
    hideRealCard: hideRealCard,
    isRealCardOpen: isRealCardOpen,

    // 声（絵＋短い紹介＋星の事実の3点セット）＆固有音
    getVoiceScript: getVoiceScript,
    speakThreePart: SoundEngine.speakThreePart,
    stopVoice: SoundEngine.stopVoice,
    playSignatureSound: SoundEngine.playSignatureSound,

    // 仕様3: 星の衣装係（綱／スワイプで全20星座の絵を出し入れ）
    setCostume: setCostume,
    getCostume: getCostume,
    setAllCostumes: setAllCostumes,
    toggleCostume: toggleCostume,
    toggleAllCostumes: toggleAllCostumes,
    setRopeVisible: setRopeVisible,

    // Canvas描画
    drawCostume: drawCostume,
    drawAll: drawAll,
    drawRealFallbackCanvas: drawRealFallbackCanvas,

    // ポインタ操作（完成後タップ再生 + スワイプ出し入れ）
    handlePointerDown: handlePointerDown,
    handlePointerMove: handlePointerMove,
    handlePointerUp: handlePointerUp
  };

  if (typeof global !== 'undefined') {
    global.Picture = Picture;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Picture;
  }
})(typeof window !== 'undefined' ? window : this);
