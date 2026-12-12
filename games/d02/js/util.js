'use strict';
/* ひとふで ジャンプだい — 共通ユーティリティ */
var U = (function () {
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function randi(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
  function easeOutCubic(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeInCubic(t) { t = clamp(t, 0, 1); return t * t * t; }
  function easeInOut(t) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOutBack(t, s) {
    t = clamp(t, 0, 1); s = s === undefined ? 1.70158 : s;
    var c3 = s + 1; return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  }
  function easeOutElastic(t) {
    t = clamp(t, 0, 1);
    if (t === 0 || t === 1) return t;
    return Math.pow(2, -9 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1;
  }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  // 再現できる乱数（背景を毎回同じ形に描くため）
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 1次元のなめらかなノイズ
  var NT = [];
  (function () { var r = rng(12345); for (var i = 0; i < 512; i++) NT.push(r()); })();
  function noise(x) {
    var i = Math.floor(x), f = x - i;
    var a = NT[i & 511], b = NT[(i + 1) & 511];
    var u = f * f * (3 - 2 * f);
    return a + (b - a) * u; // 0..1
  }

  function hex(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgba(h, a) { var c = hex(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function mix(h1, h2, t, a) {
    var c1 = hex(h1), c2 = hex(h2);
    var r = Math.round(lerp(c1[0], c2[0], t)), g = Math.round(lerp(c1[1], c2[1], t)), b = Math.round(lerp(c1[2], c2[2], t));
    if (a === undefined) return 'rgb(' + r + ',' + g + ',' + b + ')';
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }
  function shade(h, amt) { return amt >= 0 ? mix(h, '#ffffff', amt) : mix(h, '#000000', -amt); }

  // 光は左上から（太陽は左上）
  function ballGrad(ctx, cx, cy, r, light, base, dark) {
    var g = ctx.createRadialGradient(cx - r * 0.38, cy - r * 0.42, r * 0.08, cx, cy, r * 1.08);
    g.addColorStop(0, light);
    g.addColorStop(0.5, base);
    g.addColorStop(1, dark);
    return g;
  }

  function ellipse(ctx, x, y, rx, ry, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, Math.PI * 2);
  }

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
    return c;
  }

  function dist(ax, ay, bx, by) { var dx = bx - ax, dy = by - ay; return Math.sqrt(dx * dx + dy * dy); }

  return {
    clamp: clamp, lerp: lerp, rand: rand, randi: randi, pick: pick,
    easeOutCubic: easeOutCubic, easeInCubic: easeInCubic, easeInOut: easeInOut,
    easeOutBack: easeOutBack, easeOutElastic: easeOutElastic, smooth: smooth,
    rng: rng, noise: noise, hex: hex, rgba: rgba, mix: mix, shade: shade,
    ballGrad: ballGrad, ellipse: ellipse, makeCanvas: makeCanvas, dist: dist
  };
})();

// 世界の共有状態（座標はすべて「ワールド単位」。横画面では高さ 834）
var G = {
  W: 1194, H: 834, scale: 1, dpr: 1, t: 0,
  L: {},           // レイアウト
  wind: 0,         // 風の強さ（0〜1くらい）
  GRAV: 1900       // 重力（ワールド単位/秒^2）
};
