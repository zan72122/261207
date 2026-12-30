// 状態グラフと、遊ぶ子のモデル (吸収マルコフ連鎖)
import { compile, reach, targets, isWin, initial, S } from '../../src/rules.mjs';
import { keyOf, solve } from '../../src/solver.mjs';

export const CAP = 60000; // 非勝利状態がこれを超えたら厳密解をやめて試行に切り替える
const popMax = (cb, mask) => { let x = 0; for (let n = 0; n < cb.N; n++) if ((mask >> n) & 1) x = Math.max(x, cb.nodes[n].x); return x; };

// 勝ち以外で行ける全状態を数え上げる。勝ちは吸収状態 (行き先 -1)。
export function graph(cb, cap = CAP) {
  const s0 = initial(cb), id = new Map([[keyOf(cb, s0), 0]]), st = [s0];
  const ptr = [0], to = [], mul = [], dm = []; // dm: 板の中心が何列ぶん前へ動く手か
  const winIds = new Map();
  const mid = p => p === cb.STACK ? 0 : (cb.slots[p].x1 + cb.slots[p].x2) / 2;
  let capped = false;
  for (let u = 0; u < st.length; u++) {
    const cur = st[u], seen = new Map(); // 見分けのつかない板 (岸に重ねた同じ長さ) は1本の辺にまとめ、枚数を重みにする
    const cnt = {}; cb.lens.forEach((l, i) => { const t = l * 100 + cur.pos[i]; cnt[t] = (cnt[t] || 0) + 1; });
    for (let i = 0; i < cb.lens.length; i++) {
      const tag = cb.lens[i] * 100 + cur.pos[i]; if (seen.has(tag)) continue; seen.set(tag, 1);
      for (const t of targets(cb, cur, i)) {
        const pos = cur.pos.slice(); pos[i] = t.to; const nx = { pos, at: t.side }, k = keyOf(cb, nx);
        let v;
        if (isWin(cb, nx)) { if (!winIds.has(k)) winIds.set(k, -1 - winIds.size); v = winIds.get(k); }
        else { v = id.get(k); if (v === undefined) { if (st.length >= cap) { capped = true; v = -1e9; } else { v = st.length; id.set(k, v); st.push(nx); } } }
        to.push(v); mul.push(cnt[tag]); dm.push(mid(t.to) - mid(cur.pos[i]));
      }
    }
    ptr.push(to.length);
    if (capped) break;
  }
  const n = st.length, fact = [1, 1, 2, 6, 24, 120];
  const X = new Float64Array(n), orb = new Float64Array(n);
  if (!capped) for (let u = 0; u < n; u++) {
    X[u] = popMax(cb, reach(cb, st[u].pos, st[u].at));
    // 板を区別したときに同じ見た目になる状態の数 (対称な重みを作るため)
    const g = {}, L = {}; cb.lens.forEach((l, i) => { const t = l * 100 + st[u].pos[i]; g[t] = (g[t] || 0) + 1; L[l] = (L[l] || 0) + 1; });
    let o = 1; for (const l in L) o *= fact[L[l]]; for (const t in g) o /= fact[g[t]]; orb[u] = o;
  }
  // 板の中心の合計 (「板を前に運ぶ子」用)
  const M = Float64Array.from(st, s => s.pos.reduce((a, p) => a + mid(p), 0));
  return { n, capped, ptr: Int32Array.from(ptr), to: Int32Array.from(to), mul: Float64Array.from(mul), dm, back: Uint8Array.from(dm, v => v < 0 ? 1 : 0), X, M, orb, st, wins: winIds.size, W: cb.w + 1 };
}

