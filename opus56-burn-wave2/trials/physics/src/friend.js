// おともだち4種（0 ユニコーン 1 うさぎ 2 ねこ 3 くま）— 部品の造形（画素ごとの陰影＋毛の筆）と動き。
// 部品の座標は「体の中心が原点・1単位=世界1px・y は下向き」。回転はどこでも見た目の反時計回りが正。
import { ok, oklin } from './color.js';

export const FRIENDS = 4;
const R0 = 44, BASE = 41;                              // 物理の半径 / つぶれる時に動かない足もとの高さ
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const sst = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lcg = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

/* ───────── 色：OKLab で混ぜる ───────── */
const lab = (L, C, H) => [L, C * Math.cos(H * Math.PI / 180), C * Math.sin(H * Math.PI / 180)];
const mix3 = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)];
const ENC = new Uint8Array(4097); for (let i = 0; i <= 4096; i++) { const v = i / 4096; ENC[i] = Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); }
const e8 = v => ENC[v <= 0 ? 0 : v >= 1 ? 4096 : (v * 4096) | 0];
function putLab(D, i, L, a, b, A) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  D[i] = e8(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s); D[i + 1] = e8(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
  D[i + 2] = e8(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s); D[i + 3] = A <= 0 ? 0 : A >= 1 ? 255 : A * 255;
}

/* ───────── 形：高さのある塊。d=縁からの深さ, z=ふくらみ ───────── */
const G = { d: 0, z: 0, h: 0 };
function ell(x, y, cx, cy, rx, ry, rz) {
  const u = (x - cx) / rx, v = (y - cy) / ry, q = Math.hypot(u, v), g = Math.hypot(u / rx, v / ry) || 1e-6;
  G.d = q > 0.2 ? (1 - q) * q / g : Math.min(rx, ry); G.z = q < 1 ? rz * Math.sqrt(1 - q * q) : (1 - q) * rz;
}
function cone(x, y, ax, ay, ra, bx, by, rb, k = 1) {
  const dx = bx - ax, dy = by - ay, h = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)), r = mix(ra, rb, h), q = Math.hypot(x - ax - dx * h, y - ay - dy * h);
  G.h = h; G.d = r - q; G.z = q < r ? k * Math.sqrt(r * r - q * q) : (r - q) * k;
}
const dent = (m, k) => { G.z -= m * k; };              // 耳の内側などのくぼみ
function smax(d1, z1, kd, kz) {                       // G と (d1,z1) のなめらかな合体
  let h = Math.max(kd - Math.abs(G.d - d1), 0) / kd; G.d = Math.max(G.d, d1) + h * h * kd * 0.25;
  h = Math.max(kz - Math.abs(G.z - z1), 0) / kz; G.z = Math.max(G.z, z1) + h * h * kz * 0.25;
}

// ふわふわの塊を焼く。paint(x,y) → 素の色[L,a,b]。上から左寄りの光・日陰は紫がかった濃い色・縁の産毛の光・下の照り返し
const LX = -0.38, LY = -0.72, LZ = 0.58; let TINT = [0.03, -0.02];   // TINT: 日陰でにじむ色（種類ごと）
function plush(box, S, shape, paint, o = {}) {
  const [x0, y0, x1, y1] = box, W = Math.ceil((x1 - x0) * S), H = Math.ceil((y1 - y0) * S), c = cv(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), P = im.data;
  const Z = new Float32Array(W * H), D = new Float32Array(W * H), depth = o.depth ?? 1, gloss = o.gloss || 0, fade = o.fade, [ta, tb] = o.tint || TINT;
  for (let j = 0, i = 0; j < H; j++) for (let k = 0; k < W; k++, i++) { shape(x0 + (k + 0.5) / S, y0 + (j + 0.5) / S); D[i] = G.d; Z[i] = Math.max(G.z, -2) * depth; }
  const soft = o.soft ?? 0.5;                          // 縁のなだらかさ（単位）
  for (let j = 0, i = 0; j < H; j++) for (let k = 0; k < W; k++, i++) {
    const d = D[i]; if (d < -1.2) continue;
    const x = x0 + (k + 0.5) / S, y = y0 + (j + 0.5) / S, e = 1;
    let nx = -(Z[k < W - e ? i + e : i] - Z[k > e ? i - e : i]) * S / 2, ny = -(Z[j < H - e ? i + W : i] - Z[j > e ? i - W : i]) * S / 2; const m = 1 / Math.hypot(nx, ny, 1); nx *= m; ny *= m; const nz = m;
    const B = paint(x, y, nx, ny, nz, d), dif = nx * LX + ny * LY + nz * LZ, v = sst(-0.62, 0.92, dif);
    let L = B[0], a = B[1], b = B[2]; const sh = (1 - v), hi = sst(0.62, 1, v);
    L -= sh * (0.13 + 0.13 * sh) * (o.shade ?? 1); a = a * (1 + 0.35 * sh) + ta * sh; b = b * (1 + 0.15 * sh) + tb * sh; // 日陰は色が濃くなり、少し紫へ
    L += (0.985 - L) * hi * 0.42; a *= 1 - 0.40 * hi; b *= 1 - 0.32 * hi;
    const top = cl(-ny * 0.9 - 0.12) * (o.top ?? 0.34); L += (0.985 - L) * top; a *= 1 - top * 0.3; b *= 1 - top * 0.25;
    const edge = (1 - nz) ** 2, up = cl(0.55 - ny * 0.6), bounce = edge * cl(ny) * 0.75;
    L += (0.97 - L) * edge * up * 0.55; a *= 1 - edge * up * 0.25; b *= 1 - edge * up * 0.25;             // 産毛に光が回る
    L += (0.91 - L) * bounce * 0.7; a += (0.060 - a) * bounce * 0.5; b += (0.030 - b) * bounce * 0.5;    // 下からの照り返し（桃色）
    if (gloss) { const s = Math.pow(cl(nx * -0.33 + ny * -0.52 + nz * 0.79), 26) * gloss; L += (0.99 - L) * s; a *= 1 - s * 0.8; b *= 1 - s * 0.8; }
    putLab(P, i * 4, L, a, b, sst(-soft, soft, d) * (fade ? fade(x, y, d) : 1));
  }
  g.putImageData(im, 0, 0);
  if (o.fur) {                                         // 毛の筆：根もとの色を拾い、流れに沿って先細りに置く。縁では外へはみ出す
    const { n = 1200, edge = 500, len = 6, w = 1.1, dir, amt = 0.034, a = 0.42 } = o.fur, R = o.R; g.lineCap = 'round';
    for (let q = 0, tries = 0; q < n + edge && tries < 60000; tries++) {
      const k = (R() * W) | 0, j = (R() * H) | 0, i = j * W + k, d = D[i], onEdge = q >= n; if (d < 0.4 || (onEdge && d > 2.0) || P[i * 4 + 3] < 150) continue; q++;
      const x = x0 + k / S, y = y0 + j / S; let dx = 0, dy = 1; if (dir) { const v = dir(x, y); dx = v[0]; dy = v[1]; } const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
      let near = 1; if (d < 5 && k > 1 && j > 1 && k < W - 2 && j < H - 2) { let gx = D[i - 2] - D[i + 2], gy = D[i - 2 * W] - D[i + 2 * W]; const u = Math.hypot(gx, gy) || 1, f = (1 - d / 5) * 0.75; near = onEdge ? 1 : 0.55 + 0.09 * d; dx += gx / u * f; dy += gy / u * f; const z = Math.hypot(dx, dy) || 1; dx /= z; dy /= z; }
      const tn = (R() - 0.5) * 0.45; const ex = dx - dy * tn, ey = dy + dx * tn, l = len * (0.6 + R() * 0.7) * near * (onEdge ? 0.42 : 1) * (o.fur.low && y > o.fur.low ? 0.6 : 1) * S, ww = w * (0.7 + R() * 0.6) * S / 2, f = 1 + (R() - 0.42) * amt * 2;
      g.fillStyle = `rgba(${Math.min(255, P[i * 4] * f) | 0},${Math.min(255, P[i * 4 + 1] * f) | 0},${Math.min(255, P[i * 4 + 2] * f) | 0},${onEdge ? 0.6 : a})`;
      const bend = (R() - 0.5) * l * 0.25, mx = k + ex * l * 0.55 - ey * bend, my = j + ey * l * 0.55 + ex * bend;
      g.beginPath(); g.moveTo(k - ey * ww, j + ex * ww); g.quadraticCurveTo(mx - ey * ww, my + ex * ww, k + ex * l, j + ey * l); g.quadraticCurveTo(mx + ey * ww, my - ex * ww, k + ey * ww, j - ex * ww); g.fill();
    }
  }
  return { c, g, S, x0, y0, w: W / S, h: H / S };
}
// 素の Canvas で描く部品
function sheet(box, S, fn) { const c = cv((box[2] - box[0]) * S, (box[3] - box[1]) * S), g = c.getContext('2d'); g.scale(S, S); g.translate(-box[0], -box[1]); fn(g); return { c, g, S, x0: box[0], y0: box[1], w: c.width / S, h: c.height / S }; }
const over = (p, fn) => { p.g.setTransform(p.S, 0, 0, p.S, -p.x0 * p.S, -p.y0 * p.S); fn(p.g); return p; };
function blob(g, x, y, rx, ry, L, C, H, a, core = 0) { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, core, 0, 0, 1); q.addColorStop(0, ok(L, C, H, a)); q.addColorStop(0.5, ok(L, C, H, a * 0.62)); q.addColorStop(0.8, ok(L, C, H, a * 0.16)); q.addColorStop(1, ok(L, C, H, 0)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); }

