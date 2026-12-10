// ---------- 小さな道具 ----------
'use strict';
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const easeOut = t => { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t) * (1 - t); };
const easeBack = t => { t = clamp(t, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
  return g;
}
function rad(ctx, x, y, r0, r1, stops, x1, y1) {
  const g = ctx.createRadialGradient(x, y, r0, x1 === undefined ? x : x1, y1 === undefined ? y : y1, r1);
  for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
  return g;
}
function ell(ctx, x, y, rx, ry, rot) {
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU);
}
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  return c;
}

// ---------- 音（WebAudio・やさしい音量） ----------
const Snd = (() => {
  let ac = null, master = null, noiseBuf = null;
  function init() {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
        ac = new AC();
        master = ac.createGain();
        master.gain.value = 0.55;
        const comp = ac.createDynamicsCompressor();
        comp.threshold.value = -20; comp.ratio.value = 4;
        master.connect(comp); comp.connect(ac.destination);
        // 無音を一度鳴らして iOS のロックを外す
        const b = ac.createBuffer(1, 1, 22050);
        const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0);
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state !== 'running') ac.resume();
    } catch (e) { }
  }
  const ok = () => ac && master;
  function tone(f, dur, o) {
    if (!ok()) return;
    o = o || {};
    const t0 = ac.currentTime + (o.at || 0);
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + (o.slide || dur));
    if (o.vib) {
      const l = ac.createOscillator(), lg = ac.createGain();
      l.frequency.value = o.vib; lg.gain.value = f * 0.04;
      l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + dur + 0.05);
    }
    const v = (o.vol || 0.1);
    const a = o.attack || 0.008;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  function noise(dur, o) {
    if (!ok()) return;
    o = o || {};
    const t0 = ac.currentTime + (o.at || 0);
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter();
    f.type = o.filter || 'bandpass';
    f.frequency.setValueAtTime(o.f || 1200, t0);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t0 + dur);
    f.Q.value = o.q || 1;
    const g = ac.createGain();
    const v = o.vol || 0.05;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (o.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t0); s.stop(t0 + dur + 0.05);
  }
  const S = {
    init,
    tap() { tone(880, 0.08, { vol: 0.04 }); },
    pick() { tone(988, 0.16, { type: 'triangle', vol: 0.09 }); tone(1319, 0.3, { type: 'triangle', vol: 0.08, at: 0.08 }); },
    shutter() {
      noise(0.05, { filter: 'highpass', f: 3500, vol: 0.12 });
      noise(0.06, { filter: 'highpass', f: 2500, vol: 0.08, at: 0.07 });
      noise(0.45, { f: 300, to: 2400, q: 1.5, vol: 0.05, at: 0.1, attack: 0.15 });
    },
    sparkle() { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone(f, 0.35, { vol: 0.045, at: i * 0.07 })); },
    insert() { tone(240, 0.18, { to: 170, vol: 0.14 }); tone(1568, 0.4, { vol: 0.05, at: 0.14 }); },
    power() { [392, 494, 587, 784].forEach((f, i) => tone(f, 1.6, { vol: 0.035, attack: 0.5, at: i * 0.12 })); },
    warp() { tone(300, 0.9, { to: 1400, vol: 0.06, attack: 0.2 }); S.sparkle(); },
    rewind() { tone(760, 0.8, { to: 260, type: 'triangle', vol: 0.06, vib: 14, attack: 0.05 }); noise(0.8, { f: 2000, to: 500, q: 2, vol: 0.025 }); },
    fall() { tone(880, 0.6, { to: 380, vol: 0.05, vib: 6 }); },
    rotate() { tone(620, 0.07, { vol: 0.05, type: 'triangle' }); noise(0.25, { f: 600, to: 1800, q: 2, vol: 0.04 }); },
    mew() { tone(620, 0.38, { to: 920, slide: 0.12, type: 'triangle', vol: 0.06, attack: 0.03 }); tone(900, 0.25, { to: 560, type: 'sine', vol: 0.035, at: 0.13 }); },
    pop(i) { tone(520 + (i || 0) * 60, 0.12, { to: 900 + (i || 0) * 60, vol: 0.05 }); },
    hop() { tone(420, 0.12, { to: 700, vol: 0.035 }); },
    bird() { const b = 2600 + Math.random() * 900; tone(b, 0.07, { to: b * 1.3, vol: 0.016 }); tone(b * 1.1, 0.07, { to: b * 1.4, vol: 0.014, at: 0.11 }); },
    fanfare() {
      const n = [523, 659, 784, 1047, 784, 1047, 1319];
      n.forEach((f, i) => { tone(f, 0.5, { vol: 0.06, at: i * 0.16 }); tone(f * 2, 0.3, { vol: 0.015, at: i * 0.16 }); });
    },
    chime(i) { const f = [784, 880, 988, 1175, 1319][(i || 0) % 5]; tone(f, 0.6, { vol: 0.05 }); tone(f * 2, 0.4, { vol: 0.015 }); },
    develop() { [262, 330, 392].forEach((f, i) => tone(f, 1.8, { vol: 0.025, attack: 0.6, at: i * 0.05 })); },
  };
  return S;
})();
