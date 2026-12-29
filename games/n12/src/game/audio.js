// all sound is synthesised, soft-edged and low-passed; nothing sharp, nothing loud
import { rnd, pow, exp, max, min, clamp, floor, random, PI, sin, lerp } from './util.js';
import { KINDS } from './shared.js';
export const SCALE = [0, 2, 4, 7, 9, 12, 14, 16]; const C4 = 261.63, hz = s => C4 * pow(2, s / 12), PENT = [0, 2, 4, 7, 9], E8 = .23;
// the ship's song, 6/8, eight bars: [eighth, semitone, length]
const TUNE = [[[0, 7, 2], [2, 9, 1], [3, 7, 2], [5, 4, 1]], [[0, 9, 2], [2, 12, 1], [3, 9, 3]], [[0, 5, 2], [2, 9, 1], [3, 12, 2], [5, 9, 1]], [[0, 7, 5]], [[0, 7, 2], [2, 9, 1], [3, 7, 2], [5, 4, 1]], [[0, 0, 2], [2, 4, 1], [3, 9, 3]], [[0, 5, 1], [1, 7, 1], [2, 9, 1], [3, 11, 2], [5, 14, 1]], [[0, 12, 5]]];
const CH = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2], [0, 4, 7], [-3, 0, 4], [-7, -3, 0], [0, 4, 7]];
export class Audio {
  constructor() { this.c = null; this.next = 0; this.step = 0; this.mode = 'calm'; this.lv = 0; this.tm = 0; this.t0 = 0; }
  unlock() { if (!this.c) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { this.init(new AC({ latencyHint: 'interactive' })); } catch (e) { this.c = null; return; } } if (this.c.state !== 'running') this.c.resume().catch(() => { }); }
  init(c) {
    this.c = c; const m = this.m = c.createGain(); m.gain.value = .0; m.gain.linearRampToValueAtTime(.62, c.currentTime + 1.2); const cp = c.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 8; cp.attack.value = .004; cp.release.value = .25; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000; m.connect(lp).connect(cp).connect(c.destination);
    const n = c.sampleRate * 2.4 | 0, ir = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; y += ((random() * 2 - 1) - y) * (.55 - .45 * t); d[i] = y * pow(1 - t, 2.6); } } this.rv = c.createConvolver(); this.rv.buffer = ir; const rg = c.createGain(); rg.gain.value = .55; this.rv.connect(rg).connect(m);
    const nb = this.nb = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
    const loop = (type, f, q) => { const s = c.createBufferSource(); s.buffer = nb; s.loop = true; s.playbackRate.value = rnd(.9, 1.1); const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(m); s.start(0, rnd(2)); return { b, g }; };
    this.sea = loop('lowpass', 480, .3); this.wash = loop('bandpass', 1100, .4); this.next = c.currentTime + .4;
  }
  get live() { return this.c && (this.c.state === 'running' || this.offline); }
  // pitched voice: 0 bell-ish, 1 wood, 2 pad, 3 glass, 4 flute
  v(f, { t = 0, g = .12, d = 1.2, a = .004, kind = 0, wet = .4 } = {}) {
    const c = this.c; if (!this.live) return; const T = c.currentTime + max(0, t), P = kind === 0 ? [[1, 1, 1], [2, .28, .7], [3.01, .10, .4]] : kind === 1 ? [[1, 1, 1], [3.93, .20, .16], [9.2, .04, .05]] : kind === 2 ? [[1, .8, 1], [1.003, .8, 1], [2, .12, .8]] : kind === 4 ? [[1, 1, 1], [2, .16, .9], [3, .05, .8]] : [[1, 1, 1], [2.76, .22, .5], [5.4, .07, .25]], out = c.createGain(); out.gain.value = 1; out.connect(this.m); if (wet) { const w = c.createGain(); w.gain.value = wet; out.connect(w).connect(this.rv); }
    for (const [r, k, dd] of P) { const o = c.createOscillator(), e = c.createGain(); o.type = kind === 2 ? 'triangle' : 'sine'; o.frequency.value = f * r; const D = d * dd; e.gain.setValueAtTime(0, T); e.gain.linearRampToValueAtTime(g * k, T + a); if (kind === 2 || kind === 4) { e.gain.setValueAtTime(g * k, T + max(a, D * .5)); e.gain.linearRampToValueAtTime(0, T + D + a); if (kind === 4) { const l = c.createOscillator(), q = c.createGain(); l.frequency.value = 5; q.gain.value = f * r * .006; l.connect(q).connect(o.frequency); l.start(T); l.stop(T + D + a + .1); } } else e.gain.exponentialRampToValueAtTime(.0004, T + a + D); o.connect(e).connect(out); o.start(T); o.stop(T + D + a + .1); }
  }
  puff(f, g, d, t = 0, q = .7, f2 = f, type = 'bandpass') { const c = this.c; if (!this.live) return; const T = c.currentTime + t, s = c.createBufferSource(), b = c.createBiquadFilter(), e = c.createGain(); s.buffer = this.nb; s.playbackRate.value = rnd(.8, 1.2); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, T); b.frequency.exponentialRampToValueAtTime(max(40, f2), T + d); e.gain.setValueAtTime(0, T); e.gain.linearRampToValueAtTime(g, T + min(.03, d * .3)); e.gain.exponentialRampToValueAtTime(.0004, T + d); s.connect(b).connect(e).connect(this.m); s.start(T, rnd(2)); s.stop(T + d + .05); }
  // throat: a buzzy source through two mouth resonances. fs/ms = pitch and mouth points over the duration
  voc(fs, ms, d, { g = .1, t = 0, trem = 0, td = .5, type = 'sawtooth', wet = .25 } = {}) {
    const c = this.c; if (!this.live) return; const T = c.currentTime + t, o = c.createOscillator(), e = c.createGain(), out = c.createGain(), lp = c.createBiquadFilter(); o.type = type; const n = fs.length - 1; o.frequency.setValueAtTime(fs[0], T); fs.forEach((f, i) => i && o.frequency.exponentialRampToValueAtTime(f, T + d * i / n)); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = .3; e.gain.setValueAtTime(0, T); e.gain.linearRampToValueAtTime(g, T + min(.05, d * .25)); e.gain.setValueAtTime(g, T + d * .6); e.gain.linearRampToValueAtTime(0, T + d);
    const mk = (k, G) => { const b = c.createBiquadFilter(), q = c.createGain(); b.type = 'bandpass'; b.Q.value = 5; b.frequency.setValueAtTime(ms[0][k], T); ms.forEach((m, i) => i && b.frequency.linearRampToValueAtTime(m[k], T + d * i / (ms.length - 1))); q.gain.value = G; o.connect(b).connect(q).connect(e); }; mk(0, 1.5); mk(1, .8); const dr = c.createGain(); dr.gain.value = .12; o.connect(dr).connect(e); if (trem) { const l = c.createOscillator(), q = c.createGain(), am = c.createGain(); am.gain.value = 1 - td / 2; l.frequency.value = trem; q.gain.value = td / 2; l.connect(q).connect(am.gain); e.connect(am).connect(lp); l.start(T); l.stop(T + d + .05); } else e.connect(lp); lp.connect(out).connect(this.m); const w = c.createGain(); w.gain.value = wet; out.connect(w).connect(this.rv); o.start(T); o.stop(T + d + .05);
  }
  voice(K, k = 1, t = 0) { // every passenger has its own small voice
    const f = hz(SCALE[K.h]), g = .085 * k; switch (K.v) {
      case 'low': this.voc([150, 175, 150], [[420, 800], [560, 950], [400, 800]], .38, { g, t }); this.voc([165, 140], [[420, 800], [380, 760]], .26, { g: g * .8, t: t + .42 }); break;
      case 'roar': this.voc([120, 185, 130], [[400, 900], [720, 1150], [420, 850]], .62, { g: g * 1.05, t, trem: 26, td: .35 }); break;
      case 'hum': this.voc([230, 262, 245], [[330, 900], [380, 1000], [330, 900]], .6, { g, t, type: 'triangle' }); break;
      case 'ribbit': for (const q of [0, .24]) this.voc([210, 300], [[650, 1300], [900, 1700]], .19, { g: g * .9, t: t + q, trem: 38, td: .8 }); break;
      case 'honk': for (const q of [0, .2]) this.voc([330, 370, 310], [[700, 1500], [800, 1600], [650, 1400]], .16, { g: g * .8, t: t + q }); break;
      case 'toot': this.voc([300, 330, 520, 470], [[600, 1200], [700, 1400], [950, 1700], [800, 1500]], .7, { g: g * .85, t, trem: 18, td: .18 }); break;
      case 'squeak': [0, .13].forEach((q, i) => this.v(hz(24 + SCALE[K.h] / 2 + i * 3), { t: t + q, g: g * .4, d: .12, a: .02, kind: 4, wet: .3 })); break;
      case 'chirp': for (const q of [0, .19]) this.voc([420, 760, 640], [[500, 1500], [800, 2100], [700, 1900]], .16, { g: g * .75, t: t + q }); break;
      case 'meow': this.voc([500, 720, 640, 470], [[500, 1500], [950, 1700], [850, 1400], [450, 900]], .62, { g: g * .72, t }); break;
      case 'baa': this.voc([340, 330], [[720, 1250], [680, 1200]], .62, { g: g * .85, t, trem: 9, td: .75 }); break;
      case 'oink': for (const q of [0, .2]) { this.voc([190, 250, 200], [[480, 1300], [620, 1500], [480, 1200]], .15, { g, t: t + q }); this.puff(500, .02 * k, .1, t + q, 1.5, 700); } break;
      case 'drum': for (const [q, a] of [[0, 1], [.16, .7], [.32, 1]]) { this.v(150 * (a > .8 ? 1 : 1.2), { t: t + q, g: .13 * k * a, d: .22, kind: 1, wet: .15 }); this.puff(260, .05 * k * a, .1, t + q, .6, 150); } break;
      case 'brass': [0, .17].forEach((q, i) => this.voc([hz(SCALE[K.h] + (i ? 7 : 0))], [[900, 1700], [1100, 1900]], .24, { g: g * .6, t: t + q })); break;
      case 'marimba': [0, 4, 7].forEach((s, i) => this.v(f * pow(2, s / 12), { t: t + i * .08, g: .10 * k, d: .4, kind: 1 })); break;
      case 'bell': [12, 19].forEach((s, i) => this.v(f * pow(2, s / 12), { t: t + i * .10, g: .055 * k, d: 1.0, kind: 3, wet: .6 })); break;
      default: [12, 7, 12, 16].forEach((s, i) => this.v(f * pow(2, s / 12), { t: t + i * .085, g: .045 * k, d: .6, wet: .6 }));
    } }
  pad(ch, t, d, g) { ch.forEach(s => this.v(hz(s), { t, g, d, a: min(1, d * .3), kind: 2, wet: .7 })); }
  // --- loading, sailing, ports
  hop() { this.puff(420, .05, .25, 0, .6, 1200); }
  land(K, n) { this.v(135 - n * 3, { g: .14, d: .24, kind: 1, wet: .12 }); this.puff(280, .07, .28, .02, .5, 160, 'lowpass'); this.v(hz(SCALE[K.h] - 0), { t: .04, g: .10, d: 1.2, kind: 0 }); this.voice(K, 1, .14); }
  step1(K) { this.v(hz(SCALE[K.h]), { g: .06, d: .5, kind: 1 }); }
  bubble() { this.v(rnd(500, 800), { g: .02, d: .08, a: .02, kind: 4 }); }
  bellRing(k = 1) { this.v(hz(19), { g: .075 * k, d: 1.8, kind: 3, wet: .6 }); this.v(hz(7), { g: .05 * k, d: 1.4, kind: 0, wet: .5 }); this.v(hz(19), { t: .34, g: .055 * k, d: 1.8, kind: 3, wet: .6 }); }
  horn(k = 1) { this.voc([hz(-17), hz(-17)], [[320, 700], [340, 720]], 1.3, { g: .13 * k, wet: .6 }); this.voc([hz(-10), hz(-10)], [[420, 800], [420, 820]], 1.3, { g: .07 * k, wet: .6 }); }
  sailUp() { this.puff(300, .10, .9, 0, .5, 1300); this.puff(700, .06, .3, .75, .6, 300); for (let i = 0; i < 6; i++) this.v(hz(PENT[i % 5] + 12 * floor(i / 5)), { t: .1 + i * .08, g: .045, d: .9 }); }
  bulb(K) { this.v(hz(SCALE[K.h] + 12), { t: .05, g: .055, d: 1.2, kind: 3, wet: .7 }); }
  deco() { for (let i = 0; i < 9; i++) this.v(hz([0, 4, 7, 12, 16, 19, 24, 28, 31][i]), { t: i * .075, g: .05, d: 1.3, wet: .7 }); this.pad([0, 7, 12], .1, 1.8, .03); }
  buoy(i) { this.v(hz(PENT[i % 5] + 12 * floor(i / 5)), { g: .09, d: .8, kind: 1 }); this.v(hz(PENT[i % 5] + 12 * floor(i / 5) + 12), { t: .03, g: .04, d: 1.1, wet: .7 }); }
  tap(f = 0) { this.v(hz(f), { g: .06, d: .3, kind: 1 }); }
  plip(x = .5) { this.v(hz(PENT[floor(x * 9.9) % 5] + 12 * floor(x * 1.99)), { g: .05, d: .5, kind: 0, wet: .6 }); this.puff(900, .025, .14, 0, .8, 400); }
  isle(id, x) { const n = floor(clamp(x, 0, .999) * 8), f = hz(SCALE[n]); if (id === 'palm') { this.v(f, { g: .09, d: .5, kind: 1 }); this.v(f * 1.5, { t: .09, g: .05, d: .5, kind: 1 }); } else if (id === 'snow') { [12, 19, 24].forEach((s, i) => this.v(f * pow(2, s / 12), { t: i * .09, g: .032, d: 1.4, kind: 3, wet: .8 })); } else if (id === 'mead') { this.v(f * 2, { g: .045, d: .35, a: .03, kind: 4 }); this.v(f * 3, { t: .15, g: .035, d: .4, a: .03, kind: 4 }); this.puff(900, .02, .7, 0, .5, 1600); } else if (id === 'mush') { this.v(f, { g: .08, d: .7 }); this.v(f * 2, { t: .1, g: .045, d: .7, kind: 1 }); } else if (id === 'volc') { this.v(hz(-12), { g: .10, d: .5, kind: 1 }); this.puff(260, .07, .6, 0, .5, 520, 'lowpass'); this.v(f, { t: .08, g: .05, d: .8 }); } else { this.v(f, { g: .06, d: .9 }); this.v(f * 2, { t: .05, g: .03, d: 1.1, kind: 3, wet: .7 }); } }
  splash(k = 1) { this.puff(1500, .05 * k, .42, 0, .5, 420); }
  // --- climax
  hush() { this.mode = 'hush'; this.pad([-12, -5, 2], 0, 6, .030); }
  lampOn() { this.v(hz(-12), { g: .12, d: 2.6, kind: 0, wet: .8 }); this.puff(200, .06, 2.4, 0, .5, 900, 'lowpass'); for (let i = 0; i < 5; i++) this.v(hz([12, 16, 19, 24, 28][i]), { t: .15 + i * .16, g: .04, d: 2.2, wet: .9 }); }
  touch() { this.pad([-12, -5, 0, 4], 0, 3.2, .045); for (let i = 0; i < 8; i++) this.v(hz(PENT[i % 5] + 12 * floor(i / 5)), { t: i * .07, g: .045, d: 1.6, wet: .8 }); this.horn(.7); }
  lead(K, i) { const s = SCALE[K.h]; this.v(hz(s), { g: .14, d: 1.8, wet: .6 }); this.v(hz(s + 12), { t: .01, g: .045, d: 1.4, wet: .8 }); this.voice(K, .75, .10); this.splash(.8); const c = CH[floor(i / 2) % 4]; if (i % 2 === 0) { this.pad([c[0], c[1], c[2]], 0, .95, .032); this.v(hz(c[0] - 12), { g: .10, d: .9, kind: 1 }); } }
  answer(i) { const c = CH[[0, 2, 3, 1, 0, 2][i % 6]]; this.pad([c[0], c[1], c[2], c[0] + 12], 0, 1.7, .036); this.v(hz(c[0] - 12), { g: .12, d: 1.6 }); for (let k = 0; k < 5; k++) this.v(hz(c[k % 3] + 12 * (1 + floor(k / 3))), { t: .08 * k, g: .045, d: 1.5, wet: .8 }); this.pon(i % 8, .7); }
  pon(k, a = 1) { this.v(92, { g: .11 * a, d: .5, kind: 1, wet: .6 }); this.puff(380, .05 * a, .9, .02, .4, 120, 'lowpass'); for (let i = 0; i < 4; i++) this.v(hz(SCALE[k] + 12 + [0, 7, 12, 16][i]), { t: .10 + i * .06, g: .018 * a, d: 1.2, wet: .9 }); }
  song(on) { this.mode = on ? 'song' : 'calm'; if (on) { this.lv = 6; this.step = 0; this.t0 = this.tm; if (this.live) this.next = this.c.currentTime + .05; this.pad([-12, -5, 0, 4], 0, 2, .03); } }
  beatNow() { return floor((this.tm - this.t0) / (E8 * 3)); }
  paint(x) { this.v(hz(PENT[floor(x * 10) % 5] + 12 * floor(floor(x * 10) / 5)), { g: .045, d: 1.1, wet: .7 }); }
  arrive() { this.pad([-12, -5, 0], 0, 5, .022); }
  // the quiet climax: every friend that comes back takes one layer of sound away
  friend(K, i, n) { const s = SCALE[K.h], f = (i + 1) / n, c = CH[floor(i / 2) % 4]; this.v(hz(s), { g: lerp(.12, .075, f), d: lerp(1.6, 2.8, f), wet: .7 }); this.voice(K, lerp(.7, .42, f), .10); if (f < .85) this.splash(.7 * (1 - f)); if (i % 2 === 0) { const m = f < .4 ? 3 : f < .7 ? 2 : f < .92 ? 1 : 0; if (m) this.pad(c.slice(0, m), 0, 1.6, .026); if (f < .4) this.v(hz(c[0] - 12), { g: .08, d: .9, kind: 1 }); } }
  still() { this.mode = 'hush'; }
  nagi() { this.mode = 'nagi'; this.step = 0; if (this.live) this.next = this.c.currentTime + .05; }
  // the ones who live in the sea
  arc() { for (let i = 0; i < 8; i++) this.v(hz(SCALE[i % 8] + 12), { t: i * .085, g: .030, d: .7, kind: 3, wet: .7 }); }
  fin(h) { this.v(hz(SCALE[h] + 12), { g: .020, d: .4, wet: .6 }); this.puff(1600, .018, .2, 0, .5, 600); }
  whale(k = 1) { this.voc([110, 165, 147, 98], [[330, 700], [430, 820], [380, 760], [300, 640]], 2.2, { g: .050 * k, type: 'triangle', trem: 3, td: .15, wet: .9 }); this.voc([220, 330, 294, 196], [[500, 900], [640, 1100], [560, 980], [460, 860]], 2.2, { g: .022 * k, type: 'sine', t: .05, wet: .9 }); }
  spout(k = 1) { this.puff(900, .040 * k, 1.5, 0, .4, 2600); [0, 4, 7, 11, 12].forEach((s, i) => this.v(hz(12 + s), { t: .7 + i * .12, g: .026 * k, d: 1.4, kind: 3, wet: .9 })); }
  clack(i, k = 1) { this.v(hz([19, 24, 16][i % 3]), { g: .040 * k, d: .10, kind: 1, wet: .3 }); }
  giggle(i) { for (let q = 0; q < 4; q++) this.v(hz(24 + i * 2 - q % 2 * 3), { t: q * .09, g: .024, d: .13, a: .02, kind: 4, wet: .4 }); }
  turtle(s) { const o = s > 1 ? 0 : 12; this.v(hz(o), { g: .055, d: .5, a: .03, kind: 4 }); this.v(hz(o + 7), { t: .16, g: .05, d: .7, a: .03, kind: 4 }); this.puff(700, .03, .3, .05, .6, 350); }
  jelly(c, h, k = 1) { this.v(hz(SCALE[h]), { g: .032 * k, d: 1.8, a: .05, wet: .9 }); this.v(hz(SCALE[h] + 12), { t: .06, g: .016 * k, d: 2.2, kind: 3, wet: .9 }); }
  drop() { this.v(hz(24), { g: .020, d: .5, kind: 3, wet: .9 }); this.v(hz(12), { t: .02, g: .028, d: .8, wet: .9 }); }
  hum(K, k = 1) { const s = SCALE[K.h]; this.v(hz(s), { g: .042 * k, d: 1.0, a: .06, kind: 4, wet: .9 }); this.v(hz(s + 12), { g: .020 * k, d: 1.8, kind: 3, wet: .9 }); }
  dawn() { this.pad([-12, -5, 0, 4, 11], 0, 6, .034); for (let i = 0; i < 10; i++) this.v(hz([0, 4, 7, 11, 12, 16, 19, 23, 24, 28][i]), { t: .3 + i * .22, g: .035, d: 1.8, wet: .9 }); }
  finale() { this.pad([-12, 0, 4, 7, 12], 0, 4, .04); for (let i = 0; i < 12; i++) this.v(hz(PENT[i % 5] + 12 * floor(i / 5)), { t: i * .07, g: .045, d: 1.6, wet: .8 }); }
  // --- continuous
  tick(dt, { speed = 0, swell = 0, rough = 1 }) {
    this.tm += dt; const c = this.c; if (!this.live) return; const T = c.currentTime, S = (p, v, k = .3) => p.setTargetAtTime(v, T, k); S(this.sea.g.gain, (.055 + .03 * swell) * rough + .020); S(this.sea.b.frequency, 300 + (60 + 260 * swell) * min(1.4, rough)); S(this.wash.g.gain, (.003 + .0075 * speed) * min(1, .12 + rough)); S(this.wash.b.frequency, 800 + 90 * speed);
    while (this.next < T + .16) {
      const s = this.step++, e = s % 6, bar = floor(s / 6) % 8, ch = CH[bar], t = this.next - T, L = this.lv, M = this.mode; this.next += E8 * (M === 'calm' ? 1.18 : M === 'nagi' ? 2.05 : 1); if (M === 'hush') continue; if (M === 'nagi') { for (const [p, n] of TUNE[bar]) if (p === e) this.v(hz(n + 12), { t, g: .030, d: 2.4, kind: 3, wet: .9 }); if (e === 0 && bar % 2 === 0) this.pad([ch[0], ch[1]], t, 4.4, .010); continue; } const song = M === 'song', q = song ? 1.0 : M === 'sail' ? .82 : .60;
      if (e === 0) this.v(hz(ch[0] - 12), { t, g: .060 * q, d: 1.0, kind: 1, wet: .2 }); if (e === 3 && (L > 0 || M !== 'calm')) this.v(hz(ch[2] - 12), { t, g: .040 * q, d: .7, kind: 1, wet: .2 });
      if (e === 0 && (L > 2 || song)) this.pad(ch.map(x => x), t, E8 * 5.6, .012 * q + (song ? .006 : 0)); if (L > 0 || M !== 'calm' ? (e % 3 !== 0) : e === 4) this.v(hz(ch[e % 3] + (e > 2 ? 12 : 0)), { t, g: .022 * q, d: .5, kind: 1, wet: .4 });
      if (L > 1 || (M === 'calm' && floor(s / 48) % 2 === 1) || song) for (const [p, n, l] of TUNE[bar]) if (p === e) { this.v(hz(n + (L > 4 && !song ? 12 : 0)), { t, g: (song ? .062 : .036) * q, d: song ? .9 : 1.1, kind: song ? 0 : 0, wet: .5 }); if (song || L > 3) this.v(hz(n), { t, g: (song ? .034 : .016) * q, d: E8 * l * .95, a: .05, kind: 4, wet: .5 }); if (song) this.v(hz(n + 12), { t, g: .018, d: .8, kind: 3, wet: .8 }); }
      if (L > 2 || song) if (e === 2 || e === 5) this.puff(5200, .010 * q, .06, t, .8, 4200); if (song && (e === 0 || e === 3)) this.puff(180, .030, .16, t, .5, 90, 'lowpass');
    }
  }
}
