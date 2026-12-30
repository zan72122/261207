// 変種ルール「置いたら動かせない板」と検証器・全状態の調査・生成器2方式。
// 盤面の形式は元のまま: planks の at='S' は手持ちの板、at=[..] は最初からの固定の橋 (動かせない)。
// 1手 = 手持ちの板を1枚、手前の岸から歩いて行ける範囲に接する、長さの合う空いた置き場にかける。
import { compile, reach, has, S, G } from '../../src/rules.mjs';
import { plankLen, RETRY } from '../../src/common.mjs';

// 岩の数は元と同じ。板は「手持ち hand」と「固定の橋 fixed」に分けた (元: S 2 / M 2-3 / L 3-4 枚)。両方式とも同じ表を使う。
export const CLASSES = {
  S: { w: 4, h: 3, rocks: [4, 5], hand: [2, 3], fixed: [0, 1] },
  M: { w: 5, h: 4, rocks: [6, 8], hand: [3, 4], fixed: [0, 2] },
  L: { w: 6, h: 5, rocks: [8, 11], hand: [4, 6], fixed: [0, 2] },
};
// feasible = true: どう置いても渡れない板の組 (長さの最大公約数が岸から岸までの距離を割り切らない) を引かない。付随実験用。本計測は false (元の本計測と同じ)
export const opts = { feasible: false };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
export function drawSpec(r, cls) {
  for (;;) { const s = draw(r, cls); if (!opts.feasible || (s.w + 1) % [...s.hand, ...s.fixed].reduce(gcd) === 0) return s; }
}
function draw(r, cls) {
  const c = CLASSES[cls], lens = n => Array.from({ length: n }, () => plankLen(r)).sort();
  return { cls, w: c.w, h: c.h, rocks: r.int(...c.rocks), hand: lens(r.int(...c.hand)), fixed: lens(r.int(...c.fixed)) };
}

// ---------- ルール本体 ----------
// 状態 = 自分でかけた置き場の集合 (長さは置き場で決まるので、残りの手持ちもこれで決まる)
export function prep(board) {
  const cb = compile(board);
  const fixed = cb.start.filter(p => p !== cb.STACK);
  const hand = [0, 0, 0, 0]; cb.start.forEach((p, i) => { if (p === cb.STACK) hand[cb.lens[i]]++; });
  const base = new Array(cb.slots.length).fill(false);
  for (const f of fixed) { base[f] = true; for (const c of cb.conflict[f]) base[c] = true; }
  return { cb, fixed, hand, base, K: hand[1] + hand[2] + hand[3] };
}
const maskOf = (P, placed) => reach(P.cb, P.fixed.concat(placed), S);
export function moves(P, placed, mask, noWaste = false) {
  const { cb, base } = P, left = P.hand.slice(), out = [];
  for (const p of placed) left[cb.slots[p].len]--;
  for (const s of cb.slots) {
    if (base[s.id] || left[s.len] <= 0) continue;
    const a = has(mask, s.a), b = has(mask, s.b);
    if (!a && !b) continue;
    if (noWaste && a && b) continue;
    let ok = true;
    for (const p of placed) if (p === s.id || cb.conflict[p].includes(s.id)) { ok = false; break; }
    if (ok) out.push(s.id);
  }
  return out;
}
const keyOf = a => { let k = 1; for (const x of a) k = k * 64 + x; return k; }; // 昇順・最大6枚 → 37bit
const insert = (a, x) => { const o = a.slice(); let i = o.length; while (i > 0 && o[i - 1] > x) i--; o.splice(i, 0, x); return o; };

// 検証器 (BFS)。最初の勝ちで止まる。
export function solve(P, cap = 300000) {
  if (P.cb.slots.length > 63) throw new Error('置き場が多すぎる');
  const m0 = maskOf(P, []);
  if (has(m0, G)) return { solvable: true, length: 0, solution: [], states: 1, capped: false };
  const seen = new Set([keyOf([])]), q = [{ pl: [], m: m0, prev: null, mv: -1 }];
  for (let h = 0; h < q.length; h++) {
    const cur = q[h];
    for (const s of moves(P, cur.pl, cur.m)) {
      const pl = insert(cur.pl, s), k = keyOf(pl);
      if (seen.has(k)) continue; seen.add(k);
      const n = { pl, m: maskOf(P, pl), prev: cur, mv: s };
      if (has(n.m, G)) { const sol = []; for (let t = n; t.prev; t = t.prev) sol.push(t.mv); return { solvable: true, length: sol.length, solution: sol.reverse(), states: seen.size, capped: false }; }
      q.push(n);
      if (seen.size > cap) return { solvable: false, length: -1, solution: null, states: seen.size, capped: true };
    }
  }
  return { solvable: false, length: -1, solution: null, states: seen.size, capped: false };
}

