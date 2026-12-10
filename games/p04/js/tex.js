// p04 — 手続き的テクスチャ（画像ファイルなしで質感を作る）
(function () {
  'use strict';
  const T = THREE;
  const P4 = window.P4;

  function mk(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function toTex(c, opt = {}) {
    const t = new T.CanvasTexture(c);
    if (opt.srgb !== false) t.colorSpace = T.SRGBColorSpace;
    if (opt.wrap !== false) t.wrapS = t.wrapT = T.RepeatWrapping;
    if (opt.repeat) t.repeat.set(opt.repeat[0], opt.repeat[1]);
    t.anisotropy = P4.maxAniso || 4;
    t.needsUpdate = true;
    return t;
  }
  P4.toTex = toTex;
  P4.mkCanvas = mk;

  // 端でつながるように描く
  function wrapDraw(w, h, x, y, r, fn) {
    for (let dx = -w; dx <= w; dx += w)
      for (let dy = -h; dy <= h; dy += h) {
        const xx = x + dx, yy = y + dy;
        if (xx + r < 0 || xx - r > w || yy + r < 0 || yy - r > h) continue;
        fn(xx, yy);
      }
  }
  function blob(g, x, y, r, col) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col);
    gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const tex = (P4.tex = {});

  // 芝生
  tex.grass = function () {
    const S = 512, c = mk(S, S), g = c.getContext('2d'), R = P4.mulberry32(11);
    g.fillStyle = '#5c9a37';
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 70; i++) {
      const x = R() * S, y = R() * S, r = 25 + R() * 70;
      const col = R() < 0.5 ? 'rgba(70,120,35,0.28)' : 'rgba(135,180,75,0.25)';
      wrapDraw(S, S, x, y, r, (xx, yy) => blob(g, xx, yy, r, col));
    }
    const cols = ['#3d7826', '#4a882d', '#599a36', '#69ab42', '#7aba4e', '#8fc55e', '#a6d176', '#2f661f', '#7fae3f'];
    g.lineCap = 'round';
    for (let i = 0; i < 16000; i++) {
      const x = R() * S, y = R() * S, len = 3 + R() * 7, a = -Math.PI / 2 + (R() - 0.5) * 1.6;
      g.strokeStyle = cols[(R() * cols.length) | 0];
      g.lineWidth = 0.8 + R() * 1.5;
      g.globalAlpha = 0.5 + R() * 0.5;
      wrapDraw(S, S, x, y, len, (xx, yy) => {
        g.beginPath();
        g.moveTo(xx, yy);
        g.lineTo(xx + Math.cos(a) * len, yy + Math.sin(a) * len);
        g.stroke();
      });
    }
    g.globalAlpha = 1;
    // シロツメクサの小さな花
    for (let i = 0; i < 10; i++) {
      const x = R() * S, y = R() * S;
      wrapDraw(S, S, x, y, 6, (xx, yy) => {
        for (let k = 0; k < 9; k++) {
          g.fillStyle = k % 2 ? '#ffffff' : '#f1eee2';
          g.beginPath();
          g.arc(xx + Math.cos(k * 0.7) * 2.4, yy + Math.sin(k * 0.7) * 2.4, 1.7, 0, 7);
          g.fill();
        }
      });
    }
    return toTex(c);
  };

  // 土の道
  tex.soil = function () {
    const S = 256, c = mk(S, S), g = c.getContext('2d'), R = P4.mulberry32(21);
    g.fillStyle = '#c8a57a';
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 40; i++) {
      const x = R() * S, y = R() * S, r = 15 + R() * 40;
      wrapDraw(S, S, x, y, r, (xx, yy) => blob(g, xx, yy, r, R() < 0.5 ? 'rgba(150,115,75,0.25)' : 'rgba(225,200,160,0.25)'));
    }
    for (let i = 0; i < 4000; i++) {
      const x = R() * S, y = R() * S;
      const v = 120 + R() * 110;
      g.fillStyle = `rgba(${v},${v * 0.8},${v * 0.6},${0.3 + R() * 0.5})`;
      g.fillRect(x, y, 1 + R() * 1.5, 1 + R() * 1.5);
    }
    for (let i = 0; i < 60; i++) {
      const x = R() * S, y = R() * S, r = 1 + R() * 2.5;
      const v = 150 + R() * 80;
      wrapDraw(S, S, x, y, r + 2, (xx, yy) => {
        g.fillStyle = 'rgba(80,60,40,0.35)';
        g.beginPath(); g.ellipse(xx + 0.8, yy + 0.8, r, r * 0.75, 0, 0, 7); g.fill();
        g.fillStyle = `rgb(${v},${v * 0.95},${v * 0.88})`;
        g.beginPath(); g.ellipse(xx, yy, r, r * 0.75, 0, 0, 7); g.fill();
      });
    }
    return toTex(c);
  };

  // 木の皮
  tex.bark = function (dark) {
    const W = 256, H = 256, c = mk(W, H), g = c.getContext('2d'), R = P4.mulberry32(dark ? 33 : 31);
    g.fillStyle = dark ? '#4a3a33' : '#6b5442';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) {
      const x = R() * W, w = 1 + R() * 4;
      const v = R();
      g.strokeStyle = v < 0.5 ? `rgba(40,28,20,${0.3 + R() * 0.4})` : `rgba(160,140,120,${0.15 + R() * 0.25})`;
      g.lineWidth = w;
      g.beginPath();
      let xx = x;
      g.moveTo(xx, 0);
      for (let y = 0; y <= H; y += 16) {
        xx += (R() - 0.5) * 4;
        g.lineTo(xx, y);
      }
      g.stroke();
    }
    if (dark) {
      for (let i = 0; i < 40; i++) {
        g.fillStyle = 'rgba(150,130,120,0.35)';
        g.fillRect(R() * W, R() * H, 6 + R() * 14, 1.5);
      }
    }
    return toTex(c);
  };

  // 葉のかたまり
  tex.leaves = function () {
    const S = 512, c = mk(S, S), g = c.getContext('2d'), R = P4.mulberry32(41);
    g.fillStyle = '#2d5a20';
    g.fillRect(0, 0, S, S);
    const cols = ['#24501a', '#2f6322', '#3b7428', '#4a8631', '#5b973a', '#6fa846', '#83b552', '#3f6e2a'];
    for (let i = 0; i < 5200; i++) {
      const x = R() * S, y = R() * S, r = 4 + R() * 6, a = R() * Math.PI;
      const ci = Math.min(cols.length - 1, Math.floor(Math.pow(R(), 0.8) * cols.length));
      g.fillStyle = cols[ci];
      wrapDraw(S, S, x, y, r * 1.6, (xx, yy) => {
        g.beginPath();
        g.ellipse(xx, yy, r * 1.5, r * 0.75, a, 0, 7);
        g.fill();
      });
    }
    // 木漏れ日のハイライト
    for (let i = 0; i < 400; i++) {
      const x = R() * S, y = R() * S, r = 2 + R() * 4;
      g.fillStyle = `rgba(170,210,110,${0.3 + R() * 0.4})`;
      wrapDraw(S, S, x, y, r * 2, (xx, yy) => {
        g.beginPath();
        g.ellipse(xx, yy, r * 1.4, r * 0.7, R() * 3, 0, 7);
        g.fill();
      });
    }
    return toTex(c);
  };

  // 桜の花のかたまり
  tex.blossom = function () {
    const S = 512, c = mk(S, S), g = c.getContext('2d'), R = P4.mulberry32(51);
    g.fillStyle = '#d99aae';
    g.fillRect(0, 0, S, S);
    const cols = ['#e9aebf', '#f2c4d1', '#f8d9e2', '#fcebf0', '#ffffff', '#efb8c8', '#e4a0b5'];
    for (let i = 0; i < 70; i++) {
      const x = R() * S, y = R() * S;
      wrapDraw(S, S, x, y, 6, (xx, yy) => {
        g.strokeStyle = 'rgba(90,60,55,0.6)';
        g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + (R() - 0.5) * 12, yy + (R() - 0.5) * 12); g.stroke();
      });
    }
    for (let i = 0; i < 4200; i++) {
      const x = R() * S, y = R() * S, r = 2 + R() * 3.2;
      const col = cols[(R() * cols.length) | 0];
      wrapDraw(S, S, x, y, r * 2.5, (xx, yy) => {
        g.fillStyle = col;
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 + i;
          g.beginPath();
          g.arc(xx + Math.cos(a) * r * 0.9, yy + Math.sin(a) * r * 0.9, r * 0.75, 0, 7);
          g.fill();
        }
        g.fillStyle = 'rgba(230,120,150,0.8)';
        g.beginPath(); g.arc(xx, yy, r * 0.35, 0, 7); g.fill();
      });
    }
    return toTex(c);
  };

  // 砂
  tex.sand = function () {
    const S = 256, c = mk(S, S), g = c.getContext('2d'), R = P4.mulberry32(61);
    g.fillStyle = '#dcc493';
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 30; i++) {
      const x = R() * S, y = R() * S, r = 20 + R() * 40;
      wrapDraw(S, S, x, y, r, (xx, yy) => blob(g, xx, yy, r, R() < 0.5 ? 'rgba(190,160,110,0.3)' : 'rgba(240,225,190,0.3)'));
    }
    for (let i = 0; i < 9000; i++) {
      const v = 150 + R() * 100;
      g.fillStyle = `rgba(${v},${v * 0.88},${v * 0.66},${0.35 + R() * 0.5})`;
      g.fillRect(R() * S, R() * S, 1, 1);
    }
    return toTex(c);
  };

  // 板（木目）
  tex.wood = function () {
    const W = 512, H = 128, c = mk(W, H), g = c.getContext('2d'), R = P4.mulberry32(71);
    g.fillStyle = '#b5814f';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      const y0 = R() * H, amp = 2 + R() * 6, ph = R() * 6;
      g.strokeStyle = R() < 0.6 ? `rgba(110,70,40,${0.2 + R() * 0.3})` : `rgba(220,180,130,${0.15 + R() * 0.2})`;
      g.lineWidth = 0.6 + R() * 1.6;
      g.beginPath();
      for (let x = 0; x <= W; x += 8) {
        const y = y0 + Math.sin(x / 90 + ph) * amp;
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const x = R() * W, y = R() * H;
      g.fillStyle = 'rgba(90,55,30,0.35)';
      g.beginPath(); g.ellipse(x, y, 6, 3, 0, 0, 7); g.fill();
    }
    return toTex(c);
  };

  // 水面の法線マップ（タイル可能）
  tex.waterNormal = function () {
    const S = 256, c = mk(S, S), g = c.getContext('2d'), R = P4.mulberry32(81);
    const waves = [];
    for (let i = 0; i < 10; i++) {
      waves.push({ kx: Math.round((R() - 0.5) * 10), ky: Math.round((R() - 0.5) * 10) || 1, a: 0.4 + R(), p: R() * 6.28 });
    }
    const h = new Float32Array(S * S);
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        let v = 0;
        for (const w of waves) v += w.a * Math.sin(((w.kx * x + w.ky * y) / S) * Math.PI * 2 + w.p) / (Math.abs(w.kx) + Math.abs(w.ky) + 1);
        h[y * S + x] = v;
      }
    const img = g.createImageData(S, S);
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const dx = h[y * S + ((x + 1) % S)] - h[y * S + ((x + S - 1) % S)];
        const dy = h[((y + 1) % S) * S + x] - h[((y + S - 1) % S) * S + x];
        let nx = -dx * 6, ny = -dy * 6, nz = 1;
        const l = Math.hypot(nx, ny, nz);
        nx /= l; ny /= l; nz /= l;
        const i = (y * S + x) * 4;
        img.data[i] = (nx * 0.5 + 0.5) * 255;
        img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
        img.data[i + 2] = (nz * 0.5 + 0.5) * 255;
        img.data[i + 3] = 255;
      }
    g.putImageData(img, 0, 0);
    return toTex(c, { srgb: false });
  };

  // 雲
  tex.cloud = function (seed) {
    const W = 512, H = 256, c = mk(W, H), g = c.getContext('2d'), R = P4.mulberry32(91 + seed);
    const puffs = [];
    const n = 14 + ((R() * 8) | 0);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const x = W * (0.15 + 0.7 * t) + (R() - 0.5) * 40;
      const hump = Math.sin(t * Math.PI);
      const y = H * 0.72 - hump * H * (0.25 + R() * 0.2) + (R() - 0.5) * 20;
      const r = 35 + hump * 55 + R() * 25;
      puffs.push([x, y, r]);
    }
    for (const [x, y, r] of puffs) {
      const gr = g.createRadialGradient(x, y - r * 0.2, r * 0.1, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.55, 'rgba(250,252,255,0.9)');
      gr.addColorStop(1, 'rgba(235,242,250,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    // 下側の影
    g.globalCompositeOperation = 'source-atop';
    const sh = g.createLinearGradient(0, H * 0.35, 0, H);
    sh.addColorStop(0, 'rgba(200,212,230,0)');
    sh.addColorStop(1, 'rgba(170,185,210,0.55)');
    g.fillStyle = sh;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    return toTex(c, { wrap: false });
  };

  // やわらかい光の粒
  tex.glow = function () {
    const S = 64, c = mk(S, S), g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.3, 'rgba(255,255,255,0.6)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, S, S);
    return toTex(c, { wrap: false });
  };
  tex.star = function () {
    const S = 128, c = mk(S, S), g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 40);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.25, 'rgba(255,250,230,0.7)');
    gr.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, S, S);
    g.fillStyle = 'rgba(255,255,255,0.95)';
    for (let k = 0; k < 4; k++) {
      g.save();
      g.translate(64, 64);
      g.rotate((k * Math.PI) / 2);
      g.beginPath();
      g.moveTo(0, -60); g.quadraticCurveTo(4, -4, 0, 0); g.quadraticCurveTo(-4, -4, 0, -60);
      g.fill();
      g.restore();
    }
    return toTex(c, { wrap: false });
  };
  tex.dust = function () {
    const S = 64, c = mk(S, S), g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(235,225,205,0.8)');
    gr.addColorStop(1, 'rgba(235,225,205,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, S, S);
    return toTex(c, { wrap: false });
  };

  // 団地の壁（窓とベランダ）
  tex.facade = function () {
    const W = 256, H = 256, c = mk(W, H), g = c.getContext('2d'), R = P4.mulberry32(101);
    g.fillStyle = '#ece6d8';
    g.fillRect(0, 0, W, H);
    for (let fy = 0; fy < 4; fy++) {
      for (let fx = 0; fx < 4; fx++) {
        const x = fx * 64, y = fy * 64;
        g.fillStyle = '#5f7486';
        g.fillRect(x + 10, y + 12, 44, 30);
        g.fillStyle = 'rgba(200,225,245,0.45)';
        g.fillRect(x + 10, y + 12, 44, 10);
        if (R() < 0.35) { g.fillStyle = R() < 0.5 ? '#e9e3cf' : '#d8e0e8'; g.fillRect(x + 12, y + 14, 18, 26); }
        g.fillStyle = '#f7f4ec';
        g.fillRect(x + 4, y + 40, 56, 12);
        g.fillStyle = 'rgba(0,0,0,0.12)';
        g.fillRect(x + 4, y + 52, 56, 3);
      }
    }
    return toTex(c);
  };

  // モンシロチョウの羽
  tex.wing = function () {
    const S = 128, c = mk(S, S), g = c.getContext('2d');
    g.fillStyle = '#fbfbf6';
    g.beginPath();
    g.moveTo(4, 64);
    g.bezierCurveTo(20, 4, 110, 0, 122, 30);
    g.bezierCurveTo(126, 50, 90, 62, 70, 64);
    g.bezierCurveTo(100, 70, 112, 110, 80, 122);
    g.bezierCurveTo(50, 128, 14, 96, 4, 64);
    g.fill();
    g.fillStyle = '#4b4b4b';
    g.beginPath(); g.ellipse(112, 24, 14, 10, 0.5, 0, 7); g.fill();
    g.beginPath(); g.arc(82, 42, 7, 0, 7); g.fill();
    g.fillStyle = 'rgba(235,230,160,0.5)';
    g.beginPath(); g.ellipse(30, 66, 20, 10, 0, 0, 7); g.fill();
    return toTex(c, { wrap: false });
  };

  // ひまわりの種の面
  tex.seeds = function () {
    const S = 256, c = mk(S, S), g = c.getContext('2d');
    g.fillStyle = '#4a2c14';
    g.fillRect(0, 0, S, S);
    const ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 900; i++) {
      const r = Math.sqrt(i / 900) * 126, a = i * ga;
      const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r;
      const k = r / 126;
      g.fillStyle = k < 0.35 ? '#6b4a1c' : k > 0.85 ? '#2c1a0c' : i % 3 ? '#3a2410' : '#5a3a18';
      g.beginPath(); g.arc(x, y, 2.6 + k * 1.2, 0, 7); g.fill();
    }
    return toTex(c, { wrap: false });
  };

  // 明るさから法線マップを作る（葉のでこぼこ）
  tex.normalFrom = function (src, strength) {
    const S = src.width, H = src.height;
    const sg = src.getContext('2d').getImageData(0, 0, S, H).data;
    const lum = new Float32Array(S * H);
    for (let i = 0; i < S * H; i++) lum[i] = (sg[i * 4] * 0.3 + sg[i * 4 + 1] * 0.59 + sg[i * 4 + 2] * 0.11) / 255;
    const c = mk(S, H), g = c.getContext('2d');
    const img = g.createImageData(S, H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < S; x++) {
        const dx = lum[y * S + ((x + 1) % S)] - lum[y * S + ((x + S - 1) % S)];
        const dy = lum[((y + 1) % H) * S + x] - lum[((y + H - 1) % H) * S + x];
        let nx = -dx * strength, ny = dy * strength, nz = 1;
        const l = Math.hypot(nx, ny, nz);
        const i = (y * S + x) * 4;
        img.data[i] = (nx / l * 0.5 + 0.5) * 255;
        img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255;
        img.data[i + 2] = (nz / l * 0.5 + 0.5) * 255;
        img.data[i + 3] = 255;
      }
    g.putImageData(img, 0, 0);
    return toTex(c, { srgb: false });
  };

  // 机（タイトル画面の背景、木の天板）
  tex.tableDataURL = function (w, h) {
    const c = mk(w, h), g = c.getContext('2d'), R = P4.mulberry32(111);
    g.fillStyle = '#c99a66';
    g.fillRect(0, 0, w, h);
    const plank = h / 4;
    for (let p = 0; p < 4; p++) {
      const y0 = p * plank;
      const tint = (R() - 0.5) * 18;
      g.fillStyle = `rgba(${150 + tint},${100 + tint},${60},0.18)`;
      g.fillRect(0, y0, w, plank);
      for (let i = 0; i < 70; i++) {
        const yy = y0 + R() * plank, amp = 1 + R() * 5, ph = R() * 6, f = 120 + R() * 200;
        g.strokeStyle = R() < 0.65 ? `rgba(120,75,40,${0.12 + R() * 0.25})` : `rgba(240,200,150,${0.12 + R() * 0.2})`;
        g.lineWidth = 0.7 + R() * 2.2;
        g.beginPath();
        for (let x = 0; x <= w; x += 10) {
          const y = yy + Math.sin(x / f + ph) * amp;
          if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      }
      g.fillStyle = 'rgba(70,40,20,0.45)';
      g.fillRect(0, y0, w, 2);
      g.fillStyle = 'rgba(255,230,190,0.25)';
      g.fillRect(0, y0 + 2, w, 1.5);
    }
    // 窓からの光
    const lg = g.createRadialGradient(w * 0.35, h * 0.3, 0, w * 0.35, h * 0.3, w * 0.9);
    lg.addColorStop(0, 'rgba(255,250,235,0.35)');
    lg.addColorStop(1, 'rgba(60,30,10,0.25)');
    g.fillStyle = lg;
    g.fillRect(0, 0, w, h);
    return c.toDataURL('image/jpeg', 0.85);
  };
})();
