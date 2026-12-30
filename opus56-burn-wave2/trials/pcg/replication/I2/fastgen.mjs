// 担当 I2: 生成器 (a)(b) の独立再実装。両方式とも同じ部品（整数のビット盤）の上に書き、書き方の差をなくす。
// 元の src/gen_random.mjs / src/gen_reverse.mjs は読んでいない。DESIGN.md の文章だけが仕様。
//
// 盤面の表し方: マス c = y*w + (x-1) を 1bit。岩の集合 R は 30bit 以内の整数1つ。S=bit30, G=bit31。
// 置き場 id (9bit) = マス | (長さ-1)<<5 | 種類<<7。種類 0:横(左端のマス) 1:縦(上端) 2:手前の岸とマス 3:マスと向こう岸
// 「途中に岩がない」「交差しない」は、どちらも途中のマスの集合 mid と整数の AND が 0 かどうかで決まる。
import { CLASSES, drawSpec, RETRY } from '../../src/common.mjs';

export const SB = 1 << 30, GB = 1 << 31, STACK = 511;
export const popc = v => { v -= v >>> 1 & 0x55555555; v = (v & 0x33333333) + (v >>> 2 & 0x33333333); return Math.imul(v + (v >>> 4) & 0x0f0f0f0f, 0x01010101) >>> 24; };
const kth = (m, k) => { while (k-- > 0) m &= m - 1; return 31 - Math.clz32(m & -m); };

const geo = {};
for (const cls of Object.keys(CLASSES)) {
  const { w, h } = CLASSES[cls], n = w * h, ends = new Int32Array(512), mid = new Int32Array(512);
  const board = (1 << n) - 1, col = new Int32Array(w + 2), guard = new Int32Array(4);
  for (let c = 0; c < n; c++) { const x = c % w + 1; col[x] |= 1 << c; for (let d = 1; d <= 3; d++) if (x + d <= w) guard[d] |= 1 << c; }
  for (let d = 1; d <= 3; d++) for (let c = 0; c < n; c++) {
    const x = c % w + 1, y = (c / w) | 0, L = (d - 1) << 5;
    const set = (t, e, step, from) => { const id = c | L | t << 7; ends[id] = e; let m = 0; for (let k = 1; k < d; k++) m |= 1 << (from + step * k); mid[id] = m; };
    if (x + d <= w) set(0, 1 << c | 1 << (c + d), 1, c);
    if (y + d < h) set(1, 1 << c | 1 << (c + d * w), w, c);
    if (x === d) set(2, 1 << c | SB, -1, c);
    if (x === w + 1 - d) set(3, 1 << c | GB, 1, c);
  }
  geo[cls] = { cls, w, h, n, ends, mid, board, col, guard };
}
export { geo };

// 手間の数え上げ（機械に左右されない量）。両方式で同じ所に入れてある。
export const K_ = { attempts: 0, specs: 0, rocks: 0, planks: 0, rand: 0, scans: 0, floods: 0, f1: 0, f2: 0, f3: 0, f4: 0 };
export const resetCount = () => { for (const k in K_) K_[k] = 0; };

// 両方式で共有する作業用の配列
const pos = new Int32Array(4);
let ends, mid, np = 0, r = null;
const flood = mask => { // mask から板づたいに歩いて行ける足場
  K_.floods++;
  for (let grew = true; grew;) { grew = false; for (let i = 0; i < np; i++) { const e = ends[pos[i]]; if (e & mask && e & ~mask) { mask |= e; grew = true; } } }
  return mask;
};
const rnd = k => { K_.rand++; return (r() * k) | 0; };
const coin = p => { K_.rand++; return r() < p; };

export const cfg = { stackP: 0.5, bankC1: true, leftBias: true };

// 出力先: 1盤面 = 整数 8 個 [岩, 板の数, 位置×4, 試行回数, 戻した手数]。クラスは classOf(i) で決まる
const emit = (out, o, R, tries, steps) => { out[o] = R; out[o + 1] = np; for (let i = 0; i < 4; i++) out[o + 2 + i] = i < np ? pos[i] : -1; out[o + 6] = tries; out[o + 7] = steps; };

