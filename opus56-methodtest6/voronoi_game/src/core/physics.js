// 軽い剛体物理。破片のためだけに作った最小のもの。
//   地面      … 破片の角（最大14点）と地面の高さで当てる。だから面で止まり、角で転がる
//   破片どうし … 球か「向きごとの厚み」で近似する（mode で切り替え。計算を省く実験のため）
//   岩・柱    … 動かない球
// 1歩の流れ：力 → 当たりを集める → 速度をくり返し解く（衝撃をためて切りつめる）→ 動かす → めり込みは位置だけで戻す → 眠らせる
// めり込みの戻しを速度に混ぜないので、重なった破片がはじけ飛ばず、ふるえも残らない
export const MODE = {
  NONE: 0,          // 地面と岩だけ
  SPHERE: 1,        // 破片どうしは球1個
  SPHERE_EARLY: 2,  // 〃 生まれてから early 秒だけ
  SPHERE_BIG: 3,    // 〃 大きい破片（r >= big）どうしだけ
  THICK: 4,         // 中心を結ぶ向きの厚みで当てる（平たい破片がぴったり並ぶ）
  MULTI: 5,         // 球3個で近似
  THICK_EARLY: 6,   // THICK を early 秒だけ
};
const SG = 28, SP = 30; // 当たり1件ぶんの数の個数（地面／破片どうし）

export class World {
  constructor(ground) {
    this.ground = ground;           // { h(x,z), n(x,z,out) }
    this.bodies = [];
    this.statics = [];              // { x,y,z,r, ref }
    this.g = 8.2;                   // 本物の 9.8 より少し軽い。ころころ見せるため
    this.mode = MODE.THICK;
    this.iters = 5;                 // 速度をくり返し解く回数
    this.corners = true;            // false = 地面にも球で当てる（比較用）
    this.early = 0.6; this.big = 0.085; this.fat = 0.95; // 秒／半径／厚みにかける割合
    this.born = 0.8;                // 生まれた直後の当たりの大きさ（0.2秒かけて 1 へ）
    this.calm = 0.03; this.calmK = 5; // 座った破片の揺れをしずめる：速さの2乗の上限と、強さ
    this.vmax = 9; this.wmax = 24;  // 速さの上限（飛び散らせない）
    this.water = null;              // 水面の高さ
    this.onHit = null;              // (body, 速さ, x,y,z)
    this.onStatic = null;           // (body, static, 速さ)
    this.pairs = 0; this.contacts = 0; this.awake = 0;
    this.C = new Float64Array(SG * 512); this.P = new Float64Array(SP * 512); this.pa = []; this.pb = []; this.np = 0;
    this.act = []; this.ord = []; this.ev = [];
  }
  add(o) {
    const b = {
      x: 0, y: 0, z: 0, qx: 0, qy: 0, qz: 0, qw: 1, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0,
      m: 1, r: 0.1, rc: 0.1, hull: null, Ii: [1, 1, 1, 0, 0, 0], e: 0.3, mu: 0.62, roll: o.sphere ? 0.003 : 0.008, drag: o.sphere ? 0.1 : 0.15,
      sleep: 0, asleep: false, age: 0, sphere: false, ax: 0, az: 0, hits: 0, solo: false, ...o,
      c0: 0, cn: 0, px: 0, py: 0, pz: 0, quiet: 0, touch: 0, gnx: 0, gny: 1, gnz: 0, balls: null,
    };
    // 薄いかけらは慣性がゼロに近い向きを持ち、そこで回転が暴れる。下限を足して防ぐ
    const k = 0.4 * b.r * b.r, I = b.I && sane(b.I, b.r) ? [b.I[0] + k * 0.2, b.I[1] + k * 0.2, b.I[2] + k * 0.2, b.I[3], b.I[4], b.I[5]] : [k, k, k, 0, 0, 0];
    b.Ii = inv3(I); b.R = new Float64Array(9); b.W = new Float64Array(6);
    if (!b.rmax) b.rmax = b.hull ? reach(b.hull) : b.r;
    // 球として扱うときの半径。破片は平たいので、体積から出す半径と角までの距離の間をとる
    if (!o.rc) b.rc = b.hull ? Math.min(b.rmax * 0.72, b.r * 1.02) : b.r;
    rot(b);
    this.bodies.push(b);
    return b;
  }
  remove(b) {
    const i = this.bodies.indexOf(b); if (i < 0) return;
    this.bodies[i] = this.bodies[this.bodies.length - 1]; this.bodies.pop();
    // 上に乗っていた物だけ起こす（宙に浮いたまま眠らせない）
    for (const c of this.bodies) if (c.asleep && c.y > b.y - 0.02 && (c.x - b.x) ** 2 + (c.y - b.y) ** 2 + (c.z - b.z) ** 2 < (c.rmax + b.rmax) ** 2) { c.asleep = false; c.sleep = 0; }
  }
  wake(x, y, z, r) { for (const b of this.bodies) if (b.asleep && (b.x - x) ** 2 + (b.y - y) ** 2 + (b.z - z) ** 2 < r * r) { b.asleep = false; b.sleep = 0; } }

