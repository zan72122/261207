'use strict';
// ---- 舞台：秋の晴れた日の畑（空・山・林・納屋・畝・草地） ----
const WORLD = {
  W: 1600,
  FIELD_TOP: 432,
  LINE_Y: 660,       // 動物の列が立つ畝
  FIELD_BOTTOM: 770, // ここより手前は草地（待っている動物の場所）
};

const Scene = (() => {
  const S = {
    bg: null, clouds: [], shadows: [], tufts: [], flowers: [], butterflies: [],
    swallow: null, geese: [], dustSprites: {}, ps: 1, harvest: [],
  };

  function windAt(t, x) {
    return noise1(t * 0.23 + x * 0.0017, 3) * 0.65 + Math.sin(t * 1.25 + x * 0.011) * 0.22;
  }
  S.windAt = windAt;

  // ---------- 背景（静止画として一度だけ描く） ----------
  function drawMountains(g, x0, x1) {
    // 遠くの山（青くかすむ）
    let gr = g.createLinearGradient(0, 330, 0, 445);
    gr.addColorStop(0, '#8ea6c4'); gr.addColorStop(1, '#bfd0e0');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0, 450);
    for (let x = x0; x <= x1 + 20; x += 12) {
      const y = 370 + noise1(x * 0.0035, 1) * 30 + noise1(x * 0.012, 2) * 9 + noise1(x * 0.05, 7) * 2;
      g.lineTo(x, y);
    }
    g.lineTo(x1 + 20, 450); g.closePath(); g.fill();
    // 少し近い山（緑がかる）
    gr = g.createLinearGradient(0, 380, 0, 450);
    gr.addColorStop(0, '#7f9c8a'); gr.addColorStop(1, '#a4b9a9');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0, 450);
    for (let x = x0; x <= x1 + 20; x += 10) {
      const y = 402 + noise1(x * 0.006 + 40, 3) * 15 + noise1(x * 0.025, 4) * 4;
      g.lineTo(x, y);
    }
    g.lineTo(x1 + 20, 450); g.closePath(); g.fill();
  }

  function drawTreeLine(g, x0, x1, R) {
    // 林：丸い広葉樹と、とがった杉
    for (let pass = 0; pass < 2; pass++) {
      for (let x = x0 - 20; x < x1 + 30; x += pass ? 9 : 13) {
        const base = 430 + noise1(x * 0.01, 9) * 3 + pass * 4;
        if (R() < 0.22 && pass === 0) {
          const h = 26 + R() * 22;
          g.fillStyle = pass ? '#2c4c30' : '#34573a';
          g.beginPath(); g.moveTo(x - 7, base); g.lineTo(x, base - h); g.lineTo(x + 7, base); g.closePath(); g.fill();
          g.fillStyle = 'rgba(120,160,110,0.25)';
          g.beginPath(); g.moveTo(x - 1, base - h * 0.9); g.lineTo(x - 5, base - h * 0.3); g.lineTo(x - 1, base - h * 0.35); g.fill();
        } else {
          const r = (pass ? 7 : 9) + R() * 9;
          const y = base - r * 0.8 - R() * 8;
          const gg = g.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r);
          const autumn = R();
          const c0 = autumn < 0.12 ? '#b98a3e' : autumn < 0.2 ? '#a0603a' : (pass ? '#5f8a52' : '#6d9558');
          const c1 = autumn < 0.12 ? '#7d5a2a' : autumn < 0.2 ? '#6a3a26' : (pass ? '#2f5232' : '#3a603a');
          gg.addColorStop(0, c0); gg.addColorStop(1, c1);
          g.fillStyle = gg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
        }
      }
    }
    // 林の根元の影
    const sh = g.createLinearGradient(0, 424, 0, 440);
    sh.addColorStop(0, 'rgba(30,50,30,0)'); sh.addColorStop(1, 'rgba(30,50,30,0.45)');
    g.fillStyle = sh; g.fillRect(x0 - 30, 424, x1 - x0 + 60, 16);
  }

  function drawShed(g, cx, base) {
    // 納屋（木の壁とトタン屋根）
    const w = 96, h = 50;
    g.fillStyle = 'rgba(40,30,20,0.25)'; ellipsePath(g, cx + 8, base + 2, w * 0.62, 5); g.fill();
    const wall = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    wall.addColorStop(0, '#7b5a3c'); wall.addColorStop(1, '#4f3826');
    g.fillStyle = wall; g.fillRect(cx - w / 2, base - h, w, h);
    g.strokeStyle = 'rgba(30,20,10,0.35)'; g.lineWidth = 1;
    for (let x = cx - w / 2 + 6; x < cx + w / 2; x += 6) { g.beginPath(); g.moveTo(x, base - h); g.lineTo(x, base); g.stroke(); }
    // 戸口
    g.fillStyle = '#2a1d14'; g.fillRect(cx - 14, base - 34, 26, 34);
    g.fillStyle = '#6c4d33'; g.fillRect(cx - 14, base - 34, 9, 34);
    // 窓
    g.fillStyle = '#3a4a55'; g.fillRect(cx + 24, base - 38, 14, 10);
    g.strokeStyle = '#d9c9a8'; g.lineWidth = 1.2; g.strokeRect(cx + 24, base - 38, 14, 10);
    // 屋根
    const roof = g.createLinearGradient(0, base - h - 22, 0, base - h + 4);
    roof.addColorStop(0, '#a0533a'); roof.addColorStop(1, '#6e3322');
    g.fillStyle = roof; g.beginPath();
    g.moveTo(cx - w / 2 - 8, base - h + 3); g.lineTo(cx - w / 2 + 6, base - h - 22);
    g.lineTo(cx + w / 2 - 6, base - h - 22); g.lineTo(cx + w / 2 + 8, base - h + 3); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,220,190,0.25)'; g.lineWidth = 1;
    for (let x = cx - w / 2 - 2; x < cx + w / 2 + 6; x += 5) {
      g.beginPath(); g.moveTo(x + 6, base - h - 21); g.lineTo(x, base - h + 2); g.stroke();
    }
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(cx - w / 2, base - h + 3, w, 3);
  }

  function drawPersimmon(g, cx, base, R) {
    // 柿の木（実がなっている）
    g.strokeStyle = '#4b3526'; g.lineCap = 'round';
    g.lineWidth = 6; g.beginPath(); g.moveTo(cx, base); g.quadraticCurveTo(cx - 3, base - 30, cx + 2, base - 52); g.stroke();
    g.lineWidth = 3;
    [[-22, -70], [20, -74], [2, -86], [-30, -56], [28, -58]].forEach(([dx, dy]) => {
      g.beginPath(); g.moveTo(cx + 1, base - 46); g.quadraticCurveTo(cx + dx * 0.4, base + dy * 0.8, cx + dx, base + dy); g.stroke();
    });
    for (let i = 0; i < 26; i++) {
      const a = R() * TAU, d = R() * 38;
      const x = cx + Math.cos(a) * d * 1.1, y = base - 70 + Math.sin(a) * d * 0.6;
      const r = 9 + R() * 8;
      const gg = g.createRadialGradient(x - r * 0.4, y - r * 0.4, 1, x, y, r);
      gg.addColorStop(0, R() < 0.5 ? '#8aa35a' : '#a59a4c'); gg.addColorStop(1, '#4d5f2c');
      g.fillStyle = gg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
    for (let i = 0; i < 14; i++) {
      const a = R() * TAU, d = R() * 36;
      const x = cx + Math.cos(a) * d * 1.1, y = base - 70 + Math.sin(a) * d * 0.6;
      const gg = g.createRadialGradient(x - 1.2, y - 1.2, 0.3, x, y, 3.6);
      gg.addColorStop(0, '#ffb259'); gg.addColorStop(1, '#d4561a');
      g.fillStyle = gg; g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill();
    }
  }

  function drawPoles(g, x0, x1) {
    // 電柱と電線
    const poles = [540, 1520].concat(x0 < 0 ? [-440] : []).concat(x1 > 2000 ? [2500] : []);
    const tops = [];
    poles.forEach(px => {
      const base = 440, h = 118;
      const gr = g.createLinearGradient(px - 3, 0, px + 3, 0);
      gr.addColorStop(0, '#8d8a84'); gr.addColorStop(1, '#5c5a55');
      g.fillStyle = gr; g.fillRect(px - 2.6, base - h, 5.2, h);
      g.fillStyle = '#4a4844'; g.fillRect(px - 16, base - h + 8, 32, 3);
      tops.push([px, base - h + 9]);
    });
    tops.sort((a, b) => a[0] - b[0]);
    g.strokeStyle = 'rgba(40,40,45,0.55)'; g.lineWidth = 0.9;
    for (let k = -1; k <= 1; k += 2) {
      for (let i = -1; i < tops.length; i++) {
        const a = i < 0 ? [x0 - 50, tops[0][1] + 20] : tops[i];
        const b = i + 1 < tops.length ? tops[i + 1] : [x1 + 50, tops[tops.length - 1][1] + 20];
        g.beginPath(); g.moveTo(a[0] + k * 13, a[1]);
        g.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 22, b[0] + k * 13, b[1]); g.stroke();
      }
    }
  }

  const RIDGES = 13;
  function ridgeY(k) { return WORLD.FIELD_TOP + 4 + (WORLD.FIELD_BOTTOM - WORLD.FIELD_TOP - 6) * Math.pow(k / RIDGES, 1.55); }

  function drawField(g, x0, x1, R) {
    const top = WORLD.FIELD_TOP, bot = WORLD.FIELD_BOTTOM + 10;
    const gr = g.createLinearGradient(0, top, 0, bot);
    gr.addColorStop(0, '#a88a6c'); gr.addColorStop(0.35, '#8f6a4b'); gr.addColorStop(1, '#6d4a31');
    g.fillStyle = gr; g.fillRect(x0 - 10, top, x1 - x0 + 20, bot - top);
    // 畝（手前ほど太く）
    for (let k = 0; k <= RIDGES; k++) {
      const y = ridgeY(k), y2 = ridgeY(k + 1);
      const h = y2 - y;
      const persp = Math.pow(k / RIDGES, 1.55);
      // 溝の影
      g.fillStyle = `rgba(50,30,18,${0.18 + persp * 0.18})`;
      g.beginPath(); g.moveTo(x0 - 10, y + h * 0.62);
      for (let x = x0 - 10; x <= x1 + 10; x += 16) g.lineTo(x, y + h * 0.62 + noise1(x * 0.02, k) * h * 0.05);
      g.lineTo(x1 + 10, y + h); g.lineTo(x0 - 10, y + h); g.closePath(); g.fill();
      // 畝の上（日が当たる）
      const hl = g.createLinearGradient(0, y, 0, y + h * 0.6);
      hl.addColorStop(0, `rgba(196,160,122,${0.32 + persp * 0.2})`); hl.addColorStop(1, 'rgba(196,160,122,0)');
      g.fillStyle = hl;
      g.beginPath(); g.moveTo(x0 - 10, y + h * 0.6);
      for (let x = x0 - 10; x <= x1 + 10; x += 16) g.lineTo(x, y + noise1(x * 0.015, k + 30) * h * 0.06);
      g.lineTo(x1 + 10, y + h * 0.6); g.closePath(); g.fill();
    }
    // 土のつぶつぶ
    const N = Math.floor((x1 - x0) * 4.2);
    for (let i = 0; i < N; i++) {
      const y = top + Math.pow(R(), 0.8) * (bot - top);
      const x = x0 + R() * (x1 - x0);
      const p = (y - top) / (bot - top);
      const s = 0.5 + p * 2.2 * R();
      const c = R();
      g.fillStyle = c < 0.45 ? `rgba(60,38,22,${0.25 + R() * 0.3})` : c < 0.85 ? `rgba(190,155,118,${0.2 + R() * 0.3})` : `rgba(120,110,100,${0.4})`;
      g.beginPath(); g.ellipse(x, y, s, s * 0.7, 0, 0, TAU); g.fill();
    }
    // 小石とわら
    for (let i = 0; i < (x1 - x0) * 0.08; i++) {
      const y = top + 80 + R() * (bot - top - 80), x = x0 + R() * (x1 - x0);
      const p = (y - top) / (bot - top), s = 1.5 + p * 4 * R();
      const gg = g.createRadialGradient(x - s * 0.4, y - s * 0.4, 0.2, x, y, s);
      gg.addColorStop(0, '#c9bfb2'); gg.addColorStop(1, '#6f655a');
      g.fillStyle = gg; g.beginPath(); g.ellipse(x, y, s, s * 0.65, 0, 0, TAU); g.fill();
    }
    g.strokeStyle = 'rgba(222,200,140,0.55)'; g.lineWidth = 1;
    for (let i = 0; i < (x1 - x0) * 0.05; i++) {
      const y = top + 120 + R() * (bot - top - 120), x = x0 + R() * (x1 - x0), a = R() * Math.PI, l = 5 + R() * 10;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.3); g.stroke();
    }
    // 奥の畝の作物（キャベツ・ねぎ・小さなかぶ）
    for (let k = 1; k <= 7; k++) {
      const y = ridgeY(k) + (ridgeY(k + 1) - ridgeY(k)) * 0.3;
      const persp = 0.16 + Math.pow(k / RIDGES, 1.55) * 1.4;
      const kind = k % 3;
      const step = (kind === 1 ? 22 : 16) * persp + 4;
      for (let x = x0 + R() * step; x < x1; x += step * (0.85 + R() * 0.3)) {
        if (kind === 0) { // キャベツ
          const r = 7 * persp + 2;
          const gg = g.createRadialGradient(x - r * 0.3, y - r * 0.6, 0.5, x, y - r * 0.3, r * 1.1);
          gg.addColorStop(0, '#c8dca0'); gg.addColorStop(0.6, '#7fa865'); gg.addColorStop(1, '#4b7448');
          g.fillStyle = gg; g.beginPath(); g.ellipse(x, y - r * 0.35, r * 1.1, r * 0.8, 0, 0, TAU); g.fill();
        } else if (kind === 1) { // ねぎ
          g.strokeStyle = '#4f8a45'; g.lineWidth = Math.max(0.7, persp * 1.6);
          for (let j = -1; j <= 1; j++) {
            g.beginPath(); g.moveTo(x + j * persp * 2, y); g.quadraticCurveTo(x + j * persp * 4, y - 14 * persp, x + j * persp * 7, y - 22 * persp); g.stroke();
          }
          g.strokeStyle = '#e8eed8'; g.lineWidth = Math.max(0.7, persp * 2.4);
          g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x, y - 6 * persp); g.stroke();
        } else { // 小さなかぶの葉
          g.fillStyle = '#5c9443';
          for (let j = -2; j <= 2; j++) {
            g.beginPath(); g.ellipse(x + j * 2.5 * persp, y - 7 * persp, 2.4 * persp + 0.5, 7 * persp + 1, j * 0.35, 0, TAU); g.fill();
          }
          g.fillStyle = '#efece2'; g.beginPath(); g.ellipse(x, y, 3 * persp + 0.6, 2 * persp + 0.4, 0, 0, TAU); g.fill();
        }
      }
    }
  }

  function drawGrass(g, x0, x1, y1, R) {
    const top = WORLD.FIELD_BOTTOM - 4;
    const gr = g.createLinearGradient(0, top, 0, Math.max(y1, top + 200));
    gr.addColorStop(0, '#86b257'); gr.addColorStop(0.35, '#689a43'); gr.addColorStop(1, '#4b7a31');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - 10, y1 + 10);
    for (let x = x0 - 10; x <= x1 + 10; x += 10) g.lineTo(x, top + noise1(x * 0.02, 50) * 4);
    g.lineTo(x1 + 10, y1 + 10); g.closePath(); g.fill();
    // 土手のかげ
    const sh = g.createLinearGradient(0, top - 6, 0, top + 4);
    sh.addColorStop(0, 'rgba(40,25,10,0)'); sh.addColorStop(1, 'rgba(40,25,10,0.25)');
    g.fillStyle = sh; g.fillRect(x0 - 10, top - 6, x1 - x0 + 20, 10);
    // 草の葉
    const N = Math.floor((x1 - x0) * (y1 - top) * 0.05);
    const greens = ['#5d8f3a', '#77a64c', '#8fbb5f', '#4d7c30', '#a4c873', '#6a9a3f'];
    for (let i = 0; i < N; i++) {
      const x = x0 + R() * (x1 - x0);
      const y = top + Math.pow(R(), 0.9) * (y1 - top + 10);
      const p = clamp((y - top) / 160, 0, 1.4);
      const l = (5 + R() * 9) * (0.7 + p * 0.8);
      const a = -Math.PI / 2 + (R() - 0.5) * 0.9;
      g.strokeStyle = greens[Math.floor(R() * greens.length)];
      g.globalAlpha = 0.5 + R() * 0.5;
      g.lineWidth = 0.8 + p * 0.9;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (R() - 0.5) * 3, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    g.globalAlpha = 1;
    // 土にかかる草のふち
    for (let x = x0; x < x1; x += 2.2) {
      const y = top + 3 + R() * 5, l = 4 + R() * 8, a = -Math.PI / 2 + (R() - 0.5) * 0.8;
      g.strokeStyle = greens[Math.floor(R() * 4)]; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    // クローバー
    for (let i = 0; i < (x1 - x0) * 0.06; i++) {
      const x = x0 + R() * (x1 - x0), y = top + 20 + R() * (y1 - top);
      const s = 2.2 + R() * 1.8;
      for (let j = 0; j < 3; j++) {
        const a = j * TAU / 3 - Math.PI / 2;
        g.fillStyle = j === 0 ? '#4f8a3b' : '#5f9a46';
        g.beginPath(); g.ellipse(x + Math.cos(a) * s, y + Math.sin(a) * s * 0.6, s, s * 0.7, a, 0, TAU); g.fill();
      }
    }
    // しろつめくさの花
    for (let i = 0; i < (x1 - x0) * 0.02; i++) {
      const x = x0 + R() * (x1 - x0), y = top + 25 + R() * (y1 - top);
      const gg = g.createRadialGradient(x - 1, y - 1.5, 0.3, x, y, 4);
      gg.addColorStop(0, '#ffffff'); gg.addColorStop(1, '#e6dccc');
      g.fillStyle = gg; g.beginPath(); g.arc(x, y - 3, 3.6, 0, TAU); g.fill();
    }
  }

  S.build = function (view, ps) {
    S.ps = ps;
    const x0 = Math.floor(view.left - 60), x1 = Math.ceil(view.right + 60);
    const y0 = 300, y1 = Math.ceil(view.bottom + 60);
    const c = makeCanvas((x1 - x0) * ps, (y1 - y0) * ps);
    const g = c.getContext('2d');
    g.setTransform(ps, 0, 0, ps, -x0 * ps, -y0 * ps);
    const R = mulberry32(20261209);
    drawMountains(g, x0, x1);
    drawTreeLine(g, x0, x1, R);
    drawPoles(g, x0, x1);
    drawPersimmon(g, 228, 446, R);
    drawShed(g, 360, 447);
    drawField(g, x0, x1, R);
    drawGrass(g, x0, x1, y1, R);
    S.bg = { canvas: c, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    buildClouds(view, ps);
    buildDust(ps);
    buildFront(view);
    if (!S.butterflies.length) for (let i = 0; i < 3; i++) S.butterflies.push(newButterfly(i));
    if (!S.geese.length) for (let i = 0; i < 7; i++) S.geese.push({ dx: -Math.abs(i - 3) * 0, i });
  };

  // ---------- 雲 ----------
  function cloudSprite(w, h, seed, ps) {
    const R = mulberry32(seed);
    const pad = 30;
    const c = makeCanvas((w + pad * 2) * ps, (h + pad * 2) * ps);
    const g = c.getContext('2d');
    g.setTransform(ps, 0, 0, ps, pad * ps, pad * ps);
    const puffs = [];
    const n = 9 + Math.floor(R() * 6);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const r = h * (0.28 + 0.34 * Math.sin(u * Math.PI)) * (0.75 + R() * 0.4);
      puffs.push([w * (0.08 + u * 0.84) + (R() - 0.5) * 12, h - r * 0.75 - R() * h * 0.12 * Math.sin(u * Math.PI), r]);
    }
    for (let i = 0; i < 5; i++) puffs.push([w * (0.3 + R() * 0.4), h * (0.25 + R() * 0.2), h * (0.25 + R() * 0.15)]);
    // 下の影の色
    puffs.forEach(([x, y, r]) => {
      const gg = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r);
      gg.addColorStop(0, 'rgba(255,255,255,1)'); gg.addColorStop(0.65, 'rgba(246,249,252,1)'); gg.addColorStop(1, 'rgba(214,226,240,1)');
      g.fillStyle = gg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    });
    // 底を平らに、陰をつける
    g.globalCompositeOperation = 'source-atop';
    const sh = g.createLinearGradient(0, h * 0.35, 0, h);
    sh.addColorStop(0, 'rgba(150,170,200,0)'); sh.addColorStop(1, 'rgba(140,160,195,0.55)');
    g.fillStyle = sh; g.fillRect(-pad, -pad, w + pad * 2, h + pad * 2);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000'; g.fillRect(-pad, h - 2, w + pad * 2, pad + 4);
    g.globalCompositeOperation = 'source-over';
    return { c, w: w + pad * 2, h: h + pad * 2, pad };
  }

  function buildClouds(view, ps) {
    const sprites = [];
    for (let i = 0; i < 6; i++) sprites.push(cloudSprite(220 + i * 40, 80 + (i % 3) * 22, 100 + i, ps * 0.6));
    S.cloudSprites = sprites;
    if (S.clouds.length) { S.clouds.forEach(cl => { cl.spr = sprites[cl.si]; }); return; }
    const R = mulberry32(77);
    // 地平線ちかくの雲（ゆっくり流れる）
    for (let i = 0; i < 6; i++) {
      const si = i % sprites.length;
      S.clouds.push({ si, spr: sprites[si], x: -200 + i * 360 + R() * 120, y: 180 + R() * 170, p: 0.35 + R() * 0.3, s: 0.55 + R() * 0.45, vx: 3 + R() * 5, low: true });
    }
    // 空の上の方の雲（かぶが飛んでいくと通りすぎる）
    for (let i = 0; i < 9; i++) {
      const si = (i + 2) % sprites.length;
      S.clouds.push({ si, spr: sprites[si], x: 700 + (R() - 0.5) * 1400, y: -250 - i * 330 - R() * 120, p: 0.92, s: 0.9 + R() * 0.8, vx: 4 + R() * 6, low: false });
    }
  }

  function buildDust(ps) {
    const mk = (r, g, b) => {
      const c = makeCanvas(64, 64); const x = c.getContext('2d');
      const gg = x.createRadialGradient(32, 32, 2, 32, 32, 32);
      gg.addColorStop(0, `rgba(${r},${g},${b},0.9)`); gg.addColorStop(0.45, `rgba(${r},${g},${b},0.45)`); gg.addColorStop(1, `rgba(${r},${g},${b},0)`);
      x.fillStyle = gg; x.fillRect(0, 0, 64, 64); return c;
    };
    S.dustSprites.brown = mk(138, 104, 74);
    S.dustSprites.tan = mk(196, 168, 132);
    S.dustSprites.light = mk(255, 244, 205);
  }

  // ---------- 手前の草と花（風でゆれる） ----------
  function buildFront(view) {
    const R = mulberry32(555);
    S.tufts = [];
    const n = Math.floor((view.right - view.left) / 38);
    for (let i = 0; i < n; i++) {
      const x = view.left + (i + R()) * (view.right - view.left) / n;
      const y = WORLD.FIELD_BOTTOM + 30 + Math.pow(R(), 0.6) * (view.bottom - WORLD.FIELD_BOTTOM - 20);
      const blades = [];
      const m = 5 + Math.floor(R() * 5);
      const sc = 0.8 + (y - WORLD.FIELD_BOTTOM) / 220;
      for (let j = 0; j < m; j++) blades.push({ dx: (R() - 0.5) * 14 * sc, h: (14 + R() * 20) * sc, a: (R() - 0.5) * 0.7, c: pick(['#5f923b', '#78a84c', '#8cba5c', '#4e7f31']), w: 1.4 + R() * 1.4 });
      S.tufts.push({ x, y, blades });
    }
    S.flowers = [];
    const fn = Math.max(5, Math.floor((view.right - view.left) / 220));
    for (let i = 0; i < fn; i++) {
      const x = view.left + 60 + R() * (view.right - view.left - 120);
      const y = WORLD.FIELD_BOTTOM + 40 + R() * (view.bottom - WORLD.FIELD_BOTTOM - 50);
      S.flowers.push({ x, y, h: 26 + R() * 18, puff: R() < 0.3, ph: R() * TAU });
    }
    S.tufts.sort((a, b) => a.y - b.y);
  }

  S.drawTuft = function (ctx, tf, t) {
    const w = windAt(t, tf.x);
    ctx.lineCap = 'round';
    for (const b of tf.blades) {
      const a = b.a + w * 0.35;
      const tx = tf.x + b.dx + Math.sin(a) * b.h, ty = tf.y - Math.cos(a) * b.h;
      ctx.strokeStyle = b.c; ctx.lineWidth = b.w;
      ctx.beginPath(); ctx.moveTo(tf.x + b.dx * 0.4, tf.y + 2);
      ctx.quadraticCurveTo(tf.x + b.dx * 0.8, tf.y - b.h * 0.5, tx, ty); ctx.stroke();
    }
  };
  S.drawFlower = function (ctx, f, t) {
    const w = windAt(t, f.x) * 0.25 + Math.sin(t * 2 + f.ph) * 0.04;
    const tx = f.x + Math.sin(w) * f.h, ty = f.y - Math.cos(w) * f.h;
    f.topX = tx; f.topY = ty;
    ctx.fillStyle = '#4f8435';
    for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.ellipse(f.x + j * 7, f.y - 2, 9, 2.6, j * 0.25, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#6d9a44'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.quadraticCurveTo(f.x + Math.sin(w) * f.h * 0.3, f.y - f.h * 0.6, tx, ty); ctx.stroke();
    if (f.puff) { // わたげ
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(tx, ty, 9, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.7;
      for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + Math.cos(a) * 9.5, ty + Math.sin(a) * 9.5); ctx.stroke(); }
      ctx.fillStyle = '#b3a37a'; ctx.beginPath(); ctx.arc(tx, ty, 1.8, 0, TAU); ctx.fill();
    } else { // たんぽぽ
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * TAU;
        ctx.fillStyle = k % 2 ? '#f6c21c' : '#ffd436';
        ctx.beginPath(); ctx.ellipse(tx + Math.cos(a) * 5, ty + Math.sin(a) * 3.4, 4.2, 1.6, a, 0, TAU); ctx.fill();
      }
      const gg = ctx.createRadialGradient(tx - 1, ty - 1, 0.3, tx, ty, 4);
      gg.addColorStop(0, '#ffe680'); gg.addColorStop(1, '#e8a90c');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(tx, ty, 4, 2.8, 0, 0, TAU); ctx.fill();
    }
  };

  // ---------- 空 ----------
  function buildSprites() {
    // 空のグラデーション（細長い1枚）
    const sky = makeCanvas(4, 512); const sg = sky.getContext('2d');
    const gr = sg.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#1d4fa8'); gr.addColorStop(0.45, '#3570c9'); gr.addColorStop(0.8, '#6aa6e3');
    gr.addColorStop(0.93, '#a7cdee'); gr.addColorStop(1, '#dbecf6');
    sg.fillStyle = gr; sg.fillRect(0, 0, 4, 512);
    S.skyStrip = sky;
    // 太陽の光
    const sun = makeCanvas(256, 256); const g2 = sun.getContext('2d');
    let g = g2.createRadialGradient(128, 128, 4, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,250,225,0.75)'); g.addColorStop(0.25, 'rgba(255,244,205,0.3)'); g.addColorStop(1, 'rgba(255,240,200,0)');
    g2.fillStyle = g; g2.fillRect(0, 0, 256, 256);
    g = g2.createRadialGradient(128, 128, 0, 128, 128, 15);
    g.addColorStop(0, 'rgba(255,255,250,1)'); g.addColorStop(0.6, 'rgba(255,252,232,1)'); g.addColorStop(1, 'rgba(255,248,220,0)');
    g2.fillStyle = g; g2.beginPath(); g2.arc(128, 128, 15, 0, TAU); g2.fill();
    S.sunSprite = sun;
    // 雲の影
    const sh = makeCanvas(128, 128); const g3 = sh.getContext('2d');
    g = g3.createRadialGradient(64, 64, 12, 64, 64, 64);
    g.addColorStop(0, 'rgba(25,35,60,0.16)'); g.addColorStop(1, 'rgba(25,35,60,0)');
    g3.fillStyle = g; g3.fillRect(0, 0, 128, 128);
    S.shadowSprite = sh;
  }
  S.buildOverlay = function (cw, ch) {
    // 画面全体の光（左上からの暖かい日ざし＋まわりを少し暗く）を小さく描いて引きのばす
    const k = 0.25;
    const c = makeCanvas(cw * k, ch * k); const g = c.getContext('2d');
    const W = c.width, H = c.height;
    let gr = g.createRadialGradient(W * 0.08, H * 0.02, 0, W * 0.08, H * 0.02, Math.max(W, H) * 0.9);
    gr.addColorStop(0, 'rgba(255,236,190,0.18)'); gr.addColorStop(1, 'rgba(255,236,190,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    gr = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.45, W / 2, H * 0.5, Math.max(W, H) * 0.8);
    gr.addColorStop(0, 'rgba(20,20,40,0)'); gr.addColorStop(1, 'rgba(20,20,40,0.2)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    S.overlay = c;
  };

  S.drawSky = function (ctx, view, cam, t) {
    if (!S.skyStrip) buildSprites();
    const L = view.left + cam.x - 80, T = view.top + cam.y - 80;
    const W = view.w + 160;
    if (T < -3600) { ctx.fillStyle = '#1d4fa8'; ctx.fillRect(L, T, W, -3600 - T + 2); }
    ctx.drawImage(S.skyStrip, 0, 0, 4, 512, L, -3600, W, 4045);
    // 太陽（ほとんど動かない）
    const sx = view.left + 190 + cam.x * 0.95, sy = Math.max(view.top + 70, 150) + cam.y * 0.9;
    const r = 340 * (1 + Math.sin(t * 0.6) * 0.03);
    ctx.drawImage(S.sunSprite, sx - r, sy - r, r * 2, r * 2);
    // 雲
    for (const cl of S.clouds) {
      const x = cl.x + cam.x * (1 - cl.p), y = cl.y + cam.y * (1 - cl.p);
      const w = cl.spr.w * cl.s, h = cl.spr.h * cl.s;
      if (x + w < view.left + cam.x - 50 || x > view.right + cam.x + 50) continue;
      if (y + h < view.top + cam.y - 50 || y > view.bottom + cam.y + 50) continue;
      ctx.drawImage(cl.spr.c, x, y, w, h);
    }
    // 雁の群れ（高いところ）
    const gx = 1500 - ((t * 22) % 2600), gy = -1150 + Math.sin(t * 0.2) * 30;
    if (cam.y < -400) {
      ctx.fillStyle = '#2d3442';
      for (let i = 0; i < 7; i++) {
        const k = i - 3;
        const bx = gx + Math.abs(k) * 34, by = gy + k * 20;
        const fl = Math.sin(t * 5 + i * 0.7) * 7;
        ctx.beginPath(); ctx.moveTo(bx - 12, by + fl); ctx.quadraticCurveTo(bx - 5, by - 2, bx, by);
        ctx.quadraticCurveTo(bx + 5, by - 2, bx + 12, by + fl); ctx.quadraticCurveTo(bx, by + 3, bx - 12, by + fl); ctx.fill();
        ctx.beginPath(); ctx.ellipse(bx - 2, by + 1, 6, 1.8, 0, 0, TAU); ctx.fill();
      }
    }
  };

  S.drawBG = function (ctx) {
    const b = S.bg; if (!b) return;
    ctx.drawImage(b.canvas, b.x, b.y, b.w, b.h);
  };

  // 収穫したかぶ（奥の畝のはしに並ぶ）
  S.drawHarvest = function (ctx, list) {
    list.forEach((col, i) => {
      const x = 470 + i * 26 + (i % 2) * 4, y = 470 + (i % 2) * 5;
      Turnip.drawMini(ctx, x, y, 0.16, col);
    });
  };

  // ---------- 雲の影（畑の上を流れる） ----------
  S.drawCloudShadows = function (ctx, view, t) {
    if (!S.shadowSprite) return;
    ctx.save();
    ctx.beginPath(); ctx.rect(view.left - 50, WORLD.FIELD_TOP + 4, view.w + 100, view.bottom - WORLD.FIELD_TOP + 60); ctx.clip();
    for (let i = 0; i < 2; i++) {
      const span = view.w + 1400;
      const x = view.left - 700 + ((t * (9 + i * 4) + i * 900) % span);
      const y = 560 + i * 200;
      const rx = 420 + i * 120, ry = 70 + i * 26;
      ctx.drawImage(S.shadowSprite, x - rx, y - ry, rx * 2, ry * 2);
    }
    ctx.restore();
  };

  // ---------- ちょうちょ（モンシロチョウ） ----------
  function newButterfly(i) {
    return { x: 300 + i * 420, y: 600 + i * 50, vx: 0, vy: 0, tx: 600, ty: 600, ph: Math.random() * TAU, rest: 0, timer: 0, seed: Math.random() * 100 };
  }
  S.updateButterflies = function (dt, t, view, perches, scare) {
    for (const b of S.butterflies) {
      b.timer -= dt;
      if (scare > 0.4 && b.rest > 0) { b.rest = 0; b.timer = 0; }
      if (b.rest > 0) { b.rest -= dt; b.ph += dt * 2; continue; }
      if (b.timer <= 0) {
        b.timer = rand(2.5, 5);
        if (Math.random() < 0.4 && perches.length && scare < 0.2) { const p = pick(perches); b.tx = p.x; b.ty = p.y; b.perch = true; }
        else { b.tx = rand(view.left + 80, view.right - 80); b.ty = rand(470, 820); b.perch = false; }
        if (scare > 0.3) b.ty = rand(300, 450);
      }
      const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy) || 1;
      const sp = 55 + scare * 120;
      b.vx += (dx / d * sp - b.vx) * dt * 1.6 + noise1(t * 1.7, b.seed) * 140 * dt;
      b.vy += (dy / d * sp - b.vy) * dt * 1.6 + noise1(t * 2.1, b.seed + 9) * 160 * dt + Math.sin(b.ph) * 30 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.ph += dt * 16;
      if (b.perch && d < 6 && scare < 0.2) { b.rest = rand(2, 5); b.x = b.tx; b.y = b.ty; }
    }
  };
  S.drawButterflies = function (ctx) {
    for (const b of S.butterflies) {
      const flap = b.rest > 0 ? 0.35 + Math.abs(Math.sin(b.ph * 0.5)) * 0.25 : 0.12 + Math.abs(Math.cos(b.ph)) * 0.88;
      const dir = b.vx >= 0 ? 1 : -1;
      ctx.save(); ctx.translate(b.x, b.y); ctx.scale(dir * 1.5, 1.5);
      // 奥の翅
      ctx.fillStyle = '#dcdccf';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-2, -11 * flap, 5, -12 * flap); ctx.quadraticCurveTo(9, -8 * flap, 2, 0); ctx.fill();
      // 後ろ翅
      ctx.fillStyle = '#f3f2e6';
      ctx.beginPath(); ctx.moveTo(-1, 0); ctx.quadraticCurveTo(-9, -3 * flap, -8, -8 * flap); ctx.quadraticCurveTo(-3, -9 * flap, 0, -1); ctx.fill();
      // 前翅
      const g = ctx.createLinearGradient(0, 0, 4, -14 * flap);
      g.addColorStop(0, '#f6f4e8'); g.addColorStop(1, '#fffef8');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(1, 0); ctx.quadraticCurveTo(-4, -13 * flap, 3, -15 * flap); ctx.quadraticCurveTo(10, -14 * flap, 8, -9 * flap); ctx.quadraticCurveTo(6, -4 * flap, 1, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(120,120,110,0.5)'; ctx.lineWidth = 0.4; ctx.stroke();
      ctx.fillStyle = '#4a4a46';
      ctx.beginPath(); ctx.ellipse(6, -13 * flap, 2, 1.4 * flap + 0.2, 0.4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(3.5, -8 * flap, 0.9, 0, TAU); ctx.fill();
      // からだ
      ctx.fillStyle = '#34342e'; ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 1.1, 0.05, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#34342e'; ctx.lineWidth = 0.45;
      ctx.beginPath(); ctx.moveTo(4, -0.5); ctx.quadraticCurveTo(6, -3, 8, -4.5); ctx.moveTo(4, -0.5); ctx.quadraticCurveTo(6.5, -2, 8.5, -2.5); ctx.stroke();
      ctx.restore();
    }
  };

  // ---------- つばめ ----------
  S.updateSwallow = function (dt, t, view) {
    if (!S.swallow) {
      S.nextSwallow = S.nextSwallow || t + 12;
      if (t > S.nextSwallow) {
        S.swallow = { x: view.right + 60, y: rand(230, 360), vx: -rand(260, 340), ph: 0 };
      }
      return;
    }
    const s = S.swallow;
    s.x += s.vx * dt; s.ph += dt;
    s.yy = s.y + Math.sin(s.ph * 2.2) * 40;
    if (s.x < view.left - 80) { S.swallow = null; S.nextSwallow = t + rand(22, 40); }
  };
  S.drawSwallow = function (ctx, t) {
    const s = S.swallow; if (!s) return;
    const x = s.x, y = s.yy;
    const fl = Math.sin(t * 16) * 0.5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.cos(s.ph * 2.2) * 0.25);
    ctx.fillStyle = '#1e2433';
    ctx.beginPath(); ctx.ellipse(0, 0, 9, 3, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.quadraticCurveTo(4, -10 - fl * 6, 14, -14 - fl * 8); ctx.quadraticCurveTo(6, -4, 2, 1); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.quadraticCurveTo(2, -8 + fl * 6, 10, -9 + fl * 10); ctx.quadraticCurveTo(4, -2, 2, 1); ctx.fill();
    ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(17, -3); ctx.lineTo(10, 1); ctx.lineTo(17, 3); ctx.lineTo(7, 2); ctx.fill();
    ctx.fillStyle = '#b54a2e'; ctx.beginPath(); ctx.arc(-7, 0.5, 1.6, 0, TAU); ctx.fill();
    ctx.restore();
  };

  // ---------- 光（ほんのり暖かい日ざしと周辺の暗さ） ----------
  S.drawLight = function (ctx, cw, ch, t) {
    if (!S.overlay) return;
    ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * TAU / 80);
    ctx.drawImage(S.overlay, 0, 0, cw, ch);
    ctx.globalAlpha = 1;
  };

  S.update = function (dt, t, view) {
    for (const cl of S.clouds) {
      cl.x += cl.vx * dt;
      const span = view.w + 1200;
      if (cl.x > view.right + 600) cl.x -= span + cl.spr.w * cl.s;
    }
    S.updateSwallow(dt, t, view);
  };

  return S;
})();
