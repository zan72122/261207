/* 音：すべて WebAudio で合成（外部音源なし） */
(function () {
  'use strict';
  const G = window.G;

  let ctx = null, master = null, wet = null;
  let noiseBuf = null, pinkBuf = null;
  let amb = null, inh = null;
  let started = false;
  let flapCool = 0, dripCool = 0, chirpT = 3, tickAcc = 0, popIdx = 0;

  function makeNoise(seconds, pink) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (!pink) { d[i] = w; continue; }
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
    return b;
  }

  function noise(pink, loop) {
    const s = ctx.createBufferSource();
    s.buffer = pink ? pinkBuf : noiseBuf;
    s.loop = true;
    return s;
  }

  function panner(p) {
    if (ctx.createStereoPanner) {
      const sp = ctx.createStereoPanner();
      sp.pan.value = G.clamp(p || 0, -1, 1);
      return sp;
    }
    const g = ctx.createGain();
    return g;
  }

  function env(g, t, a, peak, d, end) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    if (end) g.gain.setValueAtTime(0, t + a + d + 0.01);
  }

  function init() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    master = ctx.createGain();
    master.gain.value = 0.85;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    // 簡易リバーブ（ベランダの反響）
    wet = ctx.createGain(); wet.gain.value = 0.22;
    const conv = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 1.1);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    conv.buffer = ir;
    wet.connect(conv); conv.connect(master);

    noiseBuf = makeNoise(2.0, false);
    pinkBuf = makeNoise(3.0, true);
    startAmbient();
    startInhale();
    started = true;
    if (ctx.state === 'suspended') ctx.resume();
  }

  function out(node, pan, rev) {
    const p = panner(pan);
    node.connect(p);
    p.connect(master);
    if (rev) {
      const r = ctx.createGain(); r.gain.value = rev;
      p.connect(r); r.connect(wet);
    }
    return p;
  }

  function startAmbient() {
    const n = noise(true);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 0.3;
    const g = ctx.createGain(); g.gain.value = 0.0;
    n.connect(lp); lp.connect(g); g.connect(master);
    n.start();
    g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2);
    amb = { g, lp };
  }

  function startInhale() {
    const n = noise(false);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 1.6;
    const g = ctx.createGain(); g.gain.value = 0;
    n.connect(bp); bp.connect(g);
    out(g, -0.55, 0.1);
    n.start();
    inh = { g, bp, phase: 0, lastPulse: 0 };
  }

  // ---- 公開イベント ----
  function sneeze(S, pan) {
    if (!ctx) return;
    const t = ctx.currentTime + 0.005;
    // 「くしゅっ」
    {
      const n = noise(false);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2600 + 1400 * S, t);
      bp.frequency.exponentialRampToValueAtTime(1500, t + 0.22);
      bp.Q.value = 0.8;
      const g = ctx.createGain();
      env(g, t, 0.008, 0.35 + 0.45 * S, 0.16 + 0.22 * S, true);
      n.connect(bp); bp.connect(g); out(g, pan, 0.4);
      n.start(t, Math.random()); n.stop(t + 0.8);
    }
    // 小さな声「ちゅっ」
    {
      const o = ctx.createOscillator(); o.type = 'triangle';
      o.frequency.setValueAtTime(900 + 200 * (1 - S), t);
      o.frequency.exponentialRampToValueAtTime(430, t + 0.13);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 2;
      const g = ctx.createGain();
      env(g, t, 0.01, 0.12 + 0.08 * S, 0.15, true);
      o.connect(bp); bp.connect(g); out(g, pan, 0.3);
      o.start(t); o.stop(t + 0.3);
    }
    // 低い「ぶわっ」
    {
      const n = noise(true);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380 + 200 * S;
      const g = ctx.createGain();
      env(g, t, 0.02, 0.25 + 0.7 * S, 0.35 + 0.3 * S, true);
      n.connect(lp); lp.connect(g); out(g, pan, 0.2);
      n.start(t, Math.random()); n.stop(t + 1.0);
    }
  }

  // 風が左から右へ吹き抜ける
  function whoosh(S, dur) {
    if (!ctx) return;
    const t = ctx.currentTime + 0.03;
    const d = dur || (0.9 + 1.1 * S);
    const n = noise(true);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.7;
    bp.frequency.setValueAtTime(260, t);
    bp.frequency.exponentialRampToValueAtTime(700 + 900 * S, t + d * 0.3);
    bp.frequency.exponentialRampToValueAtTime(300, t + d);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.25 + 0.6 * S, t + d * 0.22);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    n.connect(bp); bp.connect(g);
    const p = out(g, -0.7, 0.25);
    if (p.pan) {
      p.pan.setValueAtTime(-0.7, t);
      p.pan.linearRampToValueAtTime(0.8, t + d * 0.8);
    }
    n.start(t, Math.random()); n.stop(t + d + 0.1);
  }

  // 洗濯物のはためき「バサッ」
  function flap(amount, crisp, pan) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const n = noise(false);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass';
    f.frequency.value = crisp ? 1500 + Math.random() * 900 : 520 + Math.random() * 300;
    f.Q.value = crisp ? 0.9 : 1.2;
    const g = ctx.createGain();
    env(g, t, 0.006, Math.min(0.32, 0.05 + amount * 0.3) * (crisp ? 1 : 0.7), crisp ? 0.07 : 0.11, true);
    n.connect(f); f.connect(g); out(g, pan, 0.15);
    n.start(t, Math.random()); n.stop(t + 0.25);
  }

  // しずく「ぽちょん」
  function drip(pan) {
    if (!ctx || dripCool > 0) return;
    dripCool = 0.09;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'sine';
    const f0 = 1300 + Math.random() * 700;
    o.frequency.setValueAtTime(f0 * 0.6, t);
    o.frequency.exponentialRampToValueAtTime(f0, t + 0.035);
    o.frequency.exponentialRampToValueAtTime(f0 * 0.5, t + 0.09);
    const g = ctx.createGain();
    env(g, t, 0.004, 0.045, 0.09, true);
    o.connect(g); out(g, pan, 0.5);
    o.start(t); o.stop(t + 0.15);
  }

  // スズメ「チュン」
  function chirp(pan, vol) {
    if (!ctx) return;
    let t = ctx.currentTime;
    const notes = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < notes; i++) {
      const o = ctx.createOscillator(); o.type = 'sine';
      const base = 3400 + Math.random() * 900;
      o.frequency.setValueAtTime(base, t);
      o.frequency.linearRampToValueAtTime(base * 1.35, t + 0.025);
      o.frequency.exponentialRampToValueAtTime(base * 0.85, t + 0.07);
      const g = ctx.createGain();
      env(g, t, 0.005, 0.05 * (vol || 1), 0.07, true);
      o.connect(g); out(g, pan, 0.35);
      o.start(t); o.stop(t + 0.1);
      t += 0.11 + Math.random() * 0.06;
    }
  }

  // 羽ばたき
  function wings(pan) {
    if (!ctx) return;
    const t0 = ctx.currentTime;
    for (let i = 0; i < 5; i++) {
      const t = t0 + i * 0.055;
      const n = noise(false);
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 0.8;
      const g = ctx.createGain(); env(g, t, 0.004, 0.06, 0.04, true);
      n.connect(f); f.connect(g); out(g, pan, 0.1);
      n.start(t, Math.random()); n.stop(t + 0.08);
    }
  }

  function bell(freq, t, vol, dur, pan) {
    const partials = [[1, 1], [2.0, 0.35], [3.01, 0.18], [4.2, 0.08]];
    for (const [m, a] of partials) {
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.value = freq * m;
      const g = ctx.createGain();
      env(g, t, 0.004, vol * a, dur / (0.6 + m * 0.4), true);
      o.connect(g); out(g, pan, 0.5);
      o.start(t); o.stop(t + dur + 0.1);
    }
  }

  // パリッと乾いた瞬間
  const POP_NOTES = [1046.5, 1318.5, 1568, 2093, 2637, 3136];
  function pop(i, pan) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const n = noise(false);
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3200;
    const g = ctx.createGain(); env(g, t, 0.002, 0.22, 0.045, true);
    n.connect(hp); hp.connect(g); out(g, pan, 0.2);
    n.start(t, Math.random()); n.stop(t + 0.1);
    const n2 = noise(false);
    const hp2 = ctx.createBiquadFilter(); hp2.type = 'bandpass'; hp2.frequency.value = 5200; hp2.Q.value = 2;
    const g2 = ctx.createGain(); env(g2, t + 0.03, 0.002, 0.1, 0.03, true);
    n2.connect(hp2); hp2.connect(g2); out(g2, pan, 0.2);
    n2.start(t + 0.03, Math.random()); n2.stop(t + 0.12);
    bell(POP_NOTES[Math.min(i, POP_NOTES.length - 1)], t + 0.02, 0.12, 1.4, pan);
  }

  // ちょっと乾いた（小さなキラッ）
  function glint(pan) {
    if (!ctx) return;
    const t = ctx.currentTime;
    bell(2600 + Math.random() * 600, t, 0.03, 0.5, pan);
  }

  // 大団円：晴れ間
  function finale() {
    if (!ctx) return;
    const t = ctx.currentTime + 0.05;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    // やわらかなパッド
    for (let i = 0; i < chord.length; i++) {
      const o = ctx.createOscillator(); o.type = 'triangle';
      o.frequency.value = chord[i] / 2;
      const o2 = ctx.createOscillator(); o2.type = 'sine';
      o2.frequency.value = chord[i] * 1.003;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.05, t + 1.2);
      g.gain.linearRampToValueAtTime(0.035, t + 3.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 6.5);
      o.connect(lp); o2.connect(lp); lp.connect(g); out(g, (i - 1.5) * 0.3, 0.6);
      o.start(t); o2.start(t); o.stop(t + 6.6); o2.stop(t + 6.6);
    }
    // きらめくアルペジオ
    const arp = [1046.5, 1318.5, 1568, 2093, 1568, 2093, 2637, 3136];
    for (let i = 0; i < arp.length; i++) bell(arp[i], t + 0.3 + i * 0.13, 0.07, 2.0, -0.6 + i * 0.17);
    setTimeout(() => { chirp(-0.3, 1.2); }, 1500);
    setTimeout(() => { chirp(0.5, 1.2); }, 2100);
    setTimeout(() => { chirp(0.1, 1.0); }, 2900);
  }

  // 綿毛がやってくる気配
  function fluff(pan) {
    if (!ctx) return;
    const t = ctx.currentTime;
    bell(1760, t, 0.025, 0.8, pan);
    bell(2349, t + 0.12, 0.02, 0.8, pan);
  }

  function update(dt, info) {
    if (!ctx) return;
    flapCool -= dt; dripCool -= dt; chirpT -= dt;
    const now = ctx.currentTime;
    // 環境の風
    if (amb) {
      const target = 0.045 + Math.min(0.12, info.gust * 0.12);
      amb.g.gain.setTargetAtTime(target, now, 0.25);
      amb.lp.frequency.setTargetAtTime(380 + info.gust * 500, now, 0.25);
    }
    // 吸い込み「は…は…」
    if (inh) {
      const b = info.build;
      inh.phase += dt * (2.4 + b * 1.6);
      const pulse = 0.4 + 0.6 * Math.pow(Math.max(0, Math.sin(inh.phase * Math.PI * 2)), 2);
      inh.g.gain.setTargetAtTime(b > 0.01 ? b * 0.2 * pulse : 0, now, 0.03);
      inh.bp.frequency.setTargetAtTime(700 + b * 1500, now, 0.05);
    }
    // バサバサ
    if (info.flapEnergy > 0.05 && flapCool <= 0) {
      flap(info.flapEnergy, info.crisp, info.flapPan);
      flapCool = 0.06 + Math.random() * 0.1 + Math.max(0, 0.3 - info.flapEnergy * 0.3);
    }
    // 風車のカラカラ
    const om = Math.abs(info.pinOmega);
    if (om > 2) {
      tickAcc += om * dt / (Math.PI / 2);
      if (tickAcc >= 1) {
        tickAcc = tickAcc % 1;
        const t = now;
        const n = noise(false);
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400 + Math.random() * 600; f.Q.value = 3;
        const g = ctx.createGain(); env(g, t, 0.001, Math.min(0.06, om * 0.003), 0.015, true);
        n.connect(f); f.connect(g); out(g, 0.8, 0.05);
        n.start(t, Math.random()); n.stop(t + 0.05);
      }
    }
    // ときどき遠くのスズメ
    if (chirpT <= 0) {
      chirpT = 4 + Math.random() * 7;
      if (info.birdsHome) chirp(Math.random() * 1.4 - 0.7, 0.55);
    }
  }

  function pause(hidden) {
    if (!ctx) return;
    if (hidden) ctx.suspend(); else ctx.resume();
  }

  G.Audio = {
    pause, init, update, sneeze, whoosh, flap, drip, chirp, wings, pop, glint, finale, fluff,
    get ready() { return !!ctx && started; },
  };
})();
