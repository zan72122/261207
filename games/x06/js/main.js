'use strict';
/* ---------- 進行・入力・描画ループ ---------- */
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

const G = {
  W: 0, H: 0, px: 1, t: 0, phase: 'play', idle: 0, lastAuto: -99, lastRing: -99, steps: 0,
  roomC: 0, warm: 0, finaleT: -1, fx: [], flash: 0, nextNote: 0, hintPhase: 0, potCTarget: 0, boxCTarget: 0.32,
  onBallHit(lifted) {
    this.steps++;
    Snd.step(this.steps - 1);
    this.potCTarget = Math.min(0.42, this.steps * 0.08);
    if (lifted) Snd.whoosh(0.05, 1.4);
  },
  startFinale() {
    if (this.phase === 'finale' || this.phase === 'after') return;
    this.phase = 'finale';
    this.finaleT = 0;
    this.flash = 1;
    Snd.bloom();
    Pot.openTarget = 1; Pot.sway = 1;
    const c = Pot.centerTarget(this.t);
    Flutter.spawn(7, c);
    // 残りの白が、花から外へ一気に吹き飛ぶ
    const fp = Pot.headScreen();
    const Rmax = Math.hypot(this.W, this.H) * 1.9;
    const delayFor = (x, y, z) => {
      const q = proj(x, y, z);
      const d = Math.hypot(q.x - fp.x, q.y - fp.y);
      return 1.5 * Math.pow(clamp(d / (0.72 * Rmax), 0, 1), 1 / 1.2);
    };
    for (let i = 0; i < 520; i++) {
      const x = R(TABLE.x0, TABLE.x1), z = R(TABLE.z0, TABLE.z1);
      if (Scene.revealAt(x, z) > 0.8 && Math.random() < 0.8) continue;
      const dx = x - c.x, dz = z - c.z, dl = Math.hypot(dx, dz) || 1;
      const sp = R(40, 120);
      const p = Math.random() < 0.7 ? Parts.spawnConf(x, 0.3, z, dx / dl * sp, R(50, 140), dz / dl * sp)
        : Parts.spawnFluff(x, 0.5, z, dx / dl * sp, R(30, 80), dz / dl * sp, 0.8);
      if (p) { p.age = -delayFor(x, 0, z); p.life += 0.5; }
    }
    for (let i = 0; i < 90; i++) {
      const x = R(-160, 160), y = R(-20, 170), z = R(250, WALL_Z - 15);
      const p = Parts.spawnFluff(x, y, z, R(-40, 40), R(20, 60), R(-60, -10), 0.5);
      if (p) { p.age = -delayFor(x, y, z); p.s *= 2.2; }
    }
  },
  pump(k, auto) {
    Box.hit(k);
    Snd.pon(auto ? 0.6 : 1);
    if (this.t - this.lastRing > 0.2) {
      this.lastRing = this.t;
      Rings.fire(k);
      Snd.whoosh(0.04, auto ? 0.7 : 1);
    }
    if (this.boxCTarget < 0.8) this.boxCTarget = 0.8;
  }
};

/* ---------- 画面の大きさ ---------- */
let resizeTimer = 0;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  let W = Math.round(w * dpr), H = Math.round(h * dpr);
  const maxPx = 2.8e6;
  if (W * H > maxPx) { const k = Math.sqrt(maxPx / (W * H)); W = Math.round(W * k); H = Math.round(H * k); }
  canvas.width = W; canvas.height = H;
  G.W = W; G.H = H; G.px = W / w;
  fitCamera(W, H);
  Scene.build(W, H);
}
window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 160); });

/* ---------- 入力（タップとドラッグ） ---------- */
let pointerDown = null;
function toCanvas(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * G.W / r.width, y: (e.clientY - r.top) * G.H / r.height }; }
function fingerPoint(p) {
  let w = unproj(p.x, p.y, 18);
  if (!w || w.z > 330) w = unproj(p.x, p.y, -20) || { x: 0, y: 18, z: 200 };
  w.x = clamp(w.x, -140, 140); w.z = clamp(w.z, 15, 330); w.y = clamp(w.y, 6, 120);
  return w;
}
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  Snd.init();
  const p = toCanvas(e);
  pointerDown = { id: e.pointerId, x: p.x, y: p.y, moved: 0 };
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* なし */ }
  G.idle = 0;
  G.fx.push({ x: p.x, y: p.y, t: 0 });
  G.pump(1, false);
  if (G.phase === 'finale' || G.phase === 'after') Flutter.scare(p.x, p.y);
});
canvas.addEventListener('pointermove', (e) => {
  if (!pointerDown || e.pointerId !== pointerDown.id) return;
  const p = toCanvas(e);
  pointerDown.moved += Math.hypot(p.x - pointerDown.x, p.y - pointerDown.y);
  pointerDown.x = p.x; pointerDown.y = p.y;
  G.idle = 0;
  // 花が開いたあとは、指のまわりに蝶が集まってくる
  if (G.phase === 'after' && pointerDown.moved > 12 * G.px) Flutter.finger = fingerPoint(p);
});
const endPointer = (e) => { if (pointerDown && e.pointerId === pointerDown.id) { pointerDown = null; Flutter.finger = null; } };
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());

