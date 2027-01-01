'use strict';
// Every sound is synthesised with Web Audio: no files are loaded.
const SND = (function () {
  let ctx = null, master = null, muted = false, noiseBuf = null, amb = null;
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const now = () => ctx.currentTime;
  function env(g, t0, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + dec);
  }
  function noise(t0, dur, type, freq, q, peak, dec, dest = master, rate = 1) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.playbackRate.value = rate;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); env(g, t0, 0.004, peak, dec);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t0, Math.random() * 1.5, dur);
    return f;
  }
  function tone(t0, type, f0, f1, peak, dec, dest = master) {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dec);
    const g = ctx.createGain(); env(g, t0, 0.005, peak, dec);
    o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dec + 0.05);
  }
  const api = {
    init,
    get muted() { return muted; },
    setMuted(m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.8, now(), 0.05); },
    whoosh(k = 1) { if (!ctx) return; const t = now(); const f = noise(t, 0.4, 'bandpass', 700, 1.2, 0.18 * k, 0.28); f.frequency.exponentialRampToValueAtTime(2400, t + 0.25); },
    egg() {
      if (!ctx) return; const t = now();
      noise(t, 0.06, 'highpass', 3000, 0.7, 0.35, 0.05);
      noise(t + 0.01, 0.35, 'lowpass', 700, 0.8, 0.5, 0.22);
      tone(t + 0.02, 'sine', 180, 70, 0.25, 0.12);
    },
    paint() {
      if (!ctx) return; const t = now();
      noise(t, 0.05, 'bandpass', 2200, 2, 0.4, 0.04);
      noise(t + 0.015, 0.5, 'lowpass', 1100, 0.6, 0.55, 0.32);
      tone(t, 'sine', 320, 90, 0.2, 0.09);
    },
    thud(k = 1) { if (!ctx) return; const t = now(); tone(t, 'sine', 140 * k, 50, 0.5, 0.18); noise(t, 0.1, 'lowpass', 500, 1, 0.3, 0.08); },
    clink(k = 1) { if (!ctx) return; const t = now(); tone(t, 'triangle', 2600 + Math.random() * 1400, 2400, 0.12 * k, 0.12); },
    squeak() { if (!ctx) return; const t = now(); tone(t, 'sine', 900, 1500, 0.15, 0.25); noise(t, 0.3, 'bandpass', 1600, 6, 0.12, 0.25); },
    crack() { if (!ctx) return; const t = now(); noise(t, 0.08, 'highpass', 2500, 1, 0.5, 0.06); tone(t, 'triangle', 1800, 900, 0.15, 0.1); },
    shatter(loud) {
      if (!ctx) return; const t = now(), k = Math.min(1, 0.35 + loud * 0.13);
      noise(t, 1.6, 'highpass', 1800, 0.5, 0.9 * k, 0.35 + loud * 0.12);
      noise(t, 1.2, 'bandpass', 4200, 0.8, 0.6 * k, 0.5 + loud * 0.1);
      tone(t, 'sine', 110 + 20 / loud, 40, 0.6 * k, 0.25 + loud * 0.05);
      const n = 10 + loud * 5;
      for (let i = 0; i < n; i++) {
        const ti = t + 0.03 + Math.pow(Math.random(), 1.6) * (0.6 + loud * 0.2);
        tone(ti, 'triangle', 2200 + Math.random() * 4200, 1800 + Math.random() * 2000, 0.05 + Math.random() * 0.08, 0.06 + Math.random() * 0.2);
      }
    },
    refuse() { if (!ctx) return; const t = now(); tone(t, 'square', 180, 170, 0.08, 0.12); tone(t + 0.14, 'square', 150, 140, 0.08, 0.14); },
    pick() { if (!ctx) return; const t = now(); tone(t, 'sine', 660, 990, 0.12, 0.08); },
    stick() { if (!ctx) return; const t = now(); tone(t, 'sine', 520, 780, 0.14, 0.1); tone(t + 0.07, 'sine', 780, 1040, 0.1, 0.12); },
    good() { if (!ctx) return; const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone(t + i * 0.09, 'triangle', f, f, 0.14, 0.3)); },
    bad() { if (!ctx) return; const t = now(); [392, 330, 262].forEach((f, i) => tone(t + i * 0.13, 'triangle', f, f * 0.97, 0.13, 0.32)); },
    ambience(kind) {
      if (!ctx) return;
      if (amb) { amb.g.gain.setTargetAtTime(0.0001, now(), 0.3); const o = amb; setTimeout(() => o.s.stop(), 1500); }
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const f = ctx.createBiquadFilter(); f.type = kind === 'room' ? 'bandpass' : 'lowpass';
      f.frequency.value = kind === 'room' ? 5200 : 420; f.Q.value = kind === 'room' ? 3 : 0.5;
      const g = ctx.createGain(); g.gain.value = 0.0001; g.gain.setTargetAtTime(kind === 'room' ? 0.018 : 0.05, now(), 0.6);
      s.connect(f); f.connect(g); g.connect(master); s.start();
      amb = { s, g };
    },
  };
  return api;
})();
