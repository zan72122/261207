// d06 — 音（すべて WebAudio で合成。最初のタッチで初期化。音量はひかえめ）
(function () {
  'use strict';
  const D6 = window.D6;
  const A = (D6.audio = {});
  let ac = null, master = null, comp = null, noiseBuf = null, pinkBuf = null;
  let ready = false;
  const loops = {};

  A.init = function () {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* なし */ }
    ac = new AC();
    comp = ac.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 4;
    comp.attack.value = 0.005; comp.release.value = 0.25;
    master = ac.createGain();
    master.gain.value = 0.55;
    master.connect(comp); comp.connect(ac.destination);
    // 無音を鳴らして解除
    const b = ac.createBuffer(1, 1, 22050);
    const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0);
    // ノイズ
    const len = ac.sampleRate * 2;
    noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    pinkBuf = ac.createBuffer(1, len, ac.sampleRate);
    const p = pinkBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    }
    if (ac.state !== 'running') ac.resume();
    ready = true;
    startAmbient();
  };
  A.ok = () => ready && ac && ac.state === 'running';
  A.now = () => (ac ? ac.currentTime : 0);

  function env(gn, t, a, d, v, sus = 0) {
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.linearRampToValueAtTime(v, t + a);
    if (sus) gn.gain.setValueAtTime(v, t + a + sus);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + a + sus + d);
  }
  function out(node, pan = 0) {
    if (ac.createStereoPanner) {
      const p = ac.createStereoPanner(); p.pan.value = D6.clamp(pan, -1, 1);
      node.connect(p); p.connect(master);
    } else node.connect(master);
  }
  // 音色
  A.tone = function (f, dur, o = {}) {
    if (!A.ok()) return;
    const t = ac.currentTime + (o.when || 0);
    const osc = ac.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.slide || dur));
    const gn = ac.createGain();
    env(gn, t, o.a || 0.005, dur, o.v || 0.1, o.sus || 0);
    osc.connect(gn);
    if (o.lp) { const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; gn.connect(f2); out(f2, o.pan || 0); }
    else out(gn, o.pan || 0);
    osc.start(t); osc.stop(t + (o.a || 0.005) + (o.sus || 0) + dur + 0.05);
  };
  A.noise = function (dur, o = {}) {
    if (!A.ok()) return;
    const t = ac.currentTime + (o.when || 0);
    const src = ac.createBufferSource();
    src.buffer = o.pink ? pinkBuf : noiseBuf;
    src.loop = true;
    const f = ac.createBiquadFilter();
    f.type = o.ft || 'bandpass';
    f.frequency.setValueAtTime(o.f || 1000, t);
    if (o.fto) f.frequency.exponentialRampToValueAtTime(o.fto, t + dur);
    f.Q.value = o.q || 1;
    const gn = ac.createGain();
    env(gn, t, o.a || 0.005, dur, o.v || 0.1, o.sus || 0);
    src.connect(f); f.connect(gn); out(gn, o.pan || 0);
    src.start(t, Math.random() * 1.5); src.stop(t + (o.a || 0.005) + (o.sus || 0) + dur + 0.05);
  };
  // 続けて鳴る音（音量を毎フレーム変える）
  function loopNoise(name, o) {
    if (!A.ok()) return null;
    if (loops[name]) return loops[name];
    const src = ac.createBufferSource(); src.buffer = o.pink ? pinkBuf : noiseBuf; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = o.ft || 'bandpass'; f.frequency.value = o.f || 1000; f.Q.value = o.q || 1;
    const gn = ac.createGain(); gn.gain.value = 0;
    src.connect(f); f.connect(gn); out(gn, o.pan || 0);
    src.start();
    loops[name] = { src, f, gn };
    return loops[name];
  }
  A.setLoop = function (name, vol, o) {
    if (!A.ok()) return;
    const L = loopNoise(name, o);
    if (!L) return;
    L.gn.gain.setTargetAtTime(vol, ac.currentTime, 0.06);
    if (o.fset) L.f.frequency.setTargetAtTime(o.fset, ac.currentTime, 0.08);
  };

  // ---------- 効果音 ----------
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5, 1568.0, 1760.0];
  A.bell = function (f, v = 0.08, when = 0, pan = 0) {
    A.tone(f, 1.6, { v, when, pan, a: 0.004 });
    A.tone(f * 2.01, 0.9, { v: v * 0.35, when, pan });
    A.tone(f * 3.02, 0.4, { v: v * 0.12, when, pan });
  };
  A.knock = function (pan = 0) {
    A.tone(210, 0.16, { v: 0.22, to: 130, pan });
    A.noise(0.05, { f: 2200, q: 1.4, v: 0.1, pan });
  };
  A.crack = function (pan = 0) {
    for (let i = 0; i < 5; i++) A.noise(0.03, { f: 2600 + Math.random() * 2600, q: 3, v: 0.07 + Math.random() * 0.05, when: i * 0.022 + Math.random() * 0.01, pan });
  };
  A.peck = function (pan = 0) {
    A.tone(900, 0.05, { v: 0.08, to: 600, pan });
    A.noise(0.025, { f: 3500, q: 2, v: 0.05, pan });
  };
  A.split = function () {
    A.crack(0);
    A.tone(320, 0.25, { v: 0.12, to: 180, when: 0.05 });
    A.noise(0.06, { f: 1800, q: 2, v: 0.12, when: 0.04 });
  };
  A.plop = function (when = 0, v = 0.2) {
    A.tone(260, 0.35, { v, to: 95, when, a: 0.01 });
    A.noise(0.35, { ft: 'lowpass', f: 700, v: v * 0.6, when, a: 0.01 });
    A.tone(520, 0.12, { v: v * 0.25, to: 900, when: when + 0.08 });
  };
  A.boing = function (when = 0) { A.tone(180, 0.35, { v: 0.12, to: 300, when, slide: 0.1 }); };
  A.poof = function () { A.noise(0.9, { ft: 'lowpass', f: 900, fto: 300, v: 0.2, a: 0.06, pink: true }); };
  A.bloop = function (pan = 0) { const f = 380 + Math.random() * 300; A.tone(f, 0.09, { v: 0.05, to: f * 1.8, pan }); };
  A.splash = function (v = 0.1) { A.noise(0.25, { f: 1200, q: 0.8, v, fto: 500 }); };
  A.swish = function (pan = 0) { A.noise(0.18, { ft: 'highpass', f: 2500, v: 0.05, a: 0.04, pan }); };
  A.rustle = function (pan = 0) {
    for (let i = 0; i < 6; i++) A.noise(0.08, { f: 2200 + Math.random() * 2000, q: 0.8, v: 0.05, when: i * 0.07 + Math.random() * 0.03, pan });
  };
  A.chime = function (i, pan = 0) { A.bell(PENTA[i % PENTA.length], 0.07, 0, pan); };
  A.sparkle = function () { for (let i = 0; i < 5; i++) A.bell(PENTA[5 + i] * 1, 0.035, i * 0.07); };
  A.cut = function () { A.noise(0.09, { f: 1600, q: 1.2, v: 0.12, a: 0.01 }); A.tone(140, 0.08, { v: 0.06 }); };
  A.munch = function (pan = 0) {
    A.noise(0.07, { ft: 'lowpass', f: 1400, v: 0.12, pan });
    A.noise(0.07, { ft: 'lowpass', f: 1200, v: 0.1, when: 0.13, pan });
  };
  A.happy = function (k = 0, pan = 0) {
    const base = [0, 2, 4, 5, 7][k % 5];
    A.bell(PENTA[base], 0.05, 0, pan); A.bell(PENTA[base + 2], 0.05, 0.12, pan); A.bell(PENTA[base + 4] || PENTA[9], 0.05, 0.24, pan);
  };
  A.hop = function (pan = 0) { A.tone(420, 0.12, { v: 0.05, to: 720, pan }); };
  A.whoosh = function () { A.noise(0.7, { f: 500, fto: 1500, q: 0.7, v: 0.06, a: 0.25, pink: true }); };
  A.sizzleBurst = function () { A.noise(1.4, { ft: 'highpass', f: 3500, v: 0.07, a: 0.05 }); };
  A.flare = function () { A.noise(0.5, { ft: 'lowpass', f: 600, v: 0.18, a: 0.05, pink: true }); for (let i = 0; i < 4; i++) A.noise(0.02, { f: 3000, q: 2, v: 0.05, when: 0.05 + Math.random() * 0.4 }); };
  A.tada = function () {
    const seq = [[0, 0], [2, 0.14], [4, 0.28], [7, 0.42]];
    for (const [n, w] of seq) A.bell(PENTA[n], 0.07, w);
    A.bell(PENTA[4] * 2, 0.05, 0.6); A.bell(PENTA[2] * 2, 0.04, 0.6);
  };
  // 小さなメロディ（オルゴール風）
  A.melody = function () {
    const n = [0, 2, 4, 2, 4, 5, 4, 2, 0, 2, 4, 7, 5, 4, 2, 0];
    const d = [1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 1, 1, 2, 2];
    let t = 0;
    for (let i = 0; i < n.length; i++) {
      A.bell(PENTA[n[i]], 0.05, t);
      if (i % 4 === 0) A.tone(PENTA[n[i]] / 2, 0.9, { v: 0.035, when: t, a: 0.02 });
      t += d[i] * 0.24;
    }
    return t;
  };

  // ---------- 環境音：鳥・葉ずれ ----------
  let ambT = null;
  function bird() {
    if (!A.ok()) return;
    const pan = Math.random() * 1.6 - 0.8;
    const kind = Math.random();
    if (kind < 0.5) { // ツツピー
      const f = 3000 + Math.random() * 800;
      for (let i = 0; i < 3; i++) {
        A.tone(f, 0.07, { v: 0.018, when: i * 0.32, pan, to: f * 0.92 });
        A.tone(f * 1.3, 0.16, { v: 0.016, when: i * 0.32 + 0.09, pan, to: f * 1.1 });
      }
    } else if (kind < 0.8) { // ピッ ピピッ
      for (let i = 0; i < 4; i++) A.tone(3600 + Math.random() * 900, 0.05, { v: 0.014, when: i * 0.11, pan, to: 2800 });
    } else { // ホーホケ（遠くの鳥）
      A.tone(1250, 0.5, { v: 0.012, pan, a: 0.15 });
      A.tone(1800, 0.25, { v: 0.012, when: 0.65, pan, to: 1400 });
    }
  }
  function startAmbient() {
    A.setLoop('wind', 0.012, { pink: true, ft: 'bandpass', f: 600, q: 0.4 });
    const tick = () => {
      if (A.ok() && !document.hidden) bird();
      ambT = setTimeout(tick, 2500 + Math.random() * 5000);
    };
    ambT = setTimeout(tick, 1200);
  }
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) ac.suspend(); else ac.resume();
  });
})();
