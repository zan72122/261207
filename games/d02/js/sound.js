'use strict';
// ---- やさしい音（WebAudio） ----
const Snd = (() => {
  let ac = null, out = null, noise = null, hum = null;
  const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

  function init() {
    if (ac) { if (ac.state !== 'running') { ac.resume(); const b0 = ac.createBuffer(1, 1, 22050); const s0 = ac.createBufferSource(); s0.buffer = b0; s0.connect(ac.destination); s0.start(0); } return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 12; comp.ratio.value = 4;
    out = ac.createGain(); out.gain.value = 0.42;
    out.connect(comp); comp.connect(ac.destination);
    // 無音バッファで解錠（iOS）
    const b = ac.createBuffer(1, 1, 22050);
    const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0);
    ac.resume();
    // ノイズ
    const len = ac.sampleRate * 2;
    noise = ac.createBuffer(1, len, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  const ok = () => ac && out;
  const now = () => ac.currentTime;

  function tone(f, t0, dur, o = {}) {
    if (!ok()) return;
    const g = ac.createGain();
    const os = ac.createOscillator();
    os.type = o.type || 'sine';
    os.frequency.setValueAtTime(f, t0);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t0 + (o.slide || dur));
    const v = o.gain === undefined ? 0.2 : o.gain;
    const a = o.attack || 0.006;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    os.connect(g);
    if (o.filter) { const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.filter; g.connect(f2); f2.connect(out); }
    else g.connect(out);
    os.start(t0); os.stop(t0 + dur + 0.05);
  }
  function bell(f, t0, dur, v) {
    tone(f, t0, dur, { gain: v });
    tone(f * 2.0, t0, dur * 0.6, { gain: v * 0.25 });
    tone(f * 3.01, t0, dur * 0.3, { gain: v * 0.08 });
  }
  function nz(t0, dur, o = {}) {
    if (!ok()) return;
    const s = ac.createBufferSource(); s.buffer = noise;
    s.loop = true;
    const f = ac.createBiquadFilter(); f.type = o.type || 'lowpass';
    f.frequency.setValueAtTime(o.f || 800, t0);
    if (o.fto) f.frequency.exponentialRampToValueAtTime(o.fto, t0 + dur);
    f.Q.value = o.q || 0.7;
    const g = ac.createGain();
    const v = o.gain || 0.05;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + (o.attack || dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(out);
    s.start(t0, Math.random() * 1.5); s.stop(t0 + dur + 0.05);
  }

  return {
    init,
    press(i) { if (!ok()) return; const t = now(); tone(NOTES[i], t, 0.32, { gain: 0.16 }); tone(NOTES[i] * 2, t, 0.12, { gain: 0.04, type: 'triangle' }); },
    again(i) { if (!ok()) return; const t = now(); tone(NOTES[i], t, 0.22, { gain: 0.1 }); tone(NOTES[i] * 1.5, t + 0.07, 0.25, { gain: 0.07 }); },
    chime() { if (!ok()) return; const t = now(); bell(783.99, t, 2.2, 0.17); },
    door() { if (!ok()) return; nz(now(), 1.25, { f: 420, gain: 0.035, attack: 0.4 }); },
    tick() { if (!ok()) return; tone(1600, now(), 0.05, { gain: 0.025 }); },
    humStart() {
      if (!ok() || hum) return;
      const t = now();
      const s = ac.createBufferSource(); s.buffer = noise; s.loop = true;
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160;
      const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07, t + 0.6);
      const o = ac.createOscillator(); o.frequency.value = 72; const og = ac.createGain(); og.gain.value = 0.25;
      s.connect(f); f.connect(g); o.connect(og); og.connect(g); g.connect(out);
      s.start(t); o.start(t);
      hum = { s, o, g };
    },
    humStop() {
      if (!hum) return;
      const t = now(); const h = hum; hum = null;
      h.g.gain.cancelScheduledValues(t); h.g.gain.setValueAtTime(h.g.gain.value, t);
      h.g.gain.linearRampToValueAtTime(0.0001, t + 0.5);
      h.s.stop(t + 0.6); h.o.stop(t + 0.6);
    },
    key() { if (!ok()) return; const t = now(); nz(t, 0.05, { type: 'highpass', f: 2500, gain: 0.12, attack: 0.003 }); nz(t + 0.12, 0.06, { type: 'highpass', f: 1800, gain: 0.14, attack: 0.003 }); tone(240, t + 0.12, 0.08, { gain: 0.06 }); },
    sweep() { if (!ok()) return; const t = now(); NOTES.forEach((f, i) => tone(f, t + i * 0.13, 0.4, { gain: 0.08 })); },
    pop() { if (!ok()) return; const t = now(); tone(420, t, 0.18, { to: 220, gain: 0.14 }); tone(1318, t + 0.05, 0.3, { gain: 0.04 }); },
    ting() { if (!ok()) return; const t = now(); bell(1567.98, t, 0.9, 0.06); },
    sparkle() { if (!ok()) return; const t = now(); [2093, 2637, 3136, 2349].forEach((f, i) => tone(f, t + i * 0.08, 0.5, { gain: 0.035 })); },
    fanfare() { if (!ok()) return; const t = now(); [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach((f, i) => bell(f, t + i * 0.16, 1.6, 0.08)); },
    // 各階の音
    mist() { if (!ok()) return; nz(now(), 1.6, { type: 'highpass', f: 3500, gain: 0.05, attack: 0.15 }); },
    chimes() { if (!ok()) return; const t = now(); [2349, 2637, 3136, 2093, 2794].forEach((f, i) => bell(f, t + i * 0.17 + Math.random() * 0.05, 1.4, 0.035)); },
    puppy() { if (!ok()) return; const t = now(); tone(800, t, 0.16, { to: 1300, gain: 0.07, slide: 0.12 }); tone(850, t + 0.24, 0.18, { to: 1450, gain: 0.07, slide: 0.13 }); },
    train() { if (!ok()) return; const t = now(); tone(1175, t, 0.35, { type: 'triangle', gain: 0.05, filter: 2500 }); tone(988, t + 0.38, 0.5, { type: 'triangle', gain: 0.05, filter: 2500 }); for (let i = 0; i < 6; i++) nz(t + 0.2 + i * 0.22, 0.05, { type: 'bandpass', f: 1400, gain: 0.05, attack: 0.004 }); },
    page() { if (!ok()) return; const t = now(); for (let i = 0; i < 3; i++) nz(t + i * 0.5, 0.25, { type: 'bandpass', f: 2600, fto: 1200, gain: 0.05, attack: 0.05 }); },
    twinkle() { if (!ok()) return; const t = now(); [1568, 2093, 2637, 3136, 2637].forEach((f, i) => tone(f, t + i * 0.11, 0.6, { gain: 0.035 })); },
    bubbles() { if (!ok()) return; const t = now(); for (let i = 0; i < 6; i++) { const f = 300 + Math.random() * 300; tone(f, t + i * 0.12 + Math.random() * 0.05, 0.09, { to: f * 2.4, gain: 0.06 }); } },
    birds() { if (!ok()) return; const t = now(); for (let i = 0; i < 5; i++) { const f = 2600 + Math.random() * 900; tone(f, t + i * 0.16, 0.09, { to: f * 1.35, gain: 0.03 }); } },
    soft(i) { if (!ok()) return; tone(NOTES[i % 8] / 2, now(), 0.4, { gain: 0.08 }); },
  };
})();
