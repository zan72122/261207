'use strict';
// ---- 各階の小さな世界（ドアの向こう）: 論理サイズ OW×OH ----
const OW = 520, OH = 650, HZ = 300, FY = 440;
let WK = 2; // 世界スプライトの倍率（main で設定）
const WORLD = [];

function room(x, o) {
  x.fillStyle = lg(x, 0, 0, 0, 70, [[0, o.ceil || '#f3f1ec'], [1, '#e2ddd3']]);
  x.fillRect(0, 0, OW, 72);
  x.fillStyle = lg(x, 0, 72, 0, FY, [[0, o.wall[0]], [1, o.wall[1]]]);
  x.fillRect(0, 70, OW, FY - 70);
  x.fillStyle = 'rgba(0,0,0,0.06)'; x.fillRect(0, 70, OW, 3);
  x.fillStyle = lg(x, 0, FY, 0, OH, [[0, o.floor[0]], [1, o.floor[1]]]);
  x.fillRect(0, FY, OW, OH - FY);
  // タイル目地（透視）
  x.strokeStyle = o.grout || 'rgba(90,80,70,0.10)'; x.lineWidth = 1;
  const vx = OW / 2;
  for (let k = -10; k <= 10; k++) {
    const bx = vx + k * 120, fx = vx + (bx - vx) * (FY - HZ) / (OH - HZ);
    x.beginPath(); x.moveTo(fx, FY); x.lineTo(bx, OH); x.stroke();
  }
  for (const z of [1.15, 1.45, 1.85, 2.3]) {
    const y = HZ + (OH - HZ) / z; if (y < FY) continue;
    x.beginPath(); x.moveTo(0, y); x.lineTo(OW, y); x.stroke();
  }
  // 床の光沢（天井灯の映り込み）
  for (let i = 0; i < 3; i++) {
    const cx = 100 + i * 160;
    x.fillStyle = lg(x, 0, FY, 0, OH, [[0, 'rgba(255,255,255,0.0)'], [0.3, 'rgba(255,255,255,0.28)'], [1, 'rgba(255,255,255,0)']]);
    x.beginPath(); x.moveTo(cx - 18, FY); x.lineTo(cx + 18, FY); x.lineTo(cx + 60 + (cx - vx) * 0.6, OH); x.lineTo(cx - 60 + (cx - vx) * 0.6, OH); x.fill();
  }
  // 壁と床の境の陰
  x.fillStyle = lg(x, 0, FY - 6, 0, FY + 18, [[0, 'rgba(0,0,0,0)'], [0.3, 'rgba(0,0,0,0.12)'], [1, 'rgba(0,0,0,0)']]);
  x.fillRect(0, FY - 6, OW, 24);
  // 天井灯
  for (let i = 0; i < 3; i++) {
    const cx = 100 + i * 160;
    x.fillStyle = rg(x, cx, 30, 2, 90, [[0, 'rgba(255,252,235,0.55)'], [1, 'rgba(255,252,235,0)']]);
    x.fillRect(cx - 90, 0, 180, 120);
    x.fillStyle = '#fffef6'; rr(x, cx - 46, 22, 92, 12, 4); x.fill();
  }
}

function lightWash(x, a) { // 全体にやわらかい光
  x.fillStyle = rg(x, OW / 2, 160, 40, 520, [[0, `rgba(255,250,235,${a})`], [1, 'rgba(255,250,235,0)']]);
  x.fillRect(0, 0, OW, OH);
}

function ball(x, cx, cy, r, c0, c1, c2) {
  x.fillStyle = rg(x, cx, cy, r * 0.1, r, [[0, c0], [0.55, c1], [1, c2]], cx - r * 0.35, cy - r * 0.4);
  x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.45)';
  x.beginPath(); x.ellipse(cx - r * 0.38, cy - r * 0.42, r * 0.22, r * 0.14, -0.6, 0, TAU); x.fill();
}