  // 1フレーム進める。1/60 秒を2分割。遅いフレームでも分割を増やしすぎない
  tick(dt) { const d = Math.min(dt, 1 / 30), n = Math.max(1, Math.min(4, Math.round(d * 120))); for (let i = 0; i < n; i++) this.step(d / n); }

  step(dt) {
    const B = this.bodies, A = this.act, G = this.ground, n = _n, g = this.g, water = this.water;
    this.pairs = this.contacts = this.np = 0; A.length = 0;
    // --- 力
    for (let i = 0; i < B.length; i++) {
      const b = B[i];
      if (b.asleep) { if (b.ax === 0 && b.az === 0) continue; b.asleep = false; b.sleep = 0; }
      A.push(b);
      b.age += dt; b.hits = 0; b.touch = 0; b.px = b.py = b.pz = 0; if (b.quiet > 0) b.quiet -= dt;
      let k = b.drag;
      if (water !== null && b.y - b.rc < water) { const d = Math.min(1, (water - b.y + b.rc) / (2 * b.rc)); b.vy += g * dt * 0.62 * d; k += 3.4 * d; }
      b.vy -= g * dt; b.vx += b.ax * dt; b.vz += b.az * dt;
      const f = Math.exp(-k * dt), w = Math.exp(-(k * 0.9 + 0.12) * dt);
      b.vx *= f; b.vy *= f; b.vz *= f; b.wx *= w; b.wy *= w; b.wz *= w;
    }
    this.awake = A.length;
    if (!A.length) return;
    // --- 当たりを集める
    let cn = 0;
    for (let i = 0; i < A.length; i++) {
      const b = A[i]; b.c0 = cn; b.cn = 0;
      const h0 = G.h(b.x, b.z);
      if (b.y - b.rmax * 2 - 0.15 > h0) continue;
      G.n(b.x, b.z, n);
      const nx = b.gnx = n[0], ny = b.gny = n[1], nz = b.gnz = n[2];
      let deep = 0, vhit = 0, hx = 0, hy = 0, hz = 0;
      const ball = b.sphere || !b.hull || !this.corners, m = ball ? 3 : b.hull.length, H = b.hull, R = b.R, rr = b.sphere || !b.hull ? b.r : b.rc;
      for (let q = 0; q < m; q += 3) {
        let px, py, pz, gap;
        if (ball) { px = -nx * rr; py = -ny * rr; pz = -nz * rr; gap = (b.y - h0) * ny - rr; }
        else {
          const u = H[q], v = H[q + 1], w = H[q + 2];
          py = R[3] * u + R[4] * v + R[5] * w; px = R[0] * u + R[1] * v + R[2] * w; pz = R[6] * u + R[7] * v + R[8] * w;
          gap = (b.y + py - G.h(b.x + px, b.z + pz)) * ny;
        }
        const vn = (b.vx + b.wy * pz - b.wz * py) * nx + (b.vy + b.wz * px - b.wx * pz) * ny + (b.vz + b.wx * py - b.wy * px) * nz;
        if (gap > 0.004 && gap > -vn * dt) continue; // この1歩では届かない
        if (-gap > deep) deep = -gap;
        if ((cn + 1) * SG > this.C.length) { const c = new Float64Array(this.C.length * 2); c.set(this.C); this.C = c; }
        const C = this.C, k = cn * SG;
        C[k] = px; C[k + 1] = py; C[k + 2] = pz;
        const lim = gap > 0 ? -gap / dt : 0;
        C[k + 3] = vn < -0.45 ? Math.max(-b.e * vn, lim) : lim;
        row(C, k + 4, b, px, py, pz, nx, ny, nz);
        // 接線2本。法線に直交する向き
        const l = 1 / Math.sqrt(nx * nx + ny * ny), ax = ny * l, ay = -nx * l; // (ny,-nx,0)
        row(C, k + 11, b, px, py, pz, ax, ay, 0);
        row(C, k + 18, b, px, py, pz, -ay * nz, ax * nz, ay * nx - ax * ny);
        C[k + 25] = C[k + 26] = C[k + 27] = 0;
        if (-vn > vhit) { vhit = -vn; hx = b.x + px; hy = b.y + py; hz = b.z + pz; }
        cn++; b.cn++;
      }
      b.hits = b.cn; this.contacts += b.cn;
      if (deep > 0.004) { const p = Math.min((deep - 0.004) * 0.3, dt * 2.2); b.px += nx * p; b.py += ny * p; b.pz += nz * p; }
      if (vhit > 0.5 && this.onHit && b.quiet <= 0) { b.quiet = 0.06; this.ev.push(b, null, vhit, hx, hy, hz); }
    }
    for (let i = 0; i < A.length; i++) for (let j = 0; j < this.statics.length; j++) this.hitStatic(A[i], this.statics[j], dt);
    if (this.mode !== MODE.NONE) this.findPairs(dt);
    // --- くり返し解く。破片どうし → 地面の順（地面が最後なので、沈まない）
    for (let it = 0; it < this.iters; it++) {
      for (let k = 0; k < this.np; k++) this.solvePair(k);
      const C = this.C;
      for (let i = 0; i < A.length; i++) {
        const b = A[i]; if (!b.cn) continue;
        const nx = b.gnx, ny = b.gny, nz = b.gnz, l = 1 / Math.sqrt(nx * nx + ny * ny), ax = ny * l, ay = -nx * l, bx = -ay * nz, by = ax * nz, bz = ay * nx - ax * ny;
        for (let k = b.c0 * SG, e = k + b.cn * SG; k < e; k += SG) {
          let q = k + 4;
          let j = (C[k + 3] - (b.vx * nx + b.vy * ny + b.vz * nz + b.wx * C[q] + b.wy * C[q + 1] + b.wz * C[q + 2])) * C[q + 6];
          const jn = Math.max(0, C[k + 25] + j); j = jn - C[k + 25]; C[k + 25] = jn;
          b.vx += nx * j; b.vy += ny * j; b.vz += nz * j; b.wx += C[q + 3] * j; b.wy += C[q + 4] * j; b.wz += C[q + 5] * j;
          // まさつ（2方向をまとめて円で切りつめる）
          q = k + 11; const o1 = C[k + 26], s1 = o1 - (b.vx * ax + b.vy * ay + b.wx * C[q] + b.wy * C[q + 1] + b.wz * C[q + 2]) * C[q + 6];
          q = k + 18; const o2 = C[k + 27], s2 = o2 - (b.vx * bx + b.vy * by + b.vz * bz + b.wx * C[q] + b.wy * C[q + 1] + b.wz * C[q + 2]) * C[q + 6];
          const s = Math.sqrt(s1 * s1 + s2 * s2), f = s > b.mu * jn ? (b.mu * jn) / s : 1, j1 = s1 * f - o1, j2 = s2 * f - o2;
          C[k + 26] = s1 * f; C[k + 27] = s2 * f;
          b.vx += ax * j1 + bx * j2; b.vy += ay * j1 + by * j2; b.vz += bz * j2;
          b.wx += C[k + 14] * j1 + C[k + 21] * j2; b.wy += C[k + 15] * j1 + C[k + 22] * j2; b.wz += C[k + 16] * j1 + C[k + 23] * j2;
        }
      }
    }
    // --- 動かす・眠らせる
    for (let i = 0; i < A.length; i++) {
      const b = A[i], on = b.cn || b.touch;
      if (b.cn) { const f = Math.exp(-b.roll * 60 * dt); b.wx *= f; b.wy *= f; b.wz *= f; }
      let v2 = b.vx * b.vx + b.vy * b.vy + b.vz * b.vz, w2 = b.wx * b.wx + b.wy * b.wy + b.wz * b.wz;
      if (!(v2 + w2 < 1e9)) { b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; v2 = w2 = 0; } // 壊れた値は捨てる
      if (v2 > this.vmax * this.vmax) { const s = this.vmax / Math.sqrt(v2); b.vx *= s; b.vy *= s; b.vz *= s; }
      if (w2 > this.wmax * this.wmax) { const s = this.wmax / Math.sqrt(w2); b.wx *= s; b.wy *= s; b.wz *= s; }
      const E = v2 + w2 * b.r * b.r, flat = b.cn > 2 || b.touch > 0;
      if (!b.sphere) {
        // 面で座った破片の小さな揺れは早くしずめる。角で立っている間は手を出さない（倒れるところを見せる）
        if (on && flat && E < this.calm) { const f = Math.exp(-this.calmK * dt); b.vx *= f; b.vz *= f; b.wx *= f; b.wy *= f; b.wz *= f; }
        if (on && E < (flat ? 0.008 : 0.0015)) { b.sleep += dt; if (b.sleep > 0.3) { b.asleep = true; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; } } else b.sleep = Math.max(0, b.sleep - dt * 1.5);
      }
      b.x += b.vx * dt + b.px; b.y += b.vy * dt + b.py; b.z += b.vz * dt + b.pz;
      const hx = b.wx * dt * 0.5, hy = b.wy * dt * 0.5, hz = b.wz * dt * 0.5, { qx, qy, qz, qw } = b;
      b.qx += hx * qw + hy * qz - hz * qy; b.qy += hy * qw + hz * qx - hx * qz; b.qz += hz * qw + hx * qy - hy * qx; b.qw -= hx * qx + hy * qy + hz * qz;
      const l = 1 / Math.sqrt(b.qx * b.qx + b.qy * b.qy + b.qz * b.qz + b.qw * b.qw); b.qx *= l; b.qy *= l; b.qz *= l; b.qw *= l;
      rot(b);
    }
    // --- 知らせは最後にまとめて。受け手が add / remove / statics の変更をしても壊れない
    if (this.ev.length) {
      const e = this.ev; this.ev = [];
      for (let i = 0; i < e.length; i += 6) if (e[i + 1]) { if (this.onStatic) this.onStatic(e[i], e[i + 1], e[i + 2]); } else if (this.onHit) this.onHit(e[i], e[i + 2], e[i + 3], e[i + 4], e[i + 5]);
    }
  }

