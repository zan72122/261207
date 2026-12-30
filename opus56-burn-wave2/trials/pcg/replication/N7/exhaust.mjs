// 小サイズの盤面を全部調べる (V1 と V4)。生成器を通さず、仕様の範囲にある盤面を1枚ずつ数え上げる = ルールの性質そのもの
import { v1, v4, parts } from './game.mjs';
import { compile } from '../../src/rules.mjs';
const combos = function* (a, k, s = 0, p = []) { if (p.length === k) { yield p; return; } for (let i = s; i <= a.length - (k - p.length); i++) yield* combos(a, k, i + 1, p.concat([a[i]])); };
const multi = function* (k, s = 1, p = []) { if (!k) { yield p; return; } for (let l = s; l <= 3; l++) yield* multi(k - 1, l, p.concat(l)); };
const tally = () => ({ boards: 0, solvable: 0, safe: 0, safeFork: 0, histSolvable: {}, histSafe: {}, histSafeFork: {}, states: 0 });
const put = (t, q, w = 1) => { const inc = (h, k) => h[k] = (h[k] || 0) + w; t.boards += w; t.states += q.states; if (!q.ok) return; t.solvable += w; inc(t.histSolvable, q.len); if (q.dead) return; t.safe += w; inc(t.histSafe, q.len); if (q.fork) { t.safeFork += w; inc(t.histSafeFork, q.len); } };
export function v1S() { // 岩4〜5個 × 手持ち2〜3枚 × 固定の橋0〜1枚。上下に裏返した岩の並びは片方だけ調べて2倍に数える
  const t = tally(), cells = parts.box(4, 3), hands = [...multi(2), ...multi(3)];
  for (const n of [4, 5]) for (const rocks of combos(cells, n)) {
    const id = f => rocks.map(([x, y]) => (f ? 2 - y : y) * 4 + x).sort((p, q) => p - q).join(), a = id(0), b = id(1); if (a > b) continue; const w = a === b ? 1 : 2;
    const slots = compile({ w: 4, h: 3, rocks, planks: [] }).slots;
    for (const s of [null, ...slots]) for (const hand of hands) { const planks = hand.map(len => ({ len, at: 'S' })); if (s) planks.push({ len: s.len, at: [s.x1, s.y1, s.x2, s.y2] }); const q = v1.chk({ w: 4, h: 3, rocks, planks }); if (q.len !== 0) put(t, q, w); }
  }
  return t;
}
export function v4S(cls = 'S', Rs = [1], trees = [1, 2, 3], extra = [0, 1]) { // 木 × 丸太 × うさぎの居場所 (同じ範囲は1つと数える)。上下に裏返した物は別に数える
  const t = tally(), C = v4.classes[cls];
  for (const R of Rs) { const b0 = { cls, B: C.B, R, h: C.h }, cells = parts.bank(b0), W = C.B + R;
    for (const nt of trees) for (const T of combos(cells, nt)) { const free = cells.filter(c => !T.includes(c)); for (const e of extra) for (const L of combos(free, R + e)) {
      const left = new Set(free.filter(c => !L.includes(c)));
      while (left.size) { const s = left.values().next().value, q = [s]; left.delete(s); for (const c of q) for (const n of [c % W < C.B - 1 ? c + 1 : -1, c % W ? c - 1 : -1, c + W, c - W]) if (left.delete(n)) q.push(n); put(t, v4.chk({ ...b0, trees: T, logs: L, rabbit: s })); } } } }
  return t;
}
