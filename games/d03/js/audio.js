// おしいれ1ミリ — 音（すべて WebAudio で合成。音声ファイルなし）
(function () {
  'use strict';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rand = (a, b) => a + Math.random() * (b - a);

  let ac = null, master = null, wet = null, nb = null, ok = false, hasPan = false;
  let roomG, slideG, droneG;
  const st = { room: 0.03, slide: 0, drone: 0, crickets: 0.8, heart: 0, bpm: 70, breath: 0 };
  let tCr = 0.4, tCr2 = 1.2, tHeart = 0.3, tBreath = 1.0;

  function unlock() {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
        build();
      }
      if (ac.state !== 'running') ac.resume();
      // iOS: 無音を1つ鳴らして確実に起こす
      const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource();
      s.buffer = b; s.connect(ac.destination); s.start(0);
    } catch (e) { /* 音が出なくても遊べる */ }
  }

  function build() {
    hasPan = typeof ac.createStereoPanner === 'function';
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 10; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.25;
    master = ac.createGain(); master.gain.value = 1.0;
    master.connect(comp); comp.connect(ac.destination);

    const sr = ac.sampleRate;
    nb = ac.createBuffer(1, sr * 2, sr);
    const d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    const conv = ac.createConvolver(); conv.buffer = ir(1.6, 2.6);
    wet = ac.createGain(); wet.gain.value = 0.6; wet.connect(conv); conv.connect(master);

    { // 部屋の空気
      const s = nsrc(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320;
      roomG = ac.createGain(); roomG.gain.value = 0;
      s.connect(f); f.connect(roomG); roomG.connect(master); s.start();
    }
    { // ふすまの擦れ
      const s = nsrc(), f = ac.createBiquadFilter(), h = ac.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = 1000; f.Q.value = 1.1;
      h.type = 'highpass'; h.frequency.value = 350;
      slideG = ac.createGain(); slideG.gain.value = 0;
      s.connect(f); f.connect(h); h.connect(slideG); slideG.connect(master); s.start();
    }
    { // 気配のうなり
      droneG = ac.createGain(); droneG.gain.value = 0;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      droneG.connect(lp); lp.connect(master);
      [55, 58.3, 110.4].forEach((fr, i) => {
        const o = ac.createOscillator(); o.type = i === 2 ? 'triangle' : 'sine'; o.frequency.value = fr;
        const g = ac.createGain(); g.gain.value = i === 2 ? 0.25 : 0.5;
        o.connect(g); g.connect(droneG); o.start();
      });
      const s = nsrc(), f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 160; f.Q.value = 1.5;
      const g = ac.createGain(); g.gain.value = 0.6; s.connect(f); f.connect(g); g.connect(droneG); s.start();
    }
    ok = true;
  }

  function ir(dur, dec) {
    const sr = ac.sampleRate, n = (sr * dur) | 0, b = ac.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, dec);
    }
    return b;
  }
  function nsrc() { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; return s; }
  function out(node, pan, wa) {
    let n = node;
    if (hasPan && pan) { const p = ac.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); n.connect(p); n = p; }
    n.connect(master);
    if (wa > 0) { const g = ac.createGain(); g.gain.value = wa; n.connect(g); g.connect(wet); }
  }
  function burst(t, type, freq, Q, peak, att, dec, pan = 0, wa = 0) {
    if (peak < 0.0003) return;
    const s = nsrc(), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = type; f.frequency.value = freq; f.Q.value = Q;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + att + dec);
    s.connect(f); f.connect(g); out(g, pan, wa);
    s.start(t, Math.random() * 1.8); s.stop(t + att + dec + 0.05);
  }
  function tone(t, type, f0, f1, dur, peak, att, pan = 0, wa = 0) {
    if (peak < 0.0003) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); out(g, pan, wa); o.start(t); o.stop(t + dur + 0.05);
  }
  const now = () => ac.currentTime + 0.01;

  function chirp(v, pan) { // すずむし「りーん」
    const t = now(), f = rand(4100, 4700), dur = rand(0.25, 0.5);
    const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const am = ac.createGain(); am.gain.value = 0.5;
    const lfo = ac.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = rand(38, 55);
    const lg = ac.createGain(); lg.gain.value = 0.5; lfo.connect(lg); lg.connect(am.gain);
    const e = ac.createGain();
    e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(Math.max(0.0003, 0.035 * v), t + 0.04);
    e.gain.setValueAtTime(Math.max(0.0003, 0.035 * v), t + dur - 0.08);
    e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(am); am.connect(e); out(e, pan, 0.3);
    o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  }
  function beat(v) { // 自分のどきどき
    const t = now();
    tone(t, 'sine', 100, 48, 0.16, 0.7 * v, 0.008);
    burst(t, 'lowpass', 220, 0.7, 0.22 * v, 0.006, 0.1);
    tone(t + 0.17, 'sine', 90, 45, 0.16, 0.5 * v, 0.008);
  }
  function breath(v) { // すー…はー…
    const t = now();
    [[0, 1.1, 0.6, 650], [1.9, 0.35, 1.3, 480]].forEach(([d, a, r, f]) => {
      const s = nsrc(), bp = ac.createBiquadFilter(), g = ac.createGain();
      bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 0.9;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0003, 0.05 * v), t + d + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + a + r);
      s.connect(bp); bp.connect(g); out(g, 0, 0.5);
      s.start(t + d, Math.random()); s.stop(t + d + a + r + 0.05);
    });
  }

  const A = {};
  A.unlock = unlock;
  A.ready = () => ok && ac.state === 'running';
  A.knock = (vol = 1, inside = true, pan = 0) => { // コン
    if (!ok) return; const t = now(); vol = clamp(vol, 0.05, 1.2);
    if (inside) {
      burst(t, 'bandpass', 380, 2.5, 0.55 * vol, 0.002, 0.11, pan, 0.55);
      burst(t, 'bandpass', 1000, 3.5, 0.2 * vol, 0.001, 0.05, pan, 0.4);
      tone(t, 'sine', 170, 105, 0.14, 0.45 * vol, 0.003, pan, 0.45);
    } else {
      burst(t, 'bandpass', 820, 2.2, 0.5 * vol, 0.001, 0.07, pan, 0.15);
      burst(t, 'highpass', 2600, 0.7, 0.12 * vol, 0.001, 0.02, pan, 0.05);
      tone(t, 'sine', 230, 150, 0.1, 0.32 * vol, 0.002, pan, 0.15);
    }
  };
  A.tick = (pan = 0) => { // カタッ（1ミリ）
    if (!ok) return; const t = now();
    burst(t, 'bandpass', rand(2300, 3400), 3, 0.09, 0.001, 0.02, pan, 0.05);
    tone(t, 'triangle', rand(520, 640), rand(380, 430), 0.035, 0.04, 0.001, pan, 0);
  };
  A.slam = (vol = 1, pan = 0) => { // ぴしゃっ
    if (!ok) return; const t = now();
    tone(t, 'sine', 140, 40, 0.38, 0.85 * vol, 0.004, pan, 0.35);
    burst(t, 'lowpass', 900, 0.8, 0.75 * vol, 0.002, 0.25, pan, 0.4);
    for (let i = 0; i < 4; i++) {
      burst(t + 0.025 + i * rand(0.025, 0.045), 'bandpass', rand(1500, 2600), 4, 0.16 * vol * (1 - i * 0.22), 0.001, 0.035, pan, 0.2);
    }
  };
  A.soft = (vol = 0.6, pan = 0) => { // とん
    if (!ok) return; const t = now();
    tone(t, 'sine', 170, 90, 0.14, 0.4 * vol, 0.004, pan, 0.2);
    burst(t, 'lowpass', 650, 0.8, 0.3 * vol, 0.002, 0.09, pan, 0.2);
  };
  A.step = (vol = 0.5, pan = 0) => { // ふすっ（奥の足音）
    if (!ok) return; const t = now();
    tone(t, 'sine', 115, 52, 0.2, 0.55 * vol, 0.006, pan, 0.6);
    burst(t, 'lowpass', 420, 0.8, 0.4 * vol, 0.006, 0.14, pan, 0.6);
  };
  A.creak = (dur = 0.6, vol = 0.5, pan = 0) => { // ぎぃ…
    if (!ok) return; const t = now();
    const o = ac.createOscillator(); o.type = 'sawtooth';
    let tt = t; while (tt < t + dur) { o.frequency.setValueAtTime(rand(70, 150), tt); tt += rand(0.02, 0.05); }
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 5;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32 * vol, t + 0.06);
    g.gain.setValueAtTime(0.32 * vol, t + Math.max(0.07, dur - 0.1));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(bp); bp.connect(g); out(g, pan, 0.4); o.start(t); o.stop(t + dur + 0.05);
  };
  A.chime = (m = 1, vol = 1, pan = 0) => { // ちりん
    if (!ok) return; const t = now(), f = 1046 * m;
    tone(t, 'sine', f, f, 1.6, 0.16 * vol, 0.004, pan, 0.5);
    tone(t, 'sine', f * 2.76, f * 2.76, 0.7, 0.06 * vol, 0.003, pan, 0.5);
    tone(t, 'sine', f * 5.4, f * 5.4, 0.35, 0.03 * vol, 0.002, pan, 0.5);
  };
  A.roll = (dur = 0.6, pan = 0) => { // ころころ
    if (!ok) return; let t = now(); const n = 10;
    for (let i = 0; i < n; i++) {
      burst(t, 'bandpass', rand(3000, 4200), 5, 0.07 * (1 - i / n) + 0.01, 0.001, 0.015, pan, 0.1);
      t += (dur / n) * (0.6 + (i / n) * 0.8);
    }
  };
  A.squeak = (pan = 0) => { // ぷきゅ
    if (!ok) return; const t = now();
    tone(t, 'sine', 620, 1250, 0.13, 0.16, 0.01, pan, 0.1);
    tone(t + 0.12, 'sine', 1100, 800, 0.1, 0.1, 0.01, pan, 0.1);
  };
  A.pop = (pan = 0) => { // ぽっ
    if (!ok) return; const t = now();
    tone(t, 'sine', 520, 260, 0.1, 0.16, 0.004, pan, 0.1);
  };
  A.set = (o) => { Object.assign(st, o); };
  A.update = (dt) => {
    if (!ok) return;
    const t = ac.currentTime;
    roomG.gain.setTargetAtTime(st.room, t, 0.3);
    slideG.gain.setTargetAtTime(st.slide, t, 0.04);
    droneG.gain.setTargetAtTime(st.drone, t, 0.6);
    if (st.crickets > 0.02) {
      tCr -= dt; if (tCr <= 0) { chirp(st.crickets, -0.6); tCr = rand(0.5, 1.0); }
      tCr2 -= dt; if (tCr2 <= 0) { chirp(st.crickets * 0.7, 0.7); tCr2 = rand(0.7, 1.4); }
    }
    if (st.heart > 0.02) { tHeart -= dt; if (tHeart <= 0) { beat(st.heart); tHeart = 60 / st.bpm; } } else tHeart = 0.25;
    if (st.breath > 0.02) { tBreath -= dt; if (tBreath <= 0) { breath(st.breath); tBreath = rand(3.2, 4.2); } } else tBreath = 0.8;
  };
  A.pause = (on) => { if (!ac) return; try { on ? ac.suspend() : ac.resume(); } catch (e) {} };

  window.Snd = A;
})();
