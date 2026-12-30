// くも（降らせ役）と手本の手。絵は起動時に「高さの地図」から陰影を計算して描き、毎フレームはスプライトだけ。
import { ok, okrgb } from './color.js';

const TAU = Math.PI * 2, { sin, cos, min, max, abs, exp, sqrt, PI, hypot, atan2, floor } = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const hash = n => { const s = sin(n * 127.1 + 11.7) * 43758.5453; return s - floor(s); };   // 固定の散らし（乱数の代わり）

/* ───────── 立体の素：カプセル群 → 高さ・法線・輪郭 ───────── */
// prims: [x0,y0,r0,z0, x1,y1,r1,z1]（後半省略で球）。k が大きいほど継ぎ目がなめらか
function relief(W, H, prims, k, aoR) {
  W = Math.ceil(W); H = Math.ceil(H);
  const N = W * H, h = new Float32Array(N), sd = new Float32Array(N), ik = 1 / k;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    let sum = 0, best = -1e9, top = -1e9;
    for (const p of prims) {
      let r = p[2], z = p[3], dx = x + 0.5 - p[0], dy = y + 0.5 - p[1];
      if (p.length > 4) {
        const ex = p[4] - p[0], ey = p[5] - p[1], u = clamp((dx * ex + dy * ey) / (ex * ex + ey * ey), 0, 1);
        dx -= ex * u; dy -= ey * u; r += (p[6] - r) * u; z += (p[7] - z) * u;
      }
      const d = sqrt(dx * dx + dy * dy), e = r - d; if (e > best) best = e;
      const v = e > 0 ? z + sqrt(max(0, r * r - d * d)) : z + e * 5;
      if (v > top) { sum = sum * exp((top < -1e8 ? 0 : top - v) * ik) + 1; top = v; } else if (v > top - 9 * k) sum += exp((v - top) * ik);
    }
    h[i] = top + k * Math.log(sum); sd[i] = best;
  }
  const b = blur(h, sd, W, H, aoR);
  return { W, H, h, sd, b };
}
function blur(h, sd, W, H, R) {                         // 輪郭の内側だけで平均（くぼみの影に使う）
  const N = W * H, a = new Float32Array(N), w = new Float32Array(N), a2 = new Float32Array(N), w2 = new Float32Array(N);
  for (let i = 0; i < N; i++) if (sd[i] > -1) { a[i] = h[i]; w[i] = 1; }
  const pass = (s, o, n, m, st, ln) => { for (let j = 0; j < m; j++) { let acc = 0; const b = j * ln; for (let i = -R; i < n; i++) { if (i + R < n) acc += s[b + (i + R) * st]; if (i - R - 1 >= 0) acc -= s[b + (i - R - 1) * st]; if (i >= 0) o[b + i * st] = acc; } } };
  for (let q = 0; q < 2; q++) { pass(a, a2, W, H, 1, W); pass(a2, a, H, W, W, 1); pass(w, w2, W, H, 1, W); pass(w2, w, H, W, W, 1); }
  for (let i = 0; i < N; i++) a[i] = w[i] > 1e-3 ? a[i] / w[i] : h[i];
  return a;
}
// ふっくらした星：角の丸い星形をふちから膨らませる（中心 c、先までの長さ r、角の丸み o、ふくらみ d。全て画素）
function starRelief(W, c, r, o, d) {
  const N = W * W, h = new Float32Array(N), sd = new Float32Array(N), kx = .809016994, ky = -.587785252, bx = -.52 * ky, by = .52 * kx - 1, bb = bx * bx + by * by, q = r - o;
  for (let y = 0, i = 0; y < W; y++) for (let x = 0; x < W; x++, i++) {
    let px = abs(x + .5 - c), py = c - y - .5, t = 2 * max(kx * px + ky * py, 0); px -= t * kx; py -= t * ky; t = 2 * max(-kx * px + ky * py, 0); px = abs(px + t * kx); py -= t * ky; py -= q;
    const u = clamp((px * bx + py * by) / bb, 0, q), e = o - hypot(px - bx * u, py - by * u) * (py * bx - px * by > 0 ? 1 : -1), z = clamp(1 - e / d, 0, 1); sd[i] = e; h[i] = e > 0 ? d * .82 * sqrt(1 - z * z) : e * 5;
  }
  const s = blur(h, sd, W, W, 2); for (let i = 0; i < N; i++) if (sd[i] > 1) h[i] = s[i];                 // 稜線をなめらかに
  return { W, H: W, h, sd, b: blur(h, sd, W, W, 9) };
}
const lab = ([L, C, H]) => [L, C * cos(H * PI / 180), C * sin(H * PI / 180)];
const NS = 64, NH = 32;
function lut(stops, irid = 0) {                         // 明るさ×虹の向き → 色
  const o = new Float32Array(NS * NH * 3), st = stops.map(s => [s[0], ...lab(s.slice(1))]);
  for (let i = 0; i < NS; i++) {
    const t = i / (NS - 1); let j = 0; while (j < st.length - 2 && t > st[j + 1][0]) j++;
    const a = st[j], b = st[j + 1], u = clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
    for (let q = 0; q < NH; q++) {
      const hu = q / NH * TAU, L = lerp(a[1], b[1], u), A = lerp(a[2], b[2], u) + irid * cos(hu), B = lerp(a[3], b[3], u) + irid * sin(hu);
      o.set(okrgb(L, hypot(A, B), atan2(B, A) * 180 / PI), (i * NH + q) * 3);
    }
  }
  return o;
}
// 高さの地図に光を当てて canvas にする
function shade(R, o) {
  const { W, H, h, sd, b } = R, c = canvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), D = im.data, L = o.lut;
  const rim = okrgb(...o.rim), bo = okrgb(...o.bounce), [lx, ly, lz] = o.light || [-0.42, -0.72, 0.55], soft = o.soft || 1.2, ex = o.expo || 1, wv = o.wave, inn = o.inner;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const s = sd[i]; if (s < -soft) continue;
    const xl = x ? i - 1 : i, xr = x < W - 1 ? i + 1 : i, yu = y ? i - W : i, yd = y < H - 1 ? i + W : i;
    let nx = clamp(h[xl] - h[xr], -9, 9) * 0.5, ny = clamp(h[yu] - h[yd], -9, 9) * 0.5; const il = 1 / sqrt(nx * nx + ny * ny + 1); nx *= il; ny *= il; const nz = il;
    const ao = clamp((b[i] - h[i]) * o.ao, -0.35, 1), vy = y / H;
    const dif = max(0, (nx * lx + ny * ly + nz * lz) * 0.5 + 0.5);
    let v = clamp(Math.pow(dif, ex) * o.gain + o.lift - ao * o.aoK - o.fall * smooth(0.35, 1, vy), 0, 1);
    const f = v * (NS - 1), q0 = min(NS - 2, f | 0), u = f - q0, hu = wv ? (((hypot(x - wv[0], y - wv[1]) / wv[2] + wv[3]) % 1) * NH) | 0 : (((nx * 0.9 - ny * 0.7 + x / W * 0.35 + 2) % 1) * NH) | 0, p = (q0 * NH + hu) * 3, p1 = p + NH * 3;
    let r = lerp(L[p], L[p1], u), G = lerp(L[p + 1], L[p1 + 1], u), B = lerp(L[p + 2], L[p1 + 2], u);
    const e = 1 - nz, rk = clamp(e * e * e * max(0, -ny * 1.1 - nx * 0.25) * o.rimK, 0, 0.9), bk = clamp(e * e * max(0, ny) * o.bounceK, 0, 0.8);
    r = lerp(lerp(r, bo[0], bk), rim[0], rk); G = lerp(lerp(G, bo[1], bk), rim[1], rk); B = lerp(lerp(B, bo[2], bk), rim[2], rk);
    const j = i * 4; D[j] = r * 255; D[j + 1] = G * 255; D[j + 2] = B * 255; D[j + 3] = 255 * (inn ? .25 * smooth(0, 3, s) + .75 * smooth(0, inn, s) : smooth(-soft, soft, s));
  }
  g.putImageData(im, 0, 0); return c;
}
function paint(w, h, S, fn) { const c = canvas(w * S, h * S), g = c.getContext('2d'); g.scale(S, S); g.translate(w / 2, h / 2); fn(g); return c; }
const rad = (g, x, y, r, ...st) => { const q = g.createRadialGradient(x, y, 0, x, y, r); for (const [p, c] of st) q.addColorStop(p, c); return q; };
const oval = (g, x, y, a, b, f, r = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
function starPath(g, x, y, r, k = 0.5, rot = -PI / 2, n = 5, bul = 0.16) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i & 1 ? r * k : r, a0 = a - PI / n; const px = x + cos(a) * q, py = y + sin(a) * q; if (!i) g.moveTo(px, py); else g.lineTo(px, py); } g.closePath(); }

