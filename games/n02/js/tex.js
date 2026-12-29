"use strict";
/* ============================================================ テクスチャ（すべて起動時に描く） */
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function canvasTex(c, { srgb = true, repeat = false, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = aniso;
  return t;
}
/* 周期つき値ノイズ */
function periodicNoise(size, period, seed) {
  const r = mulberry(seed), g = new Float32Array(period * period); for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = x / size * period, fy = y / size * period, ix = fx | 0, iy = fy | 0;
    let tx = fx - ix, ty = fy - iy; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
    const jx = (ix + 1) % period, jy = (iy + 1) % period;
    out[y * size + x] = lerp(lerp(g[iy * period + ix], g[iy * period + jx], tx), lerp(g[jy * period + ix], g[jy * period + jx], tx), ty);
  }
  return out;
}
function fbmField(size, base, oct, seed) {
  const o = new Float32Array(size * size); let a = .5, s = 0;
  for (let k = 0; k < oct; k++) { const n = periodicNoise(size, base << k, seed + k * 17); for (let i = 0; i < o.length; i++) o[i] += n[i] * a; s += a; a *= .5; }
  for (let i = 0; i < o.length; i++) o[i] /= s; return o;
}
function texFromFields(size, r, g, b, a) {
  const d = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) { d[i * 4] = r[i] * 255; d[i * 4 + 1] = g[i] * 255; d[i * 4 + 2] = b[i] * 255; d[i * 4 + 3] = a ? a[i] * 255 : 255; }
  const t = new THREE.DataTexture(d, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/* 高さ場 → 法線マップ */
function normalFromHeight(h, size, k) {
  const X = new Float32Array(size * size), Y = X.slice(), Z = X.slice();
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x, dx = h[y * size + (x + 1) % size] - h[y * size + (x + size - 1) % size], dy = h[((y + 1) % size) * size + x] - h[((y + size - 1) % size) * size + x];
    const nx = -dx * k, ny = -dy * k, l = 1 / Math.hypot(nx, ny, 1); X[i] = nx * l * .5 + .5; Y[i] = ny * l * .5 + .5; Z[i] = l * .5 + .5;
  }
  return texFromFields(size, X, Y, Z);
}
const TEX = {};
function buildTextures() {
  U.uNoise.value = TEX.noise = texFromFields(256, fbmField(256, 4, 5, 1), fbmField(256, 8, 4, 50), fbmField(256, 16, 3, 90), fbmField(256, 32, 2, 130));
  /* 水底にゆれる光の網：周期をそろえた反復サイン */
  { const S = 256, d = new Uint8Array(S * S * 4);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const px = x / S * TAU - 250, py = y / S * TAU - 250; let ix = px, iy = py, c = 1; const inten = .005;
      for (let n = 0; n < 5; n++) { const t = 23.3 * (1 - 3.5 / (n + 1)); const nx = px + Math.cos(t - ix) + Math.sin(t + iy), ny = py + Math.sin(t - iy) + Math.cos(t + ix); ix = nx; iy = ny; c += 1 / Math.hypot(px / (Math.sin(ix + t) / inten), py / (Math.cos(iy + t) / inten)); }
      c = 1.17 - Math.pow(c / 5, 1.4); const v = sat(Math.pow(Math.abs(c), 8)); const i = (y * S + x) * 4; d[i] = d[i + 1] = d[i + 2] = v * 255; d[i + 3] = 255;
    }
    const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; U.uCaus.value = TEX.caus = t; }
  /* うろこの法線 */
  { const S = 256, n = 8, h = new Float32Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const cs = S / n; let best = 0;
      for (let r = -1; r <= 1; r++) for (let q = -1; q <= 2; q++) {
        const cy = Math.floor(y / cs * 2) + r, off = (((cy % 2) + 2) % 2) * .5, cx = Math.floor(x / cs - off) + q;
        const dx = x / cs - (cx + off + .15), dy = y / cs - (cy + .5) / 2; const d = Math.hypot(dx * .92, dy * 1.25);
        if (d < .62) best = Math.max(best, (1 - Math.pow(d / .62, 3)) * .5 + .5 - dx * .55);
      }
      h[y * S + x] = best;
    }
    TEX.scaleN = normalFromHeight(h, S, 2.6); }
  TEX.grainN = normalFromHeight(fbmField(256, 16, 4, 300), 256, 5);
  /* ひれ：すじと、ふちの透け（R=明るさ A=不透明度） */
  { const S = 256, [c, g] = mkCanvas(S, S), im = g.createImageData(S, S), r = mulberry(5), rays = [];
    for (let i = 0; i < 15; i++) rays.push((i + .5) / 15 + (r() - .5) * .02);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S, v = 1 - y / S; let m = 1; for (const q of rays) m = Math.min(m, Math.abs(u - q) * 15);
      const ray = Math.pow(1 - sat(m * 1.5), 1.6), scall = .955 + .035 * Math.cos(u * 15 * TAU), edge = 1 - smooth(scall - .03, scall, v);
      const side = smooth(0, .012, u) * smooth(0, .012, 1 - u);
      const a = (lerp(.80, .52, v) + ray * .34) * edge * side, L = .84 + ray * .16 - (1 - ray) * v * .06, i = (y * S + x) * 4;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = L * 255; im.data[i + 3] = sat(a) * 255;
    }
    g.putImageData(im, 0, 0); TEX.fin = canvasTex(c, { srgb: false }); TEX.fin.premultiplyAlpha = false; }
}
/* ============================================================ マンタの形（床のモザイクと、天井を泳ぐ本物が同じ形）
   x: 羽の先から先 -1..1、f: 前が + */
