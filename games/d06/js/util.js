// d06 おおきな カステラ — 共通ユーティリティ
(function () {
  'use strict';
  const D6 = (window.D6 = window.D6 || {});

  // ---------- 乱数（絵の下ごしらえは固定シードで毎回同じ絵に） ----------
  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  let R = mulberry(20261211);
  D6.seed = (s) => { R = mulberry(s); };
  D6.r = () => R();
  D6.rnd = (a, b) => (b === undefined ? R() * a : a + R() * (b - a));
  D6.rint = (a, b) => Math.floor(D6.rnd(a, b + 1));
  D6.pick = (arr) => arr[Math.floor(R() * arr.length)];
  // 実行時用（シード無関係）
  D6.mr = (a, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

  // ---------- 数学 ----------
  const clamp = (D6.clamp = (v, a, b) => (v < a ? a : v > b ? b : v));
  D6.lerp = (a, b, t) => a + (b - a) * t;
  D6.inv = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
  D6.smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  D6.ss = (a, b, v) => D6.smooth((v - a) / (b - a));
  D6.easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  D6.easeIn = (t) => Math.pow(clamp(t, 0, 1), 3);
  D6.easeInOut = (t) => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  D6.easeOutBack = (t, s = 1.70158) => { t = clamp(t, 0, 1) - 1; return t * t * ((s + 1) * t + s) + 1; };
  D6.dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  D6.damp = (cur, target, k, dt) => target + (cur - target) * Math.exp(-k * dt);
  // ばね（位置・速度）
  D6.spring = (o, target, k, c, dt) => {
    const a = -k * (o.x - target) - c * o.v;
    o.v += a * dt; o.x += o.v * dt;
  };

  // ---------- 値ノイズ ----------
  const PERM = new Uint8Array(512);
  (function () {
    const r = mulberry(777);
    const p = [];
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
  })();
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  function hash2(ix, iy) { return PERM[(PERM[ix & 255] + iy) & 255] / 255; }
  D6.vnoise = function (x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const u = fade(fx), v = fade(fy);
    const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  D6.fbm = function (x, y, oct = 4) {
    let s = 0, a = 0.5, f = 1, n = 0;
    for (let i = 0; i < oct; i++) { s += a * D6.vnoise(x * f, y * f); n += a; a *= 0.5; f *= 2.03; }
    return s / n;
  };
  // 1次元のなめらかなゆらぎ
  D6.n1 = (t, seed = 0) => D6.vnoise(t, seed * 17.3) * 2 - 1;

  // ---------- 色 ----------
  D6.hex = function (h) {
    if (Array.isArray(h)) return h;
    h = h.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  D6.mix = (a, b, t) => {
    a = D6.hex(a); b = D6.hex(b);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  };
  D6.rgba = (c, a = 1) => {
    c = D6.hex(c);
    return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a.toFixed(3) + ')';
  };
  D6.shade = (c, k) => { // k>0 明るく / k<0 暗く
    c = D6.hex(c);
    return k >= 0 ? D6.mix(c, [255, 255, 255], k) : D6.mix(c, [0, 0, 0], -k);
  };

  // ---------- キャンバス ----------
  D6.canvas = function (w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
    const g = c.getContext('2d');
    return { c, g, w: c.width, h: c.height };
  };
  // スプライト：設計単位の (x0,y0)-(x1,y1) を倍率 k で描くキャンバス
  // draw(g) は設計単位の座標で描く。返すのは {c, x0, y0, w, h, k}
  D6.sprite = function (x0, y0, x1, y1, k, draw) {
    const w = x1 - x0, h = y1 - y0;
    const cv = D6.canvas(w * k, h * k);
    cv.g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    draw(cv.g);
    return { c: cv.c, g: cv.g, x0, y0, w, h, k };
  };
  // 広めに描いてから不透明部分だけ切り出す（ビットマップ化も兼ねる）
  D6.spriteFit = function (x0, y0, x1, y1, k, draw, pad = 2) {
    const sp = D6.sprite(x0, y0, x1, y1, k, draw);
    const W = sp.c.width, H = sp.c.height;
    const d = sp.g.getImageData(0, 0, W, H).data;
    let mx = W, my = H, Mx = -1, My = -1;
    for (let y = 0; y < H; y++) {
      const row = y * W * 4;
      for (let x = 0; x < W; x++) {
        if (d[row + x * 4 + 3] > 3) {
          if (x < mx) mx = x;
          if (x > Mx) Mx = x;
          if (y < my) my = y;
          if (y > My) My = y;
        }
      }
    }
    if (Mx < 0) return sp;
    const p = Math.ceil(pad * k);
    mx = Math.max(0, mx - p); my = Math.max(0, my - p);
    Mx = Math.min(W - 1, Mx + p); My = Math.min(H - 1, My + p);
    const cw = Mx - mx + 1, ch = My - my + 1;
    const cv = D6.canvas(cw, ch);
    cv.g.drawImage(sp.c, mx, my, cw, ch, 0, 0, cw, ch);
    const nx0 = x0 + mx / k, ny0 = y0 + my / k;
    cv.g.setTransform(k, 0, 0, k, -nx0 * k, -ny0 * k);
    sp.c.width = sp.c.height = 1;
    return { c: cv.c, g: cv.g, x0: nx0, y0: ny0, w: cw / k, h: ch / k, k };
  };
  // スプライトを設計座標 (x,y)（スプライトの原点が来る位置）に描く
  D6.drawSprite = function (g, sp, x, y, sc = 1) {
    g.drawImage(sp.c, x + sp.x0 * sc, y + sp.y0 * sc, sp.w * sc, sp.h * sc);
  };

  // ---------- 形 ----------
  D6.ellPts = function (cx, cy, rx, ry, n = 48, rot = 0, wob = 0, wseed = 0) {
    const pts = [];
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const w = wob ? 1 + wob * (D6.vnoise(Math.cos(t) * 2 + wseed, Math.sin(t) * 2 + wseed * 1.7) - 0.5) * 2 : 1;
      const x = Math.cos(t) * rx * w, y = Math.sin(t) * ry * w;
      pts.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
    }
    return pts;
  };
  // Catmull-Rom で制御点をなめらかな多角形に
  D6.spline = function (ctrl, closed = true, per = 8) {
    const out = [];
    const n = ctrl.length;
    const get = (i) => (closed ? ctrl[(i + n) % n] : ctrl[clamp(i, 0, n - 1)]);
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
      for (let j = 0; j < per; j++) {
        const t = j / per, t2 = t * t, t3 = t2 * t;
        out.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
        ]);
      }
    }
    if (!closed) out.push(ctrl[n - 1].slice());
    return out;
  };
  D6.path = function (g, pts, closed = true) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    if (closed) g.closePath();
  };
  D6.bbox = function (pts) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  };
  D6.area = function (pts) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
    return a / 2;
  };
  D6.xform = function (pts, fn) { return pts.map((p) => fn(p[0], p[1])); };

  // ---------- まとめ描き（同じ色・太さの線を一度に描いて速くする） ----------
  class Strokes {
    constructor() { this.m = new Map(); }
    add(col, w, a, x0, y0, x1, y1) {
      const key = col + '|' + w + '|' + a;
      let arr = this.m.get(key);
      if (!arr) { arr = []; this.m.set(key, arr); }
      arr.push(x0, y0, x1, y1);
    }
    flush(g) {
      g.lineCap = 'round';
      for (const [key, arr] of this.m) {
        const [col, w, a] = key.split('|');
        g.strokeStyle = col; g.lineWidth = +w; g.globalAlpha = +a;
        g.beginPath();
        for (let i = 0; i < arr.length; i += 4) { g.moveTo(arr[i], arr[i + 1]); g.lineTo(arr[i + 2], arr[i + 3]); }
        g.stroke();
      }
      g.globalAlpha = 1;
      this.m.clear();
    }
  }
  D6.Strokes = Strokes;
  class Dots {
    constructor() { this.m = new Map(); }
    add(col, a, x, y, rx, ry, rot = 0) {
      const key = col + '|' + a;
      let arr = this.m.get(key);
      if (!arr) { arr = []; this.m.set(key, arr); }
      arr.push(x, y, rx, ry, rot);
    }
    flush(g) {
      for (const [key, arr] of this.m) {
        const [col, a] = key.split('|');
        g.fillStyle = col; g.globalAlpha = +a;
        g.beginPath();
        for (let i = 0; i < arr.length; i += 5) {
          g.moveTo(arr[i] + arr[i + 2] * Math.cos(arr[i + 4]), arr[i + 1] + arr[i + 2] * Math.sin(arr[i + 4]));
          g.ellipse(arr[i], arr[i + 1], arr[i + 2], arr[i + 3], arr[i + 4], 0, Math.PI * 2);
        }
        g.fill();
      }
      g.globalAlpha = 1;
      this.m.clear();
    }
  }
  D6.Dots = Dots;

  // 色を段階に丸めて文字列に（まとめ描き用）
  D6.qcol = function (c, steps = 10) {
    c = D6.hex(c);
    const q = (v) => Math.round(Math.round((v / 255) * steps) / steps * 255);
    return 'rgb(' + q(c[0]) + ',' + q(c[1]) + ',' + q(c[2]) + ')';
  };

  // ---------- 毛なみ ----------
  // pts: 閉じた多角形。o: {base, light, dark, len, dens, flow(rad), edge, inner, soft}
  const LD = [-0.55, -0.83];
  D6.fur = function (g, pts, o) {
    const base = D6.hex(o.base), light = D6.hex(o.light || D6.shade(base, 0.35)), dark = D6.hex(o.dark || D6.shade(base, -0.45));
    const len = o.len || 3, dens = o.dens === undefined ? 1 : o.dens;
    const flow = o.flow === undefined ? Math.PI / 2 : o.flow;
    const bb = D6.bbox(pts);
    const r = Math.max(bb.w, bb.h);
    const lx = o.lx === undefined ? -0.28 : o.lx, ly = o.ly === undefined ? -0.34 : o.ly;
    g.save();
    D6.path(g, pts);
    g.fillStyle = D6.rgba(base);
    g.fill();
    g.clip();
    const gr = g.createRadialGradient(bb.cx + bb.w * lx, bb.cy + bb.h * ly, r * 0.04, bb.cx, bb.cy, r * 0.72);
    gr.addColorStop(0, D6.rgba(light, 0.9));
    gr.addColorStop(0.5, D6.rgba(base, 0));
    gr.addColorStop(1, D6.rgba(dark, o.rim === undefined ? 0.8 : o.rim));
    g.fillStyle = gr;
    g.fillRect(bb.x0 - 2, bb.y0 - 2, bb.w + 4, bb.h + 4);
    if (o.under) { // 下側の陰
      const gu = g.createLinearGradient(0, bb.y0 + bb.h * 0.45, 0, bb.y1);
      gu.addColorStop(0, D6.rgba(dark, 0));
      gu.addColorStop(1, D6.rgba(dark, o.under));
      g.fillStyle = gu; g.fillRect(bb.x0 - 2, bb.y0 - 2, bb.w + 4, bb.h + 4);
    }
    // 内側の毛
    const st = new Strokes();
    const n = Math.floor(bb.w * bb.h * 0.06 * dens / (len * 0.5));
    const fx = Math.cos(flow), fy = Math.sin(flow);
    const lw = (o.lw || 0.32) * len;
    for (let i = 0; i < n; i++) {
      const x = bb.x0 + R() * bb.w, y = bb.y0 + R() * bb.h;
      const t = ((x - bb.cx) * LD[0] + (y - bb.cy) * LD[1]) / (r * 0.5);
      const c = t > 0 ? D6.mix(base, light, Math.min(1, t * R() * 1.4)) : D6.mix(base, dark, Math.min(1, -t * R() * 1.2));
      const l = len * (0.5 + R() * 0.7);
      const a = flow + (R() - 0.5) * 0.7;
      st.add(D6.qcol(c, 12), lw.toFixed(2), 0.45, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l);
    }
    st.flush(g);
    g.restore();
    // ふちの毛
    if (o.edge !== 0) {
      const dir = D6.area(pts) > 0 ? 1 : -1;
      const el = len * (o.edge || 1);
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[i], p1 = pts[(i + 1) % pts.length];
        const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const L = Math.hypot(dx, dy) || 1;
        const tx = dx / L, ty = dy / L;
        const nx = dir > 0 ? ty : -ty, ny = dir > 0 ? -tx : tx;
        const steps = Math.max(1, Math.round(L / (el * 0.35)));
        const ldot = nx * LD[0] + ny * LD[1];
        for (let j = 0; j < steps; j++) {
          const t = (j + R()) / steps;
          const px = p0[0] + dx * t, py = p0[1] + dy * t;
          let ax = nx + (R() - 0.5) * 0.9 + fx * 0.6, ay = ny + (R() - 0.5) * 0.9 + fy * 0.6;
          const al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al;
          const c = ldot > 0 ? D6.mix(base, light, ldot * (0.4 + R() * 0.5)) : D6.mix(base, dark, -ldot * (0.3 + R() * 0.45));
          const l = el * (0.45 + R() * 0.75);
          st.add(D6.qcol(c, 12), (lw * 0.9).toFixed(2), 0.9, px - nx * el * 0.5, py - ny * el * 0.5, px + ax * l, py + ay * l);
        }
      }
      st.flush(g);
    }
  };

  // つやのある目
  D6.eye = function (g, x, y, rx, ry, col = '#1d1410') {
    g.save();
    const gr = g.createRadialGradient(x, y + ry * 0.35, 0, x, y, Math.max(rx, ry));
    gr.addColorStop(0, D6.rgba(D6.shade(col, 0.28)));
    gr.addColorStop(0.7, D6.rgba(col));
    gr.addColorStop(1, D6.rgba(D6.shade(col, -0.5)));
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.beginPath(); g.ellipse(x - rx * 0.32, y - ry * 0.38, rx * 0.3, ry * 0.26, -0.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.beginPath(); g.arc(x + rx * 0.3, y + ry * 0.4, Math.min(rx, ry) * 0.13, 0, Math.PI * 2); g.fill();
    g.restore();
  };

  // やわらかい丸い光・影のスプライト
  D6.softDot = function (size, col, inner = 0) {
    const cv = D6.canvas(size, size);
    const gr = cv.g.createRadialGradient(size / 2, size / 2, size * inner * 0.5, size / 2, size / 2, size / 2);
    const c = D6.hex(col);
    gr.addColorStop(0, D6.rgba(c, 1));
    gr.addColorStop(0.35, D6.rgba(c, 0.6));
    gr.addColorStop(0.7, D6.rgba(c, 0.18));
    gr.addColorStop(1, D6.rgba(c, 0));
    cv.g.fillStyle = gr;
    cv.g.fillRect(0, 0, size, size);
    return cv.c;
  };

  // 地面に落ちる柔らかい影
  D6.shadow = function (g, x, y, rx, ry, a = 0.25) {
    g.save();
    g.translate(x, y); g.scale(1, ry / rx);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    gr.addColorStop(0, 'rgba(40,50,20,' + a + ')');
    gr.addColorStop(0.6, 'rgba(40,50,20,' + a * 0.55 + ')');
    gr.addColorStop(1, 'rgba(40,50,20,0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
    g.restore();
  };
})();