// 全状態の調査。勝ちは終点。1手ごとに板が1枚増えるので巡回はなく、後ろから正確に計算できる。
export function explore(P, noWaste = false, cap = 300000) {
  const id = new Map([[keyOf([]), 0]]), st = [{ pl: [], m: maskOf(P, []) }], next = [];
  for (let h = 0; h < st.length; h++) {
    const cur = st[h];
    if (has(cur.m, G)) { next.push(null); continue; }
    const nx = [];
    for (const s of moves(P, cur.pl, cur.m, noWaste)) {
      const pl = insert(cur.pl, s), k = keyOf(pl); let j = id.get(k);
      if (j === undefined) { j = st.length; id.set(k, j); st.push({ pl, m: maskOf(P, pl) }); if (j > cap) return { capped: true, states: st.length }; }
      nx.push(j, s);
    }
    next.push(nx);
  }
  const n = st.length, can = new Uint8Array(n), pS = new Float64Array(n), pP = new Float64Array(n);
  let win = 0, dead = 0, deadMovable = 0;
  for (let i = n - 1; i >= 0; i--) {
    const nx = next[i];
    if (nx === null) { can[i] = 1; win++; continue; }
    if (!nx.length) { pS[i] = pP[i] = 1; dead++; continue; }
    let a = 0, c = 0; const byLen = [0, 0, 0, 0], sum = [0, 0, 0, 0];
    for (let t = 0; t < nx.length; t += 2) { const j = nx[t], l = P.cb.slots[nx[t + 1]].len; a += pS[j]; if (can[j]) c = 1; byLen[l]++; sum[l] += pP[j]; }
    can[i] = c; pS[i] = a / (nx.length / 2);
    // もう1つの「でたらめ」: 置ける手持ちの板を1枚等確率で選び、その板の置き場を等確率で選ぶ
    let w = 0, u = 0; for (let l = 1; l <= 3; l++) if (byLen[l]) { const k = P.hand[l] - st[i].pl.filter(p => P.cb.slots[p].len === l).length; w += k; u += k * sum[l] / byLen[l]; }
    pP[i] = u / w;
    if (!c) { dead++; deadMovable++; }
  }
  let firstBad = 0; const f = next[0] || []; for (let t = 0; t < f.length; t += 2) if (!can[f[t]]) firstBad++;
  return { capped: false, states: n, win, dead, deadMovable, canWin: can[0] === 1, pDead: pS[0], pDeadPlank: pP[0], firstMoves: f.length / 2, firstBad };
}

// ---------- 独立な確認 (compile / reach を使わず、座標と升目だけで判定) ----------
export function rawGame(board) {
  const { w, h } = board, rock = new Set(board.rocks.map(q => q.join()));
  const node = (x, y) => x === 0 ? 'S' : x === w + 1 ? 'G' : rock.has(x + ',' + y) ? x + ',' + y : null;
  const cells = ([x1, y1, x2, y2]) => { const o = []; if (y1 === y2) for (let x = x1 + 1; x < x2; x++) o.push(x + ',' + y1); else for (let y = y1 + 1; y < y2; y++) o.push(x1 + ',' + y); return o; };
  const g = { hand: board.planks.filter(p => p.at === 'S').map(p => p.len), edges: [], occ: new Set(), used: new Set() };
  const lay = at => { g.edges.push([node(at[0], at[1]), node(at[2], at[3])]); cells(at).forEach(c => g.occ.add(c)); g.used.add(at.join()); };
  board.planks.forEach(p => { if (p.at !== 'S') lay(p.at); });
  g.walk = () => { const m = new Set(['S']), todo = ['S']; while (todo.length) { const u = todo.pop(); for (const [a, b] of g.edges) { const v = a === u ? b : b === u ? a : null; if (v && !m.has(v)) { m.add(v); todo.push(v); } } } return m; };
  g.legal = at => {
    const [x1, y1, x2, y2] = at; if (!((y1 === y2 && x1 < x2) || (x1 === x2 && y1 < y2 && x1 >= 1 && x1 <= w))) return false;
    const len = x2 - x1 + y2 - y1; if (len < 1 || len > 3 || !g.hand.includes(len)) return false;
    const a = node(x1, y1), b = node(x2, y2); if (!a || !b || y1 < 0 || y2 >= h) return false;
    if (g.used.has(at.join()) || cells(at).some(c => rock.has(c) || g.occ.has(c))) return false;
    const m = g.walk(); return m.has(a) || m.has(b);
  };
  g.put = at => { if (!g.legal(at)) return false; g.hand.splice(g.hand.indexOf(at[2] - at[0] + at[3] - at[1]), 1); lay(at); return true; };
  g.won = () => g.walk().has('G');
  g.all = () => { const o = []; for (let y = 0; y < h; y++) for (let x = 0; x <= w; x++) for (let l = 1; l <= 3; l++) { for (const at of [[x, y, x + l, y], [x, y, x, y + l]]) if (g.legal(at)) o.push(at); } return o; };
  return g;
}
// 解答 (座標の列) を最初から再生。勝つのは最後の1手だけであること
export function replay(board, sol) {
  const g = rawGame(board);
  for (const at of sol) { if (g.won()) return false; if (!g.put(at)) return false; }
  return g.won();
}
// BFS と別の考え方: 岸から岸への単純な道を全部たどり、必要な手持ちの板の最少枚数を求める (無駄な板は役に立たないので、これが最短手数に等しい)
export function pathMin(P) {
  const { cb, base, fixed } = P, isF = new Set(fixed), adj = Array.from({ length: cb.N }, () => []);
  for (const s of cb.slots) if (isF.has(s.id) || !base[s.id]) { adj[s.a].push([s.b, s]); adj[s.b].push([s.a, s]); }
  let best = Infinity; const left = P.hand.slice(), vis = new Uint8Array(cb.N), use = [];
  (function go(u) {
    if (u === G) { best = Math.min(best, use.length); return; }
    if (use.length >= best) return;
    vis[u] = 1;
    for (const [v, s] of adj[u]) {
      if (vis[v]) continue;
      if (isF.has(s.id)) { go(v); continue; }
      if (!left[s.len] || use.some(p => cb.conflict[p].includes(s.id))) continue;
      left[s.len]--; use.push(s.id); go(v); use.pop(); left[s.len]++;
    }
    vis[u] = 0;
  })(S);
  return best === Infinity ? -1 : best;
}

