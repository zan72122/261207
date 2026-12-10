// p04 — 音（WebAudio で合成。最初のタップで初期化、音量はやさしく）
(function () {
  'use strict';
  const P4 = window.P4;
  const A = (P4.audio = { ctx: null, master: null, noise: null });

  A.unlock = function () {
    try {
      if (!A.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        A.ctx = new AC();
        const comp = A.ctx.createDynamicsCompressor();
        comp.threshold.value = -20;
        comp.knee.value = 14;
        comp.ratio.value = 4;
        comp.attack.value = 0.003;
        comp.release.value = 0.25;
        A.master = A.ctx.createGain();
        A.master.gain.value = 0.5;
        A.master.connect(comp);
        comp.connect(A.ctx.destination);
        const len = Math.floor(A.ctx.sampleRate * 1.5);
        const buf = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        A.noise = buf;
        // iOS のロック解除用の無音
        const sb = A.ctx.createBuffer(1, 1, 22050);
        const s = A.ctx.createBufferSource();
        s.buffer = sb;
        s.connect(A.ctx.destination);
        s.start(0);
      }
      if (A.ctx.state !== 'running') A.ctx.resume();
    } catch (e) { /* 音が出せない環境でも遊べる */ }
  };
  const ok = () => A.ctx && A.master;
  const now = () => A.ctx.currentTime;

  function envGain(t, a, peak, d) {
    const g = A.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    return g;
  }

  // 基本の音
  function tone({ f = 440, type = 'sine', at = 0, a = 0.006, d = 0.4, vol = 0.15, f2 = null, gT = 0.1, lp = null, out = null }) {
    if (!ok()) return;
    const t = now() + at;
    const o = A.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + gT);
    const g = envGain(t, a, vol, d);
    let node = o;
    if (lp) {
      const fl = A.ctx.createBiquadFilter();
      fl.type = 'lowpass';
      fl.frequency.value = lp;
      o.connect(fl);
      node = fl;
    }
    node.connect(g);
    g.connect(out || A.master);
    o.start(t);
    o.stop(t + a + d + 0.05);
    return o;
  }
  function noise({ at = 0, a = 0.005, d = 0.1, vol = 0.1, type = 'lowpass', f = 800, f2 = null, q = 0.8 }) {
    if (!ok()) return;
    const t = now() + at;
    const s = A.ctx.createBufferSource();
    s.buffer = A.noise;
    const fl = A.ctx.createBiquadFilter();
    fl.type = type;
    fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    fl.Q.value = q;
    const g = envGain(t, a, vol, d);
    s.connect(fl);
    fl.connect(g);
    g.connect(A.master);
    s.start(t, Math.random() * 0.5);
    s.stop(t + a + d + 0.05);
  }

  // 鉄琴のような音
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5, 1568.0, 1760.0, 2093.0];
  A.PENTA = PENTA;
  A.chime = function (f, at = 0, vol = 0.1) {
    tone({ f, at, a: 0.004, d: 0.9, vol });
    tone({ f: f * 2.76, at, a: 0.002, d: 0.25, vol: vol * 0.28 });
    tone({ f: f * 5.4, at, a: 0.002, d: 0.08, vol: vol * 0.08 });
  };
  A.arp = function (start = 0, n = 3, step = 0.08, vol = 0.09, at = 0) {
    for (let i = 0; i < n; i++) A.chime(PENTA[Math.min(PENTA.length - 1, start + i * 2)], at + i * step, vol);
  };

  // ぽん！（平面が立体になる音）
  A.pop = function (pitch = 0) {
    tone({ f: 200 + pitch * 30, f2: 640 + pitch * 60, gT: 0.1, a: 0.005, d: 0.18, vol: 0.2 });
    noise({ type: 'highpass', f: 2500, d: 0.03, vol: 0.04 });
    A.arp(3 + (pitch % 3), 3, 0.075, 0.08, 0.08);
  };
  A.whoosh = function (d = 0.6, up = true, vol = 0.06) {
    noise({ type: 'bandpass', f: up ? 300 : 1500, f2: up ? 1600 : 300, a: d * 0.45, d: d * 0.55, vol, q: 0.9 });
  };
  A.pat = function () {
    noise({ type: 'lowpass', f: 1100, d: 0.07, vol: 0.14 });
    tone({ f: 170, f2: 90, gT: 0.08, d: 0.09, vol: 0.08 });
  };
  A.thud = function (vol = 1) {
    tone({ f: 140, f2: 55, gT: 0.18, d: 0.22, vol: 0.26 * vol });
    noise({ type: 'lowpass', f: 450, d: 0.12, vol: 0.1 * vol });
  };
  A.paper = function () {
    noise({ type: 'bandpass', f: 3200, d: 0.06, vol: 0.05, q: 0.7 });
    noise({ type: 'bandpass', f: 2400, at: 0.07, d: 0.07, vol: 0.04, q: 0.7 });
  };
  A.boing = function (at = 0, vol = 0.12) {
    if (!ok()) return;
    const t = now() + at;
    const o = A.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(170, t);
    o.frequency.exponentialRampToValueAtTime(380, t + 0.09);
    o.frequency.exponentialRampToValueAtTime(300, t + 0.4);
    const lfo = A.ctx.createOscillator();
    lfo.frequency.value = 13;
    const lg = A.ctx.createGain();
    lg.gain.setValueAtTime(45, t);
    lg.gain.exponentialRampToValueAtTime(1, t + 0.45);
    lfo.connect(lg);
    lg.connect(o.frequency);
    const g = envGain(t, 0.006, vol, 0.45);
    o.connect(g);
    g.connect(A.master);
    o.start(t); lfo.start(t);
    o.stop(t + 0.5); lfo.stop(t + 0.5);
  };
  A.bird = function (vol = 0.035) {
    const n = 2 + ((Math.random() * 3) | 0);
    const base = 3000 + Math.random() * 900;
    for (let i = 0; i < n; i++) {
      tone({ f: base, f2: base * 1.35, gT: 0.05, at: i * 0.13, a: 0.004, d: 0.06, vol });
    }
  };
  A.quack = function (at = 0) {
    for (let i = 0; i < 2; i++) {
      tone({ f: 330, f2: 250, gT: 0.13, type: 'sawtooth', at: at + i * 0.2, a: 0.01, d: 0.13, vol: 0.05, lp: 1300 });
    }
  };
  A.peep = function (at = 0) {
    tone({ f: 2700, f2: 3500, gT: 0.06, at, a: 0.004, d: 0.07, vol: 0.05 });
    tone({ f: 2800, f2: 3600, gT: 0.06, at: at + 0.12, a: 0.004, d: 0.07, vol: 0.045 });
  };
  A.coo = function (at = 0) {
    tone({ f: 420, f2: 380, gT: 0.15, at, a: 0.03, d: 0.14, vol: 0.07, lp: 900 });
    tone({ f: 390, f2: 330, gT: 0.4, at: at + 0.2, a: 0.04, d: 0.4, vol: 0.07, lp: 900 });
  };
  A.flutter = function (dur = 0.8, vol = 0.05) {
    const n = Math.floor(dur * 16);
    for (let i = 0; i < n; i++) noise({ type: 'bandpass', f: 1100, at: i / 16, a: 0.004, d: 0.035, vol: vol * (1 - i / n * 0.6), q: 0.6 });
  };
  A.rustle = function (dur = 0.6, vol = 0.045) {
    const n = Math.floor(dur * 22);
    for (let i = 0; i < n; i++) noise({ type: 'bandpass', f: 3500 + Math.random() * 2500, at: i / 22 + Math.random() * 0.02, a: 0.004, d: 0.03 + Math.random() * 0.03, vol: vol * Math.random(), q: 0.5 });
  };
  A.squeak = function () {
    tone({ f: 950, f2: 1350, gT: 0.08, a: 0.005, d: 0.12, vol: 0.045 });
    tone({ f: 1300, f2: 1000, gT: 0.1, at: 0.1, a: 0.005, d: 0.1, vol: 0.035 });
  };
  A.floatUp = function () {
    tone({ f: 520, f2: 1040, gT: 1.0, a: 0.05, d: 1.0, vol: 0.04 });
  };
  A.bloop = function (at = 0) {
    tone({ f: 500, f2: 1100, gT: 0.07, at, a: 0.004, d: 0.08, vol: 0.07 });
  };
  A.roll = function (dur = 1.2) {
    noise({ type: 'lowpass', f: 300, f2: 700, a: dur * 0.6, d: dur * 0.4, vol: 0.07 });
  };
  A.bounce = function (at = 0, vol = 0.09) {
    tone({ f: 330, f2: 200, gT: 0.07, at, a: 0.003, d: 0.1, vol });
  };
  A.fold = function () {
    A.whoosh(0.5, false, 0.04);
    for (let i = 0; i < 3; i++) A.chime(PENTA[8 - i * 2], 0.05 + i * 0.09, 0.05);
  };
  A.shimmer = function () {
    for (let i = 0; i < 4; i++) A.chime(PENTA[10 - i], i * 0.06, 0.035);
  };
  A.sand = function () {
    noise({ type: 'bandpass', f: 1800, d: 0.18, vol: 0.06, q: 0.4 });
  };
})();
