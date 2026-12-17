// おしいれ1ミリ — 本体
// 真っ暗な押し入れの襖を、指で1ミリずつ開けて覗く。開けているほど奥の「なにか」が近づく。
// 怖くなったら閉める（タップでぴしゃっ）。閉めても、内側からコンコン。
(() => {
  'use strict';
  const cvs = document.getElementById('c');
  const ctx = cvs.getContext('2d');
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rand = (a, b) => a + Math.random() * (b - a);
  const eIn = (t) => t * t;
  const eOut = (t) => 1 - (1 - t) * (1 - t);
  const eIO = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const mixC = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const rgb = (c, m = 1, a = 1) =>
    'rgba(' + Math.min(255, (c[0] * m) | 0) + ',' + Math.min(255, (c[1] * m) | 0) + ',' + Math.min(255, (c[2] * m) | 0) + ',' + a + ')';
  function mulberry(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rrect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function ell(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); }
  function quad(g, a, b, c, d) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); }

  // ------------------------------------------------------------------ 画面とレイアウト
  let W = 0, H = 0, DPR = 1;
  const S = { x: 0, y: 0, w: 0, h: 0 };
  const L = {};
  const LY = {};

  function mkLayer(w, h) {
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(w * DPR)); cv.height = Math.max(1, Math.ceil(h * DPR));
    const g = cv.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0);
    return { cv, g, w, h };
  }

  function layout() {
    const sw = S.w, sh = S.h, sx = S.x, sy = S.y;
    L.sw = sw; L.sh = sh;
    L.x0 = sx + sw * 0.165; L.x1 = sx + sw * 0.835;
    L.seam = (L.x0 + L.x1) / 2; L.doorW = (L.x1 - L.x0) / 2;
    L.pw = sw * 0.03;
    L.lin0 = sy + sh * 0.028; L.lin1 = sy + sh * 0.072;
    L.yTop = L.lin1; L.ySill = sy + sh * 0.8; L.sill1 = sy + sh * 0.828;
    L.doorH = L.ySill - L.yTop;
    L.shelfTop = sy + sh * 0.405; L.shelfBot = sy + sh * 0.44;
    L.vpx = L.seam; L.vpy = sy + sh * 0.585;
    L.maxOff = L.doorW * 0.86;
    L.step = sh * 0.0062; // iPad Pro で ほぼ 1mm
    L.handleY = sy + sh * 0.47; L.handleR = sh * 0.026; L.handleDx = L.doorW * 0.16;
    L.lamp = { x: sx + sw * 0.062, y: sy + sh * 0.975, w: sw * 0.07, h: sh * 0.25 };
    L.bunny = { x: sx + sw * 0.158, y: sy + sh * 0.975, s: sh * 0.19 };
    L.gift = { x0: sx + sw * 0.27, dx: sw * 0.058, y: sy + sh * 0.915, s: sh * 0.052 };
    L.floorY = L.sill1;
    L.fBottom = (sy + sh - L.vpy) / (L.floorY - L.vpy) + 0.08;
  }
  const P = (x, y, f) => [L.vpx + (x - L.vpx) * f, L.vpy + (y - L.vpy) * f];

  function resize() {
    const fracL = L.maxOff ? D.L.off / L.maxOff : 0, fracR = L.maxOff ? D.R.off / L.maxOff : 0;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR);
    cvs.style.width = W + 'px'; cvs.style.height = H + 'px';
    let sw = W, sh = H;
    const ar = W / H;
    if (ar > 1.62) sw = H * 1.62;
    else if (ar < 1.28) sh = W / 1.28;
    S.x = (W - sw) / 2; S.y = (H - sh) / 2; S.w = sw; S.h = sh;
    layout();
    D.L.off = fracL * L.maxOff; D.R.off = fracR * L.maxOff;
    buildBG(); buildDoors(); buildLight(); buildVig();
    initMotes();
    for (const it of G.items) { const p = slotPos(G.items.indexOf(it)); it.x = p[0]; it.y = p[1]; }
  }

  // ------------------------------------------------------------------ 状態
  const D = {
    L: { off: 0, acc: 0, anim: null, shake: 0, jolt: 0 },
    R: { off: 0, acc: 0, anim: null, shake: 0, jolt: 0 },
  };
  const T = { // 奥の「なにか」
    p: 0.05, pv: 0.05, f: 0.1, hop: null, hopCd: 1, nextHop: 0.06,
    level: 'lower', eyeSide: 1, xw: 0, hidden: false,
    blinkT: 3, blinkPh: 1, blinkDur: 0.2, blinkV: 0,
    look: [0, 0.15], lookV: [0, 0.15],
  };
  const B = { // ぬいぐるみのうさぎ
    fear: 0, jumpT: 9, jumpA: 0, cover: 0, coverV: 0, sleep: 0, squish: 0, look: 0, lookV: 0,
    happy: 0, happyV: 0, hearts: [], earW: 0,
  };
  const GIFTS_KEY = 'oshiire1mm.gifts';
  function loadGifts() { try { return Math.max(0, parseInt(localStorage.getItem(GIFTS_KEY) || '0', 10) || 0); } catch (e) { return 0; } }
  function saveGifts() { try { localStorage.setItem(GIFTS_KEY, String(G.gifts)); } catch (e) {} }

  const G = {
    t: 0, dt: 0, mode: 'play', idle: 0, closedT: 0,
    seq: [], seqT: 0, timers: [],
    lit: 0, lampBoost: 0, lampTarget: 0, lampPulse: 0, lampI: 1, dip: 0,
    shake: 0, opened: 0, hintA: 0,
    knockCd: 9, lastKnock: 0, peekCd: 17, kseq: null, peek: null,
    gifts: loadGifts(), items: [], sparks: [], dust: [], motes: [], ripples: [],
    ptrs: new Map(), gap: 0, gapC: 0, lightIn: 0, cool: 0, doorSpeed: 0, lastTick: 0,
    lean: 0, leanTarget: 0, finaleHold: false, giftSide: 'R',
  };
  for (let i = Math.max(0, G.gifts - 10); i < G.gifts; i++) G.items.push({ type: i % 10, x: 0, y: 0, s: 1, rot: 0, state: 'rest', t: 0, jig: 0, alpha: 1 });

  T.reset = function (p0) {
    T.p = T.pv = p0; T.hop = null; T.hopCd = 1.2;
    T.level = Math.random() < 0.7 ? 'lower' : 'upper';
    T.eyeSide = Math.random() < 0.5 ? -1 : 1;
    T.xw = rand(-0.3, 0.3) * L.doorW; T.hidden = false;
  };
  T.blinkNow = function (dur = 0.2) { T.blinkPh = 0; T.blinkDur = dur; };

  // ------------------------------------------------------------------ 静的レイヤー
  function buildBG() {
    const Lr = mkLayer(W, H), g = Lr.g, R = mulberry(7);
    const { x: sx, y: sy, w: sw, h: sh } = S;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.save(); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip();
    // 壁（聚楽）
    g.fillStyle = '#b6a786'; g.fillRect(sx, sy, sw, sh);
    for (let i = 0; i < 3200; i++) {
      g.fillStyle = R() < 0.5 ? 'rgba(90,70,40,0.10)' : 'rgba(255,245,220,0.10)';
      g.fillRect(sx + R() * sw, sy + R() * sh, 1 + R() * 1.6, 1 + R() * 1.6);
    }
    // 鴨居
    const lg = g.createLinearGradient(0, L.lin0, 0, L.lin1);
    lg.addColorStop(0, '#7a5838'); lg.addColorStop(0.7, '#5f422a'); lg.addColorStop(1, '#3b2818');
    g.fillStyle = lg; g.fillRect(L.x0 - 2, L.lin0, L.x1 - L.x0 + 4, L.lin1 - L.lin0);
    g.strokeStyle = 'rgba(40,25,12,0.25)'; g.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      const y = L.lin0 + (L.lin1 - L.lin0) * (0.12 + R() * 0.7);
      g.beginPath(); g.moveTo(L.x0, y);
      for (let x = L.x0; x <= L.x1; x += 40) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 1.2);
      g.stroke();
    }
    // 柱
    const pillar = (px) => {
      const pg = g.createLinearGradient(px, 0, px + L.pw, 0);
      pg.addColorStop(0, '#8d6846'); pg.addColorStop(0.35, '#7a5637'); pg.addColorStop(1, '#553a24');
      g.fillStyle = pg; g.fillRect(px, sy, L.pw, L.sill1 - sy + sh * 0.004);
      g.strokeStyle = 'rgba(50,30,15,0.22)'; g.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const x = px + L.pw * (0.15 + R() * 0.7);
        g.beginPath(); g.moveTo(x, sy);
        for (let y = sy; y <= L.sill1; y += 30) g.lineTo(x + Math.sin(y * 0.012 + i * 2) * 1.4, y);
        g.stroke();
      }
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(px + L.pw - 2, sy, 2, L.sill1 - sy);
    };
    pillar(L.x0 - L.pw); pillar(L.x1);
    // 畳寄せ
    g.fillStyle = '#5c412a';
    g.fillRect(sx, L.sill1 - sh * 0.012, L.x0 - L.pw - sx, sh * 0.012);
    g.fillRect(L.x1 + L.pw, L.sill1 - sh * 0.012, sx + sw - L.x1 - L.pw, sh * 0.012);
    // 敷居
    const sg = g.createLinearGradient(0, L.ySill, 0, L.sill1);
    sg.addColorStop(0, '#b08a5e'); sg.addColorStop(0.18, '#8c6a46'); sg.addColorStop(1, '#5d432b');
    g.fillStyle = sg; g.fillRect(L.x0 - L.pw, L.ySill, L.x1 - L.x0 + L.pw * 2, L.sill1 - L.ySill);
    // 畳
    const tg = g.createLinearGradient(0, L.sill1, 0, sy + sh);
    tg.addColorStop(0, '#8b8650'); tg.addColorStop(1, '#a8a062');
    g.fillStyle = tg; g.fillRect(sx, L.sill1, sw, sy + sh - L.sill1);
    for (let y = L.sill1 + 1; y < sy + sh; y += 2.6) {
      g.fillStyle = ((y / 2.6) | 0) % 2 ? 'rgba(70,64,25,0.08)' : 'rgba(255,250,200,0.05)';
      g.fillRect(sx, y, sw, 1.2);
    }
    // 畳の縁（奥へ消えていく）
    const heri = (xw) => {
      const hw = sw * 0.011;
      const a = P(xw - hw, L.floorY, 1), b = P(xw + hw, L.floorY, 1), c = P(xw + hw, L.floorY, L.fBottom), d = P(xw - hw, L.floorY, L.fBottom);
      g.fillStyle = '#26301f'; quad(g, a, b, c, d); g.fill();
      g.strokeStyle = 'rgba(120,130,90,0.35)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(d[0], d[1]); g.moveTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.stroke();
    };
    heri(L.x0 - L.pw * 0.5); heri(L.x1 + L.pw * 0.5);
    { const f = 1.55, y = L.vpy + (L.floorY - L.vpy) * f; g.fillStyle = 'rgba(60,55,20,0.28)'; g.fillRect(sx, y, sw, 1.5); }
    // 敷居の下の影
    const cg = g.createLinearGradient(0, L.sill1, 0, L.sill1 + sh * 0.03);
    cg.addColorStop(0, 'rgba(0,0,0,0.35)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = cg; g.fillRect(sx, L.sill1, sw, sh * 0.03);
    g.restore();
    LY.bg = Lr;
  }

  function buildDoors() {
    const w = L.doorW, h = L.doorH, R = mulberry(21);
    const comp = mkLayer(w * 2, h), g = comp.g;
    const pg = g.createLinearGradient(0, 0, 0, h);
    pg.addColorStop(0, '#f0e7cd'); pg.addColorStop(1, '#e5d9b9');
    g.fillStyle = pg; g.fillRect(0, 0, w * 2, h);
    g.lineWidth = 0.7;
    for (let i = 0; i < 1500; i++) {
      const x = R() * w * 2, y = R() * h, l = 4 + R() * 14, a = R() * TAU;
      g.strokeStyle = R() < 0.6 ? 'rgba(165,145,100,0.10)' : 'rgba(255,255,245,0.28)';
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + R() * 3, y + Math.sin(a) * l * 0.5 + R() * 3, x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    // 月
    const mx = w * 1.58, my = h * 0.2, mr = h * 0.075;
    const mg = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
    mg.addColorStop(0, '#fbf6e6'); mg.addColorStop(1, '#ddd3b8');
    g.fillStyle = mg; ell(g, mx, my, mr, mr); g.fill();
    g.strokeStyle = 'rgba(190,160,90,0.7)'; g.lineWidth = 2.2; g.stroke();
    // 金の霞
    const band = (cx, cy, bw, bh, al) => {
      for (let k = 0; k < 4; k++) {
        g.fillStyle = 'rgba(205,172,95,' + al / 3 + ')';
        ell(g, cx + (k - 1.5) * bw * 0.12, cy + (k % 2 ? 1 : -1) * bh * 0.08, bw / 2 * (1 - k * 0.12), bh / 2 * (1 - k * 0.08));
        g.fill();
      }
    };
    band(w * 0.55, h * 0.15, w * 1.0, h * 0.07, 0.7);
    band(w * 1.45, h * 0.27, w * 1.15, h * 0.06, 0.6);
    band(w * 0.75, h * 0.6, w * 1.3, h * 0.05, 0.55);
    band(w * 1.6, h * 0.74, w * 0.95, h * 0.06, 0.55);
    // すすき
    g.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const bx = R() * w * 2, len = h * (0.16 + R() * 0.2), bend = (R() - 0.3) * len * 0.6;
      g.strokeStyle = 'rgba(130,115,70,0.42)'; g.lineWidth = 1.2 + R();
      g.beginPath(); g.moveTo(bx, h); g.quadraticCurveTo(bx + bend * 0.2, h - len * 0.6, bx + bend, h - len); g.stroke();
      if (R() < 0.6) {
        g.strokeStyle = 'rgba(190,165,110,0.5)'; g.lineWidth = 2.4;
        g.beginPath(); g.moveTo(bx + bend, h - len);
        g.quadraticCurveTo(bx + bend + len * 0.12, h - len * 1.02, bx + bend + len * 0.2, h - len * 0.9); g.stroke();
      }
    }
    const fw = Math.max(5, w * 0.03);
    const mkDoor = (side) => {
      const Lr = mkLayer(w, h), d = Lr.g;
      d.drawImage(comp.cv, side === 'L' ? 0 : comp.cv.width / 2, 0, comp.cv.width / 2, comp.cv.height, 0, 0, w, h);
      // 紙の縁の影
      const sh = (x0, y0, x1, y1) => { const gr = d.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(60,40,20,0.22)'); gr.addColorStop(1, 'rgba(60,40,20,0)'); return gr; };
      d.fillStyle = sh(0, fw, 0, fw + 10); d.fillRect(0, fw, w, 10);
      d.fillStyle = sh(fw, 0, fw + 8, 0); d.fillRect(fw, 0, 8, h);
      d.fillStyle = sh(w - fw, 0, w - fw - 8, 0); d.fillRect(w - fw - 8, 0, 8, h);
      // 縁
      d.fillStyle = '#1d1611';
      d.fillRect(0, 0, w, fw); d.fillRect(0, h - fw, w, fw); d.fillRect(0, 0, fw, h); d.fillRect(w - fw, 0, fw, h);
      d.fillStyle = 'rgba(255,225,170,0.10)';
      d.fillRect(0, 0, w, 1.5); d.fillRect(0, 0, 1.5, h);
      d.fillStyle = 'rgba(120,90,60,0.35)';
      d.fillRect(fw - 1, fw - 1, w - fw * 2 + 2, 1); d.fillRect(fw - 1, fw - 1, 1, h - fw * 2 + 2);
      // 引手
      const hx = side === 'L' ? w - L.handleDx : L.handleDx, hy = L.handleY - L.yTop, r = L.handleR;
      d.fillStyle = 'rgba(0,0,0,0.18)'; ell(d, hx + 1.5, hy + 2, r * 1.05, r * 1.05); d.fill();
      d.fillStyle = '#3b2c1b'; ell(d, hx, hy, r, r); d.fill();
      d.strokeStyle = '#a5844a'; d.lineWidth = r * 0.14; ell(d, hx, hy, r * 0.93, r * 0.93); d.stroke();
      const ig = d.createRadialGradient(hx + r * 0.15, hy + r * 0.2, 0, hx, hy, r * 0.72);
      ig.addColorStop(0, '#0c0806'); ig.addColorStop(1, '#2d2216');
      d.fillStyle = ig; ell(d, hx, hy, r * 0.72, r * 0.72); d.fill();
      d.strokeStyle = 'rgba(255,230,170,0.5)'; d.lineWidth = r * 0.08;
      d.beginPath(); d.arc(hx, hy, r * 0.93, Math.PI * 1.05, Math.PI * 1.45); d.stroke();
      return Lr;
    };
    LY.doorL = mkDoor('L'); LY.doorR = mkDoor('R');
  }

  function buildLight() { // 部屋の明かり（掛け算で重ねる）
    const Lr = mkLayer(W, H), g = Lr.g;
    g.fillStyle = '#4e5779'; g.fillRect(0, 0, W, H);
    const lx = L.lamp.x, ly = L.lamp.y - L.lamp.h * 0.55;
    let gr = g.createRadialGradient(lx, ly, 0, lx, ly, S.w * 0.85);
    gr.addColorStop(0, '#fff4dc'); gr.addColorStop(0.22, '#ecd5b2'); gr.addColorStop(0.55, '#9a8f9c'); gr.addColorStop(1, 'rgba(78,87,121,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    gr = g.createRadialGradient(L.seam, L.handleY, 0, L.seam, L.handleY, S.w * 0.48);
    gr.addColorStop(0, 'rgba(178,180,210,0.6)'); gr.addColorStop(1, 'rgba(178,180,210,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    gr = g.createLinearGradient(0, S.y, 0, S.y + S.h * 0.32);
    gr.addColorStop(0, 'rgba(25,28,48,0.75)'); gr.addColorStop(1, 'rgba(25,28,48,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    LY.light = Lr;
  }
  function buildVig() {
    const Lr = mkLayer(W, H), g = Lr.g;
    const cx = W / 2, cy = H * 0.55;
    const gr = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.38, cx, cy, Math.max(W, H) * 0.78);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.85)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    LY.vig = Lr;
  }
  function initMotes() {
    G.motes = [];
    for (let i = 0; i < 46; i++) {
      G.motes.push({ x: rand(L.x0, L.x1), y: rand(L.yTop, L.ySill), r: rand(0.6, 1.8), w: rand(0.6, 2.2), ph: rand(0, TAU), vx: rand(-4, 4), vy: rand(-3, 3) });
    }
  }

  // ------------------------------------------------------------------ 便利関数
  const panX = (x) => clamp((x - W / 2) / (W / 2), -1, 1) * 0.6;
  const gapCenter = () => L.seam + (D.R.off - D.L.off) / 2;
  function addRipple(x, y, inside, amp = 1) { G.ripples.push({ x, y, t: 0, inside, amp }); }
  function lintelDust(n = 6) {
    for (let i = 0; i < n; i++) G.dust.push({ x: rand(L.x0 + 20, L.x1 - 20), y: L.lin1 + rand(0, 4), vx: rand(-6, 6), vy: rand(10, 30), life: rand(1.2, 2.4), t: 0, r: rand(0.8, 1.8) });
  }
  function sparkle(x, y, n = 6, spread = 30) {
    for (let i = 0; i < n; i++) G.sparks.push({ x: x + rand(-spread, spread), y: y + rand(-spread, spread * 0.6), t: 0, life: rand(0.5, 1.0), s: rand(4, 9) });
  }
  function slotPos(i) {
    const n = G.items.length, first = Math.max(0, n - 10), slot = i - first;
    return [L.gift.x0 + slot * L.gift.dx, L.gift.y];
  }
  function animDoor(side, to, dur, ease, onEnd) { D[side].anim = { from: D[side].off, to, t: 0, dur, ease, onEnd }; D[side].acc = 0; }
  function runSeq(list) { G.seq = list.map((e) => Object.assign({ done: false }, e)); G.seqT = 0; }
  function after(t, fn) { G.timers.push({ t, fn }); }

  // ------------------------------------------------------------------ 操作
  function closeAll(by) {
    let pending = 0;
    const thing = by === 'thing';
    for (const s of ['L', 'R']) {
      const d = D[s];
      if (d.off > 0.5) {
        pending++;
        animDoor(s, 0, (thing ? 0.07 : 0.09) + 0.1 * (d.off / L.maxOff), eIn, () => {
          if (--pending === 0) {
            Snd.slam(thing ? 1 : 0.62, 0);
            G.shake = Math.max(G.shake, thing ? 13 : 6);
            lintelDust(thing ? 14 : 5);
            B.jumpT = 0; B.jumpA = thing ? 1 : 0.5;
            if (!thing) { T.p = Math.max(0, T.p - 0.05); }
          }
        });
      }
    }
  }
  function flickClose(side) {
    animDoor(side, 0, 0.1, eIn, () => { Snd.slam(0.45, panX(side === 'L' ? L.seam - 40 : L.seam + 40)); G.shake = Math.max(G.shake, 4); });
  }
  function dragDoor(side, dx) {
    const d = D[side];
    if (d.anim) return;
    const open = side === 'R' ? dx : -dx;
    const ex = side === 'R' ? L.seam + d.off : L.seam - d.off;
    if (open > 0) {
      if (d.off >= L.maxOff - 0.01) { d.off = L.maxOff; return; }
      const ratio = 0.42 + 0.5 * (d.off / L.maxOff); // 重たい。はじめは特に。
      d.acc += open * ratio;
      let n = 0;
      while (d.acc >= L.step && d.off < L.maxOff) { d.acc -= L.step; d.off = Math.min(L.maxOff, d.off + L.step); n++; }
      if (n > 0) {
        d.jolt = 1; G.opened += n;
        if (G.t - G.lastTick > 0.035) { Snd.tick(panX(ex)); G.lastTick = G.t; }
      }
    } else if (open < 0) {
      d.acc = 0;
      const before = d.off;
      d.off = Math.max(0, d.off + open);
      if (before > 0 && d.off === 0) Snd.soft(0.4, panX(ex));
    }
  }
  function playerKnock(x, y) {
    Snd.knock(0.9, false, panX(x));
    addRipple(x, y, false, 1);
    D[x < L.seam ? 'L' : 'R'].shake = Math.max(D[x < L.seam ? 'L' : 'R'].shake, 0.5);
    if (!G.kseq) G.kseq = { n: 0, t: 0 };
    G.kseq.n++; G.kseq.t = 0;
    T.p = Math.min(0.9, T.p + 0.03); // 呼ぶと、来る
  }
  function thingKnock(n, vol) {
    const kx = clamp(L.vpx + T.xw, L.x0 + L.doorW * 0.15, L.x1 - L.doorW * 0.15);
    const ky = T.level === 'lower' ? lerp(L.shelfBot, L.ySill, 0.45) : lerp(L.yTop, L.shelfTop, 0.6);
    for (let i = 0; i < n; i++) {
      after(i * 0.3, () => {
        Snd.knock(vol, true, panX(kx));
        addRipple(kx + rand(-6, 6), ky + rand(-6, 6), true, vol);
        const s = kx < L.seam ? 'L' : 'R';
        D[s].shake = Math.max(D[s].shake, vol);
        if (B.sleep < 0.5 || vol > 0.5) { B.jumpT = 0; B.jumpA = 0.25 + 0.4 * vol; }
        B.look = clamp((kx - L.bunny.x) / (S.w * 0.4), -1, 1);
        if (vol > 0.55) lintelDust(3);
      });
    }
    G.lastKnock = G.t;
  }

  function classify(x, y, p) {
    for (let i = G.items.length - 1; i >= 0; i--) {
      const it = G.items[i];
      if (it.state === 'rest' && it.alpha > 0.5 && Math.hypot(x - it.x, y - it.y) < L.gift.s * 0.75) { p.gi = i; return 'gift'; }
    }
    const b = L.bunny;
    if (Math.hypot(x - b.x, y - (b.y - b.s * 0.45)) < b.s * 0.48) return 'bunny';
    const lp = L.lamp;
    if (x > lp.x - lp.w * 0.7 && x < lp.x + lp.w * 0.7 && y > lp.y - lp.h * 1.05 && y < lp.y + 10) return 'lamp';
    if (x >= L.x0 && x <= L.x1 && y >= L.yTop - 12 && y <= L.sill1 + 8) {
      p.side = x < gapCenter() ? 'L' : 'R';
      return 'door';
    }
    return 'none';
  }
  function tapAction(p) {
    if (p.kind === 'door') {
      if (G.gap > 0.5) closeAll('user');
      else playerKnock(p.x, p.y);
    } else if (p.kind === 'bunny') {
      B.squish = 1; B.jumpT = 0; B.jumpA = 0.35; Snd.squeak(panX(L.bunny.x));
      B.hearts.push({ x: L.bunny.x + rand(-10, 10), y: L.bunny.y - L.bunny.s * 0.85, t: 0 });
    } else if (p.kind === 'lamp') {
      G.lampPulse = 1; Snd.pop(panX(L.lamp.x));
    } else if (p.kind === 'gift') {
      const it = G.items[p.gi];
      if (it) { it.jig = 1; Snd.chime(GIFT_PITCH[it.type], 0.8, panX(it.x)); sparkle(it.x, it.y - L.gift.s * 0.3, 4, L.gift.s * 0.5); }
    }
  }

  function onDown(e) {
    e.preventDefault();
    Snd.unlock();
    try { cvs.setPointerCapture(e.pointerId); } catch (_) {}
    const x = e.clientX, y = e.clientY;
    G.idle = 0;
    const p = { id: e.pointerId, sx: x, sy: y, x, y, t0: G.t, lastT: performance.now(), vx: 0, moved: false, kind: 'none' };
    if (G.mode === 'peek') abortPeek();
    else if (G.mode === 'finale') finaleTap();
    else if (G.mode === 'play') {
      p.kind = classify(x, y, p);
      if (p.kind === 'door' && D[p.side].anim) p.kind = 'none';
    }
    G.ptrs.set(e.pointerId, p);
  }
  function onMove(e) {
    const p = G.ptrs.get(e.pointerId);
    if (!p) return;
    const x = e.clientX, y = e.clientY, nt = performance.now();
    const dx = x - p.x;
    const dtm = Math.max(1, nt - p.lastT);
    p.vx = p.vx * 0.55 + (dx / dtm) * 0.45; p.lastT = nt;
    p.x = x; p.y = y;
    if (Math.hypot(x - p.sx, y - p.sy) > 10) p.moved = true;
    if (p.kind === 'door' && G.mode === 'play') dragDoor(p.side, dx);
    G.idle = 0;
  }
  function onUp(e) {
    const p = G.ptrs.get(e.pointerId);
    if (!p) return;
    G.ptrs.delete(e.pointerId);
    if (G.mode !== 'play') return;
    const quick = G.t - p.t0 < 0.5;
    if (!p.moved && quick) tapAction(p);
    else if (p.kind === 'door' && p.moved) {
      const vOpen = p.side === 'R' ? p.vx : -p.vx;
      if (vOpen < -0.9 && D[p.side].off > 0.5 && !D[p.side].anim) flickClose(p.side);
    }
  }
  cvs.addEventListener('pointerdown', onDown, { passive: false });
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  ['touchend', 'click'].forEach((ev) => document.addEventListener(ev, () => Snd.unlock(), { passive: true }));
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('visibilitychange', () => Snd.pause(document.hidden));
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 200));

  // ------------------------------------------------------------------ できごと
  function startClimax() {
    G.mode = 'climax';
    G.kseq = null;
    for (const p of G.ptrs.values()) p.kind = 'none';
    const side = D.R.off >= D.L.off ? 'R' : 'L';
    G.giftSide = side;
    runSeq([
      { t: 0.0, fn: () => { G.leanTarget = 1; } },
      { t: 1.05, fn: () => { T.blinkNow(0.45); } },
      { t: 1.75, fn: () => { closeAll('thing'); B.cover = 1; } },
      { t: 1.95, fn: () => { T.hidden = true; G.leanTarget = 0; G.lean = 0; } },
      { t: 3.1, fn: () => { thingKnock(2, 0.45); } },
      { t: 4.3, fn: () => { Snd.creak(0.35, 0.45, panX(L.seam)); animDoor(side, L.step * 4, 0.35, eOut); } },
      { t: 4.75, fn: () => { spawnGift(side); } },
      { t: 5.6, fn: () => { animDoor(side, 0, 0.35, eIn, () => Snd.soft(0.4)); } },
      { t: 6.1, fn: () => {
        B.cover = 0; T.reset(0.1); G.mode = 'play'; G.closedT = 0; G.knockCd = rand(6, 10); G.idle = 0;
      } },
    ]);
  }
  function startPeek() {
    G.mode = 'peek';
    const side = Math.random() < 0.5 ? 'L' : 'R';
    const ex = side === 'R' ? L.seam + 10 : L.seam - 10;
    G.peek = { side, look: [0, 0.1], lookV: [0, 0.1] };
    runSeq([
      { t: 0.0, fn: () => { Snd.creak(0.45, 0.5, panX(ex)); animDoor(side, L.step * 2, 0.45, eOut); } },
      { t: 1.2, fn: () => { Snd.creak(0.5, 0.55, panX(ex)); animDoor(side, L.step * 6, 0.6, eOut); } },
      { t: 2.0, fn: () => { G.peek.look = [-1, 0.5]; } },
      { t: 3.1, fn: () => { G.peek.look = [0.9, 0.2]; } },
      { t: 4.1, fn: () => { G.peek.look = [0, 0.05]; } },
      { t: 5.0, fn: () => { T.blinkNow(0.3); } },
      { t: 5.8, fn: () => { animDoor(side, 0, 0.5, eIn, () => Snd.soft(0.45, panX(ex))); } },
      { t: 6.5, fn: () => { G.peek = null; G.mode = 'play'; G.peekCd = rand(20, 30); } },
    ]);
  }
  function abortPeek() {
    if (!G.peek) return;
    const side = G.peek.side;
    T.blinkNow(0.15);
    D[side].anim = null;
    runSeq([
      { t: 0.12, fn: () => { animDoor(side, 0, 0.13, eIn, () => Snd.soft(0.7)); } },
      { t: 0.4, fn: () => { G.peek = null; G.mode = 'play'; G.peekCd = rand(20, 30); } },
    ]);
  }
  function startFinale() {
    if (G.mode !== 'play' || G.gap > 0.5 || G.ptrs.size > 0) { after(1.0, startFinale); return; }
    G.mode = 'finale'; G.lit = 1; T.hidden = true;
    runSeq([
      { t: 0.0, fn: () => { G.lampTarget = 1; Snd.chime(0.75, 0.5); } },
      { t: 0.9, fn: () => { animDoor('L', L.maxOff, 2.8, eIO); animDoor('R', L.maxOff, 2.8, eIO); Snd.creak(0.5, 0.3); } },
      { t: 3.8, fn: () => { G.finaleHold = true; B.happy = 1; } },
      { t: 11.0, fn: finaleClose },
    ]);
  }
  function finaleTap() { if (G.finaleHold) finaleClose(); }
  function finaleClose() {
    if (!G.finaleHold) return;
    G.finaleHold = false; B.happy = 0;
    runSeq([
      { t: 0, fn: () => { animDoor('L', 0, 1.8, eIO); animDoor('R', 0, 1.8, eIO, () => Snd.soft(0.5)); } },
      { t: 2.0, fn: () => { G.lit = 0; G.lampTarget = 0; T.reset(0.04); } },
      { t: 3.3, fn: () => { thingKnock(1, 0.4); } }, // ……まだ、いる。
      { t: 3.6, fn: () => { G.mode = 'play'; G.closedT = 0; G.idle = 0; G.knockCd = rand(8, 12); } },
    ]);
  }
  function spawnGift(side) {
    const gx = side === 'R' ? L.seam + D.R.off * 0.5 : L.seam - D.L.off * 0.5;
    const type = G.gifts % GIFT.length;
    G.gifts++; saveGifts();
    const it = { type, x: gx, y: L.ySill + L.sh * 0.004, s: 0.55, rot: 0, state: 'roll', t: 0, jig: 0, alpha: 1,
      sx: gx, sy: L.ySill + L.sh * 0.004, rx: gx + rand(-0.03, 0.03) * L.sw, ry: L.sill1 + L.sh * 0.07 };
    G.items.push(it);
    Snd.roll(0.75, panX(gx));
  }

  // ------------------------------------------------------------------ 更新
  function update(dt) {
    G.t += dt; G.dt = dt; G.idle += dt;
    // 予定表
    if (G.seq.length) {
      G.seqT += dt;
      const cur = G.seq;
      for (const e of cur) {
        if (!e.done && G.seqT >= e.t) { e.done = true; e.fn(); if (G.seq !== cur) break; }
      }
      if (G.seq === cur && cur.every((e) => e.done)) G.seq = [];
    }
    for (let i = G.timers.length - 1; i >= 0; i--) {
      const tm = G.timers[i]; tm.t -= dt;
      if (tm.t <= 0) { G.timers.splice(i, 1); tm.fn(); }
    }
    // ふすま
    const prevGap = D.L.off + D.R.off;
    for (const s of ['L', 'R']) {
      const d = D[s];
      if (d.anim) {
        d.anim.t += dt;
        const k = clamp(d.anim.t / d.anim.dur, 0, 1);
        d.off = lerp(d.anim.from, d.anim.to, d.anim.ease(k));
        if (k >= 1) { const cb = d.anim.onEnd; d.anim = null; if (cb) cb(); }
      }
      d.shake = Math.max(0, d.shake - dt * 4);
      d.jolt = Math.max(0, d.jolt - dt * 14);
    }
    G.gap = D.L.off + D.R.off;
    G.gapC = gapCenter();
    G.doorSpeed = lerp(G.doorSpeed, Math.abs(G.gap - prevGap) / Math.max(dt, 1e-3), 0.35);
    G.lightIn = Math.pow(clamp(G.gap / (L.doorW * 0.5), 0, 1), 0.6);
    const open = G.gap > 0.5;

    if (G.mode === 'play') {
      if (open) {
        const gN = G.gap / (2 * L.maxOff);
        T.p = Math.min(1, T.p + dt * (0.022 + 0.17 * Math.sqrt(gN))); // 開けているほど、はやく来る
        G.closedT = 0;
        if (T.p >= 1 && T.pv >= 0.995 && !T.hop) startClimax();
      } else {
        G.closedT += dt;
        T.p = Math.max(0, T.p - dt * 0.02);
        if (G.closedT > 2 && T.p > 0.18 && !G.kseq) {
          G.knockCd -= dt;
          if (G.knockCd <= 0) { thingKnock(Math.random() < 0.7 ? 2 : 3, 0.25 + 0.8 * T.p); G.knockCd = rand(7, 13) * (1.25 - T.p * 0.6); }
        }
        if (G.idle > 8 && G.t - G.lastKnock > 14 && G.timers.length === 0) thingKnock(2, 0.32);
        G.peekCd -= dt;
        if (G.idle > 11 && G.closedT > 6 && G.peekCd <= 0 && !G.kseq && G.timers.length === 0) startPeek();
      }
      if (G.kseq) {
        G.kseq.t += dt;
        if (G.kseq.t > 0.8) {
          const n = Math.min(5, G.kseq.n); G.kseq = null;
          if (T.p > 0.06 || Math.random() < 0.6) after(rand(0.25, 0.6), () => thingKnock(n, 0.22 + 0.75 * T.p));
        }
      }
    }
    updateThing(dt);
    updateBunny(dt);
    // 演出
    G.lean += (G.leanTarget - G.lean) * Math.min(1, dt * 1.6);
    G.lampBoost += (G.lampTarget - G.lampBoost) * Math.min(1, dt * 1.5);
    G.lampPulse = Math.max(0, G.lampPulse - dt * 1.8);
    G.shake = Math.max(0, G.shake - dt * 40);
    const coolT = G.mode === 'climax' ? (T.hidden ? 0.3 : 0.7) : G.mode === 'finale' ? 0 : open ? T.pv * 0.6 : T.pv * 0.25;
    G.cool += (coolT - G.cool) * Math.min(1, dt * 1.5);
    if (G.dip > 0) G.dip = Math.max(0, G.dip - dt * 6);
    else if (open && G.mode === 'play' && Math.random() < dt * T.pv * 0.5) G.dip = 1;
    G.lampI = 1 + 0.025 * Math.sin(G.t * 11.3) + 0.02 * Math.sin(G.t * 17.9 + 1) - G.dip * 0.22 + G.lampPulse * 0.45 + G.lampBoost * 0.25;
    const showHint = G.opened < 4 && G.mode === 'play' && G.ptrs.size === 0 && G.t > 1.0 && !open;
    G.hintA += ((showHint ? 1 : 0) - G.hintA) * Math.min(1, dt * 3);
    // 粒
    for (const m of G.motes) {
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.x < L.x0) m.x = L.x1; if (m.x > L.x1) m.x = L.x0;
      if (m.y < L.yTop) m.y = L.ySill; if (m.y > L.ySill) m.y = L.yTop;
    }
    for (let i = G.dust.length - 1; i >= 0; i--) { const d = G.dust[i]; d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 30 * dt; if (d.t > d.life) G.dust.splice(i, 1); }
    for (let i = G.sparks.length - 1; i >= 0; i--) { const s = G.sparks[i]; s.t += dt; s.y -= 10 * dt; if (s.t > s.life) G.sparks.splice(i, 1); }
    for (let i = G.ripples.length - 1; i >= 0; i--) { const r = G.ripples[i]; r.t += dt; if (r.t > 0.8) G.ripples.splice(i, 1); }
    updateItems(dt);
    // 音
    Snd.set({
      room: 0.03,
      slide: clamp(G.doorSpeed / 700, 0, 1) * 0.14,
      drone: G.mode === 'peek' ? 0.025 : G.mode === 'climax' || T.hidden ? 0 : open ? sstep(0.3, 0.9, T.pv) * 0.05 : sstep(0.4, 1, T.pv) * 0.015,
      crickets: G.mode === 'finale' ? 0.9 : G.mode === 'climax' ? 0 : G.mode === 'peek' ? 0.12 : 1 - sstep(0.22, 0.5, T.pv),
      heart: G.mode === 'climax' ? 0 : open && G.mode === 'play' ? sstep(0.45, 0.8, T.pv) * 0.8 : 0,
      bpm: 70 + 70 * T.pv,
      breath: open && G.mode === 'play' ? sstep(0.72, 0.95, T.pv) : 0,
    });
    Snd.update(dt);
  }

  function updateThing(dt) {
    const fNear = T.level === 'lower' ? 1.5 : 1.05;
    // ぴょん、と距離を詰める（だんだん近くなる足音）
    if (T.hop) {
      T.hop.t += dt;
      const k = clamp(T.hop.t / T.hop.dur, 0, 1);
      T.pv = lerp(T.hop.from, T.hop.to, eIO(k));
      if (k >= 1) T.hop = null;
    } else {
      T.hopCd -= dt;
      const need = T.p - T.pv;
      if (T.hopCd <= 0 && (need > T.nextHop || (T.p >= 1 && need > 0.0005))) {
        const to = T.p;
        T.hop = { from: T.pv, to, t: 0, dur: 0.35 + (to - T.pv) * 1.2 };
        if (!T.hidden && G.mode === 'play') Snd.step(0.12 + 0.6 * to, panX(L.vpx + T.xw * T.f));
        T.hopCd = rand(0.25, 1.1); T.nextHop = rand(0.035, 0.08);
        for (const m of G.motes) { m.vx += rand(-6, 6); m.vy += rand(-4, 4); }
      }
      if (T.pv > T.p) T.pv = Math.max(T.p, T.pv - dt * 0.03);
    }
    for (const m of G.motes) { m.vx *= 1 - dt * 0.3; m.vy *= 1 - dt * 0.3; }
    T.f = 0.08 * Math.pow(fNear / 0.08, T.pv);
    // 隙間を追う（細い時は片目を合わせる）
    if (G.gap > 0.5 && G.mode === 'play') {
      const f = T.f, gc = G.gapC;
      const spS = L.sh * 0.125 * f, erS = L.sh * 0.031 * f;
      let tx = G.gap > (spS + 2 * erS) * 1.1 ? (gc - L.vpx) / f : (gc - L.vpx) / f - (T.eyeSide * L.sh * 0.125) / 2;
      tx = clamp(tx, -L.doorW * 0.85, L.doorW * 0.85);
      T.xw += (tx - T.xw) * (1 - Math.exp(-dt * 1.4));
    }
    // まばたき
    T.blinkT -= dt;
    if (T.blinkT <= 0) { T.blinkNow(rand(0.16, 0.24)); T.blinkT = rand(2.2, 6); }
    if (T.blinkPh < 1) T.blinkPh = Math.min(1, T.blinkPh + dt / T.blinkDur);
    T.blinkV = T.blinkPh < 1 ? Math.sin(T.blinkPh * Math.PI) : 0;
    // 目線：指のほう、指がなければこちら
    let tgt = [0, 0.12];
    if (G.mode === 'climax') tgt = [0, 0];
    else if (G.ptrs.size) {
      const p = G.ptrs.values().next().value;
      const sx = L.vpx + T.xw * T.f;
      tgt = [clamp((p.x - sx) / (S.w * 0.3), -1, 1), clamp((p.y - L.vpy) / (S.h * 0.3), -1, 1)];
    }
    T.lookV[0] += (tgt[0] - T.lookV[0]) * Math.min(1, dt * 5);
    T.lookV[1] += (tgt[1] - T.lookV[1]) * Math.min(1, dt * 5);
    if (G.peek) {
      G.peek.lookV[0] += (G.peek.look[0] - G.peek.lookV[0]) * Math.min(1, dt * 4);
      G.peek.lookV[1] += (G.peek.look[1] - G.peek.lookV[1]) * Math.min(1, dt * 4);
    }
  }

  function updateBunny(dt) {
    const open = G.gap > 0.5;
    const ft = G.mode === 'climax' ? 1 : G.mode === 'finale' ? 0 : G.mode === 'peek' ? 0.7 : open ? T.pv : T.pv * 0.35;
    B.fear += (ft - B.fear) * Math.min(1, dt * 2);
    B.coverV += (B.cover - B.coverV) * Math.min(1, dt * 9);
    B.happyV += (B.happy - B.happyV) * Math.min(1, dt * 4);
    B.jumpT += dt;
    B.squish = Math.max(0, B.squish - dt * 4);
    const sleepy = (G.mode === 'play' || G.mode === 'peek') && G.idle > 22 && (!open || G.mode === 'peek');
    B.sleep = sleepy ? Math.min(1, B.sleep + dt * 0.5) : Math.max(0, B.sleep - dt * 3);
    if (open) B.look = clamp((G.gapC - L.bunny.x) / (S.w * 0.4), -1, 1);
    B.lookV += (B.look - B.lookV) * Math.min(1, dt * 4);
    for (let i = B.hearts.length - 1; i >= 0; i--) { const h = B.hearts[i]; h.t += dt; h.y -= dt * 40; if (h.t > 1.2) B.hearts.splice(i, 1); }
  }

  function updateItems(dt) {
    const n = G.items.length, first = Math.max(0, n - 10);
    for (let i = 0; i < n; i++) {
      const it = G.items[i];
      it.jig = Math.max(0, it.jig - dt * 2.5);
      const [tx, ty] = slotPos(i);
      if (i < first) { it.alpha = Math.max(0, it.alpha - dt * 2); continue; }
      if (it.state === 'roll') {
        it.t += dt; const k = clamp(it.t / 0.8, 0, 1);
        it.x = lerp(it.sx, it.rx, eOut(k)); it.y = lerp(it.sy, it.ry, eOut(k)); it.s = lerp(0.55, 1, k); it.rot += dt * 9 * (1 - k);
        if (k >= 1) { it.state = 'hop'; it.t = 0; it.sx = it.x; it.sy = it.y; }
      } else if (it.state === 'hop') {
        it.t += dt; const k = clamp(it.t / 0.75, 0, 1);
        it.x = lerp(it.sx, tx, eIO(k)); it.y = lerp(it.sy, ty, eIO(k)) - Math.sin(k * Math.PI) * L.sh * 0.09; it.rot *= 1 - dt * 6;
        if (k >= 1) {
          it.state = 'rest'; it.rot = 0; it.jig = 1;
          Snd.chime(GIFT_PITCH[it.type], 1, panX(it.x)); sparkle(it.x, it.y - L.gift.s * 0.3, 8, L.gift.s * 0.7);
          B.jumpT = 0; B.jumpA = 0.3; B.look = clamp((it.x - L.bunny.x) / (S.w * 0.4), -1, 1);
          if (G.gifts > 0 && G.gifts % 5 === 0) after(1.8, startFinale);
        }
      } else {
        it.x += (tx - it.x) * Math.min(1, dt * 5); it.y += (ty - it.y) * Math.min(1, dt * 5);
      }
    }
    for (let i = G.items.length - 1; i >= 0; i--) if (G.items[i].alpha <= 0) G.items.splice(i, 1);
  }

  // ------------------------------------------------------------------ 描画：押し入れの中
  const PAL_DARK = { voidc: [4, 4, 7], back: [10, 10, 16], ceil: [38, 28, 21], under: [44, 33, 25], floor: [58, 43, 30], wall: [42, 32, 24], face: [74, 55, 38], far: [5, 5, 8] };
  const PAL_LIT = { voidc: [60, 46, 32], back: [128, 104, 74], ceil: [112, 90, 64], under: [126, 100, 70], floor: [156, 124, 84], wall: [140, 114, 82], face: [160, 120, 78], far: [92, 74, 54] };

  function thingState() {
    if (T.hidden || G.lit > 0.5) return null;
    let f, xw, level, look, pupil, bright;
    if (G.mode === 'peek' && G.peek) {
      level = 'lower'; f = 1.12;
      const side = G.peek.side === 'R' ? -1 : 1;
      xw = (G.gapC - L.vpx) / f - (side * L.sh * 0.125) / 2;
      look = G.peek.lookV; pupil = 0.42; bright = 0.85;
    } else {
      level = T.level; f = T.f * (1 + 0.12 * G.lean); xw = T.xw; look = T.lookV;
      pupil = lerp(0.42, 0.58, G.lean); bright = 0.3 + 0.7 * G.lightIn;
    }
    const floorY = level === 'lower' ? L.ySill : L.shelfTop;
    const base = L.vpy + (floorY - L.vpy) * f;
    const x = L.vpx + xw * f;
    const h = L.sh * 0.27 * f, bw = L.sh * 0.125 * f;
    return { f, x, xw, base, h, bw, level, ey: base - h * 0.7, sp: L.sh * 0.125 * f, er: L.sh * 0.031 * f, look, pupil, bright, blink: T.blinkV };
  }

  function hplane(g, y, fb, cF, cB) {
    const a = P(L.x0, y, 1), b = P(L.x1, y, 1), c = P(L.x1, y, fb), d = P(L.x0, y, fb);
    const gr = g.createLinearGradient(0, a[1], 0, c[1]); gr.addColorStop(0, cF); gr.addColorStop(1, cB);
    g.fillStyle = gr; quad(g, a, b, c, d); g.fill();
  }
  function vwall(g, x, ya, yb, fb, cF, cB) {
    const a = P(x, ya, 1), b = P(x, yb, 1), c = P(x, yb, fb), d = P(x, ya, fb);
    const gr = g.createLinearGradient(a[0], 0, c[0], 0); gr.addColorStop(0, cF); gr.addColorStop(1, cB);
    g.fillStyle = gr; quad(g, a, b, c, d); g.fill();
  }

  // 「なにか」の形は描き切らない：輪郭はにじませ、足もとは闇に溶かす
  function drawThingBody(g, th, rim) {
    const { x, base, h, bw } = th;
    const t = G.t;
    const tw = bw * 0.72, sway = Math.sin(t * 0.9) * bw * 0.05;
    const w1 = Math.sin(t * 1.3) * bw * 0.04, w2 = Math.sin(t * 1.7 + 1) * bw * 0.04;
    const path = () => {
      g.beginPath();
      g.moveTo(x - bw * 1.1, base + h * 0.05);
      g.bezierCurveTo(x - bw * 1.0 + w1, base - h * 0.5, x - tw * 1.12 + sway, base - h * 0.95, x + sway, base - h);
      g.bezierCurveTo(x + tw * 1.12 + sway, base - h * 0.95, x + bw * 1.0 + w2, base - h * 0.5, x + bw * 1.1, base + h * 0.05);
      g.closePath();
    };
    const body = g.createLinearGradient(0, base - h, 0, base);
    body.addColorStop(0, 'rgba(2,2,5,0.94)'); body.addColorStop(0.55, 'rgba(2,2,5,0.9)'); body.addColorStop(1, 'rgba(2,2,5,0.35)');
    g.save();
    path();
    g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = clamp(bw * 0.7, 3, 40) * DPR;
    g.fillStyle = body; g.fill();
    g.shadowBlur = 0;
    // 奥の明かりが、頭のふちにだけうっすら
    const rg = g.createLinearGradient(0, base - h, 0, base - h * 0.45);
    rg.addColorStop(0, 'rgba(110,128,185,' + 0.32 * rim + ')'); rg.addColorStop(1, 'rgba(110,128,185,0)');
    g.shadowColor = 'rgba(110,130,190,' + 0.35 * rim + ')'; g.shadowBlur = clamp(bw * 0.15, 2, 16) * DPR;
    g.strokeStyle = rg; g.lineWidth = Math.max(0.8, bw * 0.03);
    g.stroke();
    g.restore();
  }

  function drawInterior(g, gx0, gx1) {
    const lit = G.lit > 0.5;
    const fb = lit ? 0.5 : 0.07;
    const C = lit ? PAL_LIT : PAL_DARK;
    const k = lit ? 1 : 0.22 + 0.78 * G.lightIn;
    const far = rgb(C.far);
    const x0 = L.x0, x1 = L.x1, yT = L.yTop, yS = L.ySill, sT = L.shelfTop, sB = L.shelfBot;
    const th = thingState();
    g.save();
    g.beginPath(); g.rect(gx0, yT, gx1 - gx0, yS - yT); g.clip();
    g.fillStyle = rgb(C.voidc); g.fillRect(gx0, yT, gx1 - gx0, yS - yT);
    // 奥の壁
    const bA = P(x0, yT, fb), bB = P(x1, sT, fb), bC = P(x0, sB, fb), bD = P(x1, yS, fb);
    g.fillStyle = rgb(C.back, lit ? 1 : 0.6); g.fillRect(bA[0], bA[1], bB[0] - bA[0], bB[1] - bA[1]);
    g.fillRect(bC[0], bC[1], bD[0] - bC[0], bD[1] - bC[1]);
    // 天井・床・壁
    hplane(g, yT, fb, rgb(C.ceil, k), far);
    hplane(g, yS, fb, rgb(C.floor, k), far);
    vwall(g, x0, yT, yS, fb, rgb(C.wall, k), far);
    vwall(g, x1, yT, yS, fb, rgb(C.wall, k), far);
    // 床の継ぎ目
    g.strokeStyle = lit ? 'rgba(80,60,40,0.35)' : 'rgba(0,0,0,0.35)'; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      const xw = lerp(x0, x1, i / 6), a = P(xw, yS, 1), b = P(xw, yS, fb);
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    }
    // 隙間から差しこむ部屋の明かり（床の手前だけ）
    if (!lit && G.lightIn > 0.01) {
      const gc = (gx0 + gx1) / 2, rr = L.sh * 0.2 + (gx1 - gx0) * 0.5;
      const gr = g.createRadialGradient(gc, yS, 0, gc, yS, rr);
      gr.addColorStop(0, 'rgba(200,150,92,' + 0.8 * G.lightIn + ')'); gr.addColorStop(0.5, 'rgba(160,118,72,' + 0.35 * G.lightIn + ')'); gr.addColorStop(1, 'rgba(150,112,70,0)');
      g.fillStyle = gr; g.fillRect(gc - rr, yS - rr, rr * 2, rr);
    }
    // 長い影（奥の薄明かりから、こちらへ伸びる）
    if (th && th.level === 'lower' && G.mode !== 'peek') {
      const z = 1 / th.f - 1, ls = 2.5 + 7 * T.pv, ztip = Math.max(-0.02, z - ls), ftip = 1 / (1 + ztip);
      if (ftip > th.f) {
        const hw = L.sh * 0.125;
        const a = P(L.vpx + th.xw - hw, yS, th.f), b = P(L.vpx + th.xw + hw, yS, th.f);
        const c = P(L.vpx + th.xw + hw * 1.9, yS, ftip), d = P(L.vpx + th.xw - hw * 1.9, yS, ftip);
        const gr = g.createLinearGradient(0, a[1], 0, c[1]);
        gr.addColorStop(0, 'rgba(0,0,0,0.92)'); gr.addColorStop(0.75, 'rgba(0,0,0,0.7)'); gr.addColorStop(1, 'rgba(0,0,0,0.05)');
        g.fillStyle = gr; quad(g, a, b, c, d); g.fill();
      }
    }
    // 上の段：行李
    drawTrunk(g, lit, k);
    if (th && th.level === 'upper') drawThingBody(g, th, 0.5 + 0.5 * G.lightIn);
    // 中段（裏側と前板）
    hplane(g, sB, fb, rgb(C.under, k), far);
    const fg = g.createLinearGradient(0, sT, 0, sB);
    fg.addColorStop(0, rgb(C.face, k * 1.15)); fg.addColorStop(0.25, rgb(C.face, k)); fg.addColorStop(1, rgb(C.face, k * 0.6));
    g.fillStyle = fg; g.fillRect(x0, sT, x1 - x0, sB - sT);
    // 奥の薄明かり
    if (!lit) {
      const gc = P(L.vpx, lerp(sB, yS, 0.45), fb);
      g.save(); g.beginPath(); g.rect(gx0, sB, gx1 - gx0, yS - sB); g.clip();
      g.globalCompositeOperation = 'lighter';
      const breathe = 0.8 + 0.2 * Math.sin(G.t * 0.7);
      const gr = g.createRadialGradient(gc[0], gc[1], 0, gc[0], gc[1], L.sh * 0.16);
      gr.addColorStop(0, 'rgba(70,88,135,' + 0.55 * breathe + ')'); gr.addColorStop(0.4, 'rgba(40,52,90,' + 0.25 * breathe + ')'); gr.addColorStop(1, 'rgba(20,26,50,0)');
      g.fillStyle = gr; g.fillRect(gc[0] - L.sh * 0.16, gc[1] - L.sh * 0.16, L.sh * 0.32, L.sh * 0.32);
      g.restore();
    }
    // 下の段：ふとん・ざぶとん ・ なにか
    const lowerThing = th && th.level === 'lower';
    if (lowerThing && th.f <= 0.92) drawThingBody(g, th, 0.6 + 0.4 * G.lightIn);
    drawFutons(g, lit, k);
    if (lit) drawCushion(g);
    if (lowerThing && th.f > 0.92) drawThingBody(g, th, 0.6 + 0.4 * G.lightIn);
    // 扉の厚みの影
    const ao = (xa, xb) => { const gr = g.createLinearGradient(xa, 0, xb, 0); gr.addColorStop(0, 'rgba(0,0,0,0.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(Math.min(xa, xb), yT, Math.abs(xb - xa), yS - yT); };
    ao(gx0, gx0 + 12); ao(gx1, gx1 - 12);
    g.restore();
  }

  function drawFutons(g, lit, k) {
    const f = 0.93, xl = L.x0 + L.sw * 0.012, xr = L.x0 + L.doorW * 0.95;
    const cols = [[106, 79, 106], [79, 96, 112], [122, 106, 80]];
    const th = L.sh * 0.052;
    const m = lit ? 1 : 0.18 + 0.5 * G.lightIn;
    for (let i = 0; i < 3; i++) {
      const yb = L.ySill - i * th, yt = yb - th;
      const a = P(xl, yt, f), b = P(xr, yb, f);
      // 上面
      if (i === 2) {
        const t1 = P(xl, yt, f), t2 = P(xr, yt, f), t3 = P(xr - L.doorW * 0.05, yt, 0.62), t4 = P(xl, yt, 0.62);
        g.fillStyle = rgb(cols[i], m * 0.8); quad(g, t1, t2, t3, t4); g.fill();
      }
      g.fillStyle = rgb(cols[i], m);
      rrect(g, a[0], a[1], b[0] - a[0], b[1] - a[1], (b[1] - a[1]) * 0.45); g.fill();
      g.fillStyle = 'rgba(255,255,255,' + (lit ? 0.18 : 0.05) + ')';
      for (let j = 0; j < 7; j++) { ell(g, lerp(a[0], b[0], (j + 0.5) / 7), lerp(a[1], b[1], 0.5), (b[1] - a[1]) * 0.16, (b[1] - a[1]) * 0.16); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(a[0] + 4, b[1] - 2, b[0] - a[0] - 8, 2);
    }
  }
  function drawTrunk(g, lit, k) {
    const f = 0.86, xl = L.x1 - L.doorW * 0.62, xr = L.x1 - L.sw * 0.02;
    const yb = L.shelfTop, yt = yb - L.sh * 0.14;
    const a = P(xl, yt, f), b = P(xr, yb, f);
    const m = lit ? 1 : 0.16 + 0.45 * G.lightIn;
    g.fillStyle = rgb([128, 94, 56], m); g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    g.strokeStyle = rgb([80, 56, 30], m, 0.8); g.lineWidth = 1;
    for (let y = a[1] + 4; y < b[1]; y += 5) { g.beginPath(); g.moveTo(a[0], y); g.lineTo(b[0], y); g.stroke(); }
    g.fillStyle = rgb([70, 48, 26], m); g.fillRect(a[0], a[1], b[0] - a[0], (b[1] - a[1]) * 0.18);
  }
  function drawCushion(g) { // 明るくしたら、だれもいない。でも、くぼみが…
    const f = 0.74, cx = L.vpx + L.doorW * 0.3, y = L.ySill - L.sh * 0.012;
    const c = P(cx, y, f), rx = L.doorW * 0.36 * f, ry = rx * 0.22;
    g.fillStyle = '#5a2f48'; ell(g, c[0], c[1] + ry * 0.35, rx, ry); g.fill();
    const gr = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], rx);
    gr.addColorStop(0, '#9a5a7e'); gr.addColorStop(1, '#7c4264');
    g.fillStyle = gr; ell(g, c[0], c[1], rx, ry); g.fill();
    const dg = g.createRadialGradient(c[0] - rx * 0.05, c[1], 0, c[0] - rx * 0.05, c[1], rx * 0.45);
    dg.addColorStop(0, 'rgba(40,10,30,0.45)'); dg.addColorStop(1, 'rgba(40,10,30,0)');
    g.fillStyle = dg; ell(g, c[0] - rx * 0.05, c[1], rx * 0.45, ry * 0.55); g.fill();
    g.fillStyle = '#e0b450';
    for (const sx of [-1, 1]) { ell(g, c[0] + sx * rx * 0.97, c[1], rx * 0.05, ry * 0.25); g.fill(); }
  }

  // ------------------------------------------------------------------ 描画：目（光るものだけ、照明の後で）
  function drawEyes(g, th) {
    const r = th.er, bright = th.bright;
    for (const side of [-1, 1]) {
      const ex = th.x + side * th.sp / 2, ey = th.ey;
      if (r < 2.4) { // 遠い：ぽつん、と二つの光
        g.globalCompositeOperation = 'lighter';
        const gl = g.createRadialGradient(ex, ey, 0, ex, ey, r * 7 + 3);
        gl.addColorStop(0, 'rgba(255,232,160,' + 0.5 * bright * (1 - th.blink) + ')'); gl.addColorStop(1, 'rgba(255,232,160,0)');
        g.fillStyle = gl; g.fillRect(ex - r * 7 - 3, ey - r * 7 - 3, r * 14 + 6, r * 14 + 6);
        g.globalCompositeOperation = 'source-over';
        if (th.blink < 0.6) { g.fillStyle = 'rgba(255,246,208,' + (0.55 + 0.45 * bright) + ')'; ell(g, ex, ey, Math.max(0.9, r * 0.85), Math.max(0.7, r * 0.75 * (1 - th.blink))); g.fill(); }
        continue;
      }
      g.globalCompositeOperation = 'lighter';
      const halo = g.createRadialGradient(ex, ey, r * 0.6, ex, ey, r * 3.4);
      halo.addColorStop(0, 'rgba(255,220,140,' + 0.3 * bright * (1 - th.blink * 0.8) + ')'); halo.addColorStop(1, 'rgba(255,220,140,0)');
      g.fillStyle = halo; g.fillRect(ex - r * 3.4, ey - r * 3.4, r * 6.8, r * 6.8);
      g.globalCompositeOperation = 'source-over';
      const open = 1 - th.blink;
      if (open < 0.06) {
        g.strokeStyle = 'rgba(200,170,100,0.35)'; g.lineWidth = Math.max(1, r * 0.08);
        g.beginPath(); g.moveTo(ex - r, ey); g.quadraticCurveTo(ex, ey + r * 0.2, ex + r, ey); g.stroke();
        continue;
      }
      g.save();
      g.translate(ex, ey); g.scale(1, open);
      const ig = g.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.05, 0, 0, r);
      const b = 0.55 + 0.45 * bright;
      ig.addColorStop(0, rgb([255, 251, 226], b)); ig.addColorStop(0.55, rgb([243, 214, 120], b)); ig.addColorStop(1, rgb([196, 150, 58], b));
      g.fillStyle = ig; ell(g, 0, 0, r, r * 0.88); g.fill();
      g.save(); ell(g, 0, 0, r, r * 0.88); g.clip();
      const pr = r * th.pupil, lx = th.look[0] * r * 0.3, ly = th.look[1] * r * 0.25;
      g.fillStyle = '#100a06'; ell(g, lx, ly, pr, pr); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.85)'; ell(g, lx - pr * 0.38, ly - pr * 0.42, pr * 0.22, pr * 0.22); g.fill();
      const lid = g.createLinearGradient(0, -r * 0.88, 0, -r * 0.3);
      lid.addColorStop(0, 'rgba(60,40,10,0.45)'); lid.addColorStop(1, 'rgba(60,40,10,0)');
      g.fillStyle = lid; g.fillRect(-r, -r, r * 2, r * 0.7);
      g.restore();
      g.restore();
    }
  }

  function drawEmissive(g, gx0, gx1) {
    g.save();
    g.beginPath(); g.rect(gx0, L.yTop, gx1 - gx0, L.ySill - L.yTop); g.clip();
    g.globalCompositeOperation = 'lighter';
    const base = G.lit > 0.5 ? 0.45 : G.lightIn * 0.35;
    for (const m of G.motes) {
      if (m.x < gx0 - 2 || m.x > gx1 + 2) continue;
      const a = base * (0.5 + 0.5 * Math.sin(G.t * m.w + m.ph));
      if (a < 0.02) continue;
      g.fillStyle = 'rgba(255,228,180,' + a + ')'; ell(g, m.x, m.y, m.r, m.r); g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    const th = thingState();
    if (th) {
      g.save();
      g.beginPath();
      if (th.level === 'upper') g.rect(gx0, L.yTop, gx1 - gx0, L.shelfTop - L.yTop);
      else g.rect(gx0, L.shelfBot, gx1 - gx0, L.ySill - L.shelfBot);
      g.clip();
      drawEyes(g, th);
      g.restore();
    }
    g.restore();
  }

  // ------------------------------------------------------------------ 描画：部屋のもの
  function drawDoors(g) {
    g.save();
    g.beginPath(); g.rect(L.x0, L.yTop - 2, L.x1 - L.x0, L.ySill - L.yTop + 4); g.clip();
    for (const s of ['L', 'R']) {
      const d = D[s];
      const sh = d.shake > 0 ? Math.sin(G.t * 95 + (s === 'L' ? 0 : 1.3)) * d.shake * 2.2 : 0;
      const jo = d.jolt * 0.9 * (s === 'L' ? -1 : 1);
      const x = s === 'L' ? L.x0 - d.off : L.seam + d.off;
      g.drawImage((s === 'L' ? LY.doorL : LY.doorR).cv, x + sh + jo, L.yTop, L.doorW, L.doorH);
    }
    // 叩かれたところの波紋
    for (const r of G.ripples) {
      const k = r.t / 0.8;
      for (let i = 0; i < 2; i++) {
        const kk = clamp(k - i * 0.18, 0, 1); if (kk <= 0) continue;
        const rad = L.sh * (0.015 + kk * 0.07);
        const a = (1 - kk) * 0.4 * Math.min(1, r.amp + 0.2);
        g.strokeStyle = r.inside ? 'rgba(70,45,25,' + a + ')' : 'rgba(255,250,232,' + a + ')';
        g.lineWidth = r.inside ? 2.4 : 2;
        ell(g, r.x, r.y, rad, rad * 0.92); g.stroke();
      }
      if (r.inside && k < 0.35) { // 紙がふくらむ
        const gr = g.createRadialGradient(r.x, r.y, 0, r.x, r.y, L.sh * 0.05);
        gr.addColorStop(0, 'rgba(255,240,210,' + 0.25 * (1 - k / 0.35) * r.amp + ')'); gr.addColorStop(1, 'rgba(255,240,210,0)');
        g.fillStyle = gr; ell(g, r.x, r.y, L.sh * 0.05, L.sh * 0.05); g.fill();
      }
    }
    g.restore();
  }

  function drawLamp(g) {
    const { x, y, w, h } = L.lamp, I = G.lampI;
    g.fillStyle = 'rgba(0,0,0,0.28)'; ell(g, x, y, w * 0.8, h * 0.045); g.fill();
    const legH = h * 0.1, top = y - h * 0.93, bot = y - legH;
    g.fillStyle = '#3a2616';
    g.fillRect(x - w / 2, bot, w * 0.09, legH); g.fillRect(x + w / 2 - w * 0.09, bot, w * 0.09, legH);
    const pg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    pg.addColorStop(0, rgb([246, 196, 112], I)); pg.addColorStop(0.5, rgb([255, 240, 196], I)); pg.addColorStop(1, rgb([236, 178, 92], I));
    g.fillStyle = pg; g.fillRect(x - w / 2, top, w, bot - top);
    g.strokeStyle = '#3a2616'; g.lineWidth = Math.max(2, w * 0.07);
    g.strokeRect(x - w / 2, top, w, bot - top);
    g.lineWidth = Math.max(1, w * 0.03);
    g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot);
    for (const k of [0.33, 0.66]) { const yy = lerp(top, bot, k); g.moveTo(x - w / 2, yy); g.lineTo(x + w / 2, yy); }
    g.stroke();
    g.fillStyle = '#2b1c10';
    g.beginPath(); g.moveTo(x - w * 0.62, top); g.lineTo(x + w * 0.62, top); g.lineTo(x + w * 0.4, top - h * 0.06); g.lineTo(x - w * 0.4, top - h * 0.06); g.closePath(); g.fill();
    g.strokeStyle = '#2b1c10'; g.lineWidth = Math.max(2, w * 0.05);
    g.beginPath(); g.arc(x, top - h * 0.06, w * 0.22, Math.PI, 0); g.stroke();
  }
  function drawLampGlow(g) {
    const { x, y, w, h } = L.lamp, I = G.lampI;
    const cy = y - h * 0.5;
    const gr = g.createRadialGradient(x, cy, 0, x, cy, h * 1.5);
    gr.addColorStop(0, 'rgba(255,200,120,' + 0.26 * I + ')'); gr.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = gr; g.fillRect(x - h * 1.5, cy - h * 1.5, h * 3, h * 3);
    g.fillStyle = 'rgba(255,210,150,' + 0.18 * I + ')'; g.fillRect(x - w / 2, y - h * 0.93, w, h * 0.83);
  }

  function drawBunny(g) {
    const { x, y, s } = L.bunny;
    const jk = clamp(B.jumpT / 0.38, 0, 1);
    const jumpY = jk < 1 ? -Math.sin(jk * Math.PI) * s * 0.14 * B.jumpA : 0;
    const hop = B.happyV > 0.01 ? -Math.abs(Math.sin(G.t * 6)) * s * 0.06 * B.happyV : 0;
    const fearK = clamp((B.fear - 0.45) * 2, 0, 1);
    const trem = Math.sin(G.t * 55) * s * 0.012 * fearK * (1 - B.sleep);
    const sq = B.squish;
    const breathe = 1 + Math.sin(G.t * (2.2 - B.sleep * 1.0)) * 0.014 * (1 + B.sleep);
    g.fillStyle = 'rgba(0,0,0,0.25)'; ell(g, x, y, s * 0.32, s * 0.05); g.fill();
    g.save();
    g.translate(x + trem, y + jumpY + hop);
    g.rotate(-0.12 * B.sleep);
    g.scale(1 + 0.12 * sq, (1 - 0.16 * sq) * breathe);
    const body = '#f3ece2', shade = '#d8c7b4', pink = '#f2b3bf';
    // からだ
    let gr = g.createRadialGradient(-s * 0.08, -s * 0.32, s * 0.05, 0, -s * 0.24, s * 0.32);
    gr.addColorStop(0, body); gr.addColorStop(1, shade);
    g.fillStyle = gr; ell(g, 0, -s * 0.24, s * 0.26, s * 0.25); g.fill();
    g.fillStyle = '#efe5d7';
    ell(g, -s * 0.12, -s * 0.03, s * 0.09, s * 0.05); g.fill(); ell(g, s * 0.12, -s * 0.03, s * 0.09, s * 0.05); g.fill();
    g.fillStyle = pink;
    ell(g, -s * 0.12, -s * 0.03, s * 0.04, s * 0.025); g.fill(); ell(g, s * 0.12, -s * 0.03, s * 0.04, s * 0.025); g.fill();
    // あたま
    g.save();
    g.translate(0, -s * 0.56);
    g.rotate(B.lookV * 0.08 - 0.1 * B.sleep);
    const droop = B.fear * 0.85 + B.sleep * 0.5;
    for (const side of [-1, 1]) {
      g.save();
      g.translate(side * s * 0.075, -s * 0.13);
      g.rotate(side * (0.12 + droop) + Math.sin(G.t * 1.7 + side) * 0.03);
      gr = g.createLinearGradient(-s * 0.06, 0, s * 0.06, 0); gr.addColorStop(0, body); gr.addColorStop(1, shade);
      g.fillStyle = gr; ell(g, 0, -s * 0.17, s * 0.062, s * 0.19); g.fill();
      g.fillStyle = pink; ell(g, 0, -s * 0.16, s * 0.032, s * 0.13); g.fill();
      g.restore();
    }
    gr = g.createRadialGradient(-s * 0.06, -s * 0.06, s * 0.03, 0, 0, s * 0.22);
    gr.addColorStop(0, '#fbf6ef'); gr.addColorStop(1, shade);
    g.fillStyle = gr; ell(g, 0, 0, s * 0.22, s * 0.19); g.fill();
    g.fillStyle = 'rgba(244,160,176,0.55)';
    ell(g, -s * 0.13, s * 0.05, s * 0.045, s * 0.028); g.fill(); ell(g, s * 0.13, s * 0.05, s * 0.045, s * 0.028); g.fill();
    // 目
    const lx = B.lookV * s * 0.018;
    if (B.sleep > 0.5 || B.happyV > 0.5) {
      g.strokeStyle = '#2a1d1a'; g.lineWidth = Math.max(1.5, s * 0.016); g.lineCap = 'round';
      for (const side of [-1, 1]) {
        g.beginPath();
        if (B.happyV > 0.5) g.arc(side * s * 0.075, s * 0.0, s * 0.028, Math.PI * 1.15, Math.PI * 1.85);
        else g.arc(side * s * 0.075, -s * 0.01, s * 0.028, Math.PI * 0.15, Math.PI * 0.85);
        g.stroke();
      }
    } else {
      const er = s * (0.026 + 0.008 * fearK);
      for (const side of [-1, 1]) {
        g.fillStyle = '#2a1d1a'; ell(g, side * s * 0.075 + lx, -s * 0.005, er, er * 1.1); g.fill();
        g.fillStyle = '#fff'; ell(g, side * s * 0.075 + lx - er * 0.3, -s * 0.005 - er * 0.4, er * 0.35, er * 0.35); g.fill();
      }
    }
    g.fillStyle = '#e48a9c';
    g.beginPath(); g.moveTo(-s * 0.016, s * 0.035); g.lineTo(s * 0.016, s * 0.035); g.lineTo(0, s * 0.055); g.closePath(); g.fill();
    g.strokeStyle = '#a8707a'; g.lineWidth = Math.max(1, s * 0.01);
    g.beginPath(); g.moveTo(0, s * 0.055); g.quadraticCurveTo(-s * 0.02, s * 0.075, -s * 0.035, s * 0.065);
    g.moveTo(0, s * 0.055); g.quadraticCurveTo(s * 0.02, s * 0.075, s * 0.035, s * 0.065); g.stroke();
    // こわい時の汗
    if (fearK > 0.3 && B.sleep < 0.3) {
      g.fillStyle = 'rgba(150,205,245,' + 0.85 * fearK + ')';
      g.beginPath(); const dx = s * 0.21, dy = -s * 0.06, dr = s * 0.03;
      g.moveTo(dx, dy - dr * 2.2); g.quadraticCurveTo(dx + dr * 1.2, dy, dx, dy + dr); g.quadraticCurveTo(dx - dr * 1.2, dy, dx, dy - dr * 2.2); g.fill();
    }
    g.restore();
    // おてて（こわい時は目をかくす）
    const cv = Math.max(B.coverV, sstep(0.86, 0.97, fearK));
    // うで（体からのびて、顔の前へ）
    if (cv > 0.02) {
      g.lineCap = 'round';
      for (const side of [-1, 1]) {
        const px = lerp(side * s * 0.2, side * s * 0.075, cv), py = lerp(-s * 0.27, -s * 0.57, cv);
        g.strokeStyle = '#e6d8c6'; g.lineWidth = s * 0.105;
        g.beginPath(); g.moveTo(side * s * 0.17, -s * 0.3); g.quadraticCurveTo(side * s * 0.2, -s * 0.45, px, py); g.stroke();
        g.strokeStyle = '#f3ece2'; g.lineWidth = s * 0.08;
        g.beginPath(); g.moveTo(side * s * 0.17, -s * 0.3); g.quadraticCurveTo(side * s * 0.2, -s * 0.45, px, py); g.stroke();
      }
    }
    // おてて（こわい時は両手で顔をおおう）
    for (const side of [-1, 1]) {
      const px = lerp(side * s * 0.2, side * s * 0.075, cv), py = lerp(-s * 0.27, -s * 0.57, cv);
      const pr = s * lerp(0.062, 0.1, cv);
      g.save();
      g.translate(px, py); g.rotate(side * lerp(0, 0.25, cv));
      const pg = g.createRadialGradient(-pr * 0.3, -pr * 0.3, pr * 0.1, 0, 0, pr);
      pg.addColorStop(0, '#fbf7f1'); pg.addColorStop(1, '#eadfd0');
      g.fillStyle = pg; ell(g, 0, 0, pr * lerp(1, 0.85, cv), pr * lerp(0.8, 1.05, cv)); g.fill();
      g.strokeStyle = 'rgba(150,118,96,' + lerp(0.55, 0.3, cv) + ')'; g.lineWidth = Math.max(1, s * 0.007); g.stroke();
      if (cv > 0.5) { // 指のすじ（上のほうだけ）
        g.strokeStyle = 'rgba(160,128,104,' + (cv - 0.5) * 0.9 + ')';
        g.beginPath();
        for (const k of [-0.3, 0.05, 0.4]) { g.moveTo(k * pr, -pr * 1.0); g.lineTo(k * pr * 0.95, -pr * 0.6); }
        g.stroke();
      }
      g.restore();
    }
    g.restore();
    // ねむり：あわ
    if (B.sleep > 0.6) {
      for (let i = 0; i < 3; i++) {
        const k = (G.t * 0.4 + i / 3) % 1;
        const bx = x + s * 0.2 + k * s * 0.16 + Math.sin(k * 6) * s * 0.02, by = y - s * 0.74 - k * s * 0.4, br = s * (0.022 + k * 0.035);
        g.fillStyle = 'rgba(235,240,255,' + 0.18 * (1 - k) * B.sleep + ')'; ell(g, bx, by, br, br); g.fill();
        g.strokeStyle = 'rgba(240,245,255,' + 0.85 * (1 - k) * B.sleep + ')'; g.lineWidth = 2;
        ell(g, bx, by, br, br); g.stroke();
      }
    }
    // ハート
    for (const h of B.hearts) {
      const a = 1 - h.t / 1.2, r = s * 0.05;
      g.fillStyle = 'rgba(255,120,150,' + a + ')';
      g.beginPath(); g.moveTo(h.x, h.y + r * 0.9);
      g.bezierCurveTo(h.x - r * 1.6, h.y - r * 0.2, h.x - r * 0.6, h.y - r * 1.4, h.x, h.y - r * 0.5);
      g.bezierCurveTo(h.x + r * 0.6, h.y - r * 1.4, h.x + r * 1.6, h.y - r * 0.2, h.x, h.y + r * 0.9); g.fill();
    }
  }

  // おくりもの（ことばのいらない小さな宝物）
  const GIFT_PITCH = [1.0, 0.89, 1.12, 1.26, 1.06, 1.19, 0.94, 1.33, 0.84, 1.5];
  const GIFT = [
    function marble(g, s) {
      const r = s * 0.4;
      const gr = g.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
      gr.addColorStop(0, '#dff6ff'); gr.addColorStop(0.45, '#5fb4d8'); gr.addColorStop(1, '#1d5f86');
      g.fillStyle = gr; ell(g, 0, 0, r, r); g.fill();
      g.strokeStyle = 'rgba(255,110,140,0.85)'; g.lineWidth = r * 0.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-r * 0.5, r * 0.3); g.quadraticCurveTo(0, -r * 0.4, r * 0.55, r * 0.15); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.9)'; ell(g, -r * 0.38, -r * 0.4, r * 0.16, r * 0.11, -0.6); g.fill();
    },
    function acorn(g, s) {
      const r = s * 0.36;
      const gr = g.createLinearGradient(-r, 0, r, 0); gr.addColorStop(0, '#c07a38'); gr.addColorStop(1, '#8a5222');
      g.fillStyle = gr; g.beginPath(); g.moveTo(-r * 0.8, -r * 0.1); g.quadraticCurveTo(-r * 0.85, r * 0.9, 0, r * 1.05); g.quadraticCurveTo(r * 0.85, r * 0.9, r * 0.8, -r * 0.1); g.closePath(); g.fill();
      g.fillStyle = '#6a4626'; ell(g, 0, -r * 0.2, r * 0.9, r * 0.45); g.fill();
      g.strokeStyle = 'rgba(40,25,10,0.5)'; g.lineWidth = 1;
      for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * r * 0.22, -r * 0.6); g.lineTo(i * r * 0.22 + r * 0.15, r * 0.2); g.stroke(); }
      g.strokeStyle = '#4a2f18'; g.lineWidth = r * 0.14; g.beginPath(); g.moveTo(0, -r * 0.6); g.lineTo(r * 0.1, -r * 0.9); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)'; ell(g, -r * 0.35, r * 0.35, r * 0.12, r * 0.25, 0.3); g.fill();
    },
    function ribbon(g, s) {
      const r = s * 0.42;
      g.fillStyle = '#e0364f';
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * 0.6, -r * 0.8, -r * 1.2, -r * 0.3, -r * 0.9, r * 0.2); g.bezierCurveTo(-r * 0.6, r * 0.5, -r * 0.2, r * 0.2, 0, 0); g.fill();
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * 0.6, -r * 0.8, r * 1.2, -r * 0.3, r * 0.9, r * 0.2); g.bezierCurveTo(r * 0.6, r * 0.5, r * 0.2, r * 0.2, 0, 0); g.fill();
      g.beginPath(); g.moveTo(-r * 0.1, r * 0.05); g.lineTo(-r * 0.45, r * 0.85); g.lineTo(-r * 0.2, r * 0.75); g.lineTo(0, r * 0.1); g.fill();
      g.beginPath(); g.moveTo(r * 0.1, r * 0.05); g.lineTo(r * 0.45, r * 0.85); g.lineTo(r * 0.2, r * 0.75); g.lineTo(0, r * 0.1); g.fill();
      g.fillStyle = '#b8243a'; ell(g, 0, 0, r * 0.2, r * 0.18); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.35)'; ell(g, -r * 0.6, -r * 0.25, r * 0.15, r * 0.08, -0.5); g.fill();
    },
    function bell(g, s) {
      const r = s * 0.38;
      g.strokeStyle = '#c0392b'; g.lineWidth = r * 0.15; g.beginPath(); g.arc(0, -r * 1.05, r * 0.22, 0, TAU); g.stroke();
      const gr = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
      gr.addColorStop(0, '#fff2b8'); gr.addColorStop(0.5, '#f0c24a'); gr.addColorStop(1, '#a8761a');
      g.fillStyle = gr; ell(g, 0, 0, r, r); g.fill();
      g.strokeStyle = '#6a4610'; g.lineWidth = r * 0.12;
      g.beginPath(); g.moveTo(-r * 0.7, r * 0.15); g.lineTo(r * 0.7, r * 0.15); g.stroke();
      g.fillStyle = '#5a3a0c'; ell(g, 0, r * 0.45, r * 0.12, r * 0.12); g.fill();
      g.beginPath(); g.fillRect(-r * 0.05, r * 0.45, r * 0.1, r * 0.4);
    },
    function crane(g, s) {
      const r = s * 0.45;
      g.fillStyle = '#f48fb1';
      g.beginPath(); g.moveTo(-r, r * 0.1); g.lineTo(0, -r * 0.1); g.lineTo(r, r * 0.1); g.lineTo(0, r * 0.45); g.closePath(); g.fill();
      g.fillStyle = '#e46b96';
      g.beginPath(); g.moveTo(-r * 0.15, 0); g.lineTo(-r * 0.4, -r * 0.85); g.lineTo(r * 0.1, -r * 0.05); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(r * 0.1, 0); g.lineTo(r * 0.55, -r * 0.6); g.lineTo(r * 0.3, r * 0.1); g.closePath(); g.fill();
      g.fillStyle = '#f9b6cd';
      g.beginPath(); g.moveTo(-r, r * 0.1); g.lineTo(-r * 1.1, -r * 0.4); g.lineTo(-r * 0.75, r * 0.12); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(r, r * 0.1); g.lineTo(r * 1.15, -r * 0.55); g.lineTo(r * 1.3, -r * 0.5); g.lineTo(r * 0.85, r * 0.12); g.closePath(); g.fill();
    },
    function candy(g, s) {
      const r = s * 0.3;
      g.fillStyle = '#ff9ec0';
      g.beginPath(); g.moveTo(-r * 0.8, 0); g.lineTo(-r * 1.65, -r * 0.6); g.lineTo(-r * 1.5, 0); g.lineTo(-r * 1.65, r * 0.6); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(r * 0.8, 0); g.lineTo(r * 1.65, -r * 0.6); g.lineTo(r * 1.5, 0); g.lineTo(r * 1.65, r * 0.6); g.closePath(); g.fill();
      const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#ff6f9f');
      g.fillStyle = gr; ell(g, 0, 0, r, r); g.fill();
      g.save(); ell(g, 0, 0, r, r); g.clip(); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = r * 0.22;
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * r * 0.6 - r, -r); g.lineTo(i * r * 0.6 + r, r); g.stroke(); }
      g.restore();
    },
    function shell(g, s) {
      const r = s * 0.42;
      const gr = g.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, '#fde7d6'); gr.addColorStop(1, '#f2b79a');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, r * 0.75); g.lineTo(-r * 0.95, -r * 0.1); g.quadraticCurveTo(0, -r * 1.25, r * 0.95, -r * 0.1); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(190,110,80,0.6)'; g.lineWidth = 1.2;
      for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(0, r * 0.75); g.lineTo(i * r * 0.28, -r * 0.62 + Math.abs(i) * r * 0.1); g.stroke(); }
      g.fillStyle = '#e8a384'; ell(g, 0, r * 0.75, r * 0.28, r * 0.12); g.fill();
    },
    function flower(g, s) {
      const r = s * 0.4;
      g.fillStyle = '#d8344a';
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU - Math.PI / 2; ell(g, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.45, r * 0.38, a); g.fill(); }
      g.fillStyle = '#b5223a'; ell(g, 0, 0, r * 0.38, r * 0.38); g.fill();
      g.fillStyle = '#ffd34d';
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ell(g, Math.cos(a) * r * 0.18, Math.sin(a) * r * 0.18, r * 0.07, r * 0.07); g.fill(); }
    },
    function button(g, s) {
      const r = s * 0.38;
      const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); gr.addColorStop(0, '#a6eccb'); gr.addColorStop(1, '#3d9c76');
      g.fillStyle = gr; ell(g, 0, 0, r, r); g.fill();
      g.strokeStyle = 'rgba(20,80,55,0.6)'; g.lineWidth = r * 0.1; ell(g, 0, 0, r * 0.75, r * 0.75); g.stroke();
      g.fillStyle = '#1f5f45';
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ell(g, dx * r * 0.22, dy * r * 0.22, r * 0.11, r * 0.11); g.fill(); }
    },
    function konpeito(g, s) {
      const cols = ['#ffd34d', '#ff9ec0', '#9fd3f5'];
      for (let j = 0; j < 3; j++) {
        const cx = (j - 1) * s * 0.26, cy = j === 1 ? -s * 0.12 : s * 0.05, r = s * 0.17;
        g.fillStyle = cols[j];
        g.beginPath();
        for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, rr = i % 2 ? r * 0.78 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
        g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.6)'; ell(g, cx - r * 0.3, cy - r * 0.3, r * 0.2, r * 0.2); g.fill();
      }
    },
  ];
  function drawItems(g) {
    for (const it of G.items) {
      if (it.alpha <= 0.01) continue;
      const s = L.gift.s * it.s;
      g.save();
      g.globalAlpha = it.alpha;
      g.fillStyle = 'rgba(0,0,0,0.25)'; ell(g, it.x, it.y + s * 0.42, s * 0.42, s * 0.09); g.fill();
      g.translate(it.x, it.y - Math.sin(it.jig * Math.PI) * s * 0.25);
      g.rotate(it.rot + Math.sin(it.jig * 12) * 0.2 * it.jig);
      GIFT[it.type](g, s);
      g.restore();
    }
  }
  function drawSparks(g) {
    for (const sp of G.sparks) {
      const k = sp.t / sp.life, a = Math.sin(k * Math.PI), r = sp.s * (0.6 + 0.4 * a);
      g.fillStyle = 'rgba(255,240,190,' + 0.9 * a + ')';
      g.beginPath();
      g.moveTo(sp.x, sp.y - r); g.quadraticCurveTo(sp.x, sp.y, sp.x + r, sp.y); g.quadraticCurveTo(sp.x, sp.y, sp.x, sp.y + r);
      g.quadraticCurveTo(sp.x, sp.y, sp.x - r, sp.y); g.quadraticCurveTo(sp.x, sp.y, sp.x, sp.y - r); g.fill();
    }
  }
  function drawDust(g) {
    for (const d of G.dust) {
      const a = 1 - d.t / d.life;
      g.fillStyle = 'rgba(230,215,185,' + 0.7 * a + ')'; ell(g, d.x, d.y, d.r, d.r); g.fill();
    }
  }
  function drawHint(g) {
    if (G.hintA < 0.02) return;
    const cyc = (G.t % 2.8) / 2.8;
    let a, k;
    if (cyc < 0.15) { a = cyc / 0.15; k = 0; } else if (cyc < 0.65) { a = 1; k = eIO((cyc - 0.15) / 0.5); } else if (cyc < 0.8) { a = 1 - (cyc - 0.65) / 0.15; k = 1; } else { a = 0; k = 1; }
    a *= G.hintA;
    if (a < 0.01) return;
    const sx = L.seam + L.handleDx, sy = L.handleY, ex = sx + L.sw * 0.1;
    const x = lerp(sx, ex, k), r = L.sh * 0.034;
    if (x > sx + 1) {
      const gr = g.createLinearGradient(sx, 0, x, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,' + 0.4 * a + ')');
      g.fillStyle = gr; rrect(g, sx, sy - r * 0.45, x - sx, r * 0.9, r * 0.45); g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,' + 0.5 * a + ')'; ell(g, x, sy, r, r); g.fill();
    g.strokeStyle = 'rgba(255,255,255,' + 0.95 * a + ')'; g.lineWidth = 3; ell(g, x, sy, r, r); g.stroke();
    if (k === 0) { g.strokeStyle = 'rgba(255,255,255,' + 0.5 * a * (1 - cyc / 0.15) + ')'; ell(g, x, sy, r * (1.2 + cyc * 3), r * (1.2 + cyc * 3)); g.stroke(); }
  }
  function drawTouches(g) {
    for (const p of G.ptrs.values()) {
      if (p.kind !== 'door') continue;
      const r = L.sh * 0.03;
      g.fillStyle = 'rgba(255,250,235,0.16)'; ell(g, p.x, p.y, r * 1.5, r * 1.5); g.fill();
      g.strokeStyle = 'rgba(255,250,235,0.35)'; g.lineWidth = 2; ell(g, p.x, p.y, r, r); g.stroke();
    }
  }

  function render() {
    const shx = G.shake > 0.1 ? (Math.random() - 0.5) * G.shake : 0;
    const shy = G.shake > 0.1 ? (Math.random() - 0.5) * G.shake : 0;
    ctx.setTransform(DPR, 0, 0, DPR, shx * DPR, shy * DPR);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; ctx.fillRect(-20, -20, W + 40, H + 40);
    ctx.save();
    ctx.beginPath(); ctx.rect(S.x, S.y, S.w, S.h); ctx.clip();
    ctx.drawImage(LY.bg.cv, 0, 0, W, H);
    const gx0 = L.seam - D.L.off, gx1 = L.seam + D.R.off;
    const open = gx1 - gx0 > 0.5;
    if (open) drawInterior(ctx, gx0, gx1);
    drawDoors(ctx);
    drawDust(ctx);
    drawItems(ctx);
    drawLamp(ctx);
    drawBunny(ctx);
    // 照明
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = clamp(1 - 0.45 * G.lampBoost, 0.3, 1);
    ctx.drawImage(LY.light.cv, 0, 0, W, H);
    ctx.globalAlpha = 1;
    if (G.cool > 0.01) { ctx.fillStyle = rgb(mixC([255, 255, 255], [112, 126, 186], G.cool)); ctx.fillRect(0, 0, W, H); }
    if (G.dip > 0.01) { ctx.fillStyle = rgb(mixC([255, 255, 255], [150, 150, 170], G.dip)); ctx.fillRect(0, 0, W, H); }
    ctx.globalCompositeOperation = 'lighter';
    drawLampGlow(ctx);
    ctx.globalCompositeOperation = 'source-over';
    if (open) drawEmissive(ctx, gx0, gx1);
    ctx.globalCompositeOperation = 'lighter';
    drawSparks(ctx);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 0.5 + 0.4 * G.cool;
    ctx.drawImage(LY.vig.cv, 0, 0, W, H);
    ctx.globalAlpha = 1;
    drawHint(ctx);
    drawTouches(ctx);
    ctx.restore();
  }

  // ------------------------------------------------------------------ ループ
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  resize();
  T.reset(0.05);
  T.level = 'lower';
  requestAnimationFrame(frame);

  // 確認用の小さな窓（遊びには使わない）
  window.__osi = {
    G, T, D, L, B,
    setP(v) { T.p = T.pv = v; T.hop = null; },
    open(side, px) { D[side].off = clamp(px, 0, L.maxOff); },
    resetGifts() { G.gifts = 0; G.items.length = 0; saveGifts(); },
    state() { return { mode: G.mode, p: T.p, pv: T.pv, gap: G.gap, gifts: G.gifts, level: T.level, idle: G.idle }; },
  };
})();
