// All sound is synthesised. The sequencer owns the beat; the game reads clock.beat to move in time with it.
import { clamp } from './kit.js';
export const BPM = 118, SPB = 60 / BPM;
const mtof = m => 440 * 2 ** ((m - 69) / 12);

// 8-bar march. chord per bar: [bass, tones]
const CH = [[36, [60, 64, 67]], [41, [60, 65, 69]], [43, [59, 62, 67]], [36, [60, 64, 67]], [45, [60, 64, 69]], [41, [60, 65, 69]], [43, [59, 65, 67]], [36, [60, 64, 67]]];
const TUNE = [ // [beat, midi, beats]
  [0, 67, .5], [.5, 72, .5], [1, 72, .5], [1.5, 74, .5], [2, 76, 1], [3, 79, 1], [4, 77, .5], [4.5, 76, .5], [5, 77, .5], [5.5, 79, .5], [6, 81, 2],
  [8, 79, .5], [8.5, 77, .5], [9, 74, .5], [9.5, 77, .5], [10, 79, 1], [11, 74, 1], [12, 76, .5], [12.5, 74, .5], [13, 72, .5], [13.5, 74, .5], [14, 76, 2],
  [16, 81, 1], [17, 76, .5], [17.5, 77, .5], [18, 76, .5], [18.5, 74, .5], [19, 72, 1], [20, 77, 1], [21, 81, .5], [21.5, 79, .5], [22, 77, .5], [22.5, 76, .5], [23, 74, 1],
  [24, 74, .5], [24.5, 76, .5], [25, 77, .5], [25.5, 79, .5], [26, 81, .5], [26.5, 79, .5], [27, 77, .5], [27.5, 74, .5], [28, 72, 1], [29, 76, .5], [29.5, 79, .5], [30, 84, 2]];
// each friend's one-beat motif: instrument + [offset in beats, chord-tone index, length]
export const VOICE = {
  cake: ['bell', [[0, 3], [.5, 4]]], pudding: ['boing', [[0, 1]]], bear: ['tuba', [[0, 0], [.5, 2]]], ice: ['flute', [[0, 3, .3], [.33, 4, .3], [.66, 5, .5]]], donut: ['marimba', [[0, 4], [.33, 3], [.66, 2]]],
  cotton: ['ooh', [[0, 3, .9]]], candy: ['glock', [[0, 3], [.25, 4], [.5, 5], [.75, 4]]], cookie: ['xylo', [[0, 3], [.25, 3], [.5, 4]]], hotcake: ['uke', [[0, 1], [.5, 1]]], choco: ['reed', [[0, 2, .4], [.5, 4, .45]]] };

