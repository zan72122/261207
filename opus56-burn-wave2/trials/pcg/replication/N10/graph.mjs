// 盤面 → 到達できる全状態のグラフ。遷移は本物の rules.mjs / solver.mjs の関数だけで作る (勝った状態から先へは進まない)。
import { initial, targets, isWin } from '../../src/rules.mjs';
import { keyOf } from '../../src/solver.mjs';
// 返り値: { N, st, key, idx, win, adj:[[i,to,次の状態]...] (物理的な合法手の全部。順番は rules の順), d (渡り切るまでの最短手数) } / cap を超えたら null
// maxDepth を渡すと、初めからその手数より先は広げない (最短の道の上の状態だけは正しい d になる)
export function graph(cb, cap = Infinity, maxDepth = Infinity) {
  const s0 = initial(cb), idx = new Map([[keyOf(cb, s0), 0]]), st = [s0], key = [keyOf(cb, s0)], win = [isWin(cb, s0)], adj = [], dep = [0];
  for (let h = 0; h < st.length; h++) {
    const out = []; adj.push(out); if (win[h] || dep[h] >= maxDepth) continue;
    const s = st[h];
    for (let i = 0; i < cb.lens.length; i++) for (const t of targets(cb, s, i)) {
      const pos = s.pos.slice(); pos[i] = t.to; const n = { pos, at: t.side }, k = keyOf(cb, n); let j = idx.get(k);
      if (j === undefined) { j = st.length; if (j >= cap) return null; idx.set(k, j); st.push(n); key.push(k); win.push(isWin(cb, n)); dep.push(dep[h] + 1); }
      out.push([i, t.to, j]);
    }
  }
  const N = st.length, rev = Array.from({ length: N }, () => []); adj.forEach((a, u) => { for (const e of a) rev[e[2]].push(u); });
  const d = new Int32Array(N).fill(-1); let q = []; for (let v = 0; v < N; v++) if (win[v]) { d[v] = 0; q.push(v); }
  for (let h = 0; h < q.length; h++) for (const u of rev[q[h]]) if (d[u] < 0) { d[u] = d[q[h]] + 1; q.push(u); }
  return { N, st, key, idx, win, adj, d };
}
