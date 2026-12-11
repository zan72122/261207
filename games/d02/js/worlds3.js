'use strict';
// ===== 4: 本屋さん（えほん） =====
(function () {
  const PAGES = [
    (x, w, h) => { x.fillStyle = '#bfe6ff'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffcf3a'; x.beginPath(); x.arc(w * 0.5, h * 0.4, 16, 0, TAU); x.fill(); x.fillStyle = '#6ac04a'; x.beginPath(); x.ellipse(w * 0.5, h, w * 0.7, h * 0.35, 0, Math.PI, TAU); x.fill(); },
    (x, w, h) => { x.fillStyle = '#eaf6ff'; x.fillRect(0, 0, w, h); ['#e8423a', '#f6a21a', '#f6e21a', '#4ab04a', '#3a7ae0', '#8a4ad0'].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 5; x.beginPath(); x.arc(w / 2, h * 0.95, w * 0.42 - i * 5, Math.PI, TAU); x.stroke(); }); },
    (x, w, h) => { x.fillStyle = '#2a3a78'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffe680'; x.beginPath(); x.arc(w * 0.6, h * 0.4, 14, 0, TAU); x.fill(); x.fillStyle = '#2a3a78'; x.beginPath(); x.arc(w * 0.66, h * 0.36, 12, 0, TAU); x.fill(); x.fillStyle = '#fff6c0'; for (let i = 0; i < 6; i++) { star5(x, 12 + (i * 37) % (w - 20), 12 + (i * 23) % (h - 20), 4, 1.8); x.fill(); } },
    (x, w, h) => { x.fillStyle = '#fff4f6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4a9a38'; x.lineWidth = 3; x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2, h * 0.45); x.stroke(); x.fillStyle = '#ff7aa0'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; x.beginPath(); x.arc(w / 2 + Math.cos(a) * 11, h * 0.4 + Math.sin(a) * 11, 9, 0, TAU); x.fill(); } x.fillStyle = '#ffd21a'; x.beginPath(); x.arc(w / 2, h * 0.4, 7, 0, TAU); x.fill(); },
    (x, w, h) => { x.fillStyle = '#e8f8e0'; x.fillRect(0, 0, w, h); x.fillStyle = '#8a5a2a'; x.fillRect(w / 2 - 4, h * 0.55, 8, h * 0.45); x.fillStyle = '#4ab04a'; x.beginPath(); x.arc(w / 2, h * 0.42, 26, 0, TAU); x.fill(); x.fillStyle = '#e8303a'; for (const [a, b] of [[-10, -8], [8, -14], [12, 4], [-12, 8], [0, -2]]) { x.beginPath(); x.arc(w / 2 + a, h * 0.42 + b, 4.5, 0, TAU); x.fill(); } },
  ];
  const BW = 74, BH = 96;
  function pageSprite(i) { return sprite(BW, BH, WK, (x) => { PAGES[i % PAGES.length](x, BW, BH); x.fillStyle = 'rgba(0,0,0,0.06)'; x.fillRect(0, 0, 4, BH); }); }
  WORLD[4] = {
    tint: [255, 236, 205],
    bg(x) {
      room(x, { wall: ['#f3e8d6', '#e6d6bc'], floor: ['#d6cbb8', '#e8dfd0'], grout: 'rgba(0,0,0,0.0)' });
      const R = seeded(44);
      const cols = ['#e8423a', '#f6a21a', '#f6d21a', '#4ab04a', '#3a9ad0', '#8a5ad0', '#f07aa0', '#2a6a9a', '#ffffff', '#3ab0a0', '#d06a2a'];
      for (const [sx, sw] of [[22, 232], [266, 232]]) {
        x.fillStyle = lg(x, sx, 0, sx + sw, 0, [[0, '#9a6a3a'], [0.5, '#b88452'], [1, '#8a5a2e']]); x.fillRect(sx, 84, sw, 350);
        x.fillStyle = '#6a4420'; x.fillRect(sx + 8, 92, sw - 16, 334);
        for (let r = 0; r < 5; r++) {
          const y0 = 96 + r * 66, y1 = y0 + 58;
          let bx = sx + 10;
          while (bx < sx + sw - 18) {
            const w = 8 + R() * 10, h = 40 + R() * 16, c = cols[Math.floor(R() * cols.length)];
            if (R() < 0.08) { bx += 6; continue; }
            x.fillStyle = c; x.fillRect(bx, y1 - h, w, h);
            x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(bx + 1, y1 - h, 2, h);
            x.fillStyle = 'rgba(0,0,0,0.15)'; x.fillRect(bx + w - 2, y1 - h, 2, h);
            x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(bx + 2, y1 - h + 8, w - 4, 2);
            bx += w + 1;
          }
          x.fillStyle = lg(x, 0, y1, 0, y1 + 8, [[0, '#c89462'], [1, '#8a5a2e']]); x.fillRect(sx + 8, y1, sw - 16, 8);
        }
      }
      // 平台
      shadow(x, OW / 2, 592, 250, 16, 0.3);
      x.fillStyle = lg(x, 0, 520, 0, 590, [[0, '#b88452'], [1, '#8a5a2e']]); x.fillRect(30, 520, OW - 60, 70);
      x.fillStyle = lg(x, 0, 470, 0, 522, [[0, '#e0bc8c'], [1, '#caa070']]); x.beginPath(); x.moveTo(60, 470); x.lineTo(OW - 60, 470); x.lineTo(OW - 30, 522); x.lineTo(30, 522); x.fill();
      // 平積みの絵本
      for (let i = 0; i < 6; i++) {
        if (i === 2 || i === 3) continue;
        const cx = 75 + i * 74, cy = 500;
        x.fillStyle = '#f4f0e4'; x.fillRect(cx - 28, cy - 4, 56, 10);
        x.fillStyle = cols[(i * 3) % cols.length]; x.beginPath(); x.moveTo(cx - 24, cy - 26); x.lineTo(cx + 24, cy - 26); x.lineTo(cx + 28, cy - 4); x.lineTo(cx - 28, cy - 4); x.fill();
        x.fillStyle = 'rgba(255,255,255,0.7)'; x.beginPath(); x.arc(cx, cy - 15, 6, 0, TAU); x.fill();
      }
      // 書見台
      x.fillStyle = '#7a4a22'; x.fillRect(254, 440, 12, 46);
      lightWash(x, 0.16);
    },
    init(W) { W.pg = PAGES.map((_, i) => pageSprite(i)); W.cur = 0; W.flip = -1; W.next = 4; W.queue = 0; },
    sig(W) { W.queue = 3; Snd.page(); },
    dyn(x, W, dt) {
      W.next -= dt;
      if (W.flip < 0 && (W.next < 0 || W.queue > 0)) { W.flip = 0; if (W.queue > 0) W.queue--; else W.next = 4.5; }
      const n = W.pg.length, cx = 260, top = 352;
      const L = W.pg[(W.cur * 2) % n], Rr = W.pg[(W.cur * 2 + 1) % n];
      const NL = W.pg[(W.cur * 2 + 2) % n], NR = W.pg[(W.cur * 2 + 3) % n];
      x.save(); x.translate(cx, top);
      shadow(x, 0, BH + 8, 90, 8, 0.25);
      x.fillStyle = '#c8302a'; rr(x, -BW - 8, -4, BW * 2 + 16, BH + 10, 4); x.fill();
      x.drawImage(L, -BW, 0, BW, BH);
      x.drawImage(W.flip >= 0 ? NR : Rr, 0, 0, BW, BH);
      if (W.flip >= 0) {
        W.flip += dt / 0.7;
        const p = ease(Math.min(1, W.flip));
        const c = Math.cos(p * Math.PI);
        if (c > 0) { x.save(); x.scale(c, 1); x.drawImage(Rr, 0, 0, BW, BH); x.restore(); }
        else { x.save(); x.scale(c, 1); x.drawImage(NL, 0, 0, BW, BH); x.restore(); }
        x.fillStyle = `rgba(0,0,0,${0.15 * Math.sin(p * Math.PI)})`; x.fillRect(Math.min(0, c * BW), 0, Math.abs(c * BW), BH);
        if (W.flip >= 1) { W.flip = -1; W.cur++; if (W.queue > 0) Snd.page(); }
      }
      x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(-1.5, 0, 3, BH);
      x.restore();
    },
  };
})();

