/* ===================================================================
   粒子 → 描画用の場
   S  : 輪郭を決める滑らかな場（S > 1 が生地の内側）
   U  : ポアソン方程式の解。sqrt(U) がふっくらしたドーム形の厚みになる
   色 : 粒子の色を混ぜたマーブル
   輪郭の面積は まとまりごとに「粒子数 × A0」へ補正し続ける
   =================================================================== */
const CELL = 8;
const KR = D0 * 2.6;
const HMAX = 46;
function heightOf(s, u) {
  const e = clamp((s - 1) / 0.55, 0, 1); if (e <= 0) return 0;
  return Math.sqrt(1 - (1 - e) * (1 - e)) * HMAX * (1 - Math.exp(-(Math.sqrt(4 * Math.max(u, 0)) + 6) * 0.8 / HMAX));
}
class Field {
  constructor(bounds) {
    this.x0 = bounds.x0 - 56; this.y0 = bounds.y0 - 56;
    this.W = Math.ceil((bounds.x1 + 56 - this.x0) / CELL) + 1; this.H = Math.ceil((bounds.y1 + 56 - this.y0) / CELL) + 1;
    const N = this.W * this.H; this.N = N;
    const F = () => new Float32Array(N);
    this.s1 = F(); this.s2 = F(); this.g1 = new Int32Array(N); this.g2 = new Int32Array(N);
    this.c1 = new Float32Array(N * 4); this.tmp = F(); this.tc = new Float32Array(N * 4);
    this.S = F(); this.Sm = F(); this.cov = F(); this.U = F();
    this.act = new Int32Array(N);
    this.texA = new Float32Array(N * 4); this.texB = new Float32Array(N * 4);
    this.boost = new Float32Array(MAXP).fill(1);
    this.vis = new Int32Array(MAXP); this.visT = new Map(); // 合体直後の継ぎ目をなめらかに消す
  }
  seam(g, h) {
    // 1 = 別々の生地（境目に溝）、0 = 同じ生地
    const A = this.visT.get(g), B = this.visT.get(h);
    if (A && A.to === h) return 1 - A.t / 0.32;
    if (B && B.to === g) return 1 - B.t / 0.32;
    if (A && B && A.to === B.to) return 0;
    return 1;
  }
  update(D, dt) {
    const { W, H, N, s1, s2, g1, g2, c1, tmp, tc, S, Sm, cov, U } = this;
    const n = D.n, x = D.x, y = D.y, x0 = this.x0, y0 = this.y0;
    s1.fill(0); s2.fill(0); g1.fill(0); g2.fill(0); c1.fill(0);
    /* 見た目のグループ：合体した相手は 0.3 秒だけ別グループとして残し、継ぎ目を溶かす */
    for (const [k, v] of this.visT) { v.t += dt; if (v.t > 0.32 || !D.byId.has(v.to)) this.visT.delete(k); }
    const groups = new Map();
    for (let i = 0; i < n; i++) {
      const c = D.comp[i]; let v = this.vis[i];
      if (v !== c) { const e = this.visT.get(v); if (!e || e.to !== c) { this.vis[i] = v = c; } }
      let g = groups.get(v); if (!g) groups.set(v, g = []); g.push(i);
      const low = 1 + 2.0 * sstep(0.62, 0.3, D.rho[i] / D.rho0);
      this.boost[i] += (low - this.boost[i]) * 0.15;
    }
    const inv = 1 / CELL, r = KR * inv, ir2 = 1 / (r * r);
    for (const [gid, list] of groups) {
      const b = D.byId.get(D.comp[list[0]]); const sc = (b ? b.s : 1) / 3.0;
      let bx0 = W, bx1 = 0, by0 = H, by1 = 0;
      for (let q0 = 0; q0 < list.length; q0++) {
        const i = list[q0], m = this.boost[i] * sc, X = (x[i] - x0) * inv, Y = (y[i] - y0) * inv;
        const ax = Math.max(0, Math.ceil(X - r)), bx = Math.min(W - 1, Math.floor(X + r)), ay = Math.max(0, Math.ceil(Y - r)), by = Math.min(H - 1, Math.floor(Y + r));
        if (ax < bx0) bx0 = ax; if (bx > bx1) bx1 = bx; if (ay < by0) by0 = ay; if (by > by1) by1 = by;
        const cr = D.cr[i], cg = D.cg[i], cb = D.cb[i];
        for (let cy = ay; cy <= by; cy++) { const dy = cy - Y, dy2 = dy * dy;
          for (let cx = ax; cx <= bx; cx++) { const dx = cx - X, q = 1 - (dx * dx + dy2) * ir2; if (q <= 0) continue;
            const w = q * q * q, c = cy * W + cx, w2 = w * w + 1e-5, o = c * 4; tmp[c] += w * m;
            tc[o] += w2; tc[o + 1] += w2 * cr; tc[o + 2] += w2 * cg; tc[o + 3] += w2 * cb; } }
      }
      // 丸に近い生地は、同じ面積の楕円の場へなじませて 粒の角ばりを消す
      let wR = 0, ea = 0, eb = 0, ec = 0, bX = 0, bY = 0, lv = 0;
      if (b && gid === b.id && b.n >= CRUMB) {
        wR = 0.9 * sstep(0.105, 0.035, b.err) * sstep(1.45, 1.15, b.elong);
        if (wR > 0.01) {
          const e = Math.min(b.elong, 1.5), R = b.R * inv, la = R * Math.sqrt(e), lb = R / Math.sqrt(e), ca = Math.cos(b.ang), sa = Math.sin(b.ang);
          ea = ca * ca / (la * la) + sa * sa / (lb * lb); eb = 2 * ca * sa * (1 / (la * la) - 1 / (lb * lb)); ec = sa * sa / (la * la) + ca * ca / (lb * lb);
          bX = (b.x - x0) * inv; bY = (b.y - y0) * inv; lv = R; b.tex = wR;
        }
      }
      for (let cy = by0; cy <= by1; cy++) for (let cx = bx0; cx <= bx1; cx++) {
        const c = cy * W + cx, o = c * 4; let v = tmp[c];
        if (wR > 0.01 && v > 0) { const ex = cx - bX, ey = cy - bY, d = (1 - Math.sqrt(ea * ex * ex + eb * ex * ey + ec * ey * ey)) * lv; v += (clamp(1 + d * 0.62, 0, 2.6) - v) * wR; if (v < 0.001) v = 0.001; }
        if (v > 0) {
          if (v > s1[c]) { s2[c] = s1[c]; g2[c] = g1[c]; s1[c] = v; g1[c] = gid; const k = 1 / tc[o]; c1[o] = tc[o + 1] * k; c1[o + 1] = tc[o + 2] * k; c1[o + 2] = tc[o + 3] * k; c1[o + 3] = 1; }
          else if (v > s2[c]) { s2[c] = v; g2[c] = gid; }
        }
        tmp[c] = 0; tc[o] = tc[o + 1] = tc[o + 2] = tc[o + 3] = 0;
      }
    }
    for (let c = 0; c < N; c++) {
      let v = s1[c];
      if (s2[c] > 0) { v += s2[c] * (1 - clamp(this.seam(g1[c], g2[c]), 0, 1) * 1.85); if (v < 0) v = 0; }
      S[c] = v;
    }
    /* B スプライン補間後の節点値で被覆率と面積を測る */
    const area = new Map(), act = this.act; let na = 0;
    for (let cy = 1; cy < H - 1; cy++) for (let cx = 1; cx < W - 1; cx++) {
      const c = cy * W + cx;
      Sm[c] = s1[c] > 0 ? (S[c] * 16 + 4 * (S[c - 1] + S[c + 1] + S[c - W] + S[c + W]) + S[c - W - 1] + S[c - W + 1] + S[c + W - 1] + S[c + W + 1]) / 36 : 0;
    }
    for (let cy = 2; cy < H - 2; cy++) for (let cx = 2; cx < W - 2; cx++) {
      const c = cy * W + cx, v = Sm[c]; let k = 0;
      if (v > 0) { const gx = (Sm[c + 1] - Sm[c - 1]) * 0.5, gy = (Sm[c + W] - Sm[c - W]) * 0.5; k = clamp((v - 1) / (Math.sqrt(gx * gx + gy * gy) + 1e-3) + 0.5, 0, 1); }
      cov[c] = k;
      if (k > 0) { const e = this.visT.get(g1[c]), id = e ? e.to : g1[c]; area.set(id, (area.get(id) || 0) + k); }
      if (k > 0 || U[c] > 0.5 || v > 0.25) act[na++] = c; else U[c] = 0;
    }
    // いちばん ふっくらした場所（顔を置く所）
    for (const b of D.blobs) b.mu2 = 0;
    for (let a = 0; a < na; a++) { const c = act[a]; if (cov[c] < 0.5) continue; const e = this.visT.get(g1[c]), b = D.byId.get(e ? e.to : g1[c]); if (!b) continue; const X = x0 + (c % W) * CELL, Y = y0 + ((c / W) | 0) * CELL, near = b.mx === undefined ? 0 : Math.exp(-((X - b.mx) * (X - b.mx) + (Y - b.my) * (Y - b.my)) / 1800); const v = U[c] * (1 + 0.18 * near); if (v > b.mu2) { b.mu2 = v; b.tx_ = X; b.ty_ = Y; } }
    for (const b of D.blobs) if (b.mu2 > 0) { if (b.mx === undefined) { b.mx = b.tx_; b.my = b.ty_; b.mu = b.mu2; } b.mx += (b.tx_ - b.mx) * 0.2; b.my += (b.ty_ - b.my) * 0.2; b.mu += (b.mu2 - b.mu) * 0.12; }
    for (const b of D.blobs) {
      b.area = (area.get(b.id) || 0) * CELL * CELL; const want = b.n * A0;
      if (b.area > 0) b.s = clamp(b.s * Math.exp(clamp((want - b.area) / want, -0.5, 0.5) * 0.45), 0.5, 3); else b.s = Math.min(b.s * 1.05, 3);
    }
    /* ふくらみ */
    const cc = CELL * CELL;
    for (let it = 0; it < 14; it++) for (let a = 0; a < na; a++) {
      const c = act[a], k = cov[c], t = (U[c - 1] + U[c + 1] + U[c - W] + U[c + W] + cc * k) / (4 + 7 * (1 - k));
      U[c] += (t - U[c]) * 1.55; if (U[c] < 0) U[c] = 0;
    }
    const A = this.texA, B = this.texB;
    for (let c = 0; c < N; c++) {
      const o = c * 4; A[o] = S[c]; A[o + 1] = U[c]; let e = null;
      if (s1[c] > 0) { e = D.byId.get(g1[c]); if (!e) { const t = this.visT.get(g1[c]); if (t) e = D.byId.get(t.to); } }
      A[o + 2] = e ? e.z : 1; A[o + 3] = e ? Math.min(e.glow || 0, 1) : 0;
      B[o] = c1[o]; B[o + 1] = c1[o + 1]; B[o + 2] = c1[o + 2]; B[o + 3] = c1[o + 3];
    }
  }
  onMerge(to, from) { for (const v of this.visT.values()) if (v.to === from) v.to = to; this.visT.set(from, { to, t: 0 }); }
  onRemove(D) { this.visT.clear(); for (let i = 0; i < D.n; i++) this.vis[i] = D.comp[i]; } // 粒子番号が詰められたとき
  sample(arr, X, Y) {
    const W = this.W, u = clamp((X - this.x0) / CELL, 1, W - 3), v = clamp((Y - this.y0) / CELL, 1, this.H - 3), a = u | 0, b = v | 0, fx = u - a, fy = v - b, c = b * W + a;
    return (arr[c] * (1 - fx) + arr[c + 1] * fx) * (1 - fy) + (arr[c + W] * (1 - fx) + arr[c + W + 1] * fx) * fy;
  }
  /* 描画シェーダーと同じ式の厚み */
  height(X, Y) {
    const u = clamp(Math.round((X - this.x0) / CELL), 0, this.W - 1), v = clamp(Math.round((Y - this.y0) / CELL), 0, this.H - 1);
    return heightOf(this.sample(this.Sm, X, Y), this.sample(this.U, X, Y)) * this.texA[(v * this.W + u) * 4 + 2];
  }
}
