'use strict';
// Every sound is synthesised with Web Audio; nothing is downloaded.
const SFX = (() => {
  let ctx = null,
    master = null,
    muted = false,
    noiseBuf = null;
  const now = () => ctx.currentTime;
  function start() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.75;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp);
    comp.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      d[i] = w;
    }
    // murmur of the square: looped brown noise, very low
    const b2 = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const e = b2.getChannelData(0);
    for (let i = 0; i < e.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      e[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = b2;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.value = 420;
    lp.Q.value = 0.6;
    const g = ctx.createGain();
    g.gain.value = 0.09;
    src.connect(lp);
    lp.connect(g);
    g.connect(master);
    src.start();
  }
  function tone(f, dur, type = 'sine', vol = 0.2, when = 0, f2 = 0, attack = 0.004) {
    if (!ctx) return;
    const t = now() + when;
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, f0, f1, q = 1, when = 0, type = 'bandpass') {
    if (!ctx) return;
    const t = now() + when;
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(master);
    s.start(t, Math.random());
    s.stop(t + dur + 0.05);
  }
  return {
    start,
    get muted() {
      return muted;
    },
    toggle() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.75;
      return muted;
    },
    bell(pitch = 1) {
      const f = 1180 * pitch;
      [
        [1, 0.16, 1.4],
        [2.76, 0.07, 0.8],
        [5.4, 0.04, 0.45],
        [8.93, 0.02, 0.25],
      ].forEach(([k, v, d]) => tone(f * k, d, 'sine', v, 0, 0, 0.002));
    },
    whoosh(s = 1) {
      noise(0.22, 0.14 * s, 500, 2600, 0.9);
    },
    reach() {
      noise(0.35, 0.04, 300, 900, 1.5);
    },
    pop(p = 1) {
      tone(620 * p, 0.09, 'sine', 0.12, 0, 1100 * p);
    },
    caught() {
      tone(392, 0.12, 'triangle', 0.14, 0, 330);
      tone(523, 0.16, 'triangle', 0.1, 0.08, 494);
    },
    cheer() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.28, 'triangle', 0.1, i * 0.07));
      noise(0.9, 0.08, 900, 1500, 0.4, 0.05);
    },
    drop() {
      tone(520, 0.38, 'sine', 0.13, 0, 110);
      noise(0.18, 0.12, 1800, 300, 0.8, 0.05);
    },
    splat() {
      noise(0.14, 0.18, 600, 160, 0.7, 0, 'lowpass');
      tone(140, 0.12, 'sine', 0.12, 0, 70);
    },
    scoop() {
      tone(2600, 0.12, 'sine', 0.05);
      noise(0.3, 0.06, 900, 400, 2, 0.1);
    },
    clink() {
      tone(1900, 0.2, 'sine', 0.06);
      tone(3100, 0.12, 'sine', 0.03);
    },
  };
})();
