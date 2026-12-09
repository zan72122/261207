'use strict';
// 部屋の定義：静止画（キャッシュ）と、動くもの（毎フレーム）
const ROOMS = (() => {
  const PI2 = Math.PI * 2;
  const W = K.WALL;
  function lin(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function rad(ctx, x, y, r0, r, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function withShadow(ctx, blur, ox, oy, a, fn) { ctx.save(); U.shadow(ctx, blur, ox, oy, `rgba(35,18,4,${a})`); fn(); ctx.restore(); }
  // まるいラグ（家具をおく場所）
  function rug(ctx, color1, color2, pattern) {
    const cx = 0.5, cy = 0.5, r = 0.215;
    withShadow(ctx, 0.006, 0.002, 0.003, 0.25, () => { ctx.fillStyle = color1; ctx.beginPath(); ctx.arc(cx, cy, r, 0, PI2); ctx.fill(); });
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, PI2); ctx.clip();
    ctx.strokeStyle = color2; ctx.lineWidth = 0.01;
    for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(cx, cy, r - k * 0.045, 0, PI2); ctx.stroke(); }
    if (pattern) pattern(ctx, cx, cy, r);
    const r0 = U.rng(99);
    for (let i = 0; i < 900; i++) { ctx.fillStyle = r0() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'; const a = r0() * PI2, d = Math.sqrt(r0()) * r; ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.004, 0.004); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.004; ctx.setLineDash([0.006, 0.006]);
    ctx.beginPath(); ctx.arc(cx, cy, r - 0.008, 0, PI2); ctx.stroke(); ctx.setLineDash([]);
  }
  function plant(ctx, x, y, s, t) {
    // 鉢
    TEX.softShadow(ctx, x + s * 0.12, y + s * 0.18, s * 0.62, s * 0.62, 0.45);
    ctx.fillStyle = rad(ctx, x - s * 0.2, y - s * 0.2, 0, s * 0.55, [[0, '#d98a5a'], [1, '#9c5532']]); ctx.beginPath(); ctx.arc(x, y, s * 0.5, 0, PI2); ctx.fill();
    ctx.fillStyle = '#4a3220'; ctx.beginPath(); ctx.arc(x, y, s * 0.42, 0, PI2); ctx.fill();
    // 葉（ゆれる）
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI2 + 0.3 + Math.sin(t * 0.9 + i) * 0.05;
      const L = s * (0.9 + (i % 3) * 0.18);
      const sw = Math.sin(t * 1.3 + i * 1.7) * 0.04 + U.noise1(t * 0.5, i) * 0.03;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + sw);
      ctx.fillStyle = lin(ctx, 0, 0, L, 0, [[0, '#2f6b33'], [0.6, '#4f9a47'], [1, '#6fb85e']]);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.5, -L * 0.28, L, 0); ctx.quadraticCurveTo(L * 0.5, L * 0.28, 0, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(220,255,200,0.35)'; ctx.lineWidth = 0.002; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L * 0.95, 0); ctx.stroke();
      ctx.restore();
    }
  }
  function windowGlass(ctx, side, a, b) {
    // 外壁の窓（壁の中のガラス）
    const horiz = side === 'N' || side === 'S';
    const x = horiz ? a : side === 'W' ? 0 : 1 - W, y = horiz ? (side === 'N' ? 0 : 1 - W) : a;
    const w = horiz ? b - a : W, h = horiz ? W : b - a;
    ctx.fillStyle = '#9a7a5a'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [[0, '#cfe8f5'], [0.5, '#a9d3ea'], [1, '#e6f4fb']]);
    if (horiz) ctx.fillRect(x + 0.006, y + h * 0.3, w - 0.012, h * 0.4); else ctx.fillRect(x + w * 0.3, y + 0.006, w * 0.4, h - 0.012);
    ctx.fillStyle = '#9a7a5a'; if (horiz) ctx.fillRect(x + w / 2 - 0.003, y, 0.006, h); else ctx.fillRect(x, y + h / 2 - 0.003, w, 0.006);
  }
  // ---------- リビング ----------
  const living = {
    id: 'living', doors: { E: 1, S: 1 },
    pieces: [
      { kind: 'sofa', type: 'B', L: 0.33, T: 0.11, park: { x: 0.775, y: 0.115, a: 0 } },
      { kind: 'cushion', type: 'F', L: 0.31, T: 0.1, park: { x: 0.225, y: 0.885, a: 0 } },
    ],
    home: { x: 0.205, y: 0.5 }, toybox: { x: 0.5, y: 0.118 },
    floor(ctx) { TEX.wood(ctx, 0, 0, 1, 1, { seed: 11, base: [30, 48, 58], plank: 0.072, len: 0.55 }); },
    static(ctx) {
      rug(ctx, '#c9d6c0', 'rgba(110,140,110,0.5)');
      windowGlass(ctx, 'N', 0.08, 0.34); windowGlass(ctx, 'N', 0.64, 0.92); windowGlass(ctx, 'W', 0.08, 0.3);
      // テレビ台
      withShadow(ctx, 0.012, 0.006, 0.01, 0.4, () => { ctx.fillStyle = lin(ctx, 0.9, 0, 0.955, 0, [[0, '#7a5434'], [1, '#5e3e24']]); ctx.fillRect(0.885, 0.67, 0.07, 0.27); });
      ctx.fillStyle = '#1d1f22'; ctx.fillRect(0.915, 0.69, 0.022, 0.23);
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0.915, 0.69, 0.005, 0.23);
      // 本だな（左上）
      withShadow(ctx, 0.012, 0.006, 0.01, 0.4, () => { ctx.fillStyle = '#8a6342'; ctx.fillRect(W, 0.62, 0.075, 0.28); });
      const bc = ['#c0453b', '#3d6fa8', '#e3b341', '#5f9e57', '#8c5aa8', '#e07b39', '#2f8f8a'];
      for (let i = 0; i < 12; i++) { ctx.fillStyle = bc[i % bc.length]; ctx.fillRect(W + 0.008, 0.63 + i * 0.0215, 0.055 - (i % 3) * 0.008, 0.017); }
      // ゆかの光（窓のあたり）
      // おもちゃ箱
      const tb = living.toybox;
      withShadow(ctx, 0.016, 0.007, 0.012, 0.45, () => { ctx.fillStyle = lin(ctx, tb.x - 0.11, 0, tb.x + 0.11, 0, [[0, '#d9a463'], [1, '#b98245']]); ctx.fillRect(tb.x - 0.105, tb.y - 0.07, 0.21, 0.13); });
      ctx.fillStyle = '#6b4424'; ctx.fillRect(tb.x - 0.09, tb.y - 0.055, 0.18, 0.1);
      ctx.strokeStyle = 'rgba(90,55,25,0.5)'; ctx.lineWidth = 0.003; ctx.strokeRect(tb.x - 0.105, tb.y - 0.07, 0.21, 0.13);
      // ねこの座ぶとん
      withShadow(ctx, 0.01, 0.004, 0.008, 0.3, () => { ctx.fillStyle = rad(ctx, 0.1, 0.5, 0.01, 0.085, [[0, '#d3c2e0'], [1, '#a995bd']]); ctx.beginPath(); ctx.ellipse(0.105, 0.5, 0.075, 0.09, 0, 0, PI2); ctx.fill(); });
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 0.003; ctx.beginPath(); ctx.ellipse(0.105, 0.5, 0.062, 0.076, 0, 0, PI2); ctx.stroke();
      // ゆかのスタンド
      withShadow(ctx, 0.01, 0.005, 0.009, 0.35, () => { ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.arc(0.72, 0.9, 0.04, 0, PI2); ctx.fill(); });
      ctx.fillStyle = rad(ctx, 0.72, 0.9, 0, 0.035, [[0, '#fff6d8'], [1, '#e8d9b5']]); ctx.beginPath(); ctx.arc(0.72, 0.9, 0.033, 0, PI2); ctx.fill();
    },
    dyn(ctx, t, R) {
      // 窓からの光（ゆっくり動く）
      const sh = Math.sin(t * 0.05) * 0.03;
      ctx.save(); ctx.globalCompositeOperation = 'soft-light';
      for (const [a, b] of [[0.08, 0.34], [0.64, 0.92]]) {
        ctx.fillStyle = lin(ctx, 0, W, 0, 0.62, [[0, 'rgba(255,240,200,0.95)'], [1, 'rgba(255,240,200,0)']]);
        ctx.beginPath(); ctx.moveTo(a, W); ctx.lineTo(b, W); ctx.lineTo(b + 0.12 + sh, 0.6); ctx.lineTo(a + 0.12 + sh, 0.6); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.11 + 0.03 * Math.sin(t * 0.3);
      for (const [a, b] of [[0.08, 0.34], [0.64, 0.92]]) {
        ctx.fillStyle = lin(ctx, 0, W, 0, 0.6, [[0, 'rgba(255,225,170,1)'], [1, 'rgba(255,225,170,0)']]);
        ctx.beginPath(); ctx.moveTo(a, W); ctx.lineTo(b, W); ctx.lineTo(b + 0.12 + sh, 0.6); ctx.lineTo(a + 0.12 + sh, 0.6); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      plant(ctx, 0.12, 0.14, 0.06, t);
      // スタンドの光
      TEX.glow(ctx, 0.72, 0.9, 0.16, 'rgba(255,214,150,0.5)', 0.5 + 0.05 * Math.sin(t * 0.7));
      drawToys(ctx, t, R);
      drawCat(ctx, t, R);
    },
  };
  function drawToys(ctx, t, R) {
    const tb = living.toybox;
    const j = R.toyJiggle || 0;
    const jj = (k) => Math.sin(t * 40 + k * 2) * 0.006 * j;
    ctx.save(); ctx.beginPath(); ctx.rect(tb.x - 0.09, tb.y - 0.055, 0.18, 0.1); ctx.clip();
    // つみき
    const blocks = [[-0.06, -0.025, '#d9443a', 0.2], [-0.03, 0.02, '#3c74b8', -0.3], [0.055, 0.025, '#e8b83c', 0.5], [0.02, -0.03, '#5aa35a', 0.1]];
    blocks.forEach((b, k) => {
      ctx.save(); ctx.translate(tb.x + b[0] + jj(k), tb.y + b[1] + jj(k + 5)); ctx.rotate(b[3] + jj(k) * 5);
      ctx.fillStyle = b[2]; U.rr(ctx, -0.017, -0.017, 0.034, 0.034, 0.004); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-0.017, -0.017, 0.034, 0.008);
      ctx.restore();
    });
    // くまの頭
    const bx = tb.x + 0.045 + jj(9), by = tb.y - 0.02 + jj(3) - (R.bearPop || 0) * 0.03;
    ctx.fillStyle = '#a8703f';
    ctx.beginPath(); ctx.arc(bx - 0.018, by - 0.016, 0.011, 0, PI2); ctx.arc(bx + 0.018, by - 0.016, 0.011, 0, PI2); ctx.fill();
    ctx.fillStyle = rad(ctx, bx - 0.008, by - 0.008, 0.002, 0.027, [[0, '#c98d55'], [1, '#93602f']]);
    ctx.beginPath(); ctx.arc(bx, by, 0.024, 0, PI2); ctx.fill();
    ctx.fillStyle = '#e6c49b'; ctx.beginPath(); ctx.ellipse(bx, by + 0.007, 0.011, 0.008, 0, 0, PI2); ctx.fill();
    ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(bx - 0.009, by - 0.004, 0.0028, 0, PI2); ctx.arc(bx + 0.009, by - 0.004, 0.0028, 0, PI2); ctx.arc(bx, by + 0.004, 0.003, 0, PI2); ctx.fill();
    ctx.restore();
    // 箱のふちの立体感
    ctx.fillStyle = 'rgba(255,235,200,0.35)'; ctx.fillRect(tb.x - 0.105, tb.y - 0.07, 0.21, 0.012);
  }
  // ねこ（上から見て丸くなっている茶トラ）
  function drawCat(ctx, t, R) {
    const cx = 0.098, cy = 0.5;
    const br = 1 + Math.sin(t * 1.6) * 0.025;
    const paw = R.paw || 0;
    const awake = R.catAwake || 0;
    ctx.save(); ctx.translate(cx, cy);
    TEX.softShadow(ctx, 0.006, 0.008, 0.07, 0.075, 0.35);
    // しっぽ
    const tw = Math.sin(t * 0.8) * 0.25 + U.noise1(t * 0.6, 4) * 0.3;
    ctx.strokeStyle = '#d98b3e'; ctx.lineWidth = 0.016; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.02, 0.05); ctx.quadraticCurveTo(0.02, 0.085, 0.05 + tw * 0.01, 0.06 + tw * 0.02); ctx.stroke();
    ctx.strokeStyle = '#b96a28'; ctx.lineWidth = 0.004; ctx.setLineDash([0.008, 0.01]); ctx.stroke(); ctx.setLineDash([]);
    // からだ
    ctx.save(); ctx.scale(br, br);
    ctx.fillStyle = rad(ctx, -0.015, -0.015, 0.005, 0.07, [[0, '#f2b066'], [0.7, '#df9145'], [1, '#c57530']]);
    ctx.beginPath(); ctx.ellipse(-0.005, 0.008, 0.055, 0.062, -0.2, 0, PI2); ctx.fill();
    ctx.strokeStyle = 'rgba(170,90,30,0.55)'; ctx.lineWidth = 0.006;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-0.005, 0.008, 0.02 + i * 0.011, -1.9 + i * 0.1, -0.6 - i * 0.1); ctx.stroke(); }
    ctx.restore();
    // 前あし（ボールをおす）
    const px = 0.04 + paw * 0.05, py = 0.0;
    ctx.fillStyle = '#e9a356'; ctx.beginPath(); ctx.ellipse(px - 0.012, py + 0.012, 0.03 + paw * 0.025, 0.011, 0, 0, PI2); ctx.fill();
    ctx.fillStyle = '#f7e6cf'; ctx.beginPath(); ctx.arc(px + 0.015 + paw * 0.025, py + 0.012, 0.011, 0, PI2); ctx.fill();
    // あたま
    const hx = 0.03, hy = -0.035 + Math.sin(t * 1.6) * 0.001;
    const tilt = Math.sin(t * 0.37) * 0.1 + awake * 0.25;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
    ctx.fillStyle = '#e69a4c';
    ctx.beginPath(); ctx.moveTo(-0.03, -0.012); ctx.lineTo(-0.024, -0.045); ctx.lineTo(-0.006, -0.024); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.03, -0.012); ctx.lineTo(0.026, -0.045); ctx.lineTo(0.006, -0.024); ctx.fill();
    ctx.fillStyle = '#f4b9a5';
    ctx.beginPath(); ctx.moveTo(-0.024, -0.017); ctx.lineTo(-0.022, -0.036); ctx.lineTo(-0.011, -0.024); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.024, -0.017); ctx.lineTo(0.023, -0.036); ctx.lineTo(0.011, -0.024); ctx.fill();
    ctx.fillStyle = rad(ctx, -0.008, -0.01, 0.003, 0.036, [[0, '#f5b56c'], [1, '#d4843a']]);
    ctx.beginPath(); ctx.ellipse(0, 0, 0.032, 0.029, 0, 0, PI2); ctx.fill();
    ctx.strokeStyle = 'rgba(160,80,25,0.6)'; ctx.lineWidth = 0.004;
    for (const dx of [-0.008, 0, 0.008]) { ctx.beginPath(); ctx.moveTo(dx, -0.027); ctx.lineTo(dx * 0.8, -0.015); ctx.stroke(); }
    ctx.fillStyle = '#f7e6cf'; ctx.beginPath(); ctx.ellipse(0, 0.012, 0.016, 0.011, 0, 0, PI2); ctx.fill();
    // 目（ねむっている → ひらく）
    ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 0.003; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) {
      if (awake > 0.5) { ctx.fillStyle = '#3a2410'; ctx.beginPath(); ctx.ellipse(sx * 0.012, -0.003, 0.004, 0.005, 0, 0, PI2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx * 0.012 - 0.001, -0.005, 0.0013, 0, PI2); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(sx * 0.012, -0.006, 0.006, 0.3, Math.PI - 0.3); ctx.stroke(); }
    }
    ctx.fillStyle = '#d0706a'; ctx.beginPath(); ctx.moveTo(-0.004, 0.006); ctx.lineTo(0.004, 0.006); ctx.lineTo(0, 0.011); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.0012;
    for (const sx of [-1, 1]) for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 0.012, 0.01); ctx.lineTo(sx * 0.045, 0.01 + k * 0.006); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
  }
  return { living, rug, plant, withShadow, lin, rad, windowGlass };
})();
