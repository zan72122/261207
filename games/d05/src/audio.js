// Gentle WebAudio synth. Created on the first touch (iOS requires a user gesture).
let ctx = null, master = null, noiseBuf = null, ready = false;
const lastPlay = {};

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18; comp.ratio.value = 4;
  master = ctx.createGain(); master.gain.value = 0.32;
  master.connect(comp); comp.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // iOS unlock: play a silent buffer
  const b = ctx.createBufferSource(); b.buffer = ctx.createBuffer(1, 1, 22050); b.connect(ctx.destination); b.start(0);
  if (ctx.state === 'suspended') ctx.resume();
  ready = true;
}

function ok(name, minGap) {
  if (!ready || !ctx || ctx.state !== 'running') return false;
  const t = ctx.currentTime;
  if (lastPlay[name] && t - lastPlay[name] < minGap) return false;
  lastPlay[name] = t;
  return true;
}

function env(g, t, a, peak, dec) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
}

function tone(type, f0, f1, dur, vol, delay = 0, attack = 0.008) {
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(g, t, attack, vol, dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + attack + dur + 0.05);
  return o;
}

function noise(dur, vol, ftype, f0, f1, q = 1, delay = 0, attack = 0.005) {
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = ftype; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ctx.createGain(); env(g, t, attack, vol, dur);
  s.connect(f); f.connect(g); g.connect(master);
  s.start(t, Math.random() * 0.5); s.stop(t + attack + dur + 0.05);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export const sfx = {
  land(kind, strength) {
    if (!ok('land', 0.08)) return;
    const s = Math.min(1, Math.max(0.15, strength));
    if (kind === 'normal') {
      tone('sine', 110, 55, 0.18, 0.5 * s);
      noise(0.12, 0.12 * s, 'lowpass', 900, 300);
      tone('sine', 300, 520, 0.16, 0.06 * s, 0.07); // spring "boing"
    } else if (kind === 'water') {
      noise(0.35, 0.22 * s, 'bandpass', 900, 260, 1.5);
      tone('sine', 90, 50, 0.3, 0.4 * s);
      for (let i = 0; i < 4; i++) tone('sine', 380 + Math.random() * 400, 900 + Math.random() * 500, 0.06, 0.05 * s, 0.05 + i * 0.06 + Math.random() * 0.04);
    } else if (kind === 'fluffy') {
      noise(0.4, 0.2 * s, 'lowpass', 700, 200, 0.7, 0, 0.04);
      tone('sine', 80, 45, 0.3, 0.3 * s, 0, 0.03);
    } else if (kind === 'air') {
      tone('sine', 120, 70, 0.15, 0.45 * s);
      tone('sine', 160, 320, 0.28, 0.12 * s, 0.05); // "boyon"
      tone('triangle', 900, 700, 0.05, 0.03 * s, 0.02);
    } else {
      tone('sine', 100, 50, 0.15, 0.4 * s);
    }
  },
  jump(level) {
    if (!ok('jump', 0.1)) return;
    const f = SCALE[Math.min(SCALE.length - 1, level)];
    tone('sine', f * 0.8, f * 1.2, 0.14, 0.08);
  },
  feather() {
    if (!ok('feather', 0.25)) return;
    noise(0.5, 0.05, 'highpass', 3000, 5000, 0.5, 0, 0.1);
  },
  pillow(strength) {
    if (!ok('pillow', 0.07)) return;
    noise(0.16, 0.16 * Math.min(1, strength), 'lowpass', 600, 200, 0.7);
  },
  star(i) {
    if (!ok('star' + i, 0.05)) return;
    const f = SCALE[i % SCALE.length] * 1.5;
    tone('sine', f, f, 0.35, 0.09);
    tone('sine', f * 2, f * 2, 0.2, 0.025);
  },
  stamp() {
    if (!ok('stamp', 0.5)) return;
    tone('sine', 180, 120, 0.12, 0.35);
    noise(0.05, 0.15, 'bandpass', 2000, 1500, 2);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      tone('sine', f, f, 0.6, 0.1, 0.25 + i * 0.12);
      tone('sine', f * 3, f * 3, 0.25, 0.015, 0.25 + i * 0.12);
    });
  },
  hop() {
    if (!ok('hop', 0.3)) return;
    tone('sine', 300, 900, 0.45, 0.08);
  },
  press(kind) {
    if (!ok('press', 0.3)) return;
    if (kind === 'water') noise(0.4, 0.08, 'bandpass', 500, 250, 1.2, 0, 0.05);
    else noise(0.3, 0.06, 'lowpass', 500, 200, 0.7, 0, 0.05);
  },
  ripple() {
    if (!ok('ripple', 0.45)) return;
    tone('sine', 600 + Math.random() * 300, 1100 + Math.random() * 300, 0.07, 0.03);
  },
  suck() {
    if (!ok('suck', 0.6)) return;
    noise(0.25, 0.04, 'bandpass', 1500, 3500, 1, 0, 0.03);
  },
  get time() { return ctx ? ctx.currentTime : 0; },
};

// robot vacuum hum (continuous, very quiet)
let hum = null;
export function setHum(on) {
  if (!ready || !ctx) return;
  if (!hum) {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 95;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
    const g = ctx.createGain(); g.gain.value = 0;
    o.connect(f); f.connect(g); g.connect(master); o.start();
    hum = g;
  }
  hum.gain.setTargetAtTime(on ? 0.018 : 0.0, ctx.currentTime, 0.3);
}
