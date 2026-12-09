'use strict';
/* 幼稚園の遊戯室（ステージのあるホール） */

function computeLayout(vw, vh) {
  const aspect = vw / vh;
  let W, H;
  const portrait = aspect < 1.15;
  if (!portrait) { W = 1000 * aspect; H = 1000; } else { W = 1150; H = 1150 / aspect; }
  const L = { W, H, portrait };
  L.floorY = portrait ? Math.max(640, H * 0.4) : 560;
  const sw = portrait ? W * 0.64 : Math.min(W * 0.56, 1080);
  const sb = L.floorY - 86;
  const st = sb - (portrait ? 400 : 376);
  L.stage = { x0: W / 2 - sw / 2, x1: W / 2 + sw / 2, top: st, bottom: sb, w: sw, h: sb - st };
  L.horizon = L.floorY - 210;
  const side = L.stage.x0 - 40;
  const ww = clamp(side * 0.55, 70, 200);
  const wy0 = st + 14, wy1 = L.floorY - 150;
  L.windows = [
    { x: side / 2 - ww / 2 + 6, y: wy0, w: ww, h: wy1 - wy0 },
    { x: W - side / 2 - ww / 2 - 6, y: wy0, w: ww, h: wy1 - wy0 },
  ];
  L.windows.forEach((w) => { w.cx = w.x + w.w / 2; w.cy = w.y + w.h / 2; });
  // 友だちの位置
  L.kids = [];
  if (!portrait) {
    const sp = W / 5.45;
    const s = clamp(sp / 252, 0.78, 1.18);
    const base = H - 34;
    for (let i = 0; i < 5; i++) {
      const c = 2 - Math.abs(i - 2);
      L.kids.push({ x: W / 2 + (i - 2) * sp, y: base - c * 12, s: s * (1 - c * 0.025), row: 0 });
    }
  } else {
    const s = clamp(W / 3.25 / 252, 0.8, 1.3);
    const yb = L.floorY + (H - L.floorY) * 0.56;
    const sp = W / 3.15;
    L.kids.push({ x: W / 2 - W * 0.21, y: H - 24, s: s * 1.1, row: 1 });
    L.kids.push({ x: W / 2 - sp, y: yb, s, row: 0 });
    L.kids.push({ x: W / 2, y: yb - 8, s: s * 0.98, row: 0 });
    L.kids.push({ x: W / 2 + sp, y: yb, s, row: 0 });
    L.kids.push({ x: W / 2 + W * 0.21, y: H - 24, s: s * 1.1, row: 1 });
  }
  L.stageC = { x: W / 2, y: (st + sb) / 2 };
  return L;
}

/* ---------- ひも（ベルレ積分） ---------- */
class Rope {
  constructor(ax, ay, bx, by, n, slack) {
    this.n = n;
    this.a = { x: ax, y: ay };
    this.b = { x: bx, y: by };
    const len = Math.hypot(bx - ax, by - ay) * slack;
    this.seg = len / (n - 1);
    this.p = [];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const x = lerp(ax, bx, u), y = lerp(ay, by, u) + Math.sin(u * Math.PI) * len * 0.3;
      this.p.push({ x, y, px: x, py: y });
    }
  }
  update(dt, wind) {
    const g = 900;
    const P = this.p;
    for (let i = 1; i < this.n - 1; i++) {
      const p = P[i];
      const vx = (p.x - p.px) * 0.985, vy = (p.y - p.py) * 0.985;
      p.px = p.x; p.py = p.y;
      p.x += vx + (wind || 0) * dt * dt * 60;
      p.y += vy + g * dt * dt;
    }
    P[0].x = this.a.x; P[0].y = this.a.y;
    P[this.n - 1].x = this.b.x; P[this.n - 1].y = this.b.y;
    for (let k = 0; k < 8; k++) {
      for (let i = 0; i < this.n - 1; i++) {
        const p = P[i], q = P[i + 1];
        const dx = q.x - p.x, dy = q.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        const diff = (d - this.seg) / d * 0.5;
        const pin0 = i === 0, pin1 = i + 1 === this.n - 1;
        if (!pin0) { p.x += dx * diff * (pin1 ? 2 : 1); p.y += dy * diff * (pin1 ? 2 : 1); }
        if (!pin1) { q.x -= dx * diff * (pin0 ? 2 : 1); q.y -= dy * diff * (pin0 ? 2 : 1); }
      }
    }
  }
  poke(x, y, r, fx, fy) {
    for (const p of this.p) {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < r) { p.px -= fx * (1 - d / r); p.py -= fy * (1 - d / r); }
    }
  }
}

const PAPER = ['#e8413c', '#f6b81e', '#3fae5a', '#3b82d6', '#f27aa8', '#9a63d6', '#ff8a2a', '#45c2c9'];

