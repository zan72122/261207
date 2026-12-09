'use strict';
// 部屋（コマ）・絵本・テーブル・カメラ
const WORLD = (() => {
  const PI2 = Math.PI * 2;
  const G = K.GUT, BM = 0.11; // 絵本の余白
  const SLOTS = [{ x: 0, y: 0 }, { x: 1 + G, y: 0 }, { x: 0, y: 1 + G }, { x: 1 + G, y: 1 + G }];
  let CS = 0.58; // トレーのカードの大きさ（縦画面では大きめ）
  class Room {
    constructor(def) {
      this.def = def; this.slot = -1;
      this.cx = 0.5; this.cy = 0.5; this.sc = 1; this.ang = 0;
      this.home = { x: 0, y: 0, s: CS, a: 0 };
      this.anim = null; this.drag = null;
      this.pieces = def.pieces.map(p => ({ def: p, x: p.park.x, y: p.park.y, a: p.park.a, atCenter: false, lift: 0, hit: 0, drag: false, anim: null, hop: 0 }));
      this.doorOpen = { N: 0, E: 0, S: 0, W: 0 }; this.doorWob = { N: 0, E: 0, S: 0, W: 0 };
      this.cache = null; this.cacheT = 0; this.toyJiggle = 0; this.paw = 0; this.catAwake = 0;
      this.glow = 0; this.visible = true; this.appear = 1;
    }
    centerState() {
      for (const p of this.pieces) if (p.atCenter && !p.drag) return p.def.type;
      return null;
    }
    piece(type) { return this.pieces.find(p => p.def.type === type); }
    // ローカル座標 → ワールド
    toWorld(lx, ly) {
      const c = Math.cos(this.ang), s = Math.sin(this.ang);
      const dx = (lx - 0.5) * this.sc, dy = (ly - 0.5) * this.sc;
      return [this.cx + dx * c - dy * s, this.cy + dx * s + dy * c];
    }
    toLocal(wx, wy) {
      const c = Math.cos(-this.ang), s = Math.sin(-this.ang);
      const dx = wx - this.cx, dy = wy - this.cy;
      return [(dx * c - dy * s) / this.sc + 0.5, (dx * s + dy * c) / this.sc + 0.5];
    }
    ensureCache(px) {
      const T = Math.round(U.clamp(px, 256, this.def.id === 'living' ? 1700 : 1100));
      if (this.cache && this.cacheT >= T * 0.8) return;
      const cv = this.cache || document.createElement('canvas');
      cv.width = T; cv.height = T;
      const ctx = cv.getContext('2d');
      ctx.setTransform(T, 0, 0, T, 0, 0);
      const keep = U.G.PX; U.G.PX = T;
      this.def.floor(ctx);
      TEX.walls(ctx, this.def.doors);
      this.def.static(ctx);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      TEX.grain(ctx, T, 10);
      U.G.PX = keep;
      this.cache = cv; this.cacheT = T;
    }
  }
  // ---- カメラ ----
  const cam = { x: 0.5, y: 0.5, s: 300 };
  let VW = 800, VH = 600, DPR = 1;
  let bbox = { x0: 0, y0: 0, x1: 1, y1: 1 }, bboxBook = bbox;
  let landscape = true;
  function layout(vw, vh, dpr, rooms) {
    VW = vw; VH = vh; DPR = dpr;
    landscape = vw / vh > 1.15;
    const bw = 2 + G;
    const bx0 = -BM, bx1 = bw + BM, by0 = -BM, by1 = bw + BM;
    const cards = rooms.filter(r => r.def.id !== 'living');
    bboxBook = { x0: bx0 - 0.1, y0: by0 - 0.1, x1: bx1 + 0.1, y1: by1 + 0.1 };
    CS = landscape ? 0.58 : Math.min(0.7, (bx1 - bx0 - 0.2) / 3);
    const sp = landscape ? CS + 0.12 : CS + 0.1;
    if (landscape) {
      const x = bx1 + 0.17 + CS / 2, c = bw / 2;
      cards.forEach((r, i) => { r.home = { x, y: c + (i - 1) * sp, s: CS, a: [-0.06, 0.05, -0.03][i] }; });
      bbox = { x0: bx0 - 0.1, y0: by0 - 0.1, x1: x + CS / 2 + 0.12, y1: by1 + 0.1 };
    } else {
      const y = by1 + 0.16 + CS / 2, c = bw / 2;
      cards.forEach((r, i) => { r.home = { x: c + (i - 1) * sp, y, s: CS, a: [-0.06, 0.05, -0.03][i] }; });
      bbox = { x0: bx0 - 0.1, y0: by0 - 0.1, x1: bx1 + 0.1, y1: y + CS / 2 + 0.12 };
    }
  }
  function camFor(phase, bookOnly) {
    if (phase === 1) {
      const m = 1.03;
      const s = Math.min(VW, VH) / m;
      return { x: 0.5, y: 0.5, s };
    }
    const bb = bookOnly ? bboxBook : bbox;
    const w = bb.x1 - bb.x0, h = bb.y1 - bb.y0;
    const s = Math.min(VW / w, VH / h);
    return { x: (bb.x0 + bb.x1) / 2, y: (bb.y0 + bb.y1) / 2, s };
  }
  function applyCam(ctx) {
    ctx.setTransform(cam.s * DPR, 0, 0, cam.s * DPR, (VW / 2 - cam.x * cam.s) * DPR, (VH / 2 - cam.y * cam.s) * DPR);
  }
  function toWorld(sx, sy) { return [(sx - VW / 2) / cam.s + cam.x, (sy - VH / 2) / cam.s + cam.y]; }
  function toScreen(wx, wy) { return [(wx - cam.x) * cam.s + VW / 2, (wy - cam.y) * cam.s + VH / 2]; }
  // ---- テーブルと絵本 ----
  let tablePat = null, paperPat = null;
  function makeTextures(ctx) {
    const T = 512;
    const cv = document.createElement('canvas'); cv.width = T; cv.height = T;
    const c = cv.getContext('2d');
    c.setTransform(T / 2.4, 0, 0, T / 2.4, 0, 0);
    TEX.wood(c, 0, 0, 2.4, 2.4, { seed: 77, base: [22, 42, 30], plank: 0.3, len: 2.4 });
    c.setTransform(1, 0, 0, 1, 0, 0);
    TEX.grain(c, T, 8);
    tablePat = ctx.createPattern(cv, 'repeat');
    const P = 256;
    const pv = document.createElement('canvas'); pv.width = P; pv.height = P;
    const pc = pv.getContext('2d');
    pc.fillStyle = '#f6efe1'; pc.fillRect(0, 0, P, P);
    const r = U.rng(5);
    for (let i = 0; i < 400; i++) { pc.strokeStyle = `rgba(150,120,80,${0.03 + r() * 0.04})`; pc.lineWidth = 0.6; pc.beginPath(); const x = r() * P, y = r() * P, a = r() * PI2, l = 3 + r() * 8; pc.moveTo(x, y); pc.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); pc.stroke(); }
    TEX.grain(pc, P, 9);
    paperPat = ctx.createPattern(pv, 'repeat');
  }
  function drawTable(ctx, t) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const m = new DOMMatrix([cam.s * DPR / (512 / 2.4), 0, 0, cam.s * DPR / (512 / 2.4), (VW / 2 - cam.x * cam.s) * DPR, (VH / 2 - cam.y * cam.s) * DPR]);
    tablePat.setTransform(m);
    ctx.fillStyle = tablePat; ctx.fillRect(0, 0, VW * DPR, VH * DPR);
    ctx.restore();
  }
  function drawBook(ctx, t, emptyGlow) {
    const bw = 2 + G;
    const x0 = -BM, y0 = -BM, w = bw + BM * 2, h = bw + BM * 2;
    // 本のかげ
    for (let k = 5; k >= 1; k--) { ctx.fillStyle = 'rgba(20,8,0,0.09)'; U.rr(ctx, x0 - 0.035 + 0.03 - k * 0.018, y0 - 0.025 + 0.05 - k * 0.018, w + 0.07 + k * 0.036, h + 0.05 + k * 0.036, 0.03 + k * 0.018); ctx.fill(); }
    ctx.fillStyle = '#7a3b2a'; U.rr(ctx, x0 - 0.035, y0 - 0.025, w + 0.07, h + 0.05, 0.03); ctx.fill();
    // ページの重なり
    for (let i = 3; i >= 1; i--) { ctx.fillStyle = i % 2 ? '#e8dcc6' : '#f1e7d4'; U.rr(ctx, x0 - 0.006 * i, y0 + 0.004 * i, w + 0.012 * i, h, 0.012); ctx.fill(); }
    // 左右のページ
    const mid = 1 + G / 2;
    for (const [px, pw, side] of [[x0, mid - x0, -1], [mid, x0 + w - mid, 1]]) {
      ctx.save();
      U.rr(ctx, px, y0, pw, h, 0.012); ctx.clip();
      paperPat.setTransform(new DOMMatrix([1 / 256 * 0.9, 0, 0, 1 / 256 * 0.9, 0, 0]));
      ctx.fillStyle = paperPat; ctx.fillRect(px, y0, pw, h);
      const g = ctx.createLinearGradient(mid + side * 0.25, 0, mid, 0);
      g.addColorStop(0, 'rgba(90,60,20,0)'); g.addColorStop(0.75, 'rgba(90,60,20,0.08)'); g.addColorStop(1, 'rgba(70,40,10,0.32)');
      ctx.fillStyle = g; ctx.fillRect(px, y0, pw, h);
      const g2 = ctx.createLinearGradient(side < 0 ? px : px + pw, 0, side < 0 ? px + 0.15 : px + pw - 0.15, 0);
      g2.addColorStop(0, 'rgba(255,255,255,0.18)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g2; ctx.fillRect(px, y0, pw, h);
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(60,35,10,0.25)'; ctx.fillRect(mid - 0.002, y0, 0.004, h);
  }
  function drawEmptySlot(ctx, i, t, glow) {
    const s = SLOTS[i];
    ctx.save();
    ctx.fillStyle = `rgba(150,120,80,${0.08 + glow * 0.08})`;
    U.rr(ctx, s.x, s.y, 1, 1, 0.012); ctx.fill();
    const g = ctx.createRadialGradient(s.x + 0.5, s.y + 0.5, 0.2, s.x + 0.5, s.y + 0.5, 0.75);
    g.addColorStop(0, 'rgba(255,250,240,0.25)'); g.addColorStop(1, 'rgba(120,90,50,0.12)');
    ctx.fillStyle = g; U.rr(ctx, s.x, s.y, 1, 1, 0.012); ctx.fill();
    ctx.strokeStyle = `rgba(120,95,60,${0.35 + glow * 0.4})`; ctx.lineWidth = 0.006 + glow * 0.006;
    U.rr(ctx, s.x + 0.01, s.y + 0.01, 0.98, 0.98, 0.012); ctx.stroke();
    if (glow > 0.01) {
      ctx.strokeStyle = `rgba(255,220,140,${glow * (0.5 + 0.3 * Math.sin(t * 5))})`; ctx.lineWidth = 0.02;
      U.rr(ctx, s.x, s.y, 1, 1, 0.012); ctx.stroke();
    }
    ctx.restore();
  }
  // ---- 部屋の描画 ----
  function drawRoom(ctx, room, t, opts = {}) {
    const pxPerUnit = cam.s * DPR * room.sc;
    room.ensureCache(Math.min(pxPerUnit * 1.15, opts.maxT || 9999));
    ctx.save();
    ctx.translate(room.cx, room.cy); ctx.rotate(room.ang); ctx.scale(room.sc, room.sc); ctx.translate(-0.5, -0.5);
    const keep = U.G.PX; U.G.PX = pxPerUnit;
    const card = room.cardAmt || 0, lift = room.lift || 0;
    if (card > 0.01) {
      // カードのふち（白い紙）
      const m = 0.04 * card, ox = (0.012 + lift * 0.04) * card, oy = (0.02 + lift * 0.05) * card;
      for (let k = 3; k >= 1; k--) { ctx.fillStyle = `rgba(20,8,0,${(0.13 - lift * 0.03) * card})`; U.rr(ctx, -m + ox - k * 0.012, -m + oy - k * 0.012, 1 + 2 * m + k * 0.024, 1 + 2 * m + k * 0.024, 0.03 + k * 0.012); ctx.fill(); }
      ctx.fillStyle = '#f8f3ea'; U.rr(ctx, -m, -m, 1 + 2 * m, 1 + 2 * m, 0.025 * card); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(40,20,0,0.18)'; ctx.fillRect(0.004, 0.006, 1.004, 1.006);
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, 1, 1); ctx.clip();
    ctx.drawImage(room.cache, 0, 0, 1, 1);
    room.def.dyn(ctx, t, room);
    for (const s of U.SIDES) if (room.def.doors[s]) TEX.doorSlab(ctx, s, room.doorOpen[s], room.doorWob[s] * Math.sin(t * 45));
    for (const p of room.pieces) if (!p.drag) drawPiece(ctx, room, p, pxPerUnit);
    // 決まったときの光
    if (room.glow > 0.01) {
      ctx.fillStyle = `rgba(255,230,170,${room.glow * 0.35})`; ctx.fillRect(0, 0, 1, 1);
    }
    ctx.restore();
    // 絵本のふち線
    ctx.strokeStyle = 'rgba(50,30,15,0.7)'; ctx.lineWidth = 0.006;
    ctx.strokeRect(0, 0, 1, 1);
    U.G.PX = keep;
    ctx.restore();
  }
  function drawPiece(ctx, room, p, pxPerUnit) {
    ctx.save();
    const hop = Math.sin(p.hop * Math.PI) * 0.6;
    const hitW = p.hit > 0 ? Math.sin(p.hit * 30) * p.hit * 0.008 : 0;
    ctx.translate(p.x + hitW, p.y + hitW * 0.5);
    PIECES.draw(ctx, p.def.kind, p.def.L, p.def.T, Math.max(p.lift, hop), Math.min(1400, pxPerUnit * 1.1), p.a);
    ctx.restore();
  }
  // つながった出入口のあいだの床
  function drawBridge(ctx, a, b, side, amt, t, glow) {
    if (amt <= 0.001) return;
    const oa = SLOTS[a], ob = SLOTS[b];
    const D = K.DOOR;
    ctx.save();
    let x, y, w, h;
    if (side === 'E') { x = oa.x + 1 - K.WALL; y = oa.y + 0.5 - D / 2; w = ob.x + K.WALL - x; h = D; }
    else { x = oa.x + 0.5 - D / 2; y = oa.y + 1 - K.WALL; w = D; h = ob.y + K.WALL - y; }
    const horiz = side === 'E';
    // のびる
    if (horiz) { const cw = w * amt; x = x + (w - cw) / 2; w = cw; } else { const ch = h * amt; y = y + (h - ch) / 2; h = ch; }
    ctx.fillStyle = 'rgba(40,20,0,0.25)'; ctx.fillRect(x + 0.003, y + 0.005, w, h);
    const g = horiz ? ctx.createLinearGradient(0, y, 0, y + h) : ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, '#b6875a'); g.addColorStop(0.5, '#cf9e6c'); g.addColorStop(1, '#a87b4f');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    U.noShadow(ctx);
    ctx.strokeStyle = 'rgba(80,45,15,0.35)'; ctx.lineWidth = 0.003;
    for (let k = 1; k < 4; k++) { ctx.beginPath(); if (horiz) { ctx.moveTo(x, y + (h * k) / 4); ctx.lineTo(x + w, y + (h * k) / 4); } else { ctx.moveTo(x + (w * k) / 4, y); ctx.lineTo(x + (w * k) / 4, y + h); } ctx.stroke(); }
    ctx.restore();
    if (glow > 0.01) TEX.glow(ctx, x + w / 2, y + h / 2, 0.2, 'rgba(255,210,130,0.8)', glow * 0.7);
  }
  return { Room, SLOTS, get CS() { return CS; }, cam, layout, camFor, applyCam, toWorld, toScreen, makeTextures, drawTable, drawBook, drawEmptySlot, drawRoom, drawPiece, drawBridge, get landscape() { return landscape; }, get VW() { return VW; }, get VH() { return VH; }, get DPR() { return DPR; } };
})();
