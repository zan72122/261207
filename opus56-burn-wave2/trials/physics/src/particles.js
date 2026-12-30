// 粒子エンジン（Proton の設計＝Emitter / Rate / Initializer / Behaviour / Pool だけを借りた自作。第三者コードなし）
//
// 元の設計と変えた点
//  ・粒子1個＝1オブジェクトではない。種類(define)ごとに 16 本の型付き配列へ隙間なく詰める＝これがそのまま Pool（使い回し）
//  ・Behaviour は粒子1個ずつでなく「種類まるごと」に1つのループで掛ける。毎フレームのメモリ確保はゼロ
//  ・透明度・大きさ・色の時間変化は define の時に 256 段の表へ焼き込み、write で引くだけ（step では触らない）
//
// 単位：座標は世界 px（y 上向き）、時間は「歩」(1/60秒)、角度はラジアン反時計回り(0=右, π/2=上)。size は見た目の直径 px
//
//   const P = new Particles({cap: 6000, R});
//   P.define('spark', {max: 800, add: 1,
//     init: [life(20,40), size(8,16), speed(2,6, 0,Math.PI), zone('circle',20), color([[.9,.12,90]]), shape('sparkle'), spin(-.1,.1)],
//     act:  [gravity(.12), drag(.03), fade(1,0,'late'), grow(0,1,'early')]});
//   P.emit('spark', x, y, {n: 12, color: 2});      const e = P.stream('spark', {perStep: .5, x, y});  e.x = ..; e.on = false; e.stop();
import { okrgb, ITEM_COLORS } from './color.js';

export const STRIDE = 11;                              // x, y, size, rot, shape, r, g, b, a, add, stretch
export const SHAPE = { dot: 0, sparkle: 1, ring: 2, heart: 3, petal: 4, bubble: 5, streak: 6 };
const TAU = Math.PI * 2, LUT = 256, FIELDS = ['x', 'y', 'vx', 'vy', 'age', 'inv', 'size', 'rot', 'spin', 'shape', 'r', 'g', 'b', 'seed', 'cx', 'cy'];
const SIN = new Float32Array(1024); for (let i = 0; i < 1024; i++) SIN[i] = Math.sin(i / 1024 * TAU);

// 変化の曲線。0→1（bell だけは 0→1→0）。関数 u=>値 を直接渡してもよい
export const EASE = {
  linear: u => u, in: u => u * u, out: u => 1 - (1 - u) * (1 - u), inOut: u => u * u * (3 - 2 * u),
  early: u => { u = Math.min(1, u / 0.2); return u * (2 - u); },            // 最初の2割で変わりきる（ぽんっと現れる）
  late: u => { u = Math.max(0, (u - 0.6) / 0.4); return u * u * (3 - 2 * u); }, // 6割までは from のまま、終わりで変わる
  bell: u => Math.sin(u * Math.PI),                                         // from → to → from
  back: u => { const k = u - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; }, // 少し行きすぎて戻る
};
const easeOf = e => typeof e === 'function' ? e : EASE[e || 'linear'] || (() => { throw new Error('粒子: 知らない ease ' + e); })();