// 期待手数: h(u) = 1 + Σ P(u→v) h(v), h(勝ち)=0。
// P(u→v) ∝ 枚数(u,v)·f(v) の形なので、c(u,v)=orb(u)·枚数·f(u)·f(v) は対称。(D-C)h = D·1 を共役勾配法で解く。
// 勝ちの状態の f は fwin(辺) で与える。
export function hitting(g, f, fwin) {
  const { n, ptr, to, mul, orb } = g, D = new Float64Array(n), c = new Float64Array(to.length);
  for (let u = 0; u < n; u++) for (let e = ptr[u]; e < ptr[u + 1]; e++) { const v = to[e]; c[e] = orb[u] * mul[e] * f[u] * (v >= 0 ? f[v] : fwin(u, e)); D[u] += c[e]; }
  const x = new Float64Array(n), r = D.slice(), z = new Float64Array(n), p = new Float64Array(n), Ap = new Float64Array(n);
  let rz = 0; for (let i = 0; i < n; i++) { z[i] = r[i] / D[i]; p[i] = z[i]; rz += r[i] * z[i]; }
  const rz0 = rz; let it = 0;
  for (; it < 20000 && rz > 1e-24 * rz0; it++) {
    let pAp = 0;
    for (let u = 0; u < n; u++) { let s = D[u] * p[u]; for (let e = ptr[u]; e < ptr[u + 1]; e++) if (to[e] >= 0) s -= c[e] * p[to[e]]; Ap[u] = s; pAp += s * p[u]; }
    const a = rz / pAp; let nz = 0;
    for (let i = 0; i < n; i++) { x[i] += a * p[i]; r[i] -= a * Ap[i]; z[i] = r[i] / D[i]; nz += r[i] * z[i]; }
    const b = nz / rz; rz = nz; for (let i = 0; i < n; i++) p[i] = z[i] + b * p[i];
  }
  // 元の式に戻して残差を確かめる
  let res = 0; for (let u = 0; u < n; u++) { let s = 0; for (let e = ptr[u]; e < ptr[u + 1]; e++) if (to[e] >= 0) s += c[e] * x[to[e]]; res = Math.max(res, Math.abs(x[u] - 1 - s / D[u]) / x[u]); }
  return { h: x[0], x, it, res, c, D };
}
// 対称性の確認 (可逆性): c(u,v) = c(v,u)
export function symmetric(g) {
  const m = new Map(); const { n, ptr, to, mul, orb } = g;
  for (let u = 0; u < n; u++) for (let e = ptr[u]; e < ptr[u + 1]; e++) if (to[e] >= 0) m.set(u * n + to[e], (m.get(u * n + to[e]) || 0) + orb[u] * mul[e]);
  for (const [k, v] of m) { const u = Math.floor(k / n), w = k % n; if (m.get(w * n + u) !== v) return false; }
  return true;
}
// 勝ちまでの距離 (全状態)
export function distances(g) {
  const { n, ptr, to } = g, d = new Int32Array(n).fill(-1), q = [];
  for (let u = 0; u < n; u++) for (let e = ptr[u]; e < ptr[u + 1]; e++) if (to[e] < 0) { d[u] = 1; q.push(u); break; }
  for (let i = 0; i < q.length; i++) { const u = q[i]; for (let e = ptr[u]; e < ptr[u + 1]; e++) { const v = to[e]; if (v >= 0 && d[v] < 0) { d[v] = d[u] + 1; q.push(v); } } }
  return d;
}
// 最短解の本数と、後戻りの要否
export function structure(g) {
  const { n, ptr, to, back, X, W } = g, d = distances(g), L = d[0];
  const memo = new Map();
  const rec = u => { // [最短解の本数, うさぎの前線が下がらない最短解があるか, 板を手前へ動かさない最短解があるか]
    if (memo.has(u)) return memo.get(u);
    let cnt = 0, ok1 = false, ok2 = false, stall = 1e9;
    for (let e = ptr[u]; e < ptr[u + 1]; e++) {
      const v = to[e];
      if (v < 0) { if (d[u] === 1) { cnt++; ok1 = true; stall = 0; if (!back[e]) ok2 = true; } }
      else if (d[v] === d[u] - 1) { const [c, a, b, w] = rec(v); cnt += c; stall = Math.min(stall, w + (X[v] > X[u] ? 0 : 1)); if (a && X[v] >= X[u]) ok1 = true; if (b && !back[e]) ok2 = true; }
    }
    const r = [cnt, ok1, ok2, stall]; memo.set(u, r); return r;
  };
  const [nShort, a, b, stall] = rec(0);
  const walk = ok => { const s = new Uint8Array(n), q = [0]; s[0] = 1; for (let i = 0; i < q.length; i++) { const u = q[i]; for (let e = ptr[u]; e < ptr[u + 1]; e++) { const v = to[e]; if (!ok(u, v, e)) continue; if (v < 0) return true; if (!s[v]) { s[v] = 1; q.push(v); } } } return false; };
  const nFirst = ptr[1] - ptr[0]; let good = 0, phys = 0, physGood = 0;
  for (let e = 0; e < ptr[1]; e++) { const v = to[e], y = v < 0 ? L === 1 : d[v] === L - 1; good += y; phys += g.mul[e]; physGood += y ? g.mul[e] : 0; }
  // 一本道: 直前の状態へ戻る手を除くと、最初から渡り切るまで選択肢がずっと1つ
  let oneWay = true; for (let u = 0, prev = -9, k = 0; ; k++) { const c = []; for (let e = ptr[u]; e < ptr[u + 1]; e++) if (to[e] !== prev) c.push(to[e]); if (c.length !== 1 || k > n) { oneWay = false; break; } if (c[0] < 0) break; prev = u; u = c[0]; }
  // 迷いようがない: 直前の手をすぐ戻しさえしなければ、どう置いても必ず最短手数で渡れる
  let noMiss = true; { const q = [[0, -9]], seen = new Set(); while (q.length && noMiss) { const [u, prev] = q.pop(); if (seen.has(u * (n + 10) + prev)) continue; seen.add(u * (n + 10) + prev); for (let e = ptr[u]; e < ptr[u + 1]; e++) { const v = to[e]; if (v === prev) continue; if (v < 0) { if (d[u] !== 1) noMiss = false; } else if (d[v] !== d[u] - 1) noMiss = false; else q.push([v, u]); } } }
  let maxD = 0; for (const v of d) if (v > maxD) maxD = v;
  return { L, nShort, dropShort: !a, backShort: !b, dropAny: !walk((u, v) => v < 0 || X[v] >= X[u]), backAny: !walk((u, v, e) => !back[e]), nFirst, good, goodShare: physGood / phys, maxD, stall, oneWay, noMiss };
}
// k手以内に渡れる確率 (でたらめな子)
export function within(g, c, D, k) {
  const { n, ptr, to } = g; let p = new Float64Array(n), w = 0; p[0] = 1; const out = [];
  for (let t = 0; t < k; t++) { const q = new Float64Array(n); for (let u = 0; u < n; u++) if (p[u] > 0) for (let e = ptr[u]; e < ptr[u + 1]; e++) { const m = p[u] * c[e] / D[u]; if (to[e] < 0) w += m; else q[to[e]] += m; } p = q; out.push(w); }
  return out;
}
// 試行: noBack = 直前の状態へすぐには戻らない (ほかに手がないときだけ戻る)
export function simulate(g, r, trials, limit, noBack, c) {
  const { ptr, to } = g; let sum = 0, cens = 0, sq = 0;
  for (let t = 0; t < trials; t++) {
    let u = 0, prev = -9, k = 0;
    for (;;) {
      if (k >= limit) { cens++; break; }
      let tot = 0; for (let e = ptr[u]; e < ptr[u + 1]; e++) if (!noBack || to[e] !== prev) tot += c[e];
      const all = tot === 0; if (all) for (let e = ptr[u]; e < ptr[u + 1]; e++) tot += c[e];
      let y = r() * tot, v = null; for (let e = ptr[u]; e < ptr[u + 1]; e++) { if (!all && noBack && to[e] === prev) continue; v = to[e]; y -= c[e]; if (y < 0) break; }
      k++; if (v < 0) break; prev = u; u = v;
    }
    sum += k; sq += k * k;
  }
  const m = sum / trials; return { mean: m, se: Math.sqrt(Math.max(0, sq / trials - m * m) / trials), cens };
}
export { compile, solve, initial };
