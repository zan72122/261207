'use strict';
// ===== 2: ペットショップ =====
(function () {
  const B = [[46, 122, 208, 190], [266, 122, 208, 190], [46, 326, 208, 190], [266, 326, 208, 190]];
  function puppy(x, cx, cy, s, t, ex) {
    x.save(); x.translate(cx, cy); x.scale(s, s);
    const wag = Math.sin(t * (ex > 0 ? 22 : 9)) * (ex > 0 ? 0.7 : 0.4);
    shadow(x, 0, 2, 40, 7, 0.3);
    // しっぽ
    x.save(); x.translate(18, -22); x.rotate(-0.6 + wag);
    x.strokeStyle = '#d9a466'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(16, -10, 12, -28); x.stroke();
    x.strokeStyle = '#fff2dc'; x.lineWidth = 5; x.beginPath(); x.moveTo(12, -22); x.lineTo(12, -29); x.stroke();
    x.restore();
    // からだ
    x.fillStyle = rg(x, 0, -30, 4, 34, [[0, '#f6d4a0'], [0.7, '#e0aa66'], [1, '#b87a3c']], -8, -40);
    x.beginPath(); x.ellipse(0, -28, 26, 30, 0, 0, TAU); x.fill();
    x.fillStyle = '#fff4e2'; x.beginPath(); x.ellipse(0, -24, 13, 20, 0, 0, TAU); x.fill();
    // 前足
    for (const sx of [-1, 1]) {
      x.fillStyle = lg(x, 0, -24, 0, 0, [[0, '#f0c88c'], [1, '#fff2dc']]); rr(x, sx * 10 - 6, -26, 12, 26, 6); x.fill();
      x.fillStyle = '#fff6e8'; x.beginPath(); x.ellipse(sx * 10, -2, 8, 5, 0, 0, TAU); x.fill();
    }
    // あたま
    const tilt = Math.sin(t * 0.7) * 0.12 + (ex > 0 ? Math.sin(t * 6) * 0.1 : 0);
    x.translate(0, -62); x.rotate(tilt);
    for (const sx of [-1, 1]) { x.fillStyle = '#b07038'; x.save(); x.translate(sx * 20, -10); x.rotate(sx * (0.35 + (ex > 0 ? Math.sin(t * 10) * 0.1 : 0))); x.beginPath(); x.ellipse(0, 10, 9, 17, 0, 0, TAU); x.fill(); x.restore(); }
    x.fillStyle = rg(x, 0, 0, 4, 30, [[0, '#f8dcae'], [0.75, '#e4b070'], [1, '#c08848']], -8, -10);
    x.beginPath(); x.ellipse(0, 0, 26, 24, 0, 0, TAU); x.fill();
    x.fillStyle = '#fff4e4'; x.beginPath(); x.ellipse(0, 9, 13, 10, 0, 0, TAU); x.fill();
    x.fillStyle = '#1e140e'; x.beginPath(); x.ellipse(0, 3, 5.5, 4, 0, 0, TAU); x.fill();
    const blink = (t % 4.3) < 0.12;
    if (blink) { x.strokeStyle = '#1e140e'; x.lineWidth = 2; x.beginPath(); x.moveTo(-13, -6); x.lineTo(-6, -6); x.moveTo(6, -6); x.lineTo(13, -6); x.stroke(); }
    else { x.fillStyle = '#1e140e'; x.beginPath(); x.arc(-9.5, -6, 4.2, 0, TAU); x.arc(9.5, -6, 4.2, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-8.3, -7.4, 1.4, 0, TAU); x.arc(10.7, -7.4, 1.4, 0, TAU); x.fill(); }
    x.strokeStyle = '#5a3a24'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, 7); x.lineTo(0, 10); x.moveTo(-5, 12); x.quadraticCurveTo(0, 14, 0, 10); x.quadraticCurveTo(0, 14, 5, 12); x.stroke();
    if (ex > 0) { x.fillStyle = '#ff8a9a'; x.beginPath(); x.ellipse(0, 16, 4, 5, 0, 0, TAU); x.fill(); }
    x.restore();
  }
  function curled(x, cx, cy, s, t, c, kit) {
    x.save(); x.translate(cx, cy); x.scale(s, s);
    shadow(x, 0, 4, 46, 8, 0.3);
    const br = 1 + Math.sin(t * 2.2) * 0.03;
    x.save(); x.scale(1, br);
    x.fillStyle = rg(x, 0, -18, 4, 40, [[0, c[0]], [0.7, c[1]], [1, c[2]]], -10, -28);
    x.beginPath(); x.ellipse(0, -18, 40, 22, 0, 0, TAU); x.fill();
    if (kit) { x.strokeStyle = 'rgba(160,80,20,0.45)'; x.lineWidth = 3; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(i * 12 - 4, -38); x.quadraticCurveTo(i * 12 + 2, -24, i * 12 - 2, -10); x.stroke(); } }
    x.restore();
    // しっぽ
    x.strokeStyle = c[1]; x.lineWidth = kit ? 7 : 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(34, -10); x.quadraticCurveTo(30, 6, 0, 2); x.stroke();
    // あたま
    x.fillStyle = rg(x, -26, -14, 2, 20, [[0, c[0]], [1, c[1]]], -30, -20);
    x.beginPath(); x.ellipse(-26, -12, 18, 15, 0.2, 0, TAU); x.fill();
    if (kit) { x.fillStyle = c[1]; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(-26 + sx * 6, -24); x.lineTo(-26 + sx * 15, -36); x.lineTo(-26 + sx * 16, -20); x.fill(); } }
    else { x.fillStyle = c[2]; x.beginPath(); x.ellipse(-38, -10, 7, 12, 0.5, 0, TAU); x.fill(); }
    x.strokeStyle = '#2a1a12'; x.lineWidth = 1.8;
    x.beginPath(); x.arc(-32, -12, 3.5, 0.2, Math.PI - 0.2); x.stroke(); x.beginPath(); x.arc(-20, -12, 3.5, 0.2, Math.PI - 0.2); x.stroke();
    x.fillStyle = kit ? '#f0a0a8' : '#2a1a12'; x.beginPath(); x.ellipse(-26, -5, 2.6, 2, 0, 0, TAU); x.fill();
    x.restore();
  }
  function rabbit(x, cx, cy, s, t, hop) {
    const hy = hop > 0 ? -Math.abs(Math.sin(hop * 7)) * 22 * Math.min(1, hop) : 0;
    x.save(); x.translate(cx, cy); x.scale(s, s);
    shadow(x, 0, 2, 34, 6, 0.3);
    x.translate(0, hy);
    x.fillStyle = rg(x, 0, -26, 4, 32, [[0, '#ffffff'], [0.8, '#f0ece6'], [1, '#d6cfc6']], -8, -34);
    x.beginPath(); x.ellipse(0, -24, 30, 24, 0, 0, TAU); x.fill();
    x.beginPath(); x.arc(-18, -46, 18, 0, TAU); x.fill();
    const ew = Math.sin(t * 1.1) * 0.08;
    for (const [ox, a] of [[-24, -0.25 + ew], [-12, 0.1 - ew]]) {
      x.save(); x.translate(ox, -58); x.rotate(a);
      x.fillStyle = '#f6f2ec'; x.beginPath(); x.ellipse(0, -20, 7, 22, 0, 0, TAU); x.fill();
      x.fillStyle = '#ffc6cc'; x.beginPath(); x.ellipse(0, -20, 3.5, 16, 0, 0, TAU); x.fill(); x.restore();
    }
    x.fillStyle = '#8a1a2a'; x.beginPath(); x.arc(-26, -48, 3.6, 0, TAU); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(-25, -49.5, 1.2, 0, TAU); x.fill();
    const nt = Math.sin(t * 14) * 0.8;
    x.fillStyle = '#ff9aa8'; x.beginPath(); x.ellipse(-34, -42 + nt, 2.6, 2, 0, 0, TAU); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(28, -22, 8, 0, TAU); x.fill();
    x.restore();
  }
  WORLD[2] = {
    tint: [250, 240, 225],
    bg(x) {
      room(x, { wall: ['#fbfaf6', '#eeeae2'], floor: ['#d8c4a2', '#ecdcc0'], grout: 'rgba(120,90,50,0.10)' });
      shadow(x, OW / 2, 590, 250, 14, 0.25);
      x.fillStyle = lg(x, 0, 100, 0, 590, [[0, '#ffffff'], [1, '#e8e6e0']]); rr(x, 30, 104, OW - 60, 486, 6); x.fill();
      x.fillStyle = 'rgba(0,0,0,0.06)'; x.fillRect(30, 530, OW - 60, 2);
      for (let i = 0; i < 2; i++) { x.fillStyle = '#d8d6d0'; rr(x, 230 + i * 50, 552, 40, 6, 3); x.fill(); }
      const tints = ['#e4f0fa', '#fbe8ee', '#eef6e4', '#fbf3e0'];
      B.forEach(([bx, by, bw, bh], i) => {
        x.fillStyle = lg(x, 0, by, 0, by + bh, [[0, tints[i]], [1, '#ffffff']]); x.fillRect(bx, by, bw, bh);
        x.fillStyle = rg(x, bx + bw / 2, by, 4, bw * 0.7, [[0, 'rgba(255,240,200,0.55)'], [1, 'rgba(255,240,200,0)']]); x.fillRect(bx, by, bw, bh);
        // 床のチップ
        x.fillStyle = lg(x, 0, by + bh - 40, 0, by + bh, [[0, '#ecd8b0'], [1, '#d8bc8a']]); x.fillRect(bx, by + bh - 36, bw, 36);
        const R = seeded(7 + i);
        for (let k = 0; k < 90; k++) { x.fillStyle = R() < 0.5 ? 'rgba(255,248,230,0.9)' : 'rgba(180,140,80,0.5)'; x.save(); x.translate(bx + R() * bw, by + bh - 34 + R() * 32); x.rotate(R() * 3); x.fillRect(-3, -1, 6, 2); x.restore(); }
        x.fillStyle = 'rgba(0,0,0,0.08)'; x.fillRect(bx, by, bw, 4); x.fillRect(bx, by, 4, bh);
        // 水入れ
        x.fillStyle = '#e8eef2'; x.beginPath(); x.ellipse(bx + bw - 30, by + bh - 14, 16, 6, 0, 0, TAU); x.fill();
        x.fillStyle = '#9ad0f0'; x.beginPath(); x.ellipse(bx + bw - 30, by + bh - 15, 12, 3.5, 0, 0, TAU); x.fill();
      });
      lightWash(x, 0.12);
    },
    init(W) { W.ex = 0; W.hop = 0; W.nextEvt = 6; },
    sig(W) { W.ex = 2.6; W.hop = 1.4; Snd.puppy(); },
    dyn(x, W, dt) {
      W.ex = Math.max(0, W.ex - dt); W.hop = Math.max(0, W.hop - dt);
      W.nextEvt -= dt; if (W.nextEvt < 0) { W.nextEvt = 8 + Math.random() * 4; if (Math.random() < 0.5) W.hop = 1.2; else W.ex = 1.6; }
      const t = W.t;
      const jy = W.ex > 0 ? -Math.abs(Math.sin(W.ex * 6)) * 16 * Math.min(1, W.ex) : 0;
      puppy(x, 150, 300 + jy, 1.25, t, W.ex);
      curled(x, 372, 298, 1.15, t, ['#ffe2bc', '#f0b070', '#c87838'], true);
      rabbit(x, 166, 500, 1.15, t, W.hop);
      curled(x, 372, 502, 1.1, t + 1.3, ['#ffffff', '#e8e4de', '#3a3430'], false);
      for (const [bx, by, bw, bh] of B) {
        glare(x, bx, by, bw, bh, 0.16);
        x.strokeStyle = '#f4f4f2'; x.lineWidth = 6; x.strokeRect(bx, by, bw, bh);
        x.strokeStyle = 'rgba(0,0,0,0.1)'; x.lineWidth = 1; x.strokeRect(bx - 3, by - 3, bw + 6, bh + 6);
      }
    },
  };
})();

