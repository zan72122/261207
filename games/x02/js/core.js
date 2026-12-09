/* ひと蹴りキックボード — 共通（数学・コース形状・カメラ投影） */
'use strict';
(function () {
  const KB = (window.KB = window.KB || {});
  const TAU = Math.PI * 2;

  // ------------------------------------------------------------------
  // 数学ユーティリティ
  // ------------------------------------------------------------------
  const M = (KB.M = {
    TAU,
    clamp: (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp: (a, b, t) => a + (b - a) * t,
    smooth(a, b, x) {
      let t = (x - a) / (b - a);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return t * t * (3 - 2 * t);
    },
    easeInOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    easeOut: (t) => 1 - Math.pow(1 - t, 3),
    easeIn: (t) => t * t * t,
    rng(seed) {
      let a = seed >>> 0;
      return function () {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    },
    hash(i) {
      let h = Math.imul(i | 0, 0x27d4eb2d) ^ 0x165667b1;
      h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
      h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
      h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    },
    // 1次元バリューノイズ（-1..1）
    noise(x) {
      const i = Math.floor(x);
      const f = x - i;
      const u = f * f * (3 - 2 * f);
      return (M.hash(i) * (1 - u) + M.hash(i + 1) * u) * 2 - 1;
    },
    fbm(x) {
      return M.noise(x) * 0.6 + M.noise(x * 2.13 + 5.3) * 0.28 + M.noise(x * 4.37 + 1.7) * 0.12;
    },
    hex(h) {
      const n = parseInt(h.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    },
    mix(a, b, t) {
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    },
    css(c, a) {
      const r = c[0] | 0, g = c[1] | 0, b = c[2] | 0;
      return a === undefined ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a})`;
    },
    shade(c, f) {
      return [Math.min(255, c[0] * f), Math.min(255, c[1] * f), Math.min(255, c[2] * f)];
    },
  });

  // ------------------------------------------------------------------
  // コース（公園の坂道と池）
  //   x: 進行方向（右が下り）  y: 下向きが正（高さ）  z: カメラからの奥行き（少女のいる道＝1）
  // ------------------------------------------------------------------
  const C = (KB.C = {
    DROP: 480, // 坂の高低差
    XS0: 420, // 坂のはじまり
    XS1: 4600, // 坂のおわり
    X_START: 140,
    PC: 6950, // 池の中心
    PA: 2550, // 池の半幅
    PZN: 1.14, // 池の手前の岸（奥行き）
    PZF: 6.6, // 池の向こう岸
    ZU: 1500, // 奥行き1あたりの長さ（カメラから道までの距離）
    CAM_H: 420, // カメラの高さ（道から）
    TRIG_X: 4700, // アヒルが驚く位置
    X_MAX: 9600,
    PATH_ZN: 0.9,
    PATH_ZF: 1.1,
    VREF_SLOPE: 360,
    VREF_POND: 170,
  });
  C.WATER = C.DROP + 26;

  const SA = 0.15;
  C.profile = function (x) {
    const L = C.XS1 - C.XS0;
    let t = (x - C.XS0) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return C.DROP * (SA * t + (1 - SA) * (t - Math.sin(TAU * t) / TAU));
  };
  C.slope = function (x) {
    const L = C.XS1 - C.XS0;
    if (x <= C.XS0 || x >= C.XS1) return 0;
    const t = (x - C.XS0) / L;
    return (C.DROP / L) * (SA + (1 - SA) * (1 - Math.cos(TAU * t)));
  };
  // 地面の高さ（奥へ行くほど、低い公園（池のある平地）へ下っていく）
  C.ground = function (x, z) {
    const p = C.profile(x);
    if (z <= 2.2) return p;
    const f = M.smooth(2.2, 6.0, z);
    return p + (C.DROP - p) * f;
  };
  C.vref = (x) => M.lerp(C.VREF_SLOPE, C.VREF_POND, M.smooth(3900, 4800, x));

  // 池の形（上から見た形）：奥行きzにおける左右の岸
  const U0 = -0.85;
  const ZR = (C.PZF - C.PZN) / (1 - U0);
  const ZM = C.PZF - ZR;
  C.pondHW = function (z) {
    if (z < C.PZN || z > C.PZF) return 0;
    const u = (z - ZM) / ZR;
    return C.PA * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 4)), 0.25);
  };
  C.pondL = (z) => C.PC - C.pondHW(z) * (1 + 0.06 * Math.sin(z * 1.9));
  C.pondR = (z) => C.PC + C.pondHW(z) * (1 - 0.05 * Math.sin(z * 2.6 + 1));
  C.inPond = (x, z) => z >= C.PZN && z <= C.PZF && x > C.pondL(z) && x < C.pondR(z);

  // ------------------------------------------------------------------
  // カメラと投影
  // ------------------------------------------------------------------
  const V = (KB.V = {
    W: 1,
    H: 1,
    dpr: 1,
    S: 1,
    hy: 0,
    camX: 0,
    camY: 0,
    zoom: 1,
    tilt: 0,
    portrait: false,
  });
  V.k = (z) => (V.S * V.zoom) / z;
  V.sx = (x, z) => V.W * 0.5 + ((x - V.camX) * V.S * V.zoom) / z;
  V.sy = (y, z) => V.hy + ((y - V.camY) * V.S * V.zoom) / z;
  V.updateHorizon = function () {
    V.hy = V.H * 0.5 + (230 - C.CAM_H) * V.S * V.zoom + V.tilt * V.S;
  };
  // 画面上での見える範囲（その奥行きでの x 範囲）
  V.xRange = function (z, margin) {
    const k = V.k(z);
    const half = (V.W * 0.5 + (margin || 0)) / k;
    return [V.camX - half, V.camX + half];
  };
  V.layout = function (cssW, cssH) {
    const dprRaw = window.devicePixelRatio || 1;
    const maxPix = 2.6e6 * (V.quality || 1) * (V.quality || 1);
    let dpr = Math.min(dprRaw, 2) * (V.quality || 1);
    if (cssW * cssH * dpr * dpr > maxPix) dpr = Math.sqrt(maxPix / (cssW * cssH));
    V.dpr = dpr;
    V.W = Math.round(cssW * dpr);
    V.H = Math.round(cssH * dpr);
    V.portrait = cssH > cssW * 1.05;
    V.S = Math.min(V.H / 1000, V.W / 660);
  };
})();
