// 解像度の自動調整。描画どうしの間隔だけを見て決める（tools/quality.mjs で机上試験できるよう、画面とは切り離してある）
export class Quality {
  constructor(max, start, min = 1) { Object.assign(this, { max, ratio: Math.min(max, start), min: Math.min(min, max), buf: [], clock: 0, skip: 0, good: 0, ceil: max, ceilT: 0, retry: 40e3, probe: null, hold: 0, rest: 60e3 }); }
  tick(d) { // d=前の描画からの時間(ms)。解像度を変えたら true
    this.clock += d; if (d > 90) { this.buf.length = 0; this.skip = 15; return false; } // 1回の引っかかりでは判断しない
    if (this.skip > 0) { this.skip--; return false; } this.buf.push(d); if (this.buf.length < 60) return false;
    const p = this.buf.sort((a, b) => a - b)[42]; this.buf = []; const r0 = this.ratio;
    if (this.probe) { const { from, was } = this.probe; this.probe = null; if (p > was * .93) { this.ratio = from; this.hold = this.clock + this.rest; this.rest = Math.min(this.rest * 4, 960e3); this.good = 0; return this.ratio !== r0; } } // 下げても速くならない（省電力の30fps制限など）→ 元へ戻して、しばらく触らない
    if (p > 19.5) { this.good = 0; if (this.clock < this.hold || this.ratio <= this.min) return false; this.probe = { from: r0, was: p }; this.ceil = r0 - .1; this.ceilT = this.clock + this.retry; this.retry = Math.min(this.retry * 2, 640e3); this.ratio = Math.max(this.min, p > 26 ? r0 * .65 : r0 - .15); return true; }
    if (p < 17.9) { if (++this.good < 5) return false; this.good = 0; const lim = this.clock > this.ceilT ? this.max : Math.max(this.min, this.ceil); if (this.ratio < lim - .01) { this.ratio = Math.min(lim, this.ratio + .1); return true; } } else this.good = 0;
    return false;
  }
}
