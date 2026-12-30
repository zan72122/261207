// 場面0「あさの のはら」。朝日が左奥から差す丘と花畑。すべて Canvas2D の筆致（レンズ形の筆あと）を調子ごとにまとめて塗る。
// 水槽の柱が左右 x<120, x>1480 と下端を隠すので、見せ場は 130〜1470 に置く。山の下に隠れない丘の上ほど後から咲く。
// 座標は背景座標 1600×1200（y 下向き）。光は左上の奥 SUN から。
import { ok as okBase, oklin } from '../color.js';

const ok = (L, C, H, a = 1) => okBase(L, C * 1.13, H, a); // 水槽の奥の板で少し沈むぶん、彩度を先に足しておく
const W = 1600, H = 1200, TAU = Math.PI * 2, SUN = [470, 372];
const MILL = [1216, 398], BL = 330;                       // 風車の軸と羽根の差し渡し
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, sm = t => (t = cl(t)) * t * (3 - 2 * t);
const mk = (w, h, s = 1) => { const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); const x = c.getContext('2d'); x.scale(s, s); return [c, x]; };
// 調子の階段（暗→明）。stops は [L,C,H]
const ramp = (st, n, a = 1) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1) * (st.length - 1), k = Math.min(t | 0, st.length - 2), f = t - k, A = st[k], B = st[k + 1]; return ok(mix(A[0], B[0], f), mix(A[1], B[1], f), hue(A[2], B[2], f), a); });
const hue = (a, b, t) => a + ((b - a + 540) % 360 - 180) * t;
const paths = n => Array.from({ length: n }, () => new Path2D());
const fillAll = (c, P, cols) => { for (let i = 0; i < P.length; i++) { c.fillStyle = cols[i]; c.fill(P[i]); } };
const lens = (p, x, y, l, w, a) => { const dx = Math.cos(a) * l, dy = Math.sin(a) * l, nx = -Math.sin(a) * w * 2, ny = Math.cos(a) * w * 2; p.moveTo(x - dx, y - dy); p.quadraticCurveTo(x + nx, y + ny, x + dx, y + dy); p.quadraticCurveTo(x - nx, y - ny, x - dx, y - dy); };
const dot = (p, x, y, r) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); };
const blade = (p, x, y, h, w, b) => { p.moveTo(x - w, y); p.quadraticCurveTo(x - w * .4 + b * .2, y - h * .6, x + b, y - h); p.quadraticCurveTo(x + w * 1.2 + b * .35, y - h * .5, x + w, y); };
const rr = (c, x, y, w, h, r) => { const [a, b, d, e] = Array.isArray(r) ? r : [r, r, r, r], k = .45; c.moveTo(x + a, y); c.lineTo(x + w - b, y); c.bezierCurveTo(x + w - b * k, y, x + w, y + b * k, x + w, y + b); c.lineTo(x + w, y + h - d); c.bezierCurveTo(x + w, y + h - d * k, x + w - d * k, y + h, x + w - d, y + h); c.lineTo(x + e, y + h); c.bezierCurveTo(x + e * k, y + h, x, y + h - e * k, x, y + h - e); c.lineTo(x, y + a); c.bezierCurveTo(x, y + a * k, x + a * k, y, x + a, y); c.closePath(); };
const G = (base, ...g) => x => { let y = base; for (const [a, m, s] of g) { const d = (x - m) / s; y -= a * Math.exp(-d * d); } return y; };
const nz = (x, y) => (Math.sin(x * .011 + 1.3 + Math.sin(y * .017) * 1.7) + Math.sin(y * .029 + x * .0063) + Math.sin(x * .031 - y * .021)) / 3;
const rg = (c, x, y, r0, r1, stops, x1 = x, y1 = y) => { const g = c.createRadialGradient(x, y, r0, x1, y1, r1); for (const [o, s] of stops) g.addColorStop(o, s); return g; };
const lg = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [o, s] of stops) g.addColorStop(o, s); return g; };

// 紙と絵の具のざらつき（印刷の厚み）。暗い粒と明るい粒を1枚のタイルに
function grainTile(R) {
  const [c, x] = mk(256, 256), im = x.createImageData(256, 256), d = im.data, dk = [84, 74, 140], lt = [255, 247, 222];
  for (let i = 0; i < 65536; i++) { const v = R() + R() - 1, k = v < 0 ? dk : lt, j = i * 4; d[j] = k[0]; d[j + 1] = k[1]; d[j + 2] = k[2]; d[j + 3] = Math.abs(v) ** 1.7 * 34; }
  x.putImageData(im, 0, 0); return c;
}
const grain = (c, tile, a = 1) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; c.fillStyle = c.createPattern(tile, 'repeat'); c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); };

// ---- 丘：斜面の向きで明暗を決め、斜面に沿う筆あとで肉付けし、朝日側の縁を光らせる ----
function hill(c, R, f, o) {
  const { x0 = -20, x1 = W + 20, dep, st, n, size, rim = .8, mist = .5, tuft = 0, k = 1.15 } = o, T = 8, col = ramp(st, T), body = new Path2D();
  body.moveTo(x0, f(x0)); for (let x = x0; x <= x1; x += 10) body.lineTo(x, f(x)); body.lineTo(x1, H + 10); body.lineTo(x0, H + 10); body.closePath();
  let top = 1e9; for (let x = x0; x <= x1; x += 20) top = Math.min(top, f(x));
  if (tuft) { const P = paths(3); for (let x = x0; x < x1; x += 3 + R() * 4) { const s = (f(x + 6) - f(x - 6)) / 12; blade(P[cl(((.5 - s * 1.3) * 3 + R() - .5) | 0, 0, 2)], x, f(x) + 3, tuft * (.5 + R() * .8), 1.6, (R() - .4) * tuft * .7); } fillAll(c, P, [col[3], col[5], col[7]]); }
  c.fillStyle = lg(c, 0, top, 0, top + dep, [[0, col[5]], [.35, col[4]], [1, col[2]]]); c.fill(body);
  c.save(); c.clip(body);
  const P = paths(T);
  for (let i = 0; i < n; i++) {
    const x = mix(x0, x1, R()), q = R(), d = dep * q ** 1.25, s = (f(x + 8) - f(x - 8)) / 16, y = f(x) + d;
    const lit = .46 - s * k * (1 - q * .5) + Math.exp(-d / (dep * .16)) * .22 + nz(x, y * 1.6) * .27 - q * .16 + (R() - .5) * .2, t = cl(Math.round(lit * (T - 1)), 0, T - 1);
    const l = size * (.6 + R() * .9) * (.6 + q * .8); lens(P[t], x, y, l, l * (.16 + R() * .1), Math.atan(s * (1 - q * .55)) + (R() - .5) * .35);
  }
  c.globalAlpha = .8; fillAll(c, P, col); c.globalAlpha = 1;
  if (o.deco) o.deco(c);
  if (mist) { const m = o.mc || [.95, .035, 100]; c.fillStyle = lg(c, 0, top + dep * .25, 0, top + dep, [[0, ok(...m, 0)], [1, ok(...m, mist)]]); c.fillRect(x0, top, x1 - x0, dep + 400); }
  c.restore();
  // 逆光の縁：太陽に近いほど強い。太さの違う2本
  for (const [w, a, off] of [[size * .5, .28, size * .16], [size * .17, .95, size * .03]]) {
    c.beginPath(); for (let x = x0; x <= x1; x += 8) c[x === x0 ? 'moveTo' : 'lineTo'](x, f(x) + off + nz(x * 3, 40) * size * .08);
    c.strokeStyle = lg(c, x0, 0, x1, 0, [[0, ok(.97, .09, 98, a * rim * .7)], [cl((SUN[0] - x0) / (x1 - x0)), ok(.985, .075, 92, a * rim)], [.62, ok(.95, .1, 104, a * rim * .55)], [1, ok(.93, .1, 112, a * rim * .42)]]); c.lineWidth = w; c.stroke();
  }
}

