// 場面3 おつきさまと 星の海 — 旅の終点。眠る大きな金の月、星雲の海、輪のある惑星、はるか下に青い地球
// 絵は全て Canvas2D のコード。光は月(MX,MY)から来る：雲の一つ一つのふくらみは月の側だけ明るい
import { ok, okrgb, oklin } from '../color.js';

const TAU = Math.PI * 2, MX = 985, MY = 345;           // 月のおおよその位置（光源・背景座標）
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const mix = (p, q, k) => { let d = q[2] - p[2]; if (d > 180) d -= 360; if (d < -180) d += 360; return [lerp(p[0], q[0], k), lerp(p[1], q[1], k), p[2] + d * k]; };
const col = (p, a = 1) => ok(p[0], p[1], p[2], a);
function puff(g, x, y, r, c, a, sy = 1, rot = 0) {     // 柔らかいひとかたまり（ぼかしの代わり）
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(1, sy);
  const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, col(c, a)); q.addColorStop(.35, col(c, a * .72)); q.addColorStop(.7, col(c, a * .22)); q.addColorStop(1, col(c, 0));
  g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
}
function grain(g, w, h, R, amt = 1, op = 'source-atop') { // 印刷の紙目。暗い青紫と淡い桃色の細かな粒
  const n = 192, t = mk(n, n), q = t.getContext('2d'), im = q.createImageData(n, n), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const v = R(), l = v > .5; d[i] = l ? 255 : 46; d[i + 1] = l ? 232 : 24; d[i + 2] = l ? 214 : 92; d[i + 3] = Math.abs(v - .5) * 34 * amt; }
  q.putImageData(im, 0, 0); g.save(); g.globalCompositeOperation = op; g.fillStyle = g.createPattern(t, 'repeat'); g.scale(1.5, 1.5); g.fillRect(0, 0, w / 1.5, h / 1.5); g.restore();
}
function dot(g, x, y, r, c, a) { g.fillStyle = col(c, a); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function sparkle(g, x, y, r, c, a, w = .13) {          // 四つの光の足をもつ星
  puff(g, x, y, r * .62, c, a * .5); g.fillStyle = col(c, a); g.beginPath();
  for (let i = 0; i < 4; i++) { const t = i * TAU / 4 - TAU / 4, l = i % 2 ? r * .74 : r, l2 = i % 2 ? r : r * .74, u = t + TAU / 8; if (!i) g.moveTo(x + Math.cos(t) * l, y + Math.sin(t) * l); g.quadraticCurveTo(x + Math.cos(u) * r * w, y + Math.sin(u) * r * w, x + Math.cos(t + TAU / 4) * l2, y + Math.sin(t + TAU / 4) * l2); }
  g.fill(); dot(g, x, y, r * .15, [.98, .03, 95], a);
}
// ---- 雲の土手：稜線に沿ってふくらみを並べ、奥(上)から手前(下)へ塗り重ねる。月に向いた側が明るい
function bank(g, crest, pal, R, o) {                   // crest=[[x,y]...] pal={lit,mid,base,deep,rim}
  const { rad = 60, rows = 4, step = .62, drop = .8, near = pal.lit, rim = .5 } = o, L = [];
  const at = x => { let i = 0; while (i < crest.length - 2 && crest[i + 1][0] < x) i++; const a = crest[i], b = crest[i + 1], k = clamp((x - a[0]) / (b[0] - a[0])), s = k * k * (3 - 2 * k); return lerp(a[1], b[1], s); };
  const x0 = crest[0][0], x1 = crest[crest.length - 1][0];
  g.fillStyle = col(pal.deep); g.beginPath(); g.moveTo(x0, 1300); for (let x = x0; x <= x1; x += 20) g.lineTo(x, at(x) + rad * .5); g.lineTo(x1, 1300); g.fill();
  for (let j = 0; j < rows; j++) for (let x = x0 - rad * R(); x < x1 + rad; x += rad * step * (1 + j * .35) * (.7 + R() * .7)) {
    const r = rad * (.55 + R() * .75) * (1 + j * .32); L.push([x, at(x) + r * .45 + j * rad * drop + (R() - .5) * rad * .3, r, j / rows]);
  }
  for (let x = x0; x < x1; x += rad * (.35 + R() * .6)) { const r = rad * (.22 + R() * .34); L.push([x, at(x) + r * .3 + (R() - .3) * rad * 1.1, r, R() * .3]); } // 小さなふくらみ
  L.sort((a, b) => (a[1] - a[2] * .3) - (b[1] - b[2] * .3));
  for (const [x, y, r, d] of L) {
    if (y - r > 1100) continue;
    let dx = MX - x, dy = MY - y; const D = Math.hypot(dx, dy) || 1; dx /= D; dy /= D; dy = dy * .7 - .45; const near_ = clamp(1 - D / 900) * (1 - d * .7), lit = mix(pal.lit, near, near_), k = d * .7, al = 1 - d * .55;
    const q = g.createRadialGradient(x + dx * r * .60, y + dy * r * .60, r * .04, x + dx * r * .25, y + dy * r * .25, r * 1.25); // 光の側はくっきり、影の側は溶けて下の雲へ
    q.addColorStop(0, col(mix(lit, pal.base, k), al)); q.addColorStop(.26, col(mix(mix(lit, pal.mid, .42), pal.base, k), al)); q.addColorStop(.58, col(mix(pal.mid, pal.base, .30 + k * .7), al)); q.addColorStop(.80, col(mix(pal.base, pal.deep, .35 + k * .6), al * .62)); q.addColorStop(1, col(mix(pal.base, pal.deep, .6 + k * .4), 0));
    g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    if (rim && d < .6) { const a = Math.atan2(dy, dx); g.lineCap = 'round'; for (let i = 0; i < 2; i++) { g.strokeStyle = col(mix(pal.rim, near, near_), rim * (1 - d) * (i ? .8 : .28)); g.lineWidth = i ? r * .022 + .6 : r * .075; g.beginPath(); g.arc(x, y, r * (i ? .985 : .955), a - .75, a + .75); g.stroke(); } }
  }
}
// ---- 球の陰影（惑星に共通）：月明かりの側、暗い側、縁の光
function shade(g, c, r, a, shadow = [.24, .13, 292], rimC = [.93, .07, 80], back = [.72, .13, 200]) {
  const lx = Math.cos(a), ly = Math.sin(a), S = c * 2; g.save(); g.globalCompositeOperation = 'source-atop';
  let q = g.createRadialGradient(c + lx * r * .55, c + ly * r * .55, r * .3, c + lx * r * .35, c + ly * r * .35, r * 1.42);
  q.addColorStop(0, col(shadow, 0)); q.addColorStop(.38, col(shadow, .06)); q.addColorStop(.62, col(shadow, .36)); q.addColorStop(.85, col(shadow, .72)); q.addColorStop(1, col(shadow, .85)); g.fillStyle = q; g.fillRect(0, 0, S, S);
  puff(g, c + lx * r * .5, c + ly * r * .5, r * .62, rimC, .5);
  q = g.createRadialGradient(c - lx * r * .1, c - ly * r * .1, r * .9, c - lx * r * .1, c - ly * r * .1, r * 1.1); q.addColorStop(0, col(rimC, 0)); q.addColorStop(1, col(rimC, .85)); g.fillStyle = q; g.fillRect(0, 0, S, S);
  q = g.createRadialGradient(c + lx * r * .09, c + ly * r * .09, r * .93, c + lx * r * .09, c + ly * r * .09, r * 1.1); q.addColorStop(0, col(back, 0)); q.addColorStop(1, col(back, .75)); g.fillStyle = q; g.fillRect(0, 0, S, S); g.restore();
}
// 傾いた球の帯模様。bands=[[緯度の始まり -1..1, 色]...] を北から南へ重ねる
function bandsOn(g, c, r, bands, tilt, rot, R, wob = .02) {
  g.save(); g.translate(c, c); g.rotate(rot);
  for (const [lat, cc] of bands) { const p = R() * 9, f = 2 + R() * 3, z = Math.sqrt(Math.max(0, 1 - lat * lat)); g.fillStyle = col(cc); g.beginPath(); g.moveTo(-r * 1.3, r * 1.3); g.lineTo(-r * 1.3, lat * r * Math.cos(tilt));
    for (let i = 0; i <= 40; i++) { const t = Math.PI - i / 40 * Math.PI; g.lineTo(Math.cos(t) * z * r * 1.02, (lat * Math.cos(tilt) + Math.sin(t) * z * Math.sin(tilt) + Math.sin(i * .16 * f + p) * wob) * r); } g.lineTo(r * 1.3, lat * r * Math.cos(tilt)); g.lineTo(r * 1.3, r * 1.3); g.fill(); }
  g.restore();
}
function planet(size, R, base, paint, a, sh) { const m = mk(size, size), g = m.getContext('2d'), c = size / 2, r = c - 3; dot(g, c, c, r, base, 1); g.globalCompositeOperation = 'source-atop'; paint(g, c, r); g.globalCompositeOperation = 'source-over'; shade(g, c, r, a, sh); grain(g, size, size, R, 1); return m; }

// ======== お月さま ========
function moon(R) {
  const S = 1024, c = 512, r = 496, m = mk(S, S), g = m.getContext('2d'), la = -2.25, lx = Math.cos(la), ly = Math.sin(la);
  let q = g.createRadialGradient(c + lx * r * .45, c + ly * r * .45, r * .1, c, c, r); q.addColorStop(0, ok(.975, .055, 98)); q.addColorStop(.4, ok(.945, .092, 92)); q.addColorStop(.75, ok(.90, .118, 84)); q.addColorStop(1, ok(.85, .125, 74));
  g.fillStyle = q; g.beginPath(); g.arc(c, c, r, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-atop';
  // 月の海：桃色がかった蜂蜜色の大きなしみを、柔らかなかたまりの重なりで
  const sea = [[-.38, -.62, .30], [-.10, -.80, .22], [.30, -.66, .26], [.62, -.38, .28], [.74, .06, .24], [-.74, -.14, .24], [-.62, .42, .30], [.42, .62, .34], [-.10, .82, .28]];
  for (const [x, y, s] of sea) for (let i = 0; i < 6; i++) puff(g, c + (x + (R() - .5) * s) * r, c + (y + (R() - .5) * s) * r, s * r * (.5 + R() * .6), [.80 + R() * .05, .125, 54 + R() * 22], .40, .8 + R() * .4, R() * 3);
  // 筆あと：球の丸みに沿う短いひと塗り
  g.lineCap = 'round';
  for (let i = 0; i < 420; i++) { const t = R() * TAU, d = .34 + Math.sqrt(R()) * .63, l = .05 + R() * .10; g.strokeStyle = R() < .55 ? ok(.985, .045, 98, .10 + R() * .10) : ok(.80, .125, 62, .05 + R() * .07); g.lineWidth = 5 + R() * 20; g.beginPath(); g.arc(c, c, d * r, t, t + l / Math.max(.25, d)); g.stroke(); }
  // クレーター：内側は月明かりの反対側の壁が明るく、縁はふっくら盛り上がる
  const cr = [[-.50, -.50, .165], [.10, -.70, .115], [.50, -.50, .135], [.77, -.12, .115], [-.80, -.06, .10], [-.18, -.50, .058], [.30, -.40, .05], [-.30, -.80, .07], [.36, -.82, .06], [.70, -.40, .045], [-.68, -.28, .045], [-.62, .40, .15], [.60, .38, .10], [.24, .66, .16], [-.22, .70, .09], [-.42, .72, .05], [.84, .20, .05], [-.40, .52, .045], [.50, .62, .05], [.02, .88, .08], [-.84, .20, .05]];
  for (const [x, y, s] of cr) {
    const d = Math.hypot(x, y), an = Math.atan2(y, x), sq = Math.max(.42, Math.sqrt(1 - d * d * .92)), X = c + x * r, Y = c + y * r, rr = s * r;
    const el = (k, ox = 0, oy = 0) => { g.save(); g.translate(X + ox, Y + oy); g.rotate(an); g.scale(sq, 1); g.beginPath(); g.arc(0, 0, rr * k, 0, TAU); g.restore(); };
    const lin = (a, b, ka, kb) => { const w = g.createLinearGradient(X + lx * rr, Y + ly * rr, X - lx * rr, Y - ly * rr); w.addColorStop(0, col(a, ka)); w.addColorStop(1, col(b, kb)); return w; };
    for (let i = 3; i >= 0; i--) { el(1.14 + i * .07); g.fillStyle = lin([.985, .05, 98], [.70, .13, 45], .26, .17); g.fill(); } // 盛り上がった縁
    for (let i = 0; i < 5; i++) { el(1.02 - i * .045, -lx * rr * i * .025, -ly * rr * i * .025); g.fillStyle = lin([.62, .14, 42], [.95, .085, 90], .36, .32); g.fill(); } // くぼみ
    el(.70, -lx * rr * .10, -ly * rr * .10); g.fillStyle = lin([.80, .125, 66], [.95, .085, 92], .55, .65); g.fill();
    g.lineWidth = Math.max(2, rr * .07); g.strokeStyle = lin([.99, .04, 98], [.99, .04, 98], .0, .85); el(1.0); g.stroke(); // 奥の壁に当たる光
    g.lineWidth = rr * .12; g.strokeStyle = lin([.99, .04, 98], [.99, .04, 98], .42, 0); el(1.17); g.stroke();
  }
  // 丸みの陰：右下へ、桃 → すみれ
  g.globalCompositeOperation = 'multiply'; q = g.createRadialGradient(c + lx * r * .42, c + ly * r * .42, r * .55, c + lx * r * .30, c + ly * r * .30, r * 1.42); q.addColorStop(0, ok(.99, .015, 90, 0)); q.addColorStop(.40, ok(.93, .06, 60, .5)); q.addColorStop(.68, ok(.82, .11, 25, .85)); q.addColorStop(1, ok(.58, .16, 335, 1));
  g.fillStyle = q; g.beginPath(); g.arc(c, c, r, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-atop';
  // ---- 眠る顔（満杯の山に隠れないよう、やや上に）
  const fy = c - r * .10, ey = fy - r * .06, ex = r * .235, ink = [.44, .105, 28];
  for (const s of [-1, 1]) {
    puff(g, c + s * r * .37, fy + r * .115, r * .17, [.76, .165, 18], .72, .78); puff(g, c + s * ex, ey - r * .03, r * .15, [.90, .10, 60], .55, .7);
    const E = (w, a, cc) => { g.strokeStyle = col(cc, a); g.lineWidth = w; g.beginPath(); g.moveTo(c + s * ex - r * .098, ey - r * .008); g.quadraticCurveTo(c + s * ex, ey + r * .105, c + s * ex + r * .098, ey - r * .008); g.stroke(); };
    E(30, .10, [.66, .14, 35]); E(17, 1, ink); g.lineWidth = 11; g.strokeStyle = col(ink);
    for (const [k, l] of [[.62, .055], [1, .05]]) { const px = c + s * (ex + r * .098 * k), py = ey + (k === 1 ? -r * .004 : r * .036); g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + s * r * l * .5, py + r * l * .35, px + s * r * l, py + r * l * .35); g.stroke(); }
    for (let i = 0; i < 2; i++) puff(g, c + s * r * .37 - 26 + i * 44, fy + r * .085, 13, [.98, .03, 60], .55);
  }
  g.strokeStyle = col(ink); g.lineWidth = 15; g.beginPath(); g.moveTo(c - r * .068, fy + r * .125); g.quadraticCurveTo(c, fy + r * .205, c + r * .068, fy + r * .125); g.stroke();
  puff(g, c, fy + r * .245, r * .09, [.76, .14, 40], .25, .4);
  // 縁の光：左上はクリーム、右下は星雲の照り返し
  q = g.createRadialGradient(c - lx * r * .07, c - ly * r * .07, r * .93, c - lx * r * .07, c - ly * r * .07, r * 1.07); q.addColorStop(0, ok(.99, .035, 100, 0)); q.addColorStop(1, ok(.99, .035, 100, .95)); g.fillStyle = q; g.fillRect(0, 0, S, S);
  q = g.createRadialGradient(c + lx * r * .06, c + ly * r * .06, r * .94, c + lx * r * .06, c + ly * r * .06, r * 1.06); q.addColorStop(0, ok(.86, .13, 350, 0)); q.addColorStop(1, ok(.88, .12, 345, .9)); g.fillStyle = q; g.fillRect(0, 0, S, S);
  grain(g, S, S, R, .8); return m;
}
function halo() {                                      // 月の暈（かさ）。虹のにじむ輪＋数珠のような光の粒
  const S = 512, c = 256, m = mk(S, S), g = m.getContext('2d'), q = g.createRadialGradient(c, c, 0, c, c, 252);
  for (const [k, L, C, H, a] of [[0, .8, .1, 60, 0], [.70, .8, .12, 40, 0], [.775, .80, .14, 40, .30], [.81, .92, .09, 88, .62], [.84, .88, .10, 150, .36], [.875, .80, .10, 215, .26], [.93, .74, .12, 300, .12], [1, .7, .12, 320, 0]]) q.addColorStop(k, ok(L, C, H, a));
  g.fillStyle = q; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 36; i++) { const t = i / 36 * TAU, k = i % 3 ? .5 : 1, d = 206 + (i % 3 ? 0 : 1); puff(g, c + Math.cos(t) * d, c + Math.sin(t) * d, 9 * k + 4, [.97, .05, 95], .72 * k); }
  return m;
}
function gem(R, hue, n) {                              // 宝石のような丸い石
  const S = 176, c = S / 2, m = mk(S, S), g = m.getContext('2d'), P = [], I = [];
  for (let i = 0; i < n; i++) { const t = (i + (R() - .5) * .35) / n * TAU, d = c * (.80 + R() * .12); P.push([c + Math.cos(t) * d, c + Math.sin(t) * d]); I.push([c + Math.cos(t + .2) * d * .5 - 5, c + Math.sin(t + .2) * d * .5 - 6]); }
  g.beginPath(); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], z = P[(i + n - 1) % n]; if (!i) g.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); g.fillStyle = ok(.62, .16, hue); g.fill(); g.globalCompositeOperation = 'source-atop';
  const F = (v, cc) => { g.fillStyle = col(cc); g.strokeStyle = col(cc); g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); v.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); g.stroke(); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, mid = Math.atan2(P[i][1] + P[j][1] - S, P[i][0] + P[j][0] - S), l = Math.cos(mid + 2.2) * .5 + .5, far = p => [c + (p[0] - c) * 1.3, c + (p[1] - c) * 1.3]; F([far(P[i]), far(P[j]), I[j], I[i]], mix([.46, .16, hue + 14], [.86, .11, hue - 14], l)); F([I[i], I[j], P[j]], mix([.54, .17, hue + 8], [.90, .09, hue - 18], clamp(l * 1.05))); }
  F(I, [.88, .09, hue - 8]); puff(g, c - 10, c - 14, 34, [.98, .035, 90], .85); puff(g, c + 26, c + 32, 46, [.80, .13, hue + 50], .5);
  g.lineCap = 'round'; g.strokeStyle = ok(.98, .03, 90, .85); g.lineWidth = 6; g.beginPath(); g.arc(c, c, c * .72, -2.75, -2.0); g.stroke(); g.beginPath(); g.arc(c, c, c * .72, -1.85, -1.78); g.stroke(); return m;
}
function ringFull(R) {                                 // 惑星の輪。奥はだんだん暗く、惑星に隠れる所だけ抜いてある（1枚で前後が成り立ち、継ぎ目が出ない）
  const w = 512, h = 208, cy = 104, m = mk(w, h), g = m.getContext('2d'), k = .37; g.save(); g.translate(256, cy); g.scale(1, k);
  const B = [[246, 233, [.80, .12, 330]], [233, 212, [.90, .08, 60]], [211, 203, [.72, .13, 300]], [199, 176, [.86, .09, 190]], [176, 162, [.78, .12, 220]], [158, 148, [.90, .09, 85]]];
  const sw = (cc, v, r, lw) => { const q = g.createLinearGradient(-250, 0, 250, 0); q.addColorStop(0, col([cc[0] - .16, cc[1] + .02, cc[2] + 12])); q.addColorStop(.4, col([cc[0] + v, cc[1], cc[2]])); q.addColorStop(.74, col([Math.min(.98, cc[0] + .08 + v), cc[1] * .8, cc[2] - 8])); q.addColorStop(1, col([cc[0] - .04, cc[1], cc[2]])); g.strokeStyle = q; g.lineWidth = lw; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
  for (const [o, i, cc] of B) { sw(cc, 0, (o + i) / 2, o - i); for (let r = o - 4; r > i + 3; r -= 6) sw(cc, (R() - .5) * .10, r, 3.4); }
  g.restore(); g.globalCompositeOperation = 'source-atop'; let q = g.createLinearGradient(0, cy - 92, 0, cy + 60); q.addColorStop(0, ok(.30, .14, 290, .72)); q.addColorStop(.45, ok(.32, .14, 295, .46)); q.addColorStop(.75, ok(.35, .14, 300, .12)); q.addColorStop(1, ok(.35, .14, 300, 0)); g.fillStyle = q; g.fillRect(0, 0, w, h);
  puff(g, 150, cy - 44, 110, [.24, .13, 288], .75, .42, .1); grain(g, w, h, R, .8);
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = ok(.3, .1, 280); g.beginPath(); g.arc(256, cy, 114.5, Math.PI, TAU); g.lineTo(256 + 114.5, cy); g.fill(); return m;
}
function drift(R, pal, near) {                         // 流れる星雲のひとひら（端は溶けて消える）
  const w = 512, h = 288, m = mk(w, h), g = m.getContext('2d');
  for (let i = 0; i < 46; i++) { const u = R(), x = 60 + u * 392, e = Math.sin(u * Math.PI), y = h * .56 - e * 40 * R() + (R() - .5) * 60, r = 26 + e * 62 * (.4 + R() * .6); puff(g, x, y, r, i % 3 ? pal.base : pal.mid, .42, .8); }
  for (let i = 0; i < 26; i++) { const u = R(), x = 80 + u * 352, e = Math.sin(u * Math.PI), y = h * .50 - e * 52 + R() * 40, r = 14 + e * 38 * R(); puff(g, x, y, r, i % 2 ? pal.lit : near, .40, .85); }
  return m;
}

// ======== 遠くから手前へ ========
const PLUM = { lit: [.80, .15, 345], mid: [.62, .18, 330], base: [.46, .17, 312], deep: [.33, .14, 296], rim: [.92, .09, 20] };
const ROSE = { lit: [.86, .13, 15], mid: [.71, .175, 352], base: [.55, .18, 330], deep: [.40, .16, 312], rim: [.96, .07, 60] };
const TEAL = { lit: [.86, .11, 185], mid: [.68, .125, 205], base: [.49, .125, 240], deep: [.34, .13, 275], rim: [.95, .07, 160] };
const NAVY = { lit: [.62, .16, 285], mid: [.48, .17, 288], base: [.38, .16, 287], deep: [.29, .13, 284], rim: [.78, .12, 310] };
const GOLD = [.94, .095, 78];
// 星座：うさぎ／ハート（線で結ぶ点の列）
const RABBIT = [[0, 66], [-34, 56], [-52, 28], [-48, -2], [-28, -20], [-40, -58], [-34, -92], [-18, -88], [-10, -54], [-8, -26], [8, -26], [10, -54], [18, -88], [34, -92], [40, -58], [28, -20], [48, -2], [52, 28], [34, 56], [0, 66]], RX = 612, RY = 168;
const HEART = [[0, 40], [-40, 2], [-36, -30], [-14, -36], [0, -16], [16, -36], [38, -28], [40, 4], [0, 40]], HX = 1262, HY = 122;

// 星雲：ねじれた雲のむらに、月の側から光を当てた厚塗り（高さ → 色と陰影）
function nebula(R, w, h) {
  const m = mk(w, h), g = m.getContext('2d'), im = g.createImageData(w, h), D = im.data, N = 64, T = new Float32Array(N * N); for (let i = 0; i < N * N; i++) T[i] = R();
  const no = (x, y) => { const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = X & 63, b = (X + 1) & 63, c = (Y & 63) * N, d = ((Y + 1) & 63) * N; return lerp(lerp(T[a + c], T[b + c], u), lerp(T[a + d], T[b + d], u), v); };
  const f = (x, y) => no(x, y) * .5 + no(x * 2.1 + 9, y * 2.1 + 3) * .27 + no(x * 4.3 + 5, y * 4.3 + 17) * .15 + no(x * 8.9 + 1, y * 8.9 + 7) * .08;
  const H = new Float32Array(w * h), Z = new Float32Array(w * h), k = 6 / w;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x * k, Y = y * k * 1.25 + X * .35, a = no(X * 1.1 + 3, Y * 1.1 + 8), b = no(X * 1.1 + 21, Y * 1.1 + 1); H[y * w + x] = f(X * 1.15 + a * 1.05, Y * 1.15 + b * 1.05); Z[y * w + x] = a; }
  const ramp = cs => { const o = []; for (let i = 0; i < 64; i++) { const v = i / 63 * (cs.length - 1), j = Math.min(cs.length - 2, v | 0), c = okrgb(...mix(cs[j], cs[j + 1], v - j)); o.push(c[0] * 255, c[1] * 255, c[2] * 255); } return o; };
  const A = ramp([[.27, .13, 284], [.40, .18, 308], [.52, .19, 328], [.64, .18, 346], [.76, .14, 15]]), B = ramp([[.25, .12, 280], [.36, .15, 268], [.46, .14, 246], [.58, .13, 218], [.74, .11, 190]]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, v = H[i], sx = MX / 1600 * w - x, sy = MY / 1200 * h - y, d = Math.hypot(sx, sy) + 1, gx = H[y * w + Math.min(w - 1, x + 5)] - H[y * w + Math.max(0, x - 5)], gy = H[Math.min(h - 1, y + 5) * w + x] - H[Math.max(0, y - 5) * w + x];
    const near = clamp(1 - d / (w * .62)), e = -(gx * sx + gy * sy) / d, q = clamp((v - .32) * 1.55 + e * 1.35 + near * .10), j = (q * 63 | 0) * 3, u = clamp((Math.abs(x / w - .55) - .20) * 3.2 + (Z[i] - .5) * 1.5 - near * .8), o = i * 4;
    D[o] = lerp(A[j], B[j], u); D[o + 1] = lerp(A[j + 1], B[j + 1], u); D[o + 2] = lerp(A[j + 2], B[j + 2], u); D[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); return m;
}
function sky(R) {
  const w = 1600, h = 1200, m = mk(w, h), g = m.getContext('2d'), s = mk(400, 300), k = s.getContext('2d'); k.scale(.25, .25);
  let q = k.createLinearGradient(0, 0, 200, 1200); q.addColorStop(0, ok(.27, .135, 280)); q.addColorStop(.3, ok(.36, .165, 296)); q.addColorStop(.55, ok(.43, .17, 318)); q.addColorStop(.8, ok(.36, .15, 300)); q.addColorStop(1, ok(.27, .13, 275)); k.fillStyle = q; k.fillRect(0, 0, w, h);
  const field = (n, x, y, sx, sy, r0, r1, cs, a) => { for (let i = 0; i < n; i++) { const u = (R() + R() - 1), v = (R() + R() - 1); puff(k, x + u * sx, y + v * sy, lerp(r0, r1, R()), cs[(R() * cs.length) | 0], a * (.6 + R() * .7), .55 + R() * .4, R() * 3); } };
  field(18, 180, 120, 420, 220, 120, 300, [[.55, .13, 215], [.62, .12, 195], [.45, .15, 262]], .32);
  field(12, 1520, 160, 240, 260, 120, 260, [[.50, .15, 262], [.60, .12, 205], [.44, .17, 285]], .34);
  field(24, 760, 560, 700, 240, 140, 330, [[.66, .17, 350], [.74, .14, 25], [.58, .19, 332]], .30);
  field(16, MX, MY, 420, 280, 130, 300, [[.70, .16, 5], [.60, .19, 335], [.80, .12, 45]], .26);
  field(12, 560, 110, 420, 130, 110, 230, [[.28, .14, 282], [.33, .16, 296]], .42);   // 暗い切れ間
  field(8, 1330, 480, 260, 120, 90, 200, [[.30, .15, 290]], .34);
  g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, w, h);
  g.globalAlpha = .80; g.drawImage(nebula(R, 400, 300), 0, 0, w, h); g.globalAlpha = 1;
  return [m, g];
}
function layers(R) {
  const [a, g] = sky(R), w = 1600, h = 1200;
  // 奥の星雲：ぼけた遠い雲
  let s = mk(800, 600), k = s.getContext('2d'); k.scale(.5, .5);
  bank(k, [[-60, 250], [90, 210], [240, 330], [420, 470], [620, 560], [860, 590], [1100, 560], [1300, 450], [1460, 330], [1660, 260]], NAVY, R, { rad: 84, rows: 3, near: [.74, .16, 340], rim: .25 });
  g.globalAlpha = .82; g.drawImage(s, 0, 0, w, h); g.globalAlpha = 1;
  puff(g, 760, 640, 620, [.72, .17, 355], .34, .42); puff(g, 120, 420, 340, [.70, .12, 200], .26, .8); puff(g, 1500, 430, 320, [.66, .16, 320], .3, .8);
  // 星くず：天の川のように斜めに濃く
  for (let i = 0; i < 420; i++) { const u = R(), band = R() < .6, x = u * w, y = band ? 60 + (1 - u) * 330 + (R() + R() - 1) * 170 : R() * 620, z = R(); dot(g, x, y, .6 + z * z * 1.9, [.95, .05, [90, 30, 200, 320][(R() * 4) | 0]], .30 + R() * .6); }
  for (let i = 0; i < 26; i++) sparkle(g, R() * w, R() * 480, 7 + R() * 9, [[.97, .07, 95], [.94, .07, 210], [.93, .08, 350]][i % 3], .8 + R() * .2);
  for (const [P, X, Y, H] of [[RABBIT, RX, RY, 200], [HEART, HX, HY, 350]]) { // 星座の線はふんわり光る糸
    g.fillStyle = ok(.88, .09, H, .16); g.beginPath(); P.forEach((p, i) => g.lineTo(X + p[0], Y + p[1])); g.fill();
    for (const [lw, al] of [[7, .12], [2.2, .75]]) { g.strokeStyle = ok(.90, .08, H, al); g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X + p[0], Y + p[1]) : g.moveTo(X + p[0], Y + p[1])); g.stroke(); }
    P.forEach((p, i) => { if (i) { puff(g, X + p[0], Y + p[1], 13, [.92, .09, H], .7); dot(g, X + p[0], Y + p[1], i % 3 ? 3.2 : 4.6, [.98, .03, 95], 1); } });
    if (P === RABBIT) { for (const e of [-18, 18]) { puff(g, X + e, Y + 16, 12, [.92, .09, 200], .8); dot(g, X + e, Y + 16, 4, [.98, .03, 95], 1); puff(g, X + e * 1.7, Y + 32, 12, [.80, .15, 5], .8); } g.strokeStyle = ok(.95, .05, 200, .9); g.lineWidth = 2.4; g.beginPath(); g.arc(X - 5, Y + 28, 5, .2, 2.9); g.stroke(); g.beginPath(); g.arc(X + 5, Y + 28, 5, .2, 2.9); g.stroke(); }
  }
  grain(g, w, h, R, 1);
  // 中ほど：地球の縁と、桃むらさきの雲
  const b = mk(w, h), e = b.getContext('2d');
  s = mk(800, 600); k = s.getContext('2d'); k.scale(.5, .5);
  bank(k, [[-60, 470], [60, 450], [170, 530], [330, 680], [500, 780], [640, 960], [700, 1300]], TEAL, R, { rad: 62, rows: 5, near: [.90, .11, 80], rim: .5 });
  bank(k, [[900, 1300], [990, 940], [1140, 740], [1300, 640], [1430, 500], [1540, 430], [1660, 440]], PLUM, R, { rad: 64, rows: 5, near: GOLD, rim: .5 });
  k.globalCompositeOperation = 'destination-out'; let q = k.createLinearGradient(0, 700, 0, 1010); q.addColorStop(0, ok(.3, .1, 280, 0)); q.addColorStop(1, ok(.3, .1, 280, .96)); k.fillStyle = q; k.fillRect(0, 700, w, 500);
  e.imageSmoothingQuality = 'high'; e.drawImage(s, 0, 0, w, h); earth(e, R); grain(e, w, h, R, .8);
  // 手前：くっきりした雲の額縁（左右の端）
  const f = mk(w, h), n = f.getContext('2d');
  bank(n, [[-60, 640], [40, 630], [130, 720], [260, 850], [420, 970], [520, 1300]], ROSE, R, { rad: 48, rows: 6, near: GOLD, rim: .75 });
  bank(n, [[1080, 1300], [1200, 970], [1340, 850], [1470, 700], [1560, 630], [1660, 640]], TEAL, R, { rad: 50, rows: 6, near: GOLD, rim: .75 });
  n.globalCompositeOperation = 'destination-out'; q = n.createLinearGradient(0, 760, 0, 985); q.addColorStop(0, ok(.3, .1, 280, 0)); q.addColorStop(1, ok(.3, .1, 280, 1)); n.fillStyle = q; n.fillRect(0, 760, w, 440); n.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 34; i++) { const l = i % 2, x = l ? R() * 260 : 1340 + R() * 260, y = 680 + R() * 230; sparkle(n, x, y, 5 + R() * 8, [[.98, .06, 95], [.96, .06, 200], [.95, .07, 350]][i % 3], .85 + R() * .15); }
  grain(n, w, h, R, .8);
  return [{ canvas: a, par: 0 }, { canvas: b, par: .10 }, { canvas: f, par: .24 }];
}
function earth(g, R) {                                 // はるか下の青い地球の縁
  const X = 800, Y = 3030, r = 2100, T = Y - r, top = x => Y - Math.sqrt(r * r - (x - X) * (x - X)); let q = g.createRadialGradient(X, Y, r - 40, X, Y, r + 190); q.addColorStop(0, ok(.86, .11, 215, .95)); q.addColorStop(.17, ok(.84, .12, 215, .9)); q.addColorStop(.30, ok(.72, .15, 240, .5)); q.addColorStop(.6, ok(.62, .17, 275, .18)); q.addColorStop(1, ok(.55, .17, 300, 0)); g.fillStyle = q; g.fillRect(0, T - 200, 1600, 1200 - T + 200);
  g.save(); g.beginPath(); g.arc(X, Y, r, 0, TAU); g.clip(); q = g.createLinearGradient(0, T, 0, 1200); q.addColorStop(0, ok(.82, .115, 212)); q.addColorStop(.25, ok(.66, .14, 238)); q.addColorStop(1, ok(.42, .15, 262)); g.fillStyle = q; g.fillRect(0, T, 1600, 1200);
  for (const [X0, D0, n, W0] of [[30, 78, 12, 95], [205, 170, 9, 80], [430, 120, 15, 120], [700, 62, 12, 130], [800, 190, 14, 130], [1080, 110, 14, 120], [1290, 185, 10, 100], [1480, 76, 12, 100], [1590, 150, 9, 70]]) { // 陸：入り組んだ岸辺と、森の濃淡
    const B = []; for (let i = 0; i < n * 2; i++) { const x = X0 + (R() + R() - 1) * W0; B.push([x, top(x) + D0 + (R() + R() - 1) * 34, 7 + R() * R() * 34, (x - X) / r]); }
    for (const [dr, dy, c, a] of [[10, 3, [.84, .11, 200], .35], [2.5, .5, [.90, .09, 110], .8], [0, 0, [.66, .13, 165], 1]]) { g.fillStyle = col(c, 1); g.globalAlpha = a; g.beginPath(); for (const [x, y, q, o] of B) { g.moveTo(x + (q + dr) * 1.6, y + dy); g.ellipse(x, y + dy, (q + dr) * 1.6, (q + dr) * .42, o, 0, TAU); } g.fill(); g.globalAlpha = 1; }
    for (const [x, y, q, o] of B) if (q > 11) { puff(g, x - q * .1, y - q * .08, q * 1.15, [.80, .15, 140], .75, .30, o); puff(g, x + q * .5, y + q * .12, q * .7, [.55, .12, 185], .4, .3, o); }
  }
  for (let i = 0; i < 46; i++) { const x = R() * 1600, y = top(x) + 12 + Math.pow(R(), 1.3) * 240, W0 = 34 + R() * 60, o = (x - X) / r; for (let j = 0; j < 7; j++) puff(g, x + (R() - .5) * W0 * 2.4, y + (R() - .5) * 12, W0 * (.3 + R() * .4), j % 3 ? [.97, .03, 215] : [.93, .06, 330], .55, .30, o); }
  q = g.createRadialGradient(X, Y, r - 330, X, Y, r); q.addColorStop(0, ok(.30, .15, 272, .55)); q.addColorStop(.45, ok(.45, .16, 255, .22)); q.addColorStop(.72, ok(.75, .13, 220, .10)); q.addColorStop(1, ok(.90, .08, 205, .72)); g.fillStyle = q; g.fillRect(0, T, 1600, 400); // 大気の青い霞
  g.restore(); for (const [lw, a] of [[16, .25], [7, .5], [2.5, .95]]) { g.strokeStyle = ok(.95, .06, 200, a); g.lineWidth = lw; g.beginPath(); g.arc(X, Y, r, -2.1, -1.0); g.stroke(); }
}
function sprites(R) {
  const S = {}; S.moon = moon(R); S.halo = halo();
  let m = mk(256, 256), g = m.getContext('2d'), q = g.createRadialGradient(128, 128, 0, 128, 128, 128); for (let i = 0; i <= 10; i++) q.addColorStop(i / 10, ok(.93, .08, 85, Math.pow(1 - i / 10, 2.2))); g.fillStyle = q; g.fillRect(0, 0, 256, 256); S.glow = m;
  m = mk(160, 160); g = m.getContext('2d'); sparkle(g, 80, 80, 78, [.96, .06, 92], 1, .14); S.star = m;
  // 輪の惑星：珊瑚色のマーブル
  S.saturn = planet(320, R, [.80, .14, 25], (g, c, r) => { bandsOn(g, c, r, [[-1, [.90, .09, 60]], [-.72, [.84, .13, 32]], [-.50, [.92, .08, 70]], [-.34, [.78, .165, 12]], [-.02, [.86, .12, 40]], [.16, [.93, .075, 72]], [.30, [.80, .15, 20]], [.55, [.74, .165, 355]], [.76, [.86, .11, 30]]], .42, 0, R, .022); g.strokeStyle = ok(.40, .16, 340, .42); g.lineWidth = r * .16; g.beginPath(); g.ellipse(c, c - r * .06, r * 1.42, r * .50, 0, .1, Math.PI - .1); g.stroke(); }, .15);
  S.ring = ringFull(R);
  // しまの惑星：ミントとあんず
  S.stripe = planet(448, R, [.84, .12, 170], (g, c, r) => {
    bandsOn(g, c, r, [[-1, [.88, .10, 165]], [-.80, [.82, .12, 178]], [-.72, [.95, .06, 95]], [-.56, [.76, .13, 190]], [-.44, [.70, .135, 200]], [-.28, [.86, .13, 68]], [-.20, [.90, .11, 76]], [-.08, [.95, .065, 92]], [.06, [.80, .12, 190]], [.12, [.74, .14, 205]], [.34, [.80, .14, 50]], [.38, [.89, .12, 75]], [.52, [.80, .12, 180]], [.70, [.70, .14, 212]], [.80, [.62, .15, 240]]], .36, .38, R, .03);
    g.save(); g.translate(c - r * .22, c + r * .20); g.rotate(.38); for (const [k, cc] of [[1.2, [.93, .075, 85]], [1, [.88, .115, 66]], [.62, [.92, .09, 78]], [.30, [.86, .12, 60]]]) { g.fillStyle = col(cc); g.beginPath(); g.ellipse(0, 0, r * .19 * k, r * .10 * k, 0, 0, TAU); g.fill(); } g.restore();
    g.lineCap = 'round'; for (let i = 0; i < 60; i++) { const v = R() * 1.7 - .85, u = R() * 1.6 - .8; g.save(); g.translate(c, c); g.rotate(.38); g.strokeStyle = R() < .6 ? ok(.98, .04, 100, .22) : ok(.55, .13, 230, .14); g.lineWidth = 1.5 + R() * 4; g.beginPath(); g.ellipse(0, v * r * .93, Math.sqrt(1 - v * v) * r, Math.sqrt(1 - v * v) * r * .35, 0, 1.57 - u - .2, 1.57 - u + .15 + R() * .2); g.stroke(); g.restore(); }
  }, Math.PI + .1);
  // 虹の小さな惑星
  S.rainbow = planet(224, R, [.80, .16, 15], (g, c, r) => bandsOn(g, c, r, [[-1, [.76, .17, 12]], [-.66, [.83, .15, 55]], [-.40, [.92, .13, 98]], [-.14, [.85, .15, 150]], [.12, [.80, .12, 215]], [.38, [.68, .15, 270]], [.64, [.72, .16, 320]]], .30, -.35, R, .012), .05);
  S.gemA = gem(R, 330, 7); S.gemB = gem(R, 205, 6);
  S.mistA = drift(R, { lit: [.88, .11, 5], mid: [.76, .16, 350], base: [.62, .18, 335] }, [.92, .08, 25]); S.mistB = drift(R, { lit: [.82, .11, 290], mid: [.66, .15, 292], base: [.52, .17, 296] }, [.88, .08, 300]);
  return S;
}

