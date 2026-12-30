// 題材を離れた素朴な試験: 迷路／部屋／洞窟の WFC。
import { WFC } from './wfc.mjs';
const bits = m => [0, 1, 2, 3].filter(i => m >> i & 1).length; // 腕: 1=右 2=下 4=左 8=上
const R = 1, B = 2, L = 4, T = 8;

// A 通路: 16種 (4方向の口の有無)。口どうし・壁どうしが向き合えばよい。重みは 口1つにつき z=p/(1-p)
const pipes = (tiles) => p => ({ set: new WFC(tiles, (a, b) => !!(a & R) === !!(b & L), (a, b) => !!(a & B) === !!(b & T), t => (p / (1 - p)) ** bits(t)),
  init: (W, H) => (x, y) => tiles.reduce((m, t, i) => (x === 0 && t & L) || (y === 0 && t & T) || (x === W - 1 && t & R) || (y === H - 1 && t & B) ? m : m | 1 << i, 0),
  floor: tiles.reduce((m, t, i) => t ? m | 1 << i : m, 0),
  walkH: (a, b) => tiles[a] & R && tiles[b] & L, walkV: (a, b) => tiles[a] & B && tiles[b] & T,
  glyph: i => ' ╶╷┌╴─┐┬╵└│├┘┴┤┼'[tiles[i]] });
const all = Array.from({ length: 16 }, (_, i) => i);

// C 部屋: 床 / 壁 (壁は途切れない = 端が1本だけの壁は無い) / まっすぐな壁に付く扉 (扉の表と裏は床)
const roomT = [{ f: 1, a: 0 }, ...all.filter(a => bits(a) >= 2).map(a => ({ a })), { d: 'v', a: R | L }, { d: 'h', a: T | B }];
const rooms = door => ({ set: new WFC(roomT,
    (a, b) => !!(a.a & R) === !!(b.a & L) && !(a.d === 'h' && !b.f) && !(b.d === 'h' && !a.f),
    (a, b) => !!(a.a & B) === !!(b.a & T) && !(a.d === 'v' && !b.f) && !(b.d === 'v' && !a.f),
    t => t.f ? 4 : t.d ? door : [0, 0, bits(t.a & 5) === 2 || bits(t.a & 10) === 2 ? 1 : 0.3, 0.3, 0.1][bits(t.a)]),
  init: (W, H) => (x, y) => roomT.reduce((m, t, i) => (t.d === 'h' && (x === 0 || x === W - 1)) || (t.d === 'v' && (y === 0 || y === H - 1)) ? m : m | 1 << i, 0), // 外周は外壁。内の壁は外壁につながってよい
  floor: 1, walkH: (a, b) => (roomT[a].f || roomT[a].d === 'h') && (roomT[b].f || roomT[b].d === 'h'), walkV: (a, b) => (roomT[a].f || roomT[a].d === 'v') && (roomT[b].f || roomT[b].d === 'v'),
  glyph: i => roomT[i].f ? '.' : roomT[i].d ? '+' : ' ╶╷┌╴─┐┬╵└│├┘┴┤┼'[roomT[i].a] });

// D 洞窟: 床・ふち・壁。床と壁はじかに触れない (間に必ず「ふち」が入る)。歩けるのは床だけ
const caves = f => ({ set: new WFC(['F', 'E', 'W'], ...Array(2).fill((a, b) => a + b !== 'FW' && a + b !== 'WF'), t => t === 'F' ? f : 1),
  init: () => () => 7, floor: 1, walkH: (a, b) => a === 0 && b === 0, walkV: (a, b) => a === 0 && b === 0, glyph: i => '.o#'[i] });

export const RULES = {
  A: { title: '通路16種 (つなぎ目が合えばよい)', param: '口の開く率 p', uniformAt: 0.5, make: pipes(all), values: [0.4, 0.5, 0.55, 0.6, 0.7] },
  B: { title: '通路・行き止まりなし (Aから口1つのタイルを除く)', param: '口の開く率 p', uniformAt: 0.5, make: pipes(all.filter(a => bits(a) !== 1)), values: [0.3, 0.35, 0.4, 0.5, 0.6] },
  C: { title: '部屋と扉 (壁は途切れない)', param: '扉の重み', make: rooms, values: [0.1, 0.3, 1, 3, 10] },
  D: { title: '洞窟 (床と壁の間に必ずふち)', param: '床の重み', uniformAt: 1, make: caves, values: [1, 1.5, 2, 3, 5] },
};

