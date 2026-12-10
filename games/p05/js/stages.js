// ---------- 面（ステージ）：公園 → 庭 → 子ども部屋 → リビング ----------
'use strict';

// 小物
const Prop = {
  bench(ctx, x, y) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ell(ctx, x, y + 2, 80, 6); ctx.fill();
    ctx.fillStyle = '#3b4a52';
    [-62, 56].forEach(dx => { rr(ctx, x + dx, y - 36, 7, 36, 2); ctx.fill(); rr(ctx, x + dx - 4, y - 74, 6, 40, 2); ctx.fill(); });
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = lin(ctx, 0, y - 40 + i * 6, 0, y - 34 + i * 6, [0, '#c98f55', 1, '#94612f']);
      rr(ctx, x - 74, y - 42 + i * 5, 148, 5, 2); ctx.fill();
    }
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = lin(ctx, 0, y - 80 + i * 12, 0, y - 72 + i * 12, [0, '#d09a60', 1, '#9a6633']);
      rr(ctx, x - 74, y - 80 + i * 12, 148, 8, 2); ctx.fill();
    }
  },
  lamp(ctx, x, y, h) {
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ell(ctx, x, y + 2, 18, 4); ctx.fill();
    ctx.fillStyle = lin(ctx, x - 5, 0, x + 5, 0, [0, '#22413a', 0.5, '#4d7a6c', 1, '#1d3832']);
    ctx.fillRect(x - 4, y - h, 8, h); rr(ctx, x - 9, y - 14, 18, 14, 3); ctx.fill();
    ctx.fillStyle = '#2b4b43'; ctx.beginPath(); ctx.moveTo(x - 16, y - h); ctx.lineTo(x + 16, y - h); ctx.lineTo(x + 8, y - h - 14); ctx.lineTo(x - 8, y - h - 14); ctx.fill();
    ctx.fillStyle = 'rgba(255,248,220,0.85)'; ctx.fillRect(x - 11, y - h + 1, 22, 26);
    ctx.fillStyle = '#2b4b43'; ctx.fillRect(x - 14, y - h + 26, 28, 5);
  },
  bush(ctx, x, y, s, seed) {
    const R = rng(seed);
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ell(ctx, x, y + 2, 60 * s, 8 * s); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const bx = x + (R() - 0.5) * 80 * s, by = y - 18 * s - R() * 26 * s, r = (22 + R() * 14) * s;
      ctx.fillStyle = rad(ctx, bx - r * 0.3, by - r * 0.4, 2, r * 1.2, [0, '#95d26a', 0.6, '#4f9b3c', 1, '#2f6e2b']);
      ell(ctx, bx, by, r, r * 0.85); ctx.fill();
    }
  },
  tulip(ctx, x, y, s, c) {
    ctx.strokeStyle = '#4f9a3a'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 26 * s); ctx.stroke();
    ctx.fillStyle = '#5daf47'; ell(ctx, x - 5 * s, y - 10 * s, 3 * s, 9 * s, -0.3); ctx.fill();
    ctx.fillStyle = lin(ctx, x - 7 * s, 0, x + 7 * s, 0, [0, c, 0.5, '#ffffff', 0.6, c, 1, c]);
    ctx.beginPath(); ctx.moveTo(x - 7 * s, y - 34 * s); ctx.lineTo(x - 3.5 * s, y - 29 * s); ctx.lineTo(x, y - 35 * s);
    ctx.lineTo(x + 3.5 * s, y - 29 * s); ctx.lineTo(x + 7 * s, y - 34 * s);
    ctx.quadraticCurveTo(x + 8 * s, y - 22 * s, x, y - 22 * s); ctx.quadraticCurveTo(x - 8 * s, y - 22 * s, x - 7 * s, y - 34 * s); ctx.fill();
  },
  bricks(ctx, x, y, w, h, seed) {
    const R = rng(seed);
    ctx.fillStyle = '#d7cbb9'; ctx.fillRect(x, y, w, h);
    const bh = 20, bw = 40;
    for (let r = 0; r * bh < h; r++) {
      const off = r % 2 ? -bw / 2 : 0;
      for (let c = off; c < w; c += bw) {
        const bx = Math.max(x, x + c + 1.5), ex = Math.min(x + w, x + c + bw - 1.5);
        if (ex <= bx) continue;
        const k = R();
        ctx.fillStyle = k < 0.33 ? '#b85640' : k < 0.66 ? '#c6684b' : '#a64a36';
        ctx.fillRect(bx, y + r * bh + 1.5, ex - bx, bh - 3);
        ctx.fillStyle = 'rgba(255,220,200,0.12)'; ctx.fillRect(bx, y + r * bh + 1.5, ex - bx, 3);
        ctx.fillStyle = 'rgba(60,20,10,0.12)'; ctx.fillRect(bx, y + r * bh + bh - 5, ex - bx, 3.5);
      }
    }
    ctx.fillStyle = lin(ctx, x, 0, x + w, 0, [0, 'rgba(255,240,220,0.15)', 0.2, 'rgba(0,0,0,0)', 0.8, 'rgba(0,0,0,0)', 1, 'rgba(40,10,0,0.25)']);
    ctx.fillRect(x, y, w, h);
  },
  fence(ctx, x0, x1, y, h, c0, c1) {
    ctx.fillStyle = c1; ctx.fillRect(x0, y - h * 0.75, x1 - x0, 8); ctx.fillRect(x0, y - h * 0.3, x1 - x0, 8);
    for (let x = x0; x < x1; x += 26) {
      ctx.fillStyle = lin(ctx, x, 0, x + 22, 0, [0, c1, 0.4, c0, 1, c1]);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h + 8); ctx.lineTo(x + 11, y - h); ctx.lineTo(x + 22, y - h + 8); ctx.lineTo(x + 22, y); ctx.fill();
    }
  },
  wateringCan(ctx, x, y) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ell(ctx, x, y + 2, 34, 5); ctx.fill();
    ctx.fillStyle = lin(ctx, x - 25, 0, x + 25, 0, [0, '#2f8f6a', 0.4, '#6fd0a5', 1, '#23755a']);
    rr(ctx, x - 24, y - 40, 48, 40, 6); ctx.fill();
    ctx.strokeStyle = '#2f8f6a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 20, y - 14); ctx.lineTo(x + 50, y - 44); ctx.stroke();
    ctx.beginPath(); ctx.arc(x - 4, y - 44, 18, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#23755a'; ell(ctx, x + 52, y - 46, 6, 4, -0.8); ctx.fill();
  },
  ball(ctx, x, y, r) {
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ell(ctx, x + 4, y + r - 1, r * 0.9, r * 0.2); ctx.fill();
    const cols = ['#ff5a5a', '#ffffff', '#3fa0ff', '#ffffff', '#ffd23e', '#ffffff'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = cols[i];
      ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, i * TAU / 6 - 0.3, (i + 1) * TAU / 6 - 0.3); ctx.fill();
    }
    ctx.fillStyle = rad(ctx, x - r * 0.4, y - r * 0.4, 1, r * 1.3, [0, 'rgba(255,255,255,0.6)', 0.5, 'rgba(255,255,255,0)', 1, 'rgba(0,0,0,0.3)']);
    ell(ctx, x, y, r, r); ctx.fill();
  },
  blocks(ctx, x, y) {
    const cs = ['#ff6b6b', '#4dabf7', '#ffd43b', '#69db7c'];
    const pos = [[0, 0], [32, 0], [16, -30]];
    pos.forEach(([dx, dy], i) => {
      const c = cs[i];
      ctx.fillStyle = c; rr(ctx, x + dx, y + dy - 30, 30, 30, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x + dx + 2, y + dy - 28, 26, 5);
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(x + dx + 2, y + dy - 8, 26, 6);
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; rr(ctx, x + dx + 7, y + dy - 23, 16, 16, 2); ctx.stroke();
    });
  },
  bear(ctx, x, y) {
    const b0 = '#b07a4a', b1 = '#8a5a32', b2 = '#e7c39a';
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ell(ctx, x, y, 40, 6); ctx.fill();
    ctx.fillStyle = b1; ell(ctx, x - 22, y - 8, 12, 9); ctx.fill(); ell(ctx, x + 22, y - 8, 12, 9); ctx.fill();
    ctx.fillStyle = rad(ctx, x - 6, y - 40, 3, 34, [0, '#c99363', 1, b1]); ell(ctx, x, y - 30, 26, 28); ctx.fill();
    ctx.fillStyle = b2; ell(ctx, x, y - 26, 14, 15); ctx.fill();
    ctx.fillStyle = b1; ell(ctx, x - 24, y - 38, 9, 14, 0.4); ctx.fill(); ell(ctx, x + 24, y - 38, 9, 14, -0.4); ctx.fill();
    ctx.fillStyle = b1; ell(ctx, x - 16, y - 88, 9, 9); ctx.fill(); ell(ctx, x + 16, y - 88, 9, 9); ctx.fill();
    ctx.fillStyle = b2; ell(ctx, x - 16, y - 88, 4.5, 4.5); ctx.fill(); ell(ctx, x + 16, y - 88, 4.5, 4.5); ctx.fill();
    ctx.fillStyle = rad(ctx, x - 6, y - 76, 3, 26, [0, '#c99363', 1, b0]); ell(ctx, x, y - 70, 22, 20); ctx.fill();
    ctx.fillStyle = b2; ell(ctx, x, y - 63, 10, 7); ctx.fill();
    ctx.fillStyle = '#2a1d14'; ell(ctx, x - 8, y - 74, 2.6, 2.8); ctx.fill(); ell(ctx, x + 8, y - 74, 2.6, 2.8); ctx.fill();
    ell(ctx, x, y - 66, 3.4, 2.5); ctx.fill();
    ctx.fillStyle = '#ff7a8a'; ctx.beginPath(); ctx.moveTo(x - 10, y - 52); ctx.lineTo(x + 10, y - 52); ctx.lineTo(x, y - 44); ctx.fill();
  },
  books(ctx, x0, x1, y, seed) {
    const R = rng(seed); const cs = ['#d9534f', '#5bc0de', '#f0ad4e', '#5cb85c', '#8e6cc4', '#e8e2d0', '#2f6fb2'];
    let x = x0 + 6;
    while (x < x1 - 20) {
      const w = 10 + R() * 12, h = 50 + R() * 28;
      if (R() < 0.12) { x += 18; continue; }
      const c = cs[(R() * cs.length) | 0];
      ctx.fillStyle = lin(ctx, x, 0, x + w, 0, [0, c, 0.5, '#ffffff', 0.55, c, 1, c]);
      ctx.globalAlpha = 1; rr(ctx, x, y - h, w, h, 2); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(x, y - h + 8, w, 3); ctx.fillRect(x, y - 12, w, 3);
      x += w + 1.5;
    }
  },
  house(ctx, x, y, w, h, wall, roof) {
    ctx.fillStyle = wall; ctx.fillRect(x, y - h, w, h);
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(x - 20, y - h); ctx.lineTo(x + w / 2, y - h - w * 0.4); ctx.lineTo(x + w + 20, y - h); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x, y - h, w, 10);
    for (let i = 0; i < 2; i++) {
      const wx = x + w * (0.2 + i * 0.4);
      ctx.fillStyle = '#fdfdfb'; ctx.fillRect(wx - 4, y - h * 0.75 - 4, w * 0.22 + 8, h * 0.32 + 8);
      ctx.fillStyle = lin(ctx, 0, y - h * 0.75, 0, y - h * 0.43, [0, '#a9d4f5', 1, '#5f93c4']);
      ctx.fillRect(wx, y - h * 0.75, w * 0.22, h * 0.32);
    }
  },
  curtain(ctx, x, y, w, h, c0, c1, sway, dir) {
    ctx.fillStyle = lin(ctx, x, 0, x + w, 0, [0, c1, 0.25, c0, 0.5, c1, 0.75, c0, 1, c1]);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y);
    ctx.quadraticCurveTo(x + w + sway * dir, y + h * 0.6, x + w - dir * 8 + sway * 1.5 * dir, y + h);
    ctx.lineTo(x + dir * 4 + sway, y + h); ctx.quadraticCurveTo(x + sway * 0.5, y + h * 0.5, x, y); ctx.fill();
  },
};