/* ───────── くも ───────── */
// [しきい, L, C, H] 影 → 光
const STAGE = [
  { ramp: [[0, .66, .105, 250], [.26, .775, .085, 238], [.46, .875, .05, 228], [.62, .94, .026, 130], [.8, .968, .034, 90], [1, .985, .026, 92]], rim: [.985, .035, 92], bounce: [.90, .07, 190], irid: .008 },
  { ramp: [[0, .55, .145, 335], [.26, .67, .15, 5], [.46, .775, .13, 32], [.62, .865, .105, 58], [.8, .925, .095, 80], [1, .965, .07, 92]], rim: [.965, .11, 92], bounce: [.80, .13, 350], irid: .008 },
  { ramp: [[0, .43, .13, 285], [.26, .55, .125, 275], [.46, .675, .10, 262], [.62, .785, .075, 247], [.8, .88, .05, 232], [1, .945, .038, 210]], rim: [.94, .07, 205], bounce: [.62, .14, 300], irid: .012 },
  { ramp: [[0, .55, .10, 300], [.26, .69, .085, 308], [.46, .81, .055, 325], [.62, .89, .036, 5], [.8, .945, .026, 70], [1, .98, .02, 88]], rim: [.95, .07, 190], bounce: [.74, .12, 235], irid: .042 },
];
const RAINBOW = [250, 200];
const LIT = { gain: 1.02, lift: 0.02, ao: 0.05, aoK: 0.5, fall: 0.22, rimK: 1.6, bounceK: 0.55, expo: 1.15, soft: 1.5 };
// 部品：[中心u, 中心v, 幅, 高さ, 球の列(u,v,r,z)]。u 右、v 上。くもの中心が原点、口は (0,-40)
const PARTS = {
  body: [0, -10, 208, 150, [[0, -14, 60, 8], [-36, 0, 42, 4], [38, 2, 43, 4], [-4, 22, 40, 2], [-62, -28, 33, 4], [64, -27, 34, 4], [-34, -44, 25, 16], [36, -44, 25, 16], [0, -48, 26, 14], [-78, -40, 20, 10], [80, -40, 20, 10]]],
  top: [6, 46, 128, 92, [[0, 42, 34, 0], [30, 36, 28, 0], [-26, 38, 26, 2], [8, 58, 24, 6], [40, 52, 14, 4]]],
  left: [-78, 2, 92, 92, [[-76, 0, 32, 0], [-90, -14, 24, 4], [-62, 18, 25, 0], [-88, 14, 18, 4]]],
  right: [80, 4, 92, 92, [[78, 4, 33, 0], [92, -10, 24, 4], [64, 22, 26, 0], [92, 18, 17, 4]]],
  tailA: [0, 0, 64, 46, [[-3, 1, 16, 0], [-16, -5, 11, 2], [13, -4, 12, 2], [4, 6, 11, 0]]],
  tailB: [0, 0, 46, 36, [[1, 1, 11.5, 0], [-9, -3, 8, 2], [10, -3, 7.5, 2]]],
};
const TWU = [-92, -34, 100, 20], TWV = [44, 78, 34, 88];   // またたく光の置き場所
const TS = 2.2;                                          // 1世界px 当たりの絵の画素数
// 部品ごとの遅れ：[部品, ばね, 減衰, 上限, 色替えの順番]
const LUMPS = [['tailA', .022, .80, 120, 0], ['tailB', .030, .80, 100, .9], ['left', .10, .72, 20, .25], ['top', .075, .76, 30, .45], ['right', .10, .72, 20, .7], ['body', .16, .70, 14, .55]];

