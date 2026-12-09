'use strict';
// ---------- toys ----------
const Patterns = {};
function makeFurPattern(ctx, base) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 64, 64);
  const r = mulberry32(99);
  for (let i = 0; i < 700; i++) {
    const x = r() * 64, y = r() * 64, a = r() * TAU, l = 2 + r() * 3;
    g.strokeStyle = r() < 0.5 ? 'rgba(255,230,200,0.16)' : 'rgba(60,30,10,0.18)';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  return ctx.createPattern(c, 'repeat');
}

class Toy {
  constructor(type, home) {
    this.type = type; this.home = home;
    this.x = home.x; this.y = home.y; this.z = 0;
    this.state = 'shelf'; this.holder = null; this.holdOffY = 0;
    this.wob = 0; this.wobV = 0; this.t = 0;
  }
  get s() {
    if (this.state === 'shelf') return 0.8;
    if (this.state === 'held' && this.holder) return this.holder.s * 0.95;
    return depthScale(this.y) * 0.9;
  }
  get sortY() { return this.state === 'held' && this.holder ? this.holder.y + 1 : this.y; }
  get height() { return 80; }
  anchor() {
    if (this.state === 'held' && this.holder) {
      const m = this.holder.handsMid();
      const s = this.s;
      if (this.holder.holdMode === 'front') return { x: m.x, y: m.y + this.height * 0.35 * s };
      return { x: m.x, y: m.y + this.height * 0.14 * s };
    }
    return { x: this.x, y: this.y - this.z };
  }
  center() { const a = this.anchor(); return { x: a.x, y: a.y - this.height * 0.5 * this.s }; }
  poke() { this.wobV += 6; }
  update(dt) {
    this.t += dt;
    this.wobV += (-this.wob * 160 - this.wobV * 7) * dt;
    this.wob += this.wobV * dt;
  }
  draw(ctx) {
    const a = this.anchor(), s = this.s;
    if (this.state === 'rug' || this.state === 'free') {
      const sh = 1 / (1 + this.z / 120);
      softShadow(ctx, this.x + 6 * s, this.y + 2, this.shadowW * s * sh, this.shadowW * 0.26 * s * sh, 0.35 * sh);
    } else if (this.state === 'shelf') {
      softShadow(ctx, this.x + 8, this.y + 1, this.shadowW * s, 6, 0.4);
    }
    this.drawAt(ctx, a.x, a.y, s);
  }
  get shadowW() { return 50; }
  hitTest(x, y) { const c = this.center(); return dist(x, y, c.x, c.y) < 75 * this.s; }
}

