// シマエナガ。まっ白で丸い小鳥。羽毛は「殻を重ねる」方式、動きは骨のキーフレームなしで全部計算する
//   描画は3回だけ：体の部品（目・嘴・翼・尾・足・地肌）／羽毛の殻／影。姿勢は自前の小さな float テクスチャで渡す
import * as THREE from 'three';
import { mat, depthMat, xfData, allocRows, releaseRows } from './shared.js';
import { rng, vnoise, smooth, clamp, mix } from '../core/rng.js';

// ───────── 体の形（体の中心が原点、+z が前、単位 m）─────────
// 腹・頭・腰のふくらみを、とてもなめらかに混ぜる。首のくびれは作らない
const ell = (x, y, z, cx, cy, cz, a, b, c) => { x -= cx; y -= cy; z -= cz; const k0 = Math.hypot(x / a, y / b, z / c), k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c)); return k1 < 1e-9 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1; };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const sdf = (x, y, z) => smin(smin(ell(x, y, z, 0, -0.013, -0.002, 0.0515, 0.045, 0.052), ell(x, y, z, 0, 0.0235, 0.0165, 0.0425, 0.038, 0.0395), 0.05), ell(x, y, z, 0, 0.001, -0.046, 0.024, 0.021, 0.034), 0.045);
const C0 = [0, 0.004, 0]; // 放射の中心
const surfR = (dx, dy, dz) => { let a = 0.01, b = 0.13; for (let i = 0; i < 17; i++) { const m = (a + b) / 2; if (sdf(dx * m, C0[1] + dy * m, dz * m) < 0) a = m; else b = m; } return (a + b) / 2; };
const grad = (x, y, z) => { const e = 4e-4, g = [sdf(x + e, y, z) - sdf(x - e, y, z), sdf(x, y + e, z) - sdf(x, y - e, z), sdf(x, y, z + e) - sdf(x, y, z - e)], l = Math.hypot(...g) || 1; return g.map((v) => v / l); };
// 羽の流れは、嘴を極として後ろへ。θ=嘴からの角、φ=まわり
const AX = (() => { const l = Math.hypot(0.0125, 0.06); return [0, 0.0125 / l, 0.06 / l]; })(), AY = [0, AX[2], -AX[1]];
const dirOf = (th, ph) => { const s = Math.sin(th), a = s * Math.cos(ph), b = s * Math.sin(ph), c = Math.cos(th); return [a, b * AY[1] + c * AX[1], b * AY[2] + c * AX[2]]; };
const UVK = 0.488; // 円盤の地図：θ/π × UVK が中心からの距離
const headW = (y, z) => smooth(-0.02, 0.036, (y - 0.004) * 0.72 + z * 0.55);
const EYE = { x: 0.0222, y: 0.0262, r: 0.0064 }, onSurf = (x, y) => { let a = 0, b = 0.1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (sdf(x, y, m) < 0) a = m; else b = m; } return a; };
EYE.z = onSurf(EYE.x, EYE.y); const BEAK = { y: 0.0165 }; BEAK.z = onSurf(0, BEAK.y);
// 羽毛の長さ
const furLen = (x, y, z) => {
  const db = Math.hypot(x, y - BEAK.y, z - BEAK.z), de = Math.hypot(Math.abs(x) - EYE.x, y - EYE.y, z - EYE.z);
  let l = mix(0.0024, 0.0098, smooth(0.004, 0.036, db)); l = mix(l, 0.0128, smooth(-0.012, -0.045, y)); l = mix(l, 0.0075, smooth(0.02, 0.05, y) * smooth(0.02, -0.03, z));
  l *= 1 - 0.5 * smooth(-0.012, -0.03, z) * smooth(-0.01, -0.002, y) * smooth(0.026, 0.016, y) * smooth(0.014, 0.024, Math.abs(x)); // 翼の下は短く
  return l * mix(0.16, 1, smooth(EYE.r * 0.95, EYE.r * 2.5, de));
};
// 背の黒褐色と、肩・腰の淡いぶどう色
const darkAt = (x, y, z) => smooth(-0.012, -0.024, z + (y - 0.05) * 0.15) * smooth(0.0235, 0.0135, Math.abs(x)) * smooth(-0.004, 0.008, y);
const pinkAt = (x, y, z) => { const a = Math.abs(x); return Math.max(smooth(-0.004, -0.018, z) * smooth(0.012, 0.021, a) * smooth(0.004, 0.017, y) * smooth(0.056, 0.047, y), 0.62 * smooth(-0.03, -0.056, z) * smooth(0.012, 0.0, y)); };

