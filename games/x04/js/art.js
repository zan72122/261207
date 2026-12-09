'use strict';
// 絵づくり：スプライト生成と背景の事前描画
(function () {
  const G = window.G;
  const A = (G.Art = {});
  const { rng, mix, rgb, clamp } = G;
  const TAU = Math.PI * 2;

  function mk(w, h) {
    const cv = document.createElement('canvas');
    cv.width = Math.max(2, Math.ceil(w));
    cv.height = Math.max(2, Math.ceil(h));
    return { cv, c: cv.getContext('2d') };
  }
  A.mk = mk;

  // ワールド単位の大きさ ww×wh、原点(アンカー)を ax,ay に置いたスプライト
  function makeSprite(ww, wh, ax, ay, ps, fn) {
    const pw = Math.max(2, Math.ceil(ww * ps));
    const ph = Math.max(2, Math.ceil(wh * ps));
    const { cv, c } = mk(pw, ph);
    const sx = pw / ww;
    const sy = ph / wh;
    c.setTransform(sx, 0, 0, sy, ax * sx, ay * sy);
    fn(c);
    return { cv, w: ww, h: wh, ax, ay };
  }
  A.makeSprite = makeSprite;
  A.blit = (ctx, sp, x, y, s) => {
    s = s || 1;
    ctx.drawImage(sp.cv, x - sp.ax * s, y - sp.ay * s, sp.w * s, sp.h * s);
  };

  // ---------------------------------------------------------------- 木の実
  function drawAcorn(c, long, tone) {
    c.scale(1.3, 1.3);
    const nrx = long ? 6.4 : 8.0;
    const nry = long ? 10.2 : 8.8;
    const ncy = long ? 3.2 : 2.6;
    // 実
    let g = c.createRadialGradient(-nrx * 0.45, ncy - nry * 0.4, 0.4, 0, ncy + 1, nry * 1.2);
    g.addColorStop(0, tone[0]);
    g.addColorStop(0.45, tone[1]);
    g.addColorStop(1, tone[2]);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-nrx, ncy - nry * 0.35);
    c.bezierCurveTo(-nrx, ncy + nry * 0.6, -nrx * 0.4, ncy + nry * 1.0, 0, ncy + nry * 1.06);
    c.bezierCurveTo(nrx * 0.4, ncy + nry * 1.0, nrx, ncy + nry * 0.6, nrx, ncy - nry * 0.35);
    c.bezierCurveTo(nrx, ncy - nry * 0.95, -nrx, ncy - nry * 0.95, -nrx, ncy - nry * 0.35);
    c.fill();
    // 縦すじ
    c.strokeStyle = 'rgba(50,28,8,0.22)';
    c.lineWidth = 0.45;
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.moveTo(i * nrx * 0.32, ncy - nry * 0.4);
      c.quadraticCurveTo(i * nrx * 0.4, ncy + nry * 0.4, i * nrx * 0.12, ncy + nry * 0.98);
      c.stroke();
    }
    // とがった先
    c.fillStyle = '#3a230e';
    c.beginPath();
    c.ellipse(0, ncy + nry * 1.04, 1.1, 1.5, 0, 0, TAU);
    c.fill();
    // つや
    c.fillStyle = 'rgba(255,240,215,0.45)';
    c.beginPath();
    c.ellipse(-nrx * 0.45, ncy + nry * 0.05, nrx * 0.2, nry * 0.42, 0.18, 0, TAU);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)';
    c.beginPath();
    c.ellipse(-nrx * 0.42, ncy - nry * 0.12, nrx * 0.09, nry * 0.16, 0.18, 0, TAU);
    c.fill();
    // ぼうし
    const crx = nrx * 1.14;
    const cry = long ? 4.4 : 5.4;
    const ccy = ncy - nry * 0.5;
    g = c.createLinearGradient(0, ccy - cry * 1.3, 0, ccy + cry);
    g.addColorStop(0, '#b29a70');
    g.addColorStop(0.55, '#8a7450');
    g.addColorStop(1, '#5a4a30');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-crx, ccy);
    c.bezierCurveTo(-crx, ccy - cry * 1.5, crx, ccy - cry * 1.5, crx, ccy);
    c.quadraticCurveTo(0, ccy + cry * 0.75, -crx, ccy);
    c.fill();
    // うろこもよう
    c.lineWidth = 0.5;
    for (let row = 0; row < 3; row++) {
      const yy = ccy - cry * 0.85 + row * cry * 0.5;
      const span = crx * (0.55 + row * 0.18);
      const n = 4 + row;
      for (let i = 0; i < n; i++) {
        const xx = -span + (i + 0.5) * ((span * 2) / n);
        c.strokeStyle = row % 2 ? 'rgba(70,55,30,0.55)' : 'rgba(205,185,140,0.5)';
        c.beginPath();
        c.arc(xx, yy, 1.4, 0.1, Math.PI - 0.1);
        c.stroke();
      }
    }
    c.strokeStyle = 'rgba(60,45,25,0.6)';
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(-crx, ccy);
    c.quadraticCurveTo(0, ccy + cry * 0.75, crx, ccy);
    c.stroke();
    // じく
    c.fillStyle = '#5b4228';
    c.fillRect(-0.8, ccy - cry * 1.25, 1.6, 2.2);
  }

  function applePath(c, R) {
    c.beginPath();
    c.moveTo(0, -R * 0.7);
    c.bezierCurveTo(R * 0.35, -R * 1.05, R * 1.05, -R * 0.95, R * 1.0, -R * 0.1);
    c.bezierCurveTo(R * 0.97, R * 0.62, R * 0.55, R * 1.0, R * 0.12, R * 0.95);
    c.quadraticCurveTo(0, R * 0.9, -R * 0.12, R * 0.95);
    c.bezierCurveTo(-R * 0.55, R * 1.0, -R * 0.97, R * 0.62, -R * 1.0, -R * 0.1);
    c.bezierCurveTo(-R * 1.05, -R * 0.95, -R * 0.35, -R * 1.05, 0, -R * 0.7);
  }

  function drawApple(c, v) {
    const R = v === 2 ? 10.5 : 11.5;
    const reds = [
      ['#ff7a62', '#d22a20', '#7a0e0b'],
      ['#ff8a5a', '#d8402a', '#80180e'],
      ['#ff6f6a', '#c82430', '#6e0c14'],
    ][v];
    applePath(c, R);
    let g = c.createRadialGradient(-R * 0.35, -R * 0.32, R * 0.08, 0, R * 0.05, R * 1.15);
    g.addColorStop(0, reds[0]);
    g.addColorStop(0.5, reds[1]);
    g.addColorStop(1, reds[2]);
    c.fillStyle = g;
    c.fill();
    c.save();
    applePath(c, R);
    c.clip();
    // 黄色っぽいほお
    g = c.createRadialGradient(R * 0.55, R * 0.4, 0, R * 0.55, R * 0.4, R * 0.85);
    g.addColorStop(0, 'rgba(242,206,90,0.6)');
    g.addColorStop(1, 'rgba(242,206,90,0)');
    c.fillStyle = g;
    c.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);
    // こまかい縦じま
    c.strokeStyle = 'rgba(110,10,10,0.18)';
    c.lineWidth = 0.5;
    for (let i = -4; i <= 4; i++) {
      c.beginPath();
      c.moveTo(i * R * 0.18, -R * 0.75);
      c.quadraticCurveTo(i * R * 0.26, 0, i * R * 0.12, R * 0.95);
      c.stroke();
    }
    // 下側の影
    g = c.createLinearGradient(0, R * 0.2, 0, R);
    g.addColorStop(0, 'rgba(40,0,0,0)');
    g.addColorStop(1, 'rgba(40,0,0,0.25)');
    c.fillStyle = g;
    c.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);
    c.restore();
    // くぼみ
    g = c.createRadialGradient(0, -R * 0.66, 0, 0, -R * 0.66, R * 0.32);
    g.addColorStop(0, 'rgba(60,20,0,0.55)');
    g.addColorStop(1, 'rgba(60,20,0,0)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(0, -R * 0.66, R * 0.34, R * 0.2, 0, 0, TAU);
    c.fill();
    // ハイライト
    c.fillStyle = 'rgba(255,255,255,0.22)';
    c.beginPath();
    c.ellipse(-R * 0.42, -R * 0.3, R * 0.3, R * 0.42, -0.5, 0, TAU);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.8)';
    c.beginPath();
    c.ellipse(-R * 0.45, -R * 0.4, R * 0.1, R * 0.16, -0.5, 0, TAU);
    c.fill();
    // じく
    c.strokeStyle = '#5a3a1a';
    c.lineWidth = 1.3;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, -R * 0.68);
    c.quadraticCurveTo(R * 0.06, -R * 1.1, R * 0.3, -R * 1.35);
    c.stroke();
    if (v === 0) {
      // 葉っぱつき
      c.save();
      c.translate(R * 0.22, -R * 1.18);
      c.rotate(-0.5);
      g = c.createLinearGradient(0, -3, 0, 3);
      g.addColorStop(0, '#7fb24a');
      g.addColorStop(1, '#3f6e24');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(5, -4.5, 11, 0);
      c.quadraticCurveTo(5, 4, 0, 0);
      c.fill();
      c.strokeStyle = 'rgba(40,70,20,0.6)';
      c.lineWidth = 0.4;
      c.beginPath();
      c.moveTo(0.5, 0);
      c.lineTo(10, 0);
      c.stroke();
      c.restore();
    }
  }

  A.buildFruits = function (ps) {
    const p = Math.min(ps * 1.3, 4.5);
    const tones = [
      ['#d4a266', '#9c6531', '#4e2c10'],
      ['#caa46a', '#8f6a35', '#493114'],
      ['#c28c50', '#85511f', '#40220a'],
    ];
    const fr = [];
    for (const long of [false, true])
      for (const t of tones)
        fr.push({ kind: 'acorn', r: long ? 10.6 : 11.4, sp: makeSprite(37, 47, 18.5, 21, p, (c) => drawAcorn(c, long, t)) });
    for (let i = 0; i < 3; i++) fr.push({ kind: 'apple', r: i === 2 ? 10.5 : 11.5, sp: makeSprite(36, 44, 18, 22, p, (c) => drawApple(c, i)) });
    A.fruits = fr;
    A.acornKinds = [0, 1, 2, 3, 4, 5];
    A.appleKinds = [6, 7, 8];
  };

  // ---------------------------------------------------------------- 葉のかたまり
  const PAL = {
    oak: {
      base: [[86, 116, 48], [102, 132, 54], [118, 144, 58], [94, 122, 50], [110, 128, 52]],
      hi: [190, 200, 112],
      dark: [36, 54, 26],
      aut: [[196, 164, 72], [182, 132, 56], [162, 150, 64], [208, 184, 98], [168, 110, 52]],
      autP: 0.2,
      len: 11,
      wid: 4.0,
    },
    apple: {
      base: [[56, 102, 44], [72, 120, 50], [88, 134, 58], [64, 110, 48], [80, 116, 50]],
      hi: [164, 202, 116],
      dark: [26, 50, 24],
      aut: [[150, 160, 72], [176, 168, 86]],
      autP: 0.05,
      len: 9.5,
      wid: 5.2,
    },
  };
  A.PAL = PAL;

  function leafAt(c, x, y, a, len, wid) {
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const hx = (len / 2) * ca;
    const hy = (len / 2) * sa;
    const wx = -wid * sa;
    const wy = wid * ca;
    const mx = x - ca * len * 0.08;
    const my = y - sa * len * 0.08;
    c.beginPath();
    c.moveTo(x - hx, y - hy);
    c.quadraticCurveTo(mx + wx, my + wy, x + hx, y + hy);
    c.quadraticCurveTo(mx - wx, my - wy, x - hx, y - hy);
  }

  function makeClump(R, pal, seed, ps, back, Lx) {
    const S = R * 2.4;
    return makeSprite(S, S, S / 2, S / 2, ps, (c) => {
      const r = rng(seed);
      const g = c.createRadialGradient(R * 0.05, R * 0.12, R * 0.1, 0, 0, R * 0.74);
      g.addColorStop(0, rgb(G.mul(pal.dark, 0.85)));
      g.addColorStop(0.8, rgb(pal.dark, 0.95));
      g.addColorStop(1, rgb(pal.dark, 0));
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(0, 0, R * 0.74, R * 0.66, 0, 0, TAU);
      c.fill();
      const n = Math.floor(R * R * 0.085);
      const leaves = [];
      const ph = r() * 6;
      for (let i = 0; i < n; i++) {
        const a = r() * TAU;
        const lump = 0.8 + 0.2 * Math.sin(a * 5 + ph) * Math.sin(a * 3 + ph * 2);
        const d = Math.pow(r(), 0.62) * R * lump;
        const x = Math.cos(a) * d * 1.02;
        const y = Math.sin(a) * d * 0.9;
        let lt = 0.5 + ((Lx * x * 0.45 - y * 0.8) / R) * 0.55 + (r() - 0.5) * 0.38;
        lt += (d / R - 0.5) * 0.18;
        leaves.push({
          x,
          y,
          lt: clamp(lt, 0, 1),
          a: r() * TAU,
          s: 0.72 + r() * 0.6,
          au: r() < pal.autP,
          ci: (r() * pal.base.length) | 0,
          ai: (r() * pal.aut.length) | 0,
        });
      }
      leaves.sort((p, q) => p.lt - q.lt);
      for (const L of leaves) {
        const col = L.au ? pal.aut[L.ai] : pal.base[L.ci];
        const k = Math.pow(L.lt, 1.1);
        let cc = mix(G.mul(col, 0.52), col, Math.min(1, k * 1.5));
        if (k > 0.6) cc = mix(cc, pal.hi, (k - 0.6) * 1.3);
        if (back) cc = mix(cc, pal.dark, 0.42);
        c.fillStyle = rgb(cc);
        leafAt(c, L.x, L.y, L.a, pal.len * L.s, pal.wid * L.s);
        c.fill();
        if (!back && L.s > 1.1 && k > 0.55) {
          c.strokeStyle = rgb(mix(cc, [250, 250, 220], 0.3), 0.5);
          c.lineWidth = 0.35;
          const ca = Math.cos(L.a);
          const sa = Math.sin(L.a);
          const hl = pal.len * L.s * 0.42;
          c.beginPath();
          c.moveTo(L.x - ca * hl, L.y - sa * hl);
          c.lineTo(L.x + ca * hl, L.y + sa * hl);
          c.stroke();
        }
      }
    });
  }

  A.buildClumps = function (ps) {
    const p = Math.min(ps, 1.4);
    const out = {};
    for (const key of ['oak', 'apple']) {
      const pal = PAL[key];
      const Lx = key === 'oak' ? 1 : -1;
      const base = key === 'oak' ? 100 : 200;
      const set = { big: [], bigB: [], med: [], medB: [], small: [], smallB: [] };
      for (let i = 0; i < 3; i++) set.big.push(makeClump(112, pal, base + i, p, false, Lx));
      for (let i = 0; i < 2; i++) set.bigB.push(makeClump(112, pal, base + 10 + i, p, true, Lx));
      for (let i = 0; i < 3; i++) set.med.push(makeClump(70, pal, base + 20 + i, p, false, Lx));
      for (let i = 0; i < 2; i++) set.medB.push(makeClump(70, pal, base + 30 + i, p, true, Lx));
      for (let i = 0; i < 3; i++) set.small.push(makeClump(52, pal, base + 40 + i, p, false, Lx));
      for (let i = 0; i < 2; i++) set.smallB.push(makeClump(52, pal, base + 50 + i, p, true, Lx));
      out[key] = set;
    }
    A.clumps = out;
  };

  // ---------------------------------------------------------------- 一枚の葉（舞い落ちる葉）
  function oakLeafPath(c, len, wid) {
    const N = 18;
    c.beginPath();
    c.moveTo(-len / 2, 0);
    for (let i = 1; i <= N; i++) {
      const t = i / N;
      const w = wid * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.75) * (1 + 0.28 * Math.sin(t * Math.PI * 9));
      c.lineTo(-len / 2 + len * t, -w);
    }
    for (let i = N; i >= 0; i--) {
      const t = i / N;
      const w = wid * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.75) * (1 + 0.28 * Math.sin(t * Math.PI * 9 + 0.6));
      c.lineTo(-len / 2 + len * t, w);
    }
    c.closePath();
  }
  A.buildLeaves = function (ps) {
    const p = Math.min(ps * 1.2, 3);
    const cols = [
      [[210, 176, 70], [150, 112, 40]],
      [[188, 120, 52], [120, 70, 30]],
      [[150, 160, 70], [90, 110, 40]],
      [[170, 130, 80], [110, 80, 46]],
      [[110, 150, 60], [60, 96, 36]],
      [[200, 190, 90], [140, 140, 50]],
    ];
    A.leafSprites = cols.map((cc, i) =>
      makeSprite(20, 12, 10, 6, p, (c) => {
        const g = c.createLinearGradient(0, -5, 0, 5);
        g.addColorStop(0, rgb(cc[0]));
        g.addColorStop(1, rgb(cc[1]));
        c.fillStyle = g;
        if (i < 4) oakLeafPath(c, 16, 4.4);
        else {
          c.beginPath();
          c.moveTo(-8, 0);
          c.quadraticCurveTo(-1, -6.5, 8, 0);
          c.quadraticCurveTo(-1, 6.5, -8, 0);
        }
        c.fill();
        c.strokeStyle = rgb(G.mul(cc[1], 0.8), 0.7);
        c.lineWidth = 0.5;
        c.beginPath();
        c.moveTo(-9, 0);
        c.lineTo(7, 0);
        c.stroke();
      })
    );
  };

  // ---------------------------------------------------------------- 雲
  function makeCloud(seed, ps) {
    const w = 480;
    const h = 220;
    return makeSprite(w, h, w / 2, 140, Math.min(ps, 0.8), (c) => {
      const r = rng(seed);
      const puffs = [];
      const n = 12;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const bulge = Math.sin(u * Math.PI);
        const rr = 28 + bulge * 44 * (0.7 + r() * 0.6);
        puffs.push([(u - 0.5) * w * 0.76 + (r() - 0.5) * 18, -rr * 0.5 - bulge * 22 * r(), rr]);
      }
      for (let i = 0; i < 6; i++) {
        const rr = 32 + r() * 36;
        puffs.push([(r() - 0.5) * w * 0.42, -48 - r() * 36, rr]);
      }
      for (const [x, y, rr] of puffs) {
        const g = c.createRadialGradient(x, y + rr * 0.3, rr * 0.2, x, y + rr * 0.2, rr);
        g.addColorStop(0, 'rgba(188,198,214,0.95)');
        g.addColorStop(0.78, 'rgba(194,204,218,0.75)');
        g.addColorStop(1, 'rgba(196,206,220,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y + rr * 0.12, rr, 0, TAU);
        c.fill();
      }
      for (const [x, y, rr] of puffs) {
        const g = c.createRadialGradient(x - rr * 0.25, y - rr * 0.38, rr * 0.1, x - rr * 0.1, y - rr * 0.16, rr * 0.92);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.6, 'rgba(250,251,253,0.9)');
        g.addColorStop(1, 'rgba(240,244,250,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x - rr * 0.05, y - rr * 0.1, rr * 0.92, 0, TAU);
        c.fill();
      }
      c.globalCompositeOperation = 'destination-out';
      const fg = c.createLinearGradient(0, 2, 0, 34);
      fg.addColorStop(0, 'rgba(0,0,0,0)');
      fg.addColorStop(1, 'rgba(0,0,0,1)');
      c.fillStyle = fg;
      c.fillRect(-w / 2, 2, w, h);
      c.globalCompositeOperation = 'source-over';
    });
  }
  A.buildClouds = function (ps) {
    A.clouds = [makeCloud(11, ps), makeCloud(12, ps), makeCloud(13, ps), makeCloud(14, ps)];
  };

  // ---------------------------------------------------------------- 影・光
  A.buildMisc = function (ps) {
    A.shadow = makeSprite(64, 64, 32, 32, 1, (c) => {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 32);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.5, 'rgba(0,0,0,0.6)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(-32, -32, 64, 64);
    });
    A.glow = makeSprite(64, 64, 32, 32, 1, (c) => {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 32);
      g.addColorStop(0, 'rgba(255,250,225,1)');
      g.addColorStop(0.4, 'rgba(255,240,200,0.45)');
      g.addColorStop(1, 'rgba(255,240,200,0)');
      c.fillStyle = g;
      c.fillRect(-32, -32, 64, 64);
    });
    // シーソーの板（木目）
    const L = G.C.L;
    const T = G.C.T;
    A.plank = makeSprite(L * 2 + 4, T + 8, L + 2, T / 2 + 5, Math.min(ps * 1.2, 3.2), (c) => {
      const r = rng(55);
      // 前の面
      let g = c.createLinearGradient(0, -T / 2, 0, T / 2);
      g.addColorStop(0, '#c99a62');
      g.addColorStop(0.5, '#b0824e');
      g.addColorStop(1, '#8a6238');
      c.fillStyle = g;
      roundRect(c, -L, -T / 2, L * 2, T, 3);
      c.fill();
      c.save();
      roundRect(c, -L, -T / 2, L * 2, T, 3);
      c.clip();
      for (let i = 0; i < 16; i++) {
        const y0 = -T / 2 + 1 + r() * (T - 2);
        c.strokeStyle = r() < 0.5 ? 'rgba(96,60,28,0.35)' : 'rgba(230,190,140,0.25)';
        c.lineWidth = 0.4 + r() * 0.8;
        c.beginPath();
        const ph = r() * 10;
        for (let x = -L; x <= L; x += 8) {
          const y = y0 + Math.sin(x * 0.012 + ph) * 1.4 + (G.noise1(x * 0.03 + ph * 7) - 0.5) * 1.6;
          if (x === -L) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.stroke();
      }
      for (let i = 0; i < 5; i++) {
        const kx = -L + 40 + r() * (L * 2 - 80);
        const ky = -T / 2 + 4 + r() * (T - 8);
        for (let k = 3; k > 0; k--) {
          c.strokeStyle = 'rgba(90,52,22,' + (0.25 + 0.1 * k) + ')';
          c.lineWidth = 0.6;
          c.beginPath();
          c.ellipse(kx, ky, 2 + k * 2.2, 1.2 + k * 0.9, 0, 0, TAU);
          c.stroke();
        }
      }
      // 雨ざらしの白っぽさ
      for (let i = 0; i < 30; i++) {
        c.fillStyle = 'rgba(235,225,205,' + (0.05 + r() * 0.08) + ')';
        c.fillRect(-L + r() * L * 2, -T / 2 + r() * T, 10 + r() * 40, 0.8 + r());
      }
      // 端の木口
      g = c.createLinearGradient(-L, 0, -L + 10, 0);
      g.addColorStop(0, 'rgba(60,35,15,0.5)');
      g.addColorStop(1, 'rgba(60,35,15,0)');
      c.fillStyle = g;
      c.fillRect(-L, -T / 2, 10, T);
      g = c.createLinearGradient(L, 0, L - 10, 0);
      g.addColorStop(0, 'rgba(60,35,15,0.5)');
      g.addColorStop(1, 'rgba(60,35,15,0)');
      c.fillStyle = g;
      c.fillRect(L - 10, -T / 2, 10, T);
      c.restore();
      // 上の面（少し上から見ている）
      g = c.createLinearGradient(0, -T / 2 - 4, 0, -T / 2);
      g.addColorStop(0, '#d9b07a');
      g.addColorStop(1, '#e8c592');
      c.fillStyle = g;
      roundRect(c, -L + 1, -T / 2 - 4, L * 2 - 2, 4.5, 2);
      c.fill();
      c.fillStyle = 'rgba(255,240,210,0.6)';
      c.fillRect(-L + 3, -T / 2 - 0.6, L * 2 - 6, 0.8);
      // 下の影
      c.fillStyle = 'rgba(40,24,10,0.45)';
      c.fillRect(-L + 2, T / 2 - 1.5, L * 2 - 4, 1.5);
      // ボルト
      for (const sx of [-G.C.HANDLE_S, G.C.HANDLE_S, -40, 40]) {
        for (const dy of [-4, 4]) {
          const gg = c.createRadialGradient(sx - 0.6, dy - 0.6, 0.2, sx, dy, 1.8);
          gg.addColorStop(0, '#e8e8e8');
          gg.addColorStop(1, '#6a6a6a');
          c.fillStyle = gg;
          c.beginPath();
          c.arc(sx, dy, 1.7, 0, TAU);
          c.fill();
        }
      }
    });
  };

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }
  A.roundRect = roundRect;

  // ---------------------------------------------------------------- 手前の草と花
  A.buildForeground = function (ps) {
    const p = Math.min(ps * 1.1, 3);
    A.tufts = [];
    for (let k = 0; k < 5; k++) {
      A.tufts.push(
        makeSprite(80, 64, 40, 62, p, (c) => {
          const r = rng(300 + k);
          const n = 18;
          const blades = [];
          for (let i = 0; i < n; i++) blades.push({ bx: (r() - 0.5) * 46, h: 22 + r() * 38, lean: (r() - 0.5) * 0.8, w: 2.2 + r() * 1.6, y: r() });
          blades.sort((a, b) => b.h - a.h);
          for (const B of blades) {
            const tx = B.bx + B.lean * B.h;
            const g = c.createLinearGradient(B.bx, 0, tx, -B.h);
            const yel = B.y < 0.15;
            g.addColorStop(0, yel ? '#5e6a30' : '#3c6626');
            g.addColorStop(0.6, yel ? '#a8a058' : '#6f9c3e');
            g.addColorStop(1, yel ? '#cfc488' : '#a6c86a');
            c.fillStyle = g;
            c.beginPath();
            c.moveTo(B.bx - B.w / 2, 0);
            c.quadraticCurveTo(B.bx + B.lean * B.h * 0.25, -B.h * 0.6, tx, -B.h);
            c.quadraticCurveTo(B.bx + B.lean * B.h * 0.3 + B.w * 0.3, -B.h * 0.5, B.bx + B.w / 2, 0);
            c.fill();
          }
        })
      );
    }
    // たんぽぽ（花）
    A.dandelion = makeSprite(40, 64, 20, 62, p, (c) => {
      c.strokeStyle = '#5f8a34';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(3, -24, 1, -46);
      c.stroke();
      // ギザギザの葉
      c.fillStyle = '#4f7d2c';
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(0, 0);
        for (let i = 0; i <= 6; i++) c.lineTo(s * (i * 2.8), -i * 1.2 - (i % 2 ? 3.5 : 0.5));
        c.lineTo(s * 18, -6);
        c.quadraticCurveTo(s * 8, 1, 0, 0);
        c.fill();
      }
      for (let i = 0; i < 34; i++) {
        const a = (i / 34) * TAU;
        c.strokeStyle = i % 2 ? '#f2c522' : '#ffd93a';
        c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(1, -48);
        c.lineTo(1 + Math.cos(a) * 7.5, -48 + Math.sin(a) * 5.5);
        c.stroke();
      }
      const g = c.createRadialGradient(0, -49, 0, 1, -48, 5);
      g.addColorStop(0, '#ffe76a');
      g.addColorStop(1, '#e8a812');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(1, -48, 4.2, 3.2, 0, 0, TAU);
      c.fill();
    });
    // たんぽぽの綿毛
    A.puff = makeSprite(40, 70, 20, 68, p, (c) => {
      c.strokeStyle = '#6d8f3e';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(-2, -28, 0, -54);
      c.stroke();
      const r = rng(77);
      for (let i = 0; i < 70; i++) {
        const a = r() * TAU;
        const len = 8 + r() * 2.5;
        c.strokeStyle = 'rgba(255,255,255,' + (0.5 + r() * 0.4) + ')';
        c.lineWidth = 0.4;
        c.beginPath();
        c.moveTo(0, -55);
        c.lineTo(Math.cos(a) * len, -55 + Math.sin(a) * len);
        c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.8)';
        c.beginPath();
        c.arc(Math.cos(a) * len, -55 + Math.sin(a) * len, 0.7, 0, TAU);
        c.fill();
      }
      c.fillStyle = '#a89a70';
      c.beginPath();
      c.arc(0, -55, 1.6, 0, TAU);
      c.fill();
    });
    // シロツメクサ
    A.clover = makeSprite(36, 40, 18, 38, p, (c) => {
      c.strokeStyle = '#6a9a40';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(-2, -12, 0, -26);
      c.stroke();
      for (const [lx, ly] of [[-8, -4], [7, -6]]) {
        for (let k = 0; k < 3; k++) {
          const a = -Math.PI / 2 + (k - 1) * 2.1;
          c.fillStyle = '#4f8a32';
          c.beginPath();
          c.ellipse(lx + Math.cos(a) * 2.8, ly + Math.sin(a) * 2.8, 2.8, 2.2, a, 0, TAU);
          c.fill();
          c.fillStyle = 'rgba(220,240,200,0.5)';
          c.beginPath();
          c.ellipse(lx + Math.cos(a) * 2.8, ly + Math.sin(a) * 2.8, 1.4, 0.5, a, 0, TAU);
          c.fill();
        }
      }
      const r = rng(5);
      for (let i = 0; i < 26; i++) {
        const a = r() * TAU;
        const d = r() * 5;
        c.fillStyle = i % 4 === 0 ? '#e8d9c8' : '#fbf8f2';
        c.beginPath();
        c.ellipse(Math.cos(a) * d, -30 + Math.sin(a) * d * 0.9, 1.6, 2.4, a, 0, TAU);
        c.fill();
      }
    });
  };

  // ---------------------------------------------------------------- 樹冠（木の上の大きな葉のかたまり）
  A.buildCrown = function (tr, ps) {
    const p = Math.min(ps, 0.9);
    const side = tr.side;
    const bx0 = side < 0 ? -1450 : 120;
    const bx1 = side < 0 ? -120 : 1450;
    const by0 = -2050;
    const by1 = -380;
    const { cv, c } = mk((bx1 - bx0) * p, (by1 - by0) * p);
    c.setTransform(p, 0, 0, p, -bx0 * p, -by0 * p);
    const set = A.clumps[tr.oak ? 'oak' : 'apple'];
    const r = rng(tr.oak ? 610 : 620);
    // 太い枝（すきまから見える）
    const bark = tr.oak ? [84, 74, 64] : [96, 82, 70];
    c.lineCap = 'round';
    for (let k = 0; k < 5; k++) {
      const sx = G.trunkCX(side, -520 - k * 120);
      const sy = -520 - k * 120;
      const ex = sx - side * (80 + r() * 420) + side * (k % 2 ? 260 : 0);
      const ey = sy - 260 - r() * 300;
      c.strokeStyle = rgb(G.mul(bark, 0.8));
      c.lineWidth = 22 - k * 2.5;
      c.beginPath();
      c.moveTo(sx, sy);
      c.quadraticCurveTo((sx + ex) / 2 + side * 30, (sy + ey) / 2 + 40, ex, ey);
      c.stroke();
    }
    // 幹の上部
    c.strokeStyle = rgb(G.mul(bark, 0.85));
    c.lineWidth = 64;
    c.beginPath();
    c.moveTo(G.trunkCX(side, -420), -420);
    c.lineTo(G.trunkCX(side, -1100), -1300);
    c.stroke();
    const innerAt = (y) => 175 + (-y - 460) * 0.13;
    const items = [];
    for (let y = -2000; y <= -470; y += 58) {
      const inner = innerAt(y) + (r() - 0.5) * 60;
      for (let ax = inner + 30; ax < 1460; ax += 70 + r() * 30) {
        const bottomEdge = y > -560;
        items.push({
          x: side * ax + (r() - 0.5) * 34,
          y: y + (r() - 0.5) * 34,
          back: r() < 0.4,
          big: !bottomEdge && ax > inner + 90 && r() < 0.75,
          s: 0.8 + r() * 0.45,
        });
      }
    }
    // 先に暗い層で埋めて穴をなくす
    for (const it of items) {
      if (it.x * side < innerAt(it.y) + 80) continue;
      const sp = it.big ? G.pick(set.bigB) : G.pick(set.medB);
      A.blit(c, sp, it.x, it.y - 10, it.s * 1.05);
    }
    items.sort((a, b) => a.y - b.y);
    for (const it of items) {
      const sp = it.back ? (it.big ? set.bigB : set.medB)[(r() * 2) | 0] : (it.big ? set.big : set.med)[(r() * 3) | 0];
      A.blit(c, sp, it.x, it.y, it.s);
    }
    // 上と外側を少し暗く
    c.globalCompositeOperation = 'source-atop';
    const g = c.createLinearGradient(side * 200, -500, side * 1200, -1700);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(10,25,10,0.35)');
    c.fillStyle = g;
    c.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
    c.globalCompositeOperation = 'source-over';
    tr.crown = { cv, x: bx0, y: by0, w: bx1 - bx0, h: by1 - by0 };
  };

  // ---------------------------------------------------------------- 背景（空以外すべての静止物）
  A.renderBG = function (v) {
    const C = G.C;
    const pw = Math.ceil(v.W * v.dpr);
    const ph = Math.ceil(v.H * v.dpr);
    const { cv, c } = mk(pw, ph);
    const ps = v.scale * v.dpr;
    c.setTransform(ps, 0, 0, ps, v.ox * v.dpr, v.oy * v.dpr);
    const x0 = v.x0 - 40;
    const x1 = v.x1 + 40;
    const y1 = v.y1 + 40;
    const HZ = C.HZ;
    const r = rng(9001);
    const haze = [206, 216, 224];

    // 遠くの団地
    for (let x = x0; x < x1; ) {
      const w = 50 + r() * 120;
      const h = 20 + r() * 60;
      if (r() < 0.7) {
        const col = mix([176, 188, 200], haze, 0.4 + r() * 0.3);
        c.fillStyle = rgb(col);
        c.fillRect(x, HZ - 36 - h, w, h + 36);
        c.fillStyle = rgb(mix(col, [244, 246, 250], 0.4), 0.6);
        for (let yy = HZ - 36 - h + 5; yy < HZ - 26; yy += 6.5) c.fillRect(x + 3, yy, w - 6, 1);
        c.fillStyle = rgb(G.mul(col, 0.94));
        c.fillRect(x + w - w * 0.18, HZ - 36 - h, w * 0.18, h + 36);
      }
      x += w + r() * 40;
    }
    // 遠くの木々
    for (let x = x0; x < x1; x += 9 + r() * 14) {
      const rr = 16 + r() * 28;
      const y = HZ - 22 - G.noise1(x * 0.006 + 3) * 48 - r() * 10;
      c.fillStyle = rgb(mix([124, 152, 138], haze, 0.32 + r() * 0.15));
      c.beginPath();
      c.arc(x, y, rr, 0, TAU);
      c.fill();
    }
    c.fillStyle = rgb(mix([124, 152, 138], haze, 0.38));
    c.fillRect(x0, HZ - 30, x1 - x0, 32);
    for (let x = x0; x < x1; x += 13 + r() * 18) {
      const rr = 18 + r() * 32;
      const y = HZ - 2 - G.noise1(x * 0.004 + 11) * 44 - r() * 8;
      const base = mix([76, 108, 74], haze, 0.16 + r() * 0.12);
      c.fillStyle = rgb(base);
      c.beginPath();
      c.arc(x, y, rr, 0, TAU);
      c.fill();
      c.fillStyle = rgb(mix(base, [196, 214, 166], 0.2));
      c.beginPath();
      c.arc(x - rr * 0.18, y - rr * 0.26, rr * 0.6, 0, TAU);
      c.fill();
    }
    c.fillStyle = rgb(mix([76, 108, 74], haze, 0.2));
    c.fillRect(x0, HZ - 6, x1 - x0, 8);

    // 芝生
    const stops = [
      [HZ, [158, 176, 120]],
      [-160, [134, 160, 84]],
      [0, [114, 150, 64]],
      [260, [90, 134, 50]],
    ];
    const lg = c.createLinearGradient(0, HZ, 0, Math.max(y1, 300));
    const span = Math.max(y1, 300) - HZ;
    for (const [yy, col] of stops) lg.addColorStop(clamp((yy - HZ) / span, 0, 1), rgb(col));
    c.fillStyle = lg;
    c.fillRect(x0, HZ, x1 - x0, y1 - HZ + 10);
    // まだら
    for (let i = 0; i < 60; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = HZ + 10 + r() * (y1 - HZ);
      const rr = 40 + r() * 140;
      const g = c.createRadialGradient(x, y, 0, x, y, rr);
      const light = r() < 0.5;
      g.addColorStop(0, light ? 'rgba(200,210,120,0.12)' : 'rgba(40,70,20,0.12)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.save();
      c.translate(x, y);
      c.scale(1, 0.3);
      c.translate(-x, -y);
      c.beginPath();
      c.arc(x, y, rr, 0, TAU);
      c.fill();
      c.restore();
    }
    // 草の筋
    const nS = Math.floor(((x1 - x0) * (y1 - HZ)) / 55);
    for (let i = 0; i < nS; i++) {
      const y = HZ + r() * (y1 - HZ);
      const x = x0 + r() * (x1 - x0);
      const per = clamp((y - HZ) / 280, 0.08, 1.8);
      const len = 1.5 + 7 * per * (0.6 + r() * 0.8);
      const k = r();
      let col;
      if (k < 0.45) col = [70 + r() * 30, 110 + r() * 30, 40 + r() * 20];
      else if (k < 0.85) col = [140 + r() * 40, 170 + r() * 30, 80 + r() * 30];
      else col = [170 + r() * 30, 160 + r() * 30, 100 + r() * 20];
      if (y < -150) col = mix(col, haze, 0.35);
      c.strokeStyle = rgb(col, 0.35 + r() * 0.35);
      c.lineWidth = 0.5 + 0.9 * per;
      const lean = (r() - 0.5) * 0.7;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + lean * len, y - len);
      c.stroke();
    }

    // 遠くの小道
    {
      c.beginPath();
      const pts = [];
      for (let x = x0; x <= x1; x += 20) pts.push([x, -196 + Math.sin(x * 0.0021 + 0.5) * 14]);
      c.moveTo(pts[0][0], pts[0][1] - 6);
      for (const [x, y] of pts) c.lineTo(x, y - 6 - (x / 1000) * 1.5);
      for (let i = pts.length - 1; i >= 0; i--) c.lineTo(pts[i][0], pts[i][1] + 7);
      c.closePath();
      c.fillStyle = rgb(mix([206, 190, 156], haze, 0.25));
      c.fill();
      c.fillStyle = 'rgba(150,130,100,0.25)';
      for (let i = 0; i < 300; i++) {
        const x = x0 + r() * (x1 - x0);
        const y = -196 + Math.sin(x * 0.0021 + 0.5) * 14 + (r() - 0.5) * 11;
        c.fillRect(x, y, 1.2, 0.8);
      }
    }

    // 遠くの遊具（すべり台とブランコ）
    const far = (col) => rgb(mix(col, haze, 0.42));
    {
      // ブランコ
      const bY = -222;
      c.lineCap = 'round';
      c.strokeStyle = far([70, 110, 160]);
      c.lineWidth = 3.2;
      for (const px of [90, 240]) {
        c.beginPath();
        c.moveTo(px - 13, bY);
        c.lineTo(px, bY - 62);
        c.lineTo(px + 13, bY);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(86, bY - 62);
      c.lineTo(244, bY - 62);
      c.stroke();
      c.strokeStyle = far([120, 120, 120]);
      c.lineWidth = 0.9;
      for (const sx of [120, 150, 180, 210]) {
        c.beginPath();
        c.moveTo(sx, bY - 62);
        c.lineTo(sx + (sx % 60 === 0 ? 2 : -1), bY - 20);
        c.stroke();
      }
      c.fillStyle = far([200, 80, 60]);
      c.fillRect(117, bY - 21, 36, 3.5);
      c.fillStyle = far([230, 180, 40]);
      c.fillRect(177, bY - 21, 36, 3.5);
      // すべり台
      c.save();
      c.translate(125, 0);
      const sY = -224;
      c.strokeStyle = far([200, 70, 60]);
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(-190, sY);
      c.lineTo(-196, sY - 52);
      c.moveTo(-176, sY);
      c.lineTo(-182, sY - 52);
      c.stroke();
      c.lineWidth = 1.2;
      for (let k = 1; k < 6; k++) {
        c.beginPath();
        c.moveTo(-190 - k * 1.1, sY - k * 9);
        c.lineTo(-176 - k * 1.1, sY - k * 9);
        c.stroke();
      }
      c.fillStyle = far([200, 70, 60]);
      c.fillRect(-214, sY - 56, 34, 4);
      c.strokeStyle = far([215, 222, 228]);
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(-212, sY - 52);
      c.bezierCurveTo(-240, sY - 50, -270, sY - 12, -318, sY - 6);
      c.stroke();
      c.strokeStyle = far([250, 252, 255]);
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-212, sY - 54);
      c.bezierCurveTo(-240, sY - 52, -270, sY - 14, -318, sY - 8);
      c.stroke();
      c.restore();
      c.lineCap = 'butt';
    }

    // シーソーの下のすり減った土
    const soil = (x, y, rx, ry, a) => {
      const g = c.createRadialGradient(x, y, 0, x, y, rx);
      g.addColorStop(0, 'rgba(150,118,80,' + a + ')');
      g.addColorStop(0.6, 'rgba(146,118,78,' + a * 0.8 + ')');
      g.addColorStop(1, 'rgba(140,120,80,0)');
      c.save();
      c.translate(x, y);
      c.scale(1, ry / rx);
      c.translate(-x, -y);
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, rx, 0, TAU);
      c.fill();
      c.restore();
      for (let i = 0; i < 90; i++) {
        const a2 = r() * TAU;
        const d = Math.sqrt(r()) * rx * 0.85;
        c.fillStyle = r() < 0.5 ? 'rgba(90,66,40,0.35)' : 'rgba(210,190,150,0.35)';
        c.fillRect(x + Math.cos(a2) * d, y + Math.sin(a2) * d * (ry / rx), 1 + r() * 1.5, 0.8 + r());
      }
    };
    soil(-C.TIRE_S, 10, 88, 24, 0.85);
    soil(C.TIRE_S, 10, 88, 24, 0.85);
    soil(0, 8, 72, 14, 0.6);

    // 木の影（芝生の上）
    for (const s of [-1, 1]) {
      const x = s * 640;
      const g = c.createRadialGradient(x, 26, 0, x, 26, 460);
      g.addColorStop(0, 'rgba(20,50,15,0.3)');
      g.addColorStop(1, 'rgba(20,50,15,0)');
      c.save();
      c.translate(x, 26);
      c.scale(1, 0.2);
      c.translate(-x, -26);
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, 26, 460, 0, TAU);
      c.fill();
      c.restore();
    }

    // 落ち葉・小石・クローバー
    for (let i = 0; i < 340; i++) {
      const s = r() < 0.5 ? -1 : 1;
      const near = r() < 0.55;
      const x = near ? s * (300 + r() * 600) : x0 + r() * (x1 - x0);
      const y = -120 + Math.pow(r(), 0.7) * (y1 + 120);
      const per = clamp((y - HZ) / 280, 0.2, 1.6);
      const sp = G.pick(A.leafSprites);
      c.save();
      c.globalAlpha = 0.55 + r() * 0.35;
      c.translate(x, y);
      c.rotate(r() * TAU);
      c.scale(per * 0.8, per * 0.8 * (0.35 + r() * 0.4));
      A.blit(c, sp, 0, 0, 1);
      c.restore();
    }
    for (let i = 0; i < 120; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = -60 + r() * (y1 + 60);
      const per = clamp((y - HZ) / 280, 0.2, 1.6);
      c.fillStyle = r() < 0.5 ? 'rgba(170,165,150,0.8)' : 'rgba(130,125,115,0.8)';
      c.beginPath();
      c.ellipse(x, y, 1.6 * per, 1 * per, 0, 0, TAU);
      c.fill();
    }
    for (let i = 0; i < 70; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = 20 + r() * (y1 - 20);
      const per = clamp((y - HZ) / 280, 0.2, 1.6);
      for (let k = 0; k < 7; k++) {
        const xx = x + (r() - 0.5) * 22 * per;
        const yy = y + (r() - 0.5) * 6 * per;
        for (let j = 0; j < 3; j++) {
          const a = -Math.PI / 2 + (j - 1) * 2.1;
          c.fillStyle = 'rgba(60,110,40,0.75)';
          c.beginPath();
          c.ellipse(xx + Math.cos(a) * 1.6 * per, yy + Math.sin(a) * 0.9 * per, 1.6 * per, 1.0 * per, 0, 0, TAU);
          c.fill();
        }
      }
    }

    // 木の幹
    drawTrunk(c, -1);
    drawTrunk(c, 1);

    // タイヤと支点
    drawTire(c, -C.TIRE_S);
    drawTire(c, C.TIRE_S);
    drawFulcrum(c);
    return cv;
  };

  function drawTrunk(c, side) {
    const oak = side < 0;
    const r = rng(oak ? 71 : 72);
    const yTop = -1500;
    const yBot = 16;
    const N = 70;
    const Lp = [];
    const Rp = [];
    for (let i = 0; i <= N; i++) {
      const y = yBot + (yTop - yBot) * (i / N);
      const cx = G.trunkCX(side, y);
      const w = G.trunkW(y);
      Lp.push([cx - w / 2 + (G.noise1(i * 0.8 + side * 10) - 0.5) * 6, y]);
      Rp.push([cx + w / 2 + (G.noise1(i * 0.8 + side * 20 + 5) - 0.5) * 6, y]);
    }
    const bark = oak ? [100, 88, 76] : [112, 96, 82];
    const dark = oak ? [46, 38, 32] : [58, 46, 38];
    const light = oak ? [160, 148, 130] : [170, 154, 136];
    // 根っこ
    const bx = G.trunkCX(side, 0);
    for (let k = 0; k < 5; k++) {
      const dir = k < 2 ? -1 : k < 4 ? 1 : (r() < 0.5 ? -1 : 1);
      const sx = bx + dir * (20 + r() * 25);
      const ex = bx + dir * (80 + r() * 60);
      const ey = 6 + r() * 14;
      c.fillStyle = rgb(G.mul(bark, 0.9));
      c.beginPath();
      c.moveTo(sx - dir * 22, -40);
      c.quadraticCurveTo(sx + dir * 10, -6, ex, ey);
      c.quadraticCurveTo(sx, ey + 6, sx - dir * 30, 14);
      c.closePath();
      c.fill();
      c.strokeStyle = rgb(dark, 0.4);
      c.lineWidth = 1.2;
      c.stroke();
    }
    c.beginPath();
    c.moveTo(Lp[0][0], Lp[0][1]);
    for (const p of Lp) c.lineTo(p[0], p[1]);
    for (let i = Rp.length - 1; i >= 0; i--) c.lineTo(Rp[i][0], Rp[i][1]);
    c.closePath();
    const litLeft = side > 0;
    const cx0 = G.trunkCX(side, -200);
    const g = c.createLinearGradient(cx0 - 50, 0, cx0 + 50, 0);
    const a0 = litLeft ? light : dark;
    const a1 = litLeft ? dark : light;
    g.addColorStop(0, rgb(mix(a0, bark, 0.45)));
    g.addColorStop(0.5, rgb(bark));
    g.addColorStop(1, rgb(mix(a1, bark, 0.35)));
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    // 樹皮のみぞ
    const nF = oak ? 36 : 16;
    for (let k = 0; k < nF; k++) {
      const u = r();
      c.beginPath();
      let pen = false;
      for (let i = 0; i <= N; i++) {
        const y = yBot + (yTop - yBot) * (i / N);
        if (r() < (oak ? 0.05 : 0.14)) {
          pen = false;
          continue;
        }
        const w = G.trunkW(y);
        const x = G.trunkCX(side, y) - w / 2 + u * w + (G.noise1(i * 0.9 + k * 3.1) - 0.5) * (oak ? 8 : 4);
        if (!pen) c.moveTo(x, y);
        else c.lineTo(x, y);
        pen = true;
      }
      c.strokeStyle = rgb(dark, 0.3 + r() * 0.4);
      c.lineWidth = oak ? 1.2 + r() * 2.6 : 0.7 + r() * 1.1;
      c.stroke();
      c.strokeStyle = rgb(light, 0.12 + r() * 0.12);
      c.lineWidth = 0.8;
      c.save();
      c.translate(litLeft ? -1.6 : 1.6, 0);
      c.stroke();
      c.restore();
    }
    if (!oak) {
      // リンゴの木：横すじの皮目
      for (let i = 0; i < 120; i++) {
        const y = yBot + r() * (yTop - yBot) * 0.6;
        const w = G.trunkW(y);
        const x = G.trunkCX(side, y) - w / 2 + r() * w;
        c.fillStyle = rgb(light, 0.35);
        c.fillRect(x, y, 3 + r() * 5, 1);
      }
    }
    // 円柱らしい陰影
    for (let i = 0; i < N; i++) {
      const y = yBot + (yTop - yBot) * (i / N);
      const y2 = yBot + (yTop - yBot) * ((i + 1) / N);
      const w = G.trunkW(y) + 10;
      const cx = G.trunkCX(side, y);
      const gg = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
      if (litLeft) {
        gg.addColorStop(0, 'rgba(255,245,225,0.12)');
        gg.addColorStop(0.35, 'rgba(0,0,0,0)');
        gg.addColorStop(1, 'rgba(10,5,0,0.45)');
      } else {
        gg.addColorStop(0, 'rgba(10,5,0,0.45)');
        gg.addColorStop(0.65, 'rgba(0,0,0,0)');
        gg.addColorStop(1, 'rgba(255,245,225,0.12)');
      }
      c.fillStyle = gg;
      c.fillRect(cx - w / 2, y2, w, y - y2 + 1);
    }
    // 根元のコケ
    for (let i = 0; i < 160; i++) {
      const y = 10 - Math.pow(r(), 1.6) * 90;
      const w = G.trunkW(y);
      const u = litLeft ? 0.55 + r() * 0.45 : r() * 0.45;
      const x = G.trunkCX(side, y) - w / 2 + u * w;
      c.fillStyle = 'rgba(' + (90 + r() * 40) + ',' + (120 + r() * 30) + ',50,' + (0.25 + r() * 0.35) + ')';
      c.beginPath();
      c.arc(x, y, 1 + r() * 2.4, 0, TAU);
      c.fill();
    }
    c.restore();
    // 地面との接地の影
    const sg = c.createRadialGradient(bx, 12, 0, bx, 12, 110);
    sg.addColorStop(0, 'rgba(20,30,10,0.35)');
    sg.addColorStop(1, 'rgba(20,30,10,0)');
    c.save();
    c.translate(bx, 12);
    c.scale(1, 0.18);
    c.translate(-bx, -12);
    c.fillStyle = sg;
    c.beginPath();
    c.arc(bx, 12, 110, 0, TAU);
    c.fill();
    c.restore();
  }

  function drawTire(c, x) {
    const C = G.C;
    const cy = C.TIRE_CY;
    const R = C.TIRE_R;
    const rin = 13;
    // 穴（土の影）
    c.fillStyle = '#4a3a2a';
    c.beginPath();
    c.arc(x, cy, rin + 1, Math.PI, 0);
    c.fill();
    c.beginPath();
    c.arc(x, cy, R, Math.PI - 0.08, TAU + 0.08);
    c.arc(x, cy, rin, TAU + 0.08, Math.PI - 0.08, true);
    c.closePath();
    const g = c.createRadialGradient(x - 9, cy - 20, 2, x, cy, R + 2);
    g.addColorStop(0, '#5c5c60');
    g.addColorStop(0.55, '#333336');
    g.addColorStop(1, '#19191b');
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = 'rgba(8,8,8,0.7)';
    c.lineWidth = 1.3;
    for (let a = Math.PI + 0.12; a < TAU - 0.06; a += 0.17) {
      c.beginPath();
      c.moveTo(x + Math.cos(a) * (R - 5), cy + Math.sin(a) * (R - 5));
      c.lineTo(x + Math.cos(a) * R, cy + Math.sin(a) * R);
      c.stroke();
    }
    c.strokeStyle = 'rgba(170,170,175,0.35)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, cy, R - 2.5, Math.PI * 1.32, Math.PI * 1.68);
    c.stroke();
    c.strokeStyle = 'rgba(200,200,205,0.18)';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(x, cy, rin + 2.5, Math.PI * 1.15, Math.PI * 1.5);
    c.stroke();
    // 土の盛り上がり
    c.fillStyle = '#8e7656';
    c.beginPath();
    c.ellipse(x, cy + 3, R + 10, 5, 0, 0, TAU);
    c.fill();
    c.fillStyle = 'rgba(190,165,120,0.6)';
    c.beginPath();
    c.ellipse(x - 4, cy + 1.5, R + 4, 2.4, 0, 0, TAU);
    c.fill();
  }

  function pipe(c, xa, ya, xb, yb, w, col, hi) {
    c.lineCap = 'round';
    c.strokeStyle = rgb(G.mul(col, 0.62));
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(xa, ya);
    c.lineTo(xb, yb);
    c.stroke();
    c.strokeStyle = rgb(col);
    c.lineWidth = w * 0.7;
    c.beginPath();
    c.moveTo(xa - w * 0.1, ya);
    c.lineTo(xb - w * 0.1, yb);
    c.stroke();
    c.strokeStyle = rgb(hi, 0.8);
    c.lineWidth = w * 0.2;
    c.beginPath();
    c.moveTo(xa - w * 0.22, ya);
    c.lineTo(xb - w * 0.22, yb);
    c.stroke();
  }
  A.pipe = pipe;

  function drawFulcrum(c) {
    const C = G.C;
    const top = -C.PIV_H + 6;
    // コンクリートの土台
    c.fillStyle = '#9d988e';
    c.beginPath();
    c.ellipse(0, 6, 62, 11, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#b8b3a8';
    c.beginPath();
    c.ellipse(0, 3, 58, 8, 0, 0, TAU);
    c.fill();
    const col = [62, 134, 92];
    const hi = [160, 214, 176];
    pipe(c, -44, 4, -5, top, 10, col, hi);
    pipe(c, 44, 4, 5, top, 10, col, hi);
    pipe(c, -27, -40, 27, -40, 6, col, hi);
    // 足元の金具
    c.fillStyle = '#5a5a5a';
    c.fillRect(-52, 0, 16, 5);
    c.fillRect(36, 0, 16, 5);
  }
})();