// ======== 動き ========
const O = { rot: 0, alpha: 1, add: 0, flip: false, tint: [1, 1, 1] }, W1 = [1, 1, 1], WARM = [1, .86, .72], PINK = [1, .72, .86], AQUA = [.72, .95, 1], TINTS = [W1, WARM, PINK, AQUA], M = { x: 0, y: 0, r: 0 };
const RS = [2, 6, 13, 17];
const GEMS = [[300, 90, 40, 0], [590, 330, 30, 1], [1282, 318, 34, 1], [72, 566, 64, 0], [1528, 520, 60, 1], [58, 742, 46, 1], [1540, 742, 54, 0], [820, 70, 24, 0], [1400, 430, 26, 0], [96, 890, 34, 0], [1504, 890, 34, 1]];
function moonTo(st, o) { const p = clamp(st.p || 0), e = p * p * (3 - 2 * p) * .35 + p * .65; o.x = lerp(1000, 965, e); o.y = lerp(300, 362, e); o.r = lerp(190, 258, e); return o; }
function sp(d, t, x, y, w, h, rot, alpha, add, tint) { O.rot = rot; O.alpha = alpha; O.add = add; O.tint = tint || W1; d.sprite(t, x, y, w, h, O); }
function heavens(d, S, t, st) {                        // 空のすぐ手前：星・惑星・月
  const p = clamp(st.p || 0), ex = clamp(st.excite || 0), rnd = st.rnd, sin = Math.sin, cos = Math.cos; moonTo(st, M); const { x, y, r } = M, br = sin(t * .9) * .5 + .5;
  for (let i = 0; i < 26; i++) { const a = rnd[i], b = rnd[i + 26], f = .7 + rnd[(i * 7) & 63] * 1.5, tw = sin(t * f + a * 40) * .5 + .5, big = i % 5 === 0, z = (big ? 44 : 20) * (.55 + tw * .5 + ex * .45); sp(d, S.star, 24 + ((a + i * .377) % 1) * 1552, 46 + b * 430, z, z, (b - .5) * .5, .30 + tw * .6 + ex * .1, 1, TINTS[i & 3]); }
  for (let i = 0; i < 4; i++) { const P = RABBIT[RS[i]], k = sin(t * 1.3 + i * 1.7) * .5 + .5; sp(d, S.star, RX + P[0], RY + P[1], 22 + k * 16, 22 + k * 16, 0, .4 + k * .6, 1, AQUA); }
  for (let i = 0; i < 3; i++) { const P = HEART[i * 3], k = sin(t * 1.1 + i * 2.1) * .5 + .5; sp(d, S.star, HX + P[0], HY + P[1], 20 + k * 16, 20 + k * 16, 0, .4 + k * .6, 1, PINK); }
  { const c = Math.floor(t / 7.5), u = (t - c * 7.5) / 1.5; if (u < 1) { const a = rnd[(c * 5) & 63], b = rnd[(c * 5 + 9) & 63], x0 = 60 + a * 820 + u * 420, y0 = 40 + b * 120 + u * 170, k = Math.sin(u * Math.PI); sp(d, S.glow, x0 - 78, y0 - 32, 230, 20, -.385, k * .9, 1, AQUA); sp(d, S.glow, x0 - 30, y0 - 12, 110, 26, -.385, k * .8, 1, W1); sp(d, S.star, x0, y0, 54, 54, u * 2, k, 1, W1); } } // 流れ星
  // 月の後ろの光と、暈の輪
  sp(d, S.glow, x, y, r * (4.4 + p * 1.4), r * (4.4 + p * 1.4), 0, .26 + p * .12 + ex * .08, 1, PINK); sp(d, S.glow, x, y, r * 3.0, r * 3.0, 0, .46 + p * .22 + br * .05, 1, WARM);
  const h1 = r * (3.05 + br * .05), h2 = r * (4.3 + (1 - br) * .08); sp(d, S.halo, x, y, h1, h1, t * .035, .45 + p * .27 + ex * .15, 1, W1); sp(d, S.halo, x, y, h2, h2, -t * .022, p * .17 + ex * .08, 1, WARM);
  const f1 = ((t * 5 + 500) % 2300) - 350, f2 = 1950 - ((t * 4 + 700) % 2300); sp(d, S.mistB, f1, 150, 760, 380, .08, .30, 0, W1); sp(d, S.mistA, f2, 505, 900, 400, -.05, .55, 0, W1);
  // 輪の惑星：輪の上を光の粒が回る（奥では惑星に隠れる）
  const X = 432 + sin(t * .22) * 5, Y = 268 + sin(t * .31) * 7, a = -.34, w = 372, ca = cos(a), sa = sin(a); sp(d, S.glow, X, Y, 420, 420, 0, .22, 1, PINK);
  sp(d, S.saturn, X, Y, 168, 168, a, 1, 0, W1); sp(d, S.ring, X, Y, w, w * 208 / 512, a, 1, 0, W1);
  for (let i = 0; i < 9; i++) { const u = i / 9 * TAU + t * .28, c = cos(u), v = sin(u), R0 = i % 3 ? 138 : 158, lx = c * R0, ly = v * R0 * .37; if (v < 0 && lx * lx + ly * ly < 9000) continue; const z = (i % 3 ? 18 : 30) * (1 + v * .25); sp(d, S.star, X + ca * lx + sa * ly, Y - sa * lx + ca * ly, z, z, 0, .65 + v * .35, 1, i & 1 ? W1 : AQUA); }
  sp(d, S.rainbow, 80, 352 + sin(t * .4 + 1) * 8, 92, 92, sin(t * .1) * .1, 1, 0, W1);
  sp(d, S.glow, 1452, 278, 470, 470, 0, .20, 1, AQUA); sp(d, S.stripe, 1452, 278 + sin(t * .27 + 2) * 8, 226, 226, sin(t * .08) * .08, 1, 0, W1);
  // お月さま（すうすうと、ほんの少し揺れる）
  const ms = r * 2 * 1024 / 992; sp(d, S.moon, x, y, ms, ms, .10 + sin(t * .45) * .018, 1, 0, W1); sp(d, S.glow, x - r * .28, y - r * .34, r * 1.7, r * 1.7, 0, .05 + p * .10 + br * .03, 1, W1);
}
function after(k, d, S, t, st) {
  if (k === 0) heavens(d, S, t, st);
  else if (k === 1) { const f3 = ((t * 9 + 1500) % 2500) - 450; sp(d, S.mistA, f3, 590, 980, 420, .04, .55, 0, W1); sp(d, S.mistB, 1900 - ((t * 7 + 300) % 2400), 680, 900, 420, -.04, .5, 0, W1); } // 月の足もとにかかる霞
}
function draw(d, S, t, st) {                           // いちばん手前：宝石の小惑星
  const rnd = st.rnd, ex = clamp(st.excite || 0), sin = Math.sin, cos = Math.cos;
  for (let i = 0; i < GEMS.length; i++) { const G = GEMS[i], u = t * (.16 + rnd[i] * .12) + rnd[i + 11] * 9, gx = G[0] + cos(u) * 14, gy = G[1] + sin(u * 1.3) * 11, z = G[2]; sp(d, G[3] ? S.gemB : S.gemA, gx, gy, z, z, u * (i & 1 ? .8 : -.8), 1, 0, W1); if (i < 7) { const k = Math.max(0, sin(t * .9 + i * 2.4)) * (.8 + ex * .5); sp(d, S.star, gx - z * .2, gy - z * .24, z * k, z * k, 0, Math.min(1, k), 1, W1); } }
}
export default {
  env: { key: oklin(.93, .085, 85).map(v => v * 1.12), keyDir: [.28, .78, .56], sky: oklin(.62, .13, 312), ground: oklin(.52, .10, 215), shadow: oklin(.27, .11, 290), glow: .6 },
  layers, sprites, after, draw, moonAt: st => moonTo(st, { x: 0, y: 0, r: 0 }),
};
