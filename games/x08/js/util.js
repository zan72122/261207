'use strict';
// ---- 小さな道具箱 ----
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const damp = (a, b, lambda, dt) => b + (a - b) * Math.exp(-lambda * dt);
const smooth = t => t * t * (3 - 2 * t);
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 1次元のなめらかなノイズ（-1..1）
function noise1(x, seed) {
  seed = seed || 0;
  const i = Math.floor(x), f = x - i;
  const h = n => { const s = Math.sin((n + seed * 57.13) * 127.1 + seed * 11.7) * 43758.5453; return s - Math.floor(s); };
  const u = f * f * (3 - 2 * f);
  return lerp(h(i), h(i + 1), u) * 2 - 1;
}

// ばね（半陰的オイラー）。o[key] と o[key+'V'] を使う
function spring(o, key, target, k, c, dt) {
  const vk = key + 'V';
  const v = (o[vk] || 0) + ((target - o[key]) * k - (o[vk] || 0) * c) * dt;
  o[vk] = v;
  o[key] += v * dt;
}

function ellipsePath(ctx, x, y, rx, ry, rot) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU);
}

// 左上からの光で立体感のある楕円
function shadedEllipse(ctx, x, y, rx, ry, rot, cols, lx, ly) {
  lx = lx === undefined ? -0.38 : lx; ly = ly === undefined ? -0.5 : ly;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot || 0);
  ctx.scale(1, Math.max(0.01, ry) / Math.max(0.01, rx));
  const g = ctx.createRadialGradient(rx * lx, rx * ly, rx * 0.04, 0, 0, rx * 1.04);
  if (cols.length === 3) {
    g.addColorStop(0, cols[0]); g.addColorStop(0.58, cols[1]); g.addColorStop(1, cols[2]);
  } else {
    for (let i = 0; i < cols.length; i++) g.addColorStop(i / (cols.length - 1), cols[i]);
  }
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, Math.max(0.01, rx), 0, TAU); ctx.fill();
  ctx.restore();
}

// 先細りの手足（始点と終点に丸）
function limb(ctx, x0, y0, x1, y1, w0, w1, col) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2);
  ctx.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2);
  ctx.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2);
  ctx.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x0, y0, w0 / 2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(x1, y1, w1 / 2, 0, TAU); ctx.fill();
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  return c;
}
