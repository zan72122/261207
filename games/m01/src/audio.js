// 音はすべてその場で合成する。オルゴール中心のやさしい音色で、動物が1匹来るたびに合奏のパートが1つ増える。
import { clamp, sat, mix } from './util.js';

const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * Math.pow(2, (N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] - 4) * 12 - 9) / 12); };
export const BPM = 108;
// 16小節・ヘ長調。1小節 = 4拍 = 8分音符8つ
const CH = [['F2', 'F3', 'A3', 'C4'], ['D2', 'D3', 'F3', 'A3'], ['Bb2', 'Bb2', 'D3', 'F3'], ['C2', 'C3', 'E3', 'G3'], ['F2', 'F3', 'A3', 'C4'], ['A2', 'A2', 'C3', 'E3'], ['Bb2', 'Bb2', 'D3', 'F3'], ['C2', 'C3', 'E3', 'G3'], ['D2', 'D3', 'F3', 'A3'], ['Bb2', 'Bb2', 'D3', 'F3'], ['F2', 'F3', 'A3', 'C4'], ['C2', 'C3', 'E3', 'G3'], ['D2', 'D3', 'F3', 'A3'], ['Bb2', 'Bb2', 'D3', 'F3'], ['C2', 'C3', 'E3', 'G3'], ['F2', 'F3', 'A3', 'C4']];
const MEL = ['C5 . F5 . A5 . G5 F5', 'D5 . . F5 A5 . . .', 'Bb5 . A5 G5 F5 . D5 .', 'E5 . . . C5 . . .', 'C5 . F5 . A5 . G5 F5', 'E5 . G5 . C6 . . .', 'Bb5 . A5 . G5 . F5 .', 'G5 . . . . . C6 .', 'A5 . D5 F5 A5 . C6 .', 'Bb5 . F5 . D5 . . .', 'A5 . F5 . C5 . F5 A5', 'G5 . . E5 C5 . . .', 'F5 . A5 . D6 . C6 .', 'Bb5 . G5 . D5 . F5 .', 'E5 . G5 . Bb5 . G5 E5', 'F5 . . . . . . .'].map(s => s.split(' '));
const HAR = ['A4 . . . F5 . . .', 'F4 . . . D5 . . .', 'D5 . . . Bb4 . . .', 'G4 . . . E4 . G4 .', 'A4 . . . F5 . . .', 'C5 . . . E5 . . .', 'D5 . . . D5 . . .', 'E5 . . . E5 . . .', 'F5 . . . F4 . . .', 'D5 . . . Bb4 . . .', 'C5 . . . A4 . . .', 'E5 . . . G4 . . .', 'D5 . . . F5 . . .', 'D5 . . . Bb4 . . .', 'C5 . . . C5 . . .', 'A4 . . . C5 . . .'].map(s => s.split(' '));
const PENTA = ['F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5', 'C6', 'D6', 'F6', 'G6', 'A6', 'C7', 'D7'];

