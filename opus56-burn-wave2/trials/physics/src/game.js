// 遊びの規則（担当14）。DOM に触れない。同じ seed と同じ操作なら完全に同じ結果になる。
//  降る → 溜まる → 眠る → 触ると起きて光が伝わる（連鎖）→ おまけが降る（蓄積）→ 満杯 → 月 → 栓 → 次のおともだち
import { World, BODY_CAP } from './physics.js';

export const STAGE_AT = [0, 110, 260, 430, 600];     // 段階の境（個数）。最後は満杯
export const FULL = 600;
export const FRIEND_KIND = 9, FRIEND_R = 44;
const HALF = 620, COLS = 40, COLW = HALF * 2 / COLS;
const BALL = 0, STAR = 1, HEART = 2, EGG = 3, SHAPE = ['ball', 'star', 'heart', 'egg'];
const PX_PER_ITEM = 1.3;                             // 平均面積 ÷ 内幅 ÷ 詰まり具合 → 1個あたりの高さ
const AUTO_RATE = 3 / 60, BURST_RATE = 14 / 60, HOLD_RATE = 6.5 / 60; // 1歩あたりの個数。押し始めは勢いよく、押し続けると落ち着く
const HOLD_EASE = 0.35, AUTO_EASE = 0.5, DRAG_GAIN = 0.2, DRAG_FULL = 12; // 量は満杯に近いほど少し控えめ（最後の段階を味わう）。なぞると最大 +20%（1歩12px以上で最大）
// 同じ色を続けて降らせる最低の時間は1.2秒。塊が小さいと連鎖が育たない（実測: 8個ずつだと速くなぞった時の連鎖が平均2）ので、個数でも下限を持つ。大きくなぞるほど長くして、色の層を作る
const COLOR_AUTO = 8, COLOR_HOLD = 14, COLOR_DRAG = 12;
const CHAIN_GAP = 4, CHAIN_MAX = 80, CHAINS = 8, TOUCH_GAP = 5;
const CRACK_STEPS = 15, BLAST_R = 130, BONUS_WAIT = 40, BONUS_MAX = 30;
const FINALE_STEPS = 540, FRIEND_LEAVE = 210, PLUG_WAIT = 1200, REST_STEPS = 80, DRAIN_MAX = 350;