// ===== wooden toy train =====
class Train extends Toy {
  constructor(home) {
    super('train', home);
    this.dir = 1; this.cargo = []; this.wheel = 0; this.path = null; this.d = 0; this.speed = 0; this.gap = 96;
    this.puffs = [];
    this.segs = [{ x: 0, y: 0, fx: 1 }, { x: 0, y: 0, fx: 1 }];
    this.hidden = 0; this.rock = 0;
  }
  get height() { return 74; }
  get shadowW() { return 0; }
  get sortY() { return this.state === 'held' && this.holder ? this.holder.y + 1 : this.y; }
  layout() {
    // compute segment positions (loco=0, car=1)
    if (this.path && (this.state === 'rug')) {
      const pl = this.path.at(this.d), pc = this.path.at(this.d - this.gap);
      this.segs[0] = { x: pl.x, y: pl.y, fx: facing(pl.tx, pl.ty) };
      this.segs[1] = { x: pc.x, y: pc.y, fx: facing(pc.tx, pc.ty) };
      this.x = pl.x; this.y = pl.y;
    } else {
      const a = this.anchor(), s = this.s;
      this.segs[0] = { x: a.x + this.dir * 46 * s, y: a.y, fx: this.dir };
      this.segs[1] = { x: a.x - this.dir * 46 * s, y: a.y, fx: this.dir };
    }
  }
  update(dt) {
    super.update(dt);
    if (this.path && this.state === 'rug') {
      this.d += this.speed * dt;
      this.wheel += (this.speed * dt) / 11;
      const sp = Math.abs(this.speed);
      if (sp > 5) {
        this.acc = (this.acc || 0) + sp * dt; this.pacc = (this.pacc || 0) + sp * dt;
        if (this.acc > 64) { this.acc = 0; Sound.chug(this.x, clamp(sp / 300, 0.25, 1)); }
        if (this.pacc > 150 && this.hidden < 0.5) { this.pacc = 0; this.puff(); }
      }
    }
    this.layout();
    for (const p of this.puffs) { p.age += dt; p.y -= 30 * dt; p.x += p.vx * dt; }
    this.puffs = this.puffs.filter((p) => p.age < 1.2);
  }
  puff() { const l = this.segs[0], s = depthScale(l.y); this.puffs.push({ x: l.x + l.fx * 24 * s, y: l.y - 82 * s, age: 0, vx: -l.fx * 14 }); }
  hitTest(x, y) {
    for (let i = 0; i < 2; i++) { const sg = this.segs[i], s = this.segScale(i); if (dist(x, y, sg.x, sg.y - this.z - 36 * s) < 70 * s) return true; }
    return false;
  }
  draw(ctx) {
    // drawn as two independently sorted parts via drawSeg (see main draw); fallback draws both
    this.drawSeg(ctx, 1); this.drawSeg(ctx, 0);
  }
  segScale(i) {
    if (this.state === 'shelf') return 0.8;
    if (this.state === 'held') return this.s;
    return depthScale(this.segs[i].y) * 0.9;
  }
  drawSeg(ctx, i) {
    const sg = this.segs[i], s = this.segScale(i);
    if (this.state === 'rug' || this.state === 'shelf') softShadow(ctx, sg.x + 6, sg.y + 2, 52 * s * Math.max(0.45, Math.abs(sg.fx)), 10 * s, 0.35);
    if (this.hidden > 0.99) return;
    const rockA = this.rock * Math.sin(this.t * 9) * 0.03;
    ctx.save();
    ctx.translate(sg.x, sg.y - this.z);
    ctx.rotate(rockA);
    ctx.scale(s * sg.fx, s);
    if (i === 0) drawLoco(ctx, this.wheel); else drawCar(ctx, this.wheel, () => {
      for (const c of this.cargo) c.drawInCar(ctx, sg.fx);
    });
    ctx.restore();
  }
  drawPuffs(ctx) {
    for (const p of this.puffs) {
      const k = p.age / 1.2;
      ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - k)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 8 + k * 16, 0, TAU); ctx.fill();
    }
  }
}
function facing(tx, ty) {
  const l = Math.hypot(tx, ty) || 1;
  const c = tx / l;
  return sign(c) * (0.38 + 0.62 * Math.abs(c));
}
function drawWheel(ctx, x, y, r, ang) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
  g.addColorStop(0, '#ffe58a'); g.addColorStop(1, '#d19a1c');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,10,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = '#7a4a1c'; ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, TAU); ctx.fill();
  ctx.fillStyle = '#b5761e';
  ctx.beginPath(); ctx.arc(x + Math.cos(ang) * r * 0.62, y + Math.sin(ang) * r * 0.62, r * 0.16, 0, TAU); ctx.fill();
}
function woodBox(ctx, x, y, w, h, col, r = 4) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, shade(col, 0.22)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.22));
  ctx.fillStyle = g; rrect(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x + r, y + 1.2); ctx.lineTo(x + w - r, y + 1.2); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.moveTo(x + r, y + h - 0.8); ctx.lineTo(x + w - r, y + h - 0.8); ctx.stroke();
}
function drawLoco(ctx, wheel) {
  // facing +x ; origin at rail contact centre
  woodBox(ctx, -50, -22, 100, 12, '#7b4a26', 3);           // chassis
  woodBox(ctx, -40, -54, 66, 32, '#d8433a', 10);             // boiler
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; rrect(ctx, -36, -50, 58, 6, 3); ctx.fill();
  ctx.fillStyle = '#f2c94c'; ctx.fillRect(-12, -54, 4, 32); ctx.fillRect(8, -54, 4, 32); // bands
  woodBox(ctx, 22, -48, 10, 26, '#b6342d', 4);               // smokebox front
  // chimney
  const cg = ctx.createLinearGradient(10, 0, 26, 0);
  cg.addColorStop(0, '#4a4a4a'); cg.addColorStop(0.4, '#2a2a2a'); cg.addColorStop(1, '#111');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.moveTo(12, -54); ctx.lineTo(14, -72); ctx.lineTo(8, -78); ctx.lineTo(30, -78); ctx.lineTo(24, -72); ctx.lineTo(26, -54); ctx.closePath(); ctx.fill();
  // dome
  const dg = ctx.createRadialGradient(-10, -62, 1, -8, -58, 9);
  dg.addColorStop(0, '#fff1a8'); dg.addColorStop(1, '#c08c1a');
  ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(-8, -55, 8, Math.PI, 0); ctx.fill();
  // cab
  woodBox(ctx, -52, -70, 34, 48, '#3c7fd0', 4);
  ctx.fillStyle = '#dff1ff'; rrect(ctx, -46, -63, 22, 16, 3); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-44, -61, 6, 5);
  woodBox(ctx, -58, -78, 46, 9, '#2c5e9e', 4);               // roof
  // buffer & lamp
  ctx.fillStyle = '#d8433a'; ctx.fillRect(48, -24, 8, 8);
  ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(34, -40, 4, 0, TAU); ctx.fill();
  // wheels
  drawWheel(ctx, -34, -10, 11, wheel); drawWheel(ctx, -8, -10, 11, wheel + 1); drawWheel(ctx, 24, -9, 9.5, wheel + 2);
  // coupling
  ctx.fillStyle = '#5a3a1e'; ctx.fillRect(-58, -18, 10, 4);
}
function drawCar(ctx, wheel, inside) {
  // open wagon; origin at contact centre
  woodBox(ctx, -42, -20, 84, 10, '#7b4a26', 3);
  // back inner wall (seen above front wall)
  ctx.fillStyle = '#2f8a57'; rrect(ctx, -38, -50, 76, 14, 3); ctx.fill();
  ctx.fillStyle = '#1f6b41'; ctx.fillRect(-36, -42, 72, 10);
  inside && inside();
  woodBox(ctx, -40, -42, 80, 24, '#45b26e', 5);
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(-34, -36, 68, 3);
  ctx.fillStyle = '#f2c94c'; ctx.fillRect(-40, -42, 80, 3);
  drawWheel(ctx, -24, -9, 10, wheel); drawWheel(ctx, 24, -9, 10, wheel + 0.5);
  ctx.fillStyle = '#5a3a1e'; ctx.fillRect(40, -17, 10, 4);
}

