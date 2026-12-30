// 飛び石「はなあつめ」 規則と検証器
// 川は x=1..w, y=0..h-1。x=0 が手前の岸、x=w+1 が向こう岸 (岸は全行)。
// R1 うさぎは手前の岸から始める。岸のどの行からでも跳べる。一度離れた手前の岸には戻らない。
// R2 同じ行か列で、間に (沈んでいない) 石がない次の石へ跳ぶ。距離は maxD 以下 (既定 3)。沈んだ石の上は越えられる。来た向きへ折り返してもよい。
// R3 石は離れると沈む。
// R4 向こう岸へは、花の石を全部踏んだあとだけ跳べる (今いる石も踏んだうち)。早く着いて負け、は無い。
// R5 向こう岸に着いたら勝ち。跳べる先が1つも無ければ手詰まり。
// 手数 = 跳んだ回数 (岸から最初の石、最後の石から向こう岸を含む)。
// board = { w, h, maxD, stones: [[x, y, 花なら1]...] }
export function compile(b) {
  const n = b.stones.length, D = b.maxD, dirs = [];
  let F = 0; b.stones.forEach((s, i) => { if (s[2]) F |= 1 << i; });
  const list = (x, y, dx, dy) => { // 近い順の石の番号
    const o = [];
    for (let k = 1; k <= D; k++) { const X = x + dx * k, Y = y + dy * k; if (X < 1 || X > b.w || Y < 0 || Y >= b.h) break; const j = b.stones.findIndex(s => s[0] === X && s[1] === Y); if (j >= 0) o.push(j); }
    return o;
  };
  for (const [x, y] of b.stones) dirs.push([[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => list(x, y, ...d)));
  const start = []; for (let y = 0; y < b.h; y++) { const l = list(0, y, 1, 0); if (l.length) start.push(l[0]); }
  const toG = b.stones.map(([x]) => b.w + 1 - x <= D);
  return { n, F, dirs, start, toG };
}
export const GOAL = -2;
// 状態 = (いる石 pos, 残りの石 mask[いる石を除く])。岸は pos = n。
export function moves(c, pos, mask) {
  if (pos === c.n) return c.start.slice();
  const o = [];
  for (let d = 0; d < 4; d++) {
    let hit = -1; for (const j of c.dirs[pos][d]) if (mask >> j & 1) { hit = j; break; }
    if (hit >= 0) o.push(hit); else if (d === 0 && c.toG[pos] && (mask & c.F) === 0) o.push(GOAL);
  }
  return o;
}
// 幅優先探索。最初に勝ちが見つかった所で止める (出荷判定に要る最小限の検証)
export function solve(c, cap = 300000) {
  const full = (1 << c.n) - 1, seen = new Set([c.n << c.n | full]), q = [[c.n, full, null, -1]];
  for (let h = 0; h < q.length; h++) {
    const cur = q[h];
    for (const m of moves(c, cur[0], cur[1])) {
      if (m === GOAL) { const s = [GOAL]; for (let p = cur; p[2]; p = p[2]) s.push(p[3]); s.reverse(); return { ok: true, capped: false, len: s.length, solution: s, states: seen.size + 1 }; }
      const mask = cur[1] & ~(1 << m), k = m << c.n | mask;
      if (seen.has(k)) continue; seen.add(k); q.push([m, mask, cur, m]);
      if (seen.size > cap) return { ok: false, capped: true, len: -1, solution: null, states: seen.size };
    }
  }
  return { ok: false, capped: false, len: -1, solution: null, states: seen.size };
}
// 到達できる全状態を調べ、手詰まりの性質を厳密に計算する。跳ぶたびに石が1つ減るので、幅優先の逆順がそのまま後ろからの計算順になる。
export function analyse(c) {
  const full = (1 << c.n) - 1, id = new Map([[c.n << c.n | full, 0]]), q = [[c.n, full]], next = [];
  for (let h = 0; h < q.length; h++) next.push(moves(c, ...q[h]).map(m => {
    if (m === GOAL) return -1;
    const mask = q[h][1] & ~(1 << m), k = m << c.n | mask;
    if (!id.has(k)) { id.set(k, q.length); q.push([m, mask]); } return id.get(k);
  }));
  const N = q.length, alive = new Uint8Array(N), pR = new Float64Array(N), pL = new Float64Array(N), more = new Int32Array(N);
  let choice = false;
  for (let i = N - 1; i >= 0; i--) {
    const nx = next[i]; if (!nx.length) { pR[i] = pL[i] = 1; continue; } // 手詰まり
    if (nx.length > 1) choice = true;
    alive[i] = nx.some(j => j < 0 || alive[j]) ? 1 : 0;
    more[i] = 1 + Math.max(...nx.map(j => j < 0 ? 0 : more[j]));
    pR[i] = nx.reduce((s, j) => s + (j < 0 ? 0 : pR[j]), 0) / nx.length;
    // 1手先だけ見る子: 勝てるなら勝つ。跳んだ先ですぐ動けなくなる石は、ほかがあれば選ばない
    if (nx.includes(-1)) pL[i] = 0; else { const g = nx.filter(j => next[j].length), u = g.length ? g : nx; pL[i] = u.reduce((s, j) => s + pL[j], 0) / u.length; }
  }
  let doomed = 0, stuck = 0, fatal = 0, delaySum = 0, delayMax = 0; const delayHist = {};
  for (let i = 0; i < N; i++) {
    if (!alive[i]) doomed++; if (!next[i].length) stuck++;
    if (alive[i]) for (const j of next[i]) if (j >= 0 && !alive[j]) { fatal++; delaySum += more[j]; delayMax = Math.max(delayMax, more[j]); delayHist[more[j]] = (delayHist[more[j]] || 0) + 1; }
  }
  return { states: N, alive: !!alive[0], doomed, stuck, pRandom: pR[0], pLook: pL[0], choice, fatal, delaySum, delayMax, delayHist };
}
// 解答の再生。上の表を使わず、座標の文字列の集合だけで1マスずつ進めて確かめる。path = [[x,y]...] (最後は向こう岸)
export function replay(b, path) {
  const water = new Map(b.stones.map(([x, y, f]) => [`${x},${y}`, f ? 'F' : 'o']));
  let at = null;
  for (let i = 0; i < path.length; i++) {
    const [x, y] = path[i], from = at ?? [0, y], dx = Math.sign(x - from[0]), dy = Math.sign(y - from[1]);
    const d = Math.abs(x - from[0]) + Math.abs(y - from[1]);
    if ((dx !== 0) === (dy !== 0) || d > b.maxD) return false;                     // まっすぐでない・遠い
    for (let k = 1; k < d; k++) if (water.has(`${from[0] + dx * k},${from[1] + dy * k}`)) return false; // 間に石
    if (at) water.delete(`${at[0]},${at[1]}`);                                       // 離れた石が沈む
    if (x === b.w + 1) return i === path.length - 1 && ![...water.values()].includes('F');
    if (!water.has(`${x},${y}`)) return false;
    at = [x, y];
  }
  return false;
}
export const pathOf = (b, sol) => { const o = []; for (const m of sol) o.push(m === GOAL ? [b.w + 1, o.at(-1)[1]] : b.stones[m].slice(0, 2)); return o; };
// 照合用の別実装: 文字の格子の上で、覚え書きなしの再帰。最短手数・でたらめ手詰まり確率・手詰まりに入れるか を求める
export function brute(b) {
  const g = Array.from({ length: b.h }, () => Array(b.w + 2).fill('.')); for (const r of g) r[b.w + 1] = 'G';
  let left = 0; for (const [x, y, f] of b.stones) { g[y][x] = f ? 'F' : 'o'; left += f ? 1 : 0; }
  let calls = 0;
  const go = (x, y) => { // 今いる石は '.' にしてから呼ぶ (離れれば沈むので同じ)
    calls++;
    const r = []; const tryDir = (X, Y, dx, dy) => { for (let k = 1; k <= b.maxD; k++) { const u = X + dx * k, v = Y + dy * k; if (u < 1 || v < 0 || v >= b.h || u > b.w + 1) return; const ch = g[v][u]; if (ch === '.') continue; if (ch === 'G') { if (left === 0) r.push({ min: 1, p: 0, trap: false }); return; }
      g[v][u] = '.'; if (ch === 'F') left--; const s = go(u, v); g[v][u] = ch; if (ch === 'F') left++; r.push({ min: s.min + 1, p: s.p, trap: s.trap }); return; } };
    if (x === 0) for (let v = 0; v < b.h; v++) tryDir(0, v, 1, 0); else for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) tryDir(x, y, dx, dy);
    if (!r.length) return { min: Infinity, p: 1, trap: true };
    return { min: Math.min(...r.map(s => s.min)), p: r.reduce((s, q) => s + q.p, 0) / r.length, trap: r.some(s => s.trap) };
  };
  return { ...go(0, 0), calls };
}
