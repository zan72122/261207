'use strict';
// WebAudio で作る効果音（音声ファイルは使わない）
const SND = (() => {
  let ac = null, master = null, noiseBuf = null, rollGain = null, rollFilter = null, purrGain = null;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ac = new AC(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = 0.75;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ac.destination);
    // ブラウンノイズ
    const len = ac.sampleRate * 2;
    noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    // ころがる音（ずっと鳴らして音量で調整）
    const src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    rollFilter = ac.createBiquadFilter(); rollFilter.type = 'lowpass'; rollFilter.frequency.value = 300; rollFilter.Q.value = 0.7;
    rollGain = ac.createGain(); rollGain.gain.value = 0;
    src.connect(rollFilter); rollFilter.connect(rollGain); rollGain.connect(master); src.start();
    // ねこのゴロゴロ
    const src2 = ac.createBufferSource(); src2.buffer = noiseBuf; src2.loop = true;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 160;
    const am = ac.createGain(); am.gain.value = 0.5;
    const lfo = ac.createOscillator(); lfo.frequency.value = 24;
    const lfoG = ac.createGain(); lfoG.gain.value = 0.5;
    lfo.connect(lfoG); lfoG.connect(am.gain); lfo.start();
    purrGain = ac.createGain(); purrGain.gain.value = 0;
    src2.connect(lp); lp.connect(am); am.connect(purrGain); purrGain.connect(master); src2.start();
  }
  const now = () => (ac ? ac.currentTime : 0);
  function tone(freq, dur, opt = {}) {
    if (!ac) return;
    const t0 = now() + (opt.when || 0);
    const o = ac.createOscillator(); o.type = opt.type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, t0 + (opt.glide || dur));
    const g = ac.createGain();
    const v = opt.vol == null ? 0.2 : opt.vol;
    const a = opt.attack || 0.005;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let node = o;
    if (opt.filter) { const f = ac.createBiquadFilter(); f.type = opt.filter; f.frequency.value = opt.ff || 1200; f.Q.value = opt.q || 1; o.connect(f); node = f; }
    node.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(dur, opt = {}) {
    if (!ac) return;
    const t0 = now() + (opt.when || 0);
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    s.playbackRate.value = opt.rate || 1;
    const f = ac.createBiquadFilter(); f.type = opt.type || 'bandpass';
    f.frequency.setValueAtTime(opt.freq || 800, t0);
    if (opt.to) f.frequency.exponentialRampToValueAtTime(opt.to, t0 + dur);
    f.Q.value = opt.q || 1;
    const g = ac.createGain(); const v = opt.vol == null ? 0.3 : opt.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (opt.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t0, Math.random() * 1.5); s.stop(t0 + dur + 0.05);
  }
  // 音階（ペンタトニック）
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1568];
  function bell(freq, when = 0, vol = 0.12) {
    tone(freq, 1.6, { when, vol, attack: 0.004 });
    tone(freq * 2.01, 0.9, { when, vol: vol * 0.35, attack: 0.003 });
    tone(freq * 3.02, 0.5, { when, vol: vol * 0.15, attack: 0.002 });
  }
  return {
    init,
    get ready() { return !!ac; },
    roll(speed) {
      if (!ac) return;
      const t = now();
      rollGain.gain.setTargetAtTime(Math.min(0.5, speed * 0.55), t, 0.06);
      rollFilter.frequency.setTargetAtTime(160 + speed * 420, t, 0.08);
    },
    purr(on) { if (ac) purrGain.gain.setTargetAtTime(on ? 0.16 : 0, now(), 0.25); },
    // 閉まった戸にコツン
    knock(v = 1) {
      tone(210, 0.16, { vol: 0.22 * v, to: 150, type: 'triangle' });
      noise(0.06, { freq: 1600, q: 2, vol: 0.18 * v });
    },
    // 家具に当たって曲がる
    thump(v = 1) {
      tone(140, 0.18, { vol: 0.2 * v, to: 90, type: 'sine' });
      noise(0.08, { freq: 500, q: 1.2, vol: 0.12 * v });
    },
    // ねこがボールをおす
    pon() { tone(330, 0.12, { vol: 0.14, to: 420, type: 'sine' }); noise(0.05, { freq: 900, q: 2, vol: 0.08 }); },
    // おもちゃ箱に入った
    box() {
      tone(180, 0.25, { vol: 0.25, to: 120, type: 'triangle' });
      noise(0.12, { freq: 700, q: 1.5, vol: 0.2 });
      [0, 2, 4].forEach((k, i) => bell(PENTA[k] * 1.0, 0.12 + i * 0.1, 0.09));
    },
    // 大きな変化（ひきの視点）
    whoosh() {
      noise(2.6, { freq: 300, to: 2400, q: 0.8, vol: 0.12, attack: 0.9 });
      [261.6, 329.6, 392, 523.25].forEach((f, i) => tone(f, 3.2, { vol: 0.045, attack: 0.8 + i * 0.1, when: 0.1 * i }));
      [4, 5, 7, 8].forEach((k, i) => bell(PENTA[k], 1.2 + i * 0.22, 0.07));
    },
    // コマ（カード）を持ち上げる
    pick() { noise(0.12, { freq: 2600, q: 0.8, vol: 0.09, to: 4000 }); },
    // コマがはまる
    snap() {
      noise(0.07, { freq: 1100, q: 1.5, vol: 0.22 });
      tone(260, 0.12, { vol: 0.14, type: 'triangle', to: 200 });
    },
    // ふすまがすっと開く
    slide() { noise(0.45, { freq: 900, to: 1800, q: 0.9, vol: 0.09, attack: 0.08 }); },
    // 道がつながった
    link() { bell(PENTA[3], 0.05, 0.07); bell(PENTA[5], 0.16, 0.06); },
    // 家具を置く
    place() { tone(110, 0.2, { vol: 0.22, to: 80 }); noise(0.1, { freq: 400, q: 1, vol: 0.12 }); },
    lift() { noise(0.1, { freq: 600, q: 1, vol: 0.07, to: 900 }); },
    pop() { tone(500, 0.12, { vol: 0.12, to: 900 }); },
    tap() { tone(700, 0.08, { vol: 0.06, to: 520 }); },
    // 一周してもどってきた
    finale() {
      const seq = [0, 2, 4, 5, 4, 5, 7, 8];
      seq.forEach((k, i) => bell(PENTA[k], 0.15 + i * 0.16, 0.1));
      [261.6, 329.6, 392, 523.25, 659.25].forEach((f, i) => tone(f, 3.5, { vol: 0.04, attack: 0.5, when: 0.2 + i * 0.05 }));
    },
    sparkle() { bell(PENTA[5 + Math.floor(Math.random() * 4)], 0, 0.035); },
    bird() {
      if (!ac) return;
      const n = 2 + Math.floor(Math.random() * 3);
      const base = 2600 + Math.random() * 900;
      for (let i = 0; i < n; i++) tone(base, 0.09, { when: i * 0.13, vol: 0.018, to: base * 1.35, glide: 0.07 });
    },
    drip() { tone(1400, 0.08, { vol: 0.03, to: 700 }); },
  };
})();
