// 2D剛体物理（自作）。Matter.js の「設計」だけを参考にし、コードは一切流用していない。
//  参考にした設計: 1歩ごとの処理順（眠り判定→力→検出→起床判定→位置補正→速度解決）、
//  motion の平滑化と sleepCounter、眠った物を「動かない物」として解く、接触の持ち越し(warm start)。
//  変えた設計: 形は「円の集まり」、広域検出は一様格子、眠った物同士の接触は捨てずに凍結保存。
// 単位: 長さ=px、時間=1歩(1/60秒)、速度=px/歩。y は上向き。

export const SLEEP_OFF = 0, SLEEP_MATTER = 1, SLEEP_PLUS = 2;

const CAP = 1000;                      // 物体の最大数
const FLOOR = CAP, WALL_L = CAP + 1, WALL_R = CAP + 2;
const MAXC = 14000;                    // 接触点の最大数
const HSIZE = 32768, HMASK = HSIZE - 1;

// 形: parts = [x, y, r, ...]（外接半径1の単位で書く）
export const SHAPES = {
  ball:  { parts: [0, 0, 1], area: 3.14, inertia: 0.5, core: 0.75 },
  star:  { parts: starParts(), area: 2.0, inertia: 0.34, core: 0.7 },
  heart: { parts: [-0.42, 0.24, 0.51, 0.42, 0.24, 0.51, 0, -0.14, 0.5, 0, -0.62, 0.3], area: 2.2, inertia: 0.36, core: 0.62 },
  egg:   { parts: [0, -0.15, 0.85, 0, 0.32, 0.67], area: 2.5, inertia: 0.42, core: 0.75 },
};
function starParts() {
  const p = [0, 0, 0.6];
  for (let i = 0; i < 5; i++) {
    const t = Math.PI / 2 + i * Math.PI * 2 / 5;
    p.push(Math.cos(t) * 0.7, Math.sin(t) * 0.7, 0.3);
  }
  return p;
}

export class World {
  constructor(opt = {}) {
    this.width = opt.width ?? 1240;
    this.gravity = opt.gravity ?? 0.3;
    this.airFriction = opt.airFriction ?? 0.995;
    this.angFriction = opt.angFriction ?? 0.985;
    this.velIters = opt.velIters ?? 6;
    this.posIters = opt.posIters ?? 3;
    this.slop = 0.4;
    this.margin = 0.8;                 // この距離までは「触れている」とみなす
    this.maxSpeed = 26;
    this.floorOpen = false; this.floorTilt = 0;
    // --- 眠りの設定（値は Matter.js の設計値に合わせた: 0.08 / 0.18 / 0.9 / 60歩）
    this.sleepMode = opt.sleepMode ?? SLEEP_PLUS;
    this.motionSleep = 0.08;
    this.motionWake = 0.18;
    this.minBias = 0.9;
    this.sleepSteps = opt.sleepSteps ?? 60;
    if (this.sleepMode === SLEEP_PLUS) this.motionSleep = opt.motionSleep ?? 0.01;
    this.hops = opt.hops ?? 4;                         // PLUS: 支えが消えた時、上に載った物を何段先まで起こすか
    this.sideLim = opt.sideLim ?? 0.1;                 // これより下向きの接触はたどらない（負なら横の支えも含む）
    this.loadTol = opt.loadTol ?? 0;                 // PLUS: 眠る直前の釣り合い検査の許容差（自重の何倍か）
    this.useRef = opt.useRef ?? 1; this.pushV = opt.pushV ?? 1.5; this.pushPen = opt.pushPen ?? 1; this.skipBack = opt.skipBack ?? -1; this.refMin = opt.refMin ?? 0.05; this.deepPush = opt.deepPush ?? 1; this.deepStay = opt.deepStay ?? 0; this.penWake = opt.penWake ?? 2;
    this.wakeImpulse = opt.wakeImpulse ?? 1.6; // PLUS: 眠った物が受けた追加の力積(質量1あたり)がこれを超えたら起こす

    const F = () => new Float64Array(CAP + 3);
    this.x = F(); this.y = F(); this.a = F();
    this.px = F(); this.py = F(); this.pa = F();     // 描画補間用の1歩前
    this.vx = F(); this.vy = F(); this.w = F();
    this.im = F(); this.ii = F(); this.mass = F();
    this.r = F(); this.core = F(); this.rest = F(); this.fric = F();
    this.cos = F(); this.sin = F();
    this.dx = F(); this.dy = F();                    // 位置補正の蓄積
    this.motion = F(); this.gscale = F();
    this.counter = new Int32Array(CAP + 3);
    this.asleep = new Uint8Array(CAP + 3);
    this.alive = new Uint8Array(CAP + 3);
    this.canSleep = new Uint8Array(CAP + 3).fill(1);
    this.born = new Int32Array(CAP + 3);
    this.hit = F();                                  // 直近の衝撃（演出用）
    this.shape = new Array(CAP + 3).fill(null);
    this.np = new Uint8Array(CAP + 3);
    this.lx = new Float64Array((CAP + 3) * 8); this.ly = new Float64Array((CAP + 3) * 8);
    this.lr = new Float64Array((CAP + 3) * 8);
    this.wx = new Float64Array((CAP + 3) * 8); this.wy = new Float64Array((CAP + 3) * 8);
    this.list = new Int32Array(CAP); this.slot = new Int32Array(CAP); this.n = 0;
    this.free = []; for (let i = CAP - 1; i >= 0; i--) this.free.push(i);
    this.asleep[FLOOR] = this.asleep[WALL_L] = this.asleep[WALL_R] = 1;
    for (const s of [FLOOR, WALL_L, WALL_R]) { this.fric[s] = 0.5; this.rest[s] = 0.2; }

    this.c = contactSet(); this.o = contactSet(); this.nc = 0; this.no = 0;
    this.hash = new Int32Array(HSIZE).fill(-1);
    this.maxR = 1; this.steps = 0;
    this.stats = { awake: 0, contacts: 0, solved: 0, wakes: 0, sleeps: 0,
      wakeHit: 0, wakeImpulse: 0, wakeSupport: 0, wakeLoad: 0, wakeRemove: 0, wakeApi: 0, overflow: 0 };
    this.onHit = null;                               // (i, j, 衝撃の強さ)
  }

