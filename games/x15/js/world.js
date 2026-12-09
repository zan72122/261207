'use strict';
(function () {
  const X = window.X;
  const n1 = X.noise,
    n2 = X.noise2;

  const W = (X.W = {
    fit: { x0: 50, y0: 40, x1: 1550, y1: 965 },
    pool: { cx: 800, cy: 314, rx: 252, ry: 80, depth: 3.75, level: 9.42 },
    hollow: { cx: 610, cy: 742, rx: 345, ry: 156, depth: 2.35 },
    gully: {
      pts: [
        [808, 352],
        [810, 418],
        [804, 468],
        [790, 522],
        [758, 576],
        [708, 628],
      ],
      floor: [6.55, 6.45, 4.4, 2.8, 2.5, 2.1],
      hw: [44, 44, 42, 44, 46, 48],
    },
    bankTop: 434,
    bankBot: 508,
    board: { x: 810, y: 415, w: 150, h: 66 },
    sim: { x0: 120, y0: 190, cw: 7, ch: 5.6, nx: 198, ny: 143 },
    fenceBase: 206,
    hoseNozzle: { x: 574, y: 312 },
    hoseHit: { x: 614, y: 326 },
    faucet: { x: 352, y: 226 },
    pondLevel: 3.32,
    KZ: 12,
  });
  // light from upper-left, a little from behind
  (function () {
    const l = [-0.55, -0.12, 0.83];
    const m = Math.hypot(l[0], l[1], l[2]);
    W.L = [l[0] / m, l[1] / m, l[2] / m];
  })();

  // ---- shape queries ----
  X.poolD = function (x, y) {
    const P = W.pool;
    const dx = (x - P.cx) / P.rx,
      dy = (y - P.cy) / P.ry;
    const r = Math.sqrt(dx * dx + dy * dy);
    const ca = r > 1e-6 ? dx / r : 1,
      sa = r > 1e-6 ? dy / r : 0;
    return r * (1 + 0.07 * n2(ca * 1.6 + 11.3, sa * 1.6 + 3.7) + 0.025 * n2(ca * 4 + 2, sa * 4 + 9));
  };
  X.hollowD = function (x, y) {
    const P = W.hollow;
    const dx = (x - P.cx) / P.rx,
      dy = (y - P.cy) / P.ry;
    const r = Math.sqrt(dx * dx + dy * dy);
    const ca = r > 1e-6 ? dx / r : 1,
      sa = r > 1e-6 ? dy / r : 0;
    return r * (1 + 0.08 * n2(ca * 1.4 + 21.3, sa * 1.4 + 7.7) + 0.03 * n2(ca * 3.5 + 5, sa * 3.5 + 1));
  };
  const G = W.gully;
  const gq = { dist: 1e9, s: 0, floor: 0, hw: 30, tx: 0, ty: 1 };
  X.gullyQ = function (x, y) {
    gq.dist = 1e9;
    if (x < 600 || x > 920 || y < 300 || y > 700) return gq;
    const P = G.pts;
    let best = 1e18;
    for (let i = 0; i < P.length - 1; i++) {
      const ax = P[i][0],
        ay = P[i][1],
        bx = P[i + 1][0],
        by = P[i + 1][1];
      const vx = bx - ax,
        vy = by - ay;
      const L2 = vx * vx + vy * vy;
      let t = ((x - ax) * vx + (y - ay) * vy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = ax + vx * t,
        py = ay + vy * t;
      const dd = (x - px) * (x - px) + (y - py) * (y - py);
      if (dd < best) {
        best = dd;
        gq.s = (i + t) / (P.length - 1);
        gq.floor = G.floor[i] + (G.floor[i + 1] - G.floor[i]) * t;
        gq.hw = G.hw[i] + (G.hw[i + 1] - G.hw[i]) * t;
        const l = Math.sqrt(L2);
        gq.tx = vx / l;
        gq.ty = vy / l;
      }
    }
    // gentle meander of the dug trench
    gq.dist = Math.sqrt(best) * (1 + 0.0 * n1(x * 0.03, y * 0.03));
    return gq;
  };

  // ---- terrain height (in height units; 1 unit ~ one sim cell width) ----
  X.heightAt = function (x, y, detail) {
    const bt = W.bankTop + 9 * n1(x * 0.0045 + 3.1, 0.7);
    const bb = W.bankBot + 10 * n1(x * 0.004 + 9.2, 4.4);
    let t = (y - bt) / (bb - bt);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    t = t * t * (3 - 2 * t);
    let h = 10 - 6 * t;
    if (y > bb) h -= (y - bb) * 0.0005;
    else if (y < bt) h += (bt - y) * 0.0008;
    const lowerW = t; // undulation smaller on lower lawn (keeps pond rim intact)
    h += (0.22 - 0.17 * lowerW) * n1(x * 0.008, y * 0.011) + (0.08 - 0.05 * lowerW) * n1(x * 0.021 + 5, y * 0.026 + 1);
    if (detail) h += 0.045 * n2(x * 0.09, y * 0.11) + 0.02 * n2(x * 0.25, y * 0.3);
    const dh = X.hollowD(x, y);
    // the lower lawn tilts gently toward the hollow, so spilled water drains into it
    if (lowerW > 0) h += lowerW * 0.8 * X.sstep(0.95, 2.2, dh);

    // pool (upper terrace)
    const dp = X.poolD(x, y);
    if (dp < 1.7) {
      h += 0.38 * Math.exp(-((dp - 1.2) * (dp - 1.2)) / 0.03) * (0.7 + 0.3 * n1(x * 0.04, y * 0.05));
      if (dp < 1) h -= W.pool.depth * Math.pow(1 - dp * dp, 0.55);
    }
    // hollow (lower garden)
    if (dh < 1.5) {
      h += 0.14 * Math.exp(-((dh - 1.12) * (dh - 1.12)) / 0.02);
      if (dh < 1) h -= W.hollow.depth * Math.pow(1 - dh * dh, 0.8);
    }
    // dug trench (gully)
    const g = X.gullyQ(x, y);
    if (g.dist < g.hw * 2.4) {
      const q = g.dist / g.hw;
      // spoil heaps on both sides
      if (g.s > 0.12 && g.s < 0.96) h += (0.3 + 0.25 * X.sstep(0.4, 0.65, g.s)) * Math.exp(-((q - 1.75) * (q - 1.75)) / 0.12);
      let e = q - 0.5;
      e = e < 0 ? 0 : e;
      const prof = g.floor + 7 * e * e + (detail ? 0.04 * n2(x * 0.12, y * 0.12) : 0);
      if (prof < h) h = prof;
    }
    return h;
  };

  // material weights for painting: returns object (re-used)
  const M = { grass: 1, dry: 0, gully: 0, mud: 0, rim: 0, bank: 0 };
  X.material = function (x, y) {
    const dp = X.poolD(x, y);
    const dh = X.hollowD(x, y);
    const g = X.gullyQ(x, y);
    const nn = n1(x * 0.02, y * 0.024);
    const nf = n2(x * 0.07, y * 0.08);
    M.mud = 1 - X.sstep(0.9, 1.0, dp + 0.03 * nf);
    M.rim = (1 - X.sstep(1.12, 1.42 + 0.12 * nn, dp + 0.05 * nf)) * (1 - M.mud);
    M.dry = 1 - X.sstep(0.9, 1.06, dh + 0.07 * nn + 0.03 * nf);
    M.gully = g.dist < 1e8 ? 1 - X.sstep(g.hw * 1.15, g.hw * 1.95, g.dist + 7 * nn + 3 * nf) : 0;
    if (g.dist < 1e8 && g.s < 0.08) M.gully *= 0.0 + g.s / 0.08;
    const bt = W.bankTop,
      bb = W.bankBot;
    M.bank = X.sstep(bt - 10, bt + 8, y) * (1 - X.sstep(bb - 8, bb + 10, y));
    let bare = Math.max(M.mud, M.rim, M.dry, M.gully);
    M.grass = 1 - bare;
    return M;
  };
})();
