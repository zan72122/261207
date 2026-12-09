'use strict';
// All sounds are synthesized (water, wood, birds, ducks). Nothing plays until the first touch.
(function () {
  const X = window.X;
  const A = (X.Audio = { ok: false, paused: false });
  let ac = null,
    master = null,
    noiseBuf = null;
  let flowGain = null,
    flowFilter = null,
    trickleGain = null,
    windGain = null;
  let nextBird = 0;

  function makeNoise() {
    const len = ac.sampleRate * 2;
    const b = ac.createBuffer(1, len, ac.sampleRate);
    const d = b.getChannelData(0);
    // slightly pink noise
    let b0 = 0,
      b1 = 0,
      b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2;
    }
    return b;
  }
  function loopNoise() {
    const s = ac.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    s.loopStart = Math.random();
    s.start(0, Math.random() * 1.9);
    return s;
  }

  A.unlock = function () {
    if (A.ok) {
      if (ac && ac.state === 'suspended' && !A.paused) ac.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ac = new AC();
    } catch (e) {
      return;
    }
    A.ok = true;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    master = ac.createGain();
    master.gain.value = 0.85;
    master.connect(comp);
    comp.connect(ac.destination);
    noiseBuf = makeNoise();
    // flowing water (gully / pond inlet)
    {
      const s = loopNoise();
      flowFilter = ac.createBiquadFilter();
      flowFilter.type = 'lowpass';
      flowFilter.frequency.value = 900;
      const hp = ac.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 120;
      flowGain = ac.createGain();
      flowGain.gain.value = 0;
      s.connect(hp);
      hp.connect(flowFilter);
      flowFilter.connect(flowGain);
      flowGain.connect(master);
    }
    // hose trickle
    {
      const s = loopNoise();
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2600;
      bp.Q.value = 0.9;
      trickleGain = ac.createGain();
      trickleGain.gain.value = 0.035;
      s.connect(bp);
      bp.connect(trickleGain);
      trickleGain.connect(master);
    }
    // soft breeze
    {
      const s = loopNoise();
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 420;
      windGain = ac.createGain();
      windGain.gain.value = 0.05;
      s.connect(lp);
      lp.connect(windGain);
      windGain.connect(master);
    }
    if (ac.state === 'suspended') ac.resume();
    nextBird = ac.currentTime + 1.5;
  };

  A.setPaused = function (p) {
    A.paused = p;
    if (!ac) return;
    if (p) ac.suspend();
    else ac.resume();
  };

  function env(g, t, a, peak, d) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function noiseBurst(t, dur, type, f0, f1, q, peak, attack) {
    const s = ac.createBufferSource();
    s.buffer = noiseBuf;
    const f = ac.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    f.Q.value = q;
    const g = ac.createGain();
    env(g, t, attack || 0.005, peak, dur);
    s.connect(f);
    f.connect(g);
    g.connect(master);
    s.start(t, Math.random() * 1.5);
    s.stop(t + dur + 0.1);
  }
  function tone(t, type, f0, f1, dur, peak, attack, dest) {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ac.createGain();
    env(g, t, attack || 0.005, peak, dur);
    o.connect(g);
    g.connect(dest || master);
    o.start(t);
    o.stop(t + dur + 0.05);
    return o;
  }

  // water drop / pellet into water
  A.plop = function (v, pitch) {
    if (!A.ok) return;
    const t = ac.currentTime + 0.005;
    v = v === undefined ? 0.5 : v;
    pitch = pitch || 1;
    tone(t, 'sine', 900 * pitch, 260 * pitch, 0.09, 0.32 * v, 0.003);
    noiseBurst(t, 0.06, 'bandpass', 1800, 900, 1.2, 0.18 * v);
  };
  A.splash = function (v) {
    if (!A.ok) return;
    const t = ac.currentTime + 0.005;
    noiseBurst(t, 0.45, 'lowpass', 4200, 500, 0.7, 0.45 * v, 0.01);
    for (let i = 0; i < 4; i++) tone(t + Math.random() * 0.2, 'sine', 700 + Math.random() * 600, 220, 0.07, 0.12 * v);
  };
  // wooden board straining
  A.creak = function (s) {
    if (!A.ok) return;
    const t = ac.currentTime + 0.005;
    const o = ac.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(70 + Math.random() * 15, t);
    for (let i = 1; i < 8; i++) o.frequency.setValueAtTime(60 + Math.random() * 40, t + i * 0.035);
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 520 + Math.random() * 200;
    bp.Q.value = 6;
    const g = ac.createGain();
    env(g, t, 0.03, 0.22 * s, 0.32);
    o.connect(bp);
    bp.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + 0.42);
    tone(t, 'sine', 190, 120, 0.08, 0.2 * s);
  };
  // the board pops out
  A.pop = function () {
    if (!A.ok) return;
    const t = ac.currentTime + 0.005;
    tone(t, 'triangle', 320, 120, 0.12, 0.5);
    noiseBurst(t, 0.08, 'bandpass', 2500, 1200, 1, 0.4);
  };
  A.gush = function () {
    if (!A.ok) return;
    const t = ac.currentTime + 0.01;
    const s = ac.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(300, t);
    f.frequency.exponentialRampToValueAtTime(3200, t + 0.35);
    f.frequency.exponentialRampToValueAtTime(1200, t + 5);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9, t + 0.2);
    g.gain.exponentialRampToValueAtTime(0.35, t + 3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 7);
    s.connect(f);
    f.connect(g);
    g.connect(master);
    s.start(t);
    s.stop(t + 7.2);
    tone(t, 'sine', 85, 45, 0.6, 0.45, 0.02);
    for (let i = 0; i < 10; i++) tone(t + 0.1 + Math.random() * 1.6, 'sine', 500 + Math.random() * 700, 180, 0.08, 0.1);
  };
  A.thud = function (v) {
    if (!A.ok) return;
    const t = ac.currentTime + 0.005;
    v = v || 1;
    tone(t, 'sine', 120, 55, 0.22, 0.5 * v);
    noiseBurst(t, 0.12, 'lowpass', 600, 200, 0.7, 0.3 * v);
  };
  A.quack = function () {
    if (!A.ok) return;
    const t0 = ac.currentTime + 0.005;
    const n = 1 + ((Math.random() * 2) | 0);
    for (let i = 0; i < n; i++) {
      const t = t0 + i * 0.24;
      const o = ac.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(210, t);
      o.frequency.linearRampToValueAtTime(240, t + 0.04);
      o.frequency.exponentialRampToValueAtTime(150, t + 0.2);
      const f1 = ac.createBiquadFilter();
      f1.type = 'peaking';
      f1.frequency.value = 950;
      f1.Q.value = 3;
      f1.gain.value = 16;
      const f2 = ac.createBiquadFilter();
      f2.type = 'peaking';
      f2.frequency.value = 1750;
      f2.Q.value = 4;
      f2.gain.value = 12;
      const hp = ac.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 380;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3200;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.025);
      g.gain.setValueAtTime(0.16, t + 0.1);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.21);
      o.connect(hp);
      hp.connect(f1);
      f1.connect(f2);
      f2.connect(lp);
      lp.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + 0.25);
    }
  };
  A.peep = function () {
    if (!A.ok) return;
    const t = ac.currentTime + 0.005 + Math.random() * 0.05;
    const o = ac.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(3100, t);
    o.frequency.linearRampToValueAtTime(3900, t + 0.05);
    o.frequency.linearRampToValueAtTime(3300, t + 0.11);
    const g = ac.createGain();
    env(g, t, 0.01, 0.08, 0.11);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + 0.16);
  };
  A.flap = function () {
    if (!A.ok) return;
    const t = ac.currentTime + 0.005;
    for (let i = 0; i < 5; i++) noiseBurst(t + i * 0.085, 0.06, 'bandpass', 900, 500, 0.8, 0.22, 0.01);
  };
  A.chirp = function () {
    if (!A.ok) return;
    const t = ac.currentTime + 0.01;
    const kind = Math.random();
    const n = 2 + ((Math.random() * 4) | 0);
    for (let i = 0; i < n; i++) {
      const tt = t + i * (0.11 + Math.random() * 0.05);
      const f = 3200 + Math.random() * 1600;
      if (kind < 0.5) tone(tt, 'sine', f, f * 1.35, 0.06, 0.035);
      else tone(tt, 'sine', f * 1.2, f * 0.8, 0.08, 0.03);
    }
  };
  A.hop = function () {
    if (!A.ok) return;
    const t = ac.currentTime + 0.005;
    noiseBurst(t, 0.07, 'lowpass', 500, 200, 0.7, 0.12);
  };
  A.pant = function () {
    if (!A.ok) return;
    const t = ac.currentTime + 0.005;
    for (let i = 0; i < 4; i++) noiseBurst(t + i * 0.16, 0.1, 'bandpass', 1300, 900, 1.5, 0.07, 0.02);
  };

  // continuous layers, called every frame
  A.update = function (flow, dt) {
    if (!A.ok || !ac) return;
    const t = ac.currentTime;
    const f = Math.max(0, Math.min(1, flow));
    flowGain.gain.setTargetAtTime(0.02 + f * 0.55, t, 0.25);
    flowFilter.frequency.setTargetAtTime(500 + f * 1800, t, 0.3);
    if (t > nextBird) {
      A.chirp();
      nextBird = t + 4 + Math.random() * 9;
    }
  };
})();
