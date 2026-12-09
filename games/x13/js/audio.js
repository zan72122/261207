/* x13 ポンプでポン — 音（すべて Web Audio で合成。外部ファイルなし） */
(function () {
  'use strict';
  const X = (window.X13 = window.X13 || {});

  // ペンタトニック（ド レ ミ ソ ラ …）で、空気を入れるたびに音が上がる
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.3];

  const A = (X.audio = {
    ctx: null,
    master: null,
    noiseBuf: null,
    ambGain: null,
    started: false,

    init: function () {
      if (this.ctx) {
        this.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      let ctx;
      try {
        ctx = new AC();
      } catch (e) {
        return;
      }
      this.ctx = ctx;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 10;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.2;
      comp.connect(ctx.destination);
      this.master = ctx.createGain();
      this.master.gain.value = 0.85;
      this.master.connect(comp);

      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      this.resume();
      this.startAmbience();
    },

    resume: function () {
      if (this.ctx && this.ctx.state !== 'running') {
        try {
          this.ctx.resume();
        } catch (e) {}
      }
    },

    now: function () {
      return this.ctx ? this.ctx.currentTime : 0;
    },

    /* ノイズ音（水・空気） */
    noise: function (o) {
      const ctx = this.ctx;
      if (!ctx) return;
      const t0 = ctx.currentTime + (o.delay || 0);
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const filt = ctx.createBiquadFilter();
      filt.type = o.type || 'bandpass';
      filt.frequency.setValueAtTime(o.freq || 1000, t0);
      if (o.freq2) filt.frequency.exponentialRampToValueAtTime(o.freq2, t0 + (o.dur || 0.3));
      filt.Q.value = o.q || 1;
      const g = ctx.createGain();
      const att = o.attack || 0.01;
      const dur = o.dur || 0.3;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(o.gain || 0.3, t0 + att);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filt);
      filt.connect(g);
      g.connect(o.dest || this.master);
      src.start(t0, Math.random() * 1.5);
      src.stop(t0 + dur + 0.05);
    },

    /* 音程のある音 */
    tone: function (o) {
      const ctx = this.ctx;
      if (!ctx) return;
      const t0 = ctx.currentTime + (o.delay || 0);
      const osc = ctx.createOscillator();
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(o.freq, t0);
      if (o.glide) osc.frequency.exponentialRampToValueAtTime(o.glide, t0 + (o.glideT || o.dur || 0.2));
      const g = ctx.createGain();
      const att = o.attack || 0.005;
      const dur = o.dur || 0.3;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(o.gain || 0.2, t0 + att);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      if (o.filter) {
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = o.filter;
        g.connect(f);
        f.connect(o.dest || this.master);
      } else g.connect(o.dest || this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    },

    /* 鈴のような音（倍音つき） */
    bell: function (freq, delay, gain) {
      this.tone({ freq: freq, dur: 1.1, gain: gain || 0.12, delay: delay, attack: 0.004 });
      this.tone({ freq: freq * 2.01, dur: 0.6, gain: (gain || 0.12) * 0.35, delay: delay, attack: 0.003 });
      this.tone({ freq: freq * 3.02, dur: 0.3, gain: (gain || 0.12) * 0.15, delay: delay, attack: 0.002 });
    },

    /* 環境音：水がちゃぷちゃぷ揺れる音 */
    startAmbience: function () {
      const ctx = this.ctx;
      if (!ctx || this.ambGain) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;
      lp.Q.value = 0.6;
      const bp = ctx.createBiquadFilter();
      bp.type = 'peaking';
      bp.frequency.value = 260;
      bp.gain.value = 5;
      const g = ctx.createGain();
      g.gain.value = 0.035;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.23;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 0.02;
      lfo.connect(lfoG);
      lfoG.connect(g.gain);
      const lfo2 = ctx.createOscillator();
      lfo2.frequency.value = 0.61;
      const lfo2G = ctx.createGain();
      lfo2G.gain.value = 140;
      lfo2.connect(lfo2G);
      lfo2G.connect(lp.frequency);
      src.connect(lp);
      lp.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start();
      lfo.start();
      lfo2.start();
      this.ambGain = g;
      // ときどき遠くで水がはねる
      const self = this;
      (function blip() {
        if (!self.ctx) return;
        self.noise({ type: 'bandpass', freq: X.rand(700, 1400), freq2: X.rand(300, 500), q: 2.5, dur: X.rand(0.15, 0.35), gain: X.rand(0.012, 0.03), attack: 0.01 });
        setTimeout(blip, X.rand(1800, 5200));
      })();
    },

    /* --- ゲームの音 --- */
    pump: function (stage) {
      // シュッ（空気が押し出される）
      this.noise({ type: 'bandpass', freq: 2200, freq2: 900, q: 1.4, dur: 0.26, gain: 0.16, attack: 0.02 });
      this.noise({ type: 'highpass', freq: 4000, q: 0.7, dur: 0.12, gain: 0.04, attack: 0.005 });
      // キュッ（ピストン）
      this.tone({ freq: 180, glide: 120, dur: 0.12, gain: 0.05, type: 'triangle', filter: 900 });
    },
    pon: function (stage) {
      const f = SCALE[Math.max(0, Math.min(SCALE.length - 1, stage))];
      this.tone({ freq: f * 0.5, glide: f, glideT: 0.07, dur: 0.32, gain: 0.2, type: 'sine', delay: 0.16 });
      this.tone({ freq: f, dur: 0.22, gain: 0.05, type: 'triangle', delay: 0.18, filter: 3000 });
    },
    complete: function () {
      this.tone({ freq: 300, glide: 1400, glideT: 0.08, dur: 0.18, gain: 0.22, delay: 0.0 });
      const notes = [1046.5, 1318.51, 1567.98, 2093.0];
      for (let i = 0; i < notes.length; i++) this.bell(notes[i], 0.12 + i * 0.11, 0.1);
      this.bell(2637.0, 0.6, 0.06);
    },
    splash: function (size) {
      size = size || 1;
      this.noise({ type: 'lowpass', freq: 2600, freq2: 500, q: 0.8, dur: 0.55 * size + 0.1, gain: 0.22 * Math.min(1.4, size), attack: 0.008 });
      this.noise({ type: 'bandpass', freq: 1200, freq2: 3000, q: 2, dur: 0.25, gain: 0.08 * size, attack: 0.004, delay: 0.03 });
      this.tone({ freq: 260, glide: 90, dur: 0.25, gain: 0.12 * Math.min(1.3, size), type: 'sine' });
    },
    chapu: function () {
      this.tone({ freq: X.rand(520, 700), glide: X.rand(240, 320), dur: 0.12, gain: 0.07, type: 'sine' });
      this.noise({ type: 'bandpass', freq: 1500, freq2: 700, q: 1.8, dur: 0.16, gain: 0.05, attack: 0.004 });
    },
    boing: function () {
      this.tone({ freq: 330, glide: 880, glideT: 0.25, dur: 0.32, gain: 0.13, type: 'sine' });
      this.tone({ freq: 660, glide: 1500, glideT: 0.25, dur: 0.22, gain: 0.035, type: 'triangle', filter: 2500 });
    },
    happy: function (pitch) {
      const p = pitch || 1;
      this.tone({ freq: 784 * p, dur: 0.14, gain: 0.11, type: 'triangle', filter: 2600 });
      this.tone({ freq: 1046.5 * p, dur: 0.2, gain: 0.11, type: 'triangle', delay: 0.11, filter: 2600 });
    },
    flap: function () {
      for (let i = 0; i < 4; i++) this.noise({ type: 'bandpass', freq: 900, freq2: 500, q: 1.2, dur: 0.08, gain: 0.05, attack: 0.006, delay: i * 0.09 });
    },
    bump: function () {
      this.tone({ freq: 140, glide: 95, dur: 0.18, gain: 0.12, type: 'sine' });
      this.noise({ type: 'lowpass', freq: 600, q: 1, dur: 0.12, gain: 0.05 });
    },
    pop: function () {
      this.tone({ freq: 900, glide: 300, dur: 0.08, gain: 0.12, type: 'sine' });
      this.noise({ type: 'highpass', freq: 2500, q: 0.8, dur: 0.06, gain: 0.07, attack: 0.002 });
    },
    whoosh: function () {
      this.noise({ type: 'bandpass', freq: 500, freq2: 2400, q: 1.2, dur: 0.5, gain: 0.07, attack: 0.2 });
    }
  });
})();
