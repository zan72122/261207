(() => {
  /* いろみずのお店: 水さしを引いてかたむけ、色水を注いで混ぜる。
     器の中は小さな流体計算（速度の格子＋こまかい色の格子）で本当に渦を巻いて混ざる。 */
  const TAU = Math.PI * 2;
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = (c, a) => a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const WHITE = [255, 255, 255], INK = [92, 44, 92];
  // 赤・黄・青の絵の具の立方体。角の色を決めて、間をなめらかにつなぐ
  const CR = [243, 52, 78], CY = [255, 212, 38], CB = [38, 124, 236], CRY = [255, 136, 28], CYB = [44, 190, 92], CBR = [146, 72, 216], CRYB = [176, 106, 80];
  function dye(r, y, b) {
    const m = Math.max(r, y, b, 1e-4); r /= m; y /= m; b /= m;
    const s = Math.min(r, y, b), q = s * s * (.55 + .45 * s); if (s === r) r = q; else if (s === y) y = q; else b = q; // 3色めは少しなら濁らせない
    const o = [0, 0, 0];
    const add = (c, w) => { o[0] += c[0] * w; o[1] += c[1] * w; o[2] += c[2] * w; };
    add(CR, r * (1 - y) * (1 - b)); add(CY, y * (1 - r) * (1 - b)); add(CB, b * (1 - r) * (1 - y));
    add(CRY, r * y * (1 - b)); add(CYB, y * b * (1 - r)); add(CBR, b * r * (1 - y)); add(CRYB, r * y * b);
    return o;
  }
  const INKS = [CR, CY, CB];
  const deep = (c, t) => [c[0] + (c[0] * c[0] / 262 - c[0]) * t, c[1] + (c[1] * c[1] / 262 - c[1]) * t, c[2] + (c[2] * c[2] / 262 - c[2]) * t]; // 色味を保ったまま濃くする
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function ell(g, x, y, rx, ry, rot) { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, TAU); }

  /* ---------- 水さしの形（軸が原点、注ぎ口が右） ---------- */
  function jugPath(g) {
    g.beginPath(); g.moveTo(-62, -108); g.bezierCurveTo(-60, -86, -57, -74, -60, -58); g.bezierCurveTo(-64, -36, -80, -10, -80, 36);
    g.bezierCurveTo(-80, 86, -72, 110, -44, 110); g.lineTo(44, 110); g.bezierCurveTo(72, 110, 80, 86, 80, 36);
    g.bezierCurveTo(80, -10, 64, -36, 60, -58); g.bezierCurveTo(58, -76, 66, -96, 98, -114); g.quadraticCurveTo(16, -90, -62, -108); g.closePath();
  }
  const JUG = [[95, -112], [70, -94], [58, -76], [57, -58], [68, -28], [76, 6], [76, 44], [70, 86], [58, 104], [40, 106], [-40, 106], [-58, 104], [-70, 86], [-76, 44], [-76, 6], [-68, -28], [-57, -58], [-58, -106]];
  const LIP = JUG[0];
  function areaBelow(pts, L) { // y > L の部分の面積
    let A = 0, fx = 0, fy = 0, px = 0, py = 0, n = 0;
    const put = (x, y) => { if (!n++) { fx = x; fy = y; } else A += px * y - x * py; px = x; py = y; };
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], ia = a[1] > L, ib = b[1] > L;
      if (ia) put(a[0], a[1]);
      if (ia !== ib) { const u = (L - a[1]) / (b[1] - a[1]); put(a[0] + (b[0] - a[0]) * u, L); }
    }
    if (n) A += px * fy - fx * py;
    return Math.abs(A) / 2;
  }
  const JUGA = areaBelow(JUG, -999) * 0.86;

  function fruit(g, kind, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    if (kind === 0) {
      let c = g.createRadialGradient(-10, -10, 3, 0, 2, 40); c.addColorStop(0, '#ff9aa0'); c.addColorStop(.4, '#f5475c'); c.addColorStop(1, '#c92243');
      g.fillStyle = c; g.beginPath(); g.moveTo(0, 38); g.bezierCurveTo(-22, 26, -36, 2, -28, -16); g.bezierCurveTo(-20, -30, -6, -26, 0, -22); g.bezierCurveTo(6, -26, 20, -30, 28, -16); g.bezierCurveTo(36, 2, 22, 26, 0, 38); g.fill();
      g.fillStyle = '#ffe08a'; for (const [a, b] of [[-14, -6], [4, -8], [18, -4], [-8, 8], [10, 8], [0, 22]]) { ell(g, a, b, 2, 3, 0); g.fill(); }
      g.fillStyle = '#5cb768'; for (let i = -2; i < 3; i++) { ell(g, i * 9, -24 + Math.abs(i) * 2, 5, 11, i * .5); g.fill(); }
    } else if (kind === 1) {
      let c = g.createRadialGradient(-12, -12, 3, 0, 0, 42); c.addColorStop(0, '#fff6b0'); c.addColorStop(.45, '#ffdc3a'); c.addColorStop(1, '#efa81e');
      g.fillStyle = c; g.beginPath(); g.moveTo(-40, 2); g.bezierCurveTo(-30, -6, -26, -28, 0, -28); g.bezierCurveTo(26, -28, 30, -6, 40, 2); g.bezierCurveTo(30, 8, 26, 30, 0, 30); g.bezierCurveTo(-26, 30, -30, 8, -40, 2); g.fill();
      g.fillStyle = '#6cc06b'; ell(g, 14, -30, 14, 6, -.5); g.fill();
    } else {
      for (const [a, b, r] of [[-15, 8, 20], [16, 8, 20], [0, -13, 21]]) {
        let c = g.createRadialGradient(a - 6, b - 8, 2, a, b, r); c.addColorStop(0, '#a9d0ff'); c.addColorStop(.45, '#4a8df0'); c.addColorStop(1, '#2454b8');
        g.fillStyle = c; ell(g, a, b, r, r); g.fill(); g.fillStyle = 'rgba(24,52,130,.45)'; for (let i = 0; i < 5; i++) { ell(g, a + 2 + Math.cos(i * 1.257) * 4, b + 1 + Math.sin(i * 1.257) * 4, 2.6, 2.6); g.fill(); }
      }
      g.fillStyle = '#5cb768'; ell(g, 16, -30, 14, 6, -.5); g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, -13, -13, 6, 4, -.6); g.fill();
    g.restore();
  }

  /* ---------- 線の絵（色がつくと動き出す）。約 240×210、原点が中心 ---------- */
  // k.part(明暗, 形) / k.line(形) / k.eye(x,y,r)
  const LINE = '#c79ab4';
  function kit(g, cols, shut) {
    let fill = '#fffdfc', edge = LINE, lw = 4.6;
    if (cols) {
      fill = g.createLinearGradient(0, -110, 0, 110); cols.forEach((c, i) => fill.addColorStop(i / (cols.length - 1), css(c)));
      const m = cols[cols.length >> 1]; edge = css(mixc(m, INK, .38), .75); lw = 3;
    }
    g.lineJoin = g.lineCap = 'round';
    return {
      col: !!cols,
      part(tone, path) {
        g.beginPath(); path(); g.fillStyle = fill; g.fill();
        if (cols && tone) { g.fillStyle = tone > 0 ? `rgba(255,255,255,${.3 * tone})` : `rgba(90,30,90,${-.17 * tone})`; g.fill(); }
        g.strokeStyle = edge; g.lineWidth = lw; g.stroke();
      },
      line(path, w) { g.beginPath(); path(); g.strokeStyle = edge; g.lineWidth = w || lw; g.stroke(); },
      shine(x, y, rx, ry, rot) { if (!cols) return; g.fillStyle = 'rgba(255,255,255,.38)'; ell(g, x, y, rx, ry, rot); g.fill(); },
      cheek(x, y, r) { if (!cols) return; g.fillStyle = 'rgba(255,170,185,.75)'; ell(g, x, y, r, r * .7); g.fill(); },
      jet(path, w) { if (!cols) { this.line(path); return; } this.line(path, w + 3.5); g.strokeStyle = fill; g.lineWidth = w; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = w * .4; g.stroke(); },
      eye(x, y, r) {
        if (!cols) { g.strokeStyle = edge; g.lineWidth = 4; if (shut) { g.beginPath(); g.arc(x, y - 2, r, .2, Math.PI - .2); g.stroke(); } else { ell(g, x, y, r, r); g.stroke(); } return; }
        g.fillStyle = '#4a2c4e'; ell(g, x, y, r, r * 1.15); g.fill(); g.fillStyle = '#fff'; ell(g, x - r * .3, y - r * .4, r * .38, r * .38); g.fill();
      },
    };
  }
  const PICS = [
    function whale(g, k, a, t) {
      const w = Math.sin(t * 5) * a; g.translate(-12, 0);
      g.save(); g.translate(82, -14); g.rotate(w * .22);
      k.part(-.6, () => { g.moveTo(-26, 12); g.quadraticCurveTo(8, 2, 8, -26); g.quadraticCurveTo(-22, -34, -26, -64); g.quadraticCurveTo(4, -64, 17, -42); g.quadraticCurveTo(32, -62, 58, -58); g.quadraticCurveTo(52, -30, 26, -22); g.quadraticCurveTo(32, 26, -12, 44); g.closePath(); }); g.restore();
      k.part(0, () => { g.moveTo(-112, 16); g.bezierCurveTo(-112, -54, -54, -78, 4, -66); g.bezierCurveTo(48, -56, 64, -26, 88, -20); g.bezierCurveTo(92, 40, 44, 82, -24, 82); g.bezierCurveTo(-84, 82, -112, 58, -112, 16); g.closePath(); });
      k.part(1.7, () => { g.moveTo(-109, 32); g.bezierCurveTo(-70, 50, -10, 46, 42, 54); g.bezierCurveTo(22, 76, -6, 82, -30, 82); g.bezierCurveTo(-78, 82, -104, 62, -109, 32); g.closePath(); });
      for (let i = 0; i < 3; i++) k.line(() => { g.moveTo(-70 + i * 30, 54 + i); g.quadraticCurveTo(-66 + i * 29, 66, -58 + i * 26, 76); }, 2.6);
      g.save(); g.translate(8, 42); g.rotate(.5 + w * .35); k.part(-.7, () => { g.ellipse(14, 14, 28, 13, .5, 0, TAU); }); g.restore();
      k.eye(-64, 6, 7.5); k.cheek(-82, 24, 10); k.shine(-40, -44, 34, 9, -.18);
      const h = k.col ? .9 + a * (.75 + .25 * Math.sin(t * 9)) : 1, sp = () => { g.moveTo(-26, -74); g.bezierCurveTo(-26, -74 - 26 * h, -34 - 8 * h, -76 - 30 * h, -34 - 18 * h, -78 - 18 * h); g.moveTo(-26, -74); g.bezierCurveTo(-26, -74 - 30 * h, -18 + 8 * h, -76 - 34 * h, -18 + 20 * h, -78 - 20 * h); };
      k.jet(sp, 5 + 5 * a);
    },
    function flower(g, k, a, t) {
      const sp = t * .9 * a, sw = Math.sin(t * 2.4) * .08 * a;
      g.save(); g.translate(0, 104); g.rotate(sw);
      k.part(-1, () => { g.moveTo(-5, 0); g.quadraticCurveTo(-12, -50, -4, -100); g.lineTo(6, -100); g.quadraticCurveTo(0, -50, 7, 0); g.closePath(); });
      for (const d of [-1, 1]) { g.save(); g.translate(0, -18); g.scale(d, 1); g.rotate(Math.sin(t * 3 + d) * .1 * a); k.part(-.5, () => { g.moveTo(3, 6); g.quadraticCurveTo(20, -36, 66, -30); g.quadraticCurveTo(52, 10, 3, 6); g.closePath(); }); g.restore(); }
      g.translate(0, -138); g.rotate(sp);
      for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * TAU / 8); const p = 1 + Math.sin(t * 4 + i * 2.4) * .07 * a; k.part(i % 2 ? .75 : 0, () => { g.moveTo(-10, -18); g.bezierCurveTo(-34, -44, -24, -72 * p, 0, -74 * p); g.bezierCurveTo(24, -72 * p, 34, -44, 10, -18); g.closePath(); }); g.restore(); }
      g.rotate(-sp); k.part(1.9, () => { g.arc(0, 0, 29, 0, TAU); });
      k.eye(-10, -4, 4.6); k.eye(10, -4, 4.6); k.line(() => { g.arc(0, 3, 9, .3, Math.PI - .3); }, 3); g.restore();
    },
    function balloon(g, k, a, t) {
      g.save(); g.rotate(Math.sin(t * 1.9) * .07 * a);
      const env = () => { g.moveTo(-20, 58); g.bezierCurveTo(-46, 28, -86, 8, -86, -34); g.bezierCurveTo(-86, -82, -46, -108, 0, -108); g.bezierCurveTo(46, -108, 86, -82, 86, -34); g.bezierCurveTo(86, 8, 46, 28, 20, 58); g.closePath(); };
      k.line(() => { g.moveTo(-17, 58); g.lineTo(-16, 82); g.moveTo(17, 58); g.lineTo(16, 82); g.moveTo(0, 58); g.lineTo(0, 82); }, 3);
      k.part(0, env); const b = 1 + Math.sin(t * 3) * .03 * a;
      k.part(1.3, () => { g.moveTo(-14, 58); g.bezierCurveTo(-34 * b, 20, -52 * b, 4, -52 * b, -36); g.bezierCurveTo(-52 * b, -76, -26, -106, 0, -108); g.bezierCurveTo(26, -106, 52 * b, -76, 52 * b, -36); g.bezierCurveTo(52 * b, 4, 34 * b, 20, 14, 58); g.closePath(); });
      k.part(-.3, () => { g.moveTo(-6, 58); g.bezierCurveTo(-14, 20, -19, 0, -19, -36); g.bezierCurveTo(-19, -76, -10, -106, 0, -108); g.bezierCurveTo(10, -106, 19, -76, 19, -36); g.bezierCurveTo(19, 0, 14, 20, 6, 58); g.closePath(); });
      k.shine(-54, -62, 10, 24, .5);
      k.part(-1, () => { g.moveTo(-23, 80); g.lineTo(23, 80); g.quadraticCurveTo(22, 108, 14, 108); g.lineTo(-14, 108); g.quadraticCurveTo(-22, 108, -23, 80); g.closePath(); });
      k.line(() => { g.moveTo(-21, 92); g.lineTo(21, 92); }, 2.6); g.restore();
    },
    function butterfly(g, k, a, t) {
      const f = 1 - a * (.34 + .34 * Math.sin(t * 9));
      for (const d of [-1, 1]) {
        g.save(); g.scale(d * f, 1);
        k.part(-.5, () => { g.moveTo(4, 12); g.bezierCurveTo(50, 4, 92, 36, 76, 74); g.bezierCurveTo(60, 104, 14, 84, 4, 30); g.closePath(); });
        k.part(1.6, () => { g.ellipse(52, 56, 14, 16, -.4, 0, TAU); });
        k.part(0, () => { g.moveTo(4, 8); g.bezierCurveTo(10, -52, 60, -106, 100, -88); g.bezierCurveTo(130, -68, 98, 18, 4, 16); g.closePath(); });
        k.part(1.6, () => { g.ellipse(76, -52, 20, 17, -.7, 0, TAU); }); k.part(1, () => { g.ellipse(40, -20, 11, 9, -.6, 0, TAU); });
        g.restore();
      }
      k.line(() => { g.moveTo(-3, -34); g.quadraticCurveTo(-8, -72, -32, -80); g.moveTo(3, -34); g.quadraticCurveTo(8, -72, 32, -80); }, 3.4);
      k.part(-1.2, () => { g.ellipse(0, 26, 11, 48, 0, 0, TAU); }); k.part(-.4, () => { g.arc(0, -28, 19, 0, TAU); });
      k.eye(-7, -31, 4); k.eye(7, -31, 4); k.line(() => { g.arc(0, -24, 7, .3, Math.PI - .3); }, 2.6);
    },
    function elephant(g, k, a, t) {
      const w = Math.sin(t * 6) * a;
      const leg = (x, r, tone) => { g.save(); g.translate(x, 44); g.rotate(r); k.part(tone, () => { g.moveTo(-17, -6); g.lineTo(-17, 42); g.quadraticCurveTo(-17, 56, 0, 56); g.quadraticCurveTo(17, 56, 17, 42); g.lineTo(17, -6); g.closePath(); }); g.restore(); };
      k.line(() => { g.moveTo(98, 2); g.quadraticCurveTo(118, 16 + w * 8, 110 + w * 6, 40); }, 6);
      leg(24, w * .22, -1.3); leg(84, -w * .22, -1.3); leg(-2, -w * .22, -.2); leg(60, w * .22, -.2);
      k.part(0, () => { g.ellipse(36, 6, 74, 58, 0, 0, TAU); });
      if (k.col && a > .3) { const h = a * (.8 + .2 * Math.sin(t * 9)); k.jet(() => { g.moveTo(-121, 2 + w * 6); g.bezierCurveTo(-120, -34 * h, -130, -58 * h, -150, -50 * h); g.moveTo(-121, 2 + w * 6); g.bezierCurveTo(-120, -40 * h, -112, -66 * h, -96, -72 * h); }, 9); }
      k.shine(44, -30, 34, 8, .1);
      k.part(.1, () => { // 頭と鼻
        g.moveTo(-22, -58); g.bezierCurveTo(-62, -80, -98, -52, -96, -14); g.bezierCurveTo(-96, 14, -112, 26, -114, 0 + w * 6); g.quadraticCurveTo(-122, -8, -128, 2 + w * 6);
        g.bezierCurveTo(-128, 56, -84, 58, -74, 24); g.bezierCurveTo(-40, 38, -4, 18, -4, -18); g.quadraticCurveTo(-4, -46, -22, -58); g.closePath(); });
      g.save(); g.translate(-22, -22); g.rotate(w * .16); g.scale(1 + w * .12, 1); k.part(1.2, () => { g.moveTo(-8, -26); g.bezierCurveTo(24, -50, 54, -24, 46, 10); g.bezierCurveTo(40, 42, 6, 44, -6, 22); g.quadraticCurveTo(-18, 0, -8, -26); g.closePath(); }); g.restore();
      k.eye(-66, -24, 6.5); k.cheek(-66, 2, 10);
    },
    function fish(g, k, a, t) {
      const w = Math.sin(t * 7) * a;
      g.save(); g.translate(64, 0); g.scale(1 - Math.abs(w) * .16, 1); g.rotate(w * .14);
      k.part(-.7, () => { g.moveTo(-10, -8); g.bezierCurveTo(16, -26, 36, -62, 56, -56); g.bezierCurveTo(62, -36, 40, -10, 40, 2); g.bezierCurveTo(40, 16, 62, 42, 54, 62); g.bezierCurveTo(34, 66, 14, 30, -10, 14); g.closePath(); }); g.restore();
      k.part(-.9, () => { g.moveTo(-42, -48); g.bezierCurveTo(-20, -96, 34, -94, 48, -76); g.quadraticCurveTo(34, -58, 44, -34); g.closePath(); });
      k.part(-.9, () => { g.moveTo(-14, 54); g.quadraticCurveTo(8, 92, 38, 84); g.quadraticCurveTo(30, 62, 36, 40); g.closePath(); });
      k.part(0, () => { g.moveTo(-112, 6); g.bezierCurveTo(-96, -52, -42, -66, 0, -60); g.bezierCurveTo(44, -54, 72, -22, 76, 2); g.bezierCurveTo(70, 34, 40, 62, -2, 66); g.bezierCurveTo(-48, 70, -98, 54, -112, 6); g.closePath(); });
      k.part(1.5, () => { g.moveTo(-46, -56); g.quadraticCurveTo(-18, 4, -46, 62); g.quadraticCurveTo(-34, 66, -18, 66); g.quadraticCurveTo(10, 4, -14, -61); g.quadraticCurveTo(-32, -61, -46, -56); g.closePath(); });
      for (const [x, y] of [[16, -26], [14, 6], [16, 36], [42, -12], [42, 22]]) k.line(() => { g.arc(x, y, 13, -1.2, 1.2); }, 2.8);
      g.save(); g.translate(-10, 16); g.rotate(.2 + w * .4); k.part(-.6, () => { g.moveTo(-8, -10); g.quadraticCurveTo(30, -14, 38, 14); g.quadraticCurveTo(12, 26, -8, 10); g.closePath(); }); g.restore();
      k.eye(-72, -10, 8); k.cheek(-82, 14, 9); k.line(() => { g.arc(-104, 10, 13, .1, 1.3); }, 3); k.shine(-6, -44, 30, 7, .08);
    },
  ];

  TOYBOX.room({
    id: '08', slug: 'iromizu', accent: '#f58fb8',
    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, sfx } = api;
      const C = 683, RIM = 612, BOT = 902, FULL = 645, HW = 216;
      const hwAt = y => { const u = clamp((BOT - y) / (BOT - RIM), 0, 1); return HW * Math.pow(1 - Math.pow(1 - u, 2.8), 1 / 2.4) + 6 * u * u; };
      const NOTE = [261.63, 293.66, 329.63, 392, 440]; // C D E G A
      const penta = i => NOTE[((i % 5) + 5) % 5] * Math.pow(2, Math.floor(i / 5));

      /* ================= 器の中の流体 ================= */
      const CELL = 7, NX = 64, NY = 43, K = 3, FX = NX * K, FY = NY * K, X0 = C - NX * CELL / 2, Y0 = BOT + 1 - NY * CELL, FC = CELL / K;
      let U = new Float32Array((NX + 1) * NY), V = new Float32Array(NX * (NY + 1)), U2 = new Float32Array(U.length), V2 = new Float32Array(V.length);
      const P = new Float32Array(NX * NY), DV = new Float32Array(NX * NY), inside = new Uint8Array(NX * NY), act = new Uint8Array(NX * NY);
      let R = new Float32Array(FX * FY), Y = new Float32Array(FX * FY), R2 = new Float32Array(FX * FY), Y2 = new Float32Array(FX * FY);
      const fx0 = new Int16Array(FY), fx1 = new Int16Array(FY); let fBot = 0;
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = X0 + (i + .5) * CELL, y = Y0 + (j + .5) * CELL; if (y < BOT && Math.abs(x - C) < hwAt(y)) inside[i + j * NX] = 1; }
      for (let j = 0; j < FY; j++) { const w = hwAt(Y0 + (j + .5) * FC) / FC; fx0[j] = clamp(Math.ceil(FX / 2 - w), 0, FX / 2 - 1); fx1[j] = clamp(Math.floor(FX / 2 + w) - 1, FX / 2, FX - 1); if (Y0 + (j + .5) * FC < BOT - 1) fBot = j; }
      // 量(0..1) → 水面の高さ
      const LV = new Float32Array(401); let FCELLS = 0;
      { const cum = [0]; for (let y = BOT; y > FULL; y--) cum.push(cum[cum.length - 1] + hwAt(y - .5)); const T = cum[cum.length - 1]; let k = 0; for (let i = 0; i <= 400; i++) { const a = T * i / 400; while (k < cum.length - 2 && cum[k + 1] < a) k++; LV[i] = BOT - k - clamp((a - cum[k]) / Math.max(1e-6, cum[k + 1] - cum[k]), 0, 1); } FCELLS = T * 2 / (FC * FC); }
      const levelOf = v => { const q = clamp(v, 0, 1) * 400, i = Math.min(399, q | 0); return lerp(LV[i], LV[i + 1], q - i); };
      const tank = { v: 0, r: 0, y: 0, b: 0, lv: BOT, awake: 0, vary: 0, calm: 0, ver: 1, jt: -1 };
      const mean = () => tank.v > 1e-5 ? [tank.r / tank.v, tank.y / tank.v, tank.b / tank.v] : [1, 0, 0];
      const meanCol = () => { const m = mean(); return dye(m[0], m[1], m[2]); };
      const LN = 96, LUT = new Uint32Array(LN * LN);
      for (let j = 0; j < LN; j++) for (let i = 0; i < LN; i++) { const r = i / (LN - 1), y = j / (LN - 1), c = dye(r, y, Math.max(0, 1 - r - y)); LUT[i + j * LN] = (255 << 24) | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0]); }
      const fcv = api.canvas(FX, FY), fg = fcv.getContext('2d'), fim = fg.createImageData(FX, FY), f32 = new Uint32Array(fim.data.buffer); let fver = 0;
      const topRow = () => clamp(Math.floor((tank.lv - Y0) / FC), 0, fBot);

      function wake() { tank.awake = 1; tank.calm = 0; }
      function push(x, y, vx, vy, rad) { // 画素の速さで押す
        const cx = (x - X0) / CELL, cy = (y - Y0) / CELL, r = rad / CELL, tu = vx / CELL, tv = vy / CELL; wake();
        for (let j = Math.max(0, Math.floor(cy - r)); j <= Math.min(NY - 1, Math.ceil(cy + r)); j++) for (let i = Math.max(0, Math.floor(cx - r)); i <= Math.min(NX - 1, Math.ceil(cx + r)); i++) {
          let d = ((i - cx) ** 2 + (j + .5 - cy) ** 2) / (r * r); if (d < 1 && tu) { const w = (1 - d) * .6, q = i + j * (NX + 1); U[q] += (tu - U[q]) * w; }
          d = ((i + .5 - cx) ** 2 + (j - cy) ** 2) / (r * r); if (d < 1 && tv) { const w = (1 - d) * .6, q = i + j * NX; V[q] += (tv - V[q]) * w; }
        }
      }
      function inkAt(x, y, k, vol, rad, long) { // 本当の量と格子の色の差を、注いだ所の筋に入れる
        const cx = (x - X0) / FC, r = rad / FC, l = r * long, cy = (y - Y0) / FC + (l - r) * .8, jt = topRow(), m = mean(); let sum = 0;
        const have = k === 0 ? tank.mr : k === 1 ? tank.my : 1 - tank.mr - tank.my, need = Math.max(vol * FCELLS * .5, Math.min(vol * FCELLS * 4, (m[k] - have) * tank.v * FCELLS * .5));
        const j0 = Math.max(jt, Math.floor(cy - l)), j1 = Math.min(fBot, Math.ceil(cy + l)), i0 = Math.max(0, Math.floor(cx - r)), i1 = Math.min(FX - 1, Math.ceil(cx + r));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = ((i + .5 - cx) / r) ** 2 + ((j + .5 - cy) / l) ** 2; if (d < 1) sum += (1 - d) * (1 - (k === 0 ? R[i + j * FX] : k === 1 ? Y[i + j * FX] : 1 - R[i + j * FX] - Y[i + j * FX])); }
        if (sum <= 0) return; const amp = need / sum, tr = k === 0 ? 1 : 0, ty = k === 1 ? 1 : 0;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = ((i + .5 - cx) / r) ** 2 + ((j + .5 - cy) / l) ** 2; if (d < 1) { const w = Math.min(.95, (1 - d) * amp), q = i + j * FX; R[q] += (tr - R[q]) * w; Y[q] += (ty - Y[q]) * w; } }
        wake();
      }
      function spreadEdges(jt) { // 器の外側へ色をのばしておく（にじみ止め）
        for (let j = jt; j <= fBot; j++) { const o = j * FX, a = fx0[j], b = fx1[j], ra = R[o + a], ya = Y[o + a], rb = R[o + b], yb = Y[o + b]; for (let i = 0; i < a; i++) { R[o + i] = ra; Y[o + i] = ya; } for (let i = b + 1; i < FX; i++) { R[o + i] = rb; Y[o + i] = yb; } }
        for (let j = Math.max(0, jt - 6); j < jt; j++) { R.copyWithin(j * FX, jt * FX, jt * FX + FX); Y.copyWithin(j * FX, jt * FX, jt * FX + FX); }
        for (let j = fBot + 1; j < FY; j++) { R.copyWithin(j * FX, fBot * FX, fBot * FX + FX); Y.copyWithin(j * FX, fBot * FX, fBot * FX + FX); }
      }
      function fluid(dt, stir) {
        if (tank.v < .004 || !tank.awake) return;
        const jt = clamp(Math.ceil((tank.lv - Y0) / CELL - .5), 0, NY - 1), W1 = NX + 1;
        if (jt !== tank.jt) { tank.jt = jt; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) act[i + j * NX] = j >= jt && inside[i + j * NX] ? 1 : 0; }
        // 力: 黄は軽く青は重い / ゆっくりした大きな渦
        const buoy = 26 * dt, sw = stir * dt;
        for (let j = Math.max(1, jt); j < NY; j++) for (let i = 0; i < NX; i++) { const c = i + j * NX; if (!act[c]) continue; const q = i * K + 1 + (j * K) * FX, r = R[q], y = Y[q], b = 1 - r - y; V[c] += (b - y) * buoy; }
        if (sw) { const cy = (jt + NY) / 2, hh = Math.max(3, (NY - jt) / 2); for (let j = jt; j < NY; j++) { const ay = (j + .5 - cy) / hh; for (let i = 0; i < NX; i++) { if (!act[i + j * NX]) continue; const ax = (i + .5 - NX / 2) / 30; U[i + j * W1] += -ay * sw * (1 - ax * ax); V[i + j * NX] += ax * sw * .8 * Math.max(0, 1 - ay * ay); } } }
        // 壁・水面は通さない
        const damp = 1 - .55 * dt;
        for (let j = 0; j < NY; j++) { U[j * W1] = U[NX + j * W1] = 0; for (let i = 1; i < NX; i++) { const q = i + j * W1; U[q] = act[i + j * NX] && act[i - 1 + j * NX] ? U[q] * damp : 0; } }
        for (let i = 0; i < NX; i++) { V[i] = 0; V[i + NY * NX] = 0; }
        for (let j = 1; j < NY; j++) for (let i = 0; i < NX; i++) { const q = i + j * NX; V[q] = act[q] && act[q - NX] ? V[q] * damp : 0; }
        // 圧力（逐次過緩和）
        for (let j = jt; j < NY; j++) for (let i = 0; i < NX; i++) { const c = i + j * NX; if (act[c]) DV[c] = U[i + 1 + j * W1] - U[i + j * W1] + V[c + NX] - V[c]; else P[c] = 0; }
        for (let n = 0; n < 13; n++) for (let j = jt; j < NY; j++) for (let i = 1; i < NX - 1; i++) {
          const c = i + j * NX; if (!act[c]) continue; let s = 0, m = 0;
          if (act[c - 1]) { s += P[c - 1]; m++; } if (act[c + 1]) { s += P[c + 1]; m++; } if (j > jt && act[c - NX]) { s += P[c - NX]; m++; } if (j < NY - 1 && act[c + NX]) { s += P[c + NX]; m++; }
          if (m) P[c] += 1.6 * ((s - DV[c]) / m - P[c]);
        }
        let pm = 0, pn = 0; for (let c = jt * NX; c < NX * NY; c++) if (act[c]) { pm += P[c]; pn++; } pm /= Math.max(1, pn);
        for (let c = jt * NX; c < NX * NY; c++) if (act[c]) P[c] -= pm;
        let top = 0;
        for (let j = jt; j < NY; j++) for (let i = 1; i < NX; i++) { const c = i + j * NX; if (act[c] && act[c - 1]) { const q = i + j * W1; U[q] = clamp(U[q] - P[c] + P[c - 1], -110, 110); const s = Math.abs(U[q]); if (s > top) top = s; } }
        for (let j = jt + 1; j < NY; j++) for (let i = 0; i < NX; i++) { const c = i + j * NX; if (act[c] && act[c - NX]) { V[c] = clamp(V[c] - P[c] + P[c - NX], -110, 110); const s = Math.abs(V[c]); if (s > top) top = s; } }
        // 色を運ぶ
        const jf = topRow(), vdt = dt; let sr = 0, sy = 0, sq = 0, n = 0;
        const m = mean(), rest = tank.rest || 0, fx = tank.flow > 0 ? .002 : .012, keep = (.03 + .3 * smooth((rest - 1.4) / 3.5)) * dt, fixR = (m[0] - tank.mr) * fx || 0, fixY = (m[1] - tank.my) * fx || 0;
        for (let j = jf; j <= fBot; j++) {
          const y = (j + .5) / K, uy = y - .5, uj = clamp(Math.floor(uy), 0, NY - 2), uf = clamp(uy - uj, 0, 1), vj = Math.min(NY - 1, y | 0), vf = y - vj, o = j * FX, uo = uj * W1, vo = vj * NX;
          for (let i = fx0[j], e = fx1[j]; i <= e; i++) {
            const x = (i + .5) / K, ui = x | 0, ux = x - ui; let vx = x - .5, vi = vx | 0; vx -= vi; if (vi > NX - 2) { vi = NX - 2; vx = 1; }
            const a = uo + ui, b = vo + vi;
            const u = (U[a] * (1 - ux) + U[a + 1] * ux) * (1 - uf) + (U[a + W1] * (1 - ux) + U[a + W1 + 1] * ux) * uf;
            const v = (V[b] * (1 - vx) + V[b + 1] * vx) * (1 - vf) + (V[b + NX] * (1 - vx) + V[b + NX + 1] * vx) * vf;
            let bx = i - u * vdt * K, by = j - v * vdt * K;
            if (bx < 0) bx = 0; else if (bx > FX - 1.001) bx = FX - 1.001; if (by < jf) by = jf; else if (by > fBot) by = fBot;
            const ix = bx | 0, iy = by | 0, tx = bx - ix, ty = by - iy, s = ix + iy * FX, s2 = iy < FY - 1 ? s + FX : s, w0 = (1 - tx) * (1 - ty), w1 = tx * (1 - ty), w2 = (1 - tx) * ty, w3 = tx * ty;
            let r = R[s] * w0 + R[s + 1] * w1 + R[s2] * w2 + R[s2 + 1] * w3, yy = Y[s] * w0 + Y[s + 1] * w1 + Y[s2] * w2 + Y[s2 + 1] * w3;
            r += (m[0] - r) * keep + fixR; yy += (m[1] - yy) * keep + fixY; if (r < 0) r = 0; else if (r > 1) r = 1; if (yy < 0) yy = 0; else if (yy > 1) yy = 1;
            R2[o + i] = r; Y2[o + i] = yy; sr += r; sy += yy; const dr = r - m[0], dy = yy - m[1]; sq += dr * dr + dy * dy; n++;
          }
        }
        let q = R; R = R2; R2 = q; q = Y; Y = Y2; Y2 = q; spreadEdges(jf); tank.ver++;
        tank.mr = sr / Math.max(1, n); tank.my = sy / Math.max(1, n); tank.vary = Math.sqrt(sq / Math.max(1, n));
        // 速さ自身を運ぶ
        const smp = (A, wd, ht, x, y) => { x = clamp(x, 0, wd - 1.001); y = clamp(y, 0, ht - 1.001); const i = x | 0, j = y | 0, tx = x - i, ty = y - j, s = i + j * wd; return (A[s] * (1 - tx) + A[s + 1] * tx) * (1 - ty) + (A[s + wd] * (1 - tx) + A[s + wd + 1] * tx) * ty; };
        for (let j = jt; j < NY; j++) for (let i = 1; i < NX; i++) { const q1 = i + j * W1; if (!act[i + j * NX] || !act[i - 1 + j * NX]) { U2[q1] = 0; continue; } const u = U[q1], v = smp(V, NX, NY + 1, i - .5, j + .5); U2[q1] = smp(U, W1, NY, i - u * dt, j - v * dt); }
        for (let j = jt + 1; j < NY; j++) for (let i = 0; i < NX; i++) { const q1 = i + j * NX; if (!act[q1] || !act[q1 - NX]) { V2[q1] = 0; continue; } const v = V[q1], u = smp(U, W1, NY, i + .5, j - .5); V2[q1] = smp(V, NX, NY + 1, i - u * dt, j - v * dt); }
        q = U; U = U2; U2 = q; q = V; V = V2; V2 = q;
        if (top < 1.2 && tank.vary < .012 && !(tank.flow > 0)) { if ((tank.calm += dt) > .8) { tank.awake = 0; U.fill(0); V.fill(0); } } else tank.calm = 0;
      }
      const velAt = (x, y) => { if (!tank.awake) return [0, 0]; const i = clamp(Math.floor((x - X0) / CELL), 0, NX - 1), j = clamp(Math.floor((y - Y0) / CELL), 0, NY - 1); return [(U[i + j * (NX + 1)] + U[i + 1 + j * (NX + 1)]) * CELL / 2, (V[i + j * NX] + V[i + (j + 1) * NX]) * CELL / 2]; };

      /* ---- 水面の波 ---- */
      const WN = 57, wh = new Float32Array(WN), wv = new Float32Array(WN), WX = i => C - 224 + i * 8;
      function wave(x, k, rad) { const c = (x - C + 224) / 8; for (let i = 0; i < WN; i++) { const d = (i - c) * 8 / rad; if (d * d < 9) wv[i] += k * Math.exp(-d * d); } }
      function waves(dt) {
        const s = clamp(tank.v * 6, .15, 1);
        for (let n = 0; n < 2; n++) { const d = dt / 2; for (let i = 0; i < WN; i++) { const l = wh[Math.max(0, i - 1)], r = wh[Math.min(WN - 1, i + 1)]; wv[i] += ((l + r - 2 * wh[i]) * 1500 - wh[i] * 26) * d; wv[i] *= 1 - 1.9 * d; } for (let i = 0; i < WN; i++) wh[i] = clamp(wh[i] + wv[i] * d, -24 * s, 24 * s); }
        let m = 0; for (let i = 0; i < WN; i++) m += wh[i]; m /= WN; for (let i = 0; i < WN; i++) wh[i] -= m * .2;
      }
      const whAt = x => { const q = clamp((x - C + 224) / 8, 0, WN - 1.001), i = q | 0; return lerp(wh[i], wh[i + 1], q - i); };

      /* ================= 絵を焼く ================= */
      const JX = [424, 654, 942], JY = [442, 276, 442], JD = [1, 1, -1];
      const EASEL = { x: 1192, y: 716 }, SLOT = [[222, 126], [334, 126], [446, 126], [920, 126], [1032, 126], [1144, 126]];
      const BOTS = [[96, 520, 0], [174, 520, 1], [252, 520, 2], [1130, 520, 1], [1208, 520, 2], [1286, 520, 0]];
      const tube = [];
      { const add = (x, y) => tube.push([x, y]); const arc = (cx, cy, r, a, b, n) => { for (let i = 1; i <= n; i++) { const q = lerp(a, b, i / n); add(cx + Math.cos(q) * r, cy + Math.sin(q) * r); } };
        add(738, 926); add(786, 926); arc(786, 948, 22, -Math.PI / 2, 0, 6); add(808, 966); arc(834, 966, 26, Math.PI, Math.PI / 2, 6); add(946, 992);
        arc(946, 958, 34, Math.PI / 2, Math.PI / 2 - TAU, 22); add(1034, 992); arc(1034, 958, 34, Math.PI / 2, Math.PI / 2 - TAU, 22); add(1166, 992); arc(1166, 966, 26, Math.PI / 2, 0, 6); add(1192, 868); }
      let tubeLen = 0; for (let i = 1; i < tube.length; i++) tubeLen += Math.hypot(tube[i][0] - tube[i - 1][0], tube[i][1] - tube[i - 1][1]);
      const tubeP = new Path2D(); tube.forEach((q, i) => i ? tubeP.lineTo(q[0], q[1]) : tubeP.moveTo(q[0], q[1]));

      const brass = (g, x0, y0, x1, y1) => { const c = g.createLinearGradient(x0, y0, x1, y1); c.addColorStop(0, '#fff0c2'); c.addColorStop(.35, '#efc36c'); c.addColorStop(.75, '#cf9440'); c.addColorStop(1, '#e8bd6d'); return c; };
      const soft = (g, x, y, rx, ry, a, col) => { g.save(); g.translate(x, y); g.scale(rx, ry); const c = g.createRadialGradient(0, 0, .1, 0, 0, 1); c.addColorStop(0, `rgba(${col || '150,70,110'},${a})`); c.addColorStop(.5, `rgba(${col || '150,70,110'},${a * .55})`); c.addColorStop(1, `rgba(${col || '150,70,110'},0)`); g.fillStyle = c; g.fillRect(-1, -1, 2, 2); g.restore(); };
      function shelf(g, x, y, w) {
        soft(g, x + w / 2 + 14, y + 34, w * .56, 34, .22);
        for (const q of [x + 26, x + w - 26]) { g.strokeStyle = brass(g, q - 6, 0, q + 6, 0); g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(q, y + 14); g.lineTo(q, y + 44); g.stroke(); g.fillStyle = '#e9b961'; ell(g, q, y + 45, 7, 7); g.fill(); g.fillStyle = '#fff3cd'; ell(g, q - 2, y + 43, 2.4, 2.4); g.fill(); }
        const c = g.createLinearGradient(0, y - 6, 0, y + 18); c.addColorStop(0, '#ffffff'); c.addColorStop(.45, '#fff6f8'); c.addColorStop(.5, '#f7d3df'); c.addColorStop(1, '#eeb7ca'); g.fillStyle = c; rr(g, x, y - 5, w, 22, 8); g.fill();
      }
      const bg = api.layer(BLEED.w, BLEED.h, g => {
        g.translate(-BLEED.x, -BLEED.y); const L = BLEED.x, Rr = BLEED.x + BLEED.w;
        let c = g.createLinearGradient(0, 0, 0, 850); c.addColorStop(0, '#fff1f4'); c.addColorStop(.6, '#fde0e8'); c.addColorStop(1, '#f9cbd9'); g.fillStyle = c; g.fillRect(L, BLEED.y, BLEED.w, 920);
        for (let x = L + 14; x < Rr; x += 76) { c = g.createLinearGradient(x, 0, x + 38, 0); c.addColorStop(0, 'rgba(255,255,255,.62)'); c.addColorStop(1, 'rgba(255,255,255,.34)'); g.fillStyle = c; g.fillRect(x, BLEED.y, 38, 660); }
        // 腰板のタイル
        g.fillStyle = '#f6c6d5'; g.fillRect(L, 572, BLEED.w, 290);
        for (let r = 0; r < 5; r++) for (let x = L - (r % 2) * 46; x < Rr; x += 92) { const y = 590 + r * 52; c = g.createLinearGradient(x, y, x + 30, y + 48); c.addColorStop(0, '#fffafb'); c.addColorStop(.5, '#feeaf0'); c.addColorStop(1, '#fbdbe5'); g.fillStyle = c; rr(g, x + 2.5, y + 2.5, 87, 47, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; rr(g, x + 9, y + 7, 40, 4, 2); g.fill(); }
        c = g.createLinearGradient(0, 562, 0, 594); c.addColorStop(0, '#ffffff'); c.addColorStop(.6, '#fdeef3'); c.addColorStop(1, '#e9aec3'); g.fillStyle = c; g.fillRect(L, 562, BLEED.w, 28);
        soft(g, C, 600, 900, 26, .12);
        // 左上からの光と右下のかげり
        c = g.createRadialGradient(180, 40, 60, 400, 260, 1300); c.addColorStop(0, 'rgba(255,252,232,.75)'); c.addColorStop(.35, 'rgba(255,248,236,.25)'); c.addColorStop(1, 'rgba(214,120,160,.24)'); g.fillStyle = c; g.fillRect(L, BLEED.y, BLEED.w, 920);
        // 中央の壁かざり（器をひきたてる丸い淡い光）
        c = g.createRadialGradient(C, 600, 40, C, 600, 430); c.addColorStop(0, 'rgba(255,255,255,.85)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.fillRect(C - 430, 170, 860, 690);
        // 棚
        shelf(g, 164, 180, 340); shelf(g, 862, 180, 340); shelf(g, 50, 520, 250); shelf(g, 1084, 520, 250);
        for (const [x, y] of SLOT) { soft(g, x + 6, y + 6, 58, 62, .25); c = g.createLinearGradient(x - 50, y - 50, x + 50, y + 50); c.addColorStop(0, '#ffffff'); c.addColorStop(1, '#f2bfd0'); g.fillStyle = c; rr(g, x - 51, y - 48, 102, 98, 12); g.fill(); g.fillStyle = 'rgba(200,110,145,.35)'; rr(g, x - 43, y - 40, 86, 82, 8); g.fill(); c = g.createLinearGradient(x - 40, y - 40, x + 30, y + 40); c.addColorStop(0, '#fffefc'); c.addColorStop(1, '#fdf1f1'); g.fillStyle = c; rr(g, x - 41, y - 37.5, 83, 80, 7); g.fill(); }
        // 右上のつりランプ
        g.strokeStyle = '#d9a354'; g.lineWidth = 4; g.beginPath(); g.moveTo(1284, 30); g.lineTo(1284, 118); g.stroke(); soft(g, 1300, 196, 130, 120, .35, '255,240,190');
        c = g.createLinearGradient(1236, 0, 1336, 0); c.addColorStop(0, '#ffd3e0'); c.addColorStop(.35, '#fb9fbd'); c.addColorStop(1, '#dd7199'); g.fillStyle = c; g.beginPath(); g.moveTo(1270, 116); g.lineTo(1298, 116); g.bezierCurveTo(1326, 128, 1338, 152, 1340, 176); g.lineTo(1228, 176); g.bezierCurveTo(1230, 152, 1242, 128, 1270, 116); g.fill(); g.fillStyle = '#fffbe6'; ell(g, 1284, 177, 50, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, 1252, 148, 6, 18, .5); g.fill();
        // 台
        c = g.createLinearGradient(0, 838, 0, 962); c.addColorStop(0, '#f7d5df'); c.addColorStop(.12, '#fff4f6'); c.addColorStop(.7, '#ffffff'); c.addColorStop(1, '#fdeef2'); g.fillStyle = c; g.fillRect(L, 838, BLEED.w, 126);
        soft(g, C, 842, 1000, 16, .22);
        g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = L + (i * 397) % BLEED.w, y = 858 + (i * 53) % 92; g.strokeStyle = `rgba(240,170,195,${.12 + (i % 3) * .05})`; g.lineWidth = 2 + i % 3; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y - 12, x + 70, y + 14, x + 130 + i % 5 * 12, y - 4); g.stroke(); }
        c = g.createLinearGradient(0, 958, 0, 980); c.addColorStop(0, '#ffffff'); c.addColorStop(1, '#f0b4c8'); g.fillStyle = c; g.fillRect(L, 958, BLEED.w, 22);
        c = g.createLinearGradient(0, 978, 0, 1084); c.addColorStop(0, '#e985aa'); c.addColorStop(.25, '#f29cbc'); c.addColorStop(1, '#e88fb0'); g.fillStyle = c; g.fillRect(L, 978, BLEED.w, 110);
        for (let x = L + 20; x < Rr; x += 58) { g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x, 980, 4, 104); g.fillStyle = 'rgba(180,60,110,.16)'; g.fillRect(x + 4, 980, 4, 104); }
        // くだもの皿
        soft(g, 366, 924, 104, 22, .4); const dish = (x, y) => { c = g.createLinearGradient(x - 70, 0, x + 80, 0); c.addColorStop(0, '#ffffff'); c.addColorStop(.5, '#eef6ff'); c.addColorStop(1, '#c9d6ec'); g.fillStyle = c; g.beginPath(); g.moveTo(x - 80, y - 28); g.quadraticCurveTo(x - 62, y + 18, x - 26, y + 20); g.lineTo(x + 26, y + 20); g.quadraticCurveTo(x + 62, y + 18, x + 80, y - 28); g.closePath(); g.fill(); };
        g.fillStyle = '#d5dff0'; ell(g, 356, 876, 80, 13); g.fill(); fruit(g, 1, 312, 852, .86); fruit(g, 2, 396, 854, .9); fruit(g, 0, 352, 836, .98); fruit(g, 0, 372, 866, .7); fruit(g, 1, 340, 872, .62); dish(356, 904);
        g.fillStyle = 'rgba(245,143,184,.7)'; for (let i = -3; i < 4; i++) { ell(g, 356 + i * 19, 897 + (3 - Math.abs(i)) * 1.6, 5, 5); g.fill(); }
        // 絵の台
        const E = EASEL; soft(g, E.x + 12, 890, 180, 26, .42); soft(g, E.x + 16, E.y + 14, 190, 190, .3);
        c = g.createLinearGradient(0, 858, 0, 894); c.addColorStop(0, '#ffffff'); c.addColorStop(1, '#eeb4c8'); g.fillStyle = c; rr(g, E.x - 120, 856, 240, 32, 14); g.fill();
        c = g.createLinearGradient(E.x - 160, E.y - 150, E.x + 160, E.y + 150); c.addColorStop(0, '#ffe1ea'); c.addColorStop(.3, '#fbb3cb'); c.addColorStop(1, '#ec87ab'); g.fillStyle = c; rr(g, E.x - 158, E.y - 138, 316, 280, 30); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(E.x - 148, E.y + 90); g.lineTo(E.x - 148, E.y - 104); g.quadraticCurveTo(E.x - 146, E.y - 128, E.x - 120, E.y - 129); g.lineTo(E.x + 90, E.y - 129); g.stroke();
        g.fillStyle = 'rgba(170,60,105,.35)'; rr(g, E.x - 139, E.y - 121, 278, 244, 19); g.fill(); c = g.createLinearGradient(E.x - 130, E.y - 120, E.x + 120, E.y + 120); c.addColorStop(0, '#fffefd'); c.addColorStop(1, '#fdf3f2'); g.fillStyle = c; rr(g, E.x - 134, E.y - 115, 271, 236, 16); g.fill();
        // 管のかげ
        g.save(); g.translate(5, 9); g.strokeStyle = 'rgba(150,50,95,.22)'; g.lineWidth = 22; g.lineJoin = 'round'; g.stroke(tubeP); g.restore();
        // 水さしの軸受け
        for (let i = 0; i < 3; i++) { const x = JX[i], y = JY[i], pt = [['#ffe9ec', '#ffc6cf'], ['#fffbe0', '#ffeca0'], ['#eaf4ff', '#bddcff']][i];
          soft(g, x + 14, y - 20, 150, 220, .26); c = g.createLinearGradient(x - 104, y - 240, x + 104, y + 120); c.addColorStop(0, '#ffffff'); c.addColorStop(1, '#f3bccf'); g.fillStyle = c; rr(g, x - 104, y - 238, 208, 364, 100); g.fill();
          c = g.createLinearGradient(x - 90, y - 230, x + 90, y + 110); c.addColorStop(0, pt[0]); c.addColorStop(1, pt[1]); g.fillStyle = c; rr(g, x - 93, y - 227, 186, 342, 90); g.fill();
          g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 137, 84, Math.PI, Math.PI * 1.45); g.stroke();
          soft(g, x + 18, y + 26, 100, 120, .24); g.fillStyle = '#fff'; ell(g, x, y, 56, 56); g.fill(); c = g.createRadialGradient(x - 18, y - 20, 4, x, y, 56); c.addColorStop(0, '#fff'); c.addColorStop(1, '#f6bfd2'); g.fillStyle = c; ell(g, x, y, 54, 54); g.fill();
          // くだもののタンクと蛇口
          const ty = y - 184; soft(g, x + 8, ty + 12, 58, 54, .3); g.fillStyle = brass(g, x - 9, 0, x + 9, 0); rr(g, x - 9, ty + 20, 18, 34, 6); g.fill(); rr(g, x - 13, ty + 24, 26, 9, 4); g.fill(); fruit(g, i, x, ty, 1.12); }
        // 日よけ
        soft(g, C, 62, 1000, 34, .22);
        for (let i = 0, x = L; x < Rr; x += 71, i++) { c = g.createLinearGradient(0, -60, 0, 62); if (i % 2) { c.addColorStop(0, '#f58fb8'); c.addColorStop(.7, '#f9a4c5'); c.addColorStop(1, '#ef7faa'); } else { c.addColorStop(0, '#fff3f6'); c.addColorStop(.7, '#ffffff'); c.addColorStop(1, '#f6dbe5'); } g.fillStyle = c; g.beginPath(); g.moveTo(x, -60); g.lineTo(x + 71, -60); g.lineTo(x + 71, 22); g.arc(x + 35.5, 22, 35.5, 0, Math.PI); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, x + 24, 30, 6, 14, .4); g.fill(); }
        c = g.createLinearGradient(0, -60, 0, 10); c.addColorStop(0, 'rgba(190,80,130,.28)'); c.addColorStop(1, 'rgba(190,80,130,0)'); g.fillStyle = c; g.fillRect(L, -60, BLEED.w, 70);
        // 器の影
        soft(g, C + 22, 938, 250, 30, .45);
      });

      function glassJug(dir, kind, front) {
        return api.layer(290, 300, g => {
          g.translate(145, 155); g.scale(dir, 1); const hl = dir; // 光は必ず左上から
          if (!front) {
            g.lineCap = 'round'; const hp = () => { g.beginPath(); g.moveTo(-60, -76); g.bezierCurveTo(-128, -92, -136, 28, -76, 52); };
            hp(); g.strokeStyle = 'rgba(120,135,185,.42)'; g.lineWidth = 21; g.stroke(); hp(); g.strokeStyle = 'rgba(232,242,255,.95)'; g.lineWidth = 15; g.stroke(); hp(); g.strokeStyle = 'rgba(165,185,225,.5)'; g.lineWidth = 6; g.stroke();
            g.save(); g.translate(-3, -4); hp(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4; g.stroke(); g.restore();
            jugPath(g); g.fillStyle = 'rgba(214,228,250,.5)'; g.fill();
            g.beginPath(); g.moveTo(-62, -108); g.quadraticCurveTo(10, -134, 98, -114); g.quadraticCurveTo(16, -90, -62, -108); g.fillStyle = 'rgba(190,206,238,.55)'; g.fill();
            g.beginPath(); g.moveTo(-62, -108); g.quadraticCurveTo(10, -134, 98, -114); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; g.stroke();
          } else {
            g.save(); jugPath(g); g.clip();
            let c = g.createLinearGradient(-82, 0, 82, 0); c.addColorStop(0, 'rgba(150,120,190,.26)'); c.addColorStop(.12, 'rgba(170,150,210,.02)'); c.addColorStop(.88, 'rgba(170,150,210,.02)'); c.addColorStop(1, 'rgba(140,110,180,.28)'); g.fillStyle = c; g.fillRect(-110, -130, 220, 260);
            c = g.createLinearGradient(0, 74, 0, 112); c.addColorStop(0, 'rgba(255,255,255,0)'); c.addColorStop(.55, 'rgba(255,255,255,.12)'); c.addColorStop(.78, 'rgba(255,255,255,.62)'); c.addColorStop(1, 'rgba(160,150,205,.4)'); g.fillStyle = c; g.fillRect(-90, 74, 180, 40);
            g.fillStyle = 'rgba(255,255,255,.62)'; g.beginPath(); g.moveTo(-50 * hl, -58); g.bezierCurveTo(-56 * hl, -30, -68 * hl, -6, -66 * hl, 40); g.bezierCurveTo(-65 * hl, 66, -60 * hl, 78, -54 * hl, 84); g.bezierCurveTo(-54 * hl, 40, -52 * hl, 0, -36 * hl, -56); g.closePath(); g.fill();
            g.fillStyle = 'rgba(255,255,255,.34)'; g.beginPath(); g.moveTo(62 * hl, -14); g.quadraticCurveTo(74 * hl, 40, 62 * hl, 88); g.quadraticCurveTo(66 * hl, 40, 56 * hl, -10); g.closePath(); g.fill(); g.restore();
            jugPath(g); g.strokeStyle = 'rgba(126,140,196,.5)'; g.lineWidth = 3; g.stroke();
            g.beginPath(); g.moveTo(-62, -108); g.quadraticCurveTo(16, -90, 98, -114); g.strokeStyle = 'rgba(150,165,210,.5)'; g.lineWidth = 9; g.lineCap = 'round'; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.96)'; g.lineWidth = 5; g.stroke();
            // 真ちゅうの帯と軸
            c = brass(g, 0, 8, 0, 34); g.fillStyle = c; g.beginPath(); g.moveTo(-80, 10); g.quadraticCurveTo(0, 26, 80, 10); g.lineTo(80, 28); g.quadraticCurveTo(0, 44, -80, 28); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,250,220,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-79, 12); g.quadraticCurveTo(0, 28, 79, 12); g.stroke();
            g.fillStyle = 'rgba(110,60,20,.25)'; ell(g, 2 * hl, 28, 34, 34); g.fill(); c = g.createRadialGradient(-10 * hl, 12, 3, 0, 24, 34); c.addColorStop(0, '#ffffff'); c.addColorStop(1, '#ffe3ec'); g.fillStyle = c; ell(g, 0, 24, 31, 31); g.fill(); g.strokeStyle = brass(g, -30, 0, 30, 50); g.lineWidth = 5; g.stroke();
            g.save(); g.translate(0, 25); g.scale(dir, 1); fruit(g, kind, 0, 0, .56); g.restore();
          }
        }, 1.5);
      }
      const jugB = [0, 1, 2].map(i => glassJug(JD[i], i, false)), jugF = [0, 1, 2].map(i => glassJug(JD[i], i, true));
      const bowlOut = g => { g.moveTo(C - 226, RIM); for (let y = RIM; y < BOT; y += 6) g.lineTo(C - hwAt(y) - 7 * (1 - .3 * (y - RIM) / 290), y); g.quadraticCurveTo(C - 70, BOT + 9, C - 40, BOT + 9); g.lineTo(C + 40, BOT + 9); g.quadraticCurveTo(C + 70, BOT + 9, C + hwAt(BOT - 1) + 5, BOT - 1); for (let y = BOT - 1; y >= RIM; y -= 6) g.lineTo(C + hwAt(y) + 7 * (1 - .3 * (y - RIM) / 290), y); g.lineTo(C + 226, RIM); g.ellipse(C, RIM, 226, 25, 0, 0, Math.PI); };
      const BX = C - 270, BY = 570, BW = 540, BH = 390, RY = 25;
      const bowlB = api.layer(BW, BH, g => {
        g.translate(-BX, -BY); g.beginPath(); bowlOut(g); g.closePath(); let c = g.createLinearGradient(C - 226, 0, C + 226, 0); c.addColorStop(0, 'rgba(206,220,248,.55)'); c.addColorStop(.18, 'rgba(244,249,255,.4)'); c.addColorStop(.78, 'rgba(242,247,255,.32)'); c.addColorStop(1, 'rgba(196,210,244,.55)'); g.fillStyle = c; g.fill();
        g.fillStyle = 'rgba(222,232,250,.5)'; ell(g, C, RIM, 226, RY); g.fill();
        g.beginPath(); g.ellipse(C, RIM, 226, RY, 0, Math.PI, TAU); g.strokeStyle = 'rgba(140,156,206,.5)'; g.lineWidth = 9; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; g.stroke();
      }, 1.4);
      const bowlF = api.layer(BW, BH, g => {
        g.translate(-BX, -BY); let c;
        // 足と栓
        c = g.createLinearGradient(C - 90, 0, C + 90, 0); c.addColorStop(0, '#fff'); c.addColorStop(.3, '#dfe8fa'); c.addColorStop(.7, '#c2cfec'); c.addColorStop(1, '#eef3ff'); g.fillStyle = c; g.beginPath(); g.moveTo(C - 40, BOT + 6); g.quadraticCurveTo(C - 30, 922, C - 88, 934); g.quadraticCurveTo(C, 954, C + 88, 934); g.quadraticCurveTo(C + 30, 922, C + 40, BOT + 6); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,.7)'; ell(g, C - 40, 934, 26, 4, .12); g.fill();
        g.fillStyle = brass(g, 0, 912, 0, 942); rr(g, 712, 913, 34, 27, 8); g.fill();
        g.save(); g.beginPath(); bowlOut(g); g.closePath(); g.clip();
        c = g.createLinearGradient(C - 226, 0, C + 226, 0); c.addColorStop(0, 'rgba(120,115,185,.3)'); c.addColorStop(.06, 'rgba(140,140,205,.04)'); c.addColorStop(.94, 'rgba(130,130,195,.05)'); c.addColorStop(1, 'rgba(110,105,175,.34)'); g.fillStyle = c; g.fillRect(BX, BY, BW, BH);
        c = g.createLinearGradient(0, 850, 0, 910); c.addColorStop(0, 'rgba(255,255,255,0)'); c.addColorStop(.7, 'rgba(255,255,255,.3)'); c.addColorStop(1, 'rgba(120,120,180,.42)'); g.fillStyle = c; g.fillRect(BX, 850, BW, 70);
        c = g.createLinearGradient(0, 640, 0, 866); c.addColorStop(0, 'rgba(255,255,255,.62)'); c.addColorStop(.6, 'rgba(255,255,255,.4)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.beginPath(); g.moveTo(C - 198, 652); g.quadraticCurveTo(C - 196, 642, C - 186, 644); g.lineTo(C - 176, 646); g.quadraticCurveTo(C - 168, 648, C - 169, 658); g.bezierCurveTo(C - 176, 740, C - 168, 806, C - 138, 866); g.bezierCurveTo(C - 188, 812, C - 202, 740, C - 198, 652); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,.24)'; g.beginPath(); g.moveTo(C - 148, 652); g.bezierCurveTo(C - 156, 730, C - 150, 790, C - 126, 836); g.bezierCurveTo(C - 138, 780, C - 142, 720, C - 134, 654); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,.34)'; g.beginPath(); g.moveTo(C + 204, 660); g.bezierCurveTo(C + 206, 760, C + 184, 830, C + 128, 874); g.bezierCurveTo(C + 172, 824, C + 192, 750, C + 192, 662); g.closePath(); g.fill(); g.restore();
        g.beginPath(); bowlOut(g); g.strokeStyle = 'rgba(132,144,200,.5)'; g.lineWidth = 3; g.stroke();
        g.beginPath(); g.ellipse(C, RIM, 226, RY, 0, 0, Math.PI); g.strokeStyle = 'rgba(130,146,200,.55)'; g.lineWidth = 13; g.stroke(); c = g.createLinearGradient(C - 226, 0, C + 226, 0); c.addColorStop(0, '#fff'); c.addColorStop(.3, '#fff'); c.addColorStop(.55, '#dfe8fb'); c.addColorStop(1, '#fff'); g.strokeStyle = c; g.lineWidth = 8; g.stroke();
      }, 1.4);

      const miniL = PICS.map(f => api.layer(100, 96, g => { g.translate(50, 48); g.scale(.3, .3); f(g, kit(g, null, true), 0, 0); }, 2));

      /* ================= 遊びの状態 ================= */
      let t = 0, joy = 0, hop = 0, hopV = 0, nextNote = 0, plop = 0, glow = 0, glowC = [255, 160, 190], easelKick = 0, round = 0, waitFull = 0, made = 0, bornT = 0, born = 0, glint = 0;
      const look = { x: 0, y: 0, tx: C, ty: 700 };
      const jugs = [0, 1, 2].map(i => ({ i, x: JX[i], y: JY[i], d: JD[i], a: 0, w: 0, v: 1, held: false, pull: 0, sl: 0, sv: 0, rip: 0, off: 0, L: 0, xl: 0, xr: 0, q: 0, acc: 0, wait: 0, drip: i * .4, nodes: [], broke: true, pop: 0 }));
      const drops = [], bubbles = [], rings = [], rib = [];
      const bottles = BOTS.map((b, i) => ({ x: b[0], y: b[1], k: b[2], w: 0, wv: 0, c: null, f: 0 }));
      const slots = SLOT.map(() => ({ cols: null, k: 0, kv: 0, bg: 0 }));
      const bowl = { ph: 0, t: 0 };                       // 0 ふつう / 1 いっぱい / 2 流れ出る
      const easel = { pic: 0, dye: 0, cols: null, show: 1, gone: false }, pipe = { on: false, head: 0, tail: 0 };
      let show = null, bands = [WHITE, WHITE], strands = [WHITE], cap = null; // cap: つかんでいるもの
      const motes = []; for (let i = 0; i < 16; i++) motes.push({ x: api.range(-100, 1400), y: api.range(80, 820), a: api.range(0, 6), s: api.range(2, 5) });
      const pourSnd = sfx.hold({ type: 'noise', f: 700, vol: 0, kind: 'bandpass', q: 1.6 }), pourLow = sfx.hold({ type: 'noise', f: 300, vol: 0, kind: 'lowpass', q: 1 });

      const addDrop = (x, y, vx, vy, r, c, life, inn) => { if (drops.length < 190) drops.push({ x, y, vx, vy, r, c, life: life || 1.4, t: 0, in: !!inn }); };
      const addBubble = (x, y, r) => { if (bubbles.length < 54) bubbles.push({ x, y, r, a: api.range(0, 6), t: 0 }); };
      const addRing = (x, y, r, c, flat) => { if (rings.length < 26) rings.push({ x, y, r, c, t: 0, flat }); };
      const surfY = x => tank.lv + whAt(x);
      const floorY = x => { const d = Math.abs(x - C); if (d > HW) return RIM; let a = RIM, b = BOT; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (hwAt(m) > d) a = m; else b = m; } return a; };
      const rot = (a, p) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
      const setLook = (x, y) => { look.tx = x; look.ty = y; };

      function settle(j) { // 水さしの中の水面。角度と量から、つり合う高さをさがす
        const pts = JUG.map(p => rot(j.a, p)); let a = -170, b = 170; const want = j.v * JUGA;
        for (let n = 0; n < 15; n++) { const m = (a + b) / 2; if (areaBelow(pts, m) > want) a = m; else b = m; }
        j.L = (a + b) / 2; let xl = 1e9, xr = -1e9;
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; if ((p[1] > j.L) !== (q[1] > j.L)) { const x = p[0] + (q[0] - p[0]) * (j.L - p[1]) / (q[1] - p[1]); if (x < xl) xl = x; if (x > xr) xr = x; } }
        if (xl > xr) xl = xr = 0; j.xl = xl; j.xr = xr;
      }
      function addWater(j, vol, x, y, sp, w) { // 器にとどいた
        const room = 1 - tank.v, k = j.i, old = tank.v; tank.flow = .12;
        if (room > 0) { const a = Math.min(room, vol); tank.v += a; if (k === 0) tank.r += a; else if (k === 1) tank.y += a; else tank.b += a; }
        else { const f = 1 - Math.min(.02, vol); tank.r *= f; tank.y *= f; tank.b *= f; const a = tank.v * (1 - f); if (k === 0) tank.r += a; else if (k === 1) tank.y += a; else tank.b += a; }
        tank.lv = levelOf(tank.v);
        if (old < .006) { R.fill(k === 0 ? 1 : 0); Y.fill(k === 1 ? 1 : 0); tank.mr = k === 0 ? 1 : 0; tank.my = k === 1 ? 1 : 0; tank.ver++; }
        const str = clamp(w / 16, .25, 1.15), dep = Math.min(tank.lv + 14, BOT - 8);
        inkAt(x, dep, k, vol, 12 + 8 * str, 1 + 1.6 * str * clamp(tank.v * 3, 0, 1)); push(x + 2, dep + 8, Math.sin(t * 3.1) * 40 + j.d * 30, 330 * str, 15 + 9 * str); wave(x, 26 + 60 * str, 17);
        if (tank.v > .05 && api.rand() < .34 * str + .04) addBubble(x + api.range(-16, 16), Math.min(BOT - 14, tank.lv + api.range(20, 30 + 170 * str * clamp(tank.v * 2, 0, 1))), api.range(2.5, 8));
        if (api.rand() < .5 * str) addDrop(x + api.range(-8, 8), y - 4, api.range(-130, 130), api.range(-260, -110) * (.6 + str * .5), api.range(2, 5), INKS[k], 1.1, true);
        if (api.rand() < .14) addRing(x, 0, 12 + 10 * str, INKS[k], true);
      }

      function jugStep(j, dt) {
        const tgt = j.held ? clamp(j.pull / 235, -.06, 1) * 1.95 + .07 : 0, om = j.held ? 15 : 7.6, ze = j.held ? .82 : .5, w0 = j.w;
        j.w += ((tgt - j.a) * om * om - 2 * ze * om * j.w) * dt; j.a += j.w * dt; if (j.a < -.32) { j.a = -.32; j.w *= -.3; }
        const acc = (j.w - w0) / dt; j.sv += (-j.sl * 95 - j.sv * 3.4 - clamp(acc, -60, 60) * .42) * dt; j.sl = clamp(j.sl + j.sv * dt, -.34, .34); j.rip *= 1 - 1.6 * dt;
        j.off += ((j.held ? clamp(j.pull * .07, -8, 18) : 0) - j.off) * 12 * dt; j.pop = Math.max(0, j.pop - dt * 3.4);
        settle(j);
        const lip = rot(j.a, LIP), head = lip[1] - (j.L + j.sl * lip[0] * .5); let q = 0;
        if (head > 0 && j.v > 0 && j.a > .12) q = clamp(Math.pow(head / 34, 1.35) * .62, .02, .82);
        j.q = lerp(j.q, q, .35); let dv = Math.min(j.v, q * dt); j.v -= dv; if (j.v < .004 && j.a > .5) { dv += j.v; j.v = 0; }
        const wx = j.x + lip[0] * j.d, wy = j.y + j.off + lip[1]; j.lx = wx; j.ly = wy;
        // 注ぎ口から: 太ければ帯、細ければしずく
        const thin = q < .055; j.acc += dv; let emit = false;
        if (j.acc > 0 && (thin ? (j.wait += dt) > .085 : true)) { emit = true; j.wait = 0; }
        if (emit) {
          const sp = 46 + 150 * Math.sqrt(q), e = clamp(j.a, .3, 1.7);
          j.nodes.push({ x: wx, y: wy, vx: j.d * (sp * .34 * Math.sin(e) + 10) + Math.sin(t * 19 + j.i) * 5, vy: 44 + sp * .35 * (1 - Math.cos(e)), w: thin ? 8 + 5 * api.rand() : 13 + 32 * Math.sqrt(q / .82), v0: 90, dv: j.acc * .28, cut: thin || j.broke, drop: thin, hit: false });
          j.acc = 0; j.broke = thin;
          if (thin) sfx.tone({ f: penta(8 + (Math.floor(t * 7) % 3)), to: penta(11), dur: .05, vol: .035 });
        } else if (dv <= 0 && !thin) j.broke = true; else if (dv <= 0) j.broke = true;
        for (let n = j.nodes.length - 1; n >= 0; n--) {
          const o = j.nodes[n]; o.vy += 1500 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= 1 - .5 * dt;
          const land = Math.min(surfY(o.x), floorY(o.x) - 4);
          if (!o.hit && o.y >= land) { o.hit = true; addWater(j, o.dv, o.x, land, o.vy, widthOf(o)); if (o.drop) sfx.tone({ f: 500 + 500 * tank.v, to: 900 + 600 * tank.v, dur: .06, vol: .06 }); }
          if (o.y > land + 26) j.nodes.splice(n, 1);
        }
        // ゆっくり満ちる: くだものの蛇口からしずくが落ちる
        if (!j.held && Math.abs(j.a) < .3 && j.v < 1) {
          j.v = Math.min(1, j.v + dt * (j.v < .35 ? .22 : .15)); j.rip = Math.max(j.rip, .5);
        }
        j.drip += dt * (j.v < 1 && Math.abs(j.a) < .3 && !j.held ? 3.1 : .32);
        if (j.drip >= 1) { j.drip -= 1; if (Math.abs(j.a) < .3) { j.rip = Math.min(1, j.rip + .3); } }
      }
      const widthOf = o => o.drop ? o.w : o.w * Math.pow(o.v0 / (o.v0 + Math.max(0, o.vy - 44)), .42);

      function startShow() {
        const E = EASEL, i = easel.pic; show = { pic: i, cols: easel.cols, t: 0, x: E.x, y: E.y, s: 1, r: 0, a: 0, done: false }; easel.gone = true; easel.show = 0; rib.length = 0;
        api.spark(E.x, E.y - 20); made++; joy = 5; hopV = -300; glowC = easel.cols[3]; setLook(E.x, E.y);
        for (let n = 0; n < 34; n++) { const a = n / 34 * TAU; addDrop(E.x + Math.cos(a) * 90, E.y + Math.sin(a) * 80, Math.cos(a) * api.range(140, 460), Math.sin(a) * api.range(140, 420) - 190, api.range(5, 13), easel.cols[n % 7], 1.6); }
        const root = Math.round(mean()[1] * 4); [0, 2, 4, 5, 7, 9].forEach((s, n) => sfx.tone({ f: penta(s + root + 3), dur: .7, delay: n * .085, type: 'triangle', vol: .13 }));
        sfx.noise({ f: 900, to: 300, dur: .5, kind: 'lowpass', vol: .1 });
      }
      const SHOWT = 5.6, KEY = [[0, 1192, 716, 1], [.1, 1150, 610, 1.35], [.3, 960, 470, 2.15], [.5, 690, 420, 2.45], [.68, 470, 440, 2.2], [.84, 0, 0, 1.1], [1, 0, 0, .345]];
      function showStep(dt) {
        const s = show; s.t += dt; const u = Math.min(1, s.t / SHOWT), S = SLOT[s.pic], key = (n, c) => { n = clamp(n, 0, 6); if (n === 6) return c === 3 ? KEY[6][3] : S[c - 1]; if (n === 5) return c === 3 ? KEY[5][3] : lerp(KEY[4][c], S[c - 1], .62) - (c === 2 ? 30 : 0); return KEY[n][c]; };
        let n = 0; while (n < 5 && KEY[n + 1][0] < u) n++; const f = clamp((u - KEY[n][0]) / (KEY[n + 1][0] - KEY[n][0]), 0, 1);
        const cr = c => { const a = key(n - 1, c), b = key(n, c), d = key(n + 1, c), e = key(n + 2, c); return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); };
        const ox = s.x, env = Math.sin(Math.PI * clamp((u - .08) / .8, 0, 1)), k = s.pic;
        let dx = 0, dy = 0, r = 0;
        if (k === 0 || k === 5) { dy = Math.sin(s.t * 3) * 46; r = Math.cos(s.t * 3) * -.2; } else if (k === 1) { dy = Math.sin(s.t * 4) * 18; r = Math.sin(s.t * 2.2) * .2; } else if (k === 2) { dy = Math.sin(s.t * 1.7) * 26 - 20; dx = Math.sin(s.t * 1.2) * 50; r = Math.sin(s.t * 1.7) * .1; } else if (k === 3) { dy = Math.sin(s.t * 5) * 34; dx = Math.cos(s.t * 2.6) * 60; r = Math.sin(s.t * 2.6) * .22; } else { dy = -Math.abs(Math.sin(s.t * 4.2)) * 70 + 40; r = Math.sin(s.t * 4.2) * .08; }
        s.x = cr(1) + dx * env; s.y = cr(2) + dy * env; s.s = Math.max(.3, cr(3)) * (1 + .22 * Math.exp(-s.t * 3.5) * Math.sin(s.t * 15)); s.r = r * env; s.a = clamp(s.t * 3, 0, 1); setLook(s.x, s.y);
        glow = Math.max(glow, clamp(Math.sin(Math.PI * clamp(u * 1.12, 0, 1)) * 1.3, 0, 1));
        s.ry = s.ry === undefined ? s.y : lerp(s.ry, s.y, .1); rib.push({ x: s.x, y: s.ry + 14 * s.s, w: 30 * s.s }); if (rib.length > 120) rib.shift();
        // 色のしぶき
        const nz = k === 0 ? [-38, -112, -90] : k === 4 ? [-142, -56, -130] : null;
        if (u < .82) {
          if (nz && s.t > .5) { if ((s.n = (s.n || 0) + 1) % 3 === 0) { const p = rot(s.r, [nz[0] * s.s, nz[1] * s.s]), sd = s.n % 2 ? -1 : 1, h = .72 + .28 * Math.sin(s.t * 5); addDrop(s.x + p[0], s.y + p[1], sd * api.range(170, 330) * h, -api.range(420, 640) * h, api.range(5, 12), s.cols[api.pick([0, 2, 4, 6])], 1.9); } }
          else if (!nz && api.rand() < .7) { const a = api.range(0, TAU); addDrop(s.x + Math.cos(a) * 80 * s.s, s.y + Math.sin(a) * 60 * s.s, api.range(-160, 160), api.range(-260, 40), api.range(5, 12), s.cols[api.pick([0, 2, 4, 6])], 1.6); }
        }
        const nn = Math.floor(s.t * 5); if (nn !== s.nn && u < .8) { s.nn = nn; sfx.tone({ f: penta(6 + [0, 2, 4, 3, 5, 7, 6, 4][nn % 8]), dur: .35, type: 'sine', vol: .09 }); }
        if (u >= 1) { // 棚におさまる
          slots[s.pic].cols = s.cols; slots[s.pic].kv = 7; const b = bottles[(made - 1) % 6]; b.c = s.cols[3]; b.f = 0; b.wv = 3; addRing(S[0], S[1], 60, s.cols[3]); for (let q = 0; q < 10; q++) addDrop(S[0] + api.range(-40, 40), S[1] + api.range(-30, 30), api.range(-160, 160), api.range(-200, -40), api.range(3, 7), s.cols[q % 7], .9);
          sfx.tone({ f: penta(7), dur: .3, type: 'triangle', vol: .14 }); sfx.tone({ f: penta(10), dur: .5, delay: .1, type: 'triangle', vol: .12 }); show = null; easel.pic = (easel.pic + 1) % 6; easel.cols = null; easel.dye = 0; easel.gone = false; easel.show = 0;
        }
      }

      function bowlStep(dt) {
        bowl.t += dt; const B = bowl;
        if (B.ph === 0 && tank.v >= .992) { B.ph = 1; B.t = 0; [0, 2, 4].forEach((s, n) => sfx.tone({ f: penta(s + 5), dur: .5, delay: n * .1, type: 'triangle', vol: .12 })); joy = Math.max(joy, 1.4); setLook(C, 700); }
        else if (B.ph === 1) {
          if (api.rand() < .5) addBubble(C + api.range(-150, 150), api.range(BOT - 70, BOT - 16), api.range(3, 9)); wave(C + Math.sin(B.t * 9) * 120, 14, 40); waitFull += dt;
          if (B.t > .95 && !show && easel.show >= 1 && !easel.cols) {
            // いま器にある色のしま（下から上へ）をそのまま送り出す
            const jt = topRow(), bn = []; for (let b = 0; b < 7; b++) { let r = 0, y = 0, n = 0; const j0 = Math.round(lerp(fBot, jt, b / 7)), j1 = Math.round(lerp(fBot, jt, (b + 1) / 7)); for (let j = j0; j > j1; j--) for (let i = fx0[j]; i <= fx1[j]; i += 2) { r += R[i + j * FX]; y += Y[i + j * FX]; n++; } r /= Math.max(1, n); y /= Math.max(1, n); bn.push(dye(r, y, Math.max(0, 1 - r - y))); }
            bands = bn; const mm = mean(), mc = meanCol(), us = [0, 1, 2].filter(i => mm[i] > .1).sort((a, b) => mm[b] - mm[a]); // とび出すときの色の帯: もとの色 → できた色 → もとの色
            strands = us.length > 1 ? [INKS[us[0]], mixc(INKS[us[0]], mc, .6), mc, mixc(INKS[us[1]], mc, .6), INKS[us[1]]] : [mixc(mc, WHITE, .45), mixc(mc, WHITE, .2), mc, deep(mc, .5), mixc(mc, WHITE, .3)];
            easel.cols = bn; easel.dye = 0; B.ph = 2; B.t = 0; waitFull = 0; pipe.on = true; pipe.head = pipe.tail = 0; sfx.tone({ f: 180, to: 420, dur: .5, vol: .12 }); setLook(1000, 960);
          }
        } else if (B.ph === 2) {
          const f = smooth(clamp(B.t / 2.5, 0, 1)), sc = tank.v > 1e-6 ? Math.max(0, 1 - dt * (.5 + 2.6 * f) / Math.max(.12, 1 - f * .8)) : 0; const v0 = tank.v;
          tank.v = Math.max(0, Math.min(tank.v * sc, tank.v - dt * .16)); const k = v0 > 1e-6 ? tank.v / v0 : 0; tank.r *= k; tank.y *= k; tank.b *= k; tank.lv = levelOf(tank.v); wake();
          push(C, (tank.lv + BOT) / 2, Math.sin(t * 6) * 90, 210, 34); if (api.rand() < .2) sfx.tone({ f: 200 + 260 * (1 - tank.v), to: 340 + 300 * (1 - tank.v), dur: .07, vol: .06 });
          if (tank.v < .004) { tank.v = tank.r = tank.y = tank.b = 0; tank.lv = BOT; B.ph = 0; B.t = 0; U.fill(0); V.fill(0); P.fill(0); tank.awake = 0; round++; born = 0; bubbles.length = 0; }
        }
        // 管の中の先頭と終わり
        if (pipe.on) {
          pipe.head = Math.min(tubeLen, pipe.head + dt * 1150); if (B.ph !== 2) pipe.tail = Math.min(tubeLen, pipe.tail + dt * 1250);
          if (pipe.head >= tubeLen && easel.cols) { easel.dye = Math.min(1, easel.dye + dt / 1.55); setLook(EASEL.x, EASEL.y); if (api.rand() < .16) sfx.tone({ f: penta(3 + Math.floor(easel.dye * 7)), dur: .18, vol: .08 }); }
          if (pipe.tail >= tubeLen) pipe.on = false;
        }
        if (easel.cols && easel.dye >= 1 && !easel.gone && !show && !pipe.on) startShow();
        if (!easel.gone && easel.show < 1) easel.show = Math.min(1, easel.show + dt * 1.6);
      }

      function update(dt) {
        t += dt; joy = Math.max(0, joy - dt); glow = Math.max(0, glow - dt * .55); easelKick = Math.max(0, easelKick - dt * 2.2); glint = Math.max(0, glint - dt * 1.4); tank.flow = Math.max(0, (tank.flow || 0) - dt); tank.rest = tank.flow > 0 ? 0 : (tank.rest || 0) + dt;
        hopV += 1300 * dt; hop += hopV * dt; if (hop > 0) { hop = 0; hopV = joy > 1.2 ? -230 : 0; }
        let pour = 0; for (const j of jugs) { jugStep(j, dt); pour = Math.max(pour, j.nodes.length && !j.nodes[0].drop && j.nodes[0].hit ? .4 + j.q : 0); if (j.q > .05) setLook(j.lx, (j.ly + tank.lv) / 2); }
        bowlStep(dt); if (show) showStep(dt); else if (rib.length) rib.splice(0, 5); waves(dt); fluid(dt, tank.vary > .02 ? 14 * Math.sin(round * 2.4 + 1 + t * .13) : 0);
        pourSnd.set({ f: 520 + 900 * tank.v, vol: pour * .055 }); pourLow.set({ f: 240 + 260 * tank.v, vol: pour * .07 });
        if (pour && (plop -= dt) <= 0) { plop = api.range(.07, .16); const f = 230 + 330 * tank.v + api.range(0, 90); sfx.tone({ f, to: f * 1.5, dur: .055, vol: .05 }); }
        // 新しい色が生まれた
        if (!born && bowl.ph === 0 && tank.v > .12) { const m = mean().slice().sort((a, b) => b - a); if (m[1] > .24 && m[2] < .1 && tank.vary < .2) { born = 1; bornT = 1; joy = Math.max(joy, 1.1); hopV = -180; [0, 2, 4].forEach((s, n) => sfx.tone({ f: penta(s + 7), dur: .4, delay: n * .07, vol: .09 })); for (let n = 0; n < 12; n++) addBubble(C + api.range(-130, 130), api.range(tank.lv + 20, BOT - 14), api.range(4, 9)); wave(C, 120, 60); } }
        bornT = Math.max(0, bornT - dt * .8);
        const lx = clamp((look.tx - 176) / 520, -1, 1), ly = clamp((look.ty - 800) / 300, -1, 1); look.x += (lx - look.x) * 6 * dt; look.y += (ly - look.y) * 6 * dt;
        for (let n = drops.length - 1; n >= 0; n--) { const o = drops[n]; o.t += dt; o.vy += 900 * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.in && o.y > RIM - 10) { const w = hwAt(Math.min(o.y, BOT - 6)) - 6; if (Math.abs(o.x - C) > w) { o.x = C + Math.sign(o.x - C) * w; o.vx *= -.3; } } const inB = Math.abs(o.x - C) < hwAt(tank.lv) - 2 && tank.v > .01; if (inB && o.vy > 0 && o.y > surfY(o.x) && o.y < BOT) { wave(o.x, 14 + o.r * 3, 12); drops.splice(n, 1); } else if (o.t > o.life || o.y > 1100) drops.splice(n, 1); }
        for (let n = bubbles.length - 1; n >= 0; n--) { const o = bubbles[n], v = velAt(o.x, o.y); o.t += dt; o.x += (v[0] * .8 + Math.sin(o.t * 7 + o.a) * 14) * dt; o.y += (v[1] * .75 - 46 - o.r * 9) * dt; const w = hwAt(Math.min(o.y, BOT - 4)) - o.r - 5; o.x = clamp(o.x, C - w, C + w); if (o.y > BOT - 10) o.y = BOT - 10; if (o.y < tank.lv + 6 || tank.v < .02) { if (o.r > 4) { wave(o.x, -16, 12); addRing(o.x, 0, o.r * 1.6, WHITE, true); } bubbles.splice(n, 1); } }
        for (let n = rings.length - 1; n >= 0; n--) { rings[n].t += dt * 1.7; if (rings[n].t >= 1) rings.splice(n, 1); }
        for (const b of bottles) { b.wv += (-b.w * 130 - b.wv * 3.2) * dt; b.w += b.wv * dt; if (b.c) b.f = Math.min(1, b.f + dt * .8); }
        for (const s of slots) { s.kv += (-s.k * 160 - s.kv * 5) * dt; s.k += s.kv * dt; }
        for (const m of motes) { m.x += Math.sin(t * .4 + m.a) * 9 * dt + 5 * dt; m.y += Math.cos(t * .5 + m.a * 2) * 8 * dt; if (m.x > 1460) m.x = -100; }
        if (tank.v > .1 && bowl.ph === 0 && (nextNote -= dt) < 0) { nextNote = api.range(.5, 1.3); addBubble(C + api.range(-120, 120), BOT - 16, api.range(2.5, 6)); }
      }

      /* ================= 指 ================= */
      const near = (x, y) => { let b = null, bd = 1; for (const j of jugs) { const dx = (x - j.x + j.d * 12) / 128, dy = (y - j.y) / 150, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = j; } } return b; };
      function grab(j, x, y) { cap = { k: 'jug', j, x, y, far: 0 }; j.held = true; j.pull = 0; j.rip = 1; j.w += 1.6; j.pop = 1; setLook(j.x, j.y); sfx.tone({ f: penta([5, 7, 9][j.i]), dur: .22, type: 'triangle', vol: .12 }); sfx.noise({ f: 1800, dur: .04, vol: .05 }); }
      function down(p) {
        const { x, y } = p, j = near(x, y); cap = { k: 'none', x, y };
        if (j) { grab(j, x, y); return; }
        setLook(x, y);
        if (Math.abs(x - C) < 236 && y > 584 && y < 944) { cap.k = 'bowl'; poke(x, y, true); return; }
        for (const b of bottles) if (Math.abs(x - b.x) < 40 && y > b.y - 118 && y < b.y + 24) { b.wv += x < b.x ? 4.5 : -4.5; sfx.tone({ f: penta(8 + b.k * 2), dur: .5, vol: .12 }); addRing(x, y, 34, b.c || WHITE); return; }
        for (let i = 0; i < 6; i++) if (Math.abs(x - SLOT[i][0]) < 56 && Math.abs(y - SLOT[i][1]) < 62) { slots[i].kv = 6; sfx.tone({ f: penta(5 + i), dur: .4, type: 'triangle', vol: .12 }); addRing(x, y, 40, slots[i].cols ? slots[i].cols[3] : WHITE); return; }
        if (Math.abs(x - EASEL.x) < 165 && Math.abs(y - EASEL.y) < 150) { easelKick = 1; addRing(x, y, 46, easel.cols ? easel.cols[3] : [245, 143, 184]); sfx.tone({ f: penta(6), to: penta(7), dur: .2, vol: .1 }); return; }
        if (Math.abs(x - 176) < 80 && y > 720 && y < 930) { hopV = -330; joy = Math.max(joy, .9); sfx.tone({ f: 660, to: 990, dur: .12, vol: .12 }); addRing(x, y, 40, [255, 214, 100]); return; }
        addRing(x, y, 46, [240, 110, 165]); const c = Math.floor(api.rand() * 3); for (let n = 0; n < 8; n++) addDrop(x, y, api.range(-170, 170), api.range(-300, -90), api.range(4, 9), INKS[(c + n % 2) % 3], .9); sfx.tone({ f: penta(4 + Math.floor(api.rand() * 4)), dur: .12, vol: .07 });
      }
      function poke(x, y, first) {
        if (tank.v > .03 && y > tank.lv - 30) { wave(x, first ? 90 : 12, 26); if (first) { addRing(x, 0, 26, WHITE, true); for (let n = 0; n < 4; n++) addBubble(x + api.range(-20, 20), clamp(y + api.range(-10, 20), tank.lv + 14, BOT - 14), api.range(3, 8)); push(x, y, 0, 120, 30); sfx.tone({ f: 380 + 300 * tank.v, to: 700, dur: .09, vol: .1 }); } }
        else if (first) { glint = 1; addRing(x, y, 46, [128, 146, 226]); addRing(x, y, 24, [246, 130, 180]); for (let n = 0; n < 5; n++) addDrop(x, y, api.range(-110, 110), api.range(-200, -60), api.range(3, 6), [196, 214, 250], .8); sfx.tone({ f: penta(12), dur: .9, vol: .1 }); sfx.tone({ f: penta(14), dur: .7, delay: .03, vol: .05 }); }
      }
      function move(p) {
        if (!cap) return;
        if (cap.k === 'jug') { const j = cap.j; cap.far = Math.max(cap.far, Math.hypot(p.x - cap.x, p.y - cap.y)); j.pull = clamp(p.y - cap.y + Math.max(0, (p.x - cap.x) * j.d) * .55, -30, 250); return; }
        if (cap.k === 'bowl') { const dx = p.x - p.px, dy = p.y - p.py, L = Math.hypot(dx, dy); if (L > .5 && tank.v > .03) { const n = Math.min(8, Math.ceil(L / 14)); for (let i = 1; i <= n; i++) { const x = lerp(p.px, p.x, i / n), y = lerp(p.py, p.y, i / n); if (Math.abs(x - C) < 210 && y > tank.lv && y < BOT) push(x, y, clamp(dx * 40, -420, 420), clamp(dy * 40, -420, 420), 26); if (Math.abs(x - C) < 220) poke(x, y, false); } } return; }
        if (p.y > p.py) { const j = near(p.x, p.y); if (j && Math.hypot(p.x - j.x, p.y - j.y) < 90) grab(j, p.x, p.y); }
      }
      function up() { if (cap && cap.k === 'jug') { const j = cap.j; j.held = false; if (cap.far < 16) { j.w += 9; j.rip = 1; sfx.tone({ f: 420, to: 640, dur: .1, vol: .09 }); } else sfx.tone({ f: penta([7, 9, 11][j.i]), to: penta([5, 7, 9][j.i]), dur: .16, vol: .07 }); } cap = null; }
      const PAIR = [[0, 1], [1, 2], [2, 0]];
      function hint() {
        if (bowl.ph || (show && show.t < 2) || (easel.cols && !show)) return null;
        const pr = PAIR[round % 3]; let j = null; const m = mean(), sh = tank.v > .02 ? [m[0], m[1], m[2]] : [0, 0, 0];
        for (const i of pr) if (jugs[i].v > .5 && Math.abs(jugs[i].a) < .3 && (!j || sh[i] < sh[j.i] - .02)) j = jugs[i];
        if (!j) return null; // すぐ満ちる
        return { path: [[j.x, j.y + 10], [j.x + j.d * 14, j.y + 262]], ms: 2300 };
      }

      /* ================= 描く ================= */
      const inner = new Path2D(); inner.moveTo(C - HW - 6, RIM); for (let y = RIM; y <= BOT; y += 3) inner.lineTo(C - hwAt(y), y); inner.lineTo(C, BOT); for (let y = BOT; y >= RIM; y -= 3) inner.lineTo(C + hwAt(y), y); inner.closePath();
      function edge(g, rx, ry, s, rev) { for (let n = 0; n <= 32; n++) { const u = (rev ? 1 - n / 32 : n / 32) * 2 - 1, x = C + u * rx, y = tank.lv + s * ry * Math.sqrt(Math.max(0, 1 - u * u)) + whAt(x) * (s > 0 ? 1 : .7); g.lineTo(x, y); } }
      function drawTank(g) {
        if (tank.v < .003) return;
        if (fver !== tank.ver) { fver = tank.ver; const S = LN - 1; for (let i = 0; i < f32.length; i++) f32[i] = LUT[((R[i] * S + .5) | 0) + ((Y[i] * S + .5) | 0) * LN]; fg.putImageData(fim, 0, 0); }
        const rx = hwAt(tank.lv), ry = rx * .108, jt = topRow(), m = meanCol(), dip = bowl.ph === 2 ? Math.min(1, bowl.t * 1.6) : 0;
        // 水の面（だ円）
        g.save(); g.clip(inner); g.beginPath(); edge(g, rx, ry, -1, false); edge(g, rx, ry, 1, true); g.closePath(); g.save(); g.clip();
        g.drawImage(fcv, 0, jt, FX, 3, X0, tank.lv - ry - 20, FX * FC, ry * 2 + 44);
        let c = g.createLinearGradient(C - rx, tank.lv - ry, C + rx * .6, tank.lv + ry); c.addColorStop(0, 'rgba(255,255,255,.62)'); c.addColorStop(.45, 'rgba(255,255,255,.26)'); c.addColorStop(1, 'rgba(255,255,255,.12)'); g.fillStyle = c; g.fillRect(C - rx - 4, tank.lv - ry - 24, rx * 2 + 8, ry * 2 + 50);
        if (dip) for (let n = 0; n < 4; n++) { const q = (t * 1.3 + n / 4) % 1; g.strokeStyle = css(deep(m, 1), dip * .7 * q); g.lineWidth = 5; ell(g, C, tank.lv + 4, rx * .8 * (1 - q), ry * .8 * (1 - q)); g.stroke(); }
        for (const r of rings) if (r.flat) { g.strokeStyle = css(mixc(r.c, WHITE, .55), .8 * (1 - r.t)); g.lineWidth = 3; ell(g, r.x, tank.lv + whAt(r.x) + 1, r.r * (.6 + r.t * 2.6), r.r * (.6 + r.t * 2.6) * .2); g.stroke(); }
        g.restore(); g.restore();
      }
      function drawBody(g) {
        if (tank.v < .003) return; const rx = hwAt(tank.lv), ry = rx * .108, m = meanCol();
        g.save(); g.clip(inner); g.beginPath(); edge(g, rx, ry, 1, false); g.lineTo(C + 240, BOT + 6); g.lineTo(C - 240, BOT + 6); g.closePath(); g.clip();
        g.drawImage(fcv, 0, 0, FX, FY, X0, Y0, FX * FC, FY * FC);
        let c = g.createLinearGradient(C - 216, 0, C + 216, 0); c.addColorStop(0, css(deep(m, 1), .62)); c.addColorStop(.2, css(m, 0)); c.addColorStop(.75, css(m, 0)); c.addColorStop(1, css(deep(m, 1.1), .7)); g.fillStyle = c; g.fillRect(X0 - 4, tank.lv - 10, 456, BOT - tank.lv + 20);
        c = g.createRadialGradient(C + 60, BOT - 30, 10, C + 40, BOT - 60, 210); c.addColorStop(0, `rgba(255,255,255,${.34 + .05 * Math.sin(t * 1.7)})`); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.fillRect(X0, tank.lv, 448, BOT - tank.lv + 10);
        for (const o of bubbles) { const a = clamp(o.t * 5, 0, 1); g.fillStyle = `rgba(255,255,255,${.2 * a})`; ell(g, o.x, o.y, o.r, o.r); g.fill(); g.strokeStyle = `rgba(255,255,255,${.62 * a})`; g.lineWidth = 1.7; g.stroke(); g.fillStyle = `rgba(255,255,255,${.95 * a})`; ell(g, o.x - o.r * .35, o.y - o.r * .4, o.r * .27, o.r * .27); g.fill(); }
        g.beginPath(); edge(g, rx, ry, 1, false); g.strokeStyle = 'rgba(255,255,255,.72)'; g.lineWidth = 4; g.stroke();
        if (bornT > 0) { g.fillStyle = `rgba(255,255,255,${.35 * Math.sin(bornT * Math.PI)})`; g.fillRect(X0, tank.lv - 30, 448, 320); }
        if (bowl.ph === 1) { g.fillStyle = `rgba(255,255,255,${.12 + .12 * Math.sin(t * 9)})`; g.fillRect(X0, tank.lv - 30, 448, 320); }
        g.restore();
      }
      function drawStream(g, j) {
        const N = j.nodes, col = INKS[j.i]; if (!N.length) return;
        const Yc = o => Math.min(o.y, Math.min(surfY(o.x), floorY(o.x) - 2) + 5);
        let s = 0;
        while (s < N.length) {
          let e = s; while (e + 1 < N.length && !N[e + 1].cut) e++;
          if (N[s].drop || e === s) { const o = N[s]; if (!o.hit) { const st = clamp(o.vy / 900, 0, .7); g.fillStyle = css(col); ell(g, o.x, o.y, o.w * .55 * (1 - st * .3), o.w * .55 * (1 + st)); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; ell(g, o.x - o.w * .16, o.y - o.w * .2, o.w * .13, o.w * .2); g.fill(); } }
          else {
            const live = e === N.length - 1 && !j.broke, L = []; for (let n = s; n <= e; n++) { const o = N[n]; L.push([o.x, Yc(o), widthOf(o) / 2, o.vx, o.vy]); } if (live) { const z = L[L.length - 1]; L.push([j.lx - j.d * 3, j.ly - 2, z[2] * .9, z[3], z[4]]); }
            const off = (o, k) => { const l = Math.hypot(o[3], o[4]) || 1; return [o[0] + o[4] / l * o[2] * k, o[1] - o[3] / l * o[2] * k]; };
            const poly = (a, b) => { g.beginPath(); for (let n = 0; n < L.length; n++) { const q = off(L[n], a); g.lineTo(q[0], q[1]); } for (let n = L.length - 1; n >= 0; n--) { const q = off(L[n], b); g.lineTo(q[0], q[1]); } g.closePath(); };
            poly(-1, 1); g.fillStyle = css(deep(col, .7)); g.fill(); if (!N[s].hit) { ell(g, L[0][0], L[0][1], L[0][2] * 1.15, L[0][2] * 1.5); g.fill(); }
            poly(-.72, .62); g.fillStyle = css(col); g.fill(); poly(-.62, -.24); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); poly(.5, .72); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill();
            if (N[s].hit) { const x = L[0][0], y = L[0][1], w = L[0][2]; g.fillStyle = css(mixc(col, WHITE, .5), .9); ell(g, x, y + 1, w * 2.1 + Math.sin(t * 31) * 2, w * .6 + 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; for (let q = 0; q < 5; q++) { ell(g, x + Math.sin(t * 13 + q * 2.1) * w * 2, y + Math.cos(t * 17 + q * 1.7) * 3, 3 + q % 3, 2.4); g.fill(); } }
          }
          s = e + 1;
        }
      }
      function drawJug(g, j) {
        const col = INKS[j.i], sc = 1 + .05 * Math.sin(j.pop * Math.PI);
        // 蛇口のしずく
        if (Math.abs(j.a) < .34) { const u = clamp((j.drip - .45) / .55, 0, 1), y0 = j.y - 126, y1 = j.y + j.L, r = 3 + 4 * clamp(j.drip / .45, 0, 1); g.fillStyle = css(col); ell(g, j.x, y0 + (y1 - y0) * u * u, r * (1 - u * .2), r * (1 + u * .5)); g.fill(); }
        g.save(); g.translate(j.x, j.y + j.off); g.scale(j.d * sc, sc);
        g.save(); g.rotate(j.a); g.scale(j.d, 1); g.drawImage(jugB[j.i], -145, -155, 290, 300); g.scale(j.d, 1); jugPath(g); g.restore();
        if (j.v > .003) { // 中の水は傾けても水平
          g.save(); g.clip(); const sl = j.sl, y = x => j.L + sl * x + Math.sin(x * .06 + t * 7) * 2.6 * j.rip + Math.sin(t * 2 + x * .03) * .8, xl = j.xl - 6, xr = j.xr + 6, mx = (xl + xr) / 2, rx = (xr - xl) / 2, ry = clamp(rx * .13, 0, 11);
          let c = g.createLinearGradient(-90, j.L, 90, j.L + 60); c.addColorStop(0, css(mixc(col, WHITE, .2))); c.addColorStop(.45, css(col)); c.addColorStop(1, css(deep(col, .8))); g.fillStyle = c; g.beginPath(); for (let n = 0; n <= 12; n++) { const x = lerp(-170, 170, n / 12); g.lineTo(x, y(x)); } g.lineTo(170, 190); g.lineTo(-170, 190); g.closePath(); g.fill();
          c = g.createRadialGradient(20, 96, 6, 10, 80, 100); c.addColorStop(0, 'rgba(255,255,255,.34)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.fillRect(-100, j.L, 200, 200);
          g.fillStyle = css(mixc(col, WHITE, .42)); ell(g, mx, y(mx), rx, ry, Math.atan(sl)); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, mx - rx * .3, y(mx) - 1, rx * .45, ry * .45, Math.atan(sl)); g.fill(); g.restore();
        }
        g.rotate(j.a); g.scale(j.d, 1); g.drawImage(jugF[j.i], -145, -155, 290, 300); g.restore();
      }
      function bottlePath(g, k) {
        g.beginPath(); if (k === 0) { g.moveTo(-9, -84); g.lineTo(-9, -62); g.bezierCurveTo(-36, -54, -36, 0, -14, 0); g.lineTo(14, 0); g.bezierCurveTo(36, 0, 36, -54, 9, -62); g.lineTo(9, -84); }
        else if (k === 1) { g.moveTo(-9, -96); g.lineTo(-9, -80); g.quadraticCurveTo(-24, -70, -24, -54); g.lineTo(-24, -10); g.quadraticCurveTo(-24, 0, -14, 0); g.lineTo(14, 0); g.quadraticCurveTo(24, 0, 24, -10); g.lineTo(24, -54); g.quadraticCurveTo(24, -70, 9, -80); g.lineTo(9, -96); }
        else { g.moveTo(-9, -88); g.lineTo(-9, -66); g.lineTo(-32, -10); g.quadraticCurveTo(-34, 0, -24, 0); g.lineTo(24, 0); g.quadraticCurveTo(34, 0, 32, -10); g.lineTo(9, -66); g.lineTo(9, -88); } g.closePath();
      }
      function drawBottle(g, b) {
        const top = b.k === 0 ? -84 : b.k === 1 ? -96 : -88; g.fillStyle = 'rgba(160,80,120,.18)'; ell(g, b.x + 6, b.y - 3, 32, 6); g.fill();
        g.save(); g.translate(b.x, b.y - 4); g.rotate(b.w * .12); bottlePath(g, b.k); g.fillStyle = 'rgba(222,234,252,.7)'; g.fill(); g.save(); g.clip();
        const y = -46 + b.w * 3; g.fillStyle = 'rgba(178,212,244,.55)'; g.beginPath(); g.moveTo(-40, y - b.w * 6); g.lineTo(40, y + b.w * 6); g.lineTo(40, 4); g.lineTo(-40, 4); g.fill();
        if (b.c) { const h = 50 * smooth(b.f); g.fillStyle = css(b.c); g.beginPath(); g.moveTo(-40, -h - b.w * 6); g.quadraticCurveTo(0, -h + Math.sin(t * 2 + b.x) * 3, 40, -h + b.w * 6); g.lineTo(40, 4); g.lineTo(-40, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; ell(g, 6, -10, 16, 8); g.fill(); }
        g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(b.k === 1 ? -18 : -17, -44, 6, 32); g.restore(); bottlePath(g, b.k); g.strokeStyle = 'rgba(140,152,205,.5)'; g.lineWidth = 2.5; g.stroke();
        g.fillStyle = '#d9a873'; rr(g, -10, top - 12, 20, 18, 5); g.fill(); g.fillStyle = 'rgba(255,240,210,.6)'; g.fillRect(-6, top - 9, 4, 12); g.restore();
      }
      function drawPic(g, i, x, y, s, r, cols, a, shut) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); PICS[i](g, kit(g, cols, shut), a, t); g.restore(); }
      function draw(g) {
        g.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        // 光の帯
        for (let i = 0; i < 3; i++) { const x = 60 + i * 210 + Math.sin(t * .23 + i) * 26, a = .13 + .05 * Math.sin(t * .5 + i * 2); const c = g.createLinearGradient(x, 60, x + 260, 840); c.addColorStop(0, `rgba(255,253,235,${a * 1.6})`); c.addColorStop(1, 'rgba(255,253,235,0)'); g.fillStyle = c; g.beginPath(); g.moveTo(x, 60); g.lineTo(x + 90, 60); g.lineTo(x + 420, 840); g.lineTo(x + 220, 840); g.closePath(); g.fill(); }
        if (glow > .01) { g.save(); g.globalCompositeOperation = 'multiply'; const c = g.createRadialGradient(C, 440, 60, C, 440, 900); c.addColorStop(0, css(mixc(glowC, WHITE, .55), .7 * glow)); c.addColorStop(.55, css(mixc(glowC, WHITE, .5), .4 * glow)); c.addColorStop(1, css(mixc(glowC, WHITE, .4), .12 * glow)); g.fillStyle = c; g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.restore(); }
        for (const m of motes) { g.fillStyle = `rgba(255,255,255,${.4 + .35 * Math.sin(t * 1.3 + m.a)})`; ell(g, m.x, m.y, m.s, m.s); g.fill(); }
        // 棚の小さな絵
        for (let i = 0; i < 6; i++) { const s = slots[i]; if (s.cols) { g.fillStyle = css(mixc(s.cols[3], WHITE, .8)); rr(g, SLOT[i][0] - 41, SLOT[i][1] - 37.5, 83, 80, 7); g.fill(); } const px = SLOT[i][0] + 1, py = SLOT[i][1] + 2 - Math.abs(s.k) * 26, sc = 1 + s.k * .35; if (s.cols) drawPic(g, i, px, py, .3 * sc, s.k * .4, s.cols, 1, true); else { g.save(); g.translate(px, py); g.rotate(s.k * .4); g.scale(sc, sc); g.drawImage(miniL[i], -50, -48, 100, 96); g.restore(); } }
        for (const b of bottles) drawBottle(g, b);
        // 大きな絵
        { const E = EASEL, k = easelKick, wob = Math.sin(k * 14) * k * .05; g.save(); rr(g, E.x - 134, E.y - 115, 271, 236, 16); g.clip();
          if (!easel.gone) { const a = smooth(easel.show), y = E.y + 5 - (1 - a) * 250; drawPic(g, easel.pic, E.x + 1, y, .96 + Math.sin(t * 2) * .008 + k * .03, wob, null, 0, true);
            if (easel.cols && easel.dye > 0) { const h = lerp(122, -124, easel.dye); g.beginPath(); g.moveTo(E.x - 140, E.y + 130); for (let n = 0; n <= 14; n++) { const x = E.x - 140 + n * 20; g.lineTo(x, E.y + h + Math.sin(n * .9 + t * 8) * 7 + Math.sin(n * .5 - t * 5) * 5); } g.lineTo(E.x + 140, E.y + 130); g.closePath(); g.clip(); drawPic(g, easel.pic, E.x + 1, y, .96 + Math.sin(t * 2) * .008 + k * .03, wob, easel.cols, easel.dye * .3, true); } }
          else { const c = g.createRadialGradient(E.x, E.y, 10, E.x, E.y, 170); c.addColorStop(0, css(mixc(glowC, WHITE, .5), .5 * glow)); c.addColorStop(1, css(glowC, 0)); g.fillStyle = c; g.fillRect(E.x - 140, E.y - 120, 280, 250); }
          g.restore(); }
        // ガラスの管
        g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(126,138,196,.55)'; g.lineWidth = 23; g.stroke(tubeP); g.strokeStyle = 'rgba(240,246,255,.94)'; g.lineWidth = 18; g.stroke(tubeP);
        if (pipe.on) { const L = pipe.head - pipe.tail; if (L > 1) { g.lineCap = 'butt'; for (let b = 0; b < 7; b++) { const a = pipe.tail + L * (1 - (b + 1) / 7), l = L / 7 + 1.5; g.setLineDash([l, 9999]); g.lineDashOffset = -a; g.strokeStyle = css(bands[b]); g.lineWidth = 15; g.stroke(tubeP); } g.setLineDash([]); g.lineCap = 'round'; } }
        g.save(); g.translate(-2, -4); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3.4; g.stroke(tubeP); g.restore();
        g.fillStyle = brass(g, 1174, 0, 1210, 0); rr(g, 1172, 872, 40, 20, 7); g.fill();
        // ころん
        g.fillStyle = `rgba(150,70,110,${.26 + hop * .002})`; ell(g, 184, 912, 60 + hop * .1, 12); g.fill();
        api.buddy(g, { x: 176, y: 910 + hop, s: 1.36, lookX: look.x, lookY: look.y, joy: clamp(joy * 1.6, 0, 1), blink: (t % 3.9) < .13, tilt: Math.sin(t * 1.3) * .025 + (joy > 0 ? Math.sin(t * 11) * .06 : 0) });
        // 色水を通った光が台に落ちる
        if (tank.v > .01) { const m = meanCol(), a = clamp(tank.v * 1.6, 0, 1); g.save(); g.translate(C + 70 + Math.sin(t) * 3, 936); g.scale(1, .13); const c = g.createRadialGradient(0, 0, 10, 0, 0, 250); c.addColorStop(0, css(mixc(m, WHITE, .1), .62 * a)); c.addColorStop(.6, css(m, .3 * a)); c.addColorStop(1, css(m, 0)); g.fillStyle = c; g.fillRect(-250, -250, 500, 500); g.restore(); }
        // 器
        g.drawImage(bowlB, BX, BY, BW, BH); drawTank(g); for (const j of jugs) drawStream(g, j); drawBody(g); g.drawImage(bowlF, BX, BY, BW, BH);
        { const q = (t * .16) % 1, a = Math.max(glint, q < .2 ? Math.sin(q / .2 * Math.PI) * .7 : 0); if (a > .01) { const x = C - 176, y = 626; g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); for (let n = 0; n < 8; n++) { const r = (n % 2 ? 5 : 30) * (.6 + a * .5), w = n * Math.PI / 4 + t * .3; g.lineTo(x + Math.cos(w) * r, y + Math.sin(w) * r); } g.closePath(); g.fill(); } }
        for (const j of jugs) if (!(cap && cap.j === j)) drawJug(g, j); if (cap && cap.j) drawJug(g, cap.j);
        for (const r of rings) if (!r.flat) { g.strokeStyle = css(mixc(r.c, WHITE, .3), .85 * (1 - r.t)); g.lineWidth = 7 * (1 - r.t) + 1; ell(g, r.x, r.y, r.r * (.4 + 1.2 * r.t), r.r * (.4 + 1.2 * r.t)); g.stroke(); }
        // とびだした絵: 色のリボンをひいて泳ぐ
        if (show) { const s = show; const c = g.createRadialGradient(s.x, s.y, 20, s.x, s.y, 170 * s.s); c.addColorStop(0, 'rgba(255,255,255,.75)'); c.addColorStop(.6, 'rgba(255,255,255,.3)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.fillRect(s.x - 170 * s.s, s.y - 170 * s.s, 340 * s.s, 340 * s.s); }
        if (rib.length > 4) { const N = rib.length, B = strands.length;
          const off = (n, k) => { const q = rib[n], u = n / N, sp = (.35 + .65 * u) * (1 - .8 * smooth((u - .72) / .28)); return q.y + (k - B / 2) * q.w * 1.05 * sp + Math.sin(n * .11 - t * 5) * 20 * (1.25 - u) + Math.sin(n * .05 + t * 2) * 16 * (1 - u); };
          for (let b = 0; b < B; b++) { const path = (a, z) => { g.beginPath(); for (let n = 0; n < N; n += 3) g.lineTo(rib[n].x, off(n, b + a * Math.min(1, n / 26 + .1) + .5)); g.lineTo(rib[N - 1].x, off(N - 1, b + a + .5)); for (let n = N - 1; n >= 0; n -= 3) g.lineTo(rib[n].x, off(n, b + z * Math.min(1, n / 26 + .1) + .5)); g.closePath(); };
            path(-.53, .53); g.fillStyle = css(strands[b]); g.fill(); path(.22, .53); g.fillStyle = css(deep(strands[b], 1), .4); g.fill(); path(-.36, -.16); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(); } }
        const dropsDraw = o => { const a = clamp((o.life - o.t) * 4, 0, 1), st = clamp(Math.hypot(o.vx, o.vy) / 1100, 0, .5); g.save(); g.translate(o.x, o.y); g.rotate(Math.atan2(o.vy, o.vx)); g.fillStyle = css(o.c, a); ell(g, 0, 0, o.r * (1 + st), o.r * (1 - st * .6)); g.fill(); g.restore(); if (o.r > 4) { g.fillStyle = `rgba(255,255,255,${.7 * a})`; ell(g, o.x - o.r * .3, o.y - o.r * .35, o.r * .25, o.r * .25); g.fill(); } };
        for (const o of drops) dropsDraw(o);
        if (show) { const s = show; drawPic(g, s.pic, s.x, s.y, s.s, s.r, s.cols, s.a, false); }
      }
      return {
        update, draw, down, move, up, hint,
        state() { const f = v => Math.round(v * 1e4) / 1e4; return { t: f(t), fill: f(tank.v), mix: [f(tank.r), f(tank.y), f(tank.b)], swirl: f(tank.vary), jugs: jugs.map(j => [f(j.a), f(j.v)]), phase: bowl.ph, pic: easel.pic, dye: f(easel.dye), show: show ? f(show.t) : -1, made, bubbles: bubbles.length, drip: jugs.map(j => f(j.drip)) }; },
        dispose() { pourSnd.stop(); pourLow.stop(); },
      };
    },

    thumb(g, t) {
      const n = Math.floor(t / 4), u = t / 4 - n, sm = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, k = n % 3;
      const from = [CR, CY, CB][k], to = [CRY, CYB, CBR][k], ink = [CY, CB, CR][k];
      const tilt = sm(u / .16) * (1 - sm((u - .72) / .14)), mix = sm((u - .24) / .4), out = sm((u - .86) / .14), lv = (.36 + .44 * sm((u - .2) / .55)) * (1 - out) + .36 * out, col = mixc(mixc(from, to, mix), [CR, CY, CB][(k + 1) % 3], out);
      let c = g.createLinearGradient(0, 0, 0, 210); c.addColorStop(0, '#fff3f6'); c.addColorStop(1, '#fbc4d6'); g.fillStyle = c; g.fillRect(0, 0, 300, 210);
      g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 5; i++) g.fillRect(i * 64 + 10, 0, 32, 170);
      g.fillStyle = '#fff'; g.fillRect(0, 172, 300, 38); g.fillStyle = '#f2a0bf'; g.fillRect(0, 194, 300, 16);
      const X = 192, y0 = 182 - 74 * lv, w = y => 74 * Math.pow(Math.max(0, 1 - Math.pow(1 - (184 - y) / 80, 2.8)), .42), TA = tilt * 1.25;
      const cup = () => { g.beginPath(); g.moveTo(X - 74, 104); g.bezierCurveTo(X - 74, 156, X - 54, 184, X - 22, 184); g.lineTo(X + 22, 184); g.bezierCurveTo(X + 54, 184, X + 74, 156, X + 74, 104); g.closePath(); };
      g.fillStyle = css(mixc(col, WHITE, .3), .5); ell(g, X + 8, 188, 76, 7); g.fill();
      cup(); g.fillStyle = 'rgba(214,228,250,.8)'; g.fill(); g.save(); g.clip();
      c = g.createLinearGradient(X - 74, 0, X + 74, 0); c.addColorStop(0, css(mixc(col, WHITE, .2))); c.addColorStop(.35, css(col)); c.addColorStop(1, css(deep(col, .9))); g.fillStyle = c; g.beginPath(); g.rect(X - 80, y0, 160, 100); g.fill(); g.clip();
      g.lineCap = 'round'; if (mix < 1 && u > .22 && u < .76) for (let i = 0; i < 5; i++) { g.strokeStyle = css(ink, .85 * (1 - mix)); g.lineWidth = 11 - i; g.beginPath(); g.arc(X - 14 + i * 8, 148 + i * 4, 7 + i * 9, t * 4 + i, t * 4 + i + 3.2); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 6; i++) { const q = (t * .5 + i * .37) % 1; ell(g, X - 50 + i * 20, 182 - (182 - y0) * q, 3 + i % 3, 3 + i % 3); g.fill(); } g.restore();
      g.fillStyle = css(mixc(col, WHITE, .45)); ell(g, X, y0, w(y0), 6); g.fill();
      if (tilt > .8 && u < .78) { const e = sm((u - .13) / .08), q = sm((u - .7) / .07), yt = 84 + (y0 - 84) * q, yb = 84 + (y0 - 84) * e; g.strokeStyle = css(ink); g.lineWidth = 15; g.beginPath(); g.moveTo(152 + 20 * q, yt - 1); g.quadraticCurveTo(174, yt + 4, 174, Math.max(yt + 5, yb)); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(166 + 6 * q, yt + 3); g.quadraticCurveTo(171, yt + 8, 171, Math.max(yt + 9, yb)); g.stroke(); if (e > .95) { g.fillStyle = css(mixc(ink, WHITE, .35)); ell(g, 174, y0, 17 + Math.sin(t * 20) * 3, 4.5); g.fill(); } }
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; ell(g, X, 105, 73, 8); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, X - 58, 134, 5, 22, -.1); g.fill();
      g.save(); g.translate(64 + tilt * 28, 74 - tilt * 16); g.rotate(TA + Math.sin(t * 3) * .03); g.scale(.48, .48); g.strokeStyle = 'rgba(178,196,238,.95)'; g.lineWidth = 17; g.beginPath(); g.moveTo(-60, -70); g.bezierCurveTo(-122, -86, -130, 28, -76, 52); g.stroke();
      jugPath(g); g.fillStyle = 'rgba(222,234,254,.95)'; g.fill(); g.save(); g.clip(); g.rotate(-TA); c = g.createLinearGradient(-80, 0, 90, 0); c.addColorStop(0, css(mixc(ink, WHITE, .2))); c.addColorStop(.4, css(ink)); c.addColorStop(1, css(deep(ink, .9))); g.fillStyle = c; g.fillRect(-170, -56 + tilt * (74 + 40 * sm((u - .2) / .5)), 340, 320); g.restore(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, -52, 20, 8, 42, .06); g.fill(); g.restore();
    },
  });
})();
