// voice.js — the sounds of a mountain-sized bear, all synthesised on top of B4's Sound
import { Sound } from './b4/audio.js';
export class Voice extends Sound {
  air(f, dur, vol, peak = .5, q = .8) { this.rush(f, dur, vol, peak, q); }
  breathIn(d) { this.air([150, 260, 330], d, .20, .7, .9); this.rumble([48, 62], d, .05); }
  breathOut(d) { this.air([420, 240, 130], d, .30, .22, .7); this.rumble([66, 44], d * .8, .075); }
  rumble(f, dur, vol) { const c = this.ctx; if (!c || !this.on) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), lp = c.createBiquadFilter(); o.type = 'sawtooth'; lp.type = 'lowpass'; lp.frequency.value = 170; o.frequency.setValueAtTime(f[0], t); o.frequency.linearRampToValueAtTime(f[1], t + dur); l.frequency.value = 13; lg.gain.value = vol * .5; l.connect(lg); lg.connect(g.gain); g.gain.setValueAtTime(1e-4, t); g.gain.linearRampToValueAtTime(vol, t + dur * .35); g.gain.linearRampToValueAtTime(1e-4, t + dur); o.connect(lp); lp.connect(g); g.connect(this.out); o.start(t); l.start(t); o.stop(t + dur + .05); l.stop(t + dur + .05); }
  // a soft vowel: a low voice through two resonances
  vowel(f, F, t0, dur, vol) { const c = this.ctx; if (!c || !this.on) return; const t = c.currentTime + t0, o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f[0], t); for (let i = 1; i < f.length; i++) o.frequency.exponentialRampToValueAtTime(f[i], t + dur * i / (f.length - 1)); for (const [k, q, a] of F) { const b = c.createBiquadFilter(), bg = c.createGain(); b.type = 'bandpass'; b.frequency.value = k; b.Q.value = q; bg.gain.value = a; o.connect(b); b.connect(bg); bg.connect(g); } g.gain.setValueAtTime(1e-4, t); g.gain.linearRampToValueAtTime(vol, t + dur * .25); g.gain.exponentialRampToValueAtTime(1e-4, t + dur); g.connect(this.out); if (this.rev) g.connect(this.rev); o.start(t); o.stop(t + dur + .05); }
  sniff(k = 1) { for (let i = 0; i < 2; i++) setTimeout(() => this.air([700, 1500], .16, 1.2 * k, .5, 1.4), i * 190); }
  haa(d, s) { const A = [[620, 5, 1], [1080, 7, .55]]; this.vowel([118, 150], A, 0, d * .34, .50 * s); this.air([500, 1300], d * .36, .30 * s, .8); this.vowel([140, 215], A, d * .46, d * .52, .66 * s); setTimeout(() => this.air([500, 2400], d * .5, .5 * s, .92), d * 460); }
  choo(s) { this.air([5200, 2600, 700], .55, 1.3 * s, .05, .5); this.vowel([330, 150, 95], [[330, 4, 1], [900, 6, .6], [2300, 8, .3]], 0, .5, .75 * s); this.boom(92, .75 * s, 1.5); this.air([1800, 520, 120], 3.4, 1.1 * s, .12, .6); [.95, 1.75].forEach((t, i) => { setTimeout(() => { this.air([1800, 700], .5, .16 * s / (i + 1), .1, .8); this.vowel([300, 150, 100], [[330, 4, 1], [900, 6, .5]], 0, .45, .13 * s / (i + 1)); }, t * 1000); }); }
  glitter(n = 26, d = 7) { for (let i = 0; i < n; i++) { const k = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][Math.floor(Math.random() * 10)]; this.tone(1046 * 2 ** (k / 12), 1.6, .012 + .016 * Math.random(), [[1, 1, 1], [2.76, .3, .5]], .5 + d * (i / n) ** 1.2 + Math.random() * .2); } }
  munch() { this.vowel([120, 150, 105], [[300, 5, 1], [800, 7, .3]], 0, .34, .85); this.vowel([112, 140, 98], [[320, 5, 1], [760, 7, .3]], .42, .36, .68); }
  purr() { this.vowel([96, 124, 100], [[280, 5, 1], [700, 7, .3]], 0, .55, .85); }
  poof() { this.air([900, 380], .35, .75, .15, .9); }
}
