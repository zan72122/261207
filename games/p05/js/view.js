// ---------- 描画とループ ----------
'use strict';

function resize() {
  const iw = window.innerWidth, ih = window.innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, dprCap);
  cv.width = Math.round(iw * DPR); cv.height = Math.round(ih * DPR);
  SC = Math.min(iw / W, ih / H); OX = (iw - W * SC) / 2; OY = (ih - H * SC) / 2; Q = SC * DPR;
  E.x0 = -OX / SC; E.x1 = (iw - OX) / SC; E.y0 = -OY / SC; E.y1 = (ih - OY) / SC;
  if (G.st) { G.sp = G.st.prep(Q); buildLayer(); }
  if (G.mode === 'ending') buildEndLayer();
}
function buildLayer() {
  G.layer = makeCanvas(cv.width, cv.height);
  const g = G.layer.getContext('2d');
  g.setTransform(Q, 0, 0, Q, OX * DPR, OY * DPR);
  G.st.bg(g, E);
  const P = G.P;
  P.canvas = makeCanvas(P.w * Q, P.h * Q);
  const pg = P.canvas.getContext('2d'); pg.scale(Q, Q); P.def.draw(pg);
  document.body.style.background = G.st.bgColor;
}
function buildEndLayer() {
  G.endLayer = makeCanvas(cv.width, cv.height);
  const g = G.endLayer.getContext('2d');
  g.setTransform(Q, 0, 0, Q, OX * DPR, OY * DPR);
  const R = rng(91);
  g.fillStyle = lin(g, 0, E.y0, 0, E.y1, [0, '#d4a06c', 1, '#9a6a3f']); g.fillRect(E.x0, E.y0, E.x1 - E.x0, E.y1 - E.y0);
  for (let y = E.y0; y < E.y1; y += 90) {
    g.fillStyle = 'rgba(70,35,10,0.25)'; g.fillRect(E.x0, y, E.x1 - E.x0, 2);
    for (let i = 0; i < 8; i++) {
      const x = E.x0 + R() * (E.x1 - E.x0), yy = y + 10 + R() * 70;
      g.strokeStyle = 'rgba(90,50,20,0.12)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + 80, yy - 8, x + 160, yy + 8, x + 260, yy); g.stroke();
    }
  }
  g.fillStyle = rad(g, 300, 150, 30, 900, [0, 'rgba(255,230,180,0.45)', 1, 'rgba(255,230,180,0)']); g.fillRect(E.x0, E.y0, E.x1 - E.x0, E.y1 - E.y0);
  g.fillStyle = rad(g, 600, 450, 400, 1000, [0, 'rgba(0,0,0,0)', 1, 'rgba(40,20,5,0.45)']); g.fillRect(E.x0, E.y0, E.x1 - E.x0, E.y1 - E.y0);
  document.body.style.background = '#b07e50';
}

const albumSlot = i => ({ x: E.x0 + 74 + i * 104, y: E.y0 + 62, w: 84, h: 63, r: i % 2 ? 0.06 : -0.05 });
const endSlots = [[320, 235, -0.05], [880, 225, 0.05], [330, 575, 0.04], [870, 585, -0.05]];
const endBtn = () => ({ x: 600, y: 790, r: 70 });