// ---- 丸い木：葉のかたまり(房)を奥から重ね、房ごと・木全体の両方で明暗をつける ----
const GREEN = [[.40, .075, 190], [.52, .105, 165], [.66, .145, 143], [.80, .165, 125], [.91, .145, 110]];
const LIME = [[.47, .08, 170], [.61, .12, 145], [.76, .16, 126], [.87, .16, 115], [.95, .11, 106]];
const PINK = [[.52, .10, 340], [.66, .13, 352], [.79, .115, 2], [.89, .075, 12], [.96, .035, 40]];
const PEACH = [[.55, .09, 20], [.70, .12, 38], [.82, .12, 58], [.91, .09, 78], [.965, .055, 92]];
const AQUA = [[.44, .07, 215], [.57, .09, 195], [.71, .11, 172], [.83, .12, 152], [.93, .095, 125]];
const haze = (st, k, to = [.89, .058, 160]) => st.map(s => [mix(s[0], to[0], k), mix(s[1], to[1], k), hue(s[2], to[2], k * .3)]);
function cast(c, x, y, r, a = .34) { for (let i = 0; i < 4; i++) { const q = 1 - i * .17; c.fillStyle = ok(.34, .08, 215, a * .36); c.beginPath(); c.ellipse(x + r * (1.0 - i * .13), y + r * (.32 - i * .05), r * 1.42 * q, r * .30 * q, .27, 0, TAU); c.fill(); } }
function shadow(c, x, y, rx, ry, a = .3) { for (let i = 0; i < 3; i++) { c.fillStyle = ok(.36, .075, 225, a * .42); c.beginPath(); c.ellipse(x + rx * .1 * i, y, rx * (1 - i * .16), ry * (1 - i * .2), .04, 0, TAU); c.fill(); } }
function trunk(c, x, y, h, w, k = 0) {
  c.beginPath(); c.moveTo(x - w * 1.25, y + w * .2); c.quadraticCurveTo(x - w * .5, y - h * .25, x - w * .55, y - h); c.lineTo(x + w * .55, y - h); c.quadraticCurveTo(x + w * .5, y - h * .25, x + w * 1.4, y + w * .25); c.quadraticCurveTo(x, y + w * .55, x - w * 1.25, y + w * .2);
  c.fillStyle = lg(c, x - w, 0, x + w, 0, [[0, ok(mix(.83, .9, k), .09, 72)], [.3, ok(mix(.64, .8, k), .085, 55)], [1, ok(mix(.42, .7, k), .06, 10)]]); c.fill();
}
function canopy(c, R, cx, cy, r, st, o = {}) {
  const T = 7, col = ramp(st, T), m = o.m || Math.round(cl(r * .75, 14, 90)), ls = o.leaf || cl(r * .1, 2.6, 13), N = o.lobes || 9, lob = [];
  for (let i = 0; i < N; i++) { const a = i / N * TAU + R() * .5, q = i < 2 ? .12 : .5 + R() * .1; lob.push([cx + Math.cos(a) * r * q * (o.sx || 1.06), cy + Math.sin(a) * r * q * (o.sy || .92), r * (.44 + R() * .13)]); }
  lob.sort((a, b) => a[1] - b[1]);
  // 縁の葉（外形をぎざぎざにする）
  const E = paths(T); for (const [x, y, q] of lob) for (let a = R(); a < TAU; a += ls / q * 1.15) { const X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q, l = .42 - ((X - cx) * .5 + (Y - cy) * .62) / r * .62; lens(E[cl(Math.round(l * T + R() - .5), 0, T - 1)], X, Y, ls * (.8 + R() * .5), ls * .42, a + (R() - .5) * 1.4); }
  fillAll(c, E, col);
  for (const [x, y, q] of lob) {
    const gl = cl(.5 - ((x - cx) * .55 + (y - cy) * .7) / r * .75), a = cl(Math.round(gl * T - .2), 1, T - 1);
    c.fillStyle = rg(c, x - q * .4, y - q * .45, q * .1, q * 1.45, [[0, col[Math.min(T - 1, a + 1)]], [.5, col[a]], [1, col[Math.max(0, a - 3)]]]); c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill();
    const P = paths(T);
    for (let i = 0; i < m; i++) { const u = R() * TAU, v = Math.sqrt(R()) * .98, nx = Math.cos(u) * v, ny = Math.sin(u) * v, l = (-nx * .55 - ny * .68) * .46 + .1 + gl * .62 + (R() - .5) * .26; lens(P[cl(Math.round(l * (T - 1)), 0, T - 1)], x + nx * q, y + ny * q, ls * (.7 + R() * .6), ls * (.34 + R() * .16), -.6 + nx * 1.1 + (R() - .5) * 1.5); }
    fillAll(c, P, col);
  }
  if (o.bl) sprinkle(c, o.fn || 26, i => { const u = R() * TAU, v = Math.sqrt(R()) * .95; return [cx + Math.cos(u) * r * v, cy + Math.sin(u) * r * v * .92, ls * (.62 + R() * .3), o.bl[i % o.bl.length]]; }, o.bl);
  if (o.fl) { const A = new Path2D, B = new Path2D; for (let i = 0; i < (o.fn || 26); i++) { const u = R() * TAU, v = Math.sqrt(R()) * .92, x = cx + Math.cos(u) * r * v, y = cy + Math.sin(u) * r * v * .9, s = ls * (.5 + R() * .3); dot(A, x + s * .18, y + s * .22, s); dot(B, x - s * .12, y - s * .14, s * .74); } c.fillStyle = ok(...o.fl[0]); c.fill(A); c.fillStyle = ok(...o.fl[1]); c.fill(B); }
}
function tree(c, R, x, y, r, st, o = {}) {
  const h = r * (o.h || .75); cast(c, x, y, r, o.sh ?? .36); trunk(c, x, y, h + r * .3, r * .11, o.k || 0);
  canopy(c, R, x, y - h - r * .62, r, st, o);
}
function bush(c, R, x, y, r, st, o = {}) { cast(c, x - r * .1, y - r * .02, r * 1.1, .3); canopy(c, R, x, y - r * .38, r, st, { sx: 1.35, sy: .5, lobes: 7, ...o }); }

// ---- 花 ----
const FC = {                                             // [影, 地, 光]
  pink: [[.66, .16, 2], [.80, .125, 2], [.93, .055, 10]], cream: [[.80, .10, 78], [.93, .075, 92], [.98, .03, 98]], white: [[.80, .045, 300], [.95, .018, 330], [.985, .012, 90]],
  yellow: [[.76, .15, 72], [.88, .155, 92], [.96, .09, 102]], coral: [[.62, .17, 25], [.75, .155, 32], [.88, .09, 50]], sky: [[.60, .11, 262], [.76, .10, 245], [.91, .05, 225]], lav: [[.58, .13, 300], [.74, .11, 305], [.90, .055, 315]],
};
function cosmos(c, R, x, y, s, k, tilt = .86, a0 = R() * TAU) {     // 8枚花びら。くぼみと影で丸みを出す
  const [D, M, L] = FC[k]; c.save(); c.translate(x, y); c.scale(1, tilt); c.rotate(a0);
  c.fillStyle = rg(c, 0, 0, s * .12, s * 1.02, [[0, ok(...D)], [.38, ok(...M)], [1, ok(...L)]]);
  const N = 8; for (let j = 0; j < 2; j++) { c.beginPath(); for (let i = j; i < N; i += 2) { const a = i / N * TAU, q = (d, w) => [Math.cos(a) * d - Math.sin(a) * w, Math.sin(a) * d + Math.cos(a) * w]; c.moveTo(0, 0); c.bezierCurveTo(...q(s * .35, -s * .28), ...q(s * .8, -s * .42), ...q(s * .98, -s * .15)); c.quadraticCurveTo(...q(s * .9, 0), ...q(s * .98, s * .15)); c.bezierCurveTo(...q(s * .8, s * .42), ...q(s * .35, s * .28), 0, 0); }
    if (!j) { c.fill(); c.fillStyle = ok(D[0], D[1], D[2], .28); c.fill(); c.fillStyle = rg(c, 0, 0, s * .12, s * 1.02, [[0, ok(...D)], [.38, ok(...M)], [1, ok(...L)]]); } else { c.save(); c.shadowColor = ok(D[0] - .16, D[1], D[2], .5); c.shadowBlur = s * .12; c.fill(); c.restore(); } }
  c.rotate(-a0); c.fillStyle = rg(c, -s * .07, -s * .08, 0, s * .27, [[0, ok(.96, .12, 100)], [.55, ok(.85, .16, 82)], [1, ok(.64, .14, 52)]]); c.beginPath(); c.arc(0, 0, s * .25, 0, TAU); c.fill(); c.restore();
}
function tulip(c, x, y, s, k, lean = 0) {                 // カップ形。y は花の底
  const [D, M, L] = FC[k]; c.save(); c.translate(x, y); c.rotate(lean);
  const pet = (x0, w, h, g) => { c.beginPath(); c.moveTo(x0, 0); c.bezierCurveTo(x0 - w, -h * .1, x0 - w * .95, -h * .75, x0, -h); c.bezierCurveTo(x0 + w * .95, -h * .75, x0 + w, -h * .1, x0, 0); c.fillStyle = g; c.fill(); };
  pet(0, s * .62, s * 1.5, ok(...D)); pet(s * .32, s * .62, s * 1.42, lg(c, -s * .2, 0, s * .8, 0, [[0, ok(...M)], [1, ok(...D)]])); pet(-s * .32, s * .62, s * 1.42, lg(c, -s * .8, 0, s * .3, 0, [[0, ok(...L)], [.5, ok(...M)], [1, ok(...D)]]));
  pet(-s * .04, s * .56, s * 1.16, lg(c, -s * .45, -s * .9, s * .5, 0, [[0, ok(...L)], [.55, ok(...M)], [1, ok(D[0] + .04, D[1], D[2])]])); c.restore();
}
const LEAF = [[.45, .10, 164], [.59, .14, 147], [.73, .172, 132], [.85, .175, 119], [.94, .13, 108]];
function stem(c, x, y, x1, y1, w, leaf = 0) {
  c.strokeStyle = lg(c, x - 4, 0, x + 6, 0, [[0, ok(.78, .15, 124)], [1, ok(.50, .11, 155)]]); c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, (y + y1) / 2, x1, y1); c.stroke();
  if (leaf) for (const s of [-1, 1]) { const l = leaf * (s < 0 ? 1 : .82); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + s * l * .5, y - l * .25, x + s * l * .5, y - l * .8, x + s * l * .42, y - l * 1.12); c.bezierCurveTo(x + s * l * .22, y - l * .85, x + s * l * .06, y - l * .5, x, y); c.fillStyle = lg(c, x - l * .5, y - l, x + l * .5, y, [[0, ok(.86, .15, 118)], [.5, ok(.68, .15, 138)], [1, ok(.47, .10, 165)]]); c.fill(); }
}
function lupin(c, R, x, y, h, w, k) {                    // 穂の花。丸い粒を下ほど大きく積む
  const col = ramp(FC[k], 5), P = paths(5); stem(c, x, y + h * .9, x, y - h * .6, w * .22, h * .52);
  for (let q = 0; q <= 1; q += .075) { const e = 1 - .92 * q ** 1.35, ww = w * e * .84 * Math.min(1, .5 + q * 4), r = w * (.35 - q * .2); for (let j = -2; j <= 2; j++) { const u = j / 2, X = x + u * ww + (R() - .5) * 1.6, Y = y - q * h + Math.abs(u) * w * .22 + (R() - .5) * 2; dot(P[cl(Math.round(1.5 - u * 1.1), 0, 3)], X, Y, r * (1 - Math.abs(u) * .2)); dot(P[cl(Math.round(3 - u * 1.2 + R() * .8), 1, 4)], X - r * .22, Y - r * .28, r * .55); } }
  fillAll(c, P, col);
}
// 小花の散らし：暗→明の2段を束ねて塗る
function sprinkle(c, n, at, keys) { const A = {}, B = {}, Y = new Path2D; for (const k of keys) A[k] = new Path2D, B[k] = new Path2D; for (let i = 0; i < n; i++) { const [x, y, s, k] = at(i); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + i; dot(j > 2 ? A[k] : B[k], x + Math.cos(a) * s * .55, y + Math.sin(a) * s * .45, s * .46); } dot(Y, x, y, s * .3); } for (const k of keys) { c.fillStyle = ok(...FC[k][1]); c.fill(A[k]); c.fillStyle = ok(...FC[k][2]); c.fill(B[k]); } c.fillStyle = ok(.84, .15, 80); c.fill(Y); }

