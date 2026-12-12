// Gentle synthesized sounds. The AudioContext is created on the first touch.
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];

export class Sound {
  constructor() { this.ctx = null; }

  unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      this.ctx = new AC();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 4;
      comp.attack.value = 0.005; comp.release.value = 0.25;
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.32;
      this.master.connect(comp);
      comp.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      // iOS: play a silent blip inside the gesture to open the audio route
      const b = this.ctx.createBufferSource();
      b.buffer = this.ctx.createBuffer(1, 1, 22050);
      b.connect(this.ctx.destination);
      b.start(0);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  get ready() { return !!this.ctx && this.ctx.state === 'running'; }
  now(delay = 0) { return this.ctx.currentTime + 0.01 + delay; }

  env(g, t, peak, attack, decay) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  osc(type, f0, f1, t, dur, peak, attack = 0.01, out = this.master) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6);
    this.env(g, t, peak, attack, dur);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + attack + dur + 0.05);
    return o;
  }

  noiseBurst(t, dur, peak, type, freq, q = 0.8, attack = 0.01, freq2 = 0) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (freq2) f.frequency.exponentialRampToValueAtTime(freq2, t + attack + dur);
    const g = this.ctx.createGain();
    this.env(g, t, peak, attack, dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t, Math.random() * 0.5); s.stop(t + attack + dur + 0.05);
  }

  bell(freq, vol = 0.14, delay = 0) {
    if (!this.ready) return;
    const t = this.now(delay);
    this.osc('sine', freq, 0, t, 1.4, vol, 0.004);
    this.osc('sine', freq * 2.01, 0, t, 0.7, vol * 0.25, 0.004);
    this.osc('sine', freq * 3.0, 0, t, 0.3, vol * 0.08, 0.004);
  }

  note(i, vol, delay) { this.bell(PENTA[Math.max(0, Math.min(PENTA.length - 1, i))], vol, delay); }

  // leaves rustling (tree shake)
  rustle(vol = 1) {
    if (!this.ready) return;
    const t = this.now();
    this.noiseBurst(t, 0.45, 0.09 * vol, 'bandpass', 3200, 0.6, 0.04);
    this.noiseBurst(t + 0.05, 0.35, 0.06 * vol, 'bandpass', 1400, 0.7, 0.03);
  }

  // mikan landing on grass
  thud(vol = 1) {
    if (!this.ready) return;
    const t = this.now();
    this.osc('sine', 190, 70, t, 0.16, 0.32 * vol, 0.004);
    this.noiseBurst(t, 0.06, 0.05 * vol, 'lowpass', 900, 0.7, 0.002);
  }

  pop(freq = 520, vol = 1) {
    if (!this.ready) return;
    const t = this.now();
    this.osc('sine', freq, freq * 1.7, t, 0.14, 0.2 * vol, 0.004);
  }

  // door: soft wooden creak, then a warm chord when the lights come on
  creak(open = true) {
    if (!this.ready) return;
    const t = this.now();
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 900; f.connect(this.master);
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(open ? 150 : 210, t);
    o.frequency.linearRampToValueAtTime(open ? 205 : 150, t + 0.55);
    const lfo = this.ctx.createOscillator(); lfo.frequency.value = 11;
    const lg = this.ctx.createGain(); lg.gain.value = 9;
    lfo.connect(lg); lg.connect(o.frequency);
    const g = this.ctx.createGain();
    this.env(g, t, 0.035, 0.08, 0.6);
    o.connect(g); g.connect(f);
    o.start(t); lfo.start(t); o.stop(t + 0.8); lfo.stop(t + 0.8);
    if (!open) this.knock(0.6);
  }
  knock(delay = 0) {
    if (!this.ready) return;
    const t = this.now(delay);
    this.osc('sine', 160, 110, t, 0.12, 0.22, 0.003);
    this.noiseBurst(t, 0.05, 0.06, 'bandpass', 700, 1.2, 0.002);
  }
  warm(delay = 0) {
    if (!this.ready) return;
    const t = this.now(delay);
    for (const [f, d] of [[392.0, 0], [523.25, 0.08], [659.25, 0.16], [783.99, 0.24]]) {
      this.osc('sine', f, 0, t + d, 2.2, 0.05, 0.25);
      this.osc('triangle', f / 2, 0, t + d, 1.6, 0.02, 0.3);
    }
  }

  // treasure chest: wooden clack
  clack(delay = 0) {
    if (!this.ready) return;
    const t = this.now(delay);
    this.noiseBurst(t, 0.07, 0.12, 'bandpass', 1800, 1.5, 0.002);
    this.osc('sine', 330, 240, t, 0.12, 0.16, 0.002);
  }

  // cloud glitter: a run of tiny bells
  shimmer(vol = 1) {
    if (!this.ready) return;
    for (let i = 0; i < 7; i++) this.note(5 + ((Math.random() * 6) | 0), 0.06 * vol, i * 0.13 + Math.random() * 0.05);
  }

  // flower growing: "pururun", higher as it grows
  bloom(level, vol = 1) {
    if (!this.ready) return;
    const t = this.now();
    const f = 330 * Math.pow(1.19, level);
    const o = this.osc('sine', f, f * 1.5, t, 0.35, 0.16 * vol, 0.01);
    const lfo = this.ctx.createOscillator(); lfo.frequency.value = 16;
    const lg = this.ctx.createGain(); lg.gain.value = f * 0.03;
    lfo.connect(lg); lg.connect(o.frequency);
    lfo.start(t); lfo.stop(t + 0.5);
  }

  whoosh(vol = 1) {
    if (!this.ready) return;
    const t = this.now();
    this.noiseBurst(t, 0.5, 0.05 * vol, 'bandpass', 500, 0.9, 0.12, 1800);
  }

  pof() {
    if (!this.ready) return;
    const t = this.now();
    this.noiseBurst(t, 0.12, 0.09, 'lowpass', 700, 0.7, 0.005);
    this.osc('sine', 240, 160, t, 0.08, 0.06, 0.004);
  }
}
