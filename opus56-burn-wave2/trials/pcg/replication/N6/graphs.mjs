// 3つのルールの盤面を、同じ形の「状態の図」に直す。ルールは V1/V2/V3 のファイルを import して使う (書き換えない)。
// g = { next: 状態ごとの行き先の一覧 (-1 = 勝ち), dead, stuck, dist, N } 状態0 = 始まり。勝ちの状態は数えない。
import * as V1 from '../V1/variant.mjs';
import * as R2 from '../V2/rules.mjs';
import * as G2 from '../V2/gen.mjs';
import * as I3 from '../V3/ice.mjs';
import * as G3 from '../V3/gen.mjs';
const P = '../../src/';
const RU = await import(P + 'rules.mjs'), CO = await import(P + 'common.mjs'), SO = await import(P + 'solver.mjs'), GR = await import(P + 'gen_reverse.mjs'), CD = await import(P + 'codec.mjs');
export const rng = CO.rng;
const CL = ['S', 'M', 'L'];

export function finish(next, keyBits) { // 後ろ向きにたどって「まだ勝てる」を塗る。残りが手詰まり
  const N = next.length, rev = Array.from({ length: N }, () => []), dist = new Array(N).fill(Infinity), q = [];
  next.forEach((m, i) => { for (const t of m) if (t < 0) { if (dist[i] === Infinity) { dist[i] = 1; q.push(i); } } else rev[t].push(i); });
  for (let i = 0; i < q.length; i++) for (const s of rev[q[i]]) if (dist[s] === Infinity) { dist[s] = dist[q[i]] + 1; q.push(s); }
  const dead = dist.map(v => v === Infinity), stuck = next.map(m => m.length === 0);
  const canStuck = stuck.slice(), z = []; stuck.forEach((v, i) => v && z.push(i)); for (const i of z) for (const s of rev[i]) if (!canStuck[s]) { canStuck[s] = true; z.push(s); }
  return { next, dead, stuck, canStuck, dist, N, len: dist[0], keyBits };
}
// ---- V1 置いたら動かせない板
const w1 = p => { let k = 1; for (const x of p) k = k * 64 + x; return k; };
function build1(b) {
  const p = V1.prep(b), mask = pl => RU.reach(p.cb, p.fixed.concat(pl), RU.S), id = new Map([[1, 0]]), st = [[]], next = [];
  for (let h = 0; h < st.length; h++) { const m = mask(st[h]), o = []; next.push(o);
    for (const s of V1.moves(p, st[h], m)) { const pl = st[h].concat(s).sort((x, y) => x - y); if (RU.has(mask(pl), RU.G)) { o.push(-1); continue; } const k = w1(pl); let j = id.get(k); if (j === undefined) { j = st.length; id.set(k, j); st.push(pl); } o.push(j); } }
  const g = finish(next, 6 * p.K); g.owner = () => { const e = V1.explore(p); return { dead: e.dead, pDead: e.pDead, len: V1.solve(p).length }; }; return g;
}
// ---- V2 踏むと沈む飛び石
function build2(b) {
  const c = R2.compile(b), full = (1 << c.n) - 1, id = new Map([[c.n << c.n | full, 0]]), st = [[c.n, full]], next = [];
  for (let h = 0; h < st.length; h++) next.push(R2.moves(c, ...st[h]).map(m => { if (m === R2.GOAL) return -1; const k2 = st[h][1] & ~(1 << m), k = m << c.n | k2; if (!id.has(k)) { id.set(k, st.length); st.push([m, k2]); } return id.get(k); }));
  const g = finish(next, 4 + c.n); g.owner = () => { const a = R2.analyse(c); return { dead: a.doomed, pDead: a.pRandom, len: R2.solve(c).len }; }; return g;
}
// ---- V3 すべる氷
function build3(b) {
  const c = I3.compile(b), id = new Map([[c.start, 0]]), st = [c.start], next = [];
  for (let h = 0; h < st.length; h++) { const o = []; next.push(o); for (let d = 0; d < 4; d++) { const t = I3.slide(c, st[h], d); if (t === st[h]) continue; if (t === c.goal) { o.push(-1); continue; } if (!id.has(t)) { id.set(t, st.length); st.push(t); } o.push(id.get(t)); } }
  const g = finish(next, 7); g.cells = b.w * b.h; g.owner = () => { const a = I3.analyze(c); return { dead: a.nDead, pDead: a.pDead, len: I3.solve(c).len }; }; return g;
}
const dup2 = b => { const enc = q => q.w + ':' + q.stones.map(s => s[0] * 100 + s[1] * 10 + s[2]).sort((x, y) => x - y); const p = enc(b), k = enc({ ...b, stones: b.stones.map(([x, y, z]) => [x, b.h - 1 - y, z]) }); return p < k ? p : k; };
const dup3 = b => { const f = z => { const Y = y => z ? b.h - 1 - y : y; return [b.w, b.h, Y(b.sy), Y(b.gy)] + '|' + b.rocks.map(([x, y]) => Y(y) * b.w + x).sort((p, q) => p - q); }; const a = f(0), c = f(1); return a < c ? a : c; };
export const RULES = {
  V1: { name: '置いたら動かせない板', gen: (r, i) => { const o = V1.genReverse(r, CL[i % 3]); return { board: o.board, attempts: o.attempts }; }, build: build1, dup: CD.dupKey },
  V2: { name: '踏むと沈む飛び石', gen: (r, i) => { const o = G2.genReverse(r, CL[i % 3], 3); return { board: o.board, attempts: o.attempts }; }, build: build2, dup: dup2 },
  V3: { name: 'すべる氷', gen: (r, i) => { const o = G3.genB(r, G3.CLASSES[CL[i % 3]]); return { board: o.b, attempts: o.attempts }; }, build: build3, dup: dup3 },
};
// ---- はじめから戻せるルール
// 橋の板: リポジトリの本来のルール。行き先は必要になった状態だけ調べて覚える
export function lazyBridge(board) {
  const cb = RU.compile(board), s0 = RU.initial(cb), id = new Map([[SO.keyOf(cb, s0), 0]]), st = [s0], next = [];
  const g = { next, reversible: true, visited: () => st.length };
  g.fill = i => { const cur = st[i], o = [], tried = new Set(); for (let p = 0; p < cb.lens.length; p++) { const tag = cb.lens[p] * 100 + cur.pos[p]; if (tried.has(tag)) continue; tried.add(tag);
    for (const t of RU.targets(cb, cur, p)) { const pos = cur.pos.slice(); pos[p] = t.to; const s = { pos, at: t.side }; if (RU.isWin(cb, s)) { o.push(-1); continue; } const k = SO.keyOf(cb, s); let j = id.get(k); if (j === undefined) { j = st.length; id.set(k, j); st.push(s); } o.push(j); } }
    return next[i] = o; };
  return g;
}
// 1手目から幅優先で最短手数だけ求める (lazyBridge 用)
export function lazyLen(g, cap = 60000) { const d = new Map([[0, 0]]), q = [0]; for (let i = 0; i < q.length && q.length < cap; i++) for (const t of g.next[q[i]] || g.fill(q[i])) { if (t < 0) return d.get(q[i]) + 1; if (!d.has(t)) { d.set(t, d.get(q[i]) + 1); q.push(t); } } return -1; }
// 飛び石: 石が沈まない版。花は踏むと集まる (踏んだら消える)。岸へも戻れる
export function build2R(b) {
  const c = R2.compile(b), full = (1 << c.n) - 1, id = new Map([[c.n + ',' + c.F, 0]]), st = [[c.n, c.F]], next = [];
  for (let h = 0; h < st.length; h++) { const [p, f] = st[h], o = []; next.push(o); const to = [];
    if (p === c.n) to.push(...c.start); else for (let d = 0; d < 4; d++) { const j = c.dirs[p][d][0]; if (j !== undefined) to.push(j); else if (d === 0 && c.toG[p] && !f) to.push(-1); else if (d === 1 && b.stones[p][0] <= b.maxD) to.push(c.n); }
    for (const j of to) { if (j < 0) { o.push(-1); continue; } const s = [j, j === c.n ? f : f & ~(1 << j)], k = s.join(); if (!id.has(k)) { id.set(k, st.length); st.push(s); } o.push(id.get(k)); } }
  return finish(next, 0);
}
export function repoBoards(seed, per, lens, cap = 4000) { // リポジトリの (b) の盤面を手数の段ごとに per 枚
  CO.opts.feasible = true; const r = rng(seed), seen = new Set(), got = Object.fromEntries(lens.map(l => [l, []]));
  for (let i = 0; i < cap && lens.some(l => got[l].length < per); i++) { const o = GR.genReverse(r, CL[i % 3]), s = SO.solve(RU.compile(o.board)), k = CD.dupKey(o.board); if (!s.solvable || !got[s.length] || got[s.length].length >= per || seen.has(k)) continue; seen.add(k); got[s.length].push(lazyBridge(o.board)); }
  CO.opts.feasible = false; return got;
}