export class Sound {
  constructor() { this.ctx = null; this.parts = 0; this.mode = 'calm'; this.t0 = 0; this.free = 0; this.step = 0; this.log = []; }
  // 最初に触れた瞬間に音の部屋を作る
  start(ctx) {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!ctx && !AC) return;
    const c = this.ctx = ctx || new AC();
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -16; lim.ratio.value = 6; lim.attack.value = .004; lim.release.value = .22; lim.knee.value = 12;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7200; lp.Q.value = .3;
    this.out = c.createGain(); this.out.gain.value = .85; this.out.connect(lp); lp.connect(lim); lim.connect(c.destination);
    const len = c.sampleRate * 2.4 | 0, ir = c.createBuffer(2, len, c.sampleRate); // 雪の森の、短くやわらかな残響
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < len; i++) { const t = i / len; y += ((Math.random() * 2 - 1) - y) * mix(.5, .08, t); d[i] = y * Math.pow(1 - t, 3.2); } }
    const rv = c.createConvolver(); rv.buffer = ir; this.wet = c.createGain(); this.wet.gain.value = .5; this.wet.connect(rv); rv.connect(this.out);
    this.music = c.createGain(); this.music.gain.value = .62; this.music.connect(this.out); this.sfx = c.createGain(); this.sfx.gain.value = .8; this.sfx.connect(this.out);
    const nb = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // 雪を転がす「ぎゅっぎゅっ」
    const s = c.createBufferSource(); s.buffer = nb; s.loop = true; const b1 = c.createBiquadFilter(); b1.type = 'bandpass'; b1.frequency.value = 620; b1.Q.value = .8; const b2 = c.createBiquadFilter(); b2.type = 'lowpass'; b2.frequency.value = 1700;
    this.rollG = c.createGain(); this.rollG.gain.value = 0; this.rollF = b1; s.connect(b1); b1.connect(b2); b2.connect(this.rollG); this.rollG.connect(this.sfx); s.start();
    // 遠い風
    const w = c.createBufferSource(); w.buffer = nb; w.loop = true; w.playbackRate.value = .4; const wf = c.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 260; const wg = c.createGain(); wg.gain.value = .05; w.connect(wf); wf.connect(wg); wg.connect(this.out); w.start();
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .09; lg.gain.value = .025; lfo.connect(lg); lg.connect(wg.gain); lfo.start();
    if (c.state === 'suspended' && !ctx) c.resume?.(); this.t0 = c.currentTime + .12; this.beat0 = this.free; this.step = Math.ceil(this.free * 4);
  }
  get now() { return this.ctx.currentTime; }
  // 1音。type: 波形、a: 立ち上がり、d: 減衰、fm: きらめき成分
  tone(f, t, { v = .1, a = .004, d = .8, type = 'sine', to = this.sfx, wet = .35, glide = 0, h = null, pan = 0, sus = 0 } = {}) {
    const c = this.ctx; if (!c) return; t = Math.max(t || 0, c.currentTime); const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); if (sus) g.gain.setValueAtTime(v, t + a + sus); g.gain.exponentialRampToValueAtTime(.0001, t + a + sus + d);
    let o2 = g; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -.8, .8); g.connect(p); o2 = p; } o2.connect(to); if (wet) { const w = c.createGain(); w.gain.value = wet; o2.connect(w); w.connect(this.wet); }
    for (const [m, k, dd] of h || [[1, 1, 1]]) { const o = c.createOscillator(), q = c.createGain(); o.type = type; o.frequency.setValueAtTime(f * m, t); if (glide) o.frequency.exponentialRampToValueAtTime(f * m * glide, t + a + sus + d * .7); q.gain.setValueAtTime(k, t); if (dd !== 1) q.gain.exponentialRampToValueAtTime(.0001, t + a + sus + d * dd); o.connect(q); q.connect(g); o.start(t); o.stop(t + a + sus + d + .03); }
  }
  hiss(t, { v = .1, d = .2, f = 900, q = .7, type = 'bandpass', to = this.sfx, a = .005, wet = 0 } = {}) { const c = this.ctx; if (!c) return; t = Math.max(t || 0, c.currentTime); const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); s.connect(b); b.connect(g); g.connect(to); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.wet); } s.start(t, Math.random()); s.stop(t + a + d + .03); }
  box(f, t, v = .1, o = {}) { this.tone(f, t, { v, d: 1.1, h: [[1, 1, 1], [2.003, .32, .5], [4.1, .1, .22]], wet: .5, ...o }); }        // オルゴール
  wood(f, t, v = .1, o = {}) { this.tone(f, t, { v, d: .32, h: [[1, 1, 1], [3.93, .22, .25]], ...o }); }                                 // 木琴
  pluck(f, t, v = .1, o = {}) { this.tone(f, t, { v, d: .42, type: 'triangle', h: [[1, 1, 1], [2, .25, .4]], ...o }); }
  flute(f, t, v, len, o = {}) { this.tone(f, t, { v, a: .06, sus: len, d: .25, h: [[1, 1, 1], [2, .12, 1], [3, .05, 1]], wet: .6, ...o }); }

  // ---- 効果音 ----
  roll(speed, r, dt) {
    this.rs = (this.rs || 0) + dt * (2 + speed * 1.7); if (!this.ctx) return; const pulse = .55 + .45 * Math.sin(this.rs * 5.2) * Math.sin(this.rs * 2.3), v = sat(speed / 7) * .17 * pulse;
    this.rollG.gain.setTargetAtTime(v, this.now, .03); this.rollF.frequency.setTargetAtTime(clamp(980 - r * 380 + pulse * 160, 240, 1200), this.now, .05);
  }
  pop(k = 0, v = .13) { this.tone(420 + k * 40, 0, { v, d: .13, glide: 2.1, wet: .2 }); }
  note(i, v = .14) { this.box(hz(PENTA[clamp(i, 0, PENTA.length - 1)]), 0, v); }
  thud(k = 1) { this.tone(130, 0, { v: .24 * k, d: .24, glide: .5, wet: .15 }); this.hiss(0, { v: .1 * k, d: .26, f: 520, wet: .2 }); }
  soft(v = .08) { this.hiss(0, { v, d: .32, f: 1100, q: .4, a: .02, wet: .3 }); }
  boing() { this.tone(190, 0, { v: .15, d: .4, glide: 2.4, type: 'triangle', wet: .3 }); }
  swish() { this.hiss(0, { v: .05, d: .3, f: 1700, q: .8, a: .07 }); }
  tada() { if (!this.ctx) return; const t = this.now + .02; ['F4', 'A4', 'C5', 'F5', 'A5', 'C6'].forEach((n, i) => this.box(hz(n), t + i * .085, .1)); this.flute(hz('F4'), t + .5, .04, .9); this.flute(hz('A4'), t + .5, .035, .9); }
  chime(i) { if (!this.ctx) return; const t = this.now, b = 5 + i % 5; this.box(hz(PENTA[b]), t, .09); this.box(hz(PENTA[b + 2]), t + .09, .08); this.box(hz(PENTA[b + 4]), t + .18, .07); }
  bell() { if (!this.ctx) return; for (let i = 0; i < 4; i++) this.tone(2093 + i * 60, this.now + i * .07, { v: .025, d: .35, h: [[1, 1, 1], [1.51, .4, .5]], wet: .5 }); }
  // 動物の声：短い「きゅっ」「ほー」「ぷぅ」
  voice(k, pan = 0, v = 1) {
    if (!this.ctx) return; const t = this.now, z = (f, dt, g, d, vol, type = 'sine', h = [[1, 1, 1], [2, .25, .8]]) => this.tone(f, t + dt, { v: vol * v, d, a: .018, glide: g, type, h, pan, wet: .4 });
    switch (k) {
      case 0: z(720, 0, 1.45, .13, .07); z(900, .13, 1.3, .14, .07); break;                 // うさぎ
      case 1: for (let i = 0; i < 3; i++) z(1500 + i * 170, i * .085, 1.28, .075, .036); break; // 小鳥
      case 2: for (let i = 0; i < 3; i++) z(980, i * .07, .82, .06, .05, 'triangle'); break;  // りす
      case 3: z(1250, 0, 1.25, .09, .045); z(1400, .1, .85, .1, .045); break;                // ねずみ
      case 4: z(560, 0, 1.2, .1, .06); z(620, .11, 1.2, .1, .06); z(700, .22, 1.2, .1, .05); break;
      case 5: z(300, 0, 1.35, .14, .08, 'triangle'); z(340, .16, 1.25, .13, .08, 'triangle'); break; // うりぼう
      case 6: z(620, 0, 1.5, .2, .06); z(880, .17, .72, .24, .06); break;                    // きつね
      case 7: z(370, 0, .96, .26, .1); z(360, .32, .86, .5, .1); break;                     // ふくろう
      case 8: z(230, 0, .72, .13, .13); z(230, .17, .72, .13, .13); z(290, .34, .7, .18, .13); break; // たぬきの腹つづみ
      case 9: z(480, 0, 1.3, .18, .07, 'triangle'); break;
      case 10: z(660, 0, 1.12, .34, .06); z(790, .22, 1.06, .4, .05); break;                 // しか
      default: z(150, 0, 1.18, .34, .15, 'triangle'); z(165, .3, .85, .4, .13, 'triangle');   // くま
    }
  }
  // ---- 合奏 ----
  get beat() { if (this.ctx && this.ctx.state === 'running') return this.beat0 + (this.ctx.currentTime - this.t0) * BPM / 60; return this.free; }
  update(dt) {
    if (!this.ctx || this.ctx.state !== 'running') { this.free += dt * BPM / 60; if (this.ctx) { this.t0 = this.ctx.currentTime; this.beat0 = this.free; this.step = Math.ceil(this.free * 4); } return; }
    this.free = this.beat; const ahead = this.beat + .16 * BPM / 60; let guard = 0;
    if (this.step < this.beat * 4 - 2) this.step = Math.ceil(this.beat * 4);
    while (this.step / 4 < ahead && guard++ < 32) { this.play16(this.step, this.t0 + (this.step / 4 - this.beat0) * 60 / BPM); this.step++; }
  }
  play16(s, t) {
    const bar = Math.floor(s / 16) % 16, q = s % 16, e = q >> 1, on8 = q % 2 === 0, ch = CH[bar], M = this.music, n = this.parts, o = p => ({ to: M, pan: p });
    if (this.mode === 'calm') { // 転がしている間：まばらなオルゴール
      if (on8 && (e === 0 || e === 3 || (e === 6 && bar % 2))) { const m = MEL[bar][e]; this.box(hz(m !== '.' ? m : ch[1 + (e % 3)].replace(/\d/, d => +d + 1)), t, .05, o(.1)); }
      if (q === 0 && bar % 2 === 0) for (const k of [1, 2, 3]) this.flute(hz(ch[k]), t, .012, 2.6, o(0)); return;
    }
    const full = this.mode === 'dance', mel = on8 && MEL[bar][e];
    if (mel && mel !== '.') this.box(hz(mel), t, full ? .1 : .07, o(0));
    if (!full) { if (q === 0) this.pluck(hz(ch[1]), t, .07, o(0)); if (q === 8) this.pluck(hz(ch[2]), t, .045, o(0)); return; }
    const har = on8 && HAR[bar][e];
    if (n >= 1) { if (q === 0 || q === 8) this.tone(hz(ch[q ? 1 : 0]) * (q ? .75 : 1), t, { v: .16, d: .5, a: .01, type: 'triangle', to: M, wet: .1 }); }
    if (n >= 2 && (q === 4 || q === 12)) for (const k of [1, 2, 3]) this.pluck(hz(ch[k]), t, .035, o(-.3));
    if (n >= 3 && on8) this.hiss(t, { v: e % 2 ? .02 : .011, d: .06, f: 5200, q: .8, to: M });
    if (n >= 4 && har && har !== '.') this.wood(hz(har), t, .07, o(.35));
    if (n >= 5 && on8 && e % 2) this.wood(hz(ch[1 + (e >> 1) % 3]) * 2, t, .035, o(-.45));
    if (n >= 6 && q % 4 === 0) this.tone(2350, t, { v: .009, d: .12, h: [[1, 1, 1], [1.34, .7, .8], [1.72, .4, .6]], to: M, pan: .3, wet: .2 });
    if (n >= 7 && har && har !== '.') this.flute(hz(har) * 2, t, .018, .5, o(.25));
    if (n >= 8 && (q === 0 || q === 6 || q === 8)) this.tone(88, t, { v: q === 6 ? .08 : .15, d: .16, glide: .55, to: M, wet: .05 });
    if (n >= 9 && q % 2 === 0) this.pluck(hz(ch[[1, 2, 3, 2][e % 4]]) * 2, t, .02, o(-.6));
    if (n >= 10 && q === 0) for (const k of [2, 3]) this.flute(hz(ch[k]), t, .014, 1.7, o(-.2));
    if (n >= 11 && (q === 4 || q === 12)) this.hiss(t, { v: .026, d: .09, f: 1900, q: .6, to: M, wet: .2 });
    if (n >= 12 && mel && mel !== '.') this.wood(hz(mel) * .5, t, .05, o(.5));
    if (n >= 13 && q === 0) this.flute(hz(ch[1]) * 2, t, .014, 1.7, o(.45));
    if (n >= 14 && (q === 3 || q === 6 || q === 11 || q === 14)) this.tone(q % 2 ? 640 : 820, t, { v: .02, d: .05, to: M, pan: -.4 });
    if (n >= 15 && mel && mel !== '.') this.box(hz(mel) * 2, t + .012, .018, o(-.2));
    if (n >= 16 && q === 0 && bar % 4 === 0) for (let i = 0; i < 6; i++) this.box(hz(ch[1 + i % 3]) * (i > 2 ? 4 : 2), t + i * .05, .022, o(i * .2 - .5));
    if (n >= 17 && (q === 0 || q === 8)) this.tone(hz(ch[0]), t, { v: .09, d: .7, a: .03, to: M, wet: .2 });
  }
}
