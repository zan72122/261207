// 05 かがみの屋根裏: 鏡をタップしてパタンと向きをかえ、日の光をプリズムまで届ける。
// 光の道すじは毎コマ本当に追跡する（鏡が回っているあいだも、角度どおりに反射した光が部屋をなでる）。
(() => {
  const PI = Math.PI, TAU = PI * 2, { sin, cos, abs, min, max, hypot, floor, round, sqrt, atan2 } = Math;
  const RB = ['#ff4f5e', '#ff9430', '#ffe03a', '#4fdc86', '#38bdf8', '#5b78ff', '#b45cff'];
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
  const hc = {}, rgb = h => hc[h] || (hc[h] = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
  const mixA = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
  const css = (c, a = 1) => `rgba(${round(c[0])},${round(c[1])},${round(c[2])},${a})`;
  const mix = (a, b, t) => css(mixA(rgb(a), rgb(b), t)), al = (h, a) => css(rgb(h), a);
  const lite = (h, t) => mix(h, '#ffffff', t), dark = (h, t) => mix(h, '#2a1450', t);
  const rainbow = u => { const p = cl(u, 0, 1) * 6, i = min(5, floor(p)); return mixA(rgb(RB[i]), rgb(RB[i + 1]), p - i); };
  const stops = (q, s) => { for (let i = 0; i < s.length; i += 2) q.addColorStop(s[i], s[i + 1]); return q; };
  const lg = (g, x0, y0, x1, y1, ...s) => stops(g.createLinearGradient(x0, y0, x1, y1), s);
  const rg = (g, x0, y0, r0, x1, y1, r1, ...s) => stops(g.createRadialGradient(x0, y0, r0, x1, y1, r1), s);
  const el = (g, x, y, rx, ry = rx, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const poly = (g, p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  // 左上から光が当たった丸み
  const round3 = (g, h, x, y, r) => rg(g, x - r * .38, y - r * .45, r * .06, x, y, r * 1.12, 0, lite(h, .5), .45, h, 1, dark(h, .34));
  const orb = (g, h, x, y, rx, ry = rx, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(rx, ry); g.rotate(-a); g.fillStyle = round3(g, h, 0, 0, 1); el(g, 0, 0, 1); g.restore(); };

  // 光の道すじが通る格子。鏡とプリズムはこの8か所に立つ
  const COL = [350, 590, 830, 1070], ROW = [345, 625], SRC = { x: 60, y: 345 };
  const cx = c => COL[c % 4], cy = c => ROW[c >> 2];

  /* 格子の上で光を追う（解けるかどうかの計算用）。bit=0 が「／」、1 が「＼」 */
  function gridTrace(cells, prism, mask) {
    let c = -1, r = 0, dx = 1, dy = 0; const path = [];
    for (let n = 0; n < 40; n++) {
      c += dx; r += dy; if (c < 0 || c > 3 || r < 0 || r > 1) return { win: false, path };
      const k = r * 4 + c; if (k === prism) return { win: true, path };
      const i = cells.indexOf(k); if (i < 0) continue;
      path.push(i); [dx, dy] = (mask >> i & 1) ? [dy, dx] : [-dy, -dx];
    }
    return { win: false, path };
  }
  const bits = v => { let n = 0; while (v) { n += v & 1; v >>= 1; } return n; };
  function solve(cells, prism) {
    const goods = []; let used = 0;
    for (let m = 0; m < 1 << cells.length; m++) { const q = gridTrace(cells, prism, m); for (const i of q.path) used |= 1 << i; if (q.win) goods.push({ m, n: q.path.length }); }
    return { goods, all: used === (1 << cells.length) - 1 };
  }

  TOYBOX.room({
    id: '05', slug: 'kagami', accent: '#8a5fc7',
    create(api) {
      const { W, H, BLEED: B, sfx } = api, rnd = api.rand, R = api.range;

      /* ================= 部屋の絵（焼く）================= */
      const VP = [735, 400];
      const grain = (g, x, y, w, h, vert, n, a = .1) => { for (let i = 0; i < n; i++) { g.strokeStyle = rnd() < .5 ? `rgba(50,24,80,${a})` : `rgba(255,232,220,${a * .9})`; g.lineWidth = R(.8, 2.6); g.beginPath(); const o = rnd(), ph = rnd() * 6; for (let k = 0; k <= 8; k++) { const u = k / 8, q = sin(u * 5 + ph) * 3; vert ? g.lineTo(x + o * w + q, y + u * h) : g.lineTo(x + u * w, y + o * h + q); } g.stroke(); } };
      const paintRoom = g => {
        // 奥の板壁
        let x = 100; while (x < 1370) { const w = R(74, 104), c = mix('#a98cd0', '#8c6db6', rnd()); g.fillStyle = lg(g, x, 0, x + w, 0, 0, lite('#a98cd0', .22), .05, c, .93, c, 1, '#6a4d92'); g.fillRect(x, -60, w + 1, 870); g.save(); g.beginPath(); g.rect(x, -60, w, 870); g.clip(); grain(g, x, -60, w, 870, true, 9, .09); if (rnd() < .7) { const kx = x + w * R(.3, .7), ky = R(80, 760); for (let k = 3; k > 0; k--) { g.fillStyle = `rgba(78,46,112,${.12 + .05 * (3 - k)})`; el(g, kx, ky, k * 4, k * 7); } } g.restore(); for (const ny of [210, 498, 778]) { g.fillStyle = 'rgba(60,36,92,.5)'; el(g, x + w / 2, ny, 2.6); } x += w; }
        g.fillStyle = lg(g, 0, 60, 0, 330, 0, 'rgba(60,34,104,.55)', 1, 'rgba(60,34,104,0)'); g.fillRect(100, -60, 1270, 400);
        g.fillStyle = lg(g, 0, 640, 0, 800, 0, 'rgba(60,30,96,0)', 1, 'rgba(60,30,96,.34)'); g.fillRect(100, 640, 1270, 170);
        // 横の壁
        for (const s of [-1, 1]) {
          const ex = s < 0 ? 118 : 1352, far = s < 0 ? -240 : 1606, f = d => ex + s * d;
          g.fillStyle = lg(g, ex, 0, far, 0, 0, s < 0 ? '#7a5da6' : '#8f6fba', 1, '#5b4186'); poly(g, [ex, 200, far, 90, far, 1040, ex, 800]);
          for (const d of [16, 36, 62, 96, 140, 196]) { g.fillStyle = 'rgba(52,28,88,.42)'; g.fillRect(f(d) - 1.5, 90, 3, 1000); g.fillStyle = 'rgba(255,235,255,.10)'; g.fillRect(f(d) + 1.5, 90, 2, 1000); }
          g.fillStyle = lg(g, ex, 0, ex - s * 60, 0, 0, 'rgba(50,26,88,.5)', 1, 'rgba(50,26,88,0)'); g.fillRect(min(ex, ex - s * 60), 150, 60, 650);
        }
        // 床
        g.save(); g.beginPath(); for (const p of [[118, 800], [1352, 800], [1606, 950], [1606, 1090], [-240, 1090], [-240, 950]]) g.lineTo(p[0], p[1]); g.closePath(); g.clip();
        for (let i = -14; i < 22; i++) { const at = (k, y) => VP[0] + (k * 74 - 260) * (y - VP[1]) / (800 - VP[1]), c = mix('#b0809a', '#93658c', rnd()); g.fillStyle = lg(g, 0, 800, 0, 1090, 0, dark(i % 2 ? '#9c708f' : '#a87a96', .25), .4, c, 1, lite('#a87a96', .1)); poly(g, [at(i, 795), 795, at(i + 1, 795), 795, at(i + 1, 1090), 1090, at(i, 1090), 1090]); g.strokeStyle = 'rgba(70,34,84,.4)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(at(i, 795), 795); g.lineTo(at(i, 1090), 1090); g.stroke(); const jy = R(840, 1060); g.beginPath(); g.moveTo(at(i, jy), jy); g.lineTo(at(i + 1, jy), jy); g.stroke(); }
        g.fillStyle = lg(g, 0, 800, 0, 860, 0, 'rgba(52,24,80,.6)', 1, 'rgba(52,24,80,0)'); g.fillRect(-240, 800, 1846, 60); g.restore();
        // 巾木
        g.fillStyle = lg(g, 0, 776, 0, 804, 0, '#c4a6df', .2, '#9a7bc0', 1, '#6b4d92'); g.fillRect(118, 776, 1234, 27);
        // しきもの
        g.fillStyle = 'rgba(50,20,72,.35)'; el(g, 712, 950, 570, 88);
        const rug = [['#d96c93', 562, 84], ['#ffe2b0', 536, 78], ['#8d6cd0', 520, 75], ['#f2a878', 430, 60], ['#ffe2b0', 402, 55], ['#5fb7b4', 386, 52], ['#d96c93', 240, 31], ['#ffe2b0', 214, 27], ['#8d6cd0', 200, 25]];
        for (const [c, a, b] of rug) { g.fillStyle = lg(g, 712 - a, 0, 712 + a, 0, 0, lite(c, .14), .5, c, 1, dark(c, .2)); el(g, 712, 943, a, b); }
        g.fillStyle = 'rgba(255,240,215,.75)'; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; el(g, 712 + cos(a) * 475, 943 + sin(a) * 67.5, 7, 3.4); }
        // 木箱・ふるい布・本・トランク（しずかに）
        const crate = (x, y, w, h, c) => { g.fillStyle = 'rgba(48,22,78,.35)'; el(g, x + w / 2 + 10, y + h, w * .6, 11); g.fillStyle = lg(g, x, y, x + w, y + h, 0, lite(c, .18), .5, c, 1, dark(c, .3)); rr(g, x, y, w, h, 5); g.fill(); g.save(); g.clip(); grain(g, x, y, w, h, false, 10, .12); g.restore(); g.fillStyle = dark(c, .34); g.fillRect(x + 12, y + h * .33, w - 24, 3); g.fillRect(x + 12, y + h * .66, w - 24, 3); g.fillStyle = lg(g, x, 0, x + w, 0, 0, lite(c, .3), 1, c); g.fillRect(x, y, 13, h); g.fillRect(x + w - 13, y, 13, h); g.fillRect(x, y, w, 10); g.fillRect(x, y + h - 10, w, 10); g.fillStyle = 'rgba(60,30,80,.6)'; for (const a of [6, w - 7]) for (const b of [5, h - 5]) el(g, x + a, y + b, 2); };
        crate(414, 752, 116, 88, '#a8806f'); crate(434, 700, 76, 52, '#b58f7a');
        for (const [bx, by, bw, c] of [[1150, 822, 84, '#6fa3b8'], [1156, 806, 74, '#cf7f8d'], [1148, 791, 78, '#d8b26a']]) { g.fillStyle = lg(g, 0, by, 0, by + 16, 0, lite(c, .3), 1, dark(c, .2)); rr(g, bx, by, bw, 16, 4); g.fill(); g.fillStyle = 'rgba(255,246,225,.65)'; g.fillRect(bx + bw - 8, by + 3, 6, 10); }
        { // 布をかぶった椅子
          g.fillStyle = 'rgba(48,22,78,.35)'; el(g, 716, 840, 78, 12);
          const p = () => { g.beginPath(); g.moveTo(648, 838); g.bezierCurveTo(656, 800, 652, 772, 662, 764); g.bezierCurveTo(664, 728, 666, 704, 690, 700); g.bezierCurveTo(712, 694, 742, 700, 746, 722); g.bezierCurveTo(750, 742, 748, 758, 756, 766); g.bezierCurveTo(772, 776, 770, 806, 782, 838); for (let i = 0; i < 6; i++) g.quadraticCurveTo(782 - i * 22.3 - 11, 850 - (i % 2) * 14, 782 - (i + 1) * 22.3, 838); g.closePath(); };
          g.fillStyle = lg(g, 648, 700, 782, 840, 0, '#e8d5ea', .5, '#bfa3d2', 1, '#8565a8'); p(); g.fill(); g.save(); p(); g.clip();
          for (const [a, b, c] of [[672, 664, 668], [700, 694, 690], [728, 736, 738], [752, 762, 766]]) { g.strokeStyle = 'rgba(94,62,138,.35)'; g.lineWidth = 7; g.beginPath(); g.moveTo(a, 712); g.quadraticCurveTo(b, 780, c, 850); g.stroke(); g.strokeStyle = 'rgba(255,248,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(a - 6, 712); g.quadraticCurveTo(b - 6, 780, c - 6, 850); g.stroke(); } g.restore();
        }
        { const x = 892, y = 748; g.fillStyle = 'rgba(48,22,78,.35)'; el(g, x + 66, y + 92, 78, 11); g.fillStyle = lg(g, x, y, x, y + 92, 0, '#8fb3b8', .5, '#5f8a98', 1, '#40607c'); rr(g, x, y, 126, 92, 14); g.fill(); g.fillStyle = 'rgba(40,30,80,.4)'; g.fillRect(x, y + 34, 126, 3); g.fillStyle = lg(g, 0, y, 0, y + 92, 0, '#e6bd78', 1, '#a87a55'); g.fillRect(x + 20, y, 12, 92); g.fillRect(x + 94, y, 12, 92); rr(g, x + 54, y + 26, 18, 22, 4); g.fill(); }
        // 右の棚
        for (const y of [418, 706]) { g.fillStyle = lg(g, 0, y, 0, y + 60, 0, 'rgba(50,24,86,.5)', 1, 'rgba(50,24,86,0)'); g.fillRect(1186, y + 10, 164, 56); for (const bx of [1202, 1318]) { g.fillStyle = '#7a5690'; g.beginPath(); g.moveTo(bx, y + 8); g.lineTo(bx + 14, y + 8); g.lineTo(bx + 14, y + 18); g.quadraticCurveTo(bx + 3, y + 26, bx + 3, y + 48); g.lineTo(bx, y + 48); g.closePath(); g.fill(); } g.fillStyle = lg(g, 0, y - 4, 0, y + 13, 0, '#e2b9a4', .35, '#b98a90', 1, '#7f5880'); rr(g, 1180, y - 4, 170, 16, 4); g.fill(); }
        // 花の台
        g.fillStyle = 'rgba(48,22,78,.38)'; el(g, 152, 884, 62, 11); for (const [a, b] of [[112, 98], [166, 180], [138, 138]]) { g.strokeStyle = lg(g, a - 6, 0, a + 8, 0, 0, '#c99a8e', 1, '#80597e'); g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, 716); g.lineTo(b, 878); g.stroke(); } g.fillStyle = lg(g, 84, 706, 196, 722, 0, '#efc6a8', .5, '#c08e8c', 1, '#83597f'); rr(g, 84, 704, 112, 18, 8); g.fill();
        // 屋根の斜面と、たる木
        for (const s of [-1, 1]) {
          const q = v => s < 0 ? v : 1470 - v, P = (u, k) => { const px = 118 + 322 * u, py = 208 - 268 * u; return [q(px + (px - VP[0]) * k), py + (py - VP[1]) * k]; };
          const slope = () => { g.beginPath(); for (const p of [P(0, 0), P(1, 0), [q(-240), -60], [q(-240), 92]]) g.lineTo(p[0], p[1]); g.closePath(); };
          g.fillStyle = lg(g, q(300), 60, q(-60), -20, 0, '#6b4d95', 1, '#4e3678'); slope(); g.fill(); g.save(); slope(); g.clip();
          for (let i = 0; i <= 7; i++) { const a = P(i / 7, 0), b = P(i / 7, .8); g.strokeStyle = 'rgba(40,20,76,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } g.restore();
          const a = P(-.02, 0), b = P(1.05, 0); g.lineCap = 'butt'; for (const [w, c, o] of [[34, 'rgba(46,22,82,.4)', 9], [28, '#8a628f', 0], [18, '#a57a9d', -3], [5, '#d3a8b8', -9]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1] + o); g.lineTo(b[0], b[1] + o); g.stroke(); }
        }
        // 梁
        g.fillStyle = lg(g, 0, 70, 0, 118, 0, 'rgba(46,22,82,.55)', 1, 'rgba(46,22,82,0)'); g.fillRect(-240, 70, 1846, 48);
        g.fillStyle = lg(g, 0, 26, 0, 74, 0, '#d9aeb0', .14, '#b0828f', .7, '#8f6485', 1, '#5f3f74'); g.fillRect(-240, 26, 1846, 48); grain(g, -240, 28, 1846, 42, false, 26, .14);
        for (const c of COL) { g.fillStyle = '#6a4a78'; el(g, c, 70, 8, 5); }
        // 鏡をかける真ちゅうの小さなくぎ
        for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(50,24,86,.4)'; el(g, cx(i) + 4, cy(i) + 6, 10); orb(g, '#c99f6a', cx(i), cy(i), 8); }
        // まどからの明るみ
        g.fillStyle = rg(g, 60, 345, 30, 60, 345, 760, 0, 'rgba(255,222,150,.5)', .35, 'rgba(255,205,160,.18)', 1, 'rgba(255,200,170,0)'); g.fillRect(-240, -60, 1846, 1144);
      };
      const WN = { x: 52, y: 345, rx: 47, ry: 106 };
      const paintWin = g => {
        g.fillStyle = 'rgba(38,16,72,.45)'; el(g, WN.x + 10, WN.y + 12, 66, 130);
        g.fillStyle = lg(g, -14, 215, 120, 475, 0, '#ffe3ac', .3, '#d49a68', .7, '#a56a5c', 1, '#6c4468'); el(g, WN.x, WN.y, 66, 128);
        g.fillStyle = lg(g, 0, 240, 100, 450, 0, '#8a5560', .5, '#c08463', 1, '#ffe0a8'); el(g, WN.x - 1, WN.y, 55, 115);
        g.fillStyle = lg(g, 0, 235, 0, 455, 0, '#ffd77a', .5, '#fff3c0', 1, '#ffc46a'); el(g, WN.x, WN.y, WN.rx, WN.ry);
      };
      const bgLit = api.layer(B.w, B.h, g => { g.translate(-B.x, -B.y); paintRoom(g); });
      const bg = api.layer(B.w, B.h, g => {
        g.drawImage(bgLit, 0, 0, B.w, B.h); g.translate(-B.x, -B.y); g.globalCompositeOperation = 'multiply';
        g.fillStyle = rg(g, 120, 380, 60, 520, 480, 1250, 0, '#c4a4c8', .3, '#8f6cae', .7, '#664590', 1, '#452b70'); g.fillRect(B.x, B.y, B.w, B.h); g.globalCompositeOperation = 'source-over'; paintWin(g);
      });
      paintWin(bgLit.getContext('2d'));   // 焼いたときの座標のまま続けて描く

      /* ================= 小さな絵 ================= */
      const spr = (w, h, paint, night = .64) => {
        const l = api.layer(w, h, g => { g.translate(w / 2, h / 2); paint(g); });
        const d = api.layer(w, h, g => { g.drawImage(l, 0, 0, w, h); g.globalCompositeOperation = 'source-atop'; g.fillStyle = lg(g, 0, 0, w, h, 0, `rgba(82,58,142,${night})`, 1, `rgba(38,24,84,${night + .12})`); g.fillRect(0, 0, w, h); });
        return { l, d, w, h };
      };
      const put = (g, s, L, x = 0, y = 0) => { if (L < .985) g.drawImage(s.d, x - s.w / 2, y - s.h / 2, s.w, s.h); if (L > .015) { g.globalAlpha = min(1, L); g.drawImage(s.l, x - s.w / 2, y - s.h / 2, s.w, s.h); g.globalAlpha = 1; } };
      const tint = (h, L) => css(mixA(mixA(rgb(h), rgb('#35225f'), .66), rgb(h), L));
      const glowOf = h => api.layer(128, 128, g => { const c = rgb(h); g.fillStyle = rg(g, 64, 64, 0, 64, 64, 64, 0, css(c, 1), .2, css(c, .55), .5, css(c, .17), 1, css(c, 0)); g.fillRect(0, 0, 128, 128); });
      const GL = RB.map(glowOf), GOLD = glowOf('#ffc862'), WHITE = glowOf('#fff6dc');
      const glow = (g, s, x, y, r, a, ry = r) => { if (a > .004) { g.globalAlpha = min(1, a); g.drawImage(s, x - r, y - ry, r * 2, ry * 2); } };
      const glint = api.layer(64, 64, g => { g.translate(32, 32); g.fillStyle = rg(g, 0, 0, 0, 0, 0, 14, 0, 'rgba(255,255,255,1)', 1, 'rgba(255,255,255,0)'); el(g, 0, 0, 14); for (let i = 0; i < 4; i++) { g.rotate(PI / 2); g.fillStyle = lg(g, 0, 0, 31, 0, 0, 'rgba(255,255,255,1)', 1, 'rgba(255,255,255,0)'); poly(g, [0, -3, 31, 0, 0, 3]); } });
      const pix = (w, h, f) => { const c = api.canvas(w, h), g = c.getContext('2d'), d = g.createImageData(w, h); for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) { const q = f(i / (w - 1), j / (h - 1)); d.data[k] = q[0]; d.data[k + 1] = q[1]; d.data[k + 2] = q[2]; d.data[k + 3] = q[3] * 255; } g.putImageData(d, 0, 0); return c; };
      // 七色のおうぎ: 頂点は左のまん中
      const FA = .56, fan = pix(420, 500, (u, v) => { const y = (v - .5) * 500 / 420, r = hypot(u, y), a = atan2(y, u) / FA; if (abs(a) > 1 || r > 1) return [0, 0, 0, 0]; const c = rainbow((a + 1) / 2), e = sm((1 - abs(a)) * 9), s = .88 + .12 * sin(a * 41 + 1) * sin(a * 17); return [c[0], c[1], c[2], e * s * sm((1 - r) * 1.7) * (.98 - r * .22)]; });
      // かべに落ちる虹のかけら
      const chip = pix(96, 56, (u, v) => { const y = v * 2 - 1, x = u + y * y * .1 - .05, c = rainbow((x - .1) / .8), k = sm(min(x, 1 - x) * 5) * sm((1 - abs(y)) * 2.2); return [c[0], c[1], c[2], k]; });
      // まどから光のすじへ、すぼまる明るみ
      const cone = pix(110, 120, (u, v) => { const h = 1 - .72 * sm(u * 1.05), y = abs(v * 2 - 1) / h; return [255, 206, 118, sm((1 - y) * 1.5) * sm((1 - u) * 1.6)]; });
      const halo = pix(200, 200, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = hypot(x, y), a = (atan2(y, x) / TAU + .5) * 7, i = floor(a) % 7, c = mixA(rgb(RB[i]), rgb(RB[(i + 1) % 7]), a % 1); return [c[0], c[1], c[2], sm(1 - abs(r - .62) / .36) * .8]; });

      // かがみ（よこ長に描き、角度だけ回す）
      const ML = 82;
      const mPath = (g, l, w) => { g.beginPath(); g.moveTo(-l + w, -w); g.quadraticCurveTo(0, -w - 5, l - w, -w); g.arc(l - w, 0, w, -PI / 2, PI / 2); g.quadraticCurveTo(0, w + 5, -l + w, w); g.arc(-l + w, 0, w, PI / 2, PI * 1.5); g.closePath(); };
      const mFace = api.layer(200, 84, g => {
        g.translate(100, 42); for (const s of [-1, 1]) { orb(g, '#f0b552', s * (ML + 6), 0, 11); orb(g, '#ffd98a', s * (ML + 6), 0, 6); }
        g.fillStyle = lg(g, -60, -30, 60, 30, 0, '#fff0b8', .28, '#f3bd55', .62, '#d58f3c', 1, '#a8622f'); mPath(g, ML, 26); g.fill();
        g.fillStyle = lg(g, -50, -26, 50, 26, 0, '#a8662e', 1, '#ffe7a4'); mPath(g, ML - 8, 18.5); g.fill();
        g.fillStyle = lg(g, -60, -18, 60, 18, 0, '#e9fbff', .3, '#a9d9f4', .55, '#f4fdff', .72, '#9cc4ee', 1, '#7c9be0'); mPath(g, ML - 11, 16); g.fill();
        g.save(); mPath(g, ML - 11, 16); g.clip(); g.fillStyle = 'rgba(255,255,255,.75)'; poly(g, [-52, 24, -30, -24, -14, -24, -36, 24]); g.fillStyle = 'rgba(255,255,255,.5)'; poly(g, [-26, 24, -4, -24, 1, -24, -21, 24]); g.restore();
      });
      const solid = c => api.layer(200, 84, g => { g.drawImage(mFace, 0, 0, 200, 84); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, 200, 84); });
      const mEdge = solid('#8a4f33'), mShade = solid('rgba(28,10,62,.36)');
      const mount = api.layer(120, 120, g => { g.fillStyle = 'rgba(26,8,60,.4)'; el(g, 68, 74, 42); g.translate(60, 60); g.fillStyle = lg(g, -40, -40, 40, 40, 0, '#d9a98c', .5, '#a8726f', 1, '#6c4468'); el(g, 0, 0, 40); g.strokeStyle = lg(g, -30, -30, 30, 30, 0, '#8a5560', 1, '#e8bfa0'); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.stroke(); orb(g, '#e3a94e', 0, 0, 17); });
      // プリズム
      const tri = (g, r, k = .16) => { g.beginPath(); for (let i = 0; i < 3; i++) { const a = -PI / 2 + i * TAU / 3, b = a + TAU / 3, p = [cos(a) * r, sin(a) * r], q = [cos(b) * r, sin(b) * r], m = (u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], s = m(k), e = m(1 - k); i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); g.lineTo(e[0], e[1]); const c = b + TAU / 3, z = [cos(c) * r, sin(c) * r]; g.quadraticCurveTo(q[0], q[1], q[0] + (z[0] - q[0]) * k, q[1] + (z[1] - q[1]) * k); } g.closePath(); };
      const prismS = api.layer(190, 190, g => {
        g.translate(95, 95); tri(g, 86); g.fillStyle = lg(g, -60, -70, 60, 60, 0, 'rgba(255,255,255,.96)', .3, 'rgba(214,236,255,.82)', .62, 'rgba(196,186,255,.8)', 1, 'rgba(255,214,246,.92)'); g.fill();
        g.save(); tri(g, 86); g.clip(); const f = [[0, -86, -75, 43, 0, 6, 'rgba(255,255,255,.55)'], [0, -86, 75, 43, 0, 6, 'rgba(120,130,236,.34)'], [-75, 43, 75, 43, 0, 6, 'rgba(255,170,224,.42)']]; for (const q of f) { g.fillStyle = q[6]; poly(g, q.slice(0, 6)); }
        RB.forEach((c, i) => { g.strokeStyle = al(c, .5); g.lineWidth = 3.4; g.beginPath(); g.moveTo(24 + i * 3.2, -46 + i * 1); g.lineTo(66 + i * 3.2, 27 + i * 1); g.stroke(); });
        g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.6; for (const p of [[0, -86], [-75, 43], [75, 43]]) { g.beginPath(); g.moveTo(0, 6); g.lineTo(p[0], p[1]); g.stroke(); } g.restore();
        tri(g, 83); g.strokeStyle = lg(g, -60, -60, 60, 60, 0, 'rgba(255,255,255,1)', .5, 'rgba(255,255,255,.55)', 1, 'rgba(255,255,255,.95)'); g.lineWidth = 5; g.stroke();
        g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-17, -40); g.lineTo(-38, -4); g.stroke(); g.fillStyle = '#fff'; el(g, -45, 9, 4);
      });

      /* ================= おもちゃたち ================= */
      const pal = { bear: '#e0a062', rab: '#fbe3ea', cat: '#8fb4e6' };
      const bearBody = spr(130, 130, g => { for (const s of [-1, 1]) orb(g, '#d18f52', s * 29, 46, 21, 16); orb(g, pal.bear, 0, 10, 43, 46); g.fillStyle = 'rgba(255,240,208,.85)'; el(g, 0, 16, 27, 30); for (const s of [-1, 1]) { g.fillStyle = '#ffe6c0'; el(g, s * 30, 48, 11, 9); } });
      const bearHead = spr(130, 120, g => { for (const s of [-1, 1]) { orb(g, pal.bear, s * 35, -30, 18); g.fillStyle = '#f7b9a4'; el(g, s * 35, -29, 9); } orb(g, pal.bear, 0, 0, 48, 43); g.fillStyle = 'rgba(255,243,216,.95)'; el(g, 0, 15, 22, 16); g.fillStyle = '#6b4038'; el(g, 0, 7, 8, 5.5); });
      const bearArm = spr(50, 72, g => orb(g, '#d6954f', 0, 0, 15, 28)), bow = spr(64, 40, g => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.fillStyle = lg(g, 0, -14, 28, 14, 0, '#ff9aa8', 1, '#d64a6c'); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(10, -18, 28, -18, 27, 0); g.bezierCurveTo(28, 18, 10, 18, 0, 0); g.fill(); g.restore(); } orb(g, '#f0607c', 0, 0, 7); });
      const rabBody = spr(120, 130, g => { for (const s of [-1, 1]) orb(g, '#f2ccd8', s * 24, 48, 21, 13); orb(g, pal.rab, 0, 10, 38, 46); g.fillStyle = 'rgba(255,190,206,.5)'; el(g, 0, 18, 22, 27); });
      const rabHead = spr(120, 110, g => { orb(g, pal.rab, 0, 0, 45, 40); g.fillStyle = '#ff9fb2'; el(g, 0, 8, 6, 4.4); g.fillStyle = 'rgba(255,255,255,.8)'; el(g, -7, 16, 9, 7); el(g, 7, 16, 9, 7); });
      const rabEar = spr(48, 108, g => { orb(g, pal.rab, 0, 0, 16, 47); g.fillStyle = '#ffb3c4'; el(g, 0, 5, 8, 33); }), rabArm = spr(44, 60, g => orb(g, '#f6d5de', 0, 0, 13, 24));
      const catBody = spr(130, 130, g => { orb(g, pal.cat, 0, 14, 42, 45); g.fillStyle = 'rgba(255,255,255,.7)'; el(g, 0, 20, 24, 30); for (const s of [-1, 1]) orb(g, '#a7c6ef', s * 22, 52, 18, 11); });
      const catHead = spr(130, 120, g => { for (const s of [-1, 1]) { g.fillStyle = s < 0 ? lite(pal.cat, .15) : dark(pal.cat, .12); g.beginPath(); g.moveTo(s * 12, -30); g.quadraticCurveTo(s * 34, -62, s * 42, -48); g.quadraticCurveTo(s * 50, -26, s * 44, -4); g.closePath(); g.fill(); g.fillStyle = '#ffb9c6'; poly(g, [s * 22, -30, s * 37, -46, s * 41, -16]); } orb(g, pal.cat, 0, 2, 49, 40); g.fillStyle = 'rgba(82,112,176,.5)'; for (const q of [-11, 0, 11]) { rr(g, q - 3, -37 + abs(q) * .2, 6, 16, 3); g.fill(); } g.fillStyle = 'rgba(255,255,255,.85)'; el(g, -8, 15, 11, 8); el(g, 8, 15, 11, 8); g.fillStyle = '#ff8fa4'; el(g, 0, 8, 5.5, 4); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.4; g.lineCap = 'round'; for (const s of [-1, 1]) for (const q of [-3, 5]) { g.beginPath(); g.moveTo(s * 30, 13 + q * .5); g.lineTo(s * 52, 11 + q); g.stroke(); } });
      const starS = spr(170, 170, g => { const pt = (i, r) => { const a = -PI / 2 + i * PI / 5; return [cos(a) * r, sin(a) * r]; }; for (let i = 0; i < 10; i++) { const a = pt(i, i % 2 ? 36 : 74), b = pt(i + 1, i % 2 ? 74 : 36); g.fillStyle = i % 2 ? '#ffd45c' : '#f7a93a'; g.strokeStyle = g.fillStyle; g.lineWidth = 6; g.lineJoin = 'round'; poly(g, [0, 0, a[0], a[1], b[0], b[1]]); g.stroke(); } g.fillStyle = rg(g, -10, -14, 4, 0, 0, 62, 0, 'rgba(255,252,220,.95)', .5, 'rgba(255,236,150,.45)', 1, 'rgba(255,220,110,0)'); el(g, 0, 0, 62); });
      const bellS = ['#ffb84d', '#ff8fa8', '#6fc6f2'].map(c => spr(64, 76, g => { orb(g, '#fff0c0', 0, 25, 7); g.fillStyle = lg(g, -24, 0, 24, 0, 0, dark(c, .1), .28, lite(c, .7), .5, c, 1, dark(c, .34)); g.beginPath(); g.moveTo(-6, -28); g.bezierCurveTo(-22, -24, -14, 6, -27, 20); g.quadraticCurveTo(0, 30, 27, 20); g.bezierCurveTo(14, 6, 22, -24, 6, -28); g.closePath(); g.fill(); orb(g, '#e3a94e', 0, -29, 6); }));
      const birdS = spr(120, 100, g => { g.fillStyle = lg(g, -20, 0, -54, 20, 0, '#6fd6f0', 1, '#4f8fe8'); g.beginPath(); g.moveTo(-18, 6); g.quadraticCurveTo(-46, 4, -56, 24); g.quadraticCurveTo(-34, 30, -10, 22); g.fill(); g.fillStyle = rg(g, -4, -14, 3, 4, 2, 44, 0, '#ffffff', .3, '#b8f4ff', .7, '#58c8ee', 1, '#3f86d8'); g.beginPath(); g.moveTo(-26, 12); g.bezierCurveTo(-24, -12, -4, -16, 4, -28); g.bezierCurveTo(14, -46, 42, -40, 42, -18); g.bezierCurveTo(44, 8, 26, 32, 0, 30); g.bezierCurveTo(-16, 30, -28, 24, -26, 12); g.fill(); g.fillStyle = '#ffc04d'; poly(g, [40, -24, 56, -17, 40, -11]); g.fillStyle = 'rgba(255,255,255,.75)'; el(g, 16, -28, 9, 5, -.6); });
      const wingS = spr(70, 60, g => { g.fillStyle = lg(g, -20, -20, 24, 20, 0, '#e9fdff', .5, '#8fe0fa', 1, '#5a9cee'); g.beginPath(); g.moveTo(22, -10); g.bezierCurveTo(4, -22, -28, -12, -32, 16); g.bezierCurveTo(-14, 22, 18, 16, 22, -10); g.fill(); });
      const ballS = spr(132, 132, g => { g.fillStyle = rg(g, -20, -24, 6, 0, 0, 60, 0, '#ffffff', .35, '#cfd6f2', .8, '#8d92c8', 1, '#5f5fa4'); el(g, 0, 0, 56); }), capS = spr(40, 24, g => { g.fillStyle = lg(g, -14, 0, 14, 0, 0, '#ffe7a4', 1, '#b87a3c'); rr(g, -14, -9, 28, 18, 5); g.fill(); });
      const whaleS = spr(170, 130, g => { g.fillStyle = lg(g, -60, -40, 40, 50, 0, '#c9f4ff', .35, '#6fc4f7', .75, '#4a86ea', 1, '#5b62d6'); g.beginPath(); g.moveTo(-70, 8); g.bezierCurveTo(-70, -36, -34, -46, -6, -42); g.bezierCurveTo(28, -38, 36, -6, 58, -12); g.bezierCurveTo(54, -30, 48, -42, 62, -46); g.quadraticCurveTo(70, -40, 72, -30); g.quadraticCurveTo(80, -38, 83, -30); g.bezierCurveTo(84, -10, 74, 2, 66, 8); g.bezierCurveTo(50, 40, 10, 52, -24, 48); g.bezierCurveTo(-54, 44, -70, 30, -70, 8); g.fill(); g.fillStyle = 'rgba(240,252,255,.8)'; g.beginPath(); g.moveTo(-68, 20); g.bezierCurveTo(-40, 30, -10, 30, 22, 22); g.bezierCurveTo(8, 46, -14, 48, -24, 48); g.bezierCurveTo(-50, 45, -66, 34, -68, 20); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; el(g, -40, -26, 15, 6, -.5); el(g, -18, -33, 5, 3.4); g.fillStyle = '#5fa8f4'; g.beginPath(); g.moveTo(-8, 22); g.quadraticCurveTo(14, 26, 22, 44); g.quadraticCurveTo(2, 48, -10, 34); g.fill(); });
      const wheelS = spr(176, 176, g => { const c = ['#ff7a8a', '#ffc24d', '#6fd99a', '#5fb8f6', '#b78cf5', '#ff9ed0']; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); g.fillStyle = lg(g, 0, -10, 30, -76, 0, dark(c[i], .2), .5, c[i], 1, lite(c[i], .4)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-8, -46, 6, -78); g.quadraticCurveTo(38, -66, 46, -40); g.quadraticCurveTo(24, -30, 0, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -30, 46, -40); g.quadraticCurveTo(20, -24, 0, 0); g.fill(); g.restore(); } orb(g, '#fff0c8', 0, 0, 12); });
      const jarS = spr(110, 130, g => { g.fillStyle = lg(g, -5, 0, 5, 0, 0, '#ffe9c8', 1, '#b98a70'); rr(g, -4, -62, 8, 96, 4); g.fill(); g.fillStyle = lg(g, -30, 0, 30, 0, 0, '#ffd2dc', .4, '#ef8fa8', 1, '#a85a86'); g.beginPath(); g.moveTo(-22, 14); g.quadraticCurveTo(-38, 40, -22, 60); g.lineTo(22, 60); g.quadraticCurveTo(38, 40, 22, 14); g.closePath(); g.fill(); g.fillStyle = '#ffdce4'; el(g, 0, 14, 23, 6); g.fillStyle = 'rgba(255,255,255,.5)'; el(g, -18, 34, 4, 10, .1); });
      const potS = spr(120, 90, g => { g.fillStyle = lg(g, -36, 0, 36, 0, 0, '#ffba8f', .4, '#e88a5e', 1, '#a4545a'); g.beginPath(); g.moveTo(-31, -20); g.lineTo(-22, 34); g.quadraticCurveTo(0, 40, 22, 34); g.lineTo(31, -20); g.closePath(); g.fill(); g.fillStyle = lg(g, -40, 0, 40, 0, 0, '#ffcba4', .4, '#f29a6c', 1, '#b0605e'); rr(g, -37, -34, 74, 18, 7); g.fill(); g.fillStyle = '#ffe3b8'; for (const q of [-14, 0, 14]) el(g, q, 6, 4.5); });
      const petal = ['#ff86b0', '#ffa6c6'].map(c => spr(56, 84, g => { g.fillStyle = lg(g, 0, -40, 0, 38, 0, lite(c, .4), .5, c, 1, '#e0558c'); g.beginPath(); g.moveTo(0, 38); g.bezierCurveTo(-30, 10, -26, -38, 0, -38); g.bezierCurveTo(26, -38, 30, 10, 0, 38); g.fill(); }));
      const leafS = spr(70, 44, g => { g.fillStyle = lg(g, -30, -10, 30, 14, 0, '#c4ef9a', .5, '#74c878', 1, '#3f8f6c'); g.beginPath(); g.moveTo(-32, 8); g.quadraticCurveTo(-4, -26, 32, -6); g.quadraticCurveTo(6, 22, -32, 8); g.fill(); });
      const heart = spr(60, 60, g => orb(g, '#ffd968', 0, 0, 25));
      const carB = spr(160, 170, g => { g.fillStyle = lg(g, -6, 0, 6, 0, 0, '#ffeec0', .5, '#e8b75c', 1, '#a86c3c'); g.fillRect(-6, -40, 12, 90); g.fillStyle = lg(g, -68, 0, 68, 0, 0, '#ff9fb4', .4, '#e0607f', 1, '#94406e'); rr(g, -66, 44, 132, 34, 12); g.fill(); g.fillStyle = lg(g, -68, 0, 68, 0, 0, '#fff4d2', .5, '#f4c868', 1, '#b8824a'); el(g, 0, 45, 66, 12); g.fillStyle = 'rgba(178,110,70,.35)'; el(g, 0, 45, 56, 8); for (let i = -2; i <= 2; i++) orb(g, '#ffd86e', i * 25, 63, 6.5); });
      const carT = spr(170, 90, g => { const p = () => { g.beginPath(); g.moveTo(0, -36); g.quadraticCurveTo(-22, -10, -74, 8); for (let i = 0; i < 6; i++) g.quadraticCurveTo(-74 + i * 24.7 + 12.3, 28, -74 + (i + 1) * 24.7, 8); g.quadraticCurveTo(22, -10, 0, -36); g.closePath(); }; g.save(); p(); g.clip(); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fff0d4' : '#ef6f8e'; poly(g, [0, -40, -74 + i * 24.7, 8, -74 + i * 24.7, 34, -74 + (i + 1) * 24.7, 34, -74 + (i + 1) * 24.7, 8]); } g.fillStyle = lg(g, -74, 0, 74, 0, 0, 'rgba(255,255,255,.35)', .4, 'rgba(255,255,255,0)', 1, 'rgba(90,30,90,.4)'); g.fillRect(-80, -40, 160, 80); g.restore(); orb(g, '#ffd25c', 0, -34, 9); });
      const horse = ['#fff3e2', '#ffd0dd', '#c6e4ff'].map(c => spr(70, 64, g => { g.strokeStyle = dark(c, .16); g.lineWidth = 6; g.lineCap = 'round'; for (const [a, b] of [[-12, -20], [-7, -4], [9, 6], [14, 23]]) { g.beginPath(); g.moveTo(a, 8); g.lineTo(b, 23); g.stroke(); } orb(g, c, 0, 2, 20, 12); g.fillStyle = c; g.beginPath(); g.moveTo(8, 4); g.quadraticCurveTo(12, -20, 24, -24); g.quadraticCurveTo(36, -18, 34, -8); g.quadraticCurveTo(26, -8, 22, -6); g.quadraticCurveTo(22, 4, 16, 8); g.fill(); g.strokeStyle = '#e88aa4'; g.lineWidth = 5; g.beginPath(); g.moveTo(10, -6); g.quadraticCurveTo(12, -20, 22, -25); g.stroke(); g.beginPath(); g.moveTo(-19, 0); g.quadraticCurveTo(-30, 2, -28, 14); g.stroke(); g.fillStyle = '#4a3050'; el(g, 26, -16, 2); g.fillStyle = '#f0a83e'; rr(g, -8, -10, 14, 8, 3); g.fill(); }));
      const trunkF = spr(230, 170, g => { g.fillStyle = 'rgba(30,12,60,.45)'; el(g, 6, 72, 112, 14); g.fillStyle = lg(g, 0, -70, 0, 10, 0, '#c08a6a', 1, '#7c4d58'); g.beginPath(); g.moveTo(-98, 0); g.lineTo(-90, -62); g.quadraticCurveTo(0, -82, 90, -62); g.lineTo(98, 0); g.closePath(); g.fill(); g.fillStyle = '#3f2752'; g.beginPath(); g.moveTo(-92, 2); g.lineTo(-83, -52); g.quadraticCurveTo(0, -70, 83, -52); g.lineTo(92, 2); g.closePath(); g.fill(); orb(g, '#e07f9c', -42, -4, 40, 26, .2); orb(g, '#7fc4c0', 34, -6, 44, 26, -.2); orb(g, '#f0c06a', -2, -14, 26, 18); g.fillStyle = lg(g, 0, 0, 0, 74, 0, '#d59a72', .5, '#a86a5c', 1, '#6e4258'); rr(g, -104, 2, 208, 72, 12); g.fill(); g.fillStyle = lg(g, 0, 0, 0, 74, 0, '#ffd98a', 1, '#b0783e'); g.fillRect(-76, 2, 16, 72); g.fillRect(60, 2, 16, 72); rr(g, -13, -4, 26, 30, 6); g.fill(); g.fillStyle = '#7c4d58'; el(g, 0, 12, 5); }, .5);
      const shad = api.layer(160, 40, g => { g.fillStyle = 'rgba(24,8,54,1)'; g.scale(1, .25); g.fillStyle = rg(g, 80, 80, 10, 80, 80, 80, 0, 'rgba(24,8,54,.62)', .6, 'rgba(24,8,54,.34)', 1, 'rgba(24,8,54,0)'); g.fillRect(0, 0, 160, 160); });

      /* ================= 状態 ================= */
      let t = 0, phase = 'play', pt = 0, round_ = 0, charge = 0, prismOn = false, outA = 0, spin = 0, big = false, beatN = -1, awakeAt = 0, sparked = false;
      let joy = 0, foc = { x: 400, y: 400 }, look = { x: 400, y: 400 }, budJ = 0, budV = 0, flash = 0, wPulse = 0, garland = 0;
      const bulbs = RB.map(() => 0), parts = [], rings = [], segs = [];
      const toy = (k, x, y, f) => ({ k, x, y, f, L: 0, heat: 0, hold: 0, awake: false, ph: 0, q: 0, qv: 0, hit: false, bub: rnd() * 6 });
      const toys = [toy('star', 350, 156, 0), toy('bells', 590, 156, 0), toy('bird', 830, 156, 0), toy('ball', 1070, 156, 0), toy('whale', 1262, 345, 1), toy('wheel', 1262, 625, 1), toy('flower', 140, 625, 1), toy('car', 350, 884, 2), toy('bear', 590, 884, 2), toy('rab', 830, 884, 2), toy('cat', 1070, 884, 2)];
      const motes = Array.from({ length: 96 }, () => ({ x: R(-60, 1426), y: R(60, 960), vx: 0, vy: 0, s: R(.5, 1.3), p: rnd() * 6, k: 0 }));
      // 鏡とプリズム。hop は並びがえの跳ねる動き
      const stand = (x, y) => ({ x, y, sc: 1, q: 0, qv: 0, hop: null });
      const pr = Object.assign(stand(0, 0), { cell: 0, a: 0, tw: 0 });
      let mir = [], lay = null;
      const angOf = or => or ? PI / 4 : -PI / 4;
      const first = { prism: 2, cells: [0, 4, 7, 3], start: 0b1100 };   // はじめの並び: 3回パタンで、4つのおもちゃを通って虹
      const setLay = L => { lay = { prism: L.prism, cells: L.cells, goods: solve(L.cells, L.prism).goods }; };
      setLay(first); Object.assign(pr, { x: cx(2), y: cy(2), cell: 2 });
      mir = first.cells.map((c, i) => { const or = first.start >> i & 1; return Object.assign(stand(cx(c), cy(c)), { or, a: angOf(or), ta: angOf(or), v: 0, lit: 0, gone: false }); });
      const maskNow = () => mir.reduce((s, m, i) => m.gone ? s : s | m.or << i, 0);

      function nextLay() {
        for (let n = 0; n < 240; n++) {
          const cnt = round_ < 2 ? 4 + floor(rnd() * 2) : 4 + floor(rnd() * 3), pool = [0, 1, 2, 3, 4, 5, 6, 7], cells = [];
          let prism = 1 + floor(rnd() * 7); if (prism === lay.prism || (prism % 4 === 3 && rnd() < .6)) continue;
          pool.splice(prism, 1); while (cells.length < cnt) cells.push(pool.splice(floor(rnd() * pool.length), 1)[0]);
          cells.sort((a, b) => a - b); if (cells[0] > 3 || (prism < 4 && prism < cells[0])) continue;
          const s = solve(cells, prism); if (!s.all || !s.goods.length || s.goods.length > (1 << cnt) * .3) continue;
          const cand = []; for (let m = 0; m < 1 << cnt; m++) { let b = 9, q = null; for (const w of s.goods) { const d = bits(w.m ^ m); if (d < b) { b = d; q = w; } } if (b >= 2 && b <= 4 && q.n >= 3) cand.push(m); }
          if (!cand.length) continue;
          return { prism, cells, start: cand[floor(rnd() * cand.length)] };
        }
        return lay.prism === 2 ? { prism: 5, cells: [1, 2, 4, 6], start: 0b0000 } : first;
      }

      /* ================= 光を追う ================= */
      function trace() {
        segs.length = 0; for (const o of toys) o.hit = false; for (const m of mir) m.on = false; prismOn = false;
        let x = SRC.x, y = SRC.y, dx = 1, dy = 0, last = -1, ma = null;
        for (let n = 0; n < 14; n++) {
          let bt = 1e9, kind = 'wall', id = -1;
          const wall = (d, p, lo, hi) => d > 1e-6 ? (hi - p) / d : d < -1e-6 ? (lo - p) / d : 1e9; bt = min(wall(dx, x, -90, 1456), wall(dy, y, -70, 1000));
          for (let i = 0; i < mir.length; i++) { const m = mir[i]; if (i === last || m.sc < .3) continue; const mx = cos(m.a), my = sin(m.a), den = dx * my - dy * mx; if (abs(den) < 1e-4) continue; const rx = m.x - x, ry = m.y - y, q = (rx * my - ry * mx) / den, u = (rx * dy - ry * dx) / den; if (q > 6 && q < bt && abs(u) < 74 * m.sc) { bt = q; kind = 'mir'; id = i; } }
          const circ = (ox, oy, r, k, i) => { const rx = ox - x, ry = oy - y, b = rx * dx + ry * dy; if (b < 0) return; const h = rx * rx + ry * ry - b * b; if (h > r * r) return; const q = b - sqrt(r * r - h); if (q > 0 && q < bt) { bt = q; kind = k; id = i; } };
          circ(pr.x, pr.y, 44, 'prism', 0); for (let i = 0; i < toys.length; i++) circ(toys[i].x, toys[i].y, 50, 'toy', i);
          const ex = x + dx * bt, ey = y + dy * bt, mb = kind === 'mir' ? mir[id].a : null;
          segs.push({ x, y, ex, ey, dx, dy, ma, mb, kind, id, len: bt });
          if (kind !== 'mir') { if (kind === 'toy') toys[id].hit = true; if (kind === 'prism') { prismOn = true; if (phase === 'play') outA = atan2(dy, dx); } break; }
          const m = mir[id], mx = cos(m.a), my = sin(m.a), dt = 2 * (dx * mx + dy * my); m.on = true; dx = dt * mx - dx; dy = dt * my - dy; x = ex; y = ey; last = id; ma = m.a;
        }
      }

      /* ================= できごと ================= */
      const P = (x, y, vx, vy, d, s, c, gy = 0) => { if (parts.length < 190) parts.push({ x, y, vx, vy, t: 0, d, s, c, gy }); };
      const burst = (x, y, n, sp, c = -1, s = 1) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, v = sp * R(.35, 1); P(x + cos(a) * 12, y + sin(a) * 12, cos(a) * v, sin(a) * v - sp * .2, R(.5, 1.1), R(5, 11) * s, c === -2 ? floor(rnd() * 7) : c, 160); } };
      const ring = (x, y, r, c = 0) => { if (rings.length < 16) rings.push({ x, y, r, t: 0, c }); };
      const N = { C4: 262, D4: 294, E4: 330, G4: 392, A4: 440, C5: 523, D5: 587, E5: 659, G5: 784, A5: 880, C6: 1047, D6: 1175, E6: 1319, G6: 1568, A6: 1760, C7: 2093 };
      const seq = (fs, gap, dur, vol, type = 'sine', at = 0) => fs.forEach((f, i) => sfx.tone({ f: N[f], dur, vol, type, delay: at + i * gap }));
      const VO = {
        star: () => seq(['G5', 'C6'], .1, .5, .13, 'triangle'), bells: () => seq(['E6', 'G6', 'A6', 'E6'], .11, .7, .08), bird: () => { for (let i = 0; i < 3; i++) sfx.tone({ f: 1760, to: 2349, dur: .07, vol: .06, delay: i * .11 }); },
        ball: () => seq(['C6', 'E6', 'G6', 'C7'], .06, .5, .05), whale: () => { sfx.tone({ f: 294, to: 587, dur: .4, vol: .15 }); seq(['A5', 'C6'], .09, .2, .06, 'sine', .3); }, wheel: () => { sfx.noise({ f: 700, to: 2200, dur: .5, kind: 'bandpass', q: 2, vol: .06, attack: .1 }); seq(['A5'], 0, .3, .08); },
        flower: () => sfx.tone({ f: 523, to: 784, dur: .5, vol: .14, attack: .05 }), car: () => seq(['C6', 'E6', 'D6', 'G6', 'C6'], .13, .5, .08), bear: () => seq(['C4', 'E4'], .14, .28, .16, 'triangle'), rab: () => { for (const d of [0, .16]) sfx.tone({ f: 659, to: 880, dur: .12, vol: .1, type: 'triangle', delay: d }); }, cat: () => { sfx.tone({ f: 587, to: 784, dur: .14, vol: .1, type: 'triangle' }); sfx.tone({ f: 784, to: 659, dur: .22, vol: .1, type: 'triangle', delay: .15 }); },
      };
      const see = (x, y) => { foc.x = x; foc.y = y; };
      function flip(m) {
        if (phase === 'party') m.ta += PI; else { m.or ^= 1; m.ta += PI / 2; }
        m.qv += 7; see(m.x, m.y); ring(m.x, m.y, 105); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P(m.x + s * cos(m.a) * 70, m.y + s * sin(m.a) * 70, R(-90, 90), R(-130, 30), R(.35, .7), R(5, 9), -1, 200);
        const f = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6][mir.indexOf(m) % 6]; sfx.noise({ f: 900, to: 380, dur: .06, kind: 'lowpass', vol: .2 }); sfx.noise({ f: 520, dur: .05, kind: 'lowpass', vol: .2, delay: .15 }); sfx.tone({ f, to: m.or ? f * 1.5 : f, dur: .3, vol: .13, type: 'triangle' });
      }
      function wake(o) {
        o.awake = true; o.qv += 7; o.bub = 0; ring(o.x, o.y, 120, 1); burst(o.x, o.y, 12, 230, -1); if (phase !== 'party') { VO[o.k](); joy = max(joy, .9); }
      }
      function party() {
        phase = 'party'; pt = 0; beatN = -1; spin = 0; sparked = false; flash = 1; awakeAt = toys.reduce((n, o) => n + (o.awake ? 1 : 0), 0);
        if (garland >= 7) garland = 0; garland++; big = garland === 7; joy = 6; see(pr.x, pr.y); pr.qv += 9; burst(pr.x, pr.y, 26, 520, -2, 1.3); ring(pr.x, pr.y, 260, 1);
        seq(['C5', 'E5', 'G5', 'A5', 'C6', 'E6', 'G6'], .055, .9, .08); sfx.tone({ f: 131, dur: 1.4, vol: .16, attack: .04 });
      }
      function shuffle() {
        phase = 'move'; pt = 0; round_++; charge = 0; const L = nextLay(); setLay(L); const n = L.cells.length;
        mir = mir.filter(m => !m.gone);
        while (mir.length < n) mir.push(Object.assign(stand(1262, 930), { sc: 0, or: 0, a: -PI / 4, ta: -PI / 4, v: 0, lit: 0, gone: false }));
        const jump = (o, x, y, i, s1 = 1) => { o.hop = { t: -.1 - i * .1, sx: o.x, sy: o.y, x, y, s0: o.sc, s1, d: .62 }; };
        // 前半 n 枚が新しい場所へ。余った鏡は箱へかえる
        mir.forEach((m, i) => { if (i < n) { const or = L.start >> i & 1, turn = m.or === or ? 0 : 1; m.or = or; m.ta += turn * PI / 2 + PI; jump(m, cx(L.cells[i]), cy(L.cells[i]), i); } else { m.gone = true; m.ta += PI; jump(m, 1262, 930, i, 0); } });
        pr.cell = L.prism; jump(pr, cx(L.prism), cy(L.prism), n + .5);
      }
      const spring = (o, k = 240, c = 13) => { o.qv += (-o.q * k - o.qv * c) * api.DT; o.q += o.qv * api.DT; };
      const MEL = ['E5', 'G5', 'A5', 0, 'G5', 'E5', 'D5', 0, 'C5', 'D5', 'E5', 'G5', 'E5', 0, 'D5', 0, 'A5', 'C6', 'A5', 'G5', 'E5', 0, 'G5', 0, 'D5', 'E5', 'G5', 'A5', 'C6', 0, 'C6', 0], BAS = ['C4', 'A4', 'G4', 'C4'];
      const PARTY = 6.5, BEAT = .4;
      const openAt = d => sm((pt - d) / .5) * sm((PARTY - pt) / .7);
      const partyK = () => phase === 'party' ? sm(pt / .4) * sm((PARTY - pt) / .8) : 0;

      function update(dt) {
        t += dt; joy = max(0, joy - dt); flash = max(0, flash - dt * 1.6); wPulse = max(0, wPulse - dt * 1.5);
        for (let i = 0; i < 7; i++) bulbs[i] += ((i < garland ? 1 : 0) - bulbs[i]) * min(1, dt * 3);
        for (const m of mir) {
          m.v += ((m.ta - m.a) * 420 - m.v * 25) * dt; m.a += m.v * dt; if (abs(m.ta - m.a) < 2e-4 && abs(m.v) < 2e-3) { m.a = m.ta; m.v = 0; if (m.ta > 40) { const k = floor(m.ta / TAU) * TAU; m.ta -= k; m.a -= k; } } spring(m);
        }
        spring(pr, 200, 10); pr.tw = max(0, pr.tw - dt);
        for (const o of [...mir, pr]) if (o.hop) {
          const h = o.hop; h.t += dt; if (h.t < 0) continue; const u = min(1, h.t / h.d), e = sm(u); o.x = h.sx + (h.x - h.sx) * e; o.y = h.sy + (h.y - h.sy) * e - sin(u * PI) * 110; o.sc = h.s0 + (h.s1 - h.s0) * e;
          if (u >= 1) { o.x = h.x; o.y = h.y; o.sc = h.s1; o.hop = null; o.qv -= 6; if (h.s1) { ring(o.x, o.y, 90); for (let i = 0; i < 5; i++) P(o.x + R(-30, 30), o.y + 30, R(-90, 90), R(-60, 10), .6, R(6, 10), -3, 0); const i = max(0, mir.indexOf(o)); sfx.tone({ f: [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6][i % 6], dur: .18, vol: .09, type: 'triangle' }); sfx.noise({ f: 420, dur: .05, kind: 'lowpass', vol: .14 }); } }
        }
        trace(); for (const m of mir) m.lit += ((m.on ? 1 : 0) - m.lit) * min(1, dt * 12);
        // おもちゃ: 光があたると目をさまし、しばらく起きている
        for (const o of toys) {
          if (phase === 'party') { o.heat = min(1, o.heat + dt * 3); o.hold = 1.5 + (o.x % 7) * .25; }
          else if (o.hit) { o.heat = min(1, o.heat + dt * 5); o.hold = 4.2; }
          else if (o.hold > 0 && o.awake) o.hold -= dt; else o.heat = max(0, o.heat - dt * (o.awake ? .4 : 1.6));
          if (!o.awake && o.heat > .55) wake(o); if (o.awake && o.heat < .3) { o.awake = false; o.hold = 0; }
          o.L += (sm(o.heat) - o.L) * min(1, dt * 14); o.ph += dt * o.L; o.bub += dt; spring(o);
          if (o.hit && o.L > .5 && rnd() < dt * 5) P(o.x + R(-50, 50), o.y + R(-50, 40), R(-20, 20), R(-60, -20), 1, R(4, 8), -1);
        }
        // プリズム
        if (phase === 'play') {
          if (prismOn) { if (charge === 0) { sfx.tone({ f: 523, to: 1047, dur: .5, vol: .1, attack: .05 }); seq(['E6', 'G6', 'C7'], .12, .5, .05); see(pr.x, pr.y); pr.qv += 4; } charge = min(1, charge + dt / .6); } else charge = max(0, charge - dt * 2.4);
          if (charge >= 1) party();
        }
        if (phase === 'party') {
          pt += dt; spin += dt * (.1 + .3 * sm((pt - .7) / 1)); if (!sparked && pt > .4) { sparked = true; api.spark(pr.x, pr.y); }
          const n = floor(pt / (BEAT / 2)); if (n !== beatN) {
            beatN = n; const m = MEL[n]; if (m) { sfx.tone({ f: N[m], dur: .42, vol: .12, type: 'triangle' }); if (awakeAt > 1) sfx.tone({ f: N[m] * 2, dur: .3, vol: .035, delay: .02 }); } if (n % 4 === 0 && n < 31) sfx.tone({ f: N[BAS[(n >> 3) % 4]] / 2, dur: .5, vol: .16 }); if (n % 2) sfx.noise({ f: 5200, dur: .035, kind: 'highpass', vol: .035 });
            if (n % 2 === 0 && n < 30) { const o = toys[floor(rnd() * toys.length)]; burst(o.x, o.y - 40, 6 + awakeAt, 260, -2); }
          }
          if (pt >= PARTY) shuffle();
        } else if (phase === 'move') { pt += dt; if (pt > .4 && mir.every(m => !m.hop) && !pr.hop) { phase = 'play'; pt = 0; mir = mir.filter(m => !m.gone); trace(); } }
        // ほこり: 光の中に入ると金色にきらめく
        for (const m of motes) {
          m.p += dt; m.vx += (sin(m.p * .7 + m.y * .01) * 9 - m.vx) * dt * 1.4; m.vy += (cos(m.p * .5 + m.x * .012) * 7 + 2 - m.vy) * dt * 1.4; m.x += m.vx * dt; m.y += m.vy * dt;
          if (m.x < -80) m.x = 1440; if (m.x > 1446) m.x = -70; if (m.y < 40) m.y = 970; if (m.y > 976) m.y = 46;
          let k = 0; for (const s of segs) { const rx = m.x - s.x, ry = m.y - s.y, b = rx * s.dx + ry * s.dy; if (b < 0 || b > s.len) continue; k = max(k, 1 - abs(rx * s.dy - ry * s.dx) / 40); } m.k += (k - m.k) * min(1, dt * 10);
        }
        for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.d) { parts.splice(i, 1); continue; } p.vy += p.gy * dt; p.vx *= .975; p.vy *= .975; p.x += p.vx * dt; p.y += p.vy * dt; }
        for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > .55) rings.splice(i, 1);
        // ころん
        const e = segs[segs.length - 1]; if (joy <= 0 && t % 9 > 4) see(e.ex, e.ey); look.x += (foc.x - look.x) * min(1, dt * 7); look.y += (foc.y - look.y) * min(1, dt * 7);
        budV += (-budJ * 220 - budV * 12) * dt; budJ += budV * dt;
      }

      /* ================= 描く ================= */
      const breath = k => sin(t * 1.5 + k);
      const face = (g, y, gap, o, lx = 0) => {
        const L = o.L, hap = phase === 'party', bl = (t + o.x * .013) % 3.3 < .12; g.strokeStyle = g.fillStyle = '#3c2348'; g.lineWidth = 3.6; g.lineCap = 'round';
        for (const s of [-1, 1]) { const x = s * gap + lx; if (L < .5 || (bl && !hap)) { g.beginPath(); g.arc(x, y - 2, 6, .25 * PI, .75 * PI); g.stroke(); } else if (hap) { g.beginPath(); g.arc(x, y + 4, 6.5, 1.12 * PI, 1.88 * PI); g.stroke(); } else { el(g, x, y, 5, 6.4); g.fillStyle = '#fff'; el(g, x - 1.6, y - 2.2, 2); g.fillStyle = '#3c2348'; } }
        if (L > .3) { g.fillStyle = `rgba(255,120,140,${.4 * L})`; for (const s of [-1, 1]) el(g, s * (gap + 13) + lx, y + 11, 7, 4.6); }
      };
      const bubble = (g, x, y, o) => { if (o.L > .4) return; const r = 6 + 5 * (.5 + .5 * sin(o.bub * 1.7)); g.globalAlpha = 1 - o.L * 2; g.fillStyle = 'rgba(190,200,255,.32)'; el(g, x + r * .75, y + r * .55, r); g.fillStyle = 'rgba(255,255,255,.75)'; el(g, x + r * .45, y + r * .15, r * .26); g.globalAlpha = 1; };
      const part = (g, s, L, x, y, a, ox = 0, oy = 0, fx = 1) => { g.save(); g.translate(x, y); g.rotate(a); if (fx !== 1) g.scale(fx, 1); put(g, s, L, ox, oy); g.restore(); };
      const DR = {
        star(g, o) { part(g, starS, o.L, 0, 0, sin(o.ph * 2) * .1 * o.L); g.lineWidth = 3.4; for (const s of [-1, 1]) { g.strokeStyle = tint('#ff9ab0', o.L); g.beginPath(); g.moveTo(s * 5, 40); g.quadraticCurveTo(s * 5 + sin(t * 2 + s) * 5, 62, s * 9 + sin(t * 2 + s) * 8, 82); g.stroke(); } g.save(); g.translate(0, 0); face(g, -2, 13, o); g.restore(); },
        bells(g, o) { g.fillStyle = tint('#c98f6a', o.L); rr(g, -70, -58, 140, 13, 6); g.fill(); for (let i = 0; i < 3; i++) { const a = sin(t * 1.3 + i) * .03 + sin(o.ph * 7 + i * 1.3) * .42 * o.L, d = [28, 48, 28][i]; g.save(); g.translate((i - 1) * 52, -50); g.rotate(a); g.strokeStyle = tint('#fff0d0', o.L); g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, d - 6); g.stroke(); put(g, bellS[i], o.L, 0, d + 24); g.restore(); } },
        bird(g, o) { g.strokeStyle = tint('#f3c56a', o.L); g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 64, 0, TAU); g.stroke(); g.strokeStyle = tint('#fff1c4', o.L); g.lineWidth = 2; g.beginPath(); g.arc(-1, -1, 65, PI, PI * 1.6); g.stroke(); const y = 4 - abs(sin(o.ph * 6)) * 7 * o.L; part(g, birdS, o.L, -2, y, -.05); part(g, wingS, o.L, 4, y - 4, .1 + (sin(o.ph * 22) * .75 + .5) * o.L, -14, 6); g.fillStyle = g.strokeStyle = '#2b3466'; if (o.L > .5) { el(g, 24, y - 20, 4.4, 5.4); g.fillStyle = '#fff'; el(g, 22.6, y - 22, 1.7); } else { g.lineWidth = 3; g.beginPath(); g.arc(24, y - 23, 5, .2 * PI, .8 * PI); g.stroke(); } g.strokeStyle = tint('#d79a52', o.L); g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-54, 34); g.lineTo(54, 34); g.stroke(); },
        ball(g, o) { put(g, capS, o.L, 0, -60); put(g, ballS, o.L); const p = t * .15 + o.ph * 1.6; for (let j = -3; j <= 3; j++) { const la = j * .4, cr = cos(la), n = round(16 * cr); for (let i = 0; i < n; i++) { const lo = i / n * TAU + p; const c = cos(lo); if (c < .12) continue; const v = .5 + .5 * sin(i * 5.3 + j * 7.7 + floor(p * 3 + i) * 2.1), k = v * (.25 + .75 * o.L); g.fillStyle = v > .5 ? `rgba(255,${246 - j * 4},${210 + j * 10},${.15 + k * .75})` : `rgba(96,84,170,${.42 - o.L * .1})`; const w = 17 * c * cr * 1.08; g.fillRect(sin(lo) * cr * 54 - w / 2, sin(la) * 54 - 8.4 * cos(la), w, 17 * cos(la) - 1); } } },
        whale(g, o) { const y = -sin(o.ph * 2.6) * 6 * o.L; g.save(); g.translate(0, 24 + y * .6); g.rotate(sin(o.ph * 2.6 + 1) * .05 * o.L); put(g, whaleS, o.L); g.fillStyle = g.strokeStyle = '#24306a'; if (o.L > .5) { el(g, -46, 4, 4.6, 5.6); g.fillStyle = '#fff'; el(g, -47.5, 2, 1.8); } else { g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.arc(-46, 1, 5.5, .2 * PI, .8 * PI); g.stroke(); } if (o.L > .1) { g.globalAlpha = o.L; for (let i = 0; i < 12; i++) { const u = (o.ph * .9 + i / 12) % 1, s = i % 2 ? 1 : -1, r = (1 - u) * 6 + 2; g.fillStyle = al(RB[3 + i % 3], .4 + .5 * (1 - u)); el(g, -22 + s * u * (26 + i * 2), -46 - sin(u * PI * .82) * 58, r); } g.globalAlpha = 1; } g.restore(); },
        wheel(g, o) { put(g, jarS, o.L, 0, 20); g.save(); g.translate(0, -28); g.scale(.8, .8); g.rotate(sin(t * .7) * .1 + o.ph * 7); put(g, wheelS, o.L); g.restore(); },
        flower(g, o) {
          const L = o.L, sw = sin(t * 1.1) * .04 + sin(o.ph * 4) * .09 * L, hy = -34 + (1 - L) * 26; put(g, potS, L, 0, 52); g.save(); g.translate(0, 24); g.rotate(sw); g.strokeStyle = tint('#6cc27a', L); g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, (hy - 24) * .5, 0, hy - 24 + 10); g.stroke(); part(g, leafS, L, 4, -8, -.35 - L * .2, 30, 0); part(g, leafS, L, -4, -4, .35 + L * .2, -30, 0, 1);
          g.translate(0, hy - 24); g.rotate(sw * 2); const op = sm(L), n = 8; for (let i = 0; i < n; i++) { const k = (i % 2 ? 1 : -1) * ceilHalf(i), a = (k / n) * TAU * op + k * .07 * (1 - op); g.save(); g.rotate(a); g.scale(.58 + .3 * op, .72 + .13 * op); put(g, petal[abs(k) % 2], L, 0, -36); g.restore(); } if (op > .15) { g.save(); g.scale(op, op); put(g, heart, L); face(g, -1, 9, o); g.restore(); } g.restore();
        },
        car(g, o) { const a = t * .06 + o.ph * 1.7; const hs = [0, 1, 2].map(i => ({ i, s: sin(a + i * TAU / 3), c: cos(a + i * TAU / 3) })); put(g, carB, o.L); for (const back of [1, 0]) for (const h of hs) if ((h.s < 0) == back) { const x = h.c * 46, y = 18 + h.s * 7 + sin(o.ph * 6 + h.i * 2) * 5 * o.L, k = .82 + h.s * .16; g.strokeStyle = tint('#f4d28a', o.L); g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, -40); g.lineTo(x, 44); g.stroke(); g.save(); g.translate(x, y); g.scale((h.s > 0 ? -1 : 1) * k, k); put(g, horse[h.i], o.L); g.restore(); } put(g, carT, o.L, 0, -46); },
        bear(g, o) { const L = o.L, c = sin(o.ph * 9) * L; put(g, bearBody, L, 0, 26); for (const s of [-1, 1]) part(g, bearArm, L, s * 34, 4, s * (-.35 - L * (1.35 + c * .35)), 0, 20); g.save(); g.translate(0, -32 + (1 - L) * 5); g.rotate((1 - L) * .13 + sin(o.ph * 4.5) * .09 * L); put(g, bearHead, L); face(g, -6, 17, o); bubble(g, 7, 9, o); g.restore(); put(g, bow, L, 0, 6); },
        rab(g, o) { const L = o.L; put(g, rabBody, L, 0, 26); for (const s of [-1, 1]) part(g, rabArm, L, s * 30, 6, s * (-.3 - L * (.5 + abs(sin(o.ph * 6)) * 1.5)), 0, 16); g.save(); g.translate(0, -26 + (1 - L) * 4); g.rotate((1 - L) * -.1 + sin(o.ph * 5) * .07 * L); for (const s of [-1, 1]) part(g, rabEar, L, s * 20, -26, s * (.16 + (1 - L) * 2.05 + sin(o.ph * 8 + s) * .16 * L), 0, -38); put(g, rabHead, L); face(g, -4, 17, o); bubble(g, 6, 10, o); g.restore(); },
        cat(g, o) { const L = o.L, w = sin(t * 1.2) * 6 + sin(o.ph * 7) * 22 * L; g.lineCap = 'round'; for (const [c, lw, dx] of [['#6f94cf', 17, 1], ['#a9c8f2', 7, -3]]) { g.strokeStyle = tint(c, L); g.lineWidth = lw; g.beginPath(); g.moveTo(30 + dx, 66); g.bezierCurveTo(72 + dx, 70, 74 + dx, 34 - L * 10, 62 + dx + w * .5, 14 - L * 18); g.quadraticCurveTo(56 + dx + w, -6 - L * 14, 66 + dx + w, -14 - L * 14); g.stroke(); } put(g, catBody, L, 0, 22); g.save(); g.translate(0, -26 + (1 - L) * 9); g.rotate((1 - L) * .1 + sin(o.ph * 4) * .1 * L); put(g, catHead, L); face(g, -2, 19, o); bubble(g, 5, 10, o); g.restore(); },
      };
      const ceilHalf = i => (i + 1) >> 1;
      function drawToy(g, o) {
        const p = phase === 'party', dk = p ? partyK() : 0, b = pt / BEAT + o.x * .001, hop = abs(sin(b * PI)), tl = sin(b * PI) * .1 * dk, H1 = big ? 40 : 26, q = o.q * .5;
        g.save();
        if (o.f === 0) { const a = sin(t * .9 + o.x) * .02 + tl * 1.2 + q * .5; g.translate(o.x, 70); g.rotate(a); g.strokeStyle = tint('#e8c9a0', .25 + o.L * .5); g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 30); g.stroke(); g.translate(0, o.y - 70); g.scale(1 + q * .35, 1 - q * .35 + dk * hop * .04); }
        else { const base = o.f === 2 ? 84 : 74, sl = o.L < .5 && o.f === 2 ? breath(o.x) * .012 : 0; if (o.f === 2) { const k = 1 - hop * dk * .3; g.drawImage(shad, o.x - 88 * k + 6, o.y + 62, 176 * k, 40); } g.translate(o.x, o.y + base - hop * dk * (o.f === 2 ? H1 : 8)); g.rotate(tl); const s = o.f === 2 ? 1.12 : 1; g.scale(s * (1 - q * .4 + dk * (1 - hop) * .05), s * (1 + q * .4 + sl - dk * (1 - hop) * .06)); g.translate(0, -base / s + (o.f === 2 ? 0 : 0)); }
        DR[o.k](g, o); g.restore();
      }
      function beam(g, s, k, core) {
        const w = 46, nx = -s.dy, ny = s.dx, cut = (o, a) => { if (a === null) return 0; const mx = cos(a), my = sin(a), d = s.dx * my - s.dy * mx; return abs(d) < .2 ? 0 : cl(-o * (nx * my - ny * mx) / d, -w * 1.6, w * 1.6); };
        const ext = s.kind === 'toy' || s.kind === 'prism' ? 34 : 0, ex = s.ex + s.dx * ext, ey = s.ey + s.dy * ext;
        const a = cut(w, s.ma), b = cut(-w, s.ma), c = cut(w, s.mb), d = cut(-w, s.mb);
        const q = v => .5 + v / (2 * w), G = (...st) => lg(g, s.x - nx * w, s.y - ny * w, s.x + nx * w, s.y + ny * w, ...st), c0 = (r_, g_, b_, a_) => `rgba(${r_},${g_},${b_},${a_})`;
        g.fillStyle = core ? G(q(-46), c0(255, 150, 40, 0), q(-17), c0(255, 160, 50, .1 * k), q(-9), c0(255, 200, 90, .34 * k), q(-3), c0(255, 246, 190, .95 * k), q(3), c0(255, 246, 190, .95 * k), q(9), c0(255, 200, 90, .34 * k), q(17), c0(255, 160, 50, .1 * k), q(46), c0(255, 150, 40, 0))
          : G(q(-46), c0(255, 176, 60, 0), q(-27), c0(255, 178, 64, .2), q(-17), c0(255, 188, 70, .6), q(-13), c0(255, 204, 86, .92), q(13), c0(255, 204, 86, .92), q(17), c0(255, 188, 70, .6), q(27), c0(255, 178, 64, .2), q(46), c0(255, 176, 60, 0));
        poly(g, [s.x + nx * w + s.dx * a, s.y + ny * w + s.dy * a, ex + nx * w + s.dx * c, ey + ny * w + s.dy * c, ex - nx * w + s.dx * d, ey - ny * w + s.dy * d, s.x - nx * w + s.dx * b, s.y - ny * w + s.dy * b]);
      }

      // 壁をすべる虹のかけら（少しだけ、おもちゃの上も通る）
      function chips(g, PK, top) {
        if (PK <= 0) return; const n = min(52, 24 + awakeAt * 4 + (big ? 14 : 0));
        for (let i = 0; i < n; i++) { if ((i % 5 === 2) !== top) continue; const a = i * 2.39996 + spin * 1.5 + pt * .16, r = 170 + (i * 137.5) % 820, tw = .5 + .5 * sin(pt * 3 + i * 1.9), k = .75 + (i % 4) * .22, x = pr.x + cos(a) * r * 1.1, y = pr.y + sin(a) * r * .86; if (x < -90 || x > 1456 || y < -70 || y > 1090) continue; g.save(); g.translate(x, y); g.rotate(a + .4); g.globalAlpha = PK * (top ? .16 + .22 * tw : .34 + .46 * tw); g.drawImage(chip, -52 * k, -29 * k, 104 * k, 58 * k); g.restore(); }
        g.globalAlpha = 1;
      }
      function draw(g) {
        const PK = partyK(), add = () => { g.globalCompositeOperation = 'lighter'; }, nor = () => { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
        g.drawImage(bg, B.x, B.y, B.w, B.h); if (PK > 0) { g.globalAlpha = PK * .62; g.drawImage(bgLit, B.x, B.y, B.w, B.h); g.globalAlpha = 1; }
        // 丸まど: 外の木の葉がゆれる
        g.save(); g.beginPath(); g.ellipse(WN.x, WN.y, WN.rx, WN.ry, 0, 0, TAU); g.clip(); g.fillStyle = '#fffdf0'; el(g, 60, 322, 20 + sin(t) * .8, 36 + sin(t) * 1.4); g.fillStyle = 'rgba(112,176,96,.9)'; for (let i = 0; i < 9; i++) el(g, 6 + i * 11 + sin(t * 1.1 + i) * 4, 442 - (i % 3) * 13 + cos(t * .9 + i * 2) * 4, 10, 19, .7 + sin(t * 1.3 + i) * .22 + (i % 2) * 1.2); g.fillStyle = 'rgba(146,200,104,.95)'; for (let i = 0; i < 5; i++) el(g, 14 + i * 7 + sin(t * 1.2 + i) * 5, 250 + (i * 17) % 34, 7, 15, -.8 + sin(t * 1.5 + i) * .3); g.restore();
        g.strokeStyle = '#b9805e'; g.lineWidth = 8; g.beginPath(); g.moveTo(WN.x, 240); g.lineTo(WN.x, 450); g.moveTo(5, 345); g.lineTo(99, 345); g.stroke(); g.strokeStyle = 'rgba(255,240,200,.75)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(WN.x - 3, 240); g.lineTo(WN.x - 3, 450); g.moveTo(5, 342); g.lineTo(99, 342); g.stroke();
        // 起きているおもちゃの後光
        add();
        for (const o of toys) if (o.L > .03) { glow(g, GOLD, o.x, o.y, 170, o.L * (.42 + .05 * sin(t * 3 + o.x))); }
        { const o = toys[3]; if (o.L > .05) for (let i = 0; i < 16; i++) { const a = i * 2.4 + o.ph * .7, r = 130 + (i * 71) % 330; glow(g, WHITE, o.x + sin(a) * r * 1.2, 210 + abs(cos(a)) * r * 1.2, 15 + (i % 3) * 4, o.L * (.42 + .2 * sin(o.ph * 5 + i)), 10 + (i % 3) * 3); } }
        // 虹のおうぎ
        if (phase === 'party') {
          nor(); g.save(); g.translate(pr.x, pr.y); const wd = big ? 1.55 : 1.08;
          for (let i = 0; i < 3; i++) { const o = openAt([.05, .4, .65][i]); if (o <= 0) continue; g.save(); g.rotate(outA + (i ? (i === 1 ? 1 : -1) * TAU / 3 : 0) + spin + sin(t * .8) * .04); const R1 = 1500 * (.35 + .65 * o); g.scale(1, (.12 + .88 * o) * wd); g.globalAlpha = .9 * min(1, o * 1.6); g.drawImage(fan, 0, -R1 * 500 / 840, R1, R1 * 500 / 420); g.restore(); } g.restore();
        } else if (charge > 0) { nor(); g.save(); g.translate(pr.x, pr.y); g.rotate(outA); g.scale(1, .25 + .5 * charge); const R1 = 120 + 620 * charge * charge; g.globalAlpha = charge * .8; g.drawImage(fan, 0, -R1 * 500 / 840, R1, R1 * 500 / 420); g.restore(); }
        nor();
        // 梁の豆電球: 虹ができるたび、ひとつともる
        const bx = [262, 432, 508, 672, 748, 912, 988]; g.strokeStyle = 'rgba(70,44,96,.9)'; g.lineWidth = 3; g.beginPath(); let px = 180; g.moveTo(px, 72); for (const x of [...bx, 1160]) { const m = (px + x) / 2; g.quadraticCurveTo(m, 96, x, 76); px = x; } g.stroke();
        const bk = i => bulbs[i] * (PK > 0 && big ? .5 + .5 * sin(t * 14 - i) : .88 + .12 * sin(t * 2 + i * 1.7));
        for (let i = 0; i < 7; i++) { const k = bk(i); g.fillStyle = '#7b5a86'; g.fillRect(bx[i] - 5, 73, 10, 9); g.fillStyle = css(mixA(rgb('#6d5a9c'), rgb(RB[i]), k)); el(g, bx[i], 92, 9.5, 12); g.fillStyle = `rgba(255,255,255,${.3 + .5 * k})`; el(g, bx[i] - 3, 88, 2.6, 4); }
        add(); for (let i = 0; i < 7; i++) glow(g, GL[i], bx[i], 93, 46, bk(i) * .75); nor();
        // かがみの台とかげ
        const dk = PK > 0 ? abs(sin(pt / BEAT * PI)) * PK * 8 : 0;
        for (const m of mir) if (m.sc > .02) { g.save(); g.translate(m.x, m.y); g.scale(m.sc, m.sc); g.drawImage(mount, -60, -60, 120, 120); g.translate(15, 24); g.rotate(m.a); g.drawImage(mShade, -104, -44, 208, 88); g.restore(); }
        // 光のすじ
        add(); const I = .93 + .05 * sin(t * 1.3) + .02 * sin(t * 7.1) + wPulse * .5; g.globalAlpha = 1;
        g.globalAlpha = .5 * I; g.drawImage(cone, 40, 225, 260, 240); g.globalAlpha = 1;
        nor(); for (const s of segs) beam(g, s, I, false); add(); for (const s of segs) beam(g, s, I, true);
        let acc = 0; for (const s of segs) { const a = atan2(s.dy, s.dx); let d = ((t * 430 - acc) % 210 + 210) % 210; for (; d < s.len; d += 210) { g.save(); g.translate(s.x + s.dx * d, s.y + s.dy * d); g.rotate(a); glow(g, WHITE, 0, 0, 70, .7 * min(1, d / 50, (s.len - d) / 50), 27); g.restore(); } acc += s.len; }
        const E = segs[segs.length - 1]; if (E.kind === 'wall') glow(g, GOLD, E.ex, E.ey, 120, .7); nor();
        chips(g, PK, false);
        // おもちゃ
        for (const o of toys) drawToy(g, o);
        // プリズム
        { const br = 1 + .03 * sin(t * 2.2), hx = 1 + pr.q * .35, sp = phase === 'party' ? spin * 1.2 + sin(t * 3) * .05 : sin(t * .9) * .06 + charge * sin(t * 40) * .02;
          g.save(); g.translate(pr.x, pr.y); g.scale(pr.sc, pr.sc); g.drawImage(mount, -66, -66, 132, 132); add(); g.save(); g.rotate(t * .35); const hr = (112 + 26 * charge + PK * 60) * br; g.globalAlpha = min(1, .5 + .12 * sin(t * 2.2) + charge * .4); g.drawImage(halo, -hr, -hr, hr * 2, hr * 2); g.restore(); glow(g, WHITE, 0, 0, 90 + charge * 60 + PK * 30, .16 + charge * .55 * (1 - PK) + PK * .3); nor();
          g.save(); g.scale(hx * (1 + PK * .1), (2 - hx) * (1 + PK * .1)); g.save(); g.translate(9, 13); g.rotate(sp); g.fillStyle = 'rgba(24,8,58,.3)'; tri(g, 82); g.fill(); g.restore(); g.rotate(sp); g.drawImage(prismS, -95, -95, 190, 190); add(); glow(g, WHITE, 0, 6, 60 + 20 * charge, charge * .8 * (1 - PK * .5)); g.restore();
          add(); const tk = max((t * .5) % 1 < .3 ? sin((t * .5) % 1 / .3 * PI) : 0, pr.tw); g.globalAlpha = min(1, tk); const gr = 26 + 20 * tk + pr.tw * 26; g.save(); g.translate(-16, -42); g.rotate(t * .4); g.drawImage(glint, -gr, -gr, gr * 2, gr * 2); g.restore(); g.restore(); nor(); }
        // かがみ
        for (const m of mir) if (m.sc > .02) {
          const st = min(.14, abs(m.v) * .008), q = 1 + m.q * .28; g.save(); g.translate(m.x, m.y - dk); g.scale(m.sc * q, m.sc * q); g.save(); g.translate(4, 8); g.rotate(m.a); g.scale(1 + st, 1 - st); g.drawImage(mEdge, -104, -44, 208, 88); g.restore(); g.rotate(m.a); g.scale(1 + st, 1 - st); g.drawImage(mFace, -104, -44, 208, 88);
          add(); const sl = sin(m.a * 2 + t * .5) * 46; glow(g, WHITE, sl, 0, 30, .3, 12); glow(g, GOLD, 0, 0, 86, m.lit * .75, 24); g.restore(); if (m.lit > .02) { add(); glow(g, WHITE, m.x, m.y - dk, 62 + sin(t * 5 + m.x) * 4, m.lit * .85); g.save(); g.translate(m.x, m.y - dk); g.rotate(m.a + t * .15); g.globalAlpha = m.lit * .8; g.drawImage(glint, -44, -44, 88, 88); g.restore(); } nor();
        }
        add(); if (E.kind === 'toy') { glow(g, WHITE, E.ex, E.ey, 60 + sin(t * 6) * 4, .55); glow(g, GOLD, toys[E.id].x, toys[E.id].y, 100, .16); }
        nor(); chips(g, PK, true);
        add(); for (const m of motes) { const k = m.k, a = (.14 + .1 * sin(m.p * 2.3)) + k * (.6 + .4 * sin(m.p * 4)); glow(g, k > .2 ? WHITE : GOLD, m.x, m.y, m.s * (3.4 + k * 6), a); }
        nor();
        // 手前: 布の入ったトランクと、ころん
        g.save(); g.translate(1262, 934); g.scale(.9, .9); put(g, trunkF, .22 + PK * .78); g.restore();
        { const dance = PK > 0 ? abs(sin(pt / BEAT * PI)) * 24 * PK : 0; g.drawImage(shad, 92, 966, 130, 36); api.buddy(g, { x: 156, y: 988 + budJ * -40 - dance, s: 1.16, lookX: (look.x - 156) / 380, lookY: (look.y - 890) / 340, joy: cl(joy * 1.6, 0, 1), blink: t % 3.9 < .13, tilt: PK * sin(pt / BEAT * PI) * .12 + sin(t * 1.2) * .015 }); }
        add(); for (const r of rings) { const u = r.t / .55, e = 1 - (1 - u) * (1 - u); g.globalAlpha = (1 - u) * .75; g.strokeStyle = r.c ? '#ffe9a8' : '#e4d4ff'; g.lineWidth = 9 * (1 - u) + 1; g.beginPath(); g.arc(r.x, r.y, 20 + r.r * e, 0, TAU); g.stroke(); }
        for (const p of parts) { const u = p.t / p.d, a = min(1, (1 - u) * 1.8), s = p.s * (1 - u * .5); if (p.c === -3) { glow(g, WHITE, p.x, p.y, s * (1.4 + u * 2), a * .25); continue; } glow(g, p.c < 0 ? GOLD : GL[p.c], p.x, p.y, s * 2.4, a * .9); g.globalAlpha = a; g.drawImage(glint, p.x - s * 1.5, p.y - s * 1.5, s * 3, s * 3); }
        if (flash > 0) glow(g, WHITE, pr.x, pr.y, 900 * (1.2 - flash * .4), flash * flash * .8);
        nor();
      }

      /* ================= ゆび ================= */
      function down(p) {
        const near = (x, y, r) => hypot(p.x - x, p.y - y) < r; let b = null, bd = 112;
        for (const m of mir) { const d = hypot(p.x - m.x, p.y - m.y); if (d < bd && m.sc > .4 && !m.gone) { bd = d; b = m; } }
        see(p.x, p.y);
        if (b) return flip(b);
        ring(p.x, p.y, 46);
        if (phase === 'party') { burst(p.x, p.y, 12, 300, -2, 1.1); const n = ['C6', 'D6', 'E6', 'G6', 'A6'][floor(rnd() * 5)]; sfx.tone({ f: N[n], dur: .3, vol: .08 }); }
        if (near(pr.x, pr.y, 92)) { pr.qv += 7; pr.tw = 1; burst(pr.x, pr.y, 8, 240, -2); seq(['E6', 'A6'], .07, .5, .07); return; }
        for (const o of toys) if (near(o.x, o.y, 84)) { o.qv += 6; if (o.awake) { VO[o.k](); burst(o.x, o.y - 20, 8, 230, -1); } else { for (let i = 0; i < 7; i++) P(o.x + R(-40, 40), o.y + R(-30, 40), R(-70, 70), R(-70, -10), R(.7, 1.1), R(7, 12), -3); sfx.tone({ f: 330, to: 392, dur: .16, vol: .09, type: 'triangle' }); } return; }
        if (near(156, 930, 90)) { budV += 9; joy = max(joy, 1); seq(['E5', 'G5'], .08, .18, .1, 'triangle'); return; }
        if (near(60, 345, 120)) { wPulse = 1; burst(110, 345, 10, 260, -1); seq(['C6', 'G6'], .08, .6, .07); return; }
        // なにもない所: ほこりが舞い、光の中なら金色に光る
        for (let i = 0; i < 7; i++) P(p.x + R(-14, 14), p.y + R(-14, 14), R(-90, 90), R(-90, 40), R(.5, 1), R(5, 9), rnd() < .5 ? -3 : -1); puff(p.x, p.y, R(120, 200)); sfx.noise({ f: 700, to: 300, dur: .12, kind: 'lowpass', vol: .1 }); sfx.tone({ f: N.A5, dur: .1, vol: .035 });
      }
      const puff = (x, y, f) => { for (const m of motes) { const dx = m.x - x, dy = m.y - y, d = hypot(dx, dy) + 1; if (d < 170) { m.vx += dx / d * f * (1 - d / 170); m.vy += dy / d * f * (1 - d / 170); } } };
      function move(p) { const v = hypot(p.x - p.px, p.y - p.py); if (v < 2) return; see(p.x, p.y); for (const m of motes) { const d = hypot(m.x - p.x, m.y - p.y); if (d < 110) { m.vx = cl(m.vx + (p.x - p.px) * 1.6, -260, 260); m.vy = cl(m.vy + (p.y - p.py) * 1.6, -260, 260); } } if (rnd() < .35) P(p.x + R(-10, 10), p.y + R(-10, 10), R(-30, 30), R(-40, 10), .6, R(4, 7), -1); }

      trace();
      return {
        update, draw, down, move, up() {},
        hint() {
          if (phase !== 'play') return null; const now = maskNow(), q = gridTrace(lay.cells, lay.prism, now); if (q.win) return null;
          let b = null, bd = 99; for (const w of lay.goods) { const d = bits(w.m ^ now) + w.n * .01; if (d < bd) { bd = d; b = w; } }
          const i = q.path.find(k => (b.m ^ now) >> k & 1); if (i === undefined) return null;   // 光が今あたっている鏡のうち、最初に直すもの
          return { path: [[mir[i].x, mir[i].y]], ms: 160 };
        },
        state() { return { phase, round: round_, prism: lay.prism, cells: lay.cells.join(''), turn: mir.map(m => m.or).join(''), end: segs[segs.length - 1].kind + segs[segs.length - 1].id, awake: toys.filter(o => o.awake).map(o => o.k).join(' '), charge: +charge.toFixed(2), bulbs: garland, mote: [round(motes[0].x), round(motes[0].y)], t: +t.toFixed(1) }; },
      };
    },

    thumb(g, t) {
      // 5秒でひとまわり: たいてい虹が出ていて、ときどき鏡がパタンと上を向く
      const c = t % 5, k = sm(c / .35) * sm((4.1 - c) / .35), ang = -PI / 4 + k * PI / 2, mx = 126, my = 60, py = 150, a = 2 * ang, sw = sin(t * 2.4);
      g.fillStyle = lg(g, 0, 0, 0, 210, 0, '#7a58bd', 1, '#3f2876'); g.fillRect(0, 0, 300, 210); g.fillStyle = 'rgba(30,14,70,.26)'; for (let i = 1; i < 6; i++) g.fillRect(i * 50, 0, 3, 210);
      if (k > .85) { const o = (k - .85) / .15, w = .185 + sw * .02; for (let i = 0; i < 7; i++) { const b = -.42 + sw * .07 + (i - 3) * w * o; g.fillStyle = RB[i]; poly(g, [mx, py, mx + cos(b - w * .55) * 330, py + sin(b - w * .55) * 330, mx + cos(b + w * .55) * 330, py + sin(b + w * .55) * 330]); } }
      g.fillStyle = lg(g, 0, 10, 60, 110, 0, '#ffd59a', 1, '#a8655a'); el(g, 28, my, 36, 47); g.fillStyle = rg(g, 24, my - 8, 4, 28, my, 38, 0, '#ffffff', 1, '#ffd766'); el(g, 28, my, 26, 37); g.fillStyle = '#c98a62'; g.fillRect(26, 23, 5, 74);
      for (const [w, q] of [[34, 'rgba(255,190,70,.4)'], [18, '#ffd768'], [8, '#fffbe0']]) { g.strokeStyle = q; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); g.moveTo(40, my); g.lineTo(mx, my); g.lineTo(mx + cos(a) * 95, my + sin(a) * 95); g.stroke(); }
      const u = (t * .9) % 1, d = u * 170, on = d < 80; g.fillStyle = '#fff'; el(g, on ? 46 + d : mx + cos(a) * (d - 80), on ? my : my + sin(a) * (d - 80), 8);
      g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#fff'; g.fillStyle = '#dfe6ff'; g.beginPath(); g.moveTo(mx, py - 36); g.lineTo(mx - 35, py + 24); g.lineTo(mx + 35, py + 24); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#b3a2f7'; poly(g, [mx, py - 34, mx + 33, py + 23, mx, py + 4]); g.fillStyle = '#ffc4ea'; poly(g, [mx - 33, py + 23, mx + 33, py + 23, mx, py + 4]);
      g.save(); g.translate(mx, my); g.rotate(ang); g.fillStyle = 'rgba(40,14,70,.3)'; rr(g, -46, -10, 96, 32, 15); g.fill(); g.fillStyle = lg(g, -40, -14, 40, 14, 0, '#fff0b0', .4, '#f0b148', 1, '#b06a34'); rr(g, -50, -16, 100, 32, 16); g.fill(); g.fillStyle = lg(g, -40, 0, 40, 0, 0, '#f2fcff', .5, '#a9dcf8', 1, '#8fb0ee'); rr(g, -41, -8.5, 82, 17, 8.5); g.fill(); g.fillStyle = '#fff'; poly(g, [-22, 8, -12, -8, 0, -8, -10, 8]); g.restore();
    },
  });
})();
