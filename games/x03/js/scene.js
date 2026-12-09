'use strict';
// ---------- the room: static background (cached) + living light ----------
const SHELF = {
  x0: 340, x1: 1260, top: 70, cw: 184,
  cols: [432, 616, 800, 984, 1168],
  rows: { A: 470, B: 330, C: 190 }, // top surface of each board
  board: 16,
};
const WIN = { x0: 70, y0: 120, x1: 290, y1: 430, ix0: 84, iy0: 134, ix1: 276, iy1: 416 };
const RUG = { x: 800, y: 772, rx: 600, ry: 112 };
const LAMP = { x: 1478, baseY: 640, headX: 1440, headY: 300 };

// helper: wood surface with grain
function woodFill(ctx, x, y, w, h, base, rng, opt = {}) {
  const vertical = !!opt.vertical;
  const g = vertical ? ctx.createLinearGradient(x, y, x + w, y) : ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, shade(base, opt.hi ?? 0.08));
  g.addColorStop(1, shade(base, opt.lo ?? -0.08));
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const n = Math.max(3, Math.floor((vertical ? w : h) / 4));
  for (let i = 0; i < n; i++) {
    const p = (i + rng()) / n;
    ctx.strokeStyle = rng() < 0.5 ? `rgba(90,50,20,${0.05 + rng() * 0.07})` : `rgba(255,235,200,${0.04 + rng() * 0.06})`;
    ctx.lineWidth = 0.6 + rng() * 1.4;
    ctx.beginPath();
    const amp = 1 + rng() * 3, fr = 0.01 + rng() * 0.03, ph = rng() * 10;
    if (vertical) {
      const xx = x + p * w;
      for (let yy = y; yy <= y + h; yy += 6) { const ox = Math.sin(yy * fr + ph) * amp; yy === y ? ctx.moveTo(xx + ox, yy) : ctx.lineTo(xx + ox, yy); }
    } else {
      const yy = y + p * h;
      for (let xx = x; xx <= x + w; xx += 6) { const oy = Math.sin(xx * fr + ph) * amp; xx === x ? ctx.moveTo(xx, yy + oy) : ctx.lineTo(xx, yy + oy); }
    }
    ctx.stroke();
  }
  // occasional knot
  if (opt.knots && rng() < 0.5) {
    const kx = x + rng() * w, ky = y + rng() * h;
    ctx.strokeStyle = 'rgba(100,55,20,0.18)'; ctx.lineWidth = 1;
    for (let r = 2; r < 8; r += 2) { ctx.beginPath(); ctx.ellipse(kx, ky, r * (vertical ? 0.6 : 1.6), r * (vertical ? 1.6 : 0.6), 0, 0, TAU); ctx.stroke(); }
  }
  ctx.restore();
}

