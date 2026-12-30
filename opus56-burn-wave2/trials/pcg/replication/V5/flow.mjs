// 流れのある川: 元の rules.mjs の合法手を絞るだけの変種。
//   'O' = 元のルール, 'A' = 川→川は下流側か同じ行だけ・岸へ戻せる, 'B' = A に加えて岸へも戻せない
// 行 = 置き場の中心の y (横向きはその行、縦向きは両端のまん中)。rowMode で top / bottom の端に変えて感度を見る。
// 岸にある板は川の上に無いので、どこへ置いてもよい (変種Aで岸へ戻した板も同じ扱い)。
import { targets, isWin, initial } from '../../src/rules.mjs';
import { keyOf } from '../../src/solver.mjs';

export const cfg = { rowMode: 'center' };
export const row = s => cfg.rowMode === 'top' ? s.y1 : cfg.rowMode === 'bottom' ? s.y2 : (s.y1 + s.y2) / 2;

export function moves(cb, st, i, v) {
  const t = targets(cb, st, i);
  if (v === 'O' || st.pos[i] === cb.STACK) return t;
  const r0 = row(cb.slots[st.pos[i]]);
  return t.filter(q => q.to === cb.STACK ? v === 'A' : row(cb.slots[q.to]) >= r0);
}

// 最短手順の BFS。渡れる状態を見つけた時点で終わる。解けないときは到達できる全状態を調べ切る。
export function bfs(cb, v, cap = 300000) {
  const s0 = initial(cb);
  if (isWin(cb, s0)) return { ok: true, capped: false, len: 0, sol: [], states: 1 };
  const seen = new Set([keyOf(cb, s0)]), q = [{ st: s0, prev: null, mv: null }];
  for (let h = 0; h < q.length; h++) {
    const cur = q[h];
    for (let i = 0; i < cb.lens.length; i++) for (const t of moves(cb, cur.st, i, v)) {
      const pos = cur.st.pos.slice(); pos[i] = t.to;
      const st = { pos, at: t.side }, k = keyOf(cb, st);
      if (seen.has(k)) continue; seen.add(k);
      const node = { st, prev: cur, mv: [i, t.to] };
      if (isWin(cb, st)) { const sol = []; for (let n = node; n.mv; n = n.prev) sol.push(n.mv); return { ok: true, capped: false, len: sol.length, sol: sol.reverse(), states: seen.size }; }
      q.push(node);
      if (seen.size > cap) return { ok: false, capped: true, len: -1, sol: null, states: seen.size };
    }
  }
  return { ok: false, capped: false, len: -1, sol: null, states: seen.size };
}

// 到達できる全状態のグラフ (渡れた状態で終わり)。next[k] は合法手 (板, 行き先) ごとに1本 = でたらめに動かすときの重み。
export function graph(cb, v, cap = 300000) {
  const s0 = initial(cb), id = new Map([[keyOf(cb, s0), 0]]), sts = [s0], win = [isWin(cb, s0)], next = [];
  for (let h = 0; h < sts.length; h++) {
    const e = []; next.push(e);
    if (win[h]) continue;
    for (let i = 0; i < cb.lens.length; i++) for (const t of moves(cb, sts[h], i, v)) {
      const pos = sts[h].pos.slice(); pos[i] = t.to;
      const st = { pos, at: t.side }, k = keyOf(cb, st);
      let n = id.get(k);
      if (n === undefined) { n = sts.length; id.set(k, n); sts.push(st); win.push(isWin(cb, st)); if (n > cap) throw new Error('cap'); }
      e.push(n);
    }
  }
  return { sts, win, next };
}

// もう勝てない状態 (dead) と、うち動かせる板が1枚も無い状態 (stuck)
export function deadOf({ win, next }) {
  const n = win.length, prev = Array.from({ length: n }, () => []);
  next.forEach((e, k) => e.forEach(t => prev[t].push(k)));
  const can = new Uint8Array(n), q = [];
  win.forEach((w, k) => { if (w) { can[k] = 1; q.push(k); } });
  while (q.length) for (const p of prev[q.pop()]) if (!can[p]) { can[p] = 1; q.push(p); }
  let dead = 0, stuck = 0;
  for (let k = 0; k < n; k++) if (!can[k]) { dead++; if (!next[k].length) stuck++; }
  return { can, dead, stuck };
}

