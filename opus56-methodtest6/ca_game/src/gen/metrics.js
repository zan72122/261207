// 盤面のはかり方：歩ける広さ、行き止まり、通路の幅、迷いやすさ
import { components, largest, geodesic, farthest, rng32 } from './ca.js';

/**
 * 行き止まり：入口から歩いた距離の「山の頂上」で、もっと先へ行くには minBack 歩以上もどるしかない所。
 * 島をぐるりと回って出会う点（両側から来られる頂上）は行き止まりに数えない。
 */
export function deadEnds(g, w, h, dist, minBack = 3) {
  const cells = []; for (let i = 0; i < dist.length; i++) if (!g[i] && dist[i] < Infinity) cells.push(i);
  cells.sort((a, b) => dist[b] - dist[a]);
  const par = new Int32Array(w * h).fill(-1), peak = new Int32Array(w * h), members = new Map(), out = [];
  const find = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const nb = [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1];
  const inside = new Uint8Array(w * h);
  const judge = (root, level) => {
    const pk = peak[root], back = dist[pk] - level; if (back < minBack) return;
    // まわりの「もっと手前」のマスが、いくつの別々の入口に分かれているか
    const mem = members.get(root); for (const c of mem) inside[c] = 1;
    const ring = new Set();
    for (const c of mem) for (let k = 0; k < 4; k++) { const e = c + nb[k]; if (!g[e] && !inside[e]) ring.add(e); }
    let groups = 0; const todo = new Set(ring);
    // 2マス以内のすき間はひと続きの入口とみなす
    while (todo.size) {
      groups++; const st = [todo.values().next().value]; todo.delete(st[0]);
      while (st.length) { const c = st.pop(); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const e = c + dy * w + dx; if (todo.has(e)) { todo.delete(e); st.push(e); } } }
    }
    for (const c of mem) inside[c] = 0;
    if (groups <= 1) out.push({ cell: pk, back, size: mem.length });
  };
  for (const c of cells) {
    par[c] = c; peak[c] = c; members.set(c, [c]);
    const roots = new Set();
    for (let k = 0; k < 8; k++) {
      const e = c + nb[k]; if (g[e] || par[e] < 0 || e === c) continue;
      if (k >= 4) { const dx = [1, -1, 1, -1][k - 4], dy = [1, 1, -1, -1][k - 4]; if (g[c + dx] || g[c + dy * w]) continue; }
      roots.add(find(e));
    }
    if (!roots.size) continue;
    const list = [...roots].filter(r => r !== c).sort((a, b) => dist[peak[b]] - dist[peak[a]]);
    if (!list.length) continue;
    const top = list[0];
    for (let i = 1; i < list.length; i++) { judge(list[i], dist[c]); const m = members.get(top); for (const v of members.get(list[i])) m.push(v); members.delete(list[i]); par[list[i]] = top; }
    members.get(top).push(c); members.delete(c); par[c] = top;
  }
  // 最後に残った一番遠い頂上も、行き止まり
  if (cells.length) { const r = find(cells[0]); const pk = peak[r]; if (dist[pk] >= minBack) out.push({ cell: pk, back: dist[pk], size: members.get(r).length, far: true }); }
  return out;
}

/** 壁までの距離（マス） */
export function clearance(g, w, h) {
  const src = []; for (let i = 0; i < g.length; i++) if (g[i]) src.push(i);
  const d = new Float32Array(w * h).fill(99); let q = src; for (const s of src) d[s] = 0;
  // チャンファー距離
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!d[i]) continue; let m = d[i]; if (x) m = Math.min(m, d[i - 1] + 1); if (y) { m = Math.min(m, d[i - w] + 1); if (x) m = Math.min(m, d[i - w - 1] + 1.414); if (x < w - 1) m = Math.min(m, d[i - w + 1] + 1.414); } d[i] = m; }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (!d[i]) continue; let m = d[i]; if (x < w - 1) m = Math.min(m, d[i + 1] + 1); if (y < h - 1) { m = Math.min(m, d[i + w] + 1); if (x) m = Math.min(m, d[i + w - 1] + 1.414); if (x < w - 1) m = Math.min(m, d[i + w + 1] + 1.414); } d[i] = m; }
  return d;
}

export function los(g, w, a, b) {
  let x = a % w, y = (a / w) | 0; const X = b % w, Y = (b / w) | 0, dx = Math.abs(X - x), dy = Math.abs(Y - y), sx = X > x ? 1 : -1, sy = Y > y ? 1 : -1; let e = dx - dy;
  while (x !== X || y !== Y) { if (g[y * w + x]) return false; const e2 = 2 * e; if (e2 > -dy) { e -= dy; x += sx; } if (e2 < dx) { e += dx; y += sy; } }
  return !g[b];
}

