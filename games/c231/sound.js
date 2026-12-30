// sound.js — 割れる音を Web Audio で合成
(function () {
'use strict';
const A = window.SOUND = { muted: false, ctx: null };
let master, noiseBuf, last = {};
A.unlock = function () {
  if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  A.ctx = new C();
  master = A.ctx.createGain(); master.gain.value = A.muted ? 0 : 0.8;
  const comp = A.ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 6;
  master.connect(comp); comp.connect(A.ctx.destination);
  const n = A.ctx.sampleRate * 1.2;
  noiseBuf = A.ctx.createBuffer(1, n, A.ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
};
A.setMuted = function (m) { A.muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.8, A.ctx.currentTime, 0.02); };
function ok(key, gap) {
  if (!A.ctx || A.muted) return false;
  const t = A.ctx.currentTime;
  if (last[key] && t - last[key] < gap) return false;
  last[key] = t; return true;
}
function noise(t0, dur, f, q, gain, type) {
  const s = A.ctx.createBufferSource(); s.buffer = noiseBuf;
  const bp = A.ctx.createBiquadFilter(); bp.type = type || 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
  const g = A.ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(bp); bp.connect(g); g.connect(master);
  s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.05);
}
function ping(t0, f, dur, gain, type) {
  const o = A.ctx.createOscillator(); o.type = type || 'sine'; o.frequency.value = f;
  const g = A.ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
}
function thump(t0, f0, f1, dur, gain) {
  const o = A.ctx.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  const g = A.ctx.createGain();
  g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
}
// size: 0=小 1=中 2=大
A.shatter = function (size, energy) {
  if (!ok('sh' + size, 0.03)) return;
  const t = A.ctx.currentTime, e = Math.min(1, energy / 5);
  noise(t, 0.12 + size * 0.06, 3200 - size * 700, 0.8, 0.35 + 0.3 * e);
  noise(t, 0.35 + size * 0.15, 6500, 1.5, 0.12 + 0.1 * e, 'highpass');
  const n = 7 + size * 3;
  for (let i = 0; i < n; i++) {
    const dt = Math.random() * (0.05 + size * 0.04);
    ping(t + dt, 1800 + Math.random() * (5200 - size * 1200), 0.05 + Math.random() * 0.22, 0.03 + Math.random() * 0.05, Math.random() < 0.3 ? 'triangle' : 'sine');
  }
  if (size >= 1) thump(t, 160 - size * 30, 55, 0.25 + size * 0.1, 0.35 + size * 0.15);
};
A.tink = function (v) {
  if (!ok('tink', 0.025)) return;
  const t = A.ctx.currentTime;
  ping(t, 2600 + Math.random() * 4200, 0.04 + Math.random() * 0.08, Math.min(0.05, 0.012 * v), 'sine');
};
A.crack = function () { if (!ok('cr', 0.05)) return; const t = A.ctx.currentTime; noise(t, 0.06, 2400, 2, 0.35); ping(t, 1400, 0.05, 0.05, 'triangle'); };
A.bonk = function (big) { if (!ok('bk', 0.05)) return; const t = A.ctx.currentTime; ping(t, big ? 520 : 880, 0.18, 0.08, 'sine'); ping(t, big ? 1310 : 2210, 0.08, 0.04, 'sine'); };
A.wood = function (v) { if (!ok('wd', 0.06)) return; const t = A.ctx.currentTime; thump(t, 140, 60, 0.18, Math.min(0.6, 0.15 * v)); noise(t, 0.08, 700, 1, Math.min(0.3, 0.06 * v)); };
A.thud = function (v) { if (!ok('td', 0.08)) return; const t = A.ctx.currentTime; thump(t, 110, 40, 0.5, Math.min(0.9, 0.3 + v)); noise(t, 0.3, 300, 0.7, 0.4); };
A.crash = function () { if (!A.ctx || A.muted) return; const t = A.ctx.currentTime; thump(t, 90, 30, 1.0, 1.0); noise(t, 0.9, 500, 0.6, 0.6); noise(t + 0.05, 0.6, 4000, 0.8, 0.3); };
A.boom = function (c) { if (!ok('bm', 0.1)) return; const t = A.ctx.currentTime; thump(t, 220, 38, 0.7, 0.6 + c * 0.4); noise(t, 0.5, 900, 0.5, 0.3 + 0.3 * c, 'lowpass'); };
A.roll = function (v) { if (!ok('rl', 0.12)) return; const t = A.ctx.currentTime; noise(t, 0.14, 180, 0.8, Math.min(0.25, 0.05 * v), 'lowpass'); };
A.whoosh = function (v) { if (!ok('wh', 0.16)) return; const t = A.ctx.currentTime; noise(t, 0.2, 900 + v * 250, 1.2, Math.min(0.22, 0.03 * v)); };
A.click = function () { if (!ok('ck', 0.05)) return; const t = A.ctx.currentTime; ping(t, 1200, 0.05, 0.08, 'triangle'); };
A.fanfare = function (good) {
  if (!A.ctx || A.muted) return;
  const t = A.ctx.currentTime;
  const notes = good ? [523, 659, 784, 1047, 1319] : [440, 392, 330];
  notes.forEach(function (f, i) { ping(t + i * 0.11, f, 0.5, 0.09, 'triangle'); ping(t + i * 0.11, f * 2, 0.3, 0.03, 'sine'); });
};
})();