// ===== teddy bear =====
class Bear extends Toy {
  constructor(home) {
    super('bear', home);
    this.armL = 0.25; this.armR = 0.25; this.headTilt = 0; this.tilt = 0; this.legSpread = 0;
    this.inCar = null; this.sticks = false; this.hugBall = null;
  }
  get height() { return 116; }
  get shadowW() { return 46; }
  drawInCar(ctx, fx) { // inside train car local space (facing handled by caller scale)
    ctx.save();
    ctx.scale(1 / fx, 1); // undo the car's mirroring / foreshortening: the bear faces us
    this.drawLocal(ctx, 0, -24, 0.66);
    ctx.restore();
  }
  drawAt(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    this.drawLocal(ctx, 0, 0, 1);
    ctx.restore();
  }
  drawLocal(ctx, ox, oy, k) {
    if (!Patterns.fur) Patterns.fur = makeFurPattern(ctx, '#a8703f');
    if (!Patterns.furLight) Patterns.furLight = makeFurPattern(ctx, '#e3bb88');
    ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k);
    ctx.rotate(this.tilt + this.wob * 0.08);
    const fur = Patterns.fur, furL = Patterns.furLight;
    const shadeOver = (cx, cy, r) => {
      const g = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.5, r * 0.1, cx, cy, r * 1.1);
      g.addColorStop(0, 'rgba(255,230,190,0.28)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,15,0,0.35)');
      ctx.fillStyle = g; ctx.fill();
    };
    // legs
    for (const sd of [-1, 1]) {
      const lx = sd * (20 + this.legSpread * 6);
      ctx.beginPath(); ctx.ellipse(lx, -12, 16, 13, sd * 0.2, 0, TAU); ctx.fillStyle = fur; ctx.fill(); shadeOver(lx, -12, 16);
      ctx.beginPath(); ctx.ellipse(lx + sd * 3, -8, 9, 9, 0, 0, TAU); ctx.fillStyle = furL; ctx.fill();
      ctx.fillStyle = 'rgba(60,30,10,0.15)'; ctx.fill();
    }
    // body
    ctx.beginPath(); ctx.ellipse(0, -40, 29, 33, 0, 0, TAU); ctx.fillStyle = fur; ctx.fill(); shadeOver(0, -40, 33);
    ctx.beginPath(); ctx.ellipse(0, -36, 16, 18, 0, 0, TAU); ctx.fillStyle = furL; ctx.fill();
    ctx.fillStyle = 'rgba(80,40,10,0.08)'; ctx.fill();
    // arms
    for (const sd of [-1, 1]) {
      const a = sd < 0 ? this.armL : this.armR;
      ctx.save(); ctx.translate(sd * 24, -58); ctx.rotate(sd * a);
      ctx.beginPath(); ctx.ellipse(sd * 4, 16, 10, 19, -sd * 0.25, 0, TAU); ctx.fillStyle = fur; ctx.fill(); shadeOver(sd * 4, 16, 19);
      ctx.beginPath(); ctx.ellipse(sd * 7, 28, 6, 6, 0, 0, TAU); ctx.fillStyle = furL; ctx.fill();
      if (this.sticks) { // holding a drumstick
        ctx.strokeStyle = '#d9b07a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sd * 7, 28); ctx.lineTo(sd * 7 + sd * 10, 62); ctx.stroke();
        ctx.fillStyle = '#c98f4f'; ctx.beginPath(); ctx.arc(sd * 7 + sd * 10, 62, 4.5, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    // bow
    ctx.fillStyle = '#d63b45';
    ctx.beginPath(); ctx.moveTo(0, -66); ctx.quadraticCurveTo(-14, -76, -16, -64); ctx.quadraticCurveTo(-14, -56, 0, -66); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -66); ctx.quadraticCurveTo(14, -76, 16, -64); ctx.quadraticCurveTo(14, -56, 0, -66); ctx.fill();
    ctx.fillStyle = '#b12d36'; ctx.beginPath(); ctx.arc(0, -66, 4, 0, TAU); ctx.fill();
    // head
    ctx.save(); ctx.translate(0, -90); ctx.rotate(this.headTilt + this.wob * 0.1);
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.arc(sd * 22, -22, 11, 0, TAU); ctx.fillStyle = fur; ctx.fill(); shadeOver(sd * 22, -22, 11);
      ctx.beginPath(); ctx.arc(sd * 22, -21, 6, 0, TAU); ctx.fillStyle = furL; ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 28, 0, 0, TAU); ctx.fillStyle = fur; ctx.fill(); shadeOver(0, 0, 30);
    ctx.beginPath(); ctx.ellipse(0, 10, 14, 11, 0, 0, TAU); ctx.fillStyle = furL; ctx.fill();
    ctx.fillStyle = '#2a1a12';
    ctx.beginPath(); ctx.ellipse(0, 5, 5.5, 4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, 13); ctx.moveTo(0, 13); ctx.quadraticCurveTo(-4, 16, -7, 13); ctx.moveTo(0, 13); ctx.quadraticCurveTo(4, 16, 7, 13); ctx.stroke();
    for (const sd of [-1, 1]) {
      ctx.fillStyle = '#1a120c'; ctx.beginPath(); ctx.arc(sd * 11, -5, 4, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(sd * 11 - 1.4, -6.4, 1.4, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-2, 3.5, 2, 1, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.restore();
  }
}

// ===== wooden blocks =====
const BLOCK_DEFS = [
  { kind: 'arch', w: 100, h: 66, d: 56, col: '#e0b77c' },
  { kind: 'arch', w: 100, h: 66, d: 56, col: '#e0b77c' },
  { kind: 'tri', w: 100, h: 44, d: 50, col: '#e0574c' },
  { kind: 'cube', w: 40, h: 40, d: 40, col: '#4c8fe0' },
  { kind: 'cube', w: 40, h: 40, d: 40, col: '#f4c542' },
  { kind: 'bar', w: 22, h: 80, d: 26, col: '#5cbf6b' },
  { kind: 'bar', w: 22, h: 80, d: 26, col: '#f08a3c' },
  { kind: 'bar', w: 22, h: 80, d: 26, col: '#9a6ad6' },
  { kind: 'bar', w: 22, h: 80, d: 26, col: '#ef7fb0' },
  { kind: 'bar', w: 22, h: 80, d: 26, col: '#46b9c4' },
];
class Block {
  constructor(def, i) {
    Object.assign(this, def); this.i = i;
    this.x = 0; this.y = 0; this.hc = def.h / 2; this.rot = 0;
    this.vx = 0; this.vy = 0; this.vz = 0; this.vr = 0;
    this.phys = false; this.visible = false; this.pivot = null;
    this.restRot = 0;
  }
  get s() { return depthScale(this.y) * 0.9; }
  get sortY() { return this.y + this.sortBias; }
  get sortBias() { return this._bias || 0; }
  localPoly() {
    const w = this.w / 2, h = this.h / 2;
    if (this.kind === 'tri') return [[0, -h], [w, h], [-w, h]];
    return [[-w, -h], [w, -h], [w, h], [-w, h]];
  }
  lowest(rot) { // max y of rotated poly (local units)
    let m = -1e9;
    for (const [px, py] of this.localPoly()) { const y = px * Math.sin(rot) + py * Math.cos(rot); if (y > m) m = y; }
    return m;
  }
  update(dt) {
    if (!this.phys) return;
    this.vz -= 1700 * dt;
    this.x += this.vx * dt; this.y += this.vy * dt; this.hc += this.vz * dt * (1 / this.s);
    this.rot += this.vr * dt;
    // keep on the rug-ish floor area
    this.y = clamp(this.y, 668, 880);
    const low = this.lowest(this.rot);
    if (this.hc - low <= 0) {
      this.hc = low;
      if (this.vz < -120) { Sound.wood(this.x, Math.min(1, -this.vz / 600), this.kind === 'cube' ? 1.2 : 1); }
      this.vz = -this.vz * 0.25; if (Math.abs(this.vz) < 60) this.vz = 0;
      this.vx *= 0.55; this.vy *= 0.55; this.vr *= 0.5;
      // settle rotation to a stable face
      const q = Math.PI / 2;
      const target = Math.round(this.rot / q) * q;
      this.rot = lerp(this.rot, target, 0.25);
      if (Math.abs(this.vx) + Math.abs(this.vz) + Math.abs(this.vr) < 5) {
        this.rot = lerp(this.rot, target, 0.4);
        if (Math.abs(this.rot - target) < 0.01) { this.rot = target; this.vx = this.vy = this.vr = 0; this.phys = false; this.hc = this.lowest(this.rot); }
      }
    }
  }
  screenCenter() { const s = this.s; return { x: this.x, y: this.y - this.hc * s }; }
  draw(ctx) {
    if (!this.visible) return;
    const s = this.s;
    const ground = this.hc - this.lowest(this.rot);
    const sh = 1 / (1 + Math.max(0, ground) / 80);
    if (!this.onTopOf) softShadow(ctx, this.x + 6 * s, this.y + 2, (this.w * 0.6 + 8) * s * sh, 9 * s * sh, 0.3 * sh);
    const c = this.screenCenter();
    drawPrism(ctx, c.x, c.y, s, this.localPoly(), this.rot, this.d, this.col, this.kind === 'arch' && Math.abs(Math.sin(this.rot)) < 0.05 ? this : null);
  }
}
function drawPrism(ctx, cx, cy, s, poly0, rot, depth, col, arch) {
  const cs = Math.cos(rot), sn = Math.sin(rot);
  const F = poly0.map(([x, y]) => [cx + (x * cs - y * sn) * s, cy + (x * sn + y * cs) * s]);
  const dv = depthVec(cx, cy, depth * s);
  const B = F.map(([x, y]) => [x + dv.x, y + dv.y]);
  // side faces: front-facing w.r.t. depth vector are hidden behind the front face; visible ones face the dv direction
  const n = F.length;
  const faces = [];
  for (let i = 0; i < n; i++) {
    const a = F[i], b = F[(i + 1) % n];
    const ex = b[0] - a[0], ey = b[1] - a[1];
    // outward normal (polygon is clockwise in screen coords for our defs)
    const nx = ey, ny = -ex;
    const facingDv = nx * dv.x + ny * dv.y;
    faces.push({ i, a, b, facingDv, nx, ny });
  }
  // draw visible side faces
  for (const f of faces) {
    if (f.facingDv <= 0) continue;
    const q = [f.a, f.b, [f.b[0] + dv.x, f.b[1] + dv.y], [f.a[0] + dv.x, f.a[1] + dv.y]];
    const nl = Math.hypot(f.nx, f.ny) || 1;
    const lit = (-f.nx / nl) * 0.6 + (-f.ny / nl) * 0.8; // light from upper-left
    poly(ctx, q);
    ctx.fillStyle = shade(col, lit > 0 ? 0.25 * lit : 0.4 * lit - 0.12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1; ctx.stroke();
    if (arch && Math.abs(f.nx / nl - 1) < 0.2) {
      // end face with arch tunnel opening (right side)
      const t = (u, v) => [lerp(f.a[0], f.b[0], v) + dv.x * u, lerp(f.a[1], f.b[1], v) + dv.y * u];
      ctx.fillStyle = '#3b2412';
      ctx.beginPath();
      const m = t(0.5, 1);
      ctx.moveTo(...t(0.12, 1));
      for (let k = 0; k <= 12; k++) { const a = Math.PI - (k / 12) * Math.PI; const u = 0.5 + Math.cos(a) * 0.38; const v = 1 - Math.sin(a) * 0.62; ctx.lineTo(...t(u, v)); }
      ctx.closePath(); ctx.fill();
    }
  }
  // front face
  poly(ctx, F);
  const minx = Math.min(...F.map((p) => p[0])), maxx = Math.max(...F.map((p) => p[0]));
  const miny = Math.min(...F.map((p) => p[1])), maxy = Math.max(...F.map((p) => p[1]));
  const g = ctx.createLinearGradient(minx, miny, maxx, maxy);
  g.addColorStop(0, shade(col, 0.16)); g.addColorStop(1, shade(col, -0.1));
  ctx.fillStyle = g; ctx.fill();
  // grain
  ctx.save(); poly(ctx, F); ctx.clip();
  ctx.strokeStyle = 'rgba(80,40,10,0.10)'; ctx.lineWidth = 1;
  const gx = cx, gy = cy;
  for (let k = -3; k <= 3; k++) {
    ctx.beginPath();
    ctx.moveTo(gx - 80 * cs * s - k * 7 * sn * s, gy - 80 * sn * s + k * 7 * cs * s);
    ctx.quadraticCurveTo(gx - k * 7 * sn * s + 4, gy + k * 7 * cs * s - 3, gx + 80 * cs * s - k * 7 * sn * s, gy + 80 * sn * s + k * 7 * cs * s);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(F[0][0], F[0][1]); ctx.lineTo(F[1][0], F[1][1]); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; poly(ctx, F); ctx.stroke();
}

class BlockSet extends Toy {
  constructor(home) {
    super('blocks', home);
    this.pieces = BLOCK_DEFS.map((d, i) => new Block(d, i));
    this.crate = { x: home.x, y: home.y, inUse: true };
    this.dumped = false;
  }
  get height() { return 62; }
  get shadowW() { return 66; }
  drawAt(ctx, x, y, s) {
    if (this.dumped && this.state !== 'held') { drawCrate(ctx, x, y, s, null); return; }
    drawCrate(ctx, x, y, s, this.dumped ? null : this.pieces);
  }
  update(dt) {
    super.update(dt);
    for (const p of this.pieces) p.update(dt);
  }
  hitTest(x, y) {
    if (super.hitTest(x, y)) return true;
    return this.pieces.some((p) => p.visible && dist(x, y, p.x, p.y - p.hc * p.s) < 50 * p.s);
  }
}
function drawCrate(ctx, x, y, s, pieces) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = 118, h = 46, d = 40;
  const dv = depthVec(x, y, d);
  // back rim & inside
  ctx.fillStyle = '#9c7347';
  poly(ctx, [[-w / 2, -h], [w / 2, -h], [w / 2 + dv.x, -h + dv.y], [-w / 2 + dv.x, -h + dv.y]]); ctx.fill();
  if (pieces) {
    // colored block tops peeking out
    const tops = [['#e0574c', -40, 8], ['#4c8fe0', -14, 14], ['#f4c542', 8, 10], ['#5cbf6b', 26, 22], ['#9a6ad6', 40, 16], ['#e0b77c', -28, 18]];
    for (const [c, ox, hh] of tops) {
      ctx.fillStyle = shade(c, -0.05); rrect(ctx, ox - 9 + dv.x * 0.5, -h - hh + dv.y * 0.5, 18, hh + 8, 2); ctx.fill();
      ctx.fillStyle = shade(c, 0.25); ctx.fillRect(ox - 9 + dv.x * 0.5, -h - hh + dv.y * 0.5, 18, 4);
    }
  }
  // right side
  ctx.fillStyle = '#a77d4e';
  poly(ctx, [[w / 2, -h], [w / 2 + dv.x, -h + dv.y], [w / 2 + dv.x, dv.y], [w / 2, 0]]); ctx.fill();
  // front
  const g = ctx.createLinearGradient(0, -h, 0, 0);
  g.addColorStop(0, '#e9c995'); g.addColorStop(1, '#c69b63');
  ctx.fillStyle = g; ctx.fillRect(-w / 2, -h, w, h);
  ctx.strokeStyle = 'rgba(110,70,30,0.35)'; ctx.lineWidth = 1.5;
  for (let yy = -h + 15; yy < 0; yy += 15) { ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy); ctx.stroke(); }
  ctx.fillStyle = 'rgba(80,45,15,0.55)'; rrect(ctx, -16, -h + 7, 32, 8, 4); ctx.fill(); // hand hole
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(-w / 2, -h + 1); ctx.lineTo(w / 2, -h + 1); ctx.stroke();
  ctx.restore();
}

// ===== toy drum =====
class Drum extends Toy {
  constructor(home) {
    super('drum', home);
    this.hit = 0; this.sticksOn = true; this.bounceTop = 0;
  }
  get height() { return 64; }
  get shadowW() { return 56; }
  strike(v = 1) { this.hit = 1; Sound.drum(this.x, v); this.wobV += 3 * v; }
  update(dt) { super.update(dt); this.hit = Math.max(0, this.hit - dt * 3); }
  topY() { return this.anchor().y - 54 * this.s; }
  drawAt(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s * (1 - this.wob * 0.03));
    const R = 48, ry = 15, H = 54;
    // body
    const g = ctx.createLinearGradient(-R, 0, R, 0);
    g.addColorStop(0, '#f05b55'); g.addColorStop(0.3, '#d93a35'); g.addColorStop(0.8, '#a6231f'); g.addColorStop(1, '#7d1915');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-R, -H); ctx.lineTo(-R, 0); ctx.ellipse(0, 0, R, ry, 0, Math.PI, 0, true); ctx.lineTo(R, -H); ctx.closePath(); ctx.fill();
    // zigzag cord with tacks
    ctx.strokeStyle = '#fff8ea'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    const n = 7;
    for (let i = 0; i <= n * 2; i++) {
      const a = Math.PI - (i / (n * 2)) * Math.PI;
      const xx = Math.cos(a) * R, top = i % 2 === 0;
      const yy = (top ? -H + 6 : -4) + Math.sin(a) * ry;
      i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
    }
    ctx.stroke();
    for (let i = 0; i <= n * 2; i++) {
      const a = Math.PI - (i / (n * 2)) * Math.PI;
      const xx = Math.cos(a) * R, top = i % 2 === 0;
      const yy = (top ? -H + 6 : -4) + Math.sin(a) * ry;
      ctx.fillStyle = '#f2cd5c'; ctx.beginPath(); ctx.arc(xx, yy, 2.2, 0, TAU); ctx.fill();
    }
    // rims
    const rim = (yy) => {
      const rg = ctx.createLinearGradient(-R, 0, R, 0);
      rg.addColorStop(0, '#fff0b0'); rg.addColorStop(0.5, '#d9a930'); rg.addColorStop(1, '#8c6512');
      ctx.strokeStyle = rg; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, yy, R, ry, 0, 0, Math.PI); ctx.stroke();
    };
    rim(-2); rim(-H + 3);
    // top skin
    const sg = ctx.createRadialGradient(-14, -H - 5, 2, 0, -H, R);
    sg.addColorStop(0, '#fffdf6'); sg.addColorStop(0.8, '#efe6d3'); sg.addColorStop(1, '#d6c8ad');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(0, -H, R, ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#c99a2e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -H, R, ry, 0, 0, TAU); ctx.stroke();
    if (this.hit > 0) { // ripple
      const k = 1 - this.hit;
      ctx.strokeStyle = `rgba(150,120,80,${0.5 * this.hit})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -H, R * 0.9 * k + 4, ry * 0.9 * k + 1.5, 0, 0, TAU); ctx.stroke();
    }
    if (this.sticksOn) {
      ctx.strokeStyle = '#d9b07a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-34, -H - 8); ctx.lineTo(30, -H + 4); ctx.moveTo(-30, -H + 6); ctx.lineTo(34, -H - 6); ctx.stroke();
      ctx.fillStyle = '#c98f4f';
      ctx.beginPath(); ctx.arc(30, -H + 4, 5, 0, TAU); ctx.arc(34, -H - 6, 5, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
}

// ===== beach-style rubber ball =====
class Ball extends Toy {
  constructor(home) {
    super('ball', home);
    this.rot = 0; this.vx = 0; this.vy = 0; this.vz = 0; this.phys = false; this.squash = 0; this.inCar = null;
    this.bounds = { x0: 230, x1: 1370, y0: 668, y1: 880 };
  }
  get height() { return 64; }
  get shadowW() { return 36; }
  get R() { return 31; }
  update(dt) {
    super.update(dt);
    this.squash = approach(this.squash, 0, 10, dt);
    if (!this.phys || this.state !== 'rug') return;
    this.vz -= 1900 * dt;
    this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt;
    this.rot += (this.vx * dt) / (this.R * this.s);
    const b = this.bounds;
    if (this.x < b.x0) { this.x = b.x0; this.vx = Math.abs(this.vx) * 0.6; Sound.bounce(this.x, 0.3); }
    if (this.x > b.x1) { this.x = b.x1; this.vx = -Math.abs(this.vx) * 0.6; Sound.bounce(this.x, 0.3); }
    if (this.y < b.y0) { this.y = b.y0; this.vy = Math.abs(this.vy) * 0.6; }
    if (this.y > b.y1) { this.y = b.y1; this.vy = -Math.abs(this.vy) * 0.6; }
    if (this.z <= 0) {
      this.z = 0;
      if (this.vz < -90) { Sound.bounce(this.x, -this.vz / 900); this.squash = Math.min(0.35, -this.vz / 2500); }
      this.vz = -this.vz * 0.62; if (this.vz < 60) this.vz = 0;
      const fr = Math.exp(-0.9 * dt * 60 * 0.05);
      this.vx *= fr; this.vy *= fr;
    }
    if (this.z === 0 && this.vz === 0) { this.vx *= Math.exp(-0.8 * dt); this.vy *= Math.exp(-0.8 * dt); }
  }
  drawInCar(ctx, fx) {
    ctx.save(); ctx.scale(1 / fx, 1);
    drawBall(ctx, 0, -44, 0.85, this.rot, 0);
    ctx.restore();
  }
  drawAt(ctx, x, y, s) { drawBall(ctx, x, y - this.R * s, s, this.rot, this.squash); }
}
function drawBall(ctx, x, y, s, rot, squash) {
  const R = 31;
  ctx.save(); ctx.translate(x, y + R * s * squash * 0.5); ctx.scale(s * (1 + squash * 0.5), s * (1 - squash * 0.5));
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
  const cols = ['#e8423f', '#ffffff', '#f7c331', '#ffffff', '#3d8fe0', '#ffffff'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = cols[i];
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R + 2, rot + (i * TAU) / 6, rot + ((i + 1) * TAU) / 6); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#f2f2f2'; ctx.beginPath(); ctx.arc(0, 0, R * 0.2, 0, TAU); ctx.fill();
  // spherical shading
  const g = ctx.createRadialGradient(-R * 0.4, -R * 0.45, R * 0.1, 0, 0, R * 1.05);
  g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(0.85, 'rgba(0,0,0,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = g; ctx.fillRect(-R, -R, R * 2, R * 2);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(-R * 0.42, -R * 0.46, R * 0.16, R * 0.1, -0.7, 0, TAU); ctx.fill();
  ctx.restore();
}

// ===== feather (tickling) =====
const Feather = {
  sprite: null,
  make() {
    const c = document.createElement('canvas'); c.width = 200; c.height = 70;
    const g = c.getContext('2d');
    g.translate(10, 35);
    const r = mulberry32(3);
    for (let i = 0; i < 70; i++) {
      const t = i / 70, x = t * 175;
      const wv = Math.sin(t * Math.PI) * 26 * (t < 0.12 ? t / 0.12 : 1);
      for (const sd of [-1, 1]) {
        g.strokeStyle = `rgba(${255},${230 + r() * 25},${235 + r() * 20},${0.55 + r() * 0.35})`;
        g.lineWidth = 1.3;
        g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 10, sd * wv * 0.5, x + 18 + r() * 4, sd * wv);
        g.stroke();
      }
    }
    g.fillStyle = 'rgba(255,180,200,0.25)';
    g.beginPath(); g.ellipse(120, 0, 55, 16, 0, 0, TAU); g.fill();
    g.strokeStyle = '#f3e7dc'; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-6, 0); g.lineTo(182, 0); g.stroke();
    this.sprite = c;
  },
  draw(ctx, x, y, ang, a, s = 1) {
    if (!this.sprite) this.make();
    if (a < 0.01) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s * 0.6, s * 0.6);
    ctx.drawImage(this.sprite, -10, -35);
    ctx.restore();
  },
};