// ---- 雲：房の明暗、朝日側の縁、底の藤色 ----
function cloud(c, R, w, h, pr = [.42, .78, 1, .62, .8, .4], st = [[.83, .052, 290], [.91, .04, 320], [.965, .028, 60], [.99, .016, 95]]) {
  const L = [], col = ramp(st, 6), base = h * .80, N = pr.length;
  for (let i = 0; i < N; i++) { const u = (i + .5) / N, e = pr[i], r = h * (.115 + e * .125), x = w * (.13 + u * .74) + (R() - .5) * w * .03, y = base - r * .5 - h * e * e * .20; L.push([x, y, r]);
    for (let j = 0; j < 5; j++) { const a = -Math.PI * (.04 + .92 * (j + R() * .7) / 5), q = r * (.26 + R() * .26); L.push([x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .84, q]); } }
  for (let i = 0; i < 9; i++) { const u = (i + .5) / 9; L.push([w * (.11 + u * .78), base - h * (.03 + R() * .06), h * (.06 + Math.sin(u * 3.14) * .05 + R() * .04), 1]); }
  L.sort((a, b) => (a[1] + a[2] * .6) - (b[1] + b[2] * .6));
  c.fillStyle = lg(c, 0, h * .2, 0, base, [[0, col[4]], [.6, col[2]], [1, col[1]]]); c.beginPath(); for (const [x, y, r] of L) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } rr(c, w * .1, base - h * .14, w * .8, h * .17, h * .085); c.fill();
  c.globalCompositeOperation = 'source-atop';
  for (const [x, y, r, flat] of L) { if (flat) continue; const g = cl((y - h * .3) / (h * .45));   // 房：左上だけ光り、右下は地の色へ溶ける
    c.fillStyle = rg(c, x, y, r * .7, r * 1.35, [[0, ok(...st[0], .30 - g * .14)], [1, ok(...st[0], 0)]]); c.beginPath(); c.arc(x, y, r * 1.35, 0, TAU); c.fill();
    c.fillStyle = rg(c, x - r * .3, y - r * .36, r * .1, r * 1.4, [[0, ok(...st[3], 1 - g * .5)], [.42, ok(...st[3], .9 - g * .5)], [.7, ok(...st[2], .55 - g * .35)], [1, ok(...st[1], 0)]]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  { const P = paths(3); for (let i = 0; i < 70; i++) { const [x, y, r] = L[(R() * L.length) | 0], a = 2.6 + R() * 2.6; lens(P[(R() * 3) | 0], x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, r * .3, r * .05, a + 1.57); } c.globalAlpha = .45; fillAll(c, P, [col[3], col[5], col[4]]); c.globalAlpha = 1; }
  c.fillStyle = lg(c, 0, h * .46, 0, h * .86, [[0, ok(.83, .055, 290, 0)], [1, ok(.80, .062, 286, .6)]]); c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'destination-out'; c.fillStyle = lg(c, 0, h * .72, 0, h * .86, [[0, ok(.5, .1, 0, 0)], [1, ok(.5, .1, 0, .7)]]); c.fillRect(0, h * .7, w, h * .3); c.globalCompositeOperation = 'source-over';
}

// ---- 建物 ----
function tower(c, x, y, w, h, rf, k, flag) {              // 円筒の塔＋とんがり屋根。k=かすみ
  const wl = (l, C, h2, a) => ok(mix(l, .91, k), mix(C, .04, k), h2, a);
  c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [[0, wl(.985, .035, 88)], [.35, wl(.94, .045, 62)], [.75, wl(.78, .065, 340)], [1, wl(.70, .075, 310)]]); c.fillRect(x - w / 2, y - h, w, h);
  c.fillRect(x - w * .6, y - h - w * .1, w * 1.2, w * .2);
  const t = y - h - w * .08, rh = w * 1.55; c.beginPath(); c.moveTo(x - w * .72, t); c.quadraticCurveTo(x - w * .22, t - rh * .42, x, t - rh); c.quadraticCurveTo(x + w * .22, t - rh * .42, x + w * .72, t); c.quadraticCurveTo(x, t + w * .16, x - w * .72, t);
  const [l, C, h2] = rf; c.fillStyle = lg(c, x - w * .6, 0, x + w * .6, 0, [[0, wl(l + .2, C * .6, h2)], [.4, wl(l + .04, C, h2)], [1, wl(l - .14, C, h2 + 12)]]); c.fill();
  c.fillStyle = wl(.52, .09, 300); c.beginPath(); rr(c, x - w * .1, y - h * .72, w * .22, w * .42, w * .11); c.fill();
  if (flag) { c.strokeStyle = wl(.6, .06, 40); c.lineWidth = w * .06; c.beginPath(); c.moveTo(x, t - rh + 2); c.lineTo(x, t - rh - w * .7); c.stroke(); c.fillStyle = wl(.72, .17, flag); c.beginPath(); c.moveTo(x, t - rh - w * .7); c.quadraticCurveTo(x + w * .4, t - rh - w * .8, x + w * .75, t - rh - w * .48); c.quadraticCurveTo(x + w * .35, t - rh - w * .45, x, t - rh - w * .3); c.fill(); }
}
function castle(c, R, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); const k = .22, bl = [.66, .12, 262], pk = [.68, .13, 12];
  tower(c, 4, -34, 26, 92, bl, k + .08, 20); tower(c, -34, -20, 19, 66, pk, k + .06); tower(c, 40, -20, 20, 74, bl, k + .06, 60);
  c.fillStyle = lg(c, -60, 0, 60, 0, [[0, ok(.965, .035, 82)], [.5, ok(.90, .05, 40)], [1, ok(.78, .065, 322)]]); c.fillRect(-52, -52, 104, 58); for (let i = 0; i < 9; i++) c.fillRect(-52 + i * 12.1, -60, 7.4, 9);
  tower(c, -58, 8, 24, 74, bl, k, 350); tower(c, 60, 8, 24, 66, pk, k); tower(c, 14, 2, 20, 62, pk, k - .05);
  c.fillStyle = ok(.60, .085, 40); c.beginPath(); c.moveTo(-26, 8); c.lineTo(-26, -16); c.arc(-15, -16, 11, Math.PI, 0); c.lineTo(-4, 8); c.fill(); c.fillStyle = ok(.76, .09, 62); c.beginPath(); c.moveTo(-24, 8); c.lineTo(-24, -15); c.arc(-16.5, -15, 7.5, Math.PI, 0); c.lineTo(-9, 8); c.fill();
  c.restore();
}
function mill(c, R, x, y, h) {                          // x,y=足もと。軸は (x, y-h*.86)
  cast(c, x + 6, y - 4, 92, .42);
  const w0 = h * .27, w1 = h * .165, tp = y - h * .8;
  c.beginPath(); c.moveTo(x - w0, y + 4); c.quadraticCurveTo(x - w1 * 1.12, y - h * .4, x - w1, tp); c.lineTo(x + w1, tp); c.quadraticCurveTo(x + w1 * 1.12, y - h * .4, x + w0, y + 4); c.quadraticCurveTo(x, y + 16, x - w0, y + 4);
  c.fillStyle = lg(c, x - w0, 0, x + w0, 0, [[0, ok(.985, .04, 92)], [.3, ok(.95, .045, 78)], [.62, ok(.86, .06, 40)], [1, ok(.68, .08, 330)]]); c.fill(); c.save(); c.clip();
  const P = paths(3); for (let i = 0; i < 150; i++) { const u = R() * 2 - 1, v = R(), X = x + u * mix(w0, w1, v), Y = mix(y, tp, v); lens(P[cl(Math.round(1 - u * 1.2 + R() - .5), 0, 2)], X, Y, 5 + R() * 6, 1.4 + R(), (R() - .5) * .3); } c.globalAlpha = .38; fillAll(c, P, [ok(.64, .085, 325), ok(.88, .07, 55), ok(.99, .03, 95)]); c.globalAlpha = 1;
  for (let i = 0; i < 26; i++) { const u = i / 26 * 2 - 1 + R() * .05; c.fillStyle = [ok(.80, .05, 60), ok(.74, .055, 30), ok(.86, .05, 82)][i % 3]; c.beginPath(); c.ellipse(x + u * w0, y - 2 + (i % 2) * 7 - 5, 9, 6.5, 0, 0, TAU); c.fill(); } c.restore();
  // 帽子（赤い丸屋根）と瓦
  const cw = w1 * 1.32, cy = tp + 3; c.beginPath(); c.moveTo(x - cw, cy); c.bezierCurveTo(x - cw * .95, cy - h * .21, x - cw * .35, cy - h * .275, x, cy - h * .28); c.bezierCurveTo(x + cw * .35, cy - h * .275, x + cw * .95, cy - h * .21, x + cw, cy); c.quadraticCurveTo(x, cy + 12, x - cw, cy);
  c.fillStyle = rg(c, x - cw * .45, cy - h * .19, 2, cw * 1.9, [[0, ok(.90, .10, 45)], [.3, ok(.76, .16, 32)], [.75, ok(.60, .165, 20)], [1, ok(.46, .13, 2)]]); c.fill(); c.save(); c.clip(); c.lineWidth = 1.6; for (let j = 0; j < 5; j++) for (let i = -5; i < 6; i++) { const X = x + (i + (j & 1) * .5) * cw * .24, Y = cy - h * .045 * j; c.strokeStyle = ok(.45, .13, 10, .35); c.beginPath(); c.arc(X, Y - 5, cw * .13, .1, Math.PI - .1); c.stroke(); } c.restore();
  c.fillStyle = ok(.96, .035, 88); c.beginPath(); c.arc(x, cy - h * .285, 5, 0, TAU); c.fill();
  // 窓・扉・花台
  for (const [X, Y, s] of [[x - w1 * .3, y - h * .53, 1], [x + w1 * .52, y - h * .33, .92]]) { c.fillStyle = ok(.90, .05, 80); c.beginPath(); rr(c, X - 12 * s, Y - 17 * s, 24 * s, 34 * s, [12 * s, 12 * s, 3, 3]); c.fill(); c.fillStyle = lg(c, X - 9, Y - 14, X + 9, Y + 14, [[0, ok(.78, .08, 225)], [1, ok(.52, .09, 262)]]); c.beginPath(); rr(c, X - 9 * s, Y - 14 * s, 18 * s, 28 * s, [9 * s, 9 * s, 2, 2]); c.fill(); c.fillStyle = ok(.92, .045, 82); c.fillRect(X - 1, Y - 14 * s, 2, 28 * s); c.fillRect(X - 9 * s, Y - 1, 18 * s, 2); sprinkle(c, 6, i => [X - 12 * s + i * 4.8 * s, Y + 19 * s + (i % 2) * 2, 5 * s, i % 3 ? 'pink' : 'cream'], ['pink', 'cream']); }
  c.fillStyle = ok(.90, .06, 78); c.beginPath(); rr(c, x - w0 * .5, y - h * .2, 32, h * .2 + 8, [16, 16, 0, 0]); c.fill(); c.fillStyle = lg(c, x - w0 * .5, 0, x - w0 * .5 + 30, 0, [[0, ok(.76, .10, 215)], [1, ok(.55, .10, 245)]]); c.beginPath(); rr(c, x - w0 * .5 + 4, y - h * .2 + 5, 24, h * .2 + 3, [12, 12, 0, 0]); c.fill(); c.fillStyle = ok(.92, .12, 90); c.beginPath(); c.arc(x - w0 * .5 + 23, y - h * .08, 2.2, 0, TAU); c.fill();
}

