// 場面1「ゆうやけの にじ」— 雲の高さに来た。夕焼けの雲海・大きな虹・気球・遠くのお城・鳥の群れ。
// 雲は「ふくらみ（半球）を何百も重ねた高さの面」を作り、低い金色の光で 縁=金 / 中間=桃 / 影=藤 に塗り分ける。
import { ok, okrgb, oklin } from '../color.js';

const W = 1600, H = 1200;
const SUN = [520, 520];                                   // 夕日の位置（背景座標）
const RB = { x: 860, y: 900, r: 705, w: 138, a0: -66, a1: 70, step: 4.6 };  // 虹：中心・半径・太さ・始まりと終わりの角度
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const sm = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

const fixed = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // 絵の構図を固定する専用の乱数列（他の部品の消費量に左右されない）
export const PAINT = { seed: 7 };

// ───────── 色の帯（OKLab で補間した 512 段） ─────────
function ramp(stops, n = 512, to = null, k = 0) {          // stops: [位置, L, C, H]。to/k は遠さの霞（その色へ k だけ寄せる）
  const lab = s => [s[0], s[1] * Math.cos(s[2] * Math.PI / 180), s[1] * Math.sin(s[2] * Math.PI / 180)];
  const out = new Uint8Array(n * 3), T = to && lab(to);
  for (let i = 0; i < n; i++) {
    const v = i / (n - 1); let j = 0; while (j < stops.length - 2 && v > stops[j + 1][0]) j++;
    const A = stops[j], B = stops[j + 1], f = clamp((v - A[0]) / (B[0] - A[0] || 1)), a = lab(A.slice(1)), b = lab(B.slice(1));
    let q = a.map((x, m) => x + (b[m] - x) * f); if (T) q = q.map((x, m) => x + (T[m] - x) * k);
    const c = okrgb(q[0], Math.hypot(q[1], q[2]), Math.atan2(q[2], q[1]) * 180 / Math.PI);
    for (let m = 0; m < 3; m++) out[i * 3 + m] = Math.round(c[m] * 255);
  }
  return out;
}

// ───────── 継ぎ目のない模様（筆むら・輪郭のゆがみに使う） ─────────
const NS = 256, NM = 255;
function noise(R, cx, cy, oct, gain = 0.5) {
  const out = new Float32Array(NS * NS); let amp = 1, sum = 0;
  for (let o = 0; o < oct; o++, cx *= 2, cy *= 2, amp *= gain) {
    const g = new Float32Array(cx * cy); for (let i = 0; i < g.length; i++) g[i] = R() * 2 - 1; sum += amp;
    const ix = new Int32Array(NS), ix1 = new Int32Array(NS), fx = new Float32Array(NS);
    for (let x = 0; x < NS; x++) { const u = x * cx / NS; ix[x] = u | 0; ix1[x] = (ix[x] + 1) % cx; const f = u - ix[x]; fx[x] = f * f * (3 - 2 * f); }
    for (let y = 0, i = 0; y < NS; y++) {
      const v = y * cy / NS, a = (v | 0) * cx, b = ((v | 0) + 1) % cy * cx; let f = v - (v | 0); f = f * f * (3 - 2 * f);
      for (let x = 0; x < NS; x++, i++) { const p = g[a + ix[x]], q = g[b + ix[x]], s = fx[x]; const m = p + (g[a + ix1[x]] - p) * s, n = q + (g[b + ix1[x]] - q) * s; out[i] += amp * (m + (n - m) * f); }
    }
  }
  const k = 1.5 / sum; for (let i = 0; i < out.length; i++) out[i] *= k; return out;
}

