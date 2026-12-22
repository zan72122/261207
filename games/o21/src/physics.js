/* ===================================================================
   生地の物理
   - 粒子 1 個 = 面積 A0 の生地。粒子は合体・分裂しても増減しないので面積は厳密に保存される
   - 密度拘束（非圧縮）＋弾塑性リンク＋発散ゼロの伸長流れ場（面積を変えずに伸ばす）
   - まとまり（blob）はリンクの連結成分。ちぎれ＝連結が切れる、合体＝連結がつながる
   =================================================================== */
const D0 = 12;                       // 粒子の基準間隔
const HR = D0 * 2.3;                 // 相互作用半径
const A0 = D0 * D0 * Math.sqrt(3) / 2; // 粒子 1 個の面積
const MAXP = 2400;
const ADJ = 10;
const CRUMB = 20;                    // これ未満のかけらは近くの生地へ戻る

function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

class Dough {
  constructor(opts) {
    this.rng = makeRng(opts.seed || 7);
    this.bounds = opts.bounds;             // {x0,x1,y0,y1}（y は奥が＋）
    this.obst = opts.obstacles || [];      // {x,y,r}
    this.n = 0;
    const F = () => new Float32Array(MAXP);
    this.x = F(); this.y = F(); this.px = F(); this.py = F();
    this.vx = F(); this.vy = F(); this.ox = F(); this.oy = F();
    this.cr = F(); this.cg = F(); this.cb = F(); this.tone = F();
    this.rho = F(); this.lam = F(); this.dx = F(); this.dy = F(); this.asx = F(); this.asy = F(); this.rx = F(); this.ry = F();
    this.gw = F();                         // つかまれている重み
    this.neck = new Uint8Array(MAXP);      // 伸びきった くびれの中央（ちぎれやすい）
    this.comp = new Int32Array(MAXP);      // blob id
    this.bi = new Int32Array(MAXP);        // blob 配列の添字
    this.adjN = new Uint8Array(MAXP);
    this.adj = new Int32Array(MAXP * ADJ);
    this.adjL = new Float32Array(MAXP * ADJ);
    this.maxPairs = MAXP * 24;
    this.pi = new Int32Array(this.maxPairs); this.pj = new Int32Array(this.maxPairs);
    const PF = () => new Float32Array(this.maxPairs);
    this.pw = PF(); this.pr = PF(); this.pdx = PF(); this.pdy = PF();
    this.lx = F(); this.ly = F(); this.gs = F(); this.sgx = F(); this.sgy = F();
    this.np = 0;
    const b = this.bounds;
    this.gx0 = b.x0 - HR * 2; this.gy0 = b.y0 - HR * 2;
    this.gw_ = Math.ceil((b.x1 - b.x0 + HR * 4) / HR) + 1;
    this.gh_ = Math.ceil((b.y1 - b.y0 + HR * 4) / HR) + 1;
    this.head = new Int32Array(this.gw_ * this.gh_);
    this.next = new Int32Array(MAXP);
    this.uf = new Int32Array(MAXP);
    this.blobs = []; this.byId = new Map(); this.nextId = 1;
    this.contact = new Map();
    this.noMerge = new Map();
    this.grabs = [];                       // {id,x,y,tx,ty,vx,vy,blob,parts[],...}
    this.tops = [];                        // 具材
    this.events = [];
    this.time = 0; this.frame = 0;
    // 六方格子での基準密度
    let rho0 = 1, g2 = 0;
    for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) {
      if (!a && !c) continue;
      const X = (a + c * 0.5) * D0, Y = c * D0 * Math.sqrt(3) / 2, r = Math.hypot(X, Y);
      if (r < HR) { const q = 1 - r / HR; rho0 += q * q; g2 += 4 * q * q; }
    }
    this.rho0 = rho0; this.g2 = g2;
    this.stats = { tears: 0, merges: 0, absorbed: 0, nanFix: 0, maxSpeed: 0 };
  }

  /* ---- 生地を置く ---- */
  spawn(cx, cy, count, col, col2) {
    count = Math.min(count, MAXP - this.n);
    if (count < CRUMB) return null;
    const pts = [], R = Math.sqrt(count * A0 / Math.PI) + D0 * 2;
    for (let c = -40; c <= 40; c++) for (let a = -60; a <= 60; a++) {
      const X = (a + (c & 1) * 0.5) * D0, Y = c * D0 * Math.sqrt(3) / 2;
      const r = Math.hypot(X, Y); if (r < R + D0) pts.push([r, X, Y]);
    }
    pts.sort((p, q) => p[0] - q[0]);
    const id = this.nextId++, start = this.n;
    for (let k = 0; k < count; k++) {
      const i = this.n++, p = pts[k];
      this.x[i] = this.px[i] = this.ox[i] = clamp(cx + p[1], this.bounds.x0, this.bounds.x1);
      this.y[i] = this.py[i] = this.oy[i] = clamp(cy + p[2], this.bounds.y0, this.bounds.y1);
      this.vx[i] = this.vy[i] = 0;
      let c = col;
      if (col2 && Math.sin(p[1] * 0.045 + p[2] * 0.03 + Math.sin(p[2] * 0.05) * 1.6) > 0.25) c = col2;
      this.cr[i] = c[0]; this.cg[i] = c[1]; this.cb[i] = c[2];
      this.tone[i] = this.rng(); this.gw[i] = 0; this.adjN[i] = 0; this.comp[i] = id;
    }
    const b = this.newBlob(id); b.born = this.time;
    for (let i = start; i < this.n; i++) for (let j = i + 1; j < this.n; j++) {
      const r = Math.hypot(this.x[i] - this.x[j], this.y[i] - this.y[j]);
      if (r < D0 * 1.3) this.link(i, j, Math.max(r, D0 * 0.8));
    }
    this.summarize();
    return b;
  }
  newBlob(id) {
    const b = { id, n: 0, x: 0, y: 0, mxx: 1, mxy: 0, myy: 1, R: 1, s: 1, area: 0, age: 0, kc: 0, err: 0, d1: 0, d2: 0,
      q1: 0, q1v: 0, q2: 0, q2v: 0, z: 1, zv: 0, round: 0, stretch: 0, elong: 1, phase: this.rng() * 6.28,
      grabbed: false, face: null, born: this.time, vx: 0, vy: 0, sleepT: 0 };
    this.blobs.push(b); this.byId.set(id, b);
    return b;
  }
  link(i, j, L) {
    if (this.adjN[i] >= ADJ || this.adjN[j] >= ADJ) return false;
    let k = i * ADJ + this.adjN[i]++; this.adj[k] = j; this.adjL[k] = L;
    k = j * ADJ + this.adjN[j]++; this.adj[k] = i; this.adjL[k] = L;
    return true;
  }
  linked(i, j) {
    const e = i * ADJ + this.adjN[i];
    for (let k = i * ADJ; k < e; k++) if (this.adj[k] === j) return true;
    return false;
  }
  dropDir(i, j) {
    const s = i * ADJ, e = s + this.adjN[i];
    for (let k = s; k < e; k++) if (this.adj[k] === j) {
      this.adj[k] = this.adj[e - 1]; this.adjL[k] = this.adjL[e - 1]; this.adjN[i]--; return;
    }
  }
  unlink(i, j) { this.dropDir(i, j); this.dropDir(j, i); }

  /* ---- まとまりを取り除く（石窯へ入るとき） ---- */
  remove(id) {
    const map = new Int32Array(this.n); let m = 0;
    for (let i = 0; i < this.n; i++) map[i] = this.comp[i] === id ? -1 : m++;
    const arrs = [this.x, this.y, this.px, this.py, this.ox, this.oy, this.vx, this.vy, this.cr, this.cg, this.cb, this.tone, this.gw, this.rx, this.ry];
    for (let i = 0; i < this.n; i++) {
      const t = map[i]; if (t < 0) continue;
      if (t !== i) {
        for (const a of arrs) a[t] = a[i];
        this.comp[t] = this.comp[i]; this.adjN[t] = this.adjN[i];
        for (let k = 0; k < ADJ; k++) { this.adj[t * ADJ + k] = this.adj[i * ADJ + k]; this.adjL[t * ADJ + k] = this.adjL[i * ADJ + k]; }
      }
    }
    this.n = m;
    for (let i = 0; i < m; i++) {
      let w = i * ADJ; const e = w + this.adjN[i];
      for (let k = i * ADJ; k < e; k++) { const t = map[this.adj[k]]; if (t >= 0) { this.adj[w] = t; this.adjL[w] = this.adjL[k]; w++; } }
      this.adjN[i] = w - i * ADJ;
    }
    for (const g of this.grabs) {
      if (g.blob === id) { g.blob = 0; g.parts.length = 0; g.dead = true; }
      else for (const p of g.parts) p.i = map[p.i];
    }
    this.grabs = this.grabs.filter(g => !g.dead);
    this.tops = this.tops.filter(t => t.blob !== id);
    this.blobs = this.blobs.filter(b => b.id !== id); this.byId.delete(id);
    for (const k of [...this.contact.keys()]) if (k.split('_').indexOf('' + id) >= 0) this.contact.delete(k);
    this.summarize();
  }

  /* ---- つかむ ---- */
  nearest(x, y, maxD) {
    let best = -1, bd = maxD * maxD;
    for (let i = 0; i < this.n; i++) {
      const dx = this.x[i] - x, dy = this.y[i] - y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  grab(pid, x, y, slack) {
    const i = this.nearest(x, y, slack || 60); if (i < 0) return null;
    const g = { pid, x, y, tx: x, ty: y, vx: 0, vy: 0, blob: this.comp[i], parts: [], cx: 1, len0: 0, ax: 0, ay: 0, sp: 0, ten: 0, t: 0 };
    // 指が生地のわずかに外なら、いちばん近い所をつかむ
    const d = Math.hypot(this.x[i] - x, this.y[i] - y);
    g.offx = d > D0 ? this.x[i] - x : 0; g.offy = d > D0 ? this.y[i] - y : 0;
    this.collect(g);
    this.grabs = this.grabs.filter(o => o.pid !== pid); this.grabs.push(g);
    return g;
  }
  collect(g) {
    const b = this.byId.get(g.blob), x = g.x + g.offx, y = g.y + g.offy;
    g.parts.length = 0;
    let rg = clamp(b.R * 0.52, D0 * 1.6, 50);
    for (let i = 0; i < this.n; i++) if (this.comp[i] === g.blob) {
      const dx = this.x[i] - x, dy = this.y[i] - y, r = Math.hypot(dx, dy);
      if (r < rg) g.parts.push({ i, dx, dy, w: 1 - 0.75 * (r / rg) * (r / rg) });
    }
    if (!g.parts.length) { const i = this.nearest(x, y, 1e4); g.parts.push({ i, dx: 0, dy: 0, w: 1 }); }
    // 中心をつかんだか、端をつかんだか
    const dc = Math.hypot(x - b.x, y - b.y);
    g.cx = 1 - sstep(0.35, 0.8, dc / Math.max(b.R, 20));
    g.ax = b.x; g.ay = b.y; g.fresh = true;
  }
  moveGrab(pid, x, y) { for (const g of this.grabs) if (g.pid === pid) { g.tx = x; g.ty = y; } }
  release(pid) {
    for (const g of this.grabs) if (g.pid === pid) {
      const b = this.byId.get(g.blob);
      if (b) { b.round = Math.max(b.round, clamp(b.elong - 1.1, 0, 1.6) * 0.32 + 0.2); this.wobble(b, g.vx, g.vy, 0.5); }
    }
    this.grabs = this.grabs.filter(g => g.pid !== pid);
  }
  wobble(b, vx, vy, amp) {
    const s = Math.hypot(vx, vy); const a = Math.atan2(vy, vx), k = clamp(s / 900, 0, 1) * amp;
    b.q1v += Math.cos(2 * a) * k * 7; b.q2v += Math.sin(2 * a) * k * 7; b.zv += k * 3;
  }
  poke(b, x, y) {          // タップ：ぽよん＋丸まる
    const a = Math.atan2(b.y - y, b.x - x);
    b.q1v += Math.cos(2 * a) * 5.5; b.q2v += Math.sin(2 * a) * 5.5; b.zv -= 7; b.round = Math.max(b.round, 2.2);
  }

  /* ---- 近傍 ---- */
  buildPairs() {
    const n = this.n, x = this.x, y = this.y, head = this.head, next = this.next, W = this.gw_, H = this.gh_;
    head.fill(-1);
    for (let i = 0; i < n; i++) {
      const cx = clamp(((x[i] - this.gx0) / HR) | 0, 0, W - 1), cy = clamp(((y[i] - this.gy0) / HR) | 0, 0, H - 1);
      const c = cy * W + cx; next[i] = head[c]; head[c] = i;
    }
    let np = 0; const pi = this.pi, pj = this.pj, max = this.maxPairs, h2 = HR * HR;
    for (let cy = 0; cy < H; cy++) for (let cx = 0; cx < W; cx++) {
      for (let i = head[cy * W + cx]; i >= 0; i = next[i]) {
        const xi = x[i], yi = y[i];
        for (let j = next[i]; j >= 0; j = next[j]) {
          const dx = x[j] - xi, dy = y[j] - yi; if (dx * dx + dy * dy < h2 && np < max) { pi[np] = i; pj[np++] = j; }
        }
        for (let k = 0; k < 4; k++) {
          const nx = cx + (k === 0 ? 1 : k - 2), ny = cy + (k === 0 ? 0 : 1);
          if (nx < 0 || nx >= W || ny >= H) continue;
          for (let j = head[ny * W + nx]; j >= 0; j = next[j]) {
            const dx = x[j] - xi, dy = y[j] - yi; if (dx * dx + dy * dy < h2 && np < max) { pi[np] = i; pj[np++] = j; }
          }
        }
      }
    }
    this.np = np;
  }

  /* ---- 1 フレーム（1/60 秒固定） ---- */
  step() {
    const SUB = 2, dt = 1 / 60 / SUB;
    this.time += 1 / 60; this.frame++;
    this.ox.set(this.x.subarray(0, this.n)); this.oy.set(this.y.subarray(0, this.n));
    this.updateBlobModes(1 / 60); this.roundFlow();
    for (let s = 0; s < SUB; s++) this.substep(dt);
    this.updateLinks();
    this.components();
    this.advectTops();
    this.sanity();
  }

  updateBlobModes(dt) {
    for (const b of this.blobs) {
      b.age += dt;
      const w2 = 190, c = 5.2;                       // ぽよんの固有振動
      b.q1v += (-w2 * b.q1 - c * b.q1v) * dt; b.q2v += (-w2 * b.q2 - c * b.q2v) * dt;
      b.q1v = clamp(b.q1v, -9, 9); b.q2v = clamp(b.q2v, -9, 9);
      b.q1 += b.q1v * dt; b.q2 += b.q2v * dt;
      b.zv += (-170 * (b.z - 1) - 6 * b.zv) * dt; b.zv = clamp(b.zv, -9, 9); b.z = clamp(b.z + b.zv * dt, 0.55, 1.6);
      b.round = Math.max(0, b.round - dt * 0.9);
      b.grabbed = false; b.pull = 0;
    }
    for (const g of this.grabs) {
      const b = this.byId.get(g.blob); if (!b) continue; b.grabbed = true;
    }
  }

  /* ---- 丸まり：スライス最適輸送。いろいろな向きに並べ替えて「同じ面積の円」へ滑らかに流す ---- */
  roundFlow() {
    const n = this.n, x = this.x, y = this.y, bl = this.blobs, rx = this.rx, ry = this.ry;
    const lists = bl.map(() => []); for (let i = 0; i < n; i++) { const k = this.bi[i]; if (lists[k]) lists[k].push(i); }
    const Q = this.discQ || (this.discQ = (() => { const t = new Float32Array(513); let u = -1; for (let k = 0; k <= 512; k++) { const p = k / 512; while (u < 1 && 0.5 + (u * Math.sqrt(Math.max(0, 1 - u * u)) + Math.asin(clamp(u, -1, 1))) / Math.PI < p) u += 0.0005; t[k] = clamp(u, -1, 1); } return t; })());
    const pr = this.prj || (this.prj = new Float32Array(MAXP));
    bl.forEach((b, k) => {
      const L = lists[k], m = L.length;
      if (!b.kc || m < CRUMB) { b.err += (1 - b.err) * (b.grabbed ? 0.12 : 0); for (const i of L) { rx[i] *= 0.6; ry[i] *= 0.6; } return; }
      let err = 0; const K = b.soft > 0.1 ? 4 : 1, keep = K === 1 ? 0.85 : 0.5; for (const i of L) { rx[i] *= keep; ry[i] *= keep; }
      for (let q = 0; q < K; q++) {
        this.ga = ((this.ga || 0) + 2.39996323) % 6.2831853; const cx = Math.cos(this.ga), cy = Math.sin(this.ga);
        for (const i of L) pr[i] = (x[i] - b.x) * cx + (y[i] - b.y) * cy;
        L.sort((p, r) => pr[p] - pr[r]);
        for (let j = 0; j < m; j++) { const i = L[j], t = Q[((j + 0.5) / m * 512) | 0] * (b.R - 3) , d = clamp((t - pr[i]) * b.kc, -520, 520) * 2 * (1 - keep) / K; rx[i] += d * cx; ry[i] += d * cy; const f = t - pr[i]; err += f * f; }
      }
      if (b.suck) { const ux = clamp((b.suck.x - b.x) * 9, -420, 420) * 0.5, uy = clamp((b.suck.y - b.y) * 9, -420, 420) * 0.5; for (const i of L) { rx[i] += ux; ry[i] += uy; } }   // 窯の口へ吸いよせられる
      b.err += (Math.sqrt(err / (m * K)) / b.R - b.err) * 0.2;       // 円からのずれ（0 = まんまる）
    });
  }

  substep(dt) {
    const n = this.n, x = this.x, y = this.y, px = this.px, py = this.py, vx = this.vx, vy = this.vy, gw = this.gw;
    const blobs = this.blobs, bi = this.bi;
    gw.fill(0, 0, n); this.neck.fill(0, 0, n);

    /* 指：少し遅れて追う。速すぎる指でも破綻しない */
    for (const g of this.grabs) {
      let ex = g.tx - g.x, ey = g.ty - g.y;
      const wantx = ex * 16, wanty = ey * 16, m = Math.hypot(wantx, wanty), cap = 1500, k = m > cap ? cap / m : 1;
      g.vx += (wantx * k - g.vx) * Math.min(1, dt * 40); g.vy += (wanty * k - g.vy) * Math.min(1, dt * 40);
      g.x += g.vx * dt; g.y += g.vy * dt; g.t += dt;
      g.sp += (Math.hypot(g.vx, g.vy) - g.sp) * Math.min(1, dt * 14);
    }

    /* 基本：台との摩擦、ぽよん振動、丸まり、呼吸。どれも発散ゼロのアフィン流れ */
    for (let i = 0; i < n; i++) {
      const b = blobs[bi[i]]; if (!b) continue;
      const rx = x[i] - b.x, ry = y[i] - b.y;
      let f = b.grabbed ? 7 : 9;
      const damp = Math.exp(-f * dt);
      let ux = vx[i] * damp, uy = vy[i] * damp;
      // 振動と呼吸
      const br = Math.sin(this.time * 1.7 + b.phase) * 0.018;
      const w1 = b.q1v * 0.16 + br, w2 = b.q2v * 0.16;
      let ax = w1 * rx + w2 * ry, ay = w2 * rx - w1 * ry;
      ax += this.rx[i]; ay += this.ry[i];              // 丸まり
      this.dx[i] = ax; this.dy[i] = ay; this.asx[i] = ax; this.asy[i] = ay;
      vx[i] = ux; vy[i] = uy;
    }

    /* 引き伸ばし：指と、残る側（アンカー）を結ぶ軸に沿った面積保存の伸長流れ */
    for (const g of this.grabs) {
      const b = this.byId.get(g.blob); if (!b) continue;
      const other = this.grabs.find(o => o !== g && o.blob === g.blob);
      const gx = g.x + g.offx, gy = g.y + g.offy;
      // アンカー＝指の動きの後ろ側にある、あまり動いていない生地の重心
      const sp = Math.hypot(g.vx, g.vy);
      const dirx = sp > 20 ? g.vx / sp : (gx - g.ax), diry = sp > 20 ? g.vy / sp : (gy - g.ay);
      let sw = 0, sx = 0, sy = 0;
      if (other) { sx = other.x + other.offx; sy = other.y + other.offy; sw = 1; }
      else for (let i = 0; i < n; i++) if (blobs[bi[i]] === b) {
        const s2 = vx[i] * vx[i] + vy[i] * vy[i];
        const back = -((x[i] - gx) * dirx + (y[i] - gy) * diry);
        const d = Math.hypot(x[i] - gx, y[i] - gy);
        const w = (0.03 + clamp(back / (b.R + 1), 0, 1.5)) * (1 / (1 + s2 / 4000)) * (0.2 + d / b.R);
        sw += w; sx += w * x[i]; sy += w * y[i];
      }
      if (sw > 0) {
        const k = g.fresh ? 1 : Math.min(1, dt * 7);
        g.ax += (sx / sw - g.ax) * k; g.ay += (sy / sw - g.ay) * k; g.fresh = false;
      }
      let axx = gx - g.ax, axy = gy - g.ay; const L = Math.max(Math.hypot(axx, axy), 1);
      axx /= L; axy /= L;
      const Le = Math.max(L, b.R * 0.75);
      const ext = L / b.R;                              // どれだけ伸びたか
      g.ext = ext;
      // 中心をつかむ→伸びきったら全体がついて来る／端をつかむ→伸び続けて ちぎれる
      const slipC = sstep(0.55, 1.9, ext), slipE = 0.25 * sstep(1.2, 4.0, ext) * (1 - sstep(250, 900, sp));
      let slip = other ? 0 : lerp(slipE, slipC, g.cx);
      const vpar = g.vx * axx + g.vy * axy, vper = -g.vx * axy + g.vy * axx;
      const slipP = other ? 0 : Math.max(slip, 0.12);
      for (let i = 0; i < n; i++) if (blobs[bi[i]] === b) {
        const rx = x[i] - g.ax, ry = y[i] - g.ay;
        const s = (rx * axx + ry * axy) / Le, t = -rx * axy + ry * axx;
        let q = clamp(s, 0, 1), G = q * q * (3 - 2 * q), Gp = 6 * q * (1 - q);
        if (vpar < 0) { Gp *= 0.7; }
        const ua = vpar * (slip + (1 - slip) * G);
        const ul = -vpar * (1 - slip) * Gp / Le * t;
        const up = vper * (slipP + (1 - slipP) * G);
        const tx_ = ua * axx - (ul + up) * axy, ty_ = ua * axy + (ul + up) * axx;
        const mix = 0.62;
        vx[i] += (tx_ - vx[i]) * mix; vy[i] += (ty_ - vy[i]) * mix;
        if (ext > 3.4 && q > 0.36 && q < 0.7) this.neck[i] = 1;
        this.dx[i] = this.asx[i] *= 0.25; this.dy[i] = this.asy[i] *= 0.25;
      }
      for (const p of g.parts) {
        const i = p.i; gw[i] = Math.max(gw[i], p.w);
        const k = 24 * p.w, ex = gx + p.dx - x[i], ey = gy + p.dy - y[i];
        const tx_ = g.vx + clamp(ex * k, -900, 900), ty_ = g.vy + clamp(ey * k, -900, 900), m = 0.8 * p.w;
        vx[i] += (tx_ - vx[i]) * m; vy[i] += (ty_ - vy[i]) * m;
      }
      const pullV = Math.max(0, vpar) * (1 - slip);
      g.ten += (pullV - g.ten) * Math.min(1, dt * 18);
      b.pull = Math.max(b.pull || 0, g.ten);
    }

    /* かけらは近くの生地へ吸い寄せられる */
    for (const b of blobs) if (b.n < CRUMB && !b.grabbed && b.home !== undefined && b.home >= 0) {
      const hx = b.hx - b.x, hy = b.hy - b.y, d = Math.hypot(hx, hy) || 1, v = 330;
      for (let i = 0; i < n; i++) if (blobs[bi[i]] === b) { vx[i] += (hx / d * v - vx[i]) * 0.2; vy[i] += (hy / d * v - vy[i]) * 0.2; }
    }

    /* 予測位置 */
    let ms = 0;
    for (let i = 0; i < n; i++) {
      const s2 = vx[i] * vx[i] + vy[i] * vy[i];
      if (s2 > 1700 * 1700) { const k = 1700 / Math.sqrt(s2); vx[i] *= k; vy[i] *= k; }
      if (s2 > ms) ms = s2;
      px[i] = x[i]; py[i] = y[i];
      x[i] += (vx[i] + this.dx[i]) * dt; y[i] += (vy[i] + this.dy[i]) * dt;
    }
    this.stats.maxSpeed = Math.max(this.stats.maxSpeed, Math.sqrt(ms));

    this.buildPairs();
    this.solveLinks();
    for (let it = 0; it < 3; it++) this.solveDensity();
    this.walls();

    /* 速度の更新と粘性 */
    const inv = 1 / dt;
    for (let i = 0; i < n; i++) {
      vx[i] = (x[i] - px[i]) * inv - this.asx[i]; vy[i] = (y[i] - py[i]) * inv - this.asy[i];
      const ax = this.asx[i], ay = this.asy[i], a2 = ax * ax + ay * ay;      // 補助流れを打ち消す向きの速度は残さない
      if (a2 > 4) { const d = vx[i] * ax + vy[i] * ay; if (d < 0) { const k = d / a2; vx[i] -= ax * k; vy[i] -= ay * k; } }
    }
    this.viscosity();
    for (let i = 0; i < n; i++) {   // 静止摩擦：ごく遅い動きは止める
      const s2 = vx[i] * vx[i] + vy[i] * vy[i];
      if (s2 < 36) { vx[i] *= 0.7; vy[i] *= 0.7; }
    }
  }

  solveLinks() {
    const n = this.n, x = this.x, y = this.y, adj = this.adj, adjL = this.adjL, adjN = this.adjN;
    for (let i = 0; i < n; i++) {
      const s = i * ADJ, e = s + adjN[i], bb = this.blobs[this.bi[i]];
      const k = bb && bb.soft > 0 ? 0.10 * (1 - 0.94 * bb.soft) : 0.10;    // 丸まる間は やわらかく
      for (let a = s; a < e; a++) {
        const j = adj[a]; if (j < i) continue;
        const dx = x[j] - x[i], dy = y[j] - y[i], r = Math.sqrt(dx * dx + dy * dy) + 1e-3;
        const c = clamp((r - adjL[a]) * k, -2, 2) / r;
        x[i] += dx * c; y[i] += dy * c; x[j] -= dx * c; y[j] -= dy * c;
      }
    }
  }

  solveDensity() {
    const n = this.n, np = this.np, x = this.x, y = this.y, pi = this.pi, pj = this.pj, pw = this.pw, pdx = this.pdx, pdy = this.pdy, pr = this.pr;
    const rho = this.rho, lam = this.lam, comp = this.comp, ddx = this.lx, ddy = this.ly, g2 = this.gs, sgx = this.sgx, sgy = this.sgy;
    const H2 = HR * HR, iH = 1 / HR;
    for (let i = 0; i < n; i++) { rho[i] = 1; ddx[i] = 0; ddy[i] = 0; g2[i] = 0; sgx[i] = 0; sgy[i] = 0; }
    for (let p = 0; p < np; p++) {
      const i = pi[p], j = pj[p], dx = x[j] - x[i], dy = y[j] - y[i], r2 = dx * dx + dy * dy;
      if (r2 >= H2) { pw[p] = 0; continue; }
      const r = Math.sqrt(r2) + 1e-4, ir = 1 / r, q = 1 - r * iH, nx = dx * ir, ny = dy * ir;
      pw[p] = q; pr[p] = r; pdx[p] = nx; pdy[p] = ny;
      const w = q * q, gx = 2 * q * nx, gy = 2 * q * ny, gg = 4 * w; rho[i] += w; rho[j] += w;
      sgx[i] += gx; sgy[i] += gy; sgx[j] -= gx; sgy[j] -= gy; g2[i] += gg; g2[j] += gg;
    }
    const r0 = this.rho0, gmin = this.g2 * 0.5;
    for (let i = 0; i < n; i++) {
      let C = rho[i] / r0 - 1;
      if (C < 0) C = (C < -0.42 ? -0.42 : C) * 0.22;       // 凝集（表面張力）
      let d = g2[i] + sgx[i] * sgx[i] + sgy[i] * sgy[i]; if (d < gmin) d = gmin;
      lam[i] = -C * r0 / (d + 0.5);
    }
    const near = D0 * 0.62, sc = 2 * HR;
    for (let p = 0; p < np; p++) {
      const q = pw[p]; if (q <= 0) continue;
      const i = pi[p], j = pj[p]; let l = lam[i] + lam[j];
      if (l > 0 && comp[i] !== comp[j]) l = 0;             // まだ合体していない生地どうしは押し合うだけ
      let c = l * sc * q; const r = pr[p];
      if (r < near) c -= (near - r) * 0.18;                // 粒子の重なり防止
      if (c < -3.5) c = -3.5; else if (c > 1.6) c = 1.6;
      const cx = pdx[p] * c, cy = pdy[p] * c;
      ddx[i] += cx; ddy[i] += cy; ddx[j] -= cx; ddy[j] -= cy;
    }
    for (let i = 0; i < n; i++) {
      const a = ddx[i], b = ddy[i];
      x[i] += a > 5 ? 5 : a < -5 ? -5 : a; y[i] += b > 5 ? 5 : b < -5 ? -5 : b;
    }
  }

  viscosity() {
    const np = this.np, pi = this.pi, pj = this.pj, pw = this.pw, vx = this.vx, vy = this.vy, n = this.n, comp = this.comp;
    const ax = this.lx, ay = this.ly; for (let i = 0; i < n; i++) ax[i] = ay[i] = 0;
    const c = 0.42 / this.rho0;
    for (let p = 0; p < np; p++) {
      const q = pw[p]; if (q <= 0) continue; const i = pi[p], j = pj[p]; if (comp[i] !== comp[j]) continue;
      const w = q * c, dx = (vx[j] - vx[i]) * w, dy = (vy[j] - vy[i]) * w;
      ax[i] += dx; ay[i] += dy; ax[j] -= dx; ay[j] -= dy;
    }
    for (let i = 0; i < n; i++) { vx[i] += ax[i]; vy[i] += ay[i]; }
  }

  walls() {
    const n = this.n, x = this.x, y = this.y, b = this.bounds, ob = this.obst;
    for (let i = 0; i < n; i++) {
      const xl = this.xlim(y[i]);
      if (x[i] < -xl) x[i] += (-xl - x[i]) * 0.5; else if (x[i] > xl) x[i] += (xl - x[i]) * 0.5;
      if (y[i] < b.y0) y[i] += (b.y0 - y[i]) * 0.5; else if (y[i] > b.y1) y[i] += (b.y1 - y[i]) * 0.5;
      x[i] = clamp(x[i], b.x0 - 30, b.x1 + 30); y[i] = clamp(y[i], b.y0 - 30, b.y1 + 30);
      for (const o of ob) {
        const dx = x[i] - o.x, dy = y[i] - o.y, r2 = dx * dx + dy * dy;
        if (r2 < o.r * o.r) { const r = Math.sqrt(r2) || 1, k = (o.r - r) * 0.5 / r; x[i] += dx * k; y[i] += dy * k; }
      }
    }
  }

  xlim(y) {                             // 台の横幅（奥行きごとの折れ線）。ボウルの裏へ回り込まない
    const e = this.bounds.edge; if (!e) return this.bounds.x1; if (y <= e[0][0]) return e[0][1];
    for (let k = 1; k < e.length; k++) if (y <= e[k][0]) { const a = e[k - 1], b = e[k]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); }
    return e[e.length - 1][1];
  }

  /* ---- リンク：塑性流動・切断・生成 ---- */
  updateLinks() {
    const n = this.n, x = this.x, y = this.y, adj = this.adj, adjL = this.adjL, adjN = this.adjN, comp = this.comp;
    for (let i = 0; i < n; i++) {
      const bb = this.blobs[this.bi[i]], sf = bb ? bb.soft || 0 : 0;
      for (let a = i * ADJ; a < i * ADJ + adjN[i]; a++) {
        const j = adj[a], ux = x[j] - x[i], uy = y[j] - y[i], r = Math.sqrt(ux * ux + uy * uy); let L = adjL[a];
        const e = r - L, yl = 0.08 * L;
        if (j > i) {                                   // 色はゆっくりなじむ（混ぜるほど やわらかなマーブルに）
          const m = 0.0009 + Math.min(0.006, (Math.abs(this.vx[i] - this.vx[j]) + Math.abs(this.vy[i] - this.vy[j])) * 0.00004);
          let d = (this.cr[j] - this.cr[i]) * m; this.cr[i] += d; this.cr[j] -= d; d = (this.cg[j] - this.cg[i]) * m; this.cg[i] += d; this.cg[j] -= d; d = (this.cb[j] - this.cb[i]) * m; this.cb[i] += d; this.cb[j] -= d;
        }
        if (e > yl) L += (e - yl) * 0.16; else if (e < -yl) L += (e + yl) * 0.16;
        L += (D0 - L) * 0.012;
        adjL[a] = clamp(L, D0 * 0.75, D0 * 1.7);
        if (r > D0 * (bb && bb.suck ? 3 : this.neck[i] > 0 ? 1.68 : 2.05 - 0.5 * sf) && i < j) { this.unlink(i, j); a--; }
      }
    }
    // 新しいリンク／別の生地どうしの接触
    const pi = this.pi, pj = this.pj, touch = new Map();
    for (let p = 0; p < this.np; p++) {
      if (this.pw[p] <= 0) continue;
      const i = pi[p], j = pj[p], dx = x[j] - x[i], dy = y[j] - y[i], r2 = dx * dx + dy * dy;
      if (comp[i] === comp[j]) { if (r2 < D0 * D0 * 1.9 && !this.linked(i, j)) this.link(i, j, Math.sqrt(r2)); }
      else if (r2 < D0 * D0 * 1.75) {
        const a = Math.min(comp[i], comp[j]), b = Math.max(comp[i], comp[j]), k = a + '_' + b;
        const t = touch.get(k); const rel = Math.hypot(this.vx[i] - this.vx[j], this.vy[i] - this.vy[j]);
        if (t) { t.c++; t.rel = Math.max(t.rel, rel); t.p.push(i, j); } else touch.set(k, { a, b, c: 1, rel, p: [i, j] });
      }
    }
    for (const [k, t] of touch) {
      const A = this.byId.get(t.a), B = this.byId.get(t.b); if (!A || !B || ((A.suck || B.suck) && A.n >= CRUMB && B.n >= CRUMB)) continue;
      const nm = this.noMerge.get(k); if (nm && nm > this.time) continue;
      const crumb = A.n < CRUMB || B.n < CRUMB;
      const press = (this.contact.get(k) || 0) + 1 / 60 * (1 + t.rel / 120);
      if (press > 0.22 || crumb) {
        for (let q = 0; q < t.p.length; q += 2) if (!this.linked(t.p[q], t.p[q + 1])) this.link(t.p[q], t.p[q + 1], D0);
        this.contact.delete(k);
      } else this.contact.set(k, press);
    }
    for (const k of [...this.contact.keys()]) if (!touch.has(k)) { const v = this.contact.get(k) - 0.02; if (v <= 0) this.contact.delete(k); else this.contact.set(k, v); }
    if (this.frame % 240 === 0) for (const [k, t] of [...this.noMerge]) if (t < this.time) this.noMerge.delete(k);
  }

  find(i) { const u = this.uf; while (u[i] !== i) { u[i] = u[u[i]]; i = u[i]; } return i; }

  /* ---- 連結成分から まとまり を更新し、ちぎれ・合体を知らせる ---- */
  components() {
    const n = this.n, uf = this.uf, comp = this.comp;
    for (let i = 0; i < n; i++) uf[i] = i;
    for (let i = 0; i < n; i++) for (let a = i * ADJ, e = a + this.adjN[i]; a < e; a++) {
      const j = this.adj[a]; if (j > i) { const p = this.find(i), q = this.find(j); if (p !== q) uf[p] = q; }
    }
    const cl = new Map();
    for (let i = 0; i < n; i++) {
      const r = this.find(i); let c = cl.get(r); if (!c) { c = { n: 0, by: new Map(), sx: 0, sy: 0 }; cl.set(r, c); }
      c.n++; c.sx += this.x[i]; c.sy += this.y[i]; c.by.set(comp[i], (c.by.get(comp[i]) || 0) + 1);
    }
    // 旧 id ごとに いちばん大きい かたまりが id を引き継ぐ
    const owner = new Map();
    for (const [r, c] of cl) for (const [id, m] of c.by) { const o = owner.get(id); if (!o || m > o.m) owner.set(id, { r, m }); }
    const ev = [], oldS = new Map(); for (const b of this.blobs) oldS.set(b.id, b);
    let changed = false;
    for (const [r, c] of cl) {
      let best = 0, bm = 0;
      for (const [id, m] of c.by) if (owner.get(id).r === r && m > bm) { bm = m; best = id; }
      if (!best) {                                     // ちぎれて生まれた新しい生地
        let from = 0, fm = 0; for (const [id, m] of c.by) if (m > fm) { fm = m; from = id; }
        const src = oldS.get(from), b = this.newBlob(this.nextId++); best = b.id; changed = true;
        if (src) { b.s = src.s; b.round = 1.3; src.round = Math.max(src.round, 1.3); }
        const X = c.sx / c.n, Y = c.sy / c.n;
        this.noMerge.set(Math.min(from, best) + '_' + Math.max(from, best), this.time + 0.7);
        if (c.n >= CRUMB && src && src.n - c.n >= CRUMB) {
          const o = cl.get(owner.get(from).r), ox = o.sx / o.n, oy = o.sy / o.n;
          const a = Math.atan2(Y - oy, X - ox);
          b.q1v -= Math.cos(2 * a) * 6; b.q2v -= Math.sin(2 * a) * 6; src.q1v -= Math.cos(2 * a) * 6; src.q2v -= Math.sin(2 * a) * 6; b.zv += 3; src.zv += 3;
          this.stats.tears++;
          ev.push({ type: 'tear', a: from, b: best, x: this.neckX || (X + ox) / 2, y: this.neckY || (Y + oy) / 2, n: c.n });
        }
      } else for (const [id, m] of c.by) if (id !== best && owner.get(id).r === r) {
        const A = oldS.get(best), B = oldS.get(id); changed = true;
        if (B && B.n >= CRUMB && m >= CRUMB) {
          this.stats.merges++;
          const a = Math.atan2(B.y - A.y, B.x - A.x);
          A.q1v += Math.cos(2 * a) * 6; A.q2v += Math.sin(2 * a) * 6; A.zv += 5; A.round = Math.max(A.round, 1.6);
          ev.push({ type: 'merge', a: best, b: id, x: (A.x * B.n + B.x * A.n) / (A.n + B.n), y: (A.y * B.n + B.y * A.n) / (A.n + B.n), n: c.n });
        } else { this.stats.absorbed++; ev.push({ type: 'crumb', a: best, b: id, x: B ? B.x : 0, y: B ? B.y : 0 }); }
      }
      c.id = best;
    }
    if (changed || this.frame % 30 === 0) {
      for (let i = 0; i < n; i++) comp[i] = cl.get(this.find(i)).id;
      const live = new Set([...cl.values()].map(c => c.id));
      this.blobs = this.blobs.filter(b => { if (live.has(b.id)) return true; this.byId.delete(b.id); return false; });
      for (const g of this.grabs) if (g.parts.length) {
        const cnt = new Map(); for (const p of g.parts) cnt.set(comp[p.i], (cnt.get(comp[p.i]) || 0) + 1);
        let best = 0, bm = 0; for (const [id, m] of cnt) if (m > bm) { bm = m; best = id; }
        if (best !== g.blob || ev.some(e => (e.type === 'merge') && (e.a === best || e.b === best))) {
          g.blob = best; g.parts = g.parts.filter(p => comp[p.i] === best); g.regrab = true;
        }
        else if (ev.some(e => e.type === 'tear' && (e.a === best || e.b === best))) { g.regrab = true; }
      }
    }
    this.summarize();
    for (const g of this.grabs) if (g.regrab) {        // ちぎれた・くっついた後の持ち直し
      g.regrab = false; const b = this.byId.get(g.blob); if (!b) continue;
      const dc = Math.hypot(g.x + g.offx - b.x, g.y + g.offy - b.y);
      g.cx = 1 - sstep(0.6, 1.1, dc / Math.max(b.R, 20)); g.fresh = true;
      if (b.n < 60) g.cx = Math.max(g.cx, 0.8);
    }
    for (const e of ev) this.events.push(e);
  }

  summarize() {
    const bl = this.blobs, idx = new Map(); bl.forEach((b, k) => { idx.set(b.id, k); b.n = 0; b.sx = b.sy = b.a = b.b = b.c = b.svx = b.svy = 0; });
    const n = this.n, x = this.x, y = this.y;
    for (let i = 0; i < n; i++) { const k = idx.get(this.comp[i]); this.bi[i] = k; const b = bl[k]; b.n++; b.sx += x[i]; b.sy += y[i]; b.svx += this.vx[i]; b.svy += this.vy[i]; }
    for (const b of bl) { b.x = b.sx / b.n; b.y = b.sy / b.n; b.vx = b.svx / b.n; b.vy = b.svy / b.n; b.R = Math.sqrt(b.n * A0 / Math.PI); }
    for (let i = 0; i < n; i++) { const b = bl[this.bi[i]], dx = x[i] - b.x, dy = y[i] - b.y; b.a += dx * dx; b.b += dx * dy; b.c += dy * dy; }
    for (const b of bl) {
      const t = (b.a + b.c) || 1; b.d1 = (b.a - b.c) / t; b.d2 = 2 * b.b / t;
      const an = Math.min(Math.hypot(b.d1, b.d2), 0.995); b.elong = Math.sqrt((1 + an) / (1 - an));
      b.ang = 0.5 * Math.atan2(b.d2, b.d1);
      const ro = Math.min(b.round, 1.5); b.soft = b.suck ? 1 : b.grabbed ? 0 : clamp(ro * 1.6, 0, 1) * (b.elong > 1.12 || b.round > 0.4 ? 1 : 0);
      b.kc = b.suck ? 15 : b.grabbed ? 0 : 0.07 + 7 * ro;
      if (b.n < CRUMB) {
        let bd = 1e9, h = -1;
        for (let i = 0; i < n; i++) if (bl[this.bi[i]] !== b && bl[this.bi[i]].n >= CRUMB) { const d = Math.hypot(x[i] - b.x, y[i] - b.y); if (d < bd) { bd = d; h = i; } }
        b.home = b.age > 0.35 ? h : -1; if (h >= 0) { b.hx = x[h]; b.hy = y[h]; }
      }
    }
  }

  /* ---- 具材：まわりの粒子の動きに乗って運ばれる ---- */
  addTop(type, x, y, r, extra) {
    const t = Object.assign({ type, x, y, r, vx: 0, vy: 0, blob: 0, rot: this.rng() * 6.28, seed: this.rng(), age: 0, sink: 0 }, extra || {});
    this.tops.push(t); return t;
  }
  advectTops() {
    const n = this.n, x = this.x, y = this.y, ox = this.ox, oy = this.oy, R = D0 * 2.2, R2 = R * R;
    const W = this.gw_, H = this.gh_, tops = this.tops;
    // 近傍格子を今の位置で作り直す
    const head = this.head, next = this.next; head.fill(-1);
    for (let i = 0; i < n; i++) { const c = clamp(((y[i] - this.gy0) / HR) | 0, 0, H - 1) * W + clamp(((x[i] - this.gx0) / HR) | 0, 0, W - 1); next[i] = head[c]; head[c] = i; }
    for (const t of tops) {
      t.age += 1 / 60;
      if (t.held) { t.blob = 0; continue; }
      const cx = clamp(((t.x - this.gx0) / HR) | 0, 0, W - 1), cy = clamp(((t.y - this.gy0) / HR) | 0, 0, H - 1);
      let sw = 0, dx = 0, dy = 0, gx = 0, gy = 0, rot = 0, near = -1, nd = 1e9; const cnt = new Map();
      for (let b = Math.max(0, cy - 1); b <= Math.min(H - 1, cy + 1); b++) for (let a = Math.max(0, cx - 1); a <= Math.min(W - 1, cx + 1); a++)
        for (let i = head[b * W + a]; i >= 0; i = next[i]) {
          if (t.blob && this.byId.has(t.blob) && this.comp[i] !== t.blob) continue;
          const ux = ox[i] - t.x, uy = oy[i] - t.y, d2 = ux * ux + uy * uy;
          if (d2 < nd) { nd = d2; near = i; }
          if (d2 > R2) continue; const w = (1 - d2 / R2) * (1 - d2 / R2);
          const mx = x[i] - ox[i], my = y[i] - oy[i];
          sw += w; dx += w * mx; dy += w * my; gx += w * ux; gy += w * uy; rot += w * (ux * my - uy * mx) / (d2 + 60);
          cnt.set(this.comp[i], (cnt.get(this.comp[i]) || 0) + w);
        }
      if (t.blob) {
        if (!this.byId.has(t.blob) || sw === 0) {        // まとまりが変わった → いちばん近い生地へ付け替える
          const i = this.nearest(t.x, t.y, 90); t.blob = 0;
          if (i >= 0) { t.blob = this.comp[i]; t.x += (x[i] - t.x) * 0.5; t.y += (y[i] - t.y) * 0.5; t.lost = 0; }
          continue;
        }
        t.x += dx / sw; t.y += dy / sw; t.rot += clamp(rot / sw, -0.2, 0.2);
        // 縁から落ちないように、密な方へそっと寄せる
        const full = 4.6; if (sw < full) { const k = (1 - sw / full) * 0.22; t.x += gx / sw * k; t.y += gy / sw * k; }
        t.sink += (1 - t.sink) * 0.08;
      } else if (sw > 0.9 && !(t.fly > 0)) {             // 台の上の具材に生地が触れた → くっつく
        let best = 0, bm = 0; for (const [id, m] of cnt) if (m > bm && this.byId.get(id).n >= CRUMB) { bm = m; best = id; }
        if (best) { t.blob = best; t.vx = t.vy = 0; this.events.push({ type: 'stick', top: t, x: t.x, y: t.y }); }
      } else if (!(t.fly > 0)) {                         // 台の上をころころ
        t.vx *= 0.955; t.vy *= 0.955; t.x += t.vx / 60; t.y += t.vy / 60;
        t.rot += (t.vx - t.vy) / 60 / t.r * 0.7; t.sink *= 0.9;
        const b = this.bounds;
        const xl = this.xlim(t.y) - t.r;
        if (t.x < -xl) { t.x = -xl; t.vx = Math.abs(t.vx) * 0.6; } if (t.x > xl) { t.x = xl; t.vx = -Math.abs(t.vx) * 0.6; }
        if (t.y < b.y0 + t.r) { t.y = b.y0 + t.r; t.vy = Math.abs(t.vy) * 0.6; } if (t.y > b.y1 - t.r) { t.y = b.y1 - t.r; t.vy = -Math.abs(t.vy) * 0.6; }
        for (const o of this.obst) { const ex = t.x - o.x, ey = t.y - o.y, d = Math.hypot(ex, ey) || 1, m = o.r + t.r; if (d < m) { t.x = o.x + ex / d * m; t.y = o.y + ey / d * m; const vn = (t.vx * ex + t.vy * ey) / d; if (vn < 0) { t.vx -= 1.6 * vn * ex / d; t.vy -= 1.6 * vn * ey / d; } } }
      }
    }
    // 具材どうしは重ならない
    for (let a = 0; a < tops.length; a++) { const p = tops[a]; if (p.held || p.fly > 0) continue;
      for (let b = a + 1; b < tops.length; b++) { const q = tops[b]; if (q.held || q.fly > 0) continue;
        const dx = q.x - p.x, dy = q.y - p.y, m = (p.r + q.r) * 0.88, d2 = dx * dx + dy * dy;
        if (d2 < m * m && (p.blob === q.blob)) { const d = Math.sqrt(d2) || 0.01, k = (m - d) * 0.16 / d, ex = dx * k || 0.1, ey = dy * k || 0.1; p.x -= ex; p.y -= ey; q.x += ex; q.y += ey; }
      } }
  }

  /* ---- 最後の砦：数値が壊れたら その粒子だけ直す ---- */
  sanity() {
    for (let i = 0; i < this.n; i++) {
      if (!(Math.abs(this.x[i]) < 1e5) || !(Math.abs(this.y[i]) < 1e5) || !(Math.abs(this.vx[i]) < 1e6) || !(Math.abs(this.vy[i]) < 1e6)) {
        const b = this.blobs[this.bi[i]]; this.stats.nanFix++;
        this.x[i] = Number.isFinite(this.ox[i]) ? this.ox[i] : (b && Number.isFinite(b.x) ? b.x : 0);
        this.y[i] = Number.isFinite(this.oy[i]) ? this.oy[i] : (b && Number.isFinite(b.y) ? b.y : 0);
        this.vx[i] = this.vy[i] = this.rx[i] = this.ry[i] = 0;
      }
    }
    this.tops = this.tops.filter(t => Number.isFinite(t.x) && Number.isFinite(t.y));
  }
}