// ---------- 世界 ----------
function drawPlaced() {
  const P = G.P;
  ctx.save(); ctx.beginPath(); ctx.rect(P.rx, P.ry, P.rw, P.rh); ctx.clip();
  ctx.translate(P.rx + P.rw / 2, P.ry + P.rh / 2); ctx.rotate(P.rot * Math.PI / 2);
  ctx.drawImage(P.canvas, -P.w / 2, -P.h / 2, P.w, P.h);
  ctx.restore();
  const k = clamp(P.placedT / 1.1, 0, 1);
  if (P.placedT < 1.4) {
    ctx.save(); ctx.beginPath(); ctx.rect(P.rx, P.ry, P.rw, P.rh); ctx.clip();
    const sx = P.rx - 200 + k * (P.rw + 400);
    ctx.fillStyle = lin(ctx, sx - 80, P.ry, sx + 80, P.ry + P.rh, [0, 'rgba(255,255,255,0)', 0.5, 'rgba(255,255,255,0.45)', 1, 'rgba(255,255,255,0)']);
    ctx.fillRect(P.rx, P.ry, P.rw, P.rh);
    ctx.restore();
  }
  if (G.flashRect > 0) { ctx.fillStyle = 'rgba(255,255,255,' + G.flashRect + ')'; ctx.fillRect(P.rx, P.ry, P.rw, P.rh); }
  if (P.glowT > 0) {
    ctx.strokeStyle = 'rgba(255,250,200,' + 0.5 * P.glowT + ')'; ctx.lineWidth = 18;
    ctx.strokeRect(P.rx, P.ry, P.rw, P.rh);
  }
  ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * (1 - k) + 0.28) + ')';
  ctx.lineWidth = lerp(9, 2.5, k);
  ctx.strokeRect(P.rx, P.ry, P.rw, P.rh);
}
function drawTarget() {
  const P = G.P;
  const drag = P.state === 'drag' || P.state === 'fly';
  const a = drag ? (P.snapped ? 0.95 : 0.65) : 0.38 + 0.22 * Math.sin(G.t * 3);
  ctx.save();
  if (drag && P.snapped) { ctx.fillStyle = 'rgba(255,255,255,0.2)'; rr(ctx, P.rx, P.ry, P.rw, P.rh, 10); ctx.fill(); }
  ctx.setLineDash([18, 12]); ctx.lineDashOffset = -G.t * 30;
  ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineWidth = 5;
  rr(ctx, P.rx, P.ry, P.rw, P.rh, 10); ctx.stroke();
  ctx.restore();
}
function drawFloating(alphaMul) {
  const P = G.P;
  if (P.state === 'placed') return;
  ctx.save(); ctx.translate(P.x, P.y);
  const tilt = P.state === 'tray' ? Math.sin(G.t * 1.3) * 0.04 : 0;
  if (P.state === 'tray') {
    const gl = 0.35 + 0.25 * Math.sin(G.t * 3);
    ctx.fillStyle = rad(ctx, 0, 0, 40, 170, [0, 'rgba(255,255,230,' + gl + ')', 1, 'rgba(255,255,230,0)']);
    ctx.fillRect(-170, -170, 340, 340);
  }
  ctx.rotate(P.ang + tilt); ctx.scale(P.s, P.s);
  if (P.state === 'drag') ctx.globalAlpha = 0.93 * (alphaMul || 1);
  const b = 8 / P.s;
  Art.polaroid(ctx, P.canvas, P.w, P.h, { border: b, bottom: P.state === 'tray' || P.state === 'back' ? b * 2.6 : b, shadow: 0.25 });
  if (G.B.state === 'inPhoto') {
    const bd = P.def.battery;
    Art.battery(ctx, bd.x - P.w / 2, bd.y - P.h / 2, { t: G.t, glow: 0.7, noShadow: true });
  }
  ctx.restore();
}
function drawKitten() {
  const K = G.K;
  if (K.mode === 'hidden' || K.mode === 'gone') return;
  const sy = surfaceBelow(K.x, K.y - 2, 320);
  if (sy != null && K.scale > 0.05) {
    const d = sy - K.y, f = 1 - d / 340;
    ctx.fillStyle = 'rgba(0,0,0,' + (0.22 * f * K.scale) + ')';
    ell(ctx, K.x, sy + 1, 24 * f * K.scale, 5 * f * K.scale); ctx.fill();
  }
  const jump = K.jumpT > 0 ? Math.sin(K.jumpT / 0.5 * Math.PI) * 26 : 0;
  const reach = K.reachT > 0 ? Math.abs(Math.sin(K.reachT * 6)) * 16 : 0;
  if (K.mode === 'rewind' || K.mode === 'float') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ell(ctx, K.x, K.y - 24, 40, 36); ctx.fill();
  }
  Art.kitten(ctx, K.x, K.y + K.dy - jump - reach, {
    t: G.t, face: K.face, phase: K.phase, moving: K.moving, air: !K.on && K.mode === 'normal',
    blink: K.blink > 0, happy: K.happyT > 0, look: K.reachT > 0 ? 1 : 0,
    tilt: K.puzzT > 0 ? Math.sin(K.puzzT * 4) * 0.22 : 0, scale: K.scale, alpha: K.alpha, rot: K.rot,
    mouth: K.happyT > 0.6 ? 0.8 : 0,
  });
}
function heart(x, y, s, a) {
  ctx.fillStyle = 'rgba(255,120,150,' + a + ')';
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.1, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.6, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.9); ctx.fill();
}
function drawFx() {
  for (const f of G.fx) {
    const k = clamp(f.t / f.max, 0, 1);
    switch (f.type) {
      case 'spark': Art.sparkle(ctx, f.x, f.y, f.size * (1 - k * 0.6), 1 - k); break;
      case 'heart': heart(f.x, f.y, f.size, 1 - k); break;
      case 'dust': ctx.fillStyle = 'rgba(200,180,150,' + 0.6 * (1 - k) + ')'; ell(ctx, f.x, f.y, f.size * (1 + k), f.size * (1 + k)); ctx.fill(); break;
      case 'ring':
        ctx.strokeStyle = 'rgba(255,255,240,' + (1 - k) + ')'; ctx.lineWidth = 12 * (1 - k) + 1;
        ell(ctx, f.x, f.y, 20 + easeOut(k) * 300 * f.size, 20 + easeOut(k) * 300 * f.size); ctx.stroke(); break;
      case 'tap':
        ctx.strokeStyle = 'rgba(255,255,255,' + 0.8 * (1 - k) + ')'; ctx.lineWidth = 4;
        ell(ctx, f.x, f.y, 10 + k * 30, 10 + k * 30); ctx.stroke(); break;
      case 'flower': {
        const sc = easeBack(f.t / 0.45) * f.size;
        Art.flower(ctx, f.x, f.y + 4, sc, f.c, '#fff3a0');
        if (f.t < 0.5) Art.sparkle(ctx, f.x, f.y - 20 * sc, 10 * (1 - f.t * 2), 1 - f.t * 2);
        break;
      }
      case 'rainbow': {
        const p = ease(f.t / 1.6);
        const cs = ['255,90,90', '255,170,60', '255,235,90', '110,210,110', '80,150,255', '150,100,230'];
        ctx.lineWidth = 22;
        cs.forEach((c, i) => { ctx.strokeStyle = 'rgba(' + c + ',0.5)'; ctx.beginPath(); ctx.arc(600, 760, 600 - i * 22, Math.PI, Math.PI + Math.PI * p); ctx.stroke(); });
        break;
      }
      case 'petal': ctx.fillStyle = 'rgba(255,180,205,' + Math.min(1, (f.max - f.t)) + ')'; ell(ctx, f.x, f.y, 5, 3, f.t * 3 + f.seed); ctx.fill(); break;
      case 'balloon': Art.balloon(ctx, f.x, f.y, f.c, G.t + f.seed); break;
      case 'star': {
        f.vx *= 0.97; f.vy *= 0.97;
        ctx.save(); ctx.globalAlpha = Math.min(1, (f.max - f.t) * 1.5); ctx.translate(f.x, f.y); ctx.rotate(f.t * 2);
        Art.star(ctx, 0, 0, f.size, f.c); ctx.restore(); break;
      }
    }
  }
}

