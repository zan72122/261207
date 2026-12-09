'use strict';
/* ---------- 基本の道具 ---------- */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const R = (a, b) => a + (b - a) * Math.random();

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- 色 ----------
   c = 色の量（0 = 白くかすんだ無彩色、1 = 本来の色） */
function paleOf(rgb) {
  const l = 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2];
  const p = 182 + l * 0.27;
  return [p - 3, p - 1, p + 2];
}
function tint(rgb, c) {
  if (c >= 1) return rgb;
  const p = paleOf(rgb);
  return [p[0] + (rgb[0] - p[0]) * c, p[1] + (rgb[1] - p[1]) * c, p[2] + (rgb[2] - p[2]) * c];
}
function css(rgb, a) {
  const r = clamp(rgb[0] | 0, 0, 255), g = clamp(rgb[1] | 0, 0, 255), b = clamp(rgb[2] | 0, 0, 255);
  return a === undefined || a >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a < 0 ? 0 : a})`;
}
function tc(rgb, c, a) { return css(tint(rgb, c), a); }
function mixc(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function mul(rgb, k) { return [rgb[0] * k, rgb[1] * k, rgb[2] * k]; }

/* ---------- 世界の寸法（cm） ----------
   x: 左右, y: 上（テーブル面 = 0）, z: 奥 */
const TABLE = { x0: -62, x1: 62, z0: 0, z1: 168 };
const WALL_Z = 410;
const FLOOR_Y = -72;
const WIN = { x0: -78, x1: 78, y0: 22, y1: 178 };

/* ---------- カメラ（透視投影） ---------- */
const cam = { x: 0, y: 66, z: -30, pitch: 0.55, F: 800, cx: 0, cy: 0, cp: 1, sp: 0 };

function proj(x, y, z) {
  const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
  let zc = -dy * cam.sp + dz * cam.cp;
  if (zc < 1) zc = 1;
  const yc = dy * cam.cp + dz * cam.sp;
  const k = cam.F / zc;
  return { x: cam.cx + dx * k, y: cam.cy - yc * k, s: k, d: zc };
}
function depthOf(x, y, z) {
  return -(y - cam.y) * cam.sp + (z - cam.z) * cam.cp;
}
// 画面上の点 → 高さ h の水平面上の点
function unproj(sx, sy, h) {
  const xc = (sx - cam.cx) / cam.F, yn = -(sy - cam.cy) / cam.F;
  const dx = xc, dy = yn * cam.cp - cam.sp, dz = yn * cam.sp + cam.cp;
  if (dy > -1e-4) return null;
  const t = (h - cam.y) / dy;
  return { x: cam.x + dx * t, y: h, z: cam.z + dz * t };
}

function fitCamera(W, H) {
  cam.cx = W / 2; cam.cy = H / 2;
  const portrait = H > W * 1.05;
  // 手前（箱の足元）を画面下へ、奥の壁（窓の上の方）を画面上へ
  const want = (yA, yB, zA) => {
    let best = null;
    for (let p = 0.12; p < 1.25; p += 0.002) {
      cam.pitch = p; cam.cp = Math.cos(p); cam.sp = Math.sin(p);
      const a = (() => { const dy = 0 - cam.y, dz = zA - cam.z; return (dy * cam.cp + dz * cam.sp) / (-dy * cam.sp + dz * cam.cp); })();
      const b = (() => { const dy = yB - cam.y, dz = WALL_Z - cam.z; return (dy * cam.cp + dz * cam.sp) / (-dy * cam.sp + dz * cam.cp); })();
      const target = (0.5 - 0.975) / (0.5 - 0.02);
      const err = Math.abs(a / b - target);
      if (!best || err < best.err) best = { err, p, a };
    }
    cam.pitch = best.p; cam.cp = Math.cos(best.p); cam.sp = Math.sin(best.p);
    cam.F = (0.5 - 0.975) * H / best.a;
  };
  cam.x = 0; cam.y = portrait ? 104 : 92; cam.z = portrait ? -56 : -36;
  for (let i = 0; i < 40; i++) {
    want(0, portrait ? 150 : 112, 4);
    // 箱が画面幅に収まるように
    const l = proj(-16, 0, 6), r = proj(16, 0, 6);
    if (r.x - l.x < W * (portrait ? 0.62 : 0.36)) break;
    cam.z -= 6; cam.y += 3;
  }
}

/* 水平な面（テーブル上）にものを平らに描くためのアフィン変換 */
function flatAt(ctx, x, z, rot, y) {
  y = y || 0;
  const c = Math.cos(rot), s = Math.sin(rot);
  const p0 = proj(x, y, z), pu = proj(x + c, y, z + s), pv = proj(x - s, y, z + c);
  ctx.setTransform(pu.x - p0.x, pu.y - p0.y, pv.x - p0.x, pv.y - p0.y, p0.x, p0.y);
}

/* 水平面上の楕円（円を投影したもの）の近似 */
function groundEllipse(x, z, r, y) {
  y = y || 0;
  const p = proj(x, y, z);
  const a = proj(x + r, y, z), f = proj(x, y, z + r), n = proj(x, y, z - r);
  return { x: p.x, y: (f.y + n.y) / 2, rx: Math.abs(a.x - p.x), ry: Math.max(0.5, Math.abs(n.y - f.y) / 2) };
}
function fillSoftEllipse(ctx, e, rgbInner, aInner, stops) {
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.scale(1, e.ry / e.rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, e.rx);
  g.addColorStop(0, css(rgbInner, aInner));
  if (stops) for (const s of stops) g.addColorStop(s[0], css(rgbInner, aInner * s[1]));
  g.addColorStop(1, css(rgbInner, 0));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, e.rx, 0, TAU); ctx.fill();
  ctx.restore();
}

function polyPath(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
}
