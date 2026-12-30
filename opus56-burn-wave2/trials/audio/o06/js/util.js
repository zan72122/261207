'use strict';
// 小さな数学道具。全ファイル共通のグローバル（クラシックスクリプト）。
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const damp = (a, b, r, dt) => b + (a - b) * Math.exp(-r * dt);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
function RNG(seed) {
  let s = seed >>> 0;
  const f = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (a, b) => a + (b - a) * f();
  f.pick = (a) => a[Math.floor(f() * a.length)];
  return f;
}
// OKLCH → 線形 sRGB。色はすべてここを通し、彩度 C を QUIET.maxChroma で頭打ちにする。
const QUIET = { maxChroma: 0.115 };
function oklch(L, C, h) {
  C = Math.min(C, QUIET.maxChroma);
  const a = C * Math.cos(h * TAU / 360), b = C * Math.sin(h * TAU / 360);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [
    Math.max(0, 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    Math.max(0, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    Math.max(0, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)];
}
// 値ノイズ（CPU 側：地形用）
function hash2(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy) * 2 - 1;
}
// 列優先 4x4
const M4 = {
  mul(o, a, b) {
    for (let c = 0; c < 4; c++) {
      const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
      for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b0 + a[4 + r] * b1 + a[8 + r] * b2 + a[12 + r] * b3;
    }
    return o;
  },
  persp(tx, ty, n, f) { // tx,ty = 半画角の tan
    const o = new Float32Array(16);
    o[0] = 1 / tx; o[5] = 1 / ty; o[10] = -(f + n) / (f - n); o[11] = -1; o[14] = -2 * f * n / (f - n); return o;
  },
  // T(t+p) · Ry · Rx · Rz · S · T(-p)
  about(px, py, pz, rx, ry, rz, sx = 1, sy = 1, sz = 1, tx = 0, ty = 0, tz = 0) {
    const cx = Math.cos(rx), Sx = Math.sin(rx), cy = Math.cos(ry), Sy = Math.sin(ry), cz = Math.cos(rz), Sz = Math.sin(rz);
    const o = new Float32Array(16);
    o[0] = (cy * cz + Sy * Sx * Sz) * sx; o[1] = cx * Sz * sx; o[2] = (-Sy * cz + cy * Sx * Sz) * sx;
    o[4] = (-cy * Sz + Sy * Sx * cz) * sy; o[5] = cx * cz * sy; o[6] = (Sy * Sz + cy * Sx * cz) * sy;
    o[8] = Sy * cx * sz; o[9] = -Sx * sz; o[10] = cy * cx * sz;
    o[12] = px + tx - (o[0] * px + o[4] * py + o[8] * pz);
    o[13] = py + ty - (o[1] * px + o[5] * py + o[9] * pz);
    o[14] = pz + tz - (o[2] * px + o[6] * py + o[10] * pz);
    o[15] = 1; return o;
  },
  pt(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; }
};