// ---------- 生成器 (a) ランダム配置＋局所の制約チェック ----------
export function localOK(P) {
  const { cb, hand, base, fixed } = P, deg = new Array(cb.N).fill(0), byLen = [0, 0, 0, 0];
  for (const s of cb.slots) { const f = fixed.includes(s.id); if (!f && !base[s.id]) byLen[s.len]++; if (f || (!base[s.id] && hand[s.len])) { deg[s.a]++; deg[s.b]++; } }
  if (deg.some(d => d === 0)) return false;                                   // C1 どの足場にも、手持ちの板が合う空いた置き場か固定の橋がある
  for (let l = 1; l <= 3; l++) if (hand[l] && byLen[l] < 2) return false;      // C2 どの手持ちの板にも空いた置き場が2か所以上
  return !has(maskOf(P, []), G);                                              // C3 最初から渡れない
}
export function connectedOK(P) { // 参考の前ふるい: 長さが合う置き場と固定の橋をたどって岸から岸へ届くか (枚数は見ない)
  const { cb, hand, base, fixed } = P; let m = 1 << S, grew = true;
  while (grew) { grew = false; for (const s of cb.slots) if (fixed.includes(s.id) || (!base[s.id] && hand[s.len])) { const a = has(m, s.a), b = has(m, s.b); if (a !== b) { m |= (1 << s.a) | (1 << s.b); grew = true; } } }
  return has(m, G);
}
const boardOf = (spec, rocks, at) => ({ w: spec.w, h: spec.h, rocks, planks: [...spec.hand.map(len => ({ len, at: 'S' })), ...spec.fixed.map((len, i) => ({ len, at: at[i] }))] });
export function genRandom(r, cls) {
  let spec;
  for (let attempts = 1; ; attempts++) {
    if (attempts % RETRY === 1) spec = drawSpec(r, cls);
    const cells = []; for (let x = 1; x <= spec.w; x++) for (let y = 0; y < spec.h; y++) cells.push([x, y]);
    const rocks = r.shuffle(cells).slice(0, spec.rocks), cb0 = compile({ w: spec.w, h: spec.h, rocks, planks: [] }), used = [], at = [];
    for (const len of spec.fixed) {
      const c = cb0.slots.filter(s => s.len === len && !used.includes(s.id) && !cb0.conflict[s.id].some(t => used.includes(t)));
      if (!c.length) break;
      const s = r.pick(c); used.push(s.id); at.push([s.x1, s.y1, s.x2, s.y2]);
    }
    if (at.length < spec.fixed.length) continue;
    const board = boardOf(spec, rocks, at);
    if (localOK(prep(board))) return { board, attempts, spec };
  }
}