  add(shape, x, y, r, o = {}) {
    if (!this.free.length) return -1;
    const i = this.free.pop(), S = SHAPES[shape];
    this.alive[i] = 1; this.shape[i] = shape;
    this.slot[i] = this.n; this.list[this.n++] = i;
    this.x[i] = this.px[i] = x; this.y[i] = this.py[i] = y;
    this.a[i] = this.pa[i] = o.a ?? 0;
    this.vx[i] = o.vx ?? 0; this.vy[i] = o.vy ?? 0; this.w[i] = o.w ?? 0;
    this.r[i] = r; this.core[i] = r * S.core; if (r > this.maxR) this.maxR = r;
    const m = (o.density ?? 1) * S.area * r * r / 1256; // 半径20の玉 = 質量1
    this.mass[i] = m; this.im[i] = 1 / m; this.ii[i] = o.noSpin ? 0 : 1 / (S.inertia * m * r * r);
    this.rest[i] = o.rest ?? 0.3; this.fric[i] = o.fric ?? 0.35; this.gscale[i] = o.gscale ?? 1;
    this.motion[i] = 1; this.counter[i] = 0; this.asleep[i] = 0; this.canSleep[i] = o.canSleep === false ? 0 : 1;
    this.hit[i] = 0; this.born[i] = this.steps;
    const P = S.parts, np = P.length / 3; this.np[i] = np;
    for (let k = 0; k < np; k++) {
      this.lx[i * 8 + k] = P[k * 3] * r; this.ly[i * 8 + k] = P[k * 3 + 1] * r; this.lr[i * 8 + k] = P[k * 3 + 2] * r;
    }
    this._parts(i);
    return i;
  }

  remove(i) {
    if (!this.alive[i]) return;
    const c = this.c, plus = this.sleepMode === SLEEP_PLUS;
    if (plus) this.wakeAbove([i], this.hops, 'wakeRemove');
    for (let k = 0; k < this.nc; k++) {
      const A = c.a[k], B = c.b[k];
      if (A !== i && B !== i) continue;
      const other = A === i ? B : A;
      c.a[k] = -1;                                   // 接触を無効化
      if (plus && other < CAP && this.asleep[other]) { this.wake(other); this.stats.wakeRemove++; }
    }
    this.alive[i] = 0; this.asleep[i] = 0;
    const s = this.slot[i], last = this.list[--this.n];
    this.list[s] = last; this.slot[last] = s;
    this.free.unshift(i);                            // すぐには使い回さない
  }