export function mazeTrial(m, W, H, n, r, { fix = true, cap = 400 } = {}) {
  const nT = m.set.tiles.length, init = m.init(W, H), goal = W * H - 1;
  const wh = [], wv = []; for (let a = 0; a < nT; a++) { let h = 0, v = 0; for (let b = 0; b < nT; b++) { if (m.walkH(a, b)) h |= 1 << b; if (m.walkV(a, b)) v |= 1 << b; } wh.push(h); wv.push(v); }
  const start = m.set.prepare(W, H, (x, y) => { const k = init(x, y); return fix && ((x === 0 && y === 0) || (x === W - 1 && y === H - 1)) ? k & m.floor : k; });
  const seen = new Uint8Array(W * H), st = [], isF = t => m.floor >> t & 1; // 塊の大きさは床だけで数える (扉は通れるが数えない)
  const flood = (g, src) => { seen.fill(0); st.length = 0; for (const s of src) if (!seen[s]) { seen[s] = 1; st.push(s); } return grow(g); };
  const grow = g => { let c = 0;
    while (st.length) { const i = st.pop(), x = i % W, y = (i / W) | 0; if (isF(g[i])) c++;
      if (x < W - 1 && !seen[i + 1] && wh[g[i]] >> g[i + 1] & 1) { seen[i + 1] = 1; st.push(i + 1); }
      if (x > 0 && !seen[i - 1] && wh[g[i - 1]] >> g[i] & 1) { seen[i - 1] = 1; st.push(i - 1); }
      if (y < H - 1 && !seen[i + W] && wv[g[i]] >> g[i + W] & 1) { seen[i + W] = 1; st.push(i + W); }
      if (y > 0 && !seen[i - W] && wv[g[i - W]] >> g[i] & 1) { seen[i - W] = 1; st.push(i - W); } } return c; };
  let done = 0, runs = 0, p2p = 0, side = 0, floorSum = 0, sameSum = 0, pair = 0, bad = 0, sample = null, gaveUp = 0;
  while (done < n) {
    let g = null, k = 0; while (!g && k < cap) { g = m.set.run(start, r); k++; } runs += k;
    if (!g) { gaveUp++; if (gaveUp >= 3) break; continue; }
    done++;
    let fl = 0; for (const t of g) if (isF(t)) fl++; floorSum += fl / g.length;
    const c = flood(g, [0]); if (seen[goal]) p2p++; sameSum += c / Math.max(1, fl);
    const left = []; for (let y = 0; y < H; y++) if (isF(g[y * W])) left.push(y * W);
    flood(g, left); for (let y = 0; y < H; y++) if (seen[y * W + W - 1]) { side++; break; }
    // 位置によらない指標: 床のマスをでたらめに2つ選んだとき、行き来できる確率 (つながった塊の大きさから厳密に出す)
    { seen.fill(0); let q = 0; for (let i = 0; i < g.length; i++) if (!seen[i] && isF(g[i])) { seen[i] = 1; st.push(i); const c = grow(g); q += c * (c - 1); } if (fl > 1) pair += q / (fl * (fl - 1)); }
    // 念のため: 出来上がった盤面の隣接規則をすべて数え直す
    for (let i = 0; i < g.length; i++) { if (i % W < W - 1 && !(m.set.compat[0][g[i]] >> g[i + 1] & 1)) bad++; if (i + W < g.length && !(m.set.compat[1][g[i]] >> g[i + W] & 1)) bad++; }
    if (!sample) sample = Array.from({ length: H }, (_, y) => g.slice(y * W, y * W + W).map(m.glyph).join(''));
  }
  return { W, H, n: done, reach: p2p, reachRate: done ? p2p / done : null, side, sideRate: done ? side / done : null, floorShare: done ? floorSum / done : null, pairRate: done ? pair / done : null, ruleViolations: bad, fromStartShare: done ? sameSum / done : null, wfcRuns: runs, contradictionRate: runs ? 1 - done / runs : null, gaveUp, sample };
}
