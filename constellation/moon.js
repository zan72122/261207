/**
 * v2/lanes/moon.js — 星座型はめゲーム v2 おつきさまの旅 & 月の日記 (レーン1: 土台担当)
 *
 * 仕様5「おつきさまの旅」:
 * - 本物の月齢計算 (Jean Meeus 簡易天体暦による太陽・月離角・月齢・輝面比・北半球見え方)
 * - 季節の空の星座のとなりを日ごとに1つずつ隣へ旅する月の位置と星の足あと表現
 * - 外で見た月の形を絵で選ぶ「月の日記」(localStorage保存・5歳児向け・文字に頼らない・iPad横画面)
 * - 外部CDN依存なし、オフスクリーンキャッシュ & shadowBlur不使用で iPad Safari 60fps 動作
 * - 既存の遊び (ドラッグ・吸着・ヒント・やさしいモード・ひらがな・声) を壊さない非干渉設計
 *
 * Public API:
 *   window.MoonTrip = {
 *     PHASES,
 *     STORAGE_KEY,
 *     init(target, options),
 *     setSeason(season, options),
 *     getSeason(),
 *     setConstellations(list),
 *     getMoonInfo(date),
 *     getDate(),
 *     getDayOffset(),
 *     setDayOffset(days, options),
 *     stepDay(delta),
 *     resetToToday(),
 *     getJourneyState(),
 *     getMoonPosition(width, height),
 *     draw(ctx, width, height, now),
 *     drawMoonPhase(ctx, x, y, r, phase, options),
 *     createMoonSVG(phase, size, options),
 *     hitTest(clientX, clientY),
 *     openDiary(options),
 *     closeDiary(),
 *     isDiaryOpen(),
 *     toggleJourneyPreview(visible),
 *     saveDiaryEntry(shapeIdOrIndex, options),
 *     getDiary(),
 *     getDiaryEntry(date),
 *     removeDiaryEntry(date),
 *     clearDiary(),
 *     getDiaryStats(),
 *     resize(),
 *     start(),
 *     stop(),
 *     destroy(),
 *     getState()
 *   }
 */
