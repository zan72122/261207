// 検証器: 幅優先探索 (BFS)。最短手順の長さは「板を動かした回数」。
import { reach, targets, isWin, initial, lowest } from './rules.mjs';

export function keyOf(cb, st) {
  // 同じ長さの板は区別しない。主人公の位置は「歩いて行ける範囲」だけが意味を持つ。
  const g = [[], [], [], []];
  st.pos.forEach((p, i) => g[cb.lens[i]].push(p));
  let k = lowest(reach(cb, st.pos, st.at));
  for (const a of g) { a.sort((x, y) => x - y); for (const p of a) k = k * 64 + p; }
  return k; // 6bit × 板5枚 + 4bit < 2^53
}

// 返り値: { solvable, capped, length, solution:[[板, 行き先]...], states, }
// states = 調べた状態の数。解けない盤面では到達できる全状態を調べ切った数になる。
export function solve(cb, cap = 300000) {
  if (cb.slots.length > 62) throw new Error('置き場が多すぎる');
  const s0 = initial(cb);
  if (isWin(cb, s0)) return { solvable: true, capped: false, length: 0, solution: [], states: 1 };
  const seen = new Set([keyOf(cb, s0)]);
  const q = [{ st: s0, prev: null, mv: null }];
  for (let head = 0; head < q.length; head++) {
    const cur = q[head];
    const tried = new Set();
    for (let i = 0; i < cb.lens.length; i++) {
      const tag = cb.lens[i] * 100 + cur.st.pos[i];
      if (tried.has(tag)) continue; tried.add(tag);
      for (const t of targets(cb, cur.st, i)) {
        const pos = cur.st.pos.slice(); pos[i] = t.to;
        const st = { pos, at: t.side };
        const k = keyOf(cb, st);
        if (seen.has(k)) continue;
        seen.add(k);
        const node = { st, prev: cur, mv: [i, t.to] };
        if (isWin(cb, st)) {
          const sol = []; for (let n = node; n.mv; n = n.prev) sol.push(n.mv);
          return { solvable: true, capped: false, length: sol.length, solution: sol.reverse(), states: seen.size };
        }
        q.push(node);
        if (seen.size > cap) return { solvable: false, capped: true, length: -1, solution: null, states: seen.size };
      }
    }
  }
  return { solvable: false, capped: false, length: -1, solution: null, states: seen.size };
}
