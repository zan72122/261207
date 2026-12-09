'use strict';
// 共通ユーティリティ
(function () {
  const G = (window.G = window.G || {});

  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.rand = (a, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  G.pick = (arr) => arr[(Math.random() * arr.length) | 0];
  G.smooth = (t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  };
  G.sgn = (v) => (v < 0 ? -1 : 1);

  // 再現性のある乱数（背景など静的な絵に使う）
  G.rng = (seed) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // 1次元バリューノイズ（0..1）
  const perm = [];
  {
    const r = G.rng(1234);
    for (let i = 0; i < 512; i++) perm[i] = r();
  }
  G.noise1 = (x) => {
    const i = Math.floor(x);
    const f = x - i;
    const a = perm[i & 511];
    const b = perm[(i + 1) & 511];
    const u = f * f * (3 - 2 * f);
    return a + (b - a) * u;
  };

  // 色
  G.mix = (c1, c2, t) => [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t];
  G.mul = (c, k) => [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)];
  G.rgb = (c, a) =>
    a === undefined
      ? 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'
      : 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';

  // 木の幹の中心線と太さ（背景描画とリスの幹下りで共有）
  G.trunkCX = (side, y) => {
    const yy = Math.min(0, y);
    return side * (660 + yy * 0.055 + 14 * Math.sin(-yy * 0.004));
  };
  G.trunkW = (y) => 60 + 26 * Math.exp(Math.min(0, y) / 520) + 62 * Math.exp(Math.min(0, y) / 36);
})();