function eyeCanvas(kind) {
  const ink = ok(.27, .085, 285), hi = ok(.975, .022, 92);
  if (kind === 'ball') return paint(38, 42, 3, g => { oval(g, 0, .4, 15.2, 17.8, ok(.60, .12, 300, .42)); const q = g.createLinearGradient(0, -18, 0, 18); q.addColorStop(0, ok(.885, .05, 300)); q.addColorStop(.3, ok(.955, .022, 90)); q.addColorStop(1, ok(.98, .018, 92)); oval(g, 0, .3, 14.2, 16.8, q); });
  if (kind === 'shut') return paint(38, 42, 3, g => { g.lineCap = 'round'; g.lineWidth = 4.4; g.strokeStyle = ink; g.beginPath(); g.arc(0, -7, 13, .22 * PI, .78 * PI); g.stroke(); });
  if (kind === 'glad') return paint(38, 42, 3, g => { g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = ink; g.beginPath(); g.arc(0, 10, 13, 1.2 * PI, 1.8 * PI); g.stroke(); });
  const wow = kind === 'wow';
  return paint(34, 38, 3, g => {
    oval(g, 0, 0, 12.6, 15.2, ink);
    oval(g, 0, 3.6, 10, 9.6, rad(g, 0, 8, 12, [0, wow ? ok(.74, .19, 345) : ok(.62, .15, 265)], [.55, wow ? ok(.56, .2, 320, .75) : ok(.46, .14, 275, .75)], [1, ok(.3, .1, 285, 0)]));
    g.fillStyle = hi;
    if (wow) { starPath(g, -3, -4.4, 7.4, .52); g.fill(); oval(g, 5.2, 5.4, 2.5, 2.5, hi); oval(g, -4.6, 8.4, 1.5, 1.5, hi); }
    else { oval(g, -3.8, -5.4, 4.6, 5.2, hi, -.3); oval(g, 4.4, 5.6, 2.1, 2.2, hi); }
  });
}
function mouthCanvas(kind) {
  return paint(64, 56, 3, g => {
    const dark = ok(.34, .13, 12), tongue = ok(.72, .17, 15);
    if (kind === 'o') {
      oval(g, 0, 2.2, 20.5, 19.5, ok(.45, .14, 330, .35));                                  // くちびるの落ち影
      const q = g.createLinearGradient(0, -20, 0, 20); q.addColorStop(0, ok(.86, .11, 22)); q.addColorStop(.55, ok(.75, .16, 12)); q.addColorStop(1, ok(.62, .17, 2)); oval(g, 0, 0, 20, 19, q);
      oval(g, 0, .8, 14, 13.4, ok(.5, .16, 5)); oval(g, 0, 1.4, 13.2, 12.4, rad(g, 0, -4, 17, [0, ok(.27, .1, 350)], [.7, ok(.34, .13, 5)], [1, ok(.46, .16, 12)]));
      g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = ok(.97, .035, 60, .85); g.beginPath(); g.arc(0, 0, 16.6, 1.12 * PI, 1.4 * PI); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.arc(0, 0, 16.6, 1.5 * PI, 1.53 * PI); g.stroke();
      return;
    }
    const w = kind === 'wow' ? 20 : 14.5, d = kind === 'wow' ? 23 : 15, y = kind === 'wow' ? -10 : -6;
    const path = () => { g.beginPath(); g.moveTo(-w, y - 1.5); g.bezierCurveTo(-w * .55, y + w * .3, w * .55, y + w * .3, w, y - 1.5); g.bezierCurveTo(w * 1.08, y + d * .62, w * .58, y + d, 0, y + d); g.bezierCurveTo(-w * .58, y + d, -w * 1.08, y + d * .62, -w, y - 1.5); g.closePath(); };
    g.lineJoin = 'round'; path(); g.fillStyle = dark; g.strokeStyle = dark; g.lineWidth = 4; g.stroke(); g.fill();
    g.save(); path(); g.clip(); oval(g, 0, y + d * 1.02, w * .72, d * .5, rad(g, -w * .2, y + d * .75, w, [0, ok(.8, .14, 18)], [1, tongue])); g.restore();
  });
}
const cheekCanvas = () => paint(150, 40, 2, g => { for (const s of [-1, 1]) { g.save(); g.translate(s * 52, 0); g.scale(1, .72); oval(g, 0, 0, 22, 22, rad(g, 0, 0, 22, [0, ok(.76, .17, 12, .95)], [.45, ok(.78, .16, 14, .72)], [1, ok(.82, .13, 18, 0)])); g.restore(); oval(g, s * 52 - 6, -5, 4.6, 2.6, ok(.97, .03, 60, .55), -.4); } });
function pix(w, h, S, fn) {                             // fn(x,y) → [L,C,H,a]（中心原点）
  const c = canvas(w * S, h * S), g = c.getContext('2d'), im = g.createImageData(c.width, c.height), D = im.data;
  for (let y = 0, i = 0; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) { const v = fn((x + .5) / S - w / 2, (y + .5) / S - h / 2); if (v[3] <= 0) continue; const q = okrgb(v[0], v[1], v[2]); D[i] = q[0] * 255; D[i + 1] = q[1] * 255; D[i + 2] = q[2] * 255; D[i + 3] = v[3] * 255; }
  g.putImageData(im, 0, 0); return c;
}
function sparkCanvas(H = 92, C = .10) { return paint(48, 48, 2, g => { oval(g, 0, 0, 23, 23, rad(g, 0, 0, 23, [0, ok(.93, C, H, .55)], [.35, ok(.88, C * 1.2, H, .2)], [1, ok(.85, C, H, 0)])); g.fillStyle = ok(.975, .035, H); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4 - PI / 2, r = i & 1 ? 3.6 : 19; if (!i) g.moveTo(cos(a) * r, sin(a) * r); else { const m = a - PI / 8; g.quadraticCurveTo(cos(m) * 4, sin(m) * 4, cos(a) * r, sin(a) * r); } } g.closePath(); g.fill(); }); }
function starCanvas() {                                 // 夜の星飾り（ぷっくり）
  const S = 3.5, W = 56, c = canvas(W * S, W * S), t = shade(starRelief(W * S, W * S / 2, 20.5 * S, 5 * S, 12 * S), { ...LIT, lut: lut([[0, .62, .15, 45], [.3, .76, .165, 68], [.55, .87, .17, 88], [.8, .94, .13, 97], [1, .98, .07, 100]]), rim: [.98, .07, 100], bounce: [.75, .16, 30], fall: .12, ao: .01 });
  const g = c.getContext('2d'); g.fillStyle = rad(g, c.width / 2, c.width / 2, c.width / 2, [0, ok(.88, .15, 88, .6)], [.55, ok(.85, .14, 85, .28)], [1, ok(.8, .14, 80, 0)]); g.fillRect(0, 0, c.width, c.width); g.drawImage(t, 0, 0);
  g.fillStyle = ok(.99, .03, 100, .8); g.beginPath(); g.ellipse(c.width * .43, c.width * .36, 3 * S, 1.7 * S, -.7, 0, TAU); g.fill(); return c;
}
const RING = [142, 44];                                  // 星屑の輪の半径
function ringCanvas(front) {
  return paint(320, 124, 2, g => {
    g.save(); g.beginPath(); g.rect(-160, front ? 0 : -62, 320, 62); g.clip();
    for (let k = 0; k < 9; k++) { const u = k / 8 - .5; g.lineWidth = 2.6; g.strokeStyle = ok(.90 - abs(u) * .1, .085, 200 + k * 20, .34 * (1 - abs(u) * 1.4)); g.beginPath(); g.ellipse(0, 0, RING[0] + u * 26, RING[1] + u * 15, 0, 0, TAU); g.stroke(); }
    for (let i = 0; i < 150; i++) {                      // 粒（大きさも色もまばら）
      const a = hash(i) * TAU, u = (hash(i + 300) + hash(i + 600)) / 2 - .5, x = cos(a) * (RING[0] + u * 38), y = sin(a) * (RING[1] + u * 22), r = .7 + 2.1 * hash(i + 900) ** 3, H = 170 + hash(i + 1200) * 200;
      oval(g, x, y, r * 2.6, r * 2.6, rad(g, x, y, r * 2.6, [0, ok(.9, .1, H, .6)], [1, ok(.9, .1, H, 0)])); oval(g, x, y, r, r, ok(.96, .045, H, .95));
    }
    g.restore();
  });
}

