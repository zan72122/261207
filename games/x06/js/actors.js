'use strict';
/* ---------- 空気砲の箱・綿玉・風の輪・舞う白いかけら・カーテン・光 ---------- */

const Box = {
  x: 0, z0: 6, w: 32, h: 19, d: 26,
  sq: 0, sv: 0, c: 0.32, hop: 0, hv: 0,
  hit(k) {
    this.sv -= 9 * (k || 1);
    this.hv += 18 * (k || 1) * 0.3;
  },
  update(dt) {
    const a = -this.sq * 260 - this.sv * 11;
    this.sv += a * dt; this.sq += this.sv * dt;
    this.hv -= 300 * dt; this.hop += this.hv * dt;
    if (this.hop < 0) { this.hop = 0; this.hv = 0; }
  },
  holeCenter() { return { x: this.x, y: this.h * 0.45, z: this.z0 + this.d + 0.5 }; },
  draw(g, t) {
    const c = this.c;
    const sq = this.sq; // 正: ふくらむ / 負: つぶれる
    const breathe = Math.sin(t * 1.6) * 0.15;
    const hh = this.h * (1 + sq * 0.05) + breathe + this.hop;
    const ww = this.w * (1 - sq * 0.03);
    const x0 = this.x - ww / 2, x1 = this.x + ww / 2, z0 = this.z0, z1 = this.z0 + this.d;
    const y0 = this.hop;
    // 影
    fillSoftEllipse(g, groundEllipse(this.x, z0 + this.d * 0.4, this.w * 0.85), [40, 25, 15], 0.4, [[0.6, 0.7]]);
    const dent = Math.max(0, -sq) * 3.5;
    // 手前の面
    const A = proj(x0, y0, z0), B = proj(x1, y0, z0), C = proj(x1, hh, z0), D = proj(x0, hh, z0);
    const Cm = proj(this.x, hh - dent * 0.6, z0 + dent);
    g.beginPath();
    g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.lineTo(C.x, C.y);
    g.quadraticCurveTo(Cm.x, Cm.y, D.x, D.y); g.closePath();
    const fg = g.createLinearGradient(0, D.y, 0, A.y);
    fg.addColorStop(0, tc([188, 142, 92], c)); fg.addColorStop(1, tc([160, 116, 72], c));
    g.fillStyle = fg; g.fill();
    // 段ボールの波目
    g.save(); g.clip();
    g.strokeStyle = tc([140, 100, 60], c, 0.12); g.lineWidth = Math.max(1, A.s * 0.25);
    for (let x = x0 + 1.5; x < x1; x += 1.6) { const p = proj(x, y0, z0), q = proj(x, hh, z0); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); }
    // クレヨンで描いた花（箱の正面）
    const fc = proj(this.x + 7, y0 + hh * 0.55, z0);
    const s = fc.s;
    g.lineCap = 'round';
    g.strokeStyle = tc([60, 150, 70], c, 0.9); g.lineWidth = 0.9 * s;
    g.beginPath(); g.moveTo(fc.x, fc.y + 9 * s); g.lineTo(fc.x, fc.y); g.stroke();
    g.beginPath(); g.moveTo(fc.x, fc.y + 6 * s); g.quadraticCurveTo(fc.x - 4 * s, fc.y + 4 * s, fc.x - 5 * s, fc.y + 6.5 * s); g.stroke();
    g.strokeStyle = tc([240, 90, 140], c, 0.95); g.lineWidth = 1.1 * s;
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      g.beginPath(); g.ellipse(fc.x + Math.cos(a) * 2.6 * s, fc.y + Math.sin(a) * 2.6 * s, 1.7 * s, 1.1 * s, a, 0, TAU); g.stroke();
    }
    g.fillStyle = tc([255, 200, 40], c); g.beginPath(); g.arc(fc.x, fc.y, 1.3 * s, 0, TAU); g.fill();
    // クレヨンのおひさま
    const sn = proj(this.x - 8, y0 + hh * 0.62, z0);
    g.fillStyle = tc([255, 196, 40], c, 0.95);
    g.beginPath(); g.arc(sn.x, sn.y, 2.3 * s, 0, TAU); g.fill();
    g.strokeStyle = tc([255, 160, 30], c, 0.95); g.lineWidth = 0.8 * s;
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU + 0.2;
      g.beginPath(); g.moveTo(sn.x + Math.cos(a) * 3.1 * s, sn.y + Math.sin(a) * 3.1 * s);
      g.lineTo(sn.x + Math.cos(a) * 4.6 * s, sn.y + Math.sin(a) * 4.6 * s); g.stroke();
    }
    g.restore();
    // 上の面
    const E = proj(x0, hh, z1), F = proj(x1, hh, z1);
    const mid = proj(this.x, hh - dent, (z0 + z1) / 2);
    g.beginPath();
    g.moveTo(D.x, D.y); g.quadraticCurveTo(Cm.x, Cm.y, C.x, C.y); g.lineTo(F.x, F.y); g.lineTo(E.x, E.y); g.closePath();
    const tg = g.createLinearGradient(0, E.y, 0, D.y);
    tg.addColorStop(0, tc([214, 172, 118], c)); tg.addColorStop(1, tc([200, 156, 104], c));
    g.fillStyle = tg; g.fill();
    if (dent > 0.05) {
      const dg = g.createRadialGradient(mid.x, mid.y, 0, mid.x, mid.y, (F.x - E.x) * 0.5);
      dg.addColorStop(0, `rgba(80,50,20,${0.25 * dent / 3.5})`); dg.addColorStop(1, 'rgba(80,50,20,0)');
      g.fillStyle = dg; g.fill();
    }
    // ふたの合わせ目とガムテープ
    const tw = 2.6;
    const T = [proj(this.x - tw, hh, z0), proj(this.x + tw, hh, z0), proj(this.x + tw, hh, z1), proj(this.x - tw, hh, z1)];
    polyPath(g, T); g.fillStyle = tc([222, 190, 140], c, 0.9); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1; g.stroke();
    const s1 = proj(this.x, hh, z0), s2 = proj(this.x, hh, z1);
    g.strokeStyle = tc([150, 110, 70], c, 0.5); g.lineWidth = 1;
    g.beginPath(); g.moveTo(s1.x, s1.y); g.lineTo(s2.x, s2.y); g.stroke();
    // 輪郭
    g.strokeStyle = tc([120, 84, 50], c, 0.55); g.lineWidth = Math.max(1, A.s * 0.18);
    g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(D.x, D.y); g.lineTo(E.x, E.y); g.lineTo(F.x, F.y); g.lineTo(C.x, C.y); g.lineTo(B.x, B.y); g.stroke();
  },
  screenRect() {
    const D = proj(this.x - this.w / 2, this.h, this.z0), F = proj(this.x + this.w / 2, this.h, this.z0 + this.d), B = proj(this.x + this.w / 2, 0, this.z0);
    return { x0: D.x, x1: B.x, y0: F.y, y1: B.y };
  }
};

