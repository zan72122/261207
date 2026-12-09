'use strict';
/* ---------- 蝶（日本の庭でよく見る種類） ---------- */

const WING_F = new Path2D('M0.3,-0.8 C2,-4.6 6,-6.3 8.7,-5.7 C9.5,-4.8 8.5,-1.6 6.8,-0.2 C4.6,0.6 2,0.4 0.3,0.2 Z');
const WING_H = new Path2D('M0.3,0 C3,0 6.6,0.6 7,2.8 C7.2,5.4 4.8,7.4 2.6,7.2 C1.2,7 0.4,4 0.3,1.5 Z');
const WING_H_TAIL = new Path2D('M0.3,0 C3,0 6.6,0.6 7,2.8 C7.2,4.6 6,6 5.2,6.6 C5.3,8 5.4,9.5 5,10.4 C4.5,10.2 4.2,8.6 4.1,7.2 C3.4,7.4 2.8,7.3 2.4,7.2 C1.2,7 0.4,4 0.3,1.5 Z');

const SPECIES = [
  { // アゲハ
    size: 1.25, tail: true, fore: [252, 232, 130], hind: [250, 226, 120], edge: [30, 26, 24],
    pattern(g, fore) {
      g.fillStyle = 'rgba(28,24,22,0.95)';
      if (fore) {
        g.fill(new Path2D('M0.3,-0.8 C1.5,-3.6 3.2,-5 4.2,-5.4 L3.2,-1.2 C2,-0.4 1,0 0.3,0.2 Z'));
        for (const [x, y, w] of [[5, -4.6, 0.5], [6.2, -4, 0.45], [7.3, -3.2, 0.4]]) { g.beginPath(); g.ellipse(x, y, w, 1.6, 0.5, 0, TAU); g.fill(); }
        g.lineWidth = 1.2; g.strokeStyle = 'rgba(28,24,22,0.95)'; g.stroke(WING_F);
        g.fillStyle = 'rgba(252,232,130,0.95)';
        for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(8.6 - i * 0.2, -5.2 + i * 0.95, 0.28, 0, TAU); g.fill(); }
      } else {
        g.lineWidth = 2.2; g.strokeStyle = 'rgba(28,24,22,0.95)'; g.stroke(WING_H_TAIL);
        g.fillStyle = 'rgba(90,130,220,0.9)';
        for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(2.4 + i * 1.2, 5.6 - i * 0.6, 0.45, 0, TAU); g.fill(); }
        g.fillStyle = 'rgba(230,80,50,0.95)'; g.beginPath(); g.arc(1.6, 6.3, 0.6, 0, TAU); g.fill();
      }
    }
  },
  { // モンキチョウ
    size: 0.9, fore: [250, 226, 70], hind: [246, 220, 80], edge: [150, 110, 40],
    pattern(g, fore) {
      g.fillStyle = 'rgba(70,50,20,0.85)';
      if (fore) { g.beginPath(); g.arc(4.6, -2.6, 0.55, 0, TAU); g.fill(); g.lineWidth = 0.9; g.strokeStyle = 'rgba(80,60,30,0.6)'; g.stroke(WING_F); }
      else { g.fillStyle = 'rgba(255,170,60,0.9)'; g.beginPath(); g.arc(4.2, 3.0, 0.5, 0, TAU); g.fill(); }
    }
  },
  { // ルリシジミ
    size: 0.68, fore: [130, 170, 245], hind: [140, 178, 245], edge: [250, 250, 255],
    pattern(g, fore) {
      g.lineWidth = 0.8; g.strokeStyle = 'rgba(40,50,90,0.8)'; g.stroke(fore ? WING_F : WING_H);
      g.lineWidth = 0.4; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke(fore ? WING_F : WING_H);
    }
  },
  { // ベニシジミ
    size: 0.68, fore: [246, 120, 36], hind: [110, 74, 54], edge: [90, 60, 40],
    pattern(g, fore) {
      g.fillStyle = 'rgba(40,26,20,0.9)';
      if (fore) {
        for (const [x, y] of [[3, -2.4], [4.6, -3.2], [5.2, -1.4], [6.2, -2.8], [3.6, -0.6]]) { g.beginPath(); g.arc(x, y, 0.42, 0, TAU); g.fill(); }
        g.lineWidth = 1.2; g.strokeStyle = 'rgba(90,58,40,0.95)'; g.stroke(WING_F);
      } else {
        g.fillStyle = 'rgba(246,120,36,0.95)';
        g.beginPath(); g.moveTo(1.2, 6.4); g.quadraticCurveTo(5, 6.4, 6.6, 2.4); g.lineTo(6.9, 3.4); g.quadraticCurveTo(5, 7.2, 1.4, 7.1); g.closePath(); g.fill();
      }
    }
  },
  { // ツマグロヒョウモン
    size: 1.1, fore: [242, 150, 58], hind: [244, 156, 70], edge: [40, 30, 30],
    pattern(g, fore) {
      g.fillStyle = 'rgba(30,22,22,0.92)';
      if (fore) {
        g.fill(new Path2D('M5.2,-5.9 C7,-6.4 8.4,-6 8.7,-5.7 C9.5,-4.8 9,-2.6 8.2,-1.4 C7.2,-2.6 6,-4.2 5.2,-5.9 Z'));
        g.fillStyle = 'rgba(255,255,255,0.95)';
        g.beginPath(); g.ellipse(7.2, -4.3, 1.1, 0.4, 0.7, 0, TAU); g.fill();
        g.fillStyle = 'rgba(30,22,22,0.9)';
        for (const [x, y] of [[2.6, -2], [3.8, -3.2], [4.4, -1.2], [5.6, -2.4], [6.2, -0.8]]) { g.beginPath(); g.arc(x, y, 0.38, 0, TAU); g.fill(); }
      } else {
        for (const [x, y] of [[2.4, 2.2], [4, 1.6], [5.2, 3], [3.2, 4.2], [4.6, 5.2]]) { g.beginPath(); g.arc(x, y, 0.36, 0, TAU); g.fill(); }
        g.lineWidth = 1.2; g.strokeStyle = 'rgba(30,22,22,0.9)'; g.stroke(WING_H);
      }
    }
  },
  { // モンシロチョウ
    size: 0.92, fore: [252, 252, 248], hind: [250, 250, 244], edge: [200, 200, 200],
    pattern(g, fore) {
      g.fillStyle = 'rgba(50,50,56,0.85)';
      if (fore) {
        g.fill(new Path2D('M6.4,-6.1 C7.6,-6.3 8.4,-6 8.7,-5.7 C9.1,-5.2 9,-4.4 8.8,-3.8 C8,-4.4 7,-5.2 6.4,-6.1 Z'));
        g.beginPath(); g.arc(4.6, -2.8, 0.5, 0, TAU); g.fill(); g.beginPath(); g.arc(5.8, -1.4, 0.45, 0, TAU); g.fill();
      } else { g.beginPath(); g.arc(1.6, 0.8, 0.38, 0, TAU); g.fill(); }
    }
  },
  { // アオスジアゲハ
    size: 1.05, fore: [36, 34, 40], hind: [34, 32, 38], edge: [20, 20, 24],
    pattern(g, fore) {
      g.fillStyle = 'rgba(90,210,215,0.95)';
      if (fore) {
        for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(1.2 + i * 0.9, -1.0 - i * 0.62, 0.55 - i * 0.04, 0.38, -0.6, 0, TAU); g.fill(); }
      } else {
        g.beginPath(); g.ellipse(1.4, 1.8, 1.2, 0.6, 0.2, 0, TAU); g.fill();
        g.fillStyle = 'rgba(240,80,60,0.85)'; g.beginPath(); g.arc(2.4, 6.4, 0.35, 0, TAU); g.fill();
      }
    }
  }
];

