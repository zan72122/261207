// All sound is synthesised. The tune gains instruments as the basket fills,
// and every pick, catch and beep lands on notes that fit the current chord.
import { min, max, pow, floor, clamp, rnd, sin, PI, exp } from './util.js';

const hz = (m) => 440 * pow(2, (m - 69) / 12);
// Pentatonic ladder in F: whatever two people play together sounds friendly.
const PENTA = [65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89, 91, 93, 96, 98, 101];
export const ladder = (i) => PENTA[clamp(floor(i), 0, PENTA.length - 1)];

const BPM = 116, STEP = 60 / BPM / 2; // eighth notes
// 16 bars: chord root, chord tones, then a tune in eighths ('.' hold, '-' rest).
const CH = {
  F: [41, [65, 69, 72]], Dm: [38, [65, 69, 74]], Bb: [46, [65, 70, 74]], C: [36, [64, 67, 72]],
  Am: [45, [64, 69, 72]], Gm: [43, [62, 67, 70]], C7: [36, [64, 70, 72]], A7: [45, [61, 67, 69]],
};
const SONG = ['F', 'Dm', 'Bb', 'C', 'F', 'A7', 'Dm', 'C7', 'Bb', 'C', 'Am', 'Dm', 'Gm', 'C7', 'F', 'C7'];
const TUNE = [
  [72, 0, 74, 72, 69, 0, 72, 0], [77, 0, 74, 0, 69, 0, 0, 0], [70, 0, 74, 70, 65, 0, 70, 0], [72, 0, 67, 0, 64, 0, 0, 0],
  [72, 0, 74, 72, 77, 0, 81, 0], [79, 0, 76, 0, 73, 0, 0, 0], [74, 77, 0, 74, 72, 0, 69, 0], [70, 0, 67, 0, 72, 0, 0, 0],
  [74, 0, 74, 77, 74, 0, 70, 0], [76, 0, 76, 79, 76, 0, 72, 0], [81, 0, 79, 0, 76, 0, 72, 0], [77, 0, 74, 0, 69, 0, 0, 0],
  [70, 0, 74, 0, 79, 0, 77, 0], [76, 0, 72, 0, 70, 0, 67, 0], [69, 0, 72, 0, 77, 0, 0, 0], [0, 0, 0, 0, 72, 74, 76, 0],
];