// ===== 5: ケーキ屋さん =====
(function () {
  function slice(x, X, Y, s, c) {
    x.save(); x.translate(X, Y); x.scale(s, s);
    shadow(x, 0, 2, 22, 4, 0.25);
    x.fillStyle = c.side; x.beginPath(); x.moveTo(-18, -22); x.lineTo(16, -26); x.lineTo(18, 0); x.lineTo(-18, 0); x.fill();
    x.fillStyle = c.layer; x.fillRect(-18, -16, 36, 4); x.fillRect(-18, -8, 36, 3);
    x.fillStyle = c.top; x.beginPath(); x.moveTo(-18, -22); x.lineTo(16, -26); x.lineTo(8, -32); x.lineTo(-14, -29); x.fill();
    if (c.berry) { x.fillStyle = '#fff'; x.beginPath(); x.arc(0, -30, 5, 0, TAU); x.fill(); x.fillStyle = '#e01828'; x.beginPath(); x.moveTo(0, -42); x.bezierCurveTo(7, -42, 7, -34, 0, -30); x.bezierCurveTo(-7, -34, -7, -42, 0, -42); x.fill(); }
    x.restore();
  }
  const KINDS = [
    { side: '#fff8ec', layer: '#f2c86a', top: '#ffffff', berry: true },
    { side: '#5a3420', layer: '#8a5a3a', top: '#3e2214', berry: false },
    { side: '#fff0f4', layer: '#f6a0b8', top: '#ffd6e2', berry: true },
  ];
  function puff(x, X, Y) {
    shadow(x, X, Y + 1, 16, 3, 0.2);
    x.fillStyle = rg(x, X, Y - 12, 2, 18, [[0, '#ffd88a'], [0.7, '#e0a040'], [1, '#b07020']], X - 4, Y - 18);
    x.beginPath(); x.ellipse(X, Y - 10, 16, 12, 0, 0, TAU); x.fill();
    x.fillStyle = '#fffaf0'; x.fillRect(X - 14, Y - 11, 28, 3);
    x.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(X - 8 + i * 4, Y - 20 + (i % 2), 1, 0, TAU); x.fill(); }
  }
  function pudding(x, X, Y) {
    shadow(x, X, Y + 1, 16, 3, 0.2);
    x.fillStyle = 'rgba(255,255,255,0.6)'; x.beginPath(); x.moveTo(X - 14, Y - 26); x.lineTo(X + 14, Y - 26); x.lineTo(X + 11, Y); x.lineTo(X - 11, Y); x.fill();
    x.fillStyle = '#ffd86a'; x.beginPath(); x.moveTo(X - 13, Y - 18); x.lineTo(X + 13, Y - 18); x.lineTo(X + 11, Y - 1); x.lineTo(X - 11, Y - 1); x.fill();
    x.fillStyle = '#9a4a12'; x.beginPath(); x.ellipse(X, Y - 18, 13, 3, 0, 0, TAU); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y - 22, 5, 0, TAU); x.fill();
  }
  function tart(x, X, Y) {
    shadow(x, X, Y + 1, 20, 3, 0.2);
    x.fillStyle = '#d89a50'; x.beginPath(); x.ellipse(X, Y - 6, 20, 7, 0, 0, TAU); x.fill(); x.fillRect(X - 20, Y - 10, 40, 6);
    x.fillStyle = '#c07a30'; x.beginPath(); x.ellipse(X, Y - 11, 20, 7, 0, 0, TAU); x.fill();
    const fr = ['#e01828', '#f6a21a', '#4ab04a', '#7a3aa8', '#e01828', '#ffd21a'];
    for (let i = 0; i < 6; i++) { x.fillStyle = fr[i]; x.beginPath(); x.arc(X - 12 + (i % 3) * 12, Y - 13 + Math.floor(i / 3) * 4, 4.5, 0, TAU); x.fill(); }
  }
  WORLD[5] = {
    tint: [255, 228, 232],
    bg(x) {
      room(x, { wall: ['#fff4f4', '#f8e4e6'], floor: ['#ece8e6', '#f8f6f4'], grout: 'rgba(150,130,130,0.08)' });
      // 壁の棚とケーキ箱
      x.fillStyle = '#ffffff'; x.fillRect(40, 196, OW - 80, 8); x.fillStyle = 'rgba(0,0,0,0.08)'; x.fillRect(40, 204, OW - 80, 5);
      const bc = ['#ffd6e2', '#d6f0ff', '#fff2c0', '#e6dcff', '#d8f6e0'];
      for (let i = 0; i < 5; i++) { x.fillStyle = bc[i]; rr(x, 56 + i * 86, 150, 64, 46, 3); x.fill(); x.fillStyle = 'rgba(200,60,90,0.5)'; x.fillRect(56 + i * 86 + 29, 150, 6, 46); x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(56 + i * 86, 150, 64, 5); }
      // ショーケース
      shadow(x, OW / 2, 604, 260, 16, 0.3);
      x.fillStyle = lg(x, 0, 540, 0, 600, [[0, '#ffffff'], [1, '#e4dcd8']]); x.fillRect(24, 540, OW - 48, 60);
      x.fillStyle = 'rgba(180,140,120,0.35)'; x.fillRect(24, 540, OW - 48, 3);
      x.fillStyle = lg(x, 0, 300, 0, 540, [[0, '#fbfcff'], [1, '#eef3f8']]); x.fillRect(30, 300, OW - 60, 240);
      x.fillStyle = 'rgba(255,255,255,0.95)'; x.fillRect(30, 300, OW - 60, 6);
      for (const sy of [420, 532]) { x.fillStyle = 'rgba(220,230,240,0.9)'; x.fillRect(34, sy, OW - 68, 5); x.fillStyle = 'rgba(120,140,160,0.25)'; x.fillRect(34, sy + 5, OW - 68, 2); }
      for (let i = 0; i < 7; i++) slice(x, 66 + i * 64, 418, 1.05, KINDS[i % 3]);
      for (let i = 0; i < 3; i++) puff(x, 70 + i * 44, 530);
      for (let i = 0; i < 2; i++) pudding(x, 220 + i * 40, 530);
      for (let i = 0; i < 3; i++) tart(x, 340 + i * 50, 530);
      // 上の台
      x.fillStyle = lg(x, 0, 290, 0, 302, [[0, '#ffffff'], [1, '#d8d4d0']]); x.fillRect(24, 290, OW - 48, 12);
      lightWash(x, 0.14);
    },
    init(W) { W.a = 0; W.spin = 0; W.sp = []; },
    sig(W) { W.spin = 3; Snd.twinkle(); for (let i = 0; i < 10; i++) W.sp.push({ x: rnd(50, 470), y: rnd(310, 520), t: -i * 0.12 }); },
    dyn(x, W, dt) {
      W.spin = Math.max(0, W.spin - dt);
      W.a += dt * (0.35 + (W.spin > 0 ? 1.4 * Math.min(1, W.spin) : 0));
      // 回転台のホールケーキ
      const cx = 260, cy = 262;
      shadow(x, cx, 290, 70, 8, 0.3);
      x.fillStyle = lg(x, 0, 276, 0, 290, [[0, '#f4f4f4'], [1, '#b8b8b8']]); x.beginPath(); x.ellipse(cx, 282, 66, 12, 0, 0, TAU); x.fill(); x.fillRect(cx - 8, 282, 16, 8);
      x.fillStyle = lg(x, cx - 56, 0, cx + 56, 0, [[0, '#efe4d4'], [0.35, '#ffffff'], [1, '#e8dccc']]);
      x.beginPath(); x.ellipse(cx, 270, 56, 12, 0, 0, Math.PI); x.lineTo(cx - 56, 228); x.ellipse(cx, 228, 56, 12, 0, Math.PI, 0, true); x.fill();
      x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx, 228, 56, 12, 0, 0, TAU); x.fill();
      const items = [];
      for (let i = 0; i < 8; i++) { const a = W.a + i * TAU / 8; items.push({ a, z: Math.sin(a) }); }
      items.sort((p, q) => p.z - q.z);
      for (const it of items) {
        const px = cx + Math.cos(it.a) * 44, py = 228 + Math.sin(it.a) * 9;
        const s = 1 + it.z * 0.08;
        x.fillStyle = '#ffffff'; x.beginPath(); x.arc(px, py - 2, 6 * s, 0, TAU); x.fill();
        x.fillStyle = rg(x, px, py - 10, 1, 9, [[0, '#ff7a7a'], [1, '#c8101e']], px - 2, py - 13);
        x.beginPath(); x.moveTo(px, py - 18 * s); x.bezierCurveTo(px + 7 * s, py - 18 * s, px + 7 * s, py - 8 * s, px, py - 4 * s); x.bezierCurveTo(px - 7 * s, py - 8 * s, px - 7 * s, py - 18 * s, px, py - 18 * s); x.fill();
        x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.arc(px - 2, py - 13 * s, 1.5, 0, TAU); x.fill();
      }
      // ガラス
      glare(x, 30, 300, OW - 60, 240, 0.12);
      x.strokeStyle = 'rgba(200,210,220,0.9)'; x.lineWidth = 3; x.strokeRect(30, 300, OW - 60, 240);
      for (let i = W.sp.length - 1; i >= 0; i--) {
        const p = W.sp[i]; p.t += dt; if (p.t < 0) continue; if (p.t > 0.9) { W.sp.splice(i, 1); continue; }
        const a = Math.sin(Math.PI * p.t / 0.9); x.fillStyle = `rgba(255,255,255,${a})`; sparkleShape(x, p.x, p.y, 10 * a); x.fill();
      }
      if (Math.random() < dt * 0.6) W.sp.push({ x: rnd(50, 470), y: rnd(310, 520), t: 0 });
    },
  };
})();

