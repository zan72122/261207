'use strict';
// ---- 共通の定数と小さな道具 ----
const W = 1200, H = 840;   // 論理座標（iPad横画面 1194x834 にほぼ一致）
const K = 0.55;            // 地面の奥行きのつぶれ具合
const HZ = 300;            // 地面の始まり（地平）
const GY0 = 280;           // 地面キャンバスの上端
const TAU = Math.PI * 2;

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeOut = t => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

function seeded(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash2(x, y) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, o) {
  let s = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < o; i++) { s += a * vnoise(x * f + i * 17.3, y * f + i * 9.1); n += a; a *= 0.5; f *= 2.03; }
  return s / n;
}
function rgba(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a == null ? 1 : a) + ')'; }
function mixC(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); }
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); }
function tri(c, a, b, d, e, f, g) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.lineTo(f, g); c.closePath(); }
// 地面上の距離（奥行きのつぶれを戻して測る）
function gdist(ax, ay, bx, by) { return Math.hypot(ax - bx, (ay - by) / K); }
function gang(ax, ay, bx, by) { return Math.atan2((by - ay) / K, bx - ax); }

// 2次ベジェに沿って地面距離で等間隔の点列をつくる
function bezierWalk(p0, p1, p2, step) {
  const raw = [];
  for (let i = 0; i <= 240; i++) {
    const t = i / 240, u = 1 - t;
    raw.push({ x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y });
  }
  return resample(raw, step);
}
function resample(raw, step) {
  const out = []; let acc = 0; let s = 0;
  out.push({ x: raw[0].x, y: raw[0].y, s: 0, a: gang(raw[0].x, raw[0].y, raw[1].x, raw[1].y) });
  for (let i = 1; i < raw.length; i++) {
    const d = gdist(raw[i - 1].x, raw[i - 1].y, raw[i].x, raw[i].y);
    acc += d; s += d;
    if (acc >= step) {
      acc = 0;
      out.push({ x: raw[i].x, y: raw[i].y, s: s, a: gang(raw[i - 1].x, raw[i - 1].y, raw[i].x, raw[i].y) });
    }
  }
  const L = raw[raw.length - 1];
  out.push({ x: L.x, y: L.y, s: s, a: out[out.length - 1].a });
  return out;
}
// 点列の長さ s の位置
function walkAt(pts, s) {
  if (s <= 0) return pts[0];
  for (let i = 1; i < pts.length; i++) {
    if (pts[i].s >= s) {
      const p = pts[i - 1], q = pts[i], f = (s - p.s) / Math.max(0.001, q.s - p.s);
      return { x: lerp(p.x, q.x, f), y: lerp(p.y, q.y, f), a: q.a, s: s };
    }
  }
  return pts[pts.length - 1];
}
function catmull(pts, seg) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < seg; j++) {
      const t = j / seg, t2 = t * t, t3 = t2 * t;
      out.push({
        x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)
      });
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