/**
 * 迷いやすさ：地図を覚えない歩き手が、全部の目当てを見つけるまでの歩数 ÷ 近道でまわった歩数。
 * 見える範囲は sight マス。目当てが見えたらまっすぐ行く。見えなければ、最近通った所をさけつつ前へ歩く。
 * 5歳児そのものではなく、設定どうしを比べるための物差し。
 */
export function wander(g, w, h, start, items, seed, { sight = 6, memory = 24, cap = 4000 } = {}) {
  const rnd = rng32(seed); const left = new Set(items); let c = start, steps = 0, hx = 0, hy = 0; const recent = new Map();
  const maps = new Map(); for (const it of items) maps.set(it, geodesic(g, w, h, [it]));
  // 近道でまわった場合（いちばん近い所から順に）
  let best = 0, at = start; const rest = new Set(items); while (rest.size) { let m = null, md = Infinity; for (const it of rest) { const d = maps.get(it)[at]; if (d < md) { md = d; m = it; } } best += md; at = m; rest.delete(m); }
  const nb = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  while (left.size && steps < cap) {
    let tgt = null, td = Infinity;
    for (const it of left) { const dx = it % w - c % w, dy = ((it / w) | 0) - ((c / w) | 0), d = Math.hypot(dx, dy); if (d <= sight && d < td && los(g, w, c, it)) { td = d; tgt = it; } }
    let bx = 0, by = 0, bs = -Infinity; const x = c % w, y = (c / w) | 0;
    if (tgt !== null && td <= 1.5) { steps += td; c = tgt; left.delete(tgt); continue; }
    for (const [dx, dy] of nb) {
      const e = (y + dy) * w + x + dx; if (g[e] || (dx && dy && (g[y * w + x + dx] || g[(y + dy) * w + x]))) continue;
      let s = rnd() * 1.1 + (dx * hx + dy * hy) / Math.hypot(dx, dy) * 0.9;
      if (tgt !== null) s = -maps.get(tgt)[e];
      else { const r = recent.get(e); if (r !== undefined && steps - r < memory) s -= 1.6 * (1 - (steps - r) / memory); for (const [ax, ay] of nb) if (g[(y + dy + ay) * w + x + dx + ax]) s -= 0.05; }
      if (s > bs) { bs = s; bx = dx; by = dy; }
    }
    if (bs === -Infinity) break;
    const l = Math.hypot(bx, by); hx = hx * 0.6 + bx / l * 0.4; hy = hy * 0.6 + by / l * 0.4; recent.set(c, steps); steps += l; c += by * w + bx;
  }
  return { steps, best, ratio: best > 0 ? steps / best : 1, found: items.length - left.size, done: !left.size };
}

/** 盤面ひとつの計測値 */
export function measure(g, w, h, { minBack = 3 } = {}) {
  const { label, sizes } = components(g, w, h), m = largest(sizes), total = w * h, open = sizes.reduce((a, b) => a + b, 0);
  if (m < 0) return { open: 0, main: 0, comps: 0, dead: 0, loops: 0, width: 0, narrow: 0, span: 0 };
  const k = g.map((v, i) => (label[i] === m ? 0 : 1));
  let s0 = k.indexOf(0); let d = geodesic(k, w, h, [s0]); const start = farthest(d); d = geodesic(k, w, h, [start]); const end = farthest(d);
  const dead = deadEnds(k, w, h, d, minBack);
  // 島の数（＝ぐるりと回れる輪の数）
  const inv = k.map(v => 1 - v); const lab = components8(inv, w, h);
  const cl = clearance(k, w, h); let sum = 0, n = 0, thin = 0;
  for (let i = 0; i < k.length; i++) if (!k[i]) {
    // 尾根（まわりより壁から遠いマス）での幅
    if (cl[i] >= cl[i - 1] && cl[i] >= cl[i + 1] && cl[i] >= cl[i - w] && cl[i] >= cl[i + w]) { sum += cl[i] * 2 - 1; n++; if (cl[i] < 1.5) thin++; }
  }
  return { open: open / total, main: sizes[m] / total, mainShare: sizes[m] / open, comps: sizes.length, dead: dead.length, deadCells: dead, loops: lab - 1, width: n ? sum / n : 0, narrow: n ? thin / n : 0, span: d[end], start, end, grid: k, dist: d };
}

function components8(g, w, h) { // g: 0 = 数える側
  const seen = new Uint8Array(w * h); let c = 0;
  for (let s = 0; s < g.length; s++) { if (g[s] || seen[s]) continue; c++; const st = [s]; seen[s] = 1; while (st.length) { const i = st.pop(), x = i % w, y = (i / w) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const e = Y * w + X; if (!g[e] && !seen[e]) { seen[e] = 1; st.push(e); } } } }
  return c;
}
