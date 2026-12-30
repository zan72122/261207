// 解像度の自動調整。描画どうしの間隔だけを見て決める（tools/quality.mjs で机上試験できるよう、画面とは切り離してある）
export class Quality {
  constructor(max, start, min = 1) { Object.assign(this, { max, ratio: Math.min(max, start), min: Math.min(min, max), buf: [], clock: 0, skip: 0, good: 0, ceil: max, ceilT: 0, retry: 40e3, probe: null, up: 0, slow: 0, hold: 0, rest: 60e3 }); }
  tick(d) { // d=前の描画からの時間(ms)。解像度を変えたら true
    this.clock += d; if (d > 90) { this.buf.length = 0; this.skip = 15; if (++this.slow < 10) return false; this.slow = 0; if (this.ratio <= this.min) return false; this.up = 0; this.probe = null; this.ratio = Math.max(this.min, this.ratio * .8); return true; } // 1回の引っかかりでは判断しない。続くなら1段下げる
    this.slow = Math.max(0, this.slow - .015);
    if (this.skip > 0) { this.skip--; return false; } this.buf.push(d); if (this.buf.length < 60) return false;
    const p = this.buf.sort((a, b) => a - b)[42]; this.buf = []; const r0 = this.ratio;
    if (this.probe) { const q = this.probe; if (p > q.was * .93) { // 下げても速くならない：もう1段だけ下げてみて、いちばん下でも同じなら（省電力の30fps制限など）元へ戻し、しばらく触らない
      if (this.ratio > this.min + .01) { this.ratio = Math.max(this.min, this.ratio * .8); return true; } this.probe = null; this.ratio = q.from; this.hold = this.clock + this.rest; this.rest = Math.min(this.rest * 4, 960e3); this.good = 0; return this.ratio !== r0; } this.probe = null; }
    if (p > 19.5) { this.good = 0; const cap = r => { this.ceil = r; this.ceilT = this.clock + this.retry; this.retry = Math.min(this.retry * 2, 640e3); };
      if (this.up) { this.ratio = this.up; this.up = 0; cap(this.ratio); return true; } // 上げてみたら重かった：直前の良い値へ戻すだけ
      if (this.clock < this.hold || this.ratio <= this.min) return false; this.probe = { from: r0, was: p }; cap(r0 - .1); this.ratio = Math.max(this.min, r0 * .8); return true; }
    if (p < 17.9) { if (++this.good === 3) this.up = 0; if (this.good < 5) return false; this.good = 0; const lim = this.clock > this.ceilT ? this.max : Math.max(this.min, this.ceil); if (this.ratio < lim - .01) { this.up = this.ratio; this.ratio = Math.min(lim, this.ratio + .1); return true; } } else this.good = 0;
    return false;
  }
}
