'use strict';
// Goldfish and medaka. They live in the water and are drawn into the under-water layer.
(function () {
  const X = window.X,
    W = X.W,
    S = X.S;
  const F = (X.Fish = { list: [] });
  const FY = 0.62; // ground-plane foreshortening
  const tmpV = [0, 0];

  const KINDS = {
    gold1: { len: 54, body: [232, 84, 36], edge: [246, 140, 60], fin: [250, 150, 80], minD: 0.4, spd: [12, 34] },
    gold2: { len: 50, body: [238, 110, 44], edge: [250, 170, 90], fin: [252, 190, 120], white: true, minD: 0.4, spd: [12, 32] },
    gold3: { len: 46, body: [218, 52, 30], edge: [240, 110, 60], fin: [246, 130, 90], minD: 0.4, spd: [14, 36] },
    medaka: { len: 23, body: [214, 168, 104], edge: [236, 200, 150], fin: [240, 214, 170], minD: 0.22, spd: [16, 48] },
    medakaK: { len: 22, body: [120, 118, 92], edge: [168, 164, 132], fin: [190, 186, 160], minD: 0.22, spd: [16, 48] },
  };

  function make(kind, x, y) {
    const K = KINDS[kind];
    return {
      kind,
      K,
      x,
      y,
      a: Math.random() * Math.PI * 2,
      ta: 0,
      sp: 10,
      tsp: 16,
      ph: Math.random() * 10,
      fin: Math.random() * 10,
      wander: Math.random() * 2,
      flee: 0,
      mode: 'swim',
      goT: 0,
      wp: 0,
      len: K.len * (0.9 + Math.random() * 0.2),
      eatT: 0,
    };
  }

  F.init = function () {
    F.list.length = 0;
    const kinds = ['gold1', 'gold2', 'gold3', 'medaka', 'medaka', 'medaka', 'medakaK', 'medakaK'];
    for (const k of kinds) {
      let x, y, tries = 0;
      do {
        x = W.pool.cx + (Math.random() - 0.5) * W.pool.rx * 1.3;
        y = W.pool.cy + (Math.random() - 0.5) * W.pool.ry * 1.1;
        tries++;
      } while (S.depthAt(x, y) < 1.0 && tries < 200);
      const f = make(k, x, y);
      f.ta = f.a;
      F.list.push(f);
    }
  };

  // after the board is gone, fish are carried down the trench into the new pond
  const PATH = [
    [808, 392],
    [810, 430],
    [804, 468],
    [790, 522],
    [758, 576],
    [708, 628],
    [660, 690],
  ];
  F.release = function () {
    let i = 0;
    for (const f of F.list) {
      f.mode = 'wait';
      f.goT = 0.5 + i * 0.22 + Math.random() * 0.4;
      f.wp = 0;
      i++;
    }
  };

  function deepest(f, look) {
    let best = -1,
      ba = f.a;
    for (const da of [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.4, -2.4, Math.PI]) {
      const a = f.a + da;
      const d = S.depthAt(f.x + Math.cos(a) * look, f.y + Math.sin(a) * look * FY);
      const sc = d - Math.abs(da) * 0.05;
      if (sc > best) {
        best = sc;
        ba = a;
      }
    }
    return ba;
  }

  F.scare = function (x, y, r) {
    for (const f of F.list) {
      const dx = f.x - x,
        dy = (f.y - y) / FY;
      const d = Math.hypot(dx, dy);
      if (d < r && f.mode === 'swim') {
        f.flee = 0.6;
        f.ta = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.6;
        f.tsp = f.K.spd[1] * 3.2;
      }
    }
  };

  F.update = function (dt, G) {
    const pellets = G.pellets || [];
    for (const f of F.list) {
      const K = f.K;
      if (f.mode === 'wait') {
        f.goT -= dt;
        f.ta = Math.atan2((PATH[0][1] - f.y) / FY, PATH[0][0] - f.x);
        f.tsp = K.spd[1] * 1.5;
        if (f.goT <= 0) f.mode = 'go';
      } else if (f.mode === 'go') {
        const p = PATH[f.wp];
        const dx = p[0] - f.x,
          dy = (p[1] - f.y) / FY;
        if (Math.hypot(dx, dy) < 18) {
          f.wp++;
          if (f.wp >= PATH.length) {
            f.mode = 'swim';
            f.tsp = K.spd[1];
          }
        } else {
          f.ta = Math.atan2(dy, dx);
          f.tsp = 150 + K.len * 2;
        }
      } else {
        const d = S.depthAt(f.x, f.y);
        f.wander -= dt;
        f.eatT = Math.max(0, f.eatT - dt);
        if (f.flee > 0) {
          f.flee -= dt;
        } else {
          // food first
          let target = null,
            bd = 260;
          for (const p of pellets) {
            if (p.state !== 'float') continue;
            const dd = Math.hypot(p.x - f.x, (p.y - f.y) / FY);
            if (dd < bd) {
              bd = dd;
              target = p;
            }
          }
          if (target) {
            f.ta = Math.atan2((target.y - f.y) / FY, target.x - f.x);
            f.tsp = K.spd[1] * (bd < 40 ? 0.9 : 1.6);
            if (bd < 6 + f.len * 0.15 && f.eatT <= 0) {
              target.state = 'eaten';
              f.eatT = 0.6;
              G.addRipple(target.x, target.y, 0.45);
              if (X.Audio) X.Audio.plop(0.18, 1.6);
            }
          } else if (f.wander <= 0) {
            f.wander = 1.2 + Math.random() * 2.8;
            f.ta = f.a + (Math.random() - 0.5) * 2.2;
            f.tsp = K.spd[0] + Math.random() * (K.spd[1] - K.spd[0]);
            if (Math.random() < 0.15) f.tsp = 3; // hover
          }
        }
        // stay in water deep enough
        const look = f.len * 1.4 + 8;
        const da = S.depthAt(f.x + Math.cos(f.a) * look, f.y + Math.sin(f.a) * look * FY);
        if (da < K.minD || d < K.minD * 0.8) {
          f.ta = deepest(f, look);
          if (d < K.minD * 0.5) f.tsp = Math.max(f.tsp, K.spd[1]);
        }
        // the current carries them a little
        S.velAt(f.x, f.y, tmpV);
        const cv = Math.min(1, Math.hypot(tmpV[0], tmpV[1]) / 400);
        f.x += tmpV[0] * dt * 0.25 * cv;
        f.y += tmpV[1] * dt * 0.25 * cv;
      }
      const turn = f.mode === 'go' ? 7 : f.flee > 0 ? 9 : 2.2;
      f.a = X.angTo(f.a, f.ta, Math.min(1, dt * turn));
      f.sp += (f.tsp - f.sp) * Math.min(1, dt * (f.flee > 0 ? 6 : 1.8));
      const nx = f.x + Math.cos(f.a) * f.sp * dt,
        ny = f.y + Math.sin(f.a) * f.sp * dt * FY;
      if (f.mode === 'swim' && S.depthAt(nx, ny) < 0.12) {
        f.ta = deepest(f, f.len);
        f.sp *= 0.5;
      } else {
        f.x = nx;
        f.y = ny;
      }
      f.ph += dt * (3 + f.sp * 0.22) * (f.kind.startsWith('medaka') ? 1.6 : 1);
      f.fin += dt * 7;
    }
  };

  function drawFish(ctx, f) {
    const K = f.K,
      L = f.len;
    const d = Math.max(0.05, S.depthAt(f.x, f.y));
    // shadow on the bottom
    const so = Math.min(1.6, d) * 5;
    ctx.save();
    ctx.translate(f.x + so * 0.9, f.y + so * 0.5);
    ctx.scale(1, FY);
    ctx.rotate(f.a);
    ctx.fillStyle = 'rgba(30,26,12,' + (0.26 - Math.min(0.12, d * 0.04)).toFixed(3) + ')';
    X.ell(ctx, -L * 0.05, 0, L * 0.5, L * 0.14);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(1, FY);
    ctx.rotate(f.a);
    const amp = (0.06 + Math.min(0.12, f.sp * 0.002)) * L;
    const N = 7;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N; // 0 head .. 1 tail base
      const x = L * 0.5 - s * L * 0.82;
      const y = Math.sin(f.ph - s * 2.4) * amp * s * s;
      pts.push([x, y]);
    }
    const wid = (s) => L * 0.15 * Math.sin(Math.PI * Math.min(1, 0.18 + s * 0.95)) * (1 - s * 0.35) + L * 0.012;
    // tail fin
    const tb = pts[N],
      tp = pts[N - 1];
    const ta = Math.atan2(tb[1] - tp[1], tb[0] - tp[0]) + Math.sin(f.ph - 2.6) * 0.35;
    ctx.save();
    ctx.translate(tb[0], tb[1]);
    ctx.rotate(ta);
    const tl = L * (K.len > 20 ? 0.42 : 0.3);
    const tg = ctx.createLinearGradient(0, 0, tl, 0);
    tg.addColorStop(0, X.css(K.fin, 0.85));
    tg.addColorStop(1, X.css(K.fin, 0.35));
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.quadraticCurveTo(tl * 0.5, -tl * 0.5, tl, -tl * 0.48);
    ctx.quadraticCurveTo(tl * 0.7, 0, tl, tl * 0.48);
    ctx.quadraticCurveTo(tl * 0.5, tl * 0.5, -2, 0);
    ctx.fill();
    ctx.restore();
    // pectoral fins
    const fa = Math.sin(f.fin) * 0.4;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(L * 0.26, side * L * 0.1);
      ctx.rotate(side * (0.9 + fa));
      ctx.fillStyle = X.css(K.fin, 0.55);
      X.ell(ctx, -L * 0.07, 0, L * 0.1, L * 0.045);
      ctx.fill();
      ctx.restore();
    }
    // body outline along the spine
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const p = pts[i];
      const w = wid(i / N);
      if (i === 0) ctx.moveTo(p[0] + L * 0.04, p[1]);
      ctx.lineTo(p[0], p[1] - w);
    }
    for (let i = N; i >= 0; i--) {
      const p = pts[i];
      ctx.lineTo(p[0], p[1] + wid(i / N));
    }
    ctx.closePath();
    const bg = ctx.createLinearGradient(0, -L * 0.16, 0, L * 0.16);
    bg.addColorStop(0, X.css(K.edge));
    bg.addColorStop(0.5, X.css(K.body));
    bg.addColorStop(1, X.css(K.edge));
    ctx.fillStyle = bg;
    ctx.fill();
    if (K.white) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = 'rgba(250,246,236,0.9)';
      X.ell(ctx, L * 0.02, -L * 0.02, L * 0.16, L * 0.09, 0.3);
      ctx.fill();
      X.ell(ctx, L * 0.36, L * 0.02, L * 0.08, L * 0.06, 0);
      ctx.fill();
      ctx.restore();
    }
    // dorsal line
    ctx.strokeStyle = X.css(X.shade(K.body, 0.72), 0.7);
    ctx.lineWidth = L * 0.035;
    ctx.beginPath();
    ctx.moveTo(pts[1][0], pts[1][1]);
    for (let i = 2; i < N; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
    // eyes
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#1a1410';
      X.ell(ctx, L * 0.38, side * L * 0.085, L * 0.045, L * 0.04);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      X.ell(ctx, L * 0.39, side * L * 0.085 - L * 0.015, L * 0.014, L * 0.012);
      ctx.fill();
    }
    ctx.restore();
  }

  F.draw = function (ctx) {
    for (const f of F.list) drawFish(ctx, f);
  };
})();
