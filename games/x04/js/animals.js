'use strict';
// 動物（リス・うさぎ・スズメ・チョウ）のふるまいと描画
(function () {
  const G = window.G;
  const C = G.C;
  const W = G.W;
  const { clamp, lerp, rand, pick, rgb, mix } = G;
  const TAU = Math.PI * 2;
  const AN = (G.Animals = {});
  let uid = 0;

  // ---------------------------------------------------------------- 色
  const SQ_COLS = [
    { back: [146, 100, 62], dark: [92, 60, 36], belly: [244, 238, 226], tail: [126, 88, 56], frost: [196, 178, 154], ear: [118, 80, 50] },
    { back: [158, 114, 74], dark: [104, 70, 42], belly: [246, 240, 228], tail: [138, 98, 64], frost: [206, 186, 160], ear: [128, 90, 58] },
    { back: [128, 100, 82], dark: [82, 62, 50], belly: [240, 236, 228], tail: [112, 90, 74], frost: [190, 180, 170], ear: [104, 80, 64] },
  ];
  const RB_COLS = [
    { body: [170, 130, 92], dark: [116, 84, 56], light: [232, 214, 190], ear: [156, 116, 82], inner: [226, 168, 156], tail: [246, 242, 236] },
    { body: [238, 234, 228], dark: [190, 184, 178], light: [252, 250, 248], ear: [226, 220, 212], inner: [238, 184, 178], tail: [255, 255, 255] },
    { body: [146, 140, 134], dark: [98, 94, 90], light: [214, 208, 202], ear: [132, 126, 120], inner: [214, 168, 162], tail: [236, 234, 230] },
    { body: [214, 180, 134], dark: [158, 122, 82], light: [242, 228, 204], ear: [200, 164, 120], inner: [232, 176, 160], tail: [250, 246, 238] },
  ];

  const view = () => G.view || { x0: -800, x1: 800 };

  // ---------------------------------------------------------------- 生成
  AN.spawn = function (sp, opts) {
    opts = opts || {};
    const sq = sp === 'sq';
    const pref = opts.side || (sq ? -1 : 1);
    let seat = G.findSeat(pref) || G.findSeat(-pref);
    const side = seat ? Math.sign(seat.s) : pref;
    const a = {
      id: ++uid,
      sq,
      m: sq ? 1 : 1.7,
      size: (sq ? 1.45 : 1.32) * rand(0.94, 1.06),
      col: sq ? pick(SQ_COLS) : pick(RB_COLS),
      side,
      seat,
      st: 'walk',
      goal: 'seat',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      gy: 0,
      dir: 1,
      rot: 0,
      s: 0,
      depth: rand(10, 48),
      tx: 0,
      td: 0,
      t: 0,
      gait: rand(0, TAU),
      ph: rand(0, TAU),
      blinkT: rand(1, 4),
      blink: 0,
      earT: rand(1, 4),
      ear: 0,
      squash: 0,
      squashV: 0,
      prep: 0,
      push: 0,
      bonk: 0,
      happy: 0,
      hold: -1,
      eatT: 0,
      chew: 0,
      tf: null,
      hopT: 0,
      hopDur: 0.3,
      hvx: 0,
      hvd: 0,
      wait: 0,
      bonked: true,
      prevD: 0,
      lift: 0,
      ate: 0,
      crowd: !!opts.crowd,
      poke: 0,
      groom: 0,
      hh: 0,
      cx: 0,
      cy: 0,
      cr: 0,
    };
    a.hh = (sq ? 46 : 72) * a.size;
    if (seat) seat.occ = a;
    const v = view();
    if (sq && !opts.crowd && Math.random() < 0.85) {
      // 木の幹をかけおりてくる
      a.st = 'trunk';
      a.y = -560;
      a.x = G.trunkCX(side, a.y);
    } else {
      a.st = 'walk';
      a.x = side < 0 ? v.x0 - 70 - rand(0, 60) : v.x1 + 70 + rand(0, 60);
      a.y = a.depth;
      a.dir = -side;
    }
    pickTarget(a);
    W.animals.push(a);
    if (sq) G.Audio.chirp(side * 0.6);
    return a;
  };

  function seatGroundX(st) {
    return st.s * Math.cos(C.TH_MAX);
  }

  function pickTarget(a) {
    a.tf = null;
    if (a.ate < 1 + (a.crowd ? 0 : 0)) {
      const f = G.findFruit(a.side, a.side * 380, 520);
      if (f) {
        f.res = a;
        f.resT = W.t;
        a.tf = f;
        a.goal = 'eat';
        a.tx = f.x - Math.sign(f.x - a.x || 1) * (a.sq ? 12 : 26);
        a.td = clamp(f.dz - 2, 4, 56);
        a.st = 'walk';
        return;
      }
    }
    if (a.seat) {
      a.goal = 'seat';
      const gx = seatGroundX(a.seat);
      a.tx = gx + (gx < 0 ? 28 : -28);
      a.td = 3;
      a.st = 'walk';
      return;
    }
    a.goal = 'idle';
    a.tx = a.side * rand(140, 680);
    a.td = rand(14, 56);
    a.st = 'walk';
  }

  // ---------------------------------------------------------------- 外から呼ばれる
  AN.toss = function (a, vx, vy) {
    a.st = 'air';
    a.vx = vx;
    a.vy = vy;
    a.bonked = false;
    a.gy = 6;
    a.prevD = C.SEAT_OFF + 4;
    a.happy = 1;
    a.prep = 0;
    if (a.sq && Math.random() < 0.3) G.Audio.chirp(a.x / 700);
  };
  AN.bonk = function (a) {
    a.bonk = Math.max(a.bonk, 0.35);
    a.squashV -= 1.2;
    a.ear = 1;
  };
  AN.startle = function (x, power) {
    if (power < 0.7) return;
    for (const b of W.birds) {
      if (b.st === 'ground' && Math.abs(b.x - x) < 170) birdFlee(b);
    }
    for (const a of W.animals) if (a.st !== 'seat' && Math.abs(a.x - x) < 200) a.ear = 1;
  };
  AN.poke = function (a) {
    if (a.st === 'seat' || a.st === 'air' || a.st === 'trunk') return false;
    if (a.poke > 0) return true;
    a.poke = 0.55;
    a.happy = 1;
    if (a.sq) G.Audio.chirp(a.x / 700);
    else G.Audio.hop(0.8, a.x / 700);
    return true;
  };
  AN.hitTest = function (wx, wy) {
    let best = null;
    let bd = 1e9;
    for (const a of W.animals) {
      if (!a.cr || a.st === 'seat' || a.st === 'air') continue;
      const d = Math.hypot(wx - a.cx, wy - a.cy);
      if (d < a.cr + 22 && d < bd) {
        bd = d;
        best = a;
      }
    }
    return best;
  };

  // ---------------------------------------------------------------- 更新
  AN.step = function (dt) {
    for (const a of W.animals) stepAnimal(a, dt);
    for (const b of W.birds) stepBird(b, dt);
    for (const f of W.flies) stepFly(f, dt);
  };

  function stepAnimal(a, dt) {
    a.t += dt;
    // まばたき・耳
    a.blinkT -= dt;
    if (a.blinkT <= 0) {
      a.blink = 0.13;
      a.blinkT = rand(2, 5.5);
    }
    if (a.blink > 0) a.blink -= dt;
    a.earT -= dt;
    if (a.earT <= 0) {
      a.ear = 1;
      a.earT = rand(1.5, 5);
    }
    a.ear = Math.max(0, a.ear - dt * 3);
    a.bonk = Math.max(0, a.bonk - dt);
    a.happy = Math.max(0, a.happy - dt * 0.6);
    a.squashV += (-170 * a.squash - 11 * a.squashV) * dt;
    a.squash = clamp(a.squash + a.squashV * dt, -0.5, 0.6);
    if (a.poke > 0) a.poke -= dt;
    a.lift = 0;

    switch (a.st) {
      case 'trunk': {
        const cyc = a.t % 0.62;
        const moving = cyc < 0.42;
        if (moving) {
          a.y += 340 * dt;
          a.gait += dt * TAU * 6.5;
        }
        a.x = G.trunkCX(a.side, a.y);
        a.rot = Math.PI / 2;
        a.dir = 1;
        a.stride = moving ? 1 : 0;
        if (a.y >= -40) {
          a.rot = 0;
          a.st = 'air';
          a.vx = -a.side * 150;
          a.vy = -220;
          a.gy = a.depth;
          a.bonked = true;
          a.prevD = -999;
          a.dir = -a.side;
          a.landGround = true;
        }
        break;
      }
      case 'walk': {
        const dx = a.tx - a.x;
        const dd = a.td - a.depth;
        const dist = Math.hypot(dx, dd * 2);
        if (Math.abs(dx) > 3) a.dir = dx > 0 ? 1 : -1;
        if (a.sq) {
          if (dist < 6) {
            arrive(a);
            break;
          }
          const spd = a.crowd ? 380 : 290;
          const step = Math.min(dist, spd * dt);
          a.x += (dx / dist) * step;
          a.depth += ((dd * 2) / dist) * step * 0.5;
          a.gait += dt * TAU * 5.6;
          a.lift = Math.abs(Math.sin(a.gait / 2)) * 7;
          a.stride = 1;
        } else {
          if (a.hopT > 0) {
            a.hopT -= dt;
            a.x += a.hvx * dt;
            a.depth += a.hvd * dt;
            const p = 1 - a.hopT / a.hopDur;
            a.lift = 4 * 16 * p * (1 - p);
            a.stride = Math.sin(p * Math.PI);
            if (a.hopT <= 0) {
              a.squashV -= 1.4;
              a.stride = 0;
              G.Audio.hop(0.35, a.x / 700);
            }
          } else if (a.wait > 0) {
            a.wait -= dt;
          } else if (dist < 8) {
            arrive(a);
          } else {
            const len = Math.min(dist, rand(60, 85));
            a.hopDur = 0.3;
            a.hopT = a.hopDur;
            a.hvx = ((dx / dist) * len) / a.hopDur;
            a.hvd = ((((dd * 2) / dist) * len) * 0.5) / a.hopDur;
            a.wait = a.crowd ? rand(0.02, 0.1) : rand(0.06, 0.25);
          }
        }
        a.y = a.depth - a.lift;
        break;
      }
      case 'eat': {
        a.eatT -= dt;
        a.chew += dt * 15;
        a.y = a.depth;
        if (a.eatT <= 0) {
          a.hold = -1;
          a.ate++;
          if (a.goal === 'idle-eat') {
            a.st = 'idle';
            a.wait = rand(0.8, 2.5);
          } else pickTarget(a);
        }
        break;
      }
      case 'idle': {
        a.wait -= dt;
        a.y = a.depth;
        if (a.groom > 0) a.groom -= dt;
        if (a.poke > 0) {
          const p = 1 - a.poke / 0.55;
          a.lift = Math.sin(p * Math.PI) * 26;
          a.y = a.depth - a.lift;
        }
        if (a.wait <= 0) {
          const st = G.findSeat(a.side) || G.findSeat(-a.side);
          if (st) {
            st.occ = a;
            a.seat = st;
            a.side = Math.sign(st.s);
            pickTarget(a);
          } else {
            const r = Math.random();
            const f = r < 0.55 ? G.findFruit(a.side, a.x, 260) : null;
            if (f) {
              f.res = a;
              f.resT = W.t;
              a.tf = f;
              a.goal = 'idle-eat';
              a.tx = f.x - Math.sign(f.x - a.x || 1) * (a.sq ? 12 : 26);
              a.td = clamp(f.dz - 2, 4, 56);
              a.st = 'walk';
            } else if (r < 0.8) {
              a.goal = 'idle';
              a.tx = clamp(a.x + rand(-160, 160), a.side < 0 ? -760 : 90, a.side < 0 ? -90 : 760);
              a.td = rand(14, 58);
              a.st = 'walk';
            } else {
              a.groom = 1.6;
              a.wait = 1.8;
            }
          }
        }
        break;
      }
      case 'air': {
        a.vy += C.GRAV * dt;
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        if (!a.bonked && a.vy < 0) {
          const hy = a.y - a.hh;
          const bb = G.boughBottom(a.x);
          if (hy < bb) {
            a.bonked = true;
            G.hitBough(a.x < 0 ? -1 : 1, a.x, clamp(-a.vy / 620, 0.35, 1.6), 'animal');
            a.vy *= 0.5;
            a.bonk = 0.45;
          }
        }
        // 板への着地
        if (!a.landGround) {
          const tp = G.toPlank(a.x, a.y);
          const s = tp[0];
          const d = tp[1];
          if (a.vy > 0 && Math.abs(s) <= C.L - 4 && d <= C.SEAT_OFF + 1 && a.prevD > C.SEAT_OFF - 8) {
            if (landOnPlank(a, s, tp[2])) break;
          }
          a.prevD = d;
        }
        if (a.y >= a.gy && a.vy > 0) {
          a.y = a.gy;
          a.depth = a.gy;
          a.vx = 0;
          a.vy = 0;
          a.landGround = false;
          a.squashV -= 2;
          G.Audio.hop(0.5, a.x / 700);
          pickTarget(a);
        }
        break;
      }
      case 'seat': {
        const tgt = a.seat ? a.seat.s : a.s;
        const ds = tgt - a.s;
        a.stride = 0;
        if (Math.abs(ds) > 1.5) {
          a.s += Math.sign(ds) * Math.min(Math.abs(ds), 150 * dt);
          a.gait += dt * TAU * 5;
          a.stride = 0.6;
        }
        const p = G.plankPt(a.s, C.SEAT_OFF);
        a.x = p[0];
        a.y = p[1];
        a.rot = p[2];
        a.depth = 0;
        a.dir = a.s < 0 ? 1 : -1;
        if (a.prep > 0) a.prep -= dt;
        if (a.push > 0) a.push -= dt;
        break;
      }
    }
    // 当たり判定用の円
    const sz = a.size;
    if (a.st === 'trunk') {
      a.cr = 0;
    } else {
      a.cx = a.x;
      a.cy = a.y - (a.sq ? 24 : 26) * sz;
      a.cr = (a.sq ? 16 : 23) * sz;
    }
  }

  function arrive(a) {
    if (a.goal === 'eat' || a.goal === 'idle-eat') {
      const f = a.tf;
      if (f && f.st === 1 && Math.abs(f.x - a.x) < 40 && G.takeFruit(f)) {
        a.hold = f.k;
        a.st = 'eat';
        a.eatT = rand(1.1, 1.9);
        a.dir = f.x >= a.x ? 1 : -1;
        if (a.sq && Math.random() < 0.4) G.Audio.chirp(a.x / 700);
        return;
      }
      if (a.goal === 'idle-eat') {
        a.st = 'idle';
        a.wait = rand(0.5, 1.5);
        return;
      }
      a.ate++;
      pickTarget(a);
      return;
    }
    if (a.goal === 'seat' && a.seat) {
      jumpToSeat(a);
      return;
    }
    a.st = 'idle';
    a.wait = rand(1, 3);
  }

  function jumpToSeat(a) {
    const s = a.seat.s;
    const T = 0.46;
    const p = G.plankPt(s, C.SEAT_OFF);
    a.vx = (p[0] - a.x) / T;
    a.vy = (p[1] - a.y - 0.5 * C.GRAV * T * T) / T;
    a.st = 'air';
    a.gy = 6;
    a.bonked = true;
    a.prevD = -999;
    a.dir = s < 0 ? 1 : -1;
    a.squashV -= 1;
    G.Audio.kick(a.x / 700);
  }

  function landOnPlank(a, s, ang) {
    const c = Math.cos(ang);
    const sn = Math.sin(ang);
    const vperp = a.vy * c - a.vx * sn;
    const rx = s * c + C.SEAT_OFF * sn;
    const ry = s * sn - C.SEAT_OFF * c;
    const pv = G.plankVel(s, rx, ry);
    const pvPerp = pv[1] * c - pv[0] * sn;
    const rel = vperp - pvPerp;
    if (rel <= 0) return false;
    const P = W.P;
    P.om = (P.I * P.om + a.m * s * vperp) / (P.I + a.m * s * s);
    a.st = 'seat';
    a.s = s;
    a.squashV -= clamp(rel / 230, 0.6, 4);
    a.vx = 0;
    a.vy = 0;
    if (!a.seat) {
      const st = G.findSeat(Math.sign(s));
      if (st) {
        st.occ = a;
        a.seat = st;
      }
    }
    if (a.sq) G.Audio.kick(a.x / 700);
    else G.Audio.hop(Math.min(1, rel / 600), a.x / 700);
    return true;
  }

  // ---------------------------------------------------------------- スズメ
  AN.spawnBird = function (flock) {
    const v = view();
    const from = Math.random() < 0.5 ? -1 : 1;
    const b = {
      x: from < 0 ? v.x0 - 40 : v.x1 + 40,
      y: rand(-650, -420),
      st: 'fly',
      vx: 0,
      vy: 0,
      tx: 0,
      ty: 0,
      depth: rand(16, 62),
      dir: -from,
      t: rand(0, 5),
      peck: 0,
      hop: 0,
      wait: rand(0.5, 2),
      flap: 0,
      col: Math.random(),
    };
    birdGroundTarget(b);
    W.birds.push(b);
  };
  function birdGroundTarget(b) {
    const s = Math.random() < 0.5 ? -1 : 1;
    b.tx = s * rand(120, 720);
    b.depth = rand(16, 62);
    b.ty = b.depth;
    b.land = true;
  }
  function birdFlee(b) {
    b.st = 'fly';
    b.land = false;
    b.tx = b.x + rand(-300, 300);
    b.ty = b.y - rand(140, 260);
    G.Audio.sparrow(b.x / 700);
  }
  function stepBird(b, dt) {
    b.t += dt;
    if (b.st === 'fly') {
      const dx = b.tx - b.x;
      const dy = b.ty - b.y;
      const d = Math.hypot(dx, dy);
      const spd = 320;
      b.vx += ((dx / (d || 1)) * spd - b.vx) * 3 * dt;
      b.vy += ((dy / (d || 1)) * spd - b.vy) * 3 * dt + Math.sin(b.t * 9) * 40 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.flap += dt * 26;
      if (Math.abs(b.vx) > 20) b.dir = b.vx > 0 ? 1 : -1;
      if (d < 14) {
        if (b.land) {
          b.st = 'ground';
          b.y = b.depth;
          b.wait = rand(0.4, 1.6);
        } else {
          birdGroundTarget(b);
        }
      }
    } else {
      b.wait -= dt;
      if (b.peck > 0) b.peck -= dt;
      if (b.hop > 0) {
        b.hop -= dt;
        b.x += b.hvx * dt;
        const p = 1 - b.hop / 0.16;
        b.y = b.depth - Math.sin(p * Math.PI) * 6;
        if (b.hop <= 0) b.y = b.depth;
      } else if (b.wait <= 0) {
        const r = Math.random();
        if (r < 0.45) {
          b.peck = 0.28;
          b.wait = rand(0.3, 0.9);
        } else if (r < 0.9) {
          b.hop = 0.16;
          b.hvx = rand(-1, 1) * 80;
          if (Math.abs(b.hvx) > 10) b.dir = b.hvx > 0 ? 1 : -1;
          b.wait = rand(0.15, 0.7);
          if (Math.random() < 0.15) G.Audio.sparrow(b.x / 700, true);
        } else {
          birdFlee(b);
          b.wait = rand(0.5, 1.5);
        }
      }
      // 実が当たりそうなら飛び立つ
      for (const f of W.fruits) {
        if (f.st === 0 && f.vy > 0 && Math.abs(f.x - b.x) < 18 && f.y > b.y - 70 && f.y < b.y) {
          birdFlee(b);
          break;
        }
      }
    }
  }

  // ---------------------------------------------------------------- チョウ
  AN.spawnFly = function () {
    W.flies.push({ cx: rand(-500, 500), cy: rand(-160, 40), t: rand(0, 100), ph: rand(0, 6), x: 0, y: 0, dir: 1, vxp: 0 });
  };
  function stepFly(f, dt) {
    f.t += dt;
    f.cx += Math.sin(f.t * 0.11 + f.ph) * 20 * dt;
    const px = f.x;
    f.x = f.cx + Math.sin(f.t * 0.37 + f.ph) * 170 + Math.sin(f.t * 1.3) * 26;
    f.y = f.cy + Math.sin(f.t * 0.53 + f.ph * 2) * 60 + Math.sin(f.t * 2.6) * 12;
    if (Math.abs(f.x - px) > 0.05) f.dir = f.x > px ? 1 : -1;
  }

  // ================================================================= 描画
  function fur(ctx, x, y, r, c0, c1, c2) {
    const g = ctx.createRadialGradient(x, y, r * 0.05, x, y, r);
    g.addColorStop(0, rgb(c0));
    g.addColorStop(0.55, rgb(c1));
    g.addColorStop(1, rgb(c2));
    return g;
  }
  function ell(ctx, x, y, rx, ry, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU);
  }
  function L2(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  function blendPose(A, B, t, out) {
    if (t <= 0) return;
    for (const k in B) {
      const vb = B[k];
      const va = out[k] !== undefined ? out[k] : A[k];
      if (typeof vb === 'number') out[k] = va + (vb - va) * t;
      else if (typeof vb[0] === 'number') out[k] = L2(va, vb, t);
      else out[k] = va.map((p, i) => L2(p, vb[i], t));
    }
  }
  function copyPose(P) {
    const o = {};
    for (const k in P) {
      const v = P[k];
      o[k] = typeof v === 'number' ? v : typeof v[0] === 'number' ? v.slice() : v.map((p) => p.slice());
    }
    return o;
  }
  function bez3(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const a = u * u * u;
    const b = 3 * u * u * t;
    const c = 3 * u * t * t;
    const d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }

  // ---- リス
  const SQ = {
    sit: { hip: [-6, -15], chest: [5, -31], head: [10, -43], tail: [[-14, -9], [-40, -22], [-40, -66], [-14, -78]], fp: [13, -27], foot: [-10, -1.6], toe: [11, -1.6], knee: [-3, -10], tilt: 0 },
    leap: { hip: [-17, -25], chest: [9, -29], head: [24, -35], tail: [[-27, -25], [-50, -26], [-66, -42], [-64, -64]], fp: [29, -23], foot: [-35, -17], toe: [-48, -12], knee: [-22, -19], tilt: -0.1 },
    gather: { hip: [-8, -12], chest: [7, -19], head: [17, -27], tail: [[-17, -10], [-40, -16], [-46, -42], [-30, -60]], fp: [2, -3], foot: [-3, -2], toe: [14, -1.6], knee: [-1, -8], tilt: 0.15 },
    spread: { fp: [22, -16], foot: [-22, -6], toe: [-30, -1], tilt: -0.2 },
    eat: { fp: [14, -36], head: [9, -45], tilt: 0.12 },
  };

  function squirrelPose(a) {
    const P = copyPose(SQ.sit);
    let st = 0;
    let cr = 0;
    if (a.st === 'walk' || a.st === 'trunk') {
      const s = Math.sin(a.gait);
      st = (0.5 + 0.5 * s) * (a.stride || 0);
      cr = (0.5 - 0.5 * s) * (a.stride || 0);
      if (!a.stride) cr = 0.3;
    } else if (a.st === 'air') {
      if (a.vy < 0) st = clamp(-a.vy / 500, 0.3, 1);
      else {
        st = 0.25;
        cr = 0.15;
      }
    } else if (a.st === 'seat') {
      if (a.prep > 0) cr = 0.9;
      if (a.push > 0) st = 0.5;
      if (a.stride) {
        const s = Math.sin(a.gait);
        st = Math.max(st, (0.5 + 0.5 * s) * 0.5);
      }
    }
    blendPose(SQ.sit, SQ.leap, st, P);
    blendPose(SQ.sit, SQ.gather, cr, P);
    if (a.st === 'air' && a.vy < 0) blendPose(SQ.sit, SQ.spread, 0.5, P);
    if (a.hold >= 0) blendPose(SQ.sit, SQ.eat, 1, P);
    return P;
  }

  function drawSquirrel(ctx, a) {
    const c = a.col;
    const P = squirrelPose(a);
    const t = W.t;
    const sqz = a.squash;
    ctx.scale(1 + sqz * 0.18, 1 - sqz * 0.22);
    const breath = Math.sin(t * 3.2 + a.ph) * 0.6;

    // しっぽ
    const tw = Math.sin(t * 2.1 + a.ph) * 3 + (a.st === 'air' ? Math.sin(t * 12) * 2 : 0);
    const T0 = P.tail[0];
    const T1 = [P.tail[1][0], P.tail[1][1] + tw * 0.3];
    const T2 = [P.tail[2][0] + tw, P.tail[2][1]];
    const T3 = [P.tail[3][0] + tw * 1.6, P.tail[3][1] + tw * 0.4];
    const N = 13;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const p = bez3(T0, T1, T2, T3, u);
      const rad = 4.5 + 9.5 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.82 + 0.25);
      pts.push([p[0], p[1], rad]);
    }
    ctx.fillStyle = rgb(mix(c.frost, c.tail, 0.35), 0.75);
    for (const p of pts) {
      ell(ctx, p[0], p[1], p[2] + 1.6, p[2] + 1.6);
      ctx.fill();
    }
    ctx.fillStyle = rgb(c.tail);
    for (const p of pts) {
      ell(ctx, p[0], p[1], p[2], p[2]);
      ctx.fill();
    }
    ctx.fillStyle = rgb(mix(c.tail, c.frost, 0.35));
    for (let i = 2; i < pts.length; i++) {
      const p = pts[i];
      ell(ctx, p[0] + 1.5, p[1] - 1.5, p[2] * 0.55, p[2] * 0.55);
      ctx.fill();
    }
    ctx.strokeStyle = rgb(c.frost, 0.7);
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i];
      for (let k = 0; k < 3; k++) {
        const ang = (i * 2.3 + k * 2.1) % TAU;
        ctx.moveTo(p[0] + Math.cos(ang) * p[2] * 0.8, p[1] + Math.sin(ang) * p[2] * 0.8);
        ctx.lineTo(p[0] + Math.cos(ang) * (p[2] + 4.5), p[1] + Math.sin(ang) * (p[2] + 4.5));
      }
    }
    ctx.stroke();

    // 向こう側の足
    ctx.fillStyle = rgb(c.dark);
    {
      const f = P.foot;
      const tt = P.toe;
      const mx = (f[0] + tt[0]) / 2 + 3;
      const my = (f[1] + tt[1]) / 2 - 1;
      ell(ctx, mx, my, Math.hypot(tt[0] - f[0], tt[1] - f[1]) / 2 + 1, 2.4, Math.atan2(tt[1] - f[1], tt[0] - f[0]));
      ctx.fill();
    }

    // からだ
    const hip = P.hip;
    const ch = P.chest;
    const mx = (hip[0] + ch[0]) / 2;
    const my = (hip[1] + ch[1]) / 2;
    const ang = Math.atan2(ch[1] - hip[1], ch[0] - hip[0]);
    const len = Math.hypot(ch[0] - hip[0], ch[1] - hip[1]);
    ctx.fillStyle = fur(ctx, mx - 3, my - 6, 22, mix(c.back, [255, 230, 200], 0.18), c.back, c.dark);
    ell(ctx, mx, my, len / 2 + 9.5, 12.2 + breath * 0.3, ang);
    ctx.fill();
    // おなか
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);
    const fs = Math.cos(ang) > 0 ? 1 : -1;
    ctx.fillStyle = rgb(c.belly, 0.95);
    ell(ctx, mx + nx * 5.5 * fs + Math.cos(ang) * 2, my + ny * 5.5 * fs + Math.sin(ang) * 2, len / 2 + 3.5, 6.5, ang);
    ctx.fill();

    // 太もも
    const kn = P.knee;
    ctx.fillStyle = fur(ctx, (hip[0] + kn[0]) / 2 - 2, (hip[1] + kn[1]) / 2 - 3, 13, mix(c.back, [255, 230, 200], 0.12), c.back, c.dark);
    ell(ctx, (hip[0] + kn[0]) / 2, (hip[1] + kn[1]) / 2 + 1, 10, 8.5, ang * 0.5);
    ctx.fill();
    // 足
    {
      const f = P.foot;
      const tt = P.toe;
      ctx.fillStyle = rgb(mix(c.back, c.dark, 0.4));
      ell(ctx, (f[0] + tt[0]) / 2, (f[1] + tt[1]) / 2, Math.hypot(tt[0] - f[0], tt[1] - f[1]) / 2 + 2, 2.8, Math.atan2(tt[1] - f[1], tt[0] - f[0]));
      ctx.fill();
    }

    // 前足
    const fp = P.fp;
    ctx.strokeStyle = rgb(c.back);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ch[0] + 2, ch[1] + 3);
    ctx.lineTo(fp[0], fp[1]);
    ctx.stroke();
    if (a.hold >= 0) {
      const F = G.Art.fruits[a.hold];
      ctx.save();
      ctx.translate(fp[0] + 2.5, fp[1] - 3 + Math.sin(a.chew) * 0.6);
      ctx.rotate(-0.5);
      G.Art.blit(ctx, F.sp, 0, 0, F.kind === 'apple' ? 0.62 : 0.8);
      ctx.restore();
    }
    ctx.fillStyle = rgb(c.dark);
    ell(ctx, fp[0] + 1, fp[1] + 0.5, 2.6, 2.1);
    ctx.fill();
    ell(ctx, fp[0] - 1.5, fp[1] + 1.5, 2.3, 1.9);
    ctx.fill();

    // あたま
    const hd = P.head;
    ctx.save();
    ctx.translate(hd[0], hd[1] + breath * 0.3);
    let tilt = P.tilt;
    if (a.hold >= 0) tilt += Math.sin(a.chew) * 0.04;
    if (a.groom > 0) tilt += 0.3 * Math.sin(a.t * 10);
    ctx.rotate(tilt);
    // 耳
    const ew = a.ear * Math.sin(a.t * 40) * 0.2;
    ctx.save();
    ctx.translate(-2.5, -7);
    ctx.rotate(-0.15 + ew);
    ctx.fillStyle = rgb(c.ear);
    ctx.beginPath();
    ctx.moveTo(-4.2, 1);
    ctx.quadraticCurveTo(-4, -9, -0.5, -12.5);
    ctx.quadraticCurveTo(3.5, -8, 3.6, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgb(c.dark, 0.6);
    ell(ctx, -0.3, -3, 1.6, 4.2, 0.05);
    ctx.fill();
    ctx.strokeStyle = rgb(c.dark, 0.8);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      ctx.moveTo(-0.5, -12);
      ctx.lineTo(-1.8 + k * 0.9, -16.5 - (k % 2) * 1.5);
    }
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = fur(ctx, -2, -4, 13, mix(c.back, [255, 230, 200], 0.2), c.back, c.dark);
    ell(ctx, 0, 0, 9.6, 9.0);
    ctx.fill();
    // 鼻づら
    const chew = a.hold >= 0 ? Math.sin(a.chew) * 0.7 : 0;
    ctx.fillStyle = fur(ctx, 6, 0, 9, mix(c.back, [255, 230, 200], 0.15), c.back, c.dark);
    ell(ctx, 7.2, 2.2 + chew * 0.3, 6.6, 5.2, 0.2);
    ctx.fill();
    ctx.fillStyle = rgb(c.belly, 0.9);
    ell(ctx, 5.5, 6, 5.5, 2.6, 0.25);
    ctx.fill();
    ctx.fillStyle = '#2a1a12';
    ell(ctx, 13.4, 1.4, 1.5, 1.2, 0.3);
    ctx.fill();
    // ひげ
    ctx.strokeStyle = 'rgba(40,30,20,0.35)';
    ctx.lineWidth = 0.35;
    ctx.beginPath();
    ctx.moveTo(11, 3);
    ctx.lineTo(19, 0);
    ctx.moveTo(11, 3.5);
    ctx.lineTo(19, 4);
    ctx.moveTo(10.5, 4);
    ctx.lineTo(17, 7);
    ctx.stroke();
    // 目
    drawEye(ctx, a, 3.6, -2.2, 2.7, 3.0, c.belly);
    ctx.restore();
  }

  function drawEye(ctx, a, x, y, rx, ry, ring) {
    ctx.fillStyle = rgb(ring, 0.65);
    ell(ctx, x, y, rx + 1.1, ry + 1.1);
    ctx.fill();
    const closed = a.blink > 0 || a.bonk > 0;
    if (closed || a.happy > 0.85) {
      ctx.strokeStyle = '#1a120c';
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (a.bonk > 0 || a.happy > 0.85) {
        ctx.moveTo(x - rx, y + 0.8);
        ctx.quadraticCurveTo(x, y - ry * 1.1, x + rx, y + 0.8);
      } else {
        ctx.moveTo(x - rx, y);
        ctx.quadraticCurveTo(x, y + ry * 0.6, x + rx, y);
      }
      ctx.stroke();
      return;
    }
    ctx.fillStyle = '#120c08';
    ell(ctx, x, y, rx, ry);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ell(ctx, x + rx * 0.3, y - ry * 0.4, rx * 0.34, ry * 0.3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ell(ctx, x - rx * 0.35, y + ry * 0.45, rx * 0.2, ry * 0.15);
    ctx.fill();
  }

  // ---- うさぎ
  const RB = {
    sit: { rump: [-14, -20], rr: 20, chest: [11, -21], crr: 15, head: [20, -38], tilt: 0, ear: [11, -46], earA: -1.66, earB: -1.88, tail: [-33, -20], foot: [-25, -3], toe: [5, -2.6], fp: [16, -3] },
    hop: { rump: [-18, -26], rr: 18.5, chest: [15, -27], crr: 14, head: [32, -37], tilt: 0.12, ear: [24, -45], earA: -2.6, earB: -2.75, tail: [-37, -31], foot: [-37, -17], toe: [-56, -10], fp: [34, -14] },
    crouch: { rump: [-12, -16], rr: 19.5, chest: [12, -16], crr: 15, head: [22, -29], tilt: 0.12, ear: [14, -38], earA: -2.3, earB: -2.45, tail: [-31, -14], foot: [-23, -2.5], toe: [7, -2], fp: [19, -2] },
    graze: { head: [29, -16], tilt: 0.6, ear: [22, -24], earA: -2.55, earB: -2.7, chest: [13, -17], fp: [21, -2] },
    up: { rump: [-10, -22], chest: [8, -34], head: [12, -54], ear: [6, -62], earA: -1.6, earB: -1.75, fp: [14, -30], tilt: -0.05 },
  };

  function rabbitPose(a) {
    const P = copyPose(RB.sit);
    let st = 0;
    let cr = 0;
    if (a.st === 'walk') {
      st = a.stride || 0;
      if (a.hopT <= 0) cr = 0.25;
    } else if (a.st === 'air') {
      if (a.vy < 0) st = clamp(-a.vy / 450, 0.4, 1);
      else {
        st = 0.3;
        cr = 0.1;
      }
    } else if (a.st === 'seat') {
      if (a.prep > 0) cr = 1;
      if (a.push > 0) st = 0.55;
      if (a.stride) st = Math.max(st, Math.abs(Math.sin(a.gait)) * 0.5);
    } else if (a.st === 'idle' && a.poke > 0) {
      st = Math.sin((1 - a.poke / 0.55) * Math.PI) * 0.8;
    }
    blendPose(RB.sit, RB.hop, st, P);
    blendPose(RB.sit, RB.crouch, cr, P);
    if (a.hold >= 0) blendPose(RB.sit, RB.graze, 1, P);
    if (a.st === 'idle' && a.groom > 0) blendPose(RB.sit, RB.up, Math.min(1, a.groom * 2) * 0.9, P);
    return P;
  }

  function drawEar(ctx, c, x, y, ang, len, wid, near) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang + Math.PI / 2);
    // 耳の根元が原点、-y方向へ伸びる
    ctx.fillStyle = near ? fur(ctx, -1, -len * 0.5, len * 0.7, mix(c.ear, [255, 240, 220], 0.15), c.ear, mix(c.ear, c.dark, 0.6)) : rgb(mix(c.ear, c.dark, 0.45));
    ctx.beginPath();
    ctx.moveTo(-wid * 0.55, 0);
    ctx.bezierCurveTo(-wid * 1.05, -len * 0.45, -wid * 0.6, -len * 0.95, 0, -len);
    ctx.bezierCurveTo(wid * 0.75, -len * 0.95, wid * 0.95, -len * 0.4, wid * 0.55, 0);
    ctx.closePath();
    ctx.fill();
    if (near) {
      ctx.fillStyle = rgb(c.inner, 0.85);
      ctx.beginPath();
      ctx.moveTo(-wid * 0.15, -len * 0.12);
      ctx.bezierCurveTo(-wid * 0.5, -len * 0.45, -wid * 0.3, -len * 0.85, wid * 0.05, -len * 0.9);
      ctx.bezierCurveTo(wid * 0.45, -len * 0.8, wid * 0.45, -len * 0.4, wid * 0.25, -len * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgb(c.dark, 0.35);
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(-wid * 0.5, -len * 0.3);
      ctx.bezierCurveTo(-wid * 0.9, -len * 0.6, -wid * 0.5, -len * 0.92, 0, -len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRabbit(ctx, a) {
    const c = a.col;
    const P = rabbitPose(a);
    const t = W.t;
    const sqz = a.squash;
    ctx.scale(1 + sqz * 0.16, 1 - sqz * 0.2);
    const breath = Math.sin(t * 2.8 + a.ph) * 0.5;
    const tw = a.ear * Math.sin(a.t * 32) * 0.12 + Math.sin(t * 0.9 + a.ph) * 0.04;
    const ex = P.ear;

    // 向こうの耳
    drawEar(ctx, c, ex[0] - 3, ex[1] + 1, P.earB + tw * 0.6, 28, 7.5, false);
    // 向こうの足
    ctx.fillStyle = rgb(mix(c.body, c.dark, 0.55));
    {
      const f = P.foot;
      const tt = P.toe;
      ell(ctx, (f[0] + tt[0]) / 2 + 4, (f[1] + tt[1]) / 2 - 1, Math.hypot(tt[0] - f[0], tt[1] - f[1]) / 2, 3.6, Math.atan2(tt[1] - f[1], tt[0] - f[0]));
      ctx.fill();
      ell(ctx, P.fp[0] + 5, P.fp[1] - 0.5, 4, 2.6);
      ctx.fill();
    }
    // からだ
    const rp = P.rump;
    const chp = P.chest;
    const bmx = (rp[0] + chp[0]) / 2;
    const bmy = (rp[1] + chp[1]) / 2;
    ctx.fillStyle = fur(ctx, bmx - 2, bmy - 14, 36, mix(c.body, [255, 245, 230], 0.22), c.body, c.dark);
    ctx.beginPath();
    ctx.arc(rp[0], rp[1], P.rr + breath * 0.4, 0, TAU);
    ctx.moveTo(chp[0] + P.crr, chp[1]);
    ctx.arc(chp[0], chp[1], P.crr + breath * 0.3, 0, TAU);
    const bang = Math.atan2(chp[1] - rp[1], chp[0] - rp[0]);
    const brx = Math.hypot(chp[0] - rp[0], chp[1] - rp[1]) / 2 + 4;
    ctx.moveTo(bmx + Math.cos(bang) * brx, bmy - 1 + Math.sin(bang) * brx);
    ctx.ellipse(bmx, bmy - 1, brx, 16.5 + breath * 0.3, bang, 0, TAU);
    ctx.fill();
    // 胸とおなかの明るい毛
    ctx.fillStyle = rgb(c.light, 0.55);
    ell(ctx, chp[0] + 2, chp[1] + 6, 9.5, 8.5, 0.3);
    ctx.fill();
    // 太ももの輪郭
    ctx.strokeStyle = rgb(c.dark, 0.32);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(rp[0] + 3, rp[1] + 3, P.rr * 0.72, -0.3, 1.9);
    ctx.stroke();
    // しっぽ
    ctx.fillStyle = rgb(c.tail);
    ell(ctx, P.tail[0], P.tail[1], 6.8, 6.2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ell(ctx, P.tail[0] + 1.5, P.tail[1] + 2, 4.5, 3.5);
    ctx.fill();
    // 後ろ足
    {
      const f = P.foot;
      const tt = P.toe;
      ctx.fillStyle = fur(ctx, (f[0] + tt[0]) / 2, (f[1] + tt[1]) / 2 - 3, 18, mix(c.body, [255, 245, 230], 0.15), c.body, c.dark);
      ell(ctx, (f[0] + tt[0]) / 2, (f[1] + tt[1]) / 2, Math.hypot(tt[0] - f[0], tt[1] - f[1]) / 2 + 2, 4.2, Math.atan2(tt[1] - f[1], tt[0] - f[0]));
      ctx.fill();
    }
    // 前足
    ctx.fillStyle = rgb(mix(c.body, c.light, 0.3));
    ell(ctx, P.fp[0], P.fp[1], 4.4, 2.8);
    ctx.fill();
    // 食べているりんご
    if (a.hold >= 0) {
      const F = G.Art.fruits[a.hold];
      ctx.save();
      ctx.translate(P.head[0] + 14, -F.r * 0.9 * (F.kind === 'apple' ? 0.85 : 0.75));
      G.Art.blit(ctx, F.sp, 0, 0, F.kind === 'apple' ? 0.85 : 0.75);
      ctx.restore();
    }
    // あたま
    const hd = P.head;
    ctx.save();
    ctx.translate(hd[0], hd[1] + breath * 0.3);
    let tilt = P.tilt;
    if (a.groom > 0) tilt += Math.sin(a.t * 9) * 0.12;
    ctx.rotate(tilt);
    ctx.fillStyle = fur(ctx, -3, -5, 17, mix(c.body, [255, 245, 230], 0.25), c.body, c.dark);
    ell(ctx, 0, 0, 13, 11.4);
    ctx.fill();
    ctx.fillStyle = fur(ctx, 8, 2, 9, mix(c.light, [255, 255, 255], 0.2), c.light, mix(c.light, c.body, 0.6));
    ell(ctx, 7.5, 3.8, 7.4, 6.2, 0.1);
    ctx.fill();
    // 鼻と口
    const nw = Math.sin(t * 14 + a.ph) * (a.hold >= 0 ? 0.6 : 0.3);
    ctx.fillStyle = rgb(c.inner);
    ell(ctx, 13.6, 1.6 + nw * 0.3, 1.7, 1.2, 0.3);
    ctx.fill();
    ctx.strokeStyle = rgb(c.dark, 0.6);
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(13.2, 2.6);
    ctx.lineTo(12.6, 5.2 + (a.hold >= 0 ? Math.sin(a.chew) * 0.8 : 0));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(40,30,20,0.3)';
    ctx.lineWidth = 0.35;
    ctx.beginPath();
    ctx.moveTo(11, 3.5);
    ctx.lineTo(21, 1.5);
    ctx.moveTo(11, 4);
    ctx.lineTo(21, 5.5);
    ctx.moveTo(10.5, 4.5);
    ctx.lineTo(18, 8.5);
    ctx.stroke();
    drawEye(ctx, a, 2.6, -2.4, 3.3, 3.6, c.light);
    ctx.restore();
    // 手前の耳
    drawEar(ctx, c, ex[0], ex[1], P.earA + tw, 30, 8.2, true);
    // 毛づくろいの前足
    if (a.st === 'idle' && a.groom > 0) {
      ctx.fillStyle = rgb(mix(c.body, c.light, 0.3));
      ell(ctx, hd[0] + 6 + Math.sin(a.t * 9) * 2, hd[1] + 8, 3.6, 2.4);
      ctx.fill();
    }
  }

  AN.drawAnimal = function (ctx, a) {
    ctx.save();
    ctx.translate(a.x, a.y);
    let rot = a.rot;
    if (a.st === 'air') rot = clamp(a.vx / 1000, -0.35, 0.35) * a.dir + (a.vy < 0 ? -0.08 : 0.1);
    if (rot) ctx.rotate(rot);
    ctx.scale(a.dir * a.size, a.size);
    if (a.sq) drawSquirrel(ctx, a);
    else drawRabbit(ctx, a);
    ctx.restore();
  };

  AN.drawShadow = function (ctx, a, alpha) {
    let x = a.x;
    let gy;
    let h = 0;
    if (a.st === 'seat' || a.st === 'air') {
      gy = 6;
      h = Math.max(0, gy - a.y);
    } else if (a.st === 'trunk') return;
    else {
      gy = a.depth + 1;
      h = a.lift;
    }
    const k = 1 / (1 + h / 160);
    const w = (a.sq ? 34 : 46) * a.size * k;
    ctx.globalAlpha = alpha * k * 0.55;
    ctx.drawImage(G.Art.shadow.cv, x - w / 2, gy - w * 0.12, w, w * 0.24);
    ctx.globalAlpha = 1;
  };

  // ---- スズメ
  AN.drawBird = function (ctx, b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(b.dir * 1.45, 1.45);
    const fly = b.st === 'fly';
    const peck = b.peck > 0 ? Math.sin((1 - b.peck / 0.28) * Math.PI) : 0;
    if (fly) ctx.rotate(clamp(b.vy / 900, -0.4, 0.4));
    // しっぽ
    ctx.fillStyle = '#5a4230';
    ctx.beginPath();
    ctx.moveTo(-8, -7);
    ctx.lineTo(-19, fly ? -6 : -3 + peck * -4);
    ctx.lineTo(-18, fly ? -3 : 0 + peck * -4);
    ctx.lineTo(-7, -4);
    ctx.closePath();
    ctx.fill();
    // 足
    if (!fly) {
      ctx.strokeStyle = '#7a5a48';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-1, -3);
      ctx.lineTo(-2, 0);
      ctx.moveTo(2, -3);
      ctx.lineTo(2, 0);
      ctx.stroke();
    }
    // からだ
    let g = ctx.createRadialGradient(-2, -11, 1, 0, -7, 11);
    g.addColorStop(0, '#b08458');
    g.addColorStop(1, '#6a4a30');
    ctx.fillStyle = g;
    ell(ctx, -1, -7.5, 10, 6.5, -0.15 + peck * 0.3);
    ctx.fill();
    ctx.fillStyle = '#d8d0c0';
    ell(ctx, 1.5, -4.8, 7, 3.6, -0.1);
    ctx.fill();
    // つばさのもよう
    ctx.fillStyle = '#4e3626';
    for (let k = 0; k < 3; k++) {
      ell(ctx, -4 + k * 3, -9 + (k % 2), 2.2, 1.1, -0.3);
      ctx.fill();
    }
    ctx.fillStyle = '#f2ece0';
    ell(ctx, -2, -8.5, 2.4, 0.7, -0.2);
    ctx.fill();
    // はばたき
    if (fly) {
      const w = Math.sin(b.flap);
      ctx.fillStyle = '#8a6440';
      ctx.beginPath();
      ctx.moveTo(-4, -10);
      ctx.quadraticCurveTo(-8, -10 - 16 * w, -14, -8 - 14 * w);
      ctx.quadraticCurveTo(-4, -6 - 4 * w, 2, -9);
      ctx.closePath();
      ctx.fill();
    }
    // あたま
    ctx.save();
    ctx.translate(7, -12 + peck * 7);
    ctx.rotate(peck * 0.9);
    ctx.fillStyle = '#8a5236';
    ell(ctx, 0, 0, 5.4, 5);
    ctx.fill();
    ctx.fillStyle = '#f4f0e8';
    ell(ctx, 0.5, 2.2, 4, 2.6);
    ctx.fill();
    ctx.fillStyle = '#1a1410';
    ell(ctx, 0.6, 2.4, 1.3, 1.1);
    ctx.fill();
    ell(ctx, 4.2, 3.6, 1.6, 2);
    ctx.fill();
    ctx.fillStyle = '#2a2420';
    ctx.beginPath();
    ctx.moveTo(4.6, -0.8);
    ctx.lineTo(8.4, 0.4);
    ctx.lineTo(4.6, 1.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#100c08';
    ell(ctx, 2.6, -1, 1, 1);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  };

  // ---- チョウ（モンシロチョウ）
  AN.drawFly = function (ctx, f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.dir, 1);
    const w = Math.abs(Math.sin(f.t * 15));
    ctx.fillStyle = 'rgba(250,250,240,0.95)';
    ctx.strokeStyle = 'rgba(120,120,110,0.6)';
    ctx.lineWidth = 0.4;
    ctx.save();
    ctx.scale(1, 0.25 + 0.75 * w);
    ctx.beginPath();
    ctx.ellipse(-1, -5, 5, 6.5, -0.5, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-2, 3, 4, 4.5, 0.4, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(80,80,80,0.7)';
    ctx.beginPath();
    ctx.arc(-1, -6, 1.1, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#3a3a36';
    ell(ctx, 0, 0, 4.5, 1.2);
    ctx.fill();
    ctx.restore();
  };
})();
