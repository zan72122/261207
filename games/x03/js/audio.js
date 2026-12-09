'use strict';
// ---------- synthesized sound (Web Audio) ----------
const Sound = {
  ctx: null, master: null, comp: null, noiseBuf: null, ready: false, musicTask: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -14; this.comp.knee.value = 12; this.comp.ratio.value = 4;
    this.master = ctx.createGain(); this.master.gain.value = 0.8;
    this.master.connect(this.comp); this.comp.connect(ctx.destination);
    // room-ish reverb (short convolution)
    this.verb = ctx.createConvolver();
    const len = ctx.sampleRate * 1.4, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2) * 0.5;
    }
    this.verb.buffer = ir;
    this.verbGain = ctx.createGain(); this.verbGain.gain.value = 0.22;
    this.verb.connect(this.verbGain); this.verbGain.connect(this.master);
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = nb;
    this.ready = true;
    if (ctx.state === 'suspended') ctx.resume();
  },
  get t() { return this.ctx ? this.ctx.currentTime : 0; },
  out(node, wet = 0.25) {
    node.connect(this.master);
    if (wet > 0) { const g = this.ctx.createGain(); g.gain.value = wet; node.connect(g); g.connect(this.verb); }
  },
  env(g, t0, a, peak, dec, sustainEnd) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + dec + (sustainEnd || 0));
  },
  tone(freq, t0, dur, { type = 'sine', vol = 0.2, attack = 0.005, glide = null, wet = 0.25, pan = 0 } = {}) {
    if (!this.ready) return;
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
    this.env(g, t0, attack, vol, dur);
    o.connect(g);
    let n = g;
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); n = p; }
    this.out(n, wet);
    o.start(t0); o.stop(t0 + attack + dur + 0.05);
    return o;
  },
  noise(t0, dur, { freq = 1000, q = 1, vol = 0.2, attack = 0.003, type = 'bandpass', sweep = null, wet = 0.2, pan = 0 } = {}) {
    if (!this.ready) return;
    const ctx = this.ctx, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = this.noiseBuf; s.loop = true;
    f.type = type; f.frequency.setValueAtTime(freq, t0); f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t0 + attack + dur);
    this.env(g, t0, attack, vol, dur);
    s.connect(f); f.connect(g);
    let n = g;
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); n = p; }
    this.out(n, wet);
    s.start(t0, Math.random() * 1.5); s.stop(t0 + attack + dur + 0.05);
  },
  panX(x) { return clamp((x - 800) / 900, -0.8, 0.8); },

  // --- effects ---
  giggle(voice = 1, x = 800, strength = 1) {
    if (!this.ready) return;
    const t = this.t + 0.01, pan = this.panX(x);
    const scale = [0, 2, 4, 7, 9, 12, 14, 16];
    const base = 880 * voice;
    const n = 4 + Math.round(3 * strength);
    let step = randi(0, 3);
    for (let i = 0; i < n; i++) {
      step = clamp(step + pick([-1, 1, 1, 2]), 0, scale.length - 1);
      const f = base * Math.pow(2, scale[step] / 12);
      const ti = t + i * rand(0.075, 0.095);
      this.tone(f, ti, 0.16, { type: 'sine', vol: 0.09 * strength, wet: 0.3, pan });
      this.tone(f * 3.01, ti, 0.05, { type: 'sine', vol: 0.02 * strength, wet: 0.1, pan });
      if (i % 2 === 0) this.noise(ti, 0.05, { freq: 3200, q: 1.2, vol: 0.025 * strength, wet: 0.05, pan });
    }
  },
  tickleTick(x = 800) { // soft feather swish
    if (!this.ready) return;
    this.noise(this.t, 0.09, { freq: 5200, q: 0.8, vol: 0.035, sweep: 7000, wet: 0.05, pan: this.panX(x) });
  },
  jump(x = 800, h = 1) { // slide-whistle up
    if (!this.ready) return;
    const t = this.t, pan = this.panX(x);
    const o = this.tone(420, t, 0.32, { type: 'sine', vol: 0.12, glide: 420 + 900 * h, wet: 0.3, pan });
    if (o) { const l = this.ctx.createOscillator(), lg = this.ctx.createGain(); l.frequency.value = 9; lg.gain.value = 18; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + 0.4); }
    this.noise(t, 0.2, { freq: 900, q: 0.6, vol: 0.05, sweep: 2600, wet: 0.1, pan });
  },
  land(x = 800, v = 1) {
    if (!this.ready) return;
    const t = this.t, pan = this.panX(x);
    this.tone(110, t, 0.12, { vol: 0.22 * v, glide: 60, wet: 0.1, pan });
    this.noise(t, 0.06, { freq: 400, q: 0.7, vol: 0.09 * v, wet: 0.05, pan });
  },
  step(x = 800) {
    if (!this.ready) return;
    this.noise(this.t, 0.04, { freq: 600, q: 0.9, vol: 0.05, wet: 0.03, pan: this.panX(x) });
  },
  grab(x = 800) {
    if (!this.ready) return;
    const t = this.t, pan = this.panX(x);
    this.tone(1300, t, 0.06, { type: 'triangle', vol: 0.08, glide: 900, wet: 0.1, pan });
    this.noise(t, 0.03, { freq: 2500, q: 2, vol: 0.06, wet: 0.05, pan });
  },
  wood(x = 800, v = 1, pitch = 1) { // block clack
    if (!this.ready) return;
    const t = this.t, pan = this.panX(x);
    this.noise(t, 0.035, { freq: 1900 * pitch, q: 6, vol: 0.22 * v, wet: 0.15, pan });
    this.tone(820 * pitch * rand(0.95, 1.05), t, 0.07, { type: 'sine', vol: 0.12 * v, wet: 0.15, pan });
    this.tone(1650 * pitch, t, 0.03, { type: 'sine', vol: 0.05 * v, wet: 0.1, pan });
  },
  drum(x = 800, v = 1, low = 1) {
    if (!this.ready) return;
    const t = this.t, pan = this.panX(x);
    this.tone(170 * low, t, 0.32, { vol: 0.35 * v, glide: 95 * low, wet: 0.25, pan });
    this.tone(260 * low, t, 0.12, { vol: 0.1 * v, glide: 160 * low, wet: 0.2, pan });
    this.noise(t, 0.09, { freq: 1300, q: 0.8, vol: 0.12 * v, wet: 0.15, pan });
  },
  bounce(x = 800, v = 1) { // rubber ball
    if (!this.ready || v < 0.04) return;
    const t = this.t, pan = this.panX(x);
    this.tone(230, t, 0.11, { vol: 0.2 * Math.min(1, v), glide: 150, wet: 0.15, pan });
    this.noise(t, 0.03, { freq: 700, q: 1, vol: 0.06 * Math.min(1, v), wet: 0.05, pan });
  },
  squeak(x = 800) { // balloon rub
    if (!this.ready) return;
    const t = this.t, pan = this.panX(x);
    const o = this.tone(rand(520, 700), t, 0.18, { type: 'triangle', vol: 0.05, glide: rand(800, 1000), wet: 0.2, pan });
    this.noise(t, 0.12, { freq: 1500, q: 4, vol: 0.03, wet: 0.1, pan });
  },
  bell(strength = 1) { // big brass jingle bell
    if (!this.ready) return;
    const t = this.t;
    const partials = [[1, 1], [2.76, 0.5], [5.4, 0.25], [8.93, 0.12]];
    for (const [m, a] of partials) this.tone(740 * m, t, 2.6 / Math.sqrt(m), { vol: 0.16 * a * strength, wet: 0.5 });
    for (let i = 0; i < 14; i++) {
      const ti = t + i * 0.055 + Math.random() * 0.02, s = Math.pow(0.86, i) * strength;
      this.tone(rand(3600, 4200), ti, 0.09, { vol: 0.05 * s, wet: 0.4 });
      this.tone(rand(5400, 6100), ti, 0.06, { vol: 0.03 * s, wet: 0.4 });
      this.noise(ti, 0.03, { freq: 7000, q: 2, vol: 0.03 * s, wet: 0.3 });
    }
  },
  tinkle() { // little bell touch
    if (!this.ready) return;
    const t = this.t;
    for (let i = 0; i < 4; i++) this.tone(rand(3600, 4300), t + i * 0.06, 0.12, { vol: 0.03 * Math.pow(0.7, i), wet: 0.4 });
  },
  whistle(x = 800, long = 1) { // toy train "po-po-"
    if (!this.ready) return;
    const t = this.t, pan = this.panX(x);
    const notes = long > 1 ? [[0, 0.16], [0.22, 0.5]] : [[0, 0.28]];
    for (const [d, len] of notes) {
      for (const f of [740, 932, 1108]) this.tone(f, t + d, len, { type: 'triangle', vol: 0.045, attack: 0.03, wet: 0.3, pan });
      this.noise(t + d, len, { freq: 1000, q: 3, vol: 0.04, attack: 0.03, wet: 0.2, pan });
    }
  },
  chug(x = 800, v = 1) {
    if (!this.ready) return;
    this.noise(this.t, 0.07, { freq: 2400, q: 0.7, vol: 0.05 * v, wet: 0.05, pan: this.panX(x) });
  },
  clack(x = 800) { // rail clack
    if (!this.ready) return;
    this.noise(this.t, 0.02, { freq: 3000, q: 3, vol: 0.05, wet: 0.05, pan: this.panX(x) });
  },
  plush(x = 800) {
    if (!this.ready) return;
    this.noise(this.t, 0.1, { freq: 500, q: 0.6, vol: 0.12, wet: 0.05, pan: this.panX(x) });
  },
  swish() { // curtains
    if (!this.ready) return;
    this.noise(this.t, 0.9, { freq: 900, q: 0.5, vol: 0.06, sweep: 2600, attack: 0.15, wet: 0.2 });
  },
  click() {
    if (!this.ready) return;
    this.noise(this.t, 0.015, { freq: 4000, q: 2, vol: 0.12, wet: 0.05 });
    this.tone(2200, this.t, 0.02, { vol: 0.04, wet: 0 });
  },
  chime() { // combination! two gentle rising notes
    if (!this.ready) return;
    const t = this.t;
    [[1047, 0], [1319, 0.11], [1568, 0.22], [2093, 0.33]].forEach(([f, d]) => {
      this.tone(f, t + d, 0.6, { vol: 0.06, wet: 0.5 });
      this.tone(f * 2, t + d, 0.25, { vol: 0.015, wet: 0.5 });
    });
  },
  sparkle() {
    if (!this.ready) return;
    const t = this.t;
    for (let i = 0; i < 6; i++) this.tone(rand(2000, 3400), t + i * 0.04, 0.2, { vol: 0.02, wet: 0.6 });
  },
  ooh() { // tiny crowd "wow": soft rising hum
    if (!this.ready) return;
    const t = this.t;
    for (const f of [330, 392, 494]) this.tone(f, t, 0.6, { type: 'triangle', vol: 0.02, attack: 0.15, glide: f * 1.25, wet: 0.4 });
  },
  applause(dur = 2.2, v = 1) {
    if (!this.ready) return;
    const t = this.t;
    const n = Math.floor(dur * 34);
    for (let i = 0; i < n; i++) {
      const ti = t + Math.random() * dur;
      const fade = 1 - (ti - t) / dur * 0.7;
      this.noise(ti, 0.025, { freq: rand(900, 2200), q: 1.2, vol: rand(0.03, 0.07) * v * fade, wet: 0.25, pan: rand(-0.6, 0.6) });
    }
  },
  clap(x = 800) {
    if (!this.ready) return;
    this.noise(this.t, 0.03, { freq: 1500, q: 1.3, vol: 0.08, wet: 0.2, pan: this.panX(x) });
  },
  bird() {
    if (!this.ready) return;
    const t = this.t;
    const n = randi(2, 4);
    for (let i = 0; i < n; i++) {
      const f = rand(2600, 3600);
      this.tone(f, t + i * 0.13, 0.08, { vol: 0.012, glide: f * rand(1.2, 1.5), wet: 0.3, pan: -0.7 });
    }
  },
  // music box: melody loop for the show
  musicBox(t0, bars = 8, beat = 0.34) {
    if (!this.ready) return 0;
    const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, D6: 1174.7, E6: 1318.5, G4: 392, C4: 261.63, F4: 349.23, A4: 440, E4: 329.63, D4: 293.66 };
    const mel = [
      ['C5', 'E5', 'G5'], ['A5', 'G5', 'E5'], ['F5', 'E5', 'D5'], ['E5', null, 'G4'],
      ['C5', 'E5', 'G5'], ['A5', 'C6', 'A5'], ['G5', 'E5', 'D5'], ['C5', null, null],
    ];
    const bass = ['C4', 'F4', 'D4', 'C4', 'C4', 'F4', 'G4', 'C4'];
    for (let b = 0; b < bars; b++) {
      const m = mel[b % 8];
      for (let i = 0; i < 3; i++) {
        if (!m[i]) continue;
        const f = N[m[i]], ti = t0 + (b * 3 + i) * beat;
        this.tone(f, ti, 1.1, { vol: 0.07, wet: 0.45 });
        this.tone(f * 2, ti, 0.4, { vol: 0.018, wet: 0.45 });
        this.tone(f * 4.07, ti, 0.12, { vol: 0.008, wet: 0.3 });
      }
      const bf = N[bass[b % 8]];
      this.tone(bf / 2 * 2, t0 + b * 3 * beat, 1.2, { vol: 0.035, wet: 0.4 });
      this.tone(bf * 1.5, t0 + (b * 3 + 1) * beat, 0.5, { vol: 0.014, wet: 0.4 });
      this.tone(bf * 2, t0 + (b * 3 + 2) * beat, 0.5, { vol: 0.014, wet: 0.4 });
    }
    return bars * 3 * beat;
  },
  fanfare() { // gentle finale chord
    if (!this.ready) return;
    const t = this.t;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, t + i * 0.07, 1.6, { vol: 0.05, wet: 0.5 });
      this.tone(f * 2, t + i * 0.07, 0.6, { vol: 0.012, wet: 0.5 });
    });
  },
};