// 扉の角度（ラジアン）の時間変化: 0.9秒で0.35（真ん中から流れ始める）→ 2.3秒で0.6（ザーッ）→ 3.5秒で1.5（全開）。途中で止めると橋ができて詰まるので必ず開け切る
const drainAngle = s => { if (s < 0.9) { const q = s / 0.9; return 0.35 * q * q * (3 - 2 * q); } if (s < 2.3) return 0.35 + 0.25 * (s - 0.9) / 1.4; const q = Math.min(1, (s - 2.3) / 1.2); return 0.6 + 0.9 * q * q * (1.6 - 0.6 * q); };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export class Game {
  constructor({ seed = 1, sleepMode = 2, friend = 0, world = {} } = {}) {
    this._s = (seed * 2654435761) >>> 0;
    this.world = new World({ ...world, sleepMode });
    this._air = this.world.airFriction; this._mode0 = sleepMode; this._ms0 = this.world.motionSleep;
    this.world.onHit = (a, b, v) => this._hit(a, b, v);
    const F = () => new Float32Array(BODY_CAP), U = () => new Uint8Array(BODY_CAP), I = () => new Int32Array(BODY_CAP);
    this.color = U(); this.pattern = U(); this.kind = U();
    this.lit = F(); this.eye = F(); this.scale = F(); this.seed = F(); this.ao = F(); this.squash = F();
    this.crack = F();                                // たまごの割れかけ 0〜1（絵で使ってもよい）
    this._base = F(); this._sqv = F(); this._age = I(); this._gen = I(); this._mark = I(); this._hitAt = I();
    this._egg = I(); this._eggK = I(); this._landed = U(); this._slow = U(); this._fin = U();
    this._kill = I();
    this.events = [];
    this.cloud = { x: 0, y: 960, pouring: false, charge: 0 };
    this.friend = -1; this.friendKind = friend & 3; this.friendAway = false; this.friendFrom = { x: 0, y: 0 }; this.friendCovered = false;
    this.count = 0; this.level = 0; this.stage = 0; this.p = 0; this.total = 0; this.excite = 0; this.chaining = 0;
    this.phase = 'play'; this.phaseT = 0; this.floor = 0; this.loops = 0; this.done = []; this.steps = 0;
    // 降らせ役
    this._pour = false; this._pourX = 0; this._owed = 0; this._breath = 1; this._acc = 0; this._phi = 0; this._dir = 1;
    this._bag = []; this._col = 0; this._colT = 0; this._colN = 0; this._eggIn = 14; this._next = null; this._wide = 0; this._shift = 0; this._drag = 0; this._dragV = 0;
    this._item = { kind: 0, r: 20, color: 0, ready: false };
    // 連鎖・おまけ・たまご
    this._chains = Array.from({ length: CHAINS }, () => ({ id: 0, color: 0, n: 0, head: 0, tail: 0, wait: 0, x: 0, y: 0, q: new Int32Array(CHAIN_MAX), g: new Int32Array(CHAIN_MAX) }));
    this._chainId = 0; this._bonus = []; this._bonusT = 0; this._bonusLeft = 0; this._bonusColor = 2;
    this._bursts = []; this._stirAt = -99; this._landN = 0;
    // 表面の高さ
    this.surf = new Float32Array(COLS); this._raw = new Float32Array(COLS);
    this._wave = -1; this._waveAmp = 3; this._fullT = 0;
    this._cover = 0; this._popAt = -999; this._hopIn = 150; this._fLandAt = -99;
    // within へ渡す関数（毎歩の確保を避けるため使い回す）
    this._q = { x: 0, y: 0, dx: 0, dy: 0, self: 0, ch: null, k: 0 };
    this._fNear = (j) => this._near(j); this._fBlast = (j, d) => this._blast(j, d); this._fStir = (j, d) => this._stir1(j, d);
    this._newColor(); this._addFriend(0, 620, 0, -2);
  }

  // ---------------------------------------------------------------- 操作
  pour(x, on, y) {                                   // 指が空にある間。短いタップでも必ず数個は降る
    if (on) {
      if (!this._pour) { this._owed = Math.max(this._owed, 6); if (this.phase === 'play') this._acc = Math.max(this._acc, 0.6); }
      if (Number.isFinite(x)) { x = clamp(x, -545, 545); if (this._pour) this._drag += Math.abs(x - this._pourX); this._pourX = x; }
    }
    this._pour = !!on;
  }
  tap(x, y) {                                        // 触った物の番号を返す（無ければ -1）
    const w = this.world, i = w.pick(x, y, 40); if (i < 0 || this.phase === 'drain') return -1;
    if (i === this.friend) { this._hop((this._r() - 0.5) * 3, 9); this._ev('friendTap', w.x[i], w.y[i]); this._warm(0.1); return i; }
    if (this.kind[i] === EGG && this.phase === 'play') { this._crackEgg(i, CRACK_STEPS, 0); w.impulse(i, 0, 2.4, (this._r() - 0.5) * 0.1); return i; }
    this._ev('wake', w.x[i], w.y[i], { color: this.color[i] });
    w.impulse(i, clamp((w.x[i] - x) * 0.06, -1.5, 1.5), 4.4, (this._r() - 0.5) * 0.16);
    if (this.kind[i] === EGG) { this._glow(i); return i; }
    if (this._active(this._mark[i])) { this._glow(i); return i; } // 光が伝わっている最中の子は跳ねるだけ
    let ch = null; for (const c of this._chains) if (!c.id) { ch = c; break; }
    if (!ch) { this._glow(i); return i; }
    ch.id = ++this._chainId; ch.color = this.color[i]; ch.n = 0; ch.head = ch.tail = 0; ch.wait = 0;
    this._enqueue(ch, i); this._chainStep(ch);
    return i;
  }
  stir(x, y, dx, dy) {
    const L = Math.hypot(dx, dy); if (!(L > 0.3) || this.phase === 'drain') return;
    const v = Math.min(13, L * 1.1), q = this._q; q.dx = dx / L * v; q.dy = dy / L * v;
    this._touched = 0; this.world.within(x, y, 86, this._fStir);
    if (this._touched && this.steps - this._stirAt >= 5) { this._stirAt = this.steps; this._ev('stir', x, y, { vx: q.dx, vy: q.dy }); this._warm(0.03); }
  }
  pull() { if (this.phase !== 'plug') return false; this._setPhase('drain'); this._ev('drain', 0, 0); this.world.wakeAll(); return true; }
  isPile(x, y) {
    if (y < this.surfaceAt(x) + 18) return true;
    const i = this.world.pick(x, y, 14); return i >= 0 && (i === this.friend || this._landed[i] === 1);
  }
  // 検証と撮影用：横いっぱいから n 個を一気に降らせる
  spawn(n) { this._wide = Math.min(FULL, this._wide + n); }
  set sleepMode(m) {
    const w = this.world; if (w.setSleepMode) w.setSleepMode(m); else { w.sleepMode = m; w.motionSleep = m === this._mode0 ? this._ms0 : new World({ sleepMode: m }).motionSleep; }
    if (!m) w.wakeAll();
  }
  get sleepMode() { return this.world.sleepMode; }
  surfaceAt(x) { return this._raw[clamp((x + HALF) / COLW | 0, 0, COLS - 1)]; }

  // ---------------------------------------------------------------- 1歩
  step() {
    const w = this.world; this.steps++; this.phaseT++; this._landN = 0;
    if (this.events.length > 600) this.events.splice(0, 300);
    this._cloudStep();
    if (this.phase === 'play') { this._rain(); this._bonusStep(); this._burstStep(); this._eggStep(); }
    this._chainsStep(); this._waveStep(); this._friendStep();
    if (this.phase === 'finale') this._finaleStep(); else if (this.phase === 'plug') { if (this.phaseT > PLUG_WAIT) this.pull(); }
    else if (this.phase === 'drain') this._drainStep(); else if (this.phase === 'rest') this._restStep();
    w.step();
    if (this.steps % 4 === 0) this._surface();
    this._visuals(); this._progress();
  }

  _r() { let s = this._s = (this._s + 0x6D2B79F5) | 0, t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  _ev(type, x, y, o) { this.events.push(o ? { type, x, y, ...o } : { type, x, y }); }
  _warm(v) { this.excite = Math.min(1, this.excite + v); }
  _setPhase(p) { this.phase = p; this.phaseT = 0; }

  // ---------------------------------------------------------------- 生まれる・消える
  _free(x, y, r) {                                   // 他の物・壁・床と重ならないか（外接円どうし）
    if (x < r - HALF || x > HALF - r || y < r) return false;
    const w = this.world, L = w.list, n = w.n, X = w.x, Y = w.y, R = w.r;
    for (let k = 0; k < n; k++) { const j = L[k], dx = X[j] - x, dy = Y[j] - y, s = r + R[j] + 0.5; if (dx * dx + dy * dy < s * s) return false; }
    return true;
  }
  _born(kind, color, x, y, r, vx, vy) {
    if (this.count >= FULL) return -1;
    const R = () => this._r(), w = this.world;
    const i = w.add(SHAPE[kind], x, y, r, { a: kind === EGG ? (R() - 0.5) * 0.8 : (R() - 0.5) * 6.28, vx, vy, w: (R() - 0.5) * 0.12, rest: kind === BALL ? 0.34 : 0.16 });
    if (i < 0) return -1;
    this._reset(i); this.kind[i] = kind; this.color[i] = color; this.seed[i] = R();
    const p = R(); this.pattern[i] = p < 0.28 ? 0 : 1 + ((p - 0.28) / 0.72 * 5 | 0);
    this.count++; return i;
  }
  _reset(i) {                                        // 番号の使い回しで前の子の演出が残らないように全部戻す
    this.lit[i] = this.eye[i] = this.scale[i] = this.ao[i] = this.squash[i] = this.crack[i] = 0;
    this._base[i] = this._sqv[i] = 0; this._age[i] = 0; this._mark[i] = 0; this._hitAt[i] = -99; this._egg[i] = 0; this._eggK[i] = 0;
    this._landed[i] = this._slow[i] = this._fin[i] = 0; this._gen[i]++;
  }
  _gone(i) { this.world.remove(i); this._gen[i]++; this._egg[i] = 0; this._mark[i] = 0; this.crack[i] = 0; if (i === this.friend) this.friend = -1; else this.count--; }

  // ---------------------------------------------------------------- くも
  _cloudStep() {
    const c = this.cloud, held = this.phase === 'play' && (this._pour || this._owed > 0);
    if (held) {
      const d = this._aim(this._pourX) - c.x, v = clamp(d * 0.2, -34, 34); c.x += v; if (Math.abs(v) > 0.5) this._dir = v > 0 ? 1 : -1;
      this._phi = Math.asin(clamp(c.x / 470, -1, 1)); if (this._dir < 0) this._phi = Math.PI - this._phi;
    } else {
      this._phi += 0.0036; const tx = this._aim(470 * Math.sin(this._phi)); c.x += clamp((tx - c.x) * 0.06, -6, 6);
    }
    this._dragV += ((held ? this._drag : 0) - this._dragV) * 0.05; this._drag = 0;
    c.pouring = held && this.count < FULL;
    // 押し始めは「どばっ」、押し続けると一定の雨に落ち着く。指を離すと息が戻る
    this._breath = clamp(this._breath + (held ? -1 / 90 : 1 / 150), 0, 1);
  }
  _aim(x) {                                          // 山がくもの口まで届きそうなら、いちばん近い空いた所へよける（同じ場所を押し続けても詰まらない）
    const lim = this.cloud.y - 170; this._shift = x; if (this._top(x, 70) < lim) return x;
    for (let k = 1; k < 36; k++) for (let s = -1; s < 2; s += 2) { const q = x + s * k * COLW; if (Math.abs(q) < 545 && this._top(q, 70) < lim) return this._shift = q; }
    return x;
  }
  _newColor() {
    if (!this._bag.length) { for (let k = 0; k < 6; k++) this._bag.push(k); for (let k = 5; k > 0; k--) { const j = this._r() * (k + 1) | 0, t = this._bag[k]; this._bag[k] = this._bag[j]; this._bag[j] = t; } if (this._bag[5] === this._col) { this._bag[5] = this._bag[0]; this._bag[0] = this._col; } }
    let at = this._bag.length - 1; const u = this._under(this.cloud.x); // 真下の山の表面と同じ色が残っていれば、それを先に（塊が育つ）
    if (u >= 0 && u !== this._col) for (let k = 0; k <= at; k++) if (this._bag[k] === u) at = k;
    this._col = this._bag.splice(at, 1)[0]; this._colT = 0; this._colN = 0;
  }
  _under(x) {                                        // x の真下で一番上にいる子の色
    const w = this.world; let by = -1, c = -1;
    for (let k = 0; k < w.n; k++) { const i = w.list[k]; if (this._landed[i] && this.kind[i] < EGG && w.y[i] > by && Math.abs(w.x[i] - x) < w.r[i]) { by = w.y[i]; c = this.color[i]; } }
    return c;
  }
  _plan() {                                          // 次に降る子を先に決める（空きがなければ次の歩へ持ち越す）
    const it = this._item; if (it.ready) return it;
    const q = this._r();
    if (--this._eggIn <= 0) { it.kind = EGG; it.r = 38 + this._r() * 4; this._eggIn = this._r() < 0.5 ? 2 + this._r() * 3 | 0 : 46 + this._r() * 14 | 0; } // 平均は約28個に1つ。続けて落ちる組を作り、誘爆が起きやすくする
    else if (this.stage === 0) it.kind = q < 0.7 ? BALL : STAR;
    else it.kind = q < 0.5 ? BALL : q < 0.76 ? STAR : HEART;
    if (it.kind !== EGG) it.r = it.kind === BALL ? 17 + this._r() * 7 : 23 + this._r() * 5;
    it.color = this._col; it.ready = true; return it;
  }
  _rain() {
    this._colT++;
    if (this._colT >= 72 && this._colN >= (this.cloud.pouring ? COLOR_HOLD + COLOR_DRAG * Math.min(1, this._dragV / DRAG_FULL) : COLOR_AUTO)) this._newColor();
    const c = this.cloud, room = FULL - this.count - this._bonusLeft;
    if (room <= 0) { this._acc = 0; this._owed = 0; return; }
    // くもが指へ追いつく途中でも、くもの今の位置から同じ割合で降らせる。約束の数（_owed）は指の近くへ着いてから数える
    const near = Math.abs(this._shift - c.x) < 70, held = c.pouring, hold = HOLD_RATE * (1 - HOLD_EASE * this.total) * (1 + DRAG_GAIN * Math.min(1, this._dragV / DRAG_FULL));
    this._acc = Math.min(2, this._acc + (held ? hold + (BURST_RATE - hold) * (this._owed > 0 && near ? 1 : this._breath) : AUTO_RATE * (1 - AUTO_EASE * this.total) * (0.4 + 0.6 * this._breath))); // 指を離した直後は、くもが息を吸う間だけ少なめ
    if (this._acc >= 1) {
      const it = this._plan(), sp = held ? 46 : 26;
      for (let t = 0; t < 5; t++) {
        const x = clamp(c.x + (this._r() - 0.5) * 2 * (sp + t * 8), it.r + 2 - HALF, HALF - it.r - 2), y = c.y - 40;
        if (!this._free(x, y, it.r)) continue;
        this._born(it.kind, it.color, x, y, it.r, (this._r() - 0.5) * 1.6, held ? -5 : -2.5);
        it.ready = false; this._acc--; this._colN++; if (this._owed > 0 && near) this._owed--; break;
      }
    }
    for (let m = 0; m < 3 && this._wide > 0 && this.count < FULL; m++) {
      const it = this._plan(), x = (this._r() - 0.5) * 2 * (HALF - it.r - 2), y = Math.max(c.y, this.surfaceAt(x) + 120) + this._r() * 160;
      if (this._free(x, y, it.r)) { this._born(it.kind, it.color, x, y, it.r, 0, -7); it.ready = false; this._wide--; this._colN++; }
    }
  }

  // ---------------------------------------------------------------- 連鎖
  _active(id) { if (id) for (const c of this._chains) if (c.id === id) return true; return false; }
  _enqueue(ch, i) { if (ch.tail >= CHAIN_MAX) return; this._mark[i] = ch.id; ch.g[ch.tail] = this._gen[i]; ch.q[ch.tail++] = i; }
  _glow(i) { this.lit[i] = 1; if (this._base[i] < 0.35) this._base[i] = 0.35; this._kick(i, 0.5); }
  _near(j) {                                         // 触れ合う相手。眠り方の設定に左右されないよう、接触表でなく距離で見る
    const q = this._q; if (j === q.self || j === this.friend) return;
    if (this.kind[j] === EGG) { this._crackEgg(j, CRACK_STEPS, 0); return; }
    if (this.color[j] !== q.ch.color || !this._landed[j] || this._active(this._mark[j])) return;
    this._enqueue(q.ch, j);
  }
  _chainStep(ch) {
    const w = this.world;
    while (ch.head < ch.tail) {
      const i = ch.q[ch.head], ok = ch.g[ch.head] === this._gen[i]; ch.head++;
      if (!ok) continue;                             // 連鎖の途中で消えた子は飛ばす
      const q = this._q; q.self = i; q.ch = ch;
      w.within(w.x[i], w.y[i], w.r[i] + TOUCH_GAP, this._fNear); // 跳ねる前の位置で隣を調べる
      if (ch.n) w.impulse(i, (this._r() - 0.5) * 0.8, 2.5 - 1.2 * this.ao[i], (this._r() - 0.5) * 0.08);
      this._glow(i); ch.x = w.x[i]; ch.y = w.y[i];
      this._ev('light', ch.x, ch.y, { k: ch.n, color: ch.color }); ch.n++; ch.wait = CHAIN_GAP; this._warm(0.05);
      return;
    }
    this._chainDone(ch);
  }
  _chainDone(ch) {
    ch.id = 0; this._ev('chainEnd', ch.x, ch.y, { n: ch.n, color: ch.color });
    if (ch.n >= 4 && this.phase === 'play' && this._bonus.length < 8) this._bonus.push(ch.n, ch.color);
  }
  _chainsStep() {
    let m = 0;
    for (const ch of this._chains) if (ch.id) { if (--ch.wait <= 0) this._chainStep(ch); if (ch.id) m = Math.max(m, Math.min(1, 0.3 + ch.n / 20)); }
    this.chaining += (m - this.chaining) * 0.15; if (this.chaining < 0.01) this.chaining = 0;
  }
  _bonusStep() {                                     // 連鎖の数だけ、くもが力をためて星を吹き出す
    const c = this.cloud;
    if (this._bonusLeft > 0) {
      c.charge = Math.max(0.15, c.charge - 0.02);
      if (this.steps & 1) return;
      for (let t = 0; t < 6; t++) {
        const r = 23 + this._r() * 2.5, s = (this._r() - 0.5) * 2, x = clamp(c.x + s * 95, r + 2 - HALF, HALF - r - 2), y = c.y - 40 - this._r() * 30;
        if (!this._free(x, y, r)) continue;
        const main = this._bonusColor === 2 ? 1 : 2, i = this._born(STAR, this._r() < 0.8 ? main : (this._bonusColor + 1 + (this._r() * 5 | 0)) % 6, x, y, r, s * 6, -6 - this._r() * 4);
        if (i >= 0) { this.lit[i] = 1; this._base[i] = 0.35; }
        this._bonusLeft--; break;
      }
      if (this.count >= FULL) this._bonusLeft = 0;
      return;
    }
    if (!this._bonus.length) { c.charge *= 0.94; if (c.charge < 0.01) c.charge = 0; this._bonusT = 0; return; }
    c.charge = Math.min(1, c.charge + 1 / BONUS_WAIT);
    if (++this._bonusT < BONUS_WAIT) return;
    const n = Math.min(this._bonus.shift(), BONUS_MAX, FULL - this.count); this._bonusColor = this._bonus.shift(); this._bonusT = 0;
    if (n > 0) { this._bonusLeft = n; this._ev('bonus', c.x, c.y - 40, { n }); this._warm(0.3); }
  }

  // ---------------------------------------------------------------- たまご
  _crackEgg(i, wait, k) {
    if (this._egg[i] || this.phase !== 'play') return;
    this._egg[i] = wait; this._eggK[i] = k; this._kick(i, 0.7);
    this._ev('crack', this.world.x[i], this.world.y[i], { color: this.color[i], k });
  }
  _eggStep() {
    const w = this.world; let m = 0;
    for (let q = 0; q < w.n; q++) { const i = w.list[q]; if (!this._egg[i]) continue; this.crack[i] = Math.min(1, this.crack[i] + 1 / 15); this.lit[i] = Math.max(this.lit[i], this.crack[i]); if (--this._egg[i] <= 0) this._kill[m++] = i; }
    for (let q = 0; q < m; q++) this._hatch(this._kill[q]);
  }
  _hatch(i) {
    const w = this.world, q = this._q, x = w.x[i], y = w.y[i], color = this.color[i], k = this._eggK[i];
    this._gone(i);
    q.x = x; q.y = y; q.self = i; q.k = k;
    w.within(x, y, BLAST_R, this._fBlast);
    const n = Math.min(10 + (this._r() * 5 | 0), FULL - this.count);
    if (n > 0) this._bursts.push({ x, y, left: n, color, t: 0, a: this._r() * 6.28 });
    this._ev('hatch', x, y, { k, color, n }); this._warm(0.35);
  }
  _blast(j, d) {
    const w = this.world, q = this._q;
    if (this.kind[j] === EGG) this._crackEgg(j, 10 + (this._r() * 11 | 0), q.k + 1); // 誘爆
    const f = 5.5 * Math.max(0, 1 - d / 200), l = d || 1;
    w.impulse(j, (w.x[j] - q.x) / l * f, (w.y[j] - q.y) / l * f + 1.2);
  }
  _burstStep() {                                     // 割れた所から放射状に。空きがなければ少し待ち、それでも無ければ山の表面から噴き出す
    for (let b = this._bursts.length - 1; b >= 0; b--) {
      const B = this._bursts[b]; B.t++;
      for (let m = 0; m < 2 && B.left > 0; m++) {
        const kind = this._r() < 0.55 ? STAR : HEART, r = 18 + this._r() * 3, deep = B.t > 10; let ok = false;
        for (let t = 0; t < 8 && !ok; t++) {
          B.a += 2.39996; let x, y, vx, vy;
          if (deep) {
            x = clamp(B.x + (this._r() - 0.5) * (120 + B.t * 6), r + 1 - HALF, HALF - r - 1); y = this._top(x, r) + r + 3 + this._r() * Math.min(200, B.t * 4);
            vx = clamp((x - B.x) * 0.05, -4, 4); vy = 5 + this._r() * 4;
          } else {
            const R = Math.min(130, 6 + B.t * 7 + t * 7), c = Math.cos(B.a), s = Math.sin(B.a), v = 5 + this._r() * 3; x = B.x + c * R; y = B.y + s * R; vx = c * v; vy = s * v + 2;
          }
          if (!this._free(x, y, r)) continue;
          const i = this._born(kind, this._r() < 0.6 ? B.color : this._r() * 6 | 0, x, y, r, vx, vy);
          if (i >= 0) { this.lit[i] = 1; this._base[i] = 0.2; } ok = true; B.left--;
        }
        if (!ok) break;
      }
      if (this.count >= FULL || B.left <= 0 || B.t > 240) this._bursts.splice(b, 1);
    }
  }
  _top(x, r) { let m = 0; for (let c = clamp((x - r + HALF) / COLW | 0, 0, COLS - 1), e = clamp((x + r + HALF) / COLW | 0, 0, COLS - 1); c <= e; c++) if (this._raw[c] > m) m = this._raw[c]; return m; }

  _stir1(j, d) {
    const w = this.world, q = this._q, f = 0.4 * Math.max(0.2, 1 - d / (90 + w.r[j])), ax = (q.dx - w.vx[j]) * f, ay = (q.dy - w.vy[j]) * f;
    if (ax * q.dx + ay * q.dy <= 0) return;          // もう十分速い物は、それ以上押さない
    w.impulse(j, ax, ay, -ax * 0.01); this._touched = 1;
  }

  // ---------------------------------------------------------------- おともだち
  _addFriend(x, y, vx, vy) {
    const i = this.world.add('ball', x, y, FRIEND_R, { density: 0.5, canSleep: false, noSpin: true, vx, vy, rest: 0.25, fric: 0.5 }); if (i < 0) return;
    this._reset(i); this.friend = i; this.kind[i] = FRIEND_KIND; this.color[i] = 0; this.pattern[i] = 0; this._cover = 0; this.friendCovered = this.friendAway = false;
  }
  _hop(vx, vy) { const w = this.world, i = this.friend; if (i < 0) return; w.impulse(i, vx - w.vx[i] * 0.5, Math.max(0, vy - Math.max(0, w.vy[i])), 0); this._kick(i, 0.4); }
  _friendStep() {
    const w = this.world, i = this.friend; if (i < 0) return;
    // 起き上がりこぼし：進む向きへ少し傾き、ゆらゆらしながら必ず起き上がる
    w.w[i] += (-clamp(w.vx[i] * 0.07, -0.5, 0.5) - w.a[i]) * 0.02 - w.w[i] * 0.07;
    if (this.phase !== 'play' || this.steps % 4) return;
    const top = Math.max(this.surfaceAt(w.x[i] - 20), this.surfaceAt(w.x[i]), this.surfaceAt(w.x[i] + 20));
    let near = 0; for (let k = -5; k <= 5; k++) near += this.surfaceAt(w.x[i] + k * COLW) / 11; // くぼみの底に取り残された時も「埋もれた」とみなす（いつも山の上に乗っている子でいる）
    if (top > w.y[i] + FRIEND_R + 5 || near > w.y[i] + 30) this._cover += 4; else this._cover = Math.max(0, this._cover - 8);
    this.friendCovered = this._cover > 20;
    if (this._cover >= 72 && this.steps - this._popAt > 60) { this._friendPop(); return; }
    if ((this._hopIn -= 4) <= 0 && !this._cover && Math.abs(w.vy[i]) < 1) {
      this._hopIn = 130 + this._r() * 170 | 0;
      const s = this._r() < 0.5 + w.x[i] / 1100 ? -1 : 1; this._hop(s * (1.4 + this._r() * 1.6), 4.2 + this._r() * 1.6);
    }
  }
  _friendPop() {                                     // 埋もれたら、近くの高い所（くもの真下は避ける）の上へ出し直す
    const w = this.world, i = this.friend, fx = w.x[i], fy = w.y[i], R = FRIEND_R; let bx = 0, bc = 1e9;
    for (let k = -4; k <= 4; k++) {
      const x = clamp(fx + k * 62, R + 4 - HALF, HALF - R - 4); let c = Math.abs(k) * 20 - this._top(x, R) * 0.7; if (Math.abs(x - this.cloud.x) < 110) c += 220;
      if (c < bc) { bc = c; bx = x; }
    }
    let y = this._top(bx, R) + R + 4, n = 0; while (!this._free(bx, y, R) && n++ < 90) y += 10;
    if (n > 90) return;
    const eye = this.seed[i]; this._gone(i); this._addFriend(bx, y, clamp((bx - fx) * 0.01, -1.5, 1.5), 5.5); this.seed[this.friend] = eye;
    if (this.friend >= 0) this.scale[this.friend] = 0.3;
    this._popAt = this.steps; this._ev('friendPop', bx, y, { fromX: fx, fromY: fy });
  }

  // ---------------------------------------------------------------- 衝撃
  _kick(i, v) { if (v > this.squash[i]) { this.squash[i] = Math.max(this.squash[i], v * 0.45); this._sqv[i] = v * 0.24; } }
  _hit(a, b, v) {
    const w = this.world, B = b < BODY_CAP; this._kick(a, Math.min(1, v / 13)); if (B) this._kick(b, Math.min(1, v / 16));
    const f = this.friend;
    if (f >= 0 && (a === f || b === f)) {
      const o = a === f ? b : a; this._landed[f] = 1;
      if (w.vy[f] < -1.5 && (o >= BODY_CAP || w.y[o] < w.y[f] - 8) && this.steps - this._fLandAt > 14) { this._fLandAt = this.steps; this._ev('friendLand', w.x[f], w.y[f] - FRIEND_R, { v }); }
      if (o < BODY_CAP) this._landed[o] = 1; return;
    }
    const i = B && w.vx[b] ** 2 + w.vy[b] ** 2 > w.vx[a] ** 2 + w.vy[a] ** 2 ? b : a, first = !this._landed[i];
    if (!B || this._landed[a] || this._landed[b]) this._landed[a] = 1, B && (this._landed[b] = 1);
    if (this._landN >= 3 || this.steps - this._hitAt[i] < 14 || !(first || v > 5)) return;
    this._landN++; this._hitAt[i] = this.steps; this._warm(0.012);
    const o = i === a ? b : a, L = w.r[i]; let x = w.x[i], y = w.y[i] - L;
    if (o < BODY_CAP) { const t = L / (L + w.r[o]); y = w.y[i] + (w.y[o] - w.y[i]) * t; x += (w.x[o] - x) * t; }
    this._ev('land', x, y, { v, color: this.color[i], kind: this.kind[i] });
  }

  // ---------------------------------------------------------------- 段階と祝い
  _startWave(amp) { this._wave = 0; this._waveAmp = amp; this.world.wakeAll(); }
  _waveStep() {                                      // 中央から左右へ走る、下からのふわっとした衝撃
    if (this._wave < 0) return;
    const w = this.world, a = this._wave * 22, b = a + 22; this._wave++;
    for (let k = 0; k < w.n; k++) { const i = w.list[k], d = Math.abs(w.x[i]); if (d >= a && d < b && this._landed[i]) w.impulse(i, w.x[i] > 0 ? 0.35 : -0.35, i === this.friend ? this._waveAmp + 2 : this._waveAmp); }
    if (a > HALF + 60) this._wave = -1;
  }
  _progress() {
    const n = this.count, lo = STAGE_AT[this.stage], hi = STAGE_AT[this.stage + 1];
    this.level += (n * PX_PER_ITEM - this.level) * 0.05;
    this.excite = this.excite < 0.002 ? 0 : this.excite * 0.988;
    this.total = Math.min(1, n / FULL); this.p = clamp((n - lo) / (hi - lo), 0, 1);
    if (this.phase !== 'play' || this._wave >= 0) return;
    if (this.stage < 3 && n >= hi) { this.stage++; this._ev('stage', 0, this.level, { to: this.stage }); this._warm(1); this._startWave(3); }
    else if (n >= FULL) { if (++this._fullT >= 45) this._startFinale(); } else this._fullT = 0;
  }
  _startFinale() {
    this._fullT = 0; this._bursts.length = this._bonus.length = 0; this._bonusLeft = this._bonusT = this._wide = this._owed = 0; this.cloud.charge = 0;
    for (const c of this._chains) if (c.id) this._chainDone(c);
    this._egg.fill(0); this._fin.fill(0); this._setPhase('finale'); this._ev('finale', 0, this.level); this._warm(1); this._startWave(3.4);
  }
  _finaleStep() {
    const w = this.world, t = this.phaseT, cy = this.level * 0.45, R = 20 + t * 2.1; this.excite = 1;
    for (let k = 0; k < w.n; k++) { const i = w.list[k]; if (this._fin[i] || i === this.friend) continue; const dx = w.x[i], dy = w.y[i] - cy; if (dx * dx + dy * dy < R * R) { this._fin[i] = 1; this._glow(i); this._base[i] = 0.55; } }
    if (t === FRIEND_LEAVE && this.friend >= 0) { const i = this.friend; this.friendFrom.x = w.x[i]; this.friendFrom.y = w.y[i]; this._gone(i); this.friendAway = true; }
    if (t >= FINALE_STEPS) { this._setPhase('plug'); this._ev('plugReady', 0, -20); }
  }
  _drainStep() {
    const w = this.world, t = this.phaseT;
    if (w.setFloorTilt) {                            // 扉がV字に傾き、真ん中から崩れてザーッと流れる。角度は水槽の絵と同じ式
      const th = drainAngle(t / 60); this.floor = Math.min(1, (th / 1.5) ** (1 / 2.1)); w.setFloorTilt(1.5 * this.floor ** 2.1);
    } else { this.floor = Math.min(1, t / 26); if (t === 8) w.setFloorOpen(true); } // 傾く床が無い物理では一気に開き、少しゆっくり落とす
    if (t === 1) { w.airFriction = 0.965; for (let k = 0; k < w.n; k++) w.fric[w.list[k]] = 0.03; } // 少しゆっくり、つるつると流す
    if (t === 1 || t % 30 === 8) w.wakeAll();        // 眠ったまま宙に残る子を作らない
    let m = 0; for (let k = 0; k < w.n; k++) { const i = w.list[k]; if (w.y[i] < -250 || t >= DRAIN_MAX) this._kill[m++] = i; }
    for (let k = 0; k < m; k++) this._gone(this._kill[k]);
    if (t > 26 && !w.n) { w.airFriction = this._air; if (!this.done.includes(this.friendKind)) this.done.push(this.friendKind); this.loops++; this._raw.fill(0); this._setPhase('rest'); this._ev('rest', 0, 0); }
  }
  _restStep() {                                      // 床が閉じて、次のおともだちが来る
    this.floor = Math.max(0, 1 - this.phaseT / 45); if (this.phaseT === 45) { this.floor = 0; if (this.world.setFloorTilt) this.world.setFloorTilt(0); else this.world.setFloorOpen(false); }
    if (this.phaseT < REST_STEPS) return;
    this.friendKind = (this.friendKind + 1) & 3; this.stage = 0; this.p = 0; this.count = 0; this._wave = -1; this._acc = 0; this._breath = 1; this._owed = this._pour ? 6 : 0; this._eggIn = 14; this._item.ready = false;
    this._setPhase('play'); this._addFriend(0, Math.min(this.cloud.y - 120, 700), 0, -2); this._ev('loop', 0, 0, { friend: this.friendKind });
  }

  // ---------------------------------------------------------------- 表面の高さと見た目の値
  _surface() {
    const w = this.world, raw = this._raw, s = this.surf; raw.fill(0);
    for (let k = 0; k < w.n; k++) {
      const i = w.list[k], v2 = w.vx[i] ** 2 + w.vy[i] ** 2;
      if (w.asleep[i]) this._landed[i] = 1; else if (v2 < 2) { if (++this._slow[i] > 3) { this._slow[i] = 3; this._landed[i] = 1; } } else this._slow[i] = 0;
      if (!this._landed[i] || i === this.friend || v2 > 60) continue;
      const h = w.y[i] + w.r[i] * 0.92, r = w.r[i] * 0.7, e = clamp((w.x[i] + r + HALF) / COLW | 0, 0, COLS - 1);
      for (let c = clamp((w.x[i] - r + HALF) / COLW | 0, 0, COLS - 1); c <= e; c++) if (h > raw[c]) raw[c] = h;
    }
    for (let c = 0; c < COLS; c++) { const h = (raw[c ? c - 1 : 0] + raw[c] * 2 + raw[c < COLS - 1 ? c + 1 : c]) / 4; s[c] += (h - s[c]) * 0.2; }
  }
  _visuals() {
    const w = this.world, aoStep = this.steps % 4 === 0, joy = this.phase === 'finale'; let m = 0;
    for (let k = 0; k < w.n; k++) {
      const i = w.list[k], x = w.x[i], y = w.y[i];
      if (!(Math.abs(x) < 1500 && y < 9000 && y > -2000) || (y < -90 && this.floor === 0)) { this._kill[m++] = i; continue; } // 万一の迷子を残さない
      const age = ++this._age[i]; if (this.scale[i] < 1) { const q = 1 - Math.min(1, age / 13); this.scale[i] = Math.max(this.scale[i], 1 - q * q * q); }
      this.lit[i] += (this._base[i] - this.lit[i]) * 0.028;
      const e = this.eye[i], te = w.asleep[i] && !(joy && this._fin[i]) ? 1 : 0; this.eye[i] = te > e ? Math.min(1, e + 1 / 15) : Math.max(0, e - 1 / 12);
      if (this.squash[i] || this._sqv[i]) {
        this._sqv[i] += -this.squash[i] * 0.09 - this._sqv[i] * 0.16; let s = this.squash[i] + this._sqv[i];
        if (s > 1) s = 1; else if (s < -0.4) s = -0.4; // ＋はつぶれ、−は跳ね返りの伸び
        if (Math.abs(s) < 0.003 && Math.abs(this._sqv[i]) < 0.003) s = this._sqv[i] = 0; this.squash[i] = s;
      }
      if (aoStep) { const c = clamp((x + HALF) / COLW | 0, 0, COLS - 1), d = this._landed[i] ? clamp((this.surf[c] - y - w.r[i]) / 210, 0, 1) : 0; this.ao[i] += (d - this.ao[i]) * 0.25; }
    }
    for (let k = 0; k < m; k++) { const i = this._kill[k], f = i === this.friend; this._gone(i); if (f && this.phase === 'play') this._addFriend(0, this._top(0, FRIEND_R) + 200, 0, 0); }
  }
}
