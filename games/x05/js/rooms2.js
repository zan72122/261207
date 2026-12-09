'use strict';
// ろうか・しんしつ・キッチン
(() => {
  const PI2 = Math.PI * 2;
  const W = K.WALL;
  const { rug, plant, withShadow, lin, rad } = ROOMS;
  const ALL = { N: 1, E: 1, S: 1, W: 1 };
  const parkA = { x: 0.775, y: 0.115, a: 0 }, parkB = { x: 0.225, y: 0.885, a: 0 };

  // ---------- ろうか ----------
  ROOMS.hall = {
    id: 'hall', doors: ALL,
    pieces: [
      { kind: 'bench', type: 'B', L: 0.32, T: 0.1, park: parkA },
      { kind: 'box', type: 'F', L: 0.3, T: 0.1, park: parkB },
    ],
    floor(ctx) { TEX.woodV(ctx, 0, 0, 1, 1, { seed: 23, base: [24, 42, 40], plank: 0.085, len: 0.7 }); },
    static(ctx) {
      rug(ctx, '#7f4b45', 'rgba(230,200,160,0.45)', (c, cx, cy, r) => {
        c.strokeStyle = 'rgba(230,200,160,0.35)'; c.lineWidth = 0.006;
        for (let i = 0; i < 8; i++) { const a = (i / 8) * PI2; c.beginPath(); c.moveTo(cx + Math.cos(a) * 0.05, cy + Math.sin(a) * 0.05); c.lineTo(cx + Math.cos(a) * (r - 0.03), cy + Math.sin(a) * (r - 0.03)); c.stroke(); }
      });
      // くつばこ
      withShadow(ctx, 0.014, 0.007, 0.011, 0.45, () => { ctx.fillStyle = lin(ctx, W, 0, W + 0.1, 0, [[0, '#6e4a2c'], [1, '#8b6040']]); ctx.fillRect(W, 0.06, 0.1, 0.29); });
      ctx.strokeStyle = 'rgba(50,30,15,0.5)'; ctx.lineWidth = 0.003; ctx.strokeRect(W, 0.06, 0.1, 0.29);
      // ようちえんのぼうし
      withShadow(ctx, 0.008, 0.003, 0.006, 0.35, () => { ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(0.098, 0.12, 0.042, 0, PI2); ctx.fill(); });
      ctx.fillStyle = rad(ctx, 0.09, 0.112, 0.004, 0.03, [[0, '#ffe27a'], [1, '#e6b020']]); ctx.beginPath(); ctx.arc(0.098, 0.12, 0.027, 0, PI2); ctx.fill();
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 0.004; ctx.beginPath(); ctx.arc(0.098, 0.12, 0.028, 0, PI2); ctx.stroke();
      // かばん
      withShadow(ctx, 0.008, 0.003, 0.006, 0.35, () => { ctx.fillStyle = '#3f74b5'; U.rr(ctx, 0.06, 0.2, 0.075, 0.06, 0.012); ctx.fill(); });
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; U.rr(ctx, 0.064, 0.204, 0.067, 0.014, 0.006); ctx.fill();
      ctx.strokeStyle = '#2b4f80'; ctx.lineWidth = 0.004; ctx.beginPath(); ctx.arc(0.0975, 0.2, 0.02, Math.PI, 0); ctx.stroke();
      // 花びん
      ctx.fillStyle = '#e8e0d0'; ctx.beginPath(); ctx.arc(0.1, 0.31, 0.018, 0, PI2); ctx.fill();
      for (let i = 0; i < 5; i++) { const a = i * 1.26; ctx.fillStyle = ['#e5566b', '#f39bb0', '#fff1a8'][i % 3]; ctx.beginPath(); ctx.arc(0.1 + Math.cos(a) * 0.014, 0.31 + Math.sin(a) * 0.014, 0.009, 0, PI2); ctx.fill(); }
      // スリッパ
      for (const dx of [0, 0.04]) {
        withShadow(ctx, 0.005, 0.002, 0.004, 0.3, () => { ctx.fillStyle = '#f08fa0'; ctx.beginPath(); ctx.ellipse(0.215 + dx, 0.13, 0.016, 0.036, 0.05, 0, PI2); ctx.fill(); });
        ctx.fillStyle = '#ffd3dc'; ctx.beginPath(); ctx.ellipse(0.215 + dx, 0.112, 0.013, 0.015, 0, 0, PI2); ctx.fill();
      }
      // かさたて
      withShadow(ctx, 0.01, 0.005, 0.008, 0.4, () => { ctx.fillStyle = rad(ctx, 0.915, 0.735, 0.005, 0.032, [[0, '#8a8f94'], [1, '#55595d']]); ctx.beginPath(); ctx.arc(0.915, 0.735, 0.03, 0, PI2); ctx.fill(); });
      ctx.fillStyle = '#2c2f33'; ctx.beginPath(); ctx.arc(0.915, 0.735, 0.022, 0, PI2); ctx.fill();
      for (const [dx, dy, c] of [[-0.008, -0.006, '#d24b6a'], [0.009, 0.004, '#3b78c2'], [-0.002, 0.011, '#f1c232']]) {
        ctx.strokeStyle = c; ctx.lineWidth = 0.006; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0.915 + dx, 0.735 + dy - 0.006, 0.008, 0, Math.PI); ctx.stroke();
      }
      // 金魚ばち（台）
      withShadow(ctx, 0.014, 0.007, 0.011, 0.4, () => { ctx.fillStyle = '#8b6040'; ctx.beginPath(); ctx.arc(0.8, 0.84, 0.085, 0, PI2); ctx.fill(); });
    },
    dyn(ctx, t) {
      // 金魚
      const cx = 0.8, cy = 0.84;
      ctx.fillStyle = rad(ctx, cx - 0.02, cy - 0.02, 0.01, 0.075, [[0, 'rgba(210,240,250,0.95)'], [1, 'rgba(150,200,220,0.9)']]);
      ctx.beginPath(); ctx.arc(cx, cy, 0.068, 0, PI2); ctx.fill();
      ctx.fillStyle = 'rgba(120,170,90,0.6)'; ctx.beginPath(); ctx.ellipse(cx + 0.03, cy + 0.03, 0.015, 0.008, 0.6, 0, PI2); ctx.fill();
      for (let f = 0; f < 2; f++) {
        const a = t * (0.6 + f * 0.25) + f * 2.5, rr = 0.032 + f * 0.008 + Math.sin(t * 0.7 + f) * 0.006;
        const fx = cx + Math.cos(a) * rr, fy = cy + Math.sin(a) * rr;
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(a + Math.PI / 2);
        const wag = Math.sin(t * 9 + f) * 0.35;
        ctx.fillStyle = 'rgba(240,110,40,0.85)';
        ctx.beginPath(); ctx.moveTo(-0.004, 0); ctx.quadraticCurveTo(-0.02, -0.01 + wag * 0.01, -0.026, 0.008 + wag * 0.01); ctx.quadraticCurveTo(-0.016, 0.0, -0.004, 0); ctx.fill();
        ctx.fillStyle = '#ef6b2a'; ctx.beginPath(); ctx.ellipse(0.004, 0, 0.012, 0.0065, 0, 0, PI2); ctx.fill();
        ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0.012, -0.003, 0.0018, 0, PI2); ctx.arc(0.012, 0.003, 0.0018, 0, PI2); ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 0.004; ctx.beginPath(); ctx.arc(cx, cy, 0.068, 3.6, 4.6); ctx.stroke();
      ctx.strokeStyle = 'rgba(80,120,140,0.5)'; ctx.lineWidth = 0.003; ctx.beginPath(); ctx.arc(cx, cy, 0.068, 0, PI2); ctx.stroke();
      // 水面のゆらぎ
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 0.002;
      const rp = (t * 0.4) % 1; ctx.beginPath(); ctx.arc(cx + 0.01, cy - 0.01, 0.01 + rp * 0.04, 0, PI2); ctx.globalAlpha = 1 - rp; ctx.stroke(); ctx.globalAlpha = 1;
      // 天井のあかり
      TEX.glow(ctx, 0.5, 0.5, 0.55, 'rgba(255,220,160,0.35)', 0.45 + 0.04 * Math.sin(t * 0.5));
    },
  };

  // ---------- しんしつ ----------
  ROOMS.bed = {
    id: 'bed', doors: ALL,
    pieces: [
      { kind: 'pillow', type: 'B', L: 0.31, T: 0.095, park: parkA },
      { kind: 'futon', type: 'F', L: 0.3, T: 0.105, park: parkB },
    ],
    floor(ctx) { TEX.woodV(ctx, 0, 0, 1, 1, { seed: 37, base: [36, 40, 70], plank: 0.07, len: 0.6 }); },
    static(ctx) {
      rug(ctx, '#f0d6dc', 'rgba(200,130,150,0.45)', (c, cx, cy) => {
        c.fillStyle = 'rgba(255,255,255,0.4)';
        for (let i = 0; i < 6; i++) { const a = (i / 6) * PI2; c.beginPath(); c.arc(cx + Math.cos(a) * 0.1, cy + Math.sin(a) * 0.1, 0.015, 0, PI2); c.fill(); }
      });
      // ベッド
      const bx = 0.06, by = 0.06, bw = 0.27, bh = 0.35;
      withShadow(ctx, 0.02, 0.009, 0.015, 0.45, () => { ctx.fillStyle = '#b07c4e'; U.rr(ctx, bx, by, bw, bh, 0.012); ctx.fill(); });
      ctx.fillStyle = '#f7f4ee'; U.rr(ctx, bx + 0.012, by + 0.03, bw - 0.024, bh - 0.042, 0.01); ctx.fill();
      ctx.fillStyle = lin(ctx, 0, by + 0.13, 0, by + bh, [[0, '#c9b6e4'], [1, '#a891cc']]);
      U.rr(ctx, bx + 0.008, by + 0.13, bw - 0.016, bh - 0.135, 0.012); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(bx + 0.04 + i * 0.065, by + 0.17 + j * 0.055, 0.008, 0, PI2); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; U.rr(ctx, bx + 0.008, by + 0.13, bw - 0.016, 0.03, 0.01); ctx.fill();
      // まくら
      ctx.fillStyle = rad(ctx, bx + bw / 2 - 0.02, by + 0.06, 0.01, 0.1, [[0, '#ffffff'], [1, '#e2ddd3']]);
      U.rr(ctx, bx + 0.04, by + 0.04, bw - 0.08, 0.075, 0.03); ctx.fill();
      // くまのぬいぐるみ
      const tx = bx + 0.2, ty = by + 0.075;
      ctx.fillStyle = '#a8703f'; ctx.beginPath(); ctx.arc(tx - 0.016, ty - 0.016, 0.01, 0, PI2); ctx.arc(tx + 0.016, ty - 0.016, 0.01, 0, PI2); ctx.fill();
      ctx.fillStyle = rad(ctx, tx - 0.006, ty - 0.006, 0.002, 0.024, [[0, '#c98d55'], [1, '#93602f']]); ctx.beginPath(); ctx.arc(tx, ty, 0.021, 0, PI2); ctx.fill();
      ctx.fillStyle = '#93602f'; ctx.beginPath(); ctx.ellipse(tx, ty + 0.035, 0.022, 0.026, 0, 0, PI2); ctx.fill();
      ctx.fillStyle = '#e6c49b'; ctx.beginPath(); ctx.ellipse(tx, ty + 0.006, 0.009, 0.007, 0, 0, PI2); ctx.fill();
      ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(tx - 0.008, ty - 0.003, 0.0025, 0, PI2); ctx.arc(tx + 0.008, ty - 0.003, 0.0025, 0, PI2); ctx.fill();
      // たんす
      withShadow(ctx, 0.016, 0.008, 0.012, 0.45, () => { ctx.fillStyle = lin(ctx, 0.83, 0, 0.954, 0, [[0, '#e9dcc8'], [1, '#cbb89c']]); ctx.fillRect(0.835, 0.66, 0.119, 0.29); });
      ctx.strokeStyle = 'rgba(120,95,65,0.5)'; ctx.lineWidth = 0.003; ctx.strokeRect(0.835, 0.66, 0.119, 0.29);
      // ランプ（台）
      ctx.fillStyle = '#e8d9b5'; ctx.beginPath(); ctx.arc(0.892, 0.71, 0.03, 0, PI2); ctx.fill();
      // オルゴール（箱）
      ctx.fillStyle = '#c9547a'; U.rr(ctx, 0.858, 0.83, 0.07, 0.07, 0.008); ctx.fill();
      ctx.fillStyle = '#f7d9e3'; ctx.beginPath(); ctx.arc(0.893, 0.865, 0.022, 0, PI2); ctx.fill();
    },
    dyn(ctx, t) {
      // オルゴールの人形（くるくる）
      const a = t * 1.3;
      ctx.save(); ctx.translate(0.893, 0.865); ctx.rotate(a);
      ctx.fillStyle = '#ffffff'; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.01 : 0.016; const aa = (i / 10) * PI2; ctx.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f4c7a1'; ctx.beginPath(); ctx.arc(0, 0, 0.006, 0, PI2); ctx.fill();
      ctx.fillStyle = '#5a3a20'; ctx.beginPath(); ctx.arc(-0.002, 0, 0.004, 0, PI2); ctx.fill();
      ctx.strokeStyle = '#f4c7a1'; ctx.lineWidth = 0.003; ctx.beginPath(); ctx.moveTo(-0.012, 0); ctx.lineTo(0.012, 0); ctx.stroke();
      ctx.restore();
      // ランプのかさと光
      ctx.fillStyle = rad(ctx, 0.888, 0.706, 0.002, 0.026, [[0, '#fffbe8'], [1, '#f1dfae']]); ctx.beginPath(); ctx.arc(0.892, 0.71, 0.024, 0, PI2); ctx.fill();
      TEX.glow(ctx, 0.892, 0.71, 0.3, 'rgba(255,205,140,0.6)', 0.55 + 0.06 * Math.sin(t * 0.8));
      // ふとんの寝息（ゆっくりふくらむ）
      ctx.fillStyle = `rgba(255,255,255,${0.06 + 0.04 * Math.sin(t * 0.9)})`;
      U.rr(ctx, 0.07, 0.2, 0.25, 0.2, 0.02); ctx.fill();
    },
  };

  // ---------- キッチン ----------
  ROOMS.kitchen = {
    id: 'kitchen', doors: ALL,
    pieces: [
      { kind: 'wagon', type: 'B', L: 0.3, T: 0.1, park: parkA },
      { kind: 'kbench', type: 'F', L: 0.31, T: 0.095, park: parkB },
    ],
    floor(ctx) { TEX.tiles(ctx, 0, 0, 1, 1, { seed: 41, size: 0.1, base: [38, 28, 84] }); },
    static(ctx) {
      rug(ctx, '#bcd3e3', 'rgba(70,110,150,0.4)', (c, cx, cy) => {
        c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 0.008;
        for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(cx + i * 0.05, cy - 0.25); c.lineTo(cx + i * 0.05, cy + 0.25); c.stroke(); }
      });
      // L 字のカウンター
      const d = 0.13;
      withShadow(ctx, 0.018, 0.008, 0.013, 0.45, () => {
        ctx.fillStyle = '#ece8e0'; ctx.fillRect(W, W, 0.33, d); ctx.fillRect(W, W, d, 0.33);
      });
      ctx.fillStyle = lin(ctx, W, W, 0.37, 0.37, [[0, '#f4f1ec'], [1, '#d9d3c8']]);
      ctx.fillRect(W, W, 0.33, d); ctx.fillRect(W, W, d, 0.33);
      ctx.strokeStyle = 'rgba(120,110,95,0.45)'; ctx.lineWidth = 0.003;
      ctx.beginPath(); ctx.moveTo(W + 0.33, W); ctx.lineTo(W + 0.33, W + d); ctx.lineTo(W + d, W + d); ctx.lineTo(W + d, W + 0.33); ctx.lineTo(W, W + 0.33); ctx.stroke();
      // コンロ
      ctx.fillStyle = '#2b2b2d'; U.rr(ctx, 0.2, 0.06, 0.16, 0.1, 0.01); ctx.fill();
      for (const x of [0.24, 0.32]) { ctx.strokeStyle = '#555'; ctx.lineWidth = 0.004; ctx.beginPath(); ctx.arc(x, 0.11, 0.026, 0, PI2); ctx.stroke(); ctx.beginPath(); ctx.arc(x, 0.11, 0.014, 0, PI2); ctx.stroke(); }
      // おなべ
      withShadow(ctx, 0.01, 0.004, 0.007, 0.45, () => { ctx.fillStyle = rad(ctx, 0.235, 0.105, 0.005, 0.04, [[0, '#d8dde2'], [1, '#8f979e']]); ctx.beginPath(); ctx.arc(0.24, 0.11, 0.036, 0, PI2); ctx.fill(); });
      ctx.fillStyle = '#c5503d'; ctx.beginPath(); ctx.arc(0.24, 0.11, 0.029, 0, PI2); ctx.fill();
      ctx.fillStyle = '#333'; ctx.fillRect(0.272, 0.105, 0.03, 0.01);
      // シンク
      ctx.fillStyle = lin(ctx, 0.06, 0.2, 0.16, 0.32, [[0, '#c9d0d6'], [1, '#8d969e']]); U.rr(ctx, 0.065, 0.2, 0.09, 0.12, 0.014); ctx.fill();
      ctx.fillStyle = lin(ctx, 0.07, 0.21, 0.15, 0.31, [[0, '#9aa3ab'], [1, '#c4cbd1']]); U.rr(ctx, 0.072, 0.207, 0.076, 0.106, 0.012); ctx.fill();
      ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(0.11, 0.26, 0.007, 0, PI2); ctx.fill();
      ctx.fillStyle = '#b8c0c6'; ctx.fillRect(W + 0.004, 0.255, 0.04, 0.01); ctx.beginPath(); ctx.arc(W + 0.044, 0.26, 0.008, 0, PI2); ctx.fill();
      // まないたとりんご
      ctx.fillStyle = '#e2c28e'; U.rr(ctx, 0.07, 0.07, 0.09, 0.06, 0.008); ctx.fill();
      ctx.fillStyle = rad(ctx, 0.1, 0.095, 0.002, 0.016, [[0, '#ff7a6a'], [1, '#c0261b']]); ctx.beginPath(); ctx.arc(0.104, 0.1, 0.015, 0, PI2); ctx.fill();
      ctx.fillStyle = rad(ctx, 0.13, 0.095, 0.002, 0.014, [[0, '#ffe680'], [1, '#e8b020']]); ctx.beginPath(); ctx.ellipse(0.135, 0.098, 0.016, 0.008, 0.5, 0, PI2); ctx.fill();
      // れいぞうこ
      withShadow(ctx, 0.02, 0.009, 0.015, 0.45, () => { ctx.fillStyle = '#f3f4f2'; ctx.fillRect(0.8, 0.78, 0.154, 0.174); });
      ctx.fillStyle = lin(ctx, 0.8, 0.78, 0.954, 0.954, [[0, '#ffffff'], [1, '#d5d8d4']]); ctx.fillRect(0.806, 0.786, 0.142, 0.162);
      ctx.fillStyle = '#b9bdb8'; ctx.fillRect(0.8, 0.78, 0.154, 0.01);
      // くだもののかご
      ctx.fillStyle = '#c99a5c'; ctx.beginPath(); ctx.ellipse(0.877, 0.87, 0.045, 0.035, 0, 0, PI2); ctx.fill();
      for (const [x, y, c1, c2] of [[0.86, 0.86, '#ff8a5a', '#d4561e'], [0.89, 0.865, '#ff6b5e', '#b8231a'], [0.875, 0.885, '#a6d36a', '#5c9a2c']]) {
        ctx.fillStyle = rad(ctx, x - 0.004, y - 0.004, 0.001, 0.014, [[0, c1], [1, c2]]); ctx.beginPath(); ctx.arc(x, y, 0.013, 0, PI2); ctx.fill();
      }
      // テーブル
      withShadow(ctx, 0.02, 0.009, 0.015, 0.4, () => { ctx.fillStyle = '#c89660'; ctx.beginPath(); ctx.arc(0.71, 0.86, 0.058, 0, PI2); ctx.fill(); });
      ctx.fillStyle = rad(ctx, 0.7, 0.85, 0.01, 0.058, [[0, '#dcae78'], [1, '#b8854f']]); ctx.beginPath(); ctx.arc(0.71, 0.86, 0.055, 0, PI2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0.705, 0.85, 0.02, 0, PI2); ctx.fill();
      ctx.fillStyle = '#e9d3a8'; ctx.beginPath(); ctx.arc(0.705, 0.85, 0.013, 0, PI2); ctx.fill();
    },
    dyn(ctx, t, R) {
      // ゆげ
      for (let i = 0; i < 6; i++) {
        const p = ((t * 0.35 + i / 6) % 1);
        const x = 0.24 + Math.sin(t * 1.1 + i * 2.1) * 0.012 + p * 0.03, y = 0.11 + p * 0.05;
        ctx.fillStyle = `rgba(255,255,255,${0.32 * Math.sin(p * Math.PI)})`;
        ctx.beginPath(); ctx.arc(x, y, 0.012 + p * 0.03, 0, PI2); ctx.fill();
      }
      // じゃぐちのしずく
      const dp = (t * 0.55) % 1;
      if (dp < 0.6) { ctx.fillStyle = 'rgba(200,230,255,0.85)'; ctx.beginPath(); ctx.arc(W + 0.05, 0.26, 0.003 + dp * 0.004, 0, PI2); ctx.fill(); }
      else { const q = (dp - 0.6) / 0.4; ctx.strokeStyle = `rgba(230,245,255,${0.7 * (1 - q)})`; ctx.lineWidth = 0.002; ctx.beginPath(); ctx.ellipse(0.11, 0.26, 0.006 + q * 0.03, 0.006 + q * 0.04, 0, 0, PI2); ctx.stroke(); }
      if (R && R.dripPrev !== undefined && R.dripPrev < 0.6 && dp >= 0.6 && R.audible) SND.drip();
      if (R) R.dripPrev = dp;
      // 窓の光
      TEX.glow(ctx, 0.3, 0.3, 0.5, 'rgba(255,240,210,0.35)', 0.45 + 0.05 * Math.sin(t * 0.4));
    },
  };
})();
