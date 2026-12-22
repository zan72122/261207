// 14 ふうせんポンプの港: 取っ手を押すと空気のかたまりがホースを通り、風船がふくらんで、かごの動物を空へ運ぶ。
(() => {
  const PX = 1060, TOP = 380, BOT = 600, ROD = 268;           // ポンプの軸・取っ手の上端と下端・棒の長さ
  const NX = 560, NY = 694, RIM = 153, FLOOR = 927;            // 風船の口・かごのふちまで・床
  const CELL = 2.6, GW = 250, GH = 206, X0 = -GW * CELL / 2, Y0 = -468; // 風船の面を解く格子
  const N = 104, STROKES = 7.2;
  const HORIZON = 560;

  /* ---- 風船の形。口が原点、上が正 ---- */
  const mir = half => half.concat(half.slice(1, -1).reverse().map(q => [-q[0], q[1]]));
  const star5 = () => { const a = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 236 : 150, t = -Math.PI / 2 - i * Math.PI / 5; a.push([Math.cos(t) * r, Math.sin(t) * r + 150]); } return a; };
  const SHAPES = [
    { name: 'whale', soft: 15, pal: ['#2f86d8', '#66c3fb', '#dcf5ff'], pal2: ['#93bfe0', '#eefaff', '#ffffff'],
      pts: [[0, 0], [-62, 12], [-140, 45], [-203, 105], [-226, 178], [-205, 252], [-142, 304], [-52, 322], [38, 302], [104, 256], [146, 222], [170, 246], [166, 292], [128, 326], [118, 356], [160, 366], [204, 340], [250, 366], [288, 350], [276, 316], [236, 286], [232, 212], [204, 122], [146, 54], [66, 12]],
      patch: [[[-240, 96], [-150, 118], [-40, 92], [70, 88], [170, 120], [220, 90], [200, -20], [0, -30], [-200, -20]]],
      eyes: [[-128, 178, 13]], cheeks: [[-150, 146]], smile: [-182, 142, 22, .3], look: -1 },
    { name: 'star', pal: ['#d98a16', '#ffc531', '#fff2a6'], pts: star5(),
      eyes: [[-44, 176, 13], [44, 176, 13]], cheeks: [[-78, 144], [78, 144]], smile: [0, 148, 24, 0] },
    { name: 'rabbit', pal: ['#8ea6dc', '#f0f5ff', '#ffffff'], pal2: ['#8f7fe0', '#c3b6ff', '#efeaff'], trail: '#b7c6ff',
      pts: mir([[0, 0], [-76, 8], [-146, 48], [-176, 118], [-158, 186], [-118, 224], [-124, 292], [-128, 372], [-98, 428], [-60, 402], [-44, 318], [-32, 250], [0, 243]]),
      patch: [[[-98, 402], [-78, 372], [-70, 300], [-84, 246], [-104, 300], [-112, 368]], [[98, 402], [78, 372], [70, 300], [84, 246], [104, 300], [112, 368]]],
      eyes: [[-66, 146, 13], [66, 146, 13]], cheeks: [[-104, 104], [104, 104]], smile: [0, 88, 20, 0], nose: [0, 104] },
    { name: 'fish', soft: 15, pal: ['#2a4fc4', '#4c83f7', '#c9dcff'], pal2: ['#e0a01e', '#ffd84a', '#fff8cc'],
      pts: [[0, 0], [-76, 12], [-150, 56], [-206, 122], [-214, 164], [-180, 218], [-116, 262], [-66, 288], [-44, 338], [18, 360], [70, 336], [82, 276], [128, 232], [166, 200], [212, 254], [256, 296], [286, 276], [266, 214], [250, 166], [268, 112], [286, 50], [252, 32], [206, 80], [164, 134], [122, 78], [62, 20]],
      patch: [[[-86, 330], [-44, 300], [-30, 150], [-52, -30], [-104, -30], [-88, 140], [-104, 260]], [[40, 330], [76, 260], [86, 150], [72, -30], [20, -30], [40, 140], [24, 290]], [[200, 330], [226, 230], [212, 165], [226, 90], [205, 0], [320, 0], [320, 330]]],
      eyes: [[-142, 176, 14]], cheeks: [[-150, 138]], smile: [-190, 134, 20, .3], look: -1 },
    { name: 'heart', pal: ['#6a3fc4', '#a273f5', '#e6d8ff'],
      pts: mir([[0, 0], [-58, 40], [-140, 112], [-208, 204], [-216, 290], [-168, 356], [-96, 368], [-34, 338], [0, 296]]),
      eyes: [[-56, 214, 13], [56, 214, 13]], cheeks: [[-96, 178], [96, 178]], smile: [0, 184, 26, 0] },
    { name: 'duck', soft: 8, pal: ['#dc9014', '#ffd23f', '#fff6b8'], pal2: ['#c9531f', '#ff8a3c', '#ffd0a0'],
      pts: [[0, 0], [-88, 10], [-156, 50], [-180, 116], [-158, 172], [-128, 208], [-158, 230], [-208, 232], [-236, 254], [-214, 282], [-166, 290], [-150, 340], [-98, 384], [-30, 380], [14, 338], [18, 278], [0, 232], [44, 206], [112, 202], [168, 236], [214, 268], [226, 214], [206, 126], [150, 50], [78, 10]],
      patch: [[[-250, 220], [-165, 222], [-146, 256], [-160, 298], [-250, 300]]],
      lines: [{ p: [[4, 150], [40, 112], [96, 104], [142, 132], [158, 172]], w: 11 }],
      eyes: [[-96, 304, 13]], cheeks: [[-84, 262]], look: -1 },
    { name: 'dino', soft: 6, pal: ['#3a8f4a', '#74cf6e', '#dff8b4'], pal2: ['#d9a53c', '#ffe58a', '#fffbd6'],
      pts: [[0, 0], [-70, 8], [-128, 44], [-146, 108], [-138, 180], [-142, 250], [-176, 276], [-222, 292], [-232, 334], [-200, 372], [-134, 386], [-84, 360], [-64, 300], [-56, 238], [-20, 206], [40, 212], [104, 190], [156, 150], [206, 146], [252, 180], [282, 168], [262, 108], [204, 58], [132, 24], [62, 4]],
      patch: [[[-160, 60], [-110, 74], [-92, 130], [-96, 250], [-140, 262], [-170, 180]], [[-6, 172], [22, 188], [40, 164], [22, 140], [-4, 146]], [[84, 148], [104, 158], [116, 138], [100, 120], [82, 128]], [[50, 104], [72, 112], [80, 92], [62, 78], [46, 86]]],
      eyes: [[-164, 338, 12]], cheeks: [[-152, 308]], smile: [-204, 316, 18, .2], look: -1 },
    { name: 'butterfly', pal: ['#e08a10', '#ffb52e', '#fff0b8'], pal2: ['#c9b48a', '#fffbe6', '#ffffff'],
      pts: mir([[0, 0], [-52, 34], [-122, 18], [-172, 58], [-162, 122], [-112, 160], [-190, 178], [-238, 250], [-222, 336], [-152, 368], [-84, 330], [-46, 262], [-38, 320], [0, 346]]),
      patch: [[[-176, 324], [-126, 304], [-112, 250], [-150, 222], [-196, 256], [-202, 300]], [[176, 324], [126, 304], [112, 250], [150, 222], [196, 256], [202, 300]], [[-126, 120], [-94, 100], [-100, 62], [-134, 58], [-148, 90]], [[126, 120], [94, 100], [100, 62], [134, 58], [148, 90]]],
      eyes: [[-34, 196, 12], [34, 196, 12]], cheeks: [[-64, 168], [64, 168]], smile: [0, 168, 19, 0] },
  ];
  const ANIMALS = [
    { c: ['#ffd9a8', '#d99a5e', '#a9683a'], ear: 'round', inn: '#f6c79a', muz: '#fff0d6' },
    { c: ['#ffffff', '#f1ece4', '#c3b8b4'], ear: 'round', earC: '#59546a', patch: '#59546a', inn: '#6d6880', muz: '#ffffff' },
    { c: ['#ffd9d9', '#f9a7ae', '#d8747f'], ear: 'fold', inn: '#ea8791', snout: '#f58c97' },
    { c: ['#ffe2a6', '#f7b254', '#cc7c2a'], ear: 'point', inn: '#ffd7c4', muz: '#fff4e2', whisk: 1 },
    { c: ['#d3f2a0', '#8ecb58', '#5a9a3c'], ear: 'frog' },
    { c: ['#e6ebf2', '#aab8c8', '#75859a'], ear: 'big', inn: '#f7d3d8', nose: '#4e566a' },
  ];
  const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const TAU = Math.PI * 2;

  TOYBOX.room({
    id: '14', slug: 'fusen', accent: '#ff6f61',
    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, sfx } = api;
      const rnd = api.rand, range = api.range;
      const note = i => 261.63 * Math.pow(2, ([0, 2, 4, 7, 9][((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12);
      const lin = (g, x0, y0, x1, y1, ...st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (st.length - 1), c)); return q; };
      const rad = (g, x, y, r0, x1, y1, r1, ...st) => { const q = g.createRadialGradient(x, y, r0, x1, y1, r1); st.forEach((c, i) => Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (st.length - 1), c)); return q; };
      const rr = (g, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
      const ell = (g, x, y, a, b, r) => { g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, TAU); };
      const blob = (g, x, y, a, b, col, al) => { g.save(); g.translate(x, y); g.scale(1, b / a); const c = hex(col).join(','); g.fillStyle = rad(g, 0, 0, 0, 0, 0, a, `rgba(${c},${al})`, `rgba(${c},${al * .55})`, `rgba(${c},0)`); g.fillRect(-a, -a, a * 2, a * 2); g.restore(); };

      /* ================= 焼いておく絵 ================= */
      const puffy = (g, x, y, s, top, bot, al) => { // もくもく雲
        g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = al;
        const c = [[-92, -8, 40], [-48, -36, 50], [6, -54, 60], [62, -30, 48], [104, -6, 36], [-10, -10, 60], [44, -6, 52], [-60, -4, 46]];
        g.fillStyle = bot; for (const q of c) { ell(g, q[0], q[1], q[2], q[2] * .86); g.fill(); } rr(g, -134, -14, 276, 48, 24); g.fill();
        for (const q of c) { g.fillStyle = rad(g, q[0] - q[2] * .3, q[1] - q[2] * .45, 2, q[0], q[1], q[2], top, [.55, top], [1, 'rgba(255,255,255,0)']); ell(g, q[0], q[1], q[2], q[2] * .86); g.fill(); }
        g.restore();
      };
      const bg = api.layer(BLEED.w, BLEED.h, g => {
        g.translate(-BLEED.x, -BLEED.y);
        const L = BLEED.x, R = BLEED.x + BLEED.w;
        g.fillStyle = lin(g, 0, -60, 0, HORIZON, '#74cbc9', [.3, '#b4e2d5'], [.56, '#fdeccd'], [.8, '#ffcfae'], [1, '#ffae95']); g.fillRect(L, -60, BLEED.w, HORIZON + 60);
        blob(g, 214, 236, 620, 430, '#fff3c8', .85); blob(g, 214, 236, 150, 150, '#fffdf0', 1);
        g.fillStyle = '#fffbe6'; ell(g, 214, 236, 50, 50); g.fill();
        for (let i = 0; i < 9; i++) { const y = 380 + i * 18, x = L + rnd() * BLEED.w; g.fillStyle = `rgba(255,${238 - i * 5},${214 - i * 8},.42)`; ell(g, x, y, 170 + rnd() * 200, 5 + rnd() * 6); g.fill(); }
        puffy(g, 470, 540, .8, 'rgba(255,240,222,.95)', '#f9b8a3', .75); puffy(g, 720, 548, .62, 'rgba(255,240,222,.95)', '#f9b8a3', .7); puffy(g, 900, 536, .9, 'rgba(255,240,222,.95)', '#f7b09f', .75); puffy(g, 1420, 470, 1.3, 'rgba(255,240,222,.95)', '#f7b09f', .7); puffy(g, -90, 420, 1.2, 'rgba(255,244,228,.95)', '#f9bba6', .7);
        // 遠い岬
        const hill = (pts, c0, c1, y0) => { g.fillStyle = lin(g, 0, y0, 0, HORIZON + 6, c0, c1); g.beginPath(); g.moveTo(pts[0][0], HORIZON + 8); g.lineTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } const e = pts[pts.length - 1]; g.lineTo(e[0], e[1]); g.lineTo(e[0], HORIZON + 8); g.closePath(); g.fill(); };
        hill([[840, 562], [900, 545], [980, 520], [1080, 512], [1190, 480], [1330, 468], [1480, 430], [1620, 420]], '#b5c9b8', '#e9b7a0', 420);
        hill([[330, 562], [250, 540], [170, 500], [60, 470], [-60, 440], [-240, 410]], '#a9c8ba', '#e6b8a2', 410);
        hill([[1040, 566], [1100, 548], [1170, 532], [1260, 524], [1360, 516], [1470, 492], [1620, 480]], '#5fae9a', '#3f8f8a', 490);
        g.fillStyle = 'rgba(255,238,190,.35)'; g.beginPath(); g.moveTo(1100, 548); g.quadraticCurveTo(1180, 520, 1260, 524); g.quadraticCurveTo(1350, 516, 1470, 492); g.quadraticCurveTo(1350, 528, 1240, 536); g.quadraticCurveTo(1160, 540, 1100, 550); g.fill();
        for (let i = 0; i < 26; i++) { const x = 1150 + rnd() * 440, y = 536 + rnd() * 18 - (x - 1150) * .05, r = 7 + rnd() * 11; g.fillStyle = rad(g, x - r * .4, y - r * .5, 1, x, y, r, '#a8d79a', '#4f9f86'); ell(g, x, y, r, r * .85); g.fill(); }
        // 港の町
        const cols = [['#ffe3c2', '#ff8a73'], ['#ffd0bd', '#2f9c98'], ['#fff1d8', '#e2705f'], ['#cfe9dc', '#ef7f6a'], ['#ffdca0', '#3aa39d'], ['#ffc4b0', '#c75a55']];
        const house = (x, y, w, h, c) => {
          g.fillStyle = 'rgba(60,90,100,.18)'; g.fillRect(x + w * .7, y - h * .9, w * .5, h * .9);
          g.fillStyle = lin(g, x, 0, x + w, 0, '#fffaf0', [.12, c[0]], [1, c[0]]); g.fillRect(x, y - h, w, h); g.fillStyle = 'rgba(190,100,90,.22)'; g.fillRect(x + w * .62, y - h, w * .38, h);
          g.fillStyle = c[1]; g.beginPath(); g.moveTo(x - 6, y - h + 2); g.lineTo(x + w * .3, y - h - w * .42); g.lineTo(x + w * .74, y - h - w * .42); g.lineTo(x + w + 6, y - h + 2); g.closePath(); g.fill();
          g.fillStyle = 'rgba(255,240,210,.4)'; g.beginPath(); g.moveTo(x - 6, y - h + 2); g.lineTo(x + w * .3, y - h - w * .42); g.lineTo(x + w * .44, y - h - w * .42); g.lineTo(x + w * .16, y - h + 2); g.fill();
          for (let a = 0; a < Math.floor(w / 22); a++) for (let b = 0; b < Math.floor(h / 30); b++) { const wx = x + 9 + a * 22, wy = y - h + 11 + b * 28; g.fillStyle = '#fff6d8'; rr(g, wx - 1.5, wy - 1.5, 13, 16, 4); g.fill(); g.fillStyle = '#5b98a0'; rr(g, wx, wy, 10, 13, 3); g.fill(); g.fillStyle = 'rgba(255,250,220,.7)'; g.fillRect(wx + 1.5, wy + 2, 3, 6); }
        };
        for (const q of [[-230, 540, 56, 70, 1], [-160, 536, 50, 92, 0], [-100, 540, 62, 64, 3], [-28, 536, 48, 100, 5], [30, 542, 60, 70, 2], [96, 540, 46, 90, 4], [152, 546, 56, 58, 0]]) house(q[0], q[1], q[2], q[3], cols[q[4]]);
        for (const q of [[-250, 566, 66, 74, 4], [-176, 566, 58, 56, 2], [-108, 566, 54, 82, 1], [-46, 566, 66, 54, 0], [30, 566, 52, 72, 5], [92, 566, 62, 50, 3], [166, 566, 48, 62, 2], [222, 566, 54, 42, 4]]) house(q[0], q[1], q[2], q[3], cols[q[4]]);
        for (let i = 0; i < 12; i++) { const x = -230 + i * 44 + rnd() * 16, r = 10 + rnd() * 7; g.fillStyle = rad(g, x - 4, 552 - r * .5, 1, x, 556, r, '#a9d99a', '#4a9c84'); ell(g, x, 558, r, r); g.fill(); }
        
        // 灯台
        g.save(); g.translate(1262, 532);
        blob(g, 40, 4, 90, 14, '#1f5e60', .35);
        const tw = (y, k) => lerp(25, 17, y) * k;
        g.fillStyle = lin(g, -26, 0, 26, 0, '#fffdf4', [.45, '#fff1e0'], [1, '#d9a99b']); g.beginPath(); g.moveTo(-26, 0); g.lineTo(-17, -138); g.lineTo(17, -138); g.lineTo(26, 0); g.quadraticCurveTo(0, 8, -26, 0); g.fill();
        for (const a of [.14, .46, .78]) { const y0 = -138 * a, y1 = -138 * (a + .15); g.fillStyle = lin(g, -26, 0, 26, 0, '#ff9c84', [.4, '#ff6f61'], [1, '#bb4348']); g.beginPath(); g.moveTo(-tw(a, 1.04), y0); g.quadraticCurveTo(0, y0 + 7, tw(a, 1.04), y0); g.lineTo(tw(a + .15, 1.04), y1); g.quadraticCurveTo(0, y1 + 6, -tw(a + .15, 1.04), y1); g.fill(); }
        g.fillStyle = lin(g, -26, 0, 26, 0, '#fff', '#c98f86'); rr(g, -25, -146, 50, 10, 4); g.fill();
        g.fillStyle = lin(g, -14, 0, 14, 0, '#dff6f0', '#8fc3c0'); g.fillRect(-13, -174, 26, 28);
        g.fillStyle = lin(g, -20, 0, 20, 0, '#ff9c84', [.4, '#ff6f61'], [1, '#b53f45']); g.beginPath(); g.moveTo(-20, -172); g.quadraticCurveTo(-14, -200, 0, -204); g.quadraticCurveTo(14, -200, 20, -172); g.closePath(); g.fill(); ell(g, 0, -206, 5, 5); g.fill();
        g.fillStyle = '#5b98a0'; rr(g, -6, -26, 13, 24, 6); g.fill(); g.restore();
        // 海の地色
        g.fillStyle = lin(g, 0, HORIZON, 0, 840, '#ffd2b2', [.05, '#c7e4cf'], [.22, '#6fc9bf'], [.6, '#2ba39f'], [1, '#15797f']); g.fillRect(L, HORIZON, BLEED.w, 300);
        g.fillStyle = 'rgba(255,226,198,.55)'; g.fillRect(L, HORIZON, BLEED.w, 5);
        g.fillStyle = lin(g, 0, 558, 0, 572, '#f0cda4', '#a37d6b'); rr(g, L - 20, 559, 566, 12, 5); g.fill(); blob(g, 60, 590, 340, 24, '#2f7f80', .4); blob(g, 1330, 588, 330, 24, '#1f6f72', .45);
        for (let i = 0; i < 40; i++) { const y = 574 + i * 5.5; g.fillStyle = `rgba(255,240,205,${.4 - i * .007})`; ell(g, 230 + (rnd() - .5) * (40 + i * 7), y, 20 + rnd() * 50, 1.6 + i * .05); g.fill(); }
      });
      const strip = (h, c0, c1, k) => api.layer(2140, h, g => {
        const y = x => 12 + Math.sin(x * TAU / 214 * k) * 4 + Math.sin(x * TAU / 107 * k + 1) * 2.4 + Math.sin(x * TAU / 535 + 2) * 3;
        g.fillStyle = lin(g, 0, 4, 0, h, c0, [.35, c1], [1, 'rgba(20,120,126,0)']); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= 2140; x += 8) g.lineTo(x, y(x)); g.lineTo(2140, h); g.fill();
        g.lineCap = 'round';
        for (let i = 0; i < 66; i++) { const x = rnd() * 2080 + 20, l = 14 + rnd() * 44, o = 2 + rnd() * h * .5; g.strokeStyle = `rgba(240,255,240,${.18 + rnd() * .34})`; g.lineWidth = 1.4 + rnd() * 1.8; g.beginPath(); for (let q = 0; q <= 4; q++) g.lineTo(x + l * q / 4, y(x + l * q / 4) + o + Math.sin(q / 4 * Math.PI) * 2.5); g.stroke(); }
      }, 1);
      const sea = [strip(34, 'rgba(226,246,224,.75)', 'rgba(120,205,195,.35)', 3), strip(44, 'rgba(196,240,222,.75)', 'rgba(80,188,180,.4)', 2.5), strip(56, 'rgba(160,230,214,.8)', 'rgba(56,170,166,.45)', 2), strip(70, 'rgba(130,220,206,.85)', 'rgba(38,152,152,.5)', 1.5), strip(84, 'rgba(104,206,196,.9)', 'rgba(26,132,136,.6)', 1)];
      const cloudA = api.layer(300, 160, g => puffy(g, 150, 110, 1, 'rgba(255,255,250,.98)', '#ffd4c0', .95), 1);
      // 桟橋
      const DY = 790, dock = api.layer(BLEED.w, 1084 - DY, g => {
        g.translate(-BLEED.x, -DY); const vx = 640, vy = 420, L = BLEED.x, R = L + BLEED.w;
        g.fillStyle = '#c98c62'; g.fillRect(L, 806, BLEED.w, 290);
        const at = (x, y) => vx + (x - vx) * (y - vy) / (1084 - vy);
        for (let i = -16; i < 18; i++) {
          const x0 = vx + i * 92, x1 = x0 + 92, v = rnd();
          g.beginPath(); g.moveTo(at(x0, 806), 806); g.lineTo(at(x1, 806), 806); g.lineTo(x1, 1084); g.lineTo(x0, 1084); g.closePath();
          g.fillStyle = lin(g, 0, 806, 0, 1084, ['#f6cfa2', '#efc292', '#f3c89a', '#eabb8c'][Math.floor(v * 4)], ['#d99a6b', '#cf8f62', '#d4966a', '#c9885c'][Math.floor(v * 4)]); g.fill(); g.save(); g.clip();
          for (let k = 0; k < 7; k++) { const f = rnd(), a = lerp(x0, x1, f); g.strokeStyle = rnd() < .5 ? 'rgba(150,86,56,.16)' : 'rgba(255,240,205,.2)'; g.lineWidth = 1 + rnd() * 2.4; g.beginPath(); g.moveTo(at(a, 806), 806); g.quadraticCurveTo(at(a, 940) + rnd() * 8 - 4, 940, a, 1084); g.stroke(); }
          if (rnd() < .4) { const y = 860 + rnd() * 190, x = at(x0 + 46, y); g.strokeStyle = 'rgba(140,78,52,.3)'; g.lineWidth = 2; ell(g, x, y, 9, 5); g.stroke(); ell(g, x, y, 4, 2); g.stroke(); }
          g.restore();
          g.strokeStyle = 'rgba(112,58,44,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(at(x1, 806), 806); g.lineTo(x1, 1084); g.stroke();
          g.strokeStyle = 'rgba(255,240,208,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(at(x0, 806) + 1.5, 806); g.lineTo(x0 + 3, 1084); g.stroke();
          for (const y of [834, 1010]) { const x = at(x0 + 46, y); g.fillStyle = 'rgba(110,64,52,.6)'; ell(g, x, y, 3.4, 2.4); g.fill(); g.fillStyle = 'rgba(255,245,220,.6)'; ell(g, x - 1, y - .8, 1.2, .9); g.fill(); }
        }
        g.fillStyle = 'rgba(15,90,96,.35)'; g.fillRect(L, 790, BLEED.w, 8);
        g.fillStyle = lin(g, 0, 794, 0, 822, '#ffe3b8', [.3, '#edbb8a'], [1, '#b9785a']); g.fillRect(L, 795, BLEED.w, 22);
        g.fillStyle = 'rgba(110,56,44,.3)'; g.fillRect(L, 817, BLEED.w, 7);
        for (let x = L + 30; x < R; x += 170) { g.fillStyle = 'rgba(110,60,46,.55)'; g.fillRect(x, 795, 2.5, 22); }
        blob(g, 330, 850, 620, 150, '#fff2c4', .38);
        g.fillStyle = lin(g, 0, 960, 0, 1084, 'rgba(120,50,50,0)', 'rgba(120,50,56,.3)'); g.fillRect(L, 940, BLEED.w, 144);
      });
      const post = api.layer(130, 150, g => { // もやいの杭
        g.translate(45, 128); blob(g, 22, 6, 52, 13, '#6a3a34', .5);
        g.fillStyle = lin(g, -24, 0, 24, 0, '#f3cfa4', [.4, '#c98d63'], [1, '#84503f']); g.beginPath(); g.moveTo(-22, -100); g.lineTo(-24, 4); g.quadraticCurveTo(0, 14, 24, 4); g.lineTo(22, -100); g.fill();
        g.fillStyle = rad(g, -8, -104, 2, 0, -100, 24, '#ffeccb', '#dba676'); ell(g, 0, -100, 22, 8); g.fill();
        for (const y of [-64, -54, -44]) { g.strokeStyle = '#b98a62'; g.lineWidth = 10; g.beginPath(); g.moveTo(-25, y); g.quadraticCurveTo(0, y + 10, 25, y); g.stroke(); g.strokeStyle = '#ffeccb'; g.lineWidth = 6; g.beginPath(); g.moveTo(-25, y - 1.5); g.quadraticCurveTo(0, y + 8, 22, y - 1); g.stroke(); }
      });
      const boat = c => api.layer(120, 130, g => {
        g.translate(60, 104); g.fillStyle = lin(g, -50, 0, 50, 0, '#fffaf0', '#e6b9a6'); g.beginPath(); g.moveTo(-2, -92); g.quadraticCurveTo(-46, -46, -44, -14); g.lineTo(-2, -12); g.fill();
        g.fillStyle = lin(g, 0, 0, 44, 0, c[0], c[1]); g.beginPath(); g.moveTo(5, -84); g.quadraticCurveTo(40, -44, 38, -14); g.lineTo(5, -12); g.fill();
        g.fillStyle = '#a9715a'; g.fillRect(-1.5, -98, 4, 92);
        g.fillStyle = lin(g, 0, -8, 0, 18, c[0], c[1]); g.beginPath(); g.moveTo(-52, -8); g.lineTo(54, -8); g.quadraticCurveTo(44, 16, 24, 17); g.lineTo(-26, 17); g.quadraticCurveTo(-46, 14, -52, -8); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-49, -6, 100, 4);
      });
      const boats = [boat(['#ff9a85', '#e2574f']), boat(['#ffd97a', '#ee9a3c'])];
      // 手前の小物（樽・うきわ・箱）
      const props = api.layer(BLEED.w, 330, g => {
        g.translate(-BLEED.x, -754);
        const barrel = (x, y, s, c) => { g.save(); g.translate(x, y); g.scale(s, s); blob(g, 34, 2, 96, 20, '#5f3030', .45);
          g.fillStyle = lin(g, -58, 0, 58, 0, c[0], [.35, c[1]], [1, c[2]]); g.beginPath(); g.moveTo(-48, -128); g.quadraticCurveTo(-68, -62, -48, 0); g.quadraticCurveTo(0, 18, 48, 0); g.quadraticCurveTo(68, -62, 48, -128); g.closePath(); g.fill();
          g.strokeStyle = 'rgba(80,36,34,.25)'; g.lineWidth = 2.5; for (const k of [-28, -9, 10, 29]) { g.beginPath(); g.moveTo(k * .9, -120); g.quadraticCurveTo(k * 1.3, -60, k * .9, 8); g.stroke(); }
          for (const q of [[-104, 53], [-26, 55]]) { g.strokeStyle = lin(g, -58, 0, 58, 0, '#fff3cd', [.4, '#d9a552'], [1, '#8a5a3a']); g.lineWidth = 11; g.beginPath(); g.moveTo(-q[1], q[0]); g.quadraticCurveTo(0, q[0] + 18, q[1], q[0]); g.stroke(); }
          g.fillStyle = lin(g, -48, 0, 48, 0, '#ffe6bd', '#c98d63'); ell(g, 0, -128, 48, 13); g.fill(); g.fillStyle = 'rgba(120,62,48,.35)'; ell(g, 0, -126, 40, 9); g.fill(); g.restore(); };
        barrel(-60, 1010, 1.35, ['#8fdccf', '#3aa9a4', '#1a6a72']); barrel(66, 1050, 1.0, ['#ffc6ad', '#f0806c', '#a9474a']);
        // 樽の上のひとで
        const ring = (x, y, r, rot) => { g.save(); g.translate(x, y); blob(g, 16, r * .72, r * 1.15, 18, '#5f3030', .4); g.rotate(rot); g.lineWidth = r * .44; g.strokeStyle = '#fff6e6'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.strokeStyle = '#ff6f61'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, r, i * TAU / 4 + .15, i * TAU / 4 + .85); g.stroke(); } g.rotate(-rot); g.lineWidth = r * .12; g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(0, 0, r * 1.06, Math.PI * .95, Math.PI * 1.55); g.stroke(); g.lineWidth = r * .15; g.strokeStyle = 'rgba(140,50,56,.28)'; g.beginPath(); g.arc(0, 0, r * 1.12, -.2, Math.PI * .7); g.stroke(); g.restore(); };
        const crate = (x, y, w, h) => { blob(g, x + w * .62, y + 2, w * .72, 20, '#5f3030', .45); g.fillStyle = lin(g, x, 0, x + w, 0, '#f9d6a6', [.5, '#e0a977'], [1, '#a96b50']); rr(g, x, y - h, w, h, 6); g.fill(); g.fillStyle = 'rgba(110,56,44,.5)'; g.fillRect(x + 12, y - h + 14, w - 24, h - 28); for (let i = 0; i < 3; i++) { const yy = y - h + 12 + i * (h - 20) / 3; g.fillStyle = lin(g, x, 0, x + w, 0, '#ffe0b4', [.5, '#dfa674'], [1, '#b0714f']); rr(g, x + 6, yy, w - 12, (h - 32) / 3, 4); g.fill(); g.fillStyle = 'rgba(255,248,220,.4)'; g.fillRect(x + 8, yy + 2, w - 16, 2.5); } for (const a of [x, x + w - 16]) { g.fillStyle = lin(g, a, 0, a + 16, 0, '#ffe6bd', '#c08a63'); rr(g, a, y - h, 16, h, 4); g.fill(); } };
        // 箱いっぱいのしぼんだ風船
        const heap = [['#66c3fb', 1264, 884, 32], ['#ffd23f', 1302, 874, 33], ['#4c83f7', 1342, 880, 31], ['#a273f5', 1378, 876, 31], ['#ffb52e', 1412, 886, 28], ['#74cf6e', 1322, 894, 28]];
        for (const q of heap) { const c = hex(q[0]); g.fillStyle = rad(g, q[1] - 10, q[2] - 14, 2, q[1], q[2], q[3] * 1.1, '#fffbe8', [.25, q[0]], [1, `rgb(${c.map(v => Math.round(v * .66)).join(',')})`]); g.beginPath(); g.ellipse(q[1], q[2], q[3], q[3] * .78, (q[1] % 5) * .12 - .2, 0, TAU); g.fill(); g.lineCap = 'round'; g.strokeStyle = `rgba(${c.map(v => Math.round(v * .6)).join(',')},.28)`; g.lineWidth = 6; g.beginPath(); g.moveTo(q[1] - 4, q[2] + 14); g.quadraticCurveTo(q[1] + 2, q[2] + 2, q[1] + 14, q[2] - 6); g.stroke(); }
        crate(1240, 990, 200, 104); ring(1206, 984, 44, .4);
        // ロープのとぐろ
        g.save(); g.translate(330, 1030); blob(g, 12, 14, 92, 24, '#5f3030', .4); for (let i = 0; i < 4; i++) { const y = -i * 11, r = 62 - i * 5; g.strokeStyle = '#b98a62'; g.lineWidth = 14; ell(g, 0, y, r, r * .32); g.stroke(); g.strokeStyle = '#ffe9c4'; g.lineWidth = 8; ell(g, -1, y - 2, r, r * .32); g.stroke(); g.strokeStyle = 'rgba(160,104,72,.4)'; g.lineWidth = 2; for (let a = 0; a < 26; a++) { const t = a / 26 * TAU; g.beginPath(); g.moveTo(Math.cos(t) * (r - 5), y - 2 + Math.sin(t) * (r - 5) * .32); g.lineTo(Math.cos(t + .1) * (r + 5), y - 2 + Math.sin(t + .1) * (r + 5) * .32); g.stroke(); } } g.restore();
      });
      // ポンプ（うしろ・前）
      const PB = { x: PX - 160, y: 596, w: 440, h: 350 };
      const pumpBack = api.layer(PB.w, PB.h, g => {
        g.translate(-PB.x, -PB.y); blob(g, PX + 60, 905, 200, 30, '#5f2c30', .55);
        g.fillStyle = lin(g, PX - 56, 0, PX + 56, 0, '#d8f4ec', [.3, '#a7dcd6'], [.75, '#7cc0bf'], [1, '#5ba5a8']); g.fillRect(PX - 54, 626, 108, 256);
        g.fillStyle = 'rgba(30,110,116,.25)'; g.fillRect(PX - 54, 626, 108, 26);
      });
      const pumpFront = api.layer(PB.w, PB.h, g => {
        g.translate(-PB.x, -PB.y);
        const brass = (x, w) => lin(g, x, 0, x + w, 0, '#b77a3a', [.14, '#fff2bf'], [.34, '#f0bd5a'], [.72, '#c98535'], [1, '#875023']);
        const coral = (x, w) => lin(g, x, 0, x + w, 0, '#d9504d', [.16, '#ffc7b4'], [.36, '#ff7a69'], [.74, '#e4524d'], [1, '#a03440']);
        g.fillStyle = 'rgba(255,255,255,.55)'; rr(g, PX - 42, 644, 12, 210, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; rr(g, PX - 24, 650, 5, 190, 3); g.fill();
        g.fillStyle = lin(g, PX + 26, 0, PX + 54, 0, 'rgba(30,104,112,0)', 'rgba(30,104,112,.4)'); g.fillRect(PX + 26, 636, 28, 240);
        g.fillStyle = coral(PX - 64, 128); rr(g, PX - 64, 606, 128, 38, 12); g.fill(); g.fillStyle = brass(PX - 67, 134); rr(g, PX - 67, 636, 134, 12, 6); g.fill();
        g.fillStyle = lin(g, PX - 58, 604, PX + 40, 616, '#ffd9c8', '#e8685c'); ell(g, PX, 608, 58, 10); g.fill(); g.fillStyle = '#8a3a3e'; ell(g, PX, 608, 16, 5); g.fill();
        for (const y of [716, 790]) { g.fillStyle = brass(PX - 58, 116); rr(g, PX - 58, y, 116, 7, 3); g.fill(); }
        g.fillStyle = brass(PX - 67, 134); rr(g, PX - 67, 856, 134, 12, 6); g.fill(); g.fillStyle = coral(PX - 72, 144); g.beginPath(); g.moveTo(PX - 64, 866); g.lineTo(PX + 64, 866); g.quadraticCurveTo(PX + 72, 884, PX + 100, 890); g.lineTo(PX - 100, 890); g.quadraticCurveTo(PX - 72, 884, PX - 64, 866); g.fill();
        g.fillStyle = lin(g, 0, 886, 0, 916, '#ffd2be', [.25, '#f0705f'], [1, '#a5363f']); rr(g, PX - 122, 887, 244, 27, 12); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; rr(g, PX - 112, 890, 200, 4, 2); g.fill();
        for (const x of [PX - 98, PX + 98]) { g.fillStyle = rad(g, x - 3, 897, 1, x, 900, 9, '#fff6d2', '#c98535'); ell(g, x, 900, 8, 6); g.fill(); }
        // 出口の管
        g.fillStyle = lin(g, 0, 852, 0, 882, '#fff2bf', [.4, '#eab552'], [1, '#8f5626']); rr(g, PX - 92, 852, 34, 28, 6); g.fill(); rr(g, PX - 98, 848, 13, 36, 5); g.fill();
      });
      // かご
      const basketBack = api.layer(160, 60, g => { g.translate(80, 24); g.fillStyle = lin(g, 0, -16, 0, 18, '#8a5238', '#c18a56'); ell(g, 0, 0, 66, 17); g.fill(); g.strokeStyle = '#d9a566'; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, 66, 17, 0, Math.PI, TAU); g.stroke(); });
      const basketFront = api.layer(170, 130, g => {
        g.translate(85, 24); g.beginPath(); g.moveTo(-68, 0); g.quadraticCurveTo(0, 36, 68, 0); g.quadraticCurveTo(66, 50, 54, 74); g.quadraticCurveTo(0, 92, -54, 74); g.quadraticCurveTo(-66, 50, -68, 0); g.closePath();
        g.save(); g.clip(); g.fillStyle = lin(g, -68, 0, 68, 0, '#ffe2a4', [.35, '#e8b066'], [1, '#a8683d']); g.fillRect(-80, -20, 160, 130);
        for (let r = 0; r < 7; r++) for (let i = -7; i < 8; i++) { const x = i * 19 + (r % 2) * 9.5, y = 10 + r * 12.5 + 16 * (1 - (x / 68) ** 2) * .9 - 6, k = 1 - r * .03; g.fillStyle = lin(g, 0, y - 6, 0, y + 7, `rgba(255,240,190,${x < 10 ? .75 : .4})`, 'rgba(150,84,46,.5)'); rr(g, x * k - 9, y - 5.5, 18, 11, 5.5); g.fill(); }
        g.fillStyle = lin(g, 0, 40, 0, 90, 'rgba(120,56,40,0)', 'rgba(120,56,40,.4)'); g.fillRect(-80, 30, 160, 70); g.restore();
        g.lineCap = 'round'; g.strokeStyle = '#a8683d'; g.lineWidth = 13; g.beginPath(); g.ellipse(0, 1.5, 66, 17, 0, 0, Math.PI); g.stroke(); g.strokeStyle = '#f0c07a'; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 0, 66, 17, 0, 0, Math.PI); g.stroke(); g.strokeStyle = 'rgba(255,248,214,.85)'; g.lineWidth = 3; g.setLineDash([9, 7]); g.beginPath(); g.ellipse(0, -2, 66, 17, 0, .1, Math.PI); g.stroke(); g.setLineDash([]);
      });
      // 風船台と真ちゅうのうで
      const stand = api.layer(320, 260, g => {
        g.translate(-520, -690); blob(g, 726, 916, 80, 17, '#5f3030', .5);
        g.fillStyle = lin(g, 686, 0, 716, 0, '#fff0cf', [.4, '#dba676'], [1, '#93583f']); rr(g, 688, 742, 26, 168, 7); g.fill();
        g.fillStyle = lin(g, 0, 896, 0, 922, '#ffe6bd', '#a8674c'); rr(g, 656, 900, 92, 19, 8); g.fill();
        g.strokeStyle = '#8f5626'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(700, 752); g.quadraticCurveTo(640, 742, 566, 744); g.stroke(); g.strokeStyle = '#eab552'; g.lineWidth = 8; g.beginPath(); g.moveTo(700, 750); g.quadraticCurveTo(640, 740, 566, 742); g.stroke();
      });
      const softs = {}, soft = col => softs[col] || (softs[col] = api.layer(64, 64, g => { const c = hex(col).join(','); g.fillStyle = rad(g, 32, 32, 2, 32, 32, 32, `rgba(${c},.95)`, [.45, `rgba(${c},.75)`], [1, `rgba(${c},0)`]); g.fillRect(0, 0, 64, 64); }, 1));
      soft('#ffffff'); for (const s of SHAPES) soft(s.trail || s.pal[1]); soft('#6a3434');
      const rays = api.layer(BLEED.w, BLEED.h, g => { g.translate(214 + 240, 236 + 60); for (let i = 0; i < 13; i++) { const a = -.25 + i * .15, w = .025 + (i * 37 % 10) * .004; g.fillStyle = rad(g, 0, 0, 40, 0, 0, 880, 'rgba(255,248,214,.55)', 'rgba(255,240,200,0)'); g.beginPath(); g.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); g.lineTo(Math.cos(a - w) * 900, Math.sin(a - w) * 900); g.lineTo(Math.cos(a + w) * 900, Math.sin(a + w) * 900); g.fill(); } }, .5);

      /* ================= 風船の面: 圧力のかかった膜を格子で解き、法線で光らせる ================= */
      const hf = new Float32Array(GW * GH), cov = new Float32Array(GW * GH), spans = new Int16Array(GH * 3 * 12), SUB = 4; let nSpan = 0;
      const fsx = new Float32Array(GW * GH), fsy = new Float32Array(GW * GH), foc = new Float32Array(GW * GH);
      const rowX = Array.from({ length: GH * SUB }, () => []);
      const img = { a: null, b: null };
      const LN = 160, luts = {}, spec = new Float32Array(LN * LN);
      const nrm = v => { const l = Math.hypot(...v); return v.map(q => q / l); };
      const LD = nrm([-.52, -.68, .52]), HV = nrm([LD[0], LD[1], LD[2] + 1]), BK = nrm([.52, .58, .63]);
      for (let j = 0; j < LN; j++) for (let i = 0; i < LN; i++) { let x = i / (LN - 1) * 2 - 1, y = j / (LN - 1) * 2 - 1, m = x * x + y * y; if (m > 1) { const l = Math.sqrt(m); x /= l; y /= l; m = 1; } const z = Math.sqrt(1 - m), d = Math.max(0, x * HV[0] + y * HV[1] + z * HV[2]), e = Math.max(0, x * BK[0] + y * BK[1] + z * BK[2]); spec[j * LN + i] = 62 * Math.pow(d, 11) + 44 * Math.pow(e, 26); }
      const shine = Float32Array.from({ length: 2049 }, (_, i) => 185 * smooth((Math.pow(i / 2048, 160) - .05) / .85));
      const lutOf = pal => luts[pal.join()] || (luts[pal.join()] = (() => {
        const o = new Float32Array(LN * LN * 3), D = hex(pal[0]), M = hex(pal[1]), T = hex(pal[2]);
        for (let j = 0; j < LN; j++) for (let i = 0; i < LN; i++) {
          let x = i / (LN - 1) * 2 - 1, y = j / (LN - 1) * 2 - 1, m = x * x + y * y; if (m > 1) { const l = Math.sqrt(m); x /= l; y /= l; m = 1; } const z = Math.sqrt(1 - m);
          const d = clamp((x * LD[0] + y * LD[1] + z * LD[2]) * .5 + .5, 0, 1), f = Math.pow(1 - z, 2.4), dn = Math.max(0, y) * f, up = Math.max(0, -y) * f;
          for (let c = 0; c < 3; c++) { let v = d < .62 ? lerp(D[c] * .8, M[c], smooth(d / .62)) : lerp(M[c], T[c], Math.pow((d - .62) / .38, 1.5) * .82); v = lerp(v, [255, 196, 160][c], dn * .5); v = lerp(v, [255, 246, 226][c], up * .42); o[(j * LN + i) * 3 + c] = v; }
        }
        return o;
      })());

      const sampleShape = S => { // 点をなめらかにつなぎ、等間隔に並べ直す
        const p = S.pts, n = p.length, a = [];
        for (let i = 0; i < n; i++) { const A = p[(i + n - 1) % n], B = p[i], C = p[(i + 1) % n], D = p[(i + 2) % n]; for (let k = 0; k < 14; k++) { const t = k / 14, t2 = t * t, t3 = t2 * t; a.push([0, 1].map(c => .5 * (2 * B[c] + (C[c] - A[c]) * t + (2 * A[c] - 5 * B[c] + 4 * C[c] - D[c]) * t2 + (3 * B[c] - A[c] - 3 * C[c] + D[c]) * t3))); } }
        let len = 0; const d = [0]; for (let i = 1; i <= a.length; i++) { const u = a[i % a.length], v = a[i - 1]; len += Math.hypot(u[0] - v[0], u[1] - v[1]); d.push(len); }
        const out = []; let j = 0; for (let i = 0; i < N; i++) { const s = len * i / N; while (d[j + 1] < s) j++; const f = (s - d[j]) / (d[j + 1] - d[j] || 1), u = a[j], v = a[(j + 1) % a.length]; out.push([lerp(u[0], v[0], f), lerp(u[1], v[1], f)]); } return out;
      };
      const outlines = SHAPES.map(sampleShape);
      const softened = outlines.map((o, k) => { // しぼんだ時の、角のとれたやわらかい形
        let a = o.map(q => q.slice()); for (let it = 0; it < (SHAPES[k].soft || 26); it++) a = a.map((q, i) => { const l = a[(i + N - 1) % N], r = a[(i + 1) % N]; return [q[0] * .5 + (l[0] + r[0]) * .25, q[1] * .5 + (l[1] + r[1]) * .25]; });
        return a.map((q, i) => { const k = smooth(Math.min(i, N - i) / 9); return [lerp(o[i][0], q[0], k), lerp(o[i][1], q[1], k)]; });
      });
      const pool = [];
      const mkBalloon = k => {
        const S = SHAPES[k], pts = outlines[k].slice(), idx = {}; const put = q => { pts.push(q); return pts.length - 1; };
        // 顔は1つのまとまりとして動かす（目や口の間隔が、しぼんでもくずれない）
        const fc = [0, 1].map(c => S.eyes.concat(S.smile && !S.look ? [S.smile] : S.cheeks).reduce((a, q, _, l) => a + q[c] / l.length, 0)); idx.face = put(fc); idx.fc = fc;
        // 大きくやわらかい折り目。顔の上は通さない
        const o = outlines[k], H0 = Math.max(...o.map(q => q[1])), feat = S.eyes.concat(S.smile ? [S.smile] : [], S.cheeks);
        const row = y => { const xs = []; for (let j = 0; j < N; j++) { const a = o[j], b = o[(j + 1) % N]; if ((a[1] <= y) !== (b[1] <= y)) xs.push(lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1]))); } xs.sort((a, b) => a - b); let best = null; for (let j = 0; j + 1 < xs.length; j += 2) if (!best || xs[j + 1] - xs[j] > best[1] - best[0]) best = [xs[j], xs[j + 1]]; return best && best[1] - best[0] > 130 ? best : null; };
        idx.folds = [[[.4, .07], [.29, .11], [.2, .2], [.17, .34], [.22, .46]], [[.58, .09], [.67, .11], [.78, .19], [.85, .31]], [[.95, .42], [.82, .47], [.68, .46], [.56, .41]], [[.08, .66], [.2, .7], [.34, .69], [.46, .64]]].map(l => { const out = []; for (const q of l) { const y = q[1] * H0, w = row(y); if (!w) break; const x = lerp(w[0], w[1], q[0]); if (feat.some(e => Math.hypot(e[0] - x, e[1] - y) < 62)) break; out.push([x, y]); } return out; }).filter(l => l.length > 2).map(l => l.map(put));
        const curve = p => { const o = []; for (let i = 0; i < p.length - 1; i++) for (let q = 0; q < 3; q++) o.push([lerp(p[i][0], p[i + 1][0], q / 3), lerp(p[i][1], p[i + 1][1], q / 3)]); o.push(p[p.length - 1]); return o; };
        idx.patch = (S.patch || []).map(p => p.map(put)); idx.lines = (S.lines || []).map(l => ({ w: l.w, i: curve(l.p).map(put) }));
        const M = pts.length, mr = Math.max(...outlines[k].map(q => Math.hypot(q[0], q[1])));
        const cv = pool.pop() || { a: api.canvas(GW, GH), b: api.canvas(GW, GH) };
        const b = { k, S, M, idx, cv, rx: Float32Array.from(pts, q => q[0]), ry: Float32Array.from(pts, q => q[1]), u: Float32Array.from(pts, q => clamp(Math.hypot(q[0], q[1]) / mr, 0, 1)), ex: new Float32Array(M), ey: new Float32Array(M),
          tx: new Float32Array(M), ty: new Float32Array(M), dx: new Float32Array(M), dy: new Float32Array(M), vx: new Float32Array(M), vy: new Float32Array(M), x: new Float32Array(M), y: new Float32Array(M),
          fill: 0, fv: 0, fvv: 0, p: 0, B: -1.75, bv: 0, sw: 0, sv: 0, pulses: [], top: 200, wake: 0, dirty: true, path: null, first: true };
        b.chord = []; // 顔や模様は、同じ高さの輪郭の左右のあいだに置く（しぼんでも外へ出ない）
        for (let i = N; i < M; i++) { const px = b.rx[i], py = b.ry[i]; let l = null, r = null; for (let j = 0; j < N; j++) { const k = (j + 1) % N, y0 = b.ry[j], y1 = b.ry[k]; if ((y0 <= py) === (y1 <= py)) continue; const f = (py - y0) / (y1 - y0), x = lerp(b.rx[j], b.rx[k], f); if (x <= px && (!l || x > l.x)) l = { x, j, k, f }; if (x > px && (!r || x < r.x)) r = { x, j, k, f }; } b.chord[i] = l && r ? { l, r, f: (px - l.x) / (r.x - l.x) } : null; }
        for (let i = 0; i < M; i++) { b.ex[i] = i < N ? softened[k][i][0] - b.rx[i] : 0; b.ey[i] = i < N ? softened[k][i][1] - b.ry[i] : 0; }
        b.tip = 0; for (let i = 1; i < N; i++) if (b.ry[i] > b.ry[b.tip]) b.tip = i;
        return b;
      };
      const free = b => { if (b.cv) { pool.push(b.cv); b.cv = null; } };
      const qOf = (p, u) => { const x = clamp(clamp(p, 0, 1) * 1.45 - u * .45, 0, 1); return x * (1.45 - .45 * x); };
      const dyn = (b, dt, wind) => {
        b.fvv += ((b.fill - b.fv) * 120 - b.fvv * 9) * dt; b.fv += b.fvv * dt; b.p = b.fv > 1 ? b.fv : Math.pow(Math.max(0, b.fv), .74); // 見た目は、はじめの一押しほど大きくふくらむ
        const Bt = -1.75 * (1 - smooth(b.p / .62)) + wind * .1 * (1 - b.fv * .7);
        b.bv += ((Bt - b.B) * 46 - b.bv * 6) * dt; b.B += b.bv * dt;
        b.sv += (-b.sw * (8 + 26 * b.fv) - b.sv * 2.6 + wind * (.35 + .6 * b.fv)) * dt; b.sw += b.sv * dt;
        for (const q of b.pulses) q.r += 820 * dt; while (b.pulses.length && b.pulses[0].r > 620) b.pulses.shift();
        const p = b.p, over = p > 1 ? 1 + (p - 1) * .8 : lerp(.72, 1, Math.pow(clamp(p, 0, 1), .7)), kk = b.B / 230; let top = 60;
        for (let i = 0; i < b.M; i++) {
          const q = qOf(p, b.u[i]), e = (1 - q) * (1 - q), x = (b.rx[i] + b.ex[i] * e) * lerp(.5, 1, q) * over, y = (b.ry[i] + b.ey[i] * e) * lerp(.55, 1, q) * over;
          let X = x, Y = y; if (Math.abs(kk) > 1e-5) { const a = kk * y; X = (1 - Math.cos(a)) / kk + x * Math.cos(a); Y = Math.sin(a) / kk - x * Math.sin(a); }
          Y = -Y; if (b.first) { b.tx[i] = X; b.ty[i] = Y; }
          b.dx[i] -= (X - b.tx[i]) * .5; b.dy[i] -= (Y - b.ty[i]) * .5; b.tx[i] = X; b.ty[i] = Y; if (-Y > top) top = -Y;
        }
        b.first = false; b.top = top; b.over = over;
        for (let i = 0; i < b.M; i++) {
          const ch = i >= N && b.chord[i]; if (ch) { const { l, r, f } = ch; b.x[i] = lerp(lerp(b.x[l.j], b.x[l.k], l.f), lerp(b.x[r.j], b.x[r.k], r.f), f); b.y[i] = lerp(lerp(b.y[l.j], b.y[l.k], l.f), lerp(b.y[r.j], b.y[r.k], r.f), f); continue; }
          let ax = -b.dx[i] * 170 - b.vx[i] * 7.5, ay = -b.dy[i] * 170 - b.vy[i] * 7.5;
          if (i < N) { const a = i ? i - 1 : N - 1, c = i < N - 1 ? i + 1 : 0; ax += (b.dx[a] + b.dx[c] - 2 * b.dx[i]) * 260; ay += (b.dy[a] + b.dy[c] - 2 * b.dy[i]) * 260; }
          for (const q of b.pulses) { const ex = b.tx[i] - q.x, ey = b.ty[i] - q.y, d = Math.hypot(ex, ey) + 20, w = 1 - Math.abs(d - q.r) / 90; if (w > 0) { const f = q.a * w / d * (q.fall ? Math.max(0, 1 - d / q.fall) : 1); ax += ex * f; ay += ey * f; } }
          b.vx[i] += ax * dt; b.vy[i] += ay * dt; b.dx[i] = clamp(b.dx[i] + b.vx[i] * dt, -60, 60); b.dy[i] = clamp(b.dy[i] + b.vy[i] * dt, -60, 60);
          b.x[i] = b.tx[i] + b.dx[i]; b.y[i] = b.ty[i] + b.dy[i];
        }
        b.path = null;
      };
      const solve = (b, iters) => { // ∇²h = -4（半径Rの円なら h=R²-r²、√h が半球になる）
        for (const r of rowX) r.length = 0;
        for (let i = 0; i < N; i++) { const j = (i + 1) % N; let x0 = b.x[i], y0 = b.y[i], x1 = b.x[j], y1 = b.y[j]; if (y0 === y1) continue; if (y0 > y1) { let t = x0; x0 = x1; x1 = t; t = y0; y0 = y1; y1 = t; } const a = Math.max(SUB, Math.ceil((y0 - Y0) / CELL * SUB - .5)), e = Math.min((GH - 1) * SUB - 1, Math.ceil((y1 - Y0) / CELL * SUB - .5) - 1), m = (x1 - x0) / (y1 - y0); for (let r = a; r <= e; r++) rowX[r].push((x0 + (Y0 + (r + .5) * CELL / SUB - y0) * m - X0) / CELL); }
        cov.fill(0); nSpan = 0; const sh = 1 / SUB;
        for (let r = SUB; r < (GH - 1) * SUB; r++) { const c = rowX[r]; if (c.length < 2) continue; c.sort((p, q) => p - q); const o = Math.floor(r / SUB) * GW; for (let i = 0; i + 1 < c.length; i += 2) { const xa = clamp(c[i], 1, GW - 2), xb = clamp(c[i + 1], 1, GW - 2), a = Math.floor(xa), e = Math.floor(xb); if (a === e) { cov[o + a] += (xb - xa) * sh; continue; } cov[o + a] += (a + 1 - xa) * sh; for (let x = a + 1; x < e; x++) cov[o + x] += sh; cov[o + e] += (xb - e) * sh; } }
        for (let r = 1; r < GH - 1; r++) { const o = r * GW; let a = -1; for (let i = 1; i < GW; i++) { const on = cov[o + i] > .001; if (!on) hf[o + i] = 0; if (on && a < 0) a = i; if (!on && a >= 0) { if (nSpan < GH * 12 - 1) { spans[nSpan * 3] = r; spans[nSpan * 3 + 1] = a; spans[nSpan * 3 + 2] = i - 1; nSpan++; } a = -1; } } }
        const om = 1.9, om4 = om / 4;
        for (let it = 0; it < iters; it++) {
          if (it & 1) for (let s = nSpan - 1; s >= 0; s--) { const o = spans[s * 3] * GW; let i = o + spans[s * 3 + 2], c = hf[i], q = hf[i + 1]; for (const e = o + spans[s * 3 + 1]; i >= e; i--) { const l = hf[i - 1]; q = (c * (1 - om) + (l + q + hf[i - GW] + hf[i + GW] + 4) * om4) * cov[i]; hf[i] = q; c = l; } }
          else for (let s = 0; s < nSpan; s++) { const o = spans[s * 3] * GW; let i = o + spans[s * 3 + 1], c = hf[i], q = hf[i - 1]; for (const e = o + spans[s * 3 + 2]; i <= e; i++) { const l = hf[i + 1]; q = (c * (1 - om) + (q + l + hf[i - GW] + hf[i + GW] + 4) * om4) * cov[i]; hf[i] = q; c = l; } }
        }
        for (let s = 0; s < nSpan; s++) { const o = spans[s * 3] * GW; for (let i = o + spans[s * 3 + 1], e = o + spans[s * 3 + 2]; i <= e; i++) if (!(hf[i] > 0)) hf[i] = 0; }
        b.dirty = true;
      };
      const foldField = (b, amt) => {
        fsx.fill(0); fsy.fill(0); foc.fill(0); const sg = 17 * (.55 + .45 * b.p), R = sg * 2.2, n = 8, A = 1.15 * amt / sg;
        for (const l of b.idx.folds) {
          const P = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
          for (let k = 0; k <= n; k++) { const u = k / n * (l.length - 1), i = Math.min(l.length - 2, Math.floor(u)), t = u - i, a = l[Math.max(0, i - 1)], c = l[i], d = l[i + 1], e = l[Math.min(l.length - 1, i + 2)], cr = v => .5 * (2 * v[c] + (v[d] - v[a]) * t + (2 * v[a] - 5 * v[c] + 4 * v[d] - v[e]) * t * t + (3 * v[c] - v[a] - 3 * v[d] + v[e]) * t * t * t), x = cr(b.x), y = cr(b.y); P.push(x, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
          const i0 = Math.max(1, Math.floor((x0 - R - X0) / CELL)), i1 = Math.min(GW - 2, Math.ceil((x1 + R - X0) / CELL)), j0 = Math.max(1, Math.floor((y0 - R - Y0) / CELL)), j1 = Math.min(GH - 2, Math.ceil((y1 + R - Y0) / CELL));
          for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
            const o = j * GW + i; if (cov[o] <= 0) continue; const x = X0 + (i + .5) * CELL, y = Y0 + (j + .5) * CELL; let bd = R * R, bx = 0, by = 0, bs = -1;
            for (let k = 0; k < n; k++) { const ax = P[k * 2], ay = P[k * 2 + 1], ux = P[k * 2 + 2] - ax, uy = P[k * 2 + 3] - ay, t = clamp(((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy + 1e-6), 0, 1), dx = x - ax - ux * t, dy = y - ay - uy * t, d = dx * dx + dy * dy; if (d < bd) { bd = d; bx = dx; by = dy; bs = (k + t) / n; } }
            if (bs < 0) continue; const w = Math.exp(-bd / (sg * sg)) * Math.sin(Math.PI * (.06 + .88 * bs)); fsx[o] -= bx * A * w; fsy[o] -= by * A * w; foc[o] += w;
          }
        }
      };
      const shade = b => {
        b.dirty = false; b.shOver = b.over; const ga = b.cv.a.getContext('2d'), gb = b.cv.b.getContext('2d'), two = b.idx.patch.length > 0;
        if (!img.a) { img.a = ga.createImageData(GW, GH); img.b = gb.createImageData(GW, GH); }
        const A = img.a.data, B = img.b.data, la = lutOf(b.S.pal), lb = b.S.pal2 ? lutOf(b.S.pal2) : la;
        const p = clamp(b.p, 0, 1), f = lerp(.6, .94, smooth(p)), gl = lerp(.42, 1, p * p), slack = smooth((1 - p) * 1.35), fold = slack > .01; if (fold) foldField(b, slack);
        for (let j = 0; j < GH; j++) {
                    for (let i = 0; i < GW; i++) {
            const n = j * GW + i, o = n * 4; const hh = hf[n], gx = i && i < GW - 1 ? hf[n + 1] - hf[n - 1] : 0, gy = j && j < GH - 1 ? hf[n + GW] - hf[n - GW] : 0;
            if (hh <= 0 && gx === 0 && gy === 0) { A[o + 3] = 0; B[o + 3] = 0; continue; }
            const k = f / (4 * Math.sqrt(hh) + 6), sx = -gx * k + (fold ? fsx[n] : 0), sy = -gy * k + (fold ? fsy[n] : 0), v = 1 / Math.sqrt(1 + sx * sx + sy * sy);
            const l = ((sy * v * .5 + .5) * 159.49 | 0) * LN + ((sx * v * .5 + .5) * 159.49 | 0), m = l * 3, s = (spec[l] + shine[Math.max(0, (sx * HV[0] + sy * HV[1] + HV[2]) * v) * 2048 | 0]) * gl - (fold ? foc[n] * slack * 6 : 0);
            A[o] = la[m] + s; A[o + 1] = la[m + 1] + s; A[o + 2] = la[m + 2] + s; A[o + 3] = 255;
            if (two) { B[o] = lb[m] + s; B[o + 1] = lb[m + 1] + s; B[o + 2] = lb[m + 2] + s; B[o + 3] = 255; }
          }
        }
        ga.putImageData(img.a, 0, 0); if (two) gb.putImageData(img.b, 0, 0);
      };
      const loop = (P, b, ids) => { const n = ids ? ids.length : N, at = i => ids ? ids[(i + n) % n] : (i + n) % n; let a = at(-1), c = at(0); P.moveTo((b.x[a] + b.x[c]) / 2, (b.y[a] + b.y[c]) / 2); for (let i = 0; i < n; i++) { const p = at(i), q = at(i + 1); P.quadraticCurveTo(b.x[p], b.y[p], (b.x[p] + b.x[q]) / 2, (b.y[p] + b.y[q]) / 2); } P.closePath(); };
      const paths = b => {
        if (b.path) return; b.path = new Path2D(); loop(b.path, b, null); b.patches = b.idx.patch.map(q => { const P = new Path2D(); loop(P, b, q); return P; });
      };
      const drawBalloon = (g, b, o) => { // 口が原点
        paths(b); if (b.dirty) shade(b);
        const S = b.S, p = clamp(b.p, 0, 1), ko = b.over / b.shOver, R = { x: X0 * ko, y: Y0 * ko, w: GW * CELL * ko, h: GH * CELL * ko };
        // 口もと
        g.fillStyle = lin(g, -16, 0, 16, 0, S.pal[2], [.4, S.pal[1]], [1, S.pal[0]]); g.beginPath(); const pin = o.pin || 0, nk = lerp(12, 5, pin); g.moveTo(-15, -9); g.quadraticCurveTo(-nk, 0, -nk, 6); g.quadraticCurveTo(-nk - 1, 13, -15, 21); g.quadraticCurveTo(0, 25, 15, 21); g.quadraticCurveTo(nk + 1, 13, nk, 6); g.quadraticCurveTo(nk, 0, 15, -9); g.closePath(); g.fill();
        g.fillStyle = S.pal[1]; g.fill(b.path); g.save(); g.clip(b.path); g.drawImage(b.cv.a, R.x, R.y, R.w, R.h);
        for (const q of b.patches) { g.save(); g.clip(q); g.drawImage(b.cv.b, R.x, R.y, R.w, R.h); g.restore(); }
        if (!o.far && b.idx.lines.length) {
          g.lineCap = g.lineJoin = 'round';
          g.strokeStyle = S.pal[0]; g.globalAlpha = .3 * smooth(p * 1.6 - .3); for (const l of b.idx.lines) { g.lineWidth = l.w * (.5 + .5 * p); g.beginPath(); l.i.forEach((k, j) => j ? g.lineTo(b.x[k], b.y[k]) : g.moveTo(b.x[k], b.y[k])); g.stroke(); }
        }
        g.globalAlpha = 1; g.restore();
        g.lineWidth = 2; g.strokeStyle = S.pal[0]; g.globalAlpha = .3; g.stroke(b.path); g.globalAlpha = 1;
        // 顔: しぼんでいる間はねむり、ふくらむと目がさめる
        const lk = S.look || 0, wake = o.wake === undefined ? 1 : o.wake, fq = qOf(p, b.u[b.idx.face]), fz = lerp(.56, 1, fq) * b.over, up = clamp((wake - .6) * 9, 0, 1), F = b.idx.fc;
        g.save(); g.translate(b.x[b.idx.face], b.y[b.idx.face]); g.rotate(b.B * clamp(b.u[b.idx.face] * .55, 0, .5) * (1 - fq)); g.scale(fz, fz); g.lineCap = 'round';
        const at = q => [q[0] - F[0], F[1] - q[1]];
        for (const c of S.cheeks) { const q = at(c); g.fillStyle = 'rgba(255,140,160,.58)'; ell(g, q[0], q[1], 18, 11.5); g.fill(); }
        for (const e of S.eyes) {
          const [x, y] = at(e), z = e[2] * 1.1, open = up * (o.blink ? 0 : 1); g.fillStyle = g.strokeStyle = '#3b3552';
          if (o.joy > .5 && wake > .9) { g.lineWidth = 6; g.beginPath(); g.arc(x, y + z * .4, z, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
          else if (open < .2) { g.lineWidth = 5.6; g.beginPath(); g.arc(x, y - z * .5, z, Math.PI * .16, Math.PI * .84); g.stroke(); }
          else { ell(g, x, y, z * .92, z * 1.18 * open); g.fill(); if (open > .5) { g.fillStyle = '#fff'; ell(g, x - z * .3, y - z * .42, z * .36, z * .36); g.fill(); ell(g, x + z * .3, y + z * .36, z * .17, z * .17); g.fill(); } }
        }
        if (S.nose) { const q = at(S.nose); g.fillStyle = '#f78fa4'; ell(g, q[0], q[1], 11, 8); g.fill(); }
        if (S.smile) { // しぼんで眠っている間は口をかかない（閉じた目と見まちがえないように）
          const q = at(S.smile), w = S.smile[2] * lerp(.55, 1, up), al = lk ? up : Math.max(up, smooth((fq - .32) / .25)); g.save(); g.translate(q[0], q[1]); g.rotate(S.smile[3]); g.globalAlpha = al; g.strokeStyle = '#3b3552'; g.lineWidth = 4.8;
          if (o.joy > .5 && !lk) { g.fillStyle = '#e0607a'; g.beginPath(); g.moveTo(-w, -3); g.quadraticCurveTo(0, w * 1.7, w, -3); g.closePath(); g.fill(); } else { g.beginPath(); g.moveTo(-w, -w * .1); g.quadraticCurveTo(0, w * .7, w, -w * .1); g.stroke(); } g.restore(); }
        g.restore();
        if (pin > .02) { // 結び目のリボン
          const z = pin * (1 + Math.sin(pin * Math.PI) * .7); g.save(); g.translate(0, 6); g.scale(z, z); const rc = S.name === 'fish' ? ['#d98a16', '#ffc531', '#fff2a6'] : ['#c9403f', '#ff6f61', '#ffd2c4'];
          for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.fillStyle = lin(g, 0, -16, 0, 18, rc[2], [.45, rc[1]], [1, rc[0]]); g.beginPath(); g.moveTo(3, 2); g.quadraticCurveTo(14, 20, 30, 40); g.lineTo(18, 38); g.lineTo(12, 46); g.quadraticCurveTo(4, 24, 0, 4); g.fill(); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(16, -26, 44, -22, 42, -2); g.bezierCurveTo(42, 18, 16, 16, 0, 2); g.fill(); g.fillStyle = rc[0]; g.globalAlpha = .45; ell(g, 24, -2, 9, 5, .1); g.fill(); g.globalAlpha = 1; g.restore(); }
          g.fillStyle = rad(g, -3, -4, 1, 0, 0, 11, rc[2], rc[1]); ell(g, 0, 0, 10, 9); g.fill(); g.restore();
        }
      };

      /* ================= 動物・かもめ ================= */
      const animal = (g, k, o) => { // 首もとが原点（かごのふち）
        const A = ANIMALS[k], c = A.c, lx = clamp(o.lx || 0, -1, 1), ly = clamp(o.ly || 0, -1, 1), j = o.joy || 0;
        g.save(); g.translate(0, 6 + (o.dy || 0)); g.rotate(o.rot || 0); g.scale(1 + (o.sq || 0), 1 - (o.sq || 0));
        const fur = () => rad(g, -14, -58, 4, 0, -40, 52, c[0], [.5, c[1]], c[2]);
        g.fillStyle = lin(g, -30, 0, 30, 0, c[1], c[2]); ell(g, 0, 4, 33, 22); g.fill();
        g.fillStyle = A.earC || lin(g, -40, -80, 40, -60, c[1], c[2]);
        for (const d of [-1, 1]) {
          if (A.ear === 'round') { ell(g, d * 29, -72, 14, 14); g.fill(); g.save(); g.fillStyle = A.inn; ell(g, d * 29, -71, 7.5, 7.5); g.fill(); g.restore(); }
          if (A.ear === 'big') { ell(g, d * 40, -56, 21, 20); g.fill(); g.save(); g.fillStyle = A.inn; ell(g, d * 40, -55, 12, 12); g.fill(); g.restore(); }
          if (A.ear === 'point') { g.beginPath(); g.moveTo(d * 10, -72); g.quadraticCurveTo(d * 32, -98, d * 40, -92); g.quadraticCurveTo(d * 46, -72, d * 38, -50); g.fill(); g.save(); g.fillStyle = A.inn; g.beginPath(); g.moveTo(d * 20, -72); g.quadraticCurveTo(d * 32, -88, d * 36, -84); g.quadraticCurveTo(d * 39, -70, d * 35, -58); g.fill(); g.restore(); }
          if (A.ear === 'fold') { g.beginPath(); g.moveTo(d * 12, -76); g.quadraticCurveTo(d * 34, -92, d * 42, -84); g.quadraticCurveTo(d * 42, -62, d * 28, -58); g.fill(); }
          if (A.ear === 'frog') { ell(g, d * 21, -72, 16, 16); g.fill(); }
        }
        g.fillStyle = fur(); g.beginPath(); g.moveTo(0, -80); g.bezierCurveTo(30, -80, 45, -58, 44, -38); g.bezierCurveTo(43, -12, 22, 0, 0, 0); g.bezierCurveTo(-22, 0, -43, -12, -44, -38); g.bezierCurveTo(-45, -58, -30, -80, 0, -80); g.fill();
        const ex = lx * 6, ey = ly * 5, fr = A.ear === 'frog', eY = (fr ? -73 : -44) + ey, eX = fr ? 21 : 17;
        if (A.patch) { g.fillStyle = A.patch; for (const d of [-1, 1]) { ell(g, d * 18 + ex * .6, -43 + ey * .6, 10, 13, d * .4); g.fill(); } }
        if (A.muz) { g.fillStyle = A.muz; ell(g, ex, -24 + ey, 19, 14); g.fill(); }
        g.fillStyle = 'rgba(246,104,100,.4)'; for (const d of [-1, 1]) { ell(g, d * 30 + ex * .5, -28 + ey * .5, 8, 5.5); g.fill(); }
        const dk = A.patch ? '#fff' : '#3f2f38';
        for (const d of [-1, 1]) { const x = d * eX + ex * (fr ? .5 : 1); if (fr) { g.fillStyle = '#fffbe8'; ell(g, x, eY, 11, 11); g.fill(); } g.fillStyle = g.strokeStyle = fr ? '#3f2f38' : dk; g.lineWidth = 3.6; g.lineCap = 'round'; if (o.blink) { g.beginPath(); g.moveTo(x - 5, eY); g.lineTo(x + 5, eY); g.stroke(); } else if (j > .5) { g.beginPath(); g.arc(x, eY + 3, 6, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else { ell(g, x, eY, 4.8, 6); g.fill(); g.fillStyle = A.patch ? '#3f2f38' : '#fff'; ell(g, x - 1.4, eY - 2, 1.8, 1.8); g.fill(); } }
        if (A.snout) { g.fillStyle = A.snout; ell(g, ex, -27 + ey, 14, 10); g.fill(); g.fillStyle = '#c65f70'; for (const d of [-1, 1]) { ell(g, ex + d * 5, -27 + ey, 2.4, 3.6); g.fill(); } }
        else if (!fr) { g.fillStyle = A.nose || '#6b4038'; ell(g, ex, -31 + ey, A.nose ? 7 : 6, A.nose ? 10 : 4.4); g.fill(); }
        g.strokeStyle = '#6b4038'; g.lineWidth = 3; g.fillStyle = '#c4485a'; const my = (A.snout ? -14 : -23) + ey, mw = fr ? 16 : 8; g.beginPath(); g.moveTo(ex - mw, my); g.quadraticCurveTo(ex, my + 8 + j * 12, ex + mw, my); if (j > .4) { g.closePath(); g.fill(); } else g.stroke();
        for (const d of [-1, 1]) { g.save(); g.translate(d * (32 + 8 * j), -6 - 4 * j); g.rotate(d * lerp(.2, -2.45 + Math.sin(o.t * 14 + d) * .28, smooth(j * 1.4))); g.fillStyle = lin(g, 0, 0, 0, 34, A.earC || c[1], A.earC || c[2]); rr(g, -8, -4, 16, 32, 8); g.fill(); g.restore(); }
        g.restore();
      };
      const gullDraw = (g, x, y, s, dir, flap, perch, blink, lx) => {
        g.save(); g.translate(x, y); g.scale(s * dir, s); // 左向きが基本
        const w = perch ? 0 : flap;
        if (!perch) { g.fillStyle = lin(g, 0, -40, 0, 20, '#d5dfe4', '#9fb2be'); g.beginPath(); g.moveTo(2, -20); g.quadraticCurveTo(24, -28 - w * 46, 66, -14 - w * 66); g.quadraticCurveTo(42, -8 - w * 18, 30, -10); g.fill(); }
        else { g.fillStyle = '#f0954a'; g.fillRect(-7, -6, 3.4, 10); g.fillRect(4, -6, 3.4, 10); }
        g.fillStyle = '#6f8593'; g.beginPath(); g.moveTo(28, -24); g.lineTo(60, -26); g.lineTo(56, -16); g.lineTo(28, -12); g.fill();
        g.fillStyle = rad(g, -14, -36, 2, 0, -22, 42, '#ffffff', [.6, '#fbf5ee'], '#cfd3d6'); g.beginPath(); g.moveTo(-18, -34); g.quadraticCurveTo(4, -38, 38, -20); g.quadraticCurveTo(16, 2, -8, -2); g.quadraticCurveTo(-30, -10, -32, -30); g.fill(); ell(g, -24, -42, 16, 15.5); g.fill();
        g.fillStyle = lin(g, 0, -4, 0, 5, '#ffc15e', '#ee8440'); g.beginPath(); g.moveTo(-36, -46); g.quadraticCurveTo(-54, -44, -60, -36); g.quadraticCurveTo(-50, -35, -36, -37); g.fill();
        g.fillStyle = '#3f2f38'; if (blink) g.fillRect(-33, -46, 7, 2.6); else { ell(g, -29 + (lx || 0) * 2, -46, 3.1, 3.8); g.fill(); } g.fillStyle = 'rgba(246,104,100,.35)'; ell(g, -22, -38, 5, 3.4); g.fill();
        if (perch) { g.fillStyle = lin(g, 0, -34, 0, -4, '#c4d2da', '#8fa5b3'); g.beginPath(); g.moveTo(-10, -30); g.quadraticCurveTo(20, -36, 48, -14); g.quadraticCurveTo(12, 0, -8, -12); g.closePath(); g.fill(); }
        else { g.fillStyle = lin(g, 0, -90, 0, 0, '#eef4f5', '#a9bcc8'); g.beginPath(); g.moveTo(-14, -28); g.quadraticCurveTo(-2, -36 - w * 52, 34, -34 - w * 78); g.quadraticCurveTo(28, -22 - w * 20, 20, -14); g.closePath(); g.fill(); }
        g.restore();
      };

      /* ================= 状態 ================= */
      const HOSE = (() => { const c = [[968, 866], [936, 872], [890, 908], [816, 932], [744, 914], [708, 866], [701, 806], [690, 754], [650, 734], [604, 742], [572, 740], [560, 718], [560, 709]], out = []; for (let i = 0; i < c.length - 1; i++) { const A = c[Math.max(0, i - 1)], B = c[i], C = c[i + 1], D = c[Math.min(c.length - 1, i + 2)]; for (let k = 0; k < 8; k++) { const t = k / 8; out.push([0, 1].map(q => .5 * (2 * B[q] + (C[q] - A[q]) * t + (2 * A[q] - 5 * B[q] + 4 * C[q] - D[q]) * t * t + (3 * B[q] - A[q] - 3 * C[q] + D[q]) * t * t * t))); } } out.push(c[c.length - 1]); { const d = [0]; for (let i = 1; i < out.length; i++) d.push(d[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1])); const n = 72, L = d[d.length - 1], q = []; let j = 0; for (let i = 0; i <= n; i++) { const s = L * i / n; while (j < d.length - 2 && d[j + 1] < s) j++; const f = (s - d[j]) / (d[j + 1] - d[j]); q.push([lerp(out[j][0], out[j + 1][0], f), lerp(out[j][1], out[j + 1][1], f)]); } out.splice(0, out.length, ...q); } let s = 0; return out.map((p, i) => { if (i) s += Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]); const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: p[0], y: p[1], s, nx: -(b[1] - a[1]) / l, ny: (b[0] - a[0]) / l }; }); })();
      const HL = HOSE[HOSE.length - 1].s;
      const PERCH = { x: 1288, y: 752 };
      const SLOTS = [[232, 338], [886, 218], [1196, 262]], FAR = [[322, 452], [852, 470], [392, 402], [806, 408], [884, 336]];
      let t = 0, wind = 0, count = 0, joy = 0, hop = 0, hopV = 0, glow = 0, lamp = 0, seen = 0;
      // 取っ手
      let hy = TOP, hv = 0, tgt = TOP, off = 0, held = false, rel = 0, push = 0, sq = 0, sqv = 0, grab = 0, acc = 0, puffN = 0, peak = 0, drawn = 0, tapT = 0, moved = 0, autoT = 0, flex = 0, noz = 0, nozV = 0, gauge = 0;
      let fx = 0, fy = 0;
      const parcels = [];                                    // ホースの中の空気
      let mode = 'fill', mt = 0, vig = 0, lastK = -1, bag = [], cb = null;   // 今の風船
      const nextShape = () => { if (!bag.length) { bag = SHAPES.map((_, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[bag.length - 1] === lastK) bag.unshift(bag.pop()); } return lastK = bag.pop(); };
      let abag = [0, 3, 2, 1, 5, 4]; const nextAnimal = () => { const a = abag.shift(); abag.splice(3 + Math.floor(rnd() * 3), 0, a); return a; };
      const mkBasket = (x) => ({ an: nextAnimal(), x, y: 0, vy: 0, rot: 0, rv: 0, joy: 0, sq: 0, hopT: -1 });
      let bk = mkBasket(NX);
      cb = mkBalloon(0); bag = [2, 1, 5, 3, 6, 4, 7].reverse(); lastK = 0; cb.fill = cb.fv = .06;
      const flyers = []; let ring = null, ringWait = 0;
      const gull = { x: PERCH.x, y: PERCH.y, dir: 1, st: 'perch', t: 0, flap: 0, hop: 0, s: 1.15 };
      const parts = [], rings = [], birds = [];
      const puff = (x, y, o = {}) => { if (parts.length < (o.c ? 230 : 280)) parts.push({ x, y, vx: o.vx || 0, vy: o.vy || 0, r: o.r || 12, gr: o.gr === undefined ? 26 : o.gr, t: 0, d: o.d || .8, c: o.c || '#ffffff', a: o.a || .8, g: o.g || 0 }); };
      const glints = Array.from({ length: 34 }, () => { const y = 580 + rnd() * 200; return [BLEED.x + rnd() * BLEED.w, y, 6 + (y - 570) * .06 + rnd() * 8, rnd() * 6.3, .8 + rnd() * 1.4]; });
      const dots = Array.from({ length: 16 }, () => [rnd() * 2 - 1, rnd(), 3 + rnd() * 4, rnd() * 6.3]);
      const clouds = [{ x: 420, y: 128, s: 1.05, v: 5 }, { x: 1010, y: 84, s: .8, v: 7 }, { x: 1330, y: 170, s: 1.25, v: 4 }, { x: -90, y: 190, s: .9, v: 6 }];
      for (let i = 0; i < 80; i++) { dyn(cb, 1 / 60, 0); } solve(cb, 160);
      const air = sfx.hold({ type: 'noise', kind: 'bandpass', q: 1.2, f: 600, vol: 0 }), waves = sfx.hold({ type: 'noise', kind: 'lowpass', q: .5, f: 420, vol: 0 });

      const emit = v => { if (parcels.length > 46) return; const last = parcels[parcels.length - 1]; parcels.push({ s: Math.min(4, last ? last.s - 40 : 4), v, p: peak }); };
      const arrive = q => {
        nozV += 130 * Math.min(1, q.v * 5);
        if (mode === 'fill') {
          const was = cb.fill; cb.fill = Math.min(1.12, cb.fill + q.v / STROKES); vig = lerp(vig, q.p, .16);
          cb.pulses.push({ x: 0, y: 20, r: 20, a: 5200 * (.5 + q.p) * Math.min(1.15, q.v * 4 + .15) }); if (cb.pulses.length > 14) cb.pulses.shift();
          cb.sv += (rnd() - .5) * (.4 + q.p) * .8; cb.bv += .9 * (1 - cb.fv); bk.vy -= 26 + 70 * q.p * cb.fill; bk.rv += (rnd() - .5) * .6 * q.p;
          if (Math.floor(was * 11) !== Math.floor(cb.fill * 11)) { const n = Math.floor(cb.fill * 11); sfx.tone({ f: note(n), to: note(n) * 1.1, dur: .24, vol: .15, attack: .02 }); sfx.tone({ f: note(n) * 2, dur: .16, vol: .04, attack: .03 }); hopV = Math.max(hopV, 120 + q.p * 100); }
          if (cb.fill >= 1) { mode = 'tie'; mt = 0; sfx.tone({ f: 520, to: 1180, dur: .16, vol: .12, delay: .24 }); sfx.tone({ f: note(10), dur: .3, type: 'triangle', vol: .1, delay: .42 }); }
        } else if (mode === 'wait') { // 風船のない口からは、ぽふっと雲が出る
          puff(NX + range(-6, 6), NY - 10, { vy: -190 - 160 * q.p, vx: range(-26, 26), r: 14 + q.v * 40, gr: 34, d: 1.3, a: .9 }); sfx.noise({ f: 700, to: 300, dur: .14, vol: .06, kind: 'lowpass' });
          for (const f of flyers) if (f.mode === 'rise') { f.lift = Math.min(1.6, (f.lift || 0) + q.v * .5); f.sv += range(-1, 1); }
        } else if (mode === 'tie') cb.pulses.push({ x: 0, y: 20, r: 20, a: 3600 });
      };
      const launch = () => {
        cb.fill = 1.06; cb.pulses.length = 0; const f = { live: true, b: cb, bk, x: NX, y: NY, s: 1, rot: cb.sw, sw: 0, sv: 0, vx: 0, vy: 0, mode: 'rise', t: 0, vig: clamp(vig * 1.25, 0, 1), ph: rnd() * 6, slot: 0, joy: 3, pin: 1, lift: 0, bob: 0, bobv: 0, dirn: rnd() < .5 ? -1 : 1 };
        const used = flyers.filter(q => q.mode === 'rise' || q.mode === 'drift').map(q => q.slot); f.slot = [0, 1, 2].find(i => !used.includes(i)); if (f.slot === undefined) f.slot = Math.floor(rnd() * 3);
        flyers.push(f); bk.y = 0; bk.vy = 0; count++; joy = 3; glow = 1; hopV = 420; nozV = 420; lamp = 1;
        mode = 'wait'; mt = 0; bk = null; cb = null; vig = 0; gull.st = 'away'; gull.t = 0; seen = 0;
        api.spark(NX, NY - 190);
        for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; puff(NX + Math.cos(a) * 60, FLOOR - 4 + Math.sin(a) * 12, { vx: Math.cos(a) * range(120, 260), vy: Math.sin(a) * 30 - 30, r: 14, gr: 40, d: .9, c: '#ffffff', a: .75 }); }
        for (let i = 0; i < 9; i++) birds.push({ x: range(280, 940), y: range(640, 760), vx: range(-70, 70), vy: -range(170, 300), ph: rnd() * 6, s: range(.5, .95), t: -i * .07 });
        for (let i = 0; i < 6; i++) sfx.tone({ f: note([5, 7, 8, 10, 12, 15][i]), dur: .5, type: 'triangle', vol: .12, delay: i * .085 }); sfx.noise({ f: 500, to: 2600, dur: .9, vol: .06, attack: .2 });
      };
      const startRing = () => { const m = flyers.filter(f => f.mode === 'drift').slice(0, 3); ring = { t: 0, a: 0, m }; const cx = 640; m.sort((p, q) => p.x - q.x); m.forEach((f, i) => { f.mode = 'ring'; f.t = 0; f.ph0 = [Math.PI, Math.PI * 5 / 3, Math.PI * 7 / 3][i]; f.joy = 10; }); joy = 8; glow = 1; lamp = 1; api.spark(cx, 260); [0, 2, 4, 5, 7, 9, 10, 12, 10, 12, 14, 15].forEach((n, i) => sfx.tone({ f: note(n + 3), dur: .55, type: 'triangle', vol: .1, delay: i * .15 })); };

      const upFlyers = dt => {
        for (let i = flyers.length - 1; i >= 0; i--) {
          const f = flyers[i]; f.t += dt; f.joy = Math.max(0, f.joy - dt); let px = f.x, py = f.y, tx, ty, ts, rate = 2.4;
          if (f.live) { f.b.sw *= .9; dyn(f.b, dt, 0); solve(f.b, 5); if (f.t > .88) { f.live = false; shade(f.b); } } // 上がり始めだけ揺れを解き、落ち着いた形で固める
          if (f.mode === 'rise') {
            const T = 4.2 - 1.2 * f.vig, u = clamp(f.t / T, 0, 1), e = Math.pow(u, 1.75) * (1 - u) + smooth(u) * u, S = SLOTS[f.slot], R = Math.sin(Math.PI * Math.min(1, e * 1.05)) * 120 * smooth((f.vig - .35) / .5), an = f.t * 5.2 * f.dirn;
            f.x = lerp(NX, S[0], e) + Math.sin(f.t * 2.1) * 30 * Math.sin(Math.PI * u) + Math.sin(an) * R; f.y = lerp(NY, S[1], e) - (1 - Math.cos(an)) * R * .5 - f.lift * 26 * Math.sin(Math.PI * u); f.s = lerp(1, .42, smooth(e));
            if (u >= 1) { f.mode = 'drift'; f.t = 0; }
          } else {
            if (f.mode === 'drift') { const S = SLOTS[f.slot]; tx = S[0] + Math.sin(t * .37 + f.ph) * 26; ty = S[1] + Math.sin(t * .8 + f.ph * 2) * 10; ts = .42; }
            else if (f.mode === 'ring') { const a = f.ph0 + ring.a; tx = 645 + Math.cos(a) * 450; ty = 308 + Math.sin(a) * 104; ts = .37 + Math.sin(a) * .13; rate = Math.min(6, 1.6 + ring.t * 2); f.dep = Math.sin(a); }
            else if (f.mode === 'far') { const S = FAR[f.slot]; tx = S[0] + Math.sin(t * .2 + f.ph) * 20; ty = S[1] + Math.sin(t * .6 + f.ph) * 5; ts = .125; rate = .9; }
            else { tx = f.x + 60; ty = -260; ts = .1; rate = .35; if (f.t > 9) { free(f.b); flyers.splice(i, 1); continue; } }
            const k = 1 - Math.exp(-rate * dt); f.x = lerp(f.x, tx, k); f.y = lerp(f.y, ty, k); f.s = lerp(f.s, ts, k);
          }
          const vx = (f.x - px) / dt, vy = (f.y - py) / dt, ax = clamp((vx - f.vx) / dt, -1500, 1500); f.vx = vx; f.vy = vy;
          f.rot = lerp(f.rot, clamp(vx / 1100, -.3, .3) + Math.sin(t * 1.1 + f.ph) * .035 + f.bob * .3, 1 - Math.exp(-6 * dt));
          f.bobv += (-f.bob * 90 - f.bobv * 4) * dt; f.bob += f.bobv * dt;
          f.sv += (-f.sw * 22 - f.sv * 1.7 - ax * .006 + wind * .3) * dt; f.sw = clamp(f.sw + f.sv * dt, -.7, .7);
          if (f.mode === 'ring' && Math.floor((t - dt) * 30) !== Math.floor(t * 30) && ring.t < 9) puff(f.x, f.y - 60 * f.s, { r: 12 + 18 * f.s, gr: 10, d: 2.3, c: f.b.S.trail || f.b.S.pal[1], a: .55, vy: 6 });
          if (f.b.S.name === 'whale' && (f.mode === 'rise' && f.t < 2.2 || f.mode === 'ring') && Math.floor(t * 24) % 2 === 0 && Math.floor((t - dt) * 24) !== Math.floor(t * 24)) puff(f.x - 90 * f.s, f.y - 326 * f.s, { vx: range(-70, 70) * f.s, vy: -260 * f.s, r: 9 * f.s + 3, gr: 5, d: .8, c: '#ffffff', a: .95, g: 460 * f.s });
        }
        if (ring) { ring.t += dt; ring.a += dt * 1.55 * smooth(ring.t / 1.2); if (ring.t > 9.2) { const used = flyers.filter(f => f.mode === 'far'); for (const f of ring.m) { let s = [0, 1, 2, 3, 4].find(i => !flyers.some(q => q.mode === 'far' && q.slot === i)); if (s === undefined) { const o = used.shift(); o.mode = 'gone'; o.t = 0; s = o.slot; } f.mode = 'far'; f.slot = s; f.t = 0; f.joy = 0; } ring = null; ringWait = 0; } }
        else if (flyers.filter(f => f.mode === 'drift').length >= 3) { ringWait += dt; if (ringWait > .5) startRing(); }
      };
      const bez = (a, b, c, d, u) => { const v = 1 - u; return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]); };
      const holdEnd = () => cb ? [NX + cb.x[cb.tip] + 58 * gull.s, NY + cb.y[cb.tip] + 38 * gull.s] : [NX + 68, NY - 110]; // くちばしの先が風船のてっぺん
      const upGull = dt => {
        gull.t += dt; const px = gull.x; let p = null; gull.hop *= Math.exp(-5 * dt);
        if (gull.st === 'away') { const u = clamp(gull.t / .95, 0, 1); p = bez([PERCH.x, PERCH.y], [1340, 640], [1480, 420], [1640, 180], u * u * .4 + u * .6); if (u >= 1) { gull.st = 'bring'; gull.t = 0; } }
        else if (gull.st === 'bring') { const u = clamp(gull.t / 1.35, 0, 1); const e = holdEnd(); p = bez([1640, 330], [1250, 520], [900, 380], e, smooth(u)); gull.ex = e[0]; gull.ey = e[1]; }
        else if (gull.st === 'back') { const u = clamp(gull.t / 1.8, 0, 1); p = bez([gull.ex, gull.ey], [gull.ex - 190, gull.ey - 210], [860, 180], [PERCH.x, PERCH.y], smooth(u)); if (u >= 1) { gull.st = 'perch'; gull.t = 0; } }
        if (p) { gull.x = p[0]; gull.y = p[1]; if (Math.abs(gull.x - px) > .4) gull.dir = gull.x < px ? 1 : -1; } else { gull.x = PERCH.x; gull.y = PERCH.y; gull.dir = 1; }
        gull.flap = Math.sin(t * (gull.st === 'away' ? 19 : 14));
      };

      return {
        update(dt) {
          t += dt; mt += dt; joy = Math.max(0, joy - dt); glow = Math.max(0, glow - dt * .32); lamp = Math.max(0, lamp - dt * .5); grab = lerp(grab, held ? 1 : 0, .2); tapT += dt; seen += dt;
          wind = Math.sin(t * .7) * .55 + Math.sin(t * 1.63 + 1) * .35 + Math.sin(t * 2.9 + 2) * .15;
          /* ポンプ */
          const y0 = hy;
          if (autoT > 0) { autoT -= dt; tgt = Math.min(BOT, tgt + 520 * dt); }
          if (held || rel > 0 || autoT > 0) { rel -= dt; const k = .52 - .14 * (cb ? clamp(cb.fill, 0, 1) : 0); hy += clamp((tgt - hy) * k, -70, 70); hv = (hy - y0) / dt; }
          else { hv += (-(hy - TOP) * 52 - hv * 10.5) * dt; hv = Math.max(hv, -900); hy += hv * dt; if (hy < TOP) { hy = TOP; if (hv < -60) { sqv += 1.2; sfx.tone({ f: 196, to: 220, dur: .08, vol: .06 }); } hv = 0; } }
          const d = hy - y0, sp = d / dt; push = lerp(push, clamp(sp / 1500, -1, 1), .35); flex = lerp(flex, clamp(sp / 1300, -1, 1) * 15 + (held ? 5 : 0), .28);
          if (d > .05) { acc += d / (BOT - TOP); peak = Math.max(peak * .97, clamp(sp / 2000, 0, 1)); for (let q; acc >= (q = puffN ? .27 : .1);) { emit(q); acc -= q; puffN++; sfx.tone({ f: 150 + peak * 60, to: 240 + peak * 90, dur: .07, vol: .05 }); } if (hy > BOT - 5 && y0 <= BOT - 5) { sqv += 3.4 * (.4 + peak); hopV = Math.max(hopV, 60 + 130 * peak); sfx.tone({ f: 147, to: 98, dur: .13, vol: .09 + .1 * peak }); for (const s of [-1, 1]) puff(PX + s * 116, 906, { vx: s * 120, vy: -20, r: 8, gr: 26, d: .5, a: .5 }); } }
          else { if (acc > .02) emit(acc); acc = 0; if (d < -.05) puffN = 0; if (d > -.05) peak *= .96; }
          air.set({ f: sp > 0 ? 520 + 700 * Math.abs(push) : 900 + 500 * Math.abs(push), vol: Math.abs(push) > .03 ? (sp > 0 ? .085 : .04) * Math.min(1, Math.abs(push) * 2) : 0 });
          waves.set({ vol: .018 + .01 * Math.sin(t * .8), f: 380 + 90 * Math.sin(t * .8 + .5) });
          sqv += (-sq * 260 - sqv * 13) * dt; sq += sqv * dt;
          for (let i = 0; i < parcels.length; i++) { const q = parcels[i], cap = i ? parcels[i - 1].s - 36 : 1e9; q.s = Math.min(cap, q.s + (900 + 700 * q.p) * dt); }
          while (parcels.length && parcels[0].s >= HL) arrive(parcels.shift());
          nozV += (-noz * 190 - nozV * 11) * dt; noz += nozV * dt;
          gauge = lerp(gauge, cb ? clamp(cb.fv, 0, 1.05) : 0, .12);
          /* 風船 */
          if (mode === 'fill') { dyn(cb, dt, wind); solve(cb, cb.pulses.length ? 6 : 2); cb.wake = lerp(cb.wake, clamp(cb.fill * 1.6, 0, 1), .05); }
          else if (mode === 'tie') { if (cb.pin === undefined) cb.pin = 0; cb.fill = 1 + .07 * smooth(mt / .3); dyn(cb, dt, wind); solve(cb, 10); cb.wake = 1; cb.pin = smooth((mt - .22) / .2); if (mt > .6) launch(); }
          else {
            if (!bk && mt > .5) { bk = mkBasket(-190); bk.hopT = 0; }
            if (!cb && gull.st === 'bring' && gull.t < .2) { cb = mkBalloon(nextShape()); cb.fill = cb.fv = 0; cb.B = 0; }
            if (cb) { dyn(cb, dt, wind); cb.B *= .8; cb.bv = 0; cb.sw *= .9; solve(cb, 7); cb.rot = (Math.sin(t * 5) * .1 + .16) * (1 - smooth((gull.t - .85) / .45)); if (gull.st === 'bring' && gull.t >= 1.35) { gull.st = 'back'; gull.t = 0; mode = 'fill'; mt = 0; cb.rot = 0; cb.sw = 0; cb.fill = .05; cb.pulses.push({ x: 0, y: 20, r: 20, a: 5000 }); nozV += 160; sfx.tone({ f: note(2), to: note(5), dur: .16, vol: .12 }); puff(NX, NY, { r: 10, gr: 50, d: .5, a: .6 }); } }
          }
          if (bk) {
            if (bk.hopT >= 0) { const o = bk.hopT; bk.hopT += dt; const u = clamp(bk.hopT / 1.7, 0, 1), n = 5; bk.x = lerp(-190, NX, u); bk.y = -Math.abs(Math.sin(u * Math.PI * n)) * 58 * (1 - u * .45); bk.rot = Math.cos(u * Math.PI * n * 2) * .07; if (Math.floor(u * n) !== Math.floor(clamp(o / 1.7, 0, 1) * n)) { sfx.tone({ f: note(Math.floor(u * n)), dur: .1, vol: .07 }); puff(bk.x, FLOOR, { r: 8, gr: 30, d: .4, a: .5 }); bk.sq = .1; } if (u >= 1) { bk.hopT = -1; bk.y = 0; } }
            else { const lift = cb && mode !== 'wait' ? smooth((cb.fv - .72) / .28) * 13 : 0; bk.vy += (-(bk.y + lift) * 150 - bk.vy * 8) * dt; bk.y += bk.vy * dt; if (bk.y > 0) { bk.y = 0; bk.vy *= -.3; } bk.rv += (-bk.rot * 120 - bk.rv * 6 + (lift ? wind * 1.6 : 0)) * dt; bk.rot += bk.rv * dt; }
            bk.sq *= .9; bk.joy = Math.max(0, bk.joy - dt); if (mode === 'tie') bk.joy = 1;
          }
          upFlyers(dt); upGull(dt);
          hopV -= 1500 * dt; hop += hopV * dt; if (hop < 0) { hop = 0; hopV = joy > .4 ? 330 : Math.max(0, -hopV * .2 - 20); }
          for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; q.vy += q.g * dt; q.vx *= .985; if (!q.g) q.vy *= .975; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > q.d) parts.splice(i, 1); }
          for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > rings[i].d) rings.splice(i, 1);
          for (let i = birds.length - 1; i >= 0; i--) { const q = birds[i]; q.t += dt; if (q.t < 0) continue; q.x += q.vx * dt; q.y += q.vy * dt; q.vy -= 40 * dt; q.s *= 1 - .1 * dt; if (q.y < -120) birds.splice(i, 1); }
          for (const c of clouds) { c.x += c.v * dt; if (c.x > BLEED.x + BLEED.w + 180) c.x = BLEED.x - 180; }
        },
        draw(g) {
          g.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
          // 灯台の光
          { const a = t * .55, c = Math.cos(a), al = (.16 + lamp * .4) * (.4 + .6 * Math.abs(c)); g.save(); g.translate(1262, 372); g.fillStyle = lin(g, 0, 0, c * 430, 0, `rgba(255,246,200,${al})`, 'rgba(255,246,200,0)'); g.beginPath(); g.moveTo(0, -5); g.lineTo(c * 430, -44); g.lineTo(c * 430, 40); g.lineTo(0, 5); g.fill(); const k = 16 + 10 * Math.max(0, Math.sin(a)) + lamp * 16; g.globalAlpha = .9; g.drawImage(soft('#ffffff'), -k, -k, k * 2, k * 2); g.restore(); }
          for (const c of clouds) g.drawImage(cloudA, c.x - 150 * c.s, c.y - 100 * c.s + Math.sin(t * .3 + c.v) * 4, 300 * c.s, 160 * c.s);
          g.globalAlpha = .22 + .06 * Math.sin(t * .5) + glow * .6; g.drawImage(rays, BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.globalAlpha = 1;
          for (const f of flyers) if (f.mode === 'far' || f.mode === 'gone') flyer(g, f);
          // 海と舟
          for (let i = 0; i < sea.length; i++) {
            const h = [34, 44, 56, 70, 84][i], y = [568, 592, 626, 668, 722][i] + Math.sin(t * (.9 - i * .06) + i * 1.3) * (2 + i * 1.3), x = -390 + Math.sin(t * .22 + i * 1.9) * (26 + i * 16);
            if (i === 1) boatAt(g, 0, 388 + Math.sin(t * .11) * 40, y + 6, .62, 1);
            if (i === 3) boatAt(g, 1, 862 + Math.sin(t * .09 + 2) * 36, y + 10, .95, 2.2);
            g.drawImage(sea[i], x, y, 2140, h);
          }
          for (const q of glints) { const a = Math.sin(t * q[4] * 1.6 + q[3]); if (a <= .1) continue; g.fillStyle = `rgba(255,252,226,${a * .8})`; ell(g, q[0] + Math.sin(t * .4 + q[3]) * 14, q[1], q[2] * a, 1.7); g.fill(); }
          for (const q of rings) if (q.w) { const u = q.t / q.d; g.strokeStyle = `rgba(240,255,246,${(1 - u) * .85})`; g.lineWidth = 3.5 * (1 - u) + .6; for (const k of [1, .55]) { ell(g, q.x, q.y, (14 + 74 * smooth(u)) * k, (5 + 22 * smooth(u)) * k); g.stroke(); } }
          const back = flyers.filter(f => (f.mode === 'ring' || f.mode === 'drift' || (f.mode === 'rise' && f.s < .8))).sort((a, b) => a.s - b.s);
          for (const q of parts) if (q.c !== '#ffffff') part(g, q);
          for (const f of back) flyer(g, f);
          for (const q of birds) if (q.t >= 0) bird(g, q);
          // 桟橋
          g.drawImage(dock, BLEED.x, DY, BLEED.w, 1084 - DY);
          for (const x of [-140, 318, PERCH.x + 4]) g.drawImage(post, x - 45, 724, 130, 150);
          rope(g, -140, 318); rope(g, 318, PERCH.x + 4);
          if (gull.st === 'perch') gullDraw(g, gull.x, gull.y - gull.hop * 26, gull.s, 1, gull.flap, gull.hop < .1, t % 4.3 < .12, held ? 1 : 0);
          g.drawImage(props, BLEED.x, 754, BLEED.w, 330);
          g.drawImage(stand, 520, 690, 320, 260);
          dial(g);
          drawHose(g);
          // かごと動物
          const shF = cb ? clamp(cb.fv, 0, 1) : 0; if (shF > .1) { g.globalAlpha = .2 * shF; const w = 150 + 130 * shF; g.drawImage(soft('#6a3434'), NX + 50 - w, FLOOR + 6 - w * .13, w * 2, w * .26 + 10); g.globalAlpha = 1; }
          const lkx = held ? 1 : cb && mode === 'fill' ? -.3 : .1, bl = t % 3.9 < .13;
          if (bk) {
            g.globalAlpha = .42 * (1 + bk.y / 160); g.drawImage(soft('#6a3434'), bk.x - 84, FLOOR - 17, 186, 36); g.globalAlpha = 1;
            const hung = cb && mode !== 'wait' && bk.hopT < 0; if (hung) ropes(g, 0);
            g.save(); g.translate(bk.x, FLOOR + bk.y); g.rotate(bk.rot); g.scale(1 + bk.sq, 1 - bk.sq); g.translate(0, -(FLOOR - NY - RIM)); basket(g, bk.an, { lx: bk.hopT >= 0 ? .8 : lkx, ly: -.7 * (cb ? .4 + cb.fv * .6 : 1), joy: bk.joy > 0 || bk.hopT >= 0 ? 1 : 0, blink: bl, dy: -Math.abs(bk.vy) * .05, sq: clamp(bk.vy * .0012, -.1, .1), t }); g.restore();
            if (hung) ropes(g, 1);
          }
          // 口金
          { const y = NY + 14 + noz * .12; g.fillStyle = lin(g, NX - 16, 0, NX + 16, 0, '#b77a3a', [.2, '#fff2bf'], [.5, '#eab552'], [1, '#875023']); rr(g, NX - 11, y - 12, 22, 34, 5); g.fill(); rr(g, NX - 17, y + 8, 34, 11, 5); g.fill(); }
          if (cb) { g.save(); if (mode === 'wait') { const cs = lerp(.8, 1, smooth((gull.t - .8) / .5)); g.translate(gull.x - 58 * gull.s, gull.y - 38 * gull.s); g.rotate(cb.rot); g.scale(cs, cs); g.translate(-cb.x[cb.tip], -cb.y[cb.tip]); } else { g.translate(NX, NY + noz * .06 - (cb.pin || 0) * 10); g.rotate(cb.sw); } const nk = mode === 'fill' ? 1 - clamp(cb.fv, 0, 1) * .02 : 1; g.scale(nk, nk); drawBalloon(g, cb, { wake: cb.wake, blink: t % 4.7 < .14, joy: mode === 'tie' ? 1 : 0, pin: cb.pin || 0 }); g.restore(); }
          if (gull.st !== 'perch') gullDraw(g, gull.x, gull.y, gull.s, gull.dir, gull.flap, false, false, 0);
          // ころん
          { const lx = held ? 1 : clamp((NX - 196) / 300, -1, 1), ly = joy > 0 && mode === 'wait' ? -1 : held ? clamp((hy - 700) / 300, -1, 1) : -.35; g.globalAlpha = .4; g.drawImage(soft('#6a3434'), 196 - 62 + hop * .1, 893, 150 - hop * .2, 28); g.globalAlpha = 1; const s = 1.3, k = held ? clamp((hy - TOP) / (BOT - TOP), 0, 1) * .05 : 0; g.save(); g.translate(196, 908 - hop * .5); g.scale(1 + k, 1 - k); api.buddy(g, { x: 0, y: 0, s, lookX: lx, lookY: ly, joy: joy > 0 ? 1 : hop > 14 ? .45 : 0, blink: t % 3.3 < .13, tilt: Math.sin(t * 1.3) * .025 }); g.restore(); }
          drawPump(g);
          for (const f of flyers) if (f.mode === 'rise' && f.s >= .8) flyer(g, f);
          for (const q of parts) if (q.c === '#ffffff') part(g, q);
          for (const q of rings) if (!q.w) { const u = q.t / q.d; g.strokeStyle = `rgba(255,253,238,${(1 - u) * .9})`; g.lineWidth = 6 * (1 - u) + 1; ell(g, q.x, q.y, 14 + 52 * smooth(u), 14 + 52 * smooth(u)); g.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .4, r = 26 + 56 * smooth(u); g.fillStyle = `rgba(255,253,238,${(1 - u) * .9})`; ell(g, q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, 5 * (1 - u) + 1, 5 * (1 - u) + 1); g.fill(); } }
        },
        down(p) {
          fx = p.x; fy = p.y; tapT = 0; moved = 0;
          if (Math.abs(p.x - PX) < 200 && p.y > 250 && p.y < 935) { held = true; autoT = 0; rel = 0; tgt = clamp(hy, TOP, BOT); off = p.y - tgt; tgt = Math.min(BOT, tgt + 16); off -= 16; sqv += .9; rings.push({ x: PX, y: hy, t: 0, d: .4 }); sfx.tone({ f: 330, to: 392, dur: .1, vol: .09, type: 'triangle' }); return; }
          // 的の外でも、触った所で小さなことが起きる
          for (const f of flyers) { const s = f.s; if (Math.hypot(p.x - f.x, p.y - (f.y - 80 * s)) < Math.max(62, 230 * s) && f.mode !== 'gone') { f.bobv += 9 * (p.x < f.x ? 1 : -1); f.sv += 3; f.joy = 1.6; rings.push({ x: p.x, y: p.y, t: 0, d: .45 }); sfx.tone({ f: note(7 + f.b.k % 5), to: note(9 + f.b.k % 5), dur: .22, vol: .13 }); return; } }
          if (cb && mode !== 'wait' && Math.hypot(p.x - NX, p.y - (NY - cb.top * .5)) < 110 + cb.top * .42) { const x = p.x - NX, y = p.y - NY; cb.pulses.push({ x, y, r: 0, a: -9000, fall: 260 }, { x, y, r: -90, a: 5200, fall: 420 }); if (cb.pulses.length > 14) cb.pulses.splice(0, 2); cb.sv += clamp(-x / 160, -1, 1) * .9; cb.bv += .5; rings.push({ x: p.x, y: p.y, t: 0, d: .35 }); sfx.tone({ f: 260 + 200 * cb.fill, to: 190 + 180 * cb.fill, dur: .2, vol: .14 }); return; }
          if (bk && Math.hypot(p.x - bk.x, p.y - 850) < 95) { bk.vy -= 260; bk.joy = 1.4; bk.sq = .1; sfx.tone({ f: note(6), to: note(8), dur: .16, vol: .13 }); rings.push({ x: p.x, y: p.y, t: 0, d: .35 }); return; }
          if (Math.hypot(p.x - 196, p.y - 840) < 95) { hopV = 430; joy = Math.max(joy, .9); sfx.tone({ f: note(7), to: note(10), dur: .18, vol: .13 }); rings.push({ x: p.x, y: p.y, t: 0, d: .35 }); return; }
          if (gull.st === 'perch' && Math.hypot(p.x - gull.x, p.y - gull.y + 26) < 80) { gull.hop = 1; sfx.tone({ f: 784, to: 659, dur: .16, vol: .09, type: 'triangle' }); rings.push({ x: p.x, y: p.y, t: 0, d: .35 }); return; }
          if (Math.abs(p.x - 1262) < 70 && p.y > 300 && p.y < 560) { lamp = 1.6; sfx.tone({ f: note(5), dur: .7, vol: .1, attack: .05 }); rings.push({ x: p.x, y: p.y, t: 0, d: .4 }); return; }
          if (p.y > 572 && p.y < 794) { rings.push({ x: p.x, y: p.y, t: 0, d: .9, w: 1 }); for (let i = 0; i < 7; i++) puff(p.x, p.y, { vx: range(-90, 90), vy: -range(130, 260), r: 4, gr: 3, d: .6, a: .95, g: 700 }); sfx.tone({ f: 620, to: 1040, dur: .09, vol: .09 }); return; }
          rings.push({ x: p.x, y: p.y, t: 0, d: .5 }); for (let i = 0; i < 5; i++) puff(p.x, p.y, { vx: range(-80, 80), vy: range(-80, 20), r: 9, gr: 24, d: .7, a: .7 });
          if (p.y >= 794) { sfx.tone({ f: 165, to: 131, dur: .09, vol: .11 }); hopV = Math.max(hopV, 150); } else sfx.noise({ f: 900, to: 1700, dur: .22, vol: .05 });
        },
        move(p) { if (!held) return; moved += Math.abs(p.y - p.py); if (p.y - off > BOT + 26) off = p.y - BOT - 26; if (p.y - off < TOP - 26) off = p.y - TOP + 26; tgt = clamp(p.y - off, TOP, BOT); fx = p.x; fy = p.y; },
        up(p) { if (!held) return; held = false; rel = .11; if (moved < 16) { autoT = .16; } },
        hint() {
          if (mode !== 'fill' || held) return null;
          const y = Math.round(clamp(hy, TOP, BOT)), pth = [[PX, y]]; if (y > TOP + 90) pth.push([PX, TOP]); pth.push([PX, BOT], [PX, TOP + 6], [PX, BOT]); return { path: pth, ms: 2000 };
        },
        state() { return { mode, shape: cb ? cb.S.name : '', fill: cb ? +cb.fill.toFixed(3) : 0, puff: cb ? +cb.fv.toFixed(3) : 0, handle: Math.round(hy), parcels: parcels.length, sky: flyers.map(f => f.b.S.name + ':' + f.mode), up: count, ring: ring ? +ring.a.toFixed(2) : 0, wind: +wind.toFixed(3), t: +t.toFixed(2) }; },
        dispose() { air.stop(); waves.stop(); },
      };

      /* ================= 描く部品 ================= */
      function part(g, q) { const u = q.t / q.d, r = q.r + q.gr * smooth(u); g.globalAlpha = q.a * (1 - u) * Math.min(1, q.t * 14 + .3); g.drawImage(soft(q.c), q.x - r, q.y - r, r * 2, r * 2); g.globalAlpha = 1; }
      function bird(g, q) { const w = Math.sin(t * 13 + q.ph), s = q.s * 1.1; g.save(); g.translate(q.x, q.y); g.scale(q.vx < 0 ? s : -s, s); g.fillStyle = '#fffdf8'; ell(g, 0, 0, 15, 6, -.2); g.fill(); g.beginPath(); g.moveTo(-6, -2); g.quadraticCurveTo(-14, -18 * w - 8, -34, -24 * w); g.quadraticCurveTo(-14, -8 * w, 5, 1); g.fill(); g.fillStyle = '#e3e7e8'; g.beginPath(); g.moveTo(-4, -2); g.quadraticCurveTo(12, -18 * w - 8, 34, -24 * w); g.quadraticCurveTo(16, -8 * w, 6, 2); g.fill(); g.fillStyle = '#ee9a4c'; g.beginPath(); g.moveTo(-14, -1); g.lineTo(-22, 1); g.lineTo(-13, 4); g.fill(); g.restore(); }
      function boatAt(g, k, x, y, s, ph) { g.save(); g.translate(x, y); g.rotate(Math.sin(t * .9 + ph) * .05); g.scale(s, s); g.drawImage(boats[k], -60, -112, 120, 130); g.restore(); }
      function rope(g, x0, x1) { const sag = 34 + Math.sin(t * .9 + x0) * 3, y = 786; g.lineCap = 'round'; for (const q of [['#a8745a', 8, 1.5], ['#f7dcb0', 4.6, 0]]) { g.strokeStyle = q[0]; g.lineWidth = q[1]; g.beginPath(); g.moveTo(x0 + 20, y + q[2]); g.quadraticCurveTo((x0 + x1) / 2, y + sag * 1.4 + q[2], x1 - 20, y + q[2]); g.stroke(); } }
      function basket(g, an, o) { g.drawImage(basketBack, -80, -24, 160, 60); animal(g, an, o); g.drawImage(basketFront, -85, -24, 170, 130); }
      function ropes(g, front) { // ふくらむほど、ひもがぴんと張る
        const ten = smooth((cb.fv - .25) / .65), sag = (1 - ten) * 40, c = Math.cos(bk.rot), s = Math.sin(bk.rot), h = RIM - (FLOOR - NY), ry = FLOOR + bk.y;
        for (const d of [-1, 1]) { const lx = front ? 62 : 40, ly = h + (front ? 6 : -11), x1 = bk.x + d * lx * c - ly * s, y1 = ry + d * lx * s + ly * c, x0 = NX + d * (front ? 8 : 4), y0 = NY + 18, mx = (x0 + x1) / 2 + d * sag * .9 + Math.sin(t * 40) * ten * (Math.abs(bk.vy) * .01), my = (y0 + y1) / 2 + sag * .7;
          g.lineCap = 'round'; g.strokeStyle = front ? '#a85a48' : '#96604e'; g.lineWidth = front ? 5.5 : 4; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.stroke(); if (front) { g.strokeStyle = '#ffe2b8'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x0 - .8, y0); g.quadraticCurveTo(mx - 1, my - 1, x1 - .8, y1); g.stroke(); } }
      }
      function flyer(g, f) {
        const far = f.s < .2; g.save(); g.translate(f.x, f.y); g.scale(f.s, f.s); g.rotate(f.rot);
        const a = f.sw - f.rot * .5, c = Math.cos(a), s = Math.sin(a), at = (x, y) => [x * c - y * s, x * s + y * c];
        g.lineCap = 'round'; g.lineWidth = far ? 9 : 4; g.strokeStyle = '#a06450'; g.beginPath(); for (const d of [-1, 1]) { const q = at(d * 40, RIM - 11); g.moveTo(d * 4, 14); g.lineTo(q[0], q[1]); } g.stroke();
        g.save(); g.rotate(a); g.translate(0, RIM); basket(g, f.bk.an, { lx: Math.sin(t * .5 + f.ph) * .8, ly: f.mode === 'rise' ? .5 : -.1, joy: f.joy > 0 ? 1 : 0, blink: (t + f.ph) % 4.1 < .13, t }); g.restore();
        g.lineWidth = far ? 9 : 5; g.strokeStyle = '#f3cd9c'; g.beginPath(); for (const d of [-1, 1]) { const q = at(d * 62, RIM + 6); g.moveTo(d * 8, 14); g.lineTo(q[0], q[1]); } g.stroke();
        const st = clamp(-f.vy / 4200, -.08, .1) + f.bob * .12; g.scale(1 - st, 1 + st); drawBalloon(g, f.b, { wake: 1, pin: f.pin, joy: f.joy > 0 ? 1 : 0, blink: (t + f.ph) % 3.7 < .13, far }); g.restore();
      }
      function drawHose(g) {
        const wd = HOSE.map(q => { let b = 0; for (const p of parcels) { const e = (q.s - p.s) / 24; if (e > -3 && e < 3) b += (5 + p.v * 90) * Math.exp(-e * e); } return 20 * b / (b + 9); });
        g.fillStyle = 'rgba(100,46,44,.28)'; g.beginPath(); for (let i = 4; i < 34; i++) { const q = HOSE[i]; g.lineTo(q.x + 8 + q.nx * (13 + wd[i]), q.y + 13 + q.ny * (10 + wd[i])); } for (let i = 33; i >= 4; i--) { const q = HOSE[i]; g.lineTo(q.x + 8 - q.nx * (13 + wd[i]), q.y + 13 - q.ny * (10 + wd[i])); } g.fill();
        const layer = (col, k, o) => { g.fillStyle = col; g.beginPath(); const L = (i, sg) => { const q = HOSE[i], w = (12.5 + wd[i]) * k; g.lineTo(q.x + sg * q.nx * w - o * (12 + wd[i]) * .6, q.y - wd[i] * .3 + sg * q.ny * w - o * (12 + wd[i])); }; for (let i = 0; i < HOSE.length; i++) L(i, 1); for (let i = HOSE.length - 1; i >= 0; i--) L(i, -1); g.closePath(); g.fill(); };
        layer('#0d6a72', 1, 0); layer('#1f9a9b', .82, .12); layer('#48c4bd', .52, .3); layer('#c9f6e8', .16, .52);
        g.strokeStyle = 'rgba(8,84,92,.34)'; g.lineWidth = 2; g.beginPath(); for (let i = 3; i < HOSE.length - 3; i += 2) { const q = HOSE[i], w = 11 + wd[i], y = q.y - wd[i] * .3; g.moveTo(q.x + q.nx * w, y + q.ny * w); g.lineTo(q.x - q.nx * w, y - q.ny * w); } g.stroke();
        g.fillStyle = lin(g, 684, 0, 720, 0, '#fff2bf', [.4, '#eab552'], [1, '#8f5626']); rr(g, 682, 818, 38, 10, 5); g.fill();
      }
      function dial(g) { // 文字のない圧力計
        g.save(); g.translate(735, 768); g.fillStyle = lin(g, -22, -22, 22, 22, '#fff2bf', [.4, '#eab552'], [1, '#8f5626']); g.fillRect(-26, -4, 16, 9); ell(g, 0, 0, 25, 25); g.fill(); g.fillStyle = '#fffaf0'; ell(g, 0, 0, 19, 19); g.fill();
        g.lineWidth = 5; g.lineCap = 'butt'; for (let i = 0; i < 4; i++) { g.strokeStyle = ['#bfe8df', '#7fd3c8', '#ffc27a', '#ff6f61'][i]; g.beginPath(); g.arc(0, 0, 14.5, Math.PI * (.8 + i * .35), Math.PI * (.8 + i * .35 + .33)); g.stroke(); }
        g.rotate(Math.PI * (.8 + 1.4 * clamp(gauge + Math.abs(noz) * .004, 0, 1.03))); g.strokeStyle = '#41303f'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-4, 0); g.lineTo(13, 0); g.stroke(); g.fillStyle = '#ff6f61'; ell(g, 0, 0, 4, 4); g.fill(); g.restore();
      }
      function drawPump(g) {
        g.save(); g.translate(PX, 914); g.scale(1 + sq * .22, 1 - sq * .22); g.translate(-PX, -914);
        g.drawImage(pumpBack, PB.x, PB.y, PB.w, PB.h);
        const py = hy + ROD, v = (878 - py) / (878 - TOP - ROD), pr = clamp(push, 0, 1);
        // 筒の中の空気: 押すとぎゅっと集まる
        g.fillStyle = lin(g, 0, py, 0, 880, `rgba(255,255,255,${.2 + pr * .5})`, `rgba(255,226,190,${.12 + pr * .5})`); g.fillRect(PX - 54, py, 108, Math.max(0, 880 - py));
        g.fillStyle = 'rgba(255,255,255,.85)'; for (const q of dots) { const y = py + 16 + (q[1] * .9 + .05 + Math.sin(t * 1.4 + q[3]) * .035) * Math.max(4, 862 - py - 16), x = PX + q[0] * 40 + Math.sin(t * 1.1 + q[3]) * 6; ell(g, x, y, q[2], q[2]); g.fill(); }
        // 棒とピストン
        g.fillStyle = lin(g, PX - 9, 0, PX + 9, 0, '#8d9fa8', [.3, '#ffffff'], [.6, '#c3d0d5'], [1, '#75868f']); g.fillRect(PX - 8.5, hy, 17, py - hy);
        g.fillStyle = lin(g, PX - 53, 0, PX + 53, 0, '#d9504d', [.2, '#ffb8a4'], [.45, '#ff6f61'], [1, '#a93a42']); rr(g, PX - 53, py - 15, 106, 27, 8); g.fill(); g.fillStyle = '#7c3a3e'; rr(g, PX - 54, py - 4, 108, 7, 3); g.fill();
        g.drawImage(pumpFront, PB.x, PB.y, PB.w, PB.h);
        g.restore();
        // T字の取っ手（押すとたわむ）
        g.save(); g.translate(PX, hy); const fl = flex, gs = 1 + grab * .05; g.scale(gs, gs);
        g.lineCap = 'round'; const bar = (x0, x1, w, col, o) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); const n = 6; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); g.lineTo(x, fl * (x / 110) ** 2 + (o || 0)); } g.stroke(); };
        bar(-60, 60, 26, '#93583f', 2); bar(-60, 60, 20, lin(g, 0, -12, 0, 12, '#ffe6bd', [.5, '#dba676'], [1, '#a8674c'])); bar(-54, 54, 4, 'rgba(255,250,225,.7)', -6);
        for (const d of [-1, 1]) { bar(d * 62, d * 112, 50, '#b53b43', 3); bar(d * 62, d * 112, 45, lin(g, 0, -24, 0, 30, '#ffb39e', [.35, '#ff6f61'], [1, '#d24648'])); bar(d * 66, d * 108, 8, 'rgba(255,240,228,.75)', -12); g.strokeStyle = 'rgba(150,40,52,.32)'; g.lineWidth = 3; g.beginPath(); for (const x of [72, 86, 100]) { const y = fl * (x / 110) ** 2; g.moveTo(d * x, y - 19); g.quadraticCurveTo(d * x + 5, y, d * x, y + 21); } g.stroke(); }
        g.fillStyle = rad(g, -8, -9, 2, 0, 0, 27, '#fff6d2', [.4, '#f0bd5a'], [1, '#a8642c']); ell(g, 0, 0, 26, 24); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; ell(g, -8, -9, 7, 4.5, -.6); g.fill();
        g.restore();
      }
    },

    thumb(g, t) {
      const L = (a, b, t) => a + (b - a) * t, u = (t % 4) / 4, p = u < .86 ? .25 + .75 * Math.min(1, u / .7) : 1 - (u - .86) / .14 * .75, s = L(.42, .88, p) * (1 + Math.sin(t * 9.4) * .025), h = 40 + (Math.sin(t * 9.4) * .5 + .5) * 32;
      let q = g.createLinearGradient(0, 0, 0, 130); q.addColorStop(0, '#8fd6d0'); q.addColorStop(.6, '#ffe9cb'); q.addColorStop(1, '#ffb79c'); g.fillStyle = q; g.fillRect(0, 0, 300, 132);
      g.fillStyle = '#2fa8a4'; g.fillRect(0, 124, 300, 50); g.fillStyle = '#8fdccf'; g.globalAlpha = .7; g.beginPath(); g.moveTo(0, 138); for (let i = 1; i <= 6; i++) g.quadraticCurveTo(i * 50 - 25, 128 + Math.sin(t * 2 + i) * 6, i * 50, 138); g.lineTo(300, 150); for (let i = 5; i >= 0; i--) g.quadraticCurveTo(i * 50 + 25, 142 + Math.sin(t * 2 + i + 1) * 5, i * 50, 150); g.fill(); g.globalAlpha = 1;
      g.fillStyle = '#e8b283'; g.fillRect(0, 166, 300, 44); g.fillStyle = '#ffdfb2'; g.fillRect(0, 164, 300, 5);
      // ホースと空気のこぶ
      g.strokeStyle = '#14808a'; g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(218, 184); g.quadraticCurveTo(160, 210, 104, 172); g.stroke(); const k = (t * 1.5) % 1, v = 1 - k; g.fillStyle = '#2fbdb6'; g.beginPath(); g.arc(v * v * 218 + 2 * v * k * 160 + k * k * 104, v * v * 184 + 2 * v * k * 210 + k * k * 172, 11, 0, TAU); g.fill();
      // くじら
      g.save(); g.translate(104, 172); g.rotate(Math.sin(t * 1.7) * .05); g.scale(s, s); q = g.createRadialGradient(-40, -100, 6, -6, -66, 140); q.addColorStop(0, '#e2f7ff'); q.addColorStop(.32, '#6cc6fb'); q.addColorStop(1, '#2f86d8'); g.fillStyle = q;
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-60, -4, -92, -34, -90, -70); g.bezierCurveTo(-88, -112, -50, -130, -14, -128); g.bezierCurveTo(28, -126, 44, -92, 60, -90); g.bezierCurveTo(72, -92, 70, -112, 52, -132); g.bezierCurveTo(72, -140, 80, -130, 84, -124); g.bezierCurveTo(92, -136, 104, -140, 118, -132); g.bezierCurveTo(100, -116, 98, -104, 96, -80); g.bezierCurveTo(90, -30, 50, 0, 0, 0); g.fill();
      g.fillStyle = 'rgba(244,252,255,.92)'; g.beginPath(); g.moveTo(-84, -44); g.quadraticCurveTo(0, -24, 78, -34); g.quadraticCurveTo(44, 0, 0, 0); g.quadraticCurveTo(-58, -4, -84, -44); g.fill();
      g.fillStyle = g.strokeStyle = '#41303f'; g.beginPath(); g.arc(-50, -68, 7, 0, TAU); g.fill(); g.lineWidth = 3.4; g.beginPath(); g.arc(-72, -62, 10, .5, 2.2); g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-46, -104, 18, 8, -.5, 0, TAU); g.fill(); g.restore();
      // ポンプ
      g.fillStyle = '#d6e2e4'; g.fillRect(238, h, 8, 90); g.fillStyle = '#c5eee6'; g.fillRect(222, 112, 40, 70); g.fillStyle = '#ff6f61'; g.fillRect(222, h + 78, 40, 10); g.fillRect(217, 106, 50, 12); g.fillRect(212, 180, 60, 14);
      g.strokeStyle = '#ff6f61'; g.lineWidth = 17; g.beginPath(); g.moveTo(208, h); g.lineTo(276, h); g.stroke(); g.strokeStyle = 'rgba(255,240,228,.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(208, h - 4); g.lineTo(276, h - 4); g.stroke(); g.fillStyle = '#f0bd5a'; g.beginPath(); g.arc(242, h, 11, 0, TAU); g.fill();
    },
  });
})();