export class Cloud {
  constructor(draw) {
    this.d = draw; this.o = { rot: 0, alpha: 1, add: 0, flip: false }; this.t = 0; this.init = false;
    this.x = 0; this.y = 0; this.look = { x: 0, y: 0, on: 0 }; this.pour = 0; this.ph = 0; this.ch = 0; this.vx = 0; this.vy = 0; this.lean = 0; this.leanV = 0;
    this.fx = 0; this.fy = 0; this.blink = 90; this.open = 1; this.mouth = 'smile'; this.mk = 1; this.stage = 0; this.night = 0; this.space = 0; this.warm = 0; this.pouring = false; this.count = 0; this.glad = 0; this.full = false;
    this.L = LUMPS.map(([n, k, c, m, ord], i) => ({ n, k, c, m, ord, i, x: 0, y: 0, vx: 0, vy: 0, dx: 0, dy: 0, a: 0, b: 0, f: 1, wait: 0 }));
    this.build();
  }
  build() {                                              // 絵を作る。GL の文脈が戻った時は呼び直すだけでよい（動きの状態は保つ）
    const d = this.d, T = this.T = { part: {} };
    const luts = STAGE.map(s => lut(s.ramp, s.irid));
    for (const n in PARTS) {
      const [cu, cv, w, h, b] = PARTS[n], pr = b.map(([u, v, r, z]) => [(u - cu + w / 2) * TS, (cv - v + h / 2) * TS, r * TS, z * TS]), small = n[0] === 't' && n !== 'top';
      const R = relief(Math.ceil(w * TS), Math.ceil(h * TS), pr, small ? 5 : 9, small ? 8 : 18);
      T.part[n] = STAGE.map((s, i) => d.tex(shade(R, { ...LIT, ...(n === 'body' ? {} : { lift: -.03 }), lut: luts[i], rim: s.rim, bounce: s.bounce })));
    }
    for (const k of ['ball', 'shut', 'glad', 'pupil', 'wow']) T[k] = d.tex(eyeCanvas(k));
    T.m = { smile: d.tex(mouthCanvas('smile')), o: d.tex(mouthCanvas('o')), wow: d.tex(mouthCanvas('wow')) };
    T.cheek = d.tex(cheekCanvas()); T.spark = d.tex(sparkCanvas()); T.star = d.tex(starCanvas()); T.ringB = d.tex(ringCanvas(false)); T.ringF = d.tex(ringCanvas(true));
    { const S = 1.3, w = RAINBOW[0], h = RAINBOW[1], all = ['body', 'top', 'left', 'right'].flatMap(n => PARTS[n][4].map(([u, v, r, z]) => [(u + w / 2) * S, (h / 2 - v) * S, r * S, (n === 'body' ? z : z - 18) * S])), R = relief(w * S, h * S, all, 9, 14), L = lut([[0, .62, .03, 320], [.35, .73, .02, 340], [.7, .825, .02, 60], [1, .91, .02, 88]], .15);
      T.rain = [0, 1, 2, 3, 4, 5].map(k => d.tex(shade(R, { ...LIT, lut: L, rim: [.975, .05, 95], bounce: [.80, .16, 340], fall: .06, wave: [w * S / 2, (h / 2 + 46) * S, 104 * S, 1 - k / 6], inner: 20 * S }))); }
    T.halo = d.tex(pix(200, 200, 1, (x, y) => { const r = hypot(x, y) / 100, a = atan2(y, x) * 180 / PI + 720; return [.85, .14, a % 360, r < 1 ? .9 * (1 - r) ** 1.5 * (.86 + .14 * cos(a * PI / 180 * 12)) : 0]; }));
  }
  step({ x, y, pouring = false, charge = 0, stage = 0, look = null }) {
    const t = ++this.t; stage = clamp(stage | 0, 0, 3);
    if (!this.init) { this.init = true; this.x = x; this.y = y; this.stage = stage; for (const l of this.L) { l.x = x; l.y = y; l.a = l.b = stage; l.f = 1; } this.night = stage === 2 ? 1 : 0; this.space = stage === 3 ? 1 : 0; }
    const vx = x - this.x, vy = y - this.y; this.x = x; this.y = y; this.vx += (vx - this.vx) * .25; this.vy += (vy - this.vy) * .25;
    if (stage !== this.stage) { this.stage = stage; for (const l of this.L) { l.wait = 1 + l.ord * 70; } }
    for (const l of this.L) {                            // 遅れてついてくる
      l.vx = (l.vx + (x - l.x) * l.k) * l.c; l.vy = (l.vy + (y - l.y) * l.k) * l.c; l.x += l.vx; l.y += l.vy;
      let ex = l.x - x, ey = l.y - y; const q = hypot(ex, ey); if (q > l.m * 2.5) { const s = l.m * 2.5 / q; l.x = x + ex * s; l.y = y + ey * s; ex *= s; ey *= s; }
      const s = l.m / (l.m + q); l.dx = ex * s; l.dy = ey * s;                                   // やわらかい上限
      if (l.wait > 0 && l.f >= 1 && --l.wait <= 0) { l.a = l.b; l.b = this.stage; l.f = 0; }
      if (l.f < 1) l.f = min(1, l.f + 1 / 26);
    }
    this.night += ((stage === 2) - this.night) * .05; this.space += ((stage === 3) - this.space) * .05;
    this.leanV = (this.leanV + (clamp(this.vx * .022, -.2, .2) - this.lean) * .06) * .86; this.lean += this.leanV;
    this.pour += ((pouring ? 1 : 0) - this.pour) * (pouring ? .22 : .1); this.ph = pouring ? this.ph + 1 / 13 : this.ph + 1 / 26;
    if (pouring && !this.pouring) this.ph = 0; this.pouring = pouring;
    if (charge > .5) this.full = true; else if (charge < .2 && this.full) { this.full = false; this.glad = 60; } if (this.glad > 0) this.glad--;   // 光を出しきった後は「にこっ」
    this.ch += (clamp(charge, 0, 1) - this.ch) * .12;
    let gx = 0, gy = -.15; if (look) { const ax = look.x - x, ay = look.y - (y - 14), q = hypot(ax, ay) + 60; gx = ax / q; gy = ay / q; } else gx = .5 * sin(t * .011) * smooth(-.2, .5, sin(t * .0043)) + clamp(this.vx * .12, -.6, .6);
    this.fx += (gx - this.fx) * .16; this.fy += (gy - this.fy) * .16;
    if (--this.blink <= 0) this.blink = 130 + 150 * hash(t); const bl = this.blink; this.open = bl < 9 ? abs(bl - 4.5) / 4.5 : 1;
    const want = this.pour > .35 ? 'o' : this.ch > .45 ? 'wow' : 'smile';
    if (want !== this.mouth) { this.mk -= .28; if (this.mk <= .3) this.mouth = want; } else this.mk += (1 - this.mk) * .3;
  }
  _s(tex, u, v, w, h, rot, a, add) {                     // くもの中の座標 → 世界。口を軸に伸び縮み・傾き
    if (a <= .01 || this.count >= 20) return; const X = u * this.sx, Y = (v + 40) * this.sy, o = this.o; o.rot = this.rot + rot; o.alpha = a > 1 ? 1 : a; o.add = add; this.count++;
    this.d.sprite(tex, this.X + X * this.cr - Y * this.sr, this.Y + X * this.sr + Y * this.cr, w * this.sx, h * this.sy, o);
  }
  draw() {
    if (!this.init) return; const T = this.T, t = this.t, c = this.ch, p = this.pour, w = TAU * this.ph; this.count = 0;
    const hop = c * abs(sin(t * .17)), sq = p * .075 * sin(w) + .02 * (1 - p) * sin(t * .035) + c * .03 * sin(t * .34) - clamp(abs(this.vx) * .006, 0, .07), G = 1 + .15 * c;
    this.sx = G * (1 - sq * .85); this.sy = G * (1 + sq); this.rot = this.lean + .02 * sin(t * .021) * (1 - p); this.cr = cos(this.rot); this.sr = sin(this.rot);
    this.X = this.x; this.Y = this.y - 40 + (1 - p) * 4.5 * sin(t * .035 + .8) + hop * 7;
    if (c > .02) this._s(T.halo, 0, 0, 400 + 24 * sin(t * .1), 330 + 24 * sin(t * .1), t * .006, c * .95, .3 + .35 * max(this.night, this.space));
    this._s(T.ringB, 0, -20, 320, 124, -.13 + .05 * sin(t * .02), this.space, .25);
    for (const l of this.L) {
      const P = PARTS[l.n], tail = l.i < 2, k = tail ? 1 + .05 * sin(t * .05 + l.i * 2) : 1 + (l.n === 'body' ? .25 : 1) * (p * .11 * sin(w + 1.5 + l.i * .9) + .018 * sin(t * .04 + l.i * 1.7) + c * .05 * sin(t * .21 + l.i * 1.3));
      let u = P[0] + l.dx, v = P[1] + l.dy;
      if (tail) { u += l.i ? 104 : -106; v += (l.i ? -60 : -52) + 4 * sin(t * .031 + l.i * 2.4); }
      const r = tail ? -l.dx * .002 : (l.n === 'top' ? -l.dx * .006 : 0), A = T.part[l.n];
      if (l.f < 1) { this._s(A[l.a], u, v, P[2] * k, P[3] * k, r, 1, 0); this._s(A[l.b], u, v, P[2] * k, P[3] * k, r, smooth(0, 1, l.f), 0); } else this._s(A[l.b], u, v, P[2] * k, P[3] * k, r, 1, 0);
    }
    const B = this.L[5], bx = B.dx, by = B.dy;
    if (c > .02) { const q = (t * .06) % 6, i = q | 0, f = q - i, a = c * (.78 + .1 * sin(t * .13)); this._s(T.rain[i], bx, by, RAINBOW[0], RAINBOW[1], 0, a, .12); this._s(T.rain[(i + 1) % 6], bx, by, RAINBOW[0], RAINBOW[1], 0, a * f, .12); }
    const fx = this.fx * 8, fy = this.fy * 6, e = this.open, wow = c > .4, es = 1 + .14 * c;
    this._s(T.cheek, fx * .8, -33 + fy * .6, 150 * (1 + .05 * c), 40 * (1 + .3 * c), 0, .72 + .28 * c, 0);
    for (let s = -1; s < 2; s += 2) {
      const ex = s * 29 + fx, ey = -9 + fy;
      if (this.glad > 0) { this._s(T.glad, ex, ey, 40, 44, 0, 1, 0); continue; } if (e < .5) { this._s(T.shut, ex, ey, 38, 42, 0, 1, 0); continue; }
      this._s(T.ball, ex, ey, 38 * es, 42 * es * e, 0, 1, 0);
      this._s(wow ? T.wow : T.pupil, ex + this.fx * 2.9, ey + this.fy * 3, 34 * es * (1 + .04 * c), 38 * es * (1 + .04 * c) * e, 0, 1, 0);
    }
    this._s(T.ringF, 0, -20, 320, 124, -.13 + .05 * sin(t * .02), this.space, .25);
    const m = this.mk, pk = this.mouth === 'o' ? .86 + .2 * p * sin(w - .6) : 1; this._s(T.m[this.mouth], fx * (this.mouth === 'o' ? .35 : .9), -40 + fy * (this.mouth === 'o' ? .2 : .7), 64 * pk * (.55 + .45 * m), 56 * pk * m, 0, 1, 0);
    if (this.night > .02) { const T3 = this.L[3], n = this.night; this._s(T.star, 58 + T3.dx, 50 + T3.dy, 56 * n, 56 * n, -.25 + .12 * sin(t * .04) - T3.dx * .012, n, 0); }
    const tw = max(this.night, this.space, c);           // またたく小さな光
    if (tw > .02) for (let i = 0; i < 4; i++) {
      const a = max(0, sin(t * .045 + i * 1.7)) * tw; let u, v; if (this.space > .5) { const q = t * .012 + i * TAU / 4; u = cos(q) * RING[0]; v = -20 + sin(q) * -RING[1]; if (sin(q) < 0) continue; } else { u = TWU[i]; v = TWV[i]; }
      this._s(T.spark, u, v, 30 + 12 * a, 30 + 12 * a, t * .01, a, .6);
    }
  }
}

