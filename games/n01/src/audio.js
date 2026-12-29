// 音はすべてその場で合成する。三拍子の自作曲で、高く上がるほど・鳥が増えるほど楽器が重なっていく。
import { clamp, sat, mix } from './util.js';

const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * Math.pow(2, (N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] - 4) * 12 - 9) / 12); };
export const BPM = 132;
// 16小節・ニ長調・3/4。1小節 = 8分音符6つ。CH = [低音, 和音3つ]
const CH = ['D2 F#3 A3 D4', 'C#2 E3 A3 C#4', 'B1 F#3 B3 D4', 'F#2 F#3 A3 C#4', 'G2 G3 B3 D4', 'F#2 F#3 A3 D4', 'E2 G3 B3 E4', 'A2 G3 A3 C#4', 'D2 F#3 A3 D4', 'C#2 E3 A3 C#4', 'B1 F#3 B3 D4', 'A2 F#3 A3 D4', 'G2 G3 B3 D4', 'A2 G3 C#4 E4', 'D2 F#3 A3 D4', 'D2 F#3 A3 D4'].map(s => s.split(' '));
const MEL = ['D5 . A5 . . .', 'G5 . E5 . . .', 'F#5 . D5 . B4 .', 'C#5 . . A4 . .', 'B4 . D5 . G5 .', 'F#5 . . A5 . .', 'G5 . F#5 . E5 .', 'E5 . . . . A4', 'D5 . A5 . . .', 'C#6 . B5 . A5 .', 'B5 . F#5 . D5 .', 'A5 . . F#5 . .', 'B5 . A5 . G5 .', 'E5 . F#5 . G5 .', 'F#5 . D5 . . .', 'D5 . . . . .'].map(s => s.split(' '));
const HAR = ['F#4 . D5 . . .', 'E5 . C#5 . . .', 'D5 . B4 . F#4 .', 'A4 . . F#4 . .', 'G4 . B4 . D5 .', 'D5 . . F#5 . .', 'E5 . D5 . B4 .', 'C#5 . . . . E4', 'F#4 . D5 . . .', 'A5 . G5 . E5 .', 'F#5 . D5 . B4 .', 'F#5 . . D5 . .', 'G5 . D5 . B4 .', 'C#5 . D5 . E5 .', 'D5 . A4 . . .', 'F#4 . . . . .'].map(s => s.split(' '));
const STEP = ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'A5', 'D6'], PENTA = ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6', 'A6'];