// ───────── もくもく雲の彫刻 ─────────
const LX = -0.60, LY = 0.62, LZ = 0.50;                    // 光：左上の低い夕日（画面の上が +）
class Sculpt {
  constructor(R, w, h) {
    this.R = R; this.w = w; this.h = h; const n = w * h;
    this.Z = new Float32Array(n); this.X = new Float32Array(n); this.Y = new Float32Array(n); this.M = new Float32Array(n); this.A = new Float32Array(n);
    this.n1 = noise(R, 3, 3, 2, 0.4); this.n2 = noise(R, 9, 9, 2, 0.4); this.brush = noise(R, 5, 26, 3, 0.55); this.dab = noise(R, 7, 11, 2, 0.45);
    this.tmp = canvas(8, 8);
  }
  start(w, h) { this.cw = w; this.ch = h; const n = w * h; this.Z.fill(-1e6, 0, n); this.A.fill(0, 0, n); this.X.fill(0, 0, n); this.Y.fill(0, 0, n); this.M.fill(0, 0, n); this.count = 0; }
  // ふくらみを1つ盛る。m = 雲全体での光の向き(-1..1)、sq = 縦のつぶれ、soft = 縁のやわらかさ
  lobe(cx, cy, r, z, m, sq = 1, soft = 1.2) {
    const { Z, X, Y, M, A, cw, ch, R } = this, ry = r * sq, wa = Math.min(r * 0.17, 17), e = wa * 1.4, x0 = Math.max(0, cx - r - e | 0), x1 = Math.min(cw - 1, cx + r + e | 0), y0 = Math.max(0, cy - ry - e | 0), y1 = Math.min(ch - 1, cy + ry + e | 0);
    if (x1 <= x0 || y1 <= y0) return; this.count++;
    const N = r > 46 ? this.n1 : this.n2, ox = R() * 256 | 0, oy = R() * 256 | 0, k = r * 0.34 + 2, ir = 1 / r, iy = 1 / ry, cov = r * 0.5 / soft, hz = r * 0.92;
    for (let y = y0; y <= y1; y++) {
      const nr = ((y + oy) & NM) << 8, nr2 = ((y + oy + 91) & NM) << 8;
      for (let x = x0, i = y * cw + x0; x <= x1; x++, i++) {
        const nx = (x - cx + N[nr | ((x + ox) & NM)] * wa) * ir, ny = (cy - y + N[nr2 | ((x + ox + 57) & NM)] * wa) * iy, q = nx * nx + ny * ny;
        if (q >= 1) continue;
        const a = (1 - q) * cov; if (a > A[i]) A[i] = a > 1 ? 1 : a;
        const h = z + hz * Math.sqrt(1 - q), d = h - Z[i];
        if (d <= -k) continue;
        if (d >= k) { Z[i] = h; X[i] = nx; Y[i] = ny; M[i] = m; }
        else { const f = 0.5 + 0.5 * d / k, g = 1 - f; Z[i] = Z[i] * g + h * f + k * f * g; X[i] = X[i] * g + nx * f; Y[i] = Y[i] * g + ny * f; M[i] = M[i] * g + m * f; }
      }
    }
  }
  // 積み雲のひとかたまり：芯 → 子 → 孫 → 正面のゆるい盛り上がり。min より小さい粒は作らない（つぶつぶにしない）
  heap(cx, cy, r, z, o = {}) {
    const { R } = this, sq = o.sq || 0.86, kids = o.kids || 6, soft = o.soft || 1.6, min = o.min || 13, lit = (dx, dy) => clamp((dx * LX + dy * LY) * 1.15, -1, 1);
    this.lobe(cx, cy, r, z, 0, sq, soft);
    for (let i = 0; i < kids; i++) {
      const a = Math.PI * (-0.10 + 1.2 * (i + 0.2 + R() * 0.6) / kids), dx = Math.cos(a), dy = Math.sin(a), k = r * (0.36 + R() * R() * 0.34), x = cx + dx * r * 0.8, y = cy - dy * r * sq * 0.8, m = lit(dx, dy);
      this.lobe(x, y, k, z + r * (0.12 + R() * 0.25), m, 0.94, soft);
      for (let j = R() * 1.5 | 0; j < 3; j++) { const b = a + (R() - 0.5) * 2.4, s = k * (0.4 + R() * 0.28); if (s > min) this.lobe(x + Math.cos(b) * k * 0.74, y - Math.sin(b) * k * 0.72, s, z + r * 0.22 + k * (0.1 + R() * 0.4), lit(dx * 0.7 + Math.cos(b) * 0.4, dy * 0.7 + Math.sin(b) * 0.4), 0.95, soft); }
    }
    for (let i = 0; i < (o.front ?? 5); i++) { const u = (R() - 0.5) * 1.35, v = (R() - 0.35) * 1.15, q = Math.min(0.95, u * u + v * v * 0.8), s = r * (0.24 + R() * 0.24); if (s > min) this.lobe(cx + u * r, cy + v * r * sq, s, z + r * 0.92 * Math.sqrt(1 - q) - s * 0.5, lit(u, -v) * 0.9, 0.84, soft); }
  }
  // 塗る → tmp に描き、ctx の (dx,dy) に置く
  paint(ctx, dx, dy, lut, o = {}) {
    const { Z, X, Y, M, A, cw, ch, dab, n2 } = this, img = new ImageData(cw, ch), D = img.data, rim = o.rim ?? 0.8, rc = o.rimC || [255, 232, 170], y0 = o.fall0 ?? 1e9, yk = 1 / (o.fallH || 200), sh = o.shadow ?? 1, sc = o.sc || 1, lift = o.lift || 0, fade = o.fadeY ?? 1e9, fk = 1 / (o.fadeH || 100);
    const ly = o.ly ?? LY, S = [[13 * sc | 0, 1], [30 * sc | 0, 1.05], [62 * sc | 0, 0.9]].map(([s, k]) => [Math.round(LX * s) - Math.round(LY * s) * cw, s * 0.62, k / (s * 0.75 + 1), Math.ceil(-LX * s)]);
    const [o1, h1, k1, e1] = S[0], [o2, h2, k2, e2] = S[1], [o3, h3, k3, e3] = S[2], bx = this.R() * 256 | 0, by = this.R() * 256 | 0;
    for (let y = 0, i = 0; y < ch; y++) {
      const fall = clamp((y - y0) * yk) * 0.42, af = 1 - clamp((y - fade) * fk);
      for (let x = 0; x < cw; x++, i++) {
        const a = A[i]; if (a <= 0 || af <= 0) continue;
        const nx = X[i], ny = Y[i], z = Z[i], q = nx * nx + ny * ny, nz = q < 1 ? Math.sqrt(1 - q) : 0;
        let s = 0, d, j;
        if (x > e1 && (j = i + o1) >= 0 && (d = (Z[j] - z - h1) * k1) > 0) s = d > 1 ? 1 : d;
        if (x > e2 && (j = i + o2) >= 0 && (d = (Z[j] - z - h2) * k2) > s) s = d > 1 ? 1 : d;
        if (x > e3 && (j = i + o3) >= 0 && (d = (Z[j] - z - h3) * k3) > s) s = d > 1 ? 1 : d;
        const b = dab[((y + x + by) & NM) << 8 | ((x - y + bx) & NM)], g = n2[((y * 3 + x + bx) & NM) << 8 | ((x * 3 - y) & NM)];
        let t = 0.47 + lift + 0.33 * (nx * LX + ny * ly + (nz - 0.5) * LZ) + 0.25 * M[i] - 0.17 * s * sh - fall + b * 0.035;
        // 絵の具の「面」：なだらかな所と、筆で塗り分けた段を混ぜる
        t = t < 0 ? 0 : t > 0.999 ? 0.999 : t; const u = t * 6, fl = u | 0, fr2 = u - fl, st = fr2 < 0.28 ? 0 : fr2 > 0.72 ? 1 : (fr2 - 0.28) * 2.2727;
        t = t * 0.42 + (fl + st * st * (3 - 2 * st)) * 0.0966667;
        const l = (t * 511 | 0) * 3; let r0 = lut[l], g0 = lut[l + 1], b0 = lut[l + 2];
        // 光の側の縁に金色
        const e = (1 - nz), rl = nx * LX + ny * ly; if (rl > 0.2 && e > 0.3) { let k = (e - 0.3) * 1.5 * (rl - 0.2) * 1.5 * (1 - s * 0.85) * rim; if (k > 0.9) k = 0.9; r0 += (rc[0] - r0) * k; g0 += (rc[1] - g0) * k; b0 += (rc[2] - b0) * k; }
        if (af < 1) { const k = (1 - af) * 0.9; r0 += (252 - r0) * k; g0 += (184 - g0) * k; b0 += (168 - b0) * k; }
        const gr = g * 3.2, p = i << 2; D[p] = r0 + gr; D[p + 1] = g0 + gr; D[p + 2] = b0 + gr; D[p + 3] = a * af * 255;
      }
    }
    const c = this.tmp; if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; } c.getContext('2d').putImageData(img, 0, 0);
    ctx.globalAlpha = o.alpha ?? 1; ctx.drawImage(c, dx, dy); ctx.globalAlpha = 1;
  }
}
const CLOUD = [[0, 0.50, 0.105, 296], [0.17, 0.585, 0.115, 308], [0.34, 0.68, 0.12, 335], [0.5, 0.775, 0.115, 8], [0.66, 0.855, 0.095, 38], [0.82, 0.925, 0.075, 72], [1, 0.968, 0.05, 90]];