  wake(i) {
    if (!this.asleep[i] || i >= CAP) return;
    this.asleep[i] = 0; this.counter[i] = 0; this.motion[i] = 0; this.stats.wakes++;
  }
  sleep(i) {
    this.asleep[i] = 1; this.vx[i] = this.vy[i] = this.w[i] = 0; this.motion[i] = 0; this.stats.sleeps++;
    this.px[i] = this.x[i]; this.py[i] = this.y[i]; this.pa[i] = this.a[i];
  }
  wakeAll() { for (let k = 0; k < this.n; k++) this.wake(this.list[k]); }
  impulse(i, ix, iy, spin = 0) {                      // 速度の変化量で与える
    if (this.asleep[i]) { this.wake(i); this.stats.wakeApi++; }
    this.vx[i] += ix; this.vy[i] += iy; this.w[i] += spin;
    if (this.motion[i] < 1) this.motion[i] = 1;
  }
  // i に(間接的に)載っている眠った物を、荷重を伝える接触をたどって起こす
  wakeAbove(from, hops, stat) {
    const c = this.c; let front = new Set(from); const seen = new Set(from);
    for (let h = 0; h < hops && front.size; h++) {
      const next = new Set();
      for (let k = 0; k < this.nc; k++) {
        const A = c.a[k], B = c.b[k]; if (A < 0 || B >= CAP || c.load[k] < 0.03) continue;
        let up = -1;
        if (front.has(A) && c.ny[k] > this.sideLim) up = B; else if (front.has(B) && c.ny[k] < -this.sideLim) up = A;
        if (up < 0 || seen.has(up)) continue;
        seen.add(up); next.add(up);
        if (this.asleep[up]) { this.wake(up); this.stats[stat]++; }
      }
      front = next;
    }
  }
  // 眠る直前の釣り合い検査: 隣の眠った物に掛かる力が、相手が眠った時から変わっていたら相手を起こす
  _balanced(i) {
    const c = this.c, adj = this._adj; let ok = true;
    for (let k = adj.head[i]; k >= 0; k = c.a[k] === i ? adj.na[k] : adj.nb[k]) {
      const A = c.a[k], B = c.b[k], o = A === i ? B : A;
      if (o >= CAP || !this.asleep[o]) continue;
      if (Math.abs(c.load[k] - c.ref[k]) > this.loadTol * this.gravity * this.mass[o]) { this.wake(o); this.stats.wakeLoad++; ok = false; }
    }
    return ok;
  }
  _buildAdj() {
    const adj = this._adj || (this._adj = { head: new Int32Array(CAP + 3), na: new Int32Array(MAXC), nb: new Int32Array(MAXC) }), c = this.c;
    adj.head.fill(-1);
    for (let k = 0; k < this.nc; k++) { const A = c.a[k], B = c.b[k]; if (A < 0) continue; adj.na[k] = adj.head[A]; adj.head[A] = k; if (B < CAP) { adj.nb[k] = adj.head[B]; adj.head[B] = k; } }
  }
  // 床が中央で割れて、左右の扉が柱ぎわを軸に下へ theta ラジアン開く（V字の漏斗）。0=平らな床、1.45以上=床なし
  setFloorTilt(theta) {
    theta = theta > 0 ? theta : 0; if (theta === this.floorTilt) return;
    this.floorTilt = theta;
    this.fric[FLOOR] = theta > 0 ? 0.064 : 0.5;        // 坂はすべりやすく（物の摩擦0.35との相乗平均で約0.15）
    if (this.sleepMode === SLEEP_PLUS) this.wakeAll();
  }
  setFloorOpen(v) { this.floorOpen = v; if (v && this.sleepMode === SLEEP_PLUS) this.wakeAll(); }

  _parts(i) {
    const c = Math.cos(this.a[i]), s = Math.sin(this.a[i]), b = i * 8, n = this.np[i];
    for (let k = b; k < b + n; k++) {
      const lx = this.lx[k], ly = this.ly[k];
      this.wx[k] = this.x[i] + lx * c - ly * s; this.wy[k] = this.y[i] + lx * s + ly * c;
    }
  }

