// 小さな WFC。最小エントロピーのマスを選ぶ → 重みで1つに決める → 伝播 → 矛盾したら null を返す (やり直しは呼ぶ側)。
// タイルの集合は 32bit のビットマスクで持つ (タイルは31種まで)。
export class WFC {
  // okH(a,b): a が左, b が右に並んでよいか。okV(a,b): a が上, b が下に並んでよいか。
  constructor(tiles, okH, okV, weight) {
    this.tiles = tiles; const n = tiles.length; if (n > 31) throw new Error('タイルが多すぎる');
    this.w = tiles.map(weight); this.full = 2 ** n - 1;
    const c = this.compat = [[], [], [], []]; // 右 下 左 上
    for (let a = 0; a < n; a++) { const m = [0, 0, 0, 0];
      for (let b = 0; b < n; b++) { if (okH(tiles[a], tiles[b])) m[0] |= 1 << b; if (okV(tiles[a], tiles[b])) m[1] |= 1 << b; if (okH(tiles[b], tiles[a])) m[2] |= 1 << b; if (okV(tiles[b], tiles[a])) m[3] |= 1 << b; }
      for (let d = 0; d < 4; d++) c[d][a] = m[d]; }
    this.memo = new Map();
  }
  info(mask) {
    let o = this.memo.get(mask); if (o) return o;
    const ts = []; let sum = 0, wl = 0; const al = [0, 0, 0, 0];
    for (let t = 0; t < this.tiles.length; t++) if (mask >> t & 1) { ts.push(t); const w = this.w[t]; if (w > 0) { sum += w; wl += w * Math.log(w); } for (let d = 0; d < 4; d++) al[d] |= this.compat[d][t]; }
    o = { mask, ts, sum, ent: ts.length > 1 ? Math.log(sum) - wl / sum : 0, al };
    this.memo.set(mask, o); return o;
  }
  // 最初の制限 (init: マスごとのマスク) を伝播して、使い回せる開始状態を作る
  prepare(W, H, initMask) {
    const N = W * H, dom = new Array(N), st = [];
    for (let i = 0; i < N; i++) { const m = initMask(i % W, (i / W) | 0); if (!m) return null; dom[i] = this.info(m); st.push(i); }
    const s = { W, H, dom }; if (!this.propagate(s, st, null)) return null;
    // まだ何も決まっていないマスは、エントロピーごとの袋に入れておく (毎回並べ替えないため)
    const by = new Map(); dom.forEach((o, i) => { if (o.ts.length > 1) { if (!by.has(o.mask)) by.set(o.mask, []); by.get(o.mask).push(i); } });
    s.pools = [...by].map(([mask, cells]) => ({ mask, ent: this.info(mask).ent, cells })).sort((a, b) => a.ent - b.ent); return s;
  }
  propagate(s, stack, push) {
    const { W, H, dom } = s;
    while (stack.length) {
      const i = stack.pop(), x = i % W, y = (i / W) | 0, al = dom[i].al;
      for (let d = 0; d < 4; d++) {
        let j; if (d === 0) { if (x === W - 1) continue; j = i + 1; } else if (d === 1) { if (y === H - 1) continue; j = i + W; } else if (d === 2) { if (x === 0) continue; j = i - 1; } else { if (y === 0) continue; j = i - W; }
        const old = dom[j].mask, m = old & al[d];
        if (m === old) continue; if (m === 0) return false;
        dom[j] = this.info(m); stack.push(j); if (push) push(j);
      }
    }
    return true;
  }
  run(start, r) { // 返り値: タイル番号の配列、または null (矛盾)
    const { W, H } = start, dom = start.dom.slice(), s = { W, H, dom };
    // 古い登録を後から捨てる二分ヒープ。同じエントロピーは微小な乱数で順番を決める
    let K = [], C = [], D = [], n = 0;
    const push = j => { const o = dom[j]; if (o.ts.length < 2) return; const e = o.ent + r() * 1e-6; let i = n++; while (i) { const p = (i - 1) >> 1; if (K[p] <= e) break; K[i] = K[p]; C[i] = C[p]; D[i] = D[p]; i = p; } K[i] = e; C[i] = j; D[i] = o.mask; };
    const pools = start.pools.map(p => ({ mask: p.mask, ent: p.ent, cells: p.cells.slice() })); let pi = 0;
    for (;;) {
      // 袋 (初期状態のままのマス) とヒープ (候補が減ったマス) の、エントロピーが小さいほうから取る
      while (pi < pools.length && !pools[pi].cells.length) pi++;
      let j, mk;
      if (pi < pools.length && (!n || pools[pi].ent < K[0])) { const c = pools[pi].cells, q = Math.floor(r() * c.length); j = c[q]; c[q] = c[c.length - 1]; c.pop(); mk = pools[pi].mask; }
      else if (n) {
      j = C[0]; mk = D[0]; n--;
      if (n) { const e = K[n], cj = C[n], dm = D[n]; let i = 0; for (;;) { let a = 2 * i + 1; if (a >= n) break; if (a + 1 < n && K[a + 1] < K[a]) a++; if (e <= K[a]) break; K[i] = K[a]; C[i] = C[a]; D[i] = D[a]; i = a; } K[i] = e; C[i] = cj; D[i] = dm; }
      } else break;
      const o = dom[j]; if (o.mask !== mk || o.ts.length < 2) continue; // 古い登録
      let u = r() * o.sum, t = o.ts[0]; for (const q of o.ts) { if (this.w[q] <= 0) continue; t = q; u -= this.w[q]; if (u < 0) break; }
      dom[j] = this.info(1 << t);
      if (!this.propagate(s, [j], push)) return null;
    }
    return dom.map(o => o.ts[0]);
  }
}