export class Sound {
  constructor() { this.ctx = null; this.birds = 0; this.alt = 0; this.mode = 'ground'; this.show = 0; this.t0 = 0; this.free = 0; this.step = 0; }
  // 最初に触れた瞬間に音の部屋を作る
  start(ctx) {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!ctx && !AC) return;
    const c = this.ctx = ctx || new AC();
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -16; lim.ratio.value = 6; lim.attack.value = .004; lim.release.value = .22; lim.knee.value = 12;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000; lp.Q.value = .3;
    this.out = c.createGain(); this.out.gain.value = .74; this.out.connect(lp); lp.connect(lim); lim.connect(c.destination);
    const len = c.sampleRate * 2.8 | 0, ir = c.createBuffer(2, len, c.sampleRate); // 空の、長くうすい残響
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < len; i++) { const t = i / len; y += ((Math.random() * 2 - 1) - y) * mix(.45, .07, t); d[i] = y * Math.pow(1 - t, 3); } }
    const rv = c.createConvolver(); rv.buffer = ir; this.wet = c.createGain(); this.wet.gain.value = .5; this.wet.connect(rv); rv.connect(this.out);
    this.music = c.createGain(); this.music.gain.value = .6; this.music.connect(this.out); this.sfx = c.createGain(); this.sfx.gain.value = .68; this.sfx.connect(this.out);
    const nb = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // 風：低いうなりと、凧を動かした時の「ふわっ」
    const wind = (rate, type, f, q) => { const s = c.createBufferSource(); s.buffer = nb; s.loop = true; s.playbackRate.value = rate; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b); b.connect(g); g.connect(this.out); s.start(); return [b, g]; };
    [this.wF, this.wG] = wind(.45, 'lowpass', 300, .5); [this.sF, this.sG] = wind(.9, 'bandpass', 600, .9);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .11; lg.gain.value = .018; lfo.connect(lg); lg.connect(this.wG.gain); lfo.start();
    if (c.state === 'suspended' && !ctx) c.resume?.(); this.t0 = c.currentTime + .12; this.beat0 = this.free; this.step = Math.ceil(this.free * 2);
  }
  get now() { return this.ctx.currentTime; }
  // 1音。type: 波形、a: 立ち上がり、d: 減衰、h: 倍音 [倍率, 強さ, 長さ]
  tone(f, t, { v = .1, a = .004, d = .8, type = 'sine', to = this.sfx, wet = .35, glide = 0, h = null, pan = 0, sus = 0 } = {}) {
    const c = this.ctx; if (!c) return; t = Math.max(t || 0, c.currentTime); const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); if (sus) g.gain.setValueAtTime(v, t + a + sus); g.gain.exponentialRampToValueAtTime(.0001, t + a + sus + d);
    let o2 = g; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -.8, .8); g.connect(p); o2 = p; } o2.connect(to); if (wet) { const w = c.createGain(); w.gain.value = wet; o2.connect(w); w.connect(this.wet); }
    for (const [m, k, dd] of h || [[1, 1, 1]]) { const o = c.createOscillator(), q = c.createGain(); o.type = type; o.frequency.setValueAtTime(f * m, t); if (glide) o.frequency.exponentialRampToValueAtTime(f * m * glide, t + a + sus + d * .7); q.gain.setValueAtTime(k, t); if (dd !== 1) q.gain.exponentialRampToValueAtTime(.0001, t + a + sus + d * dd); o.connect(q); q.connect(g); o.start(t); o.stop(t + a + sus + d + .03); }
  }
  hiss(t, { v = .1, d = .2, f = 900, q = .7, type = 'bandpass', to = this.sfx, a = .005, wet = 0 } = {}) { const c = this.ctx; if (!c) return; t = Math.max(t || 0, c.currentTime); const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); s.connect(b); b.connect(g); g.connect(to); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.wet); } s.start(t, Math.random()); s.stop(t + a + d + .03); }
  box(f, t, v = .1, o = {}) { this.tone(f, t, { v, d: 1.1, h: [[1, 1, 1], [2.003, .3, .5], [4.1, .08, .2]], wet: .5, ...o }); }            // オルゴール
  harp(f, t, v = .1, o = {}) { this.tone(f, t, { v, d: .95, type: 'triangle', h: [[1, 1, 1], [2, .22, .45], [3, .06, .2]], wet: .45, ...o }); }  // ハープ
  wood(f, t, v = .1, o = {}) { this.tone(f, t, { v, d: .3, h: [[1, 1, 1], [3.93, .2, .25]], ...o }); }
  flute(f, t, v, len, o = {}) { this.tone(f, t, { v, a: .07, sus: len, d: .28, h: [[1, 1, 1], [2, .12, 1], [3, .04, 1]], wet: .6, ...o }); }

  // ---- 効果音 ----
  wind(w, e, dt) { void dt; if (!this.ctx) return; const t = this.now; this.wG.gain.setTargetAtTime(.035 + w * .05, t, .5); this.wF.frequency.setTargetAtTime(240 + w * 260, t, .6); this.sG.gain.setTargetAtTime(e * e * .16, t, .08); this.sF.frequency.setTargetAtTime(420 + e * 620 + w * 200, t, .1); }
  // 糸をのばした音：段が上がるほど高い音へかけ上がる
  extend(i) { if (!this.ctx) return; const t = this.now, n = clamp(i, 0, STEP.length - 1); for (let k = 0; k < 5; k++) { const m = PENTA[clamp(Math.floor(n * .75) + k - 1, 0, PENTA.length - 1)]; this.harp(hz(m), t + k * .045, .05 + k * .008, { pan: k * .12 - .25 }); } this.box(hz(STEP[n]), t + .24, .15); this.flute(hz(STEP[n]), t + .24, .03, .35); this.hiss(t, { v: .045, d: .5, f: 900, q: .6, a: .14, wet: .3 }); }
  taut() { this.tone(196, 0, { v: .09, d: .5, type: 'triangle', glide: 1.5, wet: .4 }); }
  pluck(i = 0) { this.harp(hz(PENTA[clamp(4 + i, 0, 13)]), 0, .1); }
  cloud(k = 0) { this.hiss(0, { v: .085, d: .45, f: 700, q: .4, a: .03, wet: .5 }); this.tone(330 + k * 40, 0, { v: .05, d: .28, glide: 1.6, wet: .5 }); }
  boing(k = 0) { this.tone(210 + k * 30, 0, { v: .12, d: .36, glide: 2.1, type: 'triangle', wet: .3 }); }
  pop(k = 0, v = .12) { this.tone(420 + k * 40, 0, { v, d: .13, glide: 2, wet: .25 }); }
  whoosh(v = .07) { this.hiss(0, { v, d: .7, f: 620, q: .7, a: .22, wet: .35 }); }
  spark(k = 0) { if (!this.ctx) return; const t = this.now; for (let i = 0; i < 3; i++) this.box(hz(PENTA[clamp(7 + k % 4 + i, 0, 13)]), t + i * .06, .045); }
  horn() { this.tone(293.7, 0, { v: .07, a: .05, sus: .16, d: .3, type: 'triangle', h: [[1, 1, 1], [1.5, .6, 1], [2, .2, 1]], wet: .4 }); }
  joined(n) { if (!this.ctx) return; const t = this.now, b = 3 + n % 6; this.box(hz(PENTA[b]), t, .085); this.box(hz(PENTA[b + 2]), t + .09, .08); this.box(hz(PENTA[b + 4]), t + .18, .07); }
  finale() { if (!this.ctx) return; const t = this.now; ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6', 'F#6'].forEach((n, i) => this.harp(hz(n), t + i * .07, .085, { pan: i * .16 - .56 })); for (const n of ['D4', 'F#4', 'A4', 'D5']) this.flute(hz(n), t + .5, .028, 1.5); }
  // ---- 山場の音（凧ごと） ----
  whale(k = 0) { this.tone(k ? 260 : 150, 0, { v: .09, a: .25, sus: .3, d: 1.1, glide: 1.5, h: [[1, 1, 1], [2, .3, .8], [3, .08, .6]], wet: .9 }); this.tone(k ? 330 : 196, .5, { v: .04, a: .3, sus: .2, d: 1, glide: .8, wet: .9 }); }
  baby(k = 0) { if (!this.ctx) return; const t = this.now, f = hz(PENTA[clamp(5 + k % 6, 0, 13)]); this.tone(f, t + .05, { v: .07, a: .02, d: .16, glide: 1.4, wet: .4 }); this.tone(f * 1.5, t + .2, { v: .06, a: .02, d: .22, glide: 1.25, wet: .4 }); }
  star(k = 0) { if (!this.ctx) return; const t = this.now, i = [0, 2, 4, 5, 7, 9, 10, 12][k % 8]; this.box(hz(PENTA[clamp(i, 0, 13)]) * 2, t, .075); this.box(hz(PENTA[clamp(i + 1, 0, 13)]) * 2, t + .1, .035); }
  gong() { this.tone(98, 0, { v: .13, a: .02, d: 2.4, h: [[1, 1, 1], [2.01, .4, .8], [2.76, .2, .6], [4.1, .08, .4]], wet: .8 }); }
  piyo() { if (!this.ctx) return; const t = this.now; for (const d of [0, .14]) this.tone(1900, t + d, { v: .045, a: .012, d: .09, glide: 1.35, wet: .4 }); }
  hyu() { this.tone(520, 0, { v: .022, a: .1, sus: .3, d: .25, glide: 2.1, wet: .6 }); }
  hanabi(k = 0) { if (!this.ctx) return; const t = this.now; this.tone(118, t, { v: .16, a: .008, d: .42, glide: .55, wet: .5 }); this.hiss(t + .02, { v: .03, d: .9, f: 2400, q: .5, a: .05, wet: .6 }); for (let i = 0; i < 4; i++) this.box(hz(PENTA[clamp(6 + (k * 2 + i * 2) % 8, 0, 13)]), t + .06 + i * .07, .035); }
  // 鳥の声：12種それぞれ
  voice(k, pan = 0, v = 1) {
    if (!this.ctx) return; const t = this.now, z = (f, dt, g, d, vol, type = 'sine', h = [[1, 1, 1], [2, .15, .8]]) => this.tone(f, t + dt, { v: vol * v, d, a: .014, glide: g, type, h, pan, wet: .5 });
    switch (k) {
      case 0: for (let i = 0; i < 2; i++) { z(2050, i * .13, 1.25, .055, .035); z(2300, i * .13 + .05, .8, .05, .03); } break;       // すずめ
      case 1: for (let i = 0; i < 4; i++) z(2350 - i * 130, i * .085, [1.2, .85][i % 2], .06, .03); break;                       // めじろ
      case 2: z(1650, 0, 1.12, .2, .035); z(2100, .2, .86, .16, .03); z(1800, .36, 1.2, .22, .03); break;                        // おおるり
      case 3: for (let i = 0; i < 5; i++) z(1900 + (i % 2) * 320, i * .055, 1.15, .045, .026); break;                            // つばめ
      case 4: z(420, 0, .9, .14, .09); z(470, .16, .94, .2, .09); z(420, .42, .85, .26, .08); break;                            // はと
      case 5: z(980, 0, 1.3, .16, .04, 'triangle'); z(1150, .2, .74, .26, .04, 'triangle'); break;                               // かもめ
      case 6: for (let i = 0; i < 2; i++) z(330, i * .17, .82, .1, .07, 'triangle', [[1, 1, 1], [2, .5, .8], [3, .3, .6]]); break;  // かも
      case 7: z(760, 0, 1.35, .1, .05, 'triangle'); z(900, .13, .75, .12, .05, 'triangle'); z(820, .28, 1.3, .1, .045, 'triangle'); break; // おうむ
      case 8: z(560, 0, 1.12, .3, .06, 'triangle'); z(700, .26, .92, .42, .055, 'triangle'); break;                              // つる
      case 9: z(300, 0, 1.12, .16, .07, 'triangle'); z(350, .2, .9, .2, .065, 'triangle'); break;                                // フラミンゴ
      case 10: z(392, 0, 1.04, .32, .08); z(523, .3, .96, .46, .07); break;                                                     // はくちょう
      default: z(1350, 0, .7, .55, .04); z(1200, .5, .82, .3, .025);                                                            // わし
    }
  }
  critter(k) { if (!this.ctx) return; const t = this.now, z = (f, dt, g, d, vol, ty = 'sine') => this.tone(f, t + dt, { v: vol, d, a: .018, glide: g, type: ty, h: [[1, 1, 1], [2, .25, .8]], wet: .35 }); if (k === 0) { z(720, 0, 1.45, .13, .07); z(900, .13, 1.3, .14, .07); } if (k === 1) { z(165, 0, 1.18, .3, .13, 'triangle'); z(180, .27, .86, .34, .11, 'triangle'); } if (k === 2) for (let i = 0; i < 3; i++) z(560 + i * 70, i * .1, 1.2, .1, .06); if (k === 3) { z(1250, 0, 1.25, .09, .045); z(1400, .1, .85, .1, .045); } if (k === 4) { z(620, 0, 1.5, .2, .06); z(880, .17, .72, .24, .06); } }

  // ---- 音楽 ----
  get beat() { if (this.ctx && this.ctx.state === 'running') return this.beat0 + (this.ctx.currentTime - this.t0) * BPM / 60; return this.free; }
  update(dt) {
    if (!this.ctx || this.ctx.state !== 'running') { this.free += dt * BPM / 60; if (this.ctx) { this.t0 = this.ctx.currentTime; this.beat0 = this.free; this.step = Math.ceil(this.free * 2); } return; }
    this.free = this.beat; const ahead = this.beat + .18 * BPM / 60; let guard = 0; if (this.step < this.beat * 2 - 2) this.step = Math.ceil(this.beat * 2);
    while (this.step / 2 < ahead && guard++ < 24) { this.play8(this.step, this.t0 + (this.step / 2 - this.beat0) * 60 / BPM); this.step++; }
  }
  play8(s, t) {
    const bar = Math.floor(s / 6) % 16, e = s % 6, ch = CH[bar], M = this.music, n = this.birds, al = this.alt, o = (p, x) => ({ to: M, pan: p, ...x }), mel = MEL[bar][e], har = HAR[bar][e], L = 60 / BPM, is = m => m && m !== '.';
    if (this.mode === 'ground') { // 丘：ハープと草笛だけ
      if (e === 0) this.harp(hz(ch[0]) * 2, t, .06, o(0)); if (e === 2 || e === 4) for (const k of [1, 2, 3]) this.harp(hz(ch[k]), t, .022, o(-.2)); if (is(mel) && bar % 8 < 6) this.box(hz(mel), t, .05, o(.1)); return;
    }
    if (this.mode === 'down') { if (is(mel)) this.box(hz(mel), t, .06, o(.1)); if (e === 0) { this.harp(hz(ch[0]) * 2, t, .06, o(0)); for (const k of [1, 2, 3]) this.flute(hz(ch[k]), t, .012, L * 2.3, o(k * .2 - .4)); } return; }
    const big = this.mode === 'circle';
    if (big) switch (this.show) { // 凧ごとに、のせる楽器を変える
      case 1: if (e % 2 === 0 || bar % 2) this.tone(hz(ch[1 + (e * 2 + bar) % 3]) * 2, t, { v: .03, a: .003, d: .12, glide: 1.12, to: M, pan: e * .2 - .5, wet: .4 }); break;                     // ぽこぽこ
      case 2: this.box(hz(ch[1 + (5 - e) % 3]) * 4, t, .012, o(.5 - e * .2)); break;                                                                                          // きらきら
      case 3: if (e === 0 || e === 3 || (e === 5 && bar % 2)) this.tone(82, t, { v: e ? .06 : .13, d: .3, glide: .7, to: M, wet: .25 }); if (e === 0) this.flute(hz(ch[3]) * 2, t, .012, L * 2, o(-.4)); break; // やさしい太鼓と笛
      case 4: if (e === 0 || e === 2 || e === 4) this.hiss(t, { v: e ? .012 : .024, d: e ? .06 : .1, f: 1500, q: .5, to: M, wet: .2 }); if (e === 0) this.tone(98, t, { v: .1, d: .2, glide: .6, to: M }); break; // 小太鼓
    }
    if (e === 0) this.tone(hz(ch[0]) * 2, t, { v: big ? .13 : .09, d: .6, a: .012, type: 'triangle', to: M, wet: .15 }); if ((e === 2 || e === 4) && (big || n >= 1)) for (const k of [1, 2, 3]) this.harp(hz(ch[k]), t, big ? .03 : .024, o(-.25));
    if (is(mel)) { this.box(hz(mel), t, big ? .085 : .07, o(.05)); if (big || al > .5) this.flute(hz(mel), t, big ? .034 : .018, e === 0 ? L * .9 : L * .55, o(.12)); }
    if (al > .12) this.harp(hz(ch[1 + [0, 1, 2, 2, 1, 0][e]]) * 2, t, .018 + .012 * al, o(e * .2 - .5));                                    // 高くなると分散和音
    if ((n >= 3 || big) && is(har)) this.wood(hz(har), t, .05, o(.4)); if (n >= 5 && e === 0) for (const k of [1, 2, 3]) this.flute(hz(ch[k]), t, big ? .014 : .009, L * 2.4, o(k * .3 - .6));
    if (n >= 7 && e % 2 === 1) this.hiss(t, { v: .009, d: .05, f: 5000, q: .8, to: M }); if (n >= 9 && is(har)) this.flute(hz(har) * 2, t, .010, L * .5, o(-.35)); if (n >= 11 && e === 0) this.tone(92, t, { v: .11, d: .17, glide: .58, to: M, wet: .05 });
    if (n >= 13 && (e === 2 || e === 4)) this.hiss(t, { v: .018, d: .08, f: 1900, q: .6, to: M, wet: .2 }); if (n >= 15 && is(mel)) this.wood(hz(mel) * .5, t, .036, o(.5)); if (n >= 17 && e === 0) this.tone(2350, t, { v: .006, d: .3, h: [[1, 1, 1], [1.5, .5, .8]], to: M, pan: .3, wet: .4 });
    if (n >= 19 && e % 2 === 0) this.harp(hz(ch[[1, 3, 2][e >> 1]]) * 4, t, .010, o(-.6)); if (n >= 21 && is(mel)) this.box(hz(mel) * 2, t + .012, .012, o(-.2)); if (big && e === 0 && bar % 4 === 0) for (let i = 0; i < 7; i++) this.harp(hz(ch[1 + i % 3]) * (i > 2 ? 4 : 2), t + i * .05, .02, o(i * .2 - .6));
  }
}
