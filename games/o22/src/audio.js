// その場で合成する音。音色は起動時に少しずつ波形として作り、鳴らすときは再生するだけ（軽くて正確）
import { TAU, clamp, rng } from './util.js';
import { RANGE, SPB, PARTS } from './music.js';
const SR = 32000, hz = m => 440 * 2 ** ((m - 69) / 12);
const bell = (f, d, ps) => { const n = Math.floor(SR * d), a = new Float32Array(n); for (const [r, g, k] of ps) { const w = TAU * f * r / SR; if (f * r > 14000) continue; for (let i = 0; i < n; i++) a[i] += Math.sin(w * i) * g * Math.exp(-i / SR * k); } for (let i = 0; i < 40; i++) a[i] *= i / 40; for (let i = 0; i < 400; i++) a[n - 1 - i] *= i / 400; return a; };
// 伸ばす音：倍音の重ね合わせ。立ち上がりとゆらぎつき。長さは再生側で切る
const tone = (f, d, hs, at, vib, br = 0, seed = 1) => {
  const n = Math.floor(SR * d), a = new Float32Array(n), R = rng(seed); let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += f * (1 + vib * Math.sin(TAU * 5.1 * t) * clamp((t - .15) / .3)) / SR; let v = 0; const e = 1 - Math.exp(-t / at); for (let h = 0; h < hs.length; h++) if (f * (h + 1) < 12000) v += hs[h] * Math.pow(e, 1 + h * .5) * Math.sin(TAU * ph * (h + 1)); if (br) { lp += ((R() * 2 - 1) - lp) * .35; v += lp * br * (.4 + 1.6 * Math.exp(-t * 25)); } a[i] = v * e; }
  return a;
};
const noiseHit = (d, k, cut, seed) => { const n = Math.floor(SR * d), a = new Float32Array(n), R = rng(seed); let l = 0; for (let i = 0; i < n; i++) { l += ((R() * 2 - 1) - l) * cut; a[i] = l * Math.exp(-i / SR * k); } return a; };
const mix = (a, b, g) => { for (let i = 0; i < Math.min(a.length, b.length); i++) a[i] += b[i] * g; return a; };
export const VOICE = {
  box: { g: .3, rev: .5, f: m => bell(hz(m), 1.5, [[1, .7, 3], [2, .2, 5], [3.01, .1, 8], [5.4, .09, 18], [8.9, .05, 40]]) },
  drum: { g: .62, rev: .12, f: m => { if (m > 50) { const a = noiseHit(.16, 34, .3, 5); return mix(a, bell(210, .16, [[1, .5, 30]]), 1); } const n = Math.floor(SR * .5), a = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { const t = i / SR; p += (58 + 60 * Math.exp(-t * 32)) / SR; a[i] = Math.sin(TAU * p) * Math.exp(-t * 8.5) * Math.min(1, i / 50); } return a; } },
  xylo: { g: .42, rev: .22, f: m => bell(hz(m), .8, [[1, .8, 7], [3.98, .26, 17], [9.2, .1, 45], [.5, .12, 9]]) },
  flute: { g: .19, rev: .4, sus: 1, f: m => tone(hz(m), 1.9, [.8, .22, .1, .03], .035, .005, .1, m) },
  accord: { g: .075, rev: .2, sus: 1, f: m => mix(tone(hz(m), 1, [.6, .42, .34, .26, .16, .12, .08, .05], .022, .002), tone(hz(m) * 1.004, 1, [.5, .34, .26, .16, .1, .06], .022, .002), .8) },
  tri: { g: .085, rev: .6, f: m => bell(hz(m), 1.8, [[1, .5, 2.6], [1.51, .3, 3.2], [2.07, .3, 4], [2.63, .2, 6], [3.3, .12, 9]]) },
  tuba: { g: .44, rev: .1, sus: 1, f: m => tone(hz(m), 1.3, [.9, .5, .3, .14, .07, .03], .028, .003) },
  wood: { g: .26, rev: .16, f: m => bell(hz(m), .22, [[1, .8, 30], [1.62, .5, 42], [3.1, .2, 70]]) },
  horn: { g: .14, rev: .32, sus: 1, f: m => tone(hz(m), 1.3, [.6, .55, .42, .3, .2, .12, .07, .04], .03, .004) },
  tick: { g: .2, rev: .1, f: m => mix(bell(hz(m), .12, [[1, .5, 45], [2.7, .3, 70]]), noiseHit(.12, 90, .5, 3), .7) },
  pop: { g: .28, rev: .3, f: () => { const n = Math.floor(SR * .2), a = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { const t = i / SR; p += (260 + 900 * t / .1) / SR; a[i] = Math.sin(TAU * p) * Math.exp(-t * 24) * Math.min(1, i / 60); } return a; } },
  thud: { g: .34, rev: .2, f: () => mix(bell(92, .5, [[1, .8, 11], [1.7, .3, 18]]), noiseHit(.5, 30, .12, 8), .8) },
  boom: { g: .3, rev: .7, f: () => { const a = noiseHit(1.4, 4.5, .045, 12); for (let i = 0; i < a.length; i++) a[i] *= 3; return mix(a, bell(62, 1.4, [[1, .5, 7]]), 1); } },
  splash: { g: .14, rev: .35, f: () => { const a = noiseHit(.5, 9, .3, 21); for (let i = 0; i < a.length; i++) a[i] *= Math.min(1, i / 900); return a; } },
};
const bank = {}; // part -> [[midi, buffer]]
const jobs = [];
for (const p of ['box', 'drum', ...Object.keys(VOICE).filter(k => k !== 'box' && k !== 'drum')]) {
  const r = RANGE[p] || (p === 'tick' ? [84] : [60]), set = []; for (const m of r) if (!set.length || m - set[set.length - 1] > (p === 'drum' || p === 'wood' ? 0 : 2)) set.push(m);
  bank[p] = []; for (const m of set) jobs.push([p, m]);
}
export function prepare(ms) { const t = performance.now(); while (jobs.length && performance.now() - t < ms) { const [p, m] = jobs.shift(), a = VOICE[p].f(m); let pk = 0; for (const v of a) pk = Math.max(pk, Math.abs(v)); const b = new AudioBuffer({ length: a.length, sampleRate: SR, numberOfChannels: 1 }); const c = b.getChannelData(0); for (let i = 0; i < a.length; i++) c[i] = a[i] / pk; bank[p].push([m, b]); } return jobs.length; }

