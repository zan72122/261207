// 画面の隅の小さな丸窓（HUD）・場面を切りかえる朝の光（ベール）・言葉のない案内（光の指あと）
// 絵は、法線と光で1画素ずつ塗る（工芸品の写し）。塗り直すのは、変わったガラスや敷石の所だけ
import { oklch } from '../gfx/color.js';
import { rng, vnoise, smooth as ss, clamp, mix } from '../core/rng.js';

const R = 52, PAD = 26, S = (R + PAD) * 2;            // 本体の半径・影の余白・絵の一辺（CSS px）
const OUT = { r: 50.3, w: 1.7 }, INN = { r: 37.2, w: 1.5 }; // 真鍮の輪（中心の半径と、太さの半分）
const T0 = 38.6, T1 = 48.8, WIN = 36.7, CAME = 1.0, GROUT = 0.5; // 敷石の帯・窓の半径・桟と目地の太さの半分
const L3 = (() => { const v = [-0.5, 0.66, 0.56], l = Math.hypot(...v); return v.map((x) => x / l); })(), L2 = [L3[0] / Math.hypot(L3[0], L3[1]), L3[1] / Math.hypot(L3[0], L3[1])];
const HV = (() => { const v = [L3[0], L3[1], L3[2] + 1], l = Math.hypot(...v); return v.map((x) => x / l); })(); // 光と目のまんなかの向き
const SKY = oklch(0.8, 0.07, 240), HOR = oklch(0.93, 0.05, 85), GRD = oklch(0.5, 0.05, 66), SUN = oklch(0.95, 0.06, 82);
const BR0 = oklch(0.82, 0.105, 84), BR1 = oklch(0.52, 0.075, 58), SHADE = oklch(0.28, 0.04, 290);
const MILK0 = oklch(0.93, 0.035, 82), MILK1 = oklch(0.8, 0.05, 240), BED = oklch(0.63, 0.036, 74), GROUTC = oklch(0.5, 0.035, 62);
const TILES = [[0.78, 0.075, 55], [0.72, 0.075, 62], [0.86, 0.04, 82], [0.7, 0.07, 38], [0.66, 0.05, 72], [0.81, 0.06, 74], [0.74, 0.06, 28]].map((c) => oklch(...c));
const CREAM = oklch(0.968, 0.04, 88), GOLD = oklch(0.89, 0.09, 80), DAWN = oklch(0.915, 0.068, 78), AMBER = oklch(0.8, 0.1, 70);

// 線形 → 8bit。明るい所はなだらかに止め、まっ白にしない
const LUT = new Uint8Array(4097); for (let i = 0; i <= 4096; i++) { let v = i / 1024; v = v < 0.6 ? v : 0.6 + 0.37 * (1 - Math.exp(-(v - 0.6) / 0.42)); LUT[i] = Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); }
const e8 = (v) => LUT[v <= 0 ? 0 : v >= 4 ? 4096 : (v * 1024) | 0];
const EN = new Float32Array(2049); for (let i = 0; i <= 2048; i++) { const v = i / 2048; EN[i] = 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055); }
const enc = (v) => EN[v <= 0 ? 0 : v >= 1 ? 2048 : (v * 2048 + 0.5) | 0];
const cssOf = (c, a = 1) => `rgba(${c.map((v) => Math.round(enc(v))).join()},${a})`;
const tintOf = (g) => { const m = Math.max(g[0], g[1], g[2], 0.001); return g.map((v) => clamp(v / m, 0.035, 1)); };
const E = [0, 0, 0];
function env(x, y, z, p) { // まわりの景色の映りこみ（下＝地面、上＝空、左上＝朝日）
  const a = ss(-0.55, 0.05, y), b = ss(0.05, 0.85, y), d = Math.max(0, x * L3[0] + y * L3[1] + z * L3[2]), s = Math.pow(d, p) * p * 0.09 + Math.pow(d, 4) * 0.35, k = 1 - 0.5 * ss(0.55, 1, z);
  for (let i = 0; i < 3; i++) { const g = GRD[i] + (HOR[i] - GRD[i]) * a; E[i] = (g + (SKY[i] - g) * b) * k + SUN[i] * s; }
  return E;
}
const CSS = `
html,body{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-text-size-adjust:100%;touch-action:none;overscroll-behavior:none;-webkit-tap-highlight-color:transparent}
.vh{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:20;contain:strict;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:none}
.vh *{box-sizing:border-box;pointer-events:none;-webkit-user-drag:none}
.vh canvas{display:block;position:absolute}
.vh-hud{position:absolute;width:${R * 2}px;height:${R * 2}px;top:calc(16px + env(safe-area-inset-top,0px));right:calc(18px + env(safe-area-inset-right,0px));opacity:0;transition:opacity .6s ease}
.vh-hud.on{opacity:1}
.vh .vh-hit{position:absolute;inset:-4px;border-radius:50%;touch-action:none}
.vh-hud.on .vh-hit{pointer-events:auto}
.vh-body{position:absolute;inset:0;will-change:transform}
.vh .vh-pic{left:-${PAD}px;top:-${PAD}px;width:${S}px;height:${S}px}
.vh .vh-halo{left:-${R}px;top:-${R}px;width:${R * 4}px;height:${R * 4}px;opacity:0;will-change:opacity}
.vh .vh-veil{left:-2%;top:-2%;width:104%;height:104%;visibility:hidden}
.vh-breath{position:absolute;left:50%;top:46%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;visibility:hidden;animation:vh-breath 4.8s ease-in-out infinite alternate}
@keyframes vh-breath{from{opacity:.15;transform:scale(.8)}to{opacity:.9;transform:scale(1.04)}}
.vh-hint{position:absolute;left:0;top:0;width:0;height:0;visibility:hidden;will-change:transform}
.vh-hint canvas{opacity:0;will-change:transform,opacity}`;

