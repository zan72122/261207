'use strict';
(function () {
  const X = (window.X = {});

  X.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  X.lerp = (a, b, t) => a + (b - a) * t;
  X.sstep = (a, b, v) => {
    let t = (v - a) / (b - a);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  };
  X.easeOut = (t) => 1 - (1 - t) * (1 - t) * (1 - t);
  X.easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  X.R = (a, b) => a + (b - a) * Math.random();
  X.pick = (arr) => arr[(Math.random() * arr.length) | 0];

  X.mulberry32 = function (a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // 2D gradient noise. period (power of two <= 256) makes it tileable.
  X.makePerlin = function (seed, period) {
    const rnd = X.mulberry32(seed);
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) {
      const j = (rnd() * (i + 1)) | 0;
      const t = p[i];
      p[i] = p[j];
      p[j] = t;
    }
    const perm = new Uint8Array(512);
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
    const gx = new Float32Array(256),
      gy = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const a = rnd() * Math.PI * 2;
      gx[i] = Math.cos(a);
      gy[i] = Math.sin(a);
    }
    const M = (period || 256) - 1;
    return function (x, y) {
      const xi = Math.floor(x),
        yi = Math.floor(y);
      const xf = x - xi,
        yf = y - yi;
      const X0 = xi & M,
        Y0 = yi & M,
        X1 = (X0 + 1) & M,
        Y1 = (Y0 + 1) & M;
      const aa = perm[X0 + perm[Y0]],
        ab = perm[X0 + perm[Y1]],
        ba = perm[X1 + perm[Y0]],
        bb = perm[X1 + perm[Y1]];
      const d00 = gx[aa] * xf + gy[aa] * yf;
      const d10 = gx[ba] * (xf - 1) + gy[ba] * yf;
      const d01 = gx[ab] * xf + gy[ab] * (yf - 1);
      const d11 = gx[bb] * (xf - 1) + gy[bb] * (yf - 1);
      const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
      const v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
      const a0 = d00 + u * (d10 - d00);
      const a1 = d01 + u * (d11 - d01);
      return (a0 + v * (a1 - a0)) * 1.4;
    };
  };

  X.noise = X.makePerlin(1207);
  X.noise2 = X.makePerlin(4242);
  X.fbm = function (x, y, oct) {
    let s = 0,
      a = 0.5,
      f = 1;
    for (let i = 0; i < oct; i++) {
      s += a * X.noise(x * f, y * f);
      f *= 2.03;
      a *= 0.5;
    }
    return s;
  };

  X.rgb = (r, g, b) => 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  X.rgba = (r, g, b, a) => 'rgba(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ',' + a.toFixed(3) + ')';
  X.mix3 = (c1, c2, t) => [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t];
  X.shade = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
  X.css = (c, a) => (a === undefined ? X.rgb(c[0], c[1], c[2]) : X.rgba(c[0], c[1], c[2], a));

  // smooth angular interpolation
  X.angTo = function (a, b, t) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  };

  // simple ellipse helper
  X.ell = function (ctx, x, y, rx, ry, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, Math.PI * 2);
  };

  // soft shadow blob
  X.blob = function (ctx, x, y, rx, ry, a) {
    if (rx < 0.5 || ry < 0.5) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, 'rgba(20,28,10,' + a + ')');
    g.addColorStop(0.55, 'rgba(20,28,10,' + a * 0.6 + ')');
    g.addColorStop(1, 'rgba(20,28,10,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // two-bone IK: returns knee point. bend = +1 / -1 picks side.
  X.ik = function (ax, ay, bx, by, l1, l2, bend) {
    let dx = bx - ax,
      dy = by - ay;
    let d = Math.hypot(dx, dy);
    const maxd = l1 + l2 - 0.01;
    if (d > maxd) {
      dx *= maxd / d;
      dy *= maxd / d;
      d = maxd;
    }
    if (d < 0.01) d = 0.01;
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const mx = ax + (dx * a) / d,
      my = ay + (dy * a) / d;
    return [mx - (bend * h * dy) / d, my + (bend * h * dx) / d];
  };

  // tapered limb along polyline points with widths
  X.limb = function (ctx, pts, ws) {
    const L = [],
      R = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const q0 = pts[Math.max(0, i - 1)],
        q1 = pts[Math.min(pts.length - 1, i + 1)];
      let tx = q1[0] - q0[0],
        ty = q1[1] - q0[1];
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl;
      ty /= tl;
      const w = ws[i] / 2;
      L.push([p[0] - ty * w, p[1] + tx * w]);
      R.push([p[0] + ty * w, p[1] - tx * w]);
    }
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < L.length; i++) {
      const a = L[i - 1],
        b = L[i];
      ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    const lastL = L[L.length - 1],
      lastR = R[R.length - 1];
    ctx.lineTo(lastL[0], lastL[1]);
    const pe = pts[pts.length - 1];
    const we = ws[ws.length - 1] / 2;
    ctx.quadraticCurveTo(pe[0] + (pe[0] - pts[pts.length - 2][0]) * 0.0, pe[1] + we * 0.9, lastR[0], lastR[1]);
    for (let i = R.length - 2; i >= 0; i--) {
      const a = R[i + 1],
        b = R[i];
      ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    ctx.lineTo(R[0][0], R[0][1]);
    ctx.closePath();
  };

  // URL params for verification only (nothing is shown on screen)
  X.Q = {};
  try {
    const sp = new URLSearchParams(location.search);
    sp.forEach((v, k) => (X.Q[k] = v));
  } catch (e) {}
})();
