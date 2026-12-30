// 検証器とは別の書き方で確かめる係。文字の地図の上を1マスずつ歩く。ice.mjs は読み込まない。
export function toMap(b) {
  const m = []; for (let y = -1; y <= b.h; y++) { let s = ''; for (let x = 0; x <= b.w + 1; x++) s += (y < 0 || y >= b.h || x === 0) ? '#' : x === b.w + 1 ? (y === b.gy ? 'G' : '#') : b.rocks.some(r => r[0] === x && r[1] === y) ? 'o' : '.'; m.push(s); }
  return m;
}
const V = { R: [1, 0], U: [0, -1], D: [0, 1], L: [-1, 0] };
function go(m, x, y, d) { const [dx, dy] = V[d]; let n = 0; while (m[y][x] !== 'G' && '.G'.includes(m[y + dy][x + dx])) { x += dx; y += dy; n++; } return [x, y, n]; }
// 解答を再生。途中で動けない手がある・途中で勝ってしまう・最後に友だちの所にいない、のどれかなら false
export function replay(b, moves) {
  const m = toMap(b); let x = 1, y = b.sy + 1; if (m[y][x] !== '.') return false;
  for (let i = 0; i < moves.length; i++) { if (m[y][x] === 'G') return false; const [a, c, n] = go(m, x, y, moves[i]); if (!n) return false; x = a; y = c; }
  return m[y][x] === 'G';
}
// 計画した停止位置を1つずつたどれるか (逆向き生成の手順が壊れていないか)
export function replayStops(b, moves, stops) {
  const m = toMap(b); let x = 1, y = b.sy + 1; if (m[y][x] !== '.') return false;
  for (let i = 0; i < moves.length; i++) { const [a, c, n] = go(m, x, y, moves[i]); if (!n || a !== stops[i][0] || c !== stops[i][1] + 1) return false; x = a; y = c; }
  return m[y][x] === 'G';
}
// 別解法の最短手数: 全マスの「あと何手」を、変わらなくなるまで塗り直す (BFSではない)
export function distByRelax(b, full = false) {
  const m = toMap(b), D = new Map([[(b.w + 1) + ',' + (b.gy + 1), 0]]); let ch = true;
  while (ch) { ch = false; for (let y = 1; y <= b.h; y++) for (let x = 1; x <= b.w; x++) { if (m[y][x] !== '.') continue; let best = D.get(x + ',' + y) ?? 1e9; for (const d in V) { const [a, c, n] = go(m, x, y, d); if (n) best = Math.min(best, 1 + (D.get(a + ',' + c) ?? 1e9)); } if (best < (D.get(x + ',' + y) ?? 1e9)) { D.set(x + ',' + y, best); ch = true; } } }
  const d0 = D.get('1,' + (b.sy + 1)) ?? -1; if (!full) return d0;
  // 手詰まりの数え直し: 始まりから深さ優先で歩き、「あと何手」が付いていないマスを数える
  const seen = new Set(), walk = (x, y) => { const k = x + ',' + y; if (seen.has(k) || m[y][x] === 'G') return; seen.add(k); for (const d in V) { const [a, c] = go(m, x, y, d); walk(a, c); } };
  walk(1, b.sy + 1); return { d0, reach: seen.size, dead: [...seen].filter(k => !D.has(k)).length };
}