// ───────── 空 ─────────
function sky(R, sc) {
  const w = W / 2, h = H / 2, c = canvas(w, h), g = c.getContext('2d'), img = g.createImageData(w, h), D = img.data;
  const lut = ramp([[0, 0.60, 0.125, 298], [0.16, 0.68, 0.13, 318], [0.33, 0.755, 0.135, 348], [0.5, 0.81, 0.125, 18], [0.66, 0.865, 0.115, 48], [0.82, 0.92, 0.115, 78], [1, 0.965, 0.075, 94]]);
  const n1 = sc.n1, br = sc.brush, sx = SUN[0] / 2, sy = SUN[1] / 2, rays = []; for (let i = 0; i < 64; i++) rays.push(R());
  for (let y = 0, p = 0; y < h; y++) {
    const v = y / h, base = v < 0.45 ? 0.02 + 0.68 * Math.pow(v / 0.45, 1.15) : 0.7 - (v - 0.45) * 0.55;
    for (let x = 0; x < w; x++, p += 4) {
      const dx = (x - sx), dy = (y - sy), d = Math.sqrt(dx * dx + dy * dy * 1.5);
      const big = n1[((y + (x >> 1)) & NM) << 8 | ((x - y + 40) & NM)], st = br[((y * 1 + (x >> 3)) & NM) << 8 | ((x >> 1) & NM)];
      // 光の筋：太陽から扇状に、幅のちがう帯
      const an = (Math.atan2(dy, dx) + Math.PI) * 10.186, ai = an | 0, af = an - ai, r1 = rays[ai & 63], r2 = rays[(ai + 1) & 63], ray = r1 + (r2 - r1) * af * af * (3 - 2 * af);
      let t = base + 0.42 * Math.exp(-d / 95) + (ray - 0.5) * 0.15 * Math.exp(-d / 330) * Math.min(1, d / 60) + big * 0.045 + st * 0.05;
      t = clamp(t, 0, 0.999); const u = t * 9, fl = u | 0, f = u - fl; t = t * 0.55 + (fl + sm(0.25, 0.75, f)) / 9 * 0.45;
      const l = (t * 511 | 0) * 3; D[p] = lut[l]; D[p + 1] = lut[l + 1]; D[p + 2] = lut[l + 2]; D[p + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  // 夕日
  const G = (x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); a.forEach(([s, c]) => q.addColorStop(s, c)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  G(sx, sy, 190, [[0, ok(0.97, 0.09, 92, 0.85)], [0.25, ok(0.95, 0.12, 85, 0.45)], [0.6, ok(0.9, 0.12, 65, 0.16)], [1, ok(0.88, 0.12, 50, 0)]]);
  g.fillStyle = ok(0.985, 0.045, 98); g.beginPath(); g.arc(sx, sy, 41, 0, 7); g.fill();
  G(sx - 6, sy - 6, 40, [[0, ok(0.99, 0.02, 100, 0.9)], [1, ok(0.98, 0.06, 95, 0)]]);
  return c;
}

function sunlit(g, r, a) { const q = g.createRadialGradient(SUN[0], SUN[1] + 20, 0, SUN[0], SUN[1] + 20, r); q.addColorStop(0, ok(0.95, 0.12, 86, a)); q.addColorStop(0.45, ok(0.9, 0.13, 66, a * 0.42)); q.addColorStop(1, ok(0.86, 0.13, 45, 0)); g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(SUN[0] - r, SUN[1] - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; }

// ───────── 遠くのお城 ─────────
function castle(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const wall = (cx, w, y0, y1, k = 0) => {                 // 円い塔：左が金色、右が藤色
    const q = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); q.addColorStop(0, ok(0.95 - k, 0.07, 80)); q.addColorStop(0.28, ok(0.90 - k, 0.075, 48)); q.addColorStop(0.62, ok(0.79 - k, 0.105, 8)); q.addColorStop(1, ok(0.66 - k, 0.115, 325));
    g.fillStyle = q; g.fillRect(cx - w / 2, y0, w, y1 - y0); g.fillStyle = ok(0.975, 0.06, 92, 0.9); g.fillRect(cx - w / 2, y0, 1.8, y1 - y0);
    g.strokeStyle = ok(0.62, 0.12, 345, 0.32); g.lineWidth = 1.3; if (y1 - y0 > 40) for (let y = y0 + 16, i = 0; y < y1 - 8; y += 13, i++) { const x = cx - w / 2 + w * (0.18 + (i * 0.37) % 0.56), u = Math.min(8, w * 0.2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + u, y); g.moveTo(x + u * 0.6, y + 4.5); g.lineTo(x + u * 1.7, y + 4.5); g.stroke(); }
  };
  const cren = (cx, w, y0, n, k = 0) => { wall(cx, w + 5, y0 - 5, y0 + 2, k); const u = (w + 5) / (n * 2 - 1); for (let i = 0; i < n; i++) { g.save(); g.beginPath(); g.rect(cx - (w + 5) / 2 + i * 2 * u, y0 - 10, u, 6); g.clip(); wall(cx, w + 5, y0 - 10, y0 - 4, k); g.restore(); } g.fillStyle = ok(0.62, 0.12, 320, 0.45); g.fillRect(cx - w / 2, y0 + 2, w, 2.4); };
  const roof = (cx, w, y0, h, H0) => {
    g.beginPath(); g.moveTo(cx - w / 2 - 4, y0); g.quadraticCurveTo(cx - w * 0.16, y0 - h * 0.35, cx, y0 - h); g.quadraticCurveTo(cx + w * 0.16, y0 - h * 0.35, cx + w / 2 + 4, y0); g.quadraticCurveTo(cx, y0 + 6, cx - w / 2 - 4, y0); g.closePath();
    const q = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); q.addColorStop(0, ok(0.88, 0.12, 70)); q.addColorStop(0.22, ok(0.76, 0.14, H0 + 20)); q.addColorStop(0.55, ok(0.63, 0.155, H0)); q.addColorStop(1, ok(0.49, 0.14, H0 - 18)); g.fillStyle = q; g.fill();
    g.save(); g.clip(); g.strokeStyle = ok(0.95, 0.06, 60, 0.28); g.lineWidth = 1.4; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(cx - w, y0 - h * i / 6); g.quadraticCurveTo(cx, y0 - h * i / 6 + 7, cx + w, y0 - h * i / 6); g.stroke(); } g.restore();
    g.fillStyle = ok(0.93, 0.12, 88); g.beginPath(); g.arc(cx, y0 - h, 2.6, 0, 7); g.fill();
  };
  const flag = (cx, y0, H0) => { g.strokeStyle = ok(0.9, 0.09, 80); g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx, y0); g.lineTo(cx, y0 - 20); g.stroke(); g.fillStyle = ok(0.72, 0.18, H0); g.beginPath(); g.moveTo(cx, y0 - 20); g.quadraticCurveTo(cx + 9, y0 - 25, cx + 18, y0 - 17); g.quadraticCurveTo(cx + 9, y0 - 15, cx, y0 - 10); g.fill(); };
  const win = (cx, cy, w, h) => { g.fillStyle = ok(0.55, 0.13, 325, 0.8); g.beginPath(); g.arc(cx, cy, w / 2 + 1.4, Math.PI, 0); g.lineTo(cx + w / 2 + 1.4, cy + h + 1); g.lineTo(cx - w / 2 - 1.4, cy + h + 1); g.fill(); g.fillStyle = ok(0.95, 0.12, 92); g.beginPath(); g.arc(cx, cy, w / 2, Math.PI, 0); g.lineTo(cx + w / 2, cy + h); g.lineTo(cx - w / 2, cy + h); g.fill(); };
  // 奥の塔 → 本体 → 手前の塔
  wall(-34, 22, -118, 0, 0.03); roof(-34, 24, -118, 44, 330); wall(38, 20, -104, 0, 0.03); roof(38, 22, -104, 40, 330);
  wall(2, 34, -150, 0); cren(2, 34, -150, 4); wall(2, 24, -168, -150); roof(2, 28, -166, 62, 312); flag(2, -228, 10);
  wall(-2, 112, -72, 0); cren(-2, 112, -72, 9);
  wall(-62, 30, -98, 0); cren(-62, 30, -98, 4); roof(-62, 30, -102, 54, 318); flag(-62, -156, 55);
  wall(62, 32, -86, 0); cren(62, 32, -86, 4); roof(62, 32, -90, 52, 318); flag(62, -142, 10);
  win(2, -132, 8, 12); win(-62, -74, 7, 11); win(62, -64, 7, 11); win(-34, -100, 5, 8); win(38, -90, 5, 8); win(-28, -48, 7, 11); win(28, -48, 7, 11); win(2, -98, 7, 11);
  win(0, -22, 22, 24);
  g.restore();
}

// ───────── 雲海の1列 ─────────
function row(sc, g, o) {
  const { R } = sc; sc.start(W, o.h); const m = o.r1 * 0.6;
  for (let x = -m; x < W + m;) { const r = o.r0 + (o.r1 - o.r0) * Math.pow(R(), 1.5), top = o.top(x) - o.y; sc.heap(x, top + r * (0.78 + R() * 0.32), r, R() * r * 0.4, { sq: o.sq, kids: o.kids, front: o.front, min: o.min }); x += r * (0.72 + R() * 0.5); }
  if (o.fill) for (let y = o.fill; y < o.h + o.r1 * 0.3; y += o.r1 * 0.55) for (let x = -m; x < W + m;) { const r = o.r1 * (0.5 + R() * 0.45); sc.heap(x, y + (o.top(x) - o.top(800)) * 0.25 + R() * r * 0.5, r, o.r1 * 0.35 + y * 0.35 + R() * r * 0.3, { sq: 0.8, kids: 5, front: 3, min: o.min }); x += r * (1.0 + R() * 0.6); }
  sc.paint(g, 0, o.y, o.lut, o);
}

// ───────── 気球（回転体として柄を巻きつけ、ふくらんだ布の一枚ずつに陰影） ─────────
function balloon(kind) {
  const w = 300, h = 420, c = canvas(w, h), g = c.getContext('2d'), img = g.createImageData(w, h), D = img.data, cx = w / 2, top = 12, bh = 290, rad = 132;
  const P = [[[0.72, 0.19, 12], [0.95, 0.055, 88]], [[0.80, 0.115, 210], [0.96, 0.05, 92], [0.88, 0.15, 90]], [[0.71, 0.15, 308], [0.93, 0.07, 350]], [[0.86, 0.15, 82], [0.80, 0.13, 165]]][kind];
  const tone = P.map(([L, C, H]) => ramp([[0, L * 0.66, C * 0.95, H + (H > 180 ? -8 : -26)], [0.4, L * 0.87, C * 1.05, H - 6], [0.68, L, C, H], [0.88, Math.min(0.96, L + 0.08), C * 0.8, H < 180 ? H + 12 : H], [1, 0.965, C * 0.35, H < 180 ? 80 : H]], 256)), gores = [14, 12, 12, 16][kind];
  const prof = v => v < 0 || v > 1 ? 0 : v < 0.47 ? Math.sqrt(Math.max(0, 1 - ((0.47 - v) / 0.47) ** 2)) : 0.17 + 0.83 * Math.pow(Math.max(0, Math.cos((v - 0.47) / 0.53 * Math.PI / 2)), 0.82);
  for (let y = top; y < top + bh; y++) {
    const v = (y - top) / bh, rr = prof(v) * rad, sl = clamp(-(prof(v + 0.01) - prof(v - 0.01)) / 0.02 * rad / bh * 0.9, -2, 2), up = -sl / Math.hypot(1, sl);
    for (let x = Math.max(0, cx - rr - 1 | 0); x <= Math.min(w - 1, cx + rr + 1); x++) {
      const cov = clamp(rr - Math.abs(x + 0.5 - cx) + 0.5); if (cov <= 0) continue;
      const uu = clamp((x + 0.5 - cx) / rr, -0.999, 0.999), lon = Math.asin(uu), cl = Math.cos(lon), ln = lon / Math.PI + 0.5, gu = ln * gores + (kind & 1 ? 0.5 : 0), gi = Math.floor(gu), gf = gu - gi - 0.5, aa = 0.04 + 0.03 / Math.max(0.15, cl);
      let k = 0, k2 = 0, mix = 0;                                // 柄
      if (kind === 0) {                                         // 赤と生成りのたてじま＋まん中の帯に五角の星
        k2 = 1; const st = 0.5 + 0.5 * clamp((0.5 - Math.abs(gf)) / aa); mix = gi & 1 ? st : 1 - st;
        if (v > 0.36 && v < 0.64) { const q = ln * 5, hx = (q - Math.floor(q) - 0.5) * 2.5, hy = (0.494 - v) * 9.4, w5 = Math.atan2(hx, hy) / 1.256637 + 5.5, tip = Math.abs(w5 - Math.floor(w5) - 0.5) * 2; mix = sm(-0.04, 0.05, Math.hypot(hx, hy) - 0.47 - 0.53 * Math.pow(1 - tip, 1.25)); mix *= sm(0.371, 0.379, v) * sm(0.629, 0.621, v); }
      } else if (kind === 1) { const z = v * 7.2 + Math.abs(gf) * 1.5, b = Math.floor(z) % 3; k = b; k2 = (b + 1) % 3; mix = sm(1 - aa * 2, 1, z - Math.floor(z)); }   // ぎざぎざ
      else if (kind === 2) { const rv = v * 7.5, ri = Math.floor(rv), lo = ln * 7 + (ri & 1) * 0.5, a = (lo - Math.floor(lo) - 0.5) * Math.max(0.5, rr / rad), b = rv - ri - 0.5; k2 = 1; mix = 1 - sm(0.25, 0.32, Math.hypot(a, b)); }   // 水玉
      else { const sp = gu * 0.5 + v * 3.2, f = sp - Math.floor(sp); k2 = 1; mix = Math.min(sm(0, aa, f), sm(0.5 + aa, 0.5, f)); }   // ななめ巻き
      const nx = uu * 0.92 + cl * gf * 0.59, nz = cl * 0.9, il = 1 / Math.hypot(nx, up, nz), dif = (nx * -0.62 + up * 0.55 + nz * 0.56) * il, ag = Math.abs(gf);
      let t = 0.46 + 0.46 * dif - (ag > 0.42 ? (ag - 0.42) * 1.6 : 0); if (uu > 0.55) t += (uu - 0.55) * 0.28; if (uu < -0.4) t += (-uu - 0.4) * 0.25 * (1 - v * 0.6);   // 右は照り返し・左は夕日の縁
      const hi = Math.max(0, (nx * -0.42 + up * 0.52 + nz * 0.74) * il); t = clamp(Math.min(t, 0.86) + Math.pow(hi, 34) * 0.30, 0, 0.999);
      const l = (t * 255 | 0) * 3, A = tone[k], B = tone[k2], p = (y * w + x) * 4; for (let m = 0; m < 3; m++) D[p + m] = A[l + m] + (B[l + m] - A[l + m]) * mix; D[p + 3] = 255 * cov;
    }
  }
  g.putImageData(img, 0, 0);
  // すその飾り・綱・かご
  const y0 = top + bh - 3, rb = prof(1) * rad + 3; g.lineCap = 'round';
  g.strokeStyle = ok(0.58, 0.10, 40); g.lineWidth = 2.4; for (const s of [-1, -0.36, 0.36, 1]) { g.beginPath(); g.moveTo(cx + s * rb * 0.92, y0 + 4); g.lineTo(cx + s * 21, y0 + 62); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = cx - rb + (i + 0.5) * rb / 3, q = g.createLinearGradient(cx - rb, 0, cx + rb, 0), H0 = P[i % P.length]; q.addColorStop(0, ok(Math.min(0.96, H0[0] + 0.05), H0[1], H0[2])); q.addColorStop(1, ok(H0[0] * 0.75, H0[1], H0[2] - 14)); g.fillStyle = q; g.beginPath(); g.moveTo(x - rb / 6 - 0.6, y0 - 3); g.lineTo(x + rb / 6 + 0.6, y0 - 3); g.lineTo(x + rb / 6 + 0.6, y0 + 5); g.arc(x, y0 + 5, rb / 6 + 0.6, 0, Math.PI); g.fill(); }
  const bx = cx - 26, by = y0 + 60, bw = 52, bhh = 42, bg = g.createLinearGradient(bx, 0, bx + bw, 0); bg.addColorStop(0, ok(0.88, 0.11, 78)); bg.addColorStop(0.4, ok(0.74, 0.12, 58)); bg.addColorStop(1, ok(0.52, 0.11, 28));
  const basket = () => { g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + bw, by); g.quadraticCurveTo(bx + bw - 1, by + bhh, bx + bw - 13, by + bhh); g.lineTo(bx + 13, by + bhh); g.quadraticCurveTo(bx + 1, by + bhh, bx, by); g.closePath(); };
  g.fillStyle = bg; basket(); g.fill(); g.save(); basket(); g.clip(); for (let r = 0; r < 5; r++) for (let i = -1; i < 8; i++) { const x = bx + i * 8 + (r & 1) * 4, y = by + 6 + r * 8; g.strokeStyle = ok(0.93, 0.08, 80, 0.5); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - 3, x + 8, y); g.stroke(); g.strokeStyle = ok(0.42, 0.10, 20, 0.35); g.beginPath(); g.moveTo(x, y + 3); g.quadraticCurveTo(x + 4, y, x + 8, y + 3); g.stroke(); } g.restore();
  g.lineWidth = 8; const lg = g.createLinearGradient(bx, 0, bx + bw, 0); lg.addColorStop(0, ok(0.93, 0.10, 82)); lg.addColorStop(0.5, ok(0.78, 0.13, 50)); lg.addColorStop(1, ok(0.58, 0.12, 25)); g.strokeStyle = lg; g.beginPath(); g.moveTo(bx + 1, by); g.lineTo(bx + bw - 1, by); g.stroke();
  return c;
}

