'use strict';
// 共通の道具（数学・乱数・ノイズ・キャンバス）
window.G = window.G || {};
(function (G) {
  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.smooth = (t) => { t = G.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  G.easeOut = (t) => 1 - Math.pow(1 - G.clamp(t, 0, 1), 3);
  G.damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

  G.rng = function (seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // 重い下ごしらえ（テクスチャ作りなど）を少しずつ進める仕事の列。
  // 1フレームに使ってよい時間だけ進めて、カクつきを出さない。
  G.jobs = [];
  G.runJobs = function (budgetMs) {
    if (!G.jobs.length) return;
    const t0 = performance.now();
    while (G.jobs.length && performance.now() - t0 < budgetMs) {
      const j = G.jobs[0];
      if (j.next().done) G.jobs.shift();
    }
  };

  G.canvas = function (w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  };

  // 周期つきの値ノイズ（タイルできる）
  G.Noise = function (seed) {
    const r = G.rng(seed);
    const perm = new Uint8Array(512);
    const vals = new Float32Array(256);
    for (let i = 0; i < 256; i++) { vals[i] = r(); perm[i] = i; }
    for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
    const v = (ix, iy) => vals[perm[(ix & 255) + perm[iy & 255]]];
    const noise = function (x, y, px, py) {
      px = px || 256; py = py || 256;
      const x0 = Math.floor(x), y0 = Math.floor(y);
      const fx = x - x0, fy = y - y0;
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const xa = ((x0 % px) + px) % px, xb = (((x0 + 1) % px) + px) % px;
      const ya = ((y0 % py) + py) % py, yb = (((y0 + 1) % py) + py) % py;
      const a = v(xa, ya), b = v(xb, ya), c = v(xa, yb), d = v(xb, yb);
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };
    noise.fbm = function (x, y, oct, px, py) {
      let s = 0, amp = 0.5, tot = 0, f = 1;
      for (let o = 0; o < oct; o++) {
        s += amp * noise(x * f, y * f, (px || 256) * f, (py || 256) * f);
        tot += amp; amp *= 0.5; f *= 2;
      }
      return s / tot;
    };
    return noise;
  };

  G.rgb = (c, k) => {
    k = k === undefined ? 1 : k;
    return 'rgb(' + Math.round(G.clamp(c[0] * k, 0, 255)) + ',' + Math.round(G.clamp(c[1] * k, 0, 255)) + ',' + Math.round(G.clamp(c[2] * k, 0, 255)) + ')';
  };
  G.rgba = (c, a, k) => {
    k = k === undefined ? 1 : k;
    return 'rgba(' + Math.round(G.clamp(c[0] * k, 0, 255)) + ',' + Math.round(G.clamp(c[1] * k, 0, 255)) + ',' + Math.round(G.clamp(c[2] * k, 0, 255)) + ',' + a.toFixed(3) + ')';
  };
  G.mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  G.hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  // 角の丸い四角
  G.rrect = function (ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  // ぼかし（縮小→拡大の繰り返し。ctx.filter を使わない）
  G.blurCanvas = function (src, passes, factor) {
    factor = factor || 0.5;
    let cur = src;
    const w = src.width, h = src.height;
    for (let i = 0; i < passes; i++) {
      const sw = Math.max(2, Math.round(cur.width * factor)), sh = Math.max(2, Math.round(cur.height * factor));
      const s = G.canvas(sw, sh);
      const sc = s.getContext('2d');
      sc.imageSmoothingQuality = 'high';
      sc.drawImage(cur, 0, 0, sw, sh);
      cur = s;
    }
    const out = G.canvas(w, h);
    const oc = out.getContext('2d');
    oc.imageSmoothingQuality = 'high';
    oc.drawImage(cur, 0, 0, w, h);
    return out;
  };
})(window.G);
