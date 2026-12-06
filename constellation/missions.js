/**
 * v2/lanes/missions.js — 星座型はめゲーム v2 レーン3（道しるべ・北極星・本物でみつけた）
 *
 * 担当仕様 (SPEC2.md):
 *   - 仕様4: 道しるべ ＋ 役に立つ体験（北斗七星→北極星で北が分かる体験: 家に帰る場面＋星の写真）
 *   - 仕様6: 本物でみつけた（夜: 今夜見える星座の印＋親の長押しで金色化＋日付記録 / 昼: まちで会えるものリスト＋長押し記録）
 *
 * 設計制約:
 *   - 5歳児向け・文字に頼らない（絵・SVG・光・音・ひらがな最小限）
 *   - iPad横画面前提（Pointer Events / Safe Area / 60fps軽量描画 / 大きめタッチ領域）
 *   - 既存の遊び（ドラッグ・吸着・ヒント・やさしいモード・ひらがな・声）を一切壊さない
 *   - 記録は localStorage に永続保存（破損・無効環境フォールバック付き）
 *   - 外部CDN・外部画像依存なし（インラインSVG・Canvas 2D・Web Audio APIのみ）
 *
 * Public API:
 *   window.Missions = {
 *     version,
 *     init(options),
 *     destroy(),
 *     setDate(date),
 *     onStageLoad(season, targets, options),
 *     onConstellationPlaced(id, context),
 *     onStageClear(season, context),
 *     renderWayfinders(ctx, now, targets, placedIds, options),
 *     renderFoundBadges(ctx, now, targets, placedIds, options),
 *     renderOverlay(ctx, now, targets, placedIds, options),
 *     hitTestPolaris(x, y),
 *     handleCanvasTap(x, y),
 *     attachCanvasLongPress(canvas, getTargetAtPoint),
 *     getPolarisPosition(targets, viewport),
 *     WAYFINDERS,
 *     getWayfinders(constellationId),
 *     getActiveWayfinders(),
 *     openNorthExperience(sceneMode),
 *     closeNorthExperience(),
 *     isNorthExperienceOpen(),
 *     VISIBILITY_MONTHS,
 *     isVisibleTonight(constellationId, date),
 *     getTonightVisibleIds(date),
 *     getTonightInfo(constellationId, date),
 *     isNightFound(constellationId),
 *     getNightRecord(constellationId),
 *     getAllNightRecords(),
 *     markNightFound(constellationId, date),
 *     unmarkNightFound(constellationId),
 *     DAYTIME_ITEMS,
 *     getDaytimeItem(constellationId),
 *     getAllDaytimeItems(),
 *     isDayFound(constellationId),
 *     getDayRecord(constellationId),
 *     getAllDayRecords(),
 *     markDayFound(constellationId, date),
 *     unmarkDayFound(constellationId),
 *     openFoundModal(tab),
 *     closeFoundModal(),
 *     isFoundModalOpen(),
 *     createHudButtons(),
 *     bindLongPress(element, callbacks, options),
 *     getStats(date),
 *     getStorageKey(),
 *     exportRecords(),
 *     resetRecords(confirmToken)
 *   }
 */