// ───────── 鳥（右向き・まるい） ─────────
function birdBody() {
  const c = canvas(150, 120), g = c.getContext('2d');
  const body = () => { g.beginPath(); g.moveTo(8, 50); g.quadraticCurveTo(26, 52, 38, 44); g.bezierCurveTo(54, 18, 88, 14, 108, 26); g.bezierCurveTo(130, 38, 128, 72, 106, 86); g.bezierCurveTo(80, 102, 46, 94, 32, 72); g.quadraticCurveTo(20, 66, 4, 68); g.quadraticCurveTo(12, 60, 8, 50); g.closePath(); };
  g.fillStyle = ok(0.80, 0.16, 58); g.beginPath(); g.moveTo(119, 42); g.quadraticCurveTo(136, 46, 141, 54); g.quadraticCurveTo(130, 62, 119, 60); g.fill(); g.fillStyle = ok(0.66, 0.15, 38); g.beginPath(); g.moveTo(120, 53); g.lineTo(139, 55); g.quadraticCurveTo(130, 62, 119, 60); g.fill();
  let q = g.createLinearGradient(40, 14, 90, 100); q.addColorStop(0, ok(0.98, 0.035, 90)); q.addColorStop(0.45, ok(0.94, 0.05, 60)); q.addColorStop(0.8, ok(0.82, 0.10, 5)); q.addColorStop(1, ok(0.68, 0.12, 325)); g.fillStyle = q; body(); g.fill();
  g.save(); body(); g.clip(); q = g.createRadialGradient(84, 92, 6, 84, 92, 44); q.addColorStop(0, ok(0.95, 0.06, 75, 0.9)); q.addColorStop(1, ok(0.92, 0.08, 60, 0)); g.fillStyle = q; g.fillRect(0, 0, 150, 120); g.restore();
  g.fillStyle = ok(0.76, 0.17, 12, 0.75); g.beginPath(); g.ellipse(104, 63, 8, 5.5, 0, 0, 7); g.fill();
  g.fillStyle = ok(0.32, 0.09, 310); g.beginPath(); g.ellipse(107, 46, 5, 6.4, 0, 0, 7); g.fill(); g.fillStyle = ok(0.98, 0.02, 90); g.beginPath(); g.arc(109, 43.6, 2.1, 0, 7); g.fill();
  return c;
}
function birdWing() {                                       // 付け根が下
  const c = canvas(100, 110), g = c.getContext('2d'), q = g.createLinearGradient(20, 0, 70, 108); q.addColorStop(0, ok(0.97, 0.06, 88)); q.addColorStop(0.4, ok(0.88, 0.11, 40)); q.addColorStop(0.75, ok(0.76, 0.14, 5)); q.addColorStop(1, ok(0.66, 0.13, 330));
  g.fillStyle = q; g.beginPath(); g.moveTo(72, 104); g.bezierCurveTo(92, 70, 80, 26, 44, 8); g.bezierCurveTo(36, 3, 30, 8, 33, 17); g.bezierCurveTo(22, 14, 16, 21, 22, 31); g.bezierCurveTo(11, 31, 8, 40, 17, 48); g.bezierCurveTo(8, 52, 10, 62, 20, 66); g.bezierCurveTo(26, 88, 48, 108, 72, 104); g.fill();
  g.strokeStyle = ok(0.98, 0.05, 90, 0.6); g.lineWidth = 2.6; g.lineCap = 'round'; for (const [x, y, a, b] of [[38, 22, 62, 74], [28, 38, 56, 82], [24, 55, 52, 90]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + a) / 2 + 8, (y + b) / 2 - 6, a, b); g.stroke(); }
  return c;
}

