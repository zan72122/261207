/* x13 ポンプでポン — 共通ユーティリティ（カメラ・波・さざ波） */
(function () {
  'use strict';
  const X = (window.X13 = window.X13 || {});

  X.TAU = Math.PI * 2;
  X.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  X.lerp = (a, b, t) => a + (b - a) * t;
  X.smooth = (t) => {
    t = X.clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  };
  X.easeOut = (t) => 1 - Math.pow(1 - X.clamp(t, 0, 1), 3);
  X.easeIn = (t) => Math.pow(X.clamp(t, 0, 1), 2);
  X.easeInOut = (t) => {
    t = X.clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  X.rand = (a, b) => a + Math.random() * (b - a);
  X.pick = (arr) => arr[(Math.random() * arr.length) | 0];
  X.mulberry = function (seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* ---------------- カメラ（下向きに傾けたピンホール） ----------------
     世界座標: x=右, y=奥（カメラの足元から前方への距離）, z=上（水面が 0） */
  const cam = (X.cam = { Hc: 1.3, beta: 0.35, cb: 1, sb: 0, f: 600, cx: 0, cy: 0, W: 1, H: 1 });
  X.setCam = function (o) {
    Object.assign(cam, o);
    cam.cb = Math.cos(cam.beta);
    cam.sb = Math.sin(cam.beta);
  };
  X.project = function (x, y, z, out) {
    const dz = cam.Hc - z;
    const F = y * cam.cb + dz * cam.sb;
    const V = dz * cam.cb - y * cam.sb;
    out = out || {};
    out.x = cam.cx + (cam.f * x) / F;
    out.y = cam.cy + (cam.f * V) / F;
    out.k = cam.f / F;
    out.F = F;
    return out;
  };
  /* 画面座標 → 高さ z の水平面上の点 */
  X.unproject = function (sx, sy, z) {
    z = z || 0;
    const Xn = (sx - cam.cx) / cam.f;
    const Yn = (sy - cam.cy) / cam.f;
    const dx = Xn;
    const dy = -cam.sb * Yn + cam.cb;
    const dz = -cam.cb * Yn - cam.sb;
    if (dz >= -1e-6) return null;
    const t = (cam.Hc - z) / -dz;
    return { x: dx * t, y: dy * t };
  };

  /* ---------------- 水面のうねり（JS と GLSL で同じ式） ----------------
     [向き(rad), 波長(m), 振幅(m), 速さ係数, 位相] */
  X.WAVES = [
    [0.35, 2.6, 0.0062, 0.62, 0.0],
    [-0.75, 1.45, 0.0040, 0.66, 1.7],
    [1.4, 0.82, 0.0024, 0.7, 4.1],
    [-0.2, 0.47, 0.0011, 0.74, 2.3],
    [2.3, 0.29, 0.0006, 0.78, 5.2],
    [0.9, 0.17, 0.00028, 0.8, 0.9]
  ].map(function (w) {
    const k = X.TAU / w[1];
    return {
      kx: Math.cos(w[0]) * k,
      ky: Math.sin(w[0]) * k,
      k: k,
      A: w[2],
      w: Math.sqrt(9.81 * k) * w[3],
      ph: w[4],
      len: w[1]
    };
  });

  X.waveH = function (x, y, t) {
    let h = 0;
    const W = X.WAVES;
    for (let i = 0; i < 4; i++) {
      const w = W[i];
      h += w.A * Math.sin(w.kx * x + w.ky * y - w.w * t + w.ph);
    }
    return h;
  };
  X.waveGrad = function (x, y, t) {
    let gx = 0,
      gy = 0;
    const W = X.WAVES;
    for (let i = 0; i < 3; i++) {
      const w = W[i];
      const c = w.A * Math.cos(w.kx * x + w.ky * y - w.w * t + w.ph);
      gx += c * w.kx;
      gy += c * w.ky;
    }
    return { gx: gx, gy: gy };
  };

  /* GLSL 版を生成（lod: 遠くの細かい波を消すための画素サイズ[m]） */
  X.waveGLSL = function () {
    let h = 'float waveH(vec2 p, float t){ float h = 0.0;\n';
    let g = 'vec2 waveG(vec2 p, float t, float lod){ vec2 g = vec2(0.0); float c;\n';
    X.WAVES.forEach(function (w, i) {
      const f = (v) => (Math.abs(v) < 1e-9 ? '0.0' : v.toFixed(6));
      const arg = '(' + f(w.kx) + '*p.x + ' + f(w.ky) + '*p.y - ' + f(w.w) + '*t + ' + f(w.ph) + ')';
      if (i < 4) h += '  h += ' + f(w.A) + '*sin' + arg + ';\n';
      g +=
        '  c = ' + f(w.A) + '*cos' + arg + '*(1.0 - smoothstep(' + f(w.len * 0.12) + ', ' + f(w.len * 0.35) + ', lod));\n' +
        '  g += c*vec2(' + f(w.kx) + ', ' + f(w.ky) + ');\n';
    });
    h += '  return h; }\n';
    g += '  return g; }\n';
    return h + g;
  };

  /* ---------------- さざ波（タップ・着水など） ---------------- */
  X.RIPMAX = 16;
  X.ripples = [];
  X.now = 0;
  X.addRipple = function (x, y, amp) {
    const R = X.ripples;
    if (R.length >= X.RIPMAX) {
      // いちばん弱っているものを置き換える
      let wi = 0,
        wv = 1e9;
      for (let i = 0; i < R.length; i++) {
        const v = R[i].amp * Math.exp(-(X.now - R[i].t0) * 1.1);
        if (v < wv) {
          wv = v;
          wi = i;
        }
      }
      R.splice(wi, 1);
    }
    R.push({ x: x, y: y, t0: X.now, amp: amp });
  };
  X.RIP_SPEED = 0.55;
  X.rippleH = function (x, y, t) {
    let h = 0;
    const R = X.ripples;
    for (let i = 0; i < R.length; i++) {
      const r0 = R[i];
      const age = t - r0.t0;
      if (age < 0 || age > 4.5) continue;
      const dx = x - r0.x,
        dy = y - r0.y;
      const r = Math.sqrt(dx * dx + dy * dy);
      const xx = r - (0.04 + X.RIP_SPEED * age);
      const env = Math.exp(-(xx * xx) / (0.015 + 0.03 * age)) * Math.exp(-age * 1.1) * r0.amp / (1 + r * 2.0);
      h += env * Math.sin(26 * xx);
    }
    return h;
  };
  X.pruneRipples = function (t) {
    const R = X.ripples;
    for (let i = R.length - 1; i >= 0; i--) if (t - R[i].t0 > 4.5) R.splice(i, 1);
  };
})();
