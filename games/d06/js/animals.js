// d06 — 森の動物（リス・ウサギ・タヌキ・キツネ・こじか・こぐま）と小鳥（ヤマガラ）
(function () {
  'use strict';
  const D6 = window.D6;
  const AN = (D6.animals = {});
  const TAU = Math.PI * 2;
  const sp = (c, per = 7) => D6.spline(c, true, per);
  const ell = (cx, cy, rx, ry, rot = 0, n = 36) => D6.ellPts(cx, cy, rx, ry, n, rot);
  // 中心線にそって太さを持たせた形（しっぽ・脚・首）
  function tube(center, widths) {
    const c = D6.spline(center, false, 8);
    const L = [], Rr = [];
    for (let i = 0; i < c.length; i++) {
      const p = c[i], q = c[Math.min(c.length - 1, i + 1)], o = c[Math.max(0, i - 1)];
      let dx = q[0] - o[0], dy = q[1] - o[1];
      const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const t = i / (c.length - 1);
      let w = 0;
      for (let k = 0; k < widths.length - 1; k++) {
        const t0 = k / (widths.length - 1), t1 = (k + 1) / (widths.length - 1);
        if (t >= t0 && t <= t1) w = D6.lerp(widths[k], widths[k + 1], D6.smooth((t - t0) / (t1 - t0)));
      }
      L.push([p[0] - dy * w, p[1] + dx * w]); Rr.push([p[0] + dy * w, p[1] - dx * w]);
    }
    return L.concat(Rr.reverse());
  }
  AN.tube = tube;

  // ---------- 各動物の絵 ----------
  // 原点：body は地面の中心、head は首のつけ根。右向き（3/4）。
  const DEFS = {};

  DEFS.risu = {
    size: 1.0, hop: 26, speed: 150, pal: { base: '#a8582a', light: '#dc9a62', dark: '#5e2f14' },
    headAt: [6, -64], tailAt: [-14, -14],
    tail(g, p) {
      D6.fur(g, tube([[0, 0], [-24, -18], [-30, -55], [-22, -92], [-2, -108], [14, -100], [12, -86]], [9, 18, 24, 23, 16, 9]), { ...p, base: '#b0643a', len: 4.2, dens: 1.6, flow: -Math.PI / 2, edge: 1.15, lw: 0.4 });
    },
    body(g, p) {
      D6.fur(g, ell(-6, -16, 19, 16, 0.2), { ...p, len: 3 });
      D6.fur(g, sp([[-18, -4], [-24, -28], [-18, -54], [-2, -68], [12, -62], [19, -40], [17, -10], [4, 0]]), { ...p, len: 3 });
      D6.fur(g, ell(11, -34, 8, 20, -0.15), { base: '#f1e6d6', light: '#ffffff', dark: '#cdbba2', len: 2.2, rim: 0.4 });
      D6.fur(g, ell(10, -3, 14, 4.5, 0), { ...p, base: '#8e4a22', len: 2 });
      D6.fur(g, ell(15, -46, 4.5, 6.5, 0.4), { ...p, base: '#9a5026', len: 1.8 });
      D6.fur(g, ell(8, -45, 4.2, 6, 0.2), { ...p, base: '#8a4520', len: 1.8 });
    },
    head(g, p) {
      D6.fur(g, ell(-3, -36, 5, 9, -0.15), { ...p, len: 2.5 }); // 奥の耳
      D6.fur(g, sp([[-16, -18], [-14, -32], [0, -38], [14, -32], [22, -22], [28, -14], [22, -6], [6, -4], [-10, -8]]), { ...p, len: 2.4 });
      D6.fur(g, ell(18, -11, 9, 6, 0.1), { base: '#f1e6d6', light: '#fff', dark: '#d2c2a8', len: 1.6, rim: 0.3 });
      D6.fur(g, ell(8, -38, 5.5, 10, 0.15), { ...p, len: 2.5 });
      g.fillStyle = '#e7b8a0'; g.beginPath(); g.ellipse(8, -37, 2.5, 6, 0.15, 0, TAU); g.fill();
      // 耳の房
      g.strokeStyle = '#5e2f14'; g.lineWidth = 1.2; g.lineCap = 'round';
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(9, -46); g.lineTo(9 + D6.rnd(-3, 4), -52 - D6.rnd(0, 4)); g.stroke(); }
      g.fillStyle = '#efe2d0'; g.beginPath(); g.ellipse(15, -22, 6.5, 6, 0, 0, TAU); g.fill(); // 目のまわりの白
    },
    eyes: [[15, -22, 4.2, 4.6], [2, -23, 2.6, 4]], nose: [28.5, -14, 2.4, 1.8, '#4a2a22'], mouth: [25, -9, 3], blush: [19, -12, 5],
  };

  DEFS.usagi = {
    size: 1.0, hop: 30, speed: 170, pal: { base: '#a07a52', light: '#d8b892', dark: '#5e4127' },
    headAt: [12, -48],
    body(g, p) {
      D6.fur(g, ell(-46, -20, 9, 9), { base: '#f6f2ea', light: '#fff', dark: '#d8d0c2', len: 2.5, rim: 0.3 });
      D6.fur(g, sp([[-38, -2], [-46, -26], [-32, -50], [-6, -58], [16, -50], [26, -30], [24, -8], [8, 2]]), { ...p, len: 2.8 });
      D6.fur(g, ell(-20, -20, 22, 18, 0.15), { ...p, len: 2.6, rim: 0.6 });
      D6.fur(g, ell(16, -26, 9, 16, -0.2), { base: '#ece2d2', light: '#fff', dark: '#cbbca4', len: 2, rim: 0.35 });
      D6.fur(g, ell(16, -5, 7, 5), { ...p, base: '#b48c64', len: 1.6 });
      D6.fur(g, ell(6, -4, 6, 4.5), { ...p, base: '#a07a52', len: 1.6 });
      D6.fur(g, ell(-26, -3, 14, 4.5), { ...p, base: '#8c6a46', len: 1.6 });
    },
    head(g, p) {
      D6.fur(g, ell(-8, -50, 7, 24, -0.3), { ...p, len: 2 });
      D6.fur(g, sp([[-12, -12], [-10, -28], [4, -36], [18, -30], [26, -20], [30, -10], [22, -2], [4, 0], [-8, -4]]), { ...p, len: 2.3 });
      D6.fur(g, ell(22, -9, 10, 8, 0.1), { base: '#efe6d8', light: '#fff', dark: '#cdbfa8', len: 1.6, rim: 0.3 });
      D6.fur(g, ell(6, -56, 8.5, 26, -0.08), { ...p, len: 2.2 });
      g.fillStyle = 'rgba(236,170,160,0.85)'; g.beginPath(); g.ellipse(7, -56, 3.8, 20, -0.08, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(60,40,25,0.6)'; g.lineWidth = 1.2;
      g.beginPath(); g.ellipse(6, -56, 8.5, 26, -0.08, -Math.PI * 0.62, -Math.PI * 0.38); g.stroke();
    },
    eyes: [[16, -21, 4.6, 5.2], [3, -22, 2.5, 4]], nose: [30, -12, 2.6, 2, '#d48a8a'], mouth: [27, -6, 3], blush: [20, -12, 5.5],
  };

  DEFS.tanuki = {
    size: 1.0, hop: 18, speed: 120, pal: { base: '#8c7b63', light: '#cbbb9c', dark: '#3f362c' },
    headAt: [4, -72], tailAt: [-26, -12],
    tail(g, p) {
      D6.fur(g, tube([[0, 0], [-24, 4], [-44, -6], [-50, -24]], [9, 14, 15, 9]), { ...p, len: 6, flow: Math.PI, edge: 1.4 });
      D6.fur(g, ell(-50, -24, 9, 9), { base: '#3a3028', len: 4 });
    },
    body(g, p) {
      D6.fur(g, sp([[-32, -4], [-40, -34], [-30, -64], [0, -78], [28, -66], [38, -36], [30, -6], [2, 2]]), { ...p, len: 4, dens: 1.1 });
      D6.fur(g, ell(16, -36, 15, 22, -0.1), { base: '#4a3f33', light: '#7a6a56', dark: '#2a231d', len: 3 });
      D6.fur(g, tube([[8, -30], [10, -2]], [6, 7]), { base: '#2e2620', light: '#5a4c3e', len: 2 });
      D6.fur(g, tube([[22, -30], [25, -2]], [6, 7]), { base: '#2e2620', light: '#5a4c3e', len: 2 });
      D6.fur(g, ell(-18, -8, 14, 7), { base: '#2e2620', light: '#5a4c3e', len: 2 });
    },
    head(g, p) {
      D6.fur(g, ell(-16, -42, 8, 8), { base: '#3a3028', len: 2 });
      D6.fur(g, ell(14, -45, 8, 8.5), { base: '#3a3028', len: 2 });
      g.fillStyle = '#c9b8a0'; g.beginPath(); g.ellipse(14, -44, 4, 4.5, 0, 0, TAU); g.fill();
      D6.fur(g, sp([[-30, -14], [-26, -34], [-8, -44], [14, -44], [30, -32], [34, -16], [26, -4], [4, 2], [-18, -2]]), { ...p, len: 3.6, dens: 1.1 });
      // 顔のもよう
      D6.fur(g, ell(-5, -22, 10, 7.5, 0.35), { base: '#2f2823', light: '#4a3f36', len: 1.8, rim: 0.2 });
      D6.fur(g, ell(17, -22, 10, 7.5, -0.45), { base: '#2f2823', light: '#4a3f36', len: 1.8, rim: 0.2 });
      D6.fur(g, ell(16, -11, 12, 8.5), { base: '#ece4d6', light: '#fff', dark: '#cbbfae', len: 1.8, rim: 0.3 });
      D6.fur(g, ell(6, -34, 6, 7), { base: '#ddd2c0', light: '#fff', len: 1.6, rim: 0.25 });
    },
    eyes: [[18, -23, 4, 4.4], [-4, -23, 3.4, 4]], nose: [26, -14, 3.6, 2.8, '#1f1a18'], mouth: [22, -6, 3], blush: [26, -8, 4],
  };

  DEFS.kitsune = {
    size: 1.0, hop: 24, speed: 190, pal: { base: '#d4702a', light: '#f3aa62', dark: '#8a3f16' },
    headAt: [8, -88], tailAt: [-20, -10],
    tail(g, p) {
      D6.fur(g, tube([[0, 0], [-30, 4], [-58, -2], [-74, -20], [-72, -36]], [8, 14, 17, 14, 7]), { ...p, len: 6, flow: Math.PI, edge: 1.4 });
      D6.fur(g, ell(-73, -33, 8, 9, 0.3), { base: '#f6f0e6', light: '#fff', dark: '#d8cdbd', len: 4 });
    },
    body(g, p) {
      D6.fur(g, ell(-12, -22, 22, 20), { ...p, len: 3 });
      D6.fur(g, sp([[-24, -4], [-28, -36], [-18, -70], [2, -90], [18, -82], [22, -56], [20, -20], [10, 0]]), { ...p, len: 3 });
      D6.fur(g, ell(12, -60, 10, 22, -0.1), { base: '#f6efe4', light: '#fff', dark: '#d6c9b6', len: 2.6, rim: 0.35 });
      for (const lx of [6, 19]) {
        D6.fur(g, tube([[lx, -48], [lx + 1, -24], [lx + 2, -2]], [5, 4.5, 4.5]), { ...p, len: 2 });
        D6.fur(g, tube([[lx + 1, -22], [lx + 2, -1]], [4.6, 5]), { base: '#2b211c', light: '#4a3a30', len: 1.6 });
      }
    },
    head(g, p) {
      D6.fur(g, sp([[-12, -26], [-8, -50], [2, -30]]), { base: '#2b211c', light: '#4a3a30', len: 2 });
      D6.fur(g, sp([[-16, -14], [-14, -30], [0, -36], [16, -30], [28, -20], [42, -14], [40, -8], [24, -2], [4, -2], [-10, -6]]), { ...p, len: 2.4 });
      D6.fur(g, sp([[8, -10], [24, -10], [40, -8], [30, -1], [12, 0], [2, -4]]), { base: '#f6efe4', light: '#fff', dark: '#d6c9b6', len: 1.8, rim: 0.3 });
      D6.fur(g, sp([[2, -30], [8, -58], [20, -32]]), { ...p, len: 2 });
      g.fillStyle = '#2b211c'; g.beginPath(); g.moveTo(5, -48); g.lineTo(8, -58); g.lineTo(11, -48); g.closePath(); g.fill();
      g.fillStyle = 'rgba(248,240,228,0.9)'; g.beginPath(); g.moveTo(6, -33); g.lineTo(9, -50); g.lineTo(16, -34); g.closePath(); g.fill();
    },
    eyes: [[19, -22, 3.6, 3.4], [5, -23, 2.6, 3]], nose: [41, -12, 3, 2.4, '#1f1a18'], mouth: [34, -5, 3], blush: [24, -12, 4.5],
  };

  DEFS.shika = {
    size: 1.0, hop: 22, speed: 150, pal: { base: '#bb7d46', light: '#e3ae76', dark: '#7a4a24' },
    headAt: [44, -84],
    body(g, p) {
      D6.fur(g, ell(-68, -34, 6, 7), { base: '#f6efe4', light: '#fff', len: 2 });
      D6.fur(g, sp([[-66, -6], [-72, -30], [-52, -52], [-10, -56], [26, -50], [44, -30], [40, -6], [0, 2]]), { ...p, len: 2.6 });
      D6.fur(g, tube([[22, -42], [36, -64], [46, -86]], [15, 12, 11]), { ...p, len: 2.4 });
      D6.fur(g, ell(36, -64, 7, 16, 0.5), { base: '#f1e4d0', light: '#fff', dark: '#d2bfa4', len: 2, rim: 0.3 });
      D6.fur(g, ell(-2, -6, 46, 6), { base: '#eadcc8', light: '#fff', dark: '#c8b294', len: 1.8, rim: 0.3, edge: 0 });
      // 白い斑点
      D6.seed(55);
      for (let i = 0; i < 18; i++) {
        const t = i / 17;
        const x = -54 + t * 80 + D6.rnd(-3, 3), y = -46 + Math.sin(t * Math.PI) * -6 + (i % 2) * 10 + D6.rnd(-2, 2);
        g.fillStyle = 'rgba(250,244,232,0.92)';
        g.beginPath(); g.ellipse(x, y, D6.rnd(2.2, 3.4), D6.rnd(1.6, 2.4), D6.rnd(0, 3), 0, TAU); g.fill();
      }
      D6.fur(g, ell(32, -4, 16, 5), { ...p, base: '#a86e3c', len: 1.6 });
      g.fillStyle = '#2b2220'; g.beginPath(); g.ellipse(46, -4, 4, 3, 0, 0, TAU); g.fill();
      D6.fur(g, ell(-46, -5, 14, 5), { ...p, base: '#a86e3c', len: 1.6 });
    },
    head(g, p) {
      D6.fur(g, ell(-14, -26, 15, 7, -0.55), { ...p, len: 1.8 });
      g.fillStyle = 'rgba(245,225,210,0.9)'; g.beginPath(); g.ellipse(-14, -26, 10, 3.5, -0.55, 0, TAU); g.fill();
      D6.fur(g, sp([[-12, -12], [-10, -28], [4, -34], [18, -26], [30, -14], [38, -8], [34, -2], [18, 2], [0, 0]]), { ...p, len: 2 });
      D6.fur(g, ell(26, -5, 11, 6, 0.15), { base: '#f1e4d0', light: '#fff', dark: '#d2bfa4', len: 1.5, rim: 0.3 });
      D6.fur(g, ell(14, -34, 16, 7, -0.95), { ...p, len: 1.8 });
      g.fillStyle = 'rgba(245,225,210,0.9)'; g.beginPath(); g.ellipse(14, -34, 10, 3.5, -0.95, 0, TAU); g.fill();
    },
    eyes: [[13, -18, 4.8, 5], [-1, -19, 3, 4]], nose: [38, -8, 3.2, 2.6, '#1f1a18'], mouth: [32, -1, 3], blush: [20, -9, 5],
  };

  DEFS.kuma = {
    size: 1.0, hop: 16, speed: 110, pal: { base: '#7a5134', light: '#b0835a', dark: '#3f2918' },
    headAt: [2, -94],
    body(g, p) {
      D6.fur(g, ell(-36, -52, 13, 24, 0.35), { ...p, len: 3.4 });
      D6.fur(g, sp([[-40, -10], [-48, -46], [-34, -86], [0, -100], [34, -86], [48, -46], [40, -10], [0, 4]]), { ...p, len: 3.6, dens: 1.1 });
      D6.fur(g, ell(4, -46, 22, 28), { ...p, base: '#8a5e3c', len: 3, rim: 0.4 });
      D6.fur(g, ell(36, -48, 13, 24, -0.3), { ...p, len: 3.4 });
      // 足のうら
      for (const [fx, fy] of [[-22, -9], [26, -7]]) {
        D6.fur(g, ell(fx, fy, 16, 13), { ...p, len: 3 });
        g.fillStyle = '#4b3527'; g.beginPath(); g.ellipse(fx + 2, fy + 1, 9, 8, 0, 0, TAU); g.fill();
        for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(fx - 6 + i * 4.5, fy - 9, 2.4, 0, TAU); g.fill(); }
        g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(fx, fy - 2, 4, 2.5, 0, 0, TAU); g.fill();
      }
    },
    head(g, p) {
      for (const ex of [-28, 30]) {
        D6.fur(g, ell(ex, -58, 12, 12), { ...p, len: 2.6 });
        g.fillStyle = '#4b3527'; g.beginPath(); g.arc(ex, -57, 6, 0, TAU); g.fill();
      }
      D6.fur(g, sp([[-36, -30], [-32, -54], [-10, -66], [14, -66], [36, -54], [40, -30], [30, -8], [4, -2], [-24, -8]]), { ...p, len: 3.2, dens: 1.1 });
      D6.fur(g, ell(6, -20, 17, 13), { base: '#c9a17a', light: '#ecd2b0', dark: '#9a744f', len: 2, rim: 0.35 });
    },
    eyes: [[20, -36, 4.4, 4.6], [-10, -36, 4, 4.4]], nose: [8, -27, 6.5, 4.6, '#1f1814'], mouth: [8, -14, 4], blush: [24, -22, 6],
  };

  AN.DEFS = DEFS;
  AN.ORDER = ['risu', 'usagi', 'tanuki', 'kitsune', 'shika', 'kuma'];

  AN.build = function (K) {
    const k = Math.min(2.2, K);
    for (const id of AN.ORDER) {
      const d = DEFS[id];
      D6.seed(id.length * 1000 + id.charCodeAt(0));
      if (d.tail) d.tailSpr = D6.spriteFit(-170, -200, 120, 80, k, (g) => d.tail(g, d.pal));
      d.bodySpr = D6.spriteFit(-150, -190, 130, 60, k, (g) => d.body(g, d.pal));
      d.headSpr = D6.spriteFit(-110, -160, 120, 60, k, (g) => d.head(g, d.pal));
    }
    buildBird(K);
  };

  // ---------- 動物（動き） ----------
  const persp = (y) => 0.5 + D6.clamp((y - 330) / 390, -0.2, 1.3) * 0.55;
  AN.persp = persp;

  class Animal {
    constructor(id) {
      this.id = id; this.d = DEFS[id];
      this.state = 'wait'; this.t = 0;
      this.x = 0; this.y = 0; this.hopY = 0; this.flip = 1; this.alpha = 1;
      this.blink = 0; this.blinkT = D6.mr(1, 4); this.happy = 0; this.chew = 0; this.headRot = 0; this.headDY = 0;
      this.look = 0; this.tailPh = D6.mr(7); this.sq = 0; this.extraHop = 0; this.eatT = 0; this.joy = 0;
    }
    get scale() { return persp(this.y) * this.d.size * (this.seatScale || 1); }
    peek(bush, seat) {
      this.bush = bush; this.seat = seat;
      this.state = 'peek'; this.t = 0;
      this.x = bush.x + D6.mr(-10, 10); this.y = bush.y - 2;
      this.flip = seat.x > bush.x ? 1 : -1;
      D6.audio.rustle((this.x - D6.view.camX - D6.view.viewW / 2) / 600);
      bush.shake = 1;
    }
    walkTo(x, y, then) {
      this.state = 'walk'; this.t = 0;
      this.from = [this.x, this.y]; this.to = [x, y]; this.then = then;
      const L = D6.dist(this.x, this.y, x, y);
      this.dur = Math.max(1.4, L / this.d.speed);
      this.ctrl = [(this.x + x) / 2 + D6.mr(-60, 60), Math.min(this.y, y) + D6.mr(-10, 30)];
    }
    update(dt, T, ctx) {
      this.t += dt;
      // まばたき
      this.blinkT -= dt;
      if (this.blinkT < 0) { this.blink = 1; this.blinkT = D6.mr(2, 5); }
      this.blink = Math.max(0, this.blink - dt * 7);
      this.tailPh += dt * (this.joy > 0 ? 9 : 2.2);
      this.joy = Math.max(0, this.joy - dt);
      this.extraHop = Math.max(0, this.extraHop - dt * 2.5);
      if (this.state === 'peek') {
        this.rise = D6.easeOut(this.t / 0.9);
        this.headRot = -0.25 * Math.sin(Math.min(1, this.t / 1.8) * Math.PI) + Math.sin(this.t * 14) * 0.03;
        if (this.t > 2.0) {
          this.walkTo(this.seat.x, this.seat.y, () => { this.state = 'sit'; this.t = 0; this.flip = this.seat.x > D6.B.x ? -1 : 1; this.joy = 1; D6.audio.chime(this.seat.n, (this.x - D6.view.camX - D6.view.viewW / 2) / 600); });
        }
      } else if (this.state === 'walk') {
        const p = Math.min(1, this.t / this.dur);
        const e = D6.easeInOut(p);
        const a = this.from, b = this.to, c = this.ctrl;
        const nx = (1 - e) * (1 - e) * a[0] + 2 * (1 - e) * e * c[0] + e * e * b[0];
        const ny = (1 - e) * (1 - e) * a[1] + 2 * (1 - e) * e * c[1] + e * e * b[1];
        if (Math.abs(nx - this.x) > 0.2) this.flip = nx > this.x ? 1 : -1;
        this.x = nx; this.y = ny;
        const hops = Math.max(2, Math.round(this.dur * 2.2));
        const hp = Math.abs(Math.sin(p * Math.PI * hops));
        this.hopY = hp * this.d.hop * (p < 0.98 ? 1 : 0);
        this.sq = (1 - hp) * 0.08;
        this.rise = 1;
        this.headRot = Math.sin(p * Math.PI * hops * 2) * 0.04;
        if (p >= 1) { this.hopY = 0; this.sq = 0; const f = this.then; this.then = null; if (f) f(); }
      } else if (this.state === 'sit' || this.state === 'eat' || this.state === 'happy') {
        this.hopY = Math.abs(Math.sin(this.extraHop * Math.PI * 2)) * this.d.hop * 0.8 * (this.extraHop > 0 ? 1 : 0);
        this.sq = 0.012 * Math.sin(T * 2.2 + this.tailPh * 0.1);
        if (ctx && ctx.lookX !== undefined) {
          const want = D6.clamp(((ctx.lookY - this.y) / 300) * this.flip * 0.4, -0.35, 0.35);
          this.headRot = D6.damp(this.headRot, want + Math.sin(T * 0.7 + this.x) * 0.05, 3, dt);
        }
        if (this.state === 'eat') {
          this.eatT += dt;
          const ph = (this.eatT % 0.9) / 0.9;
          this.headDY = ph < 0.35 ? Math.sin(ph / 0.35 * Math.PI) * 10 : 0;
          this.headRot += ph < 0.35 ? Math.sin(ph / 0.35 * Math.PI) * 0.25 * 0.3 : 0;
          this.chew = ph >= 0.35 ? Math.abs(Math.sin((ph - 0.35) * 18)) : 0;
        } else { this.headDY = D6.damp(this.headDY, 0, 6, dt); this.chew = D6.damp(this.chew, 0, 6, dt); }
        this.happy = D6.damp(this.happy, this.state === 'happy' ? 1 : this.joy > 0 ? 1 : 0, 5, dt);
      } else if (this.state === 'leave') {
        // walk と同じ動き（then で消える）
      }
    }
    poke() {
      this.extraHop = 1; this.joy = 1.4;
      D6.audio.hop((this.x - D6.view.camX - D6.view.viewW / 2) / 600);
    }
    hit(x, y) {
      if (this.state === 'wait') return false;
      const s = this.scale;
      return Math.abs(x - this.x) < 55 * s && y < this.y + 10 && y > this.y - 150 * s;
    }
    draw(g, T) {
      if (this.state === 'wait' || this.alpha <= 0) return;
      const d = this.d, s = this.scale;
      g.save();
      let yy = this.y;
      if (this.state === 'peek') yy = this.y + (1 - this.rise) * 70 * s;
      g.globalAlpha = this.alpha;
      // 影
      if (this.state !== 'peek') D6.shadow(g, this.x + 8 * s, this.y + 2, 46 * s * (1 - this.hopY / 160), 9 * s, 0.32);
      g.translate(this.x, yy - this.hopY);
      g.scale(s * this.flip, s * (1 - this.sq));
      g.scale(1, 1);
      g.scale(1 + this.sq * 0.6, 1);
      if (d.tailSpr) {
        g.save(); g.translate(d.tailAt[0], d.tailAt[1]);
        g.rotate(Math.sin(this.tailPh) * (this.joy > 0 ? 0.18 : 0.06));
        g.drawImage(d.tailSpr.c, d.tailSpr.x0, d.tailSpr.y0, d.tailSpr.w, d.tailSpr.h);
        g.restore();
      }
      g.drawImage(d.bodySpr.c, d.bodySpr.x0, d.bodySpr.y0, d.bodySpr.w, d.bodySpr.h);
      g.save();
      g.translate(d.headAt[0], d.headAt[1] + this.headDY);
      g.rotate(this.headRot + (this.happy > 0.5 ? Math.sin(T * 6) * 0.05 : 0));
      g.drawImage(d.headSpr.c, d.headSpr.x0, d.headSpr.y0, d.headSpr.w, d.headSpr.h);
      // ほっぺ
      if (this.happy > 0.05) {
        const bl = d.blush;
        g.globalAlpha = this.alpha * this.happy * 0.55;
        const gr = g.createRadialGradient(bl[0], bl[1], 0, bl[0], bl[1], bl[2]);
        gr.addColorStop(0, 'rgba(255,120,130,0.9)'); gr.addColorStop(1, 'rgba(255,120,130,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(bl[0], bl[1], bl[2], 0, TAU); g.fill();
        g.globalAlpha = this.alpha;
      }
      // 目
      const closed = Math.max(this.blink > 0.5 ? 1 : 0, this.happy > 0.5 ? 1 : 0);
      for (const e of d.eyes) {
        if (!closed) D6.eye(g, e[0], e[1], e[2], e[3]);
        else {
          g.strokeStyle = '#241812'; g.lineWidth = Math.max(1, e[2] * 0.45); g.lineCap = 'round';
          g.beginPath();
          if (this.happy > 0.5) g.arc(e[0], e[1] + e[3] * 0.5, e[2] * 0.95, Math.PI * 1.15, Math.PI * 1.85);
          else { g.moveTo(e[0] - e[2], e[1] + 1); g.quadraticCurveTo(e[0], e[1] + e[3] * 0.5, e[0] + e[2], e[1] + 1); }
          g.stroke();
        }
      }
      // 鼻
      const n = d.nose;
      g.fillStyle = n[4];
      g.beginPath(); g.ellipse(n[0], n[1], n[2], n[3], 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.beginPath(); g.ellipse(n[0] - n[2] * 0.3, n[1] - n[3] * 0.4, n[2] * 0.35, n[3] * 0.25, 0, 0, TAU); g.fill();
      // 口
      const m = d.mouth;
      g.strokeStyle = 'rgba(50,30,25,0.8)'; g.lineWidth = 1.1; g.lineCap = 'round';
      if (this.chew > 0.05 || this.happy > 0.5) {
        const o = this.chew * 2.5 + (this.happy > 0.5 && this.chew < 0.05 ? 1.5 : 0);
        g.fillStyle = '#7a3a34';
        g.beginPath(); g.ellipse(m[0], m[1] + 1, m[2] * 0.8, Math.max(0.6, o), 0, 0, TAU); g.fill();
      } else {
        g.beginPath(); g.moveTo(m[0] - m[2], m[1]); g.quadraticCurveTo(m[0] - m[2] * 0.5, m[1] + 2, m[0], m[1]); g.quadraticCurveTo(m[0] + m[2] * 0.5, m[1] + 2, m[0] + m[2], m[1]); g.stroke();
      }
      g.restore();
      g.restore();
    }
  }
  AN.Animal = Animal;

  // ---------- 小鳥（ヤマガラ） ----------
  function buildBird(K) {
    const k = K * 1.6;
    AN.birdBody = D6.sprite(-30, -36, 26, 8, k, (g) => {
      // 尾
      D6.fur(g, sp([[-10, -10], [-28, -4], [-29, 0], [-8, -4]], 5), { base: '#6f7c88', light: '#a3b0bb', dark: '#3e4852', len: 1.2, edge: 0.6 });
      // 体
      D6.fur(g, sp([[-12, -8], [-6, -18], [6, -20], [13, -12], [10, -2], [0, 2], [-10, -2]], 6), { base: '#c9743a', light: '#eaa66a', dark: '#8a4a20', len: 1.6 });
      D6.fur(g, sp([[-12, -10], [-4, -19], [6, -20], [2, -12], [-6, -8]], 6), { base: '#7d8a96', light: '#b0bcc6', dark: '#4a5560', len: 1.3 });
      // 頭
      D6.fur(g, ell(9, -22, 8.5, 8), { base: '#232327', light: '#4a4a52', dark: '#0e0e10', len: 1.2 });
      D6.fur(g, ell(11, -21, 5, 3.6, -0.15), { base: '#f2e6c8', light: '#fffaf0', len: 1, rim: 0.2 });
      D6.fur(g, ell(10, -28.5, 4, 2, 0), { base: '#efe2c0', light: '#fff', len: 0.8, rim: 0.2, edge: 0 });
      g.fillStyle = '#2a2a2e'; g.beginPath(); g.moveTo(16, -24); g.lineTo(21, -22.5); g.lineTo(16, -21); g.closePath(); g.fill();
      D6.eye(g, 14, -24.5, 1.5, 1.5);
      g.strokeStyle = '#555a5e'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(-1, 1); g.lineTo(-2, 7); g.moveTo(3, 1); g.lineTo(4, 7); g.stroke();
    });
  }
  class Bird {
    constructor() {
      this.x = -100; this.y = -100; this.state = 'away'; this.t = 0; this.flap = 0; this.flip = 1; this.peckT = 0; this.hopY = 0; this.tilt = 0;
    }
    flyTo(x, y, then) {
      this.state = 'fly'; this.t = 0; this.from = [this.x, this.y]; this.to = [x, y]; this.then = then;
      this.dur = Math.max(1.2, D6.dist(this.x, this.y, x, y) / 260);
      this.flip = x > this.x ? 1 : -1;
    }
    update(dt) {
      this.t += dt;
      if (this.state === 'fly') {
        const p = Math.min(1, this.t / this.dur);
        const e = D6.easeInOut(p);
        this.x = D6.lerp(this.from[0], this.to[0], e);
        this.y = D6.lerp(this.from[1], this.to[1], e) - Math.sin(p * Math.PI) * 60;
        this.flap += dt * 30;
        if (p >= 1) { this.state = 'perch'; this.t = 0; const f = this.then; this.then = null; if (f) f(); }
      } else if (this.state === 'perch') {
        this.flap = 0;
        this.peckT = Math.max(0, this.peckT - dt * 5);
        this.tilt = this.peckT > 0 ? Math.sin(this.peckT * Math.PI) * 0.7 : Math.sin(this.t * 2) * 0.05;
        this.hopY = Math.max(0, this.hopY - dt * 60);
      }
    }
    peck() { this.peckT = 1; }
    draw(g) {
      if (this.state === 'away') return;
      const s = 1.15 * (this.scale || 1);
      g.save();
      g.translate(this.x, this.y - this.hopY);
      g.scale(s * this.flip, s);
      g.rotate(this.tilt);
      const b = AN.birdBody;
      // 奥の羽
      if (this.state === 'fly') this.wing(g, -1);
      g.drawImage(b.c, b.x0, b.y0, b.w, b.h);
      if (this.state === 'fly') this.wing(g, 1);
      else {
        g.fillStyle = '#6f7c88';
        g.beginPath(); g.ellipse(-3, -12, 9, 5, -0.25, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 0.8;
        g.beginPath(); g.moveTo(-10, -10); g.lineTo(3, -14); g.stroke();
      }
      g.restore();
    }
    wing(g, side) {
      const a = Math.sin(this.flap) * 0.9;
      g.save();
      g.translate(-2, -14);
      g.scale(1, side > 0 ? Math.cos(a) : -Math.cos(a) * 0.8);
      g.fillStyle = side > 0 ? '#7d8a96' : '#5e6a76';
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6, -22, -22, -20); g.quadraticCurveTo(-12, -8, 0, 0); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 0.8;
      g.beginPath(); g.moveTo(-3, -4); g.quadraticCurveTo(-8, -16, -19, -18); g.stroke();
      g.restore();
    }
  }
  AN.Bird = Bird;
})();
