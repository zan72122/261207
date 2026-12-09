/* 押し合い磁石カー — 車の絵（真上から見たおもちゃの車）
 * 車ごとに「本体」「日なたで明るい本体」「影」の3枚を前もって描いておく。
 * 車の前は +x 方向。文字・数字・記号は一切描かない。
 */
(function (root) {
  'use strict';

  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function shade(hex, amt) { // amt: -1..1
    const c = hexToRgb(hex);
    const f = amt < 0 ? (v) => v * (1 + amt) : (v) => v + (255 - v) * amt;
    return 'rgb(' + c.map(v => Math.round(Math.max(0, Math.min(255, f(v))))).join(',') + ')';
  }
  function rgba(hex, a) { const c = hexToRgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

  function rr(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }
  // 車体の外形：前（+x）が少し細く、角の丸みを前後で変える
  function bodyPath(g, L, W, rf, rb, taper) {
    const x0 = -L / 2, x1 = L / 2, hw = W / 2, hf = hw * (taper || 1);
    g.beginPath();
    g.moveTo(x0 + rb, -hw);
    g.lineTo(x1 - rf * 1.3, -hf);
    g.bezierCurveTo(x1 - rf * 0.2, -hf, x1, -hf + rf * 0.25, x1, -hf + rf);
    g.lineTo(x1, hf - rf);
    g.bezierCurveTo(x1, hf - rf * 0.25, x1 - rf * 0.2, hf, x1 - rf * 1.3, hf);
    g.lineTo(x0 + rb, hw);
    g.quadraticCurveTo(x0, hw, x0, hw - rb);
    g.lineTo(x0, -hw + rb);
    g.quadraticCurveTo(x0, -hw, x0 + rb, -hw);
    g.closePath();
  }
  function trap(g, xa, wa, xb, wb) { // x=xa で幅wa、x=xb で幅wb の台形
    g.beginPath();
    g.moveTo(xa, -wa / 2); g.lineTo(xb, -wb / 2); g.lineTo(xb, wb / 2); g.lineTo(xa, wa / 2); g.closePath();
  }
  // 丸く盛り上がった塗装（横方向のグラデーション）
  function paintFill(g, col, W, k) {
    const gr = g.createLinearGradient(0, -W / 2, 0, W / 2);
    k = k || 1;
    gr.addColorStop(0, shade(col, -0.32 * k));
    gr.addColorStop(0.18, shade(col, -0.04 * k));
    gr.addColorStop(0.42, shade(col, 0.16 * k));
    gr.addColorStop(0.6, shade(col, 0.06 * k));
    gr.addColorStop(0.86, shade(col, -0.12 * k));
    gr.addColorStop(1, shade(col, -0.38 * k));
    return gr;
  }
  function glass(g, x0, x1, W) {
    const gr = g.createLinearGradient(x0, -W / 2, x1, W / 2);
    gr.addColorStop(0, '#2b3a4a'); gr.addColorStop(0.5, '#3f5468'); gr.addColorStop(1, '#1b2632');
    return gr;
  }
  function glint(g, x0, y0, x1, y1, w, a) {
    g.save();
    g.strokeStyle = 'rgba(255,255,255,' + a + ')';
    g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.restore();
  }
  function headlights(g, x, W, u, col) {
    for (const s of [-1, 1]) {
      const gr = g.createRadialGradient(x, s * W * 0.3, 0, x, s * W * 0.3, u * 0.07);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, col || '#fff3cf'); gr.addColorStop(1, 'rgba(200,190,160,0.9)');
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(x, s * W * 0.3, u * 0.035, u * 0.065, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = u * 0.006; g.stroke();
    }
  }
  function taillights(g, x, W, u) {
    for (const s of [-1, 1]) {
      g.fillStyle = '#c3262b';
      rr(g, x - u * 0.012, s * W * 0.3 - u * 0.05, u * 0.03, u * 0.1, u * 0.012); g.fill();
      g.fillStyle = 'rgba(255,150,150,0.6)';
      rr(g, x - u * 0.004, s * W * 0.3 - u * 0.03, u * 0.012, u * 0.04, u * 0.006); g.fill();
    }
  }
  function mirrors(g, x, W, u, col) {
    for (const s of [-1, 1]) {
      g.fillStyle = shade(col, -0.25);
      g.beginPath(); g.ellipse(x, s * (W / 2 + u * 0.022), u * 0.03, u * 0.022, s * 0.3, 0, Math.PI * 2); g.fill();
    }
  }
  function outline(g, a) { g.strokeStyle = 'rgba(20,14,10,' + (a || 0.35) + ')'; g.stroke(); }

  // ---------- 乗用車（ミニ・タクシー・パトカー） ----------
  function paintSedan(g, L, W, u, o) {
    const col = o.color;
    // 車体
    bodyPath(g, L, W, u * 0.13, u * 0.12, 0.94);
    g.fillStyle = paintFill(g, col, W);
    g.fill();
    g.lineWidth = u * 0.012; outline(g);
    if (o.hood) { // パトカー：ボンネットとトランクの色
      g.save(); bodyPath(g, L, W, u * 0.13, u * 0.12, 0.94); g.clip();
      g.fillStyle = paintFill(g, o.hood, W);
      g.fillRect(L * 0.17, -W, L, W * 2);
      g.fillRect(-L, -W, L * 0.68, W * 2);
      g.restore();
    }
    // ボンネットの折れ線
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = u * 0.008;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(L * 0.2, s * W * 0.24); g.quadraticCurveTo(L * 0.36, s * W * 0.3, L * 0.46, s * W * 0.27); g.stroke(); }
    // バンパー
    g.fillStyle = 'rgba(40,40,44,0.55)';
    rr(g, L * 0.475, -W * 0.36, L * 0.028, W * 0.72, u * 0.012); g.fill();
    rr(g, -L * 0.5, -W * 0.38, L * 0.026, W * 0.76, u * 0.012); g.fill();
    headlights(g, L * 0.445, W, u);
    taillights(g, -L * 0.468, W, u);
    // 窓（側面は屋根より少し外に見える）
    g.fillStyle = glass(g, -L * 0.3, L * 0.2, W);
    trap(g, -L * 0.29, W * 0.74, L * 0.16, W * 0.8); g.fill();
    // フロントガラス
    g.fillStyle = glass(g, L * 0.04, L * 0.2, W);
    trap(g, L * 0.05, W * 0.7, L * 0.2, W * 0.84); g.fill();
    glint(g, L * 0.1, -W * 0.25, L * 0.16, -W * 0.05, u * 0.018, 0.35);
    // リアガラス
    g.fillStyle = glass(g, -L * 0.32, -L * 0.2, W);
    trap(g, -L * 0.32, W * 0.78, -L * 0.2, W * 0.7); g.fill();
    glint(g, -L * 0.29, -W * 0.22, -L * 0.24, -W * 0.08, u * 0.012, 0.25);
    // 屋根
    const roofCol = o.roof || col;
    rr(g, -L * 0.21, -W * 0.34, L * 0.27, W * 0.68, u * 0.06);
    g.fillStyle = paintFill(g, roofCol, W * 0.68, 0.8);
    g.fill();
    g.lineWidth = u * 0.008; outline(g, 0.22);
    // つや
    const gl = g.createLinearGradient(0, -W * 0.34, 0, W * 0.1);
    gl.addColorStop(0, 'rgba(255,255,255,0.0)'); gl.addColorStop(0.35, 'rgba(255,255,255,0.32)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gl;
    rr(g, -L * 0.18, -W * 0.26, L * 0.2, W * 0.2, u * 0.05); g.fill();
    glint(g, L * 0.24, -W * 0.16, L * 0.4, -W * 0.14, u * 0.02, 0.28);
    mirrors(g, L * 0.13, W, u, o.hood || col);
  }

  // ---------- 豆つぶの丸い車 ----------
  function paintBubble(g, L, W, u, o) {
    const col = o.color;
    g.beginPath(); g.ellipse(0, 0, L / 2, W / 2, 0, 0, Math.PI * 2);
    g.fillStyle = paintFill(g, col, W); g.fill();
    g.lineWidth = u * 0.012; outline(g);
    // 大きな丸いガラス
    g.beginPath(); g.ellipse(L * 0.1, 0, L * 0.3, W * 0.36, 0, 0, Math.PI * 2);
    const gr = g.createRadialGradient(L * 0.02, -W * 0.12, u * 0.02, L * 0.1, 0, L * 0.34);
    gr.addColorStop(0, '#6f8aa3'); gr.addColorStop(0.6, '#34485c'); gr.addColorStop(1, '#1c2733');
    g.fillStyle = gr; g.fill();
    g.strokeStyle = shade(col, -0.35); g.lineWidth = u * 0.016; g.stroke();
    glint(g, L * 0.0, -W * 0.2, L * 0.16, -W * 0.24, u * 0.022, 0.45);
    // 中の座席の影
    g.fillStyle = 'rgba(255,240,220,0.18)';
    g.beginPath(); g.ellipse(L * 0.02, 0, L * 0.09, W * 0.2, 0, 0, Math.PI * 2); g.fill();
    // 後ろ
    g.fillStyle = shade(col, 0.15);
    g.beginPath(); g.ellipse(-L * 0.3, 0, L * 0.12, W * 0.3, 0, 0, Math.PI * 2); g.fill();
    // ライト
    for (const s of [-1, 1]) {
      g.fillStyle = '#fff6da';
      g.beginPath(); g.arc(L * 0.44, s * W * 0.3, u * 0.035, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = u * 0.006; g.stroke();
    }
    taillights(g, -L * 0.47, W * 0.85, u * 0.8);
  }

  // ---------- ぜんまいの車（ブリキ） ----------
  function paintWindup(g, L, W, u, o) {
    const col = o.color, acc = o.accent;
    rr(g, -L / 2, -W / 2, L, W, W * 0.42);
    g.fillStyle = paintFill(g, col, W); g.fill();
    g.lineWidth = u * 0.012; outline(g);
    // ボンネットとトランクの差し色
    g.save(); rr(g, -L / 2, -W / 2, L, W, W * 0.42); g.clip();
    g.fillStyle = paintFill(g, acc, W);
    g.beginPath(); g.ellipse(L * 0.5, 0, L * 0.3, W * 0.55, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(-L * 0.5, 0, L * 0.22, W * 0.55, 0, 0, Math.PI * 2); g.fill();
    // ブリキのプレス線
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = u * 0.01;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-L * 0.45, s * W * 0.38); g.lineTo(L * 0.45, s * W * 0.38); g.stroke(); }
    g.restore();
    // メッキのバンパー
    for (const x of [L * 0.49, -L * 0.49]) {
      const gr = g.createLinearGradient(0, -W * 0.4, 0, W * 0.4);
      gr.addColorStop(0, '#8d9298'); gr.addColorStop(0.4, '#f4f6f8'); gr.addColorStop(0.6, '#c9ced4'); gr.addColorStop(1, '#7c8187');
      g.fillStyle = gr;
      rr(g, x - u * 0.03, -W * 0.42, u * 0.06, W * 0.84, u * 0.03); g.fill();
    }
    // 丸目のライト
    for (const s of [-1, 1]) {
      const gr = g.createRadialGradient(L * 0.4, s * W * 0.28, 0, L * 0.4, s * W * 0.28, u * 0.06);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#fff1c9'); gr.addColorStop(1, '#b3a27a');
      g.fillStyle = gr; g.beginPath(); g.arc(L * 0.4, s * W * 0.28, u * 0.05, 0, Math.PI * 2); g.fill();
    }
    // 窓と屋根
    g.fillStyle = glass(g, L * 0.08, L * 0.22, W);
    g.beginPath(); g.ellipse(L * 0.12, 0, L * 0.1, W * 0.34, 0, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill();
    g.fillStyle = glass(g, -L * 0.3, -L * 0.18, W);
    g.beginPath(); g.ellipse(-L * 0.17, 0, L * 0.08, W * 0.3, 0, Math.PI / 2, Math.PI * 1.5); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(-L * 0.025, 0, L * 0.16, W * 0.34, 0, 0, Math.PI * 2);
    g.fillStyle = paintFill(g, col, W * 0.68, 0.7); g.fill();
    g.lineWidth = u * 0.008; outline(g, 0.2);
    glint(g, -L * 0.12, -W * 0.18, L * 0.05, -W * 0.18, u * 0.02, 0.4);
    // 鍵の差し込み口
    g.fillStyle = '#6a6e73';
    g.beginPath(); g.arc(-L * 0.3, 0, u * 0.03, 0, Math.PI * 2); g.fill();
  }

  // ---------- バス ----------
  function paintBus(g, L, W, u, o) {
    const col = o.color;
    rr(g, -L / 2, -W / 2, L, W, u * 0.08);
    g.fillStyle = paintFill(g, col, W); g.fill();
    g.lineWidth = u * 0.014; outline(g);
    // 側面の窓（屋根の外側に細く見える）
    g.fillStyle = '#26323d';
    for (const s of [-1, 1]) {
      rr(g, -L * 0.42, s * W * 0.4 - W * 0.05, L * 0.8, W * 0.1, u * 0.02); g.fill();
    }
    g.fillStyle = shade(col, -0.1);
    for (let i = 0; i <= 8; i++) {
      const x = -L * 0.42 + i * L * 0.1;
      for (const s of [-1, 1]) g.fillRect(x - u * 0.01, s * W * 0.4 - W * 0.06, u * 0.02, W * 0.12);
    }
    // フロントガラス
    g.fillStyle = glass(g, L * 0.4, L * 0.5, W);
    rr(g, L * 0.405, -W * 0.44, L * 0.07, W * 0.88, u * 0.05); g.fill();
    glint(g, L * 0.43, -W * 0.3, L * 0.45, W * 0.0, u * 0.02, 0.3);
    // 屋根
    rr(g, -L * 0.47, -W * 0.33, L * 0.865, W * 0.66, u * 0.06);
    g.fillStyle = paintFill(g, o.roof || '#f3efe4', W * 0.66, 0.6); g.fill();
    g.lineWidth = u * 0.008; outline(g, 0.18);
    // エアコン
    rr(g, -L * 0.2, -W * 0.22, L * 0.26, W * 0.44, u * 0.04);
    const ac = g.createLinearGradient(0, -W * 0.22, 0, W * 0.22);
    ac.addColorStop(0, '#b9bdc2'); ac.addColorStop(0.45, '#e6e8eb'); ac.addColorStop(1, '#9ea3a8');
    g.fillStyle = ac; g.fill(); g.lineWidth = u * 0.008; outline(g, 0.25);
    g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = u * 0.006;
    for (let i = 1; i < 8; i++) { const x = -L * 0.2 + i * L * 0.26 / 8; g.beginPath(); g.moveTo(x, -W * 0.16); g.lineTo(x, W * 0.16); g.stroke(); }
    // 天窓
    g.fillStyle = 'rgba(80,90,100,0.45)';
    rr(g, L * 0.18, -W * 0.12, L * 0.07, W * 0.24, u * 0.015); g.fill();
    rr(g, -L * 0.38, -W * 0.12, L * 0.07, W * 0.24, u * 0.015); g.fill();
    headlights(g, L * 0.475, W * 1.05, u);
    taillights(g, -L * 0.485, W * 1.05, u);
    mirrors(g, L * 0.45, W * 1.04, u, col);
  }

  // ---------- 消防車 ----------
  function paintFire(g, L, W, u, o) {
    const col = o.color;
    rr(g, -L / 2, -W / 2, L, W, u * 0.07);
    g.fillStyle = paintFill(g, col, W); g.fill();
    g.lineWidth = u * 0.014; outline(g);
    // 運転席
    g.fillStyle = glass(g, L * 0.33, L * 0.46, W);
    trap(g, L * 0.34, W * 0.8, L * 0.45, W * 0.9); g.fill();
    glint(g, L * 0.37, -W * 0.3, L * 0.41, -W * 0.05, u * 0.018, 0.3);
    rr(g, L * 0.16, -W * 0.4, L * 0.18, W * 0.8, u * 0.05);
    g.fillStyle = paintFill(g, col, W * 0.8, 0.9); g.fill(); g.lineWidth = u * 0.008; outline(g, 0.2);
    // 荷台の収納（銀の縁）
    g.strokeStyle = 'rgba(230,230,235,0.8)'; g.lineWidth = u * 0.012;
    for (let i = 0; i < 4; i++) { const x = -L * 0.47 + i * L * 0.155; rr(g, x, -W * 0.46, L * 0.14, W * 0.92, u * 0.02); g.stroke(); }
    // はしご
    const lx0 = -L * 0.48, lx1 = L * 0.3;
    g.fillStyle = 'rgba(0,0,0,0.25)';
    rr(g, lx0 + u * 0.02, -W * 0.27 + u * 0.03, lx1 - lx0, W * 0.54, u * 0.02); g.fill();
    const rail = g.createLinearGradient(0, -W * 0.3, 0, W * 0.3);
    rail.addColorStop(0, '#9aa0a6'); rail.addColorStop(0.5, '#f5f7f9'); rail.addColorStop(1, '#8b9197');
    g.fillStyle = rail;
    for (const s of [-1, 1]) { rr(g, lx0, s * W * 0.22 - u * 0.025, lx1 - lx0, u * 0.05, u * 0.02); g.fill(); }
    g.fillStyle = '#d7dbdf';
    for (let x = lx0 + u * 0.05; x < lx1 - u * 0.02; x += u * 0.085) g.fillRect(x, -W * 0.22, u * 0.025, W * 0.44);
    // 回転台
    g.fillStyle = '#c9cdd2';
    g.beginPath(); g.arc(-L * 0.36, 0, W * 0.2, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = u * 0.01; g.stroke();
    headlights(g, L * 0.475, W, u);
    mirrors(g, L * 0.38, W * 1.04, u, col);
  }

  // ---------- ダンプカー ----------
  function paintDump(g, L, W, u, o) {
    const col = o.color;
    // 荷台
    rr(g, -L / 2, -W / 2, L * 0.7, W, u * 0.05);
    const bed = g.createLinearGradient(0, -W / 2, 0, W / 2);
    bed.addColorStop(0, '#5f646a'); bed.addColorStop(0.5, '#a7adb3'); bed.addColorStop(1, '#5a5f65');
    g.fillStyle = bed; g.fill(); g.lineWidth = u * 0.012; outline(g);
    rr(g, -L * 0.47, -W * 0.42, L * 0.64, W * 0.84, u * 0.04);
    g.fillStyle = '#7d8389'; g.fill();
    // 砂の山
    const sand = g.createRadialGradient(-L * 0.17, -W * 0.08, u * 0.02, -L * 0.15, 0, L * 0.34);
    sand.addColorStop(0, '#f0d9a6'); sand.addColorStop(0.6, '#d8b878'); sand.addColorStop(1, '#a98a52');
    g.fillStyle = sand;
    g.beginPath(); g.ellipse(-L * 0.15, 0, L * 0.29, W * 0.36, 0, 0, Math.PI * 2); g.fill();
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 140; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
      g.fillStyle = rnd() < 0.5 ? 'rgba(120,90,50,0.25)' : 'rgba(255,245,215,0.35)';
      g.fillRect(-L * 0.15 + Math.cos(a) * r * L * 0.27, Math.sin(a) * r * W * 0.33, u * 0.012, u * 0.012);
    }
    // 荷台のあばら
    g.strokeStyle = 'rgba(40,40,44,0.45)'; g.lineWidth = u * 0.014;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-L * 0.47, s * W * 0.46); g.lineTo(L * 0.18, s * W * 0.46); g.stroke(); }
    // 運転席
    rr(g, L * 0.17, -W / 2, L * 0.33, W, u * 0.08);
    g.fillStyle = paintFill(g, col, W); g.fill(); g.lineWidth = u * 0.012; outline(g);
    g.fillStyle = glass(g, L * 0.33, L * 0.45, W);
    trap(g, L * 0.33, W * 0.78, L * 0.44, W * 0.88); g.fill();
    glint(g, L * 0.36, -W * 0.3, L * 0.4, -W * 0.08, u * 0.018, 0.3);
    rr(g, L * 0.19, -W * 0.36, L * 0.14, W * 0.72, u * 0.04);
    g.fillStyle = paintFill(g, col, W * 0.72, 0.8); g.fill();
    g.fillStyle = '#2a2a2e';
    rr(g, L * 0.475, -W * 0.4, L * 0.025, W * 0.8, u * 0.01); g.fill();
    headlights(g, L * 0.455, W, u);
    mirrors(g, L * 0.36, W * 1.04, u, col);
  }

  // ---------- ミキサー車（ドラムは毎フレーム描く） ----------
  function paintMixer(g, L, W, u, o) {
    const col = o.color;
    rr(g, -L / 2, -W * 0.42, L * 0.75, W * 0.84, u * 0.04);
    g.fillStyle = '#555a60'; g.fill(); g.lineWidth = u * 0.012; outline(g);
    // シュート
    g.fillStyle = '#8c9298';
    rr(g, -L * 0.52, -W * 0.08, L * 0.1, W * 0.16, u * 0.02); g.fill();
    // 運転席
    rr(g, L * 0.22, -W / 2, L * 0.28, W, u * 0.08);
    g.fillStyle = paintFill(g, col, W); g.fill(); g.lineWidth = u * 0.012; outline(g);
    g.fillStyle = glass(g, L * 0.35, L * 0.46, W);
    trap(g, L * 0.35, W * 0.78, L * 0.455, W * 0.88); g.fill();
    glint(g, L * 0.38, -W * 0.3, L * 0.42, -W * 0.08, u * 0.018, 0.3);
    rr(g, L * 0.235, -W * 0.36, L * 0.12, W * 0.72, u * 0.04);
    g.fillStyle = paintFill(g, col, W * 0.72, 0.8); g.fill();
    headlights(g, L * 0.465, W, u);
    mirrors(g, L * 0.38, W * 1.04, u, col);
  }

  // ---------- 救急車 ----------
  function paintAmbulance(g, L, W, u, o) {
    const col = o.color;
    rr(g, -L / 2, -W / 2, L, W, u * 0.1);
    g.fillStyle = paintFill(g, col, W, 0.6); g.fill(); g.lineWidth = u * 0.012; outline(g);
    // 側面の帯
    g.fillStyle = o.stripe;
    for (const s of [-1, 1]) g.fillRect(-L * 0.48, s * W * 0.455 - u * 0.012, L * 0.9, u * 0.024);
    g.fillStyle = glass(g, L * 0.3, L * 0.44, W);
    trap(g, L * 0.3, W * 0.8, L * 0.42, W * 0.88); g.fill();
    glint(g, L * 0.33, -W * 0.3, L * 0.37, -W * 0.06, u * 0.018, 0.3);
    // 屋根
    rr(g, -L * 0.47, -W * 0.4, L * 0.77, W * 0.8, u * 0.07);
    g.fillStyle = paintFill(g, '#f4f5f6', W * 0.8, 0.5); g.fill(); g.lineWidth = u * 0.008; outline(g, 0.15);
    // 換気口
    g.fillStyle = '#c4c8cc';
    rr(g, -L * 0.3, -W * 0.28, L * 0.1, W * 0.18, u * 0.015); g.fill();
    rr(g, -L * 0.3, W * 0.1, L * 0.1, W * 0.18, u * 0.015); g.fill();
    // 後ろの扉の合わせ目
    g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = u * 0.008;
    g.beginPath(); g.moveTo(-L * 0.5, 0); g.lineTo(-L * 0.47, 0); g.stroke();
    headlights(g, L * 0.46, W, u);
    taillights(g, -L * 0.48, W, u);
    mirrors(g, L * 0.32, W * 1.02, u, '#dddddd');
  }

  const PAINTERS = {
    mini: paintSedan, taxi: paintSedan, police: paintSedan,
    bubble: paintBubble, windup: paintWindup, bus: paintBus, fire: paintFire,
    dump: paintDump, mixer: paintMixer, ambulance: paintAmbulance,
  };

  // 車1台ぶんの絵を作る
  function makeCarSprites(car, U, res) {
    const L = car.L, W = car.W;
    const pad = U * 0.12;
    const pw = Math.ceil((L + pad * 2) * res), ph = Math.ceil((W + pad * 2) * res);
    const mk = () => { const c = document.createElement('canvas'); c.width = pw; c.height = ph; return c; };
    const body = mk();
    const g = body.getContext('2d');
    g.translate(pw / 2, ph / 2); g.scale(res, res);
    PAINTERS[car.type](g, L, W, U, car.opt);

    // 日なたの明るい版（暖色をスクリーン合成）
    const lit = mk();
    const gl = lit.getContext('2d');
    gl.drawImage(body, 0, 0);
    gl.globalCompositeOperation = 'source-atop';
    const lg = gl.createLinearGradient(0, 0, pw, ph);
    lg.addColorStop(0, 'rgba(255,236,190,0.55)'); lg.addColorStop(1, 'rgba(255,214,150,0.25)');
    gl.fillStyle = lg; gl.fillRect(0, 0, pw, ph);

    // 接地の影（ぼかし）
    const sp = U * 0.22;
    const sw = Math.ceil((L + sp * 2) * res), sh = Math.ceil((W + sp * 2) * res);
    const shadow = document.createElement('canvas'); shadow.width = sw; shadow.height = sh;
    const gs = shadow.getContext('2d');
    gs.shadowColor = 'rgba(0,0,0,1)';
    gs.shadowBlur = U * 0.07 * res;
    gs.shadowOffsetX = sw * 4;
    gs.translate(sw / 2 - sw * 4, sh / 2); gs.scale(res, res);
    gs.fillStyle = '#000';
    rr(gs, -L * 0.49, -W * 0.5, L * 0.98, W * 1.0, W * 0.3); gs.fill();
    return { body, lit, shadow, pw: pw / res, ph: ph / res, sw: sw / res, sh: sh / res };
  }

  // 手のひら（ヒント用の半透明の手）
  function makeHand(U, res) {
    const s = U * 1.3;
    const c = document.createElement('canvas');
    c.width = Math.ceil(s * res); c.height = Math.ceil(s * 1.3 * res);
    const g = c.getContext('2d');
    g.scale(res, res);
    g.translate(s * 0.42, s * 0.12);
    const skin = g.createLinearGradient(-s * 0.3, 0, s * 0.4, s);
    skin.addColorStop(0, '#ffe8d8'); skin.addColorStop(1, '#f2c6aa');
    g.fillStyle = skin;
    g.strokeStyle = 'rgba(150,100,80,0.55)'; g.lineWidth = s * 0.018; g.lineJoin = 'round';
    const cap = (x0, y0, x1, y1, r) => {
      const a = Math.atan2(y1 - y0, x1 - x0);
      g.beginPath();
      g.arc(x0, y0, r, a + Math.PI / 2, a - Math.PI / 2);
      g.arc(x1, y1, r, a - Math.PI / 2, a + Math.PI / 2);
      g.closePath(); g.fill(); g.stroke();
    };
    // 握った指
    cap(s * 0.14, s * 0.5, s * 0.2, s * 0.42, s * 0.075);
    cap(s * 0.28, s * 0.54, s * 0.33, s * 0.47, s * 0.07);
    cap(s * 0.4, s * 0.6, s * 0.43, s * 0.54, s * 0.062);
    // 手のひら
    g.beginPath();
    g.moveTo(-s * 0.06, s * 0.38);
    g.bezierCurveTo(-s * 0.08, s * 0.7, s * 0.05, s * 0.95, s * 0.28, s * 0.98);
    g.bezierCurveTo(s * 0.46, s * 0.98, s * 0.52, s * 0.8, s * 0.48, s * 0.58);
    g.bezierCurveTo(s * 0.44, s * 0.45, s * 0.2, s * 0.36, s * 0.08, s * 0.36);
    g.closePath(); g.fill(); g.stroke();
    // 人さし指
    cap(0, 0, s * 0.01, s * 0.42, s * 0.075);
    // 親指
    cap(-s * 0.06, s * 0.56, -s * 0.2, s * 0.42, s * 0.07);
    // 爪
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.beginPath(); g.ellipse(0, s * 0.03, s * 0.04, s * 0.05, 0, 0, Math.PI * 2); g.fill();
    const sh = document.createElement('canvas');
    sh.width = c.width; sh.height = c.height;
    const gs = sh.getContext('2d');
    gs.drawImage(c, 0, 0);
    gs.globalCompositeOperation = 'source-in';
    gs.fillStyle = '#2a1608'; gs.fillRect(0, 0, sh.width, sh.height);
    return { canvas: c, shadow: sh, w: c.width / res, h: c.height / res, tipX: s * 0.42, tipY: s * 0.1 };
  }

  root.X07Sprites = { makeCarSprites, makeHand, shade, rgba, rr, bodyPath, hexToRgb };
})(window);