(function (global) {
  'use strict';

  // ===========================================================================
  // 1. Constants & Static Astronomical / Daytime Knowledge Tables
  // ===========================================================================

  var VERSION = '2.0.0';
  var STORAGE_KEY = 'constellation_v2_missions_v1';
  var DEFAULT_LONG_PRESS_MS = 950;
  var LONG_PRESS_MOVE_LIMIT_PX = 24;

  var ID_ALIASES = {
    ursa_major: 'big_dipper',
    big_dipper: 'big_dipper',
  };

  function canonicalId(id) {
    if (!id) return '';
    var s = String(id);
    return ID_ALIASES[s] || s;
  }

  var SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];
  var SEASON_META = {
    spring: { id: 'spring', icon: '🌸', label: 'はる', accent: '#ffd89a' },
    summer: { id: 'summer', icon: '🌻', label: 'なつ', accent: '#9ce6ff' },
    autumn: { id: 'autumn', icon: '🍁', label: 'あき', accent: '#ffc98b' },
    winter: { id: 'winter', icon: '❄️', label: 'ふゆ', accent: '#baeaff' },
  };

  // Real evening (19:00-22:00 JST) visibility months in Japan (~35N)
  // Does NOT change seasonal puzzle layout (SPEC2.md); purely powers the "今夜見える" badge.
  var VISIBILITY_MONTHS = {
    // Spring
    big_dipper:      { months: [2, 3, 4, 5, 6, 7, 8],         peak: [4, 5, 6],    direction: 'きた' },
    leo:             { months: [2, 3, 4, 5, 6],               peak: [3, 4, 5],    direction: 'みなみ' },
    bootes:          { months: [4, 5, 6, 7, 8],               peak: [5, 6],       direction: 'ひがし〜みなみ' },
    corona_borealis: { months: [4, 5, 6, 7, 8, 9],            peak: [6, 7],       direction: 'ひがし〜うえ' },
    virgo:           { months: [4, 5, 6, 7],                  peak: [5, 6],       direction: 'みなみ' },
    // Summer
    scorpius:        { months: [6, 7, 8, 9],                  peak: [7, 8],       direction: 'みなみ' },
    cygnus:          { months: [7, 8, 9, 10, 11],             peak: [8, 9, 10],   direction: 'うえ' },
    lyra:            { months: [6, 7, 8, 9, 10, 11],          peak: [7, 8, 9],    direction: 'うえ' },
    aquila:          { months: [7, 8, 9, 10, 11],             peak: [8, 9],       direction: 'みなみ' },
    sagittarius:     { months: [7, 8, 9, 10],                 peak: [8, 9],       direction: 'みなみ' },
    // Autumn
    cassiopeia:      { months: [1, 2, 3, 8, 9, 10, 11, 12],   peak: [10, 11, 12], direction: 'きた' },
    ursa_minor:      { months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], peak: [5, 6, 7, 10, 11], direction: 'きた' },
    pegasus:         { months: [9, 10, 11, 12, 1],            peak: [10, 11],     direction: 'うえ〜みなみ' },
    andromeda:       { months: [9, 10, 11, 12, 1, 2],         peak: [10, 11, 12], direction: 'うえ' },
    piscis_austrinus:{ months: [9, 10, 11, 12],               peak: [10, 11],     direction: 'みなみ' },
    // Winter
    orion:           { months: [11, 12, 1, 2, 3, 4],          peak: [1, 2],       direction: 'みなみ' },
    auriga:          { months: [11, 12, 1, 2, 3, 4, 5],       peak: [1, 2],       direction: 'うえ' },
    taurus:          { months: [11, 12, 1, 2, 3, 4],          peak: [12, 1, 2],   direction: 'みなみ〜にし' },
    canis_major:     { months: [12, 1, 2, 3, 4],              peak: [1, 2, 3],    direction: 'みなみ' },
    gemini:          { months: [12, 1, 2, 3, 4, 5],           peak: [2, 3],       direction: 'うえ〜みなみ' },
  };

  // Spec 4: Wayfinder dotted light beams (道しるべ)
  // Each source constellation has 1..N astronomically accurate guide rays to neighboring landmarks.
  // - to: target constellation id OR special 'polaris'
  // - fromStar / toStar: indices into stars[] from data.js
  // - curve: optional quadratic bend (-0.3..0.3, perpendicular to segment)
  // - steps: optional number of bright stepping dots (e.g. 5 for Big Dipper -> Polaris)
  // - color: RGB triplet for dotted beam
  // - hero: true if this is a flagship wayfinder (triggers extra gentle sparkle)
  var WAYFINDERS = {
    // --- Spring ---
    big_dipper: [
      {
        id: 'dipper_to_polaris',
        to: 'polaris',
        fromStar: 0,      // Dubhe
        guideStar: 1,     // Merak -> Dubhe sightline
        steps: 5,
        curve: 0,
        color: '255, 228, 128',
        label: 'ほっきょくせい（きた）',
        voice: 'ひしゃくの さきを ごばい のばすと、きたの ほっきょくせいが わかるよ！',
        hero: true,
        triggersNorth: true,
      },
      {
        id: 'spring_curve_1',
        to: 'bootes',
        fromStar: 6,      // Alkaid (tip of handle)
        toStar: 0,        // Arcturus
        curve: -0.18,     // Gentle Spring Curve arc
        color: '255, 206, 134',
        label: 'はるの だいきょくせん',
        hero: true,
      },
    ],
    bootes: [
      {
        id: 'spring_curve_2',
        to: 'virgo',
        fromStar: 0,      // Arcturus
        toStar: 0,        // Spica
        curve: -0.14,
        color: '255, 206, 134',
        label: 'スピカへ',
        hero: true,
      },
      {
        id: 'bootes_to_corona',
        to: 'corona_borealis',
        fromStar: 4,      // Nekkar / upper kite
        toStar: 2,        // Alphecca
        curve: 0.08,
        color: '185, 228, 255',
        label: 'かんむりざへ',
      },
    ],
    leo: [
      {
        id: 'spring_tri_leo_bootes',
        to: 'bootes',
        fromStar: 8,      // Denebola
        toStar: 0,        // Arcturus
        curve: 0,
        color: '255, 224, 146',
        label: 'はるの だいさんかく',
        hero: true,
      },
      {
        id: 'spring_tri_leo_virgo',
        to: 'virgo',
        fromStar: 8,      // Denebola
        toStar: 0,        // Spica
        curve: 0,
        color: '255, 224, 146',
        label: 'はるの だいさんかく',
      },
    ],
    virgo: [
      {
        id: 'virgo_to_leo',
        to: 'leo',
        fromStar: 0,      // Spica
        toStar: 8,        // Denebola
        curve: 0,
        color: '200, 232, 255',
        label: 'デネボラへ',
      },
    ],
    corona_borealis: [
      {
        id: 'corona_to_bootes',
        to: 'bootes',
        fromStar: 2,
        toStar: 0,
        curve: -0.08,
        color: '198, 226, 255',
        label: 'アークトゥルスへ',
      },
    ],

    // --- Summer ---
    lyra: [
      {
        id: 'summer_tri_vega_deneb',
        to: 'cygnus',
        fromStar: 0,      // Vega
        toStar: 0,        // Deneb
        curve: 0,
        color: '156, 234, 255',
        label: 'なつの だいさんかく',
        hero: true,
      },
      {
        id: 'summer_tri_vega_altair',
        to: 'aquila',
        fromStar: 0,      // Vega
        toStar: 0,        // Altair
        curve: 0,
        color: '156, 234, 255',
        label: 'なつの だいさんかく',
        hero: true,
      },
    ],
    cygnus: [
      {
        id: 'summer_tri_deneb_vega',
        to: 'lyra',
        fromStar: 0,      // Deneb
        toStar: 0,        // Vega
        curve: 0,
        color: '156, 234, 255',
        label: 'ベガへ',
        hero: true,
      },
      {
        id: 'summer_tri_deneb_altair',
        to: 'aquila',
        fromStar: 0,      // Deneb
        toStar: 0,        // Altair
        curve: 0,
        color: '156, 234, 255',
        label: 'アルタイルへ',
        hero: true,
      },
    ],
    aquila: [
      {
        id: 'aquila_to_sagittarius',
        to: 'sagittarius',
        fromStar: 0,      // Altair
        toStar: 5,        // Nunki
        curve: 0.1,
        color: '172, 228, 255',
        label: 'あまのがわの みなみへ',
      },
    ],
    scorpius: [
      {
        id: 'scorpius_to_sagittarius',
        to: 'sagittarius',
        fromStar: 4,      // Antares
        toStar: 3,        // Alnasl (teapot spout)
        curve: 0.08,
        color: '255, 190, 148',
        label: 'あまのがわの いてざへ',
        hero: true,
      },
    ],
    sagittarius: [
      {
        id: 'sagittarius_to_scorpius',
        to: 'scorpius',
        fromStar: 3,
        toStar: 4,
        curve: -0.08,
        color: '255, 206, 152',
        label: 'アンタレスへ',
      },
    ],

    // --- Autumn ---
    cassiopeia: [
      {
        id: 'cassiopeia_to_polaris',
        to: 'ursa_minor',
        fromStar: 2,      // Gamma Cas (middle of W)
        toStar: 0,        // Polaris
        steps: 5,
        curve: 0,
        color: '255, 228, 128',
        label: 'ほっきょくせい（きた）',
        voice: 'ダブリューの かたちから、きたの ほっきょくせいが わかるよ！',
        hero: true,
        triggersNorth: true,
      },
      {
        id: 'cassiopeia_to_andromeda',
        to: 'andromeda',
        fromStar: 1,
        toStar: 3,
        curve: 0.08,
        color: '214, 206, 255',
        label: 'アンドロメダざへ',
      },
    ],
    ursa_minor: [
      {
        id: 'ursa_minor_polaris_home',
        to: 'cassiopeia',
        fromStar: 0,      // Polaris
        toStar: 2,        // Gamma Cas
        curve: 0,
        color: '255, 228, 128',
        label: 'きたの ほし',
        hero: true,
        triggersNorth: true,
      },
    ],
    pegasus: [
      {
        id: 'pegasus_to_fomalhaut',
        to: 'piscis_austrinus',
        fromStar: 0,      // Markab (extended from Scheat -> Markab)
        toStar: 0,        // Fomalhaut
        curve: 0.06,
        color: '255, 218, 156',
        label: 'フォーマルハウトへ',
        hero: true,
      },
      {
        id: 'pegasus_to_andromeda',
        to: 'andromeda',
        fromStar: 3,      // Alpheratz
        toStar: 0,        // Alpheratz
        curve: 0,
        color: '212, 208, 255',
        label: 'アンドロメダざへ',
        hero: true,
      },
    ],
    andromeda: [
      {
        id: 'andromeda_to_pegasus',
        to: 'pegasus',
        fromStar: 0,
        toStar: 3,
        curve: 0,
        color: '212, 208, 255',
        label: 'あきの しへんけいへ',
      },
    ],
    piscis_austrinus: [
      {
        id: 'fomalhaut_to_pegasus',
        to: 'pegasus',
        fromStar: 0,
        toStar: 0,
        curve: -0.06,
        color: '255, 224, 166',
        label: 'ぺがすすざへ',
      },
    ],

    // --- Winter ---
    orion: [
      {
        id: 'orion_belt_to_sirius',
        to: 'canis_major',
        fromStar: 4,      // Alnitak (belt left-bottom)
        toStar: 0,        // Sirius
        curve: 0,
        color: '164, 236, 255',
        label: 'シリウスへ',
        hero: true,
      },
      {
        id: 'orion_belt_to_aldebaran',
        to: 'taurus',
        fromStar: 2,      // Mintaka (belt right-top)
        toStar: 0,        // Aldebaran
        curve: 0,
        color: '255, 206, 140',
        label: 'アルデバランへ',
        hero: true,
      },
      {
        id: 'orion_to_gemini',
        to: 'gemini',
        fromStar: 0,      // Betelgeuse
        toStar: 1,        // Pollux
        curve: -0.06,
        color: '255, 226, 152',
        label: 'ふたござへ',
      },
      {
        id: 'orion_to_auriga',
        to: 'auriga',
        fromStar: 7,      // Meissa
        toStar: 0,        // Capella
        curve: 0,
        color: '255, 238, 170',
        label: 'カペラへ',
      },
    ],
    taurus: [
      {
        id: 'taurus_to_auriga',
        to: 'auriga',
        fromStar: 5,      // Elnath (shared star!)
        toStar: 3,        // Elnath
        curve: 0.08,
        color: '255, 224, 156',
        label: 'ぎょしゃざへ',
      },
    ],
    auriga: [
      {
        id: 'auriga_to_gemini',
        to: 'gemini',
        fromStar: 0,      // Capella
        toStar: 0,        // Castor
        curve: -0.08,
        color: '214, 240, 255',
        label: 'ふたござへ',
      },
    ],
    canis_major: [
      {
        id: 'sirius_to_orion',
        to: 'orion',
        fromStar: 0,
        toStar: 4,
        curve: 0,
        color: '164, 236, 255',
        label: 'おりおんざの みつぼしへ',
      },
    ],
    gemini: [
      {
        id: 'gemini_to_auriga',
        to: 'auriga',
        fromStar: 0,
        toStar: 0,
        curve: 0.08,
        color: '214, 240, 255',
        label: 'カペラへ',
      },
    ],
  };

  // Spec 6 (Daytime): "まちで会えるもの" list for all 20 constellations
  // Warm, everyday, 5-year-old-discoverable items in Japan (zero grotesque/scary items).
  var DAYTIME_ITEMS = {
    // Spring
    big_dipper: {
      id: 'big_dipper',
      season: 'spring',
      constellationName: 'ほくとしちせい',
      title: 'おたま・ひしゃく',
      place: 'おうち・じんじゃ',
      icon: '🥄',
      art: 'ladle',
      color: '#7cd8ff',
      voice: 'ほくとしちせい。おうちの おたまや、じんじゃの ひしゃくと おなじ かたち だよ！',
    },
    leo: {
      id: 'leo',
      season: 'spring',
      constellationName: 'ししざ',
      title: 'どうぶつえんの ライオン',
      place: 'どうぶつえん',
      icon: '🦁',
      art: 'lion',
      color: '#ffb84d',
      voice: 'ししざ。どうぶつえんの ライオンに あえたら、ながおしで きろく しよう！',
    },
    bootes: {
      id: 'bootes',
      season: 'spring',
      constellationName: 'うしかいざ',
      title: 'ぼくじょうの うし',
      place: 'ぼくじょう・スーパー',
      icon: '🐮',
      art: 'cow',
      color: '#ffd089',
      voice: 'うしかいざ。ぼくじょうの うしさんや、ぎゅうにゅうの えの うしさんを さがそう！',
    },
    corona_borealis: {
      id: 'corona_borealis',
      season: 'spring',
      constellationName: 'かんむりざ',
      title: 'おはなの かんむり',
      place: 'こうえん・おみせ',
      icon: '👑',
      art: 'crown',
      color: '#ffe27a',
      voice: 'かんむりざ。きらきらの かんむりや、しろつめくさの かんむりを みつけよう！',
    },
    virgo: {
      id: 'virgo',
      season: 'spring',
      constellationName: 'おとめざ',
      title: 'パンやさんの むぎ',
      place: 'パンやさん・はたけ',
      icon: '🌾',
      art: 'wheat',
      color: '#f5d47a',
      voice: 'おとめざ。スピカは むぎの ほ の なまえ。おいしい パンやさんで みつけよう！',
    },

    // Summer
    scorpius: {
      id: 'scorpius',
      season: 'summer',
      constellationName: 'さそりざ',
      title: 'はさみの ある カニ',
      place: 'すいぞくかん・うみ',
      icon: '🦀',
      art: 'crab',
      color: '#ff8570',
      voice: 'さそりざ。すいぞくかんで はさみを もった カニさんや エビさんを みつけよう！',
    },
    cygnus: {
      id: 'cygnus',
      season: 'summer',
      constellationName: 'はくちょうざ',
      title: 'いけの はくちょう',
      place: 'こうえんの いけ',
      icon: '🦢',
      art: 'swan',
      color: '#c9f0ff',
      voice: 'はくちょうざ。こうえんの いけの はくちょうさんや、はくちょうボートを さがそう！',
    },
    lyra: {
      id: 'lyra',
      season: 'summer',
      constellationName: 'ことざ',
      title: 'げんの がっき',
      place: 'おみせ・おんがく',
      icon: '🪕',
      art: 'harp',
      color: '#b7d4ff',
      voice: 'ことざ。ギターや ハープみたいに、いとを ならす がっきを みつけよう！',
    },
    aquila: {
      id: 'aquila',
      season: 'summer',
      constellationName: 'わしざ',
      title: 'おおきく とぶ とり',
      place: 'どうぶつえん・そら',
      icon: '🦅',
      art: 'eagle',
      color: '#a8d8ff',
      voice: 'わしざ。つばさを ひろげて とぶ おおきな とりさんを みつけよう！',
    },
    sagittarius: {
      id: 'sagittarius',
      season: 'summer',
      constellationName: 'いてざ',
      title: 'おうちの やかん',
      place: 'おうち・きっさてん',
      icon: '🫖',
      art: 'teapot',
      color: '#ffd09c',
      voice: 'いてざ。ほしが やかんの かたちに ならぶよ。おうちの やかんや きゅうすを さがそう！',
    },

    // Autumn
    cassiopeia: {
      id: 'cassiopeia',
      season: 'autumn',
      constellationName: 'かしおぺやざ',
      title: 'こうえんの ベンチ',
      place: 'こうえん・おうち',
      icon: '🪑',
      art: 'chair',
      color: '#d9beff',
      voice: 'かしおぺやざ。おうひさまの いす だよ。こうえんの すてきな ベンチを みつけよう！',
    },
    ursa_minor: {
      id: 'ursa_minor',
      season: 'autumn',
      constellationName: 'こぐまざ',
      title: 'ちいさな くま',
      place: 'どうぶつえん・おみせ',
      icon: '🧸',
      art: 'bear',
      color: '#f2c18d',
      voice: 'こぐまざ。どうぶつえんの くまさんや、かわいい くまの ぬいぐるみを さがそう！',
    },
    pegasus: {
      id: 'pegasus',
      season: 'autumn',
      constellationName: 'ぺがすすざ',
      title: 'ぼくじょうの うま',
      place: 'どうぶつえん・ゆうえんち',
      icon: '🐴',
      art: 'horse',
      color: '#e6c8ff',
      voice: 'ぺがすすざ。うまさんや、ゆうえんちの メリーゴーランドに あえたら きろく しよう！',
    },
    andromeda: {
      id: 'andromeda',
      season: 'autumn',
      constellationName: 'あんどろめだざ',
      title: 'プリンセスの ドレス',
      place: 'おみせ・えほん',
      icon: '👗',
      art: 'dress',
      color: '#ffb8df',
      voice: 'あんどろめだざ。きらきら ひかる プリンセスの ドレスを みつけよう！',
    },
    piscis_austrinus: {
      id: 'piscis_austrinus',
      season: 'autumn',
      constellationName: 'みなみのうおざ',
      title: 'すいぞくかんの さかな',
      place: 'すいぞくかん・いけ',
      icon: '🐟',
      art: 'fish',
      color: '#8ce2ff',
      voice: 'みなみのうおざ。すいぞくかんや いけで およぐ さかなさんを みつけよう！',
    },

    // Winter
    orion: {
      id: 'orion',
      season: 'winter',
      constellationName: 'おりおんざ',
      title: 'みっつ ならぶ しんごうき',
      place: 'まちの どうろ',
      icon: '🚦',
      art: 'traffic',
      color: '#9ce6ff',
      voice: 'おりおんざ。みっつの ほし そっくり！ まちの しんごうきを みつけよう！',
    },
    auriga: {
      id: 'auriga',
      season: 'winter',
      constellationName: 'ぎょしゃざ',
      title: 'まちの バス・くるま',
      place: 'まちの どうろ',
      icon: '🚌',
      art: 'bus',
      color: '#ffe280',
      voice: 'ぎょしゃざ。のりものを うんてんする ひと だよ。まちの バスや くるまを さがそう！',
    },
    taurus: {
      id: 'taurus',
      season: 'winter',
      constellationName: 'おうしざ',
      title: 'つのの ある うし',
      place: 'どうぶつえん・ぼくじょう',
      icon: '🐂',
      art: 'bull',
      color: '#ffb47d',
      voice: 'おうしざ。りっぱな つのの ある おうしさんを みつけよう！',
    },
    canis_major: {
      id: 'canis_major',
      season: 'winter',
      constellationName: 'おおいぬざ',
      title: 'おさんぽの いぬ',
      place: 'こうえん・まち',
      icon: '🐕',
      art: 'dog',
      color: '#ffe1a8',
      voice: 'おおいぬざ。こうえんを おさんぽ している わんちゃんに あえたら きろく しよう！',
    },
    gemini: {
      id: 'gemini',
      season: 'winter',
      constellationName: 'ふたござ',
      title: 'なかよし おそろい',
      place: 'おうち・おみせ',
      icon: '👯',
      art: 'twins',
      color: '#b8e8ff',
      voice: 'ふたござ。おなじ かたちの コップや くつした、なかよし ペアを みつけよう！',
    },
  };

  // Fallback minimal constellation metadata (if window.CONSTELLATIONS isn't passed yet)
  var FALLBACK_META = {
    big_dipper:       { name: '北斗七星',     hiragana: 'ほくとしちせい', season: 'spring' },
    leo:              { name: 'しし座',       hiragana: 'ししざ',         season: 'spring' },
    bootes:           { name: 'うしかい座',   hiragana: 'うしかいざ',     season: 'spring' },
    corona_borealis:  { name: 'かんむり座',   hiragana: 'かんむりざ',     season: 'spring' },
    virgo:            { name: 'おとめ座',     hiragana: 'おとめざ',       season: 'spring' },
    scorpius:         { name: 'さそり座',     hiragana: 'さそりざ',       season: 'summer' },
    cygnus:           { name: 'はくちょう座', hiragana: 'はくちょうざ',   season: 'summer' },
    lyra:             { name: 'こと座',       hiragana: 'ことざ',         season: 'summer' },
    aquila:           { name: 'わし座',       hiragana: 'わしざ',         season: 'summer' },
    sagittarius:      { name: 'いて座',       hiragana: 'いてざ',         season: 'summer' },
    cassiopeia:       { name: 'カシオペヤ座', hiragana: 'かしおぺやざ',   season: 'autumn' },
    ursa_minor:       { name: 'こぐま座',     hiragana: 'こぐまざ',       season: 'autumn' },
    pegasus:          { name: 'ペガスス座',   hiragana: 'ぺがすすざ',     season: 'autumn' },
    andromeda:        { name: 'アンドロメダ座', hiragana: 'あんどろめだざ', season: 'autumn' },
    piscis_austrinus: { name: 'みなみのうお座', hiragana: 'みなみのうおざ', season: 'autumn' },
    orion:            { name: 'オリオン座',   hiragana: 'おりおんざ',     season: 'winter' },
    auriga:           { name: 'ぎょしゃ座',   hiragana: 'ぎょしゃざ',     season: 'winter' },
    taurus:           { name: 'おうし座',     hiragana: 'おうしざ',       season: 'winter' },
    canis_major:      { name: 'おおいぬ座',   hiragana: 'おおいぬざ',     season: 'winter' },
    gemini:           { name: 'ふたご座',     hiragana: 'ふたござ',       season: 'winter' },
  };

  // ===========================================================================
  // 2. Utilities & Persistent localStorage Store
  // ===========================================================================

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getNowDate(overrideDate) {
    if (overrideDate instanceof Date && !isNaN(overrideDate.getTime())) {
      return overrideDate;
    }
    if (typeof overrideDate === 'string' || typeof overrideDate === 'number') {
      var parsed = new Date(overrideDate);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    if (runtime.dateOverride instanceof Date && !isNaN(runtime.dateOverride.getTime())) {
      return runtime.dateOverride;
    }
    return new Date();
  }

  function formatDateISO(date) {
    var d = getNowDate(date);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function formatDateShortJa(isoStr) {
    if (!isoStr || typeof isoStr !== 'string') return '';
    var parts = isoStr.split('-');
    if (parts.length < 3) return isoStr;
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (!m || !d) return isoStr;
    return m + '/' + d;
  }

  function formatDateFullJa(isoStr) {
    if (!isoStr || typeof isoStr !== 'string') return '';
    var parts = isoStr.split('-');
    if (parts.length < 3) return isoStr;
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (!y || !m || !d) return isoStr;
    return y + 'ねん ' + m + 'がつ ' + d + 'にち';
  }

  function createEmptyStore() {
    return {
      version: 1,
      night: {},
      day: {},
      north: {
        homeCount: 0,
        photoCount: 0,
        lastCompletedAt: null,
      },
    };
  }

  var memoryStore = createEmptyStore();

  function loadStore() {
    var base = createEmptyStore();
    try {
      if (typeof global !== 'undefined' && global.localStorage) {
        var raw = global.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            if (parsed.night && typeof parsed.night === 'object') {
              base.night = parsed.night;
            }
            if (parsed.day && typeof parsed.day === 'object') {
              base.day = parsed.day;
            }
            if (parsed.north && typeof parsed.north === 'object') {
              base.north.homeCount = Number(parsed.north.homeCount) || 0;
              base.north.photoCount = Number(parsed.north.photoCount) || 0;
              base.north.lastCompletedAt = parsed.north.lastCompletedAt || null;
            }
            memoryStore = base;
            return base;
          }
        }
      }
    } catch (_) {
      // Fallback to memoryStore if localStorage unavailable or corrupted
    }
    return memoryStore;
  }

  function saveStore(store) {
    memoryStore = store;
    try {
      if (typeof global !== 'undefined' && global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
        return true;
      }
    } catch (_) {
      // Ignore quota / private-mode errors gracefully
    }
    return false;
  }

  // ===========================================================================
  // 3. Web Audio Synthesizer & Friendly Japanese Voice
  // ===========================================================================

  var audioCtx = null;

  function ensureAudioCtx() {
    if (typeof global === 'undefined') return null;
    var Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      try {
        audioCtx = new Ctx();
      } catch (_) {
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      try {
        audioCtx.resume().catch(function () {});
      } catch (_) {}
    }
    return audioCtx;
  }

  function playWayfinderSparkle() {
    var ctx = ensureAudioCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    var notes = [659.25, 880, 1174.66, 1567.98];
    for (var i = 0; i < notes.length; i++) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      var t = now + i * 0.06;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[i], t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.36);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    }
  }

  function playGoldFanfare() {
    var ctx = ensureAudioCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    var notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    for (var i = 0; i < notes.length; i++) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      var t = now + i * 0.055;
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(notes[i], t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.65);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.68);
    }
  }

  function playStepPip(stepIndex) {
    var ctx = ensureAudioCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    var scale = [523.25, 587.33, 659.25, 783.99, 1046.5];
    var freq = scale[stepIndex % scale.length];
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  function playHomeArrival() {
    var ctx = ensureAudioCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    var melody = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    var offsets = [0, 0.11, 0.22, 0.34, 0.48, 0.6];
    for (var i = 0; i < melody.length; i++) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      var t = now + offsets[i];
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(melody[i], t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.095, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    }
  }

  function playShutterSound() {
    var ctx = ensureAudioCtx();
    if (!ctx) return;
    var now = ctx.currentTime;

    // Crisp mechanical shutter click using short filtered white noise
    try {
      var len = Math.floor(ctx.sampleRate * 0.055);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
      }
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2200, now);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      src.connect(filter).connect(g).connect(ctx.destination);
      src.start(now);
    } catch (_) {}

    // Bright sparkle bell right after click
    var bell = ctx.createOscillator();
    var bg = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(1174.66, now + 0.06);
    bell.frequency.exponentialRampToValueAtTime(1760, now + 0.16);
    bg.gain.setValueAtTime(0.0001, now + 0.06);
    bg.gain.linearRampToValueAtTime(0.08, now + 0.075);
    bg.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);
    bell.connect(bg).connect(ctx.destination);
    bell.start(now + 0.06);
    bell.stop(now + 0.5);
  }

  function speakText(text) {
    if (!text) return;
    if (runtime.customSpeak && typeof runtime.customSpeak === 'function') {
      try {
        runtime.customSpeak(text);
        return;
      } catch (_) {}
    }
    if (typeof global === 'undefined' || !global.speechSynthesis || typeof global.SpeechSynthesisUtterance === 'undefined') {
      return;
    }
    try {
      global.speechSynthesis.cancel();
      var utter = new global.SpeechSynthesisUtterance(String(text));
      utter.lang = 'ja-JP';
      utter.rate = 0.94;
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

  // ===========================================================================
  // 4. Runtime State & Constellation Catalog Resolution
  // ===========================================================================

  var runtime = {
    initialized: false,
    constellations: [],
    constellationMap: {},
    dateOverride: null,
    currentSeason: 'spring',
    activeWayfinders: [], // [{ route, sourceId, startTime, durationMs }]
    polarisUnlocked: false,
    polarisUnlockTime: 0,
    lastPolarisPos: null, // { x, y, r, fromX, fromY }
    goldBursts: [],       // [{ x, y, vx, vy, r, life, maxLife, color }]
    canvasHold: null,     // { id, pointerId, x, y, startX, startY, startTime, target, completed }
    canvasListeners: null,
    customSpeak: null,
    onFoundChange: null,
    onNorthComplete: null,
    container: null,
    mountHudButton: true,
    // DOM nodes
    styleEl: null,
    hudWrapEl: null,
    foundBtnEl: null,
    northBtnEl: null,
    foundModalEl: null,
    northModalEl: null,
    toastEl: null,
    toastTimer: null,
    // Modal state
    foundTab: 'night',
    foundSeasonFilter: 'all', // 'all' | 'tonight' | 'spring' | 'summer' | 'autumn' | 'winter'
    northScene: 'home',       // 'home' | 'photo'
    northTimers: [],
  };

  function resolveConstellations(provided) {
    var src = Array.isArray(provided) && provided.length > 0
      ? provided
      : (typeof global !== 'undefined' && Array.isArray(global.CONSTELLATIONS) && global.CONSTELLATIONS.length > 0)
        ? global.CONSTELLATIONS
        : null;

    var list = [];
    var map = {};

    if (src) {
      for (var i = 0; i < src.length; i++) {
        var c = src[i];
        if (!c || !c.id) continue;
        var cid = canonicalId(c.id);
        var item = {
          id: cid,
          rawId: String(c.id),
          name: String(c.name || c.hiragana || cid),
          hiragana: String(c.hiragana || c.name || cid),
          season: SEASON_META[c.season] ? c.season : 'spring',
          stars: Array.isArray(c.stars) ? c.stars : [],
          lines: Array.isArray(c.lines) ? c.lines : [],
          center: Array.isArray(c.center) ? c.center : [0.5, 0.5],
          scale: Number(c.scale) || 0.22,
          fact: String(c.fact || ''),
          factVoice: String(c.factVoice || c.fact || ''),
        };
        list.push(item);
        map[cid] = item;
        if (c.id !== cid) map[c.id] = item;
      }
    } else {
      var keys = Object.keys(FALLBACK_META);
      for (var k = 0; k < keys.length; k++) {
        var id = keys[k];
        var m = FALLBACK_META[id];
        var fallbackItem = {
          id: id,
          rawId: id,
          name: m.name,
          hiragana: m.hiragana,
          season: m.season,
          stars: [],
          lines: [],
          center: [0.5, 0.5],
          scale: 0.22,
          fact: '',
          factVoice: '',
        };
        list.push(fallbackItem);
        map[id] = fallbackItem;
      }
    }

    runtime.constellations = list;
    runtime.constellationMap = map;
  }

  function getConstellationMeta(id) {
    var cid = canonicalId(id);
    if (!runtime.constellations.length) resolveConstellations();
    if (runtime.constellationMap[cid]) return runtime.constellationMap[cid];
    if (FALLBACK_META[cid]) {
      return {
        id: cid,
        name: FALLBACK_META[cid].name,
        hiragana: FALLBACK_META[cid].hiragana,
        season: FALLBACK_META[cid].season,
        stars: [],
        lines: [],
      };
    }
    return { id: cid, name: cid, hiragana: cid, season: 'spring', stars: [], lines: [] };
  }

  // ===========================================================================
  // 5. Target / Collection Normalizers (compatible with Map, Array, Plain Object)
  // ===========================================================================

  function lookupTarget(targets, id) {
    if (!targets || !id) return null;
    var cid = canonicalId(id);
    if (typeof Map !== 'undefined' && targets instanceof Map) {
      return targets.get(id) || targets.get(cid) || (cid === 'big_dipper' ? targets.get('ursa_major') : null) || null;
    }
    if (Array.isArray(targets)) {
      for (var i = 0; i < targets.length; i++) {
        var t = targets[i];
        var tid = t && (t.id || (t.c && t.c.id));
        if (tid === id || canonicalId(tid) === cid) return t;
      }
      return null;
    }
    if (typeof targets === 'object') {
      return targets[id] || targets[cid] || (cid === 'big_dipper' ? targets.ursa_major : null) || null;
    }
    return null;
  }

  function forEachTarget(targets, fn) {
    if (!targets) return;
    if (typeof Map !== 'undefined' && targets instanceof Map) {
      targets.forEach(function (val, key) {
        fn(val, canonicalId(key || (val && val.c && val.c.id)));
      });
      return;
    }
    if (Array.isArray(targets)) {
      for (var i = 0; i < targets.length; i++) {
        var t = targets[i];
        if (!t) continue;
        var tid = canonicalId(t.id || (t.c && t.c.id));
        fn(t, tid);
      }
      return;
    }
    if (typeof targets === 'object') {
      var keys = Object.keys(targets);
      for (var k = 0; k < keys.length; k++) {
        fn(targets[keys[k]], canonicalId(keys[k]));
      }
    }
  }

  function hasPlaced(placedIds, id) {
    if (!placedIds || !id) return false;
    var cid = canonicalId(id);
    if (typeof Set !== 'undefined' && placedIds instanceof Set) {
      return placedIds.has(id) || placedIds.has(cid) || (cid === 'big_dipper' && placedIds.has('ursa_major'));
    }
    if (Array.isArray(placedIds)) {
      for (var i = 0; i < placedIds.length; i++) {
        if (placedIds[i] === id || canonicalId(placedIds[i]) === cid) return true;
      }
      return false;
    }
    return false;
  }

  function getStarPoint(target, starIndex) {
    if (!target) return null;
    if (Array.isArray(target.pts) && target.pts.length > 0) {
      var idx = clamp(starIndex || 0, 0, target.pts.length - 1);
      var pt = target.pts[idx];
      if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
        return { x: pt.x, y: pt.y };
      }
    }
    if (Number.isFinite(target.cx) && Number.isFinite(target.cy)) {
      return { x: target.cx, y: target.cy };
    }
    return null;
  }

  // ===========================================================================
  // 6. Spec 6 Data APIs: Tonight Visibility & Night/Day Found Records
  // ===========================================================================

  function isVisibleTonight(constellationId, date) {
    var cid = canonicalId(constellationId);
    var info = VISIBILITY_MONTHS[cid];
    if (!info) return false;
    var d = getNowDate(date);
    var month = d.getMonth() + 1; // 1..12
    return info.months.indexOf(month) !== -1;
  }

  function getTonightVisibleIds(date) {
    var d = getNowDate(date);
    var month = d.getMonth() + 1;
    var ids = [];
    var keys = Object.keys(VISIBILITY_MONTHS);
    for (var i = 0; i < keys.length; i++) {
      if (VISIBILITY_MONTHS[keys[i]].months.indexOf(month) !== -1) {
        ids.push(keys[i]);
      }
    }
    return ids;
  }

  function getTonightInfo(constellationId, date) {
    var cid = canonicalId(constellationId);
    var info = VISIBILITY_MONTHS[cid];
    var d = getNowDate(date);
    var month = d.getMonth() + 1;
    if (!info) {
      return { visible: false, peak: false, direction: '', months: [], month: month, label: '' };
    }
    var visible = info.months.indexOf(month) !== -1;
    var peak = info.peak.indexOf(month) !== -1;
    return {
      visible: visible,
      peak: peak,
      direction: info.direction,
      months: info.months.slice(),
      month: month,
      label: visible ? (peak ? 'こんや ばっちり みえるよ' : 'こんや みえるよ') : 'べつの きせつに みえるよ',
    };
  }

  function isNightFound(constellationId) {
    var cid = canonicalId(constellationId);
    var store = loadStore();
    return Boolean(store.night && store.night[cid] && store.night[cid].date);
  }

  function getNightRecord(constellationId) {
    var cid = canonicalId(constellationId);
    var store = loadStore();
    return store.night && store.night[cid] ? Object.assign({}, store.night[cid]) : null;
  }

  function getAllNightRecords() {
    var store = loadStore();
    return JSON.parse(JSON.stringify(store.night || {}));
  }

  function markNightFound(constellationId, date) {
    var cid = canonicalId(constellationId);
    if (!cid) return null;
    var store = loadStore();
    var iso = formatDateISO(date);
    var existing = store.night[cid];
    var history = existing && Array.isArray(existing.history) ? existing.history.slice() : [];
    if (history.indexOf(iso) === -1) history.push(iso);

    var record = {
      id: cid,
      found: true,
      date: existing && existing.date ? existing.date : iso,
      lastDate: iso,
      foundAt: existing && existing.foundAt ? existing.foundAt : Date.now(),
      updatedAt: Date.now(),
      count: (existing && Number(existing.count) ? Number(existing.count) : 0) + 1,
      history: history,
    };
    store.night[cid] = record;
    saveStore(store);

    playGoldFanfare();
    var meta = getConstellationMeta(cid);
    speakText((meta.hiragana || meta.name) + '、ほんものの そらで みつけたね！ きんいろに かがやいたよ！');
    notifyFoundChange('night', cid, record);
    refreshUI();
    return Object.assign({}, record);
  }

  function unmarkNightFound(constellationId) {
    var cid = canonicalId(constellationId);
    var store = loadStore();
    if (!store.night[cid]) return false;
    delete store.night[cid];
    saveStore(store);
    notifyFoundChange('night', cid, null);
    refreshUI();
    return true;
  }

  function getDaytimeItem(constellationId) {
    var cid = canonicalId(constellationId);
    return DAYTIME_ITEMS[cid] ? Object.assign({}, DAYTIME_ITEMS[cid]) : null;
  }

  function getAllDaytimeItems() {
    var list = [];
    var keys = Object.keys(DAYTIME_ITEMS);
    for (var i = 0; i < keys.length; i++) {
      list.push(Object.assign({}, DAYTIME_ITEMS[keys[i]]));
    }
    return list;
  }

  function isDayFound(constellationId) {
    var cid = canonicalId(constellationId);
    var store = loadStore();
    return Boolean(store.day && store.day[cid] && store.day[cid].date);
  }

  function getDayRecord(constellationId) {
    var cid = canonicalId(constellationId);
    var store = loadStore();
    return store.day && store.day[cid] ? Object.assign({}, store.day[cid]) : null;
  }

  function getAllDayRecords() {
    var store = loadStore();
    return JSON.parse(JSON.stringify(store.day || {}));
  }

  function markDayFound(constellationId, date) {
    var cid = canonicalId(constellationId);
    if (!cid) return null;
    var store = loadStore();
    var iso = formatDateISO(date);
    var existing = store.day[cid];
    var history = existing && Array.isArray(existing.history) ? existing.history.slice() : [];
    if (history.indexOf(iso) === -1) history.push(iso);

    var record = {
      id: cid,
      found: true,
      date: existing && existing.date ? existing.date : iso,
      lastDate: iso,
      foundAt: existing && existing.foundAt ? existing.foundAt : Date.now(),
      updatedAt: Date.now(),
      count: (existing && Number(existing.count) ? Number(existing.count) : 0) + 1,
      history: history,
    };
    store.day[cid] = record;
    saveStore(store);

    playGoldFanfare();
    var item = DAYTIME_ITEMS[cid];
    if (item) {
      speakText(item.title + 'に あえたね！ ' + item.constellationName + 'の なかま だよ！');
    }
    notifyFoundChange('day', cid, record);
    refreshUI();
    return Object.assign({}, record);
  }

  function unmarkDayFound(constellationId) {
    var cid = canonicalId(constellationId);
    var store = loadStore();
    if (!store.day[cid]) return false;
    delete store.day[cid];
    saveStore(store);
    notifyFoundChange('day', cid, null);
    refreshUI();
    return true;
  }

  function notifyFoundChange(kind, id, record) {
    if (typeof runtime.onFoundChange === 'function') {
      try {
        runtime.onFoundChange({ kind: kind, id: id, record: record, stats: getStats() });
      } catch (_) {}
    }
  }

  function recordNorthCompletion(sceneMode) {
    var store = loadStore();
    if (sceneMode === 'photo') {
      store.north.photoCount = (store.north.photoCount || 0) + 1;
    } else {
      store.north.homeCount = (store.north.homeCount || 0) + 1;
    }
    store.north.lastCompletedAt = Date.now();
    saveStore(store);
    if (typeof runtime.onNorthComplete === 'function') {
      try {
        runtime.onNorthComplete({ mode: sceneMode, north: Object.assign({}, store.north) });
      } catch (_) {}
    }
  }

  function getStats(date) {
    var store = loadStore();
    var nightCount = Object.keys(store.night || {}).length;
    var dayCount = Object.keys(store.day || {}).length;
    var total = Object.keys(DAYTIME_ITEMS).length;
    return {
      nightFoundCount: nightCount,
      dayFoundCount: dayCount,
      totalConstellations: total,
      tonightVisibleCount: getTonightVisibleIds(date).length,
      northHomeCount: (store.north && store.north.homeCount) || 0,
      northPhotoCount: (store.north && store.north.photoCount) || 0,
    };
  }

  // ===========================================================================
  // 7. Long-Press Gesture Engine (Parent Safe Activation)
  // ===========================================================================

  function bindLongPress(element, callbacks, options) {
    if (!element || typeof element.addEventListener !== 'function') {
      return function () {};
    }
    var opts = options || {};
    var durationMs = Math.max(400, Number(opts.durationMs) || DEFAULT_LONG_PRESS_MS);
    var moveLimit = Number(opts.moveLimitPx) || LONG_PRESS_MOVE_LIMIT_PX;
    var cb = callbacks || {};

    var activePointerId = null;
    var startX = 0;
    var startY = 0;
    var startTime = 0;
    var rafId = 0;
    var completed = false;
    var cancelledByMove = false;

    function stopAnim() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function tick() {
      if (activePointerId === null) return;
      var now = performance.now();
      var prog = clamp((now - startTime) / durationMs, 0, 1);
      if (typeof cb.onProgress === 'function') cb.onProgress(prog);
      if (prog >= 1) {
        completed = true;
        activePointerId = null;
        stopAnim();
        if (typeof cb.onComplete === 'function') cb.onComplete();
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    function onPointerDown(ev) {
      if (ev.button !== undefined && ev.button !== 0) return;
      if (opts.ignoreSelector && ev.target && typeof ev.target.closest === 'function') {
        if (ev.target.closest(opts.ignoreSelector)) return;
      }
      ensureAudioCtx();
      activePointerId = ev.pointerId;
      startX = ev.clientX;
      startY = ev.clientY;
      startTime = performance.now();
      completed = false;
      cancelledByMove = false;
      if (typeof cb.onStart === 'function') cb.onStart(ev);
      stopAnim();
      rafId = requestAnimationFrame(tick);
    }

    function onPointerMove(ev) {
      if (activePointerId === null || ev.pointerId !== activePointerId) return;
      var dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (dist > moveLimit) {
        cancelledByMove = true;
        activePointerId = null;
        stopAnim();
        if (typeof cb.onCancel === 'function') cb.onCancel('move');
      }
    }

    function finishPointer(ev, reason) {
      if (activePointerId === null || ev.pointerId !== activePointerId) return;
      activePointerId = null;
      stopAnim();
      if (!completed) {
        if (reason === 'up' && !cancelledByMove && typeof cb.onTap === 'function') {
          cb.onTap(ev);
        }
        if (typeof cb.onCancel === 'function') cb.onCancel(reason);
      }
    }

    function onPointerUp(ev) { finishPointer(ev, 'up'); }
    function onPointerCancel(ev) { finishPointer(ev, 'cancel'); }
    function onPointerLeave(ev) { finishPointer(ev, 'leave'); }
    function onContextMenu(ev) { ev.preventDefault(); }

    element.addEventListener('pointerdown', onPointerDown);
    element.addEventListener('pointermove', onPointerMove);
    element.addEventListener('pointerup', onPointerUp);
    element.addEventListener('pointercancel', onPointerCancel);
    element.addEventListener('pointerleave', onPointerLeave);
    element.addEventListener('contextmenu', onContextMenu);

    return function unbind() {
      stopAnim();
      element.removeEventListener('pointerdown', onPointerDown);
      element.removeEventListener('pointermove', onPointerMove);
      element.removeEventListener('pointerup', onPointerUp);
      element.removeEventListener('pointercancel', onPointerCancel);
      element.removeEventListener('pointerleave', onPointerLeave);
      element.removeEventListener('contextmenu', onContextMenu);
    };
  }

  // ===========================================================================
  // 8. Spec 4 & 6 Canvas Rendering (Wayfinders, Polaris, Gold & Tonight Badges)
  // ===========================================================================

  function getPolarisPosition(targets, viewport) {
    var vw = (viewport && viewport.width) || (typeof global !== 'undefined' && global.innerWidth) || 1024;
    var vh = (viewport && viewport.height) || (typeof global !== 'undefined' && global.innerHeight) || 768;

    // In Autumn, Ursa Minor's star 0 IS Polaris!
    var ursaMinor = lookupTarget(targets, 'ursa_minor');
    if (ursaMinor) {
      var uPt = getStarPoint(ursaMinor, 0);
      if (uPt) {
        return { x: uPt.x, y: uPt.y, r: 28, inConstellation: 'ursa_minor' };
      }
    }

    // In Spring, extend from Merak (star 1) through Dubhe (star 0) of Big Dipper
    var dipper = lookupTarget(targets, 'big_dipper');
    if (dipper && Array.isArray(dipper.pts) && dipper.pts.length >= 2) {
      var dubhe = dipper.pts[0];
      var merak = dipper.pts[1];
      var dx = dubhe.x - merak.x;
      var dy = dubhe.y - merak.y;
      var segLen = Math.hypot(dx, dy) || 1;
      var ux = dx / segLen;
      var uy = dy / segLen;

      // Desired 5x ray length, gracefully clamped to visible safe upper sky below top HUD
      var safeTop = Math.max(76, vh * 0.105);
      var safeMarginX = Math.max(84, vw * 0.10);
      var rawDist = segLen * 4.4;
      var px = dubhe.x + ux * rawDist;
      var py = dubhe.y + uy * rawDist;

      // If raw ray goes above safeTop, intersect ray with y = safeTop (or place clearly above & left/right of Dubhe)
      if (py < safeTop) {
        if (Math.abs(uy) > 0.15) {
          var tTop = (safeTop - dubhe.y) / uy;
          if (tTop > 28) {
            px = dubhe.x + ux * tTop;
            py = safeTop;
          } else {
            // Big Dipper sits high on small screens: place Polaris cleanly to the upper-left along sky north rim
            px = clamp(dubhe.x - Math.max(88, vw * 0.12), safeMarginX, vw - safeMarginX);
            py = safeTop;
          }
        } else {
          py = safeTop;
        }
      }

      px = clamp(px, safeMarginX, vw - safeMarginX);
      py = clamp(py, safeTop, vh * 0.42);

      // Ensure comfortable visual separation from Dubhe so 5 light-dots are clearly countable
      var sep = Math.hypot(px - dubhe.x, py - dubhe.y);
      if (sep < 74) {
        px = clamp(dubhe.x - 96, safeMarginX, vw - safeMarginX);
        py = Math.max(safeTop, dubhe.y - 38);
      }

      return {
        x: px,
        y: py,
        r: 30,
        fromX: dubhe.x,
        fromY: dubhe.y,
        merakX: merak.x,
        merakY: merak.y,
        inConstellation: null,
      };
    }

    return null;
  }

  function spawnGoldBurst(x, y, count) {
    var n = count || 24;
    for (var i = 0; i < n; i++) {
      var angle = (Math.PI * 2 * i) / n + Math.random() * 0.3;
      var speed = 42 + Math.random() * 135;
      runtime.goldBursts.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 2.2 + Math.random() * 3.0,
        life: 0,
        maxLife: 0.72 + Math.random() * 0.45,
        color: i % 3 === 0 ? '#fff9d2' : i % 3 === 1 ? '#ffd85e' : '#ffbe3d',
      });
    }
    if (runtime.goldBursts.length > 180) {
      runtime.goldBursts.splice(0, runtime.goldBursts.length - 180);
    }
  }

  function drawFourPointStar(ctx, x, y, outerR, innerR, fillStyle, alpha) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = (i * Math.PI) / 4 - Math.PI / 2;
      var r = i % 2 === 0 ? outerR : innerR;
      var px = x + Math.cos(a) * r;
      var py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function quadPoint(ax, ay, cx, cy, bx, by, u) {
    var inv = 1 - u;
    return {
      x: inv * inv * ax + 2 * inv * u * cx + u * u * bx,
      y: inv * inv * ay + 2 * inv * u * cy + u * u * by,
    };
  }

  function renderWayfinders(ctx, now, targets, placedIds, options) {
    if (!ctx || !targets) return;
    var t = (now || performance.now()) * 0.001;
    var opts = options || {};
    var polarisDrawn = false;
    runtime.lastPolarisPos = null;

    var vw = (opts.width) || (ctx.canvas ? ctx.canvas.clientWidth : 0) || (typeof global !== 'undefined' ? global.innerWidth : 1024);
    var vh = (opts.height) || (ctx.canvas ? ctx.canvas.clientHeight : 0) || (typeof global !== 'undefined' ? global.innerHeight : 768);

    // Build set of active wayfinders from placed constellations + animated entrances
    var activeMap = {};
    for (var a = 0; a < runtime.activeWayfinders.length; a++) {
      var entry = runtime.activeWayfinders[a];
      activeMap[entry.route.id] = entry;
    }

    // Also auto-discover wayfinders for any placed constellation (in case game.js didn't call onConstellationPlaced)
    forEachTarget(targets, function (target, cid) {
      if (!hasPlaced(placedIds, cid)) return;
      var routes = WAYFINDERS[cid];
      if (!routes) return;
      for (var r = 0; r < routes.length; r++) {
        var route = routes[r];
        if (!activeMap[route.id]) {
          var newEntry = { route: route, sourceId: cid, startTime: now || performance.now() };
          runtime.activeWayfinders.push(newEntry);
          activeMap[route.id] = newEntry;
          if (route.triggersNorth && !runtime.polarisUnlocked) {
            runtime.polarisUnlocked = true;
            runtime.polarisUnlockTime = now || performance.now();
            syncHudButtons();
          }
        }
      }
    });

    for (var i = 0; i < runtime.activeWayfinders.length; i++) {
      var item = runtime.activeWayfinders[i];
      var route = item.route;
      if (!hasPlaced(placedIds, item.sourceId)) continue;

      var srcTarget = lookupTarget(targets, item.sourceId);
      if (!srcTarget) continue;
      var fromPt = getStarPoint(srcTarget, route.fromStar);
      if (!fromPt) continue;

      var toPt = null;
      var targetPlaced = false;
      var isPolarisRoute = route.to === 'polaris' || (route.to === 'ursa_minor' && route.triggersNorth);

      if (route.to === 'polaris') {
        var pol = getPolarisPosition(targets, { width: vw, height: vh });
        if (!pol) continue;
        toPt = { x: pol.x, y: pol.y };
        runtime.lastPolarisPos = pol;
      } else {
        var dstTarget = lookupTarget(targets, route.to);
        if (!dstTarget) continue;
        toPt = getStarPoint(dstTarget, route.toStar);
        targetPlaced = hasPlaced(placedIds, route.to);
        if (isPolarisRoute && toPt) {
          runtime.lastPolarisPos = { x: toPt.x, y: toPt.y, r: 30, inConstellation: 'ursa_minor' };
        }
      }
      if (!toPt) continue;

      var elapsed = Math.max(0, ((now || performance.now()) - item.startTime) / 1000);
      var extendProg = clamp(elapsed / 1.15, 0, 1);
      var eased = 1 - Math.pow(1 - extendProg, 3);

      // Compute midpoint with gentle curve
      var mx = (fromPt.x + toPt.x) * 0.5;
      var my = (fromPt.y + toPt.y) * 0.5;
      var dx = toPt.x - fromPt.x;
      var dy = toPt.y - fromPt.y;
      var dist = Math.hypot(dx, dy) || 1;
      var nx = -dy / dist;
      var ny = dx / dist;
      var bend = (route.curve || 0) * dist;
      var ctrlX = mx + nx * bend;
      var ctrlY = my + ny * bend;

      var rgb = route.color || '255, 228, 138';
      var pulse = 0.5 + 0.5 * Math.sin(t * 3.4 + i * 1.1);
      var baseAlpha = route.hero ? (0.48 + 0.24 * pulse) : (0.30 + 0.16 * pulse);
      if (targetPlaced) baseAlpha *= 0.85;

      // 1) Animated dotted luminous curve (光の点線)
      ctx.save();
      ctx.lineCap = 'round';
      ctx.setLineDash([3, 10]);
      ctx.lineDashOffset = -t * 28;
      ctx.strokeStyle = 'rgba(' + rgb + ', ' + baseAlpha.toFixed(3) + ')';
      ctx.lineWidth = route.hero ? 2.6 : 2.0;

      ctx.beginPath();
      var segs = 24;
      var maxSeg = Math.max(1, Math.round(segs * eased));
      for (var s = 0; s <= maxSeg; s++) {
        var u = (s / segs) * eased;
        var qp = quadPoint(fromPt.x, fromPt.y, ctrlX, ctrlY, toPt.x, toPt.y, u);
        if (s === 0) ctx.moveTo(qp.x, qp.y);
        else ctx.lineTo(qp.x, qp.y);
      }
      ctx.stroke();
      ctx.restore();

      // 2) For 5-step Polaris sightline, draw 5 rhythmic glowing stepping dots along the ray!
      if (route.steps && route.steps > 1) {
        for (var st = 1; st <= route.steps; st++) {
          var stepU = st / (route.steps + 0.35);
          if (stepU > eased) continue;
          var sp = quadPoint(fromPt.x, fromPt.y, ctrlX, ctrlY, toPt.x, toPt.y, stepU);
          var wave = 0.5 + 0.5 * Math.sin(t * 4.5 - st * 0.85);
          var dotR = 2.6 + wave * 2.1;
          ctx.save();
          ctx.fillStyle = 'rgba(255, 244, 186, ' + (0.45 + wave * 0.5).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, dotR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 3) Travelling sparkle bead flowing from placed star toward neighbor landmark
      var beadU = ((t * 0.42 + i * 0.27) % 1) * eased;
      var bp = quadPoint(fromPt.x, fromPt.y, ctrlX, ctrlY, toPt.x, toPt.y, beadU);
      var beadAlpha = Math.sin((beadU / Math.max(0.01, eased)) * Math.PI) * 0.92;
      drawFourPointStar(ctx, bp.x, bp.y, 7.5, 2.2, '#fff9d6', beadAlpha);

      // 4) Soft landmark beacon ring at unplaced neighbor star
      if (!targetPlaced && route.to !== 'polaris' && eased > 0.82) {
        var ringP = (t * 0.75 + i * 0.3) % 1;
        ctx.save();
        ctx.strokeStyle = 'rgba(' + rgb + ', ' + ((1 - ringP) * 0.55).toFixed(3) + ')';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(toPt.x, toPt.y, 6 + ringP * 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 5) Draw Polaris North Star Beacon!
      if (isPolarisRoute && eased > 0.72 && !polarisDrawn) {
        polarisDrawn = true;
        drawPolarisBeacon(ctx, toPt.x, toPt.y, t, clamp((eased - 0.72) / 0.28, 0, 1));
      }
    }

    // Also render Polaris beacon if Ursa Minor itself is placed
    if (!polarisDrawn && hasPlaced(placedIds, 'ursa_minor')) {
      var uTarget = lookupTarget(targets, 'ursa_minor');
      var polPt = getStarPoint(uTarget, 0);
      if (polPt) {
        runtime.lastPolarisPos = { x: polPt.x, y: polPt.y, r: 30, inConstellation: 'ursa_minor' };
        drawPolarisBeacon(ctx, polPt.x, polPt.y, t, 1);
      }
    }
  }

  function drawPolarisBeacon(ctx, x, y, t, appear) {
    var pulse = 0.5 + 0.5 * Math.sin(t * 3.8);
    var ringPhase = (t * 0.65) % 1;

    ctx.save();
    ctx.globalAlpha = clamp(appear, 0, 1);

    // Expanding soft golden compass ring
    ctx.strokeStyle = 'rgba(255, 232, 134, ' + ((1 - ringPhase) * 0.58).toFixed(3) + ')';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(x, y, 12 + ringPhase * 26, 0, Math.PI * 2);
    ctx.stroke();

    // Warm radial halo
    var grad = ctx.createRadialGradient(x, y, 2, x, y, 26 + pulse * 6);
    grad.addColorStop(0, 'rgba(255, 252, 224, 0.96)');
    grad.addColorStop(0.35, 'rgba(255, 224, 118, 0.55)');
    grad.addColorStop(1, 'rgba(255, 210, 90, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 26 + pulse * 6, 0, Math.PI * 2);
    ctx.fill();

    // Crisp 4-point North Star
    drawFourPointStar(ctx, x, y, 13 + pulse * 2.5, 3.6, '#fff8d4', appear);

    // Compact kid-friendly "きた" badge next to Polaris (clickable hint)
    var badgeX = x + 36;
    var badgeY = y;
    ctx.fillStyle = 'rgba(28, 22, 8, 0.78)';
    ctx.strokeStyle = 'rgba(255, 222, 116, 0.85)';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, badgeX - 24, badgeY - 12, 48, 24, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff3b8';
    ctx.font = '800 12px "Hiragino Maru Gothic ProN", "Yu Maru Gothic", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🧭きた', badgeX, badgeY + 0.5);

    ctx.restore();
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function renderFoundBadges(ctx, now, targets, placedIds, options) {
    if (!ctx) return;
    var t = (now || performance.now()) * 0.001;
    var store = loadStore();
    var nightMap = store.night || {};
    var opts = options || {};
    var showTonightOnSky = opts.showTonightBadges !== false;

    if (targets) {
      forEachTarget(targets, function (target, cid) {
        if (!target || !Array.isArray(target.pts) || target.pts.length === 0) return;
        var placed = hasPlaced(placedIds, cid);
        var rec = nightMap[cid];
        var isGold = Boolean(rec && rec.date);
        var tonight = showTonightOnSky && isVisibleTonight(cid);

        // Compute bounding hints
        var minY = Infinity;
        var maxX = -Infinity;
        var maxY = -Infinity;
        for (var p = 0; p < target.pts.length; p++) {
          var pt = target.pts[p];
          if (pt.y < minY) minY = pt.y;
          if (pt.x > maxX) maxX = pt.x;
          if (pt.y > maxY) maxY = pt.y;
        }

        // 1) Golden Transformation (金色化) for real-sky found constellations!
        if (isGold && placed) {
          var shimmer = 0.5 + 0.5 * Math.sin(t * 3.2 + (target.cx || 0) * 0.02);
          ctx.save();
          ctx.lineCap = 'round';
          ctx.strokeStyle = 'rgba(255, 214, 78, ' + (0.52 + shimmer * 0.28).toFixed(3) + ')';
          ctx.lineWidth = 3.2;
          var lines = (target.c && target.c.lines) || [];
          for (var l = 0; l < lines.length; l++) {
            var a = target.pts[lines[l][0]];
            var b = target.pts[lines[l][1]];
            if (!a || !b) continue;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
          // Golden star glints on each star
          for (var s = 0; s < target.pts.length; s++) {
            var sp = target.pts[s];
            var stw = 0.7 + 0.3 * Math.sin(t * 4.2 + s * 1.4);
            drawFourPointStar(ctx, sp.x, sp.y, 7.5 * stw, 2.2 * stw, '#ffe272', 0.82);
          }
          ctx.restore();

          // Small golden medal + date pill at top-right of constellation
          var medalX = Math.min(maxX + 10, (ctx.canvas ? ctx.canvas.clientWidth : 1024) - 44);
          var medalY = Math.max(66, minY - 8);
          var dateTxt = formatDateShortJa(rec.date);
          ctx.save();
          ctx.fillStyle = 'rgba(54, 38, 6, 0.84)';
          ctx.strokeStyle = 'rgba(255, 220, 96, 0.92)';
          ctx.lineWidth = 1.5;
          roundRectPath(ctx, medalX - 28, medalY - 11, 56, 22, 11);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffe994';
          ctx.font = '800 11px "Hiragino Maru Gothic ProN", "Yu Maru Gothic", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('★' + dateTxt, medalX, medalY + 0.5);
          ctx.restore();
        } else if (tonight && placed) {
          // 2) Subtle "今夜見える" crescent badge on placed constellation visible tonight
          var moonX = Math.min(maxX + 10, (ctx.canvas ? ctx.canvas.clientWidth : 1024) - 34);
          var moonY = Math.max(66, minY - 6);
          var glow = 0.65 + 0.35 * Math.sin(t * 2.6 + (target.cx || 0) * 0.01);
          ctx.save();
          ctx.globalAlpha = glow;
          ctx.fillStyle = 'rgba(18, 34, 78, 0.76)';
          ctx.strokeStyle = 'rgba(162, 224, 255, 0.62)';
          ctx.lineWidth = 1.2;
          roundRectPath(ctx, moonX - 24, moonY - 10, 48, 20, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#d4f1ff';
          ctx.font = '700 10px "Hiragino Maru Gothic ProN", "Yu Maru Gothic", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🌙こんや', moonX, moonY + 0.5);
          ctx.restore();
        }
      });
    }

    // 3) Active parent long-press ring on canvas (when holding a placed constellation)
    if (runtime.canvasHold && !runtime.canvasHold.completed) {
      var hold = runtime.canvasHold;
      var prog = clamp(((now || performance.now()) - hold.startTime) / DEFAULT_LONG_PRESS_MS, 0, 1);
      var hx = hold.target ? hold.target.cx : hold.x;
      var hy = hold.target ? hold.target.cy : hold.y;
      var r = 38;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(hx, hy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ffd95e';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(hx, hy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
      ctx.stroke();

      ctx.fillStyle = '#fff4c2';
      ctx.font = '800 12px "Hiragino Maru Gothic ProN", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★ みつけた！', hx, hy - r - 14);
      ctx.restore();
    }

    // 4) Update & draw gold celebration particles
    var dt = 0.016;
    for (var i = runtime.goldBursts.length - 1; i >= 0; i--) {
      var b = runtime.goldBursts[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 0.94;
      b.vy *= 0.94;
      b.life += dt;
      if (b.life >= b.maxLife) {
        runtime.goldBursts.splice(i, 1);
        continue;
      }
      var al = 1 - b.life / b.maxLife;
      drawFourPointStar(ctx, b.x, b.y, b.r * (0.6 + 0.9 * al), b.r * 0.3, b.color, al);
    }
  }

  function renderOverlay(ctx, now, targets, placedIds, options) {
    renderWayfinders(ctx, now, targets, placedIds, options);
    renderFoundBadges(ctx, now, targets, placedIds, options);
  }

  function hitTestPolaris(x, y) {
    var pos = runtime.lastPolarisPos;
    if (!pos) return false;
    // Generous hit area covering both the North Star and its "🧭きた" pill
    var dStar = Math.hypot(x - pos.x, y - pos.y);
    var dPill = Math.hypot(x - (pos.x + 36), y - pos.y);
    return dStar <= 40 || dPill <= 34;
  }

  function handleCanvasTap(x, y) {
    if (hitTestPolaris(x, y)) {
      openNorthExperience('home');
      return true;
    }
    return false;
  }

  function attachCanvasLongPress(canvas, getTargetAtPoint) {
    detachCanvasLongPress();
    if (!canvas || typeof canvas.addEventListener !== 'function' || typeof getTargetAtPoint !== 'function') {
      return function () {};
    }

    var holdTimer = null;

    function clearHold() {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      runtime.canvasHold = null;
    }

    function onDown(ev) {
      if (ev.button !== undefined && ev.button !== 0) return;
      var rect = canvas.getBoundingClientRect();
      var x = ev.clientX - rect.left;
      var y = ev.clientY - rect.top;

      // Priority 1: tapping Polaris North Star beacon
      if (hitTestPolaris(x, y)) {
        openNorthExperience('home');
        return;
      }

      // Priority 2: parent long-press on an already placed constellation
      var hit = getTargetAtPoint(x, y);
      if (!hit || !hit.placed) return;
      var cid = canonicalId(hit.id || (hit.c && hit.c.id));
      if (!cid) return;

      ensureAudioCtx();
      clearHold();
      runtime.canvasHold = {
        id: cid,
        pointerId: ev.pointerId,
        x: x,
        y: y,
        startX: ev.clientX,
        startY: ev.clientY,
        startTime: performance.now(),
        target: hit,
        completed: false,
      };

      holdTimer = setTimeout(function () {
        if (!runtime.canvasHold || runtime.canvasHold.id !== cid) return;
        runtime.canvasHold.completed = true;
        var cx = runtime.canvasHold.target ? runtime.canvasHold.target.cx : x;
        var cy = runtime.canvasHold.target ? runtime.canvasHold.target.cy : y;
        markNightFound(cid);
        spawnGoldBurst(cx, cy, 28);
        var meta = getConstellationMeta(cid);
        showToast('🌟 ' + (meta.hiragana || meta.name) + ' ほんもので みつけた！');
        clearHold();
      }, DEFAULT_LONG_PRESS_MS);
    }

    function onMove(ev) {
      if (!runtime.canvasHold || ev.pointerId !== runtime.canvasHold.pointerId) return;
      var d = Math.hypot(ev.clientX - runtime.canvasHold.startX, ev.clientY - runtime.canvasHold.startY);
      if (d > LONG_PRESS_MOVE_LIMIT_PX) {
        clearHold();
      }
    }

    function onUpOrCancel(ev) {
      if (!runtime.canvasHold || ev.pointerId !== runtime.canvasHold.pointerId) return;
      clearHold();
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUpOrCancel);
    canvas.addEventListener('pointercancel', onUpOrCancel);

    runtime.canvasListeners = {
      canvas: canvas,
      onDown: onDown,
      onMove: onMove,
      onUpOrCancel: onUpOrCancel,
      clearHold: clearHold,
    };

    return detachCanvasLongPress;
  }

  function detachCanvasLongPress() {
    if (!runtime.canvasListeners) return;
    var l = runtime.canvasListeners;
    l.clearHold();
    l.canvas.removeEventListener('pointerdown', l.onDown);
    l.canvas.removeEventListener('pointermove', l.onMove);
    l.canvas.removeEventListener('pointerup', l.onUpOrCancel);
    l.canvas.removeEventListener('pointercancel', l.onUpOrCancel);
    runtime.canvasListeners = null;
  }

  // ===========================================================================
  // 9. Inline Picture-Book SVG Artwork (All 20 Daytime Items + Constellation Mini)
  // ===========================================================================

  function buildConstellationMiniSvg(constellation, isGold) {
    var stars = (constellation && constellation.stars) || [];
    var lines = (constellation && constellation.lines) || [];
    if (!stars.length) {
      return '<svg viewBox="0 0 80 80" class="m2-const-svg" aria-hidden="true">' +
        '<circle cx="40" cy="40" r="6" fill="' + (isGold ? '#ffe066' : '#cfe9ff') + '"/>' +
        '</svg>';
    }

    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (var i = 0; i < stars.length; i++) {
      if (stars[i][0] < minX) minX = stars[i][0];
      if (stars[i][0] > maxX) maxX = stars[i][0];
      if (stars[i][1] < minY) minY = stars[i][1];
      if (stars[i][1] > maxY) maxY = stars[i][1];
    }
    var spanX = Math.max(0.2, maxX - minX);
    var spanY = Math.max(0.2, maxY - minY);
    var sc = Math.min(58 / spanX, 58 / spanY);
    var midX = (minX + maxX) * 0.5;
    var midY = (minY + maxY) * 0.5;

    var pts = [];
    for (var p = 0; p < stars.length; p++) {
      pts.push({
        x: 40 + (stars[p][0] - midX) * sc,
        y: 40 + (stars[p][1] - midY) * sc,
        mag: Number.isFinite(stars[p][2]) ? stars[p][2] : 2.5,
      });
    }

    var stroke = isGold ? '#ffd858' : '#9ed9ff';
    var starFill = isGold ? '#fff6bd' : '#ffffff';
    var haloFill = isGold ? 'rgba(255,212,72,0.42)' : 'rgba(148,214,255,0.34)';

    var parts = ['<svg viewBox="0 0 80 80" class="m2-const-svg" aria-hidden="true">'];
    for (var l = 0; l < lines.length; l++) {
      var a = pts[lines[l][0]];
      var b = pts[lines[l][1]];
      if (!a || !b) continue;
      parts.push(
        '<line x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) +
        '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) +
        '" stroke="' + stroke + '" stroke-width="' + (isGold ? '2.4' : '1.9') + '" stroke-linecap="round" opacity="0.88"/>'
      );
    }
    for (var s = 0; s < pts.length; s++) {
      var r = clamp(3.6 - pts[s].mag * 0.45, 1.5, 4.2);
      parts.push('<circle cx="' + pts[s].x.toFixed(1) + '" cy="' + pts[s].y.toFixed(1) + '" r="' + (r * 2.1).toFixed(1) + '" fill="' + haloFill + '"/>');
      parts.push('<circle cx="' + pts[s].x.toFixed(1) + '" cy="' + pts[s].y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + starFill + '"/>');
    }
    parts.push('</svg>');
    return parts.join('');
  }

  function buildDaytimeArtSvg(artKey) {
    var inner = '';
    switch (artKey) {
      case 'lion':
        inner =
          '<circle cx="40" cy="40" r="26" fill="#d97b24"/>' +
          '<circle cx="40" cy="40" r="21" fill="#e8922f" stroke="#c06014" stroke-width="2" stroke-dasharray="6 4"/>' +
          '<circle cx="24" cy="24" r="6" fill="#f7c46c"/><circle cx="56" cy="24" r="6" fill="#f7c46c"/>' +
          '<circle cx="40" cy="41" r="16" fill="#ffd27d"/>' +
          '<circle cx="34" cy="38" r="2.4" fill="#3a210c"/><circle cx="46" cy="38" r="2.4" fill="#3a210c"/>' +
          '<polygon points="37,43 43,43 40,47" fill="#7a3b14"/>' +
          '<path d="M35 49 Q40 53 45 49" fill="none" stroke="#7a3b14" stroke-width="2" stroke-linecap="round"/>';
        break;
      case 'ladle':
        inner =
          '<path d="M16 46 Q42 42 64 26" stroke="#c8925a" stroke-width="5.5" stroke-linecap="round" fill="none"/>' +
          '<path d="M12 44 C12 58 34 58 34 44 Z" fill="#e7bc82" stroke="#b07a42" stroke-width="2"/>' +
          '<ellipse cx="23" cy="44" rx="11" ry="4" fill="#8fdcff"/>' +
          '<circle cx="20" cy="43" r="2" fill="#ffffff" opacity="0.7"/>' +
          '<circle cx="52" cy="20" r="2.4" fill="#fff2a6"/><circle cx="62" cy="16" r="1.8" fill="#fff2a6"/>';
        break;
      case 'cow':
        inner =
          '<ellipse cx="24" cy="30" rx="8" ry="4" transform="rotate(-24 24 30)" fill="#fff8ee" stroke="#4a403a" stroke-width="1.5"/>' +
          '<ellipse cx="56" cy="30" rx="8" ry="4" transform="rotate(24 56 30)" fill="#fff8ee" stroke="#4a403a" stroke-width="1.5"/>' +
          '<path d="M28 24 Q25 14 31 16" stroke="#f0d28b" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
          '<path d="M52 24 Q55 14 49 16" stroke="#f0d28b" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
          '<rect x="22" y="24" width="36" height="36" rx="16" fill="#fff8ee"/>' +
          '<circle cx="30" cy="30" r="7" fill="#3e3a38"/>' +
          '<ellipse cx="40" cy="49" rx="15" ry="10" fill="#ffb8c0"/>' +
          '<circle cx="33" cy="37" r="2.5" fill="#2c2420"/><circle cx="47" cy="37" r="2.5" fill="#2c2420"/>' +
          '<circle cx="35" cy="48" r="2" fill="#a85762"/><circle cx="45" cy="48" r="2" fill="#a85762"/>';
        break;
      case 'crown':
        inner =
          '<path d="M16 54 L20 26 L32 40 L40 20 L48 40 L60 26 L64 54 Z" fill="#ffd952" stroke="#d99a1e" stroke-width="2" stroke-linejoin="round"/>' +
          '<rect x="16" y="52" width="48" height="8" rx="4" fill="#f5b82e"/>' +
          '<circle cx="40" cy="18" r="4" fill="#ff7aa8"/><circle cx="20" cy="24" r="3.5" fill="#7ee0ff"/><circle cx="60" cy="24" r="3.5" fill="#7ee0ff"/>' +
          '<circle cx="40" cy="44" r="4" fill="#ff7aa8"/>';
        break;
      case 'wheat':
        inner =
          '<path d="M20 56 C20 34 60 34 60 56 Z" fill="#f0b55b" stroke="#c7822c" stroke-width="2"/>' +
          '<path d="M30 41 L34 48 M40 39 L43 47 M50 41 L52 48" stroke="#fff0c2" stroke-width="2.5" stroke-linecap="round"/>' +
          '<path d="M24 28 Q32 16 40 22 Q48 14 56 26" stroke="#ffe17d" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="32" cy="20" rx="5" ry="3" transform="rotate(-30 32 20)" fill="#ffe074"/>' +
          '<ellipse cx="48" cy="19" rx="5" ry="3" transform="rotate(30 48 19)" fill="#ffe074"/>';
        break;
      case 'crab':
        inner =
          '<path d="M18 36 C10 24 22 14 28 24 C23 26 23 30 26 32" fill="#ff6654"/>' +
          '<path d="M62 36 C70 24 58 14 52 24 C57 26 57 30 54 32" fill="#ff6654"/>' +
          '<path d="M22 48 L12 56 M24 54 L16 62 M58 48 L68 56 M56 54 L64 62" stroke="#e24d3b" stroke-width="3.2" stroke-linecap="round"/>' +
          '<ellipse cx="40" cy="46" rx="20" ry="14" fill="#ff6e5c"/>' +
          '<line x1="33" y1="34" x2="31" y2="27" stroke="#ff6e5c" stroke-width="3"/>' +
          '<line x1="47" y1="34" x2="49" y2="27" stroke="#ff6e5c" stroke-width="3"/>' +
          '<circle cx="31" cy="26" r="4" fill="#ffffff"/><circle cx="49" cy="26" r="4" fill="#ffffff"/>' +
          '<circle cx="31" cy="26" r="2" fill="#2a1b18"/><circle cx="49" cy="26" r="2" fill="#2a1b18"/>' +
          '<path d="M34 48 Q40 53 46 48" stroke="#7d2219" stroke-width="2" fill="none" stroke-linecap="round"/>';
        break;
      case 'swan':
        inner =
          '<path d="M14 56 Q28 52 40 56 Q52 60 66 56" stroke="#72d2ff" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
          '<path d="M24 52 C22 40 36 38 46 40 C52 30 48 18 55 18 C61 18 62 24 58 26" fill="none" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round"/>' +
          '<ellipse cx="36" cy="48" rx="16" ry="9" fill="#ffffff"/>' +
          '<path d="M26 46 Q35 37 45 45" fill="#e6f5ff"/>' +
          '<polygon points="60,21 67,23 60,26" fill="#ff9f38"/>' +
          '<circle cx="57" cy="22" r="1.7" fill="#243044"/>';
        break;
      case 'harp':
        inner =
          '<path d="M24 62 L24 18 C36 16 44 26 56 26 L44 62 Z" fill="none" stroke="#f5c45e" stroke-width="5" stroke-linejoin="round"/>' +
          '<line x1="30" y1="22" x2="30" y2="60" stroke="#fff3c4" stroke-width="1.6"/>' +
          '<line x1="36" y1="24" x2="36" y2="60" stroke="#fff3c4" stroke-width="1.6"/>' +
          '<line x1="42" y1="27" x2="42" y2="60" stroke="#fff3c4" stroke-width="1.6"/>' +
          '<line x1="48" y1="28" x2="46" y2="54" stroke="#fff3c4" stroke-width="1.6"/>' +
          '<circle cx="58" cy="18" r="3" fill="#9ee6ff"/>';
        break;
      case 'eagle':
        inner =
          '<path d="M10 34 Q26 16 40 36 Q54 16 70 34 Q58 46 40 44 Q22 46 10 34 Z" fill="#8b5d3b"/>' +
          '<circle cx="40" cy="30" r="8" fill="#ffffff"/>' +
          '<polygon points="37,32 43,32 40,39" fill="#ffbe3b"/>' +
          '<circle cx="37" cy="29" r="1.6" fill="#221912"/><circle cx="43" cy="29" r="1.6" fill="#221912"/>' +
          '<path d="M33 44 L40 58 L47 44 Z" fill="#6b4428"/>';
        break;
      case 'teapot':
        inner =
          '<path d="M54 36 C64 36 64 52 54 52" fill="none" stroke="#f5b864" stroke-width="4.5" stroke-linecap="round"/>' +
          '<path d="M26 42 L14 34 L16 30 L28 36" fill="#f5b864"/>' +
          '<ellipse cx="40" cy="46" rx="17" ry="14" fill="#ffcf78" stroke="#d99436" stroke-width="2"/>' +
          '<ellipse cx="40" cy="32" rx="11" ry="4" fill="#f5b864"/>' +
          '<circle cx="40" cy="26" r="4" fill="#ffe8ad"/>' +
          '<path d="M14 25 Q18 18 14 14" stroke="#bfeaff" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
        break;
      case 'chair':
        inner =
          '<rect x="20" y="20" width="40" height="22" rx="6" fill="#c7956d" stroke="#8f5d38" stroke-width="2"/>' +
          '<rect x="16" y="42" width="48" height="9" rx="4" fill="#dfb188" stroke="#8f5d38" stroke-width="2"/>' +
          '<rect x="22" y="51" width="6" height="14" rx="2" fill="#8f5d38"/>' +
          '<rect x="52" y="51" width="6" height="14" rx="2" fill="#8f5d38"/>' +
          '<circle cx="40" cy="31" r="4" fill="#ffe285"/>';
        break;
      case 'bear':
        inner =
          '<circle cx="24" cy="24" r="8" fill="#c78a52"/><circle cx="56" cy="24" r="8" fill="#c78a52"/>' +
          '<circle cx="24" cy="24" r="4" fill="#f0c89c"/><circle cx="56" cy="24" r="4" fill="#f0c89c"/>' +
          '<circle cx="40" cy="42" r="20" fill="#c78a52"/>' +
          '<ellipse cx="40" cy="47" rx="10" ry="8" fill="#f5d5b0"/>' +
          '<circle cx="33" cy="38" r="2.6" fill="#2c1a0e"/><circle cx="47" cy="38" r="2.6" fill="#2c1a0e"/>' +
          '<ellipse cx="40" cy="44" rx="3.8" ry="2.6" fill="#4a2b16"/>' +
          '<path d="M36 49 Q40 53 44 49" stroke="#4a2b16" stroke-width="2" fill="none" stroke-linecap="round"/>';
        break;
      case 'horse':
        inner =
          '<path d="M22 58 L26 30 Q30 16 42 18 L58 28 L54 38 L44 36 L44 58 Z" fill="#d8a26e" stroke="#9e6b3d" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M25 22 Q20 30 22 44" stroke="#6b4226" stroke-width="5" stroke-linecap="round" fill="none"/>' +
          '<polygon points="34,18 38,10 42,18" fill="#d8a26e"/>' +
          '<circle cx="43" cy="26" r="2.3" fill="#2a1a0e"/>' +
          '<path d="M18 34 Q8 22 24 22" fill="#ffffff" opacity="0.85"/>';
        break;
      case 'dress':
        inner =
          '<path d="M32 18 L48 18 L46 34 L34 34 Z" fill="#ff9ed2"/>' +
          '<path d="M34 34 L18 62 Q40 68 62 62 L46 34 Z" fill="#ff7bc4" stroke="#ffd2ec" stroke-width="2"/>' +
          '<rect x="33" y="32" width="14" height="4" rx="2" fill="#ffe27a"/>' +
          '<circle cx="32" cy="48" r="2.2" fill="#fff7cc"/><circle cx="47" cy="52" r="2.4" fill="#fff7cc"/><circle cx="40" cy="43" r="1.8" fill="#fff7cc"/>';
        break;
      case 'fish':
        inner =
          '<polygon points="54,40 68,26 68,54" fill="#5cc8ff"/>' +
          '<ellipse cx="36" cy="40" rx="22" ry="14" fill="#7ee0ff" stroke="#3ba4e0" stroke-width="2"/>' +
          '<path d="M34 26 Q42 16 48 27" fill="#5cc8ff"/>' +
          '<circle cx="25" cy="37" r="3.2" fill="#ffffff"/><circle cx="24.5" cy="37" r="1.8" fill="#18324a"/>' +
          '<path d="M19 43 Q24 46 28 43" stroke="#18324a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
          '<circle cx="12" cy="30" r="2.6" fill="#d6f4ff" opacity="0.8"/><circle cx="9" cy="22" r="1.8" fill="#d6f4ff" opacity="0.7"/>';
        break;
      case 'traffic':
        inner =
          '<rect x="12" y="26" width="56" height="28" rx="12" fill="#2c3a54" stroke="#8eaad6" stroke-width="2"/>' +
          '<circle cx="25" cy="40" r="7" fill="#5ee89b"/>' +
          '<circle cx="40" cy="40" r="7" fill="#ffe166"/>' +
          '<circle cx="55" cy="40" r="7" fill="#ff6b6b"/>' +
          '<rect x="37" y="54" width="6" height="12" fill="#6d7f9e"/>';
        break;
      case 'bus':
        inner =
          '<rect x="12" y="24" width="56" height="32" rx="8" fill="#ffcf4d" stroke="#d9971c" stroke-width="2"/>' +
          '<rect x="18" y="30" width="12" height="11" rx="2.5" fill="#bdf0ff"/>' +
          '<rect x="34" y="30" width="12" height="11" rx="2.5" fill="#bdf0ff"/>' +
          '<rect x="50" y="30" width="12" height="11" rx="2.5" fill="#bdf0ff"/>' +
          '<circle cx="25" cy="57" r="6" fill="#2c3444"/><circle cx="25" cy="57" r="2.5" fill="#cfd8e8"/>' +
          '<circle cx="55" cy="57" r="6" fill="#2c3444"/><circle cx="55" cy="57" r="2.5" fill="#cfd8e8"/>';
        break;
      case 'bull':
        inner =
          '<path d="M24 28 C12 24 12 12 22 14" stroke="#fff1cc" stroke-width="5" stroke-linecap="round" fill="none"/>' +
          '<path d="M56 28 C68 24 68 12 58 14" stroke="#fff1cc" stroke-width="5" stroke-linecap="round" fill="none"/>' +
          '<rect x="22" y="24" width="36" height="34" rx="14" fill="#a86238"/>' +
          '<ellipse cx="40" cy="48" rx="13" ry="8" fill="#e8b896"/>' +
          '<circle cx="33" cy="36" r="2.6" fill="#24130a"/><circle cx="47" cy="36" r="2.6" fill="#24130a"/>' +
          '<circle cx="36" cy="48" r="2" fill="#633318"/><circle cx="44" cy="48" r="2" fill="#633318"/>';
        break;
      case 'dog':
        inner =
          '<ellipse cx="21" cy="40" rx="7" ry="14" transform="rotate(14 21 40)" fill="#b8763e"/>' +
          '<ellipse cx="59" cy="40" rx="7" ry="14" transform="rotate(-14 59 40)" fill="#b8763e"/>' +
          '<circle cx="40" cy="40" r="18" fill="#f0c078"/>' +
          '<circle cx="33" cy="37" r="2.6" fill="#2b1a0e"/><circle cx="47" cy="37" r="2.6" fill="#2b1a0e"/>' +
          '<ellipse cx="40" cy="44" rx="4.2" ry="3" fill="#3a2210"/>' +
          '<path d="M35 50 Q40 54 45 50" stroke="#3a2210" stroke-width="2" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="40" cy="54" rx="3" ry="3.5" fill="#ff8aa2"/>';
        break;
      case 'twins':
        inner =
          '<circle cx="28" cy="34" r="12" fill="#ffe0b8"/>' +
          '<path d="M16 32 C16 18 40 18 40 32" fill="#5e4332"/>' +
          '<circle cx="24" cy="34" r="1.8" fill="#2b1d14"/><circle cx="32" cy="34" r="1.8" fill="#2b1d14"/>' +
          '<path d="M25 39 Q28 42 31 39" stroke="#d46a6a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
          '<path d="M18 58 C18 48 38 48 38 58" fill="#7cd2ff"/>' +
          '<circle cx="52" cy="34" r="12" fill="#ffe0b8"/>' +
          '<path d="M40 32 C40 18 64 18 64 32" fill="#5e4332"/>' +
          '<circle cx="48" cy="34" r="1.8" fill="#2b1d14"/><circle cx="56" cy="34" r="1.8" fill="#2b1d14"/>' +
          '<path d="M49 39 Q52 42 55 39" stroke="#d46a6a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
          '<path d="M42 58 C42 48 62 48 62 58" fill="#ffb86c"/>';
        break;
      default:
        inner = '<circle cx="40" cy="40" r="18" fill="#ffe282"/>';
        break;
    }
    return '<svg viewBox="0 0 80 80" class="m2-day-svg" aria-hidden="true">' + inner + '</svg>';
  }

  // ===========================================================================
  // 10. Scoped Styles & Non-Intrusive HUD Triggers
  // ===========================================================================

  function injectStyles() {
    if (typeof document === 'undefined' || runtime.styleEl) return;
    var style = document.createElement('style');
    style.id = 'm2-missions-styles';
    style.textContent = [
      '/* Missions v2 (Lane 3) Scoped Styles */',
      '#m2-hud-wrap {',
      '  position: fixed;',
      '  top: calc(10px + env(safe-area-inset-top, 0px));',
      '  right: calc(136px + env(safe-area-inset-right, 0px));',
      '  z-index: 14;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  pointer-events: none;',
      '}',
      '.m2-hud-btn {',
      '  pointer-events: auto;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 8px 14px;',
      '  border-radius: 999px;',
      '  border: 1px solid rgba(190, 220, 255, 0.28);',
      '  background: rgba(12, 20, 48, 0.62);',
      '  color: #f7fbff;',
      '  font-family: "Hiragino Maru Gothic ProN", "Yu Maru Gothic", system-ui, sans-serif;',
      '  font-size: 14px;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  backdrop-filter: blur(10px);',
      '  -webkit-backdrop-filter: blur(10px);',
      '  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);',
      '  transition: transform 0.16s ease, border-color 0.2s ease, box-shadow 0.2s ease;',
      '  touch-action: manipulation;',
      '}',
      '.m2-hud-btn:active { transform: scale(0.95); }',
      '.m2-hud-btn.m2-gold-accent {',
      '  border-color: rgba(255, 222, 112, 0.72);',
      '  background: rgba(46, 34, 10, 0.74);',
      '  color: #fff6cf;',
      '  box-shadow: 0 0 18px rgba(255, 214, 92, 0.38), 0 6px 20px rgba(0, 0, 0, 0.32);',
      '  animation: m2PulseGlow 2.2s ease-in-out infinite;',
      '}',
      '.m2-hud-badge {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  padding: 2px 7px;',
      '  border-radius: 999px;',
      '  background: rgba(255, 224, 128, 0.22);',
      '  color: #ffe694;',
      '  font-size: 12px;',
      '  font-weight: 800;',
      '}',
      '@keyframes m2PulseGlow {',
      '  0%, 100% { box-shadow: 0 0 12px rgba(255, 214, 92, 0.32), 0 6px 18px rgba(0, 0, 0, 0.32); }',
      '  50% { box-shadow: 0 0 26px rgba(255, 228, 126, 0.72), 0 6px 18px rgba(0, 0, 0, 0.32); }',
      '}',

      /* Shared Modal Backdrop */
      '.m2-backdrop {',
      '  position: fixed;',
      '  inset: 0;',
      '  z-index: 40;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: calc(14px + env(safe-area-inset-top, 0px)) calc(18px + env(safe-area-inset-right, 0px)) calc(14px + env(safe-area-inset-bottom, 0px)) calc(18px + env(safe-area-inset-left, 0px));',
      '  background: rgba(3, 7, 22, 0.76);',
      '  backdrop-filter: blur(8px);',
      '  -webkit-backdrop-filter: blur(8px);',
      '  opacity: 0;',
      '  pointer-events: none;',
      '  transition: opacity 0.24s ease;',
      '  font-family: "Hiragino Maru Gothic ProN", "Yu Maru Gothic", system-ui, sans-serif;',
      '}',
      '.m2-backdrop.m2-open {',
      '  opacity: 1;',
      '  pointer-events: auto;',
      '}',
      '.m2-sheet {',
      '  position: relative;',
      '  width: min(940px, 96vw);',
      '  max-height: min(640px, 90vh);',
      '  display: flex;',
      '  flex-direction: column;',
      '  border-radius: 28px;',
      '  background: linear-gradient(180deg, rgba(14, 24, 62, 0.96), rgba(8, 14, 38, 0.98));',
      '  border: 1.5px solid rgba(190, 222, 255, 0.34);',
      '  box-shadow: 0 20px 56px rgba(0, 0, 0, 0.62), 0 0 36px rgba(120, 180, 255, 0.16);',
      '  color: #f7fbff;',
      '  overflow: hidden;',
      '  transform: translateY(10px) scale(0.97);',
      '  transition: transform 0.26s cubic-bezier(0.2, 1.25, 0.4, 1);',
      '}',
      '.m2-backdrop.m2-open .m2-sheet {',
      '  transform: translateY(0) scale(1);',
      '}',

      /* Modal Header */
      '.m2-header {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  padding: 12px 18px;',
      '  background: rgba(255, 255, 255, 0.04);',
      '  border-bottom: 1px solid rgba(190, 220, 255, 0.18);',
      '  flex-wrap: wrap;',
      '}',
      '.m2-tabs {',
      '  display: inline-flex;',
      '  gap: 8px;',
      '  background: rgba(5, 10, 28, 0.55);',
      '  padding: 4px;',
      '  border-radius: 999px;',
      '  border: 1px solid rgba(180, 212, 255, 0.2);',
      '}',
      '.m2-tab-btn {',
      '  border: none;',
      '  border-radius: 999px;',
      '  padding: 8px 18px;',
      '  font: inherit;',
      '  font-size: 16px;',
      '  font-weight: 800;',
      '  color: rgba(235, 244, 255, 0.78);',
      '  background: transparent;',
      '  cursor: pointer;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  transition: background 0.18s ease, color 0.18s ease;',
      '}',
      '.m2-tab-btn.m2-active {',
      '  background: linear-gradient(135deg, #ffe792, #ffc442);',
      '  color: #1f1400;',
      '  box-shadow: 0 4px 14px rgba(255, 206, 76, 0.42);',
      '}',
      '.m2-close-btn {',
      '  width: 44px;',
      '  height: 44px;',
      '  border-radius: 50%;',
      '  border: 1.5px solid rgba(210, 232, 255, 0.34);',
      '  background: rgba(255, 255, 255, 0.1);',
      '  color: #ffffff;',
      '  font-size: 22px;',
      '  font-weight: 800;',
      '  cursor: pointer;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '}',
      '.m2-close-btn:active { transform: scale(0.92); }',

      /* Filter Bar & Parent Hold Hint */
      '.m2-subbar {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  padding: 8px 18px;',
      '  border-bottom: 1px solid rgba(190, 220, 255, 0.12);',
      '  flex-wrap: wrap;',
      '}',
      '.m2-filters { display: inline-flex; gap: 6px; flex-wrap: wrap; }',
      '.m2-filter-btn {',
      '  border: 1px solid rgba(190, 220, 255, 0.25);',
      '  border-radius: 999px;',
      '  padding: 5px 12px;',
      '  background: rgba(255, 255, 255, 0.06);',
      '  color: #e6f1ff;',
      '  font: inherit;',
      '  font-size: 13px;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '}',
      '.m2-filter-btn.m2-active {',
      '  background: rgba(130, 214, 255, 0.24);',
      '  border-color: rgba(158, 230, 255, 0.85);',
      '  color: #ffffff;',
      '}',
      '.m2-parent-hint {',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  color: #ffe699;',
      '  background: rgba(255, 216, 98, 0.14);',
      '  border: 1px solid rgba(255, 216, 98, 0.34);',
      '  padding: 5px 12px;',
      '  border-radius: 999px;',
      '}',

      /* Card Grid (iPad Landscape Optimized: 4-5 columns) */
      '.m2-grid {',
      '  flex: 1;',
      '  overflow-y: auto;',
      '  -webkit-overflow-scrolling: touch;',
      '  padding: 14px 18px 20px;',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));',
      '  gap: 12px;',
      '  touch-action: pan-y;',
      '}',
      '.m2-card {',
      '  position: relative;',
      '  overflow: hidden;',
      '  border-radius: 20px;',
      '  padding: 12px 10px 10px;',
      '  background: radial-gradient(circle at 50% 25%, rgba(34, 54, 114, 0.65), rgba(14, 22, 56, 0.86));',
      '  border: 2px solid rgba(176, 214, 255, 0.24);',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  gap: 5px;',
      '  text-align: center;',
      '  cursor: pointer;',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      '  transition: transform 0.16s ease, border-color 0.24s ease, box-shadow 0.24s ease;',
      '}',
      '.m2-card.m2-holding { transform: scale(0.96); border-color: rgba(255, 224, 112, 0.9); }',
      '.m2-card.m2-gold {',
      '  background: radial-gradient(circle at 50% 22%, rgba(112, 84, 18, 0.72), rgba(44, 30, 8, 0.92));',
      '  border-color: rgba(255, 220, 96, 0.92);',
      '  box-shadow: 0 0 22px rgba(255, 212, 76, 0.36), inset 0 0 18px rgba(255, 232, 140, 0.16);',
      '}',
      '.m2-hold-fill {',
      '  position: absolute;',
      '  left: 0; right: 0; bottom: 0;',
      '  height: 0%;',
      '  background: linear-gradient(180deg, rgba(255, 234, 134, 0.42), rgba(255, 198, 56, 0.62));',
      '  pointer-events: none;',
      '  z-index: 0;',
      '}',
      '.m2-card > *:not(.m2-hold-fill) { position: relative; z-index: 1; }',
      '.m2-card-badges {',
      '  width: 100%;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  font-size: 11px;',
      '  min-height: 20px;',
      '}',
      '.m2-pill-tonight {',
      '  background: rgba(94, 194, 255, 0.24);',
      '  border: 1px solid rgba(146, 224, 255, 0.72);',
      '  color: #dff7ff;',
      '  padding: 2px 7px;',
      '  border-radius: 999px;',
      '  font-weight: 800;',
      '}',
      '.m2-pill-gold {',
      '  background: linear-gradient(135deg, #ffe788, #ffbe38);',
      '  color: #241600;',
      '  padding: 2px 8px;',
      '  border-radius: 999px;',
      '  font-weight: 800;',
      '}',
      '.m2-const-svg, .m2-day-svg { width: 76px; height: 76px; display: block; }',
      '.m2-card-title {',
      '  font-size: 15px;',
      '  font-weight: 800;',
      '  color: #ffffff;',
      '  line-height: 1.25;',
      '}',
      '.m2-card.m2-gold .m2-card-title { color: #fff5c4; }',
      '.m2-card-sub {',
      '  font-size: 11px;',
      '  font-weight: 600;',
      '  color: rgba(220, 234, 255, 0.8);',
      '}',
      '.m2-card-date {',
      '  font-size: 11px;',
      '  font-weight: 800;',
      '  color: #ffe388;',
      '}',
      '.m2-undo-btn {',
      '  margin-top: 2px;',
      '  border: 1px solid rgba(255, 255, 255, 0.24);',
      '  background: rgba(0, 0, 0, 0.34);',
      '  color: rgba(255, 240, 200, 0.72);',
      '  font: inherit;',
      '  font-size: 10px;',
      '  padding: 2px 8px;',
      '  border-radius: 999px;',
      '  cursor: pointer;',
      '}',

      /* North Star Experience Modal (Spec 4) */
      '.m2-north-sheet {',
      '  width: min(820px, 94vw);',
      '  max-height: min(600px, 90vh);',
      '}',
      '.m2-north-stage {',
      '  position: relative;',
      '  padding: 14px 18px 18px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  gap: 12px;',
      '}',
      '.m2-scene-box {',
      '  position: relative;',
      '  width: 100%;',
      '  max-width: 740px;',
      '  aspect-ratio: 16 / 9;',
      '  max-height: 54vh;',
      '  border-radius: 22px;',
      '  overflow: hidden;',
      '  background: linear-gradient(180deg, #050b24 0%, #102052 62%, #19305c 100%);',
      '  border: 2px solid rgba(255, 224, 128, 0.42);',
      '  box-shadow: inset 0 0 36px rgba(0, 0, 0, 0.45);',
      '}',
      '.m2-scene-svg { width: 100%; height: 100%; display: block; }',
      '.m2-scene-controls {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 14px;',
      '  flex-wrap: wrap;',
      '}',
      '.m2-big-action {',
      '  border: none;',
      '  border-radius: 999px;',
      '  padding: 13px 28px;',
      '  font: inherit;',
      '  font-size: 19px;',
      '  font-weight: 800;',
      '  color: #1f1400;',
      '  background: linear-gradient(135deg, #fff1a6, #ffca48);',
      '  box-shadow: 0 0 24px rgba(255, 214, 90, 0.52), 0 6px 16px rgba(0, 0, 0, 0.35);',
      '  cursor: pointer;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  transition: transform 0.14s ease;',
      '}',
      '.m2-big-action:active { transform: scale(0.95); }',
      '.m2-north-caption {',
      '  font-size: 16px;',
      '  font-weight: 700;',
      '  color: #fff4cc;',
      '  text-align: center;',
      '  min-height: 24px;',
      '}',
      '.m2-flash {',
      '  position: absolute;',
      '  inset: 0;',
      '  background: #ffffff;',
      '  opacity: 0;',
      '  pointer-events: none;',
      '  transition: opacity 0.38s ease;',
      '}',
      '.m2-flash.m2-pop { opacity: 0.92; transition: none; }',
      '.m2-polaroid {',
      '  position: absolute;',
      '  right: 18px;',
      '  bottom: 16px;',
      '  width: 158px;',
      '  padding: 8px 8px 22px;',
      '  border-radius: 10px;',
      '  background: #fffdf5;',
      '  color: #2c2414;',
      '  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.55);',
      '  transform: rotate(5deg) scale(0.5);',
      '  opacity: 0;',
      '  pointer-events: none;',
      '  transition: transform 0.42s cubic-bezier(0.2, 1.35, 0.4, 1), opacity 0.32s ease;',
      '}',
      '.m2-polaroid.m2-shown {',
      '  transform: rotate(-3deg) scale(1);',
      '  opacity: 1;',
      '}',
      '.m2-polaroid-label {',
      '  margin-top: 4px;',
      '  font-size: 11px;',
      '  font-weight: 800;',
      '  text-align: center;',
      '}',

      /* Toast */
      '#m2-toast {',
      '  position: fixed;',
      '  bottom: calc(20px + env(safe-area-inset-bottom, 0px));',
      '  left: 50%;',
      '  transform: translateX(-50%) translateY(14px);',
      '  z-index: 60;',
      '  pointer-events: none;',
      '  padding: 10px 20px;',
      '  border-radius: 999px;',
      '  background: rgba(24, 34, 74, 0.94);',
      '  border: 1.5px solid rgba(255, 224, 128, 0.65);',
      '  color: #fff6d0;',
      '  font-family: "Hiragino Maru Gothic ProN", "Yu Maru Gothic", system-ui, sans-serif;',
      '  font-size: 15px;',
      '  font-weight: 800;',
      '  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);',
      '  opacity: 0;',
      '  transition: opacity 0.24s ease, transform 0.24s ease;',
      '}',
      '#m2-toast.m2-visible { opacity: 1; transform: translateX(-50%) translateY(0); }',

      '@media (max-width: 720px) {',
      '  #m2-hud-wrap { right: calc(114px + env(safe-area-inset-right, 0px)); }',
      '  .m2-hud-btn { padding: 7px 10px; font-size: 13px; }',
      '  .m2-grid { grid-template-columns: repeat(auto-fill, minmax(134px, 1fr)); }',
      '}',
    ].join('\n');
    document.head.appendChild(style);
    runtime.styleEl = style;
  }

  function showToast(msg, durationMs) {
    if (typeof document === 'undefined') return;
    if (!runtime.toastEl) {
      var el = document.createElement('div');
      el.id = 'm2-toast';
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
      runtime.toastEl = el;
    }
    if (runtime.toastTimer) clearTimeout(runtime.toastTimer);
    runtime.toastEl.textContent = msg;
    runtime.toastEl.classList.add('m2-visible');
    runtime.toastTimer = setTimeout(function () {
      if (runtime.toastEl) runtime.toastEl.classList.remove('m2-visible');
      runtime.toastTimer = null;
    }, durationMs || 2400);
  }

  function createHudButtons() {
    if (typeof document === 'undefined') return null;
    injectStyles();

    var wrap = document.createElement('div');
    wrap.className = 'm2-hud-inline';
    wrap.style.display = 'inline-flex';
    wrap.style.alignItems = 'center';
    wrap.style.gap = '8px';

    var northBtn = document.createElement('button');
    northBtn.type = 'button';
    northBtn.className = 'm2-hud-btn m2-gold-accent';
    northBtn.setAttribute('aria-label', 'ほっきょくせいで きたを しる');
    northBtn.innerHTML = '<span aria-hidden="true">🧭</span><span>きた</span>';
    northBtn.style.display = runtime.polarisUnlocked ? 'inline-flex' : 'none';
    northBtn.addEventListener('click', function () {
      ensureAudioCtx();
      openNorthExperience('home');
    });

    var foundBtn = document.createElement('button');
    foundBtn.type = 'button';
    foundBtn.className = 'm2-hud-btn';
    foundBtn.setAttribute('aria-label', 'ほんもので みつけた ずかん');
    foundBtn.addEventListener('click', function () {
      ensureAudioCtx();
      openFoundModal('night');
    });

    runtime.northBtnEl = northBtn;
    runtime.foundBtnEl = foundBtn;
    wrap.appendChild(northBtn);
    wrap.appendChild(foundBtn);
    syncHudButtons();
    return wrap;
  }

  function mountFloatingHud() {
    if (typeof document === 'undefined' || !runtime.mountHudButton || runtime.hudWrapEl) return;
    var hud = document.createElement('div');
    hud.id = 'm2-hud-wrap';
    var buttons = createHudButtons();
    if (buttons) hud.appendChild(buttons);
    (runtime.container || document.body).appendChild(hud);
    runtime.hudWrapEl = hud;
  }

  function syncHudButtons() {
    var st = getStats();
    if (runtime.foundBtnEl) {
      var totalFound = st.nightFoundCount + st.dayFoundCount;
      runtime.foundBtnEl.innerHTML =
        '<span aria-hidden="true">🔭</span>' +
        '<span>みつけた</span>' +
        '<span class="m2-hud-badge">★' + totalFound + '</span>';
    }
    if (runtime.northBtnEl) {
      runtime.northBtnEl.style.display = runtime.polarisUnlocked ? 'inline-flex' : 'none';
    }
  }

  // ===========================================================================
  // 11. Spec 6 Modal UI: 本物でみつけた（夜＋昼）
  // ===========================================================================

  function ensureFoundModal() {
    if (typeof document === 'undefined') return null;
    if (runtime.foundModalEl) return runtime.foundModalEl;
    injectStyles();

    var backdrop = document.createElement('div');
    backdrop.id = 'm2-found-modal';
    backdrop.className = 'm2-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'ほんもので みつけた');

    backdrop.addEventListener('click', function (ev) {
      if (ev.target === backdrop) closeFoundModal();
    });

    var sheet = document.createElement('div');
    sheet.className = 'm2-sheet';
    backdrop.appendChild(sheet);

    (runtime.container || document.body).appendChild(backdrop);
    runtime.foundModalEl = backdrop;
    return backdrop;
  }

  function renderFoundModalContents() {
    if (!runtime.foundModalEl) return;
    var sheet = runtime.foundModalEl.querySelector('.m2-sheet');
    if (!sheet) return;
    if (!runtime.constellations.length) resolveConstellations();

    var st = getStats();
    var isNight = runtime.foundTab === 'night';
    var store = loadStore();

    // Header
    var headerHtml =
      '<div class="m2-header">' +
        '<div class="m2-tabs" role="tablist">' +
          '<button type="button" class="m2-tab-btn' + (isNight ? ' m2-active' : '') + '" data-m2-tab="night" role="tab">' +
            '<span>🌙</span><span>よるの そら</span><span style="font-size:12px;opacity:0.85;">(' + st.nightFoundCount + '/' + st.totalConstellations + ')</span>' +
          '</button>' +
          '<button type="button" class="m2-tab-btn' + (!isNight ? ' m2-active' : '') + '" data-m2-tab="day" role="tab">' +
            '<span>☀️</span><span>まちで あえるもの</span><span style="font-size:12px;opacity:0.85;">(' + st.dayFoundCount + '/' + st.totalConstellations + ')</span>' +
          '</button>' +
        '</div>' +
        '<button type="button" class="m2-close-btn" data-m2-close="found" aria-label="とじる">✕</button>' +
      '</div>';

    // Subbar (filters + parent long-press guidance)
    var filters = isNight
      ? [
          { key: 'all', label: 'ぜんぶ' },
          { key: 'tonight', label: '🌙 こんや (' + st.tonightVisibleCount + ')' },
          { key: 'spring', label: '🌸 はる' },
          { key: 'summer', label: '🌻 なつ' },
          { key: 'autumn', label: '🍁 あき' },
          { key: 'winter', label: '❄️ ふゆ' },
        ]
      : [
          { key: 'all', label: 'ぜんぶ' },
          { key: 'spring', label: '🌸 はる' },
          { key: 'summer', label: '🌻 なつ' },
          { key: 'autumn', label: '🍁 あき' },
          { key: 'winter', label: '❄️ ふゆ' },
        ];

    if (!isNight && runtime.foundSeasonFilter === 'tonight') {
      runtime.foundSeasonFilter = 'all';
    }

    var filterBtns = filters.map(function (f) {
      var act = runtime.foundSeasonFilter === f.key ? ' m2-active' : '';
      return '<button type="button" class="m2-filter-btn' + act + '" data-m2-filter="' + f.key + '">' + f.label + '</button>';
    }).join('');

    var subbarHtml =
      '<div class="m2-subbar">' +
        '<div class="m2-filters">' + filterBtns + '</div>' +
        '<div class="m2-parent-hint">👆 おやの ながおし（1びょう）で きんいろ きろく</div>' +
      '</div>';

    sheet.innerHTML = headerHtml + subbarHtml + '<div class="m2-grid"></div>';

    // Bind tab/filter/close buttons
    var tabEls = sheet.querySelectorAll('[data-m2-tab]');
    for (var ti = 0; ti < tabEls.length; ti++) {
      tabEls[ti].addEventListener('click', function () {
        runtime.foundTab = this.getAttribute('data-m2-tab');
        renderFoundModalContents();
      });
    }
    var filterEls = sheet.querySelectorAll('[data-m2-filter]');
    for (var fi = 0; fi < filterEls.length; fi++) {
      filterEls[fi].addEventListener('click', function () {
        runtime.foundSeasonFilter = this.getAttribute('data-m2-filter');
        renderFoundModalContents();
      });
    }
    var closeBtn = sheet.querySelector('[data-m2-close="found"]');
    if (closeBtn) closeBtn.addEventListener('click', closeFoundModal);

    // Populate cards
    var grid = sheet.querySelector('.m2-grid');
    var list = runtime.constellations.slice();

    // Sort: Tonight visible first (in night tab), then seasonal order
    list.sort(function (a, b) {
      if (isNight && runtime.foundSeasonFilter === 'all') {
        var av = isVisibleTonight(a.id) ? 1 : 0;
        var bv = isVisibleTonight(b.id) ? 1 : 0;
        if (av !== bv) return bv - av;
      }
      return SEASON_ORDER.indexOf(a.season) - SEASON_ORDER.indexOf(b.season);
    });

    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (runtime.foundSeasonFilter === 'tonight' && !isVisibleTonight(c.id)) continue;
      if (
        runtime.foundSeasonFilter !== 'all' &&
        runtime.foundSeasonFilter !== 'tonight' &&
        c.season !== runtime.foundSeasonFilter
      ) {
        continue;
      }

      var card = document.createElement('div');
      var rec = isNight ? store.night[c.id] : store.day[c.id];
      var isGold = Boolean(rec && rec.date);
      var seasonMeta = SEASON_META[c.season] || SEASON_META.spring;
      card.className = 'm2-card' + (isGold ? ' m2-gold' : '');
      card.setAttribute('role', 'button');

      if (isNight) {
        var tonightInfo = getTonightInfo(c.id);
        var leftBadge = tonightInfo.visible
          ? '<span class="m2-pill-tonight">🌙 こんや</span>'
          : '<span>' + seasonMeta.icon + '</span>';
        var rightBadge = isGold
          ? '<span class="m2-pill-gold">★ みつけた</span>'
          : '<span style="opacity:0.65;">' + (tonightInfo.direction || '') + '</span>';

        card.innerHTML =
          '<div class="m2-hold-fill"></div>' +
          '<div class="m2-card-badges">' + leftBadge + rightBadge + '</div>' +
          buildConstellationMiniSvg(c, isGold) +
          '<div class="m2-card-title">' + escapeHtml(c.hiragana || c.name) + '</div>' +
          (isGold
            ? '<div class="m2-card-date">✨ ' + escapeHtml(formatDateFullJa(rec.date)) + '</div>' +
              '<button type="button" class="m2-undo-btn" data-m2-undo="' + escapeHtml(c.id) + '">とりけす</button>'
            : '<div class="m2-card-sub">' + (tonightInfo.visible ? 'よぞらを みあげてみよう' : seasonMeta.label + 'の せいざ') + '</div>');
      } else {
        var dayItem = DAYTIME_ITEMS[c.id];
        if (!dayItem) continue;
        var dLeft = '<span>' + seasonMeta.icon + ' ' + escapeHtml(c.hiragana || c.name) + '</span>';
        var dRight = isGold
          ? '<span class="m2-pill-gold">★ あえた！</span>'
          : '';

        card.innerHTML =
          '<div class="m2-hold-fill"></div>' +
          '<div class="m2-card-badges">' + dLeft + dRight + '</div>' +
          buildDaytimeArtSvg(dayItem.art) +
          '<div class="m2-card-title">' + escapeHtml(dayItem.title) + '</div>' +
          (isGold
            ? '<div class="m2-card-date">🌟 ' + escapeHtml(formatDateFullJa(rec.date)) + '</div>' +
              '<button type="button" class="m2-undo-btn" data-m2-undo="' + escapeHtml(c.id) + '">とりけす</button>'
            : '<div class="m2-card-sub">📍 ' + escapeHtml(dayItem.place) + '</div>');
      }

      // Bind parent long-press on card
      (function (constellation, cardEl, nightMode) {
        var fillEl = cardEl.querySelector('.m2-hold-fill');
        bindLongPress(
          cardEl,
          {
            onStart: function () {
              cardEl.classList.add('m2-holding');
            },
            onProgress: function (p) {
              if (fillEl) fillEl.style.height = (p * 100).toFixed(1) + '%';
            },
            onCancel: function () {
              cardEl.classList.remove('m2-holding');
              if (fillEl) fillEl.style.height = '0%';
            },
            onTap: function () {
              if (nightMode) {
                var info = getTonightInfo(constellation.id);
                speakText((constellation.hiragana || constellation.name) + '。' + info.label);
                showToast('👆 おやの ながおしで きんいろに なるよ', 1800);
              } else {
                var dItem = DAYTIME_ITEMS[constellation.id];
                if (dItem) speakText(dItem.voice);
                showToast('👆 まちで あえたら ながおし してね', 1800);
              }
            },
            onComplete: function () {
              cardEl.classList.remove('m2-holding');
              if (fillEl) fillEl.style.height = '0%';
              if (nightMode) {
                markNightFound(constellation.id);
                showToast('🌟 ' + (constellation.hiragana || constellation.name) + ' を きんいろに きろく！');
              } else {
                markDayFound(constellation.id);
                var dItem = DAYTIME_ITEMS[constellation.id];
                showToast('☀️ ' + (dItem ? dItem.title : constellation.hiragana) + ' を きろく！');
              }
            },
          },
          { durationMs: DEFAULT_LONG_PRESS_MS, ignoreSelector: '.m2-undo-btn' }
        );

        var undoBtn = cardEl.querySelector('.m2-undo-btn');
        if (undoBtn) {
          undoBtn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            if (nightMode) unmarkNightFound(constellation.id);
            else unmarkDayFound(constellation.id);
            showToast('きろくを もどしたよ', 1500);
          });
        }
      })(c, card, isNight);

      grid.appendChild(card);
    }
  }

  function openFoundModal(tab) {
    if (tab === 'night' || tab === 'day') {
      runtime.foundTab = tab;
    }
    var modal = ensureFoundModal();
    if (!modal) return;
    renderFoundModalContents();
    modal.classList.add('m2-open');
  }

  function closeFoundModal() {
    if (runtime.foundModalEl) {
      runtime.foundModalEl.classList.remove('m2-open');
    }
  }

  function isFoundModalOpen() {
    return Boolean(runtime.foundModalEl && runtime.foundModalEl.classList.contains('m2-open'));
  }

  // ===========================================================================
  // 12. Spec 4 Modal UI: 北斗七星→北極星で「北が分かる」体験（おうち＋しゃしん）
  // ===========================================================================

  function clearNorthTimers() {
    for (var i = 0; i < runtime.northTimers.length; i++) {
      clearTimeout(runtime.northTimers[i]);
    }
    runtime.northTimers = [];
  }

  function ensureNorthModal() {
    if (typeof document === 'undefined') return null;
    if (runtime.northModalEl) return runtime.northModalEl;
    injectStyles();

    var backdrop = document.createElement('div');
    backdrop.id = 'm2-north-modal';
    backdrop.className = 'm2-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'ほっきょくせいで きたを みつけよう');

    backdrop.addEventListener('click', function (ev) {
      if (ev.target === backdrop) closeNorthExperience();
    });

    var sheet = document.createElement('div');
    sheet.className = 'm2-sheet m2-north-sheet';
    backdrop.appendChild(sheet);

    (runtime.container || document.body).appendChild(backdrop);
    runtime.northModalEl = backdrop;
    return backdrop;
  }

  function renderNorthModalContents() {
    if (!runtime.northModalEl) return;
    clearNorthTimers();
    var sheet = runtime.northModalEl.querySelector('.m2-sheet');
    if (!sheet) return;

    var isHome = runtime.northScene !== 'photo';

    sheet.innerHTML =
      '<div class="m2-header">' +
        '<div class="m2-tabs" role="tablist">' +
          '<button type="button" class="m2-tab-btn' + (isHome ? ' m2-active' : '') + '" data-m2-north="home">' +
            '<span>🏠</span><span>おうちへ かえろう</span>' +
          '</button>' +
          '<button type="button" class="m2-tab-btn' + (!isHome ? ' m2-active' : '') + '" data-m2-north="photo">' +
            '<span>📸</span><span>ほしの しゃしん</span>' +
          '</button>' +
        '</div>' +
        '<button type="button" class="m2-close-btn" data-m2-close="north" aria-label="とじる">✕</button>' +
      '</div>' +
      '<div class="m2-north-stage">' +
        '<div class="m2-scene-box" id="m2-north-box"></div>' +
        '<div class="m2-north-caption" id="m2-north-caption"></div>' +
        '<div class="m2-scene-controls" id="m2-north-controls"></div>' +
      '</div>';

    var tabs = sheet.querySelectorAll('[data-m2-north]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        runtime.northScene = this.getAttribute('data-m2-north');
        renderNorthModalContents();
      });
    }
    var closeBtn = sheet.querySelector('[data-m2-close="north"]');
    if (closeBtn) closeBtn.addEventListener('click', closeNorthExperience);

    if (isHome) {
      setupHomeScene(sheet);
    } else {
      setupPhotoScene(sheet);
    }
  }

  // Scene A: 北極星で北が分かり、迷子のこぐまが温かいおうちに帰れる場面
  function setupHomeScene(sheet) {
    var box = sheet.querySelector('#m2-north-box');
    var caption = sheet.querySelector('#m2-north-caption');
    var controls = sheet.querySelector('#m2-north-controls');

    caption.textContent = '⭐ ほっきょくせいを タップして きたを みつけよう！';

    box.innerHTML =
      '<svg viewBox="0 0 640 360" class="m2-scene-svg" aria-label="ほっきょくせいで おうちに かえる え">' +
        '<defs>' +
          '<radialGradient id="m2PolGlow" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#fffce0" stop-opacity="1"/>' +
            '<stop offset="45%" stop-color="#ffd966" stop-opacity="0.55"/>' +
            '<stop offset="100%" stop-color="#ffd966" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<linearGradient id="m2PathGlow" x1="0%" y1="100%" x2="100%" y2="0%">' +
            '<stop offset="0%" stop-color="#ffe78a" stop-opacity="0.2"/>' +
            '<stop offset="100%" stop-color="#fff4b8" stop-opacity="0.88"/>' +
          '</linearGradient>' +
        '</defs>' +

        // Distant stars
        '<g fill="#ffffff" opacity="0.65">' +
          '<circle cx="72" cy="48" r="1.6"/><circle cx="152" cy="84" r="1.2"/><circle cx="230" cy="42" r="1.5"/>' +
          '<circle cx="448" cy="56" r="1.6"/><circle cx="566" cy="78" r="1.8"/><circle cx="510" cy="134" r="1.3"/>' +
          '<circle cx="96" cy="142" r="1.4"/><circle cx="592" cy="162" r="1.5"/>' +
        '</g>' +

        // Big Dipper (lower-left sky, pointing cleanly up-right 5x to Polaris!)
        '<g id="m2-dipper" stroke="#9ce2ff" stroke-width="2.4" stroke-linecap="round" fill="none">' +
          '<polyline points="78,205 112,188 148,186 184,180 202,202 246,192 248,158 184,180"/>' +
        '</g>' +
        '<g fill="#ffffff">' +
          '<circle cx="78" cy="205" r="3.6"/><circle cx="112" cy="188" r="3.4"/><circle cx="148" cy="186" r="3.8"/>' +
          '<circle cx="184" cy="180" r="2.8"/><circle cx="202" cy="202" r="3.2"/>' +
          // Merak (246,192) & Dubhe (248,158) highlighted
          '<circle cx="246" cy="192" r="4.6" fill="#ffe694"/>' +
          '<circle cx="248" cy="158" r="5.0" fill="#ffe694"/>' +
        '</g>' +

        // 5 Stepping light-dots along the 5x line to Polaris (330, 56)
        '<g id="m2-five-steps">' +
          '<line id="m2-step-line" x1="248" y1="158" x2="330" y2="56" stroke="#ffe17a" stroke-width="2.5" stroke-dasharray="5 8" opacity="0.32"/>' +
          '<circle class="m2-step-dot" data-step="0" cx="262" cy="141" r="4.5" fill="#fff2a8" opacity="0.25"/>' +
          '<circle class="m2-step-dot" data-step="1" cx="276" cy="124" r="4.5" fill="#fff2a8" opacity="0.25"/>' +
          '<circle class="m2-step-dot" data-step="2" cx="290" cy="107" r="4.5" fill="#fff2a8" opacity="0.25"/>' +
          '<circle class="m2-step-dot" data-step="3" cx="304" cy="90" r="4.5" fill="#fff2a8" opacity="0.25"/>' +
          '<circle class="m2-step-dot" data-step="4" cx="318" cy="73" r="4.5" fill="#fff2a8" opacity="0.25"/>' +
        '</g>' +

        // Polaris target (clickable right inside the SVG!)
        '<g id="m2-polaris-target" style="cursor:pointer;">' +
          '<circle cx="330" cy="56" r="34" fill="url(#m2PolGlow)" id="m2-pol-halo" opacity="0.65"/>' +
          '<polygon points="330,38 334,52 348,56 334,60 330,74 326,60 312,56 326,52" fill="#fff8cc"/>' +
          '<g id="m2-north-arrow" opacity="0.25">' +
            '<rect x="356" y="42" width="66" height="28" rx="14" fill="rgba(34,26,8,0.84)" stroke="#ffe072" stroke-width="1.8"/>' +
            '<text x="389" y="61" text-anchor="middle" fill="#fff4b8" font-size="15" font-weight="800">↑ きた</text>' +
          '</g>' +
        '</g>' +

        // Snowy/night hills & warm home in the North (under Polaris!)
        '<path d="M0 286 Q150 244 330 256 Q500 266 640 242 L640 360 L0 360 Z" fill="#102042"/>' +
        '<path d="M0 306 Q200 282 400 304 Q540 316 640 296 L640 360 L0 360 Z" fill="#0b1630"/>' +

        // Golden path from cub (156, 314) to home (330, 248) - lights up when north found!
        '<path id="m2-home-path" d="M168 312 Q248 296 318 260" fill="none" stroke="url(#m2PathGlow)" stroke-width="12" stroke-linecap="round" opacity="0.14"/>' +

        // Warm little house directly under Polaris (North!)
        '<g id="m2-house" transform="translate(302, 204)">' +
          '<polygon points="28,0 -2,26 58,26" fill="#d96b4e"/>' +
          '<rect x="6" y="24" width="44" height="32" rx="4" fill="#f2d6a8"/>' +
          '<rect id="m2-window-glow" x="15" y="32" width="14" height="14" rx="3" fill="#ffe678" opacity="0.72"/>' +
          '<rect x="34" y="35" width="11" height="21" rx="2" fill="#8f5432"/>' +
          '<circle cx="22" cy="39" r="22" fill="url(#m2PolGlow)" id="m2-house-aura" opacity="0"/>' +
        '</g>' +

        // Cute lost bear cub (animated smoothly toward house!)
        '<g id="m2-cub" transform="translate(154, 304)" style="transition: transform 1.6s cubic-bezier(0.25, 0.9, 0.35, 1);">' +
          '<circle cx="-10" cy="-22" r="5" fill="#c78a52"/><circle cx="10" cy="-22" r="5" fill="#c78a52"/>' +
          '<circle cx="0" cy="-12" r="13" fill="#c78a52"/>' +
          '<ellipse cx="0" cy="-8" rx="6.5" ry="5" fill="#f5d5b0"/>' +
          '<circle cx="-4.5" cy="-14" r="1.8" fill="#28180c"/><circle cx="4.5" cy="-14" r="1.8" fill="#28180c"/>' +
          '<circle cx="0" cy="-10" r="2" fill="#4a2b16"/>' +
          '<ellipse cx="0" cy="7" rx="11" ry="12" fill="#b87a44"/>' +
          '<text id="m2-cub-mood" x="0" y="-32" text-anchor="middle" fill="#ffe694" font-size="18" font-weight="800">？</text>' +
        '</g>' +

        // Celebration hearts/stars (hidden until arrival)
        '<g id="m2-home-hearts" opacity="0">' +
          '<text x="312" y="194" font-size="22">✨</text>' +
          '<text x="344" y="190" font-size="22">💛</text>' +
          '<text x="366" y="212" font-size="18">⭐</text>' +
        '</g>' +
      '</svg>';

    controls.innerHTML =
      '<button type="button" class="m2-big-action" id="m2-find-north-btn">' +
        '<span>🧭</span><span>きたを みつける！</span>' +
      '</button>';

    var running = false;

    function runFindNorth() {
      if (running) return;
      running = true;
      ensureAudioCtx();
      clearNorthTimers();

      var dots = box.querySelectorAll('.m2-step-dot');
      var line = box.querySelector('#m2-step-line');
      var halo = box.querySelector('#m2-pol-halo');
      var arrow = box.querySelector('#m2-north-arrow');
      var pathEl = box.querySelector('#m2-home-path');
      var cub = box.querySelector('#m2-cub');
      var mood = box.querySelector('#m2-cub-mood');
      var hearts = box.querySelector('#m2-home-hearts');
      var houseAura = box.querySelector('#m2-house-aura');
      var winGlow = box.querySelector('#m2-window-glow');

      // Reset visual state for replay
      if (cub) cub.setAttribute('transform', 'translate(154, 304)');
      if (mood) mood.textContent = '！';
      if (hearts) hearts.setAttribute('opacity', '0');
      if (houseAura) houseAura.setAttribute('opacity', '0');
      if (line) line.setAttribute('opacity', '0.88');
      for (var d = 0; d < dots.length; d++) {
        dots[d].setAttribute('opacity', '0.2');
        dots[d].setAttribute('r', '4.5');
      }

      caption.textContent = '1・2・3・4・5 … のばして いくよ！';

      // Hop 5 bright dots up to Polaris
      for (var s = 0; s < 5; s++) {
        (function (idx) {
          var timer = setTimeout(function () {
            playStepPip(idx);
            if (dots[idx]) {
              dots[idx].setAttribute('opacity', '1');
              dots[idx].setAttribute('r', '6.8');
            }
          }, idx * 210);
          runtime.northTimers.push(timer);
        })(s);
      }

      // Light up Polaris & golden path
      runtime.northTimers.push(setTimeout(function () {
        if (halo) halo.setAttribute('opacity', '1');
        if (arrow) arrow.setAttribute('opacity', '1');
        if (pathEl) pathEl.setAttribute('opacity', '0.92');
        caption.textContent = '🧭 ほっきょくせい！ こっちが きた だよ！';
        if (cub) cub.setAttribute('transform', 'translate(314, 256)');
      }, 1150));

      // Arrive home!
      runtime.northTimers.push(setTimeout(function () {
        playHomeArrival();
        if (mood) mood.textContent = '♪';
        if (hearts) hearts.setAttribute('opacity', '1');
        if (houseAura) houseAura.setAttribute('opacity', '0.9');
        if (winGlow) winGlow.setAttribute('opacity', '1');
        caption.textContent = '🏠 おうちに かえれたね！ ほっきょくせい ありがとう！';
        speakText('ほっきょくせいが きたを おしえてくれたよ！ こぐまちゃん、おうちに かえれたね！');
        recordNorthCompletion('home');
        running = false;
      }, 2750));
    }

    var btn = controls.querySelector('#m2-find-north-btn');
    var polTarget = box.querySelector('#m2-polaris-target');
    if (btn) btn.addEventListener('click', runFindNorth);
    if (polTarget) polTarget.addEventListener('click', runFindNorth);
  }

  // Scene B: 北極星に向けて星の写真（ぐるぐる日周運動）を撮れる場面
  function setupPhotoScene(sheet) {
    var box = sheet.querySelector('#m2-north-box');
    var caption = sheet.querySelector('#m2-north-caption');
    var controls = sheet.querySelector('#m2-north-controls');

    caption.textContent = '📸 ほっきょくせいに カメラを むけて シャッターを おそう！';

    // Build concentric star trail arcs around Polaris (320, 160)
    var arcs = [];
    var radii = [32, 54, 78, 104, 132, 162, 194];
    var colors = ['#fff4b8', '#a8e4ff', '#ffd6a6', '#d8f0ff', '#ffe8a8', '#b8d8ff', '#fff0c8'];
    for (var i = 0; i < radii.length; i++) {
      var r = radii[i];
      var col = colors[i % colors.length];
      arcs.push(
        '<circle class="m2-trail-arc" cx="320" cy="158" r="' + r + '" fill="none" stroke="' + col + '" ' +
        'stroke-width="' + (i % 2 === 0 ? '2.4' : '1.7') + '" stroke-linecap="round" ' +
        'stroke-dasharray="' + Math.round(r * 1.15) + ' ' + Math.round(r * 0.95) + '" ' +
        'transform="rotate(' + (i * 47) + ' 320 158)" opacity="0"/>'
      );
    }

    box.innerHTML =
      '<svg viewBox="0 0 640 360" class="m2-scene-svg" aria-label="ほっきょくせいの しゃしんを とる カメラ">' +
        '<defs>' +
          '<radialGradient id="m2CamGlow" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#fffbe0" stop-opacity="1"/>' +
            '<stop offset="50%" stop-color="#ffd866" stop-opacity="0.48"/>' +
            '<stop offset="100%" stop-color="#ffd866" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +

        // Circular star trails (reveal smoothly when photo is taken!)
        '<g id="m2-trails-group" style="transition: opacity 0.9s ease;">' + arcs.join('') + '</g>' +

        // Static stars around Polaris before shutter
        '<g id="m2-cam-stars" fill="#ffffff">' +
          '<circle cx="290" cy="144" r="2.2"/><circle cx="364" cy="128" r="2.5"/><circle cx="256" cy="192" r="2.0"/>' +
          '<circle cx="394" cy="198" r="2.6"/><circle cx="222" cy="126" r="2.3"/><circle cx="436" cy="112" r="2.4"/>' +
          '<circle cx="192" cy="214" r="2.0"/><circle cx="468" cy="222" r="2.2"/><circle cx="326" cy="64" r="2.5"/>' +
        '</g>' +

        // Unmoving Polaris dead center in viewfinder
        '<circle cx="320" cy="158" r="26" fill="url(#m2CamGlow)"/>' +
        '<polygon points="320,143 324,154 335,158 324,162 320,173 316,162 305,158 316,154" fill="#fffbe0"/>' +

        // Subtle mountain silhouettes at bottom
        '<path d="M0 322 L110 278 L210 314 L340 286 L470 318 L575 276 L640 308 L640 360 L0 360 Z" fill="#091128"/>' +

        // Camera viewfinder brackets
        '<g stroke="rgba(255,240,180,0.72)" stroke-width="3" fill="none" stroke-linecap="round">' +
          '<path d="M44 62 L44 36 L74 36"/>' +
          '<path d="M596 62 L596 36 L566 36"/>' +
          '<path d="M44 298 L44 324 L74 324"/>' +
          '<path d="M596 298 L596 324 L566 324"/>' +
          '<circle cx="320" cy="158" r="42" stroke-dasharray="6 6" opacity="0.55"/>' +
        '</g>' +
        '<text x="320" y="34" text-anchor="middle" fill="#ffe99c" font-size="14" font-weight="800">🧭 きた（ほっきょくせい）</text>' +
      '</svg>' +
      '<div class="m2-flash" id="m2-cam-flash"></div>' +
      '<div class="m2-polaroid" id="m2-polaroid">' +
        '<svg viewBox="0 0 120 96" style="width:100%;display:block;border-radius:6px;background:#070e28;">' +
          '<circle cx="60" cy="46" r="14" fill="none" stroke="#a8e4ff" stroke-width="1.6" stroke-dasharray="20 14"/>' +
          '<circle cx="60" cy="46" r="24" fill="none" stroke="#ffe599" stroke-width="1.6" stroke-dasharray="32 18"/>' +
          '<circle cx="60" cy="46" r="35" fill="none" stroke="#c8e6ff" stroke-width="1.4" stroke-dasharray="44 24"/>' +
          '<circle cx="60" cy="46" r="3.4" fill="#fff8c8"/>' +
          '<path d="M0 84 L32 72 L64 82 L94 70 L120 82 L120 96 L0 96 Z" fill="#050816"/>' +
        '</svg>' +
        '<div class="m2-polaroid-label">✨ ぐるぐる ほしの しゃしん</div>' +
      '</div>';

    controls.innerHTML =
      '<button type="button" class="m2-big-action" id="m2-shutter-btn">' +
        '<span>📸</span><span>パシャ！ とる</span>' +
      '</button>';

    var btn = controls.querySelector('#m2-shutter-btn');
    if (btn) {
      btn.addEventListener('click', function () {
        ensureAudioCtx();
        clearNorthTimers();
        playShutterSound();

        var flash = box.querySelector('#m2-cam-flash');
        var polaroid = box.querySelector('#m2-polaroid');
        var trailCircles = box.querySelectorAll('.m2-trail-arc');

        if (flash) {
          flash.classList.add('m2-pop');
          runtime.northTimers.push(setTimeout(function () {
            flash.classList.remove('m2-pop');
          }, 50));
        }

        for (var t = 0; t < trailCircles.length; t++) {
          trailCircles[t].setAttribute('opacity', '0.88');
        }

        runtime.northTimers.push(setTimeout(function () {
          if (polaroid) polaroid.classList.add('m2-shown');
          caption.textContent = '✨ パシャ！ ほっきょくせいは うごかないから、ほしが まるく うつったよ！';
          speakText('パシャ！ ほっきょくせいは いつも きたで うごかないから、まわりの ほしが まるく うつったよ！');
          recordNorthCompletion('photo');
        }, 280));
      });
    }
  }

  function openNorthExperience(sceneMode) {
    if (sceneMode === 'home' || sceneMode === 'photo') {
      runtime.northScene = sceneMode;
    } else {
      runtime.northScene = 'home';
    }
    var modal = ensureNorthModal();
    if (!modal) return;
    renderNorthModalContents();
    modal.classList.add('m2-open');
  }

  function closeNorthExperience() {
    clearNorthTimers();
    if (runtime.northModalEl) {
      runtime.northModalEl.classList.remove('m2-open');
    }
  }

  function isNorthExperienceOpen() {
    return Boolean(runtime.northModalEl && runtime.northModalEl.classList.contains('m2-open'));
  }

  function refreshUI() {
    syncHudButtons();
    if (isFoundModalOpen()) {
      renderFoundModalContents();
    }
  }

  // ===========================================================================
  // 13. Stage Lifecycle Hooks & Initialization
  // ===========================================================================

  function onStageLoad(season, targets, options) {
    runtime.currentSeason = SEASON_META[season] ? season : 'spring';
    runtime.activeWayfinders = [];
    runtime.polarisUnlocked = false;
    runtime.polarisUnlockTime = 0;
    runtime.lastPolarisPos = null;
    runtime.canvasHold = null;
    syncHudButtons();
  }

  function onConstellationPlaced(id, context) {
    var cid = canonicalId(id);
    if (!cid) return [];
    var now = performance.now();
    var routes = WAYFINDERS[cid] || [];
    var activated = [];

    for (var i = 0; i < routes.length; i++) {
      var route = routes[i];
      var exists = false;
      for (var j = 0; j < runtime.activeWayfinders.length; j++) {
        if (runtime.activeWayfinders[j].route.id === route.id) {
          exists = true;
          break;
        }
      }
      if (!exists) {
        runtime.activeWayfinders.push({
          route: route,
          sourceId: cid,
          startTime: now,
        });
        activated.push(route);
      }

      if (route.triggersNorth) {
        runtime.polarisUnlocked = true;
        runtime.polarisUnlockTime = now;
      }
    }

    if (activated.length > 0) {
      playWayfinderSparkle();
    }

    if (runtime.polarisUnlocked && (cid === 'big_dipper' || cid === 'cassiopeia' || cid === 'ursa_minor')) {
      syncHudButtons();
      showToast('🧭 きたの ほっきょくせいが みつかったよ！', 2800);
    }

    return activated;
  }

  function onStageClear(season, context) {
    // Keep wayfinders & Polaris accessible after stage clear so child can explore freely
    syncHudButtons();
  }

  function init(options) {
    var opts = options || {};
    if (opts.date) runtime.dateOverride = getNowDate(opts.date);
    if (typeof opts.speak === 'function') runtime.customSpeak = opts.speak;
    if (typeof opts.onFoundChange === 'function') runtime.onFoundChange = opts.onFoundChange;
    if (typeof opts.onNorthComplete === 'function') runtime.onNorthComplete = opts.onNorthComplete;
    if (opts.container) runtime.container = opts.container;
    if (typeof opts.mountHudButton === 'boolean') runtime.mountHudButton = opts.mountHudButton;

    resolveConstellations(opts.constellations);
    loadStore();

    if (typeof document !== 'undefined') {
      injectStyles();
      if (runtime.mountHudButton) {
        mountFloatingHud();
      }
    }

    runtime.initialized = true;
    return Missions;
  }

  function destroy() {
    clearNorthTimers();
    detachCanvasLongPress();
    if (runtime.toastTimer) {
      clearTimeout(runtime.toastTimer);
      runtime.toastTimer = null;
    }
    var nodes = [
      runtime.hudWrapEl,
      runtime.foundModalEl,
      runtime.northModalEl,
      runtime.toastEl,
      runtime.styleEl,
    ];
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i] && nodes[i].parentNode) {
        nodes[i].parentNode.removeChild(nodes[i]);
      }
    }
    runtime.hudWrapEl = null;
    runtime.foundBtnEl = null;
    runtime.northBtnEl = null;
    runtime.foundModalEl = null;
    runtime.northModalEl = null;
    runtime.toastEl = null;
    runtime.styleEl = null;
    runtime.activeWayfinders = [];
    runtime.polarisUnlocked = false;
    runtime.initialized = false;
  }

  // ===========================================================================
  // 14. Public API Export (window.Missions)
  // ===========================================================================

  var Missions = {
    version: VERSION,

    // Lifecycle
    init: init,
    destroy: destroy,
    setDate: function (date) {
      runtime.dateOverride = date ? getNowDate(date) : null;
      refreshUI();
    },

    // Stage & puzzle hooks
    onStageLoad: onStageLoad,
    onConstellationPlaced: onConstellationPlaced,
    onStageClear: onStageClear,

    // Canvas drawing & interaction hooks
    renderWayfinders: renderWayfinders,
    renderFoundBadges: renderFoundBadges,
    renderOverlay: renderOverlay,
    hitTestPolaris: hitTestPolaris,
    handleCanvasTap: handleCanvasTap,
    attachCanvasLongPress: attachCanvasLongPress,
    getPolarisPosition: getPolarisPosition,

    // Spec 4: Wayfinders & Polaris North Experience
    WAYFINDERS: WAYFINDERS,
    getWayfinders: function (constellationId) {
      var cid = canonicalId(constellationId);
      return WAYFINDERS[cid] ? WAYFINDERS[cid].slice() : [];
    },
    getActiveWayfinders: function () {
      return runtime.activeWayfinders.map(function (e) {
        return { sourceId: e.sourceId, route: e.route, startTime: e.startTime };
      });
    },
    openNorthExperience: openNorthExperience,
    closeNorthExperience: closeNorthExperience,
    isNorthExperienceOpen: isNorthExperienceOpen,

    // Spec 6 (Night): Tonight Visibility & Real-Sky Gold Records
    VISIBILITY_MONTHS: VISIBILITY_MONTHS,
    isVisibleTonight: isVisibleTonight,
    getTonightVisibleIds: getTonightVisibleIds,
    getTonightInfo: getTonightInfo,
    isNightFound: isNightFound,
    getNightRecord: getNightRecord,
    getAllNightRecords: getAllNightRecords,
    markNightFound: markNightFound,
    unmarkNightFound: unmarkNightFound,

    // Spec 6 (Day): Town "まちで会えるもの" List & Records
    DAYTIME_ITEMS: DAYTIME_ITEMS,
    getDaytimeItem: getDaytimeItem,
    getAllDaytimeItems: getAllDaytimeItems,
    isDayFound: isDayFound,
    getDayRecord: getDayRecord,
    getAllDayRecords: getAllDayRecords,
    markDayFound: markDayFound,
    unmarkDayFound: unmarkDayFound,

    // Spec 6 UI & HUD helpers
    openFoundModal: openFoundModal,
    closeFoundModal: closeFoundModal,
    isFoundModalOpen: isFoundModalOpen,
    createHudButtons: createHudButtons,

    // Long-press utility
    bindLongPress: bindLongPress,

    // Persistence & Inspection
    getStats: getStats,
    getStorageKey: function () { return STORAGE_KEY; },
    exportRecords: function () { return JSON.parse(JSON.stringify(loadStore())); },
    resetRecords: function (confirmToken) {
      if (confirmToken !== 'RESET_MISSIONS') return false;
      saveStore(createEmptyStore());
      refreshUI();
      return true;
    },
  };

  if (typeof global !== 'undefined') {
    global.Missions = Missions;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Missions;
  }
})(typeof window !== 'undefined' ? window : globalThis);
