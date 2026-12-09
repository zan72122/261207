'use strict';
/* 音：すべてその場で合成（外部ファイルなし） */
const Snd = (() => {
  let ac = null, master, sfx, music, wet, noise, comp;
  let scratchG = null, scratchF = null, purrG = null;
  const S = { on: false };

  function init() {
    if (ac) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ac = new AC(); } catch (e) { ac = null; return; }
    comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3;
    master = ac.createGain(); master.gain.value = 0.85;
    master.connect(comp); comp.connect(ac.destination);
    sfx = ac.createGain(); sfx.gain.value = 1; sfx.connect(master);
    music = ac.createGain(); music.gain.value = 0; music.connect(master);
    // ホールの響き
    const conv = ac.createConvolver();
    const len = Math.floor(ac.sampleRate * 1.7);
    const ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    conv.buffer = ir;
    wet = ac.createGain(); wet.gain.value = 0.22;
    wet.connect(conv); conv.connect(master);
    sfx.connect(wet); music.connect(wet);
    // ノイズ
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // クレヨンのこすれ音（常駐、音量で制御）
    const src = ac.createBufferSource(); src.buffer = noise; src.loop = true;
    scratchF = ac.createBiquadFilter(); scratchF.type = 'bandpass'; scratchF.frequency.value = 2600; scratchF.Q.value = 0.9;
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    scratchG = ac.createGain(); scratchG.gain.value = 0;
    src.connect(scratchF); scratchF.connect(hp); hp.connect(scratchG); scratchG.connect(sfx);
    src.start();
    // ごろごろ（常駐）
    const ps = ac.createBufferSource(); ps.buffer = noise; ps.loop = true;
    const pl = ac.createBiquadFilter(); pl.type = 'lowpass'; pl.frequency.value = 260;
    const am = ac.createGain(); am.gain.value = 0;
    const lfo = ac.createOscillator(); lfo.frequency.value = 23;
    const lfoG = ac.createGain(); lfoG.gain.value = 0.5;
    const bias = ac.createConstantSource ? ac.createConstantSource() : null;
    lfo.connect(lfoG); lfoG.connect(am.gain);
    if (bias) { bias.offset.value = 0.5; bias.connect(am.gain); bias.start(); }
    purrG = ac.createGain(); purrG.gain.value = 0;
    ps.connect(pl); pl.connect(am); am.connect(purrG); purrG.connect(sfx);
    ps.start(); lfo.start();
  }

  function unlock() {
    init();
    if (!ac) return;
    if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume();
    if (!S.on) {
      // 無音を一度鳴らして音の出口をひらく
      const b = ac.createBuffer(1, 1, ac.sampleRate);
      const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0);
    }
    S.on = true;
  }
  const now = () => (ac ? ac.currentTime : 0);
  const ok = () => ac && ac.state === 'running';

  function env(g, t, a, peak, d, sus = 0.0001) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(sus, 0.0001), t + a + d);
  }
  function osc(type, f, t, dur, peak, dest, a = 0.005) {
    const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    const g = ac.createGain();
    env(g, t, a, peak, dur);
    o.connect(g); g.connect(dest || sfx);
    o.start(t); o.stop(t + a + dur + 0.05);
    return o;
  }
  function noiseBurst(t, dur, peak, type, freq, q, dest) {
    const s = ac.createBufferSource(); s.buffer = noise;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
    const g = ac.createGain();
    env(g, t, 0.003, peak, dur);
    s.connect(f); f.connect(g); g.connect(dest || sfx);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
    return { s, f, g };
  }
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* ------- 効果音 ------- */
  function scratch(level) {
    if (!ok()) return;
    scratchG.gain.setTargetAtTime(clamp(level, 0, 1) * 0.16, now(), 0.03);
    scratchF.frequency.setTargetAtTime(2200 + level * 1400, now(), 0.05);
  }
  function purr(level) {
    if (!ok()) return;
    purrG.gain.setTargetAtTime(clamp(level, 0, 1) * 0.5, now(), 0.15);
  }
  function chime(base = 1) {
    if (!ok()) return;
    const t = now();
    [0, 4, 7, 12].forEach((n, i) => {
      const f = mtof(84 + n) * base;
      osc('sine', f, t + i * 0.07, 1.0, 0.09);
      osc('sine', f * 2.76, t + i * 0.07, 0.35, 0.02);
    });
  }
  function tick(f = 1) {
    if (!ok()) return;
    const t = now();
    osc('sine', 1500 * f, t, 0.08, 0.05);
  }
  function pop() {
    if (!ok()) return;
    const t = now();
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.09);
    const g = ac.createGain(); env(g, t, 0.004, 0.22, 0.16);
    o.connect(g); g.connect(sfx); o.start(t); o.stop(t + 0.3);
  }
  function jingle() {
    if (!ok()) return;
    const t = now();
    for (let i = 0; i < 3; i++) {
      const f = 2900 + Math.random() * 500;
      osc('sine', f, t + i * 0.045, 0.25, 0.03);
      osc('sine', f * 1.5, t + i * 0.045, 0.15, 0.012);
    }
  }
  /* 子どもの「にゃー」 */
  function meow(pitch = 1, len = 0.62, vol = 0.32) {
    if (!ok()) return;
    const t = now() + 0.01;
    const f0 = 470 * pitch;
    const o = ac.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0 * 0.82, t);
    o.frequency.linearRampToValueAtTime(f0 * 1.22, t + len * 0.32);
    o.frequency.linearRampToValueAtTime(f0 * 1.1, t + len * 0.6);
    o.frequency.linearRampToValueAtTime(f0 * 0.78, t + len);
    const o2 = ac.createOscillator(); o2.type = 'triangle';
    o2.frequency.setValueAtTime(f0 * 0.82, t);
    o2.frequency.linearRampToValueAtTime(f0 * 1.22, t + len * 0.32);
    o2.frequency.linearRampToValueAtTime(f0 * 0.78, t + len);
    const vib = ac.createOscillator(); vib.frequency.value = 6.5;
    const vg = ac.createGain(); vg.gain.value = f0 * 0.025;
    vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
    const f1 = ac.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 4;
    f1.frequency.setValueAtTime(420, t);
    f1.frequency.linearRampToValueAtTime(1050, t + len * 0.3);
    f1.frequency.linearRampToValueAtTime(760, t + len);
    const f2 = ac.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 6;
    f2.frequency.setValueAtTime(2100, t);
    f2.frequency.linearRampToValueAtTime(1700, t + len * 0.4);
    f2.frequency.linearRampToValueAtTime(1150, t + len);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(700, t);
    lp.frequency.linearRampToValueAtTime(3800, t + len * 0.25);
    lp.frequency.linearRampToValueAtTime(1500, t + len);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.07);
    g.gain.setValueAtTime(vol, t + len * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    const g2 = ac.createGain(); g2.gain.value = 0.6;
    o.connect(lp); o2.connect(lp);
    lp.connect(f1); lp.connect(f2); f2.connect(g2);
    f1.connect(g); g2.connect(g);
    g.connect(sfx);
    o.start(t); o2.start(t); vib.start(t);
    o.stop(t + len + 0.1); o2.stop(t + len + 0.1); vib.stop(t + len + 0.1);
  }
  /* くすくす笑い */
  function giggle(pitch = 1) {
    if (!ok()) return;
    const t = now();
    const n = 3 + ((Math.random() * 2) | 0);
    for (let i = 0; i < n; i++) {
      const tt = t + i * 0.105;
      const f = (820 - i * 40) * pitch * (0.95 + Math.random() * 0.1);
      const o = ac.createOscillator(); o.type = 'triangle';
      o.frequency.setValueAtTime(f * 1.15, tt);
      o.frequency.exponentialRampToValueAtTime(f * 0.85, tt + 0.08);
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 1.2;
      const g = ac.createGain(); env(g, tt, 0.008, 0.11, 0.07);
      o.connect(bp); bp.connect(g); g.connect(sfx);
      o.start(tt); o.stop(tt + 0.12);
      noiseBurst(tt, 0.05, 0.02, 'bandpass', 3000, 1);
    }
  }
  function click() {
    if (!ok()) return;
    const t = now();
    noiseBurst(t, 0.015, 0.3, 'highpass', 2500, 0.7);
    osc('sine', 95, t, 0.07, 0.2);
  }
  /* 照明がつく（ブーン） */
  function hum(dur = 1.2) {
    if (!ok()) return;
    const t = now();
    const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 100;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.025, t + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp); lp.connect(g); g.connect(sfx); o.start(t); o.stop(t + dur + 0.1);
  }
  function tink() {
    if (!ok()) return;
    const t = now();
    osc('sine', 3200 + Math.random() * 400, t, 0.06, 0.03);
    noiseBurst(t, 0.02, 0.05, 'highpass', 4000, 1);
  }
  /* 幕が開くシャーッ */
  function swoosh(dur = 3) {
    if (!ok()) return;
    const t = now();
    const s = ac.createBufferSource(); s.buffer = noise; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.7;
    f.frequency.setValueAtTime(500, t);
    f.frequency.linearRampToValueAtTime(1300, t + dur * 0.5);
    f.frequency.linearRampToValueAtTime(700, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.4);
    g.gain.setValueAtTime(0.08, t + dur - 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(sfx); s.start(t); s.stop(t + dur + 0.1);
    // カーテンレールのコロコロ
    for (let i = 0; i < 14; i++) osc('sine', 1800 + Math.random() * 600, t + 0.2 + i * (dur - 0.5) / 14, 0.03, 0.008);
  }
  function rustle() {
    if (!ok()) return;
    const t = now();
    for (let i = 0; i < 6; i++) noiseBurst(t + i * 0.07 + Math.random() * 0.03, 0.06, 0.06, 'bandpass', 3500 + Math.random() * 1500, 1.5);
  }
  function squeak() {
    if (!ok()) return;
    const t = now();
    const o = ac.createOscillator(); o.type = 'sine';
    const f = 700 + Math.random() * 300;
    o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.4, t + 0.12);
    const g = ac.createGain(); env(g, t, 0.01, 0.05, 0.14);
    o.connect(g); g.connect(sfx); o.start(t); o.stop(t + 0.2);
  }
  function thud(v = 1) {
    if (!ok()) return;
    const t = now();
    osc('sine', 120, t, 0.12, 0.12 * v);
    noiseBurst(t, 0.04, 0.03 * v, 'lowpass', 600, 1);
  }
  function piano(m, vel = 0.25, dest) {
    if (!ok()) return;
    pianoAt(m, now(), vel, 1.6, dest || sfx);
  }
  function pianoAt(m, t, vel, dur, dest) {
    const f = mtof(m);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.006);
    g.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(f * 6, t); lp.frequency.exponentialRampToValueAtTime(f * 2, t + 0.5);
    const o1 = ac.createOscillator(); o1.type = 'triangle'; o1.frequency.value = f;
    const o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2.001;
    const g2 = ac.createGain(); g2.gain.value = 0.35;
    const o3 = ac.createOscillator(); o3.type = 'sawtooth'; o3.frequency.value = f * 0.999;
    const g3 = ac.createGain(); g3.gain.value = 0.12;
    o1.connect(lp); o2.connect(g2); g2.connect(lp); o3.connect(g3); g3.connect(lp);
    lp.connect(g); g.connect(dest);
    [o1, o2, o3].forEach((o) => { o.start(t); o.stop(t + dur + 0.05); });
  }
  function bird() {
    if (!ok()) return;
    const t = now();
    const n = 2 + ((Math.random() * 3) | 0);
    const base = 3200 + Math.random() * 1200;
    for (let i = 0; i < n; i++) {
      const tt = t + i * 0.13;
      const o = ac.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(base, tt);
      o.frequency.exponentialRampToValueAtTime(base * 1.35, tt + 0.04);
      o.frequency.exponentialRampToValueAtTime(base * 0.8, tt + 0.09);
      const g = ac.createGain(); env(g, tt, 0.01, 0.018, 0.08);
      o.connect(g); g.connect(sfx); o.start(tt); o.stop(tt + 0.12);
    }
  }
  function sparkle() {
    if (!ok()) return;
    const t = now();
    for (let i = 0; i < 5; i++) osc('sine', mtof(91 + [0, 3, 5, 7, 10][i]), t + i * 0.05, 0.5, 0.03);
  }
  function boing() {
    if (!ok()) return;
    const t = now();
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.15);
    const g = ac.createGain(); env(g, t, 0.005, 0.08, 0.15);
    o.connect(g); g.connect(sfx); o.start(t); o.stop(t + 0.2);
  }

  /* ------- 音楽：猫の発表会の曲（オリジナル） ------- */
  const BPM = 100, BEAT = 60 / BPM;
  // 32拍のメロディ [拍, midi, 長さ(拍)]
  const MEL = [
    [0, 76, 1], [1, 79, 1], [2, 81, 1], [3, 79, 1],
    [4, 76, 1], [5, 74, 1], [6, 72, 2],
    [8, 74, 1], [9, 76, 1], [10, 79, 1], [11, 76, 1],
    [12, 74, 3.5],
    [16, 76, 1], [17, 79, 1], [18, 81, 1], [19, 84, 1],
    [20, 81, 1], [21, 79, 1], [22, 76, 2],
    [24, 74, 1], [25, 76, 1], [26, 79, 1], [27, 74, 1],
    [28, 72, 3.5],
  ];
  const ROOT = [48, 45, 43, 43, 48, 45, 43, 48];
  const CH = [[60, 64, 67], [57, 60, 64], [55, 59, 62], [55, 59, 62], [60, 64, 67], [57, 60, 64], [55, 59, 62], [60, 64, 67]];
  const M = { playing: false, layers: 0, startT: 0, nextBeat: 0, timer: 0, beatCb: null };

  function startMusic() {
    if (!ac || M.playing) return;
    M.playing = true;
    M.startT = now() + 0.15;
    M.nextBeat = 0;
    music.gain.setValueAtTime(0.0001, now());
    music.gain.exponentialRampToValueAtTime(0.75, now() + 2.5);
    M.timer = setInterval(schedule, 40);
  }
  function setLayers(n) { M.layers = n; }
  function schedule() {
    if (!ok()) return;
    const ahead = now() + 0.18;
    while (M.startT + M.nextBeat * BEAT < ahead) {
      const b = M.nextBeat;
      const t = M.startT + b * BEAT;
      if (t > now() - 0.05) playBeat(b, t);
      M.nextBeat++;
    }
  }
  function playBeat(b, t) {
    const bb = b % 32, bar = (bb / 4) | 0, inBar = bb % 4;
    const L = M.layers;
    for (const n of MEL) {
      if (n[0] === bb) pianoAt(n[1], t, 0.16, Math.max(0.9, n[2] * BEAT * 1.4), music);
    }
    // 和音（やさしく）
    if (inBar === 0 || inBar === 2) {
      CH[bar].forEach((m) => pianoAt(m, t + 0.01, 0.045, BEAT * 2.2, music));
    }
    if (L >= 2) {
      const r = ROOT[bar] + (inBar === 2 ? 7 : 0);
      if (inBar === 0 || inBar === 2) {
        const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = mtof(r);
        const g = ac.createGain(); env(g, t, 0.01, 0.22, BEAT * 1.6);
        o.connect(g); g.connect(music); o.start(t); o.stop(t + BEAT * 2);
      }
    }
    if (L >= 3) {
      if (inBar === 1 || inBar === 3) {
        for (let k = 0; k < 3; k++) noiseBurst(t + k * 0.012, 0.05, 0.12, 'bandpass', 1400, 1.4, music);
      }
      noiseBurst(t + BEAT / 2, 0.04, 0.03, 'highpass', 7000, 1, music);
    }
    if (L >= 4) {
      for (const n of MEL) {
        if (n[0] === bb && (bb % 2 === 0)) {
          const f = mtof(n[1] + 12);
          osc('sine', f, t, 1.2, 0.05, music);
          osc('sine', f * 2.76, t, 0.3, 0.012, music);
        }
      }
    }
    if (M.beatCb) M.beatCb(b, t - now());
  }
  /* いまの拍（小数） */
  function beatPos() {
    if (!M.playing || !ac) return -1;
    return (now() - M.startT) / BEAT;
  }

  return {
    unlock, scratch, purr, chime, tick, pop, jingle, meow, giggle, click, hum, tink, swoosh, rustle,
    squeak, thud, piano, bird, sparkle, boing, startMusic, setLayers, beatPos,
    get ready() { return ok(); },
    set onBeat(f) { M.beatCb = f; },
    BEAT,
  };
})();