// ───────── 虹の小片：重ねても濃さが変わらない継ぎ目 ─────────
function wedge() {
  const S = 1.6, w = 160, h = 288, c = canvas(w, h), g = c.getContext('2d'), img = g.createImageData(w, h), D = img.data, st = RB.step * Math.PI / 180, ov = st * 0.55, r0 = RB.r - RB.w / 2, n = 256;
  const lut = ramp([[0, 0.68, 0.17, 312], [0.145, 0.70, 0.165, 294], [0.19, 0.77, 0.14, 242], [0.315, 0.81, 0.13, 224], [0.36, 0.85, 0.15, 168], [0.485, 0.87, 0.165, 145], [0.525, 0.925, 0.165, 106], [0.655, 0.93, 0.16, 94], [0.695, 0.83, 0.17, 64], [0.82, 0.79, 0.18, 50], [0.865, 0.72, 0.21, 20], [1, 0.69, 0.215, 6]], n);
  for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p += 4) {
    const X = (x + 0.5 - w / 2) / S, Y = RB.r + (h / 2 - y - 0.5) / S, rr = Math.hypot(X, Y), an = Math.abs(Math.atan2(X, Y)), b = (rr - r0) / RB.w;
    const ed = sm(-0.10, 0.10, b) * sm(1.07, 0.93, b); if (ed <= 0) continue;
    const s = sm(st / 2 + ov / 2, st / 2 - ov / 2, an); if (s <= 0) continue;
    const u = b * 6, sheen = Math.abs(Math.sin(u * Math.PI)), al = ed * (0.70 + 0.10 * sheen), a = 1 - Math.pow(1 - al, s), l = (clamp(b, 0, 0.999) * (n - 1) | 0) * 3, lt = sheen * 0.16;
    for (let m = 0; m < 3; m++) D[p + m] = lut[l + m] + (255 - lut[l + m]) * lt; D[p + 3] = a * 255;
  }
  g.putImageData(img, 0, 0); return c;
}
function twinkle() {
  const c = canvas(128, 128), g = c.getContext('2d'); let q = g.createRadialGradient(64, 64, 0, 64, 64, 60); q.addColorStop(0, ok(0.98, 0.06, 95, 0.9)); q.addColorStop(0.25, ok(0.95, 0.10, 85, 0.35)); q.addColorStop(1, ok(0.9, 0.12, 60, 0)); g.fillStyle = q; g.fillRect(0, 0, 128, 128);
  g.fillStyle = ok(0.99, 0.025, 98); for (const [a, b] of [[60, 7], [7, 60]]) { g.beginPath(); g.moveTo(64 - a, 64); g.quadraticCurveTo(64 - 5, 64 - 5, 64, 64 - b); g.quadraticCurveTo(64 + 5, 64 - 5, 64 + a, 64); g.quadraticCurveTo(64 + 5, 64 + 5, 64, 64 + b); g.quadraticCurveTo(64 - 5, 64 + 5, 64 - a, 64); g.fill(); }
  g.beginPath(); g.arc(64, 64, 9, 0, 7); g.fill(); return c;
}

