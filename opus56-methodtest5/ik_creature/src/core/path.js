// 閉じた散歩道。弧長パラメータ化して「道のり s」だけで位置と向きが決まるようにする。
export class Path {
  constructor(f, N = 4096) {
    this.N = N; this.X = new Float64Array(N + 1); this.Z = new Float64Array(N + 1); this.S = new Float64Array(N + 1);
    for (let i = 0; i <= N; i++) { const [x, z] = f((i % N) / N * Math.PI * 2); this.X[i] = x; this.Z[i] = z; if (i) this.S[i] = this.S[i - 1] + Math.hypot(x - this.X[i - 1], z - this.Z[i - 1]); }
    this.len = this.S[N];
  }
  at(s) {
    s = ((s % this.len) + this.len) % this.len; let a = 0, b = this.N;
    while (b - a > 1) { const m = (a + b) >> 1; if (this.S[m] <= s) a = m; else b = m; }
    const t = (s - this.S[a]) / (this.S[b] - this.S[a]);
    return [this.X[a] + (this.X[b] - this.X[a]) * t, this.Z[a] + (this.Z[b] - this.Z[a]) * t];
  }
  // 接線（±h の弦で取り、量子化を避ける）
  dir(s, h = .12) { const a = this.at(s - h), b = this.at(s + h), x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z); return [x / l, z / l]; }
  // s から横に lat（進行方向の右が +）ずらした点。前=+x, 上=+y, 右=+z
  off(s, lat, fwd = 0) { const p = this.at(s), d = this.dir(s); return [p[0] + d[0] * fwd - d[1] * lat, p[1] + d[1] * fwd + d[0] * lat]; }
}
export const mainPath = new Path(a => [11.2 * Math.cos(a) + .9 * Math.cos(2 * a + .6), 8.6 * Math.sin(a) + .7 * Math.sin(2 * a + 1.9)]);