// ---------- 生成器 (b) 完成状態からの逆向き生成 ----------
// 完成状態: 全部の板 (手持ち＋固定) が川にかかり、岸から岸までつながっている。向こう岸の側から板をつないで作り、足場が無ければ岩を作る。
// そこから手持ちの板を1枚ずつ手前の岸へ戻す。最初に戻す1枚は「外すと渡れなくなる板」。戻した枚数 steps が正解手順の上限。
const K = (x, y) => x + ',' + y;
function attemptB(r, spec) {
  const { w, h } = spec, rocks = new Map(), keep = new Set(), bars = [];
  const lens = [...spec.hand, ...spec.fixed], nh = spec.hand.length;
  const node = (x, y) => x === 0 ? 'S' : x === w + 1 ? 'G' : K(x, y);
  const inner = ([x1, y1, x2, y2]) => { const o = []; for (let i = 1; i < x2 - x1 + y2 - y1; i++) o.push(x1 === x2 ? K(x1, y1 + i) : K(x1 + i, y1)); return o; };
  const walk = (from, on) => { const m = new Set([from]); let g = true; while (g) { g = false; for (const i of on) { const [x1, y1, x2, y2] = bars[i], a = node(x1, y1), b = node(x2, y2); if (m.has(a) !== m.has(b)) { m.add(a); m.add(b); g = true; } } } return m; };
  const commit = (i, s) => { bars[i] = s; for (const [x, y] of [[s[0], s[1]], [s[2], s[3]]]) if (x >= 1 && x <= w) rocks.set(K(x, y), [x, y]); inner(s).forEach(c => keep.add(c)); };
  const order = r.shuffle(lens.map((_, i) => i)), on = [];
  { const i = order[0], y = r.int(0, h - 1); commit(i, [w + 1 - lens[i], y, w + 1, y]); on.push(i); }
  for (const i of order.slice(1)) {
    const len = lens[i], m = walk('G', on), linked = m.has('S'), from = [], c = [];
    for (const n of m) if (n === 'S') for (let y = 0; y < h; y++) from.push([0, y]); else if (n !== 'G') from.push(rocks.get(n));
    for (const [ax, ay] of from) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const bx = ax + dx * len, by = ay + dy * len;
      if (by < 0 || by >= h || bx < 0 || bx > w || (ax === 0 && dx === 0)) continue;
      const s = ax < bx || ay < by ? [ax, ay, bx, by] : [bx, by, ax, ay], q = inner(s);
      if (q.some(z => rocks.has(z) || keep.has(z))) continue;                                   // 途中に岩か、ほかの板がある
      if (bx >= 1 && !rocks.has(K(bx, by)) && (keep.has(K(bx, by)) || rocks.size >= spec.rocks)) continue;
      if (on.some(j => bars[j].join() === s.join())) continue;
      c.push([s, linked ? 1 : dx < 0 ? 4 : dx > 0 ? 0.5 : 1.5]);                                 // まだ手前の岸に届いていなければ、岸へ近づくつなぎ方を優先
    }
    if (!c.length) return null;
    let u = r() * c.reduce((t, q) => t + q[1], 0), s = c[0][0]; for (const q of c) { u -= q[1]; if (u <= 0) { s = q[0]; break; } }
    commit(i, s); on.push(i);
  }
  if (!walk('G', on).has('S')) return null;
  // ここから1枚ずつ戻す。どの時点でも、残っている手持ちの板はすべて手前の岸から歩いて行ける所にあること (=逆にたどれば合法手)
  let cur = on.slice(); const back = [];
  while (cur.some(i => i < nh)) {
    const c = cur.filter(i => i < nh).filter(i => { const rest = cur.filter(j => j !== i), m = walk('S', rest); return !m.has('G') && rest.every(j => j >= nh || m.has(node(bars[j][0], bars[j][1]))); });
    if (!c.length) return null;
    const i = r.pick(c); back.push(bars[i]); cur = cur.filter(j => j !== i);
  }
  const free = []; for (let x = 1; x <= w; x++) for (let y = 0; y < h; y++) if (!rocks.has(K(x, y)) && !keep.has(K(x, y))) free.push([x, y]);
  for (const c of r.shuffle(free)) { if (rocks.size >= spec.rocks) break; rocks.set(K(...c), c); }
  if (rocks.size !== spec.rocks) return null;
  return { board: boardOf(spec, r.shuffle([...rocks.values()]), bars.slice(nh)), steps: back.length, planned: back.reverse() };
}
export function genReverse(r, cls) {
  let spec;
  for (let attempts = 1; ; attempts++) {
    if (attempts % RETRY === 1) spec = drawSpec(r, cls);
    const res = attemptB(r, spec);
    if (res) return { ...res, attempts, spec };
  }
}
