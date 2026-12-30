// 音。録音素材は使わず、すべてその場で合成する。
// VOICES は目印の「声」。pulses は声のリズムで、同じ拍で色の輪が広がる(音を出せない時も見て分かる)。
import { ok, rand } from './kit.js';

export const VOICES = {
  palm: { color: ok(0.9, 0.19, 115), dur: 0.75, pulses: [0, 0.16, 0.38] }, parasol: { color: ok(0.7, 0.2, 20), dur: 0.8, pulses: [0, 0.1, 0.2, 0.34] }, drum: { color: ok(0.75, 0.17, 60), dur: 0.95, pulses: [0, 0.28, 0.42, 0.62] },
  bell: { color: ok(0.88, 0.16, 90), dur: 1.3, pulses: [0] }, boat: { color: ok(0.65, 0.14, 245), dur: 0.9, pulses: [0, 0.5] }, mushroom: { color: ok(0.75, 0.17, 5), dur: 0.8, pulses: [0, 0.3] },
  frog: { color: ok(0.6, 0.17, 146), dur: 1.1, pulses: [0, 0.18, 0.55, 0.73] }, parrot: { color: ok(0.72, 0.2, 35), dur: 0.95, pulses: [0, 0.42] }, windmill: { color: ok(0.75, 0.14, 215), dur: 1.0, pulses: [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72] },
  statue: { color: ok(0.72, 0.09, 65), dur: 1.4, pulses: [0, 0.7] }, pillar: { color: ok(0.9, 0.06, 85), dur: 1.0, pulses: [0, 0.32] }, geyser: { color: ok(0.85, 0.09, 215), dur: 1.4, pulses: [0, 0.14, 0.28, 0.45] },
  lighthouse: { color: ok(0.97, 0.045, 95), dur: 1.5, pulses: [0, 0.75] }, owl: { color: ok(0.7, 0.16, 300), dur: 1.35, pulses: [0, 0.5, 0.78] }, crystal: { color: ok(0.82, 0.13, 200), dur: 1.1, pulses: [0, 0.09, 0.18, 0.27, 0.4] },
};
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
// 段階ごとの曲。'.' は休み。旋律は音階の度数、和音は根音からの半音。
const SONGS = [
  { bpm: 104, key: 60, lead: 'marimba', chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14], [0, 4, 7]], tune: [7, null, 9, 7, 4, null, 0, null, 5, null, 9, 12, 9, null, null, null, 7, 11, null, 14, 11, null, 7, null, 12, null, 7, 4, 0, null, null, null, 16, null, 14, 12, 9, null, 12, null, 14, 12, 9, null, 5, null, null, null, 7, null, 9, 11, 14, null, 11, null, 12, null, null, 7, 12, null, null, null] },
  { bpm: 116, key: 55, lead: 'marimba', chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14], [0, 4, 7], [4, 7, 11], [5, 9, 12], [7, 11, 14]], tune: [12, 12, null, 16, 14, null, 12, null, 9, null, 12, null, 16, null, null, null, 17, null, 16, 14, 12, null, 9, null, 14, null, 11, null, 7, null, null, null, 12, null, 14, 16, 19, null, 16, null, 14, null, 16, 14, 11, null, null, null, 9, 12, null, 14, 12, null, 9, null, 11, null, 14, null, 12, null, null, null] },
  { bpm: 88, key: 57, lead: 'pluck', chords: [[0, 3, 7], [0, 3, 7], [5, 8, 12], [0, 3, 7], [8, 12, 15], [10, 14, 17], [5, 8, 12], [7, 11, 14]], tune: [0, null, null, 3, 7, null, null, null, 8, null, 7, null, 3, null, null, null, 5, null, null, 8, 12, null, 10, 8, 7, null, null, null, null, null, null, null, 15, null, 14, 12, 8, null, null, null, 14, null, 12, 10, 14, null, null, null, 12, null, 8, null, 5, null, 8, null, 7, null, null, 11, 14, null, null, null] },
  { bpm: 76, key: 63, lead: 'box', chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14], [4, 7, 11], [9, 12, 16], [5, 9, 12], [7, 10, 14]], tune: [16, null, null, 14, 12, null, 7, null, 12, null, null, 11, 9, null, null, null, 9, null, 12, null, 17, null, 16, null, 14, null, null, null, null, null, 7, null, 16, null, 19, null, 16, null, 14, null, 12, null, 16, null, 12, null, 9, null, 17, null, 16, 14, 12, null, 9, null, 14, null, null, null, null, null, null, null] },
];

