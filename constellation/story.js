/**
 * v2/lanes/story.js — 星座型はめゲーム v2 レーン4: 物語 (紙芝居 + 無言劇)
 *
 * 仕様7:
 *   1) 1日1話の紙芝居 (本物の空で確かめられる話だけ: オリオンとさそり / 七夕 /
 *      カシオペヤとおおぐま / 春の大曲線 / 冬の三つ星 / 秋の四辺形と銀河 / 夏のやかん)
 *      絵中心・文字最小・声つき・iPad横画面対応・localStorage保存
 *   2) はめた時の星座絵の短い無言劇 (全20星座それぞれの短いアニメーション)
 *
 * Public API (window.Story):
 *   Story.init(options)
 *   Story.destroy()
 *   Story.getStories()
 *   Story.getTodayStory(date)
 *   Story.getSeasonStory(season)
 *   Story.hasNewToday()
 *   Story.getHistory()
 *   Story.open(storyIdOrOptions)
 *   Story.openToday(options)
 *   Story.close()
 *   Story.isOpen()
 *   Story.nextPage()
 *   Story.prevPage()
 *   Story.replayVoice()
 *   Story.playMime(constellationOrId, targetBounds, options)
 *   Story.drawMime(ctx, now)
 *   Story.hasActiveMime()
 *   Story.stopMimes()
 *   Story.mountButton(parentEl, options)
 *   Story.updateButtonBadge()
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'constellation_v2_story_v1';
  var STYLE_ID = 'constellation-v2-story-styles';

  // =========================================================================
  // 1. Minimal Fallback Star Patterns (used only if window.CONSTELLATIONS absent)
  // =========================================================================
  var FALLBACK_PATTERNS = {
    orion: {
      stars: [
        [0.274, 0.174, 0.5], [0.608, 0.222, 1.64], [0.532, 0.519, 2.23],
        [0.484, 0.559, 1.69], [0.434, 0.592, 1.77], [0.356, 0.94, 2.09],
        [0.726, 0.874, 0.12], [0.496, 0.06, 3.33]
      ],
      lines: [[7, 0], [7, 1], [0, 1], [0, 4], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6]]
    },
    scorpius: {
      stars: [
        [0.887, 0.06, 2.62], [0.921, 0.173, 2.32], [0.919, 0.308, 2.89],
        [0.731, 0.274, 2.89], [0.66, 0.303, 0.96], [0.604, 0.368, 2.82],
        [0.489, 0.591, 2.29], [0.477, 0.73, 3.04], [0.46, 0.891, 3.62],
        [0.341, 0.93, 3.33], [0.166, 0.94, 1.87], [0.079, 0.843, 3.03],
        [0.168, 0.715, 1.63], [0.189, 0.72, 2.69]
      ],
      lines: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]]
    },
    lyra: {
      stars: [
        [0.781, 0.168, 0.03], [0.598, 0.06, 4.67], [0.59, 0.321, 4.36],
        [0.346, 0.41, 4.3], [0.219, 0.94, 3.24], [0.454, 0.858, 3.45]
      ],
      lines: [[0, 1], [1, 2], [0, 2], [2, 3], [3, 4], [4, 5], [5, 2]]
    },
    aquila: {
      stars: [
        [0.362, 0.3, 0.76], [0.413, 0.219, 2.72], [0.309, 0.413, 3.71],
        [0.879, 0.06, 2.99], [0.651, 0.565, 3.36], [0.88, 0.94, 3.44],
        [0.12, 0.748, 3.23], [0.34, 0.662, 3.87]
      ],
      lines: [[1, 0], [0, 2], [0, 4], [4, 3], [1, 3], [4, 7], [7, 6], [2, 6], [4, 5]]
    },
    cygnus: {
      stars: [
        [0.376, 0.317, 1.25], [0.498, 0.506, 2.2], [0.916, 0.94, 3.08],
        [0.312, 0.727, 2.46], [0.084, 0.846, 3.2], [0.74, 0.318, 2.87], [0.806, 0.06, 3.77]
      ],
      lines: [[0, 1], [1, 2], [1, 3], [3, 4], [1, 5], [5, 6]]
    },
    big_dipper: {
      stars: [
        [0.875, 0.289, 1.79], [0.94, 0.47, 2.37], [0.699, 0.616, 2.44],
        [0.583, 0.506, 3.31], [0.395, 0.537, 1.77], [0.24, 0.548, 2.27], [0.06, 0.711, 1.86]
      ],
      lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]]
    },
    cassiopeia: {
      stars: [
        [0.94, 0.348, 2.27], [0.813, 0.652, 2.23], [0.551, 0.482, 2.47],
        [0.349, 0.614, 2.68], [0.06, 0.47, 3.38]
      ],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4]]
    },
    ursa_minor: {
      stars: [
        [0.06, 0.371, 1.98], [0.217, 0.476, 4.36], [0.422, 0.556, 4.23],
        [0.651, 0.514, 4.32], [0.713, 0.629, 4.95], [0.94, 0.5, 3.05], [0.84, 0.388, 2.08]
      ],
      lines: [[0, 1], [1, 2], [2, 3], [3, 6], [6, 5], [5, 4], [4, 3]]
    },
    bootes: {
      stars: [
        [0.63, 0.755, -0.05], [0.796, 0.774, 2.68], [0.502, 0.395, 3.58],
        [0.498, 0.136, 3.03], [0.31, 0.06, 3.5], [0.204, 0.287, 3.47],
        [0.408, 0.501, 2.37], [0.431, 0.94, 3.78]
      ],
      lines: [[1, 0], [0, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [0, 7]]
    },
    virgo: {
      stars: [
        [0.369, 0.762, 0.97], [0.313, 0.512, 3.37], [0.542, 0.418, 3.38],
        [0.504, 0.238, 2.83], [0.625, 0.532, 2.74], [0.755, 0.514, 3.89],
        [0.94, 0.454, 3.61], [0.458, 0.628, 4.38], [0.15, 0.461, 4.26], [0.06, 0.645, 4.08]
      ],
      lines: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [4, 7], [7, 0], [1, 8], [0, 9]]
    },
    taurus: {
      stars: [
        [0.611, 0.667, 0.86], [0.677, 0.69, 3.4], [0.758, 0.698, 3.65],
        [0.728, 0.626, 3.76], [0.676, 0.566, 3.53], [0.183, 0.188, 1.65],
        [0.06, 0.468, 3.0], [0.94, 0.812, 3.47]
      ],
      lines: [[5, 4], [4, 3], [3, 2], [2, 1], [1, 0], [0, 6], [2, 7]]
    },
    canis_major: {
      stars: [
        [0.581, 0.288, -1.46], [0.837, 0.354, 1.98], [0.366, 0.236, 4.12],
        [0.477, 0.06, 4.08], [0.325, 0.753, 1.84], [0.431, 0.875, 1.5],
        [0.833, 0.94, 3.02], [0.163, 0.901, 2.45], [0.381, 0.629, 3.02]
      ],
      lines: [[3, 0], [3, 2], [2, 0], [0, 1], [0, 8], [8, 4], [4, 5], [4, 7], [5, 6]]
    },
    pegasus: {
      stars: [
        [0.46, 0.572, 2.49], [0.469, 0.27, 2.42], [0.06, 0.553, 2.83],
        [0.126, 0.216, 2.06], [0.593, 0.674, 3.4], [0.785, 0.784, 3.53],
        [0.94, 0.686, 2.39], [0.575, 0.218, 2.94], [0.541, 0.352, 3.48]
      ],
      lines: [[0, 1], [1, 3], [3, 2], [2, 0], [0, 4], [4, 5], [5, 6], [1, 7], [1, 8]]
    },
    andromeda: {
      stars: [
        [0.94, 0.769, 2.06], [0.677, 0.718, 3.27], [0.437, 0.536, 2.05],
        [0.06, 0.231, 2.1], [0.537, 0.43, 3.87], [0.588, 0.332, 4.53], [0.692, 0.608, 4.36]
      ],
      lines: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [0, 6], [6, 4]]
    },
    piscis_austrinus: {
      stars: [
        [0.06, 0.475, 1.16], [0.266, 0.319, 4.17], [0.092, 0.639, 4.21],
        [0.135, 0.656, 4.46], [0.384, 0.617, 4.29], [0.94, 0.681, 4.35],
        [0.919, 0.557, 5.02], [0.659, 0.658, 4.5]
      ],
      lines: [[0, 1], [1, 6], [6, 5], [5, 7], [7, 4], [4, 3], [3, 2], [2, 0]]
    },
    sagittarius: {
      stars: [
        [0.725, 0.497, 2.7], [0.67, 0.796, 1.85], [0.632, 0.204, 2.81],
        [0.94, 0.548, 2.99], [0.37, 0.306, 3.17], [0.227, 0.264, 2.05],
        [0.06, 0.362, 3.32], [0.131, 0.504, 2.6]
      ],
      lines: [[3, 0], [3, 1], [0, 1], [0, 2], [2, 4], [4, 0], [4, 5], [5, 6], [6, 7], [7, 4], [7, 1]]
    }
  };

  function getConstellationData(id) {
    var list = (config.getConstellations && config.getConstellations()) || global.CONSTELLATIONS;
    if (Array.isArray(list)) {
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].id === id) return list[i];
      }
    }
    return FALLBACK_PATTERNS[id] || null;
  }

  // =========================================================================
  // 2. Real-Sky Verifiable Kamishibai Stories (1日1話・全7話)
  // =========================================================================
  var STORIES = [
    {
      id: 'orion_scorpius',
      title: 'おりおん と さそり',
      icon: '🦂',
      seasons: ['winter', 'summer'],
      constellationIds: ['orion', 'scorpius'],
      skyTip: 'ふゆは おりおん、なつは さそり。ほんとうの そらでも いっしょに でないよ！',
      pages: [
        {
          scene: 'orion_winter',
          caption: 'ふゆの そらの おりおんざ',
          voice: 'ふゆの よぞらで、おおきな おりおんざが きらきら ひかっているよ。まんなかの みっつの ほしが めじるしだね。'
        },
        {
          scene: 'scorpius_rises',
          caption: 'ひがしから さそりが やってきた！',
          voice: 'そこへ、ひがしの そらから あかい めの さそりざが、しっぽを あげて のぼってきたよ。'
        },
        {
          scene: 'orion_runs',
          caption: 'おりおんは にしへ にげちゃった',
          voice: 'さそりが にがてな おりおんは、にしのおやまへ すーっと しずんで にげちゃった！'
        },
        {
          scene: 'orion_scorpius_real',
          caption: 'ふたりは ぜったい あわないよ',
          voice: 'ほんとうの そらでも、ふゆは おりおん、なつは さそり。ふたりが いっしょに でることは ないんだよ。そとで たしかめてみてね。'
        }
      ]
    },
    {
      id: 'tanabata',
      title: 'たなばた の ほし',
      icon: '🎋',
      seasons: ['summer'],
      constellationIds: ['lyra', 'aquila', 'cygnus'],
      skyTip: 'あまのがわを はさんで べが と あるたいる。なつの だいさんかくを さがそう！',
      pages: [
        {
          scene: 'tanabata_river',
          caption: 'ほしの かわ「あまのがわ」',
          voice: 'なつの よぞらの まんなかを、しろく きらめく ほしの かわ、あまのがわが ながれているよ。'
        },
        {
          scene: 'tanabata_pair',
          caption: 'おりひめ と ひこぼし',
          voice: 'かわの むこうに ことざの べが、おりひめぼし。こちらに わしざの あるたいる、ひこぼしぼしが むかいあっているよ。'
        },
        {
          scene: 'tanabata_swan',
          caption: 'はくちょうが はしに なるよ',
          voice: 'あまのがわの うえを、おおきな つばさの はくちょうざが ふわっと とんで、ほしの はしに なってくれるんだって。'
        },
        {
          scene: 'tanabata_triangle',
          caption: 'なつの だいさんかく！',
          voice: 'べが、あるたいる、でねぶの みっつを むすぶと、なつの だいさんかく！ ほんとうの なつの そらで みつけてみよう。'
        }
      ]
    },
    {
      id: 'cassiopeia_dipper',
      title: 'きたの そらの しーそー',
      icon: '🧭',
      seasons: ['spring', 'autumn'],
      constellationIds: ['big_dipper', 'cassiopeia', 'ursa_minor'],
      skyTip: 'ほくとしちせい と かしおぺやは、ほっきょくせいの りょうがわで しーそーしてるよ！',
      pages: [
        {
          scene: 'north_polaris',
          caption: 'うごかない ほっきょくせい',
          voice: 'きたの そらには、よるが すすんでも ほとんど うごかない、ほっきょくせい という ほしが あるよ。'
        },
        {
          scene: 'north_dipper_up',
          caption: 'はるは ほくとしちせいが うえ！',
          voice: 'はるの よるは、おおぐまざの ほくとしちせいが たかい ところに あるよ。ひしゃくの さきを のばすと、ほっきょくせいに あたるよ。'
        },
        {
          scene: 'north_cass_up',
          caption: 'あきは かしおぺやが うえ！',
          voice: 'あきの よるは、だぶりゅーの かたちの かしおぺやざが たかい ところに のぼるよ。こっちからも ほっきょくせいが わかるんだ。'
        },
        {
          scene: 'north_seesaw',
          caption: 'ぐるぐる まわる ほしの しーそー',
          voice: 'ほっきょくせいを まんなかにして、ふたつは しーそーみたいに まわるよ。こんやは どっちが うえか、きたの そらを みてみよう。'
        }
      ]
    },
    {
      id: 'spring_curve',
      title: 'はるの おおきな かーぶ',
      icon: '🌸',
      seasons: ['spring'],
      constellationIds: ['big_dipper', 'bootes', 'virgo'],
      skyTip: 'ほくとしちせいの もちてを びゅーんと のばすと、あーくとぅるす と すぴか！',
      pages: [
        {
          scene: 'spring_handle',
          caption: 'ひしゃくの もちては まがってる',
          voice: 'はるの そらで ほくとしちせいを みつけたら、もちての みっつの ほしを みてみよう。やさしく かーぶ しているよ。'
        },
        {
          scene: 'spring_arcturus',
          caption: 'オレンジの あーくとぅるす！',
          voice: 'その かーぶを そのまま びゅーんと のばすと、オレンジいろの あかるい ほし、うしかいざの あーくとぅるすに とうちゃく！'
        },
        {
          scene: 'spring_spica',
          caption: 'しろく あおい すぴか！',
          voice: 'もっと びゅーんと のばしていくと、こんどは しろく あおく ひかる、おとめざの すぴかに つくよ。'
        },
        {
          scene: 'spring_full_curve',
          caption: 'ゆびで なぞれる はるの かーぶ',
          voice: 'これが はるの だいきょくせん。ほんとうの はるの そらで、ゆびで びゅーんと なぞってみてね。'
        }
      ]
    },
    {
      id: 'winter_chase',
      title: 'みつぼしの やじるし',
      icon: '❄️',
      seasons: ['winter'],
      constellationIds: ['orion', 'taurus', 'canis_major'],
      skyTip: 'おりおんの みつぼしを のばすと、おうしの あかいめ と いちばん あかるい しりうす！',
      pages: [
        {
          scene: 'winter_belt',
          caption: 'まっすぐ ならぶ みつぼし',
          voice: 'ふゆの そらの おりおんざ。まんなかの みっつの ほしは、まっすぐな やじるしに なるんだよ。'
        },
        {
          scene: 'winter_aldebaran',
          caption: 'みぎうえに おうしの あかいめ',
          voice: 'みつぼしを みぎうえへ すーっと のばすと、オレンジに ひかる あるでばらん。おうしざの あかい め だよ。'
        },
        {
          scene: 'winter_sirius',
          caption: 'ひだりしたに いちばんの ほし',
          voice: 'こんどは ひだりしたへ のばすと、よぞらで いちばん まぶしい しりうす！ おおいぬざが おりおんに ついてきているよ。'
        },
        {
          scene: 'winter_lineup',
          caption: 'ふゆの そらの だいぼうけん',
          voice: 'みつぼしから みぎうえと ひだりした。ふゆの きんとした よるに、ほんとうの そらで たどってみよう。'
        }
      ]
    },
    {
      id: 'autumn_square_galaxy',
      title: 'ぺがすすの まど と ぎんが',
      icon: '🍁',
      seasons: ['autumn'],
      constellationIds: ['pegasus', 'andromeda', 'piscis_austrinus'],
      skyTip: 'あきの しかくから あんどろめだへ たどると、とおい ぎんがの ばしょが わかるよ！',
      pages: [
        {
          scene: 'autumn_square',
          caption: 'あきの そらの おおきな まど',
          voice: 'あきの よぞらを みあげると、よっつの ほしが おおきな しかくを つくっているよ。ぺがすすざの そらの まど みたいだね。'
        },
        {
          scene: 'autumn_hop',
          caption: 'あんどろめだの ほしを とんとん',
          voice: 'しかくの かどから、あんどろめだざの ほしを いち、に、と たどって すこし うえを みると…'
        },
        {
          scene: 'autumn_galaxy',
          caption: 'ぽわんと ひかる とおい ぎんが',
          voice: 'くらい そらでは、あんどろめだぎんがが ぽわんと みえるよ。めだけで みえる いちばん とおい ほしの しま なんだって。'
        },
        {
          scene: 'autumn_fomalhaut',
          caption: 'みなみに たった ひとつの ほし',
          voice: 'そして みなみの そらには、あきで たった ひとつの いっとうせい、ふぉーまるはうと。あきの よぞらで さがしてみてね。'
        }
      ]
    },
    {
      id: 'summer_teapot',
      title: 'あまのがわ の やかん',
      icon: '🫖',
      seasons: ['summer'],
      constellationIds: ['sagittarius', 'scorpius'],
      skyTip: 'いてざの やかんの くちから、あまのがわの ゆげが ふわっと のぼっているよ！',
      pages: [
        {
          scene: 'teapot_south',
          caption: 'さそりの となりの いてざ',
          voice: 'なつの みなみの そら。さそりざの しっぽの となりに、いてざの ほしが ならんでいるよ。'
        },
        {
          scene: 'teapot_shape',
          caption: 'あれ？ やかんの かたち！',
          voice: 'あかるい ほしを むすんでみると… ほら！ おゆを わかす やかんの かたちに そっくりだね。'
        },
        {
          scene: 'teapot_steam',
          caption: 'くちから あまのがわの ゆげ',
          voice: 'その やかんの くちから ほわほわーっと ゆげみたいに のぼっているのが、いちばん こい あまのがわ なんだよ。'
        },
        {
          scene: 'teapot_real',
          caption: 'そらの やかんを みつけよう',
          voice: 'あつあつの ほしの ゆげが でる そらの やかん。なつの くらい そらで さがしてみてね。'
        }
      ]
    }
  ];

  // =========================================================================
  // 3. State & Configuration
  // =========================================================================
  var config = {
    getSeason: null,
    getConstellations: null,
    container: null,
    onOpen: null,
    onClose: null,
    speak: null,
    useVoiceFiles: false
  };

  var state = {
    initialized: false,
    isOpen: false,
    storyIndex: 0,
    pageIndex: 0,
    pageStartTime: 0,
    rafId: 0,
    sparkles: [],
    stageCanvas: null,
    stageCtx: null,
    stageW: 640,
    stageH: 400,
    overlayEl: null,
    captionEl: null,
    titleEl: null,
    iconEl: null,
    dotsEl: null,
    pickerEl: null,
    prevBtn: null,
    nextBtn: null,
    skyTipEl: null,
    hudBtn: null,
    hudBadge: null,
    audioCtx: null,
    activeAudio: null,
    // Wordless mime overlay state
    activeMimes: [],
    mimeCanvas: null,
    mimeCtx: null,
    mimeRafId: 0,
    externalDrawFrameStamp: 0
  };

  // =========================================================================
  // 4. Date & localStorage Helpers (1日1話)
  // =========================================================================
  function formatLocalDate(dateObj) {
    var d = dateObj instanceof Date ? dateObj : new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    if (m.length < 2) m = '0' + m;
    if (day.length < 2) day = '0' + day;
    return y + '-' + m + '-' + day;
  }

  function dayNumberFromDate(dateObj) {
    var d = dateObj instanceof Date ? dateObj : new Date();
    var utcMid = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.floor(utcMid / 86400000);
  }

  function loadHistory() {
    var fallback = { readIds: [], readDates: {}, lastStoryId: null, lastDate: null };
    try {
      if (!global.localStorage) return fallback;
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return {
        readIds: Array.isArray(parsed.readIds) ? parsed.readIds : [],
        readDates: parsed.readDates && typeof parsed.readDates === 'object' ? parsed.readDates : {},
        lastStoryId: parsed.lastStoryId || null,
        lastDate: parsed.lastDate || null
      };
    } catch (_) {
      return fallback;
    }
  }

  function saveHistory(hist) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(hist));
      }
    } catch (_) {}
  }

  function markStoryRead(storyId) {
    var hist = loadHistory();
    var today = formatLocalDate(new Date());
    if (hist.readIds.indexOf(storyId) === -1) {
      hist.readIds.push(storyId);
    }
    hist.readDates[today] = storyId;
    hist.lastStoryId = storyId;
    hist.lastDate = today;
    saveHistory(hist);
    updateButtonBadge();
  }

  function getTodayStory(dateObj) {
    var dayNum = dayNumberFromDate(dateObj);
    var idx = ((dayNum % STORIES.length) + STORIES.length) % STORIES.length;
    return STORIES[idx];
  }

  function getSeasonStory(season) {
    var s = String(season || '').toLowerCase();
    for (var i = 0; i < STORIES.length; i++) {
      if (STORIES[i].seasons.indexOf(s) !== -1) return STORIES[i];
    }
    return getTodayStory();
  }

  function hasNewToday() {
    var hist = loadHistory();
    var today = formatLocalDate(new Date());
    return !hist.readDates[today];
  }

  // =========================================================================
  // 5. Audio & Voice (Warm TTS + Soft Wooden/Starlight WebAudio Chimes)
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

  function playChime(type) {
    var ctx = ensureAudioCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    var freqs =
      type === 'open'
        ? [392.0, 493.88, 587.33, 783.99]
        : type === 'finish'
        ? [523.25, 659.25, 783.99, 1046.5]
        : [587.33, 880.0];
    for (var i = 0; i < freqs.length; i++) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      var start = now + i * (type === 'page' ? 0.045 : 0.075);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqs[i], start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.075, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + (type === 'page' ? 0.28 : 0.55));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.6);
    }
  }

  function stopVoice() {
    if (state.activeAudio) {
      try {
        state.activeAudio.pause();
        state.activeAudio.currentTime = 0;
      } catch (_) {}
      state.activeAudio = null;
    }
    if (global.speechSynthesis && typeof global.speechSynthesis.cancel === 'function') {
      try {
        global.speechSynthesis.cancel();
      } catch (_) {}
    }
  }

  function speakText(text, storyId, pageIdx) {
    stopVoice();
    if (!text) return;

    if (typeof config.speak === 'function') {
      try {
        config.speak(text, { storyId: storyId, pageIndex: pageIdx });
        return;
      } catch (_) {}
    }

    function speakTTS() {
      if (!global.speechSynthesis || typeof global.SpeechSynthesisUtterance === 'undefined') return;
      try {
        global.speechSynthesis.cancel();
        var utter = new global.SpeechSynthesisUtterance(text);
        utter.lang = 'ja-JP';
        utter.rate = 0.88;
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

    if (config.useVoiceFiles && storyId !== undefined && pageIdx !== undefined) {
      try {
        var a = new Audio('assets/voice/story_' + encodeURIComponent(storyId) + '_' + pageIdx + '.mp3');
        var fell = false;
        var onErr = function () {
          if (fell) return;
          fell = true;
          speakTTS();
        };
        a.addEventListener('error', onErr, { once: true });
        state.activeAudio = a;
        var p = a.play();
        if (p && typeof p.catch === 'function') p.catch(onErr);
        return;
      } catch (_) {}
    }

    speakTTS();
  }

  // =========================================================================
  // 6. Canvas Drawing Primitives (Stars, Constellations, Horizon, Figures)
  // =========================================================================
  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function drawGlowStar(ctx, x, y, r, color, alpha, spike) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha === undefined ? 1 : alpha, 0, 1);
    var haloR = r * 4.2;
    var g = ctx.createRadialGradient(x, y, 0, x, y, haloR);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.28, color || '#ffe8a8');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, haloR, 0, Math.PI * 2);
    ctx.fill();

    if (spike) {
      var len = r * 3.6;
      ctx.strokeStyle = 'rgba(255,252,235,0.85)';
      ctx.lineWidth = Math.max(1, r * 0.35);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - len, y);
      ctx.lineTo(x + len, y);
      ctx.moveTo(x, y - len);
      ctx.lineTo(x, y + len);
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMiniConstellation(ctx, id, cx, cy, size, opts) {
    var data = getConstellationData(id);
    if (!data || !data.stars) return [];
    opts = opts || {};
    var alpha = opts.alpha === undefined ? 1 : opts.alpha;
    var rot = opts.rotation || 0;
    var lineColor = opts.lineColor || 'rgba(180, 224, 255, 0.85)';
    var starTint = opts.starTint || '#ffe6a8';
    var t = opts.t || 0;
    var highlightIdx = opts.highlightIndices || [];
    var highlightColor = opts.highlightColor || '#ff7a52';

    var pts = [];
    var cos = Math.cos(rot);
    var sin = Math.sin(rot);
    for (var i = 0; i < data.stars.length; i++) {
      var sx = (data.stars[i][0] - 0.5) * size;
      var sy = (data.stars[i][1] - 0.5) * size;
      pts.push({
        x: cx + sx * cos - sy * sin,
        y: cy + sx * sin + sy * cos,
        mag: data.stars[i][2] !== undefined ? data.stars[i][2] : 2.2
      });
    }

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);

    // Lines
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = opts.lineWidth || 2.4;
    ctx.lineCap = 'round';
    var lines = data.lines || [];
    for (var l = 0; l < lines.length; l++) {
      var a = pts[lines[l][0]];
      var b = pts[lines[l][1]];
      if (!a || !b) continue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Stars
    for (var k = 0; k < pts.length; k++) {
      var p = pts[k];
      var isHi = highlightIdx.indexOf(k) !== -1;
      var bright = clamp(1 - (p.mag + 0.5) / 5.5, 0.25, 1);
      var tw = 0.88 + 0.16 * Math.sin(t * 3.4 + k * 1.5);
      var r = (1.8 + bright * 3.0) * (isHi ? 1.45 : 1.0) * tw;
      drawGlowStar(
        ctx,
        p.x,
        p.y,
        r,
        isHi ? highlightColor : starTint,
        alpha,
        isHi || bright > 0.65
      );
    }

    ctx.restore();
    return pts;
  }

  function drawSkyBackdrop(ctx, w, h, seasonKey, t) {
    var stops = {
      winter: ['#04091e', '#0c1d4b', '#1b386c'],
      summer: ['#03081a', '#0c234d', '#194575'],
      spring: ['#070b24', '#162458', '#2c3670'],
      autumn: ['#080a1f', '#1a1d4c', '#352a5c']
    };
    var pal = stops[seasonKey] || stops.summer;
    var g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, pal[0]);
    g.addColorStop(0.6, pal[1]);
    g.addColorStop(1, pal[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle twinkling background stars (deterministic positions)
    for (var i = 0; i < 48; i++) {
      var sx = ((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1;
      var sy = ((Math.sin(i * 269.5 + 183.3) * 43758.5453) % 1 + 1) % 1;
      var tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1.4 + (i % 5) * 0.4) + i));
      ctx.fillStyle = i % 6 === 0 ? 'rgba(255,232,175,' + (tw * 0.85) + ')' : 'rgba(225,240,255,' + (tw * 0.7) + ')';
      ctx.beginPath();
      ctx.arc(sx * w, sy * h * 0.82, 0.9 + (i % 3) * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHorizonWithChild(ctx, w, h, seasonKey, lookX, lookY) {
    var baseY = h * 0.85;
    ctx.save();
    // Rolling hills silhouette
    ctx.fillStyle = seasonKey === 'winter' ? '#101b38' : '#0a1026';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, baseY + 12);
    ctx.quadraticCurveTo(w * 0.25, baseY - 16, w * 0.52, baseY + 4);
    ctx.quadraticCurveTo(w * 0.78, baseY + 20, w, baseY - 8);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Snow highlight on winter hill or house warm window
    if (seasonKey === 'winter') {
      ctx.strokeStyle = 'rgba(200, 232, 255, 0.25)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Cozy little house on left
    var hx = w * 0.14;
    var hy = baseY + 2;
    ctx.fillStyle = '#0e1633';
    ctx.fillRect(hx - 20, hy - 18, 40, 24);
    ctx.beginPath();
    ctx.moveTo(hx - 26, hy - 16);
    ctx.lineTo(hx, hy - 34);
    ctx.lineTo(hx + 26, hy - 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd978';
    ctx.fillRect(hx - 8, hy - 11, 7, 8);
    ctx.fillRect(hx + 2, hy - 11, 7, 8);

    // Parent & 5yo child silhouette looking up & pointing
    var px = w * 0.5;
    var py = h * 0.93;
    ctx.fillStyle = '#080c1d';
    // Parent
    ctx.beginPath();
    ctx.arc(px - 18, py - 30, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(px - 18, py - 8, 13, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    // Child
    ctx.beginPath();
    ctx.arc(px + 8, py - 21, 6.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(px + 8, py - 4, 9.5, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Child pointing arm toward (lookX, lookY)
    if (lookX !== undefined && lookY !== undefined) {
      var ang = Math.atan2(lookY - (py - 14), lookX - (px + 10));
      ctx.strokeStyle = '#080c1d';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px + 10, py - 12);
      ctx.lineTo(px + 10 + Math.cos(ang) * 20, py - 12 + Math.sin(ang) * 20);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMilkyWayBand(ctx, w, h, angle, t) {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.44);
    ctx.rotate(angle);
    var grad = ctx.createLinearGradient(0, -h * 0.22, 0, h * 0.22);
    grad.addColorStop(0, 'rgba(130, 190, 255, 0)');
    grad.addColorStop(0.32, 'rgba(155, 212, 255, 0.16)');
    grad.addColorStop(0.5, 'rgba(210, 238, 255, 0.28)');
    grad.addColorStop(0.68, 'rgba(155, 212, 255, 0.16)');
    grad.addColorStop(1, 'rgba(130, 190, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(-w, -h * 0.22, w * 2, h * 0.44);

    // Shimmering river stardust dots
    for (var i = 0; i < 65; i++) {
      var u = (i / 65 - 0.5) * w * 1.4;
      var v = Math.sin(i * 2.1) * h * 0.11;
      var a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.4 + i));
      ctx.fillStyle = 'rgba(235, 248, 255, ' + a + ')';
      ctx.beginPath();
      ctx.arc(u, v, 1.0 + (i % 3) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGlowingArrow(ctx, x1, y1, cx, cy, x2, y2, prog, color, t) {
    ctx.save();
    ctx.strokeStyle = color || 'rgba(255, 224, 128, 0.9)';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = -t * 28;
    ctx.lineCap = 'round';
    ctx.beginPath();
    var steps = 28;
    var maxS = Math.max(1, Math.floor(steps * clamp(prog, 0, 1)));
    var lastX = x1;
    var lastY = y1;
    var prevX = x1;
    var prevY = y1;
    for (var s = 0; s <= maxS; s++) {
      var u = s / steps;
      var inv = 1 - u;
      var px = inv * inv * x1 + 2 * inv * u * cx + u * u * x2;
      var py = inv * inv * y1 + 2 * inv * u * cy + u * u * y2;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
      prevX = lastX;
      prevY = lastY;
      lastX = px;
      lastY = py;
    }
    ctx.stroke();
    ctx.setLineDash([]);

    if (prog > 0.15) {
      var ang = Math.atan2(lastY - prevY, lastX - prevX);
      ctx.fillStyle = color || '#ffe699';
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(lastX - Math.cos(ang - 0.5) * 14, lastY - Math.sin(ang - 0.5) * 14);
      ctx.lineTo(lastX - Math.cos(ang + 0.5) * 14, lastY - Math.sin(ang + 0.5) * 14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTagPill(ctx, x, y, text, color) {
    ctx.save();
    ctx.font = '700 16px "Hiragino Maru Gothic ProN", "Yu Maru Gothic", system-ui, sans-serif';
    var tw = ctx.measureText(text).width;
    var pw = tw + 24;
    var ph = 30;
    ctx.fillStyle = 'rgba(10, 18, 46, 0.78)';
    ctx.strokeStyle = color || 'rgba(255, 224, 138, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x - pw * 0.5, y - ph * 0.5, pw, ph, 15);
    } else {
      ctx.rect(x - pw * 0.5, y - ph * 0.5, pw, ph);
    }
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff8dc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 1);
    ctx.restore();
  }

  // =========================================================================
  // 7. Kamishibai Scene Renderers (28 rich animated storybook scenes)
  // =========================================================================
  function renderKamishibaiScene(ctx, w, h, sceneName, t, elapsed) {
    var p = clamp(elapsed / 2.2, 0, 1);

    switch (sceneName) {
      // --- Story 1: Orion & Scorpius ---
      case 'orion_winter': {
        drawSkyBackdrop(ctx, w, h, 'winter', t);
        var ox = w * 0.5;
        var oy = h * 0.43;
        var sz = Math.min(w, h) * 0.52;
        drawMimeCharacter(ctx, 'orion', ox, oy, sz, t, 0.5, 0.45);
        drawMiniConstellation(ctx, 'orion', ox, oy, sz, {
          t: t,
          highlightIndices: [0, 2, 3, 4],
          highlightColor: '#ff9666'
        });
        drawTagPill(ctx, ox, oy + sz * 0.55, 'おりおんざ（ふゆ）', '#9ce4ff');
        drawHorizonWithChild(ctx, w, h, 'winter', ox, oy);
        break;
      }
      case 'scorpius_rises': {
        drawSkyBackdrop(ctx, w, h, 'summer', t);
        var rise = clamp(elapsed / 1.8, 0, 1);
        var easeR = 1 - Math.pow(1 - rise, 3);
        var sx = w * 0.68;
        var sy = lerp(h * 0.92, h * 0.46, easeR);
        var sz2 = Math.min(w, h) * 0.46;
        // Orion watches nervously on the left
        drawMiniConstellation(ctx, 'orion', w * 0.28, h * 0.42, sz2 * 0.85, {
          t: t, alpha: 0.72
        });
        drawMimeCharacter(ctx, 'scorpius', sx, sy, sz2, t, 0.5, 0.52);
        drawMiniConstellation(ctx, 'scorpius', sx, sy, sz2, {
          t: t,
          highlightIndices: [4],
          highlightColor: '#ff5242'
        });
        drawTagPill(ctx, sx, sy - sz2 * 0.48, 'さそりざ（あかいめ）', '#ff8c78');
        drawHorizonWithChild(ctx, w, h, 'summer', sx, sy);
        break;
      }
      case 'orion_runs': {
        drawSkyBackdrop(ctx, w, h, 'summer', t);
        var slide = clamp(elapsed / 2.2, 0, 1);
        var easeS = 1 - Math.pow(1 - slide, 2);
        var orX = lerp(w * 0.34, w * 0.12, easeS);
        var orY = lerp(h * 0.42, h * 0.96, easeS);
        var scX = lerp(w * 0.74, w * 0.54, easeS);
        var scY = lerp(h * 0.56, h * 0.42, easeS);
        var sz3 = Math.min(w, h) * 0.44;

        drawMiniConstellation(ctx, 'orion', orX, orY, sz3 * 0.82, {
          t: t, alpha: clamp(1 - easeS * 0.8, 0.15, 1)
        });
        drawGlowingArrow(ctx, w * 0.34, h * 0.42, w * 0.22, h * 0.62, w * 0.14, h * 0.84, easeS, '#9ce4ff', t);

        drawMimeCharacter(ctx, 'scorpius', scX, scY, sz3, t, 0.5, 0.5);
        drawMiniConstellation(ctx, 'scorpius', scX, scY, sz3, {
          t: t, highlightIndices: [4], highlightColor: '#ff5242'
        });
        drawHorizonWithChild(ctx, w, h, 'summer', scX, scY);
        break;
      }
      case 'orion_scorpius_real': {
        // Split screen: Winter left vs Summer right
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, w * 0.5, h);
        ctx.clip();
        drawSkyBackdrop(ctx, w, h, 'winter', t);
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.rect(w * 0.5, 0, w * 0.5, h);
        ctx.clip();
        drawSkyBackdrop(ctx, w, h, 'summer', t);
        ctx.restore();

        // Divider shimmer
        ctx.strokeStyle = 'rgba(255, 232, 160, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(w * 0.5, 16);
        ctx.lineTo(w * 0.5, h - 16);
        ctx.stroke();
        ctx.setLineDash([]);

        var sz4 = Math.min(w, h) * 0.44;
        drawMiniConstellation(ctx, 'orion', w * 0.25, h * 0.44, sz4, {
          t: t, highlightIndices: [0], highlightColor: '#ff8a5c'
        });
        drawTagPill(ctx, w * 0.25, h * 0.78, '❄️ ふゆの そら', '#9ce4ff');

        drawMiniConstellation(ctx, 'scorpius', w * 0.75, h * 0.44, sz4, {
          t: t, highlightIndices: [4], highlightColor: '#ff5242'
        });
        drawTagPill(ctx, w * 0.75, h * 0.78, '🌻 なつの そら', '#ffd26a');
        break;
      }

      // --- Story 2: Tanabata ---
      case 'tanabata_river': {
        drawSkyBackdrop(ctx, w, h, 'summer', t);
        drawMilkyWayBand(ctx, w, h, -0.45, t);
        drawTagPill(ctx, w * 0.5, h * 0.2, 'あまのがわ', '#a6e4ff');
        drawHorizonWithChild(ctx, w, h, 'summer', w * 0.5, h * 0.35);
        break;
      }
      case 'tanabata_pair': {
        drawSkyBackdrop(ctx, w, h, 'summer', t);
        drawMilkyWayBand(ctx, w, h, -0.45, t);
        var vegaPts = drawMiniConstellation(ctx, 'lyra', w * 0.3, h * 0.3, Math.min(w, h) * 0.28, {
          t: t, highlightIndices: [0], highlightColor: '#a6f0ff'
        });
        var altPts = drawMiniConstellation(ctx, 'aquila', w * 0.72, h * 0.54, Math.min(w, h) * 0.34, {
          t: t, highlightIndices: [0], highlightColor: '#fff2a8'
        });
        drawTagPill(ctx, w * 0.26, h * 0.52, 'おりひめ（べが）', '#ffb6e0');
        drawTagPill(ctx, w * 0.74, h * 0.74, 'ひこぼし（あるたいる）', '#9ce4ff');
        if (vegaPts[0] && altPts[0]) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 220, 240, 0.35)';
          ctx.setLineDash([4, 8]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(vegaPts[0].x, vegaPts[0].y);
          ctx.lineTo(altPts[0].x, altPts[0].y);
          ctx.stroke();
          ctx.restore();
        }
        drawHorizonWithChild(ctx, w, h, 'summer', w * 0.5, h * 0.35);
        break;
      }
      case 'tanabata_swan': {
        drawSkyBackdrop(ctx, w, h, 'summer', t);
        drawMilkyWayBand(ctx, w, h, -0.45, t);
        var swanSz = Math.min(w, h) * 0.42;
        drawMimeCharacter(ctx, 'cygnus', w * 0.52, h * 0.4, swanSz, t, 0.5, 0.6);
        drawMiniConstellation(ctx, 'cygnus', w * 0.52, h * 0.4, swanSz, {
          t: t, highlightIndices: [0], highlightColor: '#fff5b8'
        });
        drawMiniConstellation(ctx, 'lyra', w * 0.24, h * 0.28, Math.min(w, h) * 0.22, { t: t, alpha: 0.75 });
        drawMiniConstellation(ctx, 'aquila', w * 0.76, h * 0.58, Math.min(w, h) * 0.26, { t: t, alpha: 0.75 });
        drawTagPill(ctx, w * 0.52, h * 0.68, 'はくちょうざ（でねぶ）', '#ffe49e');
        drawHorizonWithChild(ctx, w, h, 'summer', w * 0.52, h * 0.4);
        break;
      }
      case 'tanabata_triangle': {
        drawSkyBackdrop(ctx, w, h, 'summer', t);
        drawMilkyWayBand(ctx, w, h, -0.45, t);
        var pV = { x: w * 0.32, y: h * 0.26 };
        var pD = { x: w * 0.62, y: h * 0.24 };
        var pA = { x: w * 0.56, y: h * 0.64 };

        ctx.save();
        ctx.strokeStyle = 'rgba(255, 232, 138, ' + (0.55 + 0.3 * Math.sin(t * 3)) + ')';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(pV.x, pV.y);
        ctx.lineTo(pD.x, pD.y);
        ctx.lineTo(pA.x, pA.y);
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 232, 138, 0.08)';
        ctx.fill();
        ctx.restore();

        drawGlowStar(ctx, pV.x, pV.y, 7, '#a8e8ff', 1, true);
        drawGlowStar(ctx, pD.x, pD.y, 6, '#ffffff', 1, true);
        drawGlowStar(ctx, pA.x, pA.y, 6.5, '#ffe89e', 1, true);
        drawTagPill(ctx, pV.x - 10, pV.y - 26, 'べが', '#a8e8ff');
        drawTagPill(ctx, pD.x + 14, pD.y - 24, 'でねぶ', '#ffffff');
        drawTagPill(ctx, pA.x + 12, pA.y + 28, 'あるたいる', '#ffe89e');
        drawTagPill(ctx, w * 0.5, h * 0.44, 'なつの だいさんかく', '#ffd66b');
        drawHorizonWithChild(ctx, w, h, 'summer', w * 0.5, h * 0.4);
        break;
      }

      // --- Story 3: Cassiopeia & Big Dipper Seesaw ---
      case 'north_polaris': {
        drawSkyBackdrop(ctx, w, h, 'autumn', t);
        var px = w * 0.5;
        var py = h * 0.44;
        // Concentric star trails around Polaris
        ctx.save();
        for (var r = 1; r <= 4; r++) {
          ctx.strokeStyle = 'rgba(180, 215, 255, ' + (0.14 + r * 0.04) + ')';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(px, py, r * Math.min(w, h) * 0.095, t * 0.35 + r, t * 0.35 + r + Math.PI * 1.45);
          ctx.stroke();
        }
        ctx.restore();
        drawMiniConstellation(ctx, 'ursa_minor', px + 46, py + 12, Math.min(w, h) * 0.28, {
          t: t, alpha: 0.72
        });
        drawGlowStar(ctx, px, py, 8.5, '#ffe896', 1, true);
        drawTagPill(ctx, px, py - 34, 'ほっきょくせい（きた）', '#ffd86b');
        drawHorizonWithChild(ctx, w, h, 'autumn', px, py);
        break;
      }
      case 'north_dipper_up': {
        drawSkyBackdrop(ctx, w, h, 'spring', t);
        var npX = w * 0.5;
        var npY = h * 0.56;
        var dipX = w * 0.44;
        var dipY = h * 0.22;
        var dipPts = drawMiniConstellation(ctx, 'big_dipper', dipX, dipY, Math.min(w, h) * 0.36, {
          t: t, highlightIndices: [0, 1], highlightColor: '#ffe07a'
        });
        drawGlowStar(ctx, npX, npY, 7.5, '#ffe896', 1, true);
        if (dipPts[0] && dipPts[1]) {
          drawGlowingArrow(ctx, dipPts[1].x, dipPts[1].y, (dipPts[0].x + npX) * 0.5, (dipPts[0].y + npY) * 0.5, npX, npY - 12, p, '#ffe07a', t);
        }
        drawMiniConstellation(ctx, 'cassiopeia', w * 0.58, h * 0.76, Math.min(w, h) * 0.22, { t: t, alpha: 0.4 });
        drawTagPill(ctx, dipX - 70, dipY, 'ほくとしちせい', '#9ce4ff');
        drawTagPill(ctx, npX + 90, npY, 'ほっきょくせい', '#ffd86b');
        drawHorizonWithChild(ctx, w, h, 'spring', dipX, dipY);
        break;
      }
      case 'north_cass_up': {
        drawSkyBackdrop(ctx, w, h, 'autumn', t);
        var npX2 = w * 0.5;
        var npY2 = h * 0.56;
        var casX = w * 0.52;
        var casY = h * 0.22;
        drawMiniConstellation(ctx, 'cassiopeia', casX, casY, Math.min(w, h) * 0.34, {
          t: t, highlightIndices: [2], highlightColor: '#ffe07a'
        });
        drawGlowStar(ctx, npX2, npY2, 7.5, '#ffe896', 1, true);
        drawGlowingArrow(ctx, casX, casY + 14, casX, (casY + npY2) * 0.5, npX2, npY2 - 14, p, '#ffd878', t);
        drawMiniConstellation(ctx, 'big_dipper', w * 0.45, h * 0.76, Math.min(w, h) * 0.24, { t: t, alpha: 0.4 });
        drawTagPill(ctx, casX + 95, casY, 'かしおぺや（W）', '#ffd8a8');
        drawTagPill(ctx, npX2 + 95, npY2, 'ほっきょくせい', '#ffd86b');
        drawHorizonWithChild(ctx, w, h, 'autumn', casX, casY);
        break;
      }
      case 'north_seesaw': {
        drawSkyBackdrop(ctx, w, h, 'autumn', t);
        var cX = w * 0.5;
        var cY = h * 0.46;
        var rad = Math.min(w, h) * 0.26;
        var ang = t * 0.65;
        var dX = cX + Math.cos(ang) * rad;
        var dY = cY + Math.sin(ang) * rad;
        var wX = cX - Math.cos(ang) * rad;
        var wY = cY - Math.sin(ang) * rad;

        // Seesaw beam of starlight
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 228, 138, 0.42)';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(dX, dY);
        ctx.lineTo(wX, wY);
        ctx.stroke();
        ctx.restore();

        drawGlowStar(ctx, cX, cY, 8, '#ffe896', 1, true);
        drawMiniConstellation(ctx, 'big_dipper', dX, dY, Math.min(w, h) * 0.26, { t: t, rotation: ang * 0.5 });
        drawMiniConstellation(ctx, 'cassiopeia', wX, wY, Math.min(w, h) * 0.24, { t: t, rotation: ang * 0.5 });
        drawTagPill(ctx, cX, cY + rad + 36, 'ほっきょくせい の しーそー', '#ffd86b');
        drawHorizonWithChild(ctx, w, h, 'autumn', cX, cY);
        break;
      }

      // --- Story 4: Spring Great Curve ---
      case 'spring_handle': {
        drawSkyBackdrop(ctx, w, h, 'spring', t);
        var bdPts = drawMiniConstellation(ctx, 'big_dipper', w * 0.46, h * 0.36, Math.min(w, h) * 0.48, {
          t: t, highlightIndices: [4, 5, 6], highlightColor: '#ffe07a'
        });
        if (bdPts[4] && bdPts[6]) {
          drawGlowingArrow(ctx, bdPts[3].x, bdPts[3].y, bdPts[5].x, bdPts[5].y - 12, bdPts[6].x - 24, bdPts[6].y + 24, p, '#ffe07a', t);
        }
        drawTagPill(ctx, w * 0.5, h * 0.68, 'ほくとしちせい の もちて', '#9ce4ff');
        drawHorizonWithChild(ctx, w, h, 'spring', w * 0.46, h * 0.36);
        break;
      }
      case 'spring_arcturus': {
        drawSkyBackdrop(ctx, w, h, 'spring', t);
        var bd2 = drawMiniConstellation(ctx, 'big_dipper', w * 0.58, h * 0.22, Math.min(w, h) * 0.32, { t: t });
        var boPts = drawMiniConstellation(ctx, 'bootes', w * 0.34, h * 0.5, Math.min(w, h) * 0.34, {
          t: t, highlightIndices: [0], highlightColor: '#ff9c4a'
        });
        if (bd2[6] && boPts[0]) {
          drawGlowingArrow(ctx, bd2[6].x, bd2[6].y, w * 0.42, h * 0.34, boPts[0].x, boPts[0].y, p, '#ffba66', t);
        }
        drawTagPill(ctx, w * 0.34, h * 0.72, 'あーくとぅるす（オレンジ）', '#ffba66');
        drawHorizonWithChild(ctx, w, h, 'spring', w * 0.34, h * 0.5);
        break;
      }
      case 'spring_spica': {
        drawSkyBackdrop(ctx, w, h, 'spring', t);
        var bo2 = drawMiniConstellation(ctx, 'bootes', w * 0.36, h * 0.28, Math.min(w, h) * 0.3, {
          t: t, highlightIndices: [0], highlightColor: '#ff9c4a'
        });
        var viPts = drawMiniConstellation(ctx, 'virgo', w * 0.56, h * 0.62, Math.min(w, h) * 0.34, {
          t: t, highlightIndices: [0], highlightColor: '#a6e8ff'
        });
        if (bo2[0] && viPts[0]) {
          drawGlowingArrow(ctx, bo2[0].x, bo2[0].y, w * 0.4, h * 0.52, viPts[0].x, viPts[0].y, p, '#a6e8ff', t);
        }
        drawTagPill(ctx, w * 0.56, h * 0.78, 'すぴか（しろく あおい）', '#a6e8ff');
        drawHorizonWithChild(ctx, w, h, 'spring', w * 0.56, h * 0.62);
        break;
      }
      case 'spring_full_curve': {
        drawSkyBackdrop(ctx, w, h, 'spring', t);
        var p1 = { x: w * 0.68, y: h * 0.2 };
        var p2 = { x: w * 0.38, y: h * 0.42 };
        var p3 = { x: w * 0.52, y: h * 0.7 };
        drawMiniConstellation(ctx, 'big_dipper', p1.x, p1.y, Math.min(w, h) * 0.28, { t: t });
        drawMiniConstellation(ctx, 'bootes', p2.x, p2.y, Math.min(w, h) * 0.26, { t: t, highlightIndices: [0], highlightColor: '#ff9c4a' });
        drawMiniConstellation(ctx, 'virgo', p3.x, p3.y, Math.min(w, h) * 0.26, { t: t, highlightIndices: [0], highlightColor: '#a6e8ff' });
        drawGlowingArrow(ctx, p1.x - 42, p1.y + 18, w * 0.26, h * 0.46, p3.x - 10, p3.y + 14, clamp(elapsed / 2.0, 0, 1), '#ffe082', t);
        drawTagPill(ctx, w * 0.72, h * 0.6, 'はるの だいきょくせん', '#ffe082');
        drawHorizonWithChild(ctx, w, h, 'spring', p2.x, p2.y);
        break;
      }

      // --- Story 5: Winter Belt Arrow ---
      case 'winter_belt': {
        drawSkyBackdrop(ctx, w, h, 'winter', t);
        drawMiniConstellation(ctx, 'orion', w * 0.5, h * 0.44, Math.min(w, h) * 0.52, {
          t: t, highlightIndices: [2, 3, 4], highlightColor: '#ffe07a'
        });
        drawTagPill(ctx, w * 0.5, h * 0.76, 'おりおん の みつぼし', '#ffe07a');
        drawHorizonWithChild(ctx, w, h, 'winter', w * 0.5, h * 0.44);
        break;
      }
      case 'winter_aldebaran': {
        drawSkyBackdrop(ctx, w, h, 'winter', t);
        var oP = drawMiniConstellation(ctx, 'orion', w * 0.36, h * 0.54, Math.min(w, h) * 0.36, {
          t: t, highlightIndices: [2, 3, 4], highlightColor: '#ffe07a'
        });
        var tP = drawMiniConstellation(ctx, 'taurus', w * 0.7, h * 0.3, Math.min(w, h) * 0.36, {
          t: t, highlightIndices: [0], highlightColor: '#ff7e47'
        });
        if (oP[2] && tP[0]) {
          drawGlowingArrow(ctx, oP[3].x, oP[3].y, (oP[3].x + tP[0].x) * 0.5, (oP[3].y + tP[0].y) * 0.5, tP[0].x, tP[0].y, p, '#ff9d66', t);
        }
        drawTagPill(ctx, w * 0.7, h * 0.54, 'おうしざ（あるでばらん）', '#ff9d66');
        drawHorizonWithChild(ctx, w, h, 'winter', w * 0.7, h * 0.3);
        break;
      }
      case 'winter_sirius': {
        drawSkyBackdrop(ctx, w, h, 'winter', t);
        var oP2 = drawMiniConstellation(ctx, 'orion', w * 0.62, h * 0.32, Math.min(w, h) * 0.36, {
          t: t, highlightIndices: [2, 3, 4], highlightColor: '#ffe07a'
        });
        var cP = drawMiniConstellation(ctx, 'canis_major', w * 0.3, h * 0.62, Math.min(w, h) * 0.34, {
          t: t, highlightIndices: [0], highlightColor: '#9ceeff'
        });
        if (oP2[4] && cP[0]) {
          drawGlowingArrow(ctx, oP2[3].x, oP2[3].y, (oP2[3].x + cP[0].x) * 0.5, (oP2[3].y + cP[0].y) * 0.5, cP[0].x, cP[0].y, p, '#9ceeff', t);
        }
        drawTagPill(ctx, w * 0.3, h * 0.42, 'おおいぬざ（しりうす）', '#9ceeff');
        drawHorizonWithChild(ctx, w, h, 'winter', w * 0.3, h * 0.62);
        break;
      }
      case 'winter_lineup': {
        drawSkyBackdrop(ctx, w, h, 'winter', t);
        var oP3 = drawMiniConstellation(ctx, 'orion', w * 0.5, h * 0.46, Math.min(w, h) * 0.34, {
          t: t, highlightIndices: [2, 3, 4], highlightColor: '#ffe07a'
        });
        var tP3 = drawMiniConstellation(ctx, 'taurus', w * 0.78, h * 0.24, Math.min(w, h) * 0.28, {
          t: t, highlightIndices: [0], highlightColor: '#ff7e47'
        });
        var cP3 = drawMiniConstellation(ctx, 'canis_major', w * 0.22, h * 0.66, Math.min(w, h) * 0.28, {
          t: t, highlightIndices: [0], highlightColor: '#9ceeff'
        });
        if (oP3[3] && tP3[0] && cP3[0]) {
          drawGlowingArrow(ctx, oP3[3].x, oP3[3].y, (oP3[3].x + tP3[0].x) * 0.5, (oP3[3].y + tP3[0].y) * 0.5, tP3[0].x, tP3[0].y, p, '#ff9d66', t);
          drawGlowingArrow(ctx, oP3[3].x, oP3[3].y, (oP3[3].x + cP3[0].x) * 0.5, (oP3[3].y + cP3[0].y) * 0.5, cP3[0].x, cP3[0].y, p, '#9ceeff', t);
        }
        drawHorizonWithChild(ctx, w, h, 'winter', w * 0.5, h * 0.46);
        break;
      }

      // --- Story 6: Autumn Square & Andromeda Galaxy ---
      case 'autumn_square': {
        drawSkyBackdrop(ctx, w, h, 'autumn', t);
        var pPts = drawMiniConstellation(ctx, 'pegasus', w * 0.54, h * 0.45, Math.min(w, h) * 0.5, {
          t: t, highlightIndices: [0, 1, 2, 3], highlightColor: '#ffd888'
        });
        if (pPts.length >= 4) {
          ctx.save();
          ctx.fillStyle = 'rgba(255, 224, 140, ' + (0.09 + 0.05 * Math.sin(t * 3)) + ')';
          ctx.beginPath();
          ctx.moveTo(pPts[0].x, pPts[0].y);
          ctx.lineTo(pPts[1].x, pPts[1].y);
          ctx.lineTo(pPts[3].x, pPts[3].y);
          ctx.lineTo(pPts[2].x, pPts[2].y);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        drawTagPill(ctx, w * 0.5, h * 0.76, 'あきの しへんけい', '#ffd888');
        drawHorizonWithChild(ctx, w, h, 'autumn', w * 0.5, h * 0.45);
        break;
      }
      case 'autumn_hop': {
        drawSkyBackdrop(ctx, w, h, 'autumn', t);
        drawMiniConstellation(ctx, 'pegasus', w * 0.68, h * 0.46, Math.min(w, h) * 0.34, { t: t, alpha: 0.72 });
        var aPts = drawMiniConstellation(ctx, 'andromeda', w * 0.34, h * 0.46, Math.min(w, h) * 0.4, {
          t: t, highlightIndices: [0, 2, 5], highlightColor: '#d4b8ff'
        });
        if (aPts[0] && aPts[5]) {
          drawGlowingArrow(ctx, aPts[0].x, aPts[0].y, aPts[2].x, aPts[2].y, aPts[5].x, aPts[5].y - 16, p, '#d4b8ff', t);
        }
        drawHorizonWithChild(ctx, w, h, 'autumn', w * 0.34, h * 0.4);
        break;
      }
      case 'autumn_galaxy': {
        drawSkyBackdrop(ctx, w, h, 'autumn', t);
        var gx = w * 0.5;
        var gy = h * 0.42;
        // Soft glowing tilted spiral Andromeda Galaxy
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(-0.45);
        var pulse = 0.94 + 0.08 * Math.sin(t * 2.2);
        ctx.scale(2.1 * pulse, 0.72 * pulse);
        var gg = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.min(w, h) * 0.24);
        gg.addColorStop(0, 'rgba(255, 250, 230, 0.98)');
        gg.addColorStop(0.25, 'rgba(255, 232, 185, 0.72)');
        gg.addColorStop(0.58, 'rgba(175, 195, 255, 0.32)');
        gg.addColorStop(1, 'rgba(130, 150, 240, 0)');
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(w, h) * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawTagPill(ctx, gx, gy + h * 0.26, 'あんどろめだ ぎんが', '#d4b8ff');
        drawHorizonWithChild(ctx, w, h, 'autumn', gx, gy);
        break;
      }
      case 'autumn_fomalhaut': {
        drawSkyBackdrop(ctx, w, h, 'autumn', t);
        drawMiniConstellation(ctx, 'pegasus', w * 0.56, h * 0.26, Math.min(w, h) * 0.26, { t: t, alpha: 0.6 });
        drawMiniConstellation(ctx, 'piscis_austrinus', w * 0.5, h * 0.62, Math.min(w, h) * 0.34, {
          t: t, highlightIndices: [0], highlightColor: '#b8ecff'
        });
        drawTagPill(ctx, w * 0.35, h * 0.74, 'ふぉーまるはうと（1とうせい）', '#b8ecff');
        drawHorizonWithChild(ctx, w, h, 'autumn', w * 0.4, h * 0.62);
        break;
      }

      // --- Story 7: Summer Teapot ---
      case 'teapot_south': {
        drawSkyBackdrop(ctx, w, h, 'summer', t);
        drawMilkyWayBand(ctx, w, h, -0.55, t);
        drawMiniConstellation(ctx, 'scorpius', w * 0.72, h * 0.46, Math.min(w, h) * 0.36, {
          t: t, highlightIndices: [4], highlightColor: '#ff664d'
        });
        drawMiniConstellation(ctx, 'sagittarius', w * 0.36, h * 0.52, Math.min(w, h) * 0.34, {
          t: t, highlightIndices: [0, 1, 2, 3], highlightColor: '#ffe082'
        });
        drawTagPill(ctx, w * 0.36, h * 0.76, 'いてざ', '#ffe082');
        drawTagPill(ctx, w * 0.72, h * 0.76, 'さそりざ', '#ff8c78');
        drawHorizonWithChild(ctx, w, h, 'summer', w * 0.36, h * 0.52);
        break;
      }
      case 'teapot_shape': {
        drawSkyBackdrop(ctx, w, h, 'summer', t);
        var tx = w * 0.5;
        var ty = h * 0.48;
        var tSz = Math.min(w, h) * 0.48;
        drawMimeCharacter(ctx, 'sagittarius', tx, ty, tSz, t, 0.5, 0.55);
        drawMiniConstellation(ctx, 'sagittarius', tx, ty, tSz, { t: t });
        drawTagPill(ctx, tx, ty + tSz * 0.52, 'そらの やかん！', '#ffe082');
        drawHorizonWithChild(ctx, w, h, 'summer', tx, ty);
        break;
      }
      case 'teapot_steam':
      case 'teapot_real': {
        drawSkyBackdrop(ctx, w, h, 'summer', t);
        drawMilkyWayBand(ctx, w, h, -0.52, t);
        var tx2 = w * 0.44;
        var ty2 = h * 0.58;
        var tSz2 = Math.min(w, h) * 0.38;
        drawMimeCharacter(ctx, 'sagittarius', tx2, ty2, tSz2, t, 0.5, 0.5);
        drawMiniConstellation(ctx, 'sagittarius', tx2, ty2, tSz2, { t: t });

        // Rising Milky Way star-steam puffs from spout
        for (var st = 0; st < 7; st++) {
          var phase = ((t * 0.45 + st / 7) % 1);
          var px = tx2 + tSz2 * 0.42 + phase * w * 0.24 + Math.sin(phase * 6 + st) * 14;
          var py = ty2 - phase * h * 0.45;
          var pr = 16 + phase * 34;
          var sg = ctx.createRadialGradient(px, py, 2, px, py, pr);
          sg.addColorStop(0, 'rgba(215, 240, 255, ' + ((1 - phase) * 0.42) + ')');
          sg.addColorStop(1, 'rgba(160, 210, 255, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }
        drawTagPill(ctx, w * 0.64, h * 0.26, 'あまのがわの ゆげ', '#a6e8ff');
        drawHorizonWithChild(ctx, w, h, 'summer', w * 0.55, h * 0.4);
        break;
      }
      default: {
        drawSkyBackdrop(ctx, w, h, 'summer', t);
        drawHorizonWithChild(ctx, w, h, 'summer', w * 0.5, h * 0.4);
        break;
      }
    }
  }

  // =========================================================================
  // 8. Wordless Mime Illustrations (全20星座の短い無言劇)
  // =========================================================================
  function resolveMimeKey(id) {
    var map = {
      ursa_major: 'big_dipper',
      pisces: 'piscis_austrinus'
    };
    return map[id] || id || 'default';
  }

  /**
   * Draws a charming, storybook-style luminous character pantomime centered at (cx, cy).
   * `progress` goes 0 -> 1 over the mime duration (~3.2s).
   * `alpha` controls overall fade in/out.
   */
  function drawMimeCharacter(ctx, rawId, cx, cy, size, t, progress, alpha) {
    var id = resolveMimeKey(rawId);
    var r = Math.max(26, size * 0.44);
    var bob = Math.sin(t * 4.5) * r * 0.05;

    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.globalAlpha = clamp(alpha, 0, 1);

    // Soft starlight backdrop aura
    var aura = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.25);
    aura.addColorStop(0, 'rgba(255, 236, 175, 0.22)');
    aura.addColorStop(0.65, 'rgba(130, 196, 255, 0.10)');
    aura.addColorStop(1, 'rgba(130, 196, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (id) {
      case 'big_dipper': {
        // Friendly starlight bear scooping & pouring glittering water drops from dipper!
        var tilt = Math.sin(t * 3.8) * 0.22;
        ctx.save();
        ctx.rotate(tilt);
        // Bear silhouette (ears + round face + cozy body)
        ctx.fillStyle = 'rgba(175, 218, 255, 0.34)';
        ctx.strokeStyle = 'rgba(255, 240, 185, 0.85)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(-r * 0.22, -r * 0.42, r * 0.13, 0, Math.PI * 2);
        ctx.arc(r * 0.16, -r * 0.42, r * 0.13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(-r * 0.02, -r * 0.16, r * 0.34, r * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Happy smiling eyes
        ctx.strokeStyle = '#fff8dc';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-r * 0.13, -r * 0.2, r * 0.05, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(r * 0.09, -r * 0.2, r * 0.05, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        // Pouring ladle cup
        ctx.fillStyle = 'rgba(255, 224, 130, 0.4)';
        ctx.strokeStyle = '#ffe594';
        ctx.beginPath();
        ctx.arc(r * 0.38, r * 0.05, r * 0.2, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        // Falling sparkling star-drops
        for (var bd = 0; bd < 4; bd++) {
          var dp = (t * 1.6 + bd * 0.25) % 1;
          drawGlowStar(ctx, r * 0.52 + Math.sin(bd * 2) * 8, r * 0.1 + dp * r * 0.65, 3.2 * (1 - dp * 0.5), '#9ceeff', (1 - dp) * alpha, false);
        }
        break;
      }

      case 'leo': {
        // Proud golden star-lion shaking mane + silent golden star-roar rings!
        var shake = Math.sin(t * 9) * 0.08;
        ctx.save();
        ctx.rotate(shake);
        // Mane scallops
        ctx.fillStyle = 'rgba(255, 206, 102, 0.32)';
        ctx.strokeStyle = 'rgba(255, 224, 132, 0.88)';
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        for (var m = 0; m < 12; m++) {
          var ma = (m / 12) * Math.PI * 2;
          var mr = m % 2 === 0 ? r * 0.58 : r * 0.44;
          var mx = Math.cos(ma) * mr - r * 0.12;
          var my = Math.sin(ma) * mr - r * 0.05;
          if (m === 0) ctx.moveTo(mx, my);
          else ctx.lineTo(mx, my);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Face
        ctx.fillStyle = 'rgba(255, 236, 175, 0.38)';
        ctx.beginPath();
        ctx.arc(-r * 0.12, -r * 0.05, r * 0.34, 0, Math.PI * 2);
        ctx.fill();
        // Roaring mouth opening rhythmically
        var open = 0.5 + 0.5 * Math.sin(t * 5.2);
        ctx.fillStyle = 'rgba(255, 168, 92, 0.72)';
        ctx.beginPath();
        ctx.ellipse(-r * 0.12, r * 0.1, r * 0.12, r * (0.04 + 0.09 * open), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // Silent golden roar waves expanding
        for (var rw = 0; rw < 2; rw++) {
          var rp = (t * 1.3 + rw * 0.5) % 1;
          ctx.strokeStyle = 'rgba(255, 228, 128, ' + ((1 - rp) * 0.85) + ')';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(r * 0.25, 0, r * (0.18 + rp * 0.55), -0.65, 0.65);
          ctx.stroke();
        }
        break;
      }

      case 'bootes': {
        // Gentle shepherd waving a glowing orange lantern + bouncy star-sheep!
        var swing = Math.sin(t * 4.2) * 0.25;
        ctx.strokeStyle = 'rgba(255, 214, 145, 0.88)';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-r * 0.15, r * 0.5);
        ctx.lineTo(-r * 0.15 + Math.sin(swing) * r * 0.2, -r * 0.45);
        ctx.stroke();
        var lx = -r * 0.15 + Math.sin(swing) * r * 0.24;
        var ly = -r * 0.42;
        drawGlowStar(ctx, lx, ly, 6, '#ffaa58', alpha, true);
        // Two hopping cloud-sheep
        for (var sh = 0; sh < 2; sh++) {
          var hop = Math.abs(Math.sin(t * 5.5 + sh * 1.4)) * r * 0.2;
          var sx = r * (0.2 + sh * 0.36);
          var sy = r * 0.28 - hop;
          ctx.fillStyle = 'rgba(240, 248, 255, 0.52)';
          ctx.beginPath();
          ctx.arc(sx, sy, r * 0.13, 0, Math.PI * 2);
          ctx.arc(sx - r * 0.08, sy + r * 0.03, r * 0.1, 0, Math.PI * 2);
          ctx.arc(sx + r * 0.09, sy + r * 0.03, r * 0.1, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'corona_borealis': {
        // Jeweled golden crown floating & tilting with sparkling central gem!
        var tiltC = Math.sin(t * 3.5) * 0.16;
        ctx.save();
        ctx.rotate(tiltC);
        ctx.fillStyle = 'rgba(255, 216, 110, 0.34)';
        ctx.strokeStyle = '#ffe285';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-r * 0.56, r * 0.24);
        ctx.lineTo(-r * 0.62, -r * 0.24);
        ctx.lineTo(-r * 0.24, r * 0.02);
        ctx.lineTo(0, -r * 0.42);
        ctx.lineTo(r * 0.24, r * 0.02);
        ctx.lineTo(r * 0.62, -r * 0.24);
        ctx.lineTo(r * 0.56, r * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawGlowStar(ctx, 0, -r * 0.05, 6.2, '#b0f0ff', alpha, true);
        ctx.restore();
        // Twinkling jewel sparkles
        for (var j = 0; j < 5; j++) {
          var ja = t * 1.6 + (j / 5) * Math.PI * 2;
          drawGlowStar(ctx, Math.cos(ja) * r * 0.72, Math.sin(ja) * r * 0.42 - r * 0.1, 2.5, '#ffd8f0', alpha * 0.85, false);
        }
        break;
      }

      case 'virgo': {
        // Graceful luminous wings & swaying golden wheat sheaf scattering star pollen
        var flap = Math.sin(t * 3.8) * 0.22;
        ctx.fillStyle = 'rgba(185, 228, 255, 0.26)';
        ctx.strokeStyle = 'rgba(215, 240, 255, 0.85)';
        ctx.lineWidth = 2.2;
        // Left & right angel wings
        for (var s = -1; s <= 1; s += 2) {
          ctx.save();
          ctx.scale(s, 1);
          ctx.rotate(flap);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(r * 0.45, -r * 0.55, r * 0.78, -r * 0.14);
          ctx.quadraticCurveTo(r * 0.45, r * 0.25, 0, r * 0.14);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        // Golden wheat stem
        ctx.strokeStyle = '#ffe082';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(0, r * 0.5);
        ctx.quadraticCurveTo(Math.sin(t * 3.2) * r * 0.15, 0, Math.sin(t * 3.2) * r * 0.22, -r * 0.35);
        ctx.stroke();
        drawGlowStar(ctx, Math.sin(t * 3.2) * r * 0.22, -r * 0.35, 5.5, '#ffe896', alpha, true);
        break;
      }

      case 'scorpius': {
        // Cute playful star-scorpion snapping little claws (choki-choki!) & curling glowing tail!
        var snap = 0.5 + 0.5 * Math.sin(t * 8.5);
        ctx.strokeStyle = 'rgba(255, 166, 130, 0.88)';
        ctx.fillStyle = 'rgba(255, 128, 102, 0.32)';
        ctx.lineWidth = 2.6;
        // Cute curved body & tail
        ctx.beginPath();
        ctx.moveTo(r * 0.22, -r * 0.12);
        ctx.quadraticCurveTo(0, r * 0.24, -r * 0.36, r * 0.34);
        ctx.quadraticCurveTo(-r * 0.62, r * 0.28, -r * 0.48, r * 0.04 + Math.sin(t * 5) * r * 0.06);
        ctx.stroke();
        // Glowing red Antares heart
        drawGlowStar(ctx, r * 0.12, -r * 0.04, 6.2, '#ff5e4d', alpha, true);
        // Snapping cute claws on upper right
        for (var c = -1; c <= 1; c += 2) {
          var cx0 = r * 0.36;
          var cy0 = -r * 0.26 + c * r * 0.16;
          var gap = 0.25 + snap * 0.45;
          ctx.beginPath();
          ctx.arc(cx0, cy0, r * 0.14, gap, Math.PI * 2 - gap);
          ctx.lineTo(cx0, cy0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        break;
      }

      case 'cygnus': {
        // Luminous swan gracefully flapping wide wings across starlight ripples
        var wingY = Math.sin(t * 4.4) * r * 0.32;
        ctx.fillStyle = 'rgba(200, 240, 255, 0.32)';
        ctx.strokeStyle = 'rgba(235, 250, 255, 0.92)';
        ctx.lineWidth = 2.5;
        // Body & graceful neck
        ctx.beginPath();
        ctx.moveTo(-r * 0.45, -r * 0.1);
        ctx.quadraticCurveTo(0, 0, r * 0.52, r * 0.26);
        ctx.stroke();
        // Wide flapping wings
        ctx.beginPath();
        ctx.moveTo(-r * 0.1, 0);
        ctx.quadraticCurveTo(-r * 0.35, -r * 0.62 + wingY, r * 0.14, -r * 0.52 + wingY);
        ctx.quadraticCurveTo(r * 0.18, -r * 0.12, 0, 0);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, r * 0.05);
        ctx.quadraticCurveTo(-r * 0.28, r * 0.62 - wingY * 0.8, r * 0.24, r * 0.45 - wingY * 0.8);
        ctx.quadraticCurveTo(r * 0.15, r * 0.14, 0, r * 0.05);
        ctx.fill();
        ctx.stroke();
        // Drifting star feathers
        for (var f = 0; f < 3; f++) {
          var fp = (t * 0.9 + f * 0.33) % 1;
          drawGlowStar(ctx, -r * 0.2 - fp * r * 0.5, (f - 1) * r * 0.22 + Math.sin(t * 4 + f) * 6, 2.5, '#d8f4ff', (1 - fp) * alpha, false);
        }
        break;
      }

      case 'lyra': {
        // Golden harp plucking itself with floating musical notes!
        ctx.strokeStyle = '#ffe28a';
        ctx.fillStyle = 'rgba(255, 224, 132, 0.24)';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-r * 0.34, r * 0.42);
        ctx.quadraticCurveTo(-r * 0.54, -r * 0.16, -r * 0.22, -r * 0.45);
        ctx.lineTo(r * 0.22, -r * 0.45);
        ctx.quadraticCurveTo(r * 0.54, -r * 0.16, r * 0.34, r * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Vibrating strings
        for (var st = -1; st <= 1; st++) {
          var vib = Math.sin(t * 18 + st * 2) * 3.5;
          ctx.strokeStyle = 'rgba(255, 250, 215, 0.88)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(st * r * 0.14, -r * 0.38);
          ctx.quadraticCurveTo(st * r * 0.14 + vib, 0, st * r * 0.14, r * 0.36);
          ctx.stroke();
        }
        // Floating musical notes
        ctx.font = '700 ' + Math.round(r * 0.34) + 'px system-ui, sans-serif';
        ctx.textAlign = 'center';
        for (var n = 0; n < 3; n++) {
          var np = (t * 0.85 + n * 0.33) % 1;
          ctx.fillStyle = 'rgba(180, 238, 255, ' + ((1 - np) * 0.95) + ')';
          ctx.fillText(n % 2 === 0 ? '♪' : '♫', (n - 1) * r * 0.32 + Math.sin(np * 5) * 8, -r * 0.25 - np * r * 0.72);
        }
        break;
      }

      case 'aquila': {
        // Majestic star-eagle soaring with sweeping wings & wind lines
        var soar = Math.sin(t * 5.0) * r * 0.22;
        ctx.fillStyle = 'rgba(165, 224, 255, 0.28)';
        ctx.strokeStyle = '#b4e8ff';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.25);
        ctx.quadraticCurveTo(r * 0.45, -r * 0.55 + soar, r * 0.82, -r * 0.1 + soar);
        ctx.quadraticCurveTo(r * 0.42, r * 0.15, 0, r * 0.34);
        ctx.quadraticCurveTo(-r * 0.42, r * 0.15, -r * 0.82, -r * 0.1 + soar);
        ctx.quadraticCurveTo(-r * 0.45, -r * 0.55 + soar, 0, -r * 0.25);
        ctx.fill();
        ctx.stroke();
        // Wind streaks
        ctx.strokeStyle = 'rgba(255, 240, 180, 0.55)';
        ctx.lineWidth = 1.8;
        for (var wl = -1; wl <= 1; wl += 2) {
          var wp = (t * 1.4 + (wl > 0 ? 0.5 : 0)) % 1;
          ctx.beginPath();
          ctx.moveTo(wl * r * 0.45, r * 0.1 + wp * r * 0.55);
          ctx.lineTo(wl * r * 0.45, r * 0.28 + wp * r * 0.55);
          ctx.stroke();
        }
        break;
      }

      case 'sagittarius': {
        // Cozy star-teapot tilting gently & puffing Milky Way steam!
        var pour = Math.sin(t * 3.4) * 0.14;
        ctx.save();
        ctx.rotate(pour);
        ctx.fillStyle = 'rgba(255, 218, 138, 0.28)';
        ctx.strokeStyle = '#ffe08a';
        ctx.lineWidth = 2.6;
        // Pot body
        ctx.beginPath();
        ctx.ellipse(0, r * 0.12, r * 0.36, r * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Lid
        ctx.beginPath();
        ctx.arc(0, -r * 0.18, r * 0.16, Math.PI, 0);
        ctx.stroke();
        // Spout on right
        ctx.beginPath();
        ctx.moveTo(r * 0.3, r * 0.04);
        ctx.quadraticCurveTo(r * 0.54, -r * 0.06, r * 0.58, -r * 0.22);
        ctx.stroke();
        // Handle on left
        ctx.beginPath();
        ctx.arc(-r * 0.38, r * 0.08, r * 0.16, Math.PI * 0.5, Math.PI * 1.5);
        ctx.stroke();
        ctx.restore();
        // Steam clouds rising from spout
        for (var sm = 0; sm < 3; sm++) {
          var sp = (t * 0.9 + sm * 0.33) % 1;
          ctx.fillStyle = 'rgba(200, 238, 255, ' + ((1 - sp) * 0.52) + ')';
          ctx.beginPath();
          ctx.arc(r * 0.58 + sp * r * 0.22, -r * 0.28 - sp * r * 0.55, r * (0.09 + sp * 0.12), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'cassiopeia': {
        // Smiling queen on W-throne adjusting tiny crown & waving sparkling fan!
        ctx.strokeStyle = '#ffdca0';
        ctx.lineWidth = 2.8;
        // Golden W throne glow
        ctx.beginPath();
        ctx.moveTo(-r * 0.58, -r * 0.1);
        ctx.lineTo(-r * 0.3, r * 0.28);
        ctx.lineTo(0, -r * 0.04);
        ctx.lineTo(r * 0.3, r * 0.28);
        ctx.lineTo(r * 0.58, -r * 0.1);
        ctx.stroke();
        // Cute queen crown bobbing on top
        ctx.fillStyle = 'rgba(255, 224, 130, 0.55)';
        ctx.beginPath();
        ctx.moveTo(-r * 0.2, -r * 0.24);
        ctx.lineTo(-r * 0.24, -r * 0.44);
        ctx.lineTo(-r * 0.08, -r * 0.32);
        ctx.lineTo(0, -r * 0.48);
        ctx.lineTo(r * 0.08, -r * 0.32);
        ctx.lineTo(r * 0.24, -r * 0.44);
        ctx.lineTo(r * 0.2, -r * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Sparkling waving hand-mirror
        var wave = Math.sin(t * 6) * 0.35;
        ctx.save();
        ctx.translate(r * 0.42, -r * 0.22);
        ctx.rotate(wave);
        ctx.fillStyle = 'rgba(180, 236, 255, 0.55)';
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.14, r * 0.12, r * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'ursa_minor': {
        // Cute little baby bear waving paws beside spinning Polaris compass!
        var waveU = Math.sin(t * 7) * 0.3;
        // Baby bear head
        ctx.fillStyle = 'rgba(190, 228, 255, 0.36)';
        ctx.strokeStyle = '#d4eeff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(r * 0.06, -r * 0.22, r * 0.11, 0, Math.PI * 2);
        ctx.arc(r * 0.34, -r * 0.22, r * 0.11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(r * 0.2, -r * 0.04, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Waving tiny paw
        ctx.save();
        ctx.translate(r * 0.44, r * 0.04);
        ctx.rotate(waveU);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.1, r * 0.09, r * 0.14, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        // Spinning North-Star compass needle on the left
        ctx.save();
        ctx.translate(-r * 0.42, -r * 0.08);
        ctx.rotate(t * 1.8);
        drawGlowStar(ctx, 0, 0, 6, '#ffe694', alpha, true);
        ctx.restore();
        break;
      }

      case 'pegasus': {
        // Winged star-horse galloping buoyantly through clouds!
        var gallop = Math.sin(t * 7) * r * 0.12;
        var wFlap = Math.sin(t * 7 + 0.6) * 0.35;
        ctx.fillStyle = 'rgba(210, 210, 255, 0.30)';
        ctx.strokeStyle = '#dedcff';
        ctx.lineWidth = 2.4;
        // Body
        ctx.beginPath();
        ctx.ellipse(0, gallop * 0.5, r * 0.42, r * 0.24, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Horse head/neck
        ctx.beginPath();
        ctx.moveTo(r * 0.28, -r * 0.06 + gallop * 0.5);
        ctx.lineTo(r * 0.52, -r * 0.36 + gallop * 0.3);
        ctx.lineTo(r * 0.66, -r * 0.22 + gallop * 0.3);
        ctx.stroke();
        // Feathered wing
        ctx.save();
        ctx.translate(0, -r * 0.1 + gallop * 0.4);
        ctx.rotate(wFlap);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-r * 0.45, -r * 0.64, -r * 0.68, -r * 0.12);
        ctx.quadraticCurveTo(-r * 0.3, r * 0.08, 0, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'andromeda': {
        // Twirling stardust ribbons & blooming mini spiral galaxy!
        for (var rb = 0; rb < 2; rb++) {
          ctx.strokeStyle = rb === 0 ? 'rgba(214, 184, 255, 0.82)' : 'rgba(170, 224, 255, 0.72)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (var a = 0; a <= 24; a++) {
            var u = a / 24;
            var rx = (u - 0.5) * r * 1.4;
            var ry = Math.sin(u * Math.PI * 3 + t * 5 + rb * Math.PI) * r * 0.22;
            if (a === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.stroke();
        }
        // Blooming tiny spiral galaxy above
        ctx.save();
        ctx.translate(0, -r * 0.38);
        ctx.rotate(t * 1.4);
        ctx.scale(1.6, 0.65);
        var ag = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 0.26);
        ag.addColorStop(0, '#fff9e6');
        ag.addColorStop(0.5, 'rgba(204, 178, 255, 0.6)');
        ag.addColorStop(1, 'rgba(170, 160, 255, 0)');
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'piscis_austrinus': {
        // Joyful swimming star-fish blowing 3 luminous bubbles!
        var swimX = Math.sin(t * 3.8) * r * 0.14;
        var tailWag = Math.sin(t * 9) * r * 0.14;
        ctx.save();
        ctx.translate(swimX, 0);
        ctx.fillStyle = 'rgba(145, 224, 255, 0.34)';
        ctx.strokeStyle = '#9ee8ff';
        ctx.lineWidth = 2.4;
        // Fish body
        ctx.beginPath();
        ctx.ellipse(-r * 0.06, 0, r * 0.42, r * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Wagging tail
        ctx.beginPath();
        ctx.moveTo(r * 0.34, 0);
        ctx.lineTo(r * 0.62, -r * 0.24 + tailWag);
        ctx.lineTo(r * 0.62, r * 0.24 + tailWag);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Eye
        drawGlowStar(ctx, -r * 0.28, -r * 0.04, 3.8, '#ffffff', alpha, false);
        ctx.restore();
        // Rising luminous bubbles
        for (var b = 0; b < 3; b++) {
          var bp = (t * 1.1 + b * 0.33) % 1;
          ctx.strokeStyle = 'rgba(180, 240, 255, ' + ((1 - bp) * 0.9) + ')';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(-r * 0.56 + Math.sin(bp * 6 + b) * 6, -bp * r * 0.72, 3.5 + b * 1.8, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }

      case 'orion': {
        // Hero drawing shimmering starlight bow & launching a gentle shooting-star arc!
        var pull = 0.5 + 0.5 * Math.sin(t * 4.5);
        ctx.strokeStyle = '#a8e8ff';
        ctx.lineWidth = 2.8;
        // Curved starlight bow on right
        ctx.beginPath();
        ctx.arc(r * 0.18, 0, r * 0.5, -Math.PI * 0.38, Math.PI * 0.38);
        ctx.stroke();
        // Bowstring
        ctx.strokeStyle = 'rgba(255, 242, 190, 0.8)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(r * 0.18 + Math.cos(-Math.PI * 0.38) * r * 0.5, Math.sin(-Math.PI * 0.38) * r * 0.5);
        ctx.lineTo(r * 0.26 - pull * r * 0.28, 0);
        ctx.lineTo(r * 0.18 + Math.cos(Math.PI * 0.38) * r * 0.5, Math.sin(Math.PI * 0.38) * r * 0.5);
        ctx.stroke();
        // Glowing shooting star arrow gliding out
        var ap = (t * 0.95) % 1;
        var ax = r * 0.15 + ap * r * 0.9;
        ctx.strokeStyle = 'rgba(255, 232, 138, ' + (1 - ap * 0.7) + ')';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(ax - r * 0.28, 0);
        ctx.lineTo(ax, 0);
        ctx.stroke();
        drawGlowStar(ctx, ax, 0, 4.5, '#ffe896', (1 - ap * 0.6) * alpha, true);
        break;
      }

      case 'auriga': {
        // Cute little star-goat kid hopping happily (pyon pyon!)
        var hopA = Math.abs(Math.sin(t * 6.2)) * r * 0.26;
        ctx.save();
        ctx.translate(0, -hopA);
        ctx.fillStyle = 'rgba(255, 238, 175, 0.34)';
        ctx.strokeStyle = '#ffe89a';
        ctx.lineWidth = 2.4;
        // Cute goat body + head
        ctx.beginPath();
        ctx.ellipse(-r * 0.05, r * 0.12, r * 0.3, r * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(r * 0.28, -r * 0.08, r * 0.17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Tiny cute horns
        ctx.beginPath();
        ctx.moveTo(r * 0.22, -r * 0.22);
        ctx.lineTo(r * 0.16, -r * 0.36);
        ctx.moveTo(r * 0.34, -r * 0.22);
        ctx.lineTo(r * 0.4, -r * 0.36);
        ctx.stroke();
        ctx.restore();
        // Little landing sparkles
        drawGlowStar(ctx, -r * 0.2, r * 0.42, 3, '#ffe896', alpha * 0.8, false);
        drawGlowStar(ctx, r * 0.22, r * 0.42, 3, '#ffe896', alpha * 0.8, false);
        break;
      }

      case 'taurus': {
        // Friendly sturdy star-bull nodding glowing horns + 2 cute steam puffs!
        var nod = Math.sin(t * 5.2) * 0.14;
        ctx.save();
        ctx.rotate(nod);
        ctx.fillStyle = 'rgba(255, 198, 145, 0.30)';
        ctx.strokeStyle = '#ffbe7d';
        ctx.lineWidth = 2.8;
        // Bull face V-shape
        ctx.beginPath();
        ctx.moveTo(-r * 0.28, -r * 0.16);
        ctx.lineTo(r * 0.28, -r * 0.16);
        ctx.lineTo(r * 0.14, r * 0.28);
        ctx.lineTo(-r * 0.14, r * 0.28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Big graceful curved horns
        ctx.beginPath();
        ctx.moveTo(-r * 0.24, -r * 0.16);
        ctx.quadraticCurveTo(-r * 0.62, -r * 0.26, -r * 0.52, -r * 0.56);
        ctx.moveTo(r * 0.24, -r * 0.16);
        ctx.quadraticCurveTo(r * 0.62, -r * 0.26, r * 0.52, -r * 0.56);
        ctx.stroke();
        drawGlowStar(ctx, r * 0.1, -r * 0.02, 4.5, '#ff8547', alpha, true);
        ctx.restore();
        // Two cute puff clouds from nostrils
        for (var pf = -1; pf <= 1; pf += 2) {
          var pp = (t * 1.4) % 1;
          ctx.fillStyle = 'rgba(230, 245, 255, ' + ((1 - pp) * 0.55) + ')';
          ctx.beginPath();
          ctx.arc(pf * (r * 0.16 + pp * r * 0.34), r * 0.24 + pp * r * 0.12, r * (0.07 + pp * 0.09), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'canis_major': {
        // Joyful star-puppy leaping & wagging tail fast with Sirius star-ball!
        var leap = Math.abs(Math.sin(t * 5.8)) * r * 0.18;
        var wag = Math.sin(t * 16) * 0.45;
        ctx.save();
        ctx.translate(0, -leap);
        ctx.fillStyle = 'rgba(165, 232, 255, 0.32)';
        ctx.strokeStyle = '#a8ecff';
        ctx.lineWidth = 2.5;
        // Puppy body & head
        ctx.beginPath();
        ctx.ellipse(-r * 0.06, r * 0.1, r * 0.34, r * 0.2, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(r * 0.26, -r * 0.12, r * 0.19, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Floppy cute ear
        ctx.beginPath();
        ctx.ellipse(r * 0.14, -r * 0.08, r * 0.07, r * 0.14, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Fast wagging tail
        ctx.save();
        ctx.translate(-r * 0.38, r * 0.04);
        ctx.rotate(wag);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-r * 0.24, -r * 0.22);
        ctx.stroke();
        ctx.restore();
        ctx.restore();
        // Sparkling Sirius ball bouncing ahead
        drawGlowStar(ctx, r * 0.56, -r * 0.24 - Math.abs(Math.sin(t * 5.8 + 0.5)) * r * 0.2, 5.5, '#b4f4ff', alpha, true);
        break;
      }

      case 'gemini': {
        // Two cheerful star-twins holding hands & jumping together with a high-five sparkle!
        var jump = Math.abs(Math.sin(t * 5.4)) * r * 0.22;
        ctx.strokeStyle = '#d4eeff';
        ctx.fillStyle = 'rgba(210, 236, 255, 0.34)';
        ctx.lineWidth = 2.5;
        for (var g = -1; g <= 1; g += 2) {
          var gx = g * r * 0.3;
          var gy = -jump;
          // Head
          ctx.beginPath();
          ctx.arc(gx, gy - r * 0.26, r * 0.16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Body
          ctx.beginPath();
          ctx.ellipse(gx, gy + r * 0.12, r * 0.15, r * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Inner hand reaching to center
          ctx.beginPath();
          ctx.moveTo(gx - g * r * 0.12, gy + r * 0.02);
          ctx.lineTo(0, gy - r * 0.08);
          ctx.stroke();
        }
        drawGlowStar(ctx, 0, -jump - r * 0.08, 5.2, '#ffe896', alpha, true);
        break;
      }

      default: {
        // Joyful starlight sparkle bloom fallback
        for (var k = 0; k < 6; k++) {
          var ka = t * 2 + (k / 6) * Math.PI * 2;
          drawGlowStar(ctx, Math.cos(ka) * r * 0.45, Math.sin(ka) * r * 0.45, 4, '#ffe896', alpha, true);
        }
        break;
      }
    }

    ctx.restore();
  }

  // =========================================================================
  // 9. Wordless Mime Lifecycle (Hybrid: drawMime(ctx) OR self-managed overlay)
  // =========================================================================
  function ensureMimeCanvas() {
    if (state.mimeCanvas || typeof document === 'undefined' || !document.body) return;
    var c = document.createElement('canvas');
    c.id = 'story-mime-overlay';
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;z-index:5;pointer-events:none;display:block;';
    document.body.appendChild(c);
    state.mimeCanvas = c;
    state.mimeCtx = c.getContext('2d');
    resizeMimeCanvas();
  }

  function resizeMimeCanvas() {
    if (!state.mimeCanvas || !state.mimeCtx) return;
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var w = global.innerWidth || 1024;
    var h = global.innerHeight || 768;
    state.mimeCanvas.width = Math.max(1, Math.floor(w * dpr));
    state.mimeCanvas.height = Math.max(1, Math.floor(h * dpr));
    state.mimeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawActiveMimesToContext(ctx, now) {
    var t = now * 0.001;
    for (var i = state.activeMimes.length - 1; i >= 0; i--) {
      var m = state.activeMimes[i];
      var elapsed = (now - m.startTime) * 0.001;
      if (elapsed >= m.duration) {
        state.activeMimes.splice(i, 1);
        continue;
      }
      var prog = clamp(elapsed / m.duration, 0, 1);
      var fadeIn = clamp(elapsed / 0.45, 0, 1);
      var fadeOut = clamp((m.duration - elapsed) / 0.65, 0, 1);
      var alpha = fadeIn * fadeOut * 0.92;
      drawMimeCharacter(ctx, m.id, m.cx, m.cy, m.size, t, prog, alpha);
    }
  }

  function runMimeOverlayLoop(now) {
    if (state.activeMimes.length === 0) {
      if (state.mimeCtx && state.mimeCanvas) {
        state.mimeCtx.clearRect(0, 0, global.innerWidth || 1024, global.innerHeight || 768);
      }
      state.mimeRafId = 0;
      return;
    }

    state.mimeRafId = global.requestAnimationFrame(runMimeOverlayLoop);

    // If game.js already called Story.drawMime(ctx, now) this frame, keep overlay clear!
    if (now - state.externalDrawFrameStamp < 80) {
      if (state.mimeCtx && state.mimeCanvas) {
        state.mimeCtx.clearRect(0, 0, global.innerWidth || 1024, global.innerHeight || 768);
      }
      return;
    }

    ensureMimeCanvas();
    if (!state.mimeCtx) return;
    state.mimeCtx.clearRect(0, 0, global.innerWidth || 1024, global.innerHeight || 768);
    drawActiveMimesToContext(state.mimeCtx, now);
  }

  function playMime(constellationOrId, targetBounds, options) {
    var id =
      typeof constellationOrId === 'string'
        ? constellationOrId
        : constellationOrId && constellationOrId.id
        ? constellationOrId.id
        : 'default';
    var b = targetBounds || {};
    var w = global.innerWidth || 1024;
    var h = global.innerHeight || 768;
    var cx = Number.isFinite(b.cx) ? b.cx : Number.isFinite(b.x) ? b.x : w * 0.5;
    var cy = Number.isFinite(b.cy) ? b.cy : Number.isFinite(b.y) ? b.y : h * 0.44;
    var size = Number.isFinite(b.size) ? b.size : 170;
    var duration = options && Number.isFinite(options.duration) ? options.duration : 3.2;

    // Replace existing mime for same constellation if re-triggered
    for (var i = state.activeMimes.length - 1; i >= 0; i--) {
      if (state.activeMimes[i].id === id) state.activeMimes.splice(i, 1);
    }

    state.activeMimes.push({
      id: id,
      cx: cx,
      cy: cy,
      size: size,
      startTime: global.performance ? global.performance.now() : Date.now(),
      duration: duration
    });

    if (!state.mimeRafId && typeof global.requestAnimationFrame === 'function') {
      state.mimeRafId = global.requestAnimationFrame(runMimeOverlayLoop);
    }
  }

  function drawMime(ctx, now) {
    if (!ctx) return;
    var ts = now || (global.performance ? global.performance.now() : Date.now());
    state.externalDrawFrameStamp = ts;
    if (state.activeMimes.length === 0) return;
    drawActiveMimesToContext(ctx, ts);
  }

  function stopMimes() {
    state.activeMimes = [];
    if (state.mimeRafId && typeof global.cancelAnimationFrame === 'function') {
      global.cancelAnimationFrame(state.mimeRafId);
      state.mimeRafId = 0;
    }
    if (state.mimeCtx && state.mimeCanvas) {
      state.mimeCtx.clearRect(0, 0, global.innerWidth || 1024, global.innerHeight || 768);
    }
  }

  // =========================================================================
  // 10. Kamishibai DOM UI (iPad Landscape Theater Frame, Picture-First)
  // =========================================================================
  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.story-v2-overlay {',
      '  position: fixed; inset: 0; z-index: 60;',
      '  display: flex; align-items: center; justify-content: center;',
      '  background: rgba(3, 6, 18, 0.84);',
      '  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);',
      '  opacity: 0; pointer-events: none; transition: opacity 0.28s ease;',
      '  padding: max(12px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left));',
      '  font-family: "Hiragino Maru Gothic ProN", "Yu Maru Gothic", "Rounded Mplus 1c", system-ui, sans-serif;',
      '  touch-action: manipulation;',
      '}',
      '.story-v2-overlay.open { opacity: 1; pointer-events: auto; }',
      '.story-v2-theater {',
      '  position: relative; width: min(94vw, 980px); height: min(92vh, 660px);',
      '  display: flex; flex-direction: column; gap: 10px;',
      '  padding: 14px 18px 14px; border-radius: 28px;',
      '  background: linear-gradient(160deg, #271b16 0%, #191224 42%, #121836 100%);',
      '  border: 3px solid rgba(255, 214, 128, 0.52);',
      '  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 240, 190, 0.25);',
      '  color: #fff8e6;',
      '}',
      '.story-v2-header {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-shrink: 0;',
      '}',
      '.story-v2-title-wrap { display: flex; align-items: center; gap: 10px; min-width: 0; }',
      '.story-v2-icon { font-size: 28px; line-height: 1; }',
      '.story-v2-title { font-size: clamp(20px, 2.6vw, 28px); font-weight: 800; letter-spacing: 0.05em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
      '.story-v2-picker { display: flex; align-items: center; gap: 6px; overflow-x: auto; padding: 2px 4px; }',
      '.story-v2-pick-btn {',
      '  width: 38px; height: 38px; border-radius: 999px; flex-shrink: 0;',
      '  border: 1.5px solid rgba(255, 224, 138, 0.3); background: rgba(255, 255, 255, 0.08);',
      '  font-size: 19px; cursor: pointer; display: flex; align-items: center; justify-content: center;',
      '  transition: transform 0.15s ease, border-color 0.2s ease, background 0.2s ease;',
      '}',
      '.story-v2-pick-btn.active { border-color: #ffd866; background: rgba(255, 214, 96, 0.28); transform: scale(1.1); }',
      '.story-v2-pick-btn.today { box-shadow: 0 0 12px rgba(255, 214, 96, 0.55); }',
      '.story-v2-close {',
      '  width: 44px; height: 44px; border-radius: 999px; flex-shrink: 0;',
      '  border: 1.5px solid rgba(255, 255, 255, 0.3); background: rgba(255, 255, 255, 0.12);',
      '  color: #fff; font-size: 22px; font-weight: 800; cursor: pointer;',
      '  display: flex; align-items: center; justify-content: center;',
      '}',
      '.story-v2-stage-wrap {',
      '  position: relative; flex: 1 1 auto; min-height: 0; border-radius: 20px; overflow: hidden;',
      '  border: 2px solid rgba(255, 226, 150, 0.32); background: #05091c;',
      '  box-shadow: inset 0 0 36px rgba(0, 0, 0, 0.65);',
      '}',
      '.story-v2-canvas { width: 100%; height: 100%; display: block; cursor: pointer; }',
      '.story-v2-nav {',
      '  position: absolute; top: 50%; transform: translateY(-50%);',
      '  width: 56px; height: 76px; border-radius: 22px;',
      '  border: 2px solid rgba(255, 226, 140, 0.5); background: rgba(12, 20, 52, 0.68);',
      '  color: #fff6d2; font-size: 28px; font-weight: 800; cursor: pointer;',
      '  display: flex; align-items: center; justify-content: center;',
      '  transition: transform 0.15s ease, opacity 0.2s ease;',
      '}',
      '.story-v2-nav:active { transform: translateY(-50%) scale(0.92); }',
      '.story-v2-nav.prev { left: 10px; }',
      '.story-v2-nav.next { right: 10px; background: linear-gradient(135deg, rgba(255, 224, 120, 0.9), rgba(255, 184, 64, 0.88)); color: #1f1400; border-color: #fff2b2; }',
      '.story-v2-nav[hidden] { display: none; }',
      '.story-v2-footer {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-shrink: 0;',
      '}',
      '.story-v2-speak-btn {',
      '  width: 48px; height: 48px; border-radius: 999px; flex-shrink: 0;',
      '  border: 1.5px solid rgba(156, 228, 255, 0.55); background: rgba(24, 48, 96, 0.72);',
      '  color: #e8f8ff; font-size: 22px; cursor: pointer;',
      '  display: flex; align-items: center; justify-content: center;',
      '}',
      '.story-v2-caption-box { flex: 1; text-align: center; min-width: 0; }',
      '.story-v2-caption { font-size: clamp(20px, 2.5vw, 28px); font-weight: 800; color: #fff8dc; text-shadow: 0 2px 8px rgba(0,0,0,0.6); }',
      '.story-v2-skytip { font-size: 13px; color: #bfe4ff; margin-top: 2px; }',
      '.story-v2-dots { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }',
      '.story-v2-dot { width: 12px; height: 12px; border-radius: 999px; background: rgba(255, 255, 255, 0.25); transition: transform 0.2s ease, background 0.2s ease; }',
      '.story-v2-dot.active { background: #ffd866; transform: scale(1.25); }',
      '.story-v2-hud-btn {',
      '  position: relative; pointer-events: auto; display: inline-flex; align-items: center; gap: 6px;',
      '  padding: 8px 14px; border-radius: 999px; cursor: pointer;',
      '  background: rgba(12, 20, 48, 0.62); border: 1px solid rgba(255, 224, 138, 0.42);',
      '  color: #fff8e0; font: inherit; font-size: 14px; font-weight: 700;',
      '  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);',
      '}',
      '.story-v2-hud-badge {',
      '  position: absolute; top: -4px; right: -4px; width: 14px; height: 14px; border-radius: 999px;',
      '  background: #ff6b6b; border: 2px solid #fff6d6; box-shadow: 0 0 10px rgba(255, 110, 110, 0.85);',
      '}',
      '.story-v2-hud-badge[hidden] { display: none; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function ensureOverlay() {
    if (state.overlayEl || typeof document === 'undefined' || !document.body) return;
    injectStyles();

    var overlay = document.createElement('div');
    overlay.className = 'story-v2-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'ほしぞら かみしばい');

    overlay.innerHTML = [
      '<div class="story-v2-theater">',
      '  <div class="story-v2-header">',
      '    <div class="story-v2-title-wrap">',
      '      <span class="story-v2-icon" aria-hidden="true">📖</span>',
      '      <span class="story-v2-title"></span>',
      '    </div>',
      '    <div class="story-v2-picker" aria-label="おはなしを えらぶ"></div>',
      '    <button type="button" class="story-v2-close" aria-label="とじる">✕</button>',
      '  </div>',
      '  <div class="story-v2-stage-wrap">',
      '    <canvas class="story-v2-canvas"></canvas>',
      '    <button type="button" class="story-v2-nav prev" aria-label="まえへ">◀</button>',
      '    <button type="button" class="story-v2-nav next" aria-label="つぎへ">▶</button>',
      '  </div>',
      '  <div class="story-v2-footer">',
      '    <button type="button" class="story-v2-speak-btn" aria-label="もういちど きく">🔊</button>',
      '    <div class="story-v2-caption-box">',
      '      <div class="story-v2-caption"></div>',
      '      <div class="story-v2-skytip"></div>',
      '    </div>',
      '    <div class="story-v2-dots" aria-hidden="true"></div>',
      '  </div>',
      '</div>'
    ].join('');

    var parent = config.container || document.body;
    parent.appendChild(overlay);

    state.overlayEl = overlay;
    state.stageCanvas = overlay.querySelector('.story-v2-canvas');
    state.stageCtx = state.stageCanvas.getContext('2d');
    state.titleEl = overlay.querySelector('.story-v2-title');
    state.iconEl = overlay.querySelector('.story-v2-icon');
    state.pickerEl = overlay.querySelector('.story-v2-picker');
    state.captionEl = overlay.querySelector('.story-v2-caption');
    state.skyTipEl = overlay.querySelector('.story-v2-skytip');
    state.dotsEl = overlay.querySelector('.story-v2-dots');
    state.prevBtn = overlay.querySelector('.story-v2-nav.prev');
    state.nextBtn = overlay.querySelector('.story-v2-nav.next');

    overlay.querySelector('.story-v2-close').addEventListener('click', function (ev) {
      ev.stopPropagation();
      close();
    });
    overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay) close();
    });
    state.prevBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      prevPage();
    });
    state.nextBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      nextPage();
    });
    overlay.querySelector('.story-v2-speak-btn').addEventListener('click', function (ev) {
      ev.stopPropagation();
      replayVoice();
    });

    // Tapping stage spawns sparkles + advances on right side (5yo friendly!)
    state.stageCanvas.addEventListener('pointerdown', function (ev) {
      ev.stopPropagation();
      var rect = state.stageCanvas.getBoundingClientRect();
      var x = ev.clientX - rect.left;
      var y = ev.clientY - rect.top;
      for (var i = 0; i < 12; i++) {
        var a = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
        var sp = 40 + Math.random() * 90;
        state.sparkles.push({
          x: x,
          y: y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0,
          maxLife: 0.65
        });
      }
      if (x > rect.width * 0.68) {
        nextPage();
      } else if (x < rect.width * 0.22 && state.pageIndex > 0) {
        prevPage();
      }
    });
  }

  function resizeStageCanvas() {
    if (!state.stageCanvas || !state.stageCtx) return;
    var rect = state.stageCanvas.getBoundingClientRect();
    var w = Math.max(320, Math.round(rect.width || 640));
    var h = Math.max(200, Math.round(rect.height || 380));
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    state.stageW = w;
    state.stageH = h;
    state.stageCanvas.width = Math.floor(w * dpr);
    state.stageCanvas.height = Math.floor(h * dpr);
    state.stageCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function renderStoryPicker() {
    if (!state.pickerEl) return;
    state.pickerEl.innerHTML = '';
    var todayStory = getTodayStory();
    for (var i = 0; i < STORIES.length; i++) {
      (function (idx, st) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'story-v2-pick-btn' + (idx === state.storyIndex ? ' active' : '') + (st.id === todayStory.id ? ' today' : '');
        btn.textContent = st.icon;
        btn.setAttribute('aria-label', st.title);
        btn.title = st.title;
        btn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          selectStory(idx);
        });
        state.pickerEl.appendChild(btn);
      })(i, STORIES[i]);
    }
  }

  function syncPageUI(speakNow) {
    var story = STORIES[state.storyIndex] || STORIES[0];
    var page = story.pages[state.pageIndex] || story.pages[0];
    state.pageStartTime = global.performance ? global.performance.now() : Date.now();

    if (state.iconEl) state.iconEl.textContent = story.icon;
    if (state.titleEl) state.titleEl.textContent = story.title;
    if (state.captionEl) state.captionEl.textContent = page.caption;

    var isLast = state.pageIndex >= story.pages.length - 1;
    if (state.skyTipEl) {
      state.skyTipEl.textContent = isLast ? '✨ ' + story.skyTip : '';
    }
    if (state.prevBtn) state.prevBtn.hidden = state.pageIndex <= 0;
    if (state.nextBtn) state.nextBtn.textContent = isLast ? '★' : '▶';

    if (state.dotsEl) {
      state.dotsEl.innerHTML = '';
      for (var i = 0; i < story.pages.length; i++) {
        var dot = document.createElement('span');
        dot.className = 'story-v2-dot' + (i === state.pageIndex ? ' active' : '');
        state.dotsEl.appendChild(dot);
      }
    }

    renderStoryPicker();

    if (isLast) {
      markStoryRead(story.id);
    }

    if (speakNow) {
      speakText(page.voice, story.id, state.pageIndex);
    }
  }

  function renderStageLoop(now) {
    if (!state.isOpen) {
      state.rafId = 0;
      return;
    }
    state.rafId = global.requestAnimationFrame(renderStageLoop);
    if (!state.stageCtx) return;

    var story = STORIES[state.storyIndex] || STORIES[0];
    var page = story.pages[state.pageIndex] || story.pages[0];
    var t = now * 0.001;
    var elapsed = Math.max(0, (now - state.pageStartTime) * 0.001);

    renderKamishibaiScene(state.stageCtx, state.stageW, state.stageH, page.scene, t, elapsed);

    // Draw interactive tap sparkles
    var dt = 0.016;
    for (var i = state.sparkles.length - 1; i >= 0; i--) {
      var sp = state.sparkles[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        state.sparkles.splice(i, 1);
        continue;
      }
      var a = 1 - sp.life / sp.maxLife;
      drawGlowStar(state.stageCtx, sp.x, sp.y, 2.5 * a + 1, '#ffe694', a, false);
    }
  }

  function selectStory(idx) {
    state.storyIndex = ((idx % STORIES.length) + STORIES.length) % STORIES.length;
    state.pageIndex = 0;
    playChime('open');
    syncPageUI(true);
  }

  function open(storyIdOrOptions) {
    ensureOverlay();
    var targetId = null;
    if (typeof storyIdOrOptions === 'string') {
      targetId = storyIdOrOptions;
    } else if (storyIdOrOptions && typeof storyIdOrOptions === 'object') {
      targetId = storyIdOrOptions.storyId || storyIdOrOptions.id || null;
      if (!targetId && storyIdOrOptions.season) {
        targetId = getSeasonStory(storyIdOrOptions.season).id;
      }
    }

    var idx = 0;
    if (targetId) {
      for (var i = 0; i < STORIES.length; i++) {
        if (STORIES[i].id === targetId) {
          idx = i;
          break;
        }
      }
    } else {
      var today = getTodayStory();
      idx = STORIES.indexOf(today);
      if (idx < 0) idx = 0;
    }

    state.storyIndex = idx;
    state.pageIndex = 0;
    state.isOpen = true;
    state.sparkles = [];

    if (state.overlayEl) {
      state.overlayEl.classList.add('open');
      resizeStageCanvas();
    }

    playChime('open');
    syncPageUI(true);

    if (!state.rafId && typeof global.requestAnimationFrame === 'function') {
      state.rafId = global.requestAnimationFrame(renderStageLoop);
    }
    if (typeof config.onOpen === 'function') {
      try {
        config.onOpen(STORIES[state.storyIndex]);
      } catch (_) {}
    }
    return STORIES[state.storyIndex];
  }

  function openToday(options) {
    var today = getTodayStory();
    return open(today.id);
  }

  function close() {
    if (!state.isOpen) return;
    state.isOpen = false;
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

  function nextPage() {
    var story = STORIES[state.storyIndex] || STORIES[0];
    if (state.pageIndex < story.pages.length - 1) {
      state.pageIndex += 1;
      playChime('page');
      syncPageUI(true);
    } else {
      markStoryRead(story.id);
      playChime('finish');
      close();
    }
  }

  function prevPage() {
    if (state.pageIndex > 0) {
      state.pageIndex -= 1;
      playChime('page');
      syncPageUI(true);
    }
  }

  function replayVoice() {
    var story = STORIES[state.storyIndex] || STORIES[0];
    var page = story.pages[state.pageIndex] || story.pages[0];
    speakText(page.voice, story.id, state.pageIndex);
  }

  // =========================================================================
  // 11. Optional HUD Kamishibai Button
  // =========================================================================
  function mountButton(parentEl, options) {
    if (typeof document === 'undefined') return null;
    injectStyles();
    var targetParent = parentEl || document.getElementById('hud') || document.body;
    if (!targetParent) return null;

    if (state.hudBtn && state.hudBtn.parentNode) {
      state.hudBtn.parentNode.removeChild(state.hudBtn);
    }

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'story-v2-hud-btn';
    btn.setAttribute('aria-label', 'きょうの おはなし かみしばい');
    btn.innerHTML =
      '<span aria-hidden="true">📖</span>' +
      '<span>' + ((options && options.label) || 'おはなし') + '</span>' +
      '<span class="story-v2-hud-badge" aria-hidden="true"></span>';

    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      openToday();
    });

    targetParent.appendChild(btn);
    state.hudBtn = btn;
    state.hudBadge = btn.querySelector('.story-v2-hud-badge');
    updateButtonBadge();
    return btn;
  }

  function updateButtonBadge() {
    if (!state.hudBadge) return;
    state.hudBadge.hidden = !hasNewToday();
  }

  // =========================================================================
  // 12. Resize & Lifecycle
  // =========================================================================
  function onResize() {
    if (state.isOpen) resizeStageCanvas();
    if (state.mimeCanvas) resizeMimeCanvas();
  }

  function init(options) {
    if (options && typeof options === 'object') {
      if (typeof options.getSeason === 'function') config.getSeason = options.getSeason;
      if (typeof options.getConstellations === 'function') config.getConstellations = options.getConstellations;
      if (options.container) config.container = options.container;
      if (typeof options.onOpen === 'function') config.onOpen = options.onOpen;
      if (typeof options.onClose === 'function') config.onClose = options.onClose;
      if (typeof options.speak === 'function') config.speak = options.speak;
      if (typeof options.useVoiceFiles === 'boolean') config.useVoiceFiles = options.useVoiceFiles;
    }

    if (!state.initialized && typeof global.addEventListener === 'function') {
      global.addEventListener('resize', onResize);
      state.initialized = true;
    }

    if (options && options.mountHudButton) {
      mountButton(options.hudParent || null, options.hudButtonOptions || null);
    }

    return Story;
  }

  function destroy() {
    close();
    stopMimes();
    if (state.initialized && typeof global.removeEventListener === 'function') {
      global.removeEventListener('resize', onResize);
      state.initialized = false;
    }
    if (state.overlayEl && state.overlayEl.parentNode) {
      state.overlayEl.parentNode.removeChild(state.overlayEl);
    }
    state.overlayEl = null;
    if (state.mimeCanvas && state.mimeCanvas.parentNode) {
      state.mimeCanvas.parentNode.removeChild(state.mimeCanvas);
    }
    state.mimeCanvas = null;
    state.mimeCtx = null;
    if (state.hudBtn && state.hudBtn.parentNode) {
      state.hudBtn.parentNode.removeChild(state.hudBtn);
    }
    state.hudBtn = null;
    state.hudBadge = null;
  }

  // =========================================================================
  // 13. Public API Export
  // =========================================================================
  var Story = {
    init: init,
    destroy: destroy,
    getStories: function () {
      return STORIES.map(function (s) {
        return {
          id: s.id,
          title: s.title,
          icon: s.icon,
          seasons: s.seasons.slice(),
          constellationIds: s.constellationIds.slice(),
          skyTip: s.skyTip,
          pageCount: s.pages.length
        };
      });
    },
    getTodayStory: getTodayStory,
    getSeasonStory: getSeasonStory,
    hasNewToday: hasNewToday,
    getHistory: loadHistory,
    open: open,
    openToday: openToday,
    close: close,
    isOpen: function () {
      return state.isOpen;
    },
    nextPage: nextPage,
    prevPage: prevPage,
    replayVoice: replayVoice,
    playMime: playMime,
    drawMime: drawMime,
    hasActiveMime: function () {
      return state.activeMimes.length > 0;
    },
    stopMimes: stopMimes,
    mountButton: mountButton,
    updateButtonBadge: updateButtonBadge
  };

  if (typeof global !== 'undefined') {
    global.Story = Story;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Story;
  }
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