const M_LE = curveFn([[0, .345], [.09, .35], [.16, .335], [.32, .285], [.5, .20], [.68, .075], [.84, -.085], [1, -.33]]), M_TE = curveFn([[0, -.44], [.07, -.42], [.16, -.305], [.34, -.215], [.55, -.19], [.76, -.225], [.90, -.285], [1, -.345]]);
const MOS = { W: 768, H: 440, x0: -1.10, f0: -.63, sx: 2.20 / 768, id: null };
const inManta = (x, f) => { const s = Math.abs(x); if (s < 1 && f < M_LE(s) && f > M_TE(s)) return true; const e = (s - .135 - (f - .42) * .10) / .052, g = (f - .425) / .135; return e * e + g * g < 1; };
function buildMosaic(counts) {
  const { W, H, x0, f0, sx } = MOS, N = counts.reduce((a, b) => a + b, 0), half = N / 2, r = mulberry(41);
  /* 半身に石の中心をならべ、重心へ寄せて大きさをそろえる → 左右対称に写す */
  const pts = []; for (let y = 0; y < 150; y++) for (let x = 0; x < 260; x++) { const px = (x + .5) / 260, f = f0 + (y + .5) / 150 * 1.26; if (inManta(px, f)) pts.push([px, f]); }
  let S = []; while (S.length < half) { const p = pts[Math.floor(r() * pts.length)]; if (S.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > .07)) S.push([p[0] + .02, p[1]]); }
  for (let it = 0; it < 26; it++) { const a = S.map(() => [0, 0, 0]); for (const p of pts) { let b = 0, bd = 9; for (let i = 0; i < half; i++) { const d = (S[i][0] - p[0]) ** 2 + (S[i][1] - p[1]) ** 2; if (d < bd) { bd = d; b = i; } } a[b][0] += p[0]; a[b][1] += p[1]; a[b][2]++; } S = S.map((s, i) => a[i][2] ? [a[i][0] / a[i][2], a[i][1] / a[i][2]] : s); }
  const all = [...S, ...S.map(s => [-s[0], s[1]])].sort((a, b) => a[0] - b[0]); MOS.seeds = all;
  /* 石の番号・目地までの距離・ふちまでの距離 */
  const mask = new Uint8Array(W * H), ds = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; mask[i] = inManta(x0 + (x + .5) * sx, f0 + (y + .5) * sx) ? 1 : 0; ds[i] = mask[i] ? 1e4 : 0; }
  const rel = (i, j, w) => { if (ds[j] + w < ds[i]) ds[i] = ds[j] + w; };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; rel(i, i - 1, 1); rel(i, i - W, 1); rel(i, i - W - 1, 1.414); rel(i, i - W + 1, 1.414); }
  for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; rel(i, i + 1, 1); rel(i, i + W, 1); rel(i, i + W + 1, 1.414); rel(i, i + W - 1, 1.414); }
  /* 外側の距離（金のふちどり用） */
  const dOut = new Float32Array(W * H); for (let i = 0; i < dOut.length; i++) dOut[i] = mask[i] ? 0 : 60; const rel2 = (i, j, w) => { if (dOut[j] + w < dOut[i]) dOut[i] = dOut[j] + w; };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; rel2(i, i - 1, 1); rel2(i, i - W, 1); rel2(i, i - W - 1, 1.414); rel2(i, i - W + 1, 1.414); }
  for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; rel2(i, i + 1, 1); rel2(i, i + W, 1); rel2(i, i + W + 1, 1.414); rel2(i, i + W - 1, 1.414); }
  const d = new Uint8Array(W * H * 4); MOS.id = new Uint8Array(W * H).fill(255);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, j = i * 4; let e = 0, b = 0;
    if (mask[i]) { const px = x0 + (x + .5) * sx, f = f0 + (y + .5) * sx; let d1 = 9, d2 = 9, b2 = 0; for (let k = 0; k < N; k++) { const q = Math.hypot(all[k][0] - px, all[k][1] - f); if (q < d1) { d2 = d1; b2 = b; d1 = q; b = k; } else if (q < d2) { d2 = q; b2 = k; } } const sep = Math.hypot(all[b][0] - all[b2][0], all[b][1] - all[b2][1]); e = Math.min((d2 * d2 - d1 * d1) / (2 * sep) / sx, ds[i]); MOS.id[i] = b; }
    d[j] = b; d[j + 1] = Math.min(255, e * 6); d[j + 2] = Math.min(255, mask[i] ? 128 + ds[i] * 4 : 128 - dOut[i] * 4 < 0 ? 0 : 128 - dOut[i] * 4); d[j + 3] = 255; }
  const t = TEX.mosId = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.UnsignedByteType); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
}
