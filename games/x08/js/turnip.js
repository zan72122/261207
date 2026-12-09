'use strict';
// ---- 大きなかぶ ----
const Turnip = (() => {
  const T = {};
  const COLORS = {
    white: { body: ['#ffffff', '#f8f6f0', '#e7e1d4', '#c5bba9'], top: 'rgba(150,192,100,0.6)', ring: 'rgba(120,100,80,0.10)', root: '#ece4d4', gloss: 0.6 },
    red: { body: ['#ffa3bf', '#ea4a75', '#c21f50', '#7a1132'], top: 'rgba(120,30,80,0.35)', ring: 'rgba(90,0,30,0.16)', root: '#f1cfd8', gloss: 0.45 },
  };

  T.create = function (round, x, groundY) {
    const color = round % 2 === 1 ? 'red' : 'white';
    const tn = {
      x: x, groundY: groundY, r: 118, rise: 0, riseV: 0, riseTarget: 0,
      shake: 0, shakeX: 0, shakeY: 0, rot: 0, rotV: 0, restRot: 1.05,
      state: 'planted', vx: 0, vy: 0, cy: 0, grow: 1, color, crack: 0, bulge: 0,
      seed: Math.random() * 1000, leaves: [], cracks: [], wobble: 0, dirt: 0, landY: 0,
    };
    const n = 8;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      tn.leaves.push({
        a0: lerp(-0.92, 0.92, u) + rand(-0.07, 0.07),
        len: rand(205, 262) * (1 - Math.abs(u - 0.5) * 0.3),
        wd: rand(50, 64), ang: 0, angV: 0, back: i % 2 === 1, ph: rand(0, TAU),
      });
    }
    tn.leaves.sort((a, b) => (b.back ? 1 : 0) - (a.back ? 1 : 0));
    const R = mulberry32(Math.floor(tn.seed * 1000));
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1;
      const start = 0.6 + R() * 0.5;
      let ang = side > 0 ? (R() - 0.5) * 0.9 : Math.PI + (R() - 0.5) * 0.9;
      if (i >= 8) ang = Math.PI / 2 + (R() - 0.5) * 1.6; // 手前へ
      const pts = [];
      let px = Math.cos(ang) * 120 * start, py = Math.sin(ang) * 22 * start + 4;
      const L = 60 + R() * 120;
      const steps = 7;
      for (let s = 0; s <= steps; s++) {
        pts.push([px, py]);
        const a2 = ang + (R() - 0.5) * 0.9;
        px += Math.cos(a2) * L / steps; py += Math.sin(a2) * L / steps * 0.25;
      }
      tn.cracks.push(pts);
    }
    tn.clods = [];
    for (let i = 0; i < 16; i++) tn.clods.push({ a: R() * TAU, d: 0.7 + R() * 0.5, s: 3 + R() * 6 });
    return tn;
  };

  T.centerY = function (tn) {
    if (tn.state === 'planted' || tn.state === 'growing') return tn.groundY + tn.r * 0.5 - tn.rise + (1 - tn.grow) * tn.r * 0.6;
    return tn.cy;
  };
  T.halfWidthAtGround = function (tn) {
    const dy = T.centerY(tn) - tn.groundY;
    if (dy <= 0) return tn.r * 0.98;
    return Math.sqrt(Math.max(0, tn.r * tn.r - dy * dy)) * 0.98;
  };

  T.kick = function (tn, s) {
    for (const lf of tn.leaves) lf.angV += rand(-1, 1) * s;
  };

  T.update = function (tn, dt, t) {
    const wind = Scene.windAt(t, tn.x);
    if (tn.state === 'planted' || tn.state === 'growing') {
      spring(tn, 'rise', tn.riseTarget, 75, 9, dt);
      const s = tn.shake;
      tn.shakeX = (noise1(t * 26, tn.seed) * 0.8 + Math.sin(t * 61) * 0.35) * s;
      tn.shakeY = noise1(t * 31, tn.seed + 5) * s * 0.35;
      tn.rot = noise1(t * 18, tn.seed + 9) * s * 0.004 + Math.sin(t * 1.1) * 0.004;
      tn.bulge = damp(tn.bulge, Math.max(0, tn.rise) * 0.1 + tn.crack * 3, 6, dt);
    } else if (tn.state === 'flying') {
      tn.vy += 1500 * dt;
      tn.x += tn.vx * dt; tn.cy += tn.vy * dt; tn.rot += tn.rotV * dt;
      tn.shakeX = 0; tn.shakeY = 0;
    } else if (tn.state === 'landed') {
      spring(tn, 'rot', tn.restRot, 40, 5, dt);
      tn.cy = damp(tn.cy, tn.landY, 10, dt);
      tn.x += tn.vx * dt; tn.vx = damp(tn.vx, 0, 3, dt);
    } else if (tn.state === 'rolling') {
      tn.x += tn.vx * dt;
      tn.rot += tn.vx * dt / tn.r;
      tn.cy = tn.landY + Math.abs(Math.sin(tn.rot * 2)) * -4;
    }
    // 葉のばね
    const rotV = tn.state === 'flying' ? tn.rotV : 0;
    for (const lf of tn.leaves) {
      let target = wind * 0.1 + Math.sin(t * 1.4 + lf.ph) * 0.025 - rotV * 0.12;
      if (tn.state === 'landed' || tn.state === 'rolling') {
        // 地面にねかせた時は葉が地面にもぐらないように
        let world = tn.rot + lf.a0 + target;
        world = Math.atan2(Math.sin(world), Math.cos(world));
        if (world > 1.5) target -= world - 1.5;
        if (world < -1.5) target += -1.5 - world;
      }
      lf.angV += ((target - lf.ang) * 32 - lf.angV * 3.2) * dt;
      lf.ang += lf.angV * dt;
    }
  };

  function bodyPath(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, -0.9 * r);
    ctx.bezierCurveTo(0.52 * r, -0.95 * r, 1.02 * r, -0.62 * r, 1.0 * r, -0.08 * r);
    ctx.bezierCurveTo(0.98 * r, 0.42 * r, 0.6 * r, 0.78 * r, 0.14 * r, 0.97 * r);
    ctx.quadraticCurveTo(0.03 * r, 1.03 * r, 0, 1.12 * r);
    ctx.quadraticCurveTo(-0.03 * r, 1.03 * r, -0.14 * r, 0.97 * r);
    ctx.bezierCurveTo(-0.6 * r, 0.78 * r, -0.98 * r, 0.42 * r, -1.0 * r, -0.08 * r);
    ctx.bezierCurveTo(-1.02 * r, -0.62 * r, -0.52 * r, -0.95 * r, 0, -0.9 * r);
    ctx.closePath();
  }

  function drawBody(ctx, r, color, dirt, simple) {
    const C = COLORS[color];
    // ひげ根
    ctx.strokeStyle = C.root; ctx.lineCap = 'round';
    ctx.lineWidth = r * 0.07;
    ctx.beginPath(); ctx.moveTo(0, r * 1.0); ctx.quadraticCurveTo(r * 0.02, r * 1.4, r * 0.1, r * 1.65); ctx.stroke();
    ctx.lineWidth = r * 0.035;
    ctx.beginPath(); ctx.moveTo(r * 0.1, r * 1.6); ctx.quadraticCurveTo(r * 0.16, r * 1.85, r * 0.08, r * 2.05); ctx.stroke();
    ctx.lineWidth = r * 0.012;
    ctx.beginPath(); ctx.moveTo(r * 0.08, r * 2.0); ctx.lineTo(r * 0.02, r * 2.25); ctx.stroke();
    if (!simple) {
      ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(200,185,160,0.7)';
      for (let i = 0; i < 6; i++) {
        const y = r * (1.15 + i * 0.13), sx = i % 2 ? 1 : -1;
        ctx.beginPath(); ctx.moveTo(r * 0.05, y); ctx.quadraticCurveTo(sx * r * 0.12, y + r * 0.05, sx * r * 0.22, y + r * 0.02); ctx.stroke();
      }
    }
    // 本体
    bodyPath(ctx, r);
    const g = ctx.createRadialGradient(-0.38 * r, -0.42 * r, r * 0.05, 0, 0, r * 1.18);
    g.addColorStop(0, C.body[0]); g.addColorStop(0.42, C.body[1]); g.addColorStop(0.8, C.body[2]); g.addColorStop(1, C.body[3]);
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); bodyPath(ctx, r); ctx.clip();
    // 上の色づき
    let tg = ctx.createRadialGradient(0, -0.88 * r, 0, 0, -0.88 * r, r * 0.6);
    tg.addColorStop(0, C.top); tg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tg; ctx.fillRect(-r, -r, 2 * r, r * 0.8);
    if (!simple) {
      // 横すじ
      ctx.strokeStyle = C.ring; ctx.lineWidth = 1.2;
      for (let k = 0; k < 6; k++) {
        const y = -0.55 * r + k * 0.22 * r;
        const w = Math.sqrt(Math.max(0, 1 - (y / r) * (y / r))) * r;
        ctx.beginPath(); ctx.ellipse(0, y, w, r * 0.07, 0, 0.1, Math.PI - 0.1); ctx.stroke();
      }
      // 右下の照り返し（地面の色）
      tg = ctx.createRadialGradient(0.7 * r, 0.6 * r, 0, 0.7 * r, 0.6 * r, r * 0.8);
      tg.addColorStop(0, 'rgba(150,110,70,0.18)'); tg.addColorStop(1, 'rgba(150,110,70,0)');
      ctx.fillStyle = tg; ctx.fillRect(-r, -r, 2 * r, 2.2 * r);
    }
    if (dirt > 0) {
      tg = ctx.createRadialGradient(0.1 * r, 0.95 * r, 0, 0.1 * r, 0.95 * r, r * 0.75);
      tg.addColorStop(0, `rgba(105,74,45,${0.55 * dirt})`); tg.addColorStop(0.6, `rgba(105,74,45,${0.25 * dirt})`); tg.addColorStop(1, 'rgba(105,74,45,0)');
      ctx.fillStyle = tg; ctx.fillRect(-r, 0, 2 * r, 1.2 * r);
      if (!simple) {
        ctx.fillStyle = `rgba(95,65,40,${0.6 * dirt})`;
        for (let i = 0; i < 9; i++) { const a = 0.3 + i * 0.28; ctx.beginPath(); ctx.ellipse(Math.cos(a + 0.6) * r * 0.62, r * (0.55 + (i % 3) * 0.12), 2 + (i % 3), 1.5, 0, 0, TAU); ctx.fill(); }
      }
    }
    // つや
    tg = ctx.createRadialGradient(-0.42 * r, -0.5 * r, 0, -0.42 * r, -0.5 * r, r * 0.3);
    tg.addColorStop(0, `rgba(255,255,255,${C.gloss})`); tg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = tg; ctx.beginPath(); ctx.ellipse(-0.42 * r, -0.5 * r, r * 0.28, r * 0.16, -0.6, 0, TAU); ctx.fill();
    ctx.restore();
    // 葉のつけね
    ctx.fillStyle = color === 'white' ? '#9cc070' : '#8a4a62';
    ctx.beginPath(); ctx.ellipse(0, -0.9 * r, r * 0.13, r * 0.05, 0, 0, TAU); ctx.fill();
  }

  function drawLeaf(ctx, L, W, bend, dark, simple) {
    const N = simple ? 8 : 16;
    const absb = Math.abs(bend);
    const P = s => [bend * L * s * s, -L * s + absb * L * 0.35 * s * s];
    const Tn = s => { const tx = 2 * bend * L * s, ty = -L + 0.7 * absb * L * s; const l = Math.hypot(tx, ty) || 1; return [-ty / l, tx / l]; };
    const hw = s => {
      const u = (s - 0.2) / 0.8;
      if (u <= 0) return 0;
      let w = W * 0.5 * Math.sin(Math.PI * Math.pow(u, 0.72)) * (0.5 + 0.5 * u);
      if (u < 0.62) w *= 0.6 + 0.4 * Math.abs(Math.sin(u * Math.PI * 4.2 + 0.3));
      return w;
    };
    // 葉柄
    ctx.strokeStyle = dark ? '#7aa957' : '#98c873'; ctx.lineCap = 'round';
    ctx.lineWidth = W * 0.11;
    const p0 = P(0), p2 = P(0.24), p1 = P(0.12);
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); ctx.stroke();
    // 葉身
    const left = [], right = [];
    for (let i = 0; i <= N; i++) {
      const s = 0.2 + 0.8 * i / N;
      const p = P(s), n = Tn(s), w = hw(s);
      left.push([p[0] + n[0] * w, p[1] + n[1] * w]);
      right.push([p[0] - n[0] * w, p[1] - n[1] * w]);
    }
    ctx.beginPath();
    ctx.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < left.length; i++) ctx.lineTo(left[i][0], left[i][1]);
    for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
    ctx.closePath();
    const tip = P(1);
    const g = ctx.createLinearGradient(0, 0, tip[0], tip[1]);
    if (dark) { g.addColorStop(0, '#3a6a29'); g.addColorStop(1, '#4f8536'); }
    else { g.addColorStop(0, '#4b8a31'); g.addColorStop(0.6, '#62a043'); g.addColorStop(1, '#7cb554'); }
    ctx.fillStyle = g; ctx.fill();
    if (simple) return;
    // 右半分を少し暗く（光は左上から）
    ctx.beginPath();
    for (let i = 0; i <= N; i++) { const p = P(0.2 + 0.8 * i / N); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
    for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
    ctx.closePath(); ctx.fillStyle = 'rgba(15,45,10,0.2)'; ctx.fill();
    // 葉脈
    ctx.strokeStyle = 'rgba(225,240,195,0.75)'; ctx.lineWidth = Math.max(1, W * 0.045);
    ctx.beginPath();
    for (let i = 0; i <= N; i++) { const p = P(0.2 + 0.75 * i / N); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(215,235,185,0.35)'; ctx.lineWidth = 0.9;
    for (let k = 1; k < 7; k++) {
      const s = 0.25 + k * 0.1, p = P(s), n = Tn(s), w = hw(s + 0.06) * 0.85, q = P(s + 0.07);
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0] + n[0] * w, q[1] + n[1] * w);
      ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0] - n[0] * w, q[1] - n[1] * w); ctx.stroke();
    }
    // ふちの光
    ctx.strokeStyle = 'rgba(200,235,150,0.25)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < left.length; i++) ctx.lineTo(left[i][0], left[i][1]);
    ctx.stroke();
  }

  function drawLeaves(ctx, tn, t, scale, simple) {
    const r = tn.r;
    const g = tn.grow < 1 ? clamp(easeOutBack(clamp(tn.grow, 0, 1)), 0, 1.2) : 1;
    for (const lf of tn.leaves) {
      const jitter = tn.shake * 0.006 * noise1(t * 22 + lf.ph * 10, 3);
      const a = lf.a0 + lf.ang + jitter;
      ctx.save();
      ctx.rotate(a);
      drawLeaf(ctx, lf.len * g * scale, lf.wd * Math.max(0.3, g) * scale, (lf.a0 + lf.ang) * 0.42, lf.back, simple);
      ctx.restore();
    }
  }

  // 穴（抜けたあと）
  T.drawHole = function (ctx, tn, hole, x) {
    if (hole <= 0.01) return;
    const gy = tn.groundY + 4;
    ctx.save();
    ctx.translate(x, gy);
    const rx = 118 * hole, ry = 24 * hole;
    ctx.fillStyle = '#8a6243';
    ctx.beginPath(); ctx.ellipse(0, 2, rx + 22, ry + 9, 0, 0, TAU); ctx.fill();
    const g = ctx.createRadialGradient(0, ry * 0.3, 2, 0, 0, rx);
    g.addColorStop(0, '#1f140c'); g.addColorStop(0.7, '#3d2818'); g.addColorStop(1, '#5c3e27');
    ctx.save(); ctx.scale(1, ry / rx);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(200,165,120,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 1, rx, ry, 0, 0.05, Math.PI - 0.05); ctx.stroke();
    for (const c of tn.clods) {
      const px = Math.cos(c.a) * (rx + 14) * c.d * 1.05, py = Math.sin(c.a) * (ry + 8) * c.d + 2;
      const gg = ctx.createRadialGradient(px - c.s * 0.4, py - c.s * 0.4, 0.5, px, py, c.s);
      gg.addColorStop(0, '#9c7553'); gg.addColorStop(1, '#5a3c26');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(px, py, c.s * hole, c.s * 0.7 * hole, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };

  // 植わっている時の、手前の土の盛り上がりとひび
  T.drawMound = function (ctx, tn, t) {
    if (!(tn.state === 'planted' || tn.state === 'growing')) return;
    const hw = T.halfWidthAtGround(tn);
    const x = tn.x + tn.shakeX * 0.35, y = tn.groundY + 6;
    // ひび
    if (tn.crack > 0.02) {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const pts of tn.cracks) {
        const n = Math.max(1, Math.floor(pts.length * clamp(tn.crack, 0, 1)));
        for (let pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass ? 'rgba(42,24,12,0.9)' : 'rgba(205,170,128,0.45)';
          ctx.lineWidth = pass ? 2.4 : 1.4;
          ctx.beginPath();
          for (let i = 0; i <= n && i < pts.length; i++) {
            const px = x + pts[i][0] * (hw + 30) / 120, py = y - 4 + pts[i][1] + (pass ? 0 : 1.6);
            i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
          }
          ctx.stroke();
        }
      }
    }
    const rx = hw + 34 + tn.bulge * 2, ry = 12 + tn.bulge;
    const g = ctx.createLinearGradient(0, y - ry, 0, y + ry);
    g.addColorStop(0, '#a17a57'); g.addColorStop(0.45, '#7d583b'); g.addColorStop(1, '#5a3d27');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI, TAU); ctx.ellipse(x, y, rx, ry * 0.5, 0, 0, Math.PI); ctx.fill();
    // 土のかたまり
    for (let i = 0; i < tn.clods.length; i++) {
      const c = tn.clods[i];
      const px = x + Math.cos(c.a) * rx * 0.9, py = y - Math.abs(Math.sin(c.a)) * ry * 0.75 + 2;
      const s = c.s * (0.6 + tn.crack * 0.6);
      const gg = ctx.createRadialGradient(px - s * 0.4, py - s * 0.4, 0.4, px, py, s);
      gg.addColorStop(0, '#a98260'); gg.addColorStop(1, '#5b3d27');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(px, py, s, s * 0.7, 0, 0, TAU); ctx.fill();
    }
  };

  T.draw = function (ctx, tn, t) {
    const r = tn.r;
    const cx = tn.x + tn.shakeX, cy = T.centerY(tn) + tn.shakeY;
    const planted = tn.state === 'planted' || tn.state === 'growing';
    // 地面に落ちる影（植わってない時）
    if (!planted) {
      const gy = tn.state === 'flying' ? WORLD.LINE_Y + 30 : tn.landY + r * 0.95;
      const h = Math.max(0, gy - (cy + r));
      const k = clamp(1 - h / 900, 0.1, 1);
      ctx.fillStyle = `rgba(30,20,10,${0.28 * k})`;
      ctx.beginPath(); ctx.ellipse(cx + 18, gy + 2, r * 1.1 * k + 10, 14 * k + 3, 0, 0, TAU); ctx.fill();
    }
    ctx.save();
    if (planted) {
      ctx.beginPath(); ctx.rect(cx - r * 3, cy - r * 6, r * 6, tn.groundY + 2 - (cy - r * 6)); ctx.clip();
    }
    ctx.translate(cx, cy); ctx.rotate(tn.rot);
    if (planted && tn.grow < 1) ctx.scale(lerp(0.3, 1, tn.grow), lerp(0.3, 1, tn.grow));
    drawBody(ctx, r, tn.color, tn.dirt, false);
    ctx.restore();
    if (planted) {
      // 土に接するところの影
      ctx.save();
      ctx.beginPath(); ctx.rect(cx - r * 1.2, tn.groundY - 40, r * 2.4, 42); ctx.clip();
      ctx.translate(cx, cy); ctx.rotate(tn.rot);
      bodyPath(ctx, r); ctx.clip();
      const sg = ctx.createLinearGradient(0, tn.groundY - cy - 34, 0, tn.groundY - cy + 2);
      sg.addColorStop(0, 'rgba(90,60,35,0)'); sg.addColorStop(1, 'rgba(90,60,35,0.45)');
      ctx.fillStyle = sg; ctx.fillRect(-r * 1.2, tn.groundY - cy - 40, r * 2.4, 44);
      ctx.restore();
    }
    // 葉（地面で切らない）
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(tn.rot);
    const gs = planted && tn.grow < 1 ? lerp(0.3, 1, tn.grow) : 1;
    ctx.translate(0, -0.88 * r * gs);
    drawLeaves(ctx, tn, t, 1, false);
    ctx.restore();
  };

  T.drawMini = function (ctx, x, y, s, color) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(1.2);
    const fake = { r: 118, grow: 1, shake: 0, leaves: [-0.5, -0.1, 0.3, 0.6].map((a, i) => ({ a0: a, ang: 0, len: 200, wd: 55, ph: i, back: i % 2 })) };
    ctx.save(); ctx.translate(0, -0.88 * 118); drawLeaves(ctx, fake, 0, 1, true); ctx.restore();
    drawBody(ctx, 118, color, 0.5, true);
    ctx.restore();
  };

  return T;
})();
