/* 背景：空・雲・街並み・手すり・床・スズメ・水たまり・物干し竿 */
(function () {
  'use strict';
  const G = window.G;

  let L = null;
  let cityCache = null, frontCache = null, cacheK = 1;
  let clouds = [], bank = null;
  const birds = [];
  const puddles = [];

  // ---------- 雲（ノイズで作るやわらかい積雲） ----------
  function makeCloud(seed, w, h, nBlobs, flat) {
    const r = G.rng(seed);
    const blobs = [];
    for (let i = 0; i < nBlobs; i++) {
      const u = r();
      const x = w * (0.14 + 0.72 * u);
      const dome = Math.sin(Math.PI * (0.06 + 0.88 * u));
      const rad = h * (0.16 + 0.18 * r()) * (0.55 + 0.55 * dome);
      const y = h * (flat ? 0.66 : 0.72) - dome * h * (flat ? 0.14 : 0.3) * (0.5 + 0.5 * r());
      blobs.push([x, y, rad]);
    }
    const res = 0.5;
    const cw = Math.max(8, Math.round(w * res)), ch = Math.max(8, Math.round(h * res));
    const dens = new Float32Array(cw * ch);
    const ox = r() * 100, oy = r() * 100;
    const bottomY = h * (flat ? 0.86 : 0.8);
    for (let py = 0; py < ch; py++) {
      const y = py / res;
      for (let px = 0; px < cw; px++) {
        const x = px / res;
        let sh = 0;
        for (let b = 0; b < blobs.length; b++) {
          const bl = blobs[b];
          const dx = (x - bl[0]) / bl[2], dy = (y - bl[1]) / (bl[2] * 0.9);
          const d = 1 - (dx * dx + dy * dy);
          if (d > sh) sh = d;
        }
        if (sh <= -0.6) { dens[py * cw + px] = 0; continue; }
        const n = G.noise3(x * 0.018 + ox, y * 0.022 + oy, seed) * 0.5 + G.noise3(x * 0.045 + ox, y * 0.05, seed + 3) * 0.3 + G.noise3(x * 0.11, y * 0.12 + oy, seed + 7) * 0.15;
        let d = sh * 0.95 + n * 0.75;
        d *= 1 - G.smoothstep(bottomY - h * 0.12, bottomY, y) * 0.9;
        // ふちは必ず消える
        const ex = Math.min(px, cw - 1 - px) / cw, ey = Math.min(py, ch - 1 - py) / ch;
        d -= (1 - G.smoothstep(0, 0.12, ex)) * 0.8 + (1 - G.smoothstep(0, 0.16, ey)) * 0.8;
        dens[py * cw + px] = d;
      }
    }
    function render(top, bot, edge) {
      const c = G.makeCanvas(cw, ch);
      const x = c.getContext('2d');
      const img = x.createImageData(cw, ch);
      const d = img.data;
      for (let py = 0; py < ch; py++) {
        const v = py / ch;
        for (let px = 0; px < cw; px++) {
          const i = py * cw + px;
          const de = dens[i];
          const a = G.smoothstep(0.0, 0.32, de);
          if (a <= 0) continue;
          // 上が明るく、下と奥が暗い
          const above = py > 2 ? dens[i - 2 * cw] : 0;
          const rim = G.clamp((de - above) * 2.2, 0, 1);
          const k = G.clamp(G.smoothstep(0.15, 0.95, v) * 0.85 + (1 - rim) * 0.25 - 0.12, 0, 1);
          const thin = 1 - G.smoothstep(0.0, 0.5, de);
          const j = i * 4;
          d[j] = G.lerp(top[0], bot[0], k) * (1 - thin * edge) + 255 * thin * edge;
          d[j + 1] = G.lerp(top[1], bot[1], k) * (1 - thin * edge) + 255 * thin * edge;
          d[j + 2] = G.lerp(top[2], bot[2], k) * (1 - thin * edge) + 255 * thin * edge;
          d[j + 3] = a * 255;
        }
      }
      x.putImageData(img, 0, 0);
      return c;
    }
    return {
      w, h,
      lit: render([255, 255, 255], [176, 190, 212], 0.25),
      dull: render([206, 210, 216], [128, 135, 147], 0.05),
    };
  }

  function initClouds() {
    clouds = [];
    const defs = [
      [11, 420, 170, 18, 0.05, 95, 6],
      [12, 300, 120, 14, 0.38, 40, 9],
      [13, 520, 190, 22, 0.86, 120, 5],
      [14, 260, 100, 12, 0.6, 210, 11],
      [15, 360, 130, 16, 1.15, 230, 7],
      [16, 220, 90, 11, -0.15, 250, 12],
    ];
    for (const d of defs) {
      const c = makeCloud(d[0], d[1], d[2], d[3], false);
      clouds.push({ c, fx: d[4], y: d[5], speed: d[6], x: 0 });
    }
    bank = { c: makeCloud(21, 1100, 300, 46, true), x: 0, y: -40, a: 1 };
  }

  // ---------- 街並み ----------
  function drawCity(x, W) {
    const r = G.rng(424242);
    // 遠い山
    x.fillStyle = '#a9b9c9';
    x.beginPath();
    x.moveTo(-10, 520);
    for (let i = 0; i <= 40; i++) {
      const px = (i / 40) * (W + 20) - 10;
      const py = 455 - 30 * Math.sin(i * 0.37 + 1) - 18 * Math.sin(i * 0.91) - 10 * G.noise2(i * 0.3, 2);
      x.lineTo(px, py);
    }
    x.lineTo(W + 10, 700); x.lineTo(-10, 700); x.closePath(); x.fill();
    x.fillStyle = '#9fb0c1';
    x.beginPath();
    x.moveTo(-10, 520);
    for (let i = 0; i <= 50; i++) {
      const px = (i / 50) * (W + 20) - 10;
      const py = 482 - 16 * Math.sin(i * 0.55 + 2) - 10 * G.noise2(i * 0.4, 5);
      x.lineTo(px, py);
    }
    x.lineTo(W + 10, 700); x.lineTo(-10, 700); x.closePath(); x.fill();

    // 遠いマンション群
    let px = -20;
    while (px < W + 20) {
      const bw = 50 + r() * 120;
      const top = 395 + r() * 80;
      const tone = 200 + r() * 30;
      const col = [tone, tone - 2 + r() * 6, tone - 8 + r() * 6];
      x.fillStyle = G.rgb(G.mixc(col, [176, 192, 208], 0.45));
      x.fillRect(px, top, bw, 320);
      // 窓・ベランダの線
      x.fillStyle = 'rgba(110,125,145,0.28)';
      for (let yy = top + 8; yy < 660; yy += 11) x.fillRect(px + 3, yy, bw - 6, 2.2);
      x.fillStyle = 'rgba(255,255,255,0.18)';
      x.fillRect(px, top, bw * 0.18, 320);
      px += bw + r() * 30 - 8;
    }
    // 中景の家々
    px = -30;
    while (px < W + 30) {
      const hw = 70 + r() * 70;
      const roofY = 470 + r() * 35;
      const wallTop = roofY + 26 + r() * 10;
      const walls = ['#ece6da', '#e2ddd3', '#f1ede6', '#d9d4c8', '#e8dccb'];
      const roofs = ['#4b5563', '#5a4a40', '#3f4a5a', '#6d5747', '#56606e'];
      x.fillStyle = walls[Math.floor(r() * walls.length)];
      x.fillRect(px + 4, wallTop - 2, hw - 8, 240);
      // 窓
      x.fillStyle = 'rgba(70,90,115,0.75)';
      const wn = 1 + Math.floor(r() * 3);
      for (let i = 0; i < wn; i++) {
        const wx = px + 12 + i * (hw - 24) / Math.max(1, wn) + r() * 4;
        x.fillRect(wx, wallTop + 12, 14, 16);
        x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(wx, wallTop + 12, 14, 3);
        x.fillStyle = 'rgba(70,90,115,0.75)';
      }
      // 屋根
      const rc = roofs[Math.floor(r() * roofs.length)];
      x.fillStyle = rc;
      x.beginPath();
      if (r() < 0.6) {
        x.moveTo(px - 4, wallTop + 2); x.lineTo(px + hw * 0.5, roofY); x.lineTo(px + hw + 4, wallTop + 2);
      } else {
        x.moveTo(px - 4, wallTop + 2); x.lineTo(px + hw * 0.2, roofY + 4); x.lineTo(px + hw * 0.8, roofY + 4); x.lineTo(px + hw + 4, wallTop + 2);
      }
      x.closePath(); x.fill();
      x.strokeStyle = 'rgba(255,255,255,0.15)';
      x.lineWidth = 1;
      for (let k = 0; k < 4; k++) {
        x.beginPath();
        x.moveTo(px + hw * (0.2 + k * 0.15), roofY + 6 + k * 2);
        x.lineTo(px + hw * (0.1 + k * 0.17), wallTop);
        x.stroke();
      }
      // 木
      if (r() < 0.55) {
        const tx = px + hw + r() * 20, ty = wallTop + 10 + r() * 20;
        const greens = ['#5f8a4e', '#4f7a45', '#6b9656', '#587f49'];
        for (let k = 0; k < 7; k++) {
          x.fillStyle = greens[Math.floor(r() * greens.length)];
          x.beginPath();
          x.arc(tx + (r() - 0.5) * 40, ty - r() * 40, 14 + r() * 14, 0, Math.PI * 2);
          x.fill();
        }
        x.fillStyle = 'rgba(255,255,255,0.12)';
        x.beginPath(); x.arc(tx - 8, ty - 30, 12, 0, Math.PI * 2); x.fill();
      }
      px += hw + 10 + r() * 30;
    }
    // 電柱と電線
    const poles = [W * 0.27, W * 0.71];
    x.strokeStyle = '#8c8f93';
    for (const p of poles) {
      const g = x.createLinearGradient(p - 5, 0, p + 5, 0);
      g.addColorStop(0, '#9b9ea2'); g.addColorStop(0.5, '#c9cbcd'); g.addColorStop(1, '#85888c');
      x.fillStyle = g;
      x.fillRect(p - 5, 360, 10, 320);
      x.fillStyle = '#7d8084';
      x.fillRect(p - 26, 376, 52, 5);
      x.fillRect(p - 20, 398, 40, 4);
    }
    x.strokeStyle = 'rgba(50,55,62,0.55)';
    x.lineWidth = 1.1;
    for (const off of [376, 380, 398]) {
      for (const side of [-1, 1]) {
        x.beginPath();
        x.moveTo(-10, off + 30);
        x.quadraticCurveTo(poles[0] * 0.5, off + 48, poles[0] + side * 22, off);
        x.quadraticCurveTo((poles[0] + poles[1]) / 2, off + 36, poles[1] + side * 22, off);
        x.quadraticCurveTo((poles[1] + W) / 2, off + 34, W + 10, off + 22);
        x.stroke();
      }
    }
    // かすみ
    const hz = x.createLinearGradient(0, 380, 0, 560);
    hz.addColorStop(0, 'rgba(225,232,240,0.0)');
    hz.addColorStop(1, 'rgba(225,232,240,0.25)');
    x.fillStyle = hz;
    x.fillRect(0, 380, W, 300);
  }

  // ---------- 手すり・腰壁・床・袖壁 ----------
  function drawFront(x, W, bottom) {
    const RT = 530, RB = 548, PT = 652, FT = 742;
    // 縦格子
    for (let bx = 14; bx < W; bx += 24) {
      const g = x.createLinearGradient(bx - 3.5, 0, bx + 3.5, 0);
      g.addColorStop(0, '#8e959d'); g.addColorStop(0.35, '#e9edf0'); g.addColorStop(0.6, '#c3c8ce'); g.addColorStop(1, '#7c838b');
      x.fillStyle = g;
      x.fillRect(bx - 3.5, RB - 2, 7, PT - RB + 4);
    }
    // 下の横桟
    let g = x.createLinearGradient(0, PT - 10, 0, PT);
    g.addColorStop(0, '#d7dbdf'); g.addColorStop(1, '#8d949b');
    x.fillStyle = g;
    x.fillRect(0, PT - 10, W, 10);
    // 笠木（上の手すり）
    g = x.createLinearGradient(0, RT, 0, RB);
    g.addColorStop(0, '#9aa1a8'); g.addColorStop(0.25, '#f4f6f8'); g.addColorStop(0.55, '#c9ced3'); g.addColorStop(1, '#727980');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(0, RT + 3); x.quadraticCurveTo(0, RT, 4, RT); x.lineTo(W, RT); x.lineTo(W, RB); x.lineTo(0, RB); x.closePath();
    x.fill();
    x.fillStyle = 'rgba(0,0,0,0.18)';
    x.fillRect(0, RB, W, 3);
    // 腰壁（コンクリート）
    g = x.createLinearGradient(0, PT, 0, FT);
    g.addColorStop(0, '#e3ddd1'); g.addColorStop(0.12, '#d8d2c6'); g.addColorStop(1, '#bdb7ab');
    x.fillStyle = g;
    x.fillRect(0, PT, W, FT - PT);
    x.fillStyle = 'rgba(255,255,255,0.4)';
    x.fillRect(0, PT, W, 3);
    const r = G.rng(77);
    for (let i = 0; i < 900; i++) {
      x.fillStyle = r() < 0.5 ? 'rgba(90,80,70,0.07)' : 'rgba(255,255,255,0.08)';
      x.fillRect(r() * W, PT + 4 + r() * (FT - PT - 6), 1 + r() * 2, 1 + r() * 2);
    }
    // 雨だれのしみ
    for (let i = 0; i < 14; i++) {
      const sx = r() * W;
      const sg = x.createLinearGradient(0, PT, 0, PT + 50 + r() * 30);
      sg.addColorStop(0, 'rgba(110,100,85,0.10)'); sg.addColorStop(1, 'rgba(110,100,85,0)');
      x.fillStyle = sg;
      x.fillRect(sx, PT + 2, 3 + r() * 4, 80);
    }
    // 床
    g = x.createLinearGradient(0, FT, 0, bottom);
    g.addColorStop(0, '#8f948f'); g.addColorStop(0.08, '#a9ada6'); g.addColorStop(1, '#c3c5bd');
    x.fillStyle = g;
    x.fillRect(0, FT, W, bottom - FT);
    // 側溝
    g = x.createLinearGradient(0, FT, 0, FT + 18);
    g.addColorStop(0, '#5e625f'); g.addColorStop(0.6, '#7b807b'); g.addColorStop(1, '#9a9e98');
    x.fillStyle = g;
    x.fillRect(0, FT, W, 16);
    x.fillStyle = 'rgba(255,255,255,0.35)';
    x.fillRect(0, FT + 16, W, 1.5);
    // 排水口
    const dx = W * 0.5;
    x.fillStyle = '#4b4f4c';
    x.beginPath(); x.ellipse(dx, FT + 8, 22, 5, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#8d918c'; x.lineWidth = 1;
    for (let k = -3; k <= 3; k++) { x.beginPath(); x.moveTo(dx + k * 6, FT + 4); x.lineTo(dx + k * 6, FT + 12); x.stroke(); }
    // 床シートの粒と継ぎ目（遠近）
    const vpx = W * 0.5, vpy = 430;
    x.strokeStyle = 'rgba(80,85,80,0.10)';
    x.lineWidth = 1.2;
    for (let i = -6; i <= 6; i++) {
      const fx = vpx + i * 260;
      const t = (bottom - vpy) / (FT + 16 - vpy);
      x.beginPath();
      x.moveTo(fx, FT + 16);
      x.lineTo(vpx + (fx - vpx) * t, bottom);
      x.stroke();
    }
    for (let i = 0; i < 2600; i++) {
      const yy = FT + 18 + Math.pow(r(), 1.3) * (bottom - FT - 18);
      x.fillStyle = r() < 0.5 ? 'rgba(60,65,60,0.08)' : 'rgba(255,255,255,0.10)';
      const s = 0.8 + (yy - FT) / 250;
      x.fillRect(r() * W, yy, s, s * 0.6);
    }
    // 床の奥の陰
    g = x.createLinearGradient(0, FT + 16, 0, FT + 70);
    g.addColorStop(0, 'rgba(40,45,50,0.22)'); g.addColorStop(1, 'rgba(40,45,50,0)');
    x.fillStyle = g;
    x.fillRect(0, FT + 16, W, 60);

    // 右の隔て板
    const px0 = W - 62;
    x.fillStyle = '#ece8df';
    x.beginPath();
    x.moveTo(px0, L.top - 10); x.lineTo(px0, FT + 6); x.lineTo(W + 120, bottom + 40); x.lineTo(W + 120, L.top - 10); x.closePath();
    x.fill();
    g = x.createLinearGradient(px0, 0, W, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fill();
    x.fillStyle = '#b9bcc0';
    x.beginPath();
    x.moveTo(px0 - 2, L.top - 10); x.lineTo(px0 + 9, L.top - 10); x.lineTo(px0 + 9, FT + 10); x.lineTo(px0 - 2, FT + 6); x.closePath();
    x.fill();
    x.fillStyle = 'rgba(255,255,255,0.5)';
    x.fillRect(px0 + 2, L.top - 10, 2, FT - L.top + 14);
    // 左の壁
    x.fillStyle = '#d6d0c4';
    x.beginPath();
    x.moveTo(0, L.top - 10); x.lineTo(24, L.top - 10); x.lineTo(24, FT + 4); x.lineTo(-80, bottom + 40); x.lineTo(0, bottom + 40); x.closePath();
    x.fill();
    g = x.createLinearGradient(0, 0, 24, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.0)'); g.addColorStop(1, 'rgba(0,0,0,0.12)');
    x.fillStyle = g; x.fill();

    // サンダル
    drawSandals(x, W * 0.47, Math.min(bottom - 60, 935));
  }

  function drawSandals(x, cx, cy) {
    for (const s of [-1, 1]) {
      x.save();
      x.translate(cx + s * 30, cy + (s > 0 ? 6 : 0));
      x.rotate(s * 0.08 - 0.05);
      // 影
      x.fillStyle = 'rgba(30,35,40,0.22)';
      x.beginPath(); x.ellipse(3, 8, 30, 15, 0, 0, Math.PI * 2); x.fill();
      // 底
      const g = x.createLinearGradient(0, -14, 0, 14);
      g.addColorStop(0, '#5f7a6c'); g.addColorStop(1, '#3d5248');
      x.fillStyle = g;
      x.beginPath(); x.ellipse(0, 0, 29, 13, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#8aa596';
      x.beginPath(); x.ellipse(-2, -2, 24, 9, 0, 0, Math.PI * 2); x.fill();
      // 甲のバンド
      const g2 = x.createLinearGradient(0, -16, 0, 6);
      g2.addColorStop(0, '#6f8d7d'); g2.addColorStop(1, '#46604f');
      x.fillStyle = g2;
      x.beginPath();
      x.moveTo(4, -12); x.quadraticCurveTo(15, -20, 26, -8); x.quadraticCurveTo(28, 2, 22, 8);
      x.quadraticCurveTo(12, 0, 4, 10); x.quadraticCurveTo(-2, 0, 4, -12); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.18)';
      x.beginPath(); x.ellipse(14, -10, 8, 2.5, -0.3, 0, Math.PI * 2); x.fill();
      x.restore();
    }
  }

  function buildCaches(Lay, k) {
    L = Lay;
    cacheK = k;
    const W = L.W;
    const y0 = 320, y1 = 700;
    cityCache = { c: G.makeCanvas(W * k, (y1 - y0) * k), y0 };
    let x = cityCache.c.getContext('2d');
    x.setTransform(k, 0, 0, k, 0, -y0 * k);
    drawCity(x, W);
    const fy0 = 520;
    const fy1 = L.bottom + 2;
    frontCache = { c: G.makeCanvas(W * k, (fy1 - fy0) * k), y0: fy0, h: fy1 - fy0 };
    x = frontCache.c.getContext('2d');
    x.setTransform(k, 0, 0, k, 0, -fy0 * k);
    drawFront(x, W, fy1);
    // 隔て板と左壁は上まで伸びるので別に描く
    sideCache = G.makeCanvas(W * k, (fy0 - L.top + 10) * k);
    x = sideCache.getContext('2d');
    x.setTransform(k, 0, 0, k, 0, -(L.top - 10) * k);
    drawSides(x, W);
  }
  let sideCache = null;
  function drawSides(x, W) {
    const FT = 742;
    const px0 = W - 62;
    x.fillStyle = '#ece8df';
    x.fillRect(px0, L.top - 10, W - px0 + 10, 540 - L.top + 10);
    const g = x.createLinearGradient(px0, 0, W, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(px0, L.top - 10, W - px0 + 10, 540 - L.top + 10);
    x.fillStyle = '#b9bcc0';
    x.fillRect(px0 - 2, L.top - 10, 11, 540 - L.top + 10);
    x.fillStyle = 'rgba(255,255,255,0.5)';
    x.fillRect(px0 + 2, L.top - 10, 2, 540 - L.top + 10);
    x.fillStyle = '#d6d0c4';
    x.fillRect(0, L.top - 10, 24, 540 - L.top + 10);
    const g2 = x.createLinearGradient(0, 0, 24, 0);
    g2.addColorStop(0, 'rgba(0,0,0,0.0)'); g2.addColorStop(1, 'rgba(0,0,0,0.12)');
    x.fillStyle = g2;
    x.fillRect(0, L.top - 10, 24, 540 - L.top + 10);
  }

  // ---------- 花のプランター ----------
  const flowers = [];
  function initFlowers() {
    flowers.length = 0;
    const r = G.rng(55);
    const x0 = L.W * 0.555, x1 = L.W * 0.695;
    for (let i = 0; i < 9; i++) {
      flowers.push({
        x: x0 + 14 + (x1 - x0 - 28) * (i / 8) + (r() - 0.5) * 10,
        h: 38 + r() * 26, ph: r() * 6.28,
        col: r() < 0.5 ? ['#f39a1e', '#e0700c'] : ['#ffc93a', '#f0a81a'],
        s: 9 + r() * 4, sway: 0, v: 0,
      });
    }
    flowers.x0 = x0; flowers.x1 = x1;
  }

  function drawPlanter(x, t) {
    const x0 = flowers.x0, x1 = flowers.x1;
    const top = 728, bot = 776;
    // 葉
    for (const f of flowers) {
      const sw = f.sway;
      x.strokeStyle = '#4c7a3a';
      x.lineWidth = 2.2;
      x.beginPath();
      x.moveTo(f.x, top + 4);
      x.quadraticCurveTo(f.x + sw * 0.3, top - f.h * 0.5, f.x + sw, top - f.h);
      x.stroke();
      for (const s of [-1, 1]) {
        x.fillStyle = s < 0 ? '#5b8c45' : '#4f7f3d';
        x.beginPath();
        const lx = f.x + sw * 0.25, ly = top - f.h * 0.3;
        x.ellipse(lx + s * 10, ly, 12, 4.5, s * 0.5 + sw * 0.01, 0, Math.PI * 2);
        x.fill();
      }
    }
    for (const f of flowers) {
      const fx = f.x + f.sway, fy = top - f.h;
      const g = x.createRadialGradient(fx - 3, fy - 4, 1, fx, fy, f.s);
      g.addColorStop(0, f.col[0]); g.addColorStop(1, f.col[1]);
      x.fillStyle = g;
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2 + f.ph;
        x.beginPath();
        x.arc(fx + Math.cos(a) * f.s * 0.55, fy + Math.sin(a) * f.s * 0.45, f.s * 0.5, 0, Math.PI * 2);
        x.fill();
      }
      x.fillStyle = 'rgba(120,60,0,0.35)';
      x.beginPath(); x.arc(fx, fy + 1, f.s * 0.3, 0, Math.PI * 2); x.fill();
    }
    // 鉢
    const g = x.createLinearGradient(0, top, 0, bot);
    g.addColorStop(0, '#c9773f'); g.addColorStop(1, '#9a542b');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(x0, top); x.lineTo(x1, top); x.lineTo(x1 - 6, bot); x.lineTo(x0 + 6, bot); x.closePath();
    x.fill();
    x.fillStyle = '#d98a52';
    x.fillRect(x0 - 3, top - 4, x1 - x0 + 6, 8);
    x.fillStyle = 'rgba(255,255,255,0.18)';
    x.fillRect(x0 - 3, top - 4, x1 - x0 + 6, 2);
    x.fillStyle = 'rgba(30,30,30,0.18)';
    x.beginPath(); x.ellipse((x0 + x1) / 2, bot + 2, (x1 - x0) / 2 + 6, 5, 0, 0, Math.PI * 2); x.fill();
  }

  function updateFlowers(dt, t) {
    const w = { x: 0, y: 0, z: 0 };
    for (const f of flowers) {
      G.Wind.at(f.x, 700 - f.h, 120, t, w);
      const target = G.clamp(w.x * 0.012 + w.z * 0.004, -26, 26);
      f.v += ((target - f.sway) * 40 - f.v * 5) * dt;
      f.sway += f.v * dt;
    }
  }

  // ---------- スズメ ----------
  function initBirds() {
    birds.length = 0;
    const spots = L.birdSpots || [L.W * 0.45, L.W * 0.78];
    spots.forEach((sx, i) => {
      birds.push({
        home: sx, x: sx, y: 530, face: i % 2 ? -1 : 1, state: 'perch', t: 1 + Math.random() * 2,
        hop: 0, hopFrom: sx, hopTo: sx, peck: 0, look: 0, wing: 0, vx: 0, vy: 0, away: 0, flap: 0, s: 1, tiltT: 0,
      });
    });
  }

  function updateBirds(dt, t, S) {
    const w = { x: 0, y: 0, z: 0 };
    for (const b of birds) {
      b.t -= dt;
      if (b.state === 'perch') {
        G.Wind.at(b.x, b.y - 10, -140, t, w);
        const mag = Math.sqrt(w.x * w.x + w.z * w.z);
        if (mag > 520 && S.phase !== 'finaleIn') {
          b.state = 'fly'; b.vx = 220 + Math.random() * 120; b.vy = -260 - Math.random() * 80; b.face = 1;
          b.away = 6 + Math.random() * 6;
          if (G.Audio) { G.Audio.wings(0.4); G.Audio.chirp(0.4, 0.8); }
          continue;
        }
        if (b.hop > 0) {
          b.hop -= dt * 4;
          if (b.hop <= 0) { b.hop = 0; b.x = b.hopTo; }
          else b.x = G.lerp(b.hopTo, b.hopFrom, b.hop);
        }
        b.peck = Math.max(0, b.peck - dt * 5);
        if (b.t <= 0) {
          const r = Math.random();
          if (r < 0.35) {
            b.hopFrom = b.x;
            b.hopTo = G.clamp(b.x + (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 16), b.home - 50, b.home + 50);
            b.face = b.hopTo > b.x ? 1 : -1;
            b.hop = 1;
          } else if (r < 0.55) b.face *= -1;
          else if (r < 0.8) b.peck = 1;
          else b.look = Math.random() * 0.6 - 0.3;
          b.t = 0.5 + Math.random() * 1.6;
          if (Math.random() < 0.2 && G.Audio) G.Audio.chirp((b.x / L.W) * 2 - 1, 0.5);
        }
      } else if (b.state === 'fly') {
        b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 40 * dt;
        b.flap += dt * 22;
        if (b.y < L.top - 60 || b.x > L.W + 60) { b.state = 'away'; }
      } else if (b.state === 'away') {
        b.away -= dt;
        if (S.phase === 'after' || S.phase === 'finale') b.away = Math.min(b.away, 1.5);
        if (b.away <= 0) {
          b.state = 'return';
          b.x = b.home + 260; b.y = L.top - 40; b.face = -1;
        }
      } else if (b.state === 'return') {
        const dx = b.home - b.x, dy = 530 - b.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        b.flap += dt * 20;
        if (d < 6) { b.state = 'perch'; b.x = b.home; b.y = 530; b.t = 0.8; if (G.Audio) G.Audio.chirp((b.x / L.W) * 2 - 1, 0.7); }
        else {
          const sp = Math.min(260, d * 3 + 40);
          b.x += (dx / d) * sp * dt; b.y += (dy / d) * sp * dt;
          b.face = dx >= 0 ? 1 : -1;
        }
      }
    }
  }

  function drawBird(x, b, t) {
    if (b.state === 'away') return;
    const flying = b.state === 'fly' || b.state === 'return';
    const hopY = b.hop > 0 ? -Math.sin(b.hop * Math.PI) * 9 : 0;
    x.save();
    x.translate(b.x, b.y + hopY);
    x.scale(b.face * 1.05, 1.05);
    // 体
    const breathe = 1 + Math.sin(t * 5 + b.home) * 0.02;
    const bg = x.createLinearGradient(0, -22, 0, 2);
    bg.addColorStop(0, '#8a6242'); bg.addColorStop(0.55, '#a98563'); bg.addColorStop(1, '#ddd3c4');
    // 尾
    x.fillStyle = '#5b4030';
    x.beginPath();
    x.moveTo(-10, -9); x.lineTo(-25, flying ? -10 : -1); x.lineTo(-23, flying ? -5 : 3); x.lineTo(-8, -4); x.closePath(); x.fill();
    x.fillStyle = bg;
    x.beginPath();
    x.ellipse(-1, -11, 13 * breathe, 9.5 * breathe, -0.15, 0, Math.PI * 2);
    x.fill();
    // 腹
    x.fillStyle = 'rgba(236,230,220,0.9)';
    x.beginPath(); x.ellipse(2, -6, 9, 5, -0.1, 0, Math.PI * 2); x.fill();
    // 翼
    if (flying) {
      const f = Math.sin(b.flap);
      x.fillStyle = '#6e4d34';
      x.beginPath();
      x.moveTo(-4, -14);
      x.quadraticCurveTo(-8, -14 - 22 * f, -18, -16 - 24 * f);
      x.quadraticCurveTo(-6, -10 - 8 * f, 4, -11);
      x.closePath(); x.fill();
    } else {
      x.fillStyle = '#76533a';
      x.beginPath(); x.ellipse(-4, -12, 10, 6, -0.25, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#3e2a1c'; x.lineWidth = 1.1;
      for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(-11 + k * 4, -15 + k); x.lineTo(-6 + k * 4, -9 + k); x.stroke(); }
      x.fillStyle = '#efe7da';
      x.fillRect(-9, -13, 6, 1.4);
    }
    // 頭
    const hy = -20 + (b.peck > 0 ? Math.sin(b.peck * Math.PI) * 9 : 0);
    const hx = 9 + (b.peck > 0 ? Math.sin(b.peck * Math.PI) * 3 : 0);
    x.save();
    x.translate(hx, hy);
    x.rotate(b.look + (b.peck > 0 ? Math.sin(b.peck * Math.PI) * 0.6 : 0));
    x.fillStyle = '#efe9df';
    x.beginPath(); x.arc(0, 0, 7.5, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#7a4a2c';
    x.beginPath(); x.arc(-1, -1.5, 7.4, Math.PI * 0.95, Math.PI * 2.08); x.fill();
    x.fillStyle = '#222';
    x.beginPath(); x.ellipse(-0.5, 3, 2.3, 1.8, 0, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.moveTo(2, 4.5); x.lineTo(6, 6.5); x.lineTo(2, 8); x.closePath(); x.fill();
    x.fillStyle = '#111';
    x.beginPath(); x.arc(3.5, -0.5, 1.5, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#fff';
    x.beginPath(); x.arc(3.9, -1, 0.5, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#3a3330';
    x.beginPath(); x.moveTo(6.5, -0.5); x.lineTo(11, 1.2); x.lineTo(6.5, 2.6); x.closePath(); x.fill();
    x.restore();
    // 脚
    if (!flying) {
      x.strokeStyle = '#a07a62'; x.lineWidth = 1.3;
      x.beginPath(); x.moveTo(-1, -3); x.lineTo(-2, 1); x.moveTo(3, -3); x.lineTo(3, 1); x.stroke();
    }
    x.restore();
  }

  // ---------- 水たまり ----------
  const sp = { x: 0, y: 0 };
  function drawLaundryShadows(x, items, S) {
    if (S.shadowA < 0.01) return;
    const C = G.Cloth;
    for (const it of items) {
      let mnx = 1e9, mxx = -1e9, sy = 0, n = 0;
      for (let i = 0; i < it.nodes.length; i += 2) {
        const g = it.nodes[i];
        const h = Math.max(0, L.floorY - C.Y[g]);
        const xs = C.X[g] + h * L.shX;
        const zs = C.Z[g] + h * L.shZ;
        const yy = L.floorY + 28 + zs * 0.62;
        const xx = G.proj.cx + (xs - G.proj.cx) * (1 + zs / 2400);
        if (xx < mnx) mnx = xx; if (xx > mxx) mxx = xx;
        sy += yy; n++;
      }
      if (!n) continue;
      sy /= n;
      const cx = (mnx + mxx) / 2, rx = Math.max(10, (mxx - mnx) / 2) * 1.1, ry = 16 + it.h * 0.06;
      x.save();
      x.translate(cx, sy);
      x.scale(rx / ry, 1);
      const g = x.createRadialGradient(0, 0, 1, 0, 0, ry);
      g.addColorStop(0, `rgba(40,50,75,${S.shadowA})`);
      g.addColorStop(0.55, `rgba(40,50,75,${S.shadowA * 0.7})`);
      g.addColorStop(1, 'rgba(40,50,75,0)');
      x.fillStyle = g;
      x.beginPath(); x.arc(0, 0, ry, 0, Math.PI * 2); x.fill();
      x.restore();
    }
  }

  function drawPuddles(x, items, S) {
    for (const it of items) {
      const p = it.puddle;
      if (p < 0.02) continue;
      const cx = it.restCx, cy = L.floorY + 34 + it.depth * 0.5;
      const rx = 14 + 60 * p, ry = rx * 0.2;
      x.save();
      x.globalAlpha = Math.min(1, p * 2);
      const g = x.createRadialGradient(cx, cy, 1, cx, cy, rx);
      g.addColorStop(0, 'rgba(70,82,92,0.42)'); g.addColorStop(0.8, 'rgba(70,82,92,0.32)'); g.addColorStop(1, 'rgba(70,82,92,0)');
      x.fillStyle = g;
      x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.fill();
      x.strokeStyle = `rgba(230,240,250,${0.25 + 0.3 * S.sun})`;
      x.lineWidth = 1.2;
      x.beginPath(); x.ellipse(cx - rx * 0.15, cy - ry * 0.2, rx * 0.55, ry * 0.4, 0, Math.PI * 1.1, Math.PI * 1.75); x.stroke();
      x.restore();
    }
  }

  // ---------- 空 ----------
  function drawSky(x, S, t) {
    const sun = S.sun;
    const top = L.top - 2, hz = 560;
    const g = x.createLinearGradient(0, top, 0, hz);
    g.addColorStop(0, G.rgb(G.mixc([132, 144, 160], [58, 132, 214], sun)));
    g.addColorStop(0.55, G.rgb(G.mixc([170, 180, 192], [124, 182, 236], sun)));
    g.addColorStop(1, G.rgb(G.mixc([204, 210, 216], [214, 234, 246], sun)));
    x.fillStyle = g;
    x.fillRect(0, top, L.W, hz - top + 200);

    const sx = L.sunX, sy = L.sunY;
    // 太陽
    const reveal = S.sunReveal;
    if (reveal > 0.01) {
      x.save();
      x.globalAlpha = reveal;
      const gl = x.createRadialGradient(sx, sy, 10, sx, sy, 420);
      gl.addColorStop(0, 'rgba(255,252,235,0.95)');
      gl.addColorStop(0.12, 'rgba(255,246,210,0.55)');
      gl.addColorStop(0.4, 'rgba(255,240,200,0.15)');
      gl.addColorStop(1, 'rgba(255,240,200,0)');
      x.fillStyle = gl;
      x.fillRect(sx - 420, sy - 420, 840, 840);
      // 光の筋
      x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + t * 0.02;
        const len = 300 + 120 * Math.sin(i * 2.1 + t * 0.4);
        x.fillStyle = 'rgba(255,248,220,0.022)';
        x.beginPath();
        x.moveTo(sx, sy);
        x.lineTo(sx + Math.cos(a - 0.09) * len, sy + Math.sin(a - 0.09) * len);
        x.lineTo(sx + Math.cos(a + 0.09) * len, sy + Math.sin(a + 0.09) * len);
        x.closePath(); x.fill();
      }
      x.globalCompositeOperation = 'source-over';
      x.fillStyle = '#fffdf2';
      x.beginPath(); x.arc(sx, sy, 34, 0, Math.PI * 2); x.fill();
      x.restore();
    }
    // 雲
    for (const c of clouds) {
      const span = L.W + c.c.w + 200;
      c.x = ((c.fx * L.W + t * c.speed) % span + span) % span - c.c.w - 100;
      drawCloudSprite(x, c.c, c.x, c.y, sun, 1);
    }
    // 太陽を隠す厚い雲
    if (bank.a > 0.01) {
      const bx = sx - bank.c.w * 0.5 + bank.x + Math.sin(t * 0.1) * 12;
      const by = sy - bank.c.h * 0.55 + bank.y;
      drawCloudSprite(x, bank.c, bx, by, sun * 0.6, bank.a);
      if (sun < 0.9) {
        // 雲の向こうにある太陽の気配
        x.save();
        x.globalAlpha = (1 - reveal) * 0.5;
        const sg = x.createRadialGradient(sx, sy, 5, sx, sy, 160);
        sg.addColorStop(0, 'rgba(255,255,250,0.55)'); sg.addColorStop(1, 'rgba(255,255,250,0)');
        x.fillStyle = sg;
        x.fillRect(sx - 160, sy - 160, 320, 320);
        x.restore();
      }
    }
  }

  function drawCloudSprite(x, c, px, py, sun, a) {
    x.save();
    if (sun < 0.999) { x.globalAlpha = a; x.drawImage(c.dull, px, py, c.w, c.h); }
    if (sun > 0.001) { x.globalAlpha = a * sun; x.drawImage(c.lit, px, py, c.w, c.h); }
    x.restore();
  }

  // ---------- 全体の描画 ----------
  function drawBG(x, S, t, items) {
    drawSky(x, S, t);
    x.drawImage(cityCache.c, 0, cityCache.y0, L.W, cityCache.c.height / cacheK);
    x.drawImage(sideCache, 0, L.top - 10, L.W, sideCache.height / cacheK);
    x.drawImage(frontCache.c, 0, frontCache.y0, L.W, frontCache.h);
    drawPlanter(x, t);
    drawPuddles(x, items, S);
    drawLaundryShadows(x, items, S);
    for (const b of birds) if (b.state === 'perch') drawBird(x, b, t);
    // 物干し竿の影
    if (S.shadowA > 0.01) {
      const h = L.floorY - L.poleY;
      const zs = h * L.shZ;
      const sy = L.floorY + 28 + zs * 0.62;
      x.save();
      x.globalAlpha = S.shadowA;
      x.strokeStyle = 'rgb(33,41,61)';
      x.lineWidth = 9;
      x.beginPath();
      const k = 1 + zs / 2400;
      x.moveTo(G.proj.cx + (L.poleX0 + h * L.shX - G.proj.cx) * k, sy);
      x.lineTo(G.proj.cx + (L.poleX1 + h * L.shX - G.proj.cx) * k, sy);
      x.stroke();
      x.restore();
    }
    grade(x, S, false);
  }

  function drawFlyingBirds(x, t) {
    for (const b of birds) if (b.state === 'fly' || b.state === 'return') drawBird(x, b, t);
  }

  // 天気に合わせた色調
  function grade(x, S, atop) {
    const o = 1 - S.sun;
    x.save();
    x.setTransform(1, 0, 0, 1, 0, 0);
    const w = x.canvas.width, h = x.canvas.height;
    if (o > 0.01) {
      x.globalCompositeOperation = atop ? 'source-atop' : 'multiply';
      x.fillStyle = atop ? `rgba(60,72,92,${0.12 * o})` : `rgba(186,195,212,${0.8 * o})`;
      x.fillRect(0, 0, w, h);
      if (!atop) {
        x.globalCompositeOperation = 'saturation';
        x.fillStyle = `rgba(128,128,128,${0.3 * o})`;
        x.fillRect(0, 0, w, h);
      }
    }
    if (S.sun > 0.01) {
      x.globalCompositeOperation = atop ? 'source-atop' : 'soft-light';
      x.fillStyle = `rgba(255,226,170,${(atop ? 0.06 : 0.22) * S.sun})`;
      x.fillRect(0, 0, w, h);
    }
    x.restore();
  }

  // ---------- 物干し竿（前景） ----------
  function drawPole(x) {
    const y = L.poleY, x0 = L.poleX0, x1 = L.poleX1;
    // 吊り下げ金具
    for (const hx of [x0 + 26, x1 - 26]) {
      const g = x.createLinearGradient(hx - 4, 0, hx + 4, 0);
      g.addColorStop(0, '#9aa0a6'); g.addColorStop(0.4, '#eef1f3'); g.addColorStop(1, '#7d838a');
      x.fillStyle = g;
      x.fillRect(hx - 4, L.top - 10, 8, y - L.top + 4);
      x.strokeStyle = '#8b9197'; x.lineWidth = 5;
      x.beginPath(); x.arc(hx, y, 13, Math.PI * 0.05, Math.PI * 0.95); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,0.6)'; x.lineWidth = 1.4;
      x.beginPath(); x.arc(hx, y, 12, Math.PI * 0.15, Math.PI * 0.6); x.stroke();
    }
    const g = x.createLinearGradient(0, y - 8, 0, y + 8);
    g.addColorStop(0, '#80878e'); g.addColorStop(0.3, '#f6f8fa'); g.addColorStop(0.5, '#c8cdd2'); g.addColorStop(1, '#6b7279');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(x0, y - 8); x.lineTo(x1, y - 8); x.quadraticCurveTo(x1 + 5, y, x1, y + 8); x.lineTo(x0, y + 8); x.quadraticCurveTo(x0 - 5, y, x0, y - 8);
    x.fill();
    x.fillStyle = '#5c6268';
    x.beginPath(); x.ellipse(x0, y, 3, 8, 0, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.ellipse(x1, y, 3, 8, 0, 0, Math.PI * 2); x.fill();
  }

  G.Scene = {
    init() { initClouds(); },
    layout(Lay, k) { L = Lay; buildCaches(Lay, k); initFlowers(); initBirds(); },
    update(dt, t, S) { updateFlowers(dt, t); updateBirds(dt, t, S); },
    drawBG, drawPole, drawFlyingBirds, grade,
    birds, bank,
    get bankObj() { return bank; },
  };
})();
