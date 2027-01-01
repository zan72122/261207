'use strict';
// All sounds are synthesised with Web Audio; nothing is downloaded.
function buildAudio() {
  const A = { ctx: null, on: true, master: null, noise: null };
  A.wake = () => {
    if (A.ctx) {
      if (A.ctx.state === 'suspended') A.ctx.resume();
      return;
    }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const ctx = (A.ctx = new C());
    A.master = ctx.createGain();
    A.master.gain.value = A.on ? 0.55 : 0;
    A.master.connect(ctx.destination);
    const len = ctx.sampleRate * 1.5;
    A.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = A.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    // motor hum: two detuned saws through a lowpass
    A.humG = ctx.createGain();
    A.humG.gain.value = 0;
    A.humF = ctx.createBiquadFilter();
    A.humF.type = 'lowpass';
    A.humF.frequency.value = 300;
    A.humO = [ctx.createOscillator(), ctx.createOscillator()];
    A.humO.forEach((o, i) => {
      o.type = 'sawtooth';
      o.frequency.value = 50 + i * 0.7;
      o.connect(A.humF);
      o.start();
    });
    // water swish
    A.swish = ctx.createBufferSource();
    A.swish.buffer = A.noise;
    A.swish.loop = true;
    A.swishF = ctx.createBiquadFilter();
    A.swishF.type = 'bandpass';
    A.swishF.frequency.value = 600;
    A.swishF.Q.value = 0.8;
    A.swishG = ctx.createGain();
    A.swishG.gain.value = 0;
    A.swish.connect(A.swishF).connect(A.swishG).connect(A.master);
    A.swish.start();
    A.humF.connect(A.humG).connect(A.master);
  };
  A.setOn = (v) => {
    A.on = v;
    if (A.master) A.master.gain.setTargetAtTime(v ? 0.55 : 0, A.ctx.currentTime, 0.05);
  };
  A.hum = (omega, shake, foam) => {
    if (!A.ctx) return;
    const t = A.ctx.currentTime;
    const on = omega > 0.3 ? 1 : 0;
    A.humO[0].frequency.setTargetAtTime(38 + omega * 4.5 + shake * 8, t, 0.1);
    A.humO[1].frequency.setTargetAtTime(38.7 + omega * 4.5, t, 0.1);
    A.humF.frequency.setTargetAtTime(180 + omega * 30 + shake * 200, t, 0.1);
    A.humG.gain.setTargetAtTime(on * (0.05 + Math.min(omega, 18) * 0.004 + shake * 0.03), t, 0.15);
    A.swishF.frequency.setTargetAtTime(500 + Math.sin(t * omega * 0.5) * 200 + foam * 400, t, 0.05);
    A.swishG.gain.setTargetAtTime(on * (0.05 + foam * 0.05), t, 0.2);
  };
  A.tone = (f, dur, type = 'sine', vol = 0.3, f2 = null, delay = 0) => {
    if (!A.ctx) return;
    const ctx = A.ctx,
      t = ctx.currentTime + delay;
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(A.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  };
  A.hiss = (dur, vol = 0.2, freq = 1200, q = 1, delay = 0, f2 = null) => {
    if (!A.ctx) return;
    const ctx = A.ctx,
      t = ctx.currentTime + delay;
    const s = ctx.createBufferSource();
    s.buffer = A.noise;
    const fl = ctx.createBiquadFilter();
    fl.type = 'bandpass';
    fl.frequency.setValueAtTime(freq, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    fl.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(A.master);
    s.start(t, Math.random());
    s.stop(t + dur + 0.05);
  };
  return A;
}

let lastBubble = 0;
function sfx(name, n = 0) {
  const A = AU;
  if (!A || !A.ctx) return;
  switch (name) {
    case 'tap':
      A.tone(660, 0.08, 'triangle', 0.12, 520);
      break;
    case 'plop':
      A.tone(420, 0.18, 'sine', 0.3, 160);
      A.hiss(0.15, 0.08, 900);
      break;
    case 'gulp':
      A.tone(300, 0.12, 'sine', 0.3, 520);
      A.tone(520, 0.2, 'sine', 0.25, 180, 0.1);
      A.tone(880, 0.07, 'square', 0.04, 880, 0.02);
      break;
    case 'whoosh':
      A.hiss(0.35, 0.1, 500, 0.7, 0, 2400);
      break;
    case 'tick':
      A.tone(2200, 0.025, 'square', 0.05);
      break;
    case 'click':
      A.tone(180, 0.08, 'square', 0.12, 90);
      A.tone(1200, 0.04, 'triangle', 0.08, 800, 0.05);
      break;
    case 'water':
      A.hiss(1.1, 0.12, 700, 0.6, 0, 400);
      break;
    case 'bubble': {
      const now = A.ctx.currentTime;
      if (now - lastBubble < 0.05) return;
      lastBubble = now;
      A.tone(500 + Math.random() * 700, 0.07, 'sine', 0.09, 1400 + Math.random() * 600);
      break;
    }
    case 'pop':
      A.tone(900, 0.06, 'sine', 0.25, 1800);
      A.hiss(0.08, 0.12, 3000, 2);
      break;
    case 'fizz':
      A.hiss(0.5, 0.1, 5000, 0.6, 0, 2000);
      break;
    case 'thump':
      A.tone(90, 0.18, 'sine', 0.5, 45);
      A.hiss(0.08, 0.15, 300, 1);
      break;
    case 'alarm':
      for (let i = 0; i < 3; i++) A.tone(880, 0.1, 'square', 0.06, 700, i * 0.16);
      break;
    case 'crash':
      A.tone(70, 0.6, 'sine', 0.7, 35);
      A.hiss(0.7, 0.35, 900, 0.5, 0, 200);
      A.hiss(0.9, 0.2, 2500, 0.8, 0.05, 700);
      break;
    case 'heave':
      A.tone(200, 0.4, 'triangle', 0.15, 420);
      A.tone(300, 0.3, 'triangle', 0.12, 600, 0.35);
      break;
    case 'ding':
      A.tone(1320, 0.5, 'sine', 0.18);
      A.tone(1760, 0.6, 'sine', 0.12, null, 0.12);
      break;
    case 'chime': {
      const sc = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349];
      A.tone(sc[n % sc.length], 0.35, 'triangle', 0.14);
      A.tone(sc[n % sc.length] * 2, 0.25, 'sine', 0.05, null, 0.03);
      break;
    }
    case 'fanfare':
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => A.tone(f, 0.35, 'triangle', 0.15, null, i * 0.13));
      break;
  }
}