export class Sound {
  constructor() {
    this.ctx = null; this.song = -1; this.r = rand(77); this.born = 0;
    // 音はおまけ。端末側の都合で失敗しても、遊びの進行は決して止めない
    for (const k of ['wake', 'voice', 'bark', 'sniff', 'scoop', 'foot', 'pop', 'paper', 'good', 'shell', 'brick', 'horn', 'shipHorn', 'gem', 'coinLand', 'rumble', 'stud', 'open', 'fanfare', 'firework', 'splash', 'cork', 'nope', 'music', 'duck', 'update']) { const f = this[k]; this[k] = (...a) => { try { return f.apply(this, a); } catch (e) { this.failed = String(e); } }; }
  }
  // 鳴らせる状態か。止まっている間に音の部品を積み上げない(起こした直後の1.5秒だけは待つ)
  get live() { return !!this.ctx && (this.ctx.state === 'running' || performance.now() - this.born < 1500); }
  // 最初に触れた時に音を起こす(iPad の決まり)
  wake() {
    if (!this.ctx) {
      if (this.failed) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* 対応していない端末ではそのまま */ }
      const c = new AC(); this.ctx = c; this.born = performance.now(); const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(c.destination);
      this.master = c.createGain(); this.master.gain.value = 0.85; this.master.connect(comp);
      const n = c.sampleRate * 2, b = (this.nb = c.createBuffer(1, n, c.sampleRate)), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const L = (c.sampleRate * 1.7) | 0, ir = c.createBuffer(2, L, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const q = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < L; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.45; q[i] = lp * Math.pow(1 - i / L, 3.1); } }
      const rv = c.createConvolver(); rv.buffer = ir; this.wet = c.createGain(); this.wet.gain.value = 0.55; this.wet.connect(rv); rv.connect(this.master);
      this.fx = c.createGain(); this.fx.connect(this.master); this.mus = c.createGain(); this.mus.gain.value = 0.0; this.mus.connect(this.master); const ms = c.createGain(); ms.gain.value = 0.35; this.mus.connect(ms); ms.connect(this.wet);
      this.sea = c.createGain(); this.sea.gain.value = 0; this.sea.connect(this.master); const s = c.createBufferSource(); s.buffer = b; s.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 260; lfo.connect(lg); lg.connect(f.frequency); const sg = c.createGain(); sg.gain.value = 0.055; s.connect(f); f.connect(sg); sg.connect(this.sea); s.start(); lfo.start(); this.sea.gain.linearRampToValueAtTime(1, c.currentTime + 3);
      this.next = c.currentTime + 0.2; this.step = 0;
    }
    if (this.ctx.state !== 'running') this.ctx.resume?.()?.catch?.(() => {});
  }
  get now() { return this.ctx ? this.ctx.currentTime : 0; }
  env(g, t, a, d, v) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  out(node, { pan = 0, wet = 0.25, bus = this.fx }) { const c = this.ctx; let n = node; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; n.connect(p); n = p; } n.connect(bus); if (wet) { const w = c.createGain(); w.gain.value = wet; n.connect(w); w.connect(this.wet); } }
  tone(t, f, d, v = 0.2, o = {}) {
    const c = this.ctx; if (!this.live || f > 15000) return; const s = c.createOscillator(), g = c.createGain(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); for (const [q, x] of o.bend || []) s.frequency.exponentialRampToValueAtTime(Math.max(20, x), t + q);
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + d + 0.1); }
    let n = s; if (o.lp) { const q = c.createBiquadFilter(); q.type = o.ft || 'lowpass'; q.frequency.setValueAtTime(o.lp, t); if (o.lp2) q.frequency.exponentialRampToValueAtTime(o.lp2, t + d); q.Q.value = o.q || 0.8; n.connect(q); n = q; }
    n.connect(g); if (o.pulse) { const [w, k] = o.pulse; g.gain.setValueAtTime(0.0001, t); for (let i = 0; i < k; i++) { const x = t + i * w; g.gain.linearRampToValueAtTime(Math.max(0.001, v * Math.sin(Math.PI * (i / k * 0.9 + 0.08))), x + 0.003); g.gain.exponentialRampToValueAtTime(0.0002, x + w * 0.96); } } else this.env(g, t, o.a ?? 0.004, d, v); this.out(g, o); s.start(t); s.stop(t + (o.a ?? 0.004) + d + 0.05);
  }
  hiss(t, d, v, f1, f2 = f1, o = {}) { const c = this.ctx; if (!this.live) return; const s = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(); s.buffer = this.nb; q.type = o.ft || 'bandpass'; q.Q.value = o.q || 1; q.frequency.setValueAtTime(f1, t); q.frequency.exponentialRampToValueAtTime(f2, t + d); s.connect(q); q.connect(g); this.env(g, t, o.a ?? 0.004, d, v); this.out(g, o); s.start(t, Math.random() * 1.5); s.stop(t + (o.a ?? 0.004) + d + 0.05); }
  bellTone(t, f, d, v, o = {}) { for (const [r, a, k] of [[1, 1, 1], [2.0, 0.55, 0.7], [2.76, 0.38, 0.5], [5.4, 0.2, 0.28], [0.5, 0.35, 1.2]]) this.tone(t, f * r, d * k, v * a, { wet: 0.5, ...o }); }
  mallet(t, f, v, o = {}) { this.tone(t, f, 0.42, v, { wet: 0.22, ...o }); this.tone(t, f * 3.98, 0.09, v * 0.32, { wet: 0.1, ...o }); this.hiss(t, 0.018, v * 0.3, 2600, 2600, o); }
  pluck(t, f, v, o = {}) { this.tone(t, f, 0.7, v * 0.8, { type: 'triangle', lp: 3200, lp2: 500, ...o }); this.tone(t, f * 2, 0.3, v * 0.25, { type: 'sawtooth', lp: 2600, lp2: 400, ...o }); }
  boxNote(t, f, v, o = {}) { this.tone(t, f, 1.3, v, { wet: 0.6, ...o }); this.tone(t, f * 3.01, 0.4, v * 0.22, { wet: 0.5, ...o }); this.tone(t, f * 6.1, 0.12, v * 0.1, { wet: 0.4, ...o }); }

  voice(type, t = this.now + 0.01, v = 1, pan = 0) {
    if (!this.ctx) return; const o = { pan };
    const V = {
      palm: () => [[0, 392], [0.16, 523], [0.38, 330]].forEach(([d, f]) => { this.mallet(t + d, f, 0.42 * v, o); this.tone(t + d, f * 0.5, 0.12, 0.2 * v, { ...o, bend: [[0.1, f * 0.4]] }); }),
      parasol: () => [523, 659, 784, 1047].forEach((f, i) => this.pluck(t + [0, 0.1, 0.2, 0.34][i], f, 0.34 * v, o)),
      drum: () => [[0, 1], [0.28, 0.6], [0.42, 0.6], [0.62, 1]].forEach(([d, a]) => { this.tone(t + d, a > 0.8 ? 165 : 230, 0.3, 0.75 * a * v, { ...o, bend: [[0.09, a > 0.8 ? 74 : 130]], wet: 0.2 }); this.hiss(t + d, 0.05, 0.3 * a * v, 900, 300, o); }),
      bell: () => this.bellTone(t, 622, 2.4, 0.36 * v, o),
      boat: () => { for (const d of [0, 0.5]) { for (let i = 0; i < 9; i++) this.tone(t + d + i * 0.034 * (1 - i * 0.03), 90 + i * 8, 0.03, 0.4 * v, { ...o, type: 'sawtooth', lp: 700 + i * 90 + d * 500, ft: 'bandpass', q: 5, wet: 0.2 }); } },
      mushroom: () => [[0, 1], [0.3, 1.33]].forEach(([d, k]) => this.tone(t + d, 210 * k, 0.4, 0.42 * v, { ...o, type: 'triangle', bend: [[0.08, 520 * k], [0.4, 170 * k]], vib: [17, 45] })),
      frog: () => [0, 0.55].forEach((b) => [[0, 13, 620, 980], [0.18, 17, 900, 560]].forEach(([d, n, f1, f2]) => this.tone(t + b + d, 205, n * 0.0165, 0.85 * v, { ...o, type: 'sawtooth', bend: [[n * 0.0165, 235]], lp: f1, lp2: f2, ft: 'bandpass', q: 3.2, pulse: [0.0165, n], wet: 0.12 }))),
      parrot: () => { this.tone(t, 1750, 0.3, 0.26 * v, { ...o, a: 0.03, bend: [[0.16, 2750], [0.3, 2450]], vib: [31, 70] }); this.tone(t + 0.42, 2850, 0.36, 0.26 * v, { ...o, a: 0.02, bend: [[0.1, 2050], [0.36, 1350]], vib: [26, 60] }); },
      windmill: () => { for (let i = 0; i < 9; i++) { const d = i * 0.12; this.tone(t + d, i % 2 ? 1180 : 940, 0.045, 0.3 * v * (1 - i * 0.07), { ...o, type: 'triangle' }); this.hiss(t + d, 0.03, 0.32 * v * (1 - i * 0.07), 2400, 1800, { ...o, q: 3 }); } this.hiss(t, 1.0, 0.06 * v, 500, 900, { ...o, a: 0.3 }); },
      statue: () => [0, 0.7].forEach((d, i) => [1, 1.5, 2.01].forEach((k, j) => this.tone(t + d, (i ? 98 : 116) * k, 0.55, 0.3 * v / (j + 1), { ...o, type: 'sawtooth', a: 0.1, lp: 330, q: 3, vib: [5.5, 2.4], wet: 0.4 }))),
      pillar: () => [[0, 740], [0.32, 988]].forEach(([d, f]) => { this.tone(t + d, f, 0.42, 0.34 * v, { ...o, wet: 0.5 }); this.tone(t + d, f * 2.62, 0.15, 0.13 * v, { ...o, wet: 0.5 }); this.hiss(t + d, 0.03, 0.4 * v, 3400, 2400, o); }),
      geyser: () => { [0, 0.14, 0.28].forEach((d, i) => this.tone(t + d, 260 + i * 70, 0.09, 0.34 * v, { ...o, bend: [[0.09, 620 + i * 120]] })); this.hiss(t + 0.42, 0.95, 0.42 * v, 900, 5200, { ...o, a: 0.12, q: 0.7 }); },
      lighthouse: () => [0, 0.75].forEach((d, i) => [1, 1.26, 2].forEach((k, j) => this.tone(t + d, 131 * k, i ? 0.85 : 0.5, 0.26 * v / (j * 0.6 + 1), { ...o, type: 'sawtooth', a: 0.06, lp: 620, wet: 0.5 }))),
      owl: () => [[0, 0.36], [0.5, 0.2], [0.78, 0.42]].forEach(([d, l]) => { this.tone(t + d, 392, l, 0.5 * v, { ...o, a: 0.07, bend: [[l, 335]], vib: [6, 5], wet: 0.45 }); this.tone(t + d, 784, l, 0.07 * v, { ...o, a: 0.07, bend: [[l, 670]] }); this.hiss(t + d, l, 0.05 * v, 520, 420, { ...o, a: 0.05, q: 4 }); }),
      crystal: () => [1568, 1976, 2349, 3136, 2637].forEach((f, i) => { this.tone(t + [0, 0.09, 0.18, 0.27, 0.4][i], f, 0.9, 0.17 * v, { ...o, wet: 0.9 }); this.tone(t + [0, 0.09, 0.18, 0.27, 0.4][i], f * 2.01, 0.35, 0.05 * v, { ...o, wet: 0.9 }); }),
    };
    V[type]?.();
  }
  bark(n = 2, hi = 0) { if (!this.ctx) return; for (let i = 0; i < n; i++) { const t = this.now + 0.01 + i * 0.24, k = 1 + hi * 0.12; this.tone(t, 420 * k, 0.13, 0.5, { type: 'sawtooth', bend: [[0.04, 760 * k], [0.13, 380 * k]], lp: 1500, ft: 'bandpass', q: 1.3, wet: 0.2 }); this.tone(t, 210 * k, 0.12, 0.4, { type: 'square', bend: [[0.04, 380 * k], [0.12, 190 * k]], lp: 900 }); this.hiss(t, 0.09, 0.22, 1700, 900, { q: 1.1 }); } }
  sniff() { if (!this.ctx) return; for (const d of [0, 0.13]) this.hiss(this.now + d, 0.075, 0.13, 1900, 3300, { a: 0.02, q: 2.2, wet: 0.05 }); }
  scoop(i = 0, deep = 0) { if (!this.ctx) return; const t = this.now; this.hiss(t, 0.15, 0.5, 1500 - i * 180, 500, { q: 0.8, a: 0.012, wet: 0.08 }); this.hiss(t + 0.03, 0.22, 0.16, 4200, 2400, { q: 0.6, a: 0.03, wet: 0.05 }); this.tone(t, 170 - i * 14, 0.09, 0.32, { bend: [[0.09, 80]], wet: 0.05 }); if (deep) this.tone(t, 90, 0.3, 0.4, { bend: [[0.3, 45]] }); }
  foot() { if (!this.ctx) return; this.hiss(this.now, 0.035, 0.06, 2600, 1500, { q: 0.9, wet: 0 }); }
  pop(k = 0) { if (!this.ctx) return; const t = this.now, f = midi(72 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][Math.min(12, k)]); this.tone(t, f * 0.5, 0.1, 0.4, { bend: [[0.05, f]], wet: 0.15 }); this.mallet(t + 0.03, f, 0.3); this.boxNote(t + 0.03, f * 2, 0.1); }
  paper() { if (!this.ctx) return; const t = this.now; for (let i = 0; i < 6; i++) this.hiss(t + i * 0.035 + this.r() * 0.02, 0.05, 0.13 * (1 - i * 0.1), 3800 + this.r() * 2500, 2600, { q: 0.7, wet: 0.1 }); }
  good() { if (!this.ctx) return; [67, 72, 76, 79, 84].forEach((n, i) => { this.mallet(this.now + i * 0.075, midi(n), 0.3); this.boxNote(this.now + i * 0.075, midi(n + 12), 0.09); }); }
  shell() { if (!this.ctx) return; [76, 81].forEach((n, i) => this.boxNote(this.now + i * 0.1, midi(n), 0.24)); }
  brick(i) { if (!this.ctx) return; this.scoop(1); this.mallet(this.now + 0.09, midi(60 + [0, 2, 4, 7, 9, 12, 14, 16][i % 8]), 0.4); }
  horn() { if (!this.ctx) return; [[0, 67, 0.14], [0.17, 67, 0.14], [0.34, 72, 0.4]].forEach(([d, n, l]) => [1, 2, 3].forEach((k, j) => this.tone(this.now + d, midi(n) * k, l, 0.2 / (j + 1), { type: 'sawtooth', a: 0.02, lp: 1900, wet: 0.35 }))); }
  shipHorn() { if (!this.ctx) return; [1, 1.26, 1.5].forEach((k) => this.tone(this.now, 164 * k, 1.1, 0.2, { type: 'sawtooth', a: 0.08, lp: 760, wet: 0.5 })); }
  gem(i = 0) { if (!this.ctx) return; const f = midi(84 + [0, 4, 7, 12, 2, 9][Math.abs(i | 0) % 6]); this.tone(this.now, f, 0.35, 0.09, { wet: 0.5 }); this.tone(this.now, f * 2.7, 0.12, 0.035, { wet: 0.4 }); }
  coinLand() { if (!this.ctx) return; const f = 2100 + this.r() * 900; this.tone(this.now, f, 0.16, 0.05, { wet: 0.2 }); this.tone(this.now + 0.03, f * 1.5, 0.12, 0.035, { wet: 0.2 }); }
  rumble() { if (!this.ctx) return; this.hiss(this.now, 1.3, 0.8, 90, 140, { ft: 'lowpass', a: 0.4, wet: 0.1 }); this.tone(this.now, 48, 1.3, 0.4, { a: 0.4, bend: [[1.3, 70]] }); }
  stud(i) { if (!this.ctx) return; this.boxNote(this.now, midi(72 + [0, 4, 7, 12, 16, 19][i % 6]), 0.32); }
  open() { if (!this.ctx) return; const t = this.now; for (let i = 0; i < 7; i++) this.tone(t + i * 0.035, 130 + i * 14, 0.035, 0.25, { type: 'sawtooth', lp: 900, ft: 'bandpass', q: 4 }); this.hiss(t + 0.25, 1.4, 0.13, 2500, 7500, { a: 0.4, wet: 0.7 }); }
  fanfare() { if (!this.ctx) return; const t = this.now; [[0, [60, 64, 67], 0.16], [0.18, [60, 64, 67], 0.16], [0.36, [60, 64, 67], 0.16], [0.54, [65, 69, 72], 0.34], [0.92, [67, 71, 74], 0.34], [1.3, [72, 76, 79, 84], 1.3]].forEach(([d, ns, l]) => ns.forEach((n) => { this.tone(t + d, midi(n), l, 0.15, { type: 'sawtooth', a: 0.015, lp: 2400, wet: 0.4 }); this.boxNote(t + d, midi(n + 12), 0.07); })); for (let i = 0; i < 14; i++) this.boxNote(t + 1.35 + i * 0.07, midi(84 + [0, 4, 7, 12, 16, 12, 7][i % 7]), 0.05); }
  firework() { if (!this.ctx) return; const t = this.now; this.hiss(t, 0.7, 0.32, 1500, 260, { ft: 'lowpass', wet: 0.6 }); for (let i = 0; i < 8; i++) this.hiss(t + 0.18 + this.r() * 0.5, 0.03, 0.12, 5200, 4200, { q: 2, wet: 0.5 }); }
  splash() { if (!this.ctx) return; this.hiss(this.now, 0.35, 0.3, 700, 2600, { a: 0.02, q: 0.7, wet: 0.2 }); this.tone(this.now + 0.05, 380, 0.12, 0.18, { bend: [[0.12, 780]] }); }
  cork() { if (!this.ctx) return; this.tone(this.now, 330, 0.09, 0.6, { bend: [[0.05, 880]] }); this.hiss(this.now, 0.05, 0.3, 1400, 900); }
  nope() { if (!this.ctx) return; this.mallet(this.now, midi(67), 0.24); this.mallet(this.now + 0.12, midi(64), 0.24); }

  music(i) { this.song = i; if (this.ctx) { const g = this.mus.gain; g.cancelScheduledValues(this.now); g.setTargetAtTime(i < 0 ? 0 : 0.34, this.now, 0.6); this.next = Math.max(this.next, this.now + 0.25); this.step = 0; } }
  duck(on) { if (this.ctx && this.song >= 0) this.mus.gain.setTargetAtTime(on ? 0.05 : 0.34, this.now, on ? 0.08 : 0.5); }
  update() {
    if (!this.ctx || this.song < 0 || this.ctx.state !== 'running') return; const S = SONGS[this.song % 4], e = 30 / S.bpm; if (this.next < this.now - 0.5) this.next = this.now + 0.1;
    while (this.next < this.now + 0.35) {
      const k = this.step % 64, t = this.next + (k % 2 ? e * 0.1 : 0), ch = S.chords[(k / 8) | 0], o = { bus: this.mus, wet: 0 }, n = S.tune[k];
      if (n != null) { const f = midi(S.key + 12 + n); S.lead === 'marimba' ? this.mallet(t, f, 0.34, o) : S.lead === 'pluck' ? this.pluck(t, f, 0.36, o) : this.boxNote(t, f * 1.0, 0.26, o); }
      const u = k % 8; if (S.lead === 'box') { if (u % 2 === 0) this.boxNote(t, midi(S.key + ch[(u / 2) % 3]), 0.09, o); } else if (u === 2 || u === 6 || u === 5) ch.forEach((q, i) => this.pluck(t + i * 0.012, midi(S.key + q), 0.085, { ...o, pan: 0.25 }));
      if (u === 0 || (u === 4 && S.lead !== 'box')) this.tone(t, midi(S.key - 24 + ch[u ? 2 : 0]), 0.5, 0.34, { ...o, type: 'triangle', lp: 420 });
      if (S.lead !== 'box') { if (u % 2) this.hiss(t, 0.03, 0.05, 6200, 6200, { ...o, pan: -0.3 }); if (S.lead === 'pluck' && (u === 0 || u === 3 || u === 6)) this.tone(t, 120, 0.2, 0.25, { ...o, bend: [[0.1, 66]] }); }
      this.next += e; this.step++;
    }
  }
}
