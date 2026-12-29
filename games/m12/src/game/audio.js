// all sound is synthesised, soft-edged and low-passed; nothing sharp, nothing loud
import { SCALE } from './data.js';
import { rnd, pow, exp, max, min, clamp, floor, random, PI, sin } from './util.js';
const C4 = 261.63, hz = s => C4 * pow(2, s / 12), PENT = [0, 2, 4, 7, 9];
export class Audio {
  constructor() { this.c = null; this.level = 0; this.next = 0; this.beat = 0; this.digT = 0; this.mode = 'play'; }
  unlock() {
    if (!this.c) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { this.init(new AC({ latencyHint: 'interactive' })); } catch (e) { this.c = null; return; } }
    if (this.c.state !== 'running') this.c.resume().catch(() => { });
  }
  init(c) {
    this.c = c; const m = this.m = c.createGain(); m.gain.value = .0; m.gain.linearRampToValueAtTime(.62, c.currentTime + 1.2); const cp = c.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 8; cp.attack.value = .004; cp.release.value = .25; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7200; m.connect(lp).connect(cp).connect(c.destination);
    const n = c.sampleRate * 2.4 | 0, ir = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; y += ((random() * 2 - 1) - y) * (.55 - .45 * t); d[i] = y * pow(1 - t, 2.6); } } this.rv = c.createConvolver(); this.rv.buffer = ir; const rg = c.createGain(); rg.gain.value = .55; this.rv.connect(rg).connect(m);
    const nb = this.nb = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
    const loop = (type, f, q) => { const s = c.createBufferSource(); s.buffer = nb; s.loop = true; s.playbackRate.value = rnd(.9, 1.1); const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(m); s.start(0, rnd(2)); return { b, g }; };
    this.sea = loop('lowpass', 480, .3); this.hiss = loop('bandpass', 2100, .4); this.big = loop('lowpass', 700, .4); this.dg = loop('bandpass', 950, .8); this.dg2 = loop('bandpass', 2400, .6); this.next = c.currentTime + .4;
  }
  get live() { return this.c && (this.c.state === 'running' || this.offline); }
  get now() { return this.c ? this.c.currentTime : 0; }
  // bell-ish / wooden voice
  v(f, { t = 0, g = .12, d = 1.2, a = .004, kind = 0, wet = .4 } = {}) {
    const c = this.c; if (!this.live) return; const T = c.currentTime + t, P = kind === 0 ? [[1, 1, 1], [2, .28, .7], [3.01, .10, .4]] : kind === 1 ? [[1, 1, 1], [3.93, .20, .16], [9.2, .04, .05]] : kind === 2 ? [[1, .8, 1], [1.003, .8, 1], [2, .12, .8]] : [[1, 1, 1], [2.76, .22, .5], [5.4, .07, .25]], out = c.createGain(); out.gain.value = 1; out.connect(this.m); if (wet) { const w = c.createGain(); w.gain.value = wet; out.connect(w).connect(this.rv); }
    for (const [r, k, dd] of P) { const o = c.createOscillator(), e = c.createGain(); o.type = kind === 2 ? 'triangle' : 'sine'; o.frequency.value = f * r; const D = d * dd; e.gain.setValueAtTime(0, T); e.gain.linearRampToValueAtTime(g * k, T + a); if (kind === 2) { e.gain.setValueAtTime(g * k, T + max(a, D * .5)); e.gain.linearRampToValueAtTime(0, T + D + a); } else e.gain.exponentialRampToValueAtTime(.0004, T + a + D); o.connect(e).connect(out); o.start(T); o.stop(T + D + a + .1); }
  }
  puff(f, g, d, t = 0, q = .7, f2 = f, type = 'bandpass') { const c = this.c; if (!this.live) return; const T = c.currentTime + t, s = c.createBufferSource(), b = c.createBiquadFilter(), e = c.createGain(); s.buffer = this.nb; s.playbackRate.value = rnd(.8, 1.2); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, T); b.frequency.exponentialRampToValueAtTime(max(40, f2), T + d); e.gain.setValueAtTime(0, T); e.gain.linearRampToValueAtTime(g, T + min(.03, d * .3)); e.gain.exponentialRampToValueAtTime(.0004, T + d); s.connect(b).connect(e).connect(this.m); s.start(T, rnd(2)); s.stop(T + d + .05); }
  // --- events
  note(k, o = {}) { this.v(hz(SCALE[k]), { g: .13, d: 1.5, ...o }); }
  scoop() { this.puff(rnd(500, 900), .11, .16, 0, .7, 380); }
  near(k, x) { this.v(hz(SCALE[k] + 12), { g: .018 + .03 * x, d: .5, kind: 0, wet: .6 }); }
  found(k, fresh) { this.puff(700, .10, .3, 0, .6, 1800); [0, 4, 7, 12].forEach((s, i) => this.v(hz(SCALE[k] + s), { t: .05 + i * .075, g: .085, d: 1.3 })); if (fresh) [16, 19, 24].forEach((s, i) => this.v(hz(SCALE[k] + s), { t: .42 + i * .09, g: .04, d: 1.6, wet: .8 })); }
  whoosh() { this.puff(500, .06, .6, 0, .5, 1500); }
  thud(n) { this.v(150 + n * 6, { g: .14, d: .22, kind: 1, wet: .12 }); this.puff(300, .05, .10, 0, .6, 180); }
  lamp(k, n) { this.v(hz(SCALE[k]), { t: .05, g: .12, d: 1.6, kind: 3, wet: .6 }); this.v(hz(SCALE[k] - 12), { t: .05, g: .06, d: 1.2 }); }
  mote(i, hop) { this.v(hz(PENT[(hop * 2 + i) % 5] + 12), { g: .035, d: .35, kind: 1, wet: .5 }); }
  sprout() { this.v(hz(PENT[floor(rnd(5))]), { g: .05, d: .8, wet: .7 }); }
  slot() { [0, 7, 12].forEach((s, i) => this.v(hz(s + 12), { t: i * .06, g: .035, d: .8, kind: 1 })); }
  clamTick(n) { this.v(hz(-12 + PENT[n % 5]), { g: .10, d: .9, kind: 2, a: .12, wet: .7 }); }
  tap(f = 0) { this.v(hz(f), { g: .07, d: .3, kind: 1 }); }
  knock() { this.v(180, { g: .10, d: .16, kind: 1, wet: .1 }); this.v(210, { t: .11, g: .08, d: .16, kind: 1, wet: .1 }); }
  // --- climax
  climaxStart() { this.mode = 'climax'; for (let i = 0; i < 10; i++) this.v(hz(PENT[i % 5] + 12 * floor(i / 5)), { t: i * .13, g: .05, d: 1.4, wet: .7 }); this.pad([-12, -5, 0], 0, 5.6, .045); }
  open() { this.puff(260, .10, 2.2, 0, .5, 900, 'lowpass'); for (let i = 0; i < 14; i++) this.v(hz(PENT[i % 5] + 12 * floor(i / 5)), { t: .1 + i * .085, g: .028, d: 1.6, wet: .9 }); this.pad([-15, -8, 0, 4], .2, 3.6, .04); }
  pad(ch, t, d, g) { ch.forEach(s => this.v(hz(s), { t, g, d, a: min(1, d * .3), kind: 2, wet: .7 })); }
  songNote(k, i) { const s = SCALE[k]; this.v(hz(s), { g: .17, d: 2.0, wet: .6 }); this.v(hz(s + 12), { t: .01, g: .045, d: 1.4, wet: .8 }); const CH = [[-12, 4, 7], [-15, 0, 4], [-19, 0, 5], [-17, 2, 7]][floor(i / 2) % 4]; if (i % 2 === 0) { this.pad(CH, 0, 1.35, .05); this.v(hz(CH[0]), { g: .10, d: 1.1, kind: 1 }); } [0, 1, 2].forEach(q => this.v(hz(CH[1 + q % 2] + 12 * (q > 0)), { t: .155 * (q + 1), g: .026, d: .7, kind: 1 })); }
  chord(ks) { this.pad([-12, -5, 0, 4, 7, 14], 0, 6.5, .042); this.v(hz(-24), { g: .16, d: 3, kind: 0 }); for (let i = 0; i < 20; i++) this.v(hz(PENT[i % 5] + 12 * floor(i / 5) - 0), { t: i * .05, g: .032, d: 1.8, wet: .8 }); ks.forEach((k, i) => this.v(hz(SCALE[k] + 12), { t: 1.7 + i * .31, g: .05, d: 1.4, wet: .8 })); ks.forEach((k, i) => this.v(hz(SCALE[k]), { t: 1.7 + i * .31, g: .06, d: 1.2, kind: 1 })); }
  paint(x) { this.v(hz(PENT[floor(x * 10) % 5] + 12 * floor(floor(x * 10) / 5)), { g: .05, d: 1.1, wet: .7 }); }
  home() { for (let i = 0; i < 8; i++) this.v(hz([24, 21, 19, 16, 14, 12, 9, 7][i]), { t: i * .1, g: .035, d: 1.0, wet: .6 }); }
  lid() { this.v(130, { g: .18, d: .3, kind: 1, wet: .3 }); this.puff(240, .09, .18, 0, .6, 140, 'lowpass'); this.v(hz(12), { t: .14, g: .05, d: 1.4 }); this.v(hz(19), { t: .22, g: .05, d: 1.4 }); }
  lidOpen() { this.v(hz(0), { g: .08, d: .5, kind: 1 }); this.v(hz(7), { t: .1, g: .08, d: .5, kind: 1 }); this.v(hz(12), { t: .2, g: .08, d: .9, kind: 1 }); }
  wave() { this.mode = 'play'; const c = this.c; if (!c) return; const T = c.currentTime, g = this.big.g.gain, f = this.big.b.frequency; g.cancelScheduledValues(T); g.setValueAtTime(g.value, T); g.linearRampToValueAtTime(.20, T + 2.2); g.linearRampToValueAtTime(.12, T + 3.6); g.linearRampToValueAtTime(0, T + 7); f.setValueAtTime(420, T); f.linearRampToValueAtTime(1500, T + 2.4); f.linearRampToValueAtTime(500, T + 6.5); }
  replay(song) { song.forEach((k, i) => { this.v(hz(SCALE[k]), { t: i * .3, g: .10, d: 1.3, wet: .5 }); if (i % 2 === 0) this.v(hz([-12, -15, -7, -5][floor(i / 2) % 4]), { t: i * .3, g: .06, d: .9, kind: 1 }); }); }
  // --- continuous: called every frame
  tick(dt, { swash = 0, dig = 0, depth = 0, count = 0 }) {
    const c = this.c; if (!this.live) return; const T = c.currentTime, S = (p, v, k = .08) => p.setTargetAtTime(v, T, k); S(this.sea.g.gain, .050 + .055 * swash, .3); S(this.sea.b.frequency, 320 + 420 * swash, .3); S(this.hiss.g.gain, .004 + .011 * swash * swash, .3);
    this.digT = dig > this.digT ? dig : this.digT * exp(-dt * 9); S(this.dg.g.gain, .15 * this.digT, .03); S(this.dg.b.frequency, 1050 - 550 * depth + 260 * this.digT, .04); S(this.dg2.g.gain, .030 * this.digT * (1 - depth * .7), .03);
    // background tune thickens as the chest fills
    const sp = .36 - .008 * count; while (this.next < T + .15) { const b = this.beat++, t = this.next - T, bar = floor(b / 8), ch = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]][bar % 4], s = b % 8; this.next += sp; if (this.mode !== 'play') continue; if (s === 0) { this.v(hz(ch[0] - 12), { t, g: .042, d: 1.6, kind: 1 }); this.pad([ch[1] - 12, ch[2] - 12], t, sp * 7.6, .010 + .0016 * count); } if (count > 1 && s === 4) this.v(hz(ch[2] - 12), { t, g: .030, d: 1.0, kind: 1 }); const pat = [0, 1, 2, 1, 0, 2, 1, 2]; if ((s % 2 === 0 || count > 3) && (random() < .55 + count * .05)) this.v(hz(ch[pat[s]] + (s > 5 && random() < .4 ? 12 : 0)), { t, g: .022 + .0012 * count, d: .9, kind: 1, wet: .5 }); if (count > 5 && s % 4 === 2) this.v(hz(PENT[floor(rnd(5))] + 12), { t, g: .012, d: 1.1, wet: .8 }); }
  }
}