  // 動かない球（岩・柱）
  hitStatic(b, s, dt) {
    const dx = b.x - s.x, dy = b.y - s.y, dz = b.z - s.z, far = b.rmax + s.r + 0.1, d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= far * far || d2 < 1e-9) return;
    const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, rr = b.sphere || !b.hull ? b.r : support(b, -nx, -ny, -nz), gap = d - rr - s.r;
    const vn = b.vx * nx + b.vy * ny + b.vz * nz;
    if (gap > 0.002 && gap > -vn * dt) return;
    if (vn < -0.35 && this.onStatic) this.ev.push(b, s, -vn, 0, 0, 0);
    this.addPair(null, b, nx, ny, nz, 0, 0, 0, -nx * rr, -ny * rr, -nz * rr, gap, dt, b.e, b.mu);
    if (gap < -0.004) { const p = Math.min((-gap - 0.004) * 0.25, dt * 2); b.px += nx * p; b.py += ny * p; b.pz += nz * p; }
  }

  // 近い組をさがす。x の順に並べて前から見る（前の1歩とほぼ同じ順なので、並べ直しは安い）
  findPairs(dt) {
    const B = this.bodies, mode = this.mode, O = this.ord, wide = mode >= MODE.THICK, early = mode === MODE.SPHERE_EARLY || mode === MODE.THICK_EARLY;
    if (O.length !== B.length) { O.length = B.length; }
    for (let i = 0; i < B.length; i++) O[i] = B[i];
    let rm = 0;
    for (let i = 0; i < O.length; i++) { const b = O[i], R = wide ? b.rmax : b.rc; b.lo = b.x - R; if (R > rm) rm = R; }
    for (let i = 1; i < O.length; i++) { const b = O[i], k = b.lo; let j = i - 1; while (j >= 0 && O[j].lo > k) { O[j + 1] = O[j]; j--; } O[j + 1] = b; }
    for (let i = 0; i < O.length; i++) {
      const a = O[i]; if (a.solo || (mode === MODE.SPHERE_BIG && a.r < this.big)) continue;
      const ra = wide ? a.rmax : a.rc, end = a.x + ra;
      for (let j = i + 1; j < O.length; j++) {
        const b = O[j]; if (b.lo > end) break;
        if ((a.asleep && b.asleep) || b.solo || (mode === MODE.SPHERE_BIG && b.r < this.big)) continue;
        if (early && a.age > this.early && b.age > this.early) continue;
        const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, rr = ra + (wide ? b.rmax : b.rc), d2 = dx * dx + dy * dy + dz * dz;
        this.pairs++;
        if (d2 >= rr * rr || d2 < 1e-10) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d;
        if (mode === MODE.MULTI) { this.multi(a, b, dt); continue; }
        let ha = ra, hb = rr - ra;
        if (wide) { ha = a.hull ? support(a, nx, ny, nz) * this.fat : a.r; hb = b.hull ? support(b, -nx, -ny, -nz) * this.fat : b.r; }
        // 生まれた直後は岩の形のまま隣り合っている。近似の重なりを少しずつ本来の大きさへ
        const s = grow(a, b, this.born), gap = d - (ha + hb) * s;
        if (gap > 0) continue;
        this.touch(a, b, nx, ny, nz, nx * ha, ny * ha, nz * ha, -nx * hb, -ny * hb, -nz * hb, gap, dt);
      }
    }
  }
  multi(a, b, dt) {
    const P = a.balls || (a.balls = ballsOf(a)), Q = b.balls || (b.balls = ballsOf(b)), s = grow(a, b, this.born);
    for (let i = 0; i < P.length; i += 4) {
      const R = a.R, ax = R[0] * P[i] + R[1] * P[i + 1] + R[2] * P[i + 2], ay = R[3] * P[i] + R[4] * P[i + 1] + R[5] * P[i + 2], az = R[6] * P[i] + R[7] * P[i + 1] + R[8] * P[i + 2];
      for (let j = 0; j < Q.length; j += 4) {
        const T = b.R, bx = T[0] * Q[j] + T[1] * Q[j + 1] + T[2] * Q[j + 2], by = T[3] * Q[j] + T[4] * Q[j + 1] + T[5] * Q[j + 2], bz = T[6] * Q[j] + T[7] * Q[j + 1] + T[8] * Q[j + 2];
        const dx = b.x + bx - a.x - ax, dy = b.y + by - a.y - ay, dz = b.z + bz - a.z - az, rr = (P[i + 3] + Q[j + 3]) * s, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= rr * rr || d2 < 1e-10) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, ra = P[i + 3], rb = Q[j + 3];
        this.touch(a, b, nx, ny, nz, ax + nx * ra, ay + ny * ra, az + nz * ra, bx - nx * rb, by - ny * rb, bz - nz * rb, d - rr, dt);
      }
    }
  }
  touch(a, b, nx, ny, nz, ax, ay, az, bx, by, bz, gap, dt) {
    const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny + (b.vz - a.vz) * nz;
    if (vn < -0.5) { if (a.asleep) { a.asleep = false; a.sleep = 0; a.cn = 0; } if (b.asleep) { b.asleep = false; b.sleep = 0; b.cn = 0; } }
    a.touch++; b.touch++;
    this.addPair(a, b, nx, ny, nz, ax, ay, az, bx, by, bz, gap, dt, 0.18, 0.4);
    if (gap < -0.004) {
      const wa = a.asleep ? 0 : 1 / a.m, wb = b.asleep ? 0 : 1 / b.m, p = Math.min((-gap - 0.004) * 0.18, dt * 1.6) / (wa + wb);
      a.px -= nx * p * wa; a.py -= ny * p * wa; a.pz -= nz * p * wa; b.px += nx * p * wb; b.py += ny * p * wb; b.pz += nz * p * wb;
    }
  }
  // 2つの物の当たりを1件登録する。a が null なら動かない相手
  addPair(a, b, nx, ny, nz, ax, ay, az, bx, by, bz, gap, dt, e, mu) {
    const i = this.np++, k = i * SP;
    if (k + SP > this.P.length) { const c = new Float64Array(this.P.length * 2); c.set(this.P); this.P = c; }
    const P = this.P; this.pa[i] = a; this.pb[i] = b;
    // 重さの差が大きすぎると、くり返しでは解けずに小さい方がはじかれる。比を10倍までに丸める
    const mm = a ? Math.max(a.m, b.m) * 0.1 : 0, wa = !a || a.asleep ? 0 : 1 / Math.max(a.m, mm), wb = b.asleep ? 0 : a ? 1 / Math.max(b.m, mm) : 1;
    let ux = b.vx + b.wy * bz - b.wz * by, uy = b.vy + b.wz * bx - b.wx * bz, uz = b.vz + b.wx * by - b.wy * bx;
    if (a) { ux -= a.vx + a.wy * az - a.wz * ay; uy -= a.vy + a.wz * ax - a.wx * az; uz -= a.vz + a.wx * ay - a.wy * ax; }
    const vn = ux * nx + uy * ny + uz * nz;
    let tx = ux - vn * nx, ty = uy - vn * ny, tz = uz - vn * nz; const tl = Math.sqrt(tx * tx + ty * ty + tz * tz);
    if (tl > 1e-6) { tx /= tl; ty /= tl; tz /= tl; } else tx = ty = tz = 0;
    P[k] = nx; P[k + 1] = ny; P[k + 2] = nz; P[k + 3] = wa; P[k + 4] = wb;
    P[k + 5] = vn < -0.45 ? -e * vn : gap > 0 ? -gap / dt : 0; P[k + 6] = 0; P[k + 7] = 0; P[k + 8] = mu;
    P[k + 9] = tx; P[k + 10] = ty; P[k + 11] = tz;
    // 腕×向き（法線・接線）。a 側は 12.., b 側は 18..
    let kn = wa + wb, kt = wa + wb;
    if (wa) {
      const cx = P[k + 12] = ay * nz - az * ny, cy = P[k + 13] = az * nx - ax * nz, cz = P[k + 14] = ax * ny - ay * nx, dx = P[k + 15] = ay * tz - az * ty, dy = P[k + 16] = az * tx - ax * tz, dz = P[k + 17] = ax * ty - ay * tx;
      kn += wa * quad(a.W, cx, cy, cz); kt += wa * quad(a.W, dx, dy, dz);
    }
    if (wb) {
      const cx = P[k + 18] = by * nz - bz * ny, cy = P[k + 19] = bz * nx - bx * nz, cz = P[k + 20] = bx * ny - by * nx, dx = P[k + 21] = by * tz - bz * ty, dy = P[k + 22] = bz * tx - bx * tz, dz = P[k + 23] = bx * ty - by * tx;
      kn += wb * quad(b.W, cx, cy, cz); kt += wb * quad(b.W, dx, dy, dz);
    }
    P[k + 24] = kn > 0 ? 1 / kn : 0; P[k + 25] = kt > 0 ? 1 / kt : 0;
    if (!a) b.touch++;
  }
  solvePair(i) {
    const P = this.P, k = i * SP, a = this.pa[i], b = this.pb[i], wa = P[k + 3], wb = P[k + 4];
    for (let s = 0; s < 2; s++) {
      const o = s ? k + 9 : k, q = s ? 3 : 0, nx = P[o], ny = P[o + 1], nz = P[o + 2], ia = k + 12 + q, ib = k + 18 + q;
      let v = 0;
      if (wb) v += b.vx * nx + b.vy * ny + b.vz * nz + b.wx * P[ib] + b.wy * P[ib + 1] + b.wz * P[ib + 2];
      if (wa) v -= a.vx * nx + a.vy * ny + a.vz * nz + a.wx * P[ia] + a.wy * P[ia + 1] + a.wz * P[ia + 2];
      let j;
      if (s) { const old = P[k + 7], lim = P[k + 8] * P[k + 6]; let nw = old - v * P[k + 25]; nw = nw < -lim ? -lim : nw > lim ? lim : nw; j = nw - old; P[k + 7] = nw; }
      else { const old = P[k + 6], nw = Math.max(0, old + (P[k + 5] - v) * P[k + 24]); j = nw - old; P[k + 6] = nw; }
      if (j === 0) continue;
      if (wb) { const u = j * wb; b.vx += nx * u; b.vy += ny * u; b.vz += nz * u; spin(b, P[ib], P[ib + 1], P[ib + 2], u); }
      if (wa) { const u = -j * wa; a.vx += nx * u; a.vy += ny * u; a.vz += nz * u; spin(a, P[ia], P[ia + 1], P[ia + 2], u); }
    }
  }
}

