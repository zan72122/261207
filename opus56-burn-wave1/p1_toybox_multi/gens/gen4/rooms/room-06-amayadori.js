// 06 大きな葉っぱの傘で雨宿り
// 主役は「雨をはじく葉」。雨すじが葉に当たると銀の玉になり、集まって育ち、葉の傾きと勢いで縁からこぼれる。
(() => {
  const TAU = Math.PI * 2, R = 262, D = 96, GY = 868, REST = 540, STEM = 289, FS = 1.2, PS = 1.2, DOOR = 1172;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;

  /* ================= 葉の形（中心原点。左右 ±R、奥行き ±D） ================= */
  const HALF = [[.10, -1.02, .42, -1.12, .67, -.88], [.92, -.64, 1.06, -.22, .98, .12], [.90, .50, .54, .74, .27, .90], [.14, .98, .06, 1.06, 0, 1.24]], TOP = -.64;
  function outline(g, rx, ry, dy = 0) {
    g.beginPath(); g.moveTo(0, TOP * ry + dy);
    for (const q of HALF) g.bezierCurveTo(q[0] * rx, q[1] * ry + dy, q[2] * rx, q[3] * ry + dy, q[4] * rx, q[5] * ry + dy);
    for (let i = 3; i >= 0; i--) { const q = HALF[i], e = i ? HALF[i - 1].slice(4) : [0, TOP]; g.bezierCurveTo(-q[2] * rx, q[3] * ry + dy, -q[0] * rx, q[1] * ry + dy, -e[0] * rx, e[1] * ry + dy); }
    g.closePath();
  }
  // 横位置ごとの奥の縁・手前の縁（玉が縁を越えたかの判定に使う）
  const N = 48, BACK = new Array(N + 1).fill(0), FRONT = new Array(N + 1).fill(0);
  { let p = [0, TOP]; for (const q of HALF) { for (let i = 0; i <= 60; i++) { const t = i / 60, u = 1 - t, x = u * u * u * p[0] + 3 * u * u * t * q[0] + 3 * u * t * t * q[2] + t * t * t * q[4], y = u * u * u * p[1] + 3 * u * u * t * q[1] + 3 * u * t * t * q[3] + t * t * t * q[5]; const b = clamp(Math.round(x * N), 0, N); if (y < .1) BACK[b] = Math.min(BACK[b], y); if (y > -.1) FRONT[b] = Math.max(FRONT[b], y); } p = [q[4], q[5]]; }
    for (let i = 1; i <= N; i++) { if (!BACK[i]) BACK[i] = BACK[i - 1] * .8; if (!FRONT[i]) FRONT[i] = FRONT[i - 1] * .8; } BACK[0] = TOP; }
  const at = (T, a) => { const u = Math.min(1, Math.abs(a) / R) * N, i = Math.floor(u); return lerp(T[i], T[Math.min(N, i + 1)], u - i) * D; };

  function paintLeaf(g, k, tex) {   // 主役の葉（焼き込み用）
    const { alpha } = k, A = [0, -.26 * D];
    outline(g, R, D, 10); g.fillStyle = '#17603f'; g.fill(); outline(g, R, D, 5); g.fillStyle = '#2b8a4b'; g.fill();
    g.save(); outline(g, R, D); g.clip();
    g.save(); g.scale(1, .5); const c = g.createRadialGradient(-40, -70, 8, 0, 10, R * 1.08); c.addColorStop(0, '#f0ffa6'); c.addColorStop(.22, '#c4f277'); c.addColorStop(.55, '#7edb57'); c.addColorStop(.85, '#46bf52'); c.addColorStop(1, '#2aa551'); g.fillStyle = c; g.fillRect(-R * 1.2, -D * 4, R * 2.4, D * 9); g.restore();
    const E = [[.10, -1.0], [.44, -1.08], [.82, -.74], [1.02, -.12], [.90, .50], [.50, .86], [0, 1.3]];
    // 葉脈の間のふくらみ（片側が明るく、片側が暗い）
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      const p = E[i], q = E[i + 1], px = p[0] * R * s, py = p[1] * D, qx = q[0] * R * s, qy = q[1] * D;
      const mx = (px + qx) / 2, my = (py + qy) / 2, h = g.createLinearGradient(lerp(A[0], px, .7), lerp(A[1], py, .7), lerp(A[0], qx, .7), lerp(A[1], qy, .7));
      const lit = s < 0 ? 1 : .72; h.addColorStop(0, 'rgba(9,94,52,.26)'); h.addColorStop(.3, `rgba(232,255,150,${.30 * lit})`); h.addColorStop(.62, 'rgba(120,220,90,.04)'); h.addColorStop(1, 'rgba(8,90,55,.34)');
      g.fillStyle = h; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(px * 1.2, py * 1.2); g.lineTo(mx * 1.5, my * 1.5); g.lineTo(qx * 1.2, qy * 1.2); g.closePath(); g.fill();
      // 細い脈
      g.lineWidth = 1.5; g.lineCap = 'round';
      for (let j = 1; j < 6; j++) { const u = .2 + j * .135, x0 = lerp(A[0], px, u), y0 = lerp(A[1], py, u), x1 = lerp(A[0], qx, u + .1), y1 = lerp(A[1], qy, u + .1), bx = lerp((x0 + x1) / 2, px * .6 + qx * .6, .22), by = lerp((y0 + y1) / 2, py * .6 + qy * .6, .22); g.strokeStyle = 'rgba(8,88,54,.22)'; g.beginPath(); g.moveTo(x0, y0 + 1.6); g.quadraticCurveTo(bx, by + 1.6, x1, y1 + 1.6); g.stroke(); g.strokeStyle = 'rgba(232,255,176,.34)'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(bx, by, x1, y1); g.stroke(); }
    }
    if (tex) { k.texture(g, 'felt', -R - 10, -D * 1.3, R * 2 + 20, D * 2.8, .42); }
    // 太い脈（先細り、下に影）
    const vein = (x, y, w) => { for (const z of [1, 0]) { const l = Math.hypot(x - A[0], y - A[1]), nx = -(y - A[1]) / l * w, ny = (x - A[0]) / l * w, cx = (x + A[0]) / 2 + (x < 0 ? -6 : 6), cy = (y + A[1]) / 2 - 7, o = z * 3.4; g.fillStyle = z ? 'rgba(8,82,50,.42)' : '#e9ffb4'; g.beginPath(); g.moveTo(A[0] + nx, A[1] + ny + o); g.quadraticCurveTo(cx + nx * .6, cy + ny * .6 + o, x, y + o); g.quadraticCurveTo(cx - nx * .6, cy - ny * .6 + o, A[0] - nx, A[1] - ny + o); g.fill(); } };
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) vein(E[i][0] * R * s * .97, E[i][1] * D * .97, i === 0 ? 2 : 3.6); vein(0, D * 1.2, 4.6);
    // まん中のくぼみ
    g.save(); g.translate(A[0], A[1]); g.scale(1, .46); let q = g.createRadialGradient(0, 4, 2, 0, 0, 46); q.addColorStop(0, 'rgba(250,255,214,.95)'); q.addColorStop(.35, 'rgba(226,252,150,.65)'); q.addColorStop(1, 'rgba(200,245,120,0)'); g.fillStyle = q; g.fillRect(-60, -60, 120, 120); g.restore();
    // 縁の光と、手前へ落ちる暗さ
    g.save(); g.scale(1, .4); q = g.createRadialGradient(0, -60, R * .62, 0, 0, R * 1.1); q.addColorStop(0, 'rgba(10,80,60,0)'); q.addColorStop(1, 'rgba(6,84,56,.20)'); g.fillStyle = q; g.fillRect(-R * 1.2, -400, R * 2.4, 900); q = g.createRadialGradient(-112, -118, 6, -100, -100, 150); q.addColorStop(0, 'rgba(255,255,238,.5)'); q.addColorStop(1, 'rgba(255,255,240,0)'); g.fillStyle = q; g.fillRect(-300, -300, 420, 420); g.restore();
    outline(g, R, D); g.strokeStyle = 'rgba(246,255,196,.5)'; g.lineWidth = 9; g.stroke(); g.strokeStyle = 'rgba(255,255,232,.75)'; g.lineWidth = 3.2; g.stroke(); g.restore();
  }
  // 小さく見せるときの、かんたんな葉と玉（小窓・おみやげ）
  function simpleLeaf(g, x, y, rx, ry, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); outline(g, rx, ry, ry * .13); g.fillStyle = '#1f7d45'; g.fill(); outline(g, rx, ry); const c = g.createRadialGradient(-rx * .2, -ry * .5, 2, 0, 0, rx); c.addColorStop(0, '#e6ff9a'); c.addColorStop(.4, '#8ee25e'); c.addColorStop(1, '#35ae50'); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(248,255,210,.75)'; g.lineWidth = Math.max(1.6, rx * .022); g.stroke();
    g.strokeStyle = '#e2ffa6'; g.lineWidth = Math.max(1.8, rx * .026); g.lineCap = 'round'; g.beginPath(); for (const [a, b] of [[.42, -.92], [.8, -.62], [.94, .04], [.72, .56], [.34, .74], [0, 1.08]]) for (const s of a ? [-1, 1] : [1]) { g.moveTo(0, -.26 * ry); g.lineTo(a * s * rx, b * ry); } g.stroke(); g.restore();
  }
  function simpleBead(g, x, y, r) { const c = g.createLinearGradient(x - r * .6, y - r, x + r * .5, y + r); c.addColorStop(0, '#ffffff'); c.addColorStop(.5, '#a9dbe6'); c.addColorStop(1, '#4fa9b4'); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - r * .32, y - r * .38, r * .34, r * .22, -.7, 0, TAU); g.fill(); g.fillStyle = 'rgba(240,255,220,.85)'; g.beginPath(); g.arc(x + r * .34, y + r * .46, r * .24, 0, TAU); g.fill(); }
  // 水の玉（中心 64,58・半径44。影つき/なし）
  function paintBead(g, withShadow) {
    let c; if (withShadow) { g.save(); g.translate(74, 92); g.scale(1, .42); c = g.createRadialGradient(0, 0, 4, 0, 0, 50); c.addColorStop(0, 'rgba(6,70,48,.62)'); c.addColorStop(.6, 'rgba(6,70,48,.32)'); c.addColorStop(1, 'rgba(6,70,48,0)'); g.fillStyle = c; g.fillRect(-60, -60, 120, 120); g.restore(); }
    g.save(); g.beginPath(); g.arc(64, 58, 44, 0, TAU); g.clip();
    c = g.createLinearGradient(36, 14, 86, 102); c.addColorStop(0, '#ffffff'); c.addColorStop(.26, '#e3f4fa'); c.addColorStop(.5, '#9fd0dc'); c.addColorStop(.74, '#5fb2ae'); c.addColorStop(1, '#a9e6a4'); g.fillStyle = c; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(214,255,190,.55)'; g.lineWidth = 3; for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(64 + d * 5, 100); g.quadraticCurveTo(64 + d * 20, 76, 64 + d * 34, 58); g.stroke(); }   // 玉の中にうつる葉脈
    c = g.createRadialGradient(64, 58, 25, 64, 58, 45); c.addColorStop(0, 'rgba(26,100,116,0)'); c.addColorStop(.7, 'rgba(26,100,116,.24)'); c.addColorStop(1, 'rgba(10,74,88,.78)'); g.fillStyle = c; g.fillRect(0, 0, 128, 128);
    c = g.createRadialGradient(80, 85, 2, 78, 82, 30); c.addColorStop(0, 'rgba(255,255,240,1)'); c.addColorStop(.36, 'rgba(246,255,220,.72)'); c.addColorStop(1, 'rgba(240,255,214,0)'); g.fillStyle = c; g.fillRect(0, 0, 128, 128);
    c = g.createLinearGradient(40, 16, 60, 56); c.addColorStop(0, 'rgba(255,255,255,.95)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.beginPath(); g.ellipse(56, 40, 30, 22, -.5, 0, TAU); g.fill(); g.restore();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(47, 38, 15, 9, -.72, 0, TAU); g.fill(); g.beginPath(); g.arc(66, 27, 3.6, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(64, 58, 41, .15, 1.45); g.stroke();
  }

  /* ================= 森の絵（焼き込み） ================= */
  function ramp(k, a, b, c, n = 8) { const o = []; for (let i = 0; i < n; i++) { const t = i / (n - 1); o.push(t < .5 ? k.mix(a, b, t * 2) : k.mix(b, c, t * 2 - 1)); } return o; }
  function leaflet(g, x, y, s, a, c1, c2, w = .34) {
    const c = Math.cos(a), q = Math.sin(a), tx = x + c * s, ty = y + q * s, mx = x + c * s * .42, my = y + q * s * .42, up = c > 0 ? 1 : -1, nx = q * s * w * 1.35 * up, ny = -c * s * w * 1.35 * up;
    g.fillStyle = c1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx + nx, my + ny, tx, ty); g.quadraticCurveTo(mx - nx, my - ny, x, y); g.fill();
    g.fillStyle = c2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx + nx, my + ny, tx, ty); g.lineTo(x, y); g.fill();
  }
  function clump(g, r, x, y, rx, ry, n, len, pal) { // 葉むら: 奥は暗く、左上は明るく
    const L = []; for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()), dx = Math.cos(a) * d, dy = Math.sin(a) * d; L.push([dx, dy, -dx * .5 - dy * .85 + (r() - .5) * .7, r()]); }
    L.sort((p, q) => p[2] - q[2]); const m = pal.length - 1;
    for (const [dx, dy, l, q] of L) { const i = clamp(Math.floor((l + 1.15) / 2.3 * m), 0, m - 1); leaflet(g, x + dx * rx, y + dy * ry, len * (.7 + q * .6), Math.atan2(dy + .45, dx * 1.1) + (q - .5) * 1.3, pal[i], pal[i + 1]); }
  }
  function trunk(g, k, r, x, w, y0, y1, c) { const h = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); h.addColorStop(0, k.tone(c, .28)); h.addColorStop(.45, c); h.addColorStop(1, k.tone(c, -.14)); g.fillStyle = h; g.beginPath(); g.moveTo(x - w * .42, y0); g.quadraticCurveTo(x - w * .36, (y0 + y1) / 2, x - w * .8, y1); g.lineTo(x + w * .8, y1); g.quadraticCurveTo(x + w * .36, (y0 + y1) / 2, x + w * .42, y0); g.fill(); }
  function tuft(g, r, x, y, h, n, cols) { for (let i = 0; i < n; i++) { const a = (r() - .5) * 1.5, l = h * (.6 + r() * .6), bx = x + (r() - .5) * h * .8; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.beginPath(); g.moveTo(bx - 2.6, y); g.quadraticCurveTo(bx + a * l * .3 - 1.5, y - l * .6, bx + a * l * .75, y - l); g.quadraticCurveTo(bx + a * l * .3 + 3, y - l * .5, bx + 2.8, y); g.fill(); } }
  function hydrangea(g, k, r, x, y, s, cols) { // アジサイの玉: 小さな4枚花の集まり
    const L = []; for (let i = 0; i < 46; i++) { const a = r() * TAU, d = Math.sqrt(r()); L.push([Math.cos(a) * d, Math.sin(a) * d * .86, r()]); } L.sort((p, q) => (q[0] * .5 + q[1]) - (p[0] * .5 + p[1]));
    const c = g.createRadialGradient(x - s * .3, y - s * .35, 2, x, y, s * 1.05); c.addColorStop(0, k.tone(cols[0], .2)); c.addColorStop(1, k.tone(cols[1], -.36)); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, s, s * .88, 0, 0, TAU); g.fill();
    for (const [dx, dy, q] of L) { const l = clamp((-dx * .5 - dy) * .55 + .5, 0, 1), col = k.mix(k.tone(cols[1], -.12), k.tone(cols[0], .34), clamp(l + (q - .5) * .35, 0, 1)), px = x + dx * s * .92, py = y + dy * s * .92, z = s * .15; g.fillStyle = col; for (let i = 0; i < 4; i++) { const a = q * 6 + i * TAU / 4; g.beginPath(); g.ellipse(px + Math.cos(a) * z * .62, py + Math.sin(a) * z * .62, z * .62, z * .5, a, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,230,.85)'; g.beginPath(); g.arc(px, py, z * .17, 0, TAU); g.fill(); }
  }
  function mushroom(g, k, x, y, s, c) { g.fillStyle = '#f6e6cf'; k.rr(g, x - s * .16, y - s * .7, s * .32, s * .72, s * .14); g.fill(); g.fillStyle = 'rgba(120,80,70,.22)'; k.rr(g, x + s * .02, y - s * .7, s * .14, s * .72, s * .1); g.fill(); const q = g.createRadialGradient(x - s * .2, y - s * 1.05, 2, x, y - s * .75, s * .62); q.addColorStop(0, k.tone(c, .5)); q.addColorStop(.6, c); q.addColorStop(1, k.tone(c, -.25)); g.fillStyle = q; g.beginPath(); g.moveTo(x - s * .52, y - s * .6); g.bezierCurveTo(x - s * .5, y - s * 1.3, x + s * .5, y - s * 1.3, x + s * .52, y - s * .6); g.quadraticCurveTo(x, y - s * .46, x - s * .52, y - s * .6); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; for (const [a, b, z] of [[-.22, -.86, .09], [.08, -1, .07], [.28, -.76, .08]]) { g.beginPath(); g.ellipse(x + a * s, y + b * s, z * s, z * s * .8, 0, 0, TAU); g.fill(); } }
  function stone(g, k, x, y, rx, ry, c) { k.shadow(g, x + rx * .12, y + ry * .75, rx * 1.15, ry * .6, .3, '#173a30'); const q = g.createRadialGradient(x - rx * .35, y - ry * .5, 2, x, y, rx * 1.05); q.addColorStop(0, k.tone(c, .6)); q.addColorStop(.5, c); q.addColorStop(1, k.tone(c, -.3)); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); }

  const POND = { x: 545, y: 972, rx: 196, ry: 44 };
  const WIN = [{ x: 1306, y: 322, r: 53 }, { x: 1186, y: 252, r: 52 }, { x: 1314, y: 474, r: 53 }, { x: 1176, y: 408, r: 57 }];

  function paintForest(g, k, sun) {
    const r = k.mulberry(77), S = (a, b) => sun ? b : a, W0 = -240, W1 = 1606;
    let c = g.createLinearGradient(0, -60, 0, 860); c.addColorStop(0, S('#86c0ba', '#58bfe0')); c.addColorStop(.2, S('#9fd2c2', '#9fdcd6')); c.addColorStop(.48, S('#b9e2ca', '#dcdc78')); c.addColorStop(1, S('#93cfa4', '#8cc552')); g.fillStyle = c; g.fillRect(W0, -60, 1846, 1144);
    c = g.createRadialGradient(560, 210, 20, 560, 240, 620); c.addColorStop(0, S('rgba(244,253,228,.9)', 'rgba(255,232,130,.62)')); c.addColorStop(.4, S('rgba(222,245,216,.5)', 'rgba(250,214,96,.3)')); c.addColorStop(1, 'rgba(240,250,220,0)'); g.fillStyle = c; g.fillRect(W0, -60, 1846, 1000);
    if (sun) { c = g.createRadialGradient(520, -30, 20, 520, -30, 420); c.addColorStop(0, 'rgba(255,255,240,1)'); c.addColorStop(.16, 'rgba(255,250,200,.95)'); c.addColorStop(.4, 'rgba(255,236,150,.5)'); c.addColorStop(1, 'rgba(255,236,150,0)'); g.fillStyle = c; g.fillRect(60, -60, 920, 480); }
    // 遠い木立
    const f0 = ramp(k, S('#5fa795', '#5fa651'), S('#7fc0a6', '#8cc557'), S('#abdcbc', '#cfe27a')), t0 = S('#7db7a6', '#9cb35c');
    for (const [x, w] of [[-190, 40], [-70, 30], [40, 34], [150, 26], [262, 30], [372, 20], [690, 20], [800, 28], [905, 24], [1010, 38]]) trunk(g, k, r, x, w, -60, 690, t0);
    for (const [x, y, rx, ry, n] of [[-120, 120, 200, 150, 120], [120, 110, 170, 120, 100], [300, 90, 120, 70, 50], [780, 80, 130, 70, 50], [970, 130, 150, 130, 100], [60, 330, 110, 50, 34], [960, 420, 90, 60, 36]]) clump(g, r, x, y, rx, ry, n, 30, f0);
    for (let x = -240; x < 1100; x += 118) clump(g, r, x, 628 + Math.sin(x) * 26, 96, 70, 44, 28, f0);
    // かすみ
    c = g.createLinearGradient(0, 430, 0, 720); c.addColorStop(0, 'rgba(255,255,255,0)'); c.addColorStop(.7, S('rgba(206,238,220,.55)', 'rgba(250,228,130,.34)')); c.addColorStop(1, 'rgba(220,245,226,.1)'); g.fillStyle = c; g.fillRect(W0, 430, 1846, 300);
    // 中ほどの木と茂み
    const f1 = ramp(k, S('#2d7c65', '#338a45'), S('#4c9f78', '#6cbb4c'), S('#86cc93', '#c6e668')), t1 = S('#5f9480', '#8f9350');
    for (const [x, w] of [[-150, 66], [22, 58], [214, 40], [985, 44]]) trunk(g, k, r, x, w, -60, 760, t1);
    for (const [x, y, rx, ry, n] of [[-170, 150, 170, 170, 130], [10, 120, 150, 110, 90], [150, 90, 100, 70, 40]]) clump(g, r, x, y, rx, ry, n, 40, f1);
    for (const [x, y, rx, ry, n] of [[-200, 690, 130, 90, 60], [-40, 712, 130, 84, 60], [120, 730, 130, 66, 56], [300, 742, 120, 50, 46], [450, 752, 110, 40, 40], [610, 756, 110, 36, 38], [760, 750, 120, 44, 44], [900, 736, 120, 60, 52], [1040, 720, 110, 80, 56]]) clump(g, r, x, y, rx, ry, n, 36, f1);
    // 木肌・つた・奥のアジサイ
    for (const [x, w] of [[-150, 66], [22, 58], [214, 40], [985, 44]]) for (let i = 0; i < 26; i++) { const px = x + (r() - .5) * w * .6, y = -40 + r() * 720, l = 26 + r() * 70; g.strokeStyle = i % 2 ? S('rgba(20,70,60,.24)', 'rgba(90,80,30,.26)') : S('rgba(210,245,215,.20)', 'rgba(255,250,190,.3)'); g.lineWidth = 1.4 + r() * 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, y); g.quadraticCurveTo(px + (r() - .5) * 10, y + l / 2, px, y + l); g.stroke(); }
    for (const [x, y0, n] of [[214, 300, 9], [22, 420, 7], [985, 330, 10]]) for (let i = 0; i < n; i++) leaflet(g, x + Math.sin(i * 1.3) * 15, y0 + i * 30, 30, i % 2 ? .5 : 2.6, f1[3], f1[5], .42);
    for (const [x, y, s, q] of [[18, 640, 46, 0], [92, 668, 36, 1], [486, 748, 30, 2], [540, 764, 24, 0], [1000, 742, 30, 1]]) { clump(g, r, x, y + s * .7, s * 1.5, s * .9, 22, 38, f1); hydrangea(g, k, r, x, y, s, [['#a5b8ff', '#6f74e0'], ['#f0aadd', '#b468d0'], ['#b9a6ff', '#7d64d8']][q]); }
    // 土手
    const g2 = ramp(k, S('#237656', '#2f8d42'), S('#41a262', '#68c04a'), S('#8ed27a', '#c8ec6e'));
    c = g.createLinearGradient(0, 760, 0, 860); c.addColorStop(0, g2[4]); c.addColorStop(1, g2[2]); g.fillStyle = c; g.beginPath(); g.moveTo(W0, 790); g.bezierCurveTo(60, 748, 300, 800, 560, 786); g.bezierCurveTo(800, 772, 1000, 790, W1, 770); g.lineTo(W1, 900); g.lineTo(W0, 900); g.fill();
    for (let x = -230; x < 1100; x += 15) tuft(g, r, x, 800 + Math.sin(x * .013) * 12 + r() * 16, 24, 4, [g2[3], g2[4], g2[5], g2[6]]);
    // 小道
    const path = () => { g.beginPath(); g.moveTo(W0, 834); g.bezierCurveTo(120, 806, 420, 836, 700, 826); g.bezierCurveTo(880, 820, 1010, 826, 1110, 842); g.lineTo(1250, 850); g.bezierCurveTo(1330, 880, 1200, 912, 1060, 920); g.bezierCurveTo(820, 934, 560, 912, 330, 924); g.bezierCurveTo(100, 936, -80, 920, W0, 934); g.closePath(); };
    g.save(); g.translate(0, 7); path(); g.fillStyle = S('#6f5a44', '#8f6d44'); g.fill(); g.restore(); g.save(); path(); g.clip(); c = g.createLinearGradient(0, 815, 0, 930); c.addColorStop(0, S('#c4a47c', '#e2bd7e')); c.addColorStop(.35, S('#dcc096', '#f6dc9e')); c.addColorStop(1, S('#b18a61', '#d3a564')); g.fillStyle = c; g.fillRect(W0, 790, 1846, 160); k.texture(g, 'sand', W0, 790, 1846, 160, .6);
    for (let i = 0; i < 70; i++) { const x = W0 + r() * 1700, y = 832 + r() * 90, w = 20 + r() * 70; g.fillStyle = i % 3 ? S('rgba(240,252,255,.20)', 'rgba(255,250,214,.22)') : 'rgba(110,70,50,.10)'; g.beginPath(); g.ellipse(x, y, w, 2.4 + r() * 3, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 40; i++) { const x = W0 + r() * 1500, y = 836 + r() * 82, s = 3 + r() * 7; g.fillStyle = 'rgba(80,50,50,.25)'; g.beginPath(); g.ellipse(x + 2, y + s * .5, s * 1.2, s * .5, 0, 0, TAU); g.fill(); g.fillStyle = ['#efe0c8', '#cdb9ae', '#e2c7a4', '#bcb3b4'][i % 4]; g.beginPath(); g.ellipse(x, y, s, s * .62, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(x - s * .3, y - s * .22, s * .4, s * .18, 0, 0, TAU); g.fill(); }
    c = g.createRadialGradient(DOOR, 880, 10, DOOR - 30, 884, 210); c.addColorStop(0, 'rgba(255,214,120,.75)'); c.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = c; g.fillRect(900, 800, 500, 140); g.restore();
    for (let x = -235; x < 1090; x += 21) tuft(g, r, x, 838 + Math.sin(x * .009) * 6 + r() * 5, 14, 3, [g2[3], g2[5], g2[6]]);
    // 手前の草地と池
    c = g.createLinearGradient(0, 920, 0, 1084); c.addColorStop(0, S('#62bb66', '#9bd755')); c.addColorStop(.4, S('#3d9c5b', '#5fb846')); c.addColorStop(1, S('#1d6d4c', '#2f8a42')); g.fillStyle = c; g.beginPath(); g.moveTo(W0, 930); g.bezierCurveTo(100, 934, 330, 922, 560, 916); g.bezierCurveTo(840, 928, 1080, 916, 1250, 896); g.bezierCurveTo(1380, 884, 1500, 880, W1, 880); g.lineTo(W1, 1084); g.lineTo(W0, 1084); g.fill(); g.save(); g.clip(); k.texture(g, 'grass', W0, 880, 1846, 210, .9); g.restore();
    for (let x = -235; x < 1600; x += 13) { const y = (x < 1080 ? 930 : lerp(922, 892, clamp((x - 1080) / 200, 0, 1))) + r() * 8; if (Math.abs(x - POND.x) > 170) tuft(g, r, x, y, 20, 4, [g2[2], g2[4], g2[5], g2[6]]); }
    { const P = POND; g.fillStyle = S('#2a6f56', '#3f8c48'); g.beginPath(); g.ellipse(P.x, P.y + 4, P.rx + 16, P.ry + 11, 0, 0, TAU); g.fill();
      c = g.createLinearGradient(0, P.y - P.ry, 0, P.y + P.ry); c.addColorStop(0, S('#d9f2ec', '#fff6c8')); c.addColorStop(.35, S('#9fdbe0', '#a5e6ea')); c.addColorStop(1, S('#4ba3b5', '#4cb7d2')); g.fillStyle = c; g.beginPath(); g.ellipse(P.x, P.y, P.rx, P.ry, 0, 0, TAU); g.fill(); g.save(); g.clip(); for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.28)' : 'rgba(40,120,120,.18)'; g.beginPath(); g.ellipse(P.x + (r() - .5) * 380, P.y + (r() - .5) * 80, 16 + r() * 50, 1.6 + r() * 1.6, 0, 0, TAU); g.fill(); } g.strokeStyle = 'rgba(20,80,80,.35)'; g.lineWidth = 10; g.beginPath(); g.ellipse(P.x, P.y + 4, P.rx, P.ry, 0, Math.PI, TAU); g.stroke(); g.restore();
      for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + r() * .16, x = P.x + Math.cos(a) * (P.rx + 8), y = P.y + Math.sin(a) * (P.ry + 6), s = 13 + r() * 13; stone(g, k, x, y, s * 1.25, s * .72, ['#c9c4cc', '#d8cfc0', '#b7bfc6', '#c8cdbd'][i % 4]); if (i % 3 === 0) leaflet(g, x - 4, y - s * .5, 16, -.6, g2[4], g2[6]); } }
    for (let i = 0; i < 70; i++) { const x = W0 + r() * 1840, y = 950 + r() * 120; if (Math.hypot((x - POND.x) / 235, (y - POND.y) / 66) < 1) continue; tuft(g, r, x, y, 18 + (y - 940) * .14, 4, [g2[2], g2[4], g2[5]]); }
    for (let i = 0; i < 34; i++) { const x = W0 + r() * 1840, y = 946 + r() * 90; if (Math.hypot((x - POND.x) / 235, (y - POND.y) / 66) < 1) continue; const col = ['#ffffff', '#ffe37a', '#ffc4dc', '#d8ccff'][i % 4]; for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; g.fillStyle = col; g.beginPath(); g.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 3.2, 3, 0, TAU); g.fill(); } g.fillStyle = '#ffb938'; g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); }
    // 左のアジサイ
    for (const [x, y, s, q] of [[-150, 640, 70, 0], [-30, 700, 62, 1], [64, 752, 48, 2]]) { clump(g, r, x, y + 26, s * 1.7, s * 1.05, 34, 52, g2); hydrangea(g, k, r, x - s * .5, y - 6, s * .72, [['#9fb4ff', '#6b6fe0'], ['#f2a9dc', '#b264cf'], ['#b7a2ff', '#7a5fd6']][q]); hydrangea(g, k, r, x + s * .62, y + 14, s * .6, [['#8fd0ff', '#5a86e2'], ['#c4a6ff', '#8662dc'], ['#ffb3d3', '#cf68b4']][q]); }
    paintHouse(g, k, r, sun, g2);
  }

  function paintHouse(g, k, r, sun, g2) {
    const S = (a, b) => sun ? b : a;
    k.shadow(g, 1190, 884, 330, 40, .4, '#2f3a30');
    const body = () => { g.beginPath(); g.moveTo(934, 890); g.bezierCurveTo(1010, 872, 1062, 830, 1082, 740); g.bezierCurveTo(1100, 640, 1084, 520, 1086, 420); g.bezierCurveTo(1088, 270, 1064, 120, 1010, -60); g.lineTo(1500, -60); g.bezierCurveTo(1440, 120, 1432, 300, 1440, 460); g.bezierCurveTo(1446, 640, 1470, 780, 1580, 880); g.bezierCurveTo(1480, 900, 1430, 880, 1390, 886); g.bezierCurveTo(1340, 902, 1290, 884, 1244, 884); g.lineTo(1096, 884); g.bezierCurveTo(1050, 884, 1000, 902, 934, 890); g.closePath(); };
    body(); let c = g.createLinearGradient(1040, 0, 1460, 0); c.addColorStop(0, S('#d9a873', '#f2c484')); c.addColorStop(.28, S('#b57f51', '#cf955a')); c.addColorStop(.7, S('#8a5a3d', '#9c6640')); c.addColorStop(1, S('#623e35', '#6e4537')); g.fillStyle = c; g.fill();
    g.save(); g.clip(); k.texture(g, 'wood', 900, -60, 720, 960, .3);
    for (let i = 0; i < 74; i++) { const x = 1000 + r() * 500, y = -60 + r() * 880, l = 60 + r() * 190, d = (r() - .5) * 26, w = 2 + r() * 5; for (const z of [0, 1]) { g.strokeStyle = z ? 'rgba(255,224,170,.20)' : 'rgba(66,34,30,.24)'; g.lineWidth = z ? w * .5 : w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - z * w * .7, y); g.bezierCurveTo(x + d - z * w * .7, y + l * .3, x - d - z * w * .7, y + l * .7, x + d * .4 - z * w * .7, y + l); g.stroke(); } }
    for (const [x, y] of [[1120, 560], [1400, 640], [1240, 560], [1385, 210]]) { for (let i = 4; i > 0; i--) { g.strokeStyle = i % 2 ? 'rgba(74,40,32,.32)' : 'rgba(255,220,168,.24)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, i * 6, i * 8.5, .1, 0, TAU); g.stroke(); } }
    c = g.createLinearGradient(0, 560, 0, 890); c.addColorStop(0, 'rgba(50,60,40,0)'); c.addColorStop(1, 'rgba(40,64,44,.42)'); g.fillStyle = c; g.fillRect(900, 560, 720, 340);
    c = g.createRadialGradient(DOOR, 800, 30, DOOR, 800, 230); c.addColorStop(0, 'rgba(255,206,110,.55)'); c.addColorStop(1, 'rgba(255,206,110,0)'); g.fillStyle = c; g.fillRect(930, 560, 500, 340); g.restore();
    // こけ
    for (const [x, y, rx, ry, n] of [[1088, 690, 16, 60, 46], [1000, 876, 60, 12, 40], [1400, 868, 70, 18, 50], [1092, 470, 12, 40, 26], [1300, 880, 40, 10, 26]]) clump(g, r, x, y, rx, ry, n, 13, g2);
    // 戸口
    const arch = (w, h, y) => { g.beginPath(); g.moveTo(DOOR - w, y); g.lineTo(DOOR - w, y - h + w); g.arc(DOOR, y - h + w, w, Math.PI, 0); g.lineTo(DOOR + w, y); g.closePath(); };
    arch(82, 198, 874); g.fillStyle = '#5b382b'; g.fill(); arch(78, 193, 872); c = g.createLinearGradient(DOOR - 78, 680, DOOR + 78, 870); c.addColorStop(0, '#f5cf93'); c.addColorStop(.5, '#d79d5e'); c.addColorStop(1, '#a56a41'); g.fillStyle = c; g.fill(); g.save(); arch(78, 193, 872); g.clip(); k.texture(g, 'wood', 1080, 670, 190, 210, .8); g.strokeStyle = 'rgba(90,50,30,.4)'; g.lineWidth = 2.4; for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; g.beginPath(); g.moveTo(DOOR + Math.cos(a) * 58, 757 + Math.sin(a) * 58); g.lineTo(DOOR + Math.cos(a) * 82, 757 + Math.sin(a) * 82); g.stroke(); } g.restore();
    arch(58, 172, 872); c = g.createRadialGradient(DOOR, 800, 8, DOOR, 790, 118); c.addColorStop(0, '#fff3bd'); c.addColorStop(.5, '#ffcf72'); c.addColorStop(1, '#d98a45'); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(90,46,30,.6)'; g.lineWidth = 3; g.stroke();
    // 戸口の中（じゅうたん・ほし飾りのランプ）
    g.save(); arch(58, 172, 872); g.clip(); g.fillStyle = 'rgba(150,84,48,.35)'; g.fillRect(DOOR - 60, 846, 120, 30); g.fillStyle = '#e8705f'; g.beginPath(); g.ellipse(DOOR, 868, 46, 11, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,210,.7)'; g.beginPath(); g.ellipse(DOOR, 868, 34, 7, 0, 0, TAU); g.fill(); g.restore();
    // あけた戸板
    g.save(); g.translate(DOOR + 60, 0); g.transform(1, .16, 0, 1, 0, 0); c = g.createLinearGradient(0, 0, 44, 0); c.addColorStop(0, '#4b9a86'); c.addColorStop(1, '#7cc9ac'); g.fillStyle = '#2f6a60'; k.rr(g, 0, 706, 50, 164, 18); g.fill(); g.fillStyle = c; k.rr(g, 0, 704, 44, 164, 16); g.fill(); g.strokeStyle = 'rgba(20,80,70,.35)'; g.lineWidth = 2; for (const x of [15, 29]) { g.beginPath(); g.moveTo(x, 708); g.lineTo(x, 864); g.stroke(); } g.fillStyle = '#ffd97a'; g.beginPath(); g.arc(35, 790, 5, 0, TAU); g.fill(); k.heartPath(g, 22, 742, 9); g.fillStyle = '#fff3cf'; g.fill(); g.restore();
    // 葉のひさし
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) leaflet(g, DOOR + s * 8, 674, 104 - i * 13, s > 0 ? .22 + i * .16 : Math.PI - .22 - i * .16, g2[3 + i % 2], g2[5 + i % 2], .3); hydrangea(g, k, r, DOOR, 670, 19, ['#ffc6dd', '#e27cb8']);
    // 踏み石・きのこ
    stone(g, k, DOOR, 888, 74, 14, '#cfc6bd'); stone(g, k, DOOR - 104, 902, 38, 11, '#c2c4c2'); mushroom(g, k, 1062, 888, 38, '#f08a5d'); mushroom(g, k, 1036, 892, 24, '#ffc35c'); mushroom(g, k, 1330, 890, 44, '#f08a5d'); mushroom(g, k, 1366, 896, 28, '#ffc35c');
    // まど枠
    for (const w of WIN) { g.fillStyle = 'rgba(50,26,26,.35)'; g.beginPath(); g.ellipse(w.x + 5, w.y + 8, w.r + 15, w.r + 15, 0, 0, TAU); g.fill(); c = g.createLinearGradient(w.x - w.r, w.y - w.r, w.x + w.r, w.y + w.r); c.addColorStop(0, '#ffdfa6'); c.addColorStop(.5, '#dca365'); c.addColorStop(1, '#9d653f'); g.fillStyle = c; g.beginPath(); g.arc(w.x, w.y, w.r + 13, 0, TAU); g.fill(); g.strokeStyle = 'rgba(100,58,36,.35)'; g.lineWidth = 2; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .2; g.beginPath(); g.moveTo(w.x + Math.cos(a) * (w.r + 1), w.y + Math.sin(a) * (w.r + 1)); g.lineTo(w.x + Math.cos(a) * (w.r + 13), w.y + Math.sin(a) * (w.r + 13)); g.stroke(); } }
    // えんとつ
    g.save(); g.lineCap = 'butt'; g.lineJoin = 'round'; for (const [w, col, o] of [[34, '#3f5f72', 0], [28, '#7fa3b4', -1], [10, '#cfe6ea', -7]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(1110, 150 + o * .4); g.lineTo(1050 + o * .4, 142); g.quadraticCurveTo(1030 + o, 138, 1030 + o, 112); g.lineTo(1030 + o, 74); g.stroke(); } g.fillStyle = '#3f5f72'; k.rr(g, 1100, 124, 20, 54, 9); g.fill(); g.fillStyle = '#9fc2cf'; k.rr(g, 1101, 125, 12, 50, 6); g.fill(); g.fillStyle = '#3f5f72'; k.rr(g, 1004, 62, 52, 16, 7); g.fill(); g.fillStyle = '#9fc2cf'; k.rr(g, 1006, 61, 46, 9, 5); g.fill(); g.restore();
    // ランタンの枝
    g.lineCap = 'round'; for (const [w, col, o] of [[26, '#5f3d33', 3], [20, '#9a6a46', 0], [6, '#d9ab78', -6]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(1092, 306 + o); g.bezierCurveTo(1000, 290 + o, 930, 232 + o, 800, 214 + o); g.stroke(); } g.strokeStyle = '#7d5239'; g.lineWidth = 10; g.beginPath(); g.moveTo(806, 215); g.quadraticCurveTo(770, 212, 742, 194); g.stroke();
    for (const [x, y, n] of [[752, 192, 14], [812, 200, 16], [900, 220, 14], [1000, 258, 12]]) clump(g, r, x, y, 34, 18, n, 28, g2);
    // 上のしげり
    for (const [x, y, rx, ry, n] of [[1480, 60, 160, 150, 90], [1340, -10, 210, 92, 130], [1130, -20, 170, 78, 100]]) clump(g, r, x, y, rx, ry, n, 48, g2);
    // つた
    for (const [x, y, n] of [[1424, 210, 9], [1096, 330, 5]]) for (let i = 0; i < n; i++) { const px = x + Math.sin(i * 1.1) * 12, py = y + i * 34; leaflet(g, px, py, 28, i % 2 ? .6 : 2.5, g2[3], g2[5], .42); }
  }

  /* ================= 森が育つ物（ごほうびのたびに1つふえる。焼き込み） ================= */
  function blossoms(g, r, x, y, rx, ry, n, z, pal) { // 花のしげり: 奥は濃く、左上は明るい
    const L = []; for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()), dx = Math.cos(a) * d, dy = Math.sin(a) * d; L.push([dx, dy, -dx * .5 - dy * .8 + (r() - .5) * .6, r()]); } L.sort((p, q) => p[2] - q[2]);
    for (const [dx, dy, l, q] of L) { const c = pal[clamp(Math.floor((l + 1.1) / 2.2 * pal.length), 0, pal.length - 1)], px = x + dx * rx, py = y + dy * ry, s = z * (.75 + q * .5); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 5; i++) { const a = q * 6 + i * TAU / 5; g.moveTo(px + Math.cos(a) * s * .6 + s * .52, py + Math.sin(a) * s * .55); g.arc(px + Math.cos(a) * s * .6, py + Math.sin(a) * s * .55, s * .52, 0, TAU); } g.fill(); g.fillStyle = '#ffd35c'; g.beginPath(); g.arc(px, py, s * .26, 0, TAU); g.fill(); }
  }
  function pane(g, k, x, y, r, kind, joy) { // まどから顔を出す、森に住みついた友だち
    g.fillStyle = '#8d5a3b'; g.beginPath(); g.arc(x, y, r + 7, 0, TAU); g.fill(); g.fillStyle = '#e9bb7c'; g.beginPath(); g.arc(x - 1, y - 1, r + 4.5, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); const c = g.createRadialGradient(x - 4, y - 4, 2, x, y, r * 1.1); c.addColorStop(0, '#fff0b0'); c.addColorStop(1, '#f2a04a'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2);
    k.friend(g, kind, { x, y: y + r * 1.72 - joy * 4, s: r / 41, joy, arm: joy ? 1 : .2, lookX: -.3, lookY: .3, t: 0 }); g.restore();
  }
  function mushHouse(g, k, kind, joy, c1) { // きのこの家（足もと 100,196）
    k.shadow(g, 104, 194, 84, 13, .45, '#1f3a2c'); let c = g.createLinearGradient(56, 0, 146, 0); c.addColorStop(0, '#fff6e2'); c.addColorStop(.55, '#f3dcb8'); c.addColorStop(1, '#c99f77'); g.fillStyle = c; g.beginPath(); g.moveTo(54, 194); g.bezierCurveTo(66, 164, 62, 126, 66, 98); g.lineTo(136, 98); g.bezierCurveTo(138, 126, 136, 164, 148, 194); g.quadraticCurveTo(100, 204, 54, 194); g.fill();
    c = g.createLinearGradient(0, 98, 0, 134); c.addColorStop(0, 'rgba(110,60,50,.5)'); c.addColorStop(1, 'rgba(110,60,50,0)'); g.fillStyle = c; g.fillRect(62, 98, 78, 36);
    g.fillStyle = '#7f9fb0'; g.save(); g.translate(146, 44); g.rotate(.22); k.rr(g, -8, -30, 17, 44, 5); g.fill(); g.fillStyle = '#b9d2dc'; k.rr(g, -11, -34, 23, 9, 4); g.fill(); g.restore();
    c = g.createRadialGradient(66, 44, 6, 100, 80, 104); c.addColorStop(0, k.tone(c1, .62)); c.addColorStop(.45, c1); c.addColorStop(1, k.tone(c1, -.34)); g.fillStyle = c; g.beginPath(); g.moveTo(6, 108); g.bezierCurveTo(8, 10, 192, 10, 194, 108); g.bezierCurveTo(160, 126, 40, 126, 6, 108); g.fill(); g.fillStyle = 'rgba(255,236,206,.5)'; g.beginPath(); g.moveTo(10, 109); g.bezierCurveTo(44, 124, 156, 124, 190, 109); g.bezierCurveTo(156, 119, 44, 119, 10, 109); g.fill();
    for (const [x, y, a, b] of [[58, 62, 15, 11], [104, 46, 17, 11], [146, 74, 13, 11], [92, 86, 12, 8], [28, 92, 9, 8], [172, 98, 8, 6]]) { g.fillStyle = 'rgba(120,40,40,.2)'; g.beginPath(); g.ellipse(x + 1.5, y + 2.5, a, b, 0, 0, TAU); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }
    pane(g, k, 100, 150, 25, kind, joy);
  }
  function acornHouse(g, k, kind, joy, c1) { // 木につるした、どんぐりの家（つるす所 65,0）
    g.strokeStyle = '#d9b27c'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(65, 2); g.lineTo(65, 44); g.stroke(); let c = g.createRadialGradient(48, 96, 6, 65, 120, 74); c.addColorStop(0, '#ffe7bb'); c.addColorStop(.5, '#eeb070'); c.addColorStop(1, '#b96f3e'); g.fillStyle = c; g.beginPath(); g.moveTo(14, 84); g.bezierCurveTo(8, 142, 38, 178, 65, 190); g.bezierCurveTo(92, 178, 122, 142, 116, 84); g.closePath(); g.fill();
    c = g.createRadialGradient(46, 52, 4, 65, 74, 66); c.addColorStop(0, k.tone(c1, .5)); c.addColorStop(.5, c1); c.addColorStop(1, k.tone(c1, -.3)); g.fillStyle = c; g.beginPath(); g.moveTo(4, 88); g.bezierCurveTo(4, 48, 34, 34, 65, 34); g.bezierCurveTo(96, 34, 126, 48, 126, 88); g.bezierCurveTo(100, 100, 30, 100, 4, 88); g.fill(); g.strokeStyle = 'rgba(255,250,220,.34)'; g.lineWidth = 2.4; for (let j = 0; j < 3; j++) { const w = [34, 48, 56][j], y = 50 + j * 14; g.beginPath(); for (let i = 0; i < 6; i++) { const x0 = 65 - w + i * w / 3; g.moveTo(x0, y); g.quadraticCurveTo(x0 + w / 6, y + 10, x0 + w / 3, y); } g.stroke(); }
    leaflet(g, 66, 36, 34, -.5, '#4aa552', '#9be07a', .4); leaflet(g, 64, 36, 28, -2.5, '#3f9a4c', '#86d66c', .4); g.fillStyle = '#9d653f'; k.rr(g, 38, 160, 54, 8, 4); g.fill(); pane(g, k, 65, 128, 25, kind, joy);
  }
  function bunting(g, k, P, cols) { // 葉の形の旗と、小さなあかり
    let n = 0; for (let i = 0; i < P.length - 1; i++) { const [x0, y0] = P[i], [x1, y1, sag] = P[i + 1], at = u => [lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag], m = Math.max(3, Math.round((x1 - x0) / 46)); g.strokeStyle = '#8a6a48'; g.lineWidth = 3; g.beginPath(); for (let j = 0; j <= 30; j++) g.lineTo(...at(j / 30)); g.stroke();
      for (let j = 0; j < m; j++) { const [x, y] = at((j + .5) / m), c = cols[n++ % cols.length]; g.fillStyle = k.tone(c, -.2); g.beginPath(); g.moveTo(x - 15, y); g.quadraticCurveTo(x - 13, y + 24, x + 1, y + 37); g.quadraticCurveTo(x + 17, y + 22, x + 15, y); g.fill(); g.fillStyle = k.tone(c, .16); g.beginPath(); g.moveTo(x - 15, y - 1); g.quadraticCurveTo(x - 14, y + 20, x - 1, y + 33); g.quadraticCurveTo(x + 12, y + 20, x + 13, y - 1); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 1, y + 2); g.lineTo(x - 1, y + 25); g.stroke();
        const [bx, by] = at(j / m); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(bx, by + 7, 6.5, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(bx - 1.8, by + 5, 2.4, 0, TAU); g.fill(); } }
  }
  const PINK = ['#d873a8', '#ee92bd', '#ffb3d0', '#ffd0e2', '#fff0f6'], CREAM = ['#e0a04c', '#f7c566', '#ffdf8e', '#fff0bd', '#fffbe6'], LILA = ['#8a78da', '#a995ee', '#c6b6fb', '#ded3ff', '#f5f0ff'];
  // 1回のごほうびに1つ、この順でふえる
  const GROW = [
    { t: 'home', x: 434, y: 808, w: 200, h: 210, ax: 100, ay: 196, p: (g, k, kind, j) => mushHouse(g, k, kind, j, '#f0685c') },
    { t: 'pic', x: 10, y: 196, w: 760, h: 150, ax: 0, ay: 0, p: (g, k) => bunting(g, k, [[12, 62], [206, 34, 30], [734, 6, 74]], ['#ff9db2', '#ffd05e', '#8fd8ff', '#b7e986', '#cbb2ff']) },
    { t: 'home', x: 236, y: 306, w: 130, h: 200, ax: 65, ay: 0, sway: 1, p: (g, k, kind, j) => acornHouse(g, k, kind, j, '#8d5a37') },
    { t: 'pic', x: 60, y: 210, w: 420, h: 210, ax: 210, ay: 105, p: (g, k) => { const r = k.mulberry(3); blossoms(g, r, 150, 84, 128, 70, 74, 13, PINK); blossoms(g, r, 316, 74, 84, 46, 38, 12, PINK); blossoms(g, r, 66, 150, 54, 44, 24, 12, PINK); } },
    { t: 'kid', i: 0 },
    { t: 'home', x: 1034, y: 814, w: 200, h: 210, ax: 100, ay: 196, z: .84, p: (g, k, kind, j) => mushHouse(g, k, kind, j, '#7f9bea') },
    { t: 'pic', x: 1270, y: 84, w: 480, h: 190, ax: 240, ay: 95, p: (g, k) => { const r = k.mulberry(4); blossoms(g, r, 150, 70, 130, 56, 66, 13, PINK); blossoms(g, r, 350, 96, 110, 72, 66, 13, PINK); } },
    { t: 'home', x: 40, y: 318, w: 130, h: 200, ax: 65, ay: 0, sway: 1, p: (g, k, kind, j) => acornHouse(g, k, kind, j, '#4f9e6a') },
    { t: 'kid', i: 1 },
    { t: 'pic', x: DOOR, y: 760, w: 260, h: 260, ax: 130, ay: 130, p: (g, k) => { const r = k.mulberry(6); for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 + i / 10); blossoms(g, r, 130 + Math.cos(a) * 88, 128 + Math.sin(a) * 92, 21, 19, 8, 11, i % 2 ? LILA : CREAM); } for (const s of [-1, 1]) blossoms(g, r, 130 + s * 90, 186, 17, 46, 14, 10, s > 0 ? CREAM : LILA); } },
    { t: 'fly' },
    { t: 'pic', x: 830, y: 176, w: 420, h: 170, ax: 210, ay: 85, p: (g, k) => { const r = k.mulberry(8); blossoms(g, r, 120, 74, 92, 48, 44, 12, LILA); blossoms(g, r, 288, 92, 104, 46, 50, 12, CREAM); } },
  ];

  /* ================= 部屋 ================= */
  const INST = { bunny: ['musicbox', 0], bear: ['bass', 0], cat: ['pluck', 0], fox: ['wood', 5], pig: ['marimba', 0], elephant: ['bass', 5], mouse: ['musicbox', 5], panda: ['marimba', 5], sheep: ['flute', 0] };
  const SETS = [['bunny', 'mouse', 'bear', 'cat'], ['pig', 'elephant', 'fox', 'panda'], ['sheep', 'mouse', 'bunny', 'cat'], ['elephant', 'fox', 'bear', 'pig']];
  const MEL = [0, 2, 4, 3, 5, 4, 2, 1], NIGHT = ['#25388f', '#3d63b6', '#5c78c0'];
  // ごほうびの5つの場面の光（はね遊び・カエルの合唱・夜の葉っぱ舟・葉っぱの落下傘・しずく玉）。ひとまわりしたら OTHER の色になる
  const LOOK = [
    { lit: 1, rays: 1, cols: ['#ffe45e', '#ffc048', '#d4f56a', '#fff3b8'], kinds: ['orb'] },
    { lit: 1, rays: .5, op: 'overlay', tint: ['#ff4fa8', '#ff7fa8', '#ffc080'], a: .7, cols: ['#ffc1dc', '#c9b2ff', '#ffe0a8', '#fff0f6'], kinds: ['orb', 'petal', 'petal'] },
    { lit: 0, rays: 0, op: 'multiply', tint: NIGHT, a: .97, night: true, cols: ['#ffe27a', '#a8f0ff', '#ffffff', '#c6ff9a'], kinds: ['star'] },
    { lit: .35, rays: .9, op: 'overlay', tint: ['#3fb4ff', '#8fdcff', '#d8f2a0'], a: .55, cols: ['#ffffff', '#c9f4ff', '#fff3b0', '#d8ffc0'], kinds: ['orb'] },
    { lit: .2, rays: .5, op: 'overlay', tint: ['#8a5cff', '#e07cf0', '#ffb8c8'], a: .72, cols: ['#d9c2ff', '#ffb8e6', '#a8e4ff', '#ffffff'], kinds: ['orb'] },
  ], OTHER = [{ op: 'overlay', lit: .8, tint: ['#8a7cff', '#ff8fd0', '#ffd0a0'], a: .62 }, { lit: 0, rays: 0, op: 'multiply', tint: NIGHT, a: .97, night: true }, { tint: ['#5a4fb8', '#e07ab4', '#ffb27a'], a: .9 }, { op: 'overlay', lit: 1, tint: ['#ff8a5c', '#ffb070', '#ffd890'], a: .6 }, { lit: 0, op: 'overlay', tint: ['#0f9fd0', '#4fe0d0', '#c8f08a'], a: .7 }];

  TOYBOX.room({
    id: '06', slug: 'amayadori', accent: '#58b368',
    create(api) {
      const { W, H, BLEED, DT, sfx, range, rand } = api, k = api, B = BLEED;
      const dry = api.layer(B.w, B.h, g => { g.translate(-B.x, -B.y); paintForest(g, k, false); }, 1.2);
      const lit = api.layer(B.w, B.h, g => { g.translate(-B.x, -B.y); paintForest(g, k, true); }, 1.1);
      const plants0 = [[612, 806, 92, '#ff8fb8'], [716, 806, 116, '#ffc53d'], [822, 804, 96, '#b79bff'], [926, 806, 118, '#ff9a6b'], [236, 1004, 84, '#ffd84f'], [846, 996, 78, '#ff9ecb'], [968, 1008, 92, '#8fb4ff'], [1092, 992, 76, '#ffb35c']];
      const LS = 1.5, leafC = api.layer(600, 270, g => { g.translate(300, 116); paintLeaf(g, k, true); }, LS);
      const beadC = api.layer(128, 128, g => paintBead(g, true), 1.4), dropC = api.layer(128, 128, g => paintBead(g, false), 1.4);
      const g3 = ramp(k, '#1f7453', '#3fa663', '#97d981'), g4 = ramp(k, '#1a6a4e', '#2f9160', '#74cb74');
      const fern = api.layer(250, 130, g => { const r = k.mulberry(5); for (let z = 0; z < 2; z++) for (let i = 0; i < 19; i++) { const t = i / 19, x = 8 + t * 224, y = 118 - Math.sin(t * 2.5) * 88 + (z ? 0 : 3), l = 46 * Math.sin((.12 + t * .88) * Math.PI * .93) + 6, a = -.9 + t * 1.6, c = z ? 4 + (i % 2) : 2; leaflet(g, x, y, l, a - 1.12, g3[c], g3[c + 1], .2); leaflet(g, x, y, l, a + 1.12, g3[c - 1], g3[c], .2); } g.strokeStyle = '#cdee9c'; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i <= 20; i++) { const t = i / 20; g.lineTo(8 + t * 224, 118 - Math.sin(t * 2.5) * 88); } g.stroke(); }, 1.3);
      const cloudC = api.layer(560, 240, g => { const L = [[84, 150, 52], [160, 112, 70], [262, 88, 84], [366, 104, 74], [462, 146, 56], [214, 154, 58], [330, 158, 62]], all = (o, z) => { g.beginPath(); for (const [x, y, r] of L) { g.moveTo(x + r * z, y + o); g.arc(x, y + o, r * z, 0, TAU); } g.fill(); };
        g.fillStyle = '#8fb0c2'; all(13, 1); let c = g.createLinearGradient(0, 10, 0, 222); c.addColorStop(0, '#ffffff'); c.addColorStop(.45, '#eaf4f7'); c.addColorStop(1, '#a9c6d4'); g.fillStyle = c; all(0, 1);
        for (const [x, y, r] of [L[6], L[5], L[4], L[0], L[3], L[1], L[2]]) { c = g.createRadialGradient(x - r * .34, y - r * .42, r * .08, x, y, r); c.addColorStop(0, 'rgba(255,255,255,1)'); c.addColorStop(.55, 'rgba(246,251,253,.75)'); c.addColorStop(.86, 'rgba(206,224,234,.45)'); c.addColorStop(1, 'rgba(170,198,212,0)'); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }, 1);
      const bloomC = plants0.map(q => api.layer(120, 120, g => { k.flower(g, 60, 60, 58, k.tone(q[3], -.14), { n: 8, rot: .39 }); k.flower(g, 60, 60, 48, q[3], { n: 8 }); }, 1.2));
      /* ---- 粒の絵は焼いて使い回す（1粒1命令） ---- */
      const baked = new Map(), bake = (key, w, h, z, paint) => { let c = baked.get(key); if (!c) baked.set(key, c = api.layer(w, h, paint, z)); return c; };
      const orbS = col => bake('orb' + col, 96, 96, 1, g => { let c = g.createRadialGradient(48, 48, 4, 48, 48, 48); c.addColorStop(0, k.alpha(k.mix(col, '#ff9a1f', .34), .95)); c.addColorStop(.3, k.alpha(k.mix(col, '#ffb02e', .36), .62)); c.addColorStop(.6, k.alpha(col, .24)); c.addColorStop(1, k.alpha(col, 0)); g.fillStyle = c; g.fillRect(0, 0, 96, 96); c = g.createRadialGradient(43, 42, 1, 48, 48, 17); c.addColorStop(0, '#ffffff'); c.addColorStop(.6, k.mix(col, '#ffffff', .6)); c.addColorStop(1, k.mix(col, '#ffffff', .15)); g.fillStyle = c; g.beginPath(); g.arc(48, 48, 16, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; k.starPath(g, 48, 48, 28, 0, 4, .12); g.fill(); });
      const sparkS = col => bake('spark' + col, 64, 64, 1.2, g => { const c = g.createRadialGradient(32, 32, 1, 32, 32, 31); c.addColorStop(0, k.alpha(col, .95)); c.addColorStop(.3, k.alpha(col, .5)); c.addColorStop(1, k.alpha(col, 0)); g.fillStyle = c; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fffdf0'; k.starPath(g, 32, 32, 18, 0, 4, .26); g.fill(); });
      const heartS = col => bake('heart' + col, 44, 44, 1.4, g => { g.fillStyle = col; k.heartPath(g, 22, 22, 13); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(16, 17, 4, 2.6, -.6, 0, TAU); g.fill(); });
      const petalS = col => bake('petal' + col, 320, 40, 1.2, g => { for (let i = 0; i < 8; i++) { g.save(); g.translate(20 + i * 40, 20); g.rotate(i * TAU / 8); g.scale(1, .5 + .5 * Math.abs(Math.cos(i * 1.1))); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 15, 9.5, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.42)'; g.beginPath(); g.ellipse(-3, -2, 8, 3.4, 0, 0, TAU); g.fill(); g.restore(); } });
      const starS = col => bake('star' + col, 224, 56, 1.2, g => { for (let i = 0; i < 4; i++) { const x = 28 + i * 56, c = g.createRadialGradient(x, 28, 2, x, 28, 27); c.addColorStop(0, k.alpha(col, .7)); c.addColorStop(1, k.alpha(col, 0)); g.fillStyle = c; g.fillRect(x - 28, 0, 56, 56); g.fillStyle = col; k.starPath(g, x, 28, 18, i * TAU / 20); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; k.starPath(g, x - 1.5, 26, 9, i * TAU / 20); g.fill(); } });
      const fluffS = () => bake('fluff', 72, 84, 1.2, g => { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineCap = 'round'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(36, 34); g.lineTo(38, 72); g.stroke(); g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i < 15; i++) { const a = Math.PI * (1.02 + i / 14 * .96), l = 27 + (i % 2) * 5; g.moveTo(36, 34); g.lineTo(36 + Math.cos(a) * l, 36 + Math.sin(a) * l); } g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 15; i++) { const a = Math.PI * (1.02 + i / 14 * .96), l = 27 + (i % 2) * 5; g.beginPath(); g.arc(36 + Math.cos(a) * l, 36 + Math.sin(a) * l, 2.1, 0, TAU); g.fill(); } g.fillStyle = '#d9a25c'; g.beginPath(); g.ellipse(38, 75, 3, 6, 0, 0, TAU); g.fill(); });
      const bubS = () => bake('bub', 240, 240, 1.1, g => { let c = g.createRadialGradient(120, 120, 60, 120, 120, 116); c.addColorStop(0, 'rgba(255,255,255,.04)'); c.addColorStop(.55, 'rgba(160,226,255,.2)'); c.addColorStop(.82, 'rgba(255,150,226,.46)'); c.addColorStop(.95, 'rgba(160,240,255,.72)'); c.addColorStop(1, 'rgba(255,255,255,.9)'); g.fillStyle = c; g.beginPath(); g.arc(120, 120, 116, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.beginPath(); g.arc(120, 120, 114, 0, TAU); g.stroke(); g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.arc(120, 120, 95, 3.5, 4.5); g.stroke(); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(120, 120, 98, .4, 1.1); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(76, 60, 13, 8, -.7, 0, TAU); g.fill(); });
      const twinkS = bake('twink', 64, 64, 1, g => { g.fillStyle = '#ffffff'; k.starPath(g, 32, 32, 31, 0, 4, .16); g.fill(); });
      const dropS = bake('drop', 48, 36, 2, g => { for (let i = 0; i < 2; i++) { g.save(); g.translate(12 + i * 24, i ? 14 : 22); g.scale(1, i ? -1 : 1); g.fillStyle = '#dff7fb'; g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(10, -2, 9.5, 2); g.arc(0, 2, 9.5, 0, Math.PI); g.quadraticCurveTo(-10, -2, 0, -18); g.fill(); g.fillStyle = 'rgba(120,190,205,.55)'; g.beginPath(); g.ellipse(2, 6, 6, 4, 0, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-3, 0, 2.8, 0, TAU); g.fill(); g.restore(); } });
      const splS = bake('spl', 432, 56, 1.6, g => { for (let i = 0; i < 6; i++) { const u = (i + .4) / 6, x = 36 + i * 72, r = 5 + u * 19, h = Math.sin(u * Math.PI) * 21, a = 1 - u * .45; g.strokeStyle = `rgba(255,255,255,${.8 * a})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, 42, r, r * .36, 0, 0, TAU); g.stroke(); g.fillStyle = `rgba(255,255,255,${a})`; for (const [d, q] of [[-.8, .8], [.12, 1.15], [.9, .7]]) { g.beginPath(); g.arc(x + d * r, 42 - h * q, 3 * (1 - u * .4), 0, TAU); g.fill(); } } });
      const SPR = { spark: sparkS, heart: heartS, petal: petalS, star: starS, orb: orbS };
      const pool = max => { const m = api.motes(max); return { list: m.list, update: m.update, add(o) { if (SPR[o.kind]) SPR[o.kind](o.color); m.add(o); }, draw(g) {
        for (const p of m.list) { const u = p.t / p.life, al = Math.min(1, (1 - u) / p.fade) * Math.min(1, p.t * 14 + .25); if (al <= .01) continue; g.globalAlpha = al; const K = p.kind;
          if (K === 'drop') { const z = p.r / 10, i = p.vy < 0 ? 1 : 0; g.drawImage(dropS, i * 48, 0, 48, 72, p.x - 12 * z, p.y - (i ? 14 : 22) * z, 24 * z, 36 * z); }
          else if (K === 'spark') { const z = p.r * (1 - u * .3) / 15; g.drawImage(sparkS(p.color), p.x - 32 * z, p.y - 32 * z, 64 * z, 64 * z); }
          else if (K === 'heart') { const z = p.r / 15; g.drawImage(heartS(p.color), p.x - 22 * z, p.y - 22 * z, 44 * z, 44 * z); }
          else if (K === 'petal') { const z = p.r / 14, i = ((Math.floor((p.rot + p.t * 2.4) * 1.27) % 8) + 8) % 8; g.drawImage(petalS(p.color), i * 48, 0, 48, 48, p.x - 20 * z, p.y - 20 * z, 40 * z, 40 * z); }
          else if (K === 'star') { const z = p.r / 16, i = Math.floor(p.t * 9 + p.rot) & 3; g.drawImage(starS(p.color), i * 67.2, 0, 67.2, 67.2, p.x - 28 * z, p.y - 28 * z, 56 * z, 56 * z); }
          else if (K === 'fluff') { const z = p.r / 30; g.drawImage(fluffS(), p.x - 36 * z, p.y - 42 * z, 72 * z, 84 * z); }
          else if (K === 'bub') { const q = p.r * (1 + Math.sin(p.t * 5 + p.rot) * .05); g.drawImage(bubS(), p.x - q, p.y - q, q * 2, q * 2); }
          else if (K === 'leaf') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.drawImage(leafC, -p.r, -p.r * .4, p.r * 2, p.r * .9); g.restore(); }
          else { g.strokeStyle = p.color; g.lineWidth = Math.max(1, p.r * .16 * (1 - u)); g.beginPath(); g.arc(p.x, p.y, p.r * (.3 + .7 * k.easeOut(u)), 0, TAU); g.stroke(); }
        } g.globalAlpha = 1; } }; };
      const ray = api.layer(220, 256, g => { for (let i = 0; i < 128; i++) { const y = i * 2, w = 40 + i * 1.2, c = g.createLinearGradient(110 - w / 2, 0, 110 + w / 2, 0), a = Math.sin(Math.min(1, i / 128 * 1.05) * Math.PI) ** .6 * .9; c.addColorStop(0, 'rgba(255,248,205,0)'); c.addColorStop(.3, `rgba(255,232,150,${a * .75})`); c.addColorStop(.5, `rgba(255,240,180,${a})`); c.addColorStop(.7, `rgba(255,232,150,${a * .75})`); c.addColorStop(1, 'rgba(255,248,205,0)'); g.fillStyle = c; g.fillRect(110 - w / 2, y, w, 2); } }, 1);
      const front = api.layer(560, 420, g => { const r = k.mulberry(21); const big = (x, y, l, a, q) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(l / R, l / R * 1.5); g.translate(0, -D * 1.1); g.rotate(Math.PI); outline(g, R * .8, D * 1.15); const c = g.createLinearGradient(-R, -D, R * .4, D); c.addColorStop(0, g4[q]); c.addColorStop(1, g4[q + 3]); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(214,250,170,.55)'; g.lineWidth = 4; g.stroke(); g.strokeStyle = 'rgba(214,250,170,.5)'; g.lineWidth = 6; for (const [vx, vy] of [[0, 1.3], [.6, .5], [-.6, .5], [.74, -.4], [-.74, -.4]]) { g.beginPath(); g.moveTo(0, -.3 * D); g.quadraticCurveTo(vx * R * .4, vy * D * .4 - 12, vx * R * .8, vy * D); g.stroke(); } g.restore(); };
        for (const [x, y, l, a, q] of [[60, 250, 92, -.55, 1], [150, 236, 96, -.12, 2], [256, 262, 92, .42, 1], [350, 316, 84, .85, 2], [20, 330, 92, -.95, 3], [306, 344, 80, .3, 3], [410, 380, 66, 1.1, 3], [200, 310, 88, .05, 3]]) { g.strokeStyle = g4[1]; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y + 70, 190, 430); g.stroke(); big(x, y, l, a, q); }
        hydrangea(g, k, r, 96, 330, 60, ['#8fd3ff', '#5788e4']); hydrangea(g, k, r, 204, 344, 56, ['#b3b8ff', '#7570e2']); hydrangea(g, k, r, 300, 384, 44, ['#f4b0e0', '#b765d2']); }, 1.2);
      const frontN = api.layer(560, 420, g => { g.drawImage(front, 0, 0, 560, 420); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(22,40,120,.66)'; g.fillRect(0, 0, 560, 420); }, .8);
      const stalkC = api.layer(100, 50, g => { k.leaf(g, 50, 40, 44, -.5, '#5dba58'); k.leaf(g, 50, 44, 40, -2.6, '#4aa552'); }, 1.4);
      const moonC = api.layer(300, 300, g => { let c = g.createRadialGradient(118, 108, 10, 150, 150, 142); c.addColorStop(0, '#fffef2'); c.addColorStop(.6, '#fff0b4'); c.addColorStop(1, '#f7cf77'); g.fillStyle = c; g.beginPath(); g.arc(150, 150, 140, 0, TAU); g.fill(); for (const [x, y, r] of [[196, 112, 26], [104, 178, 20], [178, 206, 15], [92, 92, 12], [228, 174, 11]]) { g.fillStyle = 'rgba(232,180,92,.34)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,250,220,.5)'; g.beginPath(); g.arc(x + 2, y + 3, r * .84, 0, TAU); g.fill(); } }, 1);

      const rainAir = sfx.ambience('rain', .9), birds = sfx.ambience('birds', .15), spr = api.spring;
      // 思い出: ごほうびの回数（場面の順番と、森の育ち）・森に住みついた友だち・花の咲きぐあい
      const mem = api.memo || {}, n0 = Number.isFinite(mem.n) && mem.n > 0 ? Math.min(9999, Math.floor(mem.n)) : 0, res = (Array.isArray(mem.h) ? mem.h : []).filter(q => q in INST).slice(0, 4);
      const save = () => { mem.v = 2; mem.n = rewards; mem.h = res.slice(); mem.f = plants.map(p => p.lv); };
      let spin = 0, t = 0, sun = 0, phase = 'play', sunT = 0, round = n0, rewards = n0, order = 0, beat = 0, beatT = 0, singT = 0, dripT = 1.5, held = false, moved = 0, grabX = 0, grabY = 0, mergeT = 0, doorGlow = spr(0, 60, 7), poke = 0, called = 0, carry = 0, pours = 0, lastPay = n0, lastGrow = n0, pulse = 0, flingT = 0, tick = 0;
      let eager = 0, miss = 0, tries = 0, same = 0, nx = 0, coolN = 0, heldT = 0, moveT = 0, ride = 0;   // さわるたびに進む分
      const L = { x: 560, y: REST, vx: 0, vy: 0, tx: 560, ty: REST, th: spr(0, 80, 8.5), fl: spr(0, 210, 8), fr: spr(0, 210, 8), pit: spr(1, 150, 10), hop: spr(0, 110, 9), shine: 0 };
      let swL = .9; const poro = { x: 495, y: GY + 8, vx: 0, up: false, sw: spr(0, 24, 2.4), joy: .5, ph: 0, sq: spr(0, 240, 12), land: 0 };
      const beads = [], falls = [], orbs = [], spl = [], ticks = [], puffs = [], motes = pool(110), sparks = pool(80), air = pool(90);
      const drums = [{ x: 188, y: 690, r: 64, c: '#ff9db2' }, { x: 284, y: 738, r: 58, c: '#ffcf5e' }, { x: 372, y: 782, r: 52, c: '#8fd8ff' }].map((d, i) => ({ ...d, i, sq: spr(0, 260, 9), gl: 0 }));
      const plants = plants0.map(([x, y, h, c], i) => ({ x, y, h, c, i, base: 0, lv: i % 5 === 1 ? 1 : 0, open: spr(0, 90, 8), bend: spr(0, 120, 6), dip: spr(0, 160, 8), front: y > 900 }));
      const OPEN = [.12, .42, .82, 1.12], FLOW = [1, 6, 3, 0, 5, 2, 7, 4], flowerUp = n => { const p = plants[FLOW[(n - 1) % 8]]; p.base = n > 8 ? 3 : 2; return p; };   // ごほうび1回に1輪、ずっと咲く花がふえる
      for (let i = 1; i <= Math.min(16, n0); i++) flowerUp(i); plants.forEach((p, i) => { const q = Array.isArray(mem.f) ? mem.f[i] : 0; p.lv = Math.max(p.lv, p.base, q === 1 || q === 2 || q === 3 ? q : 0); p.open.set(OPEN[p.lv]); });
      const frog = { x: 610, y: 972, joy: 0, hop: 0, vy: 0, ph: 0, big: spr(.82, 36, 7) }, rings = [];
      const kids = [{ x: 366, hx: 396, y: 978 }, { x: 726, hx: 704, y: 976 }].map(q => ({ ...q, s: spr(0, 80, 9), hop: 0, vy: 0, joy: 0, own: false }));
      const lamps = [0, 1, 2, 3, 4].map(i => ({ x: 1046 - i * 62, y: [292, 272, 246, 230, 218][i], on: i < n0 ? 1 : 0, sw: spr(0, 30, 1.6), c: ['#ffd05e', '#ff9ab6', '#8fdcff', '#b7f07e', '#d3b2ff'][i] }));
      const wins = WIN.map(w => ({ ...w, kind: null, out: false, pop: spr(0, 130, 9), wave: 0, glow: 0 }));
      const bushes = [[-70, 760, 1], [66, 812, .62], [486, 806, .55], [664, 812, .46], [872, 812, .5], [1010, 850, .52], [1440, 890, .8]].map(([x, y, s], i) => ({ x, y, s, i, sh: spr(0, 70, 4) }));
      const grown = [], homes = [], flies = { on: 0 };
      function growOne(i, now) { // i 番めの育つ物を森におく
        const G = GROW[i]; if (!G) return null; if (G.t === 'kid') { const q = kids[G.i]; q.own = true; q.s.to = .5; if (now) q.s.v = .5; return { x: q.hx, y: q.y - 40 }; } if (G.t === 'fly') { flies.on = now ? 1 : .01; return { x: 560, y: 640 }; }
        const o = { G, x: G.x, y: G.y, z: G.z || 1, pop: spr(now ? 1 : 0, 110, 8), sw: spr(0, 26, 1.6), wave: 0 }; o.pop.to = 1; const mk = j => api.layer(G.w, G.h, g => G.p(g, k, o.kind, j), 1.15);
        if (G.t === 'home') { const n = homes.length; o.kind = res[n] || (res[n] = ['bunny', 'mouse', 'bear', 'cat'][n]); o.a = mk(0); o.b = mk(1); homes.push(o); } else o.a = mk(0); grown.push(o);
        return G.t === 'home' ? { x: o.x, y: G.sway ? o.y + 110 : o.y - 90, home: o } : { x: G.x + (G.w / 2 - G.ax), y: G.y + (G.h / 2 - G.ay) };
      }
      for (let i = 0; i < Math.min(n0, GROW.length); i++) growOne(i, true);
      const friends = []; let entering = 0;
      // 雨すじ
      const RN = 190, rx = new Float32Array(RN), ry = new Float32Array(RN), rs = new Float32Array(RN), rz = new Float32Array(RN), rg = new Float32Array(RN);
      const drop = (i, y) => { rx[i] = range(-250, 1640); ry[i] = y; rz[i] = rand(); rs[i] = lerp(1050, 1650, rz[i]); rg[i] = lerp(790, 1010, rz[i]) + range(-14, 14); }; for (let i = 0; i < RN; i++) drop(i, range(-900, 1000));
      // 森の葉にのった玉（ごほうびで光って舞い上がる）
      const dew = []; { const r = k.mulberry(9); for (const [x, y, sx, sy, n] of [[-60, 700, 130, 60, 6], [60, 740, 70, 30, 4], [270, 770, 100, 20, 3], [540, 762, 120, 18, 5], [760, 764, 130, 20, 5], [940, 740, 60, 30, 4], [40, 130, 150, 90, 7], [860, 218, 110, 10, 5], [1180, 24, 190, 44, 8], [240, 1000, 60, 20, 3], [860, 1010, 200, 20, 6], [1260, 1000, 60, 20, 4], [240, 640, 200, 40, 4], [800, 640, 200, 40, 4]]) for (let i = 0; i < n; i++) dew.push({ x: x + (r() - .5) * 2 * sx, y: y + (r() - .5) * 2 * sy, s: 3.4 + r() * 3.2, p: r() * TAU, off: 0, lit: 0 }); }

      const cosT = () => Math.cos(L.th.v), sinT = () => Math.sin(L.th.v);
      const bend = a => 15 * (a / R) * (a / R) + (a < 0 ? L.fl.v : L.fr.v) * (a / R) * (a / R);
      const surfY = (a, s) => L.y + L.hop.v + a * sinT() + (s * L.pit.v + bend(a)) * cosT();   // 葉の面の画面 y（a 横, s 奥行きの画素）
      const covers = x => Math.abs(x - L.x) < 244;
      const splash = (x, y, s) => { if (spl.length > 46) spl.shift(); spl.push({ x, y, s, t: 0 }); };
      const spray = (x, y, n, v, r, up = 1) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + range(-1.15, 1.15) * up; motes.add({ x, y, vx: Math.cos(a) * v * range(.4, 1), vy: Math.sin(a) * v * range(.5, 1.1), g: 1500, r: r * range(.5, 1), kind: 'drop', color: '#dff7fb', life: range(.35, .6), drag: .2 }); } };

      /* ---- 葉の上の玉 ---- */
      function addBead(a, b, r, va = 0, vb = 0) {
        if (beads.length >= 58) { const q = beads[Math.floor(rand() * beads.length)]; q.r = Math.pow(q.r ** 3 + r ** 3, 1 / 3); return q; }
        const o = { a, b, r, va, vb, h: 0, vh: 0, w: .22, p: rand() * TAU, age: 0 }; beads.push(o); return o;
      }
      function shed(q, i) { // 縁からつるん
        beads.splice(i, 1); const s = q.b * D / R, x = L.x + q.a * cosT(), y = surfY(q.a, s) - q.r * .5 - q.h, side = q.a < 0 ? L.fl : L.fr, m = (q.r / 30) ** 2;
        side.kick(q.b * D / R > at(FRONT, q.a) * .9 && Math.abs(q.a) < R * .5 ? 60 * m : 240 * m);
        fall(x, y, L.vx * .8 + q.va * cosT(), L.vy * .5 + Math.abs(q.va) * .12 + (q.b > 0 ? 60 : 20) - Math.max(0, q.vh) - (Math.abs(q.va) > 520 ? range(60, 330) : 0), Math.abs(q.va) > 520 ? Math.max(6.5, q.r) : q.r, q.b > -40);
        if (Math.abs(q.va) > 520 && flingT <= 0) { flingT = .45; sfx.fx('whoosh', { vol: .22, deg: 3 }); sfx.fx('splash', { vol: .2, deg: 4 }); spray(x, y, 7, 420, 7); }
        if (q.r > 15) { sfx.fx('drop', { deg: clamp(6 - q.r * .32, -7, 3), vol: clamp(q.r / 26, .3, 1) }); if (q.r > 24) pours++; }
      }
      function fall(x, y, vx, vy, r, frontSide, kind) {
        if (falls.length > 70) falls.shift(); const T = 1.0 * Math.sqrt(Math.max(.05, (GY - y) / 900)), lx = x + vx * T, wet = Math.abs(lx - POND.x) < POND.rx * .86;
        falls.push({ x, y, vx, vy, r, gy: frontSide ? (wet ? POND.y + range(-10, 14) : range(884, 940)) : range(836, 858), t: 0, w: .3, kind: kind || 'off', hits: 0 });
      }
      function hopBeads(v) { for (const q of beads) { q.vh = Math.max(q.vh, v * range(.65, 1.15) * (q.r > 20 ? .72 : 1)); q.va += (q.a / R) * v * .34 + range(-40, 40); q.vb += range(-40, 60); } }

      function stepBeads(dt, lax, lay) {
        const th = L.th.v, st = Math.sin(th); const ine = lax * (.46 + .5 * Math.min(1, Math.abs(lax) / 9000)); let load = 0, mass = 0, lr = 0, rr = 0;   // 急に動かすほど、玉はその場に残って縁から飛ぶ
        for (let i = beads.length - 1; i >= 0; i--) {
          const q = beads[i]; q.age += dt; q.w *= Math.exp(-3.2 * dt); q.p += dt * (26 - q.r * .3);
          if (q.h > 0 || q.vh > 0) { q.vh -= 1500 * dt; q.h += q.vh * dt; q.va -= lax * dt * .8; if (q.h <= 0) { q.w = Math.min(.4, .1 + Math.abs(q.vh) / 1500); q.h = 0; q.vh = 0; if (q.r > 12 && rand() < .5) spray(L.x + q.a * cosT(), surfY(q.a, q.b * D / R) - q.r, 2, 170, 4); } }
          else {
            const f = q.a < 0 ? L.fl.v : L.fr.v, sl = st + 2 * f * q.a / (R * R) * 1.2;
            const small = q.r < 7 ? 1 : 0; q.va += (1500 * sl * (small ? .8 : 1) - ine - 2.1 * clamp(q.a, -84, 84)) * dt; q.vb += (-2.6 * (q.b - 26) + lay * .05 + Math.sin(t * 1.1 + q.p * .02) * 10) * dt; const d = Math.exp(-(small ? 1.7 : .85) * dt); q.va *= d; q.vb *= Math.exp(-1.6 * dt);
          }
          q.a += q.va * dt; q.b += q.vb * dt; const s = q.b * D / R, m = (q.r / 40) ** 3; load += m * q.a / R; mass += m; if (q.a < 0) lr += m * Math.abs(q.a) / R; else rr += m * q.a / R;
          if (Math.abs(q.a) > R * .97 || s > at(FRONT, q.a) + 1 || s < at(BACK, q.a) - 1) shed(q, i);
        }
        // くっついて大きくなる
        mergeT -= dt;
        for (let i = beads.length - 1; i > 0; i--) { const p = beads[i]; for (let j = i - 1; j >= 0; j--) { const q = beads[j], da = p.a - q.a, db = (p.b - q.b) * .55, m = (p.r + q.r) * .86; if (Math.abs(p.h - q.h) < 14 && da * da + db * db < m * m) { const mp = p.r ** 3, mq = q.r ** 3, s = mp + mq, big = Math.max(p.r, q.r), sm = Math.min(p.r, q.r); q.a = (p.a * mp + q.a * mq) / s; q.b = (p.b * mp + q.b * mq) / s; q.va = (p.va * mp + q.va * mq) / s; q.vb = (p.vb * mp + q.vb * mq) / s; q.r = Math.cbrt(s); q.w = Math.min(.42, q.w * .7 + sm / big * .36); if (sm > 8 && mergeT <= 0) { mergeT = .09; sfx.fx('drop', { deg: clamp(9 - q.r * .34, -5, 8), vol: clamp(sm / 22, .18, .6) }); } beads.splice(i, 1); break; } } }
        L.load = load; L.mass = mass; L.fl.to = Math.min(46, lr * 60); L.fr.to = Math.min(46, rr * 60); L.hop.to = Math.min(34, mass * 13); if (phase === 'sun' && sunT < END + .6) { const q = [-26, 0, -76, 14, -20][scn()]; L.fl.to = L.fr.to = q; }
      }

      /* ---- 落ちる水 ---- */
      function burst(f, x, y, big) { const n = clamp(Math.round(f.r * .5), 2, 13); spray(x, y, n, 170 + f.r * 9, 3 + f.r * .2); if (big) sparks.add({ x, y, r: 14 + f.r * 1.5, kind: 'ring', color: '#f4ffff', life: .45 }); }
      function stepFalls(dt) {
        for (let i = falls.length - 1; i >= 0; i--) {
          const f = falls[i], y0 = f.y; f.t += dt; f.w *= Math.exp(-2 * dt); f.vy += 1900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= Math.exp(-.25 * dt); let gone = false;
          if (f.vy > 0 && (f.kind === 'drip' || f.t > .3)) { const a = (f.x - L.x) / cosT(); if (Math.abs(a) < R * .94) { const s = lerp(at(BACK, a), at(FRONT, a), .5), y = surfY(a, s); if (y0 <= y + 14 && f.y >= y) { const q = addBead(a, s * R / D, f.r, f.vx * .2, 0); q.w = .5; (a < 0 ? L.fl : L.fr).kick(f.r * 5); burst(f, f.x, y, false); sfx.fx('drop', { deg: 2, vol: .3 }); falls.splice(i, 1); continue; } } }
          if (f.vy > 0) for (const d of drums) if (Math.abs(f.x - d.x) < d.r + 10 && y0 <= d.y + 12 && f.y >= d.y - 6) { hitDrum(d, f); gone = f.r < 8 || f.hits > 5; break; }
          if (!gone) for (const p of plants) { const h = head(p); if (Math.abs(f.x - h.x) < 58 && f.y > h.y - 40 && f.y < h.y + 60) { hitPlant(p, f.r); burst(f, f.x, h.y - 10, f.r > 12); gone = true; break; } }
          if (!gone && f.r > 10 && f.kind === 'off') { for (const a of friends) if (a.st !== 'home' && a.st !== 'enter' && Math.abs(f.x - a.x) < 44 && f.y > a.y - 160 && f.y < a.y - 60) { a.shake = Math.max(a.shake, .55); a.hop = 1; burst(f, f.x, a.y - 148, true); sfx.fx('giggle', { vol: .5 }); gone = true; break; } }
          if (!gone && f.y >= f.gy) { const wet = f.gy > 940 && Math.abs(f.x - POND.x) < POND.rx * .92; if (wet) plop(f.x, f.gy, f.r); else { splash(f.x, f.gy, f.r * .16 + .7); burst(f, f.x, f.gy, f.r > 14); if (f.r > 14) sfx.fx('splash', { vol: clamp(f.r / 60, .16, .5), deg: clamp(5 - f.r * .2, -4, 4) }); else if (f.r > 7 && rand() < .5) sfx.fx('drop', { deg: 5, vol: .16 }); } gone = true; }
          if (gone) falls.splice(i, 1);
        }
      }
      function hitDrum(d, f) {
        d.sq.kick(clamp(f.r * 26, 110, 760)); d.gl = 1; const v = clamp(f.r / 34, .22, 1); sfx.note('marimba', [0, 2, 4][d.i] + (f.r < 10 ? 5 : 0), { vol: .07 + .13 * v }); if (f.r > 12) sfx.note('wood', [0, 2, 4][d.i], { vol: .09 * v });
        burst(f, f.x, d.y - 4, f.r > 12); f.hits++; f.kind = 'bounce'; if (f.r < 8) return;
        const nx = d.i < 2 ? drums[d.i + 1].x : POND.x - 70, ny = d.i < 2 ? drums[d.i + 1].y : POND.y - 6, up = 660, T = (up + Math.sqrt(up * up + 2 * 1900 * (ny - d.y))) / 1900; f.y = d.y - 8; f.vy = -up; f.vx = (nx - f.x) / T * 1.03; f.gy = d.i < 2 ? 900 : POND.y; f.r *= .96; f.w = .5; f.t = -9;
      }
      function plop(x, y, r) { rings.push({ x, y, t: 0, r: 26 + r * 3.4 }); if (rings.length > 12) rings.shift(); spray(x, y, clamp(Math.round(r * .4), 2, 9), 190 + r * 7, 3 + r * .16); sfx.fx('drop', { deg: clamp(3 - r * .2, -6, 3), vol: clamp(r / 24, .2, .8) }); if (r > 9) croak(); }
      function croak() { if (frog.joy > 1.1) return; frog.joy = 1.5; frog.vy = -330; for (const [d, q] of [[.1, 0], [.3, 0], [.52, 2]]) { sfx.tone({ f: 300 + q * 40, to: 420 + q * 50, dur: .12, type: 'triangle', vol: .09, delay: d, attack: .02 }); } sfx.note('marimba', 5 + Math.floor(rand() * 4), { vol: .06, delay: .5 }); sparks.add({ x: frog.x, y: frog.y - 118, vy: -40, r: 11, kind: 'heart', color: '#ff9db6', life: 1.1 }); }
      const head = p => ({ x: p.x + p.bend.v * 40, y: p.y - p.h + p.dip.v * 40 + Math.abs(p.bend.v) * 10 });
      function hitPlant(p, r) {
        p.dip.kick(clamp(r * .22, 1, 6)); p.bend.kick(range(-1, 1) * 3 + (rand() < .5 ? -2 : 2)); if (r < 11) { sfx.fx('tick', { vol: .3, deg: p.i }); return; }
        if (p.lv < 3) { p.lv++; p.open.to = OPEN[p.lv]; p.open.kick(6); save(); const h = head(p); sfx.note('musicbox', p.i + p.lv, { vol: .13 }); sfx.note('marimba', p.i, { vol: .09 }); for (let i = 0; i < 5 + p.lv * 3; i++) { const a = range(0, TAU); sparks.add({ x: h.x, y: h.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150 - 60, g: 120, drag: 1.4, r: range(5, 9), kind: p.lv > 2 ? 'petal' : 'spark', color: p.c, life: range(.6, 1.2), spin: 3 }); } }
        else { const h = head(p); sfx.note('musicbox', p.i + 3, { vol: .1 }); for (let i = 0; i < 7; i++) sparks.add({ x: h.x, y: h.y, vx: range(-130, 130), vy: range(-190, -40), g: 160, drag: 1.1, r: 9, kind: 'petal', color: p.c, life: 1.5, spin: 3, sway: 30 }); }
      }

      /* ---- 友だち ---- */
      const inst = (kind, deg, vol, delay = 0) => { const q = INST[kind] || INST.bunny; sfx.note(q[0], deg + q[1], { vol, delay }); };
      const HOME = 860, WAIT0 = 86, WAIT1 = 1060, leafLo = () => Math.min(306, 150 + Math.max(0, row(-1).length * 80 - 4)), ZONES = [[WAIT0, 136], [212, 272], [846, 892], [942, 988]];
      function invite() { // 新しい、ぬれた友だち
        const set = round < SETS.length ? SETS[round] : k.FRIENDS.filter(q => q in INST); const kinds = [], src = set.slice(); while (kinds.length < 4) kinds.push(round === 0 ? src.shift() : src.splice(Math.floor(rand() * src.length), 1)[0]);
        friends.length = 0; order = 0; entering = 0; eager = 0; tries = 0; const z = ZONES; if (round && !held) { L.tx = 560; called = 0; }
        kinds.forEach((kind, i) => { const zone = z[i].slice(), home = (zone[0] + zone[1]) / 2; friends.push({ kind, i, x: home, y: GY + [2, 12, 5, 9][i], vx: 0, zone, to: home, st: 'wait', wt: range(.3, 1.6), dryT: 0, shake: 0, hop: 0, run: 0, side: 0, mk: 0, dash: false, ph: rand() * 6, ord: -1, joy: 0, wor: 1, sing: 0, look: 0, arr: round > 0, ar: round ? -.3 - i * .38 : 2, fx: 0, lp: 0, come: 0 }); });
      }
      invite();
      const row = d => friends.filter(a => a.st === 'follow' && a.side === d).sort((a, b) => (a.x - b.x) * d);   // 葉の下の列（d = -1 左 / 1 右）。ぽろに近い順
      function rescue(a) { a.side = a.x < poro.x ? -1 : 1; const nl = row(-1).length; if (row(a.side).length > 1 || (a.side < 0 && L.tx < 116 + 80 * nl)) a.side = -a.side;   // 左のはしで立つ所がなければ、右へまわる
        a.mk = 0; a.run = 0; a.come = 0; miss = 0; a.st = 'follow'; a.shake = .8; a.ord = order++; a.joy = 1.4; a.dryT = 0; sfx.fx('rub', { deg: 3, vol: .5 }); [0, 1, 2].forEach(i => inst(a.kind, MEL[(a.ord * 2 + i) % 8], .13, .12 + i * .13)); motes.add({ x: a.x, y: a.y - 176, vx: range(-60, 60), vy: -90, g: 90, r: 30, kind: 'leaf', color: '#6cc75a', life: 1.6, spin: 2, sway: 40 }); poro.joy = 1.2; }
      function stepFriends(dt) {
        for (const a of friends) {
          if (a.st === 'home') continue; const dx = L.x - a.x, cov = covers(a.x) && L.y < 640; a.joy = Math.max(0, a.joy - dt); a.sing = Math.max(0, a.sing - dt * 2.4); if (a.shake > 0) { const s0 = a.shake; a.shake -= dt; if (Math.floor(s0 * 22) !== Math.floor(a.shake * 22)) { const s = rand() < .5 ? -1 : 1; motes.add({ x: a.x + s * 24, y: a.y - range(50, 130), vx: s * range(160, 330), vy: range(-240, -40), g: 1300, r: range(3, 6), kind: 'drop', color: '#e6fbff', life: .5 }); } }
          
          let want = 0;
          if (a.st === 'wait') {
            a.wor = Math.min(1, a.wor + dt * 3); a.wt -= dt; if (a.wt <= 0) { a.to = a.zone[0] + rand() * (a.zone[1] - a.zone[0]); a.wt = range(1.4, 3.2); }
            if (a.arr) { const r0 = a.ar; a.ar += dt; if (r0 < 0 && a.ar >= 0) { sfx.fx('rub', { deg: 2, vol: .4 }); for (const b of bushes) if (Math.abs(b.x - a.x) < 170) b.sh.kick(2); for (let i = 0; i < 4; i++) fall(a.x + range(-50, 50), 790, range(-60, 60), -160, 5, false, 'bounce'); } if (r0 < 1 && a.ar >= 1) { a.arr = false; splash(a.x, a.y + 4, 1.3); spray(a.x, a.y, 5, 180, 5); inst(a.kind, 2, .12); } a.to = a.x; }
            want = clamp((a.to - a.x) * 4, -105, 105); a.look = clamp(dx / 300, -1, 1);
            if (a.run > 0) { a.run -= dt; want = Math.sign(dx) * 250; for (const b of friends) if (b !== a && b.st !== 'enter' && (b.x - a.x) * want > 0 && Math.abs(b.x - a.x) < 92) want = 0; a.zone[0] = a.x - 26; a.zone[1] = a.x + 26; a.to = a.x; }
            if (a.come > 0) { a.come = Math.max(0, a.come - dt); want = Math.sign(dx) * 280; a.to = a.x; a.wt = 1; }
            if (cov && !a.arr) { a.dryT += dt; want *= .3; if (a.dryT > .14) rescue(a); } else a.dryT = 0;
            if (!cov && rand() < dt * 7) { splash(a.x + range(-26, 26), a.y - 152, .55); }
          } else if (a.st === 'follow') {
            const rank = row(a.side).indexOf(a), slot = clamp(L.x + (a.side > 0 ? 80 + rank * 88 : -154 - rank * 88), 40, 1190); a.mk = (a.x - poro.x) * a.side < 0 ? 0 : Math.min(1, a.mk + dt * 2.2); want = Math.abs(slot - a.x) < 7 ? 0 : clamp((slot - a.x) * 6.5, -680, 680); if (a.shake > .3) want *= .25; a.wor = cov ? Math.max(0, a.wor - dt * 5) : Math.min(1, a.wor + dt * 5); a.look = lerp(a.look, clamp((slot - a.x) / 90, -1, 1), .1);
            if (L.x > HOME && a.x > L.x - 330 && entering <= 0 && a.shake <= 0 && !friends.some(b => b.st === 'follow' && b.x > a.x)) goHome(a);
          } else { // enter: 戸口へかけこむ
            want = clamp((DOOR - a.x) * 7, -430, 430); a.wor = 0; a.joy = 1; if (Math.abs(DOOR - a.x) < 26) { a.ent += dt; a.x = lerp(a.x, DOOR, .2); want = 0; if (a.ent > .42) arrive(a); }
          }
          a.vx += (want - a.vx) * Math.min(1, 11 * dt); a.x += a.vx * dt; a.x0 = a.x; 
          if (a.hop > 0) { a.hop = Math.max(0, a.hop - dt * 2.6); }
        }
        entering -= dt;
        // 列をくずさない: ぽろの左右に、体ひとつ分ずつ間をあける（助けた直後はゆっくり広がる）
        for (const d of [-1, 1]) { let edge = d > 0 ? poro.x : Math.max(poro.x, L.x - 200), need = d > 0 ? 104 : 88, m0 = 1; for (const a of row(d)) { if ((a.x - poro.x) * d < 0) continue; const lim = edge + d * need * Math.min(a.mk, m0); if ((a.x - lim) * d < 0) a.x = lim; edge = a.x; need = 82; m0 = a.mk; } }
        const ws = friends.filter(a => a.st === 'wait'); for (const a of ws) for (const b of ws) if (a !== b && Math.abs(a.x - b.x) < 88) a.x += (a.x < b.x || (a.x === b.x && a.i < b.i) ? -1 : 1) * 70 * dt;
        for (const a of ws) if (!a.arr && !a.come) for (const b of friends) if (b.st === 'follow' && Math.abs(a.x - b.x) < 88) a.x += (a.x < b.x ? -1 : 1) * (88 - Math.abs(a.x - b.x)) * 9 * dt;   // 待っている子は、列に場所をゆずる
        for (const a of friends) if (a.st === 'wait') a.x = clamp(a.x, WAIT0, WAIT1);   // 押されても、傘が届く所まで（傘の左の限界 leafLo は最大306、とどく幅は244 なので 62 より左は届かない）
        for (const a of friends) if (a.st !== 'home') { const v = Math.abs(a.x - (a.px === undefined ? a.x : a.px)) / dt; a.px = a.x; a.ph += Math.min(v, 700) * dt / 21; a.fx = Math.abs(Math.sin(a.ph)) * 13 * Math.min(1, v / 130); }
        // ぽろの所を通りぬける時は、後ろにかくれず、前を小さくとびこえる
        for (const a of friends) { const go = (a.st === 'enter' && !a.ent) || (a.st === 'follow' && a.mk < 1), rise = Math.max(0, GY - poro.y), up = go && rise < 100 ? (96 + rise * .7) * k.smooth(clamp(2 - Math.abs(a.x - poro.x) / 76, 0, 1)) : 0; a.lp += clamp(up - a.lp, -600 * dt, 640 * dt); }
        // 行列の歌: 助けた順に、自分の楽器で歌う
        const go = friends.filter(a => a.st === 'follow'), moving = Math.abs(L.vx) > 45; singT = moving ? 1.1 : singT - dt; beatT -= dt;
        if (go.length && singT > 0 && beatT <= 0) { beatT = .27; const s = go.slice().sort((a, b) => a.ord - b.ord)[beat % go.length]; inst(s.kind, MEL[(beat * (go.length > 1 ? 1 : 2)) % 8], .085); s.sing = 1; beat++; }
      }
      const goHome = (a, dash) => { a.st = 'enter'; a.dash = !!dash; entering = .5; a.ent = 0; a.ey = a.y; sfx.fx('pop', { vol: .4 }); };
      // どんな触り方でも、さわるたびに少し進む: 待っている子は葉へかけより、そろったら ぽろが家へ歩きだし、つぎは友だちが自分で家へ走る
      function nudge(drag) {
        if (phase !== 'play') return; same = drag && Math.abs(L.x - nx) < 40 ? same + 1 : 0; nx = L.x; if (coolN > 0) return; coolN = .9; tries++; const w = friends.filter(a => a.st === 'wait' && !a.arr); if (friends.some(a => a.arr)) return;
        if (w.length) { if (++miss < (tries > 6 ? 1 : 2)) return; let b = w[0]; for (const a of w) if (Math.abs(a.x - L.x) < Math.abs(b.x - L.x)) b = a; if (Math.abs(b.x - L.x) > 200) { b.run = .46; b.hop = 1; inst(b.kind, 3, .1); splash(b.x, b.y + 2, 1); if (miss > 2 || same > 0) b.come = 4; } return; }   // 引いても傘が2回つづけて同じ所にいる・3回つづけて進まない時は、傘の下まで自分で来る
        const go = friends.filter(a => a.st === 'follow'); if (!go.length) return; eager++; if (!held && L.x < HOME + 40) { L.tx = Math.min(1010, Math.max(L.tx, L.x) + 90 + 70 * eager); called = 1.7; poro.joy = Math.max(poro.joy, .8); }
        if (eager > (tries > 12 ? 1 : 2)) { let b = go[0]; for (const a of go) if (a.x > b.x) b = a; b.hop = 1; b.joy = 1; goHome(b, true); inst(b.kind, 4, .14); }
      }
      function arrive(a) {
        a.st = 'home'; const w = wins[friends.filter(q => q.st === 'home').length - 1]; w.kind = a.kind; w.out = false; w.pop.set(0); w.pop.to = 1; w.pop.kick(7); w.wave = 2.4; doorGlow.kick(9); inst(a.kind, 5 + a.ord, .16); sfx.note('bell', a.ord + 2, { vol: .1, delay: .1 }); for (let i = 0; i < 6; i++) sparks.add({ x: DOOR + range(-40, 40), y: 800 + range(-50, 40), vx: range(-50, 50), vy: range(-120, -40), r: range(6, 11), kind: i % 3 ? 'spark' : 'heart', color: i % 3 ? '#fff0a8' : '#ff9db6', life: range(.7, 1.2) });
        for (let i = 0; i < 4; i++) puffs.push({ x: 1030, y: 60, t: -i * .12, s: range(.9, 1.3), h: true }); if (friends.every(q => q.st === 'home')) { phase = 'ready'; sunT = -.75; }
      }

      /* ---- ごほうび ---- */
      // 1 はね遊び → 2 カエルの大合唱 → 3 夜の葉っぱ舟 → 4 葉っぱの落下傘 → 5 しずく玉。6回目からは色と人数が変わる
      const END = 8.2, scn = () => (rewards + 4) % 5, lap = () => Math.max(0, Math.floor((rewards - 1) / 5)), LK = LOOK.map((q, i) => [q, { ...q, ...OTHER[i] }]), mood = () => LK[scn()][lap() % 2];
      const cast = [];   // 窓からとびだして遊ぶ友だち
      function launch(n, x0, x1, y, v) { const M = mood(); for (let i = 0; i < n; i++) { if (orbs.length > 92) orbs.shift(); const x = lerp(x0, x1, (i + rand()) / n), c = api.pick(M.cols), kind = api.pick(M.kinds), rho = 200 + 350 * rand(), arm = Math.floor(rand() * 3); SPR[kind](c); orbs.push({ x, y, vx: (x - (x0 + x1) / 2) * 1.6 + range(-50, 50), vy: -v * range(.55, 1.05), r: lerp(6, 15, rand() * rand() + .1), c, kind, t: 0, life: range(4.4, 6.6), p: arm * TAU / 3 - rho * .0072 + range(-.13, .13), rho, h: 70 - (rho - 200) * .62 + range(-20, 20), rot: range(0, 6), back: false }); } }
      function bounceLeaf(pow) { L.hop.kick(-900 * pow); L.fl.kick(520 * pow); L.fr.kick(520 * pow); L.pit.kick(2.4 * pow); hopBeads(420 * pow); }
      const FLOAT = [[122, 800], [345, 812], [1040, 662], [1226, 372], [400, 232], [640, 218], [836, 770]];   // 落下傘の席（足もと）: 大きな葉・ランプ・どんぐりの家にかからない所
      function openCast() {
        cast.length = 0; const S = scn(); wins.forEach((w, i) => { if (w.kind) cast.push({ kind: w.kind, w, hx: w.x, hy: w.y + w.r * 1.06, hs: w.r / 47 * .84 }); });
        const more = Math.min(3, (S === 3 ? 3 : 0) + (lap() > 0 ? 2 : 0)), rest = res.concat(k.FRIENDS.filter(q => q in INST)).filter((q, i, A) => A.indexOf(q) === i && !cast.some(c => c.kind === q)); for (let i = 0; i < more && rest[i]; i++) cast.push({ kind: rest[i], ex: true, hx: S === 3 ? FLOAT[4 + i][0] : -150 - i * 60, hy: S === 3 ? 60 : 640, hs: .8 });
        cast.forEach((c, i) => Object.assign(c, { i, t0: .12 + i * .2, x: c.hx, y: c.hy, s: c.hs, rot: 0, h: 0, vh: 0, con: .06, nx: 1, rv: 0, spinA: 0, j: 0, vj: 0, a: 0, b: 0, joy: 1, sq: spr(0, 220, 9), px: S === 3 ? FLOAT[i][0] : [170, 330, 905, 1040, 470, 740, 250][i], py: S === 3 ? FLOAT[i][1] - (c.ex ? 40 : 120) : 470 + (i * 97 % 150), vx: 0, vy: 0, um: c.ex ? 1 : 0 }));
      }
      const seat = S => S === 0 ? [600, 566] : S === 1 ? [545, 296] : S === 2 ? [590 + 250 * Math.sin((sunT - .7) * .85), 372 + 44 * Math.sin(sunT * 1.3)] : S === 3 ? [600 + 50 * Math.sin(sunT * .8), 366 + 26 * Math.sin(sunT * 1.4)] : [600, 580];
      function land(c, a) { // 葉のトランポリンに着地: 葉が大きくしなって、はねかえす
        const w = c.ex ? .6 : 1; L.hop.kick(820 * w); L.fl.kick((a < 0 ? -980 : -420) * w); L.fr.kick((a < 0 ? -420 : -980) * w); L.th.kick(a / R * 1.5); L.pit.kick(2 * w); c.sq.kick(9); const x = L.x + a * cosT(), y = surfY(a, 0); spray(x, y, 4, 330, 7); launch(4, x - 40, x + 40, y - 10, 560); sfx.note('marimba', MEL[(pulse + c.i * 2) % 8], { vol: .11 }); if (pulse++ % 3 === 0) sfx.note('bass', [0, 4, 2][pulse % 3], { vol: .1 }); sfx.fx('thud', { vol: .22, deg: 4 });
      }
      function beatFrogs(n) { // 合唱: まん中の大きなカエルと、左右の小さなカエルがかわりばんこ
        const who = [0, 1, 0, 2, 0, 1, 2, 3][n % 8], sing = (o, d, v) => { o.joy = .5; if (o.hop < 2) o.vy = -300; sfx.tone({ f: 200 * 2 ** (d / 12), to: 300 * 2 ** (d / 12), dur: .16, type: 'triangle', vol: v, attack: .02 }); };
        const d = [0, 4, 7, 4, 9, 7, 4, 0][n % 8]; if (who === 0 || who === 3) { sing(frog, d - 5, .1); air.add({ x: frog.x, y: 838, vy: -120, r: 150, kind: 'ring', color: api.pick(['#fff3b0', '#ffd0e4', '#c9f4ff']), life: .9 }); } if (who === 1 || who === 3) { sing(kids[0], d + 7, .06); air.add({ x: kids[0].x, y: 880, r: 90, kind: 'ring', color: '#ffe1f0', life: .7 }); } if (who === 2 || who === 3) { sing(kids[1], d + 12, .06); air.add({ x: kids[1].x, y: 880, r: 90, kind: 'ring', color: '#e3f7ff', life: .7 }); }
        sfx.note(n % 2 ? 'marimba' : 'bass', MEL[n % 8], { vol: .09 }); sparks.add({ x: range(430, 660), y: 760, vx: range(-60, 60), vy: -130, r: 13, kind: 'heart', color: '#ff8fb4', life: 1.3 }); for (const c of cast) if (c.i % 2 === n % 2 && c.a >= 1) c.vj = Math.max(c.vj, 330); poro.sw.kick(n % 2 ? 2.1 : -2.1); L.fl.kick(-200); L.fr.kick(-200); for (const p of plants) p.bend.kick(n % 2 ? 1.6 : -1.6);
      }
      // 場面ごとの居場所 → 出入りは窓との間を弧でつなぐ
      function place(c, S, dt) {
        const n = cast.length, live = c.a >= 1 && !c.b, i = c.i;
        if (S === 0) {
          const a = lerp(-190, 190, n > 1 ? ((i * 2) % n + (n % 2 === 0 && i >= n / 2 ? 1 : 0)) / (n - 1) : .5);
          if (live) { if (c.con > 0) { c.con -= dt; if (c.con <= 0) { c.vh = range(900, 1030) * c.nx; c.rv = c.nx > 1.05 || rand() < .3 ? (a < 0 ? 1 : -1) * TAU * 750 / c.vh : 0; c.nx = 1; } } else { c.vh -= 1500 * dt; c.h += c.vh * dt; c.spinA += c.rv * dt; if (c.h <= 0) { c.h = 0; c.con = .13; c.rv = 0; c.spinA = 0; land(c, a); } } }
          return [L.x + a * cosT(), surfY(a, 4) + 8 - c.h, (n > 4 ? 1.06 : 1.3) * (c.ex ? .8 : 1), c.spinA];
        }
        if (S === 1) { const q = [[112, 880], [232, 872], [907, 872], [1030, 880], [36, 862], [1162, 884], [172, 842]][i], b = Math.sin((sunT - 1) * TAU / .92 + i * 2.4); return [q[0] + Math.sin((sunT - 1) * TAU / 1.84) * 22, q[1], c.ex ? .9 : 1.2, b * .12]; }
        if (S === 2) { if (c.ex) { const u = sunT - .95, x = 590 + 250 * Math.sin((u - .7) * .85), y = 236 + 30 * Math.sin(u * 1.3 + 1); c.bx = x; c.by = y; return [x + [-42, 42, 0][i - 4], y - 2, .66, Math.cos((u - .7) * .85) * -.06]; } const a = [-184, -96, 96, 184][i]; return [L.x + a * cosT(), surfY(a, 8) + 10, .92, L.th.v + Math.sin(t * 2 + i) * .05]; }
        if (S === 3) {
          if (live) { c.um = Math.min(1, c.um + dt * 3); c.vy += ((FLOAT[i][1] - c.py) * .9 + Math.sin(t * 1.3 + i * 2) * 26 - c.vy * 1.3) * dt; c.py += c.vy * dt; c.vx += ((c.hx0 - c.px) * .7 + Math.sin(t * 1.1 + i * 2) * 26 - c.vx * 1.4) * dt; if (Math.abs(L.vx) > 260) c.vx += L.vx * dt * 1.4; c.px = clamp(c.px + c.vx * dt, 60, 1290); if (c.py > GY + 6) { c.py = GY + 6; c.vy = -300; sfx.fx('whoosh', { vol: .2, deg: 3 + i }); inst(c.kind, 4 + i % 3, .1); for (let q = 0; q < 5; q++) air.add({ x: c.px + range(-50, 50), y: GY, vx: range(-60, 60), vy: range(-190, -90), r: range(14, 22), kind: 'fluff', color: '#fff', life: 2.6, sway: 40 }); }
            for (const o of cast) if (o !== c && o.a >= 1 && Math.abs(o.px - c.px) < 150 && Math.abs(o.py - c.py) < 190) c.vx += (c.px < o.px ? -1 : 1) * 260 * dt; }
          return [c.px, c.py, c.ex ? .74 : 1.08, clamp(c.vx / 420, -.3, .3) + Math.sin(t * 1.7 + i * 1.4) * .1];
        }
        const rr = c.ex ? 74 : 104;
        if (live) { c.um = Math.min(1, c.um + dt * 4); c.vy += ((c.vy < 0 ? 210 : 120) - c.vy * .5) * dt; c.vx += ((c.hx0 - c.px) * .5 + Math.sin(t * .8 + i * 2.2) * 70 - c.vx * .9) * dt; if (Math.abs(L.vx) > 260 && Math.abs(c.px - L.x) < 420) c.vx += L.vx * dt * .8; c.px += c.vx * dt; c.py += c.vy * dt; c.px = clamp(c.px, 90, 1290);
          let fl = GY + 4; const a = (c.px - L.x) / cosT(); if (Math.abs(a) < R && c.py < surfY(a, 0) - 10) fl = surfY(a, 0) + 4; if (c.py + rr * .62 > fl + rr * .5 && c.vy > 0) { c.vy = -range(330, 440); c.vx += range(-70, 70); c.sq.kick(8); sfx.note('musicbox', MEL[(i * 3 + pulse++) % 8], { vol: .1 }); sfx.fx('drop', { deg: 3 + i, vol: .3 }); if (fl < GY) { (a < 0 ? L.fl : L.fr).kick(-700); L.hop.kick(420); } spray(c.px, fl, 5, 240, 6); }
          for (const o of cast) if (o !== c && o.a >= 1) { const dx = c.px - o.px, dy = c.py - o.py, l = Math.hypot(dx, dy) || 1, m = rr + (o.ex ? 74 : 104); if (l < m) { c.vx += dx / l * 520 * dt; c.vy += dy / l * 420 * dt; if (l < m - 16 && c.sq.vel < 1) c.sq.kick(3); } } }
        return [c.px, c.py, c.ex ? .72 : 1.02, Math.sin(t * 1.2 + i * 1.9) * .16];
      }
      function stepCast(dt) {
        const S = scn(); for (const c of cast) {
          if (c.b >= 1) continue; const a0 = c.a, b0 = c.b; c.a = clamp((sunT - c.t0) / .85, 0, 1); c.b = clamp((sunT - END - c.i * .12) / .8, 0, 1); c.sq.step(dt); if (c.hx0 === undefined) c.hx0 = c.px;
          if (!a0 && c.a) { if (c.w) c.w.out = true; sfx.fx('whoosh', { vol: .22, deg: c.i }); inst(c.kind, 4, .11); }
          if (c.j > 0 || c.vj > 0) { c.vj -= 1500 * dt; c.j = Math.max(0, c.j + c.vj * dt); if (!c.j) { c.vj = 0; c.sq.kick(5); } }
          const P = place(c, S, dt), u = k.smooth(c.a), v = k.smooth(c.b); if (c.b && !b0) { c.e = [c.x, c.y, c.s, c.rot % TAU]; if (S === 4) { sfx.fx('pop', { vol: .5, deg: c.i }); sparks.add({ x: c.x, y: c.y - 50, r: 110, kind: 'ring', color: '#e9fbff', life: .4 }); spray(c.x, c.y - 50, 6, 260, 6); } }
          if (c.b) { c.x = lerp(c.e[0], c.hx, v); c.y = lerp(c.e[1], c.hy, v) - Math.sin(c.b * Math.PI) * 130; c.s = lerp(c.e[2], c.hs, v); c.rot = c.e[3] * (1 - v); if (c.b >= 1 && c.w) { c.w.out = false; c.w.pop.set(1); c.w.pop.kick(-3); c.w.wave = 2.6; sfx.note('bell', c.i, { vol: .08 }); for (let q = 0; q < 4; q++) sparks.add({ x: c.hx + range(-30, 30), y: c.hy - 60, vx: range(-60, 60), vy: range(-120, -40), r: 9, kind: 'spark', color: '#fff0a8', life: .8 }); } }
          else { c.x = lerp(c.hx, P[0], u); c.y = lerp(c.hy, P[1], u) - Math.sin(c.a * Math.PI) * 170 - c.j; c.s = lerp(c.hs, P[2], u); c.rot = P[3] * u + (1 - u) * 0; }
        }
      }
      function castTap(x, y) { // 遊んでいる友だちをさわると、もっと高く
        let b = null, bd = 96; for (const c of cast) if (c.a >= 1 && !c.b) { const d = Math.hypot(x - c.x, y - c.y + 62 * c.s); if (d < bd) { bd = d; b = c; } } if (!b) return false; const S = scn(); inst(b.kind, 7, .15); sfx.fx('giggle', { vol: .4 }); for (let i = 0; i < 5; i++) sparks.add({ x: b.x, y: b.y - 70, vx: range(-170, 170), vy: range(-210, -40), g: 200, r: range(8, 13), kind: i % 2 ? 'heart' : 'spark', color: i % 2 ? '#ff9db6' : '#fff0a8', life: .9 });
        if (S === 0) { b.nx = 1.16; if (b.h > 0) { b.vh = Math.max(b.vh, 520); b.rv = 9; } } else if (S === 3) b.vy = -420; else if (S === 4) { b.vy = -420; b.sq.kick(9); } else b.vj = 560; return true;
      }
      const stars0 = []; { const r = k.mulberry(31); for (let i = 0; i < 46; i++) stars0.push([-220 + r() * 1300, -40 + r() * 470, 4 + r() * 9, r() * TAU]); }
      function scene(S, dt) { // 場面の空気
        const b0 = Math.floor((sunT - 1 - dt) / .46), b = Math.floor((sunT - 1) / .46), on = sunT > 1 && sunT < END, beatNow = on && b !== b0;
        if (S === 0) { if (on && b !== b0 && b % 3 === 0) launch(9, L.x - 210, L.x + 210, L.y - 20, 640); }
        else if (S === 1) { frog.big.to = on ? 2.5 : .82; for (const q of kids) q.s.to = on ? 1.45 : q.own ? .5 : 0; if (beatNow) beatFrogs(b); if (on) { if (tick % 2 === 0) for (const q of [356, 736]) air.add({ x: q, y: 950, vx: range(-26, 26) + (q < 545 ? -96 : 96), vy: -range(960, 1130) * (.72 + .28 * Math.sin(sunT * 2.6 + q)), g: 1250, drag: .1, r: range(6, 11), kind: 'drop', color: '#dff7fb', life: 1.6, fade: .15 }); if (tick % 9 === 0) sparks.add({ x: range(-60, 1300), y: -20, vx: range(10, 50), vy: range(90, 160), drag: 0, r: range(10, 16), kind: 'petal', color: api.pick(mood().cols), life: 5.4, rot: range(0, 6), sway: 60 }); if (tick % 34 === 0) plop(range(400, 690), POND.y + range(-20, 20), 8); } }
        else if (S === 2) { if (on) { const sx = Math.sign(L.vx || 1); if (tick % 5 === 0) air.add({ x: L.x - sx * range(120, 230), y: surfY(-sx * 180, 0) + range(-10, 40), vx: -sx * range(20, 90), vy: range(10, 60), g: 26, r: range(8, 17), kind: 'star', color: api.pick(mood().cols), life: 2.4, rot: range(0, 4) }); if (beatNow && b % 2 === 0) sfx.note('musicbox', MEL[(b >> 1) % 8] + 5, { vol: .09 }); if (beatNow && b % 4 === 0) { sfx.note('pad', [0, 4, 2, 3][(b >> 2) % 4], { vol: .06, dur: 1.6 }); const y = range(-10, 130); for (let i = 0; i < 5; i++) air.add({ x: 1040 - i * 22, y: y - i * 9, vx: -520, vy: 210, drag: .1, r: 17 - i * 2.4, kind: 'star', color: '#fff6c8', life: 1.5 }); } } }
        else if (S === 3) { if (on) { if (tick % 8 === 0) air.add({ x: range(-160, 1000), y: range(700, 1000), vx: range(30, 90), vy: range(-150, -80), drag: 0, r: range(12, 27), kind: 'fluff', color: '#fff', life: 5.4, sway: 34 }); if (beatNow && b % 2 === 0) { sfx.note('flute', MEL[(b >> 1) % 8], { vol: .08 }); sfx.note('pluck', MEL[(b >> 1) % 8] - 3, { vol: .06, delay: .2 }); } } }
        else if (on) { if (tick % 9 === 0) { const w = rand() < .5; air.add({ x: w ? POND.x + range(-160, 160) : range(-120, 1300), y: w ? POND.y : range(860, 1010), vx: range(-20, 20), vy: range(-130, -70), drag: 0, r: range(9, 30), kind: 'bub', color: '#fff', life: range(3.4, 5.6), sway: 30, rot: range(0, 6) }); } if (beatNow && b % 2 === 0) sfx.note('bell', MEL[(b >> 1) % 8], { vol: .06 }); }
        if (S !== 1) { frog.big.to = .82; for (const q of kids) q.s.to = q.own ? .5 : 0; if (on && b !== b0 && b % 4 === 1) croak(); }
      }
      function stepSun(dt) {
        sunT += dt; if (phase === 'ready') { if (!held) { L.tx = 620; L.ty = REST; } if (sunT >= 0) { phase = 'sun'; sunT = 0; rewards++; pulse = 0; openCast(); sfx.fx('whoosh', { vol: .4 }); } return; }
        const S = scn(); if (!held && carry <= 0 && sunT < END + .8) { const q = seat(S); L.tx = q[0]; L.ty = q[1]; }
        if (lastPay !== rewards && sunT > .95) { lastPay = rewards; sfx.fx('cheer'); api.spark(L.x, L.y - 60); const lp = lamps[rewards - 1]; if (lp) { lp.on = 1; lp.sw.kick(3); } L.shine = 1; for (const q of beads.splice(0)) { const x = L.x + q.a, y = L.y - 20 + q.b * .3; if (S === 0) { if (rand() < .5) launch(1, x, x, y, range(420, 820)); } else if (q.r > 5) spray(x, y, 1, 420, 7); } }
        if (lastGrow !== rewards && sunT > 2.7) { // 森が1つ育つ
          lastGrow = rewards; const p = flowerUp(rewards), q = growOne(rewards - 1, false), at = [head(p)]; if (p.lv < p.base) p.lv = p.base; p.open.to = OPEN[p.lv]; p.open.kick(7); if (q) { at.push(q); if (q.home) q.home.wave = 5; } for (const o of at) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; sparks.add({ x: o.x, y: o.y, vx: Math.cos(a) * 210, vy: Math.sin(a) * 180, drag: 2, r: range(8, 14), kind: i % 3 ? 'spark' : 'petal', color: i % 3 ? '#fff2a6' : '#ffc4dd', life: range(.8, 1.4) }); } [0, 2, 4, 5].forEach((d, i) => sfx.note('musicbox', d + 3, { vol: .1, delay: i * .08 })); save();
        }
        stepCast(dt); scene(S, dt);
        if (sunT > .8 && sunT < 6.4) for (const d of dew) { const wave = .8 + (d.x + 240) / 1846 * 2.2; if (sunT > wave && !d.off) { d.off = 1; d.lit = 1; if (S === 0 && rand() < .4) launch(1, d.x, d.x, d.y, 300); } }
        if (sunT > END + 1.4) { phase = 'play'; round++; cast.length = 0; for (const d of dew) d.off = 0; for (const w of wins) w.leave = 1; for (const p of plants) if (p.lv > Math.max(1, p.base)) { if (p.lv === 3) { const h = head(p); for (let i = 0; i < 6; i++) sparks.add({ x: h.x, y: h.y, vx: range(-90, 90), vy: range(-140, -30), g: 90, drag: 1, r: 9, kind: 'petal', color: p.c, life: 2, spin: 2, sway: 40 }); } p.lv = Math.max(1, p.base); p.open.to = OPEN[p.lv]; } save(); invite(); sfx.fx('drop', { vol: .4 }); }
      }
      // 打ち上がった光は葉のまわりを大きなうずになって回る（葉を動かすと、うずもついてくる）。最後は空へのぼる
      function stepOrbs(dt) {
        spin += dt * 1.55;
        for (let i = orbs.length - 1; i >= 0; i--) {
          const o = orbs[i]; o.t += dt; if (o.t > o.life) { orbs.splice(i, 1); continue; } const q = o.p + spin; o.rot += dt * 1.6; const d = Math.exp(-(o.t < .45 ? 1.2 : 8) * dt), end = o.t > o.life - 1.5;
          if (o.t < .45) o.vy += 240 * dt; else if (end) { o.vy -= 620 * dt; o.vx += Math.cos(q) * 500 * dt; } else { const k1 = 60 * Math.min(1, (o.t - .45) * 1.1); o.vx += (L.x + Math.cos(q) * o.rho - o.x) * k1 * dt; o.vy += (L.y + L.hop.v * .5 + 6 + o.h + Math.sin(q) * o.rho * .30 - o.y) * k1 * dt; }
          o.vx *= d; o.vy *= d; o.x += o.vx * dt; o.y += o.vy * dt; o.back = Math.sin(q) < 0;
        }
      }

      /* ---- 葉とぽろ ---- */
      const hand = j => { const a = 1.05 - j * 1.9; return [(33 + Math.cos(a) * 22) * PS, (-40 + Math.sin(a) * 22) * PS]; };
      function stepLeaf(dt) {
        const idle = !held, vx0 = L.vx, vy0 = L.vy; let kx, cx; if (phase === 'play') { L.tx = Math.max(L.tx, leafLo()); }   // 左のはしでも、左の列が立てるだけ空ける
        carry = Math.max(0, carry - dt); if (held) { kx = 430; cx = 36; } else if (carry > 0) { kx = lerp(30, 190, Math.min(1, carry * 2)); cx = lerp(9, 23, Math.min(1, carry * 2)); } else { kx = 26; cx = 8.2; if (phase !== 'sun') L.ty = Math.min(REST, L.ty + 170 * dt); if (called > 0) { called -= dt; kx = 34; cx = 9; } }
        const bobY = idle ? Math.sin(t * 1.25) * 7 : 0, swayX = idle && L.y < REST - 60 ? Math.sin(t * 2.3) * 60 : 0;
        L.vx += clamp((L.tx + swayX - L.x) * kx, -150000, 150000) * dt; L.vy += clamp((L.ty + bobY - L.y) * kx, -90000, 90000) * dt; const e = Math.exp(-cx * dt); L.vx *= e; L.vy *= e; L.x += L.vx * dt; L.y += L.vy * dt;
        const lax = clamp((L.vx - vx0) / dt, -26000, 26000), lay = clamp((L.vy - vy0) / dt, -7000, 7000);
        L.th.to = clamp(-L.vx * .00030, -.5, .5) + clamp((L.load || 0) * 1.05, -.42, .42) + (idle ? Math.sin(t * .83) * .032 + Math.sin(t * 1.9) * .012 : 0); L.th.step(dt);
        const fx = clamp(lax, -9000, 9000) * dt * .05; L.fl.kick(-lay * dt * .22 + fx); L.fr.kick(-lay * dt * .22 - fx); for (const s of [L.fl, L.fr]) { s.step(dt); s.v = clamp(s.v, -122, 104); } L.pit.kick(-lay * dt * .0010); L.pit.step(dt); L.pit.v = clamp(L.pit.v, .62, 1.4); L.hop.step(dt); L.hop.v = clamp(L.hop.v, -230, 118);
        if (lay > 1500) for (const q of beads) if (!q.h && !q.vh) q.vh = (lay - 1500) * dt * 2.2;
        L.shine = Math.max(0, L.shine - dt * .12); stepBeads(dt, lax, lay);
        // ぽろは柄をにぎって走る。高く上げると、ぶらんとぶら下がる
        poro.joy = Math.max(phase === 'sun' ? .95 : .5, poro.joy - dt * .5); const j = Math.min(1, poro.joy), [hx, hy] = hand(j); poro.sw.kick(-clamp(lax, -7000, 7000) * dt / 300); poro.sw.step(dt); swL = lerp(swL, phase === 'play' && friends.some(a => a.st === 'follow') ? .36 : .9, .06); poro.sw.v = clamp(poro.sw.v, -swL, swL);   // 列があるときは、小さくゆれる poro.sq.step(dt);
        const px = L.x + Math.sin(poro.sw.v) * STEM - hx, py = L.y + L.hop.v + Math.cos(poro.sw.v) * STEM - hy, was = poro.up; poro.up = py < GY - 4; const v0 = poro.x;
        if (poro.up) { poro.x = lerp(poro.x, px, .35); poro.y = lerp(poro.y, py, .5); poro.air = Math.min(1, (poro.air || 0) + dt * 4); if (!was) { sfx.fx('whoosh', { vol: .22, deg: 2 }); poro.joy = Math.max(poro.joy, 1); } }
        else { const gap = L.x - hx - poro.x; poro.x += clamp(gap, -640 * dt, 640 * dt) * .9; poro.x = clamp(poro.x, L.x - hx - 150, L.x - hx + 150); poro.y = lerp(poro.y, GY + 6 - Math.max(0, Math.abs(gap) - 70) * .5, .4); if (was && poro.air > .4) { poro.sq.kick(5); splash(poro.x, GY + 8, 1.4); spray(poro.x, GY, 6, 200, 5); sfx.fx('thud', { vol: .3 }); } poro.air = 0; }
        poro.vx = (poro.x - v0) / dt; poro.ph += Math.abs(poro.vx) * dt / 24; ride = clamp(ride + (phase === 'sun' && scn() === 2 && sunT > .5 && sunT < END + .3 ? 1.3 : -1.3) * dt, 0, 1);
      }
      function stepRain(dt) {
        const wet = clamp(1 - sun * 1.25, 0, 1), c = cosT(), n = RN * wet; sfxRain(wet);
        for (let i = 0; i < RN; i++) {
          if (ry[i] > 5000) { if (i < n) drop(i, range(-700, -60)); else continue; }
          const v = rs[i] * dt, y0 = ry[i]; ry[i] += v; rx[i] -= v * .07; const a = (rx[i] - L.x) / c;
          if (Math.abs(a) < R * .97) { const z = i * .381966 % 1, s = lerp(at(BACK, a), at(FRONT, a), .06 + z * .88), y = surfY(a, s); if (y0 <= y + 12 && ry[i] >= y) { addBead(a, s * R / D, range(3.4, 6.2), 0, 0); if (ticks.length < 26) ticks.push({ a, s, t: 0 }); if (i % 6 === 0) (a < 0 ? L.fl : L.fr).kick(9 * Math.abs(a) / R); ry[i] = 9999; if (i < n) drop(i, range(-340, -40)); continue; } }
          if (ry[i] > rg[i]) { if (rz[i] > .25 || i % 3 === 0) { if (Math.abs(rx[i] - POND.x) < POND.rx * .9 && rg[i] > 936) { if (rings.length < 9 && i % 4 === 0) rings.push({ x: rx[i], y: rg[i], t: 0, r: 20 }); } else if (rg[i] > 822) splash(rx[i], rg[i], lerp(.35, .75, rz[i])); } ry[i] = 9999; if (i < n) drop(i, range(-340, -40)); }
        }
      }
      let rainV = 1; const sfxRain = v => { if (Math.abs(v - rainV) > .04) { rainV = v; rainAir.set(.9 * v); birds.set(.15 + (1 - v) * .75); } };

      function hint() {
        if (phase !== 'play') { if (phase === 'sun' && sunT > 3) return { path: [[clamp(L.x, 200, 1080), clamp(L.y + 20, 180, 900)]], ms: 120 }; return null; }
        const sx = L.x, sy = L.y + 118; let best = null, bd = 1e9; for (const a of friends) if (a.st === 'wait' && !a.arr) { const d = Math.abs(a.x - L.x); if (d < bd) { bd = d; best = a; } }
        if (best) { if (bd < 200) return null; const s = Math.sign(best.x - L.x), ex = clamp(best.x - s * 146, leafLo(), 1060); return { path: [[sx, sy], [lerp(sx, ex, .5), sy - 16], [ex, sy]], ms: clamp(Math.abs(ex - sx) * 3.6, 800, 2200) }; }
        if (friends.some(a => a.st === 'wait')) return null; const go = friends.some(a => a.st === 'follow'); if (!go) return null; if (L.x > HOME + 6) return null; const ex = Math.min(1010, L.x + 430); return { path: [[sx, sy], [lerp(sx, ex, .5), sy - 14], [ex, sy]], ms: clamp((ex - sx) * 4.6, 900, 2400) };
      }

      /* ---- 触ったところの返事 ---- */
      function touchWorld(x, y) {
        sparks.add({ x, y, r: 40, kind: 'ring', color: '#ffffff', life: .45 }); spray(x, y, 6, 230, 5.5); let done = false;
        for (const o of homes) if (Math.hypot(x - o.x, y - (o.G.sway ? o.y + 116 : o.y - 90 * o.z)) < 84) { o.wave = 1.8; o.sw.kick(x < o.x ? 2 : -2); o.pop.kick(1.6); inst(o.kind, 5, .14); done = true; break; }
        for (const w of wins) if (Math.hypot(x - w.x, y - w.y) < w.r * 1.5) { w.glow = 1; w.wave = 1.6; if (w.kind) { w.pop.kick(3); inst(w.kind, 5, .14); } else sfx.note('bell', 3, { vol: .1 }); done = true; }
        for (const l of lamps) if (Math.hypot(x - l.x, y - l.y - 44) < 62) { l.sw.kick((x < l.x ? 1 : -1) * 4); l.tap = 1; sfx.note('bell', 2 + lamps.indexOf(l), { vol: .09 }); done = true; }
        if (!done) for (const a of friends) if (a.st !== 'home' && Math.abs(x - a.x) < 66 && y > a.y - 170 && y < a.y + 30) { a.hop = 1; inst(a.kind, 4, .15); if (a.st === 'wait') { L.tx = clamp(a.x, 150, 1060); L.ty = REST; called = 1.6; } done = true; break; }
        if (!done) for (const d of drums) if (Math.abs(x - d.x) < d.r + 14 && y > d.y - 60 && y < d.y + 60) { hitDrum(d, { r: 11, x, y, hits: 0, vx: 0, vy: 0 }); fall(x, d.y - 10, (d.i < 2 ? 1 : 1.4) * 130, -560, 10, true, 'bounce'); done = true; break; }
        if (!done) for (const p of plants) { const h = head(p); if (Math.hypot(x - h.x, y - h.y) < 68) { hitPlant(p, 8); sfx.note('musicbox', p.i, { vol: .1 }); for (let i = 0; i < 3; i++) fall(h.x + range(-20, 20), h.y, range(-60, 60), -120, range(4, 6), p.front, 'bounce'); done = true; break; } }
        if (!done && Math.hypot((x - POND.x) / (POND.rx + 20), (y - POND.y + 30) / 90) < 1) { plop(x, clamp(y, POND.y - 26, POND.y + 30), 14); done = true; }
        if (!done && x > DOOR - 90 && x < DOOR + 110 && y > 660 && y < 900) { doorGlow.kick(8); if (friends.some(a => a.st === 'follow')) { L.tx = 1010; L.ty = REST; called = 2; } sfx.note('bell', 5, { vol: .1 }); sfx.note('bell', 2, { vol: .1, delay: .12 }); done = true; }
        let shaken = false; for (const b of bushes) if (Math.hypot(x - b.x, (y - b.y + 40) * 1.2) < 190) { b.sh.kick((x < b.x ? 1 : -1) * 2.2); shaken = true; }
        for (const d of dew) if (Math.hypot(d.x - x, d.y - y) < 130 && !d.off) { d.lit = Math.max(d.lit, .7); shaken = true; }
        if (y < 500 || shaken) for (let i = 0; i < 4; i++) fall(x + range(-60, 60), y + range(-20, 20), range(-30, 30), range(-40, 60), range(4, 7), rand() < .6, 'bounce');
        if (!done) sfx.fx(y > 800 ? 'splash' : 'drop', { vol: y > 800 ? .3 : .5, deg: clamp(6 - y / 140, -3, 6) });
      }

      const onLeaf = (x, y) => Math.abs(x - L.x) < R + 26 && y > L.y - D - 44 && y < L.y + D * 1.24 + 34;
      const nearStem = (x, y) => Math.abs(x - L.x) < 120 && y > L.y && y < GY + 30;

      /* ================= 描く ================= */
      const drawBead = (g, c, x, y, r, sx = 1, sy = 1, rot = 0) => { const z = r / 44; if (!rot) { g.drawImage(c, x - 64 * sx * z, y - 58 * sy * z, 128 * sx * z, 128 * sy * z); return; } g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(sx * z, sy * z); g.drawImage(c, -64, -58, 128, 128); g.restore(); };
      const drawSpl = (g, x, y, z, u) => g.drawImage(splS, clamp(Math.floor(u * 6), 0, 5) * 115.2, 0, 115.2, 89.6, x - 36 * z, y - 42 * z, 72 * z, 56 * z);
      function drawLeaf(g) {
        g.save(); g.translate(L.x, L.y + L.hop.v); g.rotate(L.th.v); const n = 24, X = R * 1.03, w = X * 2 / n, p = L.pit.v;
        for (let i = 0; i < n; i++) { const x0 = -X + i * w, y0 = bend(x0), y1 = bend(x0 + w); g.save(); g.transform(1, (y1 - y0) / w, 0, 1, x0, y0); g.drawImage(leafC, (300 + x0) * LS, 0, (w + 1.2) * LS, 270 * LS, 0, -116 * p, w + 1.2, 270 * p); g.restore(); }
        // 当たった雨の小さな冠
        for (const q of ticks) drawSpl(g, q.a, q.s * p + bend(q.a), .8, q.t / .22);
        for (const q of beads) { const y = q.b * D / R * p + bend(q.a), sp = clamp(Math.abs(q.va) / 900, 0, .3), wb = Math.sin(q.p) * q.w, fl = q.h > 0 ? 0 : .05 + q.r * .0016; drawBead(g, q.h > 6 ? dropC : beadC, q.a, y - q.r * (.62 - fl) - q.h, q.r, 1 + sp + wb * .7 + fl, 1 - sp * .5 - wb * .7 - fl); }
        if (L.shine > 0 || sun > .3) { const s = Math.max(L.shine, sun * .5); k.glow(g, -30, -20, 250, '#fff3a6', s * .42); }
        g.restore();
      }
      function stemLine(g) {
        const [hx, hy] = hand(Math.min(1, poro.joy)), rd = k.smooth(ride), ax = L.x, ay = L.y + L.hop.v + 8, bx = lerp(poro.x + hx, L.x - L.vx * .10, rd), by = lerp(poro.y + hy * (1 - poro.sq.v * .1), L.y + 236, rd), dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, ex = bx + dx / l * 26, ey = by + dy / l * 26, cx = ax + Math.sin(-L.th.v) * 110, cy = ay + 120;
        for (const [w, c, o] of [[15, '#2f7d46', 0], [11, '#79c95a', -1], [4, '#d6f59a', -3.4]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax + o, ay); g.quadraticCurveTo(cx + o, cy, ex + o, ey); g.stroke(); }
        if (rd > .02) { k.glow(g, ex, ey + 34, 150 * rd, '#ffd05e', .75 * rd); g.drawImage(lampC[1][0], ex - 45 * rd, ey - 12, 90 * rd, 100 * rd); }
      }
      function drawPoro(g, look) {
        const j = Math.min(1, poro.joy), e = k.smooth(ride), x = lerp(poro.x, L.x, e) - Math.sin(ride * Math.PI) * (R + 60), y = lerp(poro.y, surfY(0, 8) + 10, e), up = poro.up && ride < .5;
        k.buddy(g, { x, y, s: PS * (1 + poro.sq.v * .04) * (1 - e * .14), joy: j, lookX: look ? clamp((look.x - poro.x) / 260, -1, 1) : clamp(L.vx / 300, -1, 1), lookY: up ? .3 : -.2, blink: t % 3.7 < .13, tilt: ride > 0 ? L.th.v * e : poro.up ? -poro.sw.v * .8 : clamp(poro.vx / 3600, -.12, .12), step: up ? Math.sin(t * 9) : ride > .5 ? 0 : Math.sin(poro.ph) * Math.min(1, Math.abs(poro.vx) / 40), t });
      }
      function drawCast(g, c) {
        if (c.b >= 1 || (!c.a && c.w)) return; const S = scn(), i = c.i, sq = clamp(c.sq.v, -.22, .22) * (S === 4 ? .45 : 1), away = 1 - k.smooth(c.a) + k.smooth(c.b); g.save();
        if (c.w && (c.a < .14 || c.b > .86)) { g.beginPath(); g.rect(c.w.x - 160, c.w.y - 420, 320, 420 + c.w.r); g.clip(); }
        if (S === 1 && c.a >= 1 && !c.b) k.shadow(g, c.x, 882, 46, 10, .3, '#33402c');
        g.translate(c.x, c.y); if (c.rot) { g.translate(0, -58 * c.s); g.rotate(c.rot); g.translate(0, 58 * c.s); } g.scale(1 + sq * .8, 1 - sq);
        const um = c.um * (S === 3 ? clamp(1 - c.b * 3, 0, 1) : 0), bub = S === 4 ? c.um * (c.b ? 0 : 1) : 0;
        if (um > .02) { const z = c.s / 1.08; g.strokeStyle = '#5faa4c'; g.lineWidth = 7 * z; g.lineCap = 'round'; g.beginPath(); g.moveTo(34 * z, -66 * z); g.quadraticCurveTo(20 * z, -130 * z, 0, -186 * z); g.stroke(); const w = 236 * z * um; g.drawImage(leafC, -w / 2, -186 * z - w * .19, w, w * .45); }
        const wave = .5 + Math.sin(t * 8 + i * 2) * .5, arm = S === 3 ? .95 : S === 1 ? (Math.floor((sunT - 1) / .46) % 2 === i % 2 ? 1 : .3) : S === 0 ? clamp(.6 + c.vh / 1400, .1, 1) : .5 + wave * .45;
        if (c.ex) { const im = poseS(c.kind, S === 3 || wave > .5 ? 1 : 0), z = c.s; g.drawImage(im, -72 * z, -166 * z, 144 * z, 176 * z); }
        else k.friend(g, c.kind, { s: c.s, joy: 1, arm, t: t + i, lookX: S === 2 ? clamp(L.vx / 300, -1, 1) : 0, lookY: S === 0 ? (c.vh > 0 ? -.4 : .5) : 0, step: S === 0 && c.h > 30 ? Math.sin(t * 14 + i) : S === 1 ? Math.sin(sunT * 6.8 + i) * .8 : 0 });
        if (bub > .02) { const q = (c.ex ? 80 : 112) * k.easeBack(bub) * (1 - away * .5); g.drawImage(bubS(), -q, -58 * c.s - q, q * 2, q * 2); }
        g.restore();
      }
      function drawFriend(g, a) {
        if (a.arr) return;
        const cov = a.st !== 'wait', sh = a.shake > 0 ? Math.sin(a.shake * 62) * .22 * Math.min(1, a.shake * 2.4) : 0, up = Math.sin(a.hop * Math.PI) * 34 + a.fx + a.lp, s = FS, inn = a.st === 'enter' ? clamp(a.ent / .42, 0, 1) : 0, y = a.y - inn * 12 - up - Math.sin(inn * Math.PI) * 26, cold = a.st === 'wait' ? Math.sin(t * 38) * .012 : 0;
        if (!inn) k.shadow(g, a.x, a.y + 2, 48, 11, .34 * Math.max(.2, 1 - up / 90), '#33402c'); g.save(); if (inn) { g.beginPath(); g.rect(DOOR - 300, 560, 358, 322); g.clip(); g.globalAlpha = clamp((1 - inn) * 3, 0, 1); }
        const cov2 = cov && !a.dash;
        k.friend(g, a.kind, { x: a.x, y, s: s * (1 - inn * .34), lookX: a.look, lookY: a.st === 'wait' ? -.35 : poro.up ? -.7 : -.15, joy: a.joy > 0 || a.sing > .35 ? 1 : 0, arm: a.st === 'wait' ? 1 : a.shake > 0 ? .3 : a.joy > 0 ? .9 : a.wor > .5 ? 1 : .15 + a.sing * .5, worry: a.shake > .3 ? 0 : a.wor, blink: (t + a.i * 1.3) % 3.9 < .13, tilt: sh + cold + clamp(a.vx / 4200, -.09, .09), step: Math.sin(a.ph), t: t + a.i });
        if (!cov2 && !inn) { const ear = a.kind === 'bunny' ? 24 : 0, w = 122; g.translate(a.x, y - 153 - ear); g.rotate(Math.sin(t * 2 + a.i) * .07 + cold * 2 - a.vx * .0012); g.strokeStyle = '#5faa4c'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(12, 26, 32, 52 + ear); g.stroke(); g.drawImage(leafC, -w / 2, -26, w, w * .45); }
        g.restore();
      }
      function drawPeek(g, a, hop) { // 茂みから顔を出す → とびおりる
        const u = a.ar; if (u < 0 || (u >= .5) !== hop) return; const q = clamp((u - .5) / .5, 0, 1), s = FS * lerp(.84, 1, q), y = u < .5 ? lerp(905, 806, k.easeOut(u / .4)) : lerp(806, a.y, q) - Math.sin(q * Math.PI) * 74; g.save(); if (!hop) { g.beginPath(); g.rect(a.x - 120, 500, 240, 306); g.clip(); }
        k.friend(g, a.kind, { x: a.x, y, s, joy: 0, arm: 1, worry: 1, lookX: a.look, lookY: -.3, t: t + a.i, step: hop ? Math.sin(t * 20) : 0 }); const ear = a.kind === 'bunny' ? 26 : 0; g.translate(a.x, y - 162 * s / FS - ear); g.rotate(Math.sin(t * 6) * .1); g.drawImage(leafC, -60, -26, 120, 54); g.restore();
      }
      function drawPlant(g, p) {
        const h = head(p), bx = p.x, by = p.y; g.strokeStyle = '#2f8a4d'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx - 6, by - p.h * .5, h.x, h.y); g.stroke(); g.strokeStyle = '#8fd670'; g.lineWidth = 3; g.stroke();
        g.drawImage(stalkC, bx - 50, by - 50, 100, 50);
        const o = clamp(p.open.v, .05, 1.25), r = 22 + o * 27; if (o < .3) { g.save(); g.translate(h.x, h.y); g.rotate(p.bend.v * .5); const c = g.createLinearGradient(-14, -20, 14, 16); c.addColorStop(0, k.tone(p.c, .4)); c.addColorStop(1, k.tone(p.c, -.12)); g.fillStyle = c; g.beginPath(); g.moveTo(0, -31); g.bezierCurveTo(17, -14, 18, 8, 0, 14); g.bezierCurveTo(-18, 8, -17, -14, 0, -31); g.fill(); g.fillStyle = '#58b355'; for (const d of [-1, 0, 1]) { g.beginPath(); g.ellipse(d * 9, 7, 6, 12, d * .5, 0, TAU); g.fill(); } g.restore(); }
        else { const z = r * 1.22; g.save(); g.translate(h.x, h.y); g.rotate(p.bend.v * .4 + p.i); g.drawImage(bloomC[p.i], -z, -z, z * 2, z * 2); g.restore(); if (sun > .3 || p.lv > 2) k.glow(g, h.x, h.y, r * 1.3, '#fff2b0', .25 + sun * .2); }
      }
      function drawDrum(g, d, i) {
        const y = d.y + d.sq.v * 1, r = d.r, sq = clamp(d.sq.v / 60, -.5, .5); g.strokeStyle = '#2c7a48'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(d.x + 14, 826 - i * 3); g.quadraticCurveTo(d.x - 12, 780, d.x, y + 10); g.stroke(); g.strokeStyle = '#79c65e'; g.lineWidth = 5; g.stroke();
        g.save(); g.translate(d.x, y); g.scale(1 + sq * .14, 1 - sq * .1); g.fillStyle = k.tone(d.c, -.34); g.beginPath(); g.ellipse(0, 11, r, r * .36, 0, 0, TAU); g.fill(); const c = g.createLinearGradient(-r, -10, r, 14); c.addColorStop(0, k.tone(d.c, .5)); c.addColorStop(.5, d.c); c.addColorStop(1, k.tone(d.c, -.16)); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, r, r * .38, 0, 0, TAU); g.fill();
        const q = g.createRadialGradient(-r * .3, -8 + sq * 20, 3, 0, sq * 14, r * .86); q.addColorStop(0, '#f1ffc0'); q.addColorStop(.6, '#a5e276'); q.addColorStop(1, '#5fb954'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 1 + Math.max(0, sq * 8), r * .82, r * .29, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,230,.5)'; g.lineWidth = 2; for (const z of [.28, .55]) { g.beginPath(); g.ellipse(0, 1 + sq * 14 * (1 - z), r * .82 * z, r * .29 * z, 0, 0, TAU); g.stroke(); } g.restore(); if (d.gl > 0) k.glow(g, d.x, y, r * 1.5, k.tone(d.c, .4), d.gl * .6);
      }
      const lampC = lamps.map(l => [1, 0].map(on => bake('lamp' + l.c + on, 90, 100, 1.4, g => { g.translate(45, 14); g.strokeStyle = '#6b4a35'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, 22); g.stroke(); const col = on ? l.c : k.mix(l.c, '#f4ead6', .55), c = g.createRadialGradient(-7, 38, 3, 0, 46, 32); c.addColorStop(0, on ? '#fffbe0' : k.tone(col, .6)); c.addColorStop(.6, col); c.addColorStop(1, k.tone(col, -.24)); g.fillStyle = c; g.beginPath(); g.ellipse(0, 46, 25, 27, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(120,70,50,.22)'; g.lineWidth = 1.6; for (const w of [8, 17]) { g.beginPath(); g.ellipse(0, 46, w, 27, 0, 0, TAU); g.stroke(); } g.fillStyle = '#8a5a3c'; k.rr(g, -12, 18, 24, 8, 3); g.fill(); k.rr(g, -9, 69, 18, 7, 3); g.fill(); })));
      const poseS = (kind, j) => bake('pose' + kind + j, 144, 176, 1.1, g => k.friend(g, kind, { x: 72, y: 166, s: 1, joy: 1, arm: j ? 1 : .45, t: j * .1 }));
      const winC = [0, 1].map(o => bake('win' + o, 170, 150, 1.4, g => { g.translate(85, 70); const r = 57; g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); if (!o) { const c = g.createRadialGradient(-8, -4, 4, 0, 0, r * 1.15); c.addColorStop(0, '#ffe2a0'); c.addColorStop(1, '#c9824a'); g.fillStyle = c; g.fillRect(-r, -r, r * 2, r * 2); g.fillStyle = 'rgba(214,110,90,.5)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r, -r); g.quadraticCurveTo(s * r * .2, -r * .2, s * r, r * .5); g.fill(); } g.fillStyle = '#c98a55'; g.fillRect(-3, -r, 6, r * 2); g.fillRect(-r, -3, r * 2, 6); g.fillStyle = 'rgba(255,240,205,.6)'; g.fillRect(-3, -r, 2, r * 2); g.fillRect(-r, -3, r * 2, 2); } g.restore(); g.strokeStyle = 'rgba(94,54,36,.55)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.fillStyle = '#b97b4b'; k.rr(g, -r - 8, r - 2, r * 2 + 16, 12, 6); g.fill(); g.fillStyle = 'rgba(255,232,190,.5)'; k.rr(g, -r - 5, r - 1, r * 2 + 10, 3.4, 2); g.fill(); }));
      function drawLamp(g, l, i) {
        const on = Math.max((mood().night && rewards ? sun : 0) * .9, l.on * (.86 + Math.sin(t * 3 + i * 2) * .1), l.tap || 0); g.save(); g.translate(l.x, l.y); g.rotate(l.sw.v * .3 + Math.sin(t * 1.3 + i) * .05); if (on > .02) k.glow(g, 0, 46, 92, l.c, on * .8); g.drawImage(lampC[i][on > .3 ? 0 : 1], -45, -14, 90, 100); g.restore();
      }
      function drawWindow(g, w, i) {
        const z = w.r / 57, on = w.kind ? clamp(w.pop.v, 0, 1) : 0;
        if (w.kind) { g.save(); g.beginPath(); g.arc(w.x, w.y, w.r, 0, TAU); g.clip(); const c = g.createRadialGradient(w.x - 8, w.y - 4, 4, w.x, w.y, w.r * 1.15); c.addColorStop(0, '#ffe9a0'); c.addColorStop(1, '#f0953c'); g.fillStyle = c; g.fillRect(w.x - w.r, w.y - w.r, w.r * 2, w.r * 2);
          if (!w.out) { const wave = w.wave > 0; k.friend(g, w.kind, { x: w.x, y: w.y + w.r * 1.06 + (1 - w.pop.v) * 110 - (wave ? Math.abs(Math.sin(t * 5 + i)) * 7 : 0), s: w.r / 47 * .84, lookX: clamp((L.x - w.x) / 500, -1, 1), lookY: .4, joy: wave ? 1 : 0, arm: wave ? .95 + Math.sin(t * 9 + i) * .05 : .2, blink: (t + i) % 4.1 < .13, t: t + i * 2 }); } g.restore(); }
        g.drawImage(winC[w.kind ? 1 : 0], w.x - 85 * z, w.y - 70 * z, 170 * z, 150 * z); const q = .14 + on * .02 + w.glow * .4 + (mood().night && rewards ? sun * .5 : 0); k.glow(g, w.x, w.y, w.r * 1.9, '#ffc46a', q * (1 - sun * (mood().night ? 0 : .6)));
      }
      function drawGrown(g) { // 森にふえた物
        for (const o of grown) { const v = o.pop.v; if (v < .02) continue; const G = o.G, z = o.z, im = o.b && (o.wave > 0 || sun > .3) && (sun < .3 || Math.sin(t * 6 + o.x) > -.2) ? o.b : o.a, q = o.sw.v * .1 + (G.sway ? Math.sin(t * .9 + o.x) * .035 : 0); if (!q && Math.abs(v - 1) < .004) { g.drawImage(im, o.x - G.ax * z, o.y - G.ay * z, G.w * z, G.h * z); continue; }
          g.save(); g.translate(o.x, o.y); g.rotate(q); if (o.b || v < .98) g.scale(z * v, z * v * (2 - Math.min(1, v))); else g.scale(z, z); g.drawImage(im, -G.ax, -G.ay, G.w, G.h); g.restore(); }
      }
      const wing = bake('wing', 40, 60, 1.4, g => { const c = g.createLinearGradient(0, 0, 40, 40); c.addColorStop(0, '#ffffff'); c.addColorStop(.5, '#8fd2ff'); c.addColorStop(1, '#5b8bee'); g.fillStyle = c; g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(6, -4, 44, -4, 38, 20); g.bezierCurveTo(36, 32, 12, 34, 0, 30); g.bezierCurveTo(16, 32, 34, 40, 24, 54); g.bezierCurveTo(14, 62, 2, 44, 0, 30); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(27, 14, 4.5, 0, TAU); g.arc(18, 45, 3.4, 0, TAU); g.fill(); });
      function drawFlies(g) { for (let i = 0; i < 4; i++) { const u = t * .34 + i * 1.7, x = 560 + Math.sin(u * 1.3 + i) * 480, y = 700 - i * 52 + Math.sin(u * 2.7 + i * 2) * 60, f = .25 + .75 * Math.abs(Math.sin(t * 8 + i)), z = .8 * flies.on; g.save(); g.translate(x, y); g.rotate(Math.cos(u * 1.3 + i) * .4); for (const d of [-1, 1]) { g.save(); g.scale(d * f * z, z); g.drawImage(wing, 0, -30, 40, 60); g.restore(); } g.fillStyle = '#5a4a6a'; g.beginPath(); g.ellipse(0, 0, 2.6 * z, 13 * z, 0, 0, TAU); g.fill(); g.restore(); } }
      function drawRain(g, lo, hi) {
        for (let b = 0; b < 3; b++) { const z0 = lerp(lo, hi, b / 3), z1 = lerp(lo, hi, (b + 1) / 3), m = (z0 + z1) / 2, l = lerp(36, 78, m); g.strokeStyle = `rgba(${m < .4 ? '232,250,250' : '250,255,255'},${lerp(.55, .85, m)})`; g.lineWidth = lerp(1.6, 3.2, m); g.lineCap = 'round'; g.beginPath(); let n = 0; for (let i = 0; i < RN; i++) if (rz[i] >= z0 && rz[i] < z1 && ry[i] < 5000 && ry[i] > -60) { g.moveTo(rx[i], ry[i]); g.lineTo(rx[i] + l * .07, ry[i] - l); n++; } if (n) g.stroke(); }
      }
      function drawRays(g, a, back) {
        if (a <= .01) return; g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = back ? 0 : 1; i < 7; i += 2) { const ang = lerp(-.95, .72, i / 6) * -1 + Math.sin(t * .35 + i * 1.7) * .05, l = 1240, w = 150 + (i % 3) * 70; g.save(); g.translate(520, -130); g.rotate(ang * .92); g.globalAlpha = a * (.34 + .13 * Math.sin(t * .9 + i * 2.1)) * (back ? 1 : .55); g.drawImage(ray, -w / 2, 0, w, l); g.restore(); } g.restore();
      }
      function drawOrbs(g, back) {
        for (const o of orbs) { if (o.back !== back) continue; const u = o.t / o.life, a = Math.min(1, o.t * 6) * Math.min(1, (1 - u) * 3.4) * (back ? .72 : 1), r = o.r * (back ? .82 : 1.08) * (1 + Math.sin(o.t * 6 + o.p) * .16), im = SPR[o.kind](o.c);
          if (o.kind === 'orb') { const z = r * 3.2; g.globalAlpha = a * .4; g.drawImage(im, o.x - o.vx * .05 - z * .7, o.y - o.vy * .05 - z * .7, z * 1.4, z * 1.4); g.globalAlpha = a; g.drawImage(im, o.x - z, o.y - z, z * 2, z * 2); }
          else if (o.kind === 'petal') { const z = r * 2.4, i = ((Math.floor(o.rot * 1.27) % 8) + 8) % 8; g.globalAlpha = a; g.drawImage(im, i * 48, 0, 48, 48, o.x - z, o.y - z, z * 2, z * 2); }
          else { const z = r * 2.6, i = Math.floor(o.rot * 5) & 3; g.globalAlpha = a; g.drawImage(im, i * 67.2, 0, 67.2, 67.2, o.x - z, o.y - z, z * 2, z * 2); }
        } g.globalAlpha = 1;
      }
      const star4 = (g, x, y, r, a) => { g.globalAlpha = a; g.drawImage(twinkS, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }, MOON = { x: 376, y: 236, r: 122 };

      return {
        update(dt) {
          t += dt; tick++; coolN = Math.max(0, coolN - dt); moveT -= dt; if (held && moveT > 0 && (heldT += dt) > 1.3) { heldT = 0; nudge(); } sun += ((phase === 'sun' && sunT < END + .5 ? 1 : 0) - sun) * Math.min(1, (phase === 'sun' ? 2.4 : 1.5) * dt); if (sun < .002) sun = 0;
          stepLeaf(dt); stepRain(dt); stepFalls(dt); stepFriends(dt); if (phase !== 'play') stepSun(dt); stepOrbs(dt); motes.update(dt); sparks.update(dt); doorGlow.step(dt); flingT = Math.max(0, flingT - dt);
          for (let i = ticks.length - 1; i >= 0; i--) if ((ticks[i].t += dt) > .22) ticks.splice(i, 1); for (let i = spl.length - 1; i >= 0; i--) if ((spl[i].t += dt) > .34) spl.splice(i, 1); for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > 1.5) rings.splice(i, 1);
          for (const d of drums) { d.sq.step(dt); d.gl = Math.max(0, d.gl - dt * 2.4); } for (const p of plants) { p.open.step(dt); p.bend.step(dt); p.dip.step(dt); } for (const b of bushes) b.sh.step(dt); for (const l of lamps) { l.sw.step(dt); l.tap = Math.max(0, (l.tap || 0) - dt); }
          for (const w of wins) { w.pop.step(dt); w.wave = Math.max(0, w.wave - dt); w.glow = Math.max(0, w.glow - dt); if (w.leave) { w.leave += dt; if (w.leave > 1.6) w.pop.to = -.2; if (w.leave > 2.6) { w.kind = null; w.leave = 0; } } } for (const d of dew) d.lit = Math.max(0, d.lit - dt * .3);
          frog.joy = Math.max(0, frog.joy - dt); frog.vy += 1300 * dt; frog.hop = Math.max(0, frog.hop - frog.vy * dt); if (frog.hop === 0 && frog.vy > 0) frog.vy = 0;
          // 上の枝から落ちる大つぶ。たいこの葉か、葉の傘に当たる
          dripT -= dt; if (dripT <= 0) { dripT = range(1.3, 3.2); if (sun < .3) { const d = api.pick(drums); fall(d.x + range(-26, 26), 70, 0, 60, range(8.4, 10.5), false, 'drip'); } }
          if (tick % 26 === 0) puffs.push({ x: 1030, y: 58, t: 0, s: range(.8, 1.2) }); for (let i = puffs.length - 1; i >= 0; i--) if ((puffs[i].t += dt) > 3.4) puffs.splice(i, 1);
          if (phase === 'sun' && held && tick % 7 === 0 && Math.abs(L.vx) + Math.abs(L.vy) > 150) launch(1, L.x - 180, L.x + 180, L.y - 10, 420); air.update(dt); frog.big.step(dt); for (const o of grown) { o.pop.step(dt); o.sw.step(dt); o.wave = Math.max(0, o.wave - dt); } if (flies.on) flies.on = Math.min(1, flies.on + dt * .6);
          for (const q of kids) { q.s.step(dt); q.x0 = lerp(q.hx, q.x, clamp((q.s.v - .5) / .95, 0, 1)); q.joy = Math.max(0, q.joy - dt); q.vy += 1300 * dt; q.hop = Math.max(0, q.hop - q.vy * dt); if (!q.hop && q.vy > 0) q.vy = 0; }
        },
        draw(g, view) {
          const M = mood(), my = MOON.y + (1 - k.smooth(sun)) * 300; g.drawImage(dry, B.x, B.y, B.w, B.h); if (sun * M.lit > .01) { g.globalAlpha = sun * M.lit; g.drawImage(lit, B.x, B.y, B.w, B.h); g.globalAlpha = 1; }
          if (M.night && sun > .01) { g.globalAlpha = Math.min(1, sun * 1.6); g.drawImage(moonC, MOON.x - 131, my - 131, 262, 262); g.globalAlpha = 1; } drawRays(g, sun * M.rays, true);
          // 雲（ごほうびで左右に分かれる）
          for (const [x, y, s, d] of [[300, -6, .9, -1], [800, -18, .8, 1], [40, 26, 1.05, -1], [600, 18, 1.0, 1], [-200, 6, .9, -1]]) { const q = Math.sin(t * .12 + x) * 16 + d * sun * (420 + Math.abs(x - 560) * .3), w = 560 * s; g.globalAlpha = .92 * (1 - sun * .75); g.drawImage(cloudC, x + q - w / 2, y - 120 * s - sun * 60, w, 240 * s); } g.globalAlpha = 1;
          for (const p of puffs) { if (p.t < 0) continue; const u = p.t / 3.4, x = p.x - u * 60 + Math.sin(u * 5 + p.s * 9) * 12, y = p.y - u * 150, r = (10 + u * 34) * p.s; g.globalAlpha = Math.min(1, p.t * 4) * (1 - u) * .62; g.fillStyle = p.h ? '#fff0f4' : '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.arc(x + r * .7, y + r * .3, r * .62, 0, TAU); g.fill(); } g.globalAlpha = 1;
          drawGrown(g);
          for (const a of friends) if (a.arr) drawPeek(g, a, false);
          for (const b of bushes) for (let j = -1; j < 2; j++) { g.save(); g.translate(b.x + j * 6, b.y); const f = j < 0 || (j === 0 && b.i % 2) ? -1 : 1; g.scale(f * b.s, b.s); g.rotate(-.25 * (j === 0 ? 2.4 : .6) + Math.sin(t * 1.1 + b.i * 1.7 + j) * .045 + b.sh.v * .22 * f); g.drawImage(fern, -8, -118, 250, 130); g.restore(); }
          drums.forEach((d, i) => drawDrum(g, d, i)); for (const p of plants) if (!p.front) drawPlant(g, p);
          // 森の玉
          for (const d of dew) { if (d.off) { if (d.lit > 0) { k.glow(g, d.x, d.y, 34, '#fff3a8', d.lit * .8); star4(g, d.x, d.y, 6 + d.lit * 18, d.lit); } continue; } drawBead(g, dropC, d.x, d.y, d.s); const s = Math.max(0, Math.sin(t * 1.3 + d.p * 3) - .86) * 6 + d.lit; if (s > .03) star4(g, d.x - 1, d.y - 2, 6 + s * 9, Math.min(1, s)); }
          // 場面の色（月の所だけ、くりぬく）
          if (sun > .01 && M.tint) { g.save(); g.globalCompositeOperation = M.op; g.globalAlpha = sun * M.a; const c = g.createLinearGradient(0, 0, 0, 1000); M.tint.forEach((q, i) => c.addColorStop(i / 2, q)); g.fillStyle = c; g.beginPath(); g.rect(view.x, view.y, view.w, view.h); if (M.night) { g.moveTo(MOON.x + MOON.r, my); g.arc(MOON.x, my, MOON.r, 0, TAU); } g.fill('evenodd'); g.restore(); }
          if (M.night && sun > .01) { k.glow(g, MOON.x, my, 330, '#fff0b0', sun * .55); for (const [x, y, r, p] of stars0) if (Math.hypot(x - MOON.x, y - my) > 150 && x < 1090) star4(g, x, y, r * (.8 + .5 * Math.sin(t * 2.2 + p)), sun * (.55 + .45 * Math.sin(t * 2.2 + p))); for (const o of homes) k.glow(g, o.x, o.G.sway ? o.y + 128 : o.y - 46 * o.z, 100, '#ffbe5c', sun * .75); k.glow(g, DOOR, 800, 260, '#ffb14e', sun * .8); for (let i = 0; i < 13; i++) k.glow(g, 90 + i * 84 + Math.sin(t * .7 + i * 2) * 50, 760 + Math.sin(t * .9 + i * 1.3) * 90 + (i % 3) * 50, 24, '#e6ff8a', sun * (.5 + .5 * Math.sin(t * 2.4 + i * 1.9))); }
          wins.forEach((w, i) => drawWindow(g, w, i)); lamps.forEach((l, i) => drawLamp(g, l, i)); const dg = .55 + Math.sin(t * 2.1) * .06 + clamp(doorGlow.v, -.3, 1) * .5; k.glow(g, DOOR, 800, 170, '#ffcf70', dg * .6); if (flies.on) drawFlies(g);
          drawOrbs(g, true);
          drawRain(g, 0, .42);
          // 葉の影と、ぬれていない地面
          k.shadow(g, L.x + 14, GY + 10, 250 - (REST - L.y) * .12, 34, .30, '#2b4a33');
          const over = a => (a.st === 'enter' && !a.ent) || (a.st === 'follow' && a.lp > 0); friends.filter(a => a.st === 'enter' && !over(a)).sort((a, b) => b.ent - a.ent).forEach(a => drawFriend(g, a)); const list = friends.filter(a => (a.st === 'wait' || a.st === 'follow') && !over(a)).sort((a, b) => a.y - b.y);
          if (ride < .3) k.shadow(g, poro.x, GY + 8, poro.up ? 34 : 46, poro.up ? 8 : 11, poro.up ? .18 : .36, '#33402c'); let done = ride > .5; stemLine(g);
          for (const a of friends) if (a.arr) drawPeek(g, a, true); const look = list.find(a => a.st === 'wait');
          for (const a of list) { if (!done && a.y > GY + 6) { done = true; drawPoro(g, look); } drawFriend(g, a); } if (!done) drawPoro(g, look); friends.filter(over).forEach(a => drawFriend(g, a)); air.draw(g);
          for (const c of cast) if (c.ex && scn() !== 0) { if (scn() === 2 && c.i === 4 && c.a > .02) { g.save(); g.translate(c.bx, c.by); g.globalAlpha = Math.min(1, c.a * 2) * (1 - c.b); g.drawImage(leafC, -150, -62, 300, 140); g.restore(); } drawCast(g, c); }
          drawLeaf(g); if (ride > .5) drawPoro(g, null); for (const c of cast) if (!c.ex || scn() === 0) drawCast(g, c);
          for (const f of falls) { if (f.r < 9) { const z = f.r / 10, i = f.vy < 0 ? 1 : 0; g.drawImage(dropS, i * 48, 0, 48, 72, f.x - 12 * z, f.y - (i ? 14 : 22) * z, 24 * z, 36 * z); continue; } const v = clamp(Math.abs(f.vy) / 1700, 0, .42), wb = Math.sin(f.t * 30) * f.w * .3; drawBead(g, dropC, f.x, f.y, f.r, 1 - v * .45 + wb, 1 + v - wb, Math.atan2(-f.vx, Math.max(200, Math.abs(f.vy)) * Math.sign(f.vy || 1)) * .9); }
          for (const s of spl) drawSpl(g, s.x, s.y, s.s * 1.05, s.t / .34);
          // 池とカエル
          if (rings.length) { g.save(); g.beginPath(); g.ellipse(POND.x, POND.y, POND.rx, POND.ry, 0, 0, TAU); g.clip(); for (const q of rings) { const u = q.t / 1.5; g.strokeStyle = `rgba(255,255,255,${.8 * (1 - u)})`; g.lineWidth = 3 * (1 - u) + 1; g.beginPath(); for (const z of [1, .6]) { const r = q.r * k.easeOut(u) * z + 3; g.moveTo(q.x + r, q.y); g.ellipse(q.x, q.y, r, r * .3, 0, 0, TAU); } g.stroke(); } g.restore(); }
          for (const [x, y, r, a] of [[frog.x, frog.y + 2, 58, .4], [452, 956, 34, 2.4], [488, 990, 26, 4]]) { const b = Math.sin(t * 1.4 + x) * 1.6; g.fillStyle = 'rgba(16,70,70,.35)'; g.beginPath(); g.ellipse(x + 4, y + 6 + b, r, r * .3, 0, 0, TAU); g.fill(); g.fillStyle = '#4faf57'; g.beginPath(); g.moveTo(x, y + b); g.ellipse(x, y + b, r, r * .32, 0, a, a + TAU - .5); g.fill(); g.fillStyle = '#9ade74'; g.beginPath(); g.ellipse(x - r * .16, y - 2 + b, r * .6, r * .15, 0, 0, TAU); g.fill(); }
          for (const q of kids) if (q.s.v > .06) { const z = q.s.v; g.fillStyle = '#4faf57'; g.beginPath(); g.ellipse(q.x0, q.y + 2, 30 + z * 14, 9 + z * 4, 0, 0, TAU); g.fill(); k.friend(g, 'frog', { x: q.x0, y: q.y - q.hop * z * .8, s: z, joy: q.joy > 0 || (q.own && sun > .4 && z < 1) ? 1 : 0, arm: z > 1 ? .5 + .5 * Math.sin(t * 7) : undefined, lookX: q.x0 < 545 ? .4 : -.4, lookY: -.5, blink: (t + q.x) % 3.3 < .13, color: q.x < 545 ? '#a9dd62' : '#6fcf9a', t }); }
          { const z = frog.big.v, x = lerp(frog.x, POND.x, clamp((z - .82) / 1.6, 0, 1)), y = frog.y + clamp(z - .82, 0, 2) * 14; k.shadow(g, x, y + 1, 36 * z / .82, 8 * z / .82, .3, '#1d4a3c'); k.friend(g, 'frog', { x, y: y - frog.hop * (z > 1.2 ? .7 : 1) + Math.sin(t * 1.4 + frog.x) * 1.6, s: z, joy: frog.joy > 0 || (sun > .4 && z < 1.2) ? 1 : 0, arm: z > 1.2 ? .55 + .45 * Math.sin(t * 6.8) : undefined, lookX: z > 1.2 ? 0 : clamp((L.x - frog.x) / 300, -1, 1), lookY: -.6, blink: t % 4.7 < .14, t }); }
          drawRain(g, .42, 1); for (const p of plants) if (p.front) drawPlant(g, p); motes.draw(g);
          const fw = Math.sin(t * .7) * .012; g.save(); g.translate(-176, 1096); g.rotate(fw); g.drawImage(front, -90, -400, 560, 420); if (M.night && sun > .01) { g.globalAlpha = sun; g.drawImage(frontN, -90, -400, 560, 420); } g.restore(); g.save(); g.translate(1556, 1100); g.scale(-1, 1); g.rotate(-fw); g.drawImage(front, -60, -400, 560, 420); if (M.night && sun > .01) { g.globalAlpha = sun; g.drawImage(frontN, -60, -400, 560, 420); } g.restore();
          drawRays(g, sun * M.rays, false);
          drawOrbs(g, false);
          sparks.draw(g);
        },
        down(p) {
          grabX = p.x; grabY = p.y; moved = 0; poke = 0; heldT = 0; const hit = phase === 'sun' && castTap(p.x, p.y);
          if (onLeaf(p.x, p.y)) { held = true; poke = 1; const a = clamp(p.x - L.x, -R, R); (a < 0 ? L.fl : L.fr).kick(260); L.hop.kick(150); L.pit.kick(-1.2); L.th.kick(a / R * 1.4); hopBeads(210); sfx.note('marimba', 2 + Math.round(a / R * 2), { vol: .12 }); sfx.fx('rub', { vol: .3 }); sparks.add({ x: p.x, y: p.y, r: 44, kind: 'ring', color: '#f2ffd0', life: .4 }); spray(p.x, p.y, 5, 220, 5); }
          else if (nearStem(p.x, p.y)) { held = true; poke = 2; L.fl.kick(150); L.fr.kick(150); L.hop.kick(110); hopBeads(120); sfx.fx('rub', { vol: .35 }); sfx.fx('pop', { vol: .25 }); for (const a of friends) if (a.st === 'follow' && Math.abs(a.x - p.x) < 50) a.hop = 1; poro.joy = Math.max(poro.joy, .56); sparks.add({ x: p.x, y: p.y, r: 38, kind: 'ring', color: '#f2ffd0', life: .4 }); }
          else if (!hit) touchWorld(p.x, p.y);
          if (held) { L.gx = L.x - p.x; L.gy = L.y - p.y; L.tx = L.x; L.ty = L.y; }
          if (phase === 'sun' && poke === 1 && sunT > 1 && !hit) { bounceLeaf(.75); launch(9, L.x - 200, L.x + 200, L.y - 24, 860); sfx.fx('sparkle', { vol: .5 }); for (const c of cast) { if (scn() === 0) c.nx = 1.14; else if (scn() === 2) c.vj = 430; } }
        },
        move(p) {
          const mv = Math.hypot(p.x - p.px, p.y - p.py); moved += mv; if (mv > .4) moveT = .3; if (!held && Math.hypot(p.x - grabX, p.y - grabY) > 24) { held = true; L.gx = clamp(L.x - p.x, -900, 900); L.gy = clamp(L.y - p.y, -500, 500); called = 0; sfx.fx('whoosh', { vol: .2 }); } if (!held) return;
          const q = Math.min(1, Math.hypot(p.x - p.px, p.y - p.py) / 170); L.gx = lerp(L.gx, 0, q); L.gy = lerp(L.gy, -118, q); L.tx = clamp(p.x + L.gx, 150, 1090); L.ty = clamp(p.y + L.gy, 200, REST + 14);
        },
        up(p) {
          if (!held) { nudge(); return; } held = false; let drag = false; if (moved > 20) { carry = .75; drag = true; L.tx = clamp(L.tx + clamp(p.vx, -2000, 2000) * .045, 150, 1090); L.ty = clamp(L.ty + clamp(p.vy, -2000, 2000) * .03, 200, REST); } else { L.tx = L.x; if (poke === 1) { L.hop.kick(-260); hopBeads(150); } } poke = 0; nudge(drag);
        },
        hint,
        state() { let big = 0; for (const q of beads) big = Math.max(big, q.r); return { x: Math.round(L.x), y: Math.round(L.y), tilt: +L.th.v.toFixed(3), beads: beads.length, big: +big.toFixed(1), falls: falls.length, pours, phase, round, rewards, scene: scn(), grown: grown.length, cast: cast.map(c => c.kind + ':' + Math.round(c.x) + ',' + Math.round(c.y)), poro: Math.round(poro.x), sunT: +sunT.toFixed(1), who: friends.map(a => a.kind + ':' + a.st + ':' + Math.round(a.x)), flowers: plants.map(q => q.lv), lamps: lamps.filter(q => q.on).length, up: poro.up, t: +t.toFixed(1) }; },
      };
    },

    /* ================= 小窓・おみやげ ================= */
    thumb(g, t, k) {
      let c = g.createLinearGradient(0, 0, 0, 210); c.addColorStop(0, '#8fd0c2'); c.addColorStop(.6, '#d8f3cf'); c.addColorStop(1, '#a6dc94'); g.fillStyle = c; g.fillRect(0, 0, 300, 210);
      g.fillStyle = '#7cc3a8'; for (const [x, w] of [[26, 20], [92, 12], [214, 14], [276, 24]]) g.fillRect(x - w / 2, 0, w, 170);
      g.fillStyle = '#4fb062'; g.beginPath(); g.ellipse(150, 214, 220, 58, 0, 0, TAU); g.fill(); g.fillStyle = '#e2c591'; g.beginPath(); g.ellipse(150, 204, 176, 27, 0, 0, TAU); g.fill();
      const th = Math.sin(t * 1.3) * .13, lx = 150 + Math.sin(t * 1.3 - .8) * 8, ly = 60 + Math.sin(t * 2.6) * 2;
      for (const [x, y, r, c1, c2] of [[22, 176, 27, '#a9b4ff', '#e3e6ff'], [66, 192, 17, '#f0a6d8', '#ffe2f2'], [284, 184, 23, '#c3a4f7', '#efe2ff']]) { k.ball(g, x, y, r, c1, { shine: 0 }); g.fillStyle = c2; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 2.4, d = r * .27 * Math.sqrt(i + .4) * 1.25, px = x + Math.cos(a) * d - 2, py = y + Math.sin(a) * d - 2; g.moveTo(px + 3, py); g.arc(px, py, r * .15, 0, TAU); } g.fill(); }
      // 雨（葉の下には降らない）
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 13; i++) { const x = 12 + i * 23.3, u = (t * 1.35 + i * .381) % 1, end = Math.abs(x - lx) < 112 ? 44 : 196, y = -16 + u * 250; if (y < end) { g.moveTo(x, y); g.lineTo(x + 1.6, Math.max(-20, y - 20)); } } g.stroke();
      g.strokeStyle = '#3f9a4c'; g.lineWidth = 9; g.beginPath(); g.moveTo(lx, ly + 6); g.quadraticCurveTo(lx + 3, 140, 153, 197); g.stroke(); g.strokeStyle = '#a6e070'; g.lineWidth = 3.4; g.stroke();
      k.friend(g, 'bunny', { x: 106, y: 203, s: .62, joy: Math.sin(t * 1.3) > .2 ? 1 : 0, arm: .5, lookX: .5, lookY: -.6, t, step: Math.sin(t * 5) });
      simpleLeaf(g, lx, ly, 124, 47, th);
      // ころがる玉 → 縁からぽとん
      const s = Math.sin(t * 1.3 - .9), roll = s * 78; for (const [a, b, r] of [[roll, 8, 14], [roll * .62 - 26, -14, 7], [roll * .7 + 34, 18, 8], [-roll * .15 - 6, -4, 5]]) simpleBead(g, lx + a * Math.cos(th) - b * Math.sin(th), ly + a * Math.sin(th) + b + 5 * (a / 100) ** 2 - r * .5, r);
      const u = (t * .9) % 1; simpleBead(g, 279, 66 + u * u * 132, 8 * (1 - u * .2));
    },
    gift(g, t, k) {
      const w = Math.sin(t * 1.8) * .06; g.save(); g.rotate(w); g.strokeStyle = '#2f8646'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -60); g.lineTo(0, -10); g.quadraticCurveTo(0, -4, 7, -5); g.stroke(); g.strokeStyle = '#a6e070'; g.lineWidth = 4; g.stroke();
      simpleLeaf(g, 0, -66, 47, 24, 0); simpleBead(g, -17 + Math.sin(t * 1.8) * 5, -70, 9.5); simpleBead(g, 14 + Math.sin(t * 1.8) * 7, -62, 7); simpleBead(g, 4, -82, 4.6); g.restore();
    },
  });
})();
