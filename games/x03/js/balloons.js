'use strict';
// ---------- garland, hanging balloons, the big bell & its ribbon ----------
const Garland = {
  pts: [], N: 49, hook: { x: 800, y: 30 },
  balloons: [],
  bell: null, ribbon: [], ribbonLen: 236, ribbonSeg: 16,
  grabbed: null, // function returning {x,y} while held
  lightsOn: 0, dance: 0, jingle: 0, t: 0, glint: 0,
  init() {
    const L = { x: 40, y: 84 }, R = { x: 1560, y: 84 };
    this.left = L; this.right = R;
    for (let i = 0; i < this.N; i++) {
      const f = i / (this.N - 1);
      const x = lerp(L.x, R.x, f), y = lerp(L.y, R.y, f) + Math.sin(f * Math.PI * 2) ** 2 * 30;
      this.pts.push({ x, y, px: x, py: y, w: 0 });
    }
    // segment length gives some sag
    this.seg = ((R.x - L.x) / (this.N - 1)) * 1.022;
    this.mid = Math.floor(this.N / 2);
    // bell: verlet point
    const bx = this.hook.x, by = this.hook.y + 84;
    this.bell = { x: bx, y: by, px: bx, py: by, rest: 84, r: 30, ang: 0, angV: 0 };
    for (let i = 0; i < this.ribbonSeg; i++) {
      const y = by + this.bell.r + (i * this.ribbonLen) / (this.ribbonSeg - 1);
      this.ribbon.push({ x: bx, y, px: bx, py: y });
    }
    const cols = ['#e8423f', '#f7c331', '#3d8fe0', '#f27fb0', '#4dbb6a', '#ff8a3d', '#9b6be0', '#f7c331', '#e8423f', '#3d8fe0'];
    const idx = [3, 8, 15, 21, 27, 33, 40, 45];
    idx.forEach((pi, k) => {
      const r = rand(33, 39);
      this.balloons.push({ pi, col: cols[k % cols.length], r, len: 6 + r * 1.15 + rand(0, 6), th: rand(-0.1, 0.1), om: 0, ph: rand(0, TAU), vx: 0, vy: 0, ax: 0, ay: 0, lx: 0, ly: 0, squash: 0, seed: Math.random() * 100 });
      this.pts[pi].w = 1.6;
    });
    this.bulbs = [];
    const bc = ['#fff2c0', '#ffd08a', '#ffb3c8', '#bfe3ff', '#fff2c0', '#c9f5c0'];
    for (let i = 1; i < this.N - 1; i += 2) if (Math.abs(i - this.mid) > 1) this.bulbs.push({ i, col: bc[i % bc.length], ph: rand(0, TAU) });
  },
  ringPos() {
    const b = this.bell, dx = b.x - this.hook.x, dy = b.y - this.hook.y, d = Math.hypot(dx, dy) || 1;
    return { x: b.x - (dx / d) * b.r * 0.95, y: b.y - (dy / d) * b.r * 0.95, dx: dx / d, dy: dy / d };
  },
  bellBottom() {
    const b = this.bell, rp = this.ringPos();
    return { x: b.x + rp.dx * b.r * 0.9, y: b.y + rp.dy * b.r * 0.9 };
  },
  stretch() { const b = this.bell; return Math.hypot(b.x - this.hook.x, b.y - this.hook.y) - b.rest; },
  update(dt) {
    this.t += dt;
    const sdt = Math.min(dt, 1 / 30);
    const steps = 2, h = sdt / steps;
    for (let s = 0; s < steps; s++) this.step(h);
    // balloons as pendulums hanging from rope points
    for (const b of this.balloons) {
      const p = this.pts[b.pi];
      const vx = (p.x - b.lx) / sdt, vy = (p.y - b.ly) / sdt;
      if (b.lx !== 0) { b.ax = lerp(b.ax, (vx - b.vx) / sdt, 0.5); b.ay = lerp(b.ay, (vy - b.vy) / sdt, 0.5); }
      b.vx = vx; b.vy = vy; b.lx = p.x; b.ly = p.y;
      const g = 520;
      const air = noise1(this.t * 0.25 + b.seed) * 0.55 + Math.sin(this.t * 0.7 + b.ph) * 0.12;
      const danceF = this.dance * Math.sin(this.t * 2.6) * 2.2;
      let acc = (-clamp(b.ax, -4000, 4000) * Math.cos(b.th) - (g - clamp(b.ay, -4000, 4000)) * Math.sin(b.th)) / b.len;
      acc += air + danceF - b.om * 0.9;
      b.om += acc * sdt;
      b.th += b.om * sdt;
      b.th = clamp(b.th, -1.3, 1.3);
      b.squash = approach(b.squash, 0, 6, sdt);
    }
    // bell angle for drawing
    const rp = this.ringPos();
    this.bell.ang = Math.atan2(rp.dx, rp.dy) * -1;
    this.jingle = approach(this.jingle, 0, 2.2, sdt);
    this.glint = approach(this.glint, 0, 1.5, sdt);
  },
  step(h) {
    const P = this.pts, g = 900;
    for (let i = 1; i < P.length - 1; i++) {
      const p = P[i];
      if (i === this.mid) continue;
      const vx = (p.x - p.px) * 0.985, vy = (p.y - p.py) * 0.985;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + g * (1 + p.w) * h * h;
    }
    // bell point: spring to hook + gravity
    const b = this.bell;
    {
      const vx = (b.x - b.px) * 0.992, vy = (b.y - b.py) * 0.992;
      b.px = b.x; b.py = b.y;
      const dx = b.x - this.hook.x, dy = b.y - this.hook.y, d = Math.hypot(dx, dy) || 1;
      const ext = d - b.rest;
      const k = 260;
      const fx = (-k * ext * dx) / d, fy = (-k * ext * dy) / d + 900;
      b.x += vx + fx * h * h; b.y += vy + fy * h * h;
    }
    // ribbon
    const Rb = this.ribbon;
    for (let i = 0; i < Rb.length; i++) {
      const p = Rb[i];
      const vx = (p.x - p.px) * 0.98, vy = (p.y - p.py) * 0.98;
      p.px = p.x; p.py = p.y;
      p.x += vx + Math.sin(this.t * 1.3 + i * 0.4) * 0.02; p.y += vy + 900 * h * h;
    }
    const segR = this.ribbonLen / (Rb.length - 1);
    for (let it = 0; it < 10; it++) {
      // rope ends
      P[0].x = this.left.x; P[0].y = this.left.y; P[P.length - 1].x = this.right.x; P[P.length - 1].y = this.right.y;
      const rp = this.ringPos();
      P[this.mid].x = rp.x; P[this.mid].y = rp.y;
      for (let i = 0; i < P.length - 1; i++) this.constrain(P[i], P[i + 1], this.seg, i === 0 || i === this.mid ? 0 : 0.5, i + 1 === P.length - 1 || i + 1 === this.mid ? 0 : 0.5);
      // ribbon attached to bell bottom
      const bb = this.bellBottom();
      Rb[0].x = bb.x; Rb[0].y = bb.y;
      for (let i = 0; i < Rb.length - 1; i++) {
        const last = i + 1 === Rb.length - 1;
        if (last && this.grabbed) {
          const gp = this.grabbed();
          Rb[i + 1].x = gp.x; Rb[i + 1].y = gp.y;
          // pull the bell down via chain
          this.constrain(Rb[i], Rb[i + 1], segR, 0.5, 0);
        } else this.constrain(Rb[i], Rb[i + 1], segR, i === 0 ? 0 : 0.5, 0.5);
      }
      if (this.grabbed) {
        // the ribbon is held: drag the bell toward the hand along the ribbon (back-propagate)
        for (let i = Rb.length - 2; i >= 1; i--) this.constrain(Rb[i], Rb[i + 1], segR, 1, 0);
        const d = dist(Rb[0].x, Rb[0].y, Rb[1].x, Rb[1].y);
        if (d > segR) {
          const k = (d - segR) / d;
          b.x += (Rb[1].x - Rb[0].x) * k * 0.6; b.y += (Rb[1].y - Rb[0].y) * k * 0.6;
        }
        // max stretch of bell cord
        const dx = b.x - this.hook.x, dy = b.y - this.hook.y, dd = Math.hypot(dx, dy);
        const mx = b.rest + 70;
        if (dd > mx) { b.x = this.hook.x + (dx / dd) * mx; b.y = this.hook.y + (dy / dd) * mx; }
      }
    }
  },
  constrain(a, b, len, wa, wb) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.0001;
    if (d <= len && len === this.seg) return; // rope: only resist stretching
    const diff = (d - len) / d;
    const s = wa + wb || 1;
    a.x += dx * diff * (wa / s); a.y += dy * diff * (wa / s);
    b.x -= dx * diff * (wb / s); b.y -= dy * diff * (wb / s);
  },
  // the big moment: everyone sways together
  swayAll(power = 1) {
    const dir = Math.random() < 0.5 ? -1 : 1;
    for (const b of this.balloons) { b.om += dir * 2.6 * power; b.squash = 0.2 * power; }
    for (let i = 1; i < this.N - 1; i++) { if (i === this.mid) continue; this.pts[i].py -= 7 * power * Math.sin((i / (this.N - 1)) * Math.PI); }
    this.jingle = 1;
  },
  bop(b, dir) {
    b.om += dir * rand(1.6, 2.4);
    b.squash = 0.25;
    Sound.squeak(this.pts[b.pi].x);
  },
  balloonPos(b) {
    const p = this.pts[b.pi];
    return { x: p.x + Math.sin(b.th) * b.len, y: p.y + Math.cos(b.th) * b.len };
  },
  hitBalloon(x, y) {
    let best = null, bd = 1e9;
    for (const b of this.balloons) {
      const c = this.balloonPos(b), d = dist(x, y, c.x, c.y);
      if (d < b.r * 1.5 && d < bd) { bd = d; best = b; }
    }
    return best;
  },
  hitBell(x, y) {
    const b = this.bell;
    if (dist(x, y, b.x, b.y) < 70) return true;
    for (const p of this.ribbon) if (dist(x, y, p.x, p.y) < 40) return true;
    return false;
  },

  // ---------- drawing ----------
  drawRope(ctx) {
    const P = this.pts;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(60,40,30,0.18)'; ctx.lineWidth = 3;
    ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p.x + 4, p.y + 8) : ctx.moveTo(p.x + 4, p.y + 8))); ctx.stroke();
    ctx.strokeStyle = '#d9cfc0'; ctx.lineWidth = 2.2;
    ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    // little pennant flags between balloons (fabric bunting) for a festive room
    for (let i = 1; i < P.length - 2; i += 2) {
      if (Math.abs(i - this.mid) < 3) continue;
      if (this.balloons.some((b) => Math.abs(b.pi - i) < 2)) continue;
      const a = P[i], b = P[i + 1];
      const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
      const col = ['#f3a6b5', '#a6d3f3', '#f7dd8a', '#b9e3b0'][i % 4];
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(cx + Math.sin(this.t + i) * 2, cy + 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(b.x, b.y); ctx.lineTo(cx + Math.sin(this.t + i) * 2, cy + 26); ctx.closePath(); ctx.fill();
    }
    // fairy-light bulbs
    for (const bl of this.bulbs) {
      const p = P[bl.i];
      const x = p.x, y = p.y + 9;
      ctx.fillStyle = '#5b5b55'; ctx.fillRect(x - 2, y - 7, 4, 5);
      const on = this.lightsOn * (0.75 + 0.25 * Math.sin(this.t * 3 + bl.ph));
      const g = ctx.createRadialGradient(x - 1, y - 1, 0.5, x, y, 5);
      if (on > 0.02) { g.addColorStop(0, '#ffffff'); g.addColorStop(1, bl.col); }
      else { g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(200,200,190,0.55)'); }
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y + 1, 3.6, 5, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  },
  drawBalloons(ctx) {
    for (const b of this.balloons) this.drawBalloon(ctx, b);
  },
  drawBalloon(ctx, b) {
    const p = this.pts[b.pi];
    const c = this.balloonPos(b);
    const ang = -b.th;
    // string from rope to knot
    const knot = { x: p.x + Math.sin(b.th) * (b.len - b.r * 1.15), y: p.y + Math.cos(b.th) * (b.len - b.r * 1.15) };
    ctx.strokeStyle = 'rgba(240,240,240,0.85)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo((p.x + knot.x) / 2 + Math.sin(this.t * 2 + b.ph) * 2, (p.y + knot.y) / 2, knot.x, knot.y); ctx.stroke();
    ctx.save();
    ctx.translate(c.x, c.y); ctx.rotate(ang);
    const sq = b.squash * Math.sin(this.t * 25);
    ctx.scale(1 + sq * 0.15, 1 - sq * 0.12);
    const r = b.r;
    // hanging balloon: knot on top (y negative), round bulk below
    const shape = () => {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.12);
      ctx.bezierCurveTo(r * 0.55, -r * 1.05, r * 1.02, -r * 0.4, r * 1.0, r * 0.12);
      ctx.bezierCurveTo(r * 0.98, r * 0.7, r * 0.55, r * 1.04, 0, r * 1.05);
      ctx.bezierCurveTo(-r * 0.55, r * 1.04, -r * 0.98, r * 0.7, -r * 1.0, r * 0.12);
      ctx.bezierCurveTo(-r * 1.02, -r * 0.4, -r * 0.55, -r * 1.05, 0, -r * 1.12);
      ctx.closePath();
    };
    // light comes from upper-left in world space; compensate rotation
    const la = -2.3 - ang;
    const lx = Math.cos(la) * r * 0.45, ly = Math.sin(la) * r * 0.45;
    const g = ctx.createRadialGradient(lx, ly, r * 0.1, 0, 0, r * 1.15);
    g.addColorStop(0, shade(b.col, 0.45)); g.addColorStop(0.45, b.col); g.addColorStop(0.85, shade(b.col, -0.35)); g.addColorStop(1, shade(b.col, -0.5));
    shape(); ctx.fillStyle = g; ctx.fill();
    // translucent glow (light passing through on far side)
    const g2 = ctx.createRadialGradient(-lx * 1.1, -ly * 1.1, 1, -lx * 1.1, -ly * 1.1, r * 0.6);
    g2.addColorStop(0, rgba(b.col, 0.0)); g2.addColorStop(0.5, 'rgba(255,255,255,0.10)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g2; ctx.fill();
    // specular highlights
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(lx * 1.05, ly * 1.05, r * 0.16, r * 0.3, la + Math.PI / 2, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(lx * 0.4 + r * 0.05, ly * 1.5, r * 0.07, r * 0.1, 0, 0, TAU); ctx.fill();
    // knot (at top)
    ctx.fillStyle = shade(b.col, -0.25);
    ctx.beginPath(); ctx.moveTo(-r * 0.12, -r * 1.24); ctx.lineTo(r * 0.12, -r * 1.24); ctx.lineTo(r * 0.05, -r * 1.09); ctx.lineTo(-r * 0.05, -r * 1.09); ctx.closePath(); ctx.fill();
    ctx.restore();
  },
  drawBell(ctx) {
    const b = this.bell, hk = this.hook;
    const rp = this.ringPos();
    // cord from hook to ring
    ctx.strokeStyle = '#b5332f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hk.x, hk.y); ctx.lineTo(rp.x, rp.y); ctx.stroke();
    // ceiling hook
    ctx.fillStyle = '#c7a24f'; ctx.beginPath(); ctx.arc(hk.x, hk.y, 5, 0, TAU); ctx.fill();
    // ribbon (red & white twisted cord)
    const Rb = this.ribbon;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(50,20,10,0.15)'; ctx.lineWidth = 7;
    ctx.beginPath(); Rb.forEach((p, i) => (i ? ctx.lineTo(p.x + 6, p.y + 4) : ctx.moveTo(p.x + 6, p.y + 4))); ctx.stroke();
    ctx.strokeStyle = '#d63b36'; ctx.lineWidth = 7;
    ctx.beginPath(); Rb.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    ctx.strokeStyle = '#fff5ef'; ctx.lineWidth = 2.4; ctx.setLineDash([5, 7]);
    ctx.beginPath(); Rb.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    ctx.setLineDash([]);
    // tassel
    const e = Rb[Rb.length - 1], e2 = Rb[Rb.length - 2];
    const ta = Math.atan2(e.x - e2.x, e.y - e2.y);
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(-ta);
    ctx.fillStyle = '#c9a646'; rrect(ctx, -6, -4, 12, 10, 3); ctx.fill();
    for (let i = -5; i <= 5; i++) {
      ctx.strokeStyle = i % 2 ? '#e0453f' : '#c23431'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(i * 0.9, 5); ctx.quadraticCurveTo(i * 1.6, 18, i * 2 + Math.sin(this.t * 3 + i) * 1.2, 30); ctx.stroke();
    }
    ctx.restore();
    // bell body
    const shake = this.jingle * Math.sin(this.t * 38) * 0.12;
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang + shake);
    const r = b.r;
    // ring on top
    ctx.strokeStyle = '#b8902f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -r - 4, 7, 0, TAU); ctx.stroke();
    // sphere
    const g = ctx.createRadialGradient(-r * 0.4, -r * 0.45, 2, 0, 0, r * 1.05);
    g.addColorStop(0, '#fff7d0'); g.addColorStop(0.25, '#f4d36d'); g.addColorStop(0.6, '#c99a2e'); g.addColorStop(0.9, '#7b5a14'); g.addColorStop(1, '#5e430c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    // equator band
    ctx.strokeStyle = 'rgba(120,85,20,0.7)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, -2, r * 0.98, r * 0.22, 0, 0, Math.PI); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,190,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, -4, r * 0.98, r * 0.22, 0, 0.2, Math.PI - 0.2); ctx.stroke();
    // slit + holes (jingle bell)
    ctx.fillStyle = '#2c1f08';
    ctx.beginPath(); ctx.arc(-r * 0.42, r * 0.42, 4.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.42, r * 0.42, 4.5, 0, TAU); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#2c1f08';
    ctx.beginPath(); ctx.moveTo(-r * 0.42, r * 0.42); ctx.quadraticCurveTo(0, r * 0.62, r * 0.42, r * 0.42); ctx.stroke();
    // reflections of the room (window)
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.42, r * 0.16, r * 0.1, -0.7, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,250,220,0.35)';
    ctx.beginPath(); ctx.ellipse(r * 0.45, r * 0.05, r * 0.08, r * 0.25, 0.3, 0, TAU); ctx.fill();
    ctx.restore();
    // glint sparkle when it's waiting to be rung
    const gl = this.glint;
    if (gl > 0.02) {
      const k = 0.5 + 0.5 * Math.sin(this.t * 6);
      drawStar(ctx, b.x - 14, b.y - 16, 16 * gl * k, `rgba(255,255,240,${0.9 * gl})`);
      drawStar(ctx, b.x + 18, b.y + 6, 9 * gl * (1 - k), `rgba(255,255,240,${0.8 * gl})`);
    }
  },
};

function drawStar(ctx, x, y, s, col) {
  if (s < 0.5) return;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, rr = i % 2 ? s * 0.22 : s;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fill();
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.8);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s * 0.8, 0, TAU); ctx.fill();
  ctx.restore();
}