function drawWingSet(g, sp, c) {
  // 後ろばね
  g.fillStyle = tc(sp.hind, c);
  const hp = sp.tail ? WING_H_TAIL : WING_H;
  g.fill(hp);
  g.save(); g.clip(hp); sp.pattern(g, false); g.restore();
  g.lineWidth = 0.25; g.strokeStyle = tc(sp.edge, c, 0.7); g.stroke(hp);
  // 前ばね
  g.fillStyle = tc(sp.fore, c);
  g.fill(WING_F);
  g.save(); g.clip(WING_F); sp.pattern(g, true);
  // はねのつや
  const gr = g.createLinearGradient(0, -6, 6, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fill(WING_F);
  g.restore();
  g.lineWidth = 0.25; g.strokeStyle = tc(sp.edge, c, 0.7); g.stroke(WING_F);
}

function drawButterflySprite(g, sx, sy, scale, heading, open, sp, c) {
  g.save();
  g.translate(sx, sy);
  g.rotate(heading);
  g.scale(scale, scale);
  for (const side of [-1, 1]) {
    g.save();
    g.scale(side * open, 1);
    drawWingSet(g, sp, c);
    g.restore();
  }
  // からだ
  g.fillStyle = '#2a2420';
  g.beginPath(); g.ellipse(0, 1.6, 0.42, 3.0, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(0, -0.8, 0.55, 1.1, 0, 0, TAU); g.fill();
  g.beginPath(); g.arc(0, -2.2, 0.48, 0, TAU); g.fill();
  g.strokeStyle = '#2a2420'; g.lineWidth = 0.16; g.lineCap = 'round';
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(s * 0.2, -2.5); g.quadraticCurveTo(s * 0.9, -4.6, s * 1.6, -5.6); g.stroke();
    g.beginPath(); g.arc(s * 1.6, -5.6, 0.28, 0, TAU); g.fill();
  }
  g.restore();
}

const Flutter = {
  list: [], finger: null,
  spawn(n, from) {
    for (let i = 0; i < n; i++) {
      const sp = SPECIES[i % SPECIES.length];
      this.list.push({
        sp, x: from.x, y: from.y, z: from.z, vx: R(-20, 20), vy: R(40, 70), vz: R(-25, 5),
        state: 'emerge', t: 0, wait: 0.35 + i * 0.22, flap: R(0, TAU), rate: R(11, 15) / (0.6 + sp.size * 0.4),
        heading: R(-0.4, 0.4), tgt: null, speed: R(40, 62), ph: R(0, TAU), rest: 0, restOpen: R(0, TAU), c: 1, off: { x: R(-12, 12), z: R(-8, 8) }
      });
    }
  },
  pickTarget(b) {
    // ときどき花や布の上にとまる
    if (Math.random() < 0.3) {
      const spots = [];
      for (let i = 0; i < Pot.heads.length; i++) { const p = Pot.headPos(i, G.t); spots.push({ x: p.x, y: p.y + Pot.heads[i].opt.L * 0.9, z: p.z, land: true, follow: i }); }
      spots.push({ x: Vase.x + 1.8, y: 28, z: Vase.z, land: true });
      spots.push({ x: R(-45, 45), y: 0.4, z: R(30, 140), land: true });
      spots.push({ x: Box.x + R(-10, 10), y: Box.h + 0.4, z: Box.z0 + R(8, 22), land: true });
      spots.push({ x: R(-60, 60), y: WIN.y0 + 0.5, z: WALL_Z - 3, land: true });
      return spots[(Math.random() * spots.length) | 0];
    }
    for (let k = 0; k < 30; k++) {
      const p = { x: R(-150, 150), y: R(10, 130), z: R(25, 380) };
      const q = proj(p.x, p.y, p.z);
      if (q.x > G.W * 0.06 && q.x < G.W * 0.94 && q.y > G.H * 0.05 && q.y < G.H * 0.78) return p;
    }
    return { x: R(-40, 40), y: R(30, 80), z: R(100, 250) };
  },
  scare(sx, sy) {
    let any = false;
    for (const b of this.list) {
      const q = proj(b.x, b.y, b.z);
      if (Math.hypot(q.x - sx, q.y - sy) < Math.max(G.W, G.H) * 0.12) {
        b.state = 'fly'; b.tgt = this.pickTarget(b); b.tgt.land = false;
        b.vy += R(30, 60); b.vx += R(-40, 40); any = true;
      }
    }
    if (any) Snd.flutter();
  },
  gust(r) {
    for (const b of this.list) {
      const d = Math.hypot(b.x - r.x, b.y - r.y, b.z - r.z);
      if (d < r.R * 3 && r.fade > 0.5) {
        b.vz += 70 * Ring_dt; b.vy += 40 * Ring_dt;
        if (b.state === 'rest') { b.state = 'fly'; b.tgt = this.pickTarget(b); }
      }
    }
  },
  update(dt, t) {
    for (const b of this.list) {
      b.t += dt;
      if (b.state === 'emerge') {
        if (b.t < b.wait) {
          const p = Pot.centerTarget(t);
          b.x = p.x; b.y = p.y - 3; b.z = p.z; b.flap += dt * 3;
          continue;
        }
        b.vy -= 20 * dt;
        b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
        b.flap += dt * b.rate * 1.2;
        if (b.t > b.wait + 0.9) { b.state = 'fly'; b.tgt = this.pickTarget(b); }
        continue;
      }
      if (b.state === 'rest') {
        b.rest -= dt;
        if (b.tgt && b.tgt.follow !== undefined) { const p = Pot.headPos(b.tgt.follow, t); b.x = p.x; b.z = p.z; b.y = p.y + Pot.heads[b.tgt.follow].opt.L * 0.9; }
        b.restOpen += dt * 1.4;
        if (b.rest <= 0 || this.finger) { b.state = 'fly'; b.tgt = this.pickTarget(b); b.vy = 30; }
        continue;
      }
      // 飛ぶ
      let tg = b.tgt;
      if (this.finger) tg = { x: this.finger.x + b.off.x + Math.sin(t * 2 + b.ph) * 6, y: this.finger.y + Math.cos(t * 1.7 + b.ph) * 5, z: this.finger.z + b.off.z };
      if (!tg) tg = b.tgt = this.pickTarget(b);
      const dx = tg.x - b.x, dy = tg.y - b.y, dz = tg.z - b.z;
      const dist = Math.hypot(dx, dy, dz) || 1;
      const near = tg.land && !this.finger ? clamp(dist / 25, 0.25, 1) : 1;
      const sp = b.speed * near * (this.finger ? 1.4 : 1);
      const k = Math.min(1, dt * 1.6);
      b.vx += (dx / dist * sp - b.vx) * k;
      b.vy += (dy / dist * sp - b.vy) * k + Math.sin(t * 5 + b.ph) * 50 * dt;
      b.vz += (dz / dist * sp - b.vz) * k;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (b.y < 0.4 && Math.abs(b.x) < 62 && b.z < 152 && b.z > 0) b.y = 0.4;
      b.flap += dt * b.rate;
      if (!this.finger && dist < (tg.land ? 1.5 : 14)) {
        if (tg.land) { b.state = 'rest'; b.rest = R(2.5, 6); b.vx = b.vy = b.vz = 0; b.x = tg.x; b.y = tg.y; b.z = tg.z; }
        else b.tgt = this.pickTarget(b);
      }
    }
  },
  draw(g, b, t) {
    const q = proj(b.x, b.y, b.z);
    if (q.d < 8) return;
    // 画面上の進む向きに頭を向ける
    if (b.state !== 'rest') {
      const q2 = proj(b.x + b.vx * 0.1, b.y + b.vy * 0.1, b.z + b.vz * 0.1);
      const dx = q2.x - q.x, dy = q2.y - q.y;
      if (dx * dx + dy * dy > 0.5) {
        const want = Math.atan2(dy, dx) + Math.PI / 2;
        let d = want - b.heading; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
        b.heading += d * 0.12;
      }
    }
    let open;
    if (b.state === 'rest') open = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(b.restOpen));
    else if (b.state === 'emerge' && b.t < b.wait) open = 0.1;
    else open = 0.12 + 0.88 * Math.abs(Math.cos(b.flap));
    // 影
    if (b.x > TABLE.x0 && b.x < TABLE.x1 && b.z > TABLE.z0 && b.z < TABLE.z1 && b.y < 60) {
      const e = groundEllipse(b.x, b.z - b.y * 0.15, b.sp.size * 4 * (0.4 + open * 0.6));
      fillSoftEllipse(g, e, [40, 30, 30], 0.18 * (1 - b.y / 60));
    }
    const scale = q.s * b.sp.size * 0.7;
    drawButterflySprite(g, q.x, q.y, scale, b.heading, open, b.sp, b.c);
  }
};
let Ring_dt = 0.016;