export class Sound {
  constructor() { this.ctx = null; this.voices = 0; this.maxV = 0; this.part = {}; }
  get on() { return !!this.ctx && this.ctx.state === 'running'; }
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* 対応していない端末 */ }
      const c = this.ctx = new AC({ latencyHint: 'interactive' });
      const lim = c.createDynamicsCompressor(); lim.threshold.value = -16; lim.ratio.value = 5; lim.knee.value = 14; lim.attack.value = .004; lim.release.value = .2;
      const soft = c.createBiquadFilter(); soft.type = 'highshelf'; soft.frequency.value = 5200; soft.gain.value = -5;
      this.master = c.createGain(); this.master.gain.value = .72; this.master.connect(soft); soft.connect(lim); lim.connect(c.destination);
      const len = Math.floor(c.sampleRate * 1.7), ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch), R = rng(77 + ch); let l = 0; for (let i = 0; i < len; i++) { const t = i / len; l += ((R() * 2 - 1) - l) * (.55 - .45 * t); d[i] = l * (1 - t) ** 2.6; } }
      this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .5; this.rev.connect(rg); rg.connect(this.master);
      for (const p of [...PARTS, 'fx']) { const g = c.createGain(), s = c.createGain(), pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); g.gain.value = p === 'box' || p === 'fx' ? 1 : 0; g.connect(pan); pan.connect(this.master); s.gain.value = VOICE[p]?.rev ?? .4; pan.connect(s); s.connect(this.rev); this.part[p] = { g, pan }; }
      if (this.levels) for (const p in this.levels) this.level(p, this.levels[p], 0);
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }
  level(p, v, t = .25) { (this.levels ||= {})[p] = v; if (this.ctx) this.part[p].g.gain.setTargetAtTime(v, this.ctx.currentTime, t + .001); }
  pan(p, x) { const n = this.part[p]?.pan.pan; if (n) n.setTargetAtTime(clamp(x, -1, 1) * .55, this.ctx.currentTime, .15); }
  play(voice, m, time, dur, vel, bus = voice) {
    const bk = bank[voice]; if (!this.on || !bk?.length || this.voices > 90) return false;
    let b = bk[0]; for (const q of bk) if (Math.abs(q[0] - m) < Math.abs(b[0] - m)) b = q;
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), V = VOICE[voice], t = Math.max(time, c.currentTime); s.buffer = b[1]; s.playbackRate.value = 2 ** ((m - b[0]) / 12);
    const a = V.g * vel; g.gain.setValueAtTime(a, t);
    if (V.sus) { const e = t + Math.min(dur * SPB, b[1].duration / s.playbackRate.value - .12) * .94; g.gain.setValueAtTime(a, e); g.gain.linearRampToValueAtTime(0, e + .09); V.end = e + .12; }
    s.connect(g); g.connect(this.part[bus].g); s.start(t); if (V.sus) s.stop(V.end); this.voices++; this.maxV = Math.max(this.maxV, this.voices);
    s.onended = () => { this.voices--; s.disconnect(); g.disconnect(); };
    return true;
  }
  fx(voice, m = 60, vel = 1, delay = 0) { if (this.on) this.play(voice, m, this.ctx.currentTime + delay, 1, vel, 'fx'); }
}