  step() {
    const { x, y, a, px, py, pa, vx, vy, w, asleep, motion, counter, list, stats } = this;
    const n = this.n, g = this.gravity, af = this.airFriction, wf = this.angFriction;
    this.steps++;
    // 1) 眠り判定
    if (this.sleepMode !== SLEEP_OFF) {
      const lo = this.motionSleep, bias = this.minBias, need = this.sleepSteps, plus = this.sleepMode === SLEEP_PLUS;
      let adj = false;
      for (let k = 0; k < n; k++) {
        const i = list[k]; if (asleep[i]) continue;
        // 回転は半径を掛けて px/歩 にそろえる（Matter.js は rad のまま足す）
        const ws = w[i] * this.r[i] * 0.5, m = vx[i] * vx[i] + vy[i] * vy[i] + ws * ws, p = motion[i];
        motion[i] = m < p ? bias * m + (1 - bias) * p : bias * p + (1 - bias) * m;
        if (motion[i] < lo && this.canSleep[i]) {
          if (++counter[i] < need) continue;
          if (plus && this.loadTol > 0 && counter[i] < need * 4) {          // 釣り合わない間は最長4倍まで待つ
            if (!adj) { this._buildAdj(); adj = true; }
            if (!this._balanced(i)) { counter[i] = need >> 1; continue; }
          }
          this.sleep(i);
        }
        else if (counter[i] > 0) counter[i]--;
      }
    }
    // 2) 力と速度
    let awake = 0; const vmax = this.maxSpeed;
    for (let k = 0; k < n; k++) {
      const i = list[k]; if (asleep[i]) continue;
      awake++;
      px[i] = x[i]; py[i] = y[i]; pa[i] = a[i];
      vx[i] *= af; vy[i] = vy[i] * af - g * this.gscale[i]; w[i] *= wf;
      const v2 = vx[i] * vx[i] + vy[i] * vy[i];
      if (v2 > vmax * vmax) { const s = vmax / Math.sqrt(v2); vx[i] *= s; vy[i] *= s; }
      if (w[i] > 0.6) w[i] = 0.6; else if (w[i] < -0.6) w[i] = -0.6;
    }
    stats.awake = awake;
    if (!awake && this.sleepMode !== SLEEP_OFF) { stats.solved = 0; return; } // 全員眠っていれば何もしない（接触は残る）
    // 3) 接触検出（前の接触は o に退避して warm start に使う）
    const t = this.o; this.o = this.c; this.c = t; this.no = this.nc; this.nc = 0;
    this._hashOld();
    if (awake) this._detect();
    // 4) 起床判定と、眠った物同士の接触の凍結
    if (this.sleepMode !== SLEEP_OFF) this._wakePass();
    // 5) 速度解決 → 位置 → めり込み補正
    this._solve();
    for (let k = 0; k < n; k++) {
      const i = list[k]; if (asleep[i]) continue;
      x[i] += vx[i]; y[i] += vy[i]; a[i] += w[i];
    }
    this._positions();
    for (let k = 0; k < n; k++) { const i = list[k]; if (!asleep[i]) this._parts(i); }
    stats.contacts = this.nc;
  }

  _hashOld() {
    const h = this.hash, o = this.o; h.fill(-1);
    for (let k = 0; k < this.no; k++) {
      o.used[k] = 0;
      if (o.a[k] < 0) continue;
      let s = Math.imul(o.key[k], 0x9E3779B1) >>> 17;
      while (h[s] >= 0) s = (s + 1) & HMASK;
      h[s] = k;
    }
  }

  _push(A, pa, B, pb, nx, ny, pen, cx, cy) {
    const k = this.nc; if (k >= MAXC) { this.stats.overflow++; return; }
    this.nc++;
    const c = this.c, o = this.o, h = this.hash, key = (A * 8 + pa) * 8192 + (B * 8 + pb);
    c.a[k] = A; c.b[k] = B; c.key[k] = key; c.nx[k] = nx; c.ny[k] = ny; c.pen[k] = pen;
    c.rax[k] = cx - this.x[A]; c.ray[k] = cy - this.y[A];
    c.rbx[k] = B < CAP ? cx - this.x[B] : 0; c.rby[k] = B < CAP ? cy - this.y[B] : 0;
    c.jn[k] = 0; c.jt[k] = 0; c.fresh[k] = 1; c.load[k] = 0; c.ref[k] = 0;
    let s = Math.imul(key, 0x9E3779B1) >>> 17;
    while (h[s] >= 0) {
      const q = h[s];
      if (o.key[q] === key) { c.jn[k] = o.jn[q]; c.jt[k] = o.jt[q]; c.fresh[k] = 0; c.load[k] = o.load[q]; c.ref[k] = o.ref[q]; o.used[q] = 1; break; }
      s = (s + 1) & HMASK;
    }
  }

