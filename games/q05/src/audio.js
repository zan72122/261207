// 音はすべてその場で合成。波の音は計算中の水の速さに合わせて強弱がつく
const N = [0, 2, 4, 7, 9]; const hz = d => 261.63 * 2 ** ((N[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5)) / 12);
export class Audio {
  constructor() { this.on = false; this.step = 0; this.mode = 0; }
  start(ctx) {
    if (this.c) { if (this.c.state !== 'running') this.c.resume?.(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!ctx && !AC) return;
    const c = this.c = ctx || new AC(); this.on = true; const m = this.m = c.createGain(); m.gain.value = 1.35; const cp = c.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 4; m.connect(cp).connect(c.destination);
    const L = c.sampleRate * 2, b = this.nb = c.createBuffer(1, L, c.sampleRate), d = b.getChannelData(0); let s = 9, br = 0; for (let i = 0; i < L; i++) { s = (s * 16807) % 2147483647; const w = s / 1073741823.5 - 1; br = br * .97 + w * .03; d[i] = w * .5 + br * 2.2; }
    const ir = c.createBuffer(2, c.sampleRate * 1.7, c.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) { s = (s * 16807) % 2147483647; q[i] = (s / 1073741823.5 - 1) * (1 - i / q.length) ** 2.8 * .5; } } const rv = c.createConvolver(); rv.buffer = ir; const rg = c.createGain(); rg.gain.value = .32; this.rv = rv; rv.connect(rg).connect(m);
    const src = () => { const n = c.createBufferSource(); n.buffer = b; n.loop = true; n.start(0, rn(1.5)); return n; }; let q = 3; const rn = a => ((q = (q * 16807) % 2147483647) / 2147483647) * a;
    const f1 = this.f1 = c.createBiquadFilter(); f1.type = 'lowpass'; f1.frequency.value = 500; const g1 = this.g1 = c.createGain(); g1.gain.value = .07; src().connect(f1).connect(g1).connect(m);
    const f2 = this.f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 2600; f2.Q.value = .5; const g2 = this.g2 = c.createGain(); g2.gain.value = 0; src().connect(f2).connect(g2).connect(m);
    this.next = c.currentTime + .4;
  }
  /** 毎フレーム：寄せ波の勢い wash、指の速さ sw */
  tick(wash, sw) { if (!this.on) return; const t = this.c.currentTime; this.g1.gain.setTargetAtTime(.05 + Math.min(.20, wash * .22), t, .18); this.f1.frequency.setTargetAtTime(380 + wash * 1500, t, .2); this.g2.gain.setTargetAtTime(Math.min(.16, wash * .035 + sw * .10), t, .07); this.f2.frequency.setTargetAtTime(1500 + sw * 1800, t, .08); while (this.next < t + .25) { this.bar(this.next); this.next += .30; } }
  tone(f, t, len, v, type = 'sine', wet = .5, to) { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len * .8); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(g); g.connect(this.m); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(this.rv); } o.start(t); o.stop(t + len + .02); }
  mar(d, t, v = .1) { const f = hz(d); this.tone(f, t, .75, v, 'sine', .5); this.tone(f * 3.98, t, .13, v * .28, 'sine', .3); this.tone(f * 2, t, .34, v * .20, 'triangle', .3); }
  bar(t) { // ゆったりした5音音階のくり返し。段が進むと声部が増える
    const i = this.step++, A = [[0, 2, 4, 7, 4, 2, 5, 2], [-1, 2, 3, 6, 3, 2, 4, 1], [-2, 1, 3, 5, 6, 3, 1, 3], [0, 2, 4, 5, 7, 5, 4, 2]][(i >> 4) % 4], k = i % 8; if (i % 2 === 0 || this.mode > 0 && i % 4 === 3) this.mar(A[k] + 5, t, .030); if (k === 0) { this.tone(hz(A[0] - 5), t, 2.1, .075, 'triangle', .3); if (this.mode > 1) for (const e of [0, 2, 4]) this.tone(hz(A[0] + e), t + e * .02, 2.4, .018, 'sine', .8); } if (this.mode > 1 && k % 2) this.mar(A[(k + 3) % 8] + 10, t, .014); }
  noise(t, len, v, f0, f1, Q = .8, type = 'bandpass') { const c = this.c, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = this.nb; n.loop = true; f.type = type; f.Q.value = Q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + len); n.connect(f).connect(g).connect(this.m); n.start(t, (this.step * .137) % 1.5); n.stop(t + len + .03); }
  play(k, a = .5) {
    if (!this.on) return; const t = this.c.currentTime + .005; const last = this['_' + k] || 0; if (t - last < (k === 'drip' ? .045 : .05)) return; this['_' + k] = t;
    if (k === 'drip') { const f = 520 + a * 900; this.tone(f, t, .11, .035, 'sine', .7, f * 1.7); }
    else if (k === 'splash') { this.noise(t, .38 + a * .5, .10 + a * .20, 1700 + a * 900, 420, .6); this.noise(t + .05, .5 + a * .6, .05 + a * .08, 5200, 1800, .7); this.tone(150 + a * 40, t, .20, .10 * a, 'sine', .2, 70); }
    else if (k === 'wave') { this.noise(t, 1.5, .08 + a * .14, 300, 1500, .5); this.noise(t + .8, 1.6, .04 + a * .06, 2400, 700, .5); }
    else if (k === 'shell') this.mar(5 + a, t, .13); else if (k === 'sand') this.noise(t, .13, .06, 3400, 1500, .9);
    else if (k === 'pop') { this.tone(210, t, .13, .25, 'sine', .5, 720); this.noise(t, .06, .16, 2600, 900); }
    else if (k === 'up') [0, 2, 4, 7].forEach((d, i) => this.mar(d + 5 + a, t + i * .075, .11)); else if (k === 'win') [0, 2, 4, 5, 7, 9, 10, 12].forEach((d, i) => this.mar(d + 5, t + i * .11, .13));
    else if (k === 'crab') [0, .09, .16].forEach((e, i) => this.tone(620 + i * 130, t + e, .06, .07, 'square', .3)); else if (k === 'octo') this.tone(330, t, .32, .13, 'sine', .5, 560); else if (k === 'turtle') this.tone(230, t, .42, .14, 'triangle', .5, 310);
    else if (k === 'dolphin') { this.tone(1500, t, .16, .06, 'sine', .7, 2600); this.tone(1900, t + .15, .22, .06, 'sine', .7, 3100); } else if (k === 'whale') { this.tone(140, t, 1.5, .24, 'sine', .8, 250); this.tone(281, t + .1, 1.4, .07, 'sine', .8, 470); } else if (k === 'gull') { this.tone(1200, t, .2, .05, 'triangle', .6, 820); this.tone(1250, t + .24, .24, .05, 'triangle', .6, 800); }
    else if (k === 'spout') { this.noise(t, 2.6, .20, 700, 3200, .4); }
  }
}
