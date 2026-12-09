/* ひと蹴りキックボード — 音（すべてその場で合成） */
'use strict';
(function () {
  const KB = window.KB;
  const M = KB.M;
  const Au = (KB.Audio = { ok: false });
  let ctx = null;
  let master;
  let worldBus;
  let worldLP;
  let playerBus;
  let noiseBuf;
  let windGain;
  let windBP;
  let rollGain;
  let rollLP;
  let flapGain;
  let lapGain;
  let lastWhoosh = 0;
  let lastChime = 0;

  function makeNoise(sec) {
    const n = Math.floor(ctx.sampleRate * sec);
    const b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      // 少し低めのノイズ
      last = last * 0.55 + w * 0.45;
      d[i] = last * 1.6;
    }
    return b;
  }

  function loopNoise() {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    s.loopStart = Math.random();
    s.start(0, Math.random() * 2);
    return s;
  }

  function panner(p) {
    if (ctx.createStereoPanner) {
      const n = ctx.createStereoPanner();
      n.pan.value = M.clamp(p || 0, -1, 1);
      return n;
    }
    return ctx.createGain();
  }

  Au.init = function () {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    master.connect(comp);
    comp.connect(ctx.destination);
    worldLP = ctx.createBiquadFilter();
    worldLP.type = 'lowpass';
    worldLP.frequency.value = 12000;
    worldLP.Q.value = 0.5;
    worldBus = ctx.createGain();
    worldBus.connect(worldLP);
    worldLP.connect(master);
    playerBus = ctx.createGain();
    playerBus.gain.value = 0.9;
    playerBus.connect(master);
    noiseBuf = makeNoise(3);

    // 風
    const wn = loopNoise();
    windBP = ctx.createBiquadFilter();
    windBP.type = 'bandpass';
    windBP.frequency.value = 500;
    windBP.Q.value = 0.6;
    windGain = ctx.createGain();
    windGain.gain.value = 0.0;
    wn.connect(windBP);
    windBP.connect(windGain);
    windGain.connect(worldBus);
    // 車輪の転がる音
    const rn = loopNoise();
    rollLP = ctx.createBiquadFilter();
    rollLP.type = 'lowpass';
    rollLP.frequency.value = 700;
    rollGain = ctx.createGain();
    rollGain.gain.value = 0;
    rn.connect(rollLP);
    rollLP.connect(rollGain);
    rollGain.connect(playerBus);
    // 羽音
    const fn = loopNoise();
    const fbp = ctx.createBiquadFilter();
    fbp.type = 'bandpass';
    fbp.frequency.value = 1100;
    fbp.Q.value = 0.7;
    flapGain = ctx.createGain();
    flapGain.gain.value = 0;
    fn.connect(fbp);
    fbp.connect(flapGain);
    flapGain.connect(worldBus);
    // 池の水音
    const ln = loopNoise();
    const lbp = ctx.createBiquadFilter();
    lbp.type = 'lowpass';
    lbp.frequency.value = 380;
    lapGain = ctx.createGain();
    lapGain.gain.value = 0;
    ln.connect(lbp);
    lbp.connect(lapGain);
    lapGain.connect(worldBus);
    Au.ok = true;
  };

  // 毎フレーム：時間の速さで世界の音がこもる
  Au.frame = function (st, girlSpeed, flap, nearPond) {
    if (!Au.ok) return;
    const t = ctx.currentTime;
    const ts = st.ts;
    const f = 380 + 15000 * Math.pow(Math.min(1, ts), 1.6);
    worldLP.frequency.setTargetAtTime(f, t, 0.05);
    const w = 0.05 + 0.07 * Math.min(1.6, ts) + 0.03 * (0.5 + 0.5 * M.noise(st.worldTime * 0.5));
    windGain.gain.setTargetAtTime(w, t, 0.1);
    windBP.frequency.setTargetAtTime(380 + 380 * Math.min(2, ts), t, 0.1);
    rollGain.gain.setTargetAtTime(Math.min(0.16, girlSpeed * 0.1), t, 0.05);
    rollLP.frequency.setTargetAtTime(300 + girlSpeed * 700, t, 0.05);
    const fl = flap[0] * (0.55 + 0.45 * Math.max(0, Math.sin(flap[1])));
    flapGain.gain.setTargetAtTime(fl * 0.5, t, 0.015);
    lapGain.gain.setTargetAtTime(nearPond * 0.06, t, 0.3);
  };

  function envGain(t0, a, d, peak, bus) {
    const gn = ctx.createGain();
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.exponentialRampToValueAtTime(peak, t0 + a);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
    gn.connect(bus);
    return gn;
  }

  function noiseHit(t0, dur, freq, q, peak, bus, type, pan) {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type || 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    const p = panner(pan);
    const gn = envGain(t0, Math.min(0.01, dur * 0.2), dur, peak, p);
    p.connect(bus);
    s.connect(f);
    f.connect(gn);
    s.start(t0, Math.random() * 2, dur + 0.05);
  }

  // 足で地面をける「ザッ」
  Au.kick = function (strength) {
    if (!Au.ok) return;
    const t = ctx.currentTime;
    noiseHit(t, 0.13 + 0.05 * strength, 900 + Math.random() * 400, 0.9, 0.22 * strength, playerBus, 'bandpass', -0.2);
    noiseHit(t + 0.02, 0.09, 2600, 1.2, 0.05, playerBus, 'bandpass', -0.2);
  };
  // 道のブロックの継ぎ目「カタン」
  Au.joint = function (speed) {
    if (!Au.ok) return;
    const t = ctx.currentTime;
    const v = Math.min(1, speed) * 0.05;
    noiseHit(t, 0.025, 2200, 2, v, playerBus, 'bandpass', 0);
    noiseHit(t + 0.06 / Math.max(0.4, speed), 0.025, 1900, 2, v * 0.8, playerBus, 'bandpass', 0);
  };
  // 落ち葉のカサカサ
  Au.crunch = function (amount) {
    if (!Au.ok) return;
    const t = ctx.currentTime;
    const n = 4 + Math.floor(amount * 6);
    for (let i = 0; i < n; i++) {
      noiseHit(t + Math.random() * 0.25, 0.03 + Math.random() * 0.04, 3000 + Math.random() * 3000, 1.5, 0.06 * amount, worldBus, 'bandpass', (Math.random() - 0.5) * 0.6);
    }
  };
  // 水しぶき
  Au.splash = function (amount, pan) {
    if (!Au.ok) return;
    const t = ctx.currentTime;
    noiseHit(t, 0.35 + amount * 0.25, 1300, 0.6, 0.28 * amount, worldBus, 'bandpass', pan);
    noiseHit(t, 0.18, 500, 0.8, 0.18 * amount, worldBus, 'lowpass', pan);
    for (let i = 0; i < 5; i++) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      const t0 = t + 0.05 + Math.random() * 0.4;
      const f0 = 900 + Math.random() * 1600;
      o.frequency.setValueAtTime(f0, t0);
      o.frequency.exponentialRampToValueAtTime(f0 * 1.8, t0 + 0.05);
      const p = panner(pan);
      const gn = envGain(t0, 0.004, 0.06, 0.05 * amount, p);
      p.connect(worldBus);
      o.connect(gn);
      o.start(t0);
      o.stop(t0 + 0.1);
    }
  };
  // マガモの「グワッ」
  Au.quack = function (pitch, pan, vol) {
    if (!Au.ok) return;
    const t = ctx.currentTime;
    const n = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const t0 = t + i * (0.19 + Math.random() * 0.05);
      const dur = 0.15 + Math.random() * 0.04;
      const f0 = 330 * pitch * (1 - i * 0.06);
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f0 * 1.2, t0);
      o.frequency.exponentialRampToValueAtTime(f0, t0 + dur * 0.35);
      o.frequency.exponentialRampToValueAtTime(f0 * 0.78, t0 + dur);
      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.value = 1150;
      f1.Q.value = 3;
      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.value = 2400;
      f2.Q.value = 5;
      const p = panner(pan);
      const gn = envGain(t0, 0.015, dur, 0.5 * (vol || 1), p);
      p.connect(worldBus);
      o.connect(f1);
      o.connect(f2);
      f1.connect(gn);
      f2.connect(gn);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
      noiseHit(t0, dur * 0.8, 1600, 2, 0.05 * (vol || 1), worldBus, 'bandpass', pan);
    }
  };
  // 小鳥のさえずり（遠く）
  Au.chirp = function (pitchF) {
    if (!Au.ok) return;
    const t = ctx.currentTime;
    const n = 2 + Math.floor(Math.random() * 3);
    const base = (3200 + Math.random() * 1600) * pitchF;
    const pan = (Math.random() - 0.5) * 1.4;
    for (let i = 0; i < n; i++) {
      const t0 = t + i * 0.11;
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(base * 1.15, t0);
      o.frequency.exponentialRampToValueAtTime(base * 0.85, t0 + 0.07);
      const p = panner(pan);
      const gn = envGain(t0, 0.006, 0.07, 0.035, p);
      p.connect(worldBus);
      o.connect(gn);
      o.start(t0);
      o.stop(t0 + 0.1);
    }
  };
  // 時間がゆっくりに／はやくに なる気配
  Au.whoosh = function (down) {
    if (!Au.ok) return;
    const t = ctx.currentTime;
    if (t - lastWhoosh < 0.6) return;
    lastWhoosh = t;
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.2;
    const a = down ? 1400 : 300;
    const b = down ? 200 : 1600;
    f.frequency.setValueAtTime(a, t);
    f.frequency.exponentialRampToValueAtTime(b, t + 0.6);
    const gn = envGain(t, 0.12, 0.55, 0.12, playerBus);
    s.connect(f);
    f.connect(gn);
    s.start(t, Math.random(), 0.8);
  };
  // 世界が止まったときの、小さなきらめき
  Au.chime = function () {
    if (!Au.ok) return;
    const t = ctx.currentTime;
    if (t - lastChime < 2.2) return;
    lastChime = t;
    const notes = [1568, 2093, 2637];
    notes.forEach((fr, i) => {
      const t0 = t + i * 0.09;
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = fr;
      const gn = envGain(t0, 0.005, 1.4, 0.05, playerBus);
      o.connect(gn);
      o.start(t0);
      o.stop(t0 + 1.5);
    });
  };
  // 風がひと吹き（場面がかわる）
  Au.gust = function () {
    if (!Au.ok) return;
    const t = ctx.currentTime;
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.7;
    f.frequency.setValueAtTime(300, t);
    f.frequency.exponentialRampToValueAtTime(1400, t + 0.9);
    f.frequency.exponentialRampToValueAtTime(400, t + 2.2);
    const gn = ctx.createGain();
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(0.3, t + 0.7);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    gn.connect(master);
    s.connect(f);
    f.connect(gn);
    s.start(t, 0, 2.5);
    Au.crunch(1.2);
  };
})();
