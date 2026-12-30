// 生成の内側で使う BFS。src/solver.mjs と同じ状態の数え方 (keyOf) を使い、途中の状態 (主人公が岸にいない) からも測れる。
const SRC = '../../src/';
const { compile, targets, reach, has, S } = await import(SRC + 'rules.mjs');
export const CAP = 300000;

function* nexts(cb, st) {
  const tried = new Set();
  for (let i = 0; i < cb.lens.length; i++) {
    const tag = cb.lens[i] * 100 + st.pos[i];
    if (tried.has(tag)) continue; tried.add(tag);
    for (const t of targets(cb, st, i)) { const pos = st.pos.slice(); pos[i] = t.to; yield { pos, at: t.side }; }
  }
}
// 歩ける範囲を1回だけ求め、鍵と勝ちの判定に使い回す。鍵の作り方は solver.mjs の keyOf と同じ (run.mjs で solve() の状態数・手数と突き合わせる)。
const buf = [[], [], [], []];
function look(cb, st) {
  const mask = reach(cb, st.pos, st.at); let k = 31 - Math.clz32(mask & -mask);
  for (const g of buf) g.length = 0;
  for (let i = 0; i < st.pos.length; i++) { const g = buf[cb.lens[i]], p = st.pos[i]; let j = g.length; while (j > 0 && g[j - 1] > p) { g[j] = g[j - 1]; j--; } g[j] = p; }
  for (const g of buf) for (const p of g) k = k * 64 + p;
  look.win = (mask >> 1 & 1) === 1; return k;
}
// st から最寄りの勝ちまでの最短手数。states は solve() と同じ数え方 (見つけた状態の数)。
export function distance(cb, st) {
  const k0 = look(cb, st); if (look.win) return { d: 0, states: 1 };
  const seen = new Set([k0]); let layer = [st], d = 0;
  while (layer.length) {
    d++; const nx = [];
    for (const s of layer) for (const t of nexts(cb, s)) {
      const k = look(cb, t); if (seen.has(k)) continue; seen.add(k);
      if (look.win) return { d, states: seen.size };
      nx.push(t); if (seen.size > CAP) return { d: -1, states: seen.size, capped: true };
    }
    layer = nx;
  }
  return { d: -1, states: seen.size };
}
// st0 から勝たずに行ける全状態を広げ (勝ちの状態は端として止める)、各状態から最寄りの勝ちまでの最短手数を付ける。
// どの手も戻せるので、辺は両向き。勝ちの状態すべてを出発点にした幅優先で1回で求まる。
export function expand(cb, st0) {
  const id = new Map([[look(cb, st0), 0]]), sts = [st0], adj = [[]], win = [look.win];
  for (let h = 0; h < sts.length; h++) {
    if (win[h]) continue;
    for (const t of nexts(cb, sts[h])) {
      const k = look(cb, t); let j = id.get(k);
      if (j === undefined) { j = sts.length; id.set(k, j); sts.push(t); adj.push([]); win.push(look.win); if (j > CAP) return { capped: true, states: j, sts: [], dist: [] }; }
      adj[h].push(j); adj[j].push(h);
    }
  }
  const dist = new Int32Array(sts.length).fill(-1), q = [];
  win.forEach((w, i) => { if (w) { dist[i] = 0; q.push(i); } });
  for (let h = 0; h < q.length; h++) for (const j of adj[q[h]]) if (dist[j] < 0) { dist[j] = dist[q[h]] + 1; q.push(j); }
  return { sts, dist, states: sts.length, onS: i => has(reach(cb, sts[i].pos, sts[i].at), S) };
}
export { compile, S };