// ---------- Initializer（生まれた範囲 [a,b) にまとめて初期値を入れる。o = emit の opts） ----------
export const life = (a, b = a) => ({ ord: 1, init(K, i, e, R) { for (; i < e; i++) K.inv[i] = 1 / Math.max(1, a + (b - a) * R()); } });
export const size = (a, b = a) => ({ ord: 1, init(K, i, e, R, o) { const s = o.scale ?? 1; for (; i < e; i++) K.size[i] = (a + (b - a) * R()) * s; } });
// 速さ a〜b px/歩、向き a0〜a1。a0 に 'out' を渡すと zone の中心から外向き、'in' は内向き。opts.power で速さを何倍かにできる
export const speed = (a, b = a, a0 = 0, a1 = a0 === 0 ? TAU : a0) => ({ ord: 3, init(K, i, e, R, o) {
  const p = o.power ?? 1, dir = a0 === 'out' ? 1 : a0 === 'in' ? -1 : 0;
  for (; i < e; i++) { const s = (a + (b - a) * R()) * p; let c, d;
    if (dir) { c = K.x[i] - K.cx[i]; d = K.y[i] - K.cy[i]; let l = Math.sqrt(c * c + d * d); if (l < 1e-3) { const q = R() * TAU; c = Math.cos(q); d = Math.sin(q); l = 1; } c *= dir / l; d *= dir / l; }
    else { const q = a0 + (a1 - a0) * R(); c = Math.cos(q); d = Math.sin(q); }
    K.vx[i] += c * s; K.vy[i] += d * s; }
} });
// zone(w,h) / zone('rect',w,h) 中心合わせの四角、zone(r) / zone('circle',r,内半径=0) 円・輪、zone('arc',r,a0,a1) 弧。opts.scale で一緒に広がる
export function zone(t, p, q = 0, z = TAU) {
  if (typeof t === 'number') { if (p === undefined) { p = t; t = 'circle'; } else { q = p; p = t; t = 'rect'; } }
  const rect = t === 'rect', arc = t === 'arc'; if (!rect && !arc && t !== 'circle') throw new Error('粒子: 知らない zone ' + t);
  return { ord: 2, init(K, i, e, R, o) { const s = o.scale ?? 1;
    for (; i < e; i++) if (rect) { K.x[i] += (R() - 0.5) * p * s; K.y[i] += (R() - 0.5) * q * s; }
      else { const a = arc ? q + (z - q) * R() : R() * TAU, r = (arc ? p : Math.sqrt(q * q + (p * p - q * q) * R())) * s; K.x[i] += Math.cos(a) * r; K.y[i] += Math.sin(a) * r; }
  } };
}
// ITEM_COLORS の6色 × 明るさ違い4段（同じ色でも少しずつ違わせ、のっぺりさせない）
const ITEM = new Float32Array(ITEM_COLORS.length * 12);
ITEM_COLORS.forEach(([L, C, H], k) => [[0, 1], [0.05, 0.95], [0.1, 0.72], [-0.04, 1]].forEach(([dl, mc], j) => ITEM.set(okrgb(Math.min(0.97, L + dl), C * mc, H), k * 12 + j * 3)));
// list = [[L,C,H],...] から1つ選ぶ。emit の opts.color（ITEM_COLORS の番号）があればそちら。keep = 上書き時にも list の色を残す割合 0〜1
export const color = (list, { keep = 0 } = {}) => { const c = new Float32Array(list.flatMap(q => okrgb(...q))), m = list.length;
  return { ord: 1, init(K, i, e, R, o) { const k = o.color, own = k == null || !(k >= 0);
    for (; i < e; i++) { let s = c, j = 0; if (own || (keep > 0 && R() < keep)) j = (R() * m | 0) * 3; else { s = ITEM; j = (k % ITEM_COLORS.length | 0) * 12 + (R() * 4 | 0) * 3; }
      K.r[i] = s[j]; K.g[i] = s[j + 1]; K.b[i] = s[j + 2]; }
  } }; };
export const shape = (...names) => { const s = names.flat().map(n => { if (!(n in SHAPE)) throw new Error('粒子: 知らない形 ' + n); return SHAPE[n]; });
  return { ord: 1, init(K, i, e, R) { for (; i < e; i++) K.shape[i] = s[s.length > 1 ? R() * s.length | 0 : 0]; } }; };
// 回る速さ a〜b rad/歩。生まれた時の角度は r0〜r1（省くと全方向）。spin を付けなければ角度 0 のまま（ハートは上向き）
export const spin = (a, b = a, r0 = 0, r1 = TAU) => ({ ord: 1, init(K, i, e, R) { for (; i < e; i++) { K.spin[i] = a + (b - a) * R(); K.rot[i] = r0 + (r1 - r0) * R(); } } });

// ---------- Behaviour（種類まるごとに1ループ。table を持つ物は define の時に焼き込み、毎歩の仕事はない） ----------
export const gravity = g => ({ step(K, n) { const vy = K.vy; for (let i = 0; i < n; i++) vy[i] -= g; } });                    // 正で下へ。物体の重力は 0.3
export const drag = k => { const m = 1 - k; return { step(K, n) { const { vx, vy } = K; for (let i = 0; i < n; i++) { vx[i] *= m; vy[i] *= m; } } }; };
export const drift = (amp, period) => { const w = amp * TAU / period, f = 1024 / period;                                          // 左右に ±amp px、period 歩で1往復のゆらぎ
  return { step(K, n) { const { x, age, seed } = K; for (let i = 0; i < n; i++) x[i] += w * SIN[(age[i] * f + seed[i] * 1024) & 1023]; } }; };
// opts.tx,ty（なければ生まれた中心）へ引く。arrive=1 なら寿命が尽きる瞬間にちょうど着く（初速があると弧を描いて届く）
export const attract = (k, arrive = 0) => ({ step(K, n) { const { x, y, vx, vy, cx, cy, age, inv } = K;
  for (let i = 0; i < n; i++) { const dx = cx[i] - x[i], dy = cy[i] - y[i]; vx[i] += dx * k; vy[i] += dy * k;
    if (arrive > 0) { const q = arrive / Math.max(1, 1 / inv[i] - age[i]); x[i] += dx * q; y[i] += dy * q; vx[i] *= 1 - q; vy[i] *= 1 - q; } } } });