/* ---------- 綿玉 ---------- */
const BALL_START = { x: 0, z: 62 };
const LIFT_Z = 122;
function pathX(z) {
  const t = clamp((z - BALL_START.z) / (LIFT_Z - BALL_START.z), 0, 1);
  return lerp(0, Pot.x - 2, smooth(t)) + 7 * Math.sin(t * Math.PI * 1.6);
}

const Ball = {
  x: BALL_START.x, z: BALL_START.z, y: 0, vx: 0, vz: 0, vy: 0, r: 5.0,
  rotA: 0, rotB: 0, state: 'roll', lift: null, fibers: null, lastTrail: null,
  init() {
    const rnd = mulberry32(31);
    this.fibers = [];
    for (let i = 0; i < 150; i++) {
      const u = rnd() * 2 - 1, a = rnd() * TAU, q = Math.sqrt(1 - u * u);
      const p = [q * Math.cos(a), u, q * Math.sin(a)];
      // 接線方向
      let tx = -p[2], ty = rnd() - 0.5, tz = p[0];
      const dd = tx * p[0] + ty * p[1] + tz * p[2];
      tx -= dd * p[0]; ty -= dd * p[1]; tz -= dd * p[2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      this.fibers.push({ p, t: [tx / tl, ty / tl, tz / tl], L: 0.25 + rnd() * 0.45, ph: rnd() * TAU, w: 0.5 + rnd() });
    }
    this.lastTrail = { x: this.x, z: this.z };
  },
  push(k) {
    if (this.state !== 'roll') return false;
    if (this.z >= LIFT_Z - 2) {
      this.startLift();
      return true;
    }
    const tx = pathX(this.z + 16);
    this.vz += 30 * k;
    this.vx += (tx - this.x) * 1.9 * k + R(-1.5, 1.5);
    this.vy = 16 * k;
    return false;
  },
  startLift() {
    this.state = 'lift';
    this.lift = { t: 0, x: this.x, y: this.y, z: this.z, dur: 1.55 };
  },
  update(dt, t) {
    if (this.state === 'roll' || this.state === 'rest') {
      const sp = Math.hypot(this.vx, this.vz);
      const f = Math.exp(-dt * 2.1);
      this.vx *= f; this.vz *= f;
      // 空気のゆらぎで、ほんの少し揺れる
      const nx = this.x + this.vx * dt, nz = this.z + this.vz * dt;
      this.rotA += (nz - this.z) / this.r;
      this.rotB -= (nx - this.x) / this.r;
      this.x = clamp(nx, TABLE.x0 + 6, TABLE.x1 - 6);
      this.z = Math.min(nz, this.state === 'rest' ? Pot.z - Pot.rTop - this.r - 2 : LIFT_Z + 4);
      this.vy -= 260 * dt; this.y += this.vy * dt;
      if (this.y < 0) { this.y = 0; this.vy = Math.abs(this.vy) > 8 ? -this.vy * 0.25 : 0; }
      // 転がった跡の白も少し払う
      if (sp > 3 && Math.hypot(this.x - this.lastTrail.x, this.z - this.lastTrail.z) > 2.2) {
        Scene.addBrush(this.x, this.z, 5.5, 0.35);
        this.lastTrail = { x: this.x, z: this.z };
        if (Math.random() < 0.5) Parts.spawnFluff(this.x + R(-3, 3), 0.5, this.z + R(-3, 3), R(-10, 10), R(4, 14), R(-6, 10), 0.7);
      }
    } else if (this.state === 'lift') {
      const L = this.lift;
      L.t += dt;
      const e = smooth(L.t / L.dur);
      const tg = Pot.centerTarget(t);
      this.x = lerp(L.x, tg.x, e);
      this.z = lerp(L.z, tg.z, e);
      this.y = lerp(L.y, tg.y - this.r, e) + Math.sin(Math.PI * e) * 22;
      this.rotA += dt * 4;
      if (L.t >= L.dur) { this.state = 'nest'; this.nestT = 0; G.startFinale(); }
    } else if (this.state === 'nest') {
      // 花が開くと、ふわっと持ち上がって手前に降りてくる
      this.nestT += dt;
      const tg = Pot.centerTarget(t);
      const k = smooth((this.nestT - 0.2) / 2.2);
      const restZ = Pot.z - Pot.rTop - this.r - 3.5, restX = Pot.x - 3;
      this.x = lerp(tg.x, restX, k);
      this.z = lerp(tg.z, restZ, k);
      this.y = lerp(tg.y - this.r, 0, k) + Math.sin(Math.PI * k) * 14;
      this.rotA += dt * (1 - k) * 2;
      if (this.nestT > 2.4) { this.state = 'rest'; this.y = 0; this.vx = this.vz = 0; }
    }
  },
  draw(g, t) {
    const cpos = proj(this.x, this.y + this.r, this.z);
    // 影
    const sh = groundEllipse(this.x, this.z - this.r * 0.35, this.r * (1.25 + this.y * 0.02), 0);
    fillSoftEllipse(g, sh, [40, 30, 40], 0.42 / (1 + this.y * 0.06), [[0.5, 0.6]]);
    const Rs = this.r * cpos.s;
    const breathe = 1 + Math.sin(t * 2.1) * 0.012;
    // ふわふわの外側
    const halo = g.createRadialGradient(cpos.x, cpos.y, Rs * 0.7, cpos.x, cpos.y, Rs * 1.28);
    halo.addColorStop(0, 'rgba(255,255,255,0.55)'); halo.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(cpos.x, cpos.y, Rs * 1.28, 0, TAU); g.fill();
    const body = g.createRadialGradient(cpos.x - Rs * 0.15, cpos.y - Rs * 0.4, Rs * 0.1, cpos.x, cpos.y, Rs * breathe);
    body.addColorStop(0, '#ffffff'); body.addColorStop(0.55, '#f6f6f8'); body.addColorStop(0.85, '#dcdde6'); body.addColorStop(1, 'rgba(205,206,218,0.9)');
    g.fillStyle = body; g.beginPath(); g.arc(cpos.x, cpos.y, Rs * breathe, 0, TAU); g.fill();
    // 繊維（転がると回る）
    const ca = Math.cos(this.rotA), sa = Math.sin(this.rotA), cb = Math.cos(this.rotB), sb = Math.sin(this.rotB);
    const rot = (v) => {
      // x軸まわり(転がり前後) → z軸まわり(左右)
      let y = v[1] * ca - v[2] * sa, z = v[1] * sa + v[2] * ca, x = v[0];
      const x2 = x * cb - y * sb, y2 = x * sb + y * cb;
      return [x2, y2, z];
    };
    g.lineCap = 'round';
    for (const f of this.fibers) {
      const p = rot(f.p), tv = rot(f.t);
      // カメラの向き：右(1,0,0) 上(0,cp,sp) 前(0,-sp,cp)
      const facing = -(-p[1] * cam.sp + p[2] * cam.cp);
      if (facing < -0.15) continue;
      const wig = Math.sin(t * 1.7 + f.ph) * 0.08;
      const sx = p[0], sy = -(p[1] * cam.cp + p[2] * cam.sp);
      const ex = tv[0] * f.L + wig, ey = -(tv[1] * cam.cp + tv[2] * cam.sp) * f.L;
      const edge = 1 - Math.max(0, facing);
      const rr = Rs * (1.0 + edge * 0.06);
      const x0 = cpos.x + sx * rr, y0 = cpos.y + sy * rr;
      const shade = facing > 0.2 ? (sy < 0 ? 255 : 236) : 228;
      g.strokeStyle = `rgba(${shade},${shade},${shade + 4},${0.55 + 0.3 * f.w / 1.5})`;
      g.lineWidth = Math.max(0.6, Rs * 0.035 * f.w);
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + ex * Rs * 0.6 + wig * Rs, y0 + ey * Rs * 0.4, x0 + ex * Rs, y0 + ey * Rs); g.stroke();
    }
    // 光の当たるところ
    const hl = g.createRadialGradient(cpos.x - Rs * 0.2, cpos.y - Rs * 0.5, 0, cpos.x - Rs * 0.2, cpos.y - Rs * 0.5, Rs * 0.6);
    hl.addColorStop(0, 'rgba(255,253,245,0.7)'); hl.addColorStop(1, 'rgba(255,253,245,0)');
    g.fillStyle = hl; g.beginPath(); g.arc(cpos.x - Rs * 0.2, cpos.y - Rs * 0.5, Rs * 0.6, 0, TAU); g.fill();
  }
};