// 合法手を一様に選び続けたとき、渡りきる前に「もう勝てない状態」へ入る確率 (厳密値)。
// 強連結成分を下流から順に解く。成分の中は連立方程式 を消去法 (90状態まで) か BiCGSTAB (残差 1e-10 まで) で解く。
export function absorb({ win, next }, can) {
  const n = win.length, u = new Float64Array(n); let worst = 0;
  for (let k = 0; k < n; k++) u[k] = can[k] ? 0 : 1;       // u = 手詰まりに入る確率
  // Tarjan (反復版): 成分は下流のものから順に出てくる
  const idx = new Int32Array(n).fill(-1), low = new Int32Array(n), on = new Uint8Array(n), st = []; let c = 0;
  const call = [[0, 0]]; idx[0] = low[0] = c++; st.push(0); on[0] = 1;
  while (call.length) {
    const f = call[call.length - 1], k = f[0], e = can[k] ? next[k] : [];
    if (f[1] < e.length) { const t = e[f[1]++]; if (idx[t] < 0) { idx[t] = low[t] = c++; st.push(t); on[t] = 1; call.push([t, 0]); } else if (on[t]) low[k] = Math.min(low[k], idx[t]); continue; }
    call.pop(); if (call.length) { const p = call[call.length - 1][0]; low[p] = Math.min(low[p], low[k]); }
    if (low[k] === idx[k]) {
      const comp = []; let t; do { t = st.pop(); on[t] = 0; comp.push(t); } while (t !== k);
      const tr = comp.filter(x => can[x] && !win[x]); if (!tr.length) continue;
      // 成分の外へ出る値がすべて0 (この先に手詰まりが無い) なら0のまま
      if (!tr.some(x => next[x].some(y => u[y] > 0))) continue;
      if (tr.length > 1 && tr.length <= 90) { // 小さい成分は連立方程式を直接解く
        const m = tr.length, at = new Map(tr.map((x, i) => [x, i])), M = tr.map((x, i) => { const r = new Float64Array(m + 1); r[i] = next[x].length; for (const y of next[x]) { const j = at.get(y); if (j === undefined) r[m] += u[y]; else r[j] -= 1; } return r; });
        for (let i = 0; i < m; i++) { let p = i; for (let j = i + 1; j < m; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; for (let j = i + 1; j < m; j++) { const f = M[j][i] / M[i][i]; if (f) for (let c = i; c <= m; c++) M[j][c] -= f * M[i][c]; } }
        for (let i = m - 1; i >= 0; i--) { let z = M[i][m]; for (let j = i + 1; j < m; j++) z -= M[i][j] * u[tr[j]]; u[tr[i]] = z / M[i][i]; }
        continue;
      }
      if (tr.length > 1) { worst = Math.max(worst, bicg(tr, next, u)); continue; }
      const x = tr[0]; let self = 0, s = 0; for (const y of next[x]) y === x ? self++ : s += u[y]; u[x] = s / (next[x].length - self);
    }
  }
  return { p: u[0], residual: worst };
}
// 大きい成分: u[x] - (成分内の平均) = 成分外から入る値 を BiCGSTAB で解く。返り値は解いた後に測り直した最大残差。
function bicg(tr, next, u) {
  const m = tr.length, at = new Map(tr.map((x, i) => [x, i])), b = new Float64Array(m);
  const E = tr.map((x, i) => { const e = []; for (const y of next[x]) { const j = at.get(y); if (j === undefined) b[i] += u[y] / next[x].length; else e.push(j); } return e; });
  const mul = (z, o) => { for (let i = 0; i < m; i++) { let s = 0; for (const j of E[i]) s += z[j]; o[i] = z[i] - s / next[tr[i]].length; } return o; };
  const dot = (a, c) => { let s = 0; for (let i = 0; i < m; i++) s += a[i] * c[i]; return s; }, V = () => new Float64Array(m);
  const x = V(), t = V(), v = V(), p = V(), s = V(); let r = b.slice(), res = Infinity;
  for (let restart = 0; restart < 50 && res > 1e-10; restart++) {
    mul(x, t); for (let i = 0; i < m; i++) r[i] = b[i] - t[i];
    const r0 = r.slice(); p.set(r); let rho = dot(r0, r);
    for (let it = 0; it < 400; it++) {
      mul(p, v); const al = rho / dot(r0, v); if (!isFinite(al)) break;
      for (let i = 0; i < m; i++) s[i] = r[i] - al * v[i];
      mul(s, t); const tt = dot(t, t), om = tt ? dot(t, s) / tt : 0;
      let mx = 0; for (let i = 0; i < m; i++) { x[i] += al * p[i] + om * s[i]; r[i] = s[i] - om * t[i]; mx = Math.max(mx, Math.abs(r[i])); }
      if (mx < 1e-12) break;
      const rn = dot(r0, r), be = rn / rho * al / om; if (!isFinite(be)) break; rho = rn;
      for (let i = 0; i < m; i++) p[i] = r[i] + be * (p[i] - om * v[i]);
    }
    mul(x, t); res = 0; for (let i = 0; i < m; i++) res = Math.max(res, Math.abs(b[i] - t[i]));
  }
  for (let i = 0; i < m; i++) u[tr[i]] = x[i];
  return res;
}
// でたらめに m 手動かしたときの分布: { dead, win }
export function within({ win, next }, can, m) {
  let cur = new Map([[0, 1]]);
  for (let s = 0; s < m; s++) { const nx = new Map(); for (const [k, p] of cur) { if (win[k] || !can[k]) { nx.set(k, (nx.get(k) || 0) + p); continue; } for (const t of next[k]) nx.set(t, (nx.get(t) || 0) + p / next[k].length); } cur = nx; }
  let d = 0, w = 0; for (const [k, p] of cur) { if (win[k]) w += p; else if (!can[k]) d += p; } return { dead: d, win: w };
}
// 同じ確率を実際の試行で確かめる
export function trials({ win, next }, can, r, n) {
  let dead = 0, steps = 0, open = 0;
  for (let j = 0; j < n; j++) { let k = 0, s = 0; while (!win[k] && can[k] && s < 20000) { k = next[k][Math.floor(r() * next[k].length)]; s++; } if (win[k]); else if (!can[k]) dead++; else open++; steps += s; }
  return { dead, steps, open };
}