export const swirl = k => ({ step(K, n) { const { x, y, vx, vy, cx, cy } = K; for (let i = 0; i < n; i++) { vx[i] -= (y[i] - cy[i]) * k; vy[i] += (x[i] - cx[i]) * k; } } }); // 中心のまわりの渦。正で反時計回り
const curve = (at, from, to, ease) => { const f = easeOf(ease); return { table(T) { for (let j = 0; j <= LUT; j++) T[j * 6 + at] *= from + (to - from) * f(j / LUT); } }; };
export const fade = (from = 1, to = 0, ease) => curve(0, from, to, ease);                                                         // 透明度。重ねると掛け算（現れて消える等）
export const grow = (from, to, ease) => curve(1, from, to, ease);                                                                 // 大きさの倍率。重ねると掛け算
export const colorTo = list => { const c = list.map(q => okrgb(...q)), m = c.length;                                               // 生まれた色 → list[0] → list[1] …
  return { table(T) { for (let j = 0; j <= LUT; j++) { const u = j / LUT * m, s = Math.min(m - 1, u | 0), f = u - s, q = j * 6 + 2;
    T[q] = s ? 1 : f; for (let k = 0; k < 3; k++) T[q + 1 + k] = s ? c[s - 1][k] * (1 - f) + c[s][k] * f : c[0][k] * f; } } }; };

// ---------- 種類ごとの入れ物（Pool） ----------
class Kind {
  constructor(name, d, cap) {
    this.name = name; this.max = Math.min(cap, d.max || cap); this.n = 0; this.add = d.add || 0; this.dropped = 0; this.stretch = d.stretch ?? 0.35;
    const b = new ArrayBuffer(this.max * 4 * FIELDS.length); this.F = FIELDS.map((f, k) => this[f] = new Float32Array(b, k * this.max * 4, this.max));
    this.init = [...d.init].sort((a, b) => a.ord - b.ord); this.act = d.act.filter(a => a.step);
    const T = this.T = new Float32Array((LUT + 1) * 6); for (let j = 0; j <= LUT; j++) T[j * 6] = T[j * 6 + 1] = 1; for (const a of d.act) a.table?.(T);
    this.keepOrder = this.add < 1; this.move = new Int32Array(this.keepOrder ? this.max : 0);
  }
  spawn(n, x0, y0, x1, y1, o, R) {
    const a = this.n, e = this.n = a + n, vx = o.vx || 0, vy = o.vy || 0, cx = o.tx, cy = o.ty;
    for (let i = a; i < e; i++) { const f = (i - a + 1) / n, x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f;
      this.x[i] = x; this.y[i] = y; this.vx[i] = vx; this.vy[i] = vy; this.age[i] = 0; this.inv[i] = 1 / 60; this.size[i] = 10; this.rot[i] = 0; this.spin[i] = 0; this.shape[i] = 0;
      this.r[i] = this.g[i] = 1; this.b[i] = 0.9; this.seed[i] = R(); this.cx[i] = x; this.cy[i] = y; }  // zone と speed('out') は発生点を中心に使う
    for (const q of this.init) q.init(this, a, e, R, o);
    if (cx != null) this.cx.fill(cx, a, e); if (cy != null) this.cy.fill(cy, a, e);
  }
  step() {
    let n = this.n; if (!n) return;
    for (const a of this.act) a.step(this, n);
    const { x, y, vx, vy, age, inv, rot, spin } = this; let dead = 0;
    for (let i = 0; i < n; i++) { x[i] += vx[i]; y[i] += vy[i]; rot[i] += spin[i]; age[i] += 1; if (age[i] * inv[i] >= 0.9999) dead++; }
    if (!dead) return;
    if (this.keepOrder) {                                // 重なり順が見える種類：順番を保って前へ詰める
      const m = this.move; let k = 0, first = 0; while (age[first] * inv[first] < 0.9999) first++;
      for (let i = first; i < n; i++) if (age[i] * inv[i] < 0.9999) m[k++] = i;
      for (const f of this.F) for (let j = 0; j < k; j++) f[first + j] = f[m[j]];
      this.n = first + k;
    } else {                                             // 加算光は順番が見えない：最後の1個で穴を埋める
      for (let i = 0; i < n;) if (age[i] * inv[i] >= 0.9999) { n--; if (i < n) for (const f of this.F) f[i] = f[n]; } else i++;
      this.n = n;
    }
  }
}