// ---- 丘の輪郭（層をまたいで使うので外に） ----
const fM1 = G(566, [118, 180, 120], [84, 340, 90], [150, 1000, 190], [96, 1330, 150], [60, 700, 120]), fM2 = G(588, [60, 60, 180], [70, 560, 170], [58, 1130, 200], [90, 1560, 170]);
const fA = G(640, [112, 800, 235], [40, 330, 200], [30, 1500, 200]), fB = G(742, [168, 1260, 285], [44, 760, 160]), fC = G(792, [178, 170, 330], [30, 760, 180]);
const fD = G(884, [118, 1010, 330], [52, 1560, 260]), fE = G(950, [86, 160, 300], [62, 1520, 300], [16, 760, 240]), fF = G(1062, [118, -10, 250], [104, 1620, 270], [20, 700, 200]);

const warm = (c, r, a) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = rg(c, SUN[0], SUN[1] + 40, 30, r, [[0, ok(.985, .10, 92, a)], [.45, ok(.97, .10, 88, a * .42)], [1, ok(.95, .09, 80, 0)]]); c.fillRect(0, 0, W, H); c.fillStyle = rg(c, 1500, 1050, 60, 760, [[0, ok(.50, .09, 230, a * .42)], [1, ok(.55, .08, 215, 0)]]); c.fillRect(0, 0, W, H); c.restore(); };
function layers(R) {
  const tile = grainTile(R), out = [];
  // 0: 空
  { const [cv, c] = mk(W, H, .75);
    c.fillStyle = lg(c, 0, 0, 0, 700, [[0, ok(.80, .085, 232)], [.3, ok(.87, .065, 218)], [.56, ok(.93, .045, 170)], [.76, ok(.95, .05, 88)], [1, ok(.93, .06, 60)]]); c.fillRect(0, 0, W, H);
    c.fillStyle = rg(c, SUN[0], SUN[1], 0, 780, [[0, ok(.985, .07, 92, .95)], [.16, ok(.965, .075, 82, .72)], [.42, ok(.94, .065, 62, .34)], [1, ok(.92, .05, 40, 0)]]); c.fillRect(0, 0, W, H);
    // 光の帯：太陽から放射。1本ずつ幅と濃さを変える
    c.save(); c.translate(...SUN); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + (R() - .5) * .12, w = .035 + R() * .06, l = 620 + R() * 620; c.fillStyle = rg(c, 0, 0, 50, l, [[0, ok(.985, .06, 90, .30)], [.5, ok(.97, .05, 82, .13)], [1, ok(.96, .04, 80, 0)]]); c.beginPath(); c.moveTo(Math.cos(a - w * .3) * 40, Math.sin(a - w * .3) * 40); c.lineTo(Math.cos(a - w) * l, Math.sin(a - w) * l); c.lineTo(Math.cos(a + w) * l, Math.sin(a + w) * l); c.lineTo(Math.cos(a + w * .3) * 40, Math.sin(a + w * .3) * 40); c.fill(); } c.restore();
    // 空の筆あと（太陽を囲む弧）
    { const P = paths(4); for (let i = 0; i < 300; i++) { const x = R() * W, y = R() * 640, a = Math.atan2(y - SUN[1], x - SUN[0]) + 1.57, l = 50 + R() * 110; lens(P[(R() * 4) | 0], x, y, l, 9 + R() * 14, a + (R() - .5) * .2); } fillAll(c, P, [ok(.80, .08, 240, .07), ok(.97, .05, 85, .10), ok(.92, .06, 25, .08), ok(.90, .07, 210, .09)]); }
    // 高い薄雲と、地平の遠い雲の帯
    for (const [x, y, w, h, a] of [[1130, 92, 520, 92, .55], [760, 170, 330, 60, .42], [1430, 250, 300, 70, .5]]) { const P = paths(3); for (let i = 0; i < 70; i++) { const u = R() * 2 - 1, v = R() * 2 - 1; lens(P[(R() * 3) | 0], x + u * w * .5, y + v * h * .4 * (1 - u * u) + u * 16, 30 + R() * 60, 3 + R() * 8, -.08 + R() * .1); } c.globalAlpha = a * .55; fillAll(c, P, [ok(.95, .035, 20), ok(.98, .02, 85), ok(.88, .05, 300)]); c.globalAlpha = 1; }
    for (const [x, y, w, h] of [[-70, 372, 430, 168], [600, 392, 390, 140], [940, 360, 520, 190], [1330, 380, 420, 170]]) { const [t, tc] = mk(w, h, .75); cloud(tc, R, w, h, [[.4, .9, .66, 1, .7, .36], [.5, 1, .7, .5, .8, .35], [.36, .66, 1, .6, .86, .42]][(w / 10 | 0) % 3], [[.86, .045, 320], [.92, .045, 20], [.965, .045, 70], [.985, .035, 88]]); c.globalAlpha = .86; c.drawImage(t, x, y, w, h); c.globalAlpha = 1; }
    // 太陽
    c.fillStyle = rg(c, SUN[0], SUN[1], 30, 210, [[0, ok(.985, .09, 95, .95)], [.35, ok(.975, .08, 88, .42)], [1, ok(.96, .07, 75, 0)]]); c.beginPath(); c.arc(...SUN, 210, 0, TAU); c.fill();
    c.fillStyle = ok(.955, .115, 88, .55); c.beginPath(); c.arc(...SUN, 76, 0, TAU); c.fill(); c.fillStyle = rg(c, SUN[0], SUN[1], 8, 62, [[0, ok(.99, .05, 100)], [.6, ok(.975, .095, 96)], [1, ok(.93, .15, 86)]]); c.beginPath(); c.arc(...SUN, 60, 0, TAU); c.fill();
    c.fillStyle = lg(c, 0, 640, 0, 760, [[0, ok(.93, .05, 100, 0)], [1, ok(.90, .06, 120, 1)]]); c.fillRect(0, 640, W, H - 640);
    grain(c, tile, .5); out.push({ canvas: cv, par: .06 }); }
  // 1: 遠い山・お城の丘・風車の丘
  { const [cv, c] = mk(W, H);
    hill(c, R, fM1, { dep: 150, st: [[.74, .065, 268], [.80, .06, 250], [.87, .055, 225], [.94, .045, 160]], n: 260, size: 26, rim: .7, mist: .75, mc: [.955, .045, 80], k: .7 });
    hill(c, R, fM2, { dep: 120, st: [[.72, .07, 215], [.79, .07, 195], [.86, .075, 165], [.94, .065, 120]], n: 320, size: 20, rim: .75, mist: .7, mc: [.955, .045, 95], k: .9 });
    { const P = paths(3); for (let x = -10; x < W; x += 5 + R() * 9) { const s = (fM2(x + 8) - fM2(x - 8)) / 16, r = 5 + R() * 6; lens(P[cl(((.5 - s) * 3 + R() - .5) | 0, 0, 2)], x, fM2(x) + 2 - r * .3, r * .75, r * .5, -1.5); } fillAll(c, P, [ok(.68, .07, 205), ok(.76, .08, 175), ok(.87, .08, 130)]); }
    // 遠い森の丘 A
    hill(c, R, fA, { dep: 170, st: haze(LEAF, .34), n: 700, size: 17, rim: .9, mist: .46, tuft: 5, k: 1.2, deco: c => {
      rows(c, R, fA, { cx: 900, n: 13, w0: 8, w1: 22, y0: 40, y1: 118, skew: 60, keys: ['pink', 'cream', 'white', 'lav', 'pink', 'yellow'] });
      path(c, x => fA(x), [[790, 3, 5], [772, 22, 8], [806, 44, 12], [770, 74, 19], [660, 110, 30], [640, 170, 44]]); c.fillStyle = ok(.90, .05, 160, .22); c.fillRect(0, 500, W, 400); } });
    castle(c, R, 802, fA(802) + 4, 1.18);
    for (let i = 0; i < 30; i++) { const x = 560 + i * 16 + R() * 14, u = Math.abs(x - 800); if (u < 44 || (u < 66 && R() < .7)) continue; const st = haze([GREEN, LIME, PINK, AQUA, GREEN][(R() * 5) | 0], .4); tree(c, R, x, fA(x) + 5 + R() * 16, 13 + R() * 9, st, { m: 9, lobes: 5, leaf: 3, h: .4, sh: .25, k: .5 }); }
    for (let i = 0; i < 16; i++) { const x = 60 + i * 28 + R() * 18; tree(c, R, x, fA(x) + 8 + R() * 14, 15 + R() * 11, haze([GREEN, AQUA, LIME, PEACH][(R() * 4) | 0], .36), { m: 9, lobes: 5, leaf: 3.2, h: .35, sh: .25, k: .5 }); }
    // 風車の丘 B
    hill(c, R, fB, { dep: 230, st: haze(LEAF, .16), n: 1000, size: 24, rim: 1, mist: .34, tuft: 9, k: 1.25, deco: c => {
      rows(c, R, fB, { cx: 1010, n: 15, w0: 9, w1: 27, y0: 14, y1: 150, skew: -120, s0: 2, s1: 5, keys: ['pink', 'white', 'coral', 'cream', 'pink', 'lav'] });
      path(c, x => fB(x), [[1190, 14, 8], [1160, 46, 13], [1196, 86, 20], [1310, 126, 29], [1400, 176, 42], [1420, 290, 62]]); } });
    for (const [x, d, r, st] of [[1385, 6, 36, PINK], [1432, 16, 30, LIME], [1068, 10, 30, GREEN], [1034, 22, 24, PINK], [1480, 30, 38, GREEN], [1536, 40, 44, AQUA], [1590, 48, 40, PEACH]]) tree(c, R, x, fB(x) + d, r, haze(st, .16), { m: 26, h: .55, k: .2 });
    mill(c, R, MILL[0], fB(MILL[0]) + 14, 226);
    for (const [x, d, r, st] of [[1296, 34, 20, PINK], [1132, 30, 17, LIME], [1328, 40, 16, LIME]]) bush(c, R, x, fB(x) + d, r, haze(st, .1), { m: 18, leaf: 3.4 });
    warm(c, 620, .42); grain(c, tile); out.push({ canvas: cv, par: .2 }); }
  // 2: 手前の丘たち
  { const [cv, c] = mk(W, H);
    hill(c, R, fC, { dep: 250, st: haze(LEAF, .07), n: 1100, size: 30, rim: 1, mist: .28, tuft: 12, k: 1.2, deco: c => {
      rows(c, R, fC, { cx: 610, n: 15, w0: 13, w1: 40, y0: 18, y1: 170, skew: 130, s0: 2.6, s1: 6.6, keys: ['yellow', 'cream', 'pink', 'white', 'sky', 'cream'] }); } });
    for (const [x, d, r, st, o] of [[40, 14, 60, GREEN], [222, 6, 56, GREEN], [288, 12, 52, PINK], [360, 20, 57, LIME, { fl: [[.70, .17, 20], [.86, .10, 40]] }], [436, 26, 43, AQUA], [496, 34, 34, PEACH]]) tree(c, R, x, fC(x) + d, r, haze(st, .06), { m: 44, ...o });
    sheep(c, R, 322, fC(322) + 84, 34, 0); sheep(c, R, 246, fC(246) + 112, 40, 0); sheep(c, R, 350, fC(350) + 134, 40, 1);
    hill(c, R, fD, { dep: 230, st: LEAF, n: 1100, size: 34, rim: .95, mist: .22, tuft: 15, k: 1.15, mc: [.86, .08, 130], deco: c => {
      path(c, x => fD(x), [[838, 1, 11], [800, 34, 18], [838, 70, 26], [890, 104, 36], [880, 160, 48]]);
      rows(c, R, fD, { cx: 1190, n: 15, w0: 17, w1: 50, y0: 12, y1: 160, skew: 110, s0: 3.2, s1: 7.6, keys: ['pink', 'cream', 'coral', 'white', 'lav', 'yellow'] }); } });
    for (const [x, d, r, st, o] of [[1560, 30, 66, GREEN], [1456, 34, 68, LIME, { fl: [[.70, .17, 20], [.86, .10, 40]] }], [1366, 30, 46, PINK], [640, 12, 30, GREEN]]) tree(c, R, x, fD(x) + d, r, st, { m: 50, ...o });
    for (const [x, d, r, st] of [[700, 14, 26, LIME], [600, 10, 34, PINK]]) bush(c, R, x, fD(x) + d, r, st, { m: 30 });
    hill(c, R, fE, { dep: 260, st: [[.48, .09, 172], [.58, .12, 154], [.69, .14, 140], [.80, .15, 125], [.90, .135, 111]], n: 1000, size: 40, rim: .8, mist: 0, tuft: 20, k: 1.1, deco: c => path(c, x => fE(x), [[884, 1, 40], [860, 30, 46], [770, 74, 58], [640, 116, 78], [600, 190, 110]]) });
    fence(c, 1096, 1300, fE);
    sprinkle(c, 260, () => { const x = R() * W, q = R(), e = Math.abs(x - 800) / 800; return [x, fE(x) + 8 + q * 110, x > 560 && x < 920 && Math.abs(x - mix(890, 610, cl(q * 1.05 - .1))) < 95 ? 0 : (2.6 + q * 4.2) * (e < .45 ? .8 : 1), ['white', 'cream', 'pink', 'sky'][(R() * 4) | 0]]; }, ['white', 'cream', 'pink', 'sky']);
    for (const [x, d, r, st] of [[330, 20, 46, LIME], [250, 34, 56, PINK], [1290, 14, 42, LIME], [1366, 30, 50, AQUA]]) bush(c, R, x, fE(x) + d, r, st, { m: 44 });
    warm(c, 800, .30); grain(c, tile); out.push({ canvas: cv, par: .45 }); }
  // 3: 手前の草花と左右の木
  { const [cv, c] = mk(W, H, 1.4);
    front(c, R); grain(c, tile); out.push({ canvas: cv, par: .6 }); }
  return out;
}
function path(c, f, pts) {                               // うねる小道。pts=[x, 縁からの深さ, 幅]
  const N = 40, L = [], Q = []; for (let i = 0; i <= N; i++) { const t = i / N * (pts.length - 1), k = Math.min(t | 0, pts.length - 2), u = t - k, a = pts[Math.max(0, k - 1)], b = pts[k], d = pts[k + 1], e = pts[Math.min(pts.length - 1, k + 2)], cr = j => .5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u * u * u), x = cr(0), y = f(x) + cr(1), w = cr(2); L.push([x - w, y]); Q.push([x + w, y]); }
  const draw = (g, k, dy) => { c.beginPath(); L.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](mix(Q[i][0], p[0], k), p[1] + dy)); for (let i = N; i >= 0; i--) c.lineTo(mix(L[i][0], Q[i][0], k), Q[i][1] + dy); c.closePath(); c.fillStyle = g; c.fill(); };
  draw(ok(.55, .10, 150, .55), 1.12, 3); draw(ok(.90, .065, 82), 1, 0); draw(ok(.965, .045, 92, .8), .62, -1);
}
function fence(c, x0, x1, f) {                           // 白い木の柵（左が朝日、右が影）
  for (const o of [-30, -14]) { c.fillStyle = ok(.86, .045, 60); c.beginPath(); for (let x = x0; x <= x1; x += 10) c.lineTo(x, f(x) + o); for (let x = x1; x >= x0; x -= 10) c.lineTo(x, f(x) + o + 6); c.fill(); }
  for (let x = x0; x <= x1; x += 21) { const y = f(x) + 6; c.fillStyle = ok(.42, .075, 200, .3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 12, y); c.lineTo(x + 40, y + 13); c.lineTo(x + 26, y + 13); c.fill(); c.fillStyle = lg(c, x, 0, x + 12, 0, [[0, ok(.985, .035, 92)], [.55, ok(.94, .04, 70)], [1, ok(.76, .06, 320)]]); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 40); c.quadraticCurveTo(x + 6, y - 52, x + 12, y - 40); c.lineTo(x + 12, y); c.fill(); }
}
function sheep(c, R, x, y, s, fl) {                      // 草を食むひつじ（まんまる・目は閉じて笑う）
  shadow(c, x + s * .5, y + s * .02, s * 1.2, s * .18, .34); c.save(); c.translate(x, y); if (fl) c.scale(-1, 1); const lt = fl ? .5 : -.5;
  c.fillStyle = ok(.56, .06, 30); for (const u of [-.42, -.2, .2, .4]) { c.beginPath(); rr(c, u * s - s * .06, -s * .36, s * .13, s * .38, s * .06); c.fill(); }
  const B = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; B.push([Math.cos(a) * s * .48, -s * .68 + Math.sin(a) * s * .27, s * .27]); } B.push([0, -s * .7, s * .42]);
  for (const [X, Y, r] of B) { c.fillStyle = rg(c, X + lt * r, Y - r * .5, r * .1, r * 1.5, [[0, ok(.99, .025, 92)], [.5, ok(.96, .03, 70)], [1, ok(.80, .06, 300)]]); c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill(); }
  c.fillStyle = ok(.72, .08, 20); c.beginPath(); c.ellipse(s * .5, -s * .86, s * .12, s * .06, .5, 0, TAU); c.fill(); c.fillStyle = rg(c, s * .7, -s * .76, 1, s * .32, [[0, ok(.93, .05, 50)], [1, ok(.78, .08, 25)]]); c.beginPath(); c.ellipse(s * .72, -s * .68, s * .2, s * .24, -.25, 0, TAU); c.fill();
  c.fillStyle = ok(.97, .03, 85); c.beginPath(); c.arc(s * .62, -s * .92, s * .13, 0, TAU); c.fill(); c.strokeStyle = ok(.42, .07, 340); c.lineWidth = Math.max(1, s * .04); c.lineCap = 'round'; c.beginPath(); c.arc(s * .76, -s * .72, s * .055, .2, 2.9); c.stroke(); c.fillStyle = ok(.80, .12, 10, .7); c.beginPath(); c.arc(s * .74, -s * .59, s * .05, 0, TAU); c.fill(); c.restore();
}
function rows(c, R, f, o) {                              // 花畑のうね。奥で細く手前で広がる、ふっくらした帯
  const D = {}, M = {}, L = {}, S = new Path2D; for (const k of o.keys) D[k] = new Path2D, M[k] = new Path2D, L[k] = new Path2D;
  for (let i = 0; i < o.n; i++) { const k = o.keys[i % o.keys.length], j = i - (o.n - 1) / 2, q = Math.abs(j) / o.n * 2, e = Math.sqrt(Math.max(0, 1 - q * q * .82)); let v = (1 - e) * .32 + R() * .02; const end = .62 + e * .38 - R() * .04;
    while (v < end) { const g = mix(o.w0, o.w1, v), s = g * .2, x = o.cx + j * g + o.skew * v * v, y = f(x) + mix(o.y0, o.y1, v ** 1.2); v += s / (o.y1 - o.y0) * .72; lens(S, x + g * .22, y + s * .9, g * .42, s * .7, .1);
      for (let n = 0; n < 4; n++) { const u = n / 3 - .5 + (R() - .5) * .2, X = x + u * g * .52, Y = y + (R() - .5) * s * .9, r = s * (.7 + R() * .35); lens(u > .12 ? D[k] : M[k], X, Y, r, r * .72, R() * 3); if (u < .2) lens(L[k], X - r * .2, Y - r * .4, r * .62, r * .42, R() * 3); } } }
  c.fillStyle = ok(.46, .09, 170, .6); c.fill(S); for (const [A, t] of [[D, 0], [M, 1], [L, 2]]) for (const k in A) { const z = FC[k][t]; c.fillStyle = t ? ok(...z) : ok(mix(z[0], FC[k][1][0], .45), mix(z[1], FC[k][1][1], .4), z[2]); c.fill(A[k]); }
}
function nook(c, x, y) {                                 // 幹のうろの丸窓。中はあたたかい灯り
  c.fillStyle = ok(.40, .065, 15, .6); c.beginPath(); c.ellipse(x + 4, y + 5, 27, 36, .08, 0, TAU); c.fill(); c.fillStyle = lg(c, x - 26, 0, x + 26, 0, [[0, ok(.62, .09, 48)], [1, ok(.88, .09, 78)]]); c.beginPath(); c.ellipse(x, y, 26, 34, .06, 0, TAU); c.fill();
  c.fillStyle = rg(c, x, y + 8, 2, 30, [[0, ok(.96, .11, 95)], [.6, ok(.86, .15, 74)], [1, ok(.66, .14, 48)]]); c.beginPath(); c.ellipse(x, y, 18, 26, .06, 0, TAU); c.fill(); c.strokeStyle = ok(.62, .085, 44); c.lineWidth = 4; c.beginPath(); c.moveTo(x + 1, y - 26); c.lineTo(x - 1, y + 26); c.moveTo(x - 18, y); c.lineTo(x + 18, y); c.stroke();
  sprinkle(c, 7, i => [x - 24 + i * 8, y + 36 + (i % 2) * 5, 7, ['pink', 'white', 'yellow'][i % 3]], ['pink', 'white', 'yellow']);
}
function birdhouse(c, R, x, y) {                         // 枝から下がる巣箱
  c.strokeStyle = ok(.60, .07, 45); c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 130); c.lineTo(x, y - 40); c.stroke();
  c.fillStyle = lg(c, x - 30, 0, x + 30, 0, [[0, ok(.985, .045, 92)], [.5, ok(.92, .07, 78)], [1, ok(.70, .09, 45)]]); c.beginPath(); c.moveTo(x - 27, y + 30); c.lineTo(x - 31, y - 14); c.lineTo(x, y - 40); c.lineTo(x + 31, y - 14); c.lineTo(x + 27, y + 30); c.closePath(); c.fill();
  c.fillStyle = rg(c, x - 3, y - 3, 1, 13, [[0, ok(.42, .07, 20)], [1, ok(.55, .08, 35)]]); c.beginPath(); c.arc(x, y - 2, 11, 0, TAU); c.fill(); c.strokeStyle = ok(.80, .09, 70); c.lineWidth = 3; c.stroke(); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 16); c.lineTo(x, y + 22); c.stroke();
  for (const [q, a, b] of [[-1, .84, .72], [1, .66, .54]]) { c.fillStyle = lg(c, x, y - 48, x + q * 44, y - 4, [[0, ok(a, .13, 30)], [1, ok(b, .16, 22)]]); c.beginPath(); c.moveTo(x, y - 52); c.quadraticCurveTo(x + q * 24, y - 38, x + q * 45, y - 8); c.lineTo(x + q * 36, y - 3); c.quadraticCurveTo(x + q * 18, y - 28, x, y - 40); c.fill(); }
  c.fillStyle = lg(c, x - 34, 0, x + 34, 0, [[0, ok(.80, .09, 70)], [1, ok(.55, .08, 35)]]); c.beginPath(); rr(c, x - 34, y + 28, 68, 8, 4); c.fill(); sprinkle(c, 6, i => [x - 26 + i * 10.4, y + 28 - (i % 2) * 4, 6, ['white', 'pink'][i % 2]], ['white', 'pink']);
}
function front(c, R) {
  const edge = x => cl((Math.abs(x - 800) - 330) / 400);
  // 左の大きな木（額ぶち）
  c.save(); c.translate(128, 0); c.save(); c.beginPath(); c.moveTo(-60, 1075); c.bezierCurveTo(10, 960, -6, 700, -26, 430); c.lineTo(-24, 200); c.lineTo(34, 210); c.bezierCurveTo(30, 420, 50, 760, 128, 1062); c.quadraticCurveTo(30, 1050, -60, 1075); c.fillStyle = lg(c, -20, 0, 80, 0, [[0, ok(.46, .065, 18)], [.6, ok(.58, .08, 48)], [1, ok(.84, .10, 76)]]); c.fill(); c.clip(); { const P = paths(3); for (let i = 0; i < 220; i++) { const y = 220 + R() * 780, u = R(); lens(P[cl(Math.round(u * 2 + R() - .5), 0, 2)], -30 + u * 100 + (y - 500) * .06, y, 16 + R() * 26, 2 + R() * 2.4, 1.5 + (R() - .5) * .16); } fillAll(c, P, [ok(.38, .06, 10), ok(.56, .08, 45), ok(.84, .10, 78)]); } c.restore();
  nook(c, 26, 600); c.restore();
  // 草の段を奥から5段。中央は低く落ち着かせる
  const st = [[.47, .09, 172], [.57, .12, 154], [.68, .145, 139], [.80, .155, 124], [.91, .135, 110]], T = 6, col = ramp(st, T);
  for (let j = 0; j < 7; j++) {
    const oy = j * 36, P = paths(T); c.fillStyle = lg(c, 0, 940 + oy, 0, 1130 + oy, [[0, col[3 - (j > 3 ? 1 : 0)]], [.5, col[2]], [1, col[1]]]); c.beginPath(); c.moveTo(-10, H + 10); for (let x = -10; x <= W + 10; x += 14) c.lineTo(x, fF(x) + oy); c.lineTo(W + 10, H + 10); c.fill();
    for (let i = 0; i < 640; i++) { const x = R() * W, e = edge(x), q = R(), h = (15 + R() * 20) * (.6 + e * 1.5), s = (fF(x + 8) - fF(x - 8)) / 16, t = 2.0 - s * 2 + nz(x * 1.4, j * 90) * 1.6 + R() * 1.6 + e * .5 - q * 1.2; blade(P[cl(Math.round(t), 0, T - 1)], x, fF(x) + oy + q * 36 + 4, h, 1.8 + e * 1.6, (R() - .42) * h * .75); }
    fillAll(c, P, col);
    if (j < 6) sprinkle(c, 54, () => { let x = R() * W; if (edge(x) < .1 && R() < .55) x = x < 800 ? x * .4 : W - (W - x) * .4; const e = edge(x); return [x, fF(x) + oy + 2 + R() * 24 - e * 14, 3.4 + e * 4 + j * .6, ['white', 'cream', 'pink', 'sky', 'yellow'][(R() * 5) | 0]]; }, ['white', 'cream', 'pink', 'sky', 'yellow']);
    // 左右の大きめの花
    if (j === 1 || j === 3 || j === 5) for (let i = 0; i < 18; i++) { const sd = i & 1, u = 70 + R() ** 1.2 * 310, x = sd ? W - u : u, y = fF(x) + oy + 26, h = (72 + R() * 62) * (1.1 - u / 520), k = ['pink', 'white', 'yellow', 'coral', 'lav', 'cream', 'sky'][(R() * 7) | 0], lx = x + (R() - .5) * 18; stem(c, x, y, lx, y - h, 3.6, 24 + R() * 14); if (i % 3 === 0) tulip(c, lx, y - h + 3, 14 + R() * 5, k, (lx - x) * .012); else if (i % 3 === 1) cosmos(c, R, lx, y - h, 16 + R() * 8, k); else lupin(c, R, lx, y - h * .42, h * .72, 11 + R() * 3, k); }
  }
  // 中央下は玉が乗るので青緑を薄く重ねて静かに
  c.globalCompositeOperation = 'source-atop'; c.save(); c.translate(800, 1230); c.scale(1, .36); c.fillStyle = rg(c, 0, 0, 180, 720, [[0, ok(.52, .09, 185, .42)], [.55, ok(.53, .09, 178, .24)], [1, ok(.56, .09, 170, 0)]]); c.fillRect(-W, -720, W * 2, 900); c.restore(); c.globalCompositeOperation = 'source-over';
  c.fillStyle = lg(c, 150, 300, 250, 200, [[0, ok(.50, .075, 32)], [1, ok(.68, .09, 56)]]); c.beginPath(); c.moveTo(150, 372); c.quadraticCurveTo(170, 262, 246, 150); c.lineTo(236, 130); c.quadraticCurveTo(160, 220, 132, 330); c.fill();
  for (const [x, y, r, s] of [[20, 120, 130, GREEN], [130, 20, 150, GREEN], [284, -8, 96, GREEN], [112, 178, 108, LIME], [236, 104, 88, LIME]]) canopy(c, R, x, y, r, s, { m: 110, leaf: 13, lobes: 9, bl: ['pink', 'white', 'pink'], fn: 9 });
  birdhouse(c, R, 1434, 282);
  // 右の木（低め）：風車を隠さない
  for (const [x, y, r, s] of [[1560, 40, 130, GREEN], [1424, -14, 88, GREEN], [1590, 180, 90, LIME], [1476, 92, 74, LIME]]) canopy(c, R, x, y, r, s, { m: 100, leaf: 12, bl: ['white', 'yellow', 'white'], fn: 8 });
}

