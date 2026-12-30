// 画質の自動調整：コマの間隔を見て段階を上げ下げする。上げて重くなったら戻し、しばらく上げない。
// 省電力モードなどで画面そのものが 30 コマに抑えられているときは、段階を下げても間隔が変わらない。それに気づいたら元へ戻す
export class Quality {
  constructor(n, start) { this.n = n; this.k = start; this.d = []; this.wait = 2.5; this.hold = 0; this.back = 20; this.up = 0; this.fixed = null; this.cap = 1 / 60; this.was = null; this.hist = []; }
  // dt: 秒。変えたら true
  tick(dt, busy) {
    if (this.fixed !== null) return false; if (dt > 0.25) { this.d.length = 0; return false; }
    this.d.push(dt); if (this.d.length > 45) this.d.shift(); this.wait -= dt; this.hold -= dt; if (this.up > 0) this.up -= dt;
    if (this.d.length < 30 || this.wait > 0) return false;
    const s = [...this.d].sort((a, b) => a - b), med = s[s.length >> 1], p20 = s[Math.floor(s.length * 0.2)], p80 = s[Math.floor(s.length * 0.8)]; this.med = med;
    const at30 = Math.abs(med - 1 / 30) < 0.0012 && p80 - p20 < 0.004;
    // 2段続けて下げても、ぴったり 30 コマのまま → 画面の側の上限
    if (this.cap < 0.02 && at30 && this.was && this.was.n >= 2) { this.cap = 1 / 30; const k = this.was.k; this.was = null; this.hold = 0; this.set(k); return true; }
    if (this.cap > 0.02 && med < 0.024) this.cap = 1 / 60; // 上限が外れた
    const C = this.cap, bad = med > C * 1.29 || p80 > C * 1.62, good = med < C * 1.068 && p80 < C * 1.17;
    if (bad && this.k > 0) {
      if (at30) this.was = this.was ? { k: this.was.k, n: this.was.n + 1 } : { k: this.k, n: 1 }; else this.was = null;
      const big = med > C * 2.16 ? 2 : 1; if (this.up > 0) { this.hold = this.back; this.back = Math.min(300, this.back * 2.5); } this.set(Math.max(0, this.k - big)); return true;
    }
    if (!bad) this.was = null;
    if (good && !busy && this.k < this.n - 1 && this.hold <= 0) { this.set(this.k + 1); this.up = 6; return true; }
    return false;
  }
  set(k) { this.k = k; this.d.length = 0; this.wait = 1.6; this.hist.push(k); if (this.hist.length > 60) this.hist.shift(); }
}
