// 滑らかさを守る仕組み。コマの間隔（ミリ秒）だけを受け取り、「何歩進めるか・描くか・どの画質段階か」を返す。
// 画面にも WebGL にも触らない純粋な計算なので、tools/budget.mjs quality で疑似の時間列を流して検査できる。

/** 画質の段階。0 が最高（＝もとの見た目）。scale＝解像度の倍率、msaa＝輪郭のなめらかさ、shadow＝影の画像の一辺、blur＝1なら一番細かいにじみのぼかしを省く */
export const LEVELS = [
  { scale: 1.00, msaa: 4, shadow: 2048, blur: 0 },
  { scale: 1.00, msaa: 2, shadow: 1536, blur: 0 },
  { scale: 0.86, msaa: 2, shadow: 1536, blur: 0 },
  { scale: 0.74, msaa: 2, shadow: 1024, blur: 1 },
  { scale: 0.62, msaa: 2, shadow: 1024, blur: 1 },
];
export const STEP = 1000 / 60, HALF = STEP / 2;

/** 物理は 1/60 秒固定。画面が 30・60・120Hz のどれでも、進む速さを同じにする */
export class Pacer {
  constructor() { this.acc = 0; this.err = 0; }
  /** 経過 ms → 進める歩数（0〜3。0 なら描かない） */
  push(ms) {
    if (ms > 100) ms = 100;                                    // 長い中断のぶんは取り戻さない
    let n = Math.round(ms / HALF), s = n * HALF;               // Safari の時計は 1ms 刻みで揺れるので、120Hz の刻みにそろえる
    if (n > 0 && Math.abs(ms - s) < 1.9) { this.err += ms - s; if (Math.abs(this.err) >= HALF) { const e = Math.sign(this.err) * HALF; this.err -= e; s += e; } } else s = ms;   // そろえた誤差は溜めておき、大きくなったら返す
    this.acc += s; const k = Math.min(3, Math.max(0, Math.floor((this.acc + 1) / STEP))); this.acc -= k * STEP; if (this.acc > 50) this.acc = 0; return k;
  }
}

/** 描いたコマの間隔を見張り、重い時は下げ、余裕が続けば1段だけ戻す */
export class Quality {
  constructor({ max = LEVELS.length - 1, level = 0 } = {}) {
    this.max = max; this.level = level; this.now = 0; this.T = STEP; this.wait = 30000; this.triedAt = -1e9; this.probe = 0; this.freeTill = 0; this.log = [];
    this.raw = new Float64Array(12); this.nr = 0; this.long = 0; this.sec = new Uint16Array(16); this.reset(1500);
  }
  /** 数え直す。quiet ミリ秒のあいだは何も数えない */
  reset(quiet) { this.quiet = this.now + quiet; this.gap = 0; this.skip = 1; this.run = this.runN = this.runBad = this.runSum = this.run33 = 0; this.lastBad = -1e9; this.sec.fill(0); this.secI = 0; this.secT = 0; this.good = 0; this.probe = 0; }
  /** 裏から戻った・画面の向きが変わったとき */
  wake() { this.reset(1000); this.nr = 0; this.checkAt = this.now + 1500; }
  set(l, why) { l = Math.max(0, Math.min(this.max, l)); if (l === this.level) return; this.level = l; this.log.push({ t: Math.round(this.now), level: l, why }); this.reset(500); }
  lower(k, why) {
    if (this.now - this.triedAt < 60000) { this.wait = Math.min(600000, this.wait * 3); k = 1; }       // 戻したら重くなった：元の段へ1段だけ下げ、次に試すまでを3倍に延ばす
    this.triedAt = -1e9; if (this.level >= this.max) this.reset(20000); else this.set(this.level + k, why);       // もう下げようがなければ、しばらく数えるのも確かめるのも休む
  }
  /** このコマを描いてよいか（表示の上限を確かめる間だけ、ごく短く描くのを休む） */
  get draw() { return this.probe === 0; }

  /** ms＝前の呼び出しからの間隔、drew＝その前の呼び出しから今までに1歩以上進んで描く番か。戻り値は段階 */
  push(ms, drew = true) {
    this.now += ms;
    if (ms > 400 && !this.long) { this.long = 1; this.reset(600); return this.level; }       // 1回だけの長い空白＝中断。続けば本当に重い
    this.long = ms > 400 ? 1 : 0; this.raw[this.nr++ % 12] = ms;
    if (this.probe) return this.probing(ms);
    this.cap(); this.gap += ms; if (!drew) return this.level; const d = this.gap; this.gap = 0; if (this.now < this.quiet) return this.level; if (this.skip) { this.skip = 0; return this.level; }
    const bad = d > this.T * 1.25; this.slow(d, bad); return this.level;
  }