// ---------- (a) ランダム配置＋局所の制約チェック ----------
const mH = new Int32Array(4), mV = new Int32Array(4), mA = new Int32Array(4), mB = new Int32Array(4), cnt = new Int32Array(4);
function tryRandom(g, spec) {
  const { w, n, col, guard } = g, lens = spec.lens;
  let R = 0;
  for (let k = spec.rocks; k > 0;) { const b = 1 << rnd(n); if (R & b) continue; R |= b; k--; K_.rocks++; }
  // C1・C2: 手持ちの長さごとに置き場を全部ビットで求める
  let inc = 0;
  for (let i = 0, last = 0; i < np; i++) {
    const d = lens[i]; if (d === last) continue; last = d; K_.scans++;
    let a = R & R >> d & guard[d], v = R & R >> d * w, s = R & col[d], t = R & col[w + 1 - d];
    if (d > 1) { a &= ~(R >> 1); v &= ~(R >> w); s &= ~(R << 1); t &= ~(R >> 1); }
    if (d > 2) { a &= ~(R >> 2); v &= ~(R >> 2 * w); s &= ~(R << 2); t &= ~(R >> 2); }
    const c = popc(a) + popc(v) + popc(s) + popc(t);
    if (c < 2) { K_.f2++; return -1; }                         // C2
    mH[d] = a; mV[d] = v; mA[d] = s; mB[d] = t; cnt[d] = c;
    inc |= a | a << d | v | v << d * w | s | t | (s ? SB : 0) | (t ? GB : 0);
  }
  if ((inc & g.board) !== R || cfg.bankC1 && (inc & (SB | GB)) !== (SB | GB)) { K_.f1++; return -1; } // C1（岸も足場）
  // 板: 半々で岸の上、そうでなければ合う置き場から等確率
  let M = 0;
  for (let i = 0; i < np; i++) pos[i] = STACK;
  for (let i = 0; i < np; i++) {
    K_.planks++;
    if (coin(cfg.stackP)) continue;
    const d = lens[i], L = (d - 1) << 5; let id = -1;
    for (let t = 0; t < 8; t++) {
      let k = rnd(cnt[d]), q = popc(mH[d]), ty = 0, m = mH[d];
      if (k >= q) { k -= q; q = popc(m = mV[d]); ty = 1; if (k >= q) { k -= q; q = popc(m = mA[d]); ty = 2; if (k >= q) { k -= q; m = mB[d]; ty = 3; } } }
      id = kth(m, k) | L | ty << 7;
      if (mid[id] & M || pos[0] === id || pos[1] === id || pos[2] === id || pos[3] === id) { id = -1; continue; }
      break;
    }
    if (id < 0) { K_.f4++; return -1; }
    pos[i] = id; M |= mid[id];
  }
  if (flood(SB) & GB) { K_.f3++; return -1; }                   // C3
  return R;
}