function sprites(R) {
  const S = {}, put = (n, w, h, f, s = 1) => { const [cv, c] = mk(w, h, s); f(c); S[n] = cv; };
  put('cloud', 512, 220, c => cloud(c, R, 512, 220, [.38, .7, 1, .74, .5, .72, .36]));
  put('blades', 440, 440, c => { c.translate(220, 220); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2);
    c.fillStyle = lg(c, -8, 0, 8, 0, [[0, ok(.80, .09, 70)], [1, ok(.50, .08, 30)]]); c.beginPath(); rr(c, -5, -212, 10, 212, 4); c.fill();
    c.fillStyle = lg(c, 6, 0, 58, 0, [[0, ok(.86, .06, 50)], [.4, ok(.97, .04, 88)], [1, ok(.93, .05, 70)]]); c.beginPath(); c.moveTo(6, -60); c.lineTo(46, -52); c.quadraticCurveTo(64, -130, 56, -206); c.lineTo(6, -208); c.closePath(); c.fill();
    for (const [a, b] of [[-206, -172], [-140, -106]]) { c.fillStyle = lg(c, 6, 0, 58, 0, [[0, ok(.64, .15, 22)], [1, ok(.80, .13, 34)]]); c.beginPath(); c.moveTo(6, a); c.lineTo(57, a); c.quadraticCurveTo(60, (a + b) / 2, 58, b); c.lineTo(6, b); c.fill(); }
    c.strokeStyle = ok(.60, .085, 48); c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(6, -60); c.lineTo(46, -52); c.quadraticCurveTo(64, -130, 56, -206); c.lineTo(6, -208); for (let y = -172; y < -60; y += 34) { const q = (y + 206) / 154; c.moveTo(6, y); c.lineTo(mix(57, 50, q * q), y); } c.moveTo(32, -207); c.lineTo(28, -57); c.stroke(); c.restore(); }
    c.fillStyle = rg(c, -7, -8, 1, 24, [[0, ok(.96, .08, 92)], [.5, ok(.82, .13, 72)], [1, ok(.56, .12, 40)]]); c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.fill(); }, 1.16);
  // 蝶の右の羽（明るい地。tint で色替え）
  put('wing', 150, 200, c => { const up = () => { c.beginPath(); c.moveTo(4, 104); c.bezierCurveTo(16, 40, 70, 2, 116, 14); c.bezierCurveTo(156, 28, 146, 96, 96, 112); c.bezierCurveTo(62, 122, 24, 118, 4, 104); }, lo = () => { c.beginPath(); c.moveTo(4, 106); c.bezierCurveTo(44, 104, 104, 118, 104, 152); c.bezierCurveTo(102, 190, 60, 200, 40, 178); c.bezierCurveTo(20, 158, 10, 130, 4, 106); };
    for (const [p, x, y, r] of [[lo, 20, 112, 96], [up, 24, 96, 128]]) { p(); c.fillStyle = rg(c, x, y, 6, r, [[0, ok(.97, .05, 95)], [.5, ok(.985, .02, 90)], [.78, ok(.95, .03, 60)], [1, ok(.80, .07, 330)]]); c.fill(); c.save(); c.clip(); c.lineWidth = 11; c.strokeStyle = ok(.70, .09, 320, .75); c.stroke(); c.restore(); }
    c.strokeStyle = ok(.78, .07, 330, .6); c.lineWidth = 2.6; c.lineCap = 'round'; for (const [x, y] of [[96, 34], [118, 62], [92, 92], [78, 148], [48, 164]]) { c.beginPath(); c.moveTo(14, 106); c.quadraticCurveTo((14 + x) / 2, (106 + y) / 2 - 8, x, y); c.stroke(); }
    for (const [x, y, r] of [[104, 44, 12], [120, 76, 7], [70, 152, 11], [46, 172, 6]]) { c.fillStyle = ok(.99, .03, 95); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = ok(.84, .10, 60, .8); c.beginPath(); c.arc(x, y, r * .5, 0, TAU); c.fill(); } });
  put('bod', 60, 150, c => { c.strokeStyle = ok(.45, .07, 330); c.lineWidth = 3; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(30, 46); c.quadraticCurveTo(30 + s * 6, 20, 30 + s * 19, 13); c.stroke(); c.fillStyle = ok(.70, .13, 20); c.beginPath(); c.arc(30 + s * 19, 12, 5, 0, TAU); c.fill(); } c.fillStyle = lg(c, 20, 0, 42, 0, [[0, ok(.74, .09, 40)], [1, ok(.45, .08, 330)]]); c.beginPath(); c.ellipse(30, 94, 8, 40, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(30, 52, 12, 0, TAU); c.fill(); });
  const tall = (n, f) => put(n, 200, 420, f);
  tall('tulip', c => { stem(c, 100, 416, 104, 130, 9, 128); tulip(c, 104, 138, 54, 'pink', .03); }); tall('cosmo', c => { stem(c, 100, 416, 98, 100, 8, 104); for (const [y, q, l] of [[300, -1, 58], [262, 1, 50], [226, -1, 38]]) { c.beginPath(); c.moveTo(100, y); c.bezierCurveTo(100 + q * l * .3, y - l * .7, 100 + q * l, y - l * .8, 100 + q * l * 1.15, y - l * .9); c.bezierCurveTo(100 + q * l, y - l * .2, 100 + q * l * .5, y + l * .08, 100, y); c.fillStyle = lg(c, 40, y - l, 160, y, [[0, ok(.86, .15, 118)], [.5, ok(.70, .15, 136)], [1, ok(.52, .11, 160)]]); c.fill(); } cosmos(c, R, 98, 98, 88, 'white', .9, .2); });
  // 咲く花だまり（p で育つ）
  const patch = (n, keys, seed) => put(n, 480, 260, c => { const P = paths(5), by = u => 238 - u * u * 46, col = ramp(LEAF, 5);
    for (let i = 0; i < 330; i++) { const u = (R() + R() - 1) * 1.02, q = R(), h = (40 + R() * 92) * (1 - u * u * .62); blade(P[cl(Math.round(3 - u * 1.1 + R() * 2 - 1.2 - q * 2.2), 0, 4)], 240 + u * 205, by(u) - 26 + q * 34 * (1 - u * u * .5), h * (1 - q * .45), 3.2, (u * .4 + (R() - .5) * .6) * h * .8); } fillAll(c, P, col);
    const F = []; for (let i = 0; i < 23; i++) { const u = ((i + .5) / 23 * 2 - 1) + (R() - .5) * .1, q = ((i * 7 + seed) % 5) / 4; F.push([240 + u * 194, by(u) - 14 - (1 - u * u * .75) * (26 + q * 132), 17 + R() * 11 + (1 - q) * 6, keys[(i * 3 + seed) % keys.length], i, u]); } F.sort((a, b) => a[1] - b[1]);
    for (const [x, y, s, k, i, u] of F) stem(c, 240 + (x - 240) * .86, by(u) - 4, x, y, 3.2); for (const [x, y, s, k, i] of F) i % 4 === seed % 4 ? tulip(c, x, y + s * .6, s * .82, k, (x - 240) * .0012) : cosmos(c, R, x, y, s, k, .84);
    const Q = paths(3); for (let i = 0; i < 120; i++) { const u = (R() + R() - 1) * .98; blade(Q[(R() * 3) | 0], 240 + u * 205, by(u) + 4 + R() * 10, 20 + R() * 26, 3, (R() - .5) * 26); } fillAll(c, Q, [ok(.52, .11, 158), ok(.60, .13, 148), ok(.69, .145, 138)]); });
  patch('patchA', ['pink', 'white', 'cream', 'coral'], 1); patch('patchB', ['yellow', 'sky', 'white', 'lav'], 2);
  put('puff', 300, 300, c => { const N = 31, F = []; for (let i = 0; i < N; i++) { const a = i * 2.4 + R() * .5, v = Math.sqrt((i + .5) / N) * (104 + 26 * Math.sin(a * 3 + 1)) * (.82 + R() * .3); F.push([150 + Math.cos(a) * v, 150 + Math.sin(a) * v * .9, 10 + R() * 10 - (v > 95 ? 3 : 0), R() < .66 ? 'pink' : 'white']); } for (const [x, y, q, k] of F) { c.fillStyle = ok(.42, .09, 170, .28); c.beginPath(); c.ellipse(x + 4, y + 6, q * .95, q * .8, 0, 0, TAU); c.fill(); cosmos(c, R, x, y, q, k, .92); } });
  // 前で揺れる枝
  put('branch', 360, 300, c => { c.strokeStyle = ok(.52, .08, 42); c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(24, 24); c.quadraticCurveTo(150, 36, 300, 210); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(150, 72); c.quadraticCurveTo(170, 150, 150, 220); c.stroke();
    const P = paths(6); for (let i = 0; i < 90; i++) { const b = i % 3 === 0, v = R(), X = b ? mix(152, 150, v) + Math.sin(v * 3) * 14 : mix(20, 306, v), Y = b ? mix(80, 226, v) : 20 + 200 * v ** 1.9; const a = .7 + R() * 1.7, l = 19 + R() * 10; lens(P[cl(Math.round(4.2 - a * 1.4 + R() * 2), 0, 5)], Math.max(l + 3, X + Math.cos(a) * l), Y + Math.sin(a) * l, l, l * .3, a); } fillAll(c, P, ramp(LEAF, 6)); for (const [x, y] of [[27, 30], [120, 74], [196, 118], [262, 176], [306, 224], [150, 178], [148, 236], [70, 44]]) cosmos(c, R, x, y, 21 + R() * 5, 'pink', .88); });
  put('ray', 512, 128, c => { const im = c.createImageData(512, 128), d = im.data; for (let y = 0; y < 128; y++) for (let x = 0; x < 512; x++) { const u = x / 511, w = .10 + u * .88, v = Math.abs(y - 63.5) / 63.5 / w, a = v < 1 ? (1 - v * v) ** 2 * Math.min(1, u * 7) * (1 - u) ** 1.2 : 0, j = (y * 512 + x) * 4; d[j] = 255; d[j + 1] = 232; d[j + 2] = 176; d[j + 3] = a * 255; } c.putImageData(im, 0, 0); });
  put('petal', 64, 64, c => { c.translate(32, 32); c.beginPath(); c.moveTo(-24, 4); c.bezierCurveTo(-14, -22, 14, -22, 26, -6); c.quadraticCurveTo(20, 0, 25, 7); c.bezierCurveTo(8, 22, -14, 18, -24, 4); c.fillStyle = lg(c, -20, -18, 16, 18, [[0, ok(.97, .03, 30)], [.5, ok(.88, .08, 5)], [1, ok(.74, .13, 355)]]); c.fill(); });
  return S;
}


