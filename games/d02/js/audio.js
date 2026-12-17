'use strict';
/* =========================================================
   おと（WebAudio で その場で つくる）
   ========================================================= */
window.SFX = (function () {
  let ac = null, master = null, noiseBuf = null;

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.0, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // iOS の ロック解除用に むおんを ならす
    const b = ac.createBuffer(1, 1, 22050); const s = ac.createBufferSource(); s.buffer = b; s.connect(master); s.start(0);
    if (ac.state === 'suspended') ac.resume();
  }
  function ok() { return !!ac && ac.state !== 'closed'; }
  function T() { return ac.currentTime; }

  function tone(f, dur, opt) {
    if (!ok()) return;
    opt = opt || {};
    const t0 = T() + (opt.at || 0);
    const o = ac.createOscillator(); const g = ac.createGain();
    o.type = opt.type || 'sine';
    o.frequency.setValueAtTime(f, t0);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t0 + (opt.slide || dur));
    if (opt.vib) {
      const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = opt.vib; lg.gain.value = opt.vibAmt || f * 0.04;
      l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + dur + 0.05);
    }
    const v = opt.vol == null ? 0.3 : opt.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (opt.attack || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(opt.dest || master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(dur, opt) {
    if (!ok()) return;
    opt = opt || {};
    const t0 = T() + (opt.at || 0);
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = opt.ftype || 'bandpass'; f.frequency.setValueAtTime(opt.f || 2000, t0); f.Q.value = opt.q || 1;
    if (opt.fto) f.frequency.exponentialRampToValueAtTime(opt.fto, t0 + dur);
    const g = ac.createGain(); const v = opt.vol == null ? 0.3 : opt.vol;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + (opt.attack || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.05);
  }

  const api = {
    init,
    // カシャッ
    shutter() {
      noise(0.05, { f: 3800, q: 0.8, vol: 0.55 });
      tone(1800, 0.03, { type: 'square', vol: 0.12 });
      noise(0.09, { f: 2400, q: 1.2, vol: 0.45, at: 0.07 });
      tone(900, 0.05, { type: 'square', vol: 0.08, at: 0.07 });
    },
    // ジジッ（まきあげ）
    wind() {
      for (let i = 0; i < 5; i++) noise(0.025, { f: 5200, q: 4, vol: 0.12, at: 0.18 + i * 0.045 });
    },
    // ピピッ（なきごえ）
    chirp(p) {
      p = p || 1;
      const base = 2200 * p;
      tone(base, 0.09, { to: base * 1.45, slide: 0.07, vol: 0.13, type: 'sine' });
      tone(base * 1.1, 0.1, { to: base * 1.6, slide: 0.08, vol: 0.12, type: 'sine', at: 0.13 });
    },
    // ぷっ ぷっ ぷっ（ためる）
    beat(i, n) {
      const notes = [523, 659, 784, 988, 1175];
      const f = notes[Math.min(notes.length - 1, i + Math.max(0, 3 - n))];
      tone(f, 0.12, { type: 'triangle', vol: 0.22 });
      tone(f * 2, 0.06, { type: 'sine', vol: 0.05 });
    },
    // ぼよーん（へんな ポーズ！）
    boing() {
      tone(330, 0.45, { to: 660, slide: 0.08, type: 'sine', vol: 0.32, vib: 18, vibAmt: 40 });
      tone(165, 0.3, { to: 300, slide: 0.06, type: 'triangle', vol: 0.18 });
    },
    // キラキラ（とれた！）
    sparkle() {
      const ns = [1047, 1319, 1568, 2093];
      ns.forEach((f, i) => tone(f, 0.28, { type: 'triangle', vol: 0.16, at: 0.05 + i * 0.07 }));
      ns.forEach((f, i) => tone(f * 2, 0.12, { type: 'sine', vol: 0.05, at: 0.06 + i * 0.07 }));
    },
    // あたらしい ポーズ！
    fanfare() {
      const ns = [784, 988, 1175, 1568];
      ns.forEach((f, i) => tone(f, 0.22, { type: 'square', vol: 0.06, at: 0.35 + i * 0.1 }));
      tone(1568, 0.6, { type: 'triangle', vol: 0.16, at: 0.75, vib: 6, vibAmt: 10 });
      tone(2093, 0.6, { type: 'triangle', vol: 0.1, at: 0.75 });
    },
    // ふつうの しゃしん（ぽふ）
    meh() {
      tone(440, 0.14, { type: 'triangle', vol: 0.14, to: 392, slide: 0.12 });
      tone(330, 0.2, { type: 'triangle', vol: 0.12, at: 0.14, to: 294, slide: 0.18 });
    },
    // きゃっ（はずかしい）
    kya() {
      tone(1400, 0.16, { to: 2300, slide: 0.12, type: 'sine', vol: 0.12, vib: 30, vibAmt: 60 });
    },
    // ひゅーひゅー（しらんぷり くちぶえ）
    whistle() {
      tone(1320, 0.18, { to: 1560, slide: 0.15, vol: 0.1, vib: 7, vibAmt: 20 });
      tone(1560, 0.22, { to: 1180, slide: 0.2, vol: 0.1, at: 0.22, vib: 7, vibAmt: 20 });
    },
    // ぱたぱた
    flap() {
      for (let i = 0; i < 4; i++) noise(0.06, { f: 700, q: 0.7, vol: 0.12, at: i * 0.09 });
    },
    // びくっ
    startle() {
      tone(900, 0.08, { to: 1500, slide: 0.06, type: 'square', vol: 0.06 });
    },
    // ぽんっ（アルバムに はいる）
    pop() {
      tone(600, 0.12, { to: 1200, slide: 0.08, type: 'sine', vol: 0.25 });
      tone(1200, 0.1, { type: 'triangle', vol: 0.08, at: 0.06 });
    },
    // ぺらっ
    page() {
      noise(0.16, { f: 1500, fto: 4500, q: 0.6, vol: 0.2 });
    },
    tap() { tone(880, 0.06, { type: 'triangle', vol: 0.12 }); }
  };
  return api;
})();