// ---------- (b) 完成状態からの逆向き生成 ----------
const zob = new Int32Array(512); { let a = 12345; for (let i = 0; i < 512; i++) { a = Math.imul(a ^ a >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; zob[i] = a ^ a >>> 13; } }
const hist = new Int32Array(16);
let bR = 0, bF = 0, bBudget = 0; // 岩 / 手順で使う途中のマス（岩を置いてはいけない） / あと何個岩を作れるか
const hashState = K => { let s = Math.imul(32 - Math.clz32(K & -K), 0x3f4a7c15); for (let i = 0; i < np; i++) s = s + zob[pos[i]] | 0; return s; };

// 歩いて行ける範囲 K から、長さ d の板をかけられる先を1つ選ぶ。from = 今の位置（同じ所は除く）。M = ほかの板の途中のマス
function pickFrom(g, K, d, from, M, wantS, allowStack) {
  K_.scans++;
  const { w, board, col, guard } = g, Kc = K & board, blk = bR | M;
  const T = (bBudget > 0 ? board & ~bF : bR) & ~K, hasS = (K & SB) !== 0;
  let hg = guard[d], vg = board, ag = col[d];
  if (d > 1) { hg &= ~(blk >> 1); vg &= ~(blk >> w); ag &= ~(blk << 1); }
  if (d > 2) { hg &= ~(blk >> 2); vg &= ~(blk >> 2 * w); ag &= ~(blk << 2); }
  let l = T & Kc >> d & hg, rr = Kc & T >> d & hg, v = (T & Kc >> d * w | Kc & T >> d * w) & vg, s = (hasS ? T : Kc) & ag;
  if (from !== STACK) { const b = ~(1 << (from & 31)), t = from >> 7; if (t === 0) { l &= b; rr &= b; } else if (t === 1) v &= b; else if (t === 2) s &= b; }
  const L = (d - 1) << 5;
  if (!hasS && s && wantS) return kth(s, rnd(popc(s))) | L | 2 << 7;
  if (!hasS && cfg.leftBias && (l | s) && coin(0.5)) { rr = 0; v = 0; }
  const nl = popc(l), nr = popc(rr), nv = popc(v), ns = popc(s), tot = nl + nr + nv + ns + (allowStack ? 1 : 0);
  if (tot === 0) return -1;
  let k = rnd(tot);
  if (k < nl) return kth(l, k) | L;
  if ((k -= nl) < nr) return kth(rr, k) | L;
  if ((k -= nr) < nv) return kth(v, k) | L | 1 << 7;
  if ((k -= nv) < ns) return kth(s, k) | L | 2 << 7;
  return STACK;
}
const lay = (g, i, id) => { // 板 i を id に置き、足りない足場は岩として作る
  K_.planks++; pos[i] = id; bF |= mid[id];
  const add = ends[id] & g.board & ~bR; if (add) { bR |= add; bBudget--; K_.rocks++; }
};
let bSteps = 0;
function tryReverse(g, spec) {
  const { w, h, n, board } = g, lens = spec.lens, [T0, T1] = CLASSES[g.cls].T;
  for (let i = 0; i < np; i++) pos[i] = STACK;
  // 勝った瞬間: 最後の板 p が向こう岸にかかっている
  const p = rnd(np), dp = lens[p], a = rnd(h) * w + (w - dp);
  bR = 0; bF = 0; bBudget = spec.rocks;
  lay(g, p, a | (dp - 1) << 5 | 3 << 7);
  let K = 1 << a, M = mid[pos[p]];
  // ほかの板: 半々で岸の上、そうでなければ主人公の後ろにつながっている
  for (let i = 0; i < np; i++) {
    if (i === p) continue;
    if (coin(cfg.stackP)) { K_.planks++; continue; }
    const id = pickFrom(g, K, lens[i], STACK, M, false, false);
    if (id < 0) { K_.planks++; continue; }
    lay(g, i, id); K |= ends[id]; M |= mid[id];
  }
  const goal = T0 + rnd(T1 - T0 + 1), cap = T1 + 3;
  let nh = 0;
  for (let step = 1; step <= cap; step++) {
    // 板を1枚選ぶ（最初は必ず p）。取って、どちらかの側に立ち、そこから届く先へ戻す
    let done = false;
    for (let t = 0, i = step === 1 ? p : rnd(np); t < 8 && !done; t++, i = step === 1 ? p : (i + 1) % np) {
      const from = pos[i];
      if (from === STACK ? !(K & SB) : !(ends[from] & K)) continue;
      let side = K;
      if (from !== STACK) {
        pos[i] = STACK;
        if (step === 1) side = flood(1 << a);
        else { const e = ends[from], u = e & -e; side = flood(coin(0.5) ? u : e ^ u); }
      }
      let mo = 0; for (let j = 0; j < np; j++) if (j !== i) mo |= mid[pos[j]];
      const id = pickFrom(g, side, lens[i], from, mo, step >= goal - 1, from !== STACK && (side & SB) !== 0);
      if (id < 0) { pos[i] = from; continue; }
      pos[i] = id;
      const K2 = id === STACK ? side : flood(side), hs = hashState(K2); // 前と同じ状態に戻る手は捨てる
      let seen = false; for (let q = 0; q < nh; q++) if (hist[q] === hs) { seen = true; break; }
      if (seen) { pos[i] = from; continue; }
      lay(g, i, id); K = K2; hist[nh++] = hs; done = true;
    }
    if (!done) { K_.f1++; return -1; }                           // 動かせる板がない
    if (step >= goal && K & SB) {
      // 飾りの岩: 手順で使う途中のマスを避ける
      let free = board & ~bR & ~bF;
      if (popc(free) < bBudget) { K_.f3++; return -1; }
      for (; bBudget > 0; bBudget--) { const c = 1 << kth(free, rnd(popc(free))); free ^= c; bR |= c; K_.rocks++; }
      bSteps = step; return bR;
    }
  }
  K_.f2++; return -1;                                            // 上限まで戻しても岸に着かない
}

export function generate(method, cls, rand, out, o) {
  const g = geo[cls]; ends = g.ends; mid = g.mid; r = rand;
  const go = method === 'a' ? tryRandom : tryReverse;
  let tries = 0;
  for (;;) {
    const spec = drawSpec(rand, cls); np = spec.lens.length; K_.specs++;
    pos[2] = pos[3] = STACK;
    for (let t = 0; t < RETRY; t++) {
      tries++; K_.attempts++;
      const R = go(g, spec);
      if (R !== -1) { emit(out, o, R, tries, method === 'a' ? 0 : bSteps); lensOut.set(spec.lens, (o >> 3) * 4); return; }
    }
  }
}
export let lensOut = null; export const setLensOut = a => { lensOut = a; };

export function toBoard(cls, out, o, lens) { // 整数 → rules.mjs の形
  const { w, h, n } = geo[cls], rocks = [], planks = [];
  for (let c = 0; c < n; c++) if (out[o] >> c & 1) rocks.push([c % w + 1, (c / w) | 0]);
  for (let i = 0; i < out[o + 1]; i++) {
    const id = out[o + 2 + i], len = lens[(o >> 3) * 4 + i];
    if (id === STACK) { planks.push({ len, at: 'S' }); continue; }
    const c = id & 31, d = (id >> 5 & 3) + 1, t = id >> 7, x = c % w + 1, y = (c / w) | 0;
    planks.push({ len, at: t === 0 ? [x, y, x + d, y] : t === 1 ? [x, y, x, y + d] : t === 2 ? [0, y, x, y] : [x, y, w + 1, y] });
  }
  return { w, h, rocks, planks };
}