// ---- 動く物 ----
// 咲く場所 [x, 縁からの深さ, 幅, 種類(0,1 花だまり 2 木の花), 層, 反転, 丘]。並びは咲く順：手前から始まり、山が積もるにつれ奥の丘と木へ
const BLOOM = [[262, 34, 230, 0, 3, 0, fF], [1338, 34, 230, 1, 3, 1, fF], [470, 48, 158, 1, 2, 0, fE], [150, 60, 200, 2, 3, 0], [1096, 62, 150, 0, 2, 1, fE], [360, 60, 180, 1, 3, 1, fF], [1236, 60, 180, 0, 3, 0, fF], [1492, 66, 176, 2, 3, 1], [604, 32, 132, 0, 2, 0, fE], [966, 26, 124, 1, 2, 1, fE],
  [360, 0, 112, 2, 2, 0], [724, 46, 122, 0, 2, 1, fD], [944, 46, 112, 1, 2, 0, fD], [250, 116, 170, 2, 3, 1], [1456, 0, 132, 2, 2, 1], [236, 160, 140, 1, 2, 0, fC], [1284, 84, 120, 0, 1, 0, fB], [1112, 60, 98, 1, 1, 1, fB], [684, 60, 92, 0, 1, 0, fA], [752, 66, 112, 0, 2, 1, fC]];
