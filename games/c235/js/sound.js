// Synthesised sounds: everything is made with Web Audio, no files.
(function () {
  'use strict';
  const S = { ctx: null, master: null, muted: false, pourGain: null, humGain: null };
  let noiseBuf = null;

  S.init = function () {
    if (S.ctx) { if (S.ctx.state === 'suspended') S.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    S.ctx = ctx;
    S.master = ctx.createGain();
    S.master.gain.value = S.muted ? 0 : 0.8;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    S.master.connect(comp); comp.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // pouring: a looping filtered noise whose gain follows the stream
    const pn = ctx.createBufferSource(); pn.buffer = noiseBuf; pn.loop = true;
    const pf = ctx.createBiquadFilter(); pf.type = 'bandpass'; pf.frequency.value = 520; pf.Q.value = 0.9;
    const pf2 = ctx.createBiquadFilter(); pf2.type = 'lowpass'; pf2.frequency.value = 1400;
    S.pourGain = ctx.createGain(); S.pourGain.gain.value = 0;
    pn.connect(pf); pf.connect(pf2); pf2.connect(S.pourGain); S.pourGain.connect(S.master);
    S.pourFilter = pf;
    pn.start();
    // fridge hum
    const ho = ctx.createOscillator(); ho.type = 'sine'; ho.frequency.value = 58;
    const ho2 = ctx.createOscillator(); ho2.type = 'triangle'; ho2.frequency.value = 117;
    S.humGain = ctx.createGain(); S.humGain.gain.value = 0;
    ho.connect(S.humGain); ho2.connect(S.humGain); S.humGain.connect(S.master);
    ho.start(); ho2.start();
  };
  S.setMuted = function (m) {
    S.muted = m;
    if (S.master) S.master.gain.setTargetAtTime(m ? 0 : 0.8, S.ctx.currentTime, 0.05);
  };
  function now() { return S.ctx.currentTime; }
  function env(g, t, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }
  function noise(t, dur, type, freq, q, peak, dec, dest) {
    const src = S.ctx.createBufferSource(); src.buffer = noiseBuf;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = S.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = S.ctx.createGain();
    env(g, t, 0.002, peak, dec);
    src.connect(f); f.connect(g); g.connect(dest || S.master);
    src.start(t, Math.random() * 1.5, dur);
    return f;
  }
  function tone(t, freq, type, peak, dec, glide) {
    const o = S.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dec);
    const g = S.ctx.createGain(); env(g, t, 0.004, peak, dec);
    o.connect(g); g.connect(S.master);
    o.start(t); o.stop(t + dec + 0.05);
  }
  function ok() { return S.ctx && !S.muted; }

  S.pour = function (amount, thickness) {
    if (!S.ctx) return;
    S.pourGain.gain.setTargetAtTime(amount * 0.32, now(), 0.06);
    S.pourFilter.frequency.setTargetAtTime(380 + 420 / (0.6 + thickness), now(), 0.1);
  };
  S.hum = function (on) { if (S.ctx) S.humGain.gain.setTargetAtTime(on ? 0.05 : 0, now(), 0.3); };
  S.tick = function (pitch) { if (!ok()) return; tone(now(), 900 + (pitch || 0) * 600, 'sine', 0.05, 0.05); };
  S.pop = function () { if (!ok()) return; const t = now(); tone(t, 220, 'sine', 0.25, 0.18, 520); noise(t, 0.1, 'bandpass', 900, 2, 0.08, 0.08); };
  S.reject = function () { if (!ok()) return; const t = now(); tone(t, 300, 'triangle', 0.12, 0.12, 200); tone(t + 0.12, 240, 'triangle', 0.1, 0.16, 160); };
  S.sprinkle = function (n) {
    if (!ok()) return;
    const t = now();
    for (let i = 0; i < Math.min(n, 6); i++) noise(t + i * 0.018 + Math.random() * 0.01, 0.03, 'highpass', 5000 + Math.random() * 3000, 1, 0.05, 0.03);
  };
  S.place = function () { if (!ok()) return; const t = now(); tone(t, 1300 + Math.random() * 300, 'sine', 0.08, 0.09); noise(t, 0.04, 'bandpass', 3000, 3, 0.05, 0.04); };
  S.door = function (open) {
    if (!ok()) return;
    const t = now();
    noise(t, 0.2, 'lowpass', open ? 700 : 400, 1, 0.35, 0.18);
    tone(t, open ? 140 : 90, 'sine', 0.3, 0.2, open ? 180 : 60);
  };
  S.frost = function () { if (!ok()) return; tone(now(), 2400 + Math.random() * 1600, 'sine', 0.03, 0.25); };
  S.creak = function (f) {
    if (!ok()) return;
    noise(now(), 0.05, 'bandpass', 1800 + f * 2200, 6, 0.03 + f * 0.05, 0.04);
  };
  // thickness changes the snap: thin bars ring high and short, thick bars knock low and long
  S.hibi = function (thick) {
    if (!ok()) return;
    const t = now();
    noise(t, 0.06, 'bandpass', 4200 / (0.6 + thick * 0.5), 5, 0.22, 0.05);
    tone(t, 2200 / (0.7 + thick * 0.4), 'triangle', 0.05, 0.04);
  };
  S.snap = function (thick, pieces) {
    if (!ok()) return;
    const t = now();
    const base = 3600 / (0.55 + thick * 0.75);
    noise(t, 0.12, 'highpass', base * 0.6, 0.7, 0.9, 0.06 + thick * 0.05);
    noise(t, 0.2, 'bandpass', base * 0.35, 3, 0.55, 0.1 + thick * 0.08);
    tone(t, base * 0.22, 'sine', 0.22, 0.12 + thick * 0.1, base * 0.12);
    for (let i = 1; i < Math.min(pieces, 6); i++) noise(t + 0.03 * i + Math.random() * 0.02, 0.05, 'bandpass', base * (0.5 + Math.random() * 0.6), 4, 0.25, 0.05);
  };
  S.crumble = function (thick) {
    if (!ok()) return;
    const t = now();
    noise(t, 0.2, 'highpass', 1500, 0.7, 0.9, 0.12);
    for (let i = 0; i < 22; i++) noise(t + 0.02 + Math.random() * 0.45, 0.04, 'bandpass', 2500 + Math.random() * 4500, 4, 0.12 + Math.random() * 0.15, 0.03);
    noise(t + 0.08, 0.6, 'lowpass', 900, 0.6, 0.18, 0.5);
  };
  S.squish = function () {
    if (!ok()) return;
    const t = now();
    const f = noise(t, 0.5, 'lowpass', 600, 4, 0.5, 0.35);
    f.frequency.exponentialRampToValueAtTime(140, t + 0.4);
    tone(t, 160, 'sine', 0.25, 0.35, 70);
  };
  S.clink = function (i) {
    if (!ok()) return;
    const t = now() + (i || 0) * 0.002;
    const f = 1700 + Math.random() * 1400;
    tone(t, f, 'sine', 0.08, 0.35);
    tone(t, f * 2.71, 'sine', 0.03, 0.18);
  };
  S.tock = function () { if (!ok()) return; const t = now(); tone(t, 520, 'triangle', 0.2, 0.08); noise(t, 0.05, 'bandpass', 1200, 3, 0.1, 0.05); };
  S.chime = function (good) {
    if (!ok()) return;
    const t = now();
    const notes = good ? [784, 988, 1175, 1568] : [523, 466, 392];
    notes.forEach((f, i) => tone(t + i * 0.09, f, 'sine', 0.12, good ? 0.5 : 0.35));
  };
  S.fanfare = function () {
    if (!ok()) return;
    const t = now();
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { tone(t + i * 0.12, f, 'triangle', 0.12, 0.4); tone(t + i * 0.12, f * 2, 'sine', 0.04, 0.3); });
  };
  window.SND = S;
})();