/* ---------- 更新 ---------- */
function update(dt) {
  G.t += dt;
  const t = G.t;
  Ring_dt = dt;
  G.idle += dt;
  if (G.phase === 'play') {
    // しばらく何もしないと、箱がぴょんと跳ねて「叩いてね」と知らせる
    if (G.idle > 3.5) {
      G.hintPhase += dt;
      if (G.hintPhase > 2.4) { G.hintPhase = 0; Box.hv += 22; }
    } else G.hintPhase = 0;
    // それでも動きがなければ、箱が自分で小さくポン
    if (G.idle > 6.5 && t - G.lastAuto > 7) {
      G.lastAuto = t;
      G.pump(0.9, true);
    }
  }
  if (G.phase === 'finale') {
    G.finaleT += dt;
    const ft = G.finaleT;
    const Rmax = Math.hypot(G.W, G.H) * 1.9;
    if (!Scene.coverGone) Scene.eraseCircle(Rmax * Math.pow(clamp(ft / 1.5, 0, 1.2), 1.2));
    if (ft > 0.8) Vase.openTarget = 1;
    if (ft > 4) { G.phase = 'after'; G.nextNote = t + 1.5; }
  }
  if (G.phase === 'finale' || G.phase === 'after') {
    const ft = G.finaleT;
    G.roomC = smooth(ft / 1.6);
    Pot.c = lerp(Pot.c, 1, Math.min(1, dt * 2.5));
    Vase.c = lerp(Vase.c, 1, Math.min(1, dt * 2));
    G.boxCTarget = 1;
    G.warm = smooth(ft / 3);
    if (G.phase === 'after') G.finaleT += dt;
  } else {
    Pot.c = lerp(Pot.c, G.potCTarget, Math.min(1, dt * 1.5));
    if (Scene.revDirty) { Scene.revDirty = false; Vase.revC = Math.min(0.85, Scene.revealAt(Vase.x, Vase.z) * 0.95); }
    Vase.c = lerp(Vase.c, Vase.revC || 0, Math.min(1, dt * 2));
  }
  if (G.phase === 'after' && t > G.nextNote) { Snd.musicBox(); G.nextNote = t + R(1.8, 4.2); }
  Box.c = lerp(Box.c, G.boxCTarget, Math.min(1, dt * 2));
  G.flash = Math.max(0, G.flash - dt * 0.9);

  Box.update(dt);
  Ball.update(dt, t);
  Rings.update(dt);
  Parts.update(dt);
  Pot.update(dt);
  Vase.update(dt);
  Flutter.update(dt, t);
  for (const f of G.fx) f.t += dt;
  G.fx = G.fx.filter((f) => f.t < 0.7);
}

/* ---------- 描画 ---------- */
function render() {
  const g = ctx, t = G.t;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  g.drawImage(Scene.color, 0, 0);
  if (!Scene.coverGone) g.drawImage(Scene.cover, 0, 0);
  Curtains.draw(g, t, G.roomC);

  // 奥にあるものから順に
  const items = [];
  items.push({ d: depthOf(Pot.x, 12, Pot.z), f: () => Pot.draw(g, t) });
  items.push({ d: depthOf(Vase.x, 6, Vase.z), f: () => Vase.draw(g, t) });
  items.push({ d: depthOf(Ball.x, Ball.y + Ball.r, Ball.z), f: () => Ball.draw(g, t) });
  items.push({ d: depthOf(Box.x, Box.h * 0.5, Box.z0 + Box.d * 0.5), f: () => Box.draw(g, t) });
  for (const r of Rings.list) items.push({ d: depthOf(r.x, r.y, r.z), f: () => Rings.draw(g, r, t) });
  for (const p of Parts.list) items.push({ d: depthOf(p.x, p.y, p.z), f: () => Parts.draw(g, p) });
  for (const b of Flutter.list) items.push({ d: depthOf(b.x, b.y, b.z) - 0.5, f: () => Flutter.draw(g, b, t) });
  items.sort((a, b) => b.d - a.d);
  for (const it of items) it.f();

  Light.draw(g, t, G.warm);

  // 叩いてね、の合図（箱の上に広がる輪）
  if (G.phase === 'play' && G.idle > 3.5) {
    const k = G.hintPhase / 2.4;
    for (let i = 0; i < 2; i++) {
      const kk = (k + i * 0.5) % 1;
      const e = groundEllipse(Box.x, Box.z0 + Box.d * 0.5, 3 + kk * 10, Box.h + Box.hop);
      g.strokeStyle = `rgba(255,255,255,${0.75 * (1 - kk)})`;
      g.lineWidth = Math.max(2, 5 * G.px * (1 - kk));
      g.beginPath(); g.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, TAU); g.stroke();
    }
  }
  // 触れたところに小さな輪
  for (const f of G.fx) {
    const k = f.t / 0.7;
    g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`;
    g.lineWidth = 3 * G.px * (1 - k) + 1;
    g.beginPath(); g.arc(f.x, f.y, (12 + k * 40) * G.px, 0, TAU); g.stroke();
  }
  // 花が開く瞬間の光
  if (G.flash > 0) {
    const fp = Pot.headScreen();
    const r = Math.max(G.W, G.H) * (0.25 + (1 - G.flash) * 0.9);
    const fg = g.createRadialGradient(fp.x, fp.y, 0, fp.x, fp.y, r);
    fg.addColorStop(0, `rgba(255,250,235,${0.85 * G.flash})`);
    fg.addColorStop(0.4, `rgba(255,245,225,${0.35 * G.flash})`);
    fg.addColorStop(1, 'rgba(255,245,225,0)');
    g.fillStyle = fg; g.fillRect(0, 0, G.W, G.H);
  }
}

/* ---------- はじまり ---------- */
let last = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
Ball.init();
Light.init();
resize();
requestAnimationFrame((n) => { last = n; requestAnimationFrame(frame); });

// 確認用（画面には何も出さない）
window.__x06 = { G, Ball, Pot, Scene, Flutter, step: (s) => { for (let i = 0; i < s * 60; i++) update(1 / 60); render(); } };
