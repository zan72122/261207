'use strict';
// ---- やさしい合成音（WebAudio）。最初のタップで初期化 ----
const Snd = {
  c: null, m: null, nb: null, rainG: null, rainSrc: null,
  init() {
    try {
      if (!this.c) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const c = new AC();
        this.c = c;
        const comp = c.createDynamicsCompressor();
        comp.threshold.value = -20; comp.knee.value = 12; comp.ratio.value = 3;
        comp.attack.value = 0.005; comp.release.value = 0.25;
        comp.connect(c.destination);
        this.m = c.createGain(); this.m.gain.value = 0.55; this.m.connect(comp);
        const len = c.sampleRate * 2;
        this.nb = c.createBuffer(1, len, c.sampleRate);
        const d = this.nb.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        // iOS のロック解除用の無音
        const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0);
      }
      if (this.c.state !== 'running') this.c.resume();
    } catch (e) { }
  },
  get on() { return !!this.c; },
  T() { return this.c.currentTime + 0.01; },
  env(g, t0, a, vol, dur) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  },
  osc(type, f, t0, dur, vol, o) {
    o = o || {};
    const c = this.c, os = c.createOscillator(), g = c.createGain();
    os.type = type; os.frequency.setValueAtTime(f, t0);
    if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, t0 + (o.ft || dur));
    let node = os;
    if (o.filt) { const fl = c.createBiquadFilter(); fl.type = o.filt; fl.frequency.value = o.ff; fl.Q.value = o.q || 1; os.connect(fl); node = fl; }
    node.connect(g); g.connect(o.dest || this.m);
    this.env(g, t0, o.a || 0.008, vol, dur);
    os.start(t0); os.stop(t0 + dur + 0.05);
    return os;
  },
  noise(t0, dur, vol, type, f, q, o) {
    o = o || {};
    const c = this.c, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nb;
    fl.type = type; fl.frequency.setValueAtTime(f, t0); fl.Q.value = q || 1;
    if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t0 + dur);
    s.connect(fl); fl.connect(g); g.connect(this.m);
    this.env(g, t0, o.a || 0.005, vol, dur);
    s.start(t0, Math.random() * 1.5); s.stop(t0 + dur + 0.05);
  },
  // 持ち上げる「ぽっ」
  pop() { if (!this.on) return; const t = this.T(); this.osc('sine', 300, t, 0.14, 0.16, { f2: 620, ft: 0.08 }); this.osc('triangle', 620, t + 0.02, 0.1, 0.04, { f2: 1000 }); },
  // 置く「ことん」
  thud(kind) {
    if (!this.on) return; const t = this.T();
    if (kind === 'crate') { this.osc('sine', 150, t, 0.22, 0.26, { f2: 80 }); this.noise(t, 0.07, 0.1, 'bandpass', 700, 1.2); }
    else if (kind === 'bucket') { this.osc('sine', 260, t, 0.15, 0.2, { f2: 140 }); this.noise(t, 0.05, 0.06, 'bandpass', 1500, 2); }
    else if (kind === 'mat') { this.noise(t, 0.12, 0.16, 'lowpass', 500, 0.7); this.osc('sine', 120, t, 0.12, 0.12, { f2: 70 }); }
    else { this.noise(t, 0.1, 0.08, 'bandpass', 900, 1); this.osc('sine', 300, t, 0.12, 0.08, { f2: 200 }); }
  },
  // 乾いた地面が見えた「ふわん」
  chime() {
    if (!this.on) return; const t = this.T();
    [[784, 0], [1175, 0.2]].forEach(([f, d]) => {
      this.osc('sine', f, t + d, 1.4, 0.09, { a: 0.01 });
      this.osc('sine', f * 2.76, t + d, 0.5, 0.012, { a: 0.005 });
    });
  },
  sparkle(i) {
    if (!this.on) return; const t = this.T();
    const sc = [1568, 1760, 2093, 2349, 2637, 3136];
    const f = sc[(i == null ? Math.floor(Math.random() * sc.length) : i) % sc.length];
    this.osc('triangle', f, t, 0.45, 0.035, { a: 0.004 });
  },
  step() { if (!this.on) return; const t = this.T(); this.noise(t, 0.05, 0.09, 'lowpass', 650, 0.8); },
  purr(dur) {
    if (!this.on) return; const c = this.c, t = this.T();
    const s = c.createBufferSource(); s.buffer = this.nb;
    const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 220;
    const am = c.createGain(); am.gain.value = 0.5;
    const lfo = c.createOscillator(); lfo.frequency.value = 23; const lg = c.createGain(); lg.gain.value = 0.5;
    lfo.connect(lg); lg.connect(am.gain);
    const g = c.createGain();
    s.connect(fl); fl.connect(am); am.connect(g); g.connect(this.m);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.4);
    g.gain.setValueAtTime(0.32, t + dur - 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.start(t); s.stop(t + dur + 0.1); lfo.start(t); lfo.stop(t + dur + 0.1);
  },
  meow(soft) {
    if (!this.on) return; const c = this.c, t = this.T();
    const v = soft ? 0.07 : 0.11, D = soft ? 0.5 : 0.75;
    const os = c.createOscillator(); os.type = 'sawtooth';
    os.frequency.setValueAtTime(520, t);
    os.frequency.linearRampToValueAtTime(800, t + D * 0.25);
    os.frequency.linearRampToValueAtTime(620, t + D * 0.6);
    os.frequency.linearRampToValueAtTime(430, t + D);
    const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 3;
    f1.frequency.setValueAtTime(900, t); f1.frequency.linearRampToValueAtTime(1600, t + D * 0.35); f1.frequency.linearRampToValueAtTime(800, t + D);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    const g = c.createGain();
    os.connect(f1); f1.connect(lp); lp.connect(g); g.connect(this.m);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.06);
    g.gain.setValueAtTime(v, t + D * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + D);
    os.start(t); os.stop(t + D + 0.05);
  },
  chirp(n) {
    if (!this.on) return; const t = this.T();
    n = n || 2;
    for (let i = 0; i < n; i++) {
      this.osc('sine', 4300, t + i * 0.13, 0.08, 0.05, { f2: 2600, ft: 0.06, a: 0.004 });
      this.osc('sine', 2200, t + i * 0.13, 0.06, 0.012, { f2: 1700, a: 0.004 });
    }
  },
  kero(n) {
    if (!this.on) return; const c = this.c, t = this.T();
    n = n || 3;
    for (let i = 0; i < n; i++) {
      const t0 = t + i * 0.2;
      const os = c.createOscillator(); os.type = 'sawtooth'; os.frequency.setValueAtTime(560, t0); os.frequency.linearRampToValueAtTime(480, t0 + 0.12);
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 3;
      const am = c.createGain(); am.gain.value = 0.5;
      const lfo = c.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 45; const lg = c.createGain(); lg.gain.value = 0.5;
      lfo.connect(lg); lg.connect(am.gain);
      const g = c.createGain();
      os.connect(bp); bp.connect(am); am.connect(g); g.connect(this.m);
      this.env(g, t0, 0.01, 0.12, 0.14);
      os.start(t0); os.stop(t0 + 0.2); lfo.start(t0); lfo.stop(t0 + 0.2);
    }
  },
  plop() { if (!this.on) return; const t = this.T(); this.osc('sine', 240, t, 0.16, 0.13, { f2: 820, ft: 0.08 }); this.noise(t, 0.12, 0.04, 'lowpass', 1200, 0.7); },
  plip(v) { if (!this.on) return; const t = this.T(); this.osc('sine', 1700, t, 0.08, v || 0.03, { f2: 650, ft: 0.06, a: 0.003 }); },
  scratch() { if (!this.on) return; const t = this.T(); this.noise(t, 0.08, 0.035, 'bandpass', rnd(2800, 4200), 1.4); },
  roll() { if (!this.on) return; const t = this.T(); for (let i = 0; i < 3; i++) this.noise(t + i * 0.14, 0.03, 0.06, 'bandpass', 2200 - i * 200, 3); },
  poyon() { if (!this.on) return; const t = this.T(); this.osc('sine', 420, t, 0.3, 0.1, { f2: 880, ft: 0.12 }); this.osc('sine', 880, t + 0.12, 0.35, 0.05, { f2: 1320, ft: 0.1 }); },
  whoosh() { if (!this.on) return; const t = this.T(); this.noise(t, 0.45, 0.035, 'bandpass', 400, 1.2, { f2: 1300, a: 0.15 }); },
  rainbow() {
    if (!this.on) return; const t = this.T();
    [523, 659, 784, 880, 1047, 1319].forEach((f, i) => this.osc('triangle', f, t + i * 0.17, 1.3, 0.05, { a: 0.01 }));
  },
  rainStart() {
    if (!this.on || this.rainSrc) return;
    const c = this.c, t = this.T();
    const s = c.createBufferSource(); s.buffer = this.nb; s.loop = true;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 350;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 1.5);
    s.connect(lp); lp.connect(hp); hp.connect(g); g.connect(this.m);
    s.start(t);
    this.rainSrc = s; this.rainG = g;
  },
  rainStop() {
    if (!this.rainSrc) return;
    const t = this.T(), s = this.rainSrc;
    this.rainG.gain.cancelScheduledValues(t);
    this.rainG.gain.setValueAtTime(this.rainG.gain.value || 0.08, t);
    this.rainG.gain.exponentialRampToValueAtTime(0.0001, t + 2);
    s.stop(t + 2.1);
    this.rainSrc = null;
  }
};
