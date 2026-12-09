'use strict';
// Paints the static garden (ground, lawn, dug soil, fence, hedge, props) into a canvas
// that exactly covers the visible part of the world.
(function () {
  const X = window.X,
    W = X.W;
  const n1 = X.noise,
    n2 = X.noise2;
  const T = (X.Terrain = {});

  const GRASS = [
    [74, 112, 40],
    [92, 132, 50],
    [112, 150, 60],
    [136, 160, 72],
  ];

  function grassCol(x, y, out) {
    const a = X.fbm(x * 0.011, y * 0.017, 3);
    const b = n2(x * 0.05, y * 0.075);
    const dryP = X.sstep(0.25, 0.65, n1(x * 0.0042 + 7.1, y * 0.0063 + 2.2));
    let t = X.clamp(0.5 + a * 0.9, 0, 1);
    let r, g, bl;
    if (t < 0.5) {
      const u = t * 2;
      r = X.lerp(GRASS[0][0], GRASS[1][0], u);
      g = X.lerp(GRASS[0][1], GRASS[1][1], u);
      bl = X.lerp(GRASS[0][2], GRASS[1][2], u);
    } else {
      const u = (t - 0.5) * 2;
      r = X.lerp(GRASS[1][0], GRASS[2][0], u);
      g = X.lerp(GRASS[1][1], GRASS[2][1], u);
      bl = X.lerp(GRASS[1][2], GRASS[2][2], u);
    }
    const yel = Math.max(0, b) * 0.3 + dryP * 0.32;
    out[0] = X.lerp(r, 158, yel);
    out[1] = X.lerp(g, 160, yel);
    out[2] = X.lerp(bl, 86, yel);
  }
  function drySoil(x, y, out) {
    const a = X.fbm(x * 0.028, y * 0.042, 3);
    const b = n2(x * 0.12, y * 0.17);
    const t = X.clamp(0.5 + a, 0, 1);
    out[0] = X.lerp(150, 190, t) + b * 12;
    out[1] = X.lerp(120, 160, t) + b * 10;
    out[2] = X.lerp(86, 122, t) + b * 8;
  }
  function freshSoil(x, y, out) {
    const a = X.fbm(x * 0.035, y * 0.05, 3);
    const t = X.clamp(0.5 + a, 0, 1);
    out[0] = X.lerp(100, 140, t);
    out[1] = X.lerp(74, 106, t);
    out[2] = X.lerp(50, 74, t);
  }
  function mudCol(x, y, out) {
    const a = X.fbm(x * 0.03, y * 0.045, 3);
    const t = X.clamp(0.5 + a, 0, 1);
    out[0] = X.lerp(118, 156, t);
    out[1] = X.lerp(100, 132, t);
    out[2] = X.lerp(70, 94, t);
  }

  T.paint = function (cam) {
    const t0 = performance.now();
    const Wd = cam.Wd,
      Hd = cam.Hd;
    const cv = document.createElement('canvas');
    cv.width = Wd;
    cv.height = Hd;
    const ctx = cv.getContext('2d');
    const k = cam.k;

    // ---------- base layer ----------
    const r = Math.max(2, Math.sqrt((cam.vw * cam.vh) / 560000));
    const bw = Math.ceil(cam.vw / r) + 3,
      bh = Math.ceil(cam.vh / r) + 3;
    const ox = cam.vx0 - r,
      oy = cam.vy0 - r;
    const H = new Float32Array(bw * bh);
    for (let j = 0; j < bh; j++) {
      const y = oy + j * r;
      for (let i = 0; i < bw; i++) H[j * bw + i] = X.heightAt(ox + i * r, Math.max(y, W.fenceBase - 30), true);
    }
    // blurred height for occlusion
    const HB = new Float32Array(bw * bh);
    (function () {
      const rad = Math.max(1, Math.round(9 / r));
      const tmp = new Float32Array(bw * bh);
      for (let j = 0; j < bh; j++) {
        let s = 0,
          c = 0;
        for (let i = -rad; i < bw + rad; i++) {
          const a = i + rad;
          if (a < bw) (s += H[j * bw + a]), c++;
          const b = i - rad - 1;
          if (b >= 0) (s -= H[j * bw + b]), c--;
          if (i >= 0 && i < bw) tmp[j * bw + i] = s / c;
        }
      }
      for (let i = 0; i < bw; i++) {
        let s = 0,
          c = 0;
        for (let j = -rad; j < bh + rad; j++) {
          const a = j + rad;
          if (a < bh) (s += tmp[a * bw + i]), c++;
          const b = j - rad - 1;
          if (b >= 0) (s -= tmp[b * bw + i]), c--;
          if (j >= 0 && j < bh) HB[j * bw + i] = s / c;
        }
      }
    })();

    const base = document.createElement('canvas');
    base.width = bw;
    base.height = bh;
    const bctx = base.getContext('2d');
    const img = bctx.createImageData(bw, bh);
    const px = img.data;
    const LIGHT = new Float32Array(bw * bh);
    const SOILW = new Float32Array(bw * bh);
    const L = W.L;
    const cA = [0, 0, 0],
      cB = [0, 0, 0];
    const sxs = 7 / (2 * r),
      sys = 5.6 / (2 * r * 1.29);
    for (let j = 1; j < bh - 1; j++) {
      const y = oy + j * r;
      for (let i = 1; i < bw - 1; i++) {
        const x = ox + i * r;
        const q = j * bw + i;
        const sx = (H[q + 1] - H[q - 1]) * sxs * 1.6,
          sy = (H[q + bw] - H[q - bw]) * sys * 1.6;
        const nl = 1 / Math.sqrt(sx * sx + sy * sy + 1);
        const ndl = (-sx * L[0] - sy * L[1] + L[2]) * nl;
        let lit = 0.42 + 0.58 * (ndl / L[2]);
        const ao = X.clamp((HB[q] - H[q]) * 0.22, -0.08, 0.32);
        lit *= 1 - ao;
        const m = X.material(x, y);
        // the grassy bank between the two levels faces us and sits a little in shade
        if (m.bank > 0) lit *= 1 - 0.1 * m.bank;
        // a sunny brow along the top edge of the bank
        lit *= 1 + 0.1 * Math.exp(-Math.pow((y - W.bankTop + 6) / 9, 2));
        LIGHT[q] = lit;
        // color
        grassCol(x, y, cA);
        let R = cA[0],
          G = cA[1],
          B = cA[2];
        if (m.bank > 0) {
          R *= 1 - 0.1 * m.bank;
          G *= 1 - 0.04 * m.bank;
          B *= 1 - 0.1 * m.bank;
        }
        if (m.dry > 0) {
          drySoil(x, y, cB);
          // thin worn grass at the edge of the bare patch
          const e = m.dry;
          R = X.lerp(R, cB[0], e);
          G = X.lerp(G, cB[1], e);
          B = X.lerp(B, cB[2], e);
        }
        if (m.rim > 0) {
          freshSoil(x, y, cB);
          const e = m.rim * 0.92;
          R = X.lerp(R, cB[0] + 14, e);
          G = X.lerp(G, cB[1] + 10, e);
          B = X.lerp(B, cB[2] + 6, e);
        }
        if (m.gully > 0) {
          freshSoil(x, y, cB);
          const e = m.gully;
          R = X.lerp(R, cB[0], e);
          G = X.lerp(G, cB[1], e);
          B = X.lerp(B, cB[2], e);
        }
        if (m.mud > 0) {
          mudCol(x, y, cB);
          const e = m.mud;
          R = X.lerp(R, cB[0], e);
          G = X.lerp(G, cB[1], e);
          B = X.lerp(B, cB[2], e);
        }
        SOILW[q] = 1 - m.grass;
        // warm sunlight, cool shade
        const o = q * 4;
        const sh = lit < 1 ? 1 - lit : 0;
        px[o] = X.clamp(R * lit - sh * 6, 0, 255);
        px[o + 1] = X.clamp(G * lit - sh * 2, 0, 255);
        px[o + 2] = X.clamp(B * lit + sh * 10, 0, 255);
        px[o + 3] = 255;
      }
    }
    bctx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    try {
      ctx.imageSmoothingQuality = 'high';
    } catch (e) {}
    // world->device: X = (wx - vx0)*k
    ctx.drawImage(base, 1, 1, bw - 2, bh - 2, (ox + r - cam.vx0) * k, (oy + r - cam.vy0) * k, (bw - 2) * r * k, (bh - 2) * r * k);

    const look = (x, y, arr) => {
      const i = Math.round((x - ox) / r),
        j = Math.round((y - oy) / r);
      if (i < 0 || j < 0 || i >= bw || j >= bh) return 1;
      return arr[j * bw + i];
    };

    ctx.setTransform(k, 0, 0, k, -cam.vx0 * k, -cam.vy0 * k);
    const rnd = X.mulberry32(99);
    const vx0 = cam.vx0,
      vy0 = Math.max(cam.vy0, W.fenceBase - 14),
      vx1 = cam.vx0 + cam.vw,
      vy1 = cam.vy0 + cam.vh;

    // ---------- soil grain ----------
    (function () {
      const count = Math.floor(((vx1 - vx0) * (vy1 - vy0)) / 5);
      for (let c = 0; c < count; c++) {
        const x = vx0 + rnd() * (vx1 - vx0),
          y = vy0 + rnd() * (vy1 - vy0);
        const s = look(x, y, SOILW);
        if (s < 0.5 || rnd() > s) continue;
        const lit = look(x, y, LIGHT);
        const v = rnd();
        const sz = 0.6 + rnd() * 1.4;
        if (v < 0.5) ctx.fillStyle = X.rgba(60 * lit, 44 * lit, 30 * lit, 0.25 + rnd() * 0.25);
        else ctx.fillStyle = X.rgba(225 * lit, 205 * lit, 170 * lit, 0.18 + rnd() * 0.25);
        ctx.fillRect(x, y, sz, sz * 0.7);
      }
    })();

    // ---------- cracks in the dry patch ----------
    (function () {
      ctx.lineCap = 'round';
      const Hh = W.hollow;
      for (let c = 0; c < 46; c++) {
        let a = rnd() * Math.PI * 2,
          rr = Math.sqrt(rnd()) * 0.8;
        let x = Hh.cx + Math.cos(a) * Hh.rx * rr,
          y = Hh.cy + Math.sin(a) * Hh.ry * rr;
        let dir = rnd() * Math.PI * 2;
        const steps = 4 + ((rnd() * 7) | 0);
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let s = 0; s < steps; s++) {
          dir += (rnd() - 0.5) * 1.2;
          x += Math.cos(dir) * (6 + rnd() * 9);
          y += Math.sin(dir) * (4 + rnd() * 6);
          if (X.hollowD(x, y) > 0.86) break;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(96,72,48,0.32)';
        ctx.lineWidth = 0.9 + rnd() * 0.6;
        ctx.stroke();
        ctx.translate(0.8, 0.9);
        ctx.strokeStyle = 'rgba(236,214,180,0.22)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
        ctx.translate(-0.8, -0.9);
      }
    })();

    // ---------- clods of dug earth along the pool and the trench ----------
    (function () {
      for (let c = 0; c < 900; c++) {
        let x, y;
        if (c < 520) {
          const a = rnd() * Math.PI * 2;
          const rr = 1.02 + rnd() * 0.32;
          x = W.pool.cx + Math.cos(a) * W.pool.rx * rr;
          y = W.pool.cy + Math.sin(a) * W.pool.ry * rr;
        } else {
          const P = W.gully.pts;
          const si = 1 + ((rnd() * (P.length - 2)) | 0);
          const t = rnd();
          const ax = P[si][0],
            ay = P[si][1],
            bx = P[si + 1][0],
            by = P[si + 1][1];
          const side = rnd() < 0.5 ? -1 : 1;
          const g = X.gullyQ(ax + (bx - ax) * t, ay + (by - ay) * t);
          const off = g.hw * (1.05 + rnd() * 0.8) * side;
          x = ax + (bx - ax) * t - g.ty * off;
          y = ay + (by - ay) * t + g.tx * off * 0.8;
        }
        const m = X.material(x, y);
        if (m.rim + m.gully < 0.35) continue;
        const lit = look(x, y, LIGHT);
        const s = 1.2 + rnd() * rnd() * 5.5;
        const col = [118 + rnd() * 40, 90 + rnd() * 30, 60 + rnd() * 20];
        X.blob(ctx, x + s * 0.6, y + s * 0.35, s * 1.1, s * 0.6, 0.3);
        ctx.fillStyle = X.css(X.shade(col, lit * 0.9));
        X.ell(ctx, x, y, s, s * 0.7, rnd());
        ctx.fill();
        ctx.fillStyle = X.css(X.shade(col, lit * 1.18), 0.8);
        X.ell(ctx, x - s * 0.25, y - s * 0.22, s * 0.55, s * 0.35, rnd());
        ctx.fill();
      }
    })();

    // ---------- grass blades ----------
    (function () {
      const NB = 6,
        NL = 4;
      const buckets = [];
      for (let i = 0; i < NB * NL; i++) buckets.push([]);
      const step = Math.max(2.4, 1.9 / k);
      const cols = [
        [58, 92, 34],
        [80, 118, 42],
        [102, 140, 54],
        [126, 158, 64],
        [150, 170, 82],
        [168, 166, 92],
      ];
      for (let y = vy0; y < vy1; y += step) {
        for (let x = vx0; x < vx1; x += step) {
          const jx = x + (rnd() - 0.5) * step * 1.6,
            jy = y + (rnd() - 0.5) * step * 1.6;
          const s = look(jx, jy, SOILW);
          if (s > 0.92 || rnd() < s * 1.1) continue;
          const lit = look(jx, jy, LIGHT);
          const nv = n2(jx * 0.03, jy * 0.04);
          let ci = Math.floor(X.clamp(2.5 + nv * 2.2 + (rnd() - 0.5) * 2.6, 0, NB - 0.01));
          let li = Math.floor(X.clamp((lit - 0.55) * 4.2, 0, NL - 0.01));
          const len = (3.2 + rnd() * 4.2) * (1 + 0.35 * look(jx, jy, LIGHT) * 0);
          const lean = (rnd() - 0.5) * 3.2 + 0.6;
          buckets[ci * NL + li].push(jx, jy, lean, len);
        }
      }
      ctx.lineCap = 'round';
      const lw = Math.max(0.55, 1.05 / k);
      for (let ci = 0; ci < NB; ci++) {
        for (let li = 0; li < NL; li++) {
          const arr = buckets[ci * NL + li];
          if (!arr.length) continue;
          const f = 0.62 + li * 0.18;
          const c = cols[ci];
          ctx.strokeStyle = X.rgba(c[0] * f, c[1] * f, c[2] * f, 0.9);
          ctx.lineWidth = lw;
          ctx.beginPath();
          for (let q = 0; q < arr.length; q += 4) {
            const x = arr[q],
              y = arr[q + 1],
              l = arr[q + 2],
              h = arr[q + 3];
            ctx.moveTo(x, y);
            ctx.quadraticCurveTo(x + l * 0.2, y - h * 0.6, x + l, y - h);
          }
          ctx.stroke();
        }
      }
    })();

    // ---------- clover patches & flowers ----------
    (function () {
      for (let c = 0; c < 2600; c++) {
        const x = vx0 + rnd() * (vx1 - vx0),
          y = vy0 + 14 + rnd() * (vy1 - vy0 - 14);
        const pz = n1(x * 0.006 + 30, y * 0.009 + 12);
        if (pz < 0.28) continue;
        if (look(x, y, SOILW) > 0.2) continue;
        const lit = look(x, y, LIGHT);
        const s = 1.6 + rnd() * 1.2;
        for (let l = 0; l < 3; l++) {
          const a = (l / 3) * Math.PI * 2 + rnd();
          ctx.fillStyle = X.rgba(70 * lit, 120 * lit, 52 * lit, 0.95);
          X.ell(ctx, x + Math.cos(a) * s * 0.9, y + Math.sin(a) * s * 0.6, s, s * 0.7, a);
          ctx.fill();
        }
        if (rnd() < 0.05) {
          // white clover flower
          const fx = x + 2,
            fy = y - 6;
          ctx.strokeStyle = 'rgba(90,120,60,0.9)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(fx, fy);
          ctx.stroke();
          const g = ctx.createRadialGradient(fx - 1, fy - 1, 0.5, fx, fy, 4.2);
          g.addColorStop(0, 'rgba(255,255,250,1)');
          g.addColorStop(0.7, 'rgba(240,238,228,1)');
          g.addColorStop(1, 'rgba(200,196,180,0.9)');
          ctx.fillStyle = g;
          X.ell(ctx, fx, fy, 4, 3.4, 0);
          ctx.fill();
        }
      }
      // dandelions
      const spots = [
        [170, 560],
        [236, 610],
        [1180, 860],
        [1245, 905],
        [1400, 560],
        [1010, 950],
        [140, 1000],
        [470, 250],
        [1290, 400],
        [1460, 820],
        [1530, 1010],
        [60, 420],
      ];
      for (const [x, y] of spots) {
        if (x < vx0 - 20 || x > vx1 + 20 || y < vy0 || y > vy1 + 10) continue;
        // rosette leaves
        for (let l = 0; l < 6; l++) {
          const a = (l / 6) * Math.PI * 2 + 0.4;
          ctx.fillStyle = 'rgba(66,110,40,0.95)';
          X.ell(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 3.5, 7, 2, a);
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(96,130,60,1)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 2, y - 7, x + 1, y - 13);
        ctx.stroke();
        X.blob(ctx, x + 6, y - 1, 7, 3, 0.25);
        const fx = x + 1,
          fy = y - 14;
        for (let p = 0; p < 22; p++) {
          const a = (p / 22) * Math.PI * 2;
          ctx.fillStyle = p % 2 ? '#f4c21c' : '#ffd93a';
          X.ell(ctx, fx + Math.cos(a) * 3.2, fy + Math.sin(a) * 2.4, 3.2, 1, a);
          ctx.fill();
        }
        ctx.fillStyle = '#e8a90e';
        X.ell(ctx, fx, fy, 2.2, 1.7, 0);
        ctx.fill();
      }
    })();

    // ---------- pebbles ----------
    (function () {
      for (let c = 0; c < 1400; c++) {
        const x = vx0 + rnd() * (vx1 - vx0),
          y = vy0 + rnd() * (vy1 - vy0);
        const m = X.material(x, y);
        const soil = 1 - m.grass;
        if (rnd() > soil * 0.55) continue;
        const lit = look(x, y, LIGHT);
        const s = 1.3 + rnd() * rnd() * 5;
        const g = 115 + rnd() * 70;
        const col = [g + rnd() * 18, g - 4 + rnd() * 12, g - 12 + rnd() * 10];
        X.blob(ctx, x + s * 0.55, y + s * 0.4, s * 1.2, s * 0.7, 0.35);
        const a = rnd() * 3;
        const gr = ctx.createRadialGradient(x - s * 0.35, y - s * 0.35, s * 0.1, x, y, s * 1.1);
        gr.addColorStop(0, X.css(X.shade(col, lit * 1.25)));
        gr.addColorStop(1, X.css(X.shade(col, lit * 0.7)));
        ctx.fillStyle = gr;
        X.ell(ctx, x, y, s, s * 0.72, a);
        ctx.fill();
      }
      // leaves and twigs on the pool bottom
      for (let c = 0; c < 26; c++) {
        const a = rnd() * Math.PI * 2,
          rr = Math.sqrt(rnd()) * 0.85;
        const x = W.pool.cx + Math.cos(a) * W.pool.rx * rr,
          y = W.pool.cy + Math.sin(a) * W.pool.ry * rr;
        drawLeaf(ctx, x, y, 5 + rnd() * 3, rnd() * 6, rnd() < 0.5 ? [120, 92, 46] : [96, 84, 40], 0.85);
      }
    })();

    // ---------- stepping stones ----------
    (function () {
      const stones = [
        [118, 905, 44, 22],
        [214, 962, 40, 20],
        [1120, 1010, 46, 22],
        [1225, 972, 40, 19],
      ];
      for (const [x, y, rx, ry] of stones) {
        if (x + rx < vx0 || x - rx > vx1 || y - ry > vy1) continue;
        X.blob(ctx, x + 8, y + 7, rx * 1.1, ry * 1.1, 0.45);
        const g = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
        g.addColorStop(0, '#b7b2a8');
        g.addColorStop(1, '#8a857b');
        ctx.fillStyle = g;
        ctx.beginPath();
        for (let a = 0; a <= 24; a++) {
          const t = (a / 24) * Math.PI * 2;
          const w = 1 + 0.08 * n1(Math.cos(t) * 2 + x, Math.sin(t) * 2 + y);
          ctx.lineTo(x + Math.cos(t) * rx * w, y + Math.sin(t) * ry * w);
        }
        ctx.fill();
        for (let s = 0; s < 70; s++) {
          ctx.fillStyle = rnd() < 0.5 ? 'rgba(70,66,60,0.25)' : 'rgba(230,226,216,0.25)';
          const a = rnd() * Math.PI * 2,
            rr = Math.sqrt(rnd()) * 0.9;
          ctx.fillRect(x + Math.cos(a) * rx * rr, y + Math.sin(a) * ry * rr, 1.2, 1);
        }
      }
    })();

    // ---------- background: sky, trees, fence, hedge ----------
    paintBackground(ctx, cam, rnd);
    // ---------- props ----------
    paintFaucetAndHose(ctx);
    paintBucket(ctx, 1132, 296);
    paintShovel(ctx, 1012, 322);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    T.ms = performance.now() - t0;
    return cv;
  };

  function drawLeaf(ctx, x, y, s, a, col, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.65);
    ctx.rotate(a);
    ctx.fillStyle = X.css(col, alpha);
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.quadraticCurveTo(0, -s * 0.6, s, 0);
    ctx.quadraticCurveTo(0, s * 0.6, -s, 0);
    ctx.fill();
    ctx.strokeStyle = X.css(X.shade(col, 0.7), alpha);
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.lineTo(s * 1.2, 0);
    ctx.stroke();
    ctx.restore();
  }
  T.drawLeaf = drawLeaf;

  function paintBackground(ctx, cam, rnd) {
    const x0 = cam.vx0 - 10,
      x1 = cam.vx0 + cam.vw + 10;
    const fb = W.fenceBase,
      ft = 54;
    if (cam.vy0 > fb) return;
    // sky
    const sg = ctx.createLinearGradient(0, Math.min(cam.vy0, -200), 0, ft + 40);
    sg.addColorStop(0, '#6fa9dc');
    sg.addColorStop(0.7, '#a9d0ec');
    sg.addColorStop(1, '#d9ecf6');
    ctx.fillStyle = sg;
    ctx.fillRect(x0, cam.vy0 - 10, x1 - x0, ft + 60 - cam.vy0);
    // soft clouds
    for (let c = 0; c < 9; c++) {
      const cx = x0 + rnd() * (x1 - x0),
        cy = Math.min(ft - 40, cam.vy0 + 30 + rnd() * (ft - cam.vy0) * 0.6);
      for (let p = 0; p < 7; p++) {
        const g = ctx.createRadialGradient(cx + p * 22 - 60, cy + Math.sin(p) * 8, 0, cx + p * 22 - 60, cy + Math.sin(p) * 8, 40 + rnd() * 20);
        g.addColorStop(0, 'rgba(255,255,255,0.55)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - 160, cy - 70, 340, 140);
      }
    }
    // distant tree masses behind the fence
    const trees = [
      [80, 40, 170],
      [300, 10, 140],
      [520, 46, 110],
      [1080, 30, 130],
      [1300, 0, 180],
      [1520, 30, 150],
      [-150, 20, 160],
      [1750, 20, 170],
    ];
    for (const [tx, ty, tr] of trees) {
      if (tx + tr < x0 || tx - tr > x1) continue;
      for (let p = 0; p < 160; p++) {
        const a = rnd() * Math.PI * 2,
          rr = Math.sqrt(rnd()) * tr;
        const x = tx + Math.cos(a) * rr,
          y = ty + Math.sin(a) * rr * 0.75;
        if (y > ft + 30) continue;
        const lit = 0.55 + 0.45 * X.clamp((-Math.cos(a) * 0.6 - Math.sin(a) * 0.8) * (rr / tr), -1, 1);
        const s = 10 + rnd() * 16;
        const g = ctx.createRadialGradient(x - s * 0.3, y - s * 0.3, 0, x, y, s);
        g.addColorStop(0, X.rgba(70 * lit + 30, 110 * lit + 30, 50 * lit + 20, 0.95));
        g.addColorStop(1, X.rgba(40 * lit + 15, 70 * lit + 15, 32 * lit + 10, 0));
        ctx.fillStyle = g;
        ctx.fillRect(x - s, y - s, s * 2, s * 2);
      }
    }
    // wooden fence (cedar boards)
    const bwid = 24;
    for (let x = Math.floor(x0 / bwid) * bwid; x < x1; x += bwid) {
      const tone = 0.85 + rnd() * 0.25;
      const g = ctx.createLinearGradient(x, 0, x + bwid, 0);
      g.addColorStop(0, X.rgb(128 * tone, 104 * tone, 78 * tone));
      g.addColorStop(0.5, X.rgb(146 * tone, 120 * tone, 90 * tone));
      g.addColorStop(1, X.rgb(116 * tone, 94 * tone, 70 * tone));
      ctx.fillStyle = g;
      const top = ft + (rnd() - 0.5) * 2;
      ctx.fillRect(x, top, bwid - 1.5, fb - top);
      // grain
      ctx.strokeStyle = X.rgba(80, 60, 42, 0.22);
      ctx.lineWidth = 0.7;
      for (let gq = 0; gq < 5; gq++) {
        const gx = x + 3 + rnd() * (bwid - 7);
        ctx.beginPath();
        ctx.moveTo(gx, top);
        for (let yy = top; yy < fb; yy += 12) ctx.lineTo(gx + Math.sin(yy * 0.05 + gq) * 1.3, yy);
        ctx.stroke();
      }
      if (rnd() < 0.25) {
        ctx.fillStyle = 'rgba(70,50,34,0.5)';
        X.ell(ctx, x + 6 + rnd() * 10, top + 20 + rnd() * 50, 2.4, 3.4, 0);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(40,30,22,0.55)';
      ctx.fillRect(x + bwid - 1.5, top, 1.5, fb - top);
    }
    // top rail + its shadow
    ctx.fillStyle = '#7d6347';
    ctx.fillRect(x0, ft - 6, x1 - x0, 8);
    ctx.fillStyle = 'rgba(255,240,210,0.25)';
    ctx.fillRect(x0, ft - 6, x1 - x0, 2);
    ctx.fillStyle = 'rgba(30,20,10,0.25)';
    ctx.fillRect(x0, ft + 2, x1 - x0, 5);
    // hedge (azalea) along the bottom of the fence
    const hedgeTop = (x) => 128 + 10 * n1(x * 0.012, 3.3) + 5 * n2(x * 0.05, 1.1);
    // dark interior
    ctx.fillStyle = '#2f4a22';
    ctx.beginPath();
    ctx.moveTo(x0, fb + 10);
    for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, hedgeTop(x) + 6);
    ctx.lineTo(x1, fb + 10);
    ctx.closePath();
    ctx.fill();
    // leaves
    const nLeaves = Math.floor((x1 - x0) * 3.2);
    for (let c = 0; c < nLeaves; c++) {
      const x = x0 + rnd() * (x1 - x0);
      const top = hedgeTop(x);
      const y = top + Math.pow(rnd(), 0.8) * (fb + 6 - top);
      const v = (y - top) / (fb - top); // 0 top .. 1 bottom
      const lit = 1.15 - v * 0.65 + (rnd() - 0.5) * 0.25;
      const s = 3 + rnd() * 3.5;
      const a = rnd() * Math.PI;
      ctx.fillStyle = X.rgb(X.clamp(62 * lit, 0, 255), X.clamp(108 * lit, 0, 255), X.clamp(44 * lit, 0, 255));
      X.ell(ctx, x, y, s, s * 0.45, a);
      ctx.fill();
    }
    // azalea flowers
    for (let c = 0; c < (x1 - x0) * 0.16; c++) {
      const x = x0 + rnd() * (x1 - x0);
      const top = hedgeTop(x);
      const y = top + 4 + rnd() * (fb - top - 22);
      const pink = rnd() < 0.7;
      const base = pink ? [236, 112, 160] : [250, 240, 244];
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 + rnd();
        ctx.fillStyle = X.css(X.shade(base, 0.9 + rnd() * 0.15));
        X.ell(ctx, x + Math.cos(a) * 3, y + Math.sin(a) * 2.4, 3.2, 2.2, a);
        ctx.fill();
      }
      ctx.fillStyle = pink ? '#b8406e' : '#d8c070';
      X.ell(ctx, x, y, 1.2, 1, 0);
      ctx.fill();
    }
    // contact shadow under the hedge
    const shg = ctx.createLinearGradient(0, fb - 6, 0, fb + 22);
    shg.addColorStop(0, 'rgba(20,32,10,0.5)');
    shg.addColorStop(1, 'rgba(20,32,10,0)');
    ctx.fillStyle = shg;
    ctx.fillRect(x0, fb - 6, x1 - x0, 28);
  }

  function paintFaucetAndHose(ctx) {
    const F = W.faucet;
    // post shadow
    X.blob(ctx, F.x + 26, F.y + 6, 30, 9, 0.4);
    // concrete post
    const px = F.x - 11,
      top = F.y - 96;
    const g = ctx.createLinearGradient(px, 0, px + 22, 0);
    g.addColorStop(0, '#d9d6cf');
    g.addColorStop(0.55, '#c3c0b8');
    g.addColorStop(1, '#9d9a92');
    ctx.fillStyle = g;
    ctx.fillRect(px, top, 22, 96);
    ctx.fillStyle = '#e8e6e0';
    ctx.fillRect(px - 1, top - 4, 24, 5);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let i = 0; i < 40; i++) ctx.fillRect(px + Math.random() * 20, top + Math.random() * 94, 1.2, 1.2);
    // brass faucet
    const fy = top + 20;
    ctx.fillStyle = '#b48a3c';
    ctx.fillRect(px + 6, fy - 4, 10, 8);
    const bg = ctx.createLinearGradient(0, fy - 4, 0, fy + 6);
    bg.addColorStop(0, '#f1d28a');
    bg.addColorStop(1, '#a37a30');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(px + 14, fy - 3);
    ctx.lineTo(px + 30, fy - 1);
    ctx.lineTo(px + 31, fy + 8);
    ctx.lineTo(px + 26, fy + 8);
    ctx.lineTo(px + 25, fy + 3);
    ctx.lineTo(px + 14, fy + 3);
    ctx.closePath();
    ctx.fill();
    // handle
    ctx.fillStyle = '#c9a457';
    X.ell(ctx, px + 12, fy - 9, 8, 2.6, 0);
    ctx.fill();
    ctx.fillStyle = '#8c6a2a';
    ctx.fillRect(px + 11, fy - 9, 2, 6);
    // hose path
    const pts = [
      [px + 28, fy + 8],
      [px + 30, fy + 26],
      [px + 24, F.y - 8],
      [F.x + 30, F.y + 22],
      [F.x + 90, F.y + 44],
      [F.x + 150, F.y + 62],
      [W.hoseNozzle.x - 30, W.hoseNozzle.y - 4],
      [W.hoseNozzle.x - 10, W.hoseNozzle.y],
    ];
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2,
          my = (pts[i][1] + pts[i + 1][1]) / 2;
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.save();
    ctx.translate(4, 4);
    path();
    ctx.strokeStyle = 'rgba(20,30,10,0.28)';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.restore();
    path();
    ctx.strokeStyle = '#2f7d3a';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.save();
    ctx.translate(-0.9, -1.4);
    path();
    ctx.strokeStyle = 'rgba(160,220,150,0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    // nozzle on a flat stone
    const N = W.hoseNozzle;
    X.blob(ctx, N.x + 2, N.y + 8, 22, 8, 0.4);
    const sg = ctx.createLinearGradient(N.x - 20, N.y, N.x + 10, N.y + 14);
    sg.addColorStop(0, '#bdb7ab');
    sg.addColorStop(1, '#7e796f');
    ctx.fillStyle = sg;
    X.ell(ctx, N.x - 8, N.y + 6, 20, 8, 0.1);
    ctx.fill();
    const ng = ctx.createLinearGradient(0, N.y - 4, 0, N.y + 4);
    ng.addColorStop(0, '#f4d47e');
    ng.addColorStop(1, '#9c7428');
    ctx.fillStyle = ng;
    ctx.save();
    ctx.translate(N.x - 12, N.y);
    ctx.rotate(0.22);
    ctx.fillRect(0, -3.5, 16, 7);
    ctx.fillRect(14, -2.5, 6, 5);
    ctx.restore();
  }

  function paintBucket(ctx, x, y) {
    X.blob(ctx, x + 20, y + 22, 34, 11, 0.42);
    // body
    const g = ctx.createLinearGradient(x - 22, 0, x + 22, 0);
    g.addColorStop(0, '#f05a4a');
    g.addColorStop(0.45, '#e33b2e');
    g.addColorStop(1, '#a71f18');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - 22, y - 26);
    ctx.lineTo(x + 22, y - 26);
    ctx.lineTo(x + 17, y + 14);
    ctx.quadraticCurveTo(x, y + 20, x - 17, y + 14);
    ctx.closePath();
    ctx.fill();
    // rim & inside
    ctx.fillStyle = '#7a160f';
    X.ell(ctx, x, y - 26, 22, 8, 0);
    ctx.fill();
    ctx.fillStyle = '#5a5040';
    X.ell(ctx, x, y - 24.5, 18.5, 6, 0);
    ctx.fill();
    ctx.strokeStyle = '#f37a6c';
    ctx.lineWidth = 2.4;
    X.ell(ctx, x, y - 26, 22, 8, 0);
    ctx.stroke();
    // handle
    ctx.strokeStyle = '#d8d4cc';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 21, y - 22);
    ctx.quadraticCurveTo(x - 6, y + 4, x + 21, y - 22);
    ctx.stroke();
    // highlight
    ctx.fillStyle = 'rgba(255,220,210,0.35)';
    ctx.fillRect(x - 15, y - 18, 4, 28);
  }

  function paintShovel(ctx, x, y) {
    X.blob(ctx, x + 10, y + 6, 40, 9, 0.38);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.28);
    // handle
    const hg = ctx.createLinearGradient(0, -4, 0, 4);
    hg.addColorStop(0, '#ffe07a');
    hg.addColorStop(1, '#d19b1c');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-34, -3.5, 30, 7, 3) : ctx.rect(-34, -3.5, 30, 7);
    ctx.fill();
    // blade
    const bg = ctx.createLinearGradient(0, -10, 0, 10);
    bg.addColorStop(0, '#5aa6f0');
    bg.addColorStop(1, '#1f5fb0');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(6, -10);
    ctx.quadraticCurveTo(30, -10, 34, 0);
    ctx.quadraticCurveTo(30, 10, 6, 10);
    ctx.lineTo(-6, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.moveTo(8, -7);
    ctx.quadraticCurveTo(26, -8, 29, -2);
    ctx.lineTo(10, -3);
    ctx.fill();
    // some soil on the blade
    ctx.fillStyle = 'rgba(110,80,52,0.8)';
    X.ell(ctx, 26, 3, 5, 3, 0.3);
    ctx.fill();
    ctx.restore();
  }

  // fine terrain height over the sim rectangle (16-bit in R,G)
  T.heightTex = function () {
    const C = W.sim;
    const step = 2.5;
    const rx = C.x0,
      ry = C.y0,
      rw = C.nx * C.cw,
      rh = C.ny * C.ch;
    const w = Math.ceil(rw / step),
      h = Math.ceil(rh / step);
    const data = new Uint8Array(w * h * 4);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const x = rx + (i + 0.5) * (rw / w),
          y = ry + (j + 0.5) * (rh / h);
        let v = X.heightAt(x, y, true);
        let q = Math.round((v / 16) * 65535);
        q = q < 0 ? 0 : q > 65535 ? 65535 : q;
        const o = (j * w + i) * 4;
        data[o] = q >> 8;
        data[o + 1] = q & 255;
        data[o + 3] = 255;
      }
    }
    return { data, w, h, rect: [rx, ry, rw, rh] };
  };
})();
