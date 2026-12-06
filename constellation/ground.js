/**
 * v2/lanes/ground.js — 星座型はめゲーム v2 地面レイヤー & 見上げる家族 (レーン1: 土台担当)
 *
 * 仕様1「地面レイヤー」:
 * - 画面下に季節ごとの地面シルエット (春=桜と家、夏=海と砂浜、秋=すすき、冬=雪の屋根と窓明かり)
 * - 空を見上げる子どもと家族の後ろ姿 (絵本のシルエット風・月明かりのリムライト付き)
 * - 星座がはまった時に地上の子どもが指さす / 手を振る反応API
 * - 夜の環境音フック (実録CC0ファイルが assets/ambient/ にあれば再生、無ければ控えめなWebAudio環境音フォールバック・明示ON時のみ)
 * - 外部CDN依存なし、shadowBlur不使用で iPad Safari 60fps 動作
 * - 既存の遊び (ドラッグ・吸着・ヒント・やさしいモード・ひらがな・声) を一切阻害しない pointer-events: none 設計
 *
 * Public API:
 *   window.Ground = {
 *     init(target, options),
 *     setSeason(season, options),
 *     getSeason(),
 *     react(x, y, options),
 *     pointAt(x, y, options),
 *     wave(options),
 *     celebrate(options),
 *     lookAt(x, y),
 *     setTrayHeight(px),
 *     setTrayVisible(visible),
 *     setAmbientEnabled(enabled),
 *     isAmbientEnabled(),
 *     setAmbientVolume(volume),
 *     AMBIENT_SOURCES,
 *     draw(ctx, width, height, now),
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
  // 1. Constants & Season Definitions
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

  var SEASON_THEMES = {
    spring: {
      id: 'spring',
      horizonGlow: [215, 168, 212],
      horizonGlowAlpha: 0.16,
      farHill: [16, 23, 52],
      nearHill: [8, 12, 30],
      rimColor: [255, 220, 236],
      rimAlpha: 0.34,
      windowGlow: [255, 214, 126],
      accentColor: [255, 204, 226]
    },
    summer: {
      id: 'summer',
      horizonGlow: [86, 178, 238],
      horizonGlowAlpha: 0.17,
      farHill: [10, 26, 56],
      nearHill: [7, 15, 34],
      rimColor: [184, 232, 255],
      rimAlpha: 0.34,
      windowGlow: [255, 230, 150],
      accentColor: [164, 232, 255]
    },
    autumn: {
      id: 'autumn',
      horizonGlow: [228, 176, 128],
      horizonGlowAlpha: 0.17,
      farHill: [22, 20, 48],
      nearHill: [11, 10, 26],
      rimColor: [255, 224, 170],
      rimAlpha: 0.38,
      windowGlow: [255, 206, 118],
      accentColor: [255, 224, 164]
    },
    winter: {
      id: 'winter',
      horizonGlow: [132, 206, 255],
      horizonGlowAlpha: 0.18,
      farHill: [14, 28, 58],
      nearHill: [9, 17, 38],
      rimColor: [216, 240, 255],
      rimAlpha: 0.44,
      windowGlow: [255, 198, 102],
      accentColor: [222, 244, 255]
    }
  };

  /**
   * 季節ごとの夜の環境音メタデータ (実録CC0ファイルを assets/ambient/<season>.mp3 に配置すれば自動採用)
   */
  var AMBIENT_SOURCES = {
    spring: {
      file: 'assets/ambient/spring.mp3',
      label: 'はるの よるの かぜ',
      license: 'CC0 1.0 (ローカル実録未配置時はWebAudio穏やかフォールバック)'
    },
    summer: {
      file: 'assets/ambient/summer.mp3',
      label: 'なつの よるの さざなみ',
      license: 'CC0 1.0 (ローカル実録未配置時はWebAudio穏やかフォールバック)'
    },
    autumn: {
      file: 'assets/ambient/autumn.mp3',
      label: 'あきの よるの むしのね',
      license: 'CC0 1.0 (ローカル実録未配置時はWebAudio穏やかフォールバック)'
    },
    winter: {
      file: 'assets/ambient/winter.mp3',
      label: 'ふゆの しずかな よかぜ',
      license: 'CC0 1.0 (ローカル実録未配置時はWebAudio穏やかフォールバック)'
    }
  };

  // =========================================================================
  // 2. Utilities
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

  function rgba(rgb, a) {
    return 'rgba(' + (rgb[0] | 0) + ',' + (rgb[1] | 0) + ',' + (rgb[2] | 0) + ',' + clamp(a, 0, 1) + ')';
  }

  function normalizeSeason(season) {
    if (!season) return 'spring';
    var s = String(season).trim();
    return SEASON_ALIASES[s] || SEASON_ALIASES[s.toLowerCase()] || 'spring';
  }

  function createRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // =========================================================================
  // 3. Seasonal Procedural Data Seeds (Deterministic for stable framing)
  // =========================================================================

  function createSeasonalSeeds() {
    // Spring drifting sakura petals
    var rngSpring = createRng(10101);
    var petals = [];
    for (var p = 0; p < 20; p++) {
      petals.push({
        x: rngSpring(),
        y: rngSpring(),
        size: 3.2 + rngSpring() * 3.4,
        speedX: 0.012 + rngSpring() * 0.022,
        speedY: 0.016 + rngSpring() * 0.022,
        phase: rngSpring() * Math.PI * 2,
        rotSpeed: 0.8 + rngSpring() * 1.8,
        alpha: 0.42 + rngSpring() * 0.42
      });
    }

    // Summer seaside fireflies / soft sparkles
    var rngSummer = createRng(20202);
    var fireflies = [];
    for (var f = 0; f < 10; f++) {
      var onRight = f >= 4;
      fireflies.push({
        baseX: onRight ? 0.72 + rngSummer() * 0.25 : 0.02 + rngSummer() * 0.24,
        baseY: rngSummer(),
        phase: rngSummer() * Math.PI * 2,
        speed: 0.7 + rngSummer() * 1.2,
        radius: 1.8 + rngSummer() * 1.8
      });
    }

    // Autumn susuki (pampas grass) tufts on left & right sides
    var rngAutumn = createRng(30303);
    var susuki = [];
    var leftCount = 15;
    var rightCount = 18;
    for (var i = 0; i < leftCount + rightCount; i++) {
      var isRight = i >= leftCount;
      var tSide = isRight ? (i - leftCount) / (rightCount - 1) : i / (leftCount - 1);
      var nx = isRight
        ? 0.66 + tSide * 0.35 + (rngAutumn() - 0.5) * 0.025
        : -0.01 + tSide * 0.29 + (rngAutumn() - 0.5) * 0.025;
      // Taller toward the outer edges, gentler toward the center
      var edgeFactor = isRight ? 0.42 + tSide * 0.68 : 0.45 + (1 - tSide) * 0.65;
      susuki.push({
        nx: nx,
        heightFactor: (0.48 + rngAutumn() * 0.52) * edgeFactor,
        lean: (isRight ? -1 : 1) * (0.14 + rngAutumn() * 0.24),
        phase: rngAutumn() * Math.PI * 2,
        swaySpeed: 1.15 + rngAutumn() * 0.75,
        plumeLen: 14 + rngAutumn() * 14,
        thickness: 1.2 + rngAutumn() * 0.9,
        foreground: rngAutumn() > 0.42
      });
    }

    // Autumn floating silver motes
    var autumnMotes = [];
    for (var am = 0; am < 14; am++) {
      autumnMotes.push({
        x: rngAutumn(),
        y: rngAutumn(),
        speedX: 0.014 + rngAutumn() * 0.02,
        phase: rngAutumn() * Math.PI * 2,
        size: 1.4 + rngAutumn() * 1.6
      });
    }

    // Winter gently falling snowflakes
    var rngWinter = createRng(40404);
    var snowflakes = [];
    for (var w = 0; w < 30; w++) {
      snowflakes.push({
        x: rngWinter(),
        y: rngWinter(),
        r: 1.2 + rngWinter() * 2.1,
        speedY: 0.022 + rngWinter() * 0.032,
        drift: 0.006 + rngWinter() * 0.014,
        phase: rngWinter() * Math.PI * 2,
        alpha: 0.42 + rngWinter() * 0.45
      });
    }

    return {
      petals: petals,
      fireflies: fireflies,
      susuki: susuki,
      autumnMotes: autumnMotes,
      snowflakes: snowflakes
    };
  }

  // =========================================================================
  // 4. Gentle Night Ambient Audio (Optional, Real Asset -> Soft WebAudio Fallback)
  // =========================================================================

  var AmbientAudio = (function () {
    var enabled = false;
    var volume = 0.18;
    var season = 'spring';
    var audioEl = null;
    var audioCtx = null;
    var synthNodes = null;
    var missingFiles = {};

    function stopAudioEl() {
      if (audioEl) {
        try {
          audioEl.pause();
          audioEl.currentTime = 0;
        } catch (_) {}
        audioEl = null;
      }
    }

    function stopSynth() {
      if (!synthNodes) return;
      try {
        if (synthNodes.timer) clearInterval(synthNodes.timer);
        if (synthNodes.gain && audioCtx) {
          synthNodes.gain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.2);
        }
        var nodesToStop = synthNodes.sources || [];
        setTimeout(function () {
          for (var i = 0; i < nodesToStop.length; i++) {
            try {
              nodesToStop[i].stop();
            } catch (_) {}
          }
        }, 450);
      } catch (_) {}
      synthNodes = null;
    }

    function startWebAudioFallback(targetSeason) {
      stopSynth();
      var Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      try {
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(function () {});
        }
      } catch (_) {
        return;
      }

      try {
        var sr = audioCtx.sampleRate;
        var len = sr * 3;
        var buf = audioCtx.createBuffer(1, len, sr);
        var data = buf.getChannelData(0);
        // Pink-ish gentle noise base
        var b0 = 0, b1 = 0, b2 = 0;
        for (var i = 0; i < len; i++) {
          var white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.950 * b2 + white * 0.048;
          data[i] = (b0 + b1 + b2 + white * 0.015) * 0.35;
        }

        var noise = audioCtx.createBufferSource();
        noise.buffer = buf;
        noise.loop = true;

        var filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        var master = audioCtx.createGain();
        master.gain.value = 0.0001;

        var lfo = audioCtx.createOscillator();
        var lfoGain = audioCtx.createGain();

        if (targetSeason === 'summer') {
          // Soft rhythmic ocean waves
          filter.frequency.value = 340;
          lfo.frequency.value = 0.14;
          lfoGain.gain.value = 180;
          lfo.connect(lfoGain).connect(filter.frequency);
        } else if (targetSeason === 'winter') {
          // Crisp airy winter hush
          filter.type = 'bandpass';
          filter.frequency.value = 460;
          filter.Q.value = 1.4;
          lfo.frequency.value = 0.11;
          lfoGain.gain.value = 95;
          lfo.connect(lfoGain).connect(filter.frequency);
        } else if (targetSeason === 'autumn') {
          // Warm autumn night breeze
          filter.frequency.value = 260;
          lfo.frequency.value = 0.18;
          lfoGain.gain.value = 70;
          lfo.connect(lfoGain).connect(filter.frequency);
        } else {
          // Gentle spring breeze
          filter.frequency.value = 300;
          lfo.frequency.value = 0.16;
          lfoGain.gain.value = 80;
          lfo.connect(lfoGain).connect(filter.frequency);
        }

        noise.connect(filter).connect(master).connect(audioCtx.destination);
        noise.start();
        lfo.start();
        master.gain.setTargetAtTime(volume * 0.22, audioCtx.currentTime, 0.6);

        var timer = null;
        if (targetSeason === 'autumn') {
          // Very gentle occasional distant cricket trill
          timer = setInterval(function () {
            if (!enabled || !audioCtx || audioCtx.state !== 'running') return;
            if (Math.random() > 0.55) return;
            var now = audioCtx.currentTime;
            for (var c = 0; c < 3; c++) {
              var osc = audioCtx.createOscillator();
              var cg = audioCtx.createGain();
              osc.type = 'sine';
              osc.frequency.value = 4150 + (c % 2) * 40;
              var t0 = now + c * 0.085;
              cg.gain.setValueAtTime(0.0001, t0);
              cg.gain.linearRampToValueAtTime(volume * 0.035, t0 + 0.015);
              cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.065);
              osc.connect(cg).connect(audioCtx.destination);
              osc.start(t0);
              osc.stop(t0 + 0.075);
            }
          }, 2600);
        }

        synthNodes = {
          sources: [noise, lfo],
          gain: master,
          timer: timer
        };
      } catch (_) {}
    }

    function startForSeason(targetSeason) {
      stopAudioEl();
      stopSynth();
      if (!enabled) return;

      var meta = AMBIENT_SOURCES[targetSeason] || AMBIENT_SOURCES.spring;
      if (typeof Audio !== 'undefined' && meta && meta.file && !missingFiles[targetSeason]) {
        try {
          var a = new Audio();
          a.loop = true;
          a.volume = volume;
          var fellBack = false;
          var fallback = function () {
            if (fellBack) return;
            fellBack = true;
            missingFiles[targetSeason] = true;
            if (audioEl === a) audioEl = null;
            if (enabled && season === targetSeason) {
              startWebAudioFallback(targetSeason);
            }
          };
          a.addEventListener('error', fallback, { once: true });
          a.src = meta.file;
          audioEl = a;
          var p = a.play();
          if (p && typeof p.catch === 'function') {
            p.catch(fallback);
          }
          return;
        } catch (_) {
          missingFiles[targetSeason] = true;
        }
      }
      startWebAudioFallback(targetSeason);
    }

    return {
      setEnabled: function (flag) {
        var next = Boolean(flag);
        if (next === enabled) return;
        enabled = next;
        if (enabled) {
          startForSeason(season);
        } else {
          stopAudioEl();
          stopSynth();
        }
      },
      isEnabled: function () {
        return enabled;
      },
      setSeason: function (s) {
        var next = normalizeSeason(s);
        if (next === season) return;
        season = next;
        if (enabled) startForSeason(season);
      },
      setVolume: function (v) {
        volume = clamp(Number(v) || 0, 0, 1);
        if (audioEl) audioEl.volume = volume;
        if (synthNodes && synthNodes.gain && audioCtx) {
          synthNodes.gain.gain.setTargetAtTime(volume * 0.22, audioCtx.currentTime, 0.2);
        }
      },
      stop: function () {
        enabled = false;
        stopAudioEl();
        stopSynth();
      }
    };
  })();

  // =========================================================================
  // 5. Internal State
  // =========================================================================

  var seeds = createSeasonalSeeds();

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

    // Season crossfade
    season: 'spring',
    prevSeason: 'spring',
    seasonBlend: 1,
    seasonDuration: 1.25,

    // Layout & tray awareness
    familyX: 0.155,
    trayHeight: 0,
    trayVisible: true,
    explicitTrayHeight: null,
    explicitTrayVisible: null,
    currentLift: 0,
    targetLift: 0,

    // Family gaze & reaction state
    gazeX: 0.52,
    gazeY: 0.34,
    smoothGazeX: 0.52,
    smoothGazeY: 0.34,

    // Reaction: 'idle' | 'point' | 'wave' | 'point_then_wave' | 'celebrate'
    reaction: {
      mode: 'idle',
      startTime: 0,
      pointDuration: 1.65,
      waveDuration: 1.85,
      totalDuration: 0,
      targetX: 0.5,
      targetY: 0.35,
      excited: false
    },

    // Joyful fingertip / celebration starlight bursts
    sparkles: [],

    // Resize listener ref
    onResize: null
  };

  // =========================================================================
  // 6. Layout & Coordinate Helpers
  // =========================================================================

  function detectTrayMetrics() {
    if (state.explicitTrayHeight !== null) {
      var hExplicit = state.explicitTrayVisible === false ? 0 : state.explicitTrayHeight;
      return Math.max(0, hExplicit);
    }
    if (typeof document === 'undefined') return 0;
    var tray = document.getElementById('tray');
    if (!tray) return 0;
    if (state.explicitTrayVisible === false || tray.classList.contains('hidden')) {
      return 0;
    }
    var rect = tray.getBoundingClientRect();
    if (rect.height > 20 && rect.top < state.height - 10) {
      return Math.max(0, state.height - rect.top);
    }
    return 0;
  }

  function normalizeTargetXY(x, y, width, height) {
    var w = width || state.width || 1024;
    var h = height || state.height || 768;
    var nx = typeof x === 'number' && isFinite(x) ? x : 0.5;
    var ny = typeof y === 'number' && isFinite(y) ? y : 0.35;
    // Accept both [0..1] normalized coordinates and CSS pixel coordinates
    if (nx > 1 || ny > 1 || nx < 0 || ny < 0) {
      nx = clamp(nx / w, 0.04, 0.96);
      ny = clamp(ny / h, 0.04, 0.86);
    } else {
      nx = clamp(nx, 0.04, 0.96);
      ny = clamp(ny, 0.04, 0.86);
    }
    return { x: nx, y: ny };
  }

  function computeHorizonY(height) {
    // When tray is visible, horizon crest sits right above the tray so ground + family are always clearly visible!
    // When tray hides (e.g. stage clear), ground settles gracefully lower for a full panoramic view.
    var lift = state.currentLift;
    if (lift > 8) {
      return clamp(height - lift + 6, height * 0.58, height - 48);
    }
    return clamp(height - Math.max(76, height * 0.115), height * 0.72, height - 62);
  }

  function spawnReactionSparkles(px, py, count, accentRgb) {
    for (var i = 0; i < count; i++) {
      var a = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      var sp = 28 + Math.random() * 68;
      state.sparkles.push({
        x: px + (Math.random() - 0.5) * 10,
        y: py + (Math.random() - 0.5) * 8,
        vx: Math.cos(a) * sp + (Math.random() - 0.5) * 24,
        vy: Math.sin(a) * sp - 12,
        age: 0,
        maxLife: 0.75 + Math.random() * 0.55,
        size: 3.5 + Math.random() * 4.2,
        color: i % 2 === 0 ? [255, 242, 178] : (accentRgb || [190, 236, 255])
      });
    }
    if (state.sparkles.length > 64) {
      state.sparkles.splice(0, state.sparkles.length - 64);
    }
  }

  // =========================================================================
  // 7. Drawing Primitives
  // =========================================================================

  function drawFourPointStar(ctx, x, y, r, colorStr) {
    ctx.fillStyle = colorStr;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
    ctx.closePath();
    ctx.fill();
  }

  function drawHorizonMist(ctx, w, h, horizonY, theme, alpha) {
    if (alpha <= 0.01) return;
    var mistH = Math.max(76, h * 0.13);
    var grad = ctx.createLinearGradient(0, horizonY - mistH, 0, horizonY + 34);
    grad.addColorStop(0, rgba(theme.horizonGlow, 0));
    grad.addColorStop(0.7, rgba(theme.horizonGlow, theme.horizonGlowAlpha * alpha));
    grad.addColorStop(1, rgba(theme.horizonGlow, theme.horizonGlowAlpha * 0.55 * alpha));
    ctx.fillStyle = grad;
    ctx.fillRect(0, horizonY - mistH, w, mistH + 36);
  }

  function drawCozyHouse(ctx, x, y, scale, opts) {
    // Draws a charming Japanese gable-roof house silhouette with warm glowing windows
    var hw = 34 * scale;
    var hh = 26 * scale;
    var roofH = 19 * scale;
    var snowRoof = Boolean(opts && opts.snow);
    var windowGlow = (opts && opts.windowGlow) || [255, 212, 118];
    var bodyColor = (opts && opts.bodyColor) || 'rgb(8, 12, 28)';
    var rimColor = (opts && opts.rimColor) || 'rgba(220, 236, 255, 0.25)';
    var t = (opts && opts.t) || 0;
    var seed = (opts && opts.seed) || 0;

    ctx.save();
    ctx.translate(x, y);

    // Chimney (optional)
    if (opts && opts.chimney) {
      var chX = hw * 0.42;
      var chY = -hh - roofH * 0.72;
      ctx.fillStyle = bodyColor;
      ctx.fillRect(chX, chY, 6 * scale, 13 * scale);

      // Gentle curling winter chimney smoke
      if (snowRoof) {
        for (var s = 0; s < 4; s++) {
          var prog = ((t * 0.28 + s * 0.25 + seed * 0.17) % 1);
          var sx = chX + 3 * scale + Math.sin(t * 0.9 + s * 1.4) * (4 + prog * 11) * scale + prog * 14 * scale;
          var sy = chY - prog * 36 * scale;
          var sr = (2.8 + prog * 7.5) * scale;
          ctx.fillStyle = 'rgba(216, 232, 255, ' + ((1 - prog) * 0.16) + ')';
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // House walls
    ctx.fillStyle = bodyColor;
    ctx.fillRect(-hw, -hh, hw * 2, hh + 8 * scale);

    // Pitched roof silhouette
    ctx.beginPath();
    ctx.moveTo(-hw - 7 * scale, -hh + 2 * scale);
    ctx.lineTo(0, -hh - roofH);
    ctx.lineTo(hw + 7 * scale, -hh + 2 * scale);
    ctx.closePath();
    ctx.fill();

    if (snowRoof) {
      // Thick soft moonlit snow cap resting on the pitched roof!
      var snowGrad = ctx.createLinearGradient(0, -hh - roofH - 4 * scale, 0, -hh + 5 * scale);
      snowGrad.addColorStop(0, 'rgba(232, 245, 255, 0.94)');
      snowGrad.addColorStop(0.65, 'rgba(186, 214, 246, 0.90)');
      snowGrad.addColorStop(1, 'rgba(130, 166, 212, 0.85)');
      ctx.fillStyle = snowGrad;
      ctx.beginPath();
      ctx.moveTo(-hw - 8 * scale, -hh + 1 * scale);
      ctx.quadraticCurveTo(-hw * 0.5, -hh - roofH * 0.6, 0, -hh - roofH - 3.5 * scale);
      ctx.quadraticCurveTo(hw * 0.5, -hh - roofH * 0.6, hw + 8 * scale, -hh + 1 * scale);
      ctx.quadraticCurveTo(hw + 4 * scale, -hh + 5.5 * scale, hw - 2 * scale, -hh + 1.5 * scale);
      ctx.lineTo(0, -hh - roofH + 5.5 * scale);
      ctx.lineTo(-hw + 2 * scale, -hh + 1.5 * scale);
      ctx.quadraticCurveTo(-hw - 4 * scale, -hh + 5.5 * scale, -hw - 8 * scale, -hh + 1 * scale);
      ctx.closePath();
      ctx.fill();
    } else {
      // Delicate moonlight ridge rim on normal tiled roof
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = Math.max(1, 1.3 * scale);
      ctx.beginPath();
      ctx.moveTo(-hw - 6 * scale, -hh + 1 * scale);
      ctx.lineTo(0, -hh - roofH);
      ctx.lineTo(hw + 6 * scale, -hh + 1 * scale);
      ctx.stroke();
    }

    // Warm glowing windows (窓明かり)
    var flicker = 0.92 + 0.08 * Math.sin(t * 2.2 + seed * 3.1);
    var wins = (opts && opts.windows) || [
      { ox: -hw * 0.44, oy: -hh * 0.54, ww: 11 * scale, wh: 10 * scale },
      { ox: hw * 0.14, oy: -hh * 0.54, ww: 11 * scale, wh: 10 * scale }
    ];

    for (var i = 0; i < wins.length; i++) {
      var wn = wins[i];
      var wcx = wn.ox + wn.ww * 0.5;
      var wcy = wn.oy + wn.wh * 0.5;
      var haloR = Math.max(wn.ww, wn.wh) * (snowRoof ? 2.5 : 1.9);
      var halo = ctx.createRadialGradient(wcx, wcy, 1, wcx, wcy, haloR);
      halo.addColorStop(0, rgba(windowGlow, (snowRoof ? 0.55 : 0.38) * flicker));
      halo.addColorStop(0.5, rgba(windowGlow, (snowRoof ? 0.18 : 0.12) * flicker));
      halo.addColorStop(1, rgba(windowGlow, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(wcx, wcy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Warm window pane
      ctx.fillStyle = rgba(windowGlow, 0.94 * flicker);
      ctx.fillRect(wn.ox, wn.oy, wn.ww, wn.wh);

      // Cozy cross mullion inside window
      ctx.strokeStyle = 'rgba(42, 28, 16, 0.55)';
      ctx.lineWidth = Math.max(0.8, 1.1 * scale);
      ctx.beginPath();
      ctx.moveTo(wcx, wn.oy);
      ctx.lineTo(wcx, wn.oy + wn.wh);
      ctx.moveTo(wn.ox, wcy);
      ctx.lineTo(wn.ox + wn.ww, wcy);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawSakuraTree(ctx, x, y, scale, flip, t) {
    ctx.save();
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);

    var sway = Math.sin(t * 0.85 + x * 0.01) * 2.5 * scale;

    // Graceful curved trunk & limbs
    ctx.strokeStyle = 'rgb(10, 13, 30)';
    ctx.lineCap = 'round';
    ctx.lineWidth = 10 * scale;
    ctx.beginPath();
    ctx.moveTo(0, 12 * scale);
    ctx.quadraticCurveTo(-4 * scale, -24 * scale, -14 * scale + sway * 0.3, -52 * scale);
    ctx.stroke();

    ctx.lineWidth = 6 * scale;
    ctx.beginPath();
    ctx.moveTo(-10 * scale, -40 * scale);
    ctx.quadraticCurveTo(-36 * scale, -56 * scale, -56 * scale + sway, -68 * scale);
    ctx.moveTo(-12 * scale, -46 * scale);
    ctx.quadraticCurveTo(10 * scale, -66 * scale, 26 * scale + sway * 0.8, -76 * scale);
    ctx.stroke();

    // Soft moonlit cherry blossom canopy clouds (layered night sakura pink-lavender)
    var puffs = [
      { cx: -52, cy: -68, rx: 28, ry: 17, col: [152, 114, 158], a: 0.58 },
      { cx: -24, cy: -74, rx: 34, ry: 22, col: [164, 122, 168], a: 0.64 },
      { cx: 14, cy: -76, rx: 30, ry: 19, col: [154, 116, 160], a: 0.60 },
      { cx: -38, cy: -78, rx: 24, ry: 14, col: [236, 186, 214], a: 0.42 },
      { cx: -8, cy: -84, rx: 28, ry: 15, col: [252, 206, 228], a: 0.48 },
      { cx: 22, cy: -80, rx: 20, ry: 12, col: [244, 194, 220], a: 0.40 },
      { cx: -64, cy: -60, rx: 18, ry: 12, col: [246, 198, 222], a: 0.36 }
    ];

    for (var i = 0; i < puffs.length; i++) {
      var pf = puffs[i];
      var px = (pf.cx + sway * (0.6 + i * 0.08)) * scale;
      var py = pf.cy * scale;
      var r = pf.rx * scale;
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(1, pf.ry / pf.rx);
      var g = ctx.createRadialGradient(0, -r * 0.2, r * 0.1, 0, 0, r);
      g.addColorStop(0, rgba(pf.col, pf.a));
      g.addColorStop(0.75, rgba(pf.col, pf.a * 0.68));
      g.addColorStop(1, rgba(pf.col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawPineTree(ctx, x, y, scale, snowy) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgb(8, 15, 34)';

    // Three layered evergreen tiers
    var tiers = [
      { topY: -62, botY: -36, halfW: 13 },
      { topY: -46, botY: -18, halfW: 18 },
      { topY: -28, botY: 4, halfW: 23 }
    ];
    for (var i = 0; i < tiers.length; i++) {
      var tr = tiers[i];
      ctx.beginPath();
      ctx.moveTo(0, tr.topY * scale);
      ctx.lineTo(tr.halfW * scale, tr.botY * scale);
      ctx.lineTo(-tr.halfW * scale, tr.botY * scale);
      ctx.closePath();
      ctx.fill();

      if (snowy) {
        ctx.fillStyle = 'rgba(210, 232, 255, 0.72)';
        ctx.beginPath();
        ctx.moveTo(0, tr.topY * scale);
        ctx.lineTo(tr.halfW * 0.64 * scale, (tr.topY + (tr.botY - tr.topY) * 0.45) * scale);
        ctx.quadraticCurveTo(0, (tr.topY + (tr.botY - tr.topY) * 0.36) * scale, -tr.halfW * 0.64 * scale, (tr.topY + (tr.botY - tr.topY) * 0.45) * scale);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgb(8, 15, 34)';
      }
    }
    ctx.restore();
  }

  // =========================================================================
  // 8. Seasonal Ground Scene Renderers
  // =========================================================================

  function drawSpringGround(ctx, w, h, horizonY, t, alpha) {
    if (alpha <= 0.01) return;
    var theme = SEASON_THEMES.spring;
    var sc = clamp(Math.min(w / 1024, h / 768), 0.72, 1.32);

    ctx.save();
    ctx.globalAlpha = alpha;

    drawHorizonMist(ctx, w, h, horizonY, theme, 1);

    // Distant gentle indigo hills
    ctx.fillStyle = rgba(theme.farHill, 0.92);
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, horizonY - 12 * sc);
    ctx.bezierCurveTo(w * 0.18, horizonY - 40 * sc, w * 0.36, horizonY - 10 * sc, w * 0.56, horizonY - 22 * sc);
    ctx.bezierCurveTo(w * 0.74, horizonY - 34 * sc, w * 0.88, horizonY - 42 * sc, w, horizonY - 20 * sc);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Cozy neighborhood houses on the right hillside
    drawCozyHouse(ctx, w * 0.785, horizonY - 2 * sc, sc * 0.92, {
      windowGlow: theme.windowGlow,
      rimColor: rgba(theme.rimColor, 0.30),
      t: t,
      seed: 1
    });
    drawCozyHouse(ctx, w * 0.875, horizonY + 5 * sc, sc * 1.08, {
      windowGlow: theme.windowGlow,
      rimColor: rgba(theme.rimColor, 0.34),
      t: t,
      seed: 2,
      chimney: true
    });
    drawCozyHouse(ctx, w * 0.695, horizonY + 8 * sc, sc * 0.72, {
      windowGlow: theme.windowGlow,
      rimColor: rgba(theme.rimColor, 0.24),
      t: t,
      seed: 3,
      windows: [{ ox: -7 * sc, oy: -12 * sc, ww: 9 * sc, wh: 8 * sc }]
    });

    // Blooming night sakura trees framing both outer sides
    drawSakuraTree(ctx, w * 0.965, horizonY + 18 * sc, sc * 1.15, false, t);
    drawSakuraTree(ctx, w * 0.035, horizonY + 14 * sc, sc * 0.98, true, t + 1.2);

    // Foreground meadow hill (where family sits on the left)
    var hillGrad = ctx.createLinearGradient(0, horizonY - 12 * sc, 0, h);
    hillGrad.addColorStop(0, 'rgb(12, 18, 42)');
    hillGrad.addColorStop(0.28, 'rgb(7, 11, 28)');
    hillGrad.addColorStop(1, 'rgb(4, 7, 18)');
    ctx.fillStyle = hillGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, horizonY - 6 * sc);
    ctx.bezierCurveTo(w * 0.16, horizonY - 20 * sc, w * 0.34, horizonY + 8 * sc, w * 0.56, horizonY + 10 * sc);
    ctx.bezierCurveTo(w * 0.76, horizonY + 12 * sc, w * 0.90, horizonY - 6 * sc, w, horizonY + 2 * sc);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Soft moonlit pink-silver hill ridge highlight
    ctx.strokeStyle = rgba(theme.rimColor, 0.22);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, horizonY - 6 * sc);
    ctx.bezierCurveTo(w * 0.16, horizonY - 20 * sc, w * 0.34, horizonY + 8 * sc, w * 0.56, horizonY + 10 * sc);
    ctx.bezierCurveTo(w * 0.76, horizonY + 12 * sc, w * 0.90, horizonY - 6 * sc, w, horizonY + 2 * sc);
    ctx.stroke();

    // Gently drifting cherry blossom petals near horizon
    for (var i = 0; i < seeds.petals.length; i++) {
      var pt = seeds.petals[i];
      var px = ((pt.x - t * pt.speedX) % 1 + 1) % 1 * w;
      var py = horizonY - 120 * sc + (((pt.y + t * pt.speedY) % 1) * 165 * sc);
      var angle = t * pt.rotSpeed + pt.phase;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.fillStyle = 'rgba(255, 212, 232, ' + (pt.alpha * (0.7 + 0.3 * Math.sin(t * 2 + pt.phase))) + ')';
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size * sc, pt.size * 0.56 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawSummerGround(ctx, w, h, horizonY, t, alpha) {
    if (alpha <= 0.01) return;
    var theme = SEASON_THEMES.summer;
    var sc = clamp(Math.min(w / 1024, h / 768), 0.72, 1.32);
    var seaTop = horizonY - 12 * sc;

    ctx.save();
    ctx.globalAlpha = alpha;

    drawHorizonMist(ctx, w, h, seaTop, theme, 1);

    // Night ocean plane
    var seaGrad = ctx.createLinearGradient(0, seaTop, 0, h);
    seaGrad.addColorStop(0, 'rgb(11, 30, 66)');
    seaGrad.addColorStop(0.32, 'rgb(8, 22, 52)');
    seaGrad.addColorStop(1, 'rgb(5, 12, 30)');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, seaTop, w, h - seaTop);

    // Crisp luminous sea horizon line
    ctx.strokeStyle = 'rgba(154, 218, 255, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, seaTop);
    ctx.lineTo(w, seaTop);
    ctx.stroke();

    // Shimmering moonlight reflections dancing across the ocean
    var reflectX = w * 0.56;
    for (var r = 0; r < 14; r++) {
      var u = r / 13;
      var ry = seaTop + 5 * sc + u * 54 * sc;
      var rw = (18 + u * 64) * sc * (0.78 + 0.22 * Math.sin(t * 2.1 + r * 1.3));
      var rx = reflectX + Math.sin(t * 1.4 + r * 0.9) * (6 + u * 12) * sc;
      var ra = (0.34 - u * 0.16) * (0.65 + 0.35 * Math.sin(t * 2.8 + r * 1.7));
      ctx.fillStyle = 'rgba(220, 242, 255, ' + clamp(ra, 0.05, 0.4) + ')';
      ctx.beginPath();
      ctx.ellipse(rx, ry, rw * 0.5, Math.max(1.0, (1.1 + u * 1.1) * sc), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant headland & miniature lighthouse on the right cape
    ctx.fillStyle = 'rgb(7, 15, 36)';
    ctx.beginPath();
    ctx.moveTo(w * 0.74, seaTop + 2 * sc);
    ctx.quadraticCurveTo(w * 0.85, seaTop - 22 * sc, w, seaTop - 16 * sc);
    ctx.lineTo(w, seaTop + 14 * sc);
    ctx.lineTo(w * 0.74, seaTop + 14 * sc);
    ctx.closePath();
    ctx.fill();

    // Small lighthouse silhouette + gentle pulsing beacon
    var lhX = w * 0.895;
    var lhY = seaTop - 16 * sc;
    ctx.fillStyle = 'rgb(10, 18, 40)';
    ctx.beginPath();
    ctx.moveTo(lhX - 4.5 * sc, lhY + 3 * sc);
    ctx.lineTo(lhX - 2.6 * sc, lhY - 22 * sc);
    ctx.lineTo(lhX + 2.6 * sc, lhY - 22 * sc);
    ctx.lineTo(lhX + 4.5 * sc, lhY + 3 * sc);
    ctx.closePath();
    ctx.fill();
    // Lighthouse lantern cap
    ctx.beginPath();
    ctx.arc(lhX, lhY - 23 * sc, 3.6 * sc, Math.PI, 0);
    ctx.fill();

    var beaconPulse = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.35), 2);
    var beamR = 26 * sc;
    var bGrad = ctx.createRadialGradient(lhX, lhY - 21 * sc, 1, lhX, lhY - 21 * sc, beamR);
    bGrad.addColorStop(0, 'rgba(255, 245, 186, ' + (0.9 * beaconPulse) + ')');
    bGrad.addColorStop(0.35, 'rgba(255, 224, 130, ' + (0.28 * beaconPulse) + ')');
    bGrad.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.arc(lhX, lhY - 21 * sc, beamR, 0, Math.PI * 2);
    ctx.fill();

    // Gentle lapping white-foam shoreline waves
    var waveShift = Math.sin(t * 1.15) * 4.5 * sc;
    ctx.strokeStyle = 'rgba(196, 238, 255, 0.36)';
    ctx.lineWidth = 2.2 * sc;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 12 * sc + waveShift * 0.6);
    ctx.bezierCurveTo(w * 0.22, horizonY + 4 * sc + waveShift, w * 0.46, horizonY + 28 * sc + waveShift, w * 0.72, horizonY + 24 * sc + waveShift * 0.8);
    ctx.bezierCurveTo(w * 0.86, horizonY + 20 * sc + waveShift, w * 0.94, horizonY + 8 * sc + waveShift, w, horizonY + 10 * sc + waveShift);
    ctx.stroke();

    // Curved sandy beach foreground
    var sandGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    sandGrad.addColorStop(0, 'rgb(16, 25, 48)');
    sandGrad.addColorStop(0.28, 'rgb(10, 16, 34)');
    sandGrad.addColorStop(1, 'rgb(5, 9, 22)');
    ctx.fillStyle = sandGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, horizonY - 4 * sc);
    ctx.bezierCurveTo(w * 0.16, horizonY - 12 * sc, w * 0.30, horizonY + 14 * sc, w * 0.54, horizonY + 24 * sc);
    ctx.bezierCurveTo(w * 0.76, horizonY + 30 * sc, w * 0.90, horizonY + 8 * sc, w, horizonY + 12 * sc);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Soft pale shore rim highlight
    ctx.strokeStyle = 'rgba(182, 230, 255, 0.24)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, horizonY - 4 * sc);
    ctx.bezierCurveTo(w * 0.16, horizonY - 12 * sc, w * 0.30, horizonY + 14 * sc, w * 0.54, horizonY + 24 * sc);
    ctx.bezierCurveTo(w * 0.76, horizonY + 30 * sc, w * 0.90, horizonY + 8 * sc, w, horizonY + 12 * sc);
    ctx.stroke();

    // Subtle seaside summer sparkles / fireflies along edges
    for (var f = 0; f < seeds.fireflies.length; f++) {
      var ff = seeds.fireflies[f];
      var fx = ff.baseX * w + Math.sin(t * ff.speed + ff.phase) * 14 * sc;
      var fy = horizonY - 10 * sc - ff.baseY * 42 * sc + Math.cos(t * ff.speed * 0.8 + ff.phase) * 6 * sc;
      var fa = 0.22 + 0.58 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.4 + ff.phase), 2);
      var fg = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, ff.radius * 4.2 * sc);
      fg.addColorStop(0, 'rgba(230, 255, 192, ' + fa + ')');
      fg.addColorStop(1, 'rgba(170, 240, 180, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, ff.radius * 4.2 * sc, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawSusukiStalk(ctx, baseX, baseY, heightPx, lean, sway, plumeLen, thickness, fg) {
    var tipX = baseX + (lean * heightPx) + sway;
    var tipY = baseY - heightPx;
    var ctrlX = baseX + (lean * heightPx * 0.35) + sway * 0.4;
    var ctrlY = baseY - heightPx * 0.56;

    // Slender curving stalk
    ctx.strokeStyle = fg ? 'rgb(9, 9, 24)' : 'rgb(18, 17, 42)';
    ctx.lineWidth = thickness;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();

    // Graceful lower grass blade
    ctx.lineWidth = thickness * 0.85;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY - heightPx * 0.14);
    ctx.quadraticCurveTo(baseX + lean * 24 + sway * 0.3, baseY - heightPx * 0.45, baseX + lean * 44 + sway * 0.7, baseY - heightPx * 0.26);
    ctx.stroke();

    // Feathery moonlit silvery-gold susuki plume (穂)
    var dir = Math.atan2(tipY - ctrlY, tipX - ctrlX);
    var pAlpha = fg ? 0.72 : 0.46;
    ctx.strokeStyle = 'rgba(255, 228, 178, ' + pAlpha + ')';
    ctx.lineWidth = Math.max(0.9, thickness * 0.8);

    for (var b = -3; b <= 3; b++) {
      var spread = b * 0.14;
      var len = plumeLen * (1 - Math.abs(b) * 0.08);
      var ex = tipX + Math.cos(dir + spread + 0.12) * len;
      var ey = tipY + Math.sin(dir + spread + 0.12) * len;
      var mx = tipX + Math.cos(dir + spread * 0.5) * len * 0.55;
      var my = tipY + Math.sin(dir + spread * 0.5) * len * 0.55 - 2;
      ctx.beginPath();
      ctx.moveTo(tipX - Math.cos(dir) * 4, tipY - Math.sin(dir) * 4);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();
    }
  }

  function drawAutumnGround(ctx, w, h, horizonY, t, alpha) {
    if (alpha <= 0.01) return;
    var theme = SEASON_THEMES.autumn;
    var sc = clamp(Math.min(w / 1024, h / 768), 0.72, 1.32);

    ctx.save();
    ctx.globalAlpha = alpha;

    drawHorizonMist(ctx, w, h, horizonY, theme, 1);

    // Distant velvet autumn hills
    ctx.fillStyle = rgba(theme.farHill, 0.94);
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, horizonY - 18 * sc);
    ctx.bezierCurveTo(w * 0.24, horizonY - 46 * sc, w * 0.50, horizonY - 8 * sc, w * 0.74, horizonY - 26 * sc);
    ctx.bezierCurveTo(w * 0.88, horizonY - 36 * sc, w * 0.95, horizonY - 28 * sc, w, horizonY - 18 * sc);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Small distant countryside cottage with a warm window on the right hill
    drawCozyHouse(ctx, w * 0.81, horizonY - 4 * sc, sc * 0.78, {
      windowGlow: theme.windowGlow,
      rimColor: rgba(theme.rimColor, 0.28),
      t: t,
      seed: 9,
      windows: [{ ox: -8 * sc, oy: -14 * sc, ww: 10 * sc, wh: 9 * sc }]
    });

    // Background layer of swaying susuki
    for (var i = 0; i < seeds.susuki.length; i++) {
      var sk = seeds.susuki[i];
      if (sk.foreground) continue;
      var sx = sk.nx * w;
      var sy = horizonY + 14 * sc;
      var sh = (44 + sk.heightFactor * 54) * sc;
      var sway = Math.sin(t * sk.swaySpeed + sk.phase) * (8 + sk.heightFactor * 7) * sc;
      drawSusukiStalk(ctx, sx, sy, sh, sk.lean, sway, sk.plumeLen * sc, sk.thickness * sc, false);
    }

    // Main foreground autumn hill
    var hillGrad = ctx.createLinearGradient(0, horizonY - 14 * sc, 0, h);
    hillGrad.addColorStop(0, 'rgb(16, 14, 38)');
    hillGrad.addColorStop(0.32, 'rgb(10, 9, 25)');
    hillGrad.addColorStop(1, 'rgb(5, 5, 16)');
    ctx.fillStyle = hillGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, horizonY - 8 * sc);
    ctx.bezierCurveTo(w * 0.18, horizonY - 22 * sc, w * 0.36, horizonY + 10 * sc, w * 0.56, horizonY + 10 * sc);
    ctx.bezierCurveTo(w * 0.78, horizonY + 10 * sc, w * 0.90, horizonY - 10 * sc, w, horizonY - 4 * sc);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Warm autumn moonlight ridge highlight
    ctx.strokeStyle = rgba(theme.rimColor, 0.26);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, horizonY - 8 * sc);
    ctx.bezierCurveTo(w * 0.18, horizonY - 22 * sc, w * 0.36, horizonY + 10 * sc, w * 0.56, horizonY + 10 * sc);
    ctx.bezierCurveTo(w * 0.78, horizonY + 10 * sc, w * 0.90, horizonY - 10 * sc, w, horizonY - 4 * sc);
    ctx.stroke();

    // Foreground swaying susuki silhouettes framing left & right edges (clear of family center)
    for (var j = 0; j < seeds.susuki.length; j++) {
      var skf = seeds.susuki[j];
      if (!skf.foreground) continue;
      // Keep immediate family seat unobstructed
      if (Math.abs(skf.nx - state.familyX) < 0.065) continue;
      var fx = skf.nx * w;
      var fy = horizonY + 20 * sc;
      var fh = (46 + skf.heightFactor * 60) * sc;
      var fsway = Math.sin(t * skf.swaySpeed + skf.phase + 0.6) * (10 + skf.heightFactor * 8) * sc;
      drawSusukiStalk(ctx, fx, fy, fh, skf.lean, fsway, skf.plumeLen * 1.1 * sc, skf.thickness * 1.05 * sc, true);
    }

    // Silvery-gold autumn wind motes drifting gently
    for (var m = 0; m < seeds.autumnMotes.length; m++) {
      var mt = seeds.autumnMotes[m];
      var mx = ((mt.x + t * mt.speedX) % 1) * w;
      var my = horizonY - 88 * sc + mt.y * 92 * sc + Math.sin(t * 1.6 + mt.phase) * 8 * sc;
      ctx.fillStyle = 'rgba(255, 232, 186, ' + (0.28 + 0.24 * Math.sin(t * 2.2 + mt.phase)) + ')';
      ctx.beginPath();
      ctx.arc(mx, my, mt.size * sc, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawWinterGround(ctx, w, h, horizonY, t, alpha) {
    if (alpha <= 0.01) return;
    var theme = SEASON_THEMES.winter;
    var sc = clamp(Math.min(w / 1024, h / 768), 0.72, 1.32);

    ctx.save();
    ctx.globalAlpha = alpha;

    drawHorizonMist(ctx, w, h, horizonY, theme, 1);

    // Distant snowy ridge
    ctx.fillStyle = rgba(theme.farHill, 0.94);
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, horizonY - 14 * sc);
    ctx.bezierCurveTo(w * 0.22, horizonY - 38 * sc, w * 0.44, horizonY - 12 * sc, w * 0.68, horizonY - 26 * sc);
    ctx.bezierCurveTo(w * 0.84, horizonY - 36 * sc, w * 0.94, horizonY - 30 * sc, w, horizonY - 18 * sc);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Snow-dusted evergreen pines flanking the village
    drawPineTree(ctx, w * 0.045, horizonY + 8 * sc, sc * 0.96, true);
    drawPineTree(ctx, w * 0.675, horizonY + 10 * sc, sc * 0.85, true);
    drawPineTree(ctx, w * 0.962, horizonY + 12 * sc, sc * 1.04, true);

    // Snowy village houses with thick snow caps & cozy warm golden window lights!
    drawCozyHouse(ctx, w * 0.755, horizonY + 4 * sc, sc * 0.95, {
      snow: true,
      chimney: true,
      windowGlow: theme.windowGlow,
      t: t,
      seed: 11
    });
    drawCozyHouse(ctx, w * 0.865, horizonY + 8 * sc, sc * 1.15, {
      snow: true,
      chimney: true,
      windowGlow: [255, 204, 110],
      t: t,
      seed: 17,
      windows: [
        { ox: -20 * sc * 1.15, oy: -15 * sc * 1.15, ww: 12 * sc * 1.15, wh: 11 * sc * 1.15 },
        { ox: 6 * sc * 1.15, oy: -15 * sc * 1.15, ww: 12 * sc * 1.15, wh: 11 * sc * 1.15 }
      ]
    });

    // Foreground snowy hill
    var snowHill = ctx.createLinearGradient(0, horizonY - 16 * sc, 0, h);
    snowHill.addColorStop(0, 'rgb(28, 48, 86)');
    snowHill.addColorStop(0.16, 'rgb(14, 24, 50)');
    snowHill.addColorStop(0.55, 'rgb(8, 14, 32)');
    snowHill.addColorStop(1, 'rgb(5, 9, 22)');
    ctx.fillStyle = snowHill;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, horizonY - 6 * sc);
    ctx.bezierCurveTo(w * 0.16, horizonY - 20 * sc, w * 0.34, horizonY + 10 * sc, w * 0.56, horizonY + 10 * sc);
    ctx.bezierCurveTo(w * 0.76, horizonY + 10 * sc, w * 0.90, horizonY - 4 * sc, w, horizonY + 2 * sc);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Bright moonlit snow crust along the top crest of the hill
    ctx.strokeStyle = 'rgba(218, 240, 255, 0.62)';
    ctx.lineWidth = 3.2 * sc;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, horizonY - 6 * sc);
    ctx.bezierCurveTo(w * 0.16, horizonY - 20 * sc, w * 0.34, horizonY + 10 * sc, w * 0.56, horizonY + 10 * sc);
    ctx.bezierCurveTo(w * 0.76, horizonY + 10 * sc, w * 0.90, horizonY - 4 * sc, w, horizonY + 2 * sc);
    ctx.stroke();

    // Warm window light spills softly onto the snow under the right-hand houses
    var spill = ctx.createRadialGradient(w * 0.85, horizonY + 10 * sc, 4, w * 0.85, horizonY + 10 * sc, 72 * sc);
    spill.addColorStop(0, 'rgba(255, 202, 114, 0.20)');
    spill.addColorStop(1, 'rgba(255, 202, 114, 0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.ellipse(w * 0.85, horizonY + 10 * sc, 72 * sc, 18 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gently falling snow particles near ground
    for (var s = 0; s < seeds.snowflakes.length; s++) {
      var sf = seeds.snowflakes[s];
      var sx = ((sf.x + Math.sin(t * 0.65 + sf.phase) * sf.drift) % 1 + 1) % 1 * w;
      var sy = horizonY - 140 * sc + (((sf.y + t * sf.speedY) % 1) * 185 * sc);
      ctx.fillStyle = 'rgba(232, 245, 255, ' + sf.alpha + ')';
      ctx.beginPath();
      ctx.arc(sx, sy, sf.r * sc, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawSeasonScene(ctx, seasonId, w, h, horizonY, t, alpha) {
    if (seasonId === 'summer') {
      drawSummerGround(ctx, w, h, horizonY, t, alpha);
    } else if (seasonId === 'autumn') {
      drawAutumnGround(ctx, w, h, horizonY, t, alpha);
    } else if (seasonId === 'winter') {
      drawWinterGround(ctx, w, h, horizonY, t, alpha);
    } else {
      drawSpringGround(ctx, w, h, horizonY, t, alpha);
    }
  }

  // =========================================================================
  // 9. Family Looking Up at the Sky (Child + Parents + Pet Silhouettes & Reactions)
  // =========================================================================

  function computeReactionPose(nowSec) {
    var rx = state.reaction;
    var pose = {
      pointWeight: 0,
      waveWeight: 0,
      celebrateWeight: 0,
      hopY: 0,
      parentWave: 0,
      petWag: 0,
      active: false
    };

    if (rx.mode === 'idle') return pose;

    var elapsed = nowSec - rx.startTime;
    if (elapsed < 0 || elapsed >= rx.totalDuration) {
      rx.mode = 'idle';
      return pose;
    }

    pose.active = true;

    if (rx.mode === 'point') {
      var inP = clamp(elapsed / 0.25, 0, 1);
      var outP = clamp((rx.totalDuration - elapsed) / 0.38, 0, 1);
      pose.pointWeight = easeOutCubic(inP) * easeInOutSine(outP);
      pose.hopY = Math.abs(Math.sin(elapsed * 6.5)) * (elapsed < 0.7 ? 5.5 : 1.5) * pose.pointWeight;
      pose.petWag = pose.pointWeight * 0.8;
    } else if (rx.mode === 'wave') {
      var inW = clamp(elapsed / 0.22, 0, 1);
      var outW = clamp((rx.totalDuration - elapsed) / 0.42, 0, 1);
      pose.waveWeight = easeOutCubic(inW) * easeInOutSine(outW);
      pose.parentWave = pose.waveWeight * (rx.excited ? 1.0 : 0.6);
      pose.hopY = Math.abs(Math.sin(elapsed * 8.2)) * (rx.excited ? 7.5 : 4.2) * pose.waveWeight;
      pose.petWag = pose.waveWeight;
    } else if (rx.mode === 'point_then_wave') {
      var pDur = rx.pointDuration;
      if (elapsed < pDur) {
        var pin = clamp(elapsed / 0.24, 0, 1);
        var pout = clamp((pDur - elapsed) / 0.28, 0, 1);
        pose.pointWeight = easeOutCubic(pin) * easeInOutSine(pout);
        pose.hopY = Math.abs(Math.sin(elapsed * 6.8)) * (elapsed < 0.65 ? 5.5 : 1.8) * pose.pointWeight;
        pose.parentWave = pose.pointWeight * 0.35;
        pose.petWag = pose.pointWeight * 0.85;
      } else {
        var wEl = elapsed - pDur;
        var wDur = Math.max(0.4, rx.totalDuration - pDur);
        var win = clamp(wEl / 0.24, 0, 1);
        var wout = clamp((wDur - wEl) / 0.42, 0, 1);
        pose.waveWeight = easeOutCubic(win) * easeInOutSine(wout);
        pose.parentWave = pose.waveWeight * 0.7;
        pose.hopY = Math.abs(Math.sin(wEl * 8.0)) * 4.5 * pose.waveWeight;
        pose.petWag = pose.waveWeight;
      }
    } else if (rx.mode === 'celebrate') {
      var cin = clamp(elapsed / 0.28, 0, 1);
      var cout = clamp((rx.totalDuration - elapsed) / 0.6, 0, 1);
      var env = easeOutCubic(cin) * easeInOutSine(cout);
      pose.waveWeight = env;
      pose.celebrateWeight = env;
      pose.parentWave = env;
      pose.hopY = Math.abs(Math.sin(elapsed * 8.8)) * 8.5 * env;
      pose.petWag = env * 1.4;
    }

    return pose;
  }

  function drawFamilySilhouettes(ctx, w, h, horizonY, t) {
    var sc = clamp(Math.min(w / 1024, h / 768), 0.72, 1.28);
    var baseX = w * state.familyX;
    // Place family cozily on the gentle left hill crest
    var baseY = horizonY - 3 * sc;

    var curTheme = SEASON_THEMES[state.season] || SEASON_THEMES.spring;
    var rimStroke = rgba(curTheme.rimColor, curTheme.rimAlpha);
    var silhouetteFill = 'rgb(6, 9, 22)';
    var isWinter = state.season === 'winter';

    var pose = computeReactionPose(t);

    // Smooth gaze direction from family position toward target in sky
    var targetPxX = (pose.pointWeight > 0.05 ? state.reaction.targetX : state.smoothGazeX) * w;
    var targetPxY = (pose.pointWeight > 0.05 ? state.reaction.targetY : state.smoothGazeY) * h;
    var dxSky = targetPxX - baseX;
    var dySky = targetPxY - (baseY - 34 * sc);
    var skyAngle = Math.atan2(dySky, dxSky); // typically between -PI*0.95 and -PI*0.05
    // Gentle head tilt based on horizontal gaze
    var headTilt = clamp(dxSky / (w * 0.75), -0.35, 0.35) * 0.26;
    var breath = Math.sin(t * 1.65) * 0.9 * sc;

    ctx.save();

    // Subtle soft cozy moonlit ground contact shadow beneath family
    ctx.fillStyle = 'rgba(2, 4, 12, 0.55)';
    ctx.beginPath();
    ctx.ellipse(baseX + 6 * sc, baseY + 4 * sc, 58 * sc, 9 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    // -----------------------------------------------------------------------
    // 1) Parent Left (おとな・左: Taller protective silhouette sitting/standing)
    // -----------------------------------------------------------------------
    (function () {
      var px = baseX - 28 * sc;
      var py = baseY + 2 * sc - pose.celebrateWeight * Math.abs(Math.sin(t * 6.5)) * 3 * sc;
      var nod = Math.sin(t * 1.2) * 0.03 + pose.pointWeight * -0.06;

      ctx.save();
      ctx.translate(px, py);

      // Shoulders & torso (rear 3/4 view)
      ctx.fillStyle = silhouetteFill;
      ctx.beginPath();
      ctx.moveTo(-16 * sc, 8 * sc);
      ctx.quadraticCurveTo(-18 * sc, -16 * sc, -13 * sc, -30 * sc + breath * 0.5);
      ctx.quadraticCurveTo(0, -37 * sc + breath * 0.5, 13 * sc, -30 * sc + breath * 0.5);
      ctx.quadraticCurveTo(17 * sc, -16 * sc, 15 * sc, 8 * sc);
      ctx.closePath();
      ctx.fill();

      // Moonlit shoulder rim
      ctx.strokeStyle = rimStroke;
      ctx.lineWidth = 1.25 * sc;
      ctx.beginPath();
      ctx.moveTo(-13 * sc, -29 * sc + breath * 0.5);
      ctx.quadraticCurveTo(0, -37 * sc + breath * 0.5, 13 * sc, -29 * sc + breath * 0.5);
      ctx.stroke();

      // Warm parent arm wave / gentle gesture when celebrating
      if (pose.parentWave > 0.04) {
        var armAngle = -Math.PI * 0.78 + Math.sin(t * 7.2) * 0.24 * pose.parentWave;
        var shoulderX = -11 * sc;
        var shoulderY = -27 * sc + breath * 0.5;
        var handX = shoulderX + Math.cos(armAngle) * 24 * sc * pose.parentWave;
        var handY = shoulderY + Math.sin(armAngle) * 24 * sc * pose.parentWave;
        ctx.strokeStyle = silhouetteFill;
        ctx.lineWidth = 6.2 * sc;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY);
        ctx.lineTo(handX, handY);
        ctx.stroke();

        ctx.strokeStyle = rimStroke;
        ctx.lineWidth = 1.1 * sc;
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY - 2 * sc);
        ctx.lineTo(handX, handY - 2 * sc);
        ctx.stroke();
      }

      // Head tilted upward gazing at the stars
      ctx.save();
      ctx.translate(1 * sc, -43 * sc + breath * 0.6);
      ctx.rotate(headTilt * 0.75 + nod);
      ctx.fillStyle = silhouetteFill;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10.2 * sc, 11.2 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      // Moonlight rim on top of head
      ctx.strokeStyle = rimStroke;
      ctx.lineWidth = 1.3 * sc;
      ctx.beginPath();
      ctx.arc(0, 0, 10.4 * sc, -Math.PI * 0.85, -Math.PI * 0.12);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    })();

    // -----------------------------------------------------------------------
    // 2) Parent Right (おとな・右: Warm silhouette leaning slightly toward child)
    // -----------------------------------------------------------------------
    (function () {
      var px = baseX + 28 * sc;
      var py = baseY + 3 * sc - pose.celebrateWeight * Math.abs(Math.sin(t * 6.5 + 0.6)) * 3 * sc;
      var lean = -0.05;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(lean);

      // Shoulders & torso
      ctx.fillStyle = silhouetteFill;
      ctx.beginPath();
      ctx.moveTo(-14 * sc, 8 * sc);
      ctx.quadraticCurveTo(-15 * sc, -14 * sc, -11 * sc, -26 * sc + breath * 0.5);
      ctx.quadraticCurveTo(0, -33 * sc + breath * 0.5, 12 * sc, -26 * sc + breath * 0.5);
      ctx.quadraticCurveTo(15 * sc, -14 * sc, 14 * sc, 8 * sc);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = rimStroke;
      ctx.lineWidth = 1.2 * sc;
      ctx.beginPath();
      ctx.moveTo(-11 * sc, -25 * sc + breath * 0.5);
      ctx.quadraticCurveTo(0, -33 * sc + breath * 0.5, 11 * sc, -25 * sc + breath * 0.5);
      ctx.stroke();

      // Gentle right-arm wave on celebration
      if (pose.parentWave > 0.04) {
        var wAng = -Math.PI * 0.24 + Math.sin(t * 7.6 + 1.1) * 0.26 * pose.parentWave;
        var sx = 10 * sc;
        var sy = -24 * sc + breath * 0.5;
        var hx = sx + Math.cos(wAng) * 22 * sc * pose.parentWave;
        var hy = sy + Math.sin(wAng) * 22 * sc * pose.parentWave;
        ctx.strokeStyle = silhouetteFill;
        ctx.lineWidth = 5.5 * sc;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(hx, hy);
        ctx.stroke();

        ctx.strokeStyle = rimStroke;
        ctx.lineWidth = 1.05 * sc;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 2 * sc);
        ctx.lineTo(hx, hy - 2 * sc);
        ctx.stroke();
      }

      // Head with soft bob/bun silhouette looking up
      ctx.save();
      ctx.translate(-1 * sc, -38 * sc + breath * 0.6);
      ctx.rotate(headTilt * 0.8);
      ctx.fillStyle = silhouetteFill;
      ctx.beginPath();
      ctx.ellipse(0, 0, 9.4 * sc, 10.2 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      // Soft hair bun at back-side
      ctx.beginPath();
      ctx.arc(7.5 * sc, 1.5 * sc, 4.4 * sc, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = rimStroke;
      ctx.lineWidth = 1.25 * sc;
      ctx.beginPath();
      ctx.arc(0, 0, 9.6 * sc, -Math.PI * 0.88, -Math.PI * 0.12);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    })();

    // -----------------------------------------------------------------------
    // 3) Child (5歳くらいの子ども・中央: Points at snapped constellation & waves!)
    // -----------------------------------------------------------------------
    (function () {
      var cx = baseX + 1 * sc;
      var cy = baseY + 4 * sc - pose.hopY * sc;

      ctx.save();
      ctx.translate(cx, cy);

      // Cute compact body / hoodie silhouette
      ctx.fillStyle = silhouetteFill;
      ctx.beginPath();
      ctx.moveTo(-10.5 * sc, 6 * sc);
      ctx.quadraticCurveTo(-11.5 * sc, -10 * sc, -9 * sc, -19 * sc + breath * 0.4);
      ctx.quadraticCurveTo(0, -24.5 * sc + breath * 0.4, 9 * sc, -19 * sc + breath * 0.4);
      ctx.quadraticCurveTo(11.5 * sc, -10 * sc, 10.5 * sc, 6 * sc);
      ctx.closePath();
      ctx.fill();

      // Moonlit shoulder rim
      ctx.strokeStyle = rimStroke;
      ctx.lineWidth = 1.2 * sc;
      ctx.beginPath();
      ctx.moveTo(-8.8 * sc, -18.5 * sc + breath * 0.4);
      ctx.quadraticCurveTo(0, -24.5 * sc + breath * 0.4, 8.8 * sc, -18.5 * sc + breath * 0.4);
      ctx.stroke();

      // --- Pointing Arm (points straight toward the snapped constellation!) ---
      if (pose.pointWeight > 0.03) {
        var pointingRight = Math.cos(skyAngle) >= 0;
        var shX = (pointingRight ? 7.5 : -7.5) * sc;
        var shY = -18 * sc + breath * 0.4;
        var armLen = 25 * sc * pose.pointWeight;
        // Clamp elevation slightly upward so child always clearly points up to the sky
        var pAng = clamp(skyAngle, -Math.PI * 0.92, -Math.PI * 0.08);
        var tipX = shX + Math.cos(pAng) * armLen;
        var tipY = shY + Math.sin(pAng) * armLen;

        ctx.strokeStyle = silhouetteFill;
        ctx.lineWidth = 4.8 * sc;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        // Moonlight rim on raised pointing arm
        ctx.strokeStyle = rimStroke;
        ctx.lineWidth = 1.15 * sc;
        ctx.beginPath();
        ctx.moveTo(shX, shY - 1.5 * sc);
        ctx.lineTo(tipX, tipY - 1.5 * sc);
        ctx.stroke();

        // Delicate starlight sparkle at child's pointing fingertip
        var glowPulse = 0.65 + 0.35 * Math.sin(t * 10.5);
        var tipWorldX = cx + tipX;
        var tipWorldY = cy + tipY;
        var tipR = (5.5 + 3.2 * glowPulse) * sc * pose.pointWeight;
        drawFourPointStar(ctx, tipX, tipY, tipR, 'rgba(255, 242, 178, ' + (0.9 * pose.pointWeight) + ')');

        // Soft gossamer dotted starlight ray hinting toward the constellation
        var rayDist = Math.min(95 * sc, Math.hypot(targetPxX - tipWorldX, targetPxY - tipWorldY) * 0.28);
        if (rayDist > 18) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 236, 168, ' + (0.34 * pose.pointWeight * glowPulse) + ')';
          ctx.lineWidth = 1.5 * sc;
          ctx.setLineDash([3 * sc, 7 * sc]);
          ctx.lineDashOffset = -t * 28;
          ctx.beginPath();
          ctx.moveTo(tipX + Math.cos(pAng) * 8 * sc, tipY + Math.sin(pAng) * 8 * sc);
          ctx.lineTo(tipX + Math.cos(pAng) * rayDist, tipY + Math.sin(pAng) * rayDist);
          ctx.stroke();
          ctx.restore();
        }
      }

      // --- Waving Arms (joyful hand wave after pointing or on celebration!) ---
      if (pose.waveWeight > 0.03) {
        var rWaveAng = -Math.PI * 0.28 + Math.sin(t * 12.5) * 0.42 * pose.waveWeight;
        var rShX = 7.5 * sc;
        var rShY = -17.5 * sc + breath * 0.4;
        var rHandX = rShX + Math.cos(rWaveAng) * 21 * sc * pose.waveWeight;
        var rHandY = rShY + Math.sin(rWaveAng) * 21 * sc * pose.waveWeight;

        ctx.strokeStyle = silhouetteFill;
        ctx.lineWidth = 4.6 * sc;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rShX, rShY);
        ctx.lineTo(rHandX, rHandY);
        ctx.stroke();
        ctx.strokeStyle = rimStroke;
        ctx.lineWidth = 1.1 * sc;
        ctx.beginPath();
        ctx.moveTo(rShX, rShY - 1.5 * sc);
        ctx.lineTo(rHandX, rHandY - 1.5 * sc);
        ctx.stroke();

        // Both hands wave on excited / full celebration!
        var lWaveAng = -Math.PI * 0.72 - Math.sin(t * 12.5 + 0.4) * 0.42 * pose.waveWeight;
        var lShX = -7.5 * sc;
        var lShY = -17.5 * sc + breath * 0.4;
        var lHandX = lShX + Math.cos(lWaveAng) * 20 * sc * pose.waveWeight;
        var lHandY = lShY + Math.sin(lWaveAng) * 20 * sc * pose.waveWeight;

        ctx.strokeStyle = silhouetteFill;
        ctx.lineWidth = 4.6 * sc;
        ctx.beginPath();
        ctx.moveTo(lShX, lShY);
        ctx.lineTo(lHandX, lHandY);
        ctx.stroke();
        ctx.strokeStyle = rimStroke;
        ctx.lineWidth = 1.1 * sc;
        ctx.beginPath();
        ctx.moveTo(lShX, lShY - 1.5 * sc);
        ctx.lineTo(lHandX, lHandY - 1.5 * sc);
        ctx.stroke();
      }

      // Child's rounded head looking up eagerly
      ctx.save();
      ctx.translate(0, -29.5 * sc + breath * 0.5);
      ctx.rotate(headTilt * 1.15 + Math.sin(t * 2.1) * 0.04);
      ctx.fillStyle = silhouetteFill;
      ctx.beginPath();
      ctx.arc(0, 0, 8.6 * sc, 0, Math.PI * 2);
      ctx.fill();

      // Winter knit cap pom-pom OR cute hair tuft!
      if (isWinter) {
        ctx.beginPath();
        ctx.arc(0, -10.2 * sc, 3.3 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rimStroke;
        ctx.lineWidth = 1.2 * sc;
        ctx.beginPath();
        ctx.arc(0, -10.2 * sc, 3.3 * sc, -Math.PI * 0.9, -Math.PI * 0.1);
        ctx.stroke();
      } else {
        // Cute little hair cowlick tuft
        ctx.beginPath();
        ctx.moveTo(-2 * sc, -7.5 * sc);
        ctx.quadraticCurveTo(1 * sc, -13 * sc, 4.5 * sc, -9 * sc);
        ctx.quadraticCurveTo(2 * sc, -8 * sc, 1 * sc, -7 * sc);
        ctx.closePath();
        ctx.fill();
      }

      // Bright moonlit rim on child's head
      ctx.strokeStyle = rgba(curTheme.rimColor, Math.min(0.65, curTheme.rimAlpha + 0.14));
      ctx.lineWidth = 1.4 * sc;
      ctx.beginPath();
      ctx.arc(0, 0, 8.8 * sc, -Math.PI * 0.88, -Math.PI * 0.12);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    })();

    // -----------------------------------------------------------------------
    // 4) Tiny Companion Cat / Puppy Sitting Beside Family Looking Up Too!
    // -----------------------------------------------------------------------
    (function () {
      var petX = baseX + 51 * sc;
      var petY = baseY + 6 * sc - pose.celebrateWeight * Math.abs(Math.sin(t * 9.5)) * 4.5 * sc;
      var tailSway = Math.sin(t * (2.2 + pose.petWag * 7.5)) * (5 + pose.petWag * 4.5) * sc;

      ctx.save();
      ctx.translate(petX, petY);
      ctx.fillStyle = silhouetteFill;

      // Sitting body
      ctx.beginPath();
      ctx.ellipse(0, -5.5 * sc, 5.8 * sc, 7.2 * sc, 0, 0, Math.PI * 2);
      ctx.fill();

      // Head tilted up
      ctx.beginPath();
      ctx.arc(-0.5 * sc, -14.5 * sc, 5.0 * sc, 0, Math.PI * 2);
      ctx.fill();

      // Cute pointed ears
      ctx.beginPath();
      ctx.moveTo(-4.5 * sc, -17 * sc);
      ctx.lineTo(-5.8 * sc, -22.2 * sc);
      ctx.lineTo(-1.2 * sc, -18.5 * sc);
      ctx.moveTo(0.8 * sc, -18.5 * sc);
      ctx.lineTo(4.2 * sc, -22.2 * sc);
      ctx.lineTo(3.8 * sc, -17 * sc);
      ctx.closePath();
      ctx.fill();

      // Gently swaying tail
      ctx.strokeStyle = silhouetteFill;
      ctx.lineWidth = 2.6 * sc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(4.5 * sc, -2 * sc);
      ctx.quadraticCurveTo(10 * sc + tailSway * 0.4, -7 * sc, 9 * sc + tailSway, -14 * sc);
      ctx.stroke();

      // Delicate moonlight rim on ears & head
      ctx.strokeStyle = rimStroke;
      ctx.lineWidth = 1.0 * sc;
      ctx.beginPath();
      ctx.arc(-0.5 * sc, -14.5 * sc, 5.2 * sc, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();

      ctx.restore();
    })();

    ctx.restore();
  }

  function updateAndDrawSparkles(ctx, dt) {
    for (var i = state.sparkles.length - 1; i >= 0; i--) {
      var sp = state.sparkles[i];
      sp.age += dt;
      if (sp.age >= sp.maxLife) {
        state.sparkles.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.96;
      sp.vy *= 0.96;
      var p = sp.age / sp.maxLife;
      var a = Math.sin((1 - p) * Math.PI * 0.5);
      drawFourPointStar(ctx, sp.x, sp.y, sp.size * (0.45 + 0.65 * a), rgba(sp.color, a * 0.92));
    }
  }

  // =========================================================================
  // 10. Core Frame Update & Render
  // =========================================================================

  function stepState(dt) {
    state.elapsed += dt;

    // Smooth season crossfade
    if (state.seasonBlend < 1) {
      state.seasonBlend = clamp(state.seasonBlend + dt / state.seasonDuration, 0, 1);
    }

    // Smooth tray lift tracking
    state.targetLift = detectTrayMetrics();
    var liftLerp = 1 - Math.exp(-dt * 8.5);
    state.currentLift += (state.targetLift - state.currentLift) * liftLerp;

    // Smooth gaze interpolation
    var gazeLerp = 1 - Math.exp(-dt * 6.0);
    state.smoothGazeX += (state.gazeX - state.smoothGazeX) * gazeLerp;
    state.smoothGazeY += (state.gazeY - state.smoothGazeY) * gazeLerp;
  }

  function renderToContext(ctx, w, h, nowMs) {
    if (!ctx || w <= 0 || h <= 0) return;

    var now = typeof nowMs === 'number' && isFinite(nowMs) ? nowMs : (typeof performance !== 'undefined' ? performance.now() : Date.now());
    var dt = state.lastTime > 0 ? clamp((now - state.lastTime) * 0.001, 0.001, 0.05) : 0.016;
    state.lastTime = now;

    stepState(dt);

    var t = state.elapsed;
    var horizonY = computeHorizonY(h);

    if (state.seasonBlend < 1 && state.prevSeason !== state.season) {
      var ease = easeInOutSine(state.seasonBlend);
      drawSeasonScene(ctx, state.prevSeason, w, h, horizonY, t, 1 - ease);
      drawSeasonScene(ctx, state.season, w, h, horizonY, t, ease);
    } else {
      drawSeasonScene(ctx, state.season, w, h, horizonY, t, 1);
    }

    drawFamilySilhouettes(ctx, w, h, horizonY, t);
    updateAndDrawSparkles(ctx, dt);
  }

  function tick(now) {
    if (!state.running) return;
    state.rafId = global.requestAnimationFrame(tick);
    if (!state.ctx) return;
    state.ctx.clearRect(0, 0, state.width, state.height);
    renderToContext(state.ctx, state.width, state.height, now);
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
  // 11. Public API — window.Ground
  // =========================================================================

  var Ground = {
    AMBIENT_SOURCES: AMBIENT_SOURCES,

    /**
     * Initialize ground silhouette layer.
     * @param {HTMLCanvasElement|HTMLElement|null} [target]
     *   - If HTMLCanvasElement: renders directly on it.
     *   - If HTMLElement: creates and appends a full-size pointer-events:none canvas inside it.
     *   - If omitted/null: creates a fixed canvas inserted right after #sky-canvas (behind #game-canvas) so puzzle dragging is never blocked!
     * @param {Object} [options] { season, familyX, zIndex, trayHeight, autoStart }
     */
    init: function (target, options) {
      if (target && !(target instanceof Object && (target.tagName || target.nodeType))) {
        // Called as Ground.init(options)
        options = target;
        target = null;
      }
      options = options || {};

      Ground.destroy();

      if (typeof document !== 'undefined') {
        var canvas = null;
        if (target && target.tagName && target.tagName.toLowerCase() === 'canvas') {
          canvas = target;
          state.ownedCanvas = false;
        } else {
          canvas = document.createElement('canvas');
          canvas.id = 'ground-canvas';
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
            var skyEl = document.getElementById('sky-canvas');
            if (skyEl && skyEl.parentNode) {
              skyEl.parentNode.insertBefore(canvas, skyEl.nextSibling);
            } else if (document.body) {
              document.body.appendChild(canvas);
            }
          }
          state.ownedCanvas = true;
        }

        state.canvas = canvas;
        state.ctx = canvas.getContext('2d');
      }

      if (options.season) {
        state.season = normalizeSeason(options.season);
        state.prevSeason = state.season;
        state.seasonBlend = 1;
        AmbientAudio.setSeason(state.season);
      }
      if (typeof options.familyX === 'number' && isFinite(options.familyX)) {
        state.familyX = clamp(options.familyX, 0.06, 0.94);
      }
      if (typeof options.trayHeight === 'number' && isFinite(options.trayHeight)) {
        state.explicitTrayHeight = Math.max(0, options.trayHeight);
      }

      syncCanvasSize();
      state.currentLift = detectTrayMetrics();
      state.targetLift = state.currentLift;

      if (typeof global.addEventListener === 'function') {
        state.onResize = function () {
          Ground.resize();
        };
        global.addEventListener('resize', state.onResize);
      }

      if (options.autoStart !== false && state.ctx) {
        Ground.start();
      }
      return Ground;
    },

    /**
     * Switch seasonal ground silhouette with smooth crossfade.
     */
    setSeason: function (season, options) {
      options = options || {};
      var next = normalizeSeason(season);
      AmbientAudio.setSeason(next);

      if (next === state.season && state.seasonBlend >= 1) {
        return Ground;
      }
      if (options.immediate) {
        state.prevSeason = next;
        state.season = next;
        state.seasonBlend = 1;
      } else {
        state.prevSeason = state.season;
        state.season = next;
        state.seasonBlend = 0;
        if (options.duration && options.duration > 0) {
          state.seasonDuration = options.duration;
        }
      }
      return Ground;
    },

    getSeason: function () {
      return state.season;
    },

    /**
     * Primary reaction hook when a constellation snaps in!
     * Child excitedly points directly toward (x, y) in the sky, then waves happily.
     * @param {number} x CSS px or normalized [0..1]
     * @param {number} y CSS px or normalized [0..1]
     * @param {Object} [options] { mode: 'point_then_wave'|'point'|'wave', pointDuration, waveDuration }
     */
    react: function (x, y, options) {
      options = options || {};
      var pt = normalizeTargetXY(x, y, state.width, state.height);
      state.gazeX = pt.x;
      state.gazeY = pt.y;

      var mode = options.mode || 'point_then_wave';
      var pDur = typeof options.pointDuration === 'number' ? options.pointDuration : 1.55;
      var wDur = typeof options.waveDuration === 'number' ? options.waveDuration : 1.75;

      state.reaction = {
        mode: mode,
        startTime: state.elapsed,
        pointDuration: pDur,
        waveDuration: wDur,
        totalDuration: mode === 'point' ? pDur : mode === 'wave' ? wDur : pDur + wDur,
        targetX: pt.x,
        targetY: pt.y,
        excited: Boolean(options.excited)
      };

      // Burst gentle joyful sparkles above the child!
      var horizonY = computeHorizonY(state.height);
      var theme = SEASON_THEMES[state.season] || SEASON_THEMES.spring;
      spawnReactionSparkles(state.width * state.familyX, horizonY - 36, 9, theme.accentColor);
      return Ground;
    },

    /**
     * Make the child point specifically at a sky position (x, y).
     */
    pointAt: function (x, y, options) {
      options = options || {};
      return Ground.react(x, y, {
        mode: 'point',
        pointDuration: options.duration || 2.0
      });
    },

    /**
     * Make the child & family wave hands happily.
     */
    wave: function (options) {
      options = options || {};
      var dur = options.duration || 2.4;
      state.reaction = {
        mode: 'wave',
        startTime: state.elapsed,
        pointDuration: 0,
        waveDuration: dur,
        totalDuration: dur,
        targetX: state.gazeX,
        targetY: state.gazeY,
        excited: Boolean(options.excited)
      };
      var horizonY = computeHorizonY(state.height);
      var theme = SEASON_THEMES[state.season] || SEASON_THEMES.spring;
      spawnReactionSparkles(state.width * state.familyX, horizonY - 40, options.excited ? 14 : 8, theme.accentColor);
      return Ground;
    },

    /**
     * Full-family joyful celebration (e.g. stage clear under meteor shower).
     */
    celebrate: function (options) {
      options = options || {};
      var dur = options.duration || 4.8;
      state.reaction = {
        mode: 'celebrate',
        startTime: state.elapsed,
        pointDuration: 0,
        waveDuration: dur,
        totalDuration: dur,
        targetX: 0.5,
        targetY: 0.25,
        excited: true
      };
      var horizonY = computeHorizonY(state.height);
      var theme = SEASON_THEMES[state.season] || SEASON_THEMES.spring;
      spawnReactionSparkles(state.width * state.familyX, horizonY - 44, 18, theme.accentColor);
      return Ground;
    },

    /**
     * Subtle gaze tracking (e.g. call while dragging a piece or tapping a constellation).
     */
    lookAt: function (x, y) {
      var pt = normalizeTargetXY(x, y, state.width, state.height);
      state.gazeX = pt.x;
      state.gazeY = pt.y;
      return Ground;
    },

    setTrayHeight: function (px) {
      if (px === null || px === undefined) {
        state.explicitTrayHeight = null;
      } else {
        state.explicitTrayHeight = Math.max(0, Number(px) || 0);
      }
      return Ground;
    },

    setTrayVisible: function (visible) {
      state.explicitTrayVisible = Boolean(visible);
      return Ground;
    },

    setAmbientEnabled: function (enabled) {
      AmbientAudio.setEnabled(Boolean(enabled));
      return Ground;
    },

    isAmbientEnabled: function () {
      return AmbientAudio.isEnabled();
    },

    setAmbientVolume: function (volume) {
      AmbientAudio.setVolume(volume);
      return Ground;
    },

    /**
     * Render ground onto an external CanvasRenderingContext2D (for custom render loops).
     */
    draw: function (ctx, width, height, now) {
      state.width = width || state.width;
      state.height = height || state.height;
      renderToContext(ctx, state.width, state.height, now);
      return Ground;
    },

    resize: function () {
      syncCanvasSize();
      if (state.ctx && !state.running) {
        state.ctx.clearRect(0, 0, state.width, state.height);
        renderToContext(state.ctx, state.width, state.height);
      }
      return Ground;
    },

    start: function () {
      if (!state.canvas || !state.ctx || state.running) return Ground;
      state.running = true;
      state.lastTime = 0;
      state.rafId = global.requestAnimationFrame(tick);
      return Ground;
    },

    stop: function () {
      state.running = false;
      if (state.rafId && typeof global.cancelAnimationFrame === 'function') {
        global.cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
      return Ground;
    },

    destroy: function () {
      Ground.stop();
      AmbientAudio.stop();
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
      return Ground;
    },

    getState: function () {
      return {
        initialized: Boolean(state.canvas),
        running: state.running,
        season: state.season,
        reactionMode: state.reaction.mode,
        familyX: state.familyX,
        horizonY: computeHorizonY(state.height),
        ambientEnabled: AmbientAudio.isEnabled()
      };
    }
  };

  if (typeof global !== 'undefined') {
    global.Ground = Ground;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Ground;
  }
})(typeof window !== 'undefined' ? window : globalThis);
