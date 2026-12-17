'use strict';
// ============================================================
//  SND : すべて Web Audio で合成（外部ファイルなし）
// ============================================================
const SND = (() => {
  let ctx = null, bus = null, comp = null, revIn = null, noiseBuf = null, brownBuf = null;
  let roomG = null, roomSrc = null, shimG = null, shimSrc = null, shimF = null;
  const S = {};
  const R = (a, b) => a + Math.random() * (b - a);

  S.ok = () => !!ctx;
  S.now = () => (ctx ? ctx.currentTime : 0);
  S.running = () => !!ctx && ctx.state === 'running';
  S.ctx = () => ctx;

  function makeNoise(sec) {
    const len = Math.floor(ctx.sampleRate * sec);
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function makeBrown(sec) {
    const len = Math.floor(ctx.sampleRate * sec);
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 3.2;
    }
    return b;
  }
  function makeIR(sec, decay) {
    const len = Math.floor(ctx.sampleRate * sec);
    const b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) {
        const k = i / len;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, decay) * (i < 200 ? i / 200 : 1);
      }
    }
    return b;
  }

  S.init = () => {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { try { ctx = new AC(); } catch (e2) { ctx = null; return false; } }
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12; comp.knee.value = 8; comp.ratio.value = 8;
    comp.attack.value = 0.004; comp.release.value = 0.35;
    const master = ctx.createGain(); master.gain.value = 0.95;
    bus = ctx.createGain(); bus.gain.value = 1;
    bus.connect(comp); comp.connect(master); master.connect(ctx.destination);
    const rev = ctx.createConvolver(); rev.buffer = makeIR(2.8, 2.6);
    revIn = ctx.createGain(); revIn.gain.value = 0.55;
    revIn.connect(rev); rev.connect(comp);
    musDry = ctx.createGain(); musDry.gain.value = 0.45; musDry.connect(bus);
    musWet = ctx.createGain(); musWet.gain.value = 0.45; musWet.connect(revIn);
    noiseBuf = makeNoise(2.5);
    brownBuf = makeBrown(3);
    // 会場の空気（しーん…の音）
    roomSrc = ctx.createBufferSource(); roomSrc.buffer = brownBuf; roomSrc.loop = true;
    const rlp = ctx.createBiquadFilter(); rlp.type = 'lowpass'; rlp.frequency.value = 380;
    roomG = ctx.createGain(); roomG.gain.value = 0.0;
    roomSrc.connect(rlp); rlp.connect(roomG); roomG.connect(bus); roomSrc.start();
    // シンバルのふるえ（シャリシャリ）
    shimSrc = ctx.createBufferSource(); shimSrc.buffer = noiseBuf; shimSrc.loop = true;
    shimF = ctx.createBiquadFilter(); shimF.type = 'bandpass'; shimF.frequency.value = 7500; shimF.Q.value = 1.4;
    shimG = ctx.createGain(); shimG.gain.value = 0;
    shimSrc.connect(shimF); shimF.connect(shimG); shimG.connect(bus); shimSrc.start();
    return true;
  };

  let primed = false;
  S.unlock = () => {
    if (!S.init()) return;
    if (ctx.state === 'running' && primed) return;
    if (ctx.state !== 'running') { try { const pr = ctx.resume(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {} }
    primed = true;
    try {
      const b = ctx.createBuffer(1, 1, 22050);
      const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
    } catch (e) {}
  };
  S.suspend = () => { if (ctx && ctx.state === 'running') ctx.suspend(); };
  S.resume = () => { if (ctx && ctx.state !== 'running') ctx.resume(); };

  // ---------- ルーティング ----------
  let route = null, musDry = null, musWet = null;
  function out(node, wet, pan) {
    let n = node;
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
      n.connect(p); n = p;
    }
    n.connect(route ? musDry : bus);
    if (wet > 0) { const g = ctx.createGain(); g.gain.value = wet; n.connect(g); g.connect(route ? musWet : revIn); }
  }
  function noiseSrc(t, dur, off) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const o = off !== undefined ? off : Math.random() * 1.5;
    s.start(t, o, dur + 0.05);
    return s;
  }
  function stopAll(list, t) { list.forEach(o => { try { o.stop(t); } catch (e) {} }); }

  // ---------- 楽器 ----------
  // 弦（ヴァイオリン・チェロ）
  S.str = (f, t, dur, vel, pan, bright, atk) => {
    if (!ctx) return;
    bright = bright === undefined ? 1 : bright;
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.value = Math.min(12000, 900 + 1700 * bright + f * 0.8); lp.Q.value = 0.6;
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    o1.type = 'sawtooth'; o2.type = 'sawtooth';
    o1.frequency.value = f; o2.frequency.value = f; o1.detune.value = -8; o2.detune.value = 7;
    const lfo = ctx.createOscillator(); lfo.frequency.value = R(5, 6);
    const lg = ctx.createGain(); lg.gain.value = f * 0.0045;
    lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
    o1.connect(lp); o2.connect(lp); lp.connect(g);
    const a = atk || Math.min(0.06, dur * 0.3);
    const pk = vel * 0.1;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pk, t + a);
    g.gain.setTargetAtTime(pk * 0.8, t + a, 0.2);
    g.gain.setValueAtTime(pk * 0.8, t + dur);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.3);
    out(g, 0.4, pan || 0);
    [o1, o2, lfo].forEach(o => { o.start(t); o.stop(t + dur + 0.35); });
  };
  // ピチカート
  S.pizz = (f, t, vel, pan) => {
    if (!ctx) return;
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2;
    const g = ctx.createGain(), g2 = ctx.createGain(); g2.gain.value = 0.3;
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.35, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    out(g, 0.3, pan || 0);
    o.start(t); o2.start(t); o.stop(t + 0.4); o2.stop(t + 0.4);
  };
  // 金管
  S.brass = (f, t, dur, vel, pan, bright) => {
    if (!ctx) return;
    bright = bright === undefined ? 1 : bright;
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = f; o2.detune.value = 5;
    const g2 = ctx.createGain(); g2.gain.value = 0.25;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.5;
    const top = Math.min(9000, 1400 + 2600 * bright);
    lp.frequency.setValueAtTime(350, t);
    lp.frequency.linearRampToValueAtTime(top, t + 0.05);
    lp.frequency.setTargetAtTime(top * 0.6, t + 0.06, 0.15);
    const g = ctx.createGain();
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g);
    const pk = vel * 0.11;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pk, t + 0.03);
    g.gain.setTargetAtTime(pk * 0.75, t + 0.04, 0.12);
    g.gain.setValueAtTime(pk * 0.75, t + dur);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.2);
    out(g, 0.35, pan || 0);
    o.start(t); o2.start(t); o.stop(t + dur + 0.25); o2.stop(t + dur + 0.25);
  };
  // フルート
  S.flute = (f, t, dur, vel, pan) => {
    if (!ctx) return;
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2;
    const g2 = ctx.createGain(); g2.gain.value = 0.12;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 5; const lg = ctx.createGain(); lg.gain.value = f * 0.006;
    lfo.connect(lg); lg.connect(o.frequency);
    const g = ctx.createGain();
    o.connect(g); o2.connect(g2); g2.connect(g);
    const pk = vel * 0.12;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pk, t + 0.04);
    g.gain.setValueAtTime(pk * 0.85, t + dur);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.15);
    // 息
    const n = noiseSrc(t, dur + 0.1);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 4;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(vel * 0.03, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.1);
    n.connect(bp); bp.connect(ng); ng.connect(g);
    out(g, 0.4, pan || 0);
    [o, o2, lfo].forEach(x => { x.start(t); x.stop(t + dur + 0.2); });
  };
  // ティンパニ
  S.timp = (f, t, vel, pan) => {
    if (!ctx) return;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 1.51;
    const g = ctx.createGain(), g2 = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.6, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    g2.gain.setValueAtTime(vel * 0.15, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g); o2.connect(g2); g2.connect(g);
    const n = noiseSrc(t, 0.1);
    const bp = ctx.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 600;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(vel * 0.5, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    n.connect(bp); bp.connect(ng); ng.connect(g);
    out(g, 0.3, pan || -0.4);
    o.start(t); o2.start(t); o.stop(t + 1.4); o2.stop(t + 0.6);
  };
  S.timpRoll = (f, t, dur, v0, v1) => {
    const step = 0.055;
    const n = Math.floor(dur / step);
    for (let i = 0; i < n; i++) {
      const k = i / Math.max(1, n - 1);
      S.timp(f, t + i * step + R(-0.006, 0.006), (v0 + (v1 - v0) * k) * R(0.85, 1), -0.4);
    }
  };
  // シンバル
  S.crash = (t, vel, len) => {
    if (!ctx) return;
    len = len || 2;
    const g = ctx.createGain();
    const n = noiseSrc(t, len + 0.1, 0);
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3500;
    const pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 6000; pk.gain.value = 6;
    n.connect(hp); hp.connect(pk); pk.connect(g);
    const ratios = [2, 3, 4.16, 5.43, 6.79, 8.21];
    const mg = ctx.createGain(); mg.gain.value = 0.18;
    const mhp = ctx.createBiquadFilter(); mhp.type = 'highpass'; mhp.frequency.value = 5000;
    const os = ratios.map(r => { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = 310 * r; o.connect(mhp); return o; });
    mhp.connect(mg); mg.connect(g);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.55, t + 0.003);
    g.gain.exponentialRampToValueAtTime(vel * 0.18, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    out(g, 0.5, 0.15);
    os.forEach(o => { o.start(t); o.stop(t + len + 0.05); });
  };
  // トライアングル
  S.tri = (t, vel) => {
    if (!ctx) return;
    const g = ctx.createGain();
    [1, 2.76, 5.4, 8.93].forEach((r, i) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 1320 * r;
      const og = ctx.createGain(); og.gain.value = [0.5, 0.25, 0.15, 0.08][i];
      o.connect(og); og.connect(g); o.start(t); o.stop(t + 2.2);
    });
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.16, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);
    out(g, 0.4, 0.3);
  };
  // 大太鼓
  S.bdrum = (t, vel) => {
    if (!ctx) return;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.2);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.9, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    o.connect(g); out(g, 0.25, 0.3);
    o.start(t); o.stop(t + 1.2);
  };
  // 地ひびき（ものすごく待たせたとき）
  S.boom = (t, vel) => {
    if (!ctx) return;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(60, t); o.frequency.exponentialRampToValueAtTime(32, t + 1.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    o.connect(g); out(g, 0.1, 0);
    o.start(t); o.stop(t + 2.3);
  };
  // 指揮棒コンコン
  S.tap = (t) => {
    if (!ctx) return;
    t = t || ctx.currentTime;
    const n = noiseSrc(t, 0.05);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 6;
    const g = ctx.createGain(); g.gain.setValueAtTime(1.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    n.connect(bp); bp.connect(g);
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 1900;
    const og = ctx.createGain(); og.gain.setValueAtTime(0.12, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    o.connect(og); og.connect(g);
    out(g, 0.3, 0);
    o.start(t); o.stop(t + 0.06);
  };

  // ---------- 人の音 ----------
  // せき「ゴホン」 muffled=口をおさえてガマン
  S.cough = (t, vel, pan, muffled) => {
    if (!ctx) return;
    t = t || ctx.currentTime;
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = muffled ? 420 : 2600;
    lp.connect(g);
    const f0 = R(110, 190);
    // ゴッ
    const n1 = noiseSrc(t, 0.14);
    const bp1 = ctx.createBiquadFilter(); bp1.type = 'bandpass'; bp1.frequency.value = R(700, 1100); bp1.Q.value = 1.1;
    const e1 = ctx.createGain(); e1.gain.setValueAtTime(0.0001, t); e1.gain.linearRampToValueAtTime(muffled ? 0.5 : 0.9, t + 0.008);
    e1.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    n1.connect(bp1); bp1.connect(e1); e1.connect(lp);
    const v1 = ctx.createOscillator(); v1.type = 'sawtooth';
    v1.frequency.setValueAtTime(f0 * 1.2, t); v1.frequency.exponentialRampToValueAtTime(f0, t + 0.1);
    const vb = ctx.createBiquadFilter(); vb.type = 'bandpass'; vb.frequency.value = 650; vb.Q.value = 2;
    const ve = ctx.createGain(); ve.gain.setValueAtTime(0.0001, t); ve.gain.linearRampToValueAtTime(0.35, t + 0.01);
    ve.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    v1.connect(vb); vb.connect(ve); ve.connect(lp);
    v1.start(t); v1.stop(t + 0.15);
    // ホン
    const t2 = t + R(0.15, 0.2);
    const v2 = ctx.createOscillator(); v2.type = 'sawtooth';
    v2.frequency.setValueAtTime(f0, t2); v2.frequency.exponentialRampToValueAtTime(f0 * 0.8, t2 + 0.2);
    const vb2 = ctx.createBiquadFilter(); vb2.type = 'lowpass'; vb2.frequency.value = 520;
    const ve2 = ctx.createGain(); ve2.gain.setValueAtTime(0.0001, t2); ve2.gain.linearRampToValueAtTime(0.45, t2 + 0.02);
    ve2.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.22);
    v2.connect(vb2); vb2.connect(ve2); ve2.connect(lp);
    v2.start(t2); v2.stop(t2 + 0.25);
    g.gain.value = vel * (muffled ? 0.35 : 0.55);
    out(g, 0.35, pan || 0);
  };
  // くしゃみ
  S.sneeze = (t, vel, pan) => {
    if (!ctx) return;
    t = t || ctx.currentTime;
    const n = noiseSrc(t, 0.35);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(1800, t); bp.frequency.exponentialRampToValueAtTime(4200, t + 0.25);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.7, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    n.connect(bp); bp.connect(g);
    out(g, 0.3, pan || 0);
  };
  // ひそひそ話
  S.whisper = (vel, pan, n) => {
    if (!ctx) return;
    const t0 = ctx.currentTime + 0.01;
    n = n || Math.floor(R(3, 7));
    const g = ctx.createGain(); g.gain.value = vel * 2;
    let t = t0;
    for (let i = 0; i < n; i++) {
      const d = R(0.06, 0.13);
      const s = noiseSrc(t, d + 0.05);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = R(2200, 5200); bp.Q.value = R(2, 5);
      const e = ctx.createGain();
      e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(R(0.15, 0.35), t + 0.02);
      e.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(bp); bp.connect(e); e.connect(g);
      t += d + R(0.02, 0.1);
    }
    out(g, 0.25, pan || 0);
  };
  // ぼそぼそ声（低いざわざわ）
  S.mumble = (vel, pan) => {
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    const dur = R(0.5, 1.1);
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    const f0 = R(120, 260); o.frequency.setValueAtTime(f0, t);
    const syl = Math.floor(dur / 0.14);
    for (let i = 0; i < syl; i++) o.frequency.linearRampToValueAtTime(f0 * R(0.85, 1.2), t + (i + 1) * 0.14);
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = R(500, 800); f1.Q.value = 3;
    const am = ctx.createGain(); am.gain.value = 0;
    for (let i = 0; i < syl; i++) {
      const ts = t + i * 0.14;
      am.gain.setValueAtTime(0.0001, ts);
      am.gain.linearRampToValueAtTime(R(0.3, 1), ts + 0.04);
      am.gain.linearRampToValueAtTime(0.05, ts + 0.12);
    }
    const g = ctx.createGain(); g.gain.value = vel * 0.5;
    o.connect(f1); f1.connect(am); am.connect(g);
    out(g, 0.3, pan || 0);
    o.start(t); o.stop(t + dur + 0.05);
  };
  // おなか「ぐぅ〜」
  S.tummy = (vel, pan) => {
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(85, t); o.frequency.linearRampToValueAtTime(70, t + 0.5);
    o.frequency.linearRampToValueAtTime(110, t + 0.7); o.frequency.linearRampToValueAtTime(60, t + 1.1);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 14; const lg = ctx.createGain(); lg.gain.value = 18;
    lfo.connect(lg); lg.connect(o.frequency);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.08, t + 0.1);
    g.gain.setValueAtTime(vel * 0.08, t + 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    o.connect(lp); lp.connect(g); out(g, 0.15, pan || 0);
    o.start(t); lfo.start(t); o.stop(t + 1.25); lfo.stop(t + 1.25);
  };
  // ごくり
  S.gulp = (vel) => {
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(700, t); o.frequency.exponentialRampToValueAtTime(180, t + 0.09);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.5, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g); out(g, 0.2, 0);
    o.start(t); o.stop(t + 0.14);
  };
  // 汗のしずく「ぴちょん」
  S.drip = (vel, pan) => {
    if (!ctx) return;
    const t = ctx.currentTime + 0.005;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(2600, t + 0.06);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.25, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    o.connect(g); out(g, 0.4, pan || 0);
    o.start(t); o.stop(t + 0.15);
  };
  // 時計チクタク
  S.tick = (vel, pan) => {
    if (!ctx) return;
    const t = ctx.currentTime + 0.005;
    const n = noiseSrc(t, 0.02);
    const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 4200; hp.Q.value = 8;
    const g = ctx.createGain(); g.gain.setValueAtTime(vel * 7, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
    n.connect(hp); hp.connect(g); out(g, 0.1, pan || 0);
  };
  // いすのギィ
  S.creak = (vel, pan) => {
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    const f = R(160, 230);
    o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.5, t + 0.28);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 9;
    const am = ctx.createGain(); am.gain.value = 0;
    for (let i = 0; i < 9; i++) { am.gain.setValueAtTime(R(0.3, 1), t + i * 0.032); am.gain.setValueAtTime(0.05, t + i * 0.032 + 0.012); }
    const g = ctx.createGain(); g.gain.setValueAtTime(vel * 0.7, t); g.gain.linearRampToValueAtTime(0.0001, t + 0.3);
    o.connect(bp); bp.connect(am); am.connect(g); out(g, 0.3, pan || 0);
    o.start(t); o.stop(t + 0.32);
  };
  // チューバのうっかり「ぷぅ」
  S.oops = (vel) => {
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(62, t); o.frequency.linearRampToValueAtTime(66, t + 0.15); o.frequency.linearRampToValueAtTime(52, t + 0.55);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 7; const lg = ctx.createGain(); lg.gain.value = 2.5;
    lfo.connect(lg); lg.connect(o.frequency);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 3;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.22, t + 0.04);
    g.gain.setValueAtTime(vel * 0.19, t + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(lp); lp.connect(g); out(g, 0.3, 0.3);
    o.start(t); lfo.start(t); o.stop(t + 0.62); lfo.stop(t + 0.62);
  };
  // ねこ「にゃ」
  S.meow = (vel) => {
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(780, t + 0.12); o.frequency.linearRampToValueAtTime(560, t + 0.4);
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 5;
    f1.frequency.setValueAtTime(900, t); f1.frequency.linearRampToValueAtTime(1800, t + 0.15); f1.frequency.linearRampToValueAtTime(1100, t + 0.4);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.5, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    o.connect(f1); f1.connect(g); out(g, 0.3, 0);
    o.start(t); o.stop(t + 0.45);
  };
  // ボールにさわった「むにゅ」
  S.squish = (vel) => {
    if (!ctx) return;
    const t = ctx.currentTime + 0.005;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(260, t + 0.12);
    const o2 = ctx.createOscillator(); o2.type = 'triangle';
    o2.frequency.setValueAtTime(780, t); o2.frequency.exponentialRampToValueAtTime(390, t + 0.12);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.3, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g); o2.connect(g); out(g, 0.25, 0);
    o.start(t); o2.start(t); o.stop(t + 0.18); o2.stop(t + 0.18);
  };
  // 拍手
  S.applause = (t, dur, dens, vel) => {
    if (!ctx) return;
    const n = Math.floor(dur * dens);
    for (let i = 0; i < n; i++) {
      const k = Math.pow(Math.random(), 1.4);
      const tc = t + k * dur;
      const amp = vel * (1 - k * 0.85) * R(0.4, 1);
      const s = noiseSrc(tc, 0.03);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = R(900, 2600); bp.Q.value = R(0.8, 2);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, tc); g.gain.linearRampToValueAtTime(amp * 1.1, tc + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, tc + R(0.015, 0.03));
      s.connect(bp); bp.connect(g); out(g, 0.35, R(-0.9, 0.9));
    }
  };
  // 歓声「わぁー」
  S.cheer = (t, dur, nv, vel) => {
    if (!ctx) return;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.3, t + 0.25);
    g.gain.setValueAtTime(vel * 0.3, t + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 820; f1.Q.value = 2;
    const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1300; f2.Q.value = 3;
    f1.connect(g); f2.connect(g);
    for (let i = 0; i < nv; i++) {
      const o = ctx.createOscillator(); o.type = 'sawtooth';
      const f = R(190, 360), ts = t + R(0, 0.25);
      o.frequency.setValueAtTime(f * 0.9, ts); o.frequency.linearRampToValueAtTime(f * 1.12, ts + 0.3);
      o.frequency.linearRampToValueAtTime(f * 0.85, t + dur);
      const og = ctx.createGain(); og.gain.value = 0.08;
      o.connect(og); og.connect(f1); og.connect(f2);
      o.start(ts); o.stop(t + dur + 0.05);
    }
    out(g, 0.5, 0);
  };
  // ルームトーン・シンバルふるえ（毎フレーム呼ぶ）
  S.setRoom = (v) => { if (roomG) roomG.gain.setTargetAtTime(v, ctx.currentTime, 0.3); };
  S.setShimmer = (v) => { if (shimG) { shimG.gain.setTargetAtTime(v, ctx.currentTime, 0.03); } };

  // ---------- 曲 ----------
  const N = {};
  (() => {
    const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    for (let o = 1; o <= 7; o++) names.forEach((n, i) => { N[n + o] = 440 * Math.pow(2, (i - 9) / 12 + (o - 4)); });
  })();
  S.N = N;
  S.BEAT = 60 / 138;

  // フレーズ：[拍, 長さ(拍), 音名]
  const PHRASES = [
    { mel: [[0, .5, 'G4'], [.5, .5, 'C5'], [1, 1, 'E5'], [2, .5, 'D5'], [2.5, .5, 'C5'], [3, 1, 'D5'],
            [4, .5, 'E5'], [4.5, .5, 'F5'], [5, .5, 'G5'], [5.5, .5, 'A5']],
      bass: [[0, 'C3'], [1, 'G2'], [2, 'G2'], [3, 'B2'], [4, 'C3'], [5, 'F2']],
      chords: [[0, 2, ['E4', 'G4']], [2, 2, ['D4', 'F4']], [4, 1, ['E4', 'G4']], [5, 1, ['F4', 'A4']]] },
    { mel: [[0, .5, 'C5'], [.5, .5, 'C5'], [1, .5, 'G4'], [1.5, .5, 'G4'], [2, .5, 'A4'], [2.5, .5, 'B4'], [3, 1, 'C5'],
            [4, .5, 'E5'], [4.5, .5, 'D5'], [5, .5, 'E5'], [5.5, .5, 'F5']],
      bass: [[0, 'C3'], [1, 'E2'], [2, 'F2'], [3, 'C3'], [4, 'A2'], [5, 'D3']],
      chords: [[0, 2, ['E4', 'G4']], [2, 1, ['F4', 'A4']], [3, 1, ['E4', 'G4']], [4, 2, ['C4', 'E4']]] },
    { mel: [[0, .5, 'C4'], [.5, .5, 'D4'], [1, .5, 'E4'], [1.5, .5, 'F4'], [2, .5, 'G4'], [2.5, .5, 'A4'], [3, .5, 'B4'], [3.5, .5, 'C5'],
            [4, .25, 'D5'], [4.25, .25, 'E5'], [4.5, .25, 'F5'], [4.75, .25, 'G5'], [5, .5, 'A5'], [5.5, .5, 'B5']],
      bass: [[0, 'C3'], [1, 'C3'], [2, 'G2'], [3, 'G2'], [4, 'F2'], [5, 'G2']],
      chords: [[0, 2, ['E4', 'G4']], [2, 2, ['D4', 'G4']], [4, 2, ['F4', 'A4']]] },
  ];
  S.PHRASE_N = PHRASES.length;
  S.CLIMAX_BEAT = 7.5;
  // 拍0の audio 時刻 t0 で 1フレーズを予約。返り値：視覚用イベント
  S.phrase = (idx, t0) => {
    const B = S.BEAT;
    const P = PHRASES[idx % PHRASES.length];
    const ev = { mel: [], bass: [], timp: [], tri: [] };
    if (ctx) route = 'music';
    try { return phraseIn(P, t0, B, ev); } finally { route = null; }
  };
  function phraseIn(P, t0, B, ev) {
    if (!ctx) {
      P.mel.forEach(m => ev.mel.push(m[0]));
      P.bass.forEach(b => ev.bass.push(b[0]));
      ev.timp.push(0, 4); ev.tri.push(0, 4);
      return ev;
    }
    P.mel.forEach(([b, d, n]) => {
      const t = t0 + b * B, dur = d * B * 0.85;
      S.str(N[n], t, dur, 0.9, -0.3, 1.1, 0.02);
      S.flute(N[n], t, dur, 0.7, -0.1);
      if (b >= 4) S.brass(N[n] / 2, t, dur, 0.6, 0.1, 0.8);
      ev.mel.push(b);
    });
    P.bass.forEach(([b, n]) => { S.pizz(N[n], t0 + b * B, 0.9, 0.35); S.brass(N[n] / 2, t0 + b * B, B * 0.4, 0.35, 0.3, 0.3); ev.bass.push(b); });
    P.chords.forEach(([b, d, ns]) => ns.forEach(n => S.str(N[n], t0 + b * B, d * B * 0.95, 0.35, 0.2, 0.5)));
    S.timp(N.C2, t0, 0.8); S.timp(N.G2 / 1, t0 + 4 * B, 0.7); ev.timp.push(0, 4);
    S.tri(t0, 0.6); S.tri(t0 + 4 * B, 0.6); ev.tri.push(0, 4);
    // ドミナント（G7）＋ティンパニのロール → ぷつっと止まる
    const ts = t0 + 6 * B, te = t0 + S.CLIMAX_BEAT * B;
    ['G2', 'G3', 'B3', 'D4', 'F4', 'G4', 'B4'].forEach((n, i) => S.str(N[n], ts, te - ts - 0.04, 0.7 + i * 0.03, (i - 3) * 0.2, 1.3, 0.02));
    ['G3', 'B3', 'D4', 'F4'].forEach(n => S.brass(N[n], ts, te - ts - 0.06, 0.6, 0, 1.1));
    S.timpRoll(N.G2, ts, te - ts - 0.03, 0.25, 0.85);
    ev.stab = 6;
    return ev;
  }

  // 最後の一音「ジャーン」 I=0..1（待った長さ）
  S.finale = (I) => {
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    const amp = 0.12 + 0.95 * Math.pow(I, 0.85);
    const dur = 0.45 + 2.6 * I;
    const br = 0.25 + 2.1 * I;
    const strN = ['C3', 'G3', 'C4', 'E4', 'G4', 'C5'];
    if (I > 0.2) strN.push('E5', 'G2');
    if (I > 0.5) strN.push('G5', 'C6', 'C2');
    strN.forEach((n, i) => S.str(N[n], t, dur, amp * 1.1, (i % 2 ? 0.4 : -0.4) * Math.random(), br, 0.012));
    const brN = ['C4', 'E4', 'G4'];
    if (I > 0.25) brN.push('C5', 'G3');
    if (I > 0.6) brN.push('C3', 'E5');
    brN.forEach(n => S.brass(N[n], t, dur * 0.9, amp, 0.15, br));
    S.timp(N.C2, t, 0.25 + 0.75 * I);
    if (I > 0.35) S.timpRoll(N.C2, t + 0.06, 0.4 + dur * 0.5, 0.6 * I, 0.15);
    S.bdrum(t, 0.15 + 0.85 * I);
    S.crash(t, 0.15 + 0.85 * I, 0.8 + 3.2 * I);
    if (I > 0.55) S.crash(t + 0.012, 0.5 * I, 2 + 2 * I);
    S.tri(t, 0.25 + 0.75 * I);
    if (I > 0.6) S.boom(t, 0.4 + 0.6 * I);
    S.flute(N.C6, t, dur * 0.8, 0.2 + 0.7 * I, -0.2);
    // せき・くしゃみも いっせいに
    const nc = 3 + Math.round(8 * I);
    for (let i = 0; i < nc; i++) S.cough(t + R(0, 0.015), 0.3 + 0.9 * I, R(-0.9, 0.9), false);
    if (I > 0.3) S.sneeze(t + 0.005, 0.6 + 0.4 * I, -0.5);
    // 拍手と歓声
    S.applause(t + dur * 0.55 + 0.15, 1.8 + 3.6 * I, 30 + 90 * I, 0.25 + 0.65 * I);
    if (I > 0.4) S.cheer(t + dur * 0.4 + 0.1, 1.4 + 2.4 * I, Math.round(5 + 9 * I), 0.5 + 0.5 * I);
  };
  // 待機中のチューニング「ラー」
  S.tune = (vel) => {
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    route = 'music';
    S.flute(N.A4, t, 1.6, vel * 0.6, -0.2);
    S.str(N.A4, t + 0.3, 1.4, vel * 0.4, 0.3, 0.6);
    route = null;
  };
  return S;
})();
