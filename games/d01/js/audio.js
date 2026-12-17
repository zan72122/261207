// WebAudioで合成する効果音（音声ファイルなし）
export class Sound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
    this.eng = null;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.8;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      this.master.connect(comp); comp.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this._startEngine();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  get ok() { return !!this.ctx && this.ctx.state === 'running'; }
  get t() { return this.ctx.currentTime; }

  _env(g, t0, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + dec);
  }

  _noise(t0, dur, type, freq, q, peak, a = 0.005) {
    const c = this.ctx;
    const src = c.createBufferSource(); src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain();
    this._env(g, t0, a, peak, dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t0, Math.random() * 0.5); src.stop(t0 + a + dur + 0.05);
    return f;
  }

  _tone(t0, type, f0, f1, dur, peak, a = 0.005) {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = c.createGain();
    this._env(g, t0, a, peak, dur);
    o.connect(g); g.connect(this.master);
    o.start(t0); o.stop(t0 + a + dur + 0.05);
  }

  // エンジンのうなり（ずっと鳴っている・小さめ）
  _startEngine() {
    const c = this.ctx;
    const o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 42;
    const o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 21;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 160; lp.Q.value = 2;
    const pulse = c.createGain(); pulse.gain.value = 0.6;
    const lfo = c.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 9;
    const lfoAmt = c.createGain(); lfoAmt.gain.value = 0.35;
    lfo.connect(lfoAmt); lfoAmt.connect(pulse.gain);
    const out = c.createGain(); out.gain.value = 0;
    o1.connect(lp); o2.connect(lp); lp.connect(pulse); pulse.connect(out); out.connect(this.master);
    o1.start(); o2.start(); lfo.start();
    this.eng = { o1, o2, lp, lfo, out };
  }

  setEngine(rpm01, open01) {
    if (!this.eng) return;
    const t = this.t, k = 0.08;
    const f = 38 + rpm01 * 75;
    this.eng.o1.frequency.setTargetAtTime(f, t, k);
    this.eng.o2.frequency.setTargetAtTime(f * 0.5, t, k);
    this.eng.lfo.frequency.setTargetAtTime(7 + rpm01 * 26, t, k);
    this.eng.lp.frequency.setTargetAtTime(120 + open01 * 160 + rpm01 * 520, t, k);
    this.eng.out.gain.setTargetAtTime(0.05 + open01 * 0.05 + rpm01 * 0.08, t, 0.15);
  }

  tink(freq = 880, peak = 0.18) {
    if (!this.ok) return; const t = this.t;
    this._tone(t, 'sine', freq, freq, 0.35, peak);
    this._tone(t, 'sine', freq * 2.76, freq * 2.7, 0.18, peak * 0.35);
  }
  knock() {
    if (!this.ok) return; const t = this.t;
    for (let i = 0; i < 2; i++) {
      this._tone(t + i * 0.13, 'sine', 190, 120, 0.12, 0.3);
      this._noise(t + i * 0.13, 0.05, 'bandpass', 900, 2, 0.12);
    }
  }
  creak(up = true) {
    if (!this.ok) return; const t = this.t;
    this._tone(t, 'sawtooth', up ? 260 : 320, up ? 330 : 240, 0.35, 0.04, 0.05);
    this._noise(t, 0.4, 'bandpass', up ? 1800 : 1400, 6, 0.05, 0.08);
  }
  clunk() {
    if (!this.ok) return; const t = this.t;
    this._tone(t, 'sine', 140, 60, 0.22, 0.45);
    this._noise(t, 0.08, 'lowpass', 700, 1, 0.35);
  }
  hiss() {
    if (!this.ok) return; const t = this.t;
    this._noise(t, 0.45, 'highpass', 3500, 0.7, 0.06, 0.05);
  }
  puff(big = false) {
    if (!this.ok) return; const t = this.t;
    const f = this._noise(t, big ? 0.55 : 0.22, 'lowpass', big ? 900 : 500, 1.2, big ? 0.45 : 0.16, 0.01);
    f.frequency.setValueAtTime(big ? 1400 : 700, t);
    f.frequency.exponentialRampToValueAtTime(big ? 180 : 160, t + (big ? 0.5 : 0.2));
  }
  pop() {
    if (!this.ok) return; const t = this.t;
    this._tone(t, 'sine', 520 + Math.random() * 200, 1300, 0.09, 0.25);
  }
  spark() {
    if (!this.ok) return; const t = this.t;
    this._noise(t, 0.05, 'highpass', 5000, 0.8, 0.2);
    this._tone(t, 'square', 2400, 1800, 0.04, 0.03);
  }
  boing() {
    if (!this.ok) return; const t = this.t;
    const c = this.ctx; const o = c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(520, t + 0.08);
    o.frequency.exponentialRampToValueAtTime(260, t + 0.35);
    const g = c.createGain(); this._env(g, t, 0.01, 0.3, 0.38);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.5);
  }
  click() {
    if (!this.ok) return; const t = this.t;
    this._noise(t, 0.025, 'bandpass', 2600, 4, 0.12);
  }
  splash() {
    if (!this.ok) return; const t = this.t;
    this._noise(t, 0.35, 'bandpass', 1500, 0.8, 0.25, 0.01);
    for (let i = 0; i < 3; i++) this._tone(t + 0.05 + i * 0.07, 'sine', 600 + i * 220, 1100 + i * 200, 0.07, 0.1);
  }
  brrm() {
    if (!this.ok) return; const t = this.t;
    this._tone(t, 'sawtooth', 70, 140, 0.25, 0.12, 0.02);
    this._noise(t, 0.2, 'lowpass', 400, 1, 0.1);
  }
  horn() {
    if (!this.ok) return; const t = this.t;
    const notes = [[0, 392], [0.22, 330]];
    for (const [dt, f] of notes) {
      this._tone(t + dt, 'square', f, f, 0.2, 0.09, 0.01);
      this._tone(t + dt, 'square', f * 1.26, f * 1.26, 0.2, 0.06, 0.01);
    }
  }
  chime(i = 0) {
    if (!this.ok) return; const t = this.t;
    const scale = [523, 587, 659, 784, 880, 1047];
    const f = scale[i % scale.length];
    this._tone(t, 'triangle', f, f, 0.5, 0.2);
    this._tone(t + 0.08, 'sine', f * 2, f * 2, 0.4, 0.08);
  }
  fanfare() {
    if (!this.ok) return; const t0 = this.t;
    const seq = [523, 659, 784, 1047, 784, 1047];
    seq.forEach((f, i) => {
      const t = t0 + i * 0.14;
      this.ctx && this._tone(t, 'triangle', f, f, i === seq.length - 1 ? 0.7 : 0.16, 0.18);
    });
  }
}
