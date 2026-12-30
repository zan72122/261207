// audio.js — 音はすべてその場で合成する。オルゴールの三拍子が、装置がひとつ目覚めるたびに一段ずつ厚くなる
const N = m => 440 * 2 ** ((m - 69) / 12);
// 八小節の和音（ト長調）：G Em C D | G B7 C D7→G
export const CH = [[43, 59, 62, 67], [40, 59, 64, 67], [48, 60, 64, 67], [50, 57, 62, 66], [43, 59, 62, 67], [47, 57, 63, 66], [48, 60, 64, 67], [50, 60, 62, 66]];
export const MEL = [[74, 0, 2], [79, 2, 1], [78, 3, 1], [76, 4, 1], [71, 5, 1], [72, 6, 2], [76, 8, 1], [74, 9, 1.5], [72, 10.5, .5], [69, 11, 1], [71, 12, 2], [74, 14, 1], [75, 15, 1], [78, 16, 1], [75, 17, 1], [76, 18, 1], [79, 19, 1], [84, 20, 1], [81, 21, 1], [78, 22, 1], [72, 23, 1]];
const SCALE = [67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 91];
export class Sound {
  constructor() { this.level = 0; this.on = false; this.want = 0; this.next = 0; this.beat = 0; this.gear = 0; this.ev = []; this.solo = null; }
  start() {
    if (this.c) { this.c.resume?.(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.c = new C(); this.on = true; const cp = c.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5; cp.connect(c.destination); this.out = c.createGain(); this.out.gain.value = 1.5; this.out.connect(cp);
    const L = c.sampleRate * 2.6 | 0, ir = c.createBuffer(2, L, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let lp = 0; for (let i = 0; i < L; i++) { const t = i / L; lp += ((Math.random() * 2 - 1) - lp) * (.55 - .4 * t); d[i] = lp * Math.pow(1 - t, 3.2) * .55; } } this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .55; this.rev.connect(rg); rg.connect(cp);
    this.mus = c.createGain(); this.mus.gain.value = .0; this.mus.connect(this.out); this.mus.connect(this.rev); this.lay = Array.from({ length: 7 }, () => { const g = c.createGain(); g.gain.value = 0; g.connect(this.mus); return g; });
    const nb = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const loop = (type, f, q, to) => { const s = c.createBufferSource(); s.buffer = nb; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b); b.connect(g); g.connect(to); s.start(); return { g, b }; }; this.water = loop('bandpass', 1400, .5, this.out); this.wind = loop('lowpass', 420, .3, this.out); this.wind.g.gain.value = .02; this.gearN = loop('lowpass', 130, .9, this.out);
    this.next = c.currentTime + .1; if (c.state === 'suspended') c.resume();
  }
  set(k, v, t = .8) { if (!this.c) return; this[k].g.gain.setTargetAtTime(v, this.c.currentTime, t); }
  music(level, vol = .55) { this.level = level; if (!this.c) return; const t = this.c.currentTime; this.mus.gain.setTargetAtTime(level > 0 ? vol * 1.35 : 0, t, 1); this.lay.forEach((g, i) => g.gain.setTargetAtTime(i < level ? 1 : 0, t, .9)); }
  env(g, t, a, d, v) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  tone(f, t, v, d, to, type = 'sine', a = .004, det = 0) { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; this.env(g, t, a, d, v); o.connect(g); g.connect(to); o.start(t); o.stop(t + a + d + .05); }
  box(m, t, v, to) { const f = N(m); this.tone(f, t, v, 1.5, to); this.tone(f * 3.01, t, v * .28, .5, to); this.tone(f * 6.2, t, v * .10, .16, to); }
  bell(m, v = .3, t = null, long = 1) { if (!this.c) return; t ??= this.c.currentTime; const f = N(m); for (const [r, a, d] of [[.5, .5, 4.2], [1, 1, 3.2], [1.19, .42, 2.4], [1.56, .3, 1.8], [2, .5, 1.6], [2.74, .22, 1], [4.07, .10, .5]]) { this.tone(f * r, t, v * a * .5, d * long, this.out, 'sine', .003); this.tone(f * r * 1.002, t, v * a * .3, d * long, this.rev, 'sine', .003); } }
  hit(f, q, d, v, t = null, type = 'bandpass', to = null) { if (!this.c) return; t ??= this.c.currentTime; const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.playbackRate.value = .8 + Math.random() * .4; b.type = type; b.frequency.value = f; b.Q.value = q; this.env(g, t, .002, d, v); s.connect(b); b.connect(g); g.connect(to || this.out); if (!to) { const r = c.createGain(); r.gain.value = .25; g.connect(r); r.connect(this.rev); } s.start(t, Math.random()); s.stop(t + d + .1); }
  // ---- 触れた時の音。note は場所で決まる 0..10
  play(kind, note = 0, v = 1, delay = 0) {
    if (!this.c) return; const t = this.c.currentTime + delay, m = SCALE[Math.max(0, Math.min(10, Math.round(note)))], o = this.out, r = this.rev;
    switch (kind) {
      case 'gear': this.hit(1900 + note * 120, 7, .05, .5 * v, t); this.hit(620, 5, .09, .5 * v, t + .012); this.box(m, t, .13 * v, r); break;
      case 'tick': this.hit(2600, 9, .03, .28 * v, t); break;
      case 'bell': this.bell(m - 7, .16 * v, t); break;
      case 'tower': this.bell(m - 24, .24 * v, t, 1.4); break;
      case 'chime': this.box(m, t, .20 * v, o); this.box(m + 7, t + .07, .12 * v, r); break;
      case 'splash': for (let i = 0; i < 5; i++) { const f = 500 + Math.random() * 1300, a = t + i * .05 + Math.random() * .03, c = this.c, x = c.createOscillator(), g = c.createGain(); x.frequency.setValueAtTime(f, a); x.frequency.exponentialRampToValueAtTime(f * 1.9, a + .07); this.env(g, a, .004, .09, .10 * v); x.connect(g); g.connect(o); g.connect(r); x.start(a); x.stop(a + .15); } this.hit(2400, .7, .35, .16 * v, t, 'highpass'); break;
      case 'leaf': for (let i = 0; i < 4; i++) this.hit(3200 + Math.random() * 2500, .8, .10, .15 * v, t + i * .055, 'highpass'); this.box(m, t, .07 * v, r); break;
      case 'bloom': for (let i = 0; i < 4; i++) this.box(m + [0, 4, 7, 12][i], t + i * .06, .11 * v, i & 1 ? r : o); break;
      case 'wood': this.hit(420 + note * 40, 9, .09, .8 * v, t); this.tone(N(m - 24), t, .16 * v, .16, o, 'triangle'); break;
      case 'stone': this.tone(N(m), t, .15 * v, .42, o, 'triangle', .002); this.tone(N(m) * 4, t, .05 * v, .10, o); this.hit(1500, 4, .03, .22 * v, t); break;
      case 'shaft': this.tone(N(m - 12), t, .10 * v, .8, r, 'triangle'); for (let i = 0; i < 3; i++) this.hit(2200, 12, .03, .25 * v, t + i * .07); break;
      case 'pop': { const c = this.c, x = c.createOscillator(), g = c.createGain(); x.frequency.setValueAtTime(300, t); x.frequency.exponentialRampToValueAtTime(900, t + .07); this.env(g, t, .003, .10, .20 * v); x.connect(g); g.connect(o); x.start(t); x.stop(t + .2); break; }
      case 'ratchet': this.hit(2300 + Math.random() * 300, 10, .035, .6 * v, t); this.hit(900, 6, .05, .4 * v, t + .008); break;
      case 'step': this.hit(260, 1.2, .06, .20 * v, t, 'lowpass'); this.hit(2100, 3, .025, .05 * v, t); break;
      case 'grass': this.hit(3400, .7, .07, .06 * v, t, 'highpass'); break;
      case 'wake': for (let i = 0; i < 7; i++) this.box(SCALE[i] + 5, t + i * .055, .14 * v, i & 1 ? r : o); this.tone(N(43), t, .30 * v, 1.2, o, 'triangle', .02); this.hit(180, .8, .7, .35 * v, t, 'lowpass'); break;
      case 'clunk': this.hit(180, 2, .22, 1.2 * v, t, 'lowpass'); this.hit(900, 5, .10, .5 * v, t + .02); this.tone(N(43), t, .22 * v, .5, r, 'triangle'); break;
      case 'bird': for (let i = 0; i < 3; i++) { const c = this.c, x = c.createOscillator(), g = c.createGain(), a = t + i * .13; x.frequency.setValueAtTime(2300 + Math.random() * 500, a); x.frequency.exponentialRampToValueAtTime(3300 + Math.random() * 500, a + .05); x.frequency.exponentialRampToValueAtTime(2500, a + .10); this.env(g, a, .01, .09, .05 * v); x.connect(g); g.connect(o); g.connect(r); x.start(a); x.stop(a + .16); } break;
    }
  }
  // 組み鐘へ：今の拍（鳴っていなければ null）と、鳴らす音の一覧 ev
  beatNow() { if (!this.c) return null; const n = this.c.currentTime, bt = 60 / 132; if (this.solo) { const b = (n - this.solo.t) / bt; if (b < this.solo.n) return b; this.solo = null; } return this.level > 0 ? this.beat - (this.next - n) / bt : null; }
  phrase() { if (!this.c || this.level > 1 || this.solo) return !!this.solo; const bt = 60 / 132, t = this.c.currentTime + .12; this.solo = { t, n: 12.5 }; for (const [m, s] of MEL) if (s < 13) { this.box(m, t + s * bt, .16, this.out); this.bell(m + 12, .07, t + s * bt, .7); this.ev.push({ t: t + s * bt, m, k: 1 }); } this.ev.sort((a, b) => a.t - b.t); return true; }
  // 三拍子を少し先まで予約する（毎コマ呼ぶ）
  tick(gearSpeed = 0) {
    if (!this.c) return; const c = this.c, bt = 60 / 132; if (this.next < c.currentTime - .5) this.next = c.currentTime + .05; this.gearN.g.gain.setTargetAtTime(Math.min(.10, gearSpeed * .035), c.currentTime, .4); while (this.next < c.currentTime + .18) { const b = this.beat, bar = Math.floor(b / 3) % 8, q = b % 3, t = this.next, L = this.lay, ch = CH[bar];
      if (this.level > 0) {
        if (q === 0) { this.tone(N(ch[0]), t, .22, .9, L[0], 'triangle', .006); this.hit(2500, 9, .03, .16, t, 'bandpass', L[0]); } else { this.hit(3300, 9, .025, .09, t, 'bandpass', L[0]); this.tone(N(ch[2] - 12), t, .06, .35, L[0], 'triangle'); }
        for (let k = 0; k < 2; k++) { const m = ch[1 + (q * 2 + k) % 3]; this.box(m + (k ? 12 : 0), t + k * bt / 2, .055, L[1]); if (this.level > 1) this.ev.push({ t: t + k * bt / 2, m, k: .30 }); }
        for (const [m, s, d] of MEL) if (s >= b % 24 && s < b % 24 + 1) { const a = t + (s - b % 24) * bt; this.box(m, a, .15, L[2]); if (this.level > 2) { this.ev.push({ t: a, m, k: 1 }); this.tone(N(m + 12) * 1.19, a, .018, .5, L[2]); } this.tone(N(m - 12), a, .05, d * bt * .95, L[3], 'triangle', .05); this.tone(N(m + 12), a + bt * .5, .025, .7, L[5]); }
        if (q === 0) for (let k = 1; k < 4; k++) { this.tone(N(ch[k]), t, .035, bt * 3.1, L[4], 'sawtooth' === 0 ? 'sine' : 'triangle', .22, k * 3); } if (this.level > 5) for (let k = 0; k < 4; k++) this.tone(N(ch[1 + k % 3] + 24), t + k * bt / 4, .018, .3, L[5]);
        if (q === 0 && bar % 4 === 0) this.bell(ch[0] + 24, .05, t);
      } if (this.ev.length > 64) this.ev.splice(0, this.ev.length - 64); this.ev.sort((a, b) => a.t - b.t); this.beat++; this.next += bt; }
  }
}
