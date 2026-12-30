// 音はすべてその場で合成する（音源ファイルなし）。なおした子が増えるほど、森の音楽の楽器が増える
import { clamp, lerp, rng } from './util.js';
const N = n => 440 * 2 ** ((n - 69) / 12);
export class Audio {
  constructor() { this.ctx = null; this.layers = new Set(); this.stage = 1; this.step = 0; this.next = 0; this.beat = 0; this.bpm = 96; this.duck = 1; this.full = false; this.log = []; }
  start() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const c = this.ctx = new AC(); const mk = v => { const g = c.createGain(); g.gain.value = v; return g; };
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2; this.out = mk(.85); comp.connect(this.out); this.out.connect(c.destination); this.sfx = mk(.95); this.sfx.connect(comp); this.mus = mk(.0); this.mus.connect(comp); this.mus.gain.linearRampToValueAtTime(.74, c.currentTime + 3);
    const L = c.sampleRate * 2.4 | 0, b = c.createBuffer(2, L, c.sampleRate), r = rng(4); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < L; i++) { const t = i / L; lp += ((r() * 2 - 1) - lp) * lerp(.7, .12, t); d[i] = lp * (1 - t) ** 3.2; } } const rv = c.createConvolver(); rv.buffer = b; this.rev = mk(.34); this.rev.connect(rv); rv.connect(comp);
    const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = r() * 2 - 1; this.nb = nb; this.next = c.currentTime + .1;
    // 森のそよぎ
    const s = c.createBufferSource(); s.buffer = nb; s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = .5; this.wind = mk(.018); s.connect(f); f.connect(this.wind); this.wind.connect(comp); s.start(); this.windF = f; const s2 = c.createBufferSource(); s2.buffer = nb; s2.loop = true; const f2 = c.createBiquadFilter(); f2.type = 'highpass'; f2.frequency.value = 2600; this.rainG = mk(0); s2.connect(f2); f2.connect(this.rainG); this.rainG.connect(comp); s2.start(0, .7);
  }
  get t() { return this.ctx ? this.ctx.currentTime : 0; }
  env(g, t, a, d, v) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  osc(type, f, t, a, d, v, o = {}) { const c = this.ctx; if (!c) return; const s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.tt || d)); if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib; lg.gain.value = f * (o.vd || .02); l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + a + d + .1); } this.env(g, t, a, d, v); let n = s; if (o.lp) { const q = c.createBiquadFilter(); q.type = o.ft || 'lowpass'; q.frequency.setValueAtTime(o.lp, t); if (o.lpTo) q.frequency.exponentialRampToValueAtTime(o.lpTo, t + d); q.Q.value = o.q || .7; s.connect(q); n = q; } n.connect(g); const bus = o.mus ? this.mus : this.sfx; g.connect(bus); if (o.rev !== 0) { const q = c.createGain(); q.gain.value = o.rev ?? .5; g.connect(q); q.connect(this.rev); } s.start(t); s.stop(t + a + d + .15); }
  noise(t, a, d, v, f, o = {}) { const c = this.ctx; if (!c) return; const s = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(); s.buffer = this.nb; s.loop = true; q.type = o.ft || 'bandpass'; q.frequency.setValueAtTime(f, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + a + d); q.Q.value = o.q || 1; this.env(g, t, a, d, v); s.connect(q); q.connect(g); g.connect(o.mus ? this.mus : this.sfx); if (o.rev) { const r = c.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(this.rev); } s.start(t, Math.random()); s.stop(t + a + d + .1); }
  // ---- 楽器 ----
  kal(n, t, v = .2, o = {}) { const f = N(n); this.osc('sine', f, t, .003, .9, v, o); this.osc('sine', f * 2.01, t, .002, .28, v * .32, o); this.osc('sine', f * 5.4, t, .001, .06, v * .22, o); }
  mar(n, t, v = .2, o = {}) { const f = N(n); this.osc('sine', f, t, .003, .5, v, o); this.osc('sine', f * 3.98, t, .001, .1, v * .3, o); }
  bell(n, t, v = .1, o = {}) { const f = N(n); for (const [k, a, d] of [[1, 1, 1.9], [2.76, .5, 1.1], [5.4, .25, .5]]) this.osc('sine', f * k, t, .002, d, v * a, { rev: .9, ...o }); }
  flute(n, t, d, v = .1, o = {}) { const f = N(n); this.osc('triangle', f, t, .06, d, v, { vib: 5.2, vd: .008, lp: 2200, rev: .7, ...o }); this.noise(t, .04, d * .7, v * .12, f * 2, { q: 6, ...o }); }
  bass(n, t, v = .2, o = {}) { const f = N(n); this.osc('triangle', f, t, .012, .5, v, { lp: 600, rev: .1, ...o }); this.osc('sine', f, t, .01, .6, v * .8, { rev: .1, ...o }); }
  shake(t, v = .05, o = {}) { this.noise(t, .006, .06, v, 6500, { q: .8, ft: 'highpass', ...o }); }
  drum(t, v = .3, f = 120, o = {}) { this.osc('sine', f * 1.7, t, .002, .26, v, { to: f, tt: .07, rev: .3, ...o }); this.noise(t, .001, .04, v * .35, 900, { ...o }); }
  // ---- 森の音楽：なかまごとに一つの声部 ----
  tick() {
    if (!this.ctx) return; const c = this.ctx, spb = 60 / this.bpm / 2; this.beat = Math.max(0, (this.step - (this.next - c.currentTime) / spb) / 2); while (this.next < c.currentTime + .14) { this.play(this.step, this.next); this.step++; this.next += spb * (this.stage === 2 ? (this.step % 2 ? 1.12 : .88) : 1); } this.wind.gain.setTargetAtTime(.012 + (this.windV || 0) * .07, c.currentTime, .3); this.windF.frequency.setTargetAtTime(500 + (this.windV || 0) * 500, c.currentTime, .4); this.rainG.gain.setTargetAtTime((this.rainV || 0) * .05, c.currentTime, .4);
  }
  play(s, t) {
    const L = this.layers, m = { mus: true }, bar = Math.floor(s / 8) % 8, e = s % 8, st = this.stage; const K = { 1: 60, 2: 57, 3: 55, 4: 62 }[st]; this.bpm = { 1: 100, 2: 92, 3: 76, 4: 112 }[st];
    const CH = st === 3 ? [[0, 4, 7], [9, 0, 4], [5, 9, 0], [7, 11, 2], [0, 4, 7], [4, 7, 11], [5, 9, 0], [0, 4, 7]] : [[0, 4, 7], [0, 4, 7], [5, 9, 0], [7, 11, 2], [9, 0, 4], [5, 9, 0], [7, 11, 2], [0, 4, 7]]; const ch = CH[bar]; const P = [0, 2, 4, 7, 9];
    const tn = (i, o = 0) => K + 12 * o + ch[((i % 3) + 3) % 3] + (i >= 3 ? 12 : 0);
    // いつも鳴る芯
    if ([0, 3, 5].includes(e)) this.kal(tn([0, 1, 2][[0, 3, 5].indexOf(e)], 1), t, .10, m); if (e === 0 && bar % 2 === 0) for (const k of ch) this.osc('sine', N(K + k), t, .5, 3.4, .022, { ...m, rev: .8 });
    const MEL = [[4, , , 2, 4, , 7, ,], [9, , 7, , 4, , , ,], [0, , , 2, 4, , 2, ,], [2, , , , , , , ,], [4, , 4, 2, 4, , 7, ,], [9, , 12, , 9, , 7, ,], [7, , 4, , 2, , 4, ,], [0, , , , , , , ,]][bar][e];
    if (L.has('usagi') && MEL !== undefined) this.kal(K + 12 + MEL, t, .15, m);
    if (L.has('kuma') && (e === 0 || e === 4)) this.bass(K - 24 + ch[e ? 2 : 0], t, .20, m);
    if (L.has('risu') && [2, 6, 7].includes(e)) this.osc('square', 1500 + (e === 7 ? 400 : 0), t, .001, .035, .035, { ...m, lp: 2600 });
    if (L.has('shika') && e % 2 === 0) this.kal(tn(e / 2, 2), t, .055, { ...m, rev: .9 });
    if (L.has('hitsuji') && e === 0) this.osc('triangle', N(K - 12 + ch[1]), t, .25, 1.6, .06, { ...m, lp: 700 });
    if (L.has('ahiru') && (e === 2 || e === 6)) this.osc('sawtooth', N(K + ch[1]), t, .01, .1, .035, { ...m, lp: 1300, q: 5, ft: 'bandpass' });
    if (L.has('hari')) this.shake(t, e % 4 === 2 ? .05 : .02, m);
    if (L.has('kaeru') && (e === 3 || e === 6)) { this.noise(t, .002, .03, .06, 1500, { ...m, q: 9 }); this.noise(t + .05, .002, .03, .05, 1900, { ...m, q: 9 }); }
    if (L.has('kitsune') && MEL !== undefined && bar >= 4) this.flute(K + 12 + MEL, t, .5, .07, m);
    if (L.has('fukurou') && e === 0 && bar % 2 === 1) this.flute(K + ch[2], t, 1.1, .08, m);
    if (L.has('usako') && MEL !== undefined && bar % 2) this.bell(K + 24 + MEL, t, .03, m);
    if (L.has('risuko') && e % 4 === 1) this.mar(tn(2, 2), t, .06, m);
    if (L.has('tanuki') && (e === 0 || e === 3 || e === 4)) this.drum(t, e === 0 ? .20 : .12, e === 3 ? 150 : 110, m);
    if (L.has('hotaru') && e === 5) this.bell(K + 31 + P[bar % 5], t, .022, m); if (L.has('hoshi') && (e === 0 || e === 7)) this.bell(K + 24 + ch[e ? 1 : 2], t, .035, m); if (L.has('koguma') && e === 4) this.mar(K - 12 + ch[1], t, .13, m);
    if (this.full) { if (e === 0) this.drum(t, .22, 100, m); if (e % 2) this.shake(t, .04, m); if (MEL !== undefined) { this.bell(K + 24 + MEL, t, .04, m); this.flute(K + 12 + MEL, t, .4, .06, m); } }
  }
  // ---- 効果音 ----
  heart(v = .5, slow) { const t = this.t; const u = t + (slow ? .27 : .19); this.osc('sine', 112, t, .008, .14, v * .62, { to: 62, rev: .15 }); this.osc('triangle', 210, t, .006, .09, v * .26, { to: 120, lp: 600 }); this.osc('sine', 92, u, .008, .18, v * .48, { to: 54, rev: .15 }); this.osc('triangle', 172, u, .006, .11, v * .20, { to: 100, lp: 500 }); }
  pop(p = 1) { const t = this.t; this.osc('sine', 300 * p, t, .002, .11, .34, { to: 900 * p, tt: .07 }); this.noise(t, .001, .03, .12, 2400); }
  pluck(k) { const t = this.t; this.osc('triangle', 170 + 260 * k, t, .003, .08, .14, { rev: .1 }); }
  grab() { const t = this.t; this.osc('sine', 520, t, .003, .08, .12, { to: 700 }); } drop() { const t = this.t; this.osc('sine', 420, t, .003, .1, .12, { to: 260 }); this.noise(t, .001, .04, .05, 700); }
  munch() { const t = this.t; for (let i = 0; i < 2; i++) this.noise(t + i * .06, .004, .05, .22, 1300 + Math.random() * 900, { q: 1.4 }); this.osc('sine', 190, t, .005, .07, .1, { to: 120 }); }
  gulp() { const t = this.t; this.osc('sine', 240, t, .01, .13, .26, { to: 480, tt: .09 }); this.osc('sine', 150, t + .02, .01, .1, .14); }
  gurgle() { const t = this.t; for (let i = 0; i < 7; i++) this.osc('sawtooth', 62 + Math.random() * 60, t + i * .09, .02, .1, .17, { to: 55 + Math.random() * 80, lp: 240 + Math.random() * 260, q: 7, rev: .15 }); }
  hic() { const t = this.t; this.osc('triangle', 380, t, .004, .08, .26, { to: 1000, tt: .06, lp: 2600 }); this.noise(t, .003, .03, .08, 1800); }
  sneeze() { const t = this.t; this.noise(t, .01, .28, .4, 2600, { to: 700, q: .7, rev: .3 }); this.osc('sawtooth', 620, t, .006, .16, .12, { to: 260, lp: 1800 }); } honk() { const t = this.t; for (const [d, f] of [[0, 233], [.16, 174]]) this.osc('sawtooth', f, t + d, .02, .17, .2, { vib: 24, vd: .06, lp: 1100, q: 3, ft: 'bandpass' }); }
  tick2(p = 1) { const t = this.t; this.osc('sine', 900 * p, t, .001, .04, .05); }
  rub() { const t = this.t; this.noise(t, .05, .13, .085, 900 + Math.random() * 500, { q: .8 }); } grind() { const t = this.t; this.noise(t, .02, .1, .16, 500 + Math.random() * 500, { q: 1.5 }); this.osc('triangle', 260 + Math.random() * 60, t, .004, .05, .05); }
  water() { const t = this.t; this.osc('sine', 700 + Math.random() * 900, t, .004, .07, .12, { to: 1500 + Math.random() * 900 }); } rustle() { const t = this.t; this.noise(t, .02, .16, .11, 3800, { q: .7 }); } whoosh(v = .2) { const t = this.t; this.noise(t, .12, .35, v, 400, { to: 1500, q: 1 }); }
  hop() { const t = this.t; this.osc('sine', 210, t, .004, .12, .14, { to: 420, tt: .1 }); } land() { const t = this.t; this.osc('sine', 130, t, .003, .1, .22, { to: 70 }); this.noise(t, .002, .05, .05, 600); }
  spark(i = 0) { this.bell(84 + [0, 2, 4, 7, 9, 12, 14, 16][i % 8], this.t, .10); } note(i, v = .26) { this.kal(72 + i, this.t, v, { rev: .7 }); }
  tada() { const t = this.t; [0, 4, 7, 12, 16].forEach((n, i) => { this.kal(72 + n, t + i * .075, .2, { rev: .8 }); }); this.bell(96, t + .4, .07); }
  stageUp() { const t = this.t; [0, 7, 12, 16, 19, 24].forEach((n, i) => this.bell(60 + n, t + i * .16, .09)); }
  hang() { const t = this.t; this.bell(88, t, .12); this.bell(95, t + .09, .09); }
  // 動物の声：母音のように響きを変えながら滑る
  voice(kind, mood = 'hi') {
    const c = this.ctx; if (!c) return; const t = this.t; const B = { usagi: 620, usako: 780, risu: 760, risuko: 900, kuma: 190, koguma: 320, shika: 470, hari: 660, hitsuji: 330, ahiru: 420, kitsune: 520, fukurou: 300, kaeru: 230, tanuki: 280, hoshi: 980, tsuki: 260, nushi: 120, ki: 85, hotaru: 1100 }[kind] || 500; const S = { hi: [[1, 1.3, .12], [1.25, 1.5, .16]], sad: [[1.05, .72, .42]], joy: [[1, 1.5, .1], [1.3, 1.7, .1], [1.5, 1.95, .22]], giggle: [[1.4, 1.5, .06], [1.5, 1.6, .06], [1.4, 1.55, .06], [1.55, 1.7, .08]], ask: [[.95, 1.35, .24]], yawn: [[.9, 1.15, .3], [1.1, .6, .5]], hum: [[1, 1.05, .3], [1.12, 1, .3]] }[mood]; let d = 0;
    for (const [a, b, l] of S) { const type = kind === 'ahiru' || kind === 'kaeru' || kind === 'hitsuji' ? 'sawtooth' : kind === 'fukurou' ? 'sine' : 'triangle'; for (const [ff, q, v] of [[B * 2.2 + 300, 3, .52], [B * 1.1 + 1300, 5, .24]]) this.osc(type, B * a, t + d, .025, l, v, { to: B * b, tt: l, lp: ff, q, ft: 'bandpass', vib: kind === 'hitsuji' ? 13 : 7, vd: kind === 'hitsuji' ? .06 : .015, rev: .35 }); this.osc('sine', B * a, t + d, .02, l, .17, { to: B * b, tt: l, rev: .3 }); d += l + .035; }
  }
}
