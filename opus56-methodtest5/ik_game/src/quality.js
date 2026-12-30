// 画質の段を、なめらかさを優先して自動で上げ下げする。
// 毎秒60コマを保てていれば1段だけ試しに上げ、重ければすぐ戻す。戻した段は、しばらく（3分、次は6分…）試さない。だから行ったり来たりしない
export const LV = [{ s: 2.0, ms: 2, g: 1, f: 1 }, { s: 1.6, ms: 4, g: 1, f: 1 }, { s: 1.35, ms: 4, g: 1, f: 1 }, { s: 1.15, ms: 4, g: .8, f: .85 }, { s: 1.0, ms: 2, g: .6, f: .65 }, { s: .82, ms: 2, g: .4, f: .45 }];
export class Quality {
  constructor(lv = 2, fixed = false) { this.lv = lv; this.fixed = fixed; this.avg = 16; this.cool = 4; this.best = 0; this.ban = 0; this.fails = 0; this.t = 0; }
  // ms = この1コマにかかった時間、hold = いまは上げない（見せ場の途中）。段が変わったら true
  tick(ms, hold) {
    const dt = Math.min(ms, 60); this.t += dt / 1000; this.avg += (dt - this.avg) * .04; if ((this.cool -= dt / 1000) > 0) return false;
    if (this.avg > 20.5 && this.lv < LV.length - 1) { this.best = ++this.lv; this.ban = this.t + 180 * ++this.fails; this.cool = 2.5; this.avg = 16; return true; }
    if (this.best && this.t > this.ban) { this.best--; this.ban = this.t + 180; }
    if (this.avg < 17.8 && this.lv > this.best && !hold && !this.fixed) { this.lv--; this.cool = 1.4; this.avg = 16; return true; }
    this.cool = .5; return false;
  }
}
