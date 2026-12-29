"use strict";
/* ============================================================ 音：すべて WebAudio で合成。オルゴールと、やわらかい水の音 */
const SND = { ctx: null, on: false, next: 0, beat: 0, layers: 0, mood: 'calm', log: [] };
const PENTA = [0, 2, 4, 7, 9]; const note = (i, base = 60) => 440 * Math.pow(2, (base + Math.floor(i / 5) * 12 + PENTA[((i % 5) + 5) % 5] - 69) / 12);
function sndInit(ctx, dest) {
  const s = SND; s.ctx = ctx; const M = s.master = ctx.createGain(); M.gain.value = .60; const cp = ctx.createDynamicsCompressor(); cp.threshold.value = -20; cp.knee.value = 18; cp.ratio.value = 5; cp.attack.value = .006; cp.release.value = .25;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4800; lp.Q.value = .3; M.connect(lp); lp.connect(cp); cp.connect(dest);
  s.fxb = ctx.createGain(); s.fxb.gain.value = .85; s.fxb.connect(M); s.mus = ctx.createGain(); s.mus.gain.value = .52; s.mus.connect(M);
  const len = Math.floor(ctx.sampleRate * 3.2), ir = ctx.createBuffer(2, len, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < len; i++) { const u = i / len; y += ((Math.random() * 2 - 1) - y) * lerp(.42, .05, u); d[i] = y * Math.pow(1 - u, 2.4) * Math.min(1, i / 400); } }
  const cv = ctx.createConvolver(); cv.buffer = ir; s.rev = ctx.createGain(); s.rev.gain.value = .62; s.rev.connect(cv); cv.connect(M);
  const nb = s.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const n = ctx.createBufferSource(); n.buffer = nb; n.loop = true; const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 230; b.Q.value = .6; const a = ctx.createGain(); a.gain.value = .026; n.connect(b); b.connect(a); a.connect(M); n.start(); s.next = ctx.currentTime + .4;
}
function sndUnlock() { if (!SND.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { const c = new A(); sndInit(c, c.destination); } catch (e) { return; } } if (SND.ctx.state !== 'running') SND.ctx.resume && SND.ctx.resume().catch(() => {}); SND.on = true; }
function tone(f, t, dur, g, { type = 'sine', a = .006, f2 = 0, ft = .1, bus = null, rev = .3 } = {}) {
  const c = SND.ctx; if (!c) return; const o = c.createOscillator(), e = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + ft); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(.0004, t + a + dur); o.connect(e); e.connect(bus || SND.fxb); if (rev) { const r = c.createGain(); r.gain.value = rev; e.connect(r); r.connect(SND.rev); } o.start(t); o.stop(t + a + dur + .05);
}
function hiss(t, dur, g, f0, f1, q = .8, a = .02) { const c = SND.ctx; if (!c) return; const n = c.createBufferSource(); n.buffer = SND.noise; const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur); const e = c.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(.0004, t + dur); n.connect(b); b.connect(e); e.connect(SND.fxb); n.start(t, Math.random()); n.stop(t + dur + .05); }
const mar = (f, t, g, bus, d = .5) => { tone(f, t, d, g, { a: .004, bus, rev: .35 }); tone(f * 3.98, t, d * .22, g * .16, { a: .003, bus, rev: .1 }); };
const box = (f, t, g, bus, d = 1.3) => { tone(f, t, d, g, { a: .004, bus, rev: .6 }); tone(f * 2.003, t, d * .5, g * .28, { a: .004, bus, rev: .4 }); tone(f * 4.02, t, d * .16, g * .07, { a: .003, bus, rev: .2 }); };
const pad = (f, t, dur, g, bus) => { tone(f, t, dur, g, { type: 'triangle', a: dur * .35, bus, rev: .5 }); tone(f * 1.004, t, dur, g * .7, { a: dur * .4, bus, rev: .5 }); };
const SFX = {
  glass() { const t = this.t; tone(330, t, .10, .10, { f2: 250, ft: .08, a: .003, rev: .5 }); tone(1180, t, .14, .020, { a: .003, rev: .6 }); },
  wake(tank = 0, n = 0) { const t = this.t, f = note(n % 8 + (tank % 3), tank === 4 || tank === 2 ? 69 : 62); box(f, t, .17, null, 1.5); if (tank % 2) mar(f / 2, t, .09); else tone(f * 1.5, t + .09, .5, .035, { a: .01, rev: .7 }); tone(rnd(420, 560), t + .03, .08, .035, { f2: rnd(800, 1000), ft: .07 }); },
  stone(n = 0) { box(note(n % 10, 74), this.t, .055, null, .8); },
  prime() { const t = this.t; tone(note(2, 74), t, .35, .022, { a: .05, rev: .8 }); tone(note(4, 74), t + .1, .35, .018, { a: .05, rev: .8 }); },
  flow() { hiss(this.t, .9, .035, 300, 800, 1.1, .35); },
  full(i = 0) { const t = this.t, b = [50, 55, 57, 62, 57, 55, 50][i % 7] + 12; [0, 4, 7, 12, 16].forEach((n, j) => { const f = 440 * Math.pow(2, (b + n - 69) / 12); box(f, t + j * .11, .12); }); const r = 440 * Math.pow(2, (b - 12 - 69) / 12); pad(r, t, 3.2, .10); pad(r * 1.5, t + .1, 3.2, .06); },
  boing(i = 0) { const t = this.t; tone(note(i, 50), t, .22, .11, { f2: note(i, 50) * 1.5, ft: .10 }); mar(note(i + 3, 62), t + .05, .08); },
  color(i = 0) { const t = this.t; box(note(i, 62), t, .13); box(note(i + 2, 62), t + .10, .10); },
  penguin() { const t = this.t; tone(540, t, .09, .075, { type: 'triangle', f2: 760, ft: .07 }); tone(660, t + .13, .12, .075, { type: 'triangle', f2: 900, ft: .09 }); },
  born() { const t = this.t; [0, 2, 4, 7, 9].forEach((n, j) => box(note(n, 74), t + j * .10, .085)); tone(420, t + .55, .16, .06, { type: 'triangle', f2: 640, ft: .12, rev: .7 }); tone(560, t + .78, .20, .06, { type: 'triangle', f2: 840, ft: .15, rev: .7 }); pad(196, t, 2.4, .06); },
  baby(k = 0) { const t = this.t, f = note(k % 5, 69); tone(f * .75, t, .14, .07, { type: 'triangle', f2: f, ft: .10, rev: .7 }); box(note(k % 5 + 2, 74), t + .12, .06); },
  moon() { const t = this.t; box(note(4, 74), t, .075, null, 1.4); box(note(2, 74), t + .16, .060, null, 1.6); },
  sleepy(i = 0) { const t = this.t; box(note(9 - i, 62), t, .10, null, 1.9); box(note(7 - i, 62), t + .20, .07, null, 2.1); },
  lullaby() { const t = this.t; pad(147, t, 6.4, .075); pad(220, t + .3, 6.0, .045); tone(300, t + .1, .9, .045, { a: .25, f2: 210, ft: .8, rev: .8 }); },
  step() { tone(190, this.t, .06, .035, { f2: 140, ft: .05, rev: .2 }); },
  floor(i = 0) { tone(note(i % 5, 50), this.t, .7, .09, { a: .01, rev: .7 }); },
  gather() { const t = this.t; for (let i = 0; i < 22; i++) box(note(i, 57), t + i * .13, .05 + i * .0012, null, 1.2); pad(110, t, 4, .10); pad(165, t + .4, 4, .08); },
  manta() { const t = this.t; tone(98, t, 3.2, .17, { a: .7, f2: 147, ft: 2.2, rev: .9 }); tone(196, t + .3, 2.8, .07, { a: .7, f2: 294, ft: 2.0, rev: .9 }); tone(147, t + 2.6, 3.0, .13, { a: .6, f2: 110, ft: 2.2, rev: .9 }); },
  mantaTap() { const t = this.t; tone(147, t, 1.1, .12, { a: .08, f2: 196, ft: .7, rev: .9 }); [0, 2, 4].forEach((n, j) => box(note(n + 5, 62), t + .1 + j * .09, .09)); },
  drop() { box(note(Math.floor(rnd(0, 10)), 74), this.t, .034, null, .9); },
  shine() { const t = this.t; [0, 2, 4, 5, 7, 9].forEach((n, j) => box(note(n, 69), t + j * .08, .07)); },
};
function sfx(n, ...a) { SND.log.push(n); if (SND.log.length > 60) SND.log.shift(); if (!SND.on || !SND.ctx || SND.ctx.state !== 'running') return; SFX.t = SND.ctx.currentTime + .005; SFX[n](...a); }
/* 夜の子守うた。水槽がひとつ光るたびに、楽器がひとつふえる */
const PROG = [[50, 57, 66], [47, 54, 62], [43, 50, 59], [45, 52, 61]], PROG2 = [[43, 50, 62], [45, 52, 64], [42, 54, 61], [47, 54, 62]];
const MOT = [[4, -1, -1, 3, 2, -1], [2, -1, 3, 4, -1, -1], [5, -1, 4, 2, -1, -1], [0, -1, 2, 3, -1, 2], [4, 5, -1, 7, -1, 5], [3, -1, 2, 0, -1, -1]];
let motif = MOT[0], motif2 = MOT[3];
function sndTick() {
  const s = SND, c = s.ctx; if (!s.on || !c || c.state !== 'running') return; if (s.next < c.currentTime - .5) s.next = c.currentTime + .1; const L = s.layers, big = s.mood === 'manta', sp = big ? .27 : s.mood === 'sleep' ? .42 : .33;
  while (s.next < c.currentTime + .35) { const b = s.beat % 6, bar = Math.floor(s.beat / 6), ch = (big ? PROG2 : PROG)[bar % 4], t = s.next, hz = n => 440 * Math.pow(2, (n - 69) / 12), D = n => note(n, 74);
    if (b === 0) { if (bar % 2 === 0) { motif = pick(MOT); motif2 = pick(MOT); } ch.forEach((n, i) => pad(hz(n), t, sp * 6.4, [.060, .040, .028][i] * (big ? 1.25 : 1), s.mus)); if (L > 5 || big) pad(hz(ch[2] + 12), t, sp * 6.4, .018, s.mus); }
    if (L > 0 && (b === 0 || b === 3)) mar(hz(ch[0] - (b ? 0 : 12) + 12), t, .060, s.mus, .7);
    if (L > 1) mar(hz(ch[[0, 1, 2, 1, 2, 1][b]] + 12), t, .036, s.mus, .4);
    const n = motif[b]; if (n >= 0 && (L > 0 || b === 0 || Math.random() < .55)) box(D(n) / (L > 3 ? 1 : 1), t, .058, s.mus);
    if (L > 2 && bar % 2 && motif2[b] >= 0) box(D(motif2[b]) / 2, t + sp * .5, .038, s.mus);
    if (L > 4 && b === 4) tone(hz(ch[1] + 24), t, 1.4, .016, { a: .2, bus: s.mus, rev: .8 });
    if ((L > 6 || big) && b % 2 === 1) box(D(motif2[(b + 1) % 6] >= 0 ? motif2[(b + 1) % 6] + 2 : 4), t, .022, s.mus);
    s.beat++; s.next += sp; }
}
