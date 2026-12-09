/* 押し合い磁石カー — 音（Web Audio で合成。最初のタッチで鳴りはじめる） */
(function (root) {
  'use strict';
  // ペンタトニック（ド・レ・ミ・ソ・ラ）
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];

  class Audio {
    constructor() { this.ctx = null; this.ok = false; this.last = {}; }
    unlock() {
      if (this.ctx) { if (this.ctx.state !== 'running' && !this.paused) this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const c = this.ctx = new AC();
      // iOS 向け：無音を一度鳴らして解錠
      try { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (e) { /* ignore */ }
      if (c.state !== 'running') c.resume();
      this.master = c.createGain(); this.master.gain.value = 0.85;
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
      this.master.connect(comp); comp.connect(c.destination);
      // 残響（短い部屋の響き）
      this.verb = c.createConvolver();
      this.verb.buffer = this._impulse(1.1, 2.6);
      this.verbGain = c.createGain(); this.verbGain.gain.value = 0.22;
      this.verb.connect(this.verbGain); this.verbGain.connect(this.master);
      // ノイズ
      const n = c.sampleRate * 2;
      this.noise = c.createBuffer(1, n, c.sampleRate);
      const d = this.noise.getChannelData(0);
      let b = 0;
      for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b = (b + 0.02 * w) / 1.02; d[i] = w * 0.6 + b * 3; }
      // 転がる音（ずっと鳴っていて、音量だけ変える）
      const src = c.createBufferSource(); src.buffer = this.noise; src.loop = true;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 0.6;
      const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 70;
      this.rollGain = c.createGain(); this.rollGain.gain.value = 0;
      src.connect(lp); lp.connect(hp); hp.connect(this.rollGain); this.rollGain.connect(this.master);
      src.start();
      this.ok = true;
      this._birds();
    }
    _impulse(sec, decay) {
      const c = this.ctx, n = Math.floor(c.sampleRate * sec);
      const buf = c.createBuffer(2, n, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay);
      }
      return buf;
    }
    _limit(key, gap) {
      const t = performance.now();
      if (this.last[key] && t - this.last[key] < gap) return false;
      this.last[key] = t; return true;
    }
    _env(g, t, a, peak, dec) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
    }
    _out(node, wet) {
      node.connect(this.master);
      if (wet) { const s = this.ctx.createGain(); s.gain.value = wet; node.connect(s); s.connect(this.verb); }
    }

    // 磁石がおしあう「ぽよん」。連鎖の段数で音が上がる
    magnet(depth, strength, big) {
      if (!this.ok || !this._limit('mag', 45)) return;
      const c = this.ctx, t = c.currentTime + 0.005;
      const idx = Math.min(SCALE.length - 1, Math.max(0, depth));
      let f = SCALE[idx] * (big ? 0.5 : 1);
      const v = Math.min(1, 0.25 + strength * 0.75);
      const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain();
      o.type = 'sine'; o2.type = 'triangle';
      o.frequency.setValueAtTime(f * 1.5, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.07);
      o.frequency.setValueAtTime(f, t + 0.07);
      o.frequency.exponentialRampToValueAtTime(f * 0.985, t + 0.4);
      o2.frequency.setValueAtTime(f * 2, t);
      // やわらかいゆれ（びよん）
      const lfo = c.createOscillator(), lg = c.createGain();
      lfo.frequency.value = 13; lg.gain.value = f * 0.02;
      lfo.connect(lg); lg.connect(o.frequency);
      this._env(g, t, 0.008, 0.22 * v, 0.42);
      this._env(g2, t, 0.004, 0.04 * v, 0.12);
      o.connect(g); o2.connect(g2);
      this._out(g, 0.5); this._out(g2, 0.3);
      o.start(t); o2.start(t); lfo.start(t);
      o.stop(t + 0.5); o2.stop(t + 0.2); lfo.stop(t + 0.5);
    }
    // 金属のミニカーが当たる「カチッ」
    click(strength) {
      if (!this.ok || !this._limit('click', 40)) return;
      const c = this.ctx, t = c.currentTime + 0.003;
      const v = Math.min(1, 0.2 + strength);
      for (const f of [2650, 3900, 5300]) {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = f * (0.95 + Math.random() * 0.1);
        this._env(g, t, 0.001, 0.06 * v, 0.07);
        o.connect(g); this._out(g, 0.3); o.start(t); o.stop(t + 0.1);
      }
      this._noiseHit(t, 4200, 2.5, 0.12 * v, 0.03);
    }
    // 木の壁・箱に当たる「コトン」
    knock(strength, low) {
      if (!this.ok || !this._limit('knock', 50)) return;
      const c = this.ctx, t = c.currentTime + 0.003;
      const v = Math.min(1, 0.2 + strength);
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      const f = low ? 120 : 210;
      o.frequency.setValueAtTime(f * 1.4, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
      this._env(g, t, 0.002, 0.28 * v, 0.12);
      o.connect(g); this._out(g, 0.25); o.start(t); o.stop(t + 0.18);
      this._noiseHit(t, low ? 700 : 1300, 1.2, 0.18 * v, 0.05);
    }
    soft(strength) { // クッション
      if (!this.ok || !this._limit('soft', 80)) return;
      const t = this.ctx.currentTime + 0.003;
      this._noiseHit(t, 380, 0.7, 0.14 * Math.min(1, 0.3 + strength), 0.09);
    }
    _noiseHit(t, freq, q, peak, dec) {
      const c = this.ctx;
      const s = c.createBufferSource(); s.buffer = this.noise;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = q;
      const g = c.createGain();
      this._env(g, t, 0.001, peak, dec);
      s.connect(bp); bp.connect(g); this._out(g, 0.2);
      s.start(t, Math.random() * 1.5); s.stop(t + dec + 0.05);
    }
    // 床をトン
    tap() {
      if (!this.ok || !this._limit('tap', 60)) return;
      const c = this.ctx, t = c.currentTime + 0.003;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.08);
      this._env(g, t, 0.002, 0.3, 0.14);
      o.connect(g); this._out(g, 0.3); o.start(t); o.stop(t + 0.2);
      this._noiseHit(t, 900, 1, 0.12, 0.05);
    }
    // ぴょん（輪の中の車をつついたとき）
    hop() {
      if (!this.ok || !this._limit('hop', 60)) return;
      const c = this.ctx, t = c.currentTime + 0.003;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1200, t + 0.12);
      this._env(g, t, 0.005, 0.16, 0.18);
      o.connect(g); this._out(g, 0.4); o.start(t); o.stop(t + 0.25);
    }
    // 着地
    land(strength) {
      this.click(strength * 0.7);
      this.knock(strength * 0.4, true);
    }
    // つかむ
    grab() {
      if (!this.ok || !this._limit('grab', 60)) return;
      const t = this.ctx.currentTime + 0.003;
      this._noiseHit(t, 2400, 3, 0.05, 0.03);
    }
    // 箱がゆれる・中でカタカタ
    rattle(n, gap, strength) {
      if (!this.ok) return;
      const c = this.ctx;
      for (let i = 0; i < n; i++) {
        const t = c.currentTime + 0.01 + i * gap * (0.7 + Math.random() * 0.6);
        for (const f of [2300 + Math.random() * 900, 3600 + Math.random() * 1200]) {
          const o = c.createOscillator(), g = c.createGain();
          o.type = 'sine'; o.frequency.value = f;
          this._env(g, t, 0.001, 0.035 * strength * (0.6 + Math.random() * 0.4), 0.05);
          o.connect(g); this._out(g, 0.3); o.start(t); o.stop(t + 0.08);
        }
        if (i % 3 === 0) this._noiseHit(t, 600 + Math.random() * 300, 1, 0.06 * strength, 0.05);
      }
    }
    // おもちゃ箱が倒れる「ドスン・ガラガラ」
    crash() {
      if (!this.ok) return;
      const c = this.ctx, t = c.currentTime + 0.005;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.25);
      this._env(g, t, 0.004, 0.7, 0.45);
      o.connect(g); this._out(g, 0.5); o.start(t); o.stop(t + 0.6);
      this._noiseHit(t, 500, 0.6, 0.5, 0.25);
      this._noiseHit(t + 0.02, 1500, 0.8, 0.25, 0.18);
      setTimeout(() => this.rattle(22, 0.045, 1), 60);
    }
    // 新しい車が出てくる
    arrive() {
      if (!this.ok) return;
      this.rattle(5, 0.07, 0.7);
      this.chime([6, 8], 0.12, 0.09, 0.3);
    }
    // ぜんまいを巻く「ジジジ」と走る音
    windup(dur) {
      if (!this.ok) return;
      const c = this.ctx;
      const n = Math.floor(dur * 26);
      for (let i = 0; i < n; i++) {
        const t = c.currentTime + 0.01 + i / 26;
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'square'; o.frequency.value = 1800 + i * 25;
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3000; bp.Q.value = 2;
        this._env(g, t, 0.001, 0.025, 0.02);
        o.connect(bp); bp.connect(g); this._out(g, 0.1); o.start(t); o.stop(t + 0.04);
      }
    }
    whirr(dur) {
      if (!this.ok) return;
      const c = this.ctx, t = c.currentTime + 0.01;
      const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(95, t); o.frequency.linearRampToValueAtTime(60, t + dur);
      lp.type = 'lowpass'; lp.frequency.value = 600;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.1);
      g.gain.setValueAtTime(0.05, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(lp); lp.connect(g); this._out(g, 0.1); o.start(t); o.stop(t + dur + 0.05);
    }
    // オルゴールの音
    box(freq, t, vol) {
      const c = this.ctx;
      const parts = [[1, 1, 1.6], [2, 0.35, 0.7], [3.01, 0.12, 0.35], [4.2, 0.05, 0.2]];
      for (const [m, a, d] of parts) {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = freq * m;
        this._env(g, t, 0.003, vol * a, d);
        o.connect(g); this._out(g, 0.6); o.start(t); o.stop(t + d + 0.05);
      }
    }
    chime(steps, gap, vol, base) {
      if (!this.ok) return;
      const t0 = this.ctx.currentTime + 0.01;
      steps.forEach((s, i) => this.box(SCALE[Math.min(SCALE.length - 1, s)] * (base ? 1 : 1), t0 + i * gap, vol));
    }
    // 輪ができるとき：上がっていくアルペジオ
    sparkle(n) {
      if (!this.ok) return;
      const steps = [];
      for (let i = 0; i < n; i++) steps.push(i % SCALE.length);
      this.chime(steps, 0.085, 0.11);
    }
    // 輪がまわっている間のオルゴール（オリジナルの短い旋律）
    melodyStep(i, vol) {
      if (!this.ok) return;
      const M = [4, 2, 4, 7, 5, 4, 2, 0, 2, 4, 5, 7, 9, 7, 5, 4, 2, 4, 2, 0, 1, 2, 4, 2];
      const t = this.ctx.currentTime + 0.01;
      const s = M[i % M.length];
      this.box(SCALE[s] * 0.5, t, 0.13 * vol);
      if (i % 4 === 0) this.box(SCALE[[0, 3, 1, 4][(i >> 2) % 4]] * 0.25, t, 0.08 * vol);
    }
    whoosh(up) {
      if (!this.ok) return;
      const c = this.ctx, t = c.currentTime + 0.01;
      const s = c.createBufferSource(); s.buffer = this.noise;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(up ? 300 : 1800, t); bp.frequency.exponentialRampToValueAtTime(up ? 2200 : 250, t + 1.2);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
      s.connect(bp); bp.connect(g); this._out(g, 0.5); s.start(t); s.stop(t + 1.4);
    }
    // 輪がほどけるときの和音
    burst() {
      if (!this.ok) return;
      this.whoosh(false);
      const t = this.ctx.currentTime + 0.02;
      for (const s of [0, 2, 4, 7]) this.box(SCALE[s], t + s * 0.01, 0.12);
    }
    pause(p) {
      this.paused = p;
      if (!this.ctx) return;
      if (p) this.ctx.suspend(); else this.ctx.resume();
    }
    roll(level) {
      if (!this.ok) return;
      this.rollGain.gain.setTargetAtTime(Math.min(0.1, level * 0.1), this.ctx.currentTime, 0.08);
    }
    // 窓の外の小鳥（ときどき、とても小さく）
    _birds() {
      const c = this.ctx;
      const sing = () => {
        if (c.state === 'running') {
          const t0 = c.currentTime + 0.05;
          const n = 2 + Math.floor(Math.random() * 4);
          const base = 2600 + Math.random() * 1400;
          for (let i = 0; i < n; i++) {
            const t = t0 + i * (0.11 + Math.random() * 0.05);
            const o = c.createOscillator(), g = c.createGain();
            o.type = 'sine';
            o.frequency.setValueAtTime(base * 0.8, t);
            o.frequency.exponentialRampToValueAtTime(base * (1.1 + Math.random() * 0.3), t + 0.05);
            o.frequency.exponentialRampToValueAtTime(base * 0.9, t + 0.09);
            this._env(g, t, 0.01, 0.018, 0.08);
            o.connect(g); this._out(g, 0.6); o.start(t); o.stop(t + 0.12);
          }
        }
        setTimeout(sing, 7000 + Math.random() * 14000);
      };
      setTimeout(sing, 4000);
    }
  }
  root.X07Audio = Audio;
})(window);
