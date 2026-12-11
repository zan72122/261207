'use strict';
// やさしい音（すべて WebAudio で合成）。最初のタップで init() を呼ぶ。
const Snd = (() => {
  let ac = null, out = null, nbuf = null, drv = null;

  function init() {
    if (ac) { if (ac.state !== 'running' && ac.resume) ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ac = new AC(); } catch (e) { ac = null; return; }
    out = ac.createGain(); out.gain.value = 0.36;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 4;
    out.connect(comp); comp.connect(ac.destination);
    nbuf = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.6), ac.sampleRate);
    const d = nbuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // iOS のロック解除用の無音
    const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource();
    s.buffer = b; s.connect(ac.destination); s.start(0);
    if (ac.resume) ac.resume();
  }
  const now = () => ac.currentTime;

  function tone(f, dur, o = {}) {
    if (!ac) return;
    const t = now() + (o.delay || 0);
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    const v = o.vol == null ? 0.2 : o.vol, a = o.att || 0.005;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = osc;
    if (o.lp) { const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; osc.connect(f2); node = f2; }
    node.connect(g); g.connect(out);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  function noise(dur, o = {}) {
    if (!ac) return;
    const t = now() + (o.delay || 0);
    const s = ac.createBufferSource(); s.buffer = nbuf;
    const f = ac.createBiquadFilter(); f.type = o.ft || 'bandpass';
    f.frequency.setValueAtTime(o.f || 3000, t);
    if (o.fto) f.frequency.exponentialRampToValueAtTime(o.fto, t + dur);
    f.Q.value = o.q || 1.5;
    const g = ac.createGain(), v = o.vol == null ? 0.3 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (o.att || 0.002));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out);
    s.start(t, Math.random() * 0.08); s.stop(t + dur + 0.05);
  }

  // 「カチッ」：プラスチックのツメがはまる2段の音
  function click() {
    noise(0.025, { f: 4200, q: 2.5, vol: 0.55 });
    tone(190, 0.07, { to: 90, vol: 0.18, type: 'triangle' });
    noise(0.03, { f: 2600, q: 3, vol: 0.5, delay: 0.055 });
    tone(2300, 0.06, { vol: 0.07, delay: 0.055 });
  }
  // 「バコンッ」：はまった衝撃。k（0..1）は部品の大きさ
  function bang(k) {
    if (!ac) return;
    tone(150 - 70 * k, 0.16 + 0.3 * k, { to: 42, vol: 0.1 + 0.28 * k, type: 'sine' });
    noise(0.06 + 0.14 * k, { ft: 'lowpass', f: 700 + 900 * k, q: 0.8, vol: 0.12 + 0.3 * k });
    noise(0.03, { f: 3600, q: 2, vol: 0.25 + 0.3 * k });
    tone(2400, 0.05, { vol: 0.05 + 0.04 * k, delay: 0.01 });
    if (k > 0.5) [[620, 0.05], [1390, 0.03], [2210, 0.02]].forEach(([f, v]) => tone(f * (1.2 - k * 0.3), 0.4 + 0.4 * k, { vol: v * k, delay: 0.02 }));
  }
  // 回して／すべらせて「カチリ」とロック
  function lock() {
    noise(0.02, { f: 5200, q: 3, vol: 0.35 });
    noise(0.02, { f: 4200, q: 3, vol: 0.3, delay: 0.06 });
    tone(1900, 0.06, { vol: 0.05, delay: 0.06 });
  }
  // 金属フレームを置いた「コトン」
  function clank() {
    [[523, 0.10], [1187, 0.05], [1960, 0.03], [2840, 0.02]].forEach(([f, v]) => tone(f, 0.6, { vol: v, delay: 0.06 }));
  }
  function pick() { tone(520, 0.1, { to: 820, vol: 0.12 }); }
  function back() { tone(640, 0.18, { to: 360, vol: 0.1 }); }
  function ding() { tone(1568, 0.5, { vol: 0.08 }); tone(2093, 0.4, { vol: 0.05, delay: 0.08 }); }
  // モーターがまわる「ウィーン」
  function whirr(dur = 1, pitch = 1) {
    if (!ac) return;
    const t = now(), o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(60 * pitch, t);
    o.frequency.exponentialRampToValueAtTime(190 * pitch, t + dur * 0.35);
    o.frequency.exponentialRampToValueAtTime(80 * pitch, t + dur);
    f.type = 'lowpass'; f.frequency.value = 700;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.08);
    g.gain.setValueAtTime(0.09, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  // サーボの「ジジッ」
  function servo(dur = 0.4) {
    if (!ac) return;
    const t = now(), o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(700, t); o.frequency.linearRampToValueAtTime(980, t + dur);
    f.type = 'lowpass'; f.frequency.value = 1400;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.025, t + 0.03);
    g.gain.setValueAtTime(0.025, t + dur - 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  // 電気が流れる「ピューン」
  function zap() {
    tone(260, 0.55, { to: 1500, vol: 0.09, type: 'triangle' });
    noise(0.5, { f: 6000, fto: 9000, q: 1, vol: 0.04 });
  }
  function power() {
    tone(180, 0.7, { to: 900, vol: 0.12, type: 'triangle', att: 0.05 });
    tone(360, 0.7, { to: 1800, vol: 0.04, att: 0.05 });
  }
  const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
  function boot() {
    [72, 76, 79, 84].forEach((n, i) => tone(NOTE(n), 0.22, { vol: 0.11, type: 'triangle', delay: i * 0.12 }));
    tone(NOTE(88), 0.6, { vol: 0.08, type: 'sine', delay: 0.5 });
  }
  // ロボットの声「ピポッ」
  function beep() {
    const pent = [72, 74, 76, 79, 81, 84];
    const n = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) {
      const a = NOTE(pent[Math.floor(Math.random() * pent.length)]);
      tone(a, 0.09, { to: a * (Math.random() < 0.5 ? 1.25 : 0.8), vol: 0.07, type: 'sine', delay: i * 0.1 });
    }
  }
  function hop() { tone(330, 0.16, { to: 660, vol: 0.07, type: 'triangle' }); }
  function land() { tone(120, 0.08, { to: 70, vol: 0.12 }); }
  function lift() { servo(0.6); }
  // おどりの音楽（短いループを指定秒数ぶん）
  function music(sec) {
    if (!ac) return;
    const mel = [76, 79, 84, 79, 81, 79, 76, 72, 74, 76, 79, 76, 74, 72, 74, 79];
    const bas = [48, 48, 55, 55, 53, 53, 55, 55];
    const step = 0.2, n = Math.floor(sec / step);
    for (let i = 0; i < n; i++) {
      const m = mel[i % mel.length];
      if (i % 4 !== 3) tone(NOTE(m), 0.16, { vol: 0.06, type: 'triangle', delay: i * step });
      if (i % 2 === 0) tone(NOTE(bas[(i / 2) % bas.length]), 0.3, { vol: 0.08, type: 'sine', delay: i * step });
      if (i % 4 === 2) noise(0.04, { f: 7000, q: 1, vol: 0.03, delay: i * step });
    }
  }
  // 走行中のモーター音（音量は速さに比例・ごく小さく）
  function drive(v) {
    if (!ac) return;
    if (!drv) {
      const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
      o.type = 'sawtooth'; o.frequency.value = 70; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0;
      o.connect(f); f.connect(g); g.connect(out); o.start();
      drv = { o, g };
    }
    const t = now();
    drv.g.gain.setTargetAtTime(Math.min(1, v) * 0.045, t, 0.05);
    drv.o.frequency.setTargetAtTime(60 + 90 * Math.min(1, v), t, 0.08);
  }
  return { init, click, bang, lock, clank, pick, back, ding, whirr, servo, zap, power, boot, beep, hop, land, lift, music, drive };
})();