/* ───────── 手本の手 ───────── */
const HS = 2.6, HW = 126, HH = 146;                       // 手の絵の大きさ（世界px）
const GLOVE = { lut: null, rim: [.985, .03, 92], bounce: [.80, .085, 300], ao: .07, aoK: 1.0, fall: .2, gain: 1.04, lift: -.01, rimK: 1, bounceK: .7, expo: 1.15, soft: 1.2, light: [-.45, -.66, .6] };
// 指先が原点。(x 右, y 下, r, z)
const POINT = [[0, 11, 10.5, 8, 4, 50, 12.5, 8], [18, 72, 27, 0, 26, 78, 25, 0], [22, 50, 11.5, 12, 24, 66, 12, 14], [39, 55, 11, 10, 40, 69, 11.5, 12], [54, 63, 9.5, 6, 53, 74, 10, 8], [-9, 62, 10, 10, 10, 82, 12, 16], [21, 102, 17, -6, 27, 102, 17, -6]];
const CUFF = [[8, 110, 10, 6, 42, 108, 10, 6]];
const PINCH = [[3, 9, 9.5, 8, 27, 15, 11, 6], [27, 15, 11, 6, 38, 46, 12.5, 4], [-4, 15, 9.5, 14, 1, 40, 11, 14], [1, 40, 11, 14, 12, 66, 14, 10], [28, 66, 26, 0, 24, 74, 26, 0], [42, 30, 11, 0, 50, 54, 12, 2], [56, 44, 10, -4, 58, 66, 11, 0], [28, 100, 17, -6, 32, 100, 17, -6]];
const CUFF2 = [[14, 110, 10, 6, 48, 108, 10, 6]];
const OX = 30, OY = 14, PAD = 7;                                   // 絵の左上から指先まで
function handCanvas(prims, cuff) {
  const f = p => p.map((v, i) => (i % 4 === 0 ? v + OX : i % 4 === 1 ? v + OY : v) * HS), W = Math.ceil(HW * HS), H = Math.ceil(HH * HS);
  const base = lut([[0, .60, .095, 298], [.25, .73, .08, 300], [.45, .85, .045, 312], [.62, .935, .026, 60], [.8, .965, .03, 88], [1, .982, .024, 92]]), cu = lut([[0, .58, .13, 350], [.3, .70, .15, 5], [.55, .80, .12, 15], [.8, .88, .08, 25], [1, .95, .04, 50]]);
  const A = shade(relief(W, H, prims.map(f), 6, 12), { ...GLOVE, lut: base }), B = shade(relief(W, H, cuff.map(f), 6, 10), { ...GLOVE, lut: cu, bounce: [.7, .12, 330] });
  const c = canvas(W, H), g = c.getContext('2d'), sh = canvas(W, H), q = sh.getContext('2d');
  q.drawImage(A, 0, 0); q.drawImage(B, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = ok(.42, .12, 290); q.fillRect(0, 0, W, H);
  g.globalAlpha = .05; for (let r = 1; r <= 3; r++) for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.drawImage(sh, cos(a) * r * 4.2 + 3, sin(a) * r * 4.2 + 7); } // ふちの影（ぼかしの代わり）
  g.globalAlpha = 1; g.drawImage(A, 0, 0); g.drawImage(B, 0, 0); return c;
}
function miniCanvas(star) {                              // 「ここから降るよ」の小さな玉と星
  const S = 2.5, W = 44, m = W * S / 2, rl = star ? starRelief(W * S, m, 18 * S, 4.6 * S, 11 * S) : relief(W * S, W * S, [[m, m, 14.5 * S, 0]], 8, 8);
  const c = shade(rl, { ...LIT, ao: .01, fall: .15, lut: star ? lut([[0, .64, .15, 45], [.35, .79, .165, 72], [.65, .89, .165, 92], [1, .97, .09, 100]]) : lut([[0, .50, .17, 350], [.35, .64, .20, 2], [.7, .74, .17, 8], [1, .88, .09, 20]]), rim: [.97, .05, 80], bounce: [.78, .15, 330] }), g = c.getContext('2d');
  g.fillStyle = ok(.985, .02, 90, .85); g.beginPath(); g.ellipse(m - 5 * S, m - 6.5 * S, 3.4 * S, 2.1 * S, -.7, 0, TAU); g.fill(); return c;
}
export class Hint {
  constructor(draw) { this.d = draw; this.o = { rot: 0, alpha: 1, add: 0, flip: false }; this.a = 0; this.t = 0; this.on = false; this.kind = null; this.next = null; this.p = [0, 0, 0, 0]; this.q = [0, 0, 0, 0]; this.count = 0; this.build(); }
  build() {
    const d = this.d, T = this.T = {};
    T.point = d.tex(handCanvas(POINT, CUFF)); T.pinch = d.tex(handCanvas(PINCH, CUFF2)); T.spark = d.tex(sparkCanvas(92, .12));
    T.ball = d.tex(miniCanvas(false)); T.star = d.tex(miniCanvas(true));
    T.ring = d.tex(paint(128, 128, 2, g => { for (let i = 0; i < 7; i++) { g.lineWidth = 11 - i * 1.4; g.strokeStyle = ok(.85 + i * .021, .16 - i * .02, 80 + i * 2, .2 + i * .08); g.beginPath(); g.arc(0, 0, 54, 0, TAU); g.stroke(); } }));
    T.glow = d.tex(paint(80, 80, 2, g => oval(g, 0, 0, 40, 40, rad(g, 0, 0, 40, [0, ok(.97, .08, 92, .95)], [.3, ok(.91, .13, 85, .55)], [1, ok(.85, .13, 75, 0)]))));
    T.trail = d.tex(pix(256, 32, 1, (x, y) => { const u = x / 256 + .5, v = abs(y) / 16, w = .25 + .7 * u, k = v < w ? (1 - (v / w) ** 2) ** 1.5 : 0; const cap = u > .94 ? sqrt(max(0, 1 - ((u - .94) / .06) ** 2)) : 1, q = abs(y) / 16 / w / max(.05, cap); return [lerp(.965, .84, q), lerp(.075, .17, min(1, q * 1.3)), lerp(96, 66, q), q < 1 ? smooth(0, .62, 1 - q) * u ** .8 * .95 : 0]; }));
    T.arc = d.tex(pix(128, 128, 1.5, (x, y) => { const r = hypot(x, y), a = ((atan2(-y, x) / TAU) + 1) % 1, w = 2 + 9 * a, k = abs(r - 48) / w; return [lerp(.975, .84, k), lerp(.05, .165, k), lerp(94, 72, k), k < 1 ? smooth(0, .35, 1 - k) * a ** 1.1 * .95 : 0]; }));
    T.loop = d.tex(paint(72, 72, 2.4, g => { for (const [w, l, C, H, dy] of [[15, .5, .14, 40, 2], [13, .74, .16, 70, 0], [8, .86, .16, 86, -1], [3, .97, .07, 98, -2.5]]) { g.lineWidth = w; g.strokeStyle = ok(l, C, H); g.beginPath(); g.arc(0, dy, 24, 0, TAU); g.stroke(); } }));
  }
  // 同じ種類で呼び続けてもよい（位置だけ更新）。種類や場所が大きく変わる時は一度消えてから現れる
  show(kind, x, y, x2 = kind === 'pour' ? x + 300 : x, y2 = kind === 'pull' ? y - 60 : y) {
    this.on = true; const q = this.q; q[0] = x; q[1] = y; q[2] = x2; q[3] = y2; this.next = kind;
    if (this.a <= .01 || this.kind === null) this._take(); else if (kind === this.kind && hypot(this.p[0] - x, this.p[1] - y) < 40) for (let i = 0; i < 4; i++) this.p[i] = q[i];
  }
  _take() { this.kind = this.next; for (let i = 0; i < 4; i++) this.p[i] = this.q[i]; this.t = 0; }
  hide() { this.on = false; }
  step() {
    if (!this.kind) return; const same = this.kind === this.next && hypot(this.p[0] - this.q[0], this.p[1] - this.q[1]) < 1;
    if (this.on && same) this.a = min(1, this.a + 1 / 24); else { this.a = max(0, this.a - 1 / 16); if (this.a <= 0) { if (this.on) this._take(); else this.kind = null; } }
    this.t++;
  }
  _s(tex, x, y, w, h, rot, a, add) { if (a <= .01 || this.count >= 6) return; const o = this.o; o.rot = rot; o.alpha = a; o.add = add; this.count++; this.d.sprite(tex, x, y, w, h, o); }
  _low(y) { return 1.15 * (1 - smooth(40, 110, y)); }                                    // 床の近くでは手が画面の外へ出ないよう横から
  _hand(tex, x, y, rot, k, a) { const u = (HW / 2 - OX) * k, v = (OY + PAD - HH / 2) * k, c = cos(rot), s = sin(rot); this._s(tex, x + u * c - v * s, y + u * s + v * c, HW * k, HH * k, rot, a, 0); }
  draw() {
    this.count = 0; if (!this.kind || this.a <= 0) return; const T = this.T, t = this.t, A = smooth(0, 1, this.a), x = this.p[0], y = this.p[1], x2 = this.p[2], y2 = this.p[3], K = .8 + .2 * A;
    if (this.kind === 'tap') {
      const u = (t % 96) / 96, dn = smooth(.12, .34, u) - smooth(.46, .74, u), hit = clamp((u - .33) / .5, 0, 1), off = 1 - dn;
      if (u > .33) { const e = 1 - (1 - hit) ** 2; this._s(T.ring, x, y, 30 + 130 * e, 30 + 130 * e, 0, A * (1 - hit), .35); this._s(T.ring, x, y, 14 + 74 * e, 14 + 74 * e, 0, A * (1 - hit) * .8, .35); }
      this._s(T.glow, x, y, 50 + 30 * dn, 50 + 30 * dn, 0, A * (.25 + .6 * dn), .4);
      this._hand(T.point, x + 20 * off, y - 26 * off, this._low(y) + .1 - .16 * off, K * (1.02 - .07 * dn), A * .87);
    } else if (this.kind === 'pour') {
      const u = (t % 150) / 150, m = smooth(.14, .72, u), dn = smooth(.02, .14, u) - smooth(.76, .88, u), vis = A * (1 - smooth(.86, .96, u)) * smooth(0, .07, u), px = lerp(x, x2, m), py = lerp(y, y2, m) + 10 * sin(m * PI);
      const len = hypot(px - x, py - y), rot = atan2(py - y, px - x), fa = 1 - smooth(.74, .95, u);
      if (len > 4) this._s(T.trail, (x + px) / 2, (y + py) / 2, len + 24, 38, rot, A * fa, .3);
      for (let i = 0; i < 2; i++) {                      // なぞった所から玉と星がぽろり
        const s = clamp((u - .3 - i * .22) / .3, 0, 1); if (s <= 0 || s >= 1) continue; const b = .28 + i * .42, z = 40 * smooth(0, .18, s);
        this._s(i ? T.star : T.ball, lerp(x, x2, b), lerp(y, y2, b) + 10 * sin(b * PI) - 12 - 120 * s * s, z, z, s * (i ? -1.6 : 1.2), A * (1 - smooth(.6, 1, s)), 0);
      }
      this._s(T.glow, px, py, 74, 74, 0, vis * dn, .4);
      this._hand(T.point, px + 16 * (1 - dn), py - 20 * (1 - dn), .1 + .1 * sin(m * PI) * (x2 < x ? -1 : 1), K * (1.03 - .06 * dn), vis * .87);
    } else if (this.kind === 'stir') {
      const w = t * .075, r = 40, px = x + cos(w) * r, py = y + sin(w) * r;
      this._s(T.arc, x, y, 128 / 48 * r, 128 / 48 * r, w, A, .3);
      this._s(T.glow, px, py, 66, 66, 0, A * .85, .4); this._hand(T.point, px, py, this._low(y) + .1 - .07 * cos(w), K * .97, A * .87);
    } else {
      const u = (t % 120) / 120, g = smooth(.05, .2, u), m = smooth(.26, .58, u), rel = smooth(.74, .86, u), vis = A * (1 - rel) * smooth(0, .08, u), px = lerp(x, x2, m), py = lerp(y, y2, m), sh = m > 0 && m < 1 ? sin(t * .9) * 1.2 : 0;
      if (m > .03) this._s(T.trail, (x + px) / 2, (y + py) / 2, hypot(px - x, py - y) + 40, 46, atan2(y2 - y, x2 - x), vis * .9, .3);
      this._s(T.glow, px, py, 90, 90, 0, vis * g * .8, .4); this._s(T.loop, px + sh, py, 62, 62, 0, vis * .95, 0);
      this._hand(T.pinch, px + sh + 22 * (1 - g), py + 26 * (1 - g) + 20, 2.5, K * (1.04 - .06 * g), vis * .9);
    }
  }
}