/* ---------- 風の輪（空気砲の渦） ---------- */
const Rings = {
  list: [],
  fire(k) {
    const h = Box.holeCenter();
    this.list.push({ x: h.x, y: h.y, z: h.z, R: 5.2, v: 125 * (0.85 + 0.15 * k), age: 0, hit: false, k, last: h.z, fade: 1, done: false, ph: Math.random() * TAU, endZ: 9999 });
    // 穴から出る白いもや
    for (let i = 0; i < 10; i++) Parts.spawnFluff(h.x + R(-5, 5), h.y + R(-4, 4), h.z + 1, R(-14, 14), R(-2, 12), R(30, 80), 0.6);
  },
  update(dt) {
    for (const r of this.list) {
      r.age += dt;
      r.v *= Math.exp(-dt * 0.75);
      r.z += r.v * dt;
      r.R = 5.2 + r.age * 4.5;
      r.y = lerp(r.y, Math.max(4, r.R * 0.75), dt * 1.5);
      const target = G.phase === 'play' ? Ball.x : r.x;
      r.x += (target - r.x) * Math.min(1, dt * 3);
      // 通り道の白を吹き払う
      while (r.z - r.last > 2.6 && r.z < TABLE.z1 + 10) {
        r.last += 2.6;
        const rad = 9.5 + (r.last - 35) * 0.17;
        Scene.addBrush(r.x + R(-2, 2), r.last, rad, 0.42 * r.fade);
        if (Math.random() < 0.5) Scene.addBrush(r.x + R(-1, 1) * rad * 1.5, r.last + R(-3, 3), rad * R(0.5, 0.9), 0.32 * r.fade);
        for (let i = 0; i < 3; i++) {
          const side = Math.random() < 0.5 ? -1 : 1;
          Parts.spawnConf(r.x + side * R(rad * 0.3, rad), 0.3, r.last + R(-2, 2), side * R(10, 40), R(25, 70), R(20, 70));
        }
        if (Math.random() < 0.6) Parts.spawnFluff(r.x + R(-rad, rad), 0.5, r.last, R(-20, 20), R(10, 30), R(10, 40), 0.8);
      }
      // 綿玉に当たる
      if (!r.hit && G.phase === 'play' && Ball.state === 'roll' && r.z >= Ball.z - Ball.r) {
        r.hit = true;
        const lifted = Ball.push(r.k);
        G.onBallHit(lifted);
        r.endZ = Ball.z + (lifted ? 10 : 32);
        Scene.addBrush(Ball.x, Ball.z, 20, 0.75);
        for (let i = 0; i < 4; i++) Scene.addBrush(Ball.x + R(-22, 22), Ball.z + R(-8, 14), R(7, 12), 0.5);
        for (let i = 0; i < 26; i++) {
          const a = R(0, TAU), sp = R(20, 70);
          Parts.spawnConf(Ball.x + Math.cos(a) * 6, 0.3, Ball.z + Math.sin(a) * 6, Math.cos(a) * sp, R(30, 90), Math.sin(a) * sp + 30);
        }
      }
      if (!r.hit && G.phase !== 'play') r.endZ = Math.min(r.endZ, TABLE.z1 + 60);
      // 蝶をくすぐる
      if (G.phase !== 'play') Flutter.gust(r);
      if (r.z > r.endZ || r.age > 2.6) r.fade -= dt * 2.5;
      if (r.fade <= 0) r.done = true;
    }
    this.list = this.list.filter((r) => !r.done);
  },
  draw(g, r, t) {
    const c = proj(r.x, r.y, r.z);
    const Rs = r.R * c.s;
    const a = clamp(r.fade, 0, 1) * clamp(r.age * 6, 0, 1);
    const ry = Rs * Math.max(0.35, cam.cp) * 0.98;
    g.save();
    g.translate(c.x, c.y);
    // うずのもや
    for (const [lw, al] of [[0.7, 0.1], [0.46, 0.15], [0.26, 0.24], [0.11, 0.38]]) {
      g.strokeStyle = `rgba(255,255,255,${al * a})`;
      g.lineWidth = Rs * lw;
      g.beginPath(); g.ellipse(0, 0, Rs, ry, 0, 0, TAU); g.stroke();
    }
    g.restore();
    // うずを巻く小さな粒
    const spin = r.age * 9 + r.ph;
    const rc = r.R * 0.28;
    for (let i = 0; i < 28; i++) {
      const ang = i / 28 * TAU + r.ph;
      const b = spin + i * 1.7;
      const rad = r.R + rc * Math.cos(b);
      const p = proj(r.x + Math.cos(ang) * rad, r.y + Math.sin(ang) * rad, r.z + rc * Math.sin(b));
      const front = Math.sin(b) < 0 ? 1 : 0.55;
      g.fillStyle = `rgba(255,255,255,${0.92 * a * front})`;
      g.beginPath(); g.arc(p.x, p.y, Math.max(1.2, p.s * 0.42), 0, TAU); g.fill();
    }
  }
};