/* ───────── 4種の色 ───────── */
const RAINBOW = [[0.80, 0.135, 2], [0.86, 0.115, 55], [0.92, 0.12, 98], [0.87, 0.115, 160], [0.82, 0.105, 230], [0.77, 0.125, 303]];
const KINDS = [
  { tint: [0.060, 0.012], fur: lab(0.955, 0.030, 62), pale: lab(0.980, 0.014, 70), inner: lab(0.84, 0.085, 5), limb: lab(0.958, 0.028, 62), pad: lab(0.83, 0.085, 320), iris: [0.64, 0.19, 300], nose: null, dark: [0.30, 0.09, 330] },
  { tint: [0.035, -0.008], fur: lab(0.880, 0.072, 3), pale: lab(0.965, 0.022, 25), inner: lab(0.78, 0.125, 5), limb: lab(0.885, 0.065, 5), pad: lab(0.76, 0.135, 5), iris: [0.66, 0.17, 350], nose: [0.68, 0.18, 8], dark: [0.29, 0.085, 335] },
  { tint: [0.016, -0.034], fur: lab(0.805, 0.086, 303), pale: lab(0.955, 0.024, 320), inner: lab(0.82, 0.10, 355), limb: lab(0.805, 0.080, 303), pad: lab(0.78, 0.125, 0), iris: [0.70, 0.15, 170], nose: [0.70, 0.16, 5], dark: [0.29, 0.09, 300], stripe: lab(0.62, 0.13, 298) },
  { tint: [0.042, 0.004], fur: lab(0.835, 0.122, 76), pale: lab(0.950, 0.045, 85), inner: lab(0.86, 0.075, 50), limb: lab(0.840, 0.118, 76), pad: lab(0.88, 0.065, 60), iris: [0.60, 0.13, 50], nose: [0.42, 0.09, 30], dark: [0.30, 0.075, 25] },
];

function bodyShape(x, y) { ell(x, y, 0, -7, 41, 38.5, 40); const d = G.d, z = G.z; ell(x, y, 0, 13, 46.5, 30.5, 38); smax(d, z, 14, 10); }
const flow = (x, y) => [x * 0.9, (y + 36) * 0.8 + 16];  // つむじ(頭のてっぺん)から外と下へ

