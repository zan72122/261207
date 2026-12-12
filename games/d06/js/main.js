// d06 おおきな カステラ — 進行・入力・描画
(function () {
  'use strict';
  const D6 = window.D6;
  const P = D6.props, Au = D6.audio, Bt = D6.batter, C = D6.cake, AN = D6.animals, S = D6.scene;
  const TAU = Math.PI * 2;
  const A = D6.A, B = D6.B;
  const cvs = document.getElementById('c');
  const ctx = cvs.getContext('2d');
  const V = (D6.view = { s: 1, dpr: 1, pw: 0, ph: 0, viewW: 1194, viewH: 834, offY: 0, camX: 0, K: 0 });
  const DEBUG = /debug/.test(location.search);
  const mr = D6.mr;

  // ---------- 状態 ----------
  const G = (D6.G = {
    stage: 'boot', st: 0, T: 0, idle: 0, round: 0,
    cam: { x: A.x, from: A.x, to: A.x, t: 1, dur: 1 },
    parts: [], litter: [], aroma: [],
  });
  const LIFTX = B.x - A.x - 330;
  const ALB = '#ebe5a6', YOLK = '#f39a12', FLOUR = '#f8f5ee', MILK = '#fefdf9', BATTER = '#f7e2a2';

  function resetRound() {
    G.egg = { x: A.x + P.EGG.dx, y: A.y + P.EGG.dy, cracks: [], knocks: 0, wob: { x: 0, v: 0 }, vis: true, hint: 0, appear: 1 };
    G.shells = G.shells || [];
    G.blob = null; G.yolk = null; G.mound = null; G.sack = null; G.bottle = null; G.whisk = null; G.stream = null;
    G.level = 0; G.bowlFill = 0; G.film = 0;
    G.bowl = { lift: 0, ang: 0, mitt: 0 };
    G.butter = null;
    G.cake = null;
    G.slices = []; G.mine = null; G.serveQ = null;
    Bt.reset();
    G.heat = 0.55; G.flare = 0;
    G.nextAnimal = 0;
  }

  // ---------- 画面の大きさ ----------
  let built = false;
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cvs.width = Math.round(w * dpr); cvs.height = Math.round(h * dpr);
    cvs.style.width = w + 'px'; cvs.style.height = h + 'px';
    let s = h / 834;
    if (w / s < 1000) s = w / 1000;
    if (w / s > 1500) s = w / 1500; // とても横長の画面は上下を少し切る
    V.s = s; V.dpr = dpr; V.pw = cvs.width; V.ph = cvs.height;
    V.viewW = w / s; V.viewH = h / s; V.offY = (h / s - 834) / 2 > 0 ? (h / s - 834) / 2 : Math.max(-40, (h / s - 834) / 2);
    const K = Math.min(2.4, s * dpr);
    if (!built || Math.abs(K - V.K) > 0.2) {
      V.K = K;
      S.build(V); P.build(K); C.build(K); AN.build(K);
      if (!built) S.initFg();
      built = true;
    }
  }
  window.addEventListener('resize', () => { resize(); });

  // ---------- カメラ ----------
  function camTo(x, dur) { G.cam.from = G.cam.x; G.cam.to = x; G.cam.t = 0; G.cam.dur = dur; }
  function camUpdate(dt) {
    const c = G.cam;
    if (c.t < 1) { c.t = Math.min(1, c.t + dt / c.dur); c.x = D6.lerp(c.from, c.to, D6.easeInOut(c.t)); }
    V.camX = c.x - V.viewW / 2;
  }

  // ---------- 時間で動くタイマー（画面の時間にそろえる） ----------
  G.timers = [];
  function later(sec, fn) { G.timers.push({ t: sec, fn }); }
  function updTimers(dt) {
    if (!G.timers.length) return;
    const due = [];
    for (const tm of G.timers) { tm.t -= dt; if (tm.t <= 0) due.push(tm); }
    if (due.length) { G.timers = G.timers.filter((tm) => tm.t > 0); for (const tm of due) tm.fn(); }
  }

  // ---------- 粒子 ----------
  function part(o) { G.parts.push(o); return o; }
  function dust(x, y, n = 6, s = 1) {
    for (let i = 0; i < n; i++) part({ k: 'dust', x: x + mr(-20, 20) * s, y: y + mr(-8, 6), vx: mr(-40, 40) * s, vy: mr(-50, -10) * s, r: mr(14, 28) * s, life: 0, max: mr(1, 1.8), a: 0.55 });
  }
  function splash(x, y, col, n = 12, sp = 1) {
    for (let i = 0; i < n; i++) {
      const a = mr(Math.PI * 1.05, Math.PI * 1.95);
      const v = mr(120, 300) * sp;
      part({ k: 'drop', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: mr(3, 7), col, life: 0, max: 2, land: y + mr(-6, 10) });
    }
  }
  function sparkle(x, y, n = 6, spread = 60) {
    for (let i = 0; i < n; i++) part({ k: 'spark', x: x + mr(-spread, spread), y: y + mr(-spread * 0.5, spread * 0.4), life: -mr(0, 0.5), max: mr(0.7, 1.2), r: mr(5, 10) });
  }
  function steam(x, y, big = 1) {
    part({ k: 'steam', x, y, vx: mr(-6, 6), vy: mr(-46, -28) * big, r: mr(12, 22) * big, life: 0, max: mr(2.4, 3.6), a: mr(0.3, 0.5), ph: mr(7) });
  }
  function crumb(x, y, groundY, cols) {
    part({ k: 'crumb', x, y, vx: mr(-50, 50), vy: mr(-80, 10), r: mr(1.2, 3.2), col: D6.pick(cols || ['#f6d672', '#efc565', '#c98536', '#f3dc8e']), land: groundY + mr(-6, 8), life: 0, max: 4 });
  }
  function updParts(dt) {
    for (const p of G.parts) {
      p.life += dt;
      if (p.life < 0) continue;
      switch (p.k) {
        case 'dust': p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; p.r += dt * 18; break;
        case 'drop':
          p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.vy > 0 && p.y > p.land) { p.life = p.max; }
          break;
        case 'flour':
          p.vy += 980 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.y > p.land) { p.life = p.max; if (p.onLand) p.onLand(p); }
          break;
        case 'drip':
          p.vy += 700 * dt; p.y += p.vy * dt; p.x += p.vx * dt;
          if (p.y > p.land) { p.life = p.max; G.litter.push({ k: 'dripdot', x: p.x, y: p.land, r: p.r * 1.3, col: p.col, t: 0, on: p.on }); if (p.ring) part({ k: 'ring', x: p.x, y: p.land, r: 2, life: 0, max: 0.6 }); }
          break;
        case 'ring': p.r += dt * 40; break;
        case 'shellbit':
          p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          if (p.y > p.land) { p.life = p.max; G.litter.push({ k: 'bit', x: p.x, y: p.land, r: p.r, rot: p.rot }); }
          break;
        case 'crumb':
          p.vy += 800 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.y > p.land) { p.life = p.max; G.litter.push({ k: 'crumb', x: p.x, y: p.land, r: p.r, col: p.col }); }
          break;
        case 'steam':
          p.x += (p.vx + Math.sin(G.T * 1.4 + p.ph) * 10) * dt; p.y += p.vy * dt; p.r += dt * 16; break;
        case 'waft':
          p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97; p.vy *= 0.97; p.r += dt * 20; break;
        case 'ember':
          p.x += Math.sin(G.T * 3 + p.ph) * 12 * dt; p.y += p.vy * dt; break;
        default: break;
      }
    }
    G.parts = G.parts.filter((p) => p.life < p.max);
    if (G.litter.length > 500) G.litter.splice(0, G.litter.length - 500);
    if (G.parts.length > 700) G.parts.splice(0, G.parts.length - 700);
  }
  function drawParts(g, front) {
    for (const p of G.parts) {
      if (p.life < 0) continue;
      const l = p.life / p.max;
      switch (p.k) {
        case 'dust':
          g.globalAlpha = p.a * (1 - l) * Math.min(1, p.life * 6);
          g.drawImage(P.puff, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); break;
        case 'steam':
          g.globalAlpha = p.a * Math.sin(Math.min(1, l) * Math.PI);
          g.drawImage(P.steamDot, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); break;
        case 'waft':
          g.globalAlpha = p.a * (1 - l);
          g.drawImage(P.warmDot, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); break;
        case 'drop': case 'drip':
          g.globalAlpha = 1; g.fillStyle = p.col;
          g.beginPath(); g.ellipse(p.x, p.y, p.r * 0.8, p.r * (p.k === 'drip' ? 1.3 : 1), 0, 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.3, 0, TAU); g.fill();
          break;
        case 'flour':
          g.globalAlpha = 0.9; g.fillStyle = '#fbf9f4';
          g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); break;
        case 'ring':
          g.globalAlpha = 0.5 * (1 - l); g.strokeStyle = '#fff8e0'; g.lineWidth = 1.5;
          g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * 0.35, 0, 0, TAU); g.stroke(); break;
        case 'shellbit':
          g.globalAlpha = 1; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = '#f3ead8';
          g.beginPath(); g.moveTo(-p.r, -p.r * 0.5); g.lineTo(p.r, -p.r * 0.7); g.lineTo(p.r * 0.6, p.r * 0.6); g.lineTo(-p.r * 0.8, p.r * 0.5); g.closePath(); g.fill(); g.restore(); break;
        case 'crumb':
          g.globalAlpha = 1; g.fillStyle = p.col;
          g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * 0.8, 0, 0, TAU); g.fill(); break;
        case 'spark': {
          const a = Math.sin(Math.min(1, l) * Math.PI);
          g.globalAlpha = a; g.save(); g.translate(p.x, p.y); g.rotate(p.life * 1.5);
          g.fillStyle = '#fffbe6';
          const r = p.r * (0.6 + 0.4 * a);
          g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(0, 0, r, 0); g.quadraticCurveTo(0, 0, 0, r); g.quadraticCurveTo(0, 0, -r, 0); g.quadraticCurveTo(0, 0, 0, -r); g.fill();
          g.restore(); break;
        }
        case 'ember':
          g.globalAlpha = (1 - l) * 0.9; g.fillStyle = '#ffb04a';
          g.beginPath(); g.arc(p.x, p.y, 1.6, 0, TAU); g.fill(); break;
        default: break;
      }
    }
    g.globalAlpha = 1;
    void front;
  }
  function drawLitter(g) {
    for (const l of G.litter) {
      if (l.k === 'bit') {
        g.save(); g.translate(l.x, l.y); g.rotate(l.rot); g.fillStyle = '#efe5d2';
        g.beginPath(); g.moveTo(-l.r, -l.r * 0.4); g.lineTo(l.r, -l.r * 0.5); g.lineTo(l.r * 0.5, l.r * 0.4); g.lineTo(-l.r * 0.7, l.r * 0.4); g.closePath(); g.fill();
        g.restore();
      } else if (l.k === 'crumb') {
        g.fillStyle = l.col; g.beginPath(); g.ellipse(l.x, l.y, l.r, l.r * 0.7, 0, 0, TAU); g.fill();
      } else if (l.k === 'flourdust') {
        g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(l.x, l.y, l.r, l.r * 0.45, 0, 0, TAU); g.fill();
      } else if (l.k === 'dripdot' && !l.on) {
        g.fillStyle = l.col; g.beginPath(); g.ellipse(l.x, l.y, l.r, l.r * 0.5, 0, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(l.x - l.r * 0.3, l.y - l.r * 0.15, l.r * 0.35, l.r * 0.15, 0, 0, TAU); g.fill();
      }
    }
  }

  // ---------- たまご ----------
  const ER = P.EGG;
  function insideEgg(x, y) {
    const t = Math.acos(D6.clamp(-y / ER.ry, -1, 1));
    const w = ER.rx * Math.sin(t) * (1 - 0.13 * Math.cos(t));
    return Math.abs(x) < w * 0.9 && Math.abs(y) < ER.ry * 0.92;
  }
  function addCrack(lx, ly, big) {
    const n = big ? 3 : 2;
    for (let b = 0; b < n; b++) {
      let a = (b % 2 ? 0 : Math.PI) + mr(-0.5, 0.5) + (b === 2 ? mr(-1.2, 1.2) : 0);
      let x = lx, y = ly;
      const pts = [[x, y]];
      const len = mr(45, 85) * (big ? 1.3 : 1);
      for (let s = 0; s < len; s += 7) {
        a += mr(-0.5, 0.5);
        x += Math.cos(a) * 7; y += Math.sin(a) * 6;
        if (!insideEgg(x, y)) break;
        pts.push([x, y]);
        if (Math.random() < 0.08) {
          const sub = [[x, y]]; let sa = a + (Math.random() < 0.5 ? 1 : -1) * mr(0.6, 1.1), sx = x, sy = y;
          for (let q = 0; q < mr(2, 5); q++) { sa += mr(-0.4, 0.4); sx += Math.cos(sa) * 6; sy += Math.sin(sa) * 5; if (!insideEgg(sx, sy)) break; sub.push([sx, sy]); }
          if (sub.length > 1) G.egg.cracks.push({ pts: sub, grow: 0 });
        }
      }
      if (pts.length > 1) G.egg.cracks.push({ pts, grow: 0 });
    }
  }
  function drawCracks(g, cracks) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const pass of [0, 1]) {
      for (const c of cracks) {
        const n = Math.max(1, Math.floor(c.pts.length * Math.min(1, c.grow)));
        g.strokeStyle = pass ? 'rgba(80,60,40,0.85)' : 'rgba(255,255,255,0.75)';
        g.lineWidth = pass ? 1.8 : 2.4;
        g.beginPath();
        for (let i = 0; i <= n && i < c.pts.length; i++) {
          const p = c.pts[i];
          if (i) g.lineTo(p[0] + (pass ? 0 : 1), p[1] + (pass ? 0 : 1.2)); else g.moveTo(p[0] + (pass ? 0 : 1), p[1] + (pass ? 0 : 1.2));
        }
        g.stroke();
      }
    }
  }
  function knock(wx, wy, byBird) {
    const e = G.egg;
    let lx = wx - e.x, ly = wy - e.y;
    // 卵の中へ寄せる
    for (let i = 0; i < 20 && !insideEgg(lx, ly); i++) { lx *= 0.85; ly *= 0.85; }
    if (byBird) { lx = mr(-30, 30); ly = -ER.ry * 0.72 + mr(0, 30); }
    e.knocks++;
    addCrack(lx, ly, e.knocks >= 3);
    e.wob.v += (lx < 0 ? 1 : -1) * (byBird ? 1.2 : 2.6);
    const pan = (e.x - V.camX - V.viewW / 2) / 600;
    if (byBird) Au.peck(pan); else Au.knock(pan);
    Au.crack(pan);
    for (let i = 0; i < (byBird ? 1 : 3); i++) part({ k: 'shellbit', x: e.x + lx, y: e.y + ly, vx: mr(-80, 80), vy: mr(-160, -40), r: mr(2, 4), rot: mr(7), vr: mr(-8, 8), land: A.y + mr(30, 70), life: 0, max: 3 });
    if (e.knocks >= 4) later(0.26, () => { if (G.stage === 'egg') go('split'); });
  }
  function drawEgg(g) {
    const e = G.egg;
    if (!e.vis) return;
    g.save();
    // ボウルの中の影
    g.save();
    g.beginPath(); g.ellipse(A.x, A.y, P.BOWL.rx - 6, P.BOWL.ry - 4, 0, 0, TAU); g.clip();
    D6.shadow(g, e.x + 40, A.y + 40, 170, 60, 0.35);
    g.restore();
    const piv = ER.ry * 0.6;
    g.translate(e.x, e.y + piv);
    g.rotate(e.wob.x * 0.045);
    g.scale(e.appear, e.appear);
    g.translate(0, -piv);
    D6.drawSprite(g, P.eggSpr, 0, 0);
    drawCracks(g, e.cracks);
    g.restore();
  }
  function makeHalves() {
    const sp = P.eggSpr, k = sp.k;
    const base = D6.canvas(sp.c.width, sp.c.height);
    base.g.drawImage(sp.c, 0, 0);
    base.g.setTransform(k, 0, 0, k, -sp.x0 * k, -sp.y0 * k);
    drawCracks(base.g, G.egg.cracks);
    const zz = [];
    for (let y = -ER.ry - 10; y <= ER.ry + 10; y += 20) zz.push([Math.abs(y) > ER.ry - 5 ? 0 : mr(-13, 13), y]);
    zz.push([0, ER.ry + 12]);
    return [-1, 1].map((side) => {
      const cv = D6.canvas(sp.c.width, sp.c.height);
      cv.g.setTransform(k, 0, 0, k, -sp.x0 * k, -sp.y0 * k);
      cv.g.beginPath();
      cv.g.moveTo(zz[0][0], zz[0][1]);
      for (const p of zz) cv.g.lineTo(p[0], p[1]);
      cv.g.lineTo(side * (ER.rx + 20), ER.ry + 12); cv.g.lineTo(side * (ER.rx + 20), -ER.ry - 12);
      cv.g.closePath();
      cv.g.save(); cv.g.clip();
      cv.g.setTransform(1, 0, 0, 1, 0, 0);
      cv.g.drawImage(base.c, 0, 0);
      cv.g.setTransform(k, 0, 0, k, -sp.x0 * k, -sp.y0 * k);
      cv.g.strokeStyle = 'rgba(255,255,255,0.95)'; cv.g.lineWidth = 4;
      cv.g.beginPath(); cv.g.moveTo(zz[0][0], zz[0][1]); for (const p of zz) cv.g.lineTo(p[0], p[1]); cv.g.stroke();
      cv.g.restore();
      return { c: cv.c, x0: sp.x0, y0: sp.y0, w: sp.w, h: sp.h, side };
    });
  }
  function drawShell(g, s) {
    g.save();
    g.translate(s.x, s.y);
    g.rotate(s.rot);
    g.scale(s.sc, s.sc);
    const off = -s.h.side * ER.rx * 0.42;
    g.drawImage(s.h.c, s.h.x0 + off, s.h.y0, s.h.w, s.h.h);
    if (s.open > 0) { // 内がわ（上を向いた口）
      g.globalAlpha = s.open;
      const gr = g.createLinearGradient(off - 26, 0, off + 26, 0);
      gr.addColorStop(0, '#e9e0cf'); gr.addColorStop(0.5, '#fbf8f1'); gr.addColorStop(1, '#d9ccb5');
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(off, 0, 24, ER.ry * 0.86, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(245,238,200,0.5)';
      g.beginPath(); g.ellipse(off - 4 * s.h.side, ER.ry * 0.2, 10, ER.ry * 0.4, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(off, 0, 24, ER.ry * 0.86, 0, 0, TAU); g.stroke();
      g.globalAlpha = 1;
    }
    g.restore();
  }

  // ---------- ボウルの中身 ----------
  function surf() { return P.surf(G.level); }
  const uvToW = (u, v, s = surf()) => [s.x + u * s.rx, s.y + v * s.ry];
  function drawYolk(g, y) {
    const s = surf();
    const p = uvToW(y.u, y.v, s);
    const x = p[0], yy = p[1] - y.lift;
    const rx = 64 * y.size, ry = 44 * y.size * (1 + y.w.x * 0.12);
    g.save();
    g.globalAlpha = y.alpha;
    g.fillStyle = 'rgba(200,120,0,0.25)';
    g.beginPath(); g.ellipse(x + 4, yy + ry * 0.55, rx * 1.05, ry * 0.45, 0, 0, TAU); g.fill();
    const gr = g.createRadialGradient(x - rx * 0.3, yy - ry * 0.4, 2, x, yy, rx * 1.05);
    gr.addColorStop(0, '#ffd75a'); gr.addColorStop(0.45, '#f7a91c'); gr.addColorStop(1, '#d97c06');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(x, yy, rx, ry, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath(); g.ellipse(x - rx * 0.35, yy - ry * 0.45, rx * 0.22, ry * 0.14, -0.3, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath(); g.ellipse(x - rx * 0.1, yy - ry * 0.55, rx * 0.45, ry * 0.2, -0.1, 0, TAU); g.fill();
    g.restore();
  }
  function drawMound(g, m) {
    const s = surf();
    const p = uvToW(m.u, m.v, s);
    const x = p[0], y = p[1], r = m.r, h = m.h;
    if (r < 1) return;
    g.save();
    g.globalAlpha = m.alpha;
    if (m.wet > 0) {
      g.fillStyle = 'rgba(236,228,205,' + (0.8 * m.wet).toFixed(2) + ')';
      g.beginPath(); g.ellipse(x, y + 2, r * 1.15, r * 0.4, 0, 0, TAU); g.fill();
    }
    g.beginPath(); g.moveTo(x - r, y);
    g.bezierCurveTo(x - r * 0.55, y - h * 0.2, x - r * 0.35, y - h, x, y - h);
    g.bezierCurveTo(x + r * 0.35, y - h, x + r * 0.55, y - h * 0.2, x + r, y);
    g.ellipse(x, y, r, r * 0.34, 0, 0, Math.PI);
    g.closePath();
    const gr = g.createRadialGradient(x - r * 0.35, y - h * 0.75, 2, x + r * 0.1, y - h * 0.2, r * 1.2);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#f4f0e7'); gr.addColorStop(1, '#d5cdbd');
    g.fillStyle = gr; g.fill();
    g.save(); g.clip();
    g.fillStyle = 'rgba(200,190,170,0.4)';
    for (let i = 0; i < 40; i++) { const a = i * 2.4, d = (i % 7) / 7; g.beginPath(); g.arc(x + Math.cos(a) * r * d, y - h * 0.4 + Math.sin(a) * h * 0.4 * d, 1, 0, TAU); g.fill(); }
    g.restore();
    g.restore();
  }
  function drawBlob(g) {
    const b = G.blob;
    const f = D6.easeIn(D6.clamp(b.t / 0.5, 0, 1));
    const spread = D6.easeOut(D6.clamp((b.t - 0.45) / 0.5, 0, 1));
    const s = surf();
    const eggPts = P.eggPts(ER.rx * 0.88, ER.ry * 0.86, 48);
    g.save();
    g.beginPath();
    for (let i = 0; i < eggPts.length; i++) {
      const t = (i / eggPts.length) * TAU;
      const ex = A.x + eggPts[i][0], ey = A.y + ER.dy + eggPts[i][1] + f * 90;
      const sx = s.x + Math.sin(t) * s.rx * (0.55 + 0.45 * spread), sy = s.y - Math.cos(t) * s.ry * (0.55 + 0.45 * spread);
      const k = D6.smooth(D6.clamp((b.t - 0.3) / 0.35, 0, 1));
      const x = D6.lerp(ex, sx, k), y = D6.lerp(ey, sy, k);
      if (i) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.closePath();
    g.fillStyle = 'rgba(248,242,205,' + (0.55 * (1 - D6.smooth((b.t - 0.7) / 0.4))).toFixed(3) + ')';
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,' + (0.7 * (1 - D6.smooth((b.t - 0.7) / 0.4))).toFixed(3) + ')'; g.lineWidth = 2.5;
    g.stroke();
    g.restore();
  }

  function drawBowlGroup(g) {
    const b = G.bowl;
    // 地面の影
    g.globalAlpha = 1 - D6.clamp(b.lift * 1.5, 0, 0.85);
    D6.drawSprite(g, P.bowlShadow, A.x, A.y);
    g.globalAlpha = 1;
    g.save();
    if (b.lift > 0 || b.ang) {
      g.translate(A.x + LIFTX * b.lift, A.y - 215 * D6.easeOut(b.lift));
      g.rotate(b.ang);
      const sc = 1 - 0.15 * b.lift;
      g.scale(sc, sc);
      g.translate(-A.x, -A.y);
    }
    D6.drawSprite(g, P.bowlInner, A.x, A.y);
    // 中身
    if (G.film > 0) {
      g.save(); g.beginPath(); g.ellipse(A.x, A.y, P.BOWL.rx - 8, P.BOWL.ry - 5, 0, 0, TAU); g.clip();
      g.globalAlpha = G.film;
      const gf = g.createRadialGradient(A.x, A.y + 30, 20, A.x, A.y + 20, 240);
      gf.addColorStop(0, 'rgba(246,222,150,0.75)'); gf.addColorStop(1, 'rgba(246,222,150,0.15)');
      g.fillStyle = gf; g.fillRect(A.x - 260, A.y - 100, 520, 200);
      g.strokeStyle = 'rgba(240,205,120,0.6)'; g.lineWidth = 3;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(A.x, A.y + 30, 200 - i * 26, 60 - i * 8, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      g.restore(); g.globalAlpha = 1;
    }
    if (G.bowlFill > 0.01) {
      const s = surf();
      g.save();
      g.beginPath(); g.ellipse(A.x, A.y, P.BOWL.rx - 6, P.BOWL.ry - 3, 0, 0, TAU); g.clip();
      g.globalAlpha = Math.min(1, G.bowlFill * 1.2);
      const ss = G.bowlFill < 1 ? { x: s.x + (1 - G.bowlFill) * 60, y: s.y + (1 - G.bowlFill) * 30, rx: s.rx * (0.4 + 0.6 * G.bowlFill), ry: s.ry * (0.4 + 0.6 * G.bowlFill) } : s;
      Bt.draw(g, ss, G.stage === 'mix' ? 1 - Bt.prog * 0.6 : 1, G.T);
      g.restore();
      if (G.mound) drawMound(g, G.mound);
      if (G.yolk) drawYolk(g, G.yolk);
    }
    for (const l of G.litter) if (l.k === 'dripdot' && l.on === 'bowl') { // 生地にしずくが落ちたあと
      const a = Math.max(0, 1 - l.t / 4);
      g.fillStyle = 'rgba(250,236,180,' + a.toFixed(2) + ')'; g.beginPath(); g.ellipse(l.x, l.y, l.r, l.r * 0.45, 0, 0, TAU); g.fill();
    }
    if (G.blob) drawBlob(g);
    drawEgg(g);
    P.drawBowlFront(g, A.x, A.y);
    // ミトン
    if (b.mitt > 0) {
      const my = (1 - D6.easeOut(b.mitt)) * 260;
      for (const side of [-1, 1]) {
        g.save();
        g.translate(A.x + side * (P.BOWL.rx + 6), A.y + 40 + my);
        g.rotate(side * 0.35);
        g.scale(side * 0.95, 0.95);
        D6.drawSprite(g, P.mitt, 0, 0);
        g.restore();
      }
    }
    g.restore();
  }

  // ---------- フライパン ----------
  function drawHearth(g) {
    P.drawStones(g, B.x, B.y, false);
    // 鍋の下の火
    P.drawFire(g, B.x, B.y, G.T, G.heat + G.flare);
    P.drawPanBack(g, B.x, B.y);
    // バター
    if (G.butter) {
      const bu = G.butter;
      if (bu.melt > 0) {
        const r = 30 + 150 * D6.easeOut(bu.melt);
        g.fillStyle = 'rgba(250,206,90,' + (0.45 * (1 - (G.cake ? G.cake.f || 0 : 0))).toFixed(3) + ')';
        g.beginPath(); g.ellipse(bu.x, B.y + 26, r, r * 0.36, 0, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,240,190,0.5)'; g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(bu.x, B.y + 26, r, r * 0.36, 0, Math.PI * 1.1, Math.PI * 1.8); g.stroke();
        for (const s of bu.siz) { g.strokeStyle = 'rgba(255,255,240,0.7)'; g.lineWidth = 1; g.beginPath(); g.ellipse(bu.x + s.x * r, B.y + 26 + s.y * r * 0.36, s.r, s.r * 0.5, 0, 0, TAU); g.stroke(); }
      }
      if (bu.melt < 1) {
        const sc = 1 - bu.melt * 0.95;
        g.save(); g.translate(bu.x, bu.y); g.scale(sc * 1.4, sc * 1.4 * (1 - bu.melt * 0.3));
        D6.drawSprite(g, P.butter, 0, 0);
        g.restore();
      }
    }
    if (G.cake && G.cake.f > 0.01) C.draw(g, G.cake, G.T);
    P.drawPanFront(g, B.x, B.y);
    // 火の照り返し（鍋の外側）
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.18 * (G.heat + G.flare);
    g.drawImage(P.glowDot, B.x - 200, B.y + 70, 400, 90);
    g.restore();
    P.drawStones(g, B.x, B.y, true);
    D6.drawSprite(g, P.logs, B.x, B.y + 150);
    P.drawFire && drawLogFlames(g);
  }
  function drawLogFlames(g) {
    const h = G.heat + G.flare;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const fx = B.x - 30 + i * 20, by = B.y + 146;
      const fl = (18 + 22 * h) * (0.7 + 0.4 * D6.n1(G.T * 4 + i * 5, i + 9));
      const sw = D6.n1(G.T * 3 + i, i) * 5;
      const gr = g.createLinearGradient(0, by, 0, by - fl);
      gr.addColorStop(0, 'rgba(255,230,140,0.85)'); gr.addColorStop(0.5, 'rgba(255,140,40,0.55)'); gr.addColorStop(1, 'rgba(220,60,10,0)');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(fx - 8, by); g.quadraticCurveTo(fx - 8, by - fl * 0.6, fx + sw, by - fl); g.quadraticCurveTo(fx + 8, by - fl * 0.6, fx + 8, by); g.closePath(); g.fill();
    }
    g.restore();
  }

  // ---------- 動物・しげみ・小鳥 ----------
  const OX = B.x - 1300;
  const BUSHES = [{ x: 815 + OX, y: 374, sp: 0 }, { x: 1085 + OX, y: 352, sp: 1 }, { x: 1528 + OX, y: 352, sp: 2 }, { x: 1795 + OX, y: 374, sp: 3 }];
  for (const b of BUSHES) { b.shake = 0; }
  const SEATS = [
    { id: 'risu', x: 905, y: 706, bush: 0, plate: [972, 732], sc: 1.05 },
    { id: 'usagi', x: 1702, y: 708, bush: 3, plate: [1634, 734], sc: 1.05 },
    { id: 'tanuki', x: 968, y: 552, bush: 1, plate: [962, 606], sc: 1.15 },
    { id: 'kitsune', x: 1634, y: 552, bush: 2, plate: [1640, 606], sc: 1.1 },
    { id: 'shika', x: 1112, y: 462, bush: 1, plate: [1040, 494], sc: 1.32 },
    { id: 'kuma', x: 1492, y: 462, bush: 2, plate: [1562, 496], sc: 1.3 },
  ];
  SEATS.forEach((s, i) => { s.n = i; s.x += OX; s.plate[0] += OX; });
  G.animals = SEATS.map((s) => { const a = new AN.Animal(s.id); a.seat = s; a.seatScale = s.sc; return a; });
  G.bird = new AN.Bird();
  const BIRD_SEAT = { x: 1102 + OX, y: 748, plate: [1150 + OX, 770] };

  function sendAnimal(i) {
    const a = G.animals[i];
    const s = SEATS[i];
    // においのうず → しげみ → 動物
    const bush = BUSHES[s.bush];
    const ty = C.topY(G.cake) - 20;
    G.aroma.push({ x0: B.x + mr(-60, 60), y0: ty, x1: bush.x, y1: bush.y - 50, t: 0, dur: 3.2, ph: mr(7), done: false, onArrive: () => { a.peek(bush, s); } });
    Au.whoosh();
  }
  function updAroma(dt) {
    for (const s of G.aroma) {
      s.t += dt;
      const p = s.t / s.dur;
      if (p >= 0.92 && !s.done) { s.done = true; if (s.onArrive) s.onArrive(); }
    }
    G.aroma = G.aroma.filter((s) => s.t < s.dur + 1.6);
  }
  function aromaPt(s, q) {
    const x = D6.lerp(s.x0, s.x1, q), y = D6.lerp(s.y0, s.y1, q) - Math.sin(q * Math.PI) * 140;
    const ang = q * 22 + s.ph, rad = 18 + 26 * Math.sin(q * Math.PI);
    return [x + Math.cos(ang) * rad, y + Math.sin(ang) * rad * 0.7];
  }
  function drawAroma(g) {
    for (const s of G.aroma) {
      const head = Math.min(1, s.t / s.dur);
      const tail = Math.max(0, head - 0.55);
      const fade = s.t > s.dur ? 1 - (s.t - s.dur) / 1.6 : 1;
      if (head <= tail) continue;
      for (const pass of [0, 1]) {
        g.strokeStyle = pass ? 'rgba(255,248,230,' + (0.75 * fade).toFixed(3) + ')' : 'rgba(255,214,150,' + (0.28 * fade).toFixed(3) + ')';
        g.lineWidth = pass ? 5 : 20; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath();
        const N = 60;
        for (let i = 0; i <= N; i++) {
          const q = tail + (head - tail) * (i / N);
          const p = aromaPt(s, q);
          if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]);
        }
        g.stroke();
      }
      // 先っぽのほわっとした光
      const hp = aromaPt(s, head);
      g.globalAlpha = 0.5 * fade;
      g.drawImage(P.warmDot, hp[0] - 26, hp[1] - 26, 52, 52);
      g.globalAlpha = 1;
    }
  }
  function drawBush(g, b) {
    const spr = S.bushSprites[b.sp];
    const sh = b.shake > 0 ? Math.sin(G.T * 40) * b.shake * 0.05 : Math.sin(G.T * 1.1 + b.x) * 0.008;
    g.save(); g.translate(b.x, b.y); g.transform(1, 0, sh, 1, 0, 0);
    D6.drawSprite(g, spr, 0, 0);
    g.restore();
  }

  // ---------- ひと切れ ----------
  function serveTo(rec, idx) {
    // rec: {kind:'animal'|'bird'|'me', a, plate:[x,y]}
    const cake = G.cake;
    let best = -1, bd = 1e9;
    const dirA = rec.kind === 'me' ? Math.PI / 2 : Math.atan2((rec.plate[1] - (cake.floorY - cake.h)) / cake.ry, (rec.plate[0] - cake.x) / cake.rx);
    for (let i = 0; i < 8; i++) {
      if (cake.removed.has(i)) continue;
      if (rec.kind !== 'me' && i === 4 && cake.removed.size < 7) continue; // 手前のひと切れは自分の
      let d = Math.abs(((C.secMid(i) - dirA) % TAU + TAU * 1.5) % TAU - Math.PI);
      d = Math.PI - d;
      // となりから順に切り出して、ぽつんと残る切れを作らない
      const rm = cake.removed;
      if (rm.size && !rm.has((i + 1) % 8) && !rm.has((i + 7) % 8)) d += 1.2;
      for (const j of [(i + 1) % 8, (i + 7) % 8]) {
        if (!rm.has(j) && (rm.has((j + 1) % 8) || (j + 1) % 8 === i) && (rm.has((j + 7) % 8) || (j + 7) % 8 === i)) d += 0.8;
      }
      if (d < bd) { bd = d; best = i; }
    }
    if (best < 0) return;
    cake.removed.add(best);
    const mid = C.secMid(best);
    const sx = cake.x + Math.cos(mid) * cake.rx * 0.55, sy = cake.floorY - cake.h + Math.sin(mid) * cake.ry * 0.55;
    const big = rec.kind === 'me';
    const scale = big ? 1 : rec.kind === 'bird' ? 0.28 : 0.4 * (rec.a ? Math.max(0.85, AN.persp(rec.plate[1]) * rec.a.seatScale) : 1);
    const spr = C.makeSlice(cake, scale, V.K * (big ? 1.1 : 1));
    const sl = { spr, x: sx, y: sy, from: [sx, sy], to: rec.plate, t: 0, dur: big ? 1.3 : 0.95, rec, bites: 0, nb: big ? 5 : 4, state: 'fly', sc0: 0.4 / scale * 0.9 };
    G.slices.push(sl);
    Au.swish(); Au.cut();
    sparkle(sx, sy - 20, 4, 30);
    return sl;
  }
  function updSlices(dt) {
    for (const sl of G.slices) {
      if (sl.state === 'fly') {
        sl.t += dt;
        const p = Math.min(1, sl.t / sl.dur), e = D6.easeInOut(p);
        sl.x = D6.lerp(sl.from[0], sl.to[0], e);
        sl.y = D6.lerp(sl.from[1], sl.to[1], e) - Math.sin(p * Math.PI) * (sl.rec.kind === 'me' ? 120 : 90);
        if (p >= 1) {
          sl.state = 'plate'; sl.t = 0;
          Au.plop(0, 0.07);
          if (sl.rec.kind === 'animal') { sl.rec.a.state = 'eat'; sl.rec.a.eatT = 0; }
          if (sl.rec.kind === 'me') { G.mine = sl; go('mine'); }
        }
      } else if (sl.state === 'plate') {
        sl.t += dt;
        if (sl.rec.kind === 'animal' || sl.rec.kind === 'bird') {
          const per = sl.rec.kind === 'bird' ? 0.75 : 0.9;
          const want = Math.floor((sl.t - 0.25) / per);
          if (want > sl.bites && sl.bites < sl.nb) {
            sl.bites++;
            const at = C.bite(sl.spr, sl.bites - 1, sl.nb);
            const sc = 1;
            for (let i = 0; i < 4; i++) crumb(sl.x + at[0] * sc, sl.y + at[1] * sc, sl.y + 4);
            const pan = (sl.x - V.camX - V.viewW / 2) / 600;
            if (sl.rec.kind === 'bird') { G.bird.peck(); Au.peck(pan); } else Au.munch(pan);
            if (sl.bites >= sl.nb) {
              sl.state = 'gone';
              if (sl.rec.kind === 'animal') { const a = sl.rec.a; a.state = 'happy'; a.t = 0; a.extraHop = 1; Au.happy(a.seat.n, pan); later(2.6, () => { if (a.state === 'happy') { a.state = 'sit'; a.joy = 2; } }); }
              else { G.bird.hopY = 10; Au.happy(4, pan); }
            }
          }
        }
      }
    }
  }
  function drawSlice(g, sl) {
    if (sl.state === 'gone' && sl.rec.kind !== 'me') {
      // 葉っぱだけ残る
      D6.drawSprite(g, P.smallLeaf, sl.to[0], sl.to[1] + 4, sl.rec.kind === 'bird' ? 0.6 : 0.85);
      return;
    }
    if (sl.state !== 'fly') {
      if (sl.rec.kind === 'me') D6.drawSprite(g, P.bigLeaf, sl.to[0], sl.to[1] + 6, 1);
      else D6.drawSprite(g, P.smallLeaf, sl.to[0], sl.to[1] + 4, sl.rec.kind === 'bird' ? 0.6 : 0.85);
    }
    if (sl.state === 'gone') return;
    const s = sl.state === 'fly' ? D6.lerp(sl.sc0, 1, D6.easeOut(sl.t / sl.dur)) : 1;
    const bob = sl.rec.kind === 'me' && sl.state === 'plate' && G.idle > 3 ? Math.sin(G.T * 3) * 3 : 0;
    g.save(); g.translate(sl.x, sl.y - bob); g.scale(s, s);
    g.drawImage(sl.spr.c, sl.spr.x0, sl.spr.y0, sl.spr.w, sl.spr.h);
    g.restore();
  }

  // ---------- 進行 ----------
  const STG = {};
  function go(name) { G.stage = name; G.st = 0; G.sub = 0; if (STG[name].enter) STG[name].enter(); }

  STG.egg = {
    enter() {
      G.birdPlan = 0;
    },
    update(dt) {
      const e = G.egg;
      e.appear = D6.damp(e.appear, 1, 6, dt);
      // 小鳥がつつきにくる
      const bd = G.bird;
      if (G.idle > 5 && G.st > 5 && bd.state === 'away' && !G.birdPlan) {
        G.birdPlan = 1;
        bd.x = V.camX + V.viewW + 40; bd.y = 140;
        bd.flyTo(e.x + 8, e.y - ER.ry + 2, () => { bd.flip = -1; G.birdPeckT = 0.6; });
      }
      if (bd.state === 'perch' && G.birdPlan === 1 && G.stage === 'egg') {
        G.birdPeckT -= dt;
        if (G.birdPeckT <= 0) { bd.peck(); knock(0, 0, true); G.birdPeckT = 2.2; }
      }
      // さそいのゆれ
      if (G.idle > 2.5 && bd.state !== 'perch') {
        e.hint += dt;
        if (e.hint > 2.6) { e.hint = 0; e.wob.v += 0.9; }
      }
    },
    down(p) { knock(p[0], p[1], false); },
  };

  STG.split = {
    enter() {
      const halves = makeHalves();
      G.egg.vis = false;
      Au.split();
      const sc = 0.7;
      G.splitShells = halves.map((h) => ({ h, x: A.x + h.side * ER.rx * 0.42, y: A.y + ER.dy, rot: 0, sc: 1, t: 0, open: 0, land: false,
        fx: A.x + h.side * ER.rx * 0.42, fy: A.y + ER.dy, tx: A.x + (h.side > 0 ? 170 : -330), ty: A.y + (h.side > 0 ? -112 : -58), tr: h.side * (Math.PI / 2 + 0.06), tsc: sc }));
      G.blob = { t: 0 };
      G.bowlFill = 0;
      // 小鳥はとびのく
      if (G.bird.state !== 'away') G.bird.flyTo(A.x - 300, A.y + 150, () => { G.bird.flip = 1; });
    },
    update(dt) {
      const t = G.st;
      // 殻
      for (const s of G.splitShells) {
        s.t += dt;
        const q = D6.clamp((s.t - 0.2) / 0.95, 0, 1);
        if (s.t < 0.2) { s.x = s.fx + s.h.side * s.t * 50; s.rot = s.h.side * s.t * 0.5; }
        else if (!s.land) {
          const e = D6.easeInOut(q);
          s.x = D6.lerp(s.fx + s.h.side * 10, s.tx, e); s.y = D6.lerp(s.fy, s.ty, e) - Math.sin(q * Math.PI) * 120;
          s.rot = D6.lerp(s.h.side * 0.1, s.tr, D6.easeOut(q)); s.sc = D6.lerp(1, s.tsc, e);
          if (q >= 1) { s.land = true; s.rock = 0.12 * s.h.side; Au.knock((s.x - V.camX - V.viewW / 2) / 600); dust(s.x, s.y + 40, 5, 1); }
        } else {
          s.rock *= Math.exp(-dt * 3);
          s.rot = s.tr + Math.sin(s.t * 9) * s.rock;
          s.open = Math.min(1, s.open + dt * 3);
        }
      }
      // 中身
      const b = G.blob || { t: 99, landed: true, done: true };
      b.t += dt;
      if (b.t > 0.62 && !b.landed) {
        b.landed = true;
        Au.plop(0, 0.24);
        const s = surf();
        splash(s.x, s.y, 'rgba(250,246,220,0.85)', 14, 1);
        G.yolk = { u: -0.1, v: 0.08, lift: 70, size: 1, alpha: 1, w: { x: 0, v: 0 }, vy: 0 };
        G.bowlFill = 1;
      }
      if (b.landed && !b.done) {
        const r = D6.clamp((b.t - 0.62) / 0.6, 0, 1);
        Bt.stamp(0, 0, 0.3 + r * 0.8, ALB, 0.25, 0.4, 0, 0.42);
        if (b.t > 1.3) G.blob = null;
      }
      if (G.yolk) yolkPhys(dt);
      if (t > 3.2) {
        for (const s of G.splitShells) G.shells.push(s);
        G.splitShells = null;
        go('flour');
      }
    },
    down() { if (G.yolk) { G.yolk.w.v += 3; Au.boing(); } },
  };
  function yolkPhys(dt) {
    const y = G.yolk;
    if (y.lift > 0 || y.vy) {
      y.vy += 900 * dt; y.lift -= y.vy * dt;
      if (y.lift <= 0) { y.lift = 0; if (y.vy > 120) { y.vy = -y.vy * 0.35; y.w.v += 6; } else y.vy = 0; }
    }
    D6.spring(y.w, 0, 120, 4, dt);
  }

  // こむぎこ
  STG.flour = {
    enter() {
      G.sack = { x: A.x + 560, y: A.y - 360, ang: 0.3, st: 'in', t: 0 };
      G.mound = { u: 0.3, v: -0.12, r: 0, h: 0, alpha: 1, wet: 0 };
      Au.whoosh();
    },
    update(dt) {
      const k = G.sack;
      k.t += dt;
      if (G.yolk) yolkPhys(dt);
      if (k.st === 'in') {
        const p = D6.clamp(k.t / 1.1, 0, 1);
        k.x = D6.lerp(A.x + 560, A.x + 205, D6.easeOutBack(p)); k.y = D6.lerp(A.y - 360, A.y - 215, D6.easeOut(p)); k.ang = D6.lerp(0.3, 0, D6.easeOut(p));
        if (p >= 1) { k.st = 'wait'; k.t = 0; }
      } else if (k.st === 'wait') {
        k.ang = Math.sin(G.T * 3) * 0.04 * (G.idle > 1.5 ? 1 : 0.3);
        if (k.t > 4.5 && G.idle > 3) startPour();
      } else if (k.st === 'tilt') {
        const p = D6.clamp(k.t / 0.6, 0, 1);
        k.ang = D6.lerp(0, -1.95, D6.easeInOut(p)); k.x = D6.lerp(A.x + 205, A.x + 175, p); k.y = D6.lerp(A.y - 215, A.y - 175, p);
        if (p >= 1) { k.st = 'pour'; k.t = 0; Au.poof(); }
      } else if (k.st === 'pour') {
        k.ang = -1.95 + Math.sin(k.t * 12) * 0.05;
        // 口の位置
        const ox = P.sackOpen[0], oy = P.sackOpen[1];
        const mx = k.x + ox * Math.cos(k.ang) - oy * Math.sin(k.ang), my = k.y + ox * Math.sin(k.ang) + oy * Math.cos(k.ang);
        const s = surf(), m = G.mound;
        const land = uvToW(m.u, m.v, s);
        const n = Math.floor(dt * 160 + Math.random());
        for (let i = 0; i < n; i++) {
          part({ k: 'flour', x: mx + mr(-10, 10), y: my + mr(-4, 4), vx: (land[0] - mx) * 1.2 + mr(-30, 30), vy: mr(-20, 40), r: mr(1.2, 2.8), land: land[1] - m.h * 0.6 + mr(-4, 4), life: 0, max: 3,
            onLand: () => { m.h = Math.min(70, m.h + 0.2); m.r = Math.min(88, m.r + 0.16); } });
        }
        if (Math.random() < dt * 8) dust(land[0] + mr(-30, 30), land[1] - m.h, 1, 0.9);
        if (Math.random() < dt * 6) G.litter.push({ k: 'flourdust', x: A.x + mr(-300, 300), y: A.y + mr(110, 220), r: mr(2, 5) });
        Au.setLoop('pour', 0.07, { pink: true, ft: 'bandpass', f: 1600, q: 0.5 });
        if (k.t > 2.6) { k.st = 'back'; k.t = 0; Au.setLoop('pour', 0, {}); }
      } else if (k.st === 'back') {
        const p = D6.clamp(k.t / 1.1, 0, 1);
        k.ang = D6.lerp(-1.95, 0.4, D6.easeInOut(p)); k.x = D6.lerp(A.x + 175, A.x + 600, D6.easeIn(p)); k.y = D6.lerp(A.y - 175, A.y - 380, D6.easeIn(p));
        if (p >= 1) { k.st = 'gone'; k.t = 0; }
      } else if (k.st === 'gone') {
        if (k.t > 1.6) go('milk');
      }
      // 山がくずれる
      const m = G.mound;
      if ((k.st === 'back' || k.st === 'gone') && m.h > 30) {
        m.h -= dt * 9; m.r += dt * 6;
        if (Math.random() < dt * 10) { const s = surf(); const p = uvToW(m.u, m.v, s); part({ k: 'flour', x: p[0] + mr(-10, 10), y: p[1] - m.h, vx: mr(-60, 60), vy: mr(-10, 10), r: mr(1.5, 3), land: p[1] + mr(-2, 4), life: 0, max: 2 }); }
      }
    },
    down() { if (G.sack.st === 'wait') startPour(); else if (G.yolk) { G.yolk.w.v += 3; } },
  };
  function startPour() { const k = G.sack; if (k.st !== 'wait') return; k.st = 'tilt'; k.t = 0; Au.swish(); }

  // 牛乳
  STG.milk = {
    enter() { G.bottle = { x: A.x - 560, y: A.y - 360, ang: -0.3, st: 'in', t: 0, fill: 1 }; Au.whoosh(); },
    update(dt) {
      const k = G.bottle;
      k.t += dt;
      if (G.yolk) yolkPhys(dt);
      if (k.st === 'in') {
        const p = D6.clamp(k.t / 1.1, 0, 1);
        k.x = D6.lerp(A.x - 560, A.x - 215, D6.easeOutBack(p)); k.y = D6.lerp(A.y - 360, A.y - 225, D6.easeOut(p)); k.ang = D6.lerp(-0.3, 0, D6.easeOut(p));
        if (p >= 1) { k.st = 'wait'; k.t = 0; }
      } else if (k.st === 'wait') {
        k.ang = Math.sin(G.T * 3) * 0.04 * (G.idle > 1.5 ? 1 : 0.3);
        if (k.t > 4.5 && G.idle > 3) startMilk();
      } else if (k.st === 'tilt') {
        const p = D6.clamp(k.t / 0.7, 0, 1);
        k.ang = D6.lerp(0, 1.9, D6.easeInOut(p)); k.x = D6.lerp(A.x - 215, A.x - 190, p); k.y = D6.lerp(A.y - 225, A.y - 205, p);
        if (p >= 1) { k.st = 'pour'; k.t = 0; }
      } else if (k.st === 'pour') {
        k.ang = 1.9 + Math.sin(k.t * 3) * 0.03;
        k.fill = Math.max(0.12, 1 - k.t / 2.9);
        const mx = k.x + 119 * Math.sin(k.ang), my = k.y - 119 * Math.cos(k.ang);
        const s = surf();
        const lu = -0.36, lv = 0.12;
        const land = uvToW(lu, lv, s);
        G.stream = { x0: mx, y0: my, x1: land[0] + Math.sin(G.T * 7) * 3, y1: land[1], w: 9, col: '#fbfaf5' };
        const r = D6.clamp(k.t / 2.6, 0, 1);
        Bt.stamp(lu, lv, 0.08 + r * 0.75, MILK, 0.12, 0.5, 0, 1);
        G.level = D6.damp(G.level, 0.8, 0.8, dt);
        if (G.mound) { G.mound.h = D6.damp(G.mound.h, 20, 0.5, dt); G.mound.wet = Math.min(1, G.mound.wet + dt * 0.5); }
        if (Math.random() < dt * 9) { Au.bloop(-0.3); part({ k: 'ring', x: land[0] + mr(-10, 10), y: land[1] + mr(-3, 3), r: 4, life: 0, max: 0.8 }); }
        if (Math.random() < dt * 5) splash(land[0], land[1], 'rgba(255,255,250,0.9)', 2, 0.4);
        Au.setLoop('pour', 0.05, { pink: false, ft: 'bandpass', f: 900, q: 1.2, fset: 800 + Math.sin(G.T * 20) * 200 });
        if (k.t > 2.9) { k.st = 'back'; k.t = 0; G.stream = null; Au.setLoop('pour', 0, {}); }
      } else if (k.st === 'back') {
        const p = D6.clamp(k.t / 1.1, 0, 1);
        k.ang = D6.lerp(1.9, -0.4, D6.easeInOut(p)); k.x = D6.lerp(A.x - 190, A.x - 600, D6.easeIn(p)); k.y = D6.lerp(A.y - 205, A.y - 380, D6.easeIn(p));
        if (p >= 1) { k.st = 'gone'; k.t = 0; }
      } else if (k.st === 'gone') {
        if (k.t > 1.0) go('mix');
      }
    },
    down() { if (G.bottle.st === 'wait') startMilk(); },
  };
  function startMilk() { const k = G.bottle; if (k.st !== 'wait') return; k.st = 'tilt'; k.t = 0; Au.swish(); }

  // まぜる
  STG.mix = {
    enter() {
      G.whisk = { u: 0.25, v: 0.3, tu: 0.25, tv: 0.3, du: 0, dv: 0, on: false, in: 0, lift: 0, st: 'in', t: 0, autoA: 0, wet: 0 };
      Au.swish();
    },
    update(dt) {
      const w = G.whisk;
      w.t += dt;
      if (G.yolk) yolkPhys(dt);
      if (w.st === 'in') { w.in = D6.easeOut(Math.min(1, w.t / 0.9)); if (w.t > 0.9) { w.st = 'stir'; w.t = 0; } }
      let on = false;
      if (w.st === 'stir') {
        if (G.pointer.down) { on = true; }
        else if (G.idle > 2.6) {
          // ひとりでゆっくりまぜる（見本）
          w.autoA += dt * 3.2;
          w.tu = Math.cos(w.autoA) * 0.55; w.tv = Math.sin(w.autoA) * 0.55;
          on = true;
        }
        const pu = w.u, pv = w.v;
        w.u = D6.damp(w.u, w.tu, 14, dt); w.v = D6.damp(w.v, w.tv, 14, dt);
        w.du = (w.u - pu) / Math.max(dt, 1e-3); w.dv = (w.v - pv) / Math.max(dt, 1e-3);
        const sp = Math.min(6, Math.hypot(w.du, w.dv));
        if (sp > 0.05) { w.wet = Math.min(1, w.wet + dt); }
        // 黄身と粉の山をくずす
        if (on && sp > 0.2) {
          const y = G.yolk;
          if (y && !y.broken && (D6.dist(w.u, w.v, y.u, y.v) < 0.32 || G.st > 5)) {
            y.broken = true; Bt.stamp(y.u, y.v, 0.3, YOLK, 1, 0.3, 0, 1); Bt.stamp(y.u + 0.1, y.v - 0.05, 0.22, YOLK, 0.8, 0.3, 0, 1); Au.bloop(0);
          }
          const m = G.mound;
          if (m && !m.broken && (D6.dist(w.u, w.v, m.u, m.v) < 0.36 || G.st > 6)) {
            m.broken = true; Bt.stamp(m.u, m.v, m.r / P.surf(G.level).rx + 0.05, FLOUR, 1, 0.4, 0, 1);
            const p = uvToW(m.u, m.v); dust(p[0], p[1] - 20, 4, 0.8); Au.poof();
          }
        }
        if (G.yolk && G.yolk.broken) { G.yolk.alpha -= dt * 4; G.yolk.size += dt * 0.6; if (G.yolk.alpha <= 0) G.yolk = null; }
        if (G.mound && G.mound.broken) { G.mound.alpha -= dt * 3; G.mound.h *= 0.9; if (G.mound.alpha <= 0) G.mound = null; }
        Bt.step(dt, { u: w.u, v: w.v, du: on ? w.du : 0, dv: on ? w.dv : 0, on });
        // 音：シャカシャカ
        Au.setLoop('whisk', on ? Math.min(0.09, sp * 0.03) : 0, { ft: 'highpass', f: 2800, q: 0.7 });
        if (on && sp > 1.2 && Math.random() < dt * 3 * Math.min(1, sp / 3)) Au.bloop((A.x - V.camX - V.viewW / 2) / 600);
        if (Bt.prog >= 1) { w.st = 'lift'; w.t = 0; Au.setLoop('whisk', 0, { ft: 'highpass', f: 2800 }); Au.sparkle(); sparkle(A.x, A.y - 10, 7, 160); }
      } else if (w.st === 'lift') {
        Bt.step(dt, null);
        w.lift = D6.easeInOut(Math.min(1, w.t / 1.2));
        // しずく（生地がたれる）
        if (w.t < 2.4 && Math.random() < dt * 9) {
          const s = surf(); const p = uvToW(w.u, w.v, s);
          const tip = [p[0] + mr(-30, 30), p[1] - 130 * w.lift + mr(-6, 10)];
          part({ k: 'drip', x: tip[0], y: tip[1], vx: 0, vy: mr(0, 30), r: mr(2.5, 4.5), col: '#f6dc96', land: p[1] + mr(-8, 8), life: 0, max: 3, ring: true, on: 'bowl' });
        }
        if (w.t > 2.6) { w.st = 'out'; w.t = 0; Au.swish(); }
      } else if (w.st === 'out') {
        w.in = 1 - D6.easeIn(Math.min(1, w.t / 0.8));
        if (w.t > 1.0) { G.whisk = null; go('transfer'); }
      }
    },
    down(p) { STG.mix.drag(p); },
    drag(p) {
      const w = G.whisk; if (!w) return;
      const s = surf();
      let u = (p[0] - s.x) / s.rx, v = (p[1] - s.y) / s.ry;
      const l = Math.hypot(u, v);
      if (l > 0.82) { u *= 0.82 / l; v *= 0.82 / l; }
      w.tu = u; w.tv = v;
    },
  };

  // フライパンへ
  STG.transfer = {
    enter() {
      camTo((A.x + B.x) / 2 + 130, 2.4);
      G.butter = { x: B.x + 30, y: B.y - 260, vy: 0, melt: 0, landed: false, siz: [] };
      G.cake = { x: B.x, floorY: B.y + 26, rx: 226, ry: 80, h: 3, dome: 0, bake: 0, gloss: 1, removed: new Set(), cuts: [], pin: [], bub: [], ribbons: [], f: 0 };
      G.pourPts = [];
      for (const l of G.litter) if (l.k === 'dripdot' && l.on === 'bowl') l.t = 99;
    },
    update(dt) {
      const t = G.st, b = G.bowl, bu = G.butter;
      Bt.step(dt, null);
      // バター（落ちて、とける）
      if (t > 0.6 && !bu.landed) {
        bu.vy += 900 * dt; bu.y += bu.vy * dt;
        if (bu.y >= B.y + 22) { bu.y = B.y + 22; bu.landed = true; Au.plop(0, 0.1); Au.sizzleBurst(); }
      }
      if (bu.landed && bu.melt < 1) {
        bu.melt = Math.min(1, bu.melt + dt / 2.4);
        if (Math.random() < dt * 30) bu.siz.push({ x: mr(-0.9, 0.9), y: mr(-0.9, 0.9), r: mr(1.5, 4), t: 0 });
        Au.setLoop('sizzle', 0.05 * (1 - bu.melt * 0.5), { ft: 'highpass', f: 4200, q: 0.5 });
      }
      for (const s of bu.siz) s.t += dt;
      bu.siz = bu.siz.filter((s) => s.t < 0.5);
      // ボウルを持ちあげる
      if (t > 2.2) b.mitt = Math.min(1, (t - 2.2) / 0.6);
      if (t > 2.8) b.lift = D6.easeInOut(Math.min(1, (t - 2.8) / 1.4));
      if (t > 4.2) b.ang = 0.62 * D6.easeInOut(Math.min(1, (t - 4.2) / 0.6));
      // 流しこむ
      const pourT = t - 4.7;
      if (pourT > 0 && pourT < 3.6) {
        const sc = 1 - 0.15 * b.lift;
        const cx = A.x + LIFTX * b.lift, cy = A.y - 215 * D6.easeOut(b.lift);
        const lx = (P.BOWL.rx - 4) * sc, ly = 4 * sc;
        const x0 = cx + lx * Math.cos(b.ang) - ly * Math.sin(b.ang), y0 = cy + lx * Math.sin(b.ang) + ly * Math.cos(b.ang);
        const cake = G.cake;
        const land = [B.x - 50 + Math.sin(G.T * 2.2) * 40, B.y + 20 + Math.cos(G.T * 1.7) * 10];
        const thick = 14 * Math.min(1, pourT / 0.4) * Math.min(1, (3.6 - pourT) / 0.5);
        G.stream = { x0, y0, x1: land[0], y1: land[1] - cake.h, w: thick, col: '#f6dc94', thickTop: 1 };
        cake.f = Math.min(1, cake.f + dt / 3.0);
        cake.h = 3 + 11 * cake.f;
        cake.x = D6.lerp(land[0], B.x, D6.easeOut(cake.f)); cake.floorY = D6.lerp(land[1] + 10, B.y + 26, D6.easeOut(cake.f));
        cake.rx = 226 * Math.pow(cake.f, 0.55); cake.ry = 80 * Math.pow(cake.f, 0.55);
        G.bowlFill = Math.max(0, 1 - pourT / 3.4);
        G.film = Math.min(1, pourT / 2);
        // 帯のもよう（あとで沈む）
        if (Math.random() < dt * 14) {
          const u = (land[0] - B.x) / 226, v = (land[1] - B.y - 20) / 80;
          if (!G.curRibbon || G.curRibbon.pts.length > 14) { G.curRibbon = { pts: [], a: 1 }; cake.ribbons.push(G.curRibbon); }
          G.curRibbon.pts.push([u + mr(-0.06, 0.06), v + mr(-0.06, 0.06)]);
        }
        Au.setLoop('pour', 0.06, { pink: true, ft: 'lowpass', f: 500, q: 0.7 });
        if (Math.random() < dt * 4) Au.bloop(0.2);
      } else if (pourT >= 3.6 && G.stream) {
        G.stream = null; Au.setLoop('pour', 0, {});
        // 口からしずく
        for (let i = 0; i < 3; i++) later(0.3 + i * 0.42, () => {
          if (G.stage !== 'transfer' && G.stage !== 'bake') return;
          const sc = 1 - 0.15 * b.lift; const cx = A.x + LIFTX * b.lift, cy = A.y - 215 * D6.easeOut(b.lift);
          const x0 = cx + (P.BOWL.rx - 4) * sc * Math.cos(b.ang), y0 = cy + (P.BOWL.rx - 4) * sc * Math.sin(b.ang);
          part({ k: 'drip', x: x0, y: y0 + 4, vx: 0, vy: 0, r: 4, col: '#f6dc96', land: B.y + 10, life: 0, max: 3, ring: true, on: 'pan' });
        });
      }
      if (t > 8.6) b.ang = 0.62 * (1 - D6.easeInOut(Math.min(1, (t - 8.6) / 0.6)));
      if (t > 9.3) { b.lift = 1 - D6.easeInOut(Math.min(1, (t - 9.3) / 1.4)); b.mitt = 1 - Math.min(1, (t - 10.0) / 0.6); }
      if (t > 9.6 && G.cam.to !== B.x) camTo(B.x, 2.2);
      if (t > 11.0) { b.lift = 0; b.ang = 0; b.mitt = 0; G.butter = null; Au.setLoop('sizzle', 0.02, { ft: 'highpass', f: 4200 }); go('bake'); }
    },
  };

  // 焼く
  const ARRIVE = [0.1, 0.22, 0.36, 0.5, 0.63, 0.76];
  STG.bake = {
    enter() { G.heat = 0.9; G.nextAnimal = 0; },
    update(dt) {
      const ck = G.cake;
      const speed = (1 / 52) * (1 + G.flare * 1.6);
      ck.bake = Math.min(1, ck.bake + speed * dt);
      const b = ck.bake;
      ck.h = 14 + 78 * D6.ss(0.08, 0.72, b);
      ck.dome = 26 * D6.ss(0.2, 0.8, b);
      ck.gloss = 1 - D6.ss(0, 0.3, b);
      for (const r of ck.ribbons) r.a = Math.max(0, r.a - dt / 10);
      // 泡（はじけて穴が残る）
      if (b < 0.6 && Math.random() < dt * 7) {
        const a = mr(TAU), d = Math.sqrt(Math.random()) * 0.85;
        ck.bub.push({ u: Math.cos(a) * d, v: Math.sin(a) * d, r: mr(2, 5.5), life: 0, max: mr(0.8, 2) });
      }
      for (const bb of ck.bub) {
        bb.life += dt;
        if (bb.life >= bb.max) { if (ck.pin.length < 90) ck.pin.push({ u: bb.u, v: bb.v, r: bb.r * 0.55 }); if (Math.random() < 0.25) Au.bloop((B.x - V.camX - V.viewW / 2) / 600); }
      }
      ck.bub = ck.bub.filter((bb) => bb.life < bb.max);
      // 湯気
      const rate = 3 + 14 * D6.ss(0.05, 0.6, b);
      if (Math.random() < dt * rate) {
        const a = mr(TAU), d = Math.sqrt(Math.random()) * 0.8;
        const p = C.topPoint(ck, Math.cos(a) * d, Math.sin(a) * d);
        steam(p[0], p[1] - 6, 1 + b * 0.6);
      }
      if (Math.random() < dt * 2) part({ k: 'ember', x: B.x + mr(-60, 60), y: B.y + 120, vy: mr(-40, -25), ph: mr(7), life: 0, max: mr(0.8, 1.5) });
      // 動物を呼ぶ
      if (G.nextAnimal < 6 && b >= ARRIVE[G.nextAnimal]) {
        const prev = G.animals[G.nextAnimal - 1];
        if (!prev || prev.state === 'walk' || prev.state === 'sit') { sendAnimal(G.nextAnimal); G.nextAnimal++; }
      }
      G.heat = D6.damp(G.heat, 0.9, 1, dt);
      Au.setLoop('sizzle', 0.012 + 0.015 * (1 - b), { ft: 'highpass', f: 4200 });
      if (b >= 1 && G.animals.every((a) => a.state === 'sit')) go('reveal');
    },
    down(p) {
      for (const a of G.animals) if (a.hit(p[0], p[1])) { a.poke(); return; }
      // 火をあおぐ → ぼっと燃える・湯気がふわっと
      G.flare = Math.min(1.4, G.flare + 0.6); Au.flare();
      for (let i = 0; i < 5; i++) { const pp = C.topPoint(G.cake, mr(-0.6, 0.6), mr(-0.6, 0.6)); steam(pp[0], pp[1], 1.4); }
    },
    drag(p, dp) {
      if (Math.hypot(dp[0], dp[1]) > 2 && Math.random() < 0.5) part({ k: 'waft', x: p[0], y: p[1], vx: dp[0] * 8, vy: dp[1] * 8 - 10, r: mr(14, 24), life: 0, max: 1.4, a: 0.45 });
    },
  };

  STG.reveal = {
    enter() {
      G.cake.domeV = 60;
      Au.tada();
      const ck = G.cake;
      for (let i = 0; i < 10; i++) { const p = C.topPoint(ck, mr(-0.7, 0.7), mr(-0.6, 0.6)); sparkle(p[0], p[1], 1, 6); }
      G.animals.forEach((a, i) => later(0.3 + i * 0.16, () => { a.poke(); }));
      G.heat = 0.4;
    },
    update(dt) {
      const ck = G.cake;
      // ぽわん
      ck.domeV = (ck.domeV || 0) - (ck.dome - 26) * 60 * dt - ck.domeV * 5 * dt;
      ck.dome += ck.domeV * dt;
      if (Math.random() < dt * 9) { const p = C.topPoint(ck, mr(-0.6, 0.6), mr(-0.6, 0.6)); steam(p[0], p[1], 1.3); }
      G.heat = D6.damp(G.heat, 0.3, 1, dt);
      if (G.st > 3.5) go('share');
    },
  };

  // 分ける
  STG.share = {
    enter() { G.cutStarted = false; G.serveQ = null; G.lastServe = 0; },
    update(dt) {
      const ck = G.cake;
      ck.dome = D6.damp(ck.dome, 26, 3, dt);
      if (Math.random() < dt * 4) { const p = C.topPoint(ck, mr(-0.6, 0.6), mr(-0.6, 0.6)); steam(p[0], p[1], 1); }
      G.heat = D6.damp(G.heat, 0.25, 1, dt);
      if (!G.cutStarted && G.st > 2.8 && G.idle > 2.5) startCut();
      if (G.cutStarted) {
        let all = true;
        for (const c of ck.cuts) { if (c.p < 1) { c.p += dt * 5; all = false; if (c.p >= 1) Au.cut(); } }
        G.cutsDone = all && G.cutTimer <= 0;
        G.cutTimer -= dt;
        if (G.cutTimer > 0 && ck.cuts.length < 8 && G.cutTimer < 1.5 - ck.cuts.length * 0.16) ck.cuts.push({ a: C.secA(ck.cuts.length), p: 0 });
        if (G.cutsDone && !G.serveQ) {
          G.serveQ = [0, 1, 2, 3, 4, 5].map((i) => ({ kind: 'animal', a: G.animals[i], plate: SEATS[i].plate }));
          G.serveQ.splice(3, 0, { kind: 'bird', plate: BIRD_SEAT.plate });
          G.lastServe = 1.2;
        }
        if (G.serveQ) {
          G.lastServe += dt;
          if (G.serveQ.length && G.lastServe > 2.4 && G.idle > 1.6) serveNext();
          if (!G.serveQ.length && !G.myServed && G.lastServe > 2.6) { G.myServed = true; serveTo({ kind: 'me', plate: [B.x, 776] }); }
        }
      }
    },
    down(p) {
      if (!G.cutStarted) { startCut(); return; }
      if (G.serveQ && G.serveQ.length && G.lastServe > 0.9) {
        // さわった動物から先に
        let pick = 0;
        for (let i = 0; i < G.serveQ.length; i++) { const r = G.serveQ[i]; if (r.a && r.a.hit(p[0], p[1])) { pick = i; break; } }
        serveNext(pick);
        return;
      }
      for (const a of G.animals) if (a.hit(p[0], p[1])) { a.poke(); return; }
    },
  };
  function startCut() {
    G.cutStarted = true; G.cutTimer = 1.5; G.myServed = false;
    G.cake.cuts = [];
  }
  function serveNext(pick = 0) {
    const r = G.serveQ.splice(pick, 1)[0];
    if (r.kind === 'bird') {
      const bd = G.bird;
      if (bd.state === 'away' || Math.abs(bd.x - BIRD_SEAT.x) > 5) { bd.x = V.camX + V.viewW * 0.3; bd.y = 120; bd.flyTo(BIRD_SEAT.x, BIRD_SEAT.y, () => { bd.flip = 1; }); }
    }
    serveTo(r);
    G.lastServe = 0;
  }

  // 自分のひと切れ
  STG.mine = {
    enter() { G.mineBites = 0; G.autoBite = 0; },
    update(dt) {
      // さわらなくても、すこし待つと ぱくっ
      const sl = G.mine;
      if (sl && sl.state === 'plate' && G.idle > 4.5) {
        G.autoBite += dt;
        if (G.autoBite > 1.5) { G.autoBite = 0; biteMine(); }
      }
      if (G.st > 20 && G.idle > 10 && !G.finaleStarted) { G.finaleStarted = true; go('finale'); }
    },
    down() { biteMine(); },
  };
  function biteMine() {
    const sl = G.mine;
    if (!sl || sl.state !== 'plate' || sl.bites >= sl.nb) return;
    const at = C.bite(sl.spr, sl.bites, sl.nb);
    sl.bites++;
    Au.munch(0);
    for (let i = 0; i < 9; i++) crumb(sl.x + at[0] + mr(-30, 30), sl.y + at[1], sl.y + mr(-10, 14));
    G.animals.forEach((a) => { if (a.state === 'sit') a.joy = 1.2; });
    if (sl.bites >= sl.nb) {
      sl.state = 'gone';
      later(0.25, () => { Au.happy(2, 0); });
      if (!G.finaleStarted) { G.finaleStarted = true; later(0.9, () => go('finale')); }
    }
  }

  // おしまい → 次のたまご
  STG.finale = {
    enter() {
      const len = Au.melody();
      G.animals.forEach((a, i) => later(0.4 + i * 0.26, () => { a.poke(); a.joy = 3; }));
      later((len || 4) - 0.3, () => G.animals.forEach((a) => { a.poke(); }));
      G.leaveT = (len || 4) + 3.5;
    },
    update() {
      const t = G.st;
      if (t > G.leaveT && !G.leaving) {
        G.leaving = true;
        G.animals.forEach((a, i) => later(i * 0.7, () => {
          const bush = BUSHES[a.seat.bush];
          a.state = 'walk';
          a.walkTo(bush.x, bush.y - 2, () => { a.state = 'gone'; a.fade = 1; bush.shake = 1; Au.rustle((bush.x - V.camX - V.viewW / 2) / 600); });
          a.state = 'walk';
        }));
        later(2, () => { const bd = G.bird; bd.flyTo(V.camX + V.viewW + 60, 100, () => { bd.state = 'away'; }); });
      }
      if (G.leaving && t > G.leaveT + 6.5 && !G.backing) {
        G.backing = true;
        // 新しいたまご
        G.shells = [];
        G.litter = G.litter.filter((l) => l.k === 'crumb');
        resetRound();
        camTo(A.x, 3);
      }
      if (G.backing && t > G.leaveT + 10) {
        G.leaving = false; G.backing = false; G.finaleStarted = false;
        G.round++;
        for (const a of G.animals) { a.state = 'wait'; a.alpha = 1; a.happy = 0; }
        go('egg');
      }
    },
    down(p) {
      if (G.mine && G.mine.state === 'plate') { biteMine(); return; }
      for (const a of G.animals) if (a.hit(p[0], p[1])) { a.poke(); return; }
    },
  };

  // ---------- 入力 ----------
  G.pointer = { down: false, x: 0, y: 0, id: null };
  function toWorld(e) { return [e.clientX / V.s + V.camX, e.clientY / V.s - V.offY]; }
  cvs.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    Au.init();
    if (G.pointer.down && G.pointer.id !== e.pointerId) return;
    G.pointer.down = true; G.pointer.id = e.pointerId;
    const p = toWorld(e); G.pointer.x = p[0]; G.pointer.y = p[1];
    G.idle = 0;
    const h = STG[G.stage];
    if (h && h.down) h.down(p);
  });
  cvs.addEventListener('pointermove', (e) => {
    if (!G.pointer.down || e.pointerId !== G.pointer.id) return;
    const p = toWorld(e);
    const dp = [p[0] - G.pointer.x, p[1] - G.pointer.y];
    G.pointer.x = p[0]; G.pointer.y = p[1];
    G.idle = 0;
    const h = STG[G.stage];
    if (h && h.drag) h.drag(p, dp);
  });
  const up = (e) => { if (e.pointerId !== G.pointer.id) return; G.pointer.down = false; G.pointer.id = null; };
  cvs.addEventListener('pointerup', up);
  cvs.addEventListener('pointercancel', up);
  document.addEventListener('touchstart', (e) => { Au.init(); if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  // ---------- 描画 ----------
  function drawStream(g, s) {
    if (!s || s.w < 0.5) return;
    const mx = (s.x0 + s.x1) / 2 + (s.x1 - s.x0) * 0.2, my = s.y0 + (s.y1 - s.y0) * 0.25;
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = s.col; g.lineWidth = s.w;
    g.beginPath(); g.moveTo(s.x0, s.y0); g.quadraticCurveTo(mx, my, s.x1, s.y1); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = Math.max(1, s.w * 0.22);
    g.beginPath(); g.moveTo(s.x0 - s.w * 0.2, s.y0); g.quadraticCurveTo(mx - s.w * 0.25, my, s.x1 - s.w * 0.25, s.y1 - 4); g.stroke();
    g.strokeStyle = 'rgba(160,120,50,0.18)'; g.lineWidth = Math.max(1, s.w * 0.2);
    g.beginPath(); g.moveTo(s.x0 + s.w * 0.3, s.y0); g.quadraticCurveTo(mx + s.w * 0.3, my, s.x1 + s.w * 0.3, s.y1 - 2); g.stroke();
    // 落ちたところのもりあがり
    g.fillStyle = s.col;
    g.beginPath(); g.ellipse(s.x1, s.y1, s.w * 1.3, s.w * 0.45, 0, 0, TAU); g.fill();
    g.restore();
  }
  function hintRing(g, x, y, rx, ry) {
    const ph = (G.T % 2.2) / 2.2;
    g.save();
    g.strokeStyle = 'rgba(255,255,255,' + (0.55 * (1 - ph)).toFixed(3) + ')';
    g.lineWidth = 5 * (1 - ph) + 1;
    g.beginPath(); g.ellipse(x, y, rx * (0.9 + ph * 0.35), ry * (0.9 + ph * 0.35), 0, 0, TAU); g.stroke();
    g.restore();
  }
  function drawHints(g) {
    if (G.idle < 2.2) return;
    const st = G.stage;
    if (st === 'egg' && G.bird.state !== 'perch') hintRing(g, G.egg.x, G.egg.y - 10, ER.rx * 1.1, ER.ry * 1.05);
    else if (st === 'flour' && G.sack && G.sack.st === 'wait') hintRing(g, G.sack.x, G.sack.y, 110, 135);
    else if (st === 'milk' && G.bottle && G.bottle.st === 'wait') hintRing(g, G.bottle.x, G.bottle.y, 80, 150);
    else if (st === 'share' && !G.cutStarted && G.st > 1.5) hintRing(g, G.cake.x, C.topY(G.cake), G.cake.rx * 0.95, G.cake.ry * 1.1);
    else if (st === 'mine' && G.mine && G.mine.state === 'plate') hintRing(g, G.mine.x, G.mine.y - 60, 140, 90);
    else if (st === 'mix' && G.whisk && G.whisk.st === 'stir') {
      // 指のあと（くるくる）
      const s = surf();
      for (let i = 0; i < 10; i++) {
        const a = G.T * 3.2 - i * 0.12 + Math.PI * 0.5;
        g.globalAlpha = 0.5 * (1 - i / 10);
        g.fillStyle = '#fff';
        g.beginPath(); g.arc(s.x + Math.cos(a) * s.rx * 0.5, s.y + Math.sin(a) * s.ry * 0.5 - 40, 9 - i * 0.6, 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
    }
  }

  function render() {
    const g = ctx;
    const k = V.s * V.dpr;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#a8d2f2'; g.fillRect(0, 0, V.pw, V.ph);
    if (V.offY > 0) { g.fillStyle = '#86b347'; g.fillRect(0, (834 + V.offY) * k, V.pw, V.ph); }
    S.far.draw(g, V, V.camX);
    S.near.draw(g, V, V.camX);
    g.setTransform(k, 0, 0, k, -V.camX * k, V.offY * k);
    S.drawGroundFx(g, V, G.T);
    drawLitter(g);
    // 奥行き順に並べる
    const L = [];
    L.push({ y: A.y + 170, f: () => drawBowlGroup(g) });
    if (G.splitShells) for (const s of G.splitShells) L.push({ y: s.land ? s.y + 30 : A.y + 171, f: () => drawShell(g, s) });
    for (const s of G.shells) L.push({ y: s.y + 30, f: () => drawShell(g, s) });
    L.push({ y: B.y + 125, f: () => drawHearth(g) });
    for (const b of BUSHES) L.push({ y: b.y, f: () => drawBush(g, b) });
    for (const a of G.animals) if (a.state !== 'wait' && a.state !== 'gone') L.push({ y: a.state === 'peek' ? a.y - 1 : a.y, f: () => a.draw(g, G.T) });
    for (const sl of G.slices) L.push({ y: sl.state === 'fly' ? 2000 : sl.to[1] + 2, f: () => drawSlice(g, sl) });
    if (G.bird.state !== 'away') {
      const by = G.bird.state === 'fly' ? 1900 : (G.stage === 'egg' && G.birdPlan === 1 && Math.abs(G.bird.x - G.egg.x) < 40 ? A.y + 172 : G.bird.y);
      L.push({ y: by, f: () => G.bird.draw(g) });
    }
    L.sort((a, b) => a.y - b.y);
    for (const it of L) it.f();
    // 袋・びん・あわだて器・流れ
    if (G.sack && G.sack.st !== 'gone') { g.save(); g.translate(G.sack.x, G.sack.y); g.rotate(G.sack.ang); D6.drawSprite(g, P.sack, 0, 0); g.restore(); }
    if (G.bottle && G.bottle.st !== 'gone') P.drawBottle(g, G.bottle.x, G.bottle.y, G.bottle.ang, G.bottle.fill);
    drawStream(g, G.stream);
    if (G.whisk) {
      const w = G.whisk, s = surf();
      const p = uvToW(w.u, w.v, s);
      const off = (1 - w.in) * 420;
      const lift = (w.lift || 0) * 130;
      P.drawWhisk(g, p[0] + off * 0.6, p[1] - lift + off, A.x + 560 + off * 0.6, 1100 + off, G.T, s, w.wet);
    }
    drawParts(g);
    drawAroma(g);
    S.drawAir(g, V, G.T);
    drawHints(g);
    // 光と手前
    S.drawRays(g, V, G.T);
    g.setTransform(1, 0, 0, 1, 0, 0);
    S.canopy.draw(g, V, V.camX);
    g.setTransform(k, 0, 0, k, -V.camX * k, V.offY * k);
    S.drawFg(g, V, G.T);
  }

  // ---------- ループ ----------
  let last = 0;
  const PERF = { n: 0, sum: 0, max: 0, list: [] };
  function frame(ts) {
    const now = ts / 1000;
    let dt = last ? now - last : 1 / 60;
    last = now;
    dt = Math.min(dt, 1 / 20);
    const t0 = performance.now();
    step(dt);
    render();
    if (DEBUG) { const pf = PERF; const ms = performance.now() - t0; pf.n++; pf.sum += ms; pf.max = Math.max(pf.max, ms); pf.list.push(ms); if (pf.list.length > 600) pf.list.shift(); }
    requestAnimationFrame(frame);
  }
  function step(dt) {
    G.T += dt; G.st += dt; G.idle += dt;
    camUpdate(dt);
    updTimers(dt);
    const h = STG[G.stage];
    if (h && h.update) h.update(dt);
    // たまごのゆれ
    if (G.egg) D6.spring(G.egg.wob, 0, 90, 5, dt);
    for (const c of (G.egg ? G.egg.cracks : [])) c.grow = Math.min(1, c.grow + dt * 5);
    for (const l of G.litter) if (l.k === 'dripdot') l.t = (l.t || 0) + dt;
    G.flare = Math.max(0, G.flare - dt * 0.35);
    for (const b of BUSHES) b.shake = Math.max(0, b.shake - dt * 1.5);
    const look = G.cake ? { lookX: G.cake.x, lookY: C.topY(G.cake) } : null;
    for (const a of G.animals) {
      a.update(dt, G.T, look);
      if (a.state === 'gone') a.alpha = 0;
    }
    G.bird.update(dt);
    updSlices(dt);
    updAroma(dt);
    updParts(dt);
    S.update(dt, G.T, V);
    // 放置でも動く：火の粉と湯気（かまど）
    if (G.stage !== 'bake' && Math.random() < dt * 1.5) part({ k: 'ember', x: B.x + mr(-50, 50), y: B.y + 120, vy: mr(-40, -25), ph: mr(7), life: 0, max: mr(0.8, 1.4) });
  }

  // ---------- 開始 ----------
  resize();
  resetRound();
  G.shells = [];
  camTo(A.x, 0.01);
  go('egg');
  if (DEBUG) {
    window.__d06 = {
      G, go, STG, PERF, skip(n) { for (let i = 0; i < n * 60; i++) step(1 / 60); },
      tap(x, y) { const h = STG[G.stage]; G.idle = 0; if (h && h.down) h.down([x, y]); },
      drag(x, y, dx, dy) { const h = STG[G.stage]; G.idle = 0; if (h && h.drag) h.drag([x, y], [dx, dy]); },
    };
  }
  requestAnimationFrame(frame);
})();