class Sound {
  constructor() {
    this.ctx = null;
    this.level = 0; // 0..3 layers of the tune
    this.mode = 'shop';
    this.log = null;
    this.last = {};
  }
  unlock() {
    if (!this.ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      try { this.ctx = new A({ latencyHint: 'interactive' }); } catch (e) { return; }
      this.build();
    }
    if (this.ctx.state !== 'running' && !document.hidden) this.ctx.resume().catch(() => {});
  }
  build() {
    const c = this.ctx;
    this.out = c.createGain();
    this.out.gain.value = 1.35;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.18;
    this.out.connect(comp).connect(c.destination);
    this.end = comp;
    this.sfx = c.createGain(); this.sfx.gain.value = 0.9; this.sfx.connect(this.out);
    this.bgm = c.createGain(); this.bgm.gain.value = 0.27; this.bgm.connect(this.out);
    // Room: a second of soft noise.
    const n = floor(c.sampleRate * 1.1), ir = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * (0.75 - 0.6 * (i / n)); d[i] = lp * exp((-5.2 * i) / n) * min(1, i / 300); }
    }
    this.rev = c.createConvolver();
    this.rev.buffer = ir;
    const rg = c.createGain(); rg.gain.value = 0.5;
    this.rev.connect(rg).connect(this.out);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.noise = nb;
    this.next = c.currentTime + 0.1;
    this.pos = 0;
  }
  ok(key, gap) {
    if (this.log) this.log.push(key);
    if (!this.ctx || this.ctx.state !== 'running') return false;
    const t = this.ctx.currentTime;
    if (gap && t - (this.last[key] || -9) < gap) return false;
    this.last[key] = t;
    return true;
  }
  tone(f, t, dur, vol, { type = 'sine', to = 0, wet = 0.2, att = 0.003, bus = this.sfx, pan = 0, curve = 0 } = {}) {
    if (f > 15000) return null; // beyond hearing, and beyond what the output can carry
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(max(20, to), t + (curve || dur));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    let end = g;
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -0.8, 0.8); g.connect(p); end = p; }
    end.connect(bus);
    if (wet) { const w = c.createGain(); w.gain.value = wet; end.connect(w).connect(this.rev); }
    o.start(t);
    o.stop(t + dur + 0.02);
    return o;
  }
  hiss(t, dur, vol, f, { q = 1, to = 0, type = 'bandpass', bus = this.sfx, wet = 0.1 } = {}) {
    const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise;
    s.loop = true;
    b.type = type; b.Q.value = q;
    b.frequency.setValueAtTime(f, t);
    if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + min(0.01, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(b).connect(g).connect(bus);
    if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(this.rev); }
    s.start(t, rnd(0.8));
    s.stop(t + dur + 0.02);
  }
  marimba(m, t, vol = 0.3, o = {}) {
    const f = hz(m);
    this.tone(f, t, 0.55, vol, { wet: 0.25, ...o });
    this.tone(f * 3.93, t, 0.12, vol * 0.32, { wet: 0.1, ...o });
    this.tone(f * 9.2, t, 0.03, vol * 0.14, { wet: 0, ...o });
  }
  bell(m, t, vol = 0.2, o = {}) {
    const f = hz(m);
    this.tone(f, t, 1.1, vol, { wet: 0.5, ...o });
    this.tone(f * 2.756, t, 0.6, vol * 0.4, { wet: 0.4, ...o });
    this.tone(f * 5.4, t, 0.2, vol * 0.2, { wet: 0.3, ...o });
  }

  /* ----- one call per event ----- */
  touch(p) { if (this.ok('touch', 0.03)) { const t = this.ctx.currentTime; this.tone(520, t, 0.07, 0.16, { to: 760, pan: p }); } }
  pickup(note, p) { if (this.ok('pickup')) { const t = this.ctx.currentTime; this.tone(300, t, 0.13, 0.2, { to: 640, pan: p }); this.marimba(ladder(note % 7 + 2), t + 0.02, 0.24, { pan: p }); } }
  toss(p) { if (this.ok('toss', 0.03)) { const t = this.ctx.currentTime; this.hiss(t, 0.2, 0.12, 900, { to: 2400, q: 1.4 }); this.tone(420, t, 0.18, 0.12, { to: 980, pan: p }); } }
  bump(v, p) { if (this.ok('bump', 0.05)) { const t = this.ctx.currentTime, k = clamp(v / 9); this.tone(170 + rnd(40), t, 0.12, 0.1 + 0.22 * k, { to: 90, pan: p, wet: 0.08 }); this.hiss(t, 0.05, 0.05 + 0.09 * k, 700, { q: 0.8 }); } }
  catch(combo, p) {
    if (!this.ok('catch')) return;
    const t = this.ctx.currentTime, n = 4 + min(9, combo);
    this.marimba(ladder(n), t, 0.36, { pan: p });
    this.bell(ladder(n + 2), t + 0.07, 0.17, { pan: p });
    this.hiss(t + 0.02, 0.25, 0.05, 6500, { q: 0.7 });
  }
  scoop(p) { if (this.ok('scoop')) { const t = this.ctx.currentTime; this.marimba(ladder(3 + floor(rnd(3))), t, 0.26, { pan: p }); this.tone(200, t, 0.1, 0.14, { to: 120 }); } }
  boing(p) { if (this.ok('boing', 0.08)) { const t = this.ctx.currentTime; for (let i = 0; i < 4; i++) this.tone(190 + i * 22, t + i * 0.075, 0.11, 0.2 / (1 + i * 0.6), { to: 330 + i * 26, type: 'triangle', pan: p }); } }
  // The pull: a rubbery glide that follows the distance between two hands.
  stretch(k, id, p) {
    if (!this.ok('stretch' + id, 0.07)) return;
    const t = this.ctx.currentTime;
    this.tone(220 + 520 * k, t, 0.1, 0.07 + 0.08 * k, { to: 240 + 560 * k, type: 'triangle', pan: p, wet: 0.1 });
  }
  split(p) {
    if (!this.ok('split')) return;
    const t = this.ctx.currentTime;
    this.tone(260, t, 0.09, 0.42, { to: 1250, pan: p });
    this.hiss(t, 0.07, 0.24, 1500, { q: 0.7 });
    [77, 81, 84, 89].forEach((m, i) => this.bell(m, t + 0.07 + i * 0.055, 0.16, { pan: (i % 2 ? 1 : -1) * 0.5 }));
  }
  bigLand() {
    if (!this.ok('bigLand')) return;
    const t = this.ctx.currentTime;
    this.tone(130, t, 0.5, 0.6, { to: 42, wet: 0.3 });
    this.hiss(t, 0.3, 0.3, 300, { q: 0.5, type: 'lowpass' });
    [65, 69, 72, 77, 81, 84].forEach((m, i) => this.marimba(m, t + 0.12 + i * 0.06, 0.26));
  }
  wobble(p) { if (this.ok('wobble', 0.1)) { const t = this.ctx.currentTime; [0, 0.11, 0.22].forEach((d, i) => this.tone(150 + i * 12, t + d, 0.14, 0.22, { to: 110, type: 'triangle', pan: p })); } }
  friend(i, p) { if (this.ok('friend')) { const t = this.ctx.currentTime, b = 6 + (i % 4); [b, b + 2, b + 1].forEach((n, j) => this.tone(hz(ladder(n)), t + j * 0.09, 0.13, 0.18, { type: 'triangle', to: hz(ladder(n)) * 1.05, pan: p })); } }
  yip(p) { if (this.ok('yip', 0.35)) { const t = this.ctx.currentTime; for (const d of [0, 0.15]) { this.tone(520, t + d, 0.1, 0.17, { type: 'triangle', to: 860, curve: 0.04, pan: p }); this.hiss(t + d, 0.05, 0.05, 1300, { q: 2 }); } } }
  door() { if (this.ok('door', 0.2)) { const t = this.ctx.currentTime; this.hiss(t, 0.7, 0.1, 500, { to: 1300, q: 0.9 }); } }
  chime(big) { if (this.ok('chime')) { const t = this.ctx.currentTime; (big ? [81, 77, 79, 72, 84] : [81, 77]).forEach((m, i) => this.bell(m, t + i * 0.17, 0.2)); } }
  full() { if (this.ok('full')) { const t = this.ctx.currentTime; [65, 69, 72, 77].forEach((m, i) => { this.marimba(m, t + i * 0.09, 0.3); this.bell(m + 12, t + i * 0.09, 0.12); }); [77, 81, 84].forEach((m) => this.bell(m, t + 0.42, 0.16)); } }
  beep(i, p, both) {
    if (!this.ok(both ? 'chord' : 'beep')) return;
    const t = this.ctx.currentTime, m = ladder(3 + (i % 12));
    this.tone(hz(m + 12), t, 0.09, 0.1, { type: 'square', wet: 0.15, pan: p });
    this.marimba(m, t, 0.3, { pan: p });
    if (both) { this.bell(m + 4, t, 0.2, { pan: -p }); this.bell(m + 7, t + 0.03, 0.2); this.bell(m + 12, t + 0.06, 0.16); }
  }
  bag(p) { if (this.ok('bag', 0.04)) { const t = this.ctx.currentTime; this.hiss(t, 0.09, 0.08, 2600, { q: 0.6 }); this.tone(150, t, 0.08, 0.14, { to: 90, pan: p }); } }
  drawer() { if (this.ok('drawer')) { const t = this.ctx.currentTime; this.hiss(t, 0.12, 0.16, 1800); this.bell(93, t + 0.05, 0.26); this.bell(98, t + 0.05, 0.2); for (let i = 0; i < 6; i++) this.tone(hz(96 + (i % 3) * 3), t + 0.16 + i * 0.05, 0.1, 0.06, { type: 'triangle' }); } }
  creak(k, p) { if (this.ok('creak', 0.09)) { const t = this.ctx.currentTime; this.tone(260 + 260 * k, t, 0.08, 0.1, { type: 'triangle', to: 300 + 300 * k, pan: p }); this.hiss(t, 0.05, 0.05, 900 + 900 * k, { q: 3 }); } }
  burst(big) {
    if (!this.ok(big ? 'burstBig' : 'burst')) return;
    const t = this.ctx.currentTime;
    this.hiss(t, 0.5, 0.45, 900, { to: 5200, q: 0.4 });
    this.tone(180, t, 0.4, 0.5, { to: 55 });
    const run = big ? [65, 69, 72, 77, 81, 84, 89, 93, 96] : [69, 72, 77, 81, 84];
    run.forEach((m, i) => this.bell(m, t + 0.05 + i * 0.055, 0.2, { pan: ((i % 3) - 1) * 0.5 }));
    if (big) { [[65, 72, 77, 81], [70, 74, 77, 82], [72, 76, 79, 84], [77, 81, 84, 89]].forEach((ch, j) => ch.forEach((m) => { this.tone(hz(m), t + 0.62 + j * 0.26, j === 3 ? 1.3 : 0.3, 0.1, { type: 'triangle', wet: 0.4, att: 0.012 }); this.tone(hz(m) * 1.004, t + 0.62 + j * 0.26, j === 3 ? 1.3 : 0.28, 0.045, { type: 'sawtooth', wet: 0.3, att: 0.012 }); })); }
  }
  pop() { if (this.ok('pop')) { const t = this.ctx.currentTime; this.tone(320, t, 0.08, 0.4, { to: 1500 }); this.hiss(t, 0.05, 0.2, 2000, { q: 0.6 }); [84, 89, 93].forEach((m, i) => this.bell(m, t + 0.05 + i * 0.07, 0.17)); } }
  hello(i) { if (this.ok('hello')) { const t = this.ctx.currentTime, b = [5, 4, 6, 3, 7][i % 5]; [b, b + 2, b + 4, b + 2, b + 5].forEach((n, j) => { this.tone(hz(ladder(n)), t + j * 0.13, 0.17, 0.17, { type: 'triangle', to: hz(ladder(n)) * 1.03 }); this.bell(ladder(n) + 12, t + j * 0.13, 0.05); }); } }
  roll() { if (this.ok('roll')) { const t = this.ctx.currentTime; for (let i = 0; i < 16; i++) this.hiss(t + i * 0.045, 0.05, 0.05 + i * 0.008, 1400, { q: 0.8 }); } }

  blind(up, p) { if (this.ok('blind', 0.08)) { const t = this.ctx.currentTime; for (let i = 0; i < 7; i++) this.hiss(t + i * 0.035, 0.04, 0.09, (up ? 900 + i * 260 : 2500 - i * 230), { q: 1.6 }); this.tone(up ? 260 : 420, t, 0.24, 0.1, { to: up ? 540 : 240, type: 'triangle', pan: p }); } }
  allOpen() { if (this.ok('allOpen')) { const t = this.ctx.currentTime; [65, 69, 72, 77, 81, 84, 89].forEach((m, i) => { this.marimba(m, t + i * 0.06, 0.28); this.bell(m + 12, t + i * 0.06 + 0.03, 0.1); }); this.hiss(t, 0.45, 0.12, 700, { to: 3200, q: 0.8 }); } }
  // Taking turns: the left hand is a marimba, the right hand answers with a bell.
  turn(n, p) { if (this.ok('turn')) { const t = this.ctx.currentTime + 0.06, m = ladder(3 + n); p < 0 ? this.marimba(m, t, 0.34, { pan: p }) : this.bell(m, t, 0.26, { pan: p }); } }
  wish(p) { if (this.ok('wish')) { const t = this.ctx.currentTime; [79, 84].forEach((m, i) => this.tone(hz(m), t + i * 0.14, 0.2, 0.13, { type: 'triangle', to: hz(m) * 1.06, pan: p, wet: 0.4 })); } }
  granted(p) { if (this.ok('granted')) { const t = this.ctx.currentTime; [72, 77, 81, 84, 89].forEach((m, i) => { this.bell(m, t + i * 0.075, 0.18, { pan: p }); this.tone(hz(m), t + i * 0.075, 0.16, 0.12, { type: 'triangle', to: hz(m) * 1.05 }); }); } }
  flap(p) { if (this.ok('flap')) { const t = this.ctx.currentTime; this.hiss(t, 0.28, 0.3, 500, { to: 1900, q: 0.6 }); this.hiss(t + 0.16, 0.12, 0.2, 380, { q: 0.7 }); this.marimba(72, t + 0.1, 0.24, { pan: p }); } }
  chord() { if (this.ok('clothChord')) { const t = this.ctx.currentTime; [65, 72, 77, 81, 84].forEach((m, i) => { this.bell(m, t + i * 0.05, 0.18); this.tone(hz(m), t + 0.05, 0.9, 0.08, { type: 'triangle', wet: 0.4, att: 0.02 }); }); } }
  munch(i, p) { if (this.ok('munch', 0.04)) { const t = this.ctx.currentTime; this.hiss(t, 0.07, 0.3, 1100 + (i % 3) * 330, { q: 1.1 }); this.hiss(t + 0.05, 0.05, 0.16, 700, { q: 1.4 }); this.tone(210 + (i % 3) * 40, t, 0.08, 0.16, { to: 130, pan: p }); } }
  yum(p) { if (this.ok('yum')) { const t = this.ctx.currentTime; [77, 81, 84, 81, 89].forEach((m, i) => this.tone(hz(m), t + i * 0.09, 0.15, 0.16, { type: 'triangle', to: hz(m) * 1.04, pan: p, wet: 0.3 })); } }
  bloom(i) { if (this.ok('bloom', 0.05)) { const t = this.ctx.currentTime, m = ladder(4 + (i % 10)); this.bell(m + 12, t, 0.13); this.tone(hz(m), t, 0.22, 0.1, { to: hz(m + 12), type: 'sine', wet: 0.4 }); } }
  thanks() { if (this.ok('thanks')) { const t = this.ctx.currentTime; [[70, 74, 77], [72, 76, 79], [77, 81, 84, 89]].forEach((ch, j) => ch.forEach((m, i) => { this.bell(m, t + j * 0.34 + i * 0.03, 0.15); this.tone(hz(m), t + j * 0.34, j === 2 ? 1.6 : 0.34, 0.09, { type: 'triangle', wet: 0.4, att: 0.02 }); })); } }

  /* ----- the shop tune ----- */
  music() {
    const c = this.ctx;
    if (!c || c.state !== 'running') return;
    if (this.next < c.currentTime - 0.3) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.24) {
      this.beat(this.pos, this.next);
      const sw = this.pos & 1 ? 0.88 : 1.12; // light swing
      this.next += STEP * sw;
      this.pos = (this.pos + 1) % 128;
    }
  }
  beat(p, t) {
    const bar = p >> 3, s = p & 7, [root, ch] = CH[SONG[bar]], o = { bus: this.bgm, wet: 0.16 }, L = this.level, reg = this.mode === 'reg', eve = this.mode === 'eve';
    // Evening: long soft chords and the tune an octave lower, no drums.
    if (eve) {
      if (s === 0) for (const m of ch) this.tone(hz(m), t, 1.9, 0.13, { ...o, type: 'triangle', att: 0.12, wet: 0.3 });
      if (s === 0 || s === 4) this.tone(hz(root + (s ? 7 : 0) + (root < 40 ? 12 : 0)), t, 0.6, 0.34, { ...o, wet: 0.05 });
      const e = TUNE[bar][s];
      if (e) this.marimba(e - (L > 1 ? 0 : 12), t, 0.26, { ...o, wet: 0.4 });
      if (L > 0 && e && s % 4 === 0) this.bell(e, t, 0.09, { ...o, wet: 0.5 });
      if (L > 2 && s & 1) this.tone(hz(ch[(s >> 1) % 3] + 12), t, 0.14, 0.06, { ...o, wet: 0.4 });
      return;
    }
    if (s === 0 || s === 4) this.tone(hz(root + (s ? 7 : 0) + (root < 40 ? 12 : 0)), t, 0.34, 0.42, { ...o, type: 'triangle', wet: 0.03 });
    if (s === 2 || s === 6) for (const m of ch) this.tone(hz(m), t, 0.16, 0.12, { ...o, type: 'triangle' });
    if ((s & 1) === 0 || L > 1) this.hiss(t, 0.035, s % 4 === 2 ? 0.11 : 0.045, 7800, { bus: this.bgm, q: 0.6, wet: 0, type: 'highpass' });
    if (L > 0 && s % 4 === 0) this.tone(120, t, 0.12, 0.4, { ...o, to: 55, wet: 0 });
    if (L > 1 && s % 4 === 2) this.hiss(t, 0.09, 0.16, 1900, { bus: this.bgm, q: 0.7, wet: 0.2 });
    const m = TUNE[bar][s];
    if (m && !reg) this.marimba(m, t, 0.34, o);
    if (L > 1 && m && !reg && s % 2 === 0) this.bell(m + 12, t, 0.08, o);
    if ((L > 2 || reg) && s & 1) this.tone(hz(ch[(s >> 1) % 3] + 12), t, 0.12, 0.07, { ...o, wet: 0.35 });
  }
  hush(h) {
    if (!this.ctx) return;
    if (h) this.ctx.suspend().catch(() => {});
    else this.ctx.resume().catch(() => {});
  }
}
export const S = new Sound();
