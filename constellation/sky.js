/**
 * lanes/sky.js — 星座型はめゲーム 夜空描画エンジン (レーンB専任)
 *
 * Public API:
 *   window.Sky = {
 *     init(canvas, options),
 *     setSeason(season, options),
 *     celebrate(x, y, options),
 *     shower(options),
 *     getSeason(),
 *     resize(),
 *     start(),
 *     stop(),
 *     destroy(),
 *     spawnMeteor(options)
 *   }
 *
 * 特徴:
 * - 深い青〜黒の季節別グラデーション夜空 (春夏秋冬スムーズ遷移)
 * - 等級(明るさ)に応じたサイズ・色・光条を持つ瞬く背景星 (キラキラ最大)
 * - 暗黒星雲帯と星団を含むオフスクリーンキャッシュ済み天の川
 * - 季節ごとの月齢・位置・月暈(ハロー)を持つ月
 * - 時々の流れ星 + 尾のキラキラ星屑
 * - はまった時の光の結線演出 celebrate(x, y)
 * - 全完成時の特大流星群 shower()
 * - オフスクリーンスプライト事前描画 & shadowBlur不使用で iPad Safari 60fps 動作
 */
(function (global) {
  'use strict';

  // =========================================================================
  // Constants & Season Definitions
  // =========================================================================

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

  var SPRITE_COLORS = {
    white: [255, 255, 255],
    blueWhite: [195, 226, 255],
    cyan: [125, 236, 255],
    gold: [255, 226, 138],
    amber: [255, 184, 118],
    rose: [255, 178, 224],
    lavender: [204, 182, 255]
  };

  var COLOR_KEYS = ['white', 'blueWhite', 'cyan', 'gold', 'amber', 'rose', 'lavender'];

  var SEASONS = {
    spring: {
      id: 'spring',
      seed: 101,
      skyStops: [
        [3, 7, 22],     // Zenith: deep black-indigo
        [10, 21, 56],   // Upper sky
        [20, 38, 86],   // Mid-lower sky
        [42, 46, 98]    // Horizon: soft indigo-violet twilight
      ],
      horizonGlow: { color: [130, 112, 210], alpha: 0.14 },
      milkyWay: {
        angle: -0.34,
        offsetX: -0.05,
        offsetY: 0.14,
        bandWidth: 0.23,
        opacity: 0.56,
        coreColor: [182, 206, 255],
        edgeColor: [148, 124, 214],
        highlightColor: [255, 216, 240]
      },
      moon: {
        x: 0.87,
        y: 0.16,
        radiusScale: 0.044,
        phase: 0.30, // Waxing crescent
        tilt: -0.38,
        color: [255, 248, 222],
        glowColor: [255, 232, 178],
        haloStrength: 0.85,
        ringAlpha: 0.08
      },
      twinkleBoost: 1.05,
      meteorInterval: [3.8, 7.2],
      moteColors: ['rose', 'gold', 'white', 'lavender'],
      accentColors: ['gold', 'rose', 'white', 'cyan', 'lavender']
    },
    summer: {
      id: 'summer',
      seed: 202,
      skyStops: [
        [2, 5, 17],     // Deepest cobalt-black
        [7, 19, 52],    // Rich midnight blue
        [13, 37, 82],   // Deep sapphire
        [22, 60, 106]   // Luminous summer horizon
      ],
      horizonGlow: { color: [68, 165, 235], alpha: 0.16 },
      milkyWay: {
        angle: -0.62,
        offsetX: 0.02,
        offsetY: -0.02,
        bandWidth: 0.31,
        opacity: 0.94,
        coreColor: [178, 232, 255],
        edgeColor: [96, 134, 228],
        highlightColor: [232, 212, 255]
      },
      moon: {
        x: 0.13,
        y: 0.16,
        radiusScale: 0.047,
        phase: 0.78, // Waxing gibbous
        tilt: 0.22,
        color: [246, 251, 255],
        glowColor: [182, 226, 255],
        haloStrength: 0.95,
        ringAlpha: 0.15
      },
      twinkleBoost: 1.22,
      meteorInterval: [2.6, 5.4],
      moteColors: ['cyan', 'blueWhite', 'gold', 'white'],
      accentColors: ['cyan', 'gold', 'white', 'blueWhite', 'lavender']
    },
    autumn: {
      id: 'autumn',
      seed: 303,
      skyStops: [
        [4, 5, 16],     // Velvet obsidian
        [13, 17, 46],   // Deep dusk navy
        [26, 27, 68],   // Rich twilight indigo
        [52, 39, 78]    // Warm amethyst-indigo horizon
      ],
      horizonGlow: { color: [214, 152, 112], alpha: 0.15 },
      milkyWay: {
        angle: 0.46,
        offsetX: -0.08,
        offsetY: -0.05,
        bandWidth: 0.25,
        opacity: 0.72,
        coreColor: [224, 210, 255],
        edgeColor: [132, 114, 204],
        highlightColor: [255, 214, 168]
      },
      moon: {
        x: 0.86,
        y: 0.17,
        radiusScale: 0.055, // Full Harvest Moon (中秋の名月)
        phase: 1.0,
        tilt: 0,
        color: [255, 240, 194],
        glowColor: [255, 208, 128],
        haloStrength: 1.15,
        ringAlpha: 0.14
      },
      twinkleBoost: 1.1,
      meteorInterval: [3.4, 6.6],
      moteColors: ['gold', 'amber', 'lavender', 'white'],
      accentColors: ['gold', 'amber', 'white', 'lavender', 'rose']
    },
    winter: {
      id: 'winter',
      seed: 404,
      skyStops: [
        [1, 3, 13],     // Ultra-crisp jet-blue
        [5, 15, 42],    // Glacial midnight
        [11, 31, 72],   // Sharp winter blue
        [24, 58, 102]   // Icy sapphire horizon
      ],
      horizonGlow: { color: [108, 204, 255], alpha: 0.18 },
      milkyWay: {
        angle: 0.56,
        offsetX: 0.08,
        offsetY: 0.02,
        bandWidth: 0.24,
        opacity: 0.68,
        coreColor: [194, 236, 255],
        edgeColor: [84, 146, 224],
        highlightColor: [232, 248, 255]
      },
      moon: {
        x: 0.14,
        y: 0.16,
        radiusScale: 0.044,
        phase: 0.22, // Crisp silver crescent
        tilt: 0.36,
        color: [242, 250, 255],
        glowColor: [168, 220, 255],
        haloStrength: 0.92,
        ringAlpha: 0.18
      },
      twinkleBoost: 1.42, // Winter air = extra diamond sparkle!
      meteorInterval: [3.0, 6.0],
      moteColors: ['blueWhite', 'cyan', 'white', 'lavender'],
      accentColors: ['blueWhite', 'cyan', 'white', 'gold', 'lavender']
    }
  };

  // Particle & effect pool caps to guarantee 60fps even during intense spam
  var MAX_SPARKLES = 260;
  var MAX_METEORS = 76;
  var MAX_CELEBRATIONS = 10;
  var MAX_WAVES = 20;

  // =========================================================================
  // Utility Helpers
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

  function rgbStr(rgb, alpha) {
    if (alpha === undefined) {
      return 'rgb(' + (rgb[0] | 0) + ',' + (rgb[1] | 0) + ',' + (rgb[2] | 0) + ')';
    }
    return 'rgba(' + (rgb[0] | 0) + ',' + (rgb[1] | 0) + ',' + (rgb[2] | 0) + ',' + alpha + ')';
  }

  function lerpColor(c1, c2, t) {
    return [
      lerp(c1[0], c2[0], t),
      lerp(c1[1], c2[1], t),
      lerp(c1[2], c2[2], t)
    ];
  }

  // Deterministic PRNG (Mulberry32) so starfields & Milky Way stay stable across resizes
  function createRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function gaussianRandom(rng) {
    var u1 = Math.max(1e-6, rng());
    var u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }

  function createOffscreenCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  function normalizeSeason(season) {
    if (!season) return 'spring';
    var key = String(season).trim().toLowerCase();
    return SEASON_ALIASES[key] || SEASON_ALIASES[String(season).trim()] || 'spring';
  }

  // =========================================================================
  // Sprite Atlas Builder (Pre-baked offscreen canvases for 60fps glow/sparkle)
  // =========================================================================

  function buildSpriteAtlas() {
    var glows = {};
    var flares = {};
    var diamonds = {};

    for (var i = 0; i < COLOR_KEYS.length; i++) {
      var key = COLOR_KEYS[i];
      var rgb = SPRITE_COLORS[key];
      glows[key] = makeGlowSprite(rgb);
      flares[key] = makeFlareSprite(rgb);
      diamonds[key] = makeDiamondSprite(rgb);
    }

    return {
      glows: glows,
      flares: flares,
      diamonds: diamonds
    };
  }

  function makeGlowSprite(rgb) {
    var size = 64;
    var half = size * 0.5;
    var c = createOffscreenCanvas(size, size);
    var g = c.getContext('2d');
    if (!g) return c;

    var grad = g.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0.0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.14, rgbStr(lerpColor(rgb, [255, 255, 255], 0.55), 0.92));
    grad.addColorStop(0.36, rgbStr(rgb, 0.42));
    grad.addColorStop(0.68, rgbStr(rgb, 0.11));
    grad.addColorStop(1.0, rgbStr(rgb, 0));

    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }

  // 4-point + subtle diagonal diffraction spike star flare (キラキラ光条)
  function makeFlareSprite(rgb) {
    var size = 96;
    var half = size * 0.5;
    var c = createOffscreenCanvas(size, size);
    var g = c.getContext('2d');
    if (!g) return c;

    // Soft central glow
    var core = g.createRadialGradient(half, half, 0, half, half, half * 0.58);
    core.addColorStop(0.0, 'rgba(255,255,255,1)');
    core.addColorStop(0.16, rgbStr(lerpColor(rgb, [255, 255, 255], 0.5), 0.85));
    core.addColorStop(0.45, rgbStr(rgb, 0.24));
    core.addColorStop(1.0, rgbStr(rgb, 0));
    g.fillStyle = core;
    g.fillRect(0, 0, size, size);

    // Helper to draw tapered luminous spike along an axis
    function drawSpike(angle, length, width, alpha) {
      g.save();
      g.translate(half, half);
      g.rotate(angle);
      var spikeGrad = g.createLinearGradient(-length, 0, length, 0);
      spikeGrad.addColorStop(0.0, rgbStr(rgb, 0));
      spikeGrad.addColorStop(0.28, rgbStr(rgb, alpha * 0.42));
      spikeGrad.addColorStop(0.46, rgbStr(lerpColor(rgb, [255, 255, 255], 0.75), alpha * 0.92));
      spikeGrad.addColorStop(0.5, 'rgba(255,255,255,' + alpha + ')');
      spikeGrad.addColorStop(0.54, rgbStr(lerpColor(rgb, [255, 255, 255], 0.75), alpha * 0.92));
      spikeGrad.addColorStop(0.72, rgbStr(rgb, alpha * 0.42));
      spikeGrad.addColorStop(1.0, rgbStr(rgb, 0));

      g.fillStyle = spikeGrad;
      g.beginPath();
      g.moveTo(-length, 0);
      g.quadraticCurveTo(0, -width, length, 0);
      g.quadraticCurveTo(0, width, -length, 0);
      g.closePath();
      g.fill();
      g.restore();
    }

    // Main cross spikes (horizontal + vertical)
    drawSpike(0, half * 0.96, 2.3, 0.95);
    drawSpike(Math.PI * 0.5, half * 0.96, 2.3, 0.95);
    // Delicate diagonal shimmer spikes
    drawSpike(Math.PI * 0.25, half * 0.46, 1.35, 0.48);
    drawSpike(Math.PI * 0.75, half * 0.46, 1.35, 0.48);

    // Crisp hot white pinpoint
    var hot = g.createRadialGradient(half, half, 0, half, half, 4.5);
    hot.addColorStop(0, 'rgba(255,255,255,1)');
    hot.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = hot;
    g.beginPath();
    g.arc(half, half, 4.5, 0, Math.PI * 2);
    g.fill();

    return c;
  }

  // Crisp four-point star shape for floating sparkle particles
  function makeDiamondSprite(rgb) {
    var size = 48;
    var half = size * 0.5;
    var c = createOffscreenCanvas(size, size);
    var g = c.getContext('2d');
    if (!g) return c;

    var halo = g.createRadialGradient(half, half, 0, half, half, half * 0.65);
    halo.addColorStop(0, rgbStr(rgb, 0.7));
    halo.addColorStop(0.5, rgbStr(rgb, 0.2));
    halo.addColorStop(1, rgbStr(rgb, 0));
    g.fillStyle = halo;
    g.fillRect(0, 0, size, size);

    g.save();
    g.translate(half, half);
    var rOuter = half * 0.88;
    var rInner = half * 0.16;
    g.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = (i * Math.PI) / 4;
      var r = i % 2 === 0 ? rOuter : rInner;
      var px = Math.cos(a) * r;
      var py = Math.sin(a) * r;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();

    var fill = g.createRadialGradient(0, 0, 0, 0, 0, rOuter);
    fill.addColorStop(0, 'rgba(255,255,255,1)');
    fill.addColorStop(0.35, rgbStr(lerpColor(rgb, [255, 255, 255], 0.45), 0.95));
    fill.addColorStop(1, rgbStr(rgb, 0.12));
    g.fillStyle = fill;
    g.fill();
    g.restore();

    return c;
  }

  // =========================================================================
  // Cached Milky Way & Moon Offscreen Builders
  // =========================================================================

  function buildMilkyWayCanvas(seasonCfg, cssW, cssH) {
    // Render at ~0.5x CSS resolution (capped for ultra-fast baking & smooth soft nebula look)
    var scale = 0.5;
    var maxW = 760;
    var maxH = 520;
    var w = Math.max(240, Math.round(cssW * scale));
    var h = Math.max(160, Math.round(cssH * scale));
    if (w > maxW) {
      var ratioW = maxW / w;
      w = maxW;
      h = Math.max(120, Math.round(h * ratioW));
    }
    if (h > maxH) {
      var ratioH = maxH / h;
      h = maxH;
      w = Math.max(180, Math.round(w * ratioH));
    }

    var c = createOffscreenCanvas(w, h);
    var g = c.getContext('2d');
    if (!g) return c;

    var mw = seasonCfg.milkyWay;
    var rng = createRng(seasonCfg.seed * 7919 + 31);
    var diag = Math.hypot(w, h);
    var bandH = Math.min(w, h) * mw.bandWidth;

    g.save();
    g.translate(w * (0.5 + mw.offsetX), h * (0.5 + mw.offsetY));
    g.rotate(mw.angle);

    // 1. Broad soft galactic veil along a subtle S-curve
    g.globalCompositeOperation = 'lighter';
    var steps = 26;
    for (var i = 0; i <= steps; i++) {
      var u = i / steps; // 0..1 along band
      var lx = (u - 0.5) * diag * 1.25;
      var curveY = Math.sin(u * Math.PI * 1.8 - 0.5) * bandH * 0.24;
      // Richer galactic bulge near center-right
      var density = 0.55 + 0.55 * Math.exp(-Math.pow((u - 0.52) / 0.34, 2));
      var r = bandH * (0.72 + rng() * 0.45) * density;

      var outerGrad = g.createRadialGradient(lx, curveY, 0, lx, curveY, r);
      outerGrad.addColorStop(0.0, rgbStr(mw.edgeColor, 0.085 * density));
      outerGrad.addColorStop(0.5, rgbStr(mw.edgeColor, 0.04 * density));
      outerGrad.addColorStop(1.0, rgbStr(mw.edgeColor, 0));
      g.fillStyle = outerGrad;
      g.beginPath();
      g.arc(lx, curveY, r, 0, Math.PI * 2);
      g.fill();
    }

    // 2. Luminous mottled star-cloud puffs (core & highlights)
    var cloudCount = 58;
    for (var j = 0; j < cloudCount; j++) {
      var cu = rng();
      var cx = (cu - 0.5) * diag * 1.2;
      var cyBase = Math.sin(cu * Math.PI * 1.8 - 0.5) * bandH * 0.24;
      var cy = cyBase + gaussianRandom(rng) * bandH * 0.22;
      var bulge = 0.5 + 0.6 * Math.exp(-Math.pow((cu - 0.52) / 0.32, 2));
      var cr = bandH * (0.18 + rng() * 0.36);
      var col = rng() < 0.65 ? mw.coreColor : mw.highlightColor;
      var alpha = (0.045 + rng() * 0.055) * bulge;

      g.save();
      g.translate(cx, cy);
      g.rotate((rng() - 0.5) * 0.7);
      g.scale(1.35 + rng() * 0.7, 0.55 + rng() * 0.35);

      var cg = g.createRadialGradient(0, 0, 0, 0, 0, cr);
      cg.addColorStop(0.0, rgbStr(col, alpha));
      cg.addColorStop(0.45, rgbStr(col, alpha * 0.42));
      cg.addColorStop(1.0, rgbStr(col, 0));
      g.fillStyle = cg;
      g.beginPath();
      g.arc(0, 0, cr, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // 3. Subtle dark cosmic dust rift (Great Rift look) carved gently through the center
    g.globalCompositeOperation = 'destination-out';
    for (var d = 0; d < 22; d++) {
      var du = 0.14 + (d / 21) * 0.72;
      var dx = (du - 0.5) * diag * 1.15 + (rng() - 0.5) * 18;
      var dy = Math.sin(du * Math.PI * 1.8 - 0.5) * bandH * 0.24 + (rng() - 0.5) * bandH * 0.14;
      var dr = bandH * (0.12 + rng() * 0.16);

      g.save();
      g.translate(dx, dy);
      g.scale(1.8, 0.45);
      var dg = g.createRadialGradient(0, 0, 0, 0, 0, dr);
      dg.addColorStop(0, 'rgba(0,0,0,0.34)');
      dg.addColorStop(0.6, 'rgba(0,0,0,0.12)');
      dg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = dg;
      g.beginPath();
      g.arc(0, 0, dr, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // 4. Dense micro-star dust embedded in the Milky Way (zero per-frame cost!)
    g.globalCompositeOperation = 'lighter';
    var dustStars = 850;
    for (var s = 0; s < dustStars; s++) {
      var su = rng();
      var sx = (su - 0.5) * diag * 1.22;
      var syBase = Math.sin(su * Math.PI * 1.8 - 0.5) * bandH * 0.24;
      var spread = gaussianRandom(rng) * bandH * 0.30;
      var sy = syBase + spread;
      var distNorm = Math.min(1, Math.abs(spread) / (bandH * 0.65));
      var sr = (0.35 + Math.pow(rng(), 2.4) * 1.15) * (1.15 - distNorm * 0.45);
      var sAlpha = (0.16 + rng() * 0.62) * (1 - distNorm * 0.55);

      var tintRoll = rng();
      var sCol = tintRoll < 0.5 ? [255, 255, 255] : tintRoll < 0.8 ? mw.coreColor : mw.highlightColor;
      g.fillStyle = rgbStr(sCol, sAlpha);
      g.beginPath();
      g.arc(sx, sy, sr, 0, Math.PI * 2);
      g.fill();
    }

    g.restore();
    return c;
  }

  function buildMoonCanvas(seasonCfg) {
    var size = 192;
    var half = size * 0.5;
    var r = size * 0.36;
    var c = createOffscreenCanvas(size, size);
    var g = c.getContext('2d');
    if (!g) return c;

    var moon = seasonCfg.moon;
    var rng = createRng(seasonCfg.seed * 131 + 7);

    // Build masked illuminated disc on a temp canvas so crescent shadow doesn't erase glow
    var disc = createOffscreenCanvas(size, size);
    var dg = disc.getContext('2d');
    if (!dg) return c;

    dg.save();
    dg.translate(half, half);
    dg.rotate(moon.tilt || 0);

    // Clip to moon sphere
    dg.beginPath();
    dg.arc(0, 0, r, 0, Math.PI * 2);
    dg.clip();

    // Base luminous lunar surface gradient
    var surfGrad = dg.createRadialGradient(-r * 0.25, -r * 0.22, r * 0.08, 0, 0, r * 1.05);
    surfGrad.addColorStop(0.0, 'rgba(255,255,255,1)');
    surfGrad.addColorStop(0.45, rgbStr(moon.color, 0.98));
    surfGrad.addColorStop(0.88, rgbStr(lerpColor(moon.color, [185, 192, 212], 0.32), 0.96));
    surfGrad.addColorStop(1.0, rgbStr(lerpColor(moon.color, [145, 155, 185], 0.45), 0.94));
    dg.fillStyle = surfGrad;
    dg.fillRect(-r, -r, r * 2, r * 2);

    // Soft fairytale lunar maria (gentle dark seas, painterly & kid-friendly)
    var maria = [
      [-0.24, -0.20, 0.30, 0.24, 0.3, 0.13],
      [0.14, -0.26, 0.24, 0.20, -0.4, 0.11],
      [-0.06, 0.06, 0.28, 0.22, 0.2, 0.10],
      [0.26, 0.12, 0.22, 0.26, -0.2, 0.12],
      [-0.30, 0.22, 0.19, 0.15, 0.5, 0.09],
      [0.05, 0.34, 0.18, 0.13, 0.1, 0.08]
    ];
    for (var m = 0; m < maria.length; m++) {
      var ma = maria[m];
      dg.save();
      dg.translate(ma[0] * r, ma[1] * r);
      dg.rotate(ma[4]);
      dg.scale(1, ma[3] / ma[2]);
      var mg = dg.createRadialGradient(0, 0, 0, 0, 0, ma[2] * r);
      mg.addColorStop(0, 'rgba(92, 104, 138, ' + ma[5] + ')');
      mg.addColorStop(0.7, 'rgba(92, 104, 138, ' + (ma[5] * 0.4) + ')');
      mg.addColorStop(1, 'rgba(92, 104, 138, 0)');
      dg.fillStyle = mg;
      dg.beginPath();
      dg.arc(0, 0, ma[2] * r, 0, Math.PI * 2);
      dg.fill();
      dg.restore();
    }

    // Subtle tiny bright rim craters
    for (var cr = 0; cr < 7; cr++) {
      var cx = (rng() - 0.5) * r * 1.25;
      var cy = (rng() - 0.5) * r * 1.25;
      var crR = (0.04 + rng() * 0.06) * r;
      dg.fillStyle = 'rgba(255,255,255,0.12)';
      dg.beginPath();
      dg.arc(cx, cy, crR, 0, Math.PI * 2);
      dg.fill();
    }

    // Phase masking (for crescent & gibbous moons)
    var phase = clamp(moon.phase, 0.05, 1.0);
    if (phase < 0.99) {
      if (phase < 0.5) {
        // Crescent: carve shadow from left-side circle
        var carveShift = lerp(r * 0.36, r * 1.18, phase * 2);
        dg.globalCompositeOperation = 'destination-out';
        var carveGrad = dg.createRadialGradient(-carveShift, 0, r * 0.72, -carveShift, 0, r * 1.02);
        carveGrad.addColorStop(0, 'rgba(0,0,0,0.92)');
        carveGrad.addColorStop(0.88, 'rgba(0,0,0,0.88)');
        carveGrad.addColorStop(1, 'rgba(0,0,0,0)');
        dg.fillStyle = carveGrad;
        dg.beginPath();
        dg.arc(-carveShift, 0, r * 1.02, 0, Math.PI * 2);
        dg.fill();
      } else {
        // Gibbous: gentle curved shadow on one side
        dg.globalCompositeOperation = 'source-atop';
        var gibShift = lerp(r * 1.1, r * 1.88, (phase - 0.5) * 2);
        var gibGrad = dg.createRadialGradient(-gibShift, 0, r * 0.72, -gibShift, 0, r * 1.12);
        gibGrad.addColorStop(0, 'rgba(8, 16, 40, 0.86)');
        gibGrad.addColorStop(0.82, 'rgba(8, 16, 40, 0.65)');
        gibGrad.addColorStop(1, 'rgba(8, 16, 40, 0)');
        dg.fillStyle = gibGrad;
        dg.beginPath();
        dg.arc(-gibShift, 0, r * 1.12, 0, Math.PI * 2);
        dg.fill();
      }
    }

    dg.restore();

    // Composite onto final moon sprite with soft luminous rim glow + faint earthshine
    g.save();
    // Soft tight inner halo
    var innerHalo = g.createRadialGradient(half, half, r * 0.7, half, half, half);
    innerHalo.addColorStop(0.0, rgbStr(moon.glowColor, 0.38));
    innerHalo.addColorStop(0.55, rgbStr(moon.glowColor, 0.14));
    innerHalo.addColorStop(1.0, rgbStr(moon.glowColor, 0));
    g.fillStyle = innerHalo;
    g.fillRect(0, 0, size, size);

    // Subtle earthshine silhouette for crescent phases
    if (phase < 0.5) {
      g.fillStyle = rgbStr(moon.glowColor, 0.06);
      g.beginPath();
      g.arc(half, half, r * 0.99, 0, Math.PI * 2);
      g.fill();
    }

    g.drawImage(disc, 0, 0);
    g.restore();

    return c;
  }

  // =========================================================================
  // Starfield & Ambient Mote Generators
  // =========================================================================

  function createStarfield() {
    var rng = createRng(20261207);
    var stars = [];

    // Spectral distribution (realistic yet vivid jewel-box night sky)
    var brightColors = ['white', 'blueWhite', 'gold', 'cyan', 'amber', 'rose', 'lavender'];

    // Tier 1: Distant fine background dust stars (~155)
    for (var i = 0; i < 155; i++) {
      var cIdx = rng() < 0.55 ? 0 : rng() < 0.82 ? 1 : 2;
      stars.push({
        nx: rng(),
        ny: rng(),
        tier: 0,
        mag: 4.2 + rng() * 1.8, // dim
        size: 0.75 + rng() * 0.85,
        colorKey: brightColors[cIdx],
        baseAlpha: 0.25 + rng() * 0.42,
        twinkleSpeed: 0.9 + rng() * 2.2,
        twinklePhase: rng() * Math.PI * 2,
        twinkleSpeed2: 2.1 + rng() * 3.1,
        twinklePhase2: rng() * Math.PI * 2,
        glintPhase: rng() * Math.PI * 2,
        glintSpeed: 0.4 + rng() * 0.6,
        flareAngle: 0
      });
    }

    // Tier 2: Medium jewel stars (~88)
    for (var j = 0; j < 88; j++) {
      var colRoll = rng();
      var colorKey =
        colRoll < 0.30 ? 'white' :
        colRoll < 0.54 ? 'blueWhite' :
        colRoll < 0.72 ? 'gold' :
        colRoll < 0.83 ? 'cyan' :
        colRoll < 0.91 ? 'amber' :
        colRoll < 0.96 ? 'lavender' : 'rose';

      stars.push({
        nx: rng(),
        ny: rng(),
        tier: 1,
        mag: 2.3 + rng() * 1.9,
        size: 1.5 + rng() * 1.35,
        colorKey: colorKey,
        baseAlpha: 0.52 + rng() * 0.36,
        twinkleSpeed: 1.3 + rng() * 2.6,
        twinklePhase: rng() * Math.PI * 2,
        twinkleSpeed2: 3.0 + rng() * 3.8,
        twinklePhase2: rng() * Math.PI * 2,
        glintPhase: rng() * Math.PI * 2,
        glintSpeed: 0.55 + rng() * 0.85,
        flareAngle: (rng() - 0.5) * 0.2
      });
    }

    // Tier 3: Hero 1st-2nd magnitude dazzling sparkle stars (~34)
    // Stratified slightly so bright sparkles decorate the entire sky harmoniously
    for (var k = 0; k < 34; k++) {
      var gridCols = 7;
      var gridRows = 5;
      var cell = k % (gridCols * gridRows);
      var gx = cell % gridCols;
      var gy = Math.floor(cell / gridCols);
      var nx = clamp((gx + 0.15 + rng() * 0.7) / gridCols, 0.03, 0.97);
      var ny = clamp((gy + 0.12 + rng() * 0.74) / gridRows, 0.04, 0.94);

      var hRoll = rng();
      var hColor =
        hRoll < 0.28 ? 'white' :
        hRoll < 0.50 ? 'blueWhite' :
        hRoll < 0.68 ? 'gold' :
        hRoll < 0.80 ? 'cyan' :
        hRoll < 0.90 ? 'amber' :
        hRoll < 0.95 ? 'rose' : 'lavender';

      stars.push({
        nx: nx,
        ny: ny,
        tier: 2,
        mag: 0.5 + rng() * 1.6,
        size: 2.5 + rng() * 2.1,
        colorKey: hColor,
        baseAlpha: 0.76 + rng() * 0.24,
        twinkleSpeed: 1.5 + rng() * 2.8,
        twinklePhase: rng() * Math.PI * 2,
        twinkleSpeed2: 3.4 + rng() * 4.2,
        twinklePhase2: rng() * Math.PI * 2,
        glintPhase: rng() * Math.PI * 2,
        glintSpeed: 0.45 + rng() * 0.75,
        flareAngle: (rng() - 0.5) * 0.16
      });
    }

    return stars;
  }

  function createMilkyWayJewels(seasonCfg) {
    var rng = createRng(seasonCfg.seed * 3571 + 99);
    var mw = seasonCfg.milkyWay;
    var jewels = [];
    var count = 38;
    for (var i = 0; i < count; i++) {
      var u = rng();
      var spread = gaussianRandom(rng) * 0.11;
      jewels.push({
        u: u,
        spread: spread,
        size: 1.2 + rng() * 2.0,
        colorKey: rng() < 0.45 ? 'white' : rng() < 0.75 ? 'blueWhite' : (seasonCfg.accentColors[i % seasonCfg.accentColors.length]),
        phase: rng() * Math.PI * 2,
        speed: 1.8 + rng() * 3.4
      });
    }
    return jewels;
  }

  function createAmbientMotes() {
    var rng = createRng(884422);
    var motes = [];
    for (var i = 0; i < 26; i++) {
      motes.push({
        nx: rng(),
        ny: rng(),
        vx: (rng() - 0.5) * 0.008,
        vy: -0.004 - rng() * 0.009,
        size: 1.6 + rng() * 2.6,
        phase: rng() * Math.PI * 2,
        speed: 1.1 + rng() * 2.1,
        colorIdx: i
      });
    }
    return motes;
  }

  // =========================================================================
  // Sky Engine State & Core Implementation
  // =========================================================================

  var state = {
    canvas: null,
    ctx: null,
    width: 1024,
    height: 768,
    dpr: 1,

    running: false,
    rafId: 0,
    lastTimestamp: 0,
    elapsed: 0,
    sizeCheckCounter: 0,

    // Seasons & smooth crossfade
    currentSeason: 'spring',
    prevSeason: 'spring',
    seasonBlend: 1, // 0 -> 1 transition progress
    seasonTransitionDuration: 1.4,

    // Cached visual assets
    sprites: null,
    skyGradient: null,
    skyGradientDirty: true,
    milkyWayCache: {}, // seasonId -> offscreen canvas
    milkyWaySizeKey: '',
    moonCache: {},     // seasonId -> offscreen canvas
    mwJewelsCache: {}, // seasonId -> array of live twinkling Milky Way stars

    // Scene entities
    stars: createStarfield(),
    motes: createAmbientMotes(),
    meteors: [],
    sparkles: [],
    celebrations: [],
    waves: [],

    // Timers & shower state
    nextMeteorIn: 2.2,
    showerActive: false,
    showerTime: 0,
    showerDuration: 5.5,
    showerSpawnAccum: 0,
    showerBolideTimer: 0,
    showerBoost: 0, // 0..1 smooth sky-wide sparkle surge during shower
    showerDirection: 1, // 1 = left->right, -1 = right->left

    // Listeners cleanup
    resizeObserver: null,
    onResizeBound: null,
    onVisibilityBound: null
  };

  function ensureSprites() {
    if (!state.sprites) {
      state.sprites = buildSpriteAtlas();
    }
  }

  function getMilkyWayCanvas(seasonId) {
    var key = state.width + 'x' + state.height;
    if (state.milkyWaySizeKey !== key) {
      state.milkyWayCache = {};
      state.milkyWaySizeKey = key;
    }
    if (!state.milkyWayCache[seasonId]) {
      state.milkyWayCache[seasonId] = buildMilkyWayCanvas(SEASONS[seasonId], state.width, state.height);
    }
    return state.milkyWayCache[seasonId];
  }

  function getMoonCanvas(seasonId) {
    if (!state.moonCache[seasonId]) {
      state.moonCache[seasonId] = buildMoonCanvas(SEASONS[seasonId]);
    }
    return state.moonCache[seasonId];
  }

  function getMilkyWayJewels(seasonId) {
    if (!state.mwJewelsCache[seasonId]) {
      state.mwJewelsCache[seasonId] = createMilkyWayJewels(SEASONS[seasonId]);
    }
    return state.mwJewelsCache[seasonId];
  }

  function resolveCanvas(target) {
    if (!target) return null;
    if (typeof target === 'string') {
      return document.querySelector(target);
    }
    return target;
  }

  function syncCanvasSize(force) {
    if (!state.canvas || !state.ctx) return false;
    var rect = state.canvas.getBoundingClientRect ? state.canvas.getBoundingClientRect() : null;
    var cssW = rect ? Math.round(rect.width) : 0;
    var cssH = rect ? Math.round(rect.height) : 0;

    if (cssW <= 0 || cssH <= 0) {
      cssW = state.canvas.clientWidth || window.innerWidth || 1024;
      cssH = state.canvas.clientHeight || window.innerHeight || 768;
    }

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var targetW = Math.max(1, Math.round(cssW * dpr));
    var targetH = Math.max(1, Math.round(cssH * dpr));

    if (!force && cssW === state.width && cssH === state.height &&
        state.canvas.width === targetW && state.canvas.height === targetH && state.dpr === dpr) {
      return false;
    }

    state.width = cssW;
    state.height = cssH;
    state.dpr = dpr;
    state.canvas.width = targetW;
    state.canvas.height = targetH;
    state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.skyGradientDirty = true;
    return true;
  }

  function buildSkyGradient(ctx, blend) {
    var fromCfg = SEASONS[state.prevSeason];
    var toCfg = SEASONS[state.currentSeason];
    var t = easeInOutSine(clamp(blend, 0, 1));
    var grad = ctx.createLinearGradient(0, 0, 0, state.height);
    var stops = [0, 0.34, 0.72, 1.0];
    for (var i = 0; i < 4; i++) {
      var col = t >= 0.999 ? toCfg.skyStops[i] : lerpColor(fromCfg.skyStops[i], toCfg.skyStops[i], t);
      grad.addColorStop(stops[i], rgbStr(col));
    }
    return grad;
  }

  // =========================================================================
  // Particle & Effect Spawners
  // =========================================================================

  function pushSparkle(sp) {
    if (state.sparkles.length >= MAX_SPARKLES) {
      // Recycle oldest sparkle cleanly
      state.sparkles.shift();
    }
    state.sparkles.push(sp);
  }

  function pushMeteor(m) {
    if (state.meteors.length >= MAX_METEORS) {
      state.meteors.shift();
    }
    state.meteors.push(m);
  }

  function pushWave(w) {
    if (state.waves.length >= MAX_WAVES) {
      state.waves.shift();
    }
    state.waves.push(w);
  }

  function randomAccentColor(seasonId) {
    var arr = SEASONS[seasonId || state.currentSeason].accentColors;
    return arr[(Math.random() * arr.length) | 0];
  }

  function spawnMeteorInternal(opts) {
    opts = opts || {};
    var w = state.width;
    var h = state.height;
    var dir = opts.direction !== undefined ? opts.direction : (Math.random() < 0.72 ? 1 : -1);
    var isBolide = Boolean(opts.bolide);
    var isShower = Boolean(opts.fromShower);

    // Natural diagonal fall angle (~20° to 42°)
    var baseAngle = dir > 0
      ? (0.34 + Math.random() * 0.38)
      : (Math.PI - (0.34 + Math.random() * 0.38));

    var startX, startY;
    if (opts.x !== undefined && opts.y !== undefined) {
      startX = opts.x;
      startY = opts.y;
    } else if (isShower) {
      // Wide distribution across top & entering side for full-sky curtain effect
      if (dir > 0) {
        startX = w * (-0.12 + Math.random() * 1.02);
        startY = h * (-0.08 + Math.random() * 0.46);
      } else {
        startX = w * (0.10 + Math.random() * 1.02);
        startY = h * (-0.08 + Math.random() * 0.46);
      }
    } else {
      startX = dir > 0
        ? w * (0.06 + Math.random() * 0.62)
        : w * (0.32 + Math.random() * 0.62);
      startY = h * (0.04 + Math.random() * 0.34);
    }

    var speed = isBolide
      ? (540 + Math.random() * 240)
      : (isShower ? (460 + Math.random() * 440) : (420 + Math.random() * 300));
    var scaleFactor = Math.max(0.75, Math.min(1.45, w / 1100));
    speed *= scaleFactor;

    var life = isBolide
      ? (1.05 + Math.random() * 0.55)
      : (isShower ? (0.58 + Math.random() * 0.68) : (0.55 + Math.random() * 0.52));

    var tailLen = isBolide
      ? (195 + Math.random() * 120) * scaleFactor
      : (95 + Math.random() * 115) * scaleFactor;

    var colorKey = opts.colorKey || (isBolide
      ? (Math.random() < 0.45 ? 'gold' : Math.random() < 0.78 ? 'cyan' : 'rose')
      : (Math.random() < 0.45 ? 'white' : randomAccentColor()));

    pushMeteor({
      x: startX,
      y: startY,
      vx: Math.cos(baseAngle) * speed,
      vy: Math.sin(baseAngle) * speed,
      life: 0,
      maxLife: life,
      tailLen: tailLen,
      thickness: isBolide ? (3.2 + Math.random() * 1.5) : (1.4 + Math.random() * 1.3),
      colorKey: colorKey,
      bolide: isBolide,
      sparkAccum: 0,
      burstDone: false
    });
  }

  /**
   * Build luminous star nodes & connecting segments around (cx, cy) for celebrate().
   * If options.stars (and optionally options.lines) are passed, uses them directly.
   * Otherwise gathers nearby background stars + harmonious synthetic star vertices
   * so the user always sees a dazzling constellation light-connection web!
   */
  function buildCelebrationWeb(cx, cy, options) {
    var nodes = [];
    var edges = [];
    var w = state.width;
    var h = state.height;
    var minDim = Math.min(w, h);

    if (options && Array.isArray(options.stars) && options.stars.length >= 2) {
      for (var s = 0; s < options.stars.length; s++) {
        var pt = options.stars[s];
        var sx = Array.isArray(pt) ? pt[0] : pt.x;
        var sy = Array.isArray(pt) ? pt[1] : pt.y;
        if (sx >= 0 && sx <= 1 && sy >= 0 && sy <= 1) {
          sx *= w;
          sy *= h;
        }
        nodes.push({
          x: sx,
          y: sy,
          colorKey: s % 2 === 0 ? 'gold' : randomAccentColor(),
          igniteTime: 0.08 + s * 0.055,
          ignited: false,
          size: 1.0 + Math.random() * 0.45
        });
      }
      if (Array.isArray(options.lines) && options.lines.length > 0) {
        for (var l = 0; l < options.lines.length; l++) {
          var pair = options.lines[l];
          var a = pair[0];
          var b = pair[1];
          if (nodes[a] && nodes[b]) {
            var delay = Math.min(0.45, l * 0.065);
            edges.push({
              a: a,
              b: b,
              delay: delay,
              duration: 0.28,
              colorKey: l % 2 === 0 ? 'gold' : 'cyan'
            });
            nodes[b].igniteTime = Math.min(nodes[b].igniteTime, delay + 0.25);
          }
        }
        return { nodes: nodes, edges: edges };
      }
    }

    // Standard contract: celebrate(x, y) — weave luminous constellation lines around (cx, cy)
    var radiusMin = minDim * 0.065;
    var radiusMax = minDim * 0.22;

    // Center hub node
    nodes.push({
      x: cx,
      y: cy,
      colorKey: 'gold',
      igniteTime: 0,
      ignited: true,
      size: 1.45
    });

    // Gather up to 4 real nearby bright/medium background stars
    var candidates = [];
    for (var i = 0; i < state.stars.length; i++) {
      var st = state.stars[i];
      if (st.tier < 1) continue;
      var px = st.nx * w;
      var py = st.ny * h;
      var dist = Math.hypot(px - cx, py - cy);
      if (dist >= radiusMin && dist <= radiusMax) {
        candidates.push({ x: px, y: py, dist: dist, colorKey: st.colorKey, angle: Math.atan2(py - cy, px - cx) });
      }
    }
    candidates.sort(function (u, v) { return u.dist - v.dist; });

    var chosen = [];
    for (var c = 0; c < candidates.length && chosen.length < 4; c++) {
      // Ensure decent angular spacing so lines look like a clean constellation
      var ok = true;
      for (var e = 0; e < chosen.length; e++) {
        var diff = Math.abs(Math.atan2(Math.sin(candidates[c].angle - chosen[e].angle), Math.cos(candidates[c].angle - chosen[e].angle)));
        if (diff < 0.55) {
          ok = false;
          break;
        }
      }
      if (ok) chosen.push(candidates[c]);
    }

    // Fill up to 7 surrounding star nodes with golden-ratio angular spacing
    var targetOuter = 7;
    var baseAngle = Math.random() * Math.PI * 2;
    for (var k = chosen.length; k < targetOuter; k++) {
      var ang = baseAngle + (k * Math.PI * 2) / targetOuter + (Math.random() - 0.5) * 0.35;
      var rad = lerp(minDim * 0.075, minDim * 0.19, (k % 2 === 0 ? 0.28 : 0.72) + (Math.random() - 0.5) * 0.25);
      chosen.push({
        x: clamp(cx + Math.cos(ang) * rad, 18, w - 18),
        y: clamp(cy + Math.sin(ang) * rad, 18, h - 18),
        angle: ang,
        colorKey: k % 2 === 0 ? 'gold' : randomAccentColor()
      });
    }

    // Sort outer nodes around center so perimeter constellation links never awkwardly self-cross
    chosen.sort(function (u, v) { return u.angle - v.angle; });

    for (var n = 0; n < chosen.length; n++) {
      nodes.push({
        x: chosen[n].x,
        y: chosen[n].y,
        colorKey: chosen[n].colorKey || randomAccentColor(),
        igniteTime: 0.18 + n * 0.04,
        ignited: false,
        size: 0.85 + Math.random() * 0.45
      });
    }

    // Connect center -> outer spokes (primary light rays)
    for (var p = 1; p < nodes.length; p++) {
      var delaySpoke = (p - 1) * 0.032;
      edges.push({
        a: 0,
        b: p,
        delay: delaySpoke,
        duration: 0.24,
        colorKey: p % 2 === 1 ? 'gold' : 'cyan'
      });
      nodes[p].igniteTime = delaySpoke + 0.21;
    }

    // Connect neighboring outer star nodes to form glowing constellation polygon links
    for (var q = 1; q < nodes.length; q++) {
      var nextIdx = q === nodes.length - 1 ? 1 : q + 1;
      // Leave 1-2 gaps randomly so it feels like an authentic constellation figure, not a rigid wheel
      if (q === 3) continue;
      edges.push({
        a: q,
        b: nextIdx,
        delay: 0.18 + (q - 1) * 0.045,
        duration: 0.26,
        colorKey: q % 2 === 0 ? 'white' : 'gold'
      });
    }

    return { nodes: nodes, edges: edges };
  }

  function spawnCelebrationBurst(cx, cy, options) {
    options = options || {};
    var intensity = clamp(options.intensity || 1, 0.5, 1.8);
    var web = buildCelebrationWeb(cx, cy, options);

    if (state.celebrations.length >= MAX_CELEBRATIONS) {
      state.celebrations.shift();
    }

    state.celebrations.push({
      x: cx,
      y: cy,
      age: 0,
      duration: 1.85,
      nodes: web.nodes,
      edges: web.edges,
      intensity: intensity,
      primaryColor: options.colorKey || 'gold',
      secondaryColor: randomAccentColor()
    });

    // Double luminous expanding shockwave rings
    var minDim = Math.min(state.width, state.height);
    pushWave({
      x: cx,
      y: cy,
      age: 0,
      duration: 0.95,
      maxRadius: minDim * 0.24 * intensity,
      colorKey: 'gold',
      lineWidth: 3.2
    });
    pushWave({
      x: cx,
      y: cy,
      age: -0.09, // Slight staggered secondary ring
      duration: 1.12,
      maxRadius: minDim * 0.30 * intensity,
      colorKey: randomAccentColor(),
      lineWidth: 2.0
    });

    // Maximum sparkle burst around (cx, cy)
    var sparkleCount = Math.round(46 * intensity);
    for (var i = 0; i < sparkleCount; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = (45 + Math.pow(Math.random(), 0.7) * 235) * intensity;
      var isStar = Math.random() < 0.62;
      pushSparkle({
        x: cx + (Math.random() - 0.5) * 14,
        y: cy + (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        drag: 0.93 + Math.random() * 0.045,
        gravity: 8 + Math.random() * 14,
        age: 0,
        maxLife: 0.7 + Math.random() * 1.15,
        size: isStar ? (10 + Math.random() * 16) : (5 + Math.random() * 8),
        colorKey: i % 3 === 0 ? 'gold' : (i % 4 === 0 ? 'white' : randomAccentColor()),
        kind: isStar ? (Math.random() < 0.45 ? 'flare' : 'diamond') : 'glow',
        twinkleSpeed: 7 + Math.random() * 11,
        twinklePhase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 2.6,
        rotation: Math.random() * Math.PI
      });
    }

    // 4 joyful mini comet sparks radiating outward
    var cometCount = 4;
    for (var m = 0; m < cometCount; m++) {
      var ca = (m * Math.PI * 2) / cometCount + (Math.random() - 0.5) * 0.65;
      var cSpd = 210 + Math.random() * 120;
      pushMeteor({
        x: cx,
        y: cy,
        vx: Math.cos(ca) * cSpd,
        vy: Math.sin(ca) * cSpd,
        life: 0,
        maxLife: 0.34 + Math.random() * 0.22,
        tailLen: 46 + Math.random() * 34,
        thickness: 2.0,
        colorKey: m % 2 === 0 ? 'gold' : 'cyan',
        bolide: false,
        sparkAccum: 0,
        burstDone: true
      });
    }
  }

  function spawnNodeIgnitionSparkles(nx, ny, colorKey) {
    for (var i = 0; i < 6; i++) {
      var a = Math.random() * Math.PI * 2;
      var spd = 25 + Math.random() * 78;
      pushSparkle({
        x: nx,
        y: ny,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        drag: 0.92,
        gravity: 5,
        age: 0,
        maxLife: 0.45 + Math.random() * 0.55,
        size: 8 + Math.random() * 11,
        colorKey: i % 2 === 0 ? 'white' : (colorKey || 'gold'),
        kind: i % 2 === 0 ? 'diamond' : 'flare',
        twinkleSpeed: 9 + Math.random() * 8,
        twinklePhase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 3,
        rotation: Math.random() * Math.PI
      });
    }
  }

  // =========================================================================
  // Update Step (60fps simulation)
  // =========================================================================

  function update(dt) {
    state.elapsed += dt;

    // Periodic lazy size verification (handles CSS layout settling on iPad Safari)
    state.sizeCheckCounter++;
    if (state.sizeCheckCounter >= 24) {
      state.sizeCheckCounter = 0;
      syncCanvasSize(false);
    }

    // 1. Season transition crossfade
    if (state.seasonBlend < 1) {
      state.seasonBlend = Math.min(1, state.seasonBlend + dt / state.seasonTransitionDuration);
      state.skyGradientDirty = true;
    }

    // 2. Ambient floating stardust motes
    for (var m = 0; m < state.motes.length; m++) {
      var mote = state.motes[m];
      mote.nx += mote.vx * dt + Math.sin(state.elapsed * 0.45 + mote.phase) * 0.002 * dt;
      mote.ny += mote.vy * dt;
      if (mote.ny < -0.04) {
        mote.ny = 1.04;
        mote.nx = Math.random();
      }
      if (mote.nx < -0.04) mote.nx = 1.04;
      if (mote.nx > 1.04) mote.nx = -0.04;
    }

    // 3. Occasional natural shooting stars
    state.nextMeteorIn -= dt;
    if (state.nextMeteorIn <= 0) {
      spawnMeteorInternal({ bolide: Math.random() < 0.09 });
      var range = SEASONS[state.currentSeason].meteorInterval;
      state.nextMeteorIn = lerp(range[0], range[1], Math.random());
    }

    // 4. All-complete meteor shower controller
    if (state.showerActive) {
      state.showerTime += dt;
      var progress = state.showerTime / state.showerDuration;
      // Smooth sky-wide sparkle surge
      var targetBoost = progress < 0.85 ? 1 : clamp(1 - (progress - 0.85) / 0.15, 0, 1);
      state.showerBoost += (targetBoost - state.showerBoost) * Math.min(1, dt * 4);

      if (state.showerTime < state.showerDuration) {
        // Wave cadence: opening burst -> steady stream -> grand finale crescendo!
        var rate = progress < 0.15 ? 14 : (progress > 0.72 ? 15 : 8.5);
        state.showerSpawnAccum += dt * rate;
        while (state.showerSpawnAccum >= 1) {
          state.showerSpawnAccum -= 1;
          spawnMeteorInternal({
            fromShower: true,
            direction: state.showerDirection,
            bolide: false
          });
        }

        // Hero bolide fireballs during shower
        state.showerBolideTimer -= dt;
        if (state.showerBolideTimer <= 0) {
          spawnMeteorInternal({
            fromShower: true,
            direction: state.showerDirection,
            bolide: true
          });
          state.showerBolideTimer = 0.75 + Math.random() * 0.65;
        }

        // Sky-wide celebratory diamond glitter rain
        if (Math.random() < dt * 22) {
          pushSparkle({
            x: Math.random() * state.width,
            y: Math.random() * state.height * 0.88,
            vx: (Math.random() - 0.5) * 18,
            vy: 10 + Math.random() * 24,
            drag: 0.985,
            gravity: 4,
            age: 0,
            maxLife: 0.8 + Math.random() * 1.1,
            size: 10 + Math.random() * 15,
            colorKey: Math.random() < 0.4 ? 'gold' : randomAccentColor(),
            kind: Math.random() < 0.5 ? 'flare' : 'diamond',
            twinkleSpeed: 6 + Math.random() * 9,
            twinklePhase: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 1.8,
            rotation: Math.random() * Math.PI
          });
        }
      } else {
        state.showerActive = false;
      }
    } else if (state.showerBoost > 0.002) {
      state.showerBoost = Math.max(0, state.showerBoost - dt * 0.7);
    }

    // 5. Update meteors & shed glowing wake sparkles
    for (var i = state.meteors.length - 1; i >= 0; i--) {
      var met = state.meteors[i];
      met.life += dt;
      met.x += met.vx * dt;
      met.y += met.vy * dt;

      // Shed trail sparkles
      var wakeRate = met.bolide ? 52 : 16;
      met.sparkAccum += dt * wakeRate;
      while (met.sparkAccum >= 1) {
        met.sparkAccum -= 1;
        pushSparkle({
          x: met.x + (Math.random() - 0.5) * (met.bolide ? 8 : 3),
          y: met.y + (Math.random() - 0.5) * (met.bolide ? 8 : 3),
          vx: -met.vx * 0.04 + (Math.random() - 0.5) * 26,
          vy: -met.vy * 0.04 + (Math.random() - 0.5) * 26,
          drag: 0.94,
          gravity: 8,
          age: 0,
          maxLife: met.bolide ? (0.45 + Math.random() * 0.55) : (0.28 + Math.random() * 0.35),
          size: met.bolide ? (8 + Math.random() * 12) : (4.5 + Math.random() * 6.5),
          colorKey: Math.random() < 0.4 ? 'white' : met.colorKey,
          kind: met.bolide && Math.random() < 0.5 ? 'diamond' : 'glow',
          twinkleSpeed: 9 + Math.random() * 9,
          twinklePhase: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 2.5,
          rotation: Math.random() * Math.PI
        });
      }

      // Bolide terminal sparkle pop near end of life
      if (met.bolide && !met.burstDone && met.life >= met.maxLife * 0.82) {
        met.burstDone = true;
        spawnNodeIgnitionSparkles(met.x, met.y, met.colorKey);
      }

      if (met.life >= met.maxLife) {
        state.meteors.splice(i, 1);
      }
    }

    // 6. Update celebration light-connection webs
    for (var c = state.celebrations.length - 1; c >= 0; c--) {
      var cel = state.celebrations[c];
      cel.age += dt;

      // Trigger sparkling ignition bursts right when light beams reach each star node
      for (var n = 0; n < cel.nodes.length; n++) {
        var node = cel.nodes[n];
        if (!node.ignited && cel.age >= node.igniteTime) {
          node.ignited = true;
          spawnNodeIgnitionSparkles(node.x, node.y, node.colorKey);
        }
      }

      if (cel.age >= cel.duration) {
        state.celebrations.splice(c, 1);
      }
    }

    // 7. Update expanding shockwave rings
    for (var wv = state.waves.length - 1; wv >= 0; wv--) {
      var wave = state.waves[wv];
      wave.age += dt;
      if (wave.age >= wave.duration) {
        state.waves.splice(wv, 1);
      }
    }

    // 8. Update sparkles
    var dragBase = dt * 60;
    for (var sp = state.sparkles.length - 1; sp >= 0; sp--) {
      var p = state.sparkles[sp];
      p.age += dt;
      if (p.age >= p.maxLife) {
        state.sparkles.splice(sp, 1);
        continue;
      }
      var dPow = Math.pow(p.drag, dragBase);
      p.vx *= dPow;
      p.vy = p.vy * dPow + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.spin * dt;
    }
  }

  // =========================================================================
  // Render Pipeline (Zero shadowBlur, Sprite-Accelerated 60fps)
  // =========================================================================

  function render() {
    var ctx = state.ctx;
    if (!ctx) return;

    var w = state.width;
    var h = state.height;
    var t = state.elapsed;
    var blend = easeInOutSine(state.seasonBlend);
    var curCfg = SEASONS[state.currentSeason];
    var prevCfg = SEASONS[state.prevSeason];

    // Ensure sky gradient is up to date
    if (state.skyGradientDirty || !state.skyGradient) {
      state.skyGradient = buildSkyGradient(ctx, state.seasonBlend);
      state.skyGradientDirty = false;
    }

    // --- 1. Deep Blue to Black Night Sky Gradient ---
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = state.skyGradient;
    ctx.fillRect(0, 0, w, h);

    // Subtle atmospheric horizon glow (gives luminous depth near the bottom of the sky)
    var hCol = blend >= 0.999
      ? curCfg.horizonGlow.color
      : lerpColor(prevCfg.horizonGlow.color, curCfg.horizonGlow.color, blend);
    var hAlpha = lerp(prevCfg.horizonGlow.alpha, curCfg.horizonGlow.alpha, blend) + state.showerBoost * 0.08;
    var horizGrad = ctx.createRadialGradient(w * 0.5, h * 1.08, h * 0.05, w * 0.5, h * 1.08, Math.max(w, h) * 0.72);
    horizGrad.addColorStop(0, rgbStr(hCol, hAlpha));
    horizGrad.addColorStop(0.55, rgbStr(hCol, hAlpha * 0.35));
    horizGrad.addColorStop(1, rgbStr(hCol, 0));
    ctx.fillStyle = horizGrad;
    ctx.fillRect(0, 0, w, h);

    // --- 2. Milky Way (Cached Offscreen Canvas + Live Twinkling Jewel Stars) ---
    ctx.globalCompositeOperation = 'screen';
    var mwBreath = 0.94 + 0.06 * Math.sin(t * 0.55) + state.showerBoost * 0.12;

    if (blend < 0.999 && state.prevSeason !== state.currentSeason) {
      var prevMw = getMilkyWayCanvas(state.prevSeason);
      ctx.globalAlpha = prevCfg.milkyWay.opacity * (1 - blend) * mwBreath;
      ctx.drawImage(prevMw, 0, 0, w, h);
    }
    var curMw = getMilkyWayCanvas(state.currentSeason);
    ctx.globalAlpha = clamp(curCfg.milkyWay.opacity * blend * mwBreath, 0, 1);
    ctx.drawImage(curMw, 0, 0, w, h);

    // Live twinkling jewel stars nestled along the current Milky Way band
    renderMilkyWayJewels(ctx, curCfg, w, h, t, blend);

    // --- 3. Background Starfield (Brightness -> Size, Color, Glow, Sparkle Spikes) ---
    renderStars(ctx, w, h, t, lerp(prevCfg.twinkleBoost, curCfg.twinkleBoost, blend));

    // --- 4. Moon (With Breathing Atmospheric Halo & Lunar Ring) ---
    if (blend < 0.999 && state.prevSeason !== state.currentSeason) {
      renderMoon(ctx, prevCfg, w, h, t, 1 - blend);
    }
    renderMoon(ctx, curCfg, w, h, t, blend);

    // --- 5. Subtle Seasonal Floating Celestial Motes ---
    renderAmbientMotes(ctx, curCfg, w, h, t);

    // --- 6. Shooting Stars & Meteor Shower ---
    renderMeteors(ctx);

    // --- 7. Snap Celebration: Luminous Constellation Web (光の結線) & Shockwaves ---
    renderWaves(ctx);
    renderCelebrations(ctx);

    // --- 8. Sparkles & Glitter Dust ---
    renderSparkles(ctx);

    // Reset composite & alpha cleanly
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  function renderMilkyWayJewels(ctx, seasonCfg, w, h, t, seasonAlpha) {
    var jewels = getMilkyWayJewels(seasonCfg.id);
    var mw = seasonCfg.milkyWay;
    var diag = Math.hypot(w, h);
    var bandH = Math.min(w, h) * mw.bandWidth;
    var cosA = Math.cos(mw.angle);
    var sinA = Math.sin(mw.angle);
    var ox = w * (0.5 + mw.offsetX);
    var oy = h * (0.5 + mw.offsetY);
    var glows = state.sprites.glows;

    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < jewels.length; i++) {
      var jw = jewels[i];
      var lx = (jw.u - 0.5) * diag * 1.15;
      var ly = Math.sin(jw.u * Math.PI * 1.8 - 0.5) * bandH * 0.24 + jw.spread * Math.min(w, h);
      var px = ox + lx * cosA - ly * sinA;
      var py = oy + lx * sinA + ly * cosA;
      if (px < -10 || px > w + 10 || py < -10 || py > h + 10) continue;

      var tw = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * jw.speed + jw.phase), 2);
      var drawSize = jw.size * (3.2 + tw * 2.2);
      ctx.globalAlpha = clamp(tw * mw.opacity * seasonAlpha * (0.75 + state.showerBoost * 0.4), 0, 1);
      ctx.drawImage(glows[jw.colorKey], px - drawSize * 0.5, py - drawSize * 0.5, drawSize, drawSize);
    }
  }

  function renderStars(ctx, w, h, t, twinkleBoost) {
    var stars = state.stars;
    var glows = state.sprites.glows;
    var flares = state.sprites.flares;
    var boost = twinkleBoost + state.showerBoost * 0.65;

    ctx.globalCompositeOperation = 'lighter';

    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var x = s.nx * w;
      var y = s.ny * h;

      // Dual-frequency organic scintillation
      var w1 = 0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);
      var w2 = 0.5 + 0.5 * Math.sin(t * s.twinkleSpeed2 + s.twinklePhase2);
      var tw = w1 * 0.62 + w2 * 0.38;

      if (s.tier === 0) {
        // Distant crisp pinpoint stars
        var a0 = clamp(s.baseAlpha * (0.45 + tw * 0.72) * (1 + state.showerBoost * 0.35), 0.08, 0.95);
        var d0 = s.size * (2.6 + tw * 1.1);
        ctx.globalAlpha = a0;
        ctx.drawImage(glows[s.colorKey], x - d0 * 0.5, y - d0 * 0.5, d0, d0);
      } else if (s.tier === 1) {
        // Medium jewel-colored stars with soft glow + subtle peak cross glint
        var a1 = clamp(s.baseAlpha * (0.48 + tw * 0.65 * boost), 0.15, 1);
        var d1 = s.size * (4.4 + tw * 2.1);
        ctx.globalAlpha = a1;
        ctx.drawImage(glows[s.colorKey], x - d1 * 0.5, y - d1 * 0.5, d1, d1);

        // Occasional diamond sparkle spike when scintillation peaks
        if (tw > 0.76) {
          var spStrength = (tw - 0.76) / 0.24;
          var fSize1 = s.size * (7.5 + spStrength * 6.5 * boost);
          ctx.globalAlpha = clamp(spStrength * 0.72 * boost, 0, 0.92);
          ctx.drawImage(flares[s.colorKey], x - fSize1 * 0.5, y - fSize1 * 0.5, fSize1, fSize1);
        }
      } else {
        // Hero 1st/2nd magnitude stars: radiant halo + breathing diffraction spikes + periodic diamond glint!
        var glintWave = Math.pow(Math.max(0, Math.sin(t * s.glintSpeed + s.glintPhase)), 12);
        var pulse = 0.58 + tw * 0.42 + glintWave * 0.65 * boost;

        // Wide luminous aura
        var haloSize = s.size * (7.2 + pulse * 3.8);
        ctx.globalAlpha = clamp(s.baseAlpha * (0.48 + tw * 0.38 + state.showerBoost * 0.25), 0.25, 0.95);
        ctx.drawImage(glows[s.colorKey], x - haloSize * 0.5, y - haloSize * 0.5, haloSize, haloSize);

        // Crisp 4-point + diagonal sparkle flare (キラキラ最大)
        var flareSize = s.size * (9.2 + tw * 5.2 * boost + glintWave * 11.5 * boost);
        ctx.globalAlpha = clamp(s.baseAlpha * (0.62 + tw * 0.38 + glintWave * 0.5), 0.35, 1);
        ctx.drawImage(flares[s.colorKey], x - flareSize * 0.5, y - flareSize * 0.5, flareSize, flareSize);
      }
    }
  }

  function renderMoon(ctx, seasonCfg, w, h, t, alpha) {
    if (alpha <= 0.005) return;
    var moon = seasonCfg.moon;
    var mx = moon.x * w;
    var my = moon.y * h;
    var radius = Math.max(22, Math.min(w, h) * moon.radiusScale);
    var breath = 0.94 + 0.06 * Math.sin(t * 0.85);

    ctx.save();
    // Wide dreamy atmospheric glow halo
    ctx.globalCompositeOperation = 'screen';
    var haloR = radius * (4.2 + moon.haloStrength * 1.4) * breath;
    var haloGrad = ctx.createRadialGradient(mx, my, radius * 0.5, mx, my, haloR);
    haloGrad.addColorStop(0.0, rgbStr(moon.glowColor, 0.36 * moon.haloStrength * alpha));
    haloGrad.addColorStop(0.28, rgbStr(moon.glowColor, 0.16 * moon.haloStrength * alpha));
    haloGrad.addColorStop(0.62, rgbStr(moon.glowColor, 0.045 * moon.haloStrength * alpha));
    haloGrad.addColorStop(1.0, rgbStr(moon.glowColor, 0));
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(mx, my, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Delicate lunar ice/mist halo ring (月暈)
    if (moon.ringAlpha > 0) {
      var ringR = radius * 2.55 * (0.98 + 0.02 * Math.sin(t * 0.6));
      ctx.strokeStyle = rgbStr(moon.glowColor, moon.ringAlpha * alpha * breath);
      ctx.lineWidth = Math.max(1.5, radius * 0.06);
      ctx.beginPath();
      ctx.arc(mx, my, ringR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Pre-baked detailed lunar disc
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
    var moonSprite = getMoonCanvas(seasonCfg.id);
    // In buildMoonCanvas, radius = size * 0.36 -> spriteSize = radius / 0.36
    var drawSize = radius / 0.36;
    ctx.drawImage(moonSprite, mx - drawSize * 0.5, my - drawSize * 0.5, drawSize, drawSize);
    ctx.restore();
  }

  function renderAmbientMotes(ctx, seasonCfg, w, h, t) {
    var motes = state.motes;
    var colors = seasonCfg.moteColors;
    var diamonds = state.sprites.diamonds;
    var glows = state.sprites.glows;

    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      var tw = 0.5 + 0.5 * Math.sin(t * m.speed + m.phase);
      var alpha = (0.08 + tw * 0.24) * (1 + state.showerBoost * 0.7);
      var col = colors[m.colorIdx % colors.length];
      var px = m.nx * w;
      var py = m.ny * h;
      var sz = m.size * (3.2 + tw * 2.2);

      ctx.globalAlpha = clamp(alpha, 0, 0.75);
      var sprite = i % 3 === 0 ? diamonds[col] : glows[col];
      ctx.drawImage(sprite, px - sz * 0.5, py - sz * 0.5, sz, sz);
    }
  }

  function renderMeteors(ctx) {
    if (state.meteors.length === 0) return;

    var flares = state.sprites.flares;
    var glows = state.sprites.glows;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    for (var i = 0; i < state.meteors.length; i++) {
      var m = state.meteors[i];
      var p = clamp(m.life / m.maxLife, 0, 1);
      // Fast luminous fade-in, graceful fade-out
      var fadeIn = Math.min(1, p / 0.14);
      var fadeOut = p < 0.55 ? 1 : 1 - (p - 0.55) / 0.45;
      var alpha = fadeIn * fadeOut;
      if (alpha <= 0.01) continue;

      var speed = Math.hypot(m.vx, m.vy) || 1;
      var ux = m.vx / speed;
      var uy = m.vy / speed;
      var curLen = m.tailLen * Math.min(1, p * 3.8) * (0.45 + 0.55 * fadeOut);
      var tailX = m.x - ux * curLen;
      var tailY = m.y - uy * curLen;
      var rgb = SPRITE_COLORS[m.colorKey] || SPRITE_COLORS.white;

      // 1. Soft colored outer plasma trail
      var outerGrad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
      outerGrad.addColorStop(0, rgbStr(rgb, 0));
      outerGrad.addColorStop(0.55, rgbStr(rgb, alpha * (m.bolide ? 0.55 : 0.36)));
      outerGrad.addColorStop(1, rgbStr(lerpColor(rgb, [255, 255, 255], 0.5), alpha * 0.9));

      ctx.strokeStyle = outerGrad;
      ctx.lineWidth = m.thickness * (m.bolide ? 3.2 : 2.3);
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(m.x, m.y);
      ctx.stroke();

      // 2. Razor-bright incandescent white core streak
      var coreGrad = ctx.createLinearGradient(
        m.x - ux * curLen * 0.62,
        m.y - uy * curLen * 0.62,
        m.x,
        m.y
      );
      coreGrad.addColorStop(0, 'rgba(255,255,255,0)');
      coreGrad.addColorStop(0.65, 'rgba(255,255,255,' + (alpha * 0.78) + ')');
      coreGrad.addColorStop(1, 'rgba(255,255,255,' + alpha + ')');

      ctx.strokeStyle = coreGrad;
      ctx.lineWidth = m.thickness;
      ctx.beginPath();
      ctx.moveTo(m.x - ux * curLen * 0.62, m.y - uy * curLen * 0.62);
      ctx.lineTo(m.x, m.y);
      ctx.stroke();

      // 3. Sparkling diamond head flare
      var headGlowSize = m.thickness * (m.bolide ? 12 : 8.5);
      ctx.globalAlpha = clamp(alpha * 0.9, 0, 1);
      ctx.drawImage(glows[m.colorKey], m.x - headGlowSize * 0.5, m.y - headGlowSize * 0.5, headGlowSize, headGlowSize);

      var headFlareSize = m.thickness * (m.bolide ? 16.5 : 10.5);
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.drawImage(flares[m.colorKey], m.x - headFlareSize * 0.5, m.y - headFlareSize * 0.5, headFlareSize, headFlareSize);
    }

    ctx.restore();
  }

  function renderWaves(ctx) {
    if (state.waves.length === 0) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < state.waves.length; i++) {
      var wv = state.waves[i];
      if (wv.age < 0) continue;
      var p = clamp(wv.age / wv.duration, 0, 1);
      var eased = easeOutCubic(p);
      var r = Math.max(2, wv.maxRadius * eased);
      var alpha = (1 - p) * (1 - p) * 0.85;
      if (alpha <= 0.01) continue;

      var rgb = SPRITE_COLORS[wv.colorKey] || SPRITE_COLORS.gold;

      // Soft outer aura ring
      ctx.strokeStyle = rgbStr(rgb, alpha * 0.45);
      ctx.lineWidth = wv.lineWidth * (3.2 - eased * 1.8);
      ctx.beginPath();
      ctx.arc(wv.x, wv.y, r, 0, Math.PI * 2);
      ctx.stroke();

      // Crisp inner starlight ring
      ctx.strokeStyle = rgbStr(lerpColor(rgb, [255, 255, 255], 0.65), alpha);
      ctx.lineWidth = Math.max(0.8, wv.lineWidth * (1.15 - eased * 0.6));
      ctx.beginPath();
      ctx.arc(wv.x, wv.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderCelebrations(ctx) {
    if (state.celebrations.length === 0) return;

    var glows = state.sprites.glows;
    var flares = state.sprites.flares;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    for (var c = 0; c < state.celebrations.length; c++) {
      var cel = state.celebrations[c];
      var age = cel.age;
      var total = cel.duration;
      var overallFade = age < total * 0.52 ? 1 : clamp(1 - (age - total * 0.52) / (total * 0.48), 0, 1);
      var unisonPulse = (age > 0.52 && age < 1.15)
        ? (1 + 0.45 * Math.sin(((age - 0.52) / 0.63) * Math.PI))
        : 1;

      // 1. Opening central Nova Bloom & Giant Star Flare at (x, y)
      if (age < 0.72) {
        var fp = age / 0.72;
        var flashAlpha = Math.pow(1 - fp, 1.8);
        var bloomSize = (90 + easeOutCubic(fp) * 195) * cel.intensity;
        ctx.globalAlpha = clamp(flashAlpha * 0.78, 0, 1);
        ctx.drawImage(glows[cel.primaryColor], cel.x - bloomSize * 0.5, cel.y - bloomSize * 0.5, bloomSize, bloomSize);

        var starSize = (75 + easeOutCubic(fp) * 140) * cel.intensity;
        ctx.globalAlpha = clamp(flashAlpha, 0, 1);
        ctx.drawImage(flares.white, cel.x - starSize * 0.5, cel.y - starSize * 0.5, starSize, starSize);
      }

      // 2. Animated Luminous Constellation Connection Beams (光の結線)
      for (var e = 0; e < cel.edges.length; e++) {
        var edge = cel.edges[e];
        if (age < edge.delay) continue;

        var segProgress = clamp((age - edge.delay) / edge.duration, 0, 1);
        var easedSeg = easeOutCubic(segProgress);
        var nA = cel.nodes[edge.a];
        var nB = cel.nodes[edge.b];
        var curX = lerp(nA.x, nB.x, easedSeg);
        var curY = lerp(nA.y, nB.y, easedSeg);
        var rgb = SPRITE_COLORS[edge.colorKey] || SPRITE_COLORS.gold;
        var lineAlpha = overallFade * (0.72 + 0.28 * Math.sin(age * 9 + e));

        // Soft glowing constellation line aura
        ctx.globalAlpha = 1;
        ctx.strokeStyle = rgbStr(rgb, clamp(lineAlpha * 0.46 * unisonPulse, 0, 0.88));
        ctx.lineWidth = (5.2 * cel.intensity) * (0.7 + 0.3 * unisonPulse);
        ctx.beginPath();
        ctx.moveTo(nA.x, nA.y);
        ctx.lineTo(curX, curY);
        ctx.stroke();

        // Crisp luminous white-gold inner core thread
        ctx.strokeStyle = rgbStr(lerpColor(rgb, [255, 255, 255], 0.75), clamp(lineAlpha * 0.95 * unisonPulse, 0, 1));
        ctx.lineWidth = 1.9 * cel.intensity;
        ctx.beginPath();
        ctx.moveTo(nA.x, nA.y);
        ctx.lineTo(curX, curY);
        ctx.stroke();

        // Traveling radiant light bead while the line is drawing itself!
        if (segProgress < 1) {
          var beadSize = 30 * cel.intensity;
          ctx.globalAlpha = 0.95;
          ctx.drawImage(flares[edge.colorKey], curX - beadSize * 0.5, curY - beadSize * 0.5, beadSize, beadSize);
        }
      }

      // 3. Ignited Sparkling Star Nodes on the Connected Constellation
      for (var n = 0; n < cel.nodes.length; n++) {
        var node = cel.nodes[n];
        if (age < node.igniteTime) continue;

        var nAge = age - node.igniteTime;
        var pop = nAge < 0.28 ? (0.4 + 0.95 * Math.sin((nAge / 0.28) * Math.PI * 0.7)) : 1.0;
        var shimmer = 0.78 + 0.22 * Math.sin(age * 11 + n * 1.7);
        var nAlpha = clamp(overallFade * shimmer * unisonPulse, 0, 1);

        var glowSz = 30 * node.size * pop * cel.intensity;
        ctx.globalAlpha = clamp(nAlpha * 0.75, 0, 1);
        ctx.drawImage(glows[node.colorKey], node.x - glowSz * 0.5, node.y - glowSz * 0.5, glowSz, glowSz);

        var flareSz = 48 * node.size * pop * cel.intensity * (0.85 + 0.25 * unisonPulse);
        ctx.globalAlpha = nAlpha;
        ctx.drawImage(flares[node.colorKey], node.x - flareSz * 0.5, node.y - flareSz * 0.5, flareSz, flareSz);
      }
    }

    ctx.restore();
  }

  function renderSparkles(ctx) {
    if (state.sparkles.length === 0) return;

    var glows = state.sprites.glows;
    var flares = state.sprites.flares;
    var diamonds = state.sprites.diamonds;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (var i = 0; i < state.sparkles.length; i++) {
      var p = state.sparkles[i];
      var progress = p.age / p.maxLife;
      var env = progress < 0.14 ? (progress / 0.14) : (1 - (progress - 0.14) / 0.86);
      var twinkle = 0.45 + 0.55 * Math.sin(p.age * p.twinkleSpeed + p.twinklePhase);
      var alpha = clamp(env * (0.55 + twinkle * 0.65), 0, 1);
      if (alpha <= 0.01) continue;

      var sz = p.size * (0.65 + twinkle * 0.45) * (0.45 + 0.55 * env);
      var sprite = p.kind === 'flare' ? flares[p.colorKey] : p.kind === 'diamond' ? diamonds[p.colorKey] : glows[p.colorKey];

      ctx.globalAlpha = alpha;
      if (p.kind === 'diamond' && Math.abs(p.rotation) > 0.01) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.drawImage(sprite, -sz * 0.5, -sz * 0.5, sz, sz);
        ctx.restore();
      } else {
        ctx.drawImage(sprite, p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
      }
    }

    ctx.restore();
  }

  // =========================================================================
  // Main Loop & Lifecycle
  // =========================================================================

  function tick(timestamp) {
    if (!state.running) return;
    if (!state.lastTimestamp) state.lastTimestamp = timestamp;
    var rawDt = (timestamp - state.lastTimestamp) * 0.001;
    state.lastTimestamp = timestamp;
    // Clamp dt so switching tabs / iPad sleep never causes huge jumps
    var dt = clamp(rawDt, 0.001, 0.05);

    update(dt);
    render();

    state.rafId = global.requestAnimationFrame(tick);
  }

  function detachListeners() {
    if (state.onResizeBound) {
      global.removeEventListener('resize', state.onResizeBound);
      global.removeEventListener('orientationchange', state.onResizeBound);
      state.onResizeBound = null;
    }
    if (state.onVisibilityBound) {
      document.removeEventListener('visibilitychange', state.onVisibilityBound);
      state.onVisibilityBound = null;
    }
    if (state.resizeObserver) {
      try {
        state.resizeObserver.disconnect();
      } catch (e) {
        // Ignore
      }
      state.resizeObserver = null;
    }
  }

  function attachListeners() {
    detachListeners();

    state.onResizeBound = function () {
      syncCanvasSize(false);
    };
    global.addEventListener('resize', state.onResizeBound, { passive: true });
    global.addEventListener('orientationchange', state.onResizeBound, { passive: true });

    state.onVisibilityBound = function () {
      if (document.hidden) {
        if (state.rafId) {
          global.cancelAnimationFrame(state.rafId);
          state.rafId = 0;
        }
        state.lastTimestamp = 0;
      } else if (state.running && !state.rafId) {
        state.lastTimestamp = 0;
        state.rafId = global.requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', state.onVisibilityBound);

    if (typeof global.ResizeObserver === 'function' && state.canvas) {
      try {
        state.resizeObserver = new global.ResizeObserver(function () {
          syncCanvasSize(false);
        });
        state.resizeObserver.observe(state.canvas);
      } catch (e) {
        state.resizeObserver = null;
      }
    }
  }

  // =========================================================================
  // Public API: window.Sky
  // =========================================================================

  var Sky = {
    /**
     * Initialize the night sky renderer on a <canvas> element (or CSS selector).
     * @param {HTMLCanvasElement|string} canvas
     * @param {Object} [options] Optional { season }
     */
    init: function (canvas, options) {
      var el = resolveCanvas(canvas);
      if (!el || typeof el.getContext !== 'function') {
        return Sky;
      }
      var ctx = el.getContext('2d', { alpha: false }) || el.getContext('2d');
      if (!ctx) {
        return Sky;
      }

      if (options && options.season) {
        var norm = normalizeSeason(options.season);
        state.currentSeason = norm;
        state.prevSeason = norm;
        state.seasonBlend = 1;
      }

      state.canvas = el;
      state.ctx = ctx;

      ensureSprites();
      syncCanvasSize(true);
      attachListeners();

      // Pre-warm current Milky Way & Moon caches once so frame 1 is instant
      getMilkyWayCanvas(state.currentSeason);
      getMoonCanvas(state.currentSeason);

      // Render first frame immediately & start animation loop
      render();
      Sky.start();
      return Sky;
    },

    /**
     * Switch season smoothly ('spring' | 'summer' | 'autumn' | 'winter' or 春/夏/秋/冬).
     * @param {string} season
     * @param {Object} [options] Optional { immediate: boolean, duration: number }
     */
    setSeason: function (season, options) {
      var next = normalizeSeason(season);
      options = options || {};

      if (!state.canvas) {
        state.currentSeason = next;
        state.prevSeason = next;
        state.seasonBlend = 1;
        return Sky;
      }

      if (next === state.currentSeason && state.seasonBlend >= 1) {
        return Sky;
      }

      if (options.immediate) {
        state.prevSeason = next;
        state.currentSeason = next;
        state.seasonBlend = 1;
      } else {
        state.prevSeason = state.currentSeason;
        state.currentSeason = next;
        state.seasonBlend = 0;
        if (options.duration && options.duration > 0) {
          state.seasonTransitionDuration = options.duration;
        } else {
          state.seasonTransitionDuration = 1.4;
        }
      }

      state.skyGradientDirty = true;

      // Pre-warm destination season's cached offscreen assets cleanly
      getMilkyWayCanvas(next);
      getMoonCanvas(next);
      getMilkyWayJewels(next);

      // Gentle welcoming seasonal starlight shimmer on switch
      if (!options.immediate) {
        for (var i = 0; i < 14; i++) {
          pushSparkle({
            x: Math.random() * state.width,
            y: Math.random() * state.height * 0.85,
            vx: (Math.random() - 0.5) * 14,
            vy: -8 - Math.random() * 14,
            drag: 0.97,
            gravity: 2,
            age: 0,
            maxLife: 0.9 + Math.random() * 0.9,
            size: 8 + Math.random() * 10,
            colorKey: randomAccentColor(next),
            kind: i % 2 === 0 ? 'flare' : 'diamond',
            twinkleSpeed: 5 + Math.random() * 6,
            twinklePhase: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 1.4,
            rotation: Math.random() * Math.PI
          });
        }
      }

      return Sky;
    },

    /**
     * Trigger luminous constellation light-connection & sparkle burst when a piece snaps in.
     * Accepts either CSS pixels (x, y) or normalized 0..1 coordinates.
     * @param {number} x
     * @param {number} y
     * @param {Object} [options] Optional { stars, lines, colorKey, intensity }
     */
    celebrate: function (x, y, options) {
      if (!state.canvas) return Sky;
      ensureSprites();

      var px = typeof x === 'number' && isFinite(x) ? x : state.width * 0.5;
      var py = typeof y === 'number' && isFinite(y) ? y : state.height * 0.45;

      // Support normalized [0..1] coordinates automatically if passed by caller
      if (px >= 0 && px <= 1 && py >= 0 && py <= 1) {
        px *= state.width;
        py *= state.height;
      }

      px = clamp(px, 0, state.width);
      py = clamp(py, 0, state.height);

      spawnCelebrationBurst(px, py, options);
      return Sky;
    },

    /**
     * Trigger grand all-complete meteor shower across the entire night sky.
     * @param {Object} [options] Optional { duration: seconds }
     */
    shower: function (options) {
      if (!state.canvas) return Sky;
      ensureSprites();
      options = options || {};

      state.showerActive = true;
      state.showerTime = 0;
      state.showerDuration = clamp(options.duration || 5.5, 2.0, 15.0);
      state.showerSpawnAccum = 0;
      state.showerBolideTimer = 0.25;
      state.showerDirection = Math.random() < 0.7 ? 1 : -1;

      // Immediate dramatic opening salvo of meteors + 1 hero bolide!
      spawnMeteorInternal({
        fromShower: true,
        direction: state.showerDirection,
        bolide: true,
        colorKey: 'gold'
      });
      for (var i = 0; i < 6; i++) {
        spawnMeteorInternal({
          fromShower: true,
          direction: state.showerDirection,
          bolide: false
        });
      }

      // Opening sky-wide diamond glitter shimmer
      for (var s = 0; s < 28; s++) {
        pushSparkle({
          x: Math.random() * state.width,
          y: Math.random() * state.height * 0.85,
          vx: (Math.random() - 0.5) * 22,
          vy: 6 + Math.random() * 20,
          drag: 0.98,
          gravity: 3,
          age: 0,
          maxLife: 1.0 + Math.random() * 1.2,
          size: 11 + Math.random() * 15,
          colorKey: s % 3 === 0 ? 'gold' : randomAccentColor(),
          kind: s % 2 === 0 ? 'flare' : 'diamond',
          twinkleSpeed: 7 + Math.random() * 8,
          twinklePhase: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 2,
          rotation: Math.random() * Math.PI
        });
      }

      return Sky;
    },

    /**
     * Spawn a single shooting star on demand.
     */
    spawnMeteor: function (options) {
      if (!state.canvas) return Sky;
      ensureSprites();
      spawnMeteorInternal(options);
      return Sky;
    },

    getSeason: function () {
      return state.currentSeason;
    },

    resize: function () {
      syncCanvasSize(true);
      if (state.ctx) render();
      return Sky;
    },

    start: function () {
      if (!state.canvas || !state.ctx) return Sky;
      if (state.running) return Sky;
      state.running = true;
      state.lastTimestamp = 0;
      state.rafId = global.requestAnimationFrame(tick);
      return Sky;
    },

    stop: function () {
      state.running = false;
      if (state.rafId) {
        global.cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
      return Sky;
    },

    destroy: function () {
      Sky.stop();
      detachListeners();
      state.canvas = null;
      state.ctx = null;
      state.meteors.length = 0;
      state.sparkles.length = 0;
      state.celebrations.length = 0;
      state.waves.length = 0;
      return Sky;
    }
  };

  global.Sky = Sky;
})(typeof window !== 'undefined' ? window : globalThis);
