/* 押し合い磁石カー — 子ども部屋の床（床板・ラグ・壁・日ざし・おもちゃ箱・ねこ）
 * 真上からわずかに斜め（南西・上）から見下ろす投影：画面 X = x + KX*z, Y = y - KY*z
 */
(function (root) {
  'use strict';
  const S = root.X07Sprites;
  const KX = 0.12, KY = 0.42;

  function rng(seed) {
    let s = seed >>> 0 || 1;
    return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // ------------------------------------------------------------------
  // 背景（床・ラグ・壁）を一度だけ描く
  // ------------------------------------------------------------------
  function buildBackground(lay, dpr) {
    const W = lay.W, H = lay.H, U = lay.U, R = lay.room;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr);
    const g = cv.getContext('2d');
    g.scale(dpr, dpr);
    const rnd = rng(20261209);

    // ---- 床板 ----
    const pw = U * 0.7;
    let y = R.y0 - pw * 0.35;
    let row = 0;
    while (y < H) {
      let x = -rnd() * U * 6;
      while (x < W) {
        const len = U * (4.5 + rnd() * 4.5);
        const hue = 28 + rnd() * 9, sat = 42 + rnd() * 14, lit = 54 + rnd() * 11;
        const gr = g.createLinearGradient(x, 0, x + len, 0);
        gr.addColorStop(0, 'hsl(' + hue + ',' + sat + '%,' + (lit - 2) + '%)');
        gr.addColorStop(0.5, 'hsl(' + (hue + 1.5) + ',' + sat + '%,' + (lit + 2) + '%)');
        gr.addColorStop(1, 'hsl(' + hue + ',' + (sat - 3) + '%,' + (lit - 3) + '%)');
        g.fillStyle = gr;
        g.fillRect(x, y, len, pw);
        g.save();
        g.beginPath(); g.rect(x, y, len, pw); g.clip();
        // 木目（流れる線）
        const nl = Math.round(pw / 2.6);
        for (let i = 0; i < nl; i++) {
          const yy = y + (i + rnd()) * pw / nl;
          const amp = 0.4 + rnd() * 2.2, fr = (0.6 + rnd() * 2) / U, ph = rnd() * 6;
          g.strokeStyle = 'rgba(' + (70 + rnd() * 30 | 0) + ',' + (38 + rnd() * 20 | 0) + ',15,' + (0.04 + rnd() * 0.1) + ')';
          g.lineWidth = 0.4 + rnd() * 1.1;
          g.beginPath();
          for (let xx = x; xx <= x + len + 8; xx += 8) {
            const yv = yy + Math.sin(xx * fr + ph) * amp + Math.sin(xx * fr * 3.1 + ph * 2) * amp * 0.3;
            if (xx === x) g.moveTo(xx, yv); else g.lineTo(xx, yv);
          }
          g.stroke();
        }
        // 板目（山形の模様）をときどき
        if (rnd() < 0.55) {
          const cx = x + len * (0.25 + rnd() * 0.5), cy = y + pw * (0.3 + rnd() * 0.4);
          const n = 4 + (rnd() * 5 | 0);
          for (let k = 0; k < n; k++) {
            const ax = U * (0.6 + k * 0.32 + rnd() * 0.1), ay = pw * (0.08 + k * 0.07);
            g.strokeStyle = 'rgba(95,52,20,' + (0.07 + rnd() * 0.07) + ')';
            g.lineWidth = 0.6 + rnd() * 0.8;
            g.beginPath();
            g.ellipse(cx, cy, ax, ay, (rnd() - 0.5) * 0.04, Math.PI * 0.55, Math.PI * 1.45);
            g.stroke();
          }
        }
        // 小さな節
        if (rnd() < 0.12) {
          const kx = x + len * rnd(), ky = y + pw * (0.3 + rnd() * 0.4);
          const kg = g.createRadialGradient(kx, ky, 0, kx, ky, U * 0.07);
          kg.addColorStop(0, 'rgba(80,40,15,0.55)'); kg.addColorStop(1, 'rgba(80,40,15,0)');
          g.fillStyle = kg; g.beginPath(); g.ellipse(kx, ky, U * 0.09, U * 0.045, 0, 0, Math.PI * 2); g.fill();
        }
        g.restore();
        // 板の端（継ぎ目）
        g.fillStyle = 'rgba(55,30,12,0.55)';
        g.fillRect(x + len - 0.8, y, 1.2, pw);
        g.fillStyle = 'rgba(255,240,210,0.12)';
        g.fillRect(x + len + 0.4, y, 1, pw);
        x += len;
      }
      // 列の継ぎ目
      g.fillStyle = 'rgba(55,30,12,0.5)';
      g.fillRect(0, y + pw - 0.9, W, 1.3);
      g.fillStyle = 'rgba(255,240,210,0.13)';
      g.fillRect(0, y + pw + 0.4, W, 1);
      y += pw; row++;
    }
    // 床の塗装のつや（窓側が少し明るい）
    const sheen = g.createLinearGradient(0, R.y0, W * 0.8, H);
    sheen.addColorStop(0, 'rgba(255,245,225,0.10)'); sheen.addColorStop(0.5, 'rgba(255,245,225,0)'); sheen.addColorStop(1, 'rgba(40,20,5,0.10)');
    g.fillStyle = sheen; g.fillRect(0, 0, W, H);

    // ---- ラグ（編み込みの楕円ラグ）----
    drawRug(g, lay, rnd);

    // ---- 壁ぎわの陰 ----
    const ao = (x0, y0, x1, y1, w) => {
      const gr = g.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, 'rgba(40,22,8,0.32)'); gr.addColorStop(1, 'rgba(40,22,8,0)');
      g.fillStyle = gr; return gr;
    };
    ao(0, R.y0, 0, R.y0 + U * 0.45); g.fillRect(0, R.y0, W, U * 0.45);
    ao(R.x1, 0, R.x1 - U * 0.35, 0); g.fillRect(R.x1 - U * 0.35, R.y0, U * 0.35, H);
    ao(R.x0, 0, R.x0 + U * 0.22, 0); g.fillRect(R.x0, R.y0, U * 0.22, H);
    ao(0, R.y1, 0, R.y1 - U * 0.22); g.fillRect(0, R.y1 - U * 0.22, W, U * 0.22);

    // ---- 奥の壁（上）と幅木 ----
    const wallH = R.y0;
    const bb = Math.min(wallH * 0.55, U * 0.2);
    const wg = g.createLinearGradient(0, 0, 0, wallH - bb);
    wg.addColorStop(0, '#ece0d6'); wg.addColorStop(1, '#f6ece3');
    g.fillStyle = wg; g.fillRect(0, 0, W, wallH - bb);
    // 壁紙のごく淡い縦じま
    g.fillStyle = 'rgba(214,176,176,0.18)';
    for (let x = U * 0.1; x < W; x += U * 0.36) g.fillRect(x, 0, U * 0.12, wallH - bb);
    const bg = g.createLinearGradient(0, wallH - bb, 0, wallH);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.2, '#f4f2ee'); bg.addColorStop(1, '#dcd8d0');
    g.fillStyle = bg; g.fillRect(0, wallH - bb, W, bb);
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, wallH - bb, W, 1);
    g.fillStyle = 'rgba(60,40,20,0.35)'; g.fillRect(0, wallH - 1, W, 1.5);

    // ---- 右の壁（幅木の面）----
    const rw = W - R.x1;
    const rg = g.createLinearGradient(R.x1, 0, W, 0);
    rg.addColorStop(0, '#d2cdc5'); rg.addColorStop(1, '#efece6');
    g.fillStyle = rg; g.fillRect(R.x1, wallH - bb * 0.3, rw, H);
    g.fillStyle = 'rgba(60,40,20,0.35)'; g.fillRect(R.x1 - 0.5, wallH, 1.5, H);
    // ---- 左と下：幅木の上面 ----
    const lg = g.createLinearGradient(0, 0, R.x0, 0);
    lg.addColorStop(0, '#e9e6e0'); lg.addColorStop(1, '#fbfaf7');
    g.fillStyle = lg; g.fillRect(0, wallH, R.x0, H);
    g.fillStyle = 'rgba(60,40,20,0.3)'; g.fillRect(R.x0 - 0.5, wallH, 1.2, H);
    const dg = g.createLinearGradient(0, R.y1, 0, H);
    dg.addColorStop(0, '#fbfaf7'); dg.addColorStop(1, '#e4e0da');
    g.fillStyle = dg; g.fillRect(0, R.y1, W, H - R.y1);
    g.fillStyle = 'rgba(60,40,20,0.3)'; g.fillRect(R.x0, R.y1 - 0.5, W, 1.2);

    // ---- 周辺減光 ----
    const vg = g.createRadialGradient(W * 0.45, H * 0.5, Math.min(W, H) * 0.3, W * 0.5, H * 0.5, Math.hypot(W, H) * 0.62);
    vg.addColorStop(0, 'rgba(30,15,5,0)'); vg.addColorStop(1, 'rgba(30,15,5,0.22)');
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return cv;
  }

  function drawRug(g, lay, rnd) {
    const rug = lay.rug, U = lay.U;
    // 厚みの影
    g.save();
    g.shadowColor = 'rgba(40,20,5,0.45)'; g.shadowBlur = U * 0.12; g.shadowOffsetY = U * 0.03;
    g.fillStyle = '#d8c8b0';
    g.beginPath(); g.ellipse(rug.x, rug.y, rug.rx, rug.ry, 0, 0, Math.PI * 2); g.fill();
    g.restore();
    const pal = ['#efe4d0', '#dba7a2', '#efe4d0', '#b4c6a6', '#e8d3a8', '#dba7a2', '#cbbad6', '#efe4d0', '#e8d3a8', '#b4c6a6'];
    const bw = U * 0.13;
    const nb = Math.floor(Math.min(rug.rx, rug.ry) / bw);
    for (let b = 0; b < nb; b++) {
      const rx = rug.rx - (b + 0.5) * bw, ry = rug.ry - (b + 0.5) * bw;
      if (rx <= bw * 0.3 || ry <= bw * 0.3) break;
      const col = pal[b % pal.length];
      // 帯の地の色（すきまの陰）
      g.strokeStyle = S.shade(col, -0.22);
      g.lineWidth = bw;
      g.beginPath(); g.ellipse(rug.x, rug.y, rx, ry, 0, 0, Math.PI * 2); g.stroke();
      // 三つ編みの粒
      const per = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
      const n = Math.max(8, Math.floor(per / (bw * 0.42)));
      for (let i = 0; i < n; i++) {
        const t = (i + (b % 2) * 0.5) / n * Math.PI * 2;
        const x = rug.x + Math.cos(t) * rx, y = rug.y + Math.sin(t) * ry;
        const ta = Math.atan2(Math.cos(t) * ry, -Math.sin(t) * rx);
        const side = (i % 2 ? 1 : -1);
        g.save();
        g.translate(x, y); g.rotate(ta + side * 0.7);
        const eg = g.createLinearGradient(0, -bw * 0.3, 0, bw * 0.3);
        const v = (rnd() - 0.5) * 0.1;
        eg.addColorStop(0, S.shade(col, 0.12 + v)); eg.addColorStop(0.6, S.shade(col, v)); eg.addColorStop(1, S.shade(col, -0.15 + v));
        g.fillStyle = eg;
        g.beginPath(); g.ellipse(0, 0, bw * 0.44, bw * 0.3, 0, 0, Math.PI * 2); g.fill();
        // 糸の筋
        g.strokeStyle = 'rgba(80,50,40,0.10)'; g.lineWidth = 0.6;
        for (let q = -1; q <= 1; q++) { g.beginPath(); g.moveTo(-bw * 0.36, q * bw * 0.1); g.lineTo(bw * 0.36, q * bw * 0.1); g.stroke(); }
        g.restore();
      }
    }
    // 中心
    g.fillStyle = '#e8d3a8';
    g.beginPath(); g.ellipse(rug.x, rug.y, Math.max(2, rug.rx - nb * bw), Math.max(2, rug.ry - nb * bw), 0, 0, Math.PI * 2); g.fill();
    // 毛羽立ち（細かいノイズ）
    for (let i = 0; i < rug.rx * rug.ry * 0.02; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
      g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(60,30,20,0.10)';
      g.fillRect(rug.x + Math.cos(a) * r * rug.rx, rug.y + Math.sin(a) * r * rug.ry, 1, 1);
    }
  }

  // ------------------------------------------------------------------
  // 日ざし（窓の形の光の島・カーテンのゆれ・雲・ほこり）
  // ------------------------------------------------------------------
  class Light {
    constructor() {
      this.cv = document.createElement('canvas');
      this.g = this.cv.getContext('2d');
      this.q = 0.5;
      this.panes = [];
      this.curtain = [];
      this.intensity = 1;
      this.boost = 0;
      this.dust = [];
    }
    resize(lay) {
      this.lay = lay;
      this.cv.width = Math.max(4, Math.ceil(lay.W * this.q));
      this.cv.height = Math.max(4, Math.ceil(lay.H * this.q));
      const r = rng(77);
      this.dust = [];
      for (let i = 0; i < 70; i++) this.dust.push({ u: r(), v: r(), p: r() * 100, s: 0.5 + r() * 1.3, tw: r() * 6 });
    }
    // 窓の1点 (x, z) を床へ
    proj(x, z) { return [x + this.sx * z, this.lay.room.y0 + this.sy * z]; }
    update(t, cars, extraShadows) {
      const lay = this.lay, U = lay.U, w = lay.win;
      this.sx = 0.34 + 0.1 * Math.sin(t / 127 + 1);
      this.sy = 0.6 + 0.06 * Math.sin(t / 89);
      // 雲（ゆっくり明るさが変わる）
      const cl = 0.5 + 0.5 * Math.sin(t / 23) * Math.sin(t / 37 + 2) + 0.25 * Math.sin(t / 11 + 1);
      const target = 0.78 + 0.22 * Math.min(1, Math.max(0, cl + 0.3));
      this.intensity += (target - this.intensity) * 0.02;
      const z0 = U * 4.4, z1 = U * 8.6, zm = (z0 + z1) / 2, xm = (w.x0 + w.x1) / 2;
      const fb = U * 0.11;
      const rects = [
        [w.x0, xm - fb, z0, zm - fb], [xm + fb, w.x1, z0, zm - fb],
        [w.x0, xm - fb, zm + fb, z1], [xm + fb, w.x1, zm + fb, z1],
      ];
      this.panes = rects.map(([xa, xb, za, zb]) => [this.proj(xa, za), this.proj(xb, za), this.proj(xb, zb), this.proj(xa, zb)]);
      // カーテン（左から少しかかって、ゆれる）
      const ww = w.x1 - w.x0;
      const cur = [];
      const N = 14;
      for (let i = 0; i <= N; i++) {
        const z = lerp(z0 - U * 0.3, z1 + U * 0.3, i / N);
        const xc = w.x0 + ww * (0.16 + 0.05 * Math.sin(t * 0.55 + z / U * 0.45) + 0.025 * Math.sin(t * 1.3 + z / U * 1.1) + 0.03 * Math.sin(t * 0.21));
        cur.push(this.proj(xc, z));
      }
      for (let i = N; i >= 0; i--) {
        const z = lerp(z0 - U * 0.3, z1 + U * 0.3, i / N);
        cur.push(this.proj(w.x0 - ww, z));
      }
      this.curtain = cur;

      // 光の地図（低解像度にしてふちをやわらかく）
      const g = this.g, q = this.q;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, this.cv.width, this.cv.height);
      g.setTransform(q, 0, 0, q, 0, 0);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = 'rgb(255,226,172)';
      for (const p of this.panes) {
        g.beginPath(); g.moveTo(p[0][0], p[0][1]);
        for (let i = 1; i < 4; i++) g.lineTo(p[i][0], p[i][1]);
        g.closePath(); g.fill();
      }
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = 'rgba(0,0,0,0.72)';
      g.beginPath(); g.moveTo(cur[0][0], cur[0][1]);
      for (let i = 1; i < cur.length; i++) g.lineTo(cur[i][0], cur[i][1]);
      g.closePath(); g.fill();
      // 車の影（光をさえぎる）
      g.fillStyle = 'rgba(0,0,0,0.82)';
      for (const c of cars) {
        const hc = (c.T.L > 1.3 ? 0.42 : 0.3) * U + c.z;
        for (let k = 0; k <= 2; k++) {
          const f = k / 2;
          g.save();
          g.translate(c.x + this.sx * hc * f, c.y + this.sy * hc * f);
          g.rotate(c.a);
          S.rr(g, -c.L / 2, -c.W / 2, c.L, c.W, c.W * 0.3);
          g.fill();
          g.restore();
        }
      }
      if (extraShadows) extraShadows(g, this.sx, this.sy);
      g.globalCompositeOperation = 'source-over';
    }
    // 床に光を重ねる
    draw(ctx) {
      const a = (0.42 + this.boost * 0.18) * this.intensity;
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = Math.min(1, 0.85 * this.intensity + this.boost * 0.15);
      ctx.drawImage(this.cv, 0, 0, this.lay.W, this.lay.H);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(this.cv, 0, 0, this.lay.W, this.lay.H);
      ctx.restore();
    }
    inPoly(p, x, y) {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
      }
      return ins;
    }
    sunAt(x, y) {
      let v = 0;
      for (const p of this.panes) if (this.inPoly(p, x, y)) { v = 1; break; }
      if (v && this.inPoly(this.curtain, x, y)) v = 0.28;
      return v * this.intensity;
    }
    // 光の中で舞うほこり
    drawDust(ctx, t) {
      const lay = this.lay;
      if (!this.panes.length) return;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of this.panes) for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const d of this.dust) {
        const u = (d.u + 0.012 * Math.sin(t * 0.13 + d.p) + t * 0.004 * d.s) % 1;
        const v = (d.v + 0.02 * Math.sin(t * 0.09 + d.p * 2) + t * 0.0025) % 1;
        const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * v;
        const sun = this.sunAt(x, y);
        if (sun < 0.05) continue;
        const tw = 0.4 + 0.6 * Math.max(0, Math.sin(t * (0.8 + d.s) + d.tw));
        const a = sun * tw * (0.35 + this.boost * 0.4);
        ctx.fillStyle = 'rgba(255,246,220,' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, y, d.s * lay.U * 0.012 + 0.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  // ------------------------------------------------------------------
  // おもちゃ箱（木の箱。倒れると口が手前を向く）
  // ------------------------------------------------------------------
  function drawBox(ctx, lay, st, drawContent) {
    const U = lay.U, B = lay.box;
    const w = B.w, d = B.d, h = B.h;
    const th = st.theta, ct = Math.cos(th), sn = Math.sin(th);
    const jx = st.jx || 0, jy = st.jy || 0, rot = st.rot || 0;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    // ローカル点 → 画面
    const P = (x, y, z) => {
      const y2 = d + (y - d) * ct + z * sn;
      const z2 = -(y - d) * sn + z * ct;
      // 鉛直軸まわりのゆれ（箱の中心で）
      const lx = x - w / 2, ly = y2 - d / 2;
      const x3 = lx * cr - ly * sr + w / 2, y3 = lx * sr + ly * cr + d / 2;
      const X = B.x0 + x3 + jx, Y = B.y0 + y3 + jy;
      return [X + KX * z2, Y - KY * z2, z2, X, Y];
    };
    const N = (nx, ny, nz) => [nx, ny * ct + nz * sn, -ny * sn + nz * ct];
    const view = [-KX, KY, 1];
    const lightV = [-0.45, -0.55, 0.7];
    const faces = [
      { c: [[0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0]], n: [0, 0, -1], name: 'bottom' },
      { c: [[0, 0, 0], [w, 0, 0], [w, 0, h], [0, 0, h]], n: [0, -1, 0], name: 'north' },
      { c: [[0, d, 0], [w, d, 0], [w, d, h], [0, d, h]], n: [0, 1, 0], name: 'south' },
      { c: [[0, 0, 0], [0, d, 0], [0, d, h], [0, 0, h]], n: [-1, 0, 0], name: 'west' },
      { c: [[w, 0, 0], [w, d, 0], [w, d, h], [w, 0, h]], n: [1, 0, 0], name: 'east' },
    ];
    for (const f of faces) {
      f.p = f.c.map(q => P(q[0], q[1], q[2]));
      const n = N(f.n[0], f.n[1], f.n[2]);
      // 鉛直軸の回転も法線へ
      const nx = n[0] * cr - n[1] * sr, ny = n[0] * sr + n[1] * cr;
      f.nn = [nx, ny, n[2]];
      f.vis = nx * view[0] + ny * view[1] + n[2] * view[2];
      f.lit = nx * lightV[0] + ny * lightV[1] + n[2] * lightV[2];
      let cx = 0, cy = 0, cz = 0;
      for (const q of f.p) { cx += q[3]; cy += q[4]; cz += q[2]; }
      f.depth = (cx * view[0] + cy * view[1] + cz * view[2]) / 4;
    }
    // 床の影
    {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const f of faces) for (const q of f.p) { if (q[2] < U * 0.05) { x0 = Math.min(x0, q[3]); x1 = Math.max(x1, q[3]); y0 = Math.min(y0, q[4]); y1 = Math.max(y1, q[4]); } }
      if (x1 > x0) {
        ctx.save();
        ctx.shadowColor = 'rgba(30,15,5,0.5)'; ctx.shadowBlur = U * 0.25; ctx.shadowOffsetY = U * 0.06; ctx.shadowOffsetX = U * 0.04;
        ctx.fillStyle = 'rgba(30,15,5,0.35)';
        S.rr(ctx, x0 + U * 0.02, y0 + U * 0.02, x1 - x0 - U * 0.04, y1 - y0 - U * 0.04, U * 0.05);
        ctx.fill();
        ctx.restore();
      }
    }
    const wood = (f, inner) => {
      const b = inner ? 0.62 + 0.12 * Math.max(0, -f.lit) : 0.72 + 0.3 * Math.max(0, f.lit);
      const base = [222, 178, 120].map(v => Math.round(Math.min(255, v * b)));
      ctx.save();
      ctx.beginPath(); ctx.moveTo(f.p[0][0], f.p[0][1]);
      for (let i = 1; i < 4; i++) ctx.lineTo(f.p[i][0], f.p[i][1]);
      ctx.closePath();
      ctx.fillStyle = 'rgb(' + base.join(',') + ')';
      ctx.fill();
      ctx.clip();
      // 木目：面の1辺に平行な線
      const ux = f.p[1][0] - f.p[0][0], uy = f.p[1][1] - f.p[0][1];
      const vx = f.p[3][0] - f.p[0][0], vy = f.p[3][1] - f.p[0][1];
      const r = rng(f.name.length * 977 + 13);
      const n = 26;
      for (let i = 0; i < n; i++) {
        const t = (i + r() * 0.8) / n;
        const ox = f.p[0][0] + vx * t, oy = f.p[0][1] + vy * t;
        ctx.strokeStyle = 'rgba(110,62,25,' + (0.05 + r() * 0.1) + ')';
        ctx.lineWidth = 0.5 + r();
        ctx.beginPath();
        for (let k = 0; k <= 10; k++) {
          const s = k / 10, wob = Math.sin(s * 6 + i) * U * 0.01;
          const px = ox + ux * s + vx * wob / (Math.hypot(vx, vy) || 1);
          const py = oy + uy * s + vy * wob / (Math.hypot(vx, vy) || 1);
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      // 板の継ぎ目
      ctx.strokeStyle = 'rgba(80,45,18,0.35)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(f.p[0][0] + vx * 0.5, f.p[0][1] + vy * 0.5); ctx.lineTo(f.p[1][0] + vx * 0.5, f.p[1][1] + vy * 0.5); ctx.stroke();
      if (inner) {
        // 奥の陰
        const gr = ctx.createLinearGradient(f.p[0][0], f.p[0][1], f.p[0][0] + vx, f.p[0][1] + vy);
        gr.addColorStop(0, 'rgba(40,20,5,0.35)'); gr.addColorStop(1, 'rgba(40,20,5,0.05)');
        ctx.fillStyle = gr; ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
      }
      // 取っ手の穴（西と東の面）
      if (!inner && (f.name === 'west' || f.name === 'east')) {
        const cxh = f.p[0][0] + ux * 0.5 + vx * 0.72, cyh = f.p[0][1] + uy * 0.5 + vy * 0.72;
        ctx.fillStyle = 'rgba(40,22,8,0.75)';
        ctx.beginPath();
        ctx.ellipse(cxh, cyh, Math.hypot(ux, uy) * 0.16, Math.max(1, Math.hypot(vx, vy) * 0.07), Math.atan2(uy, ux), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(70,40,15,0.5)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(f.p[0][0], f.p[0][1]);
      for (let i = 1; i < 4; i++) ctx.lineTo(f.p[i][0], f.p[i][1]);
      ctx.closePath(); ctx.stroke();
    };
    const inner = faces.filter(f => f.vis <= 0.001).sort((a, b) => a.depth - b.depth);
    const outer = faces.filter(f => f.vis > 0.001).sort((a, b) => a.depth - b.depth);
    for (const f of inner) wood(f, true);
    if (drawContent) {
      const m = [P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)];
      ctx.save();
      ctx.beginPath(); ctx.moveTo(m[0][0], m[0][1]);
      for (let i = 1; i < 4; i++) ctx.lineTo(m[i][0], m[i][1]);
      ctx.closePath(); ctx.clip();
      drawContent(P);
      // 箱の中は少し暗い
      ctx.fillStyle = 'rgba(40,20,5,' + (0.12 + 0.2 * sn) + ')';
      ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
      ctx.restore();
    }
    for (const f of outer) wood(f, false);
    // 口のふち（板の厚み）
    const rim = [P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)];
    ctx.strokeStyle = 'rgb(236,205,160)'; ctx.lineWidth = U * 0.06; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(rim[0][0], rim[0][1]);
    for (let i = 1; i < 4; i++) ctx.lineTo(rim[i][0], rim[i][1]);
    ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,50,20,0.45)'; ctx.lineWidth = 1; ctx.stroke();
    return P;
  }

  // ------------------------------------------------------------------
  // クッションと、まるくなって眠るねこ
  // ------------------------------------------------------------------
  function drawCushion(ctx, lay) {
    const c = lay.cushion, U = lay.U;
    const r = c.r;
    ctx.save();
    ctx.shadowColor = 'rgba(30,15,5,0.45)'; ctx.shadowBlur = U * 0.22; ctx.shadowOffsetX = U * 0.05; ctx.shadowOffsetY = U * 0.08;
    ctx.fillStyle = '#7f95a8';
    ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    const top = [c.x + KX * U * 0.2, c.y - KY * U * 0.2];
    const gr = ctx.createRadialGradient(top[0] - r * 0.25, top[1] - r * 0.3, r * 0.1, top[0], top[1], r);
    gr.addColorStop(0, '#b6c7d6'); gr.addColorStop(0.7, '#8ea4b8'); gr.addColorStop(1, '#6d8296');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(top[0], top[1], r * 0.98, 0, Math.PI * 2); ctx.fill();
    // パイピング
    ctx.strokeStyle = 'rgba(240,244,248,0.55)'; ctx.lineWidth = U * 0.035;
    ctx.beginPath(); ctx.arc(top[0], top[1], r * 0.95, 0, Math.PI * 2); ctx.stroke();
    // 布の織り目
    const rr = rng(5);
    ctx.save();
    ctx.beginPath(); ctx.arc(top[0], top[1], r * 0.93, 0, Math.PI * 2); ctx.clip();
    for (let i = 0; i < 260; i++) {
      const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * r;
      ctx.fillStyle = rr() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(20,30,50,0.10)';
      ctx.fillRect(top[0] + Math.cos(a) * d, top[1] + Math.sin(a) * d, 1.5, 1.5);
    }
    // ボタンのくぼみ
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * Math.PI * 2 + 0.3;
      const bx = top[0] + Math.cos(a) * r * 0.55, by = top[1] + Math.sin(a) * r * 0.55;
      ctx.strokeStyle = 'rgba(40,55,75,0.18)'; ctx.lineWidth = U * 0.02;
      ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(bx, by); ctx.stroke();
    }
    ctx.restore();
  }

  function drawCat(ctx, lay, cat, t) {
    const c = lay.cushion, U = lay.U;
    const k = c.r * 1.5;
    const cx = c.x + KX * U * 0.2 + c.r * 0.03, cy = c.y - KY * U * 0.2 + c.r * 0.02;
    const br = 1 + 0.028 * Math.sin(t * 2 * Math.PI / 3.4);
    const watch = cat.watch;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.5);
    // 体の影
    ctx.save();
    ctx.shadowColor = 'rgba(30,20,10,0.45)'; ctx.shadowBlur = U * 0.15; ctx.shadowOffsetX = U * 0.04; ctx.shadowOffsetY = U * 0.06;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(0, 0, k * 0.46, k * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // しっぽ（体の外側をぐるりと）
    const tailW = k * 0.1;
    const sw = Math.sin(t * 0.9) * 0.08 + (cat.tail || 0) * Math.sin(t * 9) * 0.15;
    ctx.lineCap = 'round';
    const t0 = Math.PI * 0.2, t1 = Math.PI * (0.78 + sw);
    const tg = ctx.createLinearGradient(k * 0.4, k * 0.3, -k * 0.4, k * 0.2);
    tg.addColorStop(0, '#d99650'); tg.addColorStop(1, '#c27a3a');
    ctx.strokeStyle = tg; ctx.lineWidth = tailW;
    ctx.beginPath(); ctx.ellipse(0, k * 0.02, k * 0.44, k * 0.39, 0, t0, t1); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,72,28,0.55)'; ctx.lineWidth = tailW * 0.55; ctx.lineCap = 'butt';
    for (let i = 0; i < 4; i++) {
      const a = lerp(t0, t1, (i + 0.6) / 4.4);
      ctx.beginPath(); ctx.ellipse(0, k * 0.02, k * 0.44, k * 0.39, 0, a, a + 0.12); ctx.stroke();
    }
    ctx.lineCap = 'round';
    ctx.fillStyle = '#9a5a26';
    ctx.beginPath(); ctx.arc(Math.cos(t1) * k * 0.44, k * 0.02 + Math.sin(t1) * k * 0.39, tailW * 0.5, 0, Math.PI * 2); ctx.fill();
    // 体
    ctx.save();
    ctx.scale(br, br);
    const bg = ctx.createRadialGradient(-k * 0.1, -k * 0.12, k * 0.05, 0, 0, k * 0.45);
    bg.addColorStop(0, '#f2b874'); bg.addColorStop(0.7, '#e39d58'); bg.addColorStop(1, '#c47a3c');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(0, 0, k * 0.43, k * 0.37, 0, 0, Math.PI * 2); ctx.fill();
    // しま模様
    ctx.strokeStyle = 'rgba(150,80,30,0.55)'; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const a = -1.9 + i * 0.42;
      ctx.lineWidth = k * (0.035 + (i % 2) * 0.012);
      ctx.beginPath();
      ctx.arc(k * 0.18, -k * 0.1, k * (0.28 + i * 0.012), a, a + 0.5);
      ctx.stroke();
    }
    // 毛なみ
    const rr = rng(31);
    for (let i = 0; i < 120; i++) {
      const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * 0.4;
      const px = Math.cos(a) * d * k, py = Math.sin(a) * d * k * 0.86;
      ctx.strokeStyle = rr() < 0.5 ? 'rgba(255,230,190,0.25)' : 'rgba(120,60,20,0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a + 1.6) * k * 0.04, py + Math.sin(a + 1.6) * k * 0.04); ctx.stroke();
    }
    // 前あし
    ctx.fillStyle = '#f6dcb6';
    ctx.beginPath(); ctx.ellipse(k * 0.22, k * 0.2, k * 0.08, k * 0.05, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(k * 0.32, k * 0.12, k * 0.075, k * 0.05, 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // 頭（見るときは少し持ち上がる）
    const lift = watch * k * 0.28;
    const hx0 = k * 0.27, hy0 = -k * 0.05;
    const hx = hx0 + KX * lift, hy = hy0 - KY * lift;
    const look = cat.lookAng || 0;
    const ha = lerp(0.9, look + 0.5, watch); // 体の向きに対する頭の向き
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ha);
    const hs = 1 + watch * 0.08;
    ctx.scale(hs, hs);
    if (watch > 0.02) {
      ctx.save();
      ctx.shadowColor = 'rgba(30,20,10,' + (0.4 * watch) + ')'; ctx.shadowBlur = U * 0.12; ctx.shadowOffsetY = lift * 0.5;
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath(); ctx.arc(0, 0, k * 0.17, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // 耳（ぴくっと動く）
    const tw = cat.ear || 0;
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.rotate(s * (0.55 + (s > 0 ? tw * 0.4 : 0)));
      ctx.fillStyle = '#d98d48';
      ctx.beginPath(); ctx.moveTo(-k * 0.05, -k * 0.13); ctx.lineTo(k * 0.0, -k * 0.27); ctx.lineTo(k * 0.07, -k * 0.12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f0b8a8';
      ctx.beginPath(); ctx.moveTo(-k * 0.025, -k * 0.14); ctx.lineTo(k * 0.005, -k * 0.23); ctx.lineTo(k * 0.045, -k * 0.135); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    const hg = ctx.createRadialGradient(-k * 0.04, -k * 0.05, k * 0.02, 0, 0, k * 0.18);
    hg.addColorStop(0, '#f4bd7c'); hg.addColorStop(1, '#d48a48');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.ellipse(0, 0, k * 0.17, k * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    // 額のしま
    ctx.strokeStyle = 'rgba(150,80,30,0.6)'; ctx.lineWidth = k * 0.018;
    for (const s of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(s * k * 0.03, -k * 0.14); ctx.lineTo(s * k * 0.02, -k * 0.07); ctx.stroke(); }
    // 口もと
    ctx.fillStyle = '#f7e0bf';
    ctx.beginPath(); ctx.ellipse(0, k * 0.08, k * 0.08, k * 0.06, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e48a8a';
    ctx.beginPath(); ctx.moveTo(-k * 0.02, k * 0.045); ctx.lineTo(k * 0.02, k * 0.045); ctx.lineTo(0, k * 0.07); ctx.closePath(); ctx.fill();
    // 目
    if (watch > 0.35) {
      for (const s of [-1, 1]) {
        ctx.fillStyle = '#c9b34a';
        ctx.beginPath(); ctx.ellipse(s * k * 0.065, -k * 0.015, k * 0.032, k * 0.026 * Math.min(1, (watch - 0.35) * 3), 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1c1408';
        ctx.beginPath(); ctx.ellipse(s * k * 0.065, -k * 0.015, k * 0.009, k * 0.022 * Math.min(1, (watch - 0.35) * 3), 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath(); ctx.arc(s * k * 0.065 - k * 0.01, -k * 0.025, k * 0.006, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.strokeStyle = 'rgba(70,35,10,0.8)'; ctx.lineWidth = k * 0.012; ctx.lineCap = 'round';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * k * 0.065, -k * 0.03, k * 0.03, 0.3, Math.PI - 0.3); ctx.stroke(); }
    }
    // ひげ
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.8;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(s * k * 0.05, k * 0.08); ctx.lineTo(s * k * 0.2, k * (0.04 + i * 0.04)); ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  root.X07Scene = { buildBackground, Light, drawBox, drawCushion, drawCat, KX, KY, rng };
})(window);