  _detect() {
    const { x, y, r, list, asleep, wx, wy, lr, np } = this, n = this.n, mg = this.margin;
    const hw = this.width / 2, th = this.floorOpen ? 9 : this.floorTilt, tc = Math.cos(th), ts = Math.sin(th);
    // 境界（床・壁）
    for (let k = 0; k < n; k++) {
      const i = list[k]; if (asleep[i]) continue;
      const R = r[i] + mg, b = i * 8, e = b + np[i];
      if (th > 0 && th < 1.45 && y[i] < R) for (let side = 1; side >= -1; side -= 2) { // 開きかけの扉（左 side=1、右 side=-1）
        // 扉の軸から測った、扉に沿った位置 s と、上向き法線方向の高さ d。中心が扉より下にある物は抜けた後なので引き戻さない
        if ((x[i] * side + hw) * ts + y[i] * tc < -12) continue;
        for (let q = b; q < e; q++) {
          const hx = wx[q] * side + hw, s = hx * tc - wy[q] * ts, d = hx * ts + wy[q] * tc - lr[q];
          if (s < 0 || s > hw || d > mg) continue;
          this._push(i, q - b, FLOOR, side > 0 ? 1 : 2, -ts * side, -tc, -d, wx[q] - ts * side * lr[q], wy[q] - tc * lr[q]);
        }
      }
      if (th === 0 && y[i] < R && y[i] > -60)
        for (let q = b; q < e; q++) { const d = wy[q] - lr[q]; if (d < mg) this._push(i, q - b, FLOOR, 0, 0, -1, -d, wx[q], wy[q] - lr[q]); }
      if (x[i] < -hw + R)
        for (let q = b; q < e; q++) { const d = wx[q] - lr[q] + hw; if (d < mg) this._push(i, q - b, WALL_L, 0, -1, 0, -d, wx[q] - lr[q], wy[q]); }
      if (x[i] > hw - R)
        for (let q = b; q < e; q++) { const d = hw - wx[q] - lr[q]; if (d < mg) this._push(i, q - b, WALL_R, 0, 1, 0, -d, wx[q] + lr[q], wy[q]); }
    }
    // 一様格子（数え上げソート）
    const cs = this.maxR * 2 + mg, cols = Math.max(1, Math.ceil(this.width / cs) + 2), rows = 64, nc = cols * rows;
    if (!this.cell || this.cell.length < nc + 1) { this.cell = new Int32Array(nc + 1); this.cellAwake = new Int32Array(nc + 1); this.sorted = new Int32Array(CAP); this.cid = new Int32Array(CAP + 3); }
    const cell = this.cell, ca = this.cellAwake, sorted = this.sorted, cid = this.cid;
    cell.fill(0); ca.fill(0);
    for (let k = 0; k < n; k++) {
      const i = list[k];
      let cx = ((x[i] + hw) / cs | 0) + 1, cy = (y[i] + 800) / cs | 0;
      if (cx < 0) cx = 0; else if (cx >= cols) cx = cols - 1;
      if (cy < 0) cy = 0; else if (cy >= rows) cy = rows - 1;
      const q = cy * cols + cx; cid[i] = q; cell[q]++; if (!asleep[i]) ca[q]++;
    }
    let sum = 0; for (let q = 0; q <= nc; q++) { sum += cell[q]; cell[q] = sum; }
    for (let k = n - 1; k >= 0; k--) { const i = list[k]; sorted[--cell[cid[i]]] = i; }
    for (let q = 0; q < nc; q++) {
      const s = cell[q], e = cell[q + 1]; if (s === e) continue;
      const cx = q % cols, A = ca[q];
      if (A) for (let u = s; u < e; u++) { const i = sorted[u]; for (let v = u + 1; v < e; v++) this._pair(i, sorted[v]); }
      if (cx + 1 < cols) this._cells(s, e, q + 1, A);
      if (q + cols < nc) {
        if (cx > 0) this._cells(s, e, q + cols - 1, A);
        this._cells(s, e, q + cols, A);
        if (cx + 1 < cols) this._cells(s, e, q + cols + 1, A);
      }
    }
  }
  _cells(s, e, q, A) {
    if (!A && !this.cellAwake[q]) return;             // 両方のマスが全員眠り→丸ごと省く
    const s2 = this.cell[q], e2 = this.cell[q + 1], sorted = this.sorted;
    for (let u = s; u < e; u++) { const i = sorted[u]; for (let v = s2; v < e2; v++) this._pair(i, sorted[v]); }
  }
  _pair(i, j) {
    const { x, y, r, asleep, wx, wy, lr, np } = this;
    if (asleep[i] && asleep[j]) return;
    const dx = x[j] - x[i], dy = y[j] - y[i], R = r[i] + r[j] + this.margin;
    if (dx * dx + dy * dy > R * R) return;
    if (i > j) { const t = i; i = j; j = t; }
    const bi = i * 8, ei = bi + np[i], bj = j * 8, ej = bj + np[j], mg = this.margin;
    const core = this.core[i] + this.core[j], D2 = dx * dx + dy * dy;
    if (this.deepPush && D2 < core * core) {          // 深く食い込んだ組: 部品ごとの向きは当てにならないので、中心どうしの向きに完全に離れるまで押す
      const D = Math.sqrt(D2), s = D > 1e-3 ? (x[j] - x[i]) / D : 0, u = D > 1e-3 ? (y[j] - y[i]) / D : 1; let sep = 0;
      for (let p = bi; p < ei; p++) for (let q = bj; q < ej; q++) {
        const ex = wx[q] - wx[p], ey = wy[q] - wy[p], S = lr[p] + lr[q], t = ex * s + ey * u, h = S * S - (ex * ex + ey * ey - t * t);
        if (h > 0) { const g = Math.sqrt(h) - t; if (g > sep) sep = g; }
      }
      this._push(i, 7, j, 7, s, u, sep, x[i] + s * D / 2, y[i] + u * D / 2); return;
    }
    for (let p = bi; p < ei; p++) for (let q = bj; q < ej; q++) {
      const ex = wx[q] - wx[p], ey = wy[q] - wy[p], S = lr[p] + lr[q], d2 = ex * ex + ey * ey;
      if (d2 >= (S + mg) * (S + mg)) continue;
      const d = Math.sqrt(d2) || 1e-6, nx = d > 1e-5 ? ex / d : 0, ny = d > 1e-5 ? ey / d : 1;
      if (this.skipBack >= 0 && nx * (x[j] - x[i]) + ny * (y[j] - y[i]) < -this.skipBack * R) continue; // すれ違った部品は引き込む向きになるので数えない
      this._push(i, p - bi, j, q - bj, nx, ny, S - d, wx[p] + nx * lr[p], wy[p] + ny * lr[p]);
    }
  }

