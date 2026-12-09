'use strict';
// Board, rope, hose stream, droplets, food pellets, insects, tree, tulips, foreground grass, cloud shadows, hint hand.
(function () {
  const X = window.X,
    W = X.W,
    S = X.S;
  const P = (X.Props = {});
  const SHX = 0.66,
    SHY = 0.09; // shadow offset per unit height (sun from upper left)

  // ======================= BOARD =======================
  const B = (X.Board = {
    state: 'set',
    w: W.board.w,
    h: W.board.h,
    C: [W.board.x, W.board.y + 9, W.board.h / 2],
    pitch: 0,
    yaw: 0,
    roll: 0,
    shake: 0,
    lift: 0,
    t: 0,
    texF: null,
    texB: null,
  });
  const BASE_Y = W.board.y + 9;

  function woodTex(wet) {
    const TW = 300,
      TH = 132;
    const c = document.createElement('canvas');
    c.width = TW;
    c.height = TH;
    const x = c.getContext('2d');
    const base = wet ? [118, 90, 62] : [196, 160, 112];
    const g = x.createLinearGradient(0, 0, 0, TH);
    g.addColorStop(0, X.css(X.shade(base, 1.06)));
    g.addColorStop(1, X.css(X.shade(base, 0.92)));
    x.fillStyle = g;
    x.fillRect(0, 0, TW, TH);
    const rnd = X.mulberry32(wet ? 5 : 3);
    // grain
    for (let i = 0; i < 46; i++) {
      const y0 = rnd() * TH;
      x.strokeStyle = X.css(X.shade(base, 0.72 + rnd() * 0.18), 0.35 + rnd() * 0.3);
      x.lineWidth = 0.6 + rnd() * 1.4;
      x.beginPath();
      for (let px = 0; px <= TW; px += 10) {
        const y = y0 + Math.sin(px * 0.013 + i) * 3 + Math.sin(px * 0.05 + i * 2) * 1.2;
        if (px === 0) x.moveTo(px, y);
        else x.lineTo(px, y);
      }
      x.stroke();
    }
    // knot
    const kx = 210,
      ky = 70;
    for (let r = 14; r > 2; r -= 2.5) {
      x.strokeStyle = X.css(X.shade(base, 0.6), 0.5);
      x.lineWidth = 1.2;
      X.ell(x, kx, ky, r * 1.6, r * 0.7, 0);
      x.stroke();
    }
    x.fillStyle = X.css(X.shade(base, 0.45), 0.8);
    X.ell(x, kx, ky, 4, 2.4, 0);
    x.fill();
    // damp lower part
    const dg = x.createLinearGradient(0, TH * 0.45, 0, TH);
    dg.addColorStop(0, 'rgba(60,40,20,0)');
    dg.addColorStop(1, wet ? 'rgba(40,28,16,0.45)' : 'rgba(70,46,24,0.5)');
    x.fillStyle = dg;
    x.fillRect(0, 0, TW, TH);
    // worn edges
    x.strokeStyle = 'rgba(255,240,210,0.35)';
    x.lineWidth = 3;
    x.strokeRect(1.5, 1.5, TW - 3, TH - 3);
    x.strokeStyle = 'rgba(60,40,20,0.4)';
    x.lineWidth = 1.5;
    x.strokeRect(0.75, 0.75, TW - 1.5, TH - 1.5);
    // rope hole
    x.fillStyle = '#2a1c10';
    X.ell(x, TW / 2, 20, 7, 6, 0);
    x.fill();
    return c;
  }

  B.init = function () {
    B.texF = woodTex(false);
    B.texB = woodTex(true);
  };

  function rot(vx, vy, vz, B) {
    // roll within face plane, pitch around x, yaw around z
    const cp = Math.cos(B.pitch),
      sp = Math.sin(B.pitch);
    const cr = Math.cos(B.roll),
      sr = Math.sin(B.roll);
    const cy = Math.cos(B.yaw),
      sy = Math.sin(B.yaw);
    // local axes: u=(1,0,0) v=(0,0,1) n=(0,1,0)
    // apply roll: mix u and v
    let x1 = vx * cr - vz * sr,
      z1 = vx * sr + vz * cr,
      y1 = vy;
    // pitch: rotates v toward +y (top falls toward viewer)
    let y2 = y1 * cp + z1 * sp,
      z2 = -y1 * sp + z1 * cp;
    // yaw
    return [x1 * cy - y2 * sy, x1 * sy + y2 * cy, z2];
  }
  B.frame = function () {
    const U = rot(B.w, 0, 0, B),
      V = rot(0, 0, B.h, B),
      N = rot(0, 1, 0, B);
    const O = [B.C[0] - V[0] / 2, B.C[1] - V[1] / 2, B.C[2] - V[2] / 2];
    return { U, V, N, O };
  };
  B.handle = function () {
    const f = B.frame();
    const t = 1 - 20 / 132;
    return [f.O[0] + f.V[0] * t + f.N[0] * 3, f.O[1] + f.V[1] * t + f.N[1] * 3, f.O[2] + f.V[2] * t + f.N[2] * 3];
  };

  B.release = function () {
    B.state = 'fly';
    B.t = 0;
    B.from = B.C.slice();
  };

  B.update = function (dt, G) {
    if (B.state === 'set') {
      B.shake *= Math.exp(-dt * 6);
      B.lift *= Math.exp(-dt * 5);
      B.roll = Math.sin(G.t * 38) * B.shake * 0.05;
      B.pitch = B.shake * 0.06 + B.tilt * 0.12;
      B.C[2] = W.board.h / 2 + B.lift * 4;
    } else if (B.state === 'fly') {
      B.t += dt;
      const T = 0.95;
      const t = Math.min(1, B.t / T);
      const e = X.easeOut(t);
      const to = [948, 552];
      B.C[0] = X.lerp(B.from[0], to[0], e);
      B.C[1] = X.lerp(B.from[1], to[1], e);
      B.C[2] = X.lerp(B.from[2], 4, t) + 105 * Math.sin(Math.PI * t);
      B.pitch = X.lerp(0, Math.PI / 2, X.easeInOut(t)) + Math.sin(Math.PI * t) * 0.5;
      B.yaw = X.lerp(0, -0.42, e);
      B.roll = Math.sin(Math.PI * t) * 0.5;
      if (t >= 1) {
        B.state = 'bounce';
        B.t = 0;
        if (X.Audio) X.Audio.thud(1);
        for (let i = 0; i < 10; i++) P.drop(B.C[0] + X.R(-60, 60), B.C[1] + X.R(-12, 12), 2, X.R(-40, 40), X.R(-10, 10), X.R(60, 140), 0.7, 'grass');
      }
    } else if (B.state === 'bounce') {
      B.t += dt;
      const t = Math.min(1, B.t / 0.38);
      B.C[2] = 4 + 16 * Math.sin(Math.PI * t);
      B.pitch = Math.PI / 2 - Math.sin(Math.PI * t) * 0.12;
      B.C[0] += dt * 20 * (1 - t);
      if (t >= 1) {
        B.state = 'lying';
        B.C[2] = 4;
        B.pitch = Math.PI / 2;
        if (X.Audio) X.Audio.thud(0.4);
      }
    }
  };
  B.tilt = 0;

  function quad(ctx, tex, f, off) {
    // texture (0..TW, 0..TH) -> parallelogram; top of texture = top edge of the board
    const TW = tex.width,
      TH = tex.height;
    const Us = [f.U[0], f.U[1] - f.U[2]],
      Vs = [f.V[0], f.V[1] - f.V[2]];
    const ox = f.O[0] - f.U[0] / 2 + f.V[0] + off[0],
      oy = f.O[1] - f.U[1] / 2 + f.V[1] - (f.O[2] - f.U[2] / 2 + f.V[2]) + off[1];
    ctx.save();
    ctx.transform(Us[0] / TW, Us[1] / TW, -Vs[0] / TH, -Vs[1] / TH, ox, oy);
    ctx.drawImage(tex, 0, 0);
    ctx.restore();
  }
  function polyOf(f, off) {
    const p = [];
    const c = [
      [-0.5, 0],
      [0.5, 0],
      [0.5, 1],
      [-0.5, 1],
    ];
    for (const [a, b] of c) {
      const x = f.O[0] + f.U[0] * a + f.V[0] * b,
        y = f.O[1] + f.U[1] * a + f.V[1] * b,
        z = f.O[2] + f.U[2] * a + f.V[2] * b;
      p.push([x + off[0], y - z + off[1], x, y, z]);
    }
    return p;
  }

  B.draw = function (ctx) {
    const f = B.frame();
    // shadow on the ground
    const pts = polyOf(f, [0, 0]);
    ctx.fillStyle = 'rgba(20,26,10,0.32)';
    ctx.beginPath();
    for (const p of pts) ctx.lineTo(p[2] + p[4] * SHX + 6, p[3] + p[4] * SHY + 3);
    ctx.fill();
    const V3 = [0, 0.76, 0.65];
    const nd = f.N[0] * V3[0] + f.N[1] * V3[1] + f.N[2] * V3[2];
    const T = 5; // thickness
    const back = [-f.N[0] * T * Math.sign(nd || 1), -(f.N[1] - f.N[2]) * T * Math.sign(nd || 1)];
    // edge (thickness)
    const pb = polyOf(f, back);
    ctx.fillStyle = '#5e4430';
    ctx.beginPath();
    for (const p of pb) ctx.lineTo(p[0], p[1]);
    ctx.fill();
    // join edges
    ctx.fillStyle = '#8c6a44';
    for (let i = 0; i < 4; i++) {
      const a = pts[i],
        b = pts[(i + 1) % 4],
        c = pb[(i + 1) % 4],
        d = pb[i];
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(d[0], d[1]);
      ctx.fill();
    }
    quad(ctx, nd >= 0 ? B.texF : B.texB, f, [0, 0]);
    if (B.state === 'set') {
      // soil packed against both ends
      for (const side of [-1, 1]) {
        const x = W.board.x + side * (B.w / 2 - 6);
        for (let i = 0; i < 7; i++) {
          const cx = x + side * (i % 3) * 5 - side * 4,
            cy = BASE_Y - 4 - i * 5 + Math.sin(i * 3) * 2;
          const s = 7 - i * 0.6;
          ctx.fillStyle = i % 2 ? '#7f6044' : '#94724f';
          X.ell(ctx, cx, cy, s, s * 0.7, 0);
          ctx.fill();
        }
      }
    }
  };

  // ======================= ROPE =======================
  const RP = (X.Rope = { n: 40, pts: [], prev: [], seg: 10, pins: [], loose: false });
  RP.init = function (anchors) {
    // anchors: [{p:[x,y,z]}...] in order, first = board handle
    let tot = 0;
    const d = [0];
    for (let i = 1; i < anchors.length; i++) {
      const a = anchors[i - 1].p,
        b = anchors[i].p;
      tot += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      d.push(tot);
    }
    const len = tot * 1.04;
    RP.seg = len / (RP.n - 1);
    RP.pts = [];
    RP.prev = [];
    RP.pins = anchors.map((a, i) => ({ i: Math.round((d[i] / tot) * (RP.n - 1) / 1.0 * (tot / len)), ref: a.ref }));
    RP.pins[RP.pins.length - 1].i = RP.n - 1;
    // place points along the anchors
    for (let i = 0; i < RP.n; i++) {
      const s = (i / (RP.n - 1)) * len;
      let k = 0;
      while (k < d.length - 2 && d[k + 1] < s) k++;
      const a = anchors[k].p,
        b = anchors[Math.min(k + 1, anchors.length - 1)].p;
      const t = X.clamp((s - d[k]) / Math.max(1, d[k + 1] - d[k]), 0, 1);
      const p = [X.lerp(a[0], b[0], t), X.lerp(a[1], b[1], t), X.lerp(a[2], b[2], t)];
      RP.pts.push(p);
      RP.prev.push(p.slice());
    }
  };
  RP.update = function (dt, anchorPos) {
    const n = RP.n,
      pts = RP.pts,
      prev = RP.prev;
    const g = 900;
    for (let i = 0; i < n; i++) {
      const p = pts[i],
        q = prev[i];
      const onG = p[2] <= 0.5;
      const damp = onG ? 0.7 : 0.985;
      const vx = (p[0] - q[0]) * damp,
        vy = (p[1] - q[1]) * damp,
        vz = (p[2] - q[2]) * 0.985;
      q[0] = p[0];
      q[1] = p[1];
      q[2] = p[2];
      p[0] += vx;
      p[1] += vy;
      p[2] += vz - g * dt * dt;
    }
    for (let it = 0; it < 14; it++) {
      for (let i = 0; i < n - 1; i++) {
        const a = pts[i],
          b = pts[i + 1];
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          dz = b[2] - a[2];
        const dd = Math.hypot(dx, dy, dz) || 0.001;
        const diff = ((dd - RP.seg) / dd) * 0.5;
        a[0] += dx * diff;
        a[1] += dy * diff;
        a[2] += dz * diff;
        b[0] -= dx * diff;
        b[1] -= dy * diff;
        b[2] -= dz * diff;
      }
      for (const pin of RP.pins) {
        const pos = anchorPos(pin.ref);
        if (!pos) continue;
        const p = pts[pin.i];
        p[0] = pos[0];
        p[1] = pos[1];
        p[2] = pos[2];
      }
      for (let i = 0; i < n; i++) if (pts[i][2] < 0) pts[i][2] = 0;
    }
  };
  function ropePath(ctx, proj) {
    const pts = RP.pts;
    ctx.beginPath();
    let p0 = proj(pts[0]);
    ctx.moveTo(p0[0], p0[1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const a = proj(pts[i]),
        b = proj(pts[i + 1]);
      ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    const e = proj(pts[pts.length - 1]);
    ctx.lineTo(e[0], e[1]);
  }
  RP.drawShadow = function (ctx) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ropePath(ctx, (p) => [p[0] + p[2] * SHX + 2, p[1] + p[2] * SHY + 2]);
    ctx.strokeStyle = 'rgba(20,28,10,0.22)';
    ctx.lineWidth = 5;
    ctx.stroke();
  };
  RP.draw = function (ctx) {
    const proj = (p) => [p[0], p[1] - p[2]];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ropePath(ctx, proj);
    ctx.strokeStyle = '#7a5a32';
    ctx.lineWidth = 5.2;
    ctx.stroke();
    ropePath(ctx, proj);
    ctx.strokeStyle = '#c9a266';
    ctx.lineWidth = 3.6;
    ctx.stroke();
    // twisted strands
    const pts = RP.pts;
    ctx.strokeStyle = 'rgba(110,80,40,0.75)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < pts.length - 1; i++) {
      const a = proj(pts[i]),
        b = proj(pts[i + 1]);
      const dx = b[0] - a[0],
        dy = b[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l,
        ny = dx / l;
      const steps = Math.max(1, Math.floor(l / 4.5));
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const x = a[0] + dx * t,
          y = a[1] + dy * t;
        ctx.moveTo(x - nx * 1.6 - (dx / l) * 1.2, y - ny * 1.6 - (dy / l) * 1.2);
        ctx.lineTo(x + nx * 1.6 + (dx / l) * 1.2, y + ny * 1.6 + (dy / l) * 1.2);
      }
    }
    ctx.stroke();
    ropePath(ctx, (p) => [p[0] - 0.8, p[1] - p[2] - 1.1]);
    ctx.strokeStyle = 'rgba(255,236,190,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    // knot at the free end
    const e = proj(pts[pts.length - 1]);
    const e2 = proj(pts[pts.length - 2]);
    const a = Math.atan2(e[1] - e2[1], e[0] - e2[0]);
    ctx.save();
    ctx.translate(e[0], e[1]);
    ctx.rotate(a);
    ctx.fillStyle = '#a8834c';
    X.ell(ctx, 3, 0, 7, 5.5);
    ctx.fill();
    ctx.strokeStyle = '#6d5030';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = '#c9a266';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, -1);
    ctx.quadraticCurveTo(16, -4, 18, 1);
    ctx.stroke();
    ctx.restore();
  };
  RP.end = function () {
    const p = RP.pts[RP.pts.length - 1];
    return [p[0], p[1] - p[2]];
  };

  // ======================= PARTICLES =======================
  const parts = [];
  P.drop = function (x, y, z, vx, vy, vz, size, kind) {
    if (parts.length > 500) return;
    parts.push({ x, y, z, vx, vy, vz, s: size, kind: kind || 'drop', life: 0, rot: Math.random() * 6 });
  };
  P.updateParts = function (dt, G) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vz -= (p.kind === 'mist' ? 60 : 900) * dt;
      if (p.kind === 'mist') {
        p.vx *= 0.97;
        p.vy *= 0.97;
      }
      if (p.z <= 0 || p.life > 3) {
        if (p.kind === 'drop' && p.s > 1.4 && S.depthAt(p.x, p.y) > 0.08 && Math.random() < 0.25) G.addRipple(p.x, p.y, 0.25);
        parts.splice(i, 1);
      }
    }
  };
  P.drawParts = function (ctx) {
    for (const p of parts) {
      const sx = p.x,
        sy = p.y - p.z;
      if (p.kind === 'drop') {
        const sp = Math.hypot(p.vx, p.vy - p.vz) * 0.012;
        const a = Math.atan2(-p.vz + p.vy, p.vx);
        ctx.fillStyle = 'rgba(236,246,250,0.75)';
        X.ell(ctx, sx, sy, p.s * (1 + sp), p.s * 0.8, a);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        X.ell(ctx, sx - p.s * 0.3, sy - p.s * 0.3, p.s * 0.35, p.s * 0.3);
        ctx.fill();
      } else if (p.kind === 'mist') {
        const a = Math.max(0, 0.22 * (1 - p.life / 1.6));
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, p.s);
        g.addColorStop(0, 'rgba(250,252,252,' + a.toFixed(3) + ')');
        g.addColorStop(1, 'rgba(250,252,252,0)');
        ctx.fillStyle = g;
        ctx.fillRect(sx - p.s, sy - p.s, p.s * 2, p.s * 2);
      } else if (p.kind === 'grass') {
        ctx.strokeStyle = '#6e9a3e';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(p.rot + p.life * 9) * 4, sy + Math.sin(p.rot + p.life * 9) * 4);
        ctx.stroke();
      }
    }
  };

  // ======================= FOOD PELLETS =======================
  P.drawPellets = function (ctx, pellets, t) {
    for (const p of pellets) {
      if (p.state === 'eaten') continue;
      const z = p.state === 'fall' ? p.z : 0;
      const bob = p.state === 'float' ? Math.sin(t * 3 + p.ph) * 0.4 : 0;
      if (p.state === 'fall') X.blob(ctx, p.x + z * SHX, p.y + z * SHY, 3, 1.5, 0.3);
      ctx.fillStyle = '#8a5a2c';
      X.ell(ctx, p.x, p.y - z + bob, 2.6, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(230,180,120,0.85)';
      X.ell(ctx, p.x - 0.8, p.y - z + bob - 0.7, 1, 0.7);
      ctx.fill();
    }
  };

  // ======================= HOSE STREAM =======================
  P.drawHoseStream = function (ctx, t) {
    const N = W.hoseNozzle,
      H = W.hoseHit;
    const x0 = N.x + 9,
      y0 = N.y + 3;
    const cx = (x0 + H.x) / 2 + 2,
      cy = Math.min(y0, H.y) - 5 + Math.sin(t * 23) * 0.6;
    ctx.lineCap = 'round';
    const layers = [
      [6, 'rgba(190,220,235,0.28)'],
      [3.6, 'rgba(235,248,255,0.5)'],
      [1.4, 'rgba(255,255,255,0.85)'],
    ];
    for (const [w, c] of layers) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, H.x, H.y - 1);
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.stroke();
    }
    // glints running along the stream
    for (let i = 0; i < 3; i++) {
      const u = (t * 2.2 + i / 3) % 1;
      const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * H.x;
      const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * (H.y - 1);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      X.ell(ctx, x, y, 1.6, 1.1);
      ctx.fill();
    }
    // little splash at impact
    for (let i = 0; i < 6; i++) {
      const ph = (t * 3 + i / 6) % 1;
      const a = i * 1.7 + Math.floor(t * 3 + i / 6) * 2.3;
      const r = 2 + ph * 7;
      ctx.fillStyle = 'rgba(245,252,255,' + (0.7 * (1 - ph)).toFixed(3) + ')';
      X.ell(ctx, H.x + Math.cos(a) * r, H.y - 1 - Math.sin(ph * Math.PI) * 5 + Math.sin(a) * r * 0.3, 1.3, 1.1);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1;
    X.ell(ctx, H.x, H.y, 6 + Math.sin(t * 9) * 1.2, 2.6, 0);
    ctx.stroke();
  };

  // ======================= INSECTS =======================
  const bugs = [];
  P.addButterfly = function (x, y) {
    bugs.push({ kind: 'bfly', x, y, z: 40, vx: 0, vy: 0, t: Math.random() * 10, tx: x, ty: y, rest: 0 });
  };
  P.addDragonfly = function (x, y) {
    bugs.push({ kind: 'dfly', x, y, z: 70, a: 0, t: Math.random() * 10, tx: x, ty: y, hold: 0, perch: null });
  };
  P.updateBugs = function (dt, G) {
    for (const b of bugs) {
      b.t += dt;
      if (b.kind === 'bfly') {
        if (Math.hypot(b.tx - b.x, b.ty - b.y) < 20 || Math.random() < dt * 0.15) {
          b.tx = X.clamp(b.x + X.R(-260, 260), G.cam.vx0 + 60, G.cam.vx0 + G.cam.vw - 60);
          b.ty = X.clamp(b.y + X.R(-160, 160), 240, 980);
        }
        const dx = b.tx - b.x,
          dy = b.ty - b.y,
          d = Math.hypot(dx, dy) || 1;
        b.vx += ((dx / d) * 60 - b.vx) * dt * 1.5 + X.R(-1, 1) * 140 * dt;
        b.vy += ((dy / d) * 40 - b.vy) * dt * 1.5 + X.R(-1, 1) * 100 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z = 36 + Math.sin(b.t * 2.3) * 12 + Math.sin(b.t * 7.1) * 4;
      } else {
        // dragonfly: dart, hover, sometimes perch on the board
        b.hold -= dt;
        if (b.hold <= 0) {
          if (b.perch) b.perch = null;
          const r = Math.random();
          if (r < 0.25 && X.Board.state === 'lying') {
            const h = X.Board.handle();
            b.tx = h[0] + X.R(-30, 30);
            b.ty = h[1] + X.R(-6, 6);
            b.perch = 'board';
            b.hold = 2 + Math.random() * 3;
          } else {
            const Hh = W.hollow;
            const a = Math.random() * Math.PI * 2,
              rr = Math.sqrt(Math.random()) * 0.8;
            b.tx = Hh.cx + Math.cos(a) * Hh.rx * rr;
            b.ty = Hh.cy + Math.sin(a) * Hh.ry * rr;
            b.hold = 0.8 + Math.random() * 1.8;
          }
        }
        const dx = b.tx - b.x,
          dy = b.ty - b.y;
        const d = Math.hypot(dx, dy);
        const sp = Math.min(d * 5, 320);
        if (d > 1) {
          b.x += (dx / d) * sp * dt;
          b.y += (dy / d) * sp * dt;
          if (d > 8) b.a = X.angTo(b.a, Math.atan2(dy, dx), Math.min(1, dt * 10));
        }
        const tz = b.perch && d < 6 ? 14 : 55 + Math.sin(b.t * 1.7) * 10;
        b.z += (tz - b.z) * Math.min(1, dt * 4);
        if (!b.perch && d < 4 && Math.random() < dt * 0.6 && S.depthAt(b.x, b.y) > 0.2) {
          // tail-dip on the water surface
          G.addRipple(b.x, b.y, 0.3);
        }
      }
    }
  };
  P.drawBugShadows = function (ctx) {
    for (const b of bugs) X.blob(ctx, b.x + b.z * SHX, b.y + b.z * SHY, b.kind === 'bfly' ? 12 : 12, 3.5, 0.16);
  };
  P.drawBugs = function (ctx) {
    for (const b of bugs) {
      const x = b.x,
        y = b.y - b.z;
      if (b.kind === 'bfly') {
        const f = Math.abs(Math.cos(b.t * 15));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(b.vy, b.vx) * 0.2 - 0.2);
        ctx.scale(1.25, 1.25);
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.scale(side * (0.18 + 0.82 * f), 1);
          // fore wing
          const g = ctx.createLinearGradient(0, -10, 14, 0);
          g.addColorStop(0, '#fffef6');
          g.addColorStop(1, '#f3f0dc');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(0.5, -2);
          ctx.bezierCurveTo(3, -12, 13, -14, 15, -9);
          ctx.bezierCurveTo(16, -4, 10, 0, 1, 0);
          ctx.fill();
          ctx.fillStyle = '#3a3a36';
          ctx.beginPath();
          ctx.moveTo(10, -12.6);
          ctx.bezierCurveTo(13, -13.2, 15.4, -11, 15, -8.5);
          ctx.lineTo(12, -9.5);
          ctx.closePath();
          ctx.fill();
          X.ell(ctx, 9, -6, 1.5, 1.5);
          ctx.fill();
          // hind wing
          ctx.fillStyle = '#fbf8e6';
          ctx.beginPath();
          ctx.moveTo(0.5, 0);
          ctx.bezierCurveTo(8, -1, 12, 4, 9, 8);
          ctx.bezierCurveTo(6, 11, 1, 7, 0.5, 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(120,120,100,0.45)';
          ctx.lineWidth = 0.5;
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = '#2e2e28';
        X.ell(ctx, 0, 0.5, 1.2, 6);
        ctx.fill();
        ctx.strokeStyle = '#2e2e28';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.lineTo(-2, -9);
        ctx.moveTo(0, -5);
        ctx.lineTo(2, -9);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(b.a);
        ctx.scale(1.6, 1.3);
        const fl = b.perch && Math.hypot(b.tx - b.x, b.ty - b.y) < 6 ? 0 : Math.sin(b.t * 60);
        // wings
        for (const [wx, side] of [
          [2, -1],
          [2, 1],
          [-2, -1],
          [-2, 1],
        ]) {
          ctx.save();
          ctx.translate(wx, 0);
          ctx.rotate(side * (Math.PI / 2 - 0.1 + (wx > 0 ? -0.15 : 0.15)) + fl * 0.25 * side);
          const g = ctx.createLinearGradient(0, 0, 19, 0);
          g.addColorStop(0, 'rgba(230,240,250,0.65)');
          g.addColorStop(1, 'rgba(230,240,250,0.25)');
          ctx.fillStyle = g;
          X.ell(ctx, 10, 0, 10, 2.6);
          ctx.fill();
          ctx.strokeStyle = 'rgba(80,90,100,0.35)';
          ctx.lineWidth = 0.4;
          ctx.stroke();
          ctx.restore();
        }
        // body (シオカラトンボ: blue-grey abdomen with dark tip)
        ctx.fillStyle = '#7fa3c0';
        X.ell(ctx, -11, 0, 12, 1.6);
        ctx.fill();
        ctx.fillStyle = '#1e2228';
        X.ell(ctx, -21, 0, 3.5, 1.4);
        ctx.fill();
        ctx.fillStyle = '#3d4a36';
        X.ell(ctx, 1.5, 0, 3.6, 2.4);
        ctx.fill();
        ctx.fillStyle = '#4c6a7c';
        X.ell(ctx, 5.6, 0, 2.4, 3);
        ctx.fill();
        ctx.restore();
      }
    }
  };

  // ======================= TREE (top right) =======================
  let clusters = [];
  function makeCluster(r, seed) {
    const rnd = X.mulberry32(seed);
    const s = Math.ceil(r * 2.4);
    const c = document.createElement('canvas');
    c.width = s * 2;
    c.height = s * 2;
    const x = c.getContext('2d');
    x.scale(2, 2);
    const cx = s / 2,
      cy = s / 2;
    const n = Math.floor(r * 3.2);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2,
        rr = Math.sqrt(rnd()) * r;
      const lx = cx + Math.cos(a) * rr,
        ly = cy + Math.sin(a) * rr * 0.8;
      const lit = 0.6 + 0.55 * X.clamp((-Math.cos(a) * 0.55 - Math.sin(a) * 0.8) * (rr / r) + 0.2, -0.5, 1);
      const ls = 5 + rnd() * 4;
      x.fillStyle = X.rgb(X.clamp(70 * lit + rnd() * 14, 0, 255), X.clamp(118 * lit + rnd() * 14, 0, 255), X.clamp(46 * lit, 0, 255));
      x.save();
      x.translate(lx, ly);
      x.rotate(rnd() * Math.PI);
      x.beginPath();
      x.moveTo(-ls, 0);
      x.quadraticCurveTo(0, -ls * 0.55, ls, 0);
      x.quadraticCurveTo(0, ls * 0.55, -ls, 0);
      x.fill();
      x.restore();
    }
    return { c, s };
  }
  P.initTree = function () {
    clusters = [];
    const spec = [
      [1650, -120, 110],
      [1560, -40, 85],
      [1480, 20, 70],
      [1400, 60, 58],
      [1330, 88, 46],
      [1470, -100, 80],
      [1360, -20, 60],
      [1280, 40, 44],
      [1590, 70, 66],
      [1700, 30, 80],
      [1520, 110, 50],
    ];
    let seed = 300;
    for (const [x, y, r] of spec) {
      const cl = makeCluster(r, seed++);
      clusters.push({ x, y, r, ...cl, ph: Math.random() * 6 });
    }
  };
  P.drawTreeShade = function (ctx, t) {
    // dappled shade on the upper lawn below the canopy
    for (let i = 0; i < clusters.length; i++) {
      const c = clusters[i];
      const sx = Math.sin(t * 0.7 + c.ph) * 4;
      const gx = c.x + 210 + sx,
        gy = 230 + (c.y + 120) * 0.45;
      X.blob(ctx, gx, gy, c.r * 1.1, c.r * 0.45, 0.13);
    }
  };
  P.drawTree = function (ctx, t) {
    // branches
    ctx.strokeStyle = '#4b3a2a';
    ctx.lineCap = 'round';
    const sw = Math.sin(t * 0.8) * 3;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(1760, -60);
    ctx.quadraticCurveTo(1560, -20, 1380 + sw, 60);
    ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(1560, -20);
    ctx.quadraticCurveTo(1450, 0, 1300 + sw, 40);
    ctx.stroke();
    for (const c of clusters) {
      const a = Math.sin(t * 0.9 + c.ph) * 0.035 + Math.sin(t * 2.3 + c.ph * 2) * 0.01;
      ctx.save();
      ctx.translate(c.x + Math.sin(t * 0.9 + c.ph) * 3, c.y);
      ctx.rotate(a);
      ctx.drawImage(c.c, -c.s / 2, -c.s / 2, c.s, c.s);
      ctx.restore();
    }
  };

  // ======================= TULIPS =======================
  const tulips = [];
  P.initTulips = function () {
    const cols = [
      [226, 40, 46],
      [250, 200, 40],
      [240, 120, 160],
      [226, 40, 46],
      [250, 250, 245],
      [250, 200, 40],
    ];
    for (let i = 0; i < 6; i++) tulips.push({ x: 1392 + i * 22 + X.R(-3, 3), h: 38 + X.R(0, 12), c: cols[i], ph: Math.random() * 6 });
  };
  P.drawTulips = function (ctx, t) {
    const px = 1380,
      py = 262;
    X.blob(ctx, px + 80, py + 26, 90, 12, 0.35);
    for (const tp of tulips) {
      const sw = Math.sin(t * 1.3 + tp.ph) * 3;
      const bx = tp.x,
        by = py + 2;
      const fx = bx + sw,
        fy = by - tp.h;
      ctx.strokeStyle = '#4f8a32';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx, by - tp.h * 0.5, fx, fy);
      ctx.stroke();
      ctx.fillStyle = '#5c9a3a';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx - 10, by - 16, bx - 4 + sw * 0.3, by - 26);
      ctx.quadraticCurveTo(bx - 2, by - 12, bx, by);
      ctx.fill();
      const g = ctx.createLinearGradient(fx - 7, 0, fx + 7, 0);
      g.addColorStop(0, X.css(X.shade(tp.c, 1.08)));
      g.addColorStop(1, X.css(X.shade(tp.c, 0.78)));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(fx - 7, fy - 12);
      ctx.lineTo(fx - 3.5, fy - 7);
      ctx.lineTo(fx, fy - 13);
      ctx.lineTo(fx + 3.5, fy - 7);
      ctx.lineTo(fx + 7, fy - 12);
      ctx.quadraticCurveTo(fx + 8, fy + 2, fx, fy + 2);
      ctx.quadraticCurveTo(fx - 8, fy + 2, fx - 7, fy - 12);
      ctx.fill();
    }
    // planter box
    const g = ctx.createLinearGradient(0, py - 6, 0, py + 22);
    g.addColorStop(0, '#c27a4a');
    g.addColorStop(1, '#8a4e2c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(px, py - 4);
    ctx.lineTo(px + 150, py - 4);
    ctx.lineTo(px + 146, py + 22);
    ctx.lineTo(px + 4, py + 22);
    ctx.fill();
    ctx.fillStyle = '#d98d5a';
    ctx.fillRect(px - 2, py - 7, 154, 5);
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(px + 2, py - 7, 146, 2);
  };

  // ======================= FOREGROUND GRASS =======================
  let tufts = [];
  function makeTuft(seed) {
    const rnd = X.mulberry32(seed);
    const c = document.createElement('canvas');
    const w = 90,
      h = 90;
    c.width = w * 2;
    c.height = h * 2;
    const x = c.getContext('2d');
    x.scale(2, 2);
    const n = 16 + ((rnd() * 10) | 0);
    for (let i = 0; i < n; i++) {
      const bx = w / 2 + (rnd() - 0.5) * 34;
      const len = 30 + rnd() * 52;
      const lean = (rnd() - 0.5) * 40;
      const lit = 0.55 + rnd() * 0.5;
      x.fillStyle = X.rgb(64 * lit + 10, 112 * lit + 14, 40 * lit + 6);
      x.beginPath();
      x.moveTo(bx - 2.2, h);
      x.quadraticCurveTo(bx + lean * 0.3, h - len * 0.6, bx + lean, h - len);
      x.quadraticCurveTo(bx + lean * 0.3 + 1.5, h - len * 0.55, bx + 2.2, h);
      x.fill();
    }
    if (rnd() < 0.5) {
      // a white clover flower or dandelion on a stalk
      const fx = w / 2 + (rnd() - 0.5) * 20,
        fh = 46 + rnd() * 20;
      x.strokeStyle = '#5d8a3a';
      x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(fx, h);
      x.quadraticCurveTo(fx + 4, h - fh / 2, fx + 2, h - fh);
      x.stroke();
      const yel = rnd() < 0.5;
      for (let p = 0; p < 18; p++) {
        const a = (p / 18) * Math.PI * 2;
        x.fillStyle = yel ? (p % 2 ? '#f4c21c' : '#ffdb3c') : p % 2 ? '#f6f4ea' : '#ffffff';
        X.ell(x, fx + 2 + Math.cos(a) * 4.5, h - fh + Math.sin(a) * 3.8, 4.2, 1.5, a);
        x.fill();
      }
      x.fillStyle = yel ? '#e3a20c' : '#e8e2c8';
      X.ell(x, fx + 2, h - fh, 2.6, 2.2);
      x.fill();
    }
    return { c, w, h };
  }
  P.onResize = function (cam) {
    tufts = [];
    const y1 = cam.vy0 + cam.vh;
    let seed = 900;
    for (let x = cam.vx0 - 30; x < cam.vx0 + cam.vw + 40; x += 42 + Math.random() * 40) {
      const tf = makeTuft(seed++);
      tufts.push({ x, y: y1 + 14 + Math.random() * 10, ...tf, ph: Math.random() * 6, sc: 0.9 + Math.random() * 0.5 });
    }
  };
  P.drawForeground = function (ctx, t) {
    for (const tf of tufts) {
      const sk = Math.sin(t * 1.1 + tf.ph) * 0.08 + Math.sin(t * 2.7 + tf.ph * 2) * 0.02;
      ctx.save();
      ctx.translate(tf.x, tf.y);
      ctx.transform(1, 0, sk, 1, 0, 0);
      ctx.scale(tf.sc, tf.sc);
      ctx.drawImage(tf.c, -tf.w / 2, -tf.h, tf.w, tf.h);
      ctx.restore();
    }
  };

  // ======================= CLOUD SHADOWS =======================
  const clouds = [
    { o: 0, y: 380, r: 420, sp: 11 },
    { o: 900, y: 760, r: 520, sp: 9 },
    { o: 1700, y: 560, r: 360, sp: 13 },
  ];
  P.drawCloudShadows = function (ctx, t, cam) {
    const span = cam.vw + 1600;
    for (const c of clouds) {
      const x = cam.vx0 - 800 + ((c.o + t * c.sp) % span);
      ctx.save();
      ctx.translate(x, c.y);
      ctx.scale(1, 0.55);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
      g.addColorStop(0, 'rgba(26,40,60,0.13)');
      g.addColorStop(0.6, 'rgba(26,40,60,0.08)');
      g.addColorStop(1, 'rgba(26,40,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-c.r, -c.r, c.r * 2, c.r * 2);
      ctx.restore();
    }
  };

  // ======================= HINT HAND =======================
  // a child's hand pointing with the index finger; the fingertip is at (x, y)
  P.drawHand = function (ctx, x, y, press, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    const lift = (1 - press) * 8;
    // shadow on the ground
    ctx.fillStyle = 'rgba(10,20,5,0.22)';
    ctx.beginPath();
    ctx.ellipse(22 + lift * 1.6, 44 + lift, 30, 24, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(-lift * 0.3, -lift);
    ctx.rotate(-0.55);
    ctx.scale(1.15, 1.15);
    const outline = 'rgba(120,70,50,0.55)';
    const skin = ctx.createLinearGradient(-20, 0, 34, 30);
    skin.addColorStop(0, '#ffe7d6');
    skin.addColorStop(1, '#f0b896');
    // palm + curled fingers
    ctx.fillStyle = skin;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-7, 26);
    ctx.bezierCurveTo(-9, 22, -4, 20, 0, 21);
    ctx.lineTo(9, 22);
    ctx.bezierCurveTo(12, 17, 19, 17, 20, 22);
    ctx.bezierCurveTo(24, 19, 30, 21, 29, 27);
    ctx.bezierCurveTo(34, 26, 37, 31, 34, 36);
    ctx.bezierCurveTo(37, 44, 34, 56, 24, 62);
    ctx.bezierCurveTo(12, 68, -6, 64, -10, 52);
    ctx.bezierCurveTo(-14, 44, -12, 34, -7, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // knuckle creases
    ctx.strokeStyle = 'rgba(190,120,90,0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(10, 24);
    ctx.quadraticCurveTo(14, 28, 12, 32);
    ctx.moveTo(20, 25);
    ctx.quadraticCurveTo(24, 29, 22, 33);
    ctx.moveTo(29, 29);
    ctx.quadraticCurveTo(31, 33, 29, 36);
    ctx.stroke();
    // thumb
    ctx.fillStyle = skin;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9, 40);
    ctx.bezierCurveTo(-18, 36, -20, 28, -14, 26);
    ctx.bezierCurveTo(-8, 25, -2, 30, 0, 36);
    ctx.stroke();
    ctx.fill();
    // index finger
    ctx.beginPath();
    ctx.moveTo(-6, 24);
    ctx.lineTo(-6, 2);
    ctx.bezierCurveTo(-6, -5, 6, -5, 6, 2);
    ctx.lineTo(7, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(190,120,90,0.45)';
    ctx.beginPath();
    ctx.moveTo(-4, 12);
    ctx.quadraticCurveTo(0, 14, 4, 12);
    ctx.stroke();
    // nail
    ctx.fillStyle = 'rgba(255,246,240,0.95)';
    ctx.beginPath();
    ctx.moveTo(-3.5, 1.5);
    ctx.bezierCurveTo(-3.5, -2.5, 3.5, -2.5, 3.5, 1.5);
    ctx.lineTo(3, 5);
    ctx.lineTo(-3, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (press > 0.5) {
      ctx.save();
      ctx.globalAlpha = alpha * (press - 0.5) * 1.6;
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.lineWidth = 2.5;
      X.ell(ctx, x, y + 2, 12 + (1 - press) * 22, 6 + (1 - press) * 12);
      ctx.stroke();
      ctx.restore();
    }
  };

  P.init = function () {
    B.init();
    P.initTree();
    P.initTulips();
  };
})();
