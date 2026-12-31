// c253 にんじゃ エアホッケー — 入力・物理・忍者AI・連鎖・カメラ
(function () {
  'use strict';
  const T = THREE;
  const { HW, HL, GW, RM, RN, R0, RB } = W;
  const N = makeNinja(W.scene);
  N.parts.body.scale.setScalar(1.3);

  // ---------- constants ----------
  const MSPD = 55;          // mallet max speed (world units / s)
  const NORMAL_MAX = 17;    // normal ball max speed before wall level bonus
  const MIN_SPEED = 1.3;    // air table: the ball never stops
  const E = 0.92;           // restitution
  const SEP_MIN = 3.5;      // "触れれば必ず跳ね返る": minimum separating speed after any touch
  const V_LO_K = 0.3;       // FIZZLE / PARRIED threshold = innerHeight * 0.3  (CSS px / s)
  const V_HI_K = 1.6;       // PARRIED / KNOCKBACK threshold = innerHeight * 1.6 (CSS px / s)
  const WIN_FLAGS = W.FLAGS;

  // ---------- state ----------
  const G = {
    mode: 'TITLE', t: 0, rt: 0, pf: 0, nf: 0, stage: 1,
    lights: 0, charged: false, shot: null, shotLog: [], events: [], result: null,
    stall: { x: 0, z: 0, t: 0 }, timeScale: 1, cine: 0, goalT: 0, endT: 0, lastConceder: 'player', hintDone: false, hits: 0,
  };
  const ball = { x: 0, z: 0, vx: 0, vz: 0, r: R0, rv: R0, big: false, owner: null, last: 'serve', live: false, sinkT: -1, sx: 0, sz: 0 };
  const mal = { x: 0, z: 6.4, vx: 0, vz: 0, tx: 0, tz: 6.4, cd: 0 };
  const ptr = { down: false, id: null, x: 0, y: 0, samples: [] };
  N.sx = 0; N.sz = -6.6; N.aimX = 0; N.striking = false; N.hitCount = 0; N.parryStance = false; N.ready = false; N.swing = 0; N.cool = 0; N.miss = 0; N.dmiss = 0; N.dmissFor = -1; N.fly = { x: 0, y: 0, z: 0 };
  const speedMul = () => 1 + 0.2 * W.walls.level;

  // ---------- input ----------
  const canvas = W.renderer.domElement;
  const ray = new T.Raycaster();
  const plane = new T.Plane(new T.Vector3(0, 1, 0), -0.15);
  const hitV = new T.Vector3();
  const ndc = new T.Vector2();
  function aimFromPointer() {
    ndc.set((ptr.x / innerWidth) * 2 - 1, -(ptr.y / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, W.camera);
    if (ray.ray.intersectPlane(plane, hitV)) {
      mal.tx = Math.max(-HW + RM, Math.min(HW - RM, hitV.x));
      mal.tz = Math.max(0.3 + RM, Math.min(HL - RM, hitV.z));
    } else {
      mal.tz = 0.3 + RM;
    }
  }
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    W.audioOn();
    if (ptr.down && e.pointerId !== ptr.id) return;
    ptr.down = true; ptr.id = e.pointerId; ptr.x = e.clientX; ptr.y = e.clientY;
    ptr.samples.length = 0;
    ptr.samples.push({ t: G.rt, x: ptr.x, y: ptr.y });
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    if (G.cine <= 0) aimFromPointer();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!ptr.down || e.pointerId !== ptr.id) return;
    ptr.x = e.clientX; ptr.y = e.clientY;
  });
  const up = (e) => { if (e.pointerId === ptr.id) { ptr.down = false; ptr.id = null; } };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  function recordPointer() {
    ptr.samples.push({ t: G.rt, x: ptr.x, y: ptr.y });
    while (ptr.samples.length > 2 && G.rt - ptr.samples[0].t > 0.3) ptr.samples.shift();
  }
  // finger speed over the last 0.1 s (CSS px / s) — the input variable of the charged shot
  function pointerSpeed() {
    const s = ptr.samples, n = s.length;
    if (n < 2) return 0;
    const now = s[n - 1];
    let old = s[0];
    for (let i = n - 2; i >= 0; i--) { old = s[i]; if (now.t - s[i].t >= 0.1) break; }
    const dt = now.t - old.t;
    if (dt <= 1e-6) return 0;
    return Math.hypot(now.x - old.x, now.y - old.y) / dt;
  }

  // ---------- the branch: evaluated directly on the input variable v ----------
  function classifyCharged(v, stage) {
    const lo = innerHeight * V_LO_K, hi = innerHeight * V_HI_K;
    if (v < lo) return 'FIZZLE';                 // 不成立: 止めたまま受けた → 光が散る
    if (stage >= 3 && v < hi) return 'PARRIED';  // 不成立: 遅い振り → 忍者の扇ではじき返される
    return 'KNOCKBACK';                           // 成立: 速い振り → 忍者が弾き飛ばされる
  }

  // ---------- helpers ----------
  function predictX(zl) {
    if (Math.abs(ball.vz) < 0.01) return ball.x;
    const t = (zl - ball.z) / ball.vz;
    if (t < 0) return ball.x;
    const r = ball.r, lo = -HW + r, hi = HW - r, w = hi - lo;
    let u = (ball.x + ball.vx * t - lo) % (2 * w);
    if (u < 0) u += 2 * w;
    const x = u <= w ? lo + u : lo + 2 * w - u;
    return Math.max(-HW + RN, Math.min(HW - RN, x));
  }
  function clampSpeed() {
    const max = (ball.big ? 21 : NORMAL_MAX) * speedMul();
    const s = Math.hypot(ball.vx, ball.vz);
    if (s > max) { ball.vx *= max / s; ball.vz *= max / s; }
  }
  function setDir(dx, dz, sp) { const l = Math.hypot(dx, dz) || 1; ball.vx = (dx / l) * sp; ball.vz = (dz / l) * sp; }
  let wallSfxT = 0;
  const cam = { pos: new T.Vector3(16, 10, 14), look: new T.Vector3(0, 0, -1), shake: 0 };

  // ---------- physics ----------
  function moveMallet(h) {
    const dx = mal.tx - mal.x, dz = mal.tz - mal.z, d = Math.hypot(dx, dz);
    const step = Math.min(d, MSPD * h);
    let nx = mal.x, nz = mal.z;
    if (d > 1e-6) { nx += (dx / d) * step; nz += (dz / d) * step; }
    mal.vx = (nx - mal.x) / h; mal.vz = (nz - mal.z) / h;
    mal.x = nx; mal.z = nz;
    mal.cd -= h;
  }

  function ninjaMove(h) {
    const st = N.state;
    if (st === 'KNOCKED') {
      N.fly.y -= 22 * h;
      N.x += N.fly.x * h; N.y += N.fly.y * h; N.z += N.fly.z * h;
      N.spin += 9 * h;
      const overTable = Math.abs(N.x) < HW + 1.3 && Math.abs(N.z) < HL + 1.3;
      const fy = overTable ? 0 : W.FLOOR;
      if (N.y <= fy && N.fly.y < 0) {
        N.y = fy; N.spin = 0; N.setState('DIZZY');
        W.emit('smoke', N.x, N.y + 0.4, N.z, 10, { speed: 2.5, s0: 0.3, s1: 1.1, life: 0.8, color: 0xf0e6d8 });
        W.sfx.puff();
      }
      N.vx = N.fly.x; N.vz = N.fly.z;
      return;
    }
    if (st === 'DIZZY' || st === 'RECOVER' || st === 'WIN' || st === 'LOSE') { N.vx = N.vz = 0; return; }
    const S = G.stage;
    let tx = 0, tz = -6.6, spd = 4, rate = 4 + 2 * S;
    const def = 4.4 + 1.3 * S, atk = 8 + 2 * S;
    if (ball.live && G.mode === 'PLAY') {
      if (ball.big && ball.owner === 'player') {
        tz = -6.0; tx = predictX(tz); spd = 32; rate = 40;
      } else if (st === 'PARRY') {
        tx = N.x; tz = N.z; spd = 0;
      } else if (N.cool > 0) {
        N.cool -= h; N.striking = false;
        tx = ball.x * 0.4; tz = Math.min(-2.5, ball.z + 2.6); spd = def;
      } else if (ball.z < -0.2) {
        const bsp = Math.hypot(ball.vx, ball.vz);
        if (ball.vz < -2 && ball.z > N.z + 0.3) {
          const dist = Math.hypot(ball.x - N.x, ball.z - N.z);
          if (S >= 3 && N.hitCount % 3 === 2 && bsp > 6) { N.parryStance = true; N.ready = true; }
          if (dist < 2.5 && !N.dmiss) { tx = ball.x; tz = ball.z; spd = atk; }
          else { tx = predictX(-6.4) + N.dmiss; tz = -6.4; spd = def; }
        } else {
          let ax = N.aimX - ball.x, az = HL - ball.z;
          const al = Math.hypot(ax, az); ax /= al; az /= al;
          const off = ball.r + RN + 0.45;
          const bx = ball.x - ax * off, bz = ball.z - az * off;
          const cbx = Math.max(-HW + RN, Math.min(HW - RN, bx)), cbz = Math.max(-HL + RN, bz);
          const db = Math.hypot(N.x - cbx, N.z - cbz);
          if (Math.hypot(cbx - bx, cbz - bz) > 0.3) {
            // ball tucked in a corner: no room behind it, so he just rams it out
            tx = ball.x; tz = ball.z; spd = atk * 0.8;
          } else if (N.striking || db < 0.55) { N.striking = true; tx = ball.x + ax * 1.3 + (N.miss || 0); tz = ball.z + az * 1.3; spd = atk; rate = 30; }
          else {
            tx = bx; tz = bz; spd = def * 1.1;
            if (N.z > ball.z - 0.3) tx = bx + (N.x < ball.x ? -1 : 1) * (ball.r + RN + 0.4);
          }
        }
      } else {
        N.striking = false;
        tx = ball.x * 0.45; tz = -6.5; spd = def * 0.8;
        // while the ball is on the player's side he decides whether he will misread the next shot
        N.dmiss = ball.last === 'player' && Math.abs(ball.vz) > 0 ? N.dmiss : 0;
      }
      if (ball.z > -0.2 && ball.last === 'player' && N.dmissFor !== G.hits) {
        N.dmissFor = G.hits;
        N.dmiss = Math.random() < [0, 0.4, 0.3, 0.2][S] ? (Math.random() < 0.5 ? -1 : 1) * 1.8 : 0;
      }
    } else { spd = 3; }
    // comic reaction lag
    const k = 1 - Math.exp(-h * rate);
    N.sx += (tx - N.sx) * k; N.sz += (tz - N.sz) * k;
    const dx = N.sx - N.x, dz = N.sz - N.z, d = Math.hypot(dx, dz);
    const step = Math.min(d, spd * h);
    let nx = N.x, nz = N.z;
    if (d > 1e-6) { nx += (dx / d) * step; nz += (dz / d) * step; }
    nx = Math.max(-HW + RN, Math.min(HW - RN, nx));
    nz = Math.max(-HL + RN, Math.min(-0.3 - RN, nz));
    N.vx = (nx - N.x) / h; N.vz = (nz - N.z) / h;
    N.x = nx; N.z = nz;
  }

  function wallHit(x, z) {
    if (G.rt - wallSfxT > 0.06) { W.sfx.wall(); wallSfxT = G.rt; }
    W.emit('spark', x, 0.3, z, 3, { speed: 3, life: 0.25, color: [0x7fe8ff, 0x7fe8ff, 0xffe27a, 0xff9ae4][W.walls.level] });
  }

  function physics(h) {
    moveMallet(h);
    ninjaMove(h);
    if (!ball.live) return;
    ball.x += ball.vx * h; ball.z += ball.vz * h;
    const f = Math.exp(-0.1 * h);
    ball.vx *= f; ball.vz *= f;
    const sp = Math.hypot(ball.vx, ball.vz);
    if (sp < MIN_SPEED) { if (sp < 1e-4) { ball.vz = ball.z > 0 ? -MIN_SPEED : MIN_SPEED; } else { ball.vx *= MIN_SPEED / sp; ball.vz *= MIN_SPEED / sp; } }
    const r = ball.r;
    if (ball.x > HW - r) { ball.x = HW - r; if (ball.vx > 0) { ball.vx = -ball.vx * 0.95; wallHit(HW, ball.z); } }
    if (ball.x < -HW + r) { ball.x = -HW + r; if (ball.vx < 0) { ball.vx = -ball.vx * 0.95; wallHit(-HW, ball.z); } }
    const inMouth = Math.abs(ball.x) < GW - r * 0.35;
    if (ball.z < -HL + r) {
      if (inMouth) { if (ball.z < -HL - r * 0.6) { goal('player'); return; } }
      else { ball.z = -HL + r; if (ball.vz < 0) { ball.vz = -ball.vz * 0.95; wallHit(ball.x, -HL); } }
    }
    if (ball.z > HL - r) {
      if (inMouth) { if (ball.z > HL + r * 0.6) { goal('ninja'); return; } }
      else { ball.z = HL - r; if (ball.vz > 0) { ball.vz = -ball.vz * 0.95; wallHit(ball.x, HL); } }
    }
    collideMallet();
    collideNinja();
    const stl = G.stall;
    if (Math.hypot(ball.x - stl.x, ball.z - stl.z) > 1.5) { stl.x = ball.x; stl.z = ball.z; stl.t = 0; }
    else if ((stl.t += h) > 3) {
      stl.t = 0;
      setDir(-ball.x, -ball.z * 0.5 + (ball.z > 0 ? -1 : 1), 6);
      W.emit('smoke', ball.x, 0.2, ball.z, 6, { speed: 2, s0: 0.2, s1: 0.6, life: 0.5, color: 0xdff4ff });
      W.sfx.puff();
      G.events.push({ t: +G.t.toFixed(2), ev: 'AIR_PUFF' });
    }
  }

  function pushOut(cx, cz, R) {
    let dx = ball.x - cx, dz = ball.z - cz, d = Math.hypot(dx, dz);
    if (d < 1e-6) { dx = 0; dz = cz > 0 ? -1 : 1; d = 1; }
    const nx = dx / d, nz = dz / d;
    ball.x = cx + nx * R; ball.z = cz + nz * R;
    return [nx, nz];
  }
  function bounce(nx, nz, vx, vz) {
    const rvx = ball.vx - vx, rvz = ball.vz - vz;
    const vn = rvx * nx + rvz * nz;
    if (vn < 0) { ball.vx -= (1 + E) * vn * nx; ball.vz -= (1 + E) * vn * nz; }
    const vn2 = (ball.vx - vx) * nx + (ball.vz - vz) * nz;
    if (vn2 < SEP_MIN) { ball.vx += (SEP_MIN - vn2) * nx; ball.vz += (SEP_MIN - vn2) * nz; }
  }

  function collideMallet() {
    const R = ball.r + RM;
    if (Math.hypot(ball.x - mal.x, ball.z - mal.z) >= R) return;
    const [nx, nz] = pushOut(mal.x, mal.z, R);
    bounce(nx, nz, mal.vx, mal.vz);
    clampSpeed();
    // pinned against a wall: push the mallet back instead of letting it overlap
    const r = ball.r;
    let pinned = false;
    if (ball.x > HW - r) { ball.x = HW - r; pinned = true; }
    if (ball.x < -HW + r) { ball.x = -HW + r; pinned = true; }
    if (ball.z > HL - r && Math.abs(ball.x) >= GW - r * 0.35) { ball.z = HL - r; pinned = true; }
    if (pinned) {
      const ex = mal.x - ball.x, ez = mal.z - ball.z, ed = Math.hypot(ex, ez) || 1;
      if (ed < R) { mal.x = ball.x + (ex / ed) * R; mal.z = ball.z + (ez / ed) * R; }
    }
    if (mal.cd <= 0) onPlayerContact();
    mal.cd = 0.12;
  }

  function collideNinja() {
    const st = N.state;
    if (st === 'KNOCKED' || st === 'DIZZY' || st === 'RECOVER') return;
    const R = ball.r + RN;
    if (Math.hypot(ball.x - N.x, ball.z - N.z) >= R) return;
    if (ball.big && ball.owner === 'player') { onNinjaBig(); return; }
    const [nx, nz] = pushOut(N.x, N.z, R);
    bounce(nx, nz, N.vx, N.vz);
    const fresh = ball.last !== 'ninja';
    if (fresh && N.parryStance && G.stage >= 3) {
      // the ninja also parries: a normal ball comes back faster, straight at the player's goal
      const sp = Math.max(Math.hypot(ball.vx, ball.vz) * 1.25, 13 * speedMul());
      setDir(awayCorner() - ball.x, HL - ball.z, sp);
      N.setState('PARRY'); N.fanFlash = 1;
      W.sfx.parry();
      W.emit('spark', ball.x, 0.6, ball.z, 12, { speed: 6, life: 0.4, colors: [0xffffff, 0xffe08a] });
      G.events.push({ t: +G.t.toFixed(2), ev: 'NINJA_PARRY_NORMAL' });
    } else if (fresh) {
      // he aims: a goal corner or a bank off the side wall (picked by pickAim), at stage speed
      const sp = Math.max(Math.hypot(ball.vx, ball.vz), (10 + 2.5 * G.stage) * speedMul());
      if (N.striking || ball.vz > -1) setDir(N.aimX + (N.miss || 0) * 2 - ball.x, HL - ball.z, sp);
      N.swing = 1;
      W.sfx.ninja();
      W.emit('spark', ball.x, 0.4, ball.z, 5, { speed: 3, life: 0.3, color: 0xbfd0ff });
    }
    if (fresh) { N.hitCount++; N.parryStance = false; N.ready = false; N.striking = false; pickAim(); }
    ball.last = 'ninja';
    clampSpeed();
    // pinned against a wall: the ninja is pushed back so the ball can always get away
    const r = ball.r;
    let pinned = false;
    if (ball.x > HW - r) { ball.x = HW - r; pinned = true; }
    if (ball.x < -HW + r) { ball.x = -HW + r; pinned = true; }
    if (ball.z < -HL + r && Math.abs(ball.x) >= GW - r * 0.35) { ball.z = -HL + r; pinned = true; }
    if (pinned) {
      const ex = N.x - ball.x, ez = N.z - ball.z, ed = Math.hypot(ex, ez) || 1;
      if (ed < R) { N.x = N.sx = ball.x + (ex / ed) * R; N.z = N.sz = ball.z + (ez / ed) * R; }
      if (ball.x >= HW - r - 1e-6 && ball.vx > 0) ball.vx = -ball.vx;
      if (ball.x <= -HW + r + 1e-6 && ball.vx < 0) ball.vx = -ball.vx;
      if (ball.z <= -HL + r + 1e-6 && ball.vz < 0) ball.vz = -ball.vz;
      N.cool = 0.7; // he steps back and lets the ball roll out of the corner
    }
  }
  // a parry is sent to the goal corner farther from the player's mallet
  function awayCorner() { return (mal.x > 0 ? -1 : 1) * (GW - 0.5); }
  // the ninja picks a target: a goal corner or a bank shot off a side wall; sometimes he fumbles
  function pickAim() {
    const S = G.stage;
    const gx = (Math.random() < 0.5 ? -1 : 1) * (GW - 0.45 - Math.random() * 0.6); // goal corners
    if (Math.random() < 0.35 + 0.1 * S) {
      const side = Math.random() < 0.5 ? -1 : 1;
      N.aimX = side * (2 * (HW - R0) - Math.abs(gx));
    } else N.aimX = gx;
    N.miss = Math.random() < [0, 0.3, 0.18, 0.1][S] ? (Math.random() < 0.5 ? -1 : 1) * 1.0 : 0;
  }

  // ---------- chain ----------
  function onPlayerContact() {
    if (G.mode !== 'PLAY') return;
    const fresh = ball.last !== 'player';
    if (ball.owner === 'ninja') {
      // blocked the parried big ball: it shrinks back to a normal ball
      ball.owner = null; ball.big = false; ball.r = R0;
      W.emit('spark', ball.x, 0.6, ball.z, 10, { speed: 5, life: 0.35, color: 0x9fd8ff });
    }
    ball.last = 'player';
    if (!fresh) { W.sfx.soft(); return; }
    G.hits++;
    G.hintDone = true;
    const v = pointerSpeed();
    if (G.charged) { resolveCharged(classifyCharged(v, G.stage), v); return; }
    W.sfx.hit(Math.min(10, Math.hypot(ball.vx, ball.vz) * 0.5));
    W.emit('spark', ball.x, 0.4, ball.z, 6, { speed: 3.5, life: 0.3, colors: [0xffffff, 0xffd2a0] });
    if (G.stage >= 2 && G.lights < 3) {
      G.lights++;
      W.sfx.light(G.lights - 1);
      const o = W.malletObj.orbs[G.lights - 1];
      o.on = 1.6;
      // A: three lights → the mallet is charged
      if (G.lights === 3) { G.charged = true; W.sfx.charge(); }
    }
  }

  function resolveCharged(st, v) {
    const lo = innerHeight * V_LO_K, hi = innerHeight * V_HI_K;
    G.shot = st;
    G.shotLog.push({ shot: st, v: Math.round(v), lo: +lo.toFixed(1), hi: +hi.toFixed(1), stage: G.stage, t: +G.t.toFixed(2) });
    G.lights = 0; G.charged = false;
    const mp = W.malletObj.group.position;
    if (st === 'FIZZLE') {
      // the stored light spills out: the ball stays small and the ninja laughs
      for (const o of W.malletObj.orbs) {
        const wp = o.mesh.getWorldPosition(new T.Vector3());
        W.emit('smoke', wp.x, wp.y, wp.z, 4, { speed: 1.5, s0: 0.15, s1: 0.6, life: 0.7, color: 0xb8b0a8 });
        o.on = 0;
      }
      W.sfx.fizzle();
      if (N.state === 'PLAY') N.setState('TAUNT');
      G.events.push({ t: +G.t.toFixed(2), ev: 'FIZZLE', v: Math.round(v) });
      return;
    }
    // B: the ball becomes big
    ball.big = true; ball.owner = 'player'; ball.r = RB;
    pushOut(mal.x, mal.z, RB + RM + 0.01);
    ball.x = Math.max(-HW + RB, Math.min(HW - RB, ball.x));
    let dx = ball.vx, dz = ball.vz;
    const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    if (dz > -0.6) { dz = -1; dx = Math.max(-0.6, Math.min(0.6, dx)); }
    const sp = (st === 'KNOCKBACK' ? (v >= hi ? 15 : 11) : 7.5) * speedMul();
    setDir(dx, dz, sp);
    W.sfx.big();
    W.emit('spark', ball.x, 0.8, ball.z, 18, { speed: 6, life: 0.5, colors: [0xffd24a, 0xffffff, 0xff9a3a] });
    W.emit('spark', mp.x, 0.4, mp.z, 10, { speed: 4, life: 0.4, color: 0xffd24a });
    if (N.state !== 'KNOCKED' && N.state !== 'DIZZY' && N.state !== 'RECOVER') {
      N.setState('BRACE');
      W.emit('smoke', N.x, 0.8, N.z, 6, { speed: 2, s0: 0.3, s1: 1.0, life: 0.5, color: 0xffffff });
    }
    N.sweat = 1;
    G.events.push({ t: +G.t.toFixed(2), ev: 'BIG_BALL', shot: st, v: Math.round(v) });
  }

  function onNinjaBig() {
    if (G.shot === 'PARRIED') {
      N.setState('PARRY'); N.fanFlash = 1; N.fan = 1;
      ball.owner = 'ninja'; ball.last = 'ninja';
      pushOut(N.x, N.z, RB + RN + 0.02);
      setDir(awayCorner() - ball.x, HL - ball.z, 16 * speedMul());
      W.sfx.parry();
      W.emit('spark', ball.x, 1.0, ball.z, 22, { speed: 7, life: 0.5, colors: [0xffffff, 0x9fd8ff, 0xffe08a] });
      cam.shake = 0.35;
      G.events.push({ t: +G.t.toFixed(2), ev: 'NINJA_PARRY_BIG' });
      return;
    }
    // KNOCKBACK: C — the ninja is blown away
    N.setState('KNOCKED');
    N.fly.x = ball.vx * 0.12; N.fly.y = 8.5; N.fly.z = -7.5; N.spin = 0; N.y = 0;
    N.sweat = 0;
    W.sfx.boing();
    W.emit('spark', N.x, 1.2, N.z, 26, { speed: 8, life: 0.6, colors: [0xffd24a, 0xffffff, 0xff7ad8] });
    W.emit('smoke', N.x, 0.6, N.z, 8, { speed: 3, s0: 0.3, s1: 1.2, life: 0.7, color: 0xf6efe4 });
    cam.shake = 0.6;
    G.cine = 0.8;
    onNinjaKnocked();
    setDir(-ball.x, -HL - 1 - ball.z, 10 * speedMul());
  }

  // C → D: a knocked ninja lights the walls; the wall level sets the next ball's speed
  function onNinjaKnocked() {
    if (N.state !== 'KNOCKED' || G.shot !== 'KNOCKBACK') return;
    const before = W.walls.level;
    W.walls.level = Math.min(3, before + 1);
    W.walls.wave = 0; W.walls.flash = 1;
    W.sfx.wallUp();
    G.events.push({ t: +G.t.toFixed(2), ev: 'KNOCKED_WALL', from: before, to: W.walls.level, nextServe: +(4.8 * speedMul()).toFixed(2) });
  }

  // ---------- flow ----------
  function goal(scorer) {
    ball.live = false; ball.sinkT = 0; ball.sx = ball.x; ball.sz = ball.z;
    G.mode = 'GOAL'; G.goalT = 0;
    const knocked = N.state === 'KNOCKED' || N.state === 'DIZZY' || N.state === 'RECOVER';
    let flag;
    if (scorer === 'player') {
      G.pf = Math.min(WIN_FLAGS, G.pf + 1); flag = W.flags.player[G.pf - 1]; G.lastConceder = 'ninja';
      W.sfx.goal(true);
      if (!knocked) N.setState('SULK');
    } else {
      G.nf = Math.min(WIN_FLAGS, G.nf + 1); flag = W.flags.ninja[G.nf - 1]; G.lastConceder = 'player';
      W.sfx.goal(false);
      if (!knocked) N.setState('CHEER');
    }
    flag.up = true;
    const fp = flag.g.position;
    W.emit('leaf', fp.x, 2.6, fp.z, 10, { speed: 3, up: true, life: 1.2, g: 3, s0: 0.25, s1: 0.2, colors: scorer === 'player' ? [0xff5a4a, 0xffd24a, 0xffffff] : [0x5a6aff, 0xffffff, 0x2a2f5a] });
    W.emit('spark', ball.x, 0.5, Math.sign(ball.z) * HL, 14, { speed: 5, up: true, life: 0.6, colors: [0xffffff, 0xffd24a] });
    G.events.push({ t: +G.t.toFixed(2), ev: 'GOAL', scorer, pf: G.pf, nf: G.nf, shot: G.shot, wall: W.walls.level });
    ball.big = false; ball.owner = null; N.sweat = 0;
    if (N.state === 'BRACE') N.setState('SULK');
    updateStage();
  }

  function serve() {
    const toward = G.lastConceder === 'player' ? 1 : -1;
    ball.x = (Math.random() - 0.5) * 3; ball.z = toward * 1.0;
    ball.r = R0; ball.rv = R0; ball.big = false; ball.owner = null; ball.last = 'serve'; ball.sinkT = -1;
    const sp = 4.8 * speedMul();
    ball.vx = (Math.random() - 0.5) * 2; ball.vz = toward * sp;
    ball.live = true; G.mode = 'PLAY'; G.shot = null;
    N.striking = false; pickAim();
    G.stall = { x: ball.x, z: ball.z, t: 0 };
    W.emit('smoke', ball.x, 0.4, ball.z, 6, { speed: 1.5, s0: 0.2, s1: 0.7, life: 0.5, color: 0xffffff });
    W.sfx.serve();
  }

  const stageEls = Array.from(document.querySelectorAll('#stages div'));
  function updateStage() {
    const total = G.pf + G.nf;
    const s = total < 3 ? 1 : total < 8 ? 2 : 3;
    stageEls.forEach((el, i) => { el.className = i + 1 === s ? 'on' : i + 1 < s ? 'done' : ''; });
    if (s === G.stage) return;
    G.stage = s;
    W.sfx.stage();
    const mp = W.malletObj.group.position;
    if (s === 2) W.emit('spark', mp.x, 0.6, mp.z, 16, { speed: 4, up: true, life: 0.7, color: 0xffd24a });
    if (s === 3) { N.fanFlash = 1; W.emit('spark', N.x, 2, N.z, 16, { speed: 4, up: true, life: 0.7, colors: [0xe2403a, 0xffffff] }); }
    G.events.push({ t: +G.t.toFixed(2), ev: 'STAGE', stage: s });
  }

  function endMatch(res) {
    G.mode = 'END'; G.result = res; G.endT = 0;
    N.setState(res === 'WIN' ? 'LOSE' : 'WIN');
    N.x = 0; N.z = -6.6; N.y = 0;
    if (res === 'WIN') { W.sfx.win(); for (let k = 0; k < 4; k++) W.emit('leaf', (Math.random() - 0.5) * 8, 5, (Math.random() - 0.5) * 10, 8, { speed: 2, life: 2.2, g: 1.5, s0: 0.3, s1: 0.25, colors: [0xff5a4a, 0xffd24a, 0xffffff, 0x7fe8ff] }); }
    else W.sfx.lose();
    G.events.push({ t: +G.t.toFixed(2), ev: 'END', result: res, pf: G.pf, nf: G.nf });
  }

  function resetMatch() {
    G.pf = 0; G.nf = 0; G.stage = 1; G.lights = 0; G.charged = false; G.shot = null; G.result = null;
    G.shotLog = []; G.events = []; G.cine = 0; G.timeScale = 1; G.hits = 0;
    W.walls.level = 0; W.walls.wave = -1; W.walls.flash = 0;
    for (const side of ['player', 'ninja']) for (const f of W.flags[side]) f.up = false;
    for (const o of W.malletObj.orbs) o.on = 0;
    ball.live = false; ball.big = false; ball.owner = null; ball.r = R0; ball.rv = R0; ball.sinkT = -1;
    mal.x = mal.tx = 0; mal.z = mal.tz = 6.4;
    N.x = N.sx = 0; N.z = N.sz = -6.6; N.y = 0; N.fan = 0; N.sweat = 0; N.hitCount = 0; N.parryStance = false; N.ready = false;
    N.setState('PLAY');
    G.lastConceder = 'player';
    G.mode = 'GOAL'; G.goalT = 0.2;
    G.stage = 0; updateStage(); G.stage = 1;
    document.getElementById('again').classList.remove('show');
  }

  function startGame() {
    W.audioOn();
    document.getElementById('start').style.display = 'none';
    resetMatch();
  }

  function modeUpdate(dt) {
    if (G.mode === 'GOAL') {
      G.goalT += dt;
      if (G.pf >= WIN_FLAGS || G.nf >= WIN_FLAGS) { if (G.goalT > 1.2) endMatch(G.pf >= WIN_FLAGS ? 'WIN' : 'LOSE'); }
      else {
        const ready = N.state === 'PLAY' || N.state === 'CHEER' || N.state === 'SULK' || N.state === 'TAUNT';
        if (G.goalT > 1.6 && ready) { N.setState('PLAY'); serve(); }
      }
    }
    if (G.mode === 'END') {
      G.endT += dt;
      if (G.endT > 1.6) document.getElementById('again').classList.add('show');
    }
    if (N.state === 'PARRY' && N.st > 0.55) N.setState('PLAY');
    if (N.state === 'TAUNT' && N.st > 0.9) N.setState('PLAY');
    if ((N.state === 'CHEER' || N.state === 'SULK') && N.st > 1.5 && G.mode === 'PLAY') N.setState('PLAY');
    if (N.state === 'BRACE' && !(ball.big && ball.owner === 'player')) N.setState('PLAY');
    if (N.state === 'DIZZY' && N.st > 1.5) {
      W.emit('smoke', N.x, N.y + 0.6, N.z, 10, { speed: 2, s0: 0.3, s1: 1.1, life: 0.6, color: 0xffffff });
      N.x = N.sx = 0; N.z = N.sz = -6.6; N.y = 0;
      W.emit('smoke', N.x, 0.8, N.z, 10, { speed: 2, s0: 0.3, s1: 1.1, life: 0.6, color: 0xffffff });
      W.sfx.puff();
      N.setState('RECOVER');
    }
    if (N.state === 'RECOVER' && N.st > 0.35) N.setState('PLAY');
  }

  // ---------- visuals ----------
  const malHist = [];
  const ballHist = [];
  const TIER = { FIZZLE: 0x9aa0b0, PARRIED: 0x4aa8ff, KNOCKBACK: 0xffc83a };
  const qTmp = new T.Quaternion(), vTmp = new T.Vector3();
  function updateVisuals(dt, dtR) {
    const t = G.rt;
    // mallet
    const M = W.malletObj;
    M.group.position.set(mal.x, 0, mal.z);
    for (let k = 0; k < 3; k++) {
      const o = M.orbs[k];
      const show = G.stage >= 2 ? 1 : 0;
      o.base = (o.base || 0) + (show - (o.base || 0)) * Math.min(1, dt * 8);
      o.mesh.scale.setScalar(Math.max(0.001, o.base * (1 + (o.on > 1 ? (o.on - 1) * 0.8 : 0))));
      if (o.on > 1) o.on = Math.max(1, o.on - dt * 2);
      const lit = k < G.lights;
      o.m.emissive.set(lit ? 0xffc44a : 0x000000);
      o.m.emissiveIntensity = lit ? 2.2 + Math.sin(t * 8 + k) * 0.4 : 0;
      o.m.color.set(lit ? 0xfff0c0 : 0x5a4a3a);
    }
    const ch = G.charged ? 1 : 0;
    M.aura.material.opacity += (ch * (0.6 + Math.sin(t * 10) * 0.3) - M.aura.material.opacity) * Math.min(1, dt * 10);
    M.aura.scale.setScalar(1 + Math.sin(t * 6) * 0.06);
    M.pillar.material.opacity += (ch * 0.22 - M.pillar.material.opacity) * Math.min(1, dt * 8);
    M.chevrons.forEach((c, k) => { c.material.opacity = ch * Math.max(0, Math.sin(t * 7 - k * 1.1)) * 0.9; });
    // swing trail: colour shows which branch the current finger speed would take
    const v = pointerSpeed();
    const tier = classifyCharged(v, Math.max(2, G.stage));
    malHist.unshift([mal.x, mal.z]);
    if (malHist.length > 14) malHist.pop();
    const hiV = innerHeight * V_HI_K;
    M.trail.forEach((d, k) => {
      const p = malHist[Math.min(malHist.length - 1, (k + 1) * 2)];
      d.position.set(p[0], 0.04, p[1]);
      d.material.color.set(TIER[tier]);
      d.material.opacity = G.stage >= 2 ? (ch ? 0.55 : 0.16) * Math.min(1, v / hiV) * (1 - k / 6) : 0;
    });
    // ball
    const B = W.ballObj;
    if (ball.sinkT >= 0) {
      ball.sinkT += dt;
      const k = Math.min(1, ball.sinkT / 0.5);
      B.group.position.set(ball.sx, ball.rv - k * 1.4, ball.sz + Math.sign(ball.sz) * k * 0.8);
      B.group.visible = ball.sinkT < 0.6;
    } else {
      B.group.visible = ball.live || G.mode === 'TITLE';
      ball.rv += (ball.r - ball.rv) * Math.min(1, dt * 12);
      B.group.position.set(ball.x, ball.rv, ball.z);
      const sp = Math.hypot(ball.vx, ball.vz);
      if (sp > 0.01 && ball.live) {
        vTmp.set(ball.vz, 0, -ball.vx).normalize();
        qTmp.setFromAxisAngle(vTmp, (sp * dt) / ball.rv);
        B.mesh.quaternion.premultiply(qTmp);
      }
    }
    B.mesh.scale.setScalar(ball.rv);
    const auraT = ball.big ? 0.32 + Math.sin(t * 12) * 0.1 : 0;
    B.aura.material.opacity += (auraT - B.aura.material.opacity) * Math.min(1, dt * 10);
    B.aura.material.color.set(ball.owner === 'ninja' ? 0x5ab0ff : 0xffd24a);
    B.aura.scale.setScalar(ball.rv);
    B.mat.emissive.set(ball.owner === 'ninja' ? 0x2a6aff : ball.big ? 0xffa020 : 0x000000);
    B.mat.emissiveIntensity = ball.big ? 0.5 : 0;
    ballHist.unshift([B.group.position.x, B.group.position.y, B.group.position.z]);
    if (ballHist.length > 16) ballHist.pop();
    const bsp = Math.hypot(ball.vx, ball.vz);
    const trailCol = ball.owner === 'ninja' ? 0x8fc8ff : ball.big ? 0xffd24a : [0xfff0c0, 0x7fe8ff, 0xffe27a, 0xff9ae4][W.walls.level];
    B.trail.forEach((s, k) => {
      const p = ballHist[Math.min(ballHist.length - 1, (k + 1) * 2)];
      s.position.set(p[0], p[1], p[2]);
      s.scale.setScalar(ball.rv * (0.9 - k * 0.1));
      s.material.color.set(trailCol);
      s.material.opacity = B.group.visible && ball.live ? Math.min(0.45, Math.max(0, (bsp - 5) / 30)) * (1 - k / 7) : 0;
    });
    // ninja
    const fanTarget = G.stage >= 3 ? (N.state === 'BRACE' || N.state === 'PARRY' || N.ready ? 1 : 0.45) : 0;
    N.fan += (fanTarget - N.fan) * Math.min(1, dt * 10);
    N.swing = Math.max(0, N.swing - dt * 4);
    if (!(ball.big && ball.owner === 'player') && N.state !== 'BRACE') N.sweat = 0;
    N.pose(dt, G.t, ball.live ? ball : null);
    W.updateWalls(dt, t);
    W.updateFlags(dt, t);
    W.updateParticles(dt);
    // hint hand at the mallet until the first hit
    const hint = document.getElementById('hint');
    const showHint = G.mode === 'PLAY' && !G.hintDone;
    hint.classList.toggle('show', showHint);
    if (showHint) {
      vTmp.set(mal.x, 0.3, mal.z).project(W.camera);
      hint.style.transform = `translate(${((vTmp.x + 1) / 2) * innerWidth - 48}px, ${((1 - vTmp.y) / 2) * innerHeight - 10}px)`;
    }
  }

  const pTmp = new T.Vector3(), lTmp = new T.Vector3();
  function updateCamera(dt) {
    if (G.mode === 'TITLE') {
      const a = G.rt * 0.18 + 0.6;
      pTmp.set(Math.sin(a) * 17, 9.5, Math.cos(a) * 17 + 2);
      lTmp.set(0, 0, -1);
    } else if (G.cine > 0 && (N.state === 'KNOCKED' || N.state === 'DIZZY')) {
      pTmp.set(N.x * 0.4 + 2.5, 4.8, N.z + 9.5);
      lTmp.set(N.x * 0.7, Math.max(-1, N.y) + 0.8, N.z - 1.5);
    } else if (G.mode === 'END') {
      const a = Math.sin(G.endT * 0.4) * 0.5;
      pTmp.set(Math.sin(a) * 9, 7, -6.6 + Math.cos(a) * 9);
      lTmp.set(0, 1.2, -6.6);
    } else {
      pTmp.set(mal.x * 0.25 + ball.x * 0.06, 12.6 - (ball.live ? ball.z * 0.08 : 0), 17.2 + (ball.live ? ball.z * 0.08 : 0));
      lTmp.set(mal.x * 0.12 + ball.x * 0.05, 0, -1.6 + (ball.live ? ball.z * 0.05 : 0));
    }
    const k = 1 - Math.exp(-dt * (G.cine > 0 ? 5 : G.mode === 'END' ? 1.5 : 3.5));
    cam.pos.lerp(pTmp, k);
    cam.look.lerp(lTmp, k);
    cam.shake = Math.max(0, cam.shake - dt * 1.5);
    const s = cam.shake * 0.5;
    W.camera.position.set(cam.pos.x + (Math.random() - 0.5) * s, cam.pos.y + (Math.random() - 0.5) * s, cam.pos.z);
    W.camera.lookAt(cam.look);
  }

  // ---------- main loop ----------
  function tick(dtR, skipRender) {
    dtR = Math.min(dtR, 1 / 20);
    G.rt += dtR;
    recordPointer();
    if (G.cine > 0) { G.cine -= dtR; G.timeScale = G.cine > 0 ? 0.3 : 1; } else G.timeScale = 1;
    const dt = dtR * G.timeScale;
    G.t += dt;
    if (G.mode !== 'TITLE') {
      // the target moves smoothly through the frame so the mallet speed follows the finger speed
      const ax = mal.tx, az = mal.tz;
      if (ptr.down && G.cine <= 0) aimFromPointer();
      const bx = mal.tx, bz = mal.tz;
      const n = Math.max(1, Math.ceil(dt / (1 / 240)));
      const h = dt / n;
      for (let i = 0; i < n; i++) { mal.tx = ax + ((bx - ax) * (i + 1)) / n; mal.tz = az + ((bz - az) * (i + 1)) / n; physics(h); }
      mal.tx = bx; mal.tz = bz;
      modeUpdate(dt);
    } else {
      N.vx = N.vz = 0;
      if (N.state !== 'TAUNT' && Math.sin(G.rt * 0.7) > 0.96) N.setState('TAUNT');
      if (N.state === 'TAUNT' && N.st > 0.9) N.setState('PLAY');
      ball.x = 0; ball.z = 0; ball.r = R0;
    }
    updateVisuals(dt, dtR);
    updateCamera(dtR);
    if (!skipRender) W.renderer.render(W.scene, W.camera);
  }
  let frozen = false, last = performance.now();
  function loop(now) {
    const dt = (now - last) / 1000; last = now;
    if (!frozen) tick(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // iPadOS Safari unlocks Web Audio on touchend / click as well
  ['touchend', 'pointerup', 'click'].forEach((ev) => addEventListener(ev, () => W.audioOn(), { passive: true }));

  // ---------- buttons ----------
  const startEl = document.getElementById('start');
  startEl.addEventListener('pointerdown', (e) => { e.preventDefault(); startGame(); });
  const muteBtn = document.getElementById('mute');
  muteBtn.addEventListener('pointerdown', (e) => { e.stopPropagation(); W.audioOn(); W.muted = !W.muted; muteBtn.classList.toggle('muted', W.muted); });
  document.getElementById('replay').addEventListener('pointerdown', (e) => { e.stopPropagation(); startGame(); });
  document.getElementById('again').addEventListener('pointerdown', (e) => { e.stopPropagation(); startGame(); });

  // ---------- verification hooks (no effect on play) ----------
  window.__c253 = {
    G, ball, mal, N, ptr, W,
    freeze(v) { frozen = v; last = performance.now(); },
    // advances the real update function; only the last frame is drawn (WebGL) to keep software GL fast
    step(n, dt) { n = n || 1; for (let i = 0; i < n; i++) tick(dt || 1 / 60, i < n - 1); },
    run(n, fn) { for (let i = 0; i < n; i++) { if (fn && fn(i) === false) return i; tick(1 / 60, true); } return n; },
    pointerSpeed, classifyCharged, startGame, resetMatch, speedMul,
    thresholds() { return { lo: innerHeight * V_LO_K, hi: innerHeight * V_HI_K }; },
    setFlags(pf, nf) {
      G.pf = pf; G.nf = nf;
      W.flags.player.forEach((f, i) => { f.up = i < pf; f.raise = i < pf ? 1 : 0; });
      W.flags.ninja.forEach((f, i) => { f.up = i < nf; f.raise = i < nf ? 1 : 0; });
      updateStage();
    },
    // same starting state for each trace run: charged mallet, ball coming at it
    setupCharged(pf, nf) {
      this.setFlags(pf == null ? 4 : pf, nf == null ? 4 : nf);
      G.lights = 3; G.charged = true; G.shot = null; G.mode = 'PLAY'; G.cine = 0; G.hintDone = true;
      W.walls.level = 0;
      mal.x = mal.tx = 0; mal.z = mal.tz = 6.2;
      ball.x = 0; ball.z = 1.5; ball.vx = 0; ball.vz = 5; ball.r = R0; ball.rv = R0; ball.big = false; ball.owner = null; ball.last = 'ninja'; ball.live = true; ball.sinkT = -1;
      N.x = N.sx = 0; N.z = N.sz = -6.6; N.y = 0; N.setState('PLAY'); N.hitCount = 0; N.parryStance = false; N.ready = false;
      ptr.down = false; ptr.samples.length = 0;
      G.shotLog = []; G.events = [];
      updateCamera(10);
    },
    info() {
      return {
        mode: G.mode, pf: G.pf, nf: G.nf, stage: G.stage, lights: G.lights, charged: G.charged, shot: G.shot,
        wall: W.walls.level, speedMul: +speedMul().toFixed(2), result: G.result,
        ball: { x: +ball.x.toFixed(3), z: +ball.z.toFixed(3), vx: +ball.vx.toFixed(2), vz: +ball.vz.toFixed(2), r: ball.r, big: ball.big, owner: ball.owner, live: ball.live, last: ball.last },
        mallet: { x: +mal.x.toFixed(3), z: +mal.z.toFixed(3) },
        ninja: { state: N.state, x: +N.x.toFixed(3), y: +N.y.toFixed(3), z: +N.z.toFixed(3), fan: +N.fan.toFixed(2) },
        shotLog: G.shotLog.slice(), events: G.events.slice(),
      };
    },
    project(x, y, z) { const v = new T.Vector3(x, y, z).project(W.camera); return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight }; },
  };
})();
/*
 * 対照トレース（1194×834、setupCharged(4,4) から同じ打ち具の上 (597,652) に指を置く。詳細は TRACE.md）
 *  入力                         発火条件（lo=innerHeight*0.3=250.2, hi=innerHeight*1.6=1334.4）  到達状態ID   構造変化
 *  タップ（動かさない）v=0       v < lo                                                         FIZZLE      光3→0・煙、玉は小さいまま、忍者が笑う
 *  ゆっくりドラッグ v=480        lo ≤ v < hi かつ stage ≥ 3                                       PARRIED     玉が大きくなるが扇ではじかれ青い忍者玉で戻る
 *  速いドラッグ v=1920           v ≥ hi                                                         KNOCKBACK   忍者 KNOCKED → 壁 0→1 段・速さ ×1.2 → ゴールで旗+1
 */