const _n = [0, 1, 0];
const grow = (a, b, k) => { const t = Math.max(a.age, b.age); return t > 0.2 ? 1 : k + (1 - k) * t * 5; };
function reach(H) { let m = 0; for (let i = 0; i < H.length; i += 3) m = Math.max(m, H[i] * H[i] + H[i + 1] * H[i + 1] + H[i + 2] * H[i + 2]); return Math.sqrt(m); }
const quad = (W, x, y, z) => x * (W[0] * x + W[3] * y + W[5] * z) + y * (W[3] * x + W[1] * y + W[4] * z) + z * (W[5] * x + W[4] * y + W[2] * z);
function spin(b, cx, cy, cz, u) { const W = b.W; b.wx += (W[0] * cx + W[3] * cy + W[5] * cz) * u; b.wy += (W[3] * cx + W[1] * cy + W[4] * cz) * u; b.wz += (W[5] * cx + W[4] * cy + W[2] * cz) * u; }
// 腕×向き（3）・慣性の逆を掛けた物（3）・効きの逆数（1）を書きこむ
function row(C, o, b, px, py, pz, nx, ny, nz) {
  const W = b.W, cx = C[o] = py * nz - pz * ny, cy = C[o + 1] = pz * nx - px * nz, cz = C[o + 2] = px * ny - py * nx;
  const ix = C[o + 3] = W[0] * cx + W[3] * cy + W[5] * cz, iy = C[o + 4] = W[3] * cx + W[1] * cy + W[4] * cz, iz = C[o + 5] = W[5] * cx + W[4] * cy + W[2] * cz;
  C[o + 6] = 1 / (1 + cx * ix + cy * iy + cz * iz);
}
// 向き n への厚み（重心から、いちばん出ている角まで）
export function support(b, nx, ny, nz) {
  const R = b.R, H = b.hull, x = R[0] * nx + R[3] * ny + R[6] * nz, y = R[1] * nx + R[4] * ny + R[7] * nz, z = R[2] * nx + R[5] * ny + R[8] * nz;
  let m = 0; for (let i = 0; i < H.length; i += 3) { const d = H[i] * x + H[i + 1] * y + H[i + 2] * z; if (d > m) m = d; }
  return m;
}
// 破片を球3個で近似する。角を3群に分け、群の中心寄りに、外形（14方向の厚み）へ内接する球を置く
const DIR = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1]].flatMap((d) => { const l = Math.hypot(...d), u = d.map((c) => c / l); return [u, u.map((c) => -c)]; });
export function ballsOf(b) {
  if (!b.hull || b.sphere) return new Float64Array([0, 0, 0, b.r]);
  const H = b.hull, n = H.length / 3, sup = DIR.map((d) => { let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, H[i * 3] * d[0] + H[i * 3 + 1] * d[1] + H[i * 3 + 2] * d[2]); return m; });
  const at = (i) => [H[i * 3], H[i * 3 + 1], H[i * 3 + 2]], dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  let c = [at(0)]; for (let i = 0; i < n; i++) if (dist(at(i), [0, 0, 0]) > dist(c[0], [0, 0, 0])) c[0] = at(i);
  while (c.length < Math.min(3, n)) { let best = 0, bd = -1; for (let i = 0; i < n; i++) { const m = Math.min(...c.map((p) => dist(p, at(i)))); if (m > bd) { bd = m; best = i; } } c.push(at(best)); }
  const out = [];
  for (const p of c) {
    let bs = -1, br = 0, bp = null;
    for (const k of [0.25, 0.4, 0.55]) { const q = p.map((v) => v * k); let r = 9; DIR.forEach((d, i) => { r = Math.min(r, sup[i] - q[0] * d[0] - q[1] * d[1] - q[2] * d[2]); }); const s = r + k * dist(p, [0, 0, 0]) * 0.7; if (r > 0 && s > bs) { bs = s; br = r; bp = q; } }
    if (bp) out.push(...bp, br);
  }
  return new Float64Array(out.length ? out : [0, 0, 0, b.rc]);
}
// 慣性として成り立つ値か（ごくまれに、かけらの網目のすき間で壊れた値が来る。そのまま使うと、はじけ飛ぶ）
function sane([a, b, c, d, e, f], r) { const k = r * r * 0.02; return a > k && b > k && c > k && a + b > c && b + c > a && c + a > b && a * b > d * d && b * c > e * e && a * c > f * f && a * (b * c - e * e) - d * (d * c - e * f) + f * (d * e - b * f) > k * k * k; }
function inv3([a, b, c, d, e, f]) { // 対称行列 xx,yy,zz,xy,yz,zx
  const A = b * c - e * e, B = f * e - d * c, C = d * e - b * f, D = a * A + d * B + f * C;
  return [A / D, (a * c - f * f) / D, (a * b - d * d) / D, B / D, (d * f - a * e) / D, C / D];
}
// 姿勢の行列 R と、世界座標での慣性の逆行列 W
export function rot(b) {
  const { qx: x, qy: y, qz: z, qw: w, R, W, Ii: I } = b;
  R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - z * w); R[2] = 2 * (x * z + y * w);
  R[3] = 2 * (x * y + z * w); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - x * w);
  R[6] = 2 * (x * z - y * w); R[7] = 2 * (y * z + x * w); R[8] = 1 - 2 * (x * x + y * y);
  const a = R[0] * I[0] + R[1] * I[3] + R[2] * I[5], c = R[0] * I[3] + R[1] * I[1] + R[2] * I[4], d = R[0] * I[5] + R[1] * I[4] + R[2] * I[2];
  const e = R[3] * I[0] + R[4] * I[3] + R[5] * I[5], f = R[3] * I[3] + R[4] * I[1] + R[5] * I[4], g = R[3] * I[5] + R[4] * I[4] + R[5] * I[2];
  const h = R[6] * I[0] + R[7] * I[3] + R[8] * I[5], i = R[6] * I[3] + R[7] * I[1] + R[8] * I[4], j = R[6] * I[5] + R[7] * I[4] + R[8] * I[2];
  W[0] = a * R[0] + c * R[1] + d * R[2]; W[1] = e * R[3] + f * R[4] + g * R[5]; W[2] = h * R[6] + i * R[7] + j * R[8];
  W[3] = a * R[3] + c * R[4] + d * R[5]; W[4] = e * R[6] + f * R[7] + g * R[8]; W[5] = a * R[6] + c * R[7] + d * R[8];
}