// ===== 6: 熱帯魚売り場 =====
(function () {
  const TANKS = [[40, 104, 210, 150], [270, 104, 210, 150], [40, 282, 440, 190]];
  function fish(x, f, t) {
    x.save(); x.translate(f.x, f.y); x.scale(f.vx < 0 ? 1 : -1, 1); x.scale(f.s, f.s);
    const w = Math.sin(t * 8 + f.ph) * 0.25;
    if (f.k === 0) { // ネオンテトラ
      x.fillStyle = '#c8d8e8'; x.beginPath(); x.ellipse(0, 0, 9, 3.6, 0, 0, TAU); x.fill();
      x.fillStyle = '#20e0ff'; x.fillRect(-8, -1.6, 13, 1.6); x.fillStyle = '#ff3040'; x.fillRect(-2, 0.2, 9, 1.8);
      x.fillStyle = '#c8d8e8'; x.beginPath(); x.moveTo(8, 0); x.lineTo(13, -3 + w * 4); x.lineTo(13, 3 + w * 4); x.fill();
    } else if (f.k === 1) { // 金魚
      x.fillStyle = 'rgba(255,140,60,0.75)'; x.beginPath(); x.moveTo(8, 0); x.quadraticCurveTo(22, -12 + w * 8, 24, -2 + w * 6); x.quadraticCurveTo(22, 12 + w * 8, 8, 0); x.fill();
      x.fillStyle = rg(x, 0, 0, 1, 12, [[0, '#ffc060'], [1, '#e8480e']], -3, -3); x.beginPath(); x.ellipse(0, 0, 11, 8, 0, 0, TAU); x.fill();
      x.fillStyle = '#111'; x.beginPath(); x.arc(-6, -2, 1.6, 0, TAU); x.fill();
    } else if (f.k === 2) { // エンゼル
      x.fillStyle = '#e8e4d8'; x.beginPath(); x.moveTo(-10, 0); x.quadraticCurveTo(0, -24, 8, -2); x.lineTo(14, -6 + w * 3); x.lineTo(14, 6 + w * 3); x.lineTo(8, 2); x.quadraticCurveTo(0, 24, -10, 0); x.fill();
      x.strokeStyle = '#3a3a3a'; x.lineWidth = 2; x.beginPath(); x.moveTo(-2, -12); x.lineTo(-2, 12); x.moveTo(5, -8); x.lineTo(5, 8); x.stroke();
      x.fillStyle = '#111'; x.beginPath(); x.arc(-6, -1, 1.3, 0, TAU); x.fill();
    } else { // カクレクマノミ風
      x.fillStyle = '#ff7a10'; x.beginPath(); x.ellipse(0, 0, 11, 6, 0, 0, TAU); x.fill();
      x.beginPath(); x.moveTo(9, 0); x.lineTo(15, -5 + w * 3); x.lineTo(15, 5 + w * 3); x.fill();
      x.fillStyle = '#fff'; x.fillRect(-5, -5.5, 3, 11); x.fillRect(3, -4.5, 2.6, 9);
      x.fillStyle = '#111'; x.beginPath(); x.arc(-7, -1, 1.3, 0, TAU); x.fill();
    }
    x.restore();
  }
  WORLD[6] = {
    tint: [200, 235, 255],
    bg(x) {
      room(x, { wall: ['#f2f8fc', '#e0ecf4'], floor: ['#d8dde2', '#eceff2'] });
      // ラック
      x.fillStyle = '#5a6068'; x.fillRect(30, 94, OW - 60, 8); x.fillRect(30, 262, OW - 60, 10); x.fillRect(30, 472, OW - 60, 10);
      x.fillRect(30, 94, 8, 500); x.fillRect(OW - 38, 94, 8, 500); x.fillRect(255, 94, 10, 178);
      shadow(x, OW / 2, 600, 250, 12, 0.3);
      x.fillStyle = lg(x, 0, 482, 0, 596, [[0, '#f4f2ee'], [1, '#d8d4cc']]); x.fillRect(30, 482, OW - 60, 114);
      x.fillStyle = 'rgba(0,0,0,0.08)'; x.fillRect(30, 482, OW - 60, 4); x.fillRect(258, 492, 4, 100);
      x.fillStyle = '#c8c4bc'; rr(x, 230, 530, 18, 5, 2); x.fill(); rr(x, 272, 530, 18, 5, 2); x.fill();
      for (const [tx, ty, tw, th] of TANKS) {
        x.fillStyle = lg(x, 0, ty, 0, ty + th, [[0, '#bff2ff'], [0.5, '#62cbe8'], [1, '#2a9ac0']]); x.fillRect(tx, ty, tw, th);
        x.fillStyle = rg(x, tx + tw / 2, ty, 4, tw * 0.7, [[0, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]); x.fillRect(tx, ty, tw, th);
        // 砂
        const R = seeded(tx + ty);
        x.fillStyle = lg(x, 0, ty + th - 22, 0, ty + th, [[0, '#f2e4c0'], [1, '#d8c498']]);
        x.beginPath(); x.moveTo(tx, ty + th - 14); x.quadraticCurveTo(tx + tw / 2, ty + th - 26, tx + tw, ty + th - 12); x.lineTo(tx + tw, ty + th); x.lineTo(tx, ty + th); x.fill();
        for (let i = 0; i < tw / 3; i++) { x.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.6)' : 'rgba(140,110,60,0.4)'; x.beginPath(); x.arc(tx + R() * tw, ty + th - 2 - R() * 12, 1.4, 0, TAU); x.fill(); }
        // 石
        x.fillStyle = rg(x, tx + tw * 0.2, ty + th - 18, 2, 18, [[0, '#a8a8a0'], [1, '#5a5a58']]); x.beginPath(); x.ellipse(tx + tw * 0.2, ty + th - 14, 18, 11, 0, 0, TAU); x.fill();
        // ライト
        x.fillStyle = '#2a2e34'; x.fillRect(tx - 2, ty - 6, tw + 4, 7); x.fillStyle = '#ffffff'; x.fillRect(tx + 6, ty, tw - 12, 2);
      }
      lightWash(x, 0.1);
    },
    init(W) {
      W.f = []; W.b = []; W.burst = 0; W.next = 5;
      TANKS.forEach(([tx, ty, tw, th], ti) => {
        const n = ti === 2 ? 9 : 5;
        for (let i = 0; i < n; i++) {
          const k = ti === 0 ? 0 : ti === 1 ? (i % 2 ? 2 : 3) : [1, 1, 0, 0, 0, 2, 3, 1, 0][i];
          W.f.push({ ti, k, x: tx + 20 + Math.random() * (tw - 40), y: ty + 20 + Math.random() * (th - 60), vx: (Math.random() < 0.5 ? -1 : 1) * rnd(14, 30), ph: Math.random() * 6, s: k === 0 ? 1.1 : 1.3, ty: 0 });
        }
      });
      W.f.forEach(f => f.ty = f.y);
    },
    sig(W) { W.burst = 2.2; Snd.bubbles(); W.f.forEach(f => f.vx *= 2.2); },
    dyn(x, W, dt) {
      const t = W.t;
      W.next -= dt; if (W.next < 0) { W.next = 9 + Math.random() * 3; W.burst = 1.0; Snd.bubbles(); }
      W.burst = Math.max(0, W.burst - dt);
      TANKS.forEach(([tx, ty, tw, th], ti) => {
        x.save(); x.beginPath(); x.rect(tx, ty, tw, th); x.clip();
        // 水草
        const pl = ti === 2 ? [tx + 60, tx + 140, tx + 330, tx + 400] : [tx + 170, tx + 40];
        pl.forEach((px, j) => {
          for (let k = 0; k < 4; k++) {
            const sw = Math.sin(t * 1.2 + j + k) * 8;
            x.strokeStyle = k % 2 ? '#3aa04a' : '#5ac05a'; x.lineWidth = 5; x.lineCap = 'round';
            const h = th * (0.45 + k * 0.08);
            x.beginPath(); x.moveTo(px + k * 6 - 9, ty + th - 10); x.quadraticCurveTo(px + k * 6 - 9 + sw, ty + th - h * 0.6, px + k * 6 - 9 + sw * 1.6, ty + th - h); x.stroke();
          }
        });
        for (const f of W.f) {
          if (f.ti !== ti) continue;
          f.x += f.vx * dt; f.y = f.ty + Math.sin(t * 0.9 + f.ph) * 6;
          const sp = Math.abs(f.vx); if (sp > 32) f.vx *= 1 - dt * 0.8;
          if (f.x < tx + 16) { f.x = tx + 16; f.vx = Math.abs(f.vx); }
          if (f.x > tx + tw - 16) { f.x = tx + tw - 16; f.vx = -Math.abs(f.vx); }
          fish(x, f, t);
        }
        // 泡
        const bx = tx + tw - 30;
        if (Math.random() < dt * (W.burst > 0 ? 30 : 5)) W.b.push({ x: bx + rnd(-4, 4), y: ty + th - 14, r: rnd(1.5, 4), ti });
        x.restore();
      });
      x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 1.2;
      for (let i = W.b.length - 1; i >= 0; i--) {
        const b = W.b[i]; const T = TANKS[b.ti]; b.y -= dt * (40 + b.r * 10); b.x += Math.sin(b.y * 0.1) * 0.3;
        if (b.y < T[1] + 4) { W.b.splice(i, 1); continue; }
        x.fillStyle = 'rgba(255,255,255,0.25)'; x.beginPath(); x.arc(b.x, b.y, b.r, 0, TAU); x.fill(); x.stroke();
      }
      for (const [tx, ty, tw, th] of TANKS) {
        x.fillStyle = `rgba(255,255,255,${0.06 + 0.04 * Math.sin(t * 0.8 + tx)})`;
        for (let i = 0; i < 3; i++) { const yy = ty + 6 + i * 4; x.fillRect(tx, yy + Math.sin(t * 2 + i + tx) * 2, tw, 2); }
        glare(x, tx, ty, tw, th, 0.1);
      }
    },
  };
})();

// ===== 7: 屋上 =====
(function () {
  function cloudSprite(seed) {
    const R = seeded(seed);
    return sprite(220, 90, WK, (x) => {
      for (let i = 0; i < 9; i++) {
        const cx = 40 + R() * 140, cy = 50 + R() * 16 - (cx > 70 && cx < 150 ? 14 : 0), r = 22 + R() * 18;
        x.fillStyle = rg(x, cx, cy, 2, r, [[0, 'rgba(255,255,255,1)'], [0.7, 'rgba(255,255,255,0.9)'], [1, 'rgba(255,255,255,0)']], cx - 5, cy - 10);
        x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
      }
      x.fillStyle = 'rgba(200,215,235,0.35)'; x.beginPath(); x.ellipse(110, 72, 80, 10, 0, 0, TAU); x.fill();
    });
  }
  function balloonSprite(c) {
    return sprite(60, 110, WK, (x) => {
      x.strokeStyle = 'rgba(80,80,80,0.6)'; x.lineWidth = 1; x.beginPath(); x.moveTo(30, 66); x.quadraticCurveTo(24, 86, 32, 108); x.stroke();
      x.fillStyle = rg(x, 30, 32, 2, 30, [[0, c[0]], [0.6, c[1]], [1, c[2]]], 22, 22);
      x.beginPath(); x.moveTo(30, 64); x.bezierCurveTo(12, 54, 4, 36, 6, 24); x.bezierCurveTo(10, 4, 50, 4, 54, 24); x.bezierCurveTo(56, 36, 48, 54, 30, 64); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.ellipse(20, 22, 4, 8, 0.5, 0, TAU); x.fill();
    });
  }
  const BC = [['#ff9a9a', '#e8202e', '#9a0a14'], ['#9ad0ff', '#2a8ae0', '#104a90'], ['#fff09a', '#f6c21a', '#b08808'], ['#a8f0a8', '#3ab04a', '#1a702a'], ['#ffc8f0', '#e050b0', '#902070'], ['#ffd0a0', '#f68a1a', '#a85008']];
  WORLD[7] = {
    tint: [235, 248, 255],
    bg(x) {
      x.fillStyle = lg(x, 0, 0, 0, 380, [[0, '#4aa8f0'], [0.6, '#8ccaf6'], [1, '#d6ecfa']]); x.fillRect(0, 0, OW, 400);
      x.fillStyle = rg(x, 80, 60, 4, 200, [[0, 'rgba(255,255,240,0.9)'], [0.15, 'rgba(255,255,230,0.5)'], [1, 'rgba(255,255,230,0)']]); x.fillRect(0, 0, OW, 400);
      // 遠くの山と街
      x.fillStyle = 'rgba(150,180,205,0.7)'; x.beginPath(); x.moveTo(0, 330); x.quadraticCurveTo(120, 270, 230, 320); x.quadraticCurveTo(340, 280, 520, 318); x.lineTo(520, 400); x.lineTo(0, 400); x.fill();
      const R = seeded(77);
      for (let i = 0; i < 26; i++) {
        const w = 18 + R() * 30, h = 30 + R() * 80, bx = i * 21 - 10 + R() * 8;
        x.fillStyle = `rgb(${190 + R() * 30 | 0},${205 + R() * 25 | 0},${222 + R() * 20 | 0})`; x.fillRect(bx, 380 - h, w, h + 20);
        x.fillStyle = 'rgba(255,255,255,0.5)'; for (let wy = 380 - h + 6; wy < 375; wy += 9) for (let wx = bx + 3; wx < bx + w - 4; wx += 7) x.fillRect(wx, wy, 3, 4);
      }
      // 床
      x.fillStyle = lg(x, 0, 392, 0, OH, [[0, '#9ccf7a'], [1, '#6fae4c']]); x.fillRect(0, 392, OW, OH - 392);
      x.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 300; i++) x.fillRect(R() * OW, 392 + R() * 260, 2, 1);
      // 植木
      for (const [px, py, s] of [[40, 440, 1.2], [480, 440, 1.2]]) {
        shadow(x, px, py + 4, 34 * s, 6, 0.3);
        x.fillStyle = lg(x, px - 24 * s, 0, px + 24 * s, 0, [[0, '#b0a090'], [0.5, '#e0d4c4'], [1, '#a09080']]); x.fillRect(px - 24 * s, py - 40 * s, 48 * s, 40 * s);
        x.fillStyle = '#6a4a2a'; x.fillRect(px - 3, py - 70 * s, 6, 32 * s);
        x.fillStyle = rg(x, px, py - 90 * s, 4, 40 * s, [[0, '#8ad86a'], [1, '#2e7a2a']], px - 10, py - 104 * s); x.beginPath(); x.arc(px, py - 92 * s, 34 * s, 0, TAU); x.fill();
      }
      // フェンス
      x.fillStyle = '#ffffff'; x.fillRect(0, 300, OW, 6); x.fillRect(0, 386, OW, 6);
      x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 1.2;
      for (let i = -10; i < 60; i++) { x.beginPath(); x.moveTo(i * 14, 306); x.lineTo(i * 14 + 80, 386); x.stroke(); x.beginPath(); x.moveTo(i * 14 + 80, 306); x.lineTo(i * 14, 386); x.stroke(); }
      for (let i = 0; i < 7; i++) { x.fillStyle = lg(x, i * 86 + 2, 0, i * 86 + 10, 0, [[0, '#d8dde2'], [1, '#ffffff']]); x.fillRect(i * 86 + 2, 292, 8, 104); }
      // ベンチ
      shadow(x, 260, 446, 70, 6, 0.25);
      x.fillStyle = '#8a5a2e'; x.fillRect(200, 424, 120, 7); x.fillRect(200, 410, 120, 6); x.fillStyle = '#555'; x.fillRect(206, 430, 5, 16); x.fillRect(309, 430, 5, 16);
    },
    init(W) {
      W.cl = [cloudSprite(3), cloudSprite(9), cloudSprite(21)];
      W.cx = [40, 260, 470]; W.cy = [40, 110, 190];
      W.birds = []; W.next = 6; W.bal = BC.map(c => balloonSprite(c)); W.rise = []; W.rb = 0;
    },
    sig(W) { Snd.birds(); for (let i = 0; i < 5; i++) W.birds.push({ x: -30 - i * 26, y: 120 + (i % 2) * 18 + i * 6, t: rnd(0, 3) }); },
    dyn(x, W, dt) {
      const t = W.t;
      for (let i = 0; i < 3; i++) {
        W.cx[i] += dt * (6 + i * 3); if (W.cx[i] > OW + 120) W.cx[i] = -240;
        x.drawImage(W.cl[i], W.cx[i], W.cy[i], 220 * (1 - i * 0.12), 90 * (1 - i * 0.12));
      }
      // 虹（フィナーレ）
      if (W.finale) {
        W.rb = Math.min(1, W.rb + dt * 0.45);
        x.save(); x.globalAlpha = W.rb * 0.55;
        ['#ff3a3a', '#ff9a1a', '#ffe21a', '#4ac04a', '#3a8ae0', '#8a4ad0'].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 10; x.beginPath(); x.arc(260, 420, 250 - i * 10, Math.PI, TAU); x.stroke(); });
        x.restore();
        if (W.rb > 0.9 && Math.random() < dt * 1.6) W.rise.push({ x: rnd(20, 500), y: OH + 20, k: Math.floor(Math.random() * BC.length), ph: rnd(0, 6), sp: rnd(50, 80) });
      } else W.rb = Math.max(0, W.rb - dt * 0.5);
      W.next -= dt; if (W.next < 0) { W.next = 10 + Math.random() * 4; W.birds.push({ x: -30, y: rnd(60, 160), t: 0 }, { x: -60, y: rnd(60, 160), t: 1 }); }
      x.strokeStyle = '#4a5560'; x.lineWidth = 2.2; x.lineCap = 'round';
      for (let i = W.birds.length - 1; i >= 0; i--) {
        const b = W.birds[i]; b.t += dt; b.x += dt * 70; b.y += Math.sin(b.t * 2) * 0.2;
        if (b.x > OW + 40) { W.birds.splice(i, 1); continue; }
        const f = Math.sin(b.t * 12) * 6;
        x.beginPath(); x.moveTo(b.x - 10, b.y - f); x.quadraticCurveTo(b.x - 4, b.y - 4, b.x, b.y); x.quadraticCurveTo(b.x + 4, b.y - 4, b.x + 10, b.y - f); x.stroke();
      }
      // 子ども用の乗り物（ゆらゆら）
      const rk = Math.sin(t * 2.2) * 0.05;
      x.save(); x.translate(390, 560);
      shadow(x, 0, 6, 80, 10, 0.3);
      x.fillStyle = lg(x, 0, -10, 0, 8, [[0, '#ffe066'], [1, '#c8a020']]); rr(x, -66, -10, 132, 16, 6); x.fill();
      x.rotate(rk);
      x.fillStyle = lg(x, 0, -80, 0, -10, [[0, '#ff6a5a'], [1, '#c01a1a']]);
      x.beginPath(); x.moveTo(-60, -14); x.lineTo(-58, -48); x.quadraticCurveTo(-40, -58, -20, -56); x.lineTo(-6, -84); x.lineTo(34, -84); x.lineTo(46, -56); x.quadraticCurveTo(62, -52, 62, -36); x.lineTo(60, -14); x.closePath(); x.fill();
      x.fillStyle = '#d0ecff'; x.beginPath(); x.moveTo(0, -78); x.lineTo(30, -78); x.lineTo(40, -58); x.lineTo(-8, -58); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(-56, -46, 112, 4);
      x.fillStyle = '#ffe9a0'; x.beginPath(); x.arc(56, -40, 6, 0, TAU); x.fill();
      x.fillStyle = '#222'; for (const wx of [-36, 36]) { x.beginPath(); x.arc(wx, -14, 13, 0, TAU); x.fill(); x.fillStyle = '#ccc'; x.beginPath(); x.arc(wx, -14, 5, 0, TAU); x.fill(); x.fillStyle = '#222'; }
      x.restore();
      // 風船
      for (let i = W.rise.length - 1; i >= 0; i--) {
        const b = W.rise[i]; b.y -= dt * b.sp; b.ph += dt;
        if (b.y < -120) { W.rise.splice(i, 1); continue; }
        x.drawImage(W.bal[b.k], b.x - 30 + Math.sin(b.ph * 1.5) * 8, b.y, 60, 110);
      }
    },
  };
})();
