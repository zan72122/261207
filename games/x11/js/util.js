'use strict';
(function () {
  const U = {};
  U.TAU = Math.PI * 2;
  U.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.inv = (a, b, v) => U.clamp((v - a) / (b - a), 0, 1);
  U.sstep = (a, b, v) => { const t = U.inv(a, b, v); return t * t * (3 - 2 * t); };
  U.ease = (t) => { t = U.clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  U.easeOut = (t) => 1 - Math.pow(1 - U.clamp(t, 0, 1), 3);
  U.damp = (a, b, rate, dt) => b + (a - b) * Math.exp(-rate * dt);
  U.wrapAngle = (a) => { while (a > Math.PI) a -= U.TAU; while (a < -Math.PI) a += U.TAU; return a; };
  U.lerpAngle = (a, b, t) => a + U.wrapAngle(b - a) * t;
  U.rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  U.rr = (a, b) => a + (b - a) * Math.random();
  U.hex = (h) => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  U.mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  U.css = (c, a) => (a === undefined || a >= 1)
    ? 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'
    : 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a < 0 ? 0 : a).toFixed(3) + ')';
  U.light = (c, k) => U.mix(c, [255, 255, 255], k);
  U.dark = (c, k) => U.mix(c, [0, 0, 0], k);

  // value noise (0..1)
  const P = new Uint8Array(512);
  (function () {
    const r = U.rng(1234);
    const p = [];
    for (let i = 0; i < 256; i++) p.push(i);
    for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; const t = p[i]; p[i] = p[j]; p[j] = t; }
    for (let i = 0; i < 512; i++) P[i] = p[i & 255];
  })();
  U.n1 = (x) => {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    const a = P[i & 255] / 255, b = P[(i + 1) & 255] / 255;
    return a + (b - a) * u;
  };
  U.fbm = (x) => U.n1(x) * 0.6 + U.n1(x * 2.1 + 17.3) * 0.28 + U.n1(x * 4.3 + 41.7) * 0.12;

  U.canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  };
  // critically-ish damped spring: s = {v, vel}
  U.spring = (s, target, k, d, dt) => {
    s.vel += ((target - s.v) * k - s.vel * d) * dt;
    s.v += s.vel * dt;
  };

  // smooth curve through points (Catmull-Rom) -> sampled points
  U.catmull = (pts, seg) => {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let j = 0; j < seg; j++) {
        const t = j / seg, t2 = t * t, t3 = t2 * t;
        out.push([
          0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  // tapered ribbon along points with widths interpolated w0..wN (array of widths per control point)
  U.taperPath = (ctx, pts, widths) => {
    const n = pts.length;
    const left = [], right = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      const t = i / (n - 1);
      const fi = t * (widths.length - 1), i0 = Math.floor(fi), i1 = Math.min(widths.length - 1, i0 + 1);
      const w = U.lerp(widths[i0], widths[i1], fi - i0) * 0.5;
      left.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
      right.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
    }
    ctx.beginPath();
    ctx.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(left[i][0], left[i][1]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
    ctx.closePath();
  };
  window.U = U;
})();