for (const b of BLOOM) b[1] = b[6] ? b[1] + b[6](b[0]) : b[1] || (b[0] < 800 ? fC(360) + 20 - 57 * 1.37 : fD(1456) + 34 - 68 * 1.37);
const ORDER = BLOOM.map((b, i) => i).sort((a, b) => (BLOOM[b][3] === 2) - (BLOOM[a][3] === 2) || BLOOM[a][1] - BLOOM[b][1]);   // 木の花→奥の花→手前の花
const grow = new Float32Array(BLOOM.length); let last = -9;
const TALL = []; for (let i = 0; i < 8; i++) { const sd = i & 1, u = [150, 206, 262, 178][i >> 1], x = sd ? W - u - 6 : u + 4; TALL.push([x, fF(x) + 96 + (i % 3) * 14, 96 + (i * 37 % 40), i]); }
const CL = [[.05, 120, 430, 8, 0], [.42, 222, 270, 12, 1], [.74, 84, 350, 9.5, 1], [.9, 268, 250, 13, 0]];
const BF = [[[1, .92, .96], 392, 560, 0], [[.72, .9, 1], 1080, 600, 2.1], [[1, .93, .62], 760, 470, 4.2]].map((b, i) => (b[0] = [oklin(.84, .13, 8), oklin(.84, .11, 235), oklin(.92, .13, 92)][i].map(v => Math.pow(v, 1 / 2.2)), b));
const O = { rot: 0, alpha: 1, add: 0, flip: false, tint: [1, 1, 1] }, ONE = [1, 1, 1];
const spr = (d, t, x, y, w, h, rot = 0, alpha = 1, flip = false, add = 0, tint = ONE) => { O.rot = rot; O.alpha = alpha; O.flip = flip; O.add = add; O.tint = tint; d.sprite(t, x, y, w, h, O); };
const foot = (d, t, x, y, w, h, rot, alpha = 1, flip = false) => spr(d, t, x - Math.sin(rot) * h * .5, y - Math.cos(rot) * h * .5, w, h, rot, alpha, flip);   // 根もとを軸に傾ける
const wind = (x, t, e) => (Math.sin(t * 1.1 - x * .006) * .6 + Math.sin(t * 2.3 - x * .013) * .28 + Math.sin(t * 3.7 + x) * .08) * (1 + e * .9);
let seen = 0;
function tick(t, p) {                                     // 花の育ち。1フレーム1回だけ進める
  const dt = t - last; if (!dt) return; const snap = dt < 0 || dt > .5; last = t;
  for (let i = 0; i < grow.length; i++) { const to = cl((p - (i + .4) / (grow.length + .6)) * 14); grow[i] = snap ? to : grow[i] + cl(to - grow[i], -dt * .9, dt * .9); }
}
function after(k, d, S, t, st) {
  tick(t, st.p || 0);
  const e = st.excite || 0;
  if (k === 0) { seen = t; for (const [o, y, w, v, n] of CL) { const x = ((o * 2200 + t * v) % 2200) - 300; spr(d, S.cloud, x, y + Math.sin(t * .2 + o * 9) * 5, w, w * .43, 0, .96, !!n); } }
  if (k === 1) bloom(d, S, t, e, 1);
  if (k === 1) spr(d, S.blades, MILL[0], MILL[1], BL, BL, -(t * .42), 1);
  if (k === 2) bloom(d, S, t, e, 2);
  if (k === 3) near(d, S, t, e);
}
function near(d, S, t, e) {
  bloom(d, S, t, e, 3);
  for (const [x, y, h, i] of TALL) foot(d, i % 3 === 1 ? S.cosmo : S.tulip, x, y, h * .476, h, wind(x, t, e) * .075, 1, !!(i & 1));
  spr(d, S.branch, 358 + wind(200, t, e) * 5, 158 + wind(260, t, e) * 3, 220, 183, wind(200, t, e) * -.04);
}
function bloom(d, S, t, e, lay) {
  for (const i of ORDER) { const b = BLOOM[i], g = grow[i]; if (b[4] !== lay || g < .01) continue; const u = 1 - g, s = 1 + 2.2 * -(u ** 3) + 1.2 * u * u, h = b[2] * .54; if (b[3] === 2) { spr(d, S.puff, b[0], b[1], b[2] * mix(.7, 1, s), b[2] * mix(.7, 1, s), wind(b[0], t, e) * .02, Math.min(1, g * 2), !!b[5]); continue; } foot(d, b[3] ? S.patchB : S.patchA, b[0], b[1] + h * .05, b[2] * mix(.6, 1, s), h * s, wind(b[0], t, e) * .035, Math.min(1, g * 4), !!b[5]); }
}
function draw(d, S, t, st) {
  const e = st.excite || 0, p = st.p || 0;
  tick(t, p);
  if (seen !== t) { // after() が呼ばれない組み立てでも破綻しないように
    for (const [o, y, w, v, n] of CL) { const u = (o + t * v / 1500) % 1, x = 330 + u * 960; spr(d, S.cloud, x, y * .8, w * .8, w * .8 * .43, 0, .95 * sm(Math.min(u, 1 - u) * 7), !!n); }
    spr(d, S.blades, MILL[0], MILL[1], BL, BL, -(t * .42), 1); bloom(d, S, t, e, 1); bloom(d, S, t, e, 2); near(d, S, t, e);
  }
  for (let i = 0; i < 4; i++) { const a = .18 + i * .3 + Math.sin(t * .07 + i * 2) * .07, l = 900 + i * 60, al = (.15 + .07 * Math.sin(t * .4 + i * 1.7)) * (1 + e * .4 + p * .3); spr(d, S.ray, SUN[0] + Math.cos(a) * l * .5, SUN[1] + Math.sin(a) * l * .5, l, 190 + i * 24, -a, al, false, 1); }
  // 花びら：いつも2枚、にぎやかだと増える
  for (let i = 0; i < 8; i++) { const al = cl((i < 2 ? .9 : (e * 1.5 + p * .3 - i * .1) * 2)); if (al < .02) continue; const q = st.rnd ? st.rnd[i * 3 % 64] : i * .37 % 1, u = (t * (.035 + q * .02) + q * 7) % 1, x = 150 + q * 900 + u * 420 + Math.sin(t * .9 + i) * 40, y = 120 + u * 860; spr(d, S.petal, x, y, 24 + q * 10, (24 + q * 10) * (.45 + .55 * Math.abs(Math.sin(t * 1.3 + i * 2))), t * .7 + i, al * sm(Math.min(u, 1 - u) * 8)); }
  // 蝶：8の字に舞い、進行方向へ傾く
  for (let i = 0; i < 3; i++) { const [tn, X, Y, ph] = BF[i], v = t * (.34 + i * .05) + ph + e * .3, x = X + Math.sin(v) * 190 + Math.sin(v * 2.7) * 26, y = Y + Math.sin(v * 2) * 66 + Math.sin(t * 2.4 + ph) * 9, tilt = -Math.cos(v) * .55, f = Math.abs(Math.cos(t * (6.2 + e * 5) + ph)) * .82 + .18, s = [66, 58, 50][i], cs = Math.cos(tilt), sn = Math.sin(tilt), hw = s * .75 * f;
    for (const sd of [-1, 1]) spr(d, S.wing, x + sd * hw * .5 * cs, y - sd * hw * .5 * sn, hw, s, tilt, 1, sd < 0, 0, tn);
    spr(d, S.bod, x, y, s * .3, s * .75, tilt); }
}

export const env = { key: oklin(.97, .06, 82).map(v => v * 1.12), keyDir: [-.52, .68, .52], sky: oklin(.86, .07, 225).map(v => v * .78), ground: oklin(.76, .13, 128).map(v => v * .62), shadow: oklin(.36, .075, 285), glow: .06 };
export default { env, layers, sprites, after, draw };
