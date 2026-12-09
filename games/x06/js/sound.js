'use strict';
/* ---------- 音（すべてその場で合成） ---------- */
const Snd = {
  ctx: null, out: null, wet: null, noise: null, ok: false,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      const ctx = this.ctx = new AC();
      this.out = ctx.createGain(); this.out.gain.value = 0.9;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      this.out.connect(comp); comp.connect(ctx.destination);
      // 部屋の響き
      const len = Math.floor(ctx.sampleRate * 2.2);
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      const conv = ctx.createConvolver(); conv.buffer = ir;
      this.wet = ctx.createGain(); this.wet.gain.value = 0.32;
      this.wet.connect(conv); conv.connect(this.out);
      const nl = ctx.sampleRate * 2;
      this.noise = ctx.createBuffer(1, nl, ctx.sampleRate);
      const nd = this.noise.getChannelData(0);
      for (let i = 0; i < nl; i++) nd[i] = Math.random() * 2 - 1;
      this.ok = true;
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { this.ok = false; }
  },
  env(g, t, a, peak, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  },
  noiseSrc(t, dur) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise; s.loop = true;
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
    return s;
  },
  // 箱を叩く「ポン」
  pon(k) {
    if (!this.ok) return;
    k = k || 1;
    const c = this.ctx, t = c.currentTime + 0.005;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(170, t);
    o.frequency.exponentialRampToValueAtTime(58, t + 0.22);
    this.env(g, t, 0.006, 0.75 * k, 0.32);
    o.connect(g); g.connect(this.out); g.connect(this.wet);
    o.start(t); o.stop(t + 0.45);
    // 段ボールのこもった響き
    const n = this.noiseSrc(t, 0.2), bp = c.createBiquadFilter(), g2 = c.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 320; bp.Q.value = 1.4;
    this.env(g2, t, 0.003, 0.5 * k, 0.13);
    n.connect(bp); bp.connect(g2); g2.connect(this.out);
  },
  // 風の輪が飛んでいく「ふわーっ」
  whoosh(delay, k) {
    if (!this.ok) return;
    k = k || 1;
    const c = this.ctx, t = c.currentTime + (delay || 0);
    const n = this.noiseSrc(t, 1.2), bp = c.createBiquadFilter(), g = c.createGain();
    bp.type = 'bandpass'; bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(380, t);
    bp.frequency.exponentialRampToValueAtTime(1100, t + 0.35);
    bp.frequency.exponentialRampToValueAtTime(500, t + 1.1);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16 * k, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
    n.connect(bp); bp.connect(g); g.connect(this.out); g.connect(this.wet);
  },
  bell(f, when, vol, dec) {
    if (!this.ok) return;
    const c = this.ctx, t = c.currentTime + (when || 0);
    vol = vol || 0.12; dec = dec || 1.6;
    const parts = [[1, 1], [2.76, 0.32], [5.4, 0.12], [2, 0.18]];
    for (const [m, a] of parts) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f * m;
      this.env(g, t, 0.004, vol * a, dec / (m > 2 ? 2.2 : 1));
      o.connect(g); g.connect(this.out); g.connect(this.wet);
      o.start(t); o.stop(t + dec + 0.1);
    }
  },
  scale: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5, 1568.0, 1760.0],
  // 色が戻るたびに一段ずつ上がるチャイム
  step(i) {
    const s = this.scale;
    const f = s[Math.min(i, s.length - 1)];
    this.bell(f, 0.0, 0.11, 1.5);
    this.bell(f * 1.5, 0.09, 0.05, 1.2);
  },
  // 花が開く
  bloom() {
    if (!this.ok) return;
    const c = this.ctx, t = c.currentTime;
    const n = this.noiseSrc(t, 2.4), bp = c.createBiquadFilter(), g = c.createGain();
    bp.type = 'bandpass'; bp.Q.value = 0.7;
    bp.frequency.setValueAtTime(250, t);
    bp.frequency.exponentialRampToValueAtTime(2400, t + 0.7);
    bp.frequency.exponentialRampToValueAtTime(600, t + 2.3);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32, t + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    n.connect(bp); bp.connect(g); g.connect(this.out); g.connect(this.wet);
    const arp = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0, 2093.0];
    arp.forEach((f, i) => this.bell(f, 0.25 + i * 0.11, 0.1, 2.4));
    // やわらかい和音
    [261.63, 329.63, 392.0, 523.25].forEach((f, i) => {
      for (const det of [-3, 3]) {
        const o = c.createOscillator(), gg = c.createGain();
        o.type = 'triangle'; o.frequency.value = f; o.detune.value = det;
        const tt = t + 0.3;
        gg.gain.setValueAtTime(0.0001, tt);
        gg.gain.exponentialRampToValueAtTime(0.035, tt + 0.8);
        gg.gain.exponentialRampToValueAtTime(0.0001, tt + 4.2 + i * 0.2);
        o.connect(gg); gg.connect(this.out); gg.connect(this.wet);
        o.start(tt); o.stop(tt + 4.6 + i * 0.2);
      }
    });
  },
  // 花が開いたあと、ときどき鳴るオルゴール
  musicBox() {
    const s = [1046.5, 1174.66, 1318.5, 1568.0, 1760.0, 2093.0];
    this.bell(s[(Math.random() * s.length) | 0], 0, 0.035, 2.0);
  },
  // 蝶にさわったとき
  flutter() {
    if (!this.ok) return;
    const c = this.ctx, t = c.currentTime;
    for (let i = 0; i < 4; i++) {
      const n = this.noiseSrc(t + i * 0.05, 0.05), hp = c.createBiquadFilter(), g = c.createGain();
      hp.type = 'bandpass'; hp.frequency.value = 2600; hp.Q.value = 1.2;
      this.env(g, t + i * 0.05, 0.004, 0.05, 0.04);
      n.connect(hp); hp.connect(g); g.connect(this.out);
    }
  }
};