const Room = {
  L: null,
  light: 0, lightTarget: 0, flicker: 0,
  curtain: 0, curtainSway: new Spring(0, 30, 2.2),
  spot: 0, warm: 0,
  ropes: [], buntings: [], flowers: [], balloons: [], yarns: [], fish: [], confetti: [], glints: [], motes: [], dapple: [],
  big: null, finale: false, finaleT: 0, t: 0,
  musicLED: 0,

  build(L, pxScale) {
    this.L = L;
    this.px = pxScale;
    this.bg = this.renderCache(L.W, L.H, (g) => this.drawStatic(g));
    const S = L.stage;
    this.backdrop = this.renderCache(S.w, S.h, (g) => this.drawBackdrop(g, S.w, S.h));
    const cw = S.w / 2 + 14;
    this.curtainImg = [
      this.renderCache(cw, S.h + 4, (g) => this.drawCurtainHalf(g, cw, S.h + 4, 1)),
      this.renderCache(cw, S.h + 4, (g) => this.drawCurtainHalf(g, cw, S.h + 4, 2)),
    ];
    this.front = this.renderCache(L.W, L.floorY + 20, (g) => this.drawFront(g));
    if (!this.motes.length) {
      for (let i = 0; i < 70; i++) this.motes.push({ x: Math.random(), y: Math.random(), z: Math.random(), ph: Math.random() * 100 });
    }
    // 状態に応じて飾りを並べ直す
    this.relayoutDecor();
  },

  renderCache(w, h, fn) {
    const c = document.createElement('canvas');
    const k = this.px;
    c.width = Math.max(1, Math.ceil(w * k));
    c.height = Math.max(1, Math.ceil(h * k));
    const g = c.getContext('2d');
    g.scale(k, k);
    fn(g);
    c.ww = w; c.hh = h;
    return c;
  },

  /* ================= 静的な背景 ================= */
  drawStatic(g) {
    const L = this.L, W = L.W, H = L.H, S = L.stage;
    const r = rng(42);
    // 壁
    let gr = g.createLinearGradient(0, 0, 0, L.floorY);
    gr.addColorStop(0, '#d6c7ad'); gr.addColorStop(0.18, '#e6d9c3'); gr.addColorStop(1, '#efe5d3');
    g.fillStyle = gr; g.fillRect(0, 0, W, L.floorY);
    for (let i = 0; i < W * L.floorY / 90; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(120,100,70,0.05)' : 'rgba(255,255,255,0.08)';
      g.fillRect(r() * W, r() * L.floorY, 1.5 + r() * 2, 1.5 + r() * 2);
    }
    // 天井ぎわの影
    gr = g.createLinearGradient(0, 0, 0, 70);
    gr.addColorStop(0, 'rgba(70,55,40,0.28)'); gr.addColorStop(1, 'rgba(70,55,40,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, 70);
    // 腰板
    this.drawWainscot(g, 0, W);
    // 窓
    L.windows.forEach((w, i) => this.drawWindow(g, w, i));
    // 舞台の木枠
    this.drawStageFrame(g);
    // 床
    this.drawFloor(g);
    // ステージの床（前面）
    this.drawPlatform(g);
    // ピアノ・いす
    const leftSpace = S.x0 - 40;
    this.pianoRect = null; this.radio = null;
    if (leftSpace > 260) this.drawPiano(g, Math.max(20, S.x0 - 70 - 240), L.floorY + 34);
    const rightSpace = W - S.x1 - 160;
    if (rightSpace > 130) this.drawChairs(g, S.x1 + 160 + rightSpace * 0.45, L.floorY + 30);
  },

  drawWainscot(g, x0, x1) {
    const L = this.L;
    const top = L.floorY - 104, bot = L.floorY;
    const r = rng(7);
    for (let x = x0; x < x1; x += 28) {
      const c = 0.92 + r() * 0.12;
      g.fillStyle = rgba([199 * c, 160 * c, 112 * c]);
      g.fillRect(x, top, 28, bot - top);
      g.strokeStyle = 'rgba(110,70,30,0.12)'; g.lineWidth = 1;
      for (let k = 0; k < 4; k++) {
        const gx = x + 4 + r() * 20;
        g.beginPath(); g.moveTo(gx, top); g.bezierCurveTo(gx + r() * 4 - 2, top + 30, gx + r() * 4 - 2, top + 70, gx + r() * 3, bot); g.stroke();
      }
      g.fillStyle = 'rgba(70,40,15,0.35)'; g.fillRect(x, top, 1.5, bot - top);
    }
    // 上の見切り
    let gr = g.createLinearGradient(0, top - 10, 0, top + 4);
    gr.addColorStop(0, '#d6b282'); gr.addColorStop(0.5, '#b98b56'); gr.addColorStop(1, '#8a5f33');
    g.fillStyle = gr; g.fillRect(x0, top - 10, x1 - x0, 13);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x0, top - 10, x1 - x0, 2);
    // 幅木
    g.fillStyle = '#6d4626'; g.fillRect(x0, bot - 14, x1 - x0, 14);
    g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(x0, bot - 14, x1 - x0, 2);
  },

  drawWindow(g, w, idx) {
    const r = rng(100 + idx);
    // 奥まり
    g.fillStyle = 'rgba(90,70,50,0.25)';
    g.fillRect(w.x - 10, w.y - 8, w.w + 20, w.h + 20);
    // 外の景色
    g.save();
    g.beginPath(); g.rect(w.x, w.y, w.w, w.h); g.clip();
    let gr = g.createLinearGradient(0, w.y, 0, w.y + w.h);
    gr.addColorStop(0, '#8fc3ec'); gr.addColorStop(0.7, '#cfe7f6'); gr.addColorStop(1, '#e9f4f8');
    g.fillStyle = gr; g.fillRect(w.x, w.y, w.w, w.h);
    // 雲
    for (let i = 0; i < 4; i++) {
      const cx = w.x + r() * w.w, cy = w.y + 20 + r() * w.h * 0.35;
      for (let k = 0; k < 5; k++) {
        const cg = g.createRadialGradient(cx + k * 14, cy, 2, cx + k * 14, cy, 24);
        cg.addColorStop(0, 'rgba(255,255,255,0.8)'); cg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = cg; g.beginPath(); g.arc(cx + k * 14, cy + (k % 2) * 5, 24, 0, TAU); g.fill();
      }
    }
    // 園庭の木
    const ty = w.y + w.h * 0.55;
    g.fillStyle = '#6b4a2e';
    g.fillRect(w.x + w.w * (idx ? 0.65 : 0.3), ty + 30, 10, w.h);
    for (let i = 0; i < 26; i++) {
      const cx = w.x + w.w * (idx ? 0.65 : 0.3) + (r() - 0.5) * w.w * 1.2;
      const cy = ty + (r() - 0.3) * 80;
      const rr = 18 + r() * 26;
      const cg = g.createRadialGradient(cx - rr * 0.3, cy - rr * 0.3, 2, cx, cy, rr);
      cg.addColorStop(0, '#8fbf5c'); cg.addColorStop(0.6, '#5e8f3c'); cg.addColorStop(1, '#3f6a2b');
      g.fillStyle = cg; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.fill();
    }
    // フェンス
    g.fillStyle = '#e7e9e4';
    g.fillRect(w.x, w.y + w.h - 34, w.w, 5);
    for (let x = w.x + 6; x < w.x + w.w; x += 14) g.fillRect(x, w.y + w.h - 34, 3, 34);
    // 映りこみ
    gr = g.createLinearGradient(w.x, w.y, w.x + w.w, w.y + w.h);
    gr.addColorStop(0.2, 'rgba(255,255,255,0)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.22)');
    gr.addColorStop(0.42, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.12)'); gr.addColorStop(0.6, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(w.x, w.y, w.w, w.h);
    g.restore();
    // サッシ
    const fr = (x, y, ww, hh) => {
      const fg = g.createLinearGradient(x, y, x + ww, y + hh);
      fg.addColorStop(0, '#f6f6f3'); fg.addColorStop(1, '#c9cbc8');
      g.fillStyle = fg; g.fillRect(x, y, ww, hh);
    };
    fr(w.x - 6, w.y - 6, w.w + 12, 9);
    fr(w.x - 6, w.y + w.h - 3, w.w + 12, 9);
    fr(w.x - 6, w.y - 6, 9, w.h + 12);
    fr(w.x + w.w - 3, w.y - 6, 9, w.h + 12);
    fr(w.x + w.w / 2 - 4, w.y, 8, w.h);
    fr(w.x, w.y + w.h * 0.3, w.w, 6);
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(w.x + w.w / 2 + 4, w.y, 3, w.h);
    // 窓台
    g.fillStyle = '#efe9df'; g.fillRect(w.x - 16, w.y + w.h + 6, w.w + 32, 10);
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(w.x - 16, w.y + w.h + 16, w.w + 32, 4);
    // カーテン（束ねてある）
    g.fillStyle = '#9b8f7d'; g.fillRect(w.x - 26, w.y - 22, w.w + 52, 6);
    for (const side of [-1, 1]) {
      const cx = side < 0 ? w.x - 18 : w.x + w.w + 18;
      const cw = Math.min(46, w.w * 0.3);
      const bot = w.y + w.h + 30;
      g.save();
      g.beginPath();
      g.moveTo(cx - side * 4, w.y - 18);
      g.lineTo(cx + side * -cw, w.y - 18);
      g.quadraticCurveTo(cx - side * cw * 0.2, w.y + w.h * 0.55, cx - side * cw * 0.55, w.y + w.h * 0.62);
      g.quadraticCurveTo(cx - side * cw * 1.1, w.y + w.h * 0.8, cx - side * cw * 0.9, bot);
      g.lineTo(cx + side * 10, bot);
      g.quadraticCurveTo(cx + side * 2, w.y + w.h * 0.75, cx + side * 6, w.y + w.h * 0.62);
      g.quadraticCurveTo(cx + side * 10, w.y + w.h * 0.3, cx - side * 4, w.y - 18);
      g.closePath();
      const cg = g.createLinearGradient(cx - cw, 0, cx + cw, 0);
      for (let k = 0; k <= 10; k++) cg.addColorStop(k / 10, k % 2 ? '#efe4cf' : '#d8c9ad');
      g.fillStyle = cg; g.fill();
      g.restore();
      // タッセル
      g.fillStyle = '#b9a079';
      g.fillRect(cx - side * cw * 0.55 - 10, w.y + w.h * 0.6, 20, 6);
    }
  },

  drawStageFrame(g) {
    const S = this.L.stage;
    // 舞台まわりの壁の段差
    g.fillStyle = 'rgba(80,60,40,0.12)';
    g.fillRect(S.x0 - 48, S.top - 56, S.w + 96, S.h + 56);
    const fg = g.createLinearGradient(0, S.top - 40, 0, S.bottom);
    fg.addColorStop(0, '#83553a'); fg.addColorStop(1, '#6d4329');
    g.fillStyle = fg;
    g.fillRect(S.x0 - 30, S.top - 44, S.w + 60, S.h + 44);
    g.fillStyle = 'rgba(255,230,200,0.18)';
    g.fillRect(S.x0 - 30, S.top - 44, S.w + 60, 3);
    g.fillRect(S.x0 - 30, S.top - 44, 3, S.h + 44);
  },

  drawPlatform(g) {
    const L = this.L, S = L.stage;
    const x0 = S.x0 - 52, x1 = S.x1 + 52;
    const y0 = S.bottom, y1 = L.floorY + 6;
    // 前面の板
    const r = rng(9);
    for (let y = y0 + 10; y < y1; y += 26) {
      const c = 0.9 + r() * 0.12;
      g.fillStyle = rgba([176 * c, 122 * c, 76 * c]);
      g.fillRect(x0, y, x1 - x0, Math.min(26, y1 - y));
      g.fillStyle = 'rgba(60,30,10,0.4)'; g.fillRect(x0, y, x1 - x0, 1.5);
      g.strokeStyle = 'rgba(90,50,20,0.15)'; g.lineWidth = 1;
      for (let k = 0; k < 6; k++) {
        const yy = y + 4 + r() * 18;
        g.beginPath(); g.moveTo(x0, yy); g.bezierCurveTo(x0 + (x1 - x0) * 0.3, yy + r() * 4 - 2, x0 + (x1 - x0) * 0.7, yy + r() * 4 - 2, x1, yy + r() * 2); g.stroke();
      }
    }
    // 下のかげ
    let gr = g.createLinearGradient(0, y0 + 10, 0, y1);
    gr.addColorStop(0, 'rgba(0,0,0,0.25)'); gr.addColorStop(0.3, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)');
    g.fillStyle = gr; g.fillRect(x0, y0 + 10, x1 - x0, y1 - y0 - 10);
    // 縁（ノーズ）
    gr = g.createLinearGradient(0, y0 - 2, 0, y0 + 12);
    gr.addColorStop(0, '#e0b27a'); gr.addColorStop(0.4, '#c48c55'); gr.addColorStop(1, '#7f532f');
    g.fillStyle = gr; g.fillRect(x0 - 4, y0 - 2, x1 - x0 + 8, 14);
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x0 - 4, y0 - 2, x1 - x0 + 8, 2);
    // 階段（右）
    const sx = x1, steps = 3, sh = (y1 - y0) / steps;
    for (let i = 0; i < steps; i++) {
      const top = y0 + i * sh;
      const w = 30 + i * 30;
      g.fillStyle = '#b4804f'; g.fillRect(sx, top + sh * 0.3, w, y1 - top - sh * 0.3);
      g.fillStyle = '#d6a670'; g.fillRect(sx, top + sh * 0.3 - 6, w + 4, 8);
      g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(sx, top + sh * 0.3 + 2, w, 3);
    }
    // 床への影
    gr = g.createLinearGradient(0, y1, 0, y1 + 30);
    gr.addColorStop(0, 'rgba(40,20,5,0.35)'); gr.addColorStop(1, 'rgba(40,20,5,0)');
    g.fillStyle = gr; g.fillRect(x0, y1, x1 - x0 + 90, 30);
  },

  drawFloor(g) {
    const L = this.L, W = L.W, H = L.H, fy = L.floorY, hz = L.horizon;
    const vx = W / 2;
    let gr = g.createLinearGradient(0, fy, 0, H);
    gr.addColorStop(0, '#b98d5c'); gr.addColorStop(0.25, '#cda06c'); gr.addColorStop(1, '#c39463');
    g.fillStyle = gr; g.fillRect(0, fy, W, H - fy);
    const r = rng(3);
    const k = (y) => (y - hz) / (H - hz);
    // 板（手前に向かう）
    const step = 30;
    const xs = [];
    for (let x = -W * 2; x <= W * 3; x += step) xs.push(x);
    for (let i = 0; i < xs.length - 1; i++) {
      const xa = xs[i], xb = xs[i + 1];
      const fa = vx + (xa - vx) * k(fy), fb = vx + (xb - vx) * k(fy);
      const c = r();
      g.fillStyle = c < 0.5 ? 'rgba(255,240,210,' + (0.06 * c) + ')' : 'rgba(90,50,20,' + (0.07 * (c - 0.5)) + ')';
      g.beginPath(); g.moveTo(fa, fy); g.lineTo(fb, fy); g.lineTo(xb, H); g.lineTo(xa, H); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(80,45,15,0.22)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(fa, fy); g.lineTo(xa, H); g.stroke();
      // 継ぎ目
      for (let j = 0; j < 3; j++) {
        const t = Math.pow(r(), 1.3);
        const y = fy + (H - fy) * t;
        const kk = k(y);
        g.strokeStyle = 'rgba(80,45,15,0.25)';
        g.beginPath(); g.moveTo(vx + (xa - vx) * kk, y); g.lineTo(vx + (xb - vx) * kk, y); g.stroke();
      }
      // 木目
      g.strokeStyle = 'rgba(110,60,25,0.05)';
      for (let j = 0; j < 2; j++) {
        const u = 0.2 + r() * 0.6;
        const xx = lerp(xa, xb, u), ff = lerp(fa, fb, u);
        g.beginPath(); g.moveTo(ff, fy); g.lineTo(xx, H); g.stroke();
      }
    }
    // コートのライン
    const ly = fy + (H - fy) * 0.18;
    g.fillStyle = 'rgba(200,50,50,0.55)'; g.fillRect(0, ly, W, 3 * k(ly) + 1);
    const ly2 = fy + (H - fy) * 0.62;
    g.fillStyle = 'rgba(40,110,200,0.45)'; g.fillRect(0, ly2, W, 4 * k(ly2) + 1);
    // 窓の映りこみ（つや）
    for (const w of L.windows) {
      const rg = g.createLinearGradient(0, fy, 0, fy + (H - fy) * 0.7);
      rg.addColorStop(0, 'rgba(255,255,245,0.22)'); rg.addColorStop(1, 'rgba(255,255,245,0)');
      g.fillStyle = rg;
      const xa = w.x, xb = w.x + w.w;
      g.beginPath();
      g.moveTo(xa, fy); g.lineTo(xb, fy);
      g.lineTo(vx + (xb - vx) * 1.5, fy + (H - fy) * 0.7); g.lineTo(vx + (xa - vx) * 1.5, fy + (H - fy) * 0.7);
      g.closePath(); g.fill();
    }
    // 奥の暗さ
    gr = g.createLinearGradient(0, fy, 0, fy + 80);
    gr.addColorStop(0, 'rgba(60,35,15,0.35)'); gr.addColorStop(1, 'rgba(60,35,15,0)');
    g.fillStyle = gr; g.fillRect(0, fy, W, 80);
    // 手前の暗さ
    gr = g.createLinearGradient(0, H - 200, 0, H);
    gr.addColorStop(0, 'rgba(60,35,15,0)'); gr.addColorStop(1, 'rgba(60,35,15,0.22)');
    g.fillStyle = gr; g.fillRect(0, H - 200, W, 200);
  },

  drawPiano(g, x, base) {
    const w = 240, h = 262, top = base - h;
    // 影
    const sg = g.createRadialGradient(x + w / 2, base + 4, 10, x + w / 2, base + 4, w * 0.7);
    sg.addColorStop(0, 'rgba(0,0,0,0.35)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.translate(0, base); g.scale(1, 0.18); g.fillStyle = sg; g.beginPath(); g.arc(x + w / 2, 0, w * 0.7, 0, TAU); g.fill(); g.restore();
    const black = (x0, y0, ww, hh, light) => {
      const gr = g.createLinearGradient(x0, y0, x0 + ww, y0 + hh);
      gr.addColorStop(0, light ? '#3a3638' : '#1b191b');
      gr.addColorStop(0.5, '#0e0d0f');
      gr.addColorStop(1, '#1d1b1e');
      g.fillStyle = gr; g.fillRect(x0, y0, ww, hh);
    };
    black(x - 4, top, w + 8, 14, true);
    black(x, top + 14, w, 118);
    // 譜面台のふち
    g.fillStyle = '#2a2729'; g.fillRect(x + 20, top + 96, w - 40, 6);
    // 鍵盤
    const ky = top + 138;
    g.fillStyle = '#0c0b0d'; g.fillRect(x - 6, ky - 6, w + 12, 8);
    g.fillStyle = '#f6f3ea'; g.fillRect(x + 12, ky, w - 24, 20);
    g.fillStyle = 'rgba(0,0,0,0.25)';
    const nk = 28, kw = (w - 24) / nk;
    for (let i = 0; i <= nk; i++) g.fillRect(x + 12 + i * kw, ky, 0.8, 20);
    g.fillStyle = '#121113';
    for (let i = 0; i < nk; i++) {
      const m = i % 7;
      if (m === 0 || m === 1 || m === 3 || m === 4 || m === 5) g.fillRect(x + 12 + (i + 1) * kw - kw * 0.3, ky, kw * 0.6, 11);
    }
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x + 12, ky + 18, w - 24, 2);
    black(x - 6, ky, 18, 36, true); black(x + w - 12, ky, 18, 36);
    black(x - 2, ky + 20, w + 4, 16);
    black(x, ky + 36, w, base - ky - 36 - 12);
    // 脚・ペダル
    black(x + 4, base - 14, 30, 14); black(x + w - 34, base - 14, 30, 14);
    g.fillStyle = '#d9b45a';
    for (let i = -1; i <= 1; i++) g.fillRect(x + w / 2 + i * 22 - 6, base - 22, 12, 6);
    // つや
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.fillRect(x + 18, top + 18, 12, 70);
    g.fillRect(x + 18, ky + 44, 12, 60);
    g.fillStyle = 'rgba(255,255,255,0.05)';
    g.fillRect(x + 40, top + 18, 40, 70);
    // ラジカセ
    this.radio = { x: x + w - 130, y: top - 58, w: 112, h: 58 };
    this.pianoRect = { x: x - 8, y: top - 74, w: w + 16, h: base - top + 80 };
    const R = this.radio;
    g.fillStyle = '#5a5d63';
    g.beginPath(); rrect(g, R.x + 20, R.y - 14, R.w - 40, 18, 7); g.fill();
    g.fillStyle = '#e8e8e8';
    g.beginPath(); rrect(g, R.x + 26, R.y - 9, R.w - 52, 10, 4); g.fill();
    const rg = g.createLinearGradient(0, R.y, 0, R.y + R.h);
    rg.addColorStop(0, '#c9ccd1'); rg.addColorStop(1, '#8e9298');
    g.fillStyle = rg;
    g.beginPath(); rrect(g, R.x, R.y, R.w, R.h, 8); g.fill();
    for (const sx of [R.x + 22, R.x + R.w - 22]) {
      const spg = g.createRadialGradient(sx, R.y + 32, 2, sx, R.y + 32, 17);
      spg.addColorStop(0, '#4a4c50'); spg.addColorStop(0.7, '#2a2b2e'); spg.addColorStop(1, '#6d7075');
      g.fillStyle = spg; g.beginPath(); g.arc(sx, R.y + 32, 17, 0, TAU); g.fill();
    }
    g.fillStyle = '#3b4148'; g.fillRect(R.x + 44, R.y + 14, 24, 12);
    g.fillStyle = '#26282c'; g.fillRect(R.x + 44, R.y + 32, 24, 16);
    // いす
    const by = base + 70;
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath(); g.ellipse(x + w / 2, by + 2, 80, 10, 0, 0, TAU); g.fill();
    black(x + w / 2 - 70, by - 78, 140, 16, true);
    g.fillStyle = '#121013';
    g.fillRect(x + w / 2 - 64, by - 62, 10, 62); g.fillRect(x + w / 2 + 54, by - 62, 10, 62);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x + w / 2 - 70, by - 78, 140, 2);
  },

  drawChairs(g, cx, base) {
    // 子ども用のいすを重ねたもの
    for (let i = 0; i < 4; i++) {
      const y = base - i * 16;
      const w = 86;
      g.fillStyle = '#9ea3a8';
      g.fillRect(cx - w / 2 + 4, y - 56, 5, 56);
      g.fillRect(cx + w / 2 - 9, y - 56, 5, 56);
      const sg = g.createLinearGradient(0, y - 62, 0, y - 52);
      sg.addColorStop(0, '#e9c48f'); sg.addColorStop(1, '#b98b55');
      g.fillStyle = sg;
      g.beginPath(); rrect(g, cx - w / 2, y - 64, w, 10, 3); g.fill();
    }
    const top = base - 3 * 16 - 64;
    g.fillStyle = '#9ea3a8';
    g.fillRect(cx - 36, top - 70, 5, 70); g.fillRect(cx + 31, top - 70, 5, 70);
    const bg = g.createLinearGradient(0, top - 72, 0, top - 36);
    bg.addColorStop(0, '#f0cf9d'); bg.addColorStop(1, '#c4955e');
    g.fillStyle = bg;
    g.beginPath(); rrect(g, cx - 42, top - 76, 84, 34, 8); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath(); g.ellipse(cx, base + 2, 60, 8, 0, 0, TAU); g.fill();
  },

  /* ================= 背景幕（ステージの奥） ================= */
  drawBackdrop(g, w, h) {
    const r = rng(21);
    let gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#16224e'); gr.addColorStop(0.65, '#2d4685'); gr.addColorStop(1, '#46619c');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // はけの跡
    for (let i = 0; i < 160; i++) {
      g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,30,0.05)';
      g.lineWidth = 3 + r() * 8;
      const y = r() * h, x = r() * w;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y + r() * 6 - 3, x + 60 + r() * 80, y + r() * 4 - 2); g.stroke();
    }
    // 紙の星
    for (let i = 0; i < 14; i++) {
      const x = r() * w, y = 20 + r() * h * 0.45, s = 8 + r() * 12;
      g.save(); g.translate(x, y); g.rotate(r());
      g.fillStyle = 'rgba(0,0,20,0.3)'; starPath(g, 3, 4, s); g.fill();
      g.fillStyle = r() < 0.7 ? '#ffd955' : '#fff1a8'; starPath(g, 0, 0, s); g.fill();
      g.strokeStyle = 'rgba(160,110,0,0.4)'; g.lineWidth = 1; g.stroke();
      g.restore();
    }
    // 月（段ボール）
    const mx = w * 0.76, my = h * 0.27, mr = Math.min(w, h) * 0.13;
    for (let i = 6; i > 0; i--) { g.fillStyle = 'rgba(0,0,20,0.06)'; g.beginPath(); g.arc(mx + 8, my + 9, mr + i * 2, 0, TAU); g.fill(); }
    gr = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
    gr.addColorStop(0, '#fff6cf'); gr.addColorStop(0.7, '#f6dd8c'); gr.addColorStop(1, '#ddb85e');
    g.fillStyle = gr; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
    g.fillStyle = 'rgba(190,150,70,0.3)';
    [[0.3, -0.2, 0.18], [-0.35, 0.25, 0.14], [0.1, 0.4, 0.1], [-0.2, -0.4, 0.08]].forEach((c) => {
      g.beginPath(); g.arc(mx + c[0] * mr, my + c[1] * mr, c[2] * mr, 0, TAU); g.fill();
    });
    // 家なみ（段ボールの切りぬき）
    const layers = [{ c: '#29335f', y: h * 0.62, hmin: 60, hmax: 120 }, { c: '#1b2148', y: h * 0.74, hmin: 50, hmax: 100 }];
    layers.forEach((Ly, li) => {
      let x = -20;
      while (x < w + 20) {
        const bw = 70 + r() * 70, bh = Ly.hmin + r() * (Ly.hmax - Ly.hmin);
        const by = Ly.y + 40 - bh + 40;
        g.fillStyle = 'rgba(0,0,10,0.25)';
        g.fillRect(x + 6, by + 6, bw, h);
        g.fillStyle = Ly.c;
        g.fillRect(x, by, bw, h);
        g.beginPath(); g.moveTo(x - 8, by); g.lineTo(x + bw / 2, by - 30 - r() * 20); g.lineTo(x + bw + 8, by); g.closePath(); g.fill();
        if (r() < 0.5) g.fillRect(x + bw * 0.7, by - 40, 12, 30);
        for (let k = 0; k < 3; k++) {
          if (r() < 0.55) {
            const wx = x + 12 + r() * (bw - 30), wy = by + 14 + r() * 30;
            g.fillStyle = 'rgba(255,200,90,0.25)'; g.fillRect(wx - 4, wy - 4, 22, 22);
            g.fillStyle = '#ffd27a'; g.fillRect(wx, wy, 14, 14);
            g.fillStyle = Ly.c; g.fillRect(wx + 6, wy, 2, 14); g.fillRect(wx, wy + 6, 14, 2);
          }
        }
        // 屋根の上の猫（切りぬき）
        if (li === 0 && x > w * 0.3 && x < w * 0.5 && !this._catDone) {
          this._catDone = true;
          catSilhouette(g, x + bw / 2, by - 30, 1.1, Ly.c);
        }
        x += bw + 6;
      }
    });
    this._catDone = false;
    // ステージの床
    gr = g.createLinearGradient(0, h - 26, 0, h);
    gr.addColorStop(0, '#7a5434'); gr.addColorStop(1, '#a8794d');
    g.fillStyle = gr; g.fillRect(0, h - 22, w, 22);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, h - 22, w, 2);
  },

  drawCurtainHalf(g, w, h, seed) {
    const folds = 7;
    const fw = w / folds;
    const gr = g.createLinearGradient(0, 0, w, 0);
    const dark = [52, 5, 12], mid = [125, 20, 33], hi = [190, 52, 64];
    for (let i = 0; i <= 96; i++) {
      const x = (i / 96) * w;
      const ph = (x / fw) * TAU + seed;
      let b = 0.5 + 0.5 * Math.cos(ph);
      b = Math.pow(b, 1.25);
      const c = b < 0.6 ? mixc(dark, mid, b / 0.6) : mixc(mid, hi, (b - 0.6) / 0.4);
      gr.addColorStop(i / 96, rgba(c));
    }
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h - 8);
    for (let x = w; x >= 0; x -= 4) {
      const ph = (x / fw) * TAU + seed;
      g.lineTo(x, h - 6 + Math.cos(ph) * 4);
    }
    g.closePath();
    g.fill();
    g.save(); g.clip();
    // ベルベットの毛足
    const r = rng(seed * 31);
    for (let i = 0; i < w * 1.2; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(255,180,190,0.025)' : 'rgba(0,0,0,0.04)';
      g.fillRect(r() * w, 0, 1, h);
    }
    let vg = g.createLinearGradient(0, 0, 0, h);
    vg.addColorStop(0, 'rgba(0,0,0,0.45)'); vg.addColorStop(0.14, 'rgba(0,0,0,0)');
    vg.addColorStop(0.85, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.35)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
    // 光沢（ひだの山）
    for (let k = 0; k < folds; k++) {
      const x = k * fw + fw * ((TAU - seed) % TAU) / TAU;
      const sg = g.createLinearGradient(x - fw * 0.12, 0, x + fw * 0.12, 0);
      sg.addColorStop(0, 'rgba(255,150,160,0)'); sg.addColorStop(0.5, 'rgba(255,170,175,0.12)'); sg.addColorStop(1, 'rgba(255,150,160,0)');
      g.fillStyle = sg; g.fillRect(x - fw * 0.12, h * 0.1, fw * 0.24, h * 0.8);
    }
    g.restore();
  },

  drawFront(g) {
    const S = this.L.stage;
    // 内側の見込み（左右）
    for (const side of [-1, 1]) {
      const x = side < 0 ? S.x0 : S.x1;
      const gr = g.createLinearGradient(x, 0, x - side * 22, 0);
      gr.addColorStop(0, '#4a2c19'); gr.addColorStop(1, 'rgba(40,20,10,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x, S.top); g.lineTo(x - side * 22, S.top + 20); g.lineTo(x - side * 22, S.bottom); g.lineTo(x, S.bottom); g.closePath(); g.fill();
    }
    // 一文字幕（上の短い幕）
    const vx0 = S.x0 - 8, vx1 = S.x1 + 8, vy = S.top - 8, vh = 66;
    const gr = g.createLinearGradient(vx0, 0, vx1, 0);
    const n = Math.round(S.w / 34);
    for (let i = 0; i <= n * 2; i++) {
      const b = i % 2 === 0 ? 0 : 1;
      gr.addColorStop(i / (n * 2), b ? '#a52a37' : '#5b0c16');
    }
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(vx0, vy); g.lineTo(vx1, vy); g.lineTo(vx1, vy + vh);
    for (let i = n; i >= 0; i--) {
      const x = vx0 + (i / n) * (vx1 - vx0);
      g.quadraticCurveTo(x + (vx1 - vx0) / n / 2, vy + vh + 8, x, vy + vh);
    }
    g.closePath(); g.fill();
    const sh = g.createLinearGradient(0, vy, 0, vy + vh + 8);
    sh.addColorStop(0, 'rgba(0,0,0,0.4)'); sh.addColorStop(0.3, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.25)');
    g.fillStyle = sh; g.fill();
    // 金のふち
    g.strokeStyle = '#d6aa45'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(vx0, vy + vh - 4); g.lineTo(vx1, vy + vh - 4); g.stroke();
    g.strokeStyle = 'rgba(255,240,180,0.6)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(vx0, vy + vh - 5.5); g.lineTo(vx1, vy + vh - 5.5); g.stroke();
    // 幕の下の影
    const ds = g.createLinearGradient(0, vy + vh, 0, vy + vh + 30);
    ds.addColorStop(0, 'rgba(0,0,0,0.3)'); ds.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = ds; g.fillRect(S.x0, vy + vh, S.w, 30);
  },

  /* ================= 飾り ================= */
  relayoutDecor() {
    // 画面サイズが変わったら、すでに出ている飾りを作り直す
    const lv = this.level || 0;
    this.ropes = []; this.buntings = []; this.flowers = []; this.balloons = []; this.fish = [];
    if (lv >= 2) this.makeGarlands(true);
    if (lv >= 3) { this.makeFlowers(true); this.makeBunting(true); }
    if (lv >= 4) { this.makeBalloons(true); this.makeFish(true); }
    const L = this.L;
    const band = this.yarnBand();
    for (const y of this.yarns) { y.x = clamp(y.x, 40, L.W - 40); y.y = clamp(y.y, band[0], band[1]); }
  },

  makeGarlands(instant) {
    const L = this.L, S = L.stage;
    const top = S.top - 52;
    const xs = [S.x0 - 34, S.x0 + S.w / 3, S.x0 + (2 * S.w) / 3, S.x1 + 34];
    this.ropes = [];
    for (let i = 0; i < 3; i++) {
      const span = xs[i + 1] - xs[i];
      const n = Math.max(10, Math.round(span / 13));
      const rope = new Rope(xs[i], top, xs[i + 1], top, n, 1.22);
      rope.kind = 'garland';
      rope.offset = i * 3;
      rope.fy = top;
      rope.dropT = instant ? 1 : -i * 0.18;
      this.ropes.push(rope);
    }
    for (const w of L.windows) {
      const n = Math.max(8, Math.round((w.w + 40) / 13));
      const rope = new Rope(w.x - 24, w.y - 30, w.x + w.w + 24, w.y - 30, n, 1.2);
      rope.kind = 'garland'; rope.offset = 5; rope.fy = w.y - 30; rope.dropT = instant ? 1 : -0.5;
      this.ropes.push(rope);
    }
    if (!instant) for (const r of this.ropes) r.p.forEach((p) => { p.y -= 600; p.py = p.y; });
  },
  makeBunting(instant) {
    const L = this.L, S = L.stage;
    this.buntings = [];
    const mk = (ax, ay, bx, by) => {
      const n = Math.max(10, Math.round(Math.hypot(bx - ax, by - ay) / 15));
      const r = new Rope(ax, ay, bx, by, n, 1.06);
      r.fy = 0; r.dropT = instant ? 1 : 0; r.flagCol = PAPER.slice();
      r.ay0 = ay; r.by0 = by;
      if (!instant) r.p.forEach((p) => { p.y -= 500; p.py = p.y; });
      this.buntings.push(r);
    };
    const yTop = Math.max(10, S.top - 110);
    mk(-10, L.floorY - 230, S.x0 - 50, yTop);
    mk(S.x1 + 50, yTop, L.W + 10, L.floorY - 230);
  },
  makeFlowers(instant) {
    const L = this.L, S = L.stage;
    this.flowers = [];
    const add = (x, y, r, col, delay) => this.flowers.push({ x, y, r, col, b: instant ? 1 : 0, delay: instant ? 0 : delay, ph: Math.random() * TAU, seed: Math.random() * 1000 });
    add(S.x0 - 34, S.top - 56, 42, '#ff8fb5', 0);
    add(S.x0 - 70, S.top - 26, 30, '#ffd35a', 0.15);
    add(S.x0 - 6, S.top - 22, 26, '#8fd0ff', 0.3);
    add(S.x1 + 34, S.top - 56, 42, '#ff8fb5', 0.1);
    add(S.x1 + 70, S.top - 26, 30, '#ffd35a', 0.25);
    add(S.x1 + 6, S.top - 22, 26, '#b99bff', 0.4);
    add(S.x0 + S.w / 3, S.top - 58, 28, '#ffffff', 0.5);
    add(S.x0 + (2 * S.w) / 3, S.top - 58, 28, '#ffe38a', 0.55);
  },
  makeBalloons(instant) {
    const L = this.L, S = L.stage;
    this.balloons = [];
    const cols = ['#ff4d5e', '#ffcf3a', '#4aa8ff', '#ff86c8', '#5fd17a', '#ff9a3c'];
    const anchors = [[S.x0 - 44, S.bottom + 10], [S.x0 - 44, S.bottom + 10], [S.x0 - 44, S.bottom + 10], [S.x1 + 44, S.bottom + 10], [S.x1 + 44, S.bottom + 10], [S.x1 + 44, S.bottom + 10]];
    anchors.forEach((a, i) => {
      const len = 150 + (i % 3) * 45;
      const b = { ax: a[0], ay: a[1], len, x: a[0] + (i % 3 - 1) * 30, y: instant ? a[1] - len : a[1] + 40, vx: 0, vy: 0, col: cols[i], r: 30 + (i % 2) * 4, ph: Math.random() * TAU };
      this.balloons.push(b);
    });
  },
  makeFish(instant) {
    const S = this.L.stage;
    this.fish = [];
    const cols = [['#7fb6e6', '#3f6fa6'], ['#ffb04a', '#c8641e'], ['#f17a8c', '#b13e57'], ['#9ad7a8', '#3f8c5a']];
    for (let i = 0; i < 4; i++) {
      this.fish.push({
        x: S.x0 + S.w * (0.2 + i * 0.2), y0: S.top + 58, len: 90 + (i % 2) * 60,
        ang: new Spring(0, 8, 0.6), turn: Math.random() * TAU, vt: rand(0.4, 0.9) * (i % 2 ? 1 : -1),
        drop: instant ? 1 : 0, delay: instant ? 0 : i * 0.2, col: cols[i],
      });
    }
  },
  addYarns() {
    const L = this.L;
    const cols = [['#e8424f', '#b52a36'], ['#f6c33b', '#c8931a'], ['#62b6f0', '#2f7fbf']];
    cols.forEach((c, i) => {
      const fromLeft = i % 2 === 0;
      const band = this.yarnBand();
      const y = lerp(band[0], band[1], 0.15 + i * 0.35);
      this.yarns.push({
        x: fromLeft ? -40 : L.W + 40, y, vx: (fromLeft ? 1 : -1) * rand(320, 420), vy: rand(-20, 20),
        r: 0, roll: 0, col: c, trail: [], spin: rand(0, TAU),
      });
    });
  },

  /* ================= 進行 ================= */
  onCat(n) {
    this.level = n;
    if (n === 1) this.startBig();
    if (n === 2) { this.makeGarlands(false); Snd.rustle(); }
    if (n === 3) { this.makeFlowers(false); this.makeBunting(false); Snd.rustle(); }
    if (n === 4) { this.makeBalloons(false); this.makeFish(false); this.addYarns(); Snd.squeak(); }
    if (n >= 5) { this.finale = true; this.finaleT = 0; this.burstConfetti(220); }
    Snd.setLayers(n);
  },
  startBig() {
    this.big = { t: 0, clicks: 0 };
    Snd.click();
  },

  update(dt, W) {
    this.t += dt;
    const L = this.L;
    // 大きな変化（あかり→幕あき）
    if (this.big) {
      const B = this.big;
      B.t += dt;
      const t = B.t;
      // 蛍光灯のちらつき
      const fl = [[0.15, 0.5], [0.22, 0.05], [0.42, 0.7], [0.5, 0.2], [0.62, 0.95]];
      let lv = 0;
      for (const f of fl) if (t > f[0]) lv = f[1];
      if (t > 0.62) lv = 1;
      if (t > 0.15 && B.clicks < 5) {
        const idx = fl.findIndex((f) => t <= f[0]);
        const passed = idx === -1 ? fl.length : idx;
        while (B.clicks < passed) { B.clicks++; Snd.tink(); if (B.clicks === 1) Snd.hum(1.6); }
      }
      this.light = lv;
      if (t > 1.1) {
        const u = clamp((t - 1.1) / 3.0, 0, 1);
        if (!B.swoosh) { B.swoosh = true; Snd.swoosh(3.0); this.curtainSway.kick(0.25); }
        this.curtain = easeInOut(u);
        if (u >= 1 && !B.stop) { B.stop = true; this.curtainSway.kick(-0.35); }
      }
      if (t > 1.5 && !B.music) { B.music = true; Snd.startMusic(); }
      this.spot = clamp((t - 2.3) / 1.2, 0, 1);
      if (t > 4.6) { this.big = null; this.light = 1; this.curtain = 1; this.spot = 1; }
    }
    this.curtainSway.update(dt);
    // ラジカセのランプ
    this.musicLED = this.light > 0.5 && this.level >= 1 ? 1 : 0;

    // ひも
    const wind = N1(this.t * 0.3) * 6;
    for (const r of this.ropes) {
      if (r.dropT < 1) r.dropT += dt;
      r.update(dt, wind);
    }
    for (const r of this.buntings) r.update(dt, wind * 0.7);
    // 花
    for (const f of this.flowers) {
      if (f.delay > 0) { f.delay -= dt; continue; }
      if (f.b < 1) { f.b = Math.min(1, f.b + dt * 1.4); if (f.b > 0.05 && !f.snd) { f.snd = true; Snd.rustle(); } }
    }
    // 風船
    for (let i = 0; i < this.balloons.length; i++) {
      const b = this.balloons[i];
      b.vy += -260 * dt;
      b.vx += (N2(this.t * 0.4 + i * 3) * 40) * dt;
      for (let j = 0; j < this.balloons.length; j++) {
        if (i === j) continue;
        const o = this.balloons[j];
        const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy);
        const md = b.r + o.r;
        if (d < md && d > 0.01) { const f = (md - d) * 6; b.vx += (dx / d) * f; b.vy += (dy / d) * f; }
      }
      b.vx *= Math.exp(-1.6 * dt); b.vy *= Math.exp(-1.6 * dt);
      b.x += b.vx * dt; b.y += b.vy * dt;
      const dx = b.x - b.ax, dy = b.y - b.ay, d = Math.hypot(dx, dy);
      if (d > b.len) {
        b.x = b.ax + (dx / d) * b.len; b.y = b.ay + (dy / d) * b.len;
        const vn = (b.vx * dx + b.vy * dy) / d;
        if (vn > 0) { b.vx -= (vn * dx) / d; b.vy -= (vn * dy) / d; }
      }
    }
    // 魚のモビール
    for (const f of this.fish) {
      if (f.delay > 0) { f.delay -= dt; continue; }
      if (f.drop < 1) f.drop = Math.min(1, f.drop + dt * 1.2);
      f.ang.t = N3(this.t * 0.5 + f.x * 0.01) * 0.12;
      f.ang.update(dt);
      f.turn += f.vt * dt;
    }
    // 毛糸玉
    for (const y of this.yarns) {
      const k = this.depthK(y.y);
      y.r = 24 * k;
      if (y.held) { y.trail.unshift([y.x, y.y]); if (y.trail.length > 14) y.trail.pop(); continue; }
      y.x += y.vx * dt; y.y += y.vy * dt;
      const fr = Math.exp(-0.9 * dt);
      y.vx *= fr; y.vy *= fr;
      if (Math.hypot(y.vx, y.vy) < 6) { y.vx = 0; y.vy = 0; }
      const band = this.yarnBand();
      const minY = band[0], maxY = band[1];
      if (y.y < minY) { y.y = minY; y.vy = Math.abs(y.vy) * 0.6; }
      if (y.y > maxY) { y.y = maxY; y.vy = -Math.abs(y.vy) * 0.6; }
      if (y.x < 20 && y.vx < 0 && y.entered) { y.x = 20; y.vx = Math.abs(y.vx) * 0.6; Snd.thud(0.4); }
      if (y.x > L.W - 20 && y.vx > 0 && y.entered) { y.x = L.W - 20; y.vx = -Math.abs(y.vx) * 0.6; Snd.thud(0.4); }
      if (y.x > 40 && y.x < L.W - 40) y.entered = true;
      y.roll += (y.vx / Math.max(8, y.r)) * dt;
      y.spin += (y.vy / Math.max(8, y.r)) * dt * 0.6;
      y.trail.unshift([y.x, y.y]); if (y.trail.length > 14) y.trail.pop();
    }
    // 紙ふぶき
    if (this.finale) {
      this.finaleT += dt;
      if (Math.random() < dt * (this.finaleT < 6 ? 30 : 3)) this.burstConfetti(1);
    }
    for (const c of this.confetti) {
      if (!c.landed) {
        c.vy = damp(c.vy, 70 + c.fall, 2, dt);
        c.x += (c.vx + Math.sin(this.t * 2 + c.ph) * 26) * dt;
        c.y += c.vy * dt;
        c.rot += c.vr * dt; c.flip += c.vf * dt;
        if (c.y > c.land) { c.landed = true; c.y = c.land; c.flip = 0.35; }
      } else c.age += dt;
    }
    this.confetti = this.confetti.filter((c) => c.age < 22);
    // きらきら
    for (const g of this.glints) { g.t += dt; g.x += g.vx * dt; g.y += g.vy * dt; g.vy += 40 * dt; }
    this.glints = this.glints.filter((g) => g.t < g.life);
  },

  yarnBand() {
    const L = this.L;
    return L.portrait ? [L.floorY + 60, L.H - 12] : [L.H - 26, L.H - 6];
  },
  depthK(y) {
    const L = this.L;
    return lerp(0.6, 1.08, clamp((y - L.floorY) / (L.H - L.floorY), 0, 1));
  },

  burstConfetti(n) {
    const L = this.L;
    for (let i = 0; i < n; i++) {
      if (this.confetti.length > 420) break;
      this.confetti.push({
        x: Math.random() * L.W, y: -20 - Math.random() * (n > 5 ? 600 : 40),
        vx: rand(-20, 20), vy: rand(30, 90), fall: rand(0, 50),
        rot: rand(0, TAU), vr: rand(-4, 4), flip: rand(0, TAU), vf: rand(4, 10),
        col: pick(PAPER.concat(['#ffe68a', '#ffffff'])), w: rand(7, 12), h: rand(4, 7),
        land: rand(L.floorY + 30, L.H - 6), landed: false, age: 0, ph: rand(0, TAU),
      });
    }
  },
  glint(x, y, n, spread) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const sp = rand(20, spread || 120);
      this.glints.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, t: 0, life: rand(0.5, 1.1), s: rand(5, 11) });
    }
  },

  /* ================= 描画 ================= */
  drawBack(ctx) {
    const L = this.L, S = L.stage;
    ctx.drawImage(this.bg, 0, 0, L.W, L.H);
    // ステージの奥
    if (this.curtain > 0.001) {
      ctx.drawImage(this.backdrop, S.x0, S.top, S.w, S.h);
      // 舞台照明のたまり
      if (this.light > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const pools = [0.22, 0.5, 0.78];
        pools.forEach((u, i) => {
          const px = S.x0 + S.w * u, py = S.top + S.h * 0.62;
          const g = ctx.createRadialGradient(px, py, 10, px, py, S.w * 0.2);
          const a = 0.2 * this.spot * (0.9 + 0.1 * Math.sin(this.t * 2 + i));
          g.addColorStop(0, 'rgba(255,215,160,' + a + ')'); g.addColorStop(1, 'rgba(255,200,140,0)');
          ctx.fillStyle = g;
          ctx.fillRect(S.x0, S.top, S.w, S.h);
        });
        ctx.restore();
      }
    }
    // 魚のモビール（幕の内側）
    for (const f of this.fish) this.drawFish(ctx, f);
    // 幕
    const cw = S.w / 2 + 14;
    const gather = 1 - this.curtain * 0.84;
    const sway = this.curtainSway.v * 0.06 + Math.sin(this.t * 0.7) * 0.004;
    for (let i = 0; i < 2; i++) {
      const w = cw * gather;
      ctx.save();
      if (i === 0) {
        ctx.translate(S.x0, S.top - 2);
        ctx.transform(1, 0, sway, 1, 0, 0);
        ctx.drawImage(this.curtainImg[0], 0, 0, w, S.h + 4);
      } else {
        ctx.translate(S.x1, S.top - 2);
        ctx.transform(1, 0, -sway, 1, 0, 0);
        ctx.drawImage(this.curtainImg[1], -w, 0, w, S.h + 4);
      }
      ctx.restore();
    }
    // 中央の重なりの影
    if (this.curtain < 0.05) {
      const g = ctx.createLinearGradient(S.x0 + S.w / 2 - 14, 0, S.x0 + S.w / 2 + 14, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(S.x0 + S.w / 2 - 14, S.top, 28, S.h);
    }
    ctx.drawImage(this.front, 0, 0, L.W, L.floorY + 20);
    // ラジカセのランプ
    if (this.radio) {
      const R = this.radio;
      const pulse = Snd.beatPos() >= 0 ? Math.pow(1 - (Snd.beatPos() % 1), 2) : 0;
      ctx.fillStyle = this.musicLED ? 'rgba(120,255,160,' + (0.6 + 0.4 * pulse) + ')' : 'rgba(40,60,50,0.9)';
      ctx.fillRect(R.x + 47, R.y + 17, 18, 6);
      if (this.musicLED) {
        for (const sx of [R.x + 22, R.x + R.w - 22]) {
          ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(sx, R.y + 32, 7 + pulse * 2.5, 0, TAU); ctx.stroke();
        }
      }
    }
    // 壁の飾り
    for (const r of this.buntings) this.drawBunting(ctx, r);
    for (const r of this.ropes) this.drawGarland(ctx, r);
    for (const f of this.flowers) this.drawFlower(ctx, f);
    for (const b of this.balloons) this.drawBalloonString(ctx, b);
    for (const b of this.balloons) this.drawBalloon(ctx, b);
  },

  drawGarland(ctx, r) {
    const P = r.p;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      const q = P[Math.min(P.length - 1, i + 1)], o = P[Math.max(0, i - 1)];
      const a = Math.atan2(q.y - o.y, q.x - o.x);
      const col = PAPER[(i + r.offset) % PAPER.length];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(a);
      if (i % 2 === 0) {
        ctx.strokeStyle = shade(col, -0.25); ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(0, 0, 10, 7.5, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = col; ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.ellipse(0, 0, 10, 7.5, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = shade(col, 0.4, 0.7); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(0, 0, 10, 7.5, 0, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
      } else {
        ctx.fillStyle = shade(col, -0.2);
        ctx.beginPath(); rrect(ctx, -11, -3.2, 22, 6.4, 3); ctx.fill();
        ctx.fillStyle = shade(col, 0.15);
        ctx.fillRect(-9, -2.6, 18, 1.8);
      }
      ctx.restore();
    }
    ctx.restore();
  },

  drawBunting(ctx, r) {
    const P = r.p;
    ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(P[0].x, P[0].y);
    for (let i = 1; i < P.length; i++) ctx.lineTo(P[i].x, P[i].y);
    ctx.stroke();
    for (let i = 0; i < P.length - 2; i += 2) {
      const a = P[i], b = P[i + 2];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const vx = (P[i + 1].x - P[i + 1].px) * 2;
      const col = PAPER[(i / 2) % PAPER.length];
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(mx - vx * 2, my + 48);
      ctx.closePath();
      const g = ctx.createLinearGradient(mx, my, mx, my + 48);
      g.addColorStop(0, shade(col, 0.05)); g.addColorStop(1, shade(col, -0.18));
      ctx.fillStyle = g; ctx.fill();
      // 肉球
      const cx = mx - vx * 0.8, cy = my + 18;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.ellipse(cx, cy + 4, 6, 5, 0, 0, TAU); ctx.fill();
      for (let k = -1.5; k <= 1.5; k += 1) {
        ctx.beginPath(); ctx.ellipse(cx + k * 4.2, cy - 4 - (Math.abs(k) < 1 ? 2 : 0), 2, 2.4, 0, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  },

  drawFlower(ctx, f) {
    if (f.b <= 0) return;
    const e = easeOutBack(f.b, 2.2);
    const r0 = f.r * e;
    const rr = rng(f.seed | 0);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(Math.sin(this.t * 0.8 + f.ph) * 0.05);
    // かげ
    ctx.fillStyle = 'rgba(60,40,20,0.18)';
    ctx.beginPath(); ctx.arc(4, 6, r0, 0, TAU); ctx.fill();
    const layers = 6;
    for (let l = 0; l < layers; l++) {
      const rl = r0 * (1 - l * 0.15);
      const n = 18;
      ctx.beginPath();
      for (let k = 0; k <= n; k++) {
        const a = (k / n) * TAU + l * 0.4;
        const rad = rl * (0.86 + 0.14 * Math.sin(k * 3.7 + l + rr() * 2));
        const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
        if (k === 0) ctx.moveTo(x, y); else ctx.quadraticCurveTo(Math.cos(a - 0.17) * rad * 1.08, Math.sin(a - 0.17) * rad * 1.08, x, y);
      }
      ctx.closePath();
      ctx.fillStyle = shade(f.col, -0.12 + l * 0.05, 0.92);
      ctx.fill();
      ctx.strokeStyle = shade(f.col, -0.3, 0.25); ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.strokeStyle = shade(f.col, -0.35, 0.2); ctx.lineWidth = 1;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0 * 0.1, Math.sin(a) * r0 * 0.1); ctx.lineTo(Math.cos(a + 0.2) * r0 * 0.7, Math.sin(a + 0.2) * r0 * 0.7); ctx.stroke();
    }
    ctx.restore();
  },

  drawBalloonString(ctx, b) {
    ctx.strokeStyle = 'rgba(250,250,250,0.7)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(b.ax, b.ay);
    ctx.quadraticCurveTo((b.ax + b.x) / 2 + Math.sin(this.t + b.ph) * 10, (b.ay + b.y) / 2 + 20, b.x, b.y + b.r * 1.15);
    ctx.stroke();
  },
  drawBalloon(ctx, b) {
    const tilt = clamp(b.vx * 0.003, -0.3, 0.3) + Math.sin(this.t * 0.9 + b.ph) * 0.05;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(tilt);
    const r = b.r;
    // 結び目
    ctx.fillStyle = shade(b.col, -0.25);
    ctx.beginPath(); ctx.moveTo(-4, r * 1.1); ctx.lineTo(4, r * 1.1); ctx.lineTo(0, r * 1.1 - 6); ctx.closePath(); ctx.fill();
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r * 1.2);
    g.addColorStop(0, shade(b.col, 0.55)); g.addColorStop(0.35, b.col); g.addColorStop(0.85, shade(b.col, -0.25)); g.addColorStop(1, shade(b.col, -0.4));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.12);
    ctx.bezierCurveTo(r * 0.95, -r * 1.12, r * 1.05, r * 0.4, 0, r * 1.1);
    ctx.bezierCurveTo(-r * 1.05, r * 0.4, -r * 0.95, -r * 1.12, 0, -r * 1.12);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(-r * 0.38, -r * 0.55, r * 0.14, r * 0.24, -0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.ellipse(r * 0.4, r * 0.35, r * 0.1, r * 0.18, -0.4, 0, TAU); ctx.fill();
    ctx.restore();
  },

  drawFish(ctx, f) {
    if (f.delay > 0) return;
    const y = f.y0 + f.len * easeOutBounce(f.drop);
    ctx.save();
    ctx.translate(f.x, f.y0);
    ctx.rotate(f.ang.v);
    ctx.strokeStyle = 'rgba(240,240,240,0.6)'; ctx.lineWidth = 1;
    const ly = y - f.y0;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, ly - 12); ctx.stroke();
    ctx.translate(0, ly);
    const sx = Math.cos(f.turn);
    ctx.scale(Math.abs(sx) < 0.12 ? 0.12 * Math.sign(sx || 1) : sx, 1);
    // 段ボールの魚
    ctx.fillStyle = shade(f.col[1], -0.25);
    ctx.beginPath(); ctx.ellipse(1.5, 2, 34, 17, 0, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(0, -17, 0, 17);
    g.addColorStop(0, shade(f.col[0], 0.25)); g.addColorStop(1, f.col[1]);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, 34, 16, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(52, -16); ctx.lineTo(48, 0); ctx.lineTo(52, 16); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(4 + i * 9, 0, 7, -1, 1); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-20, -3, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-21, -3, 2.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = shade(f.col[1], -0.3, 0.7); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(-12, 0, 9, -1.2, 1.2); ctx.stroke();
    ctx.restore();
  },

  drawYarn(ctx, y) {
    const r = y.r;
    if (r <= 0) return;
    // 影
    ctx.fillStyle = 'rgba(40,20,5,0.3)';
    ctx.beginPath(); ctx.ellipse(y.x + 3, y.y - 1, r * 1.1, r * 0.28, 0, 0, TAU); ctx.fill();
    // ほどけた糸
    if (y.trail.length > 3) {
      ctx.strokeStyle = y.col[0]; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(y.x - Math.cos(y.roll) * r * 0.8, y.y - r + Math.sin(y.roll) * r * 0.6);
      for (let i = 2; i < y.trail.length; i += 2) {
        const p = y.trail[i];
        ctx.lineTo(p[0] + Math.sin(i + this.t * 3) * 3, p[1] - 2);
      }
      ctx.stroke();
    }
    const cx = y.x, cy = y.y - r;
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.05);
    g.addColorStop(0, shade(y.col[0], 0.35)); g.addColorStop(0.6, y.col[0]); g.addColorStop(1, y.col[1]);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
    ctx.lineWidth = Math.max(1, r * 0.07);
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7 + y.roll;
      const ry = Math.abs(Math.cos(a)) * r;
      ctx.strokeStyle = i % 2 ? shade(y.col[0], 0.25, 0.6) : shade(y.col[1], -0.15, 0.55);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(i * 0.42 + y.spin);
      ctx.beginPath(); ctx.ellipse(0, 0, r, Math.max(1, ry), 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    const sg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 0, cx, cy, r);
    sg.addColorStop(0, 'rgba(255,255,255,0.2)'); sg.addColorStop(0.7, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = sg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
  },

  /* 床の日だまり（人より先に描く） */
  drawFloorLight(ctx, lt) {
    const L = this.L, W = L.W;
    const sa = 0.12 * (1 - lt * 0.7);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const w of L.windows) {
      const dir = w.cx < W / 2 ? 1 : -1;
      const fx = w.cx + dir * 220;
      const fy0 = L.floorY + 70, fy1 = L.floorY + 250;
      ctx.save();
      ctx.translate(fx, (fy0 + fy1) / 2 + 40);
      ctx.scale(1, 0.32);
      const pg = ctx.createRadialGradient(0, 0, 10, 0, 0, w.w * 1.6);
      pg.addColorStop(0, 'rgba(255,240,205,' + sa * 1.8 + ')'); pg.addColorStop(1, 'rgba(255,240,205,0)');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(0, 0, w.w * 1.6, 0, TAU); ctx.fill();
      for (let i = 0; i < 16; i++) {
        const bx = N1(this.t * 0.25 + i * 7.1 + dir) * w.w * 1.2, by = N2(this.t * 0.2 + i * 3.3) * w.w * 1.2;
        const br = 14 + (i % 4) * 7;
        const a = sa * 1.6 * (0.5 + 0.5 * N3(this.t * 0.6 + i));
        const dg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        dg.addColorStop(0, 'rgba(255,248,220,' + Math.max(0, a) + ')'); dg.addColorStop(1, 'rgba(255,248,220,0)');
        ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  },

  /* 光（人や物の上からかける） */
  drawLight(ctx) {
    const L = this.L, S = L.stage, W = L.W, H = L.H;
    const lt = this.light;
    ctx.save();
    // 部屋全体の明るさ（あかりが消えた朝 ↔ あかりがついた発表会）
    ctx.globalCompositeOperation = 'multiply';
    const dim = [138, 146, 182], bright = [255, 250, 240];
    ctx.fillStyle = rgba(mixc(dim, bright, lt));
    ctx.fillRect(-W, -H, W * 3, H * 3);
    ctx.globalCompositeOperation = 'screen';
    // 窓は明るいまま（手前のピアノはのぞく）
    ctx.save();
    ctx.beginPath();
    const ins = (w) => Math.min(30, w.w * 0.2);
    for (const w of L.windows) ctx.rect(w.x + ins(w), w.y, w.w - ins(w) * 2, w.h);
    if (this.pianoRect) { const p = this.pianoRect; ctx.rect(p.x, p.y, p.w, p.h); }
    ctx.clip('evenodd');
    ctx.fillStyle = 'rgba(190,215,250,' + (0.32 * (1 - lt) + 0.03) + ')';
    for (const w of L.windows) ctx.fillRect(w.x + ins(w), w.y, w.w - ins(w) * 2, w.h);
    ctx.restore();
    // 窓からの光の帯（ふちをぼかす）
    const sa = 0.085 * (1 - lt * 0.7);
    for (const w of L.windows) {
      const dir = w.cx < W / 2 ? 1 : -1;
      const fx = w.cx + dir * 220;
      const fy0 = L.floorY + 70, fy1 = L.floorY + 250;
      const N = 9;
      for (let j = 0; j < N; j++) {
        const u0 = j / N, u1 = (j + 1) / N;
        const wgt = Math.pow(Math.sin(((j + 0.5) / N) * Math.PI), 2);
        const g = ctx.createLinearGradient(0, w.y, 0, fy1);
        g.addColorStop(0, 'rgba(255,245,220,0)');
        g.addColorStop(0.25, 'rgba(255,245,220,' + sa * wgt * 0.5 + ')');
        g.addColorStop(0.8, 'rgba(255,245,220,' + sa * wgt + ')');
        g.addColorStop(1, 'rgba(255,245,220,0)');
        ctx.fillStyle = g;
        const tx0 = w.x + w.w * u0, tx1 = w.x + w.w * u1;
        const bx0 = fx - w.w + w.w * 2 * u0, bx1 = fx - w.w + w.w * 2 * u1;
        ctx.beginPath();
        ctx.moveTo(tx0, w.y); ctx.lineTo(tx1, w.y);
        ctx.lineTo(bx1, fy1); ctx.lineTo(bx0, fy1);
        ctx.closePath(); ctx.fill();
      }
    }
    // 舞台のあかり
    if (lt > 0) {
      ctx.globalCompositeOperation = 'lighter';
      const wash = ctx.createRadialGradient(W / 2, S.bottom, 40, W / 2, S.bottom, Math.max(W, H) * 0.7);
      wash.addColorStop(0, 'rgba(255,170,90,' + 0.12 * lt + ')'); wash.addColorStop(1, 'rgba(255,170,90,0)');
      ctx.fillStyle = wash; ctx.fillRect(0, 0, W, H);
      // つやのある床に映る舞台のあかり
      ctx.save();
      ctx.translate(W / 2, L.floorY + 46);
      ctx.scale(1, 0.16);
      const fr = ctx.createRadialGradient(0, 0, 10, 0, 0, S.w * 0.55);
      fr.addColorStop(0, 'rgba(255,200,140,' + 0.14 * lt + ')'); fr.addColorStop(1, 'rgba(255,200,140,0)');
      ctx.fillStyle = fr; ctx.beginPath(); ctx.arc(0, 0, S.w * 0.55, 0, TAU); ctx.fill();
      ctx.restore();
      // 上から差す光の筋
      const sp = this.spot;
      if (sp > 0) {
        [0.22, 0.5, 0.78].forEach((u, i) => {
          const x = S.x0 + S.w * u;
          const g = ctx.createLinearGradient(0, S.top, 0, S.bottom);
          g.addColorStop(0, 'rgba(255,225,170,' + 0.1 * sp + ')'); g.addColorStop(1, 'rgba(255,225,170,0.0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(x - 18, S.top + 50); ctx.lineTo(x + 18, S.top + 50);
          ctx.lineTo(x + S.w * 0.13, S.bottom); ctx.lineTo(x - S.w * 0.13, S.bottom);
          ctx.closePath(); ctx.fill();
        });
      }
      // フィナーレのスポットライト
      if (this.finale) {
        const kidsY = L.kids.reduce((a, k) => a + k.y, 0) / L.kids.length;
        for (let i = 0; i < 2; i++) {
          const x = W / 2 + Math.sin(this.t * 0.45 + i * 2.4) * W * 0.32;
          const y = kidsY - 200;
          const a = clamp(this.finaleT / 2, 0, 1);
          const sx = W * (i ? 0.85 : 0.15);
          const NS = 8;
          for (let j = 0; j < NS; j++) {
            const u0 = j / NS, u1 = (j + 1) / NS;
            const wgt = Math.pow(Math.sin(((j + 0.5) / NS) * Math.PI), 2.5);
            const cg = ctx.createLinearGradient(0, -60, 0, y + 120);
            cg.addColorStop(0, 'rgba(255,240,210,0)');
            cg.addColorStop(0.7, 'rgba(255,240,210,' + 0.045 * a * wgt + ')');
            cg.addColorStop(1, 'rgba(255,240,210,0)');
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.moveTo(sx - 20 + 40 * u0, -60); ctx.lineTo(sx - 20 + 40 * u1, -60);
            ctx.lineTo(x - 190 + 380 * u1, y + 120); ctx.lineTo(x - 190 + 380 * u0, y + 120);
            ctx.closePath(); ctx.fill();
          }
          const pg = ctx.createRadialGradient(x, y + 60, 10, x, y + 60, 240);
          pg.addColorStop(0, 'rgba(255,240,210,' + 0.12 * a + ')'); pg.addColorStop(1, 'rgba(255,240,210,0)');
          ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(x, y + 60, 240, 0, TAU); ctx.fill();
        }
      }
    }
    // ほこりのきらめき
    ctx.globalCompositeOperation = 'lighter';
    for (const m of this.motes) {
      const w = L.windows[m.z < 0.5 ? 0 : 1];
      let x, y, a;
      if (lt < 0.5 || m.z < 0.6) {
        const dir = w.cx < W / 2 ? 1 : -1;
        const u = (m.y + this.t * 0.015) % 1;
        y = lerp(w.y + 20, L.floorY + 200, u);
        x = w.cx + dir * 200 * u + (m.x - 0.5) * w.w * (1 + u) + N1(this.t * 0.2 + m.ph) * 20;
        a = 0.55 * (1 - lt * 0.6) * Math.sin(u * Math.PI);
      } else {
        const u = (m.y + this.t * 0.01) % 1;
        x = S.x0 + S.w * (0.12 + m.x * 0.76) + N2(this.t * 0.2 + m.ph) * 20;
        y = lerp(S.top + 60, S.bottom, u);
        a = 0.5 * this.spot * Math.sin(u * Math.PI);
      }
      const tw = 0.5 + 0.5 * Math.sin(this.t * 2 + m.ph);
      ctx.fillStyle = 'rgba(255,248,225,' + clamp(a * tw, 0, 1) + ')';
      ctx.beginPath(); ctx.arc(x, y, 1.2 + m.z * 1.4, 0, TAU); ctx.fill();
    }
    ctx.restore();
  },

  drawFrontFx(ctx) {
    // 紙ふぶき
    for (const c of this.confetti) {
      const fade = c.landed ? clamp(1 - (c.age - 18) / 4, 0, 1) : 1;
      if (fade <= 0) continue;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      const sy = c.landed ? 0.45 : Math.cos(c.flip);
      ctx.scale(1, sy);
      ctx.fillStyle = Math.cos(c.flip) > 0 || c.landed ? c.col : shade(c.col, -0.25);
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
    for (const g of this.glints) drawGlint(ctx, g.x, g.y, g.s * (1 - g.t / g.life * 0.5), 1 - g.t / g.life);
  },
};

function starPath(g, x, y, s) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? s * 0.45 : s;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath();
}

function catSilhouette(g, x, y, s, col) {
  g.save();
  g.translate(x, y); g.scale(s, s);
  g.fillStyle = col;
  g.beginPath(); g.ellipse(0, -18, 16, 20, 0, 0, TAU); g.fill();
  g.beginPath(); g.arc(-2, -44, 12, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(-12, -50); g.lineTo(-11, -64); g.lineTo(-4, -54); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(8, -52); g.lineTo(9, -66); g.lineTo(1, -55); g.closePath(); g.fill();
  g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(12, -4); g.quadraticCurveTo(34, 0, 30, -24); g.stroke();
  g.restore();
}
