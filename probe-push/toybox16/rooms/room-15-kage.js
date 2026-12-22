/* おひさまと影の村
   空の弧にそって太陽（夜は月）を滑らせると、村じゅうの影が反対側へ伸び縮みし、一日がめぐる。
   広場の積み石の影は、ある角度でだけ動物の形にそろい、起き上がって走り出す。 */
(() => {
  const TAU = Math.PI * 2, PI = Math.PI, N = 30;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- 動物の型紙（影・走る姿・村のらくだが共用）----------
     [役, 軸x, 軸y, 位相, 点…]  足もとが y=0、右向き */
  const RIG = {
    rabbit: { eye: [84, -136], gait: 'hop', parts: [
      ['body', 0, -60, 0, [-98, -34, -102, -70, -74, -108, -20, -120, 34, -108, 62, -72, 54, -26, 10, -8, -54, -6]],
      ['head', 46, -104, 0, [34, -126, 46, -160, 78, -170, 108, -150, 121, -124, 106, -100, 70, -90, 42, -100]],
      ['ear', 56, -152, 0, [44, -150, 22, -196, 12, -240, 26, -256, 46, -240, 62, -200, 72, -156]],
      ['ear', 80, -156, .7, [66, -158, 62, -206, 70, -250, 86, -260, 98, -240, 100, -200, 94, -156]],
      ['tail', -92, -64, 0, [-122, -84, -100, -92, -84, -74, -90, -52, -112, -46, -128, -62]],
      ['leg', -52, -36, 0, [-92, -30, -66, -50, -24, -44, 2, -20, 8, -4, -4, 1, -80, 1, -94, -10]],
      ['leg', 42, -58, 2.6, [22, -66, 50, -76, 62, -44, 70, -14, 82, -5, 76, 1, 46, 1, 36, -24]]] },
    camel: { eye: [139, -203], gait: 'trot', parts: [
      ['body', 0, -100, 0, [-108, -96, -102, -130, -70, -142, -46, -168, -24, -194, 0, -196, 22, -172, 40, -144, 72, -132, 88, -104, 66, -76, 0, -66, -74, -68]],
      ['head', 72, -108, 0, [52, -128, 82, -132, 100, -152, 104, -186, 108, -210, 116, -226, 124, -216, 146, -216, 170, -202, 178, -188, 164, -178, 140, -180, 134, -156, 124, -120, 100, -90, 66, -80]],
      ['leg', 66, -84, 0, [48, -94, 84, -94, 80, -50, 78, -14, 88, -2, 84, 1, 60, 1, 62, -46]],
      ['leg', 38, -80, PI, [22, -88, 54, -88, 50, -48, 44, -14, 52, -2, 48, 1, 24, 1, 30, -44]],
      ['leg', -56, -80, 0, [-74, -88, -38, -90, -44, -50, -48, -14, -40, -2, -44, 1, -68, 1, -64, -44]],
      ['leg', -86, -84, PI, [-108, -96, -68, -94, -76, -52, -84, -14, -76, -2, -80, 1, -104, 1, -98, -48]],
      ['tail', -102, -116, 0, [-104, -126, -122, -112, -132, -84, -136, -58, -124, -52, -116, -76, -108, -98, -96, -108]]] },
    bird: { eye: [84, -140], gait: 'fly', parts: [
      ['body', 0, -92, 0, [-74, -92, -46, -118, 8, -132, 54, -130, 76, -104, 54, -72, 6, -56, -44, -68]],
      ['head', 60, -116, 0, [46, -130, 58, -160, 86, -168, 108, -150, 108, -124, 86, -106, 56, -106]],
      ['head', 60, -116, 0, [96, -152, 114, -146, 142, -128, 144, -124, 112, -122, 94, -120]],
      ['wing', 0, -104, 0, [40, -100, 34, -146, 2, -196, -52, -240, -72, -244, -66, -206, -70, -200, -56, -170, -58, -162, -34, -122, -10, -96]],
      ['wing', 22, -108, .3, [58, -110, 72, -160, 68, -214, 48, -256, 38, -258, 26, -222, 14, -170, 8, -112]],
      ['tail', -60, -88, 0, [-54, -98, -102, -124, -140, -132, -146, -118, -130, -106, -146, -92, -140, -80, -110, -74, -56, -74]],
      ['leg', 4, -64, 0, [-10, -72, 22, -72, 16, -34, 36, -10, 38, 0, 24, -2, 6, -10, -8, 0, -18, -4, -4, -22, -2, -40]]] },
    elephant: { eye: [104, -162], gait: 'trot', parts: [
      ['body', 0, -120, 0, [-122, -84, -122, -140, -88, -180, -28, -196, 34, -188, 78, -150, 72, -84, 10, -60, -74, -58]],
      ['head', 70, -144, 0, [44, -150, 56, -196, 92, -212, 126, -192, 138, -154, 122, -116, 84, -104, 54, -116]],
      ['trunk', 122, -142, 0, [104, -164, 134, -168, 146, -130, 150, -84, 158, -58, 172, -52, 186, -66, 196, -62, 196, -44, 174, -26, 146, -32, 130, -60, 122, -100]],
      ['leg', 58, -84, 0, [36, -100, 84, -100, 84, -50, 86, -8, 80, 1, 42, 1, 38, -8, 40, -50]],
      ['leg', 14, -78, PI, [-4, -90, 38, -90, 34, -46, 34, -6, 28, 1, -4, 1, -8, -8, -4, -46]],
      ['leg', -48, -78, 0, [-70, -90, -28, -90, -30, -46, -28, -6, -34, 1, -66, 1, -70, -8, -68, -46]],
      ['leg', -92, -84, PI, [-122, -104, -72, -100, -76, -50, -74, -8, -80, 1, -118, 1, -122, -8, -120, -50]]],
      extra: [[-118, -146], [-142, -120], [-140, -84]] },
    giraffe: { eye: [108, -262], gait: 'trot', parts: [
      ['body', 0, -112, 0, [-86, -98, -86, -128, -58, -144, 0, -156, 50, -156, 70, -128, 60, -96, 20, -82, -50, -80]],
      ['neck', 48, -128, 0, [22, -140, 46, -174, 64, -220, 76, -262, 94, -270, 106, -252, 96, -214, 84, -166, 68, -118, 34, -112]],
      ['neck', 48, -128, 0, [76, -262, 82, -280, 80, -300, 90, -302, 96, -284, 122, -274, 146, -256, 150, -240, 134, -234, 108, -240, 86, -244]],
      ['leg', 50, -100, 0, [32, -112, 68, -112, 64, -60, 62, -12, 70, -2, 66, 1, 44, 1, 46, -56]],
      ['leg', 20, -96, PI, [4, -104, 38, -104, 34, -58, 30, -12, 38, -2, 34, 1, 12, 1, 16, -54]],
      ['leg', -42, -94, 0, [-60, -102, -26, -102, -30, -56, -34, -12, -26, -2, -30, 1, -52, 1, -48, -52]],
      ['leg', -70, -98, PI, [-90, -112, -52, -108, -60, -58, -66, -12, -58, -2, -62, 1, -84, 1, -80, -54]]],
      extra: [[-84, -130], [-108, -112], [-106, -76]] },
    cat: { eye: [96, -146], gait: 'trot', parts: [
      ['body', 0, -86, 0, [-104, -76, -98, -110, -56, -122, 10, -118, 62, -118, 82, -90, 68, -60, 6, -52, -72, -50]],
      ['head', 74, -118, 0, [46, -136, 50, -164, 50, -194, 58, -196, 78, -176, 98, -176, 118, -196, 126, -192, 126, -162, 132, -138, 116, -112, 86, -102, 58, -112]],
      ['tail', -94, -96, 0, [-78, -84, -104, -94, -118, -130, -114, -168, -128, -190, -144, -188, -148, -202, -130, -212, -106, -200, -94, -168, -98, -136, -84, -116]],
      ['leg', 60, -70, 0, [42, -88, 80, -88, 76, -44, 76, -10, 88, -3, 84, 1, 56, 1, 56, -40]],
      ['leg', 28, -66, PI, [12, -78, 46, -78, 42, -40, 40, -10, 50, -3, 46, 1, 20, 1, 22, -36]],
      ['leg', -52, -66, 0, [-70, -78, -34, -78, -40, -40, -42, -10, -32, -3, -36, 1, -62, 1, -60, -36]],
      ['leg', -80, -70, PI, [-104, -90, -62, -86, -70, -44, -74, -10, -64, -3, -68, 1, -94, 1, -92, -42]]] },
  };
  const KINDS = ['rabbit', 'camel', 'bird', 'elephant', 'giraffe', 'cat'];

  // 閉じた曲線 → 等間隔 N 点（右端から時計回り）
  function outline(flat) {
    const n = flat.length / 2, d = [];
    const P = i => { i = ((i % n) + n) % n; return [flat[i * 2], flat[i * 2 + 1]]; };
    for (let i = 0; i < n; i++) {
      const a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2);
      for (let k = 0; k < 14; k++) {
        const t = k / 14, t2 = t * t, t3 = t2 * t;
        d.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t3)));
      }
    }
    return resample(d);
  }
  function resample(d) {
    let area = 0; for (let i = 0; i < d.length; i++) { const a = d[i], b = d[(i + 1) % d.length]; area += a[0] * b[1] - b[0] * a[1]; }
    if (area < 0) d.reverse();
    let m = 0; for (let i = 1; i < d.length; i++) if (d[i][0] > d[m][0]) m = i;
    d = d.slice(m).concat(d.slice(0, m)); d.push(d[0]);
    const L = [0]; for (let i = 1; i < d.length; i++) L.push(L[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]));
    const out = new Float32Array(N * 2); let j = 0;
    for (let i = 0; i < N; i++) {
      const s = L[L.length - 1] * i / N; while (L[j + 1] < s) j++;
      const u = (s - L[j]) / Math.max(1e-6, L[j + 1] - L[j]); out[i * 2] = lerp(d[j][0], d[j + 1][0], u); out[i * 2 + 1] = lerp(d[j][1], d[j + 1][1], u);
    }
    return out;
  }
  // N 点を、中点を通るなめらかな曲線として path に足す
  function trace(g, p) {
    let ax = p[(N - 1) * 2], ay = p[(N - 1) * 2 + 1];
    g.moveTo((ax + p[0]) / 2, (ay + p[1]) / 2);
    for (let i = 0; i < N; i++) { const j = (i + 1) % N, x = p[i * 2], y = p[i * 2 + 1]; g.quadraticCurveTo(x, y, (x + p[j * 2]) / 2, (y + p[j * 2 + 1]) / 2); }
    g.closePath();
  }
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const rgb = (c, a) => a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a < 0 ? 0 : a > 1 ? 1 : a.toFixed(3)})`;

  /* ---------- 一日の色（T: 0 日の出 → .5 真昼 → 1 日の入り → 1.5 真夜中 → 2）---------- */
  const DAY = [
    [0.00, '#5f60a8', '#dc96a6', '#ffc493', '#cfa2a6'],
    [0.07, '#86a8e2', '#ffc3b4', '#ffe2ae', '#ffd2b2'],
    [0.13, '#74b6ea', '#d8e2ee', '#ffeec4', '#ffe4c8'],
    [0.20, '#62b7e8', '#a4dcec', '#fdf0cf', '#fff1de'],
    [0.50, '#369fe4', '#7fcbf1', '#dcf3f0', '#ffffff'],
    [0.75, '#52abe0', '#bfe0e4', '#ffeabb', '#fff0d0'],
    [0.87, '#8a94da', '#ffbd94', '#ffd584', '#ffcb92'],
    [0.95, '#6b5bab', '#f58d74', '#ffb866', '#f8ae8c'],
    [1.03, '#3f3c84', '#a55b90', '#ec8f72', '#ab739c'],
    [1.12, '#1f2766', '#3d4394', '#7f6dae', '#6f72bf'],
    [1.30, '#141c54', '#2a3a86', '#5264aa', '#566abf'],
    [1.70, '#141c54', '#2a3a86', '#5264aa', '#566abf'],
    [1.88, '#212c6c', '#4c529c', '#8d7cb5', '#7074bc'],
    [1.96, '#404a8e', '#aa7eac', '#f2ac94', '#a48cb2'],
    [2.00, '#5f60a8', '#dc96a6', '#ffc493', '#cfa2a6'],
  ].map(k => [k[0], hex(k[1]), hex(k[2]), hex(k[3]), hex(k[4])]);
  function dayColors(T) {
    T = ((T % 2) + 2) % 2; let i = 0; while (i < DAY.length - 2 && DAY[i + 1][0] <= T) i++;
    const a = DAY[i], b = DAY[i + 1], t = sm((T - a[0]) / (b[0] - a[0]));
    return { top: mix(a[1], b[1], t), mid: mix(a[2], b[2], t), low: mix(a[3], b[3], t), tint: mix(a[4], b[4], t) };
  }
  const slope = u => { const s = Math.sin(PI * u), c = Math.cos(PI * u), D = c / Math.max(.02, Math.abs(s)), k = Math.abs(D) / 2.7; return D / Math.pow(1 + k * k * k, 1 / 3); };

  TOYBOX.room({
    id: '15', slug: 'kage', accent: '#c9743a',
    create(api) {
      const { W, H, BLEED, sfx, rand, range } = api;
      const X0 = BLEED.x, X1 = BLEED.x + BLEED.w, Y1 = BLEED.y + BLEED.h;
      const ARC = { cx: 683, cy: 418, rx: 548, ry: 296 };
      const DY = .38, BX = 683, BY = 668, FS = .66, AS = 1.3;
      const GTOP = 380;
      const ridge = x => 408 + 13 * Math.sin(x * .0056 + 1.1) + 7 * Math.sin(x * .0131 + .4);
      const arc = u => [ARC.cx - ARC.rx * Math.cos(PI * u), ARC.cy - ARC.ry * Math.sin(PI * u)];
      const SCL = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];

      const rigs = {};
      for (const k of KINDS) rigs[k] = { name: k, eye: RIG[k].eye, gait: RIG[k].gait, extra: RIG[k].extra, parts: RIG[k].parts.map(p => {
        const pts = outline(p[4]), path = new Path2D(); trace(path, pts); let cx = 0, cy = 0; for (let i = 0; i < N; i++) { cx += pts[i * 2] / N; cy += pts[i * 2 + 1] / N; }
        return { role: p[0], ax: p[1], ay: p[2], ph: p[3], pts, path, cx, cy };
      }) };

      /* ---------- 絵の部品 ---------- */
      const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
      const oval = (g, x, y, a, b, r) => { g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, TAU); g.fill(); };
      const SH = '#5b2c52';
      // 絵と、その影絵（黒い型抜き）を一緒に焼く。(ax, ay) が足もと
      const sprite = (w, h, ax, ay, paint) => {
        const img = api.layer(w, h, paint);
        const sil = api.layer(w, h, g => { paint(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = SH; g.fillRect(0, 0, 4000, 4000); }, .3);
        return { img, sil, w, h, ax, ay };
      };
      const put = (g, s, x, y, k, kx, ky) => { g.save(); g.translate(x, y); g.scale((kx || 1) * k, (ky || 1) * k); g.drawImage(s.img, -s.ax, -s.ay, s.w, s.h); g.restore(); };
      const glow = api.layer(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.42)'); q.addColorStop(.7, 'rgba(255,255,255,.1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }, 1);
      const tinted = col => api.layer(128, 128, g => { g.drawImage(glow, 0, 0, 128, 128); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 128, 128); }, 1);
      const glowWarm = tinted('#ffb347'), glowGold = tinted('#ffe08a'), glowBlue = tinted('#a9c4ff');
      const halo = (g, im, x, y, r, a) => { if (a <= .004) return; g.globalAlpha = Math.min(1, a); g.drawImage(im, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };

      /* ---------- 家 ---------- */
      const KX = .9, KY = .4;
      const HOUSES = [
        { x: -110, y: 640, wl: 120, wr: 130, h: 118, c: 1, win: [['R', 26, 34], ['R', 78, 34]] },
        { x: 470, y: 545, wl: 86, wr: 84, h: 84, c: 0, dome: '#e2834f', win: [['L', 26, 26], ['R', 50, 26]], door: ['R', 16] },
        { x: 1006, y: 560, wl: 92, wr: 104, h: 98, c: 2, win: [['L', 18, 28], ['L', 54, 28], ['R', 64, 28]], door: ['R', 18] },
        { x: 1450, y: 650, wl: 130, wr: 120, h: 126, c: 0, win: [['L', 30, 36], ['L', 84, 36]] },
        { x: 300, y: 604, wl: 66, wr: 66, h: 222, c: 0, tower: 1, win: [['L', 20, 40], ['R', 20, 40], ['L', 20, 104], ['R', 20, 104]], door: ['R', 16] },
        { x: 122, y: 668, wl: 122, wr: 112, h: 122, c: 2, win: [['L', 22, 34], ['L', 74, 34], ['R', 66, 32]], door: ['R', 16], pots: 1 },
        { x: 1172, y: 618, wl: 116, wr: 122, h: 124, c: 1, dome: '#4fb3b0', win: [['L', 66, 34], ['R', 24, 34], ['R', 74, 34]], door: ['L', 20] },
      ];
      const PAL = [['#fffaf0', '#f7e2c2', '#c99c86', '#deb296'], ['#fff1e2', '#f6d3b2', '#c78f78', '#dda688'], ['#fff6da', '#f5dcaa', '#c99d74', '#dfb386']];
      const wallT = (g, o, s) => { if (s === 'L') g.transform(KX, KY, 0, 1, o.x - o.wl * KX, o.y - o.wl * KY - o.h); else g.transform(KX, -KY, 0, 1, o.x, o.y - o.h); };
      const archPath = (g, x, y, w, h) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, PI, 0); g.lineTo(x + w, y + h); g.closePath(); };
      const corners = o => { const lx = o.x - o.wl * KX, ly = o.y - o.wl * KY, rx = o.x + o.wr * KX, ry = o.y - o.wr * KY; return { lx, ly, rx, ry, bx: lx + o.wr * KX, by: ly - o.wr * KY }; };
      function paintHouse(g, o, lit) { // lit: -1 左から日が当たる / 1 右から
        const c = corners(o), p = PAL[o.c];
        const wall = (s, w) => {
          const on = (s === 'L') === (lit < 0); g.save(); wallT(g, o, s);
          const q = g.createLinearGradient(0, 0, 0, o.h); q.addColorStop(0, on ? p[0] : p[2]); q.addColorStop(1, on ? p[1] : p[3]);
          g.fillStyle = q; g.strokeStyle = q; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.rect(3, 0, w - 6, o.h - 2); g.fill(); g.stroke();
          let sd = o.x * 7 + w + (s === 'L' ? 3 : 0); const r = () => { sd = (sd * 16807 + 11) % 2147483647; return Math.abs(sd) / 2147483647; };
          for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.13)' : 'rgba(170,96,60,.07)'; oval(g, r() * w, r() * o.h, 6 + r() * 16, 4 + r() * 8); }
          // 木の梁
          if (!o.tower) for (let x = 14; x < w - 6; x += 24) { g.fillStyle = 'rgba(120,60,40,.28)'; oval(g, x + 3, 17, 5, 6); g.fillStyle = on ? '#b9764a' : '#93593c'; oval(g, x, 13, 5, 5); g.fillStyle = on ? '#dba273' : '#ad7250'; oval(g, x - 1, 12, 3, 3); }
          const ao = g.createLinearGradient(0, o.h - 26, 0, o.h); ao.addColorStop(0, 'rgba(150,80,60,0)'); ao.addColorStop(1, 'rgba(150,80,60,.22)'); g.fillStyle = ao; g.fillRect(0, o.h - 26, w, 26);
          for (const v of o.win) if (v[0] === s) {
            archPath(g, v[1] - 5, v[2] - 5, 32, 42); g.fillStyle = on ? '#fffdf6' : '#d9b49c'; g.fill();
            archPath(g, v[1], v[2], 22, 34); const wq = g.createLinearGradient(0, v[2], 0, v[2] + 34); wq.addColorStop(0, '#5a4568'); wq.addColorStop(1, '#8a6a80'); g.fillStyle = wq; g.fill();
            g.fillStyle = on ? '#3fa3a4' : '#327f88'; g.fillRect(v[1] + 9.5, v[2] + 1, 3, 32); g.fillRect(v[1], v[2] + 18, 22, 3);
            g.fillStyle = on ? '#e9c79f' : '#b98c70'; g.fillRect(v[1] - 6, v[2] + 34, 34, 6);
          }
          if (o.door && o.door[0] === s) {
            const x = o.door[1], h = 56, w2 = 34, y = o.h - h;
            archPath(g, x - 6, y - 6, w2 + 12, h + 6); g.fillStyle = on ? '#fffdf6' : '#dcb79e'; g.fill();
            archPath(g, x, y, w2, h); const dq = g.createLinearGradient(x, 0, x + w2, 0); dq.addColorStop(0, on ? '#4cb6b4' : '#2f8088'); dq.addColorStop(1, on ? '#2f8f97' : '#3f949a'); g.fillStyle = dq; g.fill();
            g.fillStyle = 'rgba(20,70,90,.25)'; g.fillRect(x + 10, y + 8, 2, h - 8); g.fillRect(x + 22, y + 8, 2, h - 8); g.fillStyle = '#ffd98a'; oval(g, x + w2 - 7, y + 32, 2.6, 2.6);
          }
          g.restore();
        };
        wall('L', o.wl); wall('R', o.wr);
        // 屋根（ふちが少し高い）
        const ty = -o.h; const dia = (k, dy) => { const mx = (c.lx + c.rx) / 2, my = (o.y + c.by) / 2 + ty + dy, f = (x, y) => [lerp(mx, x, k), lerp(my, y + ty + dy, k)]; g.beginPath(); for (const q of [f(o.x, o.y), f(c.rx, c.ry), f(c.bx, c.by), f(c.lx, c.ly)]) g.lineTo(q[0], q[1]); g.closePath(); };
        g.lineJoin = 'round'; g.lineWidth = 7; g.fillStyle = g.strokeStyle = '#fff8ea'; dia(.97, -1); g.fill(); g.stroke();
        dia(.8, 3); const rq = g.createLinearGradient(c.lx, 0, c.rx, 0); rq.addColorStop(0, lit < 0 ? '#d3a27c' : '#efc99c'); rq.addColorStop(1, lit < 0 ? '#efc99c' : '#d3a27c'); g.fillStyle = rq; g.fill();
        const mx = (c.lx + c.rx) / 2, my = (o.y + c.by) / 2 + ty;
        const dome = (x, y, r, col) => {
          g.fillStyle = 'rgba(120,64,60,.22)'; oval(g, x - lit * 5, y + 4, r * 1.12, r * .44);
          const hc = hex(col), q = g.createRadialGradient(x + lit * r * .45, y - r * .62, r * .08, x + lit * r * .1, y - r * .3, r * 1.25);
          q.addColorStop(0, rgb(mix(hc, [255, 255, 255], .72))); q.addColorStop(.4, rgb(hc)); q.addColorStop(1, rgb(mix(hc, [90, 40, 80], .45)));
          g.fillStyle = q; g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r, y - r * .75, x - r * .5, y - r * 1.02, x, y - r * 1.2); g.bezierCurveTo(x + r * .5, y - r * 1.02, x + r, y - r * .75, x + r, y); g.ellipse(x, y, r, r * .38, 0, 0, PI); g.closePath(); g.fill();
          g.fillStyle = '#ffd98a'; oval(g, x, y - r * 1.24, 5, 6);
        };
        if (o.dome) dome(mx, my + 2, Math.min(o.wl, o.wr) * .5, o.dome);
        if (o.tower) {
          for (const [a, b] of [[c.lx, c.ly], [c.bx, c.by], [c.rx, c.ry], [o.x, o.y]]) { const x = lerp(mx, a, .93), y = lerp(my, b + ty, .93); g.fillStyle = lit < 0 ? '#fff6e6' : '#d8ab92'; rr(g, x - 9, y - 17, 10, 20, 3); g.fill(); g.fillStyle = lit < 0 ? '#d8ab92' : '#fff6e6'; rr(g, x - 1, y - 17, 10, 20, 3); g.fill(); }
          dome(mx, my + 2, 32, '#4fb3b0');
        }
        if (o.pots) for (const [dx, dy, r, col] of [[84, -14, 13, '#d2693f'], [106, -26, 10, '#4a9fa5']]) { const x = o.x + dx, y = o.y + dy, q = g.createRadialGradient(x + lit * r * .5, y - r, 1, x, y - r * .6, r * 1.6); q.addColorStop(0, '#fff0d8'); q.addColorStop(.35, col); q.addColorStop(1, '#6b3550'); g.fillStyle = q; oval(g, x, y - r * .8, r, r * 1.05); g.fillRect(x - r * .5, y - r * 2.1, r, r * .6); oval(g, x, y - r * 2.1, r * .62, r * .24); }
      }
      const OTOP = 296, OH = 420;
      const objL = api.layer(BLEED.w, OH, g => { g.translate(-X0, -OTOP); for (const o of HOUSES) paintHouse(g, o, -1); });
      const objR = api.layer(BLEED.w, OH, g => { g.translate(-X0, -OTOP); for (const o of HOUSES) paintHouse(g, o, 1); });
      const TOWER = HOUSES[4], LIGHTS = [];
      HOUSES.forEach((o, hi) => { for (const v of o.win) { const L = v[0] === 'L'; LIGHTS.push({ o, s: v[0], lx: v[1], ly: v[2], x: L ? o.x - (o.wl - v[1] - 11) * KX : o.x + (v[1] + 11) * KX, y: (L ? o.y - (o.wl - v[1] - 11) * KY : o.y - (v[1] + 11) * KY) - o.h + v[2] + 17, th: .12 + ((hi * 37 + LIGHTS.length * 53) % 100) / 100 * .7, tap: 0 }); } });

      /* ---------- 地面 ---------- */
      const PLAZA = { x: 683, y: 806, a: 452, b: 186 };
      const ground = api.layer(BLEED.w, Y1 - GTOP, g => {
        g.translate(-X0, -GTOP);
        g.beginPath(); g.moveTo(X0, Y1); for (let x = X0; x <= X1 + 8; x += 8) g.lineTo(x, ridge(x)); g.lineTo(X1 + 8, Y1); g.closePath(); g.save(); g.clip();
        const q = g.createLinearGradient(0, 395, 0, Y1); q.addColorStop(0, '#ffdca6'); q.addColorStop(.22, '#f6c68a'); q.addColorStop(.6, '#eeb176'); q.addColorStop(1, '#db8f58'); g.fillStyle = q; g.fillRect(X0, GTOP, BLEED.w, Y1 - GTOP);
        // なだらかな砂丘
        const dune = (y, amp, f, ph, c0, c1) => { g.beginPath(); g.moveTo(X0, Y1); for (let x = X0; x <= X1 + 10; x += 10) g.lineTo(x, y + amp * Math.sin(x * f + ph) + amp * .4 * Math.sin(x * f * 2.3 + ph * 2)); g.lineTo(X1 + 10, Y1); g.closePath(); const d = g.createLinearGradient(0, y - amp, 0, y + 90); d.addColorStop(0, c0); d.addColorStop(1, c1); g.fillStyle = d; g.fill(); };
        dune(452, 12, .0061, 2.2, 'rgba(255,232,186,.9)', 'rgba(244,190,130,0)'); dune(498, 15, .0047, 4.4, 'rgba(255,226,176,.8)', 'rgba(240,180,120,0)'); dune(566, 14, .0052, .8, 'rgba(255,220,168,.65)', 'rgba(238,176,116,0)');
        dune(985, 16, .0049, 3.4, 'rgba(250,190,128,.75)', 'rgba(222,146,90,.2)');
        // 風紋
        g.lineCap = 'round';
        for (let i = 0; i < 150; i++) { const y = lerp(440, Y1, Math.pow(rand(), .8)), x = range(X0, X1), w = range(50, 190), k = (y - 380) / 640; g.strokeStyle = i % 2 ? 'rgba(178,98,52,.13)' : 'rgba(255,240,205,.26)'; g.lineWidth = 1 + 2.4 * k; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + w * .3, y - 9 * k, x + w * .6, y + 9 * k, x + w, y); g.stroke(); }
        // 丘の向こうへ続く道
        const road = (w, col) => { g.strokeStyle = col; for (let i = 0; i < 40; i++) { const t = i / 39, y = lerp(654, 412, t), x = 806 + 34 * Math.sin(t * 5.2) + t * 24; g.fillStyle = col; oval(g, x, y, w * lerp(1, .13, Math.pow(t, .7)), w * .36 * lerp(1, .16, t)); } };
        road(68, 'rgba(255,236,200,.09)'); road(48, 'rgba(255,238,204,.13)');
        // 広場
        const P = PLAZA; g.fillStyle = 'rgba(150,74,50,.22)'; oval(g, P.x + 3, P.y + 9, P.a + 20, P.b + 14);
        const pq = g.createRadialGradient(P.x - 120, P.y - 80, 30, P.x, P.y, P.a); pq.addColorStop(0, '#f7d5aa'); pq.addColorStop(1, '#e9b485'); g.fillStyle = pq; oval(g, P.x, P.y, P.a + 14, P.b + 10);
        const cols = ['#f8d9b0', '#f5d0a4', '#f2c99c', '#f9deb9', '#f3cca4']; const RN = 7;
        for (let r = 0; r < RN; r++) {
          const r0 = r / RN, r1 = (r + 1) / RN, n = r ? Math.round(6 + r * 6.2) : 1, off = r * .37, edge = r === RN - 1;
          for (let i = 0; i < n; i++) {
            const a0 = off + i / n * TAU, a1 = off + (i + 1) / n * TAU, pa = .016 / Math.max(.2, r1), pr = .011;
            g.fillStyle = edge ? (i % 2 ? '#e39a68' : '#f3c795') : api.pick(cols); g.beginPath();
            const s = 8; for (let k = 0; k <= s; k++) { const a = lerp(a0 + pa, a1 - pa, k / s); g.lineTo(P.x + Math.cos(a) * (r1 - pr) * P.a, P.y + Math.sin(a) * (r1 - pr) * P.b); }
            for (let k = s; k >= 0; k--) { const a = lerp(a0 + pa, a1 - pa, k / s); g.lineTo(P.x + Math.cos(a) * (r0 + (r ? pr : 0)) * P.a, P.y + Math.sin(a) * (r0 + (r ? pr : 0)) * P.b); }
            g.closePath(); g.fill();
          }
        }
        const sq = g.createLinearGradient(P.x - P.a, P.y - P.b, P.x + P.a, P.y + P.b); sq.addColorStop(0, 'rgba(255,250,225,.34)'); sq.addColorStop(.5, 'rgba(255,240,205,0)'); sq.addColorStop(1, 'rgba(186,100,66,.16)'); g.fillStyle = sq; oval(g, P.x, P.y, P.a, P.b);
        // 家の足もとの暗がり
        for (const o of HOUSES) { const c = corners(o); for (const k of [1.16, 1.08]) { const mx = (c.lx + c.rx) / 2, my = (o.y + c.by) / 2; g.fillStyle = 'rgba(140,66,50,.16)'; g.beginPath(); for (const [x, y] of [[o.x, o.y + 4], [c.rx, c.ry + 2], [c.bx, c.by], [c.lx, c.ly + 2]]) g.lineTo(lerp(mx, x, k), lerp(my, y, k)); g.closePath(); g.lineJoin = 'round'; g.fill(); } }
        // 小石と草
        for (let i = 0; i < 90; i++) {
          const x = range(X0, X1), y = range(600, Y1 - 6), e = Math.hypot((x - P.x) / (P.a + 26), (y - P.y) / (P.b + 20)); if (e < 1) continue; const s = range(2.5, 7) * (y / 900);
          if (i % 4 === 0) { for (let k = -2; k <= 2; k++) { g.strokeStyle = k % 2 ? '#a9a655' : '#8f9a4c'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x + k * 2, y); g.quadraticCurveTo(x + k * 4, y - s * 2, x + k * 6, y - s * (3.6 - Math.abs(k) * .6)); g.stroke(); } }
          else { g.fillStyle = 'rgba(130,66,50,.25)'; oval(g, x + 1.5, y + s * .4, s * 1.2, s * .6); g.fillStyle = api.pick(['#e8b98d', '#d99a72', '#f6dcb6', '#cf8f73']); oval(g, x, y, s, s * .72); g.fillStyle = 'rgba(255,255,255,.4)'; oval(g, x - s * .3, y - s * .25, s * .4, s * .22); }
        }
        g.restore();
      });
      // 昼夜の色をかける型: 稜線・塔・屋根が空と接する帯だけ、形に合わせて抜く
      const MH = 210, SEAM = OTOP + 190, mk = objL.width / BLEED.w;
      const mask = api.layer(BLEED.w, MH, g => { g.drawImage(ground, 0, GTOP - OTOP, BLEED.w, Y1 - GTOP); g.drawImage(objL, 0, 0, BLEED.w, OH); });
      const tintC = api.canvas(BLEED.w * mk, MH * mk), tG = tintC.getContext('2d');

      /* ---------- 空 ---------- */
      const SKYH = 500;
      const starLayer = api.layer(BLEED.w, SKYH, g => {
        g.translate(-X0, -BLEED.y);
        g.save(); g.translate(683, 150); g.rotate(-.2); for (let i = 0; i < 46; i++) { const x = range(-960, 960), y = range(-1, 1) * range(10, 80); const q = g.createRadialGradient(x, y, 0, x, y, 120); q.addColorStop(0, 'rgba(160,170,255,.055)'); q.addColorStop(1, 'rgba(160,170,255,0)'); g.fillStyle = q; g.fillRect(x - 120, y - 120, 240, 240); } g.restore();
        for (let i = 0; i < 210; i++) { const x = range(X0, X1), y = BLEED.y + Math.pow(rand(), 1.3) * 440, r = range(.8, 2.3); g.fillStyle = api.pick(['#ffffff', '#fff3c9', '#cfdcff']); g.globalAlpha = range(.45, 1); oval(g, x, y, r, r); }
      }, 1);
      const TW = Array.from({ length: 22 }, () => [range(X0 + 20, X1 - 20), range(-30, 300), range(4, 9), range(0, 6), range(.8, 2.2)]);
      const cloudImg = c => api.layer(300, 120, g => { for (const [x, y, r] of [[70, 74, 34], [112, 56, 44], [160, 50, 48], [206, 64, 38], [240, 78, 26], [150, 78, 40]]) { const q = g.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r); q.addColorStop(0, c[0]); q.addColorStop(.7, c[1]); q.addColorStop(1, c[2]); g.fillStyle = q; oval(g, x, y, r, r * .8); } }, 1);
      const cloudW = cloudImg(['rgba(255,255,255,1)', 'rgba(255,255,255,.92)', 'rgba(240,248,255,0)']), cloudP = cloudImg(['rgba(255,226,190,1)', 'rgba(255,170,150,.9)', 'rgba(230,120,150,0)']);
      const CLOUDS = [[90, 236, 1.1, 5], [620, 262, .8, 7], [1010, 208, 1.25, 4], [1420, 300, .85, 6]];

      const rays = api.layer(240, 240, g => { g.translate(120, 120); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU); const l = i % 2 ? 96 : 110; const q = g.createLinearGradient(56, 0, l, 0); q.addColorStop(0, '#ff9f2e'); q.addColorStop(1, '#ffd34f'); g.fillStyle = q; g.beginPath(); g.moveTo(56, -15); g.quadraticCurveTo(l * .86, -9, l, 0); g.quadraticCurveTo(l * .86, 9, 56, 15); g.closePath(); g.fill(); g.restore(); } });
      const sunDisc = api.layer(140, 140, g => { g.translate(70, 70); const q = g.createRadialGradient(-22, -26, 6, 0, 0, 64); q.addColorStop(0, '#fffbe0'); q.addColorStop(.38, '#ffe066'); q.addColorStop(.8, '#ffbe3a'); q.addColorStop(1, '#f7952c'); g.fillStyle = q; oval(g, 0, 0, 62, 62); g.strokeStyle = 'rgba(255,250,215,.6)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 54, PI * 1.05, PI * 1.42); g.stroke(); });
      const moonDisc = api.layer(150, 150, g => { g.translate(75, 78); const q = g.createRadialGradient(-20, -24, 6, 0, 0, 62); q.addColorStop(0, '#fffff4'); q.addColorStop(.5, '#fdf2c0'); q.addColorStop(1, '#e6cf98'); g.fillStyle = q; oval(g, 0, 0, 58, 58); g.fillStyle = 'rgba(214,186,130,.4)'; oval(g, 34, 22, 10, 8, .4); oval(g, -38, 16, 7, 6); oval(g, 14, 42, 7, 5); oval(g, 40, -10, 5, 5);
        // ねむり帽子
        const h = g.createLinearGradient(-30, -70, 40, -20); h.addColorStop(0, '#8fa6ff'); h.addColorStop(1, '#5a62cf'); g.fillStyle = h; g.beginPath(); g.moveTo(-46, -34); g.quadraticCurveTo(-18, -78, 26, -70); g.quadraticCurveTo(58, -62, 66, -26); g.quadraticCurveTo(52, -44, 40, -40); g.quadraticCurveTo(0, -56, -46, -34); g.fill();
        g.strokeStyle = '#fdf8ff'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(-47, -31); g.quadraticCurveTo(-4, -57, 40, -39); g.stroke(); g.fillStyle = '#fff'; oval(g, 66, -23, 9, 9); g.fillStyle = '#ffe58a'; for (const [x, y] of [[-8, -60], [20, -58], [44, -52]]) oval(g, x, y, 3, 3); });

      /* ---------- 前景の小物 ---------- */
      const cactus = (big) => sprite(170, 240, 85, 226, g => {
        const arm = (pts, w, dark) => { for (const [lw, c, dx] of [[w, dark ? '#3f7f62' : '#4b9470', 0], [w * .62, dark ? '#4b9470' : '#69b383', -w * .13], [w * .2, 'rgba(226,255,205,.55)', -w * .26]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0] + dx, pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i] + dx, pts[i + 1], pts[i + 2] + dx, pts[i + 3]); g.stroke(); } };
        arm([85, 214, 85, 120, 85, 44], 46); arm([85, 160, 34, 164, 34, 104], 28, 1); if (big) arm([85, 136, 136, 140, 136, 74], 26);
        g.fillStyle = 'rgba(255,255,230,.8)'; for (let i = 0; i < 26; i++) { const y = 40 + (i % 9) * 19, x = 85 + ((i * 7) % 3 - 1) * 13; oval(g, x, y, 1.6, 2.4); }
        for (const [x, y, s] of [[85, 22, 1], [34, 88, .7]]) for (let k = 0; k < 6; k++) { g.save(); g.translate(x, y); g.rotate(k / 6 * TAU); g.fillStyle = k % 2 ? '#ff8fa8' : '#ff7596'; oval(g, 0, -9 * s, 6 * s, 9 * s); g.restore(); if (k === 5) { g.fillStyle = '#ffe48a'; oval(g, x, y, 5 * s, 5 * s); } }
      });
      const cactA = cactus(true), cactB = cactus(false);
      const frond = sprite(150, 60, 8, 30, g => { const q = g.createLinearGradient(0, 0, 150, 0); q.addColorStop(0, '#2f7d5b'); q.addColorStop(.5, '#4ea86a'); q.addColorStop(1, '#93cf73'); g.fillStyle = q; g.beginPath(); g.moveTo(6, 30); g.quadraticCurveTo(60, 0, 144, 34); g.quadraticCurveTo(136, 38, 130, 34); for (let i = 0; i < 9; i++) { const x = 126 - i * 13; g.lineTo(x - 2, 50 - i * 1.4 - (i > 6 ? 6 : 0)); g.lineTo(x - 7, 33 - i * .4); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(230,255,190,.6)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(8, 29); g.quadraticCurveTo(66, 6, 138, 32); g.stroke(); });
      const pots = sprite(230, 170, 110, 150, g => { for (const [x, y, r, a, b] of [[70, 140, 44, '#e0794a', '#fff0d2'], [140, 150, 34, '#3f9ea3', '#fff0d2'], [186, 152, 22, '#f0b34a', '#c9543a']]) { g.save(); g.translate(x, y); const q = g.createRadialGradient(-r * .4, -r * 1.2, 2, 0, -r * .8, r * 1.35); q.addColorStop(0, '#fff4dc'); q.addColorStop(.3, a); q.addColorStop(1, '#7a3550'); g.fillStyle = q; g.beginPath(); g.moveTo(-r * .5, 0); g.bezierCurveTo(-r * 1.3, -r * .6, -r * 1.1, -r * 1.7, -r * .42, -r * 1.8); g.lineTo(-r * .5, -r * 2.1); g.lineTo(r * .5, -r * 2.1); g.lineTo(r * .42, -r * 1.8); g.bezierCurveTo(r * 1.1, -r * 1.7, r * 1.3, -r * .6, r * .5, 0); g.closePath(); g.fill(); g.fillStyle = '#6b3148'; oval(g, 0, -r * 2.1, r * .42, r * .13); g.strokeStyle = b; g.globalAlpha = .8; g.lineWidth = r * .09; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo((i / 8 - .5) * r * 1.8, -r * (i % 2 ? 1.12 : .9)); g.stroke(); g.restore(); } });
      const bodySheep = sprite(110, 84, 54, 62, g => { for (const [x, y, r] of [[30, 38, 20], [48, 28, 21], [68, 30, 20], [78, 42, 17], [54, 46, 24], [34, 50, 15], [70, 52, 15]]) { const q = g.createRadialGradient(x - r * .4, y - r * .5, 1, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#fdf3e2'); q.addColorStop(1, '#e7cdb4'); g.fillStyle = q; oval(g, x, y, r, r); } });
      const buddySil = sprite(130, 150, 65, 142, g => api.buddy(g, { x: 65, y: 142, s: 1 }));

      /* ---------- 積み石 ---------- */
      const ST = [[150, 46, '#dd7a4c', 3.4], [98, 56, '#f4e3c4', 3], [88, 58, '#48aaa6', 3], [106, 40, '#eeb543', 3.4], [66, 56, '#e58a90', 2.6], [58, 50, '#7d86c9', 2.4], [42, 40, '#ff9a5c', 2.1]];
      const stoneOut = ST.map(s => { const d = []; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, c = Math.cos(a), q = Math.sin(a), e = 2 / s[3]; d.push([Math.sign(c) * Math.pow(Math.abs(c), e) * s[0] / 2, Math.sign(q) * Math.pow(Math.abs(q), e) * s[1] / 2]); } return resample(d); });
      const stoneImg = [-1, 1].map(lit => ST.map((s, i) => api.layer(s[0] + 16, s[1] + 16, g => {
        g.translate(s[0] / 2 + 8, s[1] / 2 + 8); const c = hex(s[2]), w = s[0] / 2, h = s[1] / 2; g.beginPath(); trace(g, stoneOut[i]); g.save(); g.clip();
        const q = g.createLinearGradient(-w * -lit * 1, -h, w * -lit, h); q.addColorStop(0, rgb(mix(c, [255, 255, 255], .5))); q.addColorStop(.42, rgb(c)); q.addColorStop(1, rgb(mix(c, [96, 40, 84], .5))); g.fillStyle = q; g.fillRect(-w - 8, -h - 8, s[0] + 16, s[1] + 16);
        const t = g.createLinearGradient(0, -h, 0, -h * .2); t.addColorStop(0, 'rgba(255,255,255,.55)'); t.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = t; g.fillRect(-w, -h, s[0], h);
        for (let k = 0; k < 22; k++) { const x = ((k * 97 + i * 31) % 100 / 50 - 1) * w, y = ((k * 57 + i * 17) % 100 / 50 - 1) * h; g.fillStyle = k % 2 ? 'rgba(255,255,255,.3)' : 'rgba(110,50,70,.16)'; oval(g, x, y, 1.4 + k % 3, 1.1 + k % 2); }
        g.restore();
      })));
      // 積み方: 石番号ごとの [x, 高さ(中心), かたむき]
      const STACK = [
        [[0, 79, 0], [-52, 28, -.02], [50, 28, .02], [6, 176, -.03], [-36, 130, .04], [40, 127, -.05], [10, 216, 0]],
        [[0, 78, 0], [-26, 129, .02], [126, 29, .04], [-20, 177, -.04], [-60, 28, 0], [60, 27, 0], [54, 121, .1]],
        [[0, 23, 0], [-6, 74, -.02], [2, 171, .03], [6, 122, .02], [-104, 28, .05], [106, 25, -.06], [104, 70, .06]],
        [[-62, 23, 0], [66, 28, .02], [64, 85, -.02], [-66, 66, .02], [-60, 114, -.03], [64, 139, .05], [-60, 162, 0]],
      ];
      const IW = 640; const inlay = api.canvas(IW, 300), iG = inlay.getContext('2d'); const IK = 1.1; // 広場の石絵（動物の形のはめこみ）
      const SK = .62, shC = api.canvas(BLEED.w * SK, (Y1 - GTOP) * SK), sG = shC.getContext('2d');
      const glC = api.canvas(IW, 340), gG = glC.getContext('2d');

      /* ---------- 状態 ---------- */
      let t = 0, T = .13, held = false, seek = false, uT = .13, auto = null, vel = 0, lean = [0, 0], sunPop = 0, joy = 0, touchT = 9, noteI = -1, downOn = false;
      let fx = 700, fy = 500, lookT = 0;
      let phase = 'play', pt = 0, armed = false, dwell = 0, fit = 0, pileSh = 1, near = 0, inA = 0, found = 0, bag = [], lay = 0, dance = 0;
      const stones = ST.map((s, i) => ({ x: STACK[0][i][0], h: STACK[0][i][1], r: STACK[0][i][2], fx: 0, fh: 0, fr: 0, tx: 0, th: 0, tr: 0, k: 1, del: 0, wob: 0 }));
      const puz = { kind: 'rabbit', u0: .66, D0: 0, f: 1, ox: 0, oy: 0, map: [], tgt: ST.map(() => new Float32Array(N * 2)) };
      let run = null; const parade = [];
      const parts = [], rings = [];
      const FL = []; // 花
      for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + .08, k = 1.05 + (i % 3) * .035, x = PLAZA.x + Math.cos(a) * PLAZA.a * k, y = PLAZA.y + Math.sin(a) * PLAZA.b * (k + .05); if (y > 1012 || (y < 660 && x > 560 && x < 900)) continue; FL.push({ x: x + range(-10, 10), y: y + range(-4, 4), s: range(.85, 1.25), night: i % 4 === 1, c: i % 3, o: 0, v: 0, d: range(0, .06), up: 0 }); }
      const SHEEP = [0, 1, 2].map(i => ({ x: 1130 + i * 70, y: 890 + (i % 2) * 48, tx: 1130 + i * 70, ty: 890 + (i % 2) * 48, w: range(1, 4), f: -1, sit: 0, ph: i, jump: 0 }));
      const cam = { x: 196, y: 792, f: 1, sit: 0, ph: 0, mv: 0, jump: 0 };
      const PALM = { x: 1262, y: 790, h: 232 };
      const kick = { cact: 0, palm: 0, pots: 0, bud: 0 };

      const uNow = () => T < 1 ? T : T - 1;
      const elev = () => Math.sin(PI * T);
      const bodyPos = () => { const p = arc(uNow()); return [p[0] + lean[0], p[1] + lean[1]]; };
      const setT = v => { T = ((v % 2) + 2) % 2; };

      function choose(first) {
        if (!bag.length) { bag = KINDS.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)), q = bag[i]; bag[i] = bag[j]; bag[j] = q; } if (bag[bag.length - 1] === puz.kind) bag.reverse(); if (first) { const i = bag.indexOf(api.pick(['rabbit', 'camel', 'bird'])); const q = bag[i]; bag.splice(i, 1); bag.push(q); } }
        puz.kind = bag.pop(); const u = uNow(); let u0, n = 0;
        do u0 = first ? range(.68, .76) : range(.22, .78); while (++n < 40 && Math.abs(u0 - u) < .3);
        if (Math.abs(u0 - u) < .2) u0 = u < .5 ? .74 : .26;
        puz.u0 = u0; puz.D0 = slope(u0); puz.f = puz.D0 >= 0 ? 1 : -1; puz.ox = BX + puz.D0 * 178 + puz.f * 6; puz.oy = BY + 208;
        const L = STACK[lay], rig = rigs[puz.kind];
        // どの石の影をどの部分にあてるか: ずれが一番小さい組み合わせ
        const cost = ST.map((s, i) => rig.parts.map(p => { const dx = BX + L[i][0] + L[i][1] * puz.D0 - (puz.ox + p.cx * AS * puz.f), dy = BY + L[i][1] * DY - (puz.oy + p.cy * AS * FS); return dx * dx + dy * dy; }));
        let best = 1e18, bm = null; const used = [], cur = [];
        const rec = (i, c) => { if (c >= best) return; if (i === ST.length) { best = c; bm = cur.slice(); return; } for (let j = 0; j < ST.length; j++) if (!used[j]) { used[j] = 1; cur[i] = j; rec(i + 1, c + cost[i][j]); used[j] = 0; } };
        rec(0, 0); puz.map = bm;
        for (let i = 0; i < ST.length; i++) { const p = rig.parts[bm[i]].pts, o = puz.tgt[i]; const tmp = []; for (let k = 0; k < N; k++) tmp.push([p[k * 2] * AS * puz.f, p[k * 2 + 1] * AS * FS]); o.set(puz.f > 0 ? tmp.flat() : resample(tmp)); }
        // 石絵を焼き直す
        iG.setTransform(1, 0, 0, 1, 0, 0); iG.globalCompositeOperation = 'source-over'; iG.clearRect(0, 0, IW, 300); iG.save(); iG.setTransform(IK, 0, 0, IK, IW / 2, 284);
        iG.beginPath(); for (const o of puz.tgt) trace(iG, o); iG.fillStyle = '#fff6dc'; iG.fill();
        iG.globalCompositeOperation = 'source-atop'; const pc = ['#fffbee', '#fff0cc', '#fce7c0', '#fff5dd'];
        for (let y = -240; y < 20; y += 13) for (let x = -290; x < 290; x += 19) { const ox = (((y / 13) | 0) & 1) * 9; iG.fillStyle = pc[Math.floor(rand() * 4)]; const j = rand() * 2; rr(iG, x + ox + 1, y + 1, 16.5 - j, 11, 3); iG.fill(); }
        iG.globalCompositeOperation = 'destination-over'; iG.beginPath(); for (const o of puz.tgt) trace(iG, o); iG.lineJoin = 'round'; iG.strokeStyle = 'rgba(178,96,62,.6)'; iG.lineWidth = 9; iG.stroke(); iG.restore();
        armed = false; dwell = 0; fit = 0; inA = 0;
      }
      choose(true);

      function restack() {
        let n; do n = Math.floor(rand() * STACK.length); while (n === lay); lay = n;
        const ord = STACK[lay].map((s, i) => [s[1], i]).sort((a, b) => a[0] - b[0]);
        ord.forEach(([, i], k) => { const s = stones[i], q = STACK[lay][i]; s.fx = s.x; s.fh = s.h; s.fr = s.r; s.tx = q[0]; s.th = q[1]; s.tr = q[2]; s.k = 0; s.del = k * .13; s.up = 60 + (6 - k) * 6; });
      }
      const puff = (x, y, n, sp) => { for (let i = 0; i < n && parts.length < 110; i++) { const a = range(PI, TAU); parts.push({ k: 0, x, y, vx: Math.cos(a) * range(.3, 1) * sp, vy: Math.sin(a) * range(.2, .7) * sp, r: range(7, 15), t: 0, d: range(.45, .85), a: 0, c: 0 }); } };
      const twinkle = (x, y, n, sp, c) => { for (let i = 0; i < n && parts.length < 110; i++) { const a = range(0, TAU); parts.push({ k: 1, x, y, vx: Math.cos(a) * range(.2, 1) * sp, vy: Math.sin(a) * range(.2, 1) * sp - 30, r: range(5, 12), t: 0, d: range(.6, 1.2), a: range(0, 3), c: c || 0 }); } };
      const petal = (x, y, n) => { for (let i = 0; i < n && parts.length < 110; i++) parts.push({ k: 2, x, y, vx: range(-90, 90), vy: range(-190, -70), r: range(6, 10), t: 0, d: range(1.1, 2), a: range(0, 6), c: Math.floor(rand() * 3) }); };

      function win() { // 影がぴったりそろった
        phase = 'lock'; pt = 0; sunPop = 1; T = (T < 1 ? 0 : 1) + puz.u0; uT = puz.u0; vel = 0;
        for (const [i, f] of [[0, 0], [2, .09], [4, .18], [5, .27]]) sfx.tone({ f: SCL[i] * 2, dur: .7, type: 'triangle', vol: .13, delay: f });
      }
      function spline(P, per) { const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < per; k++) { const q = k / per, q2 = q * q, q3 = q2 * q; out.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * q + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * q2 + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * q3))); } } out.push(P[P.length - 1]); return out; }
      function startRun() {
        const f = puz.f, P = spline([[puz.ox, puz.oy], [BX + f * 350, 838], [BX + f * 330, 700], [BX, 628], [BX - f * 330, 690], [BX - f * 350, 850], [BX, 948], [BX + 250, 850], [838, 660], [830, 560], [842, 470], [834, ridge(834) + 3]], 18), L = [0];
        for (let i = 1; i < P.length; i++) { const k = .35 + .65 * clamp((P[i][1] - 400) / 480, 0, 1); L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], (P[i][1] - P[i - 1][1]) * 1.5) / k); }
        run = { rig: rigs[puz.kind], P, L, t: 0, dur: 6.4, mem: [0, 1, 2].map(i => ({ face: f, ph: 0, x: puz.ox, y: puz.oy, s: i ? .5 : 1, lag: i * .42, last: 0, on: i ? 0 : 1, done: 0, z: 0 })), kind: puz.kind };
      }
      const depth = y => clamp(lerp(.2, 1, (y - 408) / 468), .18, 1.12);

      /* ---------- 進める ---------- */
      function project(x, y) { // 指にいちばん近い弧の位置（急に反対側へ飛ばないよう、今の位置を少し優先）
        const c = uNow(); let b = 1e9, bu = c;
        for (let u = -.05; u <= 1.0501; u += .01) { const p = arc(u), d = Math.hypot(p[0] - x, p[1] - y) + Math.abs(u - c) * 90; if (d < b) { b = d; bu = u; } }
        for (let s = .005; s > .0004; s /= 2) for (const u of [bu - s, bu + s]) { const p = arc(u), d = Math.hypot(p[0] - x, p[1] - y) + Math.abs(u - c) * 90; if (d < b) { b = d; bu = u; } }
        return bu;
      }
      function crossOver(dir) { // 端までいくと、反対側から月／太陽がのぼる
        held = false; const from = T, base = dir > 0 ? Math.ceil(T - .5) : Math.round(T); auto = { from, to: base + dir * .15, t: 0, d: 1.25 };
        const night = T < 1; for (let i = 0; i < 5; i++) sfx.tone({ f: night ? SCL[8 - i * 2 < 0 ? 0 : 8 - i * 2] : SCL[i * 2], dur: .55, type: 'sine', vol: .1, delay: i * .12 });
      }

      function update(dt) {
        t += dt; touchT += dt; lookT = Math.max(0, lookT - dt); joy = Math.max(0, joy - dt); sunPop *= .955; dance = Math.max(0, dance - dt / 5);
        for (const k in kick) kick[k] = Math.max(0, kick[k] - dt * 1.6);
        for (const l of LIGHTS) l.tap = Math.max(0, l.tap - dt * .5);
        // 太陽と月
        const before = T;
        if (auto) { auto.t += dt / auto.d; const q = sm(auto.t); setT(lerp(auto.from, auto.to, q + Math.sin(q * PI) * .04 * q)); if (auto.t >= 1) { setT(auto.to); auto = null; uT = uNow(); } }
        else if (phase === 'lock') { uT = puz.u0; }
        else {
          let g = uT; if (held && phase === 'play' && Math.abs(uT - puz.u0) < .02) g = lerp(uT, puz.u0, .85);
          const u = uNow(), d = clamp((g - u) * (1 - Math.exp(-dt * 20)), -2.6 * dt, 2.6 * dt); let nu = u + d;
          if (nu >= 1 || nu <= 0) { setT((T < 1 ? 0 : 1) + (nu >= 1 ? .9999 : .0001)); crossOver(nu >= 1 ? 1 : -1); } else T = (T < 1 ? 0 : 1) + nu;
        }
        vel = lerp(vel, clamp((T - before) / dt, -4, 4), .3);
        const u = uNow(), E = elev(), bp = arc(u);
        { const dx = held ? clamp(fx - bp[0], -16, 16) : 0, dy = held ? clamp(fy - bp[1], -16, 16) : 0; lean[0] += (dx - lean[0]) * .25; lean[1] += (dy - lean[1]) * .25; }
        const ni = Math.floor(u * 11); if (ni !== noteI) { if (noteI >= 0 && Math.abs(vel) > .02 && !auto) sfx.tone({ f: SCL[clamp(T < 1 ? ni : 10 - ni, 0, 10)] * (T < 1 ? 1 : .5), dur: .5, type: T < 1 ? 'triangle' : 'sine', vol: T < 1 ? .1 : .14 }); noteI = ni; }

        // 影あわせ
        const du = Math.abs(u - puz.u0); near = phase === 'play' && !auto && pileSh > .9 ? sm(1 - du / .1) : phase === 'lock' ? 1 : near * .9;
        if (phase === 'play') {
          fit = Math.max(0, fit - dt * 4); inA = Math.min(1, inA + dt * 1.2);
          const ready = stones.every(s => s.k >= 1); pileSh = Math.min(1, pileSh + (ready ? dt * 1.6 : 0));
          if (armed && ready && pileSh >= 1 && !auto) {
            if (du < .012 && Math.abs(vel) < .12) dwell += dt; else dwell = Math.max(0, dwell - dt * 2);
            if (!held && Math.abs(uT - puz.u0) < .036) { uT = puz.u0; if (du < .006) dwell += dt * 3; }
            if (dwell > .3) win();
          }
        } else {
          pt += dt;
          if (phase === 'lock') { fit = Math.min(1, fit + dt * 5); if (pt > .5) { phase = 'rise'; pt = 0; pileSh = 0; puff(puz.ox - 90, puz.oy, 7, 190); puff(puz.ox + 90, puz.oy, 7, 190); sfx.noise({ f: 500, to: 1500, dur: .3, vol: .07 }); sfx.tone({ f: 196, to: 523, dur: .35, type: 'sine', vol: .16 }); } }
          else if (phase === 'rise') {
            if (pt >= .34 && pt - dt < .34) { api.spark(puz.ox, puz.oy - 130); found++; joy = 5; dance = 1; sunPop = 1; twinkle(puz.ox, puz.oy - 150, 22, 330); [4, 5, 7, 9, 10].forEach((n, i) => sfx.tone({ f: SCL[n], dur: .8, type: 'triangle', vol: .13, delay: i * .08 })); }
            if (pt > 1) { phase = 'run'; pt = 0; startRun(); }
          } else if (phase === 'run') {
            inA = Math.max(0, inA - dt * 2);
            if (pt > 3.2) { restack(); choose(false); phase = 'play'; pt = 0; }
          }
        }
        // 石の積みかえ
        for (let i = 0; i < stones.length; i++) { const s = stones[i]; s.wob *= .94; if (s.k < 1) { if (s.del > 0) { s.del -= dt; continue; } s.k = Math.min(1, s.k + dt / .52); const q = sm(s.k); s.x = lerp(s.fx, s.tx, q); s.h = lerp(s.fh, s.th, q) + Math.sin(s.k * PI) * s.up; s.r = lerp(s.fr, s.tr, q) + Math.sin(s.k * PI) * .5 * (i % 2 ? 1 : -1); if (s.k >= 1) { s.x = s.tx; s.h = s.th; s.r = s.tr; s.wob = 1; sfx.tone({ f: SCL[(i * 2) % 8], dur: .16, type: 'sine', vol: .14 }); sfx.noise({ f: 900, dur: .05, q: 3, vol: .06 }); if (s.h < 60) puff(BX + s.x, BY, 3, 80); } } }

        // 起き上がった影の行列
        if (run) {
          run.t += dt; let all = true; const LL = run.L[run.L.length - 1];
          for (const m of run.mem) {
            if (m.done) continue; const q = clamp((run.t - m.lag) / run.dur, 0, 1); if (run.t < m.lag) { all = false; continue; }
            m.on = Math.min(1, m.on + dt * 3); const e = q < .12 ? q * q / .24 : (q - .06) / .94, s = e * LL; let i = m.last; while (i < run.L.length - 2 && run.L[i + 1] < s) i++; m.last = i;
            const k = clamp((s - run.L[i]) / (run.L[i + 1] - run.L[i]), 0, 1), nx = lerp(run.P[i][0], run.P[i + 1][0], k), ny = lerp(run.P[i][1], run.P[i + 1][1], k), dx = nx - m.x;
            const dp = depth(ny); m.ph += Math.hypot(dx, ny - m.y) / (dp * m.s) * (run.rig.gait === 'hop' ? .0135 : .026); if (run.rig.gait === 'fly') m.ph += dt * 9;
            const fc = dx > .25 ? 1 : dx < -.25 ? -1 : Math.sign(m.face) || 1; m.face = clamp(m.face + fc * dt * 9, -1, 1); m.x = nx; m.y = ny;
            const am = sm(q / .08); m.z = run.rig.gait === 'hop' ? Math.abs(Math.sin(m.ph)) * 92 * am : run.rig.gait === 'fly' ? am * (130 + 26 * Math.sin(m.ph * .5)) : Math.abs(Math.sin(m.ph)) * 13 * am;
            if (run.rig.gait === 'hop') { const b = Math.floor(m.ph / PI); if (b !== m.b) { m.b = b; if (m.s === 1) { puff(nx, ny, 3, 70 * dp); if (dp > .3) sfx.tone({ f: SCL[(b * 2) % 8], to: SCL[(b * 2) % 8] * 1.5, dur: .12, vol: .1 }); } } }
            else { const b = Math.floor(m.ph / PI); if (b !== m.b) { m.b = b; if (m.s === 1 && dp > .3) { if (run.rig.gait === 'trot') sfx.tone({ f: SCL[b % 5], dur: .09, type: 'sine', vol: .1 }); else sfx.noise({ f: 700, to: 300, dur: .12, vol: .05 }); if (b % 3 === 0 && run.rig.gait === 'trot') puff(nx, ny, 1, 50); } } }
            for (const f of FL) if (!f.up && Math.hypot((f.x - nx), (f.y - ny) * 1.8) < 120) { f.up = 1; f.v += 6; petal(f.x, f.y - 16, 2); }
            if (q >= 1) { m.done = 1; if (m.s === 1) { parade.push({ kind: run.kind, x: nx, f: rand() < .5 ? -1 : 1, ph: 0, s: 0, fly: run.rig.gait === 'fly' }); if (parade.length > 6) parade.shift(); twinkle(nx, ny - 20, 8, 110); sfx.tone({ f: 1046.5, dur: .5, vol: .1 }); } } else all = false;
          }
          if (all) { run = null; for (const f of FL) f.up = 0; }
        }
        for (const q of parade) { q.s = Math.min(1, q.s + dt * 2); q.x += q.f * 9 * dt; q.ph += dt * 3; if (q.x > X1 - 200) q.f = -1; if (q.x < X0 + 200) q.f = 1; }

        // 花: 朝ひらき、夕方とじる。夜の花は月の光でひらく
        const day = sm((E - .06) / .3), nite = sm((-E - .12) / .35);
        for (const f of FL) { const g = f.up ? 1.25 : f.night ? sm(nite * 1.5 - f.d * 6) : sm(day * 1.4 - f.d * 5); f.v += ((g - f.o) * 60 - f.v * 7) * dt; f.o += f.v * dt; }

        // ひつじ: 昼はやしの木の影を追いかけて休む。夜は寝る
        const hot = T > .33 && T < .67, D = slope(u), sx = PALM.x + PALM.h * .86 * D, sy = PALM.y + PALM.h * .86 * DY;
        SHEEP.forEach((s, i) => {
          s.jump = Math.max(0, s.jump - dt * 1.7); s.w -= dt; const sleep = E < -.15;
          if (hot) { s.tx = clamp(sx + (i - 1) * 74, 1080, 1440); s.ty = sy + (i === 1 ? 28 : -8); } else if (sleep) { s.tx = 1150 + i * 76; s.ty = 868 + (i === 1 ? 30 : 0); }
          else if (s.w < 0) { s.w = range(2.5, 6); s.tx = 1150 + i * 78 + range(-34, 34); s.ty = range(850, 930); }
          const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), mv = d > 7 && s.sit < .3; if (mv) { const v = Math.min(d * 2, joy > 0 ? 150 : hot ? 120 : 60); s.x += dx / d * v * dt; s.y += dy / d * v * dt; if (Math.abs(dx) > 5) s.f = dx > 0 ? 1 : -1; s.ph += v * dt * .16; }
          s.sit = clamp(s.sit + ((hot || sleep) && d < 22 && joy <= 0 ? dt * 2 : -dt * 3), 0, 1); s.zz = sleep || hot; if (joy > 3.5 && s.jump <= 0 && rand() < .08) s.jump = 1;
        });
        // らくだ: 昼は塔の影へ
        { const c = cam, gx = hot ? 262 : 196, gy = hot ? 704 : 792, rest = hot || E < -.1, dx = gx - c.x, dy = gy - c.y, d = Math.hypot(dx, dy); c.jump = Math.max(0, c.jump - dt * 1.7); c.mv = lerp(c.mv, d > 4 && c.sit < .2 ? 1 : 0, .12); if (d > 4 && c.sit < .2) { const v = Math.min(70, d * 2); c.x += dx / d * v * dt; c.y += dy / d * v * dt; if (Math.abs(dx) > 6) c.f = dx > 0 ? 1 : -1; c.ph += dt * 6; } else if (d <= 8) c.f = 1; c.sit = clamp(c.sit + (rest && d <= 4 ? dt * 1.6 : -dt * 2), 0, 1); }

        for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 0) { p.vx *= .93; p.vy *= .93; } else if (p.k === 1) { p.vx *= .965; p.vy = p.vy * .965 + 3; } else { p.vy += 170 * dt; p.vy = Math.min(p.vy, 55); p.vx = p.vx * .98 + Math.sin(p.t * 5 + p.a) * 3; } if (p.t > p.d) parts.splice(i, 1); }
        for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt * 1.9) > 1) rings.splice(i, 1);
      }

      /* ---------- 描く ---------- */
      const buf = new Float32Array(N * 2);
      // 積み石の影: 石ごとの影が高さに応じた速さで動き、u0 でだけ動物の形にそろう
      function pilePath(c, ox, oy) {
        const u = uNow(), D = slope(u) + (phase === 'play' ? 0 : 0), dD = D - puz.D0, e = (u - puz.u0) / .105, ok = phase === 'lock' ? 1 : (phase === 'play' && stones.every(s => s.k >= 1) ? sm(pileSh) : 0), w = Math.max(fit, Math.exp(-e * e) * ok), gr = sm(pileSh);
        c.beginPath();
        for (let i = 0; i < stones.length; i++) {
          const s = stones[i], o = stoneOut[i], q = puz.tgt[i], cr = Math.cos(s.r), sr = Math.sin(s.r), shift = dD * STACK[lay][i][1] * (1 - fit);
          for (let k = 0; k < N; k++) {
            const x = o[k * 2] * cr - o[k * 2 + 1] * sr, y = o[k * 2] * sr + o[k * 2 + 1] * cr, h = Math.max(0, s.h - y * 1.32) * gr;
            buf[k * 2] = lerp(BX + s.x + x + h * D, puz.ox + q[k * 2] + shift, w) - ox; buf[k * 2 + 1] = lerp(BY - 8 + h * DY, puz.oy + q[k * 2 + 1], w) - oy;
          }
          trace(c, buf);
        }
      }
      const rigAngle = (p, ph, am, tm, gait) => p.role === 'leg' ? (gait === 'hop' ? (p.ph ? -1 : 1) * Math.cos(ph) * .75 * am : gait === 'fly' ? .9 * am : Math.sin(ph + p.ph) * .52 * am) : p.role === 'head' || p.role === 'neck' ? (gait === 'fly' ? 0 : Math.sin(ph * 2) * .045 * am + Math.sin(tm * 1.3) * .025) : p.role === 'tail' ? Math.sin(tm * 7) * .16 * (am + .25) : p.role === 'ear' ? -.3 * Math.abs(Math.sin(ph)) * am + Math.sin(tm * 6 + p.ph) * .05 : p.role === 'trunk' ? Math.sin(tm * 5) * .16 * (am + .3) : 0;
      function drawRig(g, rig, ph, am, tm, fill, o) {
        o = o || {}; const sit = o.sit || 0;
        if (rig.extra) { g.strokeStyle = fill; g.lineWidth = 9; g.lineCap = 'round'; const e = rig.extra, w = Math.sin(tm * 6) * 9; g.beginPath(); g.moveTo(e[0][0], e[0][1]); g.quadraticCurveTo(e[1][0], e[1][1], e[2][0] + w, e[2][1]); g.stroke(); }
        for (let i = rig.parts.length - 1; i >= 0; i--) {
          const p = rig.parts[i], a = rigAngle(p, ph, am, tm, rig.gait); g.save(); g.translate(p.ax, p.ay + (sit ? sit * 58 : 0)); if (a) g.rotate(a);
          if (p.role === 'wing' && am) g.scale(1, lerp(1, .25 + .85 * Math.cos(ph + p.ph), am)); if (sit && p.role === 'leg') g.scale(1, 1 - .68 * sit);
          g.translate(-p.ax, -p.ay); g.fillStyle = o.far && p.role === 'leg' && p.ph ? o.far : fill; g.fill(p.path); g.restore();
        }
      }
      function eyeAt(g, rig, ph, am, tm, sit, f) { const h = rig.parts.find(p => p.role === 'head' || p.role === 'neck'), a = rigAngle(h, ph, am, tm, rig.gait); g.save(); g.translate(h.ax, h.ay + sit * 58); g.rotate(a); g.translate(rig.eye[0] - h.ax, rig.eye[1] - h.ay); f(g); g.restore(); }
      // 起き上がった影
      function shadowBeast(g, rig, x, y, z, sx, sy, ph, am, nt, a, over) {
        const R = Math.abs(sy) * 230; if (!over) { g.globalCompositeOperation = 'lighter'; halo(g, nt > .5 ? glowBlue : glowGold, x, y - z - R * .5, R * 1.15, (nt > .5 ? .6 : .4) * a); g.globalCompositeOperation = 'source-over'; }
        g.save(); g.translate(x, y - z); g.scale(sx, sy);
        const q = g.createLinearGradient(0, -260, 0, 0); const c0 = nt > .5 ? ['#f6f0ff', '#cdbcff'] : ['#7f4c9a', '#46285f'], sc = hex(nt > .5 ? '#8a78b8' : '#b07c7c'); q.addColorStop(0, rgb(mix(sc, hex(c0[0]), a))); q.addColorStop(1, rgb(mix(sc, hex(c0[1]), a)));
        drawRig(g, rig, ph, am, t, q);
        eyeAt(g, rig, ph, am, t, 0, g => { const bl = (t * 1.1) % 3 < .12; g.fillStyle = nt > .5 ? '#4a3a86' : '#fff6da'; oval(g, 0, 0, 7, bl ? 1.5 : 8); if (!bl) { g.fillStyle = nt > .5 ? '#fff' : '#3a1f4c'; oval(g, 1.8, -.5, nt > .5 ? 2.4 : 4, nt > .5 ? 3 : 5); } g.fillStyle = 'rgba(255,140,140,.6)'; oval(g, -6, 15, 8, 5); });
        g.restore();
      }
      function drawPile(g, a, wR) {
        const o = stones.map((s, i) => i).sort((a, b) => stones[a].h - stones[b].h);
        if (a === 1) { g.fillStyle = 'rgba(110,50,60,.22)'; for (const i of o) if (stones[i].h < 60) oval(g, BX + stones[i].x, BY - 4, ST[i][0] * .56, 11); }
        for (const i of o) {
          const s = stones[i], w = ST[i][0] + 16, h = ST[i][1] + 16, z = 1 - sway(s.wob) * .06; g.save(); g.translate(BX + s.x, BY - s.h); g.rotate(s.r + sway(s.wob) * .09); g.scale(2 - z, z);
          g.globalAlpha = a; g.drawImage(stoneImg[0][i], -w / 2, -h / 2, w, h); if (wR > .01) { g.globalAlpha = a * wR; g.drawImage(stoneImg[1][i], -w / 2, -h / 2, w, h); } g.restore();
        }
      }
      function beasts() {
        const out = [];
        if (phase === 'rise') { const p = clamp(pt / .55, 0, 1), k = 1 - Math.pow(1 - p, 3), ov = Math.sin(clamp(pt, 0, 1) * PI * 3) * .13 * (1 - clamp(pt, 0, 1)); out.push([rigs[puz.kind], puz.ox, puz.oy, Math.sin(p * PI) * 26, AS * puz.f * (1 - ov * .6), AS * (lerp(FS, 1, k) + ov), 0, 0]); }
        if (run) for (const m of run.mem) if (m.on && !m.done) { const k = depth(m.y) * m.s * AS * sm(m.on), sq = run.rig.gait === 'hop' ? (1 - m.z / 92) * .1 : 0; out.push([run.rig, m.x, m.y, m.z * k / AS, k * (Math.abs(m.face) < .42 ? .42 * (Math.sign(m.face) || 1) : m.face) * (1 + sq), k * (1 - sq), m.ph, 1]); }
        return out;
      }
      const shadowOf = (s, x, y, k, D, fl) => { sG.save(); sG.transform(1, 0, -D, -DY, x, y); sG.scale((fl || 1) * k, k); sG.drawImage(s.sil, -s.ax, -s.ay, s.w, s.h); sG.restore(); };
      function hullShadow(o, D) { const c = corners(o), dx = o.h * D, dy = o.h * DY, P = [[o.x, o.y], [c.rx, c.ry], [c.bx, c.by], [c.lx, c.ly]]; const Q = P.concat(P.map(p => [p[0] + dx, p[1] + dy])).sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (a, b, d) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); const lo = [], up = []; for (const p of Q) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (let i = Q.length - 1; i >= 0; i--) { const p = Q[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } sG.beginPath(); for (const p of lo.concat(up)) sG.lineTo(p[0], p[1]); sG.closePath(); sG.fill();
        if (o.dome || o.tower) { const r = o.tower ? 34 : Math.min(o.wl, o.wr) * .5, mx = (c.lx + c.rx) / 2, my = (o.y + c.by) / 2; sG.save(); sG.transform(1, 0, -D, -DY, mx + dx, my + dy); sG.beginPath(); sG.moveTo(-r, 0); sG.bezierCurveTo(-r, -r * .75, -r * .5, -r * 1.02, 0, -r * 1.3); sG.bezierCurveTo(r * .5, -r * 1.02, r, -r * .75, r, 0); sG.closePath(); sG.fill(); sG.restore(); } }
      const sway = k => Math.sin(k * PI * 5) * k;
      function palm(g, sil) { // 幹はゆるい S 字、葉は風でゆれる
        const bend = Math.sin(t * .8) * 6 + sway(kick.palm) * 16, tx = -16 + bend, ty = -PALM.h;
        if (sil) { g.strokeStyle = SH; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(22, ty * .5, tx, ty); g.stroke(); }
        else { for (const [w, c, d] of [[26, '#8d5334', 0], [17, '#b87848', -3], [6, '#e3b07a', -7]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(d, -4); g.quadraticCurveTo(22 + d, ty * .5, tx + d * .6, ty); g.stroke(); } g.strokeStyle = 'rgba(100,52,36,.35)'; g.lineWidth = 3; for (let i = 1; i < 11; i++) { const q = i / 11, x = 2 * q * (1 - q) * 22 + q * q * tx, y = 2 * q * (1 - q) * ty * .5 + q * q * ty; g.beginPath(); g.moveTo(x - 10, y - 2); g.quadraticCurveTo(x, y + 5, x + 10, y - 2); g.stroke(); } }
        for (const [a, k] of [[-2.75, .85], [-.38, .85], [-2.1, .9], [-1.05, .9], [2.72, .96], [.42, .96], [2.2, .8], [.95, .8]]) { g.save(); g.translate(tx, ty); const left = Math.abs(a) > PI / 2; g.rotate(a + Math.sin(t * 1.5 + a * 3) * .05 + sway(kick.palm) * .15); g.scale(k, left ? -k : k); g.drawImage(sil ? frond.sil : frond.img, -8, -30, 150, 60); g.restore(); }
        if (!sil) for (const [x, y] of [[-10, 8], [8, 11], [0, 18]]) { const q = g.createRadialGradient(tx + x - 4, ty + y - 4, 1, tx + x, ty + y, 11); q.addColorStop(0, '#ffcf8a'); q.addColorStop(1, '#a5562f'); g.fillStyle = q; oval(g, tx + x, ty + y, 10, 10); }
      }
      function drawSheep(g, s, D, sil) {
        const y = -Math.sin(sm(s.jump) * PI) * 34, bob = s.sit < .5 ? Math.abs(Math.sin(s.ph)) * 3 : Math.sin(t * 1.6 + s.ph) * 1;
        if (sil) { shadowOf(bodySheep, s.x, s.y - 2, 1, D, -s.f); return; }
        g.save(); g.translate(s.x, s.y + y); g.scale(-s.f, 1); const dn = s.sit * 12;
        g.strokeStyle = '#7a5560'; g.lineWidth = 7; g.lineCap = 'round'; for (const [x, p] of [[-16, 0], [-6, PI], [12, PI], [22, 0]]) { const a = Math.sin(s.ph * 2 + p) * 5 * (1 - s.sit); g.beginPath(); g.moveTo(x, -18 + dn); g.lineTo(x + a, -3 + s.sit * 1); g.stroke(); }
        g.translate(0, dn - bob); g.drawImage(bodySheep.img, -54, -66, 110, 84);
        g.translate(-34, -36 + s.sit * 5); g.rotate(-.06 + Math.sin(t * .9 + s.ph) * .05); g.fillStyle = '#6d4b58'; oval(g, 6, -10, 9, 4.5, .5); oval(g, -13, -9, 8, 4, -.5); const q = g.createRadialGradient(-8, -8, 2, -2, 0, 20); q.addColorStop(0, '#a57f86'); q.addColorStop(1, '#6d4b58'); g.fillStyle = q; oval(g, -3, 1, 13, 16, .12); g.fillStyle = '#fff'; oval(g, 0, -15, 10, 7);
        if (s.sit > .5 && s.zz || (t + s.ph) % 3.1 < .12) { g.strokeStyle = '#fff3e2'; g.lineWidth = 2.2; for (const x of [-8, 2]) { g.beginPath(); g.arc(x, -2, 3.2, .2, PI - .2); g.stroke(); } } else { g.fillStyle = '#fff'; oval(g, -8, -1, 3.4, 4); oval(g, 2, -1, 3.4, 4); g.fillStyle = '#33202c'; oval(g, -8.6, -.6, 1.9, 2.6); oval(g, 1.4, -.6, 1.9, 2.6); }
        g.restore();
      }
      function drawCamel(g) {
        const c = cam, k = .66, R = rigs.camel, z = -Math.sin(sm(c.jump) * PI) * 30; g.save(); g.translate(c.x, c.y + z - Math.abs(Math.sin(c.ph)) * 4 * c.mv); g.scale(k * c.f, k);
        const q = g.createLinearGradient(-40, -200, 30, 0); q.addColorStop(0, '#f7cf93'); q.addColorStop(.55, '#dd9f5e'); q.addColorStop(1, '#bd7845'); drawRig(g, R, c.ph, c.mv, t, q, { sit: c.sit, far: '#b9753f' });
        g.translate(0, c.sit * 58); // くら
        g.fillStyle = '#d8504a'; g.beginPath(); g.moveTo(-40, -160); g.quadraticCurveTo(-12, -206, 16, -174); g.quadraticCurveTo(34, -150, 34, -112); g.quadraticCurveTo(-6, -100, -46, -112); g.quadraticCurveTo(-46, -140, -40, -160); g.fill();
        g.strokeStyle = '#ffd66e'; g.lineWidth = 6; g.beginPath(); g.moveTo(-46, -120); g.quadraticCurveTo(-6, -108, 34, -120); g.stroke(); g.fillStyle = '#58c1b8'; for (const x of [-28, -6, 16]) oval(g, x, -138, 7, 7); g.fillStyle = 'rgba(255,255,255,.28)'; oval(g, -20, -172, 15, 7, -.7);
        g.translate(0, -c.sit * 58);
        eyeAt(g, R, c.ph, c.mv, t, c.sit, g => { g.strokeStyle = g.fillStyle = '#4a2c2a'; g.lineWidth = 3.4; g.lineCap = 'round'; if (c.sit > .6 || t % 4.1 < .13) { g.beginPath(); g.arc(0, -1, 5, .2, PI - .2); g.stroke(); } else { oval(g, 0, 0, 4.6, 5.8); g.fillStyle = '#fff'; oval(g, -1.4, -2, 1.7, 1.7); } g.fillStyle = 'rgba(240,120,100,.4)'; oval(g, 6, 12, 8, 5); g.strokeStyle = '#8a5236'; g.lineWidth = 2.6; g.beginPath(); g.arc(24, 12 + Math.sin(t * 5) * (c.sit > .5 ? 1.2 : 0), 7, .3, 2.2); g.stroke(); });
        g.restore();
      }
      function drawFlower(g, f) {
        const o = clamp(f.o, 0, 1.4), sw = Math.sin(t * 1.4 + f.x) * .07; g.save(); g.translate(f.x, f.y); g.scale(f.s, f.s); g.rotate(sw); g.strokeStyle = '#7d9a4d'; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(3, -10, 0, -18 - o * 5); g.stroke(); g.fillStyle = '#94b25a'; oval(g, 6, -6, 7, 3, -.5); oval(g, -6, -4, 6, 2.8, .5);
        g.translate(0, -20 - o * 5); const C = f.night ? ['#dfe6ff', '#aebcff'] : [['#ff8aa6', '#ffc0cd'], ['#ff9d4d', '#ffd08a'], ['#fff2f0', '#ffb7b0']][f.c];
        for (let k = 0; k < 6; k++) { g.save(); g.rotate(k / 6 * TAU + .3); g.fillStyle = C[k % 2]; oval(g, 0, -2 - o * 7, 2.6 + o * 3.2, 4 + o * 5); g.restore(); } g.fillStyle = f.night ? '#fff6c0' : '#ffd84d'; oval(g, 0, 0, 1.5 + o * 3.4, 1.5 + o * 3.4); g.restore();
      }
      function face(g, night, held2, lx, ly) {
        g.lineCap = 'round'; const c = night ? '#7a6248' : '#9c4a1a'; g.strokeStyle = g.fillStyle = c; g.lineWidth = 4.5; const happy = held2 || joy > 0, ex = lx * 5, ey = ly * 4;
        for (const d of [-1, 1]) { const x = d * 19 + ex, y = -4 + ey; if (happy && !night) { g.beginPath(); g.arc(x, y + 4, 7, PI * 1.12, PI * 1.88); g.stroke(); } else if (night && !happy || t % 4.3 < .13) { g.beginPath(); g.arc(x, y - 2, 7, .25, PI - .25); g.stroke(); } else { oval(g, x, y, 5, 6.5); g.fillStyle = '#fff'; oval(g, x - 1.5, y - 2.2, 1.9, 1.9); g.fillStyle = c; } }
        g.fillStyle = 'rgba(255,110,80,.38)'; for (const d of [-1, 1]) oval(g, d * 33 + ex * .6, 11 + ey * .6, 9, 6);
        g.beginPath(); if (happy) { g.fillStyle = '#c4512c'; g.moveTo(-11 + ex, 11 + ey); g.quadraticCurveTo(ex, 14 + ey, 11 + ex, 11 + ey); g.quadraticCurveTo(9 + ex, 27 + ey, ex, 27 + ey); g.quadraticCurveTo(-9 + ex, 27 + ey, -11 + ex, 11 + ey); g.fill(); } else { g.arc(ex, 9 + ey, 9, .3, PI - .3); g.stroke(); }
      }
      function drawBody(g, night, u, nt) {
        const p = arc(u), act = (night ? T >= 1 : T < 1) && !auto, x = p[0] + (act ? lean[0] : 0), y = p[1] + (act ? lean[1] : 0) + (held ? 0 : Math.sin(t * 1.7) * 3), pop = 1 + sunPop * .22 * Math.cos(sunPop * 9) + (held && act ? .09 : 0);
        const low = 1 - sm(Math.sin(PI * clamp(u, 0, 1)) / .45);
        g.globalCompositeOperation = 'lighter'; if (night) { halo(g, glowBlue, x, y, 230 * pop, .55); halo(g, glow, x, y, 105 * pop, .5); } else { halo(g, glowWarm, x, y, 250 + low * 190, .4 + low * .22); halo(g, glowGold, x, y, 150 * pop, .52); } g.globalCompositeOperation = 'source-over';
        g.save(); g.translate(x, y); const sq = clamp(vel * .05, -.1, .1), dir = Math.atan2(Math.sin(PI * u) * ARC.rx, -Math.cos(PI * u) * ARC.ry) - PI / 2; g.rotate(-dir); g.scale((1 + Math.abs(sq)) * pop, (1 - Math.abs(sq)) * pop); g.rotate(dir);
        const lx = lookT > 0 || held ? clamp((fx - x) / 200, -1, 1) : clamp((BX - x) / 500, -.8, .8), ly = lookT > 0 || held ? clamp((fy - y) / 200, -1, 1) : .5;
        if (!night) { const k = 1 + Math.sin(t * 2.2) * .03 + sunPop * .2; g.save(); g.rotate(t * .22 + T * 6); g.scale(k, k); g.drawImage(rays, -120, -120, 240, 240); g.restore(); g.drawImage(sunDisc, -70, -70, 140, 140); } else g.drawImage(moonDisc, -75, -78, 150, 150);
        face(g, night, held && act, lx, ly); g.restore();
      }
      const star4 = (g, x, y, r, a) => { g.beginPath(); for (let i = 0; i < 8; i++) { const q = a + i * PI / 4, d = i % 2 ? r * .3 : r; g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } g.closePath(); g.fill(); };

      function draw(g) {
        const C = dayColors(T), u = uNow(), E = elev(), nt = sm((-E + .02) / .26), str = sm(Math.abs(E) / .17), D = slope(u) + Math.sin(t * 8) * .3 * sm(dance * 3) * sm((1 - dance) * 12);
        /* 空 */
        let q = g.createLinearGradient(0, BLEED.y, 0, 420); q.addColorStop(0, rgb(C.top)); q.addColorStop(.55, rgb(C.mid)); q.addColorStop(1, rgb(C.low)); g.fillStyle = q; g.fillRect(X0, BLEED.y, BLEED.w, 520);
        if (nt > .01) { g.globalAlpha = nt; g.drawImage(starLayer, X0, BLEED.y, BLEED.w, SKYH); g.fillStyle = '#fffbe2'; for (const s of TW) { const a = .5 + .5 * Math.sin(t * s[4] + s[3]); g.globalAlpha = nt * a; star4(g, s[0], s[1], s[2] * (.5 + a * .6), .3); } g.globalAlpha = 1; }
        const pink = clamp(1 - Math.abs(E) / .5, 0, 1); for (const c of CLOUDS) { const x = X0 - 320 + ((c[0] + 560 + t * c[3]) % (BLEED.w + 340)), w = 300 * c[2], h = 120 * c[2]; g.globalAlpha = lerp(.92, .16, nt) * (1 - pink * .75); g.drawImage(cloudW, x, c[1] - h, w, h); if (pink > .02) { g.globalAlpha = pink * lerp(.95, .35, nt); g.drawImage(cloudP, x, c[1] - h, w, h); } } g.globalAlpha = 1;
        // 太陽の通り道（針金のレールと玉）
        g.lineCap = 'round'; const rail = (w, c, dy) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(ARC.cx, ARC.cy + dy, ARC.rx, ARC.ry, 0, PI, TAU); g.lineTo(ARC.cx + ARC.rx, ARC.cy + 60); g.moveTo(ARC.cx - ARC.rx, ARC.cy + dy); g.lineTo(ARC.cx - ARC.rx, ARC.cy + 60); g.stroke(); };
        rail(11, nt > .5 ? 'rgba(20,24,80,.22)' : 'rgba(70,90,150,.16)', 4); rail(8, nt > .5 ? 'rgba(170,180,235,.62)' : 'rgba(255,246,214,.9)', 0); rail(2.4, 'rgba(255,255,255,.75)', -2);
        for (let i = 1; i < 12; i++) { const p = arc(i / 12), d = Math.abs(i / 12 - u), b = sm(1 - d / .2); g.fillStyle = nt > .5 ? '#c9d0ff' : '#ffd98c'; oval(g, p[0], p[1], 7 + b * 4, 7 + b * 4); g.fillStyle = 'rgba(255,255,255,.85)'; oval(g, p[0] - 2.4, p[1] - 2.6, 2.4 + b, 2.4 + b); }
        if (T < 1.12) drawBody(g, false, T, nt); else if (T > 1.88) drawBody(g, false, T - 2, nt);
        if (T > .88) drawBody(g, true, T - 1, nt); else if (T < .12) drawBody(g, true, T + 1, nt);
        // 遠い砂丘
        for (const [y, k, f, ph] of [[372, .5, .0043, .6], [388, .24, .0061, 2.9]]) { g.fillStyle = rgb(mix(mix([246, 190, 130], [255, 255, 255], .1).map((v, i) => v * C.tint[i] / 255), C.low, k)); g.beginPath(); g.moveTo(X0, 450); for (let x = X0; x <= X1 + 30; x += 30) g.lineTo(x, y + 13 * Math.sin(x * f + ph) + 6 * Math.sin(x * f * 2.7 + ph)); g.lineTo(X1 + 30, 450); g.closePath(); g.fill(); }
        /* 丘の上の影の友だち */
        for (const m of parade) { const y = ridge(m.x) + 4, k = .23 * sm(m.s); g.save(); g.translate(m.x, y - (m.fly ? 34 + Math.sin(t * 1.5 + m.x * .01) * 7 : 0)); g.scale(k * m.f, k); const c = rgb(mix(mix([104, 58, 110], C.top, .25), [235, 232, 255], nt * .75)); drawRig(g, rigs[m.kind], m.fly ? t * 7 : m.ph, m.fly ? 1 : .6, t, c); g.restore(); }
        /* 地面と影 */
        g.drawImage(ground, X0, GTOP, BLEED.w, Y1 - GTOP);
        if (inA > .01) { const k = sm(inA), w = IW / IK, h = 300 / IK; g.globalAlpha = k * .95; g.drawImage(inlay, puz.ox - IW / 2 / IK, puz.oy - 284 / IK, w, h); g.globalAlpha = 1; }
        sG.setTransform(1, 0, 0, 1, 0, 0); sG.clearRect(0, 0, shC.width, shC.height); sG.setTransform(SK, 0, 0, SK, -X0 * SK, -GTOP * SK); sG.fillStyle = SH;
        for (const o of HOUSES) hullShadow(o, D);
        sG.save(); sG.transform(1, 0, -D, -DY, PALM.x, PALM.y); palm(sG, true); sG.restore(); sG.fillStyle = SH;
        shadowOf(cactA, 62, 868, 1, D); shadowOf(cactB, 908, 508, .36, D); shadowOf(pots, 1322, 1012, .84, D); shadowOf(buddySil, 206, 962, 1.2, D); for (const s of SHEEP) drawSheep(sG, s, D, true);
        sG.save(); sG.transform(1, 0, -D, -DY, cam.x, cam.y); sG.scale(.66 * cam.f, .66); drawRig(sG, rigs.camel, cam.ph, cam.mv, t, SH, { sit: cam.sit }); sG.restore(); sG.fillStyle = SH;
        if (run) for (const m of run.mem) if (m.on && !m.done) { const k = depth(m.y) * m.s * AS * .9; oval(sG, m.x, m.y, 92 * k * (1 - m.z * .002), 20 * k * (1 - m.z * .002)); }
        if (pileSh > .01) { pilePath(sG, 0, 0); sG.fill(); }
        g.globalAlpha = lerp(.46, .5, nt) * str + (phase === 'lock' ? .2 : 0); g.drawImage(shC, X0, GTOP, BLEED.w, Y1 - GTOP); g.globalAlpha = 1;
        for (const f of FL) if (f.y < 812) drawFlower(g, f);
        /* 家 */
        g.drawImage(objL, X0, OTOP, BLEED.w, OH); const wR = lerp(.5, sm((u - .28) / .44), str); if (wR > .004) { g.globalAlpha = wR; g.drawImage(objR, X0, OTOP, BLEED.w, OH); g.globalAlpha = 1; }
        /* 手前ほどあとに描く */
        const L = [];
        L.push([PALM.y, () => { g.save(); g.translate(PALM.x, PALM.y); palm(g, false); g.restore(); }]);
        L.push([508, () => { g.save(); g.translate(908, 508); g.rotate(sway(kick.cact) * .08); put(g, cactB, 0, 0, .36); g.restore(); }]); L.push([868, () => { g.save(); g.translate(62, 868); g.rotate(sway(kick.cact) * .1); put(g, cactA, 0, 0, 1); g.restore(); }]);
        L.push([1012, () => put(g, pots, 1322, 1012, .84, 1 + sway(kick.pots) * .06, 1 - sway(kick.pots) * .08)]); L.push([cam.y, () => drawCamel(g)]); for (const s of SHEEP) L.push([s.y, () => drawSheep(g, s, D, false)]);
        L.push([BY, () => drawPile(g, 1, wR)]);
        const bp = bodyPos(), lk = run ? [run.mem[0].x, run.mem[0].y - 100] : phase !== 'play' ? [puz.ox, puz.oy - 60] : lookT > 0 && !held ? [fx, fy] : bp;
        const j = joy > 0 ? 1 : 0, budO = { x: 206, y: 962 - (j ? Math.abs(Math.sin(t * 7)) * 26 : 0) - Math.sin(sm(kick.bud) * PI) * 40 - Math.sin(t * 2) * 1.5, s: 1.2, lookX: clamp((lk[0] - 206) / 260, -1, 1), lookY: clamp((lk[1] - 880) / 260, -1, 1), joy: j ? 1 : Math.max(kick.bud, near * .5), blink: nt > .6 && !j && !held ? t % 5 < 3.2 : t % 3.6 < .13, tilt: Math.sin(t * 1.1) * .02 };
        L.push([962, () => api.buddy(g, budO)]);
        if (run || phase === 'rise') { const B = beasts(); for (const b of B) L.push([b[2], () => shadowBeast(g, ...b, nt, phase === 'rise' && b === B[0] ? sm(pt / .35) : 1)]); }
        for (const f of FL) if (f.y >= 812) L.push([f.y, () => drawFlower(g, f)]);
        L.sort((a, b) => a[0] - b[0]); for (const o of L) o[1]();
        /* 昼夜の色をかける。太陽の側がすこし明るい */
        { const s = lerp(0, (u - .5) * 2, .8), a = mix(C.tint, [255, 236, 200], .22 * str), b = mix(C.tint, [60, 40, 110], .1 + .1 * Math.abs(s)); const paint = c => { const q = c.createLinearGradient(X0, 0, X1, 200); q.addColorStop(0, rgb(s < 0 ? a : b)); q.addColorStop(.5, rgb(C.tint)); q.addColorStop(1, rgb(s < 0 ? b : a)); c.fillStyle = q; };
          tG.setTransform(1, 0, 0, 1, 0, 0); tG.globalCompositeOperation = 'copy'; tG.drawImage(mask, 0, 0, tintC.width, tintC.height); tG.globalCompositeOperation = 'source-in'; tG.setTransform(mk, 0, 0, mk, -X0 * mk, -OTOP * mk); paint(tG); tG.fillRect(X0, OTOP, BLEED.w, MH);
          const m = g.getTransform(), sy = (Math.round(m.d * SEAM + m.f) - m.f) / m.d; // 継ぎ目を画素の境に合わせる
          g.globalCompositeOperation = 'multiply'; g.save(); g.beginPath(); g.rect(X0, OTOP, BLEED.w, sy - OTOP); g.clip(); g.drawImage(tintC, X0, OTOP, BLEED.w, MH); g.restore(); paint(g); g.fillRect(X0, sy, BLEED.w, Y1 - sy);
          if (nt > .01) { // 月明かりの青
            const c = `rgb(${2 * nt | 0},${11 * nt | 0},${42 * nt | 0})`; tG.fillStyle = c; tG.fillRect(X0, OTOP, BLEED.w, MH); g.globalCompositeOperation = 'lighter'; g.save(); g.beginPath(); g.rect(X0, OTOP, BLEED.w, sy - OTOP); g.clip(); g.drawImage(tintC, X0, OTOP, BLEED.w, MH); g.restore(); g.fillStyle = c; g.fillRect(X0, sy, BLEED.w, Y1 - sy);
          } g.globalCompositeOperation = 'source-over'; }
        /* 灯り */
        g.globalCompositeOperation = 'lighter';
        for (const l of LIGHTS) { const a = Math.max(sm((nt - l.th) / .15), sm(l.tap * 2)); if (a > .01) halo(g, glowWarm, l.x, l.y, 70, a * (.5 + .06 * Math.sin(t * 3 + l.x))); }
        for (const o of HOUSES) if (o.door && nt > .3) { const L2 = o.door[0] === 'L', x = L2 ? o.x - (o.wl - o.door[1] - 17) * KX : o.x + (o.door[1] + 17) * KX, y = L2 ? o.y - (o.wl - o.door[1] - 17) * KY : o.y - (o.door[1] + 17) * KY; g.save(); g.translate(x + (L2 ? -14 : 14), y + 14); g.scale(1, .42); halo(g, glowWarm, 0, 0, 84, sm((nt - .3) / .4) * .5); g.restore(); }
        for (const f of FL) if (f.night && nt > .1) halo(g, glowBlue, f.x, f.y - 26 * f.s, 34, f.o * nt * .55);
        g.globalCompositeOperation = 'source-over';
        for (const l of LIGHTS) { const a = Math.max(sm((nt - l.th) / .15), sm(l.tap * 2)); if (a > .01) { g.save(); wallT(g, l.o, l.s); g.globalAlpha = a; g.fillStyle = '#ffd873'; archPath(g, l.lx, l.ly, 22, 34); g.fill(); g.fillStyle = 'rgba(190,100,40,.7)'; g.fillRect(l.lx + 9.5, l.ly + 1, 3, 32); g.fillRect(l.lx, l.ly + 18, 22, 3); g.restore(); } }
        /* 影がそろいそうになると、ふちが光る */
        const gl = phase === 'lock' ? 1 : near * str; if (gl > .02 && pileSh > .5) {
          const gx = puz.ox - IW / 2, gy = puz.oy - 300; gG.setTransform(1, 0, 0, 1, 0, 0); gG.globalCompositeOperation = 'source-over'; gG.clearRect(0, 0, IW, 340); pilePath(gG, gx, gy); gG.lineJoin = 'round'; const pu = .75 + .25 * Math.sin(t * 7);
          for (const [w, a] of [[34, .1], [22, .2], [12, .42], [6, .9]]) { gG.strokeStyle = `rgba(255,214,110,${(a * pu).toFixed(3)})`; gG.lineWidth = w; gG.stroke(); }
          gG.globalCompositeOperation = 'destination-out'; gG.fillStyle = '#000'; gG.fill();
          if (gl > .5) { gG.globalCompositeOperation = 'source-over'; const m = sm((gl - .5) * 2), z = gG.createLinearGradient(0, 60, 0, 310); z.addColorStop(0, `rgba(255,190,90,${((phase === 'lock' ? .22 : .14) * m * pu).toFixed(3)})`); z.addColorStop(1, `rgba(255,120,120,${(.12 * m).toFixed(3)})`); gG.fillStyle = z; gG.fill(); }
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = gl; g.drawImage(glC, gx, gy, IW, 340); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        } else if (phase === 'play' && inA > .9) { const w = (t * .35) % 2.2; if (w < 1) { g.fillStyle = '#fffbe6'; for (let i = 0; i < 3; i++) { const o = puz.tgt[i * 2], k = ((t * .35 / 2.2 | 0) * 7 + i * 9) % N; g.globalAlpha = Math.sin(w * PI) * .9; star4(g, puz.ox + o[k * 2], puz.oy + o[k * 2 + 1], 11 * Math.sin(w * PI), t); } g.globalAlpha = 1; } }
        /* 光のすじ: 太陽 → 積み石 → 影 */
        const beam = phase === 'lock' ? sm(pt / .3) : phase === 'rise' ? .75 - .75 * sm((pt - .1) / .7) : 0; if (beam > .01) { g.save(); g.globalCompositeOperation = 'lighter'; q = g.createLinearGradient(bp[0], bp[1], puz.ox, puz.oy); q.addColorStop(0, 'rgba(255,232,160,0)'); q.addColorStop(.13, `rgba(255,232,160,${(.03 * beam).toFixed(3)})`); q.addColorStop(.24, `rgba(255,232,160,${(.17 * beam).toFixed(3)})`); q.addColorStop(.6, `rgba(255,226,150,${(.09 * beam).toFixed(3)})`); q.addColorStop(1, 'rgba(255,220,140,.02)'); g.fillStyle = q; for (const k of [1.1, .9, .68, .44]) { g.beginPath(); g.moveTo(bp[0] - 26 * k, bp[1]); g.lineTo(bp[0] + 26 * k, bp[1]); g.lineTo(puz.ox + 235 * k, puz.oy - 40); g.quadraticCurveTo(puz.ox, puz.oy + 40, puz.ox - 235 * k, puz.oy - 40); g.closePath(); g.fill(); } halo(g, glowGold, puz.ox, puz.oy - 90, 330, (phase === 'rise' ? .3 : .1) * beam); g.restore(); }
        // 夜も広場の石絵と積み石は見えるように、月明かりでうっすら浮かせる
        if (nt > .05) { if (inA > .01) { g.globalAlpha = .2 * nt * sm(inA); g.drawImage(inlay, puz.ox - IW / 2 / IK, puz.oy - 284 / IK, IW / IK, 300 / IK); g.globalAlpha = 1; } drawPile(g, .34 * nt, wR); }
        // 夜の影の動物は月の色に光る（石の山の後ろを通るときは重ねない）
        if (nt > .05 && (run || phase === 'rise')) { const B = beasts(); for (const b of B) { const a = Math.max(sm((b[2] - 650) / 50), sm((Math.abs(b[1] - BX) - 150) / 70)) * nt; if (a > .02) { g.save(); g.globalAlpha = a; shadowBeast(g, ...b, nt, phase === 'rise' && b === B[0] ? sm(pt / .35) : 1, true); g.restore(); } } }
        if (nt > .05) api.buddy(Object.assign(g, { globalAlpha: nt * .42 }), budO); g.globalAlpha = 1;
        /* 粒 */
        const du = [250, 214, 164].map((v, i) => v * lerp(C.tint[i], 235, nt * .6) / 255), PC = [['#ff8aa6', '#ffd08a', '#fff2f0'], ['#ffe27a', '#fff6cf', '#ffb0c0']];
        for (const p of parts) { const k = p.t / p.d; if (p.k === 0) { g.fillStyle = rgb(du, (1 - k) * .75); oval(g, p.x, p.y, p.r * (.6 + k), p.r * (.5 + k * .7)); } else if (p.k === 1) { g.globalAlpha = 1 - k * k; g.fillStyle = PC[1][p.c]; star4(g, p.x, p.y, p.r * (1 - k * .5), p.a + p.t * 3); g.globalAlpha = 1; } else { g.save(); g.globalAlpha = 1 - k * k; g.translate(p.x, p.y); g.rotate(p.a + p.t * 3); g.scale(1, .4 + .6 * Math.abs(Math.cos(p.t * 4 + p.a))); g.fillStyle = PC[0][p.c]; oval(g, 0, 0, p.r, p.r * .62); g.restore(); } }
        for (const r of rings) { g.strokeStyle = `rgba(255,252,232,${((1 - r.t) * .85).toFixed(3)})`; g.lineWidth = 6 * (1 - r.t) + 1; g.beginPath(); g.ellipse(r.x, r.y, 16 + r.t * 52, (16 + r.t * 52) * r.k, 0, 0, TAU); g.stroke(); }
      }

      /* ---------- 指 ---------- */
      function grab(x, y) { held = true; seek = false; armed = true; uT = project(x, y); sunPop = Math.max(sunPop, .7); sfx.tone({ f: T < 1 ? 523.25 : 392, to: T < 1 ? 659.25 : 440, dur: .18, type: 'sine', vol: .14 }); }
      function touchThing(x, y) { // 的を外したタップへの小さな返事
        const on = (cx, cy, r) => Math.hypot(x - cx, y - cy) < r; rings.push({ x, y, t: 0, k: y > 430 ? .5 : 1 }); if (rings.length > 8) rings.shift();
        for (const s of SHEEP) if (on(s.x, s.y - 30, 62)) { s.jump = 1; s.sit = 0; sfx.tone({ f: 440, to: 392, dur: .16, type: 'triangle', vol: .12 }); return; }
        if (on(206, 900, 82)) { kick.bud = 1; sfx.tone({ f: 659, to: 880, dur: .14, vol: .14 }); return; }
        if (on(cam.x, cam.y - 60, 82)) { cam.jump = 1; cam.sit = 0; sfx.tone({ f: 220, to: 262, dur: .24, type: 'triangle', vol: .14 }); return; }
        if (Math.abs(x - BX) < 130 && y > BY - 260 && y < BY + 12) { for (const s of stones) if (s.k >= 1) s.wob = 1; sfx.tone({ f: 523, dur: .1, vol: .1 }); sfx.tone({ f: 659, dur: .1, vol: .1, delay: .07 }); return; }
        if (on(PALM.x, PALM.y - PALM.h, 120)) { kick.palm = 1; sfx.noise({ f: 1600, dur: .25, vol: .05 }); return; }
        if (on(62, 770, 95) || on(908, 470, 50)) { kick.cact = 1; sfx.tone({ f: 294, to: 330, dur: .16, type: 'triangle', vol: .12 }); return; }
        if (on(1322, 960, 80)) { kick.pots = 1; sfx.tone({ f: 880, dur: .4, vol: .1 }); return; }
        let hit = null, hd = 95; for (const l of LIGHTS) { const d = Math.hypot(l.x - x, l.y - y); if (d < hd) { hd = d; hit = l; } }
        if (hit) { for (const l of LIGHTS) if (l.o === hit.o) l.tap = 1; sfx.tone({ f: 587, dur: .3, type: 'triangle', vol: .1 }); return; }
        if (y > 430) { puff(x, y, 6, 110); sfx.noise({ f: 700, to: 400, dur: .12, vol: .06 }); for (const f of FL) if (on(f.x, f.y - 20, 70)) { f.v += 9; petal(f.x, f.y - 20, 1); } }
        else { twinkle(x, y, 5, 90); sunPop = Math.max(sunPop, .5); sfx.tone({ f: 784, dur: .2, vol: .08 }); }
      }
      return {
        update, draw,
        down(p) { fx = p.x; fy = p.y; lookT = 2.5; touchT = 0; seek = true; const b = bodyPos(); if (!auto && Math.hypot(p.x - b[0], p.y - b[1]) < 128) { grab(p.x, p.y); rings.push({ x: p.x, y: p.y, t: 0, k: 1 }); if (rings.length > 8) rings.shift(); } else touchThing(p.x, p.y); },
        move(p) {
          fx = p.x; fy = p.y; lookT = 2.5; touchT = 0;
          if (held) { const u = project(p.x, p.y), v = u - uNow(); if (phase !== 'lock') uT = u; if (Math.abs(v) > .001) armed = true; }
          else if (seek && !auto) { const b = bodyPos(), n = Math.max(1, Math.ceil(Math.hypot(p.x - p.px, p.y - p.py) / 40)); for (let i = 1; i <= n; i++) if (Math.hypot(lerp(p.px, p.x, i / n) - b[0], lerp(p.py, p.y, i / n) - b[1]) < 84) { grab(p.x, p.y); break; } }
        },
        up() { held = false; seek = false; },
        hint() {
          if (auto || phase !== 'play' || stones.some(s => s.k < 1)) return null;
          const u = uNow(), d = puz.u0 - u, a = Math.abs(d), st = a < .02 ? (u < .5 ? .12 : -.12) : a < .24 ? d : Math.sign(d) * .165, n = 8, path = [];
          for (let i = 0; i <= n; i++) { const p = arc(u + st * i / n); path.push([Math.round(p[0]), Math.round(p[1])]); }
          return { path, ms: Math.round(600 + Math.abs(st) * 5200) };
        },
        state() { return { T: +T.toFixed(4), night: T >= 1, u: +uNow().toFixed(4), goal: +puz.u0.toFixed(3), kind: puz.kind, phase, near: +near.toFixed(2), found, friends: parade.length, flowers: +(FL.reduce((s, f) => s + f.o, 0)).toFixed(2), sheep: SHEEP.map(s => Math.round(s.x)), camel: Math.round(cam.x), t: +t.toFixed(1) }; },
      };
    },

    /* ---------- 小窓 ---------- */
    thumb(g, t) {
      const T = (t * .2) % 2, u = T < 1 ? T : T - 1, C = dayColors(T), E = Math.sin(PI * T), nt = sm((-E + .02) / .26), D = slope(u), str = sm(Math.abs(E) / .2), tn = c => rgb(hex(c).map((v, i) => v * C.tint[i] / 255 + nt * [2, 11, 42][i]));
      let q = g.createLinearGradient(0, 0, 0, 120); q.addColorStop(0, rgb(C.top)); q.addColorStop(.6, rgb(C.mid)); q.addColorStop(1, rgb(C.low)); g.fillStyle = q; g.fillRect(0, 0, 300, 125);
      const dot = (x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); };
      if (nt > .05) { g.fillStyle = `rgba(255,250,220,${nt.toFixed(2)})`; for (const [x, y] of [[40, 30], [92, 58], [150, 20], [214, 52], [262, 28], [182, 70]]) dot(x, y, 2.4, 2.4); }
      g.strokeStyle = nt > .5 ? 'rgba(190,200,255,.5)' : 'rgba(255,248,220,.8)'; g.lineWidth = 4; g.beginPath(); g.ellipse(150, 118, 118, 84, 0, PI, TAU); g.stroke();
      const sx = 150 - 118 * Math.cos(PI * u), sy = 118 - 84 * Math.sin(PI * u);
      if (T < 1) { g.fillStyle = '#ff9f2e'; g.beginPath(); for (let i = 0; i < 20; i++) { const a = t * .5 + i / 20 * TAU, r = i % 2 ? 24 : 34; g.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = '#ffdc5c'; dot(sx, sy, 23, 23); g.fillStyle = 'rgba(255,255,235,.6)'; dot(sx - 7, sy - 8, 8, 6); }
      else { g.fillStyle = 'rgba(170,190,255,.28)'; dot(sx, sy, 32, 32); g.fillStyle = '#fdf2c0'; dot(sx, sy, 22, 22); g.fillStyle = 'rgba(214,186,130,.55)'; dot(sx + 7, sy + 6, 5, 4); dot(sx - 8, sy - 4, 4, 3); }
      q = g.createLinearGradient(0, 105, 0, 210); q.addColorStop(0, tn('#ffdca6')); q.addColorStop(1, tn('#e39c62')); g.fillStyle = q; g.beginPath(); g.moveTo(0, 210); g.lineTo(0, 118); g.quadraticCurveTo(80, 100, 160, 114); g.quadraticCurveTo(230, 124, 300, 108); g.lineTo(300, 210); g.closePath(); g.fill();
      // 影
      const sh = (x, y, w, h) => { const dx = h * D * .95, dy = h * .36; g.moveTo(x, y - 8); g.lineTo(x + w, y - 8); g.lineTo(x + w, y); g.lineTo(x + w + dx, y + dy); g.lineTo(x + dx, y + dy); g.lineTo(x, y); g.closePath(); };
      g.fillStyle = `rgba(84,36,84,${(.5 * str).toFixed(3)})`; g.beginPath(); sh(96, 158, 84, 58); sh(196, 154, 30, 88); g.fill();
      const lw = 1 - sm((u - .28) / .44), wall = (x, y, w, h) => { const wl = w * .55; g.fillStyle = tn(lw > .5 ? '#fff6e4' : '#d3a68c'); g.fillRect(x, y - h, wl, h); g.fillStyle = tn(lw > .5 ? '#d3a68c' : '#fff6e4'); g.fillRect(x + wl, y - h, w - wl, h); };
      wall(196, 154, 30, 88); g.fillStyle = tn('#4fb3b0'); g.beginPath(); g.ellipse(211, 66, 16, 18, 0, PI, TAU); g.fill();
      wall(96, 158, 84, 58); g.fillStyle = tn('#e2834f'); g.beginPath(); g.ellipse(138, 100, 26, 24, 0, PI, TAU); g.fill();
      g.fillStyle = tn('#3f9ea3'); g.beginPath(); g.moveTo(152, 158); g.lineTo(152, 134); g.arc(161, 134, 9, PI, 0); g.lineTo(170, 158); g.closePath(); g.fill();
      if (nt > .3) { for (const [x, y, r] of [[118, 128, 34], [211, 92, 28]]) { q = g.createRadialGradient(x, y, 4, x, y, r); q.addColorStop(0, 'rgba(255,200,90,.6)'); q.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = q; dot(x, y, r, r); } } g.fillStyle = nt > .3 ? '#ffd873' : tn('#6b5276'); g.fillRect(110, 118, 16, 20); g.fillRect(205, 84, 12, 16);
    },
  });
})();
