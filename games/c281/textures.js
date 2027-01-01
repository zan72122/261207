'use strict';
// Procedural surfaces painted once at start-up.
const TEX = {};
(function () {
  const r = seeded(77);
  TEX.tile = canvasTex(512, 512, (g, w, h) => {
    // two-course facade tiles with grout, 0.9 m square
    g.fillStyle = '#9d8d7c'; g.fillRect(0, 0, w, h);
    const rows = 14, th = h / rows, tw = w / 4;
    for (let y = 0; y < rows; y++) {
      const off = (y % 2) * tw / 2;
      for (let x = -1; x < 5; x++) {
        const k = r.range(-14, 14);
        g.fillStyle = `rgb(${212 + k},${186 + k * 0.9},${160 + k * 0.8})`;
        g.fillRect(x * tw + off + 2, y * th + 2, tw - 4, th - 4);
        g.fillStyle = 'rgba(255,255,255,0.09)'; g.fillRect(x * tw + off + 2, y * th + 2, tw - 4, 3);
        g.fillStyle = 'rgba(70,40,20,0.08)'; g.fillRect(x * tw + off + 2, y * th + th - 6, tw - 4, 4);
      }
    }
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '80,60,40' : '255,250,240'},${r() * 0.08})`; g.fillRect(r() * w, r() * h, 2, 2); }
  });
  TEX.concrete = canvasTex(256, 256, (g, w, h) => noiseFill(g, w, h, '#d9d5cc', 0.14, 5000, r, 2));
  TEX.asphalt = canvasTex(512, 512, (g, w, h) => {
    noiseFill(g, w, h, '#55575b', 0.22, 26000, r, 2);
    for (let i = 0; i < 14; i++) {
      g.strokeStyle = 'rgba(25,25,28,0.35)'; g.lineWidth = r.range(1, 2.5);
      g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += r.range(-30, 30); y += r.range(-30, 30); g.lineTo(x, y); } g.stroke();
    }
  });
  TEX.paver = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#8f8a83'; g.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let y = 0; y < n * 2; y++) for (let x = 0; x < n; x++) {
      const k = r.range(-12, 12), off = (y % 2) * s / 2;
      g.fillStyle = `rgb(${178 + k},${170 + k},${160 + k})`;
      g.fillRect(x * s + off + 2, y * s / 2 + 2, s - 4, s / 2 - 4);
    }
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.1})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
  });
  TEX.gravel = canvasTex(256, 256, (g, w, h) => {
    noiseFill(g, w, h, '#a39a88', 0.2, 9000, r, 3);
  });
  TEX.wood = canvasTex(512, 512, (g, w, h) => {
    const planks = 6, ph = h / planks;
    for (let i = 0; i < planks; i++) {
      const k = r.range(-18, 18);
      g.fillStyle = `rgb(${186 + k},${140 + k * 0.8},${96 + k * 0.6})`; g.fillRect(0, i * ph, w, ph);
      for (let j = 0; j < 40; j++) {
        g.strokeStyle = `rgba(90,55,30,${r() * 0.18})`; g.lineWidth = r.range(0.5, 2);
        const y = i * ph + r() * ph; g.beginPath(); g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y + r.range(-3, 3), w * 0.6, y + r.range(-3, 3), w, y + r.range(-2, 2)); g.stroke();
      }
      g.fillStyle = 'rgba(60,35,20,0.5)'; g.fillRect(0, i * ph, w, 2);
      const cut = r() * w; g.fillRect(cut, i * ph, 2, ph);
    }
  });
  TEX.wallpaper = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#efe4cf'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const cx = x * 32 + (y % 2) * 16 + 16, cy = y * 32 + 16;
      g.fillStyle = 'rgba(206,150,120,0.35)';
      for (let p = 0; p < 4; p++) { g.beginPath(); g.ellipse(cx + Math.cos(p * PI / 2) * 3.5, cy + Math.sin(p * PI / 2) * 3.5, 3, 2, p * PI / 2, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(230,190,90,0.5)'; g.beginPath(); g.arc(cx, cy, 1.6, 0, TAU); g.fill();
    }
    for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(120,90,60,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); }
  });
  TEX.paint = canvasTex(256, 256, (g, w, h) => noiseFill(g, w, h, '#f1ede4', 0.06, 3000, r, 3));
  TEX.ceiling = canvasTex(256, 256, (g, w, h) => {
    noiseFill(g, w, h, '#f3f1ec', 0.05, 2500, r, 2);
    g.strokeStyle = 'rgba(120,120,120,0.35)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
    for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(90,90,90,0.25)'; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
  });
  TEX.board = canvasTex(1024, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#2f5a45'); gr.addColorStop(1, '#27503c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.05})`; g.beginPath(); g.ellipse(r() * w, r() * h, r.range(20, 90), r.range(6, 20), r() * PI, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(245,245,235,0.85)'; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
    // chalk drawing: a window of four panes with one starred, a flower, a sun
    g.strokeRect(120, 50, 170, 150); g.beginPath(); g.moveTo(205, 50); g.lineTo(205, 200); g.moveTo(120, 125); g.lineTo(290, 125); g.stroke();
    g.strokeStyle = 'rgba(255,220,120,0.9)';
    g.beginPath(); for (let i = 0; i < 11; i++) { const a = -PI / 2 + i * PI / 5, rr = i % 2 ? 12 : 28; g.lineTo(248 + Math.cos(a) * rr, 88 + Math.sin(a) * rr); } g.stroke();
    g.strokeStyle = 'rgba(250,170,180,0.9)';
    for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(520 + Math.cos(i) * 24, 110 + Math.sin(i) * 24, 16, 0, TAU); g.stroke(); }
    g.strokeStyle = 'rgba(160,230,160,0.85)'; g.beginPath(); g.moveTo(520, 135); g.quadraticCurveTo(510, 180, 522, 220); g.stroke();
    g.strokeStyle = 'rgba(255,240,160,0.9)'; g.beginPath(); g.arc(820, 90, 34, 0, TAU); g.stroke();
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10; g.beginPath(); g.moveTo(820 + Math.cos(a) * 46, 90 + Math.sin(a) * 46); g.lineTo(820 + Math.cos(a) * 64, 90 + Math.sin(a) * 64); g.stroke(); }
  }, { repeat: false });
  TEX.drawing = canvasTex(256, 192, (g, w, h) => {
    g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#8fd0f0'; g.fillRect(0, 0, w, h * 0.62);
    g.fillStyle = '#7cc46a'; g.fillRect(0, h * 0.62, w, h);
    g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(200, 40, 22, 0, TAU); g.fill();
    g.fillStyle = '#e8735a'; g.beginPath(); g.moveTo(50, 110); g.lineTo(100, 62); g.lineTo(150, 110); g.fill();
    g.fillStyle = '#f7e2b8'; g.fillRect(60, 110, 80, 52);
    g.fillStyle = '#6aaede'; g.fillRect(74, 120, 22, 18); g.fillRect(104, 120, 22, 18);
    g.strokeStyle = '#333'; g.lineWidth = 2; g.strokeRect(74, 120, 22, 18); g.strokeRect(104, 120, 22, 18);
  }, { repeat: false });
  TEX.check = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#5f8fc9'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 12, h); g.fillRect(0, i * 32, w, 12); }
    g.fillStyle = 'rgba(30,50,110,0.25)'; for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 20, 0, 4, h);
  });
  TEX.rug = canvasTex(256, 256, (g, w, h) => {
    const c = w / 2;
    for (let i = 8; i > 0; i--) { g.fillStyle = i % 2 ? '#d98e67' : '#f1d2a4'; g.beginPath(); g.arc(c, c, i * 15.5, 0, TAU); g.fill(); }
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.07})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
  }, { repeat: false });
  TEX.fabric = canvasTex(128, 128, (g, w, h) => {
    noiseFill(g, w, h, '#ffffff', 0.08, 1800, r, 1.5);
    for (let i = 0; i < w; i += 4) { g.fillStyle = 'rgba(0,0,0,0.035)'; g.fillRect(i, 0, 2, h); }
  });
  TEX.shutter = canvasTex(128, 256, (g, w, h) => {
    for (let y = 0; y < h; y += 8) {
      const gr = g.createLinearGradient(0, y, 0, y + 8);
      gr.addColorStop(0, '#b9bcbf'); gr.addColorStop(0.5, '#e2e4e6'); gr.addColorStop(1, '#8e9296');
      g.fillStyle = gr; g.fillRect(0, y, w, 8);
    }
  });
  TEX.sign = canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = '#2d4f7c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f4efe3'; g.fillRect(8, 8, w - 16, h - 16);
    // pictograms only: pencil, book, house
    g.save(); g.translate(90, 64); g.rotate(-0.6);
    g.fillStyle = '#f3b83a'; g.fillRect(-40, -10, 64, 20); g.fillStyle = '#e06f5d'; g.fillRect(-52, -10, 12, 20);
    g.fillStyle = '#f0d3a8'; g.beginPath(); g.moveTo(24, -10); g.lineTo(44, 0); g.lineTo(24, 10); g.fill();
    g.fillStyle = '#333'; g.beginPath(); g.moveTo(38, -3); g.lineTo(44, 0); g.lineTo(38, 3); g.fill(); g.restore();
    g.fillStyle = '#4c8fd6'; g.fillRect(190, 34, 54, 62); g.fillStyle = '#e46b6b'; g.fillRect(248, 34, 54, 62);
    g.fillStyle = '#f4efe3'; g.fillRect(244, 30, 4, 70);
    g.fillStyle = '#3f7d52'; g.beginPath(); g.moveTo(370, 64); g.lineTo(412, 28); g.lineTo(454, 64); g.fill(); g.fillRect(380, 62, 64, 40);
    g.fillStyle = '#f4efe3'; g.fillRect(404, 76, 16, 26);
  }, { repeat: false });
  TEX.vend = canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#e9f2f6'; g.fillRect(0, 0, w, h);
    const cols = ['#d4493f', '#3b7bd4', '#f2b23a', '#4aa55a', '#8a5bc4', '#ef7d2e'];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
      const x = 20 + i * 37, y = 30 + row * 100;
      g.fillStyle = cols[(i + row * 2) % 6]; g.fillRect(x, y, 24, 66);
      g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x + 4, y + 6, 5, 50);
      g.fillStyle = '#333'; g.fillRect(x + 6, y + 78, 12, 6);
    }
    g.fillStyle = '#2b2f36'; g.fillRect(0, 330, w, 182);
    g.fillStyle = '#6c7582'; g.fillRect(40, 420, 176, 60);
  }, { repeat: false });
  TEX.cityWin = canvasTex(384, 288, (g, w, h) => {
    // 12 m x 9.6 m of facade: 6 bays, 3 floors
    noiseFill(g, w, h, '#8f97a3', 0.08, 2500, r, 2);
    for (let y = 0; y < 3; y++) {
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, y * 96 + 88, w, 6);
      for (let x = 0; x < 6; x++) {
        const lit = r() < 0.3;
        g.fillStyle = '#5d636c'; g.fillRect(x * 64 + 10, y * 96 + 22, 44, 46);
        g.fillStyle = lit ? `rgb(255,${200 + r() * 30},${130 + r() * 40})` : `rgb(${70 + r() * 25},${84 + r() * 25},${104 + r() * 25})`;
        g.fillRect(x * 64 + 13, y * 96 + 25, 38, 40);
        g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(x * 64 + 13, y * 96 + 25, 38, 8);
        g.fillStyle = '#5d636c'; g.fillRect(x * 64 + 31, y * 96 + 25, 2, 40);
      }
    }
  });
  TEX.skyline = canvasTex(1024, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    let x = 0;
    while (x < w) {
      const bw = r.range(20, 70), bh = r.range(20, 110);
      g.fillStyle = `rgba(${96 + r() * 20},${100 + r() * 20},${132 + r() * 20},1)`;
      g.fillRect(x, h - bh, bw, bh);
      for (let k = 0; k < bh / 12; k++) if (r() < 0.35) { g.fillStyle = 'rgba(255,220,150,0.7)'; g.fillRect(x + r() * (bw - 4), h - r() * bh, 3, 2); }
      x += bw + r.range(-6, 4);
    }
  }, { repeat: true });
  TEX.knit = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#c8423c'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) {
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(x + 2, y + 4, 2, 4, 0.5, 0, TAU); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.ellipse(x + 6, y + 4, 2, 4, -0.5, 0, TAU); g.fill();
    }
  });
  TEX.scarf = canvasTex(128, 32, (g, w, h) => {
    for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16) % 2 ? '#f4efe6' : '#2f6fb5'; g.fillRect(x, 0, 16, h); }
  });
  TEX.ball = canvasTex(256, 128, (g, w, h) => {
    noiseFill(g, w, h, '#f6f2e6', 0.05, 1200, r, 2);
    g.strokeStyle = '#c8302c'; g.lineWidth = 3;
    for (const off of [0, PI]) {
      g.beginPath();
      for (let x = 0; x <= w; x += 2) { const y = h / 2 + Math.sin(x / w * TAU * 2 + off) * h * 0.28; if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); }
      g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]);
    }
  });
  TEX.brick = canvasTex(128, 64, (g, w, h) => {
    noiseFill(g, w, h, '#a8503a', 0.25, 2500, r, 2);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,10,0,${r() * 0.3})`; g.beginPath(); g.arc(r() * w, r() * h, r.range(0.8, 2.2), 0, TAU); g.fill(); }
  });
  TEX.grass = canvasTex(256, 256, (g, w, h) => {
    noiseFill(g, w, h, '#6f8a4e', 0.25, 14000, r, 2);
  });
  TEX.fan = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#e8e6e0'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b2d30'; g.beginPath(); g.arc(70, 64, 44, 0, TAU); g.fill();
    g.strokeStyle = '#d8d6d0'; g.lineWidth = 2;
    for (let i = -44; i <= 44; i += 7) { g.beginPath(); g.moveTo(26, 64 + i); g.lineTo(114, 64 + i); g.stroke(); }
  }, { repeat: false });
})();
