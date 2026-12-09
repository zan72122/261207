'use strict';
// 動かせる家具（上から見た絵）。中心が原点、長さ L は x 方向、奥行き T は y 方向。
const PIECES = (() => {
  const PI2 = Math.PI * 2;
  function lin(ctx, x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(s => g.addColorStop(s[0], s[1]));
    return g;
  }
  const D = {
    // ソファ（リビング・＼）
    sofa(ctx, L, T) {
      const r = T * 0.22, aw = T * 0.3, bk = T * 0.34;
      ctx.fillStyle = '#3f6c71'; U.rr(ctx, -L / 2, -T / 2, L, T, r); ctx.fill();
      ctx.fillStyle = lin(ctx, 0, -T / 2, 0, -T / 2 + bk, [[0, '#355c61'], [1, '#4b7e83']]);
      U.rr(ctx, -L / 2, -T / 2, L, bk, r); ctx.fill();
      for (const sx of [-1, 1]) {
        ctx.fillStyle = lin(ctx, sx * (L / 2 - aw), 0, sx * L / 2, 0, [[0, '#4f8489'], [1, '#3a666b']]);
        U.rr(ctx, sx > 0 ? L / 2 - aw : -L / 2, -T / 2, aw, T, r); ctx.fill();
      }
      const n = 2, cx0 = -L / 2 + aw + 0.004, cw = (L - 2 * aw - 0.008) / n;
      for (let i = 0; i < n; i++) {
        const x = cx0 + i * cw;
        ctx.fillStyle = lin(ctx, x, -T / 2 + bk, x + cw, T / 2, [[0, '#6fa3a7'], [0.5, '#5b9196'], [1, '#4a7c80']]);
        U.rr(ctx, x + 0.003, -T / 2 + bk - 0.006, cw - 0.006, T - bk + 0.002, r * 0.8); ctx.fill();
        ctx.strokeStyle = 'rgba(30,60,62,0.45)'; ctx.lineWidth = 0.0025; ctx.stroke();
      }
      // クッション
      ctx.save(); ctx.translate(-L / 2 + aw + 0.035, -T / 2 + bk + 0.005); ctx.rotate(-0.3);
      ctx.fillStyle = lin(ctx, -0.03, -0.03, 0.03, 0.03, [[0, '#f2c86b'], [1, '#d39a3c']]);
      U.rr(ctx, -0.028, -0.028, 0.056, 0.05, 0.014); ctx.fill();
      ctx.restore();
    },
    // 長ざぶとん（リビング・／）
    cushion(ctx, L, T) {
      const r = T * 0.35;
      ctx.fillStyle = lin(ctx, 0, -T / 2, 0, T / 2, [[0, '#f0c25a'], [0.55, '#e2a93f'], [1, '#c48a2a']]);
      U.rr(ctx, -L / 2, -T / 2, L, T, r); ctx.fill();
      ctx.strokeStyle = 'rgba(140,90,20,0.6)'; ctx.lineWidth = 0.004;
      U.rr(ctx, -L / 2 + 0.006, -T / 2 + 0.006, L - 0.012, T - 0.012, r * 0.8); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const x = -L / 2 + (L * (i + 0.5)) / 4;
        ctx.fillStyle = 'rgba(120,75,15,0.55)'; ctx.beginPath(); ctx.arc(x, 0, 0.006, 0, PI2); ctx.fill();
        const g = ctx.createRadialGradient(x, 0, 0, x, 0, 0.03);
        g.addColorStop(0, 'rgba(120,75,15,0.25)'); g.addColorStop(1, 'rgba(120,75,15,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 0, 0.03, 0, PI2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,250,220,0.25)'; U.rr(ctx, -L / 2 + 0.02, -T / 2 + 0.012, L - 0.04, T * 0.18, 0.01); ctx.fill();
    },
    // くつをはくベンチ（ろうか・＼）
    bench(ctx, L, T) {
      ctx.fillStyle = '#5a3a1e';
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.fillRect(sx * (L / 2 - 0.03) - 0.01, sy * (T / 2 - 0.018) - 0.008, 0.02, 0.016); }
      const n = 3, gap = 0.006, sh = (T - gap * (n - 1)) / n;
      for (let i = 0; i < n; i++) {
        const y = -T / 2 + i * (sh + gap);
        ctx.fillStyle = lin(ctx, 0, y, 0, y + sh, [[0, '#c98c52'], [1, '#a06a38']]);
        U.rr(ctx, -L / 2, y, L, sh, 0.006); ctx.fill();
        ctx.strokeStyle = 'rgba(90,50,20,0.25)'; ctx.lineWidth = 0.002;
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-L / 2 + 0.01, y + sh * (0.3 + k * 0.2)); ctx.bezierCurveTo(-0.05, y + sh * (0.1 + k * 0.3), 0.05, y + sh * (0.7 - k * 0.1), L / 2 - 0.01, y + sh * (0.4 + k * 0.15)); ctx.stroke(); }
      }
    },
    // だんボール（ろうか・／）
    box(ctx, L, T) {
      ctx.fillStyle = lin(ctx, -L / 2, -T / 2, L / 2, T / 2, [[0, '#d2a66c'], [1, '#b78850']]);
      ctx.fillRect(-L / 2, -T / 2, L, T);
      ctx.strokeStyle = 'rgba(110,70,30,0.6)'; ctx.lineWidth = 0.003;
      ctx.strokeRect(-L / 2, -T / 2, L, T);
      ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.lineTo(L / 2, 0); ctx.stroke();
      ctx.fillStyle = 'rgba(235,225,200,0.55)'; ctx.fillRect(-L / 2, -0.012, L, 0.024);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-L / 2, -0.012, L, 0.005);
      ctx.fillStyle = 'rgba(90,55,20,0.2)'; ctx.fillRect(-L / 2, T / 2 - 0.01, L, 0.01);
    },
    // だきまくら（しんしつ・＼）
    pillow(ctx, L, T) {
      const r = T / 2;
      ctx.fillStyle = lin(ctx, 0, -T / 2, 0, T / 2, [[0, '#ffd3df'], [0.5, '#f5aec2'], [1, '#d98aa1']]);
      U.rr(ctx, -L / 2, -T / 2, L, T, r); ctx.fill();
      ctx.save(); U.rr(ctx, -L / 2, -T / 2, L, T, r); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) {
        const x = -L / 2 + (i + 0.5 + (j % 2) * 0.5) * (L / 14), y = -T / 2 + (j + 0.5) * (T / 3);
        ctx.beginPath(); ctx.arc(x, y, 0.0055, 0, PI2); ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; U.rr(ctx, -L / 2 + 0.03, -T / 2 + 0.01, L - 0.06, T * 0.2, 0.012); ctx.fill();
      ctx.strokeStyle = 'rgba(170,90,110,0.4)'; ctx.lineWidth = 0.0025; U.rr(ctx, -L / 2 + 0.004, -T / 2 + 0.004, L - 0.008, T - 0.008, r); ctx.stroke();
    },
    // まるめたふとん（しんしつ・／）
    futon(ctx, L, T) {
      ctx.save(); U.rr(ctx, -L / 2, -T / 2, L, T, T * 0.2); ctx.clip();
      ctx.fillStyle = '#f4f1ea'; ctx.fillRect(-L / 2, -T / 2, L, T);
      ctx.fillStyle = '#6f93c4';
      for (let x = -L / 2; x < L / 2; x += 0.04) ctx.fillRect(x, -T / 2, 0.018, T);
      ctx.fillStyle = lin(ctx, 0, -T / 2, 0, T / 2, [[0, 'rgba(255,255,255,0.35)'], [0.35, 'rgba(255,255,255,0)'], [0.75, 'rgba(0,20,60,0.12)'], [1, 'rgba(0,20,60,0.35)']]);
      ctx.fillRect(-L / 2, -T / 2, L, T);
      ctx.restore();
      for (const sx of [-0.27, 0.27]) {
        ctx.fillStyle = '#c0453b'; ctx.fillRect(sx * L - 0.008, -T / 2 - 0.002, 0.016, T + 0.004);
        ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(sx * L - 0.008, -T / 2, 0.016, T * 0.2);
      }
      ctx.fillStyle = '#e8e2d6'; ctx.beginPath(); ctx.ellipse(L / 2 - 0.006, 0, 0.012, T / 2, 0, 0, PI2); ctx.fill();
      ctx.strokeStyle = 'rgba(111,147,196,0.7)'; ctx.lineWidth = 0.002;
      for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.ellipse(L / 2 - 0.006, 0, 0.012 * k / 4, T / 2 * k / 4, 0, 0, PI2); ctx.stroke(); }
    },
    // キッチンワゴン（キッチン・＼）
    wagon(ctx, L, T) {
      ctx.fillStyle = '#2d2d2d';
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * (L / 2 - 0.015), sy * (T / 2 - 0.004), 0.011, 0, PI2); ctx.fill(); }
      ctx.fillStyle = lin(ctx, 0, -T / 2, 0, T / 2, [[0, '#f7f7f4'], [1, '#d7d8d2']]);
      U.rr(ctx, -L / 2, -T / 2, L, T, 0.012); ctx.fill();
      ctx.strokeStyle = '#a9aca6'; ctx.lineWidth = 0.004; ctx.stroke();
      ctx.fillStyle = '#e9eae5'; U.rr(ctx, -L / 2 + 0.01, -T / 2 + 0.01, L - 0.02, T - 0.02, 0.008); ctx.fill();
      // のっているもの
      const items = [[-0.12, 0, 0.026, '#e8e3d4', '#c9bfa5'], [-0.055, -0.01, 0.02, '#cf3b2f', '#8f2219'], [-0.02, 0.018, 0.018, '#e9a23b', '#b8731c'], [0.05, 0, 0.03, '#9cc7d8', '#6a97a8'], [0.12, -0.005, 0.024, '#f2ede2', '#c9bfa5']];
      for (const it of items) {
        if (Math.abs(it[0]) > L / 2 - 0.03) continue;
        const g = ctx.createRadialGradient(it[0] - it[2] * 0.35, it[1] - it[2] * 0.35, it[2] * 0.1, it[0], it[1], it[2]);
        g.addColorStop(0, it[3]); g.addColorStop(1, it[4]);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(it[0], it[1], it[2], 0, PI2); ctx.fill();
      }
      ctx.strokeStyle = '#555'; ctx.lineWidth = 0.004;
      ctx.beginPath(); ctx.moveTo(L / 2 + 0.004, -T / 2 + 0.012); ctx.lineTo(L / 2 + 0.004, T / 2 - 0.012); ctx.stroke();
    },
    // しろいベンチ（キッチン・／）
    kbench(ctx, L, T) {
      ctx.fillStyle = '#f3f0ea'; U.rr(ctx, -L / 2, -T / 2, L, T, 0.01); ctx.fill();
      ctx.strokeStyle = 'rgba(150,140,120,0.5)'; ctx.lineWidth = 0.003; ctx.stroke();
      ctx.fillStyle = lin(ctx, 0, -T / 2, 0, T / 2, [[0, '#e8c48f'], [1, '#c99a5c']]);
      U.rr(ctx, -L / 2 + 0.012, -T / 2 + 0.012, L - 0.024, T - 0.024, 0.008); ctx.fill();
      // チェックのざぶとん
      ctx.save(); U.rr(ctx, -0.07, -T / 2 + 0.016, 0.14, T - 0.032, 0.012); ctx.clip();
      ctx.fillStyle = '#f6f0e6'; ctx.fillRect(-0.08, -T / 2, 0.16, T);
      ctx.fillStyle = 'rgba(200,60,60,0.55)';
      for (let x = -0.08; x < 0.08; x += 0.024) ctx.fillRect(x, -T / 2, 0.012, T);
      for (let y = -T / 2; y < T / 2; y += 0.024) ctx.fillRect(-0.08, y, 0.16, 0.012);
      ctx.restore();
    },
  };
  // 質感つきの絵をあらかじめ作っておく
  const cache = {};
  const M = 0.03;
  function sprite(kind, L, T, res) {
    const key = kind + '|' + L + '|' + T;
    const c = cache[key];
    if (c && c.res >= res * 0.9) return c;
    const w = Math.ceil((L + 2 * M) * res), h = Math.ceil((T + 2 * M) * res);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    ctx.setTransform(res, 0, 0, res, w / 2, h / 2);
    D[kind](ctx, L, T);
    // 布や木のざらつき
    const img = ctx.getImageData(0, 0, w, h), d = img.data;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] === 0) continue; const n = (Math.random() - 0.5) * 16; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    ctx.putImageData(img, 0, 0);
    // 影（ぼかしは最初の一回だけ）
    const SM = M + 0.035;
    const sw = Math.ceil((L + 2 * SM) * res), shh = Math.ceil((T + 2 * SM) * res);
    const sv = document.createElement('canvas'); sv.width = sw; sv.height = shh;
    const sc = sv.getContext('2d');
    sc.shadowColor = 'rgba(35,18,4,1)'; sc.shadowBlur = 0.016 * res; sc.shadowOffsetX = 20000;
    sc.drawImage(cv, -20000 + (sw - w) / 2, (shh - h) / 2);
    const out = { cv, sv, res, L, T, SM };
    cache[key] = out;
    return out;
  }
  // 描画（影つき）lift: 0..1 持ち上げ量。a: 回転
  function draw(ctx, kind, L, T, lift, res, a = 0) {
    const sp = sprite(kind, L, T, res);
    const s = 1 + lift * 0.06;
    ctx.save();
    ctx.globalAlpha *= 0.5 - lift * 0.12;
    ctx.translate(0.006 + lift * 0.02, 0.01 + lift * 0.03);
    ctx.rotate(a); ctx.scale(s * (1 + lift * 0.08), s * (1 + lift * 0.08));
    ctx.drawImage(sp.sv, -L / 2 - sp.SM, -T / 2 - sp.SM, L + 2 * sp.SM, T + 2 * sp.SM);
    ctx.restore();
    ctx.save();
    ctx.rotate(a); ctx.scale(s, s);
    ctx.drawImage(sp.cv, -L / 2 - M, -T / 2 - M, L + 2 * M, T + 2 * M);
    ctx.restore();
  }
  return { draw, sprite };
})();
