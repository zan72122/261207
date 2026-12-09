'use strict';
// 音（すべて WebAudio で合成。ファイルは使わない）
(function (G) {
  const A = G.audio = {};
  let C = null, master = null, wet = null, dry = null, noiseBuf = null;
  let inflate = null;
  A.ready = false;

  A.init = function () {
    if (C) { if (C.state === 'suspended') C.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { C = new AC(); } catch (e) { return; }
    master = C.createGain(); master.gain.value = 0.9;
    const comp = C.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    master.connect(comp); comp.connect(C.destination);
    dry = C.createGain(); dry.gain.value = 1; dry.connect(master);
    // 部屋の響き（短いリバーブ）
    const conv = C.createConvolver();
    const len = Math.floor(C.sampleRate * 0.7);
    const ir = C.createBuffer(2, len, C.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2) * 0.6;
    }
    conv.buffer = ir;
    wet = C.createGain(); wet.gain.value = 0.16;
    conv.connect(wet); wet.connect(master);
    A.send = conv;
    noiseBuf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    A.ready = true;
    if (C.state === 'suspended') C.resume();
  };
  const out = (node, send) => { node.connect(dry); if (send !== false) node.connect(A.send); };
  const noise = () => { const s = C.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s; };

  // プッ！
  A.fart = function (o) {
    if (!A.ready) return;
    const t0 = C.currentTime + (o.delay || 0);
    const f = o.f || 110, dur = o.dur || 0.35, vol = o.vol === undefined ? 0.5 : o.vol, fl = o.flutter || 24;
    const osc = C.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f * 1.3, t0);
    osc.frequency.exponentialRampToValueAtTime(f, t0 + 0.035);
    let t = t0 + 0.035;
    while (t < t0 + dur) {
      const k = (t - t0) / dur;
      osc.frequency.linearRampToValueAtTime(f * (0.9 + Math.random() * 0.22) * (1 - 0.28 * k), t + 0.028);
      t += 0.028;
    }
    const osc2 = C.createOscillator(); osc2.type = 'square';
    osc2.frequency.setValueAtTime(f * 0.5, t0);
    osc2.frequency.linearRampToValueAtTime(f * 0.42, t0 + dur);
    const o2g = C.createGain(); o2g.gain.value = 0.35;
    // ぶるぶる（唇のふるえ）
    const am = C.createGain(); am.gain.value = 0.55;
    const lfo = C.createOscillator(); lfo.type = 'square';
    lfo.frequency.setValueAtTime(fl * 1.15, t0);
    lfo.frequency.linearRampToValueAtTime(fl * 0.8, t0 + dur);
    const lfoG = C.createGain(); lfoG.gain.value = 0.45;
    lfo.connect(lfoG); lfoG.connect(am.gain);
    const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 5;
    lp.frequency.setValueAtTime(f * 10, t0);
    lp.frequency.exponentialRampToValueAtTime(f * 4.5, t0 + dur);
    const env = C.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    env.gain.setValueAtTime(vol, t0 + dur * 0.55);
    env.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(am); osc2.connect(o2g); o2g.connect(am);
    am.connect(lp); lp.connect(env); out(env);
    // 息の音
    const n = noise();
    const bp = C.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 5; bp.Q.value = 1.2;
    const ng = C.createGain();
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.exponentialRampToValueAtTime(vol * 0.18, t0 + 0.02);
    ng.gain.exponentialRampToValueAtTime(0.0005, t0 + dur * 1.15);
    n.connect(bp); bp.connect(ng); out(ng);
    osc.start(t0); osc2.start(t0); lfo.start(t0); n.start(t0, Math.random());
    const end = t0 + dur * 1.2 + 0.05;
    osc.stop(end); osc2.stop(end); lfo.stop(end); n.stop(end);
  };

  // みんなで大きなプッ！（合体）
  A.bigFart = function (voices) {
    if (!A.ready) return;
    voices.forEach((v, i) => A.fart({ f: v.f, flutter: v.flutter, dur: 0.75 + i * 0.05, vol: 0.32, delay: i * 0.012 }));
    A.fart({ f: 58, flutter: 16, dur: 1.15, vol: 0.5, delay: 0.0 });
    // 空気がぬける「ぷすー」
    const t0 = C.currentTime + 0.5;
    const n = noise();
    const bp = C.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(900, t0); bp.frequency.exponentialRampToValueAtTime(300, t0 + 0.9);
    const g = C.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.08); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 1.0);
    n.connect(bp); bp.connect(g); out(g);
    n.start(t0); n.stop(t0 + 1.1);
  };

  // ふくらむ音（ゴム風船がのびる）
  A.inflateUpdate = function (level, active) {
    if (!A.ready) return;
    if (!inflate) {
      const o = C.createOscillator(); o.type = 'triangle';
      const vib = C.createOscillator(); vib.frequency.value = 7;
      const vg = C.createGain(); vg.gain.value = 12;
      vib.connect(vg); vg.connect(o.frequency);
      const bp = C.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3; bp.frequency.value = 700;
      const g = C.createGain(); g.gain.value = 0;
      const n = noise(); const nf = C.createBiquadFilter(); nf.type = 'highpass'; nf.frequency.value = 2500;
      const ng = C.createGain(); ng.gain.value = 0;
      n.connect(nf); nf.connect(ng); out(ng, false);
      o.connect(bp); bp.connect(g); out(g, false);
      o.start(); vib.start(); n.start();
      inflate = { o, g, ng, bp };
    }
    const t = C.currentTime;
    inflate.o.frequency.setTargetAtTime(180 + level * 520, t, 0.05);
    inflate.bp.frequency.setTargetAtTime(400 + level * 900, t, 0.05);
    inflate.g.gain.setTargetAtTime(active ? 0.035 + level * 0.03 : 0, t, active ? 0.04 : 0.03);
    inflate.ng.gain.setTargetAtTime(active ? 0.012 : 0, t, 0.05);
  };

  // ポンプの「きゅっ」
  A.pump = function (level) {
    if (!A.ready) return;
    const t0 = C.currentTime;
    const o = C.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(300 + level * 500, t0);
    o.frequency.exponentialRampToValueAtTime(600 + level * 700, t0 + 0.08);
    const g = C.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.12);
    o.connect(g); out(g, false);
    o.start(t0); o.stop(t0 + 0.14);
  };

  // みんなそろった合図（やさしい和音）
  A.ready3 = function () {
    if (!A.ready) return;
    const t0 = C.currentTime;
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = C.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const g = C.createGain();
      g.gain.setValueAtTime(0.0001, t0 + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.06, t0 + i * 0.06 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0005, t0 + i * 0.06 + 0.7);
      o.connect(g); out(g);
      o.start(t0 + i * 0.06); o.stop(t0 + i * 0.06 + 0.75);
    });
  };

  // 着地「ぽふっ」
  A.land = function (s, size, ob) {
    if (!A.ready) return;
    const t0 = C.currentTime;
    const hard = ob && ob.type === 'books';
    const n = noise();
    const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = hard ? 1800 : 380 + 200 * s;
    const g = C.createGain();
    const v = (0.12 + 0.3 * s) * G.clamp(size / 30, 0.4, 1.2);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, t0 + (hard ? 0.08 : 0.16));
    n.connect(lp); lp.connect(g); out(g);
    n.start(t0, Math.random()); n.stop(t0 + 0.2);
    const o = C.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(110, t0); o.frequency.exponentialRampToValueAtTime(55, t0 + 0.12);
    const og = C.createGain(); og.gain.setValueAtTime(0.0001, t0); og.gain.exponentialRampToValueAtTime(v * 0.8, t0 + 0.005); og.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.14);
    o.connect(og); out(og);
    o.start(t0); o.stop(t0 + 0.16);
  };
  A.bump = function (s) {
    if (!A.ready) return;
    const t0 = C.currentTime;
    const o = C.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(220, t0); o.frequency.exponentialRampToValueAtTime(120, t0 + 0.15);
    const g = C.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.15 * s + 0.05, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.2);
    o.connect(g); out(g);
    o.start(t0); o.stop(t0 + 0.22);
  };
  // ビーズクッション「ぼよん」
  A.boing = function (s) {
    if (!A.ready) return;
    const t0 = C.currentTime;
    const o = C.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(150, t0);
    o.frequency.exponentialRampToValueAtTime(320, t0 + 0.09);
    o.frequency.exponentialRampToValueAtTime(140, t0 + 0.35);
    const vib = C.createOscillator(); vib.frequency.value = 14;
    const vg = C.createGain(); vg.gain.value = 18; vib.connect(vg); vg.connect(o.frequency);
    const g = C.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.18 + 0.1 * s, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.4);
    o.connect(g); out(g);
    o.start(t0); vib.start(t0); o.stop(t0 + 0.42); vib.stop(t0 + 0.42);
  };
  // うれしい声（きゅっきゅっ）
  A.squeak = function (f, n) {
    if (!A.ready) return;
    n = n || 2;
    for (let i = 0; i < n; i++) {
      const t0 = C.currentTime + i * 0.11 + Math.random() * 0.02;
      const o = C.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(f, t0);
      o.frequency.exponentialRampToValueAtTime(f * 1.35, t0 + 0.04);
      o.frequency.exponentialRampToValueAtTime(f * 0.95, t0 + 0.09);
      const h = C.createOscillator(); h.type = 'sine'; h.frequency.value = f * 2.01;
      const hg = C.createGain(); hg.gain.value = 0.25;
      const g = C.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.1);
      o.connect(g); h.connect(hg); hg.connect(g); out(g);
      o.start(t0); h.start(t0); o.stop(t0 + 0.11); h.stop(t0 + 0.11);
    }
  };
  // カーテンがばさっ
  A.whoosh = function () {
    if (!A.ready) return;
    const t0 = C.currentTime;
    const n = noise();
    const bp = C.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.7;
    bp.frequency.setValueAtTime(250, t0); bp.frequency.exponentialRampToValueAtTime(1400, t0 + 0.35); bp.frequency.exponentialRampToValueAtTime(400, t0 + 1.2);
    const g = C.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.32, t0 + 0.15); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 1.3);
    n.connect(bp); bp.connect(g); out(g);
    n.start(t0); n.stop(t0 + 1.35);
  };
  // 光がさしこむ（きらきら）
  A.shine = function () {
    if (!A.ready) return;
    const notes = [1046.5, 1318.5, 1568, 2093, 1568, 2637];
    notes.forEach((f, i) => {
      const t0 = C.currentTime + 0.1 + i * 0.09;
      const o = C.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const g = C.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 1.2);
      o.connect(g); out(g);
      o.start(t0); o.stop(t0 + 1.25);
    });
  };
  // 外の小鳥
  A.bird = function () {
    if (!A.ready) return;
    const n = 2 + ((Math.random() * 4) | 0);
    const base = 2600 + Math.random() * 1400;
    const pan = C.createStereoPanner ? C.createStereoPanner() : null;
    if (pan) pan.pan.value = (Math.random() - 0.5) * 1.4;
    for (let i = 0; i < n; i++) {
      const t0 = C.currentTime + i * (0.09 + Math.random() * 0.05);
      const o = C.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(base, t0);
      o.frequency.exponentialRampToValueAtTime(base * 1.4, t0 + 0.03);
      o.frequency.exponentialRampToValueAtTime(base * 0.9, t0 + 0.07);
      const g = C.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.028, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0003, t0 + 0.08);
      o.connect(g);
      if (pan) { g.connect(pan); out(pan); } else out(g);
      o.start(t0); o.stop(t0 + 0.09);
    }
  };
  A.vibrate = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* なし */ } };
})(window.G);
