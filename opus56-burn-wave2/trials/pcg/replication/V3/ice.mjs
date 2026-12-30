// 「すべる氷」の正式ルール・BFS検証器・手詰まりの解析。
// 盤面 { w, h, rocks:[[x,y]..], sy, gy }  氷は x=1..w, y=0..h-1。まわりは雪の壁(岸)で止まる。
// うさぎは手前の岸にくっついた列 (1,sy) から始める。向こう岸は (w+1,gy) の1か所だけ開いていて、そこに友だちがいる。
// 1手 = 上下左右どれかに、岩か壁の手前まですべる。1マスも動けない向きは選べない。gy の行を右へすべり、岩に当たらなければ開いた所に入って止まる = 勝ち。
// たてにすべって開いた所の前を通り過ぎても勝ちにはならない。
export const work = { n: 0 }; // 仕事量: マスを見た/書いた回数 + 乱数を引いた回数 (混雑に左右されない)
export const DIRS = ['R', 'U', 'D', 'L'];
export function compile(b) {
  const W = b.w + 2, wall = new Uint8Array(W * (b.h + 2)).fill(1);
  for (let y = 0; y < b.h; y++) for (let x = 1; x <= b.w; x++) wall[(y + 1) * W + x] = 0;
  for (const [x, y] of b.rocks) wall[(y + 1) * W + x] = 1;
  const goal = (b.gy + 1) * W + b.w + 1; wall[goal] = 0;
  return { W, wall, goal, start: (b.sy + 1) * W + 1, step: [1, -W, W, -1] };
}
// p から向き d へすべって止まるマス。開いた所 (goal) は1マスの奥行きなので、入ったら止まる。
export function slide(c, p, d) {
  const s = c.step[d]; let q = p;
  for (;;) { work.n++; if (q === c.goal || c.wall[q + s]) return q; q += s; }
}
// 検証器 BFS: 状態 = 止まっているマス。states = 調べた状態数 (ゴールを含む)。見つかった時点で打ち切る。
export function solve(c) {
  const prev = new Map([[c.start, null]]), q = [c.start];
  for (let i = 0; i < q.length; i++) for (let d = 0; d < 4; d++) {
    const t = slide(c, q[i], d);
    if (prev.has(t)) continue;
    prev.set(t, [q[i], d]);
    if (t === c.goal) { const sol = []; for (let k = t; prev.get(k); k = prev.get(k)[0]) sol.push(prev.get(k)[1]); return { ok: true, len: sol.length, sol: sol.reverse(), states: prev.size }; }
    q.push(t);
  }
  return { ok: false, len: -1, sol: null, states: prev.size };
}
// 手詰まりの解析: 勝つまでに到達できる停止位置を全部出し、そこからゴールに行けないものを数える。
export function analyze(c) {
  const id = new Map([[c.start, 0]]), q = [c.start], mv = [];
  for (let i = 0; i < q.length; i++) {
    const m = []; mv.push(m);
    if (q[i] === c.goal) continue;
    for (let d = 0; d < 4; d++) { const t = slide(c, q[i], d); if (t === q[i]) continue; if (!id.has(t)) { id.set(t, q.length); q.push(t); } m.push(id.get(t)); }
  }
  const n = q.length, g = id.has(c.goal) ? id.get(c.goal) : -1;
  const dist = new Array(n).fill(Infinity);
  if (g >= 0) { // ゴールから逆にたどる
    const rev = Array.from({ length: n }, () => []); mv.forEach((m, i) => m.forEach(t => rev[t].push(i)));
    dist[g] = 0; const r = [g]; for (let i = 0; i < r.length; i++) for (const s of rev[r[i]]) if (dist[s] === Infinity) { dist[s] = dist[r[i]] + 1; r.push(s); }
  }
  const dead = dist.map(v => v === Infinity), nDead = dead.filter(Boolean).length;
  // 1手で元に戻せない手・何手かけても戻れない手
  let edges = 0, no1 = 0, never = 0;
  const from = mv.map((_, i) => { const s = new Set([i]), l = [i]; for (const v of l) for (const t of mv[v]) if (!s.has(t)) { s.add(t); l.push(t); } return s; });
  mv.forEach((m, i) => m.forEach(t => { if (t === g) return; edges++; if (!mv[t].includes(i)) no1++; if (!from[t].has(i)) never++; }));
  // でたらめに動く (動ける向きから等確率) とき、勝つ前に手詰まりへ入る確率。吸収確率の連立方程式を掃き出し法で厳密に解く。
  let pDead = null, p10 = null, w10 = null, w30 = null;
  if (g >= 0) {
    if (nDead === 0) pDead = 0; else {
      const live = []; const at = new Array(n).fill(-1);
      for (let i = 0; i < n; i++) if (!dead[i] && i !== g) { at[i] = live.length; live.push(i); }
      const k = live.length, A = live.map((i, r) => { const a = new Float64Array(k + 1); a[r] = 1; for (const t of mv[i]) { if (dead[t]) a[k] += 1 / mv[i].length; else if (t !== g) a[at[t]] -= 1 / mv[i].length; } return a; });
      for (let c1 = 0; c1 < k; c1++) { let p = c1; for (let r = c1 + 1; r < k; r++) if (Math.abs(A[r][c1]) > Math.abs(A[p][c1])) p = r; [A[c1], A[p]] = [A[p], A[c1]]; for (let r = 0; r < k; r++) { if (r === c1 || A[r][c1] === 0) continue; const f = A[r][c1] / A[c1][c1]; for (let j = c1; j <= k; j++) A[r][j] -= f * A[c1][j]; } }
      pDead = A[0][k] / A[0][0];
    }
    let v = new Float64Array(n); v[0] = 1; // 10手まで動いたとき
    for (let s = 1; s <= 30; s++) { const u = new Float64Array(n); for (let i = 0; i < n; i++) { if (!v[i]) continue; if (i === g) { u[i] += v[i]; continue; } for (const t of mv[i]) u[t] += v[i] / mv[i].length; } v = u;
      if (s === 10) { p10 = 0; for (let i = 0; i < n; i++) if (dead[i]) p10 += v[i]; w10 = v[g]; } }
    w30 = v[g];
  }
  return { reach: n - (g >= 0 ? 1 : 0), nDead, deadNoMove: mv.filter((m, i) => dead[i] && !m.length).length, pDead, p10, w10, w30, edges, no1, never, dist0: dist[0], mv, dead, g, firstDead: mv[0].filter(t => dead[t]).length };
}