  _wakePass() {
    const { asleep, motion, stats } = this, c = this.c, o = this.o, plus = this.sleepMode === SLEEP_PLUS;
    // Matter.js 式: 動いている物(motion>しきい値)が触れたら起こす
    for (let k = 0; k < this.nc; k++) {
      const A = c.a[k], B = c.b[k]; if (B >= CAP) continue;
      const sA = asleep[A], sB = asleep[B]; if (sA === sB) continue;
      const S = sA ? A : B, M = sA ? B : A;
      if (motion[M] > this.motionWake && (!plus || c.pen[k] > -0.05)) { this.wake(S); stats.wakeHit++; }
    }
    if (!plus) return;
    // 補強1: 荷重を持っていた接触が切れたら、眠っていた相手を起こす（支えの消失）
    for (let q = 0; q < this.no; q++) {
      const A = o.a[q], B = o.b[q]; if (A < 0) continue;
      if (o.used[q]) continue;
      const sA = asleep[A], sB = asleep[B];
      if (sA && sB) continue;
      if ((this.useRef && o.ref[q] > this.refMin) || o.load[q] > 0.05 || o.jn[q] > 0.05) {
        const S = sA ? A : sB && B < CAP ? B : -1;
        if (S >= 0) { this.wake(S); stats.wakeSupport++; if (this.hops > 1) (this._up || (this._up = [])).push(S); }
      }
    }
    // 補強2: 眠った物同士の接触は捨てずに持ち越す（起きた瞬間から支え合える）
    for (let q = 0; q < this.no; q++) {
      const A = o.a[q]; if (A < 0 || o.used[q]) continue;
      const B = o.b[q];
      if (B === FLOOR && (this.floorOpen || this.floorTilt > 0)) continue;
      if (!o.frozen[q] && !(asleep[A] && asleep[B])) continue;
      this._copy(q);
    }
    if (this._up && this._up.length) { this.wakeAbove(this._up, this.hops - 1, 'wakeSupport'); this._up.length = 0; }
  }
  _copy(q) {
    const k = this.nc; if (k >= MAXC) return; this.nc++;
    const c = this.c, o = this.o;
    c.a[k] = o.a[q]; c.b[k] = o.b[q]; c.key[k] = o.key[q]; c.nx[k] = o.nx[q]; c.ny[k] = o.ny[q]; c.pen[k] = o.pen[q];
    c.rax[k] = o.rax[q]; c.ray[k] = o.ray[q]; c.rbx[k] = o.rbx[q]; c.rby[k] = o.rby[q];
    c.jn[k] = o.jn[q]; c.jt[k] = o.jt[q]; c.load[k] = o.load[q]; c.ref[k] = o.ref[q]; c.fresh[k] = 0;
  }

