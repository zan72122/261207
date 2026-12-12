// d06 — 舞台：森の広場（遠景・地面・上の葉・光）と、いつも動いているもの
(function () {
  'use strict';
  const D6 = window.D6;
  const S = (D6.scene = {});
  const rnd = D6.rnd, r = D6.r;

  // ---------- タイル分けした背景レイヤー ----------
  class Layer {
    constructor(x0, x1, y0, y1, par) {
      this.x0 = x0; this.x1 = x1; this.y0 = y0; this.y1 = y1; this.par = par;
      this.ops = []; this.tiles = []; this.tileW = 256;
    }
    op(x0, x1, fn) { this.ops.push({ x0, x1, fn }); }
    build(k) {
      this.k = k; this.tiles = [];
      const h = this.y1 - this.y0;
      const pad = 3;
      this.pad = pad;
      for (let tx = this.x0; tx < this.x1; tx += this.tileW) {
        const cv = D6.canvas((this.tileW + pad * 2) * k, h * k);
        const g = cv.g;
        g.setTransform(k, 0, 0, k, -(tx - pad) * k, -this.y0 * k);
        g.save(); g.beginPath(); g.rect(tx - pad, this.y0, this.tileW + pad * 2, h); g.clip();
        for (const o of this.ops) {
          if (o.x1 < tx - pad - 2 || o.x0 > tx + this.tileW + pad + 2) continue;
          g.save(); o.fn(g); g.restore();
        }
        g.restore();
        this.tiles.push({ x: tx, c: cv.c });
      }
    }
    draw(ctx, V, camX) {
      const off = camX * this.par;
      const k = V.s * V.dpr;
      const y = Math.round((this.y0 + V.offY) * k), yh = Math.round((this.y1 + V.offY) * k) - y;
      const sp = this.pad * this.k, sw = this.tileW * this.k, sh = (this.y1 - this.y0) * this.k;
      for (const t of this.tiles) {
        const a = Math.round((t.x - off) * k), b = Math.round((t.x + this.tileW - off) * k);
        if (b < 0 || a > V.pw) continue;
        ctx.drawImage(t.c, sp, 0, sw, sh, a, y, b - a, yh);
      }
    }
  }

  // ---------- 葉のかたまり（木の樹冠） ----------
  function crown(L, cx, cy, rx, ry, pal, leaf, seed, opt = {}) {
    D6.seed(seed);
    const blobs = [];
    const n = Math.round(10 + (rx * ry) / 900);
    for (let i = 0; i < n; i++) {
      const a = rnd(Math.PI * 2), d = Math.sqrt(r()) * 0.78;
      const br = Math.min(rx, ry) * rnd(0.3, 0.5);
      blobs.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d * 0.95, br]);
    }
    blobs.sort((p, q) => p[1] - q[1]);
    const leaves = [];
    for (const b of blobs) {
      const m = Math.round((b[2] * b[2]) / (leaf * leaf) * 1.1);
      for (let i = 0; i < m; i++) {
        const a = rnd(Math.PI * 2), d = Math.sqrt(r());
        const x = b[0] + Math.cos(a) * b[2] * d, y = b[1] + Math.sin(a) * b[2] * d;
        // 光：塊の左上 + 樹冠全体の左上
        const lb = (-(Math.cos(a) * d) * 0.55 - (Math.sin(a) * d) * 0.85) * 0.5 + 0.5;
        const lc = (-(x - cx) / rx * 0.5 - (y - cy) / ry * 0.8) * 0.5 + 0.5;
        const l = D6.clamp(lb * 0.55 + lc * 0.6 + rnd(-0.18, 0.18) - 0.08, 0, 1);
        leaves.push([x, y, l, rnd(Math.PI * 2)]);
      }
    }
    const x0 = cx - rx * 1.3, x1 = cx + rx * 1.3;
    L.op(x0, x1, (g) => {
      // 影の土台
      g.fillStyle = D6.rgba(pal.dark);
      g.beginPath();
      for (const b of blobs) { g.moveTo(b[0] + b[2], b[1]); g.arc(b[0], b[1], b[2] * 0.98, 0, Math.PI * 2); }
      g.fill();
      for (const b of blobs) {
        const gr = g.createRadialGradient(b[0] - b[2] * 0.4, b[1] - b[2] * 0.45, 0, b[0], b[1], b[2]);
        gr.addColorStop(0, D6.rgba(pal.mid, 0.9));
        gr.addColorStop(1, D6.rgba(pal.dark, 0));
        g.fillStyle = gr;
        g.beginPath(); g.arc(b[0], b[1], b[2], 0, Math.PI * 2); g.fill();
      }
      const dots = new D6.Dots();
      const cols = [pal.dark, pal.mid, pal.light, pal.hi];
      for (const lf of leaves) {
        const l = lf[2];
        const ci = l < 0.3 ? 0 : l < 0.55 ? 1 : l < 0.8 ? 2 : 3;
        const c = D6.mix(cols[ci], cols[Math.min(3, ci + 1)], r() * 0.5);
        dots.add(D6.qcol(c, 14), 0.9, lf[0], lf[1], leaf * 0.62, leaf * 0.36, lf[3]);
      }
      dots.flush(g);
      if (opt.haze) { // 遠くはかすむ
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = D6.rgba(opt.hazeCol || '#cfe3ea', opt.haze);
        g.fillRect(x0, cy - ry * 1.3, x1 - x0, ry * 2.6);
        g.globalCompositeOperation = 'source-over';
      }
    });
  }

  function trunk(L, x, yBase, yTop, w, col, seed, haze = 0) {
    D6.seed(seed);
    const lines = [];
    for (let i = 0; i < w * 1.6; i++) {
      const lx = rnd(-0.5, 0.5), ly = rnd(yTop, yBase), ll = rnd(8, 30);
      lines.push([lx, ly, ll, r()]);
    }
    L.op(x - w * 2, x + w * 2, (g) => {
      const pts = [];
      const N = 16;
      for (let i = 0; i <= N; i++) {
        const t = i / N, y = D6.lerp(yTop, yBase, t);
        const ww = w * (0.75 + 0.25 * t) * (1 + Math.pow(t, 6) * 0.9);
        pts.push([x - ww / 2 + Math.sin(t * 5 + seed) * 1.5, y]);
      }
      for (let i = N; i >= 0; i--) {
        const t = i / N, y = D6.lerp(yTop, yBase, t);
        const ww = w * (0.75 + 0.25 * t) * (1 + Math.pow(t, 6) * 0.9);
        pts.push([x + ww / 2 + Math.sin(t * 4 + seed * 2) * 1.5, y]);
      }
      D6.path(g, pts);
      const gr = g.createLinearGradient(x - w, 0, x + w, 0);
      gr.addColorStop(0, D6.rgba(D6.shade(col, 0.25)));
      gr.addColorStop(0.4, D6.rgba(col));
      gr.addColorStop(1, D6.rgba(D6.shade(col, -0.5)));
      g.fillStyle = gr; g.fill();
      g.save(); g.clip();
      const st = new D6.Strokes();
      for (const ln of lines) {
        const xx = x + ln[0] * w * 1.2;
        const c = ln[3] < 0.5 ? D6.shade(col, -0.35) : D6.shade(col, 0.15);
        st.add(D6.qcol(c), (w * 0.05).toFixed(2), 0.5, xx, ln[1], xx + rnd(-1, 1), ln[1] + ln[2]);
      }
      st.flush(g);
      // 根元のこけ
      const gm = g.createLinearGradient(0, yBase - 40, 0, yBase);
      gm.addColorStop(0, 'rgba(90,120,50,0)'); gm.addColorStop(1, 'rgba(90,120,50,0.55)');
      g.fillStyle = gm; g.fillRect(x - w * 2, yBase - 40, w * 4, 40);
      if (haze) { g.fillStyle = D6.rgba('#cfe3ea', haze); g.fillRect(x - w * 2, yTop, w * 4, yBase - yTop); }
      g.restore();
    });
  }

  // ---------- 遠景 ----------
  function buildFar() {
    const L = new Layer(-260, 1960, 0, 430, 0.6);
    L.op(-1e4, 1e4, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, 330);
      gr.addColorStop(0, '#79b5ea'); gr.addColorStop(0.45, '#a8d2f2'); gr.addColorStop(1, '#e4f1f2');
      g.fillStyle = gr; g.fillRect(-1e4, 0, 2e4, 430);
    });
    // 雲
    D6.seed(31);
    for (let i = 0; i < 7; i++) {
      const cx = -200 + i * 330 + rnd(-60, 60), cy = rnd(40, 120), w = rnd(120, 220);
      const puffs = [];
      for (let j = 0; j < 9; j++) puffs.push([cx + rnd(-w / 2, w / 2), cy + rnd(-10, 12), rnd(18, 38)]);
      L.op(cx - w, cx + w, (g) => {
        for (const p of puffs) {
          const gr = g.createRadialGradient(p[0] - p[2] * 0.3, p[1] - p[2] * 0.4, 0, p[0], p[1], p[2]);
          gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(250,252,255,0.7)'); gr.addColorStop(1, 'rgba(235,245,252,0)');
          g.fillStyle = gr; g.beginPath(); g.arc(p[0], p[1], p[2], 0, Math.PI * 2); g.fill();
        }
      });
    }
    // かすんだ遠い森
    D6.seed(41);
    const ridge = [];
    for (let x = -280; x <= 2020; x += 14) ridge.push([x, 205 + D6.fbm(x * 0.008, 3.1, 3) * 70 + Math.sin(x * 0.05) * 4 + (x <= 1920 ? rnd(-4, 4) : 0)]);
    L.op(-1e4, 1e4, (g) => {
      g.beginPath(); g.moveTo(-280, 430);
      for (const p of ridge) g.lineTo(p[0], p[1]);
      g.lineTo(2020, 430); g.closePath();
      const gr = g.createLinearGradient(0, 190, 0, 330);
      gr.addColorStop(0, '#b9d3c3'); gr.addColorStop(1, '#8fb39a');
      g.fillStyle = gr; g.fill();
      // こまかい木の頭
      D6.seed(42);
      const dots = new D6.Dots();
      for (let i = 0; i < 900; i++) {
        const x = rnd(-280, 1920);
        const top = 205 + D6.fbm(x * 0.008, 3.1, 3) * 70;
        const y = top + rnd(0, 70);
        const c = D6.mix('#a6c6ae', '#d3e5cc', D6.clamp(1 - (y - top) / 60 + rnd(-0.3, 0.2), 0, 1));
        dots.add(D6.qcol(c, 16), 0.7, x, y, rnd(4, 9), rnd(3, 6), 0);
      }
      dots.flush(g);
    });
    // 奥の木々
    const pal = { dark: '#3a6537', mid: '#5f8f42', light: '#8fb653', hi: '#c6dc78' };
    D6.seed(51);
    const trees = [];
    for (let x = -240; x < 1900; x += rnd(120, 190)) trees.push(x);
    for (const x of trees) {
      const s = rnd(0.75, 1.15);
      const base = 345 + rnd(-6, 8);
      trunk(L, x + rnd(-10, 10), base, base - 150 * s, 15 * s, '#6b5848', Math.floor(x + 900), 0.18);
    }
    for (const x of trees) {
      const s = rnd(0.75, 1.15);
      const cy = 205 - 40 * s + rnd(-15, 15);
      crown(L, x, cy, 105 * s, 95 * s, pal, 6, Math.floor(x * 7 + 3), { haze: 0.12 });
    }
    // 横長の画面用に右はしを少したす
    for (let x = trees[trees.length - 1] + 150; x < 2060; x += 150) {
      const s = rnd(0.8, 1.1), base = 345 + rnd(-6, 8);
      trunk(L, x, base, base - 150 * s, 15 * s, '#6b5848', Math.floor(x + 900), 0.18);
      crown(L, x, 205 - 40 * s + rnd(-15, 15), 105 * s, 95 * s, pal, 6, Math.floor(x * 7 + 3), { haze: 0.12 });
    }
    // 林床
    L.op(-1e4, 1e4, (g) => {
      const gr = g.createLinearGradient(0, 300, 0, 430);
      gr.addColorStop(0, 'rgba(60,92,48,0)'); gr.addColorStop(0.35, 'rgba(60,92,48,0.85)'); gr.addColorStop(1, '#5a843d');
      g.fillStyle = gr; g.fillRect(-1e4, 300, 2e4, 130);
    });
    return L;
  }

  // ---------- 地面（広場） ----------
  function onSoil(x, y) {
    const B = D6.B;
    const dx = (x - B.x) / 312, dy = (y - B.y - 70) / 108;
    return dx * dx + dy * dy < 1 - 0.25 * D6.vnoise(x * 0.05, y * 0.05);
  }
  function onCloth(x, y) {
    const A = D6.A;
    if (y < A.y + 8 || y > A.y + 240) return false;
    const v = (y - A.y - 6) / 230;
    const xl = D6.lerp(A.x - 283, A.x - 328, v), xr = D6.lerp(A.x + 288, A.x + 328, v);
    return x > xl + 2 && x < xr - 2;
  }
  function buildNear() {
    const L = new Layer(-320, 2260, 300, 900, 1);
    // 草地の土台
    L.op(-1e4, 1e4, (g) => {
      const gr = g.createLinearGradient(0, 312, 0, 900);
      gr.addColorStop(0, '#5f8a3c'); gr.addColorStop(0.1, '#7ea548'); gr.addColorStop(0.3, '#9ac457');
      gr.addColorStop(0.7, '#8fbc4d'); gr.addColorStop(1, '#7aa942');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(-1e4, 900); g.lineTo(-1e4, 330);
      for (let x = -340; x <= 2260; x += 10) g.lineTo(x, 330 + Math.sin(x * 0.02) * 3 + D6.vnoise(x * 0.03, 1) * 8 - 6);
      g.lineTo(1e4, 330); g.lineTo(1e4, 900); g.closePath(); g.fill();
    });
    // まだら（日なたと影）
    const nc = D6.canvas(260, 60);
    {
      const id = nc.g.createImageData(260, 60);
      for (let y = 0; y < 60; y++) for (let x = 0; x < 260; x++) {
        const n = D6.fbm(x * 0.06, y * 0.16, 4);
        const i = (y * 260 + x) * 4;
        const v = n - 0.5;
        if (v > 0) { id.data[i] = 235; id.data[i + 1] = 240; id.data[i + 2] = 150; id.data[i + 3] = Math.min(255, v * 300); }
        else { id.data[i] = 40; id.data[i + 1] = 70; id.data[i + 2] = 30; id.data[i + 3] = Math.min(255, -v * 260); }
      }
      nc.g.putImageData(id, 0, 0);
    }
    L.op(-1e4, 1e4, (g) => {
      g.globalAlpha = 0.5;
      g.imageSmoothingEnabled = true;
      g.drawImage(nc.c, -340, 320, 2600, 600);
      g.globalAlpha = 1;
      // 奥は森の影
      const gr = g.createLinearGradient(0, 320, 0, 420);
      gr.addColorStop(0, 'rgba(40,70,35,0.55)'); gr.addColorStop(1, 'rgba(40,70,35,0)');
      g.fillStyle = gr; g.fillRect(-1e4, 320, 2e4, 100);
    });
    // かまどのまわりの土
    const B = D6.B;
    D6.seed(61);
    const soil = D6.ellPts(B.x, B.y + 70, 330, 118, 64, 0, 0.18, 4);
    const pebbles = [];
    for (let i = 0; i < 90; i++) {
      const a = rnd(Math.PI * 2), d = Math.sqrt(r()) * 0.95;
      pebbles.push([B.x + Math.cos(a) * 320 * d, B.y + 70 + Math.sin(a) * 112 * d, rnd(1.5, 4.5), r()]);
    }
    L.op(B.x - 360, B.x + 360, (g) => {
      D6.path(g, soil);
      const gr = g.createRadialGradient(B.x - 40, B.y + 50, 20, B.x, B.y + 70, 340);
      gr.addColorStop(0, '#b59b78'); gr.addColorStop(0.6, '#a68a66'); gr.addColorStop(0.9, 'rgba(140,128,80,0.7)'); gr.addColorStop(1, 'rgba(120,130,70,0)');
      g.fillStyle = gr; g.fill();
      g.save(); g.clip();
      const dots = new D6.Dots();
      D6.seed(62);
      for (let i = 0; i < 1400; i++) {
        const x = B.x + rnd(-340, 340), y = B.y + 70 + rnd(-120, 120);
        dots.add(D6.qcol(D6.mix('#8a7055', '#d2bf9e', r()), 10), 0.35, x, y, rnd(0.6, 1.8), rnd(0.4, 1.1), 0);
      }
      dots.flush(g);
      for (const p of pebbles) {
        const c = D6.mix('#9a948a', '#d8d2c4', p[3]);
        g.fillStyle = D6.rgba(D6.shade(c, -0.35), 0.5);
        g.beginPath(); g.ellipse(p[0] + p[2] * 0.4, p[1] + p[2] * 0.4, p[2], p[2] * 0.6, 0, 0, 7); g.fill();
        g.fillStyle = D6.rgba(c);
        g.beginPath(); g.ellipse(p[0], p[1], p[2], p[2] * 0.62, 0, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.beginPath(); g.ellipse(p[0] - p[2] * 0.3, p[1] - p[2] * 0.25, p[2] * 0.4, p[2] * 0.22, 0, 0, 7); g.fill();
      }
      // 灰
      const ga = g.createRadialGradient(B.x, B.y + 90, 0, B.x, B.y + 90, 200);
      ga.addColorStop(0, 'rgba(120,110,105,0.45)'); ga.addColorStop(1, 'rgba(120,110,105,0)');
      g.fillStyle = ga; g.fillRect(B.x - 300, B.y - 40, 600, 260);
      g.restore();
    });
    // チェックの布（ボウルの下）
    const A = D6.A;
    const cloth = { bl: [A.x - 330, A.y + 230], br: [A.x + 330, A.y + 236], tl: [A.x - 285, A.y + 6], tr: [A.x + 290, A.y + 2] };
    L.op(A.x - 360, A.x + 360, (g) => {
      const P = (u, v) => { // u:0..1 左→右, v:0..1 奥→手前
        const top = [D6.lerp(cloth.tl[0], cloth.tr[0], u), D6.lerp(cloth.tl[1], cloth.tr[1], u)];
        const bot = [D6.lerp(cloth.bl[0], cloth.br[0], u), D6.lerp(cloth.bl[1], cloth.br[1], u)];
        const vv = Math.pow(v, 1.15);
        const wv = Math.sin(u * 9 + v * 3) * 2.5 * v + Math.sin(u * 23) * 1.2;
        return [D6.lerp(top[0], bot[0], vv), D6.lerp(top[1], bot[1], vv) + wv];
      };
      // 布の影
      g.fillStyle = 'rgba(40,60,20,0.25)';
      g.beginPath();
      const out = [];
      for (let i = 0; i <= 20; i++) out.push(P(i / 20, 0)); for (let i = 0; i <= 20; i++) out.push(P(1, i / 20));
      for (let i = 20; i >= 0; i--) out.push(P(i / 20, 1)); for (let i = 20; i >= 0; i--) out.push(P(0, i / 20));
      g.save(); g.translate(5, 6); D6.path(g, out); g.fill(); g.restore();
      D6.path(g, out); g.fillStyle = '#fbf6ee'; g.fill();
      g.save(); g.clip();
      const NU = 14, NV = 9;
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
        const a = P(i / NU, j / NV), b = P((i + 1) / NU, j / NV), c = P((i + 1) / NU, (j + 1) / NV), d = P(i / NU, (j + 1) / NV);
        const odd = (i % 2) + (j % 2);
        if (odd === 0) continue;
        g.fillStyle = odd === 2 ? 'rgba(206,64,64,0.92)' : 'rgba(222,104,104,0.55)';
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill();
      }
      // 織り目
      g.globalAlpha = 0.08; g.strokeStyle = '#7a3a2a'; g.lineWidth = 0.5;
      for (let i = 0; i <= 140; i++) { const a = P(i / 140, 0), b = P(i / 140, 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      g.globalAlpha = 1;
      // しわの陰と光
      const gs = g.createLinearGradient(A.x - 330, 0, A.x + 330, 0);
      gs.addColorStop(0, 'rgba(255,255,240,0.18)'); gs.addColorStop(0.5, 'rgba(255,255,255,0)'); gs.addColorStop(1, 'rgba(60,40,30,0.14)');
      g.fillStyle = gs; g.fillRect(A.x - 340, A.y, 680, 250);
      g.restore();
    });
    // 奥のしげみの列（遠景とのつなぎめ）
    D6.seed(71);
    for (let x0 = -330; x0 < 2240; x0 += 128) {
      const tufts = [];
      for (let i = 0; i < 26; i++) tufts.push([x0 + rnd(0, 128), 330 + rnd(-14, 10), rnd(10, 26), r()]);
      L.op(x0 - 30, x0 + 160, (g) => {
        const dots = new D6.Dots();
        for (const t of tufts) {
          for (let k = 0; k < 26; k++) {
            const a = rnd(Math.PI * 2), d = Math.sqrt(r());
            const x = t[0] + Math.cos(a) * t[2] * d, y = t[1] + Math.sin(a) * t[2] * 0.7 * d;
            const l = D6.clamp(0.5 - Math.sin(a) * d * 0.5 - Math.cos(a) * d * 0.25 + rnd(-0.2, 0.2), 0, 1);
            dots.add(D6.qcol(D6.mix('#3c6532', '#a2c55a', l), 10), 0.95, x, y, rnd(2.5, 4), rnd(1.5, 2.6), rnd(7));
          }
        }
        dots.flush(g);
      });
    }
    // 草の葉
    D6.seed(81);
    const colsDark = ['#4b7a2b', '#5a8a33', '#3f6c27'];
    const colsLit = ['#8fbd4c', '#a8cc5c', '#c4dc74', '#7fb042'];
    for (let x0 = -330; x0 < 2240; x0 += 64) {
      const blades = [];
      const nb = 380;
      for (let i = 0; i < nb; i++) {
        const y = 335 + Math.pow(r(), 0.85) * 570;
        const t = D6.clamp((y - 335) / 500, 0, 1.2);
        const h = 2.5 + Math.pow(t, 1.25) * 22 * rnd(0.6, 1.2);
        const x = x0 + rnd(0, 64);
        const sun = D6.fbm(x * 0.006, y * 0.012, 3);
        if (onSoil(x, y) || onCloth(x, y)) { if (r() < 0.9) continue; }
        blades.push([x, y, h, rnd(-0.45, 0.45), sun, r()]);
      }
      blades.sort((p, q) => p[1] - q[1]);
      L.op(x0 - 20, x0 + 84, (g) => {
        const st = new D6.Strokes();
        for (const b of blades) {
          const lit = b[4] > 0.47 ? 1 : 0;
          const col = lit ? colsLit[Math.floor(b[5] * colsLit.length)] : colsDark[Math.floor(b[5] * colsDark.length)];
          const w = Math.max(0.6, b[2] * 0.1);
          st.add(col, w.toFixed(1), 0.85, b[0], b[1], b[0] + Math.sin(b[3]) * b[2], b[1] - Math.cos(b[3]) * b[2]);
        }
        st.flush(g);
      });
    }
    // 花：しろつめくさ・たんぽぽ・すみれ
    D6.seed(91);
    const flowers = [];
    for (let i = 0; i < 170; i++) {
      const x = rnd(-320, 2230), y = 360 + Math.pow(r(), 0.8) * 520;
      if (Math.abs(x - D6.B.x) < 360 && Math.abs(y - D6.B.y - 70) < 125) continue; // 土の上は除く
      if (Math.abs(x - D6.A.x) < 340 && y > D6.A.y && y < D6.A.y + 240) continue; // 布の上は除く
      flowers.push([x, y, D6.pick([0, 0, 0, 1, 1, 2]), r()]);
    }
    flowers.sort((p, q) => p[1] - q[1]);
    for (const f of flowers) {
      L.op(f[0] - 20, f[0] + 20, (g) => {
        const s = 0.35 + D6.clamp((f[1] - 360) / 480, 0, 1.2) * 0.9;
        const x = f[0], y = f[1];
        if (f[2] === 0) { // しろつめくさ
          g.strokeStyle = '#5d8a35'; g.lineWidth = 1.1 * s;
          g.beginPath(); g.moveTo(x, y + 6 * s); g.lineTo(x + 1 * s, y); g.stroke();
          const gr = g.createRadialGradient(x - 2 * s, y - 2 * s, 0, x, y, 6 * s);
          gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#f1ede4'); gr.addColorStop(1, '#d8cfc6');
          g.fillStyle = gr; g.beginPath(); g.arc(x, y - 1 * s, 5.5 * s, 0, 7); g.fill();
          g.fillStyle = 'rgba(200,150,160,0.35)'; g.beginPath(); g.arc(x + 1.5 * s, y + 1 * s, 3 * s, 0, 7); g.fill();
        } else if (f[2] === 1) { // たんぽぽ
          g.strokeStyle = '#6c9a3a'; g.lineWidth = 1.2 * s;
          g.beginPath(); g.moveTo(x, y + 8 * s); g.lineTo(x, y); g.stroke();
          for (let k = 0; k < 14; k++) {
            const a = (k / 14) * Math.PI * 2;
            g.fillStyle = k % 2 ? '#f5c518' : '#ffd93a';
            g.beginPath(); g.ellipse(x + Math.cos(a) * 3.2 * s, y + Math.sin(a) * 1.9 * s, 3.4 * s, 1.1 * s, a, 0, 7); g.fill();
          }
          g.fillStyle = '#f0b000'; g.beginPath(); g.ellipse(x, y, 2.4 * s, 1.6 * s, 0, 0, 7); g.fill();
        } else { // すみれ
          g.strokeStyle = '#5d8a35'; g.lineWidth = 1 * s;
          g.beginPath(); g.moveTo(x, y + 6 * s); g.quadraticCurveTo(x + 2 * s, y + 2 * s, x, y); g.stroke();
          g.fillStyle = '#8a63c8';
          for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 - 1.57; g.beginPath(); g.ellipse(x + Math.cos(a) * 2.6 * s, y + Math.sin(a) * 2.2 * s, 2.4 * s, 1.5 * s, a, 0, 7); g.fill(); }
          g.fillStyle = '#fff2a0'; g.beginPath(); g.arc(x, y, 0.9 * s, 0, 7); g.fill();
        }
      });
    }
    return L;
  }

  // ---------- 上から垂れる葉（手前の木の枝） ----------
  function buildCanopy() {
    const L = new Layer(-300, 2400, -40, 170, 1.12);
    const pal = { dark: '#3c6a2e', mid: '#6d9e3e', light: '#a9cd5a', hi: '#dcec8c' };
    const spots = [[-120, 10, 260, 90], [200, -10, 170, 60], [720, -20, 150, 50], [1150, -14, 200, 62], [1620, -6, 180, 70], [2050, 10, 260, 95], [2350, 0, 200, 80]];
    let i = 0;
    for (const s of spots) {
      // 枝
      const sd = 300 + i * 13;
      D6.seed(sd);
      const br = [[s[0] - s[2], s[1] - 30], [s[0] - s[2] * 0.3, s[1] + 10], [s[0] + s[2] * 0.4, s[1] + 8 + rnd(-10, 10)], [s[0] + s[2] * 0.9, s[1] + 24]];
      L.op(s[0] - s[2] - 20, s[0] + s[2] + 20, (g) => {
        g.strokeStyle = '#5a4634'; g.lineWidth = 7; g.lineCap = 'round';
        g.beginPath(); g.moveTo(br[0][0], br[0][1]);
        g.bezierCurveTo(br[1][0], br[1][1], br[2][0], br[2][1], br[3][0], br[3][1]); g.stroke();
        g.strokeStyle = 'rgba(255,240,200,0.35)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(br[0][0], br[0][1] - 2);
        g.bezierCurveTo(br[1][0], br[1][1] - 2, br[2][0], br[2][1] - 2, br[3][0], br[3][1] - 2); g.stroke();
      });
      crown(L, s[0], s[1], s[2], s[3], pal, 9, sd + 1);
      i++;
    }
    return L;
  }

  // ---------- しげみ（動物が顔を出す） ----------
  function makeBush(seed, w, h) {
    D6.seed(seed);
    const pal = { dark: '#2f5a2a', mid: '#4f8a36', light: '#86b84c', hi: '#c5df78' };
    const blobs = [];
    for (let i = 0; i < 16; i++) {
      const a = rnd(Math.PI, Math.PI * 2), d = Math.sqrt(r()) * 0.8;
      blobs.push([Math.cos(a) * w * 0.5 * d, -h * 0.45 + Math.sin(a) * h * 0.5 * d, rnd(0.25, 0.38) * h]);
    }
    for (let i = 0; i < 6; i++) blobs.push([rnd(-w * 0.45, w * 0.45), -rnd(10, 25), rnd(0.25, 0.32) * h]);
    blobs.sort((p, q) => p[1] - q[1]);
    return D6.sprite(-w * 0.75, -h * 1.15, w * 0.75, 12, 2, (g) => {
      D6.shadow(g, 6, 0, w * 0.6, 10, 0.3);
      g.fillStyle = pal.dark;
      g.beginPath(); for (const b of blobs) { g.moveTo(b[0] + b[2], b[1]); g.arc(b[0], b[1], b[2], 0, 7); } g.fill();
      const dots = new D6.Dots();
      for (const b of blobs) {
        const m = Math.round(b[2] * b[2] / 9);
        for (let i = 0; i < m; i++) {
          const a = rnd(7), d = Math.sqrt(r());
          const x = b[0] + Math.cos(a) * b[2] * d, y = b[1] + Math.sin(a) * b[2] * d;
          const l = D6.clamp(0.5 - Math.sin(a) * d * 0.45 - Math.cos(a) * d * 0.25 - (y + h * 0.5) / h * 0.3 + rnd(-0.2, 0.2), 0, 1);
          const ci = l < 0.3 ? pal.dark : l < 0.55 ? pal.mid : l < 0.82 ? pal.light : pal.hi;
          dots.add(D6.qcol(ci, 14), 0.95, x, y, rnd(3.5, 5.5), rnd(2, 3.2), rnd(7));
        }
      }
      dots.flush(g);
      // 根元の暗がり
      const gr = g.createLinearGradient(0, -20, 0, 4);
      gr.addColorStop(0, 'rgba(30,50,20,0)'); gr.addColorStop(1, 'rgba(30,50,20,0.5)');
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = gr; g.fillRect(-w, -25, w * 2, 40);
      g.globalCompositeOperation = 'source-over';
    });
  }

  // ---------- 作る ----------
  S.build = function (V) {
    const k = Math.min(2, V.s * V.dpr);
    if (!S.far) { S.far = buildFar(); S.near = buildNear(); S.canopy = buildCanopy(); }
    S.far.build(Math.min(1.3, k * 0.65));
    S.near.build(k);
    S.canopy.build(Math.min(1.6, k));
    if (!S.bushSprites) S.bushSprites = [makeBush(5, 150, 92), makeBush(6, 170, 100), makeBush(7, 140, 86), makeBush(8, 160, 96)];
    if (!S.sunDot) { S.sunDot = D6.softDot(128, '#fff6c8'); S.leafShadow = D6.softDot(64, '#2c4a1c'); }
    initAmbient();
  };

  // ---------- 光の筋 ----------
  S.drawRays = function (g, V, t) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    const rays = [[0.06, 0.2, 140, 0.07], [0.2, 0.33, 90, 0.06], [0.38, 0.52, 120, 0.05], [0.62, 0.7, 80, 0.045]];
    for (let i = 0; i < rays.length; i++) {
      const rr = rays[i];
      const a = rr[3] * (0.65 + 0.35 * Math.sin(t * 0.35 + i * 1.7) * Math.sin(t * 0.13 + i));
      const x0 = V.camX - 120 + V.viewW * rr[0], x1 = V.camX - 120 + V.viewW * rr[1];
      const gr = g.createLinearGradient(x0, -V.offY, x0 + 380, 760);
      gr.addColorStop(0, 'rgba(255,248,215,' + a + ')');
      gr.addColorStop(1, 'rgba(255,248,215,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x0, -V.offY - 10); g.lineTo(x0 + rr[2] * 0.3 + (x1 - x0), -V.offY - 10);
      g.lineTo(x1 + 520 + rr[2], 800); g.lineTo(x0 + 520, 800); g.closePath();
      g.fill();
    }
    g.restore();
  };

  // ---------- いつも動いているもの ----------
  const amb = { leaves: [], butterflies: [], dapples: [] };
  function initAmbient() {
    if (amb.init) return;
    amb.init = true;
    for (let i = 0; i < 2; i++) amb.butterflies.push({ x: D6.A.x + D6.mr(-300, 300), y: D6.mr(380, 520), t: D6.mr(100), ph: D6.mr(7), vx: 0, vy: 0, kind: i });
    // 木もれ日（地面の光の斑点）
    D6.seed(123);
    for (let i = 0; i < 34; i++) {
      const x = rnd(-250, 2150), y = rnd(345, 470);
      amb.dapples.push({ x, y, s: rnd(20, 60), ph: rnd(7), sp: rnd(0.4, 1.1) });
    }
  }
  S.update = function (dt, t, V) {
    // 落ち葉
    if (Math.random() < dt * 0.25 && amb.leaves.length < 6) {
      amb.leaves.push({ x: V.camX + D6.mr(-50, V.viewW), y: -V.offY - 20, vx: D6.mr(5, 25), vy: D6.mr(25, 40), rot: D6.mr(7), vr: D6.mr(-2, 2), ph: D6.mr(7), col: D6.pick(['#9cc24e', '#c8c856', '#e0b84a', '#7fae45']), land: D6.mr(560, 800), life: 0 });
    }
    for (const l of amb.leaves) {
      l.life += dt;
      if (l.y < l.land) {
        l.x += (l.vx + Math.sin(t * 2 + l.ph) * 30) * dt; l.y += l.vy * dt;
        l.rot += (l.vr + Math.sin(t * 3 + l.ph) * 2) * dt;
      } else { l.rest = (l.rest || 0) + dt; }
    }
    amb.leaves = amb.leaves.filter((l) => !(l.rest > 14));
    // ちょうちょ
    for (const b of amb.butterflies) {
      b.t += dt;
      const cx = V.camX + V.viewW * (b.kind ? 0.78 : 0.2), cy = 430 + (b.kind ? -20 : 30);
      const tx = cx + Math.sin(b.t * 0.23 + b.ph) * 160 + Math.sin(b.t * 0.7) * 40;
      const ty = cy + Math.sin(b.t * 0.31 + b.ph * 2) * 60 + Math.sin(b.t * 1.3) * 20;
      b.vx += (tx - b.x) * dt * 1.2 - b.vx * dt * 0.8; b.vy += (ty - b.y) * dt * 1.2 - b.vy * dt * 0.8;
      b.x += b.vx * dt; b.y += b.vy * dt + Math.sin(b.t * 9) * 0.6;
    }
  };
  S.drawGroundFx = function (g, V, t) {
    // 木もれ日
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const d of amb.dapples) {
      if (d.x < V.camX - 80 || d.x > V.camX + V.viewW + 80) continue;
      const a = 0.18 + 0.16 * Math.sin(t * d.sp + d.ph) * Math.sin(t * d.sp * 0.37 + d.ph * 2);
      if (a <= 0.02) continue;
      g.globalAlpha = a;
      const w = d.s * (1 + 0.1 * Math.sin(t * 0.9 + d.ph));
      g.drawImage(S.sunDot, d.x - w, d.y - w * 0.3, w * 2, w * 0.6);
    }
    g.restore();
    // 地面の落ち葉
    for (const l of amb.leaves) if (l.y >= l.land) drawLeaf(g, l, Math.min(1, (14 - l.rest) / 3));
  };
  function drawLeaf(g, l, a = 1) {
    g.save(); g.globalAlpha = a;
    g.translate(l.x, l.y); g.rotate(l.rot);
    const sq = l.y < l.land ? Math.abs(Math.cos(l.rot * 0.7 + l.ph)) * 0.8 + 0.2 : 0.55;
    g.scale(1, sq);
    g.fillStyle = l.col;
    g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(0, -6, 9, 0); g.quadraticCurveTo(0, 6, -9, 0); g.fill();
    g.strokeStyle = 'rgba(80,90,30,0.5)'; g.lineWidth = 0.6;
    g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.stroke();
    g.restore();
  }
  S.drawAir = function (g, V, t) {
    for (const l of amb.leaves) if (l.y < l.land) drawLeaf(g, l);
    for (const b of amb.butterflies) drawButterfly(g, b, t);
  };
  function drawButterfly(g, b, t) {
    const f = Math.abs(Math.sin(b.t * 13 + b.ph));
    g.save();
    g.translate(b.x, b.y);
    g.rotate(D6.clamp(b.vx * 0.004, -0.4, 0.4));
    const col = b.kind ? '#fbf6e4' : '#fff1a8';
    for (const side of [-1, 1]) {
      g.save(); g.scale(side * (0.25 + 0.75 * f), 1);
      g.fillStyle = col;
      g.beginPath(); g.ellipse(6, -4, 7, 5.5, -0.5, 0, 7); g.fill();
      g.beginPath(); g.ellipse(5, 4, 5, 4, 0.5, 0, 7); g.fill();
      g.fillStyle = 'rgba(70,70,70,0.6)';
      g.beginPath(); g.arc(10, -7, 1.8, 0, 7); g.fill();
      g.fillStyle = 'rgba(80,80,80,0.5)';
      g.beginPath(); g.arc(6, -3, 1.2, 0, 7); g.fill();
      g.restore();
    }
    g.fillStyle = '#3d3a32'; g.beginPath(); g.ellipse(0, 0, 1.4, 5, 0, 0, 7); g.fill();
    g.restore();
  }
  // 手前の草（ゆれる）
  const fg = [];
  S.initFg = function () {
    D6.seed(999);
    for (let i = 0; i < 160; i++) fg.push({ x: rnd(-300, 2200), h: rnd(24, 52), lean: rnd(-0.3, 0.3), ph: rnd(7), c: D6.pick(['#6a9a38', '#7fae45', '#93be52', '#5a8a32', '#a7c95e']), w: rnd(2.2, 3.6) });
  };
  S.drawFg = function (g, V, t) {
    const yb = 834 + 6;
    g.lineCap = 'round';
    for (const b of fg) {
      if (b.x < V.camX - 60 || b.x > V.camX + V.viewW + 60) continue;
      const sw = Math.sin(t * 1.3 + b.ph + b.x * 0.01) * 0.12 + b.lean;
      g.strokeStyle = b.c; g.lineWidth = b.w;
      g.beginPath(); g.moveTo(b.x, yb);
      g.quadraticCurveTo(b.x + sw * b.h * 0.4, yb - b.h * 0.6, b.x + sw * b.h, yb - b.h);
      g.stroke();
    }
  };
  S.Layer = Layer;
})();