// ---------- ヒントの手 ----------
function currentHint() {
  if (G.mode !== 'play') return null;
  const P = G.P, K = G.K;
  if (K.mode !== 'normal' || P.def == null) return null;
  if (P.state === 'tray') {
    const wrong = P.def.rotatable && P.def.good.indexOf(P.rot) < 0;
    if (wrong && (G.tries || 0) > 0 && G.idleT > 3) return 'rot';
    if (G.idleT > (G.stage === 0 ? 2.5 : 4)) return 'drag';
    return null;
  }
  if (P.state === 'placed' && G.stuck && G.idleT > 2.5) return P.def.rotatable ? 'rot' : 'rew';
  return null;
}
function drawHint(h) {
  const P = G.P;
  if (h === 'drag') {
    const c = (G.t % 3.6), home = cardHome(), T = targetCenter();
    let x = home.x, y = home.y, press = false, a = 1, gs = 0;
    if (c < 0.4) a = c / 0.4;
    else if (c < 0.7) press = true;
    else if (c < 2.3) { const k = ease((c - 0.7) / 1.6); x = lerp(home.x, T.x, k); y = lerp(home.y, T.y, k) - Math.sin(k * Math.PI) * 80; press = true; gs = k; }
    else if (c < 3.1) { x = T.x; y = T.y; a = 1 - (c - 2.3) / 0.8; gs = 1; }
    else return;
    if (gs > 0) {
      ctx.save(); ctx.globalAlpha = 0.32 * a; ctx.translate(x, y); ctx.rotate(P.ang);
      const s = lerp(cardScale(), 1, gs); ctx.scale(s, s);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-P.w / 2 - 6, -P.h / 2 - 6, P.w + 12, P.h + 12);
      ctx.drawImage(P.canvas, -P.w / 2, -P.h / 2, P.w, P.h);
      ctx.restore();
    }
    ctx.save(); ctx.globalAlpha = a; Art.hand(ctx, x, y, 1.25, press); ctx.restore();
  } else {
    const b = h === 'rot' ? rotBtn() : rewBtn();
    const c = G.t % 1.4;
    Art.hand(ctx, b.x + 6, b.y + 8 + (c < 0.25 ? 6 : 0), 1.25, c < 0.25);
  }
}