// 雲・鳥・蝶を流す共通処理
function ambSky(ctx, E, t, sp, o) {
  const span = (E.x1 - E.x0) + 400;
  sp.clouds.forEach((c, i) => {
    const x = E.x0 - 300 + ((c.x0 + t * c.v) % span + span) % span;
    ctx.globalAlpha = c.a; ctx.drawImage(c.sp.c, x, c.y, c.sp.w, c.sp.h); ctx.globalAlpha = 1;
  });
  if (o && o.birds) {
    const bt = (t % 26) / 26;
    if (bt < 0.6) {
      const k = bt / 0.6, bx = lerp(E.x1 + 40, E.x0 - 80, k), by = o.birdY + Math.sin(k * 7) * 18;
      Art.bird(ctx, bx, by, t, 1); Art.bird(ctx, bx + 32, by + 14, t + 0.4, 0.8); Art.bird(ctx, bx + 58, by - 6, t + 0.8, 0.7);
    }
  }
}
function ambButterflies(ctx, t, list) {
  list.forEach((b, i) => {
    const x = b.x + Math.sin(t * 0.37 + i * 2) * b.rx + Math.sin(t * 1.3 + i) * 12;
    const y = b.y + Math.sin(t * 0.61 + i) * b.ry + Math.cos(t * 2.1 + i) * 6;
    Art.butterfly(ctx, x, y, t + i, b.c1, b.c2);
  });
}
function makeClouds(q, list) {
  return list.map((c, i) => ({ sp: Art.makeCloud(q, 100 + i * 7, c.s), x0: c.x, y: c.y, v: c.v, a: c.a || 0.95 }));
}