// ───────── 動く物（毎フレームの確保なし） ─────────
let SC = null;                                             // 彫刻台（layers と sprites で共用し、終わったら捨てる）
const ONE = [1, 1, 1], WARM = [1, 0.93, 0.9], HAZE = [1, 0.9, 0.82], GOLD = [1, 0.95, 0.80], O = { rot: 0, alpha: 1, add: 0, flip: false, tint: ONE, ax: 0.5, ay: 0.5 };
function opt(rot, alpha, add = 0, flip = false, tint = ONE) { O.rot = rot; O.alpha = alpha; O.add = add; O.flip = flip; O.tint = tint; return O; }
function drift(d, tex, t, v, y, w, a, off, tint) { const span = W + w * 1.3, x = (t * v + off) % span - w * 0.65; d.sprite(tex, x, y + 5 * Math.sin(t * 0.4 + off), w, w * tex.h / tex.w, opt(0, a, 0, false, tint)); }
function fly(d, tex, t, x, y, w, sp, ph, ex, tint = ONE) { const b = Math.sin(t * sp * 2 + ph * 6.28); d.sprite(tex, x + 20 * Math.sin(t * sp + ph * 9), y + 15 * b - ex * 10 * Math.abs(Math.sin(t * 3 + ph * 5)), w, w * tex.h / tex.w, opt(0.05 * Math.sin(t * sp * 1.7 + ph * 4), 1, 0, false, tint)); }
function wing(d, tex, x, y, s, f, tilt, tint) { const h = s * 0.80 * (f > 0 ? 0.25 + 0.75 * f : -0.2 + 0.62 * f); d.sprite(tex, x - Math.sin(tilt) * h * 0.4, y - h * 0.42, s * 0.62, Math.abs(h), opt(h < 0 ? tilt + Math.PI : tilt, 1, 0, h < 0, tint)); }
const mul = (c, k) => c.map(v => v * k), NW = Math.round((RB.a1 - RB.a0) / RB.step);

