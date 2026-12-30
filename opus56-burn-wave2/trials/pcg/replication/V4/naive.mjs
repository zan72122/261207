// 別の書き方の確認用: 配列の格子と1歩ずつの歩行。rules.mjs を読まない。
const V = { R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1] }, NM = ['R', 'L', 'D', 'U'];
export function grid(b) {
  const W = b.B + b.R, g = [];
  for (let y = 0; y < b.h; y++) { g.push([]); for (let x = 0; x < W + 1; x++) g[y].push(x < b.B ? '.' : x < W ? '~' : 'G'); }
  for (const t of b.trees) g[Math.floor(t / W)][t % W] = 'T';
  return { g, logs: b.logs.map(l => [l % W, Math.floor(l / W)]), me: [b.rabbit % W, Math.floor(b.rabbit / W)], W };
}
const cell = (s, x, y) => (s.g[y] && s.g[y][x]) || '#';
const logAt = (s, x, y) => s.logs.findIndex(l => l[0] === x && l[1] === y);
export function walk(s) { // 歩ける所の表
  const seen = new Set([s.me.join()]), q = [s.me];
  for (const [x, y] of q) for (const k of NM) { const a = x + V[k][0], b = y + V[k][1], c = cell(s, a, b); if ((c === '.' || c === '=' || c === 'G') && logAt(s, a, b) < 0 && !seen.has(a + ',' + b)) { seen.add(a + ',' + b); q.push([a, b]); } }
  return seen;
}
export const won = s => [...walk(s)].some(k => s.g[0].length - 1 === +k.split(',')[0]);
export function push(s, x, y, k) { // 押せなければ null
  const [dx, dy] = V[k], i = logAt(s, x, y); if (i < 0) return null;
  if (!walk(s).has((x - dx) + ',' + (y - dy))) return null;
  const c = cell(s, x + dx, y + dy); if (!(c === '.' || c === '=' || c === '~') || logAt(s, x + dx, y + dy) >= 0) return null;
  const g = s.g.map(r => r.slice()), logs = s.logs.map(l => l.slice());
  if (c === '~') { g[y + dy][x + dx] = '='; logs.splice(i, 1); } else logs[i] = [x + dx, y + dy];
  return { g, logs, me: [x, y], W: s.W };
}
// 手順の再生。戻り値 = 最後の手でちょうど勝ったか
export function replay(b, sol) {
  let s = grid(b); if (won(s)) return false;
  for (let i = 0; i < sol.length; i++) { const [c, d] = sol[i]; s = push(s, c % s.W, Math.floor(c / s.W), NM[d]); if (!s) return false; if (won(s)) return i === sol.length - 1; }
  return false;
}
// 遅い総当たり。最短手数と、到達できる状態数・勝てない状態数
export function brute(b, max = 4000) {
  const key = s => s.g.map(r => r.join('')).join('/') + s.logs.map(l => l.join()).sort().join(';') + [...walk(s)].sort()[0];
  const s0 = grid(b), id = new Map([[key(s0), 0]]), q = [{ s: s0, d: 0, w: false }], pre = [[]]; let best = -1;
  for (let i = 0; i < q.length; i++) {
    if (q[i].w) continue;
    for (const [x, y] of q[i].s.logs) for (const k of NM) { const t = push(q[i].s, x, y, k); if (!t) continue; const kk = key(t); let j = id.get(kk); if (j === undefined) { j = q.length; id.set(kk, j); const w = won(t); if (w && best < 0) best = q[i].d + 1; q.push({ s: t, d: q[i].d + 1, w }); pre.push([]); if (q.length > max) return null; } pre[j].push(i); }
  }
  const ok = new Set(), st = []; q.forEach((e, i) => { if (e.w) { ok.add(i); st.push(i); } }); while (st.length) for (const p of pre[st.pop()]) if (!ok.has(p)) { ok.add(p); st.push(p); }
  return { length: best, states: q.length, dead: q.length - ok.size };
}
