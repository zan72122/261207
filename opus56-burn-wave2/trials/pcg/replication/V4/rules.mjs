// 丸太を川に押して橋にする — ルールと検証器 (ビット演算)
// マス: x=0..B-1 手前の岸、x=B..B+R-1 川、その右が向こう岸 (盤外。丸太は上げられない)。番号 = y*W+x (W=B+R)、全体31マス以下。
// 1手 = 丸太を1マス押す。水に落ちた丸太は消えて、そのマスが橋になる。橋の上は、うさぎも丸太も通れる。
// 勝ち = うさぎの歩ける範囲に、川のいちばん向こうの列の橋が入る。
export const DIRS = ['R', 'L', 'D', 'U'];
export function compile(b) {
  const W = b.B + b.R, N = W * b.h; if (N > 31) throw new Error('盤が大きすぎる');
  let trees = 0, bank = 0, river = 0, last = 0, c0 = 0, cE = 0, logs = 0;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < W; x++) { const m = 1 << (y * W + x); if (x < b.B) bank |= m; else river |= m; if (x === W - 1) { last |= m; cE |= m; } if (x === 0) c0 |= m; }
  for (const t of b.trees) trees |= 1 << t; for (const l of b.logs) logs |= 1 << l;
  const all = N === 31 ? 0x7fffffff : (1 << N) - 1;
  return { W, h: b.h, N, all, land: bank & ~trees, river, last, n0: all & ~c0, nE: all & ~cE, logs, rabbit: b.rabbit };
}
export function flood(c, free, m) {
  for (;;) { const n = (m | ((m << 1) & c.n0) | ((m >>> 1) & c.nE) | (m << c.W) | (m >>> c.W)) & free; if (n === m) return m; m = n; }
}
const low = m => 31 - Math.clz32(m & -m);

// 状態の表 (開番地ハッシュ)。鍵 = 丸太の集合, 橋の集合, うさぎの範囲の最小マス
const TB = 1 << 21, table = new Int32Array(TB).fill(-1), MAX = 300000 + 64;
const L = new Int32Array(MAX), Br = new Int32Array(MAX), P = new Uint8Array(MAX), slot = new Int32Array(MAX), prev = new Int32Array(MAX), mv = new Uint8Array(MAX), win = new Uint8Array(MAX);
let cnt = 0;
function clear() { for (let i = 0; i < cnt; i++) table[slot[i]] = -1; cnt = 0; }
function put(l, b, p) { // 新しければ番号、既にあれば ~番号
  let h = Math.imul(l, 0x9E3779B1) ^ Math.imul(b, 0x85EBCA6B) ^ Math.imul(p + 1, 0xC2B2AE35); h = (h ^ (h >>> 15)) & (TB - 1);
  for (;;) { const i = table[h]; if (i < 0) break; if (L[i] === l && Br[i] === b && P[i] === p) return ~i; h = (h + 1) & (TB - 1); }
  table[h] = cnt; slot[cnt] = h; L[cnt] = l; Br[cnt] = b; P[cnt] = p; win[cnt] = 0; return cnt++;
}
// full=false: 最短手順が見つかったら止める (検証)。full=true: 到達できる全状態を調べ、枝も残す (手詰まり分析)。勝った状態からは先へ進まない。
export function explore(c, { cap = 300000, full = false } = {}) {
  clear();
  const off = full ? [0] : null, to = full ? [] : null, ed = full ? [] : null;
  put(c.logs, 0, low(flood(c, c.land & ~c.logs, 1 << c.rabbit))); prev[0] = -1;
  let first = -1;
  for (let i = 0; i < cnt; i++) {
    if (!win[i]) {
      const l = L[i], br = Br[i], walk = c.land | br, free = walk & ~l, water = c.river & ~br, re = flood(c, free, 1 << P[i]), open = free | water;
      for (let d = 0; d < 4; d++) {
        let q = d === 0 ? l & ((re << 1) & c.n0) & ((open >>> 1) & c.nE) : d === 1 ? l & ((re >>> 1) & c.nE) & ((open << 1) & c.n0) : d === 2 ? l & (re << c.W) & (open >>> c.W) : l & (re >>> c.W) & (open << c.W);
        while (q) {
          const o = q & -q; q ^= o;
          const t = d === 0 ? o << 1 : d === 1 ? o >>> 1 : d === 2 ? o << c.W : o >>> c.W;
          let nl = l ^ o, nb = br; if (t & water) nb |= t; else nl |= t;
          const r2 = flood(c, (c.land | nb) & ~nl, o), w = (r2 & c.last) !== 0;
          let k = put(nl, nb, low(r2));
          if (k >= 0) {
            prev[k] = i; mv[k] = low(o) << 2 | d; if (w) { win[k] = 1; if (first < 0) first = k; if (!full) return { solvable: true, capped: false, states: cnt, ...path(k) }; }
            if (cnt > cap) return { solvable: first >= 0, capped: true, states: cnt, length: -1, solution: null };
          } else k = ~k;
          if (full) { to.push(k); ed.push(d); }
        }
      }
    }
    if (full) off.push(to.length);
  }
  const base = { solvable: first >= 0, capped: false, states: cnt, ...(first >= 0 ? path(first) : { length: -1, solution: null }) };
  return full ? { ...base, off, to, ed, win: win.slice(0, cnt) } : base;
}
function path(k) { const s = [], ids = [k]; while (prev[k] >= 0) { s.push([mv[k] >> 2, mv[k] & 3]); k = prev[k]; ids.push(k); } return { length: s.length, solution: s.reverse(), ids: ids.reverse() }; }

