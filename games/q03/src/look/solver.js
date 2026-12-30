// 揺れもの共通の計算。目標の形へばねで引かれる粒の集まり。姿勢は読むだけで、書き戻さない。
export class Follow {
  constructor(n) { this.n = n; this.x = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.g = new Float32Array(n * 3); this.gp = new Float32Array(n * 3); this.w = new Float32Array(n).fill(30); this.z = new Float32Array(n).fill(.5); this.fresh = true; this.kick = .35; }
  reset() { this.fresh = true; }
  // force(i, out, x): 目標からのずれとして足す加速度。collide(i, x): 位置の押し出し。
  step(dt, force, collide) {
    const { n, x, v, g, gp, w, z } = this, f = [0, 0, 0];
    if (this.fresh) { x.set(g); gp.set(g); v.fill(0); this.fresh = false; }
    // 瞬間移動（場面転換）は揺れにしない
    let jump = 0; for (let k = 0; k < 3; k++) jump += Math.abs(g[k] - gp[k]); if (jump > 1.2) { x.set(g); gp.set(g); v.fill(0); }
    const sub = Math.min(3, Math.max(1, Math.round(dt * 120))), h = dt / sub;
    for (let s = 1; s <= sub; s++) {
      const a = (s - 1) / sub, b = s / sub;
      for (let i = 0; i < n; i++) {
        const o = i * 3, W = w[i], k = W * W, c = 2 * z[i] * W; f[0] = f[1] = f[2] = 0; if (force) force(i, f, o);
        for (let q = 0; q < 3; q++) {
          const G = gp[o + q] + (g[o + q] - gp[o + q]) * b, gv = (g[o + q] - gp[o + q]) / dt;
          v[o + q] += (k * (G - x[o + q]) + c * (gv - v[o + q]) + f[q]) * h; x[o + q] += v[o + q] * h;
        }
        if (collide) { const px = x[o], py = x[o + 1], pz = x[o + 2]; collide(i, x, o); const r = this.kick / h; v[o] += (x[o] - px) * r; v[o + 1] += (x[o + 1] - py) * r; v[o + 2] += (x[o + 2] - pz) * r; }
      }
    }
    gp.set(g);
  }
}
