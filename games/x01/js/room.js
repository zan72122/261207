'use strict';
// 壁ぎわの家具・窓・カーテン
(function (G) {
  const SPR = 4;
  const R = G.room = {};

  function sprite(wcm, hcm, pad, draw) {
    const padL = pad[0], padB = pad[1], padR = pad[2], padT = pad[3];
    const cw = (wcm + padL + padR) * SPR, ch = (hcm + padB + padT) * SPR;
    const c = G.canvas(cw, ch), ctx = c.getContext('2d');
    ctx.setTransform(SPR, 0, 0, -SPR, padL * SPR, (hcm + padT) * SPR);
    draw(ctx);
    return { img: c, ppc: SPR, ox: padL * SPR, oy: (hcm + padT) * SPR };
  }
  function wood(ctx, x, y, w, h, col, vertical, rng) {
    const g = vertical ? ctx.createLinearGradient(x, 0, x + w, 0) : ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, G.rgb(col, 0.92)); g.addColorStop(0.5, G.rgb(col, 1.06)); g.addColorStop(1, G.rgb(col, 0.88));
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = G.rgba(col, 0.25, 0.7);
    ctx.lineWidth = 0.15;
    const n = Math.round((vertical ? w : h) * 1.2);
    for (let i = 0; i < n; i++) {
      const t = (rng ? rng() : Math.random());
      ctx.beginPath();
      if (vertical) { const xx = x + t * w; ctx.moveTo(xx, y); ctx.bezierCurveTo(xx + 0.4, y + h * 0.3, xx - 0.4, y + h * 0.7, xx + 0.2, y + h); }
      else { const yy = y + t * h; ctx.moveTo(x, yy); ctx.bezierCurveTo(x + w * 0.3, yy + 0.3, x + w * 0.7, yy - 0.3, x + w, yy + 0.1); }
      ctx.stroke();
    }
  }

  const D = R.decor = {};

  // 本棚（絵本とおもちゃ）
  D.shelf = function (rng) {
    const w = 84, h = 116;
    const oak = [196, 160, 118];
    const s = sprite(w, h, [4, 4, 4, 4], (ctx) => {
      G.shadowEllipse(ctx, w / 2, 0, w * 0.6, 3, 0.4);
      wood(ctx, 0, 0, w, h, oak, true, rng);
      // 内側の奥（暗い）
      const shelves = [4, 40, 78];
      for (let i = 0; i < 3; i++) {
        const y0 = shelves[i] + 2.4, y1 = (i < 2 ? shelves[i + 1] : h - 3);
        const g = ctx.createLinearGradient(0, y1, 0, y0);
        g.addColorStop(0, 'rgb(96,74,52)'); g.addColorStop(1, 'rgb(150,118,84)');
        ctx.fillStyle = g;
        ctx.fillRect(3, y0, w - 6, y1 - y0);
        // 本
        let x = 4.5;
        while (x < w - 8) {
          const kind = rng();
          if (kind < 0.12 && x < w - 20) {
            // おもちゃ（木のつみき）
            const cols = [[214, 90, 70], [240, 190, 70], [90, 150, 200], [110, 170, 110]];
            for (let k = 0; k < 3; k++) {
              const c = cols[(rng() * 4) | 0];
              const bw = 4.5;
              ctx.fillStyle = G.rgb(c);
              ctx.fillRect(x + k * 1.2, y0 + k * bw, bw, bw);
              ctx.fillStyle = 'rgba(255,255,255,0.2)';
              ctx.fillRect(x + k * 1.2, y0 + k * bw + bw - 0.8, bw, 0.8);
            }
            x += 10;
            continue;
          }
          const bh = (y1 - y0) * (0.62 + rng() * 0.3);
          const bw = 1.6 + rng() * 3.2;
          const cols = [[200, 70, 60], [60, 120, 170], [240, 190, 60], [90, 150, 90], [230, 130, 150], [120, 90, 160], [250, 140, 60], [236, 226, 206]];
          const c = cols[(rng() * cols.length) | 0];
          const lean = rng() < 0.1 ? 0.25 : 0;
          ctx.save();
          ctx.translate(x, y0);
          ctx.rotate(-lean);
          const gg = ctx.createLinearGradient(0, 0, bw, 0);
          gg.addColorStop(0, G.rgb(c, 0.75)); gg.addColorStop(0.4, G.rgb(c, 1.05)); gg.addColorStop(1, G.rgb(c, 0.8));
          ctx.fillStyle = gg;
          ctx.fillRect(0, 0, bw, bh);
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.fillRect(0, bh * 0.82, bw, 0.5);
          ctx.fillRect(0, bh * 0.14, bw, 0.4);
          ctx.restore();
          x += bw + (lean ? 2.5 : 0.15);
        }
        // 棚板
        wood(ctx, 0, shelves[i], w, 2.6, G.mix(oak, [255, 255, 255], 0.08), false, rng);
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fillRect(3, shelves[i] + 2.6, w - 6, 1.2);
      }
      wood(ctx, 0, h - 3, w, 3, oak, false, rng);
      ctx.strokeStyle = 'rgba(60,40,20,0.35)'; ctx.lineWidth = 0.3; ctx.strokeRect(0, 0, w, h);
    });
    return { type: 'shelf', w, h, spr: s, dz: -30 };
  };

  // 観葉植物（ウンベラータ：細い幹に大きなハートの葉）
  D.plant = function (rng) {
    const w = 90, h = 150;
    const pot = sprite(34, 34, [4, 4, 4, 2], (ctx) => {
      G.shadowEllipse(ctx, 17, 0, 22, 3, 0.45);
      // かごのポットカバー
      const g = ctx.createLinearGradient(2, 0, 32, 0);
      g.addColorStop(0, 'rgb(150,120,86)'); g.addColorStop(0.35, 'rgb(214,182,138)'); g.addColorStop(1, 'rgb(130,100,70)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(30, 0); ctx.lineTo(33, 30); ctx.lineTo(1, 30); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = 'rgba(90,64,40,0.45)'; ctx.lineWidth = 0.35;
      for (let y = 1.5; y < 30; y += 2.2) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(34, y + 0.4); ctx.stroke(); }
      for (let x = 2; x < 34; x += 3) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 0.6, 30); ctx.strokeStyle = 'rgba(255,240,210,0.18)'; ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = 'rgb(70,52,38)';
      ctx.beginPath(); ctx.ellipse(17, 30, 15.5, 1.6, 0, 0, Math.PI * 2); ctx.fill();
    });
    // 幹と葉（根元＝ローカル (45, 28)）
    const leaves = sprite(w, h, [10, 0, 10, 10], (ctx) => {
      const bx = w / 2, by = 28;
      const stems = [];
      for (let i = 0; i < 3; i++) {
        const top = 95 + rng() * 40;
        const lean = (i - 1) * 7 + (rng() - 0.5) * 6;
        stems.push({ x0: bx + (i - 1) * 1.5, top, lean });
        ctx.strokeStyle = 'rgb(118,104,84)'; ctx.lineWidth = 1.6 - i * 0.3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(bx + (i - 1) * 1.5, by);
        ctx.quadraticCurveTo(bx + lean * 0.2, by + (top - by) * 0.5, bx + lean, top);
        ctx.stroke();
      }
      const leafList = [];
      for (const st of stems) {
        const n = 4 + ((rng() * 3) | 0);
        for (let j = 0; j < n; j++) {
          const t = 0.45 + (j / n) * 0.55;
          const y = by + (st.top - by) * t;
          const x = bx + st.lean * t * t;
          const side = rng() < 0.5 ? -1 : 1;
          leafList.push({ x, y, side, size: 0.75 + rng() * 0.45, ang: side * (0.5 + rng() * 0.9) + (rng() - 0.5) * 0.3, turn: 0.45 + rng() * 0.55, shade: rng() });
        }
      }
      leafList.sort((p, q) => p.shade - q.shade);
      for (const L of leafList) {
        const len = 24 * L.size, wid = 22 * L.size * L.turn;
        // 葉柄
        const px = L.x + Math.sin(L.ang) * 6, py = L.y + Math.cos(L.ang) * 1.5;
        ctx.strokeStyle = 'rgb(110,140,70)'; ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.moveTo(L.x, L.y); ctx.quadraticCurveTo(L.x + Math.sin(L.ang) * 4, L.y + 3, px, py); ctx.stroke();
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-L.ang * 0.9 + Math.PI); // 先が外・下向き
        const base = G.mix([70, 120, 44], [150, 190, 86], 0.25 + L.shade * 0.6);
        const g = ctx.createLinearGradient(-wid / 2, 0, wid / 2, len);
        g.addColorStop(0, G.rgb(base, 1.18)); g.addColorStop(1, G.rgb(base, 0.78));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, len * 0.1);
        ctx.bezierCurveTo(wid * 0.25, -len * 0.06, wid * 0.62, len * 0.05, wid * 0.55, len * 0.38);
        ctx.bezierCurveTo(wid * 0.5, len * 0.66, wid * 0.18, len * 0.86, 0, len);
        ctx.bezierCurveTo(-wid * 0.18, len * 0.86, -wid * 0.5, len * 0.66, -wid * 0.55, len * 0.38);
        ctx.bezierCurveTo(-wid * 0.62, len * 0.05, -wid * 0.25, -len * 0.06, 0, len * 0.1);
        ctx.fill();
        // 葉脈
        ctx.strokeStyle = G.rgba(base, 0.75, 1.45); ctx.lineWidth = 0.35;
        ctx.beginPath(); ctx.moveTo(0, len * 0.1); ctx.lineTo(0, len * 0.95); ctx.stroke();
        ctx.lineWidth = 0.22;
        for (let k = 1; k <= 4; k++) {
          const yy = len * (0.14 + k * 0.17);
          for (const sd of [-1, 1]) {
            ctx.beginPath(); ctx.moveTo(0, yy); ctx.quadraticCurveTo(sd * wid * 0.22, yy + len * 0.02, sd * wid * 0.42 * (1 - k * 0.12), yy + len * 0.1); ctx.stroke();
          }
        }
        ctx.restore();
      }
    });
    return { type: 'plant', w: 50, h, spr: pot, leaves, dz: -30, sway: 0, swayV: 0 };
  };

  // 子どもの絵（額）
  D.frame = function (rng) {
    const w = 40, h = 30;
    const s = sprite(w, h, [2, 2, 3, 2], (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(1.2, -1.2, w, h);
      wood(ctx, 0, 0, w, h, [178, 140, 98], false, rng);
      ctx.fillStyle = 'rgb(250,248,242)';
      ctx.fillRect(2.4, 2.4, w - 4.8, h - 4.8);
      // クレヨンの絵：太陽・花・家
      const crayon = (pts, col, lw) => {
        ctx.strokeStyle = G.rgba(col, 0.85); ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i] + (rng() - 0.5) * 0.3, pts[i + 1] + (rng() - 0.5) * 0.3);
        ctx.stroke();
      };
      // 太陽
      ctx.fillStyle = 'rgba(250,180,40,0.85)';
      ctx.beginPath(); ctx.arc(w - 9, h - 8, 3.2, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 9; i++) { const a = i * 0.7; crayon([w - 9 + Math.cos(a) * 4.2, h - 8 + Math.sin(a) * 4.2, w - 9 + Math.cos(a) * 6, h - 8 + Math.sin(a) * 6], [240, 140, 30], 0.6); }
      // 地面
      crayon([3.5, 6, 10, 6.5, 18, 5.8, 26, 6.4, w - 3.5, 6], [80, 160, 70], 1.0);
      // 花
      for (const fx of [9, 15]) {
        crayon([fx, 6, fx + 0.3, 13], [70, 150, 60], 0.5);
        ctx.fillStyle = fx === 9 ? 'rgba(236,90,120,0.9)' : 'rgba(150,100,210,0.9)';
        for (let k = 0; k < 5; k++) { const a = k * 1.256; ctx.beginPath(); ctx.arc(fx + 0.3 + Math.cos(a) * 1.4, 14 + Math.sin(a) * 1.4, 1.1, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = 'rgba(250,210,60,1)'; ctx.beginPath(); ctx.arc(fx + 0.3, 14, 0.8, 0, Math.PI * 2); ctx.fill();
      }
      // 家
      crayon([21, 6.2, 21, 13, 30, 13, 30, 6.2], [210, 90, 60], 0.7);
      crayon([20, 13, 25.5, 18, 31, 13], [120, 80, 170], 0.8);
    });
    return { type: 'frame', w, h, spr: s, dz: -1, y: 108 };
  };

  // テレビ台とテレビ
  D.tv = function (rng) {
    const w = 150, h = 100;
    const s = sprite(w, h, [4, 4, 4, 4], (ctx) => {
      G.shadowEllipse(ctx, w / 2, 0, w * 0.55, 3, 0.4);
      // 台
      wood(ctx, 0, 4, w, 34, [120, 88, 62], false, rng);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 4, w, 1.2);
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = 'rgba(40,24,12,0.45)'; ctx.lineWidth = 0.4;
        ctx.strokeRect(3 + i * 48, 7, 45, 28);
        ctx.fillStyle = 'rgba(200,180,150,0.8)'; ctx.fillRect(3 + i * 48 + 18, 30, 9, 1.2);
      }
      ctx.fillStyle = 'rgb(70,50,36)'; ctx.fillRect(4, 0, 4, 4); ctx.fillRect(w - 8, 0, 4, 4);
      // テレビ
      ctx.fillStyle = 'rgb(40,40,44)'; ctx.fillRect(w / 2 - 14, 38, 28, 2);
      ctx.fillRect(w / 2 - 3, 40, 6, 5);
      ctx.fillStyle = 'rgb(22,22,26)';
      G.rrect(ctx, w / 2 - 50, 44, 100, 57, 1); ctx.fill();
      const g = ctx.createLinearGradient(w / 2 - 49, 100, w / 2 + 49, 45);
      g.addColorStop(0, 'rgb(28,30,36)'); g.addColorStop(0.45, 'rgb(46,50,58)'); g.addColorStop(0.5, 'rgb(36,38,46)'); g.addColorStop(1, 'rgb(20,22,26)');
      ctx.fillStyle = g; ctx.fillRect(w / 2 - 49, 45, 98, 55);
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.beginPath(); ctx.moveTo(w / 2 - 49, 100); ctx.lineTo(w / 2 - 10, 100); ctx.lineTo(w / 2 - 40, 45); ctx.lineTo(w / 2 - 49, 45); ctx.closePath(); ctx.fill();
    });
    return { type: 'tv', w, h, spr: s, dz: -25 };
  };

  // ---- 窓とカーテン ----
  class Window {
    constructor(cx, open, rng) {
      this.cx = cx; this.w = 220; this.h = 200;
      this.x0 = cx - this.w / 2; this.x1 = cx + this.w / 2;
      this.railY = 214;
      this.z = G.ZW - 9;
      this.first = !open;
      this.panels = [this.makePanel(-1, open), this.makePanel(1, open)];
      this.blowT = 0;
      this.treeSeed = (rng() * 1000) | 0;
      this.open = open ? 1 : 0;
    }
    makePanel(side, open) {
      const N = 13;
      const outer = side < 0 ? this.x0 - 20 : this.x1 + 20;
      const inner = this.cx + side * 3.5; // 中央に細いすき間（光がもれる）
      const span = Math.abs(inner - outer);
      const maxGap = span / (N - 1) * 1.04;
      const minGap = 3.6;
      const u = [], v = [], s = [], sv = [], lift = [];
      for (let i = 0; i < N; i++) {
        u.push(open ? i * minGap * 1.15 : i * (span / (N - 1)));
        v.push(0); s.push(0); sv.push(0); lift.push(0);
      }
      return { side, outer, N, u, v, s, sv, lift, maxGap, minGap, ph: Math.random() * 10 };
    }
    x(panel, i) { return panel.outer - panel.side * panel.u[i]; }
    blow() {
      this.blowT = 0.9;
      for (const p of this.panels) {
        for (let i = 1; i < p.N; i++) {
          p.v[i] = -(320 + 260 * (i / p.N));
          p.sv[i] += (Math.random() - 0.3) * 60;
        }
      }
    }
    update(dt, t, wind) {
      if (this.blowT > 0) this.blowT -= dt;
      let openAmt = 0;
      for (const p of this.panels) {
        const N = p.N;
        for (let i = 1; i < N; i++) {
          if (this.blowT > 0) p.v[i] -= 900 * dt * (i / N);
          p.v[i] *= Math.exp(-3.2 * dt);
          p.u[i] += p.v[i] * dt;
        }
        // 制約（外側から順に）
        for (let it = 0; it < 2; it++) {
          p.u[0] = 0;
          for (let i = 1; i < N; i++) {
            const d = p.u[i] - p.u[i - 1];
            if (d < p.minGap) { p.u[i] = p.u[i - 1] + p.minGap; if (p.v[i] < 0) p.v[i] *= 0.3; }
            if (d > p.maxGap) { p.u[i] = p.u[i - 1] + p.maxGap; if (p.v[i] > 0) p.v[i] = 0; }
          }
        }
        // すその揺れ（振り子）。そよ風＋外からの風
        const breeze = (Math.sin(t * 0.7 + p.ph) * 0.6 + Math.sin(t * 1.9 + p.ph * 2) * 0.4) * 7 * (this.open < 0.5 ? 1 : 0.45);
        const tl = this.blowT > 0 ? 1 : 0;
        for (let i = 0; i < N; i++) {
          const f = -16 * p.s[i] - 1.4 * p.sv[i] + breeze * (0.3 + i / N) + (wind || 0);
          p.sv[i] += f * dt;
          p.s[i] += p.sv[i] * dt;
          // リングが動くと、すそは遅れてついていく
          p.s[i] -= (-p.side) * (p.v[i] * dt) * 0.55;
          // 開くときはすそが外へふくらむ
          p.lift[i] = G.damp(p.lift[i], tl * (18 + 22 * i / N), tl ? 9 : 2.2, dt);
        }
        const bunched = (N - 1) * p.minGap * 1.15, spread = (N - 1) * p.maxGap;
        openAmt += 1 - G.clamp((p.u[N - 1] - bunched) / (spread - bunched), 0, 1);
      }
      this.open = openAmt / 2;
    }
  }
  R.Window = Window;
})(window.G);