export class Audio {
  constructor() { this.ctx = null; this.beat = 0; this.pf = 0; this.next = 0; this.line = []; this.level = 0; this.party = 0; this.on = false; this.onSing = null; this.combo = 0; this.comboT = 0; this.log = null; }
  unlock() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older Safari */ }
    if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; let c; try { c = new AC({ latencyHint: 'interactive' }); } catch (e) { return; } this.build(c); }
    if (this.ctx.state !== 'running') { const p = this.ctx.resume(); if (p) p.catch(() => { }); }
    if (!this.primed) { this.primed = true; const s = this.ctx.createBufferSource(); s.buffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate); s.connect(this.ctx.destination); s.start(0); }
  }
  build(c) {
    this.ctx = c; const g = v => { const n = c.createGain(); n.gain.value = v; return n; }, sr = c.sampleRate;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .16; this.master = g(.92); comp.connect(this.master); this.master.connect(c.destination);
    this.music = g(.7); this.fx = g(.85); this.music.connect(comp); this.fx.connect(comp);
    const N = sr * 1.5 | 0, ir = c.createBuffer(2, N, sr); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let l = 0; for (let i = 0; i < N; i++) { const t = i / N; l += ((Math.random() * 2 - 1) - l) * (.65 - t * .5); d[i] = l * (1 - t) ** 3.2 * (i < sr * .008 ? 0 : 1); } }
    const rv = c.createConvolver(); rv.buffer = ir; this.rev = g(.5); this.rev.connect(rv); rv.connect(comp); const ms = g(.2), fs = g(.3); this.music.connect(ms); this.fx.connect(fs); ms.connect(this.rev); fs.connect(this.rev);
    const nb = c.createBuffer(1, sr * 1.2 | 0, sr), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; this.noiseB = nb;
    const pl = c.createBuffer(1, sr * 1.1 | 0, sr), pd = pl.getChannelData(0), P = Math.round(sr / 261.63), r = new Float32Array(P); for (let i = 0; i < P; i++) r[i] = Math.random() * 2 - 1; for (let q = 0; q < 3; q++) for (let i = 0; i < P; i++) r[i] = (r[i] + r[(i + 1) % P]) / 2; for (let i = 0, k = 0; i < pd.length; i++) { pd[i] = r[k] * 1.6; const n = (k + 1) % P; r[k] = (r[k] + r[n]) * .4985; k = n; } this.pluckB = pl; this.pluckF = sr / P;
    this.sync();
  }
  sync() { this.t0 = this.ctx.currentTime; this.b0 = this.beat; this.next = Math.ceil(this.beat * 4 + .5); }
  at(b) { return this.t0 + (b - this.b0) * SPB; }
  get running() { return this.ctx && this.ctx.state === 'running'; }
  update(dt) {
    this.beat += dt / SPB;
    if (this.running) {
      const c = this.ctx; if (c.currentTime !== this.lastT) { this.lastT = c.currentTime; this.still = 0; } else this.still = (this.still || 0) + dt;
      if (this.still < .25) { const target = this.b0 + (c.currentTime - this.t0) / SPB, e = target - this.beat; if (Math.abs(e) > .5) this.sync(); else this.beat += e * Math.min(1, dt * 5); }
      let guard = 0; while (this.at(this.next / 4) < c.currentTime + .16 && guard++ < 24) { const t = this.at(this.next / 4); if (t > c.currentTime - .03) this.step(this.next, Math.max(t, c.currentTime)); this.next++; }
    }
  }
  // ---- primitives
  env(t, a, peak, d, out) { const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + a + d); g.connect(out); return g; }
  osc(type, f, t, d, out, f2, curve) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + (curve || d)); o.connect(out); o.start(t); o.stop(t + d + .05); return o; }
  filt(type, f, q, out) { const b = this.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(out); return b; }
  noise(t, d, v, type, f, q, out = this.music, f2) { const s = this.ctx.createBufferSource(); s.buffer = this.noiseB; const e = this.env(t, .002, v, d, out), b = this.filt(type, f, q, e); if (f2) { b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); } s.connect(b); s.start(t, Math.random() * .2, d + .1); return s; }
  note(inst, m, t, v = 1, len = .5, out = this.music) {
    const f = mtof(m), c = this.ctx, o = out; let e;
    switch (inst) {
      case 'bell': e = this.env(t, .002, .2 * v, 1.1, o); this.osc('sine', f, t, 1.1, e); e = this.env(t, .002, .07 * v, .5, o); this.osc('sine', f * 3.01, t, .5, e); break;
      case 'glock': e = this.env(t, .001, .13 * v, .7, o); this.osc('sine', f * 2, t, .7, e); e = this.env(t, .001, .05 * v, .22, o); this.osc('sine', f * 5.4, t, .22, e); break;
      case 'marimba': e = this.env(t, .002, .34 * v, .34, o); this.osc('sine', f, t, .34, e); e = this.env(t, .001, .1 * v, .07, o); this.osc('sine', f * 3.93, t, .07, e); break;
      case 'xylo': e = this.env(t, .001, .2 * v, .17, o); this.osc('triangle', f, t, .17, e); e = this.env(t, .001, .12 * v, .05, o); this.osc('sine', f * 3, t, .05, e); break;
      case 'boing': { e = this.env(t, .006, .3 * v, .42, o); const q = this.osc('triangle', f * .7, t, .42, e, f * 1.02, .07), l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 13; lg.gain.setValueAtTime(f * .13, t); lg.gain.exponentialRampToValueAtTime(1, t + .4); l.connect(lg); lg.connect(q.frequency); l.start(t); l.stop(t + .45); break; }
      case 'tuba': { e = this.env(t, .012, .34 * v, .3, o); const b = this.filt('lowpass', 620, 1, e); this.osc('sawtooth', f / 2, t, .3, b); this.osc('sine', f / 2, t, .3, e); break; }
      case 'flute': { const d = Math.max(.12, len * SPB); e = c.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(.17 * v, t + .035); e.gain.setValueAtTime(.17 * v, t + d * .7); e.gain.exponentialRampToValueAtTime(.0008, t + d + .09); e.connect(o); this.osc('sine', f, t, d + .08, e); const h = c.createGain(); h.gain.value = .22; h.connect(e); this.osc('triangle', f * 2, t, d + .08, h); break; }
      case 'ooh': { const d = len * SPB; for (const k of [0, -5]) { e = c.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(.13 * v, t + .07); e.gain.setValueAtTime(.12 * v, t + d * .6); e.gain.exponentialRampToValueAtTime(.0008, t + d + .15); e.connect(o); const b1 = this.filt('bandpass', 520, 3, e), b2 = this.filt('bandpass', 1050, 5, e), q = mtof(m + (k ? -5 : 0)); for (const dt of [.997, 1.004]) { const s = this.osc('sawtooth', q * dt, t, d + .15, b1); s.connect(b2); } } break; }
      case 'uke': for (const [i, k] of [0, 4, 7].entries()) { const s = c.createBufferSource(); s.buffer = this.pluckB; s.playbackRate.value = mtof(m + (k === 4 && this.minor ? 3 : k)) / this.pluckF; e = this.env(t + i * .012, .001, .17 * v, .4, o); s.connect(e); s.start(t + i * .012, 0, .5); } break;
      case 'pluck': { const s = c.createBufferSource(); s.buffer = this.pluckB; s.playbackRate.value = f / this.pluckF; e = this.env(t, .001, .24 * v, .45, o); s.connect(e); s.start(t, 0, .55); break; }
      case 'reed': { const d = len * SPB; e = this.env(t, .012, .15 * v, d + .06, o); const b = this.filt('lowpass', 1500, 2, e); this.osc('square', f, t, d + .06, b); break; }
      case 'brass': { const d = len * SPB * .92; e = c.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(.105 * v, t + .025); e.gain.setValueAtTime(.085 * v, t + Math.max(.04, d * .75)); e.gain.exponentialRampToValueAtTime(.0008, t + d + .07); e.connect(o); const b = this.filt('lowpass', 900, .8, e); b.frequency.setValueAtTime(700, t); b.frequency.linearRampToValueAtTime(2900, t + .045); b.frequency.linearRampToValueAtTime(1700, t + d); for (const q of [.996, 1.004]) this.osc('sawtooth', f * q, t, d + .06, b); break; }
      case 'bass': { e = this.env(t, .006, .36 * v, len * SPB + .05, o); this.osc('triangle', f, t, len * SPB + .05, e); break; }
    }
  }
  kick(t, v = 1) { const e = this.env(t, .002, .6 * v, .2, this.music); this.osc('sine', 130, t, .2, e, 46, .09); }
  snare(t, v = 1) { this.noise(t, .11, .22 * v, 'highpass', 1600, .7); const e = this.env(t, .001, .16 * v, .07, this.music); this.osc('triangle', 210, t, .07, e, 150); }
  hat(t, v = 1, d = .035) { this.noise(t, d, .1 * v, 'highpass', 7500, .7); }
  crash(t, v = 1) { this.noise(t, 1.05, .2 * v, 'highpass', 4200, .5); }
  clap(t, v = 1) { for (const k of [0, .011, .024]) this.noise(t + k, .07, .16 * v, 'bandpass', 1500, 1.2); }

  tone(bar, idx) { const c = CH[((bar % 8) + 8) % 8][1]; return c[((idx % 3) + 3) % 3] + 12 * Math.floor(idx / 3); }
  // one sixteenth-note step
  step(k, t) {
    if (this.night) { const i = ((k % 32) + 32) % 32, b = Math.floor((((k % 128) + 128) % 128) / 16); if (k % 4 === 0) this.note('glock', this.tone(b, [0, 2, 4, 2, 3, 2, 1, 2][i / 4]), t, .5, .8); if (k % 16 === 0) this.note('bell', this.tone(b, 0) - 12, t, .4, 1.4); return; } // lullaby
    const s16 = ((k % 128) + 128) % 128, bar = s16 / 16 | 0, in16 = s16 % 16, q = in16 % 4 === 0, beat = s16 / 4 | 0, L = this.level, [root, tones] = CH[bar], P = this.party; this.minor = bar === 4;
    // steps of the marching princess: always there
    if (q) { const e = this.env(t, .001, .1, .05, this.music); this.osc('triangle', in16 % 8 ? 640 : 860, t, .05, e, 420); }
    // the line sings: friend i owns beat i of an 8-beat cycle, so the order is the melody
    if (q) { const who = this.line[beat % 8]; if (who) { const [inst, m] = VOICE[who]; const v = P ? .85 : 1.15; for (const [o, i, len] of m) { let n = this.tone(bar, i); if (inst === 'tuba') n -= 12; if (inst === 'glock') n -= 0; if (inst === 'uke') n = root + 24; this.note(inst, n, t + o * SPB, v, len || .5); } } }
    if (L >= 1 && in16 % 8 === 0) this.kick(t, .85);
    if (L >= 2) { if (in16 % 8 === 4) this.snare(t, .75); if (in16 >= 12 && bar % 2 && L >= 3) this.snare(t, .22 + (in16 - 12) * .07); }
    if (L >= 3) { if (in16 % 8 === 0) this.note('bass', root + (in16 === 8 ? 7 : 0) - (in16 === 8 && root > 41 ? 12 : 0) + 0, t, .9, .7); }
    if (L >= 4 && in16 % 4 === 2) for (const n of tones) this.note('pluck', n, t, .34);
    if (L >= 5) { this.hat(t, in16 % 4 === 2 ? 1 : .45); }
    if (L >= 6 && in16 % 2 === 0) this.note('glock', this.tone(bar, [0, 1, 2, 3, 4, 3, 2, 1][in16 / 2]) , t, .32);
    if (L >= 7 && in16 % 8 === 4) this.clap(t, .6);
    if (k % 2 === 0) { const b8 = s16 / 4; for (const [b, m, len] of TUNE) if (b === b8) { if (P) { this.note('brass', m, t, 1, len); this.note('bell', m + 12, t, .42, len); if (P > 1) this.note('brass', this.harm(m, tones), t, .6, len); } else if (L >= 5) this.note('flute', m, t, .5, len); } }
    if (P) { if (s16 === 0) this.crash(t, .8); if (P > 1 && s16 === 64) this.crash(t, .5); if (in16 === 14 || in16 === 15) this.snare(t, .3); if (in16 % 8 === 4) this.clap(t, .7); if (P > 1 && q) this.kick(t, .5); }
  }
  harm(m, tones) { let best = m - 4; for (const o of [0, 12, 24]) for (const n of tones) if (n + o < m - 2 && n + o >= m - 9) best = n + o; return best; }

  // ---- effects (all tuned to the current bar so taps always fit the music)
  get now() { return this.ctx.currentTime + .005; }
  get bar() { return Math.floor(this.beat / 4); }
  sfx(name, a = 0, b = 0) {
    if (this.log) this.log.push(name); if (!this.running) return; const t = this.now, F = this.fx, S = this;
    switch (name) {
      case 'pick': { S.combo = t - S.comboT < .9 ? S.combo + 1 : 0; S.comboT = t; S.note('glock', S.tone(S.bar, S.combo % 9), t, 1.15, .4, F); const e = S.env(t, .001, .12, .05, F); S.osc('sine', 500, t, .05, e, 1300); break; }
      case 'drop': { const e = S.env(t, .002, .12, .08, F); S.osc('sine', 520 + a * 60, t, .08, e, 260); break; }
      case 'pop': { const e = S.env(t, .001, .28, .09, F); S.osc('sine', 320, t, .09, e, 980); S.noise(t, .03, .1, 'bandpass', 2400, 1, F); break; }
      case 'boing': { S.note('boing', S.tone(S.bar, 1 + a), t, 1.1, .5, F); break; }
      case 'join': { S.note('bell', S.tone(S.bar, 3), t, 1, .4, F); S.note('bell', S.tone(S.bar, 4), t + .08, 1, .4, F); S.note('bell', S.tone(S.bar, 5), t + .16, 1.1, .4, F); S.note('glock', S.tone(S.bar, 6), t + .24, 1, .4, F); break; }
      case 'voice': { const [inst, m] = VOICE[a] || VOICE.cake; for (const [o, i, len] of m) { let n = S.tone(S.bar, i); if (inst === 'tuba') n -= 12; if (inst === 'uke') n = 60; S.note(inst, n, t + o * .3, 1.5, len || .5, F); } break; }
      case 'munch': { S.noise(t, .05, .2, 'bandpass', 900 + a * 160, 1.6, F, 500); const e = S.env(t, .002, .2, .07, F); S.osc('sine', 300 + a * 40, t, .07, e, 190); break; }
      case 'note': { S.note('bell', S.tone(S.bar, 2 + a), t, 1.6, .5, F); S.note('glock', S.tone(S.bar, 2 + a), t, .7, .5, F); break; }
      case 'giggle': { const p = 420 + a * 38; for (let i = 0; i < 4; i++) { const q = t + i * .095, e = S.env(q, .012, .2, .065, F), b1 = S.filt('bandpass', 950, 4, e), b2 = S.filt('bandpass', 2600, 6, e), o = S.osc('sawtooth', p * (1.16 - i * .05), q, .075, b1, p * (1.02 - i * .05)); o.connect(b2); } break; }
      case 'magic': { for (let i = 0; i < 10; i++) S.note('glock', S.tone(S.bar, i), t + i * .035, .55, .4, F); S.noise(t, .5, .05, 'bandpass', 3000, 2, F, 9000); break; }
      case 'burst': { S.noise(t, .16, .24, 'lowpass', 1400, .7, F, 300); for (let i = 0; i < 6; i++) S.note('marimba', S.tone(S.bar, i), t + i * .03, .5, .3, F); break; }
      case 'knock': { for (const q of [0, .13]) { const e = S.env(t + q, .001, .5, .09, F); S.osc('triangle', 190 - a * 0, t + q, .09, e, 110); S.noise(t + q, .03, .2, 'lowpass', 1100, 1, F); } break; }
      case 'inside': { for (const q of [0, .17, .34]) { const e = S.env(t + q, .002, .2, .08, F); S.osc('sine', 150, t + q, .08, e, 95); } break; }
      case 'door': { const e = S.env(t, .08, .1, .7, F), b = S.filt('bandpass', 700, 3, e); S.osc('sawtooth', 90, t, .75, b, 210); for (let i = 0; i < 14; i++) S.note(i % 2 ? 'glock' : 'bell', S.tone(S.bar, i % 12), t + .15 + i * .045, .8, .4, F); S.crash(t + .3, 1); break; }
      case 'whoosh': { S.noise(t, .32, .12, 'bandpass', 500, 1.2, F, 2600); break; }
      case 'splat': { const e = S.env(t, .002, .3, .13, F); S.osc('sine', 380, t, .13, e, 130); S.noise(t, .07, .16, 'lowpass', 1500, 1, F); S.note('marimba', S.tone(S.bar, a % 9), t, .9, .3, F); break; }
      case 'boom': { const e = S.env(t, .003, .42, .4, F); S.osc('sine', 120, t, .4, e, 38); S.noise(t, .45, .14, 'lowpass', 1800, .6, F, 260); for (let i = 0; i < 5; i++) S.note('glock', S.tone(S.bar, 4 + i), t + .1 + i * .06, .35, .3, F); break; }
      case 'blow': { S.noise(t, .3, .22, 'bandpass', 1500, .7, F, 500); S.note('bell', S.tone(S.bar, 3 + a), t + .16, 1.4, .5, F); S.note('bell', S.tone(S.bar, 5 + a), t + .26, 1.4, .5, F); break; }
      case 'neigh': { const e = S.env(t, .03, .16, .55, F), b = S.filt('bandpass', 1700, 1.5, e), o = S.osc('sawtooth', 900, t, .58, b, 520), l = S.ctx.createOscillator(), g = S.ctx.createGain(); l.frequency.value = 15; g.gain.value = 110; l.connect(g); g.connect(o.frequency); l.start(t); l.stop(t + .6); break; }
      case 'cheer': { for (let i = 0; i < 26; i++) S.noise(t + Math.random() * 1.3, .05, .07 * (1 - i / 40), 'bandpass', 1000 + Math.random() * 1200, 1.4, F); for (let i = 0; i < 5; i++) { const p = 330 + i * 70, q = t + i * .03, e = S.env(q, .07, .07, .55, F), b = S.filt('bandpass', 1000, 3, e); S.osc('sawtooth', p, q, .6, b, p * 1.5, .2); } break; }
      case 'fan': { [[0, 67], [.25, 67], [.5, 72], [.5, 64], [1, 76], [1, 67], [1.5, 79], [1.5, 72]].forEach(([o, m]) => S.note('brass', m, t + o * SPB, 1.5, .5, F)); S.crash(t + 1.5 * SPB, 1); break; }
      case 'plank': { S.note('marimba', S.tone(S.bar, [0, 2, 4, 3, 5, 4, 2, 1][((a % 8) + 8) % 8]), t, 1.2, .3, F); break; }
      case 'lamp': { S.note('bell', S.tone(S.bar, Math.max(0, 8 - a)) , t, .9, .8, F); const e = S.env(t, .001, .12, .05, F); S.osc('sine', 700, t, .05, e, 380); break; }
      case 'splash': { S.noise(t, .22, .16, 'lowpass', 1500, .8, F, 420); const e = S.env(t, .004, .2, .16, F); S.osc('sine', 260, t, .16, e, 620); break; }
      case 'land': { const e = S.env(t, .001, .12, .06, F); S.osc('sine', 200, t, .06, e, 90); break; }
      case 'moon': { [9, 7, 5, 7, 4, 2, 0].forEach((n, i) => { S.note('glock', S.tone(S.bar, n), t + i * .26, .8, .7, F); if (i % 2 === 0) S.note('bell', S.tone(S.bar, n) - 12, t + i * .26, .7, .9, F); }); break; }
    }
  }
}
export { SPB as spb, clamp };
