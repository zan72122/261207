/* 小物：エノコログサ・風車・粒子・ハンガーと洗濯ばさみ */
(function () {
  'use strict';
  const G = window.G;
  let L = null;
  const w3 = { x: 0, y: 0, z: 0 };

  // ---------------- エノコログサ（ねこじゃらし） ----------------
  const fox = { stalks: [], blades: [], tickle: 0, target: null, glow: 0 };

  function initFox() {
    fox.stalks = [];
    fox.blades = [];
    const bx = L.foxX, by = L.foxY - 74;
    const defs = [
      { dx: -4, len: 300, a: 0.03, main: true },
      { dx: 10, len: 245, a: 0.14 },
      { dx: 2, len: 200, a: 0.36 },
    ];
    const r = G.rng(71);
    for (const d of defs) {
      const tx = bx + d.dx + Math.sin(d.a) * d.len, ty = by - Math.cos(d.a) * d.len;
      const bristles = [];
      for (let i = 0; i < 70; i++) bristles.push([r(), (r() - 0.5) * 2, 0.6 + r() * 0.6, r()]);
      fox.stalks.push({ bx: bx + d.dx, by, len: d.len, rx: tx, ry: ty, x: tx, y: ty, vx: 0, vy: 0, main: !!d.main, bristles, spike: d.main ? 58 : 46 });
    }
    for (let i = 0; i < 9; i++) {
      fox.blades.push({ bx: bx - 30 + r() * 60, by, len: 60 + r() * 80, a: (r() - 0.5) * 1.3, sw: 0, v: 0, w: 5 + r() * 4, dark: r() < 0.5 });
    }
  }

  function updateFox(dt, t, tickle) {
    fox.glow += dt;
    for (const s of fox.stalks) {
      G.Wind.at(s.x, s.y, 200, t, w3);
      let tx = s.rx + G.clamp(w3.x * 0.05, -90, 140);
      let ty = s.ry + G.clamp(w3.y * 0.03, -30, 40) + Math.abs(G.clamp(w3.x * 0.02, -40, 60));
      let k = 30, c = 6;
      if (s.main && tickle.on) {
        const n = tickle.nose;
        const j = tickle.wiggle;
        tx = n.x + 22 + Math.sin(t * 23) * (5 + 9 * j) + Math.sin(t * 7.3) * 4;
        ty = n.y + 6 + Math.cos(t * 19) * (4 + 6 * j);
        k = 90; c = 12;
      }
      // ばね（茎の長さは保つ）
      s.vx += ((tx - s.x) * k - s.vx * c) * dt;
      s.vy += ((ty - s.y) * k - s.vy * c) * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      const dx = s.x - s.bx, dy = s.y - s.by, d = Math.sqrt(dx * dx + dy * dy);
      const maxL = s.len * 1.02;
      if (d > maxL) { s.x = s.bx + (dx / d) * maxL; s.y = s.by + (dy / d) * maxL; }
    }
    for (const b of fox.blades) {
      G.Wind.at(b.bx, b.by - b.len, 200, t, w3);
      const target = G.clamp(w3.x * 0.0012, -0.5, 0.9);
      b.v += ((target - b.sw) * 30 - b.v * 5) * dt;
      b.sw += b.v * dt;
    }
  }

  function drawFox(x) {
    const bx = L.foxX, by = L.foxY;
    // 葉
    for (const b of fox.blades) {
      const a = b.a + b.sw;
      const tx = b.bx + Math.sin(a) * b.len, ty = b.by - Math.cos(a) * b.len;
      const cx = b.bx + Math.sin(a * 0.5) * b.len * 0.5, cy = b.by - b.len * 0.6;
      x.fillStyle = b.dark ? '#5d8a3a' : '#79a548';
      x.beginPath();
      x.moveTo(b.bx - b.w / 2, b.by);
      x.quadraticCurveTo(cx - b.w * 0.4, cy, tx, ty);
      x.quadraticCurveTo(cx + b.w * 0.5, cy, b.bx + b.w / 2, b.by);
      x.closePath(); x.fill();
    }
    // 穂
    for (let si = fox.stalks.length - 1; si >= 0; si--) {
      const s = fox.stalks[si];
      const cx = s.bx + (s.x - s.bx) * 0.15, cy = s.by - s.len * 0.55;
      x.strokeStyle = '#7d9a3e';
      x.lineWidth = s.main ? 3 : 2.4;
      x.lineCap = 'round';
      x.beginPath(); x.moveTo(s.bx, s.by); x.quadraticCurveTo(cx, cy, s.x, s.y); x.stroke();
      // 先の向き
      let dx = s.x - cx, dy = s.y - cy;
      const l = Math.sqrt(dx * dx + dy * dy) || 1; dx /= l; dy /= l;
      // 穂はうなだれる
      const pts = [];
      let px = s.x, py = s.y, ax = dx, ay = dy;
      for (let i = 0; i <= 10; i++) {
        pts.push([px, py, ax, ay]);
        const step = s.spike / 10;
        // 重さで下へ曲がる
        ax += 0.0 * 1; ay += 0.09;
        const al = Math.sqrt(ax * ax + ay * ay); ax /= al; ay /= al;
        px += ax * step; py += ay * step;
      }
      // 本体
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i], q = pts[i + 1];
        const w = 9 * Math.sin(Math.PI * (0.15 + 0.85 * (i / 10))) + 2;
        x.strokeStyle = i % 2 ? '#9fb352' : '#a7bb5a';
        x.lineWidth = w * (s.main ? 1 : 0.85);
        x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke();
      }
      // 剛毛
      x.lineWidth = 0.9;
      for (const br of s.bristles) {
        const k = Math.min(9, Math.floor(br[0] * 10));
        const p = pts[k], q = pts[k + 1];
        const f = br[0] * 10 - k;
        const ox = p[0] + (q[0] - p[0]) * f, oy = p[1] + (q[1] - p[1]) * f;
        const nx = -p[3], ny = p[2];
        const side = br[1];
        const len = (6 + 7 * Math.sin(Math.PI * br[0])) * br[2] * (s.main ? 1 : 0.85);
        x.strokeStyle = br[3] < 0.3 ? 'rgba(160,120,140,0.8)' : br[3] < 0.7 ? 'rgba(200,215,140,0.85)' : 'rgba(120,150,60,0.8)';
        x.beginPath();
        x.moveTo(ox, oy);
        x.lineTo(ox + nx * side * len + p[2] * len * 0.5, oy + ny * side * len + p[3] * len * 0.5);
        x.stroke();
      }
      if (s.main) fox.tipPts = pts;
    }
    // 鉢
    const top = by - 74, tw = 104, bw = 78;
    const g = x.createLinearGradient(bx - tw / 2, 0, bx + tw / 2, 0);
    g.addColorStop(0, '#9a5432'); g.addColorStop(0.35, '#c87a4d'); g.addColorStop(0.7, '#b96a40'); g.addColorStop(1, '#874629');
    x.fillStyle = 'rgba(30,30,35,0.25)';
    x.beginPath(); x.ellipse(bx + 4, by + 2, bw * 0.75, 10, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(bx - tw / 2 + 4, top + 14); x.lineTo(bx + tw / 2 - 4, top + 14); x.lineTo(bx + bw / 2, by); x.lineTo(bx - bw / 2, by); x.closePath();
    x.fill();
    x.fillStyle = '#c98256';
    x.beginPath(); x.rect(bx - tw / 2, top, tw, 16); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.18)';
    x.fillRect(bx - tw / 2, top, tw, 3);
    x.fillStyle = '#4b3324';
    x.beginPath(); x.ellipse(bx, top + 2, tw / 2 - 5, 5, 0, 0, Math.PI * 2); x.fill();
  }

  // さわってね、のきらめき
  function drawFoxHint(x, amount) {
    if (amount <= 0.01 || !fox.tipPts) return;
    const p = fox.tipPts[5];
    const a = (0.5 + 0.5 * Math.sin(fox.glow * 3)) * amount;
    const g = x.createRadialGradient(p[0], p[1], 2, p[0], p[1], 46);
    g.addColorStop(0, `rgba(255,255,235,${0.5 * a})`); g.addColorStop(1, 'rgba(255,255,235,0)');
    x.fillStyle = g;
    x.beginPath(); x.arc(p[0], p[1], 46, 0, Math.PI * 2); x.fill();
  }

  // ---------------- 風車 ----------------
  const pin = { th: 0, om: 0.4, sx: 0, sv: 0 };
  const PIN_COLS = [['#e8413c', '#ff9a8a'], ['#f7c531', '#fff09a'], ['#2f7fd6', '#8cc6ff'], ['#3aa65b', '#9be0a8']];

  function updatePin(dt, t) {
    const hx = L.pinX + pin.sx, hy = L.pinY;
    G.Wind.at(hx, hy, 220, t, w3);
    const eff = Math.sqrt(w3.x * w3.x + w3.z * w3.z * 0.6);
    const target = Math.min(48, eff * 0.016);
    pin.om += (target - pin.om) * (target > pin.om ? 3.2 : 0.7) * dt;
    pin.th += pin.om * dt;
    const sTarget = G.clamp(w3.x * 0.012, -10, 22);
    pin.sv += ((sTarget - pin.sx) * 40 - pin.sv * 6) * dt;
    pin.sx += pin.sv * dt;
  }

  function blade(x, R, i) {
    const [c1, c2] = PIN_COLS[i];
    // 平らな面
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(R * 0.02, -R);
    x.quadraticCurveTo(R * 0.55, -R * 0.82, R * 0.72, -R * 0.52);
    x.quadraticCurveTo(R * 0.35, -R * 0.3, 0, 0);
    const g = x.createLinearGradient(0, -R, R * 0.6, -R * 0.2);
    g.addColorStop(0, c2); g.addColorStop(0.5, c1); g.addColorStop(1, c1);
    x.fillStyle = g; x.fill();
    // 折り返し（裏の色・影）
    x.beginPath();
    x.moveTo(0, 0);
    x.quadraticCurveTo(R * 0.35, -R * 0.3, R * 0.72, -R * 0.52);
    x.quadraticCurveTo(R * 0.5, -R * 0.1, R * 0.12, R * 0.04);
    x.closePath();
    const g2 = x.createLinearGradient(R * 0.7, -R * 0.5, 0, 0);
    g2.addColorStop(0, 'rgba(255,255,255,0.85)'); g2.addColorStop(0.3, c2); g2.addColorStop(1, G.rgb(G.shade(G.hex(c1), 0.6)));
    x.fillStyle = g2; x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.12)'; x.lineWidth = 0.8; x.stroke();
  }

  function drawPin(x, t) {
    const px = L.pinX, base = L.pinBaseY, hx = px + pin.sx, hy = L.pinY;
    const R = 72;
    // 鉢
    const top = base - 80, tw = 120, bw = 92;
    x.fillStyle = 'rgba(30,30,35,0.25)';
    x.beginPath(); x.ellipse(px + 4, base + 2, bw * 0.75, 10, 0, 0, Math.PI * 2); x.fill();
    // パンジー
    const r = G.rng(91);
    for (let i = 0; i < 7; i++) {
      const fx = px - 46 + r() * 92, fy = top - 6 - r() * 24;
      x.fillStyle = r() < 0.5 ? '#5b8c45' : '#4a7a38';
      x.beginPath(); x.ellipse(fx, fy + 10, 14, 6, r() - 0.5, 0, Math.PI * 2); x.fill();
    }
    const pans = [['#7b4fc4', '#f5d64a'], ['#f2f0f5', '#f5d64a'], ['#e9a23b', '#7a3d10'], ['#7b4fc4', '#ffffff']];
    for (let i = 0; i < 5; i++) {
      const fx = px - 44 + i * 22 + r() * 6, fy = top - 14 - r() * 22;
      const sw = Math.sin(t * 1.8 + i) * 1.5 + pin.sx * 0.15;
      const c = pans[i % pans.length];
      x.fillStyle = c[0];
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + i;
        x.beginPath(); x.ellipse(fx + sw + Math.cos(a) * 6, fy + Math.sin(a) * 5, 7, 6, a, 0, Math.PI * 2); x.fill();
      }
      x.fillStyle = c[1];
      x.beginPath(); x.arc(fx + sw, fy, 3.2, 0, Math.PI * 2); x.fill();
    }
    const g = x.createLinearGradient(px - tw / 2, 0, px + tw / 2, 0);
    g.addColorStop(0, '#3d5f86'); g.addColorStop(0.35, '#5f86b3'); g.addColorStop(1, '#2c4a6c');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(px - tw / 2 + 3, top + 12); x.lineTo(px + tw / 2 - 3, top + 12); x.lineTo(px + bw / 2, base); x.lineTo(px - bw / 2, base); x.closePath();
    x.fill();
    x.fillStyle = '#6890bd';
    x.fillRect(px - tw / 2, top, tw, 14);
    x.fillStyle = 'rgba(255,255,255,0.25)';
    x.fillRect(px - tw / 2, top, tw, 2.5);
    x.fillStyle = 'rgba(255,255,255,0.12)';
    x.fillRect(px - tw / 2 + 14, top + 16, 10, base - top - 20);
    // 棒
    x.strokeStyle = '#c9a26a';
    x.lineWidth = 5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(px, top + 2); x.quadraticCurveTo(px + pin.sx * 0.3, (top + hy) / 2, hx, hy + 4); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(px - 1.5, top); x.quadraticCurveTo(px - 1.5 + pin.sx * 0.3, (top + hy) / 2, hx - 1.5, hy + 4); x.stroke();
    // 羽根
    x.save();
    x.translate(hx, hy);
    const om = Math.abs(pin.om);
    const blur = G.clamp((om - 10) / 25, 0, 1);
    if (blur > 0) {
      const dg = x.createRadialGradient(0, 0, 6, 0, 0, R);
      dg.addColorStop(0, 'rgba(240,200,120,0.5)'); dg.addColorStop(0.6, 'rgba(200,140,150,0.35)'); dg.addColorStop(1, 'rgba(150,170,200,0.12)');
      x.globalAlpha = blur * 0.8;
      x.fillStyle = dg; x.beginPath(); x.arc(0, 0, R * 0.98, 0, Math.PI * 2); x.fill();
    }
    const copies = blur > 0 ? 3 : 1;
    for (let c = 0; c < copies; c++) {
      x.save();
      x.globalAlpha = (1 - blur * 0.75) / (c + 1);
      x.rotate(pin.th - c * 0.18 * Math.min(1, om / 20));
      for (let i = 0; i < 4; i++) {
        x.save(); x.rotate(i * Math.PI / 2); blade(x, R, i); x.restore();
      }
      x.restore();
    }
    x.globalAlpha = 1;
    // きらり（箔の反射）
    const glint = Math.pow(Math.max(0, Math.sin(pin.th * 2)), 12);
    if (glint > 0.05 && blur < 0.6) {
      x.fillStyle = `rgba(255,255,255,${glint * 0.6})`;
      x.beginPath(); x.arc(R * 0.3, -R * 0.55, 8, 0, Math.PI * 2); x.fill();
    }
    // 軸
    const hg = x.createRadialGradient(-2, -2, 1, 0, 0, 8);
    hg.addColorStop(0, '#fff'); hg.addColorStop(0.4, '#ff6e6e'); hg.addColorStop(1, '#b3262b');
    x.fillStyle = hg;
    x.beginPath(); x.arc(0, 0, 7.5, 0, Math.PI * 2); x.fill();
    x.restore();
  }

  // ---------------- 粒子 ----------------
  const parts = [];
  function add(p) { if (parts.length < 900) parts.push(p); return p; }

  function updateParts(dt, t, onLand) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      switch (p.type) {
        case 'drop': case 'spray': {
          G.Wind.at(p.x, p.y, p.z || 0, t, w3);
          p.vx += (w3.x * 0.35 - p.vx) * dt * 1.5;
          p.vy += 2600 * dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.y >= p.floor) {
            parts.splice(i, 1);
            add({ type: 'splash', x: p.x, y: p.floor, life: 0.35, max: 0.35, s: p.type === 'drop' ? 1 : 0.7 });
            for (let k = 0; k < 2; k++) add({ type: 'mist', x: p.x, y: p.floor - 2, vx: (Math.random() - 0.5) * 120, vy: -120 - Math.random() * 120, life: 0.3, max: 0.3, floor: p.floor });
            onLand && onLand(p);
          }
          break;
        }
        case 'mist':
          p.vy += 1800 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.y > p.floor) p.life = 0;
          break;
        case 'leaf': case 'petal': case 'seed': case 'dust': {
          if (p.suck) {
            const n = G.Dog.nose();
            const dx = n.x - p.x, dy = n.y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
            const sp = 60 + 900 / (d * 0.02 + 1);
            p.vx += (dx / d * sp - p.vx) * dt * 6; p.vy += (dy / d * sp - p.vy) * dt * 6;
            p.x += p.vx * dt; p.y += p.vy * dt;
            if (d < 10) p.life = 0;
            break;
          }
          G.Wind.at(p.x, p.y, 120, t, w3);
          const k = p.type === 'seed' ? 2.2 : p.type === 'dust' ? 3 : 1.6;
          p.vx += (w3.x * 0.55 - p.vx) * dt * k;
          p.vy += (w3.y * 0.55 - p.vy) * dt * k + (p.type === 'seed' ? 20 : p.type === 'dust' ? 0 : 140) * dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
          p.rot += p.vr * dt;
          if (p.y > (p.floor || 980)) { p.y = p.floor || 980; p.vx *= 0.5; p.vy = 0; p.vr *= 0.5; }
          break;
        }
        case 'streak':
          p.d += p.speed * dt;
          p.speed *= 1 - dt * 0.8;
          break;
        case 'sparkle': case 'ring': case 'ripple': case 'splash': case 'puff':
          if (p.vx) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
          break;
      }
    }
  }

  function drawParts(x, t) {
    for (const p of parts) {
      const a = G.clamp(p.life / p.max, 0, 1);
      switch (p.type) {
        case 'drop': case 'spray': {
          const s = p.type === 'drop' ? 3.2 : 2.3;
          const sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
          const st = Math.min(3, 1 + sp / 700);
          x.save();
          x.translate(p.x, p.y);
          x.rotate(Math.atan2(p.vy, p.vx) - Math.PI / 2);
          x.fillStyle = 'rgba(170,200,225,0.75)';
          x.beginPath(); x.ellipse(0, 0, s * 0.75, s * st, 0, 0, Math.PI * 2); x.fill();
          x.fillStyle = 'rgba(255,255,255,0.85)';
          x.beginPath(); x.arc(-s * 0.2, s * 0.3, s * 0.3, 0, Math.PI * 2); x.fill();
          x.restore();
          break;
        }
        case 'mist':
          x.fillStyle = `rgba(200,220,235,${0.7 * a})`;
          x.beginPath(); x.arc(p.x, p.y, 1.4, 0, Math.PI * 2); x.fill();
          break;
        case 'splash': {
          const k = 1 - a;
          x.strokeStyle = `rgba(215,230,240,${0.7 * a})`;
          x.lineWidth = 1.3;
          x.beginPath(); x.ellipse(p.x, p.y, (3 + 12 * k) * p.s, (1 + 3 * k) * p.s, 0, 0, Math.PI * 2); x.stroke();
          break;
        }
        case 'leaf': {
          x.save();
          x.translate(p.x, p.y); x.rotate(p.rot);
          x.scale(1, Math.abs(Math.sin(p.rot * 1.7)) * 0.8 + 0.2);
          x.globalAlpha = Math.min(1, a * 3);
          x.fillStyle = p.col;
          x.beginPath(); x.moveTo(-p.size, 0); x.quadraticCurveTo(0, -p.size * 0.6, p.size, 0); x.quadraticCurveTo(0, p.size * 0.6, -p.size, 0); x.fill();
          x.strokeStyle = 'rgba(40,70,30,0.5)'; x.lineWidth = 0.6;
          x.beginPath(); x.moveTo(-p.size, 0); x.lineTo(p.size, 0); x.stroke();
          x.restore();
          break;
        }
        case 'petal': {
          x.save();
          x.translate(p.x, p.y); x.rotate(p.rot);
          x.scale(1, Math.abs(Math.sin(p.rot * 1.3)) * 0.7 + 0.3);
          x.globalAlpha = Math.min(1, a * 3);
          x.fillStyle = p.col;
          x.beginPath(); x.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2); x.fill();
          x.restore();
          break;
        }
        case 'seed': drawSeed(x, p.x, p.y, p.rot, Math.min(1, a * 3), p.size || 1); break;
        case 'dust':
          x.fillStyle = `rgba(255,255,250,${0.5 * a})`;
          x.beginPath(); x.arc(p.x, p.y, p.size, 0, Math.PI * 2); x.fill();
          break;
        case 'sparkle': {
          const k = 1 - a;
          const s = p.size * Math.sin(Math.min(1, k * 1.6) * Math.PI);
          if (s <= 0) break;
          x.save();
          x.translate(p.x, p.y); x.rotate(p.rot + k);
          x.fillStyle = `rgba(255,253,235,${0.95 * Math.min(1, a * 2)})`;
          x.beginPath();
          for (let i = 0; i < 4; i++) {
            const an = i * Math.PI / 2;
            x.lineTo(Math.cos(an) * s, Math.sin(an) * s);
            x.lineTo(Math.cos(an + Math.PI / 4) * s * 0.22, Math.sin(an + Math.PI / 4) * s * 0.22);
          }
          x.closePath(); x.fill();
          const g = x.createRadialGradient(0, 0, 0, 0, 0, s * 1.2);
          g.addColorStop(0, `rgba(255,250,220,${0.5 * a})`); g.addColorStop(1, 'rgba(255,250,220,0)');
          x.fillStyle = g; x.beginPath(); x.arc(0, 0, s * 1.2, 0, Math.PI * 2); x.fill();
          x.restore();
          break;
        }
        case 'streak': {
          // 風の筋
          const k = 1 - a;
          const d0 = Math.max(0, p.d - p.len), d1 = p.d;
          x.save();
          x.lineCap = 'round';
          const steps = 10;
          for (let i = 0; i < steps; i++) {
            const u0 = d0 + (d1 - d0) * (i / steps), u1 = d0 + (d1 - d0) * ((i + 1) / steps);
            const q0 = streakAt(p, u0), q1 = streakAt(p, u1);
            x.strokeStyle = `rgba(255,255,255,${p.alpha * Math.sin(Math.PI * ((i + 0.5) / steps)) * Math.min(1, a * 2.5) * (1 - k * 0.3)})`;
            x.lineWidth = p.w * Math.sin(Math.PI * ((i + 0.5) / steps));
            x.beginPath(); x.moveTo(q0[0], q0[1]); x.lineTo(q1[0], q1[1]); x.stroke();
          }
          x.restore();
          break;
        }
        case 'puff': {
          const k = 1 - a;
          x.fillStyle = `rgba(255,255,255,${0.22 * a})`;
          x.beginPath(); x.arc(p.x, p.y, p.size * (0.4 + k), 0, Math.PI * 2); x.fill();
          break;
        }
        case 'ripple': {
          const k = 1 - a;
          x.strokeStyle = `rgba(255,255,255,${0.55 * a})`;
          x.lineWidth = 3 * a + 1;
          x.beginPath(); x.arc(p.x, p.y, 12 + 40 * k, 0, Math.PI * 2); x.stroke();
          break;
        }
        case 'ring': {
          const k = 1 - a;
          x.strokeStyle = `rgba(255,250,225,${0.6 * a})`;
          x.lineWidth = 4 * a;
          x.beginPath(); x.ellipse(p.x, p.y, p.r * (0.3 + k), p.r * 0.8 * (0.3 + k), 0, 0, Math.PI * 2); x.stroke();
          break;
        }
      }
    }
  }

  function streakAt(p, d) {
    // 曲がりながら広がる筋
    const ang = p.ang + p.curl * d / 600;
    const ox = p.x + Math.cos(p.ang) * d + Math.cos(ang + Math.PI / 2) * p.curl * d * d / 2600;
    const oy = p.y + Math.sin(p.ang) * d + Math.sin(ang + Math.PI / 2) * p.curl * d * d / 2600 + Math.sin(d * 0.02 + p.ph) * 6;
    return [ox, oy];
  }

  function drawSeed(x, px, py, rot, a, s) {
    x.save();
    x.translate(px, py);
    x.rotate(rot * 0.3);
    x.scale(s, s);
    x.globalAlpha = a;
    x.strokeStyle = 'rgba(250,250,245,0.9)';
    x.lineWidth = 0.8;
    x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 14); x.stroke();
    x.fillStyle = '#9a8060';
    x.beginPath(); x.ellipse(0, 15.5, 1.3, 3, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.85)';
    x.lineWidth = 0.6;
    for (let i = 0; i < 16; i++) {
      const an = -Math.PI / 2 + (i / 15 - 0.5) * 2.6;
      x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(an) * 11, Math.sin(an) * 9 + 2); x.stroke();
    }
    const g = x.createRadialGradient(0, -2, 0, 0, -2, 14);
    g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(0, -2, 14, 0, Math.PI * 2); x.fill();
    x.restore();
  }

  // ---------------- ハンガー・洗濯ばさみ ----------------
  const pa = { x: 0, y: 0 }, pb = { x: 0, y: 0 }, pc = { x: 0, y: 0 };
  function P(g, out) { const C = G.Cloth; return G.project(C.X[g], C.Y[g], C.Z[g], out); }

  function clothespin(x, px, py, ang, col, s) {
    x.save();
    x.translate(px, py);
    x.rotate(ang);
    x.scale(s || 1, s || 1);
    const c = G.hex(col);
    x.fillStyle = 'rgba(0,0,0,0.18)';
    x.beginPath(); x.roundRect ? x.roundRect(-4, -11, 10, 26, 3) : x.rect(-4, -11, 10, 26); x.fill();
    const g = x.createLinearGradient(-5, 0, 5, 0);
    g.addColorStop(0, G.rgb(G.shade(c, 0.75))); g.addColorStop(0.4, G.rgb(G.mixc(c, [255, 255, 255], 0.35))); g.addColorStop(1, G.rgb(G.shade(c, 0.8)));
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(-5, -12); x.lineTo(5, -12); x.lineTo(4.5, 14); x.quadraticCurveTo(0, 17, -4.5, 14); x.closePath();
    x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 0.8;
    x.beginPath(); x.moveTo(0, -11); x.lineTo(0, 13); x.stroke();
    x.strokeStyle = '#b8bec4'; x.lineWidth = 1.6;
    x.beginPath(); x.arc(0, -2, 3.2, 0, Math.PI * 2); x.stroke();
    x.restore();
  }

  function drawHangers(x) {
    const C = G.Cloth;
    const poleY = L.poleY;
    for (const it of C.items) {
      if (it.hook) {
        const top = it.hook.top;
        const mid = Math.floor(top.length / 2);
        const a = P(top[Math.max(0, mid - 1)], pa), b = P(top[Math.min(top.length - 1, mid)], { x: 0, y: 0 });
        const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2 + 2;
        const h = P(it.hook.H, pc);
        // 首の部分（プラスチック）
        x.fillStyle = it.hangerCol || '#e9e9ea';
        x.beginPath(); x.ellipse(cx, cy - 2, 7, 5, 0, 0, Math.PI * 2); x.fill();
        // フック（金属）
        x.lineCap = 'round';
        x.strokeStyle = '#8f969c'; x.lineWidth = 3.6;
        x.beginPath();
        x.moveTo(cx, cy - 4);
        x.quadraticCurveTo((cx + h.x) / 2, (cy + poleY) / 2, h.x, poleY + 2);
        x.arc(h.x - 9, poleY - 1, 9, 0.3, Math.PI * 1.05, true);
        x.stroke();
        x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 1.2;
        x.beginPath();
        x.moveTo(cx - 1, cy - 6);
        x.quadraticCurveTo((cx + h.x) / 2 - 1, (cy + poleY) / 2, h.x - 1, poleY + 1);
        x.stroke();
      }
      for (const p of it.pins) {
        if (p.kind === 'pole') {
          const q = P(p.node, pa);
          clothespin(x, q.x, poleY + 2, 0, it.pinCol || '#7cc4e8', 1.05);
        }
      }
    }
    // ピンチハンガー
    for (const f of C.frames) {
      const FL = P(f.FL, { x: 0, y: 0 }), FR = P(f.FR, { x: 0, y: 0 }), BL = P(f.BL, { x: 0, y: 0 }), BR = P(f.BR, { x: 0, y: 0 });
      const S = P(f.S, { x: 0, y: 0 }), H = P(f.H, { x: 0, y: 0 });
      x.lineCap = 'round';
      // 奥の辺
      x.strokeStyle = '#c9ced3'; x.lineWidth = 5;
      x.beginPath(); x.moveTo(BL.x, BL.y); x.lineTo(BR.x, BR.y); x.stroke();
      // 吊り線
      x.strokeStyle = 'rgba(120,125,130,0.9)'; x.lineWidth = 1.4;
      for (const c of [FL, FR, BL, BR]) { x.beginPath(); x.moveTo(S.x, S.y); x.lineTo(c.x, c.y); x.stroke(); }
      // 側辺・手前の辺
      x.strokeStyle = '#dfe3e6'; x.lineWidth = 5.5;
      x.beginPath(); x.moveTo(BL.x, BL.y); x.lineTo(FL.x, FL.y); x.lineTo(FR.x, FR.y); x.lineTo(BR.x, BR.y); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 1.6;
      x.beginPath(); x.moveTo(FL.x, FL.y - 1.5); x.lineTo(FR.x, FR.y - 1.5); x.stroke();
      // 柱とフック
      x.strokeStyle = '#d5d9dd'; x.lineWidth = 6;
      x.beginPath(); x.moveTo(S.x, S.y); x.lineTo(H.x, poleY + 12); x.stroke();
      x.strokeStyle = '#8f969c'; x.lineWidth = 3.6;
      x.beginPath(); x.moveTo(H.x, poleY + 12); x.lineTo(H.x, poleY + 2); x.arc(H.x - 9, poleY - 1, 9, 0.3, Math.PI * 1.05, true); x.stroke();
      // はさみ
      const cols = ['#f28fb1', '#8fd0f2', '#f5d36b', '#9be3a8', '#c7a6f2', '#f7a86b', '#8fd0f2', '#f28fb1'];
      f.clips.forEach((c, i) => {
        const A = P(c.A, { x: 0, y: 0 }), B = P(c.B, { x: 0, y: 0 });
        const ex = A.x + (B.x - A.x) * c.t, ey = A.y + (B.y - A.y) * c.t;
        const n = P(c.node, pa);
        x.strokeStyle = '#aab0b6'; x.lineWidth = 1.5;
        x.beginPath(); x.moveTo(ex, ey); x.lineTo(n.x, n.y - 10); x.stroke();
        clothespin(x, n.x, n.y - 2, Math.atan2(n.x - ex, ey - n.y) * -0.3, cols[i % cols.length], 0.82);
      });
    }
  }

  G.Props = {
    layout(Lay) { L = Lay; initFox(); },
    updateFox, drawFox, drawFoxHint, fox,
    updatePin, drawPin, pin,
    parts, add, updateParts, drawParts, drawSeed,
    drawHangers,
  };
})();
