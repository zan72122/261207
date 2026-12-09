'use strict';
// ---- 音：すべて Web Audio で合成（外部ファイルなし） ----
const Sound = (() => {
  let ac = null, master = null, wetIn = null, noiseBuf = null, brownBuf = null;
  let rumbleGain = null, windGain = null, windFilter = null;
  let jaVoice = null;
  const S = { ready: false };

  function makeNoise(sec) {
    const b = ac.createBuffer(1, Math.floor(ac.sampleRate * sec), ac.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function makeBrown(sec) {
    const b = ac.createBuffer(1, Math.floor(ac.sampleRate * sec), ac.sampleRate);
    const d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    return b;
  }
  function makeImpulse(sec, decay) {
    const len = Math.floor(ac.sampleRate * sec);
    const b = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }

  S.init = function () {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ac = new AC(); } catch (e) { ac = null; return; }
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 14; comp.ratio.value = 5;
    comp.attack.value = 0.003; comp.release.value = 0.25;
    master = ac.createGain(); master.gain.value = 0.85;
    master.connect(comp); comp.connect(ac.destination);
    const conv = ac.createConvolver(); conv.buffer = makeImpulse(2.0, 3.2);
    wetIn = ac.createGain();
    const wetOut = ac.createGain(); wetOut.gain.value = 0.32;
    wetIn.connect(conv); conv.connect(wetOut); wetOut.connect(master);
    noiseBuf = makeNoise(2); brownBuf = makeBrown(3);

    // 地鳴り（引っぱっている時の低い音）
    const rs = ac.createBufferSource(); rs.buffer = brownBuf; rs.loop = true;
    const rf = ac.createBiquadFilter(); rf.type = 'lowpass'; rf.frequency.value = 170;
    rumbleGain = ac.createGain(); rumbleGain.gain.value = 0;
    rs.connect(rf); rf.connect(rumbleGain); rumbleGain.connect(master); rs.start();

    // そよ風
    const ws = ac.createBufferSource(); ws.buffer = noiseBuf; ws.loop = true;
    windFilter = ac.createBiquadFilter(); windFilter.type = 'bandpass'; windFilter.frequency.value = 380; windFilter.Q.value = 0.5;
    windGain = ac.createGain(); windGain.gain.value = 0;
    ws.connect(windFilter); windFilter.connect(windGain); windGain.connect(master); ws.start();
    windGain.gain.setTargetAtTime(0.018, ac.currentTime, 2);

    // iOS の解錠
    const sb = ac.createBuffer(1, 1, 22050); const sbs = ac.createBufferSource();
    sbs.buffer = sb; sbs.connect(ac.destination); sbs.start(0);
    if (ac.state !== 'running') ac.resume();
    initSpeech();
    S.ready = true;
  };
  S.suspend = () => { if (ac && ac.state === 'running') ac.suspend(); };
  S.resume = () => { if (ac && ac.state !== 'running') ac.resume(); };

  const now = () => ac.currentTime;
  function out(node, wet) {
    node.connect(master);
    if (wet > 0) { const g = ac.createGain(); g.gain.value = wet; node.connect(g); g.connect(wetIn); }
  }
  function env(g, t, a, peak, dur, curve) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function tone(f, t, dur, vol, type, wet, attack) {
    const o = ac.createOscillator(); o.type = type || 'sine'; o.frequency.value = f;
    const g = ac.createGain(); env(g, t, attack || 0.006, vol, dur);
    o.connect(g); out(g, wet === undefined ? 0.25 : wet);
    o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function noise(t, dur, vol, type, freq, q, wet, attack) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq || 1000; f.Q.value = q || 1;
    const g = ac.createGain(); env(g, t, attack || 0.004, vol, dur);
    s.connect(f); f.connect(g); out(g, wet || 0.1);
    s.start(t, Math.random() * Math.max(0, 1.9 - dur)); s.stop(t + dur + 0.05);
    return f;
  }

  // ---- 楽器 ----
  S.marimba = function (f, vol, when) {
    if (!ac) return; const t = when || now(); vol = vol || 0.3;
    tone(f, t, 1.0, vol, 'sine', 0.25);
    tone(f * 4.0, t, 0.14, vol * 0.22, 'sine', 0.2);
    tone(f * 2.01, t, 0.4, vol * 0.18, 'triangle', 0.2);
    noise(t, 0.03, vol * 0.25, 'bandpass', f * 3, 2, 0.05);
  };
  S.chime = function (f, vol, when) {
    if (!ac) return; const t = when || now(); vol = vol || 0.18;
    tone(f, t, 1.8, vol, 'sine', 0.55, 0.004);
    tone(f * 2.76, t, 1.0, vol * 0.3, 'sine', 0.55);
    tone(f * 5.4, t, 0.5, vol * 0.12, 'sine', 0.55);
  };
  S.sparkle = function (base, vol) {
    if (!ac) return; const t = now(); vol = vol || 0.12;
    const steps = [0, 4, 7, 12, 16];
    steps.forEach((s, i) => tone(base * Math.pow(2, s / 12), t + i * 0.045, 0.5, vol * (1 - i * 0.12), 'sine', 0.6));
  };
  S.drum = function (vol, when) {
    if (!ac) return; const t = when || now(); vol = vol || 0.7;
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.28);
    const g = ac.createGain(); env(g, t, 0.004, vol, 0.5);
    o.connect(g); out(g, 0.2); o.start(t); o.stop(t + 0.6);
    noise(t, 0.09, vol * 0.35, 'lowpass', 700, 0.7, 0.1);
  };
  S.setRumble = function (level) {
    if (!ac) return;
    rumbleGain.gain.setTargetAtTime(clamp(level, 0, 1) * 0.75, now(), 0.06);
  };
  S.crackle = function (level) {
    if (!ac) return; const t = now();
    const n = 1 + Math.floor(level * 3);
    for (let i = 0; i < n; i++) noise(t + Math.random() * 0.12, 0.025, 0.05 + level * 0.12, 'bandpass', rand(900, 2600), 3, 0.05);
  };
  S.puff = function (vol) { // 土のぽふっ
    if (!ac) return; noise(now(), 0.22, vol || 0.12, 'lowpass', 500, 0.8, 0.15, 0.01);
  };
  S.pop = function () {
    if (!ac) return; const t = now();
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(1500, t + 0.1);
    const g = ac.createGain(); env(g, t, 0.005, 0.55, 0.22);
    o.connect(g); out(g, 0.3); o.start(t); o.stop(t + 0.3);
    noise(t, 0.12, 0.5, 'bandpass', 1300, 1.2, 0.2);
    const b = ac.createOscillator(); b.type = 'sine';
    b.frequency.setValueAtTime(95, t); b.frequency.exponentialRampToValueAtTime(38, t + 0.6);
    const bg = ac.createGain(); env(bg, t, 0.01, 0.8, 0.8);
    b.connect(bg); out(bg, 0.2); b.start(t); b.stop(t + 0.9);
    noise(t, 0.6, 0.35, 'lowpass', 400, 0.7, 0.2, 0.01);
  };
  S.whoosh = function (dur, up) {
    if (!ac) return; const t = now(); dur = dur || 1.4;
    const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.5;
    f.frequency.setValueAtTime(up ? 400 : 2400, t);
    f.frequency.exponentialRampToValueAtTime(up ? 2600 : 380, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); out(g, 0.3); s.start(t); s.stop(t + dur + 0.1);
  };
  S.thud = function (vol) {
    if (!ac) return; const t = now(); vol = vol || 0.8;
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.35);
    const g = ac.createGain(); env(g, t, 0.004, vol, 0.5);
    o.connect(g); out(g, 0.15); o.start(t); o.stop(t + 0.6);
    noise(t, 0.3, vol * 0.4, 'lowpass', 350, 0.8, 0.15);
  };
  S.boing = function (vol) {
    if (!ac) return; const t = now(); vol = vol || 0.2;
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.35);
    const l = ac.createOscillator(); l.frequency.value = 18; const lg = ac.createGain(); lg.gain.value = 25;
    l.connect(lg); lg.connect(o.frequency);
    const g = ac.createGain(); env(g, t, 0.01, vol, 0.45);
    o.connect(g); out(g, 0.2); o.start(t); o.stop(t + 0.5); l.start(t); l.stop(t + 0.5);
  };
  S.breath = function () { // ふぅ
    if (!ac) return; noise(now(), 0.55, 0.09, 'bandpass', 1100, 0.8, 0.2, 0.08);
  };
  S.harp = function (base) { // 芽が出る時のやさしい上昇音
    if (!ac) return; const t = now(); base = base || 392;
    const sc = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
    sc.forEach((s, i) => tone(base * Math.pow(2, s / 12), t + i * 0.12, 1.2, 0.08, 'triangle', 0.5, 0.01));
  };
  S.pickup = function () { if (!ac) return; tone(660, now(), 0.15, 0.08, 'sine', 0.1); tone(990, now() + 0.05, 0.15, 0.06, 'sine', 0.1); };
  S.plop = function () { if (!ac) return; tone(520, now(), 0.12, 0.08, 'sine', 0.1); S.puff(0.06); };

  // ---- 声の合成（フォルマント） ----
  function voice(o) {
    const t0 = o.when || now();
    const src = ac.createOscillator(); src.type = o.type || 'sawtooth';
    src.frequency.setValueAtTime(o.f0, t0);
    (o.fEnv || []).forEach(([dt, f]) => src.frequency.linearRampToValueAtTime(f, t0 + dt));
    let lfo = null, amLfo = null;
    if (o.vib) {
      lfo = ac.createOscillator(); lfo.frequency.value = o.vib[0];
      const lg = ac.createGain(); lg.gain.value = o.vib[1]; lfo.connect(lg); lg.connect(src.frequency);
      lfo.start(t0); lfo.stop(t0 + o.dur + 0.1);
    }
    const sum = ac.createGain();
    o.formants.forEach(F => {
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = F.q;
      bp.frequency.setValueAtTime(F.f[0][1], t0);
      F.f.forEach(([dt, f]) => bp.frequency.linearRampToValueAtTime(f, t0 + dt));
      const g = ac.createGain(); g.gain.value = F.g;
      src.connect(bp); bp.connect(g); g.connect(sum);
    });
    let node = sum;
    if (o.am) {
      const amg = ac.createGain(); amg.gain.value = 1 - o.am[1];
      amLfo = ac.createOscillator(); amLfo.frequency.value = o.am[0];
      const al = ac.createGain(); al.gain.value = o.am[1];
      amLfo.connect(al); al.connect(amg.gain); sum.connect(amg); node = amg;
      amLfo.start(t0); amLfo.stop(t0 + o.dur + 0.1);
    }
    const e = ac.createGain(); e.gain.setValueAtTime(0, t0);
    o.aEnv.forEach(([dt, a]) => e.gain.linearRampToValueAtTime(a * o.vol, t0 + dt));
    node.connect(e); out(e, o.wet === undefined ? 0.18 : o.wet);
    src.start(t0); src.stop(t0 + o.dur + 0.05);
  }
  const VOW = { a: [800, 1250, 2600], i: [320, 2300, 3000], u: [360, 1300, 2400], e: [480, 1900, 2600], o: [480, 860, 2500] };

  S.animal = function (id, when) {
    if (!ac) return; const t = when || now();
    switch (id) {
      case 'mouse':
        for (let i = 0; i < 3; i++) {
          const o = ac.createOscillator(); o.type = 'sine';
          const tt = t + i * 0.11;
          o.frequency.setValueAtTime(3300, tt); o.frequency.linearRampToValueAtTime(4300, tt + 0.03); o.frequency.linearRampToValueAtTime(3600, tt + 0.07);
          const g = ac.createGain(); env(g, tt, 0.005, 0.07, 0.08); o.connect(g); out(g, 0.2); o.start(tt); o.stop(tt + 0.1);
        }
        break;
      case 'cat':
        voice({ when: t, f0: 520, fEnv: [[0.15, 700], [0.45, 650], [0.72, 470]], dur: 0.78, vol: 0.32, vib: [6, 8],
          formants: [{ f: [[0, 450], [0.2, 900], [0.55, 760], [0.78, 400]], q: 5, g: 3 }, { f: [[0, 2200], [0.25, 1450], [0.78, 1100]], q: 7, g: 2 }],
          aEnv: [[0.05, 0.8], [0.5, 0.7], [0.78, 0]] });
        break;
      case 'dog':
        for (let i = 0; i < 2; i++) {
          const tt = t + i * 0.22;
          voice({ when: tt, f0: 470, fEnv: [[0.12, 330]], dur: 0.14, vol: 0.45,
            formants: [{ f: [[0, 750], [0.14, 520]], q: 3.5, g: 3 }, { f: [[0, 1350]], q: 5, g: 2 }],
            aEnv: [[0.01, 1], [0.06, 0.6], [0.14, 0]] });
          noise(tt, 0.07, 0.12, 'bandpass', 1500, 1.5, 0.1);
        }
        break;
      case 'rabbit':
        for (let i = 0; i < 2; i++) {
          const tt = t + i * 0.16;
          const o = ac.createOscillator(); o.type = 'sine';
          o.frequency.setValueAtTime(760, tt); o.frequency.exponentialRampToValueAtTime(480, tt + 0.07);
          const g = ac.createGain(); env(g, tt, 0.005, 0.12, 0.09); o.connect(g); out(g, 0.15); o.start(tt); o.stop(tt + 0.12);
        }
        tone(95, t + 0.36, 0.14, 0.35, 'sine', 0.1);
        break;
      case 'pig':
        [0, 0.32].forEach((d, i) => voice({ when: t + d, f0: 150 + i * 25, fEnv: [[0.26, 125 + i * 20]], dur: 0.28, vol: 0.5, am: [38, 0.7],
          formants: [{ f: [[0, 420]], q: 4, g: 4 }, { f: [[0, 1000]], q: 6, g: 1.5 }],
          aEnv: [[0.03, 1], [0.2, 0.8], [0.28, 0]] }));
        break;
      case 'cow':
        voice({ when: t, f0: 105, fEnv: [[0.3, 135], [1.0, 124], [1.45, 95]], dur: 1.5, vol: 0.55, vib: [5, 2.5],
          formants: [{ f: [[0, 260], [0.35, 640], [1.15, 560], [1.5, 300]], q: 3, g: 4 }, { f: [[0, 700], [0.4, 1100], [1.5, 800]], q: 5, g: 1.6 }],
          aEnv: [[0.18, 0.8], [1.1, 0.75], [1.5, 0]] });
        break;
    }
  };

  const LAUGH = { mouse: 980, cat: 640, rabbit: 740, dog: 470, pig: 310, cow: 205 };
  S.giggle = function (id, when) {
    if (!ac) return; const t = when || now();
    const p = LAUGH[id] || 400; const n = 5;
    const scale = Math.pow(p / 400, 0.25);
    for (let i = 0; i < n; i++) {
      const tt = t + i * 0.13 + Math.random() * 0.015;
      const f = p * (1.08 - i * 0.045);
      noise(tt, 0.035, 0.05, 'highpass', 1600, 0.7, 0.1);
      voice({ when: tt + 0.02, f0: f, fEnv: [[0.09, f * 0.93]], dur: 0.1, vol: 0.2, type: 'sawtooth',
        formants: [{ f: [[0, 820 * scale]], q: 4, g: 3 }, { f: [[0, 1300 * scale]], q: 5, g: 2 }, { f: [[0, 2700 * scale]], q: 7, g: 0.8 }],
        aEnv: [[0.012, 0.9], [0.06, 0.5], [0.1, 0]] });
    }
  };

  // ---- 掛け声：日本語の声があれば読み上げ、なければ合成の合唱 ----
  function initSpeech() {
    if (!('speechSynthesis' in window)) return;
    const choose = () => {
      const vs = window.speechSynthesis.getVoices() || [];
      const ja = vs.filter(v => /^ja/i.test(v.lang));
      jaVoice = ja.find(v => /kyoko|o-ren|nanami|haruka|female|女性/i.test(v.name)) || ja[0] || null;
    };
    choose();
    try { window.speechSynthesis.addEventListener('voiceschanged', choose); } catch (e) { /* 古いブラウザ */ }
  }
  S.hasSpeech = () => !!jaVoice;
  S.say = function (text, pitch, rate) {
    if (!jaVoice) return false;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = jaVoice; u.lang = jaVoice.lang; u.pitch = pitch || 1.6; u.rate = rate || 1.1; u.volume = 1;
      window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  };
  // syl: [{c:'s'|'n'|'k'|'t'|'d'|'sh'|'', v:'a'|..., d:秒}]
  S.chant = function (syl, when) {
    if (!ac) return; const t0 = when || now();
    [300, 372, 446].forEach((p, vi) => {
      let tt = t0 + vi * 0.006;
      syl.forEach(s => {
        const cons = s.c || '';
        if (cons === 's' || cons === 'sh') noise(tt, 0.07, 0.06, 'highpass', cons === 's' ? 4200 : 2600, 1, 0.1);
        else if (cons === 'k' || cons === 't' || cons === 'd') noise(tt, 0.025, 0.08, 'bandpass', cons === 'k' ? 1800 : 3000, 1.5, 0.1);
        const tv = tt + (cons ? 0.05 : 0);
        const F = VOW[s.v];
        voice({ when: tv, f0: p * (s.p || 1), fEnv: [[s.d, p * (s.p || 1) * (s.glide || 1)]], dur: s.d, vol: 0.16,
          formants: [{ f: [[0, cons === 'n' ? 280 : F[0]], [0.05, F[0]]], q: 5, g: 3 }, { f: [[0, F[1]]], q: 6, g: 2 }, { f: [[0, F[2]]], q: 7, g: 0.8 }],
          aEnv: [[0.02, 1], [s.d * 0.7, 0.85], [s.d, 0]] });
        tt = tv + s.d + 0.02;
      });
    });
  };
  S.callSeeno = function () {
    if (S.say('せーのっ', 1.7, 1.15)) return;
    S.chant([{ c: 's', v: 'e', d: 0.34, p: 1 }, { c: 'n', v: 'o', d: 0.22, p: 1.2 }]);
  };
  S.callHeave = function (k) {
    if (k === 1) { if (S.say('うんとこしょ', 1.6, 1.25)) return; S.chant([{ v: 'u', d: 0.12 }, { c: 'n', v: 'o', d: 0.1 }, { c: 'k', v: 'o', d: 0.1 }, { c: 'sh', v: 'o', d: 0.2, p: 1.15 }]); }
    else { if (S.say('どっこいしょ', 1.7, 1.25)) return; S.chant([{ c: 'd', v: 'o', d: 0.12 }, { c: 'k', v: 'o', d: 0.1 }, { v: 'i', d: 0.1 }, { c: 'sh', v: 'o', d: 0.22, p: 1.2 }]); }
  };
  S.callPop = function () { S.say('すっぽーん', 1.9, 1.05); };

  // ---- 環境音 ----
  S.bird = function () {
    if (!ac) return; const t = now();
    const n = randi(2, 5); const base = rand(3000, 4200);
    for (let i = 0; i < n; i++) {
      const tt = t + i * rand(0.09, 0.16);
      const o = ac.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(base, tt); o.frequency.linearRampToValueAtTime(base * rand(1.2, 1.5), tt + 0.05);
      o.frequency.linearRampToValueAtTime(base * 0.9, tt + 0.08);
      const g = ac.createGain(); env(g, tt, 0.005, 0.025, 0.09); o.connect(g); out(g, 0.5); o.start(tt); o.stop(tt + 0.12);
    }
  };
  S.lark = function () { // ひばりのさえずり
    if (!ac) return; const t = now();
    const n = randi(8, 16);
    for (let i = 0; i < n; i++) {
      const tt = t + i * 0.075;
      const f = rand(3200, 5600);
      const o = ac.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(f, tt); o.frequency.linearRampToValueAtTime(f * rand(0.8, 1.25), tt + 0.05);
      const g = ac.createGain(); env(g, tt, 0.004, 0.014, 0.06); o.connect(g); out(g, 0.6); o.start(tt); o.stop(tt + 0.08);
    }
  };
  S.windLevel = function (v) { if (!ac) return; windGain.gain.setTargetAtTime(0.012 + v * 0.03, now(), 0.8); };

  return S;
})();