  slow(d, bad) {
    // ① 続けて重い：こぼれたコマが 0.35 秒以内の間を置かずに 1.2 秒以上続き、全体の 18% を超えている
    if (bad) { if (!this.run || this.now - this.lastBad > 350 + d) { this.run = this.now - d; this.runN = this.runBad = this.runSum = this.run33 = 0; } this.lastBad = this.now; this.runBad++; }
    if (this.run) { this.runN++; this.runSum += d; if (Math.abs(d - 2 * STEP) < 3.5) this.run33++; if (this.now - this.lastBad > 350) this.run = 0; }
    const len = this.run ? this.now - this.run : 0;
    if (bad && len >= 1200 && (this.runN >= 6 || len > 2000) && this.runBad / this.runN > .18) {
      if (this.T < 20 && this.run33 / this.runN > .9 && this.now > this.freeTill) { this.probe = 3; this.pmin = 1e9; return; }             // ぴったり30Hz：省電力の上限か、重いだけかを確かめる
      this.lower(this.runSum / this.runN > this.T * 1.9 ? 2 : 1, '重い'); return;
    }
    // ② 少しずつ重い：8秒のうち6秒以上で、毎秒3コマ以上こぼれている
    if (bad) this.sec[this.secI]++; this.secT += d; if (this.secT >= 1000) { this.secT = 0; this.secI = (this.secI + 1) % 8; let n = 0; for (let i = 0; i < 8; i++) if (this.sec[i] >= 3) n++; this.sec[this.secI] = 0; if (n >= 6) { this.lower(1, 'じわじわ重い'); return; } }
    // ③ 余裕が続いた：こぼれが数秒に1コマ以下のまま wait たったら、1段だけ試しに戻す
    this.good = bad ? Math.max(0, this.good - 2500) : this.good + d;
    if (this.level > 0 && this.good >= this.wait) { this.triedAt = this.now; this.set(this.level - 1, '戻す'); }
    else if (this.triedAt > 0 && this.now - this.triedAt > 120000) { this.wait = Math.max(30000, this.wait / 3); this.triedAt = -1e9; }   // 戻した段で2分もったら、待ち時間もゆるめる
  }

  /** 表示そのものが 30Hz の間は、2歩ずつ進めて「1/30 秒が正しい間隔」とみなす */
  cap() {
    if (this.T < 20) return; let n = 0; for (let i = 0; i < 12; i++) if (this.raw[i] < 28) n++;
    if (this.nr >= 12 && n >= 9) { this.T = STEP; this.log.push({ t: Math.round(this.now), hz: 60 }); this.reset(300); }
    else if (this.now > this.checkAt && this.now > this.quiet) { this.checkAt = this.now + 30000; this.probe = 1; this.pmin = 1e9; }   // 省電力が切れて、ただ重いだけになっていないか時々1コマ休んで見る
  }
  /** 描くのを休んでも 30Hz のまま → 表示の上限。速くなる → 重かっただけ */
  probing(ms) {
    const first = this.T < 20; if (this.probe < 3) this.pmin = Math.min(this.pmin, ms); if (--this.probe) return this.level;
    const free = this.pmin < 27;
    if (first && !free) { this.T = 2 * STEP; this.nr = 0; this.checkAt = this.now + 30000; this.log.push({ t: Math.round(this.now), hz: 30 }); this.reset(300); }
    else if (free) { this.T = STEP; if (first) { this.freeTill = this.now + 20000; this.lower(2, '重い（33ms）'); } else { this.log.push({ t: Math.round(this.now), hz: 60 }); this.reset(300); } }
    else { this.gap = 0; this.skip = 1; }
    return this.level;
  }
}

/** 上の2つを合わせたもの。frame(ms) → { steps, draw, level, changed } */
export class Smooth {
  constructor(o) { this.p = new Pacer(); this.q = new Quality(o); this.out = { steps: 0, draw: false, level: this.q.level, changed: false }; }
  frame(ms) { const o = this.out, a = this.q.level; o.steps = this.p.push(ms); o.level = this.q.push(ms, o.steps > 0); o.changed = o.level !== a; o.draw = o.steps > 0 && this.q.draw; return o; }
  wake() { this.p.acc = 0; this.q.wake(); }
}
