'use strict';
// ---------- the children ----------
const KID_LOOKS = [
  { skin: '#f6d3b8', hair: '#5a3a22', style: 'pigtails', top: '#f48fb1', bottom: '#f48fb1', dress: true, shoe: '#e5484d', tie: '#ffd54f', pattern: 'dots', voice: 1.12 },
  { skin: '#efc6a3', hair: '#1f1a17', style: 'short', top: '#5aa9e6', bottom: '#3f5c86', dress: false, shoe: '#f2f2f2', pattern: 'stripes', voice: 0.94 },
  { skin: '#f8dcc4', hair: '#2a211c', style: 'bob', top: '#ffd34d', bottom: '#e5533d', dress: false, skirt: true, shoe: '#6b4b9a', tie: '#e5533d', voice: 1.18 },
  { skin: '#d7a47f', hair: '#3a2418', style: 'curly', top: '#f2efe6', bottom: '#5fa36a', overalls: true, shoe: '#c0763e', voice: 1.0 },
  { skin: '#f3cfb1', hair: '#6b4226', style: 'ponytail', top: '#b39ddb', bottom: '#b39ddb', dress: true, shoe: '#4aa3a2', tie: '#ff8a80', pattern: 'collar', voice: 1.08 },
];

class Kid {
  constructor(i, look) {
    this.i = i; this.look = look;
    this.x = 800; this.y = 640; this.z = 0; this.vz = 0;
    this.face = 1; // facing (for walking lean)
    this.mode = 'reach'; // reach | idle | sit | script
    this.reachTarget = null; // {x,y} world
    // pose (current) & target
    const rest = { hlx: -30, hly: -42, hrx: 30, hry: -42, crouch: 0, stretch: 0, tilt: 0, headTilt: 0, lookX: 0, lookY: 0, sit: 0, tuck: 0, tiptoe: 0, lean: 0 };
    this.p = Object.assign({}, rest);
    this.tp = Object.assign({}, rest);
    this.rate = 10;
    this.expr = 'smile'; this.mouth = 0.2;
    this.blinkT = rand(1, 4); this.blink = 0;
    this.giggleT = 0; this.giggleAmp = 0;
    this.t = rand(0, 10);
    this.holding = null; this.holdMode = 'overhead';
    this.busy = false; this.role = 'free';
    this.hopReachT = rand(2, 5);
    this.walkPhase = 0; this.walking = 0;
    this.handOverride = null;
  }
  get s() { return depthScale(this.y); }
  setPose(o) { Object.assign(this.tp, o); }
  snapPose(o) { Object.assign(this.tp, o); Object.assign(this.p, o); }
  // world position of a local point
  toWorld(lx, ly) { const s = this.s; return { x: this.x + lx * s, y: this.y - this.z + ly * s }; }
  toLocal(wx, wy) { const s = this.s; return { x: (wx - this.x) / s, y: (wy - (this.y - this.z)) / s }; }
  shoulderY() { return -62 + 22 * this.p.crouch - 64 + this.p.sit * 34; }
  handWorld(side) { // side -1 left, 1 right
    const h = this.armEnd(side);
    return this.toWorld(h.x, h.y);
  }
  handsMid() { const a = this.handWorld(-1), b = this.handWorld(1); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  armEnd(side) {
    const p = this.p;
    const sx = side * 19, sy = this.shoulderY() + 8;
    let hx = side < 0 ? p.hlx : p.hrx, hy = side < 0 ? p.hly : p.hry;
    if (this.handOverride) { const o = this.handOverride(side); if (o) { hx = o.x; hy = o.y; } }
    const dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy), L = 86;
    if (d > L) return { x: sx + (dx / d) * L, y: sy + (dy / d) * L, sx, sy, d: L };
    return { x: hx, y: hy, sx, sy, d };
  }
  giggle(dur = 0.7, amp = 1) {
    this.giggleT = Math.max(this.giggleT, dur);
    this.giggleAmp = Math.max(this.giggleAmp, amp);
  }
  update(dt) {
    this.t += dt;
    // blink
    this.blinkT -= dt;
    if (this.blinkT < 0) { this.blink = 0.14; this.blinkT = rand(2, 5); }
    this.blink = Math.max(0, this.blink - dt);
    if (this.giggleT > 0) { this.giggleT -= dt; if (this.giggleT <= 0) this.giggleAmp = 0; }
    if (this.handsBusy > 0) this.handsBusy -= dt;
    const freeHands = !(this.handsBusy > 0);
    // automatic modes
    const breath = Math.sin(this.t * 2.1) * 0.5 + 0.5;
    if (this.mode === 'reach' && this.reachTarget) {
      const tgt = this.reachTarget;
      const reachL = this.toLocal(tgt.x - 18, tgt.y + 10), reachR = this.toLocal(tgt.x + 18, tgt.y + 10);
      const stretchy = 0.5 + 0.5 * Math.sin(this.t * 1.3 + this.i);
      this.tp.hlx = lerp(-34, reachL.x * 0.3 - 16, 0.7); this.tp.hly = -214 - stretchy * 10;
      this.tp.hrx = lerp(34, reachR.x * 0.3 + 16, 0.7); this.tp.hry = -218 - (1 - stretchy) * 10;
      this.tp.tiptoe = stretchy; this.tp.lookY = -1; this.tp.lookX = clamp((tgt.x - this.x) / 200, -1, 1);
      this.tp.crouch = 0; this.tp.sit = 0;
      this.tp.tilt = clamp((tgt.x - this.x) / 900, -0.08, 0.08);
      if (this.giggleT <= 0) this.expr = 'want';
      // little hop of effort now and then
      if (!this.busy && this.z === 0) {
        this.hopReachT -= dt;
        if (this.hopReachT < 0) { this.hopReachT = rand(3, 6); this.vz = 260; }
      }
    } else if (this.mode === 'idle') {
      if (freeHands) { this.tp.hlx = -30; this.tp.hly = -42 + breath * 2; this.tp.hrx = 30; this.tp.hry = -42 + breath * 2; }
      this.tp.tiptoe = 0; this.tp.crouch = 0; this.tp.lookY = 0.2; this.tp.sit = 0;
      if (this.watch) { const wp = this.watch.segs ? this.watch.segs[0] : this.watch; this.tp.lookX = clamp(((wp.x || 800) - this.x) / 250, -1, 1); }
      else this.tp.lookX = Math.sin(this.t * 0.4 + this.i) * 0.8;
      if (this.giggleT <= 0 && (this.expr === 'want' || this.expr === 'laugh')) this.expr = 'smile';
    } else if (this.mode === 'sit') {
      this.tp.sit = 1; this.tp.crouch = 0; this.tp.tiptoe = 0;
      const sway = Math.sin(this.t * 2.6 + this.i) * Garland.dance;
      if (freeHands) { this.tp.hlx = -22; this.tp.hly = -22; this.tp.hrx = 22; this.tp.hry = -22; }
      this.tp.tilt = sway * 0.08;
      this.tp.headTilt = sway * 0.12;
      if (this.watch) { this.tp.lookX = clamp((this.watch.x - this.x) / 300, -1, 1); this.tp.lookY = 0.3; }
      if (this.giggleT <= 0 && this.expr !== 'happy' && this.expr !== 'oh') this.expr = 'smile';
    }
    // simple free-fall for small hops (when not scripted)
    if (this.mode !== 'script' && (this.z > 0 || this.vz > 0)) {
      this.vz -= 2200 * dt; this.z += this.vz * dt;
      if (this.z <= 0) { this.z = 0; this.vz = 0; }
    }
    // pose smoothing
    const k = 1 - Math.exp(-this.rate * dt);
    for (const key in this.tp) this.p[key] += (this.tp[key] - this.p[key]) * k;
    if (this.walking > 0) this.walkPhase += dt * 11;
  }

