// 画質の自動調整：コマの間隔を見て段階を上げ下げする。上げて重くなったら戻し、しばらく上げない
export class Quality {
  constructor(n, start) { this.n = n; this.k = start; this.d = []; this.wait = 2.5; this.hold = 0; this.back = 20; this.up = 0; this.fixed = null; this.hz = 60; this.hist = []; }
  // dt: 秒。変えたら true
  tick(dt, busy) { if (this.fixed !== null) return false; if (dt > 0.25) { this.d.length = 0; return false; } this.d.push(dt); if (this.d.length > 45) this.d.shift(); this.wait -= dt; this.hold -= dt; if (this.up > 0) this.up -= dt; if (this.d.length < 30 || this.wait > 0) return false; const s = [...this.d].sort((a, b) => a - b), med = s[s.length >> 1], p80 = s[Math.floor(s.length * 0.8)]; const hz = med < 0.0105 ? 120 : 60; this.hz = hz; this.med = med; const bad = med > 0.0215 || p80 > 0.027, good = med < 0.0178 && p80 < 0.0195;
    if (bad && this.k > 0) { const big = med > 0.036 ? 2 : 1; if (this.up > 0) { this.hold = this.back; this.back = Math.min(300, this.back * 2.5); } this.set(Math.max(0, this.k - big)); return true; } if (good && !busy && this.k < this.n - 1 && this.hold <= 0) { this.set(this.k + 1); this.up = 6; return true; } return false; }
  set(k) { this.k = k; this.d.length = 0; this.wait = 1.6; this.hist.push(k); if (this.hist.length > 60) this.hist.shift(); }
}