function rainbow(d, S, t, st) {                             // 左の足もとから右へ架かっていく。まだの所はうっすら予告
  const p = st.p, ex = st.excite, rnd = st.rnd, front = (0.10 + 0.93 * p) * NW;
  for (let i = 0; i <= NW; i++) {
    const a = (RB.a0 + i * RB.step) * Math.PI / 180, g = clamp((front - i) * 0.45), al = (0.07 + 0.93 * g) * (0.93 + 0.07 * Math.sin(t * 1.4 - i * 0.42)), rr = RB.r + ex * 5 * Math.sin(t * 7 - i * 0.6);
    d.sprite(S.arc, RB.x + Math.sin(a) * rr, RB.y - Math.cos(a) * rr, 100, 180, opt(-a, al));
  }
  for (let i = 0; i < 9; i++) {                             // きらめき：架かった所だけ
    const life = t * (0.28 + rnd[i + 8] * 0.2) + rnd[i + 20], c = Math.floor(life), f = life - c, r1 = rnd[(i * 7 + c * 5) & 63], r2 = rnd[(i * 11 + c * 3 + 9) & 63], a = (RB.a0 + Math.min(NW, front) * r1 * RB.step) * Math.PI / 180, rr = RB.r + (r2 - 0.5) * RB.w * 1.05, s = (26 + 34 * r2) * Math.sin(f * Math.PI) * (1 + ex * 0.5);
    if (s > 1) d.sprite(S.star, RB.x + Math.sin(a) * rr, RB.y - Math.cos(a) * rr, s, s, opt(f * 0.8, 0.95, 0.75));
  }
  if (p < 0.985) { const a = (RB.a0 + (front - 0.5) * RB.step) * Math.PI / 180, x = RB.x + Math.sin(a) * RB.r, y = RB.y - Math.cos(a) * RB.r, s = 92 + 8 * Math.sin(t * 4) + ex * 24; d.sprite(S.star, x, y, s, s, opt(0.2 * Math.sin(t * 0.9), 0.9, 0, false, GOLD)); }
}

