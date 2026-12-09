'use strict';
/* 共通の小道具：数学・乱数・ノイズ・色 */

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
const smooth = (t) => t * t * (3 - 2 * t);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeIn = (t) => t * t * t;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
function easeOutBounce(t) {
  const n1 = 7.5625, d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
  if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
  return n1 * (t -= 2.625 / d1) * t + 0.984375;
}
/* 指数減衰で目標へ近づく（フレームレートに依存しない） */
function damp(cur, target, rate, dt) {
  return cur + (target - cur) * (1 - Math.exp(-rate * dt));
}
function rand(a, b) { return a + Math.random() * (b - a); }
function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* なめらかな1次元ノイズ（-1..1） */
function makeNoise(seed) {
  const r = rng(seed);
  const p = new Float32Array(512);
  for (let i = 0; i < 512; i++) p[i] = r() * 2 - 1;
  return function (x) {
    const i = Math.floor(x), f = x - i;
    const a = p[i & 511], b = p[(i + 1) & 511];
    return a + (b - a) * smooth(f);
  };
}
const N1 = makeNoise(11), N2 = makeNoise(23), N3 = makeNoise(37);

/* ばね */
class Spring {
  constructor(v = 0, k = 120, d = 12) { this.v = v; this.vel = 0; this.k = k; this.d = d; this.t = v; }
  update(dt) {
    const a = (this.t - this.v) * this.k - this.vel * this.d;
    this.vel += a * dt;
    this.v += this.vel * dt;
    return this.v;
  }
  kick(v) { this.vel += v; }
}

/* 色 */
function hex(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgba(c, a = 1) {
  return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
}
function mixc(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
/* amt>0で明るく、<0で暗く */
function shade(h, amt, a = 1) {
  const c = typeof h === 'string' ? hex(h) : h;
  const t = amt >= 0 ? [255, 255, 255] : [0, 0, 0];
  return rgba(mixc(c, t, Math.abs(amt)), a);
}

/* 2点間のIK（肘の位置） */
function ik2(sx, sy, tx, ty, l1, l2, bend) {
  let dx = tx - sx, dy = ty - sy;
  let d = Math.hypot(dx, dy);
  const maxD = l1 + l2 - 0.5;
  if (d > maxD) { tx = sx + (dx / d) * maxD; ty = sy + (dy / d) * maxD; d = maxD; }
  if (d < 1) d = 1;
  const a = Math.atan2(ty - sy, tx - sx);
  const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const A = Math.acos(c) * bend;
  return { ex: sx + Math.cos(a + A) * l1, ey: sy + Math.sin(a + A) * l1, hx: tx, hy: ty };
}

/* 折れ線を等間隔に取り直す */
function resample(pts, n) {
  if (pts.length === 0) return [];
  if (pts.length === 1) { const o = []; for (let i = 0; i < n; i++) o.push([pts[0][0], pts[0][1]]); return o; }
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1] || 1;
  const out = [];
  let j = 1;
  for (let i = 0; i < n; i++) {
    const d = (tot * i) / (n - 1);
    while (j < pts.length - 1 && L[j] < d) j++;
    const seg = L[j] - L[j - 1] || 1;
    const t = clamp((d - L[j - 1]) / seg, 0, 1);
    out.push([lerp(pts[j - 1][0], pts[j][0], t), lerp(pts[j - 1][1], pts[j][1], t)]);
  }
  return out;
}
function pathLen(pts) {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return s;
}

/* 布や紙の細かいざらつき（パターン用） */
function makeGrainCanvas(size, seed, strength) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  const r = rng(seed);
  for (let i = 0; i < size * size; i++) {
    const v = r();
    const k = v < 0.5 ? 0 : 255;
    img.data[i * 4] = k; img.data[i * 4 + 1] = k; img.data[i * 4 + 2] = k;
    img.data[i * 4 + 3] = Math.abs(v - 0.5) * 2 * 255 * strength;
  }
  g.putImageData(img, 0, 0);
  return c;
}

/* 角丸四角 */
function rrect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