// 手詰まり分析: 勝ちへ届く状態を逆にたどって印をつける。印のない状態 = もう勝てない。
export function analyze(c, r, plays = 100, limit = 300) {
  const g = explore(c, { full: true }); if (g.capped || !g.solvable) return g;
  const n = g.states, deg = new Int32Array(n + 1); for (const t of g.to) deg[t + 1]++;
  for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
  const fill = deg.slice(), src = new Int32Array(g.to.length);
  for (let i = 0; i < n; i++) for (let e = g.off[i]; e < g.off[i + 1]; e++) src[fill[g.to[e]]++] = i;
  const alive = new Uint8Array(n), st = []; for (let i = 0; i < n; i++) if (g.win[i]) { alive[i] = 1; st.push(i); }
  while (st.length) { const i = st.pop(); for (let e = deg[i]; e < deg[i + 1]; e++) if (!alive[src[e]]) { alive[src[e]] = 1; st.push(src[e]); } }
  let dead = 0, wins = 0, silent = 0; for (let i = 0; i < n; i++) { wins += g.win[i]; if (!alive[i]) { dead++; if (g.off[i + 1] > g.off[i]) silent++; } }
  const bad = i => { let b = 0; for (let e = g.off[i]; e < g.off[i + 1]; e++) b += !alive[g.to[e]]; return b; };
  // でたらめ: 押せる手を一様に選ぶ。川好き: 半分の確率で、川へ向かう手があればそれだけから選ぶ。
  // undo=true: 手詰まりになる手は、その場で1手戻す (戻した回数 U を数える)。W = 手詰まりになった手のうち、丸太を水に落とした手の割合の分子。
  const play = (bias, undo) => { let D = 0, V = 0, S = 0, U = 0, W = 0, X = 0; for (let k = 0; k < plays; k++) { let i = 0, s = 0; for (; s < limit && alive[i] && !g.win[i]; s++) { const a = g.off[i], m = g.off[i + 1] - a; let e = a + Math.floor(r() * m); if (bias && r() < 0.5) { let q = 0; while (q < m && g.ed[a + q] === 0) q++; if (q) e = a + Math.floor(r() * q); } const t = g.to[e]; if (!alive[t]) { if (undo) { U++; continue; } if (Br[t] !== Br[i]) W++; } i = t; } if (!alive[i]) { D++; S += s; } else if (g.win[i]) { V++; X += s; } } return { D: D / plays, V: V / plays, S: D ? S / D : 0, U: U / plays, W, Dn: D, X: V ? X / V : 0 }; };
  let risky = 0; for (const i of g.ids.slice(0, -1)) risky += bad(i) > 0;
  return { solvable: true, capped: false, states: n, length: g.length, dead, wins, silent, choices: g.to.length / (n - wins), alive, g, first: bad(0) / (g.off[1] - g.off[0]), risky, rand: play(false), river: play(true), undo: play(false, true) };
}
