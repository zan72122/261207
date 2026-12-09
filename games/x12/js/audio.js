// 音（すべて合成。ファイルなし）
(function (G) {
  'use strict';
  const A = {
    ctx: null, master: null, ready: false, flow: 0, lastBubble: 0, noiseBuf: null,
    init() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { return; }
      const c = this.ctx;
      this.master = c.createGain();
      this.master.gain.value = 0.0;
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      this.master.connect(comp); comp.connect(c.destination);
      // ノイズ
      const len = c.sampleRate * 2;
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + w * 0.0990460; b1 = 0.96300 * b1 + w * 0.2965164; b2 = 0.57000 * b2 + w * 1.0526913;
        d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2;
      }
      this.noiseBuf = buf;
      // せせらぎ
      const n1 = c.createBufferSource(); n1.buffer = buf; n1.loop = true;
      this.bp = c.createBiquadFilter(); this.bp.type = 'bandpass'; this.bp.frequency.value = 1100; this.bp.Q.value = 0.6;
      this.wg = c.createGain(); this.wg.gain.value = 0;
      n1.connect(this.bp); this.bp.connect(this.wg); this.wg.connect(this.master);
      n1.start();
      // ホースのザー
      const n2 = c.createBufferSource(); n2.buffer = buf; n2.loop = true; n2.playbackRate.value = 0.7;
      this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 700;
      this.hg = c.createGain(); this.hg.gain.value = 0;
      n2.connect(this.lp); this.lp.connect(this.hg); this.hg.connect(this.master);
      n2.start();
      this.ready = true;
    },
    resume() {
      if (!this.ctx) this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(0.7, t, 0.4);
    },
    suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); },
    now() { return this.ctx ? this.ctx.currentTime : 0; },
    update(dt, flow, hose) {
      if (!this.ready) return;
      const t = this.ctx.currentTime;
      this.wg.gain.setTargetAtTime(0.05 + Math.min(0.20, flow * 0.25), t, 0.3);
      this.bp.frequency.setTargetAtTime(900 + Math.sin(t * 0.7) * 250 + Math.sin(t * 2.3) * 120, t, 0.2);
      this.hg.gain.setTargetAtTime(0.05 * hose, t, 0.3);
      // あわの音
      this.lastBubble -= dt;
      if (this.lastBubble <= 0) {
        this.lastBubble = 0.05 + Math.random() * (0.45 - Math.min(0.3, flow * 0.3));
        this.bubble(0.02 + Math.random() * 0.03 * (0.5 + flow));
      }
    },
    env(g, t, a, peak, dec) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
    },
    tone(type, f0, f1, dur, vol, when, dest) {
      if (!this.ready) return;
      const c = this.ctx, t = (when || c.currentTime);
      const o = c.createOscillator(), g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      this.env(g, t, 0.006, vol, dur);
      o.connect(g); g.connect(dest || this.master);
      o.start(t); o.stop(t + dur + 0.05);
    },
    noise(f, q, dur, vol, when, type) {
      if (!this.ready) return;
      const c = this.ctx, t = when || c.currentTime;
      const s = c.createBufferSource(); s.buffer = this.noiseBuf;
      s.playbackRate.value = 1;
      const fl = c.createBiquadFilter(); fl.type = type || 'bandpass'; fl.frequency.value = f; fl.Q.value = q;
      const g = c.createGain();
      this.env(g, t, 0.005, vol, dur);
      s.connect(fl); fl.connect(g); g.connect(this.master);
      s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
    },
    bubble(v) {
      const f = 500 + Math.random() * 900;
      this.tone('sine', f, f * (1.6 + Math.random() * 0.8), 0.05 + Math.random() * 0.04, v);
    },
    knock(v) { // 木のコトン
      v = v || 1;
      const t = this.now();
      this.tone('triangle', 520, 470, 0.09, 0.35 * v, t);
      this.tone('sine', 1180, 1100, 0.05, 0.16 * v, t);
      this.noise(2500, 1.2, 0.03, 0.2 * v, t);
    },
    splash(v) {
      v = v || 1;
      const t = this.now();
      this.noise(1400, 0.8, 0.28, 0.35 * v, t);
      this.noise(3500, 1.0, 0.18, 0.15 * v, t + 0.02);
      for (let i = 0; i < 4; i++) this.tone('sine', 600 + Math.random() * 700, 1400 + Math.random() * 600, 0.05, 0.06 * v, t + 0.03 + i * 0.04);
    },
    plip() {
      const t = this.now();
      this.tone('sine', 900 + Math.random() * 300, 1700 + Math.random() * 400, 0.07, 0.18, t);
      this.noise(2000, 1.5, 0.06, 0.06, t);
    },
    pop() { this.tone('sine', 320, 640, 0.08, 0.2); },
    tok() { this.tone('triangle', 820, 760, 0.05, 0.22); this.noise(3000, 2, 0.02, 0.08); },
    squeak() {
      if (!this.ready) return;
      const c = this.ctx, t = c.currentTime;
      const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(1050, t);
      o.frequency.linearRampToValueAtTime(1500, t + 0.08);
      o.frequency.linearRampToValueAtTime(1250, t + 0.22);
      const lfo = c.createOscillator(), lg = c.createGain();
      lfo.frequency.value = 28; lg.gain.value = 40;
      lfo.connect(lg); lg.connect(o.frequency);
      f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 2;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.setValueAtTime(0.25, t + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      o.connect(f); f.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + 0.3); lfo.start(t); lfo.stop(t + 0.3);
    },
    bell(f, when, vol) {
      this.tone('sine', f, f, 1.4, vol || 0.12, when);
      this.tone('sine', f * 2.76, f * 2.76, 0.5, (vol || 0.12) * 0.25, when);
      this.tone('sine', f * 5.4, f * 5.4, 0.2, (vol || 0.12) * 0.1, when);
    },
    chime(kind) {
      if (!this.ready) return;
      const t = this.now();
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
      const seq = kind === 'big' ? [0, 2, 3, 4, 5, 6, 7] : kind === 'final' ? [0, 2, 4, 3, 5, 4, 6, 7, 5, 7] : [2, 4, 5, 7];
      seq.forEach((n, i) => this.bell(scale[n], t + i * (kind === 'final' ? 0.16 : 0.11), kind === 'final' ? 0.11 : 0.1));
      if (kind === 'final') {
        [261.63, 329.63, 392, 523.25].forEach((f) => {
          const c = this.ctx, o = c.createOscillator(), g = c.createGain();
          o.type = 'sine'; o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 5);
          o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 5.1);
        });
      }
    },
    sparkle() {
      const t = this.now();
      for (let i = 0; i < 5; i++) this.tone('sine', 2000 + Math.random() * 2000, 0, 0.12, 0.03, t + i * 0.05);
    },
    clack() { this.tone('triangle', 400 + Math.random() * 80, 360, 0.04, 0.06); this.noise(1800, 2, 0.03, 0.05); },
    bird() {
      if (!this.ready) return;
      const t = this.now();
      const n = 2 + (Math.random() * 3 | 0);
      const base = 2800 + Math.random() * 1200;
      for (let i = 0; i < n; i++) this.tone('sine', base, base * 1.35, 0.07, 0.035, t + i * 0.13);
    },
    whoosh() { this.noise(800, 0.5, 0.9, 0.18, this.now(), 'lowpass'); }
  };
  G.Sound = A;
})(window);