const STAGES = [
  // ===== 1. 公園：谷に橋の写真 =====
  {
    key: 'park', flourish: 'flowers', outdoor: true,
    start: { x: 140, y: 620 }, pedestal: { x: 960, y: 620 }, tele: { x: 1085, y: 620 },
    fallY: 790,
    bgColor: '#bfe0fb',
    world(fill) { fill(0, 620, 440, 280); fill(760, 620, 440, 280); },
    photo: {
      w: 400, h: 280, rot0: 0, rotatable: false, target: { x: 400, y: 440 }, battery: { x: 200, y: 180 }, good: [0],
      solid(fill) { fill(0, 180, 40, 100); fill(360, 180, 40, 100); fill(0, 180, 400, 20); },
      draw(ctx) {
        const E = { x0: 0, x1: 400, y0: 0, y1: 280 };
        ctx.fillStyle = lin(ctx, 0, 0, 0, 200, [0, '#3f9cf0', 1, '#b4e0fd']); ctx.fillRect(0, 0, 400, 280);
        // 虹
        const cs = ['rgba(255,80,80,', 'rgba(255,170,60,', 'rgba(255,235,90,', 'rgba(110,210,110,', 'rgba(80,150,255,', 'rgba(150,100,230,'];
        cs.forEach((c, i) => { ctx.strokeStyle = c + '0.28)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(230, 250, 200 - i * 7, Math.PI * 1.08, Math.PI * 1.9); ctx.stroke(); });
        const cl = Art.makeCloud(2, 9, 0.5); ctx.drawImage(cl.c, 40, 20, cl.w, cl.h);
        Art.hills(ctx, E, 150, 14, 33, '#7cc07a', '#5c9d58');
        Art.treeLine(ctx, -10, 410, 172, 34, '#3f8a43', '#79bf63', 0.8);
        // 川
        ctx.fillStyle = lin(ctx, 0, 190, 0, 280, [0, '#7fd0f0', 0.3, '#4aa3d8', 1, '#2a6fa6']); ctx.fillRect(0, 190, 400, 90);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2;
        const R = rng(35);
        for (let i = 0; i < 18; i++) { const x = R() * 400, y = 215 + R() * 60; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10, y - 3, x + 22, y); ctx.stroke(); }
        Art.ground(ctx, 0, 40, 180, 280, 31); Art.ground(ctx, 360, 400, 180, 280, 32);
        Art.cliffFace(ctx, 40, 180, 280, 1, 8); Art.cliffFace(ctx, 360, 180, 280, -1, 9);
        // 橋の柱
        [110, 290].forEach(x => {
          ctx.fillStyle = lin(ctx, x - 8, 0, x + 8, 0, [0, '#6d4524', 0.5, '#a2703f', 1, '#5c3a1d']); ctx.fillRect(x - 8, 196, 16, 90);
          ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ell(ctx, x, 236, 16, 4); ctx.stroke();
        });
        // 手すり
        const wood = (x0, x1, y0, y1) => lin(ctx, x0, y0, x1, y1, [0, '#d7a66d', 1, '#8a5a2e']);
        [14, 105, 200, 295, 386].forEach(x => { ctx.fillStyle = wood(x - 5, 0, x + 5, 0); rr(ctx, x - 5, 132, 10, 50, 2); ctx.fill(); });
        ctx.fillStyle = wood(0, 132, 0, 142); rr(ctx, 0, 132, 400, 9, 3); ctx.fill();
        ctx.fillStyle = wood(0, 156, 0, 162); ctx.fillRect(0, 156, 400, 6);
        // 床板
        ctx.fillStyle = '#5c3a1d'; ctx.fillRect(0, 194, 400, 10);
        ctx.fillStyle = lin(ctx, 0, 180, 0, 196, [0, '#e0ac72', 0.3, '#c18a52', 1, '#8a5a2e']); ctx.fillRect(0, 180, 400, 16);
        ctx.fillStyle = 'rgba(70,40,15,0.45)'; for (let x = 0; x < 400; x += 18) ctx.fillRect(x, 181, 1.5, 15);
        ctx.fillStyle = 'rgba(255,240,210,0.5)'; ctx.fillRect(0, 180, 400, 2);
      }
    },
    prep(q) {
      return {
        clouds: makeClouds(q, [{ x: 0, y: 70, s: 0.9, v: 9 }, { x: 600, y: 140, s: 0.6, v: 14 }, { x: 1100, y: 40, s: 0.75, v: 7 }]),
        trees: [{ sp: Art.makeTree(q, 3, { size: 1.05 }), x: 40, y: 622 }, { sp: Art.makeTree(q, 4, { size: 0.9 }), x: 1180, y: 622 }],
      };
    },
    bg(ctx, E) {
      Art.sky(ctx, { x0: E.x0, x1: E.x1, y0: E.y0, y1: 640 }, [0, '#7fbff5', 0.5, '#c6e3fb', 0.85, '#fde7d0', 1, '#ffdcbc']);
      ctx.fillStyle = '#ffdcbc'; ctx.fillRect(E.x0, 640, E.x1 - E.x0, E.y1 - 640);
      Art.sun(ctx, 230, 250, 40, '#fff0b8', 'rgba(255,214,150,0.5)');
      Art.hills(ctx, E, 520, 40, 3, '#a7cde0', '#cfe3ea');
      Art.hills(ctx, E, 568, 26, 7, '#8fc68b', '#a9d6a0');
      Art.treeLine(ctx, E.x0, E.x1, 600, 11, '#5f9e5a', '#8cc77c', 0.9);
      // 谷
      ctx.fillStyle = lin(ctx, 0, 600, 0, 900, [0, '#a5856a', 0.6, '#77604c', 1, '#5b4a3c']); ctx.fillRect(440, 600, 320, E.y1 - 600);
      const R = rng(12);
      for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(255,235,210,0.08)'; ctx.fillRect(440, 640 + i * 18 + R() * 6, 320, 3); }
      ctx.fillStyle = lin(ctx, 0, 700, 0, 880, [0, 'rgba(225,238,245,0)', 1, 'rgba(225,238,245,0.75)']); ctx.fillRect(440, 700, 320, 200);
      ctx.fillStyle = lin(ctx, 0, 860, 0, 900, [0, '#7ec6e6', 1, '#4f9fcc']); ctx.fillRect(440, 862, 320, E.y1 - 862);
      Art.ground(ctx, E.x0, 440, 620, E.y1, 21); Art.ground(ctx, 760, E.x1, 620, E.y1, 22);
      Art.cliffFace(ctx, 440, 620, E.y1, 1, 5); Art.cliffFace(ctx, 760, 620, E.y1, -1, 6);
      Prop.lamp(ctx, 380, 620, 150);
      Prop.bench(ctx, 250, 620);
      Prop.bush(ctx, 880, 622, 0.9, 13);
      Art.flowers(ctx, E.x0, 430, 620, 14, ['#ffffff', '#ffe066', '#ff9ec7'], 26);
      Art.flowers(ctx, 770, E.x1, 620, 15, ['#ffffff', '#ffe066', '#ffb36b'], 26);
    },
    amb(ctx, E, t, sp) {
      ambSky(ctx, E, t, sp, { birds: true, birdY: 180 });
      sp.trees.forEach((tr, i) => Art.drawSprite(ctx, tr.sp, tr.x, tr.y, Math.sin(t * 0.9 + i * 2) * 0.012));
      // 谷底の小川のきらめき
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const x = 440 + ((i * 47 + t * 30) % 320), y = 872 + (i % 3) * 8;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(Math.min(760, x + 16), y); ctx.stroke();
      }
      ambButterflies(ctx, t, [{ x: 200, y: 560, rx: 120, ry: 30, c1: '#ffe14d', c2: '#ffb23e' }, { x: 960, y: 540, rx: 100, ry: 40, c1: '#ffffff', c2: '#dfe8ff' }]);
    },
  },

  // ===== 2. 庭：レンガの塀に門の写真 =====
  {
    key: 'garden', flourish: 'rainbow', outdoor: true,
    start: { x: 150, y: 640 }, pedestal: { x: 900, y: 640 }, tele: { x: 1070, y: 640 },
    fallY: 960, bgColor: '#a8d7fb',
    world(fill) { fill(0, 640, 1200, 260); fill(540, 250, 120, 390); },
    photo: {
      w: 280, h: 360, rot0: 0, rotatable: false, target: { x: 460, y: 300 }, battery: { x: 140, y: 340 }, good: [0],
      solid(fill) { fill(0, 340, 280, 20); },
      draw(ctx) {
        ctx.fillStyle = lin(ctx, 0, 0, 0, 340, [0, '#ffc2d6', 0.6, '#ffe3e6', 1, '#fff4e8']); ctx.fillRect(0, 0, 280, 360);
        // 桜
        ctx.strokeStyle = '#5b3b2a'; ctx.lineCap = 'round';
        ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-10, 30); ctx.quadraticCurveTo(80, 60, 160, 20); ctx.stroke();
        ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(90, 48); ctx.quadraticCurveTo(140, 80, 200, 70); ctx.stroke();
        const R = rng(61);
        for (let i = 0; i < 26; i++) {
          const x = R() * 260, y = R() * 90;
          ctx.fillStyle = rad(ctx, x - 6, y - 6, 2, 26, [0, '#fff0f5', 0.5, '#ffc4d8', 1, '#f39ab8']);
          ell(ctx, x, y, 18 + R() * 10, 14 + R() * 8); ctx.fill();
        }
        // 生け垣
        for (let x = -10; x < 300; x += 22) {
          const y = 250 + R() * 10;
          ctx.fillStyle = rad(ctx, x - 6, y - 8, 2, 30, [0, '#7cc95b', 0.6, '#3f8f3a', 1, '#2a6a2a']);
          ell(ctx, x, y, 24, 22); ctx.fill();
        }
        ctx.fillStyle = '#2f7231'; ctx.fillRect(0, 262, 280, 80);
        for (let i = 0; i < 60; i++) { ctx.fillStyle = R() < 0.5 ? '#4c9c3e' : '#25602a'; ell(ctx, R() * 280, 265 + R() * 75, 5, 3, R() * 3); ctx.fill(); }
        // 門の向こうの小道
        ctx.fillStyle = lin(ctx, 0, 262, 0, 340, [0, '#e8dcc6', 1, '#c9b89a']);
        ctx.beginPath(); ctx.moveTo(120, 262); ctx.lineTo(160, 262); ctx.lineTo(200, 340); ctx.lineTo(80, 340); ctx.fill();
        // バラのアーチ
        ctx.strokeStyle = '#4a4f55'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(42, 150); ctx.bezierCurveTo(50, 60, 230, 60, 238, 150); ctx.stroke();
        for (let i = 0; i <= 12; i++) {
          const k = i / 12, x = (1 - k) ** 3 * 42 + 3 * (1 - k) ** 2 * k * 50 + 3 * (1 - k) * k * k * 230 + k ** 3 * 238;
          const y = (1 - k) ** 3 * 150 + 3 * (1 - k) ** 2 * k * 60 + 3 * (1 - k) * k * k * 60 + k ** 3 * 150;
          ctx.fillStyle = '#3e8a3a'; ell(ctx, x + 6, y + 4, 7, 4, 0.5); ctx.fill();
          ctx.fillStyle = rad(ctx, x - 2, y - 2, 1, 9, [0, '#ffd0dc', 0.5, '#ff5a7a', 1, '#c8304f']); ell(ctx, x, y, 7, 7); ctx.fill();
        }
        // 門柱
        [[24, 60], [220, 256]].forEach(([a, b]) => {
          ctx.fillStyle = lin(ctx, a, 0, b, 0, [0, '#c9c4bb', 0.4, '#f2efe9', 1, '#a9a399']); ctx.fillRect(a, 150, b - a, 190);
          ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 170; y < 340; y += 24) ctx.fillRect(a, y, b - a, 2);
          ctx.fillStyle = lin(ctx, 0, 138, 0, 156, [0, '#ffffff', 1, '#b9b3a8']); ctx.fillRect(a - 5, 140, b - a + 10, 14);
          ctx.fillStyle = rad(ctx, (a + b) / 2 - 4, 124, 1, 16, [0, '#ffffff', 1, '#b9b3a8']); ell(ctx, (a + b) / 2, 128, 12, 12); ctx.fill();
        });
        // 開いた扉
        const door = (x0, x1) => {
          for (let i = 0; i < 4; i++) {
            const k0 = i / 4, k1 = (i + 0.8) / 4;
            const xa = lerp(x0, x1, k0), xb = lerp(x0, x1, k1);
            const ya = lerp(190, 176, k0), yb = lerp(190, 176, k1);
            ctx.fillStyle = lin(ctx, xa, 0, xb, 0, [0, '#e9e4da', 1, '#cfc7b8']);
            ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, yb); ctx.lineTo(xb, 336 + (yb - 190) * -0.2); ctx.lineTo(xa, 336); ctx.fill();
          }
          ctx.fillStyle = '#bfb6a5'; ctx.fillRect(Math.min(x0, x1), 214, Math.abs(x1 - x0), 6); ctx.fillRect(Math.min(x0, x1), 300, Math.abs(x1 - x0), 6);
        };
        door(60, 92); door(220, 188);
        Art.ground(ctx, 0, 280, 340, 360, 62);
        ctx.fillStyle = 'rgba(200,190,170,0.95)';
        [70, 110, 150, 190].forEach(x => { ell(ctx, x, 345, 16, 4); ctx.fill(); });
        Prop.tulip(ctx, 14, 340, 0.8, '#ff5a7a'); Prop.tulip(ctx, 268, 340, 0.8, '#ffd23e');
        // 花びら
        for (let i = 0; i < 16; i++) { ctx.fillStyle = 'rgba(255,190,210,0.9)'; ell(ctx, R() * 280, 100 + R() * 220, 3, 2, R() * 3); ctx.fill(); }
      }
    },
    prep(q) {
      return {
        clouds: makeClouds(q, [{ x: 100, y: 60, s: 0.8, v: 10 }, { x: 800, y: 120, s: 0.65, v: 13 }]),
        trees: [{ sp: Art.makeTree(q, 7, { size: 0.95 }), x: 60, y: 642 }, { sp: Art.makeTree(q, 8, { size: 0.8, dark: '#2c6e3a', mid: '#4a9a49' }), x: 1190, y: 642 }],
      };
    },
    bg(ctx, E) {
      Art.sky(ctx, { x0: E.x0, x1: E.x1, y0: E.y0, y1: 640 }, [0, '#4ea6f2', 0.6, '#a8d7fb', 1, '#e6f5ff']);
      Art.sun(ctx, 1010, 100, 34, '#fffbe0', 'rgba(255,245,200,0.5)');
      Art.treeLine(ctx, E.x0, E.x1, 470, 41, '#5c9d5a', '#8cca7a', 1.1);
      Prop.house(ctx, 760, 520, 300, 170, '#f3e6d4', '#b6554a');
      Prop.house(ctx, 150, 520, 220, 130, '#e9eef3', '#5a7fa8');
      Prop.fence(ctx, E.x0, E.x1, 640, 130, '#f6efe2', '#d8ccb6');
      Art.ground(ctx, E.x0, E.x1, 640, E.y1, 42, { g0: '#a6e277', g1: '#6cbf4c' });
      // 塀
      Prop.bricks(ctx, 540, 262, 120, 378, 43);
      ctx.fillStyle = lin(ctx, 0, 248, 0, 266, [0, '#f3f0ea', 1, '#aaa397']); ctx.fillRect(532, 248, 136, 16);
      const R = rng(44);
      for (let i = 0; i < 40; i++) {
        const y = 300 + R() * 330, x = 540 + R() * 40 * (1 - (y - 300) / 500);
        ctx.fillStyle = R() < 0.5 ? '#3f8f3a' : '#5fb04b'; ell(ctx, x, y, 7, 5, R() * 3); ctx.fill();
      }
      ctx.fillStyle = 'rgba(70,120,50,0.35)'; ctx.fillRect(540, 625, 120, 15);
      Prop.wateringCan(ctx, 320, 640);
      Prop.bush(ctx, 790, 642, 0.8, 45);
      for (let x = E.x0 + 20; x < E.x1; x += 34) if (x < 520 || x > 690) Prop.tulip(ctx, x + (x * 7 % 11), 640, 0.9, ['#ff5a7a', '#ffd23e', '#ff9ec7', '#ffffff', '#ff8a3d'][(Math.abs(x) / 34 | 0) % 5]);
    },
    amb(ctx, E, t, sp) {
      ambSky(ctx, E, t, sp, { birds: true, birdY: 150 });
      sp.trees.forEach((tr, i) => Art.drawSprite(ctx, tr.sp, tr.x, tr.y, Math.sin(t * 0.8 + i * 2) * 0.012));
      ambButterflies(ctx, t, [{ x: 300, y: 560, rx: 140, ry: 40, c1: '#9fd3ff', c2: '#6fb2f0' }, { x: 860, y: 560, rx: 120, ry: 30, c1: '#ffe14d', c2: '#ffb23e' }]);
    },
  },

  // ===== 3. 子ども部屋：階段の写真を回す =====
  {
    key: 'room', flourish: 'balloons', outdoor: false,
    start: { x: 140, y: 680 }, pedestal: { x: 960, y: 380 }, tele: { x: 1095, y: 380 },
    fallY: 960, bgColor: '#f3e3cf',
    world(fill) { fill(0, 680, 1200, 220); fill(860, 380, 340, 300); },
    photo: {
      w: 360, h: 360, rot0: 1, rotatable: true, target: { x: 500, y: 340 }, battery: { x: 335, y: 40 }, good: [0],
      solid(fill) { fill(0, 340, 360, 20); for (let i = 0; i < 6; i++) fill(60 + 50 * i, 290 - 50 * i, 50, 70 + 50 * i); },
      draw(ctx) {
        Art.stripes(ctx, 0, 360, 0, 360, '#e4f1e2', '#dcebd9', 18);
        // 朝の窓
        Art.windowFrame(ctx, 40, 40, 100, 120, g => {
          g.fillStyle = lin(g, 0, 40, 0, 160, [0, '#5fb0f5', 1, '#cfeaff']); g.fillRect(40, 40, 100, 120);
          g.fillStyle = '#fff'; ell(g, 75, 75, 22, 10); g.fill(); ell(g, 92, 70, 14, 10); g.fill();
          g.fillStyle = '#5ba84a'; ell(g, 120, 150, 40, 30); g.fill();
        });
        ctx.fillStyle = rad(ctx, 90, 120, 10, 200, [0, 'rgba(255,255,230,0.35)', 1, 'rgba(255,255,230,0)']); ctx.fillRect(0, 0, 360, 360);
        // 階段の側板
        ctx.beginPath(); ctx.moveTo(60, 340);
        for (let i = 0; i < 6; i++) { ctx.lineTo(60 + 50 * i, 290 - 50 * i); ctx.lineTo(110 + 50 * i, 290 - 50 * i); }
        ctx.lineTo(360, 340); ctx.closePath();
        ctx.fillStyle = lin(ctx, 0, 40, 0, 340, [0, '#fbf8f2', 1, '#e2dacb']); ctx.fill();
        ctx.strokeStyle = 'rgba(150,130,100,0.3)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(80, 340); ctx.lineTo(360, 60); ctx.stroke();
        // 踏み板
        for (let i = 0; i < 6; i++) {
          const x = 60 + 50 * i, y = 290 - 50 * i;
          ctx.fillStyle = lin(ctx, 0, y, 0, y + 12, [0, '#c98f57', 1, '#8c5a2e']); rr(ctx, x - 5, y, 55 + (i === 5 ? 5 : 0), 11, 3); ctx.fill();
          ctx.fillStyle = '#c94a4a'; ctx.fillRect(x + 6, y - 3, 40, 4);
          ctx.fillStyle = 'rgba(255,240,220,0.6)'; ctx.fillRect(x - 3, y + 1, 50, 2);
          ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x, y + 11, 50, 4);
        }
        // 手すり
        ctx.strokeStyle = '#f7f3ea'; ctx.lineWidth = 4;
        for (let i = 0; i < 6; i++) {
          const x = 85 + 50 * i, top = 290 - x + 4, bot = 290 - 50 * i;
          ctx.beginPath(); ctx.moveTo(x, bot); ctx.lineTo(x, top); ctx.stroke();
        }
        ctx.strokeStyle = lin(ctx, 0, 0, 360, 0, [0, '#a86f3b', 1, '#7a4b22']); ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(50, 236); ctx.lineTo(360, -74); ctx.stroke();
        ctx.fillStyle = lin(ctx, 46, 0, 64, 0, [0, '#8c5a2e', 0.5, '#c98f57', 1, '#7a4b22']); rr(ctx, 44, 222, 18, 118, 3); ctx.fill();
        ctx.fillStyle = rad(ctx, 50, 216, 1, 12, [0, '#d9a066', 1, '#7a4b22']); ell(ctx, 53, 220, 11, 10); ctx.fill();
        Art.woodFloor(ctx, 0, 360, 340, 360, 63, '#d9a26a', '#a8743f');
      }
    },
    prep(q) { return { clouds: [] }; },
    bg(ctx, E) {
      Art.stripes(ctx, E.x0, E.x1, E.y0, 680, '#f7ead8', '#f1e0ca', 24);
      ctx.fillStyle = rad(ctx, 240, 320, 20, 700, [0, 'rgba(255,190,130,0.3)', 1, 'rgba(255,190,130,0)']); ctx.fillRect(E.x0, E.y0, E.x1 - E.x0, 680 - E.y0);
      // 夕焼けの窓
      Art.windowFrame(ctx, 130, 190, 220, 250, g => {
        g.fillStyle = lin(g, 0, 190, 0, 440, [0, '#8f86d9', 0.45, '#ff9fb0', 0.8, '#ffc27a', 1, '#ffd79a']); g.fillRect(130, 190, 220, 250);
        Art.sun(g, 260, 420, 26, '#ffe2a0', 'rgba(255,180,120,0.5)');
        g.fillStyle = 'rgba(255,255,255,0.6)'; ell(g, 190, 250, 36, 8); g.fill(); ell(g, 290, 290, 30, 6); g.fill();
        g.fillStyle = '#6c5a7a'; g.fillRect(130, 405, 60, 40); g.fillRect(300, 395, 50, 50);
        g.beginPath(); g.moveTo(125, 405); g.lineTo(160, 380); g.lineTo(195, 405); g.fill();
        ell(g, 230, 430, 40, 26); g.fill();
      });
      // 絵（子どもの絵）
      ctx.fillStyle = '#a7743f'; ctx.fillRect(552, 130, 156, 120);
      ctx.fillStyle = '#fffdf6'; ctx.fillRect(562, 140, 136, 100);
      ctx.fillStyle = '#ffcf3a'; ell(ctx, 600, 175, 16, 16); ctx.fill();
      ctx.strokeStyle = '#ffcf3a'; ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.beginPath(); ctx.moveTo(600 + Math.cos(a) * 21, 175 + Math.sin(a) * 21); ctx.lineTo(600 + Math.cos(a) * 29, 175 + Math.sin(a) * 29); ctx.stroke(); }
      ctx.fillStyle = '#ff7a6b'; ctx.fillRect(640, 195, 40, 32); ctx.fillStyle = '#4a90e2'; ctx.beginPath(); ctx.moveTo(634, 197); ctx.lineTo(660, 172); ctx.lineTo(686, 197); ctx.fill();
      ctx.fillStyle = '#69c25a'; ctx.fillRect(562, 228, 136, 12);
      // 幅木と床
      ctx.fillStyle = '#fbf7ef'; ctx.fillRect(E.x0, 662, E.x1 - E.x0, 18);
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(E.x0, 662, E.x1 - E.x0, 3);
      Art.woodFloor(ctx, E.x0, E.x1, 680, E.y1, 51, '#d29a63', '#8e5f37');
      ctx.fillStyle = rad(ctx, 300, 730, 10, 220, [0, '#f6c6c6', 0.7, '#e8a3a3', 1, '#d78c8c']);
      ell(ctx, 300, 740, 220, 34); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ell(ctx, 300, 740, 190, 26); ctx.stroke(); ell(ctx, 300, 740, 150, 19); ctx.stroke();
      Prop.bear(ctx, 70, 680);
      Prop.blocks(ctx, 220, 680);
      Prop.ball(ctx, 440, 662, 18);
      // 本棚
      const sx = 860, sw = E.x1 - 860;
      ctx.fillStyle = lin(ctx, 0, 380, 0, 680, [0, '#b9814b', 1, '#8a5a30']); ctx.fillRect(sx, 380, sw, 300);
      ctx.fillStyle = '#6d4424';
      [[392, 470], [482, 570], [582, 668]].forEach(([a, b]) => ctx.fillRect(sx + 14, a, sw - 14, b - a));
      Prop.books(ctx, sx + 14, E.x1, 470, 52); Prop.books(ctx, sx + 14, E.x1, 570, 53); Prop.books(ctx, sx + 14, E.x1, 668, 54);
      ctx.fillStyle = lin(ctx, 0, 376, 0, 392, [0, '#e2ab72', 1, '#a66f3c']); ctx.fillRect(sx - 4, 376, sw + 4, 16);
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(sx - 10, 680, 10, 0);
      ctx.fillStyle = lin(ctx, sx - 4, 0, sx + 14, 0, [0, '#e2ab72', 1, '#a66f3c']); ctx.fillRect(sx - 4, 380, 18, 300);
    },
    amb(ctx, E, t) {
      // 光の筋とほこり
      ctx.fillStyle = 'rgba(255,215,160,' + (0.16 + 0.04 * Math.sin(t * 0.7)) + ')';
      ctx.beginPath(); ctx.moveTo(140, 200); ctx.lineTo(345, 200); ctx.lineTo(760, 690); ctx.lineTo(420, 700); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 14; i++) {
        const k = ((t * 0.03 + i * 0.071) % 1);
        const x = 250 + i * 23 + Math.sin(t * 0.5 + i) * 20 + k * 120, y = 250 + k * 380;
        ctx.fillStyle = 'rgba(255,250,230,' + (0.5 * Math.sin(k * Math.PI)) + ')'; ell(ctx, x, y, 1.8, 1.8); ctx.fill();
      }
      Prop.curtain(ctx, 96, 176, 46, 300, '#7fb8e6', '#5a95c8', Math.sin(t * 0.9) * 5, 1);
      Prop.curtain(ctx, 338, 176, 46, 300, '#7fb8e6', '#5a95c8', Math.sin(t * 0.9 + 1) * 5, -1);
      ctx.fillStyle = '#c9a26b'; ctx.fillRect(84, 170, 312, 7);
      // 星のモビール
      ctx.save(); ctx.translate(790, 0); ctx.rotate(Math.sin(t * 0.6) * 0.05);
      ctx.strokeStyle = 'rgba(120,100,80,0.7)'; ctx.lineWidth = 1.5;
      const arm = Math.sin(t * 0.4) * 0.25;
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, 90); ctx.stroke();
      ctx.save(); ctx.translate(0, 90); ctx.rotate(arm);
      ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(60, 0); ctx.moveTo(-60, 0); ctx.lineTo(-60, 40); ctx.moveTo(60, 0); ctx.lineTo(60, 60); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.stroke();
      Art.star(ctx, -60, 52, 14, '#ffd43b'); Art.star(ctx, 60, 72, 12, '#ffa8c5'); ell(ctx, 0, 44, 13, 13); ctx.fillStyle = '#fff3b0'; ctx.fill();
      ctx.fillStyle = '#f8f0d0'; ell(ctx, 5, 42, 10, 12); ctx.fill();
      ctx.restore(); ctx.restore();
    },
  },

  // ===== 4. リビング（夜）：さかさまにすると電池が落ちる =====
  {
    key: 'living', flourish: 'stars', outdoor: false,
    start: { x: 140, y: 680 }, pedestal: { x: 960, y: 680 }, tele: { x: 1090, y: 680 },
    fallY: 960, bgColor: '#3a3858',
    world(fill) { fill(0, 680, 1200, 220); },
    photo: {
      w: 360, h: 360, rot0: 0, rotatable: true, target: { x: 440, y: 320 }, battery: { x: 225, y: 180 }, good: [1, 2, 3],
      solid(fill) { fill(60, 180, 240, 20); },
      draw(ctx) {
        ctx.fillStyle = lin(ctx, 0, 0, 0, 200, [0, '#fff6d8', 1, '#ffefc2']); ctx.fillRect(0, 0, 360, 200);
        // タイル
        ctx.fillStyle = '#e9eef0'; ctx.fillRect(0, 200, 360, 160);
        ctx.fillStyle = '#ffffff';
        for (let y = 202; y < 360; y += 30) for (let x = 2; x < 360; x += 30) { ctx.fillRect(x, y, 27, 27); }
        ctx.fillStyle = 'rgba(120,170,200,0.12)';
        for (let y = 202; y < 360; y += 30) for (let x = 2; x < 360; x += 30) if (((x + y) / 30 | 0) % 3 === 0) ctx.fillRect(x, y, 27, 27);
        ctx.fillStyle = '#d9cfb0'; ctx.fillRect(0, 196, 360, 6);
        // 昼の窓
        Art.windowFrame(ctx, 215, 30, 115, 110, g => {
          g.fillStyle = lin(g, 0, 30, 0, 140, [0, '#5fb2f7', 1, '#d8f0ff']); g.fillRect(215, 30, 115, 110);
          Art.sun(g, 300, 60, 14, '#fffbe0', 'rgba(255,250,200,0.6)');
          g.fillStyle = '#5bb04b'; ell(g, 235, 140, 40, 30); g.fill(); ell(g, 330, 145, 30, 28); g.fill();
        });
        ctx.fillStyle = rad(ctx, 270, 90, 10, 260, [0, 'rgba(255,255,220,0.45)', 1, 'rgba(255,255,220,0)']); ctx.fillRect(0, 0, 360, 360);
        // 棚とコップ
        ctx.fillStyle = '#b07a48'; ctx.fillRect(30, 96, 130, 8);
        [['#ff8a8a', 50], ['#8ac8ff', 85], ['#ffd56b', 120]].forEach(([c, x]) => { ctx.fillStyle = c; rr(ctx, x, 70, 22, 26, 4); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(x + 3, 73, 4, 18); });
        // テーブル
        const legs = [70, 276];
        legs.forEach(x => { ctx.fillStyle = lin(ctx, x, 0, x + 14, 0, [0, '#7a4b22', 0.5, '#b07a48', 1, '#6a3f1a']); ctx.fillRect(x, 200, 14, 160); });
        ctx.fillStyle = lin(ctx, 0, 180, 0, 200, [0, '#d39a62', 1, '#8a5a2e']); ctx.fillRect(56, 180, 248, 20);
        // テーブルクロス
        ctx.save(); ctx.beginPath(); ctx.moveTo(52, 178); ctx.lineTo(308, 178); ctx.lineTo(308, 206);
        for (let x = 308; x >= 52; x -= 16) ctx.quadraticCurveTo(x - 8, 220, x - 16, 206);
        ctx.closePath(); ctx.clip();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(50, 176, 260, 50);
        ctx.fillStyle = 'rgba(230,70,70,0.75)';
        for (let x = 52; x < 310; x += 16) for (let y = 178; y < 226; y += 16) if (((x - 52) / 16 + (y - 178) / 16) % 2 < 1) ctx.fillRect(x, y, 16, 16);
        ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.fillRect(50, 198, 260, 30);
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(52, 178, 256, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ell(ctx, 180, 358, 140, 5); ctx.fill();
      }
    },
    prep(q) { return { clouds: [] }; },
    bg(ctx, E) {
      ctx.fillStyle = lin(ctx, 0, E.y0, 0, 680, [0, '#2e2c4a', 1, '#4b4870']); ctx.fillRect(E.x0, E.y0, E.x1 - E.x0, 680 - E.y0);
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      for (let y = E.y0; y < 680; y += 40) for (let x = Math.floor(E.x0 / 40) * 40; x < E.x1; x += 40) {
        ctx.beginPath(); ctx.moveTo(x + 20, y); ctx.lineTo(x + 40, y + 20); ctx.lineTo(x + 20, y + 40); ctx.lineTo(x, y + 20); ctx.fill();
      }
      // 夜の窓
      Art.windowFrame(ctx, 120, 150, 220, 230, g => {
        g.fillStyle = lin(g, 0, 150, 0, 380, [0, '#0f1a3d', 1, '#2b3c74']); g.fillRect(120, 150, 220, 230);
        g.fillStyle = rad(g, 270, 215, 10, 70, [0, 'rgba(255,250,220,0.5)', 1, 'rgba(255,250,220,0)']); g.fillRect(180, 140, 180, 150);
        g.fillStyle = rad(g, 262, 208, 2, 26, [0, '#fffef0', 0.8, '#f2ecc8', 1, '#e0d8b0']); ell(g, 270, 215, 24, 24); g.fill();
        g.fillStyle = 'rgba(180,170,130,0.35)'; ell(g, 262, 210, 5, 4); g.fill(); ell(g, 278, 224, 4, 3); g.fill();
        g.fillStyle = '#141b33';
        g.fillRect(120, 330, 70, 50); g.fillRect(200, 310, 50, 70); g.fillRect(260, 340, 80, 40);
        g.fillStyle = '#ffd77a';
        [[135, 345], [160, 345], [212, 325], [228, 350], [285, 352], [310, 352]].forEach(([x, y]) => g.fillRect(x, y, 9, 9));
      });
      ctx.fillStyle = '#5a2a3a'; ctx.fillRect(100, 140, 260, 8);
      Prop.curtain(ctx, 92, 146, 40, 280, '#a23a4e', '#7a2638', 0, 1);
      Prop.curtain(ctx, 330, 146, 40, 280, '#a23a4e', '#7a2638', 0, -1);
      // 時計
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ell(ctx, 1005, 205, 54, 54); ctx.fill();
      ctx.fillStyle = lin(ctx, 950, 150, 1050, 250, [0, '#d9a066', 1, '#7a4b22']); ell(ctx, 1000, 200, 54, 54); ctx.fill();
      ctx.fillStyle = rad(ctx, 990, 190, 4, 50, [0, '#ffffff', 1, '#e8e2d4']); ell(ctx, 1000, 200, 45, 45); ctx.fill();
      ctx.fillStyle = '#5a4a3a';
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ell(ctx, 1000 + Math.cos(a) * 37, 200 + Math.sin(a) * 37, i % 3 ? 2 : 3.5, i % 3 ? 2 : 3.5); ctx.fill(); }
      // 床
      ctx.fillStyle = '#e8e0d0'; ctx.fillRect(E.x0, 664, E.x1 - E.x0, 16);
      Art.woodFloor(ctx, E.x0, E.x1, 680, E.y1, 71, '#8a5c3a', '#4a301c');
      ctx.fillStyle = rad(ctx, 600, 740, 10, 300, [0, '#5a7a9a', 0.8, '#47657f', 1, '#3a5570']); ell(ctx, 620, 745, 330, 40); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3; ell(ctx, 620, 745, 300, 32); ctx.stroke();
      // ソファ
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ell(ctx, 170, 684, 160, 10); ctx.fill();
      ctx.fillStyle = lin(ctx, 0, 520, 0, 680, [0, '#4f97a8', 1, '#2d6573']); rr(ctx, 20, 520, 300, 150, 26); ctx.fill();
      ctx.fillStyle = lin(ctx, 0, 590, 0, 650, [0, '#5fb0c2', 1, '#3a7c8c']); rr(ctx, 40, 590, 125, 60, 16); ctx.fill(); rr(ctx, 175, 590, 125, 60, 16); ctx.fill();
      ctx.fillStyle = lin(ctx, 0, 560, 0, 680, [0, '#4a8e9f', 1, '#2a5d6a']); rr(ctx, 6, 560, 44, 115, 20); ctx.fill(); rr(ctx, 290, 560, 44, 115, 20); ctx.fill();
      ctx.fillStyle = '#ffd56b'; rr(ctx, 70, 548, 60, 46, 14); ctx.fill();
      ctx.fillStyle = '#3d2a1a'; ctx.fillRect(40, 668, 10, 14); ctx.fillRect(290, 668, 10, 14);
      // ランプの光
      ctx.fillStyle = rad(ctx, 400, 430, 20, 460, [0, 'rgba(255,205,130,0.42)', 0.5, 'rgba(255,190,110,0.14)', 1, 'rgba(255,190,110,0)']);
      ctx.fillRect(E.x0, E.y0, E.x1 - E.x0, E.y1 - E.y0);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ell(ctx, 400, 682, 28, 5); ctx.fill();
      ctx.fillStyle = '#3a3a3a'; ctx.fillRect(397, 440, 6, 240); rr(ctx, 380, 672, 40, 10, 4); ctx.fill();
      ctx.fillStyle = lin(ctx, 370, 0, 430, 0, [0, '#e9c48a', 0.5, '#fff1d0', 1, '#d7aa6a']);
      ctx.beginPath(); ctx.moveTo(375, 445); ctx.lineTo(425, 445); ctx.lineTo(412, 395); ctx.lineTo(388, 395); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,200,0.8)'; ell(ctx, 400, 446, 25, 4); ctx.fill();
      // 植木
      ctx.fillStyle = lin(ctx, 835, 0, 885, 0, [0, '#b85b3a', 0.5, '#e0805a', 1, '#9a4a2e']);
      ctx.beginPath(); ctx.moveTo(834, 630); ctx.lineTo(886, 630); ctx.lineTo(878, 680); ctx.lineTo(842, 680); ctx.fill();
      const R = rng(72);
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.32, L = 60 + R() * 50;
        const ex = 860 + Math.cos(a) * L, ey = 628 + Math.sin(a) * L;
        ctx.strokeStyle = '#2f6b35'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(860, 630); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.fillStyle = rad(ctx, ex - 5, ey - 5, 2, 24, [0, '#6fbf5a', 1, '#2f7a35']); ell(ctx, ex, ey, 20, 13, a); ctx.fill();
      }
    },
    amb(ctx, E, t) {
      // 星のまたたき（窓の中）
      ctx.save(); ctx.beginPath(); ctx.rect(120, 150, 220, 160); ctx.clip();
      const R = rng(73);
      for (let i = 0; i < 16; i++) {
        const x = 125 + R() * 210, y = 155 + R() * 140, ph = R() * 6;
        const a = 0.4 + 0.6 * Math.max(0, Math.sin(t * 1.5 + ph));
        Art.sparkle(ctx, x, y, 2 + a * 3, a);
      }
      ctx.restore();
      // 時計の針
      const now = new Date(); const s = now.getSeconds() + now.getMilliseconds() / 1000;
      const m = now.getMinutes() + s / 60, h = (now.getHours() % 12) + m / 60;
      const hand = (a, L, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1000, 200); ctx.lineTo(1000 + Math.sin(a) * L, 200 - Math.cos(a) * L); ctx.stroke(); };
      hand(h / 12 * TAU, 22, 5, '#3a2a1a'); hand(m / 60 * TAU, 32, 3.5, '#3a2a1a'); hand(s / 60 * TAU, 34, 1.5, '#e04a4a');
      ctx.fillStyle = '#3a2a1a'; ell(ctx, 1000, 200, 4, 4); ctx.fill();
    },
  },
];