/* ───────── 部品を焼く。返り値 {名前: {c,x0,y0,w,h}} 原点は各部品の回転の中心 ───────── */
function build(kind, q = 1) {
  const K = KINDS[kind]; TINT = K.tint; const S = 3 * q, R = lcg(977 + kind * 131), out = {}, fur = (n, edge, len = 6, x = {}) => ({ n: n * Math.min(1, q + 0.2) | 0, edge: edge * Math.min(1, q + 0.2) | 0, len, dir: flow, ...x });
  const spotL = (x, y) => sst(1, 0.35, Math.hypot((x) / 27, (y - 32) / 21)); // おなかの明るい毛

  out.shadow = sheet([-62, -56, 62, 60], 1 * q, g => blob(g, 0, 4, 60, 54, 0.32, 0.09, 290, 0.62, 0.45));

  out.body = plush([-54, -54, 54, 52], S, bodyShape, (x, y) => {
    let B = mix3(K.fur, K.pale, spotL(x, y) * 0.85);
    if (kind === 2) {                                  // ねこ：おでこの3本じま
      const s = Math.max(sst(2.6, 1.3, Math.hypot(x * 1.0, Math.max(0, Math.abs(y + 33) - 8))), sst(2.4, 1.1, Math.hypot(Math.abs(x) - 9.5 - (y + 33) * 0.10, Math.max(0, Math.abs(y + 33) - 5.5))));
      const side = sst(2.3, 1.1, Math.abs(Math.abs(y - 9) - 5.5)) * sst(34, 38, Math.abs(x)); B = mix3(B, K.stripe, Math.max(s, side) * 0.8);
    }
    if (kind === 0) B = mix3(B, lab(0.90, 0.055, 5), sst(20, 46, y) * 0.35 + sst(-30, -46, y) * 0.2);
    if (kind === 3) B = mix3(B, lab(0.76, 0.13, 62), sst(-16, -46, y) * 0.35);
    return B;
  }, { R, soft: 0.9, fur: fur(3000, 1700, 6.5, { low: 30 }) });

  // 手足（付け根は透けて体に溶ける）
  out.arm = plush([-12, -10, 12, 26], S, (x, y) => { cone(x, y, 0, 0, 7.4, 0, 14, 8.4); }, (x, y) => mix3(K.limb, K.pale, sst(8, 20, y) * 0.6), { R, depth: 0.9, shade: 0.62, top: 0, fade: (x, y) => sst(-7, 7, y), fur: fur(420, 330, 4.5, { dir: (x, y) => [x * 0.05, 1] }) });
  over(out.arm, g => { for (const s of [-1, 1]) blob(g, s * 2.7, 20.6, 1.0, 2.4, K.fur[0] - 0.22, 0.09, K.dark[2], 0.42, 0.1); });
  out.foot = plush([-15, -14, 15, 14], S, (x, y) => ell(x, y, 0, 0, 11.6, 10.4, 9), (x, y) => {
    if (kind === 0) return mix3(K.limb, K.pad, sst(-2, 2.5, y) * 0.85);
    let m = sst(1.12, 0.82, Math.hypot(x / 5.6, (y - 2.2) / 4.4)); for (const [px, py] of [[-5.7, -2.6], [0, -5.0], [5.7, -2.6]]) m = Math.max(m, sst(1.2, 0.75, Math.hypot(x - px, y - py) / 2.15)); return mix3(mix3(K.limb, K.pale, 0.35), K.pad, m);
  }, { R, shade: 0.9, fur: fur(kind ? 260 : 60, kind ? 420 : 160, kind ? 3.6 : 2.6, { dir: (x, y) => [x, y], a: 0.28 }) });

  // 耳（原点=付け根、先は上）右耳を描いて左は反転
  const earFur = fur(420, 460, 3.2, { dir: (x, y) => [x * 0.15, -1] });
  const e0 = (x, y) => sst(1.05, 0.6, Math.hypot((x - 1.2) / 5.0, (y + 10) / 11.5)), e1 = (x, y) => sst(1.08, 0.72, Math.hypot((x - 1.0 + y * 0.03) / 6.9, (y + 26) / 24)), e2 = (x, y) => { const k = (y + 17) / 20; return sst(0, 1, Math.min((y + 17) * 0.34, (7.6 * k - Math.abs(x - 2.8 + k * 1.6)) * 0.42 + 0.25)); }, e3 = (x, y) => sst(1.05, 0.72, Math.hypot(x / 9.2, (y + 5.4) / 8.8));
  if (kind === 0) out.ear = plush([-13, -29, 13, 8], S, (x, y) => { cone(x, y, 0, 0, 7.5, 0.5, -10, 8); const d = G.d, z = G.z; cone(x, y, 0.5, -10, 8, 3, -23, 2.2); smax(d, z, 4, 4); dent(e0(x, y), 6); }, (x, y) => mix3(K.fur, K.inner, e0(x, y)), { R, fur: earFur });
  if (kind === 1) out.ear = plush([-16, -58, 16, 10], S, (x, y) => { cone(x, y, 0, 2, 8, 0.6, -30, 11.4, 0.8); const d = G.d, z = G.z; cone(x, y, 0.6, -30, 11.4, 2.0, -43, 9.4, 0.8); smax(d, z, 6, 5); dent(e1(x, y), 7); }, (x, y) => mix3(K.fur, K.inner, e1(x, y)), { R, fur: fur(700, 820, 3.4, { dir: (x, y) => [x * 0.12, -1] }) });
  if (kind === 2) out.ear = plush([-19, -28, 19, 12], S, (x, y) => { cone(x, y, -8, 3, 7, 3.5, -20, 2.6); let d = G.d, z = G.z; cone(x, y, 9, 3, 7, 3.5, -20, 2.6); smax(d, z, 5, 5); d = G.d; z = G.z; ell(x, y, 1.5, -3, 9, 12, 8); smax(d, z, 5, 5); dent(e2(x, y), 6); }, (x, y) => mix3(K.fur, K.inner, e2(x, y)), { R, fur: earFur });
  if (kind === 3) out.ear = plush([-19, -26, 19, 14], S, (x, y) => { ell(x, y, 0, -7, 14.6, 14.2, 10); dent(e3(x, y), 4); }, (x, y) => mix3(K.fur, K.inner, e3(x, y)), { R, fur: fur(420, 600, 3.4, { dir: (x, y) => [x, y + 4] }) });

  // しっぽ
  if (kind === 1) out.tail = plush([-16, -16, 16, 16], S, (x, y) => ell(x, y, 0, 0, 11.5, 11, 11), () => K.pale, { R, fur: fur(320, 520, 6, { dir: (x, y) => [x, y] }) });
  if (kind === 3) out.tail = plush([-14, -14, 14, 14], S, (x, y) => ell(x, y, 0, 0, 9.5, 9, 9), () => K.fur, { R, fur: fur(240, 380, 5, { dir: (x, y) => [x, y] }) });
  if (kind === 2) {                                    // しま尻尾：付け根(0,0)から右上へくるん
    const N = 30, pts = []; let ax = 0, ay = 2, an = 0.55; for (let i = 0; i <= N; i++) { const t = i / N; pts.push([ax, ay, mix(6.4, 8.6, sst(0, 0.75, t)) - sst(0.9, 1, t) * 1.2]); an += t < 0.45 ? -0.045 : 0.175; ax += Math.cos(an) * 2.15; ay -= Math.sin(an) * 2.15; }
    let U = 0; const tailShape = (x, y) => { let bd = -1e9, bz = -1e9; for (let i = 0; i < N; i++) { const p = pts[i], r = pts[i + 1]; cone(x, y, p[0], p[1], p[2], r[0], r[1], r[2]); if (G.d > bd) { bd = G.d; U = i + G.h; } if (G.z > bz) bz = G.z; } G.d = bd; G.z = bz; };
    out.tail = plush([-12, -56, 58, 20], S, tailShape, (x, y) => { tailShape(x, y); return mix3(K.fur, U > 24.5 ? K.pale : K.stripe, U > 24.5 ? sst(24.5, 25.5, U) : sst(-0.15, 0.25, Math.sin(U * 0.92 + 0.4)) * 0.9); }, { R, fur: fur(620, 900, 3.8, { dir: (x, y) => { tailShape(x, y); const a = pts[U | 0], b = pts[Math.min(N, (U | 0) + 1)]; return U >= N - 1 ? [0, -1] : [b[0] - a[0], b[1] - a[1]]; } }) });
  }

  // 口もと（ふくらんだ明るい毛・縁は体に溶ける）＋鼻
  const mz = kind === 0 ? [17.5, 12] : kind === 3 ? [16, 12.5] : [14, 9.5];
  out.muzzle = plush([-40, -18, 40, 18], S * 1.15, (x, y) => { if (kind === 1 || kind === 2) { ell(x, y, -5.6, 1, 9.6, 8.6, 5); const d = G.d, z = G.z; ell(x, y, 5.6, 1, 9.6, 8.6, 5); smax(d, z, 3, 1.2); } else ell(x, y, 0, 0.5, mz[0], mz[1], 6.5); }, () => kind === 0 ? lab(0.935, 0.042, 25) : K.pale, { R, shade: 0.55, soft: 2.2, fade: (x, y, d) => sst(-0.5, 3.4, d), fur: fur(220, 0, 3.6, { dir: (x, y) => [x, y + 6], a: 0.25 }) });
  over(out.muzzle, g => {
    if (kind === 0) { for (const s of [-1, 1]) { g.fillStyle = ok(0.62, 0.11, 10, 0.75); g.beginPath(); g.ellipse(s * 6.2, -2.4, 1.35, 1.9, s * 0.35, 0, 7); g.fill(); } return; }
    if (kind === 2) { g.lineCap = 'round'; g.lineWidth = 0.85; g.strokeStyle = ok(0.97, 0.02, 320, 0.85); for (const s of [-1, 1]) for (const e of [-1, 1]) { g.beginPath(); g.moveTo(s * 20, e * 1.8 + 1); g.quadraticCurveTo(s * 28, e * 3 + 0.2, s * 37, e * 4.6 + 1.6); g.stroke(); } }
    const w = kind === 3 ? 5.4 : 3.9, h = kind === 3 ? 3.9 : 2.9, y = kind === 3 ? -4.6 : -3.6, [L, C, H] = K.nose;
    blob(g, 0, y + 1.6, w * 1.5, h * 1.4, L - 0.2, C, H, 0.28);
    const q2 = g.createLinearGradient(0, y - h, 0, y + h); q2.addColorStop(0, ok(L + 0.10, C * 0.9, H)); q2.addColorStop(1, ok(L - 0.07, C, H)); g.fillStyle = q2;
    g.beginPath(); g.moveTo(0, y + h); g.bezierCurveTo(-w * 0.55, y + h * 0.9, -w * 1.15, y + h * 0.1, -w * 0.95, y - h * 0.5); g.bezierCurveTo(-w * 0.75, y - h * 1.1, w * 0.75, y - h * 1.1, w * 0.95, y - h * 0.5); g.bezierCurveTo(w * 1.15, y + h * 0.1, w * 0.55, y + h * 0.9, 0, y + h); g.fill();
    g.fillStyle = ok(0.97, 0.02, 60, 0.85); g.beginPath(); g.ellipse(-w * 0.32, y - h * 0.45, w * 0.34, h * 0.22, 0.2, 0, 7); g.fill();
  });

  // 口3種
  const dk = ok(K.dark[0] + 0.05, K.dark[1] + 0.02, K.dark[2]), mb = [-10, -4, 10, 12], MS = S * 1.4;
  out.mouth = sheet(mb, MS, g => { g.strokeStyle = dk; g.lineWidth = 1.35; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (kind === 0) { g.moveTo(-5, 1.2); g.quadraticCurveTo(0, 5.4, 5, 1.2); } else { g.moveTo(-5, 0.6); g.bezierCurveTo(-4.4, 3.7, -0.7, 3.7, 0, 0.4); g.bezierCurveTo(0.7, 3.7, 4.4, 3.7, 5, 0.6); } g.stroke(); });
  out.mouthO = sheet(mb, MS, g => {                     // にっこり開いた口
    const p = new Path2D('M -6 0.4 Q 0 2.2 6 0.4 Q 6.3 9.4 0 9.6 Q -6.3 9.4 -6 0.4 Z'); const q2 = g.createLinearGradient(0, 0, 0, 9); q2.addColorStop(0, ok(0.36, 0.13, 10)); q2.addColorStop(1, ok(0.50, 0.17, 12)); g.fillStyle = q2; g.fill(p);
    g.save(); g.clip(p); blob(g, 0, 10, 5.8, 5.2, 0.80, 0.14, 10, 1, 0.55); g.restore(); g.strokeStyle = dk; g.lineWidth = 1.1; g.lineJoin = g.lineCap = 'round'; g.stroke(p);
  });
  out.mouthS = sheet(mb, MS, g => { const q2 = g.createLinearGradient(0, 0, 0, 6); q2.addColorStop(0, ok(0.36, 0.12, 10)); q2.addColorStop(1, ok(0.62, 0.16, 12)); g.fillStyle = q2; g.beginPath(); g.ellipse(0, 3.3, 2.3, 2.8, 0, 0, 7); g.fill(); g.strokeStyle = dk; g.lineWidth = 0.9; g.stroke(); });

  // 目（両目で1枚）。開・半分・閉・にっこり
  const EX = 17.5, eb = [-31, -15, 31, 14], ES = S * 1.35, [iL, iC, iH] = K.iris, lash = ok(K.dark[0] - 0.05, K.dark[1], K.dark[2]);
  const eye = (g, half) => { for (const s of [-1, 1]) { g.save(); g.translate(s * EX, 0); g.scale(s, 1);           // s=-1 は左右反転（まつ毛が外へ）
    if (!half) blob(g, 0, 0.6, 11.5, 13, K.fur[0] - 0.22, 0.09, 345, 0.42, 0.5);
    const rx = 8.5, ry = 10.3, P = new Path2D(); P.ellipse(0, 0, rx, ry, 0, 0, 7); g.save(); if (half) { g.beginPath(); g.moveTo(-14, 6); g.quadraticCurveTo(0, -9.5, 14, 6); g.lineTo(14, 14); g.lineTo(-14, 14); g.clip(); }
    let q2 = g.createLinearGradient(0, -ry, 0, ry); q2.addColorStop(0, ok(0.20, 0.07, K.dark[2])); q2.addColorStop(0.42, ok(0.28, 0.10, K.dark[2])); q2.addColorStop(0.72, ok(iL - 0.16, iC * 0.9, iH)); q2.addColorStop(1, ok(iL + 0.10, iC, iH + 12)); g.fillStyle = q2; g.fill(P);
    g.save(); g.clip(P); blob(g, 0, 7.0, 7.4, 7.2, iL + 0.26, iC * 0.8, iH + 20, 0.85); blob(g, 0, -0.9, 5.0, 6.2, 0.19, 0.07, K.dark[2], 0.95, 0.35); blob(g, 0, -8.5, 9, 5, 0.17, 0.06, K.dark[2], 0.8);
    g.strokeStyle = ok(iL + 0.27, iC * 0.6, iH + 25, 0.55); g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, rx - 0.8, ry - 0.8, 0, 0.6, Math.PI - 0.6); g.stroke(); g.restore(); g.restore();
    g.strokeStyle = g.fillStyle = lash; g.lineCap = g.lineJoin = 'round';
    if (half) { g.lineWidth = 1.9; g.beginPath(); g.moveTo(-8.6, 1.9); g.quadraticCurveTo(0, -6.2, 8.8, 1.9); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.moveTo(8, 1.4); g.lineTo(11, 2.6); g.stroke(); g.fillStyle = ok(0.992, 0.006, 60, 0.95); g.beginPath(); g.ellipse(-2.6 * s, 1.0, 2.5, 2.1, 0.2 * s, 0, 7); g.fill(); g.beginPath(); g.arc(3.2 * s, 5.4, 1.3, 0, 7); g.fill(); }
    else { g.beginPath(); g.moveTo(-7.4, -4.6); g.quadraticCurveTo(-4, -10.8, 1, -10.7); g.quadraticCurveTo(7.4, -10.2, 9.6, -3.4); g.quadraticCurveTo(6, -8.6, 0.8, -8.9); g.quadraticCurveTo(-4.2, -9, -7.4, -4.6); g.fill(); g.lineWidth = 1.15; g.beginPath(); g.moveTo(8.2, -5.4); g.quadraticCurveTo(10, -5.4, 11.4, -6.8); if (kind < 2) { g.moveTo(6.4, -8.0); g.quadraticCurveTo(8, -8.7, 8.9, -10.5); } g.stroke(); }
    g.restore(); } };
  out.eye = sheet(eb, ES, g => eye(g, false)); out.eyeH = sheet(eb, ES, g => eye(g, true));
  const arc = up => g => { g.strokeStyle = lash; g.lineCap = g.lineJoin = 'round'; for (const s of [-1, 1]) { g.save(); g.translate(s * EX, 0); g.scale(s, 1); blob(g, 0, 1, 11, 9, K.fur[0] - 0.2, 0.09, 345, 0.25); g.lineWidth = 2.5; g.beginPath(); if (up) { g.moveTo(-7.6, 3.6); g.quadraticCurveTo(0, -8.6, 7.6, 3.6); g.stroke(); } else { g.moveTo(-7.8, 0.6); g.quadraticCurveTo(0, 7.6, 8, 0.4); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.moveTo(7, 1.8); g.lineTo(10, 3.4); g.moveTo(4.6, 3.4); g.lineTo(6.4, 6); g.stroke(); } g.restore(); } };
  out.eyeC = sheet(eb, ES, arc(false)); out.eyeJ = sheet(eb, ES, arc(true));
  out.glint = sheet(eb, ES, g => { for (const s of [-1, 1]) { const x = s * EX; g.fillStyle = ok(0.992, 0.006, 60, 0.98); g.beginPath(); g.ellipse(x - 2.6, -4.1, 3.3, 3.9, 0.35, 0, 7); g.fill(); g.beginPath(); g.arc(x + 3.3, 3.6, 1.75, 0, 7); g.fill(); g.fillStyle = ok(0.97, 0.03, iH, 0.75); g.beginPath(); g.arc(x + 0.4, 6.9, 0.8, 0, 7); g.fill(); } });

  out.cheek = sheet([-46, -12, 46, 12], S * 0.7, g => { for (const s of [-1, 1]) { blob(g, s * 31.5, 0, 12.5, 9, 0.70, 0.18, kind === 3 ? 25 : 5, 0.8, 0.1); } });

  // かざり（耳の付け根）：うさぎ=リボン ねこ=星 くま=花
  const PB = [-17, -13, 17, 13];
  if (kind === 1) out.acc = plush(PB, S * 1.1, (x, y) => { const X = Math.abs(x); cone(X, y, 1.5, 0, 2.4, 9.6, -0.6, 6.6); G.z = Math.min(G.z, 5) - 1.3 * sst(0.5, 1, Math.abs(Math.sin(Math.atan2(y, X - 0.5) * 5.2))) * sst(15, 4, X); const d = G.d, z = G.z; ell(x, y, 0, 0, 3.7, 4.1, 5.6); if (z > G.z) { G.d = Math.max(d, G.d); G.z = z; } else G.d = Math.max(d, G.d); }, (x, y) => { const m = Math.hypot(x / 3.7, y / 4.1) < 1; return lab(m ? 0.80 : 0.83, 0.115, 215); }, { gloss: 0.55, tint: [0.02, -0.05], soft: 0.4 });
  if (kind === 2) out.acc = plush(PB, S * 1.1, (x, y) => { G.d = -9; G.z = -9; for (let i = 0; i < 5; i++) { const n = -Math.PI / 2 + i * Math.PI * 0.4, d = G.d, z = G.z; cone(x, y, 0, 0, 5.6, Math.cos(n) * 7.6, Math.sin(n) * 7.6, 2.5); if (i) smax(d, z, 3, 2.5); } }, () => lab(0.90, 0.15, 95), { gloss: 0.9, tint: [0.06, 0.0], soft: 0.4 });
  if (kind === 3) out.acc = plush(PB, S * 1.1, (x, y) => { G.d = -9; G.z = -9; for (let i = 0; i < 5; i++) { const n = -Math.PI / 2 + i * Math.PI * 0.4, d = G.d, z = G.z; ell(x, y, Math.cos(n) * 5.9, Math.sin(n) * 5.9, 4.9, 4.9, 3.6); if (i && z > G.z) G.z = z; G.d = Math.max(d, G.d); } const d = G.d, z = G.z; ell(x, y, 0, 0, 3.9, 3.9, 5.2); G.d = Math.max(d, G.d); G.z = Math.max(z, G.z); }, (x, y) => { const m = Math.hypot(x, y); return m < 3.8 ? lab(0.90, 0.15, 92) : mix3(lab(0.76, 0.17, 5), lab(0.90, 0.08, 5), sst(3, 9, m)); }, { gloss: 0.4, tint: [0.03, -0.02], soft: 0.4 });

  if (kind === 0) {
    out.horn = plush([-11, -42, 11, 8], S * 1.2, (x, y) => cone(x, y, 0, 0, 7.6, 1.5, -36, 1.5), (x, y, nx) => { // 真珠の巻き角
      const u = (-y * (1 - y * 0.006) - nx * 3.6) / 6.6, s = u - Math.floor(u), gr = sst(0, 0.2, s) * sst(1, 0.7, s);
      return mix3(lab(0.80, 0.10, 40), mix3(lab(0.965, 0.045, 88), lab(0.92, 0.07, 330 + nx * 120 - y * 6), 0.5), 0.15 + 0.85 * gr); }, { shade: 0.6, gloss: 1, fade: (x, y) => sst(3, -2, y) });
    out.bangs = sheet([-68, -72, 82, 26], S * 1.1, g => mane(g, R, FRONT)); out.back = sheet([-84, -80, 96, 52], S, g => mane(g, R, BACK)); out.tail = sheet([-56, -44, 18, 48], S, g => mane(g, R, TAIL));
  }
  return out;
}

