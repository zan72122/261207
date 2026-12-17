'use strict';
/* =========================================================
   へんなポーズ とりカメラ ― ゲームほんたい
   とりが くる → ふつうに すごす → きょろきょろ ぐっ → 「へんなポーズ」は いっしゅん
   → みのがすと ふつうの かおに もどって とんでいく
   ========================================================= */
(function () {
  const VH = 834;
  const G = 1.15;            // とりの おおきさ
  const PI = Math.PI;
  const GRACE = 0.09;        // ポーズが おわった すぐあとの おまけ
  const $ = (id) => document.getElementById(id);
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeOutBack = (x) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const easeInOut = (x) => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

  const cvs = $('stage');
  const ctx = cvs.getContext('2d');
  let DPR = 1, PW = 0, PH = 0, K = 1, VW = 1194;
  let scene = null;

  const birds = [];
  const fx = [];
  const polas = [];
  let time = 0, lastTs = 0;
  let started = false, paused = false;
  let lastShot = -9, lastInput = 0;
  let arrivalT = 1.0;
  let blockTellUntil = 0;
  let skill = 0, sessionCatches = 0, visits = 0;
  let hintMode = false, peaksNoTap = 0;
  let idSeq = 1, lastPose = null, lastSp = null;
  const ambient = [];

  /* ================= がめん ================= */
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    PW = Math.round(w * DPR); PH = Math.round(h * DPR);
    cvs.width = PW; cvs.height = PH;
    K = PH / VH; VW = PW / K;
    scene = Scene.build(PW, PH, K, VW);
    for (const b of birds) {
      const p = scene.L.perches.find((q) => q.id === b.perch.id);
      if (p) { b.perch = p; if (b.state !== 'arrive' && b.state !== 'leave') { b.x = p.x; b.y = feetY(p, b.sp, b.S); } }
    }
  }
  const v2css = (v) => v * K / DPR;

  /* ================= とり ================= */
  function waterFeet(sp) { return sp.neck ? 30 : sp.legLen + sp.bodyRy * 0.62; }
  function feetY(perch, sp, S) { return perch.type === 'water' ? perch.y + waterFeet(sp) * S : perch.y; }
  function birdBox(sp, S, x, y) {
    const hw = Math.max(sp.bodyRx * 1.7, 85) * S;
    const h = (sp.legLen + sp.bodyRy - sp.headY + sp.headR + 20) * S;
    return { x0: x - hw, x1: x + hw, y0: y - h, y1: y + 10 };
  }
  function overlaps(a, b) { return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1; }

  function choosePose(spKey, perchType) {
    const caught = Album.caught();
    const list = [];
    for (const k of Bird.POSE_KEYS) {
      if (!Bird.POSES[k].perches.includes(perchType)) continue;
      let w = caught[k] ? 1 : 3.2;
      if (k === lastPose) w *= 0.15;
      list.push([k, w]);
    }
    return pickW(list);
  }
  function pickW(list) {
    let s = 0; for (const [, w] of list) s += w;
    let r = Math.random() * s;
    for (const [k, w] of list) { r -= w; if (r <= 0) return k; }
    return list[list.length - 1][0];
  }

  function spawn(immediate, force) {
    const L = scene.L;
    const opts = [];
    for (const key in Bird.SPECIES) {
      const sp = Bird.SPECIES[key];
      if (force && force.key && force.key !== key) continue;
      for (const p of L.perches) {
        if (force && force.perch && force.perch !== p.id) continue;
        if (!sp.perches.includes(p.type)) continue;
        if (birds.some((b) => b.perch.id === p.id)) continue;
        const S = G * sp.size;
        const box = birdBox(sp, S, p.x, feetY(p, sp, S));
        if (birds.some((b) => overlaps(box, birdBox(b.sp, b.S, b.perch.x, feetY(b.perch, b.sp, b.S))))) continue;
        if (immediate && !force && p.type !== 'branch') continue;
        let w = sp.weight * (key === lastSp ? 0.25 : 1);
        if (p.type === 'water') w *= 1.4;
        if (L.albumBtn && Math.abs(p.x - L.albumBtn.x) < 120 && p.y > 600) w *= 0.2;
        opts.push([{ key, p }, w]);
      }
    }
    if (!opts.length) return null;
    const { key, p } = pickW(opts);
    const sp = Bird.SPECIES[key];
    const S = G * sp.size;
    const b = {
      id: idSeq++, key, sp, S, perch: p,
      x: p.x, y: feetY(p, sp, S), facing: Math.random() < 0.5 ? 1 : -1,
      state: 'idle', t: 0, age: rand(0, 10),
      pose: (force && force.pose) || choosePose(key, p.type), P: Bird.neutral(),
      idleDur: rand(1.4, 3.2), act: null, actGap: rand(0.3, 0.9), blink: rand(1, 3),
      shy: 0, taps: 0, beatIdx: -1, bb: null
    };
    b.poseP = Bird.POSES[b.pose].target(sp, p.type);
    if (b.pose === 'handstand' && p.type === 'water') {
      b.poseP.dy = -waterFeet(sp) - sp.bodyRy * 0.3 - Bird.bodyCY(sp);
    }
    lastPose = b.pose; lastSp = key;
    if (!immediate) {
      const fromLeft = p.x > VW * 0.5 ? Math.random() < 0.25 : Math.random() < 0.75;
      const sx = fromLeft ? -140 : VW + 140, sy = rand(40, 260);
      b.fly = { sx, sy, cx: (sx + p.x) / 2, cy: Math.min(sy, b.y) - rand(80, 200), ex: p.x, ey: b.y, dur: rand(1.15, 1.5) };
      b.facing = p.x > sx ? 1 : -1;
      b.x = sx; b.y = sy;
      b.state = 'arrive';
      SFX.flap();
      setTimeout(() => SFX.chirp(sp.chirp), 250);
    }
    visits++;
    birds.push(b);
    return b;
  }

  function setState(b, s) { b.state = s; b.t = 0; }

  function tellWindow() { return 1.3 - 0.55 * skill; }

  function canTell(b) {
    if (time < blockTellUntil) return false;
    for (const o of birds) {
      if (o === b) continue;
      if (o.state === 'tell' || o.state === 'peak' || o.state === 'caught') return false;
      if (o.state === 'back' || (o.state === 'innocent' && o.t < 0.4)) return false;
    }
    return true;
  }

  function startTell(b) {
    setState(b, 'tell');
    b.beats = skill < 0.25 ? 3 : 2 + Math.floor(Math.random() * 3);
    b.beatInt = (0.44 - 0.08 * skill) * rand(0.92, 1.08);
    b.window = tellWindow();
    b.beatIdx = -1;
    b.taps = 0;
  }

  function startLeave(b, fast) {
    setState(b, 'leave');
    const dir = b.x < VW * 0.5 ? -1 : 1;
    const toSide = Math.random() < 0.7 ? dir : -dir;
    b.facing = toSide;
    const ex = toSide > 0 ? VW + 160 : -160;
    b.fly = { sx: b.x, sy: b.y, cx: b.x + toSide * 160, cy: b.y - rand(160, 260), ex, ey: rand(-80, 160), dur: fast ? 0.9 : 1.2 };
    SFX.flap();
    if (Math.random() < 0.6) fx.push({ type: 'feather', x: b.x, y: b.y - 60 * b.S, vx: rand(-20, 20), vy: 18, rot: rand(0, 6), life: 2.6, age: 0, col: b.sp.wing });
  }

  function onPeakMissed(b) {
    // みのがした
    if (b.taps === 0) { peaksNoTap++; if (peaksNoTap >= 2) hintMode = true; }
    if (time - lastInput < 12) skill = clamp(skill - 0.12, 0, 1);
  }

  /* ---------- まいフレーム ---------- */
  function bez(f, u) {
    const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
    return [a * f.sx + b * f.cx + c * f.ex, a * f.sy + b * f.cy + c * f.ey];
  }

  function updateBird(b, dt) {
    b.t += dt; b.age += dt;
    const P = Bird.neutral();
    let a = 0;
    const sp = b.sp;
    switch (b.state) {
      case 'arrive': {
        const u = clamp(b.t / b.fly.dur, 0, 1);
        const e = 1 - Math.pow(1 - u, 2.2);
        [b.x, b.y] = bez(b.fly, e);
        flyPose(P, b, u);
        if (u >= 1) {
          setState(b, 'idle'); b.landed = 0;
          b.x = b.fly.ex; b.y = b.fly.ey;
          fx.push({ type: 'puff', x: b.x, y: b.y, life: 0.4, age: 0 });
          if (b.perch.type === 'water') fx.push({ type: 'ring', x: b.x, y: b.perch.y, life: 1.0, age: 0, w: b.sp.bodyRx * b.S });
          if (visits <= 1 && !Album.count()) b.idleDur = 1.6;
        }
        break;
      }
      case 'idle': {
        idleLayer(P, b, dt);
        if (b.landed != null && b.landed < 0.22) { b.landed += dt; const k = Math.sin(PI * b.landed / 0.22); P.sqy = 1 - 0.14 * k; P.sqx = 1 + 0.1 * k; }
        if (started && b.t >= b.idleDur && !b.act) {
          if (canTell(b)) startTell(b); else b.idleDur += 0.4;
        }
        break;
      }
      case 'tell': {
        const n = b.beats, bi = b.beatInt;
        const k = Math.min(n - 1, Math.floor(b.t / bi));
        if (k !== b.beatIdx) { b.beatIdx = k; SFX.beat(k, n); }
        const ph = (b.t - k * bi) / bi;
        const last = k === n - 1;
        if (!last) {
          // きょろきょろ（だれも みてないかな？）
          P.hFlip = k % 2 === 0 ? 1 : 0;
          P.lookX = k % 2 === 0 ? 0.6 : -0.6;
          P.hRot = (k % 2 === 0 ? -0.16 : 0.16);
          const s = Math.max(0, 1 - ph * 3.5) * 0.06; P.sqy = 1 - s; P.sqx = 1 + s;
        } else {
          // ぐっ
          const s = Math.min(1, ph * 2.2);
          P.sqy = 1 - 0.13 * s; P.sqx = 1 + 0.1 * s;
          P.eyes = 'squeeze';
        }
        if (b.pose === 'cross') { P.prop = 'butterfly'; P.propT = clamp(b.t / (n * bi), 0, 0.95); }
        a = 0.03 * (k + 1);
        if (b.t >= n * bi) {
          setState(b, 'peak');
          SFX.boing();
          const c = birdCenter(b);
          fx.push({ type: 'burst', x: c[0], y: c[1], r: 92 * b.S, life: 0.42, age: 0 });
        }
        break;
      }
      case 'peak': {
        a = b.t < 0.12 ? easeOutBack(b.t / 0.12) : 1;
        if (b.t >= b.window) { setState(b, 'back'); onPeakMissed(b); }
        break;
      }
      case 'back': {
        a = 1 - easeInOut(clamp(b.t / 0.16, 0, 1));
        if (b.t >= 0.16) { setState(b, 'innocent'); SFX.whistle(); }
        break;
      }
      case 'innocent': {
        // しらんぷり
        P.lookX = -1; P.lookY = -0.8; P.beak = 0.22; P.hRot = -0.12 + Math.sin(b.t * 6) * 0.05;
        if (Math.floor(b.t / 0.32) !== Math.floor((b.t - dt) / 0.32)) noteFx(b);
        if (b.t >= 1.0) startLeave(b);
        break;
      }
      case 'caught': {
        if (b.t < 0.55) a = 1;
        else if (b.t < 0.85) a = 1 - easeInOut((b.t - 0.55) / 0.3);
        if (b.t >= 0.55) {
          if (!b.kya) { b.kya = 1; SFX.kya(); }
          const k = clamp((b.t - 0.55) / 0.2, 0, 1);
          P.blush = k; P.sweat = k;
          P.eyes = 'squeeze';
        }
        if (b.t >= 0.85) {
          P.wN = 2.9; P.wFront = 1; P.wSpread = 0.4; P.hRot = 0.15; P.dx = Math.sin(b.t * 40) * 1.5;
        }
        if (b.t >= 1.75) startLeave(b, true);
        break;
      }
      case 'shy': {
        if (b.t < 0.22) { P.eyes = 'wide'; P.dy = -14 * Math.sin(PI * b.t / 0.22); }
        else { P.bsy = 1.05; P.bsx = 0.97; P.wN = -0.15; P.wF = -0.15; P.tail = -0.1; P.hRot = -0.04; }
        if (b.t >= 1.15) {
          if (b.shy >= 3) startLeave(b);
          else { setState(b, 'idle'); b.idleDur = rand(1.3, 2.4); b.act = null; b.actGap = 0.5; }
        }
        break;
      }
      case 'leave': {
        const u = clamp(b.t / b.fly.dur, 0, 1);
        const e = u * u * (1.6 - 0.6 * u);
        [b.x, b.y] = bez(b.fly, e);
        flyPose(P, b, 1 - u);
        if (b.caughtLeave) { P.blush = 1; }
        if (u >= 1) b.gone = true;
        break;
      }
    }
    if (a > 0.001) {
      const tgt = Object.assign({}, b.poseP);
      const frozen = b.state === 'caught' && b.t < 0.55;
      Bird.POSES[b.pose].anim(tgt, frozen ? b.freezeAge : b.age, sp);
      const base = Object.assign({}, P);
      const out = Bird.lerpP(base, tgt, Math.min(a, 1.15));
      // caught の かお は うわがき
      if (b.state === 'caught' && b.t >= 0.55) { out.blush = P.blush; out.sweat = P.sweat; if (a < 0.5) out.eyes = 'squeeze'; }
      b.P = out;
    } else b.P = P;
  }

  function flyPose(P, b, landing) {
    const ph = b.age * 24;
    P.wN = 1.0 + 1.5 * Math.sin(ph); P.wF = 0.9 + 1.5 * Math.sin(ph + 0.4); P.wSpread = 0.7;
    const tuck = b.state === 'arrive' ? clamp((1 - landing) * 5, 0, 0.85) : 0.85;
    P.nT = tuck; P.fT = tuck;
    P.rot = -0.12; P.tail = 0.25; P.bsy = 0.96;
    if (b.state === 'arrive' && landing > 0.85) { P.wN = 1.6 + 0.6 * Math.sin(ph * 1.4); P.wF = P.wN - 0.2; P.rot = -0.2; }
  }

  function idleLayer(P, b, dt) {
    // いき
    P.bsy = 1 + Math.sin(b.age * 3) * 0.015; P.bsx = 1 - Math.sin(b.age * 3) * 0.01;
    // まばたき
    b.blink -= dt;
    if (b.blink < 0) { if (b.blink > -0.13) P.eyes = 'shy'; else b.blink = rand(1.8, 4.5); }
    // こうどう
    if (!b.act) {
      b.actGap -= dt;
      if (b.actGap <= 0) {
        const list = [['look', 2], ['turn', 1.4], ['hop', 0.9], ['chirp', 1.4], ['preen', 0.8], ['wag', 1]];
        if (b.perch.type !== 'water') list.push(['peck', 1.6]);
        b.act = { type: pickW(list), t: 0 };
        b.act.dur = { look: 0.9, turn: 0.32, hop: 0.36, chirp: 0.5, preen: 0.85, wag: 0.5, peck: 0.62 }[b.act.type];
        if (b.act.type === 'chirp') { SFX.chirp(b.sp.chirp); noteFx(b); }
      }
    }
    if (b.act) {
      const A = b.act; A.t += dt;
      const u = clamp(A.t / A.dur, 0, 1), s = Math.sin(PI * u);
      switch (A.type) {
        case 'look': P.hRot = -0.32 * s; P.lookY = -0.7 * s; P.lookX = 0.4 * s; break;
        case 'turn': P.sqx *= 1 - 0.28 * s; if (u >= 0.5 && !A.flipped) { A.flipped = 1; b.facing *= -1; } break;
        case 'hop': P.dy = -16 * s; P.nT = 0.25 * s; P.fT = 0.25 * s; break;
        case 'chirp': P.beak = 0.45 * Math.abs(Math.sin(u * PI * 2)); P.hRot = -0.12 * s; break;
        case 'preen': P.hRot = 0.95 * s; P.hDX = -14 * s; P.hDY = 8 * s; P.eyes = s > 0.5 ? 'closed' : P.eyes; P.wN = 0.25 * s; break;
        case 'wag': P.tail = 0.35 * Math.sin(u * PI * 6); break;
        case 'peck': { const d = Math.max(0, Math.sin(u * PI * 4)); P.hRot = 0.6 * d; P.hDY = 12 * d; P.hDX = 6 * d; break; }
      }
      if (u >= 1) { b.act = null; b.actGap = rand(0.5, 1.6); }
    }
  }

  function birdCenter(b) {
    const y = b.y + (Bird.bodyCY(b.sp) - 10) * b.S;
    return [b.x, y];
  }

  function noteFx(b) {
    const hx = b.x + b.facing * (b.sp.headX + 26) * b.S, hy = b.y + (Bird.bodyCY(b.sp) + b.sp.headY - 10) * b.S;
    fx.push({ type: 'note', x: hx, y: hy, vx: b.facing * rand(20, 40), vy: -45, life: 1.0, age: 0, col: ['#ff6f9c', '#5aa8f0', '#ffb31a'][Math.floor(Math.random() * 3)] });
  }

  /* ================= シャッター ================= */
  function shoot(vx, vy) {
    if (time - lastShot < 0.38) return;
    lastShot = time; lastInput = time; peaksNoTap = 0;
    SFX.shutter();
    flash();
    const onScreen = birds.filter((b) => !b.gone && b.x > -40 && b.x < VW + 40 && b.y > -20);
    for (const b of onScreen) b.taps++;
    const peakers = onScreen.filter((b) => b.state === 'peak' || (b.state === 'back' && b.t < GRACE));
    const near = (list) => list.reduce((best, b) => {
      const c = birdCenter(b); const d = Math.hypot(c[0] - vx, c[1] - vy);
      return !best || d < best.d ? { b, d } : best;
    }, null);
    if (peakers.length) {
      const b = near(peakers).b;
      setState(b, 'caught');
      b.freezeAge = b.age; b.kya = 0; b.caughtLeave = true;
      updateBird(b, 0);
      renderWorld(0, true);
      const photo = crop(b);
      skill = clamp(skill + 0.1, 0, 1);
      sessionCatches++;
      hintMode = false;
      const isNew = Album.add(photo.toDataURL('image/jpeg', 0.84), b.pose, b.key);
      blockTellUntil = time + (isNew ? 3.4 : 2.7);
      successPolaroid(photo, b, isNew);
      SFX.sparkle();
      if (isNew) SFX.fanfare();
      if (isNew && allCaught()) setTimeout(celebrate, 1300);
      for (let i = 0; i < 10; i++) {
        const c = birdCenter(b);
        fx.push({ type: 'star', x: c[0], y: c[1], vx: rand(-260, 260), vy: rand(-320, -60), rot: rand(0, 6), vr: rand(-8, 8), life: rand(0.7, 1.1), age: 0, size: rand(9, 16), col: ['#ffd23f', '#ff8fb3', '#ffffff', '#8fd3ff'][i % 4] });
      }
    } else {
      const pick = near(onScreen.filter((b) => b.state !== 'caught'));
      if (!pick) { setTimeout(() => SFX.wind(), 80); return; }
      const b = pick.b;
      renderWorld(0, true);
      const photo = crop(b);
      mehPolaroid(photo, b);
      setTimeout(() => SFX.meh(), 160);
      // フラッシュに きづいて すました かおに なる（へんなことは しない）
      let startled = false;
      for (const o of onScreen) {
        if (o.state === 'idle' || o.state === 'tell') {
          o.shy++; setState(o, 'shy'); o.act = null; startled = true;
        }
      }
      if (startled) setTimeout(() => SFX.startle(), 60);
    }
    setTimeout(() => SFX.wind(), 120);
  }

  function allCaught() { const c = Album.caught(); return Bird.POSE_KEYS.every((k) => c[k]); }
  function celebrate() {
    SFX.fanfare(); setTimeout(() => SFX.sparkle(), 700);
    $('strip').classList.add('complete');
    const cols = ['#ff8fb3', '#ffd23f', '#8fd3ff', '#b98cff', '#9be27a', '#ffffff'];
    for (let i = 0; i < 90; i++) {
      fx.push({ type: 'confetti', x: Math.random() * VW, y: -20 - Math.random() * 300, vy: rand(110, 200), rot: rand(0, 6), vr: rand(-5, 5), life: 5, age: 0, col: cols[i % cols.length], w: rand(8, 14) });
    }
  }

  function crop(b) {
    let bb = b.bb;
    if (!bb || !(bb.x1 > bb.x0)) {
      const box = birdBox(b.sp, b.S, b.x, b.y);
      bb = { x0: box.x0 * K, x1: box.x1 * K, y0: box.y0 * K, y1: box.y1 * K };
    }
    let cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2;
    let w = (bb.x1 - bb.x0) * 1.5, h = (bb.y1 - bb.y0) * 1.38;
    if (w / h < 4 / 3) w = h * 4 / 3; else h = w * 3 / 4;
    const minW = 380 * K;
    if (w < minW) { w = minW; h = w * 3 / 4; }
    if (w > PW) { w = PW; h = w * 3 / 4; }
    if (h > PH) { h = PH; w = h * 4 / 3; }
    let sx = clamp(cx - w / 2, 0, PW - w), sy = clamp(cy - h / 2, 0, PH - h);
    const out = document.createElement('canvas'); out.width = 480; out.height = 360;
    const o = out.getContext('2d');
    o.drawImage(cvs, sx, sy, w, h, 0, 0, 480, 360);
    out._rect = { x: sx / DPR, y: sy / DPR, w: w / DPR, h: h / DPR };
    return out;
  }

  /* ================= しゃしん（ポラロイド） ================= */
  function flash() {
    const f = $('flash');
    f.style.transition = 'none'; f.style.opacity = '0.92';
    void f.offsetWidth;
    f.style.transition = 'opacity 0.32s ease-out'; f.style.opacity = '0';
  }
  function finder(r) {
    const el = document.createElement('div'); el.className = 'finder';
    el.innerHTML = '<i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i>';
    el.style.left = r.x + 'px'; el.style.top = r.y + 'px'; el.style.width = r.w + 'px'; el.style.height = r.h + 'px';
    el.animate([{ transform: 'scale(1.25)', opacity: 1 }, { transform: 'scale(1)', opacity: 1, offset: 0.5 }, { transform: 'scale(1)', opacity: 0 }], { duration: 520, easing: 'ease-out' });
    $('photos').appendChild(el);
    setTimeout(() => el.remove(), 540);
  }

  function makePolaroidEl(photo, ok) {
    const el = document.createElement('div');
    el.className = 'polaroid' + (ok ? ' ok dev' : ' meh');
    photo.className = 'photo';
    el.appendChild(photo);
    if (ok) {
      const tp = document.createElement('div'); tp.className = 'tape'; el.appendChild(tp);
      const st = document.createElement('div'); st.className = 'sticker';
      const c = document.createElement('canvas'); c.width = 128; c.height = 128; st.appendChild(c);
      el.appendChild(st);
      el._sticker = c;
    }
    $('photos').appendChild(el);
    return el;
  }

  function placePola(p) {
    if (!p.padded) { p.padded = 1; p.el.style.padding = (p.w * 0.022) + 'px ' + (p.w * 0.022) + 'px ' + (p.w * 0.15) + 'px'; }
    p.el.style.width = p.w + 'px';
    p.el.style.transform = 'translate(' + (p.x - p.w / 2) + 'px,' + (p.y - p.h / 2) + 'px) rotate(' + p.rot + 'deg) scale(' + p.s + ')';
    p.el.style.opacity = p.op;
  }

  function successPolaroid(photo, b, isNew) {
    const r = photo._rect;
    finder(r);
    const cssW = innerWidth, cssH = innerHeight;
    const w = Math.min(cssH * 0.44 * 4 / 3, cssW * 0.4) / 0.956;
    const h = w * 0.956 * 0.75 + w * 0.022 + w * 0.15;
    const el = makePolaroidEl(photo, true);
    Album.paintIcon(el._sticker, b.pose, b.key, false);
    const p = {
      el, ok: true, isNew, w, h,
      x: r.x + r.w / 2, y: r.y + r.h / 2, rot: 0, s: r.w / (w * 0.956), op: 1,
      from: null, to: { x: cssW * 0.5, y: cssH * 0.47, rot: -4, s: 1 },
      phase: 'pop', t: 0, pose: b.pose
    };
    p.from = { x: p.x, y: p.y, rot: p.rot, s: p.s };
    placePola(p);
    polas.push(p);
    // ドラッグ で アルバムへ
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      if (p.phase === 'file' || p.phase === 'done') return;
      lastInput = time;
      p.drag = { id: e.pointerId, ox: p.x - e.clientX, oy: p.y - e.clientY, sx: e.clientX, sy: e.clientY, moved: 0 };
      p.phase = 'drag';
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* なし */ }
      SFX.tap();
    });
    el.addEventListener('pointermove', (e) => {
      if (!p.drag || e.pointerId !== p.drag.id) return;
      p.x = e.clientX + p.drag.ox; p.y = e.clientY + p.drag.oy;
      p.drag.moved = Math.max(p.drag.moved, Math.hypot(e.clientX - p.drag.sx, e.clientY - p.drag.sy));
    });
    const up = (e) => { if (!p.drag || e.pointerId !== p.drag.id) return; p.drag = null; fileIt(p); };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    setTimeout(() => { el.classList.remove('dev'); }, 60);
    setTimeout(() => { el.classList.add('stick'); sparkles(p, isNew ? 14 : 8); if (isNew) Album.refreshStrip(b.pose); }, 520);
  }

  function mehPolaroid(photo, b) {
    const r = photo._rect;
    finder(r);
    const cssH = innerHeight;
    const w = cssH * 0.23 * 4 / 3 / 0.956;
    const h = w * 0.956 * 0.75 + w * 0.022 + w * 0.15;
    const el = makePolaroidEl(photo, false);
    const c = birdCenter(b);
    const bx = v2css(c[0]), by = v2css(c[1]);
    const side = bx < innerWidth * 0.5 ? 1 : -1;
    const tx = clamp(bx + side * (w * 0.5 + v2css(110 * b.S)), w * 0.6, innerWidth - w * 0.6);
    const ty = clamp(by - cssH * 0.04, h * 0.6 + cssH * 0.1, cssH - h * 0.6);
    const p = {
      el, ok: false, w, h, x: r.x + r.w / 2, y: r.y + r.h / 2, rot: 0, s: r.w / (w * 0.956), op: 1,
      to: { x: tx, y: ty, rot: rand(-10, 10), s: 1 }, phase: 'pop', t: 0
    };
    p.from = { x: p.x, y: p.y, rot: 0, s: p.s };
    placePola(p);
    polas.push(p);
  }

  function fileIt(p) {
    if (p.phase === 'file' || p.phase === 'done') return;
    const br = $('albumBtn').getBoundingClientRect();
    p.phase = 'file'; p.t = 0;
    p.from = { x: p.x, y: p.y, rot: p.rot, s: p.s };
    p.to = { x: br.left + br.width / 2, y: br.top + br.height / 2, rot: 18, s: 0.16 };
    p.el.style.pointerEvents = 'none';
  }

  function sparkles(p, n) {
    const holder = $('photos');
    for (let i = 0; i < n; i++) {
      const s = document.createElement('div'); s.className = 'sparkle';
      const a = (i / n) * PI * 2 + rand(-0.2, 0.2), d = p.w * rand(0.45, 0.75);
      s.style.left = p.x + 'px'; s.style.top = p.y + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d * 0.8 + 'px');
      const col = ['#ffd23f', '#ff8fb3', '#8fd3ff', '#b98cff'][i % 4];
      s.innerHTML = '<svg viewBox="-10 -10 20 20"><path d="M0-9 L2.2-2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2-2.2Z" fill="' + col + '" stroke="#fff" stroke-width="1"/></svg>';
      s.style.animationDelay = (i % 3) * 0.06 + 's';
      holder.appendChild(s);
      setTimeout(() => s.remove(), 1200);
    }
  }

  function updatePolas(dt) {
    for (let i = polas.length - 1; i >= 0; i--) {
      const p = polas[i];
      p.t += dt;
      if (p.phase === 'pop') {
        const u = clamp(p.t / (p.ok ? 0.42 : 0.3), 0, 1), e = easeOutBack(u);
        p.x = p.from.x + (p.to.x - p.from.x) * e; p.y = p.from.y + (p.to.y - p.from.y) * e;
        p.rot = p.from.rot + (p.to.rot - p.from.rot) * e; p.s = p.from.s + (p.to.s - p.from.s) * e;
        if (u >= 1) { p.phase = 'show'; p.t = 0; }
      } else if (p.phase === 'show') {
        if (p.ok) {
          p.rot = -4 + Math.sin(p.t * 3) * 1.2; p.s = 1 + Math.sin(p.t * 4) * 0.012;
          if (p.t > (p.isNew ? 2.3 : 1.7)) fileIt(p);
        } else if (p.t > 0.7) { p.phase = 'fall'; p.t = 0; p.from = { x: p.x, y: p.y, rot: p.rot }; }
      } else if (p.phase === 'drag') {
        p.s += (0.82 - p.s) * Math.min(1, dt * 12); p.rot += (6 - p.rot) * Math.min(1, dt * 10);
      } else if (p.phase === 'file') {
        const u = clamp(p.t / 0.45, 0, 1), e = u * u;
        p.x = p.from.x + (p.to.x - p.from.x) * e; p.y = p.from.y + (p.to.y - p.from.y) * e - Math.sin(PI * u) * 60;
        p.rot = p.from.rot + (p.to.rot - p.from.rot) * e; p.s = p.from.s + (p.to.s - p.from.s) * e;
        if (u >= 1) { p.phase = 'done'; SFX.pop(); Album.refreshButton(true); }
      } else if (p.phase === 'fall') {
        const u = clamp(p.t / 0.75, 0, 1);
        p.y = p.from.y + u * u * 340; p.rot = p.from.rot + u * 40; p.op = 1 - u; p.s = 1 - u * 0.2;
        if (u >= 1) p.phase = 'done';
      }
      if (p.phase === 'done') { p.el.remove(); polas.splice(i, 1); continue; }
      placePola(p);
    }
  }
  function flushPolas() { for (const p of polas) { if (p.ok && p.phase !== 'done') { p.phase = 'done'; Album.refreshButton(false); } } updatePolas(0); }

  /* ================= ヒント の ゆび ================= */
  let handPress = -1;
  function updateHand() {
    const h = $('hand');
    const tgt = birds.find((b) => b.state === 'tell' || b.state === 'peak');
    const idle = time - lastInput > 14;
    const show = started && !paused && tgt && (hintMode || idle);
    h.classList.toggle('on', !!show);
    if (!show) { handPress = -1; return; }
    const c = birdCenter(tgt);
    const edge = tgt.sp.bodyRx * tgt.S * 0.95;
    let x = v2css(c[0] + edge), y = v2css(c[1] + tgt.sp.bodyRy * tgt.S * 0.55);
    let sc = 1, bob = 0;
    if (tgt.state === 'tell') bob = Math.sin(time * 9) * 6 - 18;
    else {
      const ph = (tgt.t % 0.42) / 0.42;
      sc = ph < 0.25 ? 0.86 : 1;
      const k = Math.floor(tgt.t / 0.42);
      if (k !== handPress) { handPress = k; const r = h.querySelector('.ring'); r.classList.remove('go'); void r.offsetWidth; r.classList.add('go'); }
    }
    const hw = h.offsetWidth;
    h.style.transform = 'translate(' + (x - hw * 0.29) + 'px,' + (y - hw * 0.05 + bob) + 'px) rotate(-28deg) scale(' + sc + ')';
  }

  /* ================= えがく ================= */
  function renderWorld(dt, forPhoto) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(scene.sky, 0, 0);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    Scene.drawClouds(ctx, scene.clouds, VW, dt);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(scene.land, 0, 0);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    drawAmbient(dt);
    const order = birds.slice().sort((a, b) => a.y - b.y);
    for (const b of order) {
      if (b.state !== 'arrive' && b.state !== 'leave' && b.perch.type !== 'water') {
        ctx.fillStyle = 'rgba(40,60,30,0.16)';
        ctx.beginPath(); ctx.ellipse(b.x, b.perch.y + 2, 34 * b.S, 6 * b.S, 0, 0, PI * 2); ctx.fill();
      }
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(b.facing * b.S, b.S);
      b.bb = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
      Bird.draw(ctx, b.sp, b.P, b.age, b.bb);
      ctx.restore();
    }
    // いけの みず（あしもとを かくす）
    const pd = scene.L.pond;
    if (birds.some((b) => b.perch.type === 'water')) {
      ctx.save();
      ctx.beginPath(); ctx.rect(pd.cx - pd.rx - 30, pd.surf, pd.rx * 2 + 60, VH - pd.surf); ctx.clip();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(scene.land, 0, 0);
      ctx.restore();
      ctx.setTransform(K, 0, 0, K, 0, 0);
      for (const b of birds) {
        if (b.perch.type !== 'water' || b.state === 'arrive' || b.state === 'leave') continue;
        const w = b.sp.bodyRx * b.S * 1.05;
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.5;
        const k = Math.sin(time * 3 + b.id) * 4;
        ctx.beginPath(); ctx.ellipse(b.x, pd.surf + 1, w + k, 7, 0, 0, PI * 2); ctx.stroke();
      }
    }
    drawFx(dt, forPhoto);
  }

  function drawAmbient(dt) {
    for (const a of ambient) {
      a.t += dt;
      a.x += a.vx * dt; a.y = a.by + Math.sin(a.t * 1.7) * 30;
      if (a.x > VW + 40) a.x = -40; if (a.x < -40) a.x = VW + 40;
      Bird.drawButterfly(ctx, a.x, a.y, a.t, 0.75, a.c1, a.c2);
    }
  }

  function drawFx(dt, forPhoto) {
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      if (forPhoto && f.type === 'burst') continue;
      f.age += dt;
      const u = f.age / f.life;
      if (u >= 1) { fx.splice(i, 1); continue; }
      ctx.save();
      if (f.type === 'note') {
        f.x += f.vx * dt; f.y += f.vy * dt;
        ctx.globalAlpha = 1 - u; ctx.translate(f.x + Math.sin(f.age * 8) * 4, f.y);
        ctx.fillStyle = f.col; ctx.strokeStyle = f.col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 0, 7, 5.5, -0.4, 0, PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(6, -2); ctx.lineTo(6, -24); ctx.quadraticCurveTo(14, -18, 15, -10); ctx.stroke();
      } else if (f.type === 'star') {
        f.vy += 600 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt;
        ctx.globalAlpha = 1 - u * u; ctx.translate(f.x, f.y); ctx.rotate(f.rot);
        star(ctx, f.size, f.col);
      } else if (f.type === 'burst') {
        ctx.translate(f.x, f.y);
        ctx.lineCap = 'round';
        const al = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4;
        for (let k = 0; k < 10; k++) {
          const a = k * PI / 5 + 0.3;
          const r0 = f.r * (0.92 + u * 0.4), r1 = r0 + 22 + (k % 2) * 12;
          for (const [col, lw] of [['rgba(255,255,255,' + al + ')', 11], ['rgba(255,200,40,' + al + ')', 6]]) {
            ctx.strokeStyle = col; ctx.lineWidth = lw;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
          }
        }
      } else if (f.type === 'confetti') {
        f.y += f.vy * dt; f.x += Math.sin(f.age * 3 + f.rot) * 40 * dt; f.rot += f.vr * dt;
        ctx.globalAlpha = u > 0.8 ? (1 - u) / 0.2 : 1;
        ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.scale(1, Math.cos(f.age * 6));
        ctx.fillStyle = f.col; ctx.fillRect(-f.w / 2, -f.w * 0.3, f.w, f.w * 0.6);
      } else if (f.type === 'puff') {
        ctx.globalAlpha = (1 - u) * 0.7; ctx.fillStyle = '#fff';
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(f.x + s * (16 + u * 30), f.y - 4 - u * 8, 10 * (1 - u * 0.5), 7 * (1 - u * 0.5), 0, 0, PI * 2); ctx.fill(); }
      } else if (f.type === 'ring') {
        ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, f.w * (1 + u), 8 * (1 + u), 0, 0, PI * 2); ctx.stroke();
      } else if (f.type === 'feather') {
        f.x += f.vx * dt + Math.sin(f.age * 3) * 40 * dt; f.y += f.vy * dt; f.rot = Math.sin(f.age * 3) * 0.8;
        ctx.globalAlpha = 1 - u; ctx.translate(f.x, f.y); ctx.rotate(f.rot);
        ctx.fillStyle = f.col; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(0, 0, 5, 14, 0, 0, PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 18); ctx.stroke();
      }
      ctx.restore();
    }
  }
  function star(c, r, col) {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, rr = i % 2 ? r * 0.45 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.stroke();
  }

  /* ================= ループ ================= */
  function update(dt) {
    for (const b of birds) updateBird(b, dt);
    for (let i = birds.length - 1; i >= 0; i--) if (birds[i].gone) birds.splice(i, 1);
    if (!started) return;
    const maxBirds = hintMode || sessionCatches < 2 ? 1 : 2;
    const alive = birds.filter((b) => b.state !== 'leave').length;
    if (alive < maxBirds) {
      arrivalT -= dt;
      if (arrivalT <= 0) {
        if (spawn(false)) arrivalT = alive === 0 ? rand(3.5, 6) : rand(4, 7);
        else arrivalT = 1;
      }
    }
    if (alive === 0 && arrivalT > 1.6) arrivalT = rand(0.7, 1.5);
  }

  function loop(ts) {
    const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
    lastTs = ts;
    if (!paused) { time += dt; update(dt); }
    renderWorld(paused ? 0 : dt);
    updatePolas(paused ? 0 : dt);
    updateHand();
    requestAnimationFrame(loop);
  }

  /* ================= にゅうりょく ================= */
  function begin() {
    if (started) return;
    SFX.init();
    started = true;
    lastInput = time;
    $('start').classList.add('gone');
    hintMode = Album.count() === 0;
    for (const b of birds) { b.idleDur = Math.max(b.t + 1.2, 1.6); }
    arrivalT = 2.5;
    try {
      const de = document.documentElement;
      const rf = de.requestFullscreen || de.webkitRequestFullscreen;
      if (rf && !document.fullscreenElement) { const r = rf.call(de); if (r && r.catch) r.catch(() => {}); }
    } catch (e) { /* なし */ }
  }

  function setupInput() {
    $('startBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); begin(); SFX.shutter(); });
    $('start').addEventListener('pointerdown', (e) => { e.preventDefault(); begin(); });
    cvs.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!started) { begin(); return; }
      if (paused) return;
      shoot(e.clientX * DPR / K, e.clientY * DPR / K);
    });
    $('albumBtn').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!started) begin();
      flushPolas();
      paused = true;
      Album.open();
    });
    const unlock = () => { if (started) SFX.init(); };
    document.addEventListener('touchend', unlock, { passive: true });
    document.addEventListener('click', unlock);
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault());
    document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
    window.addEventListener('resize', () => { resize(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) lastTs = 0; });
  }

  /* ================= はじまり ================= */
  function init() {
    resize();
    Album.init({ onClose: () => { paused = false; lastInput = time; lastTs = 0; } });
    for (let i = 0; i < 2; i++) ambient.push({ x: Math.random() * VW, by: 600 + i * 90, vx: (i ? -1 : 1) * rand(30, 50), t: rand(0, 5), c1: i ? '#ffe066' : '#ff9fd0', c2: i ? '#ffb14a' : '#b98cff' });
    const b = spawn(true);
    if (b) b.idleDur = 999;
    if (allCaught()) $('strip').classList.add('complete');
    setupInput();
    requestAnimationFrame(loop);
    // テスト用
    window.__game = { birds, get time() { return time; }, get skill() { return skill; }, set skill(v) { skill = v; }, get hint() { return hintMode; }, shoot, begin, spawn, polas, get paused() { return paused; } };
  }
  init();
})();
