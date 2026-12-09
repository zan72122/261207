'use strict';
// 世界の状態と物理：シーソー・木の実・木・葉・イベント・動物の呼び込み
(function () {
  const G = window.G;
  const { clamp, rand, pick } = G;

  const C = (G.C = {
    L: 400, // 板の半分の長さ
    T: 18, // 板の厚み
    PIV_H: 108, // 支点の高さ
    TIRE_S: 372,
    TIRE_R: 27,
    TIRE_CY: 3,
    HANDLE_S: 335,
    HANDLE_H: 46,
    GRAV: 1900,
    I_PLANK: 3.2e5,
    HZ: -250, // 地平線
    BIN_W: 13,
    BIN_X0: -1500,
    NBINS: 232,
    LAYER: 7,
    MAX_FALL: 240,
    MAX_SETTLED: 340,
    MAX_ANIMALS: 18,
    SUN_X: -110,
    SUN_Y: -700,
  });
  C.SIN_MAX = (C.PIV_H - C.T / 2 - (C.TIRE_R - C.TIRE_CY)) / C.TIRE_S;
  C.TH_MAX = Math.asin(C.SIN_MAX);
  C.SEAT_OFF = C.T / 2 + 2.5;

  const W = (G.W = {
    t: 0,
    sun: 0,
    wind: 0.3,
    gust: 0,
    post: false,
    abundance: 1,
    camShake: 0,
    P: {
      th: C.TH_MAX,
      om: 0,
      I: C.I_PLANK,
      down: [0, 0],
      kick: [0, 0],
      kickH: [0, 0],
      kdelay: [0.5, 0.5],
      flex: [0, 0],
      flexV: [0, 0],
      lastBoing: [-9, -9],
      midT: 0,
      nSeat: 0,
      drag: null,
      hp: [[0, 0], [0, 0]],
    },
    fruits: [],
    bins: [],
    settledQ: [],
    nFall: 0,
    nSettled: 0,
    trees: [],
    leaves: [],
    animals: [],
    birds: [],
    flies: [],
    ripples: [],
    seats: null,
    st: { landed: 0, landedPost: 0, recA: 0, recP: 0, lastSpawn: -99, spawnedPost: 0, taps: 0, firstTap: -1, natT: 8, leafT: 2, fallback: false },
    ev: { state: 0, t: 0, done: {}, shower: 0 },
  });
  for (let i = 0; i < C.NBINS; i++) W.bins.push([]);

  const SEAT_S = [386, 296, 214, 132];
  W.seats = { L: SEAT_S.map((s) => ({ s: -s, occ: null })), R: SEAT_S.map((s) => ({ s, occ: null })) };
  G.seatList = (side) => (side < 0 ? W.seats.L : W.seats.R);
  G.findSeat = (side) => {
    for (const st of G.seatList(side)) if (!st.occ) return st;
    return null;
  };
  const sideIdx = (side) => (side < 0 ? 0 : 1);

  // ---------------------------------------------------------------- 板の幾何
  G.sideAng = (s) => (s < 0 ? W.P.th + W.P.flex[0] : W.P.th - W.P.flex[1]);
  G.plankPt = (s, off) => {
    const a = G.sideAng(s);
    const c = Math.cos(a);
    const sn = Math.sin(a);
    return [s * c + off * sn, -C.PIV_H + s * sn - off * c, a];
  };
  G.toPlank = (x, y) => {
    const ry = y + C.PIV_H;
    let a = W.P.th;
    let c = Math.cos(a);
    let sn = Math.sin(a);
    let s = x * c + ry * sn;
    a = G.sideAng(s);
    c = Math.cos(a);
    sn = Math.sin(a);
    s = x * c + ry * sn;
    return [s, x * sn - ry * c, a];
  };
  G.plankVel = (s, rx, ry) => {
    const w = s < 0 ? W.P.om + W.P.flexV[0] : W.P.om - W.P.flexV[1];
    return [-w * ry, w * rx];
  };
  G.seated = (side) => W.animals.filter((a) => a.st === 'seat' && (side === undefined || Math.sign(a.s) === side));

  // ---------------------------------------------------------------- シーソーの物理
  function stepPlank(dt) {
    const P = W.P;
    let tq = 0;
    let I = C.I_PLANK;
    let ns = 0;
    const cth = Math.cos(P.th);
    for (const a of W.animals) {
      if (a.st !== 'seat') continue;
      tq += a.m * C.GRAV * a.s * cth;
      I += a.m * a.s * a.s;
      ns++;
    }
    P.nSeat = ns;
    if (P.drag) tq += (80 * (P.drag.th - P.th) - 14 * P.om) * I;
    P.I = I;
    P.om += (tq / I) * dt;
    P.om *= Math.exp(-0.22 * dt);
    // だれも乗っていない板は軸の摩擦で止まる
    if (P.nSeat === 0 && !P.drag) {
      const fr = 0.9 * dt;
      P.om = Math.abs(P.om) <= fr ? 0 : P.om - Math.sign(P.om) * fr;
    }
    P.th += P.om * dt;
    if (P.th > C.TH_MAX) {
      P.th = C.TH_MAX;
      if (P.om > 0) {
        if (P.om > 0.15) limitHit(1);
        else P.om = 0;
      }
    } else if (P.th < -C.TH_MAX) {
      P.th = -C.TH_MAX;
      if (P.om < 0) {
        if (P.om < -0.15) limitHit(-1);
        else P.om = 0;
      }
    }
    for (let i = 0; i < 2; i++) {
      P.flexV[i] += (-520 * P.flex[i] - 15 * P.flexV[i]) * dt;
      P.flex[i] += P.flexV[i] * dt;
    }
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1;
      const p = G.plankPt(side * C.HANDLE_S, C.T / 2 + C.HANDLE_H);
      P.hp[i][0] = p[0];
      P.hp[i][1] = p[1];
    }
  }

  // 片方の端がタイヤに当たった
  function limitHit(downSide) {
    const P = W.P;
    const om0 = P.om;
    const sp = Math.abs(om0);
    const rise = -downSide;
    for (const a of W.animals) {
      if (a.st !== 'seat' || Math.sign(a.s) !== rise) continue;
      const p = G.plankPt(a.s, C.SEAT_OFF);
      const rx = p[0];
      const ry = p[1] + C.PIV_H;
      const vx = -om0 * ry;
      const vy = om0 * rx;
      if (Math.hypot(vx, vy) > 170) G.Animals.toss(a, vx * 0.96 + rand(-20, 20), vy * 0.96);
    }
    P.om = -om0 * (P.nSeat ? 0.16 : 0.04);
    if (sp > 0.12) {
      G.Audio.thunk(clamp(sp / 2.2, 0.06, 1), downSide * 0.5);
      if (sp > 1.1 && Math.random() < 0.2) G.Audio.creak();
    }
    if (sp > 0.7) {
      const pw = clamp((sp * C.L) / 560, 0.2, 1.6);
      hitBough(rise, P.hp[sideIdx(rise)][0], pw, 'handle');
    }
    for (const a of W.animals) if (a.st === 'seat' && Math.sign(a.s) === downSide) a.squashV -= sp * 2.6;
    G.Animals.startle(downSide * C.TIRE_S, sp);
    P.down[sideIdx(downSide)] = 0;
    if (sp > 1.5) W.camShake = Math.max(W.camShake, (sp - 1.2) * 2.2);
  }

  // 下がっている側の動物が地面をけって持ち上がる
  function updateKicks(dt) {
    const P = W.P;
    for (const side of [-1, 1]) {
      const i = sideIdx(side);
      const isDown = side * P.th > C.TH_MAX - 0.012 && Math.abs(P.om) < 0.35;
      P.down[i] = isDown ? P.down[i] + dt : 0;
      if (P.kick[i] > 0) {
        P.kick[i] -= dt;
        if (P.kick[i] <= 0) doKick(side, P.kickH[i]);
        continue;
      }
      if (isDown && P.down[i] > P.kdelay[i] && !P.drag) {
        const riders = G.seated(side);
        if (riders.length) {
          P.kick[i] = 0.17;
          P.kickH[i] = W.post ? rand(120, 200) : rand(90, 150);
          for (const a of riders) a.prep = 0.17;
          P.kdelay[i] = W.post ? rand(0.18, 0.5) : rand(0.35, 0.9);
        }
      }
    }
    if (P.nSeat && Math.abs(P.om) < 0.05 && Math.abs(P.th) < C.TH_MAX - 0.02 && !P.drag) {
      P.midT += dt;
      if (P.midT > 0.9) {
        P.om += (P.th >= 0 ? 1 : -1) * 0.6;
        P.midT = 0;
      }
    } else P.midT = 0;
  }

  function doKick(side, h) {
    const P = W.P;
    let I = C.I_PLANK;
    let ms = 0;
    let sw = 0;
    let swm = 0;
    for (const a of W.animals) {
      if (a.st !== 'seat') continue;
      I += a.m * a.s * a.s;
      ms += a.m * a.s;
      if (Math.sign(a.s) === side) {
        swm += a.m;
        sw += a.m * Math.abs(a.s);
        a.push = 0.25;
        a.prep = 0;
      }
    }
    const sAvg = swm > 0 ? Math.max(170, sw / swm) : C.L;
    const v = Math.sqrt(2 * C.GRAV * h);
    const w1 = v / sAvg;
    const Wg = C.GRAV * ms * (Math.sin(-side * C.TH_MAX) - Math.sin(side * C.TH_MAX));
    const w0 = Math.sqrt(Math.max(0.16, w1 * w1 - (2 * Wg) / I)) * 1.09;
    P.om = -side * w0;
    G.Audio.kick(side * 0.5);
  }

  // ---------------------------------------------------------------- タップとドラッグ
  G.tapSide = function (side, wx, wy) {
    const P = W.P;
    const i = sideIdx(side);
    W.st.taps++;
    if (W.st.firstTap < 0) W.st.firstTap = W.t;
    W.ripples.push({ x: wx, y: wy, t: 0 });
    const isDown = side * P.th > C.TH_MAX - 0.05;
    const isUp = -side * P.th > C.TH_MAX - 0.05;
    if (isDown) {
      if (P.kick[i] <= 0) {
        P.kick[i] = 0.07;
        P.kickH[i] = W.post ? 175 : 140;
        for (const a of G.seated(side)) a.prep = 0.07;
      }
    } else if (isUp) {
      boing(side);
    } else {
      P.om += -side * 1.3;
    }
  };

  function boing(side) {
    const P = W.P;
    const i = sideIdx(side);
    if (W.t - P.lastBoing[i] < 0.14) return;
    P.lastBoing[i] = W.t;
    P.flexV[i] += 2.3;
    hitBough(side, P.hp[i][0], 0.8, 'tap');
    for (const a of G.seated(side)) {
      const near = Math.abs(a.s) / C.L;
      G.Animals.toss(a, rand(-25, 25), -(260 + 300 * near));
    }
    G.Audio.knock(0.8, side * 0.5);
  }

  G.dragPlank = function (s0, wy) {
    const sn = clamp((wy + C.PIV_H) / s0, -C.SIN_MAX * 1.05, C.SIN_MAX * 1.05);
    W.P.drag = { th: Math.asin(sn) };
  };
  G.endDrag = function () {
    W.P.drag = null;
  };

  // ---------------------------------------------------------------- 木
  function makeTree(side) {
    const oak = side < 0;
    const r = G.rng(oak ? 501 : 502);
    const tr = { side, oak, shake: 0, edge: [], bough: null, slots: [], crown: null, acc: 0, bot: null };
    const innerAt = (y) => 175 + (-y - 460) * 0.13;
    for (let y = -1950; y <= -540; y += 92 + r() * 30) {
      const ax = innerAt(y) + 15 + r() * 30;
      tr.edge.push({ x: side * ax, y, kind: r() < 0.5 ? 'med' : 'small', vi: (r() * 3) | 0, s: 0.85 + r() * 0.3, ph: r() * 6.28, amp: 3 + r() * 4 });
    }
    for (let ax = 215; ax < 1450; ax += 80 + r() * 40) {
      tr.edge.push({ x: side * ax, y: -478 + r() * 22, kind: r() < 0.55 ? 'med' : 'small', vi: (r() * 3) | 0, s: 0.85 + r() * 0.3, ph: r() * 6.28, amp: 2 + r() * 3, bottom: true });
    }
    for (const e of tr.edge) e.R = (e.kind === 'med' ? 70 : 52) * e.s;
    const A = [G.trunkCX(side, -505) - side * 15, -505];
    const Cc = [side * 420, -345];
    const B = [side * 232, -350];
    const bough = { A, C: Cc, B, dx: 0, dy: 0, vx: 0, vy: 0, clumps: [] };
    const defs = [
      [600, -470, 66, 1],
      [560, -430, 70, 0],
      [470, -398, 64, 0],
      [405, -364, 60, 0],
      [330, -360, 56, 0],
      [282, -364, 46, 0],
      [545, -380, 64, 1],
      [490, -347, 62, 1],
      [442, -320, 58, 1],
      [395, -301, 60, 1],
      [345, -293, 62, 1],
      [298, -302, 56, 1],
      [252, -330, 48, 1],
    ];
    for (const [ax, y, R, front] of defs) {
      const kind = R >= 60 ? 'med' : 'small';
      const baseR = kind === 'med' ? 70 : 52;
      bough.clumps.push({
        x: side * ax + (r() - 0.5) * 8,
        y: y + (r() - 0.5) * 6,
        R,
        s: R / baseR,
        kind,
        back: !front,
        vi: (r() * 3) | 0,
        ph: r() * 6.28,
        amp: 1.5 + r() * 2.5,
        w: clamp(1 - (ax - 232) / 420, 0.05, 1),
      });
    }
    tr.bough = bough;
    const kinds = oak ? G.Art.acornKinds : G.Art.appleKinds;
    const addSlot = (cl, isB) => {
      tr.slots.push({
        cl,
        isB,
        ox: (r() - 0.5) * 1.2 * cl.R,
        oy: (0.12 + r() * 0.55) * cl.R,
        rot: (r() - 0.5) * 0.8,
        k: kinds[(r() * kinds.length) | 0],
        g: 1,
        wait: 0,
        on: false,
        ph: r() * 6.28,
      });
    };
    for (const cl of bough.clumps) if (!cl.back) for (let k = 0; k < 3; k++) addSlot(cl, true);
    for (const cl of tr.edge) if (cl.bottom && Math.abs(cl.x) < 1100) for (let k = 0; k < 2; k++) addSlot(cl, false);
    // 最初は少しだけ実っている
    const idx = tr.slots.map((_, i) => i).sort(() => Math.random() - 0.5);
    for (let k = 0; k < 16; k++) tr.slots[idx[k]].on = true;
    // 葉の下端の高さ表
    tr.bot = new Float32Array(120);
    for (let i = 0; i < 120; i++) {
      const x = side * (150 + i * 5);
      let yb = -1e9;
      for (const cl of bough.clumps) {
        const dx = (x - cl.x) / cl.R;
        if (Math.abs(dx) < 1) {
          const y = cl.y + 0.8 * cl.R * Math.sqrt(1 - dx * dx);
          if (y > yb) yb = y;
        }
      }
      tr.bot[i] = yb;
    }
    return tr;
  }
  G.boughBottom = (x) => {
    const tr = W.trees[x < 0 ? 0 : 1];
    const i = Math.round((Math.abs(x) - 150) / 5);
    if (i < 0 || i >= 120) return -1e9;
    return tr.bot[i];
  };

  G.buildTrees = function () {
    W.trees = [makeTree(-1), makeTree(1)];
  };

  // 葉のかたまりの今の位置（ゆれ込み）
  G.clumpPos = function (tr, cl, isB) {
    const t = W.t;
    const wf = 0.5 + W.wind * 1.4 + W.gust * 2;
    let dx = Math.sin(t * 0.9 + cl.ph) * cl.amp * wf + tr.shake * Math.sin(t * 29 + cl.ph * 5) * 2.4;
    let dy = Math.cos(t * 0.7 + cl.ph) * cl.amp * 0.35 * wf;
    if (isB) {
      dx += tr.bough.dx * cl.w;
      dy += tr.bough.dy * cl.w;
    } else {
      dx += G.crownSway(tr);
    }
    return [cl.x + dx, cl.y + dy];
  };
  G.crownSway = (tr) => Math.sin(W.t * 0.55 + tr.side) * (2 + W.wind * 5 + W.gust * 14) + tr.shake * Math.sin(W.t * 23) * 1.5;
  G.slotPos = function (tr, sl) {
    const p = G.clumpPos(tr, sl.cl, sl.isB);
    return [p[0] + sl.ox + Math.sin(W.t * 1.7 + sl.ph) * 1.2, p[1] + sl.oy];
  };

  function regrowWait() {
    return W.post ? rand(0.4, 1.3) : rand(5, 9);
  }

  // 葉に当たった：ゆれて実が落ちる
  function hitBough(side, x, power, src) {
    const tr = W.trees[sideIdx(side)];
    tr.bough.vy -= 240 * power;
    tr.bough.vx += rand(-60, 60) * power;
    tr.shake += power * (W.post ? 0.9 : 0.45);
    const nl = (Math.random() < power * 0.8 ? 1 : 0) + (power > 0.9 ? 1 : 0) + (W.post ? 1 : 0);
    for (let i = 0; i < nl; i++) G.spawnLeaf(x + rand(-60, 60), G.boughBottom(x) - rand(0, 40), tr.oak);
    G.Audio.rustle(power, side * 0.6);
    let n;
    if (!W.post) {
      if (src === 'handle' || src === 'tap') n = power > 0.45 ? (Math.random() < 0.55 ? 2 : 1) : Math.random() < power * 1.8 ? 1 : 0;
      else n = Math.round(rand(0.6, 1.3) * W.abundance * Math.min(1.2, power));
    } else {
      n = Math.round(rand(0.7, 1.3) * W.abundance * Math.min(1.4, power) * (src === 'handle' ? 0.6 : 1));
    }
    dropFruits(tr, x, n, 60 + 40 * power);
  }
  G.hitBough = hitBough;

  function dropFruits(tr, x, n, spread) {
    if (n <= 0) return;
    // 板の外側（タイヤのあたり）に落ちやすくする
    const side = tr.side;
    x = side * Math.max(Math.abs(x) + 70, 400);
    const cand = [];
    for (const sl of tr.slots) {
      if (!sl.on || sl.g < 1 || !sl.isB) continue;
      const p = G.slotPos(tr, sl);
      const d = Math.abs(p[0] - x);
      if (d < spread + 60) cand.push([d + Math.random() * 50, sl, p]);
    }
    cand.sort((a, b) => a[0] - b[0]);
    let made = 0;
    for (const [, sl, p] of cand) {
      if (made >= n) break;
      if (!spawnFruit(sl.k, p[0], p[1], side * rand(0, 70), rand(-50, 60), sl.rot)) return;
      sl.g = 0;
      sl.wait = regrowWait();
      made++;
    }
    const kinds = tr.oak ? G.Art.acornKinds : G.Art.appleKinds;
    const near = tr.bough.clumps.filter((cl) => Math.abs(cl.x - x) < spread + 50);
    const pool = near.length ? near : tr.bough.clumps;
    for (; made < n; made++) {
      const cl = pick(pool);
      const p = G.clumpPos(tr, cl, true);
      if (!spawnFruit(pick(kinds), p[0] + rand(-0.6, 0.6) * cl.R, p[1] + rand(0, 0.6) * cl.R, side * rand(-10, 80), rand(-90, 40))) return;
    }
  }
  G.dropFruits = dropFruits;

  function drizzleOne(tr) {
    const kinds = tr.oak ? G.Art.acornKinds : G.Art.appleKinds;
    if (Math.random() < 0.35) {
      const sl = pick(tr.slots);
      if (sl.on && sl.g >= 1) {
        const p = G.slotPos(tr, sl);
        if (spawnFruit(sl.k, p[0], p[1], rand(-30, 30), rand(-20, 40), sl.rot)) {
          sl.g = 0;
          sl.wait = regrowWait();
        }
        return;
      }
    }
    if (Math.random() < 0.45) {
      const cl = pick(tr.bough.clumps);
      const p = G.clumpPos(tr, cl, true);
      spawnFruit(pick(kinds), p[0] + rand(-0.6, 0.6) * cl.R, p[1] + rand(0, 0.5) * cl.R, rand(-40, 40), rand(-40, 40));
    } else {
      const x = tr.side * rand(200, 1000);
      spawnFruit(pick(kinds), x, rand(-500, -455), rand(-40, 40), rand(0, 60));
    }
  }

  function stepTrees(dt) {
    for (const tr of W.trees) {
      const b = tr.bough;
      b.vx += (-75 * b.dx - 5.5 * b.vx) * dt;
      b.vy += (-75 * b.dy - 5.5 * b.vy) * dt;
      b.dx += b.vx * dt;
      b.dy += b.vy * dt;
      tr.shake *= Math.exp(-2.2 * dt);
      for (const sl of tr.slots) {
        if (!sl.on || sl.g >= 1) continue;
        if (sl.wait > 0) sl.wait -= dt;
        else sl.g = Math.min(1, sl.g + dt * 1.6);
      }
      let rate = 0;
      if (W.post) rate = 0.8 + 0.09 * W.animals.length + Math.min(6, tr.shake) * W.abundance * 1.1;
      if (W.ev.shower > 0) rate += 55;
      tr.acc += rate * dt;
      while (tr.acc >= 1) {
        tr.acc -= 1;
        drizzleOne(tr);
      }
    }
  }

  // ---------------------------------------------------------------- 木の実
  function spawnFruit(k, x, y, vx, vy, rot) {
    if (W.nFall >= C.MAX_FALL) return null;
    const F = G.Art.fruits[k];
    const f = {
      k,
      r: F.r,
      apple: F.kind === 'apple',
      x,
      y,
      vx,
      vy,
      rot: rot !== undefined ? rot : rand(-0.6, 0.6),
      vr: rand(-4, 4),
      dz: rand(2, 44),
      st: 0,
      bin: -1,
      layer: 0,
      ty: 0,
      a: 1,
      age: 0,
      landed: false,
    };
    W.fruits.push(f);
    W.nFall++;
    return f;
  }
  G.spawnFruit = spawnFruit;

  const binOf = (x) => clamp(Math.floor((x - C.BIN_X0) / C.BIN_W), 0, C.NBINS - 1);
  G.binOf = binOf;

  function settle(f, b) {
    f.st = 1;
    f.bin = b;
    f.layer = W.bins[b].length;
    W.bins[b].push(f);
    f.ty = f.dz - f.r * 0.72 - f.layer * C.LAYER;
    f.vx = 0;
    f.vy = 0;
    f.vr = 0;
    W.settledQ.push(f);
    W.nFall--;
    W.nSettled++;
  }
  function unbin(f) {
    const arr = W.bins[f.bin];
    if (!arr) return;
    const i = arr.indexOf(f);
    if (i >= 0) {
      arr.splice(i, 1);
      for (let j = i; j < arr.length; j++) {
        const g = arr[j];
        g.layer = j;
        g.ty = g.dz - g.r * 0.72 - j * C.LAYER;
      }
    }
    f.bin = -1;
    W.nSettled--;
  }
  // 動物が食べる
  G.takeFruit = function (f) {
    if (f.st !== 1) return false;
    unbin(f);
    f.st = 9;
    return true;
  };
  // 近くの地面の実をさがす
  G.findFruit = function (side, x, range) {
    const b0 = binOf(x);
    const rb = Math.ceil(range / C.BIN_W);
    let best = null;
    let bd = 1e9;
    for (let b = Math.max(0, b0 - rb); b <= Math.min(C.NBINS - 1, b0 + rb); b++) {
      const arr = W.bins[b];
      if (!arr.length) continue;
      const f = arr[arr.length - 1];
      if (f.res && f.res.st !== 'gone' && W.t - f.resT < 6) continue;
      if (side && Math.sign(f.x) !== side) continue;
      const d = Math.abs(f.x - x) + Math.random() * 60;
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    return best;
  };
  G.countSide = function (side) {
    let n = 0;
    for (let b = 0; b < C.NBINS; b++) {
      const x = C.BIN_X0 + (b + 0.5) * C.BIN_W;
      if (Math.sign(x) === side) n += W.bins[b].length;
    }
    return n;
  };

  function onLand(f) {
    W.st.landed++;
    if (W.post) W.st.landedPost++;
    if (f.apple) W.st.recP += 1;
    else W.st.recA += 1;
  }

  function stepFruits(dt) {
    const P = W.P;
    for (const f of W.fruits) {
      if (f.st === 0) {
        f.vy += C.GRAV * dt;
        const sp = Math.abs(f.vy);
        if (sp > 950) f.vy -= Math.sign(f.vy) * (sp - 950) * 2.5 * dt;
        f.vx += (W.wind * 25 + W.gust * 120 - f.vx * 0.3) * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.rot += f.vr * dt;
        f.age += dt;
        let touch = false;
        if (f.y > -C.PIV_H - 140 && f.y < 10 && Math.abs(f.x) < C.L + 20) touch = collidePlank(f);
        if (f.y > -C.PIV_H - 200) {
          collideHandles(f, P);
          collideTires(f);
        }
        if (f.ghost > 0) f.ghost -= dt;
        else if (f.y > -460) collideAnimals(f);
        // 板の上で止まってしまった実はころがして落とす
        if (touch) {
          f.pc = (f.pc || 0) + dt;
          if (f.pc > 0.9) {
            const down = Math.sin(P.th) >= 0 ? 1 : -1;
            f.vx += down * 160;
            f.vy -= 120;
            f.ghost = 0.7;
            f.pc = 0;
          }
        } else if (f.pc) f.pc = Math.max(0, f.pc - dt * 2);
        groundFruit(f, dt);
        if (f.x < -1480 || f.x > 1480) {
          f.st = 9;
          W.nFall--;
        } else if (f.age > 9) {
          f.st = 2;
          W.nFall--;
        }
      } else if (f.st === 1) {
        f.y += (f.ty - f.y) * Math.min(1, dt * 9);
      } else if (f.st === 2) {
        f.a -= dt / 1.2;
        if (f.a <= 0) f.st = 9;
      }
    }
  }

  function collidePlank(f) {
    const tp = G.toPlank(f.x, f.y);
    const s = tp[0];
    const d = tp[1];
    const a = tp[2];
    if (s < -C.L - 2 || s > C.L + 2) return false;
    const half = C.T / 2 + 2;
    if (d > half + f.r || d < -half) return false;
    const c = Math.cos(a);
    const sn = Math.sin(a);
    const pen = half + f.r - d;
    f.x += sn * pen;
    f.y -= c * pen;
    const rx = s * c + half * sn;
    const ry = s * sn - half * c;
    const pv = G.plankVel(s, rx, ry);
    const rvx = f.vx - pv[0];
    const rvy = f.vy - pv[1];
    const vn = rvx * sn - rvy * c;
    if (vn < 0) {
      const e = 0.4;
      f.vx -= (1 + e) * vn * sn;
      f.vy += (1 + e) * vn * c;
      const vt = rvx * c + rvy * sn;
      f.vx -= vt * 0.02 * c;
      f.vy -= vt * 0.02 * sn;
      f.vr = vt / f.r;
      if (vn < -260) G.Audio.knock(Math.min(1, -vn / 900), f.x / 700);
    }
    return true;
  }
  function circleHit(f, cx, cy, R, e, vx, vy) {
    const dx = f.x - cx;
    const dy = f.y - cy;
    const rr = R + f.r;
    const d2 = dx * dx + dy * dy;
    if (d2 >= rr * rr || d2 < 0.01) return 0;
    const d = Math.sqrt(d2);
    const nx = dx / d;
    const ny = dy / d;
    f.x = cx + nx * rr;
    f.y = cy + ny * rr;
    const rvx = f.vx - (vx || 0);
    const rvy = f.vy - (vy || 0);
    const vn = rvx * nx + rvy * ny;
    if (vn < 0) {
      f.vx -= (1 + e) * vn * nx;
      f.vy -= (1 + e) * vn * ny;
      f.vr += rand(-3, 3);
      return -vn;
    }
    return 0;
  }
  function collideHandles(f, P) {
    for (let i = 0; i < 2; i++) circleHit(f, P.hp[i][0], P.hp[i][1], 5, 0.4);
  }
  function collideTires(f) {
    for (const tx of [-C.TIRE_S, C.TIRE_S]) {
      if (f.y > C.TIRE_CY) continue;
      circleHit(f, tx, C.TIRE_CY, C.TIRE_R, 0.45);
    }
  }
  function collideAnimals(f) {
    for (const a of W.animals) {
      if (!a.cr) continue;
      const air = a.st === 'air';
      const v = circleHit(f, a.cx, a.cy, a.cr, 0.35, air ? a.vx : 0, air ? a.vy : 0);
      if (v > 320) G.Animals.bonk(a);
    }
  }

  function groundFruit(f, dt) {
    const b = binOf(f.x);
    const n = W.bins[b].length;
    const surf = f.dz - f.r * 0.72 - n * C.LAYER;
    if (f.y < surf) return;
    f.y = surf;
    if (!f.landed) {
      f.landed = true;
      onLand(f);
    }
    if (f.vy > 110) {
      if (f.vy > 240) G.Audio.plop(f.apple, Math.min(1, f.vy / 1300), f.x / 700);
      f.vy = -f.vy * (n > 0 ? 0.22 : 0.3);
      f.vx = f.vx * 0.7 + rand(-30, 30);
      f.vr = f.vx / f.r;
      return;
    }
    f.vy = 0;
    f.vx *= Math.exp(-3.5 * dt);
    f.vr = f.vx / f.r;
    if (Math.abs(f.vx) < 22) {
      const hl = b > 0 ? W.bins[b - 1].length : 99;
      const hr = b < C.NBINS - 1 ? W.bins[b + 1].length : 99;
      if (n >= hl + 2 && n >= hr + 2) f.vx = (Math.random() < 0.5 ? -1 : 1) * rand(45, 75);
      else if (n >= hl + 2) f.vx = -rand(45, 75);
      else if (n >= hr + 2) f.vx = rand(45, 75);
      else settle(f, b);
    }
  }

  // ---------------------------------------------------------------- 葉っぱ
  G.spawnLeaf = function (x, y, oak, vx, vy) {
    if (W.leaves.length > 100) return;
    const pool = oak ? [0, 1, 2, 3] : [4, 5, 2];
    W.leaves.push({
      x,
      y,
      vx: vx !== undefined ? vx : rand(-30, 30),
      vy: vy !== undefined ? vy : rand(-20, 40),
      rot: rand(0, 6.28),
      vr: rand(-3, 3),
      ph: rand(0, 6.28),
      fl: rand(0, 6.28),
      sp: pick(pool),
      st: 0,
      life: 0,
      dz: rand(-6, 60),
      sc: rand(0.85, 1.25),
    });
  };
  function stepLeaves(dt) {
    for (const l of W.leaves) {
      if (l.st === 0) {
        const tv = 55 + 25 * Math.sin(l.ph + W.t * 3);
        l.vy += (tv - l.vy) * 2.2 * dt;
        const tvx = W.wind * 70 + W.gust * 280 + Math.sin(W.t * 2.1 + l.ph) * 50;
        l.vx += (tvx - l.vx) * 1.8 * dt;
        l.x += l.vx * dt;
        l.y += l.vy * dt;
        l.rot += l.vr * dt;
        l.fl += dt * (4 + Math.abs(l.vr));
        if (l.y >= l.dz) {
          l.y = l.dz;
          l.st = 1;
          l.life = 0;
        }
      } else l.life += dt;
    }
  }

  // ---------------------------------------------------------------- 大きな変化（1回だけ）
  function stepEvent(dt) {
    const E = W.ev;
    if (E.state === 0) {
      if ((W.t >= 26 && W.animals.length >= 5) || W.t >= 44) {
        E.state = 1;
        E.t = 0;
      }
      return;
    }
    if (E.state === 2) return;
    E.t += dt;
    const t = E.t;
    const once = (k, at, fn) => {
      if (!E.done[k] && t >= at) {
        E.done[k] = true;
        fn();
      }
    };
    once('wind', 0, () => {
      G.Audio.whoosh();
      for (let i = 0; i < 50; i++) {
        const s = Math.random() < 0.5 ? -1 : 1;
        G.spawnLeaf(s * rand(120, 950) - 300, rand(-760, -300), s < 0, rand(120, 340), rand(-80, 40));
      }
    });
    once('sync', 0.9, () => {
      const P = W.P;
      const down = P.th > 0 ? 1 : -1;
      if (G.seated(down).length) {
        P.kick[sideIdx(down)] = 0.12;
        P.kickH[sideIdx(down)] = 230;
        for (const a of G.seated(down)) a.prep = 0.12;
      }
    });
    once('shower', 1.3, () => {
      W.post = true;
      for (const tr of W.trees) {
        tr.shake += 3.5;
        tr.bough.vy -= 420;
        for (const sl of tr.slots) {
          sl.on = true;
          sl.g = 1;
          sl.wait = 0;
        }
      }
      E.shower = 2.6;
      G.Audio.chime();
      G.Audio.rustle(1.5, -0.6);
      setTimeout(() => G.Audio.rustle(1.5, 0.6), 130);
    });
    for (let i = 0; i < 8; i++) {
      once('crowd' + i, 1.8 + i * 0.3, () => G.Animals.spawn(i % 2 ? 'rb' : 'sq', { side: i % 2 ? 1 : -1, crowd: true }));
    }
    once('birds', 2.4, () => {
      for (let i = 0; i < 6; i++) G.Animals.spawnBird(true);
    });
    once('flies', 3.0, () => G.Animals.spawnFly());
    W.gust = t < 3.4 ? 1.0 * G.smooth(t / 0.7) * (1 - G.smooth((t - 1.9) / 1.4)) : 0;
    W.sun = G.smooth((t - 0.7) / 2.4);
    if (E.shower > 0) E.shower -= dt;
    if (t > 7) E.state = 2;
  }

  // ---------------------------------------------------------------- 動物の呼び込み
  const PRE_TH = [1, 4, 9, 16, 26, 38];
  function stepSpawns() {
    const N = W.animals.length;
    const S = W.st;
    if (!W.post) {
      if (N >= 5) return;
      if (S.landed < PRE_TH[N]) return;
      if (W.t - S.lastSpawn < (N === 0 ? 0.5 : 2.4)) return;
    } else {
      if (W.ev.state === 1) return;
      if (N >= C.MAX_ANIMALS) return;
      if (W.t - S.lastSpawn < 1.9) return;
      if (S.landedPost < (S.spawnedPost + 1) * 18) return;
      S.spawnedPost++;
    }
    const pa = S.recA + 0.3;
    const pp = S.recP + 0.3;
    G.Animals.spawn(Math.random() < pa / (pa + pp) ? 'sq' : 'rb');
    S.lastSpawn = W.t;
  }

  // ---------------------------------------------------------------- 1ステップ
  G.step = function (dt) {
    W.t += dt;
    const S = W.st;
    if (W.ev.state !== 1) W.gust *= Math.exp(-1.5 * dt);
    W.wind = 0.3 + 0.14 * Math.sin(W.t * 0.17) + 0.16 * (G.noise1(W.t * 0.25) - 0.5) + W.gust;
    stepEvent(dt);
    if (W.ev.state === 2) W.sun = 1;
    W.abundance = W.post ? 3 + 0.55 * W.animals.length : 1 + 0.35 * W.animals.length;
    updateKicks(dt);
    stepPlank(dt);
    G.Animals.step(dt);
    stepTrees(dt);
    stepFruits(dt);
    stepLeaves(dt);
    stepSpawns();
    S.recA *= Math.exp(-dt / 12);
    S.recP *= Math.exp(-dt / 12);
    // 風で自然に落ちる実（変化の前だけ、まれに）
    if (!W.post) {
      S.natT -= dt;
      if (S.natT <= 0) {
        S.natT = rand(9, 15);
        const tr = pick(W.trees);
        dropFruits(tr, tr.side * rand(260, 520), 1, 80);
        tr.bough.vy -= 60;
        G.Audio.rustle(0.3, tr.side * 0.6);
      }
      if (!S.fallback && W.t > 4.5 && S.landed === 0) {
        S.fallback = true;
        dropFruits(W.trees[0], -380, 1, 80);
        W.trees[0].bough.vy -= 80;
        G.Audio.rustle(0.4, -0.6);
      }
    }
    S.leafT -= dt;
    if (S.leafT <= 0) {
      S.leafT = rand(1.2, 3.5) / (1 + W.wind);
      const tr = pick(W.trees);
      G.spawnLeaf(tr.side * rand(200, 900), rand(-520, -300), tr.oak);
    }
    if (W.camShake > 0) W.camShake = Math.max(0, W.camShake - dt * 8);
    for (const r of W.ripples) r.t += dt;
  };

  // 1フレームに1回の掃除
  G.frameCleanup = function () {
    let dead = false;
    let nf = 0;
    let ns = 0;
    for (const f of W.fruits) {
      if (f.st === 9) dead = true;
      else if (f.st === 0) nf++;
      else if (f.st === 1) ns++;
    }
    if (dead) W.fruits = W.fruits.filter((f) => f.st !== 9);
    W.nFall = nf;
    W.nSettled = ns;
    let over = W.nSettled - C.MAX_SETTLED;
    while (over > 0 && W.settledQ.length) {
      const f = W.settledQ.shift();
      if (f.st !== 1) continue;
      unbin(f);
      f.st = 2;
      over--;
    }
    if (W.settledQ.length > 2000) W.settledQ = W.settledQ.filter((f) => f.st === 1);
    if (W.leaves.length && W.leaves.some((l) => (l.st === 1 && l.life > 6) || l.x < -1700 || l.x > 1700)) {
      W.leaves = W.leaves.filter((l) => !((l.st === 1 && l.life > 6) || l.x < -1700 || l.x > 1700));
    }
    if (W.ripples.length) W.ripples = W.ripples.filter((r) => r.t < 0.8);
    G.Audio.setWind(W.wind);
  };
})();
