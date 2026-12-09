'use strict';
// Round, furry animals drawn as turnable 3D-ish spheres (so they can rotate in the huddle).
(function () {
  const TAU = Math.PI * 2;
  const SP = 0.30, CP = 0.954; // camera pitch used for features on the spheres
  const hex = U.hex;
  const An = {};

  const SPECIES = [
    {
      id: 'penguin', size: 1.0, voice: 820,
      body: { rx: 38, ry: 50, col: hex('#272e38'), fluff: 0.012 },
      head: { r: 28, col: hex('#232a33'), drop: 0.42, fwd: 4, fluff: 0.01 },
      bodyPatches: [{ yaw: 0, lam: -0.12, a: 0.8, b: 1.02, col: hex('#f3f2ee') }],
      headPatches: [
        { yaw: 0.52, lam: 0.13, a: 0.2, b: 0.2, col: hex('#f7f7f4') },
        { yaw: -0.52, lam: 0.13, a: 0.2, b: 0.2, col: hex('#f7f7f4') }
      ],
      eyes: { yaw: 0.52, lam: 0.13, r: 3.4, col: hex('#120d0b') },
      beak: { len: 14, w: 8, col: hex('#2a2422'), col2: hex('#cf6a44') },
      flippers: { col: hex('#252c35'), under: hex('#e9e9e4') },
      feet: { col: hex('#e4a098'), w: 11, l: 10 },
      tail: { type: 'wedge', col: hex('#1f252d') },
      scarf: hex('#d63a3a')
    },
    {
      id: 'rabbit', size: 0.95, voice: 1350,
      body: { rx: 40, ry: 38, col: hex('#f4f2ed'), fluff: 0.05 },
      head: { r: 29, col: hex('#f6f4ef'), drop: 0.58, fwd: 6, fluff: 0.04 },
      bodyPatches: [], headPatches: [],
      muzzle: { off: 0.78, lam: -0.32, r: 0.42, col: hex('#fbfaf7'), elong: 0.12 },
      ears: { type: 'long', yaw: 0.3, lam: 0.82, len: 54, w: 15, col: hex('#efede7'), inner: hex('#efb1ba'), back: 0.22, out: 0.16 },
      eyes: { yaw: 0.62, lam: 0.13, r: 4.6, col: hex('#22140f'), iris: hex('#4a2a22') },
      nose: { type: 'pink', col: hex('#e6939d') },
      whisk: true,
      feet: { col: hex('#f1efe9'), w: 12, l: 20 },
      paws: { col: hex('#f3f1ec'), r: 8 },
      tail: { type: 'puff', col: hex('#fbfaf8'), r: 11 },
      scarf: hex('#ec7fa4')
    },
    {
      id: 'bear', size: 1.06, voice: 520,
      body: { rx: 47, ry: 45, col: hex('#6d4a31'), fluff: 0.05 },
      head: { r: 33, col: hex('#714e36'), drop: 0.55, fwd: 6, fluff: 0.045 },
      bodyPatches: [{ yaw: 0, lam: 0.1, a: 0.55, b: 0.6, col: hex('#7e5a3e') }],
      headPatches: [],
      muzzle: { off: 0.74, lam: -0.24, r: 0.45, col: hex('#b48e6b'), elong: 0.22 },
      ears: { type: 'round', yaw: 0.66, lam: 0.7, r: 10.5, col: hex('#5e412c'), inner: hex('#8e6a4c') },
      eyes: { yaw: 0.36, lam: 0.13, r: 3.7, col: hex('#0f0a08') },
      nose: { type: 'black', w: 10, h: 7 },
      feet: { col: hex('#4e3524'), w: 14, l: 13 },
      paws: { col: hex('#5b3e29'), r: 9.5 },
      tail: { type: 'stub', col: hex('#5e412c'), r: 8 },
      scarf: hex('#3f9a5a')
    },
    {
      id: 'fox', size: 0.98, voice: 1050,
      body: { rx: 40, ry: 40, col: hex('#cf6c2b'), fluff: 0.05 },
      head: { r: 29, col: hex('#d3722f'), drop: 0.58, fwd: 6, fluff: 0.045 },
      bodyPatches: [{ yaw: 0, lam: 0.32, a: 0.5, b: 0.62, col: hex('#f5efe6') }],
      headPatches: [
        { yaw: 0.55, lam: -0.38, a: 0.42, b: 0.3, col: hex('#f5efe6') },
        { yaw: -0.55, lam: -0.38, a: 0.42, b: 0.3, col: hex('#f5efe6') }
      ],
      muzzle: { off: 0.84, lam: -0.26, r: 0.38, col: hex('#d77836'), elong: 0.75, jaw: hex('#f5efe6') },
      ears: { type: 'tri', yaw: 0.46, lam: 0.76, len: 32, w: 22, col: hex('#c9672a'), inner: hex('#f4ece2'), backCol: hex('#2b1d17') },
      eyes: { yaw: 0.4, lam: 0.15, r: 3.8, col: hex('#160e0a'), iris: hex('#c48a22') },
      nose: { type: 'black', w: 7.5, h: 5.5 },
      feet: { col: hex('#4a362c'), w: 10, l: 11 },
      paws: { col: hex('#5a4234'), r: 6.5 },
      tail: { type: 'bushy', col: hex('#cf6c2b'), tip: hex('#f7f2ea') },
      scarf: hex('#3d6fd0')
    },
    {
      id: 'cat', size: 0.95, voice: 1200,
      body: { rx: 39, ry: 39, col: hex('#80878f'), fluff: 0.04 },
      head: { r: 29, col: hex('#848b93'), drop: 0.56, fwd: 6, fluff: 0.035 },
      bodyPatches: [{ yaw: 0, lam: 0.15, a: 0.55, b: 0.7, col: hex('#f3f2ef') }],
      headPatches: [
        { yaw: 0, lam: 0.5, a: 0.12, b: 0.32, col: hex('#5f656c') },
        { yaw: 0.85, lam: 0.25, a: 0.1, b: 0.25, col: hex('#62686f') },
        { yaw: -0.85, lam: 0.25, a: 0.1, b: 0.25, col: hex('#62686f') }
      ],
      muzzle: { off: 0.72, lam: -0.32, r: 0.37, col: hex('#f3f2ef'), elong: 0.06 },
      ears: { type: 'tri', yaw: 0.56, lam: 0.72, len: 24, w: 21, col: hex('#7a8189'), inner: hex('#e3afb4') },
      eyes: { yaw: 0.4, lam: 0.15, r: 5, col: hex('#0e0e0e'), iris: hex('#b7c044'), slit: true },
      nose: { type: 'pink', col: hex('#dd9aa1') },
      whisk: true,
      feet: { col: hex('#f3f2ef'), w: 11, l: 12 },
      paws: { col: hex('#f3f2ef'), r: 7.5 },
      tail: { type: 'long', col: hex('#7b828a') },
      scarf: hex('#f2c12e')
    },
    {
      id: 'shiba', size: 1.0, voice: 900,
      body: { rx: 42, ry: 40, col: hex('#c98746'), fluff: 0.045 },
      head: { r: 30, col: hex('#cd8b49'), drop: 0.57, fwd: 6, fluff: 0.04 },
      bodyPatches: [{ yaw: 0, lam: 0.28, a: 0.55, b: 0.66, col: hex('#f4e7d1') }],
      headPatches: [
        { yaw: 0.5, lam: -0.34, a: 0.44, b: 0.32, col: hex('#f4e7d1') },
        { yaw: -0.5, lam: -0.34, a: 0.44, b: 0.32, col: hex('#f4e7d1') },
        { yaw: 0.32, lam: 0.42, a: 0.09, b: 0.07, col: hex('#f4e7d1') },
        { yaw: -0.32, lam: 0.42, a: 0.09, b: 0.07, col: hex('#f4e7d1') }
      ],
      muzzle: { off: 0.8, lam: -0.26, r: 0.42, col: hex('#f4e7d1'), elong: 0.45 },
      ears: { type: 'tri', yaw: 0.5, lam: 0.76, len: 26, w: 21, col: hex('#c58444'), inner: hex('#f2dcbf') },
      eyes: { yaw: 0.38, lam: 0.15, r: 3.8, col: hex('#170e08') },
      nose: { type: 'black', w: 8.5, h: 6 },
      feet: { col: hex('#f4e7d1'), w: 12, l: 13 },
      paws: { col: hex('#f4e7d1'), r: 8 },
      tail: { type: 'curl', col: hex('#c98746'), under: hex('#f4e7d1') },
      scarf: hex('#8a5ac8')
    }
  ];
  An.SPECIES = SPECIES;

  let FUR = null;
  An.init = function (ctx) { FUR = ctx.createPattern(Sp.fur, 'repeat'); };

  // ---- projection helpers ----
  function dir(yaw, lam) { const c = Math.cos(lam); return [c * Math.cos(yaw), Math.sin(lam), c * Math.sin(yaw)]; }
  function pv(v) { return [v[0], -(v[1] * CP - v[2] * SP), v[1] * SP + v[2] * CP]; }
  function loc(f, u, s, ca, sa) { return [f * ca - s * sa, u, f * sa + s * ca]; }
  An.dir = dir; An.pv = pv;

  function blobPath(x, y, rx, ry, fl, seed) {
    const p = new Path2D();
    const n = 24;
    for (let i = 0; i < n; i++) {
      const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, am = (a0 + a1) / 2;
      const j = ((seed * 31 + i * 17) % 23) / 23;
      const ri = 1 - fl * 0.3, ro = 1 + fl * (0.4 + j);
      if (i === 0) p.moveTo(x + Math.cos(a0) * rx * ri, y + Math.sin(a0) * ry * ri);
      p.quadraticCurveTo(x + Math.cos(am) * rx * ro, y + Math.sin(am) * ry * ro, x + Math.cos(a1) * rx * ri, y + Math.sin(a1) * ry * ri);
    }
    p.closePath();
    return p;
  }

  function patchPath(cx, cy, rx, ry, yaw, lam, a, b) {
    const c = dir(yaw, lam);
    const t1 = [-Math.sin(yaw), 0, Math.cos(yaw)];
    const t2 = [-Math.sin(lam) * Math.cos(yaw), Math.cos(lam), -Math.sin(lam) * Math.sin(yaw)];
    const p = new Path2D();
    const n = 22;
    let vis = 0;
    for (let i = 0; i <= n; i++) {
      const th = i / n * TAU;
      const ox = Math.cos(th) * a, oy = Math.sin(th) * b;
      const ang = Math.hypot(ox, oy) || 1e-6;
      const ux = ox / ang, uy = oy / ang;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const v = [
        c[0] * ca + (t1[0] * ux + t2[0] * uy) * sa,
        c[1] * ca + (t1[1] * ux + t2[1] * uy) * sa,
        c[2] * ca + (t1[2] * ux + t2[2] * uy) * sa
      ];
      const q = pv(v);
      let X = q[0], Y = q[1];
      if (q[2] < 0) { const L = Math.hypot(X, Y) || 1; X = X / L * 1.1; Y = Y / L * 1.1; } else vis++;
      if (i === 0) p.moveTo(cx + X * rx, cy + Y * ry); else p.lineTo(cx + X * rx, cy + Y * ry);
    }
    p.closePath();
    return vis > 0 ? p : null;
  }

  function shadeSphere(ctx, path, x, y, rx, ry, env, strong) {
    const r = Math.max(rx, ry);
    const w = env.w;
    const g = ctx.createRadialGradient(x - rx * 0.38, y - ry * 0.45, r * 0.05, x, y, r * 1.1);
    g.addColorStop(0, 'rgba(255,255,255,' + (0.13 + 0.12 * w).toFixed(3) + ')');
    g.addColorStop(0.42, 'rgba(255,255,255,0)');
    g.addColorStop(0.76, 'rgba(12,22,48,' + ((0.08 + 0.05 * w) * strong).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(12,22,48,' + ((0.34 + 0.12 * w) * strong).toFixed(3) + ')');
    ctx.fillStyle = g;
    ctx.fill(path);
  }
  function rimLight(ctx, path, x, y, rx, ry, env) {
    if (env.w < 0.02) return;
    const g = ctx.createLinearGradient(x - rx, y - ry, x + rx * 0.2, y + ry * 0.2);
    g.addColorStop(0, 'rgba(255,238,205,' + (0.85 * env.w).toFixed(3) + ')');
    g.addColorStop(0.5, 'rgba(255,238,205,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 3.2;
    ctx.stroke(path);
  }

  // draws a furry sphere with patches; returns its path
  function sphere(ctx, x, y, rx, ry, col, fl, seed, patches, yaw, pitch, env, extra) {
    const path = blobPath(x, y, rx, ry, fl, seed);
    ctx.fillStyle = U.css(col);
    ctx.fill(path);
    ctx.save();
    ctx.clip(path);
    if (patches) {
      for (let i = 0; i < patches.length; i++) {
        const pt = patches[i];
        const pp = patchPath(x, y, rx, ry, yaw + pt.yaw, pt.lam + (pitch || 0), pt.a, pt.b);
        if (!pp) continue;
        ctx.globalAlpha = pt.alpha === undefined ? 1 : pt.alpha;
        ctx.fillStyle = U.css(pt.col);
        ctx.fill(pp);
        ctx.strokeStyle = U.css(pt.col, 0.45);
        ctx.lineWidth = 2.6;
        ctx.stroke(pp);
        ctx.globalAlpha = 1;
      }
    }
    if (extra) extra();
    if (FUR && fl > 0.02) {
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = FUR;
      ctx.fillRect(x - rx * 1.2, y - ry * 1.2, rx * 2.4, ry * 2.4);
      ctx.globalAlpha = 1;
    }
    shadeSphere(ctx, path, x, y, rx, ry, env, 1);
    rimLight(ctx, path, x, y, rx, ry, env);
    ctx.restore();
    // soften the silhouette slightly
    ctx.strokeStyle = U.css(U.dark(col, 0.15), 0.35);
    ctx.lineWidth = 1.2;
    ctx.stroke(path);
    return path;
  }

  function ell(ctx, x, y, rx, ry, rot, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  // ---------- parts ----------
  function drawFeet(ctx, a, sp, rx, ca, sa, front) {
    const F = sp.feet; if (!F) return;
    for (let side = -1; side <= 1; side += 2) {
      const w = loc(rx * 0.36, 0, side * rx * 0.42, ca, sa);
      const d = w[2];
      if ((d >= 0) !== front) continue;
      const lift = Math.max(0, Math.sin(a.step + (side > 0 ? 0 : Math.PI))) * a.stepAmp * 5;
      const x = w[0], y = w[2] * SP - lift;
      const lx = F.l * Math.abs(ca) + F.w * 0.5, ly = F.w * 0.42 + F.l * Math.abs(sa) * SP;
      ell(ctx, x, y - 2, lx * 0.62 + 2, ly * 0.7 + 1.5, 0, U.css(F.col));
      ell(ctx, x - lx * 0.12, y - 3.2, lx * 0.38, ly * 0.32, 0, 'rgba(255,255,255,0.18)');
    }
  }

  function drawPaws(ctx, a, sp, rx, ry, bx, by, ca, sa, cheer) {
    const Pw = sp.paws; if (!Pw) return;
    for (let side = -1; side <= 1; side += 2) {
      let w;
      if (cheer > 0.01) {
        const up = Math.sin(a.cheerPh * 2 + side) * 0.15;
        w = loc(rx * U.lerp(0.78, 0.45, cheer), ry * U.lerp(-0.5, 0.78 + up, cheer), side * rx * U.lerp(0.34, 0.92, cheer), ca, sa);
      } else {
        w = loc(rx * 0.8, -ry * 0.5, side * rx * 0.34, ca, sa);
      }
      const q = [w[0], -(w[1] * CP - w[2] * SP), w[2]];
      if (q[2] < -2 && cheer < 0.5) continue;
      const x = bx + q[0], y = by + q[1];
      ell(ctx, x, y, Pw.r, Pw.r * 0.82, 0, U.css(Pw.col));
      ell(ctx, x - Pw.r * 0.3, y - Pw.r * 0.3, Pw.r * 0.45, Pw.r * 0.35, 0, 'rgba(255,255,255,0.18)');
      ell(ctx, x + Pw.r * 0.2, y + Pw.r * 0.35, Pw.r * 0.7, Pw.r * 0.3, 0, 'rgba(10,20,40,0.12)');
    }
  }

  function drawFlipper(ctx, a, sp, rx, ry, bx, by, ca, sa, side, cheer) {
    const Fl = sp.flippers;
    const flap = cheer > 0 ? (0.5 + 0.5 * Math.sin(a.cheerPh * 3)) * cheer : 0;
    const p0 = loc(rx * 0.05, ry * 0.36, side * rx * 0.9, ca, sa);
    const p1 = loc(rx * 0.12, U.lerp(-ry * 0.1, ry * 0.25, flap), side * rx * U.lerp(1.08, 1.4, flap), ca, sa);
    const p2 = loc(rx * 0.16, U.lerp(-ry * 0.55, ry * 0.05, flap), side * rx * U.lerp(1.12, 1.75, flap), ca, sa);
    const pr = (w) => [bx + w[0], by - (w[1] * CP - w[2] * SP)];
    const pts = U.catmull([pr(p0), pr(p1), pr(p2)], 5);
    U.taperPath(ctx, pts, [13, 10, 3]);
    ctx.fillStyle = U.css(Fl.col); ctx.fill();
    ctx.strokeStyle = U.css(Fl.under, 0.6); ctx.lineWidth = 1.4; ctx.stroke();
  }

  function drawTail(ctx, a, sp, rx, ry, bx, by, ca, sa, env) {
    const T = sp.tail;
    const wag = Math.sin(a.tailPh);
    const pt = (f, u, s) => { const w = loc(f, u, s, ca, sa); return [bx + w[0], by - (w[1] * CP - w[2] * SP)]; };
    if (T.type === 'puff' || T.type === 'stub') {
      const p = pt(-rx * 0.93, -ry * 0.3, 0);
      const path = blobPath(p[0], p[1], T.r, T.r * 0.95, 0.12, 3);
      ctx.fillStyle = U.css(T.col); ctx.fill(path);
      ctx.save(); ctx.clip(path); shadeSphere(ctx, path, p[0], p[1], T.r, T.r, env, 0.7); ctx.restore();
    } else if (T.type === 'wedge') {
      const p0 = pt(-rx * 0.85, -ry * 0.72, rx * 0.16), p1 = pt(-rx * 1.18, -ry * 0.95, 0), p2 = pt(-rx * 0.85, -ry * 0.72, -rx * 0.16);
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.closePath();
      ctx.fillStyle = U.css(T.col); ctx.fill();
    } else if (T.type === 'bushy') {
      const ctrl = [pt(-rx * 0.78, -ry * 0.5, 0), pt(-rx * 1.32, -ry * 0.78, rx * 0.2 + wag * 5), pt(-rx * 1.2, -ry * 1.0, rx * 0.85 + wag * 8), pt(-rx * 0.6, -ry * 1.04, rx * 1.12 + wag * 6)];
      const pts = U.catmull(ctrl, 6);
      U.taperPath(ctx, pts, [12, 24, 22, 10]);
      const g = ctx.createLinearGradient(ctrl[0][0], ctrl[0][1], ctrl[3][0], ctrl[3][1]);
      const c = T.col;
      g.addColorStop(0, U.css(U.dark(c, 0.1))); g.addColorStop(0.5, U.css(c)); g.addColorStop(0.74, U.css(U.light(c, 0.1))); g.addColorStop(0.8, U.css(T.tip)); g.addColorStop(1, U.css(T.tip));
      ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.globalAlpha = 0.5; ctx.fillStyle = FUR; ctx.fillRect(Math.min(ctrl[0][0], ctrl[2][0]) - 40, Math.min(ctrl[0][1], ctrl[2][1]) - 40, 160, 120);
      ctx.globalAlpha = 1; ctx.restore();
    } else if (T.type === 'curl') {
      const ctrl = [pt(-rx * 0.7, ry * 0.3, 0), pt(-rx * 0.98, ry * 0.8, wag * 3), pt(-rx * 0.62, ry * 1.08, rx * 0.1), pt(-rx * 0.42, ry * 0.72, rx * 0.16)];
      const pts = U.catmull(ctrl, 6);
      U.taperPath(ctx, pts, [15, 15, 13, 9]);
      ctx.fillStyle = U.css(T.col); ctx.fill();
      const pts2 = pts.map((p) => [p[0] + 1.5, p[1] + 2.5]);
      U.taperPath(ctx, pts2, [5, 6, 5, 3]);
      ctx.fillStyle = U.css(T.under, 0.9); ctx.fill();
    } else if (T.type === 'long') {
      const ctrl = [pt(-rx * 0.82, -ry * 0.62, 0), pt(-rx * 1.4, -ry * 0.42, rx * 0.12 + wag * 6), pt(-rx * 1.55, ry * 0.25, rx * 0.22 + wag * 12), pt(-rx * 1.32, ry * 0.7, rx * 0.3 + wag * 18)];
      const pts = U.catmull(ctrl, 6);
      U.taperPath(ctx, pts, [10, 9, 8, 6]);
      ctx.fillStyle = U.css(T.col); ctx.fill();
      // tabby rings
      ctx.strokeStyle = 'rgba(70,74,80,0.55)'; ctx.lineWidth = 2.6;
      for (let i = 4; i < pts.length - 1; i += 4) {
        const p = pts[i], q = pts[i + 1];
        const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
        ctx.beginPath(); ctx.moveTo(p[0] - dy / L * 4.5, p[1] + dx / L * 4.5); ctx.lineTo(p[0] + dy / L * 4.5, p[1] - dx / L * 4.5); ctx.stroke();
      }
    }
  }

  function drawEar(ctx, E, hx, hy, hr, hyaw, side, pitch, twitch, env, frontPass) {
    const v = dir(hyaw + side * E.yaw, E.lam + pitch * 0.5);
    const q = pv(v);
    if ((q[2] >= -0.05) !== frontPass) return;
    const bx = hx + q[0] * hr * 0.9, by = hy + q[1] * hr * 0.9;
    const fwdDepth = Math.sin(hyaw) * CP;
    if (E.type === 'round') {
      const r = E.r;
      const ox = q[0] * r * 0.3, oy = -r * 0.35;
      ell(ctx, bx + ox, by + oy, r, r * 0.95, 0, U.css(E.col));
      if (fwdDepth > 0) ell(ctx, bx + ox + q[0] * 1.5, by + oy + 1, r * 0.55 * (0.4 + 0.6 * fwdDepth), r * 0.5, 0, U.css(E.inner, U.clamp(fwdDepth * 1.4, 0, 1)));
      return;
    }
    // ear direction in 3D: up + outward + back
    const out = dir(hyaw + side * Math.PI / 2, 0);
    const back = [-Math.cos(hyaw), 0, -Math.sin(hyaw)];
    const o = (E.out || 0.25) + twitch * 0.12 * side;
    const bk = E.back || 0.1;
    let t = [out[0] * Math.sin(o) + back[0] * bk, Math.cos(o), out[2] * Math.sin(o) + back[2] * bk];
    const L = Math.hypot(t[0], t[1], t[2]); t = [t[0] / L, t[1] / L, t[2] / L];
    const tq = pv(t);
    const len = E.len;
    const tx = tq[0] * len, ty = tq[1] * len;
    const ang = Math.atan2(ty, tx) + Math.PI / 2;
    const plen = Math.hypot(tx, ty);
    const wid = E.w * (0.55 + 0.45 * Math.abs(fwdDepth));
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(ang);
    const shape = (w, l, y0) => {
      ctx.beginPath();
      if (E.type === 'long') {
        ctx.moveTo(-w * 0.42, y0);
        ctx.bezierCurveTo(-w * 0.62, -l * 0.35, -w * 0.45, -l * 0.95, 0, -l);
        ctx.bezierCurveTo(w * 0.45, -l * 0.95, w * 0.62, -l * 0.35, w * 0.42, y0);
      } else {
        ctx.moveTo(-w * 0.5, y0);
        ctx.quadraticCurveTo(-w * 0.3, -l * 0.55, -w * 0.04, -l);
        ctx.quadraticCurveTo(0, -l * 1.03, w * 0.04, -l);
        ctx.quadraticCurveTo(w * 0.3, -l * 0.55, w * 0.5, y0);
      }
      ctx.closePath();
    };
    const outerCol = (fwdDepth < 0 && E.backCol) ? U.mix(E.col, E.backCol, U.clamp(-fwdDepth * 1.6, 0, 1)) : E.col;
    shape(wid, plen, 6);
    ctx.fillStyle = U.css(outerCol); ctx.fill();
    if (E.backCol && fwdDepth >= 0) {
      // black tips (fox)
      ctx.save(); ctx.clip();
      ctx.fillStyle = U.css(E.backCol, 0.85); ctx.fillRect(-wid, -plen * 1.1, wid * 2, plen * 0.28);
      ctx.restore();
    }
    if (fwdDepth > 0.05) {
      shape(wid * 0.55, plen * 0.82, 4);
      ctx.fillStyle = U.css(E.inner, U.clamp(fwdDepth * 1.5, 0, 1)); ctx.fill();
    }
    // shading
    shape(wid, plen, 6);
    const g = ctx.createLinearGradient(-wid * 0.5, 0, wid * 0.5, 0);
    g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(10,20,45,0.22)');
    ctx.fillStyle = g; ctx.fill();
    if (env.w > 0.02) { ctx.strokeStyle = 'rgba(255,236,205,' + (0.5 * env.w).toFixed(3) + ')'; ctx.lineWidth = 1.2; ctx.stroke(); }
    ctx.restore();
  }

  function drawEye(ctx, hx, hy, hr, yaw, lam, E, a) {
    const v = dir(yaw, lam), q = pv(v);
    if (q[2] < 0.06) return;
    const ex = hx + q[0] * hr * 0.98, ey = hy + q[1] * hr * 0.98;
    const fx = 0.3 + 0.7 * U.clamp(q[2] * 1.15, 0, 1);
    const r = E.r;
    const al = U.clamp((q[2] - 0.06) * 6, 0, 1);
    ctx.globalAlpha = al;
    if (a.happy > 0.5) {
      ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.ellipse(ex, ey + r * 0.3, r * fx, r * 0.75, 0, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }
    const open = 1 - a.blink;
    if (open < 0.2) {
      ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(ex - r * fx, ey); ctx.quadraticCurveTo(ex, ey + r * 0.45, ex + r * fx, ey); ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }
    const ry = r * open;
    if (E.iris) {
      ell(ctx, ex, ey, r * fx, ry, 0, U.css(E.iris));
      if (E.slit) ell(ctx, ex, ey, r * fx * 0.42, ry * 0.92, 0, U.css(E.col));
      else ell(ctx, ex, ey, r * fx * 0.62, ry * 0.66, 0, U.css(E.col));
      ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.ellipse(ex, ey, r * fx, Math.max(0.1, ry), 0, 0, TAU); ctx.stroke();
    } else {
      ell(ctx, ex, ey, r * fx, ry, 0, U.css(E.col));
    }
    ell(ctx, ex - r * 0.32 * fx, ey - r * 0.36 * open, r * 0.3 * Math.max(0.5, fx), r * 0.3 * open, 0, 'rgba(255,255,255,0.92)');
    ell(ctx, ex + r * 0.25 * fx, ey + r * 0.3 * open, r * 0.13, r * 0.13 * open, 0, 'rgba(255,255,255,0.6)');
    ctx.globalAlpha = 1;
  }

  // ---------- main draw ----------
  // (sx, sy) = screen position of the ground under the animal, k = pixels per unit
  An.draw = function (ctx, a, sx, sy, k, env) {
    const sp = a.sp, B = sp.body, Hd = sp.head;
    const al = a.facing, ca = Math.cos(al), sa = Math.sin(al);
    const hyaw = al + a.headYaw, pitch = a.headPitch;
    const br = Math.sin(a.breath);
    const rx = B.rx * (1 + 0.012 * br), ry = B.ry * (1 + 0.02 * br);
    const cheer = a.cheer || 0;

    ctx.save();
    ctx.translate(sx + a.shiv * k, sy);
    ctx.scale(k * sp.size, k * sp.size);
    ctx.rotate(a.lean);
    const sq = a.sq.v;
    ctx.scale(1 + sq, 1 - sq * 0.9);

    const bx = 0, by = -(ry + 4);
    const hr = Hd.r;
    const hx = bx + ca * Hd.fwd - Math.cos(hyaw) * pitch * 3;
    const hy = by - ry * 0.8 - hr * Hd.drop + sa * Hd.fwd * SP + br * 0.7 + pitch * 2;

    const tailBehind = sa > -0.08;
    if (tailBehind) drawTail(ctx, a, sp, rx, ry, bx, by, ca, sa, env);
    drawFeet(ctx, a, sp, rx, ca, sa, false);
    if (sp.flippers) {
      for (let side = -1; side <= 1; side += 2) if (side * ca < 0) drawFlipper(ctx, a, sp, rx, ry, bx, by, ca, sa, side, cheer);
    }

    // body
    const bodyPatches = sp.bodyPatches;
    sphere(ctx, bx, by, rx, ry, B.col, B.fluff, a.i * 3 + 1, bodyPatches, al, 0, env, () => {
      // ground contact occlusion
      const g = ctx.createLinearGradient(0, by + ry * 0.2, 0, by + ry);
      g.addColorStop(0, 'rgba(15,25,50,0)'); g.addColorStop(1, 'rgba(15,25,50,0.28)');
      ctx.fillStyle = g; ctx.fillRect(bx - rx * 1.2, by, rx * 2.4, ry * 1.2);
    });

    drawFeet(ctx, a, sp, rx, ca, sa, true);
    if (sp.flippers) {
      for (let side = -1; side <= 1; side += 2) if (side * ca >= 0) drawFlipper(ctx, a, sp, rx, ry, bx, by, ca, sa, side, cheer);
    } else {
      drawPaws(ctx, a, sp, rx, ry, bx, by, ca, sa, cheer);
    }

    // scarf (back half)
    const nx = bx + ca * Hd.fwd * 0.6, ny = by - ry * 0.74 + br * 0.4;
    const rn = hr * 0.86, rny = rn * 0.34;
    const scarf = sp.scarf;
    const scarfArc = (a0, a1) => {
      ctx.lineCap = 'round';
      ctx.strokeStyle = U.css(scarf); ctx.lineWidth = 12;
      ctx.beginPath(); ctx.ellipse(nx, ny, rn, rny, 0, a0, a1); ctx.stroke();
      ctx.setLineDash([1.6, 2.6]);
      ctx.strokeStyle = U.css(U.dark(scarf, 0.3), 0.5); ctx.lineWidth = 9;
      ctx.beginPath(); ctx.ellipse(nx, ny, rn, rny, 0, a0, a1); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = U.css(U.light(scarf, 0.35), 0.6); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(nx, ny - 4, rn, rny, 0, a0, a1); ctx.stroke();
      ctx.strokeStyle = U.css(U.dark(scarf, 0.4), 0.5); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(nx, ny + 4.5, rn, rny, 0, a0, a1); ctx.stroke();
    };
    scarfArc(Math.PI, TAU);

    // ears behind
    const E = sp.ears;
    if (E) for (let s = -1; s <= 1; s += 2) drawEar(ctx, E, hx, hy, hr, hyaw, s, pitch, a.earTw, env, false);

    // muzzle geometry
    const M = sp.muzzle;
    let mz = null;
    if (M) {
      const mv = dir(hyaw, M.lam + pitch);
      const mq = pv(mv);
      const side = Math.abs(Math.cos(hyaw));
      const mr = hr * M.r;
      mz = {
        x: hx + mq[0] * hr * M.off, y: hy + mq[1] * hr * M.off, d: mq[2],
        r: mr * 0.86, long: mr * (1 + M.elong * side * 1.1), dirx: Math.cos(hyaw), side
      };
    }
    const drawMuzzle = () => {
      if (!mz) return;
      const cx = mz.x + mz.dirx * mz.long * 0.18;
      ctx.beginPath(); ctx.ellipse(cx, mz.y, mz.long, mz.r, 0, 0, TAU);
      ctx.fillStyle = U.css(M.col); ctx.fill();
      if (M.jaw) {
        ctx.save(); ctx.clip();
        ell(ctx, cx, mz.y + mz.r * 0.78, mz.long * 1.1, mz.r * 0.62, 0, U.css(M.jaw));
        ctx.restore();
      }
      const g = ctx.createRadialGradient(cx - mz.r * 0.3, mz.y - mz.r * 0.45, 0, cx, mz.y, mz.long * 1.1);
      g.addColorStop(0, 'rgba(255,255,255,0.2)'); g.addColorStop(0.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(12,22,48,0.22)');
      ctx.beginPath(); ctx.ellipse(cx, mz.y, mz.long, mz.r, 0, 0, TAU);
      ctx.fillStyle = g; ctx.fill();
    };
    if (mz && mz.d < -0.1) drawMuzzle();

    // penguin beak (behind)
    const Bk = sp.beak;
    let beak = null;
    if (Bk) {
      const bv = dir(hyaw, -0.1 + pitch), bq = pv(bv);
      beak = { bx: hx + bq[0] * hr * 0.9, by: hy + bq[1] * hr * 0.9, tx: hx + bq[0] * (hr * 0.9 + Bk.len), ty: hy + bq[1] * (hr * 0.9 + Bk.len), d: bq[2] };
    }
    const drawBeak = () => {
      const dx = beak.tx - beak.bx, dy = beak.ty - beak.by, L = Math.hypot(dx, dy);
      const nxp = L > 0.5 ? -dy / L : 1, nyp = L > 0.5 ? dx / L : 0;
      const w = Bk.w * 0.5;
      ctx.beginPath();
      ctx.moveTo(beak.bx + nxp * w, beak.by + nyp * w);
      ctx.quadraticCurveTo(beak.bx + dx * 0.6 + nxp * w * 0.4, beak.by + dy * 0.6 + nyp * w * 0.4 - 1, beak.tx, beak.ty + 1);
      ctx.quadraticCurveTo(beak.bx + dx * 0.6 - nxp * w * 0.4, beak.by + dy * 0.6 - nyp * w * 0.4 + 1, beak.bx - nxp * w, beak.by - nyp * w);
      ctx.closePath();
      ctx.fillStyle = U.css(Bk.col); ctx.fill();
      ctx.strokeStyle = U.css(Bk.col2, 0.8); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(beak.bx, beak.by + 1.5); ctx.lineTo(beak.bx + dx * 0.55, beak.by + dy * 0.55 + 1.5); ctx.stroke();
      if (a.mouth > 0.3) {
        ctx.fillStyle = 'rgba(200,90,90,0.9)';
        ell(ctx, beak.bx + dx * 0.4, beak.by + dy * 0.4 + 2, 3 * a.mouth, 2 * a.mouth, 0, 'rgba(190,80,80,0.9)');
      }
    };
    if (beak && beak.d < -0.15) drawBeak();

    // head
    const hp = (sp.headPatches || []).slice();
    // blush when warm
    const blushA = 0.08 + 0.32 * env.warm;
    hp.push({ yaw: 0.66, lam: -0.2, a: 0.2, b: 0.13, col: [240, 120, 130], alpha: blushA });
    hp.push({ yaw: -0.66, lam: -0.2, a: 0.2, b: 0.13, col: [240, 120, 130], alpha: blushA });
    sphere(ctx, hx, hy, hr, hr * 0.96, Hd.col, Hd.fluff, a.i * 5 + 2, hp, hyaw, pitch, env);

    // eyes
    const Ey = sp.eyes;
    drawEye(ctx, hx, hy, hr, hyaw + Ey.yaw, Ey.lam + pitch, Ey, a);
    drawEye(ctx, hx, hy, hr, hyaw - Ey.yaw, Ey.lam + pitch, Ey, a);

    if (mz && mz.d >= -0.1) drawMuzzle();
    if (beak && beak.d >= -0.15) drawBeak();

    // nose + mouth
    if (mz && sp.nose && mz.d > -0.35) {
      const N = sp.nose;
      const cx = mz.x + mz.dirx * mz.long * 0.18;
      const nxp = cx + mz.dirx * mz.long * 0.82;
      const nyp = mz.y - mz.r * (0.42 - 0.2 * mz.side);
      const fx = 0.45 + 0.55 * U.clamp(mz.d + 0.3, 0, 1);
      if (N.type === 'black') {
        ell(ctx, nxp, nyp, N.w * 0.5 * fx, N.h * 0.5, 0, '#151011');
        ell(ctx, nxp - N.w * 0.15, nyp - N.h * 0.2, N.w * 0.18, N.h * 0.15, 0, 'rgba(255,255,255,0.55)');
      } else {
        ctx.fillStyle = U.css(N.col);
        ctx.beginPath(); ctx.moveTo(nxp - 3.6 * fx, nyp - 1.8); ctx.lineTo(nxp + 3.6 * fx, nyp - 1.8); ctx.lineTo(nxp, nyp + 2.4); ctx.closePath(); ctx.fill();
      }
      if (mz.d > 0.1) {
        const my = nyp + 3;
        if (a.mouth > 0.25) {
          ell(ctx, nxp, my + 4 * a.mouth, 4.5 * fx * a.mouth + 1, 4 * a.mouth, 0, '#5a2424');
          ell(ctx, nxp, my + 6 * a.mouth, 3 * fx * a.mouth, 1.8 * a.mouth, 0, '#d67b80');
        } else {
          ctx.strokeStyle = 'rgba(40,25,22,0.75)'; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(nxp, nyp + 1); ctx.lineTo(nxp, my);
          ctx.quadraticCurveTo(nxp - 2.6 * fx, my + 2.6, nxp - 5 * fx, my + 0.6);
          ctx.moveTo(nxp, my); ctx.quadraticCurveTo(nxp + 2.6 * fx, my + 2.6, nxp + 5 * fx, my + 0.6);
          ctx.stroke();
        }
        if (sp.whisk) {
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * U.clamp(mz.d, 0, 1)).toFixed(3) + ')'; ctx.lineWidth = 0.7;
          ctx.beginPath();
          for (let s = -1; s <= 1; s += 2) for (let i = -1; i <= 1; i++) {
            const x0 = nxp + s * 5 * fx, y0 = my + i * 1.6;
            ctx.moveTo(x0, y0); ctx.lineTo(x0 + s * 16 * fx, y0 + i * 3.5 - 1);
          }
          ctx.stroke();
        }
      }
    }

    // snow cap after the tree dumped snow
    if (a.snowCap > 0.01) {
      const c = a.snowCap;
      const tx = hx + Math.sin(a.capWob) * 2, ty = hy - hr * 0.86;
      const p = new Path2D();
      p.ellipse(tx, ty, hr * 0.78 * c, hr * 0.38 * c, 0, Math.PI, TAU);
      p.ellipse(tx, ty, hr * 0.78 * c, hr * 0.16 * c, 0, 0, Math.PI);
      p.moveTo(tx - hr * 0.2 + 9 * c, ty - hr * 0.3 * c); p.arc(tx - hr * 0.2, ty - hr * 0.3 * c, 9 * c, 0, TAU);
      p.moveTo(tx + hr * 0.25 + 8 * c, ty - hr * 0.26 * c); p.arc(tx + hr * 0.25, ty - hr * 0.26 * c, 8 * c, 0, TAU);
      const g = ctx.createLinearGradient(tx - hr, ty - hr * 0.5, tx + hr, ty + hr * 0.2);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#f0f4f9'); g.addColorStop(1, '#bccadc');
      ctx.fillStyle = g; ctx.fill(p);
    }

    // ears in front
    if (E) for (let s = -1; s <= 1; s += 2) drawEar(ctx, E, hx, hy, hr, hyaw, s, pitch, a.earTw, env, true);

    // scarf front half + knot
    scarfArc(0, Math.PI);
    const ky = al + 0.55;
    const kd = Math.sin(ky);
    if (kd > -0.25) {
      const kx = nx + Math.cos(ky) * rn * 0.95, kyy = ny + Math.sin(ky) * rny * 0.95 + 2;
      const sw = Math.sin(a.scarfPh) * 3;
      for (let j = 0; j < 2; j++) {
        const len = j === 0 ? 30 : 25;
        const ox = (j === 0 ? -2 : 4) + sw * (j ? 0.7 : 1);
        ctx.fillStyle = U.css(j === 0 ? scarf : U.dark(scarf, 0.12));
        ctx.beginPath();
        ctx.moveTo(kx - 4 + j * 3, kyy);
        ctx.lineTo(kx + 5 + j * 3, kyy);
        ctx.lineTo(kx + ox + 5, kyy + len);
        ctx.lineTo(kx + ox - 5, kyy + len);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = U.css(U.light(scarf, 0.45), 0.7); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(kx + ox * 0.6 - 4.4, kyy + len * 0.6); ctx.lineTo(kx + ox * 0.6 + 4.4, kyy + len * 0.6); ctx.stroke();
        ctx.strokeStyle = U.css(U.dark(scarf, 0.2)); ctx.lineWidth = 1;
        ctx.beginPath();
        for (let f = -2; f <= 2; f++) { ctx.moveTo(kx + ox + f * 2, kyy + len); ctx.lineTo(kx + ox + f * 2.2, kyy + len + 4); }
        ctx.stroke();
      }
      ell(ctx, kx + 1, kyy, 6.5, 5, 0, U.css(U.dark(scarf, 0.05)));
    }

    if (!tailBehind) drawTail(ctx, a, sp, rx, ry, bx, by, ca, sa, env);
    ctx.restore();
  };

  // head-top height in units above the ground (for snow clumps & breath)
  An.headInfo = function (a) {
    const sp = a.sp, B = sp.body, Hd = sp.head;
    const ry = B.ry, hr = Hd.r;
    const hc = (ry + 4) + ry * 0.8 + hr * Hd.drop;
    return { top: (hc + hr) * sp.size, mouth: (hc - hr * 0.3) * sp.size, hr: hr * sp.size, fwd: (hr * 0.95 + (sp.muzzle ? hr * sp.muzzle.r : 0) + (sp.beak ? sp.beak.len : 0)) * sp.size };
  };

  // ---------- sparrow ----------
  An.drawSparrow = function (ctx, b, sx, sy, k, env) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(k * b.dir, k);
    const brown = '#8a6646', dark = '#4f3826', cap = '#7a4a2a';
    if (b.state === 'ground') {
      const pk = b.peck;
      ctx.save(); ctx.translate(0, -b.hopY);
      // legs
      ctx.strokeStyle = '#8a6a55'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-1, -4); ctx.lineTo(-2, 0); ctx.moveTo(2, -4); ctx.lineTo(3, 0); ctx.stroke();
      // tail
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(-20, -13); ctx.lineTo(-19, -9); ctx.lineTo(-7, -7); ctx.closePath(); ctx.fill();
      // body
      const g = ctx.createLinearGradient(0, -18, 0, -3);
      g.addColorStop(0, '#9a7452'); g.addColorStop(0.55, '#b8a48c'); g.addColorStop(1, '#d9d0c4');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(0, -10, 11, 7.5, -0.15, 0, TAU); ctx.fill();
      // wing
      ctx.fillStyle = brown;
      ctx.beginPath(); ctx.ellipse(-2, -11, 8.5, 5, -0.2, 0, TAU); ctx.fill();
      ctx.strokeStyle = dark; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(3, -12); ctx.moveTo(-7, -8); ctx.lineTo(2, -9.5); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-5, -13); ctx.lineTo(2, -14.5); ctx.stroke();
      // head
      const hx = 8 + pk * 2, hy = -16 + pk * 9;
      ctx.fillStyle = '#e8e2d8';
      ctx.beginPath(); ctx.arc(hx, hy, 6.2, 0, TAU); ctx.fill();
      ctx.fillStyle = cap;
      ctx.beginPath(); ctx.arc(hx, hy, 6.3, Math.PI * 1.05, Math.PI * 2.05); ctx.fill();
      ctx.fillStyle = '#1e1714';
      ctx.beginPath(); ctx.arc(hx - 0.5, hy + 2, 1.6, 0, TAU); ctx.fill(); // cheek spot
      ctx.beginPath(); ctx.moveTo(hx + 3, hy + 3); ctx.lineTo(hx + 6.5, hy + 3); ctx.lineTo(hx + 4, hy + 7); ctx.closePath(); ctx.fill(); // bib
      ctx.beginPath(); ctx.arc(hx + 2.6, hy - 0.8, 1.3, 0, TAU); ctx.fill(); // eye
      ctx.fillStyle = '#3a302a';
      ctx.beginPath(); ctx.moveTo(hx + 5.6, hy - 0.6); ctx.lineTo(hx + 10, hy + 0.8); ctx.lineTo(hx + 5.6, hy + 2); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else {
      const f = Math.sin(b.flap);
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.moveTo(-8, -1); ctx.lineTo(-19, -3); ctx.lineTo(-18, 2); ctx.closePath(); ctx.fill();
      const g = ctx.createLinearGradient(0, -6, 0, 6);
      g.addColorStop(0, '#9a7452'); g.addColorStop(1, '#d9d0c4');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(0, 0, 11, 5.5, 0, 0, TAU); ctx.fill();
      // wings
      ctx.fillStyle = brown;
      ctx.beginPath(); ctx.moveTo(-3, -2); ctx.quadraticCurveTo(-6, -2 - f * 16, -14, -4 - f * 18); ctx.quadraticCurveTo(-2, -4 - f * 6, 4, -2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cap;
      ctx.beginPath(); ctx.arc(9, -2, 5.4, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e8e2d8'; ctx.beginPath(); ctx.arc(9.5, 0, 3.4, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#1e1714'; ctx.beginPath(); ctx.arc(11, -3, 1.2, 0, TAU); ctx.fill();
      ctx.fillStyle = '#3a302a';
      ctx.beginPath(); ctx.moveTo(14, -2.5); ctx.lineTo(18, -1); ctx.lineTo(14, 0.5); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  };

  window.An = An;
})();
