'use strict';
// ---------- 音（すべてWeb Audioで合成） ----------
const Snd = (() => {
  let ac = null, master = null, sfx = null, revIn = null, music = null, noiseBuf = null, ready = false;
  let lullOn = false, lullNext = 0, lullIdx = 0;

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ac = new AC(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = 0.85;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.25;
    master.connect(comp); comp.connect(ac.destination);

    const rev = ac.createConvolver();
    rev.buffer = impulse(2.6);
    const revOut = ac.createGain(); revOut.gain.value = 0.32;
    rev.connect(revOut); revOut.connect(master);
    revIn = ac.createGain(); revIn.connect(rev);

    sfx = ac.createGain(); sfx.gain.value = 1; sfx.connect(master);
    const sSend = ac.createGain(); sSend.gain.value = 0.22; sfx.connect(sSend); sSend.connect(revIn);

    music = ac.createGain(); music.gain.value = 0; music.connect(master);
    const mSend = ac.createGain(); mSend.gain.value = 0.7; music.connect(mSend); mSend.connect(revIn);

    const len = ac.sampleRate * 2;
    noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    ready = true;
    if (ac.state === 'suspended') ac.resume();
  }

  function impulse(sec) {
    const len = Math.floor(ac.sampleRate * sec);
    const b = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    return b;
  }
  const now = () => ac.currentTime;
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function env(g, t0, a, peak, d) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
  }

  // 子どものあくび「ふぁ〜あ」
  function yawn(pitch, vol, when, short) {
    if (!ready) return;
    const t0 = now() + (when || 0);
    const D = short ? 1.15 : 1.85;
    const out = ac.createGain(); out.gain.value = vol;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600; lp.Q.value = 0.5;
    out.connect(lp); lp.connect(sfx);
    const F = [[650, 5, 1.0], [1150, 7, 0.55], [2800, 9, 0.18]];
    const fb = F.map(([f, q, g]) => {
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
      const gg = ac.createGain(); gg.gain.value = g * 3.2; bp.connect(gg); gg.connect(out); return bp;
    });
    fb[0].frequency.setValueAtTime(560, t0);
    fb[0].frequency.linearRampToValueAtTime(980, t0 + D * 0.42);
    fb[0].frequency.linearRampToValueAtTime(640, t0 + D);
    fb[1].frequency.setValueAtTime(1000, t0);
    fb[1].frequency.linearRampToValueAtTime(1400, t0 + D * 0.42);
    fb[1].frequency.linearRampToValueAtTime(950, t0 + D);

    const osc = ac.createOscillator(); osc.type = 'sawtooth';
    const vS = t0 + D * 0.2;
    osc.frequency.setValueAtTime(pitch * 0.96, t0);
    osc.frequency.linearRampToValueAtTime(pitch * 1.16, t0 + D * 0.4);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.62, t0 + D);
    const vib = ac.createOscillator(); vib.frequency.value = 5.2;
    const vibG = ac.createGain(); vibG.gain.value = pitch * 0.018; vib.connect(vibG); vibG.connect(osc.frequency);
    const vg = ac.createGain();
    vg.gain.setValueAtTime(0.0001, t0); vg.gain.setValueAtTime(0.0001, vS);
    vg.gain.exponentialRampToValueAtTime(0.3, vS + 0.2);
    vg.gain.setValueAtTime(0.3, t0 + D * 0.55);
    vg.gain.exponentialRampToValueAtTime(0.0001, t0 + D);
    osc.connect(vg); fb.forEach((n) => vg.connect(n));

    const nz = ac.createBufferSource(); nz.buffer = noiseBuf; nz.loop = true;
    const ng = ac.createGain();
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.exponentialRampToValueAtTime(0.22, t0 + D * 0.16);
    ng.gain.linearRampToValueAtTime(0.08, t0 + D * 0.3);
    ng.gain.linearRampToValueAtTime(0.14, t0 + D * 0.8);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + D + 0.1);
    nz.connect(ng); fb.forEach((n) => ng.connect(n));
    [osc, vib, nz].forEach((n) => { n.start(t0); n.stop(t0 + D + 0.2); });
  }

  // やわらかいベル（リレーの音階）
  function bell(freq, vol, when, dur, dest) {
    if (!ready) return;
    const t0 = now() + (when || 0);
    dur = dur || 1.6;
    const g = ac.createGain();
    env(g, t0, 0.008, vol, dur);
    g.connect(dest || sfx);
    [[1, 1], [2.0, 0.28], [3.01, 0.1], [4.2, 0.04]].forEach(([m, a]) => {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = freq * m;
      const og = ac.createGain(); og.gain.value = a; o.connect(og); og.connect(g);
      o.start(t0); o.stop(t0 + dur + 0.05);
    });
  }
  const SCALE = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93];
  function relayNote(depth, when) { bell(mtof(SCALE[Math.min(depth, SCALE.length - 1)]), 0.12, when, 1.8); }
  function chord(when) {
    [60, 67, 72, 76, 79, 84].forEach((m, i) => bell(mtof(m), 0.07, (when || 0) + i * 0.07, 2.8));
  }

  // ふわっ（光の玉）
  function shimmer(when) {
    if (!ready) return;
    const base = 1500 + Math.random() * 300;
    bell(base, 0.025, when, 0.5);
    bell(base * 1.5, 0.018, (when || 0) + 0.06, 0.45);
  }

  function noiseHit(t0, type, f0, f1, q, vol, a, d) {
    const nz = ac.createBufferSource(); nz.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + a + d);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
    nz.connect(f); f.connect(g); g.connect(sfx);
    nz.start(t0, Math.random() * 1.5); nz.stop(t0 + a + d + 0.05);
  }

  // ぼふっ（布団に倒れ込む）
  function flop(vol, when) {
    if (!ready) return;
    const t0 = now() + (when || 0);
    noiseHit(t0, 'lowpass', 1100, 140, 0.7, vol, 0.012, 0.55);
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(130, t0); o.frequency.exponentialRampToValueAtTime(42, t0 + 0.3);
    const og = ac.createGain(); env(og, t0, 0.01, vol * 0.9, 0.32);
    o.connect(og); og.connect(sfx); o.start(t0); o.stop(t0 + 0.4);
  }
  function swish(vol, when, dur) {
    if (!ready) return;
    const t0 = now() + (when || 0);
    noiseHit(t0, 'bandpass', 700, 2400, 0.9, vol, (dur || 0.8) * 0.45, (dur || 0.8) * 0.55);
  }
  function fwump(vol, when) {
    if (!ready) return;
    const t0 = now() + (when || 0);
    noiseHit(t0, 'lowpass', 1800, 300, 0.6, vol, 0.12, 0.5);
  }
  function clack(vol, when) {
    if (!ready) return;
    const t0 = now() + (when || 0);
    noiseHit(t0, 'bandpass', 2600 + Math.random() * 800, 1800, 4, vol, 0.002, 0.07);
    bell(900 + Math.random() * 300, vol * 0.25, when, 0.12);
  }
  function thud(vol, when) {
    if (!ready) return;
    const t0 = now() + (when || 0);
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(180, t0); o.frequency.exponentialRampToValueAtTime(70, t0 + 0.12);
    const g = ac.createGain(); env(g, t0, 0.005, vol, 0.16);
    o.connect(g); g.connect(sfx); o.start(t0); o.stop(t0 + 0.2);
  }
  function lift() {
    if (!ready) return;
    const t0 = now();
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(420, t0); o.frequency.exponentialRampToValueAtTime(880, t0 + 0.14);
    const g = ac.createGain(); env(g, t0, 0.01, 0.07, 0.16);
    o.connect(g); g.connect(sfx); o.start(t0); o.stop(t0 + 0.22);
  }
  function pat(vol) {
    if (!ready) return;
    noiseHit(now(), 'bandpass', 1500, 1200, 1.5, vol, 0.002, 0.05);
  }
  function squeak() {
    if (!ready) return;
    const t0 = now();
    const o = ac.createOscillator(); o.type = 'triangle';
    o.frequency.setValueAtTime(900, t0); o.frequency.linearRampToValueAtTime(1300, t0 + 0.08); o.frequency.linearRampToValueAtTime(1000, t0 + 0.18);
    const g = ac.createGain(); env(g, t0, 0.01, 0.06, 0.18);
    o.connect(g); g.connect(sfx); o.start(t0); o.stop(t0 + 0.25);
  }
  function page() {
    if (!ready) return;
    noiseHit(now(), 'highpass', 3000, 5000, 0.7, 0.05, 0.03, 0.18);
  }
  // スズメ
  function chirp(when) {
    if (!ready) return;
    const t0 = now() + (when || 0);
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const tt = t0 + i * 0.13;
      const o = ac.createOscillator(); o.type = 'sine';
      const f = 3600 + Math.random() * 700;
      o.frequency.setValueAtTime(f, tt); o.frequency.exponentialRampToValueAtTime(f * 1.35, tt + 0.03); o.frequency.exponentialRampToValueAtTime(f * 0.9, tt + 0.07);
      const g = ac.createGain(); env(g, tt, 0.006, 0.025, 0.07);
      o.connect(g); g.connect(sfx); o.start(tt); o.stop(tt + 0.1);
    }
  }

  // ---------- 子守唄（オルゴール） ----------
  const MEL = [
    [76, 1, 60], [79, 1], [81, 1], [79, 2, 57], [76, 1], [74, 1, 53], [76, 1], [79, 1], [76, 3, 55],
    [72, 1, 60], [74, 1], [76, 1], [79, 2, 57], [81, 1], [79, 1, 53], [76, 1], [74, 1], [72, 3, 60],
    [81, 1, 57], [84, 1], [81, 1], [79, 2, 53], [76, 1], [79, 1, 60], [81, 1], [79, 1], [76, 2, 55], [74, 1],
    [72, 1, 57], [74, 1], [76, 1], [74, 2, 55], [67, 1], [72, 3, 60], [0, 3],
  ];
  const BEAT = 60 / 72;
  function musicNote(m, t, vol, dur) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(music);
    const f = mtof(m);
    [[1, 1], [2, 0.18], [3.98, 0.06], [5.4, 0.02]].forEach(([k, a]) => {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f * k;
      o.detune.value = (Math.random() - 0.5) * 6;
      const og = ac.createGain(); og.gain.value = a; o.connect(og); og.connect(g);
      o.start(t); o.stop(t + dur + 0.05);
    });
  }
  function lullabyStart() {
    if (!ready) return;
    lullOn = true; lullIdx = 0; lullNext = now() + 0.4;
    music.gain.cancelScheduledValues(now());
    music.gain.setValueAtTime(music.gain.value, now());
    music.gain.linearRampToValueAtTime(0.55, now() + 2.5);
  }
  function lullabyStop() {
    if (!ready) return;
    lullOn = false;
    music.gain.cancelScheduledValues(now());
    music.gain.setValueAtTime(music.gain.value, now());
    music.gain.linearRampToValueAtTime(0.0, now() + 1.8);
  }
  function tick() {
    if (!ready || !lullOn) return;
    while (lullNext < now() + 0.35) {
      const [m, b, bass] = MEL[lullIdx];
      if (m) musicNote(m, lullNext, 0.16, 2.4);
      if (bass) musicNote(bass, lullNext, 0.07, 3.2);
      lullNext += b * BEAT;
      lullIdx = (lullIdx + 1) % MEL.length;
    }
  }
  // 眠っているときの小さなあくびの音（子守唄と調和）
  function sleepNote(depth, when) {
    if (!ready) return;
    const ms = [79, 81, 84, 86, 88, 91, 93];
    musicNote(ms[depth % ms.length], now() + (when || 0), 0.09, 1.8);
  }

  return {
    init, yawn, bell, relayNote, chord, shimmer, flop, swish, fwump, clack, thud, lift, pat, squeak, page, chirp,
    lullabyStart, lullabyStop, tick, sleepNote,
    get ready() { return ready; },
  };
})();