/* ───────── 虹のたてがみ：房ごとに、細い毛筋を何本も流して絹のつやを出す ───────── */
// [始点x, y, 出る向き(度・右0 上90), 長さ, 前半の曲がり(度・反時計回り), 先のカール(度), 太さ, 色番号]
const FRONT = [[9, -47, 38, 96, -124, 165, 9.5, 5], [8, -47.5, 35, 80, -112, 165, 9.5, 4], [7, -48, 30, 63, -101, 165, 9, 3], [5, -46.5, 24, 45, -86, 165, 8.5, 2], [-5, -47, 144, 67, 102, -185, 9.5, 1], [-3, -46, 156, 46, 86, -175, 9, 0]];
const BACK = [[10, -43, 34, 126, -140, 205, 11.5, 0], [10, -43, 26, 118, -134, 150, 11, 5], [-10, -43, 146, 98, 132, -205, 11, 3], [-10, -43, 152, 86, 126, -190, 10.5, 2]];
const TAIL = [[6, 0, 172, 46, -60, 210, 8.5, 0], [6, 2, 186, 54, -48, 200, 8.5, 1], [6, 5, 198, 54, -40, 190, 8.5, 2], [6, 8, 212, 52, -40, 180, 8.5, 4], [6, 10, 226, 42, -40, 170, 8, 5]];
function mane(g, R, locks) {
  const N = 34;
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const l of locks) {
    const [L, C, H] = RAINBOW[l[7]], W = l[6], P = [], Q = []; let x = l[0], y = l[1], hx = x, hy = y, tx = x, ty = y;
    for (let i = 0; i <= N; i++) { const t = i / N, th = (l[2] + l[4] * sst(-0.35, 0.62, t) + l[5] * Math.pow(cl((t - 0.56) / 0.44), 1.3)) * Math.PI / 180, dx = Math.cos(th), dy = -Math.sin(th), w = W * (0.5 + 0.5 * sst(0, 0.4, t)) * Math.pow(1 - Math.pow(t, 2.2), 0.62) * Math.sqrt(Math.min(1, t / 0.075)) + 0.1; P.push([x, y]); Q.push([-dy * w, dx * w]); if (i === 12) { hx = x; hy = y; } tx = x; ty = y; const st = l[3] / N * (1 - 0.45 * sst(0.6, 1, t)); x += dx * st; y += dy * st; }
    const line = (s, o = 0) => { g.beginPath(); for (let i = 0; i <= N; i++) { const x = P[i][0] + Q[i][0] * s, y = P[i][1] + Q[i][1] * s + o; i ? g.lineTo(x, y) : g.moveTo(x, y); } };
    const shape = o => { line(-1, o); for (let i = N; i >= 0; i--) g.lineTo(P[i][0] + Q[i][0], P[i][1] + Q[i][1] + o); g.closePath(); };
    for (let k = 3; k > 0; k--) { shape(1.0); g.strokeStyle = ok(L - 0.32, C * 1.2, H - 8, 0.07); g.lineWidth = k * 1.1; g.stroke(); }
    shape(0); g.fillStyle = ok(L - 0.09, C * 1.15, H - 6); g.fill();
    const n = Math.round(W * 5.2);
    for (let k = 0; k < n; k++) {
      const s = ((k + R()) / n) * 2 - 1, i4 = 9, nx = Q[i4][0] / W, ny = Q[i4][1] / W, sgn = (nx * -0.4 + ny * -0.75) > 0 ? 1 : -1, lit = Math.sqrt(1 - s * s * 0.97) * 0.62 + 0.38 * (s * sgn * 0.5 + 0.5), j = (R() - 0.5) * 0.04;
      const G2 = g.createLinearGradient(l[0], l[1], tx + (hx - l[0]) * 0.2, ty), c = (o, dL, a) => G2.addColorStop(o, ok(cl(L - 0.17 + lit * 0.20 + dL + j, 0, 0.985), C * (1.2 - lit * 0.35 - Math.max(0, dL) * 2), H, a));
      c(0, -0.05, 0.9); c(0.24, 0.02, 0.85); c(0.36 + s * sgn * 0.04, 0.13 * lit, 0.95); c(0.50, 0.01, 0.8); c(0.8, 0, 0.8); c(1, 0.05, 0.9);
      line(s * 0.95); g.strokeStyle = G2; g.lineWidth = 0.42 + R() * 0.3; g.stroke();
    }
  }
}

