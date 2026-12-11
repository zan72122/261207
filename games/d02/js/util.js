'use strict';
// ---- 共通ヘルパー ----
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const easeOut = t => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
const easeIn = t => { t = clamp(t, 0, 1); return t * t * t; };
const easeOutBack = t => { t = clamp(t, 0, 1); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const rnd = (a, b) => a + Math.random() * (b - a);

function seeded(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rr(x, X, Y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  x.beginPath();
  x.moveTo(X + r, Y);
  x.arcTo(X + w, Y, X + w, Y + h, r);
  x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r);
  x.arcTo(X, Y, X + w, Y, r);
  x.closePath();
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

// 論理サイズ w×h を倍率 k で描いたスプライト
function sprite(w, h, k, fn) {
  const c = makeCanvas(w * k, h * k);
  const x = c.getContext('2d');
  x.scale(k, k);
  fn(x, w, h);
  c.lw = w; c.lh = h;
  return c;
}

function lg(x, x0, y0, x1, y1, stops) {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  for (const s of stops) g.addColorStop(s[0], s[1]);
  return g;
}
function rg(x, cx, cy, r0, r1, stops, fx, fy) {
  const g = x.createRadialGradient(fx === undefined ? cx : fx, fy === undefined ? cy : fy, r0, cx, cy, r1);
  for (const s of stops) g.addColorStop(s[0], s[1]);
  return g;
}

// やわらかい接地影
function shadow(x, cx, cy, rx, ry, a) {
  x.save();
  x.translate(cx, cy);
  x.scale(1, ry / rx);
  x.fillStyle = rg(x, 0, 0, 0, rx, [[0, `rgba(40,30,20,${a})`], [0.6, `rgba(40,30,20,${a * 0.45})`], [1, 'rgba(40,30,20,0)']]);
  x.beginPath(); x.arc(0, 0, rx, 0, TAU); x.fill();
  x.restore();
}

// ヘアライン仕上げ（ステンレス）
function brushed(x, X, Y, w, h, seed, vertical, dark) {
  const R = seeded(seed);
  x.save();
  x.beginPath(); x.rect(X, Y, w, h); x.clip();
  const n = Math.floor((vertical ? w : h) / 1.6);
  x.lineWidth = 0.8;
  for (let i = 0; i < n; i++) {
    const p = (vertical ? X : Y) + R() * (vertical ? w : h);
    const a = R() * 0.07 * (dark ? 0.6 : 1);
    x.strokeStyle = R() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(60,64,70,${a})`;
    x.beginPath();
    if (vertical) { x.moveTo(p, Y + R() * h * 0.3 - 10); x.lineTo(p, Y + h - R() * h * 0.3 + 10); }
    else { x.moveTo(X + R() * w * 0.3 - 10, p); x.lineTo(X + w - R() * w * 0.3 + 10, p); }
    x.stroke();
  }
  x.restore();
}

// 星形（キラキラ用）
function sparkleShape(x, cx, cy, r) {
  x.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 - Math.PI / 2;
    const rr2 = i % 2 === 0 ? r : r * 0.28;
    const px = cx + Math.cos(a) * rr2, py = cy + Math.sin(a) * rr2;
    i ? x.lineTo(px, py) : x.moveTo(px, py);
  }
  x.closePath();
}

function star5(x, cx, cy, r, ir) {
  x.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 - Math.PI / 2;
    const q = i % 2 ? ir : r;
    const px = cx + Math.cos(a) * q, py = cy + Math.sin(a) * q;
    i ? x.lineTo(px, py) : x.moveTo(px, py);
  }
  x.closePath();
}