function poly(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
function rrect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function softShadow(ctx, x, y, rx, ry, a) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(40,22,10,${a})`); g.addColorStop(0.55, `rgba(40,22,10,${a * 0.5})`); g.addColorStop(1, 'rgba(40,22,10,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill();
  ctx.restore();
}

const Scene = {
  sprites: {},
  initSprites() {
    // soft cloud
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const cloud = mk(260, 120), cc = cloud.getContext('2d');
    const r = mulberry32(11);
    for (let i = 0; i < 14; i++) {
      const x = 50 + r() * 160, y = 60 + (r() - 0.5) * 30, rad = 22 + r() * 30;
      const g = cc.createRadialGradient(x, y - rad * 0.3, 0, x, y, rad);
      g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.7, 'rgba(250,252,255,0.75)'); g.addColorStop(1, 'rgba(240,246,255,0)');
      cc.fillStyle = g; cc.beginPath(); cc.arc(x, y, rad, 0, TAU); cc.fill();
    }
    this.sprites.cloud = cloud;
    // tree branch with leaves (origin at left-bottom)
    const br = mk(360, 300), bc = br.getContext('2d');
    const rr = mulberry32(5);
    bc.lineCap = 'round';
    const branch = (x, y, a, len, w, depth) => {
      const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      bc.strokeStyle = '#6b4a33'; bc.lineWidth = w;
      bc.beginPath(); bc.moveTo(x, y); bc.quadraticCurveTo((x + x2) / 2 + 6, (y + y2) / 2 - 6, x2, y2); bc.stroke();
      if (depth > 0) {
        branch(x2, y2, a - 0.4 - rr() * 0.3, len * 0.7, w * 0.65, depth - 1);
        branch(x2, y2, a + 0.3 + rr() * 0.3, len * 0.68, w * 0.62, depth - 1);
      } else {
        for (let i = 0; i < 9; i++) {
          const lx = x2 + (rr() - 0.5) * 50, ly = y2 + (rr() - 0.5) * 44;
          const la = rr() * TAU, ls = 9 + rr() * 8;
          bc.save(); bc.translate(lx, ly); bc.rotate(la);
          const gg = bc.createLinearGradient(-ls, 0, ls, 0);
          const hue = rr();
          gg.addColorStop(0, hue < 0.5 ? '#7fb55a' : '#5e9b45'); gg.addColorStop(1, hue < 0.5 ? '#a9d27a' : '#86bf5c');
          bc.fillStyle = gg;
          bc.beginPath(); bc.ellipse(0, 0, ls, ls * 0.5, 0, 0, TAU); bc.fill();
          bc.restore();
        }
      }
    };
    branch(350, 40, Math.PI * 0.86, 130, 14, 3);
    this.sprites.branch = br;
  },

  // ---------- static background (drawn once per resize) ----------
  renderBackground(ctx, view) {
    const rng = mulberry32(1234);
    // ceiling + wall
    ctx.fillStyle = '#f7f1e6';
    ctx.fillRect(view.x0, view.y0, view.x1 - view.x0, 40 - view.y0);
    this.drawWall(ctx, view, rng);
    this.drawWindowFrame(ctx, rng);
    this.drawFrameArt(ctx, rng);
    this.drawFloor(ctx, view, rng);
    this.drawShelf(ctx, rng);
    this.drawLampStatic(ctx);
    this.drawCushion(ctx);
    this.drawRug(ctx, rng);
    // ambient occlusion / vignette
    const v = ctx.createRadialGradient(800, 470, 400, 800, 470, 1150);
    v.addColorStop(0, 'rgba(60,35,20,0)'); v.addColorStop(1, 'rgba(60,35,20,0.28)');
    ctx.fillStyle = v; ctx.fillRect(view.x0, view.y0, view.x1 - view.x0, view.y1 - view.y0);
    // cut out window glass so the living sky shows through
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    const { ix0, iy0, ix1, iy1 } = WIN;
    ctx.fillRect(ix0, iy0, 176 - ix0, 271 - iy0);
    ctx.fillRect(184, iy0, ix1 - 184, 271 - iy0);
    ctx.fillRect(ix0, 279, 176 - ix0, iy1 - 279);
    ctx.fillRect(184, 279, ix1 - 184, iy1 - 279);
    ctx.restore();
  },

  drawWall(ctx, view, rng) {
    const y0 = 40, y1 = FLOOR_Y;
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, '#f8ead4'); g.addColorStop(0.35, '#f3e2c8'); g.addColorStop(1, '#e6d0b2');
    ctx.fillStyle = g; ctx.fillRect(view.x0, y0, view.x1 - view.x0, y1 - y0);
    // wallpaper stripes
    ctx.save();
    for (let x = Math.floor(view.x0 / 44) * 44; x < view.x1; x += 44) {
      ctx.fillStyle = 'rgba(214,170,140,0.10)'; ctx.fillRect(x, y0, 18, y1 - y0);
      ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(x + 18, y0, 2, y1 - y0);
    }
    // tiny sprigs
    for (let x = Math.floor(view.x0 / 44) * 44 + 31; x < view.x1; x += 44) {
      for (let y = 70 + ((x / 44) % 2) * 30; y < y1 - 30; y += 60) {
        ctx.fillStyle = 'rgba(190,120,110,0.18)';
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(120,150,100,0.16)';
        ctx.beginPath(); ctx.ellipse(x - 3, y + 4, 3, 1.4, 0.6, 0, TAU); ctx.fill();
      }
    }
    // paper grain
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = rng() < 0.5 ? 'rgba(120,90,60,0.05)' : 'rgba(255,255,255,0.06)';
      ctx.fillRect(view.x0 + rng() * (view.x1 - view.x0), y0 + rng() * (y1 - y0), 1.5, 1.5);
    }
    ctx.restore();
    // window glow on wall
    const wg = ctx.createRadialGradient(180, 280, 60, 180, 280, 420);
    wg.addColorStop(0, 'rgba(255,248,225,0.45)'); wg.addColorStop(1, 'rgba(255,248,225,0)');
    ctx.fillStyle = wg; ctx.fillRect(view.x0, y0, 700, y1 - y0);
    // crown molding
    const mg = ctx.createLinearGradient(0, 28, 0, 46);
    mg.addColorStop(0, '#fffaf2'); mg.addColorStop(0.5, '#efe6d8'); mg.addColorStop(0.75, '#fbf6ee'); mg.addColorStop(1, '#d9ccb8');
    ctx.fillStyle = mg; ctx.fillRect(view.x0, 28, view.x1 - view.x0, 18);
    const sg = ctx.createLinearGradient(0, 46, 0, 70);
    sg.addColorStop(0, 'rgba(90,60,30,0.16)'); sg.addColorStop(1, 'rgba(90,60,30,0)');
    ctx.fillStyle = sg; ctx.fillRect(view.x0, 46, view.x1 - view.x0, 24);
    // baseboard
    const bb = ctx.createLinearGradient(0, 572, 0, 600);
    bb.addColorStop(0, '#fbf7f0'); bb.addColorStop(0.15, '#e9e1d4'); bb.addColorStop(0.3, '#f6f1e8'); bb.addColorStop(1, '#ddd3c3');
    ctx.fillStyle = bb; ctx.fillRect(view.x0, 572, view.x1 - view.x0, 28);
    const ao = ctx.createLinearGradient(0, 540, 0, 572);
    ao.addColorStop(0, 'rgba(80,50,30,0)'); ao.addColorStop(1, 'rgba(80,50,30,0.12)');
    ctx.fillStyle = ao; ctx.fillRect(view.x0, 540, view.x1 - view.x0, 32);
  },

  drawWindowFrame(ctx, rng) {
    const { x0, y0, x1, y1, ix0, iy0, ix1, iy1 } = WIN;
    // recess shadow
    softShadow(ctx, 186, 285, 170, 190, 0.12);
    // frame
    const fg = ctx.createLinearGradient(x0, 0, x1, 0);
    fg.addColorStop(0, '#ffffff'); fg.addColorStop(1, '#e8e2d8');
    ctx.fillStyle = fg;
    rrect(ctx, x0, y0, x1 - x0, y1 - y0, 4); ctx.fill();
    // inner bevel (reveal) - lit side right
    ctx.fillStyle = '#d9d2c6';
    poly(ctx, [[ix0, iy0], [ix1, iy0], [ix1 - 6, iy0 + 6], [ix0 + 6, iy0 + 6]]); ctx.fill();
    ctx.fillStyle = '#ece6dc';
    poly(ctx, [[ix0, iy0], [ix0 + 6, iy0 + 6], [ix0 + 6, iy1 - 6], [ix0, iy1]]); ctx.fill();
    // mullions
    const mg = ctx.createLinearGradient(176, 0, 184, 0);
    mg.addColorStop(0, '#fffdf9'); mg.addColorStop(1, '#ddd6ca');
    ctx.fillStyle = mg; ctx.fillRect(176, iy0, 8, iy1 - iy0);
    ctx.fillStyle = '#f4efe7'; ctx.fillRect(ix0, 271, ix1 - ix0, 8);
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(ix0, 279, ix1 - ix0, 2);
    // sill
    const sy = y1;
    ctx.fillStyle = '#f3eee6';
    poly(ctx, [[x0 - 14, sy], [x1 + 14, sy], [x1 + 22, sy + 8], [x0 - 22, sy + 8]]); ctx.fill();
    ctx.fillStyle = '#e2dace'; ctx.fillRect(x0 - 22, sy + 8, x1 - x0 + 44, 10);
    softShadow(ctx, 180, sy + 26, 140, 10, 0.18);
    // small flower pot on the sill
    const px = 250, py = sy + 4;
    ctx.fillStyle = '#c4673f';
    poly(ctx, [[px - 15, py - 26], [px + 15, py - 26], [px + 11, py], [px - 11, py]]); ctx.fill();
    ctx.fillStyle = '#d9825a'; ctx.fillRect(px - 17, py - 30, 34, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; poly(ctx, [[px + 4, py - 24], [px + 15, py - 24], [px + 11, py], [px + 2, py]]); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.32;
      ctx.strokeStyle = i % 2 ? '#5f9a49' : '#73ad55'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px, py - 30); ctx.quadraticCurveTo(px + Math.cos(a) * 14, py - 44, px + Math.cos(a) * 24, py - 30 + Math.sin(a) * 26); ctx.stroke();
    }
    ctx.fillStyle = '#f5b3c4'; ctx.beginPath(); ctx.arc(px + 2, py - 58, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(px + 2, py - 58, 2.4, 0, TAU); ctx.fill();
    // curtain rod
    const rg = ctx.createLinearGradient(0, 98, 0, 108);
    rg.addColorStop(0, '#e9d3a3'); rg.addColorStop(0.5, '#b88d4f'); rg.addColorStop(1, '#7d5a2e');
    ctx.fillStyle = rg; rrect(ctx, 38, 98, 286, 9, 4); ctx.fill();
    for (const fx of [36, 326]) {
      const g2 = ctx.createRadialGradient(fx - 3, 99, 1, fx, 102, 9);
      g2.addColorStop(0, '#f5e4bd'); g2.addColorStop(1, '#8a6332');
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(fx, 102, 9, 0, TAU); ctx.fill();
    }
  },

  drawFrameArt(ctx, rng) {
    // child's crayon drawing in a frame (right wall)
    const x = 1320, y = 150, w = 190, h = 150;
    softShadow(ctx, x + w / 2 + 10, y + h / 2 + 12, w * 0.62, h * 0.62, 0.16);
    ctx.fillStyle = '#9a6b3c'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#c3935d'; ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
    ctx.fillStyle = '#fbf8f0'; ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
    const cx = x + 14, cy = y + 14, cw = w - 28, ch = h - 28;
    ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, cw, ch); ctx.clip();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const crayon = (col, wdt, pts) => {
      for (let k = 0; k < 2; k++) {
        ctx.strokeStyle = col; ctx.globalAlpha = 0.55 + k * 0.2; ctx.lineWidth = wdt;
        ctx.beginPath();
        pts.forEach((p, i) => { const jx = p[0] + (rng() - 0.5) * 2, jy = p[1] + (rng() - 0.5) * 2; i ? ctx.lineTo(jx, jy) : ctx.moveTo(jx, jy); });
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    // grass
    crayon('#5fae4f', 5, [[cx, cy + ch - 14], [cx + 40, cy + ch - 18], [cx + 90, cy + ch - 13], [cx + cw, cy + ch - 17]]);
    // sun
    ctx.fillStyle = 'rgba(255,196,40,0.75)'; ctx.beginPath(); ctx.arc(cx + 26, cy + 24, 13, 0, TAU); ctx.fill();
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; crayon('#f5b02a', 3, [[cx + 26 + Math.cos(a) * 17, cy + 24 + Math.sin(a) * 17], [cx + 26 + Math.cos(a) * 25, cy + 24 + Math.sin(a) * 25]]); }
    // house
    crayon('#e05555', 4, [[cx + 70, cy + 64], [cx + 95, cy + 40], [cx + 120, cy + 64], [cx + 70, cy + 64]]);
    ctx.fillStyle = 'rgba(80,140,230,0.45)'; ctx.fillRect(cx + 74, cy + 64, 42, 34);
    crayon('#3a6fc9', 3, [[cx + 74, cy + 64], [cx + 74, cy + 98], [cx + 116, cy + 98], [cx + 116, cy + 64]]);
    ctx.fillStyle = 'rgba(150,90,40,0.7)'; ctx.fillRect(cx + 90, cy + 80, 11, 18);
    // little people
    for (const [px, col] of [[cx + 136, '#e85d9a'], [cx + 150, '#3a8ad8']]) {
      ctx.strokeStyle = col; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(px, cy + 70, 6, 0, TAU); ctx.stroke();
      crayon(col, 3, [[px, cy + 76], [px, cy + 92]]);
      crayon(col, 3, [[px - 7, cy + 82], [px + 7, cy + 82]]);
      crayon(col, 3, [[px, cy + 92], [px - 5, cy + 100]]); crayon(col, 3, [[px, cy + 92], [px + 5, cy + 100]]);
    }
    ctx.restore();
    // glass sheen
    const gl = ctx.createLinearGradient(x, y, x + w, y + h);
    gl.addColorStop(0, 'rgba(255,255,255,0.18)'); gl.addColorStop(0.4, 'rgba(255,255,255,0)'); gl.addColorStop(0.55, 'rgba(255,255,255,0.08)'); gl.addColorStop(0.7, 'rgba(255,255,255,0)');
    ctx.fillStyle = gl; ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
  },

  drawFloor(ctx, view, rng) {
    const y0 = FLOOR_Y, y1 = Math.max(view.y1, H);
    const fg = ctx.createLinearGradient(0, y0, 0, y1);
    fg.addColorStop(0, '#b98252'); fg.addColorStop(1, '#d1a06a');
    ctx.fillStyle = fg; ctx.fillRect(view.x0, y0, view.x1 - view.x0, y1 - y0);
    // planks (converging)
    const toX = (x0, y) => VP.x + (x0 - VP.x) * (y - VP.y) / (y0 - VP.y);
    const spacing = 54;
    const xa = Math.floor((view.x0 - 2000) / spacing) * spacing, xb = view.x1 + 2000;
    for (let x = xa; x < xb; x += spacing) {
      const tone = rng();
      const base = tone < 0.33 ? '#c08a57' : tone < 0.66 ? '#b47c4b' : '#c9955f';
      // each plank is cut in lengths with staggered joints
      let z = 1, first = true;
      while (true) {
        const za = z, zb = z - (first ? 0.1 + rng() * 0.4 : 0.32 + rng() * 0.2);
        first = false;
        const ya = VP.y + (y0 - VP.y) / za, yb = VP.y + (y0 - VP.y) / Math.max(zb, 0.2);
        if (ya > y1) break;
        const p = [[toX(x, ya), ya], [toX(x + spacing, ya), ya], [toX(x + spacing, yb), yb], [toX(x, yb), yb]];
        const segTone = shade(base, (rng() - 0.5) * 0.12);
        ctx.fillStyle = segTone; poly(ctx, p); ctx.fill();
        // grain
        ctx.save(); poly(ctx, p); ctx.clip();
        for (let k = 0; k < 4; k++) {
          const f = 0.15 + rng() * 0.7;
          ctx.strokeStyle = rng() < 0.6 ? 'rgba(90,50,20,0.10)' : 'rgba(255,230,190,0.10)';
          ctx.lineWidth = 1 + rng();
          ctx.beginPath();
          const xs = x + spacing * f;
          ctx.moveTo(toX(xs, ya), ya);
          ctx.quadraticCurveTo(toX(xs + (rng() - 0.5) * 12, (ya + yb) / 2), (ya + yb) / 2, toX(xs + (rng() - 0.5) * 6, yb), yb);
          ctx.stroke();
        }
        ctx.restore();
        // joint line
        ctx.strokeStyle = 'rgba(70,40,18,0.35)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(p[2][0], p[2][1]); ctx.lineTo(p[3][0], p[3][1]); ctx.stroke();
        if (yb > y1) break;
        z = zb;
        if (z < 0.22) break;
      }
      // seam between planks
      ctx.strokeStyle = 'rgba(60,32,14,0.45)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(toX(x, y0), y0); ctx.lineTo(toX(x, y1 + 400), y1 + 400); ctx.stroke();
    }
    // varnish sheen: reflection of window
    const sh = ctx.createRadialGradient(330, 700, 20, 330, 700, 330);
    sh.addColorStop(0, 'rgba(255,240,210,0.22)'); sh.addColorStop(1, 'rgba(255,240,210,0)');
    ctx.fillStyle = sh; ctx.fillRect(view.x0, y0, 900, y1 - y0);
    // contact shadow at wall base
    const cs = ctx.createLinearGradient(0, y0, 0, y0 + 30);
    cs.addColorStop(0, 'rgba(50,25,10,0.3)'); cs.addColorStop(1, 'rgba(50,25,10,0)');
    ctx.fillStyle = cs; ctx.fillRect(view.x0, y0, view.x1 - view.x0, 30);
  },

  drawShelf(ctx, rng) {
    const S = SHELF, wood = '#d2a06a', woodDark = '#b58251';
    const x0 = S.x0, x1 = S.x1, top = S.top;
    // floor shadow
    softShadow(ctx, (x0 + x1) / 2 + 20, 606, (x1 - x0) * 0.56, 22, 0.35);
    // back panel
    woodFill(ctx, x0, top, x1 - x0, FLOOR_Y - top, '#b07a48', rng, { vertical: true, hi: -0.05, lo: -0.18 });
    const rowsTop = [top + 20, S.rows.C + S.board, S.rows.B + S.board];
    const rowsBot = [S.rows.C, S.rows.B, S.rows.A];
    const cubbyScale = 0.9; // depth
    const toBack = (x, y) => [VP.x + (x - VP.x) * cubbyScale, VP.y + (y - VP.y) * cubbyScale];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const cx0 = x0 + 14 + c * S.cw + (c ? 5 : 0), cx1 = x0 + 14 + (c + 1) * S.cw - (c < 4 ? 5 : 0) - (c === 4 ? 14 : 0);
        const cy0 = rowsTop[r], cy1 = rowsBot[r];
        const [bx0, by0] = toBack(cx0, cy0), [bx1, by1] = toBack(cx1, cy1);
        // back
        const bg = ctx.createLinearGradient(0, by0, 0, by1);
        bg.addColorStop(0, '#8f5f36'); bg.addColorStop(0.25, '#a8754a'); bg.addColorStop(1, '#b4825a');
        ctx.fillStyle = bg; ctx.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
        // grain on back
        ctx.save(); ctx.beginPath(); ctx.rect(bx0, by0, bx1 - bx0, by1 - by0); ctx.clip();
        for (let i = 0; i < 10; i++) {
          ctx.strokeStyle = `rgba(80,45,20,${0.06 + rng() * 0.06})`; ctx.lineWidth = 1;
          const gx = bx0 + rng() * (bx1 - bx0);
          ctx.beginPath(); ctx.moveTo(gx, by0); ctx.bezierCurveTo(gx + 4, by0 + 30, gx - 4, by1 - 30, gx + 2, by1); ctx.stroke();
        }
        ctx.restore();
        // ceiling (underside of board above): visible when cubby above eye level
        const ceil = [[cx0, cy0], [cx1, cy0], [bx1, by0], [bx0, by0]];
        ctx.fillStyle = cy0 < VP.y ? '#7a4f2c' : '#a06c40'; poly(ctx, ceil); ctx.fill();
        // floor of cubby (top of board) visible when below eye level
        const flo = [[cx0, cy1], [cx1, cy1], [bx1, by1], [bx0, by1]];
        const fgd = ctx.createLinearGradient(0, by1, 0, cy1);
        fgd.addColorStop(0, '#b98552'); fgd.addColorStop(1, '#dcae78');
        ctx.fillStyle = fgd; poly(ctx, flo); ctx.fill();
        // side walls
        const left = [[cx0, cy0], [bx0, by0], [bx0, by1], [cx0, cy1]];
        const right = [[cx1, cy0], [bx1, by0], [bx1, by1], [cx1, cy1]];
        ctx.fillStyle = '#c08c58'; poly(ctx, left); ctx.fill();   // lit by window
        ctx.fillStyle = '#93643a'; poly(ctx, right); ctx.fill();
        // AO in corners
        const ao = ctx.createLinearGradient(0, by0, 0, by0 + 40);
        ao.addColorStop(0, 'rgba(40,20,5,0.35)'); ao.addColorStop(1, 'rgba(40,20,5,0)');
        ctx.fillStyle = ao; ctx.fillRect(bx0, by0, bx1 - bx0, 40);
      }
    }
    // dividers (front edges)
    for (let c = 0; c <= 5; c++) {
      const xx = c === 0 ? x0 : c === 5 ? x1 - 14 : x0 + 14 + c * S.cw - 5;
      const ww = c === 0 || c === 5 ? 14 : 10;
      woodFill(ctx, xx, top, ww, S.rows.A + S.board - top, wood, rng, { vertical: true, hi: 0.12, lo: -0.05 });
      ctx.fillStyle = 'rgba(255,240,215,0.35)'; ctx.fillRect(xx, top, 1.5, S.rows.A + S.board - top);
      ctx.fillStyle = 'rgba(60,30,10,0.25)'; ctx.fillRect(xx + ww - 1.5, top, 1.5, S.rows.A + S.board - top);
    }
    // boards (front edges)
    const boards = [top, S.rows.C, S.rows.B, S.rows.A];
    boards.forEach((by, i) => {
      const th = i === 0 ? 20 : S.board;
      woodFill(ctx, x0 - 6, by, x1 - x0 + 12, th, wood, rng, { hi: 0.14, lo: -0.1, knots: true });
      ctx.fillStyle = 'rgba(255,245,225,0.5)'; ctx.fillRect(x0 - 6, by, x1 - x0 + 12, 1.5);
      ctx.fillStyle = 'rgba(70,35,10,0.35)'; ctx.fillRect(x0 - 6, by + th - 1.5, x1 - x0 + 12, 1.5);
    });
    // top surface (above shelf, seen from below => not visible), crown lip
    ctx.fillStyle = 'rgba(60,30,10,0.18)'; ctx.fillRect(x0 - 6, top + 20, x1 - x0 + 12, 4);
    // lower cabinet with drawers
    const cy0 = S.rows.A + S.board, cy1 = 576;
    woodFill(ctx, x0, cy0, x1 - x0, cy1 - cy0, woodDark, rng, { hi: 0.05, lo: -0.1 });
    for (let c = 0; c < 5; c++) {
      const dx0 = x0 + 18 + c * S.cw, dx1 = dx0 + S.cw - 14;
      const dy0 = cy0 + 8, dy1 = cy1 - 6;
      woodFill(ctx, dx0, dy0, dx1 - dx0, dy1 - dy0, wood, rng, { hi: 0.1, lo: -0.06, knots: true });
      ctx.strokeStyle = 'rgba(70,35,10,0.35)'; ctx.lineWidth = 2; ctx.strokeRect(dx0 + 1, dy0 + 1, dx1 - dx0 - 2, dy1 - dy0 - 2);
      ctx.strokeStyle = 'rgba(255,240,215,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(dx0 + 2, dy1 - 2); ctx.lineTo(dx0 + 2, dy0 + 2); ctx.lineTo(dx1 - 2, dy0 + 2); ctx.stroke();
      // knob
      const kx = (dx0 + dx1) / 2, ky = (dy0 + dy1) / 2;
      softShadow(ctx, kx + 4, ky + 6, 10, 5, 0.3);
      const kg = ctx.createRadialGradient(kx - 3, ky - 3, 1, kx, ky, 9);
      kg.addColorStop(0, '#f0cf9e'); kg.addColorStop(1, '#8e5e30');
      ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(kx, ky, 8, 0, TAU); ctx.fill();
    }
    // plinth
    woodFill(ctx, x0, 576, x1 - x0, FLOOR_Y - 576, '#9a6a3e', rng, { hi: 0, lo: -0.12 });
    // light from window falling across shelf (left brighter)
    const lg = ctx.createLinearGradient(x0, 0, x1, 0);
    lg.addColorStop(0, 'rgba(255,240,210,0.16)'); lg.addColorStop(1, 'rgba(30,15,5,0.10)');
    ctx.fillStyle = lg; ctx.fillRect(x0 - 6, top, x1 - x0 + 12, FLOOR_Y - top);
    this.drawShelfDecor(ctx, rng);
  },

  drawShelfDecor(ctx, rng) {
    const S = SHELF, C = S.cols, R = S.rows;
    // books
    const books = (x, y, n, lean) => {
      let bx = x;
      for (let i = 0; i < n; i++) {
        const w = 12 + rng() * 9, h = 70 + rng() * 26;
        const pal = ['#c0504d', '#4f81bd', '#9bbb59', '#e3a33a', '#8064a2', '#d9776b', '#3f8f8b', '#f0d27a'];
        const col = pal[Math.floor(rng() * pal.length)];
        const by = y - 4;
        ctx.save();
        ctx.translate(bx + w / 2, by);
        if (lean && i === n - 1) ctx.rotate(0.22);
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
        g.addColorStop(0, shade(col, 0.15)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.3));
        ctx.fillStyle = g; rrect(ctx, -w / 2, -h, w, h, 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-w / 2 + 2, -h + 12, w - 4, 3); ctx.fillRect(-w / 2 + 2, -18, w - 4, 3);
        ctx.restore();
        bx += w + 1;
      }
      softShadow(ctx, (x + bx) / 2, y - 3, (bx - x) / 2 + 6, 5, 0.3);
    };
    books(C[0] - 70, R.A, 6, true);
    books(C[3] - 30, R.B, 5, true);
    // lying books stack + globe-ish ball
    for (let i = 0; i < 3; i++) {
      const col = ['#4f81bd', '#c0504d', '#e3a33a'][i];
      const w = 110 - i * 10, h = 14;
      const x = C[1] - 70 + i * 4, y = R.A - 4 - (i + 1) * h;
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, shade(col, 0.2)); g.addColorStop(1, shade(col, -0.25));
      ctx.fillStyle = g; rrect(ctx, x, y, w, h, 2); ctx.fill();
      ctx.fillStyle = '#f4efe3'; ctx.fillRect(x + w - 6, y + 3, 5, h - 6);
    }
    softShadow(ctx, C[1] - 15, R.A - 3, 70, 5, 0.3);
    // potted plant (col0 C)
    {
      const x = C[0], y = R.C - 4;
      ctx.fillStyle = '#e9e4da';
      poly(ctx, [[x - 22, y - 36], [x + 22, y - 36], [x + 17, y], [x - 17, y]]); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; poly(ctx, [[x + 6, y - 36], [x + 22, y - 36], [x + 17, y], [x + 4, y]]); ctx.fill();
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.33;
        const len = 34 + rng() * 22;
        ctx.save(); ctx.translate(x + (i - 4) * 2, y - 36); ctx.rotate(a + Math.PI / 2);
        const g = ctx.createLinearGradient(0, 0, 0, -len);
        g.addColorStop(0, '#3e7a3a'); g.addColorStop(1, '#79b85d');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -len / 2, 7, len / 2, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      softShadow(ctx, x, y + 1, 26, 5, 0.3);
    }
    // basket (col1 B)
    {
      const x = C[1], y = R.B - 4;
      softShadow(ctx, x + 6, y, 62, 7, 0.35);
      const g = ctx.createLinearGradient(x - 55, 0, x + 55, 0);
      g.addColorStop(0, '#e0b679'); g.addColorStop(1, '#a8783e');
      ctx.fillStyle = g; poly(ctx, [[x - 58, y - 56], [x + 58, y - 56], [x + 50, y], [x - 50, y]]); ctx.fill();
      ctx.strokeStyle = 'rgba(110,70,25,0.45)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) { const yy = y - 6 - i * 9; ctx.beginPath(); ctx.moveTo(x - 56 + i, yy); ctx.lineTo(x + 56 - i, yy); ctx.stroke(); }
      for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(x + i * 10.5, y - 56); ctx.lineTo(x + i * 9, y); ctx.stroke(); }
      ctx.fillStyle = '#c99a5a'; rrect(ctx, x - 60, y - 62, 120, 9, 4); ctx.fill();
      // folded cloth peeking
      ctx.fillStyle = '#f0a9b5'; rrect(ctx, x - 40, y - 70, 50, 12, 5); ctx.fill();
      ctx.fillStyle = '#9fd0e8'; rrect(ctx, x + 4, y - 68, 40, 10, 5); ctx.fill();
    }
    // photo frame (col2 B) - landscape photo
    {
      const x = C[2] + 34, y = R.B - 4;
      softShadow(ctx, x + 6, y, 36, 5, 0.35);
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06);
      ctx.fillStyle = '#f4f0e8'; ctx.fillRect(-30, -78, 60, 76);
      const pg = ctx.createLinearGradient(0, -70, 0, -12);
      pg.addColorStop(0, '#9fd4f5'); pg.addColorStop(0.6, '#d8f0fb'); pg.addColorStop(0.61, '#7cbf6a'); pg.addColorStop(1, '#5c9c4e');
      ctx.fillStyle = pg; ctx.fillRect(-24, -72, 48, 62);
      ctx.fillStyle = '#4f8f46'; ctx.beginPath(); ctx.moveTo(-24, -34); ctx.quadraticCurveTo(-6, -52, 10, -36); ctx.quadraticCurveTo(18, -44, 24, -38); ctx.lineTo(24, -10); ctx.lineTo(-24, -10); ctx.fill();
      ctx.fillStyle = '#d8c7a5'; ctx.fillRect(-8, -2, 16, 4);
      ctx.restore();
      // small books lying left
      ctx.fillStyle = '#8064a2'; rrect(ctx, C[2] - 70, y - 14, 70, 12, 2); ctx.fill();
      ctx.fillStyle = '#9bbb59'; rrect(ctx, C[2] - 66, y - 25, 62, 11, 2); ctx.fill();
    }
    // jar with crayons (col3 A)
    {
      const x = C[3] - 30, y = R.A - 4;
      const cols = ['#e64b3c', '#f2a51a', '#f7dc3b', '#4cb05a', '#3c7fd6', '#8a4fc0', '#e66aa6'];
      cols.forEach((c, i) => {
        ctx.save(); ctx.translate(x - 12 + i * 4, y - 40); ctx.rotate((i - 3) * 0.08);
        ctx.fillStyle = c; ctx.fillRect(-3, -34, 6, 40);
        ctx.beginPath(); ctx.moveTo(-3, -34); ctx.lineTo(0, -42); ctx.lineTo(3, -34); ctx.fill();
        ctx.restore();
      });
      const jg = ctx.createLinearGradient(x - 22, 0, x + 22, 0);
      jg.addColorStop(0, 'rgba(255,255,255,0.55)'); jg.addColorStop(0.3, 'rgba(220,235,240,0.25)'); jg.addColorStop(1, 'rgba(160,180,190,0.45)');
      ctx.fillStyle = jg; rrect(ctx, x - 22, y - 50, 44, 50, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 21, y - 49, 42, 48);
      softShadow(ctx, x + 4, y, 28, 5, 0.25);
      // rolled paper
      ctx.fillStyle = '#f7f3ea'; rrect(ctx, x + 34, y - 22, 70, 18, 9); ctx.fill();
      ctx.fillStyle = '#e4ddd0'; ctx.beginPath(); ctx.ellipse(x + 100, y - 13, 5, 9, 0, 0, TAU); ctx.fill();
    }
    // folded blankets (col4 A)
    {
      const x = C[4], y = R.A - 4;
      softShadow(ctx, x + 6, y, 72, 6, 0.35);
      [['#9fc7e2', 24], ['#f3c6a0', 22], ['#c9b8e3', 20]].forEach(([c, h], i) => {
        const yy = y - (i + 1) * 22;
        const g = ctx.createLinearGradient(0, yy, 0, yy + h);
        g.addColorStop(0, shade(c, 0.25)); g.addColorStop(1, shade(c, -0.15));
        ctx.fillStyle = g; rrect(ctx, x - 66 + i * 3, yy, 132 - i * 6, h, 9); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.setLineDash([3, 4]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x - 58 + i * 3, yy + 5); ctx.lineTo(x + 58 - i * 3, yy + 5); ctx.stroke(); ctx.setLineDash([]);
      });
    }
    // globe (col4 C)
    {
      const x = C[4], y = R.C - 4;
      softShadow(ctx, x + 5, y, 30, 5, 0.35);
      ctx.fillStyle = '#7a5530'; poly(ctx, [[x - 18, y], [x + 18, y], [x + 8, y - 8], [x - 8, y - 8]]); ctx.fill();
      ctx.fillRect(x - 2, y - 22, 4, 16);
      const gx = x, gy = y - 60, gr = 34;
      const g = ctx.createRadialGradient(gx - 12, gy - 12, 4, gx, gy, gr);
      g.addColorStop(0, '#9fd6f2'); g.addColorStop(1, '#2f6f9e');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, gr, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(gx, gy, gr, 0, TAU); ctx.clip();
      ctx.fillStyle = 'rgba(120,180,90,0.85)';
      ctx.beginPath(); ctx.ellipse(gx - 10, gy - 8, 12, 16, 0.4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(gx + 14, gy + 10, 9, 13, -0.3, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(gx + 6, gy - 22, 8, 5, 0, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#b8935a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(gx, gy, gr + 5, -2.0, 1.2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(gx - 12, gy - 14, 8, 5, -0.6, 0, TAU); ctx.fill();
    }
    // music box (col2 C)
    {
      const x = C[2] - 20, y = R.C - 4;
      softShadow(ctx, x + 8, y, 50, 6, 0.35);
      const g = ctx.createLinearGradient(0, y - 40, 0, y);
      g.addColorStop(0, '#a5603a'); g.addColorStop(1, '#6e3a20');
      ctx.fillStyle = g; rrect(ctx, x - 40, y - 38, 80, 38, 3); ctx.fill();
      ctx.fillStyle = '#b8714a'; rrect(ctx, x - 43, y - 46, 86, 10, 3); ctx.fill();
      ctx.fillStyle = '#e8c56d'; ctx.beginPath(); ctx.arc(x, y - 20, 5, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(240,210,140,0.6)'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 34, y - 33, 68, 28);
      // tiny windup key on the side
      ctx.fillStyle = '#d9b45a'; ctx.fillRect(x + 40, y - 22, 8, 3); ctx.beginPath(); ctx.ellipse(x + 52, y - 21, 4, 8, 0, 0, TAU); ctx.fill();
    }
  },

  drawLampStatic(ctx) {
    const L = LAMP;
    softShadow(ctx, L.x + 10, L.baseY + 4, 60, 12, 0.35);
    // base
    const bg = ctx.createRadialGradient(L.x - 10, L.baseY - 8, 2, L.x, L.baseY - 4, 40);
    bg.addColorStop(0, '#6d6a66'); bg.addColorStop(1, '#2d2b29');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(L.x, L.baseY - 4, 38, 10, 0, 0, TAU); ctx.fill();
    // pole
    const pg = ctx.createLinearGradient(L.x - 4, 0, L.x + 4, 0);
    pg.addColorStop(0, '#d8d4cc'); pg.addColorStop(0.4, '#8b8780'); pg.addColorStop(1, '#3d3a36');
    ctx.fillStyle = pg; ctx.fillRect(L.x - 4, 330, 8, L.baseY - 334);
    // arm to head
    ctx.strokeStyle = '#6f6b64'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(L.x, 336); ctx.quadraticCurveTo(L.x - 2, 300, L.headX + 18, L.headY + 4); ctx.stroke();
  },
  drawLampHead(ctx, on) {
    const L = LAMP;
    ctx.save(); ctx.translate(L.headX, L.headY); ctx.rotate(-0.55);
    // shade (cone) facing down-left toward rug
    const sg = ctx.createLinearGradient(-30, 0, 30, 0);
    sg.addColorStop(0, '#f0e6d2'); sg.addColorStop(0.5, '#d9c7a3'); sg.addColorStop(1, '#a69072');
    ctx.fillStyle = sg;
    poly(ctx, [[-14, -26], [14, -26], [34, 22], [-34, 22]]); ctx.fill();
    ctx.fillStyle = on > 0.01 ? `rgba(255,236,170,${0.6 + 0.4 * on})` : '#8a7a62';
    ctx.beginPath(); ctx.ellipse(0, 22, 34, 8, 0, 0, TAU); ctx.fill();
    if (on > 0.01) { // glowing fabric
      ctx.fillStyle = `rgba(255,220,150,${0.45 * on})`; poly(ctx, [[-14, -26], [14, -26], [34, 22], [-34, 22]]); ctx.fill();
    }
    ctx.restore();
  },

  drawCushion(ctx) {
    // a soft floor cushion under the window
    const x = 170, y = 668;
    softShadow(ctx, x + 10, y + 18, 120, 22, 0.4);
    const g = ctx.createRadialGradient(x - 40, y - 30, 10, x, y, 130);
    g.addColorStop(0, '#f6c2c9'); g.addColorStop(0.6, '#e39aa6'); g.addColorStop(1, '#b86d7a');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, 118, 40, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y - 4, 100, 30, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.fillStyle = 'rgba(150,70,85,0.35)'; ctx.beginPath(); ctx.arc(x, y - 2, 5, 0, TAU); ctx.fill();
  },

  drawRug(ctx, rng) {
    const R = RUG;
    // rug thickness shadow
    softShadow(ctx, R.x + 14, R.y + 10, R.rx + 18, R.ry + 14, 0.32);
    const rings = ['#e9dcc4', '#c98f86', '#9fb7a0', '#e9dcc4', '#8fb0c8', '#e3c179', '#e9dcc4', '#c98f86', '#9fb7a0', '#efe3cc'];
    const n = rings.length;
    for (let i = 0; i < n; i++) {
      const f = 1 - i / n;
      const rx = R.rx * f, ry = R.ry * f;
      ctx.fillStyle = rings[i];
      ctx.beginPath(); ctx.ellipse(R.x, R.y, rx, ry, 0, 0, TAU); ctx.fill();
      // braid texture: slanted short strokes along the ring
      const circ = Math.PI * (rx + ry);
      const cnt = Math.floor(circ / 9);
      const rMid = f - 0.5 / n;
      for (let k = 0; k < cnt; k++) {
        const a = (k / cnt) * TAU;
        const px = R.x + Math.cos(a) * R.rx * rMid, py = R.y + Math.sin(a) * R.ry * rMid;
        ctx.save(); ctx.translate(px, py);
        ctx.rotate(Math.atan2(Math.cos(a) * R.ry, -Math.sin(a) * R.rx) + (k % 2 ? 0.7 : -0.7));
        ctx.fillStyle = k % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(60,30,20,0.14)';
        ctx.beginPath(); ctx.ellipse(0, 0, 6, 2.6 * (0.6 + 0.4 * Math.abs(Math.sin(a))), 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      // groove between rings
      ctx.strokeStyle = 'rgba(60,35,20,0.18)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(R.x, R.y, rx, ry, 0, 0, TAU); ctx.stroke();
    }
    // fibre fuzz
    for (let i = 0; i < 2600; i++) {
      const a = rng() * TAU, rr = Math.sqrt(rng());
      const x = R.x + Math.cos(a) * R.rx * rr, y = R.y + Math.sin(a) * R.ry * rr;
      ctx.fillStyle = rng() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(50,30,20,0.07)';
      ctx.fillRect(x, y, 1.5, 1.2);
    }
    // light falloff: window-lit left, darker right; thickness on front edge
    const lg = ctx.createLinearGradient(R.x - R.rx, 0, R.x + R.rx, 0);
    lg.addColorStop(0, 'rgba(255,245,220,0.18)'); lg.addColorStop(1, 'rgba(40,20,10,0.14)');
    ctx.save(); ctx.beginPath(); ctx.ellipse(R.x, R.y, R.rx, R.ry, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = lg; ctx.fillRect(R.x - R.rx, R.y - R.ry, R.rx * 2, R.ry * 2);
    ctx.restore();
    ctx.strokeStyle = 'rgba(80,50,35,0.35)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(R.x, R.y + 2, R.rx, R.ry, 0, 0.1, Math.PI - 0.1); ctx.stroke();
  },

  // ---------- living parts ----------
  t: 0, sun: 1, curtain: 1 /* 1=open 0=closed */, dark: 0, lampOn: 0,
  clouds: [{ x: 60, y: 175, s: 0.8, v: 5 }, { x: 230, y: 230, s: 0.55, v: 3.5 }, { x: -60, y: 300, s: 0.7, v: 4.2 }],
  birds: [],
  motes: [],
  initMotes() {
    for (let i = 0; i < 46; i++) this.motes.push({ u: Math.random(), v: Math.random(), ph: Math.random() * TAU, sp: rand(0.006, 0.02), sz: rand(0.8, 2.2) });
  },
  update(dt) {
    this.t += dt;
    this.sun = 0.86 + 0.14 * noise1(this.t * 0.06 + 3);
    for (const c of this.clouds) { c.x += c.v * dt; if (c.x > 320) c.x = -180; }
    for (const m of this.motes) { m.v += m.sp * dt * 0.5; m.u += Math.sin(this.t * 0.3 + m.ph) * 0.004 * dt; if (m.v > 1) { m.v = 0; m.u = Math.random(); } }
    if (Math.random() < dt * 0.05 && this.birds.length < 2) {
      this.birds.push({ x: 60, y: rand(170, 260), vx: rand(60, 90), ph: 0 });
      Sound.bird();
    }
    for (const b of this.birds) { b.x += b.vx * dt; b.ph += dt * 14; b.y += Math.sin(b.ph * 0.3) * 0.3; }
    this.birds = this.birds.filter((b) => b.x < 320);
  },
  drawOutside(ctx) {
    const { ix0, iy0, ix1, iy1 } = WIN;
    ctx.save();
    ctx.beginPath(); ctx.rect(ix0, iy0, ix1 - ix0, iy1 - iy0); ctx.clip();
    const sg = ctx.createLinearGradient(0, iy0, 0, iy1);
    sg.addColorStop(0, '#6fb9ef'); sg.addColorStop(0.7, '#bfe3fb'); sg.addColorStop(1, '#e8f5fd');
    ctx.fillStyle = sg; ctx.fillRect(ix0, iy0, ix1 - ix0, iy1 - iy0);
    // sun glow
    const sun = ctx.createRadialGradient(ix0 + 20, iy0 + 10, 4, ix0 + 20, iy0 + 10, 160);
    sun.addColorStop(0, `rgba(255,252,230,${0.9 * this.sun})`); sun.addColorStop(1, 'rgba(255,252,230,0)');
    ctx.fillStyle = sun; ctx.fillRect(ix0, iy0, ix1 - ix0, iy1 - iy0);
    for (const c of this.clouds) ctx.drawImage(this.sprites.cloud, c.x, c.y - 60 * c.s, 260 * c.s, 120 * c.s);
    // distant rooftops & trees
    ctx.fillStyle = '#9cc48c';
    ctx.beginPath(); ctx.moveTo(ix0, iy1);
    for (let x = ix0; x <= ix1; x += 8) ctx.lineTo(x, 372 + Math.sin(x * 0.07) * 8 + Math.sin(x * 0.19) * 4);
    ctx.lineTo(ix1, iy1); ctx.fill();
    ctx.fillStyle = '#d98b6a'; poly(ctx, [[196, 376], [222, 352], [248, 376]]); ctx.fill();
    ctx.fillStyle = '#f2e7d6'; ctx.fillRect(201, 376, 42, 40);
    ctx.fillStyle = '#8fb5d6'; ctx.fillRect(210, 386, 10, 10); ctx.fillRect(226, 386, 10, 10);
    ctx.fillStyle = '#7fae6e';
    ctx.beginPath(); ctx.ellipse(120, 384, 40, 26, 0, 0, TAU); ctx.fill();
    // birds
    ctx.strokeStyle = '#3b3b48'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const b of this.birds) {
      const f = Math.sin(b.ph) * 5;
      ctx.beginPath(); ctx.moveTo(b.x - 7, b.y - f); ctx.quadraticCurveTo(b.x - 3, b.y - 3, b.x, b.y); ctx.quadraticCurveTo(b.x + 3, b.y - 3, b.x + 7, b.y - f); ctx.stroke();
    }
    // swaying branch
    const sway = Math.sin(this.t * 0.9) * 0.03 + noise1(this.t * 0.4) * 0.03;
    ctx.save(); ctx.translate(ix1 + 6, iy0 + 10); ctx.rotate(sway);
    ctx.drawImage(this.sprites.branch, -350, -40, 360, 300);
    ctx.restore();
    // glass reflection
    const rg = ctx.createLinearGradient(ix0, iy0, ix1, iy1);
    rg.addColorStop(0, 'rgba(255,255,255,0.18)'); rg.addColorStop(0.35, 'rgba(255,255,255,0)'); rg.addColorStop(0.5, 'rgba(255,255,255,0.10)'); rg.addColorStop(0.62, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg; ctx.fillRect(ix0, iy0, ix1 - ix0, iy1 - iy0);
    ctx.restore();
  },

  drawCurtains(ctx) {
    const o = this.curtain, t = this.t;
    const panel = (side) => {
      // side -1: left panel, 1: right
      const rodX = side < 0 ? 44 : 320;
      const closedEdge = 182, openEdge = side < 0 ? 104 : 260;
      const edge = lerp(closedEdge, openEdge, o);
      const top = 106, bot = 452;
      const tieY = 300;
      const pinch = o * 0.55;
      const sway = Math.sin(t * 0.8 + side) * 3 * (0.4 + 0.6 * (1 - o)) + noise1(t * 0.5 + side * 7) * 2;
      const xs = (y) => { // inner edge x at height y
        const k = 1 - pinch * Math.exp(-Math.pow((y - tieY) / 70, 2));
        const e = rodX + (edge - rodX) * k;
        return e + sway * ((y - top) / (bot - top));
      };
      const outer = (y) => rodX + side * 6 * Math.exp(-Math.pow((y - tieY) / 80, 2)) * pinch * 0 + sway * ((y - top) / (bot - top)) * 0.3;
      ctx.beginPath();
      ctx.moveTo(outer(top), top);
      for (let y = top; y <= bot; y += 8) ctx.lineTo(outer(y), y);
      // hem wave
      const xa = outer(bot), xb = xs(bot);
      for (let i = 0; i <= 10; i++) { const x = lerp(xa, xb, i / 10); ctx.lineTo(x, bot + Math.sin(i * 1.6) * 3); }
      for (let y = bot; y >= top; y -= 8) ctx.lineTo(xs(y), y);
      ctx.closePath();
      const g = ctx.createLinearGradient(Math.min(rodX, edge), 0, Math.max(rodX, edge), 0);
      const folds = 6 + Math.round((1 - o) * 4);
      for (let i = 0; i <= folds; i++) {
        const f = i / folds;
        g.addColorStop(f, i % 2 ? 'rgba(236,196,120,0.93)' : 'rgba(250,226,168,0.93)');
      }
      ctx.fillStyle = g; ctx.fill();
      // backlight glow through fabric when closed
      if (o < 0.95) {
        ctx.fillStyle = `rgba(255,235,180,${0.25 * (1 - o) * this.sun})`; ctx.fill();
      }
      ctx.strokeStyle = 'rgba(160,110,50,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
      // tie-back band
      if (pinch > 0.05) {
        const tx = (outer(tieY) + xs(tieY)) / 2;
        ctx.fillStyle = `rgba(200,110,90,${pinch * 1.6})`;
        rrect(ctx, Math.min(outer(tieY), xs(tieY)) - 2, tieY - 6, Math.abs(xs(tieY) - outer(tieY)) + 4, 12, 5); ctx.fill();
        ctx.beginPath(); ctx.arc(tx, tieY, 5, 0, TAU); ctx.fill();
      }
      // rings on rod
      ctx.fillStyle = '#b08850';
      const n = 6;
      for (let i = 0; i < n; i++) { const x = lerp(outer(top), xs(top), i / (n - 1)); ctx.beginPath(); ctx.arc(x, 103, 3.5, 0, TAU); ctx.fill(); }
    };
    panel(-1); panel(1);
  },

  // light pouring from the window
  sunPower() { return this.sun * this.curtain * (1 - this.dark * 0.9); },
  floorPatch() {
    // window projected onto floor (4 panes), parallelogram to the lower right
    const map = (u, v) => { // u: 0..1 across window, v: 0..1 down window
      const x = lerp(lerp(300, 520, v), lerp(520, 760, v), u);
      const y = lerp(628, 742, v) + u * 10;
      return [x, y];
    };
    return map;
  },
  drawSunPatch(ctx) {
    const p = this.sunPower();
    if (p < 0.02) return;
    const map = this.floorPatch();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const panes = [[0, 0, 0.47, 0.48], [0.53, 0, 1, 0.48], [0, 0.52, 0.47, 1], [0.53, 0.52, 1, 1]];
    for (const [u0, v0, u1, v1] of panes) {
      poly(ctx, [map(u0, v0), map(u1, v0), map(u1, v1), map(u0, v1)]);
      ctx.fillStyle = `rgba(255,214,150,${0.16 * p})`; ctx.fill();
    }
    ctx.restore();
  },
  drawShaft(ctx) {
    const p = this.sunPower();
    if (p < 0.02) return;
    const map = this.floorPatch();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const a = [WIN.ix0, WIN.iy0], b = [WIN.ix1, WIN.iy0], c = map(1, 1), d = map(0, 1);
    const top = [WIN.ix0 + 10, WIN.iy0 + 10], m1 = map(1, 0);
    const g = ctx.createLinearGradient(180, 250, 600, 720);
    g.addColorStop(0, `rgba(255,236,190,${0.10 * p})`); g.addColorStop(1, `rgba(255,236,190,${0.03 * p})`);
    ctx.fillStyle = g;
    poly(ctx, [a, b, [WIN.ix1, WIN.iy1], c, d, [WIN.ix0, WIN.iy1]]); ctx.fill();
    // dust motes
    for (const m of this.motes) {
      const x0 = lerp(WIN.ix0, WIN.ix1, m.u), y0 = lerp(WIN.iy0, WIN.iy1, 0.5);
      const fp = map(m.u, 0.5);
      const x = lerp(x0, fp[0], m.v), y = lerp(y0, fp[1], m.v) - 60 * Math.sin(m.v * Math.PI) * 0.3;
      const tw = 0.5 + 0.5 * Math.sin(this.t * 1.7 + m.ph * 3);
      ctx.fillStyle = `rgba(255,245,215,${0.5 * tw * p * Math.sin(m.v * Math.PI)})`;
      ctx.beginPath(); ctx.arc(x, y, m.sz, 0, TAU); ctx.fill();
    }
    ctx.restore();
  },
};