/* ---------- 舞う白いかけら（紙吹雪と綿くず） ---------- */
let _fluffSprite = null;
function fluffSprite() {
  if (_fluffSprite) return _fluffSprite;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (_fluffSprite = c);
}
const Parts = {
  list: [], max: 900,
  spawnConf(x, y, z, vx, vy, vz) {
    if (this.list.length >= this.max) return null;
    return this.list[this.list.push({ type: 0, x, y, z, vx, vy, vz, age: 0, life: R(1.6, 3.2), s: R(0.5, 1.1), r: R(0, TAU), vr: R(-9, 9), fl: R(0, TAU), round: Math.random() < 0.5, ground: false }) - 1];
  },
  spawnFluff(x, y, z, vx, vy, vz, a) {
    if (this.list.length >= this.max) return null;
    return this.list[this.list.push({ type: 1, x, y, z, vx, vy, vz, age: 0, life: R(1.2, 2.6), s: R(0.8, 2.2), a: a || 0.7, r: R(0, TAU), vr: R(-2, 2), ground: false }) - 1];
  },
  update(dt) {
    for (const p of this.list) {
      p.age += dt;
      if (p.age < 0) continue;
      const drag = p.type === 0 ? 2.2 : 3.0;
      const f = Math.exp(-dt * drag);
      p.vx *= f; p.vz *= f; p.vy *= Math.exp(-dt * (drag * 0.8));
      p.vy -= (p.type === 0 ? 38 : 9) * dt;
      if (p.type === 0) { p.vx += Math.sin(p.age * 6 + p.fl) * 18 * dt; p.r += p.vr * dt; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const onTable = p.x > TABLE.x0 && p.x < TABLE.x1 && p.z > TABLE.z0 && p.z < TABLE.z1;
      const floor = onTable ? 0.15 : FLOOR_Y + 0.2;
      if (p.y < floor) { p.y = floor; p.vy = 0; p.vx *= 0.5; p.vz *= 0.5; p.vr *= 0.5; }
    }
    this.list = this.list.filter((p) => p.age < p.life);
  },
  draw(g, p) {
    if (p.age < 0) return;
    const q = proj(p.x, p.y, p.z);
    if (q.d < 5) return;
    const fade = Math.min(1, (p.life - p.age) / 0.6) * Math.min(1, p.age * 8);
    if (p.type === 0) {
      const s = p.s * q.s;
      const flip = Math.abs(Math.cos(p.r * 1.3));
      g.save(); g.translate(q.x, q.y); g.rotate(p.r);
      g.fillStyle = `rgba(${flip > 0.5 ? 255 : 228},${flip > 0.5 ? 255 : 228},${flip > 0.5 ? 255 : 234},${0.95 * fade})`;
      if (p.round) { g.beginPath(); g.ellipse(0, 0, s * 0.55, s * 0.55 * Math.max(0.15, flip), 0, 0, TAU); g.fill(); }
      else g.fillRect(-s * 0.6, -s * 0.35 * Math.max(0.15, flip), s * 1.2, s * 0.7 * Math.max(0.15, flip));
      g.restore();
    } else {
      const s = p.s * q.s;
      g.globalAlpha = clamp(p.a * fade, 0, 1);
      g.drawImage(fluffSprite(), q.x - s, q.y - s, s * 2, s * 2);
      g.globalAlpha = 1;
    }
  }
};

/* ---------- カーテン（窓の両側でゆれる） ---------- */
const Curtains = {
  draw(g, t, c) {
    for (const side of [-1, 1]) {
      const xa = side < 0 ? -128 : 84, xb = side < 0 ? -84 : 128;
      const yTop = WIN.y1 + 12, yBot = -2;
      const z = WALL_Z - 8;
      const N = 9;
      const base = [248, 196, 170];
      for (let i = 0; i < N; i++) {
        const u0 = i / N, u1 = (i + 1) / N;
        const sw = (k) => Math.sin(t * 0.55 + k * 0.9 + side) * 2.2 + Math.sin(t * 1.3 + k * 2.1) * 0.7;
        const xt0 = lerp(xa, xb, u0), xt1 = lerp(xa, xb, u1);
        const pull = side < 0 ? -1 : 1;
        const xb0 = xt0 + sw(u0) + pull * 6 * (1 - u0), xb1 = xt1 + sw(u1) + pull * 6 * (1 - u1);
        const zf = (k) => z - (Math.sin(k * N * Math.PI) * 3 + 3);
        const q = [proj(xt0, yTop, zf(u0)), proj(xt1, yTop, zf(u1)), proj(xb1, yBot, zf(u1) - 2), proj(xb0, yBot, zf(u0) - 2)];
        polyPath(g, q);
        const crest = (i % 2 === 0);
        const gr = g.createLinearGradient(q[0].x, 0, q[1].x, 0);
        const k1 = crest ? 1.04 : 0.86, k2 = crest ? 0.92 : 1.0;
        gr.addColorStop(0, tc(mul(base, k1), c)); gr.addColorStop(0.5, tc(mul(base, (k1 + k2) / 2 + 0.03), c)); gr.addColorStop(1, tc(mul(base, k2), c));
        g.fillStyle = gr; g.fill();
        // 水玉もよう
        g.fillStyle = tc([255, 250, 240], c, 0.75);
        for (let j = 0; j < 9; j++) {
          const v = (j + 0.5 + (i % 2) * 0.5) / 9.5;
          const p = proj(lerp(lerp(xt0, xb0, v), lerp(xt1, xb1, v), 0.5), lerp(yTop, yBot, v), zf((u0 + u1) / 2));
          g.beginPath(); g.arc(p.x, p.y, Math.max(1, p.s * 1.1), 0, TAU); g.fill();
        }
      }
      // 外から光がすける
      const lp = proj(side < 0 ? -95 : 95, WIN.y1 * 0.5, z);
      const lg = g.createRadialGradient(lp.x, lp.y, 0, lp.x, lp.y, lp.s * 60);
      lg.addColorStop(0, 'rgba(255,250,235,0.18)'); lg.addColorStop(1, 'rgba(255,250,235,0)');
      g.fillStyle = lg; g.beginPath(); g.arc(lp.x, lp.y, lp.s * 60, 0, TAU); g.fill();
    }
  }
};

/* ---------- 窓の光・光の中のほこり ---------- */
const Light = {
  motes: [],
  init() {
    for (let i = 0; i < 70; i++) this.motes.push({ x: R(-90, 90), y: R(5, 120), z: R(40, 390), ph: R(0, TAU), s: R(0.15, 0.4), sp: R(0.2, 0.6) });
  },
  draw(g, t, warm) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    // 窓から差しこむ光の帯
    const shafts = [[-40, 0.05], [5, 0.07], [45, 0.045]];
    for (const [sx, a] of shafts) {
      const fl = 0.75 + 0.25 * Math.sin(t * 0.35 + sx);
      const w0 = 18, w1 = 34;
      const top0 = proj(sx - w0, WIN.y1 - 20, WALL_Z), top1 = proj(sx + w0, WIN.y1 - 20, WALL_Z);
      const bz = 90 + sx * 0.2;
      const b0 = proj(sx * 0.6 - w1, 0, bz), b1 = proj(sx * 0.6 + w1, 0, bz);
      const gr = g.createLinearGradient(0, top0.y, 0, b0.y);
      const A = a * fl * (0.55 + warm * 0.6);
      gr.addColorStop(0, `rgba(255,246,220,${A})`); gr.addColorStop(1, 'rgba(255,246,220,0)');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(top0.x, top0.y); g.lineTo(top1.x, top1.y); g.lineTo(b1.x, b1.y); g.lineTo(b0.x, b0.y); g.closePath(); g.fill();
    }
    // テーブルの上の木もれ日
    for (let i = 0; i < 9; i++) {
      const x = Math.sin(i * 2.3) * 40 + Math.sin(t * 0.21 + i) * 6;
      const z = 95 + Math.cos(i * 1.7) * 40 + Math.cos(t * 0.17 + i * 2) * 5;
      const e = groundEllipse(x, z, 10 + (i % 3) * 5);
      const a = (0.06 + 0.04 * Math.sin(t * 0.6 + i * 1.3)) * (0.5 + warm * 0.8);
      fillSoftEllipse(g, e, [255, 238, 200], a);
    }
    // ほこり
    for (const m of this.motes) {
      const x = m.x + Math.sin(t * m.sp + m.ph) * 6, y = m.y + Math.sin(t * m.sp * 0.7 + m.ph * 2) * 5 + ((t * m.sp * 1.5 + m.ph * 20) % 30) * -0.1;
      const p = proj(x, y, m.z + Math.cos(t * m.sp * 0.5 + m.ph) * 6);
      const tw = 0.5 + 0.5 * Math.sin(t * 2 * m.sp + m.ph * 3);
      const s = Math.max(0.8, m.s * p.s);
      g.fillStyle = `rgba(255,250,235,${(0.18 + 0.3 * tw) * (0.5 + warm * 0.5)})`;
      g.beginPath(); g.arc(p.x, p.y, s, 0, TAU); g.fill();
    }
    g.restore();
  }
};