  hitTest(x, y) {
    const s = this.s, cx = this.x, top = this.y - this.z - 230 * s * (1 - this.p.sit * 0.35), bot = this.y + 20;
    return x > cx - 80 * s && x < cx + 80 * s && y > top && y < bot;
  }

  draw(ctx) {
    const s = this.s, p = this.p, L = this.look;
    const gig = this.giggleT > 0 ? this.giggleAmp * Math.min(1, this.giggleT * 3) : 0;
    const shakeX = gig * Math.sin(this.t * 42) * 3;
    const shakeR = gig * Math.sin(this.t * 30) * 0.06;
    // shadow on the floor
    const sh = 1 / (1 + this.z / 160);
    softShadow(ctx, this.x + 8 * s, this.y + 2, 46 * s * sh * (1 + p.sit * 0.3), 11 * s * sh, 0.38 * sh);
    ctx.save();
    ctx.translate(this.x + shakeX, this.y - this.z);
    ctx.scale(s, s);
    // squash & stretch from crouch/stretch
    const sqY = 1 - p.crouch * 0.1 + p.stretch * 0.08, sqX = 1 + p.crouch * 0.08 - p.stretch * 0.05;
    ctx.scale(sqX, sqY);
    ctx.rotate(p.tilt + shakeR + p.lean);
    const hipY = -62 + 22 * p.crouch + p.sit * 34;
    const shY = hipY - 64;
    // arms behind? draw legs first
    this.drawLegs(ctx, hipY);
    // back hair (pigtails/ponytail behind body)
    const headY = shY - 34;
    this.drawHairBack(ctx, headY);
    this.drawBody(ctx, hipY, shY);
    this.drawHead(ctx, headY, gig);
    this.drawArm(ctx, -1);
    this.drawArm(ctx, 1);
    ctx.restore();
  }
  drawLegs(ctx, hipY) {
    const p = this.p, L = this.look;
    const legCol = L.dress || L.skirt ? L.skin : L.bottom;
    if (p.sit > 0.5) {
      // sitting: legs folded in front
      const g = ctx.createLinearGradient(-40, 0, 40, 0);
      const c = L.dress || L.skirt ? L.skin : L.bottom;
      g.addColorStop(0, shade(c, 0.1)); g.addColorStop(1, shade(c, -0.2));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(0, hipY + 14, 40, 15, 0, 0, TAU); ctx.fill();
      for (const sd of [-1, 1]) this.shoe(ctx, sd * 30, hipY + 22, 1.1, sd);
      return;
    }
    const tip = p.tiptoe * 5;
    const tuck = p.tuck;
    for (const sd of [-1, 1]) {
      const wp = this.walking > 0 ? Math.sin(this.walkPhase + (sd > 0 ? Math.PI : 0)) : 0;
      const hx = sd * 11, hy = hipY;
      let fx = sd * (12 + p.crouch * 6), fy = -tip - Math.max(0, wp) * 10 * this.walking;
      fy -= tuck * 26; fx += tuck * sd * 4;
      const kx = (hx + fx) / 2 + sd * (p.crouch * 14 + tuck * 10), ky = (hy + fy) / 2 - tuck * 4;
      ctx.strokeStyle = legCol; ctx.lineWidth = 15; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(kx, ky, fx, fy - 4); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.10)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(hx + 4, hy); ctx.quadraticCurveTo(kx + 4, ky, fx + 4, fy - 4); ctx.stroke();
      // socks
      ctx.strokeStyle = '#fbfbf7'; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.moveTo(fx, fy - 12); ctx.lineTo(fx, fy - 4); ctx.stroke();
      this.shoe(ctx, fx, fy, 1, sd);
    }
    if (!(L.dress || L.skirt)) {
      // shorts top
      const g = ctx.createLinearGradient(-24, 0, 24, 0);
      g.addColorStop(0, shade(L.bottom, 0.12)); g.addColorStop(1, shade(L.bottom, -0.2));
      ctx.fillStyle = g; rrect(ctx, -24, hipY - 6, 48, 26, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, hipY + 2); ctx.lineTo(0, hipY + 18); ctx.stroke();
    }
  }
  shoe(ctx, x, y, k, sd) {
    const L = this.look;
    const g = ctx.createRadialGradient(x - 4, y - 6, 1, x, y - 3, 14);
    g.addColorStop(0, shade(L.shoe, 0.35)); g.addColorStop(1, shade(L.shoe, -0.25));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x + sd * 2, y - 4, 12 * k, 7 * k, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(x - 3, y - 8, 4, 2, -0.3, 0, TAU); ctx.fill();
  }
  drawBody(ctx, hipY, shY) {
    const L = this.look;
    const breath = Math.sin(this.t * 2.1) * 1.2;
    let bot = hipY + 6, wB = 26;
    if (L.dress) { bot = hipY + 22; wB = 36; }
    if (L.skirt) { bot = hipY + 18; }
    const top = shY - breath * 0.5;
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(-17, top);
      ctx.quadraticCurveTo(-22, top + 2, -23, top + 14);
      ctx.lineTo(-wB, bot - 4);
      ctx.quadraticCurveTo(-wB, bot, -wB + 5, bot);
      ctx.lineTo(wB - 5, bot);
      ctx.quadraticCurveTo(wB, bot, wB, bot - 4);
      ctx.lineTo(23, top + 14);
      ctx.quadraticCurveTo(22, top + 2, 17, top);
      ctx.closePath();
    };
    const g = ctx.createLinearGradient(-30, 0, 30, 0);
    g.addColorStop(0, shade(L.top, 0.18)); g.addColorStop(0.55, L.top); g.addColorStop(1, shade(L.top, -0.22));
    path(); ctx.fillStyle = g; ctx.fill();
    ctx.save(); path(); ctx.clip();
    if (L.pattern === 'stripes') {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let y = top + 6; y < bot; y += 11) ctx.fillRect(-40, y, 80, 4.5);
    } else if (L.pattern === 'dots') {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (let y = top + 8, r = 0; y < bot; y += 12, r++) for (let x = -36 + (r % 2) * 6; x < 40; x += 12) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, TAU); ctx.fill(); }
    }
    if (L.skirt) {
      const sg = ctx.createLinearGradient(-30, 0, 30, 0);
      sg.addColorStop(0, shade(L.bottom, 0.15)); sg.addColorStop(1, shade(L.bottom, -0.2));
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.moveTo(-22, hipY - 6); ctx.lineTo(22, hipY - 6); ctx.lineTo(34, bot); ctx.lineTo(-34, bot); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1.5;
      for (let x = -16; x <= 16; x += 8) { ctx.beginPath(); ctx.moveTo(x, hipY - 4); ctx.lineTo(x * 1.5, bot); ctx.stroke(); }
    }
    if (L.overalls) {
      const og = ctx.createLinearGradient(-30, 0, 30, 0);
      og.addColorStop(0, shade(L.bottom, 0.15)); og.addColorStop(1, shade(L.bottom, -0.22));
      ctx.fillStyle = og;
      rrect(ctx, -16, top + 20, 32, bot - top, 4); ctx.fill();
      ctx.fillRect(-26, hipY - 8, 52, 30);
      ctx.strokeStyle = L.bottom; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-14, top + 22); ctx.lineTo(-12, top); ctx.moveTo(14, top + 22); ctx.lineTo(12, top); ctx.stroke();
      ctx.fillStyle = '#e8c46a'; ctx.beginPath(); ctx.arc(-12, top + 23, 2.6, 0, TAU); ctx.arc(12, top + 23, 2.6, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; rrect(ctx, -8, top + 30, 16, 12, 2); ctx.fill();
    }
    if (L.pattern === 'collar') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(-8, top + 4, 11, 7, 0.3, 0, TAU); ctx.ellipse(8, top + 4, 11, 7, -0.3, 0, TAU); ctx.fill();
    }
    // fabric folds & light
    ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, hipY - 10); ctx.quadraticCurveTo(-14, bot - 6, -18, bot); ctx.moveTo(8, hipY - 8); ctx.quadraticCurveTo(12, bot - 6, 14, bot); ctx.stroke();
    ctx.restore();
    if (this.look.tie && this.look.dress) {
      ctx.fillStyle = this.look.tie;
      ctx.beginPath(); ctx.ellipse(-6, top + 6, 6, 4, -0.4, 0, TAU); ctx.ellipse(6, top + 6, 6, 4, 0.4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(0, top + 6, 2.6, 0, TAU); ctx.fill();
    }
    // neck
    ctx.fillStyle = shade(L.skin, -0.12);
    rrect(ctx, -7, top - 8, 14, 12, 5); ctx.fill();
  }
  drawArm(ctx, side) {
    const L = this.look, e = this.armEnd(side);
    const bend = Math.max(0, 86 - e.d) * 0.5 + 4;
    const mx = (e.sx + e.x) / 2, my = (e.sy + e.y) / 2;
    let nx = -(e.y - e.sy), ny = e.x - e.sx;
    const nl = Math.hypot(nx, ny) || 1;
    if (nx * side < 0) { nx = -nx; ny = -ny; } // elbow bends outward
    const cx = mx + (nx / nl) * bend, cy = my + (ny / nl) * bend;
    ctx.lineCap = 'round';
    // skin
    ctx.strokeStyle = L.skin; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(e.sx, e.sy); ctx.quadraticCurveTo(cx, cy, e.x, e.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,60,30,0.12)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(e.sx + 3, e.sy + 2); ctx.quadraticCurveTo(cx + 3, cy + 2, e.x + 2, e.y + 2); ctx.stroke();
    // sleeve
    ctx.strokeStyle = this.look.overalls ? L.top : L.top; ctx.lineWidth = 15;
    const sx2 = lerp(e.sx, cx, 0.6), sy2 = lerp(e.sy, cy, 0.6);
    ctx.beginPath(); ctx.moveTo(e.sx, e.sy); ctx.lineTo(sx2, sy2); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(e.sx + 3, e.sy + 3); ctx.lineTo(sx2 + 3, sy2 + 3); ctx.stroke();
    // hand
    const g = ctx.createRadialGradient(e.x - 2, e.y - 2, 1, e.x, e.y, 8);
    g.addColorStop(0, shade(L.skin, 0.15)); g.addColorStop(1, shade(L.skin, -0.12));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, 7.5, 0, TAU); ctx.fill();
  }
  drawHairBack(ctx, hy) {
    const L = this.look, p = this.p;
    ctx.save(); ctx.translate(0, hy); ctx.rotate(p.headTilt);
    if (L.style === 'pigtails') {
      for (const sd of [-1, 1]) {
        const sw = Math.sin(this.t * 3 + sd) * 0.15 + (this.giggleT > 0 ? Math.sin(this.t * 30) * 0.3 : 0) - this.vz * 0.0003 * sd;
        ctx.save(); ctx.translate(sd * 36, -6); ctx.rotate(sd * 0.5 + sw);
        const g = ctx.createLinearGradient(-10, 0, 10, 0);
        g.addColorStop(0, shade(L.hair, 0.2)); g.addColorStop(1, shade(L.hair, -0.2));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(0, 22, 11, 26, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = L.tie; ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill();
        ctx.restore();
      }
    } else if (L.style === 'ponytail') {
      const sw = Math.sin(this.t * 2.5) * 0.2 - this.vz * 0.0004;
      ctx.save(); ctx.translate(26, -30); ctx.rotate(0.7 + sw);
      ctx.fillStyle = shade(L.hair, -0.05);
      ctx.beginPath(); ctx.ellipse(8, 22, 12, 30, -0.2, 0, TAU); ctx.fill();
      ctx.restore();
    } else if (L.style === 'bob') {
      ctx.fillStyle = shade(L.hair, -0.1);
      ctx.beginPath(); ctx.ellipse(0, 6, 44, 40, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  drawHead(ctx, hy, gig) {
    const L = this.look, p = this.p, r = 38;
    ctx.save(); ctx.translate(0, hy); ctx.rotate(p.headTilt);
    // ears
    ctx.fillStyle = shade(L.skin, -0.06);
    ctx.beginPath(); ctx.ellipse(-r + 1, 4, 7, 9, 0, 0, TAU); ctx.ellipse(r - 1, 4, 7, 9, 0, 0, TAU); ctx.fill();
    // face
    const g = ctx.createRadialGradient(-12, -14, 4, 0, 0, r * 1.1);
    g.addColorStop(0, shade(L.skin, 0.18)); g.addColorStop(0.7, L.skin); g.addColorStop(1, shade(L.skin, -0.14));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.96, 0, 0, TAU); ctx.fill();
    // features
    const lx = p.lookX * 3, ly = p.lookY * 4;
    const ey = 4 + ly, ex = 13;
    // cheeks
    const ck = gig > 0 || this.expr === 'laugh' || this.expr === 'happy' ? 0.55 : 0.35;
    for (const sd of [-1, 1]) {
      const cg = ctx.createRadialGradient(sd * 22 + lx, 15 + ly, 0, sd * 22 + lx, 15 + ly, 10);
      cg.addColorStop(0, `rgba(255,120,120,${ck})`); cg.addColorStop(1, 'rgba(255,120,120,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(sd * 22 + lx, 15 + ly, 10, 0, TAU); ctx.fill();
    }
    const ex2 = gig > 0 ? 'laugh' : this.expr;
    ctx.strokeStyle = '#3a2418'; ctx.fillStyle = '#2b1d14'; ctx.lineCap = 'round';
    const closedHappy = ex2 === 'laugh' || ex2 === 'happy';
    for (const sd of [-1, 1]) {
      const x = sd * ex + lx;
      if (closedHappy) {
        ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, ey + 2, 5.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      } else if (this.blink > 0) {
        ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 5, ey); ctx.quadraticCurveTo(x, ey + 3, x + 5, ey); ctx.stroke();
      } else {
        const big = ex2 === 'oh' ? 1.2 : 1;
        ctx.beginPath(); ctx.ellipse(x, ey, 4.6 * big, 6 * big, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(x - 1.6, ey - 2.2, 1.9, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 1.6, ey + 2, 0.9, 0, TAU); ctx.fill();
        ctx.fillStyle = '#2b1d14';
      }
    }
    // brows
    ctx.lineWidth = 2; ctx.strokeStyle = shade(L.hair, 0.1);
    const browY = ey - 11 - (ex2 === 'oh' || ex2 === 'want' ? 2 : 0);
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * ex + lx, browY + 6, 6, Math.PI * 1.25, Math.PI * 1.75); ctx.stroke(); }
    // nose
    ctx.fillStyle = shade(L.skin, -0.18); ctx.beginPath(); ctx.ellipse(lx, 12 + ly, 2.2, 1.6, 0, 0, TAU); ctx.fill();
    // mouth
    const my = 22 + ly;
    if (ex2 === 'laugh') {
      const open = 0.7 + 0.3 * Math.abs(Math.sin(this.t * 18));
      ctx.fillStyle = '#8a2b2b';
      ctx.beginPath(); ctx.moveTo(lx - 10, my - 2); ctx.quadraticCurveTo(lx, my - 4, lx + 10, my - 2); ctx.quadraticCurveTo(lx + 8, my + 12 * open, lx, my + 12 * open); ctx.quadraticCurveTo(lx - 8, my + 12 * open, lx - 10, my - 2); ctx.fill();
      ctx.fillStyle = '#ef7f86'; ctx.beginPath(); ctx.ellipse(lx, my + 7 * open, 5, 3.4 * open, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(lx - 6, my - 2.5, 12, 2.5);
    } else if (ex2 === 'oh') {
      ctx.fillStyle = '#8a2b2b'; ctx.beginPath(); ctx.ellipse(lx, my + 2, 4.5, 6, 0, 0, TAU); ctx.fill();
    } else if (ex2 === 'happy') {
      ctx.fillStyle = '#8a2b2b';
      ctx.beginPath(); ctx.moveTo(lx - 8, my - 1); ctx.quadraticCurveTo(lx, my + 1, lx + 8, my - 1); ctx.quadraticCurveTo(lx, my + 10, lx - 8, my - 1); ctx.fill();
      ctx.fillStyle = '#ef7f86'; ctx.beginPath(); ctx.ellipse(lx, my + 4.5, 3.5, 1.8, 0, 0, TAU); ctx.fill();
    } else if (ex2 === 'want') {
      ctx.fillStyle = '#8a2b2b'; ctx.beginPath(); ctx.ellipse(lx, my + 1, 4.2, 3.6 + Math.sin(this.t * 2) * 0.6, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ef7f86'; ctx.beginPath(); ctx.ellipse(lx, my + 2.6, 2.4, 1.3, 0, 0, TAU); ctx.fill();
    } else {
      ctx.strokeStyle = '#7a3a2a'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(lx, my - 3, 7, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
    }
    this.drawHairFront(ctx, r);
    ctx.restore();
  }
  drawHairFront(ctx, r) {
    const L = this.look;
    const g = ctx.createLinearGradient(-r, -r, r, r * 0.3);
    g.addColorStop(0, shade(L.hair, 0.25)); g.addColorStop(0.5, L.hair); g.addColorStop(1, shade(L.hair, -0.25));
    ctx.fillStyle = g;
    if (L.style === 'short') {
      ctx.beginPath();
      ctx.moveTo(-r - 1, 4);
      ctx.bezierCurveTo(-r - 4, -r * 1.2, r + 4, -r * 1.2, r + 1, 4);
      ctx.lineTo(r - 4, -6);
      for (let i = 0; i <= 6; i++) { const x = lerp(r - 6, -r + 6, i / 6); ctx.lineTo(x, -14 + (i % 2) * 6 - Math.sin((i / 6) * Math.PI) * 4); }
      ctx.lineTo(-r + 4, -6);
      ctx.closePath(); ctx.fill();
    } else if (L.style === 'curly') {
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI * 0.95 + (i / 14) * Math.PI * 1.1;
        const rr = r + 5 + (i % 2) * 4;
        ctx.arc(Math.cos(a) * rr * 0.92, Math.sin(a) * rr * 0.92 - 2, 11, 0, TAU);
      }
      ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -18, r * 0.95, 20, 0, Math.PI, TAU); ctx.fill();
    } else {
      // cap
      ctx.beginPath();
      ctx.moveTo(-r - 2, 10);
      ctx.bezierCurveTo(-r - 6, -r * 1.25, r + 6, -r * 1.25, r + 2, 10);
      if (L.style === 'bob') {
        ctx.lineTo(r + 4, 26); ctx.quadraticCurveTo(r - 4, 30, r - 8, 22); ctx.lineTo(r - 6, -8);
      } else ctx.lineTo(r - 4, -4);
      // fringe
      ctx.quadraticCurveTo(r * 0.5, -6, r * 0.3, -12);
      ctx.quadraticCurveTo(r * 0.1, -4, -r * 0.1, -12);
      ctx.quadraticCurveTo(-r * 0.3, -4, -r * 0.5, -12);
      ctx.quadraticCurveTo(-r * 0.7, -4, -r + 4, -4);
      if (L.style === 'bob') { ctx.lineTo(-r + 6, -8); ctx.lineTo(-r + 8, 22); ctx.quadraticCurveTo(-r + 4, 30, -r - 4, 26); }
      ctx.closePath(); ctx.fill();
      if (L.style === 'bob' && L.tie) { // hair clip
        ctx.fillStyle = L.tie; rrect(ctx, 14, -26, 14, 6, 3); ctx.fill();
      }
      if (L.style === 'ponytail') {
        ctx.fillStyle = L.tie; ctx.beginPath(); ctx.arc(24, -30, 6, 0, TAU); ctx.fill();
      }
    }
    // glossy highlight band
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -2, r * 0.85, Math.PI * 1.18, Math.PI * 1.5); ctx.stroke();
  }
}