// ---------- 発生器（Emitter ＋ Rate） ----------
class Emitter {
  constructor(P, k, o) { this.P = P; this.kind = k; this.o = o; this.perStep = o.perStep ?? 1; this.x = this.px = o.x || 0; this.y = this.py = o.y || 0; this.on = o.on ?? true; this.live = true; this.acc = 0; }
  tick() {                                               // 小数の perStep は貯めて 1 を超えた分だけ出す。動いた分は前の位置との間に散らす
    if (!this.on) { this.px = this.x; this.py = this.y; this.acc = 0; return; }
    this.acc += this.perStep; const n = this.acc | 0; if (n < 1) return; this.acc -= n;
    this.P._spawn(this.kind, n, this.px, this.py, this.x, this.y, this.o, this.P.cap * (1 - this.P.reserve)); this.px = this.x; this.py = this.y;
  }
  stop() { this.live = false; this.on = false; }         // 二度と使わない発生器を外す（出た粒子は寿命まで残る）
}

const NONE = Object.freeze({});
export class Particles {
  // cap 全種類の合計の上限。reserve 流し続ける発生器には使わせず、一度きりの emit（ごほうびの演出）に取っておく割合
  constructor({ cap = 6000, R, reserve = 0.1 } = {}) {
    let s = 1; this.R = R || (() => (s = s * 16807 % 2147483647) / 2147483647);
    this.cap = cap; this.reserve = reserve; this.kinds = new Map(); this.order = []; this.streams = []; this.count = 0; this.dropped = 0; this.born = 0;
  }
  define(name, d) {
    const K = new Kind(name, { init: [], act: [], ...d }, this.cap), old = this.kinds.get(name); if (old) this.count -= old.n;
    this.kinds.set(name, K); this.order = [...this.kinds.values()].sort((a, b) => a.add - b.add); return K; // 描く順：通常の色 → 加算の光
  }
  kind(name) { const K = this.kinds.get(name); if (!K) throw new Error('粒子: 未定義の種類 ' + name); return K; }
  _spawn(K, n, x0, y0, x1, y1, o, cap) {                 // 上限なら新しく生まれる分を間引く（今見えている物は消さない）
    const m = Math.max(0, Math.min(n, K.max - K.n, Math.floor(cap) - this.count)); if (m < n) { this.dropped += n - m; K.dropped += n - m; }
    if (m > 0) { K.spawn(m, x0, y0, x1, y1, o, this.R); this.count += m; this.born += m; } return m;
  }
  emit(name, x, y, o = NONE) { const n = o.n ?? 1, m = (n | 0) + (n % 1 > 0 && this.R() < n % 1 ? 1 : 0); return this._spawn(this.kind(name), m, x, y, x, y, o, this.cap); } // 実際に生まれた数
  stream(name, o = NONE) { const e = new Emitter(this, this.kind(name), o); this.streams.push(e); return e; }
  step() {
    const S = this.streams; let k = 0, c = 0; for (let i = 0; i < S.length; i++) if (S[i].live) S[k++] = S[i]; S.length = k;
    for (const K of this.order) { K.step(); c += K.n; } this.count = c;
    for (let i = 0; i < k; i++) S[i].tick();
  }
  clear() { for (const K of this.order) K.n = 0; this.count = 0; }
  write(buf, back = 0) {                                 // back = 今の歩から何歩ぶん戻した位置を書くか（描画が歩の間に来たとき用。0〜1）
    const room = Math.floor(buf.length / STRIDE); let q = 0, w = 0;
    for (const K of this.order) { const n = Math.min(K.n, room - w), { x, y, vx, vy, age, inv, size, rot, shape, r, g, b, seed, T, add, stretch } = K;
      for (let i = 0; i < n; i++) { const j = (age[i] * inv[i] * LUT + 0.5 | 0) * 6, a = T[j], z = size[i] * T[j + 1]; if (a <= 0.002 || z <= 0.05) continue; // 見えない物は GPU へ送らない
        const m = 1 - T[j + 2], s = shape[i]; let ro = rot[i], st = 1;
        if (s === 6) { const v = Math.sqrt(vx[i] * vx[i] + vy[i] * vy[i]); st = 1 + v * stretch; if (v > 0.01) ro = Math.atan2(vy[i], vx[i]); }     // 筋：進む向きへ速さの分だけ伸びる
        else if (s === 4) st = SIN[(age[i] * 9 + seed[i] * 1024) & 1023];                                            // 花びら：ひらひら裏返る（-1〜1）
        buf[q] = x[i] - vx[i] * back; buf[q + 1] = y[i] - vy[i] * back; buf[q + 2] = z; buf[q + 3] = ro; buf[q + 4] = s;
        buf[q + 5] = r[i] * m + T[j + 3]; buf[q + 6] = g[i] * m + T[j + 4]; buf[q + 7] = b[i] * m + T[j + 5]; buf[q + 8] = a; buf[q + 9] = add; buf[q + 10] = st; q += STRIDE; w++; }
    }
    return w;
  }
}