/* ───────── 部品の置き場（種類ごとに1度だけ焼く） ───────── */
const CACHE = new WeakMap();
function parts(draw, kind) {
  let m = CACHE.get(draw); if (!m || m.gen !== draw.gen) CACHE.set(draw, m = { gen: draw.gen }); if (m[kind]) return m[kind]; // 文脈消失で gen が変わったら焼き直す
  const B = build(kind), P = {}; for (const k in B) { const b = B[k]; P[k] = { t: draw.tex(b.c), w: b.w, h: b.h, ox: b.x0 + b.w / 2, oy: b.y0 + b.h / 2 }; }
  return m[kind] = P;
}

const EAR = [[25, -35, 0.42], [16, -36, 0.17], [26, -33, 0.10], [31, -30, 0]];              // 付け根の位置と外向きの傾き
const TAILAT = [[-30, 22, 0], [43, 25, 0], [34, 30, 0], [44, 24, 0]];
const ACC = [null, [22, -37, -0.42, 1.45], [-27, -31, 0.3, 1.12], [27, -33, -0.2, 1.1]];
const OPT = { rot: 0, alpha: 1, add: 0, flip: false, tint: [1, 1, 1], ax: 0.5, ay: 0.5 }, WHITE = [1, 1, 1];

export class Friend {
  constructor(draw, kind = 0) {
    this.d = draw; this.kind = kind; this.R = lcg(4099 + kind * 7919); this.P = parts(draw, kind); this.gen = draw.gen;
    this.t = 0; this.px = this.py = 0; this.vx = this.vy = this.lvx = this.lvy = 0; this.airN = 0;
    this.q = 0; this.qv = 0;                           // つぶれ(-)と伸び(+)
    this.sway = this.swayV = this.flop = this.flopV = this.tw = this.twV = this.lean = this.leanV = 0; // 耳のゆれ・開き・ぴくっ・体の傾き
    this.air = this.joy = this.slp = this.cov = 0; this.fx = this.fy = 0; this.gx = this.gy = 0; this.nextLook = 90; this.nextBlink = 60 + this.R() * 80; this.blink = 0; this.nextTw = 120; this.nextWig = 260; this.wig = 0; this.nod = 0; this.hop = 0; this.happy = this.sqz = 0;
    this.m = { x: 0, y: 0, u: 1, sx: 1, sy: 1, c: 1, s: 0, al: 1 };
  }
  // 1歩（1/60秒）。vx,vy は世界座標（上が正）。look は世界座標の点、または長さ1以下の向き
  step(o = {}) {
    const R = this.R, t = ++this.t, vx = o.vx || 0, vy = o.vy || 0, mood = o.mood || 'play', ax = vx - this.lvx, ay = vy - this.lvy; this.lvx = vx; this.lvy = vy;
    this.vx += (vx - this.vx) * 0.25; this.vy += (vy - this.vy) * 0.25;
    this.airN = o.ground || o.covered ? 0 : this.airN + 1; const to = (k, v, s) => { this[k] += (v - this[k]) * s; };
    to('air', this.airN > 5 && Math.abs(vy) > 0.6 ? 1 : 0, this.airN ? 0.14 : 0.3); to('joy', mood === 'joy' ? 1 : 0, 0.12); to('slp', mood === 'sleepy' ? 1 : 0, 0.04); to('cov', o.covered ? 1 : 0, 0.08);
    // 着地：下向きの速さが急に消えたら、つぶれて伸びる
    if (ay > 1.6 && vy > -3 && vy < ay) { const k = Math.min(1, ay / 13); this.qv -= 0.030 + 0.085 * k; this.flopV += 0.05 + 0.13 * k; if (k > 0.4) { this.sqz = 13; this.happy = 38; } }
    if (this.happy > 0) this.happy--; if (this.sqz > 0) this.sqz--;
    const qt = this.air * cl(Math.abs(this.vy) * 0.011, 0, 0.11); this.qv += (qt - this.q) * 0.095 - this.qv * 0.17; this.q = cl(this.q + this.qv, -0.34, 0.26);
    // 耳と傾き：速さに遅れてついてくる
    this.swayV += (cl(this.vx * 0.055, -0.5, 0.5) - this.sway) * 0.07 - this.swayV * 0.13 + cl(ax, -4, 4) * 0.006; this.sway = cl(this.sway + this.swayV, -0.8, 0.8);
    this.flopV += (cl(this.vy * 0.035, -0.34, 0.4) + this.slp * 0.38 - this.flop) * 0.08 - this.flopV * 0.14; this.flop = cl(this.flop + this.flopV, -0.5, 1.0);
    this.twV += -this.tw * 0.16 - this.twV * 0.2; this.tw += this.twV;
    this.leanV += (cl(-this.vx * 0.022, -0.16, 0.16) - this.lean) * 0.06 - this.leanV * 0.16; this.lean += this.leanV;
    // 気まぐれ：ちらっと見る、耳をぴくっ、からだをゆらす
    if (--this.nextLook <= 0) { if (this.gx || this.gy) { this.gx = this.gy = 0; this.nextLook = 80 + R() * 160; } else { this.gx = (R() < 0.5 ? -1 : 1) * (0.45 + R() * 0.55); this.gy = R() * 1.1 - 0.7; this.nextLook = 50 + R() * 70; if (R() < 0.6) this.nextBlink = 1; } }
    if (--this.nextTw <= 0) { this.twV += 0.10 + R() * 0.06; this.nextTw = 90 + R() * 240; } if (--this.nextWig <= 0) { this.wig = 1; this.nextWig = 300 + R() * 360; } this.wig = this.wig > 0 ? this.wig - 1 / 54 : 0;
    if (--this.nextBlink <= 0) { this.blink = 9; this.nextBlink = R() < 0.18 ? 14 : 110 + R() * 190; } if (this.blink > 0) this.blink--;
    let lx = this.gx, ly = this.gy; if (o.look) { lx = o.look.x; ly = -o.look.y; if (Math.abs(lx) > 1.01 || Math.abs(ly) > 1.01) { lx -= this.px; ly = this.py - o.look.y; const m = Math.hypot(lx, ly), k = Math.min(1, m / 160) / (m || 1); lx *= k; ly *= k; } }
    const aw = 1 - this.slp; to('fx', lx * aw, 0.13); to('fy', ly * aw, 0.13);
    const n = (t % 150) / 150; this.nod = this.slp * (n < 0.82 ? sst(0, 0.82, n) : 1 - sst(0.82, 0.94, n)); // うとうと：ゆっくり沈み、はっと戻る
    const h = Math.sin(t * 0.135); this.hop = this.joy * Math.abs(h) * 13; if (this.joy > 0.3) this.q += (Math.abs(h) < 0.3 ? -0.022 : 0.007) * this.joy;
  }
  _put(p, x, y, rot, kx, ky, flip, al, tint) {         // 部品 p の回転の中心を体の (x,y) に置く
    const m = this.m, D = this.d, ox = (flip ? -p.ox : p.ox) * kx, oy = p.oy * ky, c = Math.cos(rot), s = Math.sin(rot), X = (x + ox * c + oy * s) * m.sx, Y = BASE + (y - ox * s + oy * c - BASE) * m.sy;
    OPT.rot = rot + m.a; OPT.alpha = al * m.al; OPT.flip = flip; OPT.tint = tint || WHITE;
    D.sprite(p.t, m.x + (X * m.c + Y * m.s) * m.u, m.y - (Y * m.c - X * m.s) * m.u, p.w * kx * m.u * Math.hypot(m.sx * c, m.sy * s), p.h * ky * m.u * Math.hypot(m.sx * s, m.sy * c), OPT);
  }
  // tint は任意（場面の光。既定 [1,1,1]）
  draw(x, y, r = R0, angle = 0, { scale = 1, alpha = 1, tint = null } = {}) {
    if (this.gen !== this.d.gen) { this.gen = this.d.gen; this.P = parts(this.d, this.kind); }
    this.px = x; this.py = y; const m = this.m, P = this.P, k = this.kind, t = this.t, u = r / R0 * scale;
    const br = Math.sin(t * mix(0.052, 0.034, this.slp)) * mix(0.014, 0.024, this.slp), q = cl(this.q + br - this.nod * 0.045, -0.36, 0.3);
    m.sy = 1 + q; m.sx = 1 - q * (q < 0 ? 0.62 : 0.72); m.u = u; m.al = alpha; const wig = this.wig > 0 ? Math.sin(this.wig * 18) * this.wig * (1 - this.wig) * 0.2 : 0, cw = this.cov * Math.sin(t * 0.31);
    m.a = Math.sin(angle) * 0.17 + this.lean + wig + cw * 0.06 + this.joy * Math.sin(t * 0.135) * 0.05 + this.slp * Math.sin(t * 0.021) * 0.05; m.c = Math.cos(m.a); m.s = Math.sin(m.a);
    m.x = x; m.y = y; this._put(P.shadow, 0, 3, 0, 1, 1, false, 0.5);
    m.y = y + this.hop * u; const fx = this.fx, fy = this.fy + this.nod * 1.1, T = tint, sw = this.sway, fl = this.flop, E = EAR[k], TA = TAILAT[k];
    // うしろ：たてがみ・しっぽ・耳
    if (P.back) this._put(P.back, -fx * 1.2, 0, sw * 0.16 + Math.sin(t * 0.04) * 0.012, 1, 1 - this.fy * 0.02 - fl * 0.06, false, 1, T);
    const wag = k === 2 ? Math.sin(t * 0.045) * 0.16 + Math.sin(t * 0.21) * 0.18 * this.joy : Math.sin(t * 0.06) * 0.07 + Math.sin(t * 0.5) * 0.12 * this.joy; this._put(P.tail, TA[0] - fx * 1.5, TA[1], wag + sw * 0.5 + (k === 2 ? this.vy * 0.012 : 0), 1, 1, false, 1, T);
    const en = k === 1 ? 1 : k === 3 ? 0.25 : 0.5, lx = -fx * 1.6, ly = this.fy * 1.4 + this.nod * 3;
    for (let s = -1; s <= 1; s += 2) this._put(P.ear, s * E[0] + lx, E[1] + ly, -s * (E[2] + fl * en + Math.sin(t * 0.052 + s) * 0.012) + sw * en * (s > 0 ? 1 : 0.88) + (s > 0 ? this.tw : this.tw * 0.25) * (k === 3 ? 0.6 : 1), 1, 1, s < 0, 1, T);
    this._put(P.body, 0, 0, 0, 1, 1, false, 1, T);
    if (P.acc) this._put(P.acc, ACC[k][0] + fx * 1.5, ACC[k][1] + fy * 1.5, ACC[k][2] + sw * 0.4 - fl * 0.2, ACC[k][3], ACC[k][3], false, 1, T);
    // 顔：向いた方へ部品ごとに違う量ずれる（丸い頭に見える）
    const eyx = fx * 5.4, eyy = -3 + fy * 3.6, sq = 1 - Math.abs(fx) * 0.05;
    this._put(P.cheek, fx * 4.2, 11 + fy * 3, 0, sq, 1, false, 0.8 + 0.2 * Math.max(this.joy, this.slp), T);
    this._put(P.muzzle, fx * 6.6, 11.5 + fy * 4.2, 0, 1, 1, false, 1, T);
    const joyEye = this.joy > 0.5 || (this.happy > 0 && this.happy < 25 && this.air < 0.3), flap = this.air > 0.45, mo = joyEye ? P.mouthO : flap || this.cov > 0.6 ? P.mouthS : P.mouth, my = k === 0 ? 14.5 : k === 3 ? 12.0 : 11.6;
    this._put(mo, fx * 6.9, my + fy * 4.2, 0, 1, 1, false, 1, T);
    const half = this.sqz > 0 ? false : this.slp > 0.5 ? this.nod > 0.02 && this.nod < 0.3 : this.blink === 8 || (this.blink > 0 && this.blink < 3), closed = this.sqz > 0 ? true : this.slp > 0.5 ? this.nod >= 0.3 : this.blink >= 3 && this.blink < 8;
    if (joyEye) this._put(P.eyeJ, eyx, eyy + 1, 0, sq, 1, false, 1, T); else if (closed) this._put(P.eyeC, eyx, eyy + 2, 0, sq, 1, false, 1, T); else { const big = flap ? 1.07 : 1; this._put(half ? P.eyeH : P.eye, eyx, eyy, 0, sq * big, big, false, 1, T); if (!half) this._put(P.glint, eyx + fx * 1.3, eyy + fy * 1.2, 0, sq, 1, false, 1); }
    if (k === 0) { this._put(P.horn, fx * 3.4, -43 + fy * 2, -fx * 0.10 + sw * 0.05, 1, 1, false, 1, T); this._put(P.bangs, fx * 2.6, fy * 1.6, sw * 0.07, 1, 1 - fl * 0.03, false, 1, T); }
    // 足・手
    const ft = Math.sin(t * 0.55), jt = Math.sin(t * 0.27);
    for (let s = -1; s <= 1; s += 2) {
      this._put(P.foot, s * (20 + this.air * 2), 38 + this.air * (3 + ft * s * 4) + cw * s * 2 * this.cov, s * (0.28 + this.air * ft * 0.35) + cw * 0.2, 1, 1, s < 0, 1, T);
      let a = -0.55 + Math.sin(t * 0.052) * 0.05; a = mix(a, 1.75 + Math.sin(t * 0.62 + s * 0.9) * 0.62, this.air); a = mix(a, 1.35 + Math.sin(t * 0.33 + s * 1.4) * 0.55, this.cov * 0.8); a = mix(a, 2.55 + jt * 0.25, this.joy); a = mix(a, -0.2, this.slp);
      const up = Math.max(this.joy, this.air * 0.8, this.cov * 0.4); this._put(P.arm, s * (34 + up * 4), 20 + this.slp * 2 - up * 12, s * a, 1, 1 + up * 0.18, s < 0, 1, T);
    }
  }
  // 月に残る小さな姿（288px の正方形。体の中心は横 0.5・上から 0.575、体の幅は画像の約 0.54 ＝ 半径44 が画像の 0.256）
  static icon(draw, kind) {
    const N = 288, U = N / 172, B = build(kind, 0.62), P = {}, c = cv(N, N), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    for (const k in B) { const b = B[k]; P[k] = { t: b.c, w: b.w, h: b.h, ox: b.x0 + b.w / 2, oy: b.y0 + b.h / 2 }; }
    const pen = { sprite(t, x, y, w, h, o) { g.save(); g.globalAlpha = o.alpha; g.translate((86 + x) * U, (99 - y) * U); g.rotate(-o.rot); if (o.flip) g.scale(-1, 1); g.drawImage(t, -w * U / 2, -h * U / 2, w * U, h * U); g.restore(); } };
    CACHE.set(pen, { gen: undefined, [kind]: P }); new Friend(pen, kind).draw(kind === 2 ? -6 : 0, 0, R0, 0); return draw.tex(c);
  }
}