  _solve() {
    const c = this.c, { vx, vy, w, im, ii, asleep, rest, fric } = this, nc = this.nc;
    const act = this.act || (this.act = new Int32Array(MAXC)); let na = 0;
    const plus = this.sleepMode === SLEEP_PLUS;
    for (let k = 0; k < nc; k++) {
      const A = c.a[k], B = c.b[k], sA = asleep[A], sB = asleep[B];
      c.frozen[k] = 0;
      if (sA && sB) { c.frozen[k] = 1; continue; }
      act[na++] = k;
      const imA = sA ? 0 : im[A], imB = sB ? 0 : im[B], iiA = sA ? 0 : ii[A], iiB = sB ? 0 : ii[B];
      const nx = c.nx[k], ny = c.ny[k], rax = c.rax[k], ray = c.ray[k], rbx = c.rbx[k], rby = c.rby[k];
      const rna = rax * ny - ray * nx, rnb = rbx * ny - rby * nx, rta = rax * nx + ray * ny, rtb = rbx * nx + rby * ny;
      c.mn[k] = 1 / (imA + imB + iiA * rna * rna + iiB * rnb * rnb);
      c.mt[k] = 1 / (imA + imB + iiA * rta * rta + iiB * rtb * rtb);
      const dvx = vx[B] - w[B] * rby - vx[A] + w[A] * ray, dvy = vy[B] + w[B] * rbx - vy[A] - w[A] * rax;
      const vn = dvx * nx + dvy * ny;
      let bias = c.pen[k] < 0 ? -c.pen[k] : 0;       // 少し離れている分は近づいてよい
      if (c.fresh[k] && vn < -1.6) {
        const e = rest[A] > rest[B] ? rest[A] : rest[B]; bias = e * vn;
        const s = -vn;
        if (s > this.hit[A]) this.hit[A] = s; if (B < CAP && s > this.hit[B]) this.hit[B] = s;
        if (this.onHit && s > 3) this.onHit(A, B, s);
      }
      if (this.pushV && c.pen[k] > this.pushPen) {       // 深いめり込みは、上限つきの離れる速度でほどく（はじけ飛ばさない）
        let v = (c.pen[k] - this.pushPen) * 0.2; if (v > this.pushV) v = this.pushV; if (-v < bias) bias = -v;
      }
      c.bias[k] = bias; c.mu[k] = Math.sqrt(fric[A] * fric[B]);
      c.j0[k] = c.load[k] || c.jn[k];
      const jn = c.jn[k], jt = c.jt[k], ix = nx * jn - ny * jt, iy = ny * jn + nx * jt;
      if (jn || jt) {
        if (!sA) { vx[A] -= ix * imA; vy[A] -= iy * imA; w[A] -= iiA * (rax * iy - ray * ix); }
        if (!sB) { vx[B] += ix * imB; vy[B] += iy * imB; w[B] += iiB * (rbx * iy - rby * ix); }
      }
    }
    for (let it = 0; it < this.velIters; it++) {
      for (let q = 0; q < na; q++) {
        const k = act[q], A = c.a[k], B = c.b[k], sA = asleep[A], sB = asleep[B];
        const nx = c.nx[k], ny = c.ny[k], rax = c.rax[k], ray = c.ray[k], rbx = c.rbx[k], rby = c.rby[k];
        const imA = sA ? 0 : im[A], imB = sB ? 0 : im[B], iiA = sA ? 0 : ii[A], iiB = sB ? 0 : ii[B];
        let dvx = vx[B] - w[B] * rby - vx[A] + w[A] * ray, dvy = vy[B] + w[B] * rbx - vy[A] - w[A] * rax;
        // 摩擦（接線 = (-ny, nx)）
        const vt = -dvx * ny + dvy * nx, lim = c.mu[k] * c.jn[k];
        let jt = c.jt[k] - vt * c.mt[k]; if (jt > lim) jt = lim; else if (jt < -lim) jt = -lim;
        let d = jt - c.jt[k]; c.jt[k] = jt;
        let ix = -ny * d, iy = nx * d;
        let vax = vx[A] - ix * imA, vay = vy[A] - iy * imA, wa = w[A] - iiA * (rax * iy - ray * ix);
        let vbx = vx[B] + ix * imB, vby = vy[B] + iy * imB, wb = w[B] + iiB * (rbx * iy - rby * ix);
        // 法線
        dvx = vbx - wb * rby - vax + wa * ray; dvy = vby + wb * rbx - vay - wa * rax;
        const vn = dvx * nx + dvy * ny;
        let jn = c.jn[k] - (vn + c.bias[k]) * c.mn[k]; if (jn < 0) jn = 0;
        d = jn - c.jn[k]; c.jn[k] = jn;
        ix = nx * d; iy = ny * d;
        if (!sA) { vx[A] = vax - ix * imA; vy[A] = vay - iy * imA; w[A] = wa - iiA * (rax * iy - ray * ix); }
        if (!sB) { vx[B] = vbx + ix * imB; vy[B] = vby + iy * imB; w[B] = wb + iiB * (rbx * iy - rby * ix); }
      }
    }
    // 補強3: 眠った物が「眠った時の荷重」を超える力積を受け止めたら起こす（めり込み・硬い壁化を防ぐ）
    for (let q = 0; q < na; q++) {
      const k = act[q], A = c.a[k], B = c.b[k], sA = asleep[A], sB = asleep[B];
      if (plus && B < CAP && sA !== sB) {
        const S = sA ? A : B;
        if (c.jn[k] - c.j0[k] > this.wakeImpulse * this.mass[S] || c.pen[k] > this.penWake) { this.wake(S); this.stats.wakeImpulse++; }
      }
      if (plus && this.deepStay && c.pen[k] > this.deepStay) this.counter[A] = this.counter[B] = 0; // 深くめり込んでいる間は眠らせない
      c.load[k] += (c.jn[k] - c.load[k]) * 0.1;        // 荷重の移動平均
      if (sA === sB || B >= CAP) c.ref[k] = c.load[k];   // 両方起きている間は基準も更新。片方が眠ったら基準は固定
    }
    this.stats.solved = na; this.na = na;
  }

