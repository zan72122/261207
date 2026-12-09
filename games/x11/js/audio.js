'use strict';
// All sounds are synthesized (no files, no voices with words).
(function () {
  const A = {};
  let ctx = null, master = null, revIn = null, noiseBuf = null, windGain = null, windTarget = 0.05;

  function init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.75;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    master.connect(comp); comp.connect(ctx.destination);

    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    // small reverb
    const conv = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 2.0);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const ch = ir.getChannelData(c);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.4);
    }
    conv.buffer = ir;
    const rg = ctx.createGain(); rg.gain.value = 0.32;
    conv.connect(rg); rg.connect(master);
    revIn = conv;

    startWind();
  }

  function startWind() {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 0.4;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 3;
    windGain = ctx.createGain(); windGain.gain.value = 0;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.11;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.025;
    lfo.connect(lfoG); lfoG.connect(windGain.gain);
    const wh = ctx.createGain(); wh.gain.value = 0.06;
    src.connect(lp); lp.connect(windGain);
    src.connect(bp); bp.connect(wh); wh.connect(windGain);
    windGain.connect(master);
    src.start(); lfo.start();
    windGain.gain.setTargetAtTime(windTarget, ctx.currentTime, 1.5);
  }

  A.unlock = function () {
    try {
      if (!ctx) init();
      if (ctx && ctx.state !== 'running') ctx.resume();
    } catch (e) { /* ignore */ }
  };
  const ok = () => ctx && ctx.state === 'running';

  function out(node, wet) {
    node.connect(master);
    if (wet) { const g = ctx.createGain(); g.gain.value = wet; node.connect(g); g.connect(revIn); }
  }
  function env(g, t, a, peak, dcy) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dcy);
  }
  function noise(t, dur, type, freq, q, peak, a, wet) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); env(g, t, a, peak, dur);
    s.connect(f); f.connect(g); out(g, wet);
    s.start(t, Math.random() * 1.5); s.stop(t + a + dur + 0.05);
    return f;
  }
  function tone(t, type, f0, f1, dur, peak, a, wet) {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain(); env(g, t, a || 0.005, peak, dur);
    o.connect(g); out(g, wet);
    o.start(t); o.stop(t + (a || 0.005) + dur + 0.05);
    return o;
  }

  // squishy bump + snow crunch
  A.push = function (power) {
    if (!ok()) return;
    power = power || 1;
    const t = ctx.currentTime;
    tone(t, 'sine', 150 + Math.random() * 30, 62, 0.2, 0.3 * power, 0.01);
    tone(t + 0.01, 'triangle', 260 + Math.random() * 40, 150, 0.09, 0.05 * power, 0.01);
    for (let i = 0; i < 10; i++) {
      const tt = t + 0.03 + i * 0.017 + Math.random() * 0.012;
      noise(tt, 0.025 + Math.random() * 0.04, 'bandpass', 1700 + Math.random() * 3400, 1.3, 0.16 * power, 0.002);
    }
    noise(t + 0.02, 0.2, 'lowpass', 520, 0.7, 0.2 * power, 0.012);
  };
  // cute little vocal-like chirp (no words), pitched per animal
  A.squeak = function (base) {
    if (!ok()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(base, t);
    o.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.07);
    o.frequency.exponentialRampToValueAtTime(base * 1.15, t + 0.17);
    const vib = ctx.createOscillator(); vib.frequency.value = 26;
    const vg = ctx.createGain(); vg.gain.value = base * 0.03;
    vib.connect(vg); vg.connect(o.frequency);
    const g = ctx.createGain(); env(g, t, 0.012, 0.11, 0.18);
    o.connect(g); out(g, 0.25);
    o.start(t); o.stop(t + 0.25); vib.start(t); vib.stop(t + 0.25);
  };
  // the sun breaks through: shimmering rising chime + warm swell
  A.chime = function () {
    if (!ok()) return;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98, 1975.53, 2349.32];
    notes.forEach((f, i) => {
      tone(t + i * 0.13, 'sine', f, 0, 1.8, 0.07, 0.01, 0.8);
      tone(t + i * 0.13, 'triangle', f * 2, 0, 0.6, 0.015, 0.01, 0.8);
    });
    // pad swell
    [261.63, 329.63, 392.0].forEach((f) => {
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.05, t + 1.4);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 4.5);
      o.connect(lp); lp.connect(g); out(g, 0.6);
      o.start(t); o.stop(t + 4.6);
    });
  };
  A.fanfare = function () {
    if (!ok()) return;
    const t = ctx.currentTime;
    const seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
    const dt = [0, 0.12, 0.24, 0.36, 0.56, 0.68, 0.8];
    seq.forEach((f, i) => {
      tone(t + dt[i], 'triangle', f, 0, i === seq.length - 1 ? 1.4 : 0.3, 0.09, 0.01, 0.5);
      tone(t + dt[i], 'sine', f * 2, 0, 0.25, 0.025, 0.01, 0.5);
    });
    [523.25, 659.25, 783.99, 1046.5].forEach((f) => tone(t + 0.8, 'sine', f, 0, 1.8, 0.04, 0.02, 0.7));
    for (let i = 0; i < 12; i++) tone(t + 0.9 + i * 0.07, 'sine', 2000 + Math.random() * 2500, 0, 0.25, 0.015, 0.005, 0.8);
  };
  A.plop = function () {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.22, 'lowpass', 700, 0.8, 0.28, 0.006);
    tone(t, 'sine', 120, 55, 0.16, 0.22, 0.005);
  };
  A.rustle = function () {
    if (!ok()) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 6; i++) noise(t + i * 0.05 + Math.random() * 0.03, 0.08, 'bandpass', 2500 + Math.random() * 2000, 0.9, 0.06, 0.01);
  };
  A.whoosh = function (dur) {
    if (!ok()) return;
    const t = ctx.currentTime;
    dur = dur || 1.2;
    const f = noise(t, dur, 'bandpass', 500, 1.2, 0.18, 0.15);
    f.frequency.setValueAtTime(500, t);
    f.frequency.exponentialRampToValueAtTime(2200, t + dur * 0.5);
    f.frequency.exponentialRampToValueAtTime(700, t + dur);
  };
  A.chirp = function (vol) {
    if (!ok()) return;
    const t = ctx.currentTime;
    vol = vol || 0.05;
    const n = 1 + (Math.random() * 3 | 0);
    for (let i = 0; i < n; i++) {
      const b = 3300 + Math.random() * 900;
      const o = ctx.createOscillator(); o.type = 'sine';
      const tt = t + i * 0.13;
      o.frequency.setValueAtTime(b, tt);
      o.frequency.exponentialRampToValueAtTime(b * 1.35, tt + 0.03);
      o.frequency.exponentialRampToValueAtTime(b * 0.9, tt + 0.07);
      const g = ctx.createGain(); env(g, tt, 0.004, vol, 0.07);
      o.connect(g); out(g, 0.3);
      o.start(tt); o.stop(tt + 0.1);
    }
  };
  A.flutter = function () {
    if (!ok()) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 7; i++) noise(t + i * 0.045, 0.035, 'bandpass', 1300, 1.5, 0.07, 0.004);
  };
  A.shake = function () {
    if (!ok()) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 9; i++) noise(t + i * 0.06, 0.05, 'bandpass', 1800 + (i % 2) * 900, 1, 0.08, 0.005);
  };
  A.sparkle = function () {
    if (!ok()) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 5; i++) tone(t + i * 0.06, 'sine', 2400 + Math.random() * 2400, 0, 0.3, 0.02, 0.004, 0.9);
  };
  A.setWind = function (v) {
    windTarget = v;
    if (ctx && windGain) windGain.gain.setTargetAtTime(v, ctx.currentTime, 1.2);
  };
  window.A = A;
})();
