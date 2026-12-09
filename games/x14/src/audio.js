// 効果音と音楽（すべてその場で合成）
const PENTA = [0, 2, 4, 7, 9];
export function pentaFreq(i, base = 261.63) {
  const oct = Math.floor(i / 5);
  const n = PENTA[((i % 5) + 5) % 5] + oct * 12;
  return base * Math.pow(2, n / 12);
}
const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);

export class Sound {
  constructor() {
    this.ctx = null;
    this.musicOn = false;
    this.nextBeat = 0;
    this.beat = 0;
    this.birdT = 3;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state !== 'running') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    this.master.connect(comp);
    comp.connect(ctx.destination);
    // 部屋の響き
    const len = Math.floor(ctx.sampleRate * 1.1);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        lp = lp * 0.6 + (Math.random() * 2 - 1) * 0.4;
        d[i] = lp * Math.pow(1 - i / len, 3.2);
      }
    }
    this.verb = ctx.createConvolver();
    this.verb.buffer = ir;
    this.verbIn = ctx.createGain();
    this.verbIn.gain.value = 0.22;
    this.verbIn.connect(this.verb);
    this.verb.connect(this.master);
    // ノイズ
    const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.noiseBuf = nb;
    if (ctx.state !== 'running') ctx.resume();
  }

  get ok() {
    return this.ctx && this.ctx.state === 'running';
  }
  get now() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  out(g, wet = true) {
    g.connect(this.master);
    if (wet) g.connect(this.verbIn);
  }

  env(g, when, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + a);
    g.gain.exponentialRampToValueAtTime(0.0001, when + a + dec);
  }

  marimba(f, when = this.now, vel = 0.25, dec = 0.9) {
    if (!this.ok) return;
    const c = this.ctx;
    const g = c.createGain();
    this.env(g, when, 0.004, vel, dec);
    const o = c.createOscillator();
    o.frequency.value = f;
    o.connect(g);
    const g2 = c.createGain();
    this.env(g2, when, 0.002, vel * 0.35, 0.09);
    const o2 = c.createOscillator();
    o2.frequency.value = f * 3.95;
    o2.connect(g2);
    this.out(g);
    this.out(g2);
    o.start(when);
    o2.start(when);
    o.stop(when + dec + 0.1);
    o2.stop(when + 0.2);
  }

  noise(when, dur, type, freq, q, vel, a = 0.003) {
    const c = this.ctx;
    const s = c.createBufferSource();
    s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = c.createGain();
    this.env(g, when, a, vel, dur);
    s.connect(f);
    f.connect(g);
    this.out(g);
    s.start(when, Math.random() * 0.5);
    s.stop(when + dur + a + 0.05);
  }

  step(vel = 0.1, when = this.now) {
    if (!this.ok) return;
    this.noise(when, 0.08, 'lowpass', 260, 0.7, vel);
  }

  shh(vel = 0.05, when = this.now) {
    if (!this.ok) return;
    this.noise(when, 0.13, 'bandpass', 4200, 0.9, vel, 0.015);
  }

  pop(when = this.now) {
    if (!this.ok) return;
    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(420, when);
    o.frequency.exponentialRampToValueAtTime(980, when + 0.08);
    this.env(g, when, 0.005, 0.12, 0.14);
    o.connect(g);
    this.out(g);
    o.start(when);
    o.stop(when + 0.25);
  }

  click(when = this.now) {
    if (!this.ok) return;
    this.noise(when, 0.04, 'highpass', 2500, 0.7, 0.25, 0.001);
    this.marimba(1568, when, 0.08, 0.15);
  }

  // おもちゃの笛「ポッポー」
  toot(when = this.now, dur = 0.4, vel = 0.12) {
    if (!this.ok) return;
    const c = this.ctx;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vel, when + 0.04);
    g.gain.setValueAtTime(vel, when + dur - 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.06);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    lp.connect(g);
    const lfo = c.createOscillator();
    lfo.frequency.value = 6;
    const lg = c.createGain();
    lg.gain.value = 5;
    lfo.connect(lg);
    for (const f of [587.3, 740, 880]) {
      const o = c.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f * 0.96, when);
      o.frequency.linearRampToValueAtTime(f, when + 0.05);
      o.frequency.setValueAtTime(f, when + dur - 0.06);
      o.frequency.linearRampToValueAtTime(f * 0.97, when + dur + 0.06);
      lg.connect(o.frequency);
      o.connect(lp);
      o.start(when);
      o.stop(when + dur + 0.1);
    }
    lfo.start(when);
    lfo.stop(when + dur + 0.1);
    this.out(g);
    this.noise(when, dur, 'bandpass', 2200, 1.2, vel * 0.25, 0.04);
  }

  poppo(when = this.now, long = false) {
    this.toot(when, 0.16, long ? 0.13 : 0.09);
    this.toot(when + 0.24, long ? 0.75 : 0.36, long ? 0.13 : 0.09);
  }

  xylo(i) {
    if (!this.ok) return;
    this.marimba(pentaFreq(i + 5, 261.63), this.now, 0.05, 0.6);
  }

  bird() {
    if (!this.ok) return;
    const c = this.ctx;
    let t = this.now + 0.05;
    const n = 2 + Math.floor(Math.random() * 4);
    const base = 2600 + Math.random() * 1200;
    for (let i = 0; i < n; i++) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.05);
      o.frequency.exponentialRampToValueAtTime(base * 1.1, t + 0.1);
      this.env(g, t, 0.01, 0.025, 0.1);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3500;
      o.connect(g);
      g.connect(lp);
      this.out(lp);
      o.start(t);
      o.stop(t + 0.15);
      t += 0.13 + Math.random() * 0.1;
    }
  }

  fanfare(when = this.now) {
    if (!this.ok) return;
    [0, 2, 4, 5, 7, 10].forEach((n, i) => this.marimba(pentaFreq(n + 5), when + i * 0.07, 0.18, 1.2));
  }

  startMusic() {
    if (!this.ok || this.musicOn) return;
    this.musicOn = true;
    this.nextBeat = this.now + 0.1;
    this.beat = 0;
  }

  update(dt) {
    if (!this.ok) return;
    this.birdT -= dt;
    if (this.birdT < 0) {
      this.bird();
      this.birdT = 5 + Math.random() * 9;
    }
    if (!this.musicOn) return;
    const spb = 60 / 112 / 2; // 8分音符
    // 8小節のメロディ（オリジナル）
    const mel = [
      [64, 2], [67, 2], [69, 2], [67, 2],
      [64, 2], [62, 2], [60, 4],
      [64, 2], [67, 2], [69, 2], [72, 2],
      [74, 2], [72, 2], [69, 4],
      [64, 2], [67, 2], [69, 2], [67, 2],
      [72, 2], [69, 2], [67, 4],
      [62, 2], [64, 2], [67, 2], [69, 2],
      [67, 2], [64, 2], [60, 4],
    ];
    const total = mel.reduce((a, m) => a + m[1], 0);
    const bass = [48, 45, 41, 43, 48, 45, 41, 43];
    while (this.nextBeat < this.now + 0.25) {
      const b = this.beat % total;
      let acc = 0;
      for (const [m, l] of mel) {
        if (acc === b) this.marimba(midi(m), this.nextBeat, 0.11, l * spb * 1.4);
        acc += l;
      }
      if (b % 8 === 0) {
        const bm = bass[Math.floor(b / 8) % bass.length];
        this.marimba(midi(bm), this.nextBeat, 0.13, 0.9);
      }
      if (b % 8 === 4) this.marimba(midi(bass[Math.floor(b / 8) % bass.length] + 7), this.nextBeat, 0.07, 0.6);
      this.shh(b % 2 ? 0.035 : 0.018, this.nextBeat);
      this.nextBeat += spb;
      this.beat++;
    }
  }
}
