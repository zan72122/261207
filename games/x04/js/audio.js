'use strict';
// 効果音（すべて WebAudio で合成。音声ファイルなし）
(function () {
  const G = window.G;
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let windGain = null;
  let windFilter = null;
  const last = {};

  function init() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
    } catch (e) {
      ctx = null;
      return;
    }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 12;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.2;
    master = ctx.createGain();
    master.gain.value = 0.85;
    master.connect(comp);
    comp.connect(ctx.destination);

    const len = ctx.sampleRate * 2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    // そよ風の環境音
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 420;
    windFilter.Q.value = 0.4;
    windGain = ctx.createGain();
    windGain.gain.value = 0.0001;
    src.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    src.start();

    // iOS のロック解除用の無音
    const b = ctx.createBuffer(1, 1, 22050);
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.connect(ctx.destination);
    s.start(0);
    if (ctx.state === 'suspended') ctx.resume();
  }

  function ok(key, gap) {
    if (!ctx || ctx.state !== 'running') return false;
    const now = ctx.currentTime;
    if (last[key] !== undefined && now - last[key] < gap) return false;
    last[key] = now;
    return true;
  }

  function out(node, pan) {
    if (pan !== undefined && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = G.clamp(pan, -0.9, 0.9);
      node.connect(p);
      p.connect(master);
    } else node.connect(master);
  }

  function tone(o) {
    const t0 = o.t0 !== undefined ? o.t0 : ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f0, t0);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, t0 + o.dur);
    const g = ctx.createGain();
    const at = o.attack || 0.004;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain), t0 + at);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + o.dur);
    osc.connect(g);
    out(g, o.pan);
    osc.start(t0);
    osc.stop(t0 + at + o.dur + 0.05);
  }

  function noise(o) {
    const t0 = o.t0 !== undefined ? o.t0 : ctx.currentTime;
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(o.f, t0);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t0 + o.dur);
    f.Q.value = o.Q || 1;
    const g = ctx.createGain();
    const at = o.attack || 0.003;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain), t0 + at);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + o.dur);
    s.connect(f);
    f.connect(g);
    out(g, o.pan);
    s.start(t0, Math.random() * 1.6);
    s.stop(t0 + at + o.dur + 0.05);
  }

  const R = G.rand;
  const A = {
    init,
    ready: () => !!ctx && ctx.state === 'running',
    // シーソーの端がタイヤに当たる「どすん」
    thunk(p, pan) {
      if (!ok('thunk', 0.07)) return;
      tone({ f0: 92, f1: 46, dur: 0.24, gain: 0.55 * p, pan });
      tone({ type: 'triangle', f0: 170, f1: 95, dur: 0.07, gain: 0.18 * p, pan });
      noise({ type: 'lowpass', f: 380, dur: 0.09, gain: 0.32 * p, Q: 0.7, pan });
    },
    // 木の実が地面に落ちる「ぽと」
    plop(apple, p, pan) {
      if (!ok('plop', 0.038)) return;
      const f = apple ? R(150, 210) : R(230, 330);
      tone({ f0: f, f1: f * 0.62, dur: 0.07, gain: 0.13 * p, pan });
      noise({ f: apple ? 1100 : 1900, Q: 0.8, dur: 0.035, gain: 0.06 * p, pan });
    },
    // 木の実が板に当たる「こつん」
    knock(p, pan) {
      if (!ok('knock', 0.06)) return;
      const f = R(850, 1250);
      tone({ type: 'triangle', f0: f, f1: f * 0.75, dur: 0.05, gain: 0.09 * p, pan });
      noise({ type: 'highpass', f: 2600, dur: 0.02, gain: 0.04 * p, pan });
    },
    // 葉っぱのざわざわ
    rustle(p, pan) {
      if (!ok('rustle', 0.11)) return;
      const t0 = ctx.currentTime;
      noise({ f: 3300, Q: 0.55, dur: 0.22 + 0.3 * Math.min(1, p), gain: 0.16 * Math.min(1.2, p), attack: 0.02, pan, t0 });
      for (let i = 0; i < 3; i++) noise({ type: 'highpass', f: 4200, dur: 0.03, gain: 0.05 * p, pan, t0: t0 + R(0.02, 0.25) });
    },
    // リスの「キキッ」
    chirp(pan) {
      if (!ok('chirp', 0.6)) return;
      const t0 = ctx.currentTime;
      const n = 2 + ((Math.random() * 3) | 0);
      for (let i = 0; i < n; i++) {
        const f = R(3300, 4300);
        tone({ f0: f, f1: f * 0.72, dur: 0.035, gain: 0.045, pan, t0: t0 + i * 0.075 });
      }
    },
    // スズメの「チュン」
    sparrow(pan, quiet) {
      if (!ok('sparrow', 0.35)) return;
      const t0 = ctx.currentTime;
      const g = quiet ? 0.018 : 0.04;
      tone({ f0: R(4000, 4500), f1: R(5200, 5800), dur: 0.05, gain: g, pan, t0 });
      tone({ f0: R(5000, 5400), f1: R(3600, 3900), dur: 0.06, gain: g * 0.9, pan, t0: t0 + 0.07 });
    },
    // うさぎの着地「とん」
    hop(p, pan) {
      if (!ok('hop', 0.09)) return;
      tone({ f0: 150, f1: 70, dur: 0.06, gain: 0.07 * p, pan });
    },
    // 大きな風
    whoosh() {
      if (!ok('whoosh', 2)) return;
      const t0 = ctx.currentTime;
      const s = ctx.createBufferSource();
      s.buffer = noiseBuf;
      s.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 0.7;
      f.frequency.setValueAtTime(260, t0);
      f.frequency.exponentialRampToValueAtTime(1300, t0 + 1.0);
      f.frequency.exponentialRampToValueAtTime(320, t0 + 2.8);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.42, t0 + 0.9);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.0);
      s.connect(f);
      f.connect(g);
      g.connect(master);
      s.start(t0);
      s.stop(t0 + 3.1);
    },
    // 日差しがさしこむときのきらめき
    chime() {
      if (!ok('chime', 2)) return;
      const t0 = ctx.currentTime;
      const notes = [1047, 1319, 1568, 1760, 2093, 2637, 3136];
      notes.forEach((f, i) => {
        tone({ f0: f, dur: 1.5, gain: 0.055, attack: 0.01, t0: t0 + i * 0.09, pan: -0.6 + i * 0.2 });
        tone({ f0: f * 2.01, dur: 0.6, gain: 0.012, attack: 0.01, t0: t0 + i * 0.09 });
      });
    },
    // シーソーの軸のきしみ
    creak() {
      if (!ok('creak', 1.5)) return;
      const t0 = ctx.currentTime;
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(620, t0);
      o.frequency.exponentialRampToValueAtTime(880, t0 + 0.28);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 34;
      const lg = ctx.createGain();
      lg.gain.value = 45;
      lfo.connect(lg);
      lg.connect(o.frequency);
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1400;
      f.Q.value = 3;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.03, t0 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
      o.connect(f);
      f.connect(g);
      g.connect(master);
      o.start(t0);
      lfo.start(t0);
      o.stop(t0 + 0.36);
      lfo.stop(t0 + 0.36);
    },
    // 足でけるときの軽い音
    kick(pan) {
      if (!ok('kick', 0.12)) return;
      tone({ f0: 240, f1: 120, dur: 0.05, gain: 0.05, pan });
    },
    // はっぱをタップしたときのやわらかい音
    pop(pan) {
      if (!ok('pop', 0.08)) return;
      tone({ f0: R(520, 640), f1: R(900, 1000), dur: 0.08, gain: 0.05, pan });
    },
    setWind(w) {
      if (!ctx || !windGain) return;
      const now = ctx.currentTime;
      windGain.gain.setTargetAtTime(0.01 + Math.min(1.2, w) * 0.05, now, 0.4);
      windFilter.frequency.setTargetAtTime(300 + Math.min(1.2, w) * 800, now, 0.4);
    },
  };
  G.Audio = A;
})();
