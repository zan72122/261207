// セルオートマトン（CA）による洞窟状の森。1 = 土手（壁）、0 = 歩ける所。
// DOM にも three.js にも依存しない。ゲームと計測の両方が同じこのファイルを使う。

export function rng32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 初期密度 p の乱数盤面 */
export function seedGrid(w, h, p, rnd, border = 1) {
  const g = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const edge = x < border || y < border || x >= w - border || y >= h - border;
    g[y * w + x] = edge ? 1 : (rnd() < p ? 1 : 0);
  }
  return g;
}

/** 4-5 則を1回：まわり8マスの壁が5以上で壁になる、4以上なら壁のまま残る。盤の外は壁 */
export function stepCA(g, w, h, out = new Uint8Array(w * h)) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const X = x + dx, Y = y + dy;
      n += (X < 0 || Y < 0 || X >= w || Y >= h) ? 1 : g[Y * w + X];
    }
    out[y * w + x] = n >= 5 || (n >= 4 && g[y * w + x]) ? 1 : 0;
  }
  return out;
}

export function generateCA({ w, h, p, iters, seed, border = 1 }) {
  let g = seedGrid(w, h, p, rng32(seed), border), t = new Uint8Array(w * h);
  for (let i = 0; i < iters; i++) { stepCA(g, w, h, t); [g, t] = [t, g]; }
  return g;
}

/** 4近傍でつながった「歩ける所」のかたまりに番号を振る */
export function components(g, w, h) {
  const label = new Int32Array(w * h).fill(-1), sizes = [], q = new Int32Array(w * h);
  for (let s = 0; s < g.length; s++) {
    if (g[s] || label[s] >= 0) continue;
    const id = sizes.length; let a = 0, b = 0; q[b++] = s; label[s] = id;
    while (a < b) {
      const c = q[a++], x = c % w, y = (c / w) | 0;
      if (x > 0 && !g[c - 1] && label[c - 1] < 0) { label[c - 1] = id; q[b++] = c - 1; }
      if (x < w - 1 && !g[c + 1] && label[c + 1] < 0) { label[c + 1] = id; q[b++] = c + 1; }
      if (y > 0 && !g[c - w] && label[c - w] < 0) { label[c - w] = id; q[b++] = c - w; }
      if (y < h - 1 && !g[c + w] && label[c + w] < 0) { label[c + w] = id; q[b++] = c + w; }
    }
    sizes.push(b);
  }
  return { label, sizes };
}

export function largest(sizes) { let m = -1; sizes.forEach((s, i) => { if (m < 0 || s > sizes[m]) m = i; }); return m; }

/** いちばん大きいかたまりだけを残し、ほかは土手に戻す */
export function keepLargest(g, w, h) {
  const { label, sizes } = components(g, w, h), m = largest(sizes);
  return g.map((v, i) => (label[i] === m && m >= 0 ? 0 : 1));
}

/** 幅2マス未満の細道を閉じる（2×2 の空きに含まれるマスだけ残す） */
export function openBy2(g, w, h) {
  const o = new Uint8Array(w * h).fill(1);
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const c = y * w + x;
    if (!g[c] && !g[c + 1] && !g[c + w] && !g[c + w + 1]) o[c] = o[c + 1] = o[c + w] = o[c + w + 1] = 0;
  }
  return o;
}

const D8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];

/** 歩く距離（8方向、角はすり抜けない）。sources は {i, d} か番号の配列。into を渡すと再利用 */
export function geodesic(g, w, h, sources, prev) {
  const n = w * h, dist = new Float32Array(n).fill(Infinity);
  // 二分ヒープ
  const hi = [], hd = [];
  const push = (i, d) => { let k = hi.length; hi.push(i); hd.push(d); while (k) { const p = (k - 1) >> 1; if (hd[p] <= d) break; hi[k] = hi[p]; hd[k] = hd[p]; k = p; } hi[k] = i; hd[k] = d; };
  const pop = () => {
    const i = hi[0], d = hd[0], li = hi.pop(), ld = hd.pop(), m = hi.length;
    if (m) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= m) break; if (c + 1 < m && hd[c + 1] < hd[c]) c++; if (hd[c] >= ld) break; hi[k] = hi[c]; hd[k] = hd[c]; k = c; } hi[k] = li; hd[k] = ld; }
    return [i, d];
  };
  for (const s of sources) { dist[s] = 0; if (prev) prev[s] = -1; push(s, 0); }
  while (hi.length) {
    const [c, d] = pop(); if (d > dist[c] + 1e-4) continue;
    const x = c % w, y = (c / w) | 0;
    for (const [dx, dy, k] of D8) {
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const e = Y * w + X; if (g[e]) continue;
      if (dx && dy && (g[y * w + X] || g[Y * w + x])) continue;
      const nd = d + k; if (nd < dist[e] - 1e-4) { dist[e] = nd; if (prev) prev[e] = c; push(e, nd); }
    }
  }
  return dist;
}

export function farthest(dist) { let m = -1; for (let i = 0; i < dist.length; i++) if (dist[i] < Infinity && (m < 0 || dist[i] > dist[m])) m = i; return m; }
