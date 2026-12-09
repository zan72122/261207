'use strict';
// 共通ユーティリティ
const U = (() => {
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeIn = t => t * t * t;
  const easeOutBack = t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const smooth = t => t * t * (3 - 2 * t);
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  function rr(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
  // なめらかな 1 次元ノイズ（ゆらぎ用）
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  function noise1(x, seed = 0) {
    const i = Math.floor(x), f = x - i;
    const a = hash(i + seed * 57.3), b = hash(i + 1 + seed * 57.3);
    return lerp(a, b, smooth(f)) * 2 - 1;
  }
  // 現在の「1単位あたりのピクセル数」— 影のぼかし量をそろえるため
  const G = { PX: 100 };
  function shadow(ctx, blur, ox, oy, color) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur * G.PX;
    ctx.shadowOffsetX = ox * G.PX;
    ctx.shadowOffsetY = oy * G.PX;
  }
  function noShadow(ctx) { ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; }
  function angLerp(a, b, t) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  }
  // 方向
  const SIDES = ['N', 'E', 'S', 'W'];
  const DIR = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  const OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };
  const DOORPT = { N: [0.5, 0], E: [1, 0.5], S: [0.5, 1], W: [0, 0.5] };
  return { clamp, lerp, ease, easeOut, easeIn, easeOutBack, smooth, rng, dist, rr, hsl, noise1, G, shadow, noShadow, angLerp, SIDES, DIR, OPP, DOORPT };
})();

// 部屋の寸法（パネル 1 辺 = 1）
const K = {
  WALL: 0.046,     // 壁の厚み
  DOOR: 0.27,      // 出入口の幅
  BR: 0.034,       // ボールの半径
  TURN: 0.22,      // 家具で曲がるときの半径
  GUT: 0.085,      // コマとコマのすきま
};
