/* x13 ポンプでポン — ゲーム本体（進行・入力・描画順） */
(function () {
  'use strict';
  const X = window.X13;
  const S = X.scene;
  const A = X.animals;
  const AU = X.audio;
  const P = {},
    P2 = {};

  const cvWater = document.getElementById('water');
  const cv = document.getElementById('main');
  const ctx = cv.getContext('2d');

  let W = 1,
    H = 1,
    dpr = 1;

  const N_PUMPS = 10;
  const RING_STYLES = [
    { col1: [0.93, 0.15, 0.17], col2: [0.98, 0.97, 0.95], stripes: 8 },
    { col1: [0.12, 0.46, 0.93], col2: [0.98, 0.98, 0.96], stripes: 8 },
    { col1: [1.0, 0.76, 0.08], col2: [0.98, 0.97, 0.94], stripes: 8 },
    { col1: [0.98, 0.42, 0.6], col2: [0.99, 0.97, 0.96], stripes: 6 },
    { col1: [0.08, 0.7, 0.55], col2: [0.98, 0.98, 0.96], stripes: 8 }
  ];
  const ANIMALS = ['shiba', 'duck', 'golden'];

  const G = (X.G = {
    t: 0,
    phase: 'inflate',
    phaseT: 0,
    round: 0,
    rings: [],
    current: null,
    animals: [],
    waiting: null,
    idle: 0,
    pumpPress: 0,
    pumpVel: 0,
    pumpSquash: 0,
    pumpAuto: null,
    pumpDrag: null,
    hose: { attached: true, end: { x: 0, y: 0 }, endT: 1, from: null, bulge: -1 },
    hand: null,
    timers: [],
    leafT: 6,
    started: false
  });

  function after(sec, fn) {
    G.timers.push({ t: G.t + sec, fn: fn });
  }

  /* ---------------- 浮き輪 ---------------- */
  function newRing(i) {
    const st = RING_STYLES[i % RING_STYLES.length];
    return {
      x: S.home.x,
      y: S.home.y,
      z: 0,
      vx: 0,
      vy: 0,
      yaw: 0,
      yawV: 0,
      R: S.ringR,
      r: S.ringr,
      p: 0,
      pv: 0,
      pT: 0,
      pumps: 0,
      puff: 0,
      lump: [X.rand(0, 6.28), X.rand(0, 6.28), X.rand(0, 6.28), X.rand(0, 6.28)],
      tiltX: 0,
      tiltY: 0,
      rockX: 0,
      rockY: 0,
      rockVX: 0,
      rockVY: 0,
      col1: st.col1,
      col2: st.col2,
      stripes: st.stripes,
      sweep: -10,
      sweepOn: 0,
      alpha: 1,
      dip: 0,
      dipV: 0,
      load: 0,
      loadT: 0,
      rider: null,
      state: 'inflate',
      heading: 0.7,
      seed: Math.random() * 100,
      valveTh: -2.3, // 世界の向き（左手前）
      age: 0,
      slide: null,
      wakeT: 0
    };
  }

  function ringOuter(r) {
    const e = X.clamp(r.p, 0, 1);
    return r.R + r.r * (1 + 0.55 * (1 - e)) * 0.95;
  }

  function updateRing(r, dt, t) {
    r.age += dt;
    // ふくらみ（ばね）
    r.pv += ((r.pT - r.p) * 70 - r.pv * 10) * dt;
    r.p += r.pv * dt;
    r.puff = Math.max(0, r.puff - dt * 2.5);
    // 上下（ばね）
    r.dipV += (-r.dip * 38 - r.dipV * 3.0) * dt;
    r.dip += r.dipV * dt;
    r.load += (r.loadT - r.load) * Math.min(1, dt * 5);
    // ゆれ
    r.rockVX += (-r.rockX * 30 - r.rockVX * 3) * dt;
    r.rockVY += (-r.rockY * 30 - r.rockVY * 3) * dt;
    r.rockX += r.rockVX * dt;
    r.rockY += r.rockVY * dt;
    const h = X.waveH(r.x, r.y, t) + X.rippleH(r.x, r.y, t);
    r.z = h + r.dip - r.load;
    const gr = X.waveGrad(r.x, r.y, t);
    r.tiltX = gr.gx * 0.75 + r.rockX;
    r.tiltY = gr.gy * 0.75 + r.rockY;
    if (r.sweepOn > 0) {
      r.sweep += dt * 1.9;
      if (r.sweep > 1.2) r.sweepOn = 0;
    }

    const Ro = ringOuter(r);
    if (r.slide) {
      r.slide.t += dt;
      const u = X.easeOut(r.slide.t / r.slide.dur);
      r.x = X.lerp(r.slide.x0, S.home.x, u);
      r.y = X.lerp(r.slide.y0, S.home.y, u);
      r.wakeT -= dt;
      if (r.wakeT <= 0) {
        r.wakeT = 0.18;
        X.addRipple(r.x, r.y + Ro * 0.6, 0.0025);
      }
      if (r.slide.t >= r.slide.dur) {
        r.slide = null;
        r.vx = r.vy = 0;
      }
      return;
    }
    if (r.state === 'inflate' || r.state === 'ready') {
      // 家の位置へもどるばね（ホースでつながっている）
      r.vx += ((S.home.x - r.x) * 2.2 - r.vx * 2.4) * dt;
      r.vy += ((S.home.y - r.y) * 2.2 - r.vy * 2.4) * dt;
    } else if (r.state === 'drift') {
      // ぷかぷか進む（ゆっくり向きを変えながら）
      let sp = 0.13;
      if (r.depart) {
        const dx = r.depart.x - r.x,
          dy = r.depart.y - r.y;
        r.heading = Math.atan2(dy, dx);
        sp = X.clamp(Math.hypot(dx, dy) * 0.6, 0.12, 0.5);
        r.depart.t -= dt;
        if (Math.hypot(dx, dy) < 0.25 || r.depart.t <= 0) r.depart = null;
      } else r.heading += (Math.sin(t * 0.11 + r.seed) * 0.35 + Math.sin(t * 0.037 + r.seed * 2) * 0.2) * dt;
      let dvx = Math.cos(r.heading) * sp,
        dvy = Math.sin(r.heading) * sp * 0.75;
      // 空気入れの場所はあける
      if (G.current && G.current !== r) {
        const dx = r.x - S.home.x,
          dy = r.y - S.home.y;
        const d = Math.hypot(dx, dy);
        const need = Ro + ringOuter(G.current) + 0.5;
        if (d < need) {
          dvx += (dx / (d + 1e-3)) * 0.35 * (1 - d / need) * 2;
          dvy += (dy / (d + 1e-3)) * 0.35 * (1 - d / need) * 2;
        }
      }
      const acc = r.depart ? 1.6 : 0.5;
      r.vx += (dvx - r.vx) * acc * dt;
      r.vy += (dvy - r.vy) * acc * dt;
      r.yawV += (Math.sin(t * 0.21 + r.seed) * 0.12 - r.yawV) * 0.5 * dt;
      r.yaw += r.yawV * dt;
    } else if (r.state === 'leave') {
      r.vx += (-0.3 - r.vx) * 0.6 * dt;
      r.vy += (0 - r.vy) * 0.6 * dt;
    } else if (r.state === 'done') {
      r.vx *= 1 - dt * 1.5;
      r.vy *= 1 - dt * 1.5;
    }
    // 流れの抵抗
    r.vx *= 1 - dt * 0.25;
    r.vy *= 1 - dt * 0.25;
    const spd = Math.hypot(r.vx, r.vy);
    if (spd > 0.9) {
      r.vx *= 0.9 / spd;
      r.vy *= 0.9 / spd;
    }
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    // 進むと小さな波が立つ
    if (spd > 0.06) {
      r.wakeT -= dt;
      if (r.wakeT <= 0) {
        r.wakeT = 0.9 / (0.5 + spd * 4);
        X.addRipple(r.x - (r.vx / spd) * Ro * 0.9, r.y - (r.vy / spd) * Ro * 0.9, 0.0016 + spd * 0.004);
      }
    }
    // 見える範囲にとどめる（ゆるい壁）
    if (r.state !== 'leave') {
      const yMin = S.yNear + Ro + 0.12,
        yMax = S.yRope - Ro - 0.1;
      // 乗り終えた浮き輪は、空気入れとホースのある手前左には入らない
      let yMinD = yMin;
      if (r !== G.current && r.x < S.home.x + 0.6) yMinD = Math.max(yMin, Math.min(S.home.y + 0.15, yMax - 0.3));
      if (r.y < yMinD) r.vy += (yMinD - r.y) * (r.y < yMin ? 5 : 2) * dt;
      if (r.y > yMax) r.vy -= (r.y - yMax) * 5 * dt;
      let xMin = S.xAtScreen(W * 0.05, r.y, 0) + Ro;
      X.project(r.x, r.y, 0, P2);
      if (P2.y + Ro * P2.k > S.pump.y - S.pump.s * 1.02) xMin = Math.max(xMin, S.xAtScreen(S.pump.x + S.pump.s * 0.3, r.y, 0) + Ro);
      const xMax = Math.min(S.xAtScreen(W * 0.94, r.y, 0), S.xR) - Ro - 0.05;
      if (r.x < xMin) r.vx += (xMin - r.x) * 5 * dt;
      if (r.x > xMax) r.vx -= (r.x - xMax) * 5 * dt;
      if (r.state === 'drift') {
        // 壁に近づいたら向きを変える
        if (r.x > xMax - 0.1 && Math.cos(r.heading) > 0) r.heading += dt * 1.2;
        if (r.x < xMin + 0.1 && Math.cos(r.heading) < 0) r.heading += dt * 1.2;
        if (r.y > yMax - 0.1 && Math.sin(r.heading) > 0) r.heading -= dt * 1.2;
        if (r.y < yMinD + 0.1 && Math.sin(r.heading) < 0) r.heading -= dt * 1.2;
      }
    }
  }

  function collideRings(dt) {
    const R = G.rings;
    for (let i = 0; i < R.length; i++)
      for (let j = i + 1; j < R.length; j++) {
        const a = R[i],
          b = R[j];
        if (a.slide || b.slide) continue;
        const dx = b.x - a.x,
          dy = b.y - a.y;
        const d = Math.hypot(dx, dy) + 1e-6;
        const minD = (ringOuter(a) + ringOuter(b)) * 0.97;
        if (d < minD) {
          const nx = dx / d,
            ny = dy / d;
          const ma = a.state === 'inflate' || a.state === 'ready' ? 4 : 1;
          const mb = b.state === 'inflate' || b.state === 'ready' ? 4 : 1;
          const over = minD - d;
          a.x -= (nx * over * mb) / (ma + mb);
          a.y -= (ny * over * mb) / (ma + mb);
          b.x += (nx * over * ma) / (ma + mb);
          b.y += (ny * over * ma) / (ma + mb);
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rv < 0) {
            const jimp = (-(1.5) * rv) / (1 / ma + 1 / mb);
            a.vx -= (jimp * nx) / ma;
            a.vy -= (jimp * ny) / ma;
            b.vx += (jimp * nx) / mb;
            b.vy += (jimp * ny) / mb;
            if (-rv > 0.08) {
              AU.bump();
              a.rockVX -= nx * 0.3;
              b.rockVX += nx * 0.3;
              a.dipV -= 0.1;
              b.dipV -= 0.1;
              X.addRipple((a.x + b.x) / 2, (a.y + b.y) / 2, 0.003);
            }
            if (b.state === 'drift') b.heading = Math.atan2(ny, nx);
            if (a.state === 'drift') a.heading = Math.atan2(-ny, -nx);
          }
        }
      }
  }

  /* ---------------- どうぶつ ---------------- */
  function newAnimal(kind, entering) {
    const a = {
      kind: kind,
      x: S.wait.x,
      y: S.wait.y,
      z: S.wait.z,
      st: entering ? 'enter' : 'wait',
      t: 0,
      ring: null,
      blink: 0,
      blinkT: X.rand(1, 3),
      wag: 0,
      wagSp: 2,
      mouth: 0,
      tilt: 0,
      tiltT: 0,
      perk: 0,
      excite: 0,
      hop: 0,
      hopV: 0,
      flap: 0,
      dir: -1,
      stretch: 0,
      from: null,
      react: 0
    };
    if (entering) {
      if (kind === 'duck') a.from = { x: S.wait.x + 2.2, y: S.wait.y + 1.2, z: 2.2 };
      else a.from = { x: S.wait.x + 2.6, y: S.wait.y, z: S.DZ };
      a.x = a.from.x;
      a.y = a.from.y;
      a.z = a.from.z;
    }
    return a;
  }

  function animalExcite(a, amt) {
    a.excite = Math.min(1.5, a.excite + amt);
    if (a.kind === 'duck') {
      if (a.st === 'wait' || a.st === 'ride') a.flap = 0.5;
    } else if (a.hop <= 0.001 && (a.st === 'wait' || a.st === 'ride')) a.hopV = 0.7 * amt + 0.2;
  }

  function ringTargetFor(a, r) {
    if (a.kind === 'duck') {
      const q = X.ringSurfWorld(r, Math.PI / 2, Math.PI / 2, {});
      return { x: q.x, y: q.y, z: q.z };
    }
    return { x: r.x, y: r.y + 0.02, z: r.z - 0.17 };
  }

  function updateAnimal(a, dt, t) {
    a.t += dt;
    // まばたき
    a.blinkT -= dt;
    if (a.blinkT <= 0) {
      a.blink = 1;
      a.blinkT = X.rand(1.8, 4.5);
    }
    a.blink = Math.max(0, a.blink - dt * 7);
    a.excite = Math.max(0, a.excite - dt * 0.8);
    a.wagSp = X.lerp(a.wagSp, 3 + a.excite * 14, dt * 3);
    a.wag += a.wagSp * dt;
    a.perk = X.lerp(a.perk, Math.min(1, a.excite), dt * 6);
    a.react = Math.max(0, a.react - dt);
    // 小さなジャンプ
    a.hopV -= 6 * dt;
    a.hop += a.hopV * dt;
    if (a.hop < 0) {
      a.hop = 0;
      a.hopV = 0;
    }
    a.flap = Math.max(0, a.flap - dt);
    // 首をかしげる
    a.tiltT -= dt;
    if (a.tiltT <= 0) {
      a.tiltT = X.rand(2, 5);
      a.tiltGoal = X.rand(-0.22, 0.22);
    }
    a.tilt = X.lerp(a.tilt, a.tiltGoal || 0, dt * 3);

    if (a.st === 'enter') {
      const dur = a.kind === 'duck' ? 1.8 : 1.6;
      const u = X.clamp(a.t / dur, 0, 1);
      const e = X.easeInOut(u);
      a.x = X.lerp(a.from.x, S.wait.x, e);
      a.y = X.lerp(a.from.y, S.wait.y, e);
      if (a.kind === 'duck') {
        a.z = X.lerp(a.from.z, S.wait.z, X.easeOut(u)) + Math.sin(u * Math.PI) * 0.2;
        a.pose = u < 0.92 ? 'fly' : 'stand';
        a.flapPh = (a.flapPh || 0) + dt * 18;
      } else {
        a.z = S.DZ + Math.abs(Math.sin(u * Math.PI * 5)) * 0.07 * (1 - u);
      }
      if (u >= 1) {
        a.st = 'wait';
        a.t = 0;
        a.z = S.wait.z;
        a.pose = 'stand';
      }
    } else if (a.st === 'wait') {
      a.x = S.wait.x;
      a.y = S.wait.y;
      a.z = S.wait.z;
      a.mouth = X.lerp(a.mouth, a.excite > 0.3 ? 0.8 : 0.15 + Math.max(0, Math.sin(t * 0.9)) * 0.25, dt * 5);
    } else if (a.st === 'crouch') {
      a.stretch = -0.25 * Math.sin(Math.min(1, a.t / 0.45) * Math.PI * 0.5);
      a.mouth = X.lerp(a.mouth, 0.9, dt * 6);
      a.wagSp = 20;
      if (a.kind === 'duck') {
        a.pose = 'fly';
        a.flapPh = (a.flapPh || 0) + dt * 22;
      }
      if (a.t >= (a.kind === 'duck' ? 0.35 : 0.5)) {
        a.st = 'leap';
        a.t = 0;
        a.from = { x: a.x, y: a.y, z: a.z };
        AU.boing();
        if (a.kind === 'duck') AU.flap();
      }
    } else if (a.st === 'leap') {
      const r = a.ring;
      const dur = a.kind === 'duck' ? 1.25 : 0.95;
      const u = X.clamp(a.t / dur, 0, 1);
      const to = ringTargetFor(a, r);
      a.x = X.lerp(a.from.x, to.x, u);
      a.y = X.lerp(a.from.y, to.y, u);
      const peak = a.kind === 'duck' ? 0.7 : 0.75;
      a.z = X.lerp(a.from.z, to.z, u) + Math.sin(u * Math.PI) * peak;
      a.stretch = Math.sin(u * Math.PI) * 0.18;
      if (a.kind === 'duck') {
        a.pose = 'fly';
        a.flapPh = (a.flapPh || 0) + dt * 20;
        a.dir = to.x > a.from.x ? 1 : -1;
      }
      if (u >= 1) land(a, r);
    } else if (a.st === 'ride') {
      const r = a.ring;
      const to = ringTargetFor(a, r);
      a.x = to.x;
      a.y = to.y;
      a.z = to.z;
      a.stretch = X.lerp(a.stretch, Math.sin(t * 2.4) * 0.015, dt * 4);
      a.mouth = X.lerp(a.mouth, a.excite > 0.3 ? 0.9 : 0.55 + Math.sin(t * 14) * 0.12, dt * 8);
      if (a.kind === 'duck') {
        a.pose = a.flap > 0 ? 'fly' : 'sit';
        a.flapPh = (a.flapPh || 0) + dt * 20;
        if (Math.abs(r.vx) > 0.03) a.dir = r.vx > 0 ? 1 : -1;
      }
    }
  }

  function land(a, r) {
    a.st = 'ride';
    a.t = 0;
    a.stretch = 0;
    r.rider = a;
    if (a.kind === 'duck') {
      r.dipV -= 0.35;
      r.loadT = 0.012;
      r.rockVY += 0.25;
      AU.flap();
      AU.splash(0.35);
      S.addSplash(a.x, a.y, a.z, 8, 0.45, 0.6);
      X.addRipple(r.x, r.y, 0.004);
      a.pose = 'sit';
    } else {
      r.dipV -= 0.95;
      r.loadT = 0.05;
      r.rockVY -= 0.35;
      AU.splash(1.2);
      S.addSplash(r.x, r.y, 0.05, 34, 1.0, 1.1);
      S.addFoam(r.x, r.y, 0.1, 0.75, 1.0);
      X.addRipple(r.x, r.y, 0.012);
      X.addRipple(r.x + 0.2, r.y - 0.1, 0.006);
    }
    setTimeout(function () {
      AU.happy(1);
    }, 260);
    animalExcite(a, 1.2);
    G.phase = 'ride';
    G.phaseT = 0;
    r.state = 'done';
    after(1.0, function () {
      r.state = 'drift';
      r.depart = pickDeparture(r);
      r.heading = Math.atan2(r.depart.y - r.y, r.depart.x - r.x);
    });
  }

  /* 乗ったあと、空気入れの前をあけるために向かう場所（ほかの浮き輪から遠いところ） */
  function pickDeparture(r) {
    const hx = S.home.x,
      hy = S.home.y;
    const cands = [
      [hx + 1.5, hy + 1.3],
      [hx - 1.6, hy + 1.4],
      [hx + 0.1, hy + 2.0],
      [hx + 1.9, hy + 0.4],
      [hx - 1.9, hy + 0.5]
    ];
    let best = null,
      bestScore = -1e9;
    for (const c of cands) {
      const y = X.clamp(c[1], S.yNear + 0.8, S.yRope - 0.7);
      const xMin = S.xAtScreen(W * 0.1, y, 0) + 0.6,
        xMax = Math.min(S.xAtScreen(W * 0.9, y, 0), S.xR) - 0.6;
      const x = X.clamp(c[0], xMin, Math.max(xMin, xMax));
      let score = 0;
      let dmin = 9;
      for (const q of G.rings) if (q !== r) dmin = Math.min(dmin, Math.hypot(q.x - x, q.y - y));
      score = dmin + Math.random() * 0.4 + Math.hypot(x - hx, y - hy) * 0.3;
      if (score > bestScore) {
        bestScore = score;
        best = { x: x, y: y, t: 6 };
      }
    }
    return best;
  }

  /* ---------------- 進行 ---------------- */
  function startRound(first) {
    const r = newRing(G.round);
    r.valveTh = -2.25;
    if (!first) {
      r.slide = { t: 0, dur: 1.3, x0: S.home.x - 0.25, y0: S.yNear - 0.35 };
      r.x = r.slide.x0;
      r.y = r.slide.y0;
      AU.chapu();
    }
    G.rings.push(r);
    G.current = r;
    G.phase = 'inflate';
    G.phaseT = 0;
    // ホースをつなぎ直す
    if (!first) {
      G.hose.attached = true;
      G.hose.from = { x: G.hose.end.x, y: G.hose.end.y };
      G.hose.endT = 0;
    } else {
      G.hose.attached = true;
      G.hose.endT = 1;
    }
    const kind = ANIMALS[G.round % ANIMALS.length];
    const a = newAnimal(kind, !first);
    G.animals.push(a);
    G.waiting = a;
    // 多すぎる浮き輪は左へ流れていく
    const done = G.rings.filter((q) => q !== r && q.state !== 'leave');
    if (done.length > 3) done[0].state = 'leave';
  }

  function nextRound() {
    G.round++;
    startRound(false);
  }

  function pumpFire() {
    AU.pump();
    G.pumpSquash = 1;
    G.hose.bulge = 0;
    const r = G.current;
    const a = G.waiting;
    if (G.phase === 'inflate' && r && !r.slide && G.hose.attached && G.hose.endT >= 1 && r.pumps < N_PUMPS) {
      r.pumps++;
      const n = r.pumps;
      after(0.2, function () {
        r.pT = n / N_PUMPS;
        r.puff = 1;
        r.dipV = Math.min(r.dipV + 0.1, 0.16);
        r.rockVX += X.rand(-0.08, 0.08);
        AU.pon(n - 1);
        X.addRipple(r.x, r.y, 0.0022);
        if (a) animalExcite(a, 0.45);
        if (n >= N_PUMPS) after(0.3, complete);
      });
    } else {
      // つながっていないときは、ホースの先から空気が出るだけ
      after(0.2, function () {
        const w = hoseEndWorld();
        if (w) X.addRipple(w.x, w.y, 0.002);
      });
    }
  }

  function complete() {
    const r = G.current;
    if (!r || G.phase !== 'inflate') return;
    G.phase = 'celebrate';
    G.phaseT = 0;
    r.state = 'ready';
    // ホースがポンと外れる
    G.hose.attached = false;
    G.hose.from = { x: G.hose.end.x, y: G.hose.end.y };
    G.hose.endT = 0;
    AU.pop();
    AU.complete();
    r.dipV += 0.55;
    r.sweep = -0.75;
    r.sweepOn = 1;
    r.puff = 1;
    X.addRipple(r.x, r.y, 0.006);
    S.addFoam(r.x, r.y, ringOuter(r) * 0.9, ringOuter(r) * 1.5, 1.0);
    // きらめき
    for (let i = 0; i < 9; i++) {
      const th = (i / 9) * X.TAU + X.rand(-0.2, 0.2);
      const q = X.ringSurfWorld(r, th, Math.PI / 2 - 0.4, {});
      X.project(q.x, q.y, q.z, P);
      S.addSpark(P.x, P.y, P.k * X.rand(0.08, 0.14), i * 0.07);
    }
    const a = G.waiting;
    if (a) animalExcite(a, 1.5);
    after(1.0, function () {
      const a = G.waiting;
      if (!a) return;
      G.phase = 'arrive';
      G.phaseT = 0;
      a.ring = r;
      // まだ歩いてくる途中ならそのまま待ち場所へ寄せる
      a.st = 'crouch';
      a.t = 0;
      G.waiting = null;
      G.current = null;
    });
  }

  function hoseValveScreen(r) {
    const q = X.ringSurfWorld(r, r.valveTh, 0.9, {});
    X.project(q.x, q.y, q.z + 0.005, P2);
    return { x: P2.x, y: P2.y };
  }
  function hoseRestScreen() {
    X.project(S.home.x - 0.75, S.yNear + 0.28, 0.01, P2);
    return { x: P2.x, y: P2.y };
  }
  function hoseEndWorld() {
    return X.unproject(G.hose.end.x, G.hose.end.y, 0);
  }

  function updateHose(dt) {
    const h = G.hose;
    let target;
    if (h.attached && G.current) target = hoseValveScreen(G.current);
    else target = hoseRestScreen();
    if (h.endT < 1) {
      h.endT = Math.min(1, h.endT + dt / (h.attached ? 1.1 : 0.6));
      const u = X.easeInOut(h.endT);
      h.end.x = X.lerp(h.from.x, target.x, u);
      h.end.y = X.lerp(h.from.y, target.y, u) - Math.sin(u * Math.PI) * H * 0.05;
      if (!h.attached && h.endT >= 1) {
        const w = hoseEndWorld();
        if (w) X.addRipple(w.x, w.y, 0.003);
      }
    } else {
      h.end.x = target.x;
      h.end.y = target.y;
      if (!h.attached) {
        const w = hoseEndWorld();
        if (w) h.end.y = target.y - (X.waveH(w.x, w.y, G.t) + X.rippleH(w.x, w.y, G.t)) * 300 * 0;
      }
    }
    if (h.bulge >= 0) {
      h.bulge += dt / 0.22;
      if (h.bulge > 1) h.bulge = -1;
    }
  }

  /* ---------------- 空気入れの動き ---------------- */
  /* タップ1回 = 空気1回。押した瞬間に空気を送り、取っ手は下がって戻る */
  function autoStroke() {
    pumpFire();
    G.pumpAuto = { phase: 'down', fired: true };
  }
  function updatePump(dt) {
    if (G.pumpDrag) {
      // 指で動かしている
    } else if (G.pumpAuto) {
      const pa = G.pumpAuto;
      if (pa.phase === 'down') {
        G.pumpPress = Math.min(1, G.pumpPress + dt / 0.08);
        if (G.pumpPress >= 1) {
          if (!pa.fired) {
            pa.fired = true;
            pumpFire();
          }
          pa.phase = 'hold';
          pa.t = 0;
        }
      } else if (pa.phase === 'hold') {
        pa.t += dt;
        if (pa.t > 0.05) pa.phase = 'up';
      } else {
        G.pumpPress = Math.max(0, G.pumpPress - dt / 0.22);
        if (G.pumpPress <= 0) G.pumpAuto = null;
      }
    } else {
      // 手を離すと戻る
      G.pumpVel += (-G.pumpPress * 90 - G.pumpVel * 12) * dt;
      G.pumpPress = Math.max(0, G.pumpPress + G.pumpVel * dt);
    }
    G.pumpSquash = Math.max(0, G.pumpSquash - dt * 6);
    S.pumpPress = G.pumpPress;
  }

  /* ---------------- お手本の手 ---------------- */
  function updateHand(dt) {
    const thr = G.round === 0 ? 2.4 : 5.5;
    const canDemo = G.phase === 'inflate' && G.current && !G.current.slide && G.hose.endT >= 1 && !G.pumpDrag;
    if (!G.hand && canDemo && G.idle > thr) G.hand = { t: 0, fired: false };
    if (G.hand) {
      const h = G.hand;
      h.t += dt;
      if (!h.fired && h.t >= 0.5) {
        h.fired = true;
        if (canDemo) autoStroke();
      }
      if (h.t > 1.45) {
        G.hand = null;
        G.idle = thr - 1.5;
      }
    }
  }
  function drawHand(g) {
    const h = G.hand;
    if (!h) return;
    const pg = S.pumpGeom();
    const s = S.pump.s;
    const t = h.t;
    let ox = 0,
      oy = 0,
      a = 0.85;
    if (t < 0.45) {
      const u = X.easeOut(t / 0.45);
      ox = (1 - u) * s * 0.35;
      oy = -(1 - u) * s * 0.3;
      a = 0.85 * u;
    } else if (t > 1.05) {
      const u = X.easeIn((t - 1.05) / 0.4);
      ox = u * s * 0.35;
      oy = -u * s * 0.3;
      a = 0.85 * (1 - u);
    }
    S.drawHand(g, pg.handleX + ox + s * 0.05, pg.handleY - pg.handleH * 0.5 + oy, s / 270, a, G.pumpPress);
  }

  /* ---------------- 入力 ---------------- */
  const pointers = new Map();
  function toLocal(e) {
    const rc = cv.getBoundingClientRect();
    return { x: e.clientX - rc.left, y: e.clientY - rc.top };
  }
  function inPumpHit(p) {
    const h = S.pumpGeom().hit;
    return p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h;
  }
  function onDown(e) {
    e.preventDefault();
    AU.init();
    G.started = true;
    G.idle = 0;
    if (G.hand) G.hand.t = Math.max(G.hand.t, 1.05);
    const p = toLocal(e);
    const st = { x0: p.x, y0: p.y, x: p.x, y: p.y, t0: performance.now(), mode: 'pending', moved: 0, lastW: null, lastT: performance.now(), ripT: 0 };
    if (inPumpHit(p) && !G.pumpDrag) {
      st.mode = 'pump';
      st.press0 = G.pumpPress;
      st.armed = G.pumpPress < 0.6;
      G.pumpDrag = e.pointerId;
      G.pumpAuto = null;
    }
    pointers.set(e.pointerId, st);
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (er) {}
  }
  function onMove(e) {
    const st = pointers.get(e.pointerId);
    if (!st) return;
    e.preventDefault();
    const p = toLocal(e);
    const now = performance.now();
    st.moved = Math.max(st.moved, Math.hypot(p.x - st.x0, p.y - st.y0));
    G.idle = 0;
    if (st.mode === 'pump') {
      const stroke = S.pump.s * 0.2;
      G.pumpPress = X.clamp(st.press0 + (p.y - st.y0) / stroke, 0, 1);
      G.pumpVel = 0;
      if (st.armed && G.pumpPress >= 0.85) {
        st.armed = false;
        pumpFire();
      }
      if (!st.armed && G.pumpPress <= 0.4) st.armed = true;
    } else {
      if (st.mode === 'pending' && st.moved > 14) st.mode = 'water';
      if (st.mode === 'water') {
        const w = X.unproject(p.x, p.y, 0);
        const dtm = Math.max(1, now - st.lastT) / 1000;
        if (w && w.y > S.yNear && w.y < S.yFar && w.x < S.xR) {
          if (st.lastW) {
            const vx = (w.x - st.lastW.x) / dtm,
              vy = (w.y - st.lastW.y) / dtm;
            const dist = Math.hypot(w.x - st.lastW.x, w.y - st.lastW.y);
            st.ripT += dist;
            if (st.ripT > 0.12) {
              st.ripT = 0;
              X.addRipple(w.x, w.y, 0.005);
              S.addFoam(w.x, w.y, 0.02, 0.18, 0.5);
            }
            // 指で浮き輪を押す
            for (const r of G.rings) {
              if (r.slide) continue;
              const d = Math.hypot(r.x - w.x, r.y - w.y);
              if (d < ringOuter(r) + 0.12) {
                const k = r.state === 'inflate' || r.state === 'ready' ? 0.08 : 0.35;
                r.vx += X.clamp(vx, -3, 3) * k * dtm * 6;
                r.vy += X.clamp(vy, -3, 3) * k * dtm * 6;
                if (r.state === 'drift') r.heading = Math.atan2(vy, vx);
              }
            }
            S.scareDragonfly(w.x, w.y);
          }
          st.lastW = w;
        } else st.lastW = null;
      }
    }
    st.x = p.x;
    st.y = p.y;
    st.lastT = now;
  }
  function onUp(e) {
    const st = pointers.get(e.pointerId);
    if (!st) return;
    e.preventDefault();
    pointers.delete(e.pointerId);
    AU.resume();
    if (st.mode === 'pump') {
      G.pumpDrag = null;
      if (st.moved < 12) {
        // ただのタップ
        G.pumpAuto = null;
        autoStroke();
      }
    } else if (st.mode === 'pending') {
      tap(st.x, st.y);
    }
  }

  function animalHit(a, x, y) {
    if (!a) return false;
    X.project(a.x, a.y, a.z, P);
    const k = P.k * A.SCALE;
    let cx = P.x,
      cy = P.y - 0.3 * k,
      rr = 0.32 * k;
    if (a.kind === 'duck') {
      cy = P.y - 0.2 * k;
      rr = 0.26 * k;
    }
    if (a.st === 'ride' && a.kind !== 'duck') {
      cy = P.y - 0.42 * k;
      rr = 0.22 * k;
    }
    rr = Math.max(rr, 34);
    return Math.hypot(x - cx, y - cy) < rr;
  }

  function tap(x, y) {
    // どうぶつにさわる
    for (let i = G.animals.length - 1; i >= 0; i--) {
      const a = G.animals[i];
      if ((a.st === 'wait' || a.st === 'ride') && animalHit(a, x, y)) {
        animalExcite(a, 1.2);
        a.react = 0.8;
        if (a.kind === 'duck') {
          a.flap = 0.7;
          AU.flap();
          AU.happy(1.25);
        } else AU.happy(a.kind === 'golden' ? 0.9 : 1);
        if (a.st === 'ride' && a.ring) {
          a.ring.dipV -= 0.35;
          a.ring.rockVY += X.rand(-0.2, 0.2);
          X.addRipple(a.ring.x, a.ring.y, 0.004);
          S.addSplash(a.ring.x, a.ring.y - 0.3, 0.02, 6, 0.4, 0.5);
        }
        return;
      }
    }
    const w = X.unproject(x, y, 0);
    const onWater = w && w.y > S.yNear && w.y < S.yFar && w.x < S.xR && y > S.horizonY;
    if (onWater) {
      X.addRipple(w.x, w.y, 0.012);
      S.addFoam(w.x, w.y, 0.02, 0.3, 0.6);
      S.scareDragonfly(w.x, w.y);
      AU.chapu();
    }
    // どこをタップしても空気入れが動く
    autoStroke();
  }

  cv.addEventListener('pointerdown', onDown, { passive: false });
  cv.addEventListener('pointermove', onMove, { passive: false });
  cv.addEventListener('pointerup', onUp, { passive: false });
  cv.addEventListener('pointercancel', function (e) {
    const st = pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    if (st && st.mode === 'pump') G.pumpDrag = null;
  });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  /* ---------------- 更新 ---------------- */
  function update(dt) {
    const t = G.t;
    G.phaseT += dt;
    G.idle += dt;
    // 予約した出来事
    for (let i = 0; i < G.timers.length; i++) {
      if (G.timers[i].t <= t) {
        const f = G.timers[i].fn;
        G.timers.splice(i, 1);
        i--;
        f();
      }
    }
    if (G.phase === 'ride' && G.phaseT > 2.2) {
      let clear = true;
      for (const r of G.rings) if (r.state !== 'leave' && Math.hypot(r.x - S.home.x, r.y - S.home.y) < ringOuter(r) + S.ringR + S.ringr + 0.2) clear = false;
      if (clear || G.phaseT > 9) {
        G.phase = 'next';
        nextRound();
      }
    }
    updatePump(dt);
    updateHand(dt);
    for (const r of G.rings) updateRing(r, dt, t);
    collideRings(dt);
    // 画面の左へ出ていった浮き輪を片づける
    for (let i = G.rings.length - 1; i >= 0; i--) {
      const r = G.rings[i];
      if (r.state === 'leave' && r.x < S.xAtScreen(-W * 0.05, r.y, 0) - ringOuter(r) - 0.1) {
        G.rings.splice(i, 1);
        if (r.rider) {
          const k = G.animals.indexOf(r.rider);
          if (k >= 0) G.animals.splice(k, 1);
        }
      }
    }
    for (const a of G.animals) updateAnimal(a, dt, t);
    updateHose(dt);
    S.updateFx(dt, t);
    S.updateLeaves(dt, t);
    G.leafT -= dt;
    if (G.leafT <= 0) {
      G.leafT = X.rand(14, 26);
      if (S.leaves.length < 3) S.spawnLeaf(true);
    }
    // トンボがとまれる場所
    const spots = [];
    for (const r of G.rings) {
      if (r.state === 'drift' || r.state === 'done') {
        const th = Math.PI / 2 + 0.9;
        spots.push({
          get: function () {
            if (G.rings.indexOf(r) < 0 || r.state === 'leave') return null;
            return X.ringSurfWorld(r, th, Math.PI / 2, {});
          }
        });
      }
    }
    S.updateDragonfly(dt, t, spots);
    X.pruneRipples(t);
  }

  /* ---------------- 描画 ---------------- */
  function drawRing(r) {
    const front = r.rider && r.rider.kind !== 'duck';
    let ok = X.ringGL.ok && X.ringGL.draw(ctx, r, false, dpr, G.t, S.sun);
    if (!ok) drawRingFallback(r, false);
    if (front) {
      drawDogInRing(r.rider, r);
      ok = X.ringGL.ok && X.ringGL.draw(ctx, r, true, dpr, G.t, S.sun);
      if (!ok) drawRingFallback(r, true);
      // 前足をふちにかける
      for (const sgn of [-1, 1]) {
        const q = X.ringSurfWorld(r, -Math.PI / 2 + sgn * 0.21, Math.PI / 2 - 0.15, {});
        X.project(q.x, q.y, q.z + 0.012, P);
        A.drawPaw(ctx, P.x, P.y, P.k, r.rider.kind);
      }
    } else if (r.rider && r.rider.kind === 'duck') {
      drawAnimal(r.rider);
    }
    drawValve(r);
  }

  function drawValve(r) {
    const thW = r.valveTh + r.yaw;
    if (Math.sin(thW) > 0.25) return;
    const q = X.ringSurfWorld(r, r.valveTh, 0.9, {});
    X.project(q.x, q.y, q.z, P);
    if (G.hose.attached && G.current === r && G.hose.endT >= 1) return;
    const s = P.k * 0.03;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(P.x, P.y, s, s * 0.6, 0, 0, X.TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(200,210,220,0.9)';
    ctx.beginPath();
    ctx.ellipse(P.x, P.y - s * 0.2, s * 0.6, s * 0.35, 0, 0, X.TAU);
    ctx.fill();
  }

  function drawDogInRing(a, r) {
    X.project(a.x, a.y, a.z + a.hop * 0.25, P);
    const k = P.k;
    A.drawDog(ctx, P.x, P.y, k, { kind: a.kind, t: G.t, blink: a.blink, wag: a.wag, mouth: a.mouth, tilt: a.tilt, perk: a.perk, inRing: true, stretch: a.stretch });
    // 体の水につかっているところを水の色に
    const e = X.clamp(r.p, 0, 1);
    const ri = r.R - r.r * (1 + 0.55 * (1 - e)) * 0.92;
    const zc = r.z;
    const pl = X.project(r.x - ri, r.y, zc, {}),
      pr = X.project(r.x + ri, r.y, zc, {}),
      pf = X.project(r.x, r.y - ri, zc, {}),
      pb = X.project(r.x, r.y + ri, zc, {});
    ctx.save();
    ctx.beginPath();
    ctx.ellipse((pl.x + pr.x) / 2, (pf.y + pb.y) / 2, Math.abs(pr.x - pl.x) / 2, Math.abs(pf.y - pb.y) / 2, 0, 0, X.TAU);
    ctx.clip();
    const bw = 0.15 * A.SCALE;
    const cl = X.project(a.x - bw, a.y, zc, {}),
      cr = X.project(a.x + bw, a.y, zc, {}),
      cf = X.project(a.x, a.y - bw * 0.7, zc, {}),
      cb = X.project(a.x, a.y + bw * 0.7, zc, {});
    const ecx = (cl.x + cr.x) / 2,
      ecy = (cf.y + cb.y) / 2,
      erx = Math.abs(cr.x - cl.x) / 2,
      ery = Math.abs(cf.y - cb.y) / 2;
    ctx.fillStyle = 'rgba(25,125,145,0.55)';
    ctx.beginPath();
    ctx.ellipse(ecx, ecy, erx, ery, 0, 0, Math.PI);
    ctx.lineTo(ecx - erx - 400, ecy);
    ctx.lineTo(ecx - erx - 400, ecy + 600);
    ctx.lineTo(ecx + erx + 400, ecy + 600);
    ctx.lineTo(ecx + erx + 400, ecy);
    ctx.closePath();
    ctx.fill();
    // 水ぎわの白い線
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = Math.max(1, k * 0.008);
    ctx.beginPath();
    ctx.ellipse(ecx, ecy, erx, ery, 0, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.restore();
  }

  function drawAnimal(a) {
    const zz = a.z + a.hop * (a.st === 'ride' ? 0.12 : 0.3);
    X.project(a.x, a.y, zz, P);
    const k = P.k;
    if (a.st === 'wait' || a.st === 'enter') {
      // 足もとの影
      ctx.fillStyle = 'rgba(60,50,40,0.25)';
      const sw = (a.kind === 'duck' ? 0.16 : 0.2) * A.SCALE * k;
      const g0 = X.project(a.x - 0.05, a.y + 0.05, S.DZ, {});
      ctx.beginPath();
      ctx.ellipse(g0.x, g0.y, sw, sw * 0.28, 0, 0, X.TAU);
      ctx.fill();
    }
    if (a.kind === 'duck') {
      A.drawDuck(ctx, P.x, P.y, k, { dir: a.dir, pose: a.pose || 'stand', flap: a.flapPh || G.t * 20, blink: a.blink, bob: Math.sin(G.t * 2.5) });
    } else {
      A.drawDog(ctx, P.x, P.y, k, { kind: a.kind, t: G.t, blink: a.blink, wag: a.wag, mouth: a.mouth, tilt: a.tilt, perk: a.perk, stretch: a.stretch + Math.sin(G.t * 2.2) * 0.012, leap: a.st === 'leap', lean: a.st === 'leap' ? -0.15 : 0 });
    }
  }

  function drawRingFallback(r, frontOnly) {
    // WebGL が使えないときの簡単な浮き輪
    const e = X.clamp(r.p, 0, 1);
    const pts = [];
    const n = 72;
    for (let i = 0; i <= n; i++) {
      const th = (i / n) * X.TAU;
      const q = X.ringSurfWorld(r, th, Math.PI / 2, {});
      X.project(q.x, q.y, q.z - r.r * 0.5 * e, P);
      pts.push({ x: P.x, y: P.y, k: P.k, th: th });
    }
    const width = (0.03 + 0.97 * e) * r.r * 2;
    const draw = (front) => {
      for (let i = 0; i < n; i++) {
        const isFront = Math.sin(pts[i].th) < 0;
        if (isFront !== front) continue;
        const a = pts[i],
          b = pts[i + 1];
        const seg = Math.floor((pts[i].th - r.yaw) / (X.TAU / r.stripes) + 100) % 2;
        const c = seg ? r.col1 : r.col2;
        const col = 'rgb(' + ((c[0] * 255) | 0) + ',' + ((c[1] * 255) | 0) + ',' + ((c[2] * 255) | 0) + ')';
        ctx.strokeStyle = col;
        ctx.lineWidth = Math.max(2, width * a.k);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = Math.max(1, width * a.k * 0.2);
        ctx.beginPath();
        ctx.moveTo(a.x + 1, a.y - width * a.k * 0.25);
        ctx.lineTo(b.x + 1, b.y - width * b.k * 0.25);
        ctx.stroke();
      }
    };
    if (!frontOnly) draw(false);
    draw(true);
  }

  let fallbackT = 0;
  function drawWaterFallback() {
    const g = cvWater.getContext('2d');
    if (!g) return;
    const w = cvWater.width,
      h = cvWater.height;
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#5fb6c9');
    gr.addColorStop(1, '#8fdbe6');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    fallbackT += 0.016;
    g.strokeStyle = 'rgba(255,255,255,0.25)';
    g.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const y = ((i * 37 + fallbackT * 20) % h) | 0;
      g.beginPath();
      for (let x = 0; x <= w; x += 20) g.lineTo(x, y + Math.sin(x * 0.03 + fallbackT * 2 + i) * 4);
      g.stroke();
    }
  }

  function shadowList() {
    const out = [];
    for (const r of G.rings) {
      const e = X.clamp(r.p, 0, 1);
      const a = r.r * (1 + 0.55 * (1 - e));
      const dog = r.rider && r.rider.kind !== 'duck' && r.rider.st === 'ride';
      out.push([r.x, r.y, r.R + a * 0.92, dog ? 0 : Math.max(0.02, r.R - a * 0.92)]);
      if (r.rider && r.rider.kind === 'duck') out.push([r.rider.x, r.rider.y, 0.09, 0]);
    }
    for (const a of G.animals) if (a.st === 'leap' && a.x < S.xR - 0.1 && a.y < S.yFar - 0.1) out.push([a.x, a.y, 0.12, 0]);
    out.sort((p, q) => p[1] - q[1]);
    return out.slice(0, 8);
  }

  function render() {
    const t = G.t;
    // 水
    if (X.water.ok) X.water.render(t, S, shadowList());
    else drawWaterFallback();

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const C = S.caches;
    ctx.drawImage(C.sky, 0, 0, W, H);
    S.drawClouds(ctx, G.dtLast || 0.016);
    S.drawTrees(ctx, t);
    ctx.drawImage(C.back, 0, 0, W, H);
    // プールサイドのどうぶつ
    for (const a of G.animals) if (a.st === 'wait' || (a.st === 'enter' && a.kind !== 'duck')) drawAnimal(a);
    S.drawRope(ctx, t);
    S.drawLeaves(ctx);
    S.drawFoams(ctx, t);
    // 浮き輪（奥から順に）
    const order = G.rings.slice().sort((a, b) => b.y - a.y);
    for (const r of order) drawRing(r);
    S.drawDrops(ctx);
    // 空中のどうぶつ
    for (const a of G.animals) if (a.st === 'crouch' || a.st === 'leap' || (a.st === 'enter' && a.kind === 'duck')) drawAnimal(a);
    S.drawDragonfly(ctx, t);
    S.drawSparks(ctx);
    // 手前のプールサイド・ホース・空気入れ
    ctx.drawImage(C.near, 0, 0, W, H);
    const hp = S.hosePath(G.hose.end, G.hose.attached);
    S.drawHose(ctx, hp, G.hose.bulge, Math.max(8, Math.min(W, H) * 0.024));
    S.drawPump(ctx, G.pumpPress, G.pumpSquash);
    drawHand(ctx);
    S.drawGlare(ctx, t);
  }

  /* ---------------- サイズ ---------------- */
  function resize() {
    W = Math.max(1, window.innerWidth);
    H = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (W * H * dpr * dpr > 5.5e6) dpr = Math.sqrt(5.5e6 / (W * H));
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    const oldHome = S.home ? { x: S.home.x, y: S.home.y } : null;
    S.layout(W, H, dpr);
    if (X.water.ok) X.water.resize(W, H);
    else {
      cvWater.width = Math.round(W / 2);
      cvWater.height = Math.round(H / 2);
    }
    // 浮き輪用の GL キャンバスの大きさ
    if (X.ringGL.ok) {
      const bb = X.ringBBox({ x: S.home.x, y: S.home.y, z: 0, R: S.ringR, r: S.ringr }) || { w: 600, h: 500 };
      X.ringGL.ensureSize(bb.w * dpr * 1.2, bb.h * dpr * 1.3);
    }
    if (oldHome) {
      for (const r of G.rings) {
        if (r.state === 'inflate' || r.state === 'ready') {
          r.x = S.home.x;
          r.y = S.home.y;
        }
      }
      for (const a of G.animals) {
        if (a.st === 'wait') {
          a.x = S.wait.x;
          a.y = S.wait.y;
        }
      }
    }
    if (!S.dragonfly) S.initDragonfly();
  }

  /* ---------------- はじまり ---------------- */
  function boot() {
    X.water.init(cvWater);
    X.ringGL.init();
    resize();
    window.addEventListener('resize', resize);
    startRound(true);
    S.spawnLeaf(false);
    S.leaves[0].x = S.home.x - 1.2;
    S.leaves[0].y = S.home.y + 1.4;
    let last = performance.now();
    let perfAcc = 0,
      perfN = 0;
    function frame(ts) {
      let dt = (ts - last) / 1000;
      last = ts;
      if (X.debug.paused) {
        requestAnimationFrame(frame);
        return;
      }
      if (!(dt > 0)) dt = 0.016;
      // 重い端末では水の解像度を下げる
      if (dt < 0.2) {
        perfAcc += dt;
        perfN++;
        if (perfN >= 90) {
          const avg = perfAcc / perfN;
          if (avg > 0.026 && X.water.ok && X.water.q > 0.42) X.water.resize(W, H, X.water.q * 0.82);
          perfAcc = 0;
          perfN = 0;
        }
      }
      dt = Math.min(dt, 0.05);
      G.dtLast = dt;
      G.t += dt;
      X.now = G.t;
      update(dt);
      render();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // テスト用（画面には何も出さない）
  X.debug = {
    tap: tap,
    pumpN: function (n) {
      for (let i = 0; i < n; i++) after(i * 0.12, pumpFire);
    },
    step: function (sec) {
      const n = Math.round(sec / 0.02);
      for (let i = 0; i < n; i++) {
        G.t += 0.02;
        X.now = G.t;
        G.dtLast = 0.02;
        update(0.02);
      }
      render();
    }
  };

  boot();
})();