(function (global) {
  'use strict';

  // =========================================================================
  // 1. Constants, Astronomical Parameters & Seasonal Moon Journey Paths
  // =========================================================================

  var SYNODIC_MONTH = 29.530588853;
  var SIDEREAL_MONTH = 27.321661547;
  var DEG2RAD = Math.PI / 180;
  var STORAGE_KEY = 'constellation_v2_moon_diary';

  var SEASON_ALIASES = {
    spring: 'spring',
    summer: 'summer',
    autumn: 'autumn',
    fall: 'autumn',
    winter: 'winter',
    '春': 'spring',
    '夏': 'summer',
    '秋': 'autumn',
    '冬': 'winter'
  };

  /**
   * 8 iconic Northern-Hemisphere (Japan) moon phases for 5yo visual Moon Diary
   * phase: 0.0 = New, 0.25 = First Quarter (right lit), 0.5 = Full, 0.75 = Last Quarter (left lit)
   */
  var PHASES = [
    { index: 0, id: 'new',              phase: 0.00, hiragana: 'しんげつ',     shortLabel: 'まっくら',   voice: 'しんげつ' },
    { index: 1, id: 'waxing_crescent',  phase: 0.12, hiragana: 'みかづき',     shortLabel: 'みかづき',   voice: 'みかづき' },
    { index: 2, id: 'first_quarter',    phase: 0.25, hiragana: 'じょうげん',   shortLabel: 'みぎはんぶん', voice: 'みぎが ひかる はんぶんの つき' },
    { index: 3, id: 'waxing_gibbous',   phase: 0.37, hiragana: 'ふっくらつき', shortLabel: 'もうすぐまんまる', voice: 'もうすぐ まんげつの つき' },
    { index: 4, id: 'full',             phase: 0.50, hiragana: 'まんげつ',     shortLabel: 'まんまる',   voice: 'まんげつ' },
    { index: 5, id: 'waning_gibbous',   phase: 0.63, hiragana: 'かけたつき',   shortLabel: 'すこしかけ', voice: 'すこし かけた つき' },
    { index: 6, id: 'last_quarter',     phase: 0.75, hiragana: 'かげん',       shortLabel: 'ひだりはんぶん', voice: 'ひだりが ひかる はんぶんの つき' },
    { index: 7, id: 'waning_crescent',  phase: 0.88, hiragana: 'ほそいつき',   shortLabel: 'あけがたつき', voice: 'ほそい つき' }
  ];

  var SEASON_TINTS = {
    spring: { lit: [255, 248, 224], glow: [255, 232, 182], path: [255, 226, 176] },
    summer: { lit: [246, 251, 255], glow: [184, 228, 255], path: [176, 230, 255] },
    autumn: { lit: [255, 242, 198], glow: [255, 212, 134], path: [255, 224, 152] },
    winter: { lit: [242, 250, 255], glow: [176, 224, 255], path: [194, 234, 255] }
  };

  /**
   * Seasonal Moon Journey Stops (West -> East = Right -> Left, matching real nightly motion!).
   * Coordinates [nx, ny] are normalized to the playable sky region and sit neatly BESIDE
   * each seasonal constellation so they never cover puzzle targets or HUD/tray.
   */
  var SEASON_PATHS = {
    spring: [
      { id: 'leo',             hiragana: 'ししざ',         x: 0.90, y: 0.30 },
      { id: 'virgo',           hiragana: 'おとめざ',       x: 0.70, y: 0.44 },
      { id: 'bootes',          hiragana: 'うしかいざ',     x: 0.51, y: 0.36 },
      { id: 'big_dipper',      hiragana: 'ほくとしちせい', x: 0.31, y: 0.22 },
      { id: 'corona_borealis', hiragana: 'かんむりざ',     x: 0.10, y: 0.24 }
    ],
    summer: [
      { id: 'scorpius',        hiragana: 'さそりざ',       x: 0.90, y: 0.42 },
      { id: 'sagittarius',     hiragana: 'いてざ',         x: 0.64, y: 0.60 },
      { id: 'aquila',          hiragana: 'わしざ',         x: 0.51, y: 0.38 },
      { id: 'lyra',            hiragana: 'ことざ',         x: 0.39, y: 0.20 },
      { id: 'cygnus',          hiragana: 'はくちょうざ',   x: 0.11, y: 0.21 }
    ],
    autumn: [
      { id: 'pegasus',          hiragana: 'ぺがすすざ',     x: 0.87, y: 0.34 },
      { id: 'piscis_austrinus', hiragana: 'みなみのうおざ', x: 0.73, y: 0.62 },
      { id: 'ursa_minor',       hiragana: 'こぐまざ',       x: 0.54, y: 0.28 },
      { id: 'andromeda',        hiragana: 'あんどろめだざ', x: 0.36, y: 0.38 },
      { id: 'cassiopeia',       hiragana: 'かしおぺやざ',   x: 0.12, y: 0.22 }
    ],
    winter: [
      { id: 'taurus',          hiragana: 'おうしざ',       x: 0.90, y: 0.23 },
      { id: 'auriga',          hiragana: 'ぎょしゃざ',     x: 0.68, y: 0.20 },
      { id: 'orion',           hiragana: 'おりおんざ',     x: 0.63, y: 0.42 },
      { id: 'canis_major',     hiragana: 'おおいぬざ',     x: 0.37, y: 0.62 },
      { id: 'gemini',          hiragana: 'ふたござ',       x: 0.11, y: 0.22 }
    ]
  };

  // =========================================================================
  // 2. Utility Functions
  // =========================================================================

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    var inv = 1 - t;
    return 1 - inv * inv * inv;
  }

  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) * 0.5;
  }

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function rgba(rgb, a) {
    return 'rgba(' + (rgb[0] | 0) + ',' + (rgb[1] | 0) + ',' + (rgb[2] | 0) + ',' + clamp(a, 0, 1) + ')';
  }

  function normalizeSeason(season) {
    if (!season) return 'spring';
    var s = String(season).trim();
    return SEASON_ALIASES[s] || SEASON_ALIASES[s.toLowerCase()] || 'spring';
  }

  function toDateObj(input) {
    if (input instanceof Date && !isNaN(input.getTime())) {
      return new Date(input.getTime());
    }
    if (typeof input === 'string') {
      var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(input.trim());
      if (m) {
        return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 20, 0, 0, 0);
      }
      var parsed = new Date(input);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    if (typeof input === 'number' && isFinite(input)) {
      return new Date(input);
    }
    return new Date();
  }

  function formatDateKey(date) {
    var d = toDateObj(date);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    if (m.length < 2) m = '0' + m;
    if (day.length < 2) day = '0' + day;
    return y + '-' + m + '-' + day;
  }

  function formatShortDate(dateKey) {
    var parts = String(dateKey || '').split('-');
    if (parts.length !== 3) return dateKey;
    return Number(parts[1]) + '/' + Number(parts[2]);
  }

  function getLocalDaySerial(date) {
    var d = toDateObj(date);
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }

  function addDays(date, days) {
    var d = toDateObj(date);
    d.setDate(d.getDate() + (Number(days) || 0));
    return d;
  }

  // =========================================================================
  // 3. Astronomical Moon Age & Lunar Phase Engine (Meeus Simplified Ephemeris)
  // =========================================================================

  /**
   * Compute accurate lunar age, phase, illumination, waxing/waning, and sidereal longitude.
   * Based on Jean Meeus "Astronomical Algorithms" (Ch. 47/48) primary solar & lunar terms.
   * @param {Date|string|number} [date] Defaults to current date/time
   */
  function calculateMoonInfo(date) {
    var d = toDateObj(date);
    // Julian Day (UTC)
    var jd = d.getTime() / 86400000 + 2440587.5;
    var T = (jd - 2451545.0) / 36525.0;
    var T2 = T * T;
    var T3 = T2 * T;

    // Mean elongation of the Moon (degrees)
    var D = mod(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868.0, 360);
    // Sun's mean anomaly (degrees)
    var M = mod(357.5291092 + 35999.0502909 * T - 0.0001536 * T2, 360);
    // Moon's mean anomaly (degrees)
    var Mp = mod(134.9633964 + 477198.8675055 * T + 0.0087414 * T2, 360);
    // Moon's mean ecliptic longitude (degrees)
    var Lp = mod(218.3164477 + 481267.88123421 * T - 0.0015786 * T2, 360);

    var Dr = D * DEG2RAD;
    var Mr = M * DEG2RAD;
    var Mpr = Mp * DEG2RAD;

    // True Moon-Sun ecliptic elongation (λ_moon - λ_sun) in degrees
    var elong = D
      + 6.288774 * Math.sin(Mpr)
      + 1.274027 * Math.sin(2 * Dr - Mpr)
      + 0.658314 * Math.sin(2 * Dr)
      + 0.213618 * Math.sin(2 * Mpr)
      - 2.100000 * Math.sin(Mr);

    var elongNorm = mod(elong, 360);
    var phase = elongNorm / 360; // 0 = New, 0.25 = First Quarter, 0.5 = Full, 0.75 = Last Quarter
    var age = phase * SYNODIC_MONTH;
    var illumination = (1 - Math.cos(phase * Math.PI * 2)) * 0.5;
    var waxing = phase < 0.5;

    // True Moon ecliptic longitude (for real sidereal motion ~13.2°/day)
    var moonLon = mod(
      Lp
      + 6.288774 * Math.sin(Mpr)
      + 1.274027 * Math.sin(2 * Dr - Mpr)
      + 0.658314 * Math.sin(2 * Dr),
      360
    );
    var siderealPhase = moonLon / 360;
    var siderealDay = siderealPhase * SIDEREAL_MONTH;

    // Map phase (0..1) into 8 kid-friendly visual bins (centered on 0, 1/8, 2/8, ..., 7/8)
    var phaseIndex = Math.floor(mod(phase + 0.0625, 1) * 8) % 8;
    var phaseMeta = PHASES[phaseIndex] || PHASES[0];

    return {
      date: d,
      dateKey: formatDateKey(d),
      julianDay: jd,
      age: Math.round(age * 10) / 10,
      ageExact: age,
      phase: phase,
      elongationDeg: Math.round(elongNorm * 10) / 10,
      illumination: Math.round(illumination * 1000) / 1000,
      waxing: waxing,
      phaseIndex: phaseIndex,
      phaseId: phaseMeta.id,
      hiragana: phaseMeta.hiragana,
      shortLabel: phaseMeta.shortLabel,
      voiceLabel: phaseMeta.voice,
      siderealLonDeg: Math.round(moonLon * 10) / 10,
      siderealPhase: siderealPhase,
      siderealDay: Math.round(siderealDay * 10) / 10
    };
  }

  function resolvePhaseDescriptor(shapeIdOrIndex) {
    if (typeof shapeIdOrIndex === 'number' && isFinite(shapeIdOrIndex)) {
      return PHASES[mod(Math.round(shapeIdOrIndex), 8)];
    }
    var key = String(shapeIdOrIndex || '').trim().toLowerCase();
    for (var i = 0; i < PHASES.length; i++) {
      if (PHASES[i].id === key || PHASES[i].hiragana === shapeIdOrIndex) {
        return PHASES[i];
      }
    }
    return PHASES[4]; // default full
  }

  function circularPhaseDistance(idxA, idxB) {
    var diff = Math.abs(idxA - idxB) % 8;
    return Math.min(diff, 8 - diff);
  }

  // =========================================================================
  // 4. Moon Phase Rendering (Canvas 2D & Crisp Inline SVG — Northern Hemisphere)
  // =========================================================================

  /**
   * Draw an astronomically accurate Northern-Hemisphere moon disc at (x, y) with radius r.
   * phase in [0, 1): 0 = New, 0.25 = First Quarter (right lit), 0.5 = Full, 0.75 = Last Quarter (left lit).
   */
  function drawMoonPhaseToContext(ctx, x, y, r, phase, options) {
    if (!ctx || r <= 0) return;
    options = options || {};
    var p = mod(Number(phase) || 0, 1);
    var litRgb = options.litColor || [255, 246, 214];
    var glowRgb = options.glowColor || [255, 224, 152];
    var darkRgb = options.darkColor || [18, 28, 58];
    var tilt = typeof options.tilt === 'number' ? options.tilt : -0.18;
    var showHalo = options.halo !== false;
    var illumination = (1 - Math.cos(p * Math.PI * 2)) * 0.5;

    ctx.save();
    ctx.translate(x, y);

    // 1. Soft radial moon halo (scaled gently by illumination)
    if (showHalo) {
      var haloR = r * (2.2 + illumination * 1.15);
      var haloAlpha = 0.10 + illumination * 0.30;
      var halo = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, haloR);
      halo.addColorStop(0, rgba(glowRgb, haloAlpha));
      halo.addColorStop(0.45, rgba(glowRgb, haloAlpha * 0.34));
      halo.addColorStop(1, rgba(glowRgb, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.rotate(tilt);

    // 2. Dark lunar sphere (Earthshine — subtle so even New Moon & Crescent look real & friendly!)
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = rgba(darkRgb, 0.84);
    ctx.fill();

    // Subtle earthshine outline rim
    ctx.strokeStyle = rgba(glowRgb, 0.22 + (1 - illumination) * 0.18);
    ctx.lineWidth = Math.max(1, r * 0.045);
    ctx.stroke();

    // 3. Illuminated lunar region (exact spherical terminator projection!)
    if (illumination > 0.004) {
      ctx.save();
      ctx.beginPath();
      var steps = 40;
      var cosPhase = Math.cos(p * Math.PI * 2); // +1 new, 0 quarter, -1 full
      var waxing = p < 0.5;
      var sideSign = waxing ? 1 : -1;

      // Outer lit semicircle from top (-PI/2) to bottom (+PI/2)
      for (var i = 0; i <= steps; i++) {
        var theta = -Math.PI * 0.5 + (i / steps) * Math.PI;
        var lx = sideSign * r * Math.cos(theta);
        var ly = r * Math.sin(theta);
        if (i === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      // Inner terminator curve from bottom (+PI/2) back to top (-PI/2)
      for (var j = steps; j >= 0; j--) {
        var th = -Math.PI * 0.5 + (j / steps) * Math.PI;
        var tx = sideSign * cosPhase * r * Math.cos(th);
        var ty = r * Math.sin(th);
        ctx.lineTo(tx, ty);
      }
      ctx.closePath();
      ctx.clip();

      // Warm luminous lunar surface gradient
      var surf = ctx.createRadialGradient(-r * 0.18 * sideSign, -r * 0.2, r * 0.06, 0, 0, r * 1.08);
      surf.addColorStop(0, 'rgba(255, 255, 255, 1)');
      surf.addColorStop(0.55, rgba(litRgb, 0.98));
      surf.addColorStop(1, rgba([litRgb[0] * 0.84, litRgb[1] * 0.84, litRgb[2] * 0.88], 0.96));
      ctx.fillStyle = surf;
      ctx.fillRect(-r - 1, -r - 1, r * 2 + 2, r * 2 + 2);

      // Gentle storybook lunar maria (rabbit-in-the-moon soft dark seas)
      var maria = [
        [-0.24, -0.22, 0.27, 0.21, 0.25, 0.13],
        [0.18, -0.24, 0.22, 0.19, -0.35, 0.11],
        [-0.04, 0.08, 0.26, 0.20, 0.15, 0.10],
        [0.25, 0.14, 0.20, 0.24, -0.2, 0.12],
        [-0.28, 0.22, 0.18, 0.14, 0.4, 0.09]
      ];
      for (var m = 0; m < maria.length; m++) {
        var ma = maria[m];
        ctx.save();
        ctx.translate(ma[0] * r, ma[1] * r);
        ctx.rotate(ma[4]);
        ctx.scale(1, ma[3] / ma[2]);
        var mg = ctx.createRadialGradient(0, 0, 0, 0, 0, ma[2] * r);
        mg.addColorStop(0, 'rgba(96, 108, 144, ' + ma[5] + ')');
        mg.addColorStop(0.7, 'rgba(96, 108, 144, ' + (ma[5] * 0.4) + ')');
        mg.addColorStop(1, 'rgba(96, 108, 144, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(0, 0, ma[2] * r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Generate crisp inline SVG string for any lunar phase (0..1), Northern Hemisphere accurate.
   */
  function createMoonSVG(phase, size, options) {
    options = options || {};
    var p = mod(Number(phase) || 0, 1);
    var s = Number(size) || 56;
    var cx = 50;
    var cy = 50;
    var r = 38;
    var tiltDeg = typeof options.tiltDeg === 'number' ? options.tiltDeg : -10;
    var litFill = options.litFill || '#fff4c4';
    var darkFill = options.darkFill || '#162144';
    var rimStroke = options.rimStroke || 'rgba(255, 232, 168, 0.48)';
    var illumination = (1 - Math.cos(p * Math.PI * 2)) * 0.5;
    var uid = 'm' + Math.round(p * 1000) + '_' + Math.floor(Math.random() * 99999);

    var litMarkup = '';
    if (illumination >= 0.992) {
      litMarkup = '<circle cx="50" cy="50" r="' + r + '" fill="url(#' + uid + '_g)" />';
    } else if (illumination > 0.008) {
      var cosP = Math.cos(p * Math.PI * 2);
      var rx = Math.max(0.01, Math.abs(cosP) * r);
      var waxing = p < 0.5;
      var outerSweep = waxing ? 1 : 0;
      var termSweep;
      if (waxing) {
        termSweep = p < 0.25 ? 0 : 1;
      } else {
        termSweep = p < 0.75 ? 0 : 1;
      }
      var dPath;
      if (rx < 0.35) {
        // Quarter moon: straight terminator line
        dPath = 'M ' + cx + ' ' + (cy - r)
          + ' A ' + r + ' ' + r + ' 0 0 ' + outerSweep + ' ' + cx + ' ' + (cy + r)
          + ' L ' + cx + ' ' + (cy - r) + ' Z';
      } else {
        dPath = 'M ' + cx + ' ' + (cy - r)
          + ' A ' + r + ' ' + r + ' 0 0 ' + outerSweep + ' ' + cx + ' ' + (cy + r)
          + ' A ' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + termSweep + ' ' + cx + ' ' + (cy - r)
          + ' Z';
      }
      litMarkup = '<path d="' + dPath + '" fill="url(#' + uid + '_g)" />';
    }

    var mariaMarkup = illumination > 0.08
      ? '<g clip-path="url(#' + uid + '_c)" opacity="0.22" fill="#6f7ca8">'
        + '<ellipse cx="41" cy="41" rx="9" ry="7" />'
        + '<ellipse cx="58" cy="40" rx="7" ry="6" />'
        + '<ellipse cx="49" cy="54" rx="9" ry="6.5" />'
        + '<ellipse cx="60" cy="57" rx="6.5" ry="7.5" />'
        + '</g>'
      : '';

    var clipDef = litMarkup
      ? '<clipPath id="' + uid + '_c">' + litMarkup.replace(/fill="[^"]*"/, '') + '</clipPath>'
      : '';

    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + s + '" height="' + s + '" viewBox="0 0 100 100" aria-hidden="true">'
      + '<defs>'
      + '<radialGradient id="' + uid + '_g" cx="38%" cy="35%" r="68%">'
      + '<stop offset="0%" stop-color="#ffffff" />'
      + '<stop offset="52%" stop-color="' + litFill + '" />'
      + '<stop offset="100%" stop-color="#e4cfa0" />'
      + '</radialGradient>'
      + '<radialGradient id="' + uid + '_h" cx="50%" cy="50%" r="50%">'
      + '<stop offset="0%" stop-color="rgba(255,235,172,' + (0.14 + illumination * 0.28).toFixed(2) + ')" />'
      + '<stop offset="100%" stop-color="rgba(255,235,172,0)" />'
      + '</radialGradient>'
      + clipDef
      + '</defs>'
      + '<circle cx="50" cy="50" r="49" fill="url(#' + uid + '_h)" />'
      + '<g transform="rotate(' + tiltDeg + ' 50 50)">'
      + '<circle cx="50" cy="50" r="' + r + '" fill="' + darkFill + '" stroke="' + rimStroke + '" stroke-width="2" />'
      + litMarkup
      + mariaMarkup
      + '</g>'
      + '</svg>';
  }

  // Offscreen sprite cache for 60fps canvas rendering
  var moonSpriteCache = { key: '', canvas: null };

  function getCachedMoonSprite(phase, season) {
    var quantized = Math.round(mod(phase, 1) * 180) % 180;
    var key = season + '_' + quantized;
    if (moonSpriteCache.key === key && moonSpriteCache.canvas) {
      return moonSpriteCache.canvas;
    }
    if (typeof document === 'undefined') return null;
    var size = 192;
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var g = c.getContext('2d');
    if (g) {
      var tint = SEASON_TINTS[season] || SEASON_TINTS.spring;
      drawMoonPhaseToContext(g, size * 0.5, size * 0.5, size * 0.24, quantized / 180, {
        litColor: tint.lit,
        glowColor: tint.glow,
        halo: true
      });
    }
    moonSpriteCache.key = key;
    moonSpriteCache.canvas = c;
    return c;
  }

  // =========================================================================
  // 5. Moon Diary localStorage Persistence
  // =========================================================================

  var memoryDiaryFallback = [];

  function readDiaryStore() {
    try {
      if (typeof global.localStorage !== 'undefined') {
        var raw = global.localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.entries)) {
          return parsed.entries.slice();
        }
        if (Array.isArray(parsed)) {
          return parsed.slice();
        }
      }
    } catch (_) {}
    return memoryDiaryFallback.slice();
  }

  function writeDiaryStore(entries) {
    var clean = entries.slice().sort(function (a, b) {
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
    // Keep up to 180 days of history
    if (clean.length > 180) clean.length = 180;
    memoryDiaryFallback = clean.slice();
    try {
      if (typeof global.localStorage !== 'undefined') {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify({
          version: 1,
          entries: clean
        }));
      }
    } catch (_) {}
    return clean;
  }

  // =========================================================================
  // 6. Gentle Sound & Optional Japanese Voice Feedback
  // =========================================================================

  var soundCtx = null;

  function playGentleBell(isMatch) {
    var Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return;
    try {
      if (!soundCtx) soundCtx = new Ctx();
      if (soundCtx.state === 'suspended') soundCtx.resume().catch(function () {});
      var now = soundCtx.currentTime;
      var notes = isMatch ? [587.33, 783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99];
      for (var i = 0; i < notes.length; i++) {
        var osc = soundCtx.createOscillator();
        var gain = soundCtx.createGain();
        var t0 = now + i * 0.065;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[i], t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.095, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.48);
        osc.connect(gain).connect(soundCtx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.52);
      }
    } catch (_) {}
  }

  function speakShort(text) {
    if (!state.voiceEnabled) return;
    if (!global.speechSynthesis || typeof global.SpeechSynthesisUtterance === 'undefined') return;
    try {
      global.speechSynthesis.cancel();
      var u = new global.SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP';
      u.rate = 0.94;
      u.pitch = 1.08;
      var voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
      for (var i = 0; i < voices.length; i++) {
        if (voices[i].lang && voices[i].lang.toLowerCase().indexOf('ja') === 0) {
          u.voice = voices[i];
          break;
        }
      }
      global.speechSynthesis.speak(u);
    } catch (_) {}
  }

  // =========================================================================
  // 7. Internal State
  // =========================================================================

  var state = {
    canvas: null,
    ctx: null,
    ownedCanvas: false,
    width: 1024,
    height: 768,
    dpr: 1,
    running: false,
    rafId: 0,
    lastTime: 0,
    elapsed: 0,

    season: 'spring',
    constellations: null,
    dayOffset: 0,
    baseDate: null, // Optional fixed base date for testing; null => real new Date()

    // Smooth animated moon travel state
    anim: {
      active: false,
      startTime: 0,
      duration: 0.85,
      fromX: 0.8,
      fromY: 0.25,
      toX: 0.8,
      toY: 0.25,
      fromPhase: 0.25,
      toPhase: 0.25
    },
    renderX: 0.8,
    renderY: 0.25,
    renderPhase: 0.25,
    renderRadius: 34,

    // Visual preview of path & temporary label
    showPath: true,
    pathBoostUntil: 0,
    floatingLabel: '',
    floatingLabelUntil: 0,
    sparkles: [],

    // UI options & DOM refs
    interactiveMoon: true,
    voiceEnabled: true,
    hitBtn: null,
    diaryOverlay: null,
    diaryOpen: false,
    styleEl: null,
    onDiarySave: null,
    onDayChange: null,
    onResize: null
  };

  // =========================================================================
  // 8. Journey Geometry (Day -> Neighboring Constellation Stop)
  // =========================================================================

  function getActiveDate(offsetOverride) {
    var base = state.baseDate ? new Date(state.baseDate.getTime()) : new Date();
    var off = typeof offsetOverride === 'number' ? offsetOverride : state.dayOffset;
    return addDays(base, off);
  }

  function getSeasonStops(season) {
    var s = normalizeSeason(season || state.season);
    var baseStops = SEASON_PATHS[s] || SEASON_PATHS.spring;
    var external = state.constellations || (typeof global !== 'undefined' && Array.isArray(global.CONSTELLATIONS) ? global.CONSTELLATIONS : null);

    if (!external || !external.length) {
      return baseStops.slice();
    }

    // Enrich hiragana names from window.CONSTELLATIONS if available
    var byId = {};
    for (var i = 0; i < external.length; i++) {
      if (external[i] && external[i].id) {
        byId[external[i].id] = external[i];
      }
    }
    return baseStops.map(function (st) {
      var found = byId[st.id];
      return {
        id: st.id,
        hiragana: (found && (found.hiragana || found.name)) || st.hiragana,
        x: st.x,
        y: st.y
      };
    });
  }

  function getStopForDate(date, season) {
    var stops = getSeasonStops(season);
    var serial = getLocalDaySerial(date);
    var idx = mod(serial, stops.length);
    return {
      stops: stops,
      index: idx,
      current: stops[idx],
      prev: stops[mod(idx - 1, stops.length)],
      prev2: stops[mod(idx - 2, stops.length)],
      next: stops[mod(idx + 1, stops.length)]
    };
  }

  function computeSkyRect(w, h) {
    var trayTop = h - 150;
    if (typeof document !== 'undefined') {
      var tray = document.getElementById('tray');
      if (tray && !tray.classList.contains('hidden')) {
        var r = tray.getBoundingClientRect();
        if (r.height > 20 && r.top < h - 10) {
          trayTop = r.top;
        }
      } else if (tray && tray.classList.contains('hidden')) {
        trayTop = h - 74;
      }
    }
    var padX = Math.max(46, w * 0.055);
    var top = Math.max(72, h * 0.105);
    var bottom = Math.max(top + 180, trayTop - 28);
    return {
      left: padX,
      right: w - padX,
      top: top,
      bottom: bottom,
      w: Math.max(200, w - padX * 2),
      h: Math.max(160, bottom - top)
    };
  }

  function normToSkyPx(nx, ny, w, h) {
    var rect = computeSkyRect(w, h);
    return {
      x: rect.left + clamp(nx, 0.03, 0.97) * rect.w,
      y: rect.top + clamp(ny, 0.05, 0.92) * rect.h
    };
  }

  function spawnMoonSparkles(px, py, count, rgb) {
    for (var i = 0; i < count; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 18 + Math.random() * 58;
      state.sparkles.push({
        x: px + (Math.random() - 0.5) * 16,
        y: py + (Math.random() - 0.5) * 16,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        age: 0,
        maxLife: 0.65 + Math.random() * 0.5,
        size: 3 + Math.random() * 3.5,
        color: i % 2 === 0 ? [255, 245, 192] : (rgb || [194, 232, 255])
      });
    }
    if (state.sparkles.length > 60) {
      state.sparkles.splice(0, state.sparkles.length - 60);
    }
  }

  function syncTargetPosition(animate) {
    var d = getActiveDate();
    var info = calculateMoonInfo(d);
    var journey = getStopForDate(d, state.season);
    var destX = journey.current.x;
    var destY = journey.current.y;

    if (!animate) {
      state.renderX = destX;
      state.renderY = destY;
      state.renderPhase = info.phase;
      state.anim.active = false;
      return;
    }

    // Shortest circular delta for smooth phase morphing
    var deltaPhase = info.phase - state.renderPhase;
    if (deltaPhase > 0.5) deltaPhase -= 1;
    if (deltaPhase < -0.5) deltaPhase += 1;

    state.anim = {
      active: true,
      startTime: state.elapsed,
      duration: 0.85,
      fromX: state.renderX,
      fromY: state.renderY,
      toX: destX,
      toY: destY,
      fromPhase: state.renderPhase,
      toPhase: state.renderPhase + deltaPhase
    };
    state.pathBoostUntil = state.elapsed + 4.2;

    var px = normToSkyPx(destX, destY, state.width, state.height);
    var tint = SEASON_TINTS[state.season] || SEASON_TINTS.spring;
    spawnMoonSparkles(px.x, px.y, 12, tint.glow);
  }

  // =========================================================================
  // 9. Canvas Rendering (Journey Path, Yesterday Footprints & Real Moon)
  // =========================================================================

  function drawStarDot(ctx, x, y, r, colorStr) {
    ctx.fillStyle = colorStr;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
    ctx.closePath();
    ctx.fill();
  }

  function updateHitButtonPosition(px, py, r) {
    if (!state.hitBtn) return;
    var diam = Math.max(66, Math.round(r * 2.5));
    state.hitBtn.style.width = diam + 'px';
    state.hitBtn.style.height = diam + 'px';
    state.hitBtn.style.left = Math.round(px - diam * 0.5) + 'px';
    state.hitBtn.style.top = Math.round(py - diam * 0.5) + 'px';
  }

  function renderMoonScene(ctx, w, h, nowMs) {
    if (!ctx || w <= 0 || h <= 0) return;

    var now = typeof nowMs === 'number' && isFinite(nowMs) ? nowMs : (typeof performance !== 'undefined' ? performance.now() : Date.now());
    var dt = state.lastTime > 0 ? clamp((now - state.lastTime) * 0.001, 0.001, 0.05) : 0.016;
    state.lastTime = now;
    state.elapsed += dt;
    var t = state.elapsed;

    // Update smooth travel animation
    if (state.anim.active) {
      var p = clamp((t - state.anim.startTime) / state.anim.duration, 0, 1);
      var e = easeInOutSine(p);
      // Slight arched curve during glide so the moon floats gracefully across the sky
      var arch = Math.sin(p * Math.PI) * -0.045;
      state.renderX = lerp(state.anim.fromX, state.anim.toX, e);
      state.renderY = lerp(state.anim.fromY, state.anim.toY, e) + arch;
      state.renderPhase = mod(lerp(state.anim.fromPhase, state.anim.toPhase, e), 1);
      if (p >= 1) {
        state.anim.active = false;
        state.renderX = state.anim.toX;
        state.renderY = state.anim.toY;
        state.renderPhase = mod(state.anim.toPhase, 1);
      }
    }

    var activeDate = getActiveDate();
    var journey = getStopForDate(activeDate, state.season);
    var tint = SEASON_TINTS[state.season] || SEASON_TINTS.spring;
    var moonR = clamp(Math.min(w, h) * 0.042, 24, 38);
    state.renderRadius = moonR;

    var boosted = t < state.pathBoostUntil || state.diaryOpen;
    var pathAlpha = boosted ? 0.44 : 0.15;

    // 1. Subtle starry Moon Journey Arc across the seasonal constellations
    if (state.showPath) {
      var pts = [];
      for (var i = 0; i < journey.stops.length; i++) {
        pts.push(normToSkyPx(journey.stops[i].x, journey.stops[i].y, w, h));
      }

      if (pts.length >= 2) {
        ctx.save();
        ctx.setLineDash([4, 9]);
        ctx.lineDashOffset = -t * 10;
        ctx.strokeStyle = rgba(tint.path, pathAlpha);
        ctx.lineWidth = boosted ? 2.0 : 1.3;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (var k = 1; k < pts.length; k++) {
          var prev = pts[k - 1];
          var curr = pts[k];
          var midX = (prev.x + curr.x) * 0.5;
          var midY = (prev.y + curr.y) * 0.5 - 12;
          ctx.quadraticCurveTo(midX, midY, curr.x, curr.y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 2. Yesterday (-1d) and 2-days-ago (-2d) ghostly moon footprints + tomorrow (+1d) star marker
      var prev1Pos = normToSkyPx(journey.prev.x, journey.prev.y, w, h);
      var prev2Pos = normToSkyPx(journey.prev2.x, journey.prev2.y, w, h);
      var next1Pos = normToSkyPx(journey.next.x, journey.next.y, w, h);

      var prev1Info = calculateMoonInfo(addDays(activeDate, -1));
      var prev2Info = calculateMoonInfo(addDays(activeDate, -2));

      ctx.save();
      ctx.globalAlpha = boosted ? 0.42 : 0.22;
      drawMoonPhaseToContext(ctx, prev2Pos.x, prev2Pos.y, moonR * 0.30, prev2Info.phase, {
        litColor: tint.lit,
        glowColor: tint.glow,
        halo: false
      });
      ctx.globalAlpha = boosted ? 0.62 : 0.34;
      drawMoonPhaseToContext(ctx, prev1Pos.x, prev1Pos.y, moonR * 0.42, prev1Info.phase, {
        litColor: tint.lit,
        glowColor: tint.glow,
        halo: false
      });
      ctx.restore();

      // Twinkling tomorrow destination star dot
      var nextPulse = 0.65 + 0.35 * Math.sin(t * 3.4);
      drawStarDot(ctx, next1Pos.x, next1Pos.y, (boosted ? 7.5 : 5.2) * nextPulse, rgba(tint.glow, boosted ? 0.78 : 0.42));
    }

    // 3. Draw the real-age Moon at current sky position!
    var moonPx = normToSkyPx(state.renderX, state.renderY, w, h);
    var floatY = Math.sin(t * 1.15) * 2.5;
    var drawX = moonPx.x;
    var drawY = moonPx.y + floatY;

    // Gentle inviting outer breathing pulse so 5yo notices the moon is alive & tappable
    var breathe = 0.5 + 0.5 * Math.sin(t * 1.7);
    var ringR = moonR * (1.38 + breathe * 0.12);
    ctx.strokeStyle = rgba(tint.glow, 0.10 + breathe * 0.10);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(drawX, drawY, ringR, 0, Math.PI * 2);
    ctx.stroke();

    var sprite = getCachedMoonSprite(state.renderPhase, state.season);
    if (sprite) {
      var spriteDrawSize = moonR * 4.16;
      ctx.drawImage(sprite, drawX - spriteDrawSize * 0.5, drawY - spriteDrawSize * 0.5, spriteDrawSize, spriteDrawSize);
    } else {
      drawMoonPhaseToContext(ctx, drawX, drawY, moonR, state.renderPhase, {
        litColor: tint.lit,
        glowColor: tint.glow,
        halo: true
      });
    }

    // Subtle diary check-star badge on top-right of moon if child recorded today's moon!
    var todayEntry = MoonTrip.getDiaryEntry(activeDate);
    if (todayEntry) {
      drawStarDot(ctx, drawX + moonR * 0.92, drawY - moonR * 0.78, 6.2, 'rgba(255, 224, 118, 0.95)');
    }

    // Brief floating caption when stepping days (fades smoothly)
    if (state.floatingLabel && t < state.floatingLabelUntil) {
      var remain = state.floatingLabelUntil - t;
      var labAlpha = clamp(remain / 0.5, 0, 1);
      ctx.save();
      ctx.globalAlpha = labAlpha;
      ctx.font = '700 14px "Hiragino Maru Gothic ProN", "Yu Maru Gothic", system-ui, sans-serif';
      var textW = ctx.measureText(state.floatingLabel).width;
      var pillW = textW + 24;
      var pillH = 28;
      var pxPill = clamp(drawX - pillW * 0.5, 14, w - pillW - 14);
      var pyPill = drawY + moonR + 12;
      ctx.fillStyle = 'rgba(10, 18, 46, 0.80)';
      ctx.strokeStyle = rgba(tint.glow, 0.45);
      ctx.lineWidth = 1.2;
      if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(pxPill, pyPill, pillW, pillH, 14);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(pxPill, pyPill, pillW, pillH);
        ctx.strokeRect(pxPill, pyPill, pillW, pillH);
      }
      ctx.fillStyle = '#fff6d8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.floatingLabel, pxPill + pillW * 0.5, pyPill + pillH * 0.5 + 0.5);
      ctx.restore();
    }

    // Update travel sparkles
    for (var s = state.sparkles.length - 1; s >= 0; s--) {
      var sp = state.sparkles[s];
      sp.age += dt;
      if (sp.age >= sp.maxLife) {
        state.sparkles.splice(s, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.95;
      sp.vy *= 0.95;
      var pa = 1 - sp.age / sp.maxLife;
      drawStarDot(ctx, sp.x, sp.y, sp.size * (0.4 + 0.6 * pa), rgba(sp.color, pa * 0.9));
    }

    updateHitButtonPosition(drawX, drawY, moonR);
  }

  function tick(now) {
    if (!state.running) return;
    state.rafId = global.requestAnimationFrame(tick);
    if (!state.ctx) return;
    state.ctx.clearRect(0, 0, state.width, state.height);
    renderMoonScene(state.ctx, state.width, state.height, now);
  }

  function syncCanvasSize() {
    if (!state.canvas || !state.ctx) return;
    var rect = state.canvas.getBoundingClientRect ? state.canvas.getBoundingClientRect() : null;
    var w = (rect && rect.width > 0) ? rect.width : (global.innerWidth || 1024);
    var h = (rect && rect.height > 0) ? rect.height : (global.innerHeight || 768);
    var dpr = Math.min(global.devicePixelRatio || 1, 2);

    state.width = w;
    state.height = h;
    state.dpr = dpr;

    state.canvas.width = Math.max(1, Math.floor(w * dpr));
    state.canvas.height = Math.max(1, Math.floor(h * dpr));
    state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // =========================================================================
  // 10. Visual 5-Year-Old Moon Diary & Journey UI Overlay (iPad Landscape)
  // =========================================================================

  function ensureStylesInjected() {
    if (typeof document === 'undefined' || state.styleEl) return;
    var existing = document.getElementById('moontrip-styles');
    if (existing) {
      state.styleEl = existing;
      return;
    }
    var style = document.createElement('style');
    style.id = 'moontrip-styles';
    style.textContent = [
      '.mt-hit-btn {',
      '  position: fixed; z-index: 9; border: none; background: transparent;',
      '  border-radius: 50%; cursor: pointer; padding: 0; margin: 0;',
      '  -webkit-tap-highlight-color: transparent; touch-action: manipulation;',
      '}',
      '.mt-overlay {',
      '  position: fixed; inset: 0; z-index: 40;',
      '  display: flex; align-items: center; justify-content: center;',
      '  padding: max(12px, env(safe-area-inset-top, 12px)) max(16px, env(safe-area-inset-right, 16px)) max(12px, env(safe-area-inset-bottom, 12px)) max(16px, env(safe-area-inset-left, 16px));',
      '  background: rgba(4, 8, 24, 0.56);',
      '  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);',
      '  font-family: "Hiragino Maru Gothic ProN", "Yu Maru Gothic", "BIZ UDGothic", system-ui, sans-serif;',
      '  color: #f7fbff; opacity: 0; transition: opacity 0.22s ease;',
      '}',
      '.mt-overlay.open { opacity: 1; }',
      '.mt-card {',
      '  width: min(94vw, 760px); max-height: min(92vh, 620px); overflow-y: auto;',
      '  border-radius: 28px; padding: 16px 20px 18px;',
      '  background: linear-gradient(180deg, rgba(16, 26, 64, 0.95) 0%, rgba(9, 15, 40, 0.96) 100%);',
      '  border: 1.5px solid rgba(255, 228, 150, 0.42);',
      '  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.62), 0 0 36px rgba(255, 220, 130, 0.16);',
      '}',
      '.mt-header {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 12px;',
      '  margin-bottom: 12px;',
      '}',
      '.mt-title-wrap { display: flex; align-items: center; gap: 10px; }',
      '.mt-title { font-size: clamp(19px, 2.5vw, 24px); font-weight: 800; color: #fff6d4; letter-spacing: 0.04em; }',
      '.mt-close-btn {',
      '  width: 46px; height: 46px; border-radius: 50%; border: 1.5px solid rgba(200, 225, 255, 0.34);',
      '  background: rgba(255, 255, 255, 0.10); color: #f7fbff; font-size: 22px; font-weight: 800;',
      '  cursor: pointer; display: inline-flex; align-items: center; justify-content: center;',
      '  flex-shrink: 0;',
      '}',
      '.mt-close-btn:active { transform: scale(0.93); }',
      '.mt-journey-bar {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 10px;',
      '  padding: 10px 14px; border-radius: 20px; margin-bottom: 14px;',
      '  background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(190, 220, 255, 0.22);',
      '}',
      '.mt-step-btn {',
      '  font: inherit; font-size: 16px; font-weight: 800; color: #fff8de;',
      '  padding: 10px 16px; border-radius: 999px; cursor: pointer;',
      '  background: rgba(255, 224, 138, 0.16); border: 1.5px solid rgba(255, 224, 138, 0.42);',
      '  white-space: nowrap;',
      '}',
      '.mt-step-btn:active { transform: scale(0.95); }',
      '.mt-journey-mid {',
      '  display: flex; align-items: center; justify-content: center; gap: 10px; flex: 1; min-width: 0;',
      '}',
      '.mt-journey-info { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; }',
      '.mt-day-badge { font-size: 16px; font-weight: 800; color: #ffe699; }',
      '.mt-const-badge { font-size: 13px; font-weight: 700; color: #b8e4ff; }',
      '.mt-today-btn {',
      '  font: inherit; font-size: 13px; font-weight: 800; color: #1a1200;',
      '  padding: 6px 12px; border-radius: 999px; border: none; cursor: pointer;',
      '  background: linear-gradient(135deg, #fff1a8, #ffd25a);',
      '}',
      '.mt-prompt {',
      '  font-size: 16px; font-weight: 800; color: #e8f2ff; margin: 0 0 10px 4px;',
      '  display: flex; align-items: center; gap: 8px;',
      '}',
      '.mt-grid {',
      '  display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px;',
      '}',
      '.mt-tile {',
      '  font: inherit; color: #f4f8ff; cursor: pointer;',
      '  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;',
      '  padding: 10px 6px 8px; border-radius: 20px;',
      '  background: rgba(255, 255, 255, 0.06); border: 2px solid rgba(190, 220, 255, 0.22);',
      '  transition: transform 0.16s ease, border-color 0.2s ease, background 0.2s ease;',
      '}',
      '.mt-tile:active { transform: scale(0.95); }',
      '.mt-tile.selected {',
      '  background: rgba(255, 224, 128, 0.22); border-color: #ffd866;',
      '  box-shadow: 0 0 22px rgba(255, 218, 102, 0.34);',
      '  transform: translateY(-2px);',
      '}',
      '.mt-tile-label { font-size: 13px; font-weight: 800; color: #eef5ff; white-space: nowrap; }',
      '.mt-feedback {',
      '  margin-top: 12px; padding: 10px 14px; border-radius: 18px;',
      '  background: rgba(255, 228, 140, 0.12); border: 1px solid rgba(255, 228, 140, 0.36);',
      '  display: flex; align-items: center; justify-content: center; gap: 12px;',
      '  font-size: 15px; font-weight: 800; color: #fff6cf;',
      '}',
      '.mt-strip-wrap { margin-top: 12px; }',
      '.mt-strip-title { font-size: 13px; font-weight: 700; color: rgba(220, 236, 255, 0.8); margin-bottom: 6px; }',
      '.mt-strip {',
      '  display: flex; align-items: center; gap: 8px; overflow-x: auto; padding-bottom: 4px;',
      '}',
      '.mt-stamp {',
      '  flex: 0 0 auto; display: flex; flex-direction: column; align-items: center; gap: 2px;',
      '  padding: 6px 10px; border-radius: 14px;',
      '  background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(190, 220, 255, 0.2);',
      '}',
      '.mt-stamp.matched { border-color: rgba(255, 220, 110, 0.65); background: rgba(255, 220, 110, 0.12); }',
      '.mt-stamp-date { font-size: 12px; font-weight: 700; color: #dbeaff; }',
      '@media (max-width: 560px) { .mt-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }'
    ].join('\n');
    document.head.appendChild(style);
    state.styleEl = style;
  }

  function dayOffsetLabel(offset) {
    if (offset === 0) return 'きょう';
    if (offset === -1) return 'きのう';
    if (offset === 1) return 'あした';
    if (offset < 0) return Math.abs(offset) + 'にち まえ';
    return offset + 'にち あと';
  }

  function renderDiaryContent() {
    if (!state.diaryOverlay) return;
    var card = state.diaryOverlay.querySelector('.mt-card');
    if (!card) return;

    var activeDate = getActiveDate();
    var info = calculateMoonInfo(activeDate);
    var journey = getStopForDate(activeDate, state.season);
    var savedEntry = MoonTrip.getDiaryEntry(activeDate);
    var allEntries = MoonTrip.getDiary().slice(0, 10);

    var headerSvg = createMoonSVG(info.phase, 44);

    var tilesHtml = PHASES.map(function (ph) {
      var isSel = savedEntry && savedEntry.observedPhaseIndex === ph.index;
      return '<button type="button" class="mt-tile' + (isSel ? ' selected' : '') + '" data-phase-idx="' + ph.index + '" aria-label="' + ph.hiragana + '">'
        + createMoonSVG(ph.phase, 54)
        + '<span class="mt-tile-label">' + ph.shortLabel + '</span>'
        + '</button>';
    }).join('');

    var feedbackHtml = '';
    if (savedEntry) {
      var pickedMeta = PHASES[savedEntry.observedPhaseIndex] || PHASES[4];
      var matchMsg = savedEntry.matched
        ? '✨ きょうの おつきさま と おなじ だね！'
        : '🌙 にっきに かいたよ！（そらの つきは ' + info.hiragana + '）';
      feedbackHtml = '<div class="mt-feedback">'
        + createMoonSVG(pickedMeta.phase, 34)
        + '<span>' + matchMsg + '</span>'
        + (savedEntry.matched ? '' : createMoonSVG(info.phase, 34))
        + '</div>';
    }

    var stampsHtml = '';
    if (allEntries.length > 0) {
      stampsHtml = '<div class="mt-strip-wrap">'
        + '<div class="mt-strip-title">🌙 つきの にっき (' + allEntries.length + 'にち)</div>'
        + '<div class="mt-strip">'
        + allEntries.map(function (en) {
          var pm = PHASES[en.observedPhaseIndex] || PHASES[4];
          return '<div class="mt-stamp' + (en.matched ? ' matched' : '') + '">'
            + createMoonSVG(pm.phase, 32)
            + '<span class="mt-stamp-date">' + formatShortDate(en.date) + (en.matched ? ' ★' : '') + '</span>'
            + '</div>';
        }).join('')
        + '</div></div>';
    }

    card.innerHTML = ''
      + '<div class="mt-header">'
      + '  <div class="mt-title-wrap">'
      +      headerSvg
      + '    <div class="mt-title">おつきさまの たび と にっき</div>'
      + '  </div>'
      + '  <button type="button" class="mt-close-btn" data-action="close" aria-label="とじる">✕</button>'
      + '</div>'
      + '<div class="mt-journey-bar">'
      + '  <button type="button" class="mt-step-btn" data-action="prev">◀ きのう</button>'
      + '  <div class="mt-journey-mid">'
      +      createMoonSVG(info.phase, 40)
      + '    <div class="mt-journey-info">'
      + '      <span class="mt-day-badge">' + dayOffsetLabel(state.dayOffset) + ' (' + formatShortDate(info.dateKey) + ') • ' + info.hiragana + '</span>'
      + '      <span class="mt-const-badge">★ ' + journey.current.hiragana + ' の となり • つき ' + info.age.toFixed(1) + 'にちめ</span>'
      + '    </div>'
      + (state.dayOffset !== 0 ? '<button type="button" class="mt-today-btn" data-action="today">きょう</button>' : '')
      + '  </div>'
      + '  <button type="button" class="mt-step-btn" data-action="next">あした ▶</button>'
      + '</div>'
      + '<div class="mt-prompt">👀 そとで みた おつきさま は どれ？</div>'
      + '<div class="mt-grid">' + tilesHtml + '</div>'
      + feedbackHtml
      + stampsHtml;

    // Bind button events cleanly
    var closeBtn = card.querySelector('[data-action="close"]');
    if (closeBtn) closeBtn.addEventListener('click', function () { MoonTrip.closeDiary(); });

    var prevBtn = card.querySelector('[data-action="prev"]');
    if (prevBtn) prevBtn.addEventListener('click', function () {
      MoonTrip.stepDay(-1);
      renderDiaryContent();
    });

    var nextBtn = card.querySelector('[data-action="next"]');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      MoonTrip.stepDay(1);
      renderDiaryContent();
    });

    var todayBtn = card.querySelector('[data-action="today"]');
    if (todayBtn) todayBtn.addEventListener('click', function () {
      MoonTrip.resetToToday();
      renderDiaryContent();
    });

    var tileBtns = card.querySelectorAll('.mt-tile');
    for (var i = 0; i < tileBtns.length; i++) {
      tileBtns[i].addEventListener('click', function (ev) {
        var idx = Number(ev.currentTarget.getAttribute('data-phase-idx'));
        var entry = MoonTrip.saveDiaryEntry(idx, { date: getActiveDate() });
        playGentleBell(entry.matched);
        var phMeta = PHASES[entry.observedPhaseIndex] || PHASES[4];
        speakShort(
          entry.matched
            ? phMeta.voice + '！ きょうの ほんものの おつきさま と おなじ だね！'
            : phMeta.voice + ' を にっきに かいたよ！'
        );
        renderDiaryContent();
      });
    }
  }

  function mountHitButton() {
    if (typeof document === 'undefined' || !state.interactiveMoon || state.hitBtn) return;
    ensureStylesInjected();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mt-hit-btn';
    btn.setAttribute('aria-label', 'おつきさまの たび と にっき');
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      MoonTrip.openDiary();
    });
    if (document.body) {
      document.body.appendChild(btn);
    }
    state.hitBtn = btn;
  }

  function unmountHitButton() {
    if (state.hitBtn && state.hitBtn.parentNode) {
      state.hitBtn.parentNode.removeChild(state.hitBtn);
    }
    state.hitBtn = null;
  }

  // =========================================================================
  // 11. Public API — window.MoonTrip
  // =========================================================================

  var MoonTrip = {
    PHASES: PHASES,
    STORAGE_KEY: STORAGE_KEY,

    /**
     * Initialize the Moon Journey & Diary module.
     * @param {HTMLCanvasElement|HTMLElement|null} [target]
     *   - HTMLCanvasElement: renders onto it.
     *   - HTMLElement: creates and appends a pointer-events:none canvas inside it.
     *   - null/omitted: creates fixed canvas right after #sky-canvas (behind #game-canvas).
     * @param {Object} [options] { season, constellations, date, interactiveMoon, voice, showPath, zIndex, autoStart, onDiarySave, onDayChange }
     */
    init: function (target, options) {
      if (target && !(target instanceof Object && (target.tagName || target.nodeType))) {
        options = target;
        target = null;
      }
      options = options || {};

      MoonTrip.destroy();

      if (options.season) state.season = normalizeSeason(options.season);
      if (Array.isArray(options.constellations)) state.constellations = options.constellations;
      if (options.date) state.baseDate = toDateObj(options.date);
      if (options.interactiveMoon !== undefined) state.interactiveMoon = Boolean(options.interactiveMoon);
      if (options.voice !== undefined) state.voiceEnabled = Boolean(options.voice);
      if (options.showPath !== undefined) state.showPath = Boolean(options.showPath);
      if (typeof options.onDiarySave === 'function') state.onDiarySave = options.onDiarySave;
      if (typeof options.onDayChange === 'function') state.onDayChange = options.onDayChange;

      if (typeof document !== 'undefined') {
        ensureStylesInjected();
        var canvas = null;
        if (target && target.tagName && target.tagName.toLowerCase() === 'canvas') {
          canvas = target;
          state.ownedCanvas = false;
        } else {
          canvas = document.createElement('canvas');
          canvas.id = 'moon-canvas';
          canvas.setAttribute('aria-hidden', 'true');
          canvas.style.position = target ? 'absolute' : 'fixed';
          canvas.style.inset = '0';
          canvas.style.width = '100%';
          canvas.style.height = '100%';
          canvas.style.display = 'block';
          canvas.style.pointerEvents = 'none';
          canvas.style.zIndex = String(options.zIndex !== undefined ? options.zIndex : 1);

          if (target && typeof target.appendChild === 'function') {
            target.appendChild(canvas);
          } else {
            var groundEl = document.getElementById('ground-canvas');
            var skyEl = document.getElementById('sky-canvas');
            var anchor = groundEl || skyEl;
            if (anchor && anchor.parentNode) {
              anchor.parentNode.insertBefore(canvas, anchor.nextSibling);
            } else if (document.body) {
              document.body.appendChild(canvas);
            }
          }
          state.ownedCanvas = true;
        }

        state.canvas = canvas;
        state.ctx = canvas.getContext('2d');
        if (state.interactiveMoon) mountHitButton();
      }

      syncCanvasSize();
      syncTargetPosition(false);

      if (typeof global.addEventListener === 'function') {
        state.onResize = function () {
          MoonTrip.resize();
        };
        global.addEventListener('resize', state.onResize);
      }

      if (options.autoStart !== false && state.ctx) {
        MoonTrip.start();
      }
      return MoonTrip;
    },

    setSeason: function (season, options) {
      options = options || {};
      var next = normalizeSeason(season);
      if (next === state.season) return MoonTrip;
      state.season = next;
      moonSpriteCache.key = '';
      syncTargetPosition(!options.immediate);
      if (state.diaryOpen) renderDiaryContent();
      return MoonTrip;
    },

    getSeason: function () {
      return state.season;
    },

    setConstellations: function (list) {
      state.constellations = Array.isArray(list) ? list : null;
      return MoonTrip;
    },

    /**
     * Calculate true lunar phase & moon age for any Date (defaults to currently displayed date).
     */
    getMoonInfo: function (date) {
      return calculateMoonInfo(date !== undefined ? date : getActiveDate());
    },

    getDate: function () {
      return getActiveDate();
    },

    getDayOffset: function () {
      return state.dayOffset;
    },

    /**
     * Move to a day offset from today (0 = today, -1 = yesterday, +1 = tomorrow).
     * Smoothly glides the moon to the neighboring constellation and updates its real lunar shape!
     */
    setDayOffset: function (days, options) {
      options = options || {};
      var nextOffset = Math.round(Number(days) || 0);
      state.dayOffset = clamp(nextOffset, -365, 365);
      syncTargetPosition(!options.immediate);

      var d = getActiveDate();
      var info = calculateMoonInfo(d);
      var journey = getStopForDate(d, state.season);
      state.floatingLabel = dayOffsetLabel(state.dayOffset) + ' • ' + journey.current.hiragana + ' の となり';
      state.floatingLabelUntil = state.elapsed + 3.2;

      if (typeof state.onDayChange === 'function') {
        try {
          state.onDayChange(MoonTrip.getJourneyState());
        } catch (_) {}
      }
      if (state.diaryOpen) renderDiaryContent();
      return MoonTrip;
    },

    stepDay: function (delta) {
      return MoonTrip.setDayOffset(state.dayOffset + (Number(delta) || 0));
    },

    resetToToday: function () {
      return MoonTrip.setDayOffset(0);
    },

    getJourneyState: function () {
      var d = getActiveDate();
      var info = calculateMoonInfo(d);
      var j = getStopForDate(d, state.season);
      return {
        season: state.season,
        dayOffset: state.dayOffset,
        dateKey: info.dateKey,
        moonInfo: info,
        stopIndex: j.index,
        stopCount: j.stops.length,
        currentStop: j.current,
        prevStop: j.prev,
        nextStop: j.next,
        stops: j.stops
      };
    },

    getMoonPosition: function (width, height) {
      var w = width || state.width;
      var h = height || state.height;
      var px = normToSkyPx(state.renderX, state.renderY, w, h);
      var j = getStopForDate(getActiveDate(), state.season);
      return {
        x: px.x,
        y: px.y,
        radius: state.renderRadius,
        normX: state.renderX,
        normY: state.renderY,
        constellationId: j.current.id,
        constellationHiragana: j.current.hiragana
      };
    },

    draw: function (ctx, width, height, now) {
      state.width = width || state.width;
      state.height = height || state.height;
      renderMoonScene(ctx, state.width, state.height, now);
      return MoonTrip;
    },

    drawMoonPhase: drawMoonPhaseToContext,

    createMoonSVG: createMoonSVG,

    hitTest: function (clientX, clientY) {
      var pos = MoonTrip.getMoonPosition(state.width, state.height);
      var hitR = Math.max(36, pos.radius * 1.45);
      return Math.hypot(clientX - pos.x, clientY - pos.y) <= hitR;
    },

    toggleJourneyPreview: function (visible) {
      state.showPath = visible === undefined ? !state.showPath : Boolean(visible);
      if (state.showPath) {
        state.pathBoostUntil = state.elapsed + 3.5;
      }
      return MoonTrip;
    },

    openDiary: function () {
      if (typeof document === 'undefined') return MoonTrip;
      ensureStylesInjected();
      if (!state.diaryOverlay) {
        var ov = document.createElement('div');
        ov.className = 'mt-overlay';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.setAttribute('aria-label', 'おつきさまの たび と にっき');
        ov.innerHTML = '<div class="mt-card"></div>';
        ov.addEventListener('click', function (ev) {
          if (ev.target === ov) MoonTrip.closeDiary();
        });
        document.body.appendChild(ov);
        state.diaryOverlay = ov;
      }
      state.diaryOpen = true;
      state.pathBoostUntil = state.elapsed + 10;
      renderDiaryContent();
      requestAnimationFrame(function () {
        if (state.diaryOverlay) state.diaryOverlay.classList.add('open');
      });
      return MoonTrip;
    },

    closeDiary: function () {
      state.diaryOpen = false;
      if (state.diaryOverlay) {
        var ov = state.diaryOverlay;
        ov.classList.remove('open');
        setTimeout(function () {
          if (!state.diaryOpen && ov.parentNode) {
            ov.parentNode.removeChild(ov);
            if (state.diaryOverlay === ov) state.diaryOverlay = null;
          }
        }, 220);
      }
      return MoonTrip;
    },

    isDiaryOpen: function () {
      return state.diaryOpen;
    },

    // =======================================================================
    // Moon Diary localStorage API
    // =======================================================================

    /**
     * Save the child's observed outdoor moon shape into localStorage.
     * @param {string|number} shapeIdOrIndex Phase id ('waxing_crescent', 'full', etc.) or index 0..7
     * @param {Object} [options] { date }
     */
    saveDiaryEntry: function (shapeIdOrIndex, options) {
      options = options || {};
      var targetDate = options.date !== undefined ? toDateObj(options.date) : getActiveDate();
      var actual = calculateMoonInfo(targetDate);
      var chosen = resolvePhaseDescriptor(shapeIdOrIndex);
      var journey = getStopForDate(targetDate, state.season);

      // Consider observed moon "matched" if exact or within 1 adjacent step (~1.8 days tolerance for kids!)
      var dist = circularPhaseDistance(chosen.index, actual.phaseIndex);
      var matched = dist <= 1;

      var entry = {
        date: actual.dateKey,
        observedShapeId: chosen.id,
        observedPhaseIndex: chosen.index,
        observedHiragana: chosen.hiragana,
        actualAge: actual.age,
        actualPhaseIndex: actual.phaseIndex,
        actualShapeId: actual.phaseId,
        season: state.season,
        constellationId: journey.current.id,
        matched: matched,
        savedAt: Date.now()
      };

      var entries = readDiaryStore().filter(function (item) {
        return item && item.date !== entry.date;
      });
      entries.unshift(entry);
      writeDiaryStore(entries);

      if (typeof state.onDiarySave === 'function') {
        try {
          state.onDiarySave(entry);
        } catch (_) {}
      }
      return entry;
    },

    getDiary: function () {
      return readDiaryStore();
    },

    getDiaryEntry: function (date) {
      var key = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? date
        : formatDateKey(date !== undefined ? date : getActiveDate());
      var entries = readDiaryStore();
      for (var i = 0; i < entries.length; i++) {
        if (entries[i] && entries[i].date === key) return entries[i];
      }
      return null;
    },

    removeDiaryEntry: function (date) {
      var key = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? date
        : formatDateKey(date !== undefined ? date : getActiveDate());
      var entries = readDiaryStore().filter(function (item) {
        return item && item.date !== key;
      });
      writeDiaryStore(entries);
      return MoonTrip;
    },

    clearDiary: function () {
      writeDiaryStore([]);
      return MoonTrip;
    },

    getDiaryStats: function () {
      var entries = readDiaryStore();
      var matchedCount = 0;
      for (var i = 0; i < entries.length; i++) {
        if (entries[i] && entries[i].matched) matchedCount++;
      }
      var todayKey = formatDateKey(new Date());
      var observedToday = entries.some(function (e) { return e && e.date === todayKey; });
      return {
        totalDays: entries.length,
        matchedCount: matchedCount,
        latestEntry: entries[0] || null,
        observedToday: observedToday
      };
    },

    resize: function () {
      syncCanvasSize();
      if (state.ctx && !state.running) {
        state.ctx.clearRect(0, 0, state.width, state.height);
        renderMoonScene(state.ctx, state.width, state.height);
      }
      return MoonTrip;
    },

    start: function () {
      if (!state.canvas || !state.ctx || state.running) return MoonTrip;
      state.running = true;
      state.lastTime = 0;
      state.rafId = global.requestAnimationFrame(tick);
      return MoonTrip;
    },

    stop: function () {
      state.running = false;
      if (state.rafId && typeof global.cancelAnimationFrame === 'function') {
        global.cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
      return MoonTrip;
    },

    destroy: function () {
      MoonTrip.stop();
      MoonTrip.closeDiary();
      unmountHitButton();
      if (state.onResize && typeof global.removeEventListener === 'function') {
        global.removeEventListener('resize', state.onResize);
        state.onResize = null;
      }
      if (state.ownedCanvas && state.canvas && state.canvas.parentNode) {
        state.canvas.parentNode.removeChild(state.canvas);
      }
      state.canvas = null;
      state.ctx = null;
      state.ownedCanvas = false;
      state.sparkles.length = 0;
      return MoonTrip;
    },

    getState: function () {
      var info = calculateMoonInfo(getActiveDate());
      var j = getStopForDate(getActiveDate(), state.season);
      return {
        initialized: Boolean(state.canvas),
        running: state.running,
        season: state.season,
        dayOffset: state.dayOffset,
        dateKey: info.dateKey,
        moonAge: info.age,
        moonPhase: info.phase,
        phaseId: info.phaseId,
        constellationId: j.current.id,
        diaryOpen: state.diaryOpen,
        diaryCount: readDiaryStore().length
      };
    }
  };

  if (typeof global !== 'undefined') {
    global.MoonTrip = MoonTrip;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MoonTrip;
  }
})(typeof window !== 'undefined' ? window : globalThis);