export default {
  env: { key: mul(oklin(0.92, 0.10, 72), 1.18), keyDir: [-0.60, 0.58, 0.55], sky: mul(oklin(0.82, 0.10, 12), 0.62), ground: mul(oklin(0.66, 0.11, 325), 0.42), shadow: oklin(0.40, 0.115, 300), glow: 0.15 },

  layers() {
    const R = fixed(PAINT.seed), sc = SC = new Sculpt(R, W, 520), out = [];
    out.push({ canvas: sky(R, sc), par: 0.06 });
    { // 遠景：高いうろこ雲、地平の雲、お城の塔雲
      const c = canvas(W, H), g = c.getContext('2d'), hz = [0.86, 0.10, 50];
      sc.start(W, 350);
      for (let b = 0; b < 4; b++) for (let x = -60 + R() * 90; x < 1680; x += 60 + R() * 120) {
        if (Math.sin(x * 0.0062 + b * 1.9) < 0.0) continue; const y = 62 + b * 62 - (x - 800) * 0.045 + (R() - 0.5) * 22, s = (44 - b * 6) * (0.7 + R() * 0.6);
        for (let j = -3; j <= 3; j++) sc.lobe(x + j * s * 0.62 + (R() - 0.5) * s * 0.5, y + (R() - 0.5) * s * 0.34, s * (0.98 - Math.abs(j) * 0.2) * (0.8 + R() * 0.35), 0, 0, 0.42, 5);
      }
      sc.paint(g, 0, 0, ramp([[0, 0.62, 0.125, 308], [0.3, 0.70, 0.135, 332], [0.55, 0.80, 0.13, 8], [0.78, 0.885, 0.11, 46], [1, 0.95, 0.085, 82]]), { alpha: 0.86, ly: -0.72, lift: 0.0, shadow: 0, rim: 0.55 });
      const mist = (y, h, L, C, Hh, a) => { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, ok(L, C, Hh, 0)); q.addColorStop(1, ok(L, C, Hh, a)); g.fillStyle = q; g.fillRect(0, y, W, H - y); };
      mist(500, 90, 0.90, 0.095, 62, 0.85);
      row(sc, g, { y: 470, h: 200, top: x => 540 + 12 * Math.sin(x * 0.011) - 34 * Math.exp(-(((x - 230) / 120) ** 2)), r0: 14, r1: 40, sq: 0.62, min: 6, lut: ramp(CLOUD, 512, hz, 0.42), lift: 0.06, sc: 0.35, fall0: 100, fallH: 160 });
      sc.start(700, 420); const T = (x, y, r, z, o) => sc.heap(x - 680, y - 380, r, z, o);
      T(1030, 640, 120, 0); T(960, 602, 74, 20); T(1105, 612, 78, 10); T(1030, 562, 74, 10); T(890, 655, 66, 20); T(1180, 660, 70, 20);
      const lt = ramp(CLOUD, 512, hz, 0.24); sc.paint(g, 680, 380, lt, { lift: 0.04, sc: 0.6, fall0: 180, fallH: 220 });
      castle(g, 1032, 524, 0.9);
      sc.start(420, 160); for (const [x, y, r] of [[1078, 527, 24], [1112, 533, 27], [1150, 537, 25], [1190, 533, 28], [1226, 529, 22], [1096, 551, 34], [1160, 555, 38], [1215, 551, 32]]) sc.heap(x - 940, y - 470, r, 0, { min: 9 }); sc.paint(g, 820, 470, lt, { lift: 0.05, sc: 0.4, fadeY: 78, fadeH: 60 });
      mist(560, 110, 0.86, 0.095, 38, 0.75);
      row(sc, g, { y: 540, h: 250, top: x => 604 + 16 * Math.sin(x * 0.008 + 1) - 20 * Math.sin(x * 0.019), r0: 26, r1: 66, sq: 0.7, min: 9, lut: ramp(CLOUD, 512, hz, 0.22), lift: 0.05, sc: 0.5, fall0: 110, fallH: 160 });
      sunlit(g, 460, 0.75); out.push({ canvas: c, par: 0.16 });
    }
    { // 中景：2列（虹の足もとはこの後ろへ沈む）
      const c = canvas(W, H), g = c.getContext('2d');
      row(sc, g, { y: 590, h: 330, top: x => 662 + 24 * Math.sin(x * 0.0062 + 2.4) + 14 * Math.sin(x * 0.017), r0: 44, r1: 104, sq: 0.78, min: 14, lut: ramp(CLOUD, 512, [0.85, 0.11, 30], 0.1), lift: 0.03, sc: 0.8, fall0: 120, fallH: 190 });
      row(sc, g, { y: 670, h: 330, top: x => 775 - 46 * Math.pow(Math.abs(x - 800) / 800, 2) + 24 * Math.sin(x * 0.0085), r0: 74, r1: 138, sq: 0.8, min: 18, lut: ramp(CLOUD, 512), sc: 1, fall0: 110, fallH: 260 });
      sunlit(g, 520, 0.4);
      const q = g.createLinearGradient(0, 800, 0, 960); q.addColorStop(0, ok(0.70, 0.12, 335, 0)); q.addColorStop(1, ok(0.64, 0.125, 318, 0.92)); g.fillStyle = q; g.fillRect(0, 800, W, H - 800);
      row(sc, g, { y: 800, h: 400, top: x => 905 - 40 * Math.sin(x * 0.0051 + 0.6), r0: 100, r1: 175, sq: 0.8, min: 24, fill: 300, lut: ramp(CLOUD, 512), sc: 1.2, fall0: 110, fallH: 330 });
      out.push({ canvas: c, par: 0.34 });
    }
    { // 手前：左右の大きな雲のかたまり
      const c = canvas(W, H), g = c.getContext('2d'), lut = ramp([[0, 0.46, 0.115, 294], [0.17, 0.555, 0.125, 306], [0.34, 0.66, 0.13, 332], [0.5, 0.765, 0.125, 6], [0.66, 0.85, 0.105, 36], [0.82, 0.92, 0.085, 70], [1, 0.965, 0.055, 90]]), o = { fall0: 210, fallH: 620, sc: 1.4 };
      const heaps = L => { for (const [x, y, r, z, k] of L) sc.heap(x, y, r, z, { min: 21, kids: k || 6, front: k ? 6 : 5 }); };
      sc.start(760, 780); heaps([[90, 280, 190, 0, 7], [296, 424, 138, 70], [56, 500, 176, 130], [456, 556, 82, 110], [250, 620, 146, 180], [50, 690, 160, 230], [410, 720, 130, 210], [560, 760, 84, 180]]); sc.paint(g, 0, 430, lut, o);
      sc.start(760, 820); heaps([[690, 302, 186, 0, 7], [462, 474, 138, 70], [708, 540, 168, 130], [306, 606, 80, 110], [516, 666, 146, 180], [716, 730, 160, 230], [350, 766, 130, 210], [200, 800, 80, 180]]); sc.paint(g, W - 760, 395, lut, { ...o, lift: -0.045, fall0: 230 });
      out.push({ canvas: c, par: 0.6 });
    }
    return out;
  },

  sprites() {
    const R = fixed(PAINT.seed + 100), sc = SC || new Sculpt(R, 512, 256), lut = ramp(CLOUD, 512, [0.87, 0.10, 45], 0.26), S = {};
    const cloud = (w, h, f, o) => { const c = canvas(w, h); sc.start(w, h); f(); sc.paint(c.getContext('2d'), 0, 0, lut, o); return c; };
    S.bank = cloud(512, 250, () => { sc.heap(256, 132, 88, 10, { min: 18 }); sc.heap(152, 160, 64, 20, { min: 16 }); sc.heap(362, 156, 68, 20, { min: 16 }); sc.heap(80, 184, 38, 20, { min: 15 }); sc.heap(436, 182, 42, 20, { min: 15 }); }, { fall0: 90, fallH: 190, fadeY: 176, fadeH: 62, lift: 0.03, sc: 0.8 });
    S.puff = cloud(300, 170, () => { sc.heap(142, 86, 56, 8, { min: 12 }); sc.heap(76, 108, 38, 10, { min: 12 }); sc.heap(214, 104, 44, 12, { min: 12 }); }, { fall0: 60, fallH: 140, fadeY: 116, fadeH: 46, lift: 0.05, sc: 0.6 });
    SC = null;
    for (let i = 0; i < 4; i++) S['bal' + i] = balloon(i);
    S.bird = birdBody(); S.wing = birdWing(); S.arc = wedge(); S.star = twinkle();
    return S;
  },

  after(k, d, S, t, st) {
    const rnd = st.rnd, ex = st.excite;
    if (k === 0) {                                          // 空のすぐ後：お城の後ろを流れる雲
      drift(d, S.puff, t, 5, 235, 300, 0.8, rnd[1] * 1900, WARM); drift(d, S.puff, t, 7, 385, 210, 0.75, rnd[1] * 1900 + 900, WARM);
    } else if (k === 1) {                                   // 遠景のすぐ後：虹 → 遠い気球 → 虹の足もとの雲
      rainbow(d, S, t, st);
      fly(d, S.bal1, t, 1212, 462, 40, 0.4, rnd[34], 0, HAZE); fly(d, S.bal0, t, 800, 486, 34, 0.43, rnd[35], 0, HAZE);
      fly(d, S.bal2, t, 1362, 306, 118, 0.31, rnd[30], ex); fly(d, S.bal3, t, 886, 338, 80, 0.37, rnd[31], ex);
      drift(d, S.bank, t, 11, 612, 350, 1, rnd[2] * 1900 + 300, ONE); drift(d, S.bank, t, 14, 655, 460, 1, rnd[2] * 1900 + 1300, ONE);
    } else if (k === 2) {                                   // 中景と手前の雲の間
      drift(d, S.bank, t, 19, 790, 560, 1, rnd[3] * 1900 + 1100, ONE);
      fly(d, S.bal1, t, 268, 252, 168, 0.27, rnd[32], ex); fly(d, S.bal0, t, 700, 330, 232, 0.22, rnd[33], ex);
    }
  },

  draw(d, S, t, st) {                                       // 鳥の群れ：弧を描いて横切る
    const ex = st.excite, lap = (t * 0.030 + 0.32) % 1, bx = -260 + lap * 2150, by = 235 + 70 * Math.sin(lap * 5.2);
    for (let i = 0; i < 6; i++) {
      const side = i & 1 ? 1 : -1, k = (i + 1) >> 1, x = bx - k * 82 + 10 * Math.sin(t * 0.7 + i), y = by + side * k * 36 + 9 * Math.sin(t * 1.3 + i * 1.7), s = 1 - k * 0.08, fl = Math.sin(t * (7.5 + ex * 4) + i * 0.9), tilt = -0.10 * Math.cos(lap * 5.2) + 0.05 * Math.sin(t + i), bs = 74 * s;
      wing(d, S.wing, x + 5 * s, y - 6 * s, bs, fl, tilt, WARM); d.sprite(S.bird, x, y - fl * 3, bs, bs * 0.8, opt(tilt, 1)); wing(d, S.wing, x - 5 * s, y - 2 * s, bs * 1.08, fl, tilt, ONE);
    }
  },
};