// ───────── 毛先の地図（R=毛の高さ, G=一本ごとの明るさ, B=黒褐色, A=ぶどう色）─────────
function furMap() {
  const S = 1024, d = new Uint8ClampedArray(S * S * 4), r = rng(4127), TN = 40, PN = 64, tab = new Float32Array((TN + 1) * PN), k = (S * UVK) / Math.PI;
  for (let i = 0; i <= TN; i++) for (let j = 0; j < PN; j++) tab[i * PN + j] = surfR(...dirOf((i / TN) * Math.PI, (j / PN) * 6.283185));
  const Rat = (th, ph) => tab[Math.round((th / Math.PI) * TN) * PN + (Math.round((ph / 6.283185) * PN) % PN)];
  const at = (th, ph) => { const q = dirOf(th, ph), R = Rat(th, ph); return [q[0] * R, C0[1] + q[1] * R, q[2] * R, R]; };
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) { // 毛のすき間の地色
    if ((x & 3) || (y & 3)) { const o = ((y & ~3) * S + (x & ~3)) * 4; d[i] = d[o]; d[i + 1] = d[o + 1]; d[i + 2] = d[o + 2]; d[i + 3] = d[o + 3]; continue; }
    const u = x - S / 2, v = y - S / 2, th = Math.min(Math.PI, Math.hypot(u, v) / k), ph = (Math.atan2(v, u) + 6.283185) % 6.283185, p = at(th, ph);
    d[i] = 60; d[i + 1] = 110; d[i + 2] = 255 * darkAt(p[0], p[1], p[2]); d[i + 3] = 255 * pinkAt(p[0], p[1], p[2]);
  }
  // 綿羽のまとまり（ふさ）。1ふさ＝重なり合う小さな羽1枚ぶん
  const NC = 760, cl = []; for (let i = 0; i < NC; i++) { const q = r.dir(), c = q[1] * AX[1] + q[2] * AX[2], th = Math.acos(clamp(c, -1, 1)), ph = (Math.atan2(q[1] * AY[1] + q[2] * AY[2], q[0]) + 6.283185) % 6.283185; cl.push([q[0], q[1], q[2], r(), th, ph]); }
  const N = 46000;
  for (let n = 0; n < N; n++) {
    const q = r.dir(), th = Math.acos(clamp(q[1] * AX[1] + q[2] * AX[2], -1, 1)); if (th > 3.0) continue;
    const ph = (Math.atan2(q[1] * AY[1] + q[2] * AY[2], q[0]) + 6.283185) % 6.283185, p = at(th, ph), ppm = k / p[3], st = Math.min(4, th / Math.max(0.05, Math.sin(th)));
    let b1 = 9, ci = 0; for (let c = n % 2; c < NC; c += 2) { const e = cl[c], a = e[0] * q[0] + e[1] * q[1] + e[2] * q[2]; if (1 - a < b1) { b1 = 1 - a; ci = c; } }
    const c = cl[ci], off = (th - c[4]) * p[3], far = Math.sqrt(2 * b1) * p[3], tuft = clamp(1 - far / 0.0075, 0, 1);
    const fine = smooth(0.012, 0.03, Math.hypot(p[0], p[1] - BEAK.y, p[2] - BEAK.z)), L = mix(0.0018, 0.0046, fine) * r.range(0.7, 1.3) * ppm, hw = mix(0.00032, 0.00046, fine) * r.range(0.8, 1.25) * ppm;
    const H = clamp(0.4 + 0.3 * tuft + 0.12 * clamp(off / 0.006, -1, 1) + 0.12 * c[3] + r.range(-0.12, 0.16), 0.2, 1), tone = clamp(0.5 + 0.22 * (c[3] - 0.5) + 0.2 * r.gauss() * 0.5, 0, 1) * 255;
    const jx = p[0] + r.range(-1, 1) * 0.0035, jy = p[1] + r.range(-1, 1) * 0.0035, jz = p[2] + r.range(-1, 1) * 0.004, dk = 255 * smooth(0.35, 0.65, darkAt(jx, jy, jz)), pk = 255 * smooth(0.12, 0.85, pinkAt(jx, jy, jz));
    // ふさの先へ少し寄せる向き
    const conv = clamp(((ph - c[5] + 9.42478) % 6.283185) - 3.14159, -0.3, 0.3) * Math.sin(th) * p[3] / 0.006, an = ph - conv * 0.35 + r.range(-0.2, 0.2), ca = Math.cos(an), sa = Math.sin(an), cx = S / 2 + Math.cos(ph) * th * k, cy = S / 2 + Math.sin(ph) * th * k;
    const ex = Math.ceil(Math.abs(ca) * L * 0.55 + Math.abs(sa) * hw * st + 1), ey = Math.ceil(Math.abs(sa) * L * 0.55 + Math.abs(ca) * hw * st + 1);
    for (let y = Math.max(0, Math.round(cy) - ey); y <= Math.min(S - 1, Math.round(cy) + ey); y++) for (let x = Math.max(0, Math.round(cx) - ex); x <= Math.min(S - 1, Math.round(cx) + ex); x++) {
      const dx = x - cx, dy = y - cy, a = (dx * ca + dy * sa) / L + 0.5; if (a < 0 || a > 1) continue;
      const b = (-dx * sa + dy * ca) / (st * hw * (1.15 - 0.6 * a)), h = H * (1 - b * b) * (a < 0.75 ? 0.6 + 0.533 * a : 1 - (a - 0.75) * 2.2), o = (y * S + x) * 4, v = h * 255;
      if (v > d[o]) { d[o] = v; d[o + 1] = tone; d[o + 2] = dk; d[o + 3] = pk; }
    }
  }
  const t = new THREE.DataTexture(new Uint8Array(d.buffer), S, S, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

// ───────── 網目 ─────────
function bodyMesh(nt, np, shrink = 0) {
  const P = [], Nn = [], F = [], T = [], I = [];
  for (let i = 0; i <= nt; i++) for (let j = 0; j <= np; j++) {
    const th = Math.max(1e-3, Math.min(Math.PI - 2e-3, Math.PI * (i / nt) ** 1.12)), ph = (j / np) * 6.283185307, q = dirOf(th, ph), R = surfR(...q), x = q[0] * R, y = C0[1] + q[1] * R, z = q[2] * R, n = grad(x, y, z);
    const e = dirOf(th + 0.02, ph), f = [e[0] - q[0], e[1] - q[1], e[2] - q[2]], dn = f[0] * n[0] + f[1] * n[1] + f[2] * n[2]; let g = f.map((v, m) => v - dn * n[m]); const l = Math.hypot(...g) || 1, pole = smooth(0.02, 0.25, th) * smooth(3.13, 2.9, th); g = g.map((v) => (v / l) * pole);
    // 腹の毛は重みで少し下がる
    const w = headW(y, z), len = furLen(x, y, z); P.push(x - n[0] * shrink, y - n[1] * shrink, z - n[2] * shrink); Nn.push(...n); F.push(...g, len); T.push(0.5 + (Math.cos(ph) * th * UVK) / Math.PI, 0.5 + (Math.sin(ph) * th * UVK) / Math.PI, w);
  }
  for (let i = 0; i < nt; i++) for (let j = 0; j < np; j++) { const a = i * (np + 1) + j, b = a + np + 1; if (i > 0) I.push(a, b, a + 1); if (i < nt - 1) I.push(a + 1, b, b + 1); }
  return { P, N: Nn, F, T, I };
}
// 部品をひとつの網目へまとめる。A=たたんだ姿, O=ひらいた姿
// aS=(s, t, 重み, 札) aC=(種類, 乱数, 白いふち, 左右)   種類 0=地肌 1=翼 2=尾 3=目 4=上の嘴 5=下の嘴 6=足
function partsMesh() {
  const A = [], O = [], NA = [], NO = [], S = [], C = [], I = [], r = rng(61);
  const put = (a, o, na, no, s, c) => { A.push(...a); O.push(...o); NA.push(...na); NO.push(...no); S.push(...s); C.push(...c); return A.length / 3 - 1; };
  { // 地肌（殻のすき間から見える、いちばん下の綿毛）
    const m = bodyMesh(10, 20, 0.0008), b0 = 0; for (let i = 0; i < m.P.length / 3; i++) { const g = (k, n) => m[k].slice(i * n, i * n + n); put(g('P', 3), g('F', 4).slice(0, 3), g('N', 3), g('N', 3), [m.T[i * 3], m.T[i * 3 + 1], m.T[i * 3 + 2], 0], [0, 0, 0, 0]); } I.push(...m.I.map((v) => v + b0));
  }
  const sideX = (y, z) => { let a = 0, b = 0.09; if (sdf(0, y, z) > 0) return 0; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (sdf(m, y, z) < 0) a = m; else b = m; } return a; };
  const feather = (type, segs, fA, fO, wA, wO, white, side) => { // 帯1枚。輪郭は画素側で丸く抜く
    const sd = r(), base = A.length / 3;
    for (let i = 0; i <= segs; i++) { const s = i / segs; for (const t of [-1, 1]) { const a = fA(s, t * wA), o = fO(s, t * wO); put(a.p, o.p, a.n, o.n, [s, t, 0, 0], [type, sd, white, side]); } }
    for (let i = 0; i < segs; i++) { const a = base + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  };
  for (const sd of [-1, 1]) {
    // たたんだ翼：体の横の面に沿わせる。z0,y0→z1,y1、off=面からの浮き
    const fold = (z0, y0, z1, y1, off) => (s, w) => {
      const z = mix(z0, z1, s), y = mix(y0, y1, s) + 0.004 * Math.sin(s * 3.1416) + w * 0.96, hx = (yy, zz) => { const l = mix(0.0525, 0.0085, clamp(-zz / 0.098, 0, 1) ** 1.35), q = sideX(yy, zz); return -smin(-l, -q, 0.012); };
      const x = hx(y, z) + off + 0.0032 * smooth(0, 0.15, s), dz = hx(y, z - 0.004) - hx(y, z + 0.004), dy = hx(y + 0.004, z) - hx(y - 0.004, z), n = [0.008, -dy, dz], l = Math.hypot(...n);
      return { p: [sd * x, y, z], n: [sd * (n[0] / l), n[1] / l, n[2] / l] };
    };
    // ひらいた翼：付け根からの平面（x=外, z=前）。反りと厚みを少し
    const open = (rx, rz, ang, len, lay) => (s, w) => { const c = Math.cos(ang), q = Math.sin(ang), x = rx + c * len * s + q * w, z = rz - q * len * s + c * w, cam = -0.006 * (Math.max(0, -z) / 0.05) ** 2; return { p: [sd * x, lay + cam, z], n: [0, 1, 0] }; };
    for (let i = 0; i < 8; i++) { const u = i / 7; feather(1, 5, fold(-0.026 - 0.014 * u, -0.0005 - 0.003 * u, -0.083 - 0.013 * u, 0.0085 - 0.0045 * u, 0.0012 + 0.0004 * u), open(0.041 + 0.025 * u, 0.004 + 0.002 * u, mix(1.42, 0.2, u ** 0.9), mix(0.044, 0.056, Math.sin(u * 2.4)), -0.0003 * i), 0.0036, 0.0078, 0.35, sd); }
    for (let i = 0; i < 6; i++) { const u = i / 5; feather(1, 5, fold(-0.014 - 0.005 * u, 0.0045 + 0.0105 * u, mix(-0.08, -0.05, u ** 1.4), 0.0118 + 0.0105 * u, 0.0004 + 0.0005 * i), open(0.036 - 0.031 * u, 0.003, mix(1.45, 1.75, u), mix(0.043, 0.038, u), 0.0004), 0.0052, 0.0072, 0.8, sd); }
    for (let i = 0; i < 8; i++) { const u = i / 7; feather(1, 3, fold(-0.01 - 0.004 * u, mix(-0.0035, 0.019, u), mix(-0.037, -0.03, u), mix(0.0015, 0.021, u), 0.0014 + 0.0003 * i), open(mix(0.062, 0.004, u), 0.0055, mix(0.75, 1.62, u ** 0.6), 0.025, 0.0014 + 0.0002 * i), 0.0046, 0.0072, 0.4, sd); }
    for (let i = 0; i < 6; i++) { const u = i / 5; feather(1, 2, fold(-0.004, mix(0.0, 0.018, u), -0.022, mix(0.002, 0.021, u), -0.006 + 0.0003 * i), open(mix(0.058, 0.004, u), 0.0085, mix(0.9, 1.6, u), 0.0155, 0.003 + 0.0002 * i), 0.0046, 0.0078, 0.0, sd); }
  }
  for (let i = 0; i < 12; i++) { // 長い尾。まん中が黒く、外の3対はふちが白い
    const j = i < 6 ? i : 11 - i, side = i < 6 ? -1 : 1, k = side * (5.5 - j) / 5.5, a = Math.abs(k), len = [0.079, 0.092, 0.104, 0.114, 0.117, 0.109][j];
    const f = (fan, x0, x1) => (s, w) => { const g = k * fan, c = Math.cos(g), q = Math.sin(g), x = k * mix(x0, x1, s) + q * len * s + c * w, z = 0.012 - c * (len + 0.012) * s + q * w; return { p: [x, -0.0026 * a - 0.0007 * j * 0 - 0.05 * x * x * 40 * 0.02 - 0.004 * s * s, z], n: [k * 0.3, 0.95, 0] }; };
    feather(2, 6, f(0.02, 0.0045, 0.0085), f(0.5, 0.0055, 0.0085), 0.0046, 0.0068, a > 0.5 ? 1 : a > 0.3 ? 0.35 : 0, side);
  }
  for (const sd of [-1, 1]) { // 目：なめらかな半球
    const c = [sd * EYE.x, EYE.y, EYE.z], g = grad(...c), n = (() => { const v = [g[0] * 1.0, g[1] * 0.75, g[2]], l = Math.hypot(...v); return v.map((q) => q / l); })(), ux = (() => { const v = [n[2], 0, -n[0]], l = Math.hypot(...v); return v.map((q) => q / l); })(), uy = [n[1] * ux[2] - n[2] * ux[1], n[2] * ux[0] - n[0] * ux[2], n[0] * ux[1] - n[1] * ux[0]], base = A.length / 3, M = 16, K = 3;
    for (let i = 0; i <= K; i++) for (let j = 0; j <= M; j++) { const a = (i / K) * 1.5, b = (j / M) * 6.283185, x = Math.sin(a) * Math.cos(b), y = Math.sin(a) * Math.sin(b), z = Math.cos(a), q = [0, 1, 2].map((m) => ux[m] * x + uy[m] * y + n[m] * z); put(c.map((v, m) => v + q[m] * EYE.r - n[m] * EYE.r * 0.18), n, q, q, [x, y, 1, 0], [3, 0, 0, sd]); }
    for (let i = 0; i < K; i++) for (let j = 0; j < M; j++) { const a = base + i * (M + 1) + j, b = a + M + 1; if (i) I.push(a, b, a + 1); I.push(a + 1, b, b + 1); }
  }
  for (const up of [1, 0]) { // とても小さい嘴
    const base = A.length / 3, M = 8, prof = up ? [[-0.004, 0.0034, 0.0032], [0.0024, 0.003, 0.0031], [0.0058, 0.0018, 0.002], [0.0092, 0.0002, 0.0002]] : [[-0.004, 0.003, 0.0022], [0.0022, 0.0026, 0.0021], [0.0054, 0.0014, 0.0012], [0.0084, 0.0002, 0.0002]];
    prof.forEach(([z, w, h], i) => { for (let j = 0; j <= M; j++) { const b = (j / M) * 6.283185, x = Math.cos(b), y = Math.sin(b), yy = up ? (y > 0 ? y * h : y * h * 0.15) : (y < 0 ? y * h : y * h * 0.1), dr = up ? -0.0011 * (i / 3) ** 2 : 0.0001; put([x * w, BEAK.y + yy + dr, BEAK.z + z], [0, 0, 1], [x, y, 0.35], [x, y, 0.35], [i / 3, y, 1, 0], [up ? 4 : 5, 0, 0, 0]); } });
    for (let i = 0; i < 3; i++) for (let j = 0; j < M; j++) { const a = base + i * (M + 1) + j, b = a + M + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  for (const sd of [-1, 1]) { // 細い足。すね＋前3本・後ろ1本の指
    const tube = (pts, M) => { const base = A.length / 3; pts.forEach(([p, h, rad, w, ax], i) => { for (let j = 0; j <= M; j++) { const b = (j / M) * 6.283185, c = Math.cos(b), s = Math.sin(b), n = ax ? [c * ax[1], s, -c * ax[0]] : [c, 0, s]; put([p[0] + n[0] * rad, p[1] + n[1] * rad, p[2] + n[2] * rad], [n[0] * rad, n[1] * rad, n[2] * rad], n, n, [i / (pts.length - 1), h, w, 0], [6, 0, 0, sd]); } }); for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < M; j++) { const a = base + i * (M + 1) + j, b = a + M + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } };
    tube([[[0, 0.002, -0.001], 0, 0.0016, 0], [[0, 0.004, -0.0012], 0, 0.00125, 0.3], [[0, 0.004, 0], 0, 0.0014, 0.72], [[0, 0, 0], 0, 0.004, 1]], 6);
    for (const [an, l] of [[0.0, 0.0175], [0.5, 0.0148], [-0.5, 0.0148], [3.1416, 0.0135]]) { const x = Math.sin(an + sd * 0.12), z = Math.cos(an + sd * 0.12), ax = [x, z]; tube([[[0, 0.0018, 0], 0, 0.0014, 0, ax], [[x * l * 0.55, 0.0024, z * l * 0.55], 0, 0.00125, 0, ax], [[x * l, 0.0006, z * l], 0, 0.0004, 0, ax]], 4); }
  }
  return { A, O, NA, NO, S, C, I };
}

// ───────── 姿勢（頂点側の計算）─────────
// 0:中心xyz,大きさ 1:体の回転 2:頭の回転 3:つぶれ,翼のひらき,羽ばたき,しなり 4:尾の上下,尾のひらき,まばたき,足をたたむ 5:足もとxyz,向き 6:ふくらみ,にっこり,嘴のひらき,乱数 7:毛のなびきxyz,翼のひねり
const POSE = /* glsl */ `
uniform highp sampler2D tPose; vec4 PS(int k,int b){ return texelFetch(tPose,ivec2(k,b),0); }
vec3 qr(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
const vec3 HC=vec3(0.,.010,.006);
vec4 hq(int b,float w){ return normalize(mix(vec4(0.,0.,0.,1.),PS(2,b),w)); }
vec3 headP(vec3 p,float w,int b){ return HC+qr(hq(b,w),p-HC); }
vec3 bodyP(vec3 p,int b){ vec4 a=PS(0,b); float s=PS(3,b).x; float k=inversesqrt(s); return a.xyz+qr(PS(1,b),p*vec3(k,s,k))*a.w; }
vec2 r2(vec2 v,float a){ float c=cos(a),s=sin(a); return vec2(c*v.x-s*v.y,s*v.x+c*v.y); }
`;
const PARTV = /* glsl */ `
in vec3 aO,aNA,aNO; in vec4 aS,aC; in float aI;
void part(out vec3 W,out vec3 N,out vec3 Ax){
  int b=int(aI+.5), ty=int(aC.x+.5); vec4 s3=PS(3,b), s4=PS(4,b), s6=PS(6,b); vec3 p=position,n=aNA; Ax=vec3(0.);
  if(ty==0){ p=headP(p,aS.z,b); n=qr(hq(b,aS.z),n); Ax=aO; }
  else if(ty==1){ // 翼
    float f=s3.y, sd=aC.w; vec3 o=aO; float x=abs(o.x); float an=s3.z+s3.w*x*11.; o.y+=o.z*PS(7,b).w; vec2 q=r2(vec2(x,o.y),an); vec3 w=vec3(sd*(q.x+.030),q.y+.0165,o.z-.002); vec3 no=vec3(-sd*sin(an),cos(an),0.);
    f=smoothstep(0.,1.,f); p=mix(p,w,f); p.x+=sd*.018*f*(1.-f)*aS.x; n=normalize(mix(n,no,f)); p=headP(p,.0,b); }
  else if(ty==2){ // 尾
    p=mix(p,aO,s4.y); n=normalize(mix(aNA,aNO,s4.y)); float an=s4.x*(.8+.35*aS.x); p.yz=r2(p.yz,an); n.yz=r2(n.yz,an); p+=vec3(0.,.0035,-.066); }
  else if(ty<=5){ if(ty==5){ vec2 c=vec2(${BEAK.y.toFixed(5)},${(BEAK.z - 0.003).toFixed(5)}); p.yz=c+r2(p.yz-c,s6.z*.5); } p=headP(p,1.,b); n=qr(hq(b,1.),n); Ax=qr(PS(1,b),qr(hq(b,1.),aO)); }
  else { // 足：立つときは地面に付き、飛ぶときは腹へたたむ
    float sd=aC.w, tk=s4.w, sc=PS(0,b).w; vec4 g=PS(5,b); vec3 a=vec3(sd*.0145,0.,.004)+p; a.xz=r2(a.xz,-g.w); a=g.xyz+a*sc; vec3 rel=p; rel.yz=r2(rel.yz,-1.9); vec3 t=bodyP(vec3(sd*.0135,-.0565,-.010)+rel,b), h=bodyP(vec3(sd*.014,-.040,-.002)+aO,b);
    W=mix(mix(a,t,tk),h,aS.z); vec3 n0=n; n0.xz=r2(n0.xz,-g.w); N=normalize(n0); return; }
  W=bodyP(p,b); N=qr(PS(1,b),n);
}`;
const LIT = /* glsl */ `
// 羽毛の光：まわりこみ＋毛先の透け。自分の影は落とさず（影の地図が粗いため）、面の向きで陰をつくる
vec3 furLit(vec3 alb,vec3 p,vec3 N,vec3 G,vec3 V,float h,float oc){
  vec3 sun=sunAt(p+uSun*.075,uSun); float nl=dot(N,uSun), gl=dot(G,uSun), d=sat((nl+.28)/1.28); d*=mix(d,1.,.45)*smoothstep(-.55,.25,gl);
  float nv=abs(dot(G,V)), rim=pow(1.-nv,1.6), back=pow(sat(dot(-V,uSun)*.5+.5),2.5);
  vec3 c=alb*sun*(d*mix(.55,1.,oc)+back*rim*h*1.7*smoothstep(-.75,.1,gl)+.10*smoothstep(-.5,.4,gl)*rim*h)/PI; // 逆光で縁が明るく透ける
  vec3 A=ambient(N); A=mix(A,vec3(dot(A,vec3(.2126,.7152,.0722))),.45)*vec3(1.16,1.12,1.07); c+=alb*A*mix(.42,1.,oc)*mix(vec3(1.),vec3(1.05,.99,.94),1.-oc);
  for(int i=0;i<4;i++){ vec3 l=uPt[i].xyz-p; float q=dot(l,l); l*=inversesqrt(q); c+=uPtC[i]/(q+uPt[i].w)*alb*sat((dot(N,l)+.4)/1.4)/PI; }
  return c;
}
vec3 furCol(vec4 m){ vec3 w=mix({oklch(.875,.022,82)},{oklch(.965,.012,92)},m.g); vec3 pk=mix({oklch(.66,.05,18)},{oklch(.79,.045,28)},m.g), dk=mix({oklch(.24,.018,50)},{oklch(.36,.024,55)},m.g); w=mix(w,pk,m.a); return mix(w,dk,m.b); }
`;

export function createBirds(ctx, { max = 5, count = 1, seed = 1 } = {}) {
  const PW = 8, pose = new Float32Array(PW * max * 4), tPose = new THREE.DataTexture(pose, PW, max, THREE.RGBAFormat, THREE.FloatType); tPose.minFilter = tPose.magFilter = THREE.NearestFilter;
  const tFur = furMap(), uni = { tPose: { value: tPose }, tFur: { value: tFur } }, group = new THREE.Group(); group.name = 'birds';
  const f32 = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
  // 部品
  const pm = partsMesh(), gP = new THREE.InstancedBufferGeometry(); gP.setAttribute('position', f32(pm.A, 3)); gP.setAttribute('aO', f32(pm.O, 3)); gP.setAttribute('aNA', f32(pm.NA, 3)); gP.setAttribute('aNO', f32(pm.NO, 3)); gP.setAttribute('aS', f32(pm.S, 4)); gP.setAttribute('aC', f32(pm.C, 4)); gP.setIndex(pm.I);
  gP.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(max).map((_, i) => i), 1)); gP.instanceCount = 0;
  const mP = mat({
    uniforms: uni, side: THREE.DoubleSide, alphaToCoverage: true,
    vs: POSE + PARTV + 'out vec3 vW,vN,vA; out vec4 vS; flat out vec4 vC; flat out vec4 vE; void main(){ part(vW,vN,vA); vS=aS; vC=aC; int b=int(aI+.5); vE=vec4(PS(4,b).z,PS(6,b).y,PS(6,b).w,PS(3,b).y); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }',
    fs: 'uniform sampler2D tFur; in vec3 vW,vN,vA; in vec4 vS; flat in vec4 vC,vE;' + LIT + /* glsl */ `
    void main(){
      int ty=int(vC.x+.5); vec3 V=normalize(cameraPosition-vW), N=normalize(vN); if(ty!=3&&ty!=0&&dot(N,V)<0.) N=-N; float al=1.; vec3 c;
      if(ty==0){ vec4 m=texture(tFur,vS.xy); c=furLit(furCol(m),vW,N,N,V,0.,.12); }
      else if(ty==3){ // 目：黒くつややか。光の点がかならず入る
        vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); float sx=dot(uSun,X)<0.?-1.:1.;
        vec3 A=normalize(vA), T=normalize(V+Y*.62+X*sx*.42); T=normalize(T+A*max(0.,.62-dot(T,A))*1.6); vec3 T2=normalize(V-Y*.75-X*sx*.5);
        float r=length(vS.xy), hl=smoothstep(.935,.965,dot(N,T)), h2=smoothstep(.80,.99,dot(N,T2));
        Surf s; s.alb=mix({oklch(.20,.03,45)},{oklch(.13,.02,50)},smoothstep(.2,.8,r)); s.N=N; s.rough=.16; s.f0=.045; s.ao=mix(.9,.35,smoothstep(.75,1.,r)); s.wrap=0.; s.trans=vec3(0.); s.emit=vec3(1.,.97,.90)*2.6*hl+{oklch(.52,.05,60)}*h2*.30;
        c=shade(s,vW+uSun*.07,V,N);
        // まぶた：上から閉じる／にっこりは下から上がる
        float up=vS.y+.10*vS.x*vS.x, ul=1.12-2.05*vE.x, lo=vS.y+.42*vS.x*vS.x, ll=-1.15+.55*vE.y; float w=fwidth(vS.y)+.02, lid=max(smoothstep(ul-w,ul+w,up),1.-smoothstep(ll-w,ll+w,lo)), ln=max(1.-smoothstep(.0,.16,abs(up-ul)),1.-smoothstep(.0,.16,abs(lo-ll))*1.);
        vec3 lc=furLit(mix({oklch(.80,.03,70)},{oklch(.36,.04,55)},ln*.85),vW,N,N,V,.3,.8); c=mix(c,lc,lid);
      } else {
        Surf s; s.N=N; s.ao=1.; s.wrap=.25; s.trans=vec3(0.); s.emit=vec3(0.); s.f0=.035; s.rough=.55;
        if(ty<=2){ // 羽：軸・羽枝・白いふち
          float t=vS.y, sL=vS.x, at=abs(t); float tip=ty==2?.90:.80, pr=sL>tip?sqrt(max(0.,1.-pow((sL-tip)/(1.-tip),2.))):mix(.55,1.,smoothstep(0.,.3,sL));
          float bar=sL*(ty==2?95.:46.)+at*5., jag=nz(vec3(bar*.05,t*.2,vC.y*7.)).a; pr*=1.-.10*sat(jag*2.); float w=fwidth(at)+.02; al=1.-smoothstep(pr-w,pr+w*.3,at); if(al<.08) discard;
          float fil=.5+.5*sin(bar*6.283), aa=sat(1.-fwidth(bar)*1.6); float ed=t*vC.w; // 外がわのふち
          float wh=vC.z*(ty==2?smoothstep(-.1,.35,ed*(vC.w)*1.+(vC.z>.9?.35:-.3)):smoothstep(.34,.72,at)*smoothstep(.06,.4,sL));
          if(ty==2) wh=vC.z*smoothstep(.05,.3,(vC.w>0.?t:-t)+(vC.z>.9?.15:-.35));
          vec3 dk=mix({oklch(.225,.018,55)},{oklch(.33,.028,60)},.35*vC.y+.3*fil*aa+.25*sat(jag+.4)); s.alb=mix(dk,{oklch(.90,.018,85)}*(.9+.1*fil),sat(wh)); s.alb*=1.-.35*(1.-smoothstep(.02,.07+w,at))*(1.-wh);
          s.N=normalize(N+dFdx(vW)*0.+cross(N,normalize(cross(N,vec3(0.,1.,.01))))*t*.22); s.rough=.5; s.f0=.04; s.trans=s.alb*.3; s.ao=mix(.62,1.,smoothstep(0.,.55,sL))*mix(1.,.8,smoothstep(.6,1.,at)*(1.-vE.w));
        } else if(ty<=5){ s.alb=mix({oklch(.30,.02,60)},{oklch(.22,.018,50)},vS.x); s.rough=.34; s.f0=.05; s.wrap=0.; s.ao=mix(.55,1.,smoothstep(.1,.5,vS.x)); }
        else { s.alb={oklch(.33,.032,45)}*(.85+.3*sat(nz(vW*30.).a+.5)); s.rough=.5; s.ao=mix(1.,.5,vS.z); s.wrap=0.; }
        c=shade(s,vW+uSun*.07,V,N);
      }
      oC=vec4(fogged(c,vW),al); }`,
  });
  const parts = new THREE.Mesh(gP, mP); parts.frustumCulled = false; parts.userData.sem = { instances: 'bird' }; group.add(parts);
  ctx.pipe.cast(parts, depthMat(POSE + PARTV + 'void main(){ vec3 w,n,a; part(w,n,a); if(aC.x<.5) w+=n*.007; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }', uni, THREE.DoubleSide));
  // 羽毛の殻。近い鳥ほど枚数を多く、外がわから描いて無駄な塗りを省く
  const bm = bodyMesh(14, 28), gF = new THREE.InstancedBufferGeometry(), SH = Math.floor(8.3 * max) + 15, aSh = new THREE.InstancedBufferAttribute(new Float32Array(SH * 2), 2); aSh.setUsage(THREE.DynamicDrawUsage);
  gF.setAttribute('position', f32(bm.P, 3)); gF.setAttribute('normal', f32(bm.N, 3)); gF.setAttribute('aF', f32(bm.F, 4)); gF.setAttribute('aT', f32(bm.T, 3)); gF.setAttribute('aI', aSh); gF.setIndex(bm.I); gF.instanceCount = 0;
  const mF = mat({
    uniforms: uni, alphaToCoverage: true,
    vs: POSE + /* glsl */ `in vec4 aF; in vec3 aT; in vec2 aI; out vec3 vW,vN,vP; out vec2 vU; out float vH;
    void main(){ int b=int(aI.x+.5); float h=aI.y, w=aT.z; vec4 s6=PS(6,b), s7=PS(7,b); float L=aF.w*(1.+s6.x);
      vec3 p=position+normal*L*h*.86; vec3 lay=aF.xyz*(1.-.55*s6.x)+vec3(0.,-.30,0.)+s7.xyz; lay-=normal*min(0.,dot(lay,normal))*.8; p+=lay*L*h*h*.78;
      p=headP(p,w,b); vec3 n=qr(hq(b,w),normal); vW=bodyP(p,b); vN=qr(PS(1,b),n); vP=position; vU=aT.xy; vH=h; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fs: 'uniform sampler2D tFur; in vec3 vW,vN,vP; in vec2 vU; in float vH;' + LIT + /* glsl */ `
    void main(){ vec4 m=texture(tFur,vU); vec2 fx=dFdx(vU)*1024., fy=dFdy(vU)*1024.; float fp=sqrt(max(dot(fx,fx),dot(fy,fy))), w=mix(.10,.62,sat(log2(max(fp,1.))*.36)); float al=sat((m.r-vH*.97)/w+.5); if(al<.06) discard;
      vec3 G=normalize(vN), V=normalize(cameraPosition-vW); vec4 t=nz(vP*11.); vec3 N=bump(G,t.xyz,.42); float oc=sat(.22+.78*vH/max(m.r,.35)); oc*=.86+.14*sat(m.r*1.6);
      oC=vec4(fogged(furLit(furCol(m),vW,N,G,V,vH,oc),vW),al); }`,
  });
  const fur = new THREE.Mesh(gF, mF); fur.frustumCulled = false; fur.renderOrder = 1; group.add(fur);

  // ───────── 動き ─────────
  const G = ctx.ground, R0 = rng(seed * 97 + 13), B = [], aoRow = allocRows(max); let perches = [], hintT = null, hintI = -1, now = 0;
  const gy = (x, z) => (ctx.ground || G).h(x, z), wrap = (a) => { a = (a + Math.PI) % (2 * Math.PI); return a < 0 ? a + Math.PI : a - Math.PI; };
  const spring = (o, k, to, w, z, dt) => { const v = 'v_' + k; o[v] = ((o[v] || 0) + w * w * dt * (to - o[k])) / (1 + 2 * z * w * dt + w * w * dt * dt); o[k] += o[v] * dt; }; // 陰的に解く（速いばねでも発散しない）
  const ease = (x) => x * x * (3 - 2 * x), pulse = (x, a, b) => (x < a ? smooth(0, a, x) : 1 - smooth(a, b, x)), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3();
  const FT = (() => { const t = [0]; for (let i = 0; i < 64; i++) { const x = (i + 0.5) / 64, v = Math.min(1, 0.15 + x / 0.16) * mix(1, 0.1, smooth(0.5, 1, x)); t.push(t[i] + v); } return t.map((v) => v / t[64]); })(), flyU = (x) => { const a = clamp(x, 0, 1) * 64, i = Math.min(63, a | 0); return mix(FT[i], FT[i + 1], a - i); };
  const sound = (b, name, v = 1, p = 0) => { const c = ctx.cam; if (!c) return ctx.audio?.play(name, { v, p }); V1.set(b.x, b.y + 0.1, b.z).sub(c.position); const d = V1.length(); V2.setFromMatrixColumn(c.matrixWorld, 0); ctx.audio?.play(name, { v: v * clamp(1.25 / (1 + 0.05 * d * d), 0.3, 1), p, pan: clamp((V1.dot(V2) / (d + 0.3)) * 1.2, -1, 1) }); };
  const chirp = (b) => { b.chirp = 0.34; sound(b, 'birdChirp', 1, b.i); };

  function make(i) {
    const r = rng(seed * 131 + i * 17 + 3);
    return { i, r, x: 0, y: 0, z: 0, yaw: 0, vx: 0, vy: 0, vz: 0, sx: 0, sy: 0, sz: 0, hy: 0, hp: 0, hr: 0, sq: 1, pitch: 0, roll: 0, open: 0, tp: 0, ts: 0, fluff: 0, smile: 0, beak: 0, tuck: 0, fwd: 0, flap: 0, bend: 0, twist: 0, ph: r() * 6, blinkT: r.range(0.5, 3), blink: 0, chirp: 0, size: r.range(0.94, 1.06), perch: -1, act: null, q: [], bored: 0, look: { y: 0, p: 0, r: 0, t: 0 } };
  }
  const spot = (i) => { // 止まり木（足もとの位置）。足りなければ、少しずらして並ぶ
    if (!perches.length) { const a = i * 2.4 + 0.6; return [Math.cos(a) * 0.5 * Math.sqrt(i), gy(Math.cos(a) * 0.5 * Math.sqrt(i), Math.sin(a) * 0.5 * Math.sqrt(i)), Math.sin(a) * 0.5 * Math.sqrt(i)]; }
    const p = perches[i % perches.length], k = (i / perches.length) | 0; if (!k) return [p[0], p[1] ?? gy(p[0], p[2]), p[2]]; const x = p[0] + 0.24 * Math.cos(i * 2.1), z = p[2] + 0.24 * Math.sin(i * 2.1); return [x, gy(x, z), z];
  };
  const freePerch = (b) => { const n = Math.max(perches.length, B.length), l = []; for (let i = 0; i < n; i++) if (!B.some((o) => o !== b && o.perch === i)) l.push(i); return l; };
  const camYaw = (b) => { const c = ctx.cam?.position; return c ? Math.atan2(c.x - b.x, c.z - b.z) : 0; };
  const lookAt = (b, x, y, z, rl = 0) => { const dx = x - b.x, dz = z - b.z, dy = y - b.y - 0.1; b.T.hy = clamp(wrap(Math.atan2(dx, dz) - b.yaw), -1.45, 1.45); b.T.hp = clamp(Math.atan2(dy, Math.hypot(dx, dz)) - b.pitch * 0.6, -0.9, 0.55); b.T.hr = rl; };
  const lookCam = (b, rl = 0) => { const c = ctx.cam.position; lookAt(b, c.x, c.y, c.z, rl); };
  const hop = (b, x, z, yaw, o = {}) => ({ k: 'hop', x, z, y: o.y ?? null, yaw, d: o.d ?? 0.36, H: o.H ?? 0.035 + 0.12 * Math.hypot(x - b.x, z - b.z), wing: o.wing || 0, spin: o.spin || 0 });
  const turnTo = (b, yaw) => { const n = Math.max(1, Math.ceil(Math.abs(wrap(yaw - b.yaw)) / 1.3)), y0 = b.yaw, dy = wrap(yaw - b.yaw); return Array.from({ length: n }, (_, i) => hop(b, null, null, y0 + (dy * (i + 1)) / n)); };
  const go = (b, x, y, z, yaw) => { // 近ければ跳ねて、遠ければ飛んで
    const d = Math.hypot(x - b.x, z - b.z), out = []; if (d < 0.62 && Math.abs(y - b.y) < 0.05) { const n = Math.max(1, Math.ceil(d / 0.15)), h = Math.atan2(x - b.x, z - b.z); if (d > 0.03) for (let i = 1; i <= n; i++) out.push(hop(b, mix(b.x, x, i / n), mix(b.z, z, i / n), h, { y: mix(b.y, y, i / n) })); } else out.push({ k: 'fly', x, y, z, yaw });
    if (yaw != null) out.push({ k: 'face', yaw }); return out;
  };
  const start = (b, a) => { b.act = a; a.t = 0; a.x0 = b.x; a.y0 = b.y; a.z0 = b.z; a.w0 = b.yaw; if (a.x == null) { a.x = b.x; a.z = b.z; } if (a.y == null) a.y = b.y; if (a.k === 'fly') { const L = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); a.L = L; a.d = 0.55 + L / 2.1; a.H = clamp(0.16 + 0.16 * L, 0.2, 1.0); } };
  const next = (b) => { if (b.q.length) return start(b, b.q.shift()); choose(b); };
  function choose(b) { // 放っておいても、いつも何かしている
    const r = b.r, c = r();
    if (hintI === b.i && hintT) { const s = stand4(hintT, b); b.q = [...(Math.hypot(s[0] - b.x, s[2] - b.z) > 0.03 ? go(b, s[0], s[1], s[2], s[3]) : Math.abs(wrap(s[3] - b.yaw)) > 0.12 ? [{ k: 'face', yaw: s[3] }] : []), { k: 'peck', T: hintT }]; return next(b); }
    b.bored++;
    if (b.bored > 3 && c < 0.42) { b.bored = 0; const l = freePerch(b).filter((i) => i !== b.perch); if (l.length && r() < 0.7) { b.perch = r.pick(l); const s = spot(b.perch); b.q = go(b, s[0], s[1], s[2], null); return next(b); } }
    if (c < 0.2 && Math.abs(b.y - gy(b.x, b.z)) < 0.03) { // その場のまわりを、ぴょんぴょん
      const s = spot(Math.max(0, b.perch)), a = r() * 6.28, d = r.range(0.05, 0.2), x = s[0] + Math.cos(a) * d, z = s[2] + Math.sin(a) * d; if (!B.some((o) => o !== b && Math.hypot(o.x - x, o.z - z) < 0.2) && Math.hypot(x - b.x, z - b.z) < 0.6) { b.q = go(b, x, gy(x, z), z, null); return next(b); } }
    if (c < 0.34) { b.q = turnTo(b, r() < 0.5 ? camYaw(b) + r.range(-0.7, 0.7) : b.yaw + r.range(-1.6, 1.6)); return next(b); }
    if (c < 0.42) return start(b, { k: 'shake', d: 0.85 }); if (c < 0.51) return start(b, { k: 'preen', d: r.range(1.3, 2), s: r() < 0.5 ? -1 : 1 }); if (c < 0.58) return start(b, { k: 'stretch', d: 1.3, s: r() < 0.5 ? -1 : 1 });
    if (c < 0.66 && Math.abs(b.y - gy(b.x, b.z)) < 0.03) return start(b, { k: 'forage', d: 1.1 }); if (c < 0.72) return start(b, { k: 'sing', d: 1.2 });
    start(b, { k: 'idle', d: r.range(1.2, 2.6) });
  }
  function stand4(T, b) { // つつく場所の横に立つ。カメラから横顔が見える側をえらぶ
    const R = (T.r || 0) + 0.112, c = ctx.cam.position, a0 = Math.atan2(c.x - T.x, c.z - T.z); let best = null, bs = 1e9;
    for (const da of [-1.25, 1.25, -0.8, 0.8, -1.7, 1.7]) { const a = a0 + da, x = T.x + Math.sin(a) * R, z = T.z + Math.cos(a) * R, y = gy(x, z), s = Math.hypot(x - b.x, z - b.z) * 0.25 + Math.abs(y - T.y) * 0.8 + Math.abs(Math.abs(da) - 1.1) * 0.5 + (ctx.free && !ctx.free(x, z) ? 5 : 0); if (s < bs) { bs = s; best = [x, y, z, a + Math.PI]; } } return best;
  }
  const ACT = {
    idle(b, a, dt) { const l = b.look; if ((l.t -= dt) < 0) { const r = b.r, c = r(); l.t = r.range(0.35, 1.3); l.cam = c < 0.3; l.y = r.range(-1.15, 1.15); l.p = r.range(-0.25, 0.4); l.r = c > 0.55 ? r.pick([-1, 1]) * r.range(0.25, 0.6) : r.range(-0.1, 0.1); if (r() < 0.12) chirp(b); } if (l.cam) lookCam(b, l.r); else { b.T.hy = l.y; b.T.hp = l.p; b.T.hr = l.r; } b.T.ts = 0.12; b.T.tp += 0.16 * Math.max(0, Math.sin(now * 1.7 + b.i * 2)) ** 12; },
    face(b, a) { a.d = 0; if (Math.abs(wrap(a.yaw - b.yaw)) > 0.12) b.q.unshift(...turnTo(b, a.yaw)); },
    hop(b, a) { // しゃがむ → のびて跳ぶ → つぶれて着く
      const u = a.t / a.d, c = 0.2, e = 0.86; if (u < c) { b.T.sq = 0.82; b.T.pitch = -0.1; } else if (u < e) { const v = (u - c) / (e - c); b.x = mix(a.x0, a.x, v); b.z = mix(a.z0, a.z, v); b.y = mix(a.y0, a.y, v) + a.H * 4 * v * (1 - v); b.yaw = a.w0 + (wrap(a.yaw - a.w0) + a.spin) * ease(v); b.T.sq = 1.09; b.T.pitch = 0.16 * (1 - 2 * v); b.T.open = a.wing; b.T.tuck = 0.35 * 4 * v * (1 - v); b.flapA = a.wing * 0.7; b.air = 1; b.T.tp += 0.25 * v; b.T.ts = 0.35; }
      else { if (!a.down) { a.down = 1; b.v_sq = -2.6; b.x = a.x; b.y = a.y; b.z = a.z; b.yaw = a.w0 + wrap(a.yaw - a.w0) + a.spin; } b.T.sq = 0.95; }
      b.T.hy = b.look.y * 0.3; b.T.hp = 0.05;
    },
    fly(b, a, dt) { // 弧を描いて飛ぶ。着く前に体を起こし、翼と尾を広げて減速
      const u = a.t / a.d, pre = 0.14 / a.d; if (u < pre) { b.T.sq = 0.78; b.T.pitch = 0.25; b.T.hp = 0.2; b.T.hy = clamp(wrap(Math.atan2(a.x - b.x, a.z - b.z) - b.yaw), -1, 1); return; }
      const x = (u - pre) / (1 - pre), s = flyU(x), P = (s, k) => { const i = 1 - s, up = k === 'y', p0 = a[k + '0'], p3 = a[k], dv = p3 - p0, p1 = p0 + dv * 0.3 + (up ? a.H * 1.15 : 0), p2 = p3 - dv * 0.22 + (up ? a.H * 0.75 + 0.05 : 0); return i * i * i * p0 + 3 * i * i * s * p1 + 3 * i * s * s * p2 + s * s * s * p3; };
      const s2 = Math.min(1, s + 0.02), side = Math.sin(s * Math.PI) * 0.1 * a.L * (b.i % 2 ? 1 : -1), hx = a.x - a.x0, hz = a.z - a.z0, hl = Math.hypot(hx, hz) || 1, bob = 0.03 * Math.sin(b.ph) * smooth(0, 0.1, x) * smooth(1, 0.85, x);
      const X = (q, w) => P(q, 'x') + (-hz / hl) * w, Z = (q, w) => P(q, 'z') + (hx / hl) * w; b.x = X(s, side); b.y = P(s, 'y') + bob * -0.35; b.z = Z(s, side);
      const w2 = Math.sin(s2 * Math.PI) * 0.1 * a.L * (b.i % 2 ? 1 : -1), dir = s > 0.975 ? b.yaw : Math.atan2(X(s2, w2) - b.x, Z(s2, w2) - b.z), aim = a.yaw != null && x > 0.8 ? a.yaw : dir, dy = wrap(aim - b.yaw), st = clamp(dy * (hl < 0.05 ? 0 : 9) * dt, -7 * dt, 7 * dt); b.yaw += st;
      const land = smooth(0.7, 0.93, x), off = 1 - smooth(0.05, 0.3, x); b.T.pitch = 0.1 + 0.62 * land + 0.5 * off; b.T.roll = clamp(-dy * 0.7, -0.6, 0.6); b.T.open = 1; b.T.tuck = smooth(0, 0.12, x) * (1 - smooth(0.8, 0.95, x)); b.flapA = 0.62 + 0.38 * Math.max(off, land); b.flapF = mix(8.5, 11.5, Math.max(off, land)); b.T.ts = 0.35 + 0.65 * land; b.T.tp = 0.1 - 0.55 * land; b.T.hp = -0.1 - b.pitch * 0.75; b.T.hy = clamp(dy, -0.5, 0.5); b.T.sq = 1.02; b.air = 1; b.T.fluff = -0.12; b.fastPitch = 1;
      if (u >= 1) { b.x = a.x; b.y = a.y; b.z = a.z; b.v_sq = -3.4; b.air = 0; }
    },
    peck(b, a) { // コツコツコツ、「ここだよ」とこちらを見る
      a.d = 1.95; const T = a.T; if (T !== hintT || hintI !== b.i) { a.d = 0; return; } const t = a.t, up = clamp(Math.atan2(T.y - (b.y + 0.095), 0.1), -1.05, 0.5), hits = [0.26, 0.5, 0.74]; let k = 0;
      for (let i = 0; i < 3; i++) { const e = t - hits[i]; if (e > -0.13 && e < 0.13) k = e < -0.05 ? -0.32 * smooth(-0.13, -0.05, e) : e < 0 ? mix(-0.32, 1, smooth(-0.05, 0, e)) : 1 - smooth(0, 0.13, e); if (e >= 0 && !(a.n > i)) { a.n = i + 1; sound(b, 'birdPeck', 0.8 + 0.2 * (i === 2), i); } }
      if (t < 0.95) { b.snap = 1; b.T.pitch = up * 0.5 - 0.18 * k; b.T.hp = up * 0.45 - 0.28 * k; b.T.hy = 0; b.T.fwd = 0.012 + 0.03 * k; b.T.tp += 0.22 * k; b.T.sq = 1 - 0.03 * k; } else { lookCam(b, 0.42 * (b.i % 2 ? 1 : -1) * smooth(1.05, 1.3, t)); b.T.smile = 0.25; if (t > 1.25 && !a.c) { a.c = 1; if (b.r() < 0.45) chirp(b); } }
    },
    joy(b, a) { // 見上げて、小さく跳ねて、羽をふるわせる
      const T = a.P, n = a.t / 0.3, i = Math.floor(n), v = n - i, on = a.t < a.d - 0.35 && i % 3 !== 2; b.y = a.y0; if (on) { if (v > 0.25) { const h = (v - 0.25) / 0.75; b.y = a.y0 + 0.034 * 4 * h * (1 - h); b.T.sq = 1.07; b.air = 1; a.w = 1; } else { b.T.sq = 0.86; if (a.w) { a.w = 0; b.v_sq = -1.8; } } }
      if (T) lookAt(b, T.x, T.y, T.z, 0.18 * Math.sin(a.t * 5)); else { b.T.hp = 0.5; b.T.hy = 0.35 * Math.sin(a.t * 3.1); b.T.hr = 0.25 * Math.sin(a.t * 5); } b.T.open = 0.3; b.flapA = 0.24; b.flapF = 19; b.T.fluff = 0.22; b.T.smile = 0.85; b.T.ts = 0.4; b.T.pitch = 0.16; if (i % 3 === 0 && a.c !== i) { a.c = i; if (i === 0 || b.r() < 0.6) chirp(b); }
    },
    tilt(b, a) { lookCam(b, a.s * 0.62 * smooth(0, 0.12, a.t)); b.T.smile = 0.3; if (!a.c) { a.c = 1; chirp(b); } },
    see(b, a) { lookAt(b, a.P[0], b.y + 0.06, a.P[1], 0.4 * Math.sin(Math.min(1, a.t / 0.3) * 1.57) * (a.t % 1.3 < 0.65 ? 1 : -1)); b.T.pitch = -0.08; b.T.smile = 0.2; b.T.fluff = 0.08; },
    shake(b, a) { const k = pulse(a.t / a.d, 0.25, 1); b.T.fluff = 0.75 * k; b.shiver = 0.16 * k; b.T.open = 0.12 * k; b.T.ts = 0.4 * k; b.T.smile = 0.3; },
    preen(b, a) { const k = smooth(0, 0.2, a.t) * smooth(a.d, a.d - 0.2, a.t); b.T.hy = a.s * 1.42 * k; b.T.hp = (-0.42 + 0.14 * Math.sin(a.t * 17)) * k; b.T.hr = a.s * -0.35 * k; b.T.fluff = 0.22 * k; b.T.open = 0.07 * k; b.T.blink = 0.35 * k; },
    stretch(b, a) { const k = smooth(0, 0.35, a.t) * smooth(a.d, a.d - 0.35, a.t); b.T.open = 0.62 * k; b.T.pitch = -0.22 * k; b.T.ts = 0.8 * k; b.T.tp += 0.3 * k; b.T.hp = 0.25 * k; b.T.sq = 1 + 0.06 * k; b.T.lift = 0.45 * k; },
    forage(b, a) { const e = [0.3, 0.62]; let k = 0; for (const h of e) k = Math.max(k, pulse(a.t - h + 0.12, 0.12, 0.26)); b.snap = 1; b.T.pitch = -0.75 * k; b.T.hp = -0.65 * k; b.T.fwd = 0.012 * k; b.T.tp += 0.4 * k; if (!k) { b.T.hy = 0.5 * Math.sin(a.t * 2.2); b.T.hr = 0.3; } },
    sing(b, a) { b.T.hp = 0.38; b.T.fluff = 0.12; b.T.pitch = 0.1; if (!a.c || (a.c < 2 && a.t > 0.55)) { a.c = (a.c || 0) + 1; chirp(b); } },
  };

  function step(dt) {
    now += dt;
    for (const b of B) {
      const T = (b.T = { hy: 0, hp: 0.02, hr: 0, sq: 1, pitch: 0.06, roll: 0, open: 0, tp: -0.12, ts: 0.05, fluff: 0, smile: 0, tuck: 0, fwd: 0, blink: 0, lift: 0 }); b.air = 0; b.flapA = 0; b.flapF = 9; b.shiver = 0; b.snap = 0; b.fastPitch = 0; const ox = b.x, oy = b.y, oz = b.z;
      if (!b.act) next(b); const a = b.act; a.t += dt; ACT[a.k](b, a, dt); if (a.t >= a.d) { b.act = null; if (a.k === 'joy') b.y = a.y0; }
      if ((b.blinkT -= dt) < 0) { b.blinkA = 0.17; b.blinkT = b.r() < 0.18 ? 0.28 : b.r.range(1.4, 4.2); } b.blinkA = Math.max(0, (b.blinkA || 0) - dt); b.blink = Math.max(T.blink, b.blinkA > 0 ? Math.sin((b.blinkA / 0.17) * Math.PI) ** 0.7 : 0);
      if (b.chirp > 0) b.chirp -= dt; b.beak = b.chirp > 0 ? Math.abs(Math.sin(b.chirp * 27)) * smooth(0, 0.06, b.chirp) : 0;
      // 小鳥の首は「さっ」と動いて「ぴたっ」と止まる
      const hw = b.snap ? 55 : 24; spring(b, 'hy', T.hy, hw, 0.86, dt); spring(b, 'hp', T.hp, hw, 0.86, dt); spring(b, 'hr', T.hr, b.snap ? 40 : 20, 0.8, dt); spring(b, 'sq', T.sq, 30, 0.42, dt); b.sq = clamp(b.sq, 0.66, 1.25); spring(b, 'pitch', T.pitch, b.snap ? 60 : b.fastPitch ? 13 : 16, 0.9, dt); spring(b, 'roll', T.roll, 9, 0.9, dt); spring(b, 'fwd', T.fwd, b.snap ? 62 : 16, 0.95, dt);
      for (const [k, w] of [['open', 17], ['tp', 13], ['ts', 12], ['fluff', 14], ['smile', 14], ['tuck', 16]]) spring(b, k, T[k], w, 0.9, dt); b.open = clamp(b.open, 0, 1);
      b.ph += dt * 6.283185 * b.flapF; const A = b.flapA; b.flap = 0.16 + T.lift + A * 0.95 * Math.sin(b.ph); b.bend = -A * 0.42 * Math.cos(b.ph) - 0.02; b.twist = A * 0.42 * Math.cos(b.ph); b.op2 = clamp(b.open * (A > 0.3 ? 0.9 + 0.1 * Math.cos(b.ph) : 1), 0, 1);
      const iv = 1 / Math.max(dt, 1e-4); b.vx = (b.x - ox) * iv; b.vy = (b.y - oy) * iv; b.vz = (b.z - oz) * iv; const kk = 1 - Math.exp(-dt * 9); b.sx += (b.vx - b.sx) * kk; b.sy += (b.vy - b.sy) * kk; b.sz += (b.vz - b.sz) * kk;
    }
  }
  function write() {
    const br = (b) => Math.sin(now * 6.4 + b.i * 1.7), c = ctx.cam?.position, ord = [];
    for (const b of B) {
      const o = b.i * PW * 4, s = b.size, bre = br(b), yaw = b.yaw + (b.shiver || 0) * 0.8 * Math.sin(now * 62), rol = b.roll + (b.shiver || 0) * Math.sin(now * 74 + 1);
      Q.setFromEuler(E.set(-b.pitch, yaw, rol)); const h = 0.0805 * b.sq + (b.tuck > 0.5 ? 0 : 0.0), fx = Math.sin(b.yaw) * b.fwd, fz = Math.cos(b.yaw) * b.fwd;
      pose.set([b.x + fx * s, b.y + h * s, b.z + fz * s, s, Q.x, Q.y, Q.z, Q.w], o); Q2.copy(Q).invert(); Q.setFromEuler(E.set(-b.hp, b.hy, b.hr)); pose.set([Q.x, Q.y, Q.z, Q.w], o + 8);
      pose.set([b.sq * (1 + 0.012 * bre), b.op2 || 0, b.flap, b.bend, b.tp, clamp(b.ts, 0, 1), b.blink, clamp(b.tuck, 0, 1), b.x, b.y, b.z, b.yaw, b.fluff + 0.05 * bre, clamp(b.smile, 0, 1), b.beak, b.i * 0.37], o + 12);
      V1.set(-(b.vx * 0.16 + (b.vx - b.sx) * 0.4), -(b.vy * 0.16 + (b.vy - b.sy) * 0.5), -(b.vz * 0.16 + (b.vz - b.sz) * 0.4)); V1.x += 0.05 * Math.sin(now * 1.9 + b.x * 3); V1.clampLength(0, 0.85).applyQuaternion(Q2); pose.set([V1.x, V1.y, V1.z, b.twist], o + 28);
      if (aoRow >= 0) { const q = (aoRow + b.i) * 16; xfData[q] = b.x; xfData[q + 1] = b.y; xfData[q + 2] = b.z; xfData[q + 3] = 1; xfData[q + 12] = Math.max(0, b.y - gy(b.x, b.z)) + 0.006; xfData[q + 13] = 0.062 * s; xfData[q + 14] = 0.95; }
      ord.push([c ? Math.hypot(b.x - c.x, b.y - c.y, b.z - c.z) : 1, b.i]);
    }
    if (aoRow >= 0) for (let i = B.length; i < max; i++) xfData.fill(0, (aoRow + i) * 16, (aoRow + i + 1) * 16);
    tPose.needsUpdate = true; ord.sort((a, b) => a[0] - b[0]);
    let n = 0; ord.forEach(([d, i], k) => { const left = SH - n - (ord.length - 1 - k) * 5, m = Math.min(left, d < 1 ? 16 : d < 1.8 ? 13 : d < 3.2 ? 10 : d < 6 ? 7 : 5); for (let j = m; j > 0; j--) aSh.array.set([i, (j / m) ** 0.92], n++ * 2); });
    aSh.needsUpdate = true; gF.instanceCount = n; gP.instanceCount = B.length; group.visible = B.length > 0;
  }
  function setCount(n) {
    n = clamp(Math.round(n), 0, max); while (B.length > n) { const b = B.pop(); if (hintI === b.i) hintI = -1; }
    while (B.length < n) { const b = make(B.length), first = now === 0; b.perch = freePerch(b)[0] ?? B.length; const s = spot(b.perch); B.push(b);
      if (first) { b.x = s[0]; b.y = s[1]; b.z = s[2]; b.yaw = camYaw(b) + b.r.range(-0.8, 0.8); } else { const a = camYaw({ x: s[0], z: s[2] }) + Math.PI + b.r.range(-0.7, 0.7); b.x = s[0] + Math.sin(a) * 5; b.z = s[2] + Math.cos(a) * 5; b.y = Math.max(s[1], gy(b.x, b.z)) + 2.4; b.yaw = a + Math.PI; b.open = 1; b.q = [{ k: 'fly', x: s[0], y: s[1], z: s[2] }, { k: 'face', yaw: a + Math.PI }, { k: 'joy', d: 1.3 }]; } }
  }
  let placed = false;
  function setPerches(l, { snap = !placed } = {}) {
    perches = l.map((p) => (Array.isArray(p) ? p : [p.x, p.y, p.z])); placed = true;
    for (const b of B) { b.perch = b.i; const s = spot(b.i); if (snap) { b.x = s[0]; b.y = s[1]; b.z = s[2]; b.yaw = camYaw(b) + b.r.range(-0.8, 0.8); b.act = null; b.q = []; b.sx = b.sy = b.sz = b.vx = b.vy = b.vz = 0; } else if (Math.hypot(s[0] - b.x, s[2] - b.z) > 0.3 && hintI !== b.i && b.act?.k !== 'fly') { b.q = go(b, ...s, null); } }
  }
  const settle = (b) => { if (b.act && (b.act.k === 'hop' || b.act.k === 'joy')) { b.y = b.act.k === 'joy' ? b.act.y0 : b.act.t / b.act.d > 0.2 ? b.act.y : b.y; } }; // 跳ねている途中で別の動きへ移っても、宙に残らない
  function hint(T) {
    if (!T) { if (hintT) { const b = B[hintI]; hintT = null; hintI = -1; if (b) { b.bored = 9; b.q = []; if (b.act?.k === 'peck') b.act = null; } } return; }
    if (hintT && Math.hypot(hintT.x - T.x, hintT.y - T.y, hintT.z - T.z) < 0.05) return; hintT = { x: T.x, y: T.y, z: T.z, r: T.r || 0 }; if (!B.length) return;
    if (hintI < 0 || !B[hintI]) hintI = B.reduce((m, b) => (Math.hypot(b.x - T.x, b.z - T.z) < Math.hypot(m.x - T.x, m.z - T.z) ? b : m)).i; const b = B[hintI]; b.q = []; if (b.act && !['fly', 'hop'].includes(b.act.k)) b.act = null;
  }
  const cheer = (P) => B.forEach((b, i) => { if (b.act?.k === 'fly') { b.q.push({ k: 'joy', d: 2, P }); return; } settle(b); b.q = [{ k: 'idle', d: 0.04 + 0.11 * i }, { k: 'joy', d: 2.1, P }]; b.act = null; });
  function startle(x, z) { // こわがらない。ふわっと一歩よけて、すぐ見に戻る
    for (const b of B) {
      const dx = b.x - x, dz = b.z - z, d = Math.hypot(dx, dz); if (d > 1.7 || b.act?.k === 'fly') continue; settle(b); const a = d > 0.02 ? Math.atan2(dx, dz) : camYaw(b), up = b.y - gy(b.x, b.z) > 0.06 && d < 0.9, m = up ? Math.max(0.75, 1 - d) : 0.26, X = b.x + Math.sin(a) * m, Z = b.z + Math.cos(a) * m, back = a + Math.PI, near = clamp(d - 0.45, 0, 0.18) + 0.1;
      b.q = [up ? { k: 'fly', x: X, y: gy(X, Z), z: Z } : hop(b, X, Z, b.yaw + clamp(wrap(back - b.yaw), -1.2, 1.2), { y: gy(X, Z), d: 0.62, H: 0.1, wing: 0.75 }), { k: 'face', yaw: back }, { k: 'see', d: 1.25, P: [x, z] }]; const e = [X - Math.sin(a) * near, Z - Math.cos(a) * near]; b.q.push(hop(b, e[0], e[1], back, { y: gy(...e) }), { k: 'see', d: 0.9, P: [x, z] }); b.act = null;
    }
  }
  function poke(i) { const b = B[i]; if (!b || b.act?.k === 'fly') return; settle(b); b.act = null; const s = b.r() < 0.5 ? -1 : 1; b.q = [{ k: 'tilt', d: 0.62, s }, hop(b, null, null, b.yaw, { d: 0.5, H: 0.06, wing: 0.4, spin: s * 6.283185 }), { k: 'shake', d: 0.7 }, { k: 'tilt', d: 0.5, s: -s, c: 1 }]; }
  const S1 = new THREE.Sphere(), H1 = new THREE.Vector3();
  function pickAt(ray) { let k = -1, m = 1e9; for (const b of B) { S1.center.set(b.x, b.y + 0.085, b.z); const c = ray.origin.distanceTo(S1.center); S1.radius = Math.max(0.11, c * 0.034); if (ray.intersectSphere(S1, H1)) { const d = ray.origin.distanceTo(H1); if (d < m) { m = d; k = b.i; } } } return k; }

  setCount(count);
  write();
  return {
    group, setCount, setPerches, hint, cheer, startle, pickAt, poke, list: B,
    update(dt) { let n = 0; dt = Math.min(dt, 0.5); while (dt > 1e-5 && n++ < 40) { const h = Math.min(dt, 1 / 60); step(h); dt -= h; } write(); },
    semantics: () => B.map((b) => ({ id: `bird-${b.i}`, type: 'bird', position: [b.x, b.y, b.z], bounds: [[b.x - 0.16, b.y - 0.01, b.z - 0.16], [b.x + 0.16, b.y + 0.2, b.z + 0.16]], movable: true, interact: 'tap', collision: 'none' })),
    stats: () => ({ parts: (gP.index.count / 3) * gP.instanceCount, fur: (gF.index.count / 3) * gF.instanceCount, shells: gF.instanceCount, max: ((gP.index.count * 2) / 3) * max + (gF.index.count / 3) * SH }),
    dispose() { ctx.pipe.uncast(parts); releaseRows(aoRow, max); gP.dispose(); gF.dispose(); mP.dispose(); mF.dispose(); tFur.dispose(); tPose.dispose(); group.removeFromParent(); },
  };
}
