/* 押し合い磁石カー — 物理（DOM なし。Node でも動く）
 *
 * 車は「カプセル」（軸の線分＋半径）として扱う。
 * ・磁石：2台のカプセルの最近点どうしが反発（距離の2乗に反比例、射程外でなめらかに0）
 * ・タイヤ：前後には転がりやすく、横にはすべりにくい（異方性の摩擦）
 * ・押し合いの連鎖：誰が誰を押したかを記録し、押しが一周して戻ってきたら "loop" を通知
 */
(function (root) {
  'use strict';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function toward0(v, d) { if (v > d) return v - d; if (v < -d) return v + d; return 0; }
  function wrap(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }

  // 寸法は「基準単位 U」（ミニカー1台の長さ）に対する比
  const TYPES = {
    mini:      { L: 1.00, W: 0.50, mass: 1.00, mag: 1.00 },
    taxi:      { L: 1.04, W: 0.50, mass: 1.05, mag: 1.00 },
    police:    { L: 1.08, W: 0.51, mass: 1.10, mag: 1.05 },
    ambulance: { L: 1.18, W: 0.56, mass: 1.35, mag: 1.15 },
    bubble:    { L: 0.72, W: 0.54, mass: 0.60, mag: 0.85 },
    windup:    { L: 0.98, W: 0.55, mass: 1.00, mag: 1.00, windup: true },
    bus:       { L: 2.05, W: 0.62, mass: 3.00, mag: 1.60 },
    fire:      { L: 1.95, W: 0.58, mass: 2.80, mag: 1.50 },
    dump:      { L: 1.45, W: 0.60, mass: 2.20, mag: 1.35 },
    mixer:     { L: 1.55, W: 0.60, mass: 2.40, mag: 1.40 },
  };

  // 2本の線分の最近点（Real-Time Collision Detection 5.1.9）
  function segSeg(p1x, p1y, q1x, q1y, p2x, p2y, q2x, q2y, o) {
    const d1x = q1x - p1x, d1y = q1y - p1y, d2x = q2x - p2x, d2y = q2y - p2y;
    const rx = p1x - p2x, ry = p1y - p2y;
    const a = d1x * d1x + d1y * d1y, e = d2x * d2x + d2y * d2y, f = d2x * rx + d2y * ry;
    let s, t;
    const EPS = 1e-9;
    if (a <= EPS && e <= EPS) { s = 0; t = 0; }
    else if (a <= EPS) { s = 0; t = clamp(f / e, 0, 1); }
    else {
      const c = d1x * rx + d1y * ry;
      if (e <= EPS) { t = 0; s = clamp(-c / a, 0, 1); }
      else {
        const b = d1x * d2x + d1y * d2y;
        const den = a * e - b * b;
        s = den > EPS ? clamp((b * f - c * e) / den, 0, 1) : 0;
        t = (b * s + f) / e;
        if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); }
        else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); }
      }
    }
    o.ax = p1x + d1x * s; o.ay = p1y + d1y * s;
    o.bx = p2x + d2x * t; o.by = p2y + d2y * t;
  }

  let NEXT_ID = 1;

  class Car {
    constructor(world, type, x, y, a, opt) {
      const T = TYPES[type];
      if (!T) throw new Error('unknown car type ' + type);
      this.id = NEXT_ID++;
      this.type = type; this.T = T; this.opt = opt || {};
      this.x = x; this.y = y; this.a = a || 0;
      this.vx = 0; this.vy = 0; this.w = 0;
      this.z = 0; this.vz = 0;
      this.fx = 0; this.fy = 0; this.tq = 0;
      this.kin = false;      // 位置を外から決める（指でつかんでいる／大きな輪）
      this.hold = null;      // {tx, ty} 指の目標位置
      this.ring = null;      // 輪に加わっているとき director が使う
      this.chain = null;     // {id, path:[carId...], t}
      this.odo = 0;          // タイヤの回転表示用の走行距離
      this.lax = 0; this.lay = 0; this.pvx = 0; this.pvy = 0; // 車体の傾き（加速度の平滑値）
      this.drive = 0;
      this.glow = 0;         // 押されたときの光（描画用）
      this.glowHue = 0;
      this.wind = T.windup ? { state: 'idle', timer: 5 + Math.random() * 5, key: 0, keyV: 0, steer: 1 } : null;
      this.resize(world.U);
    }
    resize(U) {
      const T = this.T;
      this.L = T.L * U; this.W = T.W * U; this.r = this.W / 2;
      this.half = Math.max(0, (this.L - this.W) / 2);
      this.m = T.mass;
      this.I = this.m * (this.L * this.L + this.W * this.W) / 12;
    }
    get invM() { return this.kin ? 0 : this.hold ? 0.2 / this.m : 1 / this.m; }
    get invI() { return (this.kin || this.hold) ? 0 : 1 / this.I; }
    get driven() { return this.kin || !!this.hold; }
    speed() { return Math.hypot(this.vx, this.vy); }
  }

  class World {
    constructor(w, h, U) {
      this.cars = [];
      this.obstacles = [];
      this.rug = null;
      this.time = 0;
      this.pairs = new Map();
      this.chainSeq = 0;
      this.ls = {};
      this._o = { ax: 0, ay: 0, bx: 0, by: 0 };
      this.fr = { cRoll: 12, kRoll: 0.15, cLat: 60, kLat: 1.5, kAlign: 12 };
      this.mg = { K: 2.3e6, K3: 1.2e8, R: 1.45 };
      this.setSize(w, h, U);
    }
    setSize(w, h, U, room) {
      const oldW = this.w, oldH = this.h;
      this.w = w; this.h = h; this.U = U;
      this.room = room || { x0: 0, y0: 0, x1: w, y1: h };
      if (oldW && oldH) {
        const sx = w / oldW, sy = h / oldH;
        for (const c of this.cars) { c.x *= sx; c.y *= sy; if (c.hold) { c.hold.tx *= sx; c.hold.ty *= sy; c.hold.ptx *= sx; c.hold.pty *= sy; } }
      }
      for (const c of this.cars) c.resize(U);
    }
    on(ev, fn) { (this.ls[ev] || (this.ls[ev] = [])).push(fn); }
    emit(ev, ...args) { const l = this.ls[ev]; if (l) for (const fn of l) fn(...args); }

    addCar(type, x, y, a, opt) {
      const c = new Car(this, type, x, y, a, opt);
      this.cars.push(c);
      return c;
    }

    // 指でつかむ：車は指の位置へ強いバネで引かれる（重く感じる）。磁石の反発は少しだけ受ける
    grab(c, x, y) {
      c.hold = { tx: x, ty: y, ptx: x, pty: y, tvx: 0, tvy: 0 };
      c.vz = 0;
    }
    release(c) {
      if (!c.hold) return;
      const s = this.U / 90, h = c.hold;
      let vx = h.tvx, vy = h.tvy;
      const sp = Math.hypot(vx, vy), mx = 1700 * s;
      if (sp > mx) { vx *= mx / sp; vy *= mx / sp; }
      c.vx = vx; c.vy = vy;
      c.hold = null;
    }
    _holdPre(c, dt) {
      const h = c.hold, R = this.room, m = c.L * 0.3;
      const tx = clamp(h.tx, R.x0 + m, R.x1 - m), ty = clamp(h.ty, R.y0 + m, R.y1 - m);
      const k = Math.min(1, 30 * dt);
      h.tvx += ((tx - h.ptx) / dt - h.tvx) * k;
      h.tvy += ((ty - h.pty) / dt - h.tvy) * k;
      h.ptx = tx; h.pty = ty; h.cx = tx; h.cy = ty;
    }
    _holdInt(c, dt) {
      const h = c.hold, s = this.U / 90;
      const KS = 900, DS = 60, HEAVY = 5;
      c.vx += ((KS * (h.cx - c.x) + DS * (h.tvx - c.vx)) + c.fx / (c.m * HEAVY)) * dt;
      c.vy += ((KS * (h.cy - c.y) + DS * (h.tvy - c.vy)) + c.fy / (c.m * HEAVY)) * dt;
      c.x += c.vx * dt; c.y += c.vy * dt;
      const sp = Math.hypot(c.vx, c.vy);
      let dw = 0;
      if (sp > 45 * s) {
        // 動かす向きへ車が向きを合わせる（前向き・後ろ向きの近いほう）
        let da = wrap(Math.atan2(c.vy, c.vx) - c.a);
        if (da > Math.PI / 2) da -= Math.PI; else if (da < -Math.PI / 2) da += Math.PI;
        dw = da * Math.min(1, (2.5 + sp / (90 * s)) * dt);
        c.a += dw;
        c.odo += (c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a)) * dt;
      }
      c.w = dw / dt;
    }

    _windup(c, dt) {
      const W = c.wind, s = this.U / 90;
      W.key += W.keyV * dt;
      c.drive = 0;
      if (c.kin || c.hold || c.ring) { if (W.state !== 'idle') { W.state = 'idle'; W.timer = 6 + Math.random() * 6; } W.keyV *= 0.95; return; }
      if (W.state === 'idle') {
        W.keyV *= Math.pow(0.05, dt);
        W.timer -= dt;
        if (W.timer <= 0 && c.speed() < 60 * s && c.z <= 0) {
          W.state = 'winding'; W.timer = 0.75;
          this.emit('windup', c);
        }
      } else if (W.state === 'winding') {
        W.keyV = -16; W.timer -= dt;
        if (W.timer <= 0) {
          W.state = 'drive'; W.timer = 2.8;
          W.steer = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.45);
          c.chain = { id: ++this.chainSeq, path: [c.id], t: this.time };
          this.emit('drive', c);
        }
      } else if (W.state === 'drive') {
        const p = Math.min(1, W.timer / 1.3);
        c.drive = p;
        const F = 560 * s * p * c.m;
        c.fx += Math.cos(c.a) * F; c.fy += Math.sin(c.a) * F;
        W.keyV = 10 * p;
        if (c.chain) c.chain.t = this.time;
        W.timer -= dt;
        if (W.timer <= 0) { W.state = 'idle'; W.timer = 7 + Math.random() * 9; }
      }
    }

    _endPair(key) { if (this.pairs.size) this.pairs.delete(key); }

    _track(key, A, B, nx, ny, g, f, dt, R, s, o) {
      let p = this.pairs.get(key);
      if (!p) {
        if (g > 0.85 * R) return;
        // n は B→A。A が B へ近づく速さ／B が A へ近づく速さ
        const aA = -(A.vx * nx + A.vy * ny), aB = (B.vx * nx + B.vy * ny);
        let P = null, Q = null, ap = 0;
        const dA = A.driven, dB = B.driven;
        if (dA && !dB) { P = A; Q = B; ap = aA; }
        else if (dB && !dA) { P = B; Q = A; ap = aB; }
        else if (aA >= aB) { P = A; Q = B; ap = aA; }
        else { P = B; Q = A; ap = aB; }
        const need = P && P.driven ? 4 * s : 32 * s;
        if (!P || Q.driven || Q.ring || ap < need) P = null;
        p = { P: P, Q: Q, acc: 0, fired: false, ap: ap };
        this.pairs.set(key, p);
      }
      if (p.P && !p.fired) {
        p.acc += f * dt / p.Q.m;
        if (p.acc > 55 * s) {
          p.fired = true;
          this._push(p.P, p.Q, p.ap, (o.ax + o.bx) / 2, (o.ay + o.by) / 2);
        }
      }
    }

    _push(P, Q, strength, x, y) {
      const t = this.time, s = this.U / 90;
      let ch = P.chain;
      const ok = ch && (t - ch.t < 5) && (P.driven || P.speed() > 28 * s);
      if (!ok) ch = P.chain = { id: ++this.chainSeq, path: [P.id], t: t };
      const idx = ch.path.indexOf(Q.id);
      let loop = null;
      const depth = ch.path.length; // 受け手の段数（0 = 最初に動いた車）
      if (idx >= 0) {
        if (ch.path.length - idx >= 3) loop = ch.path.slice(idx);
      } else {
        const path = ch.path.length < 40 ? ch.path.concat(Q.id) : ch.path.slice(1).concat(Q.id);
        Q.chain = { id: ch.id, path: path, t: t };
      }
      this.emit('push', P, Q, { depth: depth, strength: strength, x: x, y: y, loop: loop, chainId: ch.id });
    }

    step(dt) {
      this.time += dt;
      const U = this.U, s = U / 90;
      const K = this.mg.K * s * s * s, K3 = this.mg.K3 * s * s * s * s, g0 = 0.25 * U, g1 = 0.2 * U, R = this.mg.R * U, R0 = 0.65 * R;
      const cars = this.cars, n = cars.length, o = this._o;

      for (let i = 0; i < n; i++) { const c = cars[i]; c.fx = 0; c.fy = 0; c.tq = 0; }
      for (let i = 0; i < n; i++) { const c = cars[i]; if (c.hold) this._holdPre(c, dt); }
      for (let i = 0; i < n; i++) { const c = cars[i]; if (c.wind) this._windup(c, dt); }

      // ---- 磁石 ----
      for (let i = 0; i < n; i++) {
        const A = cars[i];
        const ca = Math.cos(A.a), sa = Math.sin(A.a);
        for (let j = i + 1; j < n; j++) {
          const B = cars[j];
          const key = A.id < B.id ? A.id * 4096 + B.id : B.id * 4096 + A.id;
          if ((A.kin && B.kin) || A.z > 0.12 * U || B.z > 0.12 * U) { this._endPair(key); continue; }
          const dx = B.x - A.x, dy = B.y - A.y;
          const reach = A.half + B.half + A.r + B.r + R;
          if (dx * dx + dy * dy > reach * reach) { this._endPair(key); continue; }
          const cb = Math.cos(B.a), sb = Math.sin(B.a);
          segSeg(A.x - ca * A.half, A.y - sa * A.half, A.x + ca * A.half, A.y + sa * A.half,
                 B.x - cb * B.half, B.y - sb * B.half, B.x + cb * B.half, B.y + sb * B.half, o);
          let nx = o.ax - o.bx, ny = o.ay - o.by;
          let d = Math.hypot(nx, ny);
          if (d < 1e-6) { nx = A.x - B.x || 1; ny = A.y - B.y; d = Math.hypot(nx, ny); nx /= d; ny /= d; d = 0; }
          else { nx /= d; ny /= d; }
          const g = d - A.r - B.r;
          if (g >= R) { this._endPair(key); continue; }
          const gp = Math.max(g, 0), gg = gp + g0, gh = gp + g1;
          let f = A.T.mag * B.T.mag * (K / (gg * gg) + K3 / (gh * gh * gh));
          if (g > R0) { const u = (g - R0) / (R - R0); f *= 1 - u * u * (3 - 2 * u); }
          const fx = f * nx, fy = f * ny;
          A.fx += fx; A.fy += fy; A.tq += (o.ax - A.x) * fy - (o.ay - A.y) * fx;
          B.fx -= fx; B.fy -= fy; B.tq -= (o.bx - B.x) * fy - (o.by - B.y) * fx;
          this._track(key, A, B, nx, ny, g, f, dt, R, s, o);
        }
      }

      // ---- 積分＋タイヤの摩擦 ----
      const rug = this.rug;
      const cRoll = this.fr.cRoll * s, kRoll = this.fr.kRoll, cLat = this.fr.cLat * s, kLat = this.fr.kLat, cAng = 2.2, kAng = 3.0, kAlign = this.fr.kAlign;
      const G = 2600 * s;
      for (let i = 0; i < n; i++) {
        const c = cars[i];
        if (c.z > 0 || c.vz !== 0) {
          c.vz -= G * dt; c.z += c.vz * dt;
          if (c.z <= 0) {
            c.z = 0;
            if (c.vz < -150 * s) { this.emit('land', c, -c.vz); c.vz = -c.vz * 0.3; }
            else c.vz = 0;
          }
        }
        if (c.kin) continue;
        if (c.hold) { this._holdInt(c, dt); continue; }
        const air = c.z > 0.03 * U;
        c.vx += c.fx / c.m * dt; c.vy += c.fy / c.m * dt; c.w += c.tq / c.I * dt;
        const fxh = Math.cos(c.a), fyh = Math.sin(c.a);
        let vf = c.vx * fxh + c.vy * fyh, vr = -c.vx * fyh + c.vy * fxh;
        if (!air) {
          let mul = 1;
          if (rug) {
            const ex = (c.x - rug.x) / rug.rx, ey = (c.y - rug.y) / rug.ry;
            if (ex * ex + ey * ey < 1) mul = rug.mul;
          }
          const sp = Math.hypot(vf, vr);
          vf = toward0(vf, (cRoll * mul + kRoll * mul * Math.abs(vf)) * dt);
          vr = toward0(vr, (cLat + kLat * Math.abs(vr)) * dt);
          if (sp > 18 * s) {
            const slip = vf >= 0 ? Math.atan2(vr, vf) : Math.atan2(-vr, -vf);
            c.w += kAlign * slip * Math.min(1, sp / (220 * s)) * dt;
          }
          c.w = toward0(c.w, (cAng + kAng * Math.abs(c.w)) * dt);
          if (c.drive > 0) {
            const tw = vf / (2.3 * U) * c.wind.steer;
            c.w += (tw - c.w) * Math.min(1, 9 * dt);
          }
          c.vx = vf * fxh - vr * fyh; c.vy = vf * fyh + vr * fxh;
        }
        c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.w * dt;
        c.odo += vf * dt;
      }

      // ---- 接触（まれ。磁石が強いのでふつうは触れない）----
      for (let i = 0; i < n; i++) {
        const A = cars[i];
        const ca = Math.cos(A.a), sa = Math.sin(A.a);
        for (let j = i + 1; j < n; j++) {
          const B = cars[j];
          if (A.kin && B.kin) continue;
          if (Math.abs(A.z - B.z) > 0.4 * U) continue;
          const dx = B.x - A.x, dy = B.y - A.y;
          const reach = A.half + B.half + A.r + B.r;
          if (dx * dx + dy * dy > reach * reach) continue;
          const cb = Math.cos(B.a), sb = Math.sin(B.a);
          segSeg(A.x - ca * A.half, A.y - sa * A.half, A.x + ca * A.half, A.y + sa * A.half,
                 B.x - cb * B.half, B.y - sb * B.half, B.x + cb * B.half, B.y + sb * B.half, o);
          let nx = o.ax - o.bx, ny = o.ay - o.by;
          let d = Math.hypot(nx, ny);
          const pen = A.r + B.r - d;
          if (pen <= 0) continue;
          if (d < 1e-6) { nx = A.x - B.x || 1; ny = A.y - B.y; d = Math.hypot(nx, ny); }
          nx /= d; ny /= d;
          const px = (o.ax - nx * A.r + o.bx + nx * B.r) / 2, py = (o.ay - ny * A.r + o.by + ny * B.r) / 2;
          const vn = this._resolve(A, B, px, py, nx, ny, pen, 0.55);
          if (vn > 40 * s) this.emit('hit', 'car', vn, px, py, A, B);
        }
      }

      // ---- 壁と障害物 ----
      const Rm = this.room;
      for (let i = 0; i < n; i++) {
        const c = cars[i];
        if (c.kin) continue;
        const ca = Math.cos(c.a), sa = Math.sin(c.a);
        for (let e = -1; e <= 1; e += 2) {
          const ex = c.x + ca * c.half * e, ey = c.y + sa * c.half * e;
          this._wall(c, ex, ey, Rm, s);
        }
        for (const ob of this.obstacles) this._obstacle(c, ob, ca, sa, s);
      }
    }

    _wall(c, ex, ey, Rm, s) {
      const r = c.r;
      let vn = 0;
      if (ex - r < Rm.x0) vn = Math.max(vn, this._resolveStatic(c, Rm.x0, ey, 1, 0, Rm.x0 - (ex - r), 0.45));
      if (ex + r > Rm.x1) vn = Math.max(vn, this._resolveStatic(c, Rm.x1, ey, -1, 0, ex + r - Rm.x1, 0.45));
      if (ey - r < Rm.y0) vn = Math.max(vn, this._resolveStatic(c, ex, Rm.y0, 0, 1, Rm.y0 - (ey - r), 0.45));
      if (ey + r > Rm.y1) vn = Math.max(vn, this._resolveStatic(c, ex, Rm.y1, 0, -1, ey + r - Rm.y1, 0.45));
      if (vn > 40 * s) this.emit('hit', 'wall', vn, ex, ey, c);
    }

    _obstacle(c, ob, ca, sa, s) {
      if (ob.off) return;
      const r = c.r;
      let best = 0;
      if (ob.kind === 'circle') {
        // 線分上で円の中心に一番近い点
        const px = c.x - ca * c.half, py = c.y - sa * c.half;
        const L2 = 4 * c.half * c.half;
        let t = 0.5;
        if (L2 > 1e-9) t = clamp(((ob.x - px) * ca * 2 * c.half + (ob.y - py) * sa * 2 * c.half) / L2, 0, 1);
        const qx = px + ca * 2 * c.half * t, qy = py + sa * 2 * c.half * t;
        let dx = qx - ob.x, dy = qy - ob.y;
        const d = Math.hypot(dx, dy) || 1;
        const pen = ob.r + r - d;
        if (pen > 0) {
          dx /= d; dy /= d;
          best = this._resolveStatic(c, ob.x + dx * ob.r, ob.y + dy * ob.r, dx, dy, pen, ob.e);
        }
      } else {
        // 長方形：線分上の3点（両端と中央）を円として調べる
        for (let k = -1; k <= 1; k++) {
          const qx = c.x + ca * c.half * k, qy = c.y + sa * c.half * k;
          const cx = clamp(qx, ob.x0, ob.x1), cy = clamp(qy, ob.y0, ob.y1);
          let dx = qx - cx, dy = qy - cy;
          let d = Math.hypot(dx, dy), pen, nx, ny;
          if (d < 1e-6) {
            // 中に入っている：一番近い辺へ押し出す
            const l = qx - ob.x0, rr = ob.x1 - qx, t = qy - ob.y0, b = ob.y1 - qy;
            const mn = Math.min(l, rr, t, b);
            if (mn === l) { nx = -1; ny = 0; } else if (mn === rr) { nx = 1; ny = 0; } else if (mn === t) { nx = 0; ny = -1; } else { nx = 0; ny = 1; }
            pen = mn + r;
          } else {
            if (d >= r) continue;
            nx = dx / d; ny = dy / d; pen = r - d;
          }
          const vn = this._resolveStatic(c, qx - nx * r, qy - ny * r, nx, ny, pen, ob.e);
          if (vn > best) best = vn;
        }
      }
      if (best > 40 * s) this.emit('hit', ob.name || 'obstacle', best, c.x, c.y, c, ob);
    }

    _resolve(A, B, px, py, nx, ny, pen, e) {
      const ima = A.invM, imb = B.invM, iia = A.invI, iib = B.invI;
      if (ima + imb === 0) return 0;
      const corr = pen / (ima + imb) * 0.85;
      A.x += nx * corr * ima; A.y += ny * corr * ima;
      B.x -= nx * corr * imb; B.y -= ny * corr * imb;
      const rax = px - A.x, ray = py - A.y, rbx = px - B.x, rby = py - B.y;
      const rvx = (A.vx - A.w * ray) - (B.vx - B.w * rby);
      const rvy = (A.vy + A.w * rax) - (B.vy + B.w * rbx);
      const vn = rvx * nx + rvy * ny;
      if (vn >= 0) return 0;
      const ran = rax * ny - ray * nx, rbn = rbx * ny - rby * nx;
      const den = ima + imb + ran * ran * iia + rbn * rbn * iib;
      const j = -(1 + e) * vn / den;
      A.vx += j * nx * ima; A.vy += j * ny * ima; A.w += ran * j * iia;
      B.vx -= j * nx * imb; B.vy -= j * ny * imb; B.w -= rbn * j * iib;
      return -vn;
    }

    _resolveStatic(c, px, py, nx, ny, pen, e) {
      c.x += nx * pen; c.y += ny * pen;
      const im = c.invM, ii = c.invI;
      if (im === 0) return 0;
      const rx = px - c.x, ry = py - c.y;
      const vpx = c.vx - c.w * ry * (ii ? 1 : 0), vpy = c.vy + c.w * rx * (ii ? 1 : 0);
      const vn = vpx * nx + vpy * ny;
      if (vn >= 0) return 0;
      const rn = rx * ny - ry * nx;
      const den = im + rn * rn * ii;
      const j = -(1 + e) * vn / den;
      c.vx += j * nx * im; c.vy += j * ny * im; c.w += rn * j * ii;
      // 接線方向の軽い摩擦
      const tx = -ny, ty = nx;
      const vt = vpx * tx + vpy * ty;
      const jt = clamp(-vt / den * 0.25, -Math.abs(j) * 0.3, Math.abs(j) * 0.3);
      c.vx += jt * tx * im; c.vy += jt * ty * im; c.w += (rx * ty - ry * tx) * jt * ii;
      return -vn;
    }

    // 加速度（車体の傾き用）の平滑化。描画フレームごとに呼ぶ
    updateLean(dt) {
      if (dt <= 0) return;
      const k = 1 - Math.exp(-10 * dt);
      for (const c of this.cars) {
        const ax = (c.vx - c.pvx) / dt, ay = (c.vy - c.pvy) / dt;
        c.lax += (ax - c.lax) * k; c.lay += (ay - c.lay) * k;
        c.pvx = c.vx; c.pvy = c.vy;
      }
    }
  }

  const api = { World: World, Car: Car, TYPES: TYPES, segSeg: segSeg, wrap: wrap, clamp: clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.X07Physics = api;
})(typeof window !== 'undefined' ? window : this);