  _positions() {
    const c = this.c, act = this.act, na = this.na, { x, y, dx, dy, im, asleep, vx, vy, list } = this, n = this.n;
    for (let k = 0; k < n; k++) { const i = list[k]; dx[i] = dy[i] = 0; }
    for (let it = 0; it < this.posIters; it++) {
      let any = 0;
      for (let q = 0; q < na; q++) {
        const k = act[q], A = c.a[k], B = c.b[k], nx = c.nx[k], ny = c.ny[k];
        // 起きたばかりの物も含め、今の状態で動ける側だけ動かす
        const imA = asleep[A] ? 0 : im[A], imB = B >= CAP || asleep[B] ? 0 : im[B], s = imA + imB; if (!s) continue;
        const mvx = (B < CAP && !asleep[B] ? vx[B] + dx[B] : 0) - (asleep[A] ? 0 : vx[A] + dx[A]);
        const mvy = (B < CAP && !asleep[B] ? vy[B] + dy[B] : 0) - (asleep[A] ? 0 : vy[A] + dy[A]);
        const pen = c.pen[k] - (mvx * nx + mvy * ny) - this.slop; if (pen <= 0) continue;
        any = 1; let p = pen * 0.35; if (p > 4) p = 4; p /= s;
        dx[A] -= nx * p * imA; dy[A] -= ny * p * imA;
        if (imB) { dx[B] += nx * p * imB; dy[B] += ny * p * imB; }
      }
      if (!any) break;
    }
    for (let k = 0; k < n; k++) { const i = list[k]; if (!asleep[i]) { x[i] += dx[i]; y[i] += dy[i]; } }
  }

  // --- 問い合わせ
  pick(x, y, tol) {
    let best = -1, bd = tol;
    for (let k = 0; k < this.n; k++) { const i = this.list[k], d = Math.hypot(this.x[i] - x, this.y[i] - y) - this.r[i]; if (d < bd) { bd = d; best = i; } }
    return best;
  }
  within(x, y, R, f) { for (let k = this.n - 1; k >= 0; k--) { const i = this.list[k], d = Math.hypot(this.x[i] - x, this.y[i] - y); if (d < R + this.r[i]) f(i, d); } }
  adjacency() {                                       // 触れている相手の一覧
    const m = new Map(), c = this.c;
    const put = (a, b) => { let s = m.get(a); if (!s) m.set(a, s = new Set()); s.add(b); };
    for (let k = 0; k < this.nc; k++) { const A = c.a[k], B = c.b[k]; if (A < 0 || B >= CAP) continue; put(A, B); put(B, A); }
    return m;
  }
  maxPenetration() {                                  // 全ペア総当たり（検査用）
    let mx = 0, sum = 0, cnt = 0;
    for (let u = 0; u < this.n; u++) for (let v = u + 1; v < this.n; v++) {
      const i = this.list[u], j = this.list[v];
      if (Math.hypot(this.x[i] - this.x[j], this.y[i] - this.y[j]) > this.r[i] + this.r[j]) continue;
      for (let p = i * 8; p < i * 8 + this.np[i]; p++) for (let q = j * 8; q < j * 8 + this.np[j]; q++) {
        const d = this.lr[p] + this.lr[q] - Math.hypot(this.wx[p] - this.wx[q], this.wy[p] - this.wy[q]);
        if (d > 0) { sum += d; cnt++; if (d > mx) mx = d; }
      }
    }
    return { max: mx, mean: cnt ? sum / cnt : 0 };
  }
}

function contactSet() {
  const I = () => new Int32Array(MAXC), F = () => new Float64Array(MAXC), U = () => new Uint8Array(MAXC);
  return { a: I(), b: I(), key: I(), nx: F(), ny: F(), pen: F(), rax: F(), ray: F(), rbx: F(), rby: F(),
    jn: F(), jt: F(), mn: F(), mt: F(), bias: F(), mu: F(), load: F(), ref: F(), j0: F(), fresh: U(), used: U(), frozen: U() };
}
export const BODY_CAP = CAP;