function softPuff(k) {
  return sprite(64, 64, k, (x) => {
    x.fillStyle = rg(x, 32, 32, 0, 32, [[0, 'rgba(255,255,255,0.9)'], [0.5, 'rgba(255,255,255,0.45)'], [1, 'rgba(255,255,255,0)']]);
    x.fillRect(0, 0, 64, 64);
  });
}

function glare(x, X, Y, w, h, a) {
  x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip();
  x.fillStyle = `rgba(255,255,255,${a})`;
  x.beginPath(); x.moveTo(X + w * 0.12, Y); x.lineTo(X + w * 0.3, Y); x.lineTo(X + w * 0.02, Y + h); x.lineTo(X - w * 0.16, Y + h); x.fill();
  x.fillStyle = `rgba(255,255,255,${a * 0.6})`;
  x.beginPath(); x.moveTo(X + w * 0.36, Y); x.lineTo(X + w * 0.41, Y); x.lineTo(X + w * 0.13, Y + h); x.lineTo(X + w * 0.08, Y + h); x.fill();
  x.restore();
}

// ===== 0: くだもの売り場（地下） =====
(function () {
  function basket(x, cx, cy, w, fill) {
    const h = w * 0.34;
    x.fillStyle = '#7a4f26'; x.beginPath(); x.ellipse(cx, cy - h * 0.6, w / 2, h * 0.28, 0, 0, TAU); x.fill();
    fill();
    x.fillStyle = lg(x, cx - w / 2, 0, cx + w / 2, 0, [[0, '#8a5a2a'], [0.45, '#c8904e'], [1, '#7a4a20']]);
    x.beginPath(); x.moveTo(cx - w / 2, cy - h * 0.6); x.quadraticCurveTo(cx, cy - h * 0.25, cx + w / 2, cy - h * 0.6);
    x.lineTo(cx + w * 0.42, cy); x.quadraticCurveTo(cx, cy + h * 0.25, cx - w * 0.42, cy); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(70,40,15,0.35)'; x.lineWidth = 1;
    for (let i = 1; i < 4; i++) { const yy = cy - h * 0.6 + i * h * 0.16; x.beginPath(); x.moveTo(cx - w * 0.47, yy); x.quadraticCurveTo(cx, yy + h * 0.28, cx + w * 0.47, yy); x.stroke(); }
    for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(cx + i * w * 0.1, cy - h * 0.48); x.lineTo(cx + i * w * 0.088, cy + h * 0.08); x.stroke(); }
    x.strokeStyle = '#a87038'; x.lineWidth = 3; x.beginPath(); x.ellipse(cx, cy - h * 0.6, w / 2, h * 0.28, 0, 0, Math.PI); x.stroke();
  }
  function pile(x, cx, cy, w, r, drawOne) {
    const n = Math.floor(w / (r * 1.9));
    for (let row = 0; row < 2; row++) {
      const m = n - row;
      for (let i = 0; i < m; i++) {
        const px = cx - (m - 1) * r * 0.95 + i * r * 1.9, py = cy - row * r * 1.2 - r * 0.5;
        drawOne(px, py, r);
      }
    }
  }
  const apple = (x) => (px, py, r) => { ball(x, px, py, r, '#ff7060', '#d42020', '#7a0c10'); x.strokeStyle = '#4a3018'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, py - r * 0.8); x.lineTo(px + 1, py - r * 1.1); x.stroke(); };
  const green = (x) => (px, py, r) => ball(x, px, py, r, '#e8ff9a', '#8cc83a', '#4a7a18');
  const orange = (x) => (px, py, r) => ball(x, px, py, r, '#ffd08a', '#ff9a1a', '#c05a08');
  const peach = (x) => (px, py, r) => ball(x, px, py, r, '#fff0d8', '#ffaa8a', '#e0606a');
  const lemon = (x) => (px, py, r) => { x.save(); x.translate(px, py); x.scale(1.2, 0.85); ball(x, 0, 0, r, '#fffbb0', '#ffe030', '#c8a008'); x.restore(); };

  function grapes(x, cx, cy) {
    for (let row = 0; row < 5; row++) for (let i = 0; i <= 4 - row; i++) {
      const px = cx - (4 - row) * 6 + i * 12, py = cy - 34 + row * 10;
      ball(x, px, py, 7, '#c89ae8', '#7a3aa8', '#3a1458');
    }
    x.strokeStyle = '#6a5a2a'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy - 40); x.lineTo(cx + 3, cy - 50); x.stroke();
  }
  function bananas(x, cx, cy) {
    for (let i = 0; i < 4; i++) {
      x.save(); x.translate(cx - 18 + i * 10, cy - 18); x.rotate(-0.25 + i * 0.12);
      x.fillStyle = lg(x, 0, -10, 0, 10, [[0, '#fff27a'], [0.6, '#f2c81a'], [1, '#b88a08']]);
      x.beginPath(); x.moveTo(-26, -6); x.quadraticCurveTo(0, 18, 28, -8); x.quadraticCurveTo(0, 6, -26, -12); x.closePath(); x.fill();
      x.fillStyle = '#5a4010'; x.fillRect(-28, -12, 4, 6);
      x.restore();
    }
  }
  function berryPack(x, cx, cy) {
    x.fillStyle = '#ffffff'; rr(x, cx - 26, cy - 14, 52, 16, 3); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.08)'; x.fillRect(cx - 26, cy - 2, 52, 4);
    for (let i = 0; i < 7; i++) {
      const px = cx - 20 + (i % 4) * 13 + (i > 3 ? 6 : 0), py = cy - 16 - (i > 3 ? 7 : 0);
      x.fillStyle = rg(x, px, py, 1, 8, [[0, '#ff6a6a'], [1, '#c8101e']], px - 2, py - 3);
      x.beginPath(); x.moveTo(px - 7, py - 3); x.quadraticCurveTo(px, py - 9, px + 7, py - 3); x.quadraticCurveTo(px + 3, py + 8, px, py + 9); x.quadraticCurveTo(px - 3, py + 8, px - 7, py - 3); x.fill();
      x.fillStyle = '#3a9a2a'; x.beginPath(); x.ellipse(px, py - 6, 5, 2, 0, 0, TAU); x.fill();
    }
  }
  function tier(x, y, h) {
    x.fillStyle = lg(x, 0, y - 12, 0, y, [[0, '#e9c896'], [1, '#d4aa70']]); x.fillRect(22, y - 12, OW - 44, 12);
    x.fillStyle = lg(x, 0, y, 0, y + h, [[0, '#b8834c'], [1, '#93622f']]); x.fillRect(22, y, OW - 44, h);
    x.strokeStyle = 'rgba(80,45,15,0.18)'; x.lineWidth = 1;
    for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(22, y + 6 + i * h / 6); x.bezierCurveTo(150, y + 2 + i * h / 6, 350, y + 10 + i * h / 6, OW - 22, y + 5 + i * h / 6); x.stroke(); }
  }
  WORLD[0] = {
    tint: [255, 214, 150],
    bg(x) {
      room(x, { wall: ['#faf3e4', '#eee0c6'], floor: ['#dcd4c6', '#f1ebe1'] });
      x.fillStyle = lg(x, 0, 78, 0, 120, [[0, '#2f7a40'], [1, '#225a2e']]); x.fillRect(0, 78, OW, 40);
      for (let i = 0; i < 14; i++) { x.fillStyle = i % 2 ? '#fbfbf4' : '#2f7a40'; x.beginPath(); x.arc(i * 40 + 20, 118, 20, 0, Math.PI); x.fill(); }
      shadow(x, OW / 2, 548, 260, 18, 0.25);
      // パイプ（ミスト）
      x.fillStyle = lg(x, 0, 186, 0, 196, [[0, '#e8e8e8'], [1, '#9a9a9a']]); x.fillRect(30, 186, OW - 60, 8);
      for (let i = 0; i < 6; i++) { x.fillStyle = '#777'; x.fillRect(58 + i * 82, 193, 6, 7); }
      tier(x, 252, 56); tier(x, 322, 58); tier(x, 394, 150);
      // 奥の段
      [[95, orange], [205, lemon], [315, peach], [425, green]].forEach(([cx, f]) => basket(x, cx, 252, 100, () => pile(x, cx, 252 - 14, 92, 13, f(x))));
      // 中段
      basket(x, 120, 322, 140, () => pile(x, 120, 322 - 14, 130, 16, apple(x)));
      basket(x, 260, 322, 120, () => bananas(x, 260, 322 - 6));
      basket(x, 400, 322, 140, () => pile(x, 400, 322 - 14, 130, 16, apple(x)));
      // 前段
      for (let i = 0; i < 4; i++) berryPack(x, 70 + i * 62, 394);
      basket(x, 400, 396, 130, () => { grapes(x, 375, 392); grapes(x, 425, 392); });
      x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(22, 394, OW - 44, 3);
      // 木箱のすいか・メロン
      for (const [cx, kind] of [[120, 0], [260, 1], [400, 0]]) {
        shadow(x, cx, 600, 80, 10, 0.3);
        x.fillStyle = lg(x, 0, 520, 0, 598, [[0, '#d8b480'], [1, '#b08850']]); x.fillRect(cx - 62, 540, 124, 58);
        x.fillStyle = 'rgba(90,60,25,0.35)'; x.fillRect(cx - 62, 558, 124, 2); x.fillRect(cx - 62, 578, 124, 2);
        for (let j = -1; j <= 1; j++) {
          const bx = cx + j * 38, by = 532;
          if (kind === 0) {
            ball(x, bx, by, 22, '#7ad86a', '#2a8a2a', '#0e4a12');
            x.strokeStyle = 'rgba(10,50,15,0.75)'; x.lineWidth = 3;
            for (let s2 = -2; s2 <= 2; s2++) { x.beginPath(); x.moveTo(bx + s2 * 8, by - 21 + Math.abs(s2) * 2); x.quadraticCurveTo(bx + s2 * 11 + 3, by, bx + s2 * 8, by + 21 - Math.abs(s2) * 2); x.stroke(); }
          } else {
            ball(x, bx, by, 21, '#f4ffd0', '#b8d888', '#6a8a40');
            x.strokeStyle = 'rgba(255,255,240,0.55)'; x.lineWidth = 1;
            for (let s2 = 0; s2 < 6; s2++) { x.beginPath(); x.arc(bx, by, 6 + s2 * 3, s2, s2 + 2.2); x.stroke(); }
          }
        }
        x.fillStyle = lg(x, 0, 540, 0, 598, [[0, '#e8c898'], [1, '#c09a60']]); x.fillRect(cx - 62, 540, 124, 14);
      }
      lightWash(x, 0.18);
    },
    init(W) { W.puff = softPuff(WK); W.p = []; W.nextMist = 2.5; W.glints = []; },
    sig(W) { W.burst = 1.6; Snd.mist(); },
    dyn(x, W, dt) {
      W.nextMist -= dt;
      if (W.nextMist < 0) { W.burst = Math.max(W.burst || 0, 1.1); W.nextMist = 7 + Math.random() * 3; Snd.mist(); }
      if (W.burst > 0) {
        W.burst -= dt;
        for (let i = 0; i < 6; i++) if (Math.random() < 0.3) W.p.push({ x: 61 + i * 82 + rnd(-3, 3), y: 200, vx: rnd(-10, 10), vy: rnd(14, 30), r: rnd(6, 10), life: 0, max: rnd(1.8, 2.8) });
      }
      for (let i = W.p.length - 1; i >= 0; i--) {
        const p = W.p[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= 0.995; p.r += dt * 9;
        if (p.life > p.max) { W.p.splice(i, 1); continue; }
        x.globalAlpha = 0.3 * Math.sin(Math.PI * p.life / p.max);
        x.drawImage(W.puff, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      x.globalAlpha = 1;
      // きらり
      if (Math.random() < dt * 0.9) W.glints.push({ x: rnd(60, 460), y: [236, 306, 380][Math.floor(Math.random() * 3)] + rnd(-12, 4), t: 0 });
      for (let i = W.glints.length - 1; i >= 0; i--) {
        const g = W.glints[i]; g.t += dt; if (g.t > 0.8) { W.glints.splice(i, 1); continue; }
        x.fillStyle = `rgba(255,255,255,${Math.sin(Math.PI * g.t / 0.8) * 0.9})`;
        sparkleShape(x, g.x, g.y, 7 * Math.sin(Math.PI * g.t / 0.8)); x.fill();
      }
    },
  };
})();

// ===== 1: お花屋さん =====
(function () {
  function head(x, type, cx, cy, s) {
    switch (type) {
      case 'tr': case 'tp': case 'ty': {
        const c = { tr: ['#ff8a8a', '#e01e2e', '#8a0a14'], tp: ['#ffd0e0', '#f06a9a', '#b02a5a'], ty: ['#fff6a0', '#ffd21a', '#c89a08'] }[type];
        x.fillStyle = rg(x, cx, cy, 1, 14 * s, [[0, c[0]], [0.6, c[1]], [1, c[2]]], cx - 3 * s, cy - 6 * s);
        x.beginPath(); x.moveTo(cx - 9 * s, cy - 12 * s); x.lineTo(cx - 4 * s, cy - 6 * s); x.lineTo(cx, cy - 14 * s); x.lineTo(cx + 4 * s, cy - 6 * s); x.lineTo(cx + 9 * s, cy - 12 * s);
        x.bezierCurveTo(cx + 11 * s, cy + 2 * s, cx + 6 * s, cy + 8 * s, cx, cy + 8 * s); x.bezierCurveTo(cx - 6 * s, cy + 8 * s, cx - 11 * s, cy + 2 * s, cx - 9 * s, cy - 12 * s); x.fill();
        break;
      }
      case 'sun': {
        x.fillStyle = '#ffc81a';
        for (let i = 0; i < 16; i++) { const a = i * TAU / 16; x.save(); x.translate(cx, cy); x.rotate(a); x.beginPath(); x.ellipse(0, -13 * s, 3.4 * s, 8 * s, 0, 0, TAU); x.fill(); x.restore(); }
        x.fillStyle = rg(x, cx, cy, 1, 9 * s, [[0, '#8a5a1a'], [1, '#3a220a']]); x.beginPath(); x.arc(cx, cy, 8.5 * s, 0, TAU); x.fill();
        break;
      }
      case 'daisy': {
        x.fillStyle = '#ffffff';
        for (let i = 0; i < 12; i++) { const a = i * TAU / 12; x.save(); x.translate(cx, cy); x.rotate(a); x.beginPath(); x.ellipse(0, -8 * s, 2.4 * s, 6 * s, 0, 0, TAU); x.fill(); x.restore(); }
        x.fillStyle = '#ffd21a'; x.beginPath(); x.arc(cx, cy, 4 * s, 0, TAU); x.fill();
        break;
      }
      case 'rose': {
        x.fillStyle = rg(x, cx, cy, 1, 11 * s, [[0, '#ffc0d0'], [1, '#e8507a']]); x.beginPath(); x.arc(cx, cy, 10 * s, 0, TAU); x.fill();
        x.strokeStyle = 'rgba(150,20,60,0.5)'; x.lineWidth = 1.2;
        for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(cx + i * 0.6, cy - i * 0.6, (7 - i * 2.2) * s, i, i + 4.4); x.stroke(); }
        break;
      }
      case 'hyd': {
        for (let i = 0; i < 18; i++) {
          const a = i * 2.4, r = Math.sqrt(i) * 3.2 * s, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.9;
          x.fillStyle = i % 3 ? '#8aa8f0' : '#b0a0f0'; x.beginPath(); x.arc(px, py, 3.6 * s, 0, TAU); x.fill();
          x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.arc(px - 1, py - 1, 1.2 * s, 0, TAU); x.fill();
        }
        break;
      }
    }
  }
  function bunch(type, n, s, h, seed) {
    const R = seeded(seed);
    return sprite(150, h, WK, (x) => {
      const pts = [];
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 1.5 + (R() - 0.5) * 0.2; const L = h * (0.62 + R() * 0.25); pts.push([75 + Math.cos(a) * L * 0.5, h - 6 + Math.sin(a) * L, a]); }
      x.lineWidth = 2.6; x.strokeStyle = '#3f8a30';
      for (const p of pts) { x.beginPath(); x.moveTo(75 + (p[0] - 75) * 0.1, h); x.quadraticCurveTo(75 + (p[0] - 75) * 0.4, h - 40, p[0], p[1]); x.stroke(); }
      for (let i = 0; i < n; i++) {
        const lx = 75 + (R() - 0.5) * 70, ly = h - 30 - R() * h * 0.35;
        x.fillStyle = R() < 0.5 ? '#4a9a38' : '#2f7a2a';
        x.save(); x.translate(lx, ly); x.rotate((lx - 75) * 0.02 + (R() - 0.5)); x.beginPath(); x.ellipse(0, 0, 4, 16, 0, 0, TAU); x.fill(); x.restore();
      }
      pts.sort((a, b) => a[1] - b[1]);
      for (const p of pts) head(x, type, p[0], p[1], s);
    });
  }
  function bucket(w, h) {
    return sprite(w + 4, h + 10, WK, (x) => {
      x.fillStyle = lg(x, 2, 0, w + 2, 0, [[0, '#8a9094'], [0.25, '#e4e8ea'], [0.45, '#b6bcc0'], [0.75, '#d4d8da'], [1, '#7a8084']]);
      x.beginPath(); x.moveTo(2, 6); x.lineTo(w + 2, 6); x.lineTo(w * 0.88 + 2, h + 6); x.lineTo(w * 0.12 + 2, h + 6); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(0,0,0,0.15)'; x.lineWidth = 1.5;
      for (const f of [0.3, 0.65]) { x.beginPath(); x.moveTo(2 + w * 0.12 * f * 1.2, 6 + h * f); x.lineTo(w + 2 - w * 0.12 * f * 1.2, 6 + h * f); x.stroke(); }
      x.fillStyle = '#5a6064'; x.beginPath(); x.ellipse(w / 2 + 2, 7, w / 2, 5, 0, 0, TAU); x.fill();
      x.strokeStyle = '#cfd4d6'; x.lineWidth = 2.5; x.beginPath(); x.ellipse(w / 2 + 2, 7, w / 2 - 1, 4.5, 0, 0, TAU); x.stroke();
    });
  }
  WORLD[1] = {
    tint: [235, 250, 225],
    bg(x) {
      room(x, { wall: ['#f6f9f2', '#e4ecdf'], floor: ['#d2cdc4', '#e9e5dd'] });
      x.strokeStyle = 'rgba(140,160,130,0.25)'; x.lineWidth = 1;
      for (let y = 90; y < FY - 10; y += 22) { x.beginPath(); x.moveTo(0, y); x.lineTo(OW, y); x.stroke(); for (let i = 0; i < 12; i++) { const xx = i * 48 + ((y / 22) % 2 ? 24 : 0); x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + 22); x.stroke(); } }
      // 吊りグリーン
      for (let i = 0; i < 5; i++) {
        const cx = 50 + i * 105; x.strokeStyle = '#8a8a8a'; x.lineWidth = 1; x.beginPath(); x.moveTo(cx, 72); x.lineTo(cx, 96); x.stroke();
        x.fillStyle = '#c8b8a0'; x.beginPath(); x.ellipse(cx, 104, 16, 10, 0, 0, TAU); x.fill();
        for (let j = 0; j < 7; j++) { x.fillStyle = j % 2 ? '#3f8a30' : '#5aa844'; x.beginPath(); x.ellipse(cx - 18 + j * 6, 116 + (j % 3) * 10, 4, 12, (j - 3) * 0.2, 0, TAU); x.fill(); }
      }
      // ベンチ（奥の段）
      shadow(x, OW / 2, 446, 250, 12, 0.25);
      x.fillStyle = lg(x, 0, 360, 0, 372, [[0, '#d8b07a'], [1, '#c09058']]); x.fillRect(20, 360, OW - 40, 12);
      x.fillStyle = lg(x, 0, 372, 0, 440, [[0, '#a87440'], [1, '#86582a']]); x.fillRect(20, 372, OW - 40, 64);
      x.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 1; i < 4; i++) x.fillRect(20, 372 + i * 16, OW - 40, 1);
      shadow(x, OW / 2, 606, 240, 14, 0.25);
      lightWash(x, 0.15);
    },
    init(W) {
      W.items = [];
      const types = ['tr', 'sun', 'tp', 'hyd', 'ty', 'daisy', 'rose'];
      const back = [[85, 'tr'], [195, 'sun'], [305, 'hyd'], [415, 'tp']];
      const front = [[130, 'ty'], [260, 'rose'], [390, 'daisy']];
      const bS = bucket(80, 58), fS = bucket(104, 78);
      back.forEach(([cx, t], i) => W.items.push({ cx, top: 302, b: bS, bw: 80, f: bunch(t, t === 'sun' ? 5 : 8, t === 'sun' ? 1.25 : 1.1, 190, 11 + i), ph: i * 1.3 }));
      front.forEach(([cx, t], i) => W.items.push({ cx, top: 520, b: fS, bw: 104, f: bunch(t, 9, 1.35, 230, 31 + i), ph: i * 1.7 + 0.5 }));
      W.petals = []; W.gust = 0;
      void types;
    },
    sig(W) { W.gust = 2.6; Snd.chimes(); for (let i = 0; i < 14; i++) W.petals.push({ x: rnd(40, 480), y: rnd(150, 300), vx: rnd(20, 60), vy: rnd(10, 30), r: rnd(0, 6), c: ['#ff9ab8', '#ffd0e0', '#ffffff', '#ffe060'][i % 4], t: 0 }); },
    dyn(x, W, dt) {
      W.gust = Math.max(0, W.gust - dt);
      const g = W.gust > 0 ? Math.sin((2.6 - W.gust) / 2.6 * Math.PI) : 0;
      for (const it of W.items) {
        const sw = Math.sin(W.t * 1.3 + it.ph) * 0.035 + g * 0.12 * Math.sin(W.t * 5 + it.ph);
        const fw = it.f.lw, fh = it.f.lh;
        x.save(); x.translate(it.cx, it.top + 26); x.rotate(sw); x.drawImage(it.f, -fw / 2, -fh, fw, fh); x.restore();
        x.drawImage(it.b, it.cx - it.bw / 2 - 2, it.top - 6, it.b.lw, it.b.lh);
      }
      for (let i = W.petals.length - 1; i >= 0; i--) {
        const p = W.petals[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt + Math.sin(p.t * 4 + p.r) * 0.5; p.r += dt * 3;
        if (p.t > 5) { W.petals.splice(i, 1); continue; }
        x.globalAlpha = Math.min(1, (5 - p.t)); x.fillStyle = p.c;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.beginPath(); x.ellipse(0, 0, 5, 3, 0, 0, TAU); x.fill(); x.restore();
      }
      x.globalAlpha = 1;
    },
  };
})();
