/* 洗濯物の布テクスチャ（手続き生成） */
(function () {
  'use strict';
  const G = window.G;

  function makeTex(tw, th, w, h, draw, noiseOpt) {
    const c = G.makeCanvas(tw, th);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.save();
    ctx.scale(tw / w, th / h);
    draw(ctx, w, h);
    ctx.restore();
    fabricNoise(ctx, tw, th, noiseOpt || {});
    const data = ctx.getImageData(0, 0, tw, th).data;
    const alpha = new Uint8Array(tw * th);
    for (let i = 0; i < tw * th; i++) alpha[i] = data[i * 4 + 3];
    return { canvas: c, tw, th, w, h, alpha };
  }

  // 織り目・パイルの細かな凹凸
  function fabricNoise(ctx, tw, th, o) {
    const img = ctx.getImageData(0, 0, tw, th);
    const d = img.data;
    const r = G.rng(o.seed || 7);
    const weave = o.weave === undefined ? 0.035 : o.weave;
    const grain = o.grain === undefined ? 0.035 : o.grain;
    const pile = o.pile || 0;
    for (let y = 0; y < th; y++) {
      for (let x = 0; x < tw; x++) {
        const i = (y * tw + x) * 4;
        if (d[i + 3] === 0) continue;
        let k = 1 + (((x + (y >> 1)) & 1) ? weave : -weave) * 0.5 + (((y + (x >> 1)) & 1) ? weave : -weave) * 0.5;
        k += (r() - 0.5) * grain * 2;
        if (pile) {
          const n = G.noise3(x * 0.35, y * 0.35, 3.1) * 0.6 + G.noise3(x * 0.9, y * 0.9, 7.7) * 0.4;
          k += n * pile;
        }
        d[i] = G.clamp(d[i] * k, 0, 255);
        d[i + 1] = G.clamp(d[i + 1] * k, 0, 255);
        d[i + 2] = G.clamp(d[i + 2] * k, 0, 255);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function stitch(ctx, path, color, lw, dash) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.setLineDash(dash || [lw * 2.4, lw * 1.6]);
    path();
    ctx.stroke();
    ctx.restore();
  }

  // ---------- Tシャツ ----------
  function teePath(ctx, w, h) {
    const cx = w / 2;
    const nw = w * 0.125, ny = h * 0.02;
    const sx = w * 0.30, sy = h * 0.075;
    const ox = w * 0.49, oy = h * 0.33;
    const ix = w * 0.385, iy = h * 0.405;
    const ax = w * 0.30, ay = h * 0.305;
    const hx = w * 0.33, hy = h * 0.985;
    ctx.beginPath();
    ctx.moveTo(cx - nw, ny);
    ctx.quadraticCurveTo(cx, ny + h * 0.022, cx + nw, ny);
    ctx.lineTo(cx + sx, sy);
    ctx.quadraticCurveTo(cx + w * 0.44, h * 0.13, cx + ox, oy);
    ctx.lineTo(cx + ix, iy);
    ctx.quadraticCurveTo(cx + w * 0.33, h * 0.35, cx + ax, ay);
    ctx.quadraticCurveTo(cx + w * 0.312, h * 0.66, cx + hx, hy);
    ctx.quadraticCurveTo(cx, hy + h * 0.01, cx - hx, hy);
    ctx.quadraticCurveTo(cx - w * 0.312, h * 0.66, cx - ax, ay);
    ctx.quadraticCurveTo(cx - w * 0.33, h * 0.35, cx - ix, iy);
    ctx.lineTo(cx - ox, oy);
    ctx.quadraticCurveTo(cx - w * 0.44, h * 0.13, cx - sx, sy);
    ctx.closePath();
  }

  function teeDetails(ctx, w, h, base, dark) {
    const cx = w / 2;
    const nw = w * 0.125, ny = h * 0.02;
    // 襟ぐりの内側（後ろ身頃の裏）
    ctx.save();
    teePath(ctx, w, h);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(cx - nw - 2, ny - 2);
    ctx.quadraticCurveTo(cx, ny + h * 0.022, cx + nw + 2, ny - 2);
    ctx.lineTo(cx + nw, ny);
    ctx.quadraticCurveTo(cx, ny + h * 0.11, cx - nw, ny);
    ctx.closePath();
    ctx.fillStyle = G.rgb(G.shade(base, 0.72));
    ctx.fill();
    // リブ襟
    ctx.lineCap = 'round';
    ctx.strokeStyle = G.rgb(G.shade(base, 0.9));
    ctx.lineWidth = h * 0.028;
    ctx.beginPath();
    ctx.moveTo(cx - nw - 1, ny + 1);
    ctx.quadraticCurveTo(cx, ny + h * 0.118, cx + nw + 1, ny + 1);
    ctx.stroke();
    ctx.strokeStyle = G.rgb(G.shade(base, 0.8), 0.6);
    ctx.lineWidth = 0.6;
    for (let k = 0; k <= 26; k++) {
      const t = k / 26;
      const x = (1 - t) * (1 - t) * (cx - nw) + 2 * (1 - t) * t * cx + t * t * (cx + nw);
      const y = (1 - t) * (1 - t) * ny + 2 * (1 - t) * t * (ny + h * 0.118) + t * t * ny;
      ctx.beginPath();
      ctx.moveTo(x, y - h * 0.012);
      ctx.lineTo(x, y + h * 0.012);
      ctx.stroke();
    }
    // 袖口・すその縫い目
    const sc = G.rgb(G.shade(base, 0.78), 0.8);
    stitch(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(cx + w * 0.47, h * 0.30); ctx.lineTo(cx + w * 0.37, h * 0.37);
      ctx.moveTo(cx - w * 0.47, h * 0.30); ctx.lineTo(cx - w * 0.37, h * 0.37);
      ctx.moveTo(cx - w * 0.33, h * 0.95); ctx.quadraticCurveTo(cx, h * 0.96, cx + w * 0.33, h * 0.95);
    }, sc, 0.9);
    // 肩の縫い目
    ctx.strokeStyle = G.rgb(G.shade(base, 0.85), 0.7);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx + w * 0.30, h * 0.075); ctx.quadraticCurveTo(cx + w * 0.335, h * 0.2, cx + w * 0.30, h * 0.305);
    ctx.moveTo(cx - w * 0.30, h * 0.075); ctx.quadraticCurveTo(cx - w * 0.335, h * 0.2, cx - w * 0.30, h * 0.305);
    ctx.stroke();
    // 布のゆるいしわ（うっすら）
    ctx.globalAlpha = 0.06;
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      const x = cx + (i - 2) * w * 0.12;
      ctx.moveTo(x, h * 0.45);
      ctx.quadraticCurveTo(x + w * 0.03, h * 0.7, x - w * 0.01, h * 0.95);
      ctx.stroke();
    }
    ctx.restore();
  }

  function strawberry(ctx, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    // 実
    ctx.beginPath();
    ctx.moveTo(0, r * 1.05);
    ctx.bezierCurveTo(-r * 0.9, r * 0.4, -r * 1.05, -r * 0.55, -r * 0.35, -r * 0.7);
    ctx.quadraticCurveTo(0, -r * 0.82, r * 0.35, -r * 0.7);
    ctx.bezierCurveTo(r * 1.05, -r * 0.55, r * 0.9, r * 0.4, 0, r * 1.05);
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.2, r * 0.1, 0, 0, r * 1.2);
    g.addColorStop(0, '#f2484f');
    g.addColorStop(1, '#c41d2c');
    ctx.fillStyle = g;
    ctx.fill();
    // 種
    ctx.fillStyle = '#ffe08a';
    const rr = G.rng(11);
    for (let i = 0; i < 18; i++) {
      const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * r * 0.72;
      const sx = Math.cos(a) * d * 0.85, sy = Math.sin(a) * d * 0.8 + r * 0.1;
      ctx.beginPath();
      ctx.ellipse(sx, sy, r * 0.045, r * 0.07, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // へた
    ctx.fillStyle = '#3f9a3a';
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.62;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.7);
      ctx.quadraticCurveTo(Math.cos(a - 0.3) * r * 0.5, -r * 0.7 + Math.sin(a - 0.3) * r * 0.25 + r * 0.05,
        Math.cos(a) * r * 0.62, -r * 0.62 + Math.sin(a) * r * 0.25 + r * 0.12);
      ctx.quadraticCurveTo(Math.cos(a + 0.3) * r * 0.4, -r * 0.7 + Math.sin(a + 0.3) * r * 0.2 + r * 0.05, 0, -r * 0.7);
      ctx.fill();
    }
    ctx.strokeStyle = '#3a7d33';
    ctx.lineWidth = r * 0.08;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.72);
    ctx.quadraticCurveTo(r * 0.05, -r * 0.95, r * 0.18, -r * 1.02);
    ctx.stroke();
    ctx.restore();
  }

  function kidTee() {
    const base = G.hex('#f6a9bf');
    return makeTex(512, 512, 200, 215, (ctx, w, h) => {
      teePath(ctx, w, h);
      ctx.fillStyle = G.rgb(base);
      ctx.fill();
      ctx.save();
      teePath(ctx, w, h); ctx.clip();
      strawberry(ctx, w / 2, h * 0.56, w * 0.14);
      ctx.restore();
      teeDetails(ctx, w, h, base);
    }, { seed: 3, weave: 0.04, grain: 0.03 });
  }

  function dadTee() {
    const base = G.hex('#a9cbe6');
    return makeTex(512, 512, 262, 292, (ctx, w, h) => {
      teePath(ctx, w, h);
      ctx.fillStyle = G.rgb(base);
      ctx.fill();
      ctx.save();
      teePath(ctx, w, h); ctx.clip();
      // 胸ポケット
      const px = w * 0.585, py = h * 0.19, pw = w * 0.12, ph = h * 0.12;
      ctx.fillStyle = G.rgb(G.shade(base, 0.96));
      ctx.beginPath();
      ctx.moveTo(px, py); ctx.lineTo(px + pw, py); ctx.lineTo(px + pw, py + ph * 0.85);
      ctx.lineTo(px + pw / 2, py + ph); ctx.lineTo(px, py + ph * 0.85); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = G.rgb(G.shade(base, 0.78));
      ctx.lineWidth = 0.8;
      ctx.stroke();
      stitch(ctx, () => {
        ctx.beginPath();
        ctx.moveTo(px + 1.5, py + 3); ctx.lineTo(px + pw - 1.5, py + 3);
      }, G.rgb(G.shade(base, 0.75)), 0.7);
      ctx.restore();
      teeDetails(ctx, w, h, base);
    }, { seed: 5, weave: 0.045, grain: 0.03 });
  }

  // ---------- ワンピース ----------
  function dressPath(ctx, w, h) {
    const cx = w / 2;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.225, h * 0.012);
    ctx.lineTo(cx - w * 0.135, h * 0.012);
    ctx.quadraticCurveTo(cx - w * 0.11, h * 0.15, cx, h * 0.16);
    ctx.quadraticCurveTo(cx + w * 0.11, h * 0.15, cx + w * 0.135, h * 0.012);
    ctx.lineTo(cx + w * 0.225, h * 0.012);
    ctx.quadraticCurveTo(cx + w * 0.205, h * 0.17, cx + w * 0.275, h * 0.215);
    ctx.lineTo(cx + w * 0.255, h * 0.40);
    ctx.quadraticCurveTo(cx + w * 0.37, h * 0.66, cx + w * 0.49, h * 0.955);
    const waves = 7;
    for (let i = 0; i < waves; i++) {
      const x0 = cx + w * 0.49 - (i / waves) * w * 0.98;
      const x1 = cx + w * 0.49 - ((i + 1) / waves) * w * 0.98;
      ctx.quadraticCurveTo((x0 + x1) / 2, h * 0.995, x1, h * 0.955);
    }
    ctx.quadraticCurveTo(cx - w * 0.37, h * 0.66, cx - w * 0.255, h * 0.40);
    ctx.lineTo(cx - w * 0.275, h * 0.215);
    ctx.quadraticCurveTo(cx - w * 0.205, h * 0.17, cx - w * 0.225, h * 0.012);
    ctx.closePath();
  }

  function dress() {
    const base = G.hex('#f7d453');
    return makeTex(512, 512, 212, 262, (ctx, w, h) => {
      const cx = w / 2;
      dressPath(ctx, w, h);
      ctx.fillStyle = G.rgb(base);
      ctx.fill();
      ctx.save();
      dressPath(ctx, w, h); ctx.clip();
      // 水玉
      ctx.fillStyle = '#fffdf3';
      const step = w * 0.11;
      for (let row = 0, y = h * 0.05; y < h; row++, y += step * 0.9) {
        for (let x = (row % 2) * step / 2 - step; x < w + step; x += step) {
          ctx.beginPath(); ctx.arc(x, y, w * 0.022, 0, Math.PI * 2); ctx.fill();
        }
      }
      // 胸元の内側
      ctx.fillStyle = G.rgb(G.shade(base, 0.7));
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.135, h * 0.012);
      ctx.quadraticCurveTo(cx, h * 0.05, cx + w * 0.135, h * 0.012);
      ctx.quadraticCurveTo(cx + w * 0.11, h * 0.15, cx, h * 0.16);
      ctx.quadraticCurveTo(cx - w * 0.11, h * 0.15, cx - w * 0.135, h * 0.012);
      ctx.fill();
      // 白いパイピング
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = h * 0.014;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.135, h * 0.012);
      ctx.quadraticCurveTo(cx - w * 0.11, h * 0.15, cx, h * 0.16);
      ctx.quadraticCurveTo(cx + w * 0.11, h * 0.15, cx + w * 0.135, h * 0.012);
      ctx.stroke();
      // ウエストのリボン
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, h * 0.375, w, h * 0.045);
      ctx.strokeStyle = 'rgba(180,170,150,0.5)';
      ctx.lineWidth = 0.6;
      ctx.strokeRect(-1, h * 0.375, w + 2, h * 0.045);
      ctx.fillStyle = '#fffdf6';
      const bx = cx, by = h * 0.397;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.bezierCurveTo(bx - w * 0.14, by - h * 0.07, bx - w * 0.16, by + h * 0.06, bx, by);
      ctx.bezierCurveTo(bx + w * 0.14, by - h * 0.07, bx + w * 0.16, by + h * 0.06, bx, by);
      ctx.fill();
      ctx.strokeStyle = 'rgba(170,160,140,0.7)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - 3, by + 2); ctx.lineTo(bx - w * 0.06, by + h * 0.12);
      ctx.lineTo(bx - w * 0.03, by + h * 0.115); ctx.lineTo(bx + 1, by + 3);
      ctx.moveTo(bx + 3, by + 2); ctx.lineTo(bx + w * 0.07, by + h * 0.11);
      ctx.lineTo(bx + w * 0.04, by + h * 0.115); ctx.lineTo(bx - 1, by + 3);
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(bx, by, w * 0.022, h * 0.016, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // ギャザー
      ctx.globalAlpha = 0.09;
      ctx.strokeStyle = '#6b4a00';
      ctx.lineWidth = 1.6;
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * w * 0.04, h * 0.43);
        ctx.quadraticCurveTo(cx + i * w * 0.06, h * 0.7, cx + i * w * 0.08, h * 0.97);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      stitch(ctx, () => {
        ctx.beginPath();
        for (let i = 0; i < 7; i++) {
          const x0 = cx + w * 0.47 - (i / 7) * w * 0.94;
          const x1 = cx + w * 0.47 - ((i + 1) / 7) * w * 0.94;
          if (i === 0) ctx.moveTo(x0, h * 0.94);
          ctx.quadraticCurveTo((x0 + x1) / 2, h * 0.975, x1, h * 0.94);
        }
      }, 'rgba(150,110,10,0.55)', 0.8);
      ctx.restore();
    }, { seed: 9, weave: 0.035, grain: 0.03 });
  }

  // ---------- バスタオル ----------
  function towel() {
    return makeTex(512, 512, 285, 338, (ctx, w, h) => {
      const r = w * 0.02;
      ctx.beginPath();
      ctx.moveTo(r, 0); ctx.lineTo(w - r, 0); ctx.quadraticCurveTo(w, 0, w, r);
      ctx.lineTo(w, h - r); ctx.quadraticCurveTo(w, h, w - r, h);
      ctx.lineTo(r, h); ctx.quadraticCurveTo(0, h, 0, h - r);
      ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.closePath();
      ctx.fillStyle = '#f4f0e6';
      ctx.fill();
      ctx.save(); ctx.clip();
      const band = (y, hh, col) => { ctx.fillStyle = col; ctx.fillRect(0, y, w, hh); };
      for (const flip of [false, true]) {
        const Y = (v) => (flip ? h - v * h : v * h);
        const yy = (v0, v1) => (flip ? [h - v1 * h, (v1 - v0) * h] : [v0 * h, (v1 - v0) * h]);
        let a = yy(0.075, 0.105); band(a[0], a[1], '#e7e1d2');
        a = yy(0.135, 0.205); band(a[0], a[1], '#4f86c6');
        a = yy(0.215, 0.232); band(a[0], a[1], '#7cc08a');
        a = yy(0.242, 0.256); band(a[0], a[1], '#4f86c6');
        // ドビー織りの帯の模様
        ctx.strokeStyle = 'rgba(160,150,130,0.35)';
        ctx.lineWidth = 0.6;
        const y0 = Y(0.09);
        ctx.beginPath();
        for (let x = 0; x < w; x += 4) { ctx.moveTo(x, y0 - 3); ctx.lineTo(x + 2, y0 + 3); }
        ctx.stroke();
      }
      // ふち
      ctx.strokeStyle = 'rgba(150,140,120,0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.02); ctx.lineTo(w, h * 0.02);
      ctx.moveTo(0, h * 0.98); ctx.lineTo(w, h * 0.98);
      ctx.moveTo(w * 0.012, 0); ctx.lineTo(w * 0.012, h);
      ctx.moveTo(w * 0.988, 0); ctx.lineTo(w * 0.988, h);
      ctx.stroke();
      ctx.restore();
    }, { seed: 13, weave: 0.02, grain: 0.06, pile: 0.12 });
  }

  // ---------- くつした ----------
  function sockPath(ctx, w, h) {
    ctx.beginPath();
    ctx.moveTo(w * 0.05, 0);
    ctx.lineTo(w * 0.63, 0);
    ctx.lineTo(w * 0.63, h * 0.56);
    ctx.quadraticCurveTo(w * 0.66, h * 0.64, w * 0.82, h * 0.665);
    ctx.quadraticCurveTo(w * 1.0, h * 0.7, w * 0.985, h * 0.835);
    ctx.quadraticCurveTo(w * 0.965, h * 0.985, w * 0.8, h * 0.985);
    ctx.lineTo(w * 0.32, h * 0.985);
    ctx.quadraticCurveTo(w * 0.0, h * 0.985, w * 0.03, h * 0.74);
    ctx.closePath();
  }

  function sock(opt) {
    return makeTex(256, 512, 62, 118, (ctx, w, h) => {
      if (opt.flip) { ctx.translate(w, 0); ctx.scale(-1, 1); }
      sockPath(ctx, w, h);
      ctx.fillStyle = opt.base;
      ctx.fill();
      ctx.save(); sockPath(ctx, w, h); ctx.clip();
      if (opt.stripe) {
        ctx.fillStyle = opt.stripe;
        for (let y = h * 0.2; y < h * 0.6; y += h * 0.1) ctx.fillRect(0, y, w, h * 0.045);
      }
      if (opt.dots) {
        ctx.fillStyle = opt.dots;
        for (let y = h * 0.2; y < h; y += h * 0.09) for (let x = (y * 7) % 10; x < w; x += w * 0.2) {
          ctx.beginPath(); ctx.arc(x, y, w * 0.035, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.fillStyle = opt.accent;
      // かかと
      ctx.beginPath(); ctx.ellipse(w * 0.14, h * 0.86, w * 0.17, h * 0.13, -0.5, 0, Math.PI * 2); ctx.fill();
      // つま先
      ctx.beginPath(); ctx.ellipse(w * 0.96, h * 0.83, w * 0.17, h * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      // はき口のリブ
      ctx.fillStyle = opt.cuff || opt.accent;
      ctx.fillRect(0, 0, w, h * 0.13);
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 0.5;
      for (let x = 2; x < w; x += 2.6) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h * 0.13); ctx.stroke(); }
      ctx.restore();
    }, { seed: opt.seed || 21, weave: 0.05, grain: 0.04 });
  }

  // ---------- ハンカチ ----------
  function hanky(c1, c2, seed) {
    return makeTex(256, 256, 88, 88, (ctx, w, h) => {
      ctx.fillStyle = '#fffaf2';
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = c1;
      const s = w / 9;
      for (let i = 0; i < 9; i += 2) { ctx.fillRect(i * s, 0, s, h); ctx.fillRect(0, i * s, w, s); }
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = c2;
      for (let i = 0; i < 9; i += 2) for (let j = 0; j < 9; j += 2) ctx.fillRect(i * s, j * s, s, s);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c1;
      ctx.lineWidth = w * 0.05;
      ctx.strokeRect(w * 0.025, h * 0.025, w * 0.95, h * 0.95);
      stitch(ctx, () => { ctx.beginPath(); ctx.rect(w * 0.07, h * 0.07, w * 0.86, h * 0.86); }, 'rgba(255,255,255,0.8)', 0.6);
    }, { seed: seed, weave: 0.05, grain: 0.03 });
  }

  // ---------- フェイスタオル ----------
  function faceTowel() {
    return makeTex(256, 256, 82, 112, (ctx, w, h) => {
      ctx.fillStyle = '#bfe3c7';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f7f3e8';
      ctx.fillRect(0, h * 0.12, w, h * 0.05);
      ctx.fillRect(0, h * 0.83, w, h * 0.05);
      ctx.fillStyle = '#e9a7b4';
      ctx.fillRect(0, h * 0.18, w, h * 0.02);
      ctx.fillRect(0, h * 0.8, w, h * 0.02);
    }, { seed: 31, weave: 0.02, grain: 0.05, pile: 0.13 });
  }

  G.Textures = { kidTee, dadTee, dress, towel, sock, hanky, faceTowel };
})();
