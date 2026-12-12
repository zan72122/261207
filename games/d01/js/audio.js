// d01 — gentle synthesized sounds (WebAudio). Created on the first touch.
(function () {
  'use strict';
  const A = { ctx: null, ready: false };
  let master, verb, ocean;

  function impulse(ctx, secs, decay) {
    const n = Math.floor(ctx.sampleRate * secs);
    const b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay);
    }
    return b;
  }

  function noiseBuffer(ctx, secs, brown) {
    const n = Math.floor(ctx.sampleRate * secs);
    const b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return b;
  }

  A.unlock = function () {
    try {
      if (!A.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const ctx = new AC();
        A.ctx = ctx;
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -22; comp.knee.value = 18; comp.ratio.value = 4;
        comp.attack.value = 0.004; comp.release.value = 0.3;
        master = ctx.createGain(); master.gain.value = 0.42;
        master.connect(comp); comp.connect(ctx.destination);
        verb = ctx.createConvolver(); verb.buffer = impulse(ctx, 1.8, 2.6);
        const vg = ctx.createGain(); vg.gain.value = 0.25;
        verb.connect(vg); vg.connect(master);
        A.white = noiseBuffer(ctx, 1.5, false);
        // silent tick so iOS opens the output inside the gesture
        const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0);
        A.ready = true;
        startOcean();
      }
      if (A.ctx.state !== 'running') A.ctx.resume();
    } catch (e) { /* stay silent */ }
  };

  function startOcean() {
    const ctx = A.ctx;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, 6, true); src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 0.3;
    const g = ctx.createGain(); g.gain.value = 0.0;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.035;
    lfo.connect(lfoG); lfoG.connect(g.gain);
    src.connect(lp); lp.connect(g); g.connect(master);
    g.gain.setValueAtTime(0, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 3);
    src.start(); lfo.start();
    ocean = g;
  }

  const now = () => A.ctx.currentTime + 0.01;

  function tone(f, t0, dur, o) {
    o = o || {};
    const ctx = A.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + (o.glide || dur * 0.6));
    const peak = o.gain || 0.15;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + (o.attack || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    if (o.verb !== 0) { const s = ctx.createGain(); s.gain.value = o.verb == null ? 0.35 : o.verb; g.connect(s); s.connect(verb); }
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function bell(f, t0, gain, dur) {
    gain = gain || 0.1; dur = dur || 1.4;
    const parts = [[1, 1, 1], [2.0, 0.32, 0.6], [3.01, 0.14, 0.4], [4.17, 0.06, 0.25]];
    for (const [m, a, d] of parts) tone(f * m, t0, dur * d, { gain: gain * a, attack: 0.004, verb: 0.5 });
  }

  function noise(t0, dur, o) {
    o = o || {};
    const ctx = A.ctx;
    const src = ctx.createBufferSource(); src.buffer = A.white; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = o.type || 'bandpass'; f.Q.value = o.q || 0.9;
    f.frequency.setValueAtTime(o.f || 900, t0);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.gain || 0.06, t0 + (o.attack || 0.02));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master);
    if (o.verb) { const s = ctx.createGain(); s.gain.value = o.verb; g.connect(s); s.connect(verb); }
    src.start(t0, Math.random()); src.stop(t0 + dur + 0.05);
  }

  // pentatonic (C major) from C5
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0];

  const S = {
    emerge() {
      const t = now();
      noise(t, 1.1, { type: 'lowpass', f: 260, to: 1300, gain: 0.05, attack: 0.25, verb: 0.2 });
      tone(392, t + 0.35, 1.2, { gain: 0.05, to: 523.25, glide: 0.5 });
    },
    pickup() {
      const t = now();
      tone(440, t, 0.22, { to: 700, glide: 0.1, gain: 0.11, verb: 0.15 });
    },
    back() {
      const t = now();
      tone(560, t, 0.5, { to: 330, glide: 0.35, gain: 0.07, verb: 0.2 });
      noise(t, 0.5, { type: 'lowpass', f: 900, to: 300, gain: 0.025 });
    },
    snap() {
      const t = now();
      tone(150, t, 0.35, { to: 70, glide: 0.2, gain: 0.22, verb: 0.1 });
      noise(t, 0.6, { type: 'bandpass', f: 1400, to: 500, gain: 0.05, q: 0.6, verb: 0.3 });
      bell(523.25, t + 0.05, 0.09, 2.0);
      bell(659.25, t + 0.13, 0.08, 2.0);
      bell(783.99, t + 0.21, 0.08, 2.2);
      bell(1046.5, t + 0.32, 0.06, 2.4);
    },
    pop(i) {
      const t = now();
      const f = PENTA[i % PENTA.length];
      tone(f * 0.75, t, 0.25, { to: f, glide: 0.06, gain: 0.1, verb: 0.3 });
      bell(f * 2, t + 0.04, 0.025, 0.6);
    },
    boing(i) {
      const t = now();
      const f = PENTA[(i || 0) % 5] * 0.5;
      tone(f, t, 0.35, { to: f * 1.9, glide: 0.12, gain: 0.1, verb: 0.2 });
    },
    plip() {
      const t = now();
      tone(1100 + Math.random() * 300, t, 0.12, { to: 1700, glide: 0.05, gain: 0.05, verb: 0.3 });
      noise(t, 0.18, { f: 2400, gain: 0.015 });
    },
    splash(g) {
      const t = now();
      noise(t, 0.45, { type: 'bandpass', f: 1600, to: 600, gain: 0.035 * (g || 1), q: 0.7, verb: 0.3 });
    },
    spout() {
      const t = now();
      noise(t, 0.9, { type: 'highpass', f: 1800, gain: 0.03, attack: 0.05, verb: 0.3 });
    },
    hint() {
      const t = now();
      bell(1318.51, t, 0.025, 1.0); bell(1567.98, t + 0.12, 0.02, 1.0);
    },
    complete() {
      const t = now();
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0].forEach((f, i) => bell(f, t + i * 0.14, 0.07, 2.2));
      tone(261.63, t, 2.5, { gain: 0.06, attack: 0.3 });
      tone(392.0, t + 0.1, 2.5, { gain: 0.045, attack: 0.3 });
    },
    note(i) { bell(PENTA[i % PENTA.length], now(), 0.06, 1.6); },
  };

  for (const k in S) {
    const fn = S[k];
    A[k] = function () { if (!A.ready || A.ctx.state !== 'running') return; try { fn.apply(null, arguments); } catch (e) { /* ignore */ } };
  }

  document.addEventListener('visibilitychange', () => {
    if (!A.ctx) return;
    if (document.hidden) A.ctx.suspend(); else A.ctx.resume();
  });

  window.D01Audio = A;
})();
