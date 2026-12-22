// みずうみの花火: 空をタップすると舟から光の筋がのぼり、触ったその場所で花火が開く。
// 横の場所 → 色（いちばん近い舟の提灯の色） / 高さ → 形 / 打つ速さ → 大きさと子花火。
// 花火のたびに綱の提灯に灯りがともり、ぜんぶともると大しだれと光の滝。
(() => {
  // 0 白熱, 1..5 舟の色, 6 淡い金, 7 残り火, 8..12 舟の色の明るい版
  const PAL = ['#fffbe8', '#ff4a70', '#ffa92a', '#4fe07c', '#46aeff', '#b36cff', '#ffd584', '#ff8436',
    '#ffb0c2', '#ffe39a', '#c0ffcf', '#b8e6ff', '#e4c8ff'];
  const GOLDEN = Math.PI * (3 - Math.sqrt(5));
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const rgba = (h, a) => { const c = rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };

  TOYBOX.room({
    id: '04', slug: 'hanabi', accent: '#3b3f8f',

    create(api) {
      const { W, H, BLEED, TAU, clamp, lerp, smooth, sfx, rand, range } = api;
      const BX = BLEED.x, BY = BLEED.y, BW = BLEED.w, BH = BLEED.h;
      const WL = 648;                    // 向こう岸の水ぎわ
      const LAKE = 300, SQ = 2.12;       // 映りこみの高さと縦の縮み
      const CX = 683, SPAN = 613;        // 提灯の綱: 柱は CX±SPAN
      const NL = 12;                     // 提灯の数
      const NOTE = [261.63, 293.66, 329.63, 392, 440];

      const shoreY = x => 948 + 10 * Math.sin(x * 0.006 + 1) - 44 * smooth((x - 880) / 260) - 30 * smooth((330 - x) / 420);
      const ropeY = x => {
        const d = Math.abs(x - CX);
        if (d <= SPAN) { const u = d / SPAN; return 470 + 72 * (1 - u * u); }
        const w = (d - SPAN) / 460; return 470 + 150 * w * (1 - w);
      };

      function rr(g, x, y, w, h, r) {
        g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
        g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
      }
      // 絵づくり用の決まった乱数（毎回同じ景色）
      let seed = 20;
      const R = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

      /* ---------- 家と窓 ---------- */
      const windows = [], houses = [];
      {
        const put = (x0, x1) => {
          let x = x0;
          while (x < x1) {
            const w = 40 + R() * 26, h = 24 + R() * 24, tall = R() < 0.2;
            houses.push({ x, w, h: tall ? h + 18 : h, roof: 13 + R() * 9, hue: Math.floor(R() * 4) });
            const n = w > 54 ? 3 : 2, hh = tall ? h + 18 : h;
            for (let i = 0; i < n; i++) for (let j = 0; j < (tall ? 2 : 1); j++) windows.push({ x: x + w * (i + 0.5) / n - 4.5, y: WL - 7 - hh + 8 + j * 20, w: 9, h: 11, v: 0, o: R(), ph: R() * 6 });
            x += w + (R() < 0.3 ? 14 + R() * 20 : 3);
          }
        };
        put(-236, 372); put(985, 1600);
        const inside = windows.map((q, i) => i).sort((a, b) => windows[a].o - windows[b].o);
        inside.forEach((id, k) => { windows[id].rank = k; });
      }
      const NW = windows.length;

      /* ---------- 焼きこみ: 空・山・町・湖 ---------- */
      const PEAKS = [ // 奥の山 [中心, 高さ, すそ]
        [-120, 170, 260], [150, 215, 300], [420, 160, 250], [660, 128, 260], [905, 250, 340], [1180, 165, 260], [1450, 205, 300]];
      function peakPath(g, p, k) {
        const [c, h, w] = p; g.beginPath(); g.moveTo(c - w, WL);
        g.quadraticCurveTo(c - w * 0.42, WL - h * 0.42, c - 16, WL - h + 5); g.quadraticCurveTo(c, WL - h - 6, c + 16, WL - h + 5);
        g.quadraticCurveTo(c + w * 0.42, WL - h * 0.42, c + w, WL); g.closePath(); if (k) g.fill();
      }
      function hill(g, base, a, f, ph, trees) {
        g.beginPath(); g.moveTo(BX, WL + 4);
        for (let x = BX; x <= BX + BW; x += 7) {
          let y = base - a * (0.5 + 0.5 * Math.sin(x * f + ph)) - a * 0.35 * Math.sin(x * f * 2.3 + ph * 2);
          if (trees) y -= 6 * Math.abs(Math.sin(x * 0.19 + Math.sin(x * 0.031) * 4)) + 3 * Math.abs(Math.sin(x * 0.43));
          g.lineTo(x, y);
        }
        g.lineTo(BX + BW, WL + 4); g.closePath(); g.fill();
      }
      function paintMountains(g, lit) {
        const order = [4, 1, 6, 0, 5, 2, 3];
        for (const i of order) {
          const p = PEAKS[i], [c, h, w] = p;
          const s = g.createLinearGradient(0, WL - h, 0, WL);
          if (lit) { s.addColorStop(0, 'rgba(214,214,255,.95)'); s.addColorStop(0.6, 'rgba(150,150,225,.6)'); s.addColorStop(1, 'rgba(120,120,205,.25)'); }
          else { s.addColorStop(0, '#444890'); s.addColorStop(0.55, '#3d4189'); s.addColorStop(1, '#4d4c97'); }
          g.fillStyle = s; peakPath(g, p, true);
          g.save(); peakPath(g, p, false); g.clip();
          // 右の斜面のかげ（紙を折ったような山ひだ）
          g.fillStyle = lit ? 'rgba(40,40,110,.55)' : 'rgba(22,24,76,.42)';
          g.beginPath(); g.moveTo(c, WL - h - 8);
          const n = 7; for (let k = 1; k <= n; k++) g.lineTo(c + (k % 2 ? 0.10 : -0.02) * w * (0.4 + k / n) + k * 5, WL - h + h * k / n);
          g.lineTo(c + w, WL); g.lineTo(c + w, WL - h - 8); g.closePath(); g.fill();
          g.fillStyle = lit ? 'rgba(255,255,255,.30)' : 'rgba(150,152,224,.16)';
          for (const q of [0.34, 0.62]) { g.beginPath(); g.moveTo(c - 6 - w * q * 0.16, WL - h * (1.02 - q * 0.42)); g.quadraticCurveTo(c - w * q * 0.5, WL - h * 0.42, c - w * q * 0.95, WL); g.lineTo(c - w * q * 0.62, WL); g.quadraticCurveTo(c - w * q * 0.3, WL - h * 0.4, c - 6 - w * q * 0.16, WL - h * (1.02 - q * 0.42)); g.fill(); }
          // 雪のぼうし
          if (h > 200) {
            g.fillStyle = lit ? 'rgba(255,255,255,.75)' : 'rgba(190,194,246,.5)';
            g.beginPath(); g.moveTo(c - 70, WL - h - 12); g.lineTo(c + 70, WL - h - 12); g.lineTo(c + 44, WL - h + 44); g.lineTo(c + 26, WL - h + 28); g.lineTo(c + 8, WL - h + 50); g.lineTo(c - 12, WL - h + 30); g.lineTo(c - 32, WL - h + 52); g.closePath(); g.fill();
          }
          g.restore();
        }
        if (!lit) { const m = g.createLinearGradient(0, WL - 130, 0, WL); m.addColorStop(0, 'rgba(122,110,190,0)'); m.addColorStop(1, 'rgba(122,110,190,.5)'); g.fillStyle = m; g.fillRect(BX, WL - 130, BW, 130); }
        g.fillStyle = lit ? 'rgba(130,140,205,.55)' : '#2b2f6c'; hill(g, WL - 26, 34, 0.0052, 1.2, true);
        g.fillStyle = lit ? 'rgba(100,112,180,.5)' : '#1f2356'; hill(g, WL - 8, 24, 0.0083, 3.6, true);
      }
      const bg = api.layer(BW, BH, g => {
        g.translate(-BX, -BY);
        const s = g.createLinearGradient(0, BY, 0, WL);
        s.addColorStop(0, '#090d30'); s.addColorStop(0.38, '#141a4e'); s.addColorStop(0.72, '#2a2f78'); s.addColorStop(1, '#5a4f9c');
        g.fillStyle = s; g.fillRect(BX, BY, BW, BH);
        // 天の川
        g.save(); g.translate(760, 190); g.rotate(-0.32);
        for (let i = 0; i < 26; i++) { const x = -900 + i * 74, y = Math.sin(i * 1.7) * 26, r = 90 + R() * 70, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(140,140,230,.07)'); q.addColorStop(1, 'rgba(140,140,230,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
        for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(215,220,255,${0.12 + R() * 0.3})`; const x = -950 + R() * 1900, y = (R() + R() + R() - 1.5) * 110; g.fillRect(x, y, 1.5, 1.5); }
        g.restore();
        for (let i = 0; i < 230; i++) { const x = BX + R() * BW, y = BY + Math.pow(R(), 1.25) * 540; g.fillStyle = `rgba(${R() < 0.3 ? '255,232,200' : '222,228,255'},${0.25 + R() * 0.5})`; g.beginPath(); g.arc(x, y, 0.7 + R() * 1.1, 0, TAU); g.fill(); }
        // 月
        { const mx = 262, my = 152; const h = g.createRadialGradient(mx, my, 20, mx, my, 190); h.addColorStop(0, 'rgba(255,240,200,.34)'); h.addColorStop(0.35, 'rgba(210,205,255,.12)'); h.addColorStop(1, 'rgba(200,200,255,0)'); g.fillStyle = h; g.fillRect(mx - 190, my - 190, 380, 380);
          const m = g.createRadialGradient(mx - 11, my - 12, 4, mx, my, 38); m.addColorStop(0, '#fffdf0'); m.addColorStop(0.7, '#ffeec2'); m.addColorStop(1, '#f0d29a'); g.fillStyle = m; g.beginPath(); g.arc(mx, my, 35, 0, TAU); g.fill();
          g.fillStyle = 'rgba(214,180,130,.28)'; for (const q of [[10, 6, 8], [-9, 13, 5], [13, -12, 4.5], [-2, -3, 4]]) { g.beginPath(); g.arc(mx + q[0], my + q[1], q[2], 0, TAU); g.fill(); } }
        paintMountains(g, false);
        // 家なみ
        const WALL = ['#4b4379', '#554573', '#3f4680', '#5a4a72'], ROOF = ['#2b2d62', '#3a2c5c', '#25365f', '#412f56'];
        g.fillStyle = '#191c47'; g.beginPath(); g.moveTo(BX, WL + 6); g.lineTo(BX, WL - 8); g.lineTo(395, WL - 8); g.quadraticCurveTo(440, WL - 6, 462, WL + 6); g.fill();
        g.beginPath(); g.moveTo(BX + BW, WL + 6); g.lineTo(BX + BW, WL - 8); g.lineTo(965, WL - 8); g.quadraticCurveTo(920, WL - 6, 898, WL + 6); g.fill();
        for (const b of houses) {
          const y = WL - 7, w = g.createLinearGradient(b.x, 0, b.x + b.w, 0); w.addColorStop(0, '#6a62a4'); w.addColorStop(0.25, WALL[b.hue]); w.addColorStop(1, '#2c2b60');
          g.fillStyle = 'rgba(10,12,40,.4)'; g.beginPath(); g.ellipse(b.x + b.w / 2 + 5, y + 2, b.w * 0.62, 4, 0, 0, TAU); g.fill();
          g.fillStyle = w; g.fillRect(b.x, y - b.h, b.w, b.h);
          g.fillStyle = ROOF[b.hue]; g.beginPath(); g.moveTo(b.x - 6, y - b.h + 2); g.lineTo(b.x + b.w * 0.28, y - b.h - b.roof); g.lineTo(b.x + b.w * 0.72, y - b.h - b.roof); g.lineTo(b.x + b.w + 6, y - b.h + 2); g.closePath(); g.fill();
          g.fillStyle = 'rgba(160,160,230,.38)'; g.beginPath(); g.moveTo(b.x - 6, y - b.h + 2); g.lineTo(b.x + b.w * 0.28, y - b.h - b.roof); g.lineTo(b.x + b.w * 0.72, y - b.h - b.roof); g.lineTo(b.x + b.w * 0.72, y - b.h - b.roof + 2.5); g.lineTo(b.x + b.w * 0.3, y - b.h - b.roof + 3); g.lineTo(b.x - 1, y - b.h + 2); g.closePath(); g.fill();
        }
        g.fillStyle = 'rgba(20,20,58,.85)'; for (const q of windows) g.fillRect(q.x, q.y, q.w, q.h);
        // 船つきばの石がき
        for (const [a, b] of [[BX, 452], [908, BX + BW]]) for (let x = a; x < b; x += 15 + R() * 9) { g.fillStyle = ['#39386f', '#434079', '#312f63'][Math.floor(R() * 3)]; rr(g, x, WL - 7, 13 + R() * 8, 9, 3); g.fill(); }

        // 湖
        const L = g.createLinearGradient(0, WL, 0, 1000); L.addColorStop(0, '#4d4a97'); L.addColorStop(0.10, '#33377f'); L.addColorStop(0.45, '#1b2160'); L.addColorStop(1, '#0c1140');
        g.fillStyle = L; g.fillRect(BX, WL, BW, BH);
        // 山と町の映りこみ（少しずつずれた帯）
        g.save(); g.beginPath(); g.rect(BX, WL, BW, 160); g.clip(); g.globalAlpha = 0.5;
        for (const p of PEAKS) { g.fillStyle = '#23285f'; g.beginPath(); const [c, h, w] = p; g.moveTo(c - w, WL); for (let k = 0; k <= 16; k++) { const u = k / 16; g.lineTo(c - w * (1 - u) * (1 - u * 0.25) + (k % 2 ? 7 : -7), WL + h / SQ * u); } for (let k = 16; k >= 0; k--) { const u = k / 16; g.lineTo(c + w * (1 - u) * (1 - u * 0.25) + (k % 2 ? 7 : -7), WL + h / SQ * u); } g.fill(); }
        g.restore();
        g.fillStyle = 'rgba(16,18,56,.55)'; for (const [a, b] of [[BX, 455], [905, BX + BW]]) for (let y = 0; y < 26; y += 4) g.fillRect(a - 10 + Math.sin(y) * 6, WL + y, b - a + 14 - y * 0.8, 2.6);
        for (let i = 0; i < 150; i++) { const d = Math.pow(R(), 1.4) * 330, y = WL + 6 + d, w = 20 + R() * 40 + d * 0.35; g.fillStyle = `rgba(${R() < 0.5 ? '120,126,214' : '10,13,52'},${0.06 + R() * 0.10})`; g.beginPath(); g.ellipse(BX + R() * BW, y, w, 0.8 + d * 0.008, 0, 0, TAU); g.fill(); }
      });
      const litTop = 380;
      const lit = api.layer(BW, WL - litTop, g => { g.translate(-BX, -litTop); paintMountains(g, true); });

      /* ---------- 焼きこみ: 手前の岸と桟橋 ---------- */
      const FT = 850, PIER = { x: 1158, y: 950 };
      const fore = api.layer(BW, BY + BH - FT, g => {
        g.translate(-BX, -FT);
        g.beginPath(); g.moveTo(BX, 1100); for (let x = BX; x <= BX + BW; x += 12) g.lineTo(x, shoreY(x) + 3 * Math.sin(x * 0.07)); g.lineTo(BX + BW, 1100); g.closePath();
        const s = g.createLinearGradient(0, 890, 0, 1060); s.addColorStop(0, '#2c4a66'); s.addColorStop(0.3, '#1c3352'); s.addColorStop(1, '#0c1634'); g.fillStyle = s; g.fill();
        g.save(); g.clip();
        for (let i = 0; i < 60; i++) { const x = BX + R() * BW, y = shoreY(x) + 14 + R() * 120, r = 8 + R() * 18, q = g.createRadialGradient(x - r * 0.3, y - r * 0.4, 1, x, y, r); q.addColorStop(0, 'rgba(110,140,175,.22)'); q.addColorStop(1, 'rgba(20,36,70,.0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r * 1.5, r * 0.8, 0, 0, TAU); g.fill(); }
        g.restore();
        // 草
        for (let i = 0; i < 520; i++) {
          const x = BX + R() * BW, y = shoreY(x) + 2 + Math.pow(R(), 0.8) * 130, h = 10 + R() * 16 + (y - 900) * 0.08, b = (R() - 0.5) * 12;
          g.strokeStyle = ['rgba(92,140,150,.55)', 'rgba(56,98,122,.7)', 'rgba(28,56,88,.85)', 'rgba(126,170,170,.35)'][Math.floor(R() * 4)]; g.lineWidth = 1.6 + R() * 1.8; g.lineCap = 'round';
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + b * 0.2, y - h * 0.6, x + b, y - h); g.stroke();
        }
        // 夜の小花
        for (let i = 0; i < 46; i++) { const x = BX + R() * BW, y = shoreY(x) + 14 + R() * 90; if (Math.abs(x - PIER.x) < 130) continue; const c = ['#8f8fe0', '#b79be6', '#8fc3e0'][i % 3]; g.fillStyle = c; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; g.beginPath(); g.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 3.4, 3, 0, TAU); g.fill(); } g.fillStyle = '#ffeab0'; g.beginPath(); g.arc(x, y, 2.1, 0, TAU); g.fill(); }
        // 桟橋
        const px = PIER.x, top = 898, wt = 104, wb = 150;
        for (const [x, y, w] of [[px - wt + 6, 930, 17], [px + wt - 6, 930, 17], [px - wt * 0.92, 896, 13], [px + wt * 0.92, 896, 13]]) { const q = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); q.addColorStop(0, '#8c6a72'); q.addColorStop(0.4, '#5d4560'); q.addColorStop(1, '#2d2446'); g.fillStyle = q; rr(g, x - w / 2, y - 26, w, 74, 5); g.fill(); g.fillStyle = '#a5838a'; g.beginPath(); g.ellipse(x, y - 25, w / 2, 3.6, 0, 0, TAU); g.fill(); }
        g.fillStyle = 'rgba(6,8,34,.55)'; g.beginPath(); g.moveTo(px - wt + 6, top + 12); g.lineTo(px + wt + 10, top + 12); g.lineTo(px + wb + 16, 1100); g.lineTo(px - wb + 4, 1100); g.fill();
        for (let i = 0; i < 11; i++) {
          const y0 = top + i * 15 + i * i * 0.7, y1 = top + (i + 1) * 15 + (i + 1) * (i + 1) * 0.7 - 2.5, u0 = (y0 - top) / 200, u1 = (y1 - top) / 200, a = lerp(wt, wb, u0), b = lerp(wt, wb, u1);
          const q = g.createLinearGradient(px - b, 0, px + b, 0); q.addColorStop(0, i % 2 ? '#a07a72' : '#93706e'); q.addColorStop(0.5, i % 2 ? '#765769' : '#6c5063'); q.addColorStop(1, '#43335a'); g.fillStyle = q;
          g.beginPath(); g.moveTo(px - a + (i % 3) * 2, y0); g.lineTo(px + a - (i % 2) * 3, y0); g.lineTo(px + b - (i % 2) * 3, y1); g.lineTo(px - b + (i % 3) * 2, y1); g.fill();
          g.fillStyle = 'rgba(255,220,200,.16)'; g.fillRect(px - a + 6, y0, a * 1.5, 1.6);
          g.fillStyle = 'rgba(30,20,50,.4)'; for (const d of [-0.86, 0.86]) { g.beginPath(); g.arc(px + a * d, (y0 + y1) / 2, 2, 0, TAU); g.fill(); }
        }
      });

      /* ---------- 小さな焼き絵 ---------- */
      const glow = PAL.slice(0, 7).map(c => api.layer(128, 128, g => {
        const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, rgba(c, 0.95)); q.addColorStop(0.18, rgba(c, 0.55)); q.addColorStop(0.45, rgba(c, 0.18)); q.addColorStop(1, rgba(c, 0));
        g.fillStyle = q; g.fillRect(0, 0, 128, 128);
      }, 1));
      const puff = api.layer(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(170,170,220,.5)'); q.addColorStop(0.5, 'rgba(150,150,210,.22)'); q.addColorStop(1, 'rgba(140,140,200,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }, 1);
      const hull = api.layer(180, 80, g => { // 舟。中心 (90, 44) が水面
        g.fillStyle = '#231a3c'; g.beginPath(); g.moveTo(14, 16); g.quadraticCurveTo(90, 40, 166, 12); g.quadraticCurveTo(90, 26, 14, 16); g.fill();
        const s = g.createLinearGradient(0, 14, 0, 56); s.addColorStop(0, '#b98867'); s.addColorStop(0.45, '#80584f'); s.addColorStop(1, '#3d2a47');
        g.fillStyle = s; g.beginPath(); g.moveTo(8, 12); g.quadraticCurveTo(90, 42, 172, 8); g.quadraticCurveTo(160, 48, 126, 53); g.lineTo(54, 53); g.quadraticCurveTo(20, 48, 8, 12); g.fill();
        g.strokeStyle = 'rgba(255,214,170,.65)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(9, 13); g.quadraticCurveTo(90, 42, 171, 9); g.stroke();
        g.strokeStyle = 'rgba(50,30,56,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(22, 31); g.quadraticCurveTo(90, 54, 158, 27); g.stroke();
        g.strokeStyle = 'rgba(255,214,170,.18)'; g.beginPath(); g.moveTo(23, 33.5); g.quadraticCurveTo(90, 56, 157, 29.5); g.stroke();
      }, 2);

      /* ---------- 光の描きため ---------- */
      const mkTrail = () => { const c = api.canvas(BW, BH), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, -BX, -BY); g.lineCap = 'round'; return { c, g, live: 0 }; };
      const fast = mkTrail(), slow = mkTrail();
      const bA = api.canvas(462, 286), gA = bA.getContext('2d'), bB = api.canvas(154, 96), gB = bB.getContext('2d');
      const refl = api.canvas(BW / 2, LAKE / 2), gR = refl.getContext('2d');
      const budC = api.canvas(400, 440), gBud = budC.getContext('2d');
      // 消していくときは、まだらに消す（うすい跡が残らず、火の粉がちらちらする）
      const mkFade = (gx, dens, a0, a1, wipe) => {
        const c = api.canvas(256, 256), q = c.getContext('2d'), im = q.createImageData(256, 256), d = im.data;
        for (let i = 0; i < d.length; i += 4) { const q0 = R(); d[i + 3] = q0 < wipe ? 255 : q0 < wipe + dens ? Math.round((a0 + R() * (a1 - a0)) * 255) : 0; }
        q.putImageData(im, 0, 0); return gx.createPattern(c, 'repeat');
      };
      fast.pat = mkFade(fast.g, 0.72, 0.1, 0.28, 0.028); slow.pat = mkFade(slow.g, 0.3, 0.1, 0.23, 0.014);
      const buckets = []; for (let i = 0; i < 2 * 13 * 3 * 3; i++) buckets.push([]);
      const ALPHA = [0.35, 0.68, 1], WID = [1.7, 2.8, 4.2];
      const seg = (tr, c, a, w, x0, y0, x1, y1) => { buckets[(tr * 13 + c) * 9 + a * 3 + w].push(x0, y0, x1, y1); };
      function fadeTrail(tr) {
        if (tr.live <= 0) return;
        const g = tr.g; tr.live--;
        if (tr.live === 0) { g.clearRect(BX, BY, BW, BH); return; }
        const ox = Math.floor(rand() * 256), oy = Math.floor(rand() * 256);
        g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = tr.pat; g.translate(ox, oy); g.fillRect(BX - ox, BY - oy, BW, BH); g.restore();
      }
      function flushBuckets() {
        for (let i = 0; i < buckets.length; i++) {
          const b = buckets[i]; if (!b.length) continue;
          const tr = i < 117 ? fast : slow, k = i % 117, g = tr.g; tr.live = i < 117 ? 80 : 210;
          g.strokeStyle = PAL[Math.floor(k / 9)]; g.globalAlpha = ALPHA[Math.floor(k / 3) % 3]; g.lineWidth = WID[k % 3];
          g.beginPath(); for (let j = 0; j < b.length; j += 4) { g.moveTo(b[j], b[j + 1]); g.lineTo(b[j + 2], b[j + 3] + 0.01); } g.stroke(); b.length = 0;
        }
      }

      /* ---------- 状態 ---------- */
      let t = 0, shots = 0, rush = 0, lastTap = -9, lastShape = -1, joy = 0, hop = 0, hopV = 0, cheer = 0, breeze = 0, dim = 0;
      let tick = 0, amb = 0, lookX = 0, lookY = -0.4, tx = 600, ty = 300, fin = -1, finDone = 0, shoot = { t: -1, wait: 4, x: 0, y: 0 }, sparkler = 0, fallOn = 0, wasFall = 0, dragAcc = 0, dragWait = 0;
      const P = [], MAXP = 1700, shells = [], flashes = [], motes = [], pips = [], fountains = [], ripples = [], smoke = [], later = [];
      const boats = [174, 428, 683, 938, 1192].map((x, i) => ({ x, y: [742, 768, 750, 772, 744][i], c: i + 1, dy: 0, vy: 0, tilt: 0, vt: 0, ph: i * 1.7, glow: 0 }));
      const lanterns = []; for (let i = 0; i < NL; i++) { const x = CX + (i - (NL - 1) / 2) * 97; lanterns.push({ x, y: ropeY(x), on: 0, v: 0, c: 0, res: false, a: 0, va: 0, pop: 0, ph: i * 0.9 }); }
      const people = []; for (let i = 0; i < 18; i++) { const left = i % 2 === 0, k = Math.floor(i / 2); people.push({ x: left ? 432 - k * 47 - R() * 14 : 930 + k * 47 + R() * 14, v: 0, hop: R(), c: ['#e08a9a', '#8fb6e8', '#e8c07a', '#93cfa8', '#c0a0e4'][i % 5], s: 0.85 + R() * 0.35 }); }
      const twinkles = []; for (let i = 0; i < 34; i++) twinkles.push({ x: BX + R() * BW, y: BY + 20 + Math.pow(R(), 1.2) * 460, r: 1.6 + R() * 1.6, ph: R() * 6, sp: 0.8 + R() * 1.6 });
      const glints = []; for (let i = 0; i < 90; i++) { const d = Math.pow(R(), 1.3) * 280; glints.push({ x: BX + R() * BW, d, w: 9 + d * 0.13 + R() * 14, ph: R() * 6, sp: 0.7 + R() * 1.3 }); }
      const reeds = []; for (let i = 0; i < 17; i++) { const left = i < 11; reeds.push({ x: left ? -210 + i * 34 + R() * 20 : 1330 + (i - 11) * 46 + R() * 20, h: 120 + R() * 110 - (left ? Math.max(0, i - 6) * 15 : 0), ph: R() * 6, k: R(), a: 0, va: 0 }); }
      const water = sfx.hold({ type: 'noise', kind: 'bandpass', f: 2600, q: 0.6, vol: 0 });

      /* ---------- 火の粉 ---------- */
      function spawn(o) { if (P.length < MAXP) P.push(o); }
      function star(x, y, vx, vy, o) { // o: k g life c1 c2 sw c3 w slow tw base
        spawn({ x, y, vx, vy, k: o.k, g: o.g, t: 0, life: o.life, c1: o.c1, c2: o.c2 === undefined ? o.c1 : o.c2, sw: o.sw || 9, hot: o.hot === undefined ? 0.07 : o.hot, w: o.w === undefined ? 1 : o.w, slow: o.slow ? 1 : 0, tw: o.tw || 0, base: o.base || 0, dim: o.dimmer ? 1 : 0 });
      }
      const flash = (x, y, c, i, r) => { if (flashes.length > 9) flashes.shift(); flashes.push({ x, y, c, i, r, t: 0 }); };
      const ripple = (x, y, r, c, a) => { if (ripples.length > 44) ripples.shift(); ripples.push({ x, y, r, c, a, t: 0 }); };

      function sphere(n, fn) { const rot = rand() * TAU; for (let i = 0; i < n; i++) { const z = 1 - 2 * (i + 0.5) / n, a = i * GOLDEN + rot, s = Math.sqrt(1 - z * z); fn(s * Math.cos(a), s * Math.sin(a), i); } }

      // 形: 0 柳 / 1 菊 / 2 輪 / 3 花 / 4 星
      const shapeAt = y => y < 165 ? 0 : y < 300 ? 1 : y < 415 ? 2 : y < 520 ? 3 : 4;
      function burst(s) {
        const { x, y, c, shape, size, slowTap, quick } = s, L = c + 7, up = clamp((WL - y) / WL, 0, 1), room = clamp((MAXP - P.length) / 500, 0.25, 1);
        const R0 = lerp(118, 222, up) * size, n = q => Math.max(10, Math.round(q * room));
        // まわりに漂う火の粉を押しのける
        for (const p of P) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy); if (d < R0 * 1.1 && d > 1 && !p.base) { const f = 210 * (1 - d / (R0 * 1.1)); p.vx += dx / d * f; p.vy += dy / d * f; } }
        const tilt = range(-0.35, 0.35);
        if (shape === 0) {
          sphere(n(slowTap ? 104 : 78), (dx, dy) => { const v = R0 * 1.02 * 1.5 * range(0.88, 1.06); star(x, y, dx * v, dy * v - 40, { k: 1.5, g: slowTap ? 125 : 105, life: range(2.1, 2.9) * (slowTap ? 1.2 : 1), c1: slowTap ? 6 : L, c2: slowTap ? 2 : c, sw: 0.75, w: 1, slow: 1, tw: 0.45 }); });
          sphere(n(20), (dx, dy) => star(x, y, dx * R0 * 0.8, dy * R0 * 0.8, { k: 2.6, g: 40, life: range(0.8, 1.1), c1: c, w: 2 }));
        } else if (shape === 1) {
          const c2 = slowTap ? (c % 5) + 1 : c;
          sphere(n(132), (dx, dy) => { const v = R0 * 2.5 * range(0.95, 1.04); star(x, y, dx * v, dy * v, { k: 2.5, g: 62, life: range(1.35, 1.75), c1: c, c2, sw: 0.62, w: 2, tw: 0.75 }); });
          sphere(n(46), (dx, dy) => { const v = R0 * 0.46 * 2.5; star(x, y, dx * v, dy * v, { k: 2.5, g: 58, life: range(1.2, 1.5), c1: L, w: 2, tw: 0.8 }); });
        } else if (shape === 2) {
          const ring = (k, sq, a, cc, m, w) => { for (let i = 0; i < m; i++) { const q0 = i / m * TAU, q = q0 - (1 - sq) * 0.33 * Math.sin(2 * q0) * -1, ex = Math.cos(q) * k, ey = Math.sin(q) * k * sq, v = R0 * 2.4; star(x, y, (ex * Math.cos(a) - ey * Math.sin(a)) * v, (ex * Math.sin(a) + ey * Math.cos(a)) * v, { k: 2.4, g: 48, life: range(1.45, 1.6), c1: cc, w, tw: 0.86 }); } };
          ring(1.02, 1, 0, c, n(52), 2); ring(1.34, 0.42, tilt - 0.25, (c + 2) % 5 + 1, n(34), 1); ring(0.56, 1, 0, L, n(26), 2);
          sphere(n(26), (dx, dy) => star(x, y, dx * R0 * 0.7, dy * R0 * 0.7, { k: 2.6, g: 45, life: range(1, 1.3), c1: 0, c2: 6, sw: 0.3, w: 1 }));
        } else if (shape === 3) {
          const m = n(120), rot = tilt - Math.PI / 2;
          for (let i = 0; i < m; i++) { const q = i / m * TAU, r = 0.42 + 0.62 * Math.pow(Math.abs(Math.cos(q * 2.5)), 0.7), v = R0 * 2.3 * 1.08 * r; star(x, y, Math.cos(q + rot) * v, Math.sin(q + rot) * v, { k: 2.3, g: 42, life: range(1.55, 1.75), c1: c, w: 2, tw: 0.85 }); if (i % 2) star(x, y, Math.cos(q + rot) * v * 0.66, Math.sin(q + rot) * v * 0.66, { k: 2.3, g: 42, life: range(1.4, 1.6), c1: L, w: 1, tw: 0.85 }); }
          sphere(n(30), (dx, dy) => star(x, y, dx * R0 * 0.52, dy * R0 * 0.52, { k: 2.3, g: 42, life: range(1.4, 1.7), c1: c === 2 ? 0 : 2, w: 2 }));
        } else {
          const m = 10, per = Math.round(n(110) / m), rot = tilt * 0.6 - Math.PI / 2, pt = i => { const a = rot + i * Math.PI / 5, r = i % 2 ? 0.46 : 1.12; return [Math.cos(a) * r, Math.sin(a) * r]; };
          for (let i = 0; i < m; i++) { const a = pt(i), b = pt(i + 1); for (let j = 0; j < per; j++) { const u = j / per, v = R0 * 2.4; star(x, y, lerp(a[0], b[0], u) * v, lerp(a[1], b[1], u) * v, { k: 2.4, g: 36, life: range(1.5, 1.65), c1: c, c2: 6, sw: 0.95, w: 2, tw: 0.86 }); } }
          sphere(n(24), (dx, dy) => star(x, y, dx * R0 * 0.8, dy * R0 * 0.8, { k: 2.4, g: 36, life: range(1.1, 1.4), c1: L, w: 1 }));
        }
        if (quick) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + tilt, d = R0 * range(0.55, 0.95); later.push({ t: 0.42 + i * 0.07, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d + 12, c: ((c + i) % 5) + 1 }); }
        flash(x, y, c, (0.7 + size * 0.4) * (quick ? 0.5 : 1), 380 + R0 * 1.7);
        for (let i = 0; i < 4; i++) { if (smoke.length > 34) smoke.shift(); const a = rand() * TAU; smoke.push({ x: x + Math.cos(a) * R0 * 0.35, y: y + Math.sin(a) * R0 * 0.3, r: R0 * range(0.4, 0.6), t: 0, life: range(3, 4.6), vx: 16 + a, c }); }
        // 提灯の綱・草・舟がゆれる
        for (const l of lanterns) { const dx = l.x - x, d = Math.hypot(dx, l.y - y) + 60; l.va += Math.sign(dx || 1) * 260 / d * size; }
        cheer = Math.min(1.4, cheer + 0.9); joy = Math.max(joy, 0.75); tx = x; ty = y; breeze = Math.min(1, breeze + 0.25); if (hop === 0) hopV = 120;
        const f = NOTE[c - 1] * (up > 0.5 ? 2 : 1);
        sfx.tone({ f: 96, to: 46, dur: 0.42, vol: 0.2 * Math.min(1.1, size) }); sfx.noise({ f: 620, to: 120, dur: 0.5, kind: 'lowpass', vol: 0.12 });
        sfx.tone({ f, dur: 0.9, type: 'triangle', vol: 0.075, delay: 0.03 }); sfx.tone({ f: f * 1.5, dur: 0.7, vol: 0.035, delay: 0.1 });
        if (shape === 0) sfx.noise({ f: 5200, to: 2600, dur: 1.6, kind: 'bandpass', q: 0.7, vol: 0.03, delay: 0.2, attack: 0.3 }); else sfx.noise({ f: 3800, dur: 0.5, kind: 'bandpass', q: 0.8, vol: 0.025, delay: 0.25, attack: 0.1 });
        reward(x, y, c, 0.3);
      }
      function mini(q) { for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, v = range(120, 165); star(q.x, q.y, Math.cos(a) * v, Math.sin(a) * v, { k: 3, g: 50, life: range(0.55, 0.8), c1: q.c, w: 1, tw: 0.5 }); } flash(q.x, q.y, q.c, 0.22, 170); sfx.tone({ f: NOTE[q.c - 1] * 4, dur: 0.22, vol: 0.03 }); }

      // 花火ひとつにつき、いちばん近い消えた提灯へ光がひとつ飛んでいく
      function reward(x, y, c, delay) {
        if (fin >= 0) return;
        let b = null, bd = 1e9; for (const l of lanterns) if (!l.res) { const d = Math.abs(l.x - x); if (d < bd) { bd = d; b = l; } }
        if (!b) return; b.res = true; motes.push({ x0: x, y0: y, x, y, px: x, py: y, l: b, c, t: -delay, T: 0.85 });
      }
      function launch(x, y) {
        const gap = t - lastTap; lastTap = t; rush = gap < 0.55 ? rush + 1 : 0;
        let b = boats[0]; for (const q of boats) if (Math.abs(q.x - x) < Math.abs(b.x - x)) b = q;
        const shape = shapeAt(y), up = clamp((WL - y) / WL, 0, 1);
        shells.push({ x0: b.x, y0: b.y - 34, x1: x, y1: y, x: b.x, y: b.y - 34, px: b.x, py: b.y - 34, t: 0, T: 0.46 + 0.3 * up, c: b.c, shape, size: lerp(0.78, 1.14, clamp((gap - 0.25) / 1.3, 0, 1)), slowTap: gap > 1.5, quick: rush >= 2 });
        shots++; lastShape = shape; tx = x; ty = y; b.vy += 95; b.vt += (b.x < x ? -1 : 1) * 1.2; b.glow = 1;
        if (pips.length > 20) pips.shift(); pips.push({ x, y, t: 0, T: shells[shells.length - 1].T, c: b.c });
        for (let i = 0; i < 12; i++) star(b.x, b.y - 32, range(-70, 70), range(-190, -60), { k: 2.4, g: 260, life: range(0.25, 0.5), c1: 6, c2: 7, sw: 0.18, w: 0 });
        flash(b.x, b.y - 30, 6, 0.4, 170); ripple(b.x, b.y + 12, 90, b.c, 0.7);
        sfx.tone({ f: 330 + b.c * 20, to: 980 + up * 500, dur: 0.46 + 0.3 * up, vol: 0.035, attack: 0.05 }); sfx.tone({ f: 170, to: 90, dur: 0.14, vol: 0.13 }); sfx.tone({ f: NOTE[b.c - 1] * 2, dur: 0.16, type: 'triangle', vol: 0.05 });
      }
      function fountain(x, y) {
        shots++; tx = x; ty = y - 90; let c = 1, bd = 1e9; for (const q of boats) { const d = Math.abs(q.x - x); if (d < bd) { bd = d; c = q.c; } }
        for (const q of boats) if (Math.abs(q.x - x) < 78 && Math.abs(q.y - 14 - y) < 52) { q.vy += 120; q.glow = 1; x = q.x; y = q.y - 30; }
        ripple(x, y, 80, c, 1); ripple(x, y, 140, 6, 0.7);
        let f = null; for (const q of fountains) if (Math.hypot(q.x - x, (q.y - y) * 1.6) < 85) f = q;
        if (f) { f.pow = Math.min(1.75, f.pow + 0.24); f.t = Math.min(f.t, 0.12); f.T = 1.7; }
        else { if (fountains.length > 7) fountains.shift(); f = { x, y, c, t: 0, T: 1.6, pow: 1, s: lerp(0.8, 1.3, clamp((y - WL) / 270, 0, 1)), n: shots }; fountains.push(f); }
        for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + range(-0.8, 0.8), v = range(120, 300); star(x, y, Math.cos(a) * v, Math.sin(a) * v, { k: 0.8, g: 520, life: 0.8, c1: 6, c2: c, sw: 0.2, w: 1, base: y + 4 }); }
        flash(x, y - 60, c, 0.5, 320); cheer = Math.min(1.2, cheer + 0.5); joy = Math.max(joy, 0.7);
        sfx.noise({ f: 1500, to: 3600, dur: 1.3, kind: 'bandpass', q: 0.8, vol: 0.05, attack: 0.18 }); for (let i = 0; i < 4; i++) sfx.tone({ f: NOTE[(c - 1 + i) % 5] * 2 * (1 + (i > 2 ? 1 : 0)) * (f.pow > 1.3 ? 1.5 : 1), dur: 0.3, type: 'triangle', vol: 0.05, delay: i * 0.09 });
        reward(x, y - 150 * f.pow, c, 0.45);
      }
      function ground(x, y) {
        tx = x; ty = y - 40;
        for (const q of reeds) { const d = Math.abs(q.x - x); if (d < 260) q.va += (q.x < x ? -1 : 1) * 2.2 * (1 - d / 260); }
        for (let i = 0; i < 20; i++) { const a = rand() * TAU, v = range(60, 230); star(x, y - 6, Math.cos(a) * v, Math.sin(a) * v - 60, { k: 3.2, g: 170, life: range(0.3, 0.75), c1: i % 3 ? 6 : 0, c2: 7, sw: 0.3, w: i % 4 ? 0 : 1, tw: 0.3 }); }
        flash(x, y, 6, 0.35, 200); sfx.tone({ f: api.pick(NOTE) * 2, dur: 0.28, type: 'triangle', vol: 0.08 }); sfx.noise({ f: 4200, dur: 0.16, vol: 0.04 });
        if (Math.abs(x - PIER.x) < 95 && Math.abs(y - PIER.y + 70) < 110) { hopV = 330; joy = 1.6; sparkler = 2.2; }
      }
      function touch(x, y) {
        if (y > shoreY(x) || (Math.abs(x - PIER.x) < 105 && y > PIER.y - 150)) return ground(x, y);
        if (y > WL + 4) return fountain(x, y);
        for (const l of lanterns) if (Math.hypot(l.x - x, l.y + 28 - y) < 52) { l.va += (x < l.x ? 1 : -1) * 4; l.pop = Math.max(l.pop, 0.34); }
        // のぼっている玉に触ったら、その場でぱっと開く
        for (const s of shells) if (s.t > 0.05 && Math.hypot(s.x - x, s.y - y) < 78) { s.x1 = x; s.y1 = y; s.t = s.T; s.shape = shapeAt(y); lastTap = t; shots++; return undefined; }
        return launch(x, Math.max(36, y));
      }

      /* ---------- おおとり: 大しだれと光の滝 ---------- */
      const APEX = [CX, 196];
      function finale(dt) {
        const a = fin; fin += dt; const at = q => a < q && fin >= q;
        dim = lerp(dim, fin < 2.15 ? 0.42 : 0, 0.06);
        for (let i = 0; i < NL; i++) {
          const l = lanterns[i], k = Math.abs(i - (NL - 1) / 2);
          if (at(0.1 + i * 0.05)) { l.pop = 1; l.va += i % 2 ? 1.4 : -1.4; sfx.tone({ f: NOTE[i % 5] * (1 + Math.floor(i / 5)), dur: 0.4, type: 'triangle', vol: 0.06 }); }
          if (at(0.95 + k * 0.045)) { shells.push({ fin: true, x0: l.x, y0: l.y + 26, x1: APEX[0], y1: APEX[1], x: l.x, y: l.y + 26, px: l.x, py: l.y + 26, t: 0, T: 2.1 - 0.95 - k * 0.045, c: l.c, bow: (i - (NL - 1) / 2) * 26 }); flash(l.x, l.y + 20, l.c, 0.3, 200); }
        }
        if (at(0.95)) sfx.tone({ f: 196, to: 880, dur: 1.1, vol: 0.07, attack: 0.3 });
        if (at(2.15)) {
          const [x, y] = APEX; if (P.length > MAXP - 420) P.splice(0, P.length - MAXP + 420); sphere(250, (dx, dy, i) => { const li = clamp(Math.floor((dx + 1) / 2 * NL), 0, NL - 1), v = range(505, 560); star(x, y, dx * v * 1.12, dy * v * 0.9 - 46, { k: 1.12, g: 104, life: range(3.7, 4.7), c1: lanterns[li].c, c2: i % 3 ? 6 : 2, sw: range(0.95, 1.35), w: 2, slow: 1, tw: 0.5, hot: 0.12 }); });
          sphere(70, (dx, dy) => star(x, y, dx * 420, dy * 420, { k: 2.4, g: 60, life: range(1.4, 1.9), c1: 0, c2: 6, sw: 0.5, w: 2 }));
          flash(x, y, 6, 1.7, 1250); flash(x, y, lanterns[1].c, 0.9, 1000); flash(x, y, lanterns[NL - 2].c, 0.9, 1000);
          for (const l of lanterns) l.va += (l.x < CX ? -1 : 1) * 1.8;
          joy = 6; hopV = 380; cheer = 6; tx = x; ty = y + 120;
          sfx.tone({ f: 82, to: 38, dur: 0.9, vol: 0.3 }); sfx.noise({ f: 700, to: 90, dur: 1.1, kind: 'lowpass', vol: 0.16 });
          [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => sfx.tone({ f, dur: 2.2, type: i < 3 ? 'triangle' : 'sine', vol: 0.06, delay: 0.05 + i * 0.09, attack: 0.03 }));
          api.spark(x, y); finDone++;
        }
        // 滝: まん中から両はしへ火がつき、最後はまん中から消える
        const on = clamp((fin - 2.35) / 1.0, 0, 1) * 925, off = clamp((fin - 6.1) / 1.1, 0, 1) * 925;
        fallOn = on > off ? 1 : 0;
        if (fallOn) {
          for (let i = 0, m = 2 + Math.round(8 * (on - off) / 925); i < m; i++) { const d = off + rand() * (on - off), s = rand() < 0.5 ? -1 : 1, x = CX + s * d, l = lanterns[clamp(Math.round((x - CX) / 97 + (NL - 1) / 2), 0, NL - 1)], q = rand(); star(x, ropeY(x) + 4, range(-7, 7), range(10, 90), { k: 0.55, g: 150, life: 2.4, c1: q < 0.5 ? l.c + 7 : 6, c2: q < 0.3 ? l.c : q < 0.7 ? 6 : 2, sw: range(0.4, 0.9), w: q > 0.9 ? 1 : 0, slow: i % 3 === 0, base: WL + 6 + rand() * 16, hot: 0.04, dimmer: i % 3 === 0 }); }
          if (on < 925) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) star(CX + s * on, ropeY(CX + s * on), s * range(0, 190), range(-170, 60), { k: 1.6, g: 260, life: range(0.4, 0.8), c1: 6, c2: 2, sw: 0.25, w: i });
        }
        // しだれが落ちるころ、5そうの舟から色ちがいの菊がならんで開く
        for (let i = 0; i < 5; i++) if (at(4.0 + i * 0.17)) { const b = boats[i]; b.vy += 95; b.glow = 1; shells.push({ x0: b.x, y0: b.y - 34, x1: CX + (i - 2) * 232, y1: 250 - (2 - Math.abs(i - 2)) * 62, x: b.x, y: b.y - 34, px: b.x, py: b.y - 34, t: 0, T: 0.72, c: b.c, shape: 1, size: 0.86, slowTap: false, quick: false }); flash(b.x, b.y - 30, 6, 0.4, 170); sfx.tone({ f: NOTE[i], to: NOTE[i] * 2.5, dur: 0.6, vol: 0.04 }); }
        if (fin > 2.6 && fin < 6) { joy = Math.max(joy, 1); cheer = Math.max(cheer, 1.1); if (hop === 0) hopV = 230; }
        for (const l of lanterns) if (fin > 5.2) l.on = 0;
        if (fin > 6.6) { fin = -1; for (const l of lanterns) { l.res = false; l.on = 0; } }
      }

      /* ---------- 進める ---------- */
      function update(dt) {
        t += dt; dragWait = Math.max(0, dragWait - dt);
        tick ^= 1; fadeTrail(tick ? fast : slow); // 1コマおきに交互に消す（軽くするため）
        for (let i = shells.length - 1; i >= 0; i--) {
          const s = shells[i]; s.t += dt; const u = clamp(s.t / s.T, 0, 1); s.px = s.x; s.py = s.y;
          if (s.fin) { const e = u * u * (3 - 2 * u); s.x = lerp(s.x0, s.x1, e) + Math.sin(u * Math.PI) * s.bow; s.y = lerp(s.y0, s.y1, u * (2 - u)); }
          else { const e = 1 - (1 - u) * (1 - u); s.x = lerp(s.x0, s.x1, e) + Math.sin(s.t * 26) * 2.2 * (1 - u); s.y = lerp(s.y0, s.y1, e); }
          const a = u > 0.86 && !s.fin ? 0 : 2; seg(0, s.fin ? s.c : 6, a, 2, s.px, s.py, s.x, s.y); if (s.fin) seg(0, 0, 1, 0, s.px, s.py, s.x, s.y);
          if (rand() < 0.7) star(s.x, s.y, range(-22, 22), range(0, 60), { k: 2, g: 130, life: range(0.25, 0.6), c1: s.fin ? s.c : 6, c2: 7, sw: 0.22, w: 0, tw: 0.3 });
          if (u >= 1) { shells.splice(i, 1); if (!s.fin) { s.x = s.x1; s.y = s.y1; burst(s); } }
        }
        for (let i = later.length - 1; i >= 0; i--) if ((later[i].t -= dt) <= 0) { mini(later[i]); later.splice(i, 1); }
        for (let i = fountains.length - 1; i >= 0; i--) {
          const f = fountains[i]; f.t += dt; const u = f.t / f.T; if (u >= 1) { fountains.splice(i, 1); continue; }
          const e = Math.min(1, f.t / 0.2) * (1 - smooth((u - 0.6) / 0.4)), m = f.pow > 1.3 ? 3 : 2;
          for (let j = 0; j < m; j++) { const a = -Math.PI / 2 + (rand() + rand() - 1) * (0.24 + 0.2 * f.pow) + Math.sin(f.t * 7 + f.n) * 0.05, v = (300 + 215 * e * range(0.7, 1)) * Math.sqrt(f.pow) * f.s; star(f.x + range(-4, 4), f.y - 4, Math.cos(a) * v, Math.sin(a) * v, { k: 0.5, g: 430 * f.s, life: 2.2, c1: 6, c2: j % 2 ? f.c : f.c + 7, sw: range(0.1, 0.26), w: 1, base: f.y + range(2, 20), hot: 0.02 }); }
        }
        for (let i = motes.length - 1; i >= 0; i--) {
          const m = motes[i]; m.t += dt; if (m.t < 0) continue;
          const u = clamp(m.t / m.T, 0, 1), e = smooth(u), l = m.l, lx = l.x + Math.sin(l.a) * 26, ly = l.y + 28; m.px = m.x; m.py = m.y;
          m.x = lerp(m.x0, lx, e) + Math.sin(u * Math.PI) * (l.x < m.x0 ? 60 : -60); m.y = lerp(m.y0, ly, u * u) - Math.sin(u * Math.PI) * 40;
          seg(0, m.c, 2, 2, m.px, m.py, m.x, m.y); if (rand() < 0.5) star(m.x, m.y, range(-20, 20), range(-10, 30), { k: 2, g: 60, life: 0.4, c1: m.c + 7, w: 0 });
          if (u >= 1) { l.on = 1; l.c = m.c; l.pop = 1; l.va += range(-1.6, 1.6); flash(l.x, l.y + 26, m.c, 0.25, 190); let n = 0; for (const q of lanterns) n += q.on; sfx.tone({ f: NOTE[(n - 1) % 5] * (2 + 2 * Math.floor((n - 1) / 5)), dur: 0.5, type: 'triangle', vol: 0.06 }); motes.splice(i, 1); }
        }
        // 火の粉
        for (let i = P.length - 1; i >= 0; i--) {
          const p = P[i]; p.t += dt; const ox = p.x, oy = p.y, d = 1 - p.k * dt;
          p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          const u = p.t / p.life;
          if (u >= 1 || (p.base && p.vy > 0 && p.y > p.base) || p.y > 1010) { if (p.base && rand() < 0.16) ripple(p.x, p.base, 9 + rand() * 12, p.c2, 0.7); P[i] = P[P.length - 1]; P.pop(); continue; }
          if (p.tw && u > p.tw && rand() < 0.62) continue;
          const c = p.t < p.hot ? 0 : p.t < p.sw ? p.c1 : p.c2;
          seg(p.slow, u > 0.9 && !p.base ? 7 : c, u > 0.86 ? 0 : p.dim ? 0 : u > 0.62 ? 1 : 2, u > 0.7 && p.w ? p.w - 1 : p.w, ox, oy, p.x, p.y);
        }
        flushBuckets();
        // 灯りがぜんぶともったら
        if (fin < 0) { dim = lerp(dim, 0, 0.05); fallOn = 0; let all = true; for (const l of lanterns) if (!l.on || l.pop > 0.35) all = false; if (all) fin = 0; }
        if (fin >= 0) finale(dt);
        if (fallOn || wasFall) water.set({ vol: fallOn ? 0.055 : 0, f: 2400 + Math.sin(t * 2) * 300 }); wasFall = fallOn;

        { let fl = 0; for (const q of flashes) if (q.r > 220) fl += q.i * Math.pow(1 - clamp(q.t / 1.6, 0, 1), 2.2); fl = Math.min(1, fl); amb += (fl - amb) * (fl > amb ? 0.22 : 0.045); }
        for (const q of flashes) q.t += dt; while (flashes.length && flashes[0].t > 1.6) flashes.shift();
        for (let i = pips.length - 1; i >= 0; i--) if ((pips[i].t += dt) > pips[i].T + 0.05) pips.splice(i, 1);
        for (let i = ripples.length - 1; i >= 0; i--) if ((ripples[i].t += dt * (ripples[i].r > 40 ? 1 : 2)) > 1.3) ripples.splice(i, 1);
        for (let i = smoke.length - 1; i >= 0; i--) { const q = smoke[i]; q.t += dt; q.x += q.vx * dt; q.y -= 5 * dt; q.r += 14 * dt; if (q.t > q.life) smoke.splice(i, 1); }
        for (const b of boats) { b.vy += (-b.dy * 60 - b.vy * 5) * dt; b.dy += b.vy * dt; b.vt += (-b.tilt * 45 - b.vt * 3.4) * dt; b.tilt += b.vt * dt; b.glow = Math.max(0, b.glow - dt * 1.5); }
        let on = 0;
        for (const l of lanterns) { l.va += (-l.a * 26 - l.va * 1.7 + Math.sin(t * 1.1 + l.ph) * 0.7 * (1 + breeze)) * dt; l.a = clamp(l.a + l.va * dt, -0.9, 0.9); l.v += (l.on - l.v) * (l.on ? 0.2 : 0.025); l.pop = Math.max(0, l.pop - dt * 2); on += l.on; }
        breeze = Math.max(0, breeze - dt * 0.4); cheer = Math.max(0, cheer - dt);
        const wt = fin >= 0 ? NW : Math.round(9 + (NW - 9) * on / NL); for (const q of windows) { const g = q.rank < wt ? 1 : 0; q.v += (g - q.v) * (g ? 0.07 : 0.012); }
        const pt = fin >= 0 ? 18 : 3 + Math.round(15 * on / NL); for (let i = 0; i < people.length; i++) { const q = people[i], g = i < pt ? 1 : 0; q.v += (g - q.v) * (g ? 0.1 : 0.02); }
        for (const q of reeds) { q.va += (-q.a * 14 - q.va * 1.5 + Math.sin(t * 0.9 + q.ph) * 0.5 * (1 + breeze * 2)) * dt; q.a = clamp(q.a + q.va * dt, -0.8, 0.8); }
        hopV -= 1500 * dt; hop += hopV * dt; if (hop <= 0) { hop = 0; hopV = 0; } joy = Math.max(0, joy - dt * 1.1); sparkler = Math.max(0, sparkler - dt);
        if (sparkler > 0 && P.length < MAXP - 200) for (let i = 0; i < 2; i++) { const a = rand() * TAU, v = range(60, 190); star(PIER.x - 66, PIER.y - 118 - hop, Math.cos(a) * v, Math.sin(a) * v, { k: 3, g: 160, life: range(0.2, 0.5), c1: 0, c2: 2, sw: 0.12, w: 0, tw: 0.4 }); }
        if (t - lastTap > 3 && fin < 0) { tx = lerp(tx, 600 + Math.sin(t * 0.5) * 420, 0.03); ty = lerp(ty, 260 + Math.sin(t * 0.33) * 160, 0.03); }
        lookX = lerp(lookX, clamp((tx - PIER.x) / 420, -1, 1), 0.12); lookY = lerp(lookY, clamp((ty - PIER.y + 80) / 420, -1, 1), 0.12);
        if (shoot.t < 0) { if ((shoot.wait -= dt) < 0) { shoot.t = 0; shoot.x = range(250, 1150); shoot.y = range(40, 200); shoot.d = rand() < 0.5 ? -1 : 1; } } else if ((shoot.t += dt) > 0.9) { shoot.t = -1; shoot.wait = range(6, 12); }
      }

      /* ---------- 描く ---------- */
      const spr = (g, c, x, y, r, a) => { g.globalAlpha = a > 1 ? 1 : a; g.drawImage(glow[c > 6 ? c - 7 : c], x - r, y - r, r * 2, r * 2); };
      function lantern(g, l) {
        const x = l.x, y = l.y, k = 1 + 0.22 * Math.sin(l.pop * Math.PI), a = l.a, on = l.v, c = l.c || 1;
        g.save(); g.translate(x, y); g.rotate(a);
        g.strokeStyle = '#5a5088'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 9); g.stroke(); g.translate(0, 28); g.scale(k, k);
        if (on > 0.02) { g.globalCompositeOperation = 'lighter'; const fl = 0.55 + 0.06 * Math.sin(t * 7 + l.ph * 3); spr(g, c, 0, 0, 62 + l.pop * 40, on * fl); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
        const base = g.createRadialGradient(-6, -7, 1, 0, 0, 21); base.addColorStop(0, '#8c86c4'); base.addColorStop(0.6, '#605a9c'); base.addColorStop(1, '#3f3a78');
        g.fillStyle = base; g.beginPath(); g.ellipse(0, 0, 16.5, 19, 0, 0, TAU); g.fill();
        if (on > 0.02) { g.globalAlpha = on; const q = g.createRadialGradient(-2, 3, 1, 0, 0, 21); q.addColorStop(0, '#fffdf0'); q.addColorStop(0.42, PAL[c + 7]); q.addColorStop(1, PAL[c]); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 16.5, 19, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
        g.strokeStyle = 'rgba(40,30,90,.28)'; g.lineWidth = 1.3; g.beginPath(); for (const q of [-9, -3, 3, 9]) { const w = 16 * Math.sqrt(1 - q * q / 361); g.moveTo(-w, q); g.quadraticCurveTo(0, q + 3.4, w, q); } g.stroke();
        g.fillStyle = '#3b2f5c'; g.fillRect(-8, -21.5, 16, 5); g.fillRect(-7, 16.5, 14, 4.5); g.fillStyle = on > 0.3 ? PAL[c] : '#5a5088'; g.fillRect(-1.2, 21, 2.4, 9);
        g.restore();
      }
      function boat(g, b, li) {
        const bob = Math.sin(t * 1.3 + b.ph) * 2.6, y = b.y + bob + b.dy, a = b.tilt * 0.16 + Math.sin(t * 0.9 + b.ph) * 0.02;
        g.save(); g.globalAlpha = 0.5; g.fillStyle = '#070a2c'; g.beginPath(); g.ellipse(b.x + 4, b.y + 13, 74, 9, 0, 0, TAU); g.fill();
        g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const w = Math.sin(t * 2.2 + i * 1.4 + b.ph) * (3 + i); g.globalAlpha = 0.42 - i * 0.07 + b.glow * 0.15; g.drawImage(glow[b.c], b.x + 52 + w - 21, b.y + 14 + i * 11, 42, 15); }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        g.translate(b.x, y); g.rotate(a);
        // 筒
        for (const [x, r, h] of [[-19, -0.13, 25], [0, 0, 31], [19, 0.13, 25]]) { g.save(); g.translate(x, -4); g.rotate(r); const q = g.createLinearGradient(-8, 0, 8, 0); q.addColorStop(0, '#7f7cc4'); q.addColorStop(0.4, '#4b4a90'); q.addColorStop(1, '#25244f'); g.fillStyle = q; g.fillRect(-7.5, -h, 15, h + 6); g.fillStyle = PAL[b.c]; g.fillRect(-7.5, -h + 5, 15, 5); g.fillStyle = b.glow > 0.4 ? '#ffe9b0' : '#15163c'; g.beginPath(); g.ellipse(0, -h, 7.5, 2.8, 0, 0, TAU); g.fill(); g.restore(); }
        g.drawImage(hull, -90, -30, 180, 80);
        if (li > 0.02) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(0.5, li * 0.4); g.drawImage(hull, -90, -30, 180, 80); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
        // 色提灯
        g.strokeStyle = '#6d5070'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(56, -8); g.quadraticCurveTo(60, -44, 52, -54); g.stroke();
        g.translate(52, -53); g.rotate(Math.sin(t * 1.6 + b.ph) * 0.1 - a - b.tilt * 0.4);
        g.globalCompositeOperation = 'lighter'; spr(g, b.c, 0, 17, 50 + b.glow * 26, 0.62 + 0.05 * Math.sin(t * 6 + b.ph) + b.glow * 0.3); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        const q = g.createRadialGradient(-3, 14, 1, 0, 17, 17); q.addColorStop(0, '#fffdf0'); q.addColorStop(0.4, PAL[b.c + 7]); q.addColorStop(1, PAL[b.c]); g.fillStyle = q; g.beginPath(); g.ellipse(0, 17, 14, 14.5, 0, 0, TAU); g.fill();
        g.fillStyle = '#4a3558'; g.fillRect(-6, 1, 12, 3.6); g.fillRect(-6, 30, 12, 3.6); g.restore();
      }
      function person(g, p, i) {
        const v = p.v, up = cheer > 0 ? Math.abs(Math.sin(t * 7 + p.hop * 9)) * Math.min(1, cheer) : 0, y = WL - 6 - up * 9, s = p.s * v * 1.15;
        g.save(); g.translate(p.x, y); g.scale(s, s);
        g.fillStyle = p.c; g.beginPath(); g.moveTo(-6.5, 0); g.quadraticCurveTo(-6, -15, 0, -16); g.quadraticCurveTo(6, -15, 6.5, 0); g.fill();
        g.strokeStyle = p.c; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-4, -11); g.lineTo(-9, -8 - up * 13); g.moveTo(4, -11); g.lineTo(10, -9 - up * 6); g.stroke();
        g.fillStyle = '#ffdcb8'; g.beginPath(); g.arc(0, -20, 5.6, 0, TAU); g.fill(); g.fillStyle = '#3a2a4c'; g.beginPath(); g.arc(0, -21.6, 5.7, Math.PI, 0); g.fill();
        g.fillStyle = '#ffe7a0'; g.beginPath(); g.arc(11, -4 - up * 6, 3.8, 0, TAU); g.fill(); g.restore();
      }

      function draw(g) {
        g.drawImage(bg, BX, BY, BW, BH);
        const li = Math.min(1, amb * 0.85 + (fallOn ? 0.45 : 0));
        // 星と流れ星
        g.fillStyle = '#eef0ff'; for (const s of twinkles) { const v = 0.5 + 0.5 * Math.sin(t * s.sp + s.ph); g.globalAlpha = 0.15 + 0.85 * v * v; g.beginPath(); g.arc(s.x, s.y, s.r * (0.7 + 0.5 * v), 0, TAU); g.fill(); }
        if (shoot.t >= 0) { const u = shoot.t / 0.9, x = shoot.x + shoot.d * u * 330, y = shoot.y + u * 110, q = g.createLinearGradient(x, y, x - shoot.d * 120, y - 40); q.addColorStop(0, `rgba(255,255,240,${Math.sin(u * Math.PI)})`); q.addColorStop(1, 'rgba(200,210,255,0)'); g.globalAlpha = 1; g.strokeStyle = q; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - shoot.d * 120, y - 40); g.stroke(); }
        // 花火の明かり
        g.globalCompositeOperation = 'lighter';
        for (const q of flashes) { const v = Math.pow(1 - clamp(q.t / 1.6, 0, 1), 2.4); if (v > 0.02) spr(g, q.c, q.x, q.y, q.r * (0.8 + 0.2 * smooth(q.t * 6)), q.i * v * 0.62); }
        if (li > 0.02) { g.globalAlpha = li * 0.5; g.drawImage(lit, BX, litTop, BW, WL - litTop); }
        // 町の窓
        for (const q of windows) if (q.v > 0.05) { g.globalAlpha = q.v * 0.36; g.drawImage(glow[2], q.x - 14, q.y - 13, 37, 37); }
        g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ffdc8c';
        for (const q of windows) if (q.v > 0.05) { g.globalAlpha = q.v * (0.86 + 0.14 * Math.sin(t * 2 + q.ph)); g.fillRect(q.x, q.y, q.w, q.h); }
        g.globalAlpha = 1; for (let i = 0; i < people.length; i++) if (people[i].v > 0.04) person(g, people[i], i);
        // けむり
        for (const q of smoke) { const a = Math.sin(Math.PI * Math.sqrt(q.t / q.life)); g.globalAlpha = a * (0.10 + li * 0.14); g.drawImage(puff, q.x - q.r, q.y - q.r * 0.8, q.r * 2, q.r * 1.6); }
        g.globalAlpha = 1;
        const F = fast.live > 0, S = slow.live > 0;

        // 湖の映りこみ: いちど逆さに縮めて描き、細い帯にしてゆらす
        gR.setTransform(1, 0, 0, 1, 0, 0); gR.globalCompositeOperation = 'source-over'; gR.globalAlpha = 1; gR.clearRect(0, 0, refl.width, refl.height);
        gR.setTransform(0.5, 0, 0, -0.5 / SQ, -BX * 0.5, WL * 0.5 / SQ); gR.globalCompositeOperation = 'lighter';
        if (F || S) { gA.globalCompositeOperation = 'copy'; gA.globalAlpha = 1; if (F) gA.drawImage(fast.c, 0, 0, 462, 286); else gA.clearRect(0, 0, 462, 286); gA.globalCompositeOperation = 'lighter'; if (S) gA.drawImage(slow.c, 0, 0, 462, 286); gB.globalCompositeOperation = 'copy'; gB.drawImage(bA, 0, 0, 154, 96);
          gR.globalAlpha = 0.6; if (F) gR.drawImage(fast.c, BX, BY, BW, BH); if (S) gR.drawImage(slow.c, BX, BY, BW, BH); gR.drawImage(bA, BX, BY, BW, BH); gR.globalAlpha = 0.5; gR.drawImage(bB, BX, BY, BW, BH); }
        for (const q of flashes) { const v = Math.pow(1 - clamp(q.t / 1.6, 0, 1), 2.4); if (v > 0.03 && q.y < WL) spr(gR, q.c, q.x, q.y, q.r * 0.62, q.i * v * 0.55); }
        for (const l of lanterns) if (l.v > 0.03) spr(gR, l.c || 1, l.x + l.a * 26, l.y + 28, 40, l.v * 0.9);
        for (const q of windows) if (q.v > 0.05) { gR.globalAlpha = q.v * 0.5; gR.drawImage(glow[2], q.x - 9, q.y - 34, 27, 78); }
        spr(gR, 6, 262, 152, 74, 0.95);
        g.globalCompositeOperation = 'lighter';
        for (let d = 0; d < LAKE; d += 4) {
          const off = Math.sin(d * 0.17 - t * 2.5) * (1 + d * 0.04) + Math.sin(d * 0.071 + t * 1.3) * d * 0.028;
          g.globalAlpha = (0.86 - d * 0.0012) * (0.86 + 0.14 * Math.sin(d * 0.21 - t * 3.1)); g.drawImage(refl, 0, d / 2, refl.width, 2, BX + off, WL + d, BW, 4.7);
        }
        // さざ波のきらめき
        let gc = 11, best = 0.12; for (const q of flashes) { const v = q.i * (1 - clamp(q.t / 1.6, 0, 1)); if (v > best && q.r > 220) { best = v; gc = q.c < 6 ? q.c + 7 : 6; } } if (fallOn) gc = 6;
        g.fillStyle = PAL[gc]; for (const q of glints) { const v = Math.max(0, Math.sin(t * q.sp + q.ph)); if (v < 0.1) continue; g.globalAlpha = v * (0.16 + li * 0.34); g.beginPath(); g.ellipse(q.x + Math.sin(t * 0.4 + q.ph) * 14, WL + 8 + q.d, q.w * (0.6 + v * 0.4), 1 + q.d * 0.006, 0, 0, TAU); g.fill(); }
        for (const q of ripples) { const u = clamp(q.t / 1.3, 0, 1), r = q.r * (1 - (1 - u) * (1 - u)); g.globalAlpha = q.a * (1 - u) * 0.8; g.strokeStyle = PAL[q.c < 6 && q.c > 0 ? q.c + 7 : q.c]; g.lineWidth = q.r > 40 ? 3.2 * (1 - u) + 0.8 : 1.6; g.beginPath(); g.ellipse(q.x, q.y, r + 1, r * 0.26 + 0.5, 0, 0, TAU); g.stroke(); }
        for (const f of fountains) { const e = Math.min(1, f.t / 0.25) * (1 - smooth((f.t / f.T - 0.7) / 0.3)); for (let i = 0; i < 6; i++) { const w = Math.sin(t * 5 + i * 1.3) * (5 + i * 3); g.globalAlpha = e * (0.62 - i * 0.09); g.drawImage(glow[i < 2 ? 6 : f.c], f.x + w - 34 - i * 6, f.y - 4 + i * 15 * f.s, 68 + i * 12, 24); } spr(g, 6, f.x, f.y - 8, 70 * f.s, e * 0.8); }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;

        // ためのあいだ、あたりを少し暗く
        if (dim > 0.01) { g.fillStyle = `rgba(6,8,34,${dim})`; g.fillRect(BX, BY, BW, BH); }
        // 提灯の綱
        for (const x of [CX - SPAN, CX + SPAN]) { const q = g.createLinearGradient(x - 7, 0, x + 7, 0); q.addColorStop(0, '#9a80a0'); q.addColorStop(0.45, '#614c78'); q.addColorStop(1, '#2e2550'); g.fillStyle = q; g.fillRect(x - 6, 448, 12, WL - 438); g.fillStyle = '#c9a77c'; g.beginPath(); g.arc(x, 447, 9, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,210,.6)'; g.beginPath(); g.arc(x - 3, 444, 3, 0, TAU); g.fill(); g.globalAlpha = 0.35; g.fillStyle = '#0c1040'; g.beginPath(); g.ellipse(x + 2, WL + 11, 18, 4, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
        g.strokeStyle = fallOn ? '#fff0b8' : '#8d7fb6'; g.lineWidth = fallOn ? 4 : 2.6; g.beginPath(); for (let x = BX; x <= BX + BW; x += 28) g.lineTo(x, ropeY(x) + Math.sin(t * 1.2 + x * 0.01) * 1.6); g.stroke();
        for (const l of lanterns) lantern(g, l);
        for (const b of boats) boat(g, b, li);

        // 触った場所のきらめき
        g.globalCompositeOperation = 'lighter';
        for (const q of pips) { const u = clamp(q.t / 0.34, 0, 1), w = clamp(q.t / q.T, 0, 1), s = 13 + 6 * Math.sin(q.t * 24) + (1 - u) * 16; spr(g, q.c, q.x, q.y, 58 + (1 - u) * 30, 0.85); if (u < 1) { g.globalAlpha = (1 - u) * 0.95; g.strokeStyle = PAL[q.c + 7]; g.lineWidth = 5 * (1 - u) + 1; g.beginPath(); g.arc(q.x, q.y, 18 + 54 * smooth(u), 0, TAU); g.stroke(); } g.globalAlpha = 1 - w * 0.3; g.fillStyle = '#fffbe8'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + q.t, r = i % 2 ? s * 0.28 : s; g.lineTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r); } g.fill(); }
        // 火の粉とにじみ
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (S) g.drawImage(slow.c, BX, BY, BW, BH); if (F) g.drawImage(fast.c, BX, BY, BW, BH);
        g.globalCompositeOperation = 'lighter'; if (F || S) { g.globalAlpha = 0.42; g.drawImage(bA, BX, BY, BW, BH); g.globalAlpha = 0.6; g.drawImage(bB, BX, BY, BW, BH); }
        for (const s of shells) spr(g, s.fin ? s.c : 6, s.x, s.y, s.fin ? 44 : 30, 0.9);
        for (const m of motes) if (m.t > 0) spr(g, m.c, m.x, m.y, 40, 1);
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;

        // 手前の岸
        g.drawImage(fore, BX, FT, BW, BY + BH - FT);
        for (const q of reeds) {
          const y0 = 1090, x1 = q.x + Math.sin(q.a) * q.h * 0.55, y1 = y0 - q.h - 60, mx = q.x + q.a * 14, my = y0 - q.h * 0.6;
          g.strokeStyle = '#22385c'; g.lineWidth = 4.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(q.x, y0); g.quadraticCurveTo(mx, my, x1, y1); g.stroke();
          g.strokeStyle = '#1a2d50'; g.lineWidth = 5; g.beginPath(); g.moveTo(q.x, y0); g.quadraticCurveTo(mx - 14, my + 10, x1 - 46, y1 + 62); g.moveTo(q.x, y0); g.quadraticCurveTo(mx + 14, my + 16, x1 + 42, y1 + 74); g.stroke();
          const lean = 0.35 + q.a * 1.5 + q.k * 0.3; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? 'rgba(196,186,226,.72)' : 'rgba(150,142,200,.72)'; const u = i / 5, a = lean + (u - 0.5) * 0.9; g.beginPath(); g.moveTo(x1, y1 + 3); g.quadraticCurveTo(x1 + Math.sin(a * 0.5) * 24, y1 - 25, x1 + Math.sin(a) * 44, y1 - Math.cos(a) * 42); g.stroke(); }
        }
        // 桟橋のあんどんところん
        const ax = PIER.x - 78, ay = 972;
        g.globalCompositeOperation = 'lighter'; spr(g, 2, ax, ay - 34, 128, 0.5 + 0.04 * Math.sin(t * 5)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        g.fillStyle = 'rgba(12,10,40,.45)'; g.beginPath(); g.ellipse(ax + 6, ay + 2, 26, 7, 0, 0, TAU); g.fill();
        { const q = g.createLinearGradient(0, ay - 58, 0, ay); q.addColorStop(0, '#ffcf7c'); q.addColorStop(0.55, '#fff3cc'); q.addColorStop(1, '#ffb95c'); g.fillStyle = q; rr(g, ax - 19, ay - 58, 38, 54, 5); g.fill(); g.fillStyle = '#5b3c4a'; g.fillRect(ax - 22, ay - 62, 44, 6); g.fillRect(ax - 22, ay - 6, 44, 7); g.fillRect(ax - 1.4, ay - 58, 2.8, 54); g.fillRect(ax - 20, ay - 34, 40, 2.4); g.fillRect(ax - 21, ay - 60, 3, 58); g.fillRect(ax + 18, ay - 60, 3, 58); }
        const hk = clamp(hop / 60, 0, 1); g.fillStyle = `rgba(12,10,40,${0.5 - hk * 0.2})`; g.beginPath(); g.ellipse(PIER.x + 18, PIER.y + 1, 50 - hk * 12, 11 - hk * 3, 0, 0, TAU); g.fill();
        gBud.setTransform(1, 0, 0, 1, 0, 0); gBud.globalCompositeOperation = 'source-over'; gBud.clearRect(0, 0, 400, 440); gBud.setTransform(2, 0, 0, 2, 0, 0);
        api.buddy(gBud, { x: 100, y: 196, s: 1.25, lookX, lookY, joy: Math.min(1, joy), blink: t % 3.9 < 0.13, tilt: lookX * 0.05 });
        gBud.globalCompositeOperation = 'source-atop'; { const q = gBud.createLinearGradient(20, 0, 170, 0); const d = 1 - li * 0.7; q.addColorStop(0, `rgba(44,34,100,${0.06 * d})`); q.addColorStop(1, `rgba(26,24,92,${0.5 * d})`); gBud.fillStyle = q; gBud.fillRect(0, 0, 200, 220); }
        g.drawImage(budC, PIER.x + 12 - 100, PIER.y - 196 - hop, 200, 220);
        if (sparkler > 0) { g.strokeStyle = '#c9a07a'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(PIER.x - 42, PIER.y - 74 - hop); g.lineTo(PIER.x - 66, PIER.y - 118 - hop); g.stroke(); g.globalCompositeOperation = 'lighter'; spr(g, 6, PIER.x - 66, PIER.y - 118 - hop, 46, 1); g.drawImage(fast.c, PIER.x - 190 - BX, PIER.y - 260 - hop - BY, 250, 250, PIER.x - 190, PIER.y - 260 - hop, 250, 250); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      }

      const TRY = [[700, 215], [330, 360], [1010, 105], [560, 470], [860, 250], [430, 850], [1120, 380], [240, 250], [760, 570], [930, 160]];
      return {
        update, draw,
        down(p) { dragAcc = 0; dragWait = 0.16; touch(p.x, p.y); },
        move(p) { dragAcc += Math.hypot(p.x - p.px, p.y - p.py); if (dragAcc > 135 && dragWait <= 0) { dragAcc = 0; dragWait = 0.16; touch(p.x, p.y); } },
        up() { dragAcc = 0; },
        hint() { if (fin >= 0) return null; const q = TRY[shots % TRY.length]; return { path: [[q[0], q[1]]], ms: 120 }; },
        state() { let n = 0; for (const l of lanterns) n += l.on; return { t: +t.toFixed(2), shots, rush, shape: lastShape, lanterns: n, finale: +fin.toFixed(2), finales: finDone, sparks: P.length, rising: shells.length, breeze: +lanterns[0].a.toFixed(3) }; },
        dispose() { water.stop(); P.length = 0; },
      };
    },

    thumb(g, t) {
      const TAU = Math.PI * 2, s = g.createLinearGradient(0, 0, 0, 146); s.addColorStop(0, '#0c1140'); s.addColorStop(1, '#5a4f9c'); g.fillStyle = s; g.fillRect(0, 0, 300, 148);
      g.fillStyle = '#dfe4ff'; for (let i = 0; i < 7; i++) { g.globalAlpha = 0.45 + 0.45 * Math.sin(t * 2 + i * 2); g.fillRect((i * 71 + 20) % 292, (i * 37 + 12) % 84, 2.6, 2.6); } g.globalAlpha = 1;
      g.fillStyle = '#343884'; g.beginPath(); g.moveTo(0, 148); g.lineTo(0, 118); g.lineTo(44, 92); g.lineTo(110, 134); g.lineTo(190, 134); g.lineTo(256, 84); g.lineTo(300, 114); g.lineTo(300, 148); g.fill();
      g.fillStyle = '#c4c6f4'; g.beginPath(); g.moveTo(256, 83); g.lineTo(275, 97); g.lineTo(265, 95); g.lineTo(257, 102); g.lineTo(249, 95); g.lineTo(239, 97); g.fill();
      const l = g.createLinearGradient(0, 148, 0, 210); l.addColorStop(0, '#3d4196'); l.addColorStop(1, '#0d1244'); g.fillStyle = l; g.fillRect(0, 148, 300, 62);
      const n = Math.floor(t / 2.4), u = t / 2.4 - n, C = [['#ff4a70', '#ffd584'], ['#46aeff', '#fff2c0'], ['#ffa92a', '#ff8aa4'], ['#4fe07c', '#fff2c0'], ['#b36cff', '#9fe0ff']][n % 5], x = [150, 124, 172, 140, 158][n % 5];
      const fire = (y, k, a) => { // 破線の円をうんと太く引くと、放射の火花になる
        g.save(); g.translate(x, y); g.scale(1, k);
        if (u < 0.18) { if (k === 1) { g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(0, 86 - u * 5.5 * 84, 5.5, 0, TAU); g.fill(); g.globalAlpha = 0.45; g.fillRect(-2, 90 - u * 462, 4, 30); } }
        else {
          const e = (u - 0.18) / 0.82, r = 70 * (1 - Math.pow(1 - e, 3)) + 2, f = (1 - Math.pow(e, 3.5)) * a, p = TAU / 14; g.translate(0, e * e * 9);
          g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(0, 0, 2, 0, 0, 118); q.addColorStop(0, C[0]); q.addColorStop(1, 'rgba(20,20,70,0)'); g.globalAlpha = f * 0.6; g.fillStyle = q; g.fillRect(-118, -118, 236, 236); g.globalCompositeOperation = 'source-over'; g.globalAlpha = f;
          // [外の半径, 長さ, 太さ, ずらし, 色]
          for (const [d, w, h, o, cc] of [[1, 0.66, 0.2, 0, C[0]], [0.74, 0.44, 0.22, 0.5, C[1]], [0.4, 0.3, 0.3, 0.25, '#fffbe8']]) { const R = r * (d - w / 2); g.strokeStyle = cc; g.lineWidth = r * w; g.setLineDash([R * p * h, R * p * (1 - h)]); g.beginPath(); g.arc(0, 0, R, p * (o - h / 2), TAU + p * (o - 0.6)); g.stroke(); }
          g.lineCap = 'round'; g.strokeStyle = '#fffbe8'; for (const [d, o, w] of [[1.12, 0, 5.5], [0.92, 0.5, 4.5]]) { g.lineWidth = w; g.setLineDash([0.1, r * d * p - 0.1]); g.beginPath(); g.arc(0, 0, r * d, p * o, TAU + p * (o - 0.6)); g.stroke(); }
        }
        g.restore();
      };
      fire(74, 1, 1); g.save(); g.beginPath(); g.rect(0, 149, 300, 61); g.clip(); fire(182, -0.4, 0.6); g.restore();
      g.fillStyle = 'rgba(150,160,240,.4)'; for (let i = 0; i < 5; i++) g.fillRect((i * 67 + Math.sin(t * 1.4 + i) * 16 + 10) % 270, 156 + i * 11, 32 + i * 5, 2.2);
      const b = Math.sin(t * 2) * 1.8; g.fillStyle = '#b07d62'; g.beginPath(); g.moveTo(x - 34, 158 + b); g.quadraticCurveTo(x, 169 + b, x + 34, 157 + b); g.quadraticCurveTo(x + 24, 177 + b, x, 177 + b); g.quadraticCurveTo(x - 24, 177 + b, x - 34, 158 + b); g.fill();
      g.fillStyle = C[0]; g.beginPath(); g.arc(x + 21, 149 + b, 7, 0, TAU); g.fill();
    },
  });
})();