// ===== 3: おもちゃ売り場 =====
(function () {
  const TC = { x: 260, y: 492, rx: 182, ry: 44 };
  function block(x, X, Y, s, c) {
    x.fillStyle = c; x.fillRect(X, Y, s, s);
    x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + s, Y); x.lineTo(X + s - 6, Y - 6); x.lineTo(X - 6, Y - 6); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.18)'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 6, Y - 6); x.lineTo(X - 6, Y + s - 6); x.lineTo(X, Y + s); x.fill();
  }
  function plush(x, cx, by, s, c, ears) {
    x.save(); x.translate(cx, by); x.scale(s, s);
    shadow(x, 0, 0, 26, 4, 0.25);
    const f = (X, Y, r) => rg(x, X, Y, 1, r, [[0, c[0]], [1, c[1]]], X - r * 0.3, Y - r * 0.4);
    x.fillStyle = f(0, -20, 22); x.beginPath(); x.ellipse(0, -18, 18, 18, 0, 0, TAU); x.fill();
    if (ears === 'long') { for (const sx of [-1, 1]) { x.fillStyle = f(sx * 8, -70, 14); x.beginPath(); x.ellipse(sx * 8, -70, 6, 16, sx * 0.15, 0, TAU); x.fill(); } }
    else { x.fillStyle = f(0, -58, 10); x.beginPath(); x.arc(-13, -58, 7, 0, TAU); x.arc(13, -58, 7, 0, TAU); x.fill(); }
    x.fillStyle = f(0, -46, 18); x.beginPath(); x.arc(0, -44, 17, 0, TAU); x.fill();
    x.fillStyle = c[2]; x.beginPath(); x.ellipse(0, -38, 8, 6, 0, 0, TAU); x.fill();
    x.fillStyle = '#2a1a12';
    for (const [ex, ey, er] of [[-6.5, -47, 2.6], [6.5, -47, 2.6]]) { x.beginPath(); x.arc(ex, ey, er, 0, TAU); x.fill(); }
    x.beginPath(); x.ellipse(0, -40, 2.6, 1.9, 0, 0, TAU); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(-5.7, -48, 0.9, 0, TAU); x.fill(); x.beginPath(); x.arc(7.3, -48, 0.9, 0, TAU); x.fill();
    x.restore();
  }
  function car(x, X, Y, c) {
    x.fillStyle = c; rr(x, X, Y - 16, 46, 14, 5); x.fill(); rr(x, X + 10, Y - 26, 24, 12, 5); x.fill();
    x.fillStyle = '#cfe8f8'; x.fillRect(X + 14, Y - 23, 7, 7); x.fillRect(X + 23, Y - 23, 7, 7);
    x.fillStyle = '#222'; x.beginPath(); x.arc(X + 11, Y - 2, 6, 0, TAU); x.arc(X + 35, Y - 2, 6, 0, TAU); x.fill();
    x.fillStyle = '#bbb'; x.beginPath(); x.arc(X + 11, Y - 2, 2.5, 0, TAU); x.arc(X + 35, Y - 2, 2.5, 0, TAU); x.fill();
  }
  function shelf(x, y) {
    x.fillStyle = lg(x, 0, y, 0, y + 10, [[0, '#ffffff'], [1, '#d8d4cc']]); x.fillRect(24, y, OW - 48, 10);
    x.fillStyle = 'rgba(0,0,0,0.10)'; x.fillRect(24, y + 10, OW - 48, 6);
  }
  function trainCar(x, kind, k) {
    const col = [['#3a7ae0', '#1e4aa0'], ['#e8423a', '#a02018'], ['#f6c21a', '#b8880a']][kind];
    x.fillStyle = lg(x, 0, -26, 0, 0, [[0, col[0]], [1, col[1]]]);
    if (kind === 0) {
      rr(x, -24, -20, 48, 16, 4); x.fill(); rr(x, -24, -32, 20, 14, 3); x.fill();
      x.fillStyle = '#333'; x.fillRect(12, -32, 7, 13); x.fillStyle = '#555'; x.fillRect(10, -35, 11, 4);
      x.fillStyle = '#cfe8f8'; x.fillRect(-20, -29, 12, 7);
      x.fillStyle = '#ffe680'; x.beginPath(); x.arc(24, -12, 3, 0, TAU); x.fill();
    } else { rr(x, -22, -26, 44, 22, 4); x.fill(); x.fillStyle = '#cfe8f8'; for (let i = 0; i < 3; i++) x.fillRect(-17 + i * 13, -22, 9, 8); }
    x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(-22, -25, 44, 3);
    x.fillStyle = '#1a1a1a'; for (const wx of [-14, 0, 14]) { x.beginPath(); x.arc(wx, -3, 4.5, 0, TAU); x.fill(); }
    x.fillStyle = '#d33'; for (const wx of [-14, 0, 14]) { x.beginPath(); x.arc(wx, -3, 1.8, 0, TAU); x.fill(); }
    void k;
  }
  WORLD[3] = {
    tint: [255, 240, 200],
    bg(x) {
      room(x, { wall: ['#fff8e6', '#f4e8c8'], floor: ['#cfd8e0', '#e6ecf0'] });
      x.fillStyle = lg(x, 0, 84, 0, 420, [[0, '#ffffff'], [1, '#ecebe6']]); x.fillRect(24, 86, OW - 48, 330);
      x.fillStyle = 'rgba(0,0,0,0.05)'; x.fillRect(24, 86, OW - 48, 330);
      shelf(x, 178); shelf(x, 270); shelf(x, 360); shelf(x, 410);
      // 上段: ぬいぐるみ
      plush(x, 70, 178, 1.05, ['#d8a068', '#9a6030', '#f0d8b8'], 'r');
      plush(x, 150, 178, 1.0, ['#ffe0ea', '#f0a0b8', '#fff4f6'], 'long');
      plush(x, 230, 178, 1.1, ['#fff8ee', '#d8d0c4', '#f6e8d8'], 'r');
      plush(x, 330, 178, 1.05, ['#9ad8f0', '#4aa0d0', '#e4f6ff'], 'r');
      plush(x, 420, 178, 1.0, ['#ffe9a8', '#e8b84a', '#fff6dc'], 'long');
      // 中段: つみき・くるま
      const bc = ['#e8423a', '#f6c21a', '#3a7ae0', '#4ab04a', '#f08a2a'];
      for (let i = 0; i < 4; i++) block(x, 50 + i * 30, 240, 28, bc[i]);
      for (let i = 0; i < 3; i++) block(x, 64 + i * 30, 212, 28, bc[(i + 2) % 5]);
      block(x, 80, 184, 28, bc[4]);
      car(x, 210, 268, '#e8423a'); car(x, 280, 268, '#3a7ae0'); car(x, 350, 268, '#4ab04a');
      for (let i = 0; i < 2; i++) block(x, 420 + i * 30, 240, 28, bc[i + 2]);
      // 下段: ボール・箱
      for (let i = 0; i < 4; i++) {
        const cx = 70 + i * 60, cy = 336, r = 22;
        x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip();
        const cs = ['#ffffff', '#e8423a', '#ffffff', '#3a7ae0', '#ffffff', '#f6c21a'];
        for (let j = 0; j < 6; j++) { x.fillStyle = cs[(j + i) % 6]; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, j * TAU / 6, (j + 1) * TAU / 6); x.fill(); }
        x.fillStyle = rg(x, cx, cy, 2, r, [[0, 'rgba(255,255,255,0.35)'], [0.7, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.25)']], cx - 8, cy - 8); x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
        x.restore();
      }
      [['#ff9ab0', 320], ['#8ad0a0', 380], ['#b0a0f0', 440]].forEach(([c, X]) => { x.fillStyle = c; rr(x, X - 24, 300, 50, 60, 3); x.fill(); x.fillStyle = 'rgba(255,255,255,0.6)'; x.fillRect(X - 3, 300, 6, 60); x.fillStyle = 'rgba(0,0,0,0.1)'; x.fillRect(X + 18, 300, 8, 60); });
      // ジオラマ台
      shadow(x, TC.x, 612, 250, 18, 0.3);
      x.fillStyle = lg(x, 0, 500, 0, 600, [[0, '#e8e4dc'], [1, '#c8c2b6']]); x.beginPath(); x.ellipse(TC.x, 540, 228, 66, 0, 0, Math.PI); x.lineTo(TC.x - 228, 520); x.fill();
      x.fillRect(TC.x - 228, 500, 456, 40);
      x.fillStyle = lg(x, 0, 430, 0, 560, [[0, '#9ad07a'], [1, '#6aaa4a']]); x.beginPath(); x.ellipse(TC.x, 500, 228, 66, 0, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 2; x.beginPath(); x.ellipse(TC.x, 500, 227, 65, 0, Math.PI * 1.05, Math.PI * 1.95); x.stroke();
      // 線路
      x.strokeStyle = '#4ab0e8'; x.lineWidth = 16; x.beginPath(); x.ellipse(TC.x, TC.y, TC.rx, TC.ry, 0, 0, TAU); x.stroke();
      x.strokeStyle = '#2a80c0'; x.lineWidth = 2;
      x.beginPath(); x.ellipse(TC.x, TC.y, TC.rx + 7, TC.ry + 7, 0, 0, TAU); x.stroke();
      x.beginPath(); x.ellipse(TC.x, TC.y, TC.rx - 7, TC.ry - 7, 0, 0, TAU); x.stroke();
      // 木
      for (const [tx, ty] of [[150, 486], [380, 482], [260, 470]]) {
        x.fillStyle = '#8a5a2a'; x.fillRect(tx - 2, ty - 8, 4, 10);
        x.fillStyle = rg(x, tx, ty - 18, 2, 14, [[0, '#8ae070'], [1, '#3a8a2a']], tx - 4, ty - 22); x.beginPath(); x.arc(tx, ty - 18, 12, 0, TAU); x.fill();
      }
      lightWash(x, 0.12);
    },
    init(W) { W.u = 0; W.boost = 0; W.puff = softPuff(WK); W.steam = []; W.nextToot = 9; },
    sig(W) { W.boost = 3; Snd.train(); },
    dyn(x, W, dt) {
      W.boost = Math.max(0, W.boost - dt);
      W.nextToot -= dt; if (W.nextToot < 0) { W.nextToot = 12 + Math.random() * 4; W.boost = 1.5; Snd.train(); }
      W.u += dt * (0.55 + (W.boost > 0 ? 0.6 * Math.min(1, W.boost) : 0));
      const cars = [];
      for (let k = 0; k < 3; k++) {
        const a = W.u - k * 0.44;
        const px = TC.x + Math.cos(a) * TC.rx, py = TC.y + Math.sin(a) * TC.ry;
        const tx = -Math.sin(a) * TC.rx, ty = Math.cos(a) * TC.ry;
        cars.push({ k, px, py, tx, ty, s: 1.35 + Math.sin(a) * 0.15 });
      }
      const eng = cars[0];
      if (W.boost > 0 && Math.random() < 0.5) W.steam.push({ x: eng.px + Math.sign(eng.tx) * 14, y: eng.py - 34, t: 0, r: rnd(6, 10) });
      cars.sort((a, b) => a.py - b.py);
      for (const c of cars) {
        x.save(); x.translate(c.px, c.py + 4); x.scale(c.s, c.s);
        const dir = c.tx >= 0 ? 1 : -1;
        const ang = Math.atan2(c.ty, Math.abs(c.tx)) * 0.5;
        x.scale(dir, 1); x.rotate(ang * dir * dir);
        shadow(x, 0, 0, 26, 5, 0.25);
        trainCar(x, c.k, 0);
        x.restore();
      }
      for (let i = W.steam.length - 1; i >= 0; i--) {
        const p = W.steam[i]; p.t += dt; p.y -= dt * 30; p.r += dt * 16;
        if (p.t > 1.6) { W.steam.splice(i, 1); continue; }
        x.globalAlpha = 0.8 * (1 - p.t / 1.6); x.drawImage(W.puff, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      x.globalAlpha = 1;
    },
  };
})();