// ---------- 全体の描画 ----------
function drawScene(noUI) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (G.mode === 'ending') { drawEnding(); return; }
  ctx.drawImage(G.layer, 0, 0);
  ctx.setTransform(Q, 0, 0, Q, OX * DPR, OY * DPR);
  const st = G.st, t = G.t, P = G.P, B = G.B;
  st.amb(ctx, E, t, G.sp);
  Art.cable(ctx, st.pedestal.x + 28, st.tele.x - 66, st.pedestal.y, G.tele.cable, t);
  Art.teleporter(ctx, st.tele.x, st.tele.y, G.tele.power, t);
  Art.pedestal(ctx, st.pedestal.x, st.pedestal.y, G.ped.fill, t);
  if (P.state === 'placed') drawPlaced();
  else if (G.mode === 'play' && !noUI && G.K.mode !== 'hidden') drawTarget();
  if (B.state === 'free' || B.state === 'carried' || B.state === 'inserting' || B.state === 'inserted') {
    Art.battery(ctx, B.x, B.y, { t, ang: B.ang, glow: B.state === 'inserted' ? 0.6 : 1, noShadow: B.state !== 'free' });
  }
  drawKitten();
  drawFx();
  if (noUI) return;
  // UI
  if (G.mode === 'play' && G.K.mode !== 'hidden') {
    const ins = B.state === 'inserted' || B.state === 'inserting';
    const pul = G.stuck ? 0.5 + 0.5 * Math.sin(G.t * 6) : 0;
    if (P.def.rotatable && !ins && (P.state === 'tray' || P.state === 'placed')) { const b = rotBtn(); Art.button(ctx, b.x, b.y, b.r, 'rotate', pul); }
    if (P.state === 'placed' && !ins) { const b = rewBtn(); Art.button(ctx, b.x, b.y, b.r, 'rewind', P.def.rotatable ? pul * 0.4 : pul); }
    if (!ins || P.state !== 'tray') drawFloating();
    const h = currentHint(); if (h) drawHint(h);
  } else if (G.mode === 'clear' || P.state !== 'tray') drawFloating();
  drawAlbum();
  drawOverlays();
}
function drawAlbum() {
  G.album.forEach((img, i) => {
    const s = albumSlot(i);
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.r);
    Art.polaroid(ctx, img, s.w, s.h, { border: 5, bottom: 12, shadow: 0.25 });
    ctx.restore();
  });
}
function drawOverlays() {
  if (G.rewindFx > 0) {
    const a = G.rewindFx;
    ctx.fillStyle = 'rgba(255,236,205,' + 0.32 * a + ')'; ctx.fillRect(E.x0, E.y0, E.x1 - E.x0, E.y1 - E.y0);
    ctx.save(); ctx.translate(600, 450); ctx.rotate(-G.t * 3);
    ctx.strokeStyle = 'rgba(255,255,255,' + 0.5 * a + ')'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 220 + i * 140, i, i + 1.2); ctx.stroke(); }
    ctx.restore();
  }
  if (G.devT >= 0) {
    const k = ease(G.devT / 1.9);
    ctx.fillStyle = 'rgba(244,240,230,' + (1 - k) + ')'; ctx.fillRect(E.x0, E.y0, E.x1 - E.x0, E.y1 - E.y0);
  }
  if (G.snap) {
    const k = ease(G.snapT / 1.5), sl = albumSlot(G.album.length);
    const w = lerp(1120, sl.w, k), h = w * 0.75;
    ctx.save(); ctx.translate(lerp(600, sl.x, k), lerp(440, sl.y, k)); ctx.rotate(lerp(0, sl.r, k) + Math.sin(k * Math.PI) * 0.12);
    Art.polaroid(ctx, G.snap, w, h, { border: lerp(24, 5, k), bottom: lerp(70, 12, k), shadow: 0.3 });
    ctx.restore();
  }
  if (G.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, G.flash * 1.2) + ')'; ctx.fillRect(E.x0, E.y0, E.x1 - E.x0, E.y1 - E.y0); }
  if (G.mode === 'title' || G.titleOut > 0) {
    const a = G.mode === 'title' ? 1 : G.titleOut;
    ctx.fillStyle = 'rgba(255,255,255,' + 0.35 * a + ')'; ctx.fillRect(E.x0, E.y0, E.x1 - E.x0, E.y1 - E.y0);
    ctx.save(); ctx.globalAlpha = a;
    // タイトルの写真
    const P = G.P;
    ctx.save(); ctx.translate(600, 400 + Math.sin(G.t * 1.6) * 8); ctx.rotate(-0.05 + Math.sin(G.t) * 0.02);
    const s = 0.9; ctx.scale(s, s);
    Art.polaroid(ctx, P.canvas, P.w, P.h, { border: 16, bottom: 56, shadow: 0.3 });
    const bd = P.def.battery; Art.battery(ctx, bd.x - P.w / 2, bd.y - P.h / 2, { t: G.t, glow: 0.8, noShadow: true });
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ell(ctx, G.st.start.x, G.st.start.y + 1, 24, 5); ctx.fill();
    Art.kitten(ctx, G.st.start.x, G.st.start.y, { t: G.t, face: 1, blink: (G.t % 3) < 0.12 });
    Art.button(ctx, 600, 400, 74, 'play', 0.5 + 0.5 * Math.sin(G.t * 3));
    ctx.restore();
  }
}