export function createHud(root = document.body) {
  const dpr = clamp(window.devicePixelRatio || 1, 1, 3), PX = Math.round(S * dpr);
  if (!document.getElementById('vh-css')) { const s = document.createElement('style'); s.id = 'vh-css'; s.textContent = CSS; document.head.appendChild(s); }
  if (root !== document.body && root !== document.documentElement && !root.querySelector('canvas')) root.style.pointerEvents = 'none';
  const el = (cls, tag = 'div', p) => { const e = document.createElement(tag); if (cls) e.className = cls; e.setAttribute('aria-hidden', 'true'); if (p) p.appendChild(e); return e; };
  const layer = el('vh', 'div', root), hintE = el('vh-hint', 'div', layer);
  const hud = el('vh-hud', 'div', layer), _s = hud.dataset.sem = 'hud-window', body = el('vh-body', 'div', hud), halo = el('vh-halo', 'canvas', body), pic = el('vh-pic', 'canvas', body), hit = el('vh-hit', 'div', hud), veilC = el('vh-veil', 'canvas', layer), breath = el('vh-breath', 'div', layer);
  pic.width = pic.height = PX; halo.width = halo.height = 128;
  const g2 = pic.getContext('2d'), img = g2.createImageData(PX, PX), D = img.data;

  // ------------------------------------------------------------ 窓と敷石の下ごしらえ
  const N2 = PX * PX, ov = new Float32Array(N2 * 4), F = new Float32Array(N2 * 6), under = new Int16Array(N2).fill(-1); // ov=上にのる真鍮（色×濃さ, 濃さ） F=下の面の値 under=ガラス番号／1000+敷石番号
  let cells = [], cellPx = [], tilePx = [], cellTilt = [], tileSeed = [], tileCols = TILES, total = 48, placed = 0, ready = false;
  const gem = [], gk = [], gb = [], tk = []; // 宝石の色・染み広がり・かがやき、敷石の現れ具合
  const at = (i) => { const x = ((i % PX) + 0.5) / dpr - S / 2, y = S / 2 - ((((i / PX) | 0) + 0.5) / dpr); return [x, y]; };
  const brass = (o, nx, ny, x, y, cov, lum = 1) => { // 真鍮：古びた色むらと、まわりの映りこみ
    if (cov <= 0) return; const l = Math.hypot(nx, ny), nz = Math.sqrt(Math.max(0.06, 1 - l * l)), pat = clamp(0.32 + 0.38 * vnoise(x * 0.06, y * 0.06, 2.2, 9) + 0.2 * vnoise(x * 0.3, y * 0.3, 5.2, 4) + 0.12 * vnoise(x * 1.7, y * 1.7, 1.2, 4), 0, 1), c = env(2 * nz * nx, 2 * nz * ny, 2 * nz * nz - 1, mix(30, 12, pat)), q = ov[o + 3];
    for (let k = 0; k < 3; k++) { const f = mix(BR0[k], BR1[k], pat * 0.6); ov[o + k] = ov[o + k] * (1 - cov) + f * (c[k] * 1.05 + 0.1) * lum * cov; } ov[o + 3] = q + (1 - q) * cov;
  };
  const sunny = (x, y, rr) => 0.84 + 0.3 * ((x * L2[0] + y * L2[1]) / rr); // 輪の日なたと日かげ
  const cover = (d, w) => clamp((w - Math.abs(d)) * dpr + 0.5, 0, 1);

  function bakeWindow() {
    const poly = cells.map((c) => { const P = c.poly, o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-6 || (Math.hypot(...a) > 0.985 && Math.hypot(...b) > 0.985)) continue; const nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, s = nx * (a[0] - c.c[0]) + ny * (a[1] - c.c[1]) < 0 ? -1 : 1; o.push(nx * s, ny * s, (nx * a[0] + ny * a[1]) * s * WIN); } return o; });
    const r = rng(77); cellTilt = cells.map(() => [r.range(-0.17, 0.17), r.range(-0.17, 0.17), r() * 6.28]); cellPx = cells.map(() => []);
    for (let i = 0; i < N2; i++) {
      const [x, y] = at(i), rr = Math.hypot(x, y); if (rr > INN.r + INN.w + 0.6) { continue; } const o = i * 4, f = i * 6; ov[o] = ov[o + 1] = ov[o + 2] = ov[o + 3] = 0; if (rr < INN.r) under[i] = -1;
      if (rr < INN.r) {
        let id = 0, best = -1e9; for (let c = 0; c < poly.length; c++) { const P = poly[c]; let m = 1e9; for (let j = 0; j < P.length; j += 3) { const e = P[j + 2] - P[j] * x - P[j + 1] * y; if (e < m) m = e; } if (m > best) { best = m; id = c; } }
        // ガラスの角を丸める：いちばん近い桟たちを、なめらかにつなぐ
        const P = poly[id]; let sw = 0, wx = 0, wy = 0; const K = 0.85, add = (e, nx, ny) => { const w = Math.exp(-(e - best) / K); sw += w; wx += w * nx; wy += w * ny; };
        for (let j = 0; j < P.length; j += 3) add(P[j + 2] - P[j] * x - P[j + 1] * y, P[j], P[j + 1]);
        const er = INN.r - INN.w * 0.4 - rr; { const w = Math.exp(-(er - best) / K); sw += w; wx += (w * x) / (rr || 1); wy += (w * y) / (rr || 1); }
        const ed = Math.max(-0.2, best - K * Math.log(sw)); wx /= sw; wy /= sw; const t = cellTilt[id], ca = Math.cos(t[2]), sa = Math.sin(t[2]), u = x * ca + y * sa, v = y * ca - x * sa;
        F[f] = ed; F[f + 1] = wx; F[f + 2] = wy; F[f + 3] = vnoise(u * 0.09, v * 0.26, id * 3.1, 3); F[f + 4] = vnoise(u * 0.2, v * 0.62, id * 1.7, 8); F[f + 5] = ss(1.8, -1.2, INN.r - INN.w - Math.hypot(x + L2[0] * 2.1, y + L2[1] * 2.1));
        under[i] = id; cellPx[id].push(i);
        const d = Math.max(0, ed) / CAME; brass(o, -wx * d * 0.9, -wy * d * 0.9, x, y, clamp((CAME - ed) * dpr + 0.5, 0, 1));
      }
      const dr = rr - INN.r; if (Math.abs(dr) < INN.w + 1) { const q = clamp(dr / INN.w, -1, 1) * 0.92; brass(o, (x / rr) * q, (y / rr) * q, x, y, cover(dr, INN.w), sunny(x, y, rr)); }
    }
  }
  function bakeRing() {
    const r = rng(total * 13 + 5), step = 6.283185 / total, near = 6; let P = []; tilePx = Array.from({ length: total }, () => []); tileSeed = [];
    const ang = (x, y) => { const a = (-Math.PI / 2 - Math.atan2(y, x)) / step; return ((a % total) + total) % total; }, pol = (a, q) => { const t = -Math.PI / 2 - a * step; return [Math.cos(t) * q, Math.sin(t) * q]; };
    const w = T1 - T0, un = 44 * step; for (let i = 0; i < total; i++) { let b = null, bd = -1; for (let c = 0; c < 14; c++) { const p = pol(i + r.range(-0.6, 1.6), T0 + w * (i % 2 ? r.range(0.08, 0.45) : r.range(0.55, 0.92))); let m = un * 2; for (let k = Math.max(0, i - 5); k < i; k++) m = Math.min(m, Math.hypot(P[k][0] - p[0], P[k][1] - p[1])); if (i > total - 6) for (let k = 0; k < 5; k++) m = Math.min(m, Math.hypot(P[k][0] - p[0], P[k][1] - p[1])); if (m > bd) { bd = m; b = p; } } P.push(b); tileSeed.push([r.int(97), r.range(0.88, 1.1), r() * 6.28, r.range(-0.13, 0.13), r.range(-0.13, 0.13)]); }
    const sort = () => P.sort((u, v) => ang(...u) - ang(...v)); sort();
    for (let it = 0; it < 2; it++) { const A = P.map(() => [0, 0, 0]); for (let a = 0.125; a < total; a += 0.25) for (let q = T0 + 0.5; q < T1; q += 1) { const [x, y] = pol(a, q), c = Math.floor(a); let id = 0, m = 1e9; for (let k = -near; k <= near; k++) { const j = (c + k + total * 4) % total, d = (P[j][0] - x) ** 2 + (P[j][1] - y) ** 2; if (d < m) { m = d; id = j; } } A[id][0] += x; A[id][1] += y; A[id][2]++; } P = P.map((p, i) => (A[i][2] ? [mix(p[0], A[i][0] / A[i][2], 0.55), mix(p[1], A[i][1] / A[i][2], 0.55)] : p)); sort(); }
    for (let i = 0; i < N2; i++) {
      const [x, y] = at(i), rr = Math.hypot(x, y); if (rr <= INN.r + INN.w + 0.6) { if (rr < INN.r) continue; } else { const o = i * 4; ov[o] = ov[o + 1] = ov[o + 2] = ov[o + 3] = 0; under[i] = -1; }
      if (rr < OUT.r && rr >= INN.r) {
        const c = Math.floor(ang(x, y)), n = total; let id = 0, m = 1e9, m2 = 1e9;
        for (let k = -near; k <= near; k++) { const j = (c + k + n * 4) % n, d = (P[j][0] - x) ** 2 + (P[j][1] - y) ** 2; if (d < m) { m = d; id = j; } }
        let ed = 1e9, wx = 0, wy = 0; const s = P[id], edge = (e, nx, ny) => { if (e < ed) { ed = e; wx = nx; wy = ny; } };
        for (let k = -near; k <= near; k++) { const j = (c + k + n * 4) % n; if (j === id) continue; const q = P[j], dx = q[0] - s[0], dy = q[1] - s[1], l = Math.hypot(dx, dy); if (l < 1e-6) continue; edge(((q[0] - x) ** 2 + (q[1] - y) ** 2 - m) / (2 * l), dx / l, dy / l); }
        edge(rr - T0 - 0.1, -x / rr, -y / rr); edge(T1 - rr + 0.1, x / rr, y / rr);
        const f = i * 6, q = Math.hypot(x + L2[0] * 1.7, y + L2[1] * 1.7), t = tileSeed[id]; under[i] = 1000 + id; tilePx[id].push(i);
        F[f] = ed; F[f + 1] = wx; F[f + 2] = wy; F[f + 3] = vnoise((x * Math.cos(t[2]) + y * Math.sin(t[2])) * 0.95, id * 2.3, 0.5, 6); F[f + 4] = vnoise(x * 0.9, y * 0.9, 3.3, 2); F[f + 5] = Math.max(ss(OUT.r - OUT.w - 1.4, OUT.r - OUT.w + 0.8, q), ss(INN.r + INN.w + 1.2, INN.r + INN.w - 0.8, q));
      }
      const dr = rr - OUT.r; if (Math.abs(dr) < OUT.w + 1) { const q = clamp(dr / OUT.w, -1, 1) * 0.92; brass(i * 4, (x / rr) * q, (y / rr) * q, x, y, cover(dr, OUT.w), sunny(x, y, rr)); }
      if (rr > OUT.r) { const d = Math.hypot(x - 2.2, y + 4.2) - R, k = 0.34 * Math.exp(-Math.max(0, d + 3) / 7.5) * ss(PAD - 1, PAD - 14, d); F[i * 6] = k; } // 落ちる影
    }
  }

  // ------------------------------------------------------------ 塗る
  const c = [0, 0, 0]; let A = 1;
  function glass(id, i) {
    const f = i * 6, ed = F[f], wx = F[f + 1], wy = F[f + 2], a = F[f + 3], b = F[f + 4], sh = F[f + 5], T = cellTilt[id], g = gem[id], near = Math.exp(-Math.max(0, ed) / 3), face = (wx * L2[0] + wy * L2[1]) * near;
    const nx = T[0] * 0.8 + wx * near * 0.95 + a * 0.14 + b * 0.05, ny = T[1] * 0.8 + wy * near * 0.95 + b * 0.1, nz = 1 / Math.hypot(nx, ny, 1), e = env(2 * nz * nz * nx, 2 * nz * nz * ny, 2 * nz * nz - 1, 30), y = S / 2 - ((i / PX) | 0) / dpr, lit = (1.02 + 0.2 * (y / R)) * (1 - 0.5 * sh) * (1 - 0.34 * Math.max(0, face));
    const cl = clamp(0.4 + (id * 0.618 % 1) * 0.3 + a * 0.4 + b * 0.12, 0, 1), k = g ? gk[id] >= 1 ? 1 : ss(0, 0.3, gk[id] * 1.55 - (clamp(1 - ed / 7, 0, 1) * 0.62 + (a + 1) * 0.2)) : 0; A = clamp(0.24 + 0.22 * cl + 0.42 * near + 0.24 * sh + 0.1 * a, 0, 0.95);
    for (let q = 0; q < 3; q++) c[q] = (MILK0[q] + (MILK1[q] - MILK0[q]) * cl) * lit * 0.88 + Math.max(0, -face) * 0.5 * SUN[q];
    if (k > 0) { const t = g.t, th = clamp(1 + 0.45 * a + 0.35 * b + 0.75 * near + 0.5 * face, 0.45, 2.6), lum = mix(1, 0.46 / (t[0] * 0.25 + t[1] * 0.65 + t[2] * 0.1 + 0.18), 0.34) * lit * (0.86 + 0.24 * b + 0.1 * a), hot = Math.max(0, -face) * 0.75 + gb[id] * 0.7; for (let q = 0; q < 3; q++) c[q] = mix(c[q], Math.pow(t[q], th) * lum + Math.pow(t[q], 0.62) * hot, k); A = mix(A, 0.97, k); }
    const hs = Math.max(0, (nx * HV[0] + ny * HV[1] + HV[2]) * nz), s2 = hs * hs, s8 = s2 * s2 * s2 * s2, gl = s8 * s8 * s8 * s8 * s8 * (1 - sh) * 0.55; // 朝日の、小さな照り返し
    for (let q = 0; q < 3; q++) c[q] += E[q] * 0.07 + gl * SUN[q]; A = Math.min(0.98, A + gl * 0.6);
  }
  function tile(id, i) {
    const f = i * 6, ed = F[f], wx = F[f + 1], wy = F[f + 2], a = F[f + 3], b = F[f + 4], sh = F[f + 5], t = tileSeed[id], k = tk[id] || 0, cv = clamp((ed - GROUT) * dpr + 0.5, 0, 1), bev = Math.exp(-Math.max(0, ed - GROUT) / 0.8), face = wx * L2[0] + wy * L2[1];
    A = 1; const g = 1 + 0.16 * b, hol = cv * (1 - 0.3 * bev * face); // 空の台：砂のくぼみ
    for (let q = 0; q < 3; q++) c[q] = mix(GROUTC[q], BED[q] * hol, cv * 0.8) * g * (1 - 0.45 * sh);
    if (k > 0) { const col = tileCols[t[0] % tileCols.length], nx = t[3] + wx * bev * 0.85, ny = t[4] + wy * bev * 0.85, nz = 1 / Math.hypot(nx, ny, 1), dif = Math.max(0, (nx * L3[0] + ny * L3[1] + L3[2]) * nz), e = env(2 * nz * nz * nx, 2 * nz * nz * ny, 2 * nz * nz - 1, 22), m = cv * Math.min(1, k * 1.4), glow = Math.max(0, 1 - Math.abs(k - 0.5) * 2); for (let q = 0; q < 3; q++) c[q] = mix(c[q] * (1 - 0.25 * Math.min(1, k)), col[q] * t[1] * (0.42 + 0.95 * dif) * (1 + 0.17 * a) * (1 - 0.45 * sh) + e[q] * 0.06 + glow * 0.45 * SUN[q], m); }
  }
  function put(i) {
    const u = under[i], o = i * 4, q = ov[o + 3], p = i * 4;
    if (u >= 0) { if (u < 1000) glass(u, i); else tile(u - 1000, i); } else { A = F[i * 6]; c[0] = SHADE[0]; c[1] = SHADE[1]; c[2] = SHADE[2]; }
    const al = q + A * (1 - q); if (al <= 0.002) { D[p + 3] = 0; return; } const w = (A * (1 - q)) / al, z = 1 / al;
    D[p] = e8(ov[o] * z + c[0] * w); D[p + 1] = e8(ov[o + 1] * z + c[1] * w); D[p + 2] = e8(ov[o + 2] * z + c[2] * w); D[p + 3] = Math.round(al * 255);
  }
  let x0 = PX, y0 = PX, x1 = -1, y1 = -1;
  const paint = (list) => { for (let n = 0; n < list.length; n++) { const i = list[n], x = i % PX, y = (i / PX) | 0; put(i); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } };
  const flush = () => { if (x1 >= x0) g2.putImageData(img, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1); x0 = y0 = PX; x1 = y1 = -1; };
  const paintAll = () => { for (let i = 0; i < N2; i++) put(i); g2.putImageData(img, 0, 0); };

  // ------------------------------------------------------------ ふくらみと光
  let sw = 0, swA = 0, swS = 0, hv = 0, press = 0, pressT = 0, sc = 1, hOp = 0, hS = 0, on = false, taps = []; const dirtyC = new Set(), dirtyT = new Set();
  const haloG = halo.getContext('2d'); const haloCol = (col) => { const g = haloG.createRadialGradient(64, 64, 28, 64, 64, 63), a = col.map((v, i) => mix(v, CREAM[i], 0.74)); haloG.clearRect(0, 0, 128, 128); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, cssOf(a, (0.8 * (1 - ss(0, 1, i / 8)) ** 2).toFixed(3))); haloG.fillStyle = g; haloG.fillRect(0, 0, 128, 128); };
  haloCol(GOLD); let lastGem = GOLD;
  const pulse = (kind) => { // ふくらんでいる途中でもう一度来たら、いまの大きさから続ける
    const a = kind === 'gem' ? 0.13 : 0.045; if (sw > 0 && swA * (1 - sw) > a) return; haloCol(kind === 'gem' ? lastGem : GOLD); let x = 0.0001; while (x < 0.2 && a * ss(0, 0.24, x) < swS) x += 0.01; sw = x; swA = a; hv = kind === 'gem' ? 1 : 0.4; };
  const filled = () => gem.reduce((n, g) => n + (g ? 1 : 0), 0);

  // さわる：窓の丸の中だけ。ほかの場所には何もしない
  let pid = null, px0 = 0, py0 = 0;
  hit.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); pid = e.pointerId; px0 = e.clientX; py0 = e.clientY; press = 1; });
  hit.addEventListener('pointerup', (e) => { e.stopPropagation(); if (e.pointerId !== pid) return; pid = null; press = 0; if (Math.hypot(e.clientX - px0, e.clientY - py0) < 48 && vk < 0.3) for (const f of taps) f(); });
  hit.addEventListener('pointercancel', () => { pid = null; press = 0; });
  for (const k of ['touchstart', 'touchend', 'contextmenu', 'click']) hit.addEventListener(k, (e) => { e.preventDefault(); e.stopPropagation(); }, { passive: false });
  const noZoom = (e) => e.preventDefault(); document.addEventListener('gesturestart', noZoom); document.addEventListener('dblclick', noZoom);

  // ------------------------------------------------------------ ベール：暖かい朝の光が、中心から満ちて、中心からほどける
  let vk = 0, full = false, VW = 0, VH = 0, vImg = null, vN = null, vCol = '', core = CREAM, rim = DAWN; const vg = veilC.getContext('2d');
  function veilBake() { const w = layer.clientWidth || innerWidth, h = layer.clientHeight || innerHeight; VW = 132; VH = Math.max(40, Math.round((VW * h) / w)); veilC.width = VW; veilC.height = VH; vImg = vg.createImageData(VW, VH); vN = new Float32Array(VW * VH * 2); const d = rng(4);
    const cx = VW * 0.5, cy = VH * 0.46, m = Math.hypot(cx, VH - cy); for (let i = 0; i < VW * VH; i++) { const x = (i % VW) + 0.5 - cx, y = ((i / VW) | 0) + 0.5 - cy, r = Math.hypot(x, y) / m, a = Math.atan2(y, x), q = ss(0.1, 0.5, r); vN[i * 2] = r + (vnoise(x * 0.027, y * 0.032, 0.7, 3) * 0.08 + vnoise(x * 0.067, y * 0.073, 1.9, 5) * 0.03 + vnoise(Math.cos(a) * 2.6, Math.sin(a) * 2.6, 4.2, 6) * 0.1 * q); vN[i * 2 + 1] = vnoise(Math.cos(a) * 4.2, Math.sin(a) * 4.2, 1.2, 9) * 0.05 * q + (d() - 0.5) * 0.008; } }
  function veil(k, { color } = {}) {
    k = clamp(k, 0, 1); const key = color ? color.join() : ''; if (key !== vCol) { vCol = key; core = color ? color.slice(0, 3) : CREAM; rim = color ? [color[0] * 0.92, color[1] * 0.8, color[2] * 0.64] : DAWN; breath.style.background = ''; vk = -1; }
    if (k === vk) return; if (k >= 0.999) full = true; else if (k <= 0) full = false; vk = k; veilC.style.visibility = k > 0 ? 'visible' : 'hidden'; breath.style.visibility = k >= 0.985 ? 'visible' : 'hidden'; if (k <= 0) return; if (!vN) veilBake();
    if (!breath.style.background) breath.style.background = `radial-gradient(closest-side,${cssOf(core.map((v) => v * 1.12), 0.75)},${cssOf(core.map((v) => v * 1.06), 0.34)} 42%,${cssOf(core, 0)} 100%)`;
    const d = vImg.data, f = (full ? 1 - k : k) * (full ? 2.35 : 2.5), solid = k >= 0.999;
    for (let i = 0, p = 0; p < d.length; i += 2, p += 4) { // うすい金色が先に広がり、そのあとを明るい光が満たす
      const r = Math.max(0, vN[i]) + 0.06; let a = 1; if (!solid) { if (full) a = ss(f - 1.15, f + 0.04, r + 0.04); else { const u = clamp((f - r) / 1.25, 0, 1); a = u * u * (3 - 2 * u); a = 1 - (1 - a) ** 1.35; } }
      const m = full ? ss(0.1, 1.15, r) * 0.9 : clamp(ss(0.1, 1.2, r) * 0.7 + (1 - a) * 0.6, 0, 1), s = 1 + vN[i + 1]; d[p] = enc((core[0] + (rim[0] - core[0]) * m) * s); d[p + 1] = enc((core[1] + (rim[1] - core[1]) * m) * s); d[p + 2] = enc((core[2] + (rim[2] - core[2]) * m) * s); d[p + 3] = a * 255 + 0.5; }
    vg.putImageData(vImg, 0, 0);
  }

  // ------------------------------------------------------------ 案内：光の指あと
  const sprite = (w, h, fn) => { const s = el('', 'canvas', hintE), q = Math.min(2, dpr), W = Math.round(w * q), H = Math.round(h * q), g = s.getContext('2d'); s.width = W; s.height = H; s.style.cssText = `width:${w}px;height:${h}px;left:${-w / 2}px;top:${-h / 2}px`; const im = g.createImageData(W, H), o = [0, 0, 0, 0]; for (let i = 0; i < W * H; i++) { fn(((i % W) + 0.5) / q - w / 2, (((i / W) | 0) + 0.5) / q - h / 2, o); im.data[i * 4] = enc(o[0]); im.data[i * 4 + 1] = enc(o[1]); im.data[i * 4 + 2] = enc(o[2]); im.data[i * 4 + 3] = clamp(o[3], 0, 1) * 255; } g.putImageData(im, 0, 0); return s; };
  const over = (o, col, a) => { const al = a + o[3] * (1 - a); for (let k = 0; k < 3; k++) o[k] = al > 0 ? (col[k] * a + o[k] * o[3] * (1 - a)) / al : 0; o[3] = al; };
  let H = null;
  const hintBake = () => {
    const ring = () => sprite(190, 190, (x, y, o) => { const r = Math.hypot(x, y); o[3] = 0; over(o, SHADE, 0.13 * Math.exp(-(((r - 70) / 12) ** 2))); over(o, GOLD, 0.42 * Math.exp(-(((r - 64) / (r < 64 ? 15 : 7)) ** 2))); over(o, CREAM, 0.72 * Math.exp(-(((r - 65) / (r < 65 ? 6.5 : 3.4)) ** 2))); });
    H = { tail: sprite(150, 60, (x, y, o) => { const u = (x + 75) / 150, w = 17, a = ss(0, 1, u) * ss(1, 0.8, u); o[3] = 0; over(o, SHADE, 0.1 * a * Math.exp(-(((y - 2) / (w * 1.4)) ** 2))); over(o, GOLD, 0.42 * a * Math.exp(-((y / w) ** 2))); over(o, CREAM, 0.6 * a * Math.exp(-((y / (w * 0.72)) ** 4))); }), r1: ring(), r2: ring(),
      dot: sprite(120, 130, (x, y, o) => { // 指の腹のあと：ふちの金色の光と、うっすらした指紋のすじ
        const wd = 15.5 + 1.6 * ss(-18, 12, y), e = Math.hypot(x / wd, y / 21), n = vnoise(x * 0.07, y * 0.07, 1.1, 2), v = y - 5 + 0.012 * x * x * (y < 5 ? 1 : -0.4), w = Math.hypot(x / 15, v / (v < 0 ? 22 : 14)), rd = 0.5 + 0.5 * Math.cos(w * 6.283 * 4.2 + n * 2.2); o[3] = 0;
        over(o, SHADE, 0.26 * Math.exp(-Math.max(0, Math.hypot(x / 16, (y - 3) / 21) - 0.8) * 2.6)); over(o, GOLD, 0.62 * Math.exp(-Math.max(0, e - 0.85) * 3)); over(o, CREAM, (1 - ss(0.62, 1.15, e)) * 0.94); over(o, AMBER, (1 - ss(0.5, 0.98, e)) * ss(0.35, 0.95, 1 - rd) * 0.42 * (0.8 + 0.6 * n)); }) };
  };
  let hk = null, want = null, hT = 0, hA = 0, hx = 0, hy = 0; const st = (e, tr, o) => { e.style.transform = tr; e.style.opacity = o.toFixed(3); };
  const ease = (x) => { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
  function hint(x, y, kind = null) { if (!kind || x == null) { want = null; return; } want = kind; hx = x; hy = y; if (!H) hintBake(); }
  function hintStep(dt) {
    if (want !== hk) { hA = Math.max(0, hA - dt / 0.3); if (hA <= 0) { hk = want; hT = 0; if (!hk) hintE.style.visibility = 'hidden'; } } else if (hk) hA = Math.min(1, hA + dt / 0.35);
    if (!hk) return; hT += dt; hintE.style.visibility = 'visible'; hintE.style.transform = `translate3d(${hx.toFixed(1)}px,${hy.toFixed(1)}px,0)`;
    if (hk === 'tap') {
      const t = hT % 2.4, i = ss(0, 0.4, t), p = ss(0.38, 0.52, t) * ss(0.86, 0.6, t), o = i * ss(1.55, 0.95, t);
      st(H.dot, `translate3d(0,${((1 - i) * -14).toFixed(2)}px,0) scale(${(1.22 - 0.22 * i - 0.1 * p).toFixed(3)})`, o * hA);
      [[H.r1, 0.5], [H.r2, 0.74]].forEach(([e, d], n) => { const u = clamp((t - d) / 1.15, 0, 1), q = 1 - (1 - u) ** 2.4; st(e, `scale(${(0.26 + (n ? 0.44 : 0.64) * q).toFixed(3)})`, ss(0, 0.1, u) * (1 - ss(0.25, 1, u)) * (n ? 0.45 : 0.8) * hA); }); st(H.tail, '', 0);
    } else {
      const n = Math.floor(hT / 2.5), s = n % 2 ? -1 : 1, t = hT % 2.5, u = ease((t - 0.4) / 1.15), v = Math.sin(Math.PI * clamp((t - 0.4) / 1.15, 0, 1)), X = s * (u * 2 - 1) * 66, o = ss(0, 0.35, t) * ss(2.05, 1.6, t);
      st(H.dot, `translate3d(${X.toFixed(1)}px,0,0) scale(${(1.12 - 0.12 * ss(0.1, 0.4, t)).toFixed(3)})`, o * hA); st(H.tail, `translate3d(${(X - s * 75 * v).toFixed(1)}px,0,0) scale(${(s * Math.max(0.05, v)).toFixed(3)},1)`, o * v * hA); st(H.r1, '', 0); st(H.r2, '', 0);
    }
  }

  // ------------------------------------------------------------ まとめ
  let rect = null; const place = () => { if (!rect) { const b = hud.getBoundingClientRect(); rect = [b.left + b.width / 2, b.top + b.height / 2]; } return rect; };
  const onSize = () => { rect = null; vN = null; const k = vk; if (k > 0) { vk = -1; const f = full; veil(k, vCol ? { color: core } : {}); full = f; } }; addEventListener('resize', onSize);
  bakeRing();
  const api = {
    setWindow(cells2D) { cells = cells2D; gem.length = gk.length = gb.length = 0; for (let i = 0; i < cells.length; i++) { gem.push(null); gk.push(0); gb.push(0); } dirtyC.clear(); bakeWindow(); ready = true; paintAll(); },
    setGem(i, rgb, { quiet = false } = {}) { if (!gem[i] && !rgb) return; if (i < 0 || i >= cells.length) return; if (!rgb) { gem[i] = null; gk[i] = gb[i] = 0; } else { const fresh = !gem[i]; gem[i] = { c: rgb.slice(0, 3), t: tintOf(rgb) }; if (quiet) { gk[i] = 1; gb[i] = 0; } else if (fresh) { gk[i] = 0.001; lastGem = gem[i].t; pulse('gem'); } } dirtyC.add(i); },
    slotXY(i) { const [x, y] = place(), c = cells[i] ? cells[i].c : [0, 0]; return [x + c[0] * WIN, y - c[1] * WIN]; },
    // cols（任意）＝その場所のかけらの色 [[r,g,b]…]（線形）
    setTiles(n, tot = total, cols) { if (cols) { tileCols = cols; for (let i = 0; i < total; i++) dirtyT.add(i); } if (tot !== total) { total = Math.max(6, tot | 0); tk.length = 0; placed = 0; dirtyT.clear(); bakeRing(); if (ready) paintAll(); } n = clamp(n | 0, 0, total); for (let i = n; i < placed; i++) { tk[i] = 0; dirtyT.add(i); } for (let i = placed; i < n; i++) { tk[i] = 0.001 - Math.min(0.9, (i - placed) * 0.07); dirtyT.add(i); } if (n > placed) pulse('tile'); placed = n; },
    pulse, onTap(cb) { taps.push(cb); }, veil, hint,
    show(b = true) { on = b; hud.classList.toggle('on', b); rect = null; },
    reset() { for (let i = 0; i < gem.length; i++) { gem[i] = null; gk[i] = gb[i] = 0; } tk.length = 0; placed = 0; sw = 0; swS = 0; hv = 0; dirtyC.clear(); dirtyT.clear(); if (ready) paintAll(); },
    update(dt, t = 0) {
      dt = Math.min(dt, 0.1);
      if (dirtyC.size || dirtyT.size) { // 変わった所だけ
        for (const i of dirtyC) { if (gem[i] && gk[i] < 1.9) { gk[i] += dt / 0.8; gb[i] = Math.max(0, Math.sin(Math.PI * clamp(gk[i] / 1.9, 0, 1))) ** 1.5; } paint(cellPx[i]); if (!gem[i] || gk[i] >= 1.9) dirtyC.delete(i); }
        for (const i of dirtyT) { if (i < placed && tk[i] < 1) tk[i] = Math.min(1, tk[i] + dt / 0.55); paint(tilePx[i]); if (i >= placed || tk[i] >= 1) dirtyT.delete(i); } flush();
      }
      let s = 1, h = gem.length && filled() === gem.length ? 0.42 + 0.1 * Math.sin(t * 1.4) : 0; if (sw > 0) { sw += dt / 0.95; if (sw >= 1) { sw = 0; hv = 0; swS = 0; } else { const u = ss(0, 0.24, sw) * (1 - ss(0.2, 1, sw)); swS = swA * u; s += swS * 1.12; h = Math.max(h, hv * u); } }
      hS += (h - hS) * Math.min(1, dt * 16); if (h === 0 && hS < 0.004) hS = 0; h = hS;
      pressT += (press - pressT) * Math.min(1, dt * 18); if (pressT < 0.002 && !press) pressT = 0; s *= 1 - 0.06 * pressT;
      if (Math.abs(s - sc) > 1e-4) { sc = s; body.style.transform = s === 1 ? '' : `scale(${s.toFixed(4)})`; } if (Math.abs(h - hOp) > 0.004 || (h === 0 && hOp)) { hOp = h; halo.style.opacity = h.toFixed(3); }
      if (hk || want) hintStep(dt);
    },
    semantics() { const [x, y] = place(); return [{ id: 'hud-window', type: 'hud-window', space: 'screen', position: [x, y, 0], bounds: [[x - R, y - R, 0], [x + R, y + R, 0]], movable: false, interact: on ? 'tap' : 'none', collision: 'none', parts: { panes: cells.length, gems: filled(), tiles: tilePx.length, placed } }]; },
    dispose() { removeEventListener('resize', onSize); document.removeEventListener('gesturestart', noZoom); document.removeEventListener('dblclick', noZoom); layer.remove(); },
  };
  return api;
}