// ---------- おしまい（アルバム） ----------
function updateEnding(dt) {
  const T = G.endT, F = G.endF || (G.endF = {});
  G.album.forEach((_, i) => {
    if (T > 0.8 + i * 0.9 && !F['p' + i]) { F['p' + i] = true; Snd.chime(i); }
  });
  if (T > 4.4 && !F.fan) { F.fan = true; Snd.fanfare(); const K = G.K; K.mode = 'normal'; K.x = 600; K.y = 470; K.scale = 1; K.alpha = 1; K.rot = 0; K.happyT = 2; K.face = 1; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; addFx({ type: 'star', x: 600, y: 440, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, life: 2.2, size: 10, c: ['#ffe066', '#ffffff', '#ffb3c7'][i % 3] }); } }
  const K = G.K;
  if (T > 4.4) {
    K.blinkT -= dt; if (K.blinkT < 0) { K.blink = 0.13; K.blinkT = 2 + Math.random() * 3; }
    K.blink = Math.max(0, K.blink - dt); K.jumpT = Math.max(0, K.jumpT - dt); K.happyT = Math.max(0, K.happyT - dt);
    F.hop = (F.hop || 0) - dt;
    if (F.hop < 0) { F.hop = 2.6; K.jumpT = 0.5; K.happyT = 0.9; K.face = -K.face; Snd.hop(); }
    if (Math.random() < dt * 3) addFx({ type: 'spark', x: E.x0 + Math.random() * (E.x1 - E.x0), y: E.y0 + Math.random() * (E.y1 - E.y0), vx: 0, vy: -10, life: 1.2, size: 6 + Math.random() * 6 });
  }
}
function drawEnding() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(G.endLayer, 0, 0);
  ctx.setTransform(Q, 0, 0, Q, OX * DPR, OY * DPR);
  const T = G.endT;
  G.album.forEach((img, i) => {
    const st0 = 0.8 + i * 0.9;
    const k = T < st0 ? 0 : easeOut((T - st0) / 0.8);
    const sl = albumSlot(i), es = endSlots[i];
    const w = lerp(sl.w, 330, k), h = w * 0.75;
    ctx.save(); ctx.translate(lerp(sl.x, es[0], k), lerp(sl.y, es[1], k)); ctx.rotate(lerp(sl.r, es[2], k));
    Art.polaroid(ctx, img, w, h, { border: lerp(5, 14, k), bottom: lerp(12, 44, k), shadow: 0.3 });
    ctx.restore();
  });
  const K = G.K;
  if (T > 4.4) {
    const pk = easeBack((T - 4.4) / 0.5);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ell(ctx, 600, 472, 26 * pk, 6 * pk); ctx.fill();
    const jump = K.jumpT > 0 ? Math.sin(K.jumpT / 0.5 * Math.PI) * 36 : 0;
    Art.kitten(ctx, 600, 470 - jump, { t: G.t, face: K.face, blink: K.blink > 0, happy: K.happyT > 0, mouth: K.happyT > 0.4 ? 0.8 : 0, scale: 1.4 * pk, air: jump > 4 });
  }
  drawFx();
  if (T > 5.5) {
    const b = endBtn(), a = clamp((T - 5.5) / 0.5, 0, 1);
    Art.button(ctx, b.x, b.y, b.r, 'rewind', (0.5 + 0.5 * Math.sin(G.t * 3)) * a, a);
  }
  if (G.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, G.flash * 1.2) + ')'; ctx.fillRect(E.x0, E.y0, E.x1 - E.x0, E.y1 - E.y0); }
  if (G.snap) {
    const k = ease(G.snapT / 1.5), sl = albumSlot(G.album.length);
    const w = lerp(1120, sl.w, k), h = w * 0.75;
    ctx.save(); ctx.translate(lerp(600, sl.x, k), lerp(440, sl.y, k)); ctx.rotate(lerp(0, sl.r, k));
    Art.polaroid(ctx, G.snap, w, h, { border: lerp(24, 5, k), bottom: lerp(70, 12, k), shadow: 0.3 });
    ctx.restore();
    if (G.snapT > 1.5) { G.album.push(G.snap); G.snap = null; G.endT = 0; G.endF = {}; }
  }
}

// ---------- ループ ----------
let lastT = performance.now();
function frame(now) {
  let dt = (now - lastT) / 1000; lastT = now;
  if (dt > 0.05) dt = 0.05; if (dt < 0) dt = 0;
  // 重いときは解像度を少し下げる
  if (G.mode === 'play' && G.perf.checked < 2) {
    G.perf.n++; G.perf.sum += dt;
    if (G.perf.n >= 150) {
      const avg = G.perf.sum / G.perf.n;
      G.perf.n = 0; G.perf.sum = 0; G.perf.checked++;
      if (avg > 0.023 && DPR > 1.2) { dprCap = Math.max(1.1, DPR * 0.75); resize(); }
    }
  }
  update(dt);
  drawScene(false);
  requestAnimationFrame(frame);
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 200));
resize();
loadStage(0);
requestAnimationFrame(frame);
window.__G = G;
